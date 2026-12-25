// The title is a sheet of hot metal. It conducts heat inside the letters, loses it with the fourth power, and the cursor warms it.
export class Title {
  constructor(canvas) {
    this.c = canvas; this.W = 1500; this.H = 236; canvas.width = this.W; canvas.height = this.H; this.x = canvas.getContext('2d');
    this.gw = 250; this.gh = 40; this.T = new Float32Array(this.gw * this.gh).fill(0.2); this.N = new Float32Array(this.T.length); this.t = 0;
    const m = this.mask = document.createElement('canvas'); m.width = this.W; m.height = this.H; this.lo = document.createElement('canvas'); this.lo.width = this.gw; this.lo.height = this.gh; this.lx = this.lo.getContext('2d'); this.img = this.lx.createImageData(this.gw, this.gh); this.ready = false;
  }
  letters() {
    const x = this.mask.getContext('2d'); x.clearRect(0, 0, this.W, this.H); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; let size = 250; x.fontStretch = 'expanded'; const f = s => { x.font = `900 ${s}px Archivo`; if ('fontStretch' in x) x.fontStretch = 'expanded'; if ('letterSpacing' in x) x.letterSpacing = '-6px'; };
    f(size); const w = x.measureText('Heat Death').width; size *= (this.W - 24) / w; size = Math.min(size, 262); f(size); x.fillText('Heat Death', 6, this.H - 46);
    const s = document.createElement('canvas'); s.width = this.gw; s.height = this.gh; const sx = s.getContext('2d'); sx.drawImage(this.mask, 0, 0, this.gw, this.gh); const d = sx.getImageData(0, 0, this.gw, this.gh).data; this.K = new Float32Array(this.T.length); for (let i = 0; i < this.K.length; i++) this.K[i] = d[i * 4 + 3] / 255; this.ready = true;
  }
  frame(dt, mx, my, stops) {
    if (!this.ready) { if (document.fonts.check('900 40px Archivo')) this.letters(); else return; }
    const { gw, gh, T, N, K } = this; this.t += dt; const r = this.c.getBoundingClientRect(), cx = (mx - r.left) / r.width * gw, cy = (my - r.top) / r.height * gh;
    const sweep = ((this.t * 0.055) % 1.5) * gw * 1.05; dt = Math.min(dt, 0.04);
    for (let k = 0; k < 2; k++) { for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x, t = T[i], c = K[i]; const L = x > 0 ? i - 1 : i, R = x < gw - 1 ? i + 1 : i, U = y > 0 ? i - gw : i, D = y < gh - 1 ? i + gw : i; let q = (T[L] - t) * Math.min(c, K[L]) + (T[R] - t) * Math.min(c, K[R]) + (T[U] - t) * Math.min(c, K[U]) + (T[D] - t) * Math.min(c, K[D]); const s = Math.exp(-((x - sweep) ** 2) / 26), m = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 40); N[i] = Math.max(0.17, Math.min(1.12, t + dt * (q * 5.5 - 0.62 * t ** 4 - 0.02 * t + s * 1.6 + m * 3.2))); } this.T.set(N); }
    const d = this.img.data; for (let i = 0; i < T.length; i++) { const v = Math.min(1, T[i]); let j = 1; while (j < 7 && v > stops[j][0]) j++; const a = stops[j - 1], b = stops[j], f = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))); for (let k = 0; k < 3; k++) { const sh = 16 - 8 * k; d[i * 4 + k] = (a[1] >> sh & 255) * (1 - f) + (b[1] >> sh & 255) * f; } d[i * 4 + 3] = 255; }
    this.lx.putImageData(this.img, 0, 0); const g = this.x; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, this.W, this.H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(this.lo, 0, 0, this.W, this.H); g.globalCompositeOperation = 'destination-in'; g.drawImage(this.mask, 0, 0); g.globalCompositeOperation = 'source-over';
  }
}
