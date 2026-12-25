// Slow wear. Machines that move air, water, or metal lose condition while they run. A worn machine uses more power, but it never breaks.
// The player services it by hand at a small drawer or joint on its front. A cargo router changes filters from the lockers, a garden arm cleans its racks, and a repair drone wipes the solar wings.
// e.st.w: 0 is new, 1 is worn out. e.duty: how much more power it uses. e.st.dust: dirt on a solar wing (events.js).
import { isCrop } from './cells.js';
import * as THREE from 'three';
import { SYS } from './machines.js';
import { V3 } from './geo.js';
import { Hands } from './hands.js';
import { say, any, name, low, take, more } from './events.js';
import { servicePart } from './models/events.js';
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, sm = THREE.MathUtils.smoothstep, R = () => Math.random();
// t: seconds of running until it is worn out. at: place on the rack. more power at the end: duty.
export const WEAR = {
  duty: .5, ask: .55, lamp: .85, auto: .7, dust: .35 / 3600, rinse: .3,
  scrubber: { kind: 'filter', t: 3300, at: [-.13, .672, .372] }, water: { kind: 'filter', t: 1800, at: [.02, -.69, .372] }, recycler: { kind: 'filter', t: 4200, at: [0, -.69, .372] }, hydro: { kind: 'filter', t: 3600, at: [0, -.712, .512] },
  o2gen: { kind: 'union', t: 2700, at: [-.1, -.69, .372] }, sabatier: { kind: 'union', t: 3600, at: [.1, -.69, .372] }, furnace: { kind: 'slag', t: 1100, at: [-.12, -.69, .332] },
};
const WORDS = { filter: ['Filter', 'full', 'Change the filter'], slag: ['Slag tray', 'full', 'Empty the slag'], union: ['Pipe joint', 'loose', 'Tighten the joint'] };
let G = null, tick = 0, fixT = 0;
const place = e => V3(...WEAR[e.type].at).add(V3(0, 0, .04)).applyMatrix4(e.g.matrix), worn = e => WEAR[e.type]?.kind ? e.st.w || 0 : 0;
const label = (g, e) => { const K = WEAR[e.type].kind; return K === 'filter' ? g.pl.inv.foil > 0 ? 'Hold to change the filter (1 foil)' : 'Hold to shake out the filter' : K === 'slag' ? 'Hold to empty the slag' : 'Hold to tighten the joint'; };
const title = e => `${WORDS[WEAR[e.type].kind][0]}: ${low(e.type)}`;
function serve(g, e) {
  const K = WEAR[e.type].kind, s = e.st; if (K === 'filter') { if (g.pl.inv.foil > 0) { g.pl.inv.foil--; s.w = 0; } else s.w = Math.min(s.w, WEAR.rinse); } else { if (K === 'slag') g.gain({ scrap: 1 + (s.w > .7 ? 1 : 0) }); s.w = 0; }
  g.stats.served = (g.stats.served || 0) + 1; say('latchin', 'clunk', 1.4); g.hands.kick.z += .012; if (s.w) g.note('The filter is cleaner', 'A foil blanket makes a new one.', 'info'); }
SYS.push({
  id: 'wear',
  reset(g) { G = g; },
  update(g, dt) {
    const S = g.st, on = t => S.eqs.find(e => e.type === t && e.run && e.hp > 0); for (const e of S.eqs) { const W = WEAR[e.type]; if (W?.kind) { if (e.run) e.st.w = Math.min(1, (e.st.w || 0) + dt / W.t * g.M.use); e.duty = 1 + WEAR.duty * sm(e.st.w || 0, .35, 1); } else if (e.type === 'solar' && e.dep > .6 && !g.world.quiet) e.st.dust = Math.min(1, (e.st.dust || 0) + dt * WEAR.dust); }
    if ((tick -= dt) > 0) return; tick = 2; const r = on('router'), f = on('fixer');
    if (r) for (const e of S.eqs) if (WEAR[e.type]?.kind === 'filter' && worn(e) > WEAR.auto && take('foil', 1)) { e.st.w = 0; if (g.pl.p.distanceTo(e.pos) < 7) g.snd.play('duct'); break; }
    for (const e of S.eqs) if (isCrop(e) && worn(e) > .5 && S.eqs.some(a => a.type === 'arm' && a.run && a.cell === e.cell)) e.st.w = 0;
    if (f && !g.world.shower && g.ev?.cur?.k !== 'stream') { const e = S.eqs.filter(q => q.type === 'solar' && q.st.dust > .25).sort((a, b) => b.st.dust - a.st.dust)[0]; fixT = e ? fixT + 2 : 0; if (fixT > 24) { fixT = 0; e.st.dust = 0; } } },
  frame(g, dt, t) {
    if (!g.st) return; const C = g.cam.position, H = g.hands; for (const e of g.st.eqs) {
      const W = WEAR[e.type]; if (!W?.kind) continue; const d = e.pos.distanceTo(C), w = e.st.w || 0; let o = e.sv; if (d > 7) { if (o) o.visible = false; continue; } if (!o) { o = e.sv = servicePart(g.mats.int, W.kind); o.position.set(...W.at); e.g.add(o); } o.visible = true; const u = o.userData;
      const k = g.playing && d < 4 && H.prompt?.t === title(e) && g.k.KeyE ? H.pt || 0 : 0; u.needle.rotation.z = 2.3 - w * 4.7 + (w > .8 ? Math.sin(t * 23) * .04 : 0);
      if (u.drawer) { const z = k ? Math.sin(Math.min(1, k * 1.02) * Math.PI) ** .7 : 0; u.z = damp(u.z || 0, z, 14, dt); u.drawer.position.z = .03 + u.z * .27; const q = k > .5 ? 0 : w; u.q = k || u.z < .02 ? q : u.q ?? q; const c = u.fill.material.color; if (W.kind === 'filter') c.setRGB(1 - .72 * u.q, 1 - .78 * u.q, 1 - .86 * u.q); else { c.setRGB(.5, .46, .44); u.fill.scale.setScalar(Math.max(.02, .35 + .65 * u.q)); u.fill.visible = u.q > .04; } if (k > .3 && k < .62 && dt > 0 && R() < dt * 40) g.fx.add(place(e).addScaledVector(e.fwd, .2).add(any(.12)), any(.16).addScaledVector(e.fwd, .15), [.10, .09, .08], .12, .02, 1.6, 0, .3); }
      if (u.nut) { u.a = damp(u.a ?? w * 1.2, k ? k * 5 : w * 1.2, 12, dt); const v = e.run ? sm(w, .45, 1) : 0; u.nut.rotation.x = u.a + Math.sin(t * 61) * .10 * v; u.nut.position.x = Math.sin(t * 47) * .004 * v; if (v > .3 && dt > 0 && R() < dt * 3 * v) g.fx.add(place(e), any(.05).addScaledVector(e.fwd, .06), [.10, .13, .15], .12, .008, 2.4); }
      if (e.run && w > .7 && g.playing && d < 5 && (e.rt = (e.rt || R() * 3) - dt) < 0) { e.rt = 2.5 + R() * 4; say(W.kind === 'union' ? 'rattle' : 'wheeze', null, .5 + w * .5); } } },
  near(g) { const L = [], P = g.pl.p; if (g.pl.helmet && g.st.ambient(P) < .1) return L; for (const e of g.st.eqs) { const W = WEAR[e.type]; if (!W?.kind || e.hp <= 0 || e.pos.distanceToSquared(P) > 9) continue; const w = e.st.w || 0, q = WORDS[W.kind]; L.push({ p: place(e), r: .13, max: 2.5, t: title(e), s: w < .2 ? 'It is in good condition.' : `${Math.round(w * 100)}% ${q[1]}. ${e.duty > 1.02 ? `The machine uses ${Math.round((e.duty - 1) * 100)}% more power.` : ''}`, e: w > .2 ? label(g, e) : null, hold: 1.6, top: 1, tick: W.kind === 'union' ? 'ratchet' : 'slide', go: () => serve(g, e) }); } const x = L.find(q => q.e && q.t === g.hands.prompt?.t); if (x && g.k.KeyE && g.hands.pt > 0 && g.time > (near.t || 0)) { near.t = g.time + (x.tick === 'ratchet' ? .2 : .8); say(x.tick, x.tick === 'ratchet' ? 'ui' : 'tab'); } return L; },
  warn(g) { let n = 0; for (const e of g.st.eqs) if (worn(e) > WEAR.lamp) n++; return n ? [['warn', n > 1 ? `${n} machines need service` : '1 machine needs service']] : []; },
  sleep(g, s) { for (const e of g.st.eqs) if (e.run && WEAR[e.type]?.kind) e.st.w = Math.min(1, (e.st.w || 0) + s / WEAR[e.type].t); },
});
const near = {};
more.push(g => { const L = g.st.eqs.filter(e => worn(e) > WEAR.ask).sort((a, b) => worn(b) - worn(a)); return L.length ? [{ h: 'Service', p: 'Worn machines use more power. Each one has a small drawer or a pipe joint on its front. A cargo router changes filters by itself when there is foil in a locker.', rows: L.map(e => [name(e.type), `${WORDS[WEAR[e.type].kind][2]}, ${Math.round(worn(e) * 100)}% worn`, worn(e) > WEAR.lamp]) }] : []; });
{ const use = Hands.prototype.eqUse; Hands.prototype.eqUse = function (e) { const r = use.call(this, e); if (r && e.hp > 0 && worn(e) > WEAR.ask && r.s && e.on) r.s = r.s.replace(/\.$/, '') + '. It needs service'; return r; }; }
