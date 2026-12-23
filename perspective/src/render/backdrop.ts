import {
  Color, Data3DTexture, DataTexture, GLSL3, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RedFormat, RepeatWrapping,
  RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget, type Texture, type WebGLRenderer,
} from 'three';
import type { Hour } from './palette';

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Tiling value noise in four octaves, one per channel. Used for the grain of the stone. */
function noiseTexture(size = 256): DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let c = 0; c < 4; c++) {
    const n = 16 << c, g = Array.from({ length: n * n }, rnd);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size * n, v = y / size * n, i = Math.floor(u), j = Math.floor(v), fu = smooth(u - i), fv = smooth(v - j);
      const at = (a: number, b: number) => g[(a % n) + (b % n) * n];
      data[(y * size + x) * 4 + c] = ((at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv) * 255;
    }
  }
  const t = new DataTexture(data, size, size, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** Tiling billow noise in a volume: rounded cells at three scales, as in cumulus. */
function cloudTexture(size = 64): Data3DTexture {
  const field = new Float32Array(size ** 3);
  for (const [cells, weight] of [[5, 0.58], [10, 0.28], [20, 0.14]]) {
    const pts = Array.from({ length: cells ** 3 * 3 }, rnd), k = size / cells;
    for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / k, v = y / k, w = z / k, i = Math.floor(u), j = Math.floor(v), l = Math.floor(w);
      let d = 9;
      for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const q = (((i + a + cells) % cells) + ((j + b + cells) % cells) * cells + ((l + c + cells) % cells) * cells * cells) * 3;
        const dx = i + a + pts[q] - u, dy = j + b + pts[q + 1] - v, dz = l + c + pts[q + 2] - w;
        d = Math.min(d, dx * dx + dy * dy + dz * dz);
      }
      field[x + y * size + z * size * size] += weight * (1 - Math.min(1, Math.sqrt(d)));
    }
  }
  const t = new Data3DTexture(Uint8Array.from(field, v => Math.min(255, v * 300)), size, size, size);
  t.format = RedFormat; t.wrapS = t.wrapT = t.wrapR = RepeatWrapping; t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

/** Shared by the sky and by the stone, so that towers dissolve into exactly what is behind them. */
export const skyUniforms = {
  uRes: { value: new Vector2(1, 1) }, uYaw: { value: 0 }, uPitch: { value: 0.5 }, uTime: { value: 0 },
  uTop: { value: new Color() }, uHorizon: { value: new Color() }, uLit: { value: new Color() }, uShade: { value: new Color() },
  uSunC: { value: new Color() }, uSun: { value: new Vector3(0, 1, 0) }, uNight: { value: 0 },
  uNoise: { value: noiseTexture() }, uVolume: { value: cloudTexture() }, uFade: { value: new Vector2(-6, -18) },
  /** The finished sky, in linear light. Alpha is how clear it is of cloud. */
  uSky: { value: null as Texture | null },
};

const COMMON = /* glsl */`
precision highp float; precision highp sampler3D;
uniform vec2 uRes; uniform float uYaw, uPitch, uTime, uNight; uniform vec3 uTop, uHorizon, uLit, uShade, uSunC, uSun;
vec2 lens(){ return vec2(min(uRes.x / uRes.y, 2.2), 1.) * .62; }
/** The world is drawn without perspective, but the sky has it. That gives the sky depth and parallax. */
vec3 rayOf(vec2 uv){
  float p = .07 + uPitch * .42; vec2 q = (uv * 2. - 1.) * lens(); vec3 r = normalize(vec3(q, -1.));
  r = vec3(r.x, r.y * cos(p) + r.z * sin(p), -r.y * sin(p) + r.z * cos(p));
  return vec3(r.x * cos(uYaw) + r.z * sin(uYaw), r.y, -r.x * sin(uYaw) + r.z * cos(uYaw));
}
vec3 lowSun(){ return normalize(vec3(uSun.x, .26, uSun.z)); }`;

const CLOUDS = /* glsl */`${COMMON}
uniform sampler3D uVolume; uniform sampler2D uPast; uniform vec4 uBefore; uniform float uFrame;
in vec2 vUv; out vec4 outColor;
const float FLOOR = -3.6, CEIL = .75;
float density(vec3 p, bool fine){
  float h = (p.y - FLOOR) / (CEIL - FLOOR);
  if (h < 0. || h > 1.) return 0.;
  vec3 q = p + vec3(uTime * .035, 0., uTime * .02);
  float weather = texture(uVolume, vec3(q.xz * .017, .37)).r;
  float crown = .3 + .85 * smoothstep(.42, .72, weather);           // height of the local cloud tops
  float body = texture(uVolume, q * vec3(.085, .1, .085)).r;
  float d = body - mix(.2, .78, smoothstep(0., crown, h)) - step(crown, h);
  if (fine && d > -.1) d -= (1. - texture(uVolume, q * .36 + vec3(0., uTime * .006, 0.)).r) * .2;
  return clamp(d * 3.2, 0., 1.) * smoothstep(1.4, 3.4, length(p));
}
float phase(float c, float g){ float k = 1. + g * g - 2. * g * c; return (1. - g * g) / (k * sqrt(k)); }
void main(){
  vec3 r = rayOf(vUv), sun = lowSun();
  float mu = dot(r, sun), up = max(r.y, 0.);
  vec3 sky = mix(uHorizon, uTop, 1. - exp(-up * 3.6));
  sky += uSunC * (pow(max(mu, 0.), 24.) * .35 + pow(max(mu, 0.), 5.) * .14) * (1. - uNight * .6);
  float far = r.y < -.02 ? min(70., FLOOR / r.y) : r.y > .01 ? min(70., CEIL / r.y) : 70.;
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))) + uFrame * .61803399);
  const int N = 40; float T = 1., seen = 0.; vec3 glow = vec3(0.);
  float ph = mix(phase(mu, .55), phase(mu, -.2), .45) * .55 + .35;
  float past = 1.3;
  for (int i = 0; i < N; i++) {
    float a = (float(i) + n) / float(N), t = 1.3 + (far - 1.3) * a * a, dt = t - past; past = t;
    vec3 p = r * t; float d = density(p, t < 34.);
    if (d < .004) continue;
    float shade = 0.;
    for (int k = 1; k < 5; k++) shade += density(p + sun * (.16 * float(k * k)), false) * float(2 * k - 1) * .16;
    float lit = exp(-shade * 3.2) * .8 + exp(-shade * .7) * .2, h = clamp((p.y - FLOOR) / 3.4, 0., 1.);
    vec3 c = mix(uShade * .82, uLit, h * .55 + lit * .45) * (.5 + .34 * h) + uSunC * lit * lit * ph * .95 * (1. - exp(-d * 5.));
    float haze = 1. - exp(-max(t - 5., 0.) * .034);
    c = mix(c, sky, haze);
    float a2 = 1. - exp(-d * dt * 2.6);
    glow += T * a2 * c; T *= 1. - a2; seen += a2;
    if (T < .01) break;
  }
  vec3 below = r.y < 0. ? mix(uShade * .9, uHorizon, exp(r.y * 5.)) : sky;
  vec3 c = glow + T * below;
  // Reuse the last frames. The sky's viewpoint only turns, so the old position of a ray is exact.
  float p0 = .07 + uBefore.y * .42; vec3 b = r;
  b = vec3(b.x * cos(uBefore.x) - b.z * sin(uBefore.x), b.y, b.x * sin(uBefore.x) + b.z * cos(uBefore.x));
  b = vec3(b.x, b.y * cos(p0) - b.z * sin(p0), b.y * sin(p0) + b.z * cos(p0));
  vec2 old = b.xy / -b.z / lens() * .5 + .5;
  float keep = uBefore.z * step(b.z, 0.) * step(0., old.x) * step(old.x, 1.) * step(0., old.y) * step(old.y, 1.);
  outColor = mix(vec4(c, r.y < 0. ? 0. : T), texture(uPast, old), keep * .94);
}`;

const FINISH = /* glsl */`${COMMON}
uniform sampler2D uClouds; uniform vec2 uStep; in vec2 vUv; out vec4 outColor;
void main(){
  vec4 c = texture(uClouds, vUv) * .4;
  for (int i = 0; i < 4; i++) c += texture(uClouds, vUv + uStep * (i < 2 ? vec2(float(i * 2 - 1), .4 * float(1 - i * 2)) : vec2(.4 * float(i * 2 - 5), float(i * 2 - 5)))) * .15;
  vec3 r = rayOf(vUv); float mu = dot(r, lowSun());
  c.rgb += uSunC * smoothstep(.99955, .9998, mu) * c.a * mix(5., 1.6, uNight);
  if (uNight > .01 && r.y > 0.) {
    vec2 q = vec2(atan(r.x, r.z) * 60., r.y * 70.), id = floor(q); float k = fract(sin(dot(id, vec2(12.98, 78.23))) * 43758.5);
    vec2 f = fract(q) - .5 - (vec2(fract(k * 91.), fract(k * 173.)) - .5) * .6;
    c.rgb += uNight * c.a * step(.86, k) * smoothstep(.13, .0, length(f)) * (.5 + .3 * sin(uTime * .8 + k * 900.)) * smoothstep(.02, .2, r.y);
  }
  outColor = c;
}`;

const VERT = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** Runs one fragment shader over a whole render target. */
export class Pass {
  private readonly scene = new Scene();
  private static readonly camera = new OrthographicCamera();
  readonly material: ShaderMaterial;
  constructor(fragmentShader: string, uniforms: ShaderMaterial['uniforms'], toneMapped = false) {
    this.material = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped });
    const m = new Mesh(new PlaneGeometry(2, 2), this.material); m.frustumCulled = false; this.scene.add(m);
  }
  run(r: WebGLRenderer, to: WebGLRenderTarget | null) { r.setRenderTarget(to); r.render(this.scene, Pass.camera); }
}

const target = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false });

/** Clouds with real depth: a ray march through a noise volume, lit by the sun of the hour. */
export class Sky {
  private now = target(); private past = target(); private readonly out = target();
  private frame = 0; private fresh = true;
  private readonly before = new Vector4();
  private readonly clouds = new Pass(CLOUDS, { ...skyUniforms, uPast: { value: null }, uBefore: { value: this.before }, uFrame: { value: 0 } });
  private readonly finish = new Pass(FINISH, { ...skyUniforms, uClouds: { value: null }, uStep: { value: new Vector2() } });
  constructor() { skyUniforms.uSky.value = this.out.texture; delete this.clouds.material.uniforms.uSky; delete this.finish.material.uniforms.uSky; }

  resize(w: number, h: number, quality = 1) {
    // The march is soft, so about 760 samples across is plenty on any screen.
    const k = Math.min(0.5, 760 * quality / Math.max(w, h)), a = Math.max(2, Math.round(w * k)), b = Math.max(2, Math.round(h * k));
    this.now.setSize(a, b); this.past.setSize(a, b); this.out.setSize(w, h);
    (this.finish.material.uniforms.uStep.value as Vector2).set(0.9 / a, 0.9 / b);
    this.reset();
  }
  reset() { this.fresh = true; }
  render(r: WebGLRenderer) {
    const rounds = this.fresh ? 5 : 1;
    for (let i = 0; i < rounds; i++) {
      this.before.z = this.fresh && i === 0 ? 0 : this.fresh ? 0.8 : 1;
      if (this.fresh) { this.before.x = skyUniforms.uYaw.value; this.before.y = skyUniforms.uPitch.value; }
      const u = this.clouds.material.uniforms;
      u.uPast.value = this.past.texture; u.uFrame.value = this.frame = (this.frame + 1) % 64;
      this.clouds.run(r, this.now);
      this.before.x = skyUniforms.uYaw.value; this.before.y = skyUniforms.uPitch.value;
      [this.now, this.past] = [this.past, this.now];
    }
    this.fresh = false;
    this.finish.material.uniforms.uClouds.value = this.past.texture;
    this.finish.run(r, this.out);
  }
}

/** The sky as an object in the scene, behind everything. */
export function makeBackdrop(): Mesh {
  const m = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { uSky: skyUniforms.uSky }, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform sampler2D uSky; void main(){ gl_FragColor = vec4(texture2D(uSky, vUv).rgb, 1.); }',
  }));
  m.frustumCulled = false; m.renderOrder = -1000;
  return m;
}

export function applyHour(h: Hour, sunDir: Vector3) {
  skyUniforms.uTop.value.copy(h.top); skyUniforms.uHorizon.value.copy(h.horizon); skyUniforms.uLit.value.copy(h.lit); skyUniforms.uShade.value.copy(h.shade);
  skyUniforms.uSunC.value.copy(h.sun); skyUniforms.uSun.value.copy(sunDir); skyUniforms.uNight.value = h.night;
}
