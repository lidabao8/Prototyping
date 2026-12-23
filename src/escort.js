// Escort mode: a slow freighter flies the lane, and rocks come at it from the sides.
import * as T from 'three';
const V = () => new T.Vector3(), a = V(), b = V(), c = V(), n = V(), m4 = new T.Matrix4(), q = new T.Quaternion(), O = V(), UP = new T.Vector3(0, 1, 0), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
const LEVEL = { Easy: [1.4, 0.7], Medium: [1, 1], Hard: [0.85, 1.15] }; // time between rocks, damage
export class Escort {
  constructor(x, on) {
    this.x = x; this.on = on; const root = new T.Group(), M = (c, r = 0.6, m = 0.35) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: 2.2 }), add = (g, mat, X = 0, Y = 0, z = 0) => { const o = new T.Mesh(g, mat); o.position.set(X, Y, z); o.castShadow = o.receiveShadow = true; root.add(o); return o; }, box = (w, h, l) => new T.BoxGeometry(w, h, l), cyl = (r, r2, l, s = 20) => new T.CylinderGeometry(r, r2, l, s).rotateX(Math.PI / 2);
    const steel = M(0x8a8780), dark = M(0x34343a, 0.7), white = M(0xd8d3c8, 0.55), hues = [0x9a4a32, 0x6d7a86, 0xb9893f, 0x5f6b52];
    // Truss spine with frames, containers on four sides, a drive section and a crew module
    for (const [X, Y] of [[0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]]) add(box(0.16, 0.16, 20), steel, X, Y, 0); for (let z = -9; z <= 9; z += 1.5) add(box(1.3, 1.3, 0.12), dark, 0, 0, z);
    let i = 0; for (const z of [-6.6, -1.2, 4.2]) for (const [X, Y] of [[2.05, 0], [-2.05, 0], [0, 2.05], [0, -2.05]]) { const w = X ? 2.5 : 2.3; add(box(w, X ? 2.3 : 2.5, 4.9), M(hues[(i * 5 + (i >> 2)) % 4], 0.72, 0.2), X, Y, z); for (let k = -2; k <= 2; k++) add(box(w + 0.08, (X ? 2.3 : 2.5) + 0.08, 0.1), dark, X, Y, z + k * 1.1); i++; }
    add(cyl(1.5, 1.9, 2.6, 8), white, 0, 0, -11.2); add(cyl(0.9, 1.5, 1.2, 8), white, 0, 0, -13.1); add(box(2.2, 0.3, 0.5), M(0x0d1822, 0.15, 0.8), 0, 0.95, -12.3); add(cyl(0.05, 0.05, 3, 6).rotateX(Math.PI / 2), steel, 0.8, 2.6, -11);
    for (const [X, Y] of [[1.35, 1.35], [-1.35, 1.35], [1.35, -1.35], [-1.35, -1.35]]) add(new T.SphereGeometry(1.15, 20, 14), white, X, Y, 8.7); add(cyl(2.1, 1.7, 1.8), dark, 0, 0, 10.8); add(new T.CylinderGeometry(1.9, 0.9, 2, 24, 1, true).rotateX(Math.PI / 2), M(0x55504c, 0.4, 0.8), 0, 0, 12.6).material.side = T.DoubleSide;
    this.lamps = [[2.4, 1.3, -9, 0xff5040], [-2.4, 1.3, -9, 0xff5040], [0, 3.5, 6, 0xffffff]].map(([X, Y, z, c]) => { const o = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(5) })); o.position.set(X, Y, z); root.add(o); return o; });
    const pm = x.ship.plumes[0].material.clone(); for (const p of x.ship.plumes) { const o = new T.Mesh(p.geometry, pm); o.position.set(0, 0, 13); o.scale.setScalar(1.45); o.frustumCulled = false; root.add(o); } root.visible = false; x.scene.add(root);
    // It is one of the "other ships", so markers, collisions and replays already know it
    this.f = { name: 'Freighter', i: 4, half: 12, rad: 3.6, root, u: pm.uniforms, p: V(), v: V(), q: new T.Quaternion(), kick: V(), on: false, d: -1e9 }; x.rivals.list.push(this.f); this.active = false; this.rocks = [];
  }
  reset(active, d0, end, si, diff) { const f = this.f; this.active = active; f.on = active; f.root.visible = false; this.rocks = []; if (!active) return; this.end = end; this.si = si; [this.gap, this.harm] = LEVEL[diff] || LEVEL.Medium; this.d0 = d0; this.at = d0 + 120; this.hp = 100; f.thr = 0.5; this.sp = 45; this.t = 0; this.next = 9; this.wait = false; f.kick.set(0, 0, 0); this.place(1); }
  place(k) { const { field } = this.x, f = this.f; field.line(this.at, a); field.line(this.at + 10, b).sub(field.line(this.at - 10, c)).normalize(); f.p.copy(a).add(f.kick); f.v.copy(b).multiplyScalar(this.sp); m4.lookAt(O, b, UP); q.setFromRotationMatrix(m4); f.q.slerp(q, k); }
  update(dt, r, cruise, time) {
    if (!this.active || dt <= 0) return; const { P, field, rivals } = this.x, f = this.f, d = -P.p.z; this.t += dt; const live = !r.over && this.hp > 0;
    const far = this.at - d; this.wait = far > 420; const want = !live ? this.sp : this.wait ? cruise * 0.25 : cruise * 0.72; this.sp += (want - this.sp) * (1 - Math.exp(-dt * 0.8)); this.at += this.sp * dt; f.kick.multiplyScalar(Math.exp(-dt * 0.7)); this.place(1 - Math.exp(-dt * 3)); if (this.hp > 0) rivals.show(f, f.p, f.q, true, f.thr = clamp(this.sp / cruise, 0.2, 0.8), time); this.lamps[2].visible = time % 1.3 < 0.15;
    this.rocks = this.rocks.filter(k => !k.gone && a.copy(k.p).sub(f.p).dot(b.copy(k.v).sub(f.v)) < 0); for (const k of this.rocks) k.eta = a.copy(k.p).sub(f.p).length() / Math.max(10, b.copy(k.v).sub(f.v).length()); this.rocks.sort((p, o) => p.eta - o.eta); if (!live) return;
    const prog = clamp((this.at - this.d0) / (this.end - this.d0), 0, 1); if ((this.next -= dt) < 0 && prog < 0.96) { const pair = Math.random() < prog * 0.5; this.next = lerp(3.8, 1.8, prog) * this.gap * (0.8 + Math.random() * 0.4) / (1 + this.si * 0.03); for (let i = 0; i <= +pair; i++) this.threat(); }
    this.hits(dt);
  }
  // A rock that meets the freighter about five seconds from now
  threat() {
    const { field } = this.x, f = this.f, t = 5 + Math.random() * 1.2, an = Math.random() < 0.7 ? (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.3 : Math.random() * 6.28, sp = 42 + Math.random() * 26; a.set(Math.cos(an), Math.sin(an) * 0.8, 0.25 + Math.random() * 0.5).normalize(); field.line(this.at + this.sp * t, b); c.copy(b).addScaledVector(a, -sp * t);
    field.add(c, 2.2 + Math.random() * (2.4 + this.si * 0.3), { drift: 0, heat: 0, ice: 0 }, { still: true }); const k = field.rocks[field.rocks.length - 1]; k.v.copy(a).multiplyScalar(sp); k.atk = 1; k.grow = 0; k.eta = t; this.rocks.push(k);
  }
  hits() {
    const { field, rivals } = this.x, f = this.f; for (const k of field.rocks) {
      if (k.gone || k.struck || k.p.distanceToSquared(f.p) > (k.r * 1.35 + 17) ** 2) continue; c.set(0, 0, -1).applyQuaternion(f.q); const s = clamp(a.copy(k.p).sub(f.p).dot(c), -13, 13); a.copy(f.p).addScaledVector(c, s); if (field.surface(k, a) > f.rad) continue;
      k.struck = 1; const vn = b.copy(k.v).sub(f.v).length(), dmg = !k.atk ? 1 : Math.max(3, Math.round((3 + k.r * 1.7) * clamp(vn / 60, 0.5, 1.6) * this.harm)); this.hp = Math.max(0, this.hp - dmg); n.copy(k.p).sub(a).normalize(); f.kick.addScaledVector(n, -Math.min(2.5, k.r * 0.3)); this.on.hit(k, n.clone(), a.clone().addScaledVector(n, f.rad), dmg); if (this.hp <= 0) { f.root.visible = f.on = false; this.on.lost(); return; }
    }
  }
}
