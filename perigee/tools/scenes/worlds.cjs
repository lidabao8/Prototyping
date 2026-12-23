// Pictures of Mars and the ice moon.
const w = (k, f) => async (g, game) => { await game.setWorld(k); game.reset(k, null); game.playing = true; await f(g, game); };
const look = (t, a, b) => (g, game) => { game.time = t; g.at(a, b); g.go(20); game.time = t; hands(game); }, hands = game => { game.noHands = 1; game.hands.root.traverse(o => { o.layers?.set?.(5); }); };
const models = async (g, game) => { game.time = 105; const { prop } = await import(require('url').pathToFileURL(require('path').join(__dirname, '../../src/props.js')).href); game.world.items.forEach(i => { i.p.z = -300; }); ['shell', 'shell', 'probe', 'probe', 'berg', 'berg'].forEach((k, i) => { const m = prop(k, game.mats.ext, i % 2 + (i > 1 ? 1 : 0)); m.scale.setScalar(1.15); m.position.set(12 + (i % 3) * 1.7, (i > 2 ? -1.2 : .7), -4); m.rotation.set(i < 2 ? (i ? 2.6 : -.5) : .5, i * .9 + (i < 2 ? .4 : 0), .3); game.scene.add(m); }); g.at([13.7, -.3, -.4], [13.7, -.3, -4]); hands(game); g.go(2); };
module.exports = { wmodels: w('mars', models),
  mday: w('mars', look(110, [0, -7, -9], [-6, -16, -30])), mdown: w('mars', look(140, [0, -6, -8], [-1, -30, -20])), mlimb: w('mars', look(200, [0, 3, -9], [-14, -4, -30])),
  iday: w('ice', look(110, [0, -7, -9], [-6, -18, -30])), idown: w('ice', look(140, [0, -6, -8], [-1, -30, -20])), ilimb: w('ice', look(200, [0, 3, -9], [-14, -4, -30])),
};
