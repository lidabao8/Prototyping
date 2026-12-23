// A damped orbit camera. Input changes the goal, and the view follows it smoothly.
import * as THREE from 'three';
import { BOARD } from './data.js';
const clamp = THREE.MathUtils.clamp;

export class Rig {
  constructor(cam) {
    this.cam = cam; this.goal = { x: 0, z: 0, d: 30, yaw: 0, pitch: 0.95 }; this.now = { ...this.goal };
    this.vel = { x: 0, z: 0 }; this.trauma = 0; this.t = 0; this.keys = new Set(); this.focus = null; this.rate = 9;
    this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  // In a tall window the board is seen from its short side.
  get tall() { return this.cam.aspect < 0.8; }
  // Distance from which the full board fits in the window.
  fit() {
    const f = Math.tan(this.cam.fov * Math.PI / 360);
    if (this.tall) return Math.max((BOARD.d / 2 + 2.6) / (f * this.cam.aspect), 15 / f);
    return Math.max((BOARD.w / 2 + 0.6) / (f * this.cam.aspect), 12.2 / f * 0.86);
  }
  home(jump) { Object.assign(this.goal, { x: this.tall ? 1 : 0, z: this.tall ? 0 : 1.5, d: this.fit(), yaw: this.tall ? Math.PI / 2 : 0, pitch: this.tall ? 1.12 : 0.98 }); this.focus = null; if (jump) this.now = { ...this.goal }; }
  ground(nx, ny, out = new THREE.Vector3()) {
    this.ray.setFromCamera({ x: nx, y: ny }, this.cam);
    return this.ray.ray.intersectPlane(this.plane, out);
  }
  zoom(f, nx = 0, ny = 0) {
    const old = this.goal.d; this.goal.d = clamp(old * f, 9, this.fit() * 1.25);
    // Keep the point under the cursor in place.
    const p = this.ground(nx, ny); if (p) { const k = 1 - this.goal.d / old; this.goal.x += (p.x - this.now.x) * k; this.goal.z += (p.z - this.now.z) * k; }
    this.focus = null;
  }
  pan(dx, dz) { this.goal.x += dx; this.goal.z += dz; this.focus = null; }
  turn(dy, dp) { this.goal.yaw += dy; this.goal.pitch = clamp(this.goal.pitch + dp, 0.42, 1.45); this.focus = null; }
  shake(a) { if (!this.calm) this.trauma = Math.min(1, this.trauma + a); }
  // Look at a place for a moment, then go back.
  look(x, z, d, time) { if (this.calm) return; const back = this.focus ? this.focus.back : { ...this.goal }; this.focus = { x, z, d, time, back }; }
  update(dt) {
    this.t += dt; const g = this.goal, n = this.now;
    const k = this.keys, v = (k.has('d') || k.has('arrowright')) - (k.has('a') || k.has('arrowleft')), w = (k.has('s') || k.has('arrowdown')) - (k.has('w') || k.has('arrowup'));
    if (v || w) { const s = g.d * 0.75 * dt, c = Math.cos(g.yaw), q = Math.sin(g.yaw); this.pan((v * c + w * q) * s, (w * c - v * q) * s); }
    g.x = clamp(g.x, -13, 13); g.z = clamp(g.z, -9, 10);
    let goal = g;
    if (this.focus) { this.focus.time -= dt; goal = { ...g, ...this.focus }; if (this.focus.time <= 0) { Object.assign(g, this.focus.back); this.focus = null; } }
    const e = 1 - Math.exp(-dt * (this.focus ? 3 : this.rate));
    for (const q of ['x', 'z', 'yaw', 'pitch']) n[q] += (goal[q] - n[q]) * e;
    n.d *= (goal.d / n.d) ** e;
    this.trauma = Math.max(0, this.trauma - dt * 1.7);
    const sh = this.trauma ** 2, a = Math.sin(this.t * 61) * sh, b = Math.sin(this.t * 73 + 2) * sh;
    const cp = Math.cos(n.pitch), sp = Math.sin(n.pitch);
    this.cam.position.set(n.x + Math.sin(n.yaw) * cp * n.d + a * 0.3, sp * n.d + b * 0.25, n.z + Math.cos(n.yaw) * cp * n.d);
    this.cam.lookAt(n.x + a * 0.15, 0, n.z + b * 0.15); this.cam.updateMatrixWorld();
  }
}
