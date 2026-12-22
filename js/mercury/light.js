'use strict';

// Shadows that works cast on the ground and on each other. One map, drawn from
// the Sun, round the place that is looked at. Materials add MercLight.u to their
// uniforms and MercLight.GLSL to their code, then ask `works(point, normal)`:
// 1 in the light, 0 in the shadow of a work. The planet's own shadow is not in it.

const MercLight = {
  u: { tShade: { value: null }, uShadeM: { value: new THREE.Matrix4() }, uShade: { value: new THREE.Vector4(0, 0, 1, 0) } }, // on, one texel in the scene, softness in texels, size of the map
  GLSL: `uniform highp sampler2D tShade; uniform mat4 uShadeM; uniform vec4 uShade;
    float shadeAt(vec2 c, float z) { vec2 q = c * uShade.w - 0.5, f = fract(q); vec4 d = step(vec4(z), vec4(texelFetch(tShade, ivec2(q), 0).r, texelFetch(tShade, ivec2(q) + ivec2(1, 0), 0).r, texelFetch(tShade, ivec2(q) + ivec2(0, 1), 0).r, texelFetch(tShade, ivec2(q) + ivec2(1, 1), 0).r)); return mix(mix(d.x, d.y, f.x), mix(d.z, d.w, f.x), f.y); }
    float works(vec3 p, vec3 n) {
      if (uShade.x < 0.5) return 1.0;
      vec3 c = (uShadeM * vec4(p + n * uShade.y * 1.6, 1.0)).xyz * 0.5 + 0.5; vec2 e = min(c.xy, 1.0 - c.xy); float edge = smoothstep(0.004, 0.06, min(e.x, e.y));
      if (edge <= 0.0 || c.z >= 1.0) return 1.0;
      float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853, s = 0.0;
      for (int i = 0; i < 6; i++) { float g = a + float(i) * 2.39996; s += shadeAt(c.xy + vec2(cos(g), sin(g)) * sqrt((float(i) + 0.5) / 6.0) * uShade.z / uShade.w, c.z - 0.00006); }
      return mix(1.0, s / 6.0, edge); }`,

  cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 900), scene: new THREE.Scene(), was: [],
  // meshes: solid parts of the works. at: the place looked at. dist: how far away the eye is
  draw(r, meshes, sun, at, dist, size, soft) {
    const u = this.u; if (!size || !meshes.some((m) => m.visible)) { u.uShade.value.x = 0; return; }
    if (this.size !== size) { if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); } this.size = size; this.rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.rt.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); u.tShade.value = this.rt.depthTexture; }
    // sizes in steps and places in whole texels, so that edges do not crawl
    const half = Math.pow(1.3, Math.ceil(Math.log(Math.max(14, Math.min(175, dist * 0.8 + 8))) / Math.log(1.3))), c = this.cam, tx = half * 2 / size, S = new THREE.Vector3(...sun), up = new THREE.Vector3(0, 1, 0), x = up.clone().cross(S).normalize(), y = S.clone().cross(x), a = new THREE.Vector3(...at);
    if (half > 150) a.set(0, 0, 0);
    a.copy(x.clone().multiplyScalar(Math.round(a.dot(x) / tx) * tx)).add(y.clone().multiplyScalar(Math.round(a.dot(y) / tx) * tx));
    c.left = c.bottom = -half; c.right = c.top = half; c.position.copy(a).addScaledVector(S, 450); c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, S)); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    u.uShadeM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); u.uShade.value.set(0, tx, soft || 1.6, size);
    const target = r.getRenderTarget(), auto = r.autoClear; r.autoClear = true; r.setRenderTarget(this.rt);
    // the same corners as in the picture, but no color
    if (this.of !== meshes[0].material) { this.of = meshes[0].material; if (this.dark) this.dark.dispose(); this.dark = new THREE.ShaderMaterial({ uniforms: this.of.uniforms, vertexShader: this.of.vertexShader, fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', colorWrite: false, side: THREE.DoubleSide }); }
    const L = meshes.map((m) => [m, m.parent, m.material]); for (const [m] of L) { this.scene.add(m); m.material = this.dark; } r.render(this.scene, c);
    for (const [m, p, mat] of L) { m.material = mat; p.add(m); } r.setRenderTarget(target); r.autoClear = auto; u.uShade.value.x = 1;
  },
};
