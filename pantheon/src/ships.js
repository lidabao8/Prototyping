// Every ship is a real object: it has a name, a hull, a task, and a history.
import { rand, range, pick, clamp, topo, arc, toward, add, sub, mul, norm, cross, dot, len, dist, perp, cellDir, disk } from './math.js';
import { SHIPS, FIRST_WILD, PIRATE } from './data.js';
import { shipName } from './names.js';
import { at, cdir, solid, bodyPos, toWorld, toLocal, orbitR, ground, isSea } from './bodies.js';
import { nat, civ, citiesOf, atWar, log, foundCity, captureCity, shift, hasPort, habitable, newNation, rel } from './nations.js';
import { blast } from './ents.js';

export const isSpace = (s) => !SHIPS[s.type].sea;
export function spawnShip(S, type, n, o = {}) {
  const D = SHIPS[type]; if (S.ships.length > 340) return null; const N = nat(S, n), t = S.cultures[N?.cul]?.tongue || 0, k = 1 + Math.max(0, (N?.tech || 7) - D.tech) * 0.14;
  const s = { id: S.nextId++, type, n, name: o.name || shipName(S, t), hp: D.hp * k, max: D.hp * k, dmg: D.dmg * k, speed: D.speed * (1 + Math.max(0, (N?.tech || 7) - D.tech) * 0.08), pid: o.pid || 0, home: o.city?.id || 0, mode: 'dock', p: [0, 0, 0], v: [0, 0, 0], q: [0, 0, 1], cool: rand(S), born: S.year, kills: 0, trips: 0, task: null, fleet: 0, t: 0, city: o.city?.id || 0 };
  if (o.city) { s.pid = o.city.pid; s.d = o.city.d; } S.ships.push(s); return s;
}
// a path across the water: A* on the hidden samples
export function seaPath(b, from, to) {
  if (from < 0 || to < 0 || b.comp[from] !== b.comp[to] || !b.comp[from]) return null; const T = topo(b.N), g = new Float32Array(T.n).fill(1e9), prev = new Int32Array(T.n).fill(-1), heap = [], goal = cellDir(T, to), st = T.step;
  const H = (i) => arc(cellDir(T, i), goal) / st; const push = (f, i) => { let k = heap.length; heap.push([f, i]); while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= f) break; heap[k] = heap[p]; k = p; } heap[k] = [f, i]; };
  const pop = () => { const r = heap[0], x = heap.pop(); if (heap.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= x[0]) break; heap[k] = heap[c]; k = c; } heap[k] = x; } return r; };
  g[from] = 0; push(H(from), from); let n = 0; while (heap.length && n++ < 30000) {
    const [f, i] = pop(); if (i === to) break; if (f > g[i] + H(i) + 0.01) continue; for (let q = 0; q < 4; q++) { const j = T.nb[i * 4 + q]; if (!b.comp[j]) continue; let shore = 0; for (let r = 0; r < 4; r++) if (!b.comp[T.nb[j * 4 + r]]) shore += 0.6; const c = g[i] + 1 + shore; if (c < g[j]) { g[j] = c; prev[j] = i; push(c + H(j), j); } }
  }
  if (prev[to] < 0 && from !== to) return null; const L = []; for (let i = to; i >= 0; i = prev[i]) L.push(cellDir(T, i)); L.reverse();
  const out = [L[0]]; for (let i = 2; i < L.length - 1; i += 3) out.push(norm(add(add(L[i - 1], L[i]), L[i + 1]))); out.push(L[L.length - 1]); return out;
}
export function sail(S, s, to, task) { const b = S.byId[s.pid]; if (!b) return false; const path = seaPath(b, at(b, s.d), to); if (!path) return false; s.path = path; s.k = 0; s.mode = 'sea'; s.task = task; return true; }
function launchSea(S, b, c, type, to, task) { const s = spawnShip(S, type, c.n, { city: c }); if (!s) return null; s.d = cdir(b, c.pc); if (!sail(S, s, to, task)) { s.hp = -1; return null; } return s; }
export function goTo(S, s, pid) { if (s.to === pid && s.mode === 'cruise') return; if (s.pid === pid && s.mode === 'orbit') return; if (s.mode === 'dock') { s.next = pid; s.mode = 'launch'; s.t = 0; return; } if (s.mode === 'launch' || s.mode === 'land') { s.next = pid; return; } if (s.mode === 'orbit' && S.gates.some((g) => (g.a === pid && g.b === s.pid) || (g.b === pid && g.a === s.pid))) { const b = S.byId[pid]; if (b) { S.fx.push({ k: 'warp', p: s.p.slice() }); s.p = add(bodyPos(S, b), norm([range(S, -1, 1), range(S, -0.3, 0.3), range(S, -1, 1)]), orbitR(b)); S.fx.push({ k: 'warp', p: s.p.slice() }); enterOrbit(S, s, b); return; } } s.to = pid; s.mode = 'cruise'; s.pid = 0; }
function enterOrbit(S, s, b) { const o = bodyPos(S, b), r = sub(s.p, o), u = norm(r); let w = sub(s.v, mul(u, dot(s.v, u))); if (len(w) < 0.01) w = perp(u); s.orb = { u, w: norm(w), r: len(r), ph: 0, R: orbitR(b) + range(S, 0, 1.6) * (0.4 + b.R * 0.06) }; s.mode = 'orbit'; s.pid = b.id; s.to = 0; s.t = 0; if (s.next) { const n = s.next; s.next = 0; if (n !== b.id) goTo(S, s, n); } }
export function land(S, s, d, task) { s.mode = 'land'; s.t = 0; s.d = d; s.from = null; if (task) s.task = task; }
export function killShip(S, s, by) { if (s.dead) return; s.dead = true; s.hp = 0; S.fx.push({ k: 'boom', p: s.p.slice(), size: SHIPS[s.type].size * 3, sea: SHIPS[s.type].sea ? s.pid : 0, d: s.d }); if (by) { by.kills++; const n = nat(S, s.n); if (s.kills > 2 || s.type === 'dreadnought' || s.type === 'cruiser') log(S, `The ${s.name}${n ? ' of ' + n.name : ''} is destroyed by the ${by.name}`, { k: 'space', small: s.type !== 'dreadnought', pid: s.pid }); } if (s.n < FIRST_WILD && nat(S, s.n)) nat(S, s.n).exh += s.max * 0.00025; }

export function shipsTick(S, dt) {
  const orb = S.orbiters = {}; for (const s of S.ships) if (s.mode === 'orbit') (orb[s.pid] ||= []).push(s);
  for (const s of S.ships) {
    s.p0 = s.p; if (s.hp <= 0) { killShip(S, s); continue; } const D = SHIPS[s.type]; s.cool -= dt; s.t += dt; if (s.hp < s.max) s.hp = Math.min(s.max, s.hp + dt * s.max * (s.mode === 'dock' ? 0.05 : 0.004));
    if (D.sea) { seaTick(S, s, dt); continue; }
    const b = S.byId[s.pid];
    if (s.mode !== 'cruise' && !b) { s.mode = 'cruise'; s.to = 0; s.pid = 0; }
    if (s.mode === 'dock') { s.p = toWorld(S, b, s.d, ground(b, s.d)); dockTask(S, s); }
    else if (s.mode === 'launch') { const f = clamp(s.t / 3), g = ground(b, s.d), r = g + (orbitR(b) - g) * f * f, p = toWorld(S, b, s.d, r); s.v = mul(sub(p, s.p), 1 / dt); s.q = norm(sub(p, bodyPos(S, b))); s.p = p; if (f >= 1) { s.v = perp(s.q); enterOrbit(S, s, b); } }
    else if (s.mode === 'land') { const o = bodyPos(S, b), T = toWorld(S, b, s.d, ground(b, s.d)); if (!s.from) s.from = { u: norm(sub(s.p, o)), r: dist(s.p, o) }; const f = clamp(s.t / 4), e = f * f * (3 - 2 * f), td = norm(sub(T, o)), A = arc(s.from.u, td), u = toward(s.from.u, td, A * e), r = s.from.r + (dist(T, o) - s.from.r) * (f * f), p = add(o, u, r); s.q = norm(add(sub(p, s.p), u, 0.02)); s.p = p; if (f >= 1) { s.q = td; arrive(S, s, b); } }
    else if (s.mode === 'orbit') { const O = s.orb, o = bodyPos(S, b); O.r += (O.R - O.r) * Math.min(1, dt * 0.6); O.ph += dt * 5 / O.r; const c = Math.cos(O.ph), e = Math.sin(O.ph), p = [0, 1, 2].map((i) => o[i] + (O.u[i] * c + O.w[i] * e) * O.r); s.q = [0, 1, 2].map((i) => -O.u[i] * e + O.w[i] * c); s.v = mul(s.q, 5); s.p = p; orbitTask(S, s, b); }
    else cruise(S, s, dt);
    if (s.dmg > 0 && s.cool <= 0) fight(S, s, orb);
  }
  if (S.ships.some((s) => s.dead)) S.ships = S.ships.filter((s) => !s.dead);
}
function cruise(S, s, dt) {
  let b = S.byId[s.to]; if (!b) { const h = S.cities[s.home]; b = S.byId[h?.pid] || pick(S, S.bodies); if (!b) return; s.to = b.id; }
  const now = bodyPos(S, b), d0 = dist(s.p, now), eta = Math.min(40, d0 / s.speed), tp = bodyPos(S, b, S.year + eta); let w = norm(sub(tp, s.p));
  const sun = len(s.p), sr = S.star.R * 2.4; if (sun < sr) w = norm(add(w, norm(s.p), 2.5 * (1 - sun / sr) + 0.4)); for (const o of S.bodies) if (o !== b) { const q = bodyPos(S, o), e = dist(q, s.p), r = o.R * 1.7 + 1; if (e < r) w = norm(add(w, norm(sub(s.p, q)), 2.2 * (1 - e / r) + 0.3)); }
  const sp = Math.min(s.speed, 4 + d0 * 0.55), bv = mul(sub(bodyPos(S, b, S.year + 0.1), now), 10), near = clamp(1 - d0 / 60); s.v = add(s.v, sub(add(mul(w, sp), bv, near), s.v), Math.min(1, dt * 1.6)); s.p = add(s.p, s.v, dt); s.q = norm(add(s.v, bv, -near * 0.9)); if (dist(s.p, bodyPos(S, b)) < orbitR(b) + 1.5) enterOrbit(S, s, b);
}
const hostileTo = (S, s, e) => S.hostile[s.n * 256 + e.n];
function fight(S, s, orb) {
  s.cool = range(S, 0.35, 0.7); let foe = null, bd = 1e9; const near = s.mode === 'orbit' ? orb[s.pid] || [] : s.mode === 'cruise' ? S.ships : []; for (const e of near) if (e !== s && e.hp > 0 && hostileTo(S, s, e) && e.mode !== 'dock' && isSpace(e)) { const d = dist(s.p, e.p) * (e.dmg ? 1 : 1.3); if (d < bd && (d < 13 || (s.mode === 'orbit' && d < S.byId[s.pid].R * 2.9))) { bd = d; foe = e; } }
  for (const m of S.ents) if (m.space && m.hp > 0) { const d = dist(m.p, s.p); if (d < 14 && d < bd) { bd = d; foe = m; } }
  if (!foe && s.mode === 'orbit') { for (const o of S.outposts) if (o.pid === s.pid && o.n !== s.n && (S.hostile[s.n * 256 + o.n] || !o.n) && s.n < FIRST_WILD) { o.hp -= s.dmg; S.fx.push({ k: 'shot', a: s.id, o: o.id, n: s.n }); if (o.hp <= 0) { const w = nat(S, o.n); o.n = s.n; o.hp = o.max; log(S, `${nat(S, s.n).name} takes ${o.name}${w ? ' from ' + w.name : ''}`, { k: 'war', pid: o.pid, n: s.n }); } return; } }
  if (!foe) return; if (rand(S) < 0.78) { foe.hp -= s.dmg * range(S, 0.6, 1.4); if (foe.hp <= 0 && !foe.space) killShip(S, foe, s); else if (foe.hp <= 0) s.kills++; } S.fx.push({ k: 'shot', a: s.id, b: foe.id, n: s.n, big: s.dmg > 20 });
}

// what a ship does when it reaches the ground
function arrive(S, s, b) {
  const t = s.task, n = nat(S, s.n); s.mode = 'dock'; s.t = 0;
  if (!t || !n) return;
  if (t.k === 'colony') {
    const i = at(b, s.d); if (isSea(b, i) || (b.own[i] && b.own[i] !== s.n)) { s.hp = -1; return; } const first = !citiesOf(S, s.n, b.id).length, c = foundCity(S, b, s.d, n, { r: 1.0, pop: 0.3, loyal: 70 }); c.space = 0.3; n.by[b.id] ||= { pop: 4, area: 4, front: 0 }; n.force[b.id] = (n.force[b.id] || 0) + 1.5; const k = 'colony' + b.id, f1 = !S.firsts[k]; if (f1) S.firsts[k] = n.name;
    log(S, f1 ? `${n.name} is the first to settle ${b.name}` : first ? `${n.name} settles ${b.name}` : `${n.name} founds ${c.name} on ${b.name}`, { k: 'space', pid: b.id, d: s.d, n: s.n, big: f1 }); s.dead = true;
  } else if (t.k === 'invade') {
    const c = S.cities[t.city], foe = c && nat(S, c.n); if (!c || !atWar(S, s.n, c.n)) { s.next = S.byId[t.home] ? t.home : 0; s.task = { k: 'home', pid: t.home }; s.mode = 'launch'; s.t = 0; return; }
    beach(S, b, s.d, n, foe, 5 + n.tech, c); s.trips++; log(S, `Troops of ${n.name} land near ${c.name} on ${b.name}`, { k: 'war', pid: b.id, d: s.d, n: s.n }); s.cargo = 0; s.task = { k: 'home', pid: t.home }; s.mode = 'launch'; s.t = 0; s.next = t.home;
  } else if (t.k === 'trade') {
    const c = S.cities[t.to], o = S.cities[t.from]; s.trips++; if (c && nat(S, c.n)) { const m = nat(S, c.n), v = 9 + n.tech; n.gold += v; if (m !== n) { m.gold += v; shift(S, n, m, 4); const a = Math.max(n.tech, m.tech); n.tech += (a - n.tech) * 0.02; m.tech += (a - m.tech) * 0.02; } c.sup = 1; s.city = c.id; if (o) { const B = S.byId[o.pid]; if (B?.N && b.N && S.laws.plagues && B.inf[at(B, o.d)] > 0 && rand(S) < 0.25) { const i = at(b, c.d); if (b.inf[i] === 0) { b.inf[i] = 0.1; log(S, `The ${s.name} carries plague to ${c.name}`, { k: 'ruin', pid: b.id, d: c.d }); } } } s.task = o ? { k: 'trade', to: t.from, from: t.to } : null; } else s.task = null;
  } else if (t.k === 'home') { s.task = null; s.cargo = 1; }
}
export function beach(S, b, d, n, foe, force, c) { const T = topo(b.N); n.force[b.id] = (n.force[b.id] || 0) + force; n.by[b.id] ||= { pop: 0.5, area: 2, front: 0 }; let k = 0; disk(T, d, 0.75 / b.R, (i) => { if (!isSea(b, i) && b.own[i] !== n.id && (!b.own[i] || S.hostile[n.id * 256 + b.own[i]])) { b.own[i] = n.id; b.ctl[i] = 0.75; b.cit[i] = 0; b.pop[i] = Math.max(0.02, b.pop[i] * 0.8); k++; } }); if (c) n.aim[b.id] = { c: c.id, d: c.d, y: S.year }; S.fx.push({ k: 'battle', pid: b.id, d, t: n.tech }); return k; }


function dockTask(S, s) {
  if (s.t < 2.5) return; const t = s.task; if (!t || s.type === 'lander' || s.dmg > 2) { if (s.dmg > 2 || !t) { if (s.type === 'hauler') { s.hp = s.t > 30 ? -1 : s.hp; assignTrade(S, s); } else if (s.type !== 'lander' || s.fleet) { s.mode = 'launch'; s.t = 0; } } return; }
  if (t.k === 'colony' || t.k === 'station') { s.mode = 'launch'; s.t = 0; return; }
  if (t.k === 'trade') { const c = S.cities[t.to], b = c && S.byId[c.pid]; if (!c || atWar(S, s.n, c.n) || b.block?.[s.n]) { if (s.t > 14) s.task = null; return; } s.next = c.pid; s.mode = 'launch'; s.t = 0; }
}
function assignTrade(S, s) { const n = nat(S, s.n); if (!n || n.dead) return; const here = S.cities[s.city], L = S.cities.filter((c) => c && c.space >= 0.3 && here && c.id !== here.id && (c.pid !== here.pid || rand(S) < 0.3) && !atWar(S, s.n, c.n) && (c.n === s.n || rel(n, nat(S, c.n)) > -25)); if (here && L.length) s.task = { k: 'trade', to: pick(S, L).id, from: here.id }; }
function orbitTask(S, s, b) {
  const t = s.task; if (s.t < 1.5) return; if (s.order) { const o = s.order; if (b.id !== o) { goTo(S, s, o); } else s.order = 0; return; } if (!t) {
    if (s.type === 'hauler' || (s.type === 'lander' && !s.fleet)) { const c = citiesOf(S, s.n, b.id).find((x) => x.space >= 1) || null; if (c) { s.city = c.id; s.task = { k: 'home' }; land(S, s, c.d); } else { const h = S.cities[s.home]; if (h && h.n === s.n && h.pid !== b.id) goTo(S, s, h.pid); else if (s.t > 20) { const q = citiesOf(S, s.n).find((x) => x.space >= 1); if (q) s.home = q.id; else s.hp = -1; } } } return; }
  if (t.k === 'colony') { if (b.id !== t.pid) { goTo(S, s, t.pid); return; } if (!solid(b)) { s.hp = -1; return; } let d = t.d; if (!d || (b.own[at(b, d)] && b.own[at(b, d)] !== s.n)) { d = site(S, b, nat(S, s.n)); if (!d) { s.task = null; s.hp = -1; return; } t.d = d; } land(S, s, d); }
  else if (t.k === 'station') { if (b.id !== t.pid) { goTo(S, s, t.pid); return; } const n = nat(S, s.n); if (S.outposts.filter((o) => o.pid === b.id).length >= (b.kind === 'gas' ? 3 : 1)) { s.hp = -1; return; } station(S, b, n); s.dead = true; }
  else if (t.k === 'trade') { const c = S.cities[t.to]; if (!c) { s.task = null; return; } if (b.id !== c.pid) goTo(S, s, c.pid); else { s.city = c.id; land(S, s, c.d); } }
  else if (t.k === 'invade') { if (b.id !== t.pid) { goTo(S, s, t.pid); return; } const c = S.cities[t.city]; if (!c || !atWar(S, s.n, c.n)) { s.task = { k: 'home' }; return; } let d = null; for (let i = 0; i < 24 && !d; i++) { const q = toward(c.d, norm(add(c.d, [range(S, -1, 1), range(S, -1, 1), range(S, -1, 1)])), range(S, 1, 2) / b.R); if (!isSea(b, at(b, q))) d = q; } land(S, s, d || c.d); }
  else if (t.k === 'home') { const h = S.cities[s.home]?.n === s.n ? S.cities[s.home] : citiesOf(S, s.n).find((x) => x.space >= 1); if (!h) { s.task = null; return; } s.home = h.id; if (b.id !== h.pid) goTo(S, s, h.pid); else { s.city = h.id; land(S, s, h.d); } }
  else if (t.k === 'guard') { if (b.id !== t.pid && S.byId[t.pid]) goTo(S, s, t.pid); }
}
export function station(S, b, n) { const o = { id: S.nextId++, pid: b.id, n: n?.id || 0, name: `${b.name} ${pick(S, ['Station', 'Depot', 'Works', 'Anchorage'])}`, hp: 160, max: 160, born: S.year, ph: rand(S) * 6.28, inc: range(S, -0.5, 0.5) }; S.outposts.push(o); log(S, `${n.name} builds ${o.name}`, { k: 'space', pid: b.id, n: n.id }); return o; }
export function site(S, b, n) { let best = null, bs = 0.04; const T = topo(b.N); for (let k = 0; k < 90; k++) { const i = Math.floor(rand(S) * T.n); if (isSea(b, i) || b.own[i]) continue; const v = habitable(S, b, i, n) + rand(S) * 0.08; if (v > bs) { bs = v; best = cellDir(T, i); } } return best; }

function seaTick(S, s, dt) {
  const b = S.byId[s.pid]; if (!b || !b.N) { s.hp = -1; return; } if (s.mode === 'dock') { if (s.t < 2) return; const c = S.cities[s.city], t = s.task; if (!c || c.pc < 0) { s.hp = -1; return; } if (t?.k === 'trade') { const e = S.cities[t.to]; if (!e || atWar(S, s.n, e.n) || !sail(S, s, e.pc, t)) s.hp = -1; } else s.hp = -1; return; }
  let step = s.speed * dt / b.R * 0.9; while (step > 0 && s.k < s.path.length) { const g = s.path[s.k], w = arc(s.d, g); if (w <= step) { step -= w; s.d = g; s.k++; } else { const nd = toward(s.d, g, step), h = norm(sub(nd, s.d)); s.h = s.h ? norm(add(s.h, h, 0.35)) : h; s.d = nd; step = 0; } }
  if (isSea(b, at(b, s.d)) === false && s.k < s.path.length && rand(S) < 0.05) { s.hp -= 5; }
  s.p = toWorld(S, b, s.d, b.R); if (s.dmg > 2 && s.cool <= 0) { s.cool = 0.6; let foe = null, bd = 1.3 / b.R; for (const e of S.ships) if (e.pid === s.pid && e !== s && SHIPS[e.type].sea && e.mode === 'sea' && hostileTo(S, s, e)) { const w = arc(e.d, s.d); if (w < bd) { bd = w; foe = e; } } if (foe) { foe.hp -= s.dmg * range(S, 0.5, 1.5); S.fx.push({ k: 'cannon', pid: b.id, a: s.d, b: foe.d }); if (foe.hp <= 0) killShip(S, foe, s); } }
  if (s.k >= s.path.length) seaArrive(S, s, b);
}
function seaArrive(S, s, b) {
  const t = s.task || (s.task = { k: 'hunt' }), n = nat(S, s.n); if (!n) { s.hp = -1; return; }
  if (t.k === 'trade') { const c = S.cities[t.to]; s.trips++; if (!c) { s.hp = -1; return; } const m = nat(S, c.n); n.gold += 2.5; if (m && m !== n && m.id < FIRST_WILD) { m.gold += 2.5; shift(S, n, m, 1.5); const a = Math.max(n.tech, m.tech); n.tech += (a - n.tech) * 0.008; m.tech += (a - m.tech) * 0.008; } const o = S.cities[t.from], i = at(b, c.d); if (o && S.laws.plagues && b.inf[at(b, o.d)] > 0 && b.inf[i] === 0 && rand(S) < 0.3) b.inf[i] = 0.08; s.city = c.id; s.mode = 'dock'; s.t = 0; s.task = { k: 'trade', to: t.from, from: t.to }; if (s.trips > 24) s.dead = true; }
  else if (t.k === 'settle') { const i = at(b, t.d); if (!b.own[i] && !isSea(b, i)) { const c = foundCity(S, b, t.d, n, { r: 0.8, pop: 0.2, loyal: 80 }); log(S, `Settlers of ${n.name} cross the sea and found ${c.name}`, { k: 'city', pid: b.id, d: t.d, n: n.id }); } s.dead = true; }
  else if (t.k === 'raid') { const c = S.cities[t.city]; if (c && atWar(S, s.n, c.n)) { const st = Math.min(n.force[b.id] || 0, 3.5 + n.tech); beach(S, b, t.d, n, nat(S, c.n), st * 0.25, c); log(S, `Troops of ${n.name} land near ${c.name}`, { k: 'war', pid: b.id, d: t.d, n: n.id, small: 1 }); } s.dead = true; }
  else { const T = topo(b.N); for (let k = 0; k < 20; k++) { const i = Math.floor(rand(S) * T.n); if (b.comp[i] === b.comp[at(b, s.d)] && arc(cellDir(T, i), s.d) < 6 / b.R) { sail(S, s, i, t); break; } } if (s.k >= s.path.length) s.k = s.path.length - 1; if (S.year - s.born > 60 && s.n !== PIRATE) s.dead = true; }
}
const coast = (S, b, d, ang, comp, own) => { const T = topo(b.N), out = []; disk(T, d, ang, (i) => { if (b.h[i] >= b.sea && (own === undefined || b.own[i] === own)) for (let q = 0; q < 4; q++) { const j = T.nb[i * 4 + q]; if (b.comp[j] === comp) { out.push([i, j]); break; } } }); return out.length ? pick(S, out) : null; };

// one year of shipbuilding and orders for a nation
export function navyYear(S, n) {
  const cs = citiesOf(S, n.id), my = S.ships.filter((s) => s.n === n.id), cnt = (t) => my.reduce((a, s) => a + (s.type === t), 0), war = S.wars.filter((w) => w.A.includes(n.id) || w.B.includes(n.id));
  const foes = new Set(); for (const w of war) for (const x of w.A.includes(n.id) ? w.B : w.A) foes.add(x);
  const buy = (t) => n.tech >= SHIPS[t].tech && n.gold >= SHIPS[t].cost && (n.gold -= SHIPS[t].cost, true);
  // the sea
  const ports = cs.filter((c) => { const b = S.byId[c.pid]; if (!b) return false; if (c.pc >= 0 && !b.comp[c.pc]) c.pc = -1; c.port = c.pc >= 0 ? b.comp[c.pc] : 0; return c.port; });
  if (ports.length && S.ships.length < 260) {
    const c = pick(S, ports), b = S.byId[c.pid];
    if (cnt('boat') < Math.min(5, ports.length) && rand(S) < 0.3) { const L = S.cities.filter((e) => e && e.pid === c.pid && e !== c && e.pc >= 0 && b.comp[e.pc] === c.port && !atWar(S, n.id, e.n) && arc(e.d, c.d) > 2 / b.R); if (L.length && buy('boat')) { const e = pick(S, L); launchSea(S, b, c, 'boat', e.pc, { k: 'trade', to: e.id, from: c.id }); } }
    if (S.laws.expansion && n.tech > 1.8 && cnt('settler') < 1 && rand(S) < 0.16) { const T = topo(b.N); let bi = null, bs = 0.12; for (let k = 0; k < 40; k++) { const i = Math.floor(rand(S) * T.n); if (b.comp[i] !== c.port) continue; for (let q = 0; q < 4; q++) { const j = T.nb[i * 4 + q]; if (b.h[j] >= b.sea && !b.own[j]) { const v = habitable(S, b, j, n) - arc(cellDir(T, j), c.d) * 0.06; if (v > bs) { bs = v; bi = [j, i]; } } } } if (bi && buy('settler')) launchSea(S, b, c, 'settler', bi[1], { k: 'settle', d: cellDir(T, bi[0]) }); }
    if (war.length) { const L = S.cities.filter((e) => e && e.pid === c.pid && foes.has(e.n) && e.port === c.port); if (L.length) { if (cnt('transport') < 3 && rand(S) < 0.3 && n.gold > 22 && n.tech > 2) { const e = L.reduce((x, y) => arc(x.d, c.d) < arc(y.d, c.d) ? x : y), q = coast(S, b, e.d, 1.6 / b.R, c.port, e.n); if (q && buy('transport')) launchSea(S, b, c, 'transport', q[1], { k: 'raid', city: e.id, d: cellDir(topo(b.N), q[0]) }); } if (cnt('galley') < 3 && rand(S) < 0.3 && buy('galley')) launchSea(S, b, c, 'galley', pick(S, L).pc, { k: 'hunt' }); } }
  }
  // space
  if (n.tech < 7 || !S.laws.spaceflight) return; const yards = cs.filter((c) => c.space >= 1); if (!yards.length) return; const cap = 5 + Math.floor((n.tech - 7) * 3) + yards.length, sp = my.filter(isSpace); if (sp.length < cap && S.ships.length < 320) {
    const y = pick(S, yards), first = !S.firsts.ship, warish = war.length > 0; let made = null; const make = (t) => buy(t) && (made = spawnShip(S, t, n.id, { city: y }));
    if (S.laws.expansion && cnt('ark') < 1 && n.tech >= 7.2 && rand(S) < (warish ? 0.06 : 0.22)) {
      let bb = null, bs = 0; for (const b of S.bodies) { if (b.id === y.pid && b.kind === 'solid') continue; const mine = citiesOf(S, n.id, b.id).length; let v = 0; if (solid(b)) { if (b.stats.area > b.stats.land * 0.7) continue; v = (b.stats.land * b.R * b.R * 0.02 + 0.4) * (b.air > 0.24 && !b.tox ? 1.6 : 0.7) / (1 + mine * 1.5); } else { const st = S.outposts.filter((o) => o.pid === b.id); if (st.length >= (b.kind === 'gas' ? 3 : 1) || st.some((o) => o.n === n.id)) continue; v = 0.6; } v *= 40 / (40 + dist(bodyPos(S, b), bodyPos(S, S.byId[y.pid]))) * range(S, 0.5, 1.5); if (v > bs) { bs = v; bb = b; } }
      if (bb && make('ark')) made.task = solid(bb) ? { k: 'colony', pid: bb.id, d: site(S, bb, n) } : { k: 'station', pid: bb.id };
    }
    if (!made && cnt('hauler') < Math.min(5, 1 + yards.length) && rand(S) < 0.25 && S.cities.some((c) => c && c.space >= 0.3 && c.id !== y.id && !atWar(S, n.id, c.n)) && make('hauler')) assignTrade(S, made);
    const far = [...foes].some((f) => { const m = nat(S, f); return m && (m.tech > 6.9 || Object.keys(m.by).some((k) => +k !== y.pid)); }), need = warish && far ? 1 : 0.13, wn = cnt('corvette') + cnt('cruiser') + cnt('dreadnought');
    if (!made && rand(S) < need * 0.55 && wn < (warish ? 12 : 3 + n.tech - 7)) { made = (n.tech >= 9 && rand(S) < 0.4 && make('dreadnought')) || (n.tech >= 8 && rand(S) < 0.6 && make('cruiser')) || make('corvette'); }
    if (!made && warish && far && cnt('lander') < 4 && rand(S) < 0.5 && make('lander')) made.cargo = 1;
    if (made && first) { S.firsts.ship = n.name; log(S, `${n.name} launches the first spaceship, the ${made.name}`, { k: 'space', pid: y.pid, d: y.d, n: n.id, big: 1 }); }
  }
  // missiles
  if (war.length && S.laws.nukes && n.tech > 6.3 && n.gold > 160 && rand(S) < 0.03 + n.exh * 0.05) { const L = S.cities.filter((e) => e && foes.has(e.n) && cs.some((c) => c.pid === e.pid)); if (L.length) { const e = pick(S, L), c = cs.find((x) => x.pid === e.pid); n.gold -= 130; S.ents.push({ id: S.nextId++, k: 'missile', pid: c.pid, a: c.d, d: c.d, to: e.d, t: 0, T: 2 + arc(c.d, e.d) * 2, n: n.id, city: e.name }); const m = nat(S, e.n); shift(S, n, m, -30); m.exh += 0.1; log(S, `${n.name} launches a nuclear missile at ${e.name}`, { k: 'war', pid: c.pid, d: c.d, n: n.id, big: 1 }); } }
  // a fleet for a war on another world
  if (war.length && yards.length && !S.fleets.some((f) => f.n === n.id)) {
    const L = S.cities.filter((e) => e && foes.has(e.n) && (e.pid !== yards[0].pid)), posts = S.outposts.filter((o) => foes.has(o.n)); if (L.length || posts.length) { let tgt = null, bs = 1e9; for (const e of L) { const s = dist(bodyPos(S, S.byId[e.pid]), bodyPos(S, S.byId[yards[0].pid])) * (n.by[e.pid] ? 0.6 : 1) + rand(S) * 30; if (s < bs) { bs = s; tgt = { pid: e.pid, city: e.id }; } } tgt ||= { pid: posts[0].pid }; if (my.some((s) => s.dmg > 2 && isSpace(s))) { S.fleets.push({ id: S.nextId++, n: n.id, home: yards[0].pid, ...tgt, state: 'gather', born: S.year, t: 0 }); } }
  }
}
export function fleetYear(S, f) {
  const n = nat(S, f.n), b = S.byId[f.pid], war = n && !n.dead && S.wars.some((w) => w.A.includes(f.n) || w.B.includes(f.n)); const all = S.ships.filter((s) => s.n === f.n && isSpace(s) && (s.dmg > 2 || s.type === 'lander')); f.t++;
  const end = () => { for (const s of all) if (s.fleet === f.id) { s.fleet = 0; s.task = s.type === 'lander' ? { k: 'home' } : { k: 'guard', pid: f.home }; } S.fleets = S.fleets.filter((x) => x !== f); }; if (!war || !b) return end();
  const foeC = S.cities.filter((e) => e && e.pid === f.pid && atWar(S, f.n, e.n)), foeO = S.outposts.filter((o) => o.pid === f.pid && atWar(S, f.n, o.n)); if (!foeC.length && !foeO.length) { log(S, `The fleet of ${n.name} leaves ${b.name}`, { k: 'space', small: 1, pid: b.id }); return end(); }
  const M = all.filter((s) => s.fleet === f.id), W = M.filter((s) => s.dmg > 2), Ld = M.filter((s) => s.type === 'lander');
  if (f.state === 'gather') { let keep = 0; for (const s of all) if (!s.fleet) { if (s.dmg > 2 && keep < 1 && all.filter((x) => x.dmg > 2).length > 3) { keep++; continue; } s.fleet = f.id; s.task = { k: 'fleet' }; goTo(S, s, f.home); } const ready = M.filter((s) => s.mode === 'orbit' && s.pid === f.home); if ((ready.length >= 5 && ready.some((s) => s.type === 'lander')) || (f.t > 14 && ready.some((s) => s.dmg > 2))) { f.state = 'go'; f.t = 0; for (const s of ready) goTo(S, s, f.pid); log(S, `A fleet of ${ready.length} ${ready.length > 1 ? 'ships' : 'ship'} of ${n.name} sets out for ${b.name}`, { k: 'space', pid: f.home, n: n.id, big: ready.length > 3 }); } return; }
  for (const s of all) if (!s.fleet && s.mode === 'orbit' && f.t > 6) { s.fleet = f.id; s.task = { k: 'fleet' }; } if (!M.length) return end();
  for (const s of M) if (!(s.pid === f.pid && s.mode === 'orbit') && s.mode === 'orbit' && (s.type !== 'lander' || s.cargo) && (!s.task || s.task.k === 'fleet')) goTo(S, s, f.pid); for (const s of Ld) if (s.mode === 'dock' && s.t > 3) { s.cargo = 1; s.task = { k: 'fleet' }; s.next = f.pid; s.mode = 'launch'; s.t = 0; }
  const here = W.filter((s) => s.mode === 'orbit' && s.pid === f.pid); if (!here.length) { if (!W.length && f.t > 20) end(); return; } if (f.state === 'go') { f.state = 'siege'; log(S, `The fleet of ${n.name} reaches ${b.name}`, { k: 'war', pid: b.id, n: n.id }); }
  const guard = (S.orbiters?.[f.pid] || []).some((e) => S.hostile[f.n * 256 + e.n] && e.dmg > 2 && e.n < FIRST_WILD); if (guard) return;
  if (foeC.length && b.N) { const c = pick(S, foeC); if (rand(S) < 0.55) { const s = pick(S, here); S.fx.push({ k: 'bombard', a: s.id, pid: b.id, d: c.d }); blast(S, b, c.d, 0.55 / b.R, 0.16 + s.dmg * 0.008, { fire: 0.4 }); c.unrest += 2; } for (const s of Ld) if (s.cargo && s.mode === 'orbit' && s.pid === f.pid) { const t = S.cities[f.city]?.pid === f.pid && atWar(S, f.n, S.cities[f.city].n) ? S.cities[f.city] : pick(S, foeC); s.task = { k: 'invade', pid: f.pid, city: t.id, home: f.home }; } }
}
// who controls the space around each world, and city guns
export function orbitYear(S) {
  for (const b of S.bodies) { b.block = {}; const L = S.orbiters?.[b.id]; if (!L) continue; const own = {}; for (const s of L) if (s.dmg > 2) own[s.n] = 1; for (const k in b.adj ? S.nations : []) { const n = S.nations[k]; if (!n || n.wild || n.dead || !n.by[b.id] || own[n.id]) continue; if (L.some((s) => s.dmg > 2 && S.hostile[s.n * 256 + n.id])) b.block[n.id] = 1; }
    for (const c of S.cities) if (c && c.pid === b.id) { const n = nat(S, c.n); if (!n || n.tech < 7 || rand(S) > 0.35) continue; const foe = L.find((s) => S.hostile[s.n * 256 + c.n] && s.hp > 0); if (foe) { foe.hp -= 3 + n.tech; S.fx.push({ k: 'flak', pid: b.id, d: c.d, b: foe.id, n: c.n }); if (foe.hp <= 0) killShip(S, foe); } } }
  for (const o of S.outposts) { if (o.hp < o.max) o.hp += 3; if (!o.n) continue; const foe = (S.orbiters?.[o.pid] || []).find((s) => S.hostile[s.n * 256 + o.n] && s.hp > 0); if (foe) { foe.hp -= 9; S.fx.push({ k: 'shot', o2: o.id, b: foe.id, n: o.n }); } } S.outposts = S.outposts.filter((o) => S.byId[o.pid]);
}
export function pirates(S, b) { const L = []; for (let i = 0; i < 3; i++) { const s = spawnShip(S, i ? 'corvette' : 'cruiser', PIRATE, { pid: b.id }); if (!s) break; const o = bodyPos(S, b), u = norm([range(S, -1, 1), range(S, -0.4, 0.4), range(S, -1, 1)]); s.p = add(o, u, orbitR(b) + 9 + i); s.v = perp(u); s.mode = 'cruise'; s.to = b.id; s.pid = 0; L.push(s); } return L; }

