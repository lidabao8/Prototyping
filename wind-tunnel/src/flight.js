// Flight in the vertical plane. Real units: metres, seconds, newtons, radians. z points up, the craft flies along +x.
import { Section } from './solver.js';
const PI = Math.PI, rad = PI / 180, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;

export const AIR = {
  sea: { rho: 1.225, mu: 1.81e-5, g: 9.81, name: 'Sea level' },
  high: { rho: 0.74, mu: 1.63e-5, g: 9.81, name: '5,000 m up' },
  mars: { rho: 0.017, mu: 1.1e-5, g: 3.71, name: 'Mars' },
};

/** Coefficients of a section over the whole circle, for a few Reynolds numbers. */
export class Polar {
  constructor(shape, res, flap = 0, quick = false) {
    this.sec = shape instanceof Section ? shape : new Section(shape); this.res = res; this.al = []; this.t = [];
    for (let a = -180; a < -34; a += 6) this.al.push(a); for (let a = -34; a <= 34; a++) this.al.push(a); for (let a = 40; a <= 180; a += 6) this.al.push(a); if (this.al.at(-1) < 180) this.al.push(180);
    this.sep = [];
    for (const re of res) {
      const raw = this.al.map(a => quick && Math.abs(a) < 34 && a % 3 ? null : this.sec.at(a * rad, re)), n = raw.length;
      if (quick) { // while dragging: every third degree, and a blend between
        const known = raw.map((r, i) => r ? i : -1).filter(i => i >= 0), mix = (a, b, t) => { const o = {}; for (const k of ['cl', 'cd', 'cm', 'w', 'fu', 'fl']) o[k] = lerp(a[k], b[k], t); if (a.parts?.att && b.parts?.att) o.parts = { S: mix(a.parts.S, b.parts.S, t), att: mix(a.parts.att, b.parts.att, t) }; return o; };
        for (let q = 1; q < known.length; q++) for (let i = known[q - 1] + 1; i < known[q]; i++) raw[i] = mix(raw[known[q - 1]], raw[known[q]], (this.al[i] - this.al[known[q - 1]]) / (this.al[known[q]] - this.al[known[q - 1]]));
      }
      const W = raw.map(r => r.w);
      // The share of attached flow comes from a search and can jump. Take the middle of five neighbours, then a light average.
      const med = W.map((w, i) => { if (Math.abs(this.al[i]) > 30) return w; const v = []; for (let k = -2; k <= 2; k++) v.push(W[i + k]); return v.sort((a, b) => a - b)[2]; });
      const ws = med.map((w, i) => Math.abs(this.al[i]) > 30 ? w : (med[i - 1] + 2 * w + med[i + 1]) / 4);
      this.t.push(raw.map((r, i) => { const P = r.parts, w = ws[i]; return P ? [lerp(P.S.cl, P.att.cl, w), Math.max(.003, lerp(P.S.cd, P.att.cd, w)), lerp(P.S.cm, P.att.cm, w), w] : [r.cl, r.cd, r.cm, r.w]; }));
      this.sep.push(raw.map(r => [r.fu, r.fl]));
    }
    this.deg = flap; if (flap) this.lower(flap);
    this.finish();
  }
  /** Flap model: more lift at every angle, an earlier stall, more drag and a nose-down push. From section tests of plain flaps. */
  lower(deg) {
    const d = deg * rad, gain = 2 * PI * .62 * d * lerp(.78, .5, clamp((deg - 10) / 35, 0, 1)), sh = deg * .1 * rad;
    this.t = this.t.map(T => { const g = this.pick(T); return this.al.map((a, i) => { if (Math.abs(a) > 60) return T[i]; const c = g(a * rad + sh), k = lerp(.35, 1, clamp(c[3] * 1.15, 0, 1)) * Math.max(0, 1 - Math.abs(a) / 70); return [c[0] + (gain - .1 / rad * sh * c[3]) * k, c[1] + .055 * (deg / 40) ** 1.5 + .02 * k * d, c[2] - .2 * gain * k, c[3]]; }); });
  }
  idx(a) {
    const d = a / rad; if (d >= -34 && d <= 34) { const o = this.al.indexOf(-34), i = Math.min(Math.floor(d + 34), 67); return [o + i, d + 34 - i]; }
    let i = 0; while (i < this.al.length - 2 && this.al[i + 1] < d) i++; return [i, (d - this.al[i]) / (this.al[i + 1] - this.al[i])];
  }
  /** How freely the air slides along each outline point in the live view: 1 before it lets go, 0 after. */
  slip(a, re) {
    const n = this.sec.N - 1, o = new Float32Array(n), nose = this.sec.N >> 1, w = this.get(a, re, {}).w, up = a > this.zero, d = Math.abs(a - this.zero) / rad;
    const main = d > 34 ? 0 : clamp((w - .3) / .66, 0, 1) ** .8, [i] = this.idx(a), sp = this.sep[Math.min(1, this.sep.length - 1)][i] || [1, 1], oth = up ? sp[1] ?? 1 : sp[0] ?? 1;
    for (let k = 0; k < n; k++) { const x = this.sec.p[k][0], top = k < nose, lim = top === up ? main >= .99 ? 1.1 : main : Math.max(oth >= .99 ? 1.1 : oth, .0); const t = clamp((lim + .04 - x) / .1, 0, 1); o[k] = t * t * (3 - 2 * t); }
    return o;
  }
  /** outline for the live view, without the doubled tail point */
  get line() { return this._line ||= this.sec.p.slice(0, -1); }
  pick(T) { return a => { const [i, f] = this.idx(clamp(a, -PI, PI)); return T[i].map((v, q) => lerp(v, T[i + 1][q], f)); }; }
  finish() {
    const T = this.t[this.t.length >> 1]; let k = this.al.indexOf(0);
    // the peak is the highest point before the lift falls by more than 0.07, so a late second rise does not count
    for (let j = k; j < this.al.length && this.al[j] <= 30; j++) { if (T[j][0] > T[k][0]) k = j; else if (T[k][0] > .35 && T[j][0] < T[k][0] - .07) break; }
    this.clmax = T[k][0]; this.stall = this.al[k] * rad;
    let z = this.al.indexOf(0); while (z > 1 && T[z][0] > 0) z--; while (z < this.al.length - 2 && T[z + 1][0] < 0) z++; this.zero = lerp(this.al[z], this.al[z + 1], clamp(-T[z][0] / (T[z + 1][0] - T[z][0] || 1), 0, 1)) * rad;
  }
  /** the angle that gives this lift, below the stall */
  angle(cl) {
    const T = this.t[Math.min(1, this.t.length - 1)], z = this.al.indexOf(Math.floor(this.zero / rad)); const up = cl >= 0 ? 1 : -1;
    for (let i = z; i > 0 && i < this.al.length - 1; i += up) { const a = T[i][0], b = T[i + up][0]; if ((a - cl) * (b - cl) <= 0 && a !== b) return (this.al[i] + up * (cl - a) / (b - a)) * rad; if (Math.abs(this.al[i]) > 28 || up > 0 && this.al[i] * rad >= this.stall) return this.al[i] * rad; } return this.zero;
  }
  get(a, re, o = {}) {
    while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI;
    const [i, f] = this.idx(a); let k = 0; const R = this.res; while (k < R.length - 2 && re > R[k + 1]) k++;
    const g = R.length > 1 ? clamp(Math.log(re / R[k]) / Math.log(R[k + 1] / R[k]), 0, 1) : 0, A = this.t[k], B = this.t[Math.min(k + 1, R.length - 1)];
    const m = q => lerp(lerp(A[i][q], A[i + 1][q], f), lerp(B[i][q], B[i + 1][q], f), g);
    o.cl = m(0); o.cd = m(1); o.cm = m(2); o.w = m(3); return o;
  }
}

/** The craft. `kit` holds the airframe, the drawn shape is its wing. */
export function makePolars(shape, kit, air) {
  const V = kit.V, re = v => air.rho * v * kit.chord / air.mu;
  const res = [re(V * .55), re(V), re(V * 2)];
  const sec = new Section(shape); return (kit.flaps || [0]).map(d => new Polar(sec, res, d));
}

export class Flight {
  constructor({ kit, polars, air = AIR.sea, world, start, cg = null, seed = 1 }) {
    Object.assign(this, { kit, polars, air, world, seed });
    this.x = start.x || 0; this.z = start.z ?? 0; this.t = 0;
    const g = (start.gamma || 0) * rad; this.vx = (start.v || 0) * Math.cos(g); this.vz = (start.v || 0) * Math.sin(g);
    this.th = (start.pitch ?? start.gamma ?? 0) * rad; this.q = 0; this.S = kit.span * kit.chord; this.AR = kit.span / kit.chord;
    this.cg = cg ?? kit.cg ?? .25; this.fuel = kit.fuel || 0; this.mass0 = kit.mass; this.thr = start.thr ?? 0; this.stick = 0; this.ref = this.th; this.trim = 0; this.el = 0; this.flap = start.flap || 0; this.flapPos = this.flap;
    this.brake = false; this.slip = 0; this.assist = true; this.auto = null; this.ai = 0; this.dead = null; this.landed = false; this.engine = kit.power || kit.thrust ? 1 : 0; this.engineOut = false; this.gmax = 1; this.gn = 1; this.stalls = 0; this.stallT = 0; this.onGround = false; this.touch = null; this.path = [];
    if (start.ground) { this.z = world.ground(this.x) + kit.gear; this.th = this.ref = (kit.sit || 0) * rad; this.onGround = true; }
    this.co = {}; this.lift = this.drag = 0; this.al = 0; this.V = Math.hypot(this.vx, this.vz); this.wing();
  }
  get mass() { return this.mass0 + this.fuel; }
  get height() { return this.z - this.kit.gear - this.world.ground(this.x); }
  coef(a, re) {
    const F = this.flapPos, n = this.polars.length; if (n === 1 || F <= 0) return this.polars[0].get(a, re, this.co);
    const i = Math.min(n - 2, Math.floor(F)), f = F - i, p = this.polars[i].get(a, re, {}), q = this.polars[i + 1].get(a, re, {}), o = this.co;
    for (const k of ['cl', 'cd', 'cm', 'w']) o[k] = lerp(p[k], q[k], f); return o;
  }
  get polar() { return this.polars[Math.round(this.flapPos)] || this.polars[0]; }
  wing() {
    const k = this.kit, A = this.air, w = this.world.wind(this.x, this.z, this.t), ax = this.vx - w[0], az = this.vz - w[1], V = Math.hypot(ax, az);
    this.V = V; this.wx = w[0]; this.wz = w[1]; const ga = Math.atan2(az, ax); this.ga = ga;
    let a = this.th - ga; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; this.ab = a;
    const aw = a + (k.incidence || 0) * rad, ae = aw - this.ai; this.al = ae; this.aw = aw;
    this.re = A.rho * V * k.chord / A.mu; return this.coef(ae, Math.max(this.re, 200));
  }
  step(dt) { const n = this.kit.fast ? Math.ceil(dt * 1440 - 1e-6) : 1; for (let i = 0; i < n; i++) this.tick(dt / n); }
  tick(dt) {
    if (this.dead) return; const k = this.kit, A = this.air, c = this.wing(), V = this.V, qd = .5 * A.rho * V * V, g = A.g;
    this.t += dt; this.flapPos += clamp(this.flap - this.flapPos, -dt * .8, dt * .8);
    // lifting line: the wing tips turn the air down. Near the ground they can do it less.
    const h = Math.max(0, this.height) + k.gear * .6, gr = (16 * h / k.span) ** 2, phi = this.kit.twoD ? 0 : gr / (1 + gr);
    const e = k.e || .85, aiT = clamp(c.cl / (PI * this.AR * e) * phi, -.2, .2); this.ai += (aiT - this.ai) * Math.min(1, dt * 25 * (k.fast || 1));
    const cdi = c.cl * this.ai, L = qd * this.S * c.cl, D = qd * (this.S * (c.cd + cdi) + (k.body || 0) + (this.flapPos * (k.flapDrag || 0)) + this.slip * (k.slip || (k.body || 0) * 2.6));
    this.L = L; this.D = D; this.cdi = cdi;
    this.slip += clamp((this.brake && !this.onGround ? 1 : 0) - this.slip, -dt * 3, dt * 3);
    // controls
    let el = 0, M = 0, Lt = 0;
    if (k.tail) {
      const T = k.tail, spd = clamp(V / k.V, .35, 2), fa = k.fast || 1;
      if (this.auto) this.auto(this, dt);
      if (this.assist || this.auto) {
        if (!this.auto) { this.ref += this.stick * (k.rate || 32) * rad * dt; this.ref = clamp(this.ref, this.th - 18 * rad, this.th + 18 * rad); }
        const er = this.ref - this.th; this.trim = clamp(this.trim + er * dt * 2.2 * fa / spd, -.35, .35); el = clamp(3.2 * er / spd - 1.1 / fa * this.q / spd + this.trim, -.45, .45);
      } else el = this.stick * .4 + this.trim;
      this.el += (el - this.el) * Math.min(1, dt * 18 * fa);
      const eps = 2 * this.ai, at = clamp(this.ab - eps + (T.set ?? -1.5) * rad + this.q * T.arm / Math.max(V, 4), -.35, .35) - .55 * this.el;
      Lt = qd * T.area * clamp(4.1 * at, -1.25, 1.25); M -= Lt * T.arm * Math.cos(clamp(this.ab, -1.2, 1.2));
      // damping of the body and wing
      M -= qd * this.S * k.chord * (.9 * this.q * k.chord / Math.max(2 * V, 4));
    } else M -= qd * this.S * k.chord * ((k.damp || 1.1) * this.q * k.chord / Math.max(2 * V, 1));
    const cn = c.cl * Math.cos(this.al) + c.cd * Math.sin(this.al);
    M += qd * this.S * k.chord * (c.cm + (this.cg - .25) * cn);
    // engine
    let F = 0; const eng = this.engineOut || (k.fuel && this.fuel <= 0) ? 0 : this.engine;
    if (k.power) F = Math.min(k.thrust, .78 * k.power / Math.max(V, 1)) * this.thr * eng * (A.rho / 1.225 || 1) ** (k.boost ? 0 : 1);
    else if (k.thrust) F = k.thrust * this.thr * eng;
    if (k.fuel && eng) this.fuel = Math.max(0, this.fuel - (k.burn * (.08 + .92 * this.thr)) * dt);
    this.F = F;
    const cg = Math.cos(this.ga), sg = Math.sin(this.ga), ct = Math.cos(this.th), st = Math.sin(this.th), m = this.mass;
    let fx = F * ct - D * cg - (L + Lt) * sg, fz = F * st - D * sg + (L + Lt) * cg - m * g;
    // wheels
    const G = this.world, gz = G.ground(this.x), sl = Math.atan2(G.ground(this.x + 1) - G.ground(this.x - 1), 2); this.onGround = false;
    if (k.wheels) for (const [wx, wz] of k.wheels) {
      const px = this.x + wx * ct + wz * st, pz = this.z + wx * st - wz * ct, d = G.ground(px) - pz;
      if (d > 0) {
        const vz = this.vz + this.q * wx * ct - this.vx * Math.tan(sl), wt = m * g / k.wheels.length;
        const c0 = .055 * k.gear, we = wt * Math.max(1, 6 / g), N = clamp(we * d / c0 - vz * we * 1.1 / Math.sqrt(9.8 * c0), 0, we * 14); this.onGround = true;
        if (!this.touch || this.t - this.lastG > 1.2) { this.touch = { vz: -vz, x: this.x, t: this.t, th: this.th }; this.hit(-vz, sl); if (this.dead) return; } this.lastG = this.t;
        const mu = (G.rough && G.rough(px) || .025) + (this.brake ? k.grip || .32 : 0), fr = -Math.sign(this.vx) * Math.min(mu * N, Math.abs(this.vx) * m * 4);
        fx += fr - N * Math.sin(sl); fz += N * Math.cos(sl); M += N * (wx * ct + wz * st) + fr * wz * .6;
      }
    } else if (this.z - k.gear <= gz) { this.z = gz + k.gear; this.hit(-this.vz, sl); if (!this.dead) { this.landed = true; this.dead = 'down'; } return; }
    // structure hits the ground
    if (k.wheels && this.z - k.gear * .35 < gz) return this.crash('It hit the ground.');
    if (k.wheels && this.onGround && (this.th < -12 * rad || this.th > 24 * rad)) return this.crash(this.th < 0 ? 'The nose dug in.' : 'The tail hit the ground.');
    if (G.water && this.z - k.gear * .4 < G.water) return this.crash('It went into the water.');
    const o = G.hit && G.hit(this.x, this.z, k); if (o) return this.crash(o);
    this.gn = (fz + m * g) * Math.cos(this.th) / (m * g) - fx * Math.sin(this.th) / (m * g); this.gmax = Math.max(this.gmax, Math.abs(this.gn));
    if (k.glimit && Math.abs(this.gn) > k.glimit && !this.onGround) return this.crash('The wing broke at ' + Math.abs(this.gn).toFixed(1) + ' g.');
    this.vx += fx / m * dt; this.vz += fz / m * dt; const I = k.inertia || m * (k.length || 2) ** 2 * .06; this.q = clamp(this.q + M / I * dt, -9 * (k.fast || 1), 9 * (k.fast || 1));
    if (this.onGround) this.q *= 1 - Math.min(1, dt * 3);
    this.x += this.vx * dt; this.z += this.vz * dt; this.th += this.q * dt; if (this.th > PI) { this.th -= 2 * PI; this.ref -= 2 * PI; } if (this.th < -PI) { this.th += 2 * PI; this.ref += 2 * PI; }
    if (c.w < .55 && V > 3 && !this.onGround && (this.al > this.polar.stall + .02 || this.al < Math.max(-this.polar.stall * 1.1, this.polar.zero - 10 * rad))) { if (this.stallT === 0) this.stalls++; this.stallT = .6; } else this.stallT = Math.max(0, this.stallT - dt);
    if (!isFinite(this.x + this.z + this.th)) this.crash('It came apart.');
  }
  hit(v, slope) { const k = this.kit, lim = k.sink || 3.2; if (v > lim) this.crash('It came down at ' + v.toFixed(1) + ' m/s. The gear takes ' + lim.toFixed(1) + '.'); else if (Math.abs(slope) > .3 && this.V > 6) this.crash('The ground is too steep there.'); }
  crash(why) { this.dead = 'crash'; this.why = why; }
}

/** Speed for the flattest glide, from the wing's own numbers. */
export function bestGlide(f) {
  const P = f.polars[0], k = f.kit, S = f.S, r = f.air.rho, W = f.mass * f.air.g, o = {}; let best = 0, V = 0, a0 = 0;
  for (let a = P.zero / rad + 1; a < P.stall / rad - .5; a += .5) { const c = P.get(a * rad, f.air.rho * k.V * k.chord / f.air.mu, o), cd = c.cd + c.cl * c.cl / (PI * f.AR * (k.e || .85)) + (k.body || 0) / S, q = c.cl / cd; if (q > best) { best = q; V = Math.sqrt(2 * W / (r * S * c.cl)); a0 = a * rad; } }
  return { ratio: best, V, al: a0 };
}

/** The test pilot. Flies a list of legs without knowing more than a careful person would. */
export function pilot(legs, opt = {}) {
  let i = 0, flare = false, from = -1, bg = null, fx = 0, fz = 0;
  return (f, dt) => {
    const k = f.kit, P = f.polar, leg = legs[Math.min(i, legs.length - 1)], W = f.mass * f.air.g, S = f.S, r = f.air.rho;
    const amax = P.stall - (opt.margin ?? 2.6) * rad, vs = Math.sqrt(2 * W / (r * S * Math.max(.3, P.clmax * .93)));
    bg ||= bestGlide(f); const vref = v => v || vs * 1.35; let gam = 0, thr = null, want = leg.v;
    if (leg.flap !== undefined) f.flap = Math.min(leg.flap, f.polars.length - 1);
    f.brake = false;
    if (leg.do === 'takeoff') {
      thr = 1; const vr = vs * (leg.rot || 1.12); if (f.V < vr) { f.ref = (leg.roll ?? k.sit ?? 0) * rad; f.thr = 1; return; }
      gam = (leg.climb || 7) * rad; if (f.V < vs * 1.2) gam = Math.min(gam, 4 * rad); if (f.height > (leg.to || 15)) i++;
    } else if (leg.do === 'go') {
      if (from !== i) { from = i; fx = f.x; fz = f.z; }
      const dx = leg.x - f.x; if (dx < 0) { i++; return; }
      // follow the straight line from the last leg to this one
      const look = Math.min(dx, Math.max(leg.look || 60, f.V * (k.fast ? .1 : 1.6))), u = clamp((f.x + look - fx) / Math.max(1e-6, leg.x - fx), 0, 1);
      const z = leg.agl ? f.world.ground(f.x + look) + leg.agl : lerp(fz, leg.z, leg.up ? 1 : u);
      gam = clamp(Math.atan2(z - f.z, look + 1e-3), -(leg.dive || 25) * rad, 40 * rad);
      const v = vref(leg.v); thr = clamp(.5 + (v - f.V) / k.V * 4 + Math.max(0, gam) * 2.4, 0, 1); if (!f.kit.thrust || f.engineOut) thr = 0;
      if (f.V < vs * 1.18) gam = Math.min(gam, (f.V / vs - 1.12) * .6);
    } else if (leg.do === 'glide') {
      if (f.x > leg.x) { i++; return; } thr = 0; const v = leg.v || Math.max(bg.V, vs * 1.12); gam = -1 / bg.ratio + clamp((f.V - v) / v * .7, -.2, .15);
      const h = f.height, fl = Math.max(2.2, -f.vz * 1.7); if (h < fl) gam = -clamp(h / fl, .1, 1) * .04;
      if (f.onGround) { f.brake = true; f.ref = (k.sit || 0) * rad; f.thr = 0; return; }
    } else if (leg.do === 'land') {
      const eng0 = f.kit.thrust && !f.engineOut, h = f.height, dx = leg.x - f.x, v = eng0 ? vs * (leg.k || 1.3) : Math.max(bg.V, vs * 1.2);
      if (f.onGround) { f.thr = 0; f.brake = true; f.ref = (k.sit || 0) * rad; return; }
      const slope = clamp(Math.atan2(h > 25 ? f.z - k.gear - f.world.ground(leg.x) : h, Math.max(dx, 1)), 2.5 * rad, 15 * rad), flh = Math.max(1.8, -f.vz * 2.1);
      if (h < flh) { flare = true; } if (h > flh * 2.5) flare = false;
      if (flare) { gam = -clamp(.09 * h / flh + .008, .008, .09); thr = 0; f.brake = false; }
      else {
        const eng = f.kit.thrust && !f.engineOut; gam = -slope;
        thr = eng ? clamp(.22 + (v - f.V) / k.V * 4 - (slope - 3 * rad) * 3, 0, 1) : 0;
        if (!eng) { const best = -1 / bg.ratio + clamp((f.V - v) / v * .7, -.2, .15); if (f.V < v || slope < 1.15 / bg.ratio) gam = best; }
        f.brake = f.V > v * 1.07 && (dx < 900 || !eng);
      }
    }
    f.thr = clamp(thr ?? f.thr, 0, 1);
    // pitch for the flight path, but never past the stall margin
    const a = f.aw - f.al, need = clamp(W * Math.cos(gam) / (.5 * r * f.V * f.V * S), -1.2, 3); let al = P.angle(need); al = clamp(al, -12 * rad, amax);
    const er = Math.max(gam - f.ga, -.35); f.ref = clamp(f.ga + al + a - (k.incidence || 0) * rad + er * .9, f.ga - .3, f.ga + amax + a - (k.incidence || 0) * rad);
  };
}
