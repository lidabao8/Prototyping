'use strict';

// From a scene in true brightness to the screen: contact shade and bounced light,
// steady edges, beams, glow, exposure and film-like contrast. What each pass does
// is chosen in settings.js.

class Post {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.VP = new THREE.Matrix4(); this.was = new THREE.Matrix4(); this.clip = new THREE.Matrix4();
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const v2 = () => ({ value: new THREE.Vector2() }), no = () => ({ value: null }), n = (x) => ({ value: x || 0 });
    const V = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', mk = (u, f, o) => new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 vUv;\n' + f, depthTest: false, depthWrite: false }, o));
    // distance from the depth buffer, along the view
    const Z = 'uniform highp sampler2D tD; uniform vec2 nf; float z(vec2 u) { float d = textureLod(tD, u, 0.0).r * 2.0 - 1.0; return 2.0 * nf.x * nf.y / (nf.y + nf.x - d * (nf.y - nf.x)); }\n';

    this.down = mk({ t: no(), px: v2(), first: n() }, `uniform sampler2D t; uniform vec2 px; uniform float first;
      vec3 g(vec2 o) { vec3 c = texture2D(t, vUv + o * px).rgb; c = min(max(c, 0.0), 60.0); if (first > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.75, 2.2, l); c /= 1.0 + l * 0.05; } return c; }
      void main() { vec3 c = g(vec2(0.0)) * 0.25 + (g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.125 + (g(vec2(-2.0, 0.0)) + g(vec2(2.0, 0.0)) + g(vec2(0.0, -2.0)) + g(vec2(0.0, 2.0))) * 0.0625; gl_FragColor = vec4(c, 1.0); }`);
    this.up = mk({ t: no(), px: v2(), k: n(1) }, `uniform sampler2D t; uniform vec2 px; uniform float k;
      void main() { vec3 c = texture2D(t, vUv).rgb * 4.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, (i & 1) == 0 ? -1.0 : 1.0); c += texture2D(t, vUv + o * px).rgb; } c += (texture2D(t, vUv + vec2(1.0, 0.0) * px).rgb + texture2D(t, vUv - vec2(1.0, 0.0) * px).rgb + texture2D(t, vUv + vec2(0.0, 1.0) * px).rgb + texture2D(t, vUv - vec2(0.0, 1.0) * px).rgb) * 2.0; gl_FragColor = vec4(c / 16.0 * k, 1.0); }`, { blending: THREE.AdditiveBlending, transparent: true });

    // alpha: how open a point is. Color: light coming from bright things nearby
    this.ao = mk({ tD: no(), t: no(), px: v2(), nf: v2(), pr: v2(), rad: n(1), N: n(14), gi: n(), sh: n() }, Z + `uniform sampler2D t; uniform vec2 px, pr; uniform float rad, gi, sh; uniform int N;
      vec3 P(vec2 u) { float d = z(u); return vec3((u * 2.0 - 1.0) * pr * d, -d); }
      void main() { float raw = textureLod(tD, vUv, 0.0).r; if (raw >= 0.99999) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; } vec3 p = P(vUv), a = P(vUv + vec2(px.x, 0.0)) - p, b = p - P(vUv - vec2(px.x, 0.0)), c = P(vUv + vec2(0.0, px.y)) - p, d = p - P(vUv - vec2(0.0, px.y));
        vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)); float R = rad * clamp(-p.z * 0.03, 0.25, 6.0), ph = fract(52.9829189 * fract(dot(gl_FragCoord.xy + sh * 5.588238, vec2(0.06711056, 0.00583715)))) * 6.2831853, o = 0.0; vec3 L = vec3(0.0);
        for (int i = 0; i < N; i++) { float q = (float(i) + 0.5) / float(N), an = ph + float(i) * 2.39996, far = gi > 0.0 && (i & 1) == 1 ? 4.0 : 1.0, S = R * far, r = sqrt(q) * S / (-p.z * pr.y) * 0.5; vec2 u = vUv + vec2(cos(an) * r * pr.y / pr.x, sin(an) * r); vec3 v = P(u) - p; float l = dot(v, v), f = max(0.0, 1.0 - l / (S * S)), h = max(0.0, dot(v, n) / sqrt(l + 1e-5) - 0.09); if (far < 2.0) o += h * f * (gi > 0.0 ? 2.0 : 1.0); if (gi > 0.0 && u == clamp(u, 0.0, 1.0)) L += min(textureLod(t, u, 0.0).rgb, 6.0) * h * f; }
        gl_FragColor = vec4(L * gi * 2.4 / float(N), clamp(1.0 - o / float(N) * 2.7, 0.0, 1.0)); }`);
    // spread along one axis, but not across edges
    this.blur = mk({ t: no(), tD: no(), nf: v2(), dir: v2() }, Z + `uniform sampler2D t; uniform vec2 dir; void main() { float d = z(vUv), w = 1.0; vec4 c = textureLod(t, vUv, 0.0); for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 u = vUv + dir * float(i); float q = exp(-float(i * i) * 0.12) * max(0.0, 1.0 - abs(z(u) - d) / (0.04 * d + 0.02)); c += textureLod(t, u, 0.0) * q; w += q; } gl_FragColor = c / w; }`);

    // color and distance, kept for the rays of the next frame (see TRACE in mat.js)
    this.keep = mk({ t: no(), tD: no(), nf: v2() }, Z + 'uniform sampler2D t; void main() { float r = textureLod(tD, vUv, 0.0).r; gl_FragColor = vec4(min(textureLod(t, vUv, 0.0).rgb, 40.0), r >= 0.99999 ? 60000.0 : z(vUv)); }');

    // average over time: find where each point was in the last frame
    this.taa = mk({ t: no(), tH: no(), tD: no(), px: v2(), M: { value: this.clip }, on: n(), flat_: n(-1) }, `uniform sampler2D t, tH; uniform highp sampler2D tD; uniform vec2 px; uniform mat4 M; uniform float on, flat_;
      vec3 T(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); } vec3 I(vec3 c) { return c / max(1e-3, 1.0 - max(c.r, max(c.g, c.b))); }
      void main() { vec3 c = T(max(texture2D(t, vUv).rgb, 0.0)); if (on < 0.5) { gl_FragColor = vec4(I(c), 1.0); return; } vec3 m = c, s = c * c; float d = flat_ < 0.0 ? textureLod(tD, vUv, 0.0).r : flat_;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { if (i == 0 && j == 0) continue; vec2 u = vUv + vec2(float(i), float(j)) * px; vec3 q = T(max(textureLod(t, u, 0.0).rgb, 0.0)); m += q; s += q * q; if (flat_ < 0.0) d = min(d, textureLod(tD, u, 0.0).r); }
        m /= 9.0; vec3 e = sqrt(max(s / 9.0 - m * m, 0.0)) * 1.25 + 0.002; vec4 q = M * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec2 u = q.xy / q.w * 0.5 + 0.5; if (q.w <= 0.0 || u != clamp(u, 0.0, 1.0)) { gl_FragColor = vec4(I(c), 1.0); return; }
        // sharper than plain filtering, so that the picture does not go soft
        vec2 sz = 1.0 / px, sp = u * sz, t1 = floor(sp - 0.5) + 0.5, f = sp - t1, w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), wm = w1 + w2, p0 = (t1 - 1.0) * px, p3 = (t1 + 2.0) * px, pm = (t1 + w2 / wm) * px;
        vec3 h = textureLod(tH, vec2(pm.x, p0.y), 0.0).rgb * wm.x * w0.y + textureLod(tH, vec2(p0.x, pm.y), 0.0).rgb * w0.x * wm.y + textureLod(tH, pm, 0.0).rgb * wm.x * wm.y + textureLod(tH, vec2(p3.x, pm.y), 0.0).rgb * w3.x * wm.y + textureLod(tH, vec2(pm.x, p3.y), 0.0).rgb * wm.x * w3.y; h /= wm.x * w0.y + w0.x * wm.y + wm.x * wm.y + w3.x * wm.y + wm.x * w3.y;
        h = clamp(T(max(h, 0.0)), m - e, m + e); gl_FragColor = vec4(I(clamp(mix(h, c, 0.1), 0.0, 0.995)), 1.0); }`);

    // sunlight in the air: smear the open sky away from the Sun
    this.beam = mk({ t: no(), tD: no(), at: v2(), asp: n(1), N: n(24), k: n() }, `uniform sampler2D t; uniform highp sampler2D tD; uniform vec2 at; uniform float asp, k; uniform int N;
      void main() { vec2 d = at - vUv, o = vUv; d *= min(1.0, 0.75 / max(length(d * vec2(asp, 1.0)), 1e-3)); d /= float(N); o += d * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec3 s = vec3(0.0); float w = 1.0;
        for (int i = 0; i < N; i++) { if (o == clamp(o, 0.0, 1.0) && textureLod(tD, o, 0.0).r >= 0.99999) { vec3 c = min(textureLod(t, o, 0.0).rgb, 9.0); float r = length((o - at) * vec2(asp, 1.0)); s += c * w * (0.12 + smoothstep(0.45, 0.0, r)); } o += d; w *= 1.0 - 1.6 / float(N); } gl_FragColor = vec4(s / float(N) * k, 1.0); }`);

    this.final = mk({ t: no(), tB: no(), tA: no(), tS: no(), tD: no(), nf: v2(), aoOn: n(), px: v2(), ex: n(1), bl: n(0.075), fade: n(), time: n(), white: n(), vig: n(1), grain: n(), beams: n() }, Z + `uniform sampler2D t, tB, tA, tS; uniform float aoOn, ex, bl, fade, time, white, vig, grain, beams; uniform vec2 px;
      vec3 film(vec3 x) { const mat3 A = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777), B = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); x = A * x; x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081); return clamp(B * x, 0.0, 1.0); }
      void main() { vec3 c = max(texture2D(t, vUv).rgb, 0.0);
        if (aoOn > 0.5) { float d = z(vUv), w = 1e-4; vec4 a = vec4(0.0); for (int i = 0; i < 4; i++) { vec2 u = vUv + (vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0) * px; float q = 0.02 + max(0.0, 1.0 - abs(z(u) - d) / (0.05 * d + 0.02)); a += textureLod(tA, u, 0.0) * q; w += q; } a /= w; float l = dot(c, vec3(0.3, 0.6, 0.1)); vec3 b = a.rgb * (c + 0.02) / (l + 0.12); c = c * mix(a.a, 1.0, clamp(l * 0.22, 0.0, 0.75)) + b; }
        if (beams > 0.5) c += texture2D(tS, vUv).rgb;
        c += texture2D(tB, vUv).rgb * bl; c *= ex / 0.72; c = film(c); c = pow(c, vec3(1.0 / 2.2)); float g = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(g), c, 1.09); c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
        vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.34 * vig; float r = fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; c += r / 255.0 + r * grain * 0.055 * (1.0 - 0.6 * g); c = mix(c, vec3(1.0), white); gl_FragColor = vec4(c * (1.0 - fade), 1.0); }`);

    // last, on the finished picture: smooth edges found by contrast, then sharpen
    this.edge = mk({ t: no(), px: v2(), fx: n(), sharp: n() }, `uniform sampler2D t; uniform vec2 px; uniform float fx, sharp; float L(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); } vec3 g(vec2 o) { return textureLod(t, vUv + o * px, 0.0).rgb; }
      void main() { vec3 c = g(vec2(0.0));
        if (fx > 0.5) { float a = L(g(vec2(-1.0, -1.0))), b = L(g(vec2(1.0, -1.0))), d = L(g(vec2(-1.0, 1.0))), e = L(g(vec2(1.0, 1.0))), m = L(c), lo = min(m, min(min(a, b), min(d, e))), hi = max(m, max(max(a, b), max(d, e)));
          if (hi - lo > max(0.03, hi * 0.11)) { vec2 v = vec2(-((a + b) - (d + e)), (a + d) - (b + e)); float r = max((a + b + d + e) * 0.03125, 0.0078125); v = clamp(v / (min(abs(v.x), abs(v.y)) + r), -8.0, 8.0); vec3 p = 0.5 * (g(v * (1.0 / 3.0 - 0.5)) + g(v * (2.0 / 3.0 - 0.5))), q = p * 0.5 + 0.25 * (g(v * -0.5) + g(v * 0.5)); float s = L(q); c = s < lo || s > hi ? p : q; } }
        if (sharp > 0.0) { vec3 a = g(vec2(0.0, -1.0)), b = g(vec2(-1.0, 0.0)), d = g(vec2(1.0, 0.0)), e = g(vec2(0.0, 1.0)), lo = min(c, min(min(a, b), min(d, e))), hi = max(c, max(max(a, b), max(d, e))), w = -sqrt(clamp(min(lo, 1.0 - hi) / max(hi, 1e-3), 0.0, 1.0)) * mix(0.0, 0.2, sharp); c = clamp((c + (a + b + d + e) * w) / (1.0 + 4.0 * w), 0.0, 1.0); }
        gl_FragColor = vec4(c, 1.0); }`);
  }

  size(w, h, q) {
    if (this.w === w && this.h === h && this.q === q) return; this.w = w; this.h = h; this.q = q; this.free(); const L = THREE.LinearFilter, H = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: L, magFilter: L }, T = (a, b, o) => { const t = new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), Object.assign({}, H, o)); this.made.push(t); return t; };
    this.main = T(w, h, { depthBuffer: true, samples: q.msaa }); if (q.depth) this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    if (q.ao || q.gi) this.aoT = [T(w >> 1, h >> 1), T(w >> 1, h >> 1)]; if (q.prev) this.prev = T(w >> 1, h >> 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); if (q.taa) this.hist = [T(w, h), T(w, h)]; if (q.shafts) this.beamT = T(w >> 2, h >> 2); if (q.fxaa || q.sharpen) this.ldr = T(w, h, { type: THREE.UnsignedByteType });
    let a = w >> 1, b = h >> 1; for (let i = 0; i < q.bloom && a > 8 && b > 8; i++) { this.mips.push(T(a, b)); a >>= 1; b >>= 1; }
  }
  free() { for (const t of this.made || []) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } this.made = []; this.main = this.aoT = this.prev = this.hist = this.beamT = this.ldr = null; this.mips = []; this.old = null; }
  // the last picture is of somewhere else: do not mix it in
  cut() { this.old = null; }
  // shift of the picture within a pixel, a new one each frame
  jitter() { if (!this.q || !this.q.taa) return null; const f = (b, i) => { let r = 0, k = 1; while (i > 0) { k /= b; r += k * (i % b); i = Math.floor(i / b); } return r; }; this.n = (this.n || 0) % 16 + 1; return [(f(2, this.n) - 0.5) * 2 / this.w, (f(3, this.n) - 0.5) * 2 / this.h]; }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }

  // cam gives near, far, field of view and place. o: exposure, fade, white, time,
  // where (what the camera's place is measured in), flat (a distance to use for
  // all, when the depth buffer is of no use), sun { x, y, k } for beams
  finish(cam, o, to) {
    const r = this.r, q = this.q, was = r.autoClear, D = this.main.depthTexture || null; r.autoClear = false; const F = this.final.uniforms, t = Math.tan(cam.fov * Math.PI / 360), set = (m) => { const u = m.uniforms; if (u.tD) u.tD.value = D; if (u.nf) u.nf.value.set(cam.near, cam.far); return u; }, near = D && o.flat === undefined;
    this.VP.makePerspective(-t * cam.aspect * cam.near, t * cam.aspect * cam.near, t * cam.near, -t * cam.near, cam.near, cam.far).multiply(cam.matrixWorldInverse); let src = this.main;
    const shade = near && this.aoT && !o.noAO; if (shade) { const [A, B] = this.aoT, u = set(this.ao), b = set(this.blur); u.t.value = this.main.texture; u.px.value.set(1 / this.w, 1 / this.h); u.pr.value.set(t * cam.aspect, t); u.N.value = Math.max(q.ao, q.gi ? 14 : 0); u.gi.value = q.gi; u.sh.value = q.taa ? this.n || 0 : 0; this.pass(this.ao, A); b.t.value = A.texture; b.dir.value.set(1 / A.width, 0); this.pass(this.blur, B); b.t.value = B.texture; b.dir.value.set(0, 1 / A.height); this.pass(this.blur, A); F.tA.value = A.texture; } F.aoOn.value = shade ? 1 : 0;
    const key = o.where || ''; if (this.prev) { if (near) { const u = set(this.keep); u.t.value = this.main.texture; this.pass(this.keep, this.prev); this.prevVP = this.VP.clone(); this.prevAt = key; } else this.prevAt = null; }
    if (q.taa) { const [A, B] = this.hist, u = set(this.taa), old = this.old === key; u.t.value = src.texture; u.tH.value = A.texture; u.px.value.set(1 / this.w, 1 / this.h); u.on.value = old ? 1 : 0; u.flat_.value = near ? -1 : o.flat ? U.clamp((cam.far + cam.near - 2 * cam.near * cam.far / o.flat) / (cam.far - cam.near) * 0.5 + 0.5, 0, 1) : 1; if (old) this.clip.copy(this.VP).invert().premultiply(this.was); this.pass(this.taa, B); this.hist = [B, A]; src = B; this.was.copy(this.VP); this.old = key; }
    const S = o.sun, beams = near && this.beamT && S && S.k > 0.002; if (beams) { const u = set(this.beam); u.t.value = src.texture; u.at.value.set(S.x, S.y); u.asp.value = this.w / this.h; u.N.value = q.shafts; u.k.value = S.k; this.pass(this.beam, this.beamT); F.tS.value = this.beamT.texture; } F.beams.value = beams ? 1 : 0;
    F.t.value = src.texture; if (q.glow) { let s = src; this.mips.forEach((m, i) => { const u = this.down.uniforms; u.t.value = s.texture; u.px.value.set(1 / s.width, 1 / s.height); u.first.value = i ? 0 : 1; this.pass(this.down, m); s = m; });
      for (let i = this.mips.length - 1; i > 0; i--) { const u = this.up.uniforms; u.t.value = this.mips[i].texture; u.px.value.set(1 / this.mips[i].width, 1 / this.mips[i].height); u.k.value = 0.9; this.pass(this.up, this.mips[i - 1]); } }
    set(this.final); F.tB.value = this.mips[0].texture; F.bl.value = 0.075 * q.glow; F.px.value.set(1 / this.w, 1 / this.h); F.ex.value = (o.exposure || 1) * q.bright; F.vig.value = q.vignette; F.grain.value = q.grain; F.fade.value = o.fade || 0; F.white.value = o.white || 0; F.time.value = (o.time || 0) % 10; this.pass(this.final, this.ldr || to || null);
    if (this.ldr) { const u = this.edge.uniforms; u.t.value = this.ldr.texture; u.px.value.set(1 / this.w, 1 / this.h); u.fx.value = q.fxaa ? 1 : 0; u.sharp.value = q.sharpen / 2; this.pass(this.edge, to || null); } r.autoClear = was;
  }
}
