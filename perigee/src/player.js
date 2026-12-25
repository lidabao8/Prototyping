// The astronaut: free-floating movement, suit, and vital signs.
import * as THREE from 'three';
import { V3 } from './geo.js';
import { CELL } from './data.js';
import { faceN } from './station.js';
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp;
export class Player {
  constructor(g) { this.g = g; this.p = V3(-.5, .1, .9); this.v = V3(); this.yaw = 0; this.pitch = 0; this.hp = 100; this.food = 82; this.water = 78; this.warm = 100; this.o2 = 300; this.jet = 1; this.inv = { patch: 2, ration: 1, pouch: 1, firex: 1 }; this.tools = { grapple: 1, welder: 1 }; this.ups = {}; this.vis = 0; this.roll = 0; this.lean = 0; this.cause = ''; this.lamp = null; this.jetU = 0; this.sway = V3(); this.push = null; this.fov = 78; this.bump = 0; }
  get o2Max() { return this.ups.tank2 ? 600 : 300; }
  eye() { return this.p.clone(); }
  dir(o = V3()) { const c = Math.cos(this.pitch); return o.set(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c); }
  look(dx, dy) { this.yaw -= dx; this.pitch = cl(this.pitch - dy, -1.54, 1.54); this.sway.x += dx; this.sway.y += dy; }
  move(dt, k) {
    const G = this.g, S = G.st, amb = S.ambient(this.p), cabin = amb > .5; this.amb = amb; const f = this.dir(), r = V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), w = V3().addScaledVector(f, k.f).addScaledVector(r, k.r); w.y += k.u; const L = w.length(); if (L > 1) w.divideScalar(L);
    const near = cabin ? 0 : this.near(), push = near < .75; let a, d, max; this.jetU = 0;
    if (cabin || push) { a = k.fast ? 15 : 10.5; d = L ? 3.3 : 4.6; max = 9; if (this.push) d = L ? 2.4 : 1.1; if (!cabin) { d = L ? 2.2 : 1.6; a *= .72; } }
    else { const gas = this.jet > 0; a = gas ? (this.ups.jet2 ? 7.5 : 4.6) * (k.fast ? 1.7 : 1) : .55; d = L ? .28 : (gas ? this.ups.gyro ? 1.9 : .85 : .02); max = this.ups.jet2 ? 11 : 7.5; if (L && gas) { this.jetU = k.fast ? 1 : .6; this.jet = Math.max(0, this.jet - dt * .0085 * (k.fast ? 2.2 : 1) * (this.ups.jet2 ? .6 : 1) * (this.ups.gyro ? .65 : 1)); if (Math.random() < .5) { const q = this.eye().addScaledVector(w, -.35).add(V3(0, -.35, 0)); G.fx.add(q, w.clone().multiplyScalar(-3).add(this.v), [.10, .11, .12], .02, .03, .35, 0, .5); } } }
    if (this.push) this.v.addScaledVector(this.push, dt); this.v.addScaledVector(w, a * dt).multiplyScalar(Math.exp(-d * dt)); this.v.clampLength(0, max);
    if (k.home && !cabin) { const o = G.world.wayOut?.(this.p), t = o || this.homePt(), q = t.clone().sub(this.p), D = q.length(); this.homing = !!o || D > 1.4; if (this.homing) { this.v.lerp(q.divideScalar(D).multiplyScalar(Math.min(7, D * 1.2 + 1)), 1 - Math.exp(-dt * 2.4)); } } else this.homing = false;
    const dc = this.stationDist(); if (dc > 85) { const q = S.center(S.cell(0, 0, 0)).sub(this.p).normalize(); this.v.addScaledVector(q, dt * (dc - 85) * 1.2 + dt * 2); if (!this.tw) { this.tw = 1; G.note('End of the safety line', 'It pulls you back.', 'info'); } } else this.tw = 0;
    const step = this.v.length() * dt, n = Math.max(1, Math.ceil(step / .12)); let hit = 0; for (let i = 0; i < n; i++) { this.p.addScaledVector(this.v, dt / n); hit = Math.max(hit, S.push(this.p, .31, this.v), G.world.pushSite(this.p, .31, this.v)); }
    if (hit > 1.5 && G.time - (this.lh || 0) > .25) { this.lh = G.time; this.bump = Math.min(hit * .05, .3); G.snd.play('clunk', .7 + Math.random() * .3); if (hit > 6.5) G.hurt((hit - 6) * 7, 'Struck the hull too fast'); }
    const side = this.v.dot(r); this.roll = damp(this.roll, -side * .018 - k.r * .012, 5, dt); this.fov = damp(this.fov, 78 + Math.min(this.v.length(), 9) * .8 * (G.motion ?? 1) + (k.zoom ? -40 : 0), k.zoom ? 12 : 5, dt); this.bump = damp(this.bump, 0, 7, dt);
  }
  near() { let m = 9; const p = this.p; for (const H of [this.g.st, this.g.world.site?.hull]) if (H) for (const b of H.boxes) { if (b.off) continue; const x = p.x - H.off.x, y = p.y - H.off.y, z = p.z - H.off.z, dx = Math.max(b.min.x - x, 0, x - b.max.x), dy = Math.max(b.min.y - y, 0, y - b.max.y), dz = Math.max(b.min.z - z, 0, z - b.max.z); m = Math.min(m, Math.hypot(dx, dy, dz) - .31); } const s = this.g.world.site; if (s?.sdf) m = Math.min(m, s.sdf(s.loc(p)) - .31); else if (s && !s.hull) { const q = p.clone().sub(s.g.position), L = q.length(); if (L < 14) m = Math.min(m, (s.rad ? L - s.rad(q.divideScalar(L)) : L - 2) - .31); } return m; }
  stationDist() { let m = 1e9; for (const c of this.g.st.cells.values()) m = Math.min(m, Math.hypot(c.x * CELL - this.p.x, c.y * CELL - this.p.y, c.z * CELL - this.p.z)); return m; }
  homePt() { let b = null, m = 1e9; for (const c of this.g.st.cells.values()) if (c.type === 'airlock') { const q = this.g.st.center(c).addScaledVector(faceN[c.out], 3.4), d = q.distanceTo(this.p); if (d < m) { m = d; b = q; } } return b; }
  life(dt) {
    const G = this.g, S = G.st, A = S.air, amb = S.ambient(this.p), cabin = amb > .5; const bad = !cabin || A.o2 < 11 || S.pressure < 42; this.helmet = !cabin || bad; this.vis = damp(this.vis, this.helmet ? 1 : 0, 6, dt); this.breathing = cabin && !bad ? 1 : 0;
    if (this.helmet) this.o2 = Math.max(0, this.o2 - dt * (this.v.length() > 5 ? 1.25 : 1)); else { const t = Math.min(this.o2Max - this.o2, dt * 55); this.o2 += t; A.o2 -= t * .5 / 60 / S.n * .6; this.jet = Math.min(1, this.jet + dt * .3); }
    this.food = Math.max(0, this.food - dt * 100 / 1380 * G.M.use * (G.cf?.food || 1)); this.water = Math.max(0, this.water - dt * 100 / 860 * G.M.use); let dw = 6; if (cabin && !this.helmet) { const T = S.T; if (T < 14) dw = -(14 - T) * .28; if (T > 31) dw = -(T - 31) * .3; } this.warm = cl(this.warm + dw * dt, 0, 100);
    let h = 0, c = ''; const hit = (r, w) => { h -= r; c = c || w; }; if (this.helmet && this.o2 <= 0) hit(11, 'Your suit ran out of oxygen'); if (!this.helmet && A.o2 < 15) hit((15 - A.o2) * .7, 'The cabin ran out of oxygen'); if (!this.helmet && A.co2 > 2) hit((A.co2 - 2) * 1.3, 'Carbon dioxide poisoned you'); if (this.water <= 0) hit(1.1, 'You died of thirst'); if (this.food <= 0) hit(.7, 'You starved'); if (this.warm <= 0) hit(2, S.T < 15 ? 'You froze' : 'You overheated');
    if (h < 0) G.hurt(-h * dt, c, true); else if (this.food > 25 && this.water > 25) this.hp = Math.min(100, this.hp + dt * .9 * (G.cf?.heal || 1)); this.co2 = this.helmet ? 0 : cl((A.co2 - 1.1) / 1.6, 0, 1); this.hyp = this.helmet ? cl(1 - this.o2 / 25, 0, 1) : cl((16.5 - A.o2) / 6, 0, 1);
  }
}
