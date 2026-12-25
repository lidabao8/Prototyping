// Plays the campaign in a real browser engine through the real menus, with the scripted player at the controls.
// Usage: node tools/campaign.mjs [first] [last] [difficulty]
import { launch } from './shot.mjs';
const [a = 0, z = 11, diff = 'warm'] = process.argv.slice(2); const { page, errors, close } = await launch(960, 540);
await page.evaluate(([a, diff]) => { const h = window.__hd; h.save.settings.difficulty = diff; const s = h.openSlot(0); s.played = 1; for (const m of h.MISSIONS.slice(0, a)) { s.done[m.id] = { time: 200 }; s.parts += m.reward; } h.view.scale = 0.5; h.view.resize(); h.campaign(); }, [+a, diff]);
for (let i = +a; i <= +z; i++) {
  await page.evaluate(i => window.__hd.briefing(window.__hd.MISSIONS[i]), i);
  for (const f of ['Folded fins', 'Whipple plates', 'Superconducting rails']) { const b = page.locator('.fits button:not(.on):not(:disabled)', { hasText: f }); if (await b.count()) await b.first().click(); }
  await page.locator('.act', { hasText: 'Fly' }).click(); let tries = 0, res;
  for (;;) {
    res = await page.evaluate(async () => { const h = window.__hd, { attachBot } = await import('/tools/bot.mjs'), g = h.game, r = g.run; attachBot(r); r.opts.pick = null; g.control = () => {}; let n = 0; const t0 = performance.now(); while (r.state === 'play' && r.world.t < 1500 && !(r.choice && r.choice.pick == null)) { r.step(); if (++n % 1200 === 0) await new Promise(q => setTimeout(q, 0)); if (performance.now() - t0 > 60000) break; } return { state: r.choice ? 'choice' : r.state, reason: r.reason, t: Math.round(r.world.t) }; });
    if (res.state !== 'lose' || tries > 5) break; tries++; await page.locator('.act', { hasText: 'Try again' }).click({ timeout: 20000 });
  }
  if (res.state === 'choice') { await page.locator('.choice .light').click({ timeout: 20000 }); for (let k = 0; k < 6; k++) { await page.waitForTimeout(300); await page.locator('.ending button').click({ timeout: 20000 }); } }
  const h1 = await page.waitForFunction(() => document.querySelector('.box h1')?.textContent, null, { timeout: 30000 }).then(h => h.jsonValue()).catch(() => 'no result screen');
  const s = await page.evaluate(() => { const s = window.__hd.slot(); return { parts: s.parts, done: Object.keys(s.done).length, ending: s.ending, fit: s.fit }; }); console.log(i + 1, JSON.stringify(res), 'lost first:', tries, '|', h1, '|', s.parts, 'parts', s.done, 'done', s.ending || '', JSON.stringify(s.fit)); if (res.state === 'play') break;
}
console.log(errors.slice(0, 5).join('\n') || 'no errors'); await close();
