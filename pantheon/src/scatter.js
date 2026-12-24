// Trees and buildings. They grow and shrink with the fields, so a town looks alive without people to track.
import * as THREE from 'three';
import { topo, sample, hash, cellDir, norm, add, cross, clamp } from './math.js';
import { HS } from './bodies.js';
import { FIRST_WILD, SPECIES } from './data.js';
import { props } from './models.js';
import { propVS, propFS } from './shaders.js';
let shapes = null; const CAP = { pine: 6000, oak: 7000, hut: 3000, house: 5000, tower: 2600, dome: 3000 }, KINDS = Object.keys(CAP);
const WALL = [[0.62, 0.55, 0.45], [0.72, 0.74, 0.62], [0.42, 0.40, 0.40], [0.44, 0.34, 0.26]];
export class Scatter {
  constructor(V, P) { this.V = V; this.P = P; this.group = new THREE.Group(); P.spin.add(this.group); this.made = false; this.face = 0; this.R = P.b.R; this.dirty = true; }
  make() {
    shapes ||= props(); this.made = true; this.u = { sun: { value: this.P.sun }, sunCol: this.V.sunCol, cSky: this.P.u.cSky, air: this.P.u.air, glow: this.V.glow, time: this.V.time };
    const mk = (l) => new THREE.ShaderMaterial({ uniforms: { ...this.u, lights: { value: l } }, vertexShader: propVS, fragmentShader: propFS }); this.m0 = mk(0); this.m1 = mk(1); this.sets = [];
    for (let f = 0; f < 6; f++) { const o = {}; for (const k of KINDS) { const g = new THREE.InstancedBufferGeometry(); for (const a of ['position', 'normal', 'part']) g.setAttribute(a, shapes[k].attributes[a]); const at = (n) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(CAP[k] * n), n); x.setUsage(THREE.DynamicDrawUsage); return x; }; g.setAttribute('iP', at(4)); g.setAttribute('iQ', at(4)); g.setAttribute('iC', at(3)); g.instanceCount = 0; const m = new THREE.Mesh(g, k === 'pine' || k === 'oak' ? this.m0 : this.m1); m.frustumCulled = false; this.group.add(m); o[k] = { g, n: 0 }; } this.sets.push(o); }
  }
  put(k, d, r, w, h, yaw, seed, c) { const s = this.cur[k]; if (s.n >= CAP[k]) return; const i = s.n++, a = s.g.attributes, p = a.iP.array, q = a.iQ.array, e = a.iC.array; p[i * 4] = d[0] * r; p[i * 4 + 1] = d[1] * r; p[i * 4 + 2] = d[2] * r; p[i * 4 + 3] = w; q[i * 4] = yaw; q[i * 4 + 1] = h; q[i * 4 + 2] = seed; e[i * 3] = c[0]; e[i * 3 + 1] = c[1]; e[i * 3 + 2] = c[2]; }
  update(S, t, on) {
    this.group.visible = on; if (!on) { this.dirty = true; return; } if (!this.made) this.make(); if (this.dirty) { for (let f = 0; f < 6; f++) this.fill(S, f); this.dirty = false; return; } this.fill(S, this.face); this.face = (this.face + 1) % 6;
  }
  fill(S, f) {
    const b = this.P.b, T = topo(b.N), N = b.N, R = b.R, cs = R * T.step, cur = this.cur = this.sets[f], pop = this.P.pop; for (const k of KINDS) cur[k].n = 0; const vg = this.P.u.cVeg.value, exc = [[1, 1, 1], [0.55, 0.2, 0.5], [0.16, 0.08, 0.2], [0.45, 0.8, 0.95], [0.3, 0.06, 0.03], [0.6, 0.3, 0.15], [0.9, 0.45, 0.6]], many = this.V.quality > 0 ? 2 : 1;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const c = f * N * N + j * N + i, h = b.h[c]; if (h < b.sea + 0.004) continue; const p = pop[c], v = b.veg[c], o = b.own[c]; if (p < 0.03 && v < 0.12) continue; const D = cellDir(T, c); let ax = null, ay; const place = (s) => { if (!ax) { ax = norm(cross(D, Math.abs(D[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])); ay = cross(D, ax); } const d = norm(add(add(D, ax, (hash(c, s, 1) - 0.5) * T.step * 1.05), ay, (hash(c, s, 2) - 0.5) * T.step * 1.05)), H = sample(T, b.h, d); return H < b.sea + 0.012 ? null : [d, R * (1 + H * HS) - cs * 0.02]; };
      if (o && o < FIRST_WILD && p > 0.06 && b.fire[c] < 0.8) {
        const n = S.nations[o], C = S.cultures[b.cul[c]], st = SPECIES[C?.sp]?.style ?? 0, te = n?.tech || 0, w = WALL[st], rc = n?.rgb || [0.6, 0.3, 0.2], dome = b.air < 0.24 || b.tox || b.temp[c] < -45; const slots = Math.min(5, 1 + Math.floor(p * 4.4));
        for (let s = 0; s < slots; s++) { const th = 0.05 + s * 0.2 + hash(c, s, 3) * 0.3, g = clamp((p - th) / 0.12); if (g <= 0) continue; const q = place(s + 10); if (!q) continue; const r1 = hash(c, s, 4), yaw = Math.floor(r1 * 3) * 0.5 + st, sz = cs * (0.25 + 0.13 * r1) * (0.4 + 0.6 * g), k = 0.8 + 0.4 * hash(c, s, 5), wl = [w[0] * k, w[1] * k, w[2] * k];
          if (dome) this.put(r1 < 0.72 || p < 0.7 ? 'dome' : 'tower', q[0], q[1], sz * 1.15, sz * (r1 < 0.72 ? 1 : 2 + p * 2), yaw, r1, [0.62 * k, 0.68 * k, 0.74 * k]); else if (te < 1.2 && p < 0.7) this.put('hut', q[0], q[1], sz, sz * 1.0, yaw, r1, wl); else if (p > 0.7 && te > 1.5 && hash(c, s, 6) < (p - 0.55) * (0.3 + te * 0.1)) { const m = te > 5.5, H = sz * (1.2 + (p - 0.65) * (0.6 + te * 0.24) * (0.5 + r1)); this.put('tower', q[0], q[1], sz * (m ? 0.85 : 0.65), H, yaw, r1, m ? [0.30 * k, 0.35 * k, 0.42 * k] : wl); } else this.put('house', q[0], q[1], sz, sz * (0.9 + 0.3 * r1), yaw, r1, wl);
          void rc; }
      }
      if (v > 0.14 && b.fire[c] < 0.5) { const m = Math.min(many, Math.floor(v * 3.6)), t = b.temp[c], X = b.exs[c] > 0.15 ? exc[b.exo[c]] : null; for (let s = 0; s < m; s++) { const r1 = hash(c, s, 7); if (r1 > v * 1.15 - p * 0.75) continue; const q = place(s); if (!q) continue; const g = clamp((v - r1 * 0.6) * 2.2), sz = cs * (0.26 + 0.18 * hash(c, s, 8)) * (0.45 + 0.55 * g), k = 0.75 + 0.55 * hash(c, s, 9), cold = t < 9 + hash(c, s, 11) * 5; const cl = X ? [X[0] * k * 1.2, X[1] * k * 1.2, X[2] * k * 1.2] : t < -6 ? [0.55 * k, 0.65 * k, 0.65 * k] : [vg.r * k * (cold ? 0.6 : 0.95), vg.g * k * (cold ? 0.75 : 0.95), vg.b * k * (cold ? 0.95 : 0.8)]; this.put(cold ? 'pine' : 'oak', q[0], q[1], sz, sz * (cold ? 1.45 : 1.1), r1 * 6, r1, cl); } }
    }
    for (const k of KINDS) { const s = cur[k]; s.g.instanceCount = s.n; if (!s.n) continue; for (const a of ['iP', 'iQ', 'iC']) { const x = s.g.attributes[a]; x.clearUpdateRanges(); x.addUpdateRange(0, s.n * x.itemSize); x.needsUpdate = true; } }
  }
  dispose() { if (this.made) for (const s of this.sets) for (const k of KINDS) s[k].g.dispose(); this.P.spin.remove(this.group); }
}
