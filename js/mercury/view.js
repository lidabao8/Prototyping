'use strict';

// The Mercury test: camera, stars, the Sun with its mirrors and the star engine,
// the ring of dust, and putting a frame together. Sizes and distances of the Sun
// are made for the eye, not to scale. Everything at the Sun lives in one frame
// that turns with it, so that nothing there spins when Mercury does.

const MV_FAR = 15000, MV_SUN = 620;   // distance and radius of the Sun, scene units

const MV_NOISE = `
  float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float h21(vec2 p) { return h31(vec3(p, p.x * 0.37 + 5.0)); }
  float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fb(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }`;

// ---------------------------------------------------------------- the sky
class MercStars {
  constructor() {
    this.group = new THREE.Group();
    const r = U.rng(77), n = 6000, p = new Float32Array(n * 3), c = new Float32Array(n * 4), way = V3.norm([0.48, 0.78, 0.40]);
    for (let i = 0; i < n; i++) {
      let v; do { v = V3.norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]); } while (r() < 0.55 && Math.abs(V3.dot(v, way)) > 0.05 + r() * 0.35);
      p.set(v, i * 3);
      const k = r();
      c.set([k < 0.6 ? 0.8 : 1, 0.84, k < 0.6 ? 1 : 0.64, 0.10 + Math.pow(r(), 9) * 1.7 + r() * 0.14], i * 4);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4));
    this.u = { uK: { value: 1 }, uPx: { value: 1 } };
    const place = 'vec4 q = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.0); gl_Position = q.xyww;';
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: `attribute vec4 aC; uniform float uK, uPx; varying vec4 vC; void main() { ${place} gl_PointSize = (1.4 + 2.6 * clamp(aC.w, 0.0, 1.2)) * uPx; vC = vec4(aC.rgb, aC.w * uK); }`,
      fragmentShader: 'varying vec4 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC.rgb * vC.w * exp(-d * d * 3.5) * 1.6, 1.0); }' }));
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: this.u,
      vertexShader: `varying vec3 vD; void main() { vD = position; ${place} }`,
      fragmentShader: `varying vec3 vD; uniform float uK; ${MV_NOISE}
        void main() { vec3 d = normalize(vD); float b = dot(d, normalize(vec3(0.48, 0.78, 0.40))), w = exp(-b * b * 22.0), core = pow(max(0.0, dot(d, normalize(vec3(-0.75, 0.55, -0.17)))), 5.0);
          float n = fb(d * 5.0), m = fb(d * 13.0 + 4.0), dark = smoothstep(0.40, 0.62, fb(d * 7.0 + 9.0)) * exp(-b * b * 90.0);
          vec3 c = mix(vec3(0.030, 0.036, 0.058), vec3(0.085, 0.070, 0.062), core) * w * (0.35 + 3.0 * n * m) * (1.0 + 1.6 * core) * (1.0 - 0.8 * dark);
          c += vec3(0.0016, 0.0020, 0.0036) + vec3(0.008, 0.003, 0.009) * smoothstep(0.55, 0.85, fb(d * 2.6 + 2.0)); gl_FragColor = vec4(c * uK, 1.0); }` }));
    for (const m of [sky, pts]) m.frustumCulled = false;
    sky.renderOrder = -10; pts.renderOrder = -9;
    this.group.add(sky, pts);
  }
}

// ---------------------------------------------------------------- the Sun
class MercSun {
  constructor() {
    const R = MV_SUN;
    this.group = new THREE.Group();
    this.u = { uTime: { value: 0 }, uK: { value: 1 }, uClose: { value: 0 } };
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 64), new THREE.ShaderMaterial({ uniforms: this.u,
      vertexShader: 'varying vec3 vP, vV, vN; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * position; vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vP, vV, vN; uniform float uTime, uK, uClose; ${MV_NOISE}
        // cells of rising gas: bright in the middle, dark lanes between, turning over slowly
        float cells(vec3 p, float t) { vec3 i = floor(p), f = p - i; float a = 9.0, b = 9.0; for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 c = vec3(float(x), float(y), float(z)), q = i + c; float h = h31(q), k = h31(q + 19.0); vec3 o = c + 0.5 + 0.36 * vec3(sin(t + h * 40.0), cos(t * 0.8 + k * 40.0), sin(t * 0.9 + (h + k) * 30.0)) - f; float l = dot(o, o); if (l < a) { b = a; a = l; } else if (l < b) b = l; } return smoothstep(-0.05, 0.6, sqrt(b) - sqrt(a)); }
        void main() { vec3 d = normalize(vP); float mu = max(0.0, dot(normalize(vN), normalize(vV))), t = uTime * 0.05, w = length(fwidth(d)) * uClose + 0.02 * (1.0 - uClose);
          vec3 q = d * 5.0 + 0.8 * vec3(vn(d * 6.0 + t), vn(d * 6.0 - t + 5.0), vn(d * 6.0 + 9.0)); float big = fb(q + t * 0.4), seen = 1.0 - smoothstep(0.0035, 0.011, w), gr = mix(0.62, 0.25 + cells(d * 74.0 + 1.6 * vec3(vn(d * 30.0), vn(d * 30.0 + 7.0), vn(d * 30.0 + 13.0)), uTime * 0.5) * 0.75, seen);
          float belt = smoothstep(0.75, 0.35, abs(d.y)), act = fb(d * 3.4 + 3.0) + 0.05 * fb(d * 40.0), pen = smoothstep(0.660, 0.690, act) * belt, umb = smoothstep(0.700, 0.720, act) * belt;
          float fil = pow(1.0 - abs(2.0 * fb(d * 11.0 + t) - 1.0), 9.0), fac = smoothstep(0.54, 0.66, act) * belt * (1.0 - pen);
          float heat = 0.74 + 0.30 * (big - 0.5) + 0.26 * (gr - 0.62) + 0.30 * fil * fac + 0.16 * fac; heat *= 1.0 - 0.42 * pen * (0.75 + 0.5 * vn(d * 90.0)) - 0.42 * umb;
          // the rim is cooler and redder; bright patches show best there
          heat = heat * mix(0.50, 1.0, pow(mu, 0.55)) + 0.10 * fac * (1.0 - mu);
          vec3 c = mix(vec3(0.42, 0.030, 0.002), vec3(1.0, 0.20, 0.012), smoothstep(0.12, 0.46, heat)); c = mix(c, vec3(1.0, 0.44, 0.07), smoothstep(0.42, 0.72, heat)); c = mix(c, vec3(1.0, 0.72, 0.32), smoothstep(0.70, 1.05, heat));
          c *= 0.5 + 3.4 * heat * heat; float rim = pow(1.0 - mu, 5.0); c += vec3(1.0, 0.22, 0.05) * rim * 0.7;
          gl_FragColor = vec4(mix(mix(c, vec3(1.0, 0.86, 0.62), 0.75) * 9.0, c, uClose) * uK, 1.0); }` }));
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: Object.assign({ uS: { value: R * 9 }, uRim: { value: 1 / 9 } }, this.u),
      vertexShader: 'uniform float uS; varying vec2 vQ; void main() { vQ = position.xy; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * uS; gl_Position = projectionMatrix * c; }',
      fragmentShader: `varying vec2 vQ; uniform float uTime, uK, uRim, uClose; ${MV_NOISE}
        void main() { float r = length(vQ), e = max(0.0, r - uRim) / (1.0 - uRim), a = atan(vQ.y, vQ.x); float ray = 0.6 + 0.8 * fb(vec3(cos(a) * 2.6, sin(a) * 2.6, uTime * 0.03 + r * 1.3));
          float g = max(0.0, (0.030 / (e + 0.022) - 0.030) * ray) * smoothstep(1.0, 0.5, r); if (r < uRim * 0.985) g *= 0.1;
          // loops of gas standing on the rim
          vec3 flame = vec3(0.0); if (uClose > 0.01 && r > uRim * 0.97 && r < uRim * 1.4) { float up = (r / uRim - 1.0) * 6.0, where = smoothstep(0.52, 0.70, vn(vec3(cos(a) * 4.0, sin(a) * 4.0, 2.0 + uTime * 0.006))), n1 = fb(vec3(cos(a) * 16.0, sin(a) * 16.0, up * 1.6 - uTime * 0.05)); float th = pow(max(0.0, 1.0 - abs(n1 * 2.0 - 1.0) * 1.3), 3.0); flame = vec3(1.0, 0.20, 0.045) * smoothstep(-0.02, 0.03, up) * (exp(-up * 14.0) * 0.9 + where * th * exp(-up * 1.9) * 1.8); }
          gl_FragColor = vec4(mix(vec3(1.0, 0.82, 0.58), vec3(1.0, 0.45, 0.16), smoothstep(0.0, 0.5, e)) * g * mix(1.1, 0.42, uClose) * uK + flame * uClose * uK, 1.0); }` }));
    this.halo.frustumCulled = false; this.halo.renderOrder = 1;
    this.group.add(this.ball, this.halo);
    this.swarm = new MercSwarm(this.group);
    this.engine = new MercEngine(this.group);
  }
  update(sim, time, close, px) {
    this.u.uTime.value = time; this.u.uClose.value = close;
    const cover = Math.min(1, sim.mirrors / MERC.SWARM_FULL);
    this.u.uK.value = 1 - 0.45 * Math.sqrt(cover);
    this.swarm.update(sim, time, close, px);
    this.engine.update(sim, time, close);
  }
}

// Mirrors round the Sun: tilted bands of tiles, filled one after the other, and
// loose glints between them.
class MercSwarm {
  constructor(parent) {
    const R = MV_SUN, r = U.rng(31), B = 10;
    this.B = B; this.bands = []; this.f = -1;
    this.time = { value: 0 }; this.shut = { value: 0 };
    for (let i = 0; i < B; i++) {
      const rad = R * (1.36 + i * 0.075), wide = R * (0.17 + 0.09 * r()), tile = R * 0.024, seg = 160, P = [], Q = [], I = [];
      for (let k = 0; k <= seg; k++) for (const v of [0, 1]) { const a = k / seg * Math.PI * 2; P.push(Math.cos(a) * rad, (v - 0.5) * wide, Math.sin(a) * rad); Q.push(k / seg, v); }
      for (let k = 0; k < seg; k++) { const a = k * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I);
      const u = { uFill: { value: 0 }, uN: { value: new THREE.Vector2(Math.round(Math.PI * 2 * rad / tile), Math.round(wide / tile)) }, uId: { value: i * 17 }, uTime: this.time, uClose: this.shut };
      const mk = (side, order) => {
        const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side, transparent: true, depthWrite: false, uniforms: Object.assign({ uOut: { value: side === THREE.FrontSide ? 1 : 0 } }, u),
          vertexShader: 'varying vec2 vU; varying vec3 vW, vN; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz - cameraPosition; vN = mat3(modelMatrix) * normalize(vec3(position.x, 0.0, position.z)); gl_Position = projectionMatrix * viewMatrix * w; }',
          fragmentShader: `varying vec2 vU; varying vec3 vW, vN; uniform float uFill, uId, uTime, uClose, uOut; uniform vec2 uN; ${MV_NOISE}
            void main() { vec2 g = vU * uN, id = floor(g), q = abs(fract(g) - 0.5) * 2.0; vec2 w2 = fwidth(g); float w = max(w2.x, w2.y), h = h21(id + uId);
              float here = smoothstep(0.0, 0.16, uFill * 1.35 - vU.x + 0.1 * vn(vec3(vU * vec2(60.0, 3.0), uId))) * clamp(uFill * 1.5, 0.0, 1.0);
              float dens = here * mix(0.97, 0.86, abs(vU.y - 0.5) * 2.0);
              float e = max(q.x, q.y), tile = step(h, dens) * (1.0 - smoothstep(0.90 - w, 0.90 + w, e)), far = smoothstep(0.3, 0.8, w), a = mix(tile, dens * 0.8, far);
              if (a < 0.004) discard;
              float h2 = h21(id * 1.7 + uId + 3.0), tw = pow(0.5 + 0.5 * sin(uTime * (0.35 + h2) + h2 * 90.0), 40.0) * step(0.55, h2) * (1.0 - far), graze = abs(dot(normalize(vW), normalize(vN)));
              vec3 c;
              if (uOut > 0.5) { c = vec3(0.050, 0.026, 0.014) * (0.6 + 0.8 * h2); c += vec3(1.0, 0.36, 0.08) * 0.16 * (0.4 + 0.6 * smoothstep(0.55, 0.9, e)) * (0.4 + graze); c += vec3(1.0, 0.80, 0.5) * tw * 2.6; }
              else { c = mix(vec3(1.0, 0.50, 0.17), vec3(1.0, 0.80, 0.46), h2) * (0.34 + 0.85 * h2 * h2) * (0.55 + 0.6 * graze); c += vec3(1.0, 0.86, 0.6) * tw * 4.0; }
              c *= mix(2.0, 1.0, uClose);
              gl_FragColor = vec4(c, a * 0.95); }` }));
        m.renderOrder = order; return m;
      };
      // first the lit insides on the far side, then the dark outsides on the near one
      const box = new THREE.Group(), spin = new THREE.Group();
      spin.add(mk(THREE.BackSide, 20 - i), mk(THREE.FrontSide, 30 + i));
      const tilt = (i % 2 ? 1 : -1) * (6 + 44 * ((i * 0.618 + 0.2) % 1)) * Math.PI / 180;
      box.rotation.set(tilt, i * 2.4, 0, 'YXZ'); box.add(spin); box.visible = false; parent.add(box);
      this.bands.push({ box, spin, u, speed: 0.022 * Math.pow(1.36 + i * 0.075, -1.5) * (i % 3 === 1 ? -1 : 1) });
    }
    const n = 9000, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) a.set([r() * 6.2832, 1.28 + r() * 0.95, Math.asin(r() * 2 - 1) * 0.72, r()], i * 4);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setDrawRange(0, 0);
    this.n = n; this.pu = { uT: this.time, uR: { value: R }, uPx: { value: 1 }, uClose: this.shut };
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.pu,
      vertexShader: `attribute vec4 a; uniform float uT, uR, uPx, uClose; varying float vB;
        void main() { float l = a.x + uT * 0.03 / pow(a.y, 1.5) * (0.8 + a.w * 0.4), i = a.z; vec3 p = vec3(cos(l), 0.0, sin(l)); p = vec3(p.x * cos(i), p.x * sin(i), p.z) * uR * a.y; vec4 v = modelViewMatrix * vec4(p, 1.0);
          float tw = pow(0.5 + 0.5 * sin(uT * (0.7 + a.w) + a.w * 60.0), 14.0); vB = (0.22 + 2.6 * tw) * mix(0.35, 1.0, uClose); gl_PointSize = clamp(5200.0 / -v.z, 1.0, 5.0) * uPx; gl_Position = projectionMatrix * v; }`,
      fragmentShader: 'varying float vB; void main() { vec2 q = abs(gl_PointCoord - 0.5) * 2.0; float d = q.x + q.y; if (d > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.86, 0.60) * vB * (1.0 - d * 0.6), 1.0); }' }));
    this.pts.frustumCulled = false; this.pts.renderOrder = 50; parent.add(this.pts);
  }
  // 0 to 1 on a scale of powers of ten, so that the first few hundred already show
  static level(m) { return m < 1 ? 0 : U.clamp((Math.log10(m / MERC.SWARM_FULL) + 3.6) / 3.6, 0.03, 1); }
  update(sim, time, close, px) {
    const f = MercSwarm.level(sim.mirrors);
    this.f = this.f < 0 ? f : this.f + (f - this.f) * 0.03;
    this.time.value = time; this.shut.value = close; this.pu.uPx.value = px;
    this.bands.forEach((b, i) => { const x = U.clamp(this.f * this.B * 1.06 - i, 0, 1); b.box.visible = x > 0.004; b.u.uFill.value = x; b.spin.rotation.y = time * b.speed; });
    this.pts.geometry.setDrawRange(0, Math.round(this.n * this.f * this.f)); this.pts.visible = this.f > 0.001;
  }
}

// The star engine: hangs over the Sun's north pole and is put together section by
// section. All in one mesh; each corner knows when in the work it is added.
class MercEngine {
  constructor(parent) {
    const R = MV_SUN; this.group = new THREE.Group(); this.group.position.y = R * 2; this.group.scale.setScalar(R * 0.015); parent.add(this.group);
    const pos = [], nor = [], tag = [], M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
    // kind: 0 plating, 1 lamps, 2 radiators, 3 hot metal
    const put = (g, m, order, kind) => { const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, n = q.attributes.normal; N.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); tag.push(order, kind); } };
    const at = (x, y, z, ry, sx, sy, sz) => M.clone().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry || 0), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
    const beam = (a, b, w, order, kind) => { const d = new THREE.Vector3().subVectors(b, a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); put(new THREE.BoxGeometry(w, l, w), new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)), order, kind || 0); };
    const P = (r, y, a) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), S = 12, T = Math.PI * 2;
    // an eighth of a hoop with a square rim
    const hoop = (r, y, w, h, order0, order1) => { for (let i = 0; i < S; i++) { const o = U.lerp(order0, order1, i / S), sh = new THREE.Shape(), a0 = i / S * T, a1 = (i + 0.97) / S * T; sh.absarc(0, 0, r + w / 2, a0, a1, false); sh.absarc(0, 0, r - w / 2, a1, a0, true); const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: w * 0.10, bevelThickness: w * 0.10, bevelSegments: 1, curveSegments: 9 }); g.rotateX(-Math.PI / 2); put(g, at(0, y - h / 2, 0), o, 0); for (let k = 0; k < 3; k++) { const a = -(i + 0.2 + k * 0.3) / S * T; put(new THREE.BoxGeometry(0.25, 0.35, 1.1), at(Math.cos(a) * (r + w * 0.62), y, Math.sin(a) * (r + w * 0.62), -a), o + 0.012, 1); } } };
    hoop(17, -14, 3.2, 2.6, 0.00, 0.16);            // intake
    hoop(26, 0, 4.6, 3.6, 0.16, 0.38);              // main hoop
    hoop(11, 11, 2.6, 2.4, 0.42, 0.52);             // throat
    for (let i = 0; i < S; i++) { // struts between them
      const a = i / S * T, b = (i + 0.5) / S * T, o = 0.36 + i / S * 0.08;
      beam(P(17, -13, a), P(25, -1, b), 0.55, o); beam(P(17, -13, a), P(25, -1, b - T / S), 0.55, o); beam(P(25, 1, b), P(11, 10.5, a), 0.5, o + 0.12); beam(P(25, 1, b), P(11, 10.5, a + T / S), 0.5, o + 0.12);
    }
    // reactor in the middle, held by spokes
    put(new THREE.SphereGeometry(5.6, 32, 20), at(0, 0, 0), 0.50, 0);
    for (let k = -2; k <= 2; k++) put(new THREE.TorusGeometry(Math.sqrt(1 - (k * 0.32) ** 2) * 5.9, 0.35, 8, 48).rotateX(Math.PI / 2), at(0, k * 0.32 * 5.9, 0), 0.52 + (k + 2) * 0.008, k ? 0 : 1);
    for (let i = 0; i < 6; i++) beam(P(5, 0, i / 6 * T), P(24.4, 0, i / 6 * T), 1.3, 0.47 + i * 0.006);
    // tanks and works on the spokes
    for (let i = 0; i < 6; i++) { const a = i / 6 * T; for (const r of [11, 15.5]) put(new THREE.SphereGeometry(1.7, 20, 14), at(Math.cos(a) * r, 1.9, Math.sin(a) * r), 0.56 + i * 0.006, 0); }
    // radiators: long pairs of panels round the main hoop
    for (let i = 0; i < S; i++) {
      const a = (i + 0.5) / S * T, o = 0.60 + i / S * 0.24, d = P(1, 0, a), s = new THREE.Vector3(-d.z, 0, d.x);
      beam(P(28, 0, a), P(59, 0, a), 0.7, o);
      for (let k = 0; k < 5; k++) for (const q of [-1, 1]) { const c = d.clone().multiplyScalar(33 + k * 5.9).addScaledVector(s, q * 2.6); put(new THREE.BoxGeometry(5.3, 0.22, 4.4), at(c.x, 0, c.z, -a), o + 0.003 * (k + 1), 2); }
    }
    // nozzle
    const prof = [[3.4, 9], [2.7, 12], [3.3, 15], [5.2, 19], [7.6, 23.5], [9.6, 28]].map(p => new THREE.Vector2(p[0], p[1])), curve = new THREE.SplineCurve(prof).getPoints(22);
    const wall = curve.concat(curve.slice().reverse().map(p => new THREE.Vector2(p.x - 0.45, p.y)));
    for (let i = 0; i < S; i++) put(new THREE.LatheGeometry(wall, 4, i / S * T, T / S * 0.98), at(0, 0, 0), 0.86 + i / S * 0.10, 3);
    for (const [r, y] of [[4.0, 16], [6.7, 21], [9.4, 26.5]]) put(new THREE.TorusGeometry(r + 0.5, 0.5, 8, 60).rotateX(Math.PI / 2), at(0, y, 0), 0.97, 0);
    for (let i = 0; i < 6; i++) beam(P(11, 11, i / 6 * T), P(5.5, 18, i / 6 * T), 0.45, 0.955 + i * 0.004);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tag, 2));
    this.u = { uP: { value: 0 }, uOn: { value: 0 }, uTime: { value: 0 }, uK: { value: 1 } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: 'attribute vec2 aT; varying vec3 vP, vN, vV; varying vec2 vT; void main() { vP = position; vN = normal; vT = aT; vec4 w = modelMatrix * vec4(position, 1.0); vV = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - position; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vP, vN, vV; varying vec2 vT; uniform float uP, uOn, uTime, uK; ${MV_NOISE}
        void main() { float age = uP - vT.x; if (age <= 0.0) discard;
          vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.0) n = -n;
          vec3 l = normalize(vec3(0.0, -133.0, 0.0) - vP); float df = max(0.0, dot(n, l) * 0.8 + 0.2), sp = pow(max(0.0, dot(reflect(-l, n), v)), 18.0), fr = pow(1.0 - max(0.0, dot(n, v)), 3.0);
          vec3 c; vec3 q = abs(n); vec2 uv = q.y > q.x && q.y > q.z ? vP.xz : q.x > q.z ? vP.zy : vP.xy; vec2 g = uv * 1.3; float w = max(fwidth(g).x, fwidth(g).y); vec2 e = abs(fract(g) - 0.5) * 2.0; float seam = mix(smoothstep(0.86 - w, 0.96, max(e.x, e.y)), 0.1, smoothstep(0.3, 0.9, w)), plate = mix(h21(floor(g)), 0.5, smoothstep(0.3, 0.9, w));
          vec3 warm = vec3(1.0, 0.72, 0.42), cold = vec3(0.17, 0.20, 0.27) * (0.6 + 0.4 * n.y);
          if (vT.y < 0.5) { c = vec3(0.50, 0.48, 0.46) * (0.72 + 0.4 * plate) * (1.0 - 0.45 * seam) * (warm * df * 1.5 + cold) + warm * sp * 0.9 + warm * fr * 0.22; }
          else if (vT.y < 1.5) c = vec3(0.65, 0.85, 1.0) * 2.6;
          else if (vT.y < 2.5) { float r = length(vP.xz); vec2 s = vec2(fract(r * 1.3)); float line = smoothstep(0.42, 0.5, abs(s.x - 0.5)); c = vec3(0.16, 0.17, 0.20) * (warm * df * 1.2 + cold * 2.0) * (1.0 - 0.5 * line) + warm * sp * 0.5; c += vec3(1.0, 0.20, 0.035) * uOn * (1.0 - smoothstep(28.0, 62.0, r) * 0.85) * (1.5 - 0.7 * line); }
          else { c = vec3(0.34, 0.30, 0.28) * (0.8 + 0.3 * plate) * (1.0 - 0.4 * seam) * (warm * df * 1.4 + cold) + warm * sp + warm * fr * 0.3; c += mix(vec3(1.0, 0.24, 0.04), vec3(0.75, 0.85, 1.0), smoothstep(16.0, 10.0, vP.y)) * uOn * smoothstep(30.0, 9.0, vP.y) * 1.6; }
          // the newest sections still glow from the welding
          float fresh = exp(-age * 70.0) * step(uP, 0.9995), sp2 = step(0.965, h31(floor(vP * 2.5) + floor(uTime * 11.0))); c += vec3(1.0, 0.50, 0.16) * fresh * (0.35 + 7.0 * sp2);
          gl_FragColor = vec4(c * uK, 1.0); }` }));
    this.mesh.frustumCulled = false; this.group.add(this.mesh);
    // the jets: one out into the dark, one down onto the Sun
    this.jets = [];
    for (const [y0, len, r0, r1, k] of [[24, 620, 6.5, 40, 1], [-6, -61, 2.6, 7, 0.8]]) {
      const G = new THREE.CylinderGeometry(1, 1, 1, 48, 24, true).translate(0, 0.5, 0), u = { uL: { value: len }, uA: { value: r0 }, uB: { value: r1 }, uY: { value: y0 }, uTime: this.u.uTime, uOn: this.u.uOn, uK: { value: k }, uIn: { value: 1 } };
      for (const s of [1, 0.42]) {
        const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, uniforms: Object.assign({}, u, { uIn: { value: s } }),
          vertexShader: 'uniform float uL, uA, uB, uY, uIn; varying float vH; varying vec3 vN, vV, vO; void main() { vH = position.y; float r = (uA + (uB - uA) * pow(vH, 0.8)) * uIn; vec3 p = vec3(position.x * r, uY + vH * uL, position.z * r); vO = position; vec4 w = modelMatrix * vec4(p, 1.0); vN = mat3(modelMatrix) * vec3(position.x, 0.0, position.z); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
          fragmentShader: `varying float vH; varying vec3 vN, vV, vO; uniform float uTime, uOn, uK, uIn, uL; ${MV_NOISE}
            void main() { vec3 n = normalize(vN), v = normalize(vV); float ax = max(0.05, length(cross(v, normalize(vec3(0.0, 1.0, 0.0))))), f = clamp(abs(dot(n, v)) / ax, 0.0, 1.0), body = pow(f, 2.2);
              float flow = 0.55 + 0.9 * fb(vec3(vO.x * 2.2, vH * abs(uL) * 0.045 - uTime * 2.6, vO.z * 2.2)); float knots = 0.8 + 0.35 * sin(vH * abs(uL) * 0.16 - uTime * 5.0) * exp(-vH * 7.0);
              float fade = pow(1.0 - vH, 1.6) * smoothstep(0.0, 0.015, vH);
              vec3 c = mix(vec3(0.80, 0.90, 1.0), vec3(0.42, 0.48, 1.0), smoothstep(0.0, 0.35, vH)); c = mix(c, vec3(0.75, 0.30, 0.75), smoothstep(0.35, 1.0, vH)); if (uL < 0.0) { fade = smoothstep(0.0, 0.06, vH); c = vec3(1.0, 0.72, 0.45); }
              gl_FragColor = vec4(c * body * flow * knots * fade * uOn * uK * (uIn < 0.9 ? 2.8 : 0.95), 1.0); }` }));
        m.frustumCulled = false; m.renderOrder = 60; this.group.add(m); this.jets.push(m);
      }
    }
    this.p = -1; this.on = 0;
  }
  update(sim, time, close) {
    const p = Math.min(1, sim.engine / MERC.ENGINE), on = sim.done > 0 ? 1 : 0;
    this.p = this.p < 0 ? p : this.p + (p - this.p) * 0.06; if (Math.abs(this.p - p) < 1e-5) this.p = p;
    if (this.fresh === undefined) { this.fresh = 1; this.on = on; } this.on += (on - this.on) * 0.012;
    this.u.uP.value = this.p > 0.998 ? 1.2 : this.p; this.u.uOn.value = this.on * (0.94 + 0.06 * Math.sin(time * 23)); this.u.uTime.value = time; this.u.uK.value = U.lerp(1.8, 1, close);
    this.mesh.visible = this.p > 0; for (const j of this.jets) j.visible = this.on > 0.01;
  }
}

// ---------------------------------------------------------------- dust round Mercury
class MercDebris {
  constructor() {
    this.group = new THREE.Group(); this.group.rotation.set(0.10, 0, 0.05);
    this.k = 0; this.u = { uK: { value: 0 }, uIn: { value: 168 }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uTime: { value: 0 }, uR: { value: 100 } };
    const shade = 'float shade(vec3 p) { float t = dot(p, uSun); float d = length(p - uSun * t); return t > 0.0 ? 1.0 : smoothstep(uR * 0.96, uR * 1.04, d); }';
    const g = new THREE.RingGeometry(1, 2, 180, 1); g.rotateX(-Math.PI / 2);
    this.disk = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: 'uniform float uIn; varying vec3 vP, vW; varying float vR; void main() { vec2 d = normalize(position.xz); vR = length(position.xz) - 1.0; vec3 p = vec3(d.x, 0.0, d.y) * mix(uIn, 285.0, vR); vP = p; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vP, vW; varying float vR; uniform float uK, uTime, uR; uniform vec3 uSun; ${MV_NOISE} ${shade}
        void main() { float r = length(vP.xz), a = atan(vP.z, vP.x) - uTime * 5.0 / pow(r / 10.0, 1.5); float lanes = 0.25 + 0.75 * vn(vec3(r * 0.16, 3.0, 1.0)) * (0.55 + 0.9 * vn(vec3(r * 0.75, 9.0, 2.0))) , fine = 0.75 + 0.5 * fb(vec3(cos(a) * r * 0.05, r * 0.3, sin(a) * r * 0.05));
          float edge = smoothstep(0.0, 0.12, vR) * smoothstep(1.0, 0.72, vR); vec3 v = normalize(vW - cameraPosition); float flat_ = clamp(0.22 / max(0.05, abs(v.y)), 0.5, 1.8), near = smoothstep(4.0, 40.0, length(vW - cameraPosition));
          float al = clamp(lanes * fine * edge * uK * flat_ * near, 0.0, 0.85), fwd = pow(max(0.0, dot(v, uSun)), 6.0);
          vec3 c = mix(vec3(0.36, 0.29, 0.23), vec3(0.62, 0.52, 0.42), lanes) * (0.75 + 2.2 * fwd) * shade(vW) + vec3(0.008, 0.009, 0.013); gl_FragColor = vec4(c, al); }` }));
    this.disk.frustumCulled = false; this.disk.renderOrder = 6;
    // rocks: each finds its own place in the shader
    const n = 4400, q = new THREE.IcosahedronGeometry(1, 1), r = U.rng(9), pn = U.perlin(4), I = new THREE.InstancedBufferGeometry(), v = q.attributes.position;
    for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i), z = v.getZ(i), k = 1 + 0.75 * pn.at(x * 1.3 + 4, y * 1.3, z * 1.3); v.setXYZ(i, x * k, y * k * 0.8, z * k); }
    const f = q.index ? q.toNonIndexed() : q; f.computeVertexNormals();
    I.setAttribute('position', f.attributes.position); I.setAttribute('normal', f.attributes.normal); I.instanceCount = 0;
    const a = new Float32Array(n * 4), b = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { a.set([r() * 6.2832, Math.pow(r(), 0.8), (r() + r() + r() - 1.5) * 5, 0.16 + Math.pow(r(), 7) * 2.1], i * 4); const x = V3.norm([r() - 0.5, r() - 0.5, r() - 0.5]); b.set([x[0], x[1], x[2], (r() - 0.5) * 1.6], i * 4); }
    I.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); I.setAttribute('b', new THREE.InstancedBufferAttribute(b, 4)); this.n = n; this.geo = I;
    this.rocks = new THREE.Mesh(I, new THREE.ShaderMaterial({ uniforms: this.u,
      vertexShader: `attribute vec4 a, b; uniform float uTime, uIn; varying vec3 vN, vW; varying float vC;
        vec3 rot(vec3 p, vec3 k, float t) { return p * cos(t) + cross(k, p) * sin(t) + k * dot(k, p) * (1.0 - cos(t)); }
        void main() { float r = mix(uIn + 6.0, 278.0, a.y), l = a.x - uTime * 5.0 / pow(r / 10.0, 1.5), t = uTime * b.w + a.x * 3.0; vec3 p = rot(position * a.w, b.xyz, t) + vec3(cos(l) * r, a.z, -sin(l) * r); vN = mat3(modelMatrix) * rot(normal, b.xyz, t); vC = fract(a.x * 7.0); vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vN, vW; varying float vC; uniform vec3 uSun; uniform float uR; ${shade}
        void main() { float d = max(0.0, dot(normalize(vN), uSun)); vec3 c = mix(vec3(0.24, 0.20, 0.17), vec3(0.52, 0.44, 0.36), vC); gl_FragColor = vec4(c * (d * 2.6 * shade(vW) + 0.012), 1.0); }` }));
    this.rocks.frustumCulled = false;
    this.group.add(this.disk, this.rocks);
  }
  quality(q) { this.many = Math.min(1, q.grains * 0.6); }
  update(sim, time, sun, mean) {
    const lost = 1 - sim.mass, k = lost < 0.0005 ? 0 : Math.min(1, 0.05 + Math.pow(lost, 0.7));
    this.k += (k - this.k) * 0.05; const inn = sim.mass > 0.35 ? 168 : U.lerp(62, 168, sim.mass / 0.35);
    this.u.uIn.value += (inn - this.u.uIn.value) * 0.02; this.u.uK.value = this.k * 0.62; this.u.uTime.value = time; this.u.uSun.value.set(...sun); this.u.uR.value = mean;
    this.geo.instanceCount = Math.round(this.n * this.k * this.k * (this.many || 0.6)); this.group.visible = this.k > 0.004;
  }
}

// ---------------------------------------------------------------- the view
class MercView {
  constructor(canvas, sim) {
    this.canvas = canvas;
    try { this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false }); } catch (e) { throw new Error('This browser could not start 3D graphics (WebGL 2). Try another browser, or turn on hardware acceleration in its settings.'); }
    const r = this.r; r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false;
    this.post = new Post(r); this.scale = 1; this.time = 0; MercGfx.load().view = this; this.useGfx();
    this.cam = new THREE.PerspectiveCamera(this.q.fov, 1, 0.1, 5000); this.eye = new THREE.PerspectiveCamera(this.q.fov, 1, 0.1, 5000);
    // behind: stars and the Sun. front: Mercury and everything round it
    this.back = new THREE.Scene(); this.stars = new MercStars(); this.sky = new THREE.Scene(); this.sky.add(this.stars.group);
    this.sun = new MercSun(); this.back.add(this.sun.group);
    this.scene = new THREE.Scene(); this.debris = new MercDebris(); this.scene.add(this.debris.group);
    this.light = new THREE.DirectionalLight(0xfff0dc, 4.2); this.light.name = 'sun'; this.scene.add(this.light, this.light.target, new THREE.HemisphereLight(0x8fa4d0, 0x5a4a40, 0.3));
    this.dot = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({ uniforms: { uSun: { value: new THREE.Vector3(1, 0, 0) } }, vertexShader: 'varying vec3 vN; void main() { vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vN; uniform vec3 uSun; void main() { gl_FragColor = vec4(vec3(0.62, 0.52, 0.44) * (max(0.0, dot(normalize(vN), uSun)) * 2.4 + 0.02), 1.0); }' })); this.dot.visible = false; this.back.add(this.dot);
    // camera: q turns [right, heading, out] into the planet's frame
    this.g = { q: new THREE.Quaternion(), alt: 205, tilt: 0.12 }; this.c = null; // what is drawn; it follows g on springs
    this.s = { yaw: 0.55, pitch: 0.20, dist: 3500 }; this.sc = null;
    this.at = 'mercury'; this.fly = 0; this.jolt = 0; this.h = 100; this.an = null; this.ms = 16; this.slowT = 0; this.fastT = 0;
    this.setSim(sim);
    const S = sim.sun; this.g.q = MercView.facing(V3.norm([S[0] * 0.8 - S[2] * 0.62, 0.22, S[2] * 0.8 + S[0] * 0.62])); this.cut(); this.c.la = Math.log(260);
  }

  // be where the camera should be, at once
  cut() {
    const g = this.g, s = this.s; this.c = { q: g.q.toArray(), w: [0, 0, 0], la: Math.log(g.alt), tilt: g.tilt, lift: 0 };
    this.sc = { yaw: s.yaw, pitch: s.pitch, ld: Math.log(s.dist) }; this.h = this.sim.gone ? 40 : this.planet.radius(this.focus()); this.v_h = this.v_fly = 0; this.post.cut();
  }

  // looking straight down on a place, north up
  static facing(f) {
    const n = Math.abs(f[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0], u = V3.norm(V3.mad(n, 1, f, -V3.dot(n, f))), r = V3.cross(u, f);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...r), new THREE.Vector3(...u), new THREE.Vector3(...f)));
  }
  setSim(sim) {
    this.sim = sim;
    for (const o of [this.planet, this.works]) if (o) { this.scene.remove(o.group); if (o.dispose) o.dispose(); else o.group.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
    this.planet = new MercPlanet(sim, this.q); this.works = new MercWorks(this.planet, this.q); this.scene.add(this.planet.group, this.works.group);
    this.an = null; this.sun.swarm.f = -1; this.sun.engine.p = -1; this.sun.engine.fresh = undefined; this.debris.k = 0; this.post.cut();
  }
  // a ready-made quality; every single choice is in gfx.js
  quality(k) { if (k !== MercGfx.now.q) MercGfx.preset(k); }
  useGfx() {
    const q = this.q = MercGfx.values(); this.scale = 1; this.sized = ''; CAMERA.smooth = q.smooth; CAMERA.turn = q.turn; Tex.aniso(q.aniso);
    if (this.cam) this.cam.fov = this.eye.fov = q.fov; if (this.planet) { this.planet.quality(q); this.works.quality(q); this.debris.quality(q); }
    document.getElementById('fps').classList.toggle('hidden', !q.fps);
  }

  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight, k = Math.min(window.devicePixelRatio || 1, this.q.dpr) * this.scale * this.q.res / 100, W = Math.max(64, Math.round(w * k)), H = Math.max(64, Math.round(h * k)), key = [W, H, w, h].join();
    if (key === this.sized) return;
    this.sized = key; this.w = w; this.hh = h; this.H = H; this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.post.size(W, H, this.q); this.cam.aspect = this.eye.aspect = w / h;
  }
  fps(dt) { this.fpsT = (this.fpsT || 0) - dt; if (this.fpsT > 0 || !this.q.fps) return; this.fpsT = 0.5; document.getElementById('fps').textContent = `${Math.round(1000 / this.ms)} fps${this.scale < 0.99 ? `, ${Math.round(this.scale * 100)}% resolution` : ''}`; }
  // fewer pixels when frames take too long, more again when there is room
  pace() {
    const t = performance.now(), d = this.last ? Math.min(250, t - this.last) : 16; this.last = t;
    if (document.hidden) return;
    if (!this.q.dynamic) { this.scale = 1; this.ms += (d - this.ms) * 0.06; return; }
    this.ms += (d - this.ms) * 0.06;
    if (this.ms > 26) { this.fastT = 0; if ((this.slowT += d) > 1200 && this.scale > 0.45) { this.scale = Math.max(0.45, this.scale * 0.85); this.slowT = 0; this.cap = this.scale; this.capAt = t; } } else { this.slowT = 0; if (this.ms < 17.6 && this.scale < 1) { if ((this.fastT += d) > 6000 && (this.scale * 1.12 < this.cap * 1.05 || t - this.capAt > 45000)) { this.scale = Math.min(1, this.scale * 1.12); this.fastT = 0; } } else this.fastT = 0; }
  }

  // ---------------- camera ----------------
  look() { return this.at; }
  goto(where) {
    if (where === this.at) { if (where === 'mercury') { this.g.q = MercView.facing(this.focus()); this.g.tilt = 0.12; } else Object.assign(this.s, { yaw: 0.55, pitch: 0.20, dist: 3500 }); return; }
    this.at = where;
  }
  focus() { const f = new THREE.Vector3(0, 0, 1).applyQuaternion(this.g.q); return [f.x, f.y, f.z]; }
  // the ground follows the cursor
  drag(dx, dy) {
    if (this.at === 'sun') { this.s.yaw -= dx * 0.005; this.s.pitch = U.clamp(this.s.pitch + dy * 0.004, -1.35, 1.35); return; }
    const h = Math.max(30, this.h), per = Math.min(0.0075, 2 * Math.tan(this.q.fov * Math.PI / 360) * this.g.alt / this.hh / h);
    // up and down moves further when the ground is seen at a slant
    this.spin(-dx * per, dy * per / Math.max(0.35, Math.cos(this.g.tilt)));
  }
  spin(ax, ay) { this.g.q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ax)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -ay)).normalize(); }
  turn(dx, dy) {
    if (this.at === 'sun') return this.drag(dx, dy);
    this.g.q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), dx * 0.006 * CAMERA.turn)).normalize();
    this.g.tilt = U.clamp(this.g.tilt - dy * 0.006 * CAMERA.turn, 0, 1.52);
  }
  // factor below 1 goes closer, toward the cursor
  zoom(factor, px, py) {
    if (this.at === 'sun') { this.s.dist = U.clamp(this.s.dist * factor, 800, 9000); return; }
    const a0 = this.g.alt, a1 = U.clamp(a0 * factor, 8, Math.max(300, 900 - this.h)); this.g.alt = a1;
    if (px === undefined || a1 >= a0 || this.sim.gone) return;
    const d = this.planet.pick(this.ray(px, py));
    if (d) this.toward(d, (1 - a1 / a0) * 0.9);
  }
  toward(dir, k) {
    const f = new THREE.Vector3(...this.focus()), t = new THREE.Vector3(...dir), a = f.angleTo(t);
    if (a < 1e-5) return;
    const ax = f.clone().cross(t); if (ax.lengthSq() < 1e-9) ax.set(...V3.side([f.x, f.y, f.z]));
    this.g.q.premultiply(new THREE.Quaternion().setFromAxisAngle(ax.normalize(), a * k)).normalize();
  }
  lookAt(dir) { this.at = 'mercury'; this.toward(V3.norm(dir), 1); if (this.g.alt > 230) this.g.alt = 180; }
  shake(a) { this.jolt = Math.min(1.5, this.jolt + a); }

  // place and turn of the camera for each of the two subjects
  poseMercury() {
    const c = this.c, h = this.h, alt = Math.exp(c.la), D = h + alt, k = 1 - U.smooth((D - h * 1.35) / (h * 2 + 40)), d = D - h * k, Q = new THREE.Quaternion(...c.q), V = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(Q), f = V(0, 0, 1), s = Math.sin(c.tilt), o = Math.cos(c.tilt);
    const p = f.clone().multiplyScalar(h * k).add(V(0, -s, o).multiplyScalar(d)), m = new THREE.Matrix4().lookAt(p, f.multiplyScalar(h * k), V(0, o, s));
    return { p, q: new THREE.Quaternion().setFromRotationMatrix(m) };
  }
  // hills lift the eye. The way it looks stays the same, so the view never tips
  clear(p, dt) {
    const l = p.length(), alt = Math.exp(this.c.la); if (this.sim.gone || l < 1) return;
    const n = [p.x / l, p.y / l, p.z / l], here = this.planet.radius(n), near = MercView.patch((d) => this.planet.radius(d), n, Math.min(6, 1.5 + alt * 0.08) / l, true), gap = Math.min(3, 1.4 + alt * 0.05);
    Follow.prototype.clear.call(this.c, near + gap - l, here + gap * 0.5 - l, dt); if (this.c.lift > 0) p.multiplyScalar((l + this.c.lift) / l);
  }
  // height of the ground round a place: the middle of nine points, or the highest
  static patch(over, u, k, top) {
    const e = V3.side(u), f = V3.cross(u, e); let s = over(u), n = s * 2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i & 1 ? k : k * 0.55, q = over(V3.norm(V3.mad(V3.mad(u, 1, e, Math.cos(a) * r), 1, f, Math.sin(a) * r))); n += q; s = Math.max(s, q); }
    return top ? s : n / 10;
  }
  poseSun() {
    const s = this.sc, G = this.sun.group, cp = Math.cos(s.pitch), dist = Math.exp(s.ld), aim = new THREE.Vector3(0, MV_SUN * U.lerp(2, 1.0, U.smooth((dist - 900) / 2600)), 0);
    // straight ahead at yaw 0 is Mercury's side of the Sun
    const p = new THREE.Vector3(-Math.cos(s.yaw) * cp, Math.sin(s.pitch), -Math.sin(s.yaw) * cp).multiplyScalar(dist).add(aim), l = p.length();
    if (l < MV_SUN * 1.12) p.multiplyScalar(MV_SUN * 1.12 / l);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, aim, new THREE.Vector3(0, 1, 0)));
    return { p: p.applyQuaternion(G.quaternion).add(G.position), q: q.premultiply(G.quaternion) };
  }
  // round Mercury and out to the Sun, not through either; distance grows by a factor
  static between(a, b, k) {
    const la = a.p.length(), lb = b.p.length(), A = a.p.clone().divideScalar(la), B = b.p.clone().divideScalar(lb), an = A.angleTo(B), ax = A.clone().cross(B); if (ax.lengthSq() < 1e-6) ax.set(0, 1, 0);
    const turn = U.smooth(U.clamp(k * 1.5, 0, 1)); return { p: A.applyAxisAngle(ax.normalize(), an * turn).multiplyScalar(la * Math.pow(lb / la, k)), q: a.q.clone().slerp(b.q, turn) };
  }
  move(dt) {
    const c = this.c, g = this.g, s = this.sc, w = CAMERA.STIFF[CAMERA.smooth] || 400, to = g.q.toArray();
    // springs on everything, so that no wheel click or key makes a jerk
    Spring.turn(c, to, w, dt); Spring.one(c, 'la', Math.log(g.alt), w, dt); Spring.one(c, 'tilt', g.tilt, w, dt);
    Spring.one(s, 'yaw', this.s.yaw, w * 0.7, dt); Spring.one(s, 'pitch', this.s.pitch, w * 0.7, dt); Spring.one(s, 'ld', Math.log(this.s.dist), w * 0.7, dt);
    const u = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(...c.q)).toArray();
    Spring.one(this, 'h', this.sim.gone ? 40 : MercView.patch((d) => this.planet.radius(d), u, Math.min(0.25, Math.max(1.5, Math.exp(c.la) * 0.16) / Math.max(20, this.h))), 5, dt);
    const end = this.at === 'sun' ? 1 : 0; Spring.one(this, 'fly', end, 2.4, dt); if (Math.abs(this.fly - end) < 3e-4 && Math.abs(this.v_fly) < 1e-3) { this.fly = end; this.v_fly = 0; }
    let P; if (this.fly >= 1) P = this.poseSun(); else { P = this.poseMercury(); this.clear(P.p, dt); if (this.fly > 0) P = MercView.between(P, this.poseSun(), this.fly); }
    this.jolt *= Math.exp(-dt * 2.4);
    if (this.jolt > 0.002) { const j = this.jolt, n = this.time * 31, k = 0.012 * j; P.q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(n) * k, Math.sin(n * 1.31 + 2) * k, Math.sin(n * 0.83 + 4) * k * 0.6))); }
    const m = this.cam; m.position.copy(P.p); m.quaternion.copy(P.q); m.updateMatrixWorld(true);
  }

  // ---------------- under the cursor ----------------
  ray(px, py) {
    const v = new THREE.Vector3(px / this.w * 2 - 1, 1 - py / this.hh * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize();
    return new THREE.Ray(this.cam.position.clone(), v);
  }
  pick(px, py) {
    if (this.at !== 'mercury' || this.fly > 0.02) return { dir: null, id: 0 };
    const r = this.ray(px, py); return { dir: this.sim.gone ? null : this.planet.pick(r), id: this.works.pick(r, this.sim) || 0 };
  }
  mean() { return 100 * Math.cbrt(Math.max(0, this.sim.mass)); }
  hidden(p) { // behind the planet, seen from the camera
    const R = this.mean() * 0.98, o = this.cam.position, d = new THREE.Vector3().subVectors(p, o), l = d.length(); d.divideScalar(l);
    const b = o.dot(d), h = b * b - o.lengthSq() + R * R; return h > 0 && -b - Math.sqrt(h) > 0 && -b - Math.sqrt(h) < l;
  }
  pickRing(px, py, sim) {
    if (this.at !== 'mercury' || this.fly > 0.02) return null;
    const N = 240; let best = null, bd = 40;
    for (const w of (sim || this.sim).rings()) {
      const R = Merc.ringHeight(w) * 100; let was = null;
      for (let i = 0; i <= N; i++) {
        const a = -Math.PI + i / N * Math.PI * 2, d = Merc.ringPoint(w, a), p = new THREE.Vector3(d[0] * R, d[1] * R, d[2] * R), hid = this.hidden(p); p.project(this.cam);
        const q = hid || p.z > 1 || p.z < -1 ? null : [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.hh, a];
        if (q && was) { const x = q[0] - was[0], y = q[1] - was[1], l = x * x + y * y, t = l ? U.clamp(((px - was[0]) * x + (py - was[1]) * y) / l, 0, 1) : 0, e = Math.hypot(px - was[0] - x * t, py - was[1] - y * t); if (e < bd) { bd = e; best = { ring: w.id, ang: was[2] + (q[2] - was[2]) * t }; } }
        was = q;
      }
    }
    return best;
  }
  stats() { return { ms: this.ms, scale: this.scale, calls: this.r.info.render.calls, triangles: this.r.info.render.triangles, look: this.at }; }

  // ---------------- drawing ----------------
  frame(sim, o) {
    o = o || {};
    if (sim !== this.sim) this.setSim(sim);
    const dt = U.clamp(o.dt || 0, 0, 0.1), r = this.r, cam = this.cam, eye = this.eye; this.time += dt; this.pace(); this.resize(); r.info.reset(); this.fps(dt);
    const jit = this.post.jitter(), nudge = (c) => { if (jit) { c.projectionMatrix.elements[8] += jit[0]; c.projectionMatrix.elements[9] += jit[1]; } };
    // the rules move the Sun ten times a second; here it glides
    const an = Math.atan2(sim.sun[2], sim.sun[0]); if (this.an === null) { this.an = an; this.v_an = 0; } Spring.one(this, 'an', this.an + Math.atan2(Math.sin(an - this.an), Math.cos(an - this.an)), 6, dt);
    const S = [Math.cos(this.an), 0, Math.sin(this.an)], G = this.sun.group; G.position.set(S[0] * MV_FAR, 0, S[2] * MV_FAR); G.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -this.an); G.updateMatrixWorld(true);
    this.stars.group.quaternion.copy(G.quaternion); this.light.position.set(S[0] * 1000, 0, S[2] * 1000);
    this.move(dt);
    const p = cam.position, toSun = p.distanceTo(G.position), toMerc = p.length(), close = 1 - U.smooth((toSun - 6000) / 6500), px = Math.max(1, this.H / 900);
    this.sun.update(sim, this.time, close, px); this.debris.update(sim, this.time, S, this.mean());
    // stars fade when the bright ground or the Sun fills the eye
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), lit = close > 0.5 ? 0 : Math.max(0, p.x * S[0] + p.z * S[2]) / (toMerc || 1) * U.clamp(160 / toMerc, 0, 1), glare = Math.pow(Math.max(0, fwd.x * S[0] + fwd.z * S[2]), 12) * (1 - close);
    this.stars.u.uK.value = 1 - 0.55 * lit - 0.35 * glare * (1 - lit); this.stars.u.uPx.value = px;
    const near = toMerc < 5000; if (this.planet) { this.planet.group.visible = near && !sim.gone; this.works.group.visible = near; }
    if (near) {
      const q = { time: this.time, dt, camera: cam, height: this.H, overlay: o.overlay || '', selected: o.selected || 0, hover: o.hover || 0 };
      const alt = Math.max(1, toMerc - this.planet.radius([p.x / toMerc, p.y / toMerc, p.z / toMerc])); cam.near = U.clamp(alt * 0.12, 0.15, 60); cam.far = toMerc + 420; const F = this.focus(), h = this.h; q.sun = S; cam.updateProjectionMatrix();
      if (!sim.gone) this.planet.update(sim, q);
      this.works.ghost(o.ghost || null, o.ghostState || 'ok'); this.works.update(sim, q);
      MercLight.draw(r, this.works.meshes, S, F.map((v) => v * h), Math.exp(this.c.la), this.q.shadow, this.q.soft);
    }
    const u = this.dot; u.visible = !near && !sim.gone; u.scale.setScalar(Math.max(0.3, this.mean() / 100)); u.material.uniforms.uSun.value.set(...S);
    r.setRenderTarget(this.post.main); r.setClearColor(0x000000, 1); r.clear();
    eye.position.copy(p); eye.quaternion.copy(cam.quaternion);
    const pass = (scene, a, b) => { eye.near = a; eye.far = b; eye.updateProjectionMatrix(); nudge(eye); eye.updateMatrixWorld(true); r.render(scene, eye); };
    pass(this.sky, 0.1, 10); r.clearDepth();
    pass(this.back, Math.max(4, toSun - MV_SUN * 9), Math.max(toSun, u.visible ? toMerc : 0) + MV_SUN * 9);
    if (near) { r.clearDepth(); nudge(cam); r.render(this.scene, cam); cam.updateProjectionMatrix(); }
    this.post.finish(near ? cam : eye, { exposure: U.lerp(1.0, 0.95, close), time: this.time, noAO: !near, where: near ? 'mercury' : 'space' }, null);
    r.setRenderTarget(null);
  }
}
