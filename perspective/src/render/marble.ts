import { Color, FrontSide, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import { RADIUS } from '../logic/world';

/** `kind`: 0 ribbons, 1 bands, 2 squares, 3 stars, 4 cracks, 5 one tone. */
export interface Skin { name: string; stars: number; kind: number; colors: [string, string, string]; rough: number; metal: number; glow?: number }
/** Marbles to choose from, and the number of stars that opens each of them. */
export const SKINS: Skin[] = [
  { name: 'Coral', stars: 0, kind: 0, colors: ['#a81f2e', '#f0543f', '#fff0d2'], rough: 0.16, metal: 0 },
  { name: 'Lapis', stars: 8, kind: 0, colors: ['#0d2f86', '#2b77e0', '#f3e2a9'], rough: 0.14, metal: 0 },
  { name: 'Planet', stars: 18, kind: 1, colors: ['#b9603a', '#efb27a', '#fbe8cf'], rough: 0.55, metal: 0 },
  { name: 'Brass', stars: 30, kind: 5, colors: ['#e9ae34', '#f7d27a', '#fff2c4'], rough: 0.2, metal: 0.9 },
  { name: 'Mint', stars: 42, kind: 0, colors: ['#0c5b50', '#34c9a8', '#f4fff6'], rough: 0.12, metal: 0 },
  { name: 'Chessboard', stars: 55, kind: 2, colors: ['#15192b', '#15192b', '#f6f2e6'], rough: 0.2, metal: 0 },
  { name: 'Night sky', stars: 70, kind: 3, colors: ['#0a0f3c', '#3a2c8c', '#fff6cf'], rough: 0.1, metal: 0, glow: 0.8 },
  { name: 'Pearl', stars: 85, kind: 1, colors: ['#e8d9ea', '#d8ecf2', '#ffffff'], rough: 0.22, metal: 0.25 },
  { name: 'Ember', stars: 105, kind: 4, colors: ['#1c1416', '#3a2020', '#ff7a1f'], rough: 0.7, metal: 0, glow: 2.4 },
  { name: 'Full moon', stars: 135, kind: 4, colors: ['#dfe6ff', '#b9c6f2', '#ffffff'], rough: 0.6, metal: 0, glow: 0.9 },
];

/** A glass marble with a pattern in it. */
export class Marble {
  readonly body = new Group();
  /** Unseen copy at the true place of the marble, to cast an honest shadow. */
  readonly caster: Mesh;
  readonly ball: Mesh;
  private readonly turn = new Quaternion();
  private readonly axis = new Vector3();
  private readonly glass = new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 });
  private readonly look = { uDeep: { value: new Color('#a81f2e') }, uCoral: { value: new Color('#f0543f') }, uCream: { value: new Color('#fff0d2') }, uKind: { value: 0 }, uGlow: { value: 0 } };

  constructor() {
    const glass = this.glass;
    glass.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.look);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBall, vLook;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBall = normalize(position); vLook = inverse(mat3(modelViewMatrix)) * vec3(0., 0., 1.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBall, vLook; uniform vec3 uDeep, uCoral, uCream; uniform float uGlow; uniform int uKind; float shine = 0.;
// Ribbons that twist about one axis. Looked at in two layers, the inner one shifted, so that the glass has depth.
float ribbon(vec3 p, float arms, float twist){ float a = atan(p.z, p.x) * arms + p.y * twist + sin(p.y * 5. + p.x * 3.) * .5; float s = sin(a), w = fwidth(s) + .06; return smoothstep(-w, w, s - .15); }
vec3 spot3(vec3 p){ return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5453); }
// Distance to the nearest point, and to the edge between two of them.
vec2 cells(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 g = vec3(x, y, z); float d = length(g + spot3(i + g) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(a, b - a); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 p = normalize(vBall), q = normalize(p - normalize(vLook) * .55), c;
  if (uKind == 0) { c = mix(uDeep, uCoral, ribbon(q, 2., -5.)); c = mix(c, uCream, ribbon(p, 3., 3.6) * .94); }
  else if (uKind == 1) { float h = p.y * 5. + sin(p.x * 4. + p.y * 6.) * .28 + sin(p.z * 7.) * .12; c = mix(uDeep, uCoral, smoothstep(.2, .8, fract(h))); c = mix(c, uCream, smoothstep(.72, .8, fract(h * .5)) ); }
  else if (uKind == 2) { vec2 g = vec2(atan(p.z, p.x) * 1.2732, asin(clamp(p.y, -1., 1.)) * 2.5465); vec2 s = sin(g * 3.14159), w = fwidth(g) * 3.; float k = s.x * s.y; c = mix(uDeep, uCream, smoothstep(-w.y * .5, w.y * .5, k)); }
  else if (uKind == 3) { c = mix(uDeep, uCoral, smoothstep(-.4, .9, sin(q.x * 3. + q.y * 4.) * .6 + q.z * .5)); vec2 a = cells(q * 4.2), b = cells(p * 6.5 + 9.); shine = smoothstep(.16, .05, a.x) + .8 * smoothstep(.12, .03, b.x); c = mix(c, uCream, clamp(shine, 0., 1.)); }
  else if (uKind == 4) { vec2 a = cells(p * 2.6); shine = smoothstep(.09, .01, a.y); c = mix(mix(uDeep, uCoral, smoothstep(.2, .7, a.x)), uCream, shine); }
  else { c = mix(uDeep, uCoral, .5 + .5 * p.y); c = mix(c, uCream, smoothstep(.06, .03, abs(p.y)) * .7); }
  diffuseColor.rgb = c; }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uCream * shine * uGlow;');
    };
    const shape = new SphereGeometry(RADIUS, 48, 32);
    this.ball = new Mesh(shape, glass);
    this.body.add(this.ball);
    this.caster = new Mesh(shape, new MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: FrontSide }));
    this.caster.castShadow = true;
  }
  wear(n: number) {
    const s = SKINS[n] ?? SKINS[0], u = this.look;
    u.uDeep.value.set(s.colors[0]); u.uCoral.value.set(s.colors[1]); u.uCream.value.set(s.colors[2]); u.uKind.value = s.kind; u.uGlow.value = s.glow ?? 0;
    this.glass.roughness = s.rough; this.glass.metalness = s.metal;
  }

  /** Turn the ball by exactly as much as it has rolled. */
  update(dt: number, shown: Vector3, real: Vector3, v: Vector3, up: Vector3) {
    this.body.position.copy(shown); this.caster.position.copy(real);
    this.axis.crossVectors(up, v);
    const w = this.axis.length() / RADIUS;
    if (w > 1e-4) this.ball.quaternion.premultiply(this.turn.setFromAxisAngle(this.axis.normalize(), w * dt));
  }
}
