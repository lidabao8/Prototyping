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
    const s = this.s, N = s.now, A = 13 * DEG, sum = (L) => L.reduce((q, w) => q + s.cap(w), 0);
    const mines = this.have('mine'), tracks = this.have('track'), rings = this.have('ring'), splits = this.have('splitter'), yards = this.have('yard'), wings = this.have('wings');
    const open = s.works.filter(w => w.paid < w.cost), bill = open.reduce((q, w) => q + w.cost - w.paid, 0);
    s.split = s.mirrors >= this.o.engineAt ? 1 : 0;
    s.keep = s.split ? 300 : Math.max(60, N.metal * 5);
    s.prio.yard = 3;
    if (s.gone) return;
    if (!s.broken && !tracks.length && !rings.length) { // begin on the richest ground of the equator
      let b = 0, bi = 0; for (let i = 0; i < Columns.n; i++) if (Math.abs(Columns.at(i)[1]) < 0.12 && s.grade[i] > b) { b = s.grade[i]; bi = i; }
      const p = this.p = Columns.at(bi), t = V3.cross([0, 1, 0], p), at = (g) => V3.norm(V3.mad(p, Math.cos(g), t, Math.sin(g)));
      s.place({ type: 'track', p: at(-0.3), q: at(0.3) }); s.place({ type: 'mine', p: V3.norm(V3.mad(p, 1, [0, 1, 0], 0.2)), a: A });
      return;
    }
    const lift = sum(tracks) + sum(rings), dig = sum(mines) + sum(splits), power = N.demand < N.supply * 0.95;
    if (!s.broken && splits.length < 2) {
      if (!power && this.have('solar').length < 10 && s.stock > 40 && !open.some(w => w.type === 'solar')) { if (!this.spot('solar', A, (p) => V3.dot(p, s.sun) * 0.2 - Math.abs(p[1] - 0.6)).err) return; }
      if (mines.reduce((q, w) => q + WORKS.mine.cap * w.unit, 0) < Math.min(lift, 90) * 1.1 && s.stock > 22 && (power || mines.length < 2)) { if (this.spot('mine', A, (p, i) => s.grade[i] - (s.liftersFor({ type: 'mine', geom: 'disc', p, a: A }).length ? 0 : 9))) return; }
      const hot = mines.find(w => w.T > 1.15); if (hot && s.stock > 40 && this.have('radiator').length < 12) { this.spot('radiator', A, (p) => -V3.angle(p, hot.p)); return; }
    }
    if (!rings.length) { if (N.metal > 5) s.place({ type: 'ring', axis: [0, 1, 0], from: this.p }); return; }
    if (bill > Math.max(150, N.metal * 12)) return;
    const hang = (t, R, a) => { for (let k = 0; k < 28; k++) { const c = s.place({ type: t, ring: R.id, ang: Math.atan2(Math.sin(a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10 * DEG), Math.cos(a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10 * DEG)) }); if (!c.err) return c; } };
    if (!s.split && (!yards.length || sum(yards) < N.metal * 1.2)) { const up = yards.find(w => w.level < 5 && w.paid >= w.cost); if (yards.length < 4 || !up) hang('yard', rings[yards.length % rings.length], 0); else s.upgrade(up.id); return; }
    const hot = splits.filter(w => w.T > 1.25).sort((a, b) => b.T - a.T)[0];
    if (hot && (N.metal > 20 || !power)) { const near = wings.filter(w => V3.angle(s.middle(w), s.middle(hot)) < 0.5), up = near.find(w => w.level < 4 && w.paid >= w.cost); if (near.length > 3 && up) { s.upgrade(up.id); return; } if (near.length < 6) { const R = this.work(hot, rings); hang('wings', R, Merc.ringAngle(R, s.middle(hot))); return; } }
    if (!power) return;
    if (sum(splits) < lift * 0.85) {
      const per = 3; if (splits.length >= rings.length * per) { const w = splits.filter(w => w.level < 5 && w.paid >= w.cost).sort((a, b) => a.level - b.level)[0]; if (w) s.upgrade(w.id); return; }
      const R = rings[splits.length % rings.length], b = 2 + Math.floor(splits.length / rings.length) * 1.3; s.place({ type: 'splitter', p: Merc.ringPoint(R, b), q: Merc.ringPoint(R, b + 0.95) }); return;
    }
    if (rings.length < this.o.rings) { const t = rings.length * 180 / this.o.rings * DEG; s.place({ type: 'ring', axis: [Math.sin(t), Math.cos(t), 0], from: [0, 0, 1] }); } else { const w = rings.filter(w => w.level < 3 && w.paid >= w.cost).sort((a, b) => a.level - b.level)[0]; if (w) s.upgrade(w.id); }
  }
  // the ring a splitter hangs from
  work(w, rings) { const m = this.s.middle(w); return rings.slice().sort((a, b) => Math.abs(V3.dot(a.axis, m)) - Math.abs(V3.dot(b.axis, m)))[0]; }
  run(days, every) {
    const s = this.s, end = s.time + days;
    while (s.time < end && !s.gone) { s.tick(0.1); if (Math.round(s.time * 10) % 30 === 0) this.think(); if (every && Math.round(s.time * 10) % (every * 10) === 0) this.log.push([Math.round(s.time), 'mass', s.mass.toFixed(3), 'metal/d', s.now.metal.toFixed(1), 'pow', s.now.supply.toFixed(0) + '/' + s.now.demand.toFixed(0), 'stock', s.stock.toFixed(0), 'mir', s.mirrors.toFixed(0), 'eng', s.engine.toFixed(0), s.works.map(w => w.type.slice(0, 2) + w.level + ':' + w.state.slice(0, 4)).reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})].map(v => typeof v === 'object' ? JSON.stringify(v) : v).join(' ')); }
    return this;
  }
}
