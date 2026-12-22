'use strict';

// Kit: builds one detailed model out of simple solids. Every solid is closed and
// wound the right way round, edges are beveled so that they catch the light, and
// the finished model carries its own shading for corners and gaps.
// Local frame: x east, y up, z south, the ground at y = 0, one unit per tile.

const MAT = {
  white:  [[0.83, 0.82, 0.78], 0.05, 0.50, PAT.paint],
  gray:   [[0.56, 0.58, 0.60], 0.10, 0.52, PAT.paint],
  dark:   [[0.23, 0.245, 0.27], 0.15, 0.55, PAT.paint],
  orange: [[0.89, 0.43, 0.13], 0.05, 0.46, PAT.paint],
  yellow: [[0.93, 0.70, 0.17], 0.05, 0.46, PAT.paint],
  red:    [[0.74, 0.19, 0.15], 0.05, 0.46, PAT.paint],
  blue:   [[0.20, 0.42, 0.68], 0.05, 0.46, PAT.paint],
  teal:   [[0.14, 0.52, 0.52], 0.05, 0.46, PAT.paint],
  green:  [[0.34, 0.55, 0.33], 0.05, 0.50, PAT.paint],
  violet: [[0.42, 0.34, 0.62], 0.05, 0.46, PAT.paint],
  steel:  [[0.76, 0.77, 0.79], 1.0, 0.34, PAT.metal],
  chrome: [[0.90, 0.91, 0.93], 1.0, 0.14, PAT.metal],
  iron:   [[0.44, 0.44, 0.46], 1.0, 0.48, PAT.metal],
  black:  [[0.20, 0.20, 0.22], 0.9, 0.52, PAT.metal],
  copper: [[0.93, 0.62, 0.46], 1.0, 0.30, PAT.metal],
  brass:  [[0.90, 0.74, 0.44], 1.0, 0.30, PAT.metal],
  rust:   [[0.50, 0.33, 0.24], 0.35, 0.82, PAT.rubber],
  rubber: [[0.17, 0.17, 0.18], 0.0, 0.85, PAT.rubber],
  rock:   [[0.42, 0.37, 0.33], 0.0, 0.95, PAT.concrete],
  concrete: [[0.60, 0.59, 0.56], 0.0, 0.88, PAT.concrete],
  asphalt: [[0.30, 0.30, 0.31], 0.0, 0.92, PAT.concrete],
  solar:  [[0.1, 0.1, 0.2], 0.5, 0.2, PAT.solar],
  hazard: [[0.9, 0.6, 0.1], 0.0, 0.5, PAT.hazard],
  grille: [[0.42, 0.43, 0.45], 0.9, 0.45, PAT.grille],
  grilled: [[0.26, 0.27, 0.29], 0.6, 0.5, PAT.grille],
  windows: [[0.80, 0.79, 0.76], 0.05, 0.5, PAT.windows],
  windowsd: [[0.25, 0.27, 0.30], 0.1, 0.5, PAT.windows],
  gold:   [[0.96, 0.74, 0.34], 1.0, 0.22, PAT.foil],
  silver: [[0.92, 0.93, 0.95], 1.0, 0.18, PAT.foil],
  mirror: [[0.97, 0.97, 0.98], 1.0, 0.045, PAT.glass],
  glass:  [[0.12, 0.17, 0.21], 0.4, 0.07, PAT.glass],
  ceramic: [[0.90, 0.89, 0.86], 0.0, 0.28, PAT.glass],
  stone:  [[1, 1, 1], 0, 0.92, PAT.stone],
  leaf:   [[0.38, 0.50, 0.26], 0, 0.85, PAT.leaf],
  card:   [[1, 1, 1], 0, 0.72, PAT.card],
  bark:   [[0.40, 0.32, 0.25], 0, 0.95, PAT.concrete],
  ice:    [[0.80, 0.93, 1.0], 0.0, 0.12, PAT.glass],
  gem:    [[0.62, 0.42, 0.92], 0.25, 0.16, PAT.glass],
  coal:   [[0.13, 0.13, 0.145], 0.25, 0.42, PAT.rubber],
  oreveil: [[0.72, 0.40, 0.24], 0.55, 0.42, PAT.rubber],
  pcb:    [[0.10, 0.42, 0.26], 0.1, 0.4, PAT.rubber],
  fiber:  [[0.24, 0.29, 0.33], 0.5, 0.32, PAT.metal],
  boule:  [[0.42, 0.50, 0.62], 0.9, 0.12, PAT.glass],
  tint:   [[1, 1, 1], 0.1, 0.4, PAT.tint],
  fluid:  [[1, 1, 1], 0.0, 0.1, PAT.fluid, LAMP.run, 0.16],
  heat:   [[0.30, 0.28, 0.27], 0.6, 0.6, PAT.heat],
  lamp:   [[1.0, 0.86, 0.66], 0, 0.4, PAT.glow, LAMP.night, 0.45],
  lampw:  [[0.80, 0.92, 1.0], 0, 0.4, PAT.glow, LAMP.night, 0.45],
  beacon: [[1.0, 0.12, 0.07], 0, 0.4, PAT.glow, LAMP.always, 0.4],
  state:  [[1, 1, 1], 0, 0.4, PAT.glow, LAMP.state, 0.30],
  itemlamp: [[1, 1, 1], 0, 0.4, PAT.glow, LAMP.tint, 0.30],
  screen: [[0.25, 0.75, 1.0], 0, 0.3, PAT.glow, LAMP.always, 0.10],
  molten: [[1.0, 0.55, 0.12], 0, 0.6, PAT.glow, LAMP.run, 0.55],
  furnace: [[1.0, 0.36, 0.08], 0, 0.6, PAT.glow, LAMP.run, 0.42],
  arc:    [[0.50, 0.72, 1.0], 0, 0.4, PAT.glow, LAMP.run, 0.85],
  plasma: [[1.0, 0.36, 0.58], 0, 0.4, PAT.glow, LAMP.run, 0.30],
  reactor: [[0.24, 0.62, 1.0], 0, 0.4, PAT.glow, LAMP.run, 0.36],
};
const SPIN = 1, SWING = 2, SLIDE = 3, SAW = 4, TRACK = 5, PRESS = 6, SLOW = 7;

class Kit {
  constructor(lod, seed) {
    this.lod = lod || 0; this.P = []; this.N = []; this.C = []; this.M = []; this.E = []; this.I = [];
    this.T = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.parts = [null]; this.p = 0; this.cur = MAT.white; this.solids = [];
    this.rnd = U.rng(seed || 7);
  }

  // ---------------- state ----------------
  m(name) { const m = MAT[name]; if (!m) throw new Error('no material ' + name); this.cur = m; return this; }
  // a moving part: everything built inside fn belongs to it
  part(kind, pivot, axis, rate, amp, fn, phase) {
    const a = this.vec(axis), piv = this.pt(pivot);
    this.parts.push({ kind, pivot: piv, axis: a, rate, amp: amp || 0, phase: phase || 0 });
    if (this.parts.length > 12) throw new Error('too many moving parts');
    const was = this.p; this.p = this.parts.length - 1; fn(); this.p = was; return this;
  }
  // more solids for the last part made
  more(i, fn) { const was = this.p; this.p = i; fn(); this.p = was; return this; }
  pt(p) { const T = this.T; return [T[0] * p[0] + T[1] * p[1] + T[2] * p[2] + T[9], T[3] * p[0] + T[4] * p[1] + T[5] * p[2] + T[10], T[6] * p[0] + T[7] * p[1] + T[8] * p[2] + T[11]]; }
  vec(p) { const T = this.T; return [T[0] * p[0] + T[1] * p[1] + T[2] * p[2], T[3] * p[0] + T[4] * p[1] + T[5] * p[2], T[6] * p[0] + T[7] * p[1] + T[8] * p[2]]; }
  // build inside a moved and turned frame: turns about y, then x, then z, in quarter turns of 90
  at(x, y, z, r, fn) {
    const was = this.T, o = this.pt([x, y, z]);
    if (typeof r === 'number') r = [r, 0, 0];
    const q = Math.PI / 2, cy = Math.cos(r[0] * q), sy = Math.sin(r[0] * q), cx = Math.cos((r[1] || 0) * q), sx = Math.sin((r[1] || 0) * q), cz = Math.cos((r[2] || 0) * q), sz = Math.sin((r[2] || 0) * q);
    const R = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
    const M = new Array(12);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] = was[i * 3] * R[j] + was[i * 3 + 1] * R[3 + j] + was[i * 3 + 2] * R[6 + j];
    M[9] = o[0]; M[10] = o[1]; M[11] = o[2];
    this.T = M; fn(); this.T = was; return this;
  }
  // the frame whose up points from a to b
  along(a, b, fn) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); if (L < 1e-6) return this;
    const u = d.map((v) => v / L); let x = Math.abs(u[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0];
    x = U3.norm(U3.cross(x, u)); const z = U3.cross(x, u);
    const was = this.T, o = this.pt(a), R = [x[0], u[0], z[0], x[1], u[1], z[1], x[2], u[2], z[2]], M = new Array(12);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] = was[i * 3] * R[j] + was[i * 3 + 1] * R[3 + j] + was[i * 3 + 2] * R[6 + j];
    M[9] = o[0]; M[10] = o[1]; M[11] = o[2];
    this.T = M; fn(L); this.T = was; return this;
  }
  turns(n, x, z, fn) { for (let i = 0; i < n; i++) this.at(x, 0, z, i * 4 / n, () => fn(i)); return this; }
  fine(fn) { if (this.lod === 0) fn(); return this; }
  mid(fn) { if (this.lod <= 1) fn(); return this; }

  // ---------------- vertices ----------------
  v(x, y, z, nx, ny, nz, wear) {
    const T = this.T, c = this.cur, i = this.P.length / 3;
    this.P.push(T[0] * x + T[1] * y + T[2] * z + T[9], T[3] * x + T[4] * y + T[5] * z + T[10], T[6] * x + T[7] * y + T[8] * z + T[11]);
    this.N.push(T[0] * nx + T[1] * ny + T[2] * nz, T[3] * nx + T[4] * ny + T[5] * nz, T[6] * nx + T[7] * ny + T[8] * nz);
    this.C.push(c[0][0], c[0][1], c[0][2], 1); this.M.push(c[1], c[2], c[3], 0); this.E.push(this.p, c[4] || 0, c[5] || 0, wear || 0);
    return i;
  }
  tri(a, b, c) { this.I.push(a, b, c); }
  // a picture of leaves on a flat card, seen from both sides. o is its middle,
  // a and b half its width and height, n the way the light should take it
  card(o, a, b, n, cell, ao, shade) {
    this.leafy = true; const cx = cell & 1, cy = cell >> 1, T = this.T; n = U3.norm(n);
    for (const s of [1, -1]) { const q = []; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const k = this.v(o[0] + a[0] * i + b[0] * j, o[1] + a[1] * i + b[1] * j, o[2] + a[2] * i + b[2] * j, ...n, 0); q.push(k); this.C[k * 4] = (cx + 0.5 + i * 0.492) / 2; this.C[k * 4 + 1] = (cy + 0.5 + j * 0.492) / 2; this.C[k * 4 + 2] = shade === undefined ? 1 : shade; this.C[k * 4 + 3] = ao; } if (s > 0) this.I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else this.I.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
    return this;
  }
  // a flat four sided patch, a b c d counter-clockwise from outside, cut into cells
  quad(a, b, c, d, wear, nu, nv) {
    const n = U3.norm(U3.cross(U3.sub(b, a), U3.sub(d, a)).map((v, i) => v + U3.cross(U3.sub(d, c), U3.sub(b, c))[i]));
    nu = nu || 1; nv = nv || 1;
    const base = this.P.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv, q = [0, 1, 2].map((k) => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t);
      this.v(q[0], q[1], q[2], n[0], n[1], n[2], wear);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = base + j * (nu + 1) + i; this.tri(p, p + 1, p + nu + 2); this.tri(p, p + nu + 2, p + nu + 1); }
  }
  cells(l) { return this.lod ? 1 : Math.max(1, Math.min(8, Math.round(l / 0.7))); }

  // ---------------- solids ----------------
  // box standing on y, centered on x and z, with beveled edges. o: c bevel, t taper of the top, open: no underside
  box(x, y, z, w, h, d, c, o) {
    o = o || {}; const m = Math.min(w, h, d);
    c = this.lod >= 2 ? 0 : Math.min(c === undefined ? 0.035 : c, m * 0.45); if (m < 0.07 && this.lod) c = 0; if (m < 0.03) c = 0;
    const tx = o.tx !== undefined ? o.tx : o.t || 0, tz = o.tz !== undefined ? o.tz : o.t || 0, X = w / 2, Z = d / 2, y1 = y + h;
    const sx = (v, Y) => x + v * (1 - tx * (Y - y) / h), sz = (v, Y) => z + v * (1 - tz * (Y - y) / h);
    const P = (a, Y, b) => [sx(a, Y), Y, sz(b, Y)], nu = this.cells(w), nv = this.cells(h), nw = this.cells(d), yb = y + (o.open ? 0 : c), yt = y1 - c;
    // sides
    this.quad(P(-X + c, yb, Z), P(X - c, yb, Z), P(X - c, yt, Z), P(-X + c, yt, Z), 0, nu, nv);
    this.quad(P(X - c, yb, -Z), P(-X + c, yb, -Z), P(-X + c, yt, -Z), P(X - c, yt, -Z), 0, nu, nv);
    this.quad(P(X, yb, Z - c), P(X, yb, -Z + c), P(X, yt, -Z + c), P(X, yt, Z - c), 0, nw, nv);
    this.quad(P(-X, yb, -Z + c), P(-X, yb, Z - c), P(-X, yt, Z - c), P(-X, yt, -Z + c), 0, nw, nv);
    this.quad(P(-X + c, y1, Z - c), P(X - c, y1, Z - c), P(X - c, y1, -Z + c), P(-X + c, y1, -Z + c), 0, nu, nw);
    if (!o.open) this.quad(P(-X + c, y, -Z + c), P(X - c, y, -Z + c), P(X - c, y, Z - c), P(-X + c, y, Z - c), 0, nu, nw);
    if (c > 0) {
      const W = 1;
      // upright edges
      this.quad(P(X - c, yb, Z), P(X, yb, Z - c), P(X, yt, Z - c), P(X - c, yt, Z), W, 1, nv);
      this.quad(P(X, yb, -Z + c), P(X - c, yb, -Z), P(X - c, yt, -Z), P(X, yt, -Z + c), W, 1, nv);
      this.quad(P(-X + c, yb, -Z), P(-X, yb, -Z + c), P(-X, yt, -Z + c), P(-X + c, yt, -Z), W, 1, nv);
      this.quad(P(-X, yb, Z - c), P(-X + c, yb, Z), P(-X + c, yt, Z), P(-X, yt, Z - c), W, 1, nv);
      // top edges
      this.quad(P(-X + c, yt, Z), P(X - c, yt, Z), P(X - c, y1, Z - c), P(-X + c, y1, Z - c), W, nu, 1);
      this.quad(P(X - c, yt, -Z), P(-X + c, yt, -Z), P(-X + c, y1, -Z + c), P(X - c, y1, -Z + c), W, nu, 1);
      this.quad(P(X, yt, Z - c), P(X, yt, -Z + c), P(X - c, y1, -Z + c), P(X - c, y1, Z - c), W, nw, 1);
      this.quad(P(-X, yt, -Z + c), P(-X, yt, Z - c), P(-X + c, y1, Z - c), P(-X + c, y1, -Z + c), W, nw, 1);
      const tip = (a, b, s, Y0, Y1, flip) => {
        const p = P(a - Math.sign(a) * c, Y0, b), q = P(a, Y0, b - Math.sign(b) * c), r = P(a - Math.sign(a) * c, Y1, b - Math.sign(b) * c);
        const L = flip ? [q, p, r] : [p, q, r], n = U3.norm(U3.cross(U3.sub(L[1], L[0]), U3.sub(L[2], L[0])));
        const i = L.map((e) => this.v(e[0], e[1], e[2], n[0], n[1], n[2], 1)); this.tri(i[0], i[1], i[2]);
      };
      tip(X, Z, 1, yt, y1, false); tip(X, -Z, 1, yt, y1, true); tip(-X, -Z, 1, yt, y1, false); tip(-X, Z, 1, yt, y1, true);
      if (!o.open) {
        this.quad(P(-X + c, y, Z - c), P(X - c, y, Z - c), P(X - c, yb, Z), P(-X + c, yb, Z), W, nu, 1);
        this.quad(P(X - c, y, -Z + c), P(-X + c, y, -Z + c), P(-X + c, yb, -Z), P(X - c, yb, -Z), W, nu, 1);
        this.quad(P(X - c, y, Z - c), P(X - c, y, -Z + c), P(X, yb, -Z + c), P(X, yb, Z - c), W, nw, 1);
        this.quad(P(-X + c, y, -Z + c), P(-X + c, y, Z - c), P(-X, yb, Z - c), P(-X, yb, -Z + c), W, nw, 1);
        tip(X, Z, 1, yb, y, true); tip(X, -Z, 1, yb, y, false); tip(-X, -Z, 1, yb, y, true); tip(-X, Z, 1, yb, y, false);
      }
    }
    return this;
  }

  segs(r, n) { if (n) return this.lod === 2 ? Math.max(5, Math.min(n, 10)) : n; const s = r < 0.05 ? 6 : r < 0.12 ? 10 : r < 0.3 ? 16 : r < 0.8 ? 24 : r < 1.8 ? 36 : 48; return this.lod === 0 ? s : this.lod === 1 ? Math.max(5, Math.round(s * 0.55)) : Math.max(4, Math.round(s * 0.34)); }

  // turn a profile of [radius, height, hard?] about the y axis. A corner sharper
  // than about 30 degrees gets its own edge; the rest shades smoothly
  lathe(x, y, z, prof, o) {
    o = o || {}; let R = 0; for (const p of prof) R = Math.max(R, p[0]);
    const n = this.segs(R, o.n), a0 = o.a0 || 0, a1 = o.a1 === undefined ? Math.PI * 2 : o.a1, full = a1 - a0 > 6.28, nn = full ? n : Math.max(3, Math.ceil(n * (a1 - a0) / 6.283));
    const S = [];
    for (let i = 0; i + 1 < prof.length; i++) {
      const a = prof[i], b = prof[i + 1], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy);
      S.push(l < 1e-7 ? null : [dy / l, -dr / l, l]);
    }
    const near = (s, t) => s && t && s[0] * t[0] + s[1] * t[1] > (o.cos === undefined ? 0.86 : o.cos);
    for (let i = 0; i < S.length; i++) {
      const s = S[i]; if (!s) continue;
      const p = S[i - 1], q = S[i + 1], n0 = near(p, s) ? U3.norm([s[0] + p[0], s[1] + p[1], 0]) : s, n1 = near(q, s) ? U3.norm([s[0] + q[0], s[1] + q[1], 0]) : s;
      const w = s[2] < 0.06 && !near(p, s) && !near(q, s) ? 1 : 0, cuts = this.lod === 0 && Math.abs(prof[i + 1][1] - prof[i][1]) > 0.9 ? 2 : this.lod === 0 && s[2] > 0.8 ? 2 : 1;
      for (let c = 0; c < cuts; c++) {
        const f0 = c / cuts, f1 = (c + 1) / cuts, A = [prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f0, prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f0], B = [prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f1, prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f1];
        const m0 = [n0[0] + (n1[0] - n0[0]) * f0, n0[1] + (n1[1] - n0[1]) * f0], m1 = [n0[0] + (n1[0] - n0[0]) * f1, n0[1] + (n1[1] - n0[1]) * f1];
        const base = this.P.length / 3;
        for (let k = 0; k <= nn; k++) {
          const t = a0 + (a1 - a0) * k / nn, cs = Math.cos(t), sn = Math.sin(t);
          this.v(x + A[0] * cs, y + A[1], z - A[0] * sn, m0[0] * cs, m0[1], -m0[0] * sn, w);
          this.v(x + B[0] * cs, y + B[1], z - B[0] * sn, m1[0] * cs, m1[1], -m1[0] * sn, w);
        }
        for (let k = 0; k < nn; k++) { const g = base + k * 2; if (A[0] > 1e-6) this.tri(g, g + 2, g + (B[0] > 1e-6 ? 3 : 1)); if (B[0] > 1e-6) this.tri(g, g + 3, g + 1); }
      }
    }
    if (!full && o.caps !== false) {
      // close the two cut faces of a part turn; the profile is a loop back to the axis
      for (const [t, f] of [[a0, 1], [a1, -1]]) {
        const cs = Math.cos(t), sn = Math.sin(t), nx = f * sn, nz = f * cs, ids = prof.map((p) => this.v(x + p[0] * cs, y + p[1], z - p[0] * sn, nx, 0, nz, 0));
        for (let i = 1; i + 1 < ids.length; i++) f > 0 ? this.tri(ids[0], ids[i], ids[i + 1]) : this.tri(ids[0], ids[i + 1], ids[i]);
      }
    }
    return this;
  }
  // upright cylinder or cone on y. o: r2 top radius, c bevel, open underside, n sides, hole inner radius
  cyl(x, y, z, r, h, o) {
    o = o || {}; const r2 = o.r2 === undefined ? r : o.r2, c = this.lod >= 2 ? 0 : Math.min(o.c === undefined ? Math.min(0.03, r * 0.25) : o.c, h * 0.4, Math.max(r2, 0.001) * 0.9, o.hole ? (Math.min(r, r2) - o.hole) * 0.4 : 9);
    const p = [];
    if (o.hole) {
      const q = o.hole; p.push([q, 0], [r - c, 0]); if (c) p.push([r, c]); else p.push([r, 0]); p.push([r2, h - c]); if (c) p.push([r2 - c, h]); p.push([q, h], [q, 0]);
      return this.lathe(x, y, z, p, o);
    }
    if (!o.open) { p.push([0, 0], [r - c, 0]); if (c) p.push([r, c]); } else p.push([r, 0]);
    if (r2 > 1e-4) { p.push([r2, h - c]); if (c) p.push([r2 - c, h]); p.push([0, h]); } else p.push([0, h]);
    return this.lathe(x, y, z, p, o);
  }
  // cylinder between two points
  rod(a, b, r, o) { return this.along(a, b, (L) => this.cyl(0, 0, 0, r, L, Object.assign({ c: 0 }, o))); }
  // cylinder lying along x or z, centered
  roll(x, y, z, r, L, axis, o) { return axis === 'z' ? this.at(x, y, z - L / 2, [0, 1, 0], () => this.cyl(0, 0, 0, r, L, o)) : this.at(x - L / 2, y, z, [0, 0, -1], () => this.cyl(0, 0, 0, r, L, o)); }
  // ball, or a slice of one: from and to are heights from -1 to 1; k squashes it
  ball(x, y, z, r, o) {
    o = o || {}; const k = o.k || 1, f = o.from === undefined ? -1 : o.from, t = o.to === undefined ? 1 : o.to, n = Math.max(3, Math.round(this.segs(r) / 2 * (t - f) / 2) + 1), p = [];
    if (f > -1) p.push([0, f * r * k]);
    const a0 = Math.asin(f), a1 = Math.asin(t);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * k]); }
    if (t < 1) p.push([0, t * r * k]);
    return this.lathe(x, y, z, p, { n: o.n, cos: 0.5 });
  }
  // a lump of rock: a ball pushed in and out, flat faced when `hard`
  blob(x, y, z, r, o) {
    o = o || {}; const n = o.n || (this.lod === 0 ? 3 : this.lod === 1 ? 2 : 1), amp = o.amp === undefined ? 0.28 : o.amp, kx = o.kx || 1, ky = o.ky || 0.8, kz = o.kz || 1;
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(U3.norm);
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let i = 0; i < n - 1; i++) { const M = new Map(), G = [], mid = (a, b) => { const k = a < b ? a * 9999 + b : b * 9999 + a; if (!M.has(k)) { M.set(k, V.length); V.push(U3.norm(U3.add(V[a], V[b]))); } return M.get(k); }; for (const [a, b, c] of F) { const p = mid(a, b), q = mid(b, c), s = mid(c, a); G.push([a, p, s], [b, q, p], [c, s, q], [p, q, s]); } F = G; }
    const cuts = []; for (let i = 0; i < 7; i++) { const a = this.rnd() * 6.283, b = this.rnd() * 1.6 - 0.8; cuts.push([Math.cos(a) * Math.sqrt(1 - b * b), b, Math.sin(a) * Math.sqrt(1 - b * b), 0.62 + this.rnd() * 0.3]); }
    const s1 = this.rnd() * 9, W = V.map((v) => { let k = 1 + amp * (Math.sin(v[0] * 3.1 + s1) * Math.sin(v[1] * 2.7 + s1 * 2) + 0.4 * Math.sin(v[2] * 6.3 + s1 * 3)); for (const c of cuts) { const d = (v[0] * c[0] + v[1] * c[1] + v[2] * c[2]) * k; if (d > c[3]) k *= c[3] / d; } return [x + v[0] * k * r * kx, y + v[1] * k * r * ky, z + v[2] * k * r * kz]; });
    if (o.hard) { for (const [a, b, c] of F) { const m = U3.cross(U3.sub(W[b], W[a]), U3.sub(W[c], W[a])), q = U3.norm(m); this.tri(this.v(...W[a], ...q, 0), this.v(...W[b], ...q, 0), this.v(...W[c], ...q, 0)); } return this; }
    const N = V.map(() => [0, 0, 0]); for (const f of F) { const m = U3.cross(U3.sub(W[f[1]], W[f[0]]), U3.sub(W[f[2]], W[f[0]])); for (const i of f) N[i] = U3.add(N[i], m); }
    const I = W.map((w, i) => this.v(...w, ...U3.norm(N[i]), 0)); for (const f of F) this.tri(I[f[0]], I[f[1]], I[f[2]]); return this;
  }
  // six sided crystal growing from a along its own direction
  shard(x, y, z, r, h, lean, turn) { return this.at(x, y, z, [turn || 0, lean || 0, 0], () => { const p = []; const n = 6; for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = r * (0.8 + this.rnd() * 0.3); p.push([Math.cos(a) * q, Math.sin(a) * q]); } this.prism(p, -h * 0.1, h * 0.8, { c: 0, top: 0.86, open: true }); const t = [this.rnd() * r * 0.4 - r * 0.2, h, 0]; const R = p.slice().reverse().map((q) => { return q; }); let cx = 0, cz = 0; for (const q of p) { cx += q[0] / n; cz += q[1] / n; } const T = R.map((q) => [cx + (q[0] - cx) * 0.86, h * 0.7, cz + (q[1] - cz) * 0.86]); for (let i = 0; i < n; i++) { const a = T[i], b = T[(i + 1) % n], m = U3.norm(U3.cross(U3.sub(b, a), U3.sub(t, a))); this.tri(this.v(...a, ...m, 0), this.v(...b, ...m, 0), this.v(...t, ...m, 1)); } }); }
  capsule(x, y, z, r, h, o) {
    o = o || {}; const n = this.lod === 0 ? 5 : this.lod === 1 ? 3 : 2, p = [], k = o.k || 1;
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI / 2 * i / n; p.push([Math.cos(a) * r, r * k + Math.sin(a) * r * k]); }
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * i / n; p.push([Math.max(0, Math.cos(a) * r), h - r * k + Math.sin(a) * r * k]); }
    p[0][0] = 0; p[p.length - 1][0] = 0;
    return this.lathe(x, y, z, p, { n: o.n, cos: 0.4 });
  }
  // a ring lying flat round the y axis
  ring(x, y, z, R, r, o) {
    o = o || {}; const n = this.lod === 0 ? (r < 0.05 ? 6 : r < 0.15 ? 10 : 16) : this.lod === 1 ? 6 : 4, p = [];
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * 2 * i / n; p.push([R + Math.cos(a) * r, Math.sin(a) * r * (o.k || 1)]); }
    return this.lathe(x, y, z, p, { n: o.n || this.segs(R), cos: -1, a0: o.a0, a1: o.a1 });
  }
  // round pipe through points, corners rounded by `bend`
  tube(pts, r, o) {
    o = o || {}; const bend = o.bend === undefined ? r * 2.6 : o.bend, n = o.n || (this.lod === 0 ? (r < 0.04 ? 6 : r < 0.09 ? 8 : 12) : this.lod === 1 ? 6 : 4), Q = [];
    const k = this.lod === 0 ? 5 : this.lod === 1 ? 2 : 1;
    pts.forEach((p, i) => {
      if (i === 0 || i === pts.length - 1) { Q.push(p); return; }
      const a = U3.sub(pts[i - 1], p), b = U3.sub(pts[i + 1], p), la = Math.hypot(...a), lb = Math.hypot(...b), d = Math.min(bend, la * 0.49, lb * 0.49);
      const A = p.map((v, j) => v + a[j] / la * d), B = p.map((v, j) => v + b[j] / lb * d);
      for (let q = 0; q <= k; q++) { const t = q / k, s = 1 - t; Q.push(p.map((v, j) => s * s * A[j] + 2 * s * t * v + t * t * B[j])); }
    });
    const gap = typeof r === 'function' ? 0.02 : r * 0.2; for (let i = Q.length - 2; i > 0; i--) if (Math.hypot(...U3.sub(Q[i], Q[i - 1])) < gap) Q.splice(i, 1);
    let side = null; const rows = [], L = Q.length;
    for (let i = 0; i < L; i++) {
      const d = U3.norm(U3.sub(Q[Math.min(L - 1, i + 1)], Q[Math.max(0, i - 1)]));
      if (!side) side = U3.norm(U3.cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d));
      else { const k2 = U3.dot(side, d); side = U3.norm(side.map((v, j) => v - d[j] * k2)); }
      const up = U3.cross(d, side), row = [];
      const rr = typeof r === 'function' ? r(i / (L - 1)) : r;
      for (let j = 0; j <= n; j++) { const a = j / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = [0, 1, 2].map((h) => side[h] * c + up[h] * s); row.push(this.v(Q[i][0] + q[0] * rr, Q[i][1] + q[1] * rr, Q[i][2] + q[2] * rr, q[0], q[1], q[2], 0)); }
      rows.push(row);
    }
    for (let i = 0; i + 1 < L; i++) for (let j = 0; j < n; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j]; this.tri(a, b, c); this.tri(a, c, d); }
    if (o.caps !== false) for (const e of [0, L - 1]) {
      const d = U3.norm(e ? U3.sub(Q[L - 1], Q[L - 2]) : U3.sub(Q[0], Q[1])), ids = rows[e].map((i) => { const T = this.T; this.T = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; const w = [T[0] * d[0] + T[1] * d[1] + T[2] * d[2], T[3] * d[0] + T[4] * d[1] + T[5] * d[2], T[6] * d[0] + T[7] * d[1] + T[8] * d[2]]; const j = this.v(this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2], w[0], w[1], w[2], 0); this.T = T; return j; });
      for (let j = 1; j + 1 < n; j++) e ? this.tri(ids[0], ids[j], ids[j + 1]) : this.tri(ids[0], ids[j + 1], ids[j]);
    }
    return this;
  }
  // upright prism over a convex outline of [x, z], given clockwise as seen from above
  prism(pts, y, h, o) {
    o = o || {}; const c = this.lod >= 2 ? 0 : o.c === undefined ? 0.035 : o.c, n = pts.length, s = o.top === undefined ? 1 : o.top;
    let cx = 0, cz = 0; for (const p of pts) { cx += p[0] / n; cz += p[1] / n; }
    const area = pts.reduce((a, p, i) => { const q = pts[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0); if (area > 0) pts = pts.slice().reverse();
    const at = (p, k, Y, sh) => { const x = cx + (p[0] - cx) * k, z = cz + (p[1] - cz) * k, l = Math.hypot(x - cx, z - cz) || 1; return [x - (x - cx) / l * sh, Y, z - (z - cz) / l * sh]; };
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n], k1 = 1 + (s - 1) * (1 - c / h);
      this.quad(at(a, 1, y, 0), at(b, 1, y, 0), at(b, k1, y + h - c, 0), at(a, k1, y + h - c, 0), 0, this.cells(Math.hypot(a[0] - b[0], a[1] - b[1])), this.cells(h));
      if (c) this.quad(at(a, k1, y + h - c, 0), at(b, k1, y + h - c, 0), at(b, s, y + h, c), at(a, s, y + h, c), 1);
    }
    const cap = (Y, up, sh, k) => { const m = this.v(cx, Y, cz, 0, up, 0), r = pts.map((p) => { const q = at(p, k, Y, sh); return this.v(q[0], q[1], q[2], 0, up, 0); }); for (let i = 0; i < n; i++) up > 0 ? this.tri(m, r[i], r[(i + 1) % n]) : this.tri(m, r[(i + 1) % n], r[i]); };
    cap(y + h, 1, c, s); if (!o.open) cap(y, -1, 0, 1);
    return this;
  }
  // a plate shaped by an outline of [x, y], standing upright, thickness d along z
  plate(pts, z, d, o) { return this.at(0, 0, z + d / 2, [0, 1, 0], () => this.prism(pts.map((p) => [p[0], -p[1]]), -d, d, Object.assign({ c: Math.min(0.02, d * 0.4) }, o))); }
  // square bar between two points
  bar(a, b, w, d, c) { return this.along(a, b, (L) => this.box(0, 0, 0, w, L, d || w, c === undefined ? Math.min(0.02, w * 0.2) : c)); }

  // ---------------- things made of solids ----------------
  // square lattice mast between two points
  truss(a, b, w, r, n) {
    return this.along(a, b, (L) => {
      const h = w / 2, C = [[-h, -h], [h, -h], [h, h], [-h, h]]; n = n || Math.max(1, Math.round(L / w));
      if (this.lod === 2) n = Math.max(1, Math.round(n / 3));
      for (const c of C) this.box(c[0], 0, c[1], r * 2, L, r * 2, 0);
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
        const p = C[k], q = C[(k + 1) % 4], y0 = L * i / n, y1 = L * (i + 1) / n, f = i % 2;
        const s = r * 0.62; this.rod([f ? q[0] : p[0], y0, f ? q[1] : p[1]], [f ? p[0] : q[0], y1, f ? p[1] : q[1]], s, { n: 4 });
        if (this.lod === 0 && i) this.rod([p[0], y0, p[1]], [q[0], y0, q[1]], s, { n: 4 });
      }
    });
  }
  // handrail along points on a floor
  rail(pts, h, closed) {
    if (this.lod > 1) return this; h = h || 0.22; const was = this.cur; this.m('yellow'); const L = closed ? pts.concat([pts[0]]) : pts;
    for (let i = 0; i + 1 < L.length; i++) {
      const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 0.32));
      this.rod([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.011, { n: 5 });
      if (this.lod === 0) { this.rod([a[0], a[1] + h * 0.55, a[2]], [b[0], b[1] + h * 0.55, b[2]], 0.008, { n: 4 }); for (let k = 0; k < n; k++) { const t = k / n, p = a.map((v, j) => v + (b[j] - v) * t); this.rod(p, [p[0], p[1] + h, p[2]], 0.010, { n: 4 }); } }
    }
    if (!closed && this.lod === 0) { const e = L[L.length - 1]; this.rod(e, [e[0], e[1] + h, e[2]], 0.010, { n: 4 }); }
    this.cur = was; return this;
  }
  ladder(x, y, z, h, r) {
    if (this.lod) return this; const was = this.cur; this.m('yellow');
    this.at(x, y, z, r || 0, () => { this.box(-0.07, 0, 0, 0.018, h, 0.018, 0); this.box(0.07, 0, 0, 0.018, h, 0.018, 0); for (let t = 0.07; t < h; t += 0.09) this.rod([-0.07, t, 0], [0.07, t, 0], 0.007, { n: 4 }); });
    this.cur = was; return this;
  }
  // collar where pipes meet
  flange(x, y, z, r, axis) {
    if (this.lod > 1) return this;
    const f = () => { this.cyl(0, -0.03, 0, r * 1.45, 0.06, { c: 0.01 }); this.fine(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; this.cyl(Math.cos(a) * r * 1.22, 0.028, Math.sin(a) * r * 1.22, r * 0.13, 0.02, { n: 6, c: 0 }); } }); };
    return this.at(x, y, z, axis === 'x' ? [0, 0, -1] : axis === 'z' ? [0, 1, 0] : 0, f);
  }
  // rocket bell, mouth down at y, throat h above it
  bell(x, y, z, R, t, h) { const q = (f) => t + (R - t) * Math.pow(1 - f, 1.7), p = [[0, h * 0.94], [t * 0.7, h * 0.94]]; for (const f of [0.8, 0.55, 0.3, 0.12, 0]) p.push([q(f) - R * 0.035, h * f]); for (const f of [0, 0.12, 0.3, 0.55, 0.8]) p.push([q(f), h * f]); p.push([t, h * 0.94], [t * 0.8, h], [0, h]); return this.lathe(x, y, z, p, { cos: 0.8 }); }
  // small lamp on a stalk, with a hood
  lampPost(x, y, z, h, r) {
    this.at(x, y, z, r || 0, () => {
      const was = this.cur; this.mid(() => { this.m('dark').cyl(0, 0, 0, 0.035, 0.03, {}); this.rod([0, 0, 0], [0, h, 0], 0.014, { n: 6 }); this.rod([0, h, 0], [0, h + 0.03, 0.12], 0.011, { n: 5 }); this.box(0, h + 0.01, 0.14, 0.09, 0.035, 0.12, 0.01); });
      this.m('lamp').box(0, h - 0.004, 0.14, 0.07, 0.014, 0.10, 0); this.cur = was;
    });
    return this;
  }
  // the light that tells how a building is doing
  signal(x, y, z, s) {
    s = s || 1; const was = this.cur;
    this.m('dark').cyl(x, y, z, 0.055 * s, 0.05 * s, {}); this.m('state').cyl(x, y + 0.05 * s, z, 0.042 * s, 0.11 * s, { c: 0.014 }); this.m('dark').cyl(x, y + 0.16 * s, z, 0.05 * s, 0.02 * s, { c: 0.006 }); this.cur = was; return this;
  }
  // box with a slatted front
  vent(x, y, z, w, h, d, r) {
    const was = this.cur; this.at(x, y, z, r || 0, () => { this.m('dark').box(0, 0, 0, w, h, d, 0.02); this.m('grille').box(0, h * 0.12, d / 2, w * 0.82, h * 0.76, 0.03, 0); }); this.cur = was; return this;
  }
  // a turning fan in a round shroud, looking up
  fan(x, y, z, r, rate) {
    const was = this.cur; this.m('dark').cyl(x, y, z, r, 0.14, { hole: r * 0.86 }); this.m('black').cyl(x, y + 0.005, z, r * 0.88, 0.02, { c: 0 });
    const f = () => { this.m('steel').cyl(x, y + 0.03, z, r * 0.2, 0.09, {}); this.m('gray'); const n = 5; for (let i = 0; i < n; i++) this.at(x, y + 0.075, z, [i * 4 / n, 0, 0], () => this.at(r * 0.49, 0, 0, [0, 0.33, 0], () => this.box(0, -0.008, 0, r * 0.66, 0.016, r * 0.26, 0))); };
    if (this.parts.length < 12) this.part(SPIN, [x, y, z], [0, 1, 0], rate || 6, 0, f); else f();
    this.fine(() => { this.m('iron'); for (const k of [-0.5, 0, 0.5]) { this.box(x, y + 0.125, z + k * r, Math.sqrt(1 - k * k) * r * 1.86, 0.01, 0.014, 0); } });
    this.cur = was; return this;
  }
  hatch(x, y, z, w, h, r) {
    const was = this.cur; this.at(x, y, z, r || 0, () => { this.m('dark').box(0, 0, 0, w + 0.08, h + 0.05, 0.05, 0.012); this.m('gray').box(0, 0.015, 0.022, w, h - 0.01, 0.035, 0.012); this.fine(() => { this.m('steel').box(w * 0.32, h * 0.45, 0.045, 0.02, 0.09, 0.02, 0.004); this.m('windows'); this.m('glass').box(0, h * 0.62, 0.036, w * 0.5, h * 0.18, 0.02, 0.004); }); }); this.cur = was; return this;
  }
  // scattered small boxes and pipes on a flat top: cable boxes, valves, covers
  clutter(x, y, z, w, d, n, big) {
    if (this.lod > 1) return this; const was = this.cur, L = ['gray', 'dark', 'steel', 'white', 'iron'], used = []; if (this.lod === 1) n = Math.ceil(n / 2);
    for (let i = 0; i < n * 4 && used.length < n; i++) {
      const sw = (0.1 + this.rnd() * 0.22) * (big || 1), sd = (0.1 + this.rnd() * 0.2) * (big || 1), px = x + (this.rnd() - 0.5) * (w - sw), pz = z + (this.rnd() - 0.5) * (d - sd), h = (0.04 + this.rnd() * 0.16) * (big || 1), k = this.rnd();
      if (used.some((u) => Math.abs(u[0] - px) < (u[2] + sw) / 2 + 0.03 && Math.abs(u[1] - pz) < (u[3] + sd) / 2 + 0.03)) continue;
      used.push([px, pz, sw, sd]); this.m(L[Math.floor(this.rnd() * L.length)]);
      if (k < 0.25) this.cyl(px, y, pz, Math.min(sw, sd) / 2, h, { c: 0.015 }); else if (k < 0.4) { this.box(px, y, pz, sw, h, sd, 0.015); this.m('grilled').box(px, y + h, pz, sw * 0.7, 0.012, sd * 0.7, 0); } else this.box(px, y, pz, sw, h, sd, 0.015);
    }
    this.cur = was; return this;
  }
  // the slab a building stands on, reaching below ground for slopes
  base(w, d, h, name) {
    h = h || 0.12; const a = w / 2 - 0.04, b = d / 2 - 0.04, c = Math.min(0.22, a * 0.3), o = [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]];
    this.m(name || 'concrete').prism(o, -1.4, 1.4 + h, { c: 0.03, open: true });
    this.fine(() => { this.m('hazard'); for (const [x, z, r] of [[-a, -b, 0.5], [a, -b, -0.5], [a, b, 0.5], [-a, b, -0.5]]) this.at(x - Math.sign(x) * (c / 2 + 0.06), h, z - Math.sign(z) * (c / 2 + 0.06), r, () => this.box(0, 0, 0, c * 1.1, 0.008, 0.07, 0)); });
    return this;
  }
  // openings where belts meet the building, on the middle of each side
  ports(w, d, y, list) {
    const h = 0.34;
    for (const s of list || [0, 1, 2, 3]) this.at(0, 0, 0, s, () => {
      const r = (s % 2 ? w : d) / 2 - 0.02, D = 0.34;
      this.m('dark').box(0, y, r - D / 2, 0.76, h, D, 0.03, { open: true }); this.m('black').box(0, y + 0.03, r - 0.015, 0.56, 0.22, 0.04, 0);
      this.mid(() => { this.m('hazard').box(0, y + 0.262, r - 0.01, 0.6, 0.05, 0.03, 0); this.m('itemlamp').box(0.33, y + 0.10, r + 0.0, 0.03, 0.12, 0.02, 0); });
    });
    return this;
  }

  // ---------------- finish ----------------
  // light reaching each corner: rays over a coarse grid of the solid parts
  shade() {
    const P = this.P, I = this.I, N = this.N, n = P.length / 3; let x0 = 1e9, y0 = 0, z0 = 1e9, x1 = -1e9, y1 = 0, z1 = -1e9;
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (y > y1) y1 = y; if (y < y0) y0 = y; }
    y0 = Math.max(y0, this.space ? y0 : 0); const big = Math.max(x1 - x0, y1 - y0, z1 - z0), s = Math.max(0.085, big / 90), nx = Math.ceil((x1 - x0) / s) + 1, ny = Math.ceil((y1 - y0) / s) + 1, nz = Math.ceil((z1 - z0) / s) + 1, V = new Uint8Array(nx * ny * nz);
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const k = Math.max(1, Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)) / s * 1.2));
      for (let i = 0; i <= k; i++) for (let j = 0; i + j <= k; j++) {
        const f = i / k, g = j / k, y = (P[a + 1] + uy * f + vy * g - y0) / s; if (y < 0) continue;
        V[(y | 0) * nx * nz + (((P[a + 2] + uz * f + vz * g - z0) / s) | 0) * nx + (((P[a] + ux * f + vx * g - x0) / s) | 0)] = 1;
      }
    }
    if (!Kit.rays) { Kit.rays = []; for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + 0.5) / 26, r = Math.sqrt(1 - y * y), a = i * 2.39996; Kit.rays.push([Math.cos(a) * r, y, Math.sin(a) * r]); } }
    const reach = Math.min(16, Math.ceil(1.5 / s)), ground = !this.space;
    for (let i = 0; i < n; i++) {
      const ax = N[i * 3], ay = N[i * 3 + 1], az = N[i * 3 + 2], px = P[i * 3] + ax * s * 1.55, py = P[i * 3 + 1] + ay * s * 1.55, pz = P[i * 3 + 2] + az * s * 1.55; let sum = 0, got = 0;
      for (const d of Kit.rays) {
        const w = d[0] * ax + d[1] * ay + d[2] * az; if (w <= 0.05) continue; sum += w; let open = 1;
        for (let k = 1; k <= reach; k++) {
          const y = py + d[1] * s * k; if (y < 0 && ground) { open = 0.35 + 0.5 * k / reach; break; }
          const X = ((px + d[0] * s * k - x0) / s) | 0, Y = ((y - y0) / s) | 0, Z = ((pz + d[2] * s * k - z0) / s) | 0;
          if (X < 0 || Z < 0 || Y < 0 || X >= nx || Y >= ny || Z >= nz) { if (Y < 0 && ground) continue; break; }
          if (V[Y * nx * nz + Z * nx + X]) { open = Math.min(1, (k - 1) / reach * 0.9); break; }
        }
        got += w * open;
      }
      this.C[i * 4 + 3] = 0.12 + 0.88 * Math.pow(got / (sum || 1), 0.85);
    }
  }

  // measurements for picking and shadows
  size() { const P = this.P; let r = 0, y = 0, x = 0, z = 0; for (let i = 0; i < P.length; i += 3) { r = Math.max(r, Math.hypot(P[i], P[i + 1], P[i + 2])); y = Math.max(y, P[i + 1]); x = Math.max(x, Math.abs(P[i])); z = Math.max(z, Math.abs(P[i + 2])); } return { r, y, x, z }; }

  geometry() {
    if (!this.leafy) this.shade();
    const n = this.P.length / 3, g = new THREE.BufferGeometry(), u8 = (a, f) => { const d = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i++) d[i] = Math.max(0, Math.min(255, Math.round(f(a[i], i & 3)))); return new THREE.BufferAttribute(d, 4, true); };
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3));
    const N = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(this.N[i * 3 + k] * 127);
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true));
    g.setAttribute('aCol', u8(this.C, (v) => v * 255)); g.setAttribute('aMat', u8(this.M, (v, k) => k < 2 ? v * 255 : v)); g.setAttribute('aEx', u8(this.E, (v, k) => k < 2 ? v : v * 255));
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.I) : new Uint32Array(this.I), 1));
    return g;
  }
}

const U3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
