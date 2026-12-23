'use strict';

// Two more works that hang on a ring: receivers and forges. They extend MercWorks
// and use the same parts and materials as the rest of works.js.

Object.assign(MercWorks.prototype, {
  // a point beside the ring: x along it, y outward, z across
  beside(s) { return (x, y, z) => { const R = s.r + y; return [0, 1, 2].map(k => s.d[k] * R + s.t[k] * x + s.ax[k] * z); }; },

  // a mast with bowls that look away from Mercury, a bright receiver over each
  make_receiver(P, w, built, lv, det, sim) {
    const s = this.spot(w, sim); if (!s) return;
    const at = this.beside(s), { t, d, ax } = s, y0 = s.T, bowls = lv > 2 ? 4 : 2, size = 3.1 + lv * 0.55, top = 4.2 + lv * 0.7;
    P.box(at(0, y0 + 0.6, 0), t, d, 5, 1.2, s.W * 2.2, MW.HULL); P.box(at(0, y0 + 0.7, 0), t, d, 4.4, 0.14, s.W * 2.25, MW.COOL, 1, 2);
    this.truss(P, at(0, y0, 0), at(0, y0 + top, 0), 1.2, 1.2, 5, 0.16, MW.PALE);
    P.bar(at(0, y0 + top - 0.4, -size * 1.5), at(0, y0 + top - 0.4, size * 1.5), 0.45, MW.HULL);
    if (bowls > 2) P.bar(at(-size * 1.4, y0 + top - 0.4, 0), at(size * 1.4, y0 + top - 0.4, 0), 0.45, MW.HULL);
    const O = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (let b = 0; b < bowls; b++) {
      const x0 = O[b][0] * size * 1.45, z0 = O[b][1] * size * 1.55, y = y0 + top;
      if ((b + 0.4) / bowls > built) { this.scaffold(P, V3.norm(at(x0, y, z0)), s.r + y - 1, 2, 1.6); continue; }
      P.drum(at(x0, y - 0.3, z0), d, 0.7, 1.1, MW.HULL);
      // the bowl: rings of petals that rise toward the rim
      for (let k = 0; k < 3; k++) {
        const n = 10 + k * 5, r = size * (0.24 + k * 0.32), tilt = 0.18 + k * 0.26, wide = r * 6.2832 / n * 1.04;
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.2832, c = Math.cos(a), q = Math.sin(a), out = V3.norm(V3.mad(V3.mad(t, c, ax, q), Math.cos(tilt), d, Math.sin(tilt))), side = V3.mad(t, -q, ax, c);
          P.box(at(x0 + r * c, y + size * (0.03 + 0.11 * k * k), z0 + r * q), out, V3.cross(side, out), size * 0.34, 0.07, wide, k === 2 ? MW.GOLD : MW.PALE, k === 2 ? 0 : 6);
        }
      }
      for (let i = 0; i < 3; i++) { const a = i * 2.0944; P.bar(at(x0 + size * 0.86 * Math.cos(a), y + size * 0.42, z0 + size * 0.86 * Math.sin(a)), at(x0, y + size * 0.95, z0), 0.1, MW.HULL); }
      P.dome(at(x0, y + size * 0.93, z0), d, 0.42, 0.42, MW.WARM, 5, 7); P.drum(at(x0, y + 0.12, z0), d, 0.5, 0.3, MW.COOL, 1, 4);
    }
  },

  // furnaces on both sides of the ring, white hot inside, with a cooling crown above
  make_forge(P, w, built, lv, det, sim) {
    const s = this.spot(w, sim); if (!s) return;
    const at = this.beside(s), { t, d, ax } = s, n = 1 + lv, step = 3.4, x0 = -(n - 1) / 2 * step;
    P.box(at(0, 0, 0), t, d, n * step + 1.6, s.T * 2 + 1.4, s.W * 2 + 1.2, MW.HULL);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      if ((i + 0.4) / n > built) { for (const q of [-1, 1]) this.scaffold(P, V3.norm(at(x, 0, q * (s.W + 3))), s.r - 1, 2, 1.6); continue; }
      for (const q of [-1, 1]) {
        const z = q * (s.W + 3.1);
        P.drum(at(x, 0, z), ax, 1.35, 4.2, MW.DARK); for (const o of [-1.7, -0.6, 0.6, 1.7]) P.drum(at(x, 0, z + o), ax, 1.48, 0.26, MW.PALE);
        P.drum(at(x, 0, z + q * 2.15), ax, 1.05, 0.12, MW.HOT, 1, 7);
        P.box(at(x, -1.42, z), ax, d, 3.4, 0.08, 0.5, [1, 0.5, 0.16], 1, 5);
        P.bar(at(x, 1.2, z), at(x, 3.2, q * (s.W + 0.6)), 0.32, MW.RUST);
      }
      P.box(at(x, s.T + 2.6, 0), t, d, 0.3, 3.2, s.W * 2 + 2.6, MW.DARK, 3, 1.5); P.box(at(x, s.T + 4.3, 0), t, d, 0.5, 0.22, s.W * 2 + 3, MW.HULL);
    }
    P.dome(at(0, s.T + 4.6, 0), d, 0.32, 0.32, MW.WARM, 5, 5);
  },
});
