import {
  Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RepeatWrapping, RGBAFormat, ShaderMaterial, Vector2, Vector3,
} from 'three';
import type { Hour } from './palette';

/** Tiling value noise in four octaves, one per channel. */
function noiseTexture(size = 256): DataTexture {
  const data = new Uint8Array(size * size * 4);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) {
    const n = 16 << c, g = Array.from({ length: n * n }, rnd);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size * n, v = y / size * n, i = Math.floor(u), j = Math.floor(v);
      const s = (t: number) => t * t * (3 - 2 * t), fu = s(u - i), fv = s(v - j);
      const at = (a: number, b: number) => g[(a % n) + (b % n) * n];
      const m = (at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv;
      data[(y * size + x) * 4 + c] = m * 255;
    }
  }
  const t = new DataTexture(data, size, size, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** Shared by the sky and by the stone, so that towers dissolve into exactly what is behind them. */
export const skyUniforms = {
  uRes: { value: new Vector2(1, 1) }, uYaw: { value: 0 }, uPitch: { value: 0.5 }, uTime: { value: 0 },
  uTop: { value: new Color() }, uHorizon: { value: new Color() }, uLit: { value: new Color() }, uShade: { value: new Color() },
  uSunC: { value: new Color() }, uSun: { value: new Vector3(0, 1, 0) }, uNight: { value: 0 }, uNoise: { value: noiseTexture() },
  uFade: { value: new Vector2(-6, -18) },
};

/** Works in display colour, after tone mapping. */
export const SKY_GLSL = /* glsl */`
uniform vec2 uRes; uniform float uYaw, uPitch, uTime, uNight; uniform vec2 uFade;
uniform vec3 uTop, uHorizon, uLit, uShade, uSunC, uSun; uniform sampler2D uNoise;
float puff(vec2 p){
  vec4 a = texture2D(uNoise, p * .013 + uTime * .0006), b = texture2D(uNoise, p * .047 - uTime * .0009);
  return a.r * .5 + a.g * .24 + b.g * .15 + b.b * .08 + b.a * .04;
}
vec3 backdrop(vec2 frag){
  vec2 uv = (frag / uRes * 2. - 1.) * vec2(min(uRes.x / uRes.y, 2.2), 1.) * .62;
  float p = .1 + uPitch * .42, cp = cos(p), sp = sin(p), cy = cos(uYaw), sy = sin(uYaw);
  vec3 r = normalize(vec3(uv, -1.));
  r = vec3(r.x, r.y * cp + r.z * sp, -r.y * sp + r.z * cp);
  r = vec3(r.x * cy + r.z * sy, r.y, -r.x * sy + r.z * cy);
  float up = max(r.y, 0.);
  vec3 c = mix(uHorizon, uTop, 1. - exp(-up * 4.2));
  vec3 flatSun = normalize(vec3(uSun.x, .16, uSun.z));
  float s = max(dot(r, flatSun), 0.);
  c += uSunC * (pow(s, 2600.) * 1.4 + pow(s, 90.) * .2 + pow(s, 7.) * .12) * (1. - uNight * .45);
  // high thin cloud
  float hi = puff(r.xz / (up + .18) * 9. + 40.);
  c = mix(c, mix(uHorizon, vec3(1.), .35 * (1. - uNight)), smoothstep(.52, .8, hi) * .5 * smoothstep(.0, .12, up));
  if (uNight > .01) {
    vec2 q = vec2(atan(r.x, r.z) * 60., r.y * 70.), id = floor(q); vec2 f = fract(q) - .5;
    float k = fract(sin(dot(id, vec2(12.98, 78.23))) * 43758.5);
    c += uNight * step(.93, k) * smoothstep(.16, .0, length(f - (k - .965) * 6.)) * (.4 + .6 * sin(uTime * 2. + k * 900.) * .5 + .3) * smoothstep(.02, .2, up);
  }
  // the sea of cloud
  float d = -r.y + .012;
  if (d > 0.) {
    vec2 g = r.xz / d * 14.;
    float n = puff(g), l = puff(g + flatSun.xz * 3.5);
    float body = smoothstep(.25, .75, n);
    float light = clamp(.5 + (n - l) * 4.2, 0., 1.);
    vec3 cl = mix(uShade, uLit, body * .62 + light * .38);
    cl = mix(cl, mix(uLit, vec3(1.), .55 - uNight * .4), smoothstep(.55, .95, light) * body * .7);
    cl += uSunC * pow(s, 5.) * .12 * body;
    c = mix(c, cl, smoothstep(0., .2, d));
  }
  return clamp(c, 0., 1.);
}`;

export function makeBackdrop(): Mesh {
  const m = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: skyUniforms, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `${SKY_GLSL}\nvoid main(){ gl_FragColor = vec4(backdrop(gl_FragCoord.xy), 1.); }`,
  }));
  m.frustumCulled = false; m.renderOrder = -1000;
  return m;
}

export function applyHour(h: Hour, sunDir: Vector3) {
  const set = (u: { value: Color }, c: Color) => u.value.copy(c).convertLinearToSRGB();
  set(skyUniforms.uTop, h.top); set(skyUniforms.uHorizon, h.horizon); set(skyUniforms.uLit, h.lit); set(skyUniforms.uShade, h.shade); set(skyUniforms.uSunC, h.sun);
  skyUniforms.uSun.value.copy(sunDir); skyUniforms.uNight.value = h.night;
}
