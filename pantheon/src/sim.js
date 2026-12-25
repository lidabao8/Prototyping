// The whole state is one plain object, S. A save is a copy of it.
import { rand, range, pick, norm, randDir, topo, cellDir, clamp, dot } from './math.js';
import { LAWS, AGES } from './data.js';
import { createBody, solid, isSea, seedLife, bodyPos } from './bodies.js';
import { pass } from './fields.js';
import { initWild, nationYear, cityPass, civ, log, settle, nat } from './nations.js';
import { shipsTick, navyYear, fleetYear, orbitYear, pirates } from './ships.js';
import { entsTick, chance } from './ents.js';
export const DT = 0.1;

export function create(seed = 1, o = {}) {
  const S = { v: 1, seed, rng: seed * 7919 | 0, year: 0, tick: 0, nextId: 1, star: { name: 'Star', R: 15, power: 1, color: '#ffd9a0' }, bodies: [], byId: {}, nations: new Array(256).fill(null), cultures: new Array(256).fill(null), faiths: new Array(256).fill(null), cities: [null], ships: [], outposts: [], fleets: [], ents: [], wars: [], leagues: [], gates: [], debris: [], hostile: new Uint8Array(65536), taken: {}, log: [], logN: 0, firsts: {}, fx: [], laws: Object.fromEntries(Object.keys(LAWS).map((k) => [k, true])), palN: 0 };
  initWild(S); if (o.empty) return S;
  const A = (preset, a, x = {}) => { const b = createBody(S, { preset, a, ...x }); if (b.N) seedLife(S, b, b.life); return b; };
  A('lava', 58); const desert = A('desert', 98); const home = A('temperate', 150, { name: o.home, ph: 0.6 }); A('barren', 30, { parent: home.id }); void desert;
  A('ice', 205); for (let i = 0; i < 5; i++) A('asteroid', 246 + range(S, -7, 7), { ph: i * 1.256 + range(S, -0.4, 0.4), R: range(S, 1.1, 2) });
  const gas = A('gas', 325, { ring: 1 }); A('alien', 48, { parent: gas.id, R: 6, warm: 100 }); A('icegiant', 430);
  if (o.people !== 0) populate(S, home, o.people ?? 5); return S;
}
export function populate(S, b, n) {
  const T = topo(b.N), used = [], sp = ['human', 'elf', 'dwarf', 'orc']; for (let k = 0; k < n; k++) {
    const want = { human: 16, elf: 20, dwarf: 6, orc: 27 }[sp[k % 4]]; let bi = -1, bs = -9; for (let t = 0; t < 500; t++) { const i = Math.floor(rand(S) * T.n); if (isSea(b, i)) continue; const d = cellDir(T, i), lat = 14 + b.warm + 5 - 45 * d[1] * d[1] - 35 * Math.max(0, b.h[i] - b.sea); let s = -Math.abs(lat - want) / 14 + b.wet[i] - (b.h[i] - b.sea) * 1.5; for (const u of used) s -= Math.max(0, dot(u, d) - 0.75) * 9; if (s > bs) { bs = s; bi = i; } }
    if (bi >= 0) { const d = cellDir(T, bi); used.push(d); b.temp[bi] = want; settle(S, b, d, sp[k % 4]); }
  }
}
// one tenth of a year. The same state always gives the same next state.
export function tick(S) {
  S.tick++; S.year = S.tick * DT;
  // the world that waited longest, by importance, gets one step
  let best = null, bw = 0; for (const b of S.bodies) if (b.N) { const w = (S.year - b.last) * (b.stats.area > 0 || b.fresh ? 3 : 1); if (w > bw) { bw = w; best = b; } }
  if (best && bw > 0.55) { const b = best, c = pass(S, b, S.year - b.last || DT); b.last = S.year; b.fresh = false; cityPass(S, b, c); b.ver = (b.ver || 0) + 1; }
  const k = S.tick % 10; for (let i = k || 10; i < 251; i += 10) { const n = S.nations[i]; if (n && !n.dead) { nationYear(S, n); if (!n.dead) navyYear(S, n); } }
  shipsTick(S, DT); if (S.ents.length) entsTick(S, DT); else for (const b of S.bodies) b.shake = Math.max(0, b.shake - 0.04);
  if (k === 3) for (const f of [...S.fleets]) fleetYear(S, f); if (k === 5) { orbitYear(S); chance(S); if (S.laws.monsters && S.firsts.ship && rand(S) < 0.006 && S.ships.filter((s) => s.n === 255).length < 4) { const L = S.bodies.filter((b) => b.stats.pop > 0 || b.kind === 'gas'); if (L.length) { const b = pick(S, L); if (pirates(S, b).length) log(S, `Pirates gather near ${b.name}`, { k: 'space', pid: b.id }); } } }
  if (k === 7 && S.laws.ages) for (const b of S.bodies) if (b.N && S.year > b.ageEnd) setAge(S, b, b.age !== 'hope' && rand(S) < 0.6 ? 'hope' : pick(S, Object.keys(AGES)));
  if (S.fx.length > 600) S.fx.splice(0, S.fx.length - 300);
}
export function setAge(S, b, a) { if (a !== b.age && (b.stats.pop > 0.5)) log(S, `${b.name} enters the ${AGES[a].name}. ${AGES[a].text}`, { k: 'age', pid: b.id }); b.age = a; b.ageEnd = S.year + 70 + rand(S) * 110; }
export { civ, solid, norm, randDir, bodyPos, clamp, nat };
