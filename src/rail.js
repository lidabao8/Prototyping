// Railgun along the keel. It charges for a moment, then one slug goes straight along the nose through small rocks, splits a larger one and stops.
import * as T from 'three';
const V = () => new T.Vector3(), a = V(), b = V(), c = V(), n = V(), hv = V(), Z = new T.Vector3(0, 0, 1);
export const REACH = 900, CHARGE = 0.85, COOL = 4.5, COST = 34;
export class Rail {
  constructor(x, on) {
    this.x = x; this.on = on; const mat = (col, k) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 N,E;void main(){vec4 m=modelViewMatrix*vec4(position,1.);N=normalize(mat3(modelViewMatrix)*vec3(normal.xy,0.));E=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec3 N,E;uniform float k;void main(){float e=pow(abs(dot(normalize(N),normalize(E))),${k});gl_FragColor=vec4(vec3(${col})*e*k,1.);}` });
    const g = new T.CylinderGeometry(1, 1, 1, 12, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5); this.core = new T.Mesh(g, mat('9.,11.,14.', '1.')); this.halo = new T.Mesh(g, mat('.35,.9,2.2', '2.5')); this.root = new T.Group(); this.root.add(this.core, this.halo); this.root.traverse(m => (m.frustumCulled = false)); this.root.visible = false; x.scene.add(this.root); this.reset();
  }
  reset() { this.charge = this.cool = this.l = 0; this.root.visible = false; }
  // 0..1 while it charges, −1..0 while it cools down, null when it is ready
  get dial() { return this.charge > 0 ? Math.min(1, this.charge / CHARGE) : this.cool > 0 ? -this.cool / this.full : null; }
  trigger() { if (this.charge > 0 || this.cool > 0) return false; this.charge = 1e-3; this.x.audio.charge(CHARGE); return true; }
  update(dt, live, cool = COOL) {
    const { P, fx } = this.x; this.cool = Math.max(0, this.cool - dt); if (!live) this.charge = 0;
    if (this.charge > 0) { this.charge += dt; if (Math.random() < dt * 70) { b.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(3); a.set(0, 0, -8.3).applyQuaternion(P.q).add(P.p); c.copy(b).multiplyScalar(-9).add(P.v); fx.emit(a.add(b), c, 0.11, 0.07, [2, 4, 9], { stretch: 0.02 }); } if (this.charge >= CHARGE) { this.charge = 0; this.cool = this.full = cool; this.fire(); } }
    if (this.l > 0) { this.l -= dt; this.root.position.addScaledVector(P.v, dt); const k = Math.max(0, this.l / 0.4); this.core.scale.set(0.09 * k, 0.09 * k, this.L); this.halo.scale.set(0.3 + 0.9 * (1 - k), 0.3 + 0.9 * (1 - k), this.L); this.core.material.uniforms.k.value = k; this.halo.material.uniforms.k.value = k * k; if (this.l <= 0) this.root.visible = false; }
  }
  fire() {
    const { P, field, haz } = this.x, d = V().set(0, 0, -1).applyQuaternion(P.q), o = d.clone().multiplyScalar(8).add(P.p); let end = REACH, left = 4; const hit = [];
    for (const k of field.rocks) { if (k.gone) continue; b.copy(k.p).sub(o); const s = b.dot(d), R = k.r * 1.35; if (s < -R || s > REACH || b.lengthSq() - s * s > R * R) continue; for (let i = 0, t = Math.max(0, s - R); i < 60 && t < s + R; i++) { const g = field.surface(k, c.copy(o).addScaledVector(d, t)); if (g < 0.15) { hit.push([t, k]); break; } t += Math.max(0.15, Math.min(g, 40) * 0.7); } }
    for (const z of haz.list) { if (z.gone || z.k === 'vent' || z.k === 'crate') continue; b.copy(z.p).sub(o); const s = b.dot(d); if (s < -z.R || s > REACH || b.lengthSq() - s * s > z.R * z.R) continue; for (let t = Math.max(0, s - z.R); t < s + z.R; t += 0.7) if (haz.surface(z, c.copy(o).addScaledVector(d, t), n, hv) < 0.2) { hit.push([t, null, z]); break; } }
    hit.sort((p, q) => p[0] - q[0]);
    for (const [t, k, z] of hit) { if (left <= 0) break; const at = o.clone().addScaledVector(d, t); if (z) { end = t; this.on.wreck(z, at); break; } if (k.r <= 9) { this.on.small(k, d); left--; } else { end = t; this.on.large(k, d, at); break; } }
    // Other targets that stand in the line, in front of the point where the slug stops
    this.on.line(o, d, end); this.on.show(o, o.clone().addScaledVector(d, end)); P.v.addScaledVector(d, -7);
  }
  show(o, e) {
    const { fx, P, audio } = this.x; this.L = o.distanceTo(e); this.root.position.copy(o); this.root.quaternion.setFromUnitVectors(Z, a.copy(e).sub(o).normalize()); this.root.visible = true; this.l = 0.4; const d = a.clone();
    for (let i = 0; i < 90; i++) { b.copy(o).addScaledVector(d, Math.random() ** 1.6 * Math.min(this.L, 420)); c.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(5).addScaledVector(P.v, 0.8); fx.emit(b, c, 0.3 + Math.random() * 0.8, 0.06 + Math.random() * 0.07, [1.6, 3.2, 7], { stretch: 0.01, drag: 0.5 }); }
    fx.emit(o, P.v, 0.12, 2.6, [4, 6, 10], { stretch: 0, grow: 14 }); audio.rail();
  }
}
