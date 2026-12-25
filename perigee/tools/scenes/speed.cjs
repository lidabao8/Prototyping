// Views for tools/perf.cjs that no other scene has: the first minutes, and a station of 40 cells.
const forty = (g, game) => { // the big station, with more rooms on three sides
  g.big(); const s = game.st, add = (x, y, z, t = 'module', o) => { if (!s.cell(x, y, z)) s.add(x, y, z, t, o); };
  for (let x = -5; x <= -2; x++) for (let z = -1; z <= 1; z++) add(x, 0, z); for (let y = 1; y <= 2; y++) for (let x = -4; x <= -1; x++) add(x, y, -1); for (let z = 4; z <= 9; z++) add(0, 0, z, 'truss'); for (let y = 2; y <= 4; y++) add(0, y, 0, y === 4 ? 'dome' : 'module', y === 4 ? { out: 2 } : {}); s.rebuild();
  const free = [...s.cells.values()].filter(c => c.type === 'module'), T = ['battery', 'locker', 'hydro', 'scrubber', 'water', 'o2gen', 'furnace', 'recycler', 'heater', 'hydro']; let i = 0; for (const c of free) for (const d of [0, 1, 4, 5]) for (let k = 0; k < 2; k++) if (s.canRack(c, d, k, T[i % 10]) === '') s.place(T[i++ % 10], c, d, k, 0, true);
  i = 0; const E = ['solar', 'radiator', 'solar', 'tank', 'dish', 'net']; for (const c of s.cells.values()) for (let d = 0; d < 6; d++) { const t = E[i % 6]; if ((c.x * 7 + c.y * 3 + c.z * 5 + d) % 3 === 0 && s.canExt(c, d, t) === '') { s.place(t, c, d, 0, 0, true); i++; } }
  for (const e of s.eqs) if (e.type === 'hydro') e.st.p = { seed: 'seedp', t: .7 }; s.bat = 200; };
module.exports = {
  forty, pstart: (g, game) => { game.time = 60; g.at([.9, .3, 1.1], [-1.2, -.2, -2]); g.go(30); }, pstartout: (g, game) => { game.time = 100; g.at([9, 3, -8], [0, 0, 1]); g.go(30); },
  p40: (g, game) => { forty(g, game); game.time = 100; g.at([14, 9, -17], [-3, 0, 1]); g.go(60); }, p40in: (g, game) => { forty(g, game); game.time = 100; g.at([.6, .2, .9], [-9, 0, -.4]); g.go(60); },
};
