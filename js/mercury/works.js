'use strict';

// Everything the player builds on and around Mercury, and the matter that moves
// between it. All solid parts are boxes, drums and domes in three draw calls. Each
// work keeps its own list of parts, made again only when it or its ground changes.
// What changes all the time (speed, highlight, state) sits in a small table texture.

const MW = {
  SLOTS: 256, F: 24,          // floats in one part
  STATE: { ok: 1, busy: 2, building: 3, idle: 4, deep: 1, glare: 2, nolight: 4, night: 4, empty: 4, nometal: 4, nolift: 5, noring: 5, full: 6, power: 6, hot: 7 },
  HULL: [0.17, 0.178, 0.19], DARK: [0.055, 0.058, 0.066], PALE: [0.30, 0.295, 0.28], RUST: [0.27, 0.115, 0.04], GOLD: [0.40, 0.235, 0.06],
  WARM: [1, 0.66, 0.30], COOL: [0.55, 0.80, 1], HOT: [1, 0.24, 0.06],
  M: { hull: 0, lamp: 1, solar: 2, hot: 3, pulse: 4, beacon: 5, mirror: 6, weld: 7 },
};

// shared by all shaders here: the table, sunlight with the planet's shadow
const MW_GLSL = `
  uniform sampler2D uTab; uniform vec3 uSun; uniform float uR, uSunK, uTime;
  vec4 tab(float s, float row) { return texture2D(uTab, vec2((s + 0.5) / ${MW.SLOTS}.0, row)); }
  float lit(vec3 p) { float a = dot(p, uSun); if (a > 0.0) return 1.0; return smoothstep(uR - 1.2, uR + 0.8, length(p - uSun * a)); }`;

// collects parts for one work
class MercParts {
  constructor() { this.L = [[], [], []]; this.spinNow = null; this.keep = 1; }
  // along is the part's own x, up its y; size in scene units
  add(shape, p, along, up, sx, sy, sz, col, mat, glow, spin) {
    const z = V3.norm(V3.cross(along, up)), y = V3.cross(z, along), x = along;
    // matrix to quaternion
    let q; const t = x[0] + y[1] + z[2];
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
    else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
    else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
    else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
    const w = spin || this.spinNow, c = col || MW.HULL;
    this.L[shape].push(p[0], p[1], p[2], 0, q[0], q[1], q[2], q[3], sx, sy, sz, mat || 0, c[0], c[1], c[2], glow || 0,
      w ? w.axis[0] : 0, w ? w.axis[1] : 0, w ? w.axis[2] : 0, w ? w.rate : 0, w ? w.osc || 0 : 0, w ? w.ph || 0 : 0, 0, 0);
  }
  box(p, along, up, sx, sy, sz, col, mat, glow, spin) { this.add(0, p, along, up, sx, sy, sz, col, mat, glow, spin); }
  // a beam from a to b
  bar(a, b, t, col, mat, glow, spin, t2) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]); if (l < 1e-4) return;
    const u = [d[0] / l, d[1] / l, d[2] / l], m = V3.mad(a, 0.5, b, 0.5), up = V3.norm(m);
    this.add(0, m, u, Math.abs(V3.dot(u, up)) > 0.98 ? V3.side(u) : up, l, t, t2 || t, col, mat, glow, spin);
  }
  // drum with its axis along `axis`
  drum(p, axis, r, h, col, mat, glow, spin) { this.add(1, p, V3.side(axis), axis, r * 2, h, r * 2, col, mat, glow, spin); }
  dome(p, up, r, h, col, mat, glow, spin) { this.add(2, p, V3.side(up), up, r, h, r, col, mat, glow, spin); }
}

class MercWorks {
  constructor(planet, q) {
    this.q = q || { grains: 1 };
    this.planet = planet || { radius: () => 100 };
    this.group = new THREE.Group(); this.have = new Map(); this.free = []; for (let i = MW.SLOTS - 1; i > 0; i--) this.free.push(i);
    this.tabData = new Float32Array(MW.SLOTS * 2 * 4);
    this.tab = new THREE.DataTexture(this.tabData, MW.SLOTS, 2, THREE.RGBAFormat, THREE.FloatType); this.tab.needsUpdate = true;
    this.u = { uTab: { value: this.tab }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uR: { value: 100 }, uSunK: { value: 2.7 }, uTime: { value: 0 }, uPx: { value: 900 }, uGhost: { value: new THREE.Color() }, uMany: { value: this.q.grains || 1 }, ...MercLight.u };
    this.shapes = [new THREE.BoxGeometry(1, 1, 1), new THREE.CylinderGeometry(0.5, 0.5, 1, 14), new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2)];
    this.solid = MercWorks.partMaterial(this.u, false); this.clear = MercWorks.partMaterial(this.u, true);
    this.meshes = this.shapes.map(g => this.partMesh(g, this.solid)); this.ghosts = this.shapes.map(g => this.partMesh(g, this.clear));
    for (const m of this.ghosts) m.renderOrder = 6;
    this.makeStreams(); this.makeBeams();
    this.area = this.areaMesh(); this.mark = this.areaMesh(); this.hint = this.areaMesh();
    this.group.add(...this.meshes, ...this.ghosts, this.stream, this.beam, this.area, this.mark, this.hint);
    this.ghostKey = ''; this.turn = 0; this.parts = 0;
  }

  // q holds the settings of gfx.js
  quality(q) { const was = this.q; this.q = q; this.u.uMany.value = q.grains; if (q.grains !== was.grains) for (const h of this.have.values()) h.skey = null; }

  // ---------------- materials ----------------
  static partMaterial(u, ghost) {
    return new THREE.ShaderMaterial({ uniforms: u, transparent: ghost, depthWrite: !ghost, 
      vertexShader: `attribute vec4 a0, a1, a2, a3, a4, a5; varying vec3 vP, vN, vL, vS, vC; varying vec4 vM; varying vec4 vT; ${MW_GLSL}
        vec3 qr(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
        void main() {
          vec4 t = tab(a0.w, 0.25); vec3 v = position * a2.xyz, n = normal, c = a0.xyz;
          if (a2.w > 1.5 && a2.w < 2.5) { // solar panels turn to the Sun
            vec3 up = normalize(c), z = normalize(mix(up, normalize(up * 0.55 + uSun), smoothstep(-0.1, 0.15, dot(up, uSun)))), x = normalize(cross(vec3(0.0, 1.0, 0.01), z)), y = cross(z, x);
            v = x * v.x + z * v.y + y * v.z; n = x * n.x + z * n.y + y * n.z;
          } else { v = qr(a1, v); n = qr(a1, n); }
          vec3 p = c + v;
          if (a4.w != 0.0) { float g = a5.x > 0.0 ? a5.x * sin(t.y * a4.w + a5.y) : t.y * a4.w + a5.y, co = cos(g), si = sin(g); vec3 k = a4.xyz; // everything moves round the planet's middle
            p = p * co + cross(k, p) * si + k * dot(k, p) * (1.0 - co); n = n * co + cross(k, n) * si + k * dot(k, n) * (1.0 - co); }
          vP = p; vN = n; vL = position; vS = a2.xyz; vC = a3.rgb; vM = vec4(a2.w, a3.w, a5.y, a0.w); vT = t;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `varying vec3 vP, vN, vL, vS, vC; varying vec4 vM; varying vec4 vT; ${MW_GLSL} ${MercLight.GLSL} uniform vec3 uGhost;
        float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        // how wide a line of half width a is seen, spread over at least a pixel
        float ln2(float d, float a, float w) { return (1.0 - smoothstep(a - w * 0.5, a + w, d)) * min(1.0, a * 2.0 / max(w, 1e-5) + 0.15); }
        // what a shiny part mirrors: dark sky with a faint band of stars, and the planet below, lit by the Sun
        vec3 around(vec3 r, float blur) {
          float l = max(length(vP), uR + 0.6), b = dot(vP, r) / l, edge = -sqrt(1.0 - uR * uR / (l * l)), w = smoothstep(edge + 0.03 + blur, edge - 0.02 - blur, b); vec3 up = vP / l, h = up; if (b < 0.0) { float q = b * b * l * l - l * l + uR * uR, t = -b * l - sqrt(max(q, 0.0)); h = normalize(vP + r * t); }
          float band = dot(r, vec3(0.48, 0.78, 0.40)); vec3 sky = vec3(0.010, 0.012, 0.019) + vec3(0.030, 0.032, 0.044) * exp(-band * band * 14.0);
          return mix(sky, vec3(0.200, 0.168, 0.138) * uSunK * smoothstep(-0.06, 0.9, dot(h, uSun)) * 0.62 + vec3(0.006, 0.007, 0.010), w); }
        vec3 stateCol(float s) { return s < 2.5 ? vec3(0.15, 1.0, 0.45) : s < 3.5 ? vec3(1.0, 0.72, 0.2) : s < 4.5 ? vec3(0.35, 0.5, 0.8) : s < 5.5 ? vec3(1.0, 0.45, 0.05) : s < 6.5 ? vec3(1.0, 0.75, 0.1) : vec3(1.0, 0.08, 0.03); }
        void main() {
          vec3 N = normalize(vN), V = normalize(cameraPosition - vP), S = uSun; float m = vM.x, day = lit(vP), nl = max(0.0, dot(N, S)) * day; if (nl > 0.0) nl *= works(vP + N * uShade.y * 1.2, N) * smoothstep(0.0, 0.06, dot(N, S));
          ${ghost ? 'float f = pow(1.0 - abs(dot(N, V)), 1.5); gl_FragColor = vec4(uGhost * (0.75 + 0.6 * f), 0.34 + 0.4 * f); return;' : ''}
          // plates: a grid over the two directions of this face
          vec3 an = abs(vL) / max(max(abs(vL.x), abs(vL.y)), abs(vL.z)); vec3 q = vL * vS; vec2 uv = an.x > 0.999 ? q.yz : an.y > 0.999 ? q.xz : q.xy;
          float far = max(length(dFdx(uv)), length(dFdy(uv))), det = 1.0 - smoothstep(0.05, 0.14, far), d2 = 1.0 - smoothstep(0.012, 0.040, far);
          // plates of several sizes: some of the large ones are cut again
          vec2 g = uv * vec2(1.5, 1.9) + vM.z + 7.3; g.x += h2(vec2(floor(g.y), 3.0)) * 5.0; float cut = h2(floor(g) + 11.0); vec2 kd = cut < 0.3 ? vec2(2.0, 1.0) : cut < 0.5 ? vec2(1.0, 3.0) : cut < 0.62 ? vec2(3.0, 2.0) : vec2(1.0), id = floor(g) * 7.0 + floor(fract(g) * kd), e = fract(fract(g) * kd); g = id + 0.5; e = min(e, 1.0 - e) / (vec2(1.5, 1.9) * kd); float pl = h2(id), seam = ln2(min(e.x, e.y), 0.006, far);
          vec2 g2 = uv * vec2(17.0, 11.0) + pl * 9.0; float p2 = h2(floor(g2)), s2 = step(0.72, pl);
          vec3 al = vC * mix(1.0, (0.86 + 0.26 * pl) * (1.0 - 0.45 * seam) * mix(1.0, 0.75 + 0.45 * p2, d2 * s2), det), em = vec3(0.0);
          float metal = 0.34, gloss = mix(34.0, 18.0 + 60.0 * h2(floor(g) + 5.0), det), clear = 0.0; vec3 tint = vec3(1.0); // share mirrored, sharpness of the Sun's glint, glass on top
          vec3 up = normalize(vP); float night = 1.0 - smoothstep(-0.05, 0.12, day > 0.5 ? dot(up, S) + 0.1 : -1.0);
          if (m < 0.5) em = vC * vM.y; // windows on the dark side
          if (m < 0.5 && vM.y <= 0.0) { vec2 c = fract(uv * vec2(15.0, 10.0)); float w = step(0.90, h2(floor(uv * vec2(15.0, 10.0)) + vM.z)) * step(0.25, c.x) * step(c.x, 0.8) * step(0.3, c.y) * step(c.y, 0.7); w = mix(0.020, w, d2); em += vec3(1.0, 0.62, 0.28) * w * mix(0.12, 3.0, night); }
          else if (m < 1.5) { al *= 0.3; metal = 0.1; em = vC * vM.y * mix(0.45, 1.0, night) * (0.85 + 0.3 * abs(dot(N, V))); }
          else if (m < 2.5) { // cells under glass: a frame, fine wires, each cell a little different
            vec2 c = uv * 5.0, f = fract(c), a = min(f, 1.0 - f) / 5.0; float cell = h2(floor(c) + vM.z), gap = ln2(min(a.x, a.y), 0.006, far) * det, wire = ln2(abs(fract(f.y * 3.0) - 0.5) / 15.0, 0.0022, far) * d2; vec2 rim = vS.xz * 0.5 - abs(q.xz); float fr = ln2(min(rim.x, rim.y), 0.022, far);
            al = mix(vec3(0.010, 0.028, 0.105) * (0.7 + 0.35 * vM.y + 0.5 * cell * det), vec3(0.15, 0.17, 0.21), max(gap * 0.55, wire * 0.5)); al = mix(al, vec3(0.26, 0.27, 0.29), fr); if (an.y < 0.9) al = vec3(0.09, 0.095, 0.105);
            metal = 0.05; clear = 1.0 - fr; gloss = 260.0; tint = mix(vec3(0.55, 0.72, 1.0), vec3(1.0), 0.4); }
          else if (m < 3.5) { float k = clamp(vL.y + 0.5, 0.0, 1.0), rib = 0.75 + 0.25 * step(0.25, fract(uv.x * 4.0)) ; al *= 0.4; metal = 0.06; em = mix(vec3(1.0, 0.10, 0.015), vec3(1.0, 0.36, 0.08), 1.0 - k) * vM.y * mix(1.0, rib, det) * (0.35 + 0.65 * vT.z); }
          else if (m < 4.5) { float k = fract(vM.y - vT.y * 0.55); em = vC * (0.12 + 7.0 * exp(-k * 14.0) * step(0.001, vT.z)) ; al *= 0.4; }
          else if (m < 5.5) { em = stateCol(vT.w) * vM.y * (vT.w > 4.5 ? step(0.5, fract(uTime * 1.2)) + 0.1 : 1.0); }
          else if (m < 6.5) { // foil: sheets that hang a little loose, each with its own slant
            vec2 c = uv * 1.6, f = fract(c); vec3 w = vec3(h2(floor(c)), h2(floor(c) + 3.0), h2(floor(c) + 8.0)) - 0.5; vec2 a = min(f, 1.0 - f) / 1.6; float fold = ln2(min(a.x, a.y), 0.012, far) * det;
            if (dot(N, V) < 0.0) { N = -N; nl = max(0.0, dot(N, S)) * day; if (nl > 0.0) nl *= works(vP + N * uShade.y, N); }
            N = normalize(N + w * 0.055 + 0.02 * det * vec3(sin(uv.x * 5.0 + w.x * 30.0), sin(uv.y * 6.0 + w.y * 30.0), sin((uv.x + uv.y) * 4.0)));
            al = vec3(0.10, 0.105, 0.115) * (1.0 - 0.6 * fold); metal = 0.88 - 0.5 * fold; gloss = 420.0; tint = vec3(0.95, 0.97, 1.0); em += vec3(0.075, 0.092, 0.125) * (0.55 + 0.9 * w.z + 0.45) * (0.35 + 0.65 * day) * (0.35 + 0.65 * smoothstep(-0.5, 0.9, dot(reflect(-V, N), up))) * (1.0 - 0.7 * fold); }
          else { float k = h2(vec2(floor(uTime * 14.0), vM.z)); em = vec3(0.6, 0.8, 1.0) * vM.y * k * k; }
          float nv = clamp(dot(N, V), 0.0, 1.0), fres = pow(1.0 - nv, 5.0), l0 = max(length(vP), uR), below = uR * uR / (l0 * l0); vec3 H = normalize(V + S), R = reflect(-V, N), sunC = vec3(1.0, 0.96, 0.90);
          // light thrown back by the ground reaches the shadow side, most from straight below
          float gl = below * (0.5 - 0.5 * dot(N, up)) * smoothstep(-0.10, 1.0, dot(up, S)); vec3 fillL = vec3(0.030, 0.034, 0.045) + vec3(0.50, 0.43, 0.36) * gl + 0.05 * day * max(0.0, dot(up, S));
          float spec = pow(max(0.0, dot(N, H)), gloss) * (gloss + 8.0) * 0.022 * nl; spec = min(spec, 12.0);
          float share = mix(metal, 1.0, fres * (0.35 + 0.65 * max(clear, metal))) + clear * 0.04; vec3 cm = mix(min(al * 2.4, vec3(1.0)), tint, max(clear, step(0.8, metal)));
          float blur = 0.30 * (1.0 - smoothstep(20.0, 200.0, gloss));
          vec3 c = al * (1.0 - metal * 0.45) * (uSunK * nl * sunC + fillL) + around(R, blur) * share * cm * 1.25 + spec * uSunK * sunC * share * mix(cm, vec3(1.0), 0.35) + em;
          float rim = pow(1.0 - abs(dot(N, V)), 2.0); c = mix(c, c * 1.1 + vec3(0.20, 0.42, 0.75) * (0.22 + 0.7 * rim), vT.x);
          gl_FragColor = vec4(c, 1.0); }` });
  }
  partMesh(g, mat) { const m = new THREE.Mesh(new THREE.InstancedBufferGeometry(), mat); m.userData.shape = g; m.frustumCulled = false; m.visible = false; return m; }
  static fill(mesh, lists) {
    const F = MW.F; let n = 0; for (const l of lists) n += l.length; n /= F;
    let b = mesh.userData.buf;
    if (!b || b.count < n) {
      const cap = Math.ceil(n * 1.3) + 256, geo = new THREE.InstancedBufferGeometry(), s = mesh.userData.shape;
      geo.setIndex(s.index); geo.setAttribute('position', s.attributes.position); geo.setAttribute('normal', s.attributes.normal);
      b = mesh.userData.buf = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * F), F, 1); b.setUsage(THREE.DynamicDrawUsage);
      for (let i = 0; i < 6; i++) geo.setAttribute('a' + i, new THREE.InterleavedBufferAttribute(b, 4, i * 4));
      mesh.geometry.dispose(); mesh.geometry = geo;
    }
    let o = 0; for (const l of lists) { b.array.set(l, o); o += l.length; }
    b.clearUpdateRanges(); b.addUpdateRange(0, o); b.needsUpdate = true; mesh.geometry.instanceCount = n; mesh.visible = n > 0;
    return n;
  }

  // ---------------- helpers for shapes ----------------
  R(d) { return this.planet.radius(d); }
  static at(d, r) { return [d[0] * r, d[1] * r, d[2] * r]; }
  // direction at angle `a` from p, towards compass angle b in the frame e, f
  static polar(p, e, f, a, b) { const s = Math.sin(a), c = Math.cos(a), x = Math.cos(b) * s, y = Math.sin(b) * s; return [p[0] * c + e[0] * x + f[0] * y, p[1] * c + e[1] * x + f[1] * y, p[2] * c + e[2] * x + f[2] * y]; }
  static rnd(i, k) { return U.hash2(i, k, 91); }
  // the level that is finished and how far the first one has come
  static level(w) { return Math.max(1, w.paid < w.cost - 1e-6 ? w.level - 1 : w.level); }
  static built(w) { return w.level > 1 ? 1 : U.clamp(w.paid / w.cost, 0, 1); }

  // four long beams with cross pieces, from a to b, in steps
  truss(P, a, b, wide, tall, n, t, col, spin) {
    const up = V3.norm(V3.mad(a, 0.5, b, 0.5)), d = V3.norm(V3.mad(b, 1, a, -1)), s = V3.norm(V3.cross(d, up)), y = V3.cross(s, d);
    const c = (k, i, j) => { const q = V3.mad(a, 1 - k, b, k); return [q[0] + s[0] * wide * i / 2 + y[0] * tall * j / 2, q[1] + s[1] * wide * i / 2 + y[1] * tall * j / 2, q[2] + s[2] * wide * i / 2 + y[2] * tall * j / 2]; };
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.bar(c(0, i, j), c(1, i, j), t, col, 0, 0, spin);
    for (let k = 0; k < n; k++) { const f = k & 1; P.bar(c(k / n, f ? 1 : -1, 1), c((k + 1) / n, f ? -1 : 1, 1), t * 0.6, col, 0, 0, spin); for (const i of [-1, 1]) P.bar(c(k / n, i, f ? 1 : -1), c((k + 1) / n, i, f ? -1 : 1), t * 0.6, col, 0, 0, spin); }
  }

  // ---------------- works on the ground ----------------
  build(w, sim, light) {
    const P = new MercParts();
    this['make_' + w.type](P, w, MercWorks.built(w), MercWorks.level(w), light ? 0.4 : 1, sim);
    return P;
  }
  scaffold(P, d, r, h, s) { // a bare frame where something will stand
    const e = V3.side(d), f = V3.cross(d, e), o = MercWorks.at(d, r);
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const b = [o[0] + (e[0] * i + f[0] * j) * s, o[1] + (e[1] * i + f[1] * j) * s, o[2] + (e[2] * i + f[2] * j) * s]; P.bar(b, V3.mad(b, 1, d, h), 0.05, MW.GOLD); }
    P.box(MercWorks.at(d, r + h), e, d, s * 2.1, 0.05, 0.05, MW.GOLD); P.box(MercWorks.at(d, r + h), f, d, s * 2.1, 0.05, 0.05, MW.GOLD);
  }

  make_mine(P, w, built, lv, det) {
    const A = MercWorks.at, pol = MercWorks.polar, rnd = MercWorks.rnd, p = w.p, e = V3.side(p), f = V3.cross(p, e), a = w.a, rr = a * 100, id = w.id || 1;
    // terraces: broken walls of benches stepping inward, each with lamps
    const steps = Math.max(4, Math.round(rr / 1.45));
    for (let k = 0; k < steps; k++) {
      const q = a * (0.985 - k / steps * 0.8), n = Math.max(12, Math.round(q * 100 * 6.28 / 1.1 * det)), len = q * 100 * 6.28 / n;
      for (let i = 0; i < n; i++) {
        const b = (i + 0.5) / n * 6.2832, gap = Math.abs(((b * (3 + lv) / 6.2832 - 0.37) % 1 + 1.5) % 1 - 0.5) * 6.2832 / (3 + lv) * q * 100;
        if (gap < 0.55 || i / n > built || rnd(Math.floor(i / 7) + k * 97, id) > 0.9) continue;
        const d = pol(p, e, f, q + 0.004 * Math.sin(b * 5 + k * 2 + id), b), R = this.R(d), t = V3.norm(V3.cross(p, d)), g = 0.24 + 0.05 * rnd(i, k);
        P.box(A(d, R + g * 0.25), t, d, len * 1.03, g, 0.16, MW.DARK.map((v, c) => v * (1 + 0.4 * rnd(i, k + 5)) + [0.05, 0.03, 0.01][c]));
        if (k && i % 5 === 0) P.box(A(d, R + g * 0.5 + 0.12), t, d, 0.07, 0.07, 0.07, MW.WARM, 1, 9);
      }
    }
    // ramps between the terraces, with a moving belt of lights
    const spokes = 3 + lv;
    for (let j = 0; j < spokes; j++) { const b = (j + 0.37) / spokes * 6.2832, n = Math.round(rr / 1.3 * det); for (let i = 0; i < n; i++) { const t = (i + 0.7) / n; if (t > built + 0.05) continue; const q0 = a * t, d = pol(p, e, f, q0, b), R = this.R(d), o = V3.norm(V3.mad(d, V3.dot(d, p), p, -1)); P.box(A(d, R + 0.42), o, d, rr / n * 1.02, 0.12, 0.42, MW.HULL); if (det === 1) P.box(A(d, R + 0.5), o, d, rr / n * 0.55, 0.07, 0.14, MW.WARM, 4, 1 - t + j * 0.31); if (i % 2) P.box(A(d, R + 0.2), o, d, 0.12, 0.5, 0.3, MW.DARK); } }
    // the works in the middle
    const R0 = this.R(p), s = 0.42 + rr * 0.022;
    if (built > 0.1) {
      P.drum(A(p, R0 + 0.35 * s), p, 1.9 * s, 0.9 * s, MW.HULL); P.drum(A(p, R0 + 1.1 * s), p, 1.25 * s, 1.0 * s, MW.PALE); P.dome(A(p, R0 + 1.6 * s), p, 1.0 * s, 0.7 * s, MW.HULL); P.box(A(p, R0 + 2.7 * s), p, e, 1.6 * s, 0.08, 0.08, MW.PALE); P.dome(A(p, R0 + 3.45 * s), p, 0.13, 0.13, MW.WARM, 5, 4);
      for (let i = 0; i < 34; i++) { const b = i * 2.39996, d = pol(p, e, f, (0.017 + 0.0052 * Math.sqrt(i)) * s, b), h = (0.45 + 1.2 * rnd(i, id)) * (1 - i / 60); P.box(A(d, R0 + h * s / 2), V3.norm(V3.cross(p, d)), d, (0.3 + 0.35 * rnd(i, 8)) * s, h * s, (0.3 + 0.3 * rnd(i, 9)) * s, i % 5 ? (i % 2 ? MW.HULL : MW.PALE) : MW.RUST); if (i % 3 === 0) P.box(A(d, R0 + h * s + 0.05), V3.norm(V3.cross(p, d)), d, 0.08, 0.08, 0.08, MW.WARM, 1, 8); }
    }
    // long arms sweeping round, digging wheels hanging from them
    const arms = Math.min(6, 1 + lv);
    for (let j = 0; j < arms; j++) {
      if ((j + 0.4) / arms > built) continue;
      const b = j / arms * 6.2832, n = Math.max(3, Math.round(rr / 2.6)), spin = { axis: p, rate: 0.16, ph: 0 };
      const pts = []; for (let i = 0; i <= n; i++) { const q = a * (0.07 + 0.9 * i / n); let top = 0; for (let k = 0; k < 8; k++) top = Math.max(top, this.R(pol(p, e, f, q, k * 0.785))); pts.push([pol(p, e, f, q, b), top + 1.15 + 0.35 * (1 - i / n)]); }
      for (let i = 0; i < n; i++) {
        const [d, h] = pts[i], [d2, h2] = pts[i + 1];
        this.truss(P, A(d, h), A(d2, h2), 0.62, 0.5, 3, 0.075, i % 2 ? MW.PALE : MW.GOLD, spin);
        const t = V3.norm(V3.cross(p, d2));
        if (i % 2) { P.bar(A(d2, h2), A(d2, h2 - 1.25), 0.12, MW.HULL, 0, 0, spin); P.drum(A(d2, h2 - 0.95), V3.norm(V3.mad(d2, 1, p, -V3.dot(d2, p))), 0.42, 0.2, MW.RUST, 0, 0, spin); }
        P.box(A(d2, h2 - 0.34), t, d2, 0.2, 0.1, 0.2, MW.COOL, 1, 5.5, spin);
      }
      const [d, h] = pts[n]; P.box(A(d, h), V3.norm(V3.cross(p, d)), d, 1.1, 0.8, 0.6, MW.HULL, 0, 0, spin); P.box(A(d, h + 0.45), V3.norm(V3.cross(p, d)), d, 0.5, 0.1, 0.5, MW.HOT, 1, 3, spin);
    }
    // towers on the rim
    const n = Math.round(8 + rr * 0.5); for (let i = 0; i < n; i++) { const d = pol(p, e, f, a, i / n * 6.2832), R = this.R(d); if (rnd(i, 3) > built) { this.scaffold(P, d, R, 0.9, 0.22); continue; } P.box(A(d, R + 0.6), e, d, 0.34, 1.3, 0.34, MW.HULL); P.box(A(d, R + 1.3), e, d, 0.2, 0.14, 0.2, MW.WARM, 1, 5); }
  }

  make_track(P, w, built, lv, det) {
    const A = MercWorks.at, L = V3.angle(w.p, w.q), n = Math.max(6, Math.round(L / DEG / 0.8 * det)), ax = V3.norm(V3.cross(w.p, w.q)), W = 0.5 + 0.22 * lv, z = 0.5 + 0.12 * lv;
    const pt = (t) => { const d = V3.slerp(w.p, w.q, t), k = Math.max(0, (t - 0.62) / 0.38), lift = 0.6 + 7 * k * k * k * Math.min(1, L * 3); return [d, this.R(d) + lift, lift]; };
    let prev = pt(0);
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, q = pt(t), [d0, h0] = prev, [d, h, lift] = q;
      if (i / n > built) { this.scaffold(P, d, this.R(d), 0.6, W * 0.7); prev = q; continue; }
      const a = A(d0, h0), b = A(d, h), dir = V3.norm(V3.mad(b, 1, a, -1)), up = V3.cross(dir, ax), m = V3.mad(a, 0.5, b, 0.5), len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.02;
      const off = (s, u) => [m[0] + ax[0] * s + up[0] * u, m[1] + ax[1] * s + up[1] * u, m[2] + ax[2] * s + up[2] * u];
      P.box(m, dir, up, len, 0.16, W * 1.5, MW.HULL);
      for (const s of [-1, 1]) { P.box(off(s * W * 0.42, 0.18), dir, up, len, 0.16, 0.1, MW.PALE); P.box(off(s * W * 0.86, 0.02), dir, up, len, 0.32, 0.14, MW.DARK); }
      P.box(off(0, 0.13), dir, up, len * 0.8, 0.07, W * 0.34, MW.COOL, 4, t * 3);
      // a coil
      const c = i % 3 === 0 ? 1.35 : 1; for (const s of [-1, 1]) P.box(off(s * W * 0.62, z * 0.5 * c), dir, up, 0.22 * c, z * c, 0.14 * c, i % 3 ? MW.RUST : MW.GOLD); P.box(off(0, z * c), dir, up, 0.22 * c, 0.13 * c, W * 1.4, i % 3 ? MW.RUST : MW.GOLD);
      if (i % 3 === 0) { for (const s of [-1, 1]) P.box(off(s * W * 0.72, z * c + 0.12), dir, up, 0.13, 0.12, 0.13, MW.COOL, 1, 4); }
      // legs
      if (lift > 0.8) for (const s of [-1, 1]) { const top = off(s * W * 0.6, 0), g = V3.norm(V3.mad(top, 1, ax, s * lift * 0.22)); P.bar(top, A(g, this.R(g) - 0.2), 0.11, MW.HULL); if (i % 2) { const g2 = V3.norm(V3.mad(top, 1, ax, -s * W * 1.1)); P.bar(top, A(g2, this.R(g2) + lift * 0.4), 0.06, MW.DARK); } }
      else P.box(V3.mad(m, 1, up, -0.4), dir, up, 0.3, 0.7, W * 1.7, MW.DARK);
      if (i % 9 === 4) for (const s of [-1, 1]) { const g = V3.norm(V3.mad(m, 1, ax, s * (W + 1.1))), R = this.R(g); P.box(A(g, R + 0.3), dir, g, 1.3, 0.7, 0.8, MW.HULL); P.drum(A(g, R + 0.8), g, 0.28, 0.5, MW.RUST); P.box(A(g, R + 0.4), dir, g, 1.0, 0.09, 0.86, MW.WARM, 1, 1.6); }
      prev = q;
    }
    // loading hall at the start, ring of light where cargo leaves
    if (built > 0.05) { const d = w.p, dir = V3.cross(ax, d), R = this.R(d); P.box(A(d, R + 0.7), dir, d, 2.4, 1.5, W * 3.4, MW.HULL); P.box(A(d, R + 1.6), dir, d, 1.7, 0.4, W * 2.2, MW.PALE); P.box(A(d, R + 0.8), dir, d, 2.0, 0.12, W * 3.45, MW.WARM, 1, 1.8); P.dome(A(d, R + 1.8), d, 0.16, 0.2, MW.WARM, 5, 4); }
    if (built >= 1) { const [d, h] = pt(1), dir = V3.cross(ax, d); for (let i = 0; i < 12; i++) { const b = i * 0.5236, o = V3.mad(ax, Math.cos(b), d, Math.sin(b)), t = V3.mad(ax, -Math.sin(b), d, Math.cos(b)); P.box(V3.mad(A(d, h + 0.35), 1, o, W * 1.35), t, dir, W * 0.76, 0.3, 0.16, i % 2 ? MW.COOL : MW.HULL, i % 2 ? 1 : 0, i % 2 ? 4 : 0); } }
  }

  // places in blocks over a round area, called with direction, two axes, order 0..1
  blocks(w, sx, sz, per, road, det, fn) {
    const p = w.p, e = V3.side(p), f = V3.cross(p, e), M = w.a * 100, nx = Math.ceil(M / sx), nz = Math.ceil(M / sz);
    let k = 0;
    for (let i = -nx; i <= nx; i++) for (let j = -nz; j <= nz; j++) {
      if ((((i % per) + per) % per) === 0 && road) continue; if ((((j % (per * 2)) + per * 2) % (per * 2)) === 0 && road) continue;
      const x = i * sx, z = j * sz, q = Math.hypot(x, z); if (q > M * 0.97 || q < 1.7) continue; k++;
      if (det < 1 && k % 3) continue;
      const d = MercWorks.polar(p, e, f, q / 100, Math.atan2(z, x)); fn(d, V3.norm(V3.mad(e, 1, d, -V3.dot(e, d))), q / M, k);
    }
  }
  make_solar(P, w, built, lv, det) {
    const A = MercWorks.at, rnd = MercWorks.rnd, s = 1.12 + 0.06 * lv;
    this.blocks(w, s, s, 7, true, det, (d, e, o, k) => {
      const R = this.R(d), h = 0.45 + 0.12 * lv;
      if (o * 0.85 + rnd(k, 2) * 0.15 > built) { if (k % 2) P.box(A(d, R + 0.2), e, d, 0.06, 0.5, 0.06, MW.GOLD); return; }
      P.box(A(d, R + h), e, d, s * 0.88, 0.05, s * 0.88, null, 2, rnd(k, 4));
      if (det === 1 && k % 2) P.box(A(d, R + h * 0.45), e, d, 0.09, h, 0.09, MW.DARK);
    });
    const p = w.p, e = V3.side(p), f = V3.cross(p, e), R = this.R(p), M = w.a * 100;
    P.box(A(p, R + 0.5), e, p, 2.0, 1.1, 1.4, MW.HULL); P.drum(A(p, R + 1.2), p, 0.5, 0.7, MW.PALE); P.box(A(p, R + 0.6), e, p, 2.05, 0.1, 1.2, MW.WARM, 1, 1.8); for (let i = 0; i < 1 + lv; i++) { const q = V3.norm(V3.mad(p, 1, e, (i - lv / 2) * 0.007)); P.bar(A(q, R + 1), A(q, R + 3.2), 0.09, MW.PALE); } P.dome(A(p, R + 3.2), p, 0.16, 0.16, MW.WARM, 5, 4);
    // cables and lamps along the rim
    const n = Math.round(M * 6.28 / 1.6 * det); for (let i = 0; i < n; i++) { if (i / n > built) continue; const d = MercWorks.polar(p, e, f, w.a, i / n * 6.2832), r = this.R(d), t = V3.norm(V3.cross(p, d)); P.box(A(d, r + 0.12), t, d, 1.65, 0.2, 0.2, MW.HULL); if (i % 4 === 0) P.box(A(d, r + 0.35), t, d, 0.14, 0.2, 0.14, MW.COOL, 1, 3); }
  }
  make_radiator(P, w, built, lv, det) {
    const A = MercWorks.at, rnd = MercWorks.rnd, h = 1.0 + 0.42 * lv, G = 1.1 + 0.35 * lv;
    this.blocks(w, 2.6, 0.95, 5, true, det, (d, e, o, k) => {
      const R = this.R(d);
      if (o * 0.85 + rnd(k, 2) * 0.15 > built) { P.box(A(d, R + h / 2), e, d, 0.07, h, 0.07, MW.GOLD); P.box(A(d, R + h), e, d, 2.2, 0.06, 0.06, MW.GOLD); return; }
      P.box(A(d, R + h / 2 + 0.12), e, d, 2.25, h, 0.1, MW.DARK, 3, G * (0.7 + 0.4 * rnd(k, 5)) * (1 - 0.35 * o));
      P.box(A(d, R + 0.12), e, d, 2.45, 0.24, 0.34, MW.HULL);
    });
    const p = w.p, e = V3.side(p), f = V3.cross(p, e), R = this.R(p); P.drum(A(p, R + 0.7), p, 1.2, 1.5, MW.HULL); P.dome(A(p, R + 1.45), p, 1.05, 0.7, MW.PALE); P.dome(A(p, R + 2.2), p, 0.15, 0.2, MW.WARM, 5, 4);
    // main pipes
    for (let j = 0; j < 4; j++) { const n = Math.round(w.a * 100 / 1.5); for (let i = 1; i < n; i++) { if (i / n > built) continue; const d = MercWorks.polar(p, e, f, w.a * i / n, j * 1.5708 + 0.002), o = V3.norm(V3.mad(d, V3.dot(d, p), p, -1)); P.box(A(d, this.R(d) + 0.3), o, d, 1.56, 0.3, 0.45, i % 3 ? MW.PALE : MW.RUST); } }
  }

  // ---------------- works in orbit ----------------
  ringSize(w) { const lv = MercWorks.level(w); return { r: Merc.ringHeight(w) * 100, wide: 2.0 + lv * 0.85, tall: 1.0 + lv * 0.12, lv }; }
  make_ring(P, w, built, lv, det, sim) {
    const { r, wide, tall } = this.ringSize(w), fr = Merc.frame(w), ax = w.axis, A = MercWorks.at, N = det < 1 ? 60 : 240, done = det < 1 ? Math.PI : Merc.ringDone(w), half = Math.round(done / Math.PI * N / 2), st = Math.PI * 2 / N;
    const dir = (g) => V3.mad(fr.u, Math.cos(g), fr.v, Math.sin(g)), W = wide / 2, T = tall / 2;
    const at = (g, s, u) => { const d = dir(g), R = r + u; return [d[0] * R + ax[0] * s, d[1] * R + ax[1] * s, d[2] * R + ax[2] * s]; };
    for (let i = -half; i < half; i++) {
      const g0 = i * st, g1 = g0 + st, m = g0 + st / 2, d = dir(m), t = V3.cross(ax, d), len = r * st * 1.01, k = i & 1, h = ((i % 12) + 12) % 12;
      if (det < 1) { P.box(at(m, 0, 0), t, d, len, tall, wide, MW.HULL); continue; }
      for (const s of [-1, 1]) for (const u of [-1, 1]) P.box(at(m, s * W, u * T), t, d, len, 0.2, 0.2, MW.HULL);
      P.box(at(m, 0, -0.02), t, d, len, 0.36, wide * 0.36, MW.DARK); // the running tube
      P.box(at(m, 0, 0.2), t, d, len * 0.7, 0.1, wide * 0.1, MW.COOL, 4, i / 12);
      for (const s of [-1, 1]) { P.box(at(m, s * W * 0.62, T * 0.7), t, d, len * 0.94, 0.09, wide * 0.24, h % 3 ? MW.HULL : MW.PALE); P.bar(at(g0, s * W, k ? -T : T), at(g1, s * W, k ? T : -T), 0.1, MW.PALE); P.box(at(m, s * (W + 0.02), 0), t, d, len * 0.7, 0.07, 0.24, MW.WARM, 1, h % 4 ? 1.1 : 3.4); }
      P.bar(at(g0, -W * (k ? 1 : -1), -T), at(g1, W * (k ? 1 : -1), -T), 0.1, MW.PALE);
      for (const u of [-1, 1]) P.box(at(g0, 0, u * T), ax, d, wide, 0.13, 0.16, MW.HULL); for (const s of [-1, 1]) P.box(at(g0, s * W, 0), d, t, tall, 0.13, 0.16, MW.HULL);
      if (h === 6) { // a station every 18 degrees
        P.box(at(m, 0, T + 0.35), t, d, 2.6, 0.7, wide * 0.8, MW.HULL); P.box(at(m, 0, T + 0.85), t, d, 1.5, 0.5, wide * 0.42, MW.PALE); P.box(at(m, 0, T + 0.4), t, d, 2.1, 0.1, wide * 0.83, MW.WARM, 1, 2);
        for (const s of [-1, 1]) { P.drum(at(m, s * (W + 0.55), 0), t, 0.42, 2.0, MW.PALE); P.bar(at(m, s * W * 0.4, T + 0.7), at(m, s * W * 0.4, T + 2), 0.05, MW.PALE); }
        P.drum(at(m, 0, -T - 0.35), d, 0.75, 0.7, MW.HULL);
      }
      if (h === 0 && i !== -half) { // cables to the ground
        for (const s of [-1, 1]) { const top = at(g0, s * W * 0.8, -T), g = V3.norm(V3.mad(dir(g0), 1, ax, s * 0.055)), R = this.R(g); if (sim && !sim.broken && R > 88) { P.bar(top, A(g, R), 0.075, MW.PALE, 0, 0.05); P.box(A(g, R + 0.4), t, g, 0.9, 0.9, 0.9, MW.HULL); P.box(A(g, R + 0.95), t, g, 0.4, 0.14, 0.4, MW.WARM, 1, 4); for (let q = 1; q < 5; q++) P.box(V3.mad(top, 1 - q / 5, A(g, R), q / 5), t, g, 0.2, 0.42, 0.2, MW.COOL, 1, 2.6); } else P.bar(top, V3.mad(top, 1, V3.norm(top), -7), 0.07, MW.PALE, 0, 0.05); }
        P.dome(at(g0, 0, T), dir(g0), 0.2, 0.2, MW.WARM, 5, 4);
      }
    }
    // open ends under construction: bare frame, cranes and welding light
    if (det === 1 && done < Math.PI - 0.01) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const g = s * (half * st + i * st), g1 = g + s * st, d = dir(g), t = V3.cross(ax, d), k = 1 - i / 6;
      for (const a of [-1, 1]) for (const u of [-1, 1]) if (MercWorks.rnd(i * 4 + a + u * 2 + 9, s + 2) < k) P.bar(at(g, a * W, u * T), at(g1, a * W, u * T), 0.1, MW.GOLD);
      if (i < 4) { P.box(at(g1, 0, T), ax, d, wide, 0.09, 0.09, MW.GOLD); P.box(at(g1, 0, -T), ax, d, wide, 0.09, 0.09, MW.GOLD); }
      P.box(at(g + s * st * 0.6, W * (MercWorks.rnd(i, 7) * 2 - 1), T * (i & 1 ? 1 : -1)), t, d, 0.2, 0.2, 0.2, null, 7, 26);
      if (i === 0) for (const a of [-1, 1]) { const b0 = at(g, a * W, T), b1 = at(g, a * W, T + 2.4), b2 = at(g + s * st * 2.6, a * W * 0.4, T + 2.0); P.bar(b0, b1, 0.18, MW.GOLD); this.truss(P, b1, b2, 0.3, 0.3, 6, 0.06, MW.GOLD); P.bar(b2, at(g + s * st * 2.6, a * W * 0.4, T + 0.3), 0.05, MW.PALE); P.box(b1, t, d, 0.5, 0.4, 0.4, MW.HOT, 1, 3); }
    }
  }
  // the ring a hung work is on, and its own frame there
  spot(w, sim) { const R = sim.work(w.ring); if (!R) return null; const d = Merc.ringPoint(R, w.ang), z = this.ringSize(R); return { R, d, ax: R.axis, t: V3.cross(R.axis, d), r: z.r, W: z.wide / 2, T: z.tall / 2 }; }
  make_yard(P, w, built, lv, det, sim) {
    const s = this.spot(w, sim); if (!s) return;
    const at = (x, y, z) => { const R = s.r + y; return [s.d[0] * R + s.t[0] * x + s.ax[0] * z, s.d[1] * R + s.t[1] * x + s.ax[1] * z, s.d[2] * R + s.t[2] * x + s.ax[2] * z]; }, { t, d, ax } = s;
    const n = 1 + lv, y0 = s.T;
    // spine standing out from the ring, bays along it, a mirror being unrolled on each side
    this.truss(P, at(0, y0, 0), at(0, y0 + 3.4 + n * 2.6, 0), 1.3, 1.3, 4 + n * 2, 0.16, MW.PALE);
    P.box(at(0, y0 + 0.7, 0), t, d, 5.2, 1.4, s.W * 2.2, MW.HULL); P.box(at(0, y0 + 0.8, 0), t, d, 4.6, 0.14, s.W * 2.25, MW.WARM, 1, 2);
    for (let i = 0; i < n; i++) {
      const y = y0 + 3.2 + i * 2.6; if ((i + 0.5) / n > built) { this.scaffold(P, V3.norm(at(0, y, 0)), s.r + y - 1, 2, 1.6); continue; }
      P.box(at(0, y, 0), ax, d, 4.2, 0.9, 1.7, MW.HULL); P.box(at(0, y + 0.1, 0), ax, d, 4.0, 0.12, 1.76, MW.COOL, 1, 2.4);
      for (const q of [-1, 1]) {
        P.drum(at(0, y, q * 2.7), t, 0.95, 3.4, MW.PALE); for (const x of [-1, 1]) P.drum(at(x * 1.75, y, q * 2.7), t, 1.15, 0.14, MW.RUST);
        P.box(at(0, y + 0.85, q * 6.6), ax, d, 7.6, 0.04, 3.1, null, 6); // foil
        for (const x of [-1, 1]) P.box(at(x * 1.65, y + 0.85, q * 6.6), ax, d, 7.8, 0.12, 0.12, MW.GOLD); P.box(at(0, y + 0.85, q * 10.5), t, d, 3.6, 0.22, 0.22, MW.GOLD); for (const x of [-1, 1]) P.box(at(x * 1.8, y + 1.05, q * 10.5), t, d, 0.22, 0.22, 0.22, MW.COOL, 1, 6);
      }
    }
    P.dome(at(0, y0 + 3.4 + n * 2.6, 0), d, 0.35, 0.35, MW.WARM, 5, 5);
  }
  make_wings(P, w, built, lv, det, sim) {
    const s = this.spot(w, sim); if (!s) return;
    const at = (x, y, z) => { const R = s.r + y; return [s.d[0] * R + s.t[0] * x + s.ax[0] * z, s.d[1] * R + s.t[1] * x + s.ax[1] * z, s.d[2] * R + s.t[2] * x + s.ax[2] * z]; }, { t, d, ax } = s;
    const rows = 1 + Math.floor((lv - 1) / 2) + (lv > 1 ? 1 : 0), len = 13 + lv * 2.2, seg = 6, G = 1.0 + 0.28 * lv;
    P.box(at(0, 0, 0), t, d, 4 + rows * 1.2, s.T * 2 + 1.1, s.W * 2 + 0.9, MW.HULL); P.box(at(0, 0.2, 0), t, d, 3.6 + rows, 0.14, s.W * 2 + 0.96, MW.WARM, 1, 2); P.dome(at(0, s.T + 0.55, 0), d, 0.3, 0.3, MW.WARM, 5, 5);
    for (let r = 0; r < rows; r++) for (const q of [-1, 1]) {
      const x = 0, y = (r - (rows - 1) / 2) * 1.7 + (rows > 1 ? 0 : 0), z0 = s.W + 0.6, L = len / seg;
      P.drum(at(x, y, q * (z0 + len / 2)), ax, 0.2, len, MW.PALE);
      for (let i = 0; i < seg; i++) {
        const z = q * (z0 + (i + 0.5) * L);
        for (const u of [-1, 1]) { if ((i + 0.5) / seg > built) { for (const e of [-0.45, 0.45]) P.box(at(x + u * 1.6, y, z + e * L), t, d, 2.8, 0.07, 0.07, MW.GOLD); continue; } P.box(at(x + u * 1.62, y, z), t, d, 2.75, 0.09, L * 0.9, MW.DARK, 3, G * (1.15 - 0.09 * i)); P.box(at(x + u * 3.05, y, z), t, d, 0.12, 0.2, L * 0.96, MW.HULL); }
        P.box(at(x, y, z + q * L * 0.5), t, d, 6.2, 0.12, 0.12, MW.HULL);
      }
      P.box(at(x, y, q * (z0 + len + 0.2)), t, d, 0.3, 0.3, 0.3, MW.HOT, 1, 6);
    }
  }
  heads(w) { const lv = MercWorks.level(w), L = V3.angle(w.p, w.q) / DEG; return Math.max(2, Math.round(L / (6.4 - lv * 0.7))); }
  splitAt(w, sim) { let h = 134; for (const R of sim.rings()) if (Math.abs(V3.dot(V3.slerp(w.p, w.q, 0.5), R.axis)) < Math.sin(MERC.REACH)) h = Math.min(h, Merc.ringHeight(R) * 100); return h - 5.5; }
  make_splitter(P, w, built, lv, det, sim) {
    const A = MercWorks.at, ax = V3.norm(V3.cross(w.p, w.q)), L = V3.angle(w.p, w.q), h = this.splitAt(w, sim), n = Math.max(4, Math.round(L / DEG / 1.6)), pt = (t, s, u) => { const d = V3.slerp(w.p, w.q, t), r = h + (u || 0); return [d[0] * r + ax[0] * s, d[1] * r + ax[1] * s, d[2] * r + ax[2] * s]; }, W = 1.0 + 0.12 * lv;
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, d = V3.slerp(w.p, w.q, t0), t = V3.cross(ax, d); const gold = (i + 0.5) / n > built;
      for (const s of [-1, 1]) this.truss(P, pt(t0, s * W), pt(t1, s * W), 0.45, 0.8, 2, 0.1, gold ? MW.GOLD : MW.PALE);
      if (gold) continue; P.box(pt((t0 + t1) / 2, 0, 0.55), t, d, L * h / n, 0.12, W * 2.1, MW.HULL); if (i % 2 === 0) for (const s of [-1, 1]) P.box(pt(t0, s * (W + 0.3), 0), t, d, 0.35, 0.16, 0.12, MW.WARM, 1, 3.5);
      if (i % 3 === 0) { const R = sim.rings().map(R => [Math.abs(V3.dot(d, R.axis)), R]).sort((a, b) => a[0] - b[0])[0]; if (R && R[0] < Math.sin(MERC.REACH)) { const q = V3.norm(V3.mad(d, 1, R[1].axis, -V3.dot(d, R[1].axis))), z = Merc.ringHeight(R[1]) * 100 - 0.6; for (const s of [-1, 1]) P.bar(pt(t0, s * W, 0.4), V3.mad(A(q, z), 1, R[1].axis, s * 1.2 * (V3.dot(ax, R[1].axis) < 0 ? -1 : 1)), 0.1, MW.HULL); } } }
    const m = this.heads(w); for (let i = 0; i < m; i++) {
      const f = (i + 0.5) / m; if (f > built) continue; const spin = { axis: ax, rate: 0.7, osc: L / m * 0.36, ph: i * 2.1 }, d = V3.slerp(w.p, w.q, f), t = V3.cross(ax, d), k = 0.85 + lv * 0.13;
      P.box(A(d, h - 0.6), t, d, 2.0 * k, 0.8, W * 2.7, MW.HULL, 0, 0, spin); P.box(A(d, h - 0.6), t, d, 2.06 * k, 0.12, W * 2.4, MW.HOT, 1, 3, spin); P.drum(A(d, h - 1.6 * k), d, 0.85 * k, 1.5 * k, MW.DARK, 0, 0, spin); P.drum(A(d, h - 2.6 * k), d, 0.55 * k, 0.9 * k, MW.PALE, 0, 0, spin); P.drum(A(d, h - 3.05 * k), d, 0.62 * k, 0.16, [1, 0.72, 0.4], 1, 7, spin);
      for (let j = 0; j < 4; j++) { const o = V3.mad(t, Math.cos(j * 1.5708 + 0.78), ax, Math.sin(j * 1.5708 + 0.78)); P.box(V3.mad(A(d, h - 1.7 * k), 1, o, 1.0 * k), V3.cross(o, d), d, 0.3, 1.7 * k, 0.24, MW.RUST, 0, 0, spin); }
      if (det === 1) P.dome(A(d, h + 0.8), d, 0.18, 0.18, MW.WARM, 5, 4, spin);
    }
  }

  // ---------------- cutting beams ----------------
  makeBeams() {
    const g = new THREE.InstancedBufferGeometry(), c = new THREE.PlaneGeometry(1, 1); g.setIndex(c.index); g.setAttribute('position', c.attributes.position); this.beamData = new Float32Array(256 * 8); this.beamBuf = new THREE.InstancedInterleavedBuffer(this.beamData, 8, 1); this.beamBuf.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('b0', new THREE.InterleavedBufferAttribute(this.beamBuf, 4, 0)); g.setAttribute('b1', new THREE.InterleavedBufferAttribute(this.beamBuf, 4, 4)); g.instanceCount = 0;
    // b0: top and width, b1: bottom and strength. A negative width marks the glow on the ground
    this.beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 b0, b1; varying vec2 vQ; varying float vK, vG; void main() { vQ = position.xy * 2.0; vK = b1.w; vG = b0.w < 0.0 ? 1.0 : 0.0; vec3 p;
        if (vG > 0.5) { vec3 n = normalize(b1.xyz), x = normalize(cross(n, vec3(0.1, 1.0, 0.0))), y = cross(n, x); p = b1.xyz + n * 0.9 + (x * vQ.x + y * vQ.y) * -b0.w; }
        else { vec3 m = mix(b1.xyz, b0.xyz, position.y + 0.5), a = normalize(b0.xyz - b1.xyz), s = normalize(cross(a, cameraPosition - m)); p = m + s * vQ.x * b0.w * mix(1.5, 1.0, position.y + 0.5); }
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `varying vec2 vQ; varying float vK, vG; uniform float uTime; void main() { if (vG > 0.5) { float r = dot(vQ, vQ); if (r > 1.0) discard; float g = (1.0 - r) * (1.0 - r); gl_FragColor = vec4((vec3(1.0, 0.32, 0.06) * g * 2.2 + vec3(1.0, 0.8, 0.5) * pow(g, 8.0) * 9.0) * vK, 1.0); return; }
        float x = abs(vQ.x), core = exp(-x * x * 60.0), hal = exp(-x * x * 7.0) * (1.0 - x); float f = 0.86 + 0.14 * sin(vQ.y * 34.0 + uTime * 30.0); gl_FragColor = vec4((vec3(1.0, 0.86, 0.66) * core * 11.0 + vec3(1.0, 0.33, 0.07) * hal * 1.5) * f * vK, 1.0); }` }));
    this.beam.frustumCulled = false; this.beam.renderOrder = 4;
  }
  aimBeams(sim, time, dt) {
    let n = 0; const D = this.beamData;
    for (const w of sim.works) if (w.type === 'splitter' && (w.flow > 0.01 || (this.have.get(w.id) || {}).fire > 0.01)) {
      const h = this.have.get(w.id); if (!h) continue; h.fire = (h.fire || 0) + ((w.flow > 0.01 ? 0.45 + 0.55 * Math.min(1, w.run) : 0) - (h.fire || 0)) * (1 - Math.exp(-dt * 2.5));
      const m = this.heads(w), built = MercWorks.built(w), lv = MercWorks.level(w), L = V3.angle(w.p, w.q), alt = h.alt, k = 0.85 + lv * 0.13, pow = h.fire;
      for (let i = 0; i < m && n < 254; i++) { const f = (i + 0.5) / m; if (f > built) continue; const g = L / m * 0.36 * Math.sin(h.phase * 0.7 + i * 2.1), d = V3.slerp(w.p, w.q, U.clamp(f + g / L, 0, 1)), top = alt - 3.1 * k, bot = Math.min(top - 1, this.R(d) - 0.4), fl = pow * (0.85 + 0.15 * Math.sin(time * 9 + i * 3));
        D.set([d[0] * top, d[1] * top, d[2] * top, 0.75 * k, d[0] * bot, d[1] * bot, d[2] * bot, fl], n++ * 8); D.set([0, 0, 0, -3.2 * k, d[0] * bot, d[1] * bot, d[2] * bot, fl], n++ * 8); }
    }
    this.beam.geometry.instanceCount = n; this.beam.visible = n > 0; if (n) { this.beamBuf.clearUpdateRanges(); this.beamBuf.addUpdateRange(0, n * 8); this.beamBuf.needsUpdate = true; }
  }

  // ---------------- streams of matter ----------------
  // each grain runs along its own curve in the graphics card: four points, seed, speed, size, kind
  makeStreams() {
    this.stream = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 position1, position2, position3; attribute vec4 aG; attribute vec2 aH; varying vec4 vC; varying float vK; varying vec3 vD; uniform float uPx, uMany; ${MW_GLSL}
        vec3 way(vec3 a, vec3 b, vec3 c, vec3 d, float t) { float u = 1.0 - t; return a * u * u * u + b * 3.0 * u * u * t + c * 3.0 * u * t * t + d * t * t * t; }
        void main() { float slot = aH.x, kind = aH.y; vec4 t0 = tab(slot, 0.25), t1 = tab(slot, 0.75); float t = fract(aG.x + uTime * aG.y), u = 1.0 - t; vec3 a = position, b = position1, c = position2, d = position3;
          if (kind > 2.5 && kind < 3.5) { b = a + normalize(a) * 26.0; c = b + uSun * 160.0 + position2; d = a + uSun * 620.0 + position3; float al = dot(b, uSun); if (al < 0.0) { vec3 side = b - uSun * al; side = normalize(side + position2 * 0.05) * 190.0; c = side; d = side * 1.4 + uSun * 500.0; } }
          vec3 p = way(a, b, c, d, t);
          float on = clamp((t1.x * 1.08 - fract(aG.x * 91.7 + aG.w * 7.1)) * 12.0, 0.0, 1.0), day = lit(p), tw = 0.6 + 0.4 * sin(uTime * 5.0 + aG.x * 80.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float s = aG.z; vec3 col; float al = 1.0, add = 1.0; vK = kind;
          if (kind < 0.5) { col = mix(vec3(1.0, 0.50, 0.17) * 1.7, vec3(0.85, 0.72, 0.60) * (0.25 + 1.0 * day), smoothstep(0.0, 0.8, t)); al = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.92, t); }
          else if (kind < 1.5) { col = mix(vec3(1.0, 0.75, 0.45) * 5.0, vec3(1.0, 0.24, 0.05) * 1.9, smoothstep(0.0, 0.75, t)); al = smoothstep(0.0, 0.03, t) * smoothstep(1.0, 0.9, t); }
          else if (kind < 2.5) { col = vec3(0.42, 0.36, 0.30) * (0.02 + 1.1 * day); al = 0.10 * sin(t * 3.1416); add = 0.0; s *= 0.5 + t; }
          else if (kind < 3.5) { float f = pow(abs(sin(uTime * 0.9 + aG.x * 400.0)), 18.0); col = vec3(0.75, 0.88, 1.0) * (0.5 + 6.5 * f) * (0.12 + 0.88 * day); al = smoothstep(0.0, 0.04, t) * smoothstep(1.0, 0.7, t); s *= 0.85 + 0.4 * f; }
          else if (kind < 4.5) { col = vec3(1.0, 0.80, 0.55) * (0.35 + 1.5 * day) ; al = smoothstep(1.0, 0.35, t); }
          else { col = vec3(0.55, 0.82, 1.0) * 3.4; al = 1.0; }
          // never smaller than two pixels: small ones get weaker instead, so nothing blinks as it moves
          float px = s * uPx * projectionMatrix[1][1] / max(1.0, -mv.z) * 1.25, pm = max(px, 2.2); if (add > 0.5) al *= min(1.0, 0.22 + 0.78 * px / pm) * pow(uMany, -0.75);
          // near ones are drawn out along their way
          vD = vec3(1.0, 0.0, 1.0); float run = kind < 1.5 || kind > 3.5 ? smoothstep(3.0, 9.0, px) : 0.0;
          if (run > 0.0) { vec4 q = projectionMatrix * modelViewMatrix * vec4(way(a, b, c, d, min(1.0, t + 0.004)), 1.0); vec2 w = (q.xy / q.w - gl_Position.xy / gl_Position.w) * vec2(projectionMatrix[1][1] / projectionMatrix[0][0], 1.0); if (dot(w, w) > 1e-10) vD = vec3(normalize(w), 1.0 + 1.6 * run); }
          gl_PointSize = min(pm * vD.z, 220.0); al *= on * smoothstep(0.6, 4.0, -mv.z);
          if (on <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vC = vec4(col * tw * al, al * (1.0 - add)); if (add < 0.5) vC = vec4(col * al, al); }`,
      fragmentShader: `varying vec4 vC; varying float vK; varying vec3 vD; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y; q = vec2(dot(q, vD.xy), dot(q, vec2(-vD.y, vD.x)) * vD.z); float r = dot(q, q); if (r > 1.0) discard; float o = 1.0 - r, a = vK > 1.5 && vK < 2.5 ? o * o : o * o * (0.35 + 1.25 * exp(-r * 4.0)); gl_FragColor = vC * a * (vK > 1.5 && vK < 2.5 ? 1.0 : 1.15); }` }));
    this.stream.frustumCulled = false; this.stream.visible = false; this.stream.renderOrder = 5;
  }
  // list of [a, b, c, d, seed, speed, size, salt, slot, kind]
  static grain(L, a, b, c, d, i, speed, size, slot, kind) { L.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2], U.hash2(i, 11, 5), speed * (0.8 + 0.4 * U.hash2(i, 12, 5)), size * (0.6 + 0.9 * U.hash2(i, 13, 5)), U.hash2(i, 14, 5), slot, kind); }
  arcStream(L, p, q, t0, t1, ht, n, speed, size, slot, kind, wob, seed) { // along a circle, in pieces short enough for one curve
    const LL = V3.angle(p, q) * (t1 - t0), k = Math.max(1, Math.ceil(LL / 0.45)), ax = V3.norm(V3.cross(p, q));
    for (let j = 0; j < k; j++) for (let i = 0; i < n / k; i++) { const a = t0 + (t1 - t0) * j / k, b = t0 + (t1 - t0) * (j + 1) / k, s = (U.hash2(i, j, 21) - 0.5) * wob, g = (t) => { const d = V3.slerp(p, q, t), r = ht(t, d); return V3.mad([d[0] * r, d[1] * r, d[2] * r], 1, ax, s); }; const A = g(a), D = g(b), f = LL / k / 3 * 1.01, dA = V3.cross(ax, A), dD = V3.cross(ax, D); MercWorks.grain(L, A, V3.mad(A, 1, dA, f), V3.mad(D, 1, dD, -f), D, i + j * 311 + seed, speed / (LL / k * 100), size, slot, kind); }
  }
  streamsOf(w, sim, slot) {
    const many = this.q.grains || 1, L = [], G = MercWorks.grain, A = MercWorks.at, h2 = (i, k) => U.hash2(i, k, 33), lv = MercWorks.level(w), seed = w.id * 1000;
    if (w.type === 'mine') {
      const e = V3.side(w.p), f = V3.cross(w.p, e), via = sim.liftersFor(w), n = Math.round(420 * Math.sqrt(w.a / 0.17) * (0.7 + 0.5 * lv) * many);
      for (let i = 0; i < 26; i++) { const d = MercWorks.polar(w.p, e, f, w.a * Math.sqrt(h2(i, 1)) * 0.95, h2(i, 2) * 6.283), d2 = V3.norm(V3.mad(d, 1, V3.mad(e, h2(i, 3) - 0.5, f, h2(i, 4) - 0.5), 0.06)), R = this.R(d); G(L, A(d, R), A(d, R + 1), A(d2, R + 1.7), A(d2, R + 2.4), i + seed, 0.07, 4.2, slot, 2); }
      via.slice(0, 2).forEach((v, k) => { for (let i = 0; i < n; i++) {
        const d = MercWorks.polar(w.p, e, f, w.a * Math.sqrt(h2(i, 5 + k)) * 0.92, h2(i, 7) * 6.283), R = this.R(d); let to, top, spread;
        if (v.type === 'ring') { let q = V3.norm(V3.mad(w.p, 1, v.axis, -V3.dot(w.p, v.axis))); const done = Merc.ringDone(v), st = 18 * DEG, g = Merc.ringAngle(v, q); q = Merc.ringPoint(v, U.clamp((Math.floor(g / st) + 0.542) * st, -done, done)); to = q; top = Merc.ringHeight(v) * 100 - 1; spread = 0.004; }
        else { const LL = V3.angle(v.p, v.q), ax = V3.norm(V3.cross(v.p, v.q)); let t = V3.norm(V3.mad(w.p, 1, ax, -V3.dot(w.p, ax))), u = U.clamp(V3.angle(v.p, t) / LL * (V3.dot(V3.cross(v.p, t), ax) < 0 ? 0 : 1), 0, 0.6); to = V3.slerp(v.p, v.q, u); top = this.R(to) + 0.8; spread = 0.008; }
        const far = V3.angle(d, to), o = V3.norm(V3.mad(to, 1, [h2(i, 8) - 0.5, h2(i, 9) - 0.5, h2(i, 10) - 0.5], spread)), rise = v.type === 'ring' ? 9 : 1 + far * 22;
        G(L, A(d, R + 0.3), A(d, R + rise), A(v.type === 'ring' ? V3.norm(V3.mad(d, 0.25, o, 0.75)) : V3.norm(V3.mad(d, 0.4, o, 0.6)), v.type === 'ring' ? top - 15 : top + rise), A(o, top), i + seed + k * 5000, 0.16, 0.15, slot, 0); } });
    }
    if (w.type === 'track') {
      const Lg = V3.angle(w.p, w.q), z = 0.6 + 0.06 * lv, n = Math.round((300 + 120 * lv) * many), ax = V3.norm(V3.cross(w.p, w.q)), end = Math.min(1, Lg * 3) * 7;
      this.arcStream(L, w.p, w.q, 0, 1, (t, d) => { const k = Math.max(0, (t - 0.62) / 0.38); return this.R(d) + 0.6 + end * k * k * k + z * 0.45; }, n * 0.3, 16, 0.24, slot, 5, 0.25, seed);
      const d = w.q, a = A(d, this.R(d) + 0.6 + end + z * 0.45), dir = V3.norm(V3.mad(V3.cross(ax, d), 1, d, 0.42));
      for (let i = 0; i < n; i++) { const s = [h2(i, 1) - 0.5, h2(i, 2) - 0.5, h2(i, 3) - 0.5]; G(L, a, V3.mad(a, 1, dir, 60), V3.mad(V3.mad(a, 1, dir, 125), 1, s, 5), V3.mad(V3.mad(V3.mad(a, 1, dir, 215), 1, d, 25), 1, s, 22), i + seed, 0.11, 0.2, slot, 4); }
    }
    if (w.type === 'ring') { // loads leave the ring at four of its stations
      const f = Merc.frame(w), done = Merc.ringDone(w), r = this.ringSize(w).r, n = Math.round((260 + 110 * lv) * many);
      for (let k = 0; k < 4; k++) { const g = (k < 2 ? k - 1 : k === 2 ? 4 : -6) * 18 * DEG + 9.75 * DEG; if (Math.abs(g) > done) continue; const d = V3.mad(f.u, Math.cos(g), f.v, Math.sin(g)), t = V3.cross(w.axis, d), a = A(d, r + 1), dir = V3.norm(V3.mad(t, 1, d, 0.25)); for (let i = 0; i < n; i++) { const s = [h2(i, 1) - 0.5, h2(i, 2) - 0.5, h2(i, 3) - 0.5]; G(L, a, V3.mad(a, 1, dir, 55), V3.mad(V3.mad(a, 1, dir, 120), 1, s, 7), V3.mad(V3.mad(a, 1, dir, 230), 1, s, 28), i + seed + k * 2000, 0.10, 0.2, slot, 4); } }
      const m = Math.max(1, Math.round(done * 2 / 0.4)); for (let j = 0; j < m; j++) { const g0 = -done + j / m * done * 2, g1 = g0 + done * 2 / m, p = V3.mad(f.u, Math.cos(g0), f.v, Math.sin(g0)), q = V3.mad(f.u, Math.cos(g1), f.v, Math.sin(g1)); this.arcStream(L, p, q, 0, 1, () => r + 0.35, Math.max(4, Math.round(16 * many)), 12, 0.2, slot, 5, 0.6, seed + j * 40); }
    }
    if (w.type === 'splitter') { const m = this.heads(w), n = Math.round((330 + 90 * lv) * many), h = this.splitAt(w, sim), ax = V3.norm(V3.cross(w.p, w.q)), built = MercWorks.built(w);
      for (let j = 0; j < m; j++) { if ((j + 0.5) / m > built) continue; for (let i = 0; i < n * 6 / Math.max(6, m); i++) { const t = U.clamp((j + 0.5 + (h2(i, j) - 0.5) * 1.1) / m, 0, 1), s = (h2(i, j + 40) - 0.5) * 0.085, d = V3.norm(V3.mad(V3.slerp(w.p, w.q, t), 1, ax, s)), R = this.R(d), side = s < 0 ? -1 : 1, o = V3.norm(V3.mad(V3.slerp(w.p, w.q, (j + 0.5) / m), 1, ax, side * 0.022)); G(L, A(d, R), A(V3.norm(V3.mad(d, 1, ax, s * 0.9)), R + (h - R) * 0.35), A(V3.norm(V3.mad(o, 1, ax, side * 0.03)), h - 6), A(o, h + 4.6), i + j * 3000 + seed, 0.17, 0.2, slot, 1); } } }
    if (w.type === 'yard') { const s = this.spot(w, sim); if (s) for (let i = 0; i < (120 + lv * 100) * many; i++) { const y = s.r + s.T + 4 + h2(i, 1) * (1 + lv) * 2.6, z = (h2(i, 2) < 0.5 ? -1 : 1) * 10, a = V3.mad(A(s.d, y), 1, s.ax, z), o = (k, m) => [(h2(i, k) - 0.5) * m, (h2(i, k + 1) - 0.5) * m, (h2(i, k + 2) - 0.5) * m]; G(L, a, a, o(3, 30), o(6, 90), i + seed, 0.045, 0.42, slot, 3); } }
    return L;
  }
  fillStreams(lists) {
    let n = 0; for (const l of lists) n += l.length; n /= 18;
    const g = this.stream.geometry; let b = this.streamBuf;
    if (!b || b.count < n) { b = this.streamBuf = new THREE.InterleavedBuffer(new Float32Array((Math.ceil(n * 1.3) + 500) * 18), 18); b.setUsage(THREE.DynamicDrawUsage); g.dispose(); const G = this.stream.geometry = new THREE.BufferGeometry(); [['position', 3, 0], ['position1', 3, 3], ['position2', 3, 6], ['position3', 3, 9], ['aG', 4, 12], ['aH', 2, 16]].forEach(([k, c, o]) => G.setAttribute(k, new THREE.InterleavedBufferAttribute(b, c, o))); }
    let o = 0; for (const l of lists) { b.array.set(l, o); o += l.length; } b.clearUpdateRanges(); b.addUpdateRange(0, o); b.needsUpdate = true; this.stream.geometry.setDrawRange(0, n); this.stream.visible = n > 0; this.grains = n;
  }

  // ---------------- areas drawn over the ground ----------------
  areaMesh() {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color() }, uTime: this.u.uTime, uFill: { value: 0.22 } },
      vertexShader: 'attribute float e; varying float vE; varying vec3 vP; void main() { vE = e; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying float vE; varying vec3 vP; uniform vec3 uC; uniform float uTime, uFill; void main() { float a = abs(vE), w = fwidth(vE) + 0.0001, line = smoothstep(1.0 - w * 3.5, 1.0 - w * 1.5, a); float s = smoothstep(0.42, 0.5, abs(fract((vP.x + vP.y + vP.z) * 0.22 - uTime * 0.25) - 0.5)); gl_FragColor = vec4(uC * (1.0 + line * 0.7), clamp(uFill * (0.65 + 0.7 * s) + line * 0.85, 0.0, 1.0)); }` }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 3; return m;
  }
  // rows x cols of points; fn(i, j) gives a direction, edge value -1..1 and height above ground
  sheet(mesh, rows, cols, fn) {
    const P = new Float32Array((rows + 1) * (cols + 1) * 3), E = new Float32Array((rows + 1) * (cols + 1)), I = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const k = i * (cols + 1) + j, [d, e, r] = fn(i / rows, j / cols), R = r || this.R(d) + 0.75; P[k * 3] = d[0] * R; P[k * 3 + 1] = d[1] * R; P[k * 3 + 2] = d[2] * R; E[k] = e; if (i < rows && j < cols) I.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1); }
    mesh.geometry.dispose(); const g = mesh.geometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('e', new THREE.BufferAttribute(E, 1)); g.setIndex(I); mesh.visible = true;
  }
  areaFor(mesh, s, fine) {
    const g = WORKS[s.type].geom; mesh.visible = false;
    if (g === 'disc') { const e = V3.side(s.p), f = V3.cross(s.p, e); this.sheet(mesh, 10, 56, (i, j) => [MercWorks.polar(s.p, e, f, s.a * i, j * 6.28319), i]); }
    if (g === 'arc') { const ax = V3.cross(s.p, s.q); if (Math.hypot(...ax) < 1e-4) return; const n = V3.norm(ax), h = (s.type === 'splitter' ? WORKS.splitter.half : 1.6) * DEG; this.sheet(mesh, 40, 6, (i, j) => { const d = V3.slerp(s.p, s.q, i), e = j * 2 - 1; return [V3.norm(V3.mad(d, Math.cos(h * e), n, Math.sin(h * e))), Math.abs(i * 2 - 1) > 0.9999 ? 1 : e]; }); }
    if (g === 'ring') { const f = Merc.frame(s), h = MERC.REACH; this.sheet(mesh, 144, 8, (i, j) => { const e = j * 2 - 1, d = V3.mad(f.u, Math.cos(i * 6.28319), f.v, Math.sin(i * 6.28319)); return [V3.norm(V3.mad(d, Math.cos(h * e), s.axis, Math.sin(h * e))), e]; }); }
    if (g === 'hung' && fine && s.sim) { const R = s.sim.work(s.ring); if (!R) return; const p = Merc.ringPoint(R, s.ang), e = V3.side(p), f = V3.cross(p, e), a = (WORKS[s.type].reach || 5) * DEG; if (WORKS[s.type].reach) this.sheet(mesh, 10, 56, (i, j) => [MercWorks.polar(p, e, f, a * i, j * 6.28319), i]); }
  }
  ghost(spec, state) {
    const col = state === 'bad' ? [1, 0.10, 0.05] : state === 'warn' ? [1, 0.62, 0.08] : [0.12, 0.55, 1];
    this.u.uGhost.value.setRGB(...col); this.area.material.uniforms.uC.value.setRGB(...col); this.area.material.uniforms.uFill.value = 0.3;
    const key = spec ? spec.type + JSON.stringify([spec.p, spec.q, spec.a, spec.axis, spec.from, spec.ring, spec.ang]) : '';
    if (key === this.ghostKey) return; this.ghostKey = this.sim ? key : '';
    if (!spec) { for (const m of this.ghosts) m.visible = false; this.area.visible = false; return; }
    this.areaFor(this.area, Object.assign({ sim: this.sim }, spec), true);
    const w = Object.assign({ id: 1, geom: WORKS[spec.type].geom, paid: 1, base: 1, cost: 1, level: 1, slot: 0 }, spec);
    if (spec.type === 'ring' && this.sim) { const used = this.sim.rings().map(q => q.slot); while (used.includes(w.slot)) w.slot++; }
    let P = new MercParts(); const long = w.geom !== 'arc' || V3.angle(w.p, w.q) > 0.02;
    if (this.sim && long && (w.geom !== 'disc' || w.a > 0.03)) P = this.build(w, this.sim, true);
    this.ghosts.forEach((m, i) => MercWorks.fill(m, [P.L[i]]));
  }

  // ---------------- every frame ----------------
  // what a work's look depends on; made again when this changes
  key(w, sim) {
    const st = w.type === 'ring' ? Math.round(Merc.ringDone(w) / Math.PI * 120) : Math.round(MercWorks.built(w) * 24);
    let k = st + '|' + MercWorks.level(w);
    if (w.geom === 'disc') { const e = V3.side(w.p), f = V3.cross(w.p, e); let s = this.R(w.p); for (let i = 0; i < 4; i++) s += this.R(MercWorks.polar(w.p, e, f, w.a * 0.7, i * 1.57)); k += '|' + Math.round(s / 5 / 0.22); }
    else if (w.type === 'track') { let s = 0; for (let i = 0; i < 5; i++) s += this.R(V3.slerp(w.p, w.q, i / 4)); k += '|' + Math.round(s / 5 / 0.22); }
    else if (w.type === 'splitter') { k += '|' + Math.round(this.R(V3.slerp(w.p, w.q, 0.5)) / 2) + '|' + sim.rings().map(r => r.slot).join(); }
    else if (w.type === 'ring') { let s = ''; for (let i = 0; i < 20; i++) { const R = this.R(Merc.ringPoint(w, i * 18 * DEG)); s += R > 88 && !sim.broken ? Math.round(R / 1.2) : 'x'; } k += '|' + s; }
    else { const R = sim.work(w.ring); k += R ? '|' + MercWorks.level(R) : '|-'; }
    return k;
  }
  streamKey(w, sim) { return w.type === 'mine' ? sim.liftersFor(w).map(v => v.id + ':' + (v.type === 'ring' ? Math.round(Merc.ringDone(v) * 3) : 0)).join() : ''; }

  update(sim, o) {
    this.sim = sim; const u = this.u, dt = o.dt || 0;
    u.uSun.value.set(...(o.sun || sim.sun)); u.uTime.value = o.time % 3600; u.uR.value = 100 * Math.cbrt(Math.max(0, sim.mass)) * 0.99;
    if (typeof innerHeight === 'number') u.uPx.value = (o.height || innerHeight * (o.pixels || Math.min(2, devicePixelRatio || 1))) * 0.5;
    const live = new Set(); let todo = 2, dirty = false, moved = false; this.turn++;
    for (const w of sim.works) {
      live.add(w.id); let h = this.have.get(w.id);
      if (!h) { h = { slot: this.free.pop() || 0, key: '', skey: null, phase: (w.id * 7.3) % 50, speed: 0 }; this.have.set(w.id, h); }
      if (!h.key || h.due || (this.turn + w.id) % 15 === 0) { // a look now and then is enough
        const k = this.key(w, sim), s = this.streamKey(w, sim);
        h.due = !!h.key && (k !== h.key || s !== h.skey) && todo <= 0;
        if (!h.due && k !== h.key) { todo--; h.key = k; const P = this.build(w, sim); for (const l of P.L) for (let i = 3; i < l.length; i += MW.F) l[i] = h.slot; h.parts = P.L.map(l => Float32Array.from(l)); if (w.type === 'splitter') h.alt = this.splitAt(w, sim); dirty = true; h.skey = null; }
        if (!h.due && s !== h.skey) { h.skey = s; h.grains = Float32Array.from(this.streamsOf(w, sim, h.slot)); moved = true; }
      }
      const run = w.type === 'radiator' || w.type === 'wings' ? (w.state === 'noring' ? 0 : U.clamp(w.run, 0, 1)) : w.flow > 0 ? Math.max(0.15, Math.min(1, w.run)) : 0;
      h.speed += (run - h.speed) * (1 - Math.exp(-dt * 1.5)); h.phase += dt * h.speed;
      const T = this.tabData, a = h.slot * 4, b = (MW.SLOTS + h.slot) * 4; h.mark = (h.mark || 0) + ((o.selected === w.id ? 1 : o.hover === w.id ? 0.5 : 0) - (h.mark || 0)) * (1 - Math.exp(-dt * 14)); T[a] = h.mark; T[a + 1] = h.phase; T[a + 2] = h.speed; T[a + 3] = MW.STATE[w.state] || 0;
      const amount = w.flow > 0.001 ? 0.12 + 0.88 * (1 - Math.exp(-w.flow / (w.type === 'mine' ? 9 : w.type === 'yard' ? 20 : w.type === 'track' ? 14 : 110))) : 0;
      h.amount = h.amount === undefined ? amount : h.amount + (amount - h.amount) * (1 - Math.exp(-dt * 1.2)); T[b] = h.amount;
    }
    for (const [id, h] of this.have) if (!live.has(id)) { this.have.delete(id); if (h.slot) this.free.push(h.slot); dirty = moved = true; }
    const all = [...this.have.values()];
    if (dirty) { this.parts = 0; this.meshes.forEach((m, i) => { this.parts += MercWorks.fill(m, all.filter(h => h.parts).map(h => h.parts[i])); }); }
    if (moved || dirty) this.fillStreams(all.filter(h => h.grains).map(h => h.grains));
    this.tab.needsUpdate = true;
    this.aimBeams(sim, o.time, dt);
    // outlines of what is chosen and what is under the cursor
    for (const [mesh, id, k] of [[this.mark, o.selected, 1], [this.hint, o.hover === o.selected ? 0 : o.hover, 0.5]]) {
      const w = id && sim.work(id), h = w && this.have.get(id), key = w ? id + h.key : '';
      if (key !== mesh.userData.key) { mesh.userData.key = key; mesh.visible = false; if (w) this.areaFor(mesh, Object.assign({}, w, { sim }), w.type === 'wings'); }
      mesh.material.uniforms.uC.value.setRGB(0.4 + 0.2 * k, 0.75 + 0.2 * k, 1.2); mesh.material.uniforms.uFill.value = 0.07;
    }
  }

  // ---------------- what is under the cursor ----------------
  pick(ray, sim) {
    const O = [ray.origin.x, ray.origin.y, ray.origin.z], D = [ray.direction.x, ray.direction.y, ray.direction.z];
    let dir = null, tG = Infinity;
    if (this.planet.pick) dir = this.planet.pick(ray);
    else { const b = V3.dot(O, D), c = V3.dot(O, O) - 1e4, q = b * b - c; if (q > 0 && -b - Math.sqrt(q) > 0) dir = V3.norm(V3.mad(O, 1, D, -b - Math.sqrt(q))); }
    if (dir) { const R = this.R(dir); tG = (dir[0] * R - O[0]) * D[0] + (dir[1] * R - O[1]) * D[1] + (dir[2] * R - O[2]) * D[2]; }
    const near = (p, r) => { const v = [p[0] - O[0], p[1] - O[1], p[2] - O[2]], t = V3.dot(v, D); if (t <= 0 || t > tG + r) return Infinity; const d = Math.sqrt(Math.max(0, V3.dot(v, v) - t * t)); return d < Math.max(r, t * 0.006) ? t : Infinity; };
    let best = 0, bt = Infinity; const take = (id, t) => { if (t < bt) { bt = t; best = id; } };
    for (const w of sim.works) {
      if (w.geom === 'hung') { const s = this.spot(w, sim); if (!s) continue; const y = w.type === 'yard' || w.type === 'receiver'; for (let i = -2; i <= 2; i++) take(w.id, near(V3.mad(MercWorks.at(s.d, s.r + (y ? 5 : 0)), 1, s.ax, i * (y ? 3.4 : 5.5)), y ? 4 : 3.6) - 4); }
      if (w.type === 'ring') { const z = this.ringSize(w), n = V3.dot(D, w.axis), done = Merc.ringDone(w); if (Math.abs(n) > 0.03) { const t = -V3.dot(O, w.axis) / n, p = V3.mad(O, 1, D, t), r = Math.hypot(...p); if (t > 0 && t < tG && Math.abs(r - z.r) < 1.6 + t * 0.006 && Math.abs(Merc.ringAngle(w, V3.norm(p))) <= done + 0.03) take(w.id, t); } for (let i = 0; i < 180; i++) { const g = -done + (i + 0.5) / 180 * done * 2; take(w.id, near(MercWorks.at(Merc.ringPoint(w, g), z.r), z.wide * 0.6)); } }
      if (w.type === 'splitter') { const h = (this.have.get(w.id) || {}).alt || 128; for (let i = 0; i <= 30; i++) take(w.id, near(MercWorks.at(V3.slerp(w.p, w.q, i / 30), h - 1), 2.6)); }
    }
    if (best || !dir) return best;
    for (const w of sim.works) if (w.type === 'track' && V3.toArc(dir, w.p, w.q) < 1.6 * DEG) return w.id;
    for (const w of sim.works) if (w.geom === 'disc' && V3.angle(dir, w.p) < w.a) return w.id;
    for (const w of sim.works) if (w.type === 'splitter' && V3.toArc(dir, w.p, w.q) < WORKS.splitter.half * DEG) return w.id;
    return 0;
  }
}
