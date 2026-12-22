'use strict';

// The Mercury test: rules only, no drawing and no page. One second of play is one
// day. Matter is counted in petatonnes (Pt, 1e18 kg). One unit of power is 1e20 W,
// which is about what it takes to lift 1 Pt a day off the untouched surface.
//
// Directions are unit vectors [x, y, z] fixed to Mercury, y to the north. The
// planet is a set of evenly spread columns. Each holds rock (some of it metal) on
// top of core, and its height r (1 = untouched surface) follows from what is left.

const MERC = {
  MASS: 330000,               // Pt, the real mass
  CORE: 0.828,                // radius of the core as a share of the whole
  RHO_ROCK: 3.3, RHO_CORE: 6.98,
  CORE_METAL: 0.9,
  RADIUS_KM: 2440,
  DAY: 176,                   // days from noon to noon
  POWER_W: 1e20,
  START_STOCK: 320, START_POWER: 14,
  SWARM_FULL: 44900,          // Pt of mirrors that would cover the whole Sun (docs/physics.md)
  MIRROR_POWER: 0.06,         // power units from each Pt of mirrors. A balance number: only a tiny part of the light is sent to Mercury
  ENGINE: 120000,             // Pt of metal in the star engine
  MINE_FLOOR: 0.95,           // strip mines cannot follow the ground below this
  LOST: 0.93,                 // works on the ground are lost once it sinks below this
  BREAK: 0.35,                // share of the mass at which no firm ground is left
  GONE: 0.04,
  REACH: 12 * Math.PI / 180,  // how far to each side a ring reaches
  TOUCH: 3 * Math.PI / 180,   // how near a track has to pass to serve a mine
  TRACK_LIFT: 2, RING_LIFT: 1.15, // energy lost on the way up
  SCRAP: 0.3,                 // what is saved from works that are lost
  BUILD_DAYS: 12,             // the least time to build anything
  LEVELS: 5, LEVEL_X: 3,
  SLOPE: [0.05, 0.007],       // steepest step between columns, whole planet and broken one
};

const DEG = Math.PI / 180;
// geom: disc = a round area, arc = a line, ring = all the way round, hung = on a ring
// size is in degrees: radius of a disc, length of an arc. cost and cap are for `size.by`
const WORKS = {
  mine:     { name: 'Strip mine', geom: 'disc', where: 'ground', group: 'mine', cost: 20, cap: 8, dig: 0.25, heat: 0.32, size: { min: 5, by: 10, max: 22 },
    desc: 'Scrapes off the crust. A launch track or a ring has to touch it to carry the matter away.' },
  track:    { name: 'Launch track', geom: 'arc', where: 'ground', cost: 40, cap: 16, size: { min: 12, by: 25, max: 100 },
    desc: 'Throws matter from the ground into orbit. Cheap, but wastes half of the energy. Longer tracks carry more.' },
  solar:    { name: 'Solar field', geom: 'disc', where: 'ground', cost: 30, cap: 9, size: { min: 5, by: 10, max: 22 },
    desc: 'Power while the Sun is up. A day on Mercury lasts 176 days, so spread fields around the world.' },
  radiator: { name: 'Radiator field', geom: 'disc', where: 'ground', cost: 24, cool: 0.22, size: { min: 5, by: 10, max: 22 },
    desc: 'Cools the ground around it. Put it beside hot works.' },
  ring:     { name: 'Orbital ring', geom: 'ring', where: 'orbit', cost: 500, cap: 130, max: 8,
    desc: 'Lifts matter from everything below it, with little waste. The first section works before the rest is finished.' },
  yard:     { name: 'Mirror yard', geom: 'hung', where: 'orbit', group: 'yard', cost: 130, cap: 8, use: 0.3,
    desc: 'Hangs on a ring and turns spare metal into mirrors around the Sun. Mirrors give power for good.' },
  wings:    { name: 'Radiator wings', geom: 'hung', where: 'orbit', cost: 160, cool: 0.16, reach: 26,
    desc: 'Hangs on a ring and cools the ground below. It stays when the ground is gone.' },
  splitter: { name: 'Planet splitter', geom: 'arc', where: 'orbit', group: 'split', cost: 420, cap: 80, dig: 0.4, heat: 0.12, half: 3.5, size: { min: 12, by: 30, max: 120 },
    desc: 'Cuts a trench down to the core. It hangs below a ring and only works there. The ground beside the trench slides in.' },
};
const WORK_KEYS = Object.keys(WORKS);
const MERC_GROUPS = { mine: 'Mines', split: 'Splitters', yard: 'Mirror yards' };

const V3 = {
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mad: (a, k, b, q) => [a[0] * k + b[0] * q, a[1] * k + b[1] * q, a[2] * k + b[2] * q],
  angle: (a, b) => Math.acos(Math.max(-1, Math.min(1, V3.dot(a, b)))),
  // any direction square to a
  side: (a) => V3.norm(V3.cross(Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], a)),
  // point t of the way along the shorter arc from a to b
  slerp: (a, b, t) => { const w = V3.angle(a, b); if (w < 1e-5) return a.slice(); const s = Math.sin(w); return V3.norm(V3.mad(a, Math.sin(w * (1 - t)) / s, b, Math.sin(w * t) / s)); },
  // angle from p to the arc a-b
  toArc: (p, a, b) => {
    const n = V3.cross(a, b), l = Math.hypot(n[0], n[1], n[2]);
    if (l < 1e-6) return V3.angle(p, a);
    const u = [n[0] / l, n[1] / l, n[2] / l];
    if (V3.dot(V3.cross(u, a), p) >= 0 && V3.dot(V3.cross(b, u), p) >= 0) return Math.abs(Math.asin(Math.max(-1, Math.min(1, V3.dot(u, p)))));
    return Math.min(V3.angle(p, a), V3.angle(p, b));
  },
};

// 10242 columns spread evenly: an icosahedron cut finer five times
const Columns = (() => {
  const g = (1 + Math.sqrt(5)) / 2;
  let P = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(V3.norm);
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let k = 0; k < 5; k++) {
    const mid = new Map(), N = [];
    const m = (a, b) => { const q = a < b ? a * 65536 + b : b * 65536 + a; let i = mid.get(q); if (i === undefined) { i = P.length; P.push(V3.norm(V3.mad(P[a], 1, P[b], 1))); mid.set(q, i); } return i; };
    for (const [a, b, c] of F) { const x = m(a, b), y = m(b, c), z = m(c, a); N.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); }
    F = N;
  }
  const n = P.length, pos = new Float32Array(n * 3), faces = new Uint32Array(F.length * 3), E = [], seen = new Set();
  P.forEach((p, i) => pos.set(p, i * 3));
  F.forEach((f, i) => { faces.set(f, i * 3); for (const [a, b] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) { const q = a < b ? a * 65536 + b : b * 65536 + a; if (!seen.has(q)) { seen.add(q); E.push(a, b); } } });
  return { n, pos, faces, edges: Uint32Array.from(E), at: (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]] };
})();

class Merc {
  constructor(o) {
    o = o || {};
    const n = Columns.n;
    this.seed = o.seed || 7;
    this.time = 0;                       // days
    this.stock = MERC.START_STOCK;       // metal ready for building
    this.mirrors = 0; this.engine = 0;   // Pt of metal in each
    this.waste = 0;                      // Pt of rock thrown away
    this.keep = 100; this.split = 0;     // metal held back for building; share of spare metal for the engine
    this.prio = { mine: 2, split: 2, yard: 2 };
    this.works = []; this.nextId = 1;
    this.sun = [1, 0, 0];
    this.rock = new Float64Array(n); this.ore = new Float64Array(n); this.core = new Float64Array(n);
    this.r = new Float32Array(n).fill(1); this.heat = new Float32Array(n); this.cool = new Float32Array(n);
    this.grade = new Float32Array(n);    // share of metal in the untouched crust
    const C3 = MERC.CORE ** 3, k = MERC.MASS / (MERC.RHO_ROCK * (1 - C3) + MERC.RHO_CORE * C3) / n;
    this.kr = k * MERC.RHO_ROCK; this.kc = k * MERC.RHO_CORE; // Pt in a column per unit of r cubed
    const P = U.perlin(this.seed);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = Columns.at(i), v = P.fbm(x * 1.9 + 3, y * 1.9, z * 1.9 - 5, 4);
      this.grade[i] = U.clamp(0.36 + v * 0.75, 0.16, 0.68);
      this.rock[i] = this.kr * (1 - C3); this.core[i] = this.kc * C3; this.ore[i] = this.rock[i] * this.grade[i];
    }
    this.mass0 = this.total(); this.mass = 1;  // share of the planet that is left
    this.broken = false; this.gone = false; this.done = 0; // done: day the engine was finished
    this.lost = 0;
    this.now = { supply: MERC.START_POWER, demand: 0, solar: 0, swarm: 0, metal: 0, matter: 0, toMirrors: 0, toEngine: 0, building: 0 };
    this.hist = []; this.events = []; this.passed = {};
    this.shares = { mine: 1, split: 1, yard: 1 };
  }

  total() { let m = 0; for (let i = 0; i < Columns.n; i++) m += this.rock[i] + this.core[i]; return m; }
  emit(type, data) { this.events.push(Object.assign({ type }, data)); }
  work(id) { return this.works.find(w => w.id === id); }
  rings() { return this.works.filter(w => w.type === 'ring'); }

  // ---------------- shapes ----------------
  static unit(s) { // how many times the listed cost and capacity this size is
    const z = WORKS[s.type].size;
    if (!z) return 1;
    if (WORKS[s.type].geom === 'disc') return (1 - Math.cos(s.a)) / (1 - Math.cos(z.by * DEG));
    return V3.angle(s.p, s.q) / (z.by * DEG);
  }
  static baseCost(s) { return Math.round(WORKS[s.type].cost * Merc.unit(s)); }
  // a ring's own frame: angle 0 is where building began and it runs from u towards v
  static frame(ring) { const u = V3.norm(V3.mad(ring.from, 1, ring.axis, -V3.dot(ring.from, ring.axis))); return { u, v: V3.cross(ring.axis, u) }; }
  static ringPoint(ring, ang) { const f = Merc.frame(ring); return V3.mad(f.u, Math.cos(ang), f.v, Math.sin(ang)); }
  static ringAngle(ring, p) { const f = Merc.frame(ring); return Math.atan2(V3.dot(p, f.v), V3.dot(p, f.u)); }
  // half of the arc that is finished, in radians; building goes both ways from angle 0
  static ringDone(ring) { return Math.PI * Math.min(1, ring.paid / ring.base); }
  static under(ring, p, slack) {
    return Math.abs(Math.asin(U.clamp(V3.dot(p, ring.axis), -1, 1))) <= MERC.REACH + (slack || 0) && Math.abs(Merc.ringAngle(ring, p)) <= Merc.ringDone(ring) + 1e-6;
  }
  // middle of a work, as a direction
  middle(w) { return w.geom === 'disc' ? w.p : w.geom === 'arc' ? V3.slerp(w.p, w.q, 0.5) : w.geom === 'hung' ? Merc.ringPoint(this.work(w.ring), w.ang) : w.from; }
  cellsOf(s) {
    const L = [], g = WORKS[s.type].geom, n = Columns.n;
    const Q = Columns.pos;
    if (g === 'disc') { const c = Math.cos(s.a), [x, y, z] = s.p; for (let i = 0; i < n; i++) if (Q[i * 3] * x + Q[i * 3 + 1] * y + Q[i * 3 + 2] * z >= c) L.push(i); }
    if (g === 'arc') { const h = (WORKS[s.type].half || 1.6) * DEG; for (let i = 0; i < n; i++) if (V3.toArc(Columns.at(i), s.p, s.q) <= h) L.push(i); }
    return L;
  }

  // ---------------- placing ----------------
  // spec: { type, p, a } disc, { type, p, q } arc, { type, axis, from } ring, { type, ring, ang } hung
  check(s) {
    const d = WORKS[s.type], out = { cost: Merc.baseCost(s), note: '', warn: '' };
    const bad = (err) => Object.assign(out, { err });
    if (this.gone) return bad('Mercury is gone');
    if (d.where === 'ground' && this.broken) return bad('No firm ground is left. Build in orbit');
    if (d.size) {
      const v = (d.geom === 'disc' ? s.a : V3.angle(s.p, s.q)) / DEG;
      if (v < d.size.min - 0.01) return bad(d.geom === 'disc' ? 'Too small. Drag further' : 'Too short. Drag further');
      if (v > d.size.max + 0.01) return bad('Too large');
    }
    if (d.where === 'ground') {
      const cells = this.cellsOf(s);
      let low = 0, g = 0;
      for (const i of cells) { if (this.r[i] < MERC.LOST + 0.005) low++; g += this.rock[i] > 0 ? this.ore[i] / this.rock[i] : 0; }
      if (low > cells.length * 0.1) return bad('The ground has sunk too far here');
      if (d.geom === 'disc') for (const w of this.works) if (w.geom === 'disc' && V3.angle(w.p, s.p) < w.a + s.a - 0.5 * DEG) return bad(`Overlaps a ${WORKS[w.type].name.toLowerCase()}`);
      if (s.type === 'mine') {
        const dug = cells.filter(i => this.r[i] < MERC.MINE_FLOOR + 0.004).length / cells.length;
        if (dug > 0.6) return bad('The crust is already gone here');
        out.grade = g / cells.length;
        out.touch = this.liftersFor(Object.assign({ geom: 'disc' }, s)).length;
        out.note = `${U.pct(out.grade)} metal`;
        if (!out.touch) out.warn = 'No launch track or ring touches it yet';
      }
      if (s.type === 'track') { out.touch = this.works.filter(w => w.type === 'mine' && V3.toArc(w.p, s.p, s.q) <= w.a + MERC.TOUCH).length; out.note = `Serves ${out.touch} mine${out.touch === 1 ? '' : 's'}`; }
    }
    if (d.geom === 'ring') {
      if (this.rings().length >= d.max) return bad(`${d.max} rings are the most that fit`);
      if (this.rings().some(w => Math.abs(V3.dot(w.axis, s.axis)) > Math.cos(6 * DEG))) return bad('Too close to another ring');
      out.touch = this.works.filter(w => w.type === 'mine' && Math.abs(Math.asin(U.clamp(V3.dot(w.p, s.axis), -1, 1))) <= MERC.REACH + w.a).length;
      out.note = `Passes over ${out.touch} mine${out.touch === 1 ? '' : 's'}`;
    }
    if (d.geom === 'hung') {
      const R = this.work(s.ring);
      if (!R) return bad('Has to hang on an orbital ring');
      if (this.works.some(w => w.geom === 'hung' && w.ring === s.ring && Math.abs(Math.atan2(Math.sin(w.ang - s.ang), Math.cos(w.ang - s.ang))) < 9 * DEG)) return bad('Something hangs here already');
    }
    if (s.type === 'splitter') {
      const cells = this.cellsOf(s), rs = this.rings();
      out.reach = cells.filter(i => rs.some(R => Math.abs(Math.asin(U.clamp(V3.dot(Columns.at(i), R.axis), -1, 1))) <= MERC.REACH)).length / cells.length;
      if (out.reach < 0.05) return bad('Has to be cut below an orbital ring');
      if (out.reach < 0.95) out.note = `Only ${U.pct(out.reach)} lies below a ring`;
      if (!this.broken) {
        const near = this.works.filter(w => WORKS[w.type].where === 'ground' && V3.toArc(this.middle(w), s.p, s.q) < (w.a || 0) + 9 * DEG).length;
        if (near) out.warn = `${near} work${near === 1 ? '' : 's'} on the ground will be lost when it sinks`;
      }
    }
    return out;
  }

  place(s) {
    const c = this.check(s);
    if (c.err) return c;
    const d = WORKS[s.type], base = c.cost;
    const w = { id: this.nextId++, type: s.type, geom: d.geom, base, cost: base, paid: 0, level: 1, run: 0, flow: 0, state: 'building', unit: Merc.unit(s) };
    for (const k of ['p', 'q', 'a', 'axis', 'from', 'ring', 'ang']) if (s[k] !== undefined) w[k] = Array.isArray(s[k]) ? s[k].slice() : s[k];
    if (d.geom === 'ring') { const used = this.rings().map(q => q.slot); w.slot = 0; while (used.includes(w.slot)) w.slot++; }
    this.setup(w);
    this.works.push(w);
    this.emit('place', { id: w.id, work: w.type });
    return w;
  }
  setup(w) { if (w.geom === 'disc' || w.geom === 'arc') w.cells = this.cellsOf(w); this.coolDirty = true; }
  // rings sit at slightly different heights so that they can cross
  static ringHeight(w) { return 1.34 + w.slot * 0.022; }

  upgradeCost(w) { return w.level >= MERC.LEVELS ? 0 : Math.round(w.base * MERC.LEVEL_X ** (w.level - 1) * (MERC.LEVEL_X - 1)); }
  upgrade(id) {
    const w = this.work(id);
    if (!w || w.level >= MERC.LEVELS) return { err: 'Already as large as it gets' };
    if (w.paid < w.cost) return { err: 'Finish it first' };
    w.cost += this.upgradeCost(w); w.level++;
    return w;
  }
  // all of the metal comes back
  remove(id) {
    const w = this.work(id);
    if (!w) return { err: 'Nothing there' };
    let back = w.paid;
    if (w.type === 'ring') for (const q of this.works) if (q.ring === w.id) back += q.paid;
    this.works = this.works.filter(q => q !== w && q.ring !== w.id);
    this.stock += back; this.coolDirty = true;
    this.emit('remove', { work: w.type, back });
    return { back };
  }
  wreck(w) {
    this.works = this.works.filter(q => q !== w);
    this.stock += w.paid * MERC.SCRAP; this.waste += w.paid * (1 - MERC.SCRAP); this.lost++; this.coolDirty = true;
    this.emit('lost', { work: w.type, at: this.middle(w) });
  }

  // ---------------- step ----------------
  size(w) { return w.paid / w.base * w.unit; } // how much of the listed capacity is there
  cap(w) { return (WORKS[w.type].cap || 0) * this.size(w); }
  light(p) { const c = V3.dot(p, this.sun); return c > -0.05 ? 0.35 + 0.65 * Math.max(0, c) : 0; }
  static slow(T) { return T <= 1 ? 1 : 1 / (T * T); }
  liftersFor(w) {
    const L = [];
    if (w.type === 'mine') for (const q of this.works) {
      if (q.type === 'ring' && this.touches(q, w)) L.push(q);
      if (q.type === 'track' && V3.toArc(w.p, q.p, q.q) <= w.a + MERC.TOUCH) L.push(q);
    }
    return L.sort((a, b) => (a.type === 'ring' ? 0 : 1) - (b.type === 'ring' ? 0 : 1));
  }
  touches(ring, w) {
    const off = Math.asin(U.clamp(V3.dot(w.p, ring.axis), -1, 1));
    return Math.abs(off) <= MERC.REACH + w.a && Math.abs(Merc.ringAngle(ring, w.p)) <= Merc.ringDone(ring) + w.a * 0.5 && ring.paid > ring.base * 0.05;
  }

  spreadCooling() {
    this.coolDirty = false; this.cool.fill(0);
    for (const w of this.works) {
      const d = WORKS[w.type];
      if (!d.cool || !w.paid) continue;
      const p = this.middle(w), reach = d.reach ? d.reach * DEG : w.a * 1.5 + 7 * DEG, k = d.cool * w.paid / w.base * (d.reach ? 1 : Math.min(1.6, w.a / (10 * DEG)));
      const Q = Columns.pos, c = Math.cos(reach); // falls off about as the square of the distance
      for (let i = 0; i < Columns.n; i++) { const a = Q[i * 3] * p[0] + Q[i * 3 + 1] * p[1] + Q[i * 3 + 2] * p[2]; if (a > c) this.cool[i] += k * (a - c) / (1 - c); }
    }
  }

  tick(dt) {
    dt = dt || 0.1;
    this.time += dt;
    const an = this.time / MERC.DAY * TAU2; this.sun = [Math.cos(an), 0, Math.sin(an)];
    if (this.coolDirty || (this.coolN = (this.coolN || 0) + 1) % 10 === 0) this.spreadCooling();
    const N = this.now;
    // power
    let solar = 0;
    for (const w of this.works) if (w.type === 'solar') { w.run = this.light(w.p); w.flow = this.cap(w) * w.run; solar += w.flow; w.state = w.paid < w.cost ? 'building' : w.run ? 'ok' : 'night'; }
    N.solar = solar; N.swarm = this.mirrors * MERC.MIRROR_POWER; N.supply = MERC.START_POWER + solar + N.swarm;
    // what each digger could do, and who carries it
    const digs = [], spentMines = [], lift = this.mass ** (2 / 3), left = new Map();
    for (const w of this.works) if (w.type === 'ring' || w.type === 'track') { left.set(w, this.cap(w) * dt); w.used = 0; }
    for (const w of this.works) {
      const d = WORKS[w.type];
      if (w.type === 'mine') {
        const live = w.cells.filter(i => this.r[i] > MERC.MINE_FLOOR);
        let T = 0; for (const i of w.cells) T += this.heat[i] / w.cells.length;
        w.T = T;
        const cool = Merc.slow(T), via = this.liftersFor(w);
        if (live.length < w.cells.length * 0.04) { w.state = 'empty'; w.run = 0; w.flow = 0; w.left = 0; spentMines.push(w); continue; }
        w.left = live.length / w.cells.length;
        digs.push({ w, d, live, via, cool, want: this.cap(w) * dt * cool * Math.min(1, w.left * 1.6), got: 0, use: 0 });
      } else if (w.type === 'splitter') {
        const R = this.rings(), live = [], via = new Set();
        if (w.at !== Math.floor(this.time) || !w.live) { w.at = Math.floor(this.time); w.live = []; for (const i of w.cells) { const q = R.find(k => Merc.under(k, Columns.at(i))); if (q) w.live.push([i, q]); } }
        for (const [i, q] of w.live) { if (this.r[i] > 0.06) { live.push(i); via.add(q); } }
        let T = 0; for (const i of w.cells) T += this.heat[i] / w.cells.length;
        w.T = T;
        digs.push({ w, d, live, via: [...via], cool: Merc.slow(T), want: live.length ? this.cap(w) * dt * Merc.slow(T) * live.length / w.cells.length : 0, got: 0, use: 0 });
      }
    }
    // carriers share out their room twice, so that what one mine cannot use goes to the next
    for (let pass = 0; pass < 2; pass++) for (const [c, room] of left) {
      if (room <= 1e-9) continue;
      const L = digs.filter(q => q.via.includes(c)), need = L.reduce((s, q) => s + (q.want - q.got), 0);
      if (need <= 1e-9) continue;
      const k = Math.min(1, room / need);
      for (const q of L) { const v = (q.want - q.got) * k; q.got += v; q.use += v * (q.d.dig + lift * (c.type === 'ring' ? MERC.RING_LIFT : MERC.TRACK_LIFT)); (q.by || (q.by = [])).push([c, v]); }
      left.set(c, room - need * k);
    }
    // share out the power: higher priority first
    const need = { mine: 0, split: 0, yard: 0 }, yards = this.works.filter(w => w.type === 'yard' && this.onRing(w));
    for (const q of digs) need[q.d.group] += q.use / dt;
    const yardCap = yards.reduce((s, w) => s + this.cap(w), 0);
    const spare = Math.max(0, this.stock - this.keep), eager = this.engine >= MERC.ENGINE ? 0 : this.split;
    const wantM = Math.min(yardCap, Math.max(0, spare * (1 - eager) / 4)); // spare metal goes within a few days
    need.yard = wantM * WORKS.yard.use;
    let have = N.supply; N.demand = need.mine + need.split + need.yard;
    for (const p of [3, 2, 1]) {
      const G = Object.keys(need).filter(k => this.prio[k] === p), sum = G.reduce((s, k) => s + need[k], 0), k = sum > 0 ? Math.min(1, have / sum) : 1;
      for (const g of G) this.shares[g] = k;
      have = Math.max(0, have - sum * k);
    }
    // dig
    let metal = 0, matter = 0;
    for (const q of digs) {
      const { w, d } = q, share = this.shares[d.group], m = q.got * share, got = m > 0 ? this.dig(q.live, m, d.heat, w.type === 'splitter' ? 0.06 : MERC.MINE_FLOOR) : null;
      w.flow = got ? got.mass / dt : 0; w.metal = got ? got.metal / dt : 0; w.run = this.cap(w) > 0 ? w.flow / this.cap(w) : 0;
      if (got) { metal += got.metal; matter += got.mass; }
      for (const [c, v] of q.by || []) c.used += v * share / dt;
      const lack = q.want > 0 ? q.got / q.want : 1;
      w.state = w.paid <= 0 ? 'building' : !q.live.length && (w.type === 'mine' || w.live.length) ? 'empty' : !q.via.length ? 'nolift' : q.cool < 0.7 ? 'hot' : lack < 0.75 ? 'full' : share < 0.75 ? 'power' : w.paid < w.cost ? 'building' : 'ok';
    }
    for (const w of this.works) {
      if (left.has(w)) { w.flow = w.used; w.run = this.cap(w) ? w.used / this.cap(w) : 0; w.state = w.paid < w.cost ? 'building' : w.run > 0.98 ? 'busy' : w.run > 0 ? 'ok' : 'idle'; }
      if (w.type === 'radiator' || w.type === 'wings') { w.run = w.paid / w.cost; w.state = w.type === 'wings' && !this.onRing(w) ? 'noring' : w.paid < w.cost ? 'building' : 'ok'; }
    }
    this.stock += metal; this.waste += matter - metal;
    N.metal += (metal / dt - N.metal) * 0.05; N.matter += (matter / dt - N.matter) * 0.05;
    // build everything side by side; a landed smelter makes a little metal while the stock is nearly empty
    if (this.stock < 30 && !this.gone) this.stock += 0.6 * dt;
    let spent = 0, bill = 0;
    const rate = (w) => Math.min(w.cost - w.paid, (w.cost - (w.level > 1 ? w.cost / MERC.LEVEL_X : 0)) * dt / MERC.BUILD_DAYS);
    for (const w of this.works) if (w.paid < w.cost && (w.geom !== 'hung' || this.onRing(w))) bill += rate(w);
    const afford = bill > 0 ? Math.min(1, this.stock / bill) : 0;
    for (const w of this.works) if (w.paid < w.cost) {
      if (w.geom === 'hung' && !this.onRing(w)) { w.state = 'noring'; continue; }
      const v = Math.min(this.stock, rate(w) * afford);
      if (v > 0) { w.paid += v; this.stock -= v; spent += v; if (w.cost - w.paid < 1e-6) { w.paid = w.cost; this.emit('built', { id: w.id, work: w.type, level: w.level }); } }
    }
    N.building += (spent / dt - N.building) * 0.05;
    // spare metal becomes mirrors and engine
    const over = Math.max(0, this.stock - this.keep), mk = Math.min(over, wantM * this.shares.yard * dt);
    this.stock -= mk; this.mirrors += mk;
    for (const w of this.works) if (w.type === 'yard') { const on = this.onRing(w); w.flow = on && yardCap ? mk / dt * this.cap(w) / yardCap : 0; w.run = this.cap(w) ? w.flow / this.cap(w) : 0; w.state = !on ? 'noring' : w.paid < w.cost ? 'building' : this.shares.yard < 0.75 ? 'power' : w.run > 0.05 ? 'ok' : 'nometal'; }
    const en = Math.min(Math.max(0, MERC.ENGINE - this.engine), Math.max(0, this.stock - this.keep) * eager * Math.min(1, dt / 4));
    this.stock -= en; this.engine += en;
    N.toMirrors += (mk / dt - N.toMirrors) * 0.05; N.toEngine += (en / dt - N.toEngine) * 0.05;
    if (!this.done && this.engine >= MERC.ENGINE - 1e-6) { this.done = this.time; this.emit('engine', {}); }
    for (const w of spentMines) { this.works = this.works.filter(q => q !== w); this.stock += w.paid; this.emit('spent', { work: 'mine', back: w.paid, at: w.p }); }
    this.ground(dt);
    if (Math.floor(this.time) !== Math.floor(this.time - dt)) this.daily();
  }

  onRing(w) { const R = this.work(w.ring); return !!R && Math.abs(w.ang) <= Merc.ringDone(R) + 1e-6; }

  // take m out of these columns, more from the high ones
  dig(cells, m, heat, floor) {
    let sum = 0, mass = 0, metal = 0;
    for (const i of cells) sum += this.r[i] - floor + 0.004;
    for (const i of cells) {
      let q = m * (this.r[i] - floor + 0.004) / sum;
      const a = Math.min(q, this.rock[i]); // rock first, then core
      if (a > 0) { const o = this.ore[i] * a / this.rock[i]; this.ore[i] -= o; this.rock[i] -= a; metal += o; mass += a; q -= a; }
      const b = Math.min(q, this.core[i]);
      if (b > 0) { this.core[i] -= b; metal += b * MERC.CORE_METAL; mass += b; }
      this.heat[i] += (a + b) * heat; this.height(i);
    }
    return { mass, metal };
  }
  height(i) { this.r[i] = Math.cbrt(Math.max(0, this.core[i] / this.kc + this.rock[i] / this.kr)); }

  // ground slides down steep slopes; heat spreads and leaves
  ground(dt) {
    const E = Columns.edges, r = this.r, T = this.heat, s = this.slope(), f = Math.min(0.12, dt * 1.2), spread = (this.stepN = (this.stepN || 0) + 1) % 4 === 0, D = Math.min(0.2, dt * 1);
    for (let e = 0; e < E.length; e += 2) {
      const a = E[e], b = E[e + 1];
      if (spread) { const t = (T[a] - T[b]) * D * 0.5; T[a] -= t; T[b] += t; }
      let d = r[a] - r[b]; const hi = d > 0 ? a : b, lo = d > 0 ? b : a, lim = s * r[hi];
      d = Math.abs(d);
      if (d <= lim) continue;
      const m = (d - lim) * f * 3 * r[hi] * r[hi]; // in units of r cubed
      const x = Math.min(this.rock[hi], m * this.kr);
      if (x > 0) { const o = this.ore[hi] * x / this.rock[hi]; this.rock[hi] -= x; this.ore[hi] -= o; this.rock[lo] += x; this.ore[lo] += o; }
      const y = Math.min(this.core[hi], (m - x / this.kr) * this.kc);
      if (y > 0) { this.core[hi] -= y; this.core[lo] += y; }
      this.height(hi); this.height(lo);
    }
    const P = Columns.pos, S = this.sun;
    for (let i = 0; i < Columns.n; i++) {
      const lit = P[i * 3] * S[0] + P[i * 3 + 2] * S[2], leave = (lit > 0 ? 0.05 - 0.018 * lit : 0.062) + this.cool[i];
      T[i] += dt * (0.05 * U.clamp((MERC.CORE + 0.06 - r[i]) * 4, 0, 0.45) + (lit > 0 ? 0.008 * lit : 0) - T[i] * leave);
      if (T[i] < 0) T[i] = 0;
    }
  }
  slope() { return U.lerp(MERC.SLOPE[1], MERC.SLOPE[0], U.smooth((this.mass - 0.45) / 0.5)); }

  daily() {
    this.mass = this.total() / this.mass0;
    if (!this.broken && this.mass < MERC.BREAK) { this.broken = true; this.emit('broken', {}); }
    for (const w of [...this.works]) if (WORKS[w.type].where === 'ground') {
      let low = 0; for (const i of w.cells) if (this.r[i] < MERC.LOST) low++;
      w.sunk = low / w.cells.length;
      if (this.broken || w.sunk > 0.35) this.wreck(w);
    }
    if (!this.gone && this.mass < MERC.GONE) {
      // the last crumbs are swept up by the rings
      let o = 0, m = 0; for (let i = 0; i < Columns.n; i++) { o += this.ore[i] + this.core[i] * MERC.CORE_METAL; m += this.rock[i] + this.core[i]; this.rock[i] = this.ore[i] = this.core[i] = 0; this.r[i] = 0; }
      this.stock += o; this.waste += m - o; this.mass = 0; this.gone = true; this.emit('gone', {});
    }
    const N = this.now; this.hist.push([Math.round(this.time), N.metal, N.supply, this.mirrors, this.engine, this.mass, this.stock]);
    if (this.hist.length > 4000) this.hist = this.hist.filter((_, i) => i % 2);
    for (const g of MERC_GOALS) if (!this.passed[g.id] && g.test(this)) { this.passed[g.id] = Math.round(this.time); this.emit('goal', { goal: g }); }
  }
  goal() { return MERC_GOALS.find(g => !this.passed[g.id]); }
  stage() { return this.gone ? 'Gone' : this.broken ? 'Unwrapping' : this.mass < 0.75 ? 'Core' : this.works.some(w => w.type === 'splitter' && w.paid) ? 'Opening' : 'Scraping'; }

  // why a work is slow, in words
  why(w) {
    return { ok: 'Working', building: 'Being built', idle: 'Nothing to carry', busy: 'Full. More lifting would help', nolift: w.type === 'mine' ? 'No launch track or ring touches it' : 'No finished ring above it', empty: 'Nothing is left below it', hot: 'Too hot. Add radiators beside it', full: 'The track or ring above is full', power: 'Not enough power', night: 'Night. The Sun will come back', noring: 'The ring has not reached it yet', nometal: 'No spare metal to work with' }[w.state] || '';
  }

  // ---------------- saving ----------------
  pack() {
    const o = { v: 1, coolDirty: this.coolDirty };
    for (const k of ['seed', 'time', 'stock', 'mirrors', 'engine', 'waste', 'keep', 'split', 'prio', 'nextId', 'mass', 'broken', 'gone', 'done', 'lost', 'now', 'hist', 'passed', 'shares', 'coolN', 'stepN']) o[k] = this[k];
    o.works = this.works.map(w => { const q = Object.assign({}, w); for (const k of ['cells', 'live', 'at', 'used']) delete q[k]; return q; });
    for (const k of ['rock', 'ore', 'core', 'heat', 'cool']) o[k] = Array.from(this[k], v => +v.toPrecision(9));
    return o;
  }
  static unpack(o) {
    const s = new Merc({ seed: o.seed });
    for (const k of Object.keys(o)) if (!['v', 'works', 'rock', 'ore', 'core', 'heat', 'cool'].includes(k)) s[k] = o[k];
    for (const k of ['rock', 'ore', 'core', 'heat', 'cool']) s[k].set(o[k]);
    for (let i = 0; i < Columns.n; i++) s.height(i);
    s.works = o.works.map(w => Object.assign({}, w)); for (const w of s.works) s.setup(w); s.coolDirty = !!o.coolDirty;
    const an = s.time / MERC.DAY * TAU2; s.sun = [Math.cos(an), 0, Math.sin(an)];
    return s;
  }
}
const TAU2 = Math.PI * 2;

const MERC_GOALS = [
  { id: 'mine', name: 'Open a strip mine', hint: 'Switch the view to Metal, choose Strip mine, and drag outward on the richest ground.', test: (s) => s.works.some(w => w.type === 'mine' && w.paid >= w.cost) },
  { id: 'lift', name: 'Get metal into orbit', hint: 'Drag a launch track so that it touches the mine.', test: (s) => s.now.metal > 0.3 },
  { id: 'power', name: 'Get more power', hint: 'Digging and lifting need energy. Solar fields work by day.', test: (s) => s.now.solar > 8 },
  { id: 'ring', name: 'Start an orbital ring', hint: 'A ring lifts from everything below it. Aim it over your mines.', test: (s) => s.works.some(w => w.type === 'ring' && w.paid > w.base * 0.3) },
  { id: 'mirrors', name: 'Send 200 Pt of mirrors to the Sun', hint: 'Hang a mirror yard on the ring. It uses the metal you do not hold back.', test: (s) => s.mirrors >= 200 },
  { id: 'cut', name: 'Cut down to the core', hint: 'Put a planet splitter below a ring. The ground beside the trench will sink.', test: (s) => { let n = 0; for (let i = 0; i < Columns.n; i++) if (s.r[i] < MERC.CORE) n++; return n > 20; } },
  { id: 'half', name: 'Take a third of Mercury apart', hint: 'More power, more rings, more splitters. Watch the heat.', test: (s) => s.mass < 0.667 },
  { id: 'engine', name: 'Finish the star engine', hint: 'Move the slider for spare metal from mirrors to the engine. When to switch is up to you.', test: (s) => s.done > 0 },
  { id: 'gone', name: 'Take all of Mercury apart', hint: 'When the ground breaks up, only works in orbit remain.', test: (s) => s.gone },
];
