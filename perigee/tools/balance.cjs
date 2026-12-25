// Life-support simulation without a player: air, heat, power, orbit, and leaks per shower. Usage: node tools/balance.cjs [world ...]
const start = require('./headless/start.cjs');
(async () => {
  const g = await start({ width: 320, height: 180, gfx: 0 }), { game } = g; game.draw = () => { }; game.ui.t.remove(); game.ui.t = null; await game.begin(null, 'giant');
  const c = (s, x, y, z) => s.cell(x, y, z);
  // Runs one station for some minutes. A robot loads ice and plants potatoes. It prints a row each ten minutes.
  const sim = (name, w, build, min) => {
    if (game.world_ !== w) game.world_ = w, game.sky.setWorld({}, w); game.reset(w, null); const s = game.st; build?.(s); const row = []; let bat = 99, lo = 99, hi = -99;
    for (let i = 0; i < min * 120; i++) {
      game.sky.update(i / 2 + 40); s.sunV.copy(game.sky.sun); s.sunI = game.sky.vis; for (const e of s.eqs) { if (e.type === 'water') e.st.ice = 2; if (e.type === 'hydro' && (!e.st.p.seed || e.st.p.t >= 1)) e.st.p = { seed: 'seedp', t: 0 }; } s.tick(.5, 1);
      if (i > 600) { bat = Math.min(bat, s.bat); lo = Math.min(lo, s.T); hi = Math.max(hi, s.T); } if (i % 1200 === 1199) row.push(`   ${String((i + 1) / 120).padStart(3)} min  O2 ${s.air.o2.toFixed(1)}  CO2 ${s.air.co2.toFixed(2)}  ${s.T.toFixed(0)} C  battery ${s.bat.toFixed(1)}  water ${s.water.toFixed(0)} L  altitude ${s.alt.toFixed(0)} km`);
    }
    console.log(`${name}, ${w}: lowest battery ${bat.toFixed(1)}, cabin ${lo.toFixed(0)} to ${hi.toFixed(0)} C\n${row.join('\n')}`);
  };
  const base = s => { s.add(0, 1, 0, 'module', {}); s.rebuild(); s.place('water', c(s, 0, 1, 0), 5, 0, 0, true); s.place('o2gen', c(s, 0, 1, 0), 5, 1, 0, true); }, more = s => { base(s); for (const [t, sl] of [['hydro', 0], ['hydro', 1], ['research', 2]]) s.place(t, c(s, 0, 1, 0), 1, sl, 0, true); s.place('solar', c(s, 0, 0, 2), 1, 0, 0, true); }, cool = s => { more(s); s.place('radiator', c(s, 0, 0, 1), 2, 0, 0, true); };
  // A middle station, built the way each world asks for: wings, generators, and heaters.
  const mid = s => { cool(s); for (const q of [[-1, 0, 0], [0, -1, 0], [-1, 1, 0]]) s.add(...q, 'module', {}); s.add(0, 0, 3, 'truss'); s.rebuild(); const P = (t, x, y, z, d, sl = 0) => s.place(t, c(s, x, y, z), d, sl, 0, true), W = s.world; for (const d of [0, 1]) if (!s.canExt(c(s, 0, 0, 3), d, 'solar')) P('solar', 0, 0, 3, d); P('battery', -1, 0, 0, 1, 0); P('recycler', -1, 0, 0, 1, 1); P('scrubber', -1, 0, 0, 1, 2); P('furnace', -1, 1, 0, 1, 0); P('hydro', -1, 1, 0, 1, 1);
    if (W === 'mars') { P('battery', -1, 0, 0, 1, 3); P('heater', 0, -1, 0, 0, 0); } if (W === 'ice') { P('rtg', -1, 0, 0, 3); P('heater', 0, -1, 0, 0, 0); P('heater', -1, 1, 0, 5, 0); } };
  for (const w of process.argv.slice(2).length ? process.argv.slice(2) : ['giant', 'earth', 'mars', 'ice']) { sim('First cabin only', w, null, 60); sim('With water and oxygen', w, base, 40); sim('With crops, no radiator', w, more, 40); sim('With crops and one radiator', w, cool, 40); sim('Middle station, five modules', w, mid, 60); }
  const out = []; for (let k = 0; k < 8; k++) {
    game.reset('giant', null); game.pl.p.set(0, 0, 0); if (k > 3) { for (const q of [[0, 1, 0], [-1, 0, 0], [0, -1, 0], [-1, 1, 0]]) game.st.add(...q, 'module', {}); game.st.rebuild(); }
    game.world.leakT = 1e9; game.world.showerT = .2; for (let i = 0; i < 1100; i++) game.world.update(1 / 30, i / 30); out.push(`${k > 3 ? 'large' : 'small'}: ${game.st.leaks.length} leaks, ${game.st.eqs.filter(e => e.hp < 1).length} damaged`);
  } console.log('One shower each\n   ' + out.join('\n   ')); process.exit(0);
})().catch(e => { console.log(e); process.exit(1); });
