'use strict';

// The look of the ground. A world is a cube blown up into a ball: six faces cut
// into pieces, finer pieces near the eye. Color, stones, sand, snow and the
// building grid are worked out per pixel, so close ground stays sharp.

// low, mid, high: colors by height and patch; rock: steep ground; grass: how
// much grows; snow: height it starts at and how far from the poles it reaches
const LOOK = {
  earth: { low: '#7a6244', mid: '#6d5c42', high: '#8a7a62', rock: '#6f6a64', sand: '#c2a878', grass: 0.9, snow: [6.2, 0.80], sea: '#07304a', shallow: '#1f7f86', air: '#5f9be0', airK: 1, dust: '#8a7a62', sky: ['#1a4c9c', '#9cc4ea'], dusk: '#ff9a58' },
  moon: { pock: 1, low: '#5f5d5b', mid: '#7b7875', high: '#979490', rock: '#6d6b69', sand: '#8b8883', grass: 0, snow: [99, 9], dust: '#85827d' },
  mercury: { pock: 1, low: '#5c5049', mid: '#76695f', high: '#a39484', rock: '#655a52', sand: '#8d7e70', grass: 0, snow: [99, 9], dust: '#8a7b6d' },
  ceres: { pock: 0.85, low: '#43423f', mid: '#575652', high: '#75736e', rock: '#4c4b48', sand: '#a9adb0', grass: 0, snow: [99, 9], dust: '#62605c' },
  mars: { pock: 0.45, low: '#6f4632', mid: '#94603f', high: '#b98a62', rock: '#6f4a3a', sand: '#b98a62', grass: 0, snow: [99, 0.93], air: '#c98a5c', airK: 0.42, dust: '#b06c40', sky: ['#8a5a3c', '#d9a878'], dusk: '#7fa8d8' },
  venus: { low: '#b89058', mid: '#d8b880', high: '#efe0b4', air: '#f0d8a0', airK: 0.8, bands: ['#e8d3a0', '#d9bb7c', '#f0e2ba', '#cfae72', '#e6cf98', '#dcc086'], swirl: 0.5, dusk: '#ffb060' },
  jupiter: { bands: ['#b98a62', '#e6d3b4', '#c79a70', '#efe3cc', '#a86f48', '#dcc19c', '#e9dac0', '#b17d56', '#d9b98e'], air: '#e8c79a', airK: 0.6, dust: '#c9a27a', spot: true, swirl: 1, sky: ['#a87d54', '#ecd2a8'], dusk: '#ff9850' },
  saturn: { bands: ['#d8c08a', '#ecdcb0', '#cbb078', '#e6d3a2', '#d3ba84', '#f0e4c0'], air: '#ecd9a8', airK: 0.5, swirl: 0.4, ring: true, dusk: '#ffb060' },
  uranus: { bands: ['#9fd6dd', '#b2e2e6', '#a5dbe2', '#93cdd6'], air: '#b8ecf2', airK: 0.6, swirl: 0.15, dusk: '#d8f4ff' },
  neptune: { bands: ['#3f63c8', '#5b7fe0', '#4a6fd4', '#6a90ea', '#3858b8'], air: '#6f98ff', airK: 0.7, swirl: 0.5, dusk: '#a8c4ff' },
};
const lin = (hex) => new THREE.Color(hex);

class Ground {
  constructor(map, opt) {
    this.map = map; this.land = map.land; this.R = map.R; this.look = LOOK[map.def.body]; this.gas = !!map.def.gas;
    this.group = new THREE.Group(); this.water = new THREE.Group(); this.N = 32;
    this.max = Math.max(1, Math.round(Math.log2(1.5708 * this.R / this.N / 0.45)));
    this.nodes = new Map(); this.queue = []; this.frameNo = 0; this.gridTex(); this.indices();
    this.mat = this.soil(); if (map.def.sea) this.sea = this.ocean();
    if (this.gas) { this.ball = new THREE.Mesh(new THREE.SphereGeometry(this.R - 1.2, 160, 80), GasMat.of(map.def.body)); this.ball.frustumCulled = false; this.group.add(this.ball); return; }
    for (let f = 0; f < 6; f++) this.build(this.node(f, 0, 0, 0));
  }

  // columns of every row, and what each tile is, for the grid shown while building
  gridTex() {
    const g = this.map.grid, c = new Float32Array(g.h); for (let y = 0; y < g.h; y++) c[y] = g.cols[y];
    this.tCols = Tex.make(c, g.h, 1, { format: THREE.RedFormat, type: THREE.FloatType, near: true, wrap: THREE.ClampToEdgeWrapping });
    const far = !this.map.terrain, d = new Uint8Array(far ? 4 : g.n * g.h * 4); if (far) { this.tTile = Tex.make(d, 1, 1, { near: true }); return; } for (let y = 0; y < g.h; y++) for (let x = 0; x < g.cols[y]; x++) d[(y * g.n + x) * 4] = this.map.terrain[g.start[y] + x];
    this.tTile = Tex.make(d, g.n, g.h, { near: true, wrap: THREE.ClampToEdgeWrapping });
  }

  indices() {
    const N = this.N, w = N + 1, I = [], at = (i, j) => j * w + i;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); if ((i + j) & 1) I.push(a, b, d, b, c, d); else I.push(a, b, c, a, c, d); }
    this.flatIndex = new THREE.BufferAttribute(new Uint16Array(I), 1);
    // skirts hide the cracks between pieces of different size
    const S = [], base = w * w; let k = 0; const edge = (p, q) => { S.push(p, base + k, q, q, base + k, base + k + 1); };
    for (let i = 0; i <= N; i++, k++) if (i < N) edge(at(i + 0, 0), at(i + 1, 0)); // south
    for (let j = 0; j <= N; j++, k++) if (j < N) edge(at(N, j), at(N, j + 1));
    for (let i = 0; i <= N; i++, k++) if (i < N) edge(at(N - i, N), at(N - i - 1, N));
    for (let j = 0; j <= N; j++, k++) if (j < N) edge(at(0, N - j), at(0, N - j - 1));
    this.index = new THREE.BufferAttribute(new Uint16Array(I.concat(S)), 1);
    this.skirt = []; for (let i = 0; i <= N; i++) this.skirt.push(at(i, 0)); for (let j = 0; j <= N; j++) this.skirt.push(at(N, j)); for (let i = 0; i <= N; i++) this.skirt.push(at(N - i, N)); for (let j = 0; j <= N; j++) this.skirt.push(at(0, N - j));
  }

  dir(f, a, b) {
    const s = Math.tan(a * 0.7853981634), t = Math.tan(b * 0.7853981634), l = 1 / Math.sqrt(1 + s * s + t * t);
    switch (f) { case 0: return [l, t * l, -s * l]; case 1: return [-l, t * l, s * l]; case 2: return [s * l, l, -t * l]; case 3: return [s * l, -l, t * l]; case 4: return [s * l, t * l, l]; default: return [-s * l, t * l, -l]; }
  }
  node(f, lv, i, j) {
    const key = f * 1e8 + lv * 1e7 + i * 2000 + j; let n = this.nodes.get(key);
    if (!n) { const s = 2 / (1 << lv), a = -1 + s * i, b = -1 + s * j; n = { key, f, lv, i, j, a, b, s, u: this.dir(f, a + s / 2, b + s / 2), size: 1.5708 * this.R / (1 << lv), mesh: null, used: 0, want: false }; this.nodes.set(key, n); }
    return n;
  }

  build(n) {
    const N = this.N, w = N + 1, W = N + 3, R = this.R, L = this.land, g = this.map.grid, dep = this.map.dep, P = new Float64Array(W * W * 3), H = new Float32Array(W * W), st = n.s / N;
    const q = w * w + this.skirt.length, pos = new Float32Array(q * 3), nor = new Int8Array(q * 4), lay = new Uint8Array(q * 4), dp = new Uint8Array(q * 4);
    let low = 9;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const u = this.dir(n.f, n.a + (i - 1) * st, n.b + (j - 1) * st), h = L.height(u), k = j * W + i, r = R + h;
      P[k * 3] = u[0] * r; P[k * 3 + 1] = u[1] * r; P[k * 3 + 2] = u[2] * r; H[k] = h;
      if (i < 1 || j < 1 || i > w || j > w) continue;
      const v = (j - 1) * w + i - 1; if (h < low) low = h;
      pos[v * 3] = P[k * 3]; pos[v * 3 + 1] = P[k * 3 + 1]; pos[v * 3 + 2] = P[k * 3 + 2];
      lay[v * 4] = U.clamp(L.w * 400 + 128, 0, 255); lay[v * 4 + 1] = U.clamp(L.c * 500 + 128, 0, 255); lay[v * 4 + 2] = U.clamp(h * 14 + 60, 0, 255); lay[v * 4 + 3] = 0;
      const [x, y] = dep ? g.locate(u) : [0, 0], it = dep && dep[g.ix(Math.floor(x), Math.min(g.h - 1, Math.floor(y)))];
      if (it) { const m = ITEM_KEYS[it - 1], c = m === 'ore' ? 0 : m === 'ice' ? 1 : m === 'carbon' ? 2 : 3; dp[v * 4 + c] = 255; }
    }
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const k = ((j + 1) * W + i + 1) * 3, a = k - 3, b = k + 3, c = k - W * 3, d = k + W * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = 127 / Math.hypot(nx, ny, nz), v = (j * w + i) * 4;
      nor[v] = nx * l; nor[v + 1] = ny * l; nor[v + 2] = nz * l;
    }
    const drop = 1 - Math.min(0.03, n.size / N * 1.2 / R);
    this.skirt.forEach((s, i) => { const v = w * w + i; for (let k = 0; k < 3; k++) pos[v * 3 + k] = pos[s * 3 + k] * drop; for (let k = 0; k < 4; k++) { nor[v * 4 + k] = nor[s * 4 + k]; lay[v * 4 + k] = lay[s * 4 + k]; dp[v * 4 + k] = dp[s * 4 + k]; } });
    const G = new THREE.BufferGeometry(); G.setIndex(this.index); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true)); G.setAttribute('aLay', new THREE.BufferAttribute(lay, 4, true)); G.setAttribute('aDep', new THREE.BufferAttribute(dp, 4, true));
    const c = new THREE.Vector3(n.u[0] * R, n.u[1] * R, n.u[2] * R); G.boundingSphere = new THREE.Sphere(c, n.size * 0.78 + 7);
    n.mesh = new THREE.Mesh(G, this.mat); n.mesh.receiveShadow = true; n.mesh.castShadow = !!this.cast; n.mesh.visible = false; n.mesh.matrixAutoUpdate = false; this.group.add(n.mesh);
    if (this.sea && low < 0.02) {
      const wp = new Float32Array(w * w * 3), wd = new Float32Array(w * w); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const v = j * w + i, k = (j + 1) * W + i + 1, r = R / (R + H[k]); wp[v * 3] = P[k * 3] * r; wp[v * 3 + 1] = P[k * 3 + 1] * r; wp[v * 3 + 2] = P[k * 3 + 2] * r; wd[v] = -H[k]; }
      const Q = new THREE.BufferGeometry(); Q.setIndex(this.flatIndex); Q.setAttribute('position', new THREE.BufferAttribute(wp, 3)); Q.setAttribute('aDeep', new THREE.BufferAttribute(wd, 1)); Q.boundingSphere = G.boundingSphere;
      n.sea = new THREE.Mesh(Q, this.sea); n.sea.visible = false; n.sea.renderOrder = 1; n.sea.matrixAutoUpdate = false; this.water.add(n.sea);
    }
  }
  // hills throw shadows; whatever is built later follows the same setting
  casts(on) { if (this.cast === on) return; this.cast = on; for (const n of this.nodes.values()) if (n.mesh) n.mesh.castShadow = on; }
  drop(n) { for (const m of [n.mesh, n.sea]) if (m) { m.parent.remove(m); m.geometry.setIndex(null); m.geometry.dispose(); } n.mesh = n.sea = null; }

  // choose pieces for an eye at p; detail is a quality factor
  update(p, detail, budget) {
    if (this.gas) return; this.frameNo++; const l = Math.hypot(p[0], p[1], p[2]), e = p.map((v) => v / l), h = Math.max(0.01, l - this.R), edge = Math.acos(Math.min(1, this.R / Math.max(this.R, l))) + 0.22;
    for (const n of this.nodes.values()) if (n.mesh) { n.mesh.visible = false; if (n.sea) n.sea.visible = false; }
    this.queue.length = 0;
    const far = (n) => { const d = n.u[0] * e[0] + n.u[1] * e[1] + n.u[2] * e[2], a = Math.acos(U.clamp(d, -1, 1)) - n.size * 0.72 / this.R; return a > edge ? -1 : a <= 0 ? h : Math.hypot(h, 2 * Math.sin(a / 2) * this.R); };
    const kids = (n) => { const o = []; for (let q = 0; q < 4; q++) o.push(this.node(n.f, n.lv + 1, n.i * 2 + (q & 1), n.j * 2 + (q >> 1))); return o; };
    const walk = (n) => {
      const d = far(n); n.used = this.frameNo; if (d < 0) return;
      if (n.lv < this.max && d < n.size * 1.35 * detail) {
        const K = kids(n); let ok = true; for (const k of K) if (!k.mesh) { ok = false; this.queue.push([d / k.size, k]); k.used = this.frameNo; }
        if (ok) { for (const k of K) walk(k); return; }
      }
      n.mesh.visible = true; if (n.sea) n.sea.visible = true;
    };
    for (let f = 0; f < 6; f++) walk(this.node(f, 0, 0, 0));
    this.queue.sort((a, b) => a[0] - b[0]);
    const t0 = performance.now(); let made = 0;
    for (const [, n] of this.queue) { if (made && performance.now() - t0 > budget) break; this.build(n); made++; }
    if (this.nodes.size > 420) { const L = [...this.nodes.values()].filter((n) => n.lv > 0 && n.mesh && this.frameNo - n.used > 240).sort((a, b) => a.used - b.used).slice(0, 80); for (const n of L) { this.drop(n); this.nodes.delete(n.key); } }
    return this.queue.length - made;
  }

  dispose() { for (const n of this.nodes.values()) this.drop(n); this.nodes.clear(); this.tCols.dispose(); this.tTile.dispose(); }

  soil() {
    Mat.ready(); const l = this.look, g = this.map.grid, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
    this.u = { uLow: { value: lin(l.low || '#888888') }, uMid: { value: lin(l.mid || '#888888') }, uHigh: { value: lin(l.high || '#888888') }, uRock: { value: lin(l.rock || '#888888') }, uSand: { value: lin(l.sand || '#888888') }, uGrassy: { value: l.grass || 0 }, uSnow: { value: new THREE.Vector2(...(l.snow || [99, 9])) },
      tCols: { value: this.tCols }, tTile: { value: this.tTile }, uRows: { value: g.h }, uGrid: { value: 0 }, uGridAt: { value: new THREE.Vector3(0, 0, 1) }, uGridR: { value: 16 }, uSea: { value: this.map.def.sea ? 1 : 0 }, uPock: { value: l.pock || 0 } };
    return Mat.patch(m, {
      key: 'soil', uniforms: this.u,
      vHead: 'attribute vec4 aLay, aDep; varying vec4 vLay, vDep; varying vec3 vGN;', vEnd: 'vLay = aLay; vDep = aDep; vGN = normal;',
      fHead: `
        uniform sampler2D tSoil, tRock, tSand, tGrass, tNoise, tCols, tTile;
        uniform vec3 uLow, uMid, uHigh, uRock, uSand, uGridAt; uniform float uGrassy, uRows, uGrid, uGridR, uSea, uPock, uPocks, uRelief; uniform vec2 uSnow;
        varying vec4 vLay, vDep; varying vec3 vGN;
        ivec3 maI, miI; float wA, wB; vec3 lbP, lbDx, lbDy; vec3 lbNw; float lbR; vec3 lbE;
        // the two planes that face this ground best
        void planes(vec3 n) { n = abs(n); maI = n.x > n.y && n.x > n.z ? ivec3(0, 1, 2) : n.y > n.z ? ivec3(1, 2, 0) : ivec3(2, 0, 1); ivec3 mi = n.x < n.y && n.x < n.z ? ivec3(0, 1, 2) : n.y < n.z ? ivec3(1, 2, 0) : ivec3(2, 0, 1); int me = 3 - mi.x - maI.x; miI = me == 0 ? ivec3(0, 1, 2) : me == 1 ? ivec3(1, 2, 0) : ivec3(2, 0, 1); vec2 w = vec2(n[maI.x], n[miI.x]); w = clamp((w - 0.5773) / (1.0 - 0.5773), 0.0, 1.0); w = pow(w, vec2(1.2)); float s = w.x + w.y + 1e-4; wA = w.x / s; wB = 1.0 - wA; }
        // color channels in the result, slope added to nw
        vec4 two(sampler2D t, float k, float b, inout vec3 nw) { vec3 p = lbP * k, dx = lbDx * k, dy = lbDy * k; vec4 a = textureGrad(t, vec2(p[maI.y], p[maI.z]), vec2(dx[maI.y], dx[maI.z]), vec2(dy[maI.y], dy[maI.z])), c = wB > 0.02 ? textureGrad(t, vec2(p[miI.y], p[miI.z]), vec2(dx[miI.y], dx[miI.z]), vec2(dy[miI.y], dy[miI.z])) : a; vec2 na = (a.gb * 2.0 - 1.0) * b * wA, nc = (c.gb * 2.0 - 1.0) * b * wB; nw[maI.y] += na.x; nw[maI.z] += na.y; nw[miI.y] += nc.x; nw[miI.z] += nc.y; return a * wA + c * wB; }
        vec3 dice3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
        float mist(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float s = 0.0; for (int k = 0; k < 8; k++) { vec3 o = vec3(k & 1, (k >> 1) & 1, k >> 2), w = mix(1.0 - f, f, o); s += dice3(i + o).x * w.x * w.y * w.z; } return s; }
        // round pits with raised rims: bends the normal, returns height (x) and pale thrown dust (y)
        vec2 pocks(vec3 p, float size, float px, inout vec3 nd) {
          float seen = 1.0 - smoothstep(0.07, 0.22, px / size); if (seen <= 0.0) return vec2(0.0); p /= size; vec3 b = floor(p - 0.5); vec2 s = vec2(0.0);
          for (int k = 0; k < 8; k++) { vec3 c = b + vec3(k & 1, (k >> 1) & 1, k >> 2), r = dice3(c + size * 7.0), m = c + 0.5 + (r - 0.5) * 0.5 - p; float R = 0.11 + 0.20 * r.x * r.x, d = length(m), q = d / R; if (q > 2.2) continue; float fresh = smoothstep(0.55, 1.0, r.y), out_ = exp(-(q - 1.0) * 3.2) * smoothstep(2.2, 1.5, q), slope = q < 1.0 ? 1.5 * q * q * smoothstep(0.12, 0.6, q) : -0.75 * out_; nd += m / max(d, 1e-4) * slope * (0.45 + 0.55 * fresh) * seen; s += vec2(q < 1.0 ? (q * q - 1.0) * 0.8 + 0.35 * q * q : 0.35 * out_, q > 0.9 ? out_ * fresh : 0.0) * seen; }
          return s;
        }`,
      fColor: `
        lbP = vWP; lbDx = dFdx(vWP); lbDy = dFdy(vWP); vec3 gn = normalize(vGN), up = normalize(vWP); planes(gn); float px = length(fwidth(vWP));
        // look along the ray into the ground until it meets the stones
        if (uRelief > 0.5 && px < 0.045) {
          vec3 e = normalize(uEye - vWP); float nv = max(0.22, dot(e, gn)); vec3 go = -(e - gn * dot(e, gn)) / nv * 0.11 * (1.0 - smoothstep(0.018, 0.045, px)); float n = uRelief, h0 = 1.0, a = 0.0; vec2 du = vec2(lbDx[maI.y], lbDx[maI.z]) * 0.23, dv = vec2(lbDy[maI.y], lbDy[maI.z]) * 0.23;
          for (float i = 1.0; i <= n; i++) { float k = i / n; vec3 p = (vWP + go * k) * 0.23; float h = textureGrad(tSoil, vec2(p[maI.y], p[maI.z]), du, dv).r, gap = h - (1.0 - k); if (gap >= 0.0) { a = k - gap / max(1e-4, gap + h0) / n; break; } h0 = -gap; a = k; }
          lbP = vWP + go * a;
        }
        vec3 z = vec3(0.0), nSoil = vec3(0.0), nRock = vec3(0.0), nTop = vec3(0.0);
        vec4 so = two(tSoil, 0.23, 1.0, nSoil), ma = two(tNoise, 0.0093, 0.0, z), mb = two(tNoise, 0.041, 0.0, z), rk = two(tRock, 0.115, 0.62, nRock), r2 = two(tRock, 0.41, 0.55, nRock); rk = vec4(mix(rk.r, r2.r, 0.42));
        float h = (vLay.z * 255.0 - 60.0) / 14.0, wet = (vLay.x * 255.0 - 128.0) / 400.0, crag = (vLay.y * 255.0 - 128.0) / 500.0, slope = 1.0 - dot(gn, up), lat = abs(up.y);
        // broad patches first, then grain
        float patch_ = ma.r * 0.62 + mb.r * 0.38; vec2 pit = vec2(0.0); vec3 nPit = vec3(0.0);
        // far off, the repeats of the soil picture would show
        if (uPock > 0.0) so = mix(so, vec4(0.47, 0.5, 0.5, 0.45), smoothstep(0.02, 0.10, px) * 0.85);
        if (uPock > 0.0) { patch_ = patch_ * 0.45 + 0.55 * (0.5 + (mist(vWP * 0.021) * 0.55 + mist(vWP * 0.057 + 9.0) * 0.3 + mist(vWP * 0.16 + 5.0) * 0.15 - 0.5) * 1.5); mb = vec4(mix(mb.rgb, vec3(mist(vWP * 0.11 + 3.0)), smoothstep(0.06, 0.25, px) * 0.8), mb.a); float S = 34.0; for (float i = 0.0; i < uPocks; i++) { pit += pocks(vWP, S, px, nPit) * vec2(1.0, 1.0 - i * 0.2); S *= 0.31; } pit *= uPock; } vec3 c = mix(uLow, uMid, smoothstep(0.30, 0.52, patch_)); c = mix(c, uHigh, smoothstep(0.52, 0.76, patch_ + clamp(h, 0.0, 6.0) * 0.02));
        c *= mix(0.62, 1.30, so.r) * mix(0.86, 1.12, mb.g); float rough = mix(0.98, 0.84, so.a * 0.5); vec3 nd = nSoil * 0.85;
        // pebbles stand out from the soil
        c = mix(c, uRock * (0.7 + 0.9 * so.r), smoothstep(0.62, 0.8, so.a) * 0.55);
        c *= 1.0 + clamp(pit.x, -0.7, 0.5) * 0.45; c = mix(c, uHigh * 1.45, clamp(pit.y, 0.0, 1.0) * 0.55);
        float grassy = 0.0;
        if (uGrassy > 0.0) {
          vec4 gr = two(tGrass, 0.31, 1.0, nTop); float dry = smoothstep(0.50, 0.72, ma.b + (mb.b - 0.5) * 0.3);
          grassy = uGrassy * smoothstep(0.20, 0.40, patch_ + (so.r - 0.5) * 0.25 + (mb.g - 0.5) * 0.35) * (1.0 - smoothstep(0.05, 0.13, slope)) * smoothstep(0.30, 0.75, h) * (1.0 - smoothstep(3.0, 5.0, h)) * (1.0 - smoothstep(0.80, 0.93, lat));
          vec3 g1 = mix(vec3(0.055, 0.115, 0.028), vec3(0.130, 0.155, 0.045), mb.r), g2 = vec3(0.250, 0.205, 0.085); c = mix(c, mix(g1, g2, dry) * mix(0.45, 1.55, gr.r), grassy); nd = mix(nd, nTop * 0.9, grassy); rough = mix(rough, 0.92, grassy);
        }
        // sand by the water and in hollows
        if (uSea > 0.5) { vec3 ns = vec3(0.0); vec4 sa = two(tSand, 0.17, 1.0, ns); float b = (1.0 - smoothstep(0.22, 0.60, h + (mb.r - 0.5) * 0.5)); c = mix(c, uSand * mix(0.72, 1.18, sa.r), b); nd = mix(nd, ns * 0.55, b); float damp = 1.0 - smoothstep(0.02, 0.20, h); c *= mix(1.0, 0.52, damp); rough = mix(rough, 0.42, damp * 0.8); }
        // bare rock where it is steep or high
        float steep = clamp(smoothstep(0.045, 0.13, slope + (rk.r - 0.5) * 0.06) + smoothstep(0.02, 0.10, crag) * smoothstep(0.02, 0.07, slope + (rk.r - 0.5) * 0.04), 0.0, 1.0);
        vec3 rc = mix(uRock, mix(uMid, uHigh, mb.g), 0.35) * mix(0.38, 1.45, rk.r) * mix(0.8, 1.2, ma.g); c = mix(c, rc, steep); nd = mix(nd, nRock * 1.25, steep); rough = mix(rough, 0.86, steep);
        // what can be dug here
        vec4 dw = vDep * smoothstep(0.18, 0.55, vDep + (so.a - 0.5) * 0.7 + (mb.g - 0.5) * 0.5); float metal = 0.0;
        c = mix(c, vec3(0.36, 0.135, 0.062) * mix(0.55, 1.5, rk.r), dw.x * 0.86); metal = max(metal, dw.x * smoothstep(0.62, 0.8, rk.r) * 0.75); rough = mix(rough, 0.52, dw.x * 0.7);
        c = mix(c, vec3(0.52, 0.70, 0.80) * mix(0.72, 1.15, rk.r), dw.y * 0.92); rough = mix(rough, 0.24, dw.y * 0.85);
        c = mix(c, vec3(0.022, 0.022, 0.026) * mix(0.5, 1.9, rk.r), dw.z * 0.94); rough = mix(rough, 0.48, dw.z * 0.8);
        c = mix(c, vec3(0.20, 0.10, 0.34) * mix(0.55, 1.6, rk.r), dw.w * 0.80); rough = mix(rough, 0.36, dw.w * 0.7); nd = mix(nd, nRock, clamp(dw.x + dw.y + dw.z + dw.w, 0.0, 1.0) * 0.7);
        // snow and polar frost
        float sn = max(smoothstep(uSnow.x, uSnow.x + 1.6, h + (mb.r - 0.5) * 3.0 + (so.r - 0.5)), smoothstep(uSnow.y, uSnow.y + 0.07, lat + (ma.r - 0.5) * 0.16 + (mb.r - 0.5) * 0.06)) * (1.0 - smoothstep(0.16, 0.34, slope)); c = mix(c, vec3(0.80, 0.86, 0.93) * mix(0.9, 1.05, so.r), sn); nd *= 1.0 - sn * 0.7; rough = mix(rough, 0.55, sn);
        float fade = 1.0 / (1.0 + px * px * 9.0); nd = nd * mix(uPock > 0.0 ? 0.0 : 0.25, 1.0, fade) + nPit * 0.85 * uPock * (1.0 - steep * 0.6);
        lbNw = normalize(gn + (nd - gn * dot(nd, gn))); lbR = rough; lbE = vec3(0.0);
        c *= mix(1.0, 0.72 + 0.28 * so.r, fade);
        if (uGrid > 0.001) {
          float row = acos(clamp(up.y, -1.0, 1.0)) * uRows / 3.14159265, r0 = clamp(floor(row), 0.0, uRows - 1.0), n0 = texelFetch(tCols, ivec2(int(r0), 0), 0).r, nN = texelFetch(tCols, ivec2(int(max(0.0, r0 - 1.0)), 0), 0).r, nS = texelFetch(tCols, ivec2(int(min(uRows - 1.0, r0 + 1.0)), 0), 0).r;
          float lo = atan(up.x, up.z); if (lo < 0.0) lo += 6.2831853; float col = lo * n0 / 6.2831853, wd = 6.2831853 * uRows / 3.14159265 * sin(acos(up.y)) / n0, fx = fract(col), fy = row - r0;
          float ex = min(fx, 1.0 - fx) * wd, eyN = fy, eyS = 1.0 - fy, aa = max(px * 0.8, 0.010), near_ = 1.0 - smoothstep(uGridR * 0.45, uGridR, distance(up, uGridAt) * length(vWP));
          float ln = max(1.0 - smoothstep(aa, aa * 2.2, ex), 1.0 - smoothstep(aa, aa * 2.2, min(eyN, eyS))), sh = max(nN != n0 ? 1.0 - smoothstep(aa * 2.2, aa * 4.5, eyN) : 0.0, nS != n0 ? 1.0 - smoothstep(aa * 2.2, aa * 4.5, eyS) : 0.0);
          float bad = step(0.001, texelFetch(tTile, ivec2(int(mod(floor(col), n0)), int(r0)), 0).r);
          float a = uGrid * (near_ * (ln * 0.26 + 0.03) + sh * 0.75 * max(near_, 0.25)); vec3 gc = sh > 0.4 ? vec3(1.0, 0.66, 0.25) : bad > 0.5 ? vec3(1.0, 0.18, 0.12) : vec3(0.55, 0.85, 1.0);
          lbE += gc * a * 0.55; c = mix(c, gc * 0.5, clamp(a * 0.45 + bad * near_ * uGrid * 0.16, 0.0, 1.0)); }
        diffuseColor.rgb = c;`,
      fRough: 'roughnessFactor = lbR;', fMetal: 'metalnessFactor = metal;', fNormal: 'normal = normalize((viewMatrix * vec4(lbNw, 0.0)).xyz);', fGlow: 'totalEmissiveRadiance = lbE;',
      fAO: 'float cav = mix(1.0, 0.55 + 0.45 * smoothstep(0.1, 0.55, mix(so.r, rk.r, steep)), 0.7); reflectedLight.indirectDiffuse *= cav; reflectedLight.indirectSpecular *= cav * 0.6;',
    });
  }

  ocean() {
    const l = this.look, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0, transparent: true });
    return Mat.patch(m, {
      key: 'sea', uniforms: { uSeaC: { value: lin(l.sea) }, uShal: { value: lin(l.shallow) } }, vHead: 'attribute float aDeep; varying float vDeep;', vNormal: 'objectNormal = normalize(position);', vEnd: 'vDeep = aDeep;',
      fHead: `uniform sampler2D tNoise, tSand; uniform vec3 uSeaC, uShal; varying float vDeep; float lbFoam;
        vec3 wave(vec3 p, vec3 n, float k, vec3 mv) { vec3 a = abs(n); vec3 q = p * k + mv; vec2 uv = a.y > a.x && a.y > a.z ? q.xz : a.x > a.z ? q.zy : q.xy; vec2 t = texture2D(tNoise, uv).gb * 2.0 - 1.0; return a.y > a.x && a.y > a.z ? vec3(t.x, 0.0, t.y) : a.x > a.z ? vec3(0.0, t.y, t.x) : vec3(t.x, t.y, 0.0); }`,
      fColor: `vec3 up = normalize(vWP); float px = length(fwidth(vWP)), T = uTime;
        float deep = max(0.0, vDeep), tn = 1.0 - exp(-deep * 1.1); vec3 c = mix(uShal, uSeaC, tn);
        float sw = texture2D(tNoise, (abs(up.y) > 0.7 ? vWP.xz : abs(up.x) > 0.7 ? vWP.zy : vWP.xy) * 0.11 + T * 0.006).r;
        float band = sin(deep * 16.0 - T * 1.3 + sw * 7.0), foam = (1.0 - smoothstep(0.02, 0.16, deep)) * smoothstep(0.35, 0.8, sw + 0.25) + (1.0 - smoothstep(0.1, 0.42, deep)) * smoothstep(0.72, 0.98, band * 0.5 + 0.5) * smoothstep(0.4, 0.7, sw); lbFoam = clamp(foam, 0.0, 1.0) * (1.0 - smoothstep(0.3, 1.5, px));
        c = mix(c, vec3(0.75, 0.85, 0.88), lbFoam * 0.8); diffuseColor = vec4(c, mix(0.30, 0.97, smoothstep(0.0, 1.1, deep)) + lbFoam * 0.5);`,
      fRough: 'roughnessFactor = mix(0.06 + min(0.30, px * 0.16), 0.7, lbFoam);',
      fNormal: 'float wf = 1.0 / (1.0 + px * 2.2); vec3 wn = up + (wave(vWP, up, 0.085, vec3(T * 0.010, T * 0.007, -T * 0.008)) * 0.10 + wave(vWP, up, 0.31, vec3(-T * 0.022, T * 0.017, T * 0.02)) * 0.09) * wf; normal = normalize((viewMatrix * vec4(normalize(wn), 0.0)).xyz);',
    });
  }
}

// banded clouds of the giant planets, and of Venus
const GasMat = {
  list: new Map(),
  of(body) {
    if (this.list.has(body)) return this.list.get(body); Mat.ready(); const l = LOOK[body], B = l.bands.map(lin);
    const d = new Float32Array(B.length * 4); B.forEach((c, i) => { d[i * 4] = c.r; d[i * 4 + 1] = c.g; d[i * 4 + 2] = c.b; d[i * 4 + 3] = 1; });
    const t = Tex.make(d, B.length, 1, { type: THREE.FloatType, wrapT: THREE.ClampToEdgeWrapping, flat: true }), m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
    Mat.patch(m, { key: 'gas', uniforms: { tBand: { value: t }, uNB: { value: B.length }, uSwirl: { value: l.swirl }, uSpot: { value: l.spot ? 1 : 0 } }, vHead: 'varying vec3 vOb;', vEnd: 'vOb = position;',
      fHead: `uniform sampler2D tBand, tNoise; uniform float uNB, uSwirl, uSpot; varying vec3 vOb;
        float n3(vec3 p) { vec3 a = abs(normalize(p)); a = pow(a, vec3(4.0)); a /= a.x + a.y + a.z; return texture2D(tNoise, p.zy).r * a.x + texture2D(tNoise, p.xz).r * a.y + texture2D(tNoise, p.xy).r * a.z; }`,
      fColor: `vec3 u = normalize(vOb); float la = asin(u.y), dr = sin(la * 9.0) * uTime * 0.0012; vec3 q = vec3(u.x * cos(dr) - u.z * sin(dr), u.y, u.x * sin(dr) + u.z * cos(dr));
        float w1 = n3(q * vec3(0.55, 2.0, 0.55)) - 0.5, w2 = n3(q * vec3(1.7, 6.0, 1.7) + w1 * 0.5) - 0.5, w3 = n3(q * vec3(5.0, 15.0, 5.0) + w2 * 0.4) - 0.5;
        float s = la * 2.9 + (w1 * 0.55 + w2 * 0.32 + w3 * 0.10) * uSwirl * (0.6 + 0.6 * cos(la * 12.0)); float spot = 0.0;
        if (uSpot > 0.5) { vec2 d = vec2((atan(q.x, q.z) - 0.6) * 1.0, (la + 0.36) * 2.1); float r = length(d) / 0.30; spot = 1.0 - smoothstep(0.72, 1.0, r); s += (1.0 - smoothstep(0.8, 1.7, r)) * 0.35 * sin(r * 5.0); }
        vec3 c = texture2D(tBand, vec2(s, 0.5)).rgb; c *= 0.86 + 0.55 * w3 * uSwirl + 0.30 * w2; if (uSpot > 0.5) c = mix(c, vec3(0.52, 0.17, 0.08) * (0.9 + 0.9 * w3), spot * 0.85);
        c = mix(c, c * vec3(0.74, 0.78, 0.86), smoothstep(0.9, 1.35, abs(la))); diffuseColor.rgb = c;` });
    this.list.set(body, m); return m;
  },
};
