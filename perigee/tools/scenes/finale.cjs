// Scenes of the escape. See tools/scenes.cjs.
const { pathToFileURL } = require('url'), path = require('path'); let F; const mod = async () => F ||= await import(pathToFileURL(path.join(__dirname, '../../src/finale.js')).href);
const ship = (g, game) => { g.big(); const s = game.st, c = (x, y, z) => s.cell(x, y, z); s.add(0, 0, 4, 'truss'); s.rebuild(); const t = s.eqs.find(e => e.type === 'thruster'); s.remove(t); for (const [k, x, y, z, d, sl] of [['engine', 0, 0, 4, 4], ['bigtank', 0, 0, 4, 2], ['bigtank', 0, 0, 4, 3], ['guidance', 0, 0, 0, 4, 1]]) s.place(k, c(x, y, z), d, sl || 0, 0, true); s.prop = 380; s.alt = 606; s.water = 58; s.bat = 10; s.eqs.filter(e => e.kind === 'ext').forEach(e => { e.dep = 1; }); game.sights = [1, 2, 3]; game.pl.inv.meal = 12; game.world.leakT = 1e9; };
const skip = (g, game, s) => { game.time += s; g.go(3); };
const burning = async (g, game, n, sec) => { const { fin } = game; ship(g, game); fin.depart(); fin.set(n - 1); g.go(2); game.time += fin.nextBurn() - 9.8; g.go(Math.round((9 + sec) * 30)); };
const earth = f => async (g, game) => { await game.setWorld('earth'); game.reset('earth', null); await f(g, game); };
const end = t => async (g, game) => { await burning(g, game, 3, 1); game.world.quiet = true; for (let i = 0; i < 1500 && !game.fin.run.cine; i++) g.go(1); g.go(Math.round(t * 30) + 1); };
module.exports = {
  tug: async (g, game) => { await mod(); g.site('tug', [20, 0, 0]); game.time = 110; g.at([8, 5, 13], [19, 0, -1]); g.go(40); },
  tugr: async (g, game) => { await mod(); g.site('tug', [20, 0, 0]); game.time = 110; game.pl.tools.cutter = 1; game.hands.select(2); const c = game.world.site.nodes.find(n => n.id === 0), a = c.p.clone().addScaledVector(c.n, 3.4); g.at([20 + a.x - 1.9, a.y + 1.1, a.z - 1], [20 + c.p.x, c.p.y, c.p.z]); g.go(40); },
  tugo: async (g, game) => { await mod(); const s = g.site('tug', [20, 0, 0]); game.time = 110; const c = s.nodes.find(n => n.id === 0); s.g.remove(c.m); s.nodes.splice(s.nodes.indexOf(c), 1); game.pl.tools.cutter = 1; game.hands.select(2); const a = c.p.clone().addScaledVector(c.n, 1.7); g.at([20 + a.x - .5, a.y + .3, a.z - .2], [20 + c.p.x, c.p.y, c.p.z]); g.go(40); },
  engine: async (g, game) => { ship(g, game); game.time = 110; g.at([8, 4, 30], [0, 0, 21]); g.go(60); },
  gpage: async (g, game) => { ship(g, game); game.sights = [1]; game.pl.inv.meal = 3; g.go(20); game.ui.open('guidance', g.eq('guidance')); },
  gfly: async (g, game) => { await burning(g, game, 2, 1); game.fin.stop('Test'); g.go(5); game.ui.open('guidance', g.eq('guidance')); },
  burnin: async (g, game) => { await burning(g, game, 1, 14); g.at([.9, .1, -1.6], [-.5, -.1, 2]); g.go(8); },
  burnout: async (g, game) => { await burning(g, game, 1, 16); g.at([15, 5, 26], [0, 0, 24]); g.go(6); g.at([15, 5, 26], [0, 0, 24]); game.pl.push = null; g.go(1); },
  burnaft: async (g, game) => { await burning(g, game, 1, 16); g.at([-2.8, 2.8, 14], [0, .2, 40]); g.go(1); },
  apo1: async (g, game) => { await burning(g, game, 1, 50); const f = game.fin; f.run.hot = 0; game.time = f.apoWait() - 60; g.at([11, 12, -11], [-1, -4, 5]); g.go(30); },
  apo2: async (g, game) => { await burning(g, game, 2, 50); const f = game.fin; f.run.hot = 0; game.time = f.apoWait() - 500; g.at([10, 16, -10], [0, -6, 4]); g.go(30); },
  ...Object.fromEntries([1, 8, 15, 19, 21, 25, 32, 40, 50, 64].map((t, i) => ['end' + i, end(t)])),
  eburn: earth(async (g, game) => { await burning(g, game, 1, 16); g.at([17, 9, 20], [0, -1, 24]); game.pl.push = null; g.go(1); }), eapo: earth(async (g, game) => { await burning(g, game, 1, 50); game.fin.run.hot = 0; game.time = game.fin.apoWait() - 60; g.at([9, 13, -9], [-1, -4, 5]); g.go(30); }), eend4: earth(end(21)), eend7: earth(end(40)), eend9: earth(end(64)),
};
Object.defineProperty(module.exports, 'burning', { value: burning }); Object.defineProperty(module.exports, 'end', { value: end }); Object.defineProperty(module.exports, 'ship', { value: ship }); // for worlds.cjs. They are hidden from the list of scenes
