// Scenes for research: the chart page, the bench at work, and the telescope.
const some = (g, game) => { g.big(); Object.assign(game.pl.inv, { alloy: 6, glass: 4, chip: 3, lithium: 2, steel: 5, core: 4, recorder: 1, polymer: 12, titanium: 1 }); game.known = { alloy: 1, glass: 1, chip: 1, lithium: 1 }; game.projects = { heatpipe: 1, logistics: 1, optics: 1 }; game.project = { id: 'composite', t: 24 }; game.data = 74.2; };
const front = (g, e, d = 1.15, u = .1, s = .35) => { const p = e.pos.clone().addScaledVector(e.fwd, d), r = e.pos.clone().set(e.fwd.z, 0, -e.fwd.x); p.addScaledVector(r, s); p.y += u; g.put(p.x, p.y, p.z); g.look(e.pos.clone().addScaledVector(e.fwd, .3).add({ x: 0, y: -.05, z: 0 })); };
const dome = (g, game, dark) => { some(g, game); const s = game.st, e = s.place('telescope', s.cell(0, 0, 1), 0, 0, 0, true); g.sunT(!dark, 60); return e; };
module.exports = {
  research: (g, game) => { some(g, game); g.go(40); game.ui.open('research', g.eq('research')); g.go(3); g.press('[data-n=cryo]'); },
  researchd: (g, game) => { some(g, game); game.project = null; g.go(10); game.ui.open('research'); g.press('[data-n=chip]'); },
  bench: (g, game) => { some(g, game); game.project = null; const e = g.eq('research'); e.st.inv = { recorder: 1, core: 2 }; g.go(8); front(g, e); g.go(210); front(g, e); g.go(2); },
  benchp: (g, game) => { some(g, game); game.project = { id: 'optics', t: 26 }; delete game.projects.optics; const e = g.eq('research'); front(g, e); g.go(40); front(g, e); g.go(2); },
  scope: (g, game) => { dome(g, game, true); g.at([5.4, 1.5, 6.6], [3.2, .1, 4.4]); g.go(200); g.at([5.4, 1.5, 6.6], [3.2, .1, 4.4]); g.go(2); },
  scoped: (g, game) => { dome(g, game, false); g.at([6.4, .9, 6.3], [3.2, .1, 4.4]); g.go(200); g.at([6.4, .9, 6.3], [3.2, .1, 4.4]); g.go(2); },
  scopev: async (g, game) => { const T = await import('../../src/telescope.js'), e = dome(g, game, true); g.at([4.5, 1.6, 7], [2.8, 0, 4.4]); g.go(60); T.openScope(game, e); g.go(60); const v = T.scopeView(); v.d.copy(T.GUIDE[0].d); v.d.x += .02; v.d.y += .025; v.d.normalize(); game.sights = ['Spica']; g.go(20); },
  scopel: async (g, game) => { const T = await import('../../src/telescope.js'), e = dome(g, game, true); g.at([4.5, 1.6, 7], [2.8, 0, 4.4]); g.go(60); T.openScope(game, e); g.go(60); T.scopeView().d.copy(T.GUIDE[0].d); game.m.down = true; g.go(45); },
};
