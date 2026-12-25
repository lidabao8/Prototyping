// Outlines. A shape is a closed loop of [x, y] points, chord 0..1, y up,
// that starts at the trailing edge, goes over the top to the nose, and comes back below.
export function naca(code, n = 80) {
  const five = code.length === 5, t = +code.slice(-2) / 100, m = +code[0] / 100, p = +code[1] / 10;
  // five-digit mean line (standard camber positions)
  const five5 = { 210: [.0580, 361.4], 220: [.1260, 51.64], 230: [.2025, 15.957], 240: [.2900, 6.643], 250: [.3910, 3.230] }[code.slice(0, 3)];
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos(Math.PI * i / n)) / 2;
    const y = 5 * t * (.2969 * Math.sqrt(x) - .1260 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4);
    let c = 0, s = 0;
    if (five) { const [r, k] = five5; if (x < r) { c = k / 6 * (x ** 3 - 3 * r * x * x + r * r * (3 - r) * x); s = k / 6 * (3 * x * x - 6 * r * x + r * r * (3 - r)); } else { c = k * r ** 3 / 6 * (1 - x); s = -k * r ** 3 / 6; } }
    else if (m) { if (x < p) { c = m / p / p * (2 * p * x - x * x); s = 2 * m / p / p * (p - x); } else { c = m / (1 - p) ** 2 * (1 - 2 * p + 2 * p * x - x * x); s = 2 * m / (1 - p) ** 2 * (p - x); } }
    const a = Math.atan(s); up.push([x - y * Math.sin(a), c + y * Math.cos(a)]); lo.push([x + y * Math.sin(a), c - y * Math.cos(a)]);
  }
  return [...up.reverse(), ...lo.slice(1, -1)];
}

// ---- working with outlines ------------------------------------------------------------------
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const ellipse = (l, h, n = 90) => Array.from({ length: n }, (_, i) => { const t = 2 * Math.PI * i / n; return [l / 2 + l / 2 * Math.cos(t), h / 2 * Math.sin(t)]; });
export function polygon(v, per = 24) {
  const o = []; let L = 0; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], n = Math.max(2, Math.round(per * v.length * Math.hypot(b[0] - a[0], b[1] - a[1]) / L)); for (let k = 0; k < n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
  return o;
}
export const box = (l, h) => polygon([[l, h / 2], [0, h / 2], [0, -h / 2], [l, -h / 2]]);
/** A thin bent plate: camber m at position p, thickness t, round edges. */
export function plate(m, p, t, n = 50) {
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos(Math.PI * i / n)) / 2, c = m ? x < p ? m / p / p * (2 * p * x - x * x) : m / (1 - p) ** 2 * (1 - 2 * p + 2 * p * x - x * x) : 0;
    const e = t / 2 * Math.min(1, Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, x / t)) ** 2)), Math.max(.12, (1 - x) / (t * 3)));
    up.push([x, c + e]); lo.push([x, c - e]);
  }
  return [...up.reverse(), ...lo.slice(1)];
}
export const area = p => { let A = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; A += (a[0] * b[1] - b[0] * a[1]) / 2; } return A; };
export const bounds = p => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of p) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, x1, y0, y1 }; };
/** A smooth curve through the points of a loop. It keeps corners. at(k, f): f of the way from point k to the next. */
export function curve(p) {
  const m = p.length, d = [], e = []; for (let i = 0; i < m; i++) { const a = p[i], b = p[(i + 1) % m], L = Math.hypot(b[0] - a[0], b[1] - a[1]); d.push(L); e.push(L > 1e-9 ? [(b[0] - a[0]) / L, (b[1] - a[1]) / L] : [0, 0]); }
  const T = p.map((_, i) => { const h = (i + m - 1) % m, a = e[h], b = e[i], turn = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])), w = d[h] + d[i]; if (turn > .5 || d[h] < 1e-9 || d[i] < 1e-9) return null; return [(a[0] * d[i] + b[0] * d[h]) / w, (a[1] * d[i] + b[1] * d[h]) / w]; });
  const at = (k, f) => { k = (k + m) % m; const n = (k + 1) % m, a = p[k], b = p[n], L = d[k], A = T[k] || e[k], B = T[n] || e[k], f2 = f * f, f3 = f2 * f, h0 = 2 * f3 - 3 * f2 + 1, h1 = (f3 - 2 * f2 + f) * L, h2 = 3 * f2 - 2 * f3, h3 = (f3 - f2) * L; return [h0 * a[0] + h1 * A[0] + h2 * b[0] + h3 * B[0], h0 * a[1] + h1 * A[1] + h2 * b[1] + h3 * B[1]]; };
  at.corner = i => !T[i]; return at;
}
/** Even spacing round the loop, with more points where it bends. Keeps corners. */
export function respace(p, n = 130) {
  const m = p.length, w = [0]; let S = 0;
  for (let i = 0; i < m; i++) { const z = p[(i + m - 1) % m], a = p[i], b = p[(i + 1) % m], c = p[(i + 2) % m], d = Math.hypot(b[0] - a[0], b[1] - a[1]); const turn = (u, v, q) => Math.abs(Math.atan2((v[0] - u[0]) * (q[1] - v[1]) - (v[1] - u[1]) * (q[0] - v[0]), (v[0] - u[0]) * (q[0] - v[0]) + (v[1] - u[1]) * (q[1] - v[1]))); S += d * 1 + Math.min(.02, .012 * (turn(z, a, b) + turn(a, b, c))) * Math.min(1, d / .004); w.push(S); }
  const o = [], at = curve(p), used = new Set([0]); let k = 0; for (let i = 0; i < n; i++) { const t = S * i / n; while (w[k + 1] < t) k++; o.push(at(k, (t - w[k]) / (w[k + 1] - w[k] || 1))); }
  // put a point exactly on every corner
  for (let i = 1; i < m; i++) if (at.corner(i)) { const j = Math.round(w[i] / S * n) % n; for (const q of [j, j + 1, j - 1]) if (q > 0 && q < n && !used.has(q)) { used.add(q); o[q] = p[i].slice(); break; } }
  return o;
}
export function crosses(p) {
  const n = p.length; const c = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]);
    for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const u = p[j], v = p[(j + 1) % n]; if (Math.max(u[0], v[0]) < x0 || Math.min(u[0], v[0]) > x1) continue; if (c(a, b, u) * c(a, b, v) < 0 && c(u, v, a) * c(u, v, b) < 0) return true; } }
  return false;
}
export const inside = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
export function gap(p, x, y) { let d = 1e9, k = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1e-12), 0, 1), q = Math.hypot(x - a[0] - t * ex, y - a[1] - t * ey); if (q < d) { d = q; k = i; } } return { d, k }; }
/** top and bottom at x */
export function span(p, x) { let u = -1e9, l = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const y = a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); if (y > u) u = y; if (y < l) l = y; } } return u < l ? [0, 0] : [u, l]; }
/** Put the nose at (0,0) and the tail at (1,0). */
export function toChord(p) {
  // tail: the point farthest back. nose: the point farthest from the tail.
  const b = bounds(p); let ty = 0, tn = 0; for (const q of p) if (q[0] > b.x1 - 6e-4 * (b.x1 - b.x0)) { ty += q[1]; tn++; } const T = [b.x1, ty / tn];
  let N = p[0], d = 0; for (const q of p) { const e = Math.hypot(q[0] - T[0], q[1] - T[1]); if (e > d) { d = e; N = q; } }
  const a = Math.atan2(T[1] - N[1], T[0] - N[0]), c = Math.cos(-a) / d, s = Math.sin(-a) / d;
  return p.map(([x, y]) => [(x - N[0]) * c - (y - N[1]) * s, (x - N[0]) * s + (y - N[1]) * c]);
}
/** Bend the rear part of a wing down by a flap angle (degrees). */
export function flap(p, deg, hinge = .72) {
  if (!deg) return p; const [u, l] = span(p, hinge), hy = l * .7 + u * .3, a = -deg * Math.PI / 180;
  return p.map(([x, y]) => { const t = clamp((x - hinge + .03) / .06, 0, 1), r = a * t * t * (3 - 2 * t), c = Math.cos(r), s = Math.sin(r); return x < hinge - .03 ? [x, y] : [hinge + (x - hinge) * c - (y - hy) * s, hy + (x - hinge) * s + (y - hy) * c]; });
}
/** Rebuild a wing from its thickness and camber, scaled. Works on shapes with one top and one bottom at each x. */
export function reshape(p, { thick = 1, camber = 1, shift = 0, round = 1 }) {
  return p.map(([x, y]) => { const [u, l] = span(p, clamp(x, .0005, .9995)), m = (u + l) / 2, h = y - m; const s = clamp(x, 0, 1);
    const nose = 1 + (round - 1) * Math.exp(-s / .07); return [x + shift * Math.sin(Math.PI * s) ** 2 * .5, m * camber + h * thick * nose]; });
}
export const START = {
  plank: () => plate(0, .4, .05), curve: () => plate(.05, .4, .04), wing: () => naca('4412', 60), even: () => naca('0012', 60), thick: () => naca('4421', 60), fast: () => naca('1408', 60), laminar: () => naca('2415', 60),
  reflex: () => { const p = naca('2409', 60); return p.map(([x, y]) => { const c = .10 * x * (x - .62) * (1 - x) * -4; return [x, y - span(p, clamp(x, .001, .999)).reduce((a, b) => a + b) / 2 + c * .9]; }); },
  tube: () => ellipse(1, 1), drop: () => naca('0030', 60), brick: () => box(1, .5), egg: () => ellipse(1, .45),
};
