'use strict';

const U = {
  clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
  lerp(a, b, t) { return a + (b - a) * t; },
  dist(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); },
  smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); },
  segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return U.dist(px, py, ax + dx * t, ay + dy * t);
  },
  // seeded random generator; state can be saved and restored
  rng(seed) {
    const f = function () {
      f.s |= 0; f.s = f.s + 0x6D2B79F5 | 0;
      let t = Math.imul(f.s ^ f.s >>> 15, 1 | f.s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    f.s = seed >>> 0;
    return f;
  },
  hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  },
  // cheap integer lattice hash in 0..1
  hash2(x, y, seed) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177) | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  },
  noise(x, y, seed) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = U.smooth(x - x0), fy = U.smooth(y - y0);
    const a = U.hash2(x0, y0, seed), b = U.hash2(x0 + 1, y0, seed);
    const c = U.hash2(x0, y0 + 1, seed), d = U.hash2(x0 + 1, y0 + 1, seed);
    return U.lerp(U.lerp(a, b, fx), U.lerp(c, d, fx), fy);
  },
  fbm(x, y, seed, oct) {
    let v = 0, a = 0.5, n = 0;
    for (let i = 0; i < oct; i++) { v += a * U.noise(x, y, seed + i * 17); n += a; x *= 2; y *= 2; a *= 0.5; }
    return v / n;
  },
  // the same smooth noise over a whole grid, much faster than point by point
  noiseField(w, h, scale, seed, oct) {
    const out = new Float32Array(w * h), imul = Math.imul, floor = Math.floor;
    let amp = 0.5, tot = 0, f = 1 / scale;
    for (let o = 0; o < oct; o++, amp *= 0.5, f *= 2) {
      tot += amp;
      const lw = floor(w * f) + 2, lh = floor(h * f) + 2, L = new Float32Array(lw * lh), sd = imul(seed + o * 17, 1274126177);
      for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
        let q = imul(x, 374761393) + imul(y, 668265263) + sd | 0;
        q = imul(q ^ q >>> 13, 1274126177);
        L[y * lw + x] = ((q ^ q >>> 16) >>> 0) / 4294967296;
      }
      for (let y = 0; y < h; y++) {
        const gy = y * f, y0 = floor(gy);
        let fy = gy - y0; fy = fy * fy * (3 - 2 * fy);
        const r0 = y0 * lw, r1 = r0 + lw;
        for (let x = 0; x < w; x++) {
          const gx = x * f, x0 = floor(gx);
          let fx = gx - x0; fx = fx * fx * (3 - 2 * fx);
          const a = L[r0 + x0] + (L[r0 + x0 + 1] - L[r0 + x0]) * fx, b = L[r1 + x0] + (L[r1 + x0 + 1] - L[r1 + x0]) * fx;
          out[y * w + x] += amp * (a + (b - a) * fy);
        }
      }
    }
    for (let i = 0; i < out.length; i++) out[i] /= tot;
    return out;
  },
  // smooth noise in space, about -0.7 to 0.7: P.at(x, y, z), P.fbm(x, y, z, octaves)
  perlin(seed) {
    const r = U.rng(seed ^ 0x5bd1e995), P = new Uint8Array(512), floor = Math.floor;
    for (let i = 0; i < 256; i++) P[i] = i;
    for (let i = 255; i > 0; i--) { const j = floor(r() * (i + 1)), t = P[i]; P[i] = P[j]; P[j] = t; }
    for (let i = 0; i < 256; i++) P[256 + i] = P[i];
    const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
    const at = (x, y, z) => {
      const x0 = floor(x), y0 = floor(y), z0 = floor(z), X = x0 & 255, Y = y0 & 255, Z = z0 & 255;
      x -= x0; y -= y0; z -= z0;
      const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
      const A = P[X] + Y, B = P[X + 1] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, BA = P[B] + Z, BB = P[B + 1] + Z;
      const a = grad(P[AA], x, y, z), b = grad(P[BA], x - 1, y, z), c = grad(P[AB], x, y - 1, z), d = grad(P[BB], x - 1, y - 1, z);
      const e = grad(P[AA + 1], x, y, z - 1), f = grad(P[BA + 1], x - 1, y, z - 1), g = grad(P[AB + 1], x, y - 1, z - 1), h = grad(P[BB + 1], x - 1, y - 1, z - 1);
      const p = a + (b - a) * u, q = c + (d - c) * u, s = e + (f - e) * u, t = g + (h - g) * u, m = p + (q - p) * v;
      return m + (s + (t - s) * v - m) * w;
    };
    const fbm = (x, y, z, n) => { let o = 0, k = 1, t = 0; for (let i = 0; i < n; i++) { o += k * at(x, y, z); t += k; k *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 5.3; z = z * 2.03 + 9.7; } return o / t; };
    return { at, fbm };
  },
  rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  },
  mix(h1, h2, t) {
    const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
    const c = (s) => Math.round(U.lerp((a >> s) & 255, (b >> s) & 255, t));
    return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
  },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },

  // ---------------- number formatting ----------------
  // counts of goods: 940, 1.2k, 35k, 4.1M
  num(n) {
    if (!isFinite(n)) return '0';
    const a = Math.abs(n);
    if (a < 999.5) return String(a < 10 && a % 1 > 0.05 && a % 1 < 0.95 ? n.toFixed(1) : Math.round(n));
    const u = ['k', 'M', 'B', 'T', 'Q'];
    let i = -1, v = n;
    while (Math.abs(v) >= 999.5 && i < u.length - 1) { v /= 1000; i++; }
    if (Math.abs(v) >= 999.5) return n.toExponential(1);
    return (Math.abs(v) < 10 ? v.toFixed(1) : Math.round(v)) + u[i];
  },
  // SI prefixes from a base unit: U.si(2.5e6, 'W') -> 2.5 MW
  si(v, unit) {
    if (!v || !isFinite(v)) return '0 ' + unit;
    const P = [[1e30, 'Q'], [1e27, 'R'], [1e24, 'Y'], [1e21, 'Z'], [1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, '']];
    const a = Math.abs(v);
    for (const [k, s] of P) if (a >= k * 0.9995) { const q = v / k; return (Math.abs(q) < 9.95 ? q.toFixed(1) : Math.round(q)) + ' ' + s + unit; }
    return v.toFixed(2) + ' ' + unit;
  },
  // goods per minute from goods per second
  perMin(r) { return U.num(r * 60) + '/min'; },
  pct(v) { return Math.round(v * 100) + '%'; },
  // distances from millimeters to parsecs
  dist_m(m) {
    const a = Math.abs(m);
    if (a < 1e-3) return '0 m';
    if (a < 1) return (m * 1000).toFixed(0) + ' mm';
    if (a < 1000) return m.toFixed(a < 10 ? 2 : 0) + ' m';
    if (a < 1e9) return Math.round(m / 1000).toLocaleString('en-US') + ' km';
    if (a < 0.1 * PHYS.AU) return (m / 1e9).toFixed(1) + ' million km';
    if (a < 0.1 * PHYS.LY) { const q = m / PHYS.AU; return (q < 100 ? q.toFixed(1) : Math.round(q).toLocaleString('en-US')) + ' AU'; }
    if (a < 0.1 * PHYS.PC) return (m / PHYS.LY).toFixed(2) + ' light-years';
    return (m / PHYS.PC).toFixed(2) + ' pc';
  },
  sci(v, digits) {
    if (!v) return '0';
    const e = Math.floor(Math.log10(Math.abs(v)));
    const s = String(e).replace(/[-0-9]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻');
    return (v / Math.pow(10, e)).toFixed(digits === undefined ? 1 : digits) + '×10' + s;
  },
  list(o) { return Object.keys(o).map(k => `${U.num(o[k])} ${ITEMS[k].name.toLowerCase()}`).join(', '); },
};

// SI constants, from docs/physics.md
const PHYS = {
  C: 2.998e8, G: 6.674e-11, MSUN: 1.989e30, RSUN: 6.957e8, LSUN: 3.828e26,
  YEAR: 3.156e7, PC: 3.086e16, LY: 9.461e15, AU: 1.496e11,
  LIFT: 1.91e11,        // J to lift 1 kg off the Sun
  HE_ENERGY: 8.65e13,   // J per kg, helium to oxygen
};
