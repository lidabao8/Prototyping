// Pictures from the middle of a mission, flown by the scripted player. Usage: node tools/scene.mjs out-folder mission:seconds[:width km[:hull]] ...
import { launch } from './shot.mjs';
const [out, ...list] = process.argv.slice(2); const { page, errors, close } = await launch(+process.env.W || 1440, +process.env.H || 810);
for (const a of list) {
  const [id, t, W = 30, hull] = a.split(':');
  await page.evaluate(async ([id, t, W, hull]) => {
    const h = window.__hd, { attachBot } = await import('/tools/bot.mjs'); const s = h.openSlot(0); if (hull) s.hull = hull; const m = id.startsWith('sk-') ? h.skirmish(id.split('-')[1], id.split('-')[2], 5) : h.MISSIONS.find(m => m.id === id);
    h.fly(m, id.startsWith('sk-') ? { hull: hull || 'wick', fit: {} } : undefined); const g = h.game, r = g.run; attachBot(r); g.control = () => { const p = r.player; g.mx = p.x + p.ctl.ax; g.my = p.y + p.ctl.ay; const q = g.project(g.mx, g.my); h.input.mx = q[0]; h.input.my = q[1]; };
    const ev = r.world.onEvent; r.world.onEvent = null; while (r.world.t < t - 1.2 && r.state === 'play') r.step(); r.world.onEvent = ev; g.cam.want = g.cam.W = W; r.lines.length && (h.hud.shown = Math.max(0, r.lines.length - 1));
    const raf = window.requestAnimationFrame; for (let i = 0; i < 26; i++) { g.frame(1 / 22); h.hud.frame(1 / 22); await new Promise(q => setTimeout(q, 0)); } g.paused = true;
  }, [id, +t, +W, hull]);
  await page.screenshot({ path: `${out}/${a.replace(/:/g, '_')}.png` });
}
console.log(errors.slice(0, 6).join('\n') || 'no errors'); await close();
