// Pictures of the rooms, paint, comfort page, and decor.
const S = game => game.st;
const add = (game, x, y, z, type, out) => { const s = S(game), c = s.add(x, y, z, type, { out }); s.rebuild(); s.fit(c); return c; };
const all = game => { add(game, 0, 1, 0, 'tunnel', 2); add(game, 0, 2, 0, 'greenhouse', 2); add(game, -1, 1, 0, 'storage', 1); add(game, 1, 1, 0, 'quarters', 0); add(game, 0, 1, -1, 'dome', 5); add(game, 0, 1, 1, 'workshop', 4); };
module.exports = {
  rmall: (g, game) => { all(game); g.at([8, 9, -10], [0, 4.4, 0]); g.go(30); },
  rmall2: (g, game) => { all(game); g.at([-10, 7, 9], [0, 4.4, 0]); g.go(30); },
  rmgh: (g, game) => { add(game, 0, 1, 0, 'greenhouse', 2); const s = S(game); s.place('bed', s.cell(0, 1, 0), 0, 0, 0, true); s.place('bed', s.cell(0, 1, 0), 0, 1, 0, true); s.eqs.filter(e => e.type === 'bed').forEach((e, i) => { e.st.p = { seed: i % 2 ? 'seedl' : 'seedp', t: [.95, .8, .5, 1][i % 4] }; }); g.at([-1.1, 4.9, 1.3], [1.6, 3.9, -1.7]); g.go(60); },
  rmst: (g, game) => { const c = add(game, -1, 0, 0, 'storage', 1); game.st.eqs.find(e => e.type === 'hold').st.inv = { scrap: 300, wire: 120 }; g.at([-3.0, .1, .2], [-6.4, -.1, -.2]); g.go(60); },
  rmst0: (g, game) => { add(game, 0, 1, 0, 'storage', 1); g.at([1.1, 4.5, .9], [-1.9, 4.2, -.9]); g.go(60); },
  rmqu: (g, game) => { add(game, 0, 1, 0, 'quarters', 2); g.at([1.1, 4.7, 1.2], [-1.6, 4.1, -1.7]); g.go(60); },
  rmws: (g, game) => { add(game, 0, 1, 0, 'workshop', 2); g.at([1.1, 4.7, 1.2], [-1.6, 4.4, -1.7]); g.go(60); },
  rmdo: (g, game) => { add(game, 0, 0, -1, 'dome', 5); g.at([.5, .3, -3.4], [-.1, -.3, -7]); g.go(60); },
  rmdo2: (g, game) => { add(game, 0, -1, 0, 'dome', 3); g.at([.3, -3.9, .5], [-.2, -7, -.4]); g.go(60); },
  rmtu: (g, game) => { add(game, 0, 1, 0, 'tunnel', 2); add(game, 0, 2, 0, 'module', 2); g.at([.4, 2.7, .4], [0, 5.4, -.3]); g.go(60); },
};
