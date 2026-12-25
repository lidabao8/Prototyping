// A scripted player. It uses the same pilot as the other ships, and the same markers that the player sees.
import { makeAI, thinkAI, fly, seekVel, avoid } from '../src/sim/ai.js';
import { hyp } from '../src/sim/util.js';
export function attachBot(run) {
  const p = run.player, w = run.world;
  p.ai = makeAI({ speed: 0.45, breathe: 1e9, exhale: 0 });
  p.ai.script = (world, s, dt) => {
    const c = s.ctl, ai = s.ai; c.rad[0] = c.rad[1] = false; s.think = 0;
    const o = run.objectives.find(o => o.state === 'open' && !o.opt && o.goal);
    if (run.choice && run.choice.pick == null) run.choice.pick = run.opts.pick || 'light';
    if (!o) return false;
    ai.quarry = o.ship || null;
    // Hurt or hot: break off, turn one panel away from them and wait. A careful player does the same.
    const near = [...s.tracks.values()].filter(k => k.age < 10 && k.ship.spec.weapons.length);
    if (s.hp < s.hpMax * 0.45 && !ai.rest && !['guard'].includes(o.goal)) ai.rest = world.t + 45;
    if (ai.rest) {
      if (world.t > ai.rest || (s.hp > s.hpMax * 0.58 && s.T < 700)) { if (s.hp > s.hpMax * 0.5 || world.t > ai.rest + 60) ai.rest = 0; }
      if (ai.rest && near.length) { const q = near[0], b = Math.atan2(s.y - q.y, s.x - q.x), d = hyp(q.x - s.x, q.y - s.y); if (d > 6 && !world.rocks.some(k => 0)) { const v = avoid(world, s, [Math.cos(b) * 0.9 - s.x * 0.012, Math.sin(b) * 0.9 - s.y * 0.012]); if (d < 22) { fly(s, v[0], v[1], 0.7, 0.1); c.rad[0] = c.rad[1] = false; for (let i = 0; i < 2; i++) { const n = s.radNormal(i); if (n[0] * (q.x - s.x) + n[1] * (q.y - s.y) < 0) c.rad[i] = s.T > 600; } } else { s.ctl.thr = 0; c.aimA = b + Math.PI / 2; for (let i = 0; i < 2; i++) { const n = s.radNormal(i); c.rad[i] = n[0] * (q.x - s.x) + n[1] * (q.y - s.y) < 0; } } c.fire = false; return true; } }
      else if (ai.rest) { fly(s, 0, 0, 0.3, 0.1); c.rad[0] = c.rad[1] = true; return true; }
    }
    const go = (x, y, sp, thr, stop = true, stealthy = false) => { let v = seekVel(s, x, y, sp, stop); v = avoid(world, s, v); glide(s, v, thr, stealthy); };
    if (o.id === 'turn') { c.aimA = s.a + 1; return true; }
    if (o.goal === 'stop') { fly(s, 0, 0, 1, 0.03); return true; }
    if (o.goal === 'cool') { c.rad[0] = true; return true; }
    if (o.goal === 'cast') { c.ax = 0.3; c.ay = -1; c.cast = s.stats.cast === 0; return true; }
    if (o.goal === 'think') { s.think = 1; return true; }
    if (o.stealth && o.goal === 'goto') { if (run.seenNow > 0.6 && s.tracks.size) return false; go(o.x, o.y, 0.42, 0.12, true, true); return true; }
    if (o.goal === 'shadow') { const u = o.ship, d = hyp(u.x - s.x, u.y - s.y), l = hyp(u.vx, u.vy) || 1; const tx = u.x - u.vx / l * 13, ty = u.y - u.vy / l * 13; let v = [u.vx + (tx - s.x) * 0.08, u.vy + (ty - s.y) * 0.08]; v = avoid(world, s, v); glide(s, v, 0.12, true); return true; }
    if (o.goal === 'goto' || o.goal === 'hold') { const k = [...s.tracks.values()].some(k => k.q > 0.5 && k.ship.spec.weapons.length && !k.ship.ai?.passive); if (k) return false; go(o.x, o.y, 0.6, 0.6); return true; }
    if (o.goal === 'guard') { ai.path = [[o.ship.x + 3, o.ship.y - 3]]; ai.speed = 0.5; ai.home = [o.ship.x, o.ship.y]; ai.leash = 12; return false; }
    if (o.goal === 'kill') { const list = (o.ships || run.objectives.filter(q => q.state === 'open' && q.goal === 'kill').map(q => q.ship)).filter(q => q && q.alive); list.sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y)); const t = list[0]; ai.leash = 0;
      if (t) { ai.quarry = t; ai.path = [[t.x + t.vx * 5, t.y + t.vy * 5]]; ai.pi = 0; if (world.wells.length) { const q = world.wells[0]; ai.orbit = { x: q.x, y: q.y, gm: q.gm, r: hyp(t.x - q.x, t.y - q.y) + 1, dir: -1 }; } } return false; }
    return false;
  };
}

// Use cold gas for small corrections, and the engine only for large ones.
function glide(s, v, thr, stealthy) {
  const dx = v[0] - s.vx, dy = v[1] - s.vy, m = hyp(dx, dy);
  if (stealthy && s.gas > 0.03 && m > 0.02) { s.ctl.sx = dx / m; s.ctl.sy = dy / m; s.ctl.thr = 0; if (m < 0.2) return; }
  const keep = [s.ctl.sx, s.ctl.sy]; fly(s, v[0], v[1], thr, 0.05); if (stealthy) [s.ctl.sx, s.ctl.sy] = keep;
}
