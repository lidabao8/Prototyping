'use strict';

// The Sun: its swarm, the engines around it, and how far it has moved.
// Vectors here are [east, north, out]: north is the Sun's north pole, and the
// planets go round in the plane of the other two. The grid round the Sun lies on
// its side, with its own poles in the planets' plane, so that the widest, most
// even part of it runs over the Sun's north and south poles. A twin-jet or polar
// jet pushes the Sun away from itself, a mirror pulls the Sun towards itself.

const TICK_SECONDS = TICK * YEARS_PER_SEC * PHYS.YEAR; // calendar seconds in one step

class Star {
  constructor(sim) {
    this.sim = sim;
    const o = sim.opts;
    this.swarm = 0; this.launched = 0;
    this.pos = [0, 0, 0]; this.vel = [0, 0, 0];
    this.mass = PHYS.MSUN;
    this.push = [0, 0, 0];             // newtons, smoothed over about a second
    this.jets = 0; this.flow = 0;    // engines firing, units thrown per second
    this.beamShare = 0; this.starShare = 0;
    this.deadline = o.endless ? Infinity : (o.deadline || STAR.DEADLINE);
    this.blast = (o.blast || STAR.BLAST) * PHYS.PC;
    this.blastAngle = (o.blastAngle === undefined ? STAR.BLAST_ANGLE : o.blastAngle) * Math.PI / 180;
    this.nova = null;                // result once it has happened
    this.burnt = 0;                  // years spent in burn time
    this.trail = [[0, 0]];           // where the Sun has been, in parsecs
  }

  // ---------------- geometry ----------------
  // from a point on the grid (see grid.js) to the Sun's own directions
  static turn(u) { return [u[0], u[2], -u[1]]; }
  static dir(map, e) { return Star.turn(map.middle(e)); }
  // average direction over every copy of an engine
  static aim(map, e) {
    const L = Fields.spots(e);
    if (!L) return Star.dir(map, e);
    const o = [0, 0, 0];
    for (const c of L) { const d = Star.dir(map, { x: e.x + c[0], y: e.y + c[1], w: e.w, h: e.h }); for (const k of [0, 1, 2]) o[k] += d[k] / L.length; }
    return o;
  }
  static inPlane(map, e) { return Math.asin(Math.min(1, Math.abs(Star.dir(map, e)[1]))) * 180 / Math.PI < STAR.BAND; }

  // ---------------- physics ----------------
  coverage() { return Math.min(1, this.swarm / STAR.FULL); }
  accel() { return Math.hypot(...this.push) / this.mass; }
  moved() { return Math.hypot(...this.pos); }
  speed() { return Math.hypot(...this.vel); }
  blastPos() { return [Math.sin(this.blastAngle) * this.blast, Math.cos(this.blastAngle) * this.blast, 0]; }
  gap(pos) { const b = this.blastPos(), p = pos || this.pos; return Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - (p[2] || 0)) / PHYS.PC; }
  yearsLeft() { return this.deadline - this.sim.time * YEARS_PER_SEC; }

  static jetForce(units, v) { return units * STAR.UNIT * v; }
  static jetPower(units, v) { return 0.5 * units * STAR.UNIT * v * v; }
  static mirrorForce(foil) { return Math.min(1, foil / STAR.MIRROR_FULL) * PHYS.LSUN / (2 * PHYS.C); }
  static ballastFor(force) { return force * STAR.TUG_DISTANCE * STAR.TUG_DISTANCE / (PHYS.G * PHYS.MSUN * STAR.BALLAST); }
  static topSpeed(sim, e) { return e.d.jet.v * sim.param('jet_' + e.type); }
  static exhaust(sim, e) { return Star.topSpeed(sim, e) * ((e.data && e.data.v) || 1); }

  // move for a while under a steady push; mass falls as plasma is thrown away
  coast(force, seconds, massFlow, steps) {
    const n = steps || 1, dt = seconds / n;
    for (let i = 0; i < n; i++) {
      const m = this.mass - massFlow * dt / 2;
      for (const k of [0, 1, 2]) {
        const a = (force[k] || 0) / m;
        this.pos[k] += this.vel[k] * dt + a * dt * dt / 2;
        this.vel[k] += a * dt;
      }
      this.mass -= massFlow * dt;
    }
  }

  mark() {
    const l = this.trail[this.trail.length - 1], p = [this.pos[0] / PHYS.PC, this.pos[1] / PHYS.PC];
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.25) this.trail.push(p);
  }

  // where the Sun would be at the deadline if this push held from now on
  forecast(force, massFlow) {
    const t = this.yearsLeft();
    if (!isFinite(t) || t <= 0) return this.pos.slice();
    const g = Object.create(this);
    g.pos = this.pos.slice(); g.vel = this.vel.slice();
    g.coast(force, t * PHYS.YEAR, massFlow, 40);
    return g.pos;
  }

  // ---------------- step ----------------
  // shares are set before power is worked out, everything else after production
  before() {
    let beam = 0, star = 0;
    const m = this.sim.mapList;
    for (const q of m) for (const e of q.beams || []) {
      const cap = -e.d.power * TIERS[e.tier].rate * e.mult;
      if (e.d.swarm) star += cap; else beam += cap;
    }
    this.beamShare = beam ? Math.min(1, this.swarm * STAR.BEAM / beam) : 0;
    this.starShare = star ? Math.min(1, this.coverage() * PHYS.LSUN / 1000 / star) : 0;
  }

  tick() {
    const sim = this.sim, years = TICK * YEARS_PER_SEC;
    this.swarm -= this.swarm * years / (STAR.SWARM_LIFE * sim.param('swarmLife'));
    const map = sim.maps.sun, F = [0, 0, 0];
    let jets = 0, flow = 0;
    if (map) for (const e of map.engines || []) {
      const f = this.forceOf(e);
      if (!f) continue;
      const d = Star.aim(map, e), s = e.d.pull ? 1 : -1;
      for (const k of [0, 1, 2]) F[k] += d[k] * f * s;
      if (e.d.jet) { jets += e.mult; flow += e.flow * e.mult; }
    }
    for (const k of [0, 1, 2]) this.push[k] += (F[k] - this.push[k]) * 0.1;
    this.jets = jets; this.flow += (flow - this.flow) * 0.1;
    this.coast(F, TICK_SECONDS, flow * STAR.UNIT);
    if (!this.nova && sim.time * YEARS_PER_SEC >= this.deadline) this.explode();
  }

  forceOf(e) {
    if (!e.built) return 0;
    if (e.d.mirror) return Star.mirrorForce(e.data ? e.data.foil || 0 : 0) * e.mult;
    if (e.d.jet) return Star.jetForce(e.flow || 0, Star.exhaust(this.sim, e)) * (e.d.share || 1) * e.mult;
    return 0;
  }

  explode() {
    const d = this.gap(), g = STAR.GRADES.find(q => d < q.to);
    this.nova = { gap: d, grade: g.name, win: g.win, moved: this.moved(), year: Math.floor(this.sim.year()) };
    this.sim.emit('nova', {});
  }

  // ---------------- saving ----------------
  static pack(sim) {
    const s = sim.star, o = {};
    for (const k of ['swarm', 'launched', 'pos', 'vel', 'mass', 'push', 'jets', 'flow', 'nova', 'burnt', 'trail']) o[k] = s[k];
    return o;
  }
  static unpack(sim, o) { sim.star = new Star(sim); if (o) Object.assign(sim.star, o); }
}
