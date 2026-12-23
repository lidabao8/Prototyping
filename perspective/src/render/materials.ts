import { Color, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three';
import { skyUniforms } from './backdrop';

type Finish = 'stone' | 'tiles' | 'plain';

/**
 * Standard lighting, plus coursed masonry drawn from the authored position, and a fade
 * into the sky at depth. Authored position means that patterns do not swim on moving parts.
 */
export function material(finish: Finish, p: MeshStandardMaterialParameters): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ roughness: 0.82, metalness: 0, ...p });
  m.onBeforeCompile = s => {
    for (const k of ['uRes', 'uTime', 'uNoise', 'uVolume', 'uFade', 'uSky'] as const) s.uniforms[k] = skyUniforms[k];
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAuthored, vFace, vPlace, vAcross, vAlong;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vAuthored = position; vFace = normal; vPlace = (modelMatrix * vec4(position, 1.)).xyz;
vAcross = normalMatrix * (abs(normal.x) > abs(normal.z) && abs(normal.y) < .7 ? vec3(0., 0., 1.) : vec3(1., 0., 0.));
vAlong = normalMatrix * (abs(normal.y) > .7 ? vec3(0., 0., 1.) : vec3(0., 1., 0.));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
precision highp sampler3D;
varying vec3 vAuthored, vFace, vPlace, vAcross, vAlong;
uniform vec2 uRes, uFade; uniform float uTime; uniform sampler2D uNoise, uSky; uniform sampler3D uVolume;
vec2 relief = vec2(0.); float polish = 0.;
float hash21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
float seam(float x, float w){ float f = abs(fract(x - .5) - .5), a = fwidth(x) * .8; return 1. - smoothstep(w, w + a + .004, f); }
// Slope of a rounded block edge: -1 at one side, 1 at the other, 0 over the middle.
float round1(float x, float w){ float f = fract(x) - .5, e = abs(f), a = min(w, fwidth(x) * 2.); return sign(f) * smoothstep(.5 - w - a, .5 - w * .5 - a, e) * (1. - smoothstep(.5 - a, .5, e)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec3 n = abs(vFace); vec3 q = vAuthored;
  vec2 flat2 = n.y > .5 ? q.xz : n.x > n.z ? q.zy : q.xy;
  vec4 g1 = texture2D(uNoise, flat2 * .21), g2 = texture2D(uNoise, flat2 * .035 + .3);
  float grain = g1.b - .5;
  ${finish === 'stone' ? `
  vec2 b; float lines, k;
  float far = clamp(1.6 - max(fwidth(q.x), max(fwidth(q.y), fwidth(q.z))) * 14., 0., 1.);
  if (n.y > .7) { b = floor(q.xz); lines = max(seam(q.x, .012), seam(q.z, .012)); k = .07; relief = vec2(round1(q.x, .05), round1(q.z, .05)) * .3; }
  else {
    float u = n.x > n.z ? q.z : q.x, row = floor(q.y * 2.); u = u * .9 + row * .5;
    b = vec2(floor(u), row); lines = max(seam(u, .012), seam(q.y * 2., .022)); k = .1; relief = vec2(round1(u, .05), round1(q.y * 2., .1)) * .42;
  }
  // Each block is set by hand: a slightly different tone and tilt.
  relief += (vec2(hash21(b + 3.1), hash21(b + 7.7)) - .5) * .05 + (g1.gb - .5) * .14; relief *= far;
  float h = hash21(b);
  diffuseColor.rgb *= 1. + (h - .5) * k + grain * .09 + (g2.r - .5) * .1;
  diffuseColor.rgb *= mix(vec3(1.), h > .5 ? vec3(1.02, 1., .965) : vec3(.975, .99, 1.02), .8);
  diffuseColor.rgb *= 1. - lines * .28 * far;
  // Rain has washed the walls in streaks.
  if (n.y < .3) { float streak = texture2D(uNoise, vec2((n.x > n.z ? q.z : q.x) * .33, q.y * .012)).g; diffuseColor.rgb *= 1. - .13 * smoothstep(.55, .85, streak); }
  polish = n.y > .7 ? -.16 + g2.g * .14 : 0.;` : finish === 'tiles' ? `
  float rib = fract(q.y * 3.2); diffuseColor.rgb *= .88 + .18 * smoothstep(0., .25, rib) + grain * .2; polish = (g1.g - .5) * .2;` : `
  diffuseColor.rgb *= 1. + grain * .08; polish = (g1.g - .5) * .16;`}
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + polish, .08, 1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + normalize(vAcross) * relief.x + normalize(vAlong) * relief.y);')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
{
  // Cloud climbs the towers unevenly, and hides them completely lower down.
  vec3 w = vPlace * .075 + vec3(uTime * .006, -uTime * .003, uTime * .004);
  float wisp = texture(uVolume, w).r * .7 + texture(uVolume, w * 3.1).r * .3;
  float sink = smoothstep(uFade.x, uFade.y, vPlace.y - (wisp - .45) * 9. * smoothstep(uFade.x + 1., uFade.x - 3., vPlace.y));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(uSky, gl_FragCoord.xy / uRes).rgb, sink);
}`);
  };
  m.customProgramCacheKey = () => `perspective-${finish}`;
  return m;
}

export interface Kit { stone: MeshStandardMaterial; roof: MeshStandardMaterial; brass: MeshStandardMaterial; dark: MeshStandardMaterial; leaf: MeshStandardMaterial; lamp: MeshStandardMaterial; ice: MeshStandardMaterial; clay: MeshStandardMaterial; glass: MeshStandardMaterial; coral: MeshStandardMaterial; teal: MeshStandardMaterial }

/** Each glass building fades by itself, so each has its own. */
export const glass = () => material('plain', { color: '#8fd0ff', roughness: 0.1, metalness: 0.1, emissive: new Color('#4aa8ff'), emissiveIntensity: 0.35, transparent: true });

/** Cloud that has set for a moment. */
export const cloud = () => material('plain', { color: '#ffffff', roughness: 0.95, emissive: new Color('#dfe6ff'), emissiveIntensity: 0.3, transparent: true });
/** Folded paper. It shakes when the marble is on it. */
export const paper = () => material('plain', { color: '#fff4d8', roughness: 0.95, emissive: new Color('#ffdf9a'), emissiveIntensity: 0.16, transparent: true });
/** Light that is solid for a while. */
export const beam = () => material('plain', { color: '#c9a4ff', roughness: 0.2, emissive: new Color('#8a4dff'), emissiveIntensity: 0.5, transparent: true });
/** The two colours that the switches exchange. */
export const crystal = (tint: 0 | 1) => material('plain', { color: tint ? '#ff7d63' : '#35c9b4', roughness: 0.14, metalness: 0.05, emissive: new Color(tint ? '#ff4a2e' : '#0fa893'), emissiveIntensity: 0.3, transparent: true });

export function makeKit(): Kit {
  return {
    stone: material('stone', { color: '#f6f3ee' }),
    roof: material('tiles', { color: '#1f55b5', roughness: 0.3 }),
    brass: material('plain', { color: '#efb73e', roughness: 0.24, metalness: 0.75 }),
    dark: material('plain', { color: '#5d6a8c', roughness: 1 }),
    leaf: material('plain', { color: '#3c6e5a', roughness: 1 }),
    lamp: material('plain', { color: '#fff0c8', emissive: new Color('#ffc766'), emissiveIntensity: 3 }),
    ice: material('plain', { color: '#a9dcf2', roughness: 0.12, metalness: 0.1, emissive: new Color('#2f8fc4'), emissiveIntensity: 0.12 }),
    clay: material('stone', { color: '#d9906a' }),
    glass: glass(),
    coral: material('plain', { color: '#ff7d63', roughness: 0.2, emissive: new Color('#ff4a2e'), emissiveIntensity: 0.45 }),
    teal: material('plain', { color: '#35c9b4', roughness: 0.2, emissive: new Color('#0fa893'), emissiveIntensity: 0.45 }),
  };
}
