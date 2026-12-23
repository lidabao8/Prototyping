import * as T from 'three';
import { SOLID, SIZE } from './hazards.js';

// Records the ship ten seconds back. Rocks and wrecks move in straight lines between hits, so their past is calculated, not stored.
const KEEP = 11.5, V = () => new T.Vector3(), a = V(), b = V(), c = V(), m = new T.Matrix4(), q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
// A replay is plain data (numbers only), so the same thing can be watched now, saved to a file, and opened later.
const R3 = x => Math.round(x * 1e3) / 1e3, R5 = x => Math.round(x * 1e5) / 1e5, A3 = v => [R3(v.x), R3(v.y), R3(v.z)], A5 = v => [R5(v.x), R5(v.y), R5(v.z)], A4 = v => [R5(v.x), R5(v.y), R5(v.z), R5(v.w)];
const num = x => { if (typeof x !== 'number' || !Number.isFinite(x)) throw new Error('bad number'); return x; }, V3 = x => new T.Vector3(num(x[0]), num(x[1]), num(x[2])), Q4 = x => new T.Quaternion(num(x[0]), num(x[1]), num(x[2]), num(x[3])).normalize(), some = (x, n) => { if (!Array.isArray(x) || x.length > n) throw new Error('bad list'); return x; };
export class Replay {
  constructor(x) { this.x = x; this.clear(); }
  clear() { this.s = []; this.ev = []; this.on = false; this.live = this.file = null; }
  get ready() { return !!this.file || this.s.length > 40; }
  event(type, ...vs) { this.x.play[type](...vs); this.ev.push([this.x.field.T, type, vs.map(v => v.clone())]); if (this.ev.length > 80) this.ev.shift(); } // plays an effect and records it
  record(thr, boost, d) {
    const { P, field, ship, rivals, pdc, hunt } = this.x, t = field.T; if (this.file || this.s.length && t - this.s[this.s.length - 1].T < 1 / 65) return;
    this.s.push({ T: t, p: P.p.clone(), q: P.q.clone(), v: P.v.clone(), a: P.aL.clone(), w: P.aW.clone(), thr, boost, vis: ship.root.visible, g: pdc.state(), d, ms: hunt.active ? hunt.state() : null, rv: rivals.list.map(k => k.on ? { p: k.p.clone(), q: k.q.clone(), thr: k.thr } : null) }); while (this.s[0].T < t - KEEP) this.s.shift();
  }
  // Freeze the last seconds into data. Called once, when the run ends.
  snap(end, meta) {
    if (this.file || this.s.length <= 40) return this.file; const { field, haz, pdc } = this.x, now = field.T, S = this.s, last = S[S.length - 1].T, e = Math.min(end, last), t0 = Math.max(S[0].T, e - 9.5), t1 = Math.min(last, e + 1.7);
    const path = S.filter((_, i) => i % 40 === 0).map(k => k.p), vents = new Set([...haz.list, ...haz.old].map(h => h.rock).filter(Boolean)), rocks = [...field.rocks, ...field.old.rocks].filter(k => vents.has(k) || path.some(p => p.distanceTo(k.p) < 1300 + k.r)), inT = x => x >= t0 - 0.2 && x <= t1 + 0.1;
    return this.file = { game: 'roche-limit', v: 1, ...meta, end: R5(e), t0: R5(t0), t1: R5(t1),
      s: S.filter(k => inT(k.T)).map(k => [R5(k.T), A3(k.p), A4(k.q), A3(k.v), A3(k.a), A3(k.w), R3(k.thr), R3(k.boost), k.vis ? 1 : 0, k.g.map(R3), k.rv.map(r => r && [A3(r.p), A4(r.q), R3(r.thr)]), ...(k.d || k.ms ? [k.d || null] : []), ...(k.ms ? [k.ms.map(m => [m.id, A3(m.p), A3(m.f), m.thr])] : [])]),
      rocks: rocks.map(k => [R5(k.goneT ?? now), A3(k.p), A5(k.v), R3(k.r), k.s, R5(k.sd), R3(k.heat0 ?? k.heat), R3(k.ice), A5(k.ax), R3(k.an), R5(k.w), k.broke ? 1 : 0, (k.log || []).filter(l => l.T >= t0).map(l => [R5(l.T), A3(l.p), A5(l.v)]), ...(k.born ? [R5(k.born)] : [])]),
      haz: [...haz.list, ...haz.old].map(h => { let l = (h.log || []).filter(x => inT(x[0])); if (l.length && !l[0][2] && l[0][1].distanceTo(l[l.length - 1][1]) < 0.01) l = l.slice(0, 1); return { k: h.k, T: R5(h.goneT ?? now), gone: h.gone ? 1 : 0, p: A3(h.p), q: A4(h.q), ax: A5(h.ax), w: R5(h.w), t: R3(h.t), sd: R5(h.sd), r: R3(h.r || 0), dir: h.dir ? A5(h.dir) : null, rock: rocks.indexOf(h.rock), arm: R3(h.arm || 0), held: h.held ? 1 : 0, log: l.map(x => [R5(x[0]), A3(x[1]), x[2] ? A4(x[2]) : null]) }; }),
      cells: [...field.cells, ...field.old.cells].map(k => [A3(k.p), k.val, k.kind || 0, R3(k.t), R5(k.goneT ?? 1e6)]), gates: field.gates.map(g => [R3(g.d), A3(g.p)]),
      shots: pdc.log.filter(l => inT(l[0])).map(l => [R5(l[0]), A3(l[1]), A3(l[2])]), breaks: pdc.brk.filter(l => inT(l[0])).map(([t, o]) => [R5(t), A3(o.p), A5(o.v), R3(o.r), o.s, R5(o.sd), R3(o.heat), R3(o.ice), A5(o.ax), R5(o.w), A5(o.dir), o.part || 0]),
      ev: this.ev.filter(e => inT(e[0])).map(e => [R5(e[0]), e[1], e[2].map(A3)]) };
  }
  // Data back to objects. Throws when the file is damaged or is not a replay.
  read(o) {
    if (o?.game !== 'roche-limit' || o.v !== 1) throw new Error('not a replay'); const F = { end: num(o.end), t0: num(o.t0), t1: num(o.t1) }; if (!(F.t0 < F.end && F.end <= F.t1 && F.t1 - F.t0 < 60)) throw new Error('bad time');
    F.s = some(o.s, 3000).map(k => ({ T: num(k[0]), p: V3(k[1]), q: Q4(k[2]), v: V3(k[3]), a: V3(k[4]), w: V3(k[5]), thr: num(k[6]), boost: num(k[7]), vis: !!k[8], g: some(k[9], 10).map(num), rv: [0, 1, 2, 3, 4].map(i => k[10][i] ? { p: V3(k[10][i][0]), q: Q4(k[10][i][1]), thr: num(k[10][i][2]) } : null), d: k[11] ? some(k[11], 7).map(num) : null, ms: k[12] ? some(k[12], 8).map(m => ({ id: num(m[0]), p: V3(m[1]), f: V3(m[2]).normalize(), thr: num(m[3]) })) : [] })); if (F.s.length < 10 || F.s.some(k => k.g.length !== 10)) throw new Error('too short');
    F.rocks = some(o.rocks, 9000).map(k => ({ goneT: num(k[0]), p: V3(k[1]), v: V3(k[2]), r: num(k[3]), s: Math.min(6, Math.max(0, num(k[4]) | 0)), sd: num(k[5]), heat: num(k[6]), ice: num(k[7]), ax: V3(k[8]), an: num(k[9]), w: num(k[10]), broke: !!k[11], log: some(k[12], 500).map(l => ({ T: num(l[0]), p: V3(l[1]), v: V3(l[2]) })), near: 99, hit: 0, gone: 0, born: k[13] ? num(k[13]) : -1e9 }));
    for (const k of F.rocks) k.fin = { T: k.goneT, p: k.p.clone(), an: k.an };
    F.haz = some(o.haz, 400).map(h => { if (!Object.hasOwn(SOLID, h.k)) throw new Error('bad object'); const x = { k: h.k, goneT: num(h.T), broke: !!h.gone, p: V3(h.p), q: Q4(h.q), ax: V3(h.ax), w: num(h.w), t: num(h.t), sd: num(h.sd), r: num(h.r), R: SIZE[h.k], caps: SOLID[h.k], hit: 0, arm: num(h.arm), held: h.held ? 2 : 0, log: h.log.length ? some(h.log, 1000).map(l => [num(l[0]), V3(l[1]), l[2] ? Q4(l[2]) : null]) : null }; if (h.dir) x.dir = V3(h.dir); if (h.k === 'vent') { x.rock = F.rocks[h.rock]; if (!x.rock || !x.dir) throw new Error('bad vent'); } x.fin = { T: x.goneT, p: x.p.clone(), q: x.q.clone(), t: x.t }; return x; });
    F.cells = some(o.cells, 400).map(k => ({ p: V3(k[0]), val: num(k[1]), kind: Math.min(2, Math.max(0, num(k[2]) | 0)), t: num(k[3]), goneT: num(k[4]), got: 0 })); F.gates = some(o.gates, 20).map(g => ({ d: num(g[0]), p: V3(g[1]), done: 0 }));
    F.shots = some(o.shots, 6000).map(l => [num(l[0]), V3(l[1]), V3(l[2])]); F.breaks = some(o.breaks, 400).map(k => [num(k[0]), { p: V3(k[1]), v: V3(k[2]), r: Math.min(20, num(k[3])), s: num(k[4]), sd: num(k[5]), heat: num(k[6]), ice: num(k[7]), ax: V3(k[8]), w: num(k[9]), dir: V3(k[10]), part: k[11] ? 1 : 0 }]);
    F.ev = some(o.ev, 200).map(e => { if (!Object.hasOwn(this.x.play, e[1])) throw new Error('bad event'); return { T: num(e[0]), type: e[1], a: some(e[2], 4).map(V3) }; }); return F;
  }
  start(file) {
    const F = this.read(file), { field, haz, P, ship, fx, pdc } = this.x; this.F = F; this.end = F.end; this.t0 = F.t0; this.t1 = F.t1; this.t = this.t0; this.shot = -1; this.held = false; this.rate = 1; this.mode = 0; this.yaw = 0.7; this.tilt = 0.25; this.far = 24;
    this.live = { rocks: field.rocks, cells: field.cells, gates: field.gates, haz: haz.list, p: P.p.clone(), q: P.q.clone(), v: P.v.clone(), vis: ship.root.visible }; this.on = true;
    this.rocks = F.rocks; this.haz = F.haz; this.cells = F.cells; field.gates = F.gates; field.frozen = haz.frozen = true; ship.resetTrails(); fx.P.forEach(k => (k.l = 0)); pdc.clear(); pdc.log = F.shots; pdc.brk = F.breaks;
  }
  stop() {
    if (!this.on) return; const { field, haz, P, ship, pdc } = this.x, L = this.live; pdc.clear();
    field.rocks = L.rocks; field.cells = L.cells; field.gates = L.gates; haz.list = L.haz; P.p.copy(L.p); P.q.copy(L.q); P.v.copy(L.v); ship.root.visible = L.vis; field.frozen = haz.frozen = false; this.on = false; this.F = null; ship.resetTrails();
  }
  at(t) { const s = this.F.s; let i = 0, j = s.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (s[k].T <= t) i = k; else j = k; } return [s[i], s[j], T.MathUtils.clamp((t - s[i].T) / (s[j].T - s[i].T || 1), 0, 1)]; }
  rockAt(k, t, o) { const e = k.log.find(e => e.T > t); return e ? o.copy(e.p).addScaledVector(e.v, t - e.T) : o.copy(k.fin.p).addScaledVector(k.v, t - k.fin.T); }
  pose(t) {
    const { field, haz, P, ship, rivals } = this.x, [A, B, f] = this.at(t), time = t;
    P.p.copy(A.p).lerp(B.p, f); P.q.copy(A.q).slerp(B.q, f); P.v.copy(A.v).lerp(B.v, f); P.aL.copy(A.a); P.aW.copy(A.w); ship.root.visible = A.vis; this.guns = A.g; this.parts = A.d && { sensors: A.d[0], jetsL: A.d[1], jetsR: A.d[2], gunL: A.d[3], gunR: A.d[4], tank: A.d[5], engine: A.d[6] }; this.thr = A.thr; this.boost = A.boost; this.missiles = A.ms.map(m => { const n = B.ms.find(x => x.id === m.id); return n ? { ...m, p: m.p.clone().lerp(n.p, f), v: n.p.clone().sub(m.p).divideScalar(B.T - A.T || 1) } : { ...m, v: P.v.clone() }; });
    rivals.list.forEach((k, i) => { const x = A.rv[i], y = B.rv[i] || x; if (!x) { k.root.visible = false; return; } rivals.show(k, a.copy(x.p).lerp(y.p, f), q.copy(x.q).slerp(y.q, f), true, x.thr, time); });
    field.rocks = this.rocks.filter(k => { if (k.broke && t >= k.goneT || t < k.born) return false; k.gone = 0; this.rockAt(k, t, k.p); k.an = k.fin.an + k.w * (t - k.fin.T); return true; });
    haz.list = this.haz.filter(h => { if (h.broke && t >= h.goneT) return false; h.gone = 0; const d = t - h.fin.T; h.t = h.fin.t + d; if (h.w) h.q.copy(h.fin.q).premultiply(q.setFromAxisAngle(h.ax, h.w * d)); if (h.log) { let e = h.log[0]; for (const x of h.log) if (x[0] <= t) e = x; h.p.copy(e[1]); if (e[2]) h.q.copy(e[2]); } return true; });
    field.cells = this.cells.filter(k => { if (t >= k.goneT) return false; k.got = 0; return true; });
  }
  // How clear the view is from p to the ship: the smallest gap to the real rock and wreck shapes on the way
  view(p, look, near) {
    const { field, haz } = this.x, L = c.copy(look).sub(p).length(), n = Math.ceil(L / 1.6); let g = 9;
    for (let i = 0; i <= n; i++) { const d = i / n * L; if (d > L - 3.5) break; b.copy(p).lerp(look, i / n); const want = i < 3 ? 3 : 1; for (const k of near) if (k.p.distanceTo(b) < k.r * 1.35 + 9) g = Math.min(g, field.surface(k, b) / want); for (const h of haz.list) if (h.p.distanceTo(b) < h.R + 9) g = Math.min(g, haz.surface(h, b, m1, m2) / want); if (g < 0.3) return g; }
    return g;
  }
  spot(at, v, dist, along, t) {
    const now = this.t; this.pose(t); const d = a.copy(v).normalize().clone(), x = d.clone().cross(UP).normalize(), y = x.clone().cross(d), near = field0(this.x.field.rocks, at, dist * 1.6); let best, bg = -1e9;
    for (let i = 0; i < 48; i++) { const an = 0.35 + (i % 12) * 0.5236, D = dist * [1, 0.8, 1, 0.6][i / 12 | 0], o = at.clone().addScaledVector(x, Math.cos(an) * D).addScaledVector(y, Math.sin(an) * D).addScaledVector(d, i / 12 >= 2 && i / 12 < 3 ? -along : along), g = this.view(o, at, near); if (g > bg) { bg = g; best = o; } if (g > 1.2) break; }
    this.pose(now); return best;
  }
  // Player controls: pause, speed, camera, start again. Orbit camera: drag to turn, wheel to move
  control(k, x = 0, y = 0) {
    const R = [0.1, 0.25, 0.5, 1, 2]; if (k === 'pause') this.held = !this.held; if (k === 'slower' || k === 'faster') { this.held = false; this.rate = R[T.MathUtils.clamp(R.indexOf(this.rate) + (k === 'faster' ? 1 : -1), 0, 4)]; } if (k === 'view') { this.mode = (this.mode + 1) % 3; this.shot = -1; }
    if (k === 'again') { this.held = false; this.t = this.t0; this.shot = -1; this.x.pdc.clear(); this.x.ship.resetTrails(); } if (k === 'turn') { this.yaw -= x * 0.006; this.tilt = T.MathUtils.clamp(this.tilt + y * 0.005, -1.4, 1.4); if (!this.mode) this.mode = 1; } if (k === 'zoom') this.far = T.MathUtils.clamp(this.far * x, 9, 90);
  }
  // One frame. Returns the game time that passed, or -1 at the end.
  step(dt) {
    const left = this.end - this.t, g = this.held ? 0 : dt * this.rate * (this.rate === 1 && !this.mode && left < 0.9 && left > -0.5 ? 0.3 : 1), t = this.t + g; if (t >= this.t1) return -1; for (const e of this.F.ev) if (e.T > this.t && e.T <= t) this.x.play[e.type](...e.a); this.from = this.t; this.t = t; this.pose(t);
    const { P, cam, ship } = this.x; if (this.mode) return this.free(g); const span = this.end - this.t0, n = t < this.t0 + span * 0.36 ? 0 : t < this.end - Math.min(2.4, span * 0.3) ? 1 : 2, cut = n !== this.shot; this.shot = n;
    if (cut) { const at = s => { const [A, B, f] = this.at(s); return { p: A.p.clone().lerp(B.p, f), v: A.v }; }; if (n === 0) { const s = at(t); this.rel = this.spot(s.p, s.v, 19, 7, t).sub(s.p); } else { const s = n === 1 ? at(this.t + (this.end - Math.min(2.4, span * 0.3) - t) * 0.5) : at(this.end); this.fix = this.spot(s.p, s.v, n === 1 ? 17 : 27, n === 1 ? 0 : -10, n === 1 ? t : this.end); } this.look = P.p.clone(); }
    if (n === 0) cam.position.copy(P.p).add(this.rel); else cam.position.copy(this.fix); if (ship.root.visible) this.look.lerp(P.p, cut ? 1 : 1 - Math.exp(-g * 30)); /* after the ship breaks, stay on that place */ m.lookAt(cam.position, this.look, UP); cam.quaternion.setFromRotationMatrix(m);
    const D = cam.position.distanceTo(this.look); cam.fov = n === 0 ? 48 : T.MathUtils.clamp(2 * Math.atan(15 / D) * 57.3, n === 1 ? 12 : 26, 62); cam.near = 0.3; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return g;
  }
  // Orbit camera and tail camera
  free(g) {
    const { P, cam, ship } = this.x; if (ship.root.visible || this.shot === -1) this.look = P.p.clone(); this.shot = -2; if (this.mode === 2) { a.set(0, 5, 19).applyQuaternion(P.q); cam.position.copy(this.look).add(a); m.lookAt(cam.position, b.copy(this.look).add(c.set(0, 0, -30).applyQuaternion(P.q)), d2.set(0, 1, 0).applyQuaternion(P.q)); }
    else { a.set(Math.sin(this.yaw) * Math.cos(this.tilt), Math.sin(this.tilt), Math.cos(this.yaw) * Math.cos(this.tilt)); const near = field0(this.x.field.rocks, this.look, this.far * 1.3); let D = this.far; for (; D > 8; D *= 0.85) if (this.view(m1b.copy(this.look).addScaledVector(a, D), this.look, near) > 0.3) break; cam.position.copy(this.look).addScaledVector(a, D); m.lookAt(cam.position, this.look, UP); }
    cam.quaternion.setFromRotationMatrix(m); cam.fov = 55; cam.near = 0.3; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return g;
  }
}
const m1b = V(), d2 = V();
const m1 = V(), m2 = V(), field0 = (rocks, p, R) => rocks.filter(k => k.p.distanceTo(p) < R + k.r * 1.4);
