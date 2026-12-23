// Scenes of the escape. See tools/scenes.cjs.
const { pathToFileURL } = require('url'), path = require('path'); let F; const mod = async () => F ||= await import(pathToFileURL(path.join(__dirname, '../../src/finale.js')).href);
const ship = (g, game) => { g.big(); const s = game.st, c = (x, y, z) => s.cell(x, y, z); s.add(0, 0, 4, 'truss'); s.rebuild(); const t = s.eqs.find(e => e.type === 'thruster'); s.remove(t); for (const [k, x, y, z, d, sl] of [['engine', 0, 0, 4, 4], ['bigtank', 0, 0, 4, 2], ['bigtank', 0, 0, 4, 3], ['guidance', 0, 0, 0, 4, 1]]) s.place(k, c(x, y, z), d, sl || 0, 0, true); s.prop = 380; s.alt = 606; s.water = 58; s.bat = 10; s.eqs.filter(e => e.kind === 'ext').forEach(e => { e.dep = 1; }); game.sights = [1, 2, 3]; game.pl.inv.meal = 12; game.world.leakT = 1e9; };
const skip = (g, game, s) => { game.time += s; g.go(3); };
const burning = async (g, game, n, sec) => { const { fin } = game; ship(g, game); fin.depart(); const d = fin.state.dep; d.x = n - 1; fin.run.per = null; fin.run.o = null; g.go(2); game.time += fin.nextBurn() - 9; fin.run.per = null; fin.run.w = null; g.go(Math.round((9 + sec) * 30)); };
module.exports = {
  tug: async (g, game) => { await mod(); g.site('tug', [20, 0, 0]); game.time = 110; g.at([8, 5, 13], [19, 0, -1]); g.go(40); },
  tugr: async (g, game) => { await mod(); g.site('tug', [20, 0, 0]); game.time = 110; game.pl.tools.cutter = 1; game.hands.select(2); g.at([17.2, 3.1, -10.2], [20, .7, -6.9]); g.go(40); },
  tugo: async (g, game) => { await mod(); const s = g.site('tug', [20, 0, 0]); game.time = 110; const c = s.nodes.find(n => n.id === 0); s.g.remove(c.m); s.nodes.splice(s.nodes.indexOf(c), 1); game.pl.tools.cutter = 1; game.hands.select(2); g.at([19.1, 2.3, -8.1], [20, .8, -7]); g.go(40); },
  engine: async (g, game) => { ship(g, game); game.time = 110; g.at([8, 4, 30], [0, 0, 21]); g.go(60); },
  gpage: async (g, game) => { ship(g, game); game.sights = [1]; game.pl.inv.meal = 3; g.go(20); game.ui.open('guidance', g.eq('guidance')); },
  gfly: async (g, game) => { await burning(g, game, 2, 1); game.fin.stop('Test'); g.go(5); game.ui.open('guidance', g.eq('guidance')); },
  burnin: async (g, game) => { await burning(g, game, 1, 14); g.at([.9, .1, -1.6], [-.5, -.1, 2]); g.go(8); },
  burnout: async (g, game) => { await burning(g, game, 1, 16); g.at([15, 5, 26], [0, 0, 24]); g.go(6); g.at([15, 5, 26], [0, 0, 24]); game.pl.push = null; g.go(1); },
  burnaft: async (g, game) => { await burning(g, game, 1, 16); g.at([-2.8, 2.8, 14], [0, .2, 40]); g.go(1); },
  apo1: async (g, game) => { await burning(g, game, 1, 50); const f = game.fin; game.time = f.apoWait(); g.at([12, 7, -10], [-1, -2, 6]); g.go(30); },
  apo2: async (g, game) => { await burning(g, game, 2, 50); const f = game.fin; game.time = f.apoWait(); g.at([10, 16, -10], [0, -6, 4]); g.go(30); },
  ...Object.fromEntries([[0, 'end0'], [4, 'end1'], [9.5, 'end2'], [16, 'end3'], [23, 'end4'], [29, 'end5'], [36, 'end6'], [44, 'end7'], [56, 'end8'], [62, 'end9']].map(([t, n]) => [n, async (g, game) => { await burning(g, game, 3, 1); game.world.quiet = true; game.st.leaks.slice().forEach(l => game.st.seal(l)); for (let i = 0; i < 1500 && !game.fin.run.cine; i++) g.go(1); g.go(Math.round(t * 30) + 1); }])),
};
