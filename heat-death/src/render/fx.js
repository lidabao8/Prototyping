// Short-lived light: sparks, gas, molten metal and flashes. All of it is drawn with the streak mesh of the view.
import { heatOf } from './view.js';
const R = Math.random;
export class Fx {
  constructor(view) { this.v = view; this.p = []; this.flashes = []; this.rings = []; this.dust = []; this.shake = 0; this.hit = 0; }
  clear() { this.p.length = 0; this.flashes.length = 0; this.rings.length = 0; this.dust.length = 0; this.shake = 0; this.hit = 0; }
  // t: life, h: first heat, w: width, l: streak length in seconds of travel, g: growth of width per second
  add(x, y, z, vx, vy, vz, t, h, w, l = 0, g = 0, soft = 2) { if (this.p.length < 3600) this.p.push({ x, y, z, vx, vy, vz, t, T: t, h, w, l, g, soft }); }
  flash(x, y, vx, vy, t, w, h, light) { this.flashes.push({ x, y, vx, vy, t, T: t, w, h, light }); }
  sparks(x, y, vx, vy, n, speed, life, h, dir = null, cone = 6.3) {
    for (let i = 0; i < n; i++) { const a = dir == null ? R() * 6.283 : dir + (R() - 0.5) * cone, s = speed * (0.2 + R() * R() * 1.2), up = (R() - 0.5) * speed * 0.8; this.add(x, y, 0, vx + Math.cos(a) * s, vy + Math.sin(a) * s, up, life * (0.3 + R()), h * (0.5 + R()), 0.012 + R() * 0.012, 0.08); }
  }
  gas(x, y, vx, vy, n, speed, life, h, w) { for (let i = 0; i < n; i++) { const a = R() * 6.283, s = speed * Math.sqrt(R()); this.add(x, y, (R() - 0.5) * w, vx + Math.cos(a) * s, vy + Math.sin(a) * s, (R() - 0.5) * s * 0.5, life * (0.5 + R() * 0.8), h * (0.4 + R() * 0.8), w * (0.5 + R()), 0, w * 1.1, 1.6); } }
  event(e, me) {
    const s = e.ship;
    if (e.type === 'shot') {
      this.flash(e.x, e.y, s.vx, s.vy, 0.16, 0.34, 2.6, 0.9); this.sparks(e.x, e.y, s.vx, s.vy, 10, 1.6, 0.35, 1.6, Math.atan2(e.ay, e.ax), 0.7); this.gas(e.x, e.y, s.vx + e.ax * 0.5, s.vy + e.ay * 0.5, 4, 0.3, 0.7, 0.5, 0.09);
      if (s === me) this.shake = Math.max(this.shake, 0.25);
    } else if (e.type === 'dart') this.gas(e.x, e.y, s.vx, s.vy, 4, 0.2, 0.8, 0.12, 0.07);
    else if (e.type === 'hit') {
      this.flash(e.x, e.y, e.vx, e.vy, 0.3, 0.75, 3.4, 2.2); this.sparks(e.x, e.y, e.vx, e.vy, 42, 1.5, 1.1, 2.0); this.gas(e.x, e.y, e.vx, e.vy, 7, 0.4, 1.4, 0.35, 0.12);
      if (s === me) { this.shake = 1; this.hit = 1; }
    } else if (e.type === 'boom') {
      const z = e.size;
      this.flash(e.x, e.y, e.vx, e.vy, 0.25 + z * 0.14, 0.6 * z + 0.2, 2.6 + z * 0.4, 2 * z * z); this.sparks(e.x, e.y, e.vx, e.vy, Math.round(20 + 50 * z), 0.7 + 0.7 * z, 0.8 + z * 0.9, 2.2); this.gas(e.x, e.y, e.vx, e.vy, Math.round(8 + 12 * z), 0.35 + 0.4 * z, 1.2 + z * 1.3, 0.3, 0.1 + 0.09 * z);
      if (e.src === 'ship') { this.rings.push({ x: e.x, y: e.y, vx: e.vx, vy: e.vy, t: 0, T: 2.2, z }); if (me) { const d = Math.hypot(e.x - me.x, e.y - me.y); this.shake = Math.max(this.shake, Math.min(1, 6 / (d + 2))); } }
    } else if (e.type === 'cast') { const b = e.block; this.sparks(b.x, b.y, b.vx, b.vy, 26, 0.5, 1.4, 1.4); this.flash(b.x, b.y, b.vx, b.vy, 0.3, 0.5, 2, 1); if (s === me) this.shake = Math.max(this.shake, 0.3); }
    else if (e.type === 'radhit') { this.sparks(s.x, s.y, s.vx, s.vy, 14, 0.8, 1.2, 1.2); }
    else if (e.type === 'bump') { this.sparks(s.x, s.y, s.vx, s.vy, 16, 0.7, 0.8, 0.8); if (s === me) { this.shake = Math.min(1, e.v * 2); this.hit = Math.min(1, e.v); } }
  }
  update(dt, cam) {
    const v = this.v;
    this.shake *= Math.exp(-dt * 6); this.hit *= Math.exp(-dt * 5);
    let j = 0;
    for (const p of this.p) {
      p.t -= dt; if (p.t <= 0) continue; this.p[j++] = p;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.w += p.g * dt;
      const k = p.t / p.T, h = p.h * k * k;
      if (h < 0.004) continue;
      if (p.l) v.streak(p.x - (p.vx - (p.fx || 0)) * p.l, p.y - p.vy * p.l, p.z - p.vz * p.l, p.x, p.y, p.z, p.w, h, 1.6, 0.8); else v.dot(p.x, p.y, p.z, p.w, h, p.soft);
    }
    this.p.length = j;
    for (const f of this.flashes) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; const k = Math.max(0, f.t / f.T); v.dot(f.x, f.y, 0.1, f.w * (1.25 - k * 0.25), f.h * k * k, 2.4); v.light(f.x, f.y, 0.5, f.light * k); }
    this.flashes = this.flashes.filter(f => f.t > 0);
    for (const r of this.rings) { r.t += dt; r.x += r.vx * dt; r.y += r.vy * dt; const k = r.t / r.T, rad = r.z * 2.4 * Math.pow(k, 0.55), h = 0.7 * (1 - k) ** 2; const n = 72, W = 0.03 + 0.09 * k, g = Math.min(0.49, W / (rad * 6.283 / n + 1e-4) * 0.55); for (let i = 0; i < n; i++) { const a = (i + g) / n * 6.283, b = (i + 1 - g) / n * 6.283; v.streak(r.x + Math.cos(a) * rad, r.y + Math.sin(a) * rad, 0, r.x + Math.cos(b) * rad, r.y + Math.sin(b) * rad, 0, W, h * (0.62 + 0.2 * Math.sin(i * 0.61) + 0.12 * Math.sin(i * 1.93)), 1.2); } }
    this.rings = this.rings.filter(r => r.t < r.T);
  }
  // Cold specks give a sense of speed, because there are no stars to do it.
  specks(cx, cy, W, vx, vy, dt) {
    const n = 150, S = W * 1.5;
    while (this.dust.length < n) this.dust.push([R(), R(), R()]);
    const l = 0.05;
    for (const d of this.dust) {
      const dep = 0.35 + d[2] * 0.9; let x = (d[0] * S - cx * dep) % S, y = (d[1] * S - cy * dep) % S; if (x < 0) x += S; if (y < 0) y += S; x += cx - S / 2; y += cy - S / 2;
      this.v.streak(x - vx * l * dep, y - vy * l * dep, -1, x, y, -1, W * 0.0003, 0.035 + 0.05 * d[2], 1, 0.8);
    }
  }
}
export { heatOf };
