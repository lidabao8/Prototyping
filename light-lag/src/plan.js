// What the computer at the station predicts. It uses only what the station knows.
(function (root) {
  const LL = root.LL, DT = LL.DT;

  LL.SIGNAMES = { flash: 'a solar flash', mark: 'a mark', pulse: 'a pulse', call: 'the call' };
  LL.reflexName = rf => 'on ' + (LL.SIGNAMES[rf.when] || rf.when) + ', ' + rf.ops.map(LL.opName).join(', ').toLowerCase();
  LL.opName = function (o) {
    switch (o.op) {
      case 'go': return (o.pass ? 'Pass ' : 'Go to ') + (o.name || 'point');
      case 'catch': return 'Catch ' + (o.name || 'target');
      case 'ram': return 'Intercept ' + (o.name || 'target');
      case 'wait': return o.kind === 'clock' ? 'Wait until ' + LL.clock(o.t) : o.kind === 'dt' ? 'Wait ' + LL.dur(o.d) + ', its clock' : 'Wait for ' + LL.SIGNAMES[o.sig];
      case 'shield': return 'Shield for ' + LL.dur(o.d);
      case 'mark': return 'Send a mark';
      case 'stop': return 'Stop';
    }
    return o.op;
  };

  // Build a world from known data and run it forward.
  // draft: optional {id, prog, reflex} as if it were sent now.
  LL.predict = function (w, draft, opts) {
    opts = opts || {};
    const b = Object.create(LL.World.prototype);
    Object.assign(b, { m: { }, belief: true, station: Object.assign({}, w.station, { heard: {} }), bodies: w.bodies, shadows: w.shadows, probes: [], things: [], signals: [], flares: [],
      news: [], log: [], sent: [], radio: [], flags: {}, sid: 1e6, goals: [] });
    let i0 = w.i;
    const byId = {};
    for (const p of w.probes) {
      if (p.known.tr < -1e8 || p.known.dead) continue;
      const i = Math.max(p.hist.i0, Math.floor(p.known.tr / DT + 1e-6)), k = Math.max(0, i - p.hist.i0), h = p.hist;
      let s = p.snaps[0]; for (const q of p.snaps) if (q.i <= i) s = q; else break;
      const c = { id: p.id, name: p.name, kind: 'probe', cls: p.cls, a: p.a, sensor: p.sensor, rx: p.rx, hard: p.hard, relay: p.relay, fuel0: p.fuel0, x: h.x[k], y: h.y[k], fuel: h.fuel[k], tau: h.tau[k],
        dead: false, prog: s.prog, pc: s.pc, opTau: s.opTau, opT: s.opT, reflex: s.reflex, stack: s.stack, order: s.order, armT: s.armT, heard: Object.assign({}, s.heard), track: {}, reports: [], rp: 0, snaps: [], known: {}, activeFrom: i, cargo: null, cargoId: s.cargo, shield: false, burn: false };
      LL.setV(c, h.vx[k], h.vy[k]);
      c.hist = new LL.Hist(i); c.hist.fuel = []; c.hist.tau = [];
      b.probes.push(c); byId[c.id] = c; if (i < i0) i0 = i;
    }
    for (const e of w.things) {
      const k = w.seen(e); if (!k || k.dead) continue;
      const i = Math.floor(e.known.tr / DT + 1e-6);
      const c = { id: e.id, name: e.name, kind: 'thing', a: e.plan ? e.a : 0, dark: e.dark, heard: {}, reports: [], rp: 0, carrier: null, loose: e.loose, plan: e.plan, burn: false, x: k.x, y: k.y, activeFrom: i, dead: false, known: {} };
      LL.setV(c, k.vx, k.vy); c.x -= c.vx * (k.t - i * DT); c.y -= c.vy * (k.t - i * DT);
      c.hist = new LL.Hist(i); b.things.push(c); if (i < i0) i0 = i;
    }
    for (const p of b.probes) if (p.cargoId) { const e = b.things.find(q => q.id === p.cargoId); if (e) { e.carrier = p; p.cargo = e; } }
    // orders that the probe may not have
    for (const o of w.sent) {
      const p = byId[o.id]; if (!p || p.order >= o.sid) continue;
      b.signals.push({ id: o.sid, kind: 'order', src: 'station', t: o.t, x: w.station.x, y: w.station.y, em: [{ x: w.station.x, y: w.station.y, t: o.t, n: 'station', passed: {} }], got: { station: o.t }, to: o.id, prog: o.prog, reflex: o.reflex });
      i0 = Math.min(i0, o.i);
    }
    let ds = null;
    if (draft) { ds = { id: 9e5, kind: 'order', src: 'station', t: w.t, x: w.station.x, y: w.station.y, em: [{ x: w.station.x, y: w.station.y, t: w.t, n: 'station', passed: {} }], got: { station: w.t }, to: draft.id, prog: draft.prog, reflex: draft.reflex || null }; b.signals.push(ds); }
    // marks and flashes that the station has heard about
    for (const n of w.news) {
      if (n.type === 'mark') b.signals.push({ id: b.sid++, kind: 'mark', src: n.ent, t: n.tr, x: n.x, y: n.y, em: [{ x: n.x, y: n.y, t: n.tr, n: n.ent, passed: {} }], got: { [n.ent]: n.tr } });
    }
    for (const f of w.flares) if (LL.flareKnown(w, f)) { b.flares.push({ t0: f.t0, x: f.x, y: f.y, beta: f.beta, dur: f.dur, hit: {}, seen: {}, front: true }); }
    for (const f of b.flares) if (f.t0 < i0 * DT) { f.lit = true; b.signals.push({ id: b.sid++, kind: 'flash', src: 'sun', t: f.t0, x: f.x, y: f.y, em: [{ x: f.x, y: f.y, t: f.t0, n: 'sun', passed: {} }], got: { sun: f.t0 } }); }
    const call = w.m.call && w.goals.some(g => g.id === 'b' && !g.hidden) ? w.m.call : null; // a call that is still to come: the forecast assumes a time
    if (call) { const known = w.news.some(n => n.sig === 'call'); b.assume = { id: call.id, t: known ? call.t : Math.max(call.assume, w.t + 30) }; }
    b.i = i0; b.t = i0 * DT; b.i0 = i0;
    for (const p of b.probes) if (p.activeFrom <= b.i) { p.hist.push(p, 0); p.hist.fuel.push(p.fuel); p.hist.tau.push(p.tau); }
    for (const e of b.things) if (e.activeFrom <= b.i) e.hist.push(e, 0);
    const nowI = w.i, maxI = nowI + Math.round((opts.horizon || 2400) / DT);
    const focus = w.m.focus;
    const idle = () => b.i >= nowI + 2 && (!focus || b.signals.every(s => s.kind !== 'mark' || s.over || [].concat(focus).every(f => s.got[f] !== undefined))) && b.signals.every(s => s.over || s.kind !== 'order' || s.got[s.to] !== undefined) && b.probes.every(p => p.dead || (!p.prog[p.pc] && !p.stack)) && b.flares.every(f => (b.t - f.t0 - f.dur) * f.beta > 400);
    while (b.i < maxI && !idle()) b.step();
    if (b.i < nowI) while (b.i < nowI) b.step();
    b.now = {};
    for (const p of b.probes) b.now[p.id] = p.hist.at(w.t, {});
    for (const e of b.things) b.now[e.id] = e.hist.at(w.t, {});
    if (ds) b.draft = { id: draft.id, got: ds.got[draft.id], blocked: ds.blocked && ds.got[draft.id] === undefined };
    return b;
  };
  LL.flareKnown = function (w, f) { return w.t >= f.t0 + Math.hypot(w.station.x - f.x, w.station.y - f.y); };

  // When does a signal sent from (x,y) at time t reach a thing that the station tracks?
  LL.reachTime = function (w, x, y, t, target) {
    if (target.vx === undefined || !target.vx && !target.vy) return t + Math.hypot(x - target.x, y - target.y);
    const px = target.x + target.vx * (t - target.t) - x, py = target.y + target.vy * (t - target.t) - y;
    const A = target.vx * target.vx + target.vy * target.vy - 1, B = 2 * (px * target.vx + py * target.vy), C = px * px + py * py;
    return t + (-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A);
  };
})(typeof window !== 'undefined' ? window : globalThis);
