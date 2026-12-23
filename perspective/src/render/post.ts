import { DepthTexture, HalfFloatType, UnsignedIntType, Vector2, Vector3, WebGLRenderTarget, type OrthographicCamera, type Scene, type WebGLRenderer } from 'three';
import { Pass, skyUniforms } from './backdrop';

const HEAD = 'precision highp float; in vec2 vUv; out vec4 outColor;';

/** Contact shade from the depth of the picture. The pattern is fixed on the screen, so it never shimmers. */
const SHADE = `${HEAD}
uniform highp sampler2D uDepth; uniform vec2 uSize, uTexel; uniform float uRange;
vec3 at(vec2 uv){ return vec3((uv - .5) * uSize, -texture(uDepth, uv).r * uRange); }
void main(){
  float d = texture(uDepth, vUv).r; if (d > .9999) { outColor = vec4(1.); return; }
  vec3 p = at(vUv), l = p - at(vUv - vec2(uTexel.x, 0.)), r = at(vUv + vec2(uTexel.x, 0.)) - p, b = p - at(vUv - vec2(0., uTexel.y)), t = at(vUv + vec2(0., uTexel.y)) - p;
  vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
  vec2 c = mod(floor(gl_FragCoord.xy), 4.); float turn = (c.x * 4. + mod(c.y * 5. + c.x * 2., 16.)) / 16. * 6.2832, dark = 0.;
  const int N = 14;
  for (int i = 0; i < N; i++) {
    float k = (float(i) + .5) / float(N), a = turn + float(i) * 2.39996, R = 1.15 * k * k + .04;
    vec3 v = at(vUv + vec2(cos(a), sin(a)) * R / uSize) - p; float m = length(v);
    dark += max(0., dot(n, v) / m - .08) * smoothstep(1.5, .3, m) * 1.25;
  }
  outColor = vec4(clamp(1. - dark / float(N) * 1.9, 0., 1.));
}`;

const DOWN = `${HEAD} uniform sampler2D uMap; uniform vec2 uTexel; uniform float uFirst;
void main(){ vec3 c = vec3(0.); float w = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 s = texture(uMap, vUv + vec2(x, y) * uTexel * 1.33).rgb; float k = (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.);
    if (uFirst > .5) { float l = max(s.r, max(s.g, s.b)); s *= smoothstep(1.05, 2.4, l); k /= 1. + l; } c += s * k; w += k; }
  outColor = vec4(min(c / w, vec3(12.)), 1.); }`;
const UP = `${HEAD} uniform sampler2D uMap, uBase; uniform vec2 uTexel;
void main(){ vec3 c = vec3(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += texture(uMap, vUv + vec2(x, y) * uTexel).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.);
  outColor = vec4(c / 16. * .85 + texture(uBase, vUv).rgb, 1.); }`;

const FINAL = `${HEAD}
uniform sampler2D uColor, uShade, uGlow, uSky; uniform highp sampler2D uDepth; uniform vec2 uHalf, uSunAt, uSize; uniform float uRange, uShaft, uNight; uniform vec2 uFade; uniform vec3 uSunC, uMid, uUp, uC;
void main(){
  vec3 c = texture(uColor, vUv).rgb; float d = texture(uDepth, vUv).r;
  if (d < .9999) {
    // Blur the shade over its 4x4 pattern, but not over edges.
    float a = 0., w = 0.;
    for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 u = vUv + (vec2(x, y) - 1.5) * uHalf; float k = step(abs(texture(uDepth, u).r - d) * uRange, .5) + .001; a += texture(uShade, u).r * k; w += k; }
    vec2 q = (vUv - .5) * uSize; float y = uMid.y + uUp.y * q.y + uC.y * (120. - 1. - d * uRange);
    float sunk = smoothstep(uFade.x + 1., mix(uFade.x, uFade.y, .6), y);
    c *= mix(vec3(1.), mix(vec3(.2, .22, .32), vec3(1.), a / w), 1. - sunk);
  }
  vec3 glow = texture(uGlow, vUv).rgb;
  c += glow * .11;
  if (uShaft > .001) { vec3 s = vec3(0.); vec2 dir = (uSunAt - vUv) / 20.; for (int i = 1; i <= 20; i++) s += texture(uGlow, clamp(vUv + dir * float(i), 0., 1.)).rgb * (1. - float(i) / 24.); c += s * .006 * uShaft * uSunC; }
  // Grade: a little more contrast and colour, cooler in the dark and warmer in the light.
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, 1.1); c = mix(c * vec3(.95, .985, 1.05), c * vec3(1.015, 1.003, .985), smoothstep(.05, .7, l));
  c = max(c, 0.); c *= 1. - .22 * smoothstep(.35, .95, length((vUv - .5) * vec2(1.15, 1.)));
  outColor = vec4(c, 1.);
  #define gl_FragColor outColor
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  outColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
}`;

const plain = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false });

/** Everything between the drawn scene and the screen. */
export class Post {
  private readonly main: WebGLRenderTarget;
  private readonly half = new WebGLRenderTarget(4, 4, { depthBuffer: false });
  private readonly small = Array.from({ length: 6 }, plain);
  private readonly wide = Array.from({ length: 5 }, plain);
  private readonly shade = new Pass(SHADE, { uDepth: { value: null }, uSize: { value: new Vector2() }, uTexel: { value: new Vector2() }, uRange: { value: 1 } });
  private readonly down = new Pass(DOWN, { uMap: { value: null }, uTexel: { value: new Vector2() }, uFirst: { value: 1 } });
  private readonly up = new Pass(UP, { uMap: { value: null }, uBase: { value: null }, uTexel: { value: new Vector2() } });
  private readonly final: Pass;

  constructor() {
    this.main = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4, depthTexture: new DepthTexture(4, 4, UnsignedIntType) });
    this.final = new Pass(FINAL, {
      uColor: { value: this.main.texture }, uDepth: { value: this.main.depthTexture }, uShade: { value: this.half.texture }, uGlow: { value: this.wide[0].texture }, uSky: skyUniforms.uSky,
      uHalf: { value: new Vector2() }, uSunAt: { value: new Vector2() }, uSize: this.shade.material.uniforms.uSize, uRange: this.shade.material.uniforms.uRange, uShaft: { value: 0 },
      uNight: skyUniforms.uNight, uFade: skyUniforms.uFade, uSunC: skyUniforms.uSunC, uMid: { value: new Vector3() }, uUp: { value: new Vector3() }, uC: { value: new Vector3() },
    }, true);
    this.shade.material.uniforms.uDepth.value = this.main.depthTexture;
  }
  resize(w: number, h: number) {
    this.main.setSize(w, h);
    const a = Math.ceil(w / 2), b = Math.ceil(h / 2);
    this.half.setSize(a, b); this.final.material.uniforms.uHalf.value.set(1 / a, 1 / b);
    this.shade.material.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.small.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
    this.wide.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }
  render(r: WebGLRenderer, scene: Scene, cam: OrthographicCamera, middle: Vector3) {
    r.setRenderTarget(this.main); r.clear(); r.render(scene, cam);
    const s = this.shade.material.uniforms, f = this.final.material.uniforms;
    s.uSize.value.set(cam.right - cam.left, cam.top - cam.bottom); s.uRange.value = cam.far - cam.near;
    this.shade.run(r, this.half);
    const d = this.down.material.uniforms, u = this.up.material.uniforms;
    let from = this.main;
    this.small.forEach((t, i) => { d.uMap.value = from.texture; d.uTexel.value.set(1 / from.width, 1 / from.height); d.uFirst.value = i ? 0 : 1; this.down.run(r, t); from = t; });
    for (let i = 4; i >= 0; i--) { const src = i === 4 ? this.small[5] : this.wide[i + 1]; u.uMap.value = src.texture; u.uBase.value = this.small[i].texture; u.uTexel.value.set(1 / src.width, 1 / src.height); this.up.run(r, this.wide[i]); }
    // Where the sun is in the sky's own lens.
    const yaw = skyUniforms.uYaw.value, p = 0.07 + skyUniforms.uPitch.value * 0.42, sun = skyUniforms.uSun.value;
    const v = new Vector3(sun.x, 0.26, sun.z).normalize(), x = v.x * Math.cos(yaw) - v.z * Math.sin(yaw), z = v.x * Math.sin(yaw) + v.z * Math.cos(yaw);
    const y = v.y * Math.cos(p) - z * Math.sin(p), k = v.y * Math.sin(p) + z * Math.cos(p);
    const ax = Math.min(skyUniforms.uRes.value.x / skyUniforms.uRes.value.y, 2.2) * 0.62;
    if (k < -0.1) f.uSunAt.value.set(x / -k / ax * 0.5 + 0.5, y / -k / 0.62 * 0.5 + 0.5);
    const off = Math.max(Math.abs(f.uSunAt.value.x - 0.5), Math.abs(f.uSunAt.value.y - 0.5));
    f.uShaft.value = k < -0.1 ? Math.max(0, Math.min(1, (0.85 - off) / 0.4)) : 0;
    f.uMid.value.copy(middle); f.uUp.value.setFromMatrixColumn(cam.matrixWorld, 1); f.uC.value.setFromMatrixColumn(cam.matrixWorld, 2);
    this.final.run(r, null);
  }
}
