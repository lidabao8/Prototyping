import { Color, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three';
import { SKY_GLSL, skyUniforms } from './backdrop';

type Finish = 'stone' | 'tiles' | 'plain';

/**
 * Standard lighting, plus coursed masonry drawn from the authored position, and a fade
 * into the sky at depth. Authored position means that patterns do not swim on moving parts.
 */
export function material(finish: Finish, p: MeshStandardMaterialParameters): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ roughness: 0.86, metalness: 0, ...p });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, skyUniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAuthored; varying vec3 vFace; varying float vWorldY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAuthored = position; vFace = normal; vWorldY = (modelMatrix * vec4(position, 1.)).y;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAuthored; varying vec3 vFace; varying float vWorldY;\n${SKY_GLSL}
float hash21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
float seam(float x, float w){ float f = abs(fract(x - .5) - .5), a = fwidth(x) * .8; return 1. - smoothstep(w, w + a + .004, f); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec3 n = abs(vFace); vec3 q = vAuthored;
  float grain = texture2D(uNoise, (n.y > .5 ? q.xz : n.x > n.z ? q.zy : q.xy) * .21).b - .5;
  ${finish === 'stone' ? `
  vec2 b; float lines, k;
  if (n.y > .7) { b = floor(q.xz); lines = max(seam(q.x, .012), seam(q.z, .012)); k = .045; }
  else {
    float u = n.x > n.z ? q.z : q.x, row = floor(q.y * 2.); u = u * .9 + row * .5;
    b = vec2(floor(u), row); lines = max(seam(u, .012), seam(q.y * 2., .022)); k = .07;
  }
  float far = clamp(1.6 - max(fwidth(q.x), max(fwidth(q.y), fwidth(q.z))) * 14., 0., 1.);
  diffuseColor.rgb *= 1. + ((hash21(b) - .5) * k + grain * .07) ;
  diffuseColor.rgb *= 1. - lines * .2 * far;` : finish === 'tiles' ? `
  float rib = fract(q.y * 3.2); diffuseColor.rgb *= .9 + .16 * smoothstep(0., .25, rib) + grain * .16;` : `
  diffuseColor.rgb *= 1. + grain * .08;`}
}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
float sink = smoothstep(uFade.x, uFade.y, vWorldY);
if (sink > 0.) gl_FragColor.rgb = mix(gl_FragColor.rgb, backdrop(gl_FragCoord.xy), sink);`);
  };
  m.customProgramCacheKey = () => `perspective-${finish}`;
  return m;
}

export interface Kit { stone: MeshStandardMaterial; roof: MeshStandardMaterial; brass: MeshStandardMaterial; dark: MeshStandardMaterial; leaf: MeshStandardMaterial; lamp: MeshStandardMaterial }

export function makeKit(): Kit {
  return {
    stone: material('stone', { color: '#f6f3ee' }),
    roof: material('tiles', { color: '#1f55b5', roughness: 0.42 }),
    brass: material('plain', { color: '#efb73e', roughness: 0.35, metalness: 0.12 }),
    dark: material('plain', { color: '#5d6a8c', roughness: 1 }),
    leaf: material('plain', { color: '#3c6e5a', roughness: 1 }),
    lamp: material('plain', { color: '#fff0c8', emissive: new Color('#ffc766'), emissiveIntensity: 1.6 }),
  };
}
