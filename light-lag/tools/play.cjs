// Plays missions through the real interface: it presses the same buttons that a person presses.
// node tools/play.cjs [id ...]   LL_OUT=folder saves pictures.
const { Head, LL } = require('./head.cjs'), S = require('./solve.cjs'), ui = LL.ui, G = LL.G;
const W = +(process.env.LL_W || 1280), H = +(process.env.LL_H || 720);
function center(h, x, y) { // bring a point into the free part of the chart
  const L = G.layout(h.W, h.H).map, c = G.cam, X = c.X(x), Y = c.Y(y);
  if (X < L.x + 20 || X > L.x + L.w - 20 || Y < L.y + 20 || Y > L.y + L.h - 20) { c.x += (X - (L.x + L.w / 2)) / c.k; c.y -= (Y - (L.y + L.h / 2)) / c.k; h.frame(); }
}
function nudge(h, id, get, want, max) { let n = 0; for (const s of [60, 10, 1]) for (;;) { const d = want - get(); if (Math.abs(d) < s - 0.01 && !(s === 1 && Math.abs(d) >= 0.75)) break; if (!h.has(id + (d > 0 ? s : -s))) break; h.click(id + (d > 0 ? s : -s)); if (++n > 200) throw new Error('nudge ' + id); } }
function enter(h, id, prog, rf) {
  const w = G.w; if (G.sel !== id) h.click('card:' + id); if (G.draft.length) h.click('clear');
  prog.forEach((o, i) => {
    if (o.op === 'go' || o.op === 'catch' || o.op === 'ram') {
      const t = o.op === 'go' ? (o.pass ? 'pass' : 'go') : o.op; h.click('tool:' + t);
      let x = o.x, y = o.y; if (o.op !== 'go') { const s = w.seen(w.ent(o.id)); x = s.x; y = s.y; } center(h, x, y); h.map(x, y);
      const d = G.draft[i]; if (!d) throw new Error('no step ' + i + ' ' + o.op + ' tool ' + G.tool + ' hover ' + JSON.stringify(G.hover && Object.keys(G.hover)));
      if (o.op === 'go' && Math.hypot(d.x - o.x, d.y - o.y) > 1.2) throw new Error('step ' + i + ' went to ' + d.x + ',' + d.y + ' not ' + o.x + ',' + o.y); if (o.id && d.id !== o.id) throw new Error('wrong target');
      const c = o.cruise || 0.3; if (d.cruise !== c) { step(h, i); h.click('cr' + i + ':' + LL.CRUISES.indexOf(c)); }
    } else if (o.op === 'wait') { h.click('tool:' + (G.m.noClock ? 'waitdt' : 'wait')); const d = G.draft[i]; step(h, i); if (o.kind === 'hear') h.click('wk' + i + ':2'); else if (o.kind === 'clock') nudge(h, 'wt' + i, () => d.t, o.t); else { if (d.kind !== 'dt') h.click('wk' + i + ':1'); nudge(h, 'wd' + i, () => d.d, o.d); } }
    else if (o.op === 'shield') { h.click('tool:shield'); const d = G.draft[i]; step(h, i); nudge(h, 'sh' + i, () => d.d, o.d); }
    else h.click('tool:' + o.op);
  });
  if (rf) { h.click('rf:1'); nudge(h, 'rfd', () => G.rf.ops[0].d, rf.ops[0].d); }
  const n = w.sent.length; h.frames(2); if (process.env.LL_OUT) h.shot(G.m.id + '-' + n); h.click('send'); if (w.sent.length !== n + 1) throw new Error('not sent');
}
function step(h, i) { h.frames(2); if (G.edit !== i) { const st = ui.scroll.steps; for (let k = 0; k < 6; k++) { const r = ui.rects['step:' + i]; const top = ui.rects['step:0']; if (r) break; } h.click('step:' + i); } const r = ui.rects['step:' + i]; if (ui.scroll.steps) { ui.scroll.steps.to = Math.max(0, i * 34 - 10); h.frames(2); } }
function play(h, m) {
  LL.app.play(m); h.frames(2); const w0 = G.w, q = [], real = w0.send.bind(w0); let inUi = false; w0.send = (id, p, r) => inUi ? real(id, p, r) : q.push([id, p, r]);
  const it = S[m.id](w0); let r = it.next(), guard = 0; const flush = () => { while (q.length) { const [a, b, c] = q.shift(); inUi = true; enter(h, a, b, c); inUi = false; } }; flush();
  while (!G.modal && guard++ < 60000) {
    if (G.radio) h.click('radio'); if (!G.playing && !w0.outcome) h.click('rate2'); h.frame(1 / 20);
    if (!r.done && w0.t >= r.value) { if (G.playing) h.click('play'); r = it.next(); flush(); }
  }
  h.frames(3); return w0;
}
module.exports = { play, enter, center, Head, LL };
if (require.main === module) {
  LL.settings.unlock = true; const h = new Head(W, H), ids = process.argv.slice(2), all = LL.MISSIONS.concat(LL.EXTRA); let bad = 0;
  for (const m of all) { if (ids.length && !ids.includes(m.id)) continue; const t = Date.now(); try { const w = play(h, m); const ok = w.outcome && w.outcome.win && G.modal === 'win'; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', m.id, JSON.stringify(w.outcome), 'orders', w.sent.length, Date.now() - t + ' ms'); if (process.env.LL_OUT) h.shot(m.id + '-end'); } catch (e) { bad++; console.log('FAIL', m.id, e.message.slice(0, 300)); h.shot('fail-' + m.id); } }
  process.exit(bad ? 1 : 0);
}
