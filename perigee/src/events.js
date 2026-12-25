// Events: the things that go wrong in the middle hours, and a director that decides when. wear.js holds the slow wear of machines.
// One event runs at a time (E.cur). A fault can stay after its event: a stuck wing, a closed coolant loop, a lost battery pack. Faults live in e.st, so they are saved with the machine.
// KINDS[id]: { after: play time in seconds before the first one, w: weight, need: free seconds without another hazard,
//   can(g): a context for start, or null. start(g, c, x): fills c, plain JSON only (keys that start with _ are not saved). Return false to refuse.
//   update(g, c, dt, t), frame(g, c, dt, t), near(g, c), warn(g, c), mark(g, c), lights(g, c), noSleep(g, c), fear(g, c) for the music from 0 to 1, panel(g, c, ui), screen(g, c, d, type), stop(g, c) }
// g.ev.state() describes all of it, g.ev.force(id) starts one now, g.ev.end(true or false) closes it.
import { isStore } from './cells.js';
import * as THREE from 'three';
import { BUILDS, CELL, ITEMS, WORLDS } from './data.js';
import { MACH, SYS } from './machines.js';
import { V3 } from './geo.js';
import { Hull, Station, DIRS, faceN, faceX, faceY, key, pressurized } from './station.js';
import { Hands } from './hands.js';
import { UI, el, mmss } from './ui.js';
import { ignite } from './hazards.js';
import * as M3 from './models/events.js';
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, sm = THREE.MathUtils.smoothstep, R = () => Math.random(), PI = Math.PI;
export const any = r => V3(R() - .5, R() - .5, R() - .5).multiplyScalar(r * 2), name = t => BUILDS[t]?.n || 'Station monitor', low = t => { const n = name(t); return /^CO/.test(n) ? n : n[0].toLowerCase() + n.slice(1); };
const many = (dt, rate) => { const n = dt * rate; return (n | 0) + (R() < n % 1 ? 1 : 0); };

// Times in seconds. first: play time before the first event. gap: time between two events, and its random part. Both follow the difficulty.
// calm: seconds without any trouble before the next event. slow: after this much quiet time the wait runs faster, so that nothing stays silent for long.
export const EV = {
  first: 420, gap: [185, 150], calm: 75, slow: 210, rush: 1.9,
  globe: { rate: .2, max: 3.4, keep: .85, drift: .075, dry: 45 }, canister: { z: -152, v: 4.5 }, pocket: { rate: .055, top: 4, sick: 2.3, clear: 45, kw: .6, wait: 260 },
  breaker: { max: 420 }, drive: { off: .7, max: 260, turn: .5, good: .88 }, coolant: { drain: 115, ice: 4 }, cell: { life: 80, way: 1.2, heat: 1.6 },
  pass: { lead: 150, late: 75, v: 125, near: 160, kg: [3, 9], laser: 3.4 }, stream: { lead: 45, len: 240, dust: .62 },
};
// Room types with free corners at the front (-Z), so that a fan and a breaker box fit. Only these get still air and short circuits.
export const FITTED = new Set(['module']);
const fits = c => FITTED.has(c.type);
let G = null, E = null, X = {}; // the game, the saved state, and what is drawn
const ekey = e => `${e.type}|${key(e.cell.x, e.cell.y, e.cell.z)}|${e.dir}|${e.slot}`, find = id => G.st.eqs.find(e => ekey(e) === id);
const unit = c => c._e && G.st.eqs.includes(c._e) ? c._e : c._e = find(c.id);
const cellOf = k => G.st.cells.get(k), ck = c => c.id ||= key(c.x, c.y, c.z), plain = c => { const o = {}; for (const k in c) if (k[0] !== '_') o[k] = c[k]; return o; };
const at = (e, v) => v.clone().applyMatrix4(e.g.matrix), rot = (e, v) => v.clone().transformDirection(e.g.matrix);
// A sound by its own name, or a similar one until audio.js knows the name.
export const say = (n, alt, k) => { if (!G?.playing) return; G.snd.play(n, k); if (alt && !G.snd.has?.(n)) G.snd.play(alt, k); };
const close = (p, d = 12) => G.pl.p.distanceTo(p) < d;
const stock = k => { let n = 0; for (const e of G.st.eqs) if (isStore(e)) n += e.st.inv[k] || 0; return n; };
export const take = (k, n) => { if (stock(k) < n) return false; for (const e of G.st.eqs) if (isStore(e) && n > 0) { const q = Math.min(n, e.st.inv[k] || 0); if (q) { e.st.inv[k] -= q; n -= q; } } return true; };
const helper = t => G.st.eqs.some(e => e.type === t && e.run && e.hp > 0);
const trip = (e, why) => { if (e.on) { e.on = false; e.st.trip = 2; e.st.why = why; } };
const note = (...a) => G.note(...a);
const holdIt = title => G.playing && G.k.KeyE && G.hands.prompt?.t === title; // for steps that go on while E is down

export const KINDS = {};
// ---------------------------------------------------------------- a ball of water
KINDS.globe = {
  n: 'Water leak', after: 420, w: 1, need: 70,
  can: g => { const L = g.st.eqs.filter(e => e.type === 'water' && e.hp > 0); return g.st.water > 3.6 && L.length ? { e: L[R() * L.length | 0] } : null; },
  start(g, c, { e }) { Object.assign(c, { id: ekey(e), leak: 1, v: .05, free: 0, wet: 0 }); note('Water leak', 'A joint on the water processor drips. The water makes a ball. Keep it away from the machines.', 'bad'); say('drip', 'plop'); },
  fit: e => at(e, V3(.3, -.4, .60)),
  target(g, c, e) { let b = null, bd = 9; for (const q of g.st.eqs) if (q !== e && q.kind === 'rack' && q.cell === e.cell && q.hp > 0 && BUILDS[q.type]?.load) { const d = q.pos.distanceTo(e.pos); if (d < bd) { bd = d; b = q; } } return b; },
  update(g, c, dt, t) {
    const S = g.st, e = unit(c), Q = EV.globe; if (!e) return done(false); const f = this.fit(e); c.t += dt;
    if (c.leak && S.water > .05) { const q = Math.min(dt * Q.rate * (c.free ? .15 : 1), S.water); S.water -= q; if (!c.free) c.v += q; else if (R() < dt * 5) g.fx.add(f, e.fwd.clone().multiplyScalar(.35).add(any(.2)), [.10, .13, .15], .12, .012, 2.2); if ((c.dr = (c.dr || 0) - dt) < 0) { c.dr = .7 + R() * .5; if (close(f, 6)) say('drip', null, .8 + R() * .4); } }
    const r = this.rad(c), p = c._p ||= c.p ? V3(...c.p) : f.clone(), v = c._v ||= c.w ? V3(...c.w) : V3();
    if (!c.free) { p.copy(f).addScaledVector(e.fwd, r * .9); if (c.v >= Q.max || (!c.leak && c.t > 6)) { c.free = 1; v.copy(e.fwd).multiplyScalar(.12); say('swell', 'plop'); const q = this.target(g, c, e); c.to = q ? ekey(q) : null; } }
    else {
      const q = c.to && find(c.to), g1 = q && at(q, V3(0, 0, .5)); if (g1) { const d = g1.clone().sub(p), L = d.length(); v.addScaledVector(d.divideScalar(L || 1).multiplyScalar(Q.drift).sub(v), 1 - Math.exp(-dt * .35)); } else v.multiplyScalar(Math.exp(-dt * .1));
      const d = p.clone().sub(g.pl.p), L = d.length(); if (L < r + .5) { v.addScaledVector(d.divideScalar(L || 1), dt * 3.2); c.hit = 1; } // the air in front of the body pushes the ball
      p.addScaledVector(v, dt); const o = p.clone(); S.push(p, r, v); if (p.distanceTo(o) > 1e-4) c.wob = 1; if (S.cellAt(p) !== e.cell && !pressurized(S.cellAt(p))) return done(true);
      for (const m of S.eqs) if (m.kind === 'rack' && m !== e && m.cell === e.cell && m.hp > 0 && BUILDS[m.type]?.load && !(m.st.wet > 0)) { const l = p.clone().applyMatrix4(TM.copy(m.g.matrix).invert()); if (Math.abs(l.x) < .8 && Math.abs(l.y) < .8 && l.z < .5 + r) { this.splash(g, c, m); return; } }
    }
    if (c.t > 240) { note('The water dried up', 'The recycler or the hull takes the damp air.', 'info'); return done(true); }
  },
  splash(g, c, m) { const p = c._p, run = m.run; for (let i = 0; i < 70; i++) g.fx.add(p.clone().add(any(.1)), any(1.5).addScaledVector(m.fwd, .5), [.10, .14, .17], .14, .012 + R() * .02, 1 + R()); say('splash', 'plop'); m.st.wet = EV.globe.dry; trip(m, 'wet'); if (run) { m.hp = Math.min(m.hp, .7); g.fx.sparks(p, 24, m.fwd); say('zap'); } note(name(m.type) + ' is wet', run ? 'The water made a short circuit. Let it dry, then repair it and switch it on.' : 'It was off, so nothing broke. Let it dry.', run ? 'bad' : 'info'); const e = unit(c); if (c.leak) { c.leak = 0; } c.v = 0; done(!run); },
  rad: c => .108 * Math.cbrt(Math.max(c.v, .02)),
  frame(g, c, dt, t) { const m = X.ball ||= (() => { const b = M3.waterBall(g.envI.texture); g.scene.add(b); return b; })(); m.visible = c.v > .02 && !!c._p; if (!m.visible) return; c.wob = damp(c.wob || 0, 0, .8, dt); m.position.copy(c._p); m.scale.setScalar(this.rad(c)); m.userData.uT.value = t; m.userData.uA.value = .035 + .07 * c.wob + (c.free ? .02 : .05); m.material.envMapIntensity = .15 + 1.4 * g.st.lamp; m.userData.uL.value = .08 + .92 * g.st.lamp; },
  near(g, c) { const e = unit(c), L = []; if (!e) return L; if (c.leak) L.push({ p: this.fit(e), r: .14, max: 2.6, t: 'Loose joint', s: 'Water comes out here.', e: 'Hold to tighten it', hold: 1.1, top: 1, tick: 'ratchet', go: () => { c.leak = 0; say('ratchet', 'clunk'); note('The joint is tight', c.v > .3 ? 'Now collect the water.' : '', 'good'); } });
    if (c._p && c.v > .3) L.push({ p: c._p, r: this.rad(c) + .16, max: 2.6, t: 'Ball of water', s: `${(c.v).toFixed(1)} liters. ${c.free && c.to ? `It moves to the ${low(c.to.split('|')[0])}.` : ''}`, e: 'Hold to collect it', hold: 1.3, top: 1, tick: 'pump', go: () => { g.st.water = Math.min(g.st.waterCap, g.st.water + c.v * EV.globe.keep); note(`${(c.v * EV.globe.keep).toFixed(1)} liters go back to the tank`, c.leak ? 'The joint still drips. Tighten it.' : '', 'good'); say('pump', 'drink'); c.v = 0; c._p = c._v = c.p = null; c.free = 0; c.t = 0; if (!c.leak) done(true); }, f: g.pl.helmet ? null : 'Drink some', go2: () => { const q = Math.min(c.v, .5); c.v -= q; g.pl.water = cl(g.pl.water + q * 80, 0, 100); g.snd.play('drink'); if (c.v < .3 && !c.leak) done(true); } }); return L; },
  warn: (g, c) => [['warn', c.leak ? 'Water leak' : 'Free water in the cabin']],
  mark(g, c) { const p = c.v > .3 && c._p || unit(c) && this.fit(unit(c)); return p && !close(p, 4) ? { ev: [p, `Water leak ${p.distanceTo(g.pl.p).toFixed(0)} m`] } : {}; },
  noSleep: () => 'Water floats in the cabin.',
  panel: (g, c) => ({ h: 'Water leak', p: 'A joint on the water processor drips. Tighten it, and collect the ball before it touches a machine. A machine that is off does not break when it gets wet.' }),
  save(c) { if (c._p) { c.p = c._p.toArray(); c.w = c._v.toArray(); } }, stop() { if (X.ball) X.ball.visible = false; },
};
// ---------------------------------------------------------------- a supply canister
KINDS.canister = {
  n: 'Supply canister', after: 420, w: 1.1, need: 60, free: 1,
  can: () => ({}),
  loot(g) { const L = [{ ration: 3, patch: 2, pouch: 2 }, { patch: 3, n2: 1, firex: 1 }]; if (E.play > 1500) L.push({ lithium: 3, chip: 1 }, { chip: 3, wire: 6 }, { alloy: 6, glass: 3 }, { recorder: 1, chip: 1, n2: 1 }); if (E.play > 4200) L.push({ titanium: 4, steel: 4 }, { super: 1, composite: 2 }, { chip: 3, lithium: 3, firex: 1 }); return L[R() * L.length | 0]; },
  item(g, c, p, v) { const m = M3.supply(g.mats.ext), W = g.world; m.position.copy(p); m.rotation.set(R() * 6, R() * 6, 0); g.scene.add(m); const it = { k: 'can', m, p: m.position, v, b: EV.canister.v, ax: V3(R() - .5, .3, R() - .5).normalize(), w: .55, r: .45, loot: c.loot, ev: 1 }; W.items.push(it); return c._it = it; },
  start(g, c) { const x = g.world.extent(); c.loot = this.loot(g); this.item(g, c, V3(x.x + 8 + R() * 5, (R() - .5) * 7, EV.canister.z), V3((R() - .5) * .1, (R() - .5) * .1, EV.canister.v)); note('Supply canister ahead', `It passes the airlock side in ${Math.round(-EV.canister.z / EV.canister.v)} seconds. Go out and catch it with the grapple.`, 'info'); say('beacon', 'warn'); },
  update(g, c, dt) {
    const it = c._it; if (!it) { if (c.p) this.item(g, c, V3(...c.p), V3(...c.v)); else done(false, 1); return; }
    if ((c.bt = (c.bt || 0) - dt) < 0) { c.bt = 1.4; if (g.pl.p.distanceTo(it.p) < 90) say('beacon', null, cl(1.2 - g.pl.p.distanceTo(it.p) / 90, .1, 1)); }
    if (it.pull || it.net || (it.gone && it.p.z < 74 && it.p.lengthSq() < 158 ** 2)) { note('Supply canister caught', Object.keys(c.loot).map(k => `${c.loot[k]} ${ITEMS[k].n.toLowerCase()}`).join(', ') + '.', 'good'); c._it = null; return done(true); }
    if (it.gone) { c._it = null; note('The canister is out of reach', 'Another one can come.', 'info'); return done(false, 1); } },
  frame(g, c, dt, t) { const it = c._it; if (!it) return; const k = t * .75 % 1 < .09 || t * .75 % 1 > .16 && t * .75 % 1 < .22 ? 1 : 0; it.m.userData.lm.color.setRGB(.2 + 30 * k, .1 + 20 * k, .05 + 9 * k); if (k && dt > 0) { const d = g.cam.position.distanceTo(it.p); g.fx.add(it.p, V3(), [7, 4.4, 1.8], 0, .10 + d * .012, .07); } },
  lights: (g, c) => c._it && close(c._it.p, 9) && g.time * .75 % 1 < .09 ? [[c._it.p.x, c._it.p.y, c._it.p.z + .6, [1, .7, .35], 9]] : [],
  warn: () => [], mark(g, c) { const it = c._it; if (!it || it.pull) return {}; const d = it.p.distanceTo(g.pl.p), s = -it.p.z / Math.max(it.v.z, .1); return { ev: [it.p, s > 9 ? `Supply canister, closest in ${s.toFixed(0)} s` : `Supply canister ${d.toFixed(0)} m`] }; },
  panel: (g, c) => ({ h: 'Supply canister', p: 'A lost canister crosses the front of the station and passes on the airlock side. Catch it with the grapple. A drone or a capture net can take it too.' }),
  save(c) { const it = c._it; if (it) { c.p = it.p.toArray(); c.v = it.v.toArray(); } }, stop() { },
};
// ---------------------------------------------------------------- air that does not move
const BLOW = new Set(['scrubber', 'heater', 'recycler', 'hydro', 'bed', 'arm']);
const blows = (S, c) => S.eqs.some(e => e.cell === c && e.run && e.hp > 0 && BLOW.has(e.type));
KINDS.pocket = {
  n: 'Still air', after: 780, w: 1, need: 90, quietStart: 1,
  can(g) { let b = null, bs = -1; for (const c of g.st.cells.values()) if (fits(c) && !blows(g.st, c)) { const s = (E.dwell[ck(c)] || 0) + R() * 20; if (s > bs) { bs = s; b = c; } } return b && g.st.n > 2 ? { c: b } : null; },
  start(g, c, { c: q }) { Object.assign(c, { cell: ck(q), co2: .5, found: 0, fan: 0, boost: 0 }); if (g.st.cellAt(g.pl.p) === q) say('fanstop', 'switch'); },
  here: (g, c) => g.st.cellAt(g.pl.p) === cellOf(c.cell) && !g.pl.helmet,
  update(g, c, dt) {
    const S = g.st, P = g.pl, Q = EV.pocket, q = cellOf(c.cell); if (!q) return done(true); c.t += dt; const h = this.here(g, c), sp = P.v.length(), other = blows(S, q);
    if (c.fan || other || c.boost > 0) c.co2 = Math.max(0, c.co2 - dt * (c.fan ? .5 : .18)); else if (h) c.co2 = cl(c.co2 + dt * (Q.rate - (sp > 2.2 ? .16 : 0)), .2, Q.top); else c.co2 = Math.max(.4, c.co2 - dt * .012);
    if (c.boost > 0) { c.boost = Math.max(0, c.boost - dt); S.bat = Math.max(0, S.bat - Q.kw * dt / 60); S.heat = (S.heat || 0) + Q.kw * .5; }
    if (h) { P.co2 = Math.max(P.co2 || 0, cl((c.co2 - 1) / 1.8, 0, 1)); if (c.co2 > Q.sick) g.hurt((c.co2 - Q.sick) * .85 * dt + (P.food > 25 && P.water > 25 && P.hp < 100 ? .9 * dt : 0), 'Carbon dioxide collected around your head', true); }
    if (!c.found && h && c.co2 > 1.15) { c.found = 1; note('The air here is bad', 'Air does not move by itself in orbit. Your own breath stays around your head. Look at the paper strips at the fan in the corner.', 'bad'); say('gasp', 'warn'); }
    if (c.fan || c.co2 < .3 && (other || c.boost > 0)) { if (c.found || c.fan) note('The air moves again', c.fan ? '' : 'The fan in that module is still blocked, but the other air flow is enough.', 'good'); return done(true, c.found || c.fan ? 0 : 1); }
    if (!c.found && c.t > Q.wait) return done(true, 1); },
  frame() { },
  near(g, c) { const q = cellOf(c.cell); if (!q || g.st.cellAt(g.pl.p) !== q) return []; return [{ p: ventAt(q), r: .24, max: 2.4, t: 'Module fan', s: 'It does not turn. The paper strips hang still.', e: 'Hold to clear the fan', hold: 1.6, top: 1, tick: 'brush', go: () => { c.fan = 1; g.fx.puff(ventAt(q), 14, V3(1, 0, 1).normalize(), .5, .5); say('fanstart', 'switch'); } }]; },
  warn(g, c) { return this.here(g, c) && c.co2 > 1.1 ? [[c.co2 > 2.2 ? 'bad' : 'warn', `CO₂ around you, ${c.co2.toFixed(1)} kPa`]] : c.found ? [['warn', 'No air flow in one module']] : []; },
  mark(g, c) { const q = cellOf(c.cell); return c.found && q && !close(ventAt(q), 2.2) ? { ev: [ventAt(q), 'Blocked fan'] } : {}; },
  noSleep(g, c) { return g.st.eqs.some(e => e.type === 'bunk' && ck(e.cell) === c.cell) && this.here(g, c) ? 'The air in this module does not move.' : ''; },
  panel(g, c) { if (!c.found && !g.st.has('nav')) return null; const kw = EV.pocket.kw; return { h: 'No air flow in one module', p: 'Carbon dioxide collects there. Clear the fan by hand. A heater, a CO₂ scrubber, or a hydroponic rack in that module moves the air too.', b: [[c.boost > 0 ? `The other fans run fast, ${mmss(c.boost)}` : `Run the other fans fast for ${EV.pocket.clear} s, ${kw} kW`, () => { c.boost = EV.pocket.clear; say('fanstart', 'switch'); }, c.boost > 0 || g.st.dark]] }; },
  stop() { },
};
// ---------------------------------------------------------------- a short circuit
const loads = (S, q) => S.eqs.filter(e => e.cell === q && e.kind === 'rack' && e.hp > 0 && BUILDS[e.type]?.load);
KINDS.breaker = {
  n: 'Short circuit', after: 1080, w: 1, need: 80,
  can(g) { let b = null, bs = 0; for (const c of g.st.cells.values()) if (fits(c)) { const L = loads(g.st, c).filter(e => e.on), s = Math.min(L.length, 5) + R(); if (L.length > 1 && s > bs) { bs = s; b = { c, L }; } } return b; },
  start(g, c, { c: q, L }) { const B = L.filter(e => !['suppress', 'nav'].includes(e.type)), bad = (B.length ? B : L)[R() * (B.length || L.length) | 0]; Object.assign(c, { cell: ck(q), id: ekey(bad), off: 1, on: [], n: L.length, trips: 0 }); bad.hp = Math.min(bad.hp, .85); bad.st.char = Math.max(bad.st.char || 0, .22); bad.st.short = 1; this.trip(g, c, 1); note('A breaker tripped', 'One module has no power. Reset the breaker in its corner, then switch the machines on one at a time.', 'bad'); },
  trip(g, c, first) { const q = cellOf(c.cell), e = unit(c); c.off = 1; for (const m of loads(g.st, q)) trip(m, 'breaker'); say('trip', 'clunk'); if (e) { g.fx.sparks(at(e, V3(.1, 0, .5)), first ? 26 : 18, e.fwd); if (close(e.pos)) say('zap'); } lamps(); },
  update(g, c, dt) {
    const S = g.st, q = cellOf(c.cell), e = unit(c); if (!q) return done(true); c.t += dt; if (!e || !e.st.short) { if (!c.off || !e) { this.end(g, c); note('The short circuit is fixed', '', 'good'); return done(true); } }
    const L = loads(S, q); if (c.off) { for (const m of L) if (m.on) { trip(m, 'breaker'); if ((c.say || 0) < g.time) { c.say = g.time + 4; note('This module has no power', 'Reset the breaker in the corner first.', 'info'); g.snd.play('no'); } } }
    else if (e?.on && e.st.short) { c.trips++; this.trip(g, c); note('The breaker tripped again', `It tripped when you switched on the ${low(e.type)}. Leave that machine off, or repair it with the constructor.`, 'bad'); c.know = 1; if (c.trips > 2 && R() < .6) ignite(g, e, 1.5); return; }
    else if (L.every(m => m.on || m === e) && (c.know || L.length > 1 && (c.wait = (c.wait || 0) + dt) > 3)) { this.end(g, c); note('The power is back', `The ${low(e.type)} has the short circuit. Leave it off until you repair it with the constructor.`, 'good'); return done(true); }
    if (e && R() < dt * 5 && close(e.pos, 9)) { const v = .022 + R() * .02; g.fx.add(at(e, V3(.1 + R() * .1, .1, .44)), any(.05).addScaledVector(e.fwd, .09), [v, v, v], .16, .05, 3, 0, .16); } if (e && c.off && (c.cr = (c.cr || 0) - dt) < 0) { c.cr = 2 + R() * 4; if (close(e.pos, 3.2)) { say('zap'); g.fx.sparks(at(e, V3(.1, 0, .46)), 4, e.fwd); } }
    if (c.t > EV.breaker.max && e) { e.hp = 0; e.st.short = 0; this.end(g, c); note(name(e.type) + ' burned out', 'The short circuit destroyed it. The breaker is on again. Switch the other machines on.', 'bad'); return done(false); } },
  end(g, c) { c.off = 0; lamps(); }, frame() { },
  near(g, c) { const q = cellOf(c.cell); if (!q || !c.off || g.st.cellAt(g.pl.p) !== q) return []; return [{ p: brkAt(q), r: .24, max: 2.4, t: 'Breaker', s: c.trips ? 'It tripped again. Leave the bad machine off.' : 'It tripped. All machines in this module are off.', e: 'Reset the breaker', top: 1, go: () => { c.off = 0; c.wait = 0; for (const m of loads(g.st, q)) m.st.why = 'reset'; say('breaker', 'switch'); lamps(); } }]; },
  warn: (g, c) => [['bad', c.off ? 'No power in one module' : 'Short circuit: test the machines']],
  mark(g, c) { const q = cellOf(c.cell); return q && c.off && !close(brkAt(q), 2.4) ? { ev: [brkAt(q), 'Tripped breaker'] } : {}; },
  panel(g, c) { const q = cellOf(c.cell), e = unit(c), L = loads(g.st, q); return { h: 'Short circuit', p: c.off ? 'One of these machines has a short circuit. Look for smoke and black marks, or test them: reset the breaker, then switch them on one at a time.' : c.know ? 'The bad machine is known. Switch the others on.' : 'Switch the machines on one at a time. The bad one trips the breaker.', rows: L.map(m => [name(m.type), m.on ? 'On' : c.know && m === e ? 'Short circuit' : 'Off', c.know && m === e]), b: [[c.off ? 'Reset the breaker' : 'The breaker is on', () => { c.off = 0; c.wait = 0; for (const m of L) m.st.why = 'reset'; say('breaker', 'switch'); lamps(); }, !c.off]] }; },
  stop(g, c) { c.off = 0; lamps(); },
};
// ---------------------------------------------------------------- a solar wing that does not turn
const sunAngle = (S, e) => { const l = S.sunV.clone().applyMatrix4(TM.copy(e.g.matrix).setPosition(0, 0, 0).invert()); return Math.atan2(l.y, l.x) - PI / 2; };
export const jamShare = (S, e) => Math.abs(Math.cos(sunAngle(S, e) - (e.a || 0)));
KINDS.drive = {
  n: 'Stuck solar wing', after: 1150, w: 1, need: 60,
  can(g) { const L = g.st.eqs.filter(e => e.type === 'solar' && e.hp > 0 && e.dep >= 1 && !e.st.jam && Math.abs(g.st.sunV.dot(e.fwd)) < .85); return L.length && g.st.sunI > .5 ? { e: L[R() * L.length | 0] } : null; },
  start(g, c, { e }) { c.id = ekey(e); e.a = (e.a || 0) + EV.drive.off * (R() < .5 ? -1 : 1); e.st.jam = { a: e.a }; note('A solar wing does not turn', 'It lost the Sun, and the power falls. Go to the foot of the wing. Turn it by hand, then put in a new gear.', 'bad'); say('groan', 'hatch'); },
  update(g, c, dt) { const e = unit(c); c.t += dt; if (!e) return done(false); if (!e.st.jam) return done(true); if (jamShare(g.st, e) > EV.drive.good && c.hand) { c.ok = (c.ok || 0) + dt; if (c.ok > 25) return done(true); } if (c.t > EV.drive.max) return done(false); },
  frame() { }, warn: () => [], mark: (g, c) => { const e = unit(c); if (!e || g.st.ambient(g.pl.p) > .1) return {}; const p = at(e, M3.CRANK), d = p.distanceTo(g.pl.p); return d > 4 ? { ev: [p, `Stuck wing ${d.toFixed(0)} m`] } : {}; },
  panel: () => null, stop() { },
};
const free = (g, e, how) => { e.st.jam = null; e.a = e.a || 0; note('The wing turns again', how || '', 'good'); say('gear', 'craft'); };
// ---------------------------------------------------------------- ammonia
KINDS.coolant = {
  n: 'Coolant leak', after: 1350, w: 1, need: 110,
  can(g) { const L = g.st.eqs.filter(e => e.type === 'radiator' && e.hp > 0 && e.dep >= 1 && !e.st.hole && !e.st.shut); return L.length ? { e: L[R() * L.length | 0] } : null; },
  start(g, c, { e }) { c.id = ekey(e); Object.assign(e.st, { hole: 1, shut: 0, nh3: e.st.nh3 ?? 1 }); e.hp = Math.min(e.hp, .75); note('Coolant leak', 'A radiator loses ammonia, and the cabin gets hot. Go out and close its red valve, or isolate the loop on the Station page.', 'bad'); say('burst', 'vent'); },
  update(g, c, dt) { const e = unit(c); if (!e) return done(false); const s = e.st; if (!s.hole || s.shut) { note('The leak is closed', s.hole ? 'Put a patch on the hose, then refill the loop with ice.' : 'Refill the loop with ice.', 'good'); return done(s.nh3 > .2); } if (s.nh3 <= 0) { note('The radiator is empty', 'It sheds no heat until you patch and refill it.', 'bad'); return done(false); } },
  frame() { }, warn: () => [], mark: (g, c) => { const e = unit(c); if (!e || g.st.ambient(g.pl.p) > .1) return {}; const p = at(e, M3.VALVE), d = p.distanceTo(g.pl.p); return d > 3 ? { ev: [p, `Red valve ${d.toFixed(0)} m`] } : {}; },
  noSleep: () => 'A radiator loses its coolant.', panel: () => null, stop() { },
};
// ---------------------------------------------------------------- a battery pack that runs away
const PK = i => V3((i % 3 - 1) * .42, i < 3 ? .3 : -.34, .34);
KINDS.cell = {
  fear: (g, c) => c.away ? 0 : .5 + .4 * Math.min(c.T, 1),
  n: 'Battery fire risk', after: 1700, w: 1, need: 110,
  can(g) { const L = g.st.eqs.filter(e => e.type === 'battery' && e.hp > 0 && (e.st.lost?.length || 0) < 3); return L.length ? { e: L[R() * L.length | 0] } : null; },
  start(g, c, { e }) {
    const lost = e.st.lost || [], F = [0, 1, 2, 3, 4, 5].filter(i => !lost.includes(i)); let d = 99; for (const q of g.st.cells.values()) if (q.type === 'airlock') d = Math.min(d, g.st.center(q).distanceTo(e.pos)); Object.assign(c, { id: ekey(e), i: F[R() * F.length | 0], T: 0, life: (EV.cell.life + d * EV.cell.way) * (g.done('cells') ? 1.5 : 1), held: 0, out: 0 });
    note('A battery pack overheats', `It burns in about ${Math.round(c.life / 10) * 10} seconds. Pull it out and throw it out of the airlock, or cool it with a fire bottle.`, 'bad'); g.snd.play('alarm'); say('sizzle', 'spray'); },
  update(g, c, dt) {
    const S = g.st, P = g.pl, e = unit(c), p = c._p ||= c.p ? V3(...c.p) : V3(), v = c._v ||= c.w ? V3(...c.w) : V3(); if (!e && !c.out) return done(false); if (!c.out) p.copy(at(e, PK(c.i)));
    c.T += dt / c.life * (c.away ? 5 : 1); const vac = S.ambient(p) < .1; if (!vac) S.heat = (S.heat || 0) + EV.cell.heat * c.T; if ((c.sz = (c.sz || 0) - dt) < 0) { c.sz = 3.4 - 2.6 * Math.min(c.T, 1) + R() * .6; if (close(p, 7) && !vac) say('sizzle', 'spray', .4 + c.T * .6); }
    const sup = !c.out && c.T > .55 && S.eqs.find(q => q.type === 'suppress' && q.run && q.hp > 0 && !(q.st.cd > 0) && q.cell === e.cell); if (sup) { sup.st.f = 2.5; sup.st.cd = 90; g.snd.play('flood'); note('Fire suppression', 'Cold nitrogen stopped the battery pack.', 'good'); return this.cool(g, c, e); }
    if (c.out) {
      if (c.held) { g.hands.rt = .5; const q = P.eye().addScaledVector(P.dir(), .78).add(V3(-Math.cos(P.yaw) * .17, -.2, Math.sin(P.yaw) * .17)), d = q.sub(p), L = d.length(); if (L > 2.2) { c.held = 0; note('You lost the battery pack', 'Take it again.', 'bad'); } else v.copy(P.v).addScaledVector(d, 9).clampLength(0, 11); if (g.m.click && !g.ui.panel) { c.held = 0; v.copy(P.v).addScaledVector(P.dir(), 5.5); say('throw', 'fire'); g.hands.kick.z -= .09; c.th = g.time; } g.m.click = g.m.down = false; }
      p.addScaledVector(v, dt); S.push(p, .2, c.held ? null : v); c.sp = (c.sp || 0) + dt * (c.held ? .1 : .9); let d = 1e9; for (const q of S.cells.values()) d = Math.min(d, S.center(q).distanceTo(p)); if (!c.held && vac && d > 9) c.away = 1; else c.away = 0; if (d > 70) return this.burn(g, c, e, true); }
    if (c.T >= 1) return this.burn(g, c, e, c.away); },
  cool(g, c, e) { (e.st.lost ||= []).push(c.i); (e.st.dead ||= []).push(c.i); note('The pack is cold and dead', 'The battery holds less now. Put in a new pack when you have lithium.', 'good'); done(true); },
  burn(g, c, e, away) {
    const S = g.st, p = c._p, vac = S.ambient(p) < .1, d = g.pl.p.distanceTo(p); for (let i = 0; i < 90; i++) g.fx.add(p.clone().add(any(.1)), any(vac ? 9 : 2.4), i % 3 ? [16, 5, 1] : [9, 9, 12], 0, .02 + R() * .05, .6 + R() * 1.2, .02, .1); g.fx.puff(p, 30, V3(0, 1, 0), 1.6, 1.4); X.flash = { p: p.clone(), t: 1 }; if (close(p, 30)) say('packburst', vac ? 'boom' : 'flame'); if (c.out && e) (e.st.lost ||= []).push(c.i); g.shake = Math.max(g.shake, cl(.7 - d / 30, 0, .7));
    if (away) { note('The pack burned outside', 'The battery holds less until you put in a new pack.', 'good'); return done(true); }
    if (vac) { if (d < 4) g.hurt(26, 'A battery pack burst beside you'); for (const q of S.eqs) if (q.kind === 'ext' && q.pos.distanceTo(p) < 5) { q.hp = Math.max(0, q.hp - .5); break; } note('The pack burst near the hull', 'Check the equipment outside.', 'bad'); return done(false); }
    S.air.co2 += 1.3 / S.n; if (d < 1.7) g.hurt(22, 'A battery pack burst beside you'); if (!c.out && e) { (e.st.lost ||= []).push(c.i); e.hp = Math.min(e.hp, .45); ignite(g, e, 0, .45); } else { let b = null, bd = 4.5; for (const q of S.eqs) if (q.kind === 'rack' && q.hp > 0 && BUILDS[q.type]) { const r = q.pos.distanceTo(p); if (r < bd) { bd = r; b = q; } } if (b) ignite(g, b, 0, .3); } note('The battery pack burst', 'Put out the fire.', 'bad'); done(false); },
  frame(g, c, dt, t) { const o = X.pack ||= (() => { const q = M3.pack(g.mats.int); g.scene.add(q); return q; })(), e = unit(c); o.visible = !!c._p; if (!c._p) return; const T = Math.min(c.T, 1), s = 1 + 1.15 * sm(T, .1, 1); o.position.copy(c._p); if (c.out) { TE.set((c.sp || 0) * .9, (c.sp || 0) * 1.3 + (c.held ? g.pl.yaw : c.ya || 0), .15); if (c.held) c.ya = g.pl.yaw; o.quaternion.setFromEuler(TE); } else if (e) { o.quaternion.setFromRotationMatrix(TM.copy(e.g.matrix)); const j = T > .5 ? (T - .5) * .006 : 0; o.position.add(any(j)); } o.scale.set(1.01 + .05 * T, 1.01 + .03 * T, s); o.userData.hot.emissiveIntensity = (.03 * T + 1.1 * T ** 9 + (c.away ? 3 : 0)) * (.85 + .15 * Math.sin(t * 11)); o.userData.hot.color.setScalar(1 - .95 * sm(T, .12, .7));
    if (dt > 0 && T > .2 && close(c._p, 26)) for (let i = many(dt, 60 * T); i > 0; i--) { const q = .05 + R() * .05, f = V3(0, .22, .12).applyQuaternion(o.quaternion); g.fx.add(c._p.clone().add(f).add(any(.1)), any(.12).addScaledVector(f, 1.2), [q, q, q * 1.05], .5, .05, 2 + R() * 2, 0, .24); } },
  lights: (g, c) => c._p && c.T > .25 ? [[c._p.x, c._p.y, c._p.z, [1, .32, .08], 2.6 * c.T * (.85 + .15 * Math.sin(g.time * 11))]] : [],
  near(g, c) { const e = unit(c), n = g.pl.inv.firex || 0; if (!c._p || c.held) return []; const left = `It burns in ${mmss((1 - c.T) * c.life)}.`; if (c.out) return c.away ? [] : [{ p: c._p, r: .4, max: 2.8, t: 'Hot battery pack', s: left, e: 'Take it', top: 1, go: () => { c.held = 1; g.snd.play('grab'); } }];
    return [{ p: at(e, PK(c.i).add(V3(0, 0, .1))), r: .28, max: 2.8, t: 'Hot battery pack', s: left, e: 'Hold to pull it out', hold: 1.2, top: 1, tick: 'ratchet', go: () => { c.out = c.held = 1; c._v = V3(); say('unlatch', 'latch'); note('You hold the pack', 'Take it to the airlock and open the outer hatch. Click to throw it away from the station.', 'info'); }, f: n ? `Cool it with a fire bottle (${n})` : null, go2: () => { g.pl.inv.firex--; const f = e.fwd; for (let i = 0; i < 60; i++) { const q = .5 + R() * .4; g.fx.add(c._p.clone().addScaledVector(f, .5).add(any(.1)), any(.8).addScaledVector(f, -.6), [q, q, q * 1.06], .6, .05, 1.4 + R(), 0, .5); } g.snd.play('spray'); this.cool(g, c, e); } }]; },
  warn: (g, c) => [['bad', `Battery pack burns in ${mmss((1 - c.T) * c.life)}`]],
  mark(g, c) { const p = c._p; if (!p) return {}; if (c.held) { const L = {}; if (g.st.ambient(g.pl.p) < .1) L.ev = [p, 'Click to throw it']; else { const a = [...g.st.cells.values()].filter(q => q.type === 'airlock').map(q => g.st.center(q)).sort((a, b) => a.distanceTo(p) - b.distanceTo(p))[0]; if (a && a.distanceTo(p) > 2) L.ev = [a, 'Airlock']; else if (a) L.ev = [p, 'Do not throw it in here']; } return L; } return close(p, 3) || c.away ? {} : { ev: [p, `Hot battery pack ${p.distanceTo(g.pl.p).toFixed(0)} m`] }; },
  noSleep: () => 'A battery pack overheats.',
  panel: (g, c) => ({ h: 'A battery pack overheats', p: 'Pull it out and throw it out of the airlock before it burns. A fire bottle also stops it. If you do nothing, it burns in the battery.', big: mmss((1 - c.T) * c.life) }),
  save(c) { if (c._p) { c.p = c._p.toArray(); c.w = c._v.toArray(); } }, stop() { if (X.pack) X.pack.visible = false; },
};
// ---------------------------------------------------------------- a dead satellite that passes close. (bx, by): the place where it crosses, seen from behind, in meters from the hull
const sees = g => g.st.eqs.some(e => (e.type === 'nav' || e.type === 'dish') && e.run && e.hp > 0), missOf = c => Math.hypot(c.bx, c.by), laserOf = g => g.st.eqs.find(e => e.type === 'laser' && e.run && e.hp > 0);
KINDS.pass = {
  fear: (g, c) => c.T > 45 || c.T < -3 ? .45 : .9 - .4 * c.T / 45,
  n: 'Close pass', after: 1900, w: 1, need: 180,
  can: g => g.st.n > 2 ? {} : null,
  start(g, c) { const Q = EV.pass, a = .25 + R() * 2.6, r = 18 + R() * (g.mode === 'calm' ? 90 : 62); Object.assign(c, { T: sees(g) ? Q.lead : Q.late, bx: Math.cos(a) * r, by: Math.sin(a) * r, ex: (R() - .5) * 90, ey: (R() - .5) * 90, s: R() < .5 ? -1 : 1, off: 0, las: 0, done: 0, sp: R() * 6 }); c.lead = c.T;
    sees(g) ? note(`A dead satellite passes in ${mmss(c.T)}`, 'It can hit the station. Look at the plot on the navigation page, or on the Station page.', 'bad') : note('A light grows ahead of the station', 'A dead satellite comes straight at you. Without a navigation console you do not know how close it passes. Go inside and close the inner hatches.', 'bad'); g.snd.play('alarm'); },
  sig: c => cl((c.T - 22) / (c.lead - 22), 0, 1), seen(c) { const s = this.sig(c); return [c.bx + c.ex * s, c.by + c.ey * s, 12 + 95 * s]; },
  cost: c => Math.ceil(EV.pass.kg[0] + EV.pass.kg[1] * (1 - c.T / c.lead)),
  risk: c => cl((EV.pass.near - missOf(c)) / 125, 0, 1),
  update(g, c, dt, t) {
    const S = g.st, Q = EV.pass, was = c.T; c.T -= dt; if (g.burn && c.T > 0) { const k = Math.min(dt, .1) / g.burn.d * Math.abs(g.burn.km) * 1000 * cl(c.T / c.lead + .35, .35, 1); c.by -= k; c.off = 1; }
    if (c.las) { const l = laserOf(g), m = missOf(c) || 1; if (!l || S.dark || c.T < 3) c.las = 0; else { const k = Q.laser * dt * cl((170 - c.T) / 60, .5, 1.5); c.bx += c.bx / m * k; c.by += c.by / m * k; S.heat = (S.heat || 0) + 1; l.st.tgt = this.at(g, c).toArray ? this.at(g, c) : null; X.lz = l; } }
    if (sees(g) && c.T > 0 && (c.pi = (c.pi || 0) - dt) < 0) { c.pi = c.T > 60 ? 5 : c.T > 20 ? 2.2 : .8; say('radar', null, cl(1 - c.T / c.lead, .2, 1)); }
    if (was > 0 && c.T <= 0) {
      const p = this.risk(c); let n = 0; const m = missOf(c), k = (m < 45 ? 3 : m < 95 ? 2 : 1) + (g.M.ev > 1.2 ? 1 : 0); for (let i = 0; i < k; i++) if (R() < p) n++; c.hits = n; c.miss = Math.round(m); g.shake = Math.max(g.shake, n ? .8 : m < 200 ? .12 : 0); if (m < 260) say('passby', n ? 'hit' : null); for (let i = 0; i < n; i++) g.world.impact(true);
      if (n && S.ambient(g.pl.p) < .1) { g.hurt(20, 'Parts of a satellite hit you'); } if (n > 1) { const L = S.eqs.filter(e => e.type === 'solar' && e.hp > 0); if (L.length > 1) L[R() * L.length | 0].hp = 0; } }
    if (c.T < -7) { note(c.miss > 1500 ? `It passed ${(c.miss / 1000).toFixed(1)} km away` : `It passed ${c.miss} m away`, c.hits ? 'Loose parts hit the station. Check the hull and the equipment.' : 'Nothing hit the station.', c.hits ? 'bad' : 'good'); if (E.shut) shut(false); return done(!c.hits || c.closed && c.hits < 3); } },
  at(g, c, T = c.T) { const x = g.world.extent(), m = missOf(c) || 1, ux = c.bx / m, uy = c.by / m, r = m + Math.abs(ux) * x.x + Math.abs(uy) * x.y; return V3(ux * r, uy * r, 0).addScaledVector(V3(.12 * c.s, .03, 1).normalize(), -EV.pass.v * cl(T, -9, 6.2)); },
  frame(g, c, dt, t) { const p = this.at(g, c), C = g.cam.position; const o = X.sat ||= (() => { const q = M3.derelict(g.mats.ext); g.scene.add(q); return q; })(); o.visible = c.T < 6.15; if (o.visible) { o.position.copy(p); o.rotation.set(c.sp + t * .42, .5 + t * .17, c.sp * 2); if (dt > 0 && Math.abs(c.T) < 5) for (let i = 0; i < 2; i++) g.fx.add(p.clone().add(any(9)).add(V3(0, 0, -R() * 60)), V3(.12 * c.s, .03, 1).normalize().multiplyScalar(EV.pass.v).add(any(4)), [2.2, 1.9, 1.5], 0, .05 + R() * .08, .7, .006); }
    if (c.T > 5.2 && c.T < 80 && dt > 0) { const k = (1 - (c.T - 5.2) / 75) ** 2, f = .3 + .7 * Math.max(0, Math.sin(t * 1.9 + Math.sin(t * .7))) ** 5; const d = p.clone().sub(C); if (d.length() > 60) { g.fx.add(p, V3(), [4 + 30 * k * f, 3.7 + 27 * k * f, 3.2 + 22 * k * f], 0, 3 + 7 * k * (.4 + f), .06); if (k * f > .3) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fx.add(p, V3(x, y, 0), [3 * k * f, 2.8 * k * f, 2.4 * k * f], 0, 2.4, .06, 46 * k * f); } }
    if (c.las && X.lz && dt > 0) { const l = X.lz, a = l.pos.clone().addScaledVector(l.fwd, 1.25), d = p.clone().sub(a).normalize(); ray(a.addScaledVector(d, .75), a.clone().addScaledVector(d, 520), .02, [2.4, .5, .35]); } },
  warn: (g, c) => c.T < 0 ? [] : sees(g) ? [[missOf(c) < EV.pass.near + 60 ? 'bad' : 'warn', `Close pass in ${mmss(c.T)}`]] : [['bad', c.T > 25 ? 'An object comes closer' : 'An object is very close']],
  mark(g, c) { return c.T > -1 && c.T < 80 ? { ev: [this.at(g, c), sees(g) ? `Dead satellite, ${mmss(c.T)}` : 'Unknown object'] } : {}; },
  noSleep: () => 'A dead satellite passes soon.',
  panel(g, c, ui) {
    if (c.T < 0) return null; const S = g.st, T = S.has('thruster'), kg = this.cost(c), l = laserOf(g), see = sees(g), q = this.seen(c), b = []; if (see) b.push([T ? `Move the station, ${kg} kg` : 'Move the station: no thruster', () => { S.prop -= kg; g.burn = { t: 0, d: 2.6, km: .5, quiet: 1 }; g.snd.play('trim'); }, !T || S.prop < kg || !!g.burn || c.off]);
    if (see && S.has('laser')) b.push([c.las ? 'The laser pushes it' : 'Push it with the laser', () => { c.las = 1; g.snd.play('laser'); }, !l || !!c.las || c.T < 8]); b.push([E.shut ? 'Open the inner hatches' : 'Close the inner hatches', () => shut(!E.shut)]);
    const d = Math.hypot(q[0], q[1]); return { h: 'A dead satellite passes close', big: mmss(c.T), fig: see ? plot(g, c, q) : '', p: see ? `Expected distance ${dist(d)}, plus or minus ${Math.round(q[2])} m. ${d - q[2] > EV.pass.near ? 'It misses the station.' : d + q[2] < 90 ? 'Loose parts will hit the station.' : 'Loose parts can hit the station.'} An early push costs less propellant.` : 'You do not know how close it passes. A navigation console or a radar dish measures it. Go inside. Closed hatches keep a leak in one module.', b, tall: see }; },
  screen(g, c, d, type) { if (c.T < 0 || type === 'monitor' && !sees(g)) return false; const { x, W, H, T, col } = d, q = this.seen(c), cx = W * .36, cy = H * .52, R0 = H * .4, k = R0 / 220; T(`${mmss(c.T)}`, W - 14, 40, 40, col.rd, 'right', 700); T('to the closest point', W - 14, 74, 16, col.dim, 'right'); T(dist(Math.hypot(q[0], q[1])), W - 14, H * .52, 34, col.fg, 'right', 700); T('± ' + Math.round(q[2]) + ' m', W - 14, H * .52 + 32, 20, col.dim, 'right'); T('Close pass', W - 14, H - 24, 20, col.am, 'right', 700);
    x.lineWidth = 1.5; for (const r of [55, 110, 165, 220]) { x.strokeStyle = r === 165 ? '#7a2a1c' : '#24506a'; x.beginPath(); x.arc(cx, cy, r * k, 0, 7); x.stroke(); } x.fillStyle = col.fg; x.fillRect(cx - 5, cy - 3, 10, 6); const m = Math.hypot(q[0], q[1]), s = m > 215 ? 215 / m : 1, X_ = cx + q[0] * s * k, Y_ = cy - q[1] * s * k; x.strokeStyle = col.am; x.beginPath(); x.arc(X_, Y_, Math.max(5, Math.min(q[2], 90) * k), 0, 7); x.stroke(); x.fillStyle = Math.sin(d.t * 8) > 0 ? col.rd : col.am; x.beginPath(); x.arc(X_, Y_, 5, 0, 7); x.fill(); return true; },
  stop() { if (X.sat) X.sat.visible = false; X.lz = null; },
};
const dist = d => d > 1500 ? (d / 1000).toFixed(1) + ' km' : Math.round(d / 5) * 5 + ' m';
// The printed plot: the station in the middle, the zone where loose parts reach it, and the place where the satellite crosses, with its error.
function plot(g, c, q) {
  const W = 300, H = 224, k = .46, cx = W / 2, cy = H / 2 + 2, m = Math.hypot(q[0], q[1]), lim = 215, s = m > lim ? lim / m : 1, x = cx + q[0] * s * k, y = cy - q[1] * s * k; let o = `<rect width="${W}" height="${H}" fill="#f7f5ee"/>`; for (const r of [50, 100, 200]) o += `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="none" stroke="#a9b1af" stroke-width="1"/><text x="${cx + 3}" y="${cy - r * k - 3}">${r} m</text>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${EV.pass.near * k}" fill="none" stroke="#cf3f16" stroke-width="1.6" stroke-dasharray="6 4"/><path d="M0 ${cy}H${W}M${cx} 0V${H}" stroke="#a9b1af" stroke-width="1"/>`; for (const e of g.st.cells.values()) o += `<rect x="${(cx + (e.x - .5) * 2).toFixed(1)}" y="${(cy - (e.y + .5) * 2).toFixed(1)}" width="2" height="2" fill="#12181b"/>`; o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(5, q[2] * k).toFixed(1)}" fill="none" stroke="#1f5c93" stroke-width="1.6"/><path d="M${(x - 6).toFixed(1)} ${(y - 6).toFixed(1)}l12 12m0 -12l-12 12" stroke="#1f5c93" stroke-width="3"/>`;
  return `<svg class="evp" viewBox="0 0 ${W} ${H}">${o}<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="none" stroke="#12181b"/></svg>`; }
// ---------------------------------------------------------------- dust
const avgDust = S => { let n = 0, d = 0; for (const e of S.eqs) if (e.type === 'solar') { n++; d += e.st.dust || 0; } return n ? d / n : 0; };
KINDS.stream = {
  n: 'Dust stream', after: 2300, w: .9, need: 290,
  can: g => g.st.has('solar') ? {} : null,
  start(g, c) { Object.assign(c, { T: -EV.stream.lead, f: 0, fold: 0, hits: g.M.ev > 1.2 ? 3 : g.M.ev < 1 ? 1 : 2, leaks: 0, sh: 4 }); c.h = c.hits; const r = g.st.W.giant; note(r ? 'The station crosses the edge of a ring' : 'A meteor stream crosses the orbit', `Fine dust comes in ${EV.stream.lead} seconds and stays for four minutes. Go inside. It makes the solar wings dirty, so you can fold them on the Station page.${r ? ' It also brings ice.' : ''}`, 'bad'); g.snd.play('warn'); },
  update(g, c, dt) {
    const S = g.st, P = g.pl, L = EV.stream.len; c.T += dt; const k = c.f = sm(c.T, -6, 14) * (1 - sm(c.T, L - 14, L)); g.world.showerT = Math.max(g.world.showerT, 150); if (!g.world.quiet && k > .2) { g.world.spawnT -= dt * .8 * k; S.W = X.W ||= { ...S.W, ice: S.W.ice * (S.W.giant ? 5 : 1.5) }; } else if (X.W) { S.W = WORLDS[S.world]; X.W = null; }
    for (const e of S.eqs) if (e.type === 'solar') { if (c.fold) e.dep = Math.max(.12, e.dep - dt / 3.2 * 2); else e.st.dust = Math.min(1, (e.st.dust || 0) + dt / L * EV.stream.dust * k * e.dep); }
    if (k > .5 && c.hits > 0 && c.T > L * (c.h - c.hits + 1) / (c.h + 1.3)) { c.hits--; const n = S.leaks.length; g.world.impact(false); if (S.leaks.length > n) c.leaks++; }
    if (k > .3 && S.ambient(P.p) < .1 && (c.sh -= dt * k) < 0) { c.sh = 3.5 + R() * 3; if (!S.ray(P.p, V3(0, 0, -1), 40)) { g.hurt(6, 'Dust cut through your suit'); P.o2 = Math.max(0, P.o2 - 12); g.fx.sparks(P.eye().addScaledVector(P.dir(), .7), 9, V3(0, 0, 1)); if (!c.told) { c.told = 1; note('Dust hits your suit', 'Go inside, or stay behind the station.', 'bad'); } } }
    if (c.T > L) { note('The dust is gone', avgDust(S) > .15 ? 'The solar wings are dirty. Wipe them by hand, or let a repair drone do it.' : c.fold ? 'The solar wings unfold again.' : 'The solar wings are clean.', 'info'); if (E.shut) shut(false); return done(!c.leaks && (c.fold || avgDust(S) < .7)); } },
  frame(g, c, dt, t) { const k = c.f || 0, S = g.st, C = g.cam.position; if (!(k > .02) || !(dt > 0)) return; const out = S.ambient(C) < .5; for (let i = many(dt, 420 * k); i > 0; i--) { const b = .5 + R() * R() * 5; g.fx.add(V3(C.x + (R() - .5) * 64, C.y + (R() - .5) * 46, C.z + 26 - R() * 110), V3((R() - .5) * 2, (R() - .5) * 2, 130 + R() * 40), [b * 4.6, b * 4.2, b * 3.4], 0, .03 + R() * .045, .7, .03); }
    for (let i = many(dt, 60 * k); i > 0; i--) { const L = [...S.cells.values()], q = L[R() * L.length | 0]; if (S.nb(q, 5) || q.type === 'truss') continue; const sh = q.shield?.[5], p = S.center(q).add(V3((R() - .5) * 4.1, (R() - .5) * 4.1, sh ? -2.54 : -2.24)); g.fx.add(p, V3(), sh ? [16, 9, 4] : [9, 8, 7], 0, .07 + R() * .13, .12); if (sh || R() < .4) g.fx.burst(p, sh ? 6 : 3, V3(0, 0, -1), 3.6, 1.2, [12, 6, 2], 0, .005, .4, .03); }
    if ((c.pt = (c.pt || 0) - dt) < 0) { c.pt = .16 + R() * .5 / k; say('patter', null, (.4 + R() * .6) * k); } },
  warn: (g, c) => [[c.T < 0 ? 'warn' : g.st.ambient(g.pl.p) < .1 ? 'bad' : 'warn', c.T < 0 ? `Dust in ${mmss(-c.T)}` : `Dust stream, ${mmss(EV.stream.len - c.T)} left`]], mark: () => ({}),
  noSleep: () => 'The station flies through dust.',
  panel(g, c) { const S = g.st; return { h: S.W.giant ? 'The edge of a ring' : 'A meteor stream', big: mmss(c.T < 0 ? -c.T : EV.stream.len - c.T), p: `${c.T < 0 ? 'Fine dust comes soon.' : 'Fine dust hits the front of the station.'} Dirty solar wings make less power. Folded wings stay clean but make no power, so watch the battery. Debris shields stop the grains.`, rows: S.eqs.filter(e => e.type === 'solar').map((e, i) => ['Solar wing ' + (i + 1), e.dep < .5 ? 'Folded' : (e.st.dust || 0) < .05 ? 'Clean' : Math.round((e.st.dust || 0) * 100) + '% dirty', e.st.dust > .4]), b: [[c.fold ? 'Unfold the solar wings' : 'Fold the solar wings', () => { c.fold = c.fold ? 0 : 1; g.snd.play('hatch'); }], [E.shut ? 'Open the inner hatches' : 'Close the inner hatches', () => shut(!E.shut)]] }; },
  stop(g) { if (X.W) { g.st.W = WORLDS[g.st.world]; X.W = null; } },
};

// ---------------------------------------------------------------- what stays after an event: closed loops, stuck drives, missing packs, wet machines
const TM = new THREE.Matrix4(), TE = new THREE.Euler();
const iceFor = e => Math.max(1, Math.ceil((1 - (e.st.nh3 ?? 1)) * EV.coolant.ice));
function faults(g, dt, t) {
  const S = g.st, P = g.pl; for (const e of S.eqs) { const s = e.st; switch (e.type) {
    case 'radiator': {
      if (!e.vl) { e.vl = M3.valve(g.mats.ext); e.g.add(e.vl); } if (s.hole && e.hp >= 1) { s.hole = 0; note('The hose is sealed', s.shut ? 'Refill the loop with ice.' : '', 'good'); } if (s.hole && !s.shut && s.nh3 > 0) { s.nh3 = Math.max(0, s.nh3 - dt / EV.coolant.drain); const p = at(e, M3.HOLE), n = rot(e, V3(-.7, .62, .35)), q = P.p.clone().sub(p), L = q.length(); if (P.helmet && L < 3.2 && q.dot(n) > L * .72) { P.warm = Math.max(3, P.warm - dt * 15); P.v.addScaledVector(n, dt * 2.4); if (!E.cold) { E.cold = 1; note('Ammonia freezes on your suit', 'Stay out of the spray.', 'bad'); } } }
      if (!s.hole && (s.shut || s.nh3 < .97) && helper('fixer') && (s.au = (s.au || 0) + dt) > 12) { s.au = 0; const n = iceFor(e); if (take('ice', n)) { s.nh3 = 1; s.shut = 0; note('The radiator loop is full again', `The repair drone used ${n} ice.`, 'good'); } }
      e.cap = s.shut ? 0 : s.nh3 ?? 1; break; }
    case 'solar': { if (!e.ck) { e.ck = M3.crank(g.mats.ext); e.g.add(e.ck); } let k = 1; if (s.jam) { if (e.a == null) e.a = s.jam.a; s.jam.a = e.a; k = jamShare(S, e); if (e.hp <= 0) s.jam = null; } e.cap = k * (1 - .6 * (s.dust || 0)); break; }
    case 'battery': e.cap = 1 - (s.lost?.length || 0) / 6; break;
    default: if (s.wet > 0) { s.wet -= dt; if (e.on && s.wet > 0) trip(e, 'wet'); if (s.wet <= 0) note(name(e.type) + ' is dry', e.hp < 1 ? 'Repair it, then switch it on.' : 'You can switch it on.', 'info'); } else if (s.short && !(E.cur?.k === 'breaker')) { if (e.hp >= 1) s.short = 0; else if (e.on) { trip(e, 'short'); e.hp = Math.max(.1, e.hp - .12); g.fx.sparks(at(e, V3(.1, 0, .5)), 20, e.fwd); say('zap'); note(name(e.type) + ' has a short circuit', 'Repair it with the constructor first.', 'bad'); } } } } }
function drawFaults(g, dt, t) {
  const S = g.st, C = g.cam.position; for (const e of S.eqs) { const s = e.st;
    if (e.type === 'radiator' && e.vl) { const w = e.vl.userData.wheel, k = holdIt('Radiator valve') && e.pos.distanceTo(C) < 6 ? g.hands.pt || 0 : 0, tg = s.shut ? -7 : 0; e.vw = damp(e.vw ?? tg, tg + (s.shut ? k : -k) * 7, 9, dt); w.rotation.z = e.vw;
      if (s.hole && !s.shut && s.nh3 > 0 && dt > 0 && e.pos.distanceTo(C) < 70) { const p = at(e, M3.HOLE), n = rot(e, V3(-.7, .62, .35)), lt = .12 + .9 * S.sunI + g.sky.earthLit * .3; for (let i = many(dt, 420); i > 0; i--) { const f = R() < .62, v = n.clone().multiplyScalar(4 + R() * 5).add(any(f ? 1 : 1.5)), b = lt * (f ? .13 : 1.4 + R() * 3.4); g.fx.add(p.clone().add(any(.03)), v, [b * .95, b, b * 1.06], f ? .055 : .6, f ? .05 : .010 + R() * .016, f ? .8 + R() * .5 : 1.4 + R() * 1.4, f ? .03 : 0, f ? .9 : 0); } if ((s.hz = (s.hz || 0) - dt) < 0) { s.hz = .9; if (g.playing && close(p, 7)) say('hissout', 'vent', .5); } } }
    if (e.type === 'solar' && e.ck) { const h = e.ck.userData.handle; if (s.jam && !s.turn) { e.p.rot.rotation.z += Math.sin(t * 31) * .0035 * (Math.sin(t * 1.7) > .3 ? 1 : 0); } h.rotation.y = damp(h.rotation.y, (e.a || 0) * 9, 8, dt); const d = s.dust || 0; if (d > .02 && !e.ds) { e.ds = M3.dustSheet(g.mats.ext); e.p.leaves.forEach(l => l.add(e.ds.mesh())); } if (e.ds) { e.ds.m.opacity = Math.min(.92, d * 1.25); e.ds.m.visible = d > .02; e.ds.m.envMapIntensity = g.mats.ext.rock.envMapIntensity; } }
    if (e.type === 'battery') { const c = E.cur, L = [...s.lost || [], ...(c?.k === 'cell' && unit(c) === e ? [c.i] : [])], D = s.dead || [], K = L.join() + '|' + D.join() + (c?.out ? 'o' : ''); if (e.lk !== K) { e.lk = K; (e.sk || []).forEach(o => e.g.remove(o)); carve(e, L); e.sk = L.map(i => { const p = PK(i), o = D.includes(i) ? M3.pack(g.mats.int) : M3.socket(g.mats.int); if (D.includes(i)) { o.userData.hot.color.setScalar(.28); o.scale.set(1.04, 1.02, 1.5); } else p.z = .35; o.position.copy(p); e.g.add(o); return o; }); } }
    if (s.wet > 0 && dt > 0 && R() < dt * 9 && e.pos.distanceTo(C) < 7) g.fx.add(at(e, V3((R() - .5) * 1.1, (R() - .5) * 1.1, .46)), any(.05).addScaledVector(e.fwd, .06), [.09, .12, .14], .12, .010, 2); } }
// Takes packs out of the battery model: their corners fold into one point. The list i holds the places that are empty.
function carve(e, L) { e.g.children.forEach(m => { const a = m.isMesh && m.name !== 'rubber' && m.name !== 'decal' && m.geometry.attributes.position; if (!a) return; const o = m.userData.full ||= a.array.slice(); a.array.set(o); for (const i of L) { const p = PK(i); for (let j = 0; j < a.count; j++) if (Math.abs(o[j * 3] - p.x) < .2 && Math.abs(o[j * 3 + 1] - p.y) < .3 && o[j * 3 + 2] > .302) a.setXYZ(j, p.x, p.y, .28); } a.needsUpdate = true; }); e.p.bars.forEach((b, i) => { b.scale.setScalar(L.includes(i) ? 0 : 1); }); }
const near2 = (g, out) => {
  const S = g.st, I = g.pl.inv, P = g.pl.p, use = c => { for (const k in c) I[k] -= c[k]; g.ui.dirty = 1; }; for (const e of S.eqs) { const s = e.st; if (e.pos.distanceToSquared(P) > 36) continue;
    if (e.type === 'radiator' && g.pl.helmet && e.vl) { const p = at(e, M3.VALVE), pc = Math.round((s.nh3 ?? 1) * 100), n = iceFor(e), T = 'Radiator valve';
      if (s.hole && !s.shut) out.push({ p, r: .34, max: 3, top: 1, t: T, s: `The loop leaks. ${pc}% of the coolant is left.`, e: 'Hold to close the valve', hold: 1.5, tick: 'ratchet', go: () => { s.shut = 1; say('shutoff', 'clunk'); } });
      else if (!s.hole && (s.shut || s.nh3 < .97)) { const full = s.nh3 >= .97, ok = full || I.ice >= n; out.push({ p, r: .34, max: 3, top: 1, t: T, s: full ? 'The loop is full.' : `${pc}% of the coolant is left. ${ok ? '' : `You need ${n} ice to refill it.`}`, e: full ? 'Hold to open the valve' : ok ? `Hold to refill the loop (${n} ice)` : s.shut && s.nh3 > .05 ? 'Hold to open the valve' : null, hold: 1.5, tick: 'pump', go: () => { if (!full && ok) { use({ ice: n }); s.nh3 = 1; note('The radiator loop is full', '', 'good'); } s.shut = 0; say('shutoff', 'clunk'); } }); }
      else if (s.hole && s.shut) out.push({ p, r: .3, max: 3, t: T, s: 'Closed. Put a patch on the hose at the other end.', e: null });
      if (s.hole && (s.shut || s.nh3 <= 0)) { const q = I.patch || 0; out.push({ p: at(e, M3.HOLE), r: .4, max: 3, top: 1, t: 'Split hose', s: q ? `${q} patches left` : 'You have no patch. Craft one, or weld it with the constructor.', e: q ? 'Hold to patch the hose' : null, hold: 1, tick: 'brush', go: () => { use({ patch: 1 }); e.hp = 1; g.snd.play('seal'); } }); } }
    if (e.type === 'solar' && g.pl.helmet && e.ck) {
      if (s.jam && e.hp > 0) { const k = Math.round(jamShare(S, e) * 100), q = I.polymer || 0; out.push({ p: at(e, M3.CRANK), r: .34, max: 3, top: 1, t: 'Wing crank', s: `The wing gets ${k}% of the sunlight.`, e: 'Hold to turn the wing', hold: 1e9, go: () => { } }, { p: at(e, M3.GEAR), r: .3, max: 3, top: 1, t: 'Broken gear', s: q ? '' : 'You need 1 polymer.', e: q ? 'Hold to put in a new gear' : null, hold: 2.2, tick: 'ratchet', go: () => { use({ polymer: 1 }); free(g, e); } }); }
      else if (s.dust > .12) for (const [x, z] of [[-.7, 1.6], [.7, 1.6]]) out.push({ p: at(e, V3(0, 0, .86)).add(rot(e, V3(Math.cos(e.a || 0) * x, Math.sin(e.a || 0) * x, 0)).multiplyScalar(Math.abs(x))).addScaledVector(e.fwd, z - .4), r: .75, max: 3, t: 'Dirty solar wing', s: `${Math.round(s.dust * 100)}% dirty. It makes ${(e.out || 0).toFixed(1)} kW.`, e: 'Hold to wipe it', hold: 2, tick: 'brush', wipe: e, go: () => { s.dust = 0; say('brush', 'grab'); note('The wing is clean', '', 'good'); } }); }
    if (e.type === 'battery' && s.lost?.length && E.cur?.k !== 'cell') { const i = s.lost[0], q = I.lithium || 0; out.push({ p: at(e, PK(i)), r: .22, max: 2.6, t: s.dead?.includes(i) ? 'Dead battery pack' : 'Empty pack slot', s: `The battery holds ${Math.round((e.cap ?? 1) * 100)}%. ${q ? '' : 'You need 1 lithium cell.'}`, e: q ? 'Hold to put in a new pack' : null, hold: 1.4, tick: 'ratchet', go: () => { use({ lithium: 1 }); s.lost.shift(); if (s.dead) s.dead = s.dead.filter(j => j !== i); say('latchin', 'clunk'); note('New battery pack', '', 'good'); } }); } } };
const faultWarn = g => { const W = []; let hole = 0, shut_ = 0, jam = 0, dirt = 0; for (const e of g.st.eqs) { const s = e.st; if (e.type === 'radiator') { if (s.hole && !s.shut && s.nh3 > 0) hole = 1; else if (s.shut || s.nh3 < .6) shut_ = 1; } if (s.jam) jam = 1; if (e.type === 'solar' && s.dust > .35) dirt = 1; } if (hole) W.push(['bad', 'Coolant leak']); if (shut_) W.push(['warn', 'Radiator loop not full']); if (jam) W.push(['warn', 'Solar wing stuck']); if (dirt && E.cur?.k !== 'stream') W.push(['warn', 'Solar wings dirty']); return W; };
// The rows on the Station page for faults, with what can be done from inside.
function faultPanels(g) {
  const L = [], S = g.st, num = {}; for (const e of S.eqs) { const s = e.st, i = num[e.type] = (num[e.type] || 0) + 1; if (e.type === 'radiator' && (s.hole || s.shut || s.nh3 < .97)) L.push({ h: `Radiator ${i}`, big: Math.round((s.nh3 ?? 1) * 100) + '%', p: s.hole ? s.shut ? 'The loop is closed, so it sheds no heat. Outside, put a patch on the hose and refill it with ice.' : 'Ammonia escapes. Close the valve before the loop is empty.' : s.shut ? 'The hose is sealed. Refill the loop with ice at the red valve.' : 'It has too little coolant. Refill it with ice at the red valve.', b: s.hole && !s.shut ? [['Isolate the loop', () => { s.shut = 1; say('shutoff', 'switch'); }, S.dark]] : [] });
    if (s.jam) L.push({ h: `Solar wing ${i} is stuck`, big: Math.round(jamShare(S, e) * 100) + '%', p: 'It gets this much of the sunlight. Outside, turn it with the crank and put in a new gear. You can also reverse the motor: that can free it, or break it.', b: [['Reverse the motor', () => { say('groan', 'hatch'); const q = R(); if (q < .4) free(g, e, 'The motor broke the ice in the gear.'); else if (q < .6) { e.hp = 0; s.jam = null; note('The motor broke', 'Repair the solar wing with the constructor.', 'bad'); } else note('It did not move', 'You can try again, or fix it by hand.', 'info'); }, S.dark]] }); } return L; }

// ---------------------------------------------------------------- inner hatches. They close for a close pass or a shower, open for the player, and keep a leak in one module.
function shut(on) { if (!!E.shut === !!on) return; E.shut = on ? 1 : 0; if (on) { if (E.cur) E.cur.closed = 1; X.known = new Set(G.st.leaks); note('The inner hatches are closed', 'Press E at a hatch to pass. A leak now stays in one module.', 'info'); } else note('The inner hatches are open', '', 'info'); say('hatches', 'hatch'); }
function hatches(g, dt) {
  const S = g.st, L = X.hatch; if (E.shut && X.vol !== S.vol) { for (const o of L.values()) o.old = 1; for (const c of S.cells.values()) for (const d of [0, 2, 4]) if (S.open(c, d) && c.type !== 'airlock' && S.nb(c, d).type !== 'airlock') { const k = ck(c) + d; let o = L.get(k); if (!o) { const m = M3.hatchLeaves(g.mats.int), p = S.center(c).addScaledVector(faceN[d], 2.2); m.matrixAutoUpdate = false; m.matrix.makeBasis(faceX(d), faceY(d), faceN[d]).setPosition(p); m.matrixWorldNeedsUpdate = true; S.eg.add(m); o = { m, p, c, d, v: 0, w: 0 }; L.set(k, o); } o.old = 0; o.box = S.slab(c, d, -1.1, 1.1, -1.1, 1.1, 2.13, 2.27, { hatch: o }); } for (const [k, o] of L) if (o.old) { S.eg.remove(o.m); L.delete(k); } X.vol = S.vol; }
  for (const [k, o] of L) { o.w = Math.max(0, o.w - dt); const inway = g.pl.p.distanceTo(o.p) < .75; o.v = cl(o.v + (E.shut && !(o.w > 0) && !(inway && o.v < .5) ? 1 : -1) * dt / .7, 0, 1); const q = o.v * o.v * (3 - 2 * o.v); o.m.userData.a.position.x = (1 - q) * 1.06; o.m.userData.b.position.x = -(1 - q) * 1.06; if (o.box) o.box.off = o.v < .5; if (!E.shut && o.v <= 0) { S.eg.remove(o.m); const i = S.boxes.indexOf(o.box); if (i >= 0) S.boxes.splice(i, 1); L.delete(k); X.vol = null; } }
  if (E.shut) for (const l of S.leaks) if (!X.known?.has(l)) { X.known?.add(l); l.s *= .3; } }

// ---------------------------------------------------------------- the fan, the paper strips, and the breaker lever of each module
const ventAt = c => G.st.center(c).add(V3(-1.44, .1, -1.44)), brkAt = c => G.st.center(c).add(V3(1.44, .1, -1.44));
Hull.fit = (S, c, base) => { if (S.eqs && fits(c)) { S.put('vent', base); S.put('brk', base); } };
function modules(g, dt, t) {
  const S = g.st, C = g.cam.position, P = X.cells, cur = E.cur; for (const [k, o] of P) if (cellOf(k) !== o.c) { S.eg.remove(o.g); P.delete(k); } for (const c of S.cells.values()) { if (!fits(c)) continue; const k = ck(c), d = S.center(c, TV).distanceTo(C); let o = P.get(k); if (d > 8) { if (o) o.g.visible = false; continue; } if (!o) { o = { g: M3.cellParts(g.mats.int), c, air: 1, sp: R() * 6, seed: R() * 6, lv: 0 }; o.g.position.copy(TV); S.eg.add(o.g); P.set(k, o); } o.g.visible = true; const u = o.g.userData;
    const still = S.dark || cur?.k === 'pocket' && cur.cell === k && !cur.fan, fast = cur?.k === 'pocket' && cur.boost > 0 ? 1.7 : 1, off = cur?.k === 'breaker' && cur.cell === k && cur.off; o.air = damp(o.air, still ? 0 : 1, still ? .9 : 1.6, dt); o.sp += dt * o.air * fast * 26; u.fan.rotation.z = -o.sp; if (d < 5.5) M3.wave(u.strips, sm(o.air, .05, .8), t * fast, o.seed);
    const tr = off || S.dark ? 1 : 0; o.lv = damp(o.lv, tr, 16, dt); u.lev.rotation.x = -.55 + o.lv * 1.35; u.lm.color.setRGB(...(off ? Math.sin(t * 7) > 0 ? [7, .8, .3] : [.5, .05, .02] : S.dark ? [.1, .02, .01] : [.1, 2.2, .7])); } }
// Dark lamps in a module without power.
function lamps() { X.lamp = 1; }
function drawLamps(g) { const S = g.st, off = E.cur?.k === 'breaker' && E.cur.off ? E.cur.cell : null; if (!X.lamp && X.lvol === S.vol) return; if (!off && !X.dim) { X.lamp = 0; X.lvol = S.vol; return; } X.lamp = 0; X.lvol = S.vol; X.dim = off; const F = S.inst.framelamp, Q = S.inst.ceillamp; let i = 0, j = 0; for (const c of S.cells.values()) { c.lit = ck(c) === off ? .10 : 1; if (!pressurized(c)) continue; COL.setScalar(c.lit === 1 ? 1 : .012); if (F) F.setColorAt(i++, COL); if (!S.open(c, 2) && !(c.type === 'airlock' && c.out === 2) && !c.win?.[2] && Q) Q.setColorAt(j++, COL); } for (const I of [F, Q]) if (I?.instanceColor) I.instanceColor.needsUpdate = true; }
const COL = new THREE.Color(), TV = V3();
// Beams for the laser broom.
function ray(a, b, r, col) { const F = G.fx; if (!X.beam) { const m = F.beams[0].clone(); m.material = F.beams[0].material.clone(); m.visible = false; G.scene.add(m); F.beams.push(m); X.beam = F.beams.length - 1; } F.beam(X.beam, a, b, r, col); }

// ---------------------------------------------------------------- the director
const fresh = () => ({ play: 0, next: EV.first, q: 0, last: {}, seq: [], count: {}, dwell: {}, cur: null, shut: 0, cold: 0 });
// Is this a fair moment? Nothing else is wrong, no burn or departure, and the player is able to act.
function calm(g) { const S = g.st, W = g.world, Z = g.hz, P = g.pl; return !W.quiet && !W.shower && W.showerT > 95 && !S.leaks.length && !Z.fires.length && !Z.warned && Z.stormT > 250 && !g.burn && !g.underway && !g.fin?.state?.dep && !g.grab && !g.cine && !(g.sl > 0) && !S.dark && S.air.o2 > 17.5 && S.air.co2 < 1.7 && S.T > 12 && S.T < 31.5 && P.hp > 45 && (!P.helmet || P.o2 > 105) && P.stationDist() < 45; }
const trouble = g => !!(g.world.shower || g.st.leaks.length || g.hz.fires.length || g.hz.warned || E.cur);
const room = g => Math.min((g.world.showerT - 110) / Math.max(g.M.ev, .5) + 130, (g.hz.stormT - 230) / Math.max(g.M.ev, .5)); // free seconds. A debris shower can wait up to two minutes for an event.
function choose(g) {
  const L = [], k0 = g.M.ev > 1.2 ? .8 : g.M.ev < 1 ? 1.3 : 1, free_ = room(g); for (const k in KINDS) { const K = KINDS[k]; if (E.play < K.after * k0 || free_ < K.need) continue; const x = K.can(g); if (!x) continue; const l = E.last[k], w = K.w * (l == null ? 2.4 : cl((E.play - l - 500) / 1100, 0, 1)); if (w > 0) L.push([w, k, x]); }
  const rest = L.filter(q => !E.seq.slice(-2).includes(q[1])), A = rest.length ? rest : L.filter(q => q[1] !== E.seq.at(-1)); let s = 0; for (const q of A) s += q[0]; s *= R(); for (const q of A) if ((s -= q[0]) <= 0) return q; return A[0]; }
function begin(g, k, x) { const c = { k, t: 0 }, K = KINDS[k]; if (E.cur) return null; E.cur = c; if (K.start(g, c, x) === false) { E.cur = null; return null; } c.k = k; c.t = 0; E.last[k] = E.play; E.seq.push(k); if (E.seq.length > 6) E.seq.shift(); const W = g.world, n = K.need, ev = g.M.ev; W.leakT = Math.max(W.leakT, (n + 20) * ev); W.showerT = Math.max(W.showerT, (n + 40) * ev + 110); g.hz.fireT = Math.max(g.hz.fireT, n + 60); return c; }
// Closes the event. ok: the player handled it. skip: do not count it (nobody noticed it, or it was only a chance).
function done(ok, skip) { const c = E.cur; if (!c) return; KINDS[c.k].stop?.(G, c); E.cur = null; const n = E.count[c.k] ||= { n: 0, ok: 0, miss: 0 }; if (skip) n.miss++; else { n.n++; if (ok) n.ok++; } E.next = (EV.gap[0] + R() * EV.gap[1]) / Math.max(G.M.ev, .6); E.q = 0; if (G.ui) G.ui.dirty = 1; }
function direct(g, dt) {
  E.play += dt; const c = g.st.cellAt(g.pl.p); if (c && pressurized(c)) { const k = ck(c); E.dwell[k] = (E.dwell[k] || 0) + dt; } if (trouble(g)) { E.q = 0; return; } E.q += dt; E.next -= dt * (E.q > EV.slow ? EV.rush : 1); if (E.next > 0 || E.q < EV.calm || (E.try = (E.try || 0) - dt) > 0) return; E.try = 3; if (!calm(g)) return; const q = choose(g); if (q) begin(g, q[1], q[2]); else E.try = 12; }

// While E is held on something from this file, the hand makes small sounds in time with the work, and the wing turns with the crank.
let ticks = [];
function work(g, dt) {
  const H = g.hands, pr = H.prompt; if (!g.playing || !g.k.KeyE || !pr) return; const x = ticks.find(q => q.t === pr.t && q.e === pr.e); if (!x) return;
  if (x.tick && H.pt > 0 && H.pt < 1 && (X.tk = (X.tk || 0) - dt) < 0) { X.tk = .19; say(x.tick, x.tick === 'ratchet' ? 'ui' : null, .8 + H.pt * .5); H.kick.x += (R() - .5) * .006; } if (x.wipe && dt > 0 && R() < dt * 40) { const e = x.wipe, c = g.st.sunI * .5 + .2; g.fx.add(x.p.clone().add(any(.5)), any(.5).addScaledVector(g.pl.dir(), .3), [.5 * c, .46 * c, .4 * c], .25, .03, 1.6, 0, .3); }
  if (x.t === 'Wing crank') { const e = g.st.eqs.find(q => q.st.jam && at(q, M3.CRANK).distanceTo(x.p) < .1); if (e) { let d = (sunAngle(g.st, e) - (e.a || 0)) % PI; if (d > PI / 2) d -= PI; if (d < -PI / 2) d += PI; e.a = (e.a || 0) + cl(d, -1, 1) * Math.min(1, dt * 3) * .5 + Math.sign(d) * Math.min(Math.abs(d), dt * EV.drive.turn * .5); H.rt = Math.max(H.rt, .5); H.pt = Math.min(H.pt, .98); if (E.cur?.k === 'drive') E.cur.hand = 1; if (Math.abs(d) > .04 && (X.tk = (X.tk || 0) - dt) < 0) { X.tk = .26; say('ratchet', 'ui'); } } } }

const clean = () => { for (const k of ['ball', 'pack', 'sat']) if (X[k]) X[k].visible = false; };
SYS.push({
  id: 'events',
  reset(g, sv) {
    clean(); G = g; const keep = { ball: X.ball, pack: X.pack, sat: X.sat, beam: X.beam }; X = { ...keep, hatch: new Map(), cells: new Map(), lamp: 1, dim: 1 }; E = fresh(); E.play = Math.max(0, g.time - 40); E.next = Math.max(EV.first - E.play, 150); if (sv) { const q = JSON.parse(JSON.stringify(sv)); for (const k in E) if (q[k] !== undefined) E[k] = q[k]; if (E.cur && !KINDS[E.cur.k]) E.cur = null; X.known = new Set(g.st.leaks); }
    g.ev = { EV, KINDS, get cur() { return E.cur; }, get data() { return E; }, state: () => ({ play: E.play, next: E.next, quiet: E.q, cur: E.cur && plain(E.cur), count: E.count, seq: [...E.seq], calm: calm(g), room: room(g), shut: E.shut }), force: (k, x) => { if (E.cur) done(true, 1); const q = x || KINDS[k]?.can(g); return q ? begin(g, k, q) : null; }, end: (ok = true) => done(ok), shut, choose: () => choose(g)?.[1], panels: () => panels(g) }; },
  save() { const c = E.cur; if (c) KINDS[c.k].save?.(c); const o = { ...E, cur: null, try: undefined }; if (c) o.cur = plain(c); return o; },
  update(g, dt, t) { direct(g, dt); const c = E.cur; if (c) KINDS[c.k].update(g, c, dt, t); faults(g, dt, t); hatches(g, dt); work(g, dt); const k = c && E.cur === c && KINDS[c.k].fear?.(g, c); if (k && (X.al = (X.al || 0) - dt) < 0) { X.al = 1; g.snd.alert?.(k, 2.5); } },
  frame(g, dt, t) {
    if (!E || !g.st) return; if (g.ui?.panel === 'pause') dt = 0; if (!g.playing && g.pl.hp <= 0 && E.cur) { done(false); if (E.shut) E.shut = 0; } const c = E.cur; if (c) KINDS[c.k].frame(g, c, dt, t); drawFaults(g, dt, t); modules(g, dt, t); drawLamps(g); if (!g.playing) hatches(g, dt);
    if (X.flash) { X.flash.t -= dt * 2.4; if (X.flash.t <= 0) X.flash = null; }
    for (const e of g.st.eqs) if (e.type === 'laser' && e.st.fire > 0) { e.st.fire -= dt; if (e.st.tgt?.x != null) { const a = e.pos.clone().addScaledVector(e.fwd, 1.25), d = V3().copy(e.st.tgt).sub(a), L = d.length(); d.divideScalar(L || 1); ray(a.addScaledVector(d, .75), V3().copy(e.st.tgt), .025, [7, 1.6, 1]); } if (e.st.fire <= 0) e.st.tgt = null; } },
  near(g) { const L = [], c = E.cur; if (c) for (const x of KINDS[c.k].near?.(g, c) || []) L.push(x); near2(g, L); if (E.shut) for (const o of X.hatch.values()) if (o.v > .5 && o.p.distanceToSquared(g.pl.p) < 10) L.push({ p: o.p, r: .6, max: 2.6, t: 'Inner hatch', s: 'It closes again behind you.', e: 'Open this hatch', go: () => { o.w = 3.2; g.snd.play('hatch'); } }); ticks = L; return L; },
  warn(g) { const c = E.cur; return [...(c ? KINDS[c.k].warn(g, c) : []), ...faultWarn(g)]; },
  mark: g => E.cur ? KINDS[E.cur.k].mark(g, E.cur) : {},
  lights(g) { const c = E.cur, L = c && KINDS[c.k].lights?.(g, c) || []; if (X.flash) L.push([X.flash.p.x, X.flash.p.y, X.flash.p.z, [1, .7, .4], 40 * X.flash.t]); return L; },
  noSleep: g => E.cur && KINDS[E.cur.k].noSleep?.(g, E.cur) || '',
  sleep(g, s) { E.play += s; E.next -= s * .5; E.q += s * .5; for (const e of g.st.eqs) if (e.st.wet > 0) e.st.wet = .01; },
});

// ---------------------------------------------------------------- words at the machines, and the pages
{ const use = Hands.prototype.eqUse; Hands.prototype.eqUse = function (e) {
  const s = e.st, W = { wet: 'Water got into it. It is still wet.', breaker: 'The breaker of this module is off.', reset: 'Off. The breaker is on again.', short: 'It has a short circuit. Repair it with the constructor.' }; if (s.trip === 2 && !e.on) { const block = s.wet > 0 ? 'wet' : E?.cur?.k === 'breaker' && E.cur.off && ck(e.cell) === E.cur.cell ? 'breaker' : ''; return { s: block ? W[block] + (block === 'wet' ? ` ${Math.ceil(s.wet)} s left.` : '') : s.short && s.why === 'short' ? W.short : W.reset, e: block ? null : 'Turn on', go: () => { s.trip = 0; e.on = true; this.g.snd.play('ui'); } }; }
  const r = use.call(this, e); if (!r || e.hp <= 0) return r; if (e.type === 'radiator') { if (s.shut) r.s = 'The loop is closed. It sheds no heat'; else if ((s.nh3 ?? 1) < .97) r.s += `. ${Math.round(s.nh3 * 100)}% coolant`; } if (e.type === 'solar') { if (s.jam) r.s += '. The drive is stuck'; if (s.dust > .05) r.s += `. ${Math.round(s.dust * 100)}% dirty`; } if (e.type === 'battery' && s.lost?.length) r.s += `. ${s.lost.length} of 6 packs missing`; return r; }; }
export const more = []; // wear.js adds its rows here: functions (g) => [{ h, p, big, rows, b }]
const panels = g => { const c = E.cur, L = []; const p = c && KINDS[c.k].panel?.(g, c, g.ui); if (p) L.push(p); L.push(...faultPanels(g)); if (g.world.shower && c?.k !== 'pass' && c?.k !== 'stream') L.push({ h: 'Debris shower', big: mmss(g.world.showerT), p: 'Closed hatches keep a leak in one module.', b: [[E.shut ? 'Open the inner hatches' : 'Close the inner hatches', () => shut(!E.shut)]] }); else if (E.shut && !c) L.push({ h: 'The inner hatches are closed', p: '', b: [['Open the inner hatches', () => shut(false)]] }); for (const f of more) L.push(...f(g)); return L; };
const sheet = (ui, L) => { const w = el('div', 'evs'); for (const p of L) { const s = el('section', p.fig ? 'fig' : '', `${p.fig || ''}<div><h4>${p.h}${p.big ? `<span>${p.big}</span>` : ''}</h4>${p.p ? `<p>${p.p}</p>` : ''}${p.rows?.length ? `<table>${p.rows.map(r => `<tr><td>${r[0]}</td><td class="${r[2] ? 'no' : ''}">${r[1]}</td></tr>`).join('')}</table>` : ''}</div>`); if (p.b?.length) { const b = el('div', 'rowb'); for (const [t, f, dis] of p.b) { const q = el('button', 'alt', t); q.disabled = !!dis; q.onclick = () => { ui.g.snd.play('switch'); f(); ui.draw(); }; b.append(q); } s.lastChild.append(b); } w.append(s); } return w; };
for (const [k, f] of [['p_station', () => 1], ['p_nav', () => E?.cur?.k === 'pass']]) { const old = UI.prototype[k]; UI.prototype[k] = function () { old.call(this); if (!f()) return; const L = k === 'p_nav' ? panels(this.g).slice(0, 1) : panels(this.g), b = this.p?.querySelector('.body'); if (L.length && b) b.prepend(sheet(this, L)); }; }
{ const draw = Station.prototype.draw; Station.prototype.draw = function (e, t) { const c = E?.cur, K = c && KINDS[c.k]; if (c?.k === 'breaker' && c.off && e.type !== 'monitor' && ck(e.cell) === c.cell && this === G.st) { const { c: v, x, t: q } = e.p.scr; x.fillStyle = '#04080c'; x.fillRect(0, 0, v.width, v.height); q.needsUpdate = true; return; } if (!K?.screen || !(e.type === 'nav' || e.type === 'monitor') || this.dark || e.hp <= 0 || this !== G.st || (e.type === 'monitor' && t % 8 < 4)) return draw.call(this, e, t); const { c: cv, x, t: tex } = e.p.scr, W = cv.width, H = cv.height, col = { bg: '#07131d', fg: '#dfeaf0', dim: '#7f98a8', ok: '#7fe0b0', am: '#ffb648', rd: '#ff6a50', bl: '#6cc4ff' }; x.fillStyle = col.bg; x.fillRect(0, 0, W, H); const T = (s, X_, Y_, px, q = col.fg, al = 'left', w = 400) => { x.font = `${w} ${px}px B612, sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = q; x.fillText(s, X_, Y_); }; if (K.screen(G, c, { x, W, H, T, col, t }, e.type) === false) return draw.call(this, e, t); tex.needsUpdate = true; }; }
