/**
 * Plays every level in the real game, in a browser, from the solver's plan.
 * The view is held about a degree off the perfect one, because a player is never exact.
 * Usage: npm run build && npx vite preview --port 4173 &  then: npm run play
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const plans = JSON.parse(readFileSync('scripts/plan.json', 'utf8'));
const url = process.argv[2] ?? 'http://localhost:4173/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 480, height: 320 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(url + '#level-1');
await page.waitForFunction(() => window.game);
let bad = 0;
for (const [i, plan] of plans.entries()) {
  const r = await page.evaluate(({ i, plan }) => {
    const g = window.game;
    // Run the game's own update without drawing, so that this is quick.
    g.frame = () => {}; g.stage.draw = () => false; g.go = () => {}; g.ui.finale = () => {};
    g.load(i); g.fly = 0;
    const w = g.world, log = []; let worst = 0;
    const P = w.worldPosition().clone();
    const last = P.clone(), q = P.clone();
    const tick = () => {
      const place = w.place.kind;
      const x0 = last.dot(w.view.right), y0 = last.dot(w.view.up);
      const before = w.view.yaw, beforeP = w.view.pitch;
      const shape = () => w.bodies.map(b => [b.angle, b.offset.y].map(x => x.toFixed(5))).join();
      const old = shape(); g.update(1 / 60); const still = old === shape(); w.worldPosition(q);
      // With the camera at rest, the walker must never jump on the screen.
      if (still && Math.abs(before - w.view.yaw) + Math.abs(beforeP - w.view.pitch) < 1e-5)
        { const d = Math.hypot(q.dot(w.view.right) - x0, q.dot(w.view.up) - y0); if (d > 0.06 && log.length < 4) log.push(`${d.toFixed(3)} ${place}>${w.place.kind} ${w.bodies.map(b => b.spin.toFixed(4))}`); worst = Math.max(worst, d); }
      last.copy(q); return place;
    };
    const run = (n, until) => { for (let k = 0; k < n; k++) { tick(); if (until?.()) return true; } return !until; };
    const at = b => w.place.kind === 'surface' && w.place.surface.body === b;
    const walk = (s, p) => { let ok = false; for (let t = 0; t < 60 && !ok; t++) { ok = g.walkTo(s, p); if (!ok) run(12); } if (!ok) return false; return run(3000, () => !g.path && w.place.kind === 'surface'); };
    for (const [n, st] of plan.entries()) {
      const from = w.ports[st.from], to = w.ports[st.to];
      for (const p of w.pads) if (!p.down && at(p.body)) { if (!walk(w.surfaceAt(p.body, p.p), p.p)) return { ok: false, why: `step ${n}: pad`, worst }; run(320); }
      const drift = w.bodies.some(b => b.def.drift);
      if (st.turn.length) for (const [b, a] of st.turn) {
        const body = w.bodies[b]; if (body.def.rotor.heavy && w.carries(body)) continue;
        g.grab = { body, want: a, last: 0 }; run(600, () => Math.abs(a - body.angle) < 0.004); g.grab = null; run(40);
      }
      const inside = to.mid.clone().addScaledVector(to.out, -0.6);
      const aim = () => {
        let y = st.yaw, p = st.pitch;
        if (drift) { const [h, l] = from.worldMid.y > to.worldMid.y ? [from.worldMid, to.worldMid] : [to.worldMid, from.worldMid]; y = Math.atan2(h.x - l.x, h.z - l.z); p = Math.atan2(h.y - l.y, Math.hypot(h.x - l.x, h.z - l.z)); }
        g.yaw = y + 0.02; g.pitch = p - 0.015;
      };
      const near = from.mid.clone().addScaledVector(from.out, -0.6);
      if (at(from.body) && from.surface !== w.place.surface || from.mid.distanceTo(w.place.p) > 1.5) walk(from.surface, near);
      aim(); run(120);
      let ok = false;
      for (let k = 0; k < 400 && !ok; k++) { aim(); ok = !!g.walkTo(to.surface, inside); run(5); }
      if (!ok) return { ok: false, why: `step ${n}: no route ${from.body.def.id}->${to.body.def.id}`, worst };
      if (!run(1500, () => { if (drift) aim(); return at(to.body) && !g.path; })) return { ok: false, why: `step ${n}: did not arrive ${from.body.def.id}->${to.body.def.id}`, worst };
    }
    // Leave the broken view behind: the last stretch must work from any viewpoint.
    const s = w.surfaceAt(w.goal.body, w.goal.p);
    g.walkTo(s, w.goal.p);
    const won = run(1500, () => g.leaving > 0);
    return { ok: won, why: (won ? '' : 'goal not reached ') + log.join(' | '), worst };
  }, { i, plan });
  if (!r.ok || r.worst > 0.06) bad++;
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${i + 1}  largest step on screen ${r.worst.toFixed(3)} ${r.why}`);
}
if (errors.length) { console.log(errors.slice(0, 5).join('\n')); bad++; }
await browser.close();
process.exit(bad ? 1 : 0);
