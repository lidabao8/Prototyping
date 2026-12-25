// Monsters, storms, falling rocks, bombs, and holes in space.
import { rand, range, pick, clamp, topo, disk, arc, toward, norm, add, sub, mul, dist, len, randDir, perp, smooth } from './math.js';
import { GOO, UNDEAD, HIVE, DEMON } from './data.js';
import { at, cdir, solid, isSea, bodyPos, toWorld, orbitR, ground, removeBody, createBody, refreshSea, toLocal } from './bodies.js';
import { nat, civ, log, razeCity, capitalCheck } from './nations.js';

export function add_(S, o) { o.id = S.nextId++; o.t ??= 0; S.ents.push(o); return o; }
export function blast(S, b, d, ang, power, o = {}) {
  if (!b.N) return; let died = 0; disk(topo(b.N), d, ang, (i, f) => {
    const e = clamp(power * (0.35 + f * 1.3)); if (o.crater) { b.h[i] += o.crater * (f > 0.28 ? -(f - 0.28) * 1.6 : 0.24 * smooth(0, 0.28, f)); } died += b.pop[i] * e; b.pop[i] *= 1 - e; b.veg[i] *= 1 - e; b.fauna[i] *= 1 - e; if (b.own[i]) b.ctl[i] *= 1 - e * 0.85; if (o.fire && rand(S) < o.fire && !isSea(b, i)) b.fire[i] = 1; if (o.rad) b.rad[i] = Math.min(1, b.rad[i] + o.rad * f * 1.6); if (o.lava && f > 0.6) b.lava[i] = Math.min(1, b.lava[i] + o.lava * f); if (o.heat) b.toff[i] += o.heat * f;
  });
  if (o.crater) b.seaDirty = true; for (const e of S.ents) if (e.hp && !e.space && e.pid === b.id && arc(e.d, d) < ang) e.hp -= power * 60; b.shake = Math.max(b.shake, o.shake || 0); return died;
}
const boom = (S, b, d, size, kind = 'blast') => S.fx.push({ k: kind, pid: b.id, d: d.slice(), size });
export function strike(S, b, d, k, o = {}) { // instant effects shared by powers and events
  const R = b.R, a = (u) => Math.min(Math.PI, u / R);
  switch (k) {
    case 'lightning': blast(S, b, d, a(0.4), 0.7, { fire: 0.7 }); boom(S, b, d, 0.5, 'bolt'); break;
    case 'bomb': blast(S, b, d, a(0.9), 0.85, { fire: 0.4, crater: 0.05 }); boom(S, b, d, 0.9); break;
    case 'nuke': blast(S, b, d, a(2.2), 1, { fire: 0.6, crater: 0.16, rad: 0.7, shake: 0.6 }); boom(S, b, d, 2.4, 'nuke'); break;
    case 'antimatter': blast(S, b, d, a(4.2), 1.2, { crater: 0.8, heat: 25, shake: 1 }); boom(S, b, d, 4.5, 'void'); break;
    case 'impact': { const s = o.size || 1; blast(S, b, d, a(1.1 + s * 1.3), 1, { fire: 0.6, crater: 0.14 + s * 0.16, lava: s > 0.9 ? 0.8 : 0, heat: s * 12, shake: 0.3 + s * 0.4 }); boom(S, b, d, 1 + s * 1.6, 'nuke'); break; }
    case 'quake': { const p = perp(d), T = topo(b.N); let c = d; for (let i = 0; i < 9; i++) { disk(T, c, a(0.7), (j, f) => { b.h[j] += (rand(S) - 0.62) * 0.16 * f; b.pop[j] *= 1 - 0.55 * f; }); c = toward(c, norm(add(c, add(p, randDir(S), 0.6), 0.5)), 0.7 / R); } b.shake = 1; b.seaDirty = true; boom(S, b, d, 2, 'dust'); break; }
  }
}
export function wild(S, b, d, k, r = 1) { b.vigor ||= {}; b.vigor[k] = Math.max(b.vigor[k] || 0, 1); disk(topo(b.N), d, r / b.R, (i) => { if (isSea(b, i)) return; b.own[i] = k; b.ctl[i] = 0.9; b.cit[i] = 0; }); }

export const BEASTS = {
  dragon: { name: 'Dragon', hp: 260, speed: 2.4, fly: 1 }, colossus: { name: 'Colossus', hp: 700, speed: 0.7 }, wyrm: { name: 'Sand wyrm', hp: 320, speed: 1.3 }, saucer: { name: 'Flying saucer', hp: 160, speed: 3.2, fly: 1 }, leviathan: { name: 'Void leviathan', hp: 1500, speed: 11, space: 1 },
};
export function beast(S, b, d, k) { const B = BEASTS[k], e = add_(S, { k, beast: 1, name: B.name, hp: B.hp, max: B.hp, pid: b.id, d, h: perp(d), kills: 0 }); if (B.space) { e.space = 1; e.p = add(bodyPos(S, b), norm([range(S, -1, 1), 0.3, range(S, -1, 1)]), orbitR(b) + 14); e.v = [0, 0, 0]; e.q = [0, 0, 1]; } return e; }
export function meteor(S, b, d, size = 0.6, o = {}) { return add_(S, { k: 'meteor', pid: b.id, d, size, T: o.T || 1.4, off: norm(add(d, randDir(S), 0.8)), n: 0, ...o }); }

function walk(S, e, b, dt, sp, goal) { if (!goal) return; e.h ||= perp(e.d); const s = sp * dt / b.R, n = toward(e.d, goal, s), v = sub(n, e.d); if (len(v) > 1e-7) e.h = norm(add(e.h, norm(v), 0.25)); e.d = n; }
export function entsTick(S, dt) {
  for (const e of S.ents) {
    e.d0 = e.d; if (e.p) e.p0 = e.p; e.t += dt; const b = S.byId[e.pid]; if (!b && !e.space && e.k !== 'thrown') { e.dead = 1; continue; } const T = b?.N ? topo(b.N) : null;
    if (e.beast && !e.space) {
      if (e.hp <= 0) { e.dead = 1; log(S, `The ${e.name.toLowerCase()} on ${b.name} is slain`, { k: 'beast', pid: b.id, d: e.d }); boom(S, b, e.d, 1.2); continue; }
      const i = at(b, e.d), o = b.own[i]; if (o && o < 251) { const n = nat(S, o); e.hp -= dt * (2 + n.tech * 2.6) * (0.4 + b.pop[i]); if (e.t > 1 && !e.met) { e.met = 1; log(S, `A ${e.name.toLowerCase()} attacks ${n.name}`, { k: 'beast', pid: b.id, d: e.d, n: o }); } }
      if (!e.goal || arc(e.d, e.goal) < 0.4 / b.R || rand(S) < 0.01) { const L = S.cities.filter((c) => c && c.pid === b.id && arc(c.d, e.d) < 1.6); e.goal = L.length && rand(S) < 0.75 ? pick(S, L).d : norm(add(e.d, randDir(S), 0.6)); if (e.k === 'wyrm') for (let q = 0; q < 8 && isSea(b, at(b, e.goal)); q++) e.goal = norm(add(e.d, randDir(S), 0.5)); }
      walk(S, e, b, dt, BEASTS[e.k].speed, e.goal);
      if (e.k === 'dragon' && rand(S) < dt * 2) { disk(T, e.d, 0.55 / b.R, (j, f) => { if (!isSea(b, j) && rand(S) < 0.6) b.fire[j] = 1; b.pop[j] *= 1 - 0.35 * f; b.ctl[j] *= 0.9; }); S.fx.push({ k: 'breath', pid: b.id, id: e.id }); }
      else if (e.k === 'colossus') disk(T, e.d, 0.6 / b.R, (j, f) => { b.pop[j] *= 1 - dt * 1.5 * f; b.veg[j] *= 1 - dt * f; b.ctl[j] *= 1 - dt * 0.4 * f; b.h[j] -= dt * 0.012 * f; });
      else if (e.k === 'wyrm') { disk(T, e.d, 0.5 / b.R, (j, f) => { b.pop[j] *= 1 - dt * 1.2 * f; b.toff[j] = Math.min(24, b.toff[j] + dt * 3 * f); b.h[j] += dt * 0.02 * (rand(S) - 0.4); }); }
      else if (e.k === 'saucer' && rand(S) < dt) { disk(T, e.d, 0.45 / b.R, (j, f) => { b.pop[j] *= 1 - 0.55 * f; }); S.fx.push({ k: 'abduct', pid: b.id, d: e.d }); }
      if (e.t > 160) e.dead = 1;
    } else if (e.space) {
      if (e.hp <= 0) { e.dead = 1; log(S, 'The void leviathan is dead', { k: 'beast', big: 1 }); S.fx.push({ k: 'boom', p: e.p, size: 6 }); continue; } let tg = null, bd = 1e9; for (const s of S.ships) if (s.mode === 'orbit' || s.mode === 'cruise') { const q = dist(s.p, e.p); if (q < bd) { bd = q; tg = s; } } let g = tg?.p; if (!g) { if (!e.goal || dist(e.p, e.goal) < 15) { const B = pick(S, S.bodies); e.goal = B ? add(bodyPos(S, B), randDir(S), B.R * 2 + 10) : [90, 0, 0]; } g = e.goal; }
      e.v = add(e.v, sub(mul(norm(sub(g, e.p)), BEASTS.leviathan.speed), e.v), dt * 0.7); for (const B of S.bodies) { const o = bodyPos(S, B), q = dist(o, e.p); if (q < B.R * 1.6) e.v = add(e.v, norm(sub(e.p, o)), dt * 60); } e.p = add(e.p, e.v, dt); if (len(e.v) > 0.01) e.q = norm(e.v); if (tg && bd < 3) { tg.hp -= 45 * dt * 4; if (tg.hp <= 0) e.hp = Math.min(e.max, e.hp + 60); } if (e.t > 260) e.dead = 1;
    } else switch (e.k) {
      case 'meteor': if (e.t >= e.T) { e.dead = 1; if (b.N) strike(S, b, e.d, 'impact', { size: e.size }); else S.fx.push({ k: 'blast', pid: b.id, d: e.d, size: 2 }); if (e.size > 1.6 && b.N) log(S, `A mountain falls on ${b.name}`, { k: 'ruin', pid: b.id, d: e.d, big: 1 }); if (e.size > 1.6) { b.surge = 14; } } break;
      case 'bomb': if (e.t >= e.T) { e.dead = 1; strike(S, b, e.d, e.w); } break;
      case 'missile': { const f = clamp(e.t / e.T); e.d = toward(e.a, e.to, arc(e.a, e.to) * f); e.alt = Math.sin(f * Math.PI) * 0.35 * b.R * (0.3 + arc(e.a, e.to) * 0.4); if (f >= 1) { e.dead = 1; strike(S, b, e.to, 'nuke'); } break; }
      case 'tornado': if (!e.goal || arc(e.d, e.goal) < 0.05) e.goal = norm(add(e.d, randDir(S), 0.6)); walk(S, e, b, dt, 1.5, e.goal); disk(T, e.d, 0.42 / b.R, (j, f) => { b.pop[j] *= 1 - dt * 1.7 * f; b.veg[j] *= 1 - dt * 1.4 * f; b.fire[j] = 0; }); if (e.t > 16) e.dead = 1; break;
      case 'storm': if (rand(S) < dt * 1.6) strike(S, b, norm(add(e.d, randDir(S), 1.4 / b.R)), 'lightning'); disk(T, e.d, 1.8 / b.R, (j, f) => { b.wet[j] = Math.min(1, b.wet[j] + dt * 0.3 * f); }); walk(S, e, b, dt, 0.5, e.goal ||= norm(add(e.d, randDir(S), 0.7))); if (e.t > 14) e.dead = 1; break;
      case 'volcano': if (e.t < 9) { disk(T, e.d, 0.9 / b.R, (j, f) => { b.h[j] += dt * 0.085 * f * f; if (f > 0.72 && f < 0.95) b.lava[j] = Math.min(1, b.lava[j] + dt * 1.1); }); disk(T, e.d, 2.6 / b.R, (j, f) => { b.rad[j] = Math.min(0.25, b.rad[j] + dt * 0.012 * f); }); b.seaDirty = true; if (rand(S) < dt * 3) S.fx.push({ k: 'erupt', pid: b.id, d: e.d }); } else if (e.t > 40 || rand(S) < 0.5 * dt) { if (e.t > 40) e.dead = 1; if (rand(S) < 0.3) S.fx.push({ k: 'smoke', pid: b.id, d: e.d }); } break;
      case 'tsunami': { const w0 = (e.t - dt) * 2.6 / b.R, w1 = e.t * 2.6 / b.R, k = clamp(1 - e.t / 9), D = T.dir; for (let i = 0; i < T.n; i++) { if (b.h[i] < b.sea || b.h[i] > b.sea + 0.16 * k + 0.02) continue; const w = arc(e.d, [D[i * 3], D[i * 3 + 1], D[i * 3 + 2]]); if (w > w0 && w <= w1) { b.pop[i] *= 1 - 0.85 * k; b.ctl[i] *= 1 - 0.5 * k; b.fire[i] = 0; b.wet[i] = 1; b.veg[i] *= 0.7; } } if (e.t > 9) e.dead = 1; break; }
      case 'beam': disk(T, e.d, 0.45 / b.R, (j, f) => { b.pop[j] *= 1 - dt * 5 * f; b.ctl[j] *= 1 - dt * 4 * f; b.veg[j] = 0; b.lava[j] = Math.min(1, b.lava[j] + dt * 1.6 * f); b.h[j] -= dt * 0.05 * f; }); b.seaDirty = true; for (const q of S.ents) if (q.hp && q.pid === b.id && !q.space && arc(q.d, e.d) < 0.6 / b.R) q.hp -= 200 * dt; if (e.t > 3) e.dead = 1; break;
      case 'hole': { e.r = Math.min(b.R * 1.05, 0.4 + e.t * b.R * 0.085); if (b.N) { disk(T, e.d, (e.r * 1.25) / b.R, (j, f) => { b.pop[j] *= 1 - dt * 3 * f; b.ctl[j] *= 1 - dt * 2 * f; b.veg[j] *= 1 - dt * 2; b.h[j] = Math.max(-2.5, b.h[j] - dt * 1.4 * f); }); } b.shake = 0.6; if (e.t > 13) { e.dead = 1; destroy(S, b, 'A black hole swallows'); } break; }
      case 'moonfall': { const m = S.byId[e.moon]; if (!m) { e.dead = 1; break; } e.a0 ??= m.a; m.pull = clamp(e.t / 9); if (e.t >= 9) { e.dead = 1; const o = bodyPos(S, b), p = bodyPos(S, m), q = norm(sub(p, o)); destroy(S, m, '', true); if (b.N) { const d = norm(toLocalDir(S, b, q)); strike(S, b, d, 'impact', { size: 3.4 }); disk(T, d, 2.2, (j, f) => { b.toff[j] += 60 * f; if (rand(S) < 0.5) b.fire[j] = 1; }); b.surge = 40; } log(S, `${m.name} falls on ${b.name}`, { k: 'ruin', pid: b.id, big: 1 }); } break; }
      case 'thrown': break;
    }
  }
  if (S.ents.some((e) => e.dead)) S.ents = S.ents.filter((e) => !e.dead); for (const b of S.bodies) { if (b.surge > 0) b.surge -= dt; b.shake = Math.max(0, b.shake - dt * 0.4); }
}
const toLocalDir = (S, b, q) => norm(toLocal(S, b, add(bodyPos(S, b), q, 10)));
export function destroy(S, b, text = 'destroyed', quiet) {
  const p = bodyPos(S, b); S.fx.push({ k: 'shatter', p, R: b.R, col: b.col.rock, a: b.a }); for (const c of S.cities) if (c && c.pid === b.id) S.cities[c.id] = null; for (const s of S.ships) if (s.pid === b.id) { if (s.mode === 'orbit' && rand(S) < 0.5) { s.mode = 'cruise'; s.to = 0; s.pid = 0; } else s.hp = -1; }
  S.outposts = S.outposts.filter((o) => o.pid !== b.id); for (const m of S.bodies) if (m.parent === b.id) { const q = bodyPos(S, m); m.parent = 0; m.a = len(q); m.inc = 0; m.ph = Math.atan2(q[2], q[0]); m.ph -= S.year / (210 * Math.pow(m.a / 150, 1.5)) * Math.PI * 2; }
  removeBody(S, b); S.ents = S.ents.filter((e) => e.pid !== b.id || e.dead || e.space); S.debris.push({ p, a: len(p), y: S.year, R: b.R, col: b.col.rock, ph: Math.atan2(p[2], p[0]) - S.year / (210 * Math.pow(Math.max(1, len(p)) / 150, 1.5)) * Math.PI * 2 }); if (S.debris.length > 6) S.debris.shift();
  for (const n of civ(S)) { delete n.by[b.id]; delete n.force[b.id]; capitalCheck(S, n); } if (!quiet) log(S, `${text} ${b.name}`, { k: 'ruin', big: 1 });
}
// events that come by themselves
export function chance(S) {
  const worlds = S.bodies.filter(solid), b = worlds.length && pick(S, worlds); if (!b) return; const dark = b.age === 'dark' ? 4 : 1, ash = b.age === 'ash' ? 6 : 1, d = randDir(S), life = b.stats.pop > 1;
  if (S.laws.disasters && b.air > 0 && rand(S) < 0.022 * ash) { const r = rand(S); if (r < 0.3) { let q = d; for (let i = 0; i < 20 && isSea(b, at(b, q)); i++) q = randDir(S); if (ash > 1 || r < 0.12) { add_(S, { k: 'volcano', pid: b.id, d: q }); log(S, `A volcano wakes on ${b.name}`, { k: 'ruin', pid: b.id, d: q }); } else if (b.air > 0.2) add_(S, { k: 'tornado', pid: b.id, d: q, h: perp(q) }); } else if (r < 0.5 && b.air > 0.2) add_(S, { k: 'storm', pid: b.id, d }); else if (r < 0.7) { strike(S, b, d, 'quake'); if (life) log(S, `The ground shakes on ${b.name}`, { k: 'ruin', pid: b.id, d, small: 1 }); } else if (r < 0.9) meteor(S, b, d, 0.25 + rand(S) * 0.35); else if (b.comp?.[at(b, d)]) add_(S, { k: 'tsunami', pid: b.id, d }); }
  if (S.laws.plagues && rand(S) < 0.004) { const L = S.cities.filter((c) => c && c.pop > 6 && S.byId[c.pid].inf[at(S.byId[c.pid], c.d)] === 0); if (L.length) { const c = pick(S, L), B = S.byId[c.pid]; B.inf[at(B, c.d)] = 0.1; log(S, `A plague breaks out in ${c.name}`, { k: 'ruin', pid: c.pid, d: c.d }); } }
  if (S.laws.monsters && life && rand(S) < 0.003 * dark && S.ents.filter((e) => e.beast).length < 3) { let q = d; for (let i = 0; i < 20 && isSea(b, at(b, q)); i++) q = randDir(S); if (dark > 1 && rand(S) < 0.4) { wild(S, b, q, UNDEAD, 1); b.vigor[UNDEAD] = 0.7; log(S, `The dead rise on ${b.name}`, { k: 'beast', pid: b.id, d: q, big: 1 }); } else beast(S, b, q, pick(S, ['dragon', 'colossus', 'wyrm', 'saucer'])); }
}

