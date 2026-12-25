// Ground, wind and things to hit.
const smooth = t => t * t * (3 - 2 * t), clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export class World {
  /** spec: { land: [[x,z],...], water, wind: {u, gust, scale, shear}, lift: [{x,w,v}], things: [{t,x,h,w,...}], rough: [[x0,x1,mu]], strips: [[x0,x1]] } */
  constructor(spec, seed = 1) {
    this.spec = spec; this.L = spec.land; this.water = spec.water; this.things = spec.things || []; this.strips = spec.strips || []; this.seed = seed;
    let s = seed * 7919 + 13; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    this.ph = Array.from({ length: 14 }, () => R() * 6.283); this.bump = spec.bump ?? 0;
  }
  ground(x) {
    const L = this.L; let i = 0; if (x <= L[0][0]) return L[0][1]; if (x >= L[L.length - 1][0]) return L[L.length - 1][1];
    let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m][0] <= x) a = m; else b = m; } i = a;
    const p = L[i], q = L[i + 1], t = (x - p[0]) / (q[0] - p[0]); let z = p[1] + (q[1] - p[1]) * smooth(t);
    if (this.bump) { const d = Math.min(1, Math.abs(q[1] - p[1]) / 25) * smooth(clamp(Math.min(t, 1 - t) * 4, 0, 1)); z += d * this.bump * (Math.sin(x * .061 + this.ph[0]) + .5 * Math.sin(x * .157 + this.ph[1]) + .25 * Math.sin(x * .39 + this.ph[2])); }
    return z;
  }
  rough(x) { for (const [a, b, m] of this.spec.rough || []) if (x > a && x < b) return m; return .025; }
  onStrip(x) { return this.strips.some(([a, b]) => x >= a && x <= b); }
  wind(x, z, t) {
    const w = this.spec.wind || {}, h = Math.max(0, z - this.ground(x)), o = [0, 0]; const sh = w.shear ? clamp(h / w.shear, .15, 1) : 1;
    o[0] = (w.u || 0) * sh;
    if (w.gust) {
      const s = w.scale || 90, X = (x - (w.u || 0) * t) / s, q = this.ph; let g = w.gust * clamp(h / 12, .1, 1);
      if (w.from !== undefined) g *= smooth(clamp((x - w.from) / 120, 0, 1)) * (w.to ? smooth(clamp((w.to - x) / 120, 0, 1)) : 1);
      o[0] += g * .7 * (Math.sin(X * 1.1 + q[3]) + .6 * Math.sin(X * 2.7 + q[4] + t * .3) + .35 * Math.sin(X * 6.1 + q[5]));
      o[1] += g * .55 * (Math.sin(X * 1.6 + q[6] + t * .2) + .7 * Math.sin(X * 3.9 + q[7]) + .4 * Math.sin(X * 8.3 + q[8]));
    }
    for (const l of this.spec.lift || []) { const d = Math.abs(x - l.x) / l.w; if (d < 1) o[1] += l.v * (1 - d * d) * clamp(h / 15, 0, 1) * (l.top ? clamp((l.top - z) / 40, 0, 1) : 1); }
    return o;
  }
  hit(x, z, k) {
    const r = (k.length || 3) * .3;
    for (const o of this.things) {
      const g = this.ground(o.x); const w = (o.w || 2) / 2;
      if (o.t === 'cable') { if (Math.abs(x - o.x) < r && Math.abs(z - (g + o.h)) < r * .6 + .3) return 'It flew into the cable.'; continue; }
      if (o.t === 'roof') { if (Math.abs(x - o.x) < w && z > o.z - r * .4) return 'It hit the rock above.'; continue; }
      if (o.solid === false) continue;
      if (Math.abs(x - o.x) < w + r * .5 && z - k.gear * .6 < g + o.h) return { tree: 'It hit the trees.', mast: 'It hit the mast.', stack: 'It hit the chimney.', ship: 'It hit the ship.', mug: 'It hit the mug.', book: 'It hit the books.', rock: 'It hit the rock.', shed: 'It hit the shed.', lamp: 'It hit the lamp.' }[o.t] || 'It hit something.';
    }
    return null;
  }
}
