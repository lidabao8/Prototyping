import { Color, FrontSide, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import { RADIUS } from '../logic/world';

/** A glass marble with coral and cream ribbons in it. */
export class Marble {
  readonly body = new Group();
  /** Unseen copy at the true place of the marble, to cast an honest shadow. */
  readonly caster: Mesh;
  readonly ball: Mesh;
  private readonly turn = new Quaternion();
  private readonly axis = new Vector3();

  constructor() {
    const glass = new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 });
    glass.onBeforeCompile = s => {
      s.uniforms.uDeep = { value: new Color('#a81f2e') }; s.uniforms.uCoral = { value: new Color('#f0543f') }; s.uniforms.uCream = { value: new Color('#fff0d2') };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBall, vLook;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBall = normalize(position); vLook = inverse(mat3(modelViewMatrix)) * vec3(0., 0., 1.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBall, vLook; uniform vec3 uDeep, uCoral, uCream;
// Ribbons that twist about one axis. Looked at in two layers, the inner one shifted, so that the glass has depth.
float ribbon(vec3 p, float arms, float twist){ float a = atan(p.z, p.x) * arms + p.y * twist + sin(p.y * 5. + p.x * 3.) * .5; float s = sin(a), w = fwidth(s) + .06; return smoothstep(-w, w, s - .15); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 p = normalize(vBall), q = normalize(p - normalize(vLook) * .55);
  vec3 c = mix(uDeep, uCoral, ribbon(q, 2., -5.)); c = mix(c, uCream, ribbon(p, 3., 3.6) * .94); diffuseColor.rgb = c; }`);
    };
    const shape = new SphereGeometry(RADIUS, 48, 32);
    this.ball = new Mesh(shape, glass);
    this.body.add(this.ball);
    this.caster = new Mesh(shape, new MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: FrontSide }));
    this.caster.castShadow = true;
  }

  /** Turn the ball by exactly as much as it has rolled. */
  update(dt: number, shown: Vector3, real: Vector3, v: Vector3, up: Vector3) {
    this.body.position.copy(shown); this.caster.position.copy(real);
    this.axis.crossVectors(up, v);
    const w = this.axis.length() / RADIUS;
    if (w > 1e-4) this.ball.quaternion.premultiply(this.turn.setFromAxisAngle(this.axis.normalize(), w * dt));
  }
}
