'use strict';

// From a scene in true brightness to the screen: contact shading, glow round
// bright things, exposure and film-like contrast.

const QUALITY = {
  low:    { name: 'Low',    dpr: 1,    msaa: 0, shadow: 1024, ao: false, bloom: 4, detail: 0.62, near: 0.55, far: 0.6 },
  medium: { name: 'Medium', dpr: 1.25, msaa: 4, shadow: 2048, ao: false, bloom: 5, detail: 0.85, near: 0.8, far: 0.85 },
  high:   { name: 'High',   dpr: 1.75, msaa: 4, shadow: 3072, ao: true,  bloom: 6, detail: 1.05, near: 1, far: 1 },
  ultra:  { name: 'Ultra',  dpr: 2,    msaa: 8, shadow: 4096, ao: true,  bloom: 6, detail: 1.45, near: 1.5, far: 1.4 },
};

class Post {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const V = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', mk = (u, f, o) => new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 vUv;\n' + f, depthTest: false, depthWrite: false }, o));
    this.down = mk({ t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } }, `uniform sampler2D t; uniform vec2 px; uniform float first;
      vec3 g(vec2 o) { vec3 c = texture2D(t, vUv + o * px).rgb; c = min(max(c, 0.0), 60.0); if (first > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.75, 2.2, l); c /= 1.0 + l * 0.05; } return c; }
      void main() { vec3 c = g(vec2(0.0)) * 0.25 + (g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.125 + (g(vec2(-2.0, 0.0)) + g(vec2(2.0, 0.0)) + g(vec2(0.0, -2.0)) + g(vec2(0.0, 2.0))) * 0.0625; gl_FragColor = vec4(c, 1.0); }`);
    this.up = mk({ t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, `uniform sampler2D t; uniform vec2 px; uniform float k;
      void main() { vec3 c = texture2D(t, vUv).rgb * 4.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, (i & 1) == 0 ? -1.0 : 1.0); c += texture2D(t, vUv + o * px).rgb; } c += (texture2D(t, vUv + vec2(1.0, 0.0) * px).rgb + texture2D(t, vUv - vec2(1.0, 0.0) * px).rgb + texture2D(t, vUv + vec2(0.0, 1.0) * px).rgb + texture2D(t, vUv - vec2(0.0, 1.0) * px).rgb) * 2.0; gl_FragColor = vec4(c / 16.0 * k, 1.0); }`, { blending: THREE.AdditiveBlending, transparent: true });
    this.ao = mk({ tD: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, pr: { value: new THREE.Vector2() }, rad: { value: 1 } }, `uniform highp sampler2D tD; uniform vec2 px, nf, pr; uniform float rad;
      float z(vec2 u) { float d = texture2D(tD, u).r * 2.0 - 1.0; return 2.0 * nf.x * nf.y / (nf.y + nf.x - d * (nf.y - nf.x)); } vec3 P(vec2 u) { float d = z(u); return vec3((u * 2.0 - 1.0) * pr * d, -d); }
      void main() { float raw = texture2D(tD, vUv).r; if (raw >= 0.99999) { gl_FragColor = vec4(1.0); return; } vec3 p = P(vUv), a = P(vUv + vec2(px.x, 0.0)) - p, b = p - P(vUv - vec2(px.x, 0.0)), c = P(vUv + vec2(0.0, px.y)) - p, d = p - P(vUv - vec2(0.0, px.y));
        vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)); float R = rad * clamp(-p.z * 0.03, 0.25, 6.0), s = R / (-p.z * pr.y) * 0.5, ph = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853, o = 0.0;
        for (int i = 0; i < 12; i++) { float t = (float(i) + 0.5) / 12.0, an = ph + float(i) * 2.39996, r = sqrt(t) * s; vec2 u = vUv + vec2(cos(an) * r * pr.y / pr.x, sin(an) * r); vec3 v = P(u) - p; float l = dot(v, v), f = max(0.0, 1.0 - l / (R * R)); o += max(0.0, dot(v, n) / sqrt(l + 1e-5) - 0.09) * f; }
        gl_FragColor = vec4(clamp(1.0 - o / 12.0 * 2.7, 0.0, 1.0)); }`);
    this.final = mk({ t: { value: null }, tB: { value: null }, tA: { value: null }, aoOn: { value: 0 }, px: { value: new THREE.Vector2() }, ex: { value: 1 }, bl: { value: 0.075 }, fade: { value: 0 }, time: { value: 0 }, white: { value: 0 } }, `uniform sampler2D t, tB, tA; uniform float aoOn, ex, bl, fade, time, white; uniform vec2 px;
      vec3 film(vec3 x) { const mat3 A = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777), B = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); x = A * x; x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081); return clamp(B * x, 0.0, 1.0); }
      void main() { vec3 c = max(texture2D(t, vUv).rgb, 0.0); if (aoOn > 0.5) { float a = 0.0; for (int i = 0; i < 9; i++) a += texture2D(tA, vUv + (vec2(float(i % 3), float(i / 3)) - 1.0) * px * 2.0).r; a /= 9.0; float l = dot(c, vec3(0.3, 0.6, 0.1)); c *= mix(a, 1.0, clamp(l * 0.22, 0.0, 0.75)); }
        c += texture2D(tB, vUv).rgb * bl; c *= ex / 0.72; c = film(c); c = pow(c, vec3(1.0 / 2.2)); float g = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(g), c, 1.09); c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
        vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.34; c += (fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; c = mix(c, vec3(1.0), white); gl_FragColor = vec4(c * (1.0 - fade), 1.0); }`);
  }
  size(w, h, q) {
    if (this.w === w && this.h === h && this.q === q) return; this.w = w; this.h = h; this.q = q; this.free(); const H = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: q.msaa, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); if (q.ao) { this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.aoT = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { depthBuffer: false, type: THREE.UnsignedByteType }); }
    this.mips = []; let a = w >> 1, b = h >> 1; for (let i = 0; i < q.bloom && a > 8 && b > 8; i++) { this.mips.push(new THREE.WebGLRenderTarget(a, b, H)); a >>= 1; b >>= 1; }
  }
  free() { for (const t of [this.main, this.aoT, ...(this.mips || [])]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } this.main = this.aoT = null; this.mips = []; }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  // cam gives near, far and field of view for the contact shading
  finish(cam, o, to) {
    const r = this.r, q = this.q, was = r.autoClear; r.autoClear = false; const F = this.final.uniforms;
    if (q.ao && this.aoT) { const u = this.ao.uniforms, t = Math.tan(cam.fov * Math.PI / 360); u.tD.value = this.main.depthTexture; u.px.value.set(1 / this.w, 1 / this.h); u.nf.value.set(cam.near, cam.far); u.pr.value.set(t * cam.aspect, t); this.pass(this.ao, this.aoT); F.tA.value = this.aoT.texture; } F.aoOn.value = q.ao && !o.noAO ? 1 : 0;
    let src = this.main; this.mips.forEach((m, i) => { const u = this.down.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.first.value = i ? 0 : 1; this.pass(this.down, m); src = m; });
    for (let i = this.mips.length - 1; i > 0; i--) { const u = this.up.uniforms; u.t.value = this.mips[i].texture; u.px.value.set(1 / this.mips[i].width, 1 / this.mips[i].height); u.k.value = 0.9; this.pass(this.up, this.mips[i - 1]); }
    F.t.value = this.main.texture; F.tB.value = this.mips[0].texture; F.px.value.set(1 / this.w, 1 / this.h); F.ex.value = o.exposure || 1; F.fade.value = o.fade || 0; F.white.value = o.white || 0; F.time.value = (o.time || 0) % 10; this.pass(this.final, to || null); r.autoClear = was;
  }
}
