// Worlds: orbit, shape, climate, and their fields.
import { TAU, clamp, smooth, topo, fbm, noise, hash, randDir, rand, range, qaxis, qmul, qrot, qinv, cellOf, cellDir, sample, disk, len } from './math.js';
import { PRESETS } from './data.js';
import { planetName } from './names.js';

export const HS = 0.085; // height of the terrain, as a part of the radius
const FIELDS = { h: Float32Array, toff: Float32Array, wet: Float32Array, veg: Float32Array, temp: Float32Array, pop: Float32Array, ctl: Float32Array, own: Uint8Array, cul: Uint8Array, rel: Uint8Array, cit: Uint16Array, fire: Float32Array, lava: Float32Array, rad: Float32Array, inf: Float32Array, fauna: Float32Array, exo: Uint8Array, exs: Float32Array };
export const gridSize = (R) => clamp(Math.round(R * 4 + 34) & ~1, 32, 88);
export const period = (S, b) => b.parent ? 26 * Math.pow(b.a / 26, 1.5) * Math.sqrt(10 / Math.max(3, S.byId[b.parent]?.R || 10)) : 210 * Math.pow(b.a / 150, 1.5);
export const solid = (b) => b.kind === 'solid';

export function createBody(S, o) {
  const p = PRESETS[o.preset || 'temperate'], b = { ...structuredClone(p), ...o, col: { ...p.col, ...(o.col || {}) } };
  delete b.icon; b.id = S.nextId++; b.name = o.name || planetName(S); b.parent = o.parent || 0; b.a = o.a ?? 150; b.ph = o.ph ?? rand(S) * TAU; b.inc = o.inc ?? range(S, -0.04, 0.04); b.seed = o.seed ?? Math.floor(rand(S) * 99999);
  b.spin0 = 0; b.age = 'hope'; b.ageEnd = S.year + 140 + rand(S) * 80; b.last = S.year; b.front = {}; b.frontOf = new Float32Array(256); b.dead = false; b.surge = 0; b.shake = 0; b.born = S.year; b.stats = { pop: 0, area: 0, land: 0 };
  b.N = solid(b) ? gridSize(b.R) : 0;
  if (b.N) { const n = 6 * b.N * b.N; for (const k in FIELDS) b[k] = new FIELDS[k](n); shape(b); }
  S.bodies.push(b); S.byId[b.id] = b; return b;
}
// give a world a new kind or preset. Whoever lived there is gone
export function remake(S, b, o) {
  const keep = { id: b.id, name: b.name, parent: b.parent, a: b.a, ph: b.ph, inc: b.inc, born: b.born, age: b.age, ageEnd: b.ageEnd, spin0: b.spin0, seed: b.seed }; if (o.day && o.day !== b.day) setDay(S, b, o.day); const spin0 = b.spin0;
  for (const c of S.cities) if (c && c.pid === b.id) S.cities[c.id] = null; S.outposts = S.outposts.filter((x) => x.pid !== b.id); for (const s of S.ships) if (s.pid === b.id && (s.mode === 'sea' || s.mode === 'dock' || s.mode === 'land')) s.hp = -1; for (const n of S.nations) if (n && n.by) { delete n.by[b.id]; delete n.force[b.id]; delete n.aim[b.id]; }
  S.ents = S.ents.filter((e) => e.pid !== b.id || e.space); b.vigor = null; b.liquid = 0; Object.assign(b, structuredClone(o), keep, { spin0 }); if (o.seed) b.seed = o.seed; b.look = (b.look || 0) + 1; b.stats = { pop: 0, area: 0, land: 0 }; b.adj = {}; b.front = {}; b.N = solid(b) ? gridSize(b.R) : 0;
  if (b.N) { const n = 6 * b.N * b.N; for (const k in FIELDS) b[k] = new FIELDS[k](n); shape(b); if (b.life) seedLife(S, b, b.life); }
}
export function shape(b) {
  const T = topo(b.N), s = b.seed % 9973, H = b.h, D = T.dir, k = b.cont;
  const craters = []; const R = { rng: b.seed }; for (let i = 0; i < b.crater * 60; i++) craters.push([randDir(R), 0.03 + 0.2 * Math.pow(rand(R), 4)]);
  for (let i = 0; i < T.n; i++) {
    const x = D[i * 3], y = D[i * 3 + 1], z = D[i * 3 + 2], q = 0.45;
    const wx = x + q * fbm(x * 1.7, y * 1.7, z * 1.7, s + 40, 3), wy = y + q * fbm(x * 1.7, y * 1.7, z * 1.7, s + 60, 3), wz = z + q * fbm(x * 1.7, y * 1.7, z * 1.7, s + 80, 3);
    let h = fbm(wx * k, wy * k, wz * k, s, 5) * 1.5; const m = smooth(-0.15, 0.35, fbm(x * 1.6, y * 1.6, z * 1.6, s + 20, 3)), r = 1 - Math.abs(noise(wx * k * 2.1, wy * k * 2.1, wz * k * 2.1, s + 30)) * 2.4;
    h += Math.max(0, r) ** 3 * m * b.rough * 0.85 * smooth(-0.15, 0.2, h) + fbm(x * 6, y * 6, z * 6, s + 9, 3) * 0.22 * b.rough;
    H[i] = h;
  }
  for (const [d, r] of craters) disk(T, d, r * 1.35, (i, f) => { const q = (1 - f) * 1.35; H[i] += (q < 1 ? (q * q - 0.75) * 1.3 : (1.35 - q) * 0.9) * Math.min(0.35, r * 1.8); });
  setWater(b); refreshSea(b); b.wet.fill(0); b.toff.fill(0); b.lava.fill(0); b.rad.fill(0); b.fire.fill(0);
  for (let i = 0; i < T.n; i++) b.wet[i] = H[i] < b.sea ? 1 : 0; for (let k = 0; k < 60; k++) moisture(b, T, 0.5);
  for (let i = 0; i < T.n; i++) { b.temp[i] = b.warm; }
  b.fresh = true;
}
export function setWater(b) { if (b.water <= 0.004) { b.sea = -9; return; } const a = Float32Array.from(b.h).sort(); b.sea = b.water >= 0.995 ? a[a.length - 1] + 0.02 : a[Math.floor(b.water * (a.length - 1))]; }
// Each sea gets a number, so a ship knows which coasts it can reach.
export function refreshSea(b) {
  const T = topo(b.N), c = b.comp = new Uint16Array(T.n), q = new Int32Array(T.n); let id = 0, water = 0;
  for (let i = 0; i < T.n; i++) if (!c[i] && b.h[i] < b.sea && id < 65000) { id++; let a = 0, e = 0; q[e++] = i; c[i] = id; while (a < e) { const u = q[a++]; water++; for (let k = 0; k < 4; k++) { const v = T.nb[u * 4 + k]; if (!c[v] && b.h[v] < b.sea) { c[v] = id; q[e++] = v; } } } }
  b.stats.land = 1 - water / T.n; b.seaDirty = false;
}
export function moisture(b, T, r) {
  const w = b.wet, D = T.dir, s = b.seed % 997; for (let i = 0; i < T.n; i++) { const k = i * 4, y = Math.abs(D[i * 3 + 1]), band = 0.984 - 0.03 * smooth(0.12, 0.0, Math.abs(y - 0.42)) - 0.05 * (1 - Math.min(1, b.air * 1.4)); const t = b.h[i] < b.sea ? 1 : (w[T.nb[k]] + w[T.nb[k + 1]] + w[T.nb[k + 2]] + w[T.nb[k + 3]]) / 4 * band; w[i] += (t - w[i]) * r; }
}
export const baseTemp = (S, b) => { let a = b.a; if (b.parent && S.byId[b.parent]) a = S.byId[b.parent].a; const eq = 278 * Math.pow(S.star.power, 0.25) / Math.sqrt(a / 150) - 273; return clamp(eq, -190, 420) + b.warm; };

// set the warmth so that a preset has its own climate at any distance from the star
export const suit = (S, b, mean) => { if (b.N && mean !== undefined) b.warm = Math.round(clamp(mean - (baseTemp(S, b) - b.warm), -200, 400)); };
const TILT = [1, 0, 0.0];
export const tiltQ = (b) => qaxis(TILT, b.tilt);
export const bodyQ = (S, b) => qmul(tiltQ(b), qaxis([0, 1, 0], b.spin0 + S.year / b.day * TAU));
export function bodyPos(S, b, year = S.year) {
  const t = b.ph + year / period(S, b) * TAU, m = b.parent && S.byId[b.parent], A = b.pull && m ? b.a + (m.R + b.R * 0.4 - b.a) * b.pull ** 2 : b.a, c = Math.cos(t) * A, s = Math.sin(t) * A, p = [c, s * Math.sin(b.inc), s * Math.cos(b.inc)];
  if (m) { const q = bodyPos(S, m, year); p[0] += q[0]; p[1] += q[1]; p[2] += q[2]; } return p;
}
// change an orbit without a jump in position
export function setOrbit(S, b, a) { const t = b.ph + S.year / period(S, b) * TAU; b.a = a; b.ph = t - S.year / period(S, b) * TAU; }
export function setDay(S, b, day) { const t = b.spin0 + S.year / b.day * TAU; b.day = day; b.spin0 = t - S.year / day * TAU; }
export const toLocal = (S, b, p) => { const o = bodyPos(S, b); return qrot(qinv(bodyQ(S, b)), [p[0] - o[0], p[1] - o[1], p[2] - o[2]]); };
export const toWorld = (S, b, d, r) => { const o = bodyPos(S, b), v = qrot(bodyQ(S, b), d); return [o[0] + v[0] * r, o[1] + v[1] * r, o[2] + v[2] * r]; };
export const ground = (b, d) => b.N ? b.R * (1 + Math.max(sample(topo(b.N), b.h, d), b.sea) * HS) : b.R;
export const isSea = (b, i) => b.h[i] < b.sea;
export const at = (b, d) => cellOf(b.N, d);
export const cdir = (b, i) => cellDir(topo(b.N), i);
export const orbitR = (b) => b.R * 1.32 + 1.2;
export function removeBody(S, b) {
  b.dead = true; S.bodies = S.bodies.filter((x) => x !== b); delete S.byId[b.id];
}
// change the size of a world and keep what is on it
export function resize(b, R) { b.R = R; }
// life at the start of a world
export function seedLife(S, b, k) {
  const T = topo(b.N), D = T.dir; for (let i = 0; i < T.n; i++) if (b.h[i] > b.sea) { const v = noise(D[i * 3] * 5, D[i * 3 + 1] * 5, D[i * 3 + 2] * 5, b.seed % 991) * 0.5 + 0.5; b.veg[i] = k * v; b.fauna[i] = k * 0.5 * hash(i, 5); }
}
export { len };
