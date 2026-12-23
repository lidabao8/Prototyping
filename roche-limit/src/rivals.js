import * as T from 'three';
import { rng } from './noise.js';

// Other pilots. They follow the safe line at their own pace, take some of the energy cells, and race you to the relay.
const V = () => new T.Vector3(), a = V(), b = V(), c = V(), m = new T.Matrix4(), q = new T.Quaternion(), O = V(), UP = new T.Vector3(0, 1, 0), clamp = T.MathUtils.clamp;
const CREW = [['Kestrel', 0xe8a05c, 1.0], ['Marrow', 0x86a9d8, 0.97], ['Sundog', 0xd9d36c, 1.03]];
export class Rivals {
  constructor(ship) { this.list = CREW.map(([name, col, skill], i) => ({ name, skill, i, ...ship.twin(col), p: V(), v: V(), q: new T.Quaternion(), kick: V(), on: false })); this.wait = 0; this.hunter = { name: 'Hunter', i: 3, ...ship.twin(0xa8372a), p: V(), v: V(), q: new T.Quaternion(), kick: V(), on: false, d: -1e9 }; this.list.push(this.hunter); /* only in the pursuit mode, see pursuit.js */ }
  reset(mode, d, seed) { this.mode = mode; this.r = rng(seed ^ 77); this.wait = 9 + this.r() * 6; this.turn = this.r() * 3 | 0; for (const k of this.list) { k.on = false; k.root.visible = false; } if (mode === 'race') this.list.slice(0, 3).forEach((k, i) => this.enter(k, d + [18, 6, -14][i], [-17, 17, -6][i])); }
  enter(k, d, side) { Object.assign(k, { on: true, d, t: this.r() * 20, side, sp: 0, roll: 0, first: true, thr: 0.6, take: this.r() * 1e9 | 0 }); k.kick.set(0, 0, 0); }
  update(dt, me, field, cruise, time) {
    if (this.mode === 'off') return;
    if (this.mode === 'free' && !this.list.some(k => k.on) && (this.wait -= dt) < 0) { const k = this.list[this.turn = (this.turn + 1) % 3]; this.enter(k, me.d - 170, 12 * (this.r() < 0.5 ? -1 : 1)); this.joined = k.name; }
    for (const k of this.list) {
      if (!k.on || k.i > 2) continue; k.t += dt; const gap = k.d - me.d;
      if (this.mode === 'free' && (gap > 1250 || gap < -700)) { k.on = k.root.visible = false; this.wait = 14 + this.r() * 16; continue; }
      const want = cruise * k.skill * (1.03 + 0.09 * Math.sin(k.t * 0.31 + k.i * 2)) * (1 - clamp(gap / 1300, -0.32, 0.2)); k.sp += (want - k.sp) * (1 - Math.exp(-dt * 0.9)); k.thr += (clamp((want - k.sp) / 20 + 0.55, 0.15, 1) - k.thr) * (1 - Math.exp(-dt * 3)); k.d += k.sp * dt;
      k.side *= Math.exp(-dt * 0.28); k.kick.multiplyScalar(Math.exp(-dt * 0.8));
      field.line(k.d, a); a.x += k.side + 3.2 * Math.cos(k.t * 0.5 + k.i * 2.1); a.y += 2.8 * Math.sin(k.t * 0.43 + k.i * 1.7); a.add(k.kick);
      if (k.first) { k.p.copy(a); k.first = false; k.v.set(0, 0, -k.sp); }
      if (dt > 0) { b.copy(a).sub(k.p).divideScalar(dt); c.copy(b).sub(k.v); k.v.copy(b); k.p.copy(a); const lx = clamp(c.x / dt / 60, -1, 1); k.roll += (-lx * 1.1 - k.roll) * (1 - Math.exp(-dt * 3)); m.lookAt(O, k.v, UP); q.setFromRotationMatrix(m).multiply(m2.setFromAxisAngle(Z, k.roll)); k.q.slerp(q, 1 - Math.exp(-dt * 5)); }
      for (const e of field.cells) if (!e.got && !e.kind && Math.abs(e.p.z - k.p.z) < 5 && e.riv !== k.i && e.p.distanceTo(k.p) < 11) { e.riv = k.i; if (((k.take = Math.imul(k.take, 1103515245) + 12345) >>> 16) % 100 < 15) e.got = 1; }
      this.show(k, k.p, k.q, true, k.thr, time);
    }
  }
  skin(k, name, color) { k.name = name; k.root.children[0].children[0].material.color.setHex(color); }
  show(k, p, q, on, thr, time) { k.root.visible = on; k.root.position.copy(p); k.root.quaternion.copy(q); const u = k.u; u.uT.value = time; u.uP.value = thr; u.uLen.value = 0.3 + thr * 0.8; u.uBoost.value = Math.max(0, thr - 0.7) * 2; }
  // Gap between a point and the hull of a rival; n gets the direction away from it
  surface(k, p, n) { a.set(0, 0, -1).applyQuaternion(k.q); const t = clamp(b.copy(p).sub(k.p).dot(a), -(k.half || 5.8), k.half || 6.8); n.copy(p).sub(k.p).addScaledVector(a, -t); const L = n.length(); n.divideScalar(L || 1); return L - (k.rad || 1.7); }
  place(d) { return 1 + this.list.filter(k => k.on && k.d > d).length; }
}
const m2 = new T.Quaternion(), Z = new T.Vector3(0, 0, 1);
