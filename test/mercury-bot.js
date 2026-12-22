'use strict';
// A scripted player for the Mercury test. It uses only what a player can do.
class MercBot {
  constructor(sim, o) { this.s = sim; this.o = Object.assign({ engineAt: 25000, rings: 5 }, o); this.log = []; }
  spot(type, a, score) {
    const s = this.s; let best = null, bs = -1e9;
    for (let i = 0; i < Columns.n; i += 7) { const p = Columns.at(i), v = score(p, i); if (v <= bs) continue; const c = s.check({ type, p, a }); if (!c.err && !(type === 'mine' && c.dug)) { bs = v; best = p; } }
    return best ? s.place({ type, p: best, a }) : type === 'solar' ? { err: 'none' } : null;
  }
  have(t) { return this.s.works.filter(w => w.type === t); }
  think() {
    const s = this.s, N = s.now, A = 13 * DEG, sum = (L) => L.reduce((q, w) => q + s.cap(w), 0), size = (L) => L.reduce((q, w) => q + (WORKS[w.type].cap || WORKS[w.type].take) * w.cost / w.base * w.unit * s.boost(w.type), 0);
    if (s.gone) return;
    const mines = this.have('mine'), tracks = this.have('track'), rings = this.have('ring'), splits = this.have('splitter'), yards = this.have('yard'), wings = this.have('wings'), recs = this.have('receiver'), forges = this.have('forge');
    const open = s.works.filter(w => w.paid < w.cost), bill = open.reduce((q, w) => q + w.cost - w.paid, 0);
    s.split = s.mirrors >= this.o.engineAt || s.stage >= 5 ? 1 : 0;
    s.keep = s.split ? 300 : Math.max(60, N.metal * 5);
    s.prio.yard = 3;
    if (!tracks.length && !rings.length) { // begin on the richest ground of the equator
      let b = 0, bi = 0; for (let i = 0; i < Columns.n; i++) if (Math.abs(Columns.at(i)[1]) < 0.12 && s.grade[i] > b) { b = s.grade[i]; bi = i; }
      const p = this.p = Columns.at(bi), t = V3.cross([0, 1, 0], p), at = (g) => V3.norm(V3.mad(p, Math.cos(g), t, Math.sin(g)));
      s.place({ type: 'track', p: at(-0.3), q: at(0.3) }); s.place({ type: 'mine', p: V3.norm(V3.mad(p, 1, [0, 1, 0], 0.2)), a: A });
      return;
    }
    if (bill > Math.max(60, N.metal * 12)) return;
    const better = Object.keys(ADVANCES).find(k => ADVANCES[k].stage <= s.stage && !s.adv[k] && s.stock > ADVANCES[k].cost * 1.2 && N.metal * 25 > ADVANCES[k].cost); if (better) s.advance(better);
    // the smallest finished one of a kind, if it may grow
    const grow = (L) => { const w = L.filter(w => w.level < s.topLevel() && w.paid >= w.cost).sort((a, b) => a.level - b.level)[0]; return w && s.upgradeCost(w) < Math.max(150, N.metal * 30) ? !s.upgrade(w.id).err : false; };
    const hang = (t, R, a) => { for (let k = 0; k < 28; k++) { const c = s.place({ type: t, ring: R.id, ang: Math.atan2(Math.sin(a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10 * DEG), Math.cos(a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10 * DEG)) }); if (!c.err) return true; } return false; };
    const power = N.demand < N.supply * 0.95, solar = this.have('solar');
    if (!power) {
      if (recs.length && N.light > N.take * 0.9) { if (size(recs) < N.light * 1.3) { if (recs.length < 6) hang('receiver', rings[recs.length % rings.length], 1); else grow(recs); return; } }
      else if (s.stage < 3 && s.stock > 40) { if (solar.length < 8 ? !this.spot('solar', A, (p) => V3.dot(p, s.sun) * 0.2 - Math.abs(p[1] - 0.6)).err : grow(solar)) return; }
    }
    const lift = sum(tracks) + sum(rings), dig = size(mines) + size(splits);
    const hot = mines.find(w => w.T > 1.15); if (hot && s.stage >= 1 && s.stage < 4 && s.stock > 40) { const near = this.have('radiator').filter(w => V3.angle(w.p, hot.p) < 0.8); if (near.length < 3 ? this.spot('radiator', A, (p) => -V3.angle(p, hot.p)) : grow(near)) return; }
    if (s.stage < 4 && (power || mines.length < 2) && size(mines) < Math.min(lift, 100) * 1.1 && s.stock > 22) {
      if (mines.length < 5 && this.spot('mine', A, (p, i) => s.grade[i] - (s.liftersFor({ type: 'mine', geom: 'disc', p, a: A }).length ? 0 : 9))) return;
      if (grow(mines)) return;
    }
    if (!rings.length) { if (s.stage >= 1) s.place({ type: 'ring', axis: [0, 1, 0], from: this.p }); else if (N.metal > 3) grow(tracks); return; }
    if (s.stage < 2) return;
    if (!recs.length) { hang('receiver', rings[0], 1); return; }
    if (!s.split && (!yards.length || size(yards) < N.metal * 1.2)) { if (yards.length < 4) hang('yard', rings[yards.length % rings.length], 0); else grow(yards); return; }
    if (s.stage < 3) return;
    const h = splits.filter(w => w.T > 1.25).sort((a, b) => b.T - a.T)[0];
    if (h && (N.metal > 20 || !power)) { const near = wings.filter(w => V3.angle(s.middle(w), s.middle(h)) < 0.5); if (near.length > 3 && grow(near)) return; if (near.length < 6) { const R = this.work(h, rings); hang('wings', R, Merc.ringAngle(R, s.middle(h))); return; } }
    if (!power) return;
    if (s.stage >= 4 && size(forges) < N.matter * 0.8 && N.metal > 80) { if (forges.length < 4) { hang('forge', rings[forges.length % rings.length], -1); return; } if (grow(forges)) return; }
    if (dig < lift * 0.95) {
      if (this.o.pits && grow(mines.filter(w => w.T < 1.2))) return;
      if (splits.length >= rings.length * 3) { grow(splits); return; }
      const R = rings[splits.length % rings.length], b = 2 + Math.floor(splits.length / rings.length) * 1.3; s.place({ type: 'splitter', p: Merc.ringPoint(R, b), q: Merc.ringPoint(R, b + 0.95) }); return;
    }
    if (rings.length < this.o.rings) { const t = rings.length * 180 / this.o.rings * DEG; s.place({ type: 'ring', axis: [Math.sin(t), Math.cos(t), 0], from: [0, 0, 1] }); } else if (rings[0].level < 3) grow(rings);
  }
  // the ring a splitter hangs from
  work(w, rings) { const m = this.s.middle(w); return rings.slice().sort((a, b) => Math.abs(V3.dot(a.axis, m)) - Math.abs(V3.dot(b.axis, m)))[0]; }
  run(days, every) {
    const s = this.s, end = s.time + days;
    while (s.time < end && !s.gone) { s.tick(0.1); if (Math.round(s.time * 10) % 30 === 0) this.think(); if (every && Math.round(s.time * 10) % (every * 10) === 0) this.log.push([Math.round(s.time), 'st', s.stage, 'mass', s.mass.toFixed(3), 'metal/d', s.now.metal.toFixed(1), 'pow', s.now.supply.toFixed(0) + '/' + s.now.demand.toFixed(0), 'stock', s.stock.toFixed(0), 'mir', s.mirrors.toFixed(0), 'eng', s.engine.toFixed(0), s.works.map(w => w.type.slice(0, 2) + w.level + ':' + w.state.slice(0, 4)).reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})].map(v => typeof v === 'object' ? JSON.stringify(v) : v).join(' ')); }
    return this;
  }
}
