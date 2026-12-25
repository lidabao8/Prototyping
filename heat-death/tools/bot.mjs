// A scripted player. It uses the same pilot as the other ships, and the same markers that the player sees.
import { makeAI, thinkAI, fly, seekVel, avoid } from '../src/sim/ai.js';
import { hyp } from '../src/sim/util.js';
export function attachBot(run) {
  const p = run.player, w = run.world;
  p.ai = makeAI({ speed: 0.45, breathe: 1e9, exhale: 0 });
  p.ai.script = (world, s, dt) => {
    const c = s.ctl, ai = s.ai; c.rad[0] = c.rad[1] = false; s.think = 0;
    const o = run.objectives.find(o => o.state === 'open' && !o.opt && o.goal);
    if (run.choice && run.choice.pick == null && run.opts.pick !== null) run.choice.pick = run.opts.pick || 'light';
    if (!o) return false;
    ai.quarry = o.ship || null;
    // Hurt or hot: break off, turn one panel away from them and wait. A careful player does the same.
    const near = [...s.tracks.values()].filter(k => k.age < 10 && k.ship.spec.weapons.length && !run.mission.tutorial);
    if (run.seenNow > 0.5 && s.T > 800 && s.blocks > 0 && s.castCool <= 0 && near.length) { const q = near[0], b = Math.atan2(q.y - s.y, q.x - s.x) + (world.rng.chance(0.5) ? 1.6 : -1.6); c.ax = Math.cos(b); c.ay = Math.sin(b); c.cast = true; }
    if (s.hp < s.hpMax * 0.45 && !ai.rest && !['guard'].includes(o.goal)) ai.rest = world.t + 45;
    if (ai.rest) {
      if (world.t > ai.rest || (s.hp > s.hpMax * 0.58 && s.T < 700)) { if (s.hp > s.hpMax * 0.5 || world.t > ai.rest + 60) ai.rest = 0; }
      if (ai.rest && near.length) { const q = near[0], b = Math.atan2(s.y - q.y, s.x - q.x), d = hyp(q.x - s.x, q.y - s.y); if (d > 6 && !world.rocks.some(k => 0)) { const R = world.radius, far = hyp(s.x + s.vx * 14, s.y + s.vy * 14) / R; let u = [Math.cos(b) * 0.9, Math.sin(b) * 0.9]; if (far > 0.72) { const sd = Math.sign(s.x * u[1] - s.y * u[0]) || 1, l = hyp(s.x, s.y) || 1; u = [(-s.y * sd - s.x * (far - 0.6) * 1.5) / l * 0.8, (s.x * sd - s.y * (far - 0.6) * 1.5) / l * 0.8]; } const v = avoid(world, s, u); if (d < 22 || far > 0.85) { fly(s, v[0], v[1], 0.7, 0.1); c.rad[0] = c.rad[1] = false; for (let i = 0; i < 2; i++) { const n = s.radNormal(i); if (n[0] * (q.x - s.x) + n[1] * (q.y - s.y) < 0) c.rad[i] = s.T > 600; } } else { s.ctl.thr = 0; c.aimA = b + Math.PI / 2; for (let i = 0; i < 2; i++) { const n = s.radNormal(i); c.rad[i] = n[0] * (q.x - s.x) + n[1] * (q.y - s.y) < 0; } } c.fire = false; return true; } }
      else if (ai.rest) { fly(s, 0, 0, 0.3, 0.1); c.rad[0] = c.rad[1] = true; return true; }
    }
    const go = (x, y, sp, thr, stop = true, stealthy = false) => { let v = seekVel(s, x, y, sp, stop); v = avoid(world, s, v); glide(s, v, thr, stealthy); };
    if (o.id === 'turn') { c.aimA = s.a + 1; return true; }
    if (o.goal === 'stop') { fly(s, 0, 0, 1, 0.03); return true; }
    if (o.goal === 'cool') { c.rad[0] = true; return true; }
    if (o.goal === 'cast') { c.ax = 0.3; c.ay = -1; c.cast = s.stats.cast === 0; return true; }
    if (o.goal === 'think') { s.think = 1; return true; }
    if (o.stealth && o.goal === 'goto') {
      if (run.seenNow > 0.6 && [...s.tracks.values()].some(k => k.q > 0.6 && hyp(k.x - s.x, k.y - s.y) < 9)) return false;
      if (!ai.route || world.t > ai.replan) { ai.route = route(world, s, o); ai.replan = world.t + 60; }
      while (ai.route.length > 1 && hyp(ai.route[0][0] - s.x, ai.route[0][1] - s.y) < 2.2) ai.route.shift();
      const [x, y] = ai.route[0] || [o.x, o.y]; const v = seekVel(s, x, y, 0.4, ai.route.length < 2); glide(s, v, 0.14, true); if (s.T > 640 && !s.tracks.size) c.rad[0] = c.rad[1] = true; return true; }
    if (o.goal === 'shadow') { const u = o.ship, d = hyp(u.x - s.x, u.y - s.y), l = hyp(u.vx, u.vy) || 1; const tx = u.x - u.vx / l * 13, ty = u.y - u.vy / l * 13; let v = [u.vx + (tx - s.x) * 0.08, u.vy + (ty - s.y) * 0.08]; v = avoid(world, s, v); glide(s, v, 0.12, true); return true; }
    if (o.goal === 'goto' || o.goal === 'hold') { const k = [...s.tracks.values()].some(k => k.q > 0.5 && k.ship.spec.weapons.length && !k.ship.ai?.passive); if (k) return false; go(o.x, o.y, 0.6, 0.6); return true; }
    if (o.goal === 'guard') { ai.path = [[o.ship.x + 3, o.ship.y - 3]]; ai.speed = 0.5; ai.home = [o.ship.x, o.ship.y]; ai.leash = 12; return false; }
    if (o.goal === 'kill') { const list = (o.ships || run.objectives.filter(q => q.state === 'open' && q.goal === 'kill').map(q => q.ship)).filter(q => q && q.alive); list.sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y)); const t = list[0]; ai.leash = 0;
      if (t) { ai.quarry = t; ai.path = [[t.x + t.vx * 5, t.y + t.vy * 5]]; ai.pi = 0; if (world.wells.length) { const q = world.wells[0]; ai.orbit = { x: q.x, y: q.y, gm: q.gm, r: hyp(t.x - q.x, t.y - q.y) + 1, dir: Math.floor(world.t / 200) % 2 ? 1 : -1 }; } } return false; }
    return false;
  };
}

// Use cold gas for small corrections, and the engine only for large ones.
function glide(s, v, thr, stealthy) {
  const dx = v[0] - s.vx, dy = v[1] - s.vy, m = hyp(dx, dy);
  if (stealthy && s.gas > 0.03 && m > 0.02) { s.ctl.sx = dx / m; s.ctl.sy = dy / m; s.ctl.thr = 0; if (m < 0.2) return; }
  const keep = [s.ctl.sx, s.ctl.sy]; fly(s, v[0], v[1], thr, 0.05); if (stealthy) [s.ctl.sx, s.ctl.sy] = keep;
}

// A route on a grid that stays away from rocks and from the places where pickets were charted.
function route(w, s, o) {
  const R = Math.ceil(w.radius), S = 2, N = Math.ceil(2 * R / S), id = (i, j) => j * N + i, at = i => (i + 0.5) * S - R, ix = x => Math.max(0, Math.min(N - 1, Math.floor((x + R) / S)));
  const cost = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = at(i), y = at(j); let c = 1; for (const k of w.rocks) { const d = hyp(x - k.x, y - k.y) - k.r; if (d < 1.1) c += 60; else if (d < 2) c += 1; } for (const e of w.ships) if (e.team !== s.team && e.alive) { const d = hyp(x - e.x, y - e.y); c += 14 * Math.exp(-((d / 5) ** 2)); } cost[id(i, j)] = c; }
  const D = new Float32Array(N * N).fill(1e9), P = new Int32Array(N * N).fill(-1), g = id(ix(o.x), ix(o.y)), q = [[0, id(ix(s.x), ix(s.y))]]; D[q[0][1]] = 0;
  while (q.length) { let b = 0; for (let i = 1; i < q.length; i++) if (q[i][0] < q[b][0]) b = i; const [d, n] = q.splice(b, 1)[0]; if (n === g) break; if (d > D[n]) continue; const i = n % N, j = (n / N) | 0; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const I = i + a, J = j + c; if ((!a && !c) || I < 0 || J < 0 || I >= N || J >= N) continue; const m = id(I, J), e = d + cost[m] * Math.hypot(a, c); if (e < D[m]) { D[m] = e; P[m] = n; q.push([e, m]); } } }
  const out = [[o.x, o.y]]; for (let n = P[g], c = 0; n >= 0; n = P[n]) if (++c % 3 === 0) out.unshift([at(n % N), at((n / N) | 0)]); return out;
}
