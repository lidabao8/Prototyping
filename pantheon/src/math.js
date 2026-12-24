// Numbers, vectors, noise, and the hidden sample grid on a sphere.
// The grid is a cube blown up into a ball. The player never sees it: the view blends the samples into smooth shapes.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const arc = (a, b) => Math.acos(clamp(dot(a, b), -1, 1));
// a unit vector at right angles to d
export const perp = (d) => norm(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
// move from a toward b along the great circle by angle t
export function toward(a, b, t) { const w = arc(a, b); if (w < 1e-5 || t >= w) return b.slice(); let c = sub(b, mul(a, dot(a, b))); if (len(c) < 1e-6) c = perp(a); c = norm(c); return norm(add(mul(a, Math.cos(t)), c, Math.sin(t))); }
export const qrot = (q, v) => { const [x, y, z, w] = q, t = mul(cross([x, y, z], v), 2); return add(add(v, t, w), cross([x, y, z], t)); };
export const qinv = (q) => [-q[0], -q[1], -q[2], q[3]];
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qaxis = (a, t) => { const s = Math.sin(t / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(t / 2)]; };

// random numbers that live in a plain object, so a save keeps them
export function rand(S) { S.rng = (S.rng + 0x6D2B79F5) | 0; let t = S.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const range = (S, a, b) => a + (b - a) * rand(S);
export const pick = (S, a) => a[Math.floor(rand(S) * a.length)];
export const randDir = (S) => { const z = range(S, -1, 1), a = rand(S) * TAU, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
export const hash = (x, y = 0, z = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

export function noise(x, y, z, s) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = x - X, g = y - Y, h = z - Z;
  const u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10), w = h * h * h * (h * (h * 6 - 15) + 10);
  const G = (i, j, k) => { const q = Math.floor(hash(X + i + s * 131, Y + j, Z + k) * 12), a = f - i, b = g - j, c = h - k; const p = q < 8 ? a : b, r = q < 4 ? b : q === 8 || q === 9 ? a : c; return ((q & 1) ? -p : p) + ((q & 2) ? -r : r); };
  return mix(mix(mix(G(0, 0, 0), G(1, 0, 0), u), mix(G(0, 1, 0), G(1, 1, 0), u), v), mix(mix(G(0, 0, 1), G(1, 0, 1), u), mix(G(0, 1, 1), G(1, 1, 1), u), v), w);
}
export function fbm(x, y, z, s, oct = 5) { let a = 0.5, t = 0; for (let i = 0; i < oct; i++) { t += a * noise(x, y, z, s + i * 7); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return t; }

const Q = Math.PI / 4;
export function faceDir(f, a, b) {
  const s = Math.tan(a * Q), t = Math.tan(b * Q), l = 1 / Math.sqrt(1 + s * s + t * t);
  switch (f) { case 0: return [l, t * l, -s * l]; case 1: return [-l, t * l, s * l]; case 2: return [s * l, l, -t * l]; case 3: return [s * l, -l, t * l]; case 4: return [s * l, t * l, l]; default: return [-s * l, t * l, -l]; }
}
export function dirFace(d) {
  const [x, y, z] = d, X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); let f, s, t;
  if (X >= Y && X >= Z) { if (x > 0) { f = 0; s = -z / X; t = y / X; } else { f = 1; s = z / X; t = y / X; } }
  else if (Y >= Z) { if (y > 0) { f = 2; s = x / Y; t = -z / Y; } else { f = 3; s = x / Y; t = z / Y; } }
  else if (z > 0) { f = 4; s = x / Z; t = y / Z; } else { f = 5; s = -x / Z; t = y / Z; }
  return [f, Math.atan(s) / Q, Math.atan(t) / Q];
}
export const PAD = 2;
const topos = {};
// samples, their neighbors, and the padded index that joins the six faces
export function topo(N) {
  if (topos[N]) return topos[N];
  const n = 6 * N * N, dir = new Float32Array(n * 3), nb = new Int32Array(n * 4), P = N + PAD * 2, pad = new Int32Array(6 * P * P), c = (i) => (i + 0.5) / N * 2 - 1;
  const cell = (v) => clamp(Math.floor((v + 1) / 2 * N), 0, N - 1);
  const across = (f, i, j) => {
    let k = 0, a = c(i), b = c(j); const outI = i < 0 || i >= N, outJ = j < 0 || j >= N;
    if (outI && outJ) { i = clamp(i, 0, N - 1); return across(f, i, j); }
    if (!outI && !outJ) return f * N * N + j * N + i;
    if (outI) { k = i < 0 ? -i : i - N + 1; a = i < 0 ? -1.00001 : 1.00001; } else { k = j < 0 ? -j : j - N + 1; b = j < 0 ? -1.00001 : 1.00001; }
    const [g, u, v] = dirFace(faceDir(f, a, b)); let I = cell(u), J = cell(v);
    if (Math.abs(u) > Math.abs(v)) I = u < 0 ? k - 1 : N - k; else J = v < 0 ? k - 1 : N - k;
    return g * N * N + J * N + I;
  };
  for (let f = 0; f < 6; f++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = f * N * N + j * N + i, d = faceDir(f, c(i), c(j)); dir[q * 3] = d[0]; dir[q * 3 + 1] = d[1]; dir[q * 3 + 2] = d[2];
    nb[q * 4] = across(f, i + 1, j); nb[q * 4 + 1] = across(f, i - 1, j); nb[q * 4 + 2] = across(f, i, j + 1); nb[q * 4 + 3] = across(f, i, j - 1);
  }
  for (let f = 0; f < 6; f++) for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) pad[(f * P + j) * P + i] = across(f, i - PAD, j - PAD);
  return topos[N] = { N, n, dir, nb, P, pad, step: Math.PI / 2 / N };
}
export const cellOf = (N, d) => { const [f, a, b] = dirFace(d), c = (v) => clamp(Math.floor((v + 1) / 2 * N), 0, N - 1); return (f * N + c(b)) * N + c(a); };
export const cellDir = (T, i) => [T.dir[i * 3], T.dir[i * 3 + 1], T.dir[i * 3 + 2]];
// smooth value of a field at a direction: the same quadratic blend as the shader
export function sample(T, F, d) {
  const [f, a, b] = dirFace(d), N = T.N, x = (a + 1) / 2 * N + PAD, y = (b + 1) / 2 * N + PAD, X = Math.floor(x), Y = Math.floor(y), u = x - X - 0.5, v = y - Y - 0.5;
  const wx = [0.5 * (0.5 - u) ** 2, 0.75 - u * u, 0.5 * (0.5 + u) ** 2], wy = [0.5 * (0.5 - v) ** 2, 0.75 - v * v, 0.5 * (0.5 + v) ** 2]; let s = 0;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += F[T.pad[(f * T.P + Math.min(T.P - 1, Y + j - 1)) * T.P + Math.min(T.P - 1, X + i - 1)]] * wx[i] * wy[j];
  return s;
}
// calls fn(sample, strength) for each sample within an angle of d
export function disk(T, d, ang, fn) {
  const c = Math.cos(Math.min(ang, Math.PI)), D = T.dir, [x, y, z] = d;
  for (let i = 0, k = 0; i < T.n; i++, k += 3) { const q = D[k] * x + D[k + 1] * y + D[k + 2] * z; if (q > c) fn(i, 1 - Math.acos(Math.min(1, q)) / ang); }
}
export const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
export const toHex = (c) => '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');
export function hsl(h, s, l) { h = ((h % 1) + 1) % 1; const f = (n) => { const k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return toHex([f(0), f(8), f(4)]); }
