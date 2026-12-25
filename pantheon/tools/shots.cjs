// Takes pictures in a real browser. Usage: node tools/shots.cjs out-folder [years] [seed] [pictures, such as title,home]
// Needs Playwright and a server at port 8123 in this folder.
const { chromium } = require('playwright'); const [out, years = 0, seed = 3, only = 'title,home,nation,near,system'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1200, height: 720 } }); const err = []; p.on('pageerror', (e) => err.push(e.stack.slice(0, 700))); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) err.push(m.text().slice(0, 900)); });
  await p.goto(`http://localhost:8123/?manual&keep&q=1&seed=${seed}`); await p.waitForFunction('window.game', null, { timeout: 20000 }).catch(() => {}); const run = (n, dt = 0.05) => p.evaluate(([n, dt]) => { for (let i = 0; i < n; i++) game.step(dt); }, [n, dt]); const shot = async (n) => { await p.screenshot({ path: `${out}/${n}.png` }); console.log(n, Math.round(performance.now() / 1000) + ' s'); };
  try { const on = (k) => only.split(',').includes(k); if (on('title')) { await run(4); await shot('title'); } await p.evaluate((y) => { game.ui.cover(false); const s = game.speed; game.speed = 0; game.sim(y * 10); game.V.yearL = undefined; game.step(0.01); game.speed = s; game.V.go(game.home().id); }, +years); await run(on('home') ? 9 : 2, 0.3); if (on('home')) await shot('home');
    if (on('cover')) { await p.addStyleTag({ content: 'body > :not(canvas) { visibility: hidden !important; } body > :not(canvas) * { visibility: hidden !important; }' }); await p.evaluate(() => { const V = game.V, S = game.S, h = game.home(), c = S.cities.filter((c) => c && c.pid === h.id).sort((a, b) => b.pop - a.pop)[0]; V.distT = h.R * 2.5; V.look(c.d); }); await run(8, 0.3); await shot('cover'); }
    if (on('nation') || on('near')) { await p.evaluate(() => { const S = game.S, n = S.nations.filter((n) => n && n.id < 250 && !n.dead).sort((a, b) => b.pop - a.pop)[0]; game.ui.act('nation', n.id); game.V.look(S.cities[n.cap].d); }); await run(on('nation') ? 8 : 2, 0.3); if (on('nation')) await shot('nation'); }
    if (on('near')) {
    await p.evaluate(() => { game.ui.show(null); const V = game.V, h = game.home(); V.distT = h.R * 1.28; }); await run(9, 0.3); await shot('near'); }
    if (on('system')) { await p.evaluate(() => { game.V.go(0); }); await run(9, 0.3); await shot('system'); } } catch (e) { err.push(String(e)); }
  console.log(err.length ? 'ERRORS\n' + [...new Set(err)].slice(0, 6).join('\n') : 'no errors'); await b.close();
})();
