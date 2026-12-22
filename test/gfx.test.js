'use strict';
// The models are plain numbers until a graphics card sees them, so their faults
// can be looked for here: faces turned inside out, holes, and faces that lie on
// top of each other and would flicker.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');

function kit() {
  const ctx = vm.createContext({ console, performance });
  ctx.self = ctx.window = ctx;
  for (const f of ['util', 'data', 'grid', 'lib/three', 'gfx/tex', 'gfx/mat', 'gfx/kit', 'gfx/models', 'gfx/things']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f });
  return vm.runInContext('({ Kit, MODELS, MACHINES })', ctx);
}
const { Kit, MODELS, MACHINES } = kit();

function mesh(name, lod) {
  const k = new Kit(lod, 5); MODELS[name](k);
  return { k, P: Float64Array.from(k.P), N: Float64Array.from(k.N), I: Int32Array.from(k.I) };
}

function facts(m) {
  const { P, N, I } = m, T = I.length / 3, F = new Float64Array(T * 4), A = new Float64Array(T); let flipped = 0, bad = 0;
  for (let i = 0; i < P.length; i++) if (!isFinite(P[i]) || !isFinite(N[i])) bad++;
  for (let t = 0; t < T; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); A[t] = l / 2; if (l < 1e-9) continue;
    nx /= l; ny /= l; nz /= l; F[t * 4] = nx; F[t * 4 + 1] = ny; F[t * 4 + 2] = nz; F[t * 4 + 3] = nx * P[a] + ny * P[a + 1] + nz * P[a + 2];
    const d = nx * (N[a] + N[b] + N[c]) + ny * (N[a + 1] + N[b + 1] + N[c + 1]) + nz * (N[a + 2] + N[b + 2] + N[c + 2]);
    if (d < 0.3 && l > 1e-6) { flipped++; if (process.env.ALL && flipped < 6) console.log('flipped', [P[a], P[a + 1], P[a + 2], nx, ny, nz, N[a], N[a + 1], N[a + 2]].map((v) => v.toFixed(2)).join(' ')); }
  }
  return { F, A, T, flipped, bad };
}

// faces in the same plane, looking the same way, one over the other
function flicker(m, f) {
  const { P, I } = m, B = new Map(), out = [];
  const key = (nx, ny, nz, d) => ((nx * 40 + 50.5 | 0) * 101 + (ny * 40 + 50.5 | 0)) * 101 * 4001 + (nz * 40 + 50.5 | 0) * 4001 + (d * 100 + 2000.5 | 0);
  for (let t = 0; t < f.T; t++) { if (f.A[t] < 2e-4 || f.F[t * 4 + 1] < -0.99) continue; const n = f.F.subarray(t * 4, t * 4 + 4), k = key(n[0], n[1], n[2], n[3]); let L = B.get(k); if (!L) B.set(k, L = []); L.push(t); }
  const inside = (t, x, y, z, n) => { for (let e = 0; e < 3; e++) { const a = I[t * 3 + e] * 3, b = I[t * 3 + (e + 1) % 3] * 3, ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2], px = x - P[a], py = y - P[a + 1], pz = z - P[a + 2]; const s = (ey * pz - ez * py) * n[0] + (ez * px - ex * pz) * n[1] + (ex * py - ey * px) * n[2]; if (s < 1e-4 * Math.hypot(ex, ey, ez)) return false; } return true; };
  for (const L of B.values()) for (const t of L) for (const s of L) {
    if (t === s) continue; const n = f.F.subarray(t * 4, t * 4 + 4), q = f.F.subarray(s * 4, s * 4 + 4);
    if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] < 0.9995 || Math.abs(n[3] - q[3]) > 0.0025) continue;
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    if (inside(s, (P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, q)) { out.push([(P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, ...n].map((v) => +v.toFixed(2))); break; }
  }
  return out;
}

// look at the model from many sides; the first face met must face the eye
function holes(m, f, R) {
  const { P, I } = m, W = 90, out = []; let bad = 0;
  for (let v = 0; v < 7; v++) {
    const az = v * 0.93 + 0.2, el = [0.25, 0.9, 0.5, 1.35, 0.12, 0.7, 0.35][v], d = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], r = [Math.cos(az), 0, -Math.sin(az)], u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    const Z = new Float64Array(W * W).fill(-1e9), S = new Int8Array(W * W), k = W / (2 * R), n = P.length / 3, X = new Float64Array(n), Y = new Float64Array(n), D = new Float64Array(n);
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1] - R * 0.35, z = P[i * 3 + 2]; X[i] = (x * r[0] + z * r[2]) * k + W / 2 + 0.013; Y[i] = (x * u[0] + y * u[1] + z * u[2]) * k + W / 2 + 0.017; D[i] = x * d[0] + y * d[1] + z * d[2]; }
    for (let t = 0; t < f.T; t++) {
      const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2], ar = (X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a]); if (Math.abs(ar) < 1e-7) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(X[a], X[b], X[c]))), x1 = Math.min(W - 1, Math.floor(Math.max(X[a], X[b], X[c]))), y0 = Math.max(0, Math.ceil(Math.min(Y[a], Y[b], Y[c]))), y1 = Math.min(W - 1, Math.floor(Math.max(Y[a], Y[b], Y[c])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const p = ((X[b] - x) * (Y[c] - y) - (Y[b] - y) * (X[c] - x)) / ar, q = ((X[c] - x) * (Y[a] - y) - (Y[c] - y) * (X[a] - x)) / ar, s = 1 - p - q; if (p < 0 || q < 0 || s < 0) continue;
        const z = p * D[a] + q * D[b] + s * D[c], i = y * W + x; if (z > Z[i] + 1e-4 || (ar > 0 && z > Z[i] - 1e-4)) { Z[i] = z; S[i] = ar > 0 ? 1 : -1; }
      }
    }
    for (let i = 0; i < S.length; i++) if (S[i] < 0) { bad++; const x = (i % W - W / 2) / k, y = ((i / W | 0) - W / 2) / k; if (out.length < 4) out.push([0, 1, 2].map((j) => +(r[j] * x + u[j] * y + d[j] * Z[i] + (j === 1 ? R * 0.35 : 0)).toFixed(2))); }
  }
  return { bad, out };
}

test('every building has a model in three levels of detail that stays on its own ground', () => {
  for (const name of Object.keys(MACHINES)) {
    assert.ok(MODELS[name], 'no model for ' + name); let last = 1e9;
    for (let lod = 0; lod < 3; lod++) {
      const m = mesh(name, lod), f = facts(m), s = m.k.size(), z = MACHINES[name].size;
      assert.equal(f.bad, 0, name + ' has broken numbers'); assert.equal(f.flipped, 0, `${name} level ${lod} has ${f.flipped} faces inside out`);
      assert.ok(f.T < last * 0.85, `${name} level ${lod} is not lighter`); last = f.T;
      assert.ok(s.x <= z[0] / 2 + 0.2 && s.z <= z[1] / 2 + 0.2, `${name} reaches ${s.x.toFixed(2)}, ${s.z.toFixed(2)} on ${z}`);
    }
  }
});
test('no model has holes or faces that fight over the same place', () => {
  const list = [];
  for (const name of Object.keys(MODELS)) {
    const m = mesh(name, 0), f = facts(m), z = flicker(m, f), h = holes(m, f, m.k.size().r * 1.02);
    if (z.length > 1) list.push(`${name}: ${z.length} faces overlap, first at ${z.slice(0, process.env.ALL ? 9 : 2).map((v) => v.join(' ')).join(' | ')}`);
    if (h.bad > 4) list.push(`${name}: ${h.bad} points show the inside, near ${h.out.map((v) => v.join(' ')).join(' | ')}`);
  }
  assert.deepEqual(list, []);
});
