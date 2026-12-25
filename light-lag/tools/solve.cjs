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
const S = module.exports = {
  *first(w) { w.send('k1', [go(w, 'hektor'), go(w, 'jup')]); },
  *where(w) { w.send('k2', [{ op: 'go', x: 17, y: -26.95 }]); },
  *breath(w) { w.send('k3', [go(w, 'hektor'), go(w, 'jup'), waitC(720), go(w, 'pat')]); },
  *flash(w) { w.send('k4', [], fl(180)); w.send('k5', [go(w, 's2')], fl(180)); w.send('k6', [go(w, 's3')], fl(210)); },
  *far(w) { w.send('h1', [{ op: 'go', x: 12, y: 24, cruise: 0.45 }]); yield 260; w.send('k7', [grab(w, 'core'), go(w, 'ach')]); },
  *step(w) { const T = 400; for (const [k, m] of [['k1', 'm1'], ['k2', 'm2'], ['k3', 'm3']]) w.send(k, markFor(w, k, [go(w, m)], 'c', T)); },
  *ears(w) { yield 160; w.send('k8', [{ op: 'go', x: 114, y: 47, cruise: 0.45 }]); },
  *runner(w) { for (const k of ['k8', 'k9', 'k10']) w.send(k, [grab(w, 'run', { cruise: 0.3 })]); },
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
  *reply(w) { const T = 560; for (const k of ['k1', 'k2', 'k3']) w.send(k, markFor(w, k, [], 'vis', T)); }
};
S.run = function (m, gen, limit) {
  const w = new LL.World(m), g = (gen || S[m.id])(w); let r = g.next();
  while (w.t < (limit || 4000) && !w.outcome) { while (!r.done && w.t >= r.value) r = g.next(); w.step(); }
  return w;
};
if (require.main === module) {
  let bad = 0; const only = process.argv[2];
  for (const m of LL.MISSIONS) {
    if (only && m.id !== only) continue;
    const t0 = Date.now(), w = S.run(m), o = w.outcome;
    console.log((o && o.win ? 'ok  ' : 'FAIL'), m.id.padEnd(8), o ? LL.clock(o.t) + ' (' + o.t + ') ' + (o.why || '') : 'no end', '| orders', w.sent.length, '| stars', LL.starsFor(m, w).filter(s => s.ok).length, '|', Date.now() - t0, 'ms');
    if (!o || !o.win || only) { bad++; console.log(w.news.map(n => '   ' + n.t + ' <- ' + (n.tr || 0).toFixed(1) + ' ' + n.text).join('\n')); }
  }
}
