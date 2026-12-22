'use strict';

// Belts, pipes, tracks and wires: long shapes laid over the ground. Their
// geometry is built once and kept in patches; what they carry comes from a small
// texture that is refreshed every frame.

// a smooth line over the ground: points, directions and distance from the start
class Curve {
  // P: unit vectors; bend: how much of each corner is rounded; h: height above ground
  // over: places where the line has to climb over others, as [unit vector, height]
  constructor(view, P, h, bend, step, over) {
    const U_ = [], k = bend === undefined ? 0.5 : bend; const mix = (a, b, t) => U3.norm([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    U_.push(P[0]);
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1], d1 = U3.norm(U3.sub(b, a)), d2 = U3.norm(U3.sub(c, b));
      if (U3.dot(d1, d2) > 0.995) { U_.push(b); continue; }
      const p = mix(b, a, k), q = mix(b, c, k), n = 5; for (let j = 0; j <= n; j++) { const t = j / n, s = 1 - t; U_.push(U3.norm([0, 1, 2].map((m) => s * s * p[m] + 2 * s * t * b[m] + t * t * q[m]))); }
    }
    U_.push(P[P.length - 1]);
    const V = [U_[0]]; for (let i = 1; i < U_.length; i++) { const l = Math.hypot(...U3.sub(U_[i], V[V.length - 1])) * view.R; if (l < 0.02) continue; const n = step ? Math.ceil(l / step) : 1; const a = V[V.length - 1]; for (let j = 1; j <= n; j++) V.push(n === 1 ? U_[i] : mix(a, U_[i], j / n)); }
    if (V.length < 2) V.push(U3.norm(U3.add(V[0], [1e-4, 0, 0])));
    const N = this.n = V.length; this.P = new Float32Array(N * 3); this.F = new Float32Array(N * 3); this.S = new Float32Array(N * 3); this.N = new Float32Array(N * 3); this.cum = new Float32Array(N);
    this.up = new Float32Array(N); if (over) for (let i = 0; i < N; i++) for (const [u, l] of over) { const d = view.R * Math.hypot(u[0] - V[i][0], u[1] - V[i][1], u[2] - V[i][2]); if (d < 2.1) this.up[i] = Math.max(this.up[i], l * (1 - U.smooth((d - 0.55) / 1.5))); }
    for (let i = 0; i < N; i++) { const r = view.R + view.heightOver(V[i]) + h + this.up[i]; for (let j = 0; j < 3; j++) this.P[i * 3 + j] = V[i][j] * r; }
    for (let i = 0; i < N; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(N - 1, i + 1) * 3, f = U3.norm([this.P[b] - this.P[a], this.P[b + 1] - this.P[a + 1], this.P[b + 2] - this.P[a + 2]]), s = U3.norm(U3.cross(f, V[i])), u = U3.cross(s, f);
      this.F.set(f, i * 3); this.S.set(s, i * 3); this.N.set(u, i * 3); if (i) this.cum[i] = this.cum[i - 1] + Math.hypot(this.P[i * 3] - this.P[i * 3 - 3], this.P[i * 3 + 1] - this.P[i * 3 - 2], this.P[i * 3 + 2] - this.P[i * 3 - 1]);
    }
    this.len = this.cum[N - 1] || 1e-3;
  }
  // index of the piece holding distance d, searching from a hint
  at(d) { let lo = 0, hi = this.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.cum[m] <= d) lo = m; else hi = m; } return lo; }
  // matrix with -z along the line, x to the right, lifted by h; back turns it round
  matrix(M, d, h, side, back) {
    d = U.clamp(d, 0, this.len); const i = this.at(d), c = this.cum, f = c[i + 1] > c[i] ? (d - c[i]) / (c[i + 1] - c[i]) : 0, a = i * 3, b = a + 3, k = back ? -1 : 1, P = this.P, F = this.F, S = this.S, N = this.N;
    for (let j = 0; j < 3; j++) { const n = N[a + j] + (N[b + j] - N[a + j]) * f, s = S[a + j] + (S[b + j] - S[a + j]) * f, w = F[a + j] + (F[b + j] - F[a + j]) * f; M[j] = s * k; M[4 + j] = n; M[8 + j] = -w * k; M[12 + j] = P[a + j] + (P[b + j] - P[a + j]) * f + n * h + s * (side || 0); }
    M[3] = M[7] = M[11] = 0; M[15] = 1; return M;
  }
}

class Strip {
  constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; }
  // one long face between two edges running along a curve. a, b: [side, up]
  face(c, a, b, col, pat, slot, metal, rough, v0, v1) {
    const base = this.P.length / 3, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, P = c.P, S = c.S, N = c.N;
    for (let i = 0; i < c.n; i++) { const k = i * 3, up = c.up ? c.up[i] : 0, foot = up > 0.24 ? 0.03 : -0.5 - up; for (const [q0, v] of [[a, v0 || 0], [b, v1 === undefined ? 1 : v1]]) { const q = q0[1] <= -0.5 ? [q0[0], foot] : q0; this.P.push(P[k] + S[k] * q[0] + N[k] * q[1], P[k + 1] + S[k + 1] * q[0] + N[k + 1] * q[1], P[k + 2] + S[k + 2] * q[0] + N[k + 2] * q[1]); this.N.push(S[k] * nx + N[k] * ny, S[k + 1] * nx + N[k + 1] * ny, S[k + 2] * nx + N[k + 2] * ny); this.C.push(col[0], col[1], col[2], pat); this.U.push(c.cum[i], v, slot, metal + rough * 0.01); } }
    for (let i = 0; i + 1 < c.n; i++) { const g = base + i * 2; this.I.push(g, g + 1, g + 3, g, g + 3, g + 2); }
  }
  tube(c, y, r, n, col, pat, slot, metal, rough) {
    const base = this.P.length / 3, P = c.P, S = c.S, N = c.N; for (let i = 0; i < c.n; i++) { const k = i * 3; for (let j = 0; j <= n; j++) { const a = j / n * TAU, ca = Math.cos(a), sa = Math.sin(a), q = [0, 1, 2].map((m) => S[k + m] * ca + N[k + m] * sa); for (let m = 0; m < 3; m++) this.P.push(P[k + m] + N[k + m] * y + q[m] * r); this.N.push(...q); this.C.push(col[0], col[1], col[2], pat); this.U.push(c.cum[i], sa, slot, metal + rough * 0.01); } }
    const w = n + 1; for (let i = 0; i + 1 < c.n; i++) for (let j = 0; j < n; j++) { const a = base + i * w + j, b = a + 1, d = a + w, e = d + 1; this.I.push(a, e, b, a, d, e); }
  }
  // a box across the line at distance d
  slab(c, d, w, h, t, y, col, pat, slot, metal, rough) {
    const M = c.matrix(new Float32Array(16), d, y, 0), X = w / 2, Z = t / 2, f = (a, b, e, g, n) => { const s = this.P.length / 3; for (const q of [a, b, e, g]) { for (let k = 0; k < 3; k++) this.P.push(M[12 + k] + M[k] * q[0] + M[4 + k] * q[1] + M[8 + k] * q[2]); for (let k = 0; k < 3; k++) this.N.push(M[k] * n[0] + M[4 + k] * n[1] + M[8 + k] * n[2]); this.C.push(col[0], col[1], col[2], pat); this.U.push(d + q[2], q[0], slot, metal + rough * 0.01); } this.I.push(s, s + 1, s + 2, s, s + 2, s + 3); };
    f([-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z], [0, 1, 0]); f([-X, 0, Z], [X, 0, Z], [X, h, Z], [-X, h, Z], [0, 0, 1]); f([X, 0, -Z], [-X, 0, -Z], [-X, h, -Z], [X, h, -Z], [0, 0, -1]); f([X, 0, Z], [X, 0, -Z], [X, h, -Z], [X, h, Z], [1, 0, 0]); f([-X, 0, -Z], [-X, 0, Z], [-X, h, Z], [-X, h, -Z], [-1, 0, 0]);
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry(), n = this.P.length / 3, o = [this.P[0], this.P[1], this.P[2]], p = new Float32Array(this.P); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] -= o[k];
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(this.C), 4)); g.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(this.U), 4)); g.setIndex(n < 65536 ? new THREE.BufferAttribute(new Uint16Array(this.I), 1) : new THREE.BufferAttribute(new Uint32Array(this.I), 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.position.set(...o); m.castShadow = m.receiveShadow = true; return m;
  }
}

// patterns: 0 plain, 1 belt, 2 pipe, 3 gravel, 4 light, 5 wood, 6 thin wire
const LineMat = {
  get() {
    if (this.mat) return this.mat; Mat.ready(); this.data = new Float32Array(1024 * 8); this.tex = Tex.make(this.data, 2, 1024, { type: THREE.FloatType, near: true, wrap: THREE.ClampToEdgeWrapping });
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1 });
    return this.mat = Mat.patch(m, { key: 'line', uniforms: { tLine: { value: this.tex } }, vHead: 'attribute vec4 aCol, aUv; varying vec4 vC, vU; flat varying int vSlot; uniform sampler2D tLine; flat varying vec4 vL0, vL1;', vEnd: 'vC = aCol; vU = aUv; vSlot = int(aUv.z + 0.5); vL0 = texelFetch(tLine, ivec2(0, vSlot), 0); vL1 = texelFetch(tLine, ivec2(1, vSlot), 0);',
      fHead: 'varying vec4 vC, vU; flat varying int vSlot; flat varying vec4 vL0, vL1; uniform sampler2D tHull, tSoil, tNoise; float lbR, lbM; vec3 lbE;',
      fColor: `int pat = int(vC.a + 0.5); vec3 c = vC.rgb * vC.rgb; float s = vU.x, v = vU.y, w = fwidth(s); lbM = floor(vU.w * 1.0001 + 0.001) > 0.5 ? 1.0 : 0.0; lbR = clamp((vU.w - lbM) * 100.0, 0.05, 1.0); lbE = vec3(0.0); float night = nightAt(vWP); vec4 so = texture2D(tSoil, vec2(s, v) * 0.37), nx = texture2D(tNoise, vec2(s * 0.13, v * 0.4));
        if (pat == 0) { c *= 0.8 + 0.4 * so.a; lbR = clamp(lbR + (so.a - 0.5) * 0.3, 0.1, 1.0); }
        else if (pat == 1) { // moving belt: ribs and arrows
          float q = s - vL1.x, rib = smoothstep(0.42, 0.5, abs(fract(q * 5.0) - 0.5)), a = fract(q * 1.0), ch = abs(a - 0.5 - abs(v - 0.5) * 0.42), ar = (1.0 - smoothstep(0.035 + w, 0.06 + w * 2.0, ch)) * smoothstep(0.48, 0.36, abs(v - 0.5)); float far = clamp(w * 5.0, 0.0, 1.0);
          c = vec3(0.030, 0.032, 0.037) * (0.7 + 0.7 * so.a); c = mix(c, c * 2.1, rib * (1.0 - far)); vec3 k = vL1.y < 1.5 ? vec3(0.95, 0.60, 0.16) : vL1.y < 2.5 ? vec3(0.20, 0.72, 1.0) : vec3(0.78, 0.42, 1.0); c = mix(c, k * 0.55, ar * 0.62 * (1.0 - far)); lbE = k * ar * (0.03 + 0.30 * night) * (1.0 - far); lbR = 0.62; lbM = 0.0; c = mix(c, vL0.rgb * 0.5, clamp(w * 1.4 - 0.3, 0.0, 0.8) * vL0.a); }
        else if (pat == 2) { // pipe with a window on top
          float seg = abs(fract(s * 0.5) - 0.5), win = smoothstep(0.55, 0.62, v) * smoothstep(0.40, 0.37, seg), col = smoothstep(0.455, 0.47, seg); c = mix(c * (0.75 + 0.4 * so.a), vec3(0.34), col); float f = texture2D(tNoise, vec2((s - vL1.x) * 0.16, v * 0.12)).r, g = texture2D(tNoise, vec2((s - vL1.x * 1.3) * 0.33, v * 0.2 + 0.4)).g;
          vec3 fl = vL0.rgb * (0.25 + 0.9 * f) * vL0.a; c = mix(c, vec3(0.012) + fl * 0.5, win); lbE = fl * win * (0.35 + 0.9 * night) * (0.5 + g); lbR = mix(lbR, 0.08, win); lbM = mix(lbM, 0.0, win); }
        else if (pat == 3) { c = c * (0.45 + 1.1 * so.r) * (0.8 + 0.4 * nx.r); lbR = 0.95; lbM = 0.0; }
        else if (pat == 4) { lbE = c * (0.25 + 2.2 * night) * (0.35 + 0.65 * smoothstep(0.35, 0.3, abs(fract(s * 0.5) - 0.5))); c *= 0.3; lbR = 0.4; lbM = 0.0; }
        else if (pat == 5) { c *= 0.6 + 0.8 * nx.g; lbR = 0.9; lbM = 0.0; }
        diffuseColor.rgb = c;`,
      fRough: 'roughnessFactor = lbR;', fMetal: 'metalnessFactor = lbM;', fGlow: 'totalEmissiveRadiance = lbE;' });
  },
  size(n) { if (n * 8 <= this.data.length) return; let c = this.data.length / 8; while (c < n) c *= 2; const d = new Float32Array(c * 8); d.set(this.data); this.data = d; this.tex.dispose(); this.tex.image = { data: d, width: 2, height: c }; this.tex.needsUpdate = true; },
};

// all the lines of a map
class Lines {
  constructor(view) { this.view = view; this.group = new THREE.Group(); this.curves = new Map(); this.buckets = new Map(); this.slots = new Map(); this.free = []; this.next = 1; this.list = []; this.version = -1; LineMat.get(); }

  slot(s) { let i = this.slots.get(s.id); if (i === undefined) { i = this.free.length ? this.free.pop() : this.next++; this.slots.set(s.id, i); LineMat.size(this.next + 1); } return i; }

  // the nearest point of a building's outline to a tile beside it, a little way in
  port(m, e, x, y, dx, dy) {
    const g = m.grid; let c = (x + 0.5) * g.cols[e.y] / g.cols[y] - (e.x + dx); const n = g.cols[e.y]; c = ((c % n) + n) % n; if (c > n / 2 + e.w / 2) c -= n;
    const r = y + 0.5 - (e.y + dy), cx = U.clamp(c, 0, e.w), cy = U.clamp(r, 0, e.h), ix = c < 0 ? 0.16 : c > e.w ? e.w - 0.16 : cx, iy = r < 0 ? 0.16 : r > e.h ? e.h - 0.16 : cy;
    return g.unitIn(e.x + dx + ix, e.y + dy + iy, e.y + dy);
  }
  points(m, s, dx, dy) {
    const g = m.grid, L = s.path.map((p) => { const y = p[1] + dy; return g.unitIn(p[0] + dx + 0.5, y + 0.5, y); }), A = s.from && s.from.m && m.ents.get(s.from.m), B = s.to && s.to.m && m.ents.get(s.to.m);
    if (!s.path.length) { if (!A || !B) return null; const a = g.unitIn(A.x + dx + A.w / 2, A.y + dy + A.h / 2, A.y + dy), b = g.unitIn(B.x + dx + B.w / 2, B.y + dy + B.h / 2, B.y + dy), k = 0.5 * (A.w + A.h) / (A.w + A.h + B.w + B.h) * 2, mid = U3.norm(U3.add(U3.mul(a, 1 - k), U3.mul(b, k))), d = U3.norm(U3.sub(b, a)), q = 0.45 / g.R; return [U3.norm(U3.sub(mid, U3.mul(d, q))), U3.norm(U3.add(mid, U3.mul(d, q)))]; }
    const n = s.path.length - 1; if (A) L.unshift(this.port(m, A, s.path[0][0] + dx, s.path[0][1] + dy, dx, dy)); if (B) L.push(this.port(m, B, s.path[n][0] + dx, s.path[n][1] + dy, dx, dy));
    if (L.length < 2) { const u = L[0]; L.push(g.offset(u, 0.4, 0)); L[0] = g.offset(u, -0.4, 0); }
    return L;
  }

  // work out which patches changed and rebuild those
  refresh(m) {
    if (this.version === m.version && this.mapOf === m) return; this.version = m.version; this.mapOf = m; const want = new Map(), alive = new Set(), list = [];
    const X = this.crossings(m);
    const put = (key, s, dx, dy, sig) => {
      const over = X.get(s.id) && X.get(s.id).map(([x, y, l]) => [m.grid.unitIn(x + dx + 0.5, y + dy + 0.5, y + dy), l]); if (over) sig += X.get(s.id).join(';');
      let c = this.curves.get(key); if (!c || c.sig !== sig) { const P = this.points(m, s, dx, dy); if (!P) return; c = { sig, key, curve: new Curve(this.view, P, 0, s.kind === 'pipe' ? 0.4 : 0.5, over ? 0.35 : 1.2, over), s, slot: this.slot(s) }; const k = Math.floor(P.length / 2); c.u = P[k]; c.bucket = [P[k][0], P[k][1], P[k][2]].map((v) => Math.floor(v * this.view.R / 26)).join(); this.curves.set(key, c); c.fresh = true; }
      c.s = s; alive.add(key); if (!want.has(c.bucket)) want.set(c.bucket, []); want.get(c.bucket).push(c); list.push(c);
    };
    const sig = (s) => { const p = s.path; return s.kind + s.tier + (s.built ? 1 : 0) + (s.from ? s.from.m || 'j' : '') + '>' + (s.to ? s.to.m || 'j' : '') + p.length + ':' + (p.length ? p[0].join() + ';' + p[p.length - 1].join() + ';' + p[p.length >> 1].join() : ''); };
    for (const s of m.segs.values()) put(s.id + '', s, 0, 0, sig(s));
    for (const f of m.fields) { const S = f.segs.map((i) => m.segs.get(i)).filter(Boolean); f.cells.forEach((c, i) => { if (i < f.n) for (const s of S) put(s.id + '/' + c[0] + ',' + c[1], s, c[0], c[1], sig(s)); }); }
    for (const k of this.curves.keys()) if (!alive.has(k)) this.curves.delete(k);
    for (const id of [...this.slots.keys()]) if (!m.segs.has(id)) { this.free.push(this.slots.get(id)); this.slots.delete(id); }
    const J = new Map(); for (const j of m.juncs.values()) if (j.ins.length + j.outs.length > 2) { const u = m.grid.unitIn(j.x + 0.5, j.y + 0.5, j.y); J.set(j.id, u); } this.juncs = J;
    for (const [b, o] of this.buckets) if (!want.has(b)) { this.toss(o); this.buckets.delete(b); }
    for (const [b, L] of want) { const key = L.map((c) => c.key + c.sig).join('|'), o = this.buckets.get(b); if (o && o.key === key) { o.list = L; continue; } if (o) this.toss(o); this.buckets.set(b, { key, list: L, mesh: this.build(L) }); }
    this.list = list;
  }
  // tiles where lines cross without joining: the later one goes over as a bridge
  crossings(m) {
    const T = new Map(), J = new Set(), out = new Map(), g = m.grid; for (const j of m.juncs.values()) J.add(g.ix(g.wrap(j.x, j.y), j.y));
    for (const s of m.segs.values()) for (const p of s.path) { const i = g.ix(g.wrap(p[0], p[1]), p[1]); if (m.lines[i] < 2 || J.has(i)) continue; let L = T.get(i); if (!L) T.set(i, L = []); if (!L.includes(s)) L.push(s); }
    for (const [, L] of T) { if (L.length < 2) continue; L.sort((a, b) => (b.kind === 'pipe') - (a.kind === 'pipe') || a.id - b.id); let h = 0; for (let i = 1; i < L.length; i++) { h += L[i - 1].kind === 'pipe' ? 0.66 : 0.58; const s = L[i], p = s.path.find((q) => L[0].path.some((w) => w[0] === q[0] && w[1] === q[1])) || s.path[0]; if (!out.has(s.id)) out.set(s.id, []); out.get(s.id).push([p[0], p[1], h]); } }
    return out;
  }
  toss(o) { if (o.mesh) { this.group.remove(o.mesh); o.mesh.geometry.dispose(); } }

  build(L) {
    const S = new Strip(), dark = [0.27, 0.285, 0.31], st = [0.70, 0.71, 0.73], edge = [null, [1, 0.72, 0.36], [0.45, 0.84, 1], [0.86, 0.62, 1]]; let any = false;
    for (const c of L) {
      const s = c.s, q = c.curve, i = c.slot; if (!s.built) continue; any = true;
      if (s.kind === 'pipe') {
        const r = s.tier === 1 ? 0.15 : s.tier === 2 ? 0.20 : 0.25, y = r + 0.10; S.tube(q, y, r, 12, st, 2, i, 1, 0.38); const n = Math.max(1, Math.round(q.len / 2)); for (let k = 0; k <= n; k++) { const d = q.len * k / n; if (d < 0.3 || d > q.len - 0.3) continue; S.slab(q, d, r * 2.7, y + r * 0.3, 0.09, -0.35, dark, 0, i, 0, 0.6); }
        if (s.tier === 3) { for (const a of [-1, 1]) S.face(q, [a * 0.30 - 0.015, 0.09], [a * 0.30 + 0.015, 0.09], edge[3], 4, i, 0, 0.4); }
      } else {
        const W = 0.36, D = 0.29, y = 0.15, t = 0.205; S.face(q, [-W, -0.5], [-W, t], dark, 0, i, 0, 0.55); S.face(q, [-W, t], [-D, t], st, 0, i, 1, 0.4); S.face(q, [-D, t], [-D, y], dark, 0, i, 0, 0.6); S.face(q, [-D, y], [D, y], [0.2, 0.2, 0.2], 1, i, 0, 0.7, 0, 1); S.face(q, [D, y], [D, t], dark, 0, i, 0, 0.6); S.face(q, [D, t], [W, t], st, 0, i, 1, 0.4); S.face(q, [W, t], [W, -0.5], dark, 0, i, 0, 0.55);
        if (q.up.some((v) => v > 0)) S.face(q, [W, 0.03], [-W, 0.03], dark, 0, i, 0, 0.6);
        for (const a of [-1, 1]) S.face(q, a < 0 ? [-W - 0.004, 0.115] : [W + 0.004, 0.15], a < 0 ? [-W - 0.004, 0.15] : [W + 0.004, 0.115], edge[s.tier], 4, i, 0, 0.4);
      }
    }
    if (!any) return null; const m = S.mesh(LineMat.get()); this.group.add(m); return m;
  }

  // what each line holds, for the shader
  feed(dtSim) {
    const D = LineMat.data; for (const [id, i] of this.slots) {
      const s = this.mapOf.segs.get(id); if (!s) continue; const k = i * 8, n = s.n, go = n ? (s.gap[s.head] > 0 || s.jam <= 1) : true, it = n ? s.typ[s.head] : -1; if (go) { D[k + 4] += dtSim * s.spec().speed; if (D[k + 4] > 1000) D[k + 4] -= 1000; }
      D[k + 5] = s.tier; if (it >= 0) { const c = ItemColor[it]; D[k] = c.r; D[k + 1] = c.g; D[k + 2] = c.b; D[k + 3] = Math.min(1, n * BELT_GAP / s.len + 0.25); } else D[k + 3] = 0;
    }
    LineMat.tex.needsUpdate = true;
  }
  dispose() { for (const o of this.buckets.values()) this.toss(o); this.buckets.clear(); this.curves.clear(); if (this.tracks) for (const t of this.tracks.values()) this.dropTrack(t); if (this.wires) { this.group.remove(this.wires); this.wires.geometry.dispose(); this.wires = null; } this.wireKey = null; }

  // ---------------- railways ----------------
  dropTrack(t) { if (t.mesh) { this.group.remove(t.mesh); t.mesh.geometry.dispose(); } }
  refreshTracks(sim, m) {
    const T = this.tracks || (this.tracks = new Map()), seen = new Set();
    for (const l of sim.links.values()) {
      if (!l.path || l.ma !== m.id) continue; seen.add(l.id); let t = T.get(l.id); if (t && t.path === l.path && t.built === l.built) continue; if (t) this.dropTrack(t);
      const g = m.grid, P = l.path.map((p) => g.unitIn(p[0] + 0.5, p[1] + 0.5, p[1])); if (P.length < 2) P.push(g.offset(P[0], 1, 0)); const c = new Curve(this.view, P, 0.02, 0.5, 1); t = { path: l.path, built: l.built, curve: c, mesh: null }; T.set(l.id, t);
      if (l.built) {
        const S = new Strip(), gr = [0.56, 0.54, 0.52], ra = [0.62, 0.62, 0.64]; S.face(c, [-0.62, -0.5], [-0.40, 0.07], gr, 3, 0, 0, 0.9); S.face(c, [-0.40, 0.07], [0.40, 0.07], gr, 3, 0, 0, 0.9, 0, 2); S.face(c, [0.40, 0.07], [0.62, -0.5], gr, 3, 0, 0, 0.9);
        const n = Math.max(1, Math.round(c.len / 0.42)); for (let i = 0; i < n; i++) S.slab(c, (i + 0.5) * c.len / n, 0.72, 0.045, 0.16, 0.062, [0.40, 0.36, 0.33], 5, 0, 0, 0.9);
        for (const x of [-0.24, 0.24]) { S.face(c, [x - 0.025, 0.10], [x - 0.025, 0.165], ra, 0, 0, 1, 0.5); S.face(c, [x - 0.025, 0.165], [x + 0.025, 0.165], [0.86, 0.86, 0.88], 0, 0, 1, 0.2); S.face(c, [x + 0.025, 0.165], [x + 0.025, 0.10], ra, 0, 0, 1, 0.5); }
        t.mesh = S.mesh(LineMat.get()); this.group.add(t.mesh);
      }
    }
    for (const [id, t] of T) if (!seen.has(id)) { this.dropTrack(t); T.delete(id); }
  }

  // ---------------- wires between pylons ----------------
  refreshWires(m) {
    if (this.wireKey === m.wires || !m.wires) return; this.wireKey = m.wires; if (this.wires) { this.group.remove(this.wires); this.wires.geometry.dispose(); this.wires = null; }
    const S = new Strip(), top = (e) => e.type === 'pylon' ? [[-0.36, 2.10, 0], [0.36, 2.10, 0]] : e.type === 'pylon2' ? [[-0.83, 2.97, 0], [0.83, 2.97, 0]] : [[-1.02, 2.36, -1.02], [-1.02, 2.36, -1.02]]; let any = false;
    for (const [p, q] of m.wires) {
      const A = this.view.frameOf(m, p), B = this.view.frameOf(m, q), at = (M, v) => [0, 1, 2].map((k) => M[12 + k] + M[k] * v[0] + M[4 + k] * v[1] + M[8 + k] * v[2]), a = top(p).map((v) => at(A, v)), b = top(q).map((v) => at(B, v));
      const cross = Math.hypot(...U3.sub(a[0], b[0])) + Math.hypot(...U3.sub(a[1], b[1])) > Math.hypot(...U3.sub(a[0], b[1])) + Math.hypot(...U3.sub(a[1], b[0]));
      for (let w = 0; w < 2; w++) { const s = a[w], e = b[cross ? 1 - w : w], L = Math.hypot(...U3.sub(e, s)), n = 9, c = { n, P: new Float32Array(n * 3), S: new Float32Array(n * 3), N: new Float32Array(n * 3), cum: new Float32Array(n) }, up = U3.norm(s), f = U3.norm(U3.sub(e, s)), sd = U3.norm(U3.cross(f, up)), nn = U3.cross(sd, f); for (let i = 0; i < n; i++) { const t = i / (n - 1), sag = 4 * t * (1 - t) * Math.min(1.1, 0.02 * L + 0.004 * L * L) - 4 * t * (1 - t) * L * L / 8 / this.view.R; for (let k = 0; k < 3; k++) { c.P[i * 3 + k] = s[k] + (e[k] - s[k]) * t - up[k] * sag; c.S[i * 3 + k] = sd[k]; c.N[i * 3 + k] = nn[k]; } c.cum[i] = t * L; } S.tube(c, 0, 0.011, 4, [0.30, 0.27, 0.25], 0, 0, 1, 0.5); any = true; }
    }
    if (any) { this.wires = S.mesh(LineMat.get()); this.wires.castShadow = false; this.group.add(this.wires); }
  }
}
const ItemColor = ITEM_KEYS.map((k) => new THREE.Color(ITEMS[k].color));
