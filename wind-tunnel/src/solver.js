// The flight-scale numbers: a vortex panel method for the outer air, an integral boundary layer
// on each side, and an engineering model for stall and for blunt bodies.
//
// Shapes are [[x,y],...] from the trailing edge, over the top to the nose, and back below. Chord 1.
// What each part is worth, and how it compares with tests, is in NOTES.md.
import { curve } from './shapes.js';
export const T = { H: 2.89, tail: .113, E: .0432, G: 1.268, x0: .454, P: 1.434, q: .427, f0: .86, f1: .96, c0: 4.5, c1: 4.68 }; // boundary layer constants, set against wing section tests
const PI = Math.PI, rad = PI / 180, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Resample a closed outline to n+1 nodes, close together at the nose and the tail. */
export function resample(pts, n = 140) {
  let L = 0; const s = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); s.push(L); }
  // nose: the smallest x, or the middle of a flat nose
  let k = 0; pts.forEach((p, i) => { if (p[0] < pts[k][0] - 6e-4) k = i; }); { let j = k; while (j + 1 < pts.length && pts[j + 1][0] < pts[k][0] + 6e-4) j++; const ym = (pts[k][1] + pts[j][1]) / 2; let b = 9; for (let i = k, e = j; i <= e; i++) if (Math.abs(pts[i][1] - ym) < b) { b = Math.abs(pts[i][1] - ym); k = i; } }
  const bend = curve(pts), at = t => { let lo = 0, hi = s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= t) lo = m; else hi = m; } return bend(lo % pts.length, (t - s[lo]) / (s[hi] - s[lo] || 1)); };
  const out = [], h = n / 2, sN = s[k];
  const sp = u => 0.88 * (1 - Math.cos(PI * u)) / 2 + 0.12 * u; // slightly softened cosine
  for (let i = 0; i <= h; i++) out.push(at(sN * sp(i / h)));
  for (let i = 1; i <= h; i++) out.push(at(sN + (L - sN) * sp(i / h) * (i === h ? 1 - 1e-12 : 1)));
  out[n] = [pts[0][0], pts[0][1]];
  return out;
}

/** Start the loop at the middle of the tail and put a point at the middle of the nose. Loops run counterclockwise. */
export function orient(pts) {
  let A = 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; A += a[0] * b[1] - b[0] * a[1]; });
  let q = A < 0 ? pts.slice().reverse() : pts.slice();
  const face = (q, tail) => {
    let e = 0; q.forEach((p, i) => { if (tail ? p[0] > q[e][0] : p[0] < q[e][0]) e = i; });
    const X = q[e][0], near = i => Math.abs(q[(i + q.length) % q.length][0] - X) < 6e-4; let i = e, j = e, g = 0;
    while (near(i - 1) && g++ < q.length) i--; g = 0; while (near(j + 1) && g++ < q.length) j++;
    if (i === j) return [q, e];
    // the middle of the flat face, by height
    const at = k => q[(k + q.length) % q.length], ym = (at(i)[1] + at(j)[1]) / 2; let k = i; while (k < j && (at(k)[1] - ym) * (at(k + 1)[1] - ym) > 0) k++;
    const a = at(k), b = at(k + 1), t = clamp((ym - a[1]) / (b[1] - a[1] || 1), 0, 1), v = [lerp(a[0], b[0], t), ym];
    if (t < .02) return [q, (k + q.length) % q.length]; if (t > .98) return [q, (k + 1 + q.length) % q.length];
    const m = (k + q.length) % q.length, o = q.slice(); o.splice(m + 1, 0, v); return [o, m + 1];
  };
  [q] = face(q, false); const [r, k] = face(q, true); return [...r.slice(k), ...r.slice(0, k)];
}

/** Close a blunt tail with a short wedge, the way the dead air behind it does. Returns nodes and the base height. */
function closeTail(pts) {
  // the tail region: how thick is the body at 98 % of the chord?
  let up = -1e9, lo = 1e9; const X = 0.985;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[0] - X) * (b[0] - X) <= 0 && a[0] !== b[0]) { const y = a[1] + (X - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); up = Math.max(up, y); lo = Math.min(lo, y); } }
  return Math.max(0, up - lo);
}

export class Section {
  constructor(shape, n = 140) {
    shape = orient(shape);
    this.shape = shape; this.base = closeTail(shape);
    const p = this.p = resample(shape, n); this.N = p.length;
    this.geometry(); this.findCorners(); this.solvePanels(); this.cache = new Map();
  }
  /** turn of the outline at each node, over a short window (rad, convex is positive) */
  findCorners() {
    const p = this.p, N = this.N, k = this.corner = new Float64Array(N);
    const walk = (i, d) => { let L = 0, j = i; while (L < .012) { const q = j + d; if (q < 0 || q >= N) break; L += Math.hypot(p[q][0] - p[j][0], p[q][1] - p[j][1]); j = q; } return p[j]; };
    for (let i = 2; i < N - 2; i++) { const a = walk(i, -1), b = walk(i, 1), c = p[i], x1 = c[0] - a[0], y1 = c[1] - a[1], x2 = b[0] - c[0], y2 = b[1] - c[1]; k[i] = Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2); }
    for (let i = 2; i < N - 2; i++) if (k[i] < Math.max(k[i - 1], k[i + 1])) k[i] = Math.min(k[i], .7);
  }
  geometry() {
    const p = this.shape; let A = 0, up = -1e9, lo = 1e9, cx = 0, cy = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; A += c / 2; cx += (a[0] + b[0]) * c / 6; cy += (a[1] + b[1]) * c / 6; up = Math.max(up, a[1]); lo = Math.min(lo, a[1]); }
    this.area = Math.abs(A); this.centroid = [cx / A, cy / A]; this.height = up - lo;
    let t = 0, tx = 0; for (let x = .02; x < .99; x += .02) { const [u, l] = this.span(x); if (u - l > t) { t = u - l; tx = x; } } this.thick = t; this.thickX = tx;
    let cam = 0, camX = 0; for (let x = .05; x < .96; x += .025) { const [u, l] = this.span(x); if (Math.abs((u + l) / 2) > Math.abs(cam)) { cam = (u + l) / 2; camX = x; } } this.camber = cam; this.camberX = camX;
  }
  /** top and bottom of the shape at x */
  span(x) { let u = -1e9, l = 1e9; const p = this.shape; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const y = a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); if (y > u) u = y; if (y < l) l = y; } } return u < l ? [0, 0] : [u, l]; }

  solvePanels() {
    const p = this.p, N = p.length, A = []; const m = N + 1;
    const xt = (p[0][0] + p[N - 1][0]) / 2;
    for (let i = 0; i < m; i++) A.push(new Float64Array(m + 2));
    for (let i = 0; i < N; i++) {
      const [x, y] = p[i];
      for (let j = 0; j < N - 1; j++) {
        const a = p[j], b = p[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], ds = Math.hypot(dx, dy) || 1e-9, sx = dx / ds, sy = dy / ds;
        const rx = x - a[0], ry = y - a[1], x1 = sx * rx + sy * ry, x2 = x1 - ds, yy = sx * ry - sy * rx;
        const r1 = x1 * x1 + yy * yy, r2 = x2 * x2 + yy * yy;
        const own1 = i === j || r1 < 1e-18, own2 = i === j + 1 || r2 < 1e-18;
        const sg = yy >= 0 ? 1 : -1; // same branch for both angles
        const g1 = own1 ? 0 : Math.log(r1), g2 = own2 ? 0 : Math.log(r2);
        const t1 = own1 ? 0 : Math.atan2(sg * x1, sg * yy), t2 = own2 ? 0 : Math.atan2(sg * x2, sg * yy);
        const ps = .5 * x1 * g1 - .5 * x2 * g2 + x2 - x1 + yy * (t1 - t2);
        const pd = ((x1 + x2) * ps + .5 * (r2 * g2 - r1 * g1 + x1 * x1 - x2 * x2)) / (x1 - x2);
        A[i][j] += (ps - pd) / (4 * PI); A[i][j + 1] += (ps + pd) / (4 * PI);
      }
      A[i][N] = -1; A[i][m] = -y; A[i][m + 1] = x;
    }
    // sharp tail: the last node repeats the first, so ask for a smooth mean speed there instead
    const gap = Math.hypot(p[0][0] - p[N - 1][0], p[0][1] - p[N - 1][1]);
    if (gap < 1e-6) { const r = A[N - 1]; r.fill(0); r[0] = 1; r[1] = -2; r[2] = 1; r[N - 1] = -1; r[N - 2] = 2; r[N - 3] = -1; }
    const kr = A[N]; kr.fill(0); kr[0] = 1; kr[N - 1] = 1;
    // elimination with row swaps
    for (let c = 0; c < m; c++) {
      let q = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[q][c])) q = r;
      [A[c], A[q]] = [A[q], A[c]]; const pr = A[c], d = 1 / (pr[c] || 1e-12);
      for (let r = c + 1; r < m; r++) { const f = A[r][c] * d; if (f) { const row = A[r]; for (let k = c; k < m + 2; k++) row[k] -= f * pr[k]; } }
    }
    const S = [new Float64Array(m), new Float64Array(m)];
    for (let c = m - 1; c >= 0; c--) for (let e = 0; e < 2; e++) { let v = A[c][m + e]; for (let k = c + 1; k < m; k++) v -= A[c][k] * S[e][k]; S[e][c] = v / A[c][c]; }
    this.g0 = S[0]; this.g90 = S[1]; this.xt = xt;
    this.a0 = null;
  }
  /** surface speed at each node: positive runs from the tail over the top towards the nose */
  speed(al) { const c = Math.cos(al), s = Math.sin(al), g = new Float64Array(this.N); for (let i = 0; i < this.N; i++) g[i] = c * this.g0[i] + s * this.g90[i]; return g; }
  /** lift and quarter-chord moment without friction */
  ideal(al) {
    const g = this.speed(al), p = this.p, c = Math.cos(al), s = Math.sin(al); let cl = 0, cm = 0;
    for (let i = 0; i < this.N - 1; i++) {
      const cp = 1 - (g[i] * g[i] + g[i + 1] * g[i + 1]) / 2, dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      cl += cp * (dx * c + dy * s); // the loop runs counterclockwise
      const mx = (p[i][0] + p[i + 1][0]) / 2 - .25, my = (p[i][1] + p[i + 1][1]) / 2; cm += -cp * (dx * mx + dy * my);
    }
    return { cl: -cl * -1, cm };
  }
  /** March the boundary layer on both sides. Returns separation, transition, wake thickness. */
  layers(al, re) {
    const g = this.speed(al), N = this.N, p = this.p;
    // stagnation: sign change of g closest to the nose
    let st = -1, best = 9; for (let i = 1; i < N - 1; i++) if (g[i] * g[i + 1] <= 0 && g[i] !== g[i + 1]) { const d = Math.abs(i - N / 2) / N; if (d < best) { best = d; st = i; } }
    if (st < 0) st = N >> 1;
    const f = g[st] / (g[st] - g[st + 1] || 1e-9);
    const sp = [lerp(p[st][0], p[st + 1][0], f), lerp(p[st][1], p[st + 1][1], f)];
    const spanAt = x => { const [u, l] = this.span(clamp(x + .004, .004, .996)); return u - l; };
    const side = dir => {
      const s = [0], u = [0], id = [-1]; let q = sp, S = 0;
      for (let i = dir < 0 ? st : st + 1; i >= 0 && i < N; i += dir) { const d = Math.hypot(p[i][0] - q[0], p[i][1] - q[1]); S += d; if (d < 1e-7 && id.length > 1) continue; s.push(S); u.push(Math.abs(g[i])); id.push(i); q = p[i]; }
      return march(s, u, id, p, re, this.corner, spanAt);
    };
    const up = side(-1), lo = side(1); // node 0 is the tail, so the top runs down in index
    return { up, lo, stag: sp, g };
  }

  /** Everything at one angle (rad) and Reynolds number. */
  at(al, re) {
    const key = Math.round(al * 1e4) + '|' + Math.round(Math.log10(re) * 40); const hit = this.cache.get(key); if (hit) return hit;
    const r = this.compute(wrap(al), re); this.cache.set(key, r); if (this.cache.size > 4000) this.cache.clear(); return r;
  }
  zero() { if (this.a0 === null) { let a = -20 * rad, b = 20 * rad, fa = this.ideal(a).cl; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, f = this.ideal(m).cl; if ((f > 0) === (fa > 0)) a = m; else b = m; } this.a0 = (a + b) / 2; } return this.a0; }
  /** flat facts for the fully separated model */
  bluff(re) {
    const k = 'b' + Math.round(Math.log10(re) * 10); if (this.cache.has(k)) return this.cache.get(k);
    const c0 = bluffDrag(this.shape, 0, re), c180 = bluffDrag(this.shape, PI, re), c90 = bluffDrag(this.shape, PI / 2, re), c270 = bluffDrag(this.shape, -PI / 2, re);
    const r = { c0, c180, c90, c270 }; this.cache.set(k, r); return r;
  }
  separated(al, re, ca0) {
    const b = this.bluff(re), s = Math.sin(al), c = Math.cos(al), as = Math.abs(s);
    const c90 = s >= 0 ? b.c90 : b.c270;
    const cn = Math.sign(s) * c90 / 1.98 / (0.222 + 0.283 / Math.max(as, 1e-6));
    const ca = c >= 0 ? (ca0 ?? b.c0) * c : b.c180 * c;
    const a = Math.min(Math.abs(al), PI - Math.abs(al)), xcp = .25 - .175 * (1 - 2 * a / PI), back = Math.abs(al) > PI / 2;
    return { cl: cn * c - ca * s, cd: cn * s + ca * c, cm: -cn * (back ? .5 - xcp : xcp), cn };
  }
  compute(al, re) {
    const far = Math.abs(al) > 32 * rad;
    const id = this.ideal(al);
    if (far) { const b = this.bluff(re), S = this.separated(al, re, b.c0); return { ...S, w: 0, fu: 0, fl: 0, sepU: 0, sepL: 0, tr: [0, 0], ideal: id.cl, stalled: true, cdf: 0 }; }
    // Find the angle whose ideal lift equals the real lift. Its pressures drive the boundary layer.
    const cl0 = this.zero(), sgn = al >= cl0 ? 1 : -1;
    const eval1 = ae => { const L = this.layers(ae, re); return { L, ...this.weight(L, al, re, sgn) }; };
    let lo = cl0, hi = al, r = eval1(al), ae = al;
    const ideal = id.cl;
    if (r.w < .985) for (let i = 0; i < 9; i++) { ae = (lo + hi) / 2; r = eval1(ae); if (Math.abs(this.ideal(ae).cl) > r.w * Math.abs(ideal) + (1 - r.w) * .5 * Math.abs(ideal)) hi = ae; else lo = ae; }
    const { L, w } = r;
    const visc = clamp(.996 - 2 * (L.up.dstar + L.lo.dstar), .7, 1), wide = r.wide;
    const cdf = L.up.cd + L.lo.cd;
    const b = this.bluff(re), ca = lerp(Math.min(b.c0, cdf + this.base * .25), b.c0, wide);
    const S = this.separated(al, re, ca);
    const parts = { S, att: null }; const att = parts.att = { cl: ideal * visc, cd: cdf + this.base * .13, cm: id.cm * visc };
    const cl = lerp(S.cl, att.cl, w), cd = Math.max(.003, lerp(S.cd, att.cd, w)), cm = lerp(S.cm, att.cm, w);
    return { cl, cd, cm, w, parts, fu: L.up.sep, fl: L.lo.sep, sepU: L.up.sepX, sepL: L.lo.sepX, sepIU: L.up.sepI, sepIL: L.lo.sepI, tr: [L.up.trX, L.lo.trX], bubble: [L.up.bubble, L.lo.bubble], ideal, stalled: w < .72, cdf, wide, ae };
  }
  /** share of the attached flow, 1 = all attached */
  weight(L, al, re, sgn) {
    const main = sgn > 0 ? L.up : L.lo, other = sgn > 0 ? L.lo : L.up;
    let f = clamp(main.sep, 0, 1);
    // nose stall: the suction peak is more than the air at the nose can climb out of
    const crit = leadCrit(re); f *= 1 - smooth(crit * .97, crit * 1.13, main.peak);
    // both sides let go far ahead of the tail: there is no tail edge left to set the lift
    const xb = Math.max(L.up.sepX, L.lo.sepX), [u, l] = this.span(clamp(xb, .02, .98)), h = xb < .97 ? u - l : 0;
    const wide = smooth(.04, .3, h);
    let w = f ** T.P * lerp(T.q, 1, smooth(T.f0, T.f1, f));
    // slow, small-scale air: the layer lets go while still smooth. Thin plates keep part of their lift from the trapped bubble.
    // Set against full viscous runs of the live air at Re 6,000.
    const slow = Math.max(main.burst, 1 - smooth(Math.log10(9e3), Math.log10(3e4), Math.log10(re)));
    if (slow > 0) w = lerp(w, .5 * Math.exp(-((this.thick / .12) ** 2)), slow);
    w *= 1 - smooth(lerp(19, 13, main.burst), lerp(30, 24, main.burst), Math.abs(al - this.zero()) / rad);
    return { w: w * (1 - wide), f, wide };
  }
  /** How freely the air slides along each part of the outline in the live view: 1 before it lets go, 0 after. */
  slip(al, re) {
    const r = this.at(al, re), n = this.N, o = new Float32Array(n);
    const nose = n >> 1, far = r.sepIU === undefined;
    for (let i = 0; i < n; i++) { const x = this.p[i][0], up = i < nose; const lim = up ? r.fu : r.fl; o[i] = far ? .3 : 1 - smooth(lim - .06, lim + .04, x); }
    return o;
  }
  polar(re, a0 = -16, a1 = 24, da = 1) { const o = []; for (let a = a0; a <= a1 + 1e-9; a += da) o.push({ a, ...this.at(a * rad, re) }); return o; }
}
const wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
const leadCrit = re => clamp(T.c0 + T.c1 * (Math.log10(re) - 5), 2, 16.5);

// ---- boundary layer -------------------------------------------------------------------------
const Hlam = l => l > 0 ? 2.61 - 3.75 * l + 5.24 * l * l : 2.088 + .0731 / (l + .14);
const Slam = l => l > 0 ? .22 + 1.57 * l - 1.8 * l * l : .22 + 1.402 * l + .018 * l / (l + .107);
const H1of = H => H <= 1.6 ? 3.3 + .8234 * (Math.max(H, 1.12) - 1.1) ** -1.287 : 3.3 + 1.5501 * (H - .6778) ** -3.064;
const Hof = h1 => h1 <= 3.32 ? 3 : h1 >= 5.3 ? 1.1 + .86 * (h1 - 3.3) ** -.777 : .6778 + 1.1536 * (h1 - 3.3) ** -.326;
function march(s, u0, id, p, re, corners, spanAt) {
  const n = s.length, nu = 1 / re, u = u0.slice(), end = s[n - 1];
  // The ideal flow stops at the tail. Real air does not, so carry the slope on over the last 6 %.
  let k = n - 1; while (k > 3 && s[k] > end - T.tail) k--; { let j = k; while (j > 2 && s[j] > s[k] - T.tail) j--; const sl = clamp((u[k] - u[j]) / (s[k] - s[j] || 1), -1.6, 1); for (let i = k + 1; i < n; i++) u[i] = Math.max(.3, u[k] + sl * (s[i] - s[k])); }
  let peak = 0; const ut = u[n - 1]; for (let i = 1; i < n; i++) peak = Math.max(peak, u0[i] * u0[i] - ut * ut);
  let I = 0, th = 0, H = 2.6, N = 0, i = 1, tr = n - 1, sepI = n - 1, sep = false, bubble = 0, lamSep = false, burst = 0, burstX = 0, corner = -1;
  const x = i => id[i] < 0 ? 0 : p[id[i]][0];
  // a sharp convex corner throws the air off, unless there is room behind it to come back
  for (let i = 2; i < n - 1; i++) if (corners[id[i]] > .75 && s[i] < end - .03) { const h = spanAt(x(i)), room = end - s[i]; if (room < 4.5 * h) { corner = i; break; } }
  // laminar (Thwaites), with the envelope e^N method for transition
  for (; i < n; i++) {
    if (i === corner) { sep = true; sepI = i; break; }
    const du = u[i] - u[i - 1], ds = s[i] - s[i - 1];
    I += (u[i] ** 5 + u[i - 1] ** 5) / 2 * ds + (i === 1 ? -(u[i] ** 5) * ds / 3 : 0);
    const t2 = .45 * nu * I / Math.max(u[i], 1e-3) ** 6; th = Math.sqrt(t2);
    const lam = clamp(t2 / nu * du / ds, -.1, .25);
    if (lam <= -.09) { lamSep = true; break; }
    H = Hlam(lam); const Rt = u[i] * th / nu, h = 1 / (H - 1);
    const lr0 = (1.415 * h - .489) * Math.tanh(20 * h - 12.9) + 3.295 * h + .44;
    if (Math.log10(Rt) > lr0) { const l = (6.54 * H - 14.07) / H / H, m = (.058 * (H - 4) ** 2 / (H - 1) - .068) / l, dn = .01 * Math.sqrt((2.4 * H - 3.7 + 2.5 * Math.tanh(1.5 * H - 4.65)) ** 2 + .25); N += Math.max(0, dn * (m + 1) / 2 * l / th * ds); }
    if (N > 9) break;
  }
  let ds1 = H * th, cd, us = u[Math.min(i, n - 1)];
  if (i >= n) { i = n - 1; tr = n - 1; }
  else if (sep) tr = i;
  else {
    tr = i;
    if (lamSep) { // bubble: how far until the free layer turns turbulent and comes back?
      const len = Math.min(2, 3.2e4 * nu / us) * (1 - clamp(N, 0, 8) / 14), s0 = s[i];
      let j = i; while (j < n - 1 && s[j] < s0 + len) j++;
      bubble = s[j] - s0;
      // a long bubble bursts and the air never comes back
      burst = Math.max(smooth(.3, .5, 1 - u[j] / us) * smooth(.01, .03, len), smooth(end - .1, end + .15, s0 + len)); burstX = i;
      if (burst > .98) { sep = true; sepI = i; }
      else { th *= clamp((us / u[j]) ** 2.6, 1, 3) * (1 + .6 * Math.min(1, len * 8)); i = j; tr = j; }
    }
    if (!sep) {
      // turbulent (Head's entrainment)
      th = Math.max(th, 1.02 * 320 / 2.6 * nu / Math.max(u[i], .1) * .6); H = 1.5; let h1 = H1of(H);
      for (i = i + 1; i < n; i++) {
        const D = s[i] - s[i - 1], K = Math.max(1, Math.ceil(D / (4 * th)) | 0), kk = Math.min(K, 12), h = D / kk; let u1 = u[i - 1]; const du = (u[i] - u[i - 1]) / D;
        for (let q = 0; q < kk; q++) {
          const Rt = Math.max(u1 * th / nu, 20), cf = .246 * 10 ** (-.678 * H) * Rt ** -.268, uth = u1 * th * h1;
          const dth = cf / 2 - th / u1 * du * (H + 2) * (du < 0 ? 1 + (T.G - 1) * smooth(T.x0, T.x0 + .35, s[i]) : 1), E = T.E * Math.max(h1 - 3, .05) ** -.6169;
          th = Math.max(1e-7, th + dth * h); u1 += du * h; h1 = clamp((uth + u1 * E * h) / (u1 * th), 3.05, 12); H = Hof(h1);
        }
        if (H > T.H || i === corner) { sep = true; sepI = i; break; }
      }
      if (!sep) i = n - 1;
    }
  }
  const uT = Math.max(u[Math.min(sepI, n - 1)], .2), sS = s[sepI];
  // Squire and Young at the tail, or at the point where the air lets go
  cd = (tr >= n - 1 || burst > .98 ? 2.45 : 1.85) * th * Math.min(uT, 1.6) ** ((Math.min(H, 2.5) + 5) / 2);
  return { sep: burst > 0 ? lerp(sep ? clamp(x(sepI), 0, 1) : 1, x(burstX), burst) : sep ? clamp(x(sepI), 0, 1) : 1, sepX: burst > 0 ? lerp(sep ? x(sepI) : 1, x(burstX), burst) : sep ? x(sepI) : 1, sepI: sep ? id[sepI] : -1, trX: x(tr), cd, burst, dstar: Math.min(.05, sep ? .03 : H * th), th, H, peak, bubble, s: sS / end };
}

// ---- blunt bodies ---------------------------------------------------------------------------
/**
 * Drag of a body that sheds a wide wake. Turn the shape to the wind, find where each side lets go,
 * scale the ideal speeds so that they meet the wake pressure there, and add the wake suction.
 * The wake pressure comes from tests of cylinders, plates and boxes.
 */
export function bluffDrag(shape, al, re) {
  // wind along +x after turning the shape nose-up by al
  const c = Math.cos(al), s = Math.sin(al), q = shape.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const D = y1 - y0, Lx = x1 - x0, R = re * D;
  // turn the loop so that it starts at the lee side
  // height profile: half width against depth
  const n = 60, w = []; for (let i = 0; i <= n; i++) { const x = x0 + Lx * (i + .02) / (n + .04); let u = -1e9, l = 1e9; for (let k = 0; k < q.length; k++) { const a = q[k], b = q[(k + 1) % q.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const y = a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); u = Math.max(u, y); l = Math.min(l, y); } } w.push(Math.max(0, u - l)); }
  const W = Math.max(...w), im = w.findIndex(v => v >= W * .985), il = n - [...w].reverse().findIndex(v => v >= W * .985);
  const lee = 1 - il / n, fr = im / n;                       // share of the depth behind and ahead of the widest part
  const ar = Lx / D;                                          // length over width
  const nose = w[1] / W, tail = w[n - 1] / W;                 // 1 = square end
  // sharp front edges: wide straight front with the widest part right at the front
  const edgy = smooth(.55, .95, nose) * (1 - smooth(.02, .12, fr)), round = 1 - edgy;
  // plates and boxes with sharp front edges (rectangle tests): 1.98 thin, peak near 2.9 at 0.65, 2.1 square, 1.3 at 3, 1.0 at 6
  const box = a => a < .1 ? 1.98 : a < .65 ? lerp(1.98, 2.9, smooth(.1, .65, a)) : a < 1 ? lerp(2.9, 2.1, (a - .65) / .35) : a < 3 ? lerp(2.1, 1.3, (a - 1) / 2) : Math.max(.95, 1.3 - .1 * (a - 3));
  const full = w.reduce((a, b) => a + b, 0) / w.length / W, flat = lerp(2.05, box(ar), smooth(.8, 1, full));
  // a sharp corner at the widest part always throws the air off there, at any speed
  let sharp = 0; for (let k = 0; k < q.length; k++) { const y = q[k][1]; if (y < y1 - .02 * D && y > y0 + .02 * D) continue; let i = k, j = k, L = 0; while (L < .04 * D) { const o = (i + q.length - 1) % q.length; L += Math.hypot(q[o][0] - q[i][0], q[o][1] - q[i][1]); i = o; } L = 0; while (L < .04 * D) { const o = (j + 1) % q.length; L += Math.hypot(q[o][0] - q[j][0], q[o][1] - q[j][1]); j = o; } const ax = q[k][0] - q[i][0], ay = q[k][1] - q[i][1], bx = q[j][0] - q[k][0], by = q[j][1] - q[k][1]; sharp = Math.max(sharp, Math.atan2(ax * by - ay * bx, ax * bx + ay * by)); }
  sharp = smooth(.6, 1.2, sharp);
  const ff = w[Math.round(im * .3)] / W, point = lerp(.4, .05, smooth(.35, .7, ff)) + 1.15 * lerp(1, .55, smooth(1.5, 4, ar));
  // rounded front: early (laminar) or late (turbulent) let-go. A long tail lets the wake close.
  const crit = 3e5, tur = smooth(Math.log10(crit) - .15, Math.log10(crit) + .25, Math.log10(R));
  const run = lee * ar;                                       // length of the closing part in widths
  // the wake that is left: with a blunt tail it is as wide as the body
  const wl = lerp(.98, tail, smooth(.35, 2.6, run)), wt = lerp(lerp(.98, .55, clamp(run / .5, 0, 1)), tail, smooth(.5, 2, run));
  const cpbL = lerp(1.15, .55, smooth(.6, 3, ar)), cpbT = lerp(.62, .25, smooth(.8, 3, ar));
  const front = lerp(0.95, .05, smooth(.0, .35, fr * ar)) ;     // push on the front: flat 0.75, round near 0
  const f0 = front * .8;
  const cl = f0 + cpbL * Math.max(wl, tail), ct = f0 + cpbT * Math.max(wt, tail) * lerp(1, 1.7, smooth(.7, 1, tail));
  const rd = lerp(cl, ct, tail > .9 && run < .1 ? tur * .3 : tur);
  const cf = 2 * (1.328 / Math.sqrt(re * Lx) * (1 - tur) + .074 / (re * Lx) ** .2 * tur) * Lx / D;
  return (edgy * flat + round * (lerp(rd, Math.max(rd, point * Math.max(tail, 1 - .6 * smooth(1, 3, run))), sharp) + cf)) * D;
}
