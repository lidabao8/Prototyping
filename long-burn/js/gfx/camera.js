'use strict';

// Camera motion. The tools of the game move a target; the camera follows it like
// a weight on a damped spring, so it never jerks and never swings past. Nothing
// here needs a browser or knows the game.

// turns, as [x, y, z, w]
const Turn = {
  // from three axes at right angles
  of(x, y, z) {
    const t = x[0] + y[1] + z[2]; let q;
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; } else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
    const l = Math.hypot(...q); return q.map((v) => v / l);
  },
  axes([x, y, z, w]) { return [[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]]; },
  mul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; },
  back(q) { return [-q[0], -q[1], -q[2], q[3]]; },
  // as an axis times an angle, the short way round
  log(q) { const k = q[3] < 0 ? -1 : 1, s = Math.hypot(q[0], q[1], q[2]), a = s < 1e-12 ? 2 : 2 * Math.atan2(s, q[3] * k) / s; return [q[0] * k * a, q[1] * k * a, q[2] * k * a]; },
  exp(v) { const a = Math.hypot(v[0], v[1], v[2]), s = a < 1e-9 ? 0.5 : Math.sin(a / 2) / a, q = [v[0] * s, v[1] * s, v[2] * s, Math.cos(a / 2)], l = Math.hypot(...q); return q.map((x) => x / l); },
  // part of the way from a to b
  mix(a, b, k) { return this.mul(this.exp(this.log(this.mul(b, this.back(a))).map((v) => v * k)), a); },
};

// a number, or a list of them, drawn to a target. w is how stiff the spring is;
// the step is exact, so it does not depend on the frame rate
const Spring = {
  one(s, k, to, w, dt) { const e = s[k] - to, v = s['v_' + k] || 0, a = v + w * e, x = Math.exp(-w * dt); s[k] = to + (e + a * dt) * x; s['v_' + k] = (v - w * a * dt) * x; return s[k]; },
  turn(s, to, w, dt) { const e = Turn.log(Turn.mul(s.q, Turn.back(to))), v = s.w, x = Math.exp(-w * dt), n = [0, 0, 0]; for (let i = 0; i < 3; i++) { const a = v[i] + w * e[i]; n[i] = (e[i] + a * dt) * x; v[i] = (v[i] - w * a * dt) * x; } s.q = Turn.mul(Turn.exp(n), to); },
};

// stiffness for each choice in the settings; 0 follows the hand exactly
const CAMERA = { STIFF: [0, 45, 24, 12], smooth: 2, turn: 1 };

// the camera on a world. The target is { u, f, d, p } as in MapView
class Follow {
  constructor(c, h) { this.q = Follow.frame(c); this.w = [0, 0, 0]; this.d = Math.log(c.d); this.p = c.p; this.h = h; this.lift = 0; }
  static frame(c) { return Turn.of(U3.cross(c.u, c.f), c.u, c.f); }
  // over(u) is the height of the ground. Its bumps are averaged over a patch that
  // grows with the distance, so the view does not shake while it slides along
  step(c, dt, over, R) {
    const w = CAMERA.STIFF[CAMERA.smooth], to = Follow.frame(c), was = this.see();
    if (w) { Spring.turn(this, to, w, dt); Spring.one(this, 'd', Math.log(c.d), w, dt); Spring.one(this, 'p', c.p, w, dt); } else { this.q = to; this.w = [0, 0, 0]; this.d = Math.log(c.d); this.p = c.p; }
    const s = this.see(), k = Math.max(1.2, s.d * 0.16) / R; Spring.one(this, 'h', Follow.ground(over, s.u, s.f, k), 5, dt);
    this.moving = U3.dot(was.u, s.u) < 1 - 1e-11 || U3.dot(was.f, s.f) < 1 - 1e-9 || Math.abs(was.d / s.d - 1) > 1e-5 || Math.abs(was.p - s.p) > 1e-5;
  }
  static ground(over, u, f, k) { const r = U3.cross(f, u); let s = over(u) * 2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i & 1 ? k : k * 0.55, x = Math.cos(a) * q, y = Math.sin(a) * q; s += over(U3.norm([0, 1, 2].map((j) => u[j] + r[j] * x + f[j] * y))); } return s / 10; }
  // hills lift the whole view, eye and aim together, so its angle stays the same
  clear(need, floor, dt) { const to = Math.max(0, need); Spring.one(this, 'lift', to, to > this.lift ? 11 : 2.5, dt); if (this.lift < floor) { this.lift = floor; this.v_lift = Math.max(0, this.v_lift); } if (this.lift < 1e-4) this.lift = 0; }
  see() { const [, u, f] = Turn.axes(this.q); return { u, f, d: Math.exp(this.d), p: this.p }; }
}

// from one whole picture to another: { p, r, u, b } place, right, up, back
class Passage {
  constructor(from, T) { this.from = from; this.t = 0; this.T = T || 0.9; this.q = Turn.of(from.r, from.u, from.b); }
  step(dt) { this.t += dt / this.T; return this.t < 1; }
  to(c) {
    const k = U.smooth(this.t), a = this.from.p, b = c.p, la = Math.hypot(...a), lb = Math.hypot(...b), n = U3.norm([0, 1, 2].map((i) => a[i] / la * (1 - k) + b[i] / lb * k)), l = la * Math.pow(lb / la, k), [r, u, z] = Turn.axes(Turn.mix(this.q, Turn.of(c.r, c.u, c.b), k));
    return Object.assign({}, c, { p: U3.mul(n, l), r, u, b: z });
  }
}
