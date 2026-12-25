// The live air. A thin wrapper around the WebAssembly lattice solver in native/lbm.c.
// Lengths are in cells, y points up, and the free stream runs along +x.
import { SIMD, PLAIN } from './lbm-wasm.js';

const CX = [0, 1, 0, -1, 0, 1, -1, -1, 1], CY = [0, 0, 1, 0, -1, 1, 1, -1, -1];
const bytes = b64 => typeof Buffer !== 'undefined' ? Buffer.from(b64, 'base64') : Uint8Array.from(atob(b64), c => c.charCodeAt(0));
let modules;
function wasmModule() {
  if (!modules) {
    const s = bytes(SIMD);
    modules = new WebAssembly.Module(WebAssembly.validate(s) ? s : bytes(PLAIN));
  }
  return modules;
}

export class Air {
  /** nx, ny: grid. U: free stream in cells per step. */
  constructor(nx, ny, U = 0.1) {
    this.nx = nx; this.ny = ny; this.n = nx * ny; this.U = U;
    this.w = new WebAssembly.Instance(wasmModule(), {}).exports;
    if (!this.w.init(nx, ny)) throw new Error('no memory');
    const buf = this.w.memory.buffer, f = (k, len) => new Float32Array(buf, this.w.ptr(k), len), i = (k, len) => new Int32Array(buf, this.w.ptr(k), len);
    this.mask = f(0, this.n); this.rho = f(1, this.n); this.ux = f(2, this.n); this.uy = f(3, this.n);
    this.Lc = i(4, 6000); this.Ld = i(5, 6000); this.Lq = f(6, 6000); this.Lvx = f(7, 6000); this.Lvy = f(8, 6000); this.Ls = f(9, 6000); this.Lrx = f(10, 6000); this.Lry = f(11, 6000);
    this.Sc = i(12, 40000); this.Sa = f(13, 40000); this.Su = f(14, 40000); this.Sv = f(15, 40000); this.out = f(16, 4); this.Bc = i(17, 30000); this.Ltx = f(18, 6000); this.Lty = f(19, 6000);
    this.dist = new Float32Array(this.n); this.near = new Int32Array(this.n); this.touched = [];
    this.gamma = 0; this.cx = nx * 0.3; this.cy = ny * 0.5;
    this.re = 1000; this.chord = 60; this.links = 0;
    this.edge(); this.reset();
  }
  reset() { this.w.fill(this.U, 0); this.gamma = 0; this.w.setLinks(0); this.w.setBody(0); this.mask.fill(0); this.links = 0; this.out.fill(0); this.edge(); }
  /** Reynolds number on the chord, and the eddy viscosity constant. */
  setRe(re, chord = this.chord, smag = 0.1) {
    this.re = re; this.chord = chord;
    const nu = this.U * chord / re;
    this.w.setVisc(Math.max(0.5005, 3 * nu + 0.5), 18 * Math.SQRT2 * smag * smag);
  }
  /** Edge sponge. The target is the free stream plus the flow of a point vortex at the body. */
  edge() {
    const { nx, ny, U } = this, B = 10; let k = 0; const g = this.gamma / (2 * Math.PI);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const d = Math.min(x, y, ny - 1 - y);
      if (x === nx - 1) { if (d > 0 || true) { this.Sc[k] = y * nx + x; this.Sa[k] = 0.02; this.Su[k] = 99; k++; } continue; }
      if (d >= B) continue;
      const a = d === 0 ? 1 : 0.12 * (1 - d / B) ** 2;
      const rx = x - this.cx, ry = y - this.cy, r2 = rx * rx + ry * ry;
      this.Sc[k] = y * nx + x; this.Sa[k] = a; this.Su[k] = U + g * ry / r2; this.Sv[k] = -g * rx / r2; k++;
    }
    this.w.setSponge(k);
  }
  /**
   * Put a closed outline in the air. pts: [x0,y0,x1,y1,...] in cells.
   * om: turn rate (rad per step, counterclockwise) about (px,py). slip: per outline segment, 0 = air sticks, 1 = air slides.
   */
  setBody(pts, { om = 0, px = this.cx, py = this.cy, slip = null, first = false } = {}) {
    const { nx, ny, mask, dist, near, w } = this, m = pts.length / 2;
    this.px = px; this.py = py;
    // distance to the outline, in a band of 1.6 cells
    for (const c of this.touched) dist[c] = 0;
    const band = this.touched = [], R = 1.6;
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, ax = pts[2 * i], ay = pts[2 * i + 1], bx = pts[2 * j], by = pts[2 * j + 1];
      const ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey || 1e-9;
      const x0 = Math.max(1, Math.ceil(Math.min(ax, bx) - R)), x1 = Math.min(nx - 2, Math.floor(Math.max(ax, bx) + R));
      const y0 = Math.max(1, Math.ceil(Math.min(ay, by) - R)), y1 = Math.min(ny - 2, Math.floor(Math.max(ay, by) + R));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        let t = ((x - ax) * ex + (y - ay) * ey) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x - ax - t * ex, dy = y - ay - t * ey, d = Math.sqrt(dx * dx + dy * dy) + 1e-4, c = y * nx + x;
        if (dist[c] === 0) band.push(c);
        if (dist[c] === 0 || d < dist[c]) { dist[c] = d; near[c] = i; }
      }
    }
    // inside test, one row at a time
    let ymin = 1e9, ymax = -1e9; for (let i = 0; i < m; i++) { const y = pts[2 * i + 1]; if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
    const prev = this.prevBody || [], body = [], xs = [];
    const next = this.next || (this.next = new Uint8Array(this.n));
    for (let y = Math.max(1, Math.ceil(ymin)); y <= Math.min(ny - 2, Math.floor(ymax)); y++) {
      xs.length = 0;
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m, ay = pts[2 * i + 1], by = pts[2 * j + 1];
        if ((ay <= y) !== (by <= y)) xs.push(pts[2 * i] + (y - ay) / (by - ay) * (pts[2 * j] - pts[2 * i]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= Math.min(nx - 2, Math.floor(xs[k + 1])); x++) { const c = y * nx + x; if (!next[c]) { next[c] = 1; body.push(c); } }
    }
    // cells that the body left get air at the speed of their neighbours
    for (const c of prev) if (!next[c]) {
      let r = 0, u = 0, v = 0, k = 0;
      for (let i = 1; i < 9; i++) { const d = c + CX[i] + CY[i] * nx; if (!next[d] && !mask[d]) { r += this.rho[d]; u += this.ux[d]; v += this.uy[d]; k++; } }
      if (k) w.setCell(c, r / k, u / k, v / k); else w.setCell(c, 1, 0, 0);
    }
    for (const c of prev) mask[c] = 0;
    for (let i = 0; i < body.length; i++) { mask[body[i]] = 1; if (i < 30000) this.Bc[i] = body[i]; }
    w.setBody(body.length);
    let k = 0, sx = 0;
    for (const c of band) {
      if (mask[c]) continue;
      const x = c % nx, y = (c / nx) | 0, df = dist[c];
      for (let i = 1; i < 9; i++) {
        const s = c + CX[i] + CY[i] * nx; if (!mask[s] || k >= 6000) continue;
        const ds = dist[s] || 1.2, q = Math.min(1, Math.max(0.01, df / (df + ds)));
        this.Lc[k] = c; this.Ld[k] = i; this.Lq[k] = q;
        const rx = x + q * CX[i] - px, ry = y + q * CY[i] - py;
        this.Lrx[k] = rx; this.Lry[k] = ry; this.Lvx[k] = -om * ry; this.Lvy[k] = om * rx;
        const e = near[c], e1 = (e + 1) % m; let tx = pts[2 * e1] - pts[2 * e], ty = pts[2 * e1 + 1] - pts[2 * e + 1]; const tl = Math.hypot(tx, ty) || 1;
        this.Ltx[k] = tx / tl; this.Lty[k] = ty / tl; this.Ls[k] = slip ? Math.min(.95, slip[e]) : 0; k++;
      }
    }
    w.setLinks(k); this.links = k;
    for (const c of body) next[c] = 0;
    this.prevBody = body;
  }
  /** Give the cells just inside the body the speed of the air beside them, so that smoke drawn close to the wall runs smoothly. */
  skin() {
    const { nx, ux, uy } = this, n = this.links, L = this.Lc, D = this.Ld, m = this._m || (this._m = new Map()); m.clear();
    for (let k = 0; k < n; k++) { const c = L[k], i = D[k], s = c + CX[i] + CY[i] * nx, o = m.get(s); if (o) { o[0] += ux[c]; o[1] += uy[c]; o[2]++; } else m.set(s, [ux[c], uy[c], 1]); }
    for (const [s, o] of m) { ux[s] = o[0] / o[2]; uy[s] = o[1] / o[2]; }
  }
  removeBody() { this.setBody([]); this.prevBody = []; }
  step(k) { this.w.step(k); }
  /** Mean force since the last call, as coefficients on the chord. */
  forces() {
    const o = this.out, k = o[3] || 1, q = 0.5 * this.U * this.U * this.chord;
    const r = { cd: o[0] / k / q, cl: o[1] / k / q, cm: o[2] / k / q / this.chord, steps: o[3] };
    o[0] = o[1] = o[2] = o[3] = 0; return r;
  }
  /** Let the edge know the lift, so that a small tunnel acts like open sky. */
  relaxEdge(cl, a = 0.1) { this.gamma += a * (0.5 * cl * this.U * this.chord - this.gamma); this.edge(); }
  ok() { return this.w.check() < 1; }
}
