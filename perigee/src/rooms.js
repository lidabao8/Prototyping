// Rooms: the special modules, comfort, paint, things for the walls, and the name of the station.
import * as THREE from 'three';
import { BUILDS, CELL, CROPS, ITEMS, KWH, ORBIT } from './data.js';
import { V3 } from './geo.js';
import { MACH, SYS } from './machines.js';
import { Station, DIRS, faceN, faceX, faceY, pressurized, key } from './station.js';
import { OUTSIDE } from './structure.js';
import { ROOM, room, isRoom, refuse, freeFace, glassFace, curveU, axis, capOf, WORK, BED, HOLD } from './cells.js';
import { growBed, cargoBoxes, FRAME } from './models/decor.js';
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, sm = THREE.MathUtils.smoothstep, R = Math.random;
let G = null;

// ------------------------------------------------------------------ rooms
// Some rooms come with equipment: beds in a greenhouse, a bunk in the crew quarters, and the cargo frame of a storage bay.
Station.prototype.fit = function (c) {
  const F = ROOM[c.type]?.fit; if (!F) return; if (c.type === 'storage') { this.place('hold', c, c.out, 0, 0, true); return; }
  const sides = [c.out, 5, 4, 0, 1].filter((d, i, a) => d !== 2 && d !== 3 && a.indexOf(d) === i && !this.open(c, d)); for (const [t, s] of F) { const d = sides.find(d => !this.canRack(c, d, s, t)); if (d !== undefined) this.place(t, c, d, s, 0, true); } };
Station.prototype.haste = e => e.type === 'furnace' && e.cell.type === 'workshop' ? WORK.speed : 1;
// Inside a storage bay every net opens the store.
Station.prototype.wallEq = function (h, p) { const c = h?.b?.cell; return c?.type === 'storage' && !h.b.door && this.cellAt(p) === c && !this.open(c, h.b.dir) ? this.eqs.find(e => e.type === 'hold' && e.cell === c) : null; };

MACH.bed = {
  init(e) { e.st = { p: { seed: null, t: 0 } }; },
  want: (S, e) => !!e.st.p.seed && e.st.p.t < 1 && S.water > .01,
  load: (S, e) => lit(S, e) ? 0 : BED.load,
  run(S, e, dt, m) { const p = e.st.p, k = (e.lit ? BED.sun : BED.lamp) * cl(1 - Math.abs(S.T - 21) / 16, .1, 1), n = S.n; p.t = Math.min(1, p.t + dt / CROPS[p.seed].t * S.mod.crop * k); S.water -= .03 * m; S.air.o2 += .07 * m / n; S.air.co2 = Math.max(0, S.air.co2 - .06 * m / n); },
  anim(S, e, dt) { const p = e.p, s = e.st.p, t = e.gt = damp(e.gt ?? s.t, s.seed ? s.t : 0, 3, dt), k = s.seed || ''; if (k !== e.gk || Math.abs(t - (e.gd ?? -1)) > .004) { e.gk = k; e.gd = t; growBed(p, k, t); } const L = e.run && !e.lit && !S.dark ? 1 : 0; e.lv = damp(e.lv || 0, L, 5, dt); p.lm.color.setScalar(.06 + e.lv * 2.2); },
};
const lit = (S, e) => e.lit = S.sunI > .3 && glassFace(S, e.cell, e.dir);
MACH.hold = {
  init(e) { e.st = { inv: {} }; },
  anim(S, e) { // boxes behind the nets, one for each 1/49 of the store
    let n = 0; for (const k in e.st.inv) n += e.st.inv[k]; const v = (S.ver || 0) * 1e6 + n; if (e.bv === v) return; e.bv = v; const g = e.bx ||= cargoBoxes(S.mats.int, 49).map(m => (e.g.add(m), m)), P = places(S, e), q = n ? Math.max(1, Math.ceil(P.length * Math.pow(n / HOLD, .72))) : 0, c = [0, 0];
    for (let i = 0; i < Math.min(q, P.length); i++) { const k = (i * 7 + 3) % 5 < 2 ? 1 : 0, m = g[k], j = c[k]++; m.setMatrixAt(j, P[i]); m.instanceColor.setXYZ(j, BOXC[k][(i * 5 + 1) % BOXC[k].length], -1, 0); } g.forEach((m, k) => { m.count = c[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); },
};
const BOXC = [[0xe9e6de, 0x59616b, 0xc9672c, 0xd8d3c4, 0x35608f], [0xc9b892, 0x8a9a86, 0xd9cfb4, 0x6f7f8f]];
function places(S, e) { // where the boxes go, in the frame of the cargo frame
  const c = e.cell, L = [], a = axis(c), inv = new THREE.Matrix4().copy(e.g.matrix).invert(), o = S.center(c), M = (d, X, Y, x, y, w, t) => { const N = faceN[d], p = o.clone().addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(N, w), z = N.clone().negate().multiplyScalar(Math.cos(t)).addScaledVector(Y, -Math.sin(t)), y2 = z.clone().cross(X); return new THREE.Matrix4().makeBasis(X, y2, z).setPosition(p).premultiply(inv); };
  for (let i = 0; i < 9; i++) { const x = (i * 4 % 9) % 3 - 1, y = ((i * 4 % 9) / 3 | 0) - 1; L.push(new THREE.Matrix4().makeRotationZ((i % 3 - 1) * .03).setPosition(FRAME[0] + x * .82, FRAME[1] + y * .82, .24)); }
  const J = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) J.push([(i - 2) * .73, s]); for (let k = 0; k < 10; k++) for (let d = 0; d < 6; d++) { if (d >> 1 === a || S.open(c, d)) continue; const [x, s] = J[(k * 3 + d) % 10], t = s * .37, u = curveU(d, a), X = u ? faceX(d) : faceY(d), Y = u ? faceY(d) : faceX(d).negate(); L.push(M(d, X, Y, x, Math.sin(t) * 1.69, Math.cos(t) * 1.69, t)); } return L; }

const ROOMS = {
  id: 'rooms',
  reset(g, sv) { G = g; },
};
SYS.push(ROOMS);
Station.prototype.after = function () { this.ver = (this.ver || 0) + 1; };

// The lamp in the middle of a room: color, strength, and the emergency light.
export const roomLight = (c, l, red) => { const q = room(c).lum; return [q.slice(0, 3), q[3] * l + red * 2, red > .02]; };
