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
// at(x): the orbit after x burns. stage(x): 0 around the world itself, 1 around its parent. Rof(x): radius of the body that the orbit goes around.
export function planOf(world, alt, n = DEPART.burns) {
  const B = BODY[world] || BODY.earth; if (B.parent) return moonPlan(B, alt, n); const { mu, R } = B, rp = R + alt, vc = Math.sqrt(mu / rp), ra = B.apo * R, v1 = Math.sqrt(2 * mu * ra / (rp * (rp + ra)));
  const dv = Math.max(v1 - vc, vc * .43 / n), legs = [orbitOf(mu, rp, vc)]; for (let i = 1; i <= n; i++) legs.push(orbitOf(mu, rp, vc + dv * i));
  return { mu, R, rp, alt, vc, dv, legs, k: legs[0].T / ORBIT, th: B.th ?? Math.PI, at: x => orbitOf(mu, rp, vc + dv * x), stage: () => 0, Rof: () => R }; // k: real seconds in one second of play. th: angle of the perigee in the orbit plane of the station
}
// From a moon. Burn 1 leaves the moon against its motion, so the station falls to the perigee of the planet, inside the rings. Burns 2 and 3 are there.
// Directions are among the stars: y is the pole of the planet and of the moon's orbit. The station's orbit plane holds x and is tilted by INC.
export const INC = 51.6 * Math.PI / 180;
const D3 = (a, x, b, y) => [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y];
export const planeDir = th => [Math.cos(th), Math.sin(th) * Math.sin(INC), -Math.sin(th) * Math.cos(INC)]; // away from the planet, at the angle th of the station's orbit
export const moonDir = l => [Math.cos(l), 0, -Math.sin(l)], moonGo = l => [-Math.sin(l), 0, -Math.cos(l)]; // place and motion of the moon at its longitude l
function moonPlan(B, alt, n) {
  const G = BODY[B.parent], { mu, R } = B, rp = R + alt, vc = Math.sqrt(mu / rp), am = B.orbit * G.R, vm = Math.sqrt(G.mu / am), gp = B.low * G.R, i = B.tilt * Math.PI / 180, a = (gp + am) / 2, va = Math.sqrt(G.mu * (2 / am - 1 / a)), vp = va * am / gp;
  const back = vm - va * Math.cos(i), rise = va * Math.sin(i), vi = Math.hypot(back, rise), dv = Math.sqrt(vi * vi + 2 * mu / rp) - vc, at = x => x < 1 - 1e-6 ? orbitOf(mu, rp, vc + dv * x) : orbitOf(G.mu, gp, vp + dv * (x - 1)), legs = [at(0), at(1)]; for (let q = 2; q <= n; q++) legs.push(at(q));
  // The speed that is left far from the moon must lie in the station's orbit plane. That fixes the place of burn 1 (th) and the longitude of the moon (lam).
  const t8 = Math.asin(rise / vi / Math.sin(INC)), e = 1 + rp * vi * vi / mu, th = t8 - Math.acos(-1 / e), lam = Math.atan2(Math.cos(t8), -Math.sin(t8) * Math.cos(INC)), k = legs[0].T / ORBIT;
  const p = moonDir(lam).map(q => -q), g = moonGo(lam), q = D3(g, -Math.cos(i), [0, 1, 0], -Math.sin(i)); // axes of the orbits around the planet: p to the perigee, q along the motion there
  const out = Math.sqrt((vm + Math.sqrt((vc + dv) ** 2 - 2 * mu / rp)) ** 2), far = orbitOf(G.mu, am, out); // the other way: the same push along the moon's motion
  return { mu, R, rp, alt, vc, dv, legs, k, th, lam, at, vi, am, gp, vm, G, p, q, open: (Math.SQRT2 - 1) * vc / dv, fall: legs[1].T / 2, month: 2 * Math.PI * Math.sqrt(am ** 3 / G.mu), other: far, stage: x => x < 1 - 1e-6 ? 0 : 1, Rof: x => x < 1 - 1e-6 ? R : G.R };
}
