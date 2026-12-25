// A crew that answers the events and does the service, for robots that play the game. It pays each cost in items and time, as a player does.
// const crew = await require('./crew.cjs')(game, { step, travel, inn, out, put, log }); then call crew() often, for example each time the robot looks after itself.
// step(s) runs the game, travel(d) spends the time for d meters, inn() and out() go through the airlock, put(p, look) moves the player.
const path = require('path'), { pathToFileURL } = require('url'), im = f => import(pathToFileURL(path.join(__dirname, '../src', f)).href);
module.exports = async (game, h) => {
  const { SYS } = await im('machines.js'), { BUILDS } = await im('data.js'), { KINDS } = await im('events.js'), M3 = await im('models/events.js'), { WEAR } = await im('wear.js'), ev = SYS.find(s => s.id === 'events'), wear = SYS.find(s => s.id === 'wear'), { step, travel, inn, out, put, log = () => { } } = h, I = () => game.pl.inv, S = () => game.st, say = {}, at = (e, v) => v.clone().applyMatrix4(e.g.matrix);
  // Uses the thing with this title near p, for as long as a hand needs.
  const use = (y, p, title, second) => { const q = p.clone(), c = S().center(S().cell(0, 0, 0)); put(q, c); step(.1); const x = (y.near(game) || []).filter(x => x.t === title && (second ? x.f : x.e)).sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p))[0]; if (!x) return false; if (second) x.go2(); else { step(x.hold > 9 ? 4 : (x.hold || .1) + .6); x.go(); } step(.4); return true; };
  const told = k => { if (say[k] !== game.ev.cur) { say[k] = game.ev.cur; log('event: ' + KINDS[k].n); } };
  return () => {
    const c = game.ev.cur, s = S(), E = game.ev; if (c && c.t !== undefined) {
      told(c.k); const eq = c.id && s.eqs.find(e => `${e.type}|${e.cell.x},${e.cell.y},${e.cell.z}|${e.dir}|${e.slot}` === c.id || c._e === e), K = KINDS[c.k];
      if (c.k === 'globe' && eq) { inn(); travel(5); if (c.leak) use(ev, K.fit(eq), 'Loose joint'); if (E.cur === c && c._p && c.v > .3) use(ev, c._p, 'Ball of water'); }
      if (c.k === 'pocket' && c.found) { const x = K.mark(game, c).ev?.[0]; inn(); travel(5); const q = s.cells.get(c.cell); if (q) use(ev, s.center(q).add(new V3(-.8, .1, -.8)), 'Module fan'); }
      if (c.k === 'breaker') { const q = s.cells.get(c.cell); inn(); travel(6); if (q && use(ev, s.center(q).add(new V3(.8, .1, -.8)), 'Breaker')) for (const e of s.eqs.filter(e => e.cell === q && e.st.trip)) if (e !== eq) { e.st.trip = 0; e.on = true; step(1.6); } c.know = 1; step(.5); if (eq) { while (eq.hp < 1) { eq.hp = Math.min(1, eq.hp + .03); step(1 / 15); } step(.2); eq.st.trip = 0; eq.on = true; } }
      if (c.k === 'coolant' && eq && !eq.st.shut) { inn(); step(2); eq.st.shut = 1; step(.2); }
      if (c.k === 'cell' && eq) { inn(); travel(6); if (I().firex > 0) use(ev, at(eq, new V3(0, 0, 1)).lerp(c._p, .5), 'Hot battery pack', true); else { use(ev, c._p, 'Hot battery pack'); if (E.cur === c) { c.held = 0; const a = [...s.cells.values()].find(q => q.type === 'airlock'); c._p.copy(s.center(a)); step(7); out(); c._p.set(16, 0, -4); c._v.set(5, 0, 0); step(6); } } }
      if (c.k === 'pass' && c.T > 5) { const b = K.panel(game, c)?.b || [], m = b.find(q => /^(Move|Push)/.test(q[0]) && !q[2]); if (m && !c.off && !c.las) { inn(); m[1](); step(4); } else if (!c.off && !c.las) { inn(); if (!E.data.shut) E.shut(true); while (E.cur === c) step(1); } }
      if (c.k === 'stream') { inn(); while (E.cur === c) { step(2); if (s.leaks.length || game.hz.fires.length) break; } } }
    // what stays after an event
    if (game.world.shower || game.storm > .02 || E.cur) return;
    for (const e of [...s.eqs]) {
      const t = e.st; if (e.type === 'radiator' && (t.hole || t.shut || t.nh3 < .9)) { const ice = Math.max(1, Math.ceil((1 - (t.nh3 ?? 1)) * 4)); if (I().ice >= ice && (!t.hole || I().patch > 0)) { out(); travel(12); if (t.hole) { if (!t.shut) use(ev, at(e, M3.VALVE), 'Radiator valve'); use(ev, at(e, M3.HOLE), 'Split hose'); } if (use(ev, at(e, M3.VALVE), 'Radiator valve')) log('refilled a radiator'); } }
      if (e.type === 'solar' && e.hp > 0) { if (t.jam && I().polymer > 0) { out(); travel(12); if (use(ev, at(e, M3.GEAR), 'Broken gear')) log('freed a solar wing'); } if (t.dust > .3) { out(); travel(12); if (use(ev, at(e, new V3(0, 0, 2.06)), 'Dirty solar wing')) log('wiped a solar wing'); } }
      if (e.type === 'battery' && t.lost?.length && I().lithium > 6) { inn(); travel(4); use(ev, at(e, new V3(0, 0, 1)), t.dead?.length ? 'Dead battery pack' : 'Empty pack slot'); }
      if (t.trip && !e.on && !(t.wet > 0)) { if (t.short || e.hp < 1) { inn(); travel(5); while (e.hp < 1) { e.hp = Math.min(1, e.hp + .03); step(1 / 15); } } t.trip = 0; e.on = true; step(1.2); }
      const W = WEAR[e.type]; if (W?.kind && t.w > .6 && e.hp > 0) { inn(); travel(4); use(wear, at(e, new V3(...W.at)).addScaledVector(e.fwd, .3), `${W.kind === 'filter' ? 'Filter' : W.kind === 'slag' ? 'Slag tray' : 'Pipe joint'}: ${e.type === 'scrubber' ? 'CO₂ scrubber' : (n => n[0].toLowerCase() + n.slice(1))(BUILDS[e.type].n)}`); } } }; };
