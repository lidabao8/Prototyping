// Pilots for every ship that the player does not fly. A pilot knows only what its own sensor tracks, plus shared tracks.
// It pays for each burn and shot with the same heat as the player.
import { WEAPONS, SENS } from './data.js';
import { clamp, hyp, wrap, TAU, segCircle } from './util.js';
import { snrOf } from './sensors.js';

export function makeAI(o = {}) {
  return { mode: 'patrol', path: o.path || null, pi: 0, speed: o.speed || 0.35, breathe: o.breathe ?? 38, exhale: o.exhale ?? 9, clock: o.clock ?? 0, alert: 0, search: null, side: 1, jink: 0, jinkT: 0,
    hold: !!o.hold, leash: o.leash || 0, home: o.home || null, passive: !!o.passive, follow: o.follow || null, off: o.off || [0, 0], evadeT: 0, bursts: 0, react: 0, aimErr: [0, 0], ...o.extra };
}

// Turn and burn toward a wanted velocity. Returns the speed that is still missing.
export function fly(s, vx, vy, maxThr = 1, dead = 0.05) {
  const g = s.pull || [0, 0], dx = vx - s.vx - g[0] * 1.5, dy = vy - s.vy - g[1] * 1.5, m = hyp(dx, dy);
  if (m < dead) { s.ctl.thr = 0; return m; }
  const a = Math.atan2(dy, dx); s.ctl.aimA = a;
  const off = Math.abs(wrap(a - s.a));
  s.ctl.thr = off < 0.25 ? clamp(m / 0.18, 0.12, 1) * maxThr : 0;
  return m;
}

// Velocity that arrives at a point, with time to flip and brake.
export function seekVel(s, x, y, cruise, stop = true, tvx = 0, tvy = 0) {
  const dx = x - s.x, dy = y - s.y, d = hyp(dx, dy) || 0.01;
  const v = stop ? Math.min(cruise, Math.sqrt(2 * s.spec.accel * 0.45 * d)) : cruise;
  return [dx / d * v + tvx, dy / d * v + tvy, d];
}

// Change a wanted velocity so that the ship does not fly into a rock.
export function avoid(world, s, v) {
  const l = hyp(v[0], v[1]); if (l < 0.02) return v;
  const want = Math.atan2(v[1], v[0]), look = Math.max(3, hyp(s.vx, s.vy) * 9);
  let best = null, bd = 1e9;
  for (const k of world.rocks) {
    const dx = k.x - s.x, dy = k.y - s.y, d = hyp(dx, dy) || 0.01, clear = k.r + 0.95;
    if (d - k.r > look + 1 || d - k.r > bd) continue;
    const c = Math.atan2(dy, dx), half = d > clear ? Math.asin(clear / d) : Math.PI / 2 + (clear - d) * 0.5, off = wrap(want - c);
    if (Math.abs(off) < half) { bd = d - k.r; best = { k, c, half, off }; }
  }
  if (best) {
    // pass on the nearer side, and keep that side until the rock is behind
    const m = s.skirt; let side = Math.sign(best.off) || 1; if (m && m.k === best.k && world.t - m.t < 3) side = m.side; s.skirt = { k: best.k, side, t: world.t };
    const a = best.c + side * (best.half + 0.12), sp = Math.min(l, 0.75); v = [Math.cos(a) * sp, Math.sin(a) * sp, v[2]];
  }
  return v;
}

export function bestTrack(s) {
  let best = null, score = 0;
  for (const k of s.tracks.values()) {
    if (!k.ship.alive) continue;
    const d = hyp(k.x - s.x, k.y - s.y);
    const v = (k.q + 0.1) / (d + 6) * (k.ship.spec.civil ? 0.75 : 1) * (s.ai && s.ai.quarry === k.ship ? 1.6 : 1);
    if (v > score) { score = v; best = k; }
  }
  return best;
}

// Open the panel that faces away from the threats. Returns the wanted panels.
export function safeRads(s, threats, wantBoth) {
  if (!threats.length) return [true, !!wantBoth];
  const out = [false, false];
  for (let i = 0; i < 2; i++) {
    const n = s.radNormal(i);
    let worst = -1;
    for (const k of threats) { const dx = k.x - s.x, dy = k.y - s.y, d = hyp(dx, dy) || 1; worst = Math.max(worst, (n[0] * dx + n[1] * dy) / d); }
    out[i] = worst < -0.05;
  }
  return out;
}

// Incoming fire that this ship can see and that will come close.
export function incoming(world, s) {
  let worst = null, tt = 9;
  for (const g of world.slugs) {
    if (g.team === s.team) continue;
    const dx = s.x - g.x, dy = s.y - g.y, r2 = dx * dx + dy * dy;
    if (r2 > 1200 || SENS * s.spec.sens * g.P / r2 < s.noise) continue;
    const rvx = g.vx - s.vx, rvy = g.vy - s.vy, v2 = rvx * rvx + rvy * rvy, t = (dx * rvx + dy * rvy) / v2;
    if (t < 0 || t > 4) continue;
    const mx = dx - rvx * t, my = dy - rvy * t, miss = hyp(mx, my);
    if (miss < s.spec.r + 0.45 && t < tt) { tt = t; worst = { t, miss, mx, my, rvx, rvy, g }; }
  }
  return worst;
}
export function dartThreat(world, s) {
  let best = null, bd = 9;
  for (const d of world.dartList) if (d.team !== s.team && d.awake && d.fuel > 0) { const r = hyp(d.x - s.x, d.y - s.y); if (r < bd && SENS * s.spec.sens * d.P / (r * r) > s.noise) { bd = r; best = d; } }
  return best;
}

function setMode(world, s, m) { if (s.ai.mode !== m) { s.ai.mode = m; s.ai.modeT = 0; world.emit('mode', { ship: s, mode: m }); } }

// Near a black hole, look ahead along the fall. If it goes too deep, burn sideways and outward before anything else.
function tideGuard(world, s) {
  for (const q of world.wells) {
    let x = s.x - q.x, y = s.y - q.y, vx = s.vx, vy = s.vy, low = hyp(x, y);
    for (let i = 0; i < 24; i++) { const r = hyp(x, y) || 0.1; low = Math.min(low, r); const g = q.gm / (r * r * r + 0.3); vx -= x * g * 0.5; vy -= y * g * 0.5; x += vx * 0.5; y += vy * 0.5; }
    if (low > 4) continue;
    const dx = s.x - q.x, dy = s.y - q.y, r = hyp(dx, dy) || 0.1, side = Math.sign(dx * s.vy - dy * s.vx) || 1, k = clamp((9 - r) / 6, 0.15, 1);
    const ax = dx / r * k - dy / r * side, ay = dy / r * k + dx / r * side; s.ctl.aimA = Math.atan2(ay, ax); s.ctl.thr = Math.abs(wrap(s.ctl.aimA - s.a)) < 0.6 ? 1 : 0; const l = hyp(ax, ay); s.ctl.sx = ax / l; s.ctl.sy = ay / l;
  }
}

export function thinkAI(world, s, dt) {
  const ai = s.ai, c = s.ctl, spec = s.spec, rng = world.rng;
  c.fire = false; c.thr = 0; c.sx = c.sy = 0;
  ai.clock += dt; ai.modeT = (ai.modeT || 0) + dt;
  if (ai.script && ai.script(world, s, dt)) { tideGuard(world, s); return; }
  const limit = spec.Tmax;
  const k = bestTrack(s);
  const seen = k && k.q > 0.35 && k.age < 2;
  if (seen) { ai.alert = 1; ai.react += dt; ai.last = { x: k.x, y: k.y, vx: k.vx, vy: k.vy, t: world.t }; }
  else { ai.react = Math.max(0, ai.react - dt * 0.5); ai.alert = Math.max(0, ai.alert - dt / 70); }
  // A hit from nowhere tells the pilot the direction of the shot.
  if (s.lastHit && s.lastHit.t > (ai.felt || 0) && s.lastHit.from) {
    ai.felt = s.lastHit.t; ai.alert = 1;
    const f = world.ships.find(q => q.id === s.lastHit.from);
    if (f && !seen) ai.last = { x: f.x + rng.gauss() * 2.5, y: f.y + rng.gauss() * 2.5, vx: 0, vy: 0, t: world.t };
  }
  const threats = [];
  for (const q of s.tracks.values()) if (q.age < 14) threats.push(q);
  if (!threats.length && ai.last && world.t - ai.last.t < 25) threats.push(ai.last);

  if (spec.fixed) { fixedGun(world, s, k, seen, threats, dt); return; }
  if (ai.passive || !spec.weapons.length) { civil(world, s, threats, dt); return; }

  // choose what to do
  const hot = s.T / limit;
  if (ai.mode === 'cool') { if (s.T < limit * (spec.rad ? 0.52 : 0.74) || (hot < 0.7 && seen && hyp(k.x - s.x, k.y - s.y) < 5)) setMode(world, s, seen ? 'attack' : ai.last ? 'search' : 'patrol'); }
  else if (hot > 0.84) { setMode(world, s, 'cool'); ai.coolSide = rng.chance(0.5) ? 0 : 1; }
  else if (seen && ai.react > 0.5 / world.skill) setMode(world, s, 'attack');
  else if (ai.mode === 'attack' && (!k || k.age > 2.5)) setMode(world, s, 'search');
  else if (ai.mode === 'patrol' && ai.last && world.t - ai.last.t < 20 && (k ? k.q > 0.12 : true)) setMode(world, s, 'search');
  if (ai.mode === 'search' && (ai.modeT > 50 || !ai.last)) { ai.last = null; ai.sweep = null; setMode(world, s, 'patrol'); }

  let v = [0, 0], maxThr = 1, rads = [false, false];
  if (ai.mode === 'patrol') {
    v = patrolVel(world, s); maxThr = 0.35;
    const phase = ai.clock % ai.breathe;
    if ((phase < ai.exhale && s.T > 420) || s.T > limit * 0.55) rads = safeRads(s, threats, true);
    if (spec.rad && s.T > 380 && phase < ai.exhale) rads = [true, true];
  } else if (ai.mode === 'search') {
    const l = ai.last, age = world.t - l.t;
    if (!ai.sweep || hyp(ai.sweep[0] - s.x, ai.sweep[1] - s.y) < 2) {
      const r = 1.5 + Math.min(9, age * 0.25);
      ai.sweep = [l.x + l.vx * Math.min(age, 12) + rng.gauss() * r, l.y + l.vy * Math.min(age, 12) + rng.gauss() * r];
    }
    v = seekVel(s, ai.sweep[0], ai.sweep[1], 0.6); maxThr = 0.55;
    if (s.T > limit * 0.42) rads = safeRads(s, threats, false);
  } else if (ai.mode === 'attack' && k) {
    v = fightVel(world, s, k, dt);
    if (s.T > limit * 0.36) rads = safeRads(s, threats, false);
  } else if (ai.mode === 'cool') {
    // turn so that one panel points directly away from the danger, and open it
    if (threats.length) {
      const q = threats[0], b = Math.atan2(s.y - q.y, s.x - q.x);
      const off = ai.coolSide === 0 ? -Math.PI / 2 : Math.PI / 2;
      c.aimA = b + off;
      const d = hyp(q.x - s.x, q.y - s.y);
      if (Math.abs(wrap(c.aimA - s.a)) < 0.3 && d < 14) c.thr = 0.18;
      if (spec.gas && s.gas > 0.1) { c.sx = Math.cos(b); c.sy = Math.sin(b); }
      rads = safeRads(s, threats, false);
    } else { rads = [true, true]; c.thr = 0; }
    if (s.blocks > 0 && hot > 0.93 && s.castCool <= 0) castAway(s, threats, rng);
    v = null;
    if (hyp(s.x + s.vx * 10, s.y + s.vy * 10) > world.radius) v = [0, 0];
  }
  if (ai.leash && ai.home && v) {
    const dh = hyp(s.x - ai.home[0], s.y - ai.home[1]);
    if (dh > ai.leash) { const w = seekVel(s, ai.home[0], ai.home[1], 0.5); v = [w[0], w[1]]; }
  }

  // incoming fire comes first
  const inc = incoming(world, s);
  if (inc && ai.evadeT <= 0 && rng.chance(0.55 * world.skill)) {
    const l = hyp(inc.rvx, inc.rvy) || 1; let px = -inc.rvy / l, py = inc.rvx / l;
    const cur = Math.cos(s.a) * px + Math.sin(s.a) * py;
    if (Math.abs(cur) > 0.35 ? cur < 0 : inc.mx * px + inc.my * py < 0) { px = -px; py = -py; }
    ai.evadeT = clamp(inc.t, 0.4, 1.4); ai.evade = [px, py];
  }
  const dart = dartThreat(world, s);
  if (dart && hyp(dart.x - s.x, dart.y - s.y) < 6 && s.blocks > 0 && s.castCool <= 0 && s.T > 520 && rng.chance(0.3)) {
    const b = Math.atan2(dart.y - s.y, dart.x - s.x) + (rng.chance(0.5) ? 1.2 : -1.2);
    c.ax = Math.cos(b); c.ay = Math.sin(b); c.cast = true; ai.evadeT = 1.2; ai.evade = [-Math.sin(b), Math.cos(b)]; rads = [false, false];
  }
  ai.evadeT -= dt;
  if (ai.evadeT > 0 && hot < 0.98) {
    c.aimA = Math.atan2(ai.evade[1], ai.evade[0]);
    c.thr = Math.abs(wrap(c.aimA - s.a)) < 0.7 ? 1 : 0;
    if (s.gas > 0) { c.sx = ai.evade[0]; c.sy = ai.evade[1]; }
  } else if (v) {
    v = avoid(world, s, v);
    v = keepInside(world, s, v);
    const left = fly(s, v[0], v[1], maxThr, ai.mode === 'patrol' ? 0.06 : 0.09);
    if (c.thr === 0 && left < 0.1 && ai.mode === 'attack' && k) {
      // at rest in the fight, stay broadside
      const b = Math.atan2(k.y - s.y, k.x - s.x); c.aimA = b + ai.side * Math.PI / 2;
    }
  }
  c.rad[0] = rads[0]; c.rad[1] = rads[1];
  if (world.wells.length) tideGuard(world, s);
  if (k && k.q > 0.45 && (ai.mode === 'attack' || (ai.mode === 'cool' && hot < 0.95))) shoot(world, s, k, dt);
}

function keepInside(world, s, v) {
  // look ahead by the time that a flip and a full stop take
  const px = s.x + s.vx * 8, py = s.y + s.vy * 8, d = hyp(px, py), R = world.radius * 0.9;
  if (d > R && !s.ai.leave) { const u = clamp((d - R) * 0.12, 0.15, 0.7) / d; return [-px * u + v[0] * 0.35, -py * u + v[1] * 0.35, v[2]]; }
  return v;
}

function patrolVel(world, s) {
  const ai = s.ai;
  if (ai.follow && ai.follow.alive) {
    const f = ai.follow, ca = Math.cos(f.a), sa = Math.sin(f.a);
    const x = f.x + ai.off[0] * ca - ai.off[1] * sa, y = f.y + ai.off[0] * sa + ai.off[1] * ca;
    const w = seekVel(s, x, y, 0.4, true, f.vx, f.vy);
    if (hyp(x - s.x, y - s.y) < 0.8) return [f.vx, f.vy];
    return w;
  }
  if (ai.orbit) {
    const o = ai.orbit, dx = s.x - o.x, dy = s.y - o.y, r = hyp(dx, dy) || 1, vc = Math.sqrt(o.gm / r) * (o.dir || 1);
    const k = clamp((o.r - r) * 0.12, -0.25, 0.25);
    return [-dy / r * vc + dx / r * k, dx / r * vc + dy / r * k];
  }
  if (!ai.path || !ai.path.length) return ai.hold ? [0, 0] : [s.vx, s.vy];
  const p = ai.path[ai.pi % ai.path.length];
  if (hyp(p[0] - s.x, p[1] - s.y) < 2) ai.pi++;
  return seekVel(s, p[0], p[1], ai.speed, ai.path.length === 1);
}

function fightVel(world, s, k, dt) {
  const ai = s.ai, rng = world.rng;
  const dx = k.x - s.x, dy = k.y - s.y, d = hyp(dx, dy) || 0.1, ux = dx / d, uy = dy / d;
  ai.jinkT -= dt;
  if (ai.jinkT <= 0) { ai.jinkT = rng.range(1.6, 4.2); if (rng.chance(0.35)) ai.side = -ai.side; ai.jink = rng.range(0.35, 0.85); }
  const want = s.spec.range, err = d - want;
  const closeV = clamp(err * 0.09, -0.6, 0.75);
  const lat = ai.jink * (s.hull === 'sexton' ? 0.5 : 1);
  const relx = ux * closeV - uy * ai.side * lat, rely = uy * closeV + ux * ai.side * lat;
  // half of the target's velocity: chase it, but do not copy each move
  return [relx + k.vx * 0.8, rely + k.vy * 0.8];
}

function castAway(s, threats, rng) {
  let b = rng.range(0, TAU);
  if (threats.length) b = Math.atan2(threats[0].y - s.y, threats[0].x - s.x) + (rng.chance(0.5) ? 0.9 : -0.9);
  s.ctl.ax = Math.cos(b); s.ctl.ay = Math.sin(b); s.ctl.cast = true;
}

function shoot(world, s, k, dt) {
  const ai = s.ai, c = s.ctl, spec = s.spec, rng = world.rng;
  const d = hyp(k.x - s.x, k.y - s.y);
  const hot = s.T / spec.Tmax;
  // choose a weapon
  let wi = -1;
  spec.weapons.forEach((id, i) => {
    const w = WEAPONS[id];
    if (w.kind === 'dart' && (s.darts <= 0 || s.cool[i] > 0 || !(ai.dartT <= 0) || d < 3 || d > 16)) return;
    if (w.kind === 'beam' && (d > w.full * 1.7 || hot > 0.78)) return;
    if (w.kind === 'slug' && (hot > 0.86 || d > (spec.fixed ? 15.5 : 15))) return;
    const score = w.kind === 'dart' ? 3 : w.kind === 'beam' ? (d < w.full * 1.2 ? 2.2 : 1) : 1.5;
    if (wi < 0 || score > ai._ws) { wi = i; ai._ws = score; }
  });
  ai.dartT = (ai.dartT ?? 3) - dt;
  if (wi < 0) return;
  const w = WEAPONS[spec.weapons[wi]];
  s.weapon = wi;
  if (w.kind === 'beam') {
    // short pulses, so that the sink can follow
    ai.beamT = (ai.beamT ?? 0) - dt;
    if (ai.beamT < -3.2 / world.skill) ai.beamT = 2.6;
    if (ai.beamT <= 0) return;
    c.ax = k.x - s.x; c.ay = k.y - s.y;
    if (!world.blocked(s.x, s.y, k.x, k.y)) c.fire = true;
    return;
  }
  if (w.kind === 'dart') { ai.dartT = rng.range(7, 13) / world.skill; c.ax = k.x - s.x; c.ay = k.y - s.y; c.fire = true; return; }
  const l = world.leadPoint(s, k.x, k.y, k.vx, k.vy, w.speed);
  if (!l || l.t > 3.4) return;
  ai.shotT = (ai.shotT ?? 0) - dt;
  if (ai.shotT > 0 || world.blocked(s.x, s.y, l.x, l.y)) return;
  // aim is worse for a weak track and a less skilled pilot
  const e = (0.28 + 0.45 * k.err) * (1.25 / world.skill);
  c.ax = l.x + rng.gauss() * e - s.x; c.ay = l.y + rng.gauss() * e - s.y; c.fire = true;
  ai.bursts++;
  ai.shotT = ai.bursts % 3 === 0 ? rng.range(1.8, 3.4) / world.skill : w.cool * rng.range(1.05, 1.5);
}

function fixedGun(world, s, k, seen, threats, dt) {
  const ai = s.ai, c = s.ctl, hot = s.T / s.spec.Tmax;
  if (threats.length) { const b = Math.atan2(threats[0].y - s.y, threats[0].x - s.x); c.aimA = b + Math.PI / 2; ai.mode = 'attack'; }
  else { ai.mode = 'patrol'; c.aimA = null; c.turn = 0; }
  const phase = ai.clock % ai.breathe;
  const need = s.T > 700 || (phase < ai.exhale && s.T > 400);
  const r = need ? safeRads(s, threats, true) : [false, false];
  if (hot > 0.9) r[0] = r[1] = true;
  c.rad[0] = r[0]; c.rad[1] = r[1];
  if (seen && k.q > 0.5 && ai.react > 0.6 / world.skill) shoot(world, s, k, dt);
}

function civil(world, s, threats, dt) {
  const ai = s.ai, c = s.ctl;
  let v = patrolVel(world, s);
  v = avoid(world, s, v);
  fly(s, v[0], v[1], threats.length ? 1 : 0.4, 0.05);
  if (ai.radOpen) c.rad[0] = c.rad[1] = true;
  else { const p = ai.clock % ai.breathe; c.rad[0] = c.rad[1] = p < ai.exhale; }
}
