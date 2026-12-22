'use strict';

// Everything beyond the ground in hand: the Sun, the other worlds, air, clouds
// and stars. Distances and sizes between worlds are for the eye, not for scale:
// real ones would leave an empty sky.

const Cosmos = {
  // orbit and size in tiles; slow turning so the sky can be watched
  ORBIT: { mercury: 1900, venus: 2700, earth: 3600, mars: 4700, ceres: 5600, jupiter: 7200, saturn: 9200, uranus: 10900, neptune: 12400, moon: 760 },
  SIZE: { sun: 250, venus: 138, saturn: 215, uranus: 172, neptune: 168 },
  TILT: { mercury: 0.02, venus: 0.05, earth: 0.0, mars: 0.03, ceres: 0.12, jupiter: 0.02, saturn: 0.04, uranus: 0.015, neptune: 0.03, moon: 0.16 },
  DAY: 1080, YEAR: 14400,
  radius(b) { return this.SIZE[b] || Grid.of(WORLDS[b].n).R; },
  // where a body stands, Sun at the middle, y north
  pos(b, t) {
    if (b === 'sun') return [0, 0, 0];
    const B = BODIES[b], r = this.ORBIT[b], y = B.parent ? 900 : this.YEAR * Math.pow(B.a, 0.9), a = (B.phase || 0) + t / y * TAU, i = this.TILT[b] || 0, p = [Math.sin(a) * r, Math.sin(a * 1 + 1) * r * i, Math.cos(a) * r];
    return B.parent ? U3.add(this.pos(B.parent, t), p) : p;
  },
  // turn of a world about its own axis. The first landing starts in the morning
  spin(b, t) {
    if (b === 'sun') return 0;
    const w = WORLDS[b], lon = w && w.start ? w.start[1] * Math.PI / 180 : 0, p = this.pos(b, 0), sun = Math.atan2(-p[0], -p[2]);
    return sun - lon - 0.62 + (this.still ? 0 : t / (this.DAY * (b === 'jupiter' ? 0.6 : 1)) * TAU) + (this.still ? Math.atan2(-this.pos(b, t)[0], -this.pos(b, t)[2]) - sun : 0);
  },
  turnY(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; },
  // between the frame of the cosmos and that of a map. The Sun's grid lies on
  // its side, so its frame is turned as well
  toLocal(b, v, t) { return b === 'sun' ? [v[0], -v[2], v[1]] : this.turnY(v, -this.spin(b, t)); },
  toWorld(b, v, t) { return b === 'sun' ? [v[0], v[2], -v[1]] : this.turnY(v, this.spin(b, t)); },
};

const FS_NOISE = `
  float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fb(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }`;

// the starry background, drawn first
class Stars {
  constructor() {
    this.scene = new THREE.Scene(); const r = U.rng(77), n = 5200, p = new Float32Array(n * 3), c = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      // half of them crowd along the Milky Way
      let v; do { v = U3.norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]); } while (r() < 0.55 && Math.abs(v[0] * 0.48 + v[1] * 0.78 + v[2] * 0.40) > 0.05 + r() * 0.35);
      p.set(v, i * 3); const m = Math.pow(r(), 9), k = r(); c[i * 4] = 0.72 + 0.28 * (k < 0.6 ? 0.85 : 1); c[i * 4 + 1] = 0.82; c[i * 4 + 2] = k < 0.6 ? 1 : 0.62; c[i * 4 + 3] = 0.10 + m * 1.6 + r() * 0.14;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4));
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 1 }, uPx: { value: 1 } },
      vertexShader: 'attribute vec4 aC; uniform float uK, uPx; varying vec4 vC; void main() { vec4 q = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = q.xyww; float s = 1.4 + 2.6 * clamp(aC.w, 0.0, 1.2); gl_PointSize = s * uPx; vC = vec4(aC.rgb, aC.w * uK); }',
      fragmentShader: 'varying vec4 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC.rgb * vC.w * exp(-d * d * 3.5) * 1.6, 1.0); }' }));
    this.pts.frustumCulled = false; this.pts.renderOrder = 1;
    this.way = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: { uK: { value: 1 } },
      vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 q = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = q.xyww; }',
      fragmentShader: `varying vec3 vD; uniform float uK; ${FS_NOISE}
        void main() { vec3 d = normalize(vD); float b = dot(d, normalize(vec3(0.48, 0.78, 0.40))), w = exp(-b * b * 22.0), core = pow(max(0.0, dot(d, normalize(vec3(-0.75, 0.55, -0.17)))), 5.0);
          float n = fb(d * 5.0), m = fb(d * 13.0 + 4.0), dark = smoothstep(0.40, 0.62, fb(d * vec3(7.0) + 9.0)) * exp(-b * b * 90.0);
          vec3 c = mix(vec3(0.030, 0.036, 0.058), vec3(0.085, 0.070, 0.062), core) * w * (0.35 + 1.5 * n * m * 2.0) * (1.0 + 1.6 * core) * (1.0 - 0.8 * dark);
          c += vec3(0.0016, 0.0020, 0.0036) + vec3(0.016, 0.006, 0.018) * smoothstep(0.55, 0.85, fb(d * 2.6 + 2.0)) * 0.5; gl_FragColor = vec4(c * uK, 1.0); }` }));
    this.way.frustumCulled = false; this.scene.add(this.way, this.pts);
  }
}

class SunBall {
  constructor() {
    const R = Cosmos.SIZE.sun; this.scene = new THREE.Scene(); this.R = R;
    this.u = { uTime: { value: 0 }, uK: { value: 1 }, uClose: { value: 0 } };
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 64), new THREE.ShaderMaterial({ uniforms: this.u,
      vertexShader: 'varying vec3 vP, vV; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vP, vV; uniform float uTime, uK, uClose; ${FS_NOISE}
        void main() { vec3 d = normalize(vP); float mu = max(0.0, dot(d, normalize(vV))), t = uTime * 0.05;
          vec3 q = d * 9.0 + 0.9 * vec3(vn(d * 7.0 + t), vn(d * 7.0 - t + 5.0), vn(d * 7.0 + 9.0)); float big = fb(q + t * 0.4), gr = vn(d * 95.0 + vec3(0.0, t * 5.0, 0.0)) * 0.55 + vn(d * 210.0 - t * 6.0) * 0.45;
          float spot = smoothstep(0.71, 0.77, fb(d * 4.5 + 3.0)) * smoothstep(0.7, 0.2, abs(d.y)), fil = pow(1.0 - abs(2.0 * fb(d * 14.0 + t) - 1.0), 7.0);
          float heat = 0.62 + 0.42 * big + 0.26 * (gr - 0.5) + 0.38 * fil - spot * 0.75; heat *= mix(0.45, 1.0, pow(mu, 0.45));
          vec3 c = mix(vec3(0.75, 0.10, 0.005), vec3(1.0, 0.44, 0.07), smoothstep(0.25, 0.62, heat)); c = mix(c, vec3(1.0, 0.84, 0.50), smoothstep(0.6, 1.15, heat));
          gl_FragColor = vec4(c * mix(5.5, 0.85, uClose) * uK * (0.55 + 0.7 * heat), 1.0); }` }));
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: Object.assign({ uS: { value: R * 7 }, uRim: { value: 1 / 7 } }, this.u),
      vertexShader: 'uniform float uS; varying vec2 vQ; void main() { vQ = position.xy; vec4 c = viewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * uS; gl_Position = projectionMatrix * c; }',
      fragmentShader: `varying vec2 vQ; uniform float uTime, uK, uRim, uClose; ${FS_NOISE}
        void main() { float r = length(vQ), e = max(0.0, r - uRim) / (1.0 - uRim), a = atan(vQ.y, vQ.x); float ray = 0.6 + 0.8 * fb(vec3(cos(a) * 2.6, sin(a) * 2.6, uTime * 0.03 + r * 1.3));
          float g = (0.030 / (e + 0.022) - 0.028) * ray; g = max(0.0, g) * smoothstep(1.0, 0.55, r); if (r < uRim * 0.985) g *= 0.12; gl_FragColor = vec4(mix(vec3(1.0, 0.80, 0.55), vec3(1.0, 0.45, 0.16), smoothstep(0.0, 0.5, e)) * g * mix(1.5, 0.10, uClose) * uK, 1.0); }` }));
    this.halo.frustumCulled = false; this.scene.add(this.ball, this.halo);
  }
}

// air round a world, seen from outside or from below
const Air = {
  make(R, look) {
    const top = R * 1.17, c = lin(look.air), k = look.airK || 1;
    const m = new THREE.Mesh(new THREE.SphereGeometry(top, 96, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      uniforms: { uR: { value: R }, uTop: { value: top }, uCol: { value: c }, uDuskC: { value: lin(look.dusk || '#ff8040').lerp(lin('#ffc890'), 0.35) }, uK: { value: k }, uSunL: { value: new THREE.Vector3(0, 0, 1) }, uDim: { value: 1 }, uVeil: { value: 2 }, uLow: { value: look.bands ? R - 1.25 : R * 0.995 } },
      vertexShader: 'varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vP; uniform float uR, uTop, uK, uDim, uVeil, uLow; uniform vec3 uCol, uDuskC, uSunL;
        vec2 hit(vec3 o, vec3 d, float r) { float b = dot(o, d), c = dot(o, o) - r * r, h = b * b - c; if (h < 0.0) return vec2(1e9, -1e9); h = sqrt(h); return vec2(-b - h, -b + h); }
        void main() { vec3 o = cameraPosition, d = normalize(vP - o); vec2 a = hit(o, d, uTop), g = hit(o, d, uLow); float t0 = max(0.0, a.x), t1 = a.y; if (g.x > 0.0 && g.x < 1e8) t1 = min(t1, g.x); if (t1 <= t0) discard; bool low = g.x > 0.0 && g.x < 1e8; if (uVeil < 0.5 && low || uVeil > 0.5 && uVeil < 1.5 && !low) discard; float veil = low ? 0.42 * smoothstep(0.25, 1.5, (length(o) - uR) / uR) : 1.0;
          const int N = 14; float st = (t1 - t0) / float(N), H = uR * 0.036, tau = 0.0; vec3 L = vec3(0.0); float mu = dot(d, uSunL), ph = 0.75 * (1.0 + mu * mu), mie = 0.35 * pow(max(0.0, mu), 24.0) + 0.12 * pow(max(0.0, mu), 5.0);
          for (int i = 0; i < N; i++) { vec3 p = o + d * (t0 + (float(i) + 0.5) * st); float r = length(p), q = exp(-(r - uR) / H), dt = q * st * uK * 0.030 * (143.0 / uR), s = dot(p / r, uSunL), al = dot(p, uSunL), dd = length(p - uSunL * al), op = al > 0.0 ? 1.0 : smoothstep(uR * 0.95, uR * 1.05, dd);
            vec3 sc = mix(uCol, uDuskC, exp(-max(0.0, s + 0.02) * 7.0) * 0.96); L += exp(-tau) * dt * op * (sc * ph + uDuskC * mie * 1.9); tau += dt; }
          gl_FragColor = vec4(L * 1.55 * uDim, (1.0 - exp(-tau * 1.15)) * 0.62) * veil; }` }));
    m.frustumCulled = false; return m;
  },
  clouds(R) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(R * 1.062, 160, 80), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uSunL: { value: new THREE.Vector3(0, 0, 1) }, uTime: { value: 0 }, uFade: { value: 1 }, uEyeC: { value: new THREE.Vector3() }, tNoise: Mat.u.tNoise, uR: { value: R } },
      vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vP; uniform vec3 uSunL; uniform float uTime, uFade, uR; uniform vec3 uEyeC; uniform sampler2D tNoise;
        float n3(vec3 p) { vec3 a = abs(normalize(vP)); a = pow(a, vec3(6.0)); a /= a.x + a.y + a.z; return texture2D(tNoise, p.zy).r * a.x + texture2D(tNoise, p.xz).r * a.y + texture2D(tNoise, p.xy).r * a.z; }
        float dens(vec3 u) { vec3 q = u + vec3(uTime * 0.0006, 0.0, uTime * 0.0004); float w = n3(q * 0.9), a = n3(q * 0.42 + w * 0.09), b = n3(q * 1.7 + w * 0.16), c = n3(q * 5.1 - w * 0.2); return a * 0.55 + b * 0.32 + c * 0.17; }
        void main() { vec3 u = normalize(vP); float d = dens(u), a = smoothstep(0.52, 0.68, d + 0.05 * sin(u.y * 9.0)), l = dens(u + uSunL * 0.012), sh = clamp(1.0 - (l - d) * 5.0, 0.35, 1.25), s = dot(u, uSunL), day = smoothstep(-0.12, 0.25, s);
          vec3 c = mix(vec3(1.0, 0.52, 0.28), vec3(1.0), smoothstep(0.0, 0.35, s)) * day * sh * 1.9 + vec3(0.010, 0.014, 0.024); gl_FragColor = vec4(c, a * 0.88 * mix(smoothstep(60.0, 150.0, distance(vP, uEyeC) - max(0.0, length(uEyeC) - uR) * 1.1), 1.0, uFade)); }` }));
    m.frustumCulled = false; m.renderOrder = 5; return m;
  },
  ring(R) {
    const g = new THREE.RingGeometry(R * 1.35, R * 2.35, 160, 1); g.rotateX(-Math.PI / 2);
    return new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { uR: { value: R }, uSunL: { value: new THREE.Vector3(0, 0, 1) } },
      vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vP; uniform float uR; uniform vec3 uSunL; ${FS_NOISE}
        void main() { float r = length(vP) / uR, b = vn(vec3(r * 34.0, 1.0, 2.0)) * 0.5 + vn(vec3(r * 110.0, 4.0, 2.0)) * 0.5, a = smoothstep(1.35, 1.42, r) * smoothstep(2.35, 2.28, r) * (0.35 + 0.75 * b) * (1.0 - 0.85 * smoothstep(0.025, 0.0, abs(r - 1.98)));
          float al = dot(vP, uSunL), sh = al < 0.0 ? smoothstep(uR * 0.97, uR * 1.03, length(vP - uSunL * al)) : 1.0; gl_FragColor = vec4(vec3(0.86, 0.75, 0.56) * (0.5 + 0.7 * b) * (0.05 + 1.5 * sh), a * 0.9); }` }));
  },
};

// a world seen from far away: its real terrain in a few large pieces
class FarWorld {
  constructor(b, map) {
    this.b = b; this.R = Cosmos.radius(b); this.look = LOOK[b]; this.scene = new THREE.Scene(); this.real = !!map;
    this.sun = new THREE.DirectionalLight(0xfff3e2, 3.6); this.amb = new THREE.AmbientLight(0x6f88b0, 0.10); this.scene.add(this.sun, this.amb);
    if (this.look.bands) { this.ball = new THREE.Mesh(new THREE.SphereGeometry(this.R, 96, 48), GasMat.of(b)); this.scene.add(this.ball); } else {
      let m = map; if (!m) { const def = WORLDS[b], g = Grid.of(def.n), seed = (3 ^ Math.imul(def.seed, 7919)) >>> 0; m = { def, grid: g, R: g.R, land: new Land(def, seed, g), dep: null, terrain: null }; const r = U.rng(seed + 5); for (let k = 0; k < (def.crater || 0) * 0.6; k++) { const y = 1 - 2 * r(), a = r() * TAU, s = Math.sqrt(1 - y * y), q = 6 + Math.pow(r(), 3) * 26; m.land.craters.push({ u: [s * Math.sin(a), y, s * Math.cos(a)], r: q, cos: Math.cos(Math.min(3, q * 1.7 / g.R)) }); } }
      this.ground = new Ground(m); this.scene.add(this.ground.group, this.ground.water); for (const n of this.ground.nodes.values()) { n.mesh.visible = true; if (n.sea) n.sea.visible = true; }
    }
    if (this.look.air) { this.air = Air.make(this.R, this.look); this.air.renderOrder = -1; this.scene.add(this.air); }
    if (b === 'earth') { this.clouds = Air.clouds(this.R); this.scene.add(this.clouds); }
    if (this.look.ring) { this.ring = Air.ring(this.R); this.scene.add(this.ring); }
  }
  dispose() { if (this.ground) this.ground.dispose(); }
}

// light coming from all around, baked from a small painted sky
class Around {
  constructor(renderer) {
    this.pm = new THREE.PMREMGenerator(renderer); this.scene = new THREE.Scene(); this.kept = new Map(); this.ids = new Map();
    this.u = { uE: { value: 0.5 }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGnd: { value: new THREE.Color() }, uDsk: { value: new THREE.Color() }, uAirK: { value: 0 }, uBelow: { value: 0 } };
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: this.u, vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vP; uniform float uE, uAirK, uBelow; uniform vec3 uZen, uHor, uGnd, uDsk; ${FS_NOISE}
        void main() { vec3 d = normalize(vP), S = vec3(0.0, uE, sqrt(max(0.0, 1.0 - uE * uE))); float day = smoothstep(-0.16, 0.28, uE), u = d.y, m = max(0.0, dot(d, S));
          vec3 sky = mix(uHor, uZen, pow(clamp(u, 0.0, 1.0), 0.45)); sky = mix(sky, uDsk, (1.0 - smoothstep(0.0, 0.35, uE)) * exp(-abs(u) * 4.0) * (0.25 + 0.75 * m)); sky *= day * uAirK; sky += vec3(0.010, 0.013, 0.021) * (0.6 + 0.8 * vn(d * 5.0));
          vec3 g = uGnd * (0.03 + 0.55 * max(0.0, uE) + 0.25 * day * uAirK) * (0.75 + 0.5 * vn(d * 9.0)); vec3 c = mix(g, sky, smoothstep(-0.03, 0.03, u)); c += vec3(1.0, 0.86, 0.66) * (pow(m, 260.0) * 26.0 + pow(m, 24.0) * 0.5 * uAirK) * smoothstep(-0.03, 0.05, uE);
          if (uBelow > 0.5) c = mix(vec3(2.6, 1.25, 0.42) * (0.7 + 0.6 * vn(d * 7.0)), vec3(0.10, 0.075, 0.07), smoothstep(-0.28, 0.12, u)) + vec3(0.9, 0.62, 0.4) * pow(max(0.0, u), 3.0) * 0.5;
          gl_FragColor = vec4(c, 1.0); }` })));
  }
  // elev: sine of the Sun's height. Each sky is painted once and kept: painting
  // them again and again made the picture stop for a moment while moving
  update(look, elev, below, now) {
    elev = U.clamp(elev, -0.3, 1); if (!this.ids.has(look)) this.ids.set(look, this.ids.size); const step = Math.round(elev * 40), key = this.ids.get(look) + ',' + step + ',' + !!below; let e = this.kept.get(key);
    if (!e) { const t = performance.now(); if (!now && this.of === look && this.tex && t - (this.at || 0) < 120) return this.tex; this.at = t; e = this.paint(look, step / 40, below); }
    this.kept.delete(key); this.kept.set(key, e); if (this.kept.size > 60) { const [k, o] = this.kept.entries().next().value; this.kept.delete(k); o.dispose(); } this.of = look; return this.tex = e.texture;
  }
  paint(look, elev, below) {
    const s = look && look.sky; this.u.uE.value = elev; this.u.uAirK.value = s ? (look.airK || 1) : 0; if (s) { this.u.uZen.value.set(s[0]); this.u.uHor.value.set(s[1]); } this.u.uDsk.value.set((look && look.dusk) || '#ff8040'); this.u.uGnd.value.set((look && (look.mid || look.dust)) || '#555555'); this.u.uBelow.value = below ? 1 : 0;
    return this.pm.fromScene(this.scene, 0.02, 0.1, 100, { size: 128 });
  }
  // from map directions to the painted sky's: up is y, the Sun stands over z
  static frame(m3, up, sun) { let z = U3.sub(sun, U3.mul(up, U3.dot(up, sun))); if (Math.hypot(...z) < 1e-3) z = Math.abs(up[1]) < 0.9 ? U3.cross(up, [0, 1, 0]) : [1, 0, 0]; z = U3.norm(z); const x = U3.cross(up, z); m3.set(x[0], x[1], x[2], up[0], up[1], up[2], z[0], z[1], z[2]); return m3; }
}
