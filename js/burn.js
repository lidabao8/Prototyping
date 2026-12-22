'use strict';

// Burn time. Thousands of years pass each second, far too fast to simulate the
// factory, so its steady rate is worked out first: a copy of the game runs on
// with nothing in reserve and nothing new built, while the slow things (swarm,
// mirrors, engine wear) are set to the level their supplies can hold forever.

const BURN_ROUNDS = 5, BURN_ROUND_SECS = 40;

class Burn {
  constructor(sim) {
    this.sim = sim;
    const c = this.copy = Save.unpack(JSON.parse(Save.text(sim)), sim);
    c.frozen = true; c.star.deadline = Infinity;
    Burn.lean(c);
    this.round = 0; this.ticks = 0; this.plan = null;
    this.begin();
  }

  // Stockpiles do not count, only what is made and carried. Stores that feed
  // machines stay topped up, as they would be in the long run.
  static lean(c) {
    for (const m of c.mapList) {
      m.queue = [];
      // what a hub always holds back is no use to anyone, except to engines being serviced
      for (const k of ITEM_KEYS) m.stock[k] = Math.min(m.stock[k], m.wear && m.wear[k] ? 30 : c.hubReserve(m) + 30);
      for (const e of m.ents.values()) if (e.slots) for (const s of e.slots) s.n = Math.min(s.n, Math.ceil(Transport.slotCap(e) * (s.mode === 'request' ? 1 : 0.2)));
    }
  }

  begin() {
    const c = this.copy;
    this.launched0 = c.star.launched;
    this.F = [0, 0]; this.flow = 0; this.n = 0;
    this.acc = new Map();
    const m = c.maps.sun;
    if (m) for (const e of m.ents.values()) if (e.built && (e.d.wear || e.d.mirror)) this.acc.set(e, { fed: 0, foil: 0 });
  }

  progress() { return this.plan ? 1 : (this.round + this.ticks / (BURN_ROUND_SECS * 10)) / BURN_ROUNDS; }

  // run the copy for up to ms milliseconds; true once the plan is ready
  work(ms) {
    const t0 = performance.now(), c = this.copy;
    while (!this.plan) {
      for (const [e, a] of this.acc) if (e.d.mirror) a.last = e.data ? e.data.foil : 0;
      c.tick();
      for (const [e, a] of this.acc) {
        if (e.d.wear) a.fed += e.lack ? 0 : 1;
        if (e.d.mirror) a.foil += Math.max(0, (e.data ? e.data.foil : 0) - a.last * (1 - TICK * YEARS_PER_SEC / STAR.FOIL_LIFE));
      }
      this.F[0] += c.star.push[0]; this.F[1] += c.star.push[1]; this.flow += c.star.flow; this.n++;
      if (++this.ticks >= BURN_ROUND_SECS * 10) this.endRound();
      if (performance.now() - t0 > ms) break;
    }
    return !!this.plan;
  }

  endRound() {
    const c = this.copy, secs = this.ticks * TICK, st = c.star;
    const rate = (st.launched - this.launched0) / secs;
    st.swarm = Math.min(STAR.FULL * 1.5, rate * STAR.SWARM_LIFE * c.param('swarmLife') / YEARS_PER_SEC);
    for (const [e, a] of this.acc) {
      if (e.d.wear) e.cond = a.fed / this.ticks;
      if (e.d.mirror) { const cap = e.d.mirror * TIERS[e.tier].rate; (e.data || (e.data = {})).foil = Math.min(cap, a.foil / secs * STAR.FOIL_LIFE / YEARS_PER_SEC); }
    }
    this.round++;
    const F = [this.F[0] / this.n, this.F[1] / this.n], flow = this.flow / this.n;
    this.ticks = 0;
    if (this.round < BURN_ROUNDS) { this.begin(); return; }
    this.finish(F, flow, rate);
  }

  finish(F, flow, rate) {
    const c = this.copy, now = this.sim.star, st = c.star, why = [];
    const now0 = Math.hypot(now.push[0], now.push[1]), then = Math.hypot(F[0], F[1]);
    if (st.swarm < now.swarm * 0.95) why.push(`The swarm can only be kept at ${U.num(st.swarm)} of ${U.num(now.swarm)} collectors. Launch more, faster.`);
    const lack = {}, dry = {};
    for (const [e] of this.acc) {
      if (e.d.wear && e.cond < 0.95) lack[e.lack || Object.keys(e.d.wear)[0]] = 1;
      if (e.d.jet && e.st === 'noinput') dry.plasma = 1;
      if (e.d.jet && e.st === 'nopower') dry.power = 1;
    }
    for (const k of Object.keys(lack)) why.push(`Engines wear out for want of ${ITEMS[k].name.toLowerCase()}. The hub at the Sun has to be sent a steady supply.`);
    if (c.maps.sun && c.maps.sun.list.some(e => (e.d.jet || e.d.stellar) && e.cooling < 0.95)) why.push('Engines run hot and slow down. More stellar radiators beside them would help.');
    if (dry.plasma) why.push('Some engines run short of plasma.');
    if (dry.power) why.push('Some engines have no power.');
    this.plan = {
      force: F, flow, swarm: st.swarm, rate, before: now0, after: then, why,
      ents: [...this.acc.keys()].map(e => ({ id: e.id, cond: e.cond, foil: e.data ? e.data.foil : undefined })),
    };
    this.copy = null;
  }

  // ---------------- burning ----------------
  // returns true when the deadline passed
  step(years) {
    const s = this.sim, st = s.star, left = st.yearsLeft();
    const y = Math.min(years, left > 0 ? left : years);
    st.coast(this.plan.force, y * PHYS.YEAR, this.plan.flow * STAR.UNIT, 4);
    s.time += y / YEARS_PER_SEC;
    st.burnt += y;
    st.mark();
    if (!st.nova && st.yearsLeft() <= 1e-6 * st.deadline) { st.explode(); return true; }
    return false;
  }

  // hand the settled state back to the real game
  stop() {
    const s = this.sim;
    if (!this.plan || !this.used) return;
    s.star.swarm = this.plan.swarm;
    for (const q of this.plan.ents) {
      const e = s.ent(q.id);
      if (!e) continue;
      e.cond = q.cond;
      if (q.foil !== undefined) (e.data || (e.data = {})).foil = q.foil;
    }
    s.star.push = this.plan.force.slice();
  }

  // straight through, for tests
  static through(sim, years) {
    const b = new Burn(sim);
    while (!b.work(50));
    b.used = true;
    for (let t = 0; t < years; t += 5000) if (b.step(Math.min(5000, years - t))) break;
    b.stop();
    return b;
  }
}
