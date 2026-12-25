// Pictures of the events, the faults they leave, and the service parts.
const F = (g, k, x) => g.game.ev.force(k, x);
const eq = (g, t, i = 0) => g.game.st.eqs.filter(e => e.type === t)[i];
const base = (g, game) => { g.up('e'); g.big(); game.pl.hp = 100; game.hz.stormT = 1e9; g.go(6); };
const wpos = (e, v) => new V3(...v).applyMatrix4(e.g.matrix).toArray();
const outside = (g, e, from, to) => { const a = wpos(e, from), b = wpos(e, to); g.at(a, b); };
module.exports = {
  ev_vent: (g, game) => { base(g, game); g.at([-.6, 4.5, -.5], [-1.6, 4.5, -1.6]); g.go(60); },
  ev_still: (g, game) => { base(g, game); const c = game.st.cell(-1, 0, 0); game.st.eqs.forEach(e => { if (e.type === 'heater') e.on = false; }); g.at([-5.1, .1, -.8], [-6, .1, -1.6]); F(g, 'pocket', { c }); g.go(90); game.ev.cur.co2 = 2.4; g.go(20); g.at([-5.1, .1, -.8], [-6, .1, -1.6]); g.go(2); },
  ev_brk: (g, game) => { base(g, game); const c = game.st.cell(0, 1, 0); F(g, 'breaker', { c, L: game.st.eqs.filter(e => e.cell === c && ['water', 'o2gen', 'furnace', 'research'].includes(e.type)) }); g.at([.6, 4.5, -.5], [1.6, 4.5, -1.6]); g.go(50); },
  ev_brkroom: (g, game) => { base(g, game); const c = game.st.cell(0, 1, 0); F(g, 'breaker', { c, L: game.st.eqs.filter(e => e.cell === c && ['furnace'].includes(e.type)) }); g.at([1.2, 4.6, -1.0], [-.6, 4.2, 1.8]); g.go(120); },
  ev_ball: (g, game) => { base(g, game); const e = eq(g, 'water'); F(g, 'globe', { e }); g.at([.1, 4.9, -.2], [-.4, 4.7, -1.4]); g.go(560); g.at([.2, 4.6, -.1], game.ev.cur._p.toArray()); g.go(2); },
  ev_can: (g, game) => { base(g, game); game.time = 100; F(g, 'canister'); g.go(5); const i = game.ev.cur._it; i.p.set(13, 1, -4); g.at([10.6, 1.6, -7], [13, 1, -4]); g.go(3); i.p.set(13, 1, -4); i.m.rotation.set(.5, .3, .9); },
  ev_coolant: (g, game) => { base(g, game); game.time = 100; const e = eq(g, 'radiator', 1); F(g, 'coolant', { e }); outside(g, e, [2.6, 4.2, 3.4], [-1.9, .8, 1.2]); g.go(110); outside(g, e, [2.6, 4.2, 3.4], [-1.9, .8, 1.2]); g.go(2); },
  ev_valve: (g, game) => { base(g, game); game.time = 100; const e = eq(g, 'radiator'); F(g, 'coolant', { e }); outside(g, e, [1.6, 1.7, 1.6], [.95, .5, .4]); g.go(40); outside(g, e, [1.6, 1.7, 1.6], [.95, .5, .4]); g.go(2); },
  ev_drive: (g, game) => { base(g, game); game.time = 100; g.go(5); const e = eq(g, 'solar', 1); F(g, 'drive', { e }); outside(g, e, [2.4, -4.6, 2.2], [0, -.2, 1.2]); g.go(30); outside(g, e, [2.4, -4.6, 2.2], [0, -.2, 1.2]); g.go(2); },
  ev_crank: (g, game) => { base(g, game); game.time = 100; g.go(5); const e = eq(g, 'solar', 1); F(g, 'drive', { e }); outside(g, e, [.7, -1.9, 1.5], [0, -.7, .3]); g.go(20); outside(g, e, [.7, -1.9, 1.5], [0, -.7, .3]); g.go(2); },
  ev_dust: (g, game) => { base(g, game); game.time = 100; const e = eq(g, 'solar', 1), f = eq(g, 'solar', 2); e.st.dust = .8; outside(g, e, [4.2, 1.4, 5.5], [0, 0, 3.6]); g.go(30); outside(g, e, [3.4, 3.4, 5.5], [0, 0, 3.6]); g.go(2); },
  ev_cell: (g, game) => { base(g, game); const e = eq(g, 'battery'); F(g, 'cell', { e }); game.ev.cur.i = 1; game.ev.cur.T = .72; outside(g, e, [.35, .15, 1.6], [0, .1, .3]); g.go(50); },
  ev_cell2: (g, game) => { base(g, game); const e = eq(g, 'battery'); F(g, 'cell', { e }); game.ev.cur.i = 4; game.ev.cur.T = .93; outside(g, e, [.7, .5, 1.5], [0, -.2, .3]); g.go(60); },
  ev_held: (g, game) => { base(g, game); const e = eq(g, 'battery'); F(g, 'cell', { e }); game.ev.cur.i = 1; game.ev.cur.T = .5; Object.assign(game.ev.cur, { out: 1, held: 1 }); g.at([0, 0, .2], [0, .1, 1.9]); g.go(30); },
  ev_lost: (g, game) => { base(g, game); const e = eq(g, 'battery'); e.st.lost = [0, 4]; e.st.dead = [4]; outside(g, e, [.2, .1, 1.5], [0, 0, .3]); g.go(20); },
  ev_far: (g, game) => { base(g, game); game.time = 100; F(g, 'pass'); game.ev.cur.T = 14; game.ev.cur.bx = 30; game.ev.cur.by = 24; g.at([6.4, 2, -8], [12, 8, -60]); g.go(30); },
  ev_pass: (g, game) => { base(g, game); game.time = 100; F(g, 'pass'); Object.assign(game.ev.cur, { T: 1.15, bx: 22, by: 22, s: 1 }); game.world.impact = () => { }; g.at([6.4, 3, -8], [40, 34, -30]); g.go(33); delete game.world.impact; },
  ev_sat: (g, game) => { base(g, game); game.time = 100; F(g, 'pass'); Object.assign(game.ev.cur, { T: .001, bx: 4, by: 9, s: 1 }); const p = game.ev.KINDS.pass.at(game, game.ev.cur, 0); const u = game.ev.KINDS.pass.update; game.ev.KINDS.pass.update = () => { }; g.at([p.x - 9, p.y + 5, -9], p.toArray()); g.go(3); g.after = () => { game.ev.KINDS.pass.update = u; }; },
  ev_plot: (g, game) => { base(g, game); F(g, 'pass'); Object.assign(game.ev.cur, { bx: 42, by: -36, ex: 60, ey: 30, T: 96 }); g.go(4); game.ui.open('station'); },
  ev_plotnav: (g, game) => { base(g, game); F(g, 'pass'); Object.assign(game.ev.cur, { bx: 42, by: -36, ex: 60, ey: 30, T: 96 }); g.go(4); game.ui.open('nav', g.eq('nav')); },
  ev_navscr: (g, game) => { base(g, game); F(g, 'pass'); Object.assign(game.ev.cur, { bx: 42, by: -36, ex: 60, ey: 30, T: 96 }); const e = g.eq('nav'); outside(g, e, [0, .2, 1.5], [0, .2, 0]); g.go(60); },
  ev_laser: (g, game) => { base(g, game); g.sunT(false, 60); F(g, 'pass'); Object.assign(game.ev.cur, { bx: 42, by: 36, T: 40, las: 1 }); const e = g.eq('laser'); outside(g, e, [-2.4, 3, 4.5], [1, -2, 1.4]); g.go(40); },
  ev_dusty: (g, game) => { base(g, game); game.time = 100; for (const c of game.st.cells.values()) if (c.type === 'module') (c.shield ||= {})[5] = 1; game.st.rebuild(); F(g, 'stream'); game.ev.cur.T = 60; g.at([13, 5, -5], [-2, 1, -3]); g.go(60); },
  ev_stream: (g, game) => { base(g, game); F(g, 'stream'); game.ev.cur.T = 100; g.eq('solar').st.dust = .46; game.st.eqs.filter(e => e.type === 'solar').forEach((e, i) => { e.st.dust = .3 + i * .07; }); g.go(4); game.ui.open('station'); },
  ev_faults: (g, game) => { base(g, game); const r = eq(g, 'radiator'), s = eq(g, 'solar', 1); Object.assign(r.st, { hole: 1, shut: 0, nh3: .61 }); r.hp = .75; s.a = .4; s.st.jam = { a: .4 }; ['scrubber', 'water', 'furnace'].forEach((t, i) => { g.eq(t).st.w = .6 + i * .16; }); g.go(4); game.ui.open('station'); },
  ev_breakerp: (g, game) => { base(g, game); const c = game.st.cell(0, 1, 0); F(g, 'breaker', { c, L: game.st.eqs.filter(e => e.cell === c && ['water', 'o2gen', 'furnace', 'research'].includes(e.type)) }); g.go(4); game.ui.open('station'); },
  ev_hatch: (g, game) => { base(g, game); g.at([0, .1, 1.2], [0, 2.2, 0]); game.ev.shut(true); g.go(40); g.at([.6, -.2, .9], [-2.2, .1, 0]); g.go(3); },
  ev_filter: (g, game) => { base(g, game); const e = g.eq('water'); e.st.w = .82; outside(g, e, [.1, -.35, 1.2], [.02, -.66, .36]); g.go(30); outside(g, e, [.1, -.35, 1.2], [.02, -.69, .41]); g.go(2); g.down('e'); g.go(20); game.k.KeyE = 0; g.go(1); game.k.KeyE = 1; g.go(20); g.up('e'); game.ev.hold = 1; },
  ev_joint: (g, game) => { base(g, game); const e = g.eq('o2gen'); e.st.w = .9; outside(g, e, [.1, -.4, 1.1], [-.1, -.69, .4]); g.go(30); outside(g, e, [.1, -.4, 1.1], [-.1, -.69, .41]); g.go(2); },
  ev_slag: (g, game) => { base(g, game); const e = g.eq('furnace'), f = g.eq('scrubber'); e.st.w = .9; f.st.w = .5; outside(g, e, [.1, -.3, 1.3], [-.1, -.6, .4]); g.go(30); outside(g, e, [.1, -.3, 1.3], [-.12, -.69, .38]); g.go(2); g.down('e'); g.go(24); },
  ev_scrub: (g, game) => { base(g, game); const e = g.eq('scrubber'); e.st.w = .5; outside(g, e, [-.1, .5, 1.3], [-.13, .5, .36]); g.go(30); },
};
