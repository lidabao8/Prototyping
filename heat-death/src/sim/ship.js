import { SIGMA, HULL_EMIT, HULL_C, MIN_BLOCK_T, WEAPONS, makeSpec } from './data.js';
import { clamp, wrap, hyp, approach, TAU } from './util.js';

let nextId = 1;
export const resetIds = () => { nextId = 1; };
export const newId = () => nextId++;

export class Ship {
  constructor(hull, o = {}) {
    this.id = newId();
    this.kind = 'ship';
    this.hull = hull;
    this.spec = makeSpec(hull, o.fittings);
    this.name = o.name || this.spec.name;
    this.team = o.team ?? this.spec.team;
    this.x = o.x || 0; this.y = o.y || 0;
    this.vx = o.vx || 0; this.vy = o.vy || 0;
    this.a = o.a || 0; this.w = 0;
    this.hpMax = this.spec.hp * (o.hpScale || 1);
    this.hp = this.hpMax;
    this.alive = true;
    this.tag = o.tag || '';
    // heat state
    this.T = o.T || this.spec.hot || 320;       // sink
    this.Th = 180;                              // hull skin
    this.radT = [200, 200];                     // panel temperature: port, starboard
    this.radOpen = [0, 0];                      // 0 folded, 1 open
    this.radHp = [1, 1];
    this.noz = 0;                               // engine glow, 0 to 1
    this.flash = 0;                             // GW, short light from a gun
    this.over = 0;                              // seconds above the limit
    this.gas = this.spec.gas;
    this.blocks = this.spec.blocks;
    this.darts = this.spec.darts;
    this.cool = this.spec.weapons.map(() => 0);
    this.castCool = 0;
    this.weapon = 0;
    this.beam = null;
    this.tracks = new Map();
    this.noise = 1;
    this.think = 0;                             // 1 fast thought, -1 slow thought
    this.ctl = { turn: 0, aimA: null, thr: 0, sx: 0, sy: 0, fire: false, ax: 1, ay: 0, rad: [false, false], cast: false };
    this.thr = 0;
    this.stats = { shots: 0, hits: 0, dumped: 0, peakT: this.T, seen: 0, cast: 0, dealt: 0 };
    this.ai = null;
    this.invulnerable = !!o.invulnerable;
  }
  get weaponId() { return this.spec.weapons[this.weapon]; }
  get heatFrac() { return clamp((this.T - 300) / (this.spec.Tmax - 300), 0, 1.5); }
  radKappa(i) { return 0.9 * SIGMA * this.spec.rad * 1e-9 * this.radHp[i]; }           // GW / K4
  radPower(i) { return this.radKappa(i) * this.radT[i] ** 4 * this.radOpen[i]; }          // GW
  hullPower() { return HULL_EMIT * this.Th ** 4; }                                         // GW
  // Unit normal of a panel. Index 0 is port (left of the nose), 1 is starboard.
  radNormal(i) { const b = this.a + (i === 0 ? Math.PI / 2 : -Math.PI / 2); return [Math.cos(b), Math.sin(b)]; }

  // Power that this ship seems to have, seen along the direction (dx, dy), as if it radiated the same in all directions.
  // A weak burn has a cooler plume, so it shines much less than its share of the thrust.
  // A flat panel follows the cosine law, so its middle lobe is four times brighter than its true power.
  signature(dx, dy) {
    const s = this.spec;
    let P = this.hullPower() + this.flash;
    for (let i = 0; i < 2; i++) {
      const p = this.radPower(i);
      if (p > 0) { const n = this.radNormal(i), c = n[0] * dx + n[1] * dy; P += p * (0.012 + (c > 0 ? 4 * c : 0)); }
    }
    if (this.noz > 0.002) {
      const c = -(Math.cos(this.a) * dx + Math.sin(this.a) * dy);
      P += Math.pow(this.noz, 1.8) * s.plume * (0.35 + 0.3 * (1 + c) + (c > 0 ? c * 0.8 : 0));
    }
    return P;
  }
  // The largest signature in any direction, for a quick estimate.
  signatureMax() { let m = 0; for (let i = 0; i < 16; i++) { const b = i * TAU / 16; m = Math.max(m, this.signature(Math.cos(b), Math.sin(b))); } return m; }

  step(world, dt) {
    const s = this.spec, c = this.ctl;
    // turn: gyros make no heat
    const acc = s.turn * 3.2;
    let want = clamp(c.turn, -1, 1) * s.turn;
    if (c.aimA != null) {
      const d = wrap(c.aimA - this.a);
      want = clamp(Math.sign(d) * Math.sqrt(2 * acc * 0.55 * Math.abs(d)), -s.turn, s.turn);
      if (Math.abs(d) < 0.01 && Math.abs(this.w) < 0.1) want = 0;
    }
    this.w = approach(this.w, want, acc * dt);
    this.a = wrap(this.a + this.w * dt);

    // engine
    this.thr = clamp(c.thr, 0, 1);
    const fx = Math.cos(this.a), fy = Math.sin(this.a);
    if (this.thr > 0) { this.vx += fx * s.accel * this.thr * dt; this.vy += fy * s.accel * this.thr * dt; }
    this.noz += (this.thr - this.noz) * (1 - Math.exp(-dt / (this.thr > this.noz ? 0.25 : 1.6)));
    // cold gas: no heat, but the supply is small
    let gx = c.sx, gy = c.sy; const gl = hyp(gx, gy);
    this.gasOn = false;
    if (gl > 0.05 && this.gas > 0) {
      const k = 0.022 * dt / Math.max(1, gl);
      this.vx += gx * k; this.vy += gy * k; this.gas = Math.max(0, this.gas - 0.022 * dt * Math.min(1, gl)); this.gasOn = true; this.gasDir = [gx / gl, gy / gl];
    } else this.gas = Math.min(s.gas, this.gas + 0.0025 * dt * (s.gas > 0 ? 1 : 0));
    const g = this.pull = world.gravityAt(this.x, this.y);
    this.vx += g[0] * dt; this.vy += g[1] * dt;
    for (const q of world.wells) { const r = hyp(this.x - q.x, this.y - q.y); if (r < 1.7) this.damage(world, 9 * (1.7 / Math.max(r, 0.4)) ** 3 * dt, null, 'tide'); }
    if (s.fixed) { this.vx = this.vy = 0; }
    this.x += this.vx * dt; this.y += this.vy * dt;

    this.stepHeat(world, dt);
    this.stepWeapons(world, dt);
  }

  stepHeat(world, dt) {
    const s = this.spec;
    const think = this.think > 0 ? 1.1 * s.thinkHeat : 0;
    const idle = s.idle * (this.think < 0 ? 0.4 : 1);
    let q = this.thr * s.engHeat + idle + think;
    for (let i = 0; i < 2; i++) {
      const open = this.ctl.rad[i] && s.rad > 0 && this.radHp[i] > 0.05;
      this.radOpen[i] = approach(this.radOpen[i], open ? 1 : 0, dt / 1.1);
      const target = open ? this.T * 0.985 : this.Th;
      this.radT[i] += (target - this.radT[i]) * (1 - Math.exp(-dt / (open ? 1.3 : 1.0)));
      const p = this.radPower(i);
      q -= p; this.stats.dumped += p * dt;
    }
    const leak = s.leak * Math.max(0, this.T - this.Th);
    q -= leak;
    this.T = Math.max(60, this.T + q * dt / s.C);
    // The skin is thin, so solve it with small implicit steps.
    const n = 2, h = dt / n;
    for (let i = 0; i < n; i++) {
      const P = leak + (this.warm || 0);
      const f = HULL_EMIT * this.Th ** 3;
      this.Th = (this.Th + P * h / HULL_C + 3 * f * this.Th * h / HULL_C) / (1 + 4 * f * h / HULL_C);
    }
    this.warm = 0;
    this.flash *= Math.exp(-dt / 0.45);
    if (this.flash < 1e-5) this.flash = 0;
    // Repair needs a cool ship and some quiet. It stops at 60% of the hull.
    if (this.T < 800 && this.hp < this.hpMax * 0.6 && (!this.lastHit || world.t - this.lastHit.t > 10)) this.hp = Math.min(this.hpMax * 0.6, this.hp + this.hpMax * 0.006 * dt);
    if (this.T > this.stats.peakT) this.stats.peakT = this.T;
    if (this.T > s.Tmax) {
      this.over += dt;
      this.damage(world, dt * (3 + 0.05 * (this.T - s.Tmax)), null, 'heat');
    } else this.over = Math.max(0, this.over - dt * 2);
  }

  addHeat(gj) { this.T += gj / this.spec.C; }

  stepWeapons(world, dt) {
    const s = this.spec, c = this.ctl;
    for (let i = 0; i < this.cool.length; i++) this.cool[i] = Math.max(0, this.cool[i] - dt);
    this.castCool = Math.max(0, this.castCool - dt);
    this.beam = null;
    if (c.cast) { c.cast = false; this.cast(world, c.ax, c.ay); }
    if (!c.fire || !s.weapons.length) return;
    const id = this.weaponId, w = WEAPONS[id];
    if (w.kind === 'beam') {
      this.addHeat(w.heat * s.gunHeat * dt); this.flash = Math.max(this.flash, w.flash);
      world.fireBeam(this, w, c.ax, c.ay, dt);
      return;
    }
    if (this.cool[this.weapon] > 0) return;
    if (w.kind === 'dart') {
      if (this.darts <= 0) { world.emit('empty', { ship: this, what: 'dart' }); this.cool[this.weapon] = 0.5; return; }
      this.darts--;
    }
    this.cool[this.weapon] = w.cool;
    this.addHeat(w.heat * s.gunHeat);
    this.flash += w.flash;
    this.stats.shots++;
    world.fire(this, id, w, c.ax, c.ay);
  }

  // Cast a block: put up to 24% of the sink's heat in a lump of metal and throw it away.
  cast(world, dx, dy) {
    if (this.blocks <= 0 || this.castCool > 0) { world.emit('empty', { ship: this, what: this.blocks > 0 ? 'wait' : 'block' }); return false; }
    if (this.T < MIN_BLOCK_T) { world.emit('coldblock', { ship: this }); return false; }
    this.blocks--; this.castCool = 1.5; this.stats.cast++;
    const dT = Math.min((this.T - 330) * 0.42, 330), heat = dT * this.spec.C;
    this.T -= dT;
    world.addBlock(this, heat, dx, dy);
    return true;
  }

  damage(world, amount, from, kind) {
    if (!this.alive || this.invulnerable) return;
    this.hp -= amount;
    if (from && from.stats) from.stats.dealt += amount;
    this.lastHit = { t: world.t, from: from ? from.id : 0, kind };
    if (this.hp <= 0) { this.hp = 0; this.alive = false; world.kill(this, from, kind); }
  }
}
