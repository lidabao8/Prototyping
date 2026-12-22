'use strict';

// Draws Mercury while it is taken apart. The columns of the rules are spread onto
// two maps (longitude by latitude) a few times a second. A dense ball is moved in
// and out by the first; color, layers and light are worked out per pixel. Craters
// are made once, on the graphics card, into a cube map.

const PLANET_W = 512, PLANET_H = 256;

const PLANET_NOISE = `
  uint hu(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v.x ^ v.z; }
  float h1(ivec3 p) { return float(hu(uvec3(p + 32768)) >> 8u) / 16777216.0; }
  vec3 h3(ivec3 p) { uvec3 v = uvec3(p + 32768) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3(v >> 8u) / 16777216.0; }
  float vn(vec3 p) { ivec3 i = ivec3(floor(p)); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h1(i), h1(i + ivec3(1, 0, 0)), f.x), mix(h1(i + ivec3(0, 1, 0)), h1(i + ivec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + ivec3(0, 0, 1)), h1(i + ivec3(1, 0, 1)), f.x), mix(h1(i + ivec3(0, 1, 1)), h1(i + ivec3(1, 1, 1)), f.x), f.y), f.z); }
  float fb(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * vn(p); p = p * 2.03 + 11.3; a *= 0.5; } return v / 0.97; }
`;
const PLANET_MAPS = `
  uniform sampler2D tA, tB;
  vec2 uvOf(vec3 d) { return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, acos(clamp(d.y, -1.0, 1.0)) * 0.31830989); }
`;

class MercPlanet {
  constructor(sim, quality) {
    this.q = quality;
    this.group = new THREE.Group();
    this.spread();
    const N = PLANET_W * PLANET_H, mk = (d) => {
      const t = new THREE.DataTexture(d, PLANET_W, PLANET_H, THREE.RGBAFormat, THREE.FloatType);
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
    };
    this.A = new Float32Array(N * 4); this.B = new Float32Array(N * 4);  // slope (3) and height; heat, metal, depth of rock, glow nearby
    this.tA = mk(this.A); this.tB = mk(this.B);
    this.fa = new Float32Array(Columns.n * 4); this.fb = new Float32Array(Columns.n * 4);
    this.glow = new Float32Array(Columns.n); this.near = new Float32Array(Columns.n);
    this.row = -1; this.wait = 0; this.sim = null;
    this.u = {
      tA: { value: this.tA }, tB: { value: this.tB }, tC: { value: null }, tSoil: { value: Tex.get('soil') }, tRock: { value: Tex.get('rock') },
      uSun: { value: new THREE.Vector3(1, 0, 0) }, uTime: { value: 0 }, uHeat: { value: 0 }, uMetal: { value: 0 }, uMass: { value: 1 }, uPx: { value: 1 / this.q.cube },
    };
    this.mesh = new THREE.Mesh(MercPlanet.ball(this.q.ground), this.material());
    this.mesh.frustumCulled = false;
    this.mesh.onBeforeRender = (r) => { if (!this.baked) this.bake(r); };
    this.group.add(this.mesh);
    this.all(sim);
  }

  // q holds the settings of gfx.js. Only what changed is made again
  quality(q) {
    const was = this.q; this.q = q; this.u.uPx.value = 1 / q.cube;
    if (q.ground !== was.ground) { this.mesh.geometry.dispose(); this.mesh.geometry = MercPlanet.ball(q.ground); }
    if (q.cube !== was.cube && this.baked) { this.baked = false; const old = this.cube; if (old) old.dispose(); }
    if (q.hills !== was.hills || q.relief !== was.relief) { this.mesh.material.dispose(); this.mesh.material = this.material(); }
  }

  // a cube blown up into a ball, edges shared so that no gaps can open
  static ball(n) {
    const pos = [], idx = [], ids = new Map();
    const F = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
    for (const [c, a, b] of F) {
      const at = (i, j) => {
        const s = 2 * i - n, t = 2 * j - n, k = [0, 1, 2].map(m => c[m] * n + a[m] * s + b[m] * t), key = ((k[0] + n) * 1024 + k[1] + n) * 1024 + k[2] + n;
        let q = ids.get(key);
        if (q === undefined) { q = pos.length / 3; ids.set(key, q); const v = V3.norm(k.map(x => Math.tan(x / n * Math.PI / 4))); pos.push(v[0], v[1], v[2]); }
        return q;
      };
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = at(i, j), q = at(i + 1, j), r = at(i + 1, j + 1), s = at(i, j + 1); if ((i + j) & 1) idx.push(p, q, r, p, r, s); else idx.push(p, q, s, q, r, s); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    return g;
  }

  // ---------------- from columns to maps ----------------
  // seven columns with weights for every point of the maps, worked out once
  spread() {
    if (MercPlanet.table) { this.t = MercPlanet.table; return; }
    const n = Columns.n, E = Columns.edges, P = Columns.pos, nb = new Int32Array(n * 6).fill(-1), cnt = new Uint8Array(n);
    for (let e = 0; e < E.length; e += 2) { const a = E[e], b = E[e + 1]; nb[a * 6 + cnt[a]++] = b; nb[b * 6 + cnt[b]++] = a; }
    const N = PLANET_W * PLANET_H, id = new Uint16Array(N * 7), wt = new Float32Array(N * 7), R2 = (1.38 * 0.0385) ** 2;
    let c = 0;
    for (let y = 0; y < PLANET_H; y++) for (let x = 0; x < PLANET_W; x++) {
      const [dx, dy, dz] = MercPlanet.dirAt(x, y);
      for (let go = true; go;) { // walk to the nearest column
        go = false; let best = P[c * 3] * dx + P[c * 3 + 1] * dy + P[c * 3 + 2] * dz;
        for (let k = 0, o = c; k < 6; k++) { const q = nb[o * 6 + k]; if (q < 0) continue; const v = P[q * 3] * dx + P[q * 3 + 1] * dy + P[q * 3 + 2] * dz; if (v > best + 1e-9) { best = v; c = q; go = true; } }
      }
      const o = (y * PLANET_W + x) * 7; let sum = 0;
      for (let k = 0; k < 7; k++) {
        const q = k ? nb[c * 6 + k - 1] : c; if (q < 0) { id[o + k] = c; continue; }
        const d2 = 2 - 2 * (P[q * 3] * dx + P[q * 3 + 1] * dy + P[q * 3 + 2] * dz), v = Math.max(0, 1 - d2 / R2);
        id[o + k] = q; wt[o + k] = v * v; sum += v * v;
      }
      for (let k = 0; k < 7; k++) wt[o + k] /= sum;
    }
    // slopes come from the six neighbors
    this.t = MercPlanet.table = { nb, cnt, id, wt };
  }
  static dirAt(x, y) { const a = ((x + 0.5) / PLANET_W - 0.5) * Math.PI * 2, b = (y + 0.5) / PLANET_H * Math.PI, s = Math.sin(b); return [Math.cos(a) * s, Math.cos(b), Math.sin(a) * s]; }

  gather(sim) {
    const n = Columns.n, P = Columns.pos, { nb, cnt } = this.t, r = sim.r, fa = this.fa, fb = this.fb, g = this.glow, near = this.near;
    const small = 1 - U.clamp(sim.mass / 0.5, 0, 1);
    for (let i = 0; i < n; i++) {
      const R = r[i]; let sx = 0, sy = 0, sz = 0, d2 = 0;
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
      for (let k = 0; k < cnt[i]; k++) {
        const q = nb[i * 6 + k], dx = P[q * 3] - x, dy = P[q * 3 + 1] - y, dz = P[q * 3 + 2] - z, d = r[q] - R;
        sx += dx * d; sy += dy * d; sz += dz * d; d2 += dx * dx + dy * dy + dz * dz;
      }
      const f = 2 / d2, out = (sx * x + sy * y + sz * z); // two directions share the spread
      fa[i * 4] = (sx - out * x) * f; fa[i * 4 + 1] = (sy - out * y) * f; fa[i * 4 + 2] = (sz - out * z) * f; fa[i * 4 + 3] = R;
      const core = Math.cbrt(Math.max(0, sim.core[i] / sim.kc)), deep = R - core;
      fb[i * 4] = sim.heat[i];
      fb[i * 4 + 1] = deep > 0.002 ? sim.ore[i] / Math.max(1e-9, sim.rock[i]) : MERC.CORE_METAL;
      fb[i * 4 + 2] = deep;
      g[i] = U.clamp(1 - deep / 0.02, 0, 1) * (0.55 + 0.45 * Math.min(1.5, sim.heat[i]) + 0.4 * small);
    }
    // light from hot ground reaches what is beside it
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < n; i++) { let s = g[i] * 2; for (let j = 0; j < cnt[i]; j++) s += (k ? near : g)[nb[i * 6 + j]]; near[i] = s / (cnt[i] + 2); }
    }
    for (let i = 0; i < n; i++) fb[i * 4 + 3] = near[i];
  }
  rows(from, to) {
    const { id, wt } = this.t, A = this.A, B = this.B, fa = this.fa, fb = this.fb;
    for (let i = from * PLANET_W, e = to * PLANET_W; i < e; i++) {
      let a = 0, b = 0, c = 0, d = 0, p = 0, q = 0, r = 0, s = 0;
      for (let k = i * 7, l = k + 7; k < l; k++) {
        const w = wt[k]; if (w === 0) continue; const j = id[k] * 4;
        a += fa[j] * w; b += fa[j + 1] * w; c += fa[j + 2] * w; d += fa[j + 3] * w; p += fb[j] * w; q += fb[j + 1] * w; r += fb[j + 2] * w; s += fb[j + 3] * w;
      }
      const o = i * 4; A[o] = a; A[o + 1] = b; A[o + 2] = c; A[o + 3] = d; B[o] = p; B[o + 1] = q; B[o + 2] = r; B[o + 3] = s;
    }
  }
  all(sim) { this.sim = sim; this.seen = sim.time; this.gather(sim); this.rows(0, PLANET_H); this.tA.needsUpdate = this.tB.needsUpdate = true; this.row = -1; }

  update(sim, o) {
    this.group.visible = !sim.gone;
    if (sim !== this.sim || sim.time < this.seen) this.all(sim);
    // one eighth of the maps per frame
    this.wait -= o.dt || 0.016;
    if (this.row < 0 && this.wait <= 0 && sim.time !== this.seen) { this.wait = 0.125; this.seen = sim.time; this.gather(sim); this.row = 0; }
    else if (this.row >= 0) {
      this.rows(this.row, this.row + PLANET_H / 8); this.row += PLANET_H / 8;
      if (this.row >= PLANET_H) { this.row = -1; this.tA.needsUpdate = this.tB.needsUpdate = true; }
    }
    const u = this.u, k = Math.min(1, (o.dt || 0.016) * 6);
    u.uSun.value.set(...(o.sun || sim.sun)); u.uTime.value = (o.time || 0) % 3600; u.uMass.value = sim.mass;
    u.uHeat.value += ((o.overlay === 'heat' ? 1 : 0) - u.uHeat.value) * k; u.uMetal.value += ((o.overlay === 'metal' ? 1 : 0) - u.uMetal.value) * k;
  }

  // ---------------- asking about the ground ----------------
  radius(d) {
    let x = (Math.atan2(d[2], d[0]) / (Math.PI * 2) + 0.5) * PLANET_W - 0.5, y = Math.acos(U.clamp(d[1], -1, 1)) / Math.PI * PLANET_H - 0.5;
    y = U.clamp(y, 0, PLANET_H - 1.001); const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const at = (i, j) => this.A[(j * PLANET_W + (i + PLANET_W) % PLANET_W) * 4 + 3];
    return 100 * U.lerp(U.lerp(at(x0, y0), at(x0 + 1, y0), fx), U.lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), fx), fy);
  }
  pick(ray) {
    if (this.sim && this.sim.gone) return null;
    const o = ray.origin, v = ray.direction, b = o.x * v.x + o.y * v.y + o.z * v.z, c = o.x * o.x + o.y * o.y + o.z * o.z - 100.6 * 100.6, q = b * b - c;
    if (q <= 0) return null;
    const s = Math.sqrt(q), end = -b + s; let t = Math.max(0, -b - s), was = t;
    if (end < 0) return null;
    const over = (t) => { const p = [o.x + v.x * t, o.y + v.y * t, o.z + v.z * t], l = Math.hypot(p[0], p[1], p[2]) || 1; return l - this.radius([p[0] / l, p[1] / l, p[2] / l]); };
    for (let i = 0; i < 400 && t <= end; i++) {
      const h = over(t);
      if (h <= 0) {
        let lo = was, hi = t; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (over(m) > 0) lo = m; else hi = m; }
        return V3.norm([o.x + v.x * hi, o.y + v.y * hi, o.z + v.z * hi]);
      }
      was = t; t += Math.max(0.25, h * 0.35);
    }
    return null;
  }

  // ---------------- craters, once ----------------
  bake(r) {
    this.baked = true;
    const N = this.q.cube, rt = new THREE.WebGLCubeRenderTarget(N, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    const m = new THREE.ShaderMaterial({
      uniforms: { uF: { value: 0 } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `precision highp int; varying vec2 vQ; uniform int uF; ${PLANET_NOISE}
        // x height, y brightness. One size of craters: at most one to a cell
        vec2 pits(vec3 d, float f, float keep, float seed) {
          vec3 p = d * f; ivec3 c = ivec3(floor(p)); vec2 o = vec2(0.0);
          for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
            ivec3 q = c + ivec3(i, j, k); vec3 a = h3(q + int(seed) * 97), b = h3(q + int(seed) * 97 + 411); vec3 m = vec3(q) + a; float l = length(m);
            if (b.x > keep || abs(l - f) > 0.5) continue;
            float young = step(b.z, 0.10) * step(f, 40.0), R = mix(0.16, 0.62, b.y * b.y * b.y) * mix(1.0, 0.45, young), e = distance(p, m * f / l) / R;
            if (e * R > 1.0) continue;
            vec3 w = p - m * f / l; float wob = (vn(d * f * 2.2 + 7.0) - 0.5) * 0.24 + (vn(d * f * 6.0) - 0.5) * 0.1; e *= 1.0 + wob;
            float old = b.z, dep = R / f * mix(0.16, 0.05, old), floorr = -0.72, bowl = max(e * e * 1.25 - 1.0, floorr + 0.05 * e);
            float h = e < 1.0 ? mix(bowl, 0.30, pow(clamp((e - 0.76) / 0.24, 0.0, 1.0), 1.7)) : 0.30 * exp(-(e - 1.0) * 4.6);
            h += (R > 0.42 ? 0.42 : 0.0) * exp(-e * e * 42.0);                      // middle peak
            h -= e < 1.0 ? 0.08 * smoothstep(0.62, 0.66, e) * (1.0 - smoothstep(0.76, 0.80, e)) : 0.0; // slumped steps
            o.x += h * dep * (1.0 - smoothstep(3.0, 3.6, e));
            // young ones throw bright rays
            if (young > 0.5) { vec3 n = m / l, tx = normalize(cross(n, vec3(0.31, 0.9, 0.2))), ty = cross(n, tx); float an = atan(dot(w, ty), dot(w, tx));
              an += (vn(d * f * 3.0) - 0.5) * 0.35; float ray = pow(vn(vec3(cos(an) * 7.0, sin(an) * 7.0, a.x * 40.0)), 4.0) * 2.0 + pow(vn(vec3(cos(an) * 21.0, sin(an) * 21.0, a.y * 40.0)), 5.0) * 2.2;
              ray *= 0.35 + 1.1 * fb(d * f * 5.0);                                   // rays are broken up into patches
              o.y += (0.45 + 3.0 * (0.10 - old)) * (exp(-max(0.0, e - 1.0) * 2.6) * 0.40 + ray * smoothstep(0.9, 1.4, e) * exp(-e * 0.34)) * (1.0 - smoothstep(0.45, 0.98, e * R)); }
            else o.y -= e < 0.75 ? 0.07 * (1.0 - e) : 0.0;
          }
          return o;
        }
        void main() {
          vec2 q = vQ; vec3 d = uF == 0 ? vec3(1.0, -q.y, -q.x) : uF == 1 ? vec3(-1.0, -q.y, q.x) : uF == 2 ? vec3(q.x, 1.0, q.y) : uF == 3 ? vec3(q.x, -1.0, -q.y) : uF == 4 ? vec3(q.x, -q.y, 1.0) : vec3(-q.x, -q.y, -1.0);
          d = normalize(d); vec3 w = d + 0.05 * (vec3(vn(d * 6.0), vn(d * 6.0 + 9.0), vn(d * 6.0 + 21.0)) - 0.5);
          float plain = smoothstep(0.52, 0.60, fb(w * 2.1 + 4.0));          // smooth lava plains, fewer craters
          vec2 o = pits(d, 3.3, 0.55, 1.0) + pits(d, 7.0, 0.6, 2.0) + (pits(d, 15.0, 0.62, 3.0) + pits(d, 33.0, 0.65, 4.0)) * mix(1.0, 0.45, plain) + pits(d, 74.0, 0.6, 5.0) * mix(1.0, 0.5, plain) + pits(d, 160.0, 0.5, 6.0) * mix(1.0, 0.55, plain);
          float n = fb(d * 11.0), m = fb(d * 48.0);
          o.x += (n - 0.5) * 0.0075 * mix(1.0, 0.25, plain) + (m - 0.5) * 0.0022;
          // long wrinkles where the planet shrank as it cooled
          float cr = 1.0 - abs(fb(w * 2.6 + 30.0) * 2.0 - 1.0); o.x += smoothstep(0.965, 0.995, cr) * 0.0022;
          gl_FragColor = vec4(o.x, o.y, plain, n * 0.6 + m * 0.4);
        }` });
    const s = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); quad.frustumCulled = false; s.add(quad);
    const was = r.getRenderTarget(), auto = r.autoClear; r.autoClear = true;
    for (let i = 0; i < 6; i++) { m.uniforms.uF.value = i; if (i === 5) rt.texture.generateMipmaps = true; r.setRenderTarget(rt, i); r.render(s, cam); }
    r.setRenderTarget(was); r.autoClear = auto;
    m.dispose(); quad.geometry.dispose(); this.cube = rt; this.u.tC.value = rt.texture;
  }

  material() {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign(this.u, MercLight.u), defines: { STEPS: this.q.hills, RELIEF: this.q.relief },
      vertexShader: `uniform samplerCube tC; ${PLANET_MAPS} varying vec3 vP;
        void main() { vec3 d = position; float r = texture2D(tA, uvOf(d)).a, keep = 1.0 - smoothstep(0.002, 0.014, 1.0 - r);
          vP = d * (r + textureLod(tC, d, 1.0).r * keep) * 100.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.0); }`,
      fragmentShader: `precision highp int; varying vec3 vP; uniform samplerCube tC; uniform sampler2D tSoil, tRock; uniform vec3 uSun; uniform float uTime, uHeat, uMetal, uMass, uPx; ${PLANET_NOISE} ${PLANET_MAPS} ${MercLight.GLSL}
        // a packed texture on three sides: x height, yz shade, w mask; bends the normal too
        vec4 tri(sampler2D t, vec3 p, vec3 w, inout vec3 b) { vec4 x = texture2D(t, p.zy), y = texture2D(t, p.xz), z = texture2D(t, p.xy); vec3 a = vec3(0.0, x.zy - 0.5), c = vec3(y.y - 0.5, 0.0, y.z - 0.5), e = vec3(z.yz - 0.5, 0.0); b += (a * w.x + c * w.y + e * w.z) * 2.0; return x * w.x + y * w.y + z * w.z; }
#if RELIEF > 0
        // small craters, one to a cell: how the ground leans, and how light it is
        void pocks(vec3 d, float f, float keep, int seed, float k, inout vec3 lean, inout float tone) {
          vec3 p = d * f; ivec3 c = ivec3(floor(p - 0.5));
          for (int i = 0; i < 8; i++) { ivec3 q = c + ivec3(i & 1, (i >> 1) & 1, i >> 2); vec3 a = h3(q + seed); float l = length(vec3(q) + 0.3 + a * 0.4);
            if (abs(l - f) > 0.5) continue; vec3 b = h3(q + seed + 411); if (b.x > keep) continue;
            vec3 w = p - (vec3(q) + 0.3 + a * 0.4) * f / l; float R = mix(0.05, 0.27, b.y * b.y), r = length(w), e = r / R; if (e > 1.8) continue;
            float dep = mix(0.60, 0.10, sqrt(b.z)); lean += w / max(r, 1e-5) * dep * k * (e < 1.0 ? 2.1 * e * e : -1.0 * exp(-(e - 1.0) * 3.5) * (1.0 - smoothstep(1.3, 1.8, e)));
            tone += k * dep * (e < 1.0 ? -0.30 * (1.0 - e * e) : 0.0) + k * dep * 0.7 * exp(-abs(e - 1.0) * 7.0); }
        }
        // loose stones, each with its shadow; sd points along the ground to the Sun
        void stones(vec3 d, float f, float keep, float k, vec3 sd, float len, inout vec3 lean, inout float tone, inout float dark) {
          vec3 p = d * f; ivec3 c = ivec3(floor(p - 0.5));
          for (int i = 0; i < 8; i++) { ivec3 q = c + ivec3(i & 1, (i >> 1) & 1, i >> 2) ; vec3 a = h3(q + 7001); float l = length(vec3(q) + 0.35 + a * 0.3);
            if (abs(l - f) > 0.5) continue; vec3 b = h3(q + 9203); if (b.x > keep) continue;
            vec3 w = p - (vec3(q) + 0.35 + a * 0.3) * f / l; float R = mix(0.03, 0.12, b.y * b.y * b.y), r = length(w) * (1.0 + 0.5 * (vn(p * 9.0) - 0.5)), e = r / R;
            float in_ = (1.0 - smoothstep(0.86, 1.0, e)) * k; lean = mix(lean, -w / max(R, 1e-5) * 1.7, in_); tone += in_ * (0.10 + 0.35 * b.z);
            float al = -dot(w, sd), L = min(R * len, 0.34); if (al > 0.0) dark = max(dark, k * (1.0 - in_) * step(al, L) * (1.0 - smoothstep(0.55, 1.0, length(w + sd * al) / (R * (1.0 - 0.55 * al / L))))); }
        }
        #endif
        vec3 fire(float t) { return vec3(1.0, 0.0, 0.0) * smoothstep(0.0, 0.5, t) * 0.9 + vec3(1.6, 0.52, 0.06) * smoothstep(0.25, 0.9, t) + vec3(1.3, 1.25, 0.65) * smoothstep(1.0, 2.1, t); }
        void main() {
          float R = length(vP); vec3 d = vP / R; vec2 uv = uvOf(d); vec4 A = texture2D(tA, uv), B = texture2D(tB, uv);
          float r = A.a, T = B.r, metal = B.g, rockD = B.b, nearG = B.a, cut = 1.0 - r, wild = 1.0 - smoothstep(0.0015, 0.012, cut);
          vec3 slope = A.xyz; float steep = length(slope) / max(r, 0.05), dist = length(cameraPosition - vP);
          // craters bend the light; the difference step grows with distance
          vec3 e1 = normalize(cross(d, abs(d.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), e2 = cross(d, e1); float st = max(uPx * 1.5, dist * 0.000011);
          vec4 C = textureCube(tC, d); vec4 h4 = vec4(textureCube(tC, d + e1 * st).r, textureCube(tC, d - e1 * st).r, textureCube(tC, d + e2 * st).r, textureCube(tC, d - e2 * st).r); float hx = h4.x - h4.y, hy = h4.z - h4.w, hsum = h4.x + h4.y + h4.z + h4.w;
          vec3 bump = (e1 * hx + e2 * hy) / (2.0 * st);
          vec3 geo = normalize(d * r - slope), n = normalize(d * max(r, 0.05) - slope - bump * 1.75 * mix(0.16, 1.0, wild));
          float ridge = clamp((C.r * 4.0 - hsum) / (st * 4.0) * 1.8, -0.55, 0.7) * wild;   // rims stand out, floors sink back
          // close ground
          vec3 w3 = pow(abs(geo), vec3(4.0)); w3 /= w3.x + w3.y + w3.z; vec3 bs = vec3(0.0), br = vec3(0.0), wide = vec3(0.0);
          float closeK = 1.0 - smoothstep(25.0, 160.0, dist);
          vec4 soil = tri(tSoil, vP * 0.21, w3, bs), rk = tri(tRock, vP * 0.115, w3, br), rw = tri(tRock, vP * 0.031, w3, wide);
          float rough = smoothstep(0.12, 0.6, steep), open = 1.0 - wild;
          // ---- crust
          vec3 col = mix(vec3(0.085, 0.074, 0.066), vec3(0.235, 0.205, 0.176), smoothstep(0.25, 0.75, C.a)); col *= clamp(1.0 + C.r * 26.0, 0.72, 1.35); col = mix(col, vec3(0.255, 0.215, 0.170), C.b * 0.55);
          col *= 0.80 + 0.45 * vn(d * 3.1 + 2.0); col = mix(col, col * vec3(1.20, 1.02, 0.80), smoothstep(0.38, 0.62, metal) * 0.6); col = mix(col, vec3(0.66, 0.655, 0.64), (1.0 - exp(-max(C.g, 0.0) * 1.1)) * 0.72); col *= (1.0 + min(C.g, 0.0) * 1.2) * (1.0 + ridge);
          col *= mix(1.0, 0.72 + soil.a * 0.55, 0.35 + 0.65 * closeK);
          // ---- opened rock: fresh and brown near the top, dark toward the core, in beds
          float wv = (vn(d * 9.0) - 0.5) * 0.9 + (vn(d * 31.0) - 0.5) * 0.35, dep = clamp(cut / (1.0 - ${MERC.CORE.toFixed(3)}), 0.0, 1.0);
          float bed = vn(vec3(cut * 105.0 + wv, 3.0, 1.0)), thin = vn(vec3(cut * 420.0 + wv * 3.0, 9.0, 4.0));
          vec3 lay = mix(vec3(0.215, 0.160, 0.115), vec3(0.135, 0.092, 0.074), smoothstep(0.05, 0.55, dep)); lay = mix(lay, vec3(0.075, 0.052, 0.050), smoothstep(0.5, 1.0, dep));
          lay *= 0.62 + 0.62 * bed; lay = mix(lay, lay * vec3(1.35, 1.12, 0.9), smoothstep(0.62, 0.8, thin) * 0.75); lay *= 0.62 + 0.75 * mix(rw.a, rk.a, 0.5 * closeK + 0.25);
          // slid rubble is paler and even
          vec3 rub = vec3(0.17, 0.135, 0.11) * (0.6 + 0.8 * soil.a); lay = mix(lay, rub, (1.0 - rough) * smoothstep(0.06, 0.15, cut) * 0.6);
          // benches of strip mines
          float mined = open * (1.0 - smoothstep(0.052, 0.075, cut)), lev = (cut * 100.0 + (C.r - 0.0) * 260.0 + wv * 0.9 + (C.a - 0.5) * 2.2) * 1.55, fw = fwidth(lev), fr = fract(lev), edge = smoothstep(0.0, 0.12 + fw, fr) * (1.0 - smoothstep(0.80, 0.80 + 0.12 + fw, fr));
          edge = mix(edge, 0.72, smoothstep(0.35, 1.1, fw)); lay *= mix(1.0, 0.66 + 0.42 * smoothstep(0.0, 1.0, fr) * edge + 0.14 * edge, mined); lay = mix(lay, lay * vec3(1.18, 1.04, 0.88) * (0.74 + 0.52 * h1(ivec3(int(floor(lev)), 3, 7))), mined);
          col = mix(col, lay, open);
          n = normalize(n - bs * 0.32 * closeK * (1.0 - rough * open) - (br * (0.30 + 0.55 * closeK) + wide * 0.55) * open * (0.35 + 0.65 * rough));
          float dark = 0.0;
          #if RELIEF > 0
          { float ps = length(fwidth(d)); vec3 lean = vec3(0.0), sd = uSun - d * dot(uSun, d); float tone = 0.0, el = dot(uSun, d); sd /= max(length(sd), 1e-4);
            float k1 = (1.0 - smoothstep(0.05, 0.16, ps * 330.0)) * wild, k2 = (1.0 - smoothstep(0.05, 0.16, ps * 900.0)) * mix(0.35, 1.0, wild), k3 = 1.0 - smoothstep(0.05, 0.11, ps * 620.0);
            if (k1 > 0.0) pocks(d, 330.0, 0.8, 811, k1, lean, tone);
            if (k2 > 0.0) pocks(d, 900.0, 0.8, 1723, k2, lean, tone);
            #if RELIEF > 1
            float k4 = (1.0 - smoothstep(0.05, 0.16, ps * 2400.0)) * wild; if (k4 > 0.0) pocks(d, 2400.0, 0.6, 2917, k4, lean, tone);
            #endif
            if (k3 > 0.0) stones(d, 620.0, 0.10 + 0.35 * smoothstep(0.45, 0.75, C.a) + 0.25 * open, k3, sd, 1.6 / max(el, 0.12), lean, tone, dark);
            #if RELIEF > 1
            float k5 = 1.0 - smoothstep(0.05, 0.11, ps * 2100.0); if (k5 > 0.0) stones(d, 2100.0, 0.30, k5, sd, 1.6 / max(el, 0.12), lean, tone, dark);
            #endif
            // the soil once more, much finer
            float kf = 1.0 - smoothstep(5.0, 26.0, dist); vec3 bf = vec3(0.0); vec4 fine = tri(tSoil, vP * 1.37, w3, bf); col *= mix(1.0, 0.62 + 0.76 * fine.a, kf * 0.7);
            n = normalize(n - lean * 0.85 - bf * 0.30 * kf); col *= clamp(1.0 + tone, 0.6, 1.5); }
          #endif
          // ---- core: metal with a dark skin, cracked and glowing
          float core = 1.0 - smoothstep(0.004, 0.016, rockD + (rw.r - 0.5) * 0.02 + (vn(d * 44.0) - 0.5) * 0.012);
          float small = 1.0 - smoothstep(0.1, 0.5, uMass), flow = uTime * 0.012;
          vec3 cp = vP * 0.19; float a1 = fb(cp + vec3(0.0, flow, 0.0) + 1.7 * vn(cp * 0.7 - flow)), a2 = vn(vP * 1.1 + a1 * 3.0), vein = 1.0 - smoothstep(0.0, 0.14, abs(a1 - 0.5)), vein2 = 1.0 - smoothstep(0.0, 0.10, abs(fb(vP * 0.55 + 5.0 + flow * 2.0) - 0.5));
          float hot = 0.16 + 0.25 * clamp(T, 0.0, 2.0) + 0.24 * smoothstep(${MERC.CORE.toFixed(3)}, 0.45, r) * (1.0 - small) + 0.04 * small;
          float g = hot * (0.40 + 1.35 * vein + 0.6 * vein2) + (a2 - 0.5) * 0.16 + (a1 - 0.5) * mix(0.9, 1.5, small); g += (rk.r - 0.5) * 0.25 * closeK - 0.2 * small;
          vec3 skin = vec3(0.080, 0.066, 0.060) * (0.5 + rk.a); col = mix(col, skin, core);
          vec3 glow = fire(max(g, 0.0)) * core * 1.5;
          // hot rock shines through its cracks first
          float crk = smoothstep(0.62, 0.30, rk.r) * 0.6 + smoothstep(0.55, 0.36, rw.r) * 0.6; glow += fire(max(0.0, (T - 0.55) * (0.25 + crk * 0.9))) * (1.0 - core) * 0.75 * open + fire(max(0.0, (T - 1.1) * 0.4 * crk)) * wild * 0.6;
          // rock right above the core is lit from inside
          glow += fire(smoothstep(0.040, 0.0, rockD) * 0.75 * crk) * (1.0 - core) * open;
          // ---- light
          float nl = dot(n, uSun), lit = smoothstep(-0.02, 0.10, dot(geo, uSun)) * max(nl, 0.0);
          lit *= 1.0 - 0.85 * dark;
          #if STEPS > 0
          // crater walls throw shadows while the Sun is low
          { float sa = dot(d, uSun); if (lit > 0.002 && sa < 0.55 && wild > 0.05) { vec3 ts = normalize(uSun - d * sa); float tn = sa / sqrt(1.0 - sa * sa), t = max(0.22, dist * 0.0022), sh = 1.0, lod = max(0.0, log2(dist * 0.0011 / (157.0 * uPx))), g = pow(11.0 / t, 1.0 / float(STEPS / 2)); t *= 0.75 + 0.5 * h1(ivec3(gl_FragCoord.xy, 5));
            for (int i = 0; i < STEPS / 2; i++) { float over = (C.r - textureLod(tC, normalize(d + ts * t * 0.01), lod).r) * 100.0 + t * tn + t * t * 0.005; sh = min(sh, clamp(1.0 + (over - 0.02) / (0.05 * t + 0.05), 0.0, 1.0)); t *= g; } lit *= mix(1.0, sh, wild * (1.0 - smoothstep(0.40, 0.55, sa))); } }
          if (lit > 0.002 && uMass < 0.9999) { float sh = 1.0, t = 0.5, far = 70.0; float gr = pow(far / t, 1.0 / float(STEPS)); vec3 p0 = d * (r * 100.0 + 0.1) + geo * 0.35;
            for (int i = 0; i < STEPS; i++) { vec3 p = p0 + uSun * t; float l = length(p); if (l > 100.5) break; float hh = l - texture2D(tA, uvOf(p / l)).a * 100.0; sh = min(sh, clamp(0.5 + hh / (0.09 * t + 0.25), 0.0, 1.0)); t *= gr; } lit *= sh; }
          #endif
          if (lit > 0.002) lit *= works(vP, geo);
          // hollows see less sky
          float round4 = (texture2D(tA, uvOf(normalize(d + e1 * 0.07))).a + texture2D(tA, uvOf(normalize(d - e1 * 0.07))).a + texture2D(tA, uvOf(normalize(d + e2 * 0.07))).a + texture2D(tA, uvOf(normalize(d - e2 * 0.07))).a) * 0.25, pit = clamp((round4 - r) * 9.0, 0.0, 0.7);
          vec3 V = normalize(cameraPosition - vP), H = normalize(V + uSun); float shine = pow(max(dot(n, H), 0.0), 34.0) * core * 1.1;
          vec3 light = vec3(1.0, 0.955, 0.89) * lit * 2.35; vec3 c = col * light * (1.0 - pit * 0.35) + shine * light * 0.5;
          c += col * (vec3(0.066, 0.080, 0.110) * (0.35 + 0.65 * max(0.0, dot(n, V))) + vec3(0.02, 0.018, 0.016) * lit) * (1.0 - pit); // enough light to build by at night
          c += col * vec3(3.6, 1.05, 0.18) * nearG * nearG * (1.0 - core) * (0.55 + 0.45 * rk.r) * open + col * vec3(1.6, 0.42, 0.07) * nearG * wild;
          c += glow * mix(1.0 - 0.75 * clamp(lit * 1.6, 0.0, 1.0), 1.0, core) * (0.8 + 0.4 * (1.0 - clamp(lit * 1.4, 0.0, 1.0)));
          // ---- overlays
          float lum = 0.30 + 0.75 * clamp(dot(c, vec3(0.3, 0.6, 0.1)), 0.0, 1.0) + 0.30 * max(0.0, dot(n, V));
          vec3 hc = mix(vec3(0.03, 0.10, 0.30), vec3(0.05, 0.50, 0.50), smoothstep(0.05, 0.45, T)); hc = mix(hc, vec3(0.95, 0.70, 0.10), smoothstep(0.45, 0.92, T)); hc = mix(hc, vec3(1.0, 0.13, 0.04), smoothstep(0.95, 1.12, T)); hc = mix(hc, vec3(1.0, 0.75, 0.85), smoothstep(1.6, 3.0, T)); hc = mix(hc, vec3(1.0), (1.0 - smoothstep(0.8, 1.8, abs(T - 1.0) / max(fwidth(T), 1e-5))) * 0.7);
          float ml = floor(metal * 20.0) / 20.0; vec3 mc = mix(vec3(0.05, 0.09, 0.22), vec3(0.10, 0.36, 0.48), smoothstep(0.18, 0.34, ml)); mc = mix(mc, vec3(0.85, 0.60, 0.13), smoothstep(0.34, 0.52, ml)); mc = mix(mc, vec3(1.0, 0.86, 0.42), smoothstep(0.52, 0.66, ml)); mc = mix(mc, vec3(1.0, 0.96, 0.88), smoothstep(0.75, 0.88, ml));
          c = mix(c, hc * lum, uHeat * 0.82); c = mix(c, mc * lum, uMetal * 0.82);
          gl_FragColor = vec4(c, 1.0);
        }` });
  }

  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tA.dispose(); this.tB.dispose(); if (this.cube) this.cube.dispose(); }
}
