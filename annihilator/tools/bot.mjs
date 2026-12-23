// Balance check. The bot tries a few random build plans before each wave, simulates each one,
// and keeps the best. Few tries behave like a new player, many tries like a careful one.
// Usage: node tools/bot.mjs [tries] [runs] [map id]  (run one process per map to save time)
import { Game } from '../src/sim.js';
import { MAPS, TOWERS, ORDER, BOARD, upgradeCost } from '../src/data.js';
const pick = a => a[Math.floor(Math.random() * a.length)];
const copy = g => {
  const c = new Game(g.map); c.wave = g.wave; c.chalk = g.chalk; c.lives = g.lives; c.endless = g.endless; c.kills = g.kills; c.preview = c.buildWave(c.wave);
  c.towers = g.towers.map(t => ({ ...t, cd: 0.3 })); return c;
};
const spots = new Map();
function spotsFor(map, r) {
  const key = map.id + r; if (spots.has(key)) return spots.get(key);
  const g = new Game(map), l = [];
  for (let x = -13; x <= 13; x++) for (let z = -7; z <= 7; z++) if (g.canPlace(x, z)) {
    let c = 0; for (const p of g.paths) for (const q of p.p) if (Math.hypot(q.x - x, q.z - z) < r) c++;
    l.push([c, x, z]);
  }
  l.sort((a, b) => b[0] - a[0]); const o = l.slice(0, 40); spots.set(key, o); return o;
}
function plan(g) {
  const types = ORDER.filter(t => g.unlocked(t));
  for (let i = 0; i < 14; i++) {
    if (Math.random() < 0.45 && g.towers.length > 2) { const t = pick(g.towers); g.upgrade(t); }
    else { const t = pick(types), s = pick(spotsFor(g.map, TOWERS[t].range[0])); g.build(t, s[1], s[2]); }
    if (Math.random() < 0.08) break;
  }
  for (const t of g.towers) { const d = TOWERS[t.type]; if (d.dial && Math.random() < 0.6) g.dial(t, Math.random() < 0.6 ? d.dial[t.level] : d.min + Math.floor(Math.random() * d.dial[t.level])); }
}
function play(g, clicks = 0.7) {
  g.startWave(); let n = 0;
  while (g.active && !g.over && n++ < 60 * 400) {
    g.step(1 / 60);
    if (n % 40 === 0 && Math.random() < clicks) {
      const e = g.enemies.filter(e => { const v = g.value(e); return v !== null && !e.fact && Math.abs(v) <= 3; }).sort((a, b) => b.s - a.s)[0];
      if (e) g.tick(e);
    }
    g.events.length = 0;
  }
  return g;
}
const [tries, runs] = [+(process.argv[2] || 6), +(process.argv[3] || 6)];
for (const m of MAPS.filter(m => !process.argv[4] || m.id === process.argv[4])) {
  const loss = Array(m.waves.length + 1).fill(0), use = {}; let won = 0, lives = 0, reach = 0;
  for (let r = 0; r < runs; r++) {
    let g = new Game(m);
    while (!g.over) {
      let best = null;
      for (let i = 0; i < tries; i++) {
        const c = copy(g); if (i) plan(c); const keep = copy(c); play(c);
        const v = c.lives * 100 + c.chalk + c.towers.reduce((s, t) => s + t.spent, 0) * 0.9 + Math.random();
        if (!best || v > best.v) best = { v, c, keep };
      }
      loss[g.wave] += g.lives - best.c.lives; const over = best.c.over; g = over ? best.c : copy(best.c);
    }
    reach += g.wave; if (g.over === 'won') { won++; lives += g.lives; }
    for (const t of g.towers) use[t.type] = (use[t.type] || 0) + 1 / runs;
  }
  console.log(m.id, `won ${won}/${runs}`, 'lives', (lives / (won || 1)).toFixed(1), 'waves', (reach / runs).toFixed(1), '\n  lives lost per wave', loss.map(x => (x / runs).toFixed(1)).join(' '), '\n  towers', Object.entries(use).map(([k, v]) => k + ':' + v.toFixed(1)).join(' '));
}
