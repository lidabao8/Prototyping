// Pictures of the rooms, paint, comfort page, and decor.
const S = game => game.st;
const add = (game, x, y, z, type, out) => { const s = S(game), c = s.add(x, y, z, type, { out }); s.rebuild(); s.fit(c); return c; };
const all = game => { add(game, 0, 1, 0, 'tunnel', 2); add(game, 0, 2, 0, 'greenhouse', 2); add(game, -1, 1, 0, 'storage', 1); add(game, 1, 1, 0, 'quarters', 0); add(game, 0, 1, -1, 'dome', 5); add(game, 0, 1, 1, 'workshop', 4); };
const home = (g, game) => { // a lived-in station
  const s = S(game), c = s.cell(0, 0, 0); add(game, 0, 1, 0, 'module', 2); const m = s.cell(0, 1, 0); s.place('bunk', m, 5, 0, 0, true); s.hang('poster', m, 1, -.82, .85, 0); s.hang('poster', m, 1, .82, .85, 3); s.hang('poster', m, 5, .85, .85, 1); s.hang('poster', m, 4, -.82, .85, 2); s.hang('poster', m, 4, .82, .85, 4); s.hang('lights', m, 1, 0, -.3); s.hang('plant', m, 5, .4, -.7); s.hang('clock', m, 5, -.85, .5); s.hang('guitar', m, 1, 1.2, -1.2); s.hang('shelf', m, 1, -.9, -1.1); s.hang('cushion', m, 4, .9, -.9); s.hang('speaker', m, 5, 1.2, -.6); s.hang('mug', m, 5, -1.1, 1.3); s.hang('strap', m, 5, .9, -1.4); return m; };
module.exports = {
  rmhome: (g, game) => { home(g, game); g.at([1.4, 4.6, .3], [-1.9, 4.35, -.5]); g.go(60); },
  rmhome2: (g, game) => { home(g, game); g.at([-1.2, 4.5, .9], [.5, 4.4, -2]); g.go(60); },
  rmpaint: (g, game) => { const m = home(g, game); m.look = { i: 'cabin', s: 'z93', p: 1, l: 'warm' }; S(game).rebuild(); g.at([1.4, 4.6, .9], [-1.9, 4.35, -.9]); g.go(60); },
  rmhull: (g, game) => { game.st.name = 'Kestrel'; all(game); const L = [['cabin', 'orange', 3], ['z93', 'orange', 1], ['blue', 'z93', 2], ['soyuz', 'kapton', 5], ['oxide', 'z93', 4]]; [...S(game).cells.values()].filter(c => c.type !== 'truss').forEach((c, i) => { const q = L[i % 5]; c.look = { h: q[0], hs: q[1], hp: q[2] }; }); S(game).rebuild(); g.at([-9, 5, -9], [0, 3, 0]); g.go(30); },
  rmname: (g, game) => { game.st.name = 'Kestrel'; S(game).rebuild(); g.at([-6.5, 2, -6.5], [0, 0, 0]); g.go(30); },
  rmcomfort: (g, game) => { home(g, game); g.go(40); game.ui.open('comfort'); },
  rmcard: (g, game) => { home(g, game); g.at([1.4, 4.6, .3], [-1.9, 4.35, -.5]); g.go(10); game.ui.open('paint'); },
  rmstation: (g, game) => { game.st.name = 'Kestrel'; g.big(); g.go(40); game.ui.open('station'); },
  rmbuild: (g, game) => { Object.assign(game.pl.inv, { scrap: 30, polymer: 30, foil: 30, wire: 20, alloy: 9, glass: 9 }); Object.assign(game.known, { alloy: 1, glass: 1 }); game.projects.light = 1; game.ui.bk = 'greenhouse'; game.ui.open('build'); },
  rmbuild2: (g, game) => { Object.assign(game.pl.inv, { scrap: 30, polymer: 30, foil: 30, wire: 20, alloy: 9, glass: 9 }); Object.assign(game.known, { alloy: 1, glass: 1 }); game.ui.bk = 'guitar'; game.ui.open('build'); g.$('.cat .list').scrollTop = 780; },
  rmnew: (g, game) => { game.playing = false; game.pl.hp = 100; game.ui.title(); g.go(2); g.press('.menu button:has-text("New station")'); g.go(2); },
  rmguitar: (g, game) => { home(g, game); g.at([.2, 3.9, .3], [-1.9, 3.3, 1.2]); g.go(20); const o = S(game).deco.find(o => o.t === 'guitar'); game.rooms.near(game).find(x => x.t === 'Travel guitar')?.go(); g.go(50); },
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
  rmprints: (g, game) => { const m = home(g, game); for (const o of [...S(game).deco]) S(game).unhang(o); [0, 1, 2, 3, 4].forEach((k, i) => S(game).hang('poster', m, 1, [-.75, 0, .75, -.4, .4][i], i < 3 ? .9 : -.8, k)); g.at([.6, 4.4, 0], [-1.9, 4.4, 0]); g.go(20); },
  rmthings: (g, game) => { const m = home(g, game); for (const o of [...S(game).deco]) S(game).unhang(o); const L = [['clock', -1.4, 1.3], ['mug', -.9, 1.3], ['speaker', -.45, 1.2], ['shelf', .5, 1.25], ['guitar', 1.5, 1.0], ['plant', -1.4, -.5], ['cushion', -.7, -.6], ['strap', 0, -.6], ['lights', 1.0, -.45]]; for (const [t, u, v] of L) S(game).hang(t, m, 1, u, v); g.at([-.1, 4.5, 0], [-1.9, 4.5, 0]); g.go(20); },
  rmdome: (g, game) => { all(game); g.at([4.5, 6.5, -11], [0, 4.6, -5]); g.go(30); },
  rmred: (g, game) => { const s = S(game), c = add(game, 0, 1, 0, 'quarters', 2); c.look = { l: 'red', i: 'blue' }; s.rebuild(); g.at([1.1, 4.7, 1.2], [-1.6, 4.1, -1.7]); g.go(60); },
  rmstripes: (g, game) => { const L = [['blue', 'z93', 3], ['tan', 'oxide', 2], ['gray', 'orange', 5]]; const s = S(game); add(game, 0, 1, 0, 'module', 2); add(game, 0, 1, 1, 'module', 4); add(game, 0, 1, 2, 'module', 4); [s.cell(0, 1, 0), s.cell(0, 1, 1), s.cell(0, 1, 2)].forEach((c, i) => c.look = { i: L[i][0], s: L[i][1], p: L[i][2] }); s.rebuild(); g.at([.9, 4.7, -1.2], [-1.2, 4.2, 6]); g.go(60); },
};
