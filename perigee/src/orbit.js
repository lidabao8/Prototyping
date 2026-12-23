// Two-body orbits in real units: km, seconds, km/s. No drawing and no game state, so tools can test it alone.
// An orbit here is fixed by its perigee radius rp and the speed there, v. More speed at perigee raises the other side.
import { ORBIT, DEPART, BODY } from './data.js';
export function orbitOf(mu, rp, v) {
  let e = rp * v * v / mu - 1; if (Math.abs(e - 1) < 1e-4) e = e < 1 ? .9999 : 1.0001; if (e < 1e-9) e = 0; // a parabola has no finite period, so step over it
  const a = rp / (1 - e), open = e >= 1; return { mu, rp, v, e, a, open, ra: open ? Infinity : a * (1 + e), T: open ? Infinity : 2 * Math.PI * Math.sqrt(a ** 3 / mu), out: open ? Math.sqrt(-mu / a) : 0 };
}
// Place on the orbit s seconds after perigee: true anomaly nu (radians, past pi is not used) and radius r.
export function placeAt(o, s) {
  const { mu, e, a, rp } = o; if (!o.open) {
    const M0 = Math.sqrt(mu / a ** 3) * s, M = M0 - 2 * Math.PI * Math.round(M0 / (2 * Math.PI)); let E = Math.abs(M) < .5 ? M / (1 - e * .9) : M + e * Math.sin(M); E = Math.max(-Math.PI, Math.min(Math.PI, E));
    for (let i = 0; i < 30; i++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= Math.max(-.6, Math.min(.6, d)); if (Math.abs(d) < 1e-12) break; }
    return { nu: 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), r: a * (1 - e * Math.cos(E)) };
  }
  const M = Math.sqrt(mu / (-a) ** 3) * s; let H = Math.asinh(M / e); for (let i = 0; i < 60; i++) { const d = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1); H -= Math.max(-1, Math.min(1, d)); if (Math.abs(d) < 1e-12) break; }
  return { nu: 2 * Math.atan(Math.sqrt((e + 1) / (e - 1)) * Math.tanh(H / 2)), r: rp + -a * e * (Math.cosh(H) - 1) };
}
export const speedAt = (o, r) => Math.sqrt(Math.max(o.mu * (2 / r - 1 / o.a), 0)); // vis-viva
// The plan: equal pushes at the same perigee. The first apogee is chosen (BODY.apo), and that fixes the size of each push.
export function planOf(world, alt, n = DEPART.burns) {
  const B = BODY[world] || BODY.earth, { mu, R } = B, rp = R + alt, vc = Math.sqrt(mu / rp), ra = B.apo * R, v1 = Math.sqrt(2 * mu * ra / (rp * (rp + ra)));
  const dv = Math.max(v1 - vc, vc * .43 / n), legs = [orbitOf(mu, rp, vc)]; for (let i = 1; i <= n; i++) legs.push(orbitOf(mu, rp, vc + dv * i));
  return { mu, R, rp, alt, vc, dv, legs, k: legs[0].T / ORBIT, at: x => orbitOf(mu, rp, vc + dv * x) }; // k: real seconds in one second of play
}
