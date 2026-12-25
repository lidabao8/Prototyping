// One attempt at a job: the flight, its gates and goals, and the result. No drawing here, so tests can use it.
import { Flight, pilot, makePolars } from './flight.js';
import { World } from './world.js';
import { KITS, jobAir } from './jobs.js';
import { bluffDrag, orient } from './solver.js';
const rad = Math.PI / 180;

export class Run {
  constructor(job, shape, opt = {}) {
    this.job = job; this.kit = opt.kit || KITS[job.kit]; this.air = opt.air || jobAir(job); this.world = new World(opt.world || job.world, opt.seed || 3);
    const st = { ...job.start, ...(opt.start || {}) }; this.gates = (job.gates || []).map(([x, z, r, how]) => ({ x, z, r, how, state: 0 })); if (job.stunt) this.gates.forEach((q, i) => { q.wait = i > 0; });
    this.polars = opt.polars || makePolars(shape, this.kit, this.air);
    this.f = new Flight({ kit: this.kit, polars: this.polars, air: this.air, world: this.world, start: st, cg: opt.cg });
    if (this.kit.thrust && st.thr === undefined && !st.ground) this.f.thr = .7;
    this.r = { x: 0, t: 0, gates: 0, stalls: 0, g: 1, landed: false, reached: false, sink: 99, off: 1e9, roll: 1e9, fuel: this.f.fuel };
    this.done = false; this.px = this.f.x; this.pz = this.f.z; this.trail = []; this.events = []; this.sincePt = 0; this.x0 = this.f.x;
    if (opt.auto && job.legs?.length) this.f.auto = pilot(job.legs, job.pilot); if (opt.auto && job.stunt) this.f.auto = stunt(this);
  }
  event(k, v) { this.events.push({ k, v, t: this.f.t }); }
  step(dt) {
    if (this.done) return; const f = this.f, j = this.job, r = this.r, g0 = f.onGround;
    f.step(dt); r.t = f.t; r.stalls = f.stalls; r.g = Math.max(r.g, f.onGround ? 0 : Math.abs(f.gn)); r.fuel = f.fuel;
    this.sincePt += dt; if (this.sincePt > .05) { this.sincePt = 0; this.trail.push([f.x, f.z]); if (this.trail.length > 4000) this.trail.shift(); }
    for (const g of this.gates) if (!g.state && (!j.stunt || g === this.gates[r.gates]) && (this.px - g.x) * (f.x - g.x) <= 0 && this.px !== f.x) { const z = this.pz + (f.z - this.pz) * (g.x - this.px) / (f.x - this.px); const up = Math.cos(f.th) > 0; if (Math.abs(z - g.z) <= g.r && (!g.how || !up)) { g.state = 1; r.gates++; if (j.stunt) this.gates.forEach((q, i) => { q.wait = i > r.gates; }); this.event('gate', g); } else if (Math.abs(z - g.z) <= g.r * 1 && g.how) this.event('wrong', g); else if (!j.stunt) { g.state = -1; this.event('miss', g); if (j.goal.gates) this.fail('It missed a gate.'); } }
    if (this.px < 900 && f.x >= 900) r.at900 = f.z - f.kit.gear - this.world.ground(906);
    this.px = f.x; this.pz = f.z;
    if (g0 && !f.onGround && f.t - (f.lastG ?? -9) > 0 && r.off > 1e8 && f.height > .8) { r.off = f.lastX ?? f.x; }
    if (f.onGround) f.lastX = f.x - this.x0; else if (r.off > 1e8 && f.height > .8 && f.lastX !== undefined) { r.off = f.lastX; this.event('off'); }
    if (j.fail && !f.engineOut && f.x > j.fail.x) { f.engineOut = true; this.event('engine'); }
    if (f.dead) { r.x = f.x; if (f.dead === 'crash') return this.fail(f.why); this.done = true; r.reached = r.x >= (j.goal?.reach || 0); this.ok = j.marks[0].test(r); if (!this.ok) this.why = 'It came down after ' + r.x.toFixed(0) + ' m.'; return this.event('end'); }
    if (j.goal?.reach && f.x >= j.goal.reach && !r.reached) { r.reached = true; r.t = f.t; this.event('reach'); if (!j.end || j.gates) return this.finish(); }
    if (j.stunt && r.gates === this.gates.length) { r.reached = true; return this.finish(); }
    if (j.end && f.x > j.end.x && !j.stunt) { r.x = f.x; return this.finish(); }
    if (j.goal?.land) { const [a, b] = j.goal.land;
      if (f.onGround && f.t > 4 && f.touch && Math.abs(f.vx) < 1.2 && f.x > this.x0 + 60) { r.x = f.x; r.sink = f.touch.vz; r.roll = f.x - f.touch.x; if (f.x >= a && f.x <= b && (!j.goal.gates || r.gates >= j.goal.gates)) { r.landed = true; return this.finish(); } return this.fail(f.x < a ? 'It stopped ' + (a - f.x).toFixed(0) + ' m short.' : f.x > b ? 'It ran past the strip.' : 'A gate was missed.'); }
      if (f.x > b + 250) return this.fail('It flew past the landing strip.'); }
    if (j.kind === 'fly' && !j.goal.land && !j.stunt && f.onGround && Math.abs(f.vx) < 1.5 && f.t > 5) { r.x = f.x; this.done = true; this.ok = j.marks[0].test(r); this.why = this.ok ? '' : 'It came to rest after ' + f.x.toFixed(0) + ' m.'; return this.event('end'); }
    if (f.x < this.x0 - (j.back || 400) || f.x > (j.far || 1e9) || f.t > 900) this.fail('It wandered off.');
  }
  finish() { const f = this.f; this.r.x = f.x; this.done = true; this.ok = this.job.marks[0].test(this.r); this.event(this.ok ? 'win' : 'end'); }
  fail(why) { this.r.x = this.f.x; this.done = true; this.ok = false; this.why = why; this.event('fail'); const j = this.job; if (j.goal?.reach && !j.gates && j.marks[0].test(this.r)) this.ok = true; }
  get marks() { return this.job.marks.map(m => this.ok && !!m.test(this.r)); }
}
/** half a loop up, a run on its back, half a loop down */
export function stunt(run) {
  let s = 0; const PI = Math.PI, wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  return (f, dt) => {
    const P = f.polar, amax = P.stall - 1.5 * rad, W = f.mass * f.air.g, need = W / (.5 * f.air.rho * f.V * f.V * f.S), g = run.gates; f.thr = 1; f.brake = false;
    const a = f.aw - f.al, pull = lim => { const al = Math.min(amax, P.angle(lim * need)); f.ref = f.th + (al - f.al) * 1.2 + .1; f.trim *= .98; };
    if (s === 0) { f.ref = f.ga + clamp1((g[0].z - f.z) * .01 - f.ga, .15) + P.angle(need) + a; if (f.x > g[0].x + 5) s = 1; }
    else if (s === 1) { pull(9); if (Math.abs(f.th) > 168 * rad) s = 2; }
    else if (s === 2) { // the path runs along -x, and lift must point to the belly's back
      const next = g.find(q => q.how && !q.state) , last = g.filter(q => q.how).at(-1); if (!next || f.x < last.x - 8) { s = 3; return; }
      const er = clamp1((next.z - f.z) * .008, .22), path = wrap(f.ga - PI); // path climb on its back: er wanted, -path is what we have
      const al = P.angle(-(need + (er + path) * 3)); f.ref = f.th + wrap(f.ga + Math.max(al, -amax) + a - f.th); f.thr = clamp1((54 - f.V) * .1 + .3, 1); f.thr = Math.max(0, f.thr); f.brake = f.V > 60;
    }
    else if (s === 3) { f.thr = 0; f.brake = f.V > 55; pull(9); if (f.th > -40 * rad && f.th < 20 * rad) s = 4; }
    else { const G = g.at(-1); f.ref = f.ga + clamp1((G.z - f.z) * .01 - f.ga, .3) + P.angle(need) + a; }
  };
}
const clamp1 = (x, m) => Math.max(-m, Math.min(m, x));

/** The crate: falls under a drawn body in the wind. */
export class Drop {
  constructor(job, shape) {
    const d = job.drop; this.job = job; this.d = d; const a = jobAir(job); this.world = new World(job.world, 3);
    const o = orient(shape), re = a.rho * 11 * job.size / a.mu; let y0 = 9, y1 = -9; for (const p of o) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    this.h = y1 - y0; this.cdA = bluffDrag(o, 0, re) * job.size * d.width; this.rho = a.rho; this.g = a.g; this.shape = shape;
    this.x = d.x0; this.z = d.z; this.vx = d.v; this.vz = 0; this.t = 0; this.free = false; this.done = false; this.trail = []; this.r = { landed: false, sink: 99, x: 0, t: 0 }; this.events = []; this.sway = 0; this.sv = 0; this.plane = d.x0;
  }
  get terminal() { return Math.sqrt(2 * this.d.mass * this.g / (this.rho * this.cdA)); }
  release() { if (!this.free && !this.done) { this.free = true; this.events.push({ k: 'release' }); } }
  step(dt) {
    if (this.done) return; this.t += dt; this.plane += this.d.v * dt;
    if (!this.free) { this.x = this.plane; if (this.x > 420) { this.done = true; this.ok = false; this.why = 'The plane flew past the raft.'; } return; }
    const w = this.world.wind(this.x, this.z, this.t), ax = this.vx - w[0], az = this.vz, V = Math.hypot(ax, az), k = .5 * this.rho * this.cdA * V / this.d.mass;
    this.vx -= k * ax * dt; this.vz += (-this.g - k * az) * dt; this.x += this.vx * dt; this.z += this.vz * dt; if (Math.floor(this.t * 20) !== Math.floor((this.t - dt) * 20)) this.trail.push([this.x, this.z]);
    this.sway += (Math.atan2(ax, -az) * .8 - this.sway) * Math.min(1, dt * 3);
    if (this.z <= .8) { this.z = .8; this.done = true; const r = this.r; r.x = this.x - this.d.target; r.sink = -this.vz; r.t = this.t; const on = Math.abs(r.x) <= this.d.half; r.landed = on && r.sink < this.d.limit; this.ok = r.landed; if (!on) this.why = 'It fell into the water, ' + Math.abs(r.x).toFixed(0) + ' m ' + (r.x < 0 ? 'short of' : 'past') + ' the raft.'; else if (!r.landed) this.why = 'It hit the raft at ' + r.sink.toFixed(1) + ' m/s. The limit is ' + this.d.limit + '.'; this.events.push({ k: this.ok ? 'win' : 'fail' }); }
  }
  get marks() { return this.job.marks.map(m => this.ok && !!m.test(this.r)); }
}
