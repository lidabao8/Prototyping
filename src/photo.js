// Photo mode: a free camera around the stopped scene, and a button that saves the picture.
import * as T from 'three';
const clamp = T.MathUtils.clamp, E = new T.Euler(0, 0, 0, 'YXZ'), Q = new T.Quaternion(), O = new T.Vector3();
export class Photo {
  constructor(el, cam) {
    this.cam = cam; const on = new Map(); let pinch = 0;
    el.addEventListener('pointerdown', e => { if (e.target !== el) return; el.setPointerCapture(e.pointerId); on.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
    el.addEventListener('pointermove', e => {
      const o = on.get(e.pointerId); if (!o) return; const dx = (e.clientX - o[0]) / innerHeight, dy = (e.clientY - o[1]) / innerHeight; on.set(e.pointerId, [e.clientX, e.clientY]);
      if (on.size > 1) { const [p, q] = [...on.values()], L = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinch) this.zoom(pinch / L); pinch = L; return; }
      if (e.buttons & 2 || e.shiftKey) this.pan(-dx, dy); else this.turn(dx, dy);
    });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { on.delete(e.pointerId); pinch = 0; }); el.addEventListener('wheel', e => this.zoom(1.1 ** Math.sign(e.deltaY)), { passive: true }); el.addEventListener('contextmenu', e => e.preventDefault());
  }
  open(at, q, solid) { this.at = at.clone(); this.home = at.clone(); this.solid = solid; E.setFromQuaternion(q); this.yaw = E.y + 0.7; this.pitch = -0.2; this.d = 26; this.roll = 0; this.fov = 45; }
  turn(x, y) { this.yaw -= x * 3; this.pitch = clamp(this.pitch - y * 3, -1.5, 1.5); }
  pan(x, y) { this.at.add(O.set(x, y, 0).multiplyScalar(this.d * 1.1).applyQuaternion(this.cam.quaternion)); this.at.sub(this.home).clampLength(0, 40).add(this.home); }
  zoom(k) { this.d = clamp(this.d * k, 7, 160); }
  // The camera stops before it goes into a rock
  apply() {
    const c = this.cam; Q.setFromEuler(E.set(this.pitch, this.yaw, 0)); let d = this.d; O.set(0, 0, 1).applyQuaternion(Q); for (let s = 4; s < d; s += 1.5) if (this.solid(c.position.copy(this.at).addScaledVector(O, s))) { d = Math.max(5, s - 2); break; }
    c.position.copy(this.at).addScaledVector(O, d); c.quaternion.copy(Q); c.rotateZ(this.roll * Math.PI / 180); c.fov = this.fov; c.near = 0.3; c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
}
