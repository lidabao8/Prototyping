// Pursuit mode: a hunter flies along your own trail. Inside hammerlock range, with a clear line of sight, it locks on and launches missiles.
import * as T from 'three';
const V = () => new T.Vector3(), a = V(), b = V(), c = V(), d = V(), n = V(), m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), O = V(), UP = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
export const HAMMER = 300, FAR = 780; // units (3 m): lock range, and the largest distance to the hunter
const LEVEL = { Easy: { lock: 3.2, load: 1.35, turn: 50 }, Medium: { lock: 2.4, load: 1, turn: 62 }, Hard: { lock: 1.9, load: 0.85, turn: 74 } };
// Hunter types. gap: distance along your path that it holds, sp: speed, n: extra missiles, load: time between launches, lock: time to lock, turn: missile agility, hp: slugs to destroy it
export const KIND = [
  { name: 'Hunter', gap: 290, color: 0xa8372a, sp: 1, n: 0, load: 1, lock: 1, turn: 1, hp: 2, say: '' },
  { name: 'Interceptor', gap: 250, color: 0xe0a02c, sp: 1.06, n: -1, load: 0.62, lock: 0.8, turn: 1.08, hp: 2, say: 'fast, one missile at a time' },
  { name: 'Gunship', gap: 320, color: 0x4a4e57, sp: 0.965, n: 1, load: 1.35, lock: 1.25, turn: 0.88, hp: 4, say: 'slow and tough, many missiles' },
  { name: 'Stalker', gap: 290, color: 0x27405e, sp: 1.02, n: 0, load: 1.15, lock: 0.6, turn: 1, hp: 3, say: 'locks on very quickly' },
];
const POOL = 8, HP = 26, LIFE = 11;

export class Pursuit {
  constructor(x, on) {
    this.x = x; this.on = on; this.h = x.rivals.hunter; this.list = []; this.active = false; this.lock = 0;
    const body = new T.MeshStandardMaterial({ color: 0xc9c4ba, roughness: 0.5, metalness: 0.35 }), tip = new T.MeshStandardMaterial({ color: 0xb23a26, roughness: 0.5 }), cyl = new T.CylinderGeometry(0.16, 0.16, 1.9, 10).rotateX(Math.PI / 2), cone = new T.ConeGeometry(0.16, 0.5, 10).rotateX(-Math.PI / 2).translate(0, 0, -1.2), fin = new T.BoxGeometry(0.75, 0.03, 0.34).translate(0, 0, 0.75);
    const flame = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: {}, vertexShader: 'varying float k;void main(){k=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float k;void main(){gl_FragColor=vec4(mix(vec3(3.4,.9,.2),vec3(7.,5.,3.),k*k)*k*k,1.);}' }), fg = new T.ConeGeometry(0.26, 3.4, 10, 1, true).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0, 2.6);
    // The uv of a cone is 1 at its point, so the flame is drawn with the wide end at the nozzle
    fg.attributes.uv.array.forEach((_, i, A) => { if (i % 2) A[i] = 1 - A[i]; });
    this.pool = Array.from({ length: POOL }, () => { const g = new T.Group(), f = new T.Mesh(fg, flame); g.add(new T.Mesh(cyl, body), new T.Mesh(cone, tip), new T.Mesh(fin, tip), new T.Mesh(fin, tip), f); g.children[3].rotation.z = Math.PI / 2; g.f = f; g.visible = false; x.scene.add(g); return g; });
  }
  reset(active, d0, diff) {
    this.active = active; this.list = []; this.queue = []; this.lock = this.jam = this.t = this.beep = this.hold = this.sight = 0; this.clear = true; this.near = false; this.load = 2; this.D = LEVEL[diff] || LEVEL.Medium; this.id = 0; this.gap = 520; this.dist = 520; this.pool.forEach(g => (g.visible = false)); this.decoys = this.most = 2; this.bait = []; this.wave = 1; this.K = KIND[0]; this.hurt = 0; this.away = this.far = 0; const h = this.h; h.on = active; h.root.visible = active; if (!active) return;
    const { P, field } = this.x; this.trail = []; for (let s = -FAR - 60; s <= 0; s += 6) this.trail.push({ p: s ? field.line(d0 + s, V()) : P.p.clone(), s }); this.S = 0; this.hs = -520; h.sp = 70; h.roll = 0; h.thr = 0.6; h.kick.set(0, 0, 0); h.d = -1e9; this.at(this.hs, h.p); h.v.set(0, 0, -70); h.q.identity();
  }
  at(s, o) { const L = this.trail; let i = 0, j = L.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (L[k].s <= s) i = k; else j = k; } return o.copy(L[i].p).lerp(L[j].p, clamp((s - L[i].s) / (L[j].s - L[i].s || 1), 0, 1)); }
  relay() { this.jam = 6; this.lock = 0; this.decoys = Math.min(this.most, this.decoys + 1); }
  // A railgun slug hit the hunter
  wound() {
    const h = this.h, need = this.K.hp, L = need - ++this.hurt; this.x.fx.sparks(h.p, n.set(0, 0, 1), h.v, 120, 45); this.x.fx.dustPuff(h.p, n, h.v, 14, 2.4, [0.1, 0.08, 0.08]); this.lock = 0; this.load = Math.max(this.load, 3); h.kick.set(Math.random() - 0.5, Math.random() - 0.5, 0).setLength(14);
    if (L > 0) return this.on.hurt(L); this.on.boom({ p: h.p, v: h.v }); this.on.boom({ p: a.copy(h.p).add(b.set(0, 1, 5)).clone(), v: h.v }); h.on = false; h.root.visible = false; this.away = 16; this.far = 0; for (const m of this.list) if (!m.lost) m.lost = m.t; this.queue = []; this.on.killed();
  }
  // Three hot flares behind the ship. Most missiles follow one of them; better hunters bring better seekers.
  deploy() {
    const { P } = this.x, L = this.list.filter(m => !m.lost && !m.bait && m.D < 300); if (!this.decoys) return this.on.call('No decoys left', true); if (!L.length) return this.on.call('No missile in range'); this.decoys--; const F = [];
    for (const s of [-1, 0, 1]) { a.set(s * 24, s ? 5 : -20, 26).applyQuaternion(P.q).add(P.v); const f = { p: b.set(s * 1.6, s ? 0 : -1.4, 4).applyQuaternion(P.q).add(P.p).clone(), v: a.clone(), l: 2.5 }; F.push(f); this.on.flare(f.p, f.v); } this.bait.push(...F); this.on.call('Decoys out');
    for (const m of L) if (Math.random() < 0.88 - 0.2 * this.stage) m.bait = F[Math.random() * 3 | 0];
  }
  // Guns come out when a lock starts and stay out while missiles fly
  get alert() { return this.active && (this.hold > 0 || this.lock > 0.25 || this.list.some(m => !m.lost)); }
  get next() { let e = null; for (const m of this.list) if (!m.lost && (!e || m.D < e.D)) e = m; return e; }
  update(dt, r, cruise, time) {
    if (!this.active || dt <= 0) return; const { P, audio } = this.x, h = this.h; this.t += dt; const live = !r.over; this.stage = Math.min(1, this.t / 260 + r.si * 0.1 + (this.wave - 1) * 0.16); for (const f of this.bait) { f.p.addScaledVector(f.v, dt); f.l -= dt; } this.bait = this.bait.filter(f => f.l > 0);
    // Far enough, or behind rocks, for 3.5 seconds: this hunter gives up, and a better one comes later
    if (this.away > 0 && live) { this.path(); this.hs = this.S - 560; if ((this.away -= dt) <= 0) { this.wave++; this.hurt = 0; this.K = KIND[this.wave < 5 ? this.wave - 1 : Math.random() * 4 | 0]; this.x.rivals.skin(h, this.K.name, this.K.color); h.on = true; h.kick.set(0, 0, 0); h.sp = cruise; this.at(this.hs, h.p); h.v.copy(this.at(this.hs + 14, a)).sub(h.p).setLength(h.sp); this.load = 3; this.on.call(`${this.K.name} found you: ${this.K.say || 'wave ' + this.wave}`, true); } }
    else this.fly(dt, r, cruise, live);
    const here = !(this.away > 0); this.x.rivals.show(h, h.p, h.q, here, h.thr, time); this.dist = here ? h.p.distanceTo(P.p) : FAR;
    if (live && here) { this.far = this.dist > 620 || !this.clear && this.dist > 150 ? this.far + dt : Math.max(0, this.far - dt * 2); if (this.far > 3.5) { this.far = 0; this.away = 14; this.lock = 0; h.on = false; this.decoys = Math.min(this.most, this.decoys + 1); this.on.shaken(); } }
    if (this.hurt && here && Math.random() < dt * 40) { b.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(4).addScaledVector(h.v, 0.75); this.x.fx.emit(h.p, b, 0.7, 0.5, [0.06, 0.05, 0.05], { a: 0.5, grow: 2, stretch: 0 }); if (Math.random() < 0.4) this.x.fx.emit(h.p, b, 0.3, 0.4, [5, 1.8, 0.4], { stretch: 0 }); }
    // Lock
    this.jam -= dt; this.load -= dt; this.hold -= dt; if ((this.sight -= dt) < 0) { this.sight = 0.12; this.clear = this.see(); }
    const near = live && this.dist < HAMMER && this.jam <= 0; if (near !== this.near) { this.near = near; if (near) { this.on.call('Hammerlock range', true); } }
    const was = this.lock; this.lock = near && this.clear ? Math.min(1, this.lock + (this.load < 0.8 ? dt / (this.D.lock * this.K.lock) : 0)) : Math.max(0, this.lock - dt * 0.6); if (was > 0.35 && near && !this.clear && !this.hid) { this.hid = true; this.on.call('Behind cover, lock lost'); } if (this.clear) this.hid = false;
    if (this.lock >= 1 && this.load <= 0) { const n = clamp((this.stage > 0.85 ? 3 : this.stage > 0.38 ? 2 : 1) + this.K.n, 1, 4); for (let i = 0; i < n; i++) this.queue.push(i * 0.4); this.lock = 0; this.load = lerp(9, 5.5, this.stage) * this.D.load * this.K.load + n; this.on.call(n > 1 ? `${n} missiles behind you` : 'Missile behind you', true); }
    this.queue = this.queue.map(t => t - dt).filter(t => { if (t > 0) return true; if (live) this.launch(cruise); return false; });
    const N = Math.max(1, Math.ceil(dt / (1 / 90))); for (let i = 0; i < N; i++) for (const m of this.list) if (!m.gone) this.guide(m, dt / N, live); this.list = this.list.filter(m => !m.gone); if (this.list.some(m => !m.lost)) this.hold = 2;
    // Tones: slow while the lock builds, fast when a missile is near
    if (live && (this.beep -= dt) < 0) { const m = this.next; if (m) { const e = m.D / 70; audio.beep(1150, 0.05); this.beep = clamp(e * 0.13, 0.07, 0.55); } else if (this.lock > 0.02) { audio.beep(640, 0.08); this.beep = lerp(0.5, 0.13, this.lock); } else this.beep = 0; }
  }
  see() { const { P, field } = this.x; a.copy(this.h.p).sub(P.p); const L = a.length(); a.divideScalar(L); for (const k of field.rocks) { if (k.gone || k.r < 5) continue; b.copy(k.p).sub(P.p); const s = b.dot(a); if (s > 0 && s < L && b.lengthSq() - s * s < (k.r * 0.95) ** 2) return false; } return true; }
  path() { const { P } = this.x, L = this.trail, e = L[L.length - 1], step = P.p.distanceTo(e.p); if (step > 3) { this.S = e.s + step; L.push({ p: P.p.clone(), s: this.S }); } while (L.length > 4 && L[2].s < this.hs - 40) L.shift(); return e.s + step; }
  fly(dt, r, cruise, live) {
    const { P, field } = this.x, h = this.h, L = this.trail; if (!live) { h.p.addScaledVector(h.v, dt); return; } // the hunter flies on past the wreck
    const S = this.path(), gap = this.gap = S - this.hs, ps = P.v.length();
    let want = cruise * this.K.sp * (1.05 + 0.09 * this.stage + 0.04 * Math.sin(this.t * 0.37)) ; const slack = gap - this.K.gap; if (slack > 0) want = Math.max(want, ps + slack * 0.22); /* the farther away you are, the faster it flies, at any speed of yours */ if (this.jam > 0) want = cruise * 0.6; const hold = this.K.gap - 55; if (gap < hold) want = Math.min(want, ps + (gap - hold + 30) * 0.4); want = Math.max(0, want);
    h.thr += (clamp((want - h.sp) / 18 + 0.55, 0.05, 1) - h.thr) * (1 - Math.exp(-dt * 3)); h.sp += clamp((want - h.sp) * 1.1, -45, slack > 40 ? 90 : 45) * dt; this.hs = Math.min(S - 20, Math.max(this.hs + h.sp * dt, S - FAR));
    this.at(this.hs, a); a.multiplyScalar(2).add(this.at(this.hs - 14, b)).add(this.at(this.hs + 14, b)).multiplyScalar(0.25); // a smooth version of your path
    // Rocks can drift into the trail: go around them
    for (const k of field.rocks) { if (k.gone || k.p.distanceToSquared(h.p) > (k.r * 1.35 + 22) ** 2) continue; const g = field.surface(k, h.p, n); if (g < 8) h.kick.addScaledVector(n, (8 - g) * 5 * dt); } h.kick.multiplyScalar(Math.exp(-dt * 0.9)).clampLength(0, 16);
    a.add(h.kick); b.copy(a).sub(h.p).divideScalar(dt); if (b.length() > 400) b.copy(h.v); c.copy(b).sub(h.v); h.v.lerp(b, 1 - Math.exp(-dt * 12)); h.p.copy(a); if (h.v.lengthSq() > 4) { m4.lookAt(O, h.v, UP); h.roll += (clamp(-c.x / dt / 120, -1, 1) - h.roll) * (1 - Math.exp(-dt * 2)); q.setFromRotationMatrix(m4).multiply(q2.setFromAxisAngle(Z, h.roll)); h.q.slerp(q, 1 - Math.exp(-dt * 4)); }
  }
  launch(cruise) {
    if (this.list.length >= POOL) return; const h = this.h, s = this.id % 2 ? 1 : -1; a.set(s, 0.35, 0).applyQuaternion(h.q).normalize(); const m = { id: ++this.id, missile: true, r: 0.9, hp: HP, t: 0, p: h.p.clone().addScaledVector(a, 3), v: h.v.clone().addScaledVector(a, 17), f: V().set(0, 0, -1).applyQuaternion(h.q), top: Math.max(150, cruise * 2.05, this.x.P.v.length() * 1.35), ph: Math.random() * 6.28, D: this.dist, thr: 0 };
    this.list.push(m); this.x.audio.launch(clamp(1 - this.dist / 500, 0.3, 1)); for (let i = 0; i < 14; i++) { b.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(5).addScaledVector(a, 6).add(h.v); this.x.fx.emit(m.p, b, 0.4 + Math.random() * 0.5, 0.3, [0.2, 0.2, 0.22], { a: 0.2, grow: 1.6, stretch: 0 }); }
  }
  guide(m, dt, live) {
    const { P, field, haz, ship } = this.x, D = this.D; m.t += dt; if (m.bait && m.bait.l <= 0) { m.bait = null; m.lost = m.t; this.on.decoy(m); } const G = m.bait || P, rel = a.copy(G.p).sub(m.p), L = rel.length(), rv = b.copy(G.v).sub(m.v), vc = -rel.dot(rv) / (L || 1); m.D = L;
    if (m.t > 0.45) {
      m.thr = m.lost ? 0 : 1; const sp = m.v.length(); c.copy(m.v).divideScalar(sp || 1);
      if (!m.lost) {
        // Steer against the miss distance that is left if nobody turns. The turn force has a limit, so a late hard slide beats it.
        const tg = clamp(L / Math.max(25, vc), 0.12, 6); d.copy(rel).addScaledVector(rv, tg).multiplyScalar(3.4 / (tg * tg)); if (L > 70) { const w = this.t * 3.1 + m.ph; d.x += Math.cos(w) * 26; d.y += Math.sin(w * 0.83) * 26; }
        if (L > 60) for (const k of field.rocks) { if (k.gone) continue; n.copy(k.p).sub(m.p); const s = n.dot(c); if (s < 0 || s > sp * 0.8 + k.r) continue; n.addScaledVector(c, -s); const g = n.length() - k.r * 1.15; if (g < 4) d.addScaledVector(n.normalize(), -(4 - g) * 14); }
        d.addScaledVector(c, -d.dot(c)).clampLength(0, D.turn * this.K.turn * (L > 90 ? 1.3 : 1)); m.v.addScaledVector(d, dt); if (sp < m.top) m.v.addScaledVector(c, 75 * dt); else m.v.clampLength(0, m.top);
        if (m.bait) { if (L < 5) { m.gone = 1; this.on.boom(m); this.on.decoy(m); return; } } else if (live && (vc < 0 && L < 130 && m.t > 1.2 || m.t > LIFE)) { m.lost = m.t; this.on.dodge(m); }
      } else if (m.t - m.lost > 0.9) { m.gone = 1; this.on.boom(m); return; }
      m.f.lerp(c, 1 - Math.exp(-dt * 9)).normalize();
    }
    if (!live && !m.lost) m.lost = m.t;
    m.p.addScaledVector(m.v, dt);
    if (live && !m.lost && ship.root.visible) { d.set(0, 0, -1).applyQuaternion(P.q); c.copy(m.p).sub(P.p); const s = clamp(c.dot(d), -5.6, 6.8), g = c.addScaledVector(d, -s).length() - 1.6; if (g < 0.9) { m.gone = 1; this.on.boom(m); this.on.hit(m, n.copy(P.p).addScaledVector(d, s).addScaledVector(c.normalize(), 1.3)); return; } }
    if (m.t < 0.5) return; for (const k of field.rocks) if (!k.gone && k.p.distanceToSquared(m.p) < (k.r * 1.35 + 1) ** 2 && field.surface(k, m.p) < 0.5) { m.gone = 1; this.on.boom(m); if (!m.lost) this.on.rock(m); return; }
    for (const z of haz.list) if (!z.gone && z.k !== 'vent' && z.k !== 'crate' && z.p.distanceTo(m.p) < z.R + 2 && haz.surface(z, m.p, n, d) < 0.5) { m.gone = 1; this.on.boom(m); if (!m.lost) this.on.rock(m); return; }
  }
  shot(m) { if (m.gone) return; m.hp--; this.x.fx.sparks(m.p, n.copy(m.f).negate(), m.v, 5, 22); if (m.hp <= 0) { m.gone = 1; this.on.boom(m); if (!m.lost) this.on.stop(m); } }
  // Data for the replay, and the picture for both
  state() { return this.list.map(m => ({ id: m.id, p: m.p.clone(), f: m.f.clone(), thr: m.thr })); }
  draw(list, dt, vel) {
    const { fx } = this.x; this.pool.forEach((g, i) => { const m = list[i]; g.visible = !!m; if (!m) return; g.position.copy(m.p); g.quaternion.setFromUnitVectors(a.set(0, 0, -1), m.f); g.f.visible = m.thr > 0; g.f.scale.set(1, 1, 0.8 + Math.random() * 0.5); if (!m.thr || dt <= 0) return;
      b.copy(m.p).addScaledVector(m.f, -1.6); c.copy(m.v || vel).addScaledVector(m.f, -30); fx.emit(b, c, 0.09, 0.5, [5, 2.2, 0.7], { stretch: 0 }); if (Math.random() < dt * 45) { c.addScaledVector(m.f, -20); c.x += Math.random() * 6 - 3; c.y += Math.random() * 6 - 3; fx.emit(b, c, 0.5 + Math.random() * 0.4, 0.22, [0.2, 0.13, 0.1], { a: 0.16, grow: 1.4, stretch: 0 }); } });
  }
}
