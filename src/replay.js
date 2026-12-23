import * as T from 'three';

// Records the ship ten seconds back. Rocks and wrecks move in straight lines between hits, so their past is calculated, not stored.
const KEEP = 11.5, V = () => new T.Vector3(), a = V(), b = V(), c = V(), m = new T.Matrix4(), q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
export class Replay {
  constructor(x) { this.x = x; this.clear(); }
  clear() { this.s = []; this.ev = []; this.on = false; this.live = null; }
  get ready() { return this.s.length > 40; }
  event(f) { this.ev.push({ T: this.x.field.T, f }); if (this.ev.length > 80) this.ev.shift(); }
  record(thr, boost) {
    const { P, field, ship, rivals } = this.x, t = field.T; if (this.s.length && t - this.s[this.s.length - 1].T < 1 / 65) return;
    this.s.push({ T: t, p: P.p.clone(), q: P.q.clone(), v: P.v.clone(), a: P.aL.clone(), w: P.aW.clone(), thr, boost, vis: ship.root.visible, rv: rivals.list.map(k => k.on ? { p: k.p.clone(), q: k.q.clone(), thr: k.thr } : null) }); while (this.s[0].T < t - KEEP) this.s.shift();
  }
  start(end) {
    const { field, haz, P, ship, fx } = this.x, now = field.T, last = this.s[this.s.length - 1].T; this.end = Math.min(end, last); this.t0 = Math.max(this.s[0].T, this.end - 9.5); this.t1 = Math.min(last, this.end + 1.7); this.t = this.t0; this.i = 0; this.shot = -1; this.on = true;
    this.live = { rocks: field.rocks, cells: field.cells, haz: haz.list, p: P.p.clone(), q: P.q.clone(), v: P.v.clone(), vis: ship.root.visible };
    this.rocks = [...field.rocks, ...field.old.rocks]; for (const k of this.rocks) k.fin = { T: k.goneT ?? now, p: k.p.clone(), an: k.an };
    this.haz = [...haz.list, ...haz.old]; for (const h of this.haz) h.fin = { T: h.goneT ?? now, p: h.p.clone(), q: h.q.clone(), t: h.t };
    this.cells = [...field.cells, ...field.old.cells]; for (const k of this.cells) k.wasGot = k.got; field.frozen = haz.frozen = true; ship.resetTrails(); fx.P.forEach(k => (k.l = 0)); const D = this.x.pdc, l = D.log, b = D.brk; D.clear(); D.log = l; D.brk = b;
  }
  stop() {
    if (!this.on) return; const { field, haz, P, ship } = this.x, L = this.live; for (const k of this.rocks) { k.p.copy(k.fin.p); k.an = k.fin.an; if (k.broke) k.gone = 1; } for (const h of this.haz) { h.p.copy(h.fin.p); h.q.copy(h.fin.q); h.t = h.fin.t; } for (const k of this.cells) k.got = k.wasGot;
    field.rocks = L.rocks; field.cells = L.cells; haz.list = L.haz; P.p.copy(L.p); P.q.copy(L.q); P.v.copy(L.v); ship.root.visible = L.vis; field.frozen = haz.frozen = false; this.on = false; ship.resetTrails();
  }
  at(t) { const s = this.s; let i = 0, j = s.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (s[k].T <= t) i = k; else j = k; } return [s[i], s[j], T.MathUtils.clamp((t - s[i].T) / (s[j].T - s[i].T || 1), 0, 1)]; }
  rockAt(k, t, o) { const e = k.log?.find(e => e.T > t); return e ? o.copy(e.p).addScaledVector(e.v, t - e.T) : o.copy(k.fin.p).addScaledVector(k.v, t - k.fin.T); }
  pose(t) {
    const { field, haz, P, ship, rivals } = this.x, [A, B, f] = this.at(t), time = t;
    P.p.copy(A.p).lerp(B.p, f); P.q.copy(A.q).slerp(B.q, f); P.v.copy(A.v).lerp(B.v, f); P.aL.copy(A.a); P.aW.copy(A.w); ship.root.visible = A.vis; this.thr = A.thr; this.boost = A.boost;
    rivals.list.forEach((k, i) => { const x = A.rv[i], y = B.rv[i] || x; if (!x) { k.root.visible = false; return; } rivals.show(k, a.copy(x.p).lerp(y.p, f), q.copy(x.q).slerp(y.q, f), true, x.thr, time); });
    field.rocks = this.rocks.filter(k => { if (k.broke && t >= k.goneT) return false; k.gone = 0; this.rockAt(k, t, k.p); k.an = k.fin.an + k.w * (t - k.fin.T); return true; });
    haz.list = this.haz.filter(h => { if (h.goneT != null && h.gone && t >= h.goneT) return false; h.gone = 0; const d = t - h.fin.T; h.t = h.fin.t + d; if (h.w) h.q.copy(h.fin.q).premultiply(q.setFromAxisAngle(h.ax, h.w * d)); if (h.log) { let e = h.log[0]; for (const x of h.log) if (x[0] <= t) e = x; h.p.copy(e[1]); if (e[2]) h.q.copy(e[2]); } return true; });
    field.cells = this.cells.filter(k => { if (k.goneT != null && t >= k.goneT) return false; k.got = 0; return true; });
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
  // One frame. Returns the game time that passed, or -1 at the end.
  step(dt) {
    const left = this.end - this.t, g = dt * (left < 0.9 && left > -0.5 ? 0.3 : 1), t = this.t + g; if (t >= this.t1) return -1; for (const e of this.ev) if (e.T > this.t && e.T <= t) e.f(); this.from = this.t; this.t = t; this.pose(t);
    const { P, cam, ship } = this.x, span = this.end - this.t0, n = t < this.t0 + span * 0.36 ? 0 : t < this.end - Math.min(2.4, span * 0.3) ? 1 : 2, cut = n !== this.shot; this.shot = n;
    if (cut) { const at = s => { const [A, B, f] = this.at(s); return { p: A.p.clone().lerp(B.p, f), v: A.v }; }; if (n === 0) { const s = at(t); this.rel = this.spot(s.p, s.v, 19, 7, t).sub(s.p); } else { const s = n === 1 ? at(this.t + (this.end - Math.min(2.4, span * 0.3) - t) * 0.5) : at(this.end); this.fix = this.spot(s.p, s.v, n === 1 ? 17 : 27, n === 1 ? 0 : -10, n === 1 ? t : this.end); } this.look = P.p.clone(); }
    if (n === 0) cam.position.copy(P.p).add(this.rel); else cam.position.copy(this.fix); if (ship.root.visible) this.look.lerp(P.p, cut ? 1 : 1 - Math.exp(-g * 30)); /* after the ship breaks, stay on that place */ m.lookAt(cam.position, this.look, UP); cam.quaternion.setFromRotationMatrix(m);
    const D = cam.position.distanceTo(this.look); cam.fov = n === 0 ? 48 : T.MathUtils.clamp(2 * Math.atan(15 / D) * 57.3, n === 1 ? 12 : 26, 62); cam.near = 0.3; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return g;
  }
}
const m1 = V(), m2 = V(), field0 = (rocks, p, R) => rocks.filter(k => k.p.distanceTo(p) < R + k.r * 1.4);
