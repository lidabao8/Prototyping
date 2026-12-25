// The window: live air round a shape, smoke, tufts and field colors.
import { Air } from './lbm.js';
import { C, canvas, ctx, clamp, lerp, path } from './gfx.js';

/** The same calls whether the air runs in a worker (browser) or in line (tests). */
class Link {
  constructor(inline) { this.inline = inline; this.steps = 0; this.f = { cl: 0, cd: 0, cm: 0, speed: 0 }; this.rate = 1000; this.on = true; this.cl = 0; }
  init(nx, ny) {
    this.nx = nx; this.ny = ny; this.n = nx * ny; this.steps = 0;
    if (this.inline) { this.air = new Air(nx, ny, .1); this.ux = this.air.ux; this.uy = this.air.uy; this.rho = this.air.rho; return; }
    this.ux = new Float32Array(this.n).fill(.1); this.uy = new Float32Array(this.n); this.rho = new Float32Array(this.n).fill(1); this.buf = null;
    if (!this.w) { try { this.w = new Worker(new URL('./air-worker.js', import.meta.url), { type: 'module' }); } catch (e) { return this.fall(e); } this.w.onerror = e => this.fall(e); this.w.onmessage = e => { const m = e.data; if (m.t !== 'air' || m.nx !== this.nx || m.ny !== this.ny) return; const n = this.n; if (this.buf) this.w.postMessage({ t: 'back', b: this.buf }, [this.buf.buffer]); this.buf = m.b; this.ux = m.b.subarray(0, n); this.uy = m.b.subarray(n, 2 * n); this.rho = m.b.subarray(2 * n); this.steps += m.steps; this.f = m.f; }; }
    this.w.postMessage({ t: 'init', nx, ny }); this.w.postMessage({ t: 'rate', rate: this.rate });
  }
  /** no worker here: solve the air between pictures instead, more slowly */
  fall(e) { if (this.inline) return; this.failed = e?.message || 'worker'; this.inline = true; this.w = null; this.init(this.nx, this.ny); if (this.last) this.body(...this.last); }
  body(pts, slip, om, re, chord, smag) { this.last = [pts, slip, om, re, chord, smag]; if (this.inline) { this.air.setRe(re, chord, smag); this.air.setBody(pts, { slip, om }); } else this.w.postMessage({ t: 'body', pts: Float32Array.from(pts), slip, om, re, chord, smag }); }
  setRate(r) { if (Math.abs(r - this.rate) > 1) { this.rate = r; if (!this.inline) this.w.postMessage({ t: 'rate', rate: r }); } }
  power(on) { if (on !== this.on) { this.on = on; if (!this.inline) this.w?.postMessage({ t: 'on', on }); } }
  reset() { this.inline ? this.air.reset() : this.w.postMessage({ t: 'reset' }); this.cl = 0; }
  tick(dt) { // inline only
    if (!this.inline || !this.on) return; const k = Math.min(this.failed ? 10 : 1e9, Math.round(dt * this.rate / 10) * 10); if (!k) return; this.air.step(k); this.air.skin(); const f = this.air.forces(); this.cl += .08 * (f.cl - this.cl); this.air.relaxEdge(this.cl, .1); this.f = { ...f, speed: this.rate }; this.steps += k; if (!this.air.ok()) this.air.reset();
  }
  take() { const s = this.steps; this.steps = 0; return s; }
}

const GRIDS = { low: [288, 144, 48], mid: [384, 192, 64], high: [512, 256, 86] };
export class Tunnel {
  constructor({ inline = false, quality = 'mid' } = {}) {
    this.link = new Link(inline); this.quality = null; this.mode = 'smoke'; this.tufts = false; this.rows = 30; this.fill = 1; this.live = { cl: 0, cd: 0, cm: 0 }; this.al = 0; this.setQuality(quality); this.slow = 0;
  }
  setQuality(q) { if (q === this.quality) return; this.quality = q; const [nx, ny, c] = GRIDS[q]; this.nx = nx; this.ny = ny; this.c = c; this.cx = nx * .3; this.cy = ny * .5 + .4; this.link.init(nx, ny); this.img = canvas(nx, ny); this.ictx = this.img.getContext('2d'); this.data = this.ictx.createImageData(nx, ny); this.lines = null; this.shape = null; this.key = ''; this.seed(); }
  seed() { const n = this.rows, c = this.c; this.lines = Array.from({ length: n }, (_, i) => { const y0 = this.cy + (i - (n - 1) / 2) * (2.9 * c / n); const l = { y0, x: [], y: [], a: [], b: [], d: [] }; return l; }); this.sinceRelease = 0; }
  prime() { for (const l of this.lines) { l.x = []; l.y = []; l.a = []; l.b = []; l.d = []; for (let x = this.nx - 4; x > this.x0; x -= 3) { l.x.push(x); l.y.push(l.y0); l.a.push((x - this.x0) / .1); l.b.push(0); l.d.push(0); } } }
  get x0() { return Math.max(12, this.cx - 1.5 * this.c); }
  /**
   * shape: outline in chords. al: nose-up angle. slipAt: how the air slides on each outline point, or null for true small-scale air.
   * size: chords per grid chord (big blunt bodies are shown smaller)
   */
  set(shape, al, { slip = null, re = 4000, size = 1, pivot = .25, dt = 1 / 60, force = false } = {}) {
    const k = size + '|' + re + '|' + (slip ? 1 : 0), same = shape === this.shape && k === this.key && Math.abs(al - this.al) < 1e-4 && slip === this.slipRef; if (same && !force && !this.turning) return;
    const steps = Math.max(8, this.link.rate * dt), om = same || shape !== this.shape ? 0 : clamp(-(al - this.al) / steps, -.0025, .0025);
    this.turning = Math.abs(om) > 0; this.shape = shape; this.key = k; this.al = al; this.slipRef = slip; this.size = size; this.pivot = pivot; const c = this.cc = this.c * size, ca = Math.cos(al), sa = Math.sin(al), n = shape.length, p = this.pts = new Float32Array(2 * n);
    for (let i = 0; i < n; i++) { const X = shape[i][0] - pivot, Y = shape[i][1]; p[2 * i] = this.cx + c * (X * ca + Y * sa); p[2 * i + 1] = this.cy + c * (-X * sa + Y * ca); }
    this.link.body(p, slip, om, re, c, slip ? .1 : .06);
  }
  clear() { this.shape = null; this.key = ''; this.link.body(new Float32Array(0), null, 0, 4000, this.c, .1); this.pts = null; }
  vel(x, y, o) { const nx = this.nx, i = clamp(x | 0, 0, nx - 2), j = clamp(y | 0, 0, this.ny - 2), f = clamp(x - i, 0, 1), g = clamp(y - j, 0, 1), c = j * nx + i, U = this.link.ux, V = this.link.uy, a = (1 - f) * (1 - g), b = f * (1 - g), d = (1 - f) * g, e = f * g; o[0] = a * U[c] + b * U[c + 1] + d * U[c + nx] + e * U[c + nx + 1]; o[1] = a * V[c] + b * V[c + 1] + d * V[c + nx] + e * V[c + nx + 1]; return o; }
  step(dt) {
    this.link.tick(dt); let s = this.link.take(); const f = this.link.f, k = 1 - Math.exp(-dt / .25); for (const q of ['cl', 'cd', 'cm']) if (isFinite(f[q])) this.live[q] += (clamp(f[q], -9, 9) - this.live[q]) * k;
    if (s <= 0) return; s = Math.min(s, 240); if (this.mode !== 'none') { const n = Math.ceil(s / 14); for (let i = 0; i < n; i++) this.advect(s / n); }
    if (this.pts && this.tufts) this.moveTufts(s);
  }
  advect(s) {
    const o = [0, 0], m = [0, 0], X1 = this.nx - 3, x0 = this.x0; this.sinceRelease += s; const rel = this.sinceRelease > 22; if (rel) this.sinceRelease = 0;
    for (const l of this.lines) {
      const { x, y, a, b, d: thin } = l; let w = 0; const n = x.length;
      for (let i = 0; i < n; i++) {
        this.vel(x[i], y[i], o); this.vel(x[i] + o[0] * s / 2, y[i] + o[1] * s / 2, m); const px = x[i] + m[0] * s, py = y[i] + m[1] * s, age = a[i] + s;
        if (px > X1 || px < 2 || py < 2 || py > this.ny - 3 || age > 9000 || thin[i] > 6) { if (w) b[w - 1] = 1; continue; }
        x[w] = px; y[w] = py; a[w] = age; b[w] = b[i]; thin[w] = thin[i]; w++;
      }
      x.length = y.length = a.length = b.length = thin.length = w;
      if (rel) { x.push(x0); y.push(l.y0); a.push(0); b.push(0); thin.push(0); }
      // keep the thread fine where the flow stretches it, and let it tear where it is torn
      if (w > 2) for (let i = 0; i < x.length - 1; i++) { if (b[i]) continue; const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = dx * dx + dy * dy; if (d > 90 || d > 30 && x.length > 420) b[i] = 1; else if (d > 14 && x.length <= 420) { const q = ++thin[i]; thin.splice(i + 1, 0, q); x.splice(i + 1, 0, x[i] + dx / 2); y.splice(i + 1, 0, y[i] + dy / 2); a.splice(i + 1, 0, (a[i] + a[i + 1]) / 2); b.splice(i + 1, 0, 0); i++; } }
    }
  }
  moveTufts(s) {
    const n = this.pts.length / 2, p = this.pts, every = Math.max(1, Math.round(n / 34)); if (!this.tf || this.tf.length !== Math.floor(n / every)) this.tf = Array.from({ length: Math.floor(n / every) }, () => [0, 0]);
    const o = [0, 0]; this.tf.forEach((t, k) => { const i = k * every, j = (i + 1) % n, h = (i + n - 1) % n, tx = p[2 * j] - p[2 * h], ty = p[2 * j + 1] - p[2 * h + 1], L = Math.hypot(tx, ty) || 1, nx = ty / L, ny = -tx / L; t.x = p[2 * i]; t.y = p[2 * i + 1]; this.vel(t.x + nx * 2.2, t.y + ny * 2.2, o); const v = Math.hypot(o[0], o[1]) || 1e-6, q = Math.min(1, s / 60); t[0] += (o[0] / v - t[0]) * q; t[1] += (o[1] / v - t[1]) * q; t.s = v / .1; });
  }
  /** Paint the window. view: { x, y, w, h, zoom (px per cell), px, py (cell at the middle) } */
  paint(v, o = {}) {
    const g = ctx(), z = v.zoom, X = q => v.x + v.w / 2 + (q - v.px) * z, Y = q => v.y + v.h / 2 - (q - v.py) * z; this.X = X; this.Y = Y; this.z = z;
    g.save(); g.beginPath(); g.rect(v.x, v.y, v.w, v.h); g.clip(); const bg = g.createLinearGradient(0, v.y, 0, v.y + v.h); bg.addColorStop(0, '#0d222b'); bg.addColorStop(.5, '#081a21'); bg.addColorStop(1, '#0d222b'); g.fillStyle = bg; g.fillRect(v.x, v.y, v.w, v.h);
    // a scale on the back wall, one mark for each tenth of the chord
    if (o.grid !== false) { const cc = this.cc || this.c; g.strokeStyle = 'rgba(160,205,200,.07)'; g.lineWidth = 1; g.beginPath(); for (let k = -40; k < 80; k++) { const q = X(this.cx + k * cc * .25); if (q > v.x && q < v.x + v.w) { g.moveTo(q, v.y); g.lineTo(q, v.y + v.h); } const r = Y(this.cy + k * cc * .25); if (r > v.y && r < v.y + v.h) { g.moveTo(v.x, r); g.lineTo(v.x + v.w, r); } } g.stroke(); }
    if (this.mode !== 'smoke') this.field(this.mode); if (this.mode !== 'smoke') { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(this.img, X(-.5), Y(this.ny - .5), this.nx * z, this.ny * z); }
    const thin = this.mode !== 'smoke'; g.lineJoin = 'round'; g.lineCap = 'round';
    if (o.smoke !== false) { for (const faint of [0, 1]) { const P = new (globalThis.Path2D || Fake)(); let any = false; for (const l of this.lines) { const { x, y, b, d } = l; let pen = false; for (let i = x.length - 1; i > 0; i--) { if (b[i - 1] || (d[i - 1] > 3 ? 1 : 0) !== faint) { pen = false; continue; } if (!pen) P.moveTo(X(x[i]), Y(y[i])); P.lineTo(X(x[i - 1]), Y(y[i - 1])); pen = true; any = true; } } if (!any) continue; g.globalAlpha = faint ? .42 : 1; g.globalCompositeOperation = 'lighter'; if (!thin) { g.strokeStyle = 'rgba(150,215,215,.10)'; g.lineWidth = Math.max(4, z * 2.4); g.stroke(P); g.strokeStyle = 'rgba(190,232,228,.20)'; g.lineWidth = Math.max(2.2, z * 1.0); g.stroke(P); } g.strokeStyle = thin ? 'rgba(235,250,248,.28)' : 'rgba(232,248,245,.62)'; g.lineWidth = thin ? 1 : 1.25; g.stroke(P); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
    // the rake that feeds the smoke
    const rx = X(this.x0); if (rx > v.x - 10 && o.rake !== false) { g.fillStyle = '#5f7f80'; g.fillRect(rx - 7, v.y, 5, v.h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(rx - 6, v.y, 1.5, v.h); g.fillStyle = '#8fb0ae'; for (const l of this.lines) { const y = Y(l.y0); g.fillRect(rx - 4, y - 2, 11, 4); } }
    g.restore();
  }
  outline() { const p = this.pts, o = []; for (let i = 0; i < p.length; i += 2) o.push([this.X(p[i]), this.Y(p[i + 1])]); return o; }
  model(o = {}) {
    if (!this.pts) return; const g = ctx(), L = this.outline(); g.save(); path(L); g.fillStyle = o.fill || C.red; g.fill(); g.save(); g.clip(); let y0 = 1e9, y1 = -1e9; for (const q of L) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, 'rgba(255,255,255,.34)'); s.addColorStop(.35, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(40,0,0,.38)'); g.fillStyle = s; g.fillRect(L[0][0] - 3000, y0, 6000, y1 - y0); g.restore(); path(L); g.strokeStyle = '#ffd9cf'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke();
    if (this.tufts && this.tf) { g.strokeStyle = '#ffe28a'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); for (const t of this.tf) if (t.x) { const l = 5.2 * this.z * clamp(.55 + t.s * .4, .5, 1); g.moveTo(this.X(t.x), this.Y(t.y)); g.lineTo(this.X(t.x) + t[0] * l, this.Y(t.y) - t[1] * l); } g.stroke(); } g.restore();
  }
  field(mode) {
    const { nx, ny } = this, D = this.data.data, U = this.link.ux, V = this.link.uy, R = this.link.rho, q = 1 / (1.5 * .01); let k = 0;
    for (let y = ny - 1; y >= 0; y--) for (let x = 0; x < nx; x++, k += 4) {
      const c = y * nx + x; let r, g, b;
      if (mode === 'pressure') { const p = clamp((R[c] - 1) * q, -2.2, 1); if (p < 0) { const t = Math.min(1, -p / 1.6); r = lerp(12, 60, t); g = lerp(34, 160 + 60 * t, t); b = lerp(43, 235, t); } else { const t = p; r = lerp(12, 246, t); g = lerp(34, 170, t); b = lerp(43, 60, t); } }
      else if (mode === 'speed') { const s = Math.sqrt(U[c] * U[c] + V[c] * V[c]) * 10, t = clamp(s / 1.9, 0, 1); if (t < .5) { const h = t * 2; r = lerp(8, 24, h); g = lerp(18, 96, h); b = lerp(40, 118, h); } else { const h = t * 2 - 1; r = lerp(24, 250, h); g = lerp(96, 226, h); b = lerp(118, 150, h); } }
      else { const w = x && y && x < nx - 1 && y < ny - 1 ? (V[c + 1] - V[c - 1] - U[c + nx] + U[c - nx]) * .5 * this.c / 1.2 : 0, t = Math.min(1, Math.abs(w) * 1.2) ** .7; if (w > 0) { r = lerp(8, 250, t); g = lerp(24, 150, t); b = lerp(31, 70, t); } else { r = lerp(8, 70, t); g = lerp(24, 205, t); b = lerp(31, 225, t); } }
      D[k] = r; D[k + 1] = g; D[k + 2] = b; D[k + 3] = 255;
    }
    this.ictx.putImageData(this.data, 0, 0);
  }
}
class Fake { constructor() { this.c = []; } moveTo(x, y) { this.c.push(0, x, y); } lineTo(x, y) { this.c.push(1, x, y); } }
