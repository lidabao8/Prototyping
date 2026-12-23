// Pictures of fire, solar storms, the tether, and the difficulty choice.
let haz; const load = async () => haz ||= await import(require('url').pathToFileURL(require('path').join(__dirname, '../../src/hazards.js')).href);
// Finds a time on the dark side when the station is near the magnetic oval. south: that half of the planet.
const dark = (game, south, sun = -.35) => { let b = 700, bs = -9; const u = game.sky.u; for (let t = 700; t < 9000; t += 4) { game.sky.update(t); const y = u.uMag.value.elements[4]; if (game.sky.sun.y > sun || (south ? y > 0 : y < 0)) continue; const s = 1 - Math.abs(Math.acos(Math.abs(y)) - .86); if (s > bs) { bs = s; b = t; } } game.time = b; };
// A view direction toward the magnetic pole and down to the limb.
const pole = (game, down = .42) => { game.sky.update(game.time); const e = game.sky.u.uMag.value.elements, s = Math.sign(e[4]), x = e[1] * s, z = e[7] * s, l = Math.hypot(x, z) || 1; return [x / l, -down, z / l]; };
const storm = async (g, game) => { await load(); Object.assign(game.hz, { warned: 1, on: 1, stormT: -40, trip: 1e9, au: 1 }); };
const fire = async (g, game, s, type = 'furnace') => { await load(); g.up('e'); g.big(); const e = g.eq(type), f = haz.ignite(game, e, 0, s); f.x = .05; f.y = 0; f.o.copy(f.b); e.st.char = s; e.hp = 1 - s * .6; e.st.cx = f.x; e.st.cy = f.y; return f; };
const north = (game, a, d) => { const v = pole(game, d); g_look(game, a, v); }; const g_look = (game, a, v) => { game.pl.p.set(...a); game.pl.v.set(0, 0, 0); const l = Math.hypot(...v); game.pl.pitch = Math.asin(v[1] / l); game.pl.yaw = Math.atan2(-v[0], -v[2]); game.m.x = game.m.y = 0; };
module.exports = {
  fire: async (g, game) => { const f = await fire(g, game, .95); g.at([.35, 4.5, -.2], [-.75, 3.7, 1.9]); g.go(75); g.at([.1, 4.3, .2], f.p.toArray()); g.go(2); },
  fireclose: async (g, game) => { const f = await fire(g, game, .4); g.go(60); g.at([-.4, 4.0, .5], f.p.toArray()); g.go(2); },
  firebottle: async (g, game) => { const f = await fire(g, game, .7); g.at([-.4, 4.2, -.1], f.p.toArray()); g.go(40); g.at([-.4, 4.2, -.1], f.p.toArray()); g.down('e'); g.go(20); g.at([-.4, 4.2, -.1], f.p.toArray()); game.hands.pt = .3; g.go(4); },
  firewhite: async (g, game) => { const f = await fire(g, game, .8, 'water'); g.at([-.1, 5.2, .5], f.p.toArray()); g.go(80); game.hz.fires.length = 0; g.go(2); },
  fog: async (g, game) => { const f = await fire(g, game, .7), s = game.st; s.place('suppress', s.cell(0, 1, 0), 4, 2, 0, true); g.at([1.2, 4.4, -1.2], [-.6, 4.4, 1.9]); g.go(34); },
  firedark: async (g, game) => { const f = await fire(g, game, 1, 'o2gen'); game.st.eqs.forEach(e => { if (['battery', 'solar', 'rtg'].includes(e.type)) e.hp = 0; }); game.st.bat = 0; g.at([.3, 5, .4], f.p.toArray()); g.go(60); f.fed = true; f.s = .9; },
  auroragiant: async (g, game) => { await storm(g, game); dark(game); north(game, [2, -7, -4], .30); g.go(20); north(game, [2, -7, -4], .30); },
  aurorastation: async (g, game) => { await storm(g, game); g.big(); dark(game); const v = pole(game, .35), a = [-1 - v[0] * 15, 4 + 5, 3 - v[2] * 15]; g_look(game, a, v); g.go(20); g_look(game, a, v); },
  auroraearth: async (g, game) => { await game.setWorld('earth'); game.reset('earth', null); game.playing = true; await storm(g, game); g.big(); dark(game); north(game, [2, -7, -4], .30); g.go(20); north(game, [2, -7, -4], .30); },
  auroradown: async (g, game) => { await game.setWorld('earth'); game.reset('earth', null); game.playing = true; await storm(g, game); dark(game); north(game, [0, -5, -9], .8); g.go(20); north(game, [0, -5, -9], .8); },
  aurorawindow: async (g, game) => { await storm(g, game); dark(game); const v = pole(game, .9); g_look(game, [-v[0] * .5, .2, -v[2] * .5], [v[0], -1.9, v[2]]); g.go(20); },
  tetherwire: async (g, game) => { await load(); g.up('e'); g.big(); const s = game.st, e = s.place('tether', s.cell(0, 0, 1), 3, 0, 0, true); e.st = { m: 1, b: 1 }; g.sunT(true, 60); g.at([-9, -3, -6], [0, -6, 4.4]); g.go(40); },
  tethernight: async (g, game) => { await load(); g.big(); const s = game.st, e = s.place('tether', s.cell(0, 0, 1), 3, 0, 0, true), q = s.place('tether', s.cell(0, 0, 3), 2, 0, 0, true); e.st = { m: 1, b: 1 }; q.st = { m: 1, b: 1 }; g.sunT(false, 60); g.at([-9, -6, 1], [0, -9, 4.4]); g.go(40); },
  stormshelter: async (g, game) => { await storm(g, game); g.big(); game.hz.stormT = 60; game.hz.on = 0; const s = game.st; s.place('shelter', s.cell(0, 1, 0), 0, 0, 0, true); s.place('suppress', s.cell(0, 1, 0), 0, 1, 0, true); g.at([-.6, 4.3, .2], [2, 3.9, 0]); g.go(50); },
  stormdoors: async (g, game) => { await storm(g, game); g.big(); const s = game.st; s.place('shelter', s.cell(0, 1, 0), 0, 0, 0, true); s.place('suppress', s.cell(0, 1, 0), 0, 1, 0, true); g.at([-.6, 4.3, .2], [2, 3.9, 0]); g.go(70); },
  sick: async (g, game) => { await storm(g, game); g.big(); game.dose = 85; g.at([1.1, 4.5, .5], [-1.9, 4.5, -.2]); g.go(40); for (let i = 0; i < 9; i++) { game.dose = 85; g.go(1); } },
  difficulty: (g, game) => { game.playing = false; game.pl.hp = 100; game.ui.title(); g.go(2); g.press('.menu button:has-text("New station")'); g.go(2); },
};
