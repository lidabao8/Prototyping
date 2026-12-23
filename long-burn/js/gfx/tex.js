'use strict';

// Every texture is made here from noise, once, when the game starts. All of them
// tile. Layout: R height or roughness, G and B the normal's x and y, A a mask.

const Tex = {
  cache: {}, N: 512, sharp: 8,
  // how well textures hold up at a low angle
  aniso(n) { this.sharp = n; for (const t of Object.values(this.cache)) if (t.anisotropy !== n) { t.anisotropy = n; t.needsUpdate = true; } },

  // noise that repeats every `per` cells
  noise(seed) {
    const r = U.rng(seed), P = new Uint8Array(512);
    for (let i = 0; i < 256; i++) P[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = P[i]; P[i] = P[j]; P[j] = t; }
    for (let i = 0; i < 256; i++) P[256 + i] = P[i];
    const GX = new Float32Array(256), GY = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const a = r() * 6.2832; GX[i] = Math.cos(a); GY[i] = Math.sin(a); }
    const at = (x, y, px, py) => {
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const X0 = ((x0 % px) + px) % px, X1 = (X0 + 1) % px, Y0 = ((y0 % py) + py) % py, Y1 = (Y0 + 1) % py;
      const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
      const a = P[P[X0 & 255] + (Y0 & 255)], b = P[P[X1 & 255] + (Y0 & 255)], c = P[P[X0 & 255] + (Y1 & 255)], d = P[P[X1 & 255] + (Y1 & 255)];
      const p = GX[a] * fx + GY[a] * fy, q = GX[b] * (fx - 1) + GY[b] * fy, s = GX[c] * fx + GY[c] * (fy - 1), t = GX[d] * (fx - 1) + GY[d] * (fy - 1);
      const m = p + (q - p) * u;
      return (m + (s + (t - s) * u - m) * v) * 1.4;
    };
    const more = Math.max(0, Math.log2(this.N / 512)), fbm = (x, y, per, oct, gain) => { if (oct >= 5) oct += more; let v = 0, a = 1, n = 0; for (let i = 0; i < oct; i++) { v += a * at(x * per, y * per, per, per); n += a; a *= gain || 0.5; per *= 2; } return v / n; };
    // distance to the nearest and the next of scattered points
    const pts = new Map();
    const cells = (x, y, per) => {
      let L = pts.get(per);
      if (!L) { L = new Float32Array(per * per * 3); for (let i = 0; i < L.length; i++) L[i] = r(); pts.set(per, L); }
      const X = x * per, Y = y * per, x0 = Math.floor(X), y0 = Math.floor(Y);
      let d1 = 9, d2 = 9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = ((x0 + i) % per + per) % per, cy = ((y0 + j) % per + per) % per, k = (cy * per + cx) * 3;
        const dx = x0 + i + L[k] - X, dy = y0 + j + L[k + 1] - Y, d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; id = L[k + 2]; } else if (d < d2) d2 = d;
      }
      return [Math.sqrt(d1), Math.sqrt(d2), id];
    };
    return { at, fbm, cells };
  },

  // height field to a packed texture; mask is a second field
  pack(N, H, strength, mask) {
    strength *= N / 512;               // the same slopes whatever the size
    const d = new Uint8Array(N * N * 4), w = (i) => (i + N) & (N - 1);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, dx = (H[y * N + w(x - 1)] - H[y * N + w(x + 1)]) * strength, dy = (H[w(y - 1) * N + x] - H[w(y + 1) * N + x]) * strength;
      const l = Math.sqrt(dx * dx + dy * dy + 1);
      d[i * 4] = Math.max(0, Math.min(255, H[i] * 255)); d[i * 4 + 1] = (dx / l * 0.5 + 0.5) * 255; d[i * 4 + 2] = (dy / l * 0.5 + 0.5) * 255;
      d[i * 4 + 3] = Math.max(0, Math.min(255, mask[i] * 255));
    }
    return this.make(d, N, N);
  },

  make(data, w, h, o) {
    o = o || {};
    const t = new THREE.DataTexture(data, w, h, o.format || THREE.RGBAFormat, o.type || THREE.UnsignedByteType);
    t.wrapS = o.wrap || THREE.RepeatWrapping; t.wrapT = o.wrapT || o.wrap || THREE.RepeatWrapping;
    t.magFilter = o.near ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = o.near ? THREE.NearestFilter : o.flat ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = !o.near && !o.flat; t.anisotropy = o.near || o.flat ? 1 : this.sharp;
    t.needsUpdate = true;
    return t;
  },

  get(name) { return this.cache[name] || (this.cache[name] = this.kinds[name].call(this)); },

  field(N, fn) { const H = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = fn(x / N, y / N); return H; },

  kinds: {
    // loose ground: dust, grit and half buried stones
    soil() {
      const N = this.N, n = this.noise(5), M = new Float32Array(N * N);
      const H = this.field(N, (x, y) => {
        const i = Math.round(y * N) * N + Math.round(x * N), base = n.fbm(x, y, 4, 6, 0.55) * 0.5;
        let h = 0.42 + base * 0.7, m = 0.5 + n.fbm(x + 0.37, y + 0.11, 3, 5, 0.6) * 1.1;
        for (const [per, big, amp] of [[9, 0.34, 0.3], [23, 0.36, 0.16], [57, 0.4, 0.09]]) {
          const [d, , id] = n.cells(x, y, per), r = big * (0.35 + 0.65 * id);
          if (id > 0.35 && d < r) { const q = 1 - d / r; h += amp * Math.sqrt(q) * id; m += (id - 0.55) * 0.55 * Math.min(1, q * 4); }
        }
        M[i] = m;
        return h;
      });
      return this.pack(N, H, 26, M);
    },
    // bare rock: broken faces, cracks and layers
    rock() {
      const N = this.N, n = this.noise(17), M = new Float32Array(N * N);
      const H = this.field(N, (x, y) => {
        const i = Math.round(y * N) * N + Math.round(x * N), wx = x + n.fbm(x, y, 3, 3) * 0.09, wy = y + n.fbm(x + 0.5, y, 3, 3) * 0.09;
        const [a, b, id] = n.cells(wx, wy, 6), [c, d] = n.cells(wx, wy, 17);
        const crack = Math.min(1, (b - a) * 5), fine = Math.min(1, (d - c) * 4.5);
        const tilt = (id - 0.5) * 0.34 + n.fbm(x, y, 7, 6, 0.6) * 0.42;
        M[i] = 0.52 + n.fbm(x + 0.2, y + 0.7, 5, 6, 0.62) * 0.9 - (1 - crack) * 0.2 - (1 - fine) * 0.1;
        return 0.5 + tilt - (1 - crack) * 0.24 - (1 - fine) * 0.07;
      });
      return this.pack(N, H, 34, M);
    },
    // wind ripples
    sand() {
      const N = this.N, n = this.noise(23), M = new Float32Array(N * N);
      const H = this.field(N, (x, y) => {
        const i = Math.round(y * N) * N + Math.round(x * N), w = n.fbm(x, y, 3, 5) * 0.34, r = Math.sin((x * 3 + y * 17 + w * 9) * 6.2832) * U.clamp(0.5 + n.fbm(x + 0.6, y + 0.2, 4, 3) * 2.2, 0, 1);
        M[i] = 0.5 + n.fbm(x + 0.3, y, 4, 6, 0.62) * 0.8;
        return 0.5 + (r > 0 ? Math.pow(r, 1.6) : r * 0.6) * 0.075 + n.fbm(x, y, 8, 6, 0.6) * 0.16;
      });
      return this.pack(N, H, 22, M);
    },
    // short plants seen from above
    grass() {
      const N = this.N, n = this.noise(31), M = new Float32Array(N * N);
      const H = this.field(N, (x, y) => {
        const i = Math.round(y * N) * N + Math.round(x * N), [d, , id] = n.cells(x, y, 34), [e, , jd] = n.cells(x, y, 90);
        const tuft = Math.max(0, 1 - d * 1.5) * (0.4 + 0.6 * id), blade = Math.max(0, 1 - e * 1.6) * jd;
        M[i] = 0.42 + n.fbm(x, y, 3, 6, 0.62) * 0.8 + tuft * 0.22 + blade * 0.12;
        return 0.35 + tuft * 0.34 + blade * 0.24 + n.fbm(x, y, 6, 5) * 0.24;
      });
      return this.pack(N, H, 16, M);
    },
    // painted metal: R wear and stains, normals of plate seams and rivets, A seams
    hull() {
      const N = this.N, n = this.noise(41), M = new Float32Array(N * N), W = new Float32Array(N * N), rnd = U.rng(77);
      // plates of a few sizes on an 8 x 8 grid
      const G = 8, own = new Int16Array(G * G).fill(-1), rects = [];
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        if (own[y * G + x] >= 0) continue;
        let w = 1 + Math.floor(rnd() * 3), h = 1 + Math.floor(rnd() * 2);
        while (w > 1 && (x + w > G || [...Array(w).keys()].some(i => own[y * G + x + i] >= 0))) w--;
        while (h > 1 && (y + h > G || [...Array(w).keys()].some(i => own[(y + h - 1) * G + x + i] >= 0))) h--;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) own[(y + j) * G + x + i] = rects.length;
        rects.push([x, y, w, h, rnd(), rnd()]);
      }
      const H = this.field(N, (x, y) => {
        const i = Math.round(y * N) * N + Math.round(x * N), X = x * G, Y = y * G, q = rects[own[Math.floor(Y) * G + Math.floor(X)]];
        const ex = Math.min(X - q[0], q[0] + q[2] - X), ey = Math.min(Y - q[1], q[1] + q[3] - Y), e = Math.min(ex, ey), seam = Math.min(1, e / 0.035);
        // rivets in a row just inside each seam
        const along = ex < ey ? Y : X, rx = ((along * 4) % 1) - 0.5, ry = (e - 0.11) * 4, riv = q[4] > 0.45 ? Math.max(0, 1 - Math.sqrt(rx * rx + ry * ry) * 5.5) : 0;
        const streak = n.at(x * 40, y * 5, 40, 5) * 0.5 + 0.5, stain = n.fbm(x, y, 4, 6, 0.62) * 0.9 + 0.5;
        M[i] = seam;
        W[i] = U.clamp(stain * 0.75 + streak * 0.25 + (q[5] - 0.5) * 0.22, 0, 1);
        return 0.5 + seam * 0.12 + riv * 0.12 + (q[5] - 0.5) * 0.05 * seam + n.fbm(x + 0.4, y, 5, 3) * 0.03;
      });
      const t = this.pack(N, H, 14, M);
      for (let i = 0; i < N * N; i++) t.image.data[i * 4] = W[i] * 255;
      return t;
    },
    // four unrelated noises, for clouds, water and fire
    noise() {
      const N = this.N >> 1, L = [51, 52, 53, 54].map(s => this.noise(s)), d = new Uint8Array(N * N * 4);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let k = 0; k < 4; k++) d[(y * N + x) * 4 + k] = U.clamp(0.5 + L[k].fbm(x / N, y / N, 4 + k * 2, 5, 0.56) * 0.95, 0, 1) * 255;
      return this.make(d, N, N);
    },
    // leaves, needles and grass on nothing: four pictures in one, a quarter each
    leaves() {
      const N = 512, H = 256, d = new Uint8Array(N * N * 4), r = U.rng(77);
      const put = (cx, cy, x, y, c, a) => { x = Math.round(x); y = Math.round(y); if (x < 2 || y < 2 || x >= H - 2 || y >= H - 2) return; const i = ((cy * H + y) * N + cx * H + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; };
      const leaf = (cx, cy, x, y, a, l, w, c) => { const co = Math.cos(a), s = Math.sin(a), m = l + 2; for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) { const p = (u * co + v * s) / l, q = (-u * s + v * co) / w; if (p < 0 || p > 1) continue; const e = Math.sin(Math.pow(p, 0.8) * Math.PI); if (Math.abs(q) > e) continue; const k = (0.82 + 0.3 * p) * (Math.abs(q) < 0.10 ? 1.22 : q > 0 ? 1.0 : 0.86); put(cx, cy, x + u, y + v, c.map((z) => Math.min(255, z * k)), 255); } };
      const blade = (cx, cy, x, y, a, l, w, c, bend) => { for (let i = 0; i <= l; i++) { const p = i / l, q = a + bend * p, W = w * (1 - p * 0.92); for (let k = -W; k <= W; k += 0.5) put(cx, cy, x + Math.sin(q) * i + k, y + Math.cos(q) * i, c.map((z) => Math.min(255, z * (0.55 + 0.6 * p))), 255); } };
      // a spray of broad leaves
      for (let i = 0; i < 150; i++) { const a = r() * TAU, q = Math.sqrt(1 - i / 150) * 92, g = 0.75 + r() * 0.5; leaf(0, 0, 128 + Math.cos(a) * q, 128 + Math.sin(a) * q, a + (r() - 0.5) * 1.8, 24 + r() * 12, 8 + r() * 4, [92 * g, 128 * g, 48 * g]); }
      // a fir branch, stem at the left
      for (let i = 0; i < 250; i++) put(1, 0, 4 + i, 128 + (i & 1), [92, 70, 48], 255); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x0 = 18 + i * 25, L = 108 * (1 - i / 10.5) + 14; for (let j = 0; j < L; j += 2.1) { const x = x0 + j * 0.62, y = 128 + s * j * 0.80, g = 0.7 + r() * 0.5; for (const k of [-1, 1]) leaf(1, 0, x, y, Math.atan2(s * 0.8, 0.62) + k * 0.75, 17, 1.7, [56 * g, 96 * g, 56 * g]); } } for (let i = 0; i < 235; i += 2) { const g = 0.7 + r() * 0.5; for (const k of [-1, 1]) leaf(1, 0, 8 + i, 128, k * 0.8, 17, 1.7, [56 * g, 96 * g, 56 * g]); }
      // a tuft of grass, foot at the bottom
      for (let i = 0; i < 74; i++) { const x = 128 + (r() - 0.5) * 150, g = 0.75 + r() * 0.5; blade(0, 1, x, 3, (x - 128) / 330 + (r() - 0.5) * 0.35, 90 + r() * 140, 2.6 + r() * 1.4, [118 * g, 132 * g, 58 * g], (r() - 0.5) * 1.1); }
      // low herbs, some in flower
      for (let i = 0; i < 26; i++) { const x = 128 + (r() - 0.5) * 170, a = (x - 128) / 200, l = 50 + r() * 90; blade(1, 1, x, 3, a, l, 1.6, [96, 118, 56], 0); for (let k = 0; k < 7; k++) { const q = l * (0.25 + 0.1 * k); leaf(1, 1, x + Math.sin(a) * q, 3 + Math.cos(a) * q, 1.57 - a + (k & 1 ? 0.9 : -0.9), 24, 6, [84, 124, 50].map((z) => z * (0.8 + r() * 0.4))); } if (i % 3 === 0) for (let k = 0; k < 6; k++) leaf(1, 1, x + Math.sin(a) * l, 3 + Math.cos(a) * l, k * TAU / 6, 11, 5, i % 2 ? [236, 226, 196] : [222, 178, 78]); }
      // color runs out past the edges, so far leaves do not turn dark
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; if (d[i + 3]) continue; const q = y < H ? (x < H ? [88, 122, 46] : [52, 88, 52]) : [104, 122, 54]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
      return this.make(d, N, N, { wrap: THREE.ClampToEdgeWrapping });
    },
    // a soft round dot
    dot() {
      const N = 64, d = new Uint8Array(N * N * 4);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - 31.5, y - 31.5) / 31.5, v = Math.pow(Math.max(0, 1 - r), 2) * 255, i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = v; }
      return this.make(d, N, N, { wrap: THREE.ClampToEdgeWrapping });
    },
  },
};
