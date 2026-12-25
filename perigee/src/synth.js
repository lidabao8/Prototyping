// Sound synthesis in plain JavaScript. No Web Audio here, so the game, the worker, and tools/audio.cjs all make the same samples.
// Slow work is written as generators. Each yield is a place to stop, so that it can run in small slices.
const PI2 = Math.PI * 2, exp = Math.exp, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min;
export const run = g => { let r; do r = g.next(); while (!r.done); return r.value; };
export const rng = seed => { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const hz = m => 440 * 2 ** ((m - 69) / 12);

// --- Fourier transform, in place, size n = 2^k
export function* fft(re, im, inv) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } yield;
  const C = new Float64Array(n / 2), S = new Float64Array(n / 2), k = (inv ? 1 : -1) * PI2 / n; for (let i = 0; i < n / 2; i++) { C[i] = cos(i * k); S[i] = sin(i * k); } yield;
  for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, st = n / L; for (let i = 0; i < n; i += L) for (let j = 0, q = 0; j < h; j++, q += st) { const a = i + j, b = a + h, x = re[b] * C[q] - im[b] * S[q], y = re[b] * S[q] + im[b] * C[q]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } if (n > 8192) yield; }
}
const rms = x => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / x.length); };
export const peak = x => { let p = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > p) p = a; } return p; };
const scale = (x, k) => { for (let i = 0; i < x.length; i++) x[i] *= k; return x; };

// A sustained tone with many players: every partial is a narrow band of noise. The result has no loop point, so it repeats without a seam.
// P: [[frequency, level, width in cents]]
export function* cloud(sr, N, P, seed, level = .16) {
  const R = rng(seed), pw = new Float64Array(N / 2 + 1); for (const [f, a, w] of P) { if (f > sr * .47 || a < 1e-5) continue; const c = f * N / sr, s = max(f * (2 ** (w / 1200) - 1) * N / sr, .35), lo = max(1, Math.floor(c - 4 * s)), hi = min(N / 2 - 1, Math.ceil(c + 4 * s)); let t = 0; for (let i = lo; i <= hi; i++) t += exp(-(((i - c) / s) ** 2)); for (let i = lo; i <= hi; i++) pw[i] += a * a * exp(-(((i - c) / s) ** 2)) / t; } yield;
  const re = new Float64Array(N), im = new Float64Array(N); for (let i = 1; i < N / 2; i++) { const m = Math.sqrt(pw[i]); if (!m) continue; const p = R() * PI2; re[i] = re[N - i] = m * cos(p); im[i] = m * sin(p); im[N - i] = -im[i]; } yield; yield* fft(re, im, 1); const o = Float32Array.from(re); return scale(o, level / rms(o));
}
const bump = (f, c, w) => exp(-(((f - c) / w) ** 2)), slope = (f, c, o) => 1 / Math.sqrt(1 + (f / c) ** (2 * o));
const vowel = { oo: [[330, 90, 1], [760, 130, .34], [2300, 300, .035]], ah: [[680, 140, 1], [1130, 170, .7], [2700, 380, .16], [3500, 400, .06]], mm: [[250, 90, 1], [1050, 200, .06], [2200, 300, .03]] };
const series = (f, n, a, w) => Array.from({ length: n }, (_, i) => [f * (i + 1), a(i + 1, f * (i + 1)), w(i + 1)]);

// A string or a bar: partials that ring and die. o: n partials, B stiffness, pos where it is struck, dark (Hz) softness of the hammer, t60(f) in seconds, two: detune of the second string in cents, thud: level of the hammer noise
export function* struck(sr, f0, sec, o) {
  const L = sr * sec | 0, x = new Float32Array(L), R = rng(o.seed || 7); let work = 0;
  for (let n = 1; n <= o.n; n++) { const f = o.modes ? f0 * (o.modes[n - 1]?.[0] || 0) : f0 * n * Math.sqrt(1 + (o.B || 0) * n * n); if (!f || f > sr * .45) continue; let a = o.modes ? o.modes[n - 1][1] : Math.abs(sin(Math.PI * n * o.pos)) / n; a *= slope(f, o.dark, 1.6); if (a < 2e-4) continue; const T = o.modes ? o.modes[n - 1][2] * (o.ring || 1) : o.t60(f, n), S = o.two ? [[0, .62, T], [o.two * (.6 + R() * .8), .38, T * 1.7]] : [[0, 1, T]];
    for (const [dt, g, t] of S) { const w = PI2 * f * 2 ** (dt / 1200) / sr, r = exp(-6.9 / (t * sr)), c = 2 * r * cos(w), rr = r * r, len = min(L, t * sr * 1.15 | 0); let y1 = 0, y2 = -sin(w) * a * g / r; for (let i = 0; i < len; i++) { const y = c * y1 - rr * y2; x[i] += y1; y2 = y1; y1 = y; } if ((work += len) > 2e5) { work = 0; yield; } } }
  if (o.thud) { const q = new Tape(sr, .16, R); q.noise({ d: .12, f: o.tf || 260, q: .8, g: o.thud, a: .002 }); q.noise({ d: .03, f: 1900, q: .7, g: o.thud * .16, a: .001 }); for (let i = 0; i < min(q.x.length, L); i++) x[i] += q.x[i]; }
  const a = sr * (o.a || .002) | 0; for (let i = 0; i < a; i++) x[i] *= .5 - .5 * cos(Math.PI * i / a); const z = sr * .25 | 0; for (let i = 0; i < z; i++) x[L - 1 - i] *= i / z; yield; return scale(x, .5 / peak(x));
}

// --- the instruments of the music. long: it sounds until the note ends, and the buffer repeats. step: semitones between samples. a, r: attack and release in seconds. g: level. wet: share sent to the reverb.
const SR = 24000, N = 1 << 17, pad = (f, m, P, s) => cloud(SR, N, P, hash(s) + m);
export const INST = {
  warm: { long: 1, step: 5, a: 1.6, r: 2.6, g: .60, wet: .55, cut: 2600, make: (f, m) => pad(f, m, series(f, 44, (n, q) => n ** -1.15 * slope(q, 2300, 1.3) * (.6 + bump(q, 420, 260) + .5 * bump(q, 1250, 420)), n => 24 + n * .7), 'warm') },
  dark: { long: 1, step: 5, a: 2.4, r: 3.2, g: .66, wet: .6, cut: 900, make: (f, m) => pad(f, m, series(f, 30, (n, q) => n ** -1.5 * slope(q, 700, 1.6), n => 30 + n), 'dark') },
  choir: { long: 1, step: 4, a: 1.3, r: 2.2, g: .62, wet: .75, cut: 5200, make: (f, m) => pad(f, m, [...series(f, 40, (n, q) => n ** -.55 * vowel.oo.reduce((a, [c, w, g]) => a + g * bump(q, c, w * 1.5), .012) * slope(q, 3600, 2), () => 30), [2600, .006, 700], [5200, .004, 700]], 'choir') },
  voice: { long: 1, step: 4, a: .7, r: 1.7, g: .58, wet: .7, cut: 6500, make: (f, m) => pad(f, m, [...series(f, 40, (n, q) => n ** -.45 * vowel.ah.reduce((a, [c, w, g]) => a + g * bump(q, c, w * 1.5), .015) * slope(q, 4200, 2), () => 26), [3100, .006, 700]], 'voice') },
  glass: { long: 1, step: 5, a: .9, r: 2.4, g: .44, wet: .8, cut: 7000, make: (f, m) => pad(f, m, [[f, 1, 5], [f * 2, .20, 5], [f * 3, .10, 6], [f * 4, .035, 6], [f * 5, .02, 7], [f * 2.32, .018, 4], [f * 4.25, .012, 4], [4200, .006, 500]], 'glass') },
  horn: { long: 1, step: 4, a: .35, r: .9, g: .60, wet: .6, cut: 1700, make: (f, m) => pad(f, m, series(f, 28, (n, q) => (.45 + 1.2 * bump(q, 430, 260)) * slope(q, 760, 2) * n ** -.25, n => 9 + n * .3), 'horn') },
  reed: { long: 1, step: 4, a: .3, r: .8, g: .40, wet: .5, cut: 2600, make: (f, m) => pad(f, m, [...series(f, 24, (n, q) => (n & 1 ? 1 : .26) * n ** -.9 * slope(q, 1900, 1.6), () => 8), [f * 1.5, .012, 500], [2400, .012, 700]], 'reed') },
  sub: { long: 1, step: 5, a: .5, r: 1.1, g: .74, wet: .12, cut: 700, make: (f, m) => pad(f, m, [[f, 1, 6], [f * 2, .5, 7], [f * 3, .24, 8], [f * 4, .11, 8], [f * 5, .06, 9], [f * 7, .025, 9]], 'sub') },
  piano: { step: 3, r: .5, g: .84, wet: .34, cut: 7000, make: (f, m) => struck(SR, f, m < 50 ? 6 : m < 68 ? 5 : 3.6, { n: m < 50 ? 34 : 22, B: .00016 * 2 ** ((m - 45) / 9), pos: .118, dark: 780 + f * .55, t60: q => 7.5 / (1 + q / 620) + .5, two: 1.4, thud: .10, tf: 190, seed: m, a: .003 }) },
  pluck: { step: 4, r: .25, g: .66, wet: .30, cut: 6000, make: (f, m) => struck(SR, f, 2.8, { n: 26, B: .00005, pos: .23, dark: 1500 + f * .4, t60: q => 2.6 / (1 + q / 900) + .12, thud: .05, tf: 420, seed: m, a: .0015 }) },
  vibe: { step: 5, r: .8, g: .56, wet: .5, cut: 8000, make: (f, m) => struck(SR, f, 4.2, { n: 4, modes: [[1, 1, 4.4], [2.003, .05, 3], [3.98, .24, 1.3], [9.6, .07, .35]], dark: 2600, thud: .04, tf: 700, seed: m, a: .002 }) },
  bell: { step: 5, r: 1.6, g: .40, wet: .7, cut: 9000, make: (f, m) => struck(SR, f, 5.5, { n: 9, modes: [[1, 1, 6], [1.0028, .4, 6.5], [2.004, .55, 4], [2.41, .10, 2.6], [3.01, .30, 2.4], [4.17, .13, 1.5], [5.43, .09, .9], [6.79, .05, .6], [8.21, .03, .4]], dark: 4200, seed: m, a: .0015 }) },
  plate: { step: 5, r: 1.2, g: .46, wet: .55, cut: 6000, make: (f, m) => struck(SR, f, 4.6, { n: 9, modes: [[1, 1, 3.6], [1.006, .5, 3.4], [2.756, .36, 2], [2.77, .2, 2], [5.404, .2, .9], [8.93, .09, .4], [.5, .30, 2.4], [1.51, .08, 1.6], [3.9, .05, .8]], dark: 1900, thud: .10, tf: 350, seed: m, a: .002 }) },
  drum: { hit: 1, r: .4, g: .95, wet: .32, cut: 3000, make: (f, m) => struck(SR, 58, 1.8, { n: 7, modes: [[1, 1, 1.3], [1.02, .5, .8], [1.59, .5, .6], [2.14, .28, .42], [2.65, .2, .3], [3.16, .1, .24], [4.1, .06, .16]], dark: 260, thud: .30, tf: 150, seed: 5, a: .002 }) },
  tick: { hit: 1, r: .1, g: .30, wet: .3, cut: 9000, make: () => struck(SR, 1840, .5, { n: 5, modes: [[1, 1, .10], [1.47, .6, .07], [2.09, .5, .05], [2.9, .3, .04], [4.1, .2, .03]], dark: 5200, thud: .2, tf: 2600, seed: 11, a: .0006 }) },
  swell: { hit: 1, r: .8, g: .34, wet: .6, cut: 9000, make: function* () { const t = new Tape(SR, 5, rng(77)); t.noise({ d: 5, f: 500, to: 5200, q: .5, g: .5, s: [[0, 0], [.35, .07], [.82, .7], [.90, 1], [.93, .55], [1, 0]] }); yield; t.noise({ d: 5, f: 300, to: 900, q: .9, g: .5, s: [[0, 0], [.6, .3], [.9, 1], [.94, .4], [1, 0]] }); return scale(t.x, .5 / peak(t.x)); } },
};
export const RATE = SR;
// The sample that plays a note, and the speed at which it plays.
export const sampleOf = (i, m) => { const I = INST[i]; if (I.hit) return [60, 2 ** ((m - 60) / 12)]; const s = Math.round(m / I.step) * I.step; return [s, 2 ** ((m - s) / 12)]; };
export const makeNote = (i, m) => INST[i].make(hz(m), m);

// --- rooms. Each band of the noise has its own decay, as air and walls take the high notes first.
export const ROOMS = {
  hall: { sec: 5.2, low: 5.4, high: 1.5, pre: .028, rise: .05 },   // the music
  cabin: { sec: .55, low: .5, high: .22, pre: .002, rise: .002, er: [.0031, .0052, .0078, .0093, .0127, .0161, .0205, .026] },   // one module
  long: { sec: 1.9, low: 1.9, high: .5, pre: .008, rise: .012, er: [.013, .019, .026, .034, .047, .061] },   // a big station
};
export function* room(sr, k) {
  const o = ROOMS[k], L = o.sec * sr | 0, B = [250, 800, 2500, 6000], T = [0, 1, 2, 3, 4].map(i => o.low * (o.high / o.low) ** (i / 4)), out = []; for (let c = 0; c < 2; c++) {
    const R = rng(hash(k) + c * 99), x = new Float32Array(L), s = [0, 0, 0, 0], q = B.map(f => 1 - exp(-PI2 * min(f, sr * .4) / sr)), e = [1, 1, 1, 1, 1], d = T.map(t => exp(-6.9 / (t * sr))), p = o.pre * sr | 0, r = o.rise * sr; for (let i = p; i < L; i++) { const n = R() * 2 - 1; let low = 0, y = 0; for (let b = 0; b < 4; b++) { s[b] += (n - s[b]) * q[b]; y += (s[b] - low) * e[b]; low = s[b]; e[b] *= d[b]; } y += (n - low) * e[4] * .8; e[4] *= d[4]; x[i] = y * min(1, (i - p) / r); if (!(i & 65535)) yield; }
    if (o.er) o.er.forEach((t, i) => { const j = t * (1 + (c ? .07 : -.05) * (i % 3)) * sr | 0; if (j < L) x[j] += (i & 1 ? -1 : 1) * 2.4 * .82 ** i; }); let u = 0; for (let i = 0; i < L; i++) u += x[i] * x[i]; const z = sr * .05 | 0; for (let i = 0; i < z; i++) x[L - 1 - i] *= i / z; out.push(scale(x, 1 / Math.sqrt(u))); yield; } return out;
}

// --- a tape to build one effect on. Times in seconds, levels are peak levels before the whole sound is leveled.
export class Tape {
  constructor(sr, sec, R) { this.sr = sr; this.R = R || rng(1); this.x = new Float32Array(Math.ceil(sr * sec)); this.sec = sec; }
  r(a = 1, b = 0) { return b + this.R() * (a - b); }             // r(hi, lo)
  v(x, k = .12) { return x * (1 + (this.R() * 2 - 1) * k); }     // a value that varies by a part k
  // s: [[part of d, level]...] is a drawn envelope. Without it the sound rises in a and dies away in d.
  env(o) { const d = o.d, a = o.a ?? .003, s = o.s; if (!s) return t => (t < a ? t / a : exp(-6.2 * (t - a) / max(d - a, .001))) * min(1, max(0, d - t) / .006); let k = 0; return t => { const u = t / d; while (k < s.length - 2 && u > s[k + 1][0]) k++; const p = s[k], q = s[k + 1], z = min(1, max(0, (u - p[0]) / (q[0] - p[0] || 1))); return p[1] + (q[1] - p[1]) * z * z * (3 - 2 * z); }; }
  // Filtered noise. f moves to `to`. type: bp, lp, hp. move(t): a factor on f.
  noise(o) { const { sr, x, R } = this, at = (o.at || 0) * sr | 0, n = min(o.d * sr | 0, x.length - at), e = this.env(o), f0 = o.f ?? 1000, k = Math.log((o.to ?? f0) / f0) / o.d, K = 1 / (o.q ?? .7), ty = o.type || 'bp', G = (o.g ?? 1) * (ty === 'bp' ? Math.sqrt(K) * 1.2 * Math.sqrt(4000 / max(f0, 60)) ** .5 : 1), mv = o.move, am = o.am; let z1 = 0, z2 = 0, a1 = 0, a2 = 0, a3 = 0, m = 0;
    for (let i = 0; i < n; i++) { const t = i / sr; if (!(i & 15)) { const g = Math.tan(Math.PI * min(f0 * exp(k * t) * (mv ? mv(t) : 1), sr * .46) / sr); a1 = 1 / (1 + g * (g + K)); a2 = g * a1; a3 = g * a2; m = am ? am(t) : 1; } const v0 = R() * 2 - 1, v3 = v0 - z2, v1 = a1 * z1 + a2 * v3, v2 = z2 + a2 * z1 + a3 * v3; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2; x[at + i] += (ty === 'bp' ? v1 : ty === 'lp' ? v2 : v0 - K * v1 - v2) * G * m * e(t); } return this; }
  // A tone. h: levels of its harmonics. fm: [ratio, depth, decay]. vib: [Hz, part].
  tone(o) { const { sr, x, R } = this, at = (o.at || 0) * sr | 0, n = min(o.d * sr | 0, x.length - at), e = this.env(o), f0 = o.f, k = Math.log((o.to ?? f0) / f0) / (o.glide ?? o.d), H = o.h || [1], F = o.fm, V = o.vib, G = o.g ?? 1, am = o.am; let p = o.ph ?? R() * PI2, q = 0; for (let i = 0; i < n; i++) { const t = i / sr, f = f0 * exp(k * min(t, o.glide ?? 1e9)) * (V ? 1 + V[1] * sin(PI2 * V[0] * t) : 1); p += PI2 * f / sr; let y = 0; const u = F ? p + F[1] * exp(-t * (F[2] || 0)) * sin(q += PI2 * f * F[0] / sr) : p; for (let j = 0; j < H.length; j++) if (H[j] && f * (j + 1) < sr * .46) y += H[j] * sin(u * (j + 1)); x[at + i] += y * G * (am ? am(t) : 1) * e(t); } return this; }
  // A body that is struck once. M: [[ratio, level, decay in s]]. soft: contact time in ms, a soft hit has no high notes.
  hit(f, M, { at = 0, g = 1, soft = .3, ring = 1 } = {}) { const { sr, x } = this, s = at * sr | 0; for (const [k, a, t] of M) { const q = f * k; if (q > sr * .45) continue; const G = g * a * exp(-((q * soft / 1000 * 1.6) ** 2)), T = t * ring, r = exp(-6.9 / (T * sr)), w = PI2 * q / sr, c = 2 * r * cos(w), rr = r * r, n = min(x.length - s, T * sr * 1.1 | 0); if (G < 1e-4) continue; let y1 = 0, y2 = -sin(w) * G / r; for (let i = 0; i < n; i++) { const y = c * y1 - rr * y2; x[s + i] += y1; y2 = y1; y1 = y; } } return this; }
  // The same body, driven by a signal e of the same length as the tape
  ring(e, f, M, g = 1) { const { sr, x } = this; for (const [k, a, t] of M) { const q = f * k; if (q > sr * .45) continue; const r = exp(-6.9 / (t * sr)), w = PI2 * q / sr, c = 2 * r * cos(w), rr = r * r, G = g * a * sin(w); let y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const y = c * y1 - rr * y2 + e[i] * G; x[i] += y; y2 = y1; y1 = y; } } return this; }
  // Two surfaces that stick and slip. rate(u): slips per second at the part u of the time.
  creak(o) { const { sr, R } = this, e = new Float32Array(this.x.length), at = o.at || 0, E = this.env({ ...o, s: o.s || [[0, 0], [.15, .8], [.7, 1], [1, 0]] }); for (let t = 0; t < o.d;) { const i = (at + t) * sr | 0; if (i < e.length - 3) { const g = E(t) * (.55 + R() * .6); e[i] += g; e[i + 1] -= g * .7; } t += (1 + (R() - .5) * (o.rough ?? .3)) / o.rate(t / o.d); } return this.ring(e, o.f, o.body, o.g ?? 1); }
  // Small random cracks. rate(u) per second.
  crackle(o) { const { sr, R } = this, at = o.at || 0, E = this.env({ ...o, s: o.s || [[0, 1], [1, 1]] }); for (let t = 0; t < o.d; t += -Math.log(1 - R()) / o.rate(t / o.d)) { const f = o.f * 2 ** ((R() - .5) * (o.wide ?? 2)); this.hit(f, o.body || [[1, 1, .012], [2.3, .5, .006]], { at: at + t, g: (o.g ?? 1) * E(t) * R() ** 2.5, soft: 0 }); } return this; }
  // A bubble or a drop in water: a short tone that rises
  drop(o) { const f = o.f; return this.tone({ at: o.at, d: o.d ?? .07, f, to: f * (o.up ?? 1.7), a: .003, g: o.g ?? 1, h: [1, .08] }); }
  filter(type, f, q = .7) { const { sr, x } = this, g = Math.tan(Math.PI * min(f, sr * .46) / sr), K = 1 / q, a1 = 1 / (1 + g * (g + K)), a2 = g * a1, a3 = g * a2; let z1 = 0, z2 = 0; for (let i = 0; i < x.length; i++) { const v0 = x[i], v3 = v0 - z2, v1 = a1 * z1 + a2 * v3, v2 = z2 + a2 * z1 + a3 * v3; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2; x[i] = type === 'bp' ? v1 * K : type === 'lp' ? v2 : v0 - K * v1 - v2; } return this; }
  drive(k) { const x = this.x, p = peak(x) || 1; for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] / p * k); return this; }
  gain(f) { const { x, sr } = this; for (let i = 0; i < x.length; i++) x[i] *= f(i / sr); return this; }
  echo(t, g, n = 3) { const { x, sr } = this, d = t * sr | 0; for (let k = 0; k < n; k++) for (let i = x.length - 1; i >= d; i--) x[i] += x[i - d] * g; return this; }
  // Folds the last xf seconds over the start, so that it repeats without a seam. The tape gets shorter by xf.
  loop(xf) { const { x, sr } = this, m = xf * sr | 0, L = x.length - m, o = x.slice(0, L); for (let i = 0; i < m; i++) { const u = i / m * Math.PI / 2; o[i] = x[i] * sin(u) + x[L + i] * cos(u); } this.x = o; this.sec = L / sr; return this; }
  snap(f, xf = 0) { const L = this.sec - xf; return Math.round(f * L) / L; } // the nearest frequency that fits a loop
}

// --- level. The ear hears low notes less, so the level is measured through the filter of ITU-R BS.1770.
export function loud(x, sr, win = .1) {
  const bq = (b0, b1, b2, a1, a2) => { let p = 0, q = 0, r = 0, s = 0; return v => { const y = b0 * v + b1 * p + b2 * q - a1 * r - a2 * s; q = p; p = v; s = r; r = y; return y; }; }, K1 = Math.tan(Math.PI * min(1681.97, sr * .4) / sr), V = 10 ** (3.99984 / 20), Vb = V ** .4996668, Q = .7071752, d = 1 + K1 / Q + K1 * K1, A = bq((V + Vb * K1 / Q + K1 * K1) / d, 2 * (K1 * K1 - V) / d, (V - Vb * K1 / Q + K1 * K1) / d, 2 * (K1 * K1 - 1) / d, (1 - K1 / Q + K1 * K1) / d), K2 = Math.tan(Math.PI * 38.1355 / sr), q = .5003271, e = 1 + K2 / q + K2 * K2, B = bq(1, -2, 1, 2 * (K2 * K2 - 1) / e, (1 - K2 / q + K2 * K2) / e);
  const n = max(1, win * sr | 0), h = max(1, n >> 1), S = []; let s = 0; for (let i = 0; i < x.length; i++) { const y = B(A(x[i])); s += y * y; if ((i + 1) % h === 0 || i === x.length - 1) { S.push(s); s = 0; } } let m = 0; for (let i = 0; i < S.length; i++) m = max(m, (S[i] + (S[i + 1] || 0)) / n); return 10 * Math.log10(m + 1e-12) - .691;
}
export const level = (x, sr, db, top = .9) => { const k = 10 ** ((db - loud(x, sr)) / 20), p = peak(x) * k; return scale(x, p > top ? k * top / p : k); };
