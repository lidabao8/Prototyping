'use strict';

// Flat marks on the ground: outlines, reach, boxes, the way a line will take.
// A Paint is emptied and filled again, and its colors carry their own opacity.

class Paint {
  constructor(view, lift) {
    this.view = view; this.lift = lift || 0.10; this.P = new Float32Array(3000); this.C = new Float32Array(4000); this.n = 0;
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'attribute vec4 aC; varying vec4 vC; void main() { vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec4 vC; void main() { gl_FragColor = vC; }' });
    this.geo = new THREE.BufferGeometry(); this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.size();
  }
  size() { this.geo.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute('aC', new THREE.BufferAttribute(this.C, 4).setUsage(THREE.DynamicDrawUsage)); }
  clear() { this.n = 0; }
  v(p, c) { if (this.n * 3 + 3 > this.P.length) { const a = new Float32Array(this.P.length * 2), b = new Float32Array(this.C.length * 2); a.set(this.P); b.set(this.C); this.P = a; this.C = b; this.geo.dispose(); this.geo = new THREE.BufferGeometry(); this.mesh.geometry = this.geo; this.size(); } this.P.set(p, this.n * 3); this.C.set(c, this.n * 4); this.n++; }
  quad(a, b, c, d, k) { this.v(a, k); this.v(b, k); this.v(c, k); this.v(a, k); this.v(c, k); this.v(d, k); }
  flush() { this.geo.setDrawRange(0, this.n); this.mesh.visible = this.n > 0; if (!this.n) return; const p = this.geo.attributes.position, c = this.geo.attributes.aC; p.clearUpdateRanges(); p.addUpdateRange(0, this.n * 3); p.needsUpdate = true; c.clearUpdateRanges(); c.addUpdateRange(0, this.n * 4); c.needsUpdate = true; }

  // a point over the ground
  on(u, more) { const r = this.view.R + this.view.heightOver(u) + this.lift + (more || 0); return [u[0] * r, u[1] * r, u[2] * r]; }
  // a band of width w along unit vectors
  line(L, w, c, closed, dash) {
    const n = L.length, P = L.map((u) => this.on(u)), q = closed ? n : n - 1; let run = 0;
    for (let i = 0; i < q; i++) {
      const a = P[i], b = P[(i + 1) % n], d = U3.sub(b, a), l = Math.hypot(...d); if (l < 1e-5) continue; const s = U3.mul(U3.norm(U3.cross(d, a)), w / 2);
      if (!dash) { const e = U3.mul(d, w / 2 / l); const a2 = U3.sub(a, e), b2 = U3.add(b, e); this.quad(U3.sub(a2, s), U3.add(a2, s), U3.add(b2, s), U3.sub(b2, s), c); continue; }
      for (let t = 0; t < l;) { const ph = (run + t) % dash, on = ph < dash * 0.55, e = Math.min(l, t + (on ? dash * 0.55 - ph : dash - ph) + 1e-4); if (on) { const p = U3.add(a, U3.mul(d, t / l)), r = U3.add(a, U3.mul(d, e / l)); this.quad(U3.sub(p, s), U3.add(p, s), U3.add(r, s), U3.sub(r, s), c); } t = e; } run += l;
    }
  }
  circle(u, r, w, c, dash) { const g = this.view.map.grid, n = Math.max(24, Math.min(96, Math.round(r * 3))), L = []; for (let i = 0; i < n; i++) L.push(g.offset(u, Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r)); this.line(L, w, c, true, dash); return L; }
  disc(u, r, c) { const g = this.view.map.grid, rings = Math.max(1, Math.round(r / 3)), n = Math.max(20, Math.min(72, Math.round(r * 2.4))); let last = null; for (let j = 0; j <= rings; j++) { const L = []; for (let i = 0; i < n; i++) L.push(this.on(g.offset(u, Math.cos(i / n * TAU) * r * j / rings, Math.sin(i / n * TAU) * r * j / rings))); if (last) for (let i = 0; i < n; i++) this.quad(last[i], last[(i + 1) % n], L[(i + 1) % n], L[i], c); last = L; } }
  // tiles x to x + w, y to y + h of one band
  rect(x, y, w, h, c, pad) { const g = this.view.map.grid, p = pad || 0, nx = Math.max(1, Math.ceil(w / 2)), ny = Math.max(1, Math.ceil(h / 2)), at = (i, j) => this.on(g.unitIn(x - p + (w + p * 2) * i / nx, y - p + (h + p * 2) * j / ny, y)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) this.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), c); }
  edgeOf(x, y, w, h, pad) { const g = this.view.map.grid, p = pad || 0, L = [], x0 = x - p, x1 = x + w + p, y0 = y - p, y1 = y + h + p, nx = Math.max(1, Math.ceil(w)), ny = Math.max(1, Math.ceil(h)); for (let i = 0; i < nx; i++) L.push(g.unitIn(x0 + (x1 - x0) * i / nx, y0, y)); for (let i = 0; i < ny; i++) L.push(g.unitIn(x1, y0 + (y1 - y0) * i / ny, y)); for (let i = 0; i < nx; i++) L.push(g.unitIn(x1 - (x1 - x0) * i / nx, y1, y)); for (let i = 0; i < ny; i++) L.push(g.unitIn(x0, y1 - (y1 - y0) * i / ny, y)); return L; }
  outline(x, y, w, h, c, wd, pad, dash) { this.line(this.edgeOf(x, y, w, h, pad), wd, c, true, dash); }
  corners(x, y, w, h, c, wd, pad) { const g = this.view.map.grid, p = pad || 0, k = Math.min(0.75, w * 0.32), x0 = x - p, x1 = x + w + p, y0 = y - p, y1 = y + h + p, at = (a, b) => g.unitIn(a, b, y); for (const [a, b, i, j] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]]) this.line([at(a + i * k, b), at(a, b), at(a, b + j * k)], wd, c); }
  // the ground a Box covers
  patch(b, c, edge, wd) { const g = b.g, lat = (y) => y * Math.PI / g.h, at = (l, y) => { const t = lat(y), s = Math.sin(t); return [s * Math.sin(l), Math.cos(t), s * Math.cos(l)]; }, tall = b.y1 + 1 - b.y0, wide = b.span * g.R * Math.sin(lat((b.y0 + b.y1 + 1) / 2)), nx = U.clamp(Math.ceil(wide / 1.5), 1, 60), ny = U.clamp(Math.ceil(tall / 1.5), 1, 60), P = []; for (let j = 0; j <= ny; j++) { const r = []; for (let i = 0; i <= nx; i++) r.push(this.on(at(b.lon + b.span * i / nx, b.y0 + tall * j / ny))); P.push(r); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) this.quad(P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i], c); const L = []; for (let i = 0; i < nx; i++) L.push(at(b.lon + b.span * i / nx, b.y0)); for (let j = 0; j < ny; j++) L.push(at(b.lon + b.span, b.y0 + tall * j / ny)); for (let i = 0; i < nx; i++) L.push(at(b.lon + b.span * (1 - i / nx), b.y1 + 1)); for (let j = 0; j < ny; j++) L.push(at(b.lon, b.y1 + 1 - tall * j / ny)); this.line(L, wd, edge, true); }
  // along a curve that is already laid over the ground
  along(c, w, col, lift) { const P = c.P, S = c.S, N = c.N, h = lift || 0.25, at = (i, k) => [0, 1, 2].map((m) => P[i * 3 + m] + S[i * 3 + m] * k + N[i * 3 + m] * h); for (let i = 0; i + 1 < c.n; i++) this.quad(at(i, -w / 2), at(i, w / 2), at(i + 1, w / 2), at(i + 1, -w / 2), col); }
}
