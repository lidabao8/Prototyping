// Scripted players for each mission. They send the same orders that a person can send.
// Each player is a generator: it yields a time (or a condition) to wait for.
const LL = globalThis.LL || require('./load.cjs')();
const { stepGo: go, stepCatch: grab, stepRam: ram } = LL;
const fl = d => ({ when: 'flash', ops: [{ op: 'shield', d }] });
const waitC = t => ({ op: 'wait', kind: 'clock', t }), mark = { op: 'mark' };
// Find the wait that makes the forecast mark reach `focus` at time T.
function markFor(w, id, pre, focus, T) {
  let t = T - 100;
  for (let k = 0; k < 12; k++) {
    const b = LL.predict(w, { id, prog: [...pre, waitC(t), mark] });
    const s = b.signals.find(s => s.kind === 'mark' && s.src === id), g = s && s.got[focus];
    if (g === undefined) return null;
    if (Math.abs(g - T) < 0.6) break; t = Math.round((t + T - g) * 2) / 2;
  }
  return [...pre, waitC(t), mark];
}
LL.markFor = markFor;
const answer = d => [{ op: 'wait', kind: 'hear', sig: 'call' }, { op: 'wait', kind: 'dt', d }, mark];
const S = module.exports = {
  *first(w) { w.send('k1', [go(w, 'hektor'), go(w, 'jup')]); },
  *where(w) { w.send('k2', [{ op: 'go', x: 17, y: -26.95 }]); },
  *breath(w) { w.send('k3', [go(w, 'hektor'), go(w, 'jup'), waitC(720), go(w, 'pat')]); },
  *flash(w) { w.send('k4', [], fl(180)); w.send('k5', [go(w, 's2')], fl(180)); w.send('k6', [go(w, 's3')], fl(210)); },
  *far(w) { w.send('h1', [{ op: 'go', x: 12, y: 24, cruise: 0.45 }]); yield 260; w.send('k7', [grab(w, 'core'), go(w, 'ach')]); },
  *step(w) { const T = 400; for (const [k, m] of [['k1', 'm1'], ['k2', 'm2'], ['k3', 'm3']]) w.send(k, markFor(w, k, [go(w, m)], 'c', T)); },
  *ears(w) { yield 160; w.send('k8', [{ op: 'go', x: 114, y: 47, cruise: 0.45 }]); },
  *runner(w) { // come in dark from three sides, then catch
    for (const k of ['k8', 'k9', 'k10']) { const p = w.ent(k), d = Math.hypot(116 - p.x, 24 - p.y), f = (d - 4) / d; w.send(k, [{ op: 'go', x: p.x + (116 - p.x) * f, y: p.y + (24 - p.y) * f, cruise: 0.1, pass: true }, grab(w, 'run', { cruise: 0.45 })]); } },
  *head(w) {
    const put = (id, x) => { const s = w.seen(w.ent('vis')); const y = s.y + s.vy / s.vx * (x - s.x); w.send(id, [{ op: 'go', x, y, cruise: 0.6 }]); };
    const v0 = w.ent('vis').vy;
    put('k11', 240); put('k12', 285); put('k13', 200); yield 60; while (w.seen(w.ent('vis')).vy < v0 + 0.0215) yield w.t + 10; put('k11', 240); put('k12', 285); put('k13', 200);
  },
  *slow(w) {
    let d = 100; const prog = () => [grab(w, 'vis', { cruise: 0.6 }), { op: 'wait', kind: 'dt', d }, mark];
    for (let k = 0; k < 10; k++) { const b = LL.predict(w, { id: 'k14', prog: prog() }), s = b.signals.find(s => s.kind === 'mark'); if (!s) break; d = Math.round(d + (1320 - s.t) / 1.25); }
    w.send('k14', prog());
  },
  *stones(w) { for (let i = 1; i <= 5; i++) w.send('k' + i, [ram(w, 's' + i)]); yield 204; for (const i of [5, 3, 4, 2, 1]) w.send('k' + i, [{ op: 'stop' }]); },
  *pods(w) { w.send('k1', [grab(w, 'a', { cruise: 0.45 }), go(w, 'jup'), grab(w, 'b', { cruise: 0.45 }), go(w, 'jup')]); },
  *thunder(w) { // find a place with the right difference, then the right time
    let best = null; for (let x = 0; x < 45; x += 0.25) { const y = 14, d = Math.hypot(x - 46, y - 20) - Math.hypot(x - 2, y - 24); if (!best || Math.abs(d - 30) < best[1]) best = [x, Math.abs(d - 30)]; }
    w.send('k1', markFor(w, 'k1', [{ op: 'go', x: best[0], y: 14 }], 'a', 360)); },
  *storm(w) { w.send('k5', [{ op: 'go', x: 0, y: 17, cruise: 0.1, pass: true }, { op: 'shield', d: 200 }, go(w, 'hek')]); },
  *deaf(w) { w.send('h1', [{ op: 'go', x: 29, y: 47, cruise: 0.45 }]); yield 480; w.send('k6', [go(w, 'ceres', { cruise: 0.3 })]); },
  *twins(w) { w.send('k1', [{ op: 'go', x: 150, y: -4, cruise: 0.6 }, go(w, 'ceres', { cruise: 0.6 })]); },
  *picture(w) { const s = w.seen(w.ent('s')), x = 40, y = s.y + s.vy / s.vx * (x - s.x); w.send('k1', [{ op: 'go', x, y, cruise: 0.45 }]); },
  *herd(w) { w.send('k1', [{ op: 'go', x: 108, y: 16, cruise: 0.3 }]); },
  *oneear(w) { yield 60; w.send('k1', [{ op: 'go', x: 20, y: 40, cruise: 0.45 }]); yield 420; w.send('k1', [{ op: 'go', x: 58, y: 32, cruise: 0.45 }]); },
  *reply(w) { const T = 560; for (const k of ['k1', 'k2', 'k3']) w.send(k, markFor(w, k, [], 'vis', T));
    while (!w.goals[0].known) yield w.t + 1; yield w.t + 3;
    const reach = (k, d) => { const b = LL.predict(w, { id: k, prog: answer(d) }), s = b.signals.filter(q => q.kind === 'mark' && q.src === k && q.t > w.t).pop(); return s && s.got.vis; }, base = ['k1', 'k2', 'k3'].map(k => [k, reach(k, 1)]), M = Math.max(...base.map(q => q[1]));
    for (const [k] of base) { let d = 1; for (let i = 0; i < 9; i++) d = Math.max(1, Math.round(d + (M - reach(k, d)) * 0.95)); w.send(k, answer(d)); } }
};
S.run = function (m, gen, limit) {
  const w = new LL.World(m), g = (gen || S[m.id])(w); let r = g.next();
  while (w.t < (limit || 4000) && !w.outcome) { while (!r.done && w.t >= r.value) r = g.next(); w.step(); }
  return w;
};
// A simple player for the open watch: gives each new job to the probe that can finish it first.
S.watch = function (seed) {
  const m = LL.watchMission(seed), w = new LL.World(m), busy = {}, given = {}; for (const p of w.probes) if (!p.fixed) w.send(p.id, [], fl(230));
  while (!w.outcome) {
    w.step(); if (w.i % 20) continue;
    for (const p of w.probes) { if (p.known.dead) busy[p.id] = null; const g = w.goals.find(q => q.id === busy[p.id]); if (g && (g.known || g.failed)) busy[p.id] = null; }
    for (const g of w.goals) {
      if (g.known || g.failed || g.done || (given[g.id] && busy[given[g.id]] === g.id)) continue; let best = null;
      let prog; if (g.kind === 'visit' || g.kind === 'data') prog = [go(w, g.at, { cruise: 0.45 })]; else if (g.kind === 'bring') prog = w.seen(w.ent(g.what)) ? [grab(w, g.what, { cruise: 0.45 }), go(w, g.at, { cruise: 0.45 })] : null; else { const c = LL.curves(w); if (c.ears < 3) continue; const x = cross(c.list); if (!x) continue; prog = [{ op: 'go', x: x[0], y: x[1], cruise: 0.45 }]; }
      if (!prog) continue;
      for (const p of w.probes) { if (p.fixed || p.known.dead || busy[p.id]) continue; const b = LL.predict(w, { id: p.id, prog, reflex: fl(230) }), q = b.probes.find(z => z.id === p.id); if (!q) continue; const s = q.snaps.find(z => z.prog === prog && z.pc === prog.length); if (s && s.i * LL.DT < g.until - (g.need > 1 ? g.need : 0) && (!best || s.i < best[1])) best = [p.id, s.i]; }
      if (best) { w.send(best[0], prog, fl(230)); busy[best[0]] = g.id; given[g.id] = best[0]; }
    }
  }
  return w;
};
function cross(list) { let best = null; const f = (x, y) => list.reduce((s, [A, B, d]) => s + Math.pow(Math.hypot(x - A.x, y - A.y) - Math.hypot(x - B.x, y - B.y) - d, 2), 0); for (let x = -80; x <= 80; x += 2) for (let y = -80; y <= 80; y += 2) { const e = f(x, y); if (!best || e < best[2]) best = [x, y, e]; } for (const st of [0.5, 0.1]) for (let k = 0; k < 40; k++) for (const [a, b] of [[st, 0], [-st, 0], [0, st], [0, -st]]) { const e = f(best[0] + a, best[1] + b); if (e < best[2]) best = [best[0] + a, best[1] + b, e]; } return best; }
if (require.main === module) {
  let bad = 0; const only = process.argv[2];
  for (const m of LL.MISSIONS.concat(LL.EXTRA)) {
    if (only === 'extra' ? !m.extra : only && m.id !== only) continue;
    const t0 = Date.now(), w = S.run(m), o = w.outcome;
    console.log((o && o.win ? 'ok  ' : 'FAIL'), m.id.padEnd(8), o ? LL.clock(o.t) + ' (' + o.t + ') ' + (o.why || '') : 'no end', '| orders', w.sent.length, '| stars', LL.starsFor(m, w).filter(s => s.ok).length, '|', Date.now() - t0, 'ms');
    if (!o || !o.win || (only && only !== 'extra')) { bad++; console.log(w.news.map(n => '   ' + n.t + ' <- ' + (n.tr || 0).toFixed(1) + ' ' + n.text).join('\n')); }
  }
}
