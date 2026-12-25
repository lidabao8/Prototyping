// The end of the game: the lost nuclear tug, the engine and guidance computer, the departure in three burns, and the ending.
import * as THREE from 'three';
import { isStore, nameHtml } from './cells.js';
import { SYS, MACH } from './machines.js';
import { BUILDS, ITEMS, DEPART as D, ORBIT, SITES, CELL, BODY, WORLDS } from './data.js';
import { V3, Kit, box, cyl, plate, ngon, torus } from './geo.js';
import { EQUIP } from './equip.js';
import * as E2 from './equip2.js';
import { World } from './world.js';
import { Hull, DIRS, faceN, faceX, faceY, pressurized } from './station.js';
import { prop, wreckNode } from './props.js';
import { Hands } from './hands.js';
import { UI, el, $, mmss } from './ui.js';
import { planOf, placeAt, speedAt, orbitOf, planeDir, moonDir } from './orbit.js';
const cl = THREE.MathUtils.clamp, sm = THREE.MathUtils.smoothstep, damp = THREE.MathUtils.damp, PI = Math.PI, R0 = Math.random, NEAR = 10;
export const tugModel = E2.tugBody;

let G, F, R; // the game, the saved state, and the running state
const fresh = () => ({ cut: [], crates: [], seen: 0, here: 0, dep: null });
// F.dep: { alt, tp, x, burn, now, ev, orbit, gone }. alt: perigee altitude in km. tp: game time of a perigee. x: burns done, with fractions.
const eqOf = t => G.st.eqs.find(e => e.type === t && e.hp > 0) || G.st.eqs.find(e => e.type === t);
const num = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const span = s => s < 5400 ? num(s / 60) + ' min' : s < 172800 ? num(s / 3600, 1) + ' h' : num(s / 86400, 1) + ' days';

// ------------------------------------------------------------------ the tug
const NODES = 13; // the cover, 4 fuel elements, 3 titanium, 3 avionics, 2 lithium
function coverMesh(m, R) { const k = new Kit(); if (R) { k.add('paint', cyl(R, R, .07, 48, .02), 0, 0, 0, 0xa8a296); k.add('metal', torus(R - .1, .022, 48, 7), 0, .04, 0, 0x8d949c, PI / 2); k.add('paint', cyl(R * .62, R * .66, .06, 40, .02), 0, .05, 0, 0x8a857b); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; k.add('metal', cyl(.03, .03, .05, 6), Math.cos(a) * (R - .1), .05, Math.sin(a) * (R - .1), 0xb9bec6); } } else { k.add('paint', box(1.24, .09, 1.24, .02), 0, 0, 0, 0xa8a296); k.add('paint', box(.9, .05, .9, .02), 0, .06, 0, 0x8a857b); for (const x of [-1, 1]) for (const z of [-1, 0, 1]) k.add('metal', cyl(.035, .035, .05, 8), x * .54, .06, z * .5, 0xb9bec6); }
  for (const x of [-.22, .22]) k.add('metal', cyl(.012, .012, .1, 6), x, .12, 0, 0xb9bec6); k.add('metal', cyl(.014, .014, .5, 8), 0, .17, 0, 0xe0a526, 0, 0, PI / 2); return k.mesh(m); }
World.make.tug = (W, s, node) => {
  const M = W.g.mats, { mesh, parts: q } = tugModel(M.wreckOut), c = q.reactor; s.g.add(mesh); s.rc = c.clone(); s.sz = q.shield ?? c.z + 2.9; s.sr = q.shieldR ?? 1.5; s.under = [];
  const H = s.hull = Object.create(Hull.prototype); H.off = V3(); s.hc = V3(); H.boxes = q.boxes; // only its boxes and collision tests are used
  // 0: the cover, 1 to 4: fuel, then titanium, avionics, lithium. The numbers are saved, so the order must not change.
  const fuel = q.nodes.slice(0, 4), n0 = fuel[0].n, m0 = fuel.reduce((a, n) => a.addScaledVector(n.p, .25), V3()).addScaledVector(n0, q.lid ?? .16);
  [{ kind: 'cover', p: m0, n: n0 }, ...q.nodes].forEach(({ kind: k, p, n }, i) => { if (F?.cut.includes(i)) return; const lid = !i, rod = k === 'fuelrod'; node(lid ? 'alloy' : k, p, n, lid ? 2 : 1, lid ? coverMesh(M.ext, q.lidR ?? .6)  : wreckNode(M.ext, k), lid ? .75 : rod ? .24 : .7); const o = s.nodes.at(-1); o.id = i; if (lid) o.label = 'Reactor cover'; if (rod && !F?.cut.includes(0)) { s.nodes.pop(); s.under.push(o); o.m.visible = false; } });
  q.crates.forEach((p, i) => { if (F?.crates.includes(i)) return; const m = prop('crate', M.ext); m.position.copy(p); m.rotation.set(.4 + i, .3, .2); s.g.add(m); s.crates.push({ m, p: m.position, ax: V3(.3, 1, i).normalize(), id: i }); });
};
export const rodsLeft = () => 4 - F.cut.filter(i => i > 0 && i < 5).length;
// Radiation at a point: 0 to 1. The disc behind the reactor stops it.
export function field(p) {
  const s = G.world.site; if (s?.type !== 'tug') return 0; const c = s.rc, o = s.g.position, x = p.x - o.x - c.x, y = p.y - o.y - c.y, z = p.z - o.z - c.z, d = Math.hypot(x, y, z), S = s.sz - c.z; if (d > 6.5) return 0;
  if (z > S && Math.hypot(x, y) * S / z < s.sr) return 0; return cl((6.5 - d) / 4.5, 0, 1);
}
function updTug(dt) {
  const W = G.world, s = W.site, tug = s?.type === 'tug';
  if (!tug) { if (F.here && !G.burn) F.here = 0; R.rad = 0; } else {
    F.here = s.leave ? 0 : 1; if (!F.seen) { F.seen = 1; G.goal('tug'); G.note('The nuclear tug', 'Its reactor is radioactive on the open side. Stay behind the round shield when you can.', 'warn'); }
    if (s.under.length && !s.nodes.some(n => n.id === 0)) { s.under.forEach(n => { n.m.visible = true; }); s.nodes.push(...s.under); s.under = []; G.note('The reactor is open', 'Cut the four fuel elements. Do not stay long.', 'info'); }
    if (s.nodes.length + s.under.length !== s.cn) { s.cn = s.nodes.length + s.under.length; const have = new Set([...s.nodes, ...s.under].map(n => n.id)); F.cut = Array.from({ length: NODES }, (_, i) => i).filter(i => !have.has(i)); }
    for (const c of s.crates) if (c.open && !F.crates.includes(c.id)) F.crates.push(c.id);
    const I = R.rad = field(G.pl.p); if (I > 0) { if (G.dose !== undefined) G.dose += I * D.dose * dt; if (R0() < dt * (1.2 + I * I * 34)) G.snd.play('geiger', .5 + R0() * .6); } else if (R0() < dt * .25 && G.pl.p.distanceTo(s.g.position) < 16) G.snd.play('geiger', .4);
  }
  const L = W.contacts; if (F.dep) { if (L.length) L.length = 0; return; }
  const want = G.done('survey') && (rodsLeft() > 0 || !F.seen) && !tug && G.burn?.site !== 'tug', i = L.findIndex(c => c.type === 'tug'); if (want && i < 0) L.push({ type: 'tug', r: .92, a: 2.3, kg: 40, up: 30 }); else if (!want && i >= 0) L.splice(i, 1);
}

// ------------------------------------------------------------------ the orbit during the departure
const plan = () => { const a = F.dep?.alt ?? Math.max(G.st.alt, D.alt); return R.plan && Math.abs(R.plan.alt - a) < .01 ? R.plan : R.plan = planOf(G.st.world, a); };
const need = () => { const B = BODY[G.st.world] || {}; return { kg: B.kg || D.kg, water: B.water || D.water, meals: B.meals || D.meals }; }; // what this world asks for. kg: for one burn
const inner = () => plan().Rof(F.dep ? F.dep.x : 0), own = () => plan().stage(F.dep ? F.dep.x : 0), who = () => own() || F.dep?.gone ? WORLDS[BODY[G.st.world].parent || G.st.world].the : G.st.W.the; // the body that the station goes around now: its radius, 0 or 1, its name
const final = () => R.o.open && own() === plan().stage(D.burns), again = d => !!d && !d.burn && (d.x > 2 + 1e-4 || plan().open > 0 && d.x > plan().open && d.x < 1 - 1e-6); // final: no way back. again: a part of a burn is left and there is no next perigee, so it starts by hand
const setOrbit = () => { R.o = plan().at(F.dep.x); R.pk = null; };
const place = t => { const c = R.pc; if (c && c.t === t && R.pk) return c; const q = placeAt(R.o, (t - F.dep.tp) * plan().k); R.pk = 1; return R.pc = { t, ...q }; };
const period = () => R.o.T / plan().k; // seconds of play
const drawn = r => { const p = plan(), h = r / inner() - 1; if (own()) return h; const hp = p.rp / p.R - 1; return h + (G.st.W.sky.alt - hp) * Math.exp(-(h - hp) * 4); }; // the low orbit is drawn a little higher than it is
const orb = { angle: t => plan().th + place(t).nu, alt: t => own() ? leg(t).alt : drawn(place(t).r), svg: dialSvg, dot: dialDot, text: (q, v) => F.dep.gone ? '<b>Escape</b>no more night' : q >= ORBIT - 3 && v ? '<b>10:00 +</b>of sunlight left' : '' };
// ------------------------------------------------------------------ from the ice moon to the giant
// The moon moves around the giant while the station waits. Burn 1 needs the moon at the longitude plan().lam. Each round of the station moves the moon by 68 degrees, so one round in five fits.
// The rest of the error, up to 34 degrees, goes into the drawn place of the moon, slowly, during the wait.
const wrap = a => a - 2 * PI * Math.round(a / (2 * PI)), moonAt = t => G.sky.sunL + PI + (t - G.st.W.eclipse) / G.st.W.month * 2 * PI, shiftAt = t => { const s = F.dep?.sh; return s ? s[1] + (s[3] - s[1]) * sm(t, s[0], s[2]) : 0; };
const near1 = (from, T) => { let b = from, be = 9; for (let i = 0; i < 24; i++) { const t = from + i * T, e = Math.abs(wrap(moonAt(t) + shiftAt(1e9) - plan().lam)); if (e < be - .02) { be = e; b = t; } if (e < .62 && t - G.time > e * 380) return t; } return b; };
function meet(from, T) { const t = near1(from, T), e = wrap(moonAt(t) + shiftAt(1e9) - plan().lam), s = shiftAt(G.time); if (Math.abs(e) > 1e-6) F.dep.sh = [G.time, s, Math.max(t - 20, G.time + 1), shiftAt(1e9) - e]; return t; }
export const chance = () => { const w = ((plan().th - (G.time / ORBIT * 2 * PI + G.st.W.sky.ph)) / (2 * PI) % 1 + 1) % 1 * ORBIT; return near1(G.time + (w < D.sec / 2 + NEAR + 20 ? w + ORBIT : w), ORBIT) - D.sec / 2; };
// The place of the station and of the moon at the time t, in km from the giant, among the stars. The way out starts as a hyperbola around the moon and becomes an ellipse around the giant. Between the two, one fades into the other.
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => a.map(x => x * k), len = a => Math.hypot(...a), unit = a => mul(a, 1 / (len(a) || 1)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function leg(t) {
  const c = R.lg; if (c && c.t === t && c.o === R.o) return c; const P = plan(), d = F.dep, g = G.st.world && BODY[G.st.world].parent && BODY[BODY[G.st.world].parent], Rm = P.R, q = { t, o: R.o }, M = mul(moonDir(moonAt(t) + shiftAt(t)), P.am), e = place(t);
  if (!own()) { const th = P.th + e.nu; q.up = planeDir(th); q.fwd = planeDir(th + PI / 2); q.sec = mul(M, -1 / Rm); q.out = false; q.alt = drawn(e.r); return R.lg = q; }
  const E = add(mul(P.p, e.r * Math.cos(e.nu)), P.q, e.r * Math.sin(e.nu)), go = add(mul(P.p, -Math.sin(e.nu)), P.q, Math.cos(e.nu)), s = (t - (d.tb ?? -1e9)) * P.k, f = d.x < 1 + 1e-6 && t < d.tp ? cl(s / P.fall, 0, 1) : 1; let X = E, hm = null;
  if (f < 1) { const o = R.hy ||= orbitOf(P.mu, P.rp, P.vc + P.dv), h = placeAt(o, s), th = P.th + h.nu; hm = planeDir(th + PI / 2); X = add(mul(add(M, planeDir(th), h.r), 1 - sm(f, .08, .60)), E, sm(f, .08, .60)); }
  const Y = add(X, M, -1), dm = len(Y); q.out = !hm || dm > 7 * Rm; /* later the station can pass the moon again, and the view stays with the giant */ const side = (up, v) => unit(add(v, up, -dot(v, up))); q.gu = unit(X); q.gf = side(q.gu, go); if (hm) { q.mu = unit(Y); q.mf = side(q.mu, hm); q.k = sm(f, .04, .42); } else q.k = 1;
  if (q.out) { q.up = q.gu; q.fwd = q.gf; q.sec = mul(M, 1 / g.R); q.alt = len(X) / g.R - 1; } else { q.up = q.mu; q.fwd = q.mf; q.sec = mul(M, -1 / Rm); q.alt = dm / Rm - 1 + (G.st.W.sky.alt - P.alt / Rm) * Math.exp(-(dm / Rm - 1 - P.alt / Rm) * 4); } const b = dot(X, G.sky.sunI.toArray()); q.lit = b > 0 || dot(X, X) - b * b > g.R * g.R; return R.lg = q;
}
const T4 = { a: new THREE.Matrix4(), q: new THREE.Quaternion(), r: new THREE.Quaternion(), m: new THREE.Matrix3(), v: V3(), x: V3(), y: V3(), z: V3() }, basis = (u, f, q) => { T4.y.set(...u); T4.z.set(...f).negate(); T4.x.crossVectors(T4.y, T4.z); return q.setFromRotationMatrix(T4.a.makeBasis(T4.x, T4.y, T4.z)); };
Object.assign(orb, {
  shift: t => shiftAt(t), left: () => own() === 1, out: t => plan().lam && !!leg(t).out, second: t => T4.v.set(...leg(t).sec), sunAt: t => plan().lam && own() ? leg(t).lit : undefined,
  frame(t, f) { if (!plan().lam) return false; const q = leg(t); f.up.set(...q.up); f.fwd.set(...q.fwd); return true; },
  att(t, P) { if (!plan().lam || !own()) return P; const q = leg(t); if (q.k >= 1) return P; basis(q.mu, q.mf, T4.q); basis(q.gu, q.gf, T4.r); return T4.m.setFromMatrix4(T4.a.makeRotationFromQuaternion(T4.q.slerp(T4.r, q.k))); }, // the station turns slowly from the moon to the giant
});
const frac = () => Math.min(Math.floor(F.dep.x + 1.0001), D.burns) - F.dep.x, burnNo = () => Math.min(Math.floor(F.dep.x + 1.0001), D.burns);
// Start time of the next burn. Each burn is centered on the perigee.
function start_() { const d = F.dep; if (d.now) return d.now; if (R.per == null) { const h = frac() * D.sec / 2; const T = d.x < 1e-6 ? ORBIT : period(); R.per = T < 1e9 ? d.tp + Math.max(0, Math.ceil((G.time + NEAR + .4 + h - d.tp) / T)) * T : d.tp; if (plan().lam && !own() && T < 1e9) R.per = meet(R.per, T); } return R.per - frac() * D.sec / 2; }
export const nextBurn = () => start_() - G.time;

// What the plan needs. Each row: { ok, n: name, v: value, h: what to do }.
export function meals() { const val = { meal: 1, ration: .5, potato: .25, lettuce: .25 }; let s = 0; for (const inv of [G.pl.inv, ...G.st.eqs.filter(isStore).map(e => e.st.inv || {})]) for (const k in val) s += (inv[k] || 0) * val[k]; return s; }
const sights = () => Array.isArray(G.sights) ? G.sights.length : +G.sights || 0, hatch = () => [...G.st.cells.values()].some(c => c.type === 'airlock' && ((c.st?.outer || 0) > 0 || c.st?.ph));
export function checks() {
  const S = G.st, N = need(), e = eqOf('engine'), kg = D.burns * N.kg, m = meals(), s = sights(), h = hatch(), f = F.dep;
  const eng = { ok: e?.hp > 0, n: 'Nuclear engine', v: !e ? 'Missing' : e.hp > 0 ? 'Mounted' : 'Damaged', h: !e ? 'Mount the nuclear engine on the back of the station.' : 'Repair the engine with the constructor.' }, hat = { ok: !h, n: 'Outer hatches', v: h ? 'Open' : 'Closed', h: 'Close the outer hatch of every airlock.' };
  if (f) { const q = frac() * N.kg, g = eqOf('guidance'); return [eng, { ok: S.prop >= q - .5, n: `Propellant, ${num(q)} kg`, v: num(S.prop) + ' kg', h: 'Load more propellant.' }, { ok: !!g?.run, n: 'Guidance computer', v: g?.hp <= 0 ? 'Damaged' : !g?.on ? 'Off' : g?.run ? 'Running' : 'No power', h: 'The guidance computer needs power.' }, hat]; }
  return [eng, { ok: S.prop >= kg - .5, n: `Propellant, ${kg} kg`, v: num(S.prop) + ' kg', h: S.propCap < kg ? `Your tanks hold ${S.propCap} kg. Build cryogenic tanks.` : 'Load propellant until you have ' + kg + ' kg.' }, { ok: S.alt >= D.alt - .05, n: `Altitude, ${D.alt} km`, v: num(S.alt) + ' km', h: `Raise the orbit to ${D.alt} km.` }, { ok: S.water >= N.water, n: `Water, ${N.water} L`, v: num(S.water, 1) + ' L', h: S.waterCap < N.water ? `Your tanks hold ${S.waterCap} L. Build a storage tank.` : `Melt ice until you have ${N.water} L.` },
    { ok: m >= N.meals, n: `Food, ${N.meals} meals`, v: num(m, m % 1 ? 1 : 0) + (m === 1 ? ' meal' : ' meals'), h: 'Cook hot meals. Two ration bars or four raw crops count as one.' }, { ok: s >= D.sights, n: `Star sightings, ${D.sights}`, v: s || 'None', h: 'Look through the telescope on the dark side and take star sightings.' }, { ok: !S.leaks.length, n: 'Hull punctures, none', v: S.leaks.length || 'None', h: 'Patch every puncture.' }, hat];
}
const missing = () => checks().filter(c => !c.ok);

export function depart() {
  const t = G.time, th = t / ORBIT * 2 * PI + G.st.W.sky.ph; F.dep = null; R.plan = null; let w = ((plan().th - th) / (2 * PI) % 1 + 1) % 1 * ORBIT; if (w < D.sec / 2 + NEAR + 20) w += ORBIT; // the burns are at plan().th, the orbit's lowest point from now on
  F.dep = { alt: Math.max(G.st.alt, D.alt), tp: t + w, x: 0, burn: 0, now: 0, ev: 0, orbit: Math.floor(t / ORBIT) + 1, gone: 0 }; R.plan = null; R.per = null; setOrbit(); G.sky.orb = orb; G.ui.orbit(); G.world.dropSite(); F.here = 0;
  G.snd.play('learn'); G.note('The departure has started', `The first burn is in ${mmss(nextBurn())}.`, 'good'); G.saveGame();
}
const cutoff = () => { R.thr = 0; F.dep.burn = 0; F.dep.now = 0; F.dep.ev = 0; R.per = null; if (R.pushed) { G.pl.push = null; R.pushed = 0; } G.snd.play('cutoff'); setOrbit(); G.ui.orbit(); };
export function stop(why) { const d = F.dep; if (!d?.burn) { if (R.cd) { R.cd = 0; d.now = 0; skipPass(); G.note('The count is stopped', why || '', 'info'); } return; } const open = final(); cutoff(); if (open) return; G.note('The engine stopped', why + (again(d) ? ' You can start it again at the guidance computer.' : ` The computer tries again at the next perigee, in ${mmss(nextBurn())}.`), 'bad'); G.snd.play('alarm'); G.saveGame(); }
const skipPass = () => { const T = F.dep.x < 1e-6 ? ORBIT : period(); if (R.per != null) R.per += T; };

function updDepart(dt, t) {
  const d = F.dep, S = G.st, P = G.pl, e = eqOf('engine'); if (!d || d.gone) return; if (!R.o) setOrbit();
  if (!d.burn) {
    const s = start_() - t; if (s < -1.5) { R.per = null; d.now = 0; R.cd = 0; return; } if (again(d) && !d.now) return; // it starts by hand
    if (s <= NEAR && !R.cd) { const m = missing(); if (m.length) { G.note('The engine did not start', m[0].h, 'bad'); G.snd.play('alarm'); d.now ? d.now = 0 : skipPass(); return; } R.cd = 1; R.cn = 99; G.snd.play('alarm'); G.note(`Burn ${burnNo()} starts in 10 seconds`, 'Hold on. Loose things move to the back of the station.', 'warn'); }
    if (R.cd) { const n = Math.ceil(s); if (n !== R.cn && n >= 0 && n < 10) { R.cn = n; G.snd.play('count', n ? 1 : 2); }
      if (s <= 0) { const m = missing(); R.cd = 0; if (m.length) { G.note('The engine did not start', m[0].h, 'bad'); G.snd.play('alarm'); d.now ? d.now = 0 : skipPass(); return; } d.burn = burnNo(); d.now = 0; d.ev = 0; R.bt = 0; R.x0 = d.x; G.snd.play('ignite'); loose(); G.saveGame(); } }
    return;
  }
  // the engine runs
  const g = eqOf('guidance'), why = !(e?.hp > 0) ? 'The engine is damaged.' : S.prop <= .01 ? 'The propellant is gone.' : !(g?.hp > 0) ? 'The guidance computer is damaged.' : !g.run ? 'The guidance computer lost its power.' : ''; if (why) return stop(why);
  R.bt += dt; const u = R.thr = sm(R.bt, 0, 2.4), a = D.push * u, dx = Math.min(u * dt / D.sec, d.burn - d.x); d.x += dx; S.prop = Math.max(0, S.prop - dx * need().kg); setOrbit();
  (P.push && !R.pushed ? P.push : P.push = R.push).set(0, 0, a); R.pushed = 1; S.heat = (S.heat || 0) + D.heat * u; for (const it of G.world.items) if (!it.net && !it.pull) { it.v.z += a * dt; it.b += a * dt; } G.fx.drift = (G.fx.drift || 0) + a * dt * 1.4;
  const p = (d.x - (d.burn - 1)); if (d.burn > 1 && d.ev < 1 && p > .3) { d.ev = 1; d.burn === 2 ? crack() : trip(); } if (d.burn > 2 && d.ev < 2 && p > .5) { d.ev = 2; crack(); }
  if (final() && !R.esc) { R.esc = 1; R.escT = 0; G.note('Escape speed', 'The station does not fall back any more.', 'good'); G.snd.play('goal'); } if (R.esc) R.escT += dt;
  if (d.x >= d.burn - 1e-6) { d.x = d.burn; const n = d.burn; if (n === 1 && plan().lam) { d.tb = d.tp; d.tp += plan().fall / plan().k; } cutoff(); const q = R.o; if (n < D.burns) { if (n === 1 && plan().lam) G.note('The station left the moon', `It falls past the rings to the giant. The next burn is at the perigee there, in ${mmss(nextBurn())}.`, 'good'); else G.note(`Burn ${n} is complete`, `The orbit now goes up to ${num(Math.round((q.ra - inner()) / 100) * 100)} km. You return to perigee in ${mmss(nextBurn())}.`, 'good'); G.snd.play('goal'); G.saveGame(); } }
}
// Vibration opens a seam, or trips a machine.
function crack() { const S = G.st, L = []; for (const c of S.cells.values()) if (c.type === 'module') for (let q = 0; q < 6; q++) if (!S.open(c, q) && !c.win?.[q]) for (let s = 0; s < 4; s++) if (!S.eqs.some(e => e.kind === 'rack' && e.cell === c && e.dir === q && e.slot === s)) L.push([c, q, s]); if (!L.length) return; const [c, q, s] = L[R0() * L.length | 0], l = S.puncture(c, q, (s & 1 ? .82 : -.82) + (R0() - .5) * .5, (s & 2 ? .82 : -.82) + (R0() - .5) * .5, .9); if (l) { G.fx.puff(l.pos, 26, l.n.clone().negate(), 3.4, 1.4); G.shake = Math.max(G.shake, .6); G.snd.play('hit', .7); G.snd.play('alarm'); G.note('A hull seam opened', 'The vibration did it. Find the jet of vapor and patch it.', 'bad'); } }
function trip() { const L = G.st.eqs.filter(e => e.kind === 'rack' && e.hp > 0 && e.on && BUILDS[e.type]?.load && e.type !== 'guidance'); if (!L.length) return crack(); const e = L[R0() * L.length | 0]; e.on = false; G.fx.sparks(e.pos.clone().addScaledVector(e.fwd, .5), 40, e.fwd); G.shake = Math.max(G.shake, .4); G.snd.play('clunk', .8); G.snd.play('warn'); G.note(`${BUILDS[e.type].n}: the breaker opened`, 'The vibration did it. Turn the machine on again.', 'bad'); }

// Small things that nobody tied down. They fall to the back wall during a burn.
function loose() { const S = G.st, c = S.cellAt(G.pl.p); if (!pressurized(c) || R.loose.length) return; for (const k of ['pouch', 'patch', 'ration', 'wire', 'patch', 'lettuce', 'pouch']) { const m = prop(k, G.mats.int, 0), o = S.center(c); m.scale.setScalar(.6); m.traverse(q => { q.castShadow = false; }); m.position.set(o.x + (R0() - .5) * 2.6, o.y + (R0() - .5) * 2.6, o.z - 1.3 + R0() * 1.6); m.rotation.set(R0() * 6, R0() * 6, 0); G.scene.add(m); R.loose.push({ m, v: V3((R0() - .5) * .05, (R0() - .5) * .05, 0), w: .3 + R0() * .8, t: 0, r: .1 }); } }
function updLoose(dt) { const a = D.push * (R.thr || 0); for (const o of [...R.loose]) { o.t += dt; o.v.z += a * dt; o.m.position.addScaledVector(o.v, dt); const h = G.st.push(o.m.position, o.r, o.v); if (h > .1) { o.v.multiplyScalar(.45); if (h > .35 && G.pl.p.distanceTo(o.m.position) < 6) G.snd.play('plop', .6); } o.m.rotation.x += dt * o.w * (a && h ? .1 : 1); if (o.t > D.sec + 22) { o.m.scale.multiplyScalar(1 - dt * 2); if (o.m.scale.x < .03) dropLoose(o); } } }
const dropLoose = o => { G.scene.remove(o.m); o.m.traverse(q => q.geometry?.dispose()); R.loose.splice(R.loose.indexOf(o), 1); };

// ------------------------------------------------------------------ waiting: time passes while the screen is black
export function wait(to) { const s = to - G.time; if (s < 5 || R.w) return; const S = G.st; if (S.leaks.length || G.world.shower) { G.note('You can not wait now', S.leaks.length ? 'The hull leaks.' : 'A debris shower is near.', 'bad'); G.snd.play('no'); return; } R.w = { to, from: G.time, t: 0, ate: 0 }; G.snd.play('tab'); }
const perWait = () => start_() - NEAR - 8, apoWait = () => { const T = period(), q = F.dep.tp + T / 2; return q + Math.max(0, Math.ceil((G.time + 20 - q) / T)) * T; };
function updWait(dt) {
  const w = R.w, S = G.st, P = G.pl, A = S.air; w.t += dt; G.black = Math.max(G.black || 0, Math.min(1.05, w.t * 2.4)); if (w.t < .5) return; let why = '';
  for (let i = 0; i < 170 && G.time < w.to && !why; i++) {
    const h = Math.min(w.to - G.time > 300 ? .6 : .3, w.to - G.time); if (i % 20 === 0) { G.sky.update(G.time); S.sunV.copy(G.sky.sun); } S.sunI = G.sky.visAt(G.time) ? 1 : 0; S.tick(h, .8); G.time += h; if (w.to - G.time < 1e-3) G.time = w.to;
    P.food -= h * 100 / 1380 * G.M.use; P.water -= h * 100 / 860 * G.M.use; if (P.food < 55) { const k = eat(); if (k) { P.food = Math.min(100, P.food + ITEMS[k].food); P.water = cl(P.water + ITEMS[k].water, 0, 100); w.ate++; } else if (P.food < 8) why = 'There is no food left.'; } if (P.water < 55 && S.water > .5) { S.water -= .4; P.water += 34; } P.food = Math.max(P.food, 3); P.water = Math.max(P.water, 3);
    if (A.o2 < 16) why = 'The oxygen is low.'; else if (A.co2 > 1.9) why = 'The carbon dioxide is high.'; else if (S.T < 9 || S.T > 35) why = S.T < 9 ? 'The cabin is cold.' : 'The cabin is hot.'; else if (P.water < 8 && S.water < .5) why = 'The water tank is empty.';
  }
  G.black = 1.05; R.hot = R.rx = 0; if (G.time < w.to && !why) return; const s = G.time - w.from, W = G.world; R.w = null; P.hp = Math.min(100, P.hp + s * .2); P.v.set(0, 0, 0); W.leakT -= s / 2; W.showerT = Math.max(W.showerT - s, 65); W.nextSite -= s; for (const y of SYS) y.sleep?.(G, s); G.ui.dirty = 1; const n = Math.round(s / 60);
  G.note(why ? 'An alarm woke you' : `${n < 1 ? 'Less than a minute' : n === 1 ? 'One minute' : n + ' minutes'} passed`, why || (w.ate ? `You ate ${w.ate} ${w.ate === 1 ? 'time' : 'times'}.` : ''), why ? 'bad' : 'info'); if (why) G.snd.play('alarm'); G.saveGame();
}
function eat() { for (const inv of [...G.st.eqs.filter(isStore).map(e => e.st.inv || {}), G.pl.inv]) for (const k of ['meal', 'ration', 'lettuce', 'potato']) if (inv[k] > 0) { inv[k]--; return k; } return ''; }

// ------------------------------------------------------------------ machines
MACH.bigtank = { size: [1.42, 1.42, 7.6], use: (g, e, r) => ({ s: e.hp <= 0 ? r.s : `${num(g.st.prop)} of ${g.st.propCap} kg propellant` }) };
MACH.engine = {
  size: [1.5, 1.5, 12.4],
  place: (st, c, d) => { if (d !== 4) return 'Mount it on the back, so that it pushes the station forward'; if (st.eqs.some(e => e.type === 'engine')) return 'One engine is enough'; for (const q of st.cells.values()) if (q.z > c.z && Math.abs(q.x - c.x) < 2 && Math.abs(q.y - c.y) < 2) return 'The exhaust would hit the station'; return ''; },
  anim: (st, e, dt, t) => { const p = e.p, k = e.id === R?.eid ? R.rx : 0, h = e.id === R?.eid ? R.hot : 0; p.drums?.forEach((o, i) => { o.rotation.z = PI * (1 - k * (.92 + .03 * Math.sin(t * 2 + i))); }); if (p.pump) p.pump.rotation.y += dt * (R?.eid === e.id ? R.pump : 0); if (p.gimbal) { p.gimbal.rotation.x = k * .012 * Math.sin(t * .9); p.gimbal.rotation.y = k * .012 * Math.sin(t * .73 + 1); } if (p.bell?.emissiveMap) p.bell.emissiveIntensity = 1.7 * h ** 1.7; else if (p.bell) { const c = p.bell.emissive || p.bell.color; if (!p.lit) { p.lit = 1; glowBell(p.bell, e); } c.setRGB(2.6 * h ** 1.6, .72 * h ** 2.8, .13 * h ** 5); } },
  use: (g, e, r) => { if (e.hp <= 0) return { s: r.s }; const m = missing(), d = F.dep; return { s: d?.gone ? 'Shut down. Its work is done.' : d?.burn ? `Running. ${num(g.st.prop)} kg propellant.` : R.hot > .12 ? 'Hot. It cools slowly.' : d ? `Ready. It starts by itself in ${mmss(nextBurn())}.` : !eqOf('guidance') ? 'Shut down. Build a guidance computer to start it.' : m.length ? `Shut down. ${m[0].h}` : 'Shut down. The guidance computer can start it.' }; },
};
MACH.guidance = {
  want: () => true,
  anim: (st, e, dt, t) => { const p = e.p, th = G?.sky.th || 0; if (p.g1) { p.g1.rotation.z = Math.sin(t * .11) * .25; p.g2.rotation.x = th; p.g3.rotation.y = th * .064 + t * .02; } },
  use: (g, e, r) => { const d = F.dep, m = missing(), open = () => e.run || d ? g.ui.open('guidance', e) : (g.snd.play('no'), g.note('The computer has no power', '', 'info')); return { s: d?.gone ? `The station left ${who()}` : d?.burn ? `Burn ${d.burn} of ${D.burns} is running` : d ? `Burn ${burnNo()} in ${mmss(nextBurn())}. ${r.s}` : m.length ? `${checks().length - m.length} of ${checks().length} items are ready. ${r.s}` : `Everything is ready. ${r.s}`, e: d ? 'Open the flight plan' : 'Open the departure plan', go: open, f: d?.burn ? 'Stop the engine' : R.cd ? 'Stop the count' : null, go2: () => stop('You stopped it.') }; },
  screen: (st, e, q) => { if (!R) return; const { T, W, H, bar, col } = q, d = F.dep; if (!d) { const c = checks(), n = c.filter(k => k.ok).length; T('Departure', 16, 30, 28, col.fg, 'left', 700); T(`${n} of ${c.length}`, W - 16, 30, 26, n === c.length ? col.ok : col.am, 'right', 700); const h = (H - 76) / c.length; c.forEach((k, i) => { T(k.n.replace(/,.*/, ''), 40, 66 + i * h, 20, col.dim); T(k.v + '', W - 16, 66 + i * h, 20, k.ok ? col.fg : col.am, 'right', 700); q.x.fillStyle = k.ok ? col.ok : '#24414f'; q.x.fillRect(16, 60 + i * h, 12, 12); }); return; }
    const o = R.o, p = place(G.time); if (d.gone) { q.big(num(speedAt(o, p.r), 2), 'km/s, and no way back', col.ok); return; } T(d.burn ? `Burn ${d.burn}` : `Burn ${burnNo()} in`, 16, 34, 28, col.fg, 'left', 700); T(d.burn ? num(S_(d) * 1000) + ' m/s' : mmss(nextBurn()), W - 16, 34, 34, col.am, 'right', 700); const f = d.burn ? d.x - d.burn + 1 : 0; bar(16, 62, W - 32, 10, f, col.am); T(num(speedAt(o, p.r), 2) + ' km/s', W / 2, H * .47, 58, col.bl, 'center', 700); T('speed', W / 2, H * .62, 22, col.dim, 'center'); T(num(p.r - inner()) + ' km', 16, H - 30, 26, col.fg, 'left', 700); T(num(st.prop) + ' kg', W - 16, H - 30, 26, col.fg, 'right', 700); },
};
{ const use = Hands.prototype.eqUse; Hands.prototype.eqUse = function (e) { return e.type === 'nav' && F?.dep ? { s: 'The guidance computer flies the station now' } : use.call(this, e); }; } // no other flights during the departure
const S_ = d => (d.x - (d.burn - 1)) * plan().dv; // speed gained in this burn, km/s

// The metal glows most near the throat, and more inside than outside. The rim stays dark.
function glowBell(m, e) {
  if (!m.isMeshStandardMaterial) return; m.emissiveIntensity = 1; const was = m.onBeforeCompile, L = e.p.bellL ?? 2.8, c = e.pos.clone().addScaledVector(e.fwd, e.p.exit ?? 7); // the engine always points to +Z
  m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.uniforms.uBell = { value: { x: c.x, y: c.y, z: c.z, w: L } }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBw;').replace('#include <project_vertex>', '#include <project_vertex>\nvBw=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBw; uniform vec4 uBell;').replace('#include <emissivemap_fragment>', '{ float q=clamp((uBell.z-vBw.z)/uBell.w,0.,1.); vec3 wn=inverseTransformDirection(normal,viewMatrix); float in_=step(dot(wn.xy,vBw.xy-uBell.xy),0.); totalEmissiveRadiance*=pow(q,mix(2.2,1.1,in_))*mix(.62,1.15,in_)*(1.-.35*smoothstep(.86,1.,q)*(1.-in_)); }'); }; m.customProgramCacheKey = () => 'bell'; m.needsUpdate = true;
}
// ------------------------------------------------------------------ the exhaust
// Hydrogen in vacuum: no shock diamonds and almost no light. It spreads fast, and only the dense part near the nozzle glows.
const plumeMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uInv: { value: new THREE.Matrix4() }, uR: { value: 1.08 } },
  vertexShader: 'varying vec3 vL; void main(){ vL=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: /* glsl */`precision highp float; varying vec3 vL; uniform float uK,uT,uR; uniform mat4 uInv;
    float h(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
    float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
    void main(){ vec3 o=(uInv*vec4(cameraPosition,1.)).xyz, d=vL-o; float t1=length(d); d/=t1; float t0=0.;
      // enter the bounding cone: radius .62 z + 1.5
      float m=.62, za=1.5/m; float A=dot(d.xy,d.xy)-m*m*d.z*d.z, B=dot(o.xy,d.xy)-m*m*(o.z+za)*d.z, C=dot(o.xy,o.xy)-m*m*(o.z+za)*(o.z+za);
      if(C>0.||o.z<0.){ float q=B*B-A*C; if(q>0.){ float s=sqrt(q), a=(-B-s)/A, b=(-B+s)/A; float lo=min(a,b), hi=max(a,b); t0=lo>0.&&lo<t1-1e-3?lo:hi>0.&&hi<t1-1e-3?hi:0.; } if(o.z<0.&&d.z>0.) t0=max(t0,-o.z/d.z); }
      float st=(t1-t0)/40., j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 s=vec3(0.);
      for(int i=0;i<40;i++){ vec3 p=o+d*(t0+st*(float(i)+j)); if(p.z<0.) continue; float r=length(p.xy);
        float w=uR*.92+p.z*.30, core=exp(-r*r/(w*w)*1.9)*pow(uR/(uR+p.z*.22),2.6), wd=uR+p.z*.62, halo=exp(-r*r/(wd*wd)*2.6)*pow(uR/(uR+p.z*.36),2.)*.20;
        float a=atan(p.y,p.x), f=.80+.40*n3(vec3(cos(a)*3.2,sin(a)*3.2,p.z*.35-uT*26.)); float end=smoothstep(46.,14.,p.z);
        float near=exp(-p.z*.8); s+=(vec3(.34,.40,1.)*core*f+vec3(.70,.34,.86)*core*core*1.1+vec3(.24,.22,.78)*halo*f+vec3(1.,.55,.38)*near*core*.7)*end; }
      gl_FragColor=vec4(s*st*uK*.46,1.); }` });
function plume(e, t) {
  let p = R.pl; if (!p) { const L = 46, g = new THREE.CylinderGeometry(1.5 + L * .62, 1.5, L, 40, 1).rotateX(PI / 2).translate(0, 0, L / 2); p = R.pl = new THREE.Mesh(g, plumeMat()); p.frustumCulled = false; p.renderOrder = 946; p.matrixAutoUpdate = false; const thr = new THREE.Mesh(cyl(.24, .24, .02, 24).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: 0, toneMapped: false })); R.throat = thr; p.add(thr); }
  if (p.eid !== e.id) { p.eid = e.id; const q = (e.p.exitR ?? (e.p.gimbal ? 1.5 : 1.08)) / 1.08; R.throat.position.z = ((e.p.throat ?? 4.45) - (e.p.exit ?? 7)) / q; G.st.eg.add(p); p.matrix.copy(e.g.matrix).multiply(new THREE.Matrix4().makeTranslation(0, 0, e.p.exit ?? 7)).scale(V3(q, q, q)); p.matrixWorldNeedsUpdate = true; p.updateMatrixWorld(true); p.material.uniforms.uInv.value.copy(p.matrixWorld).invert(); }
  const u = p.material.uniforms, k = R.vis; p.visible = k > .002 || R.hot > .02; u.uK.value = k * (1 + .05 * Math.sin(t * 31) + .04 * Math.sin(t * 47 + 1)); u.uT.value = t; R.throat.material.color.setRGB(26 * R.hot ** 3, 11 * R.hot ** 4, 3.6 * R.hot ** 6);
}
function engineFx(dt, t) {
  const e = eqOf('engine'), P = G.pl; R.eid = e?.id; const run = F.dep?.burn ? R.thr || 0 : 0, up = F.dep?.burn || R.cd; R.rx = damp(R.rx, up ? 1 : 0, up ? .45 : .8, dt); R.hot = up ? damp(R.hot, F.dep.burn ? 1 : .32, F.dep.burn ? .34 : .28, dt) : damp(R.hot, 0, .085, dt); R.pump = damp(R.pump || 0, up ? 40 : 0, .7, dt); R.vis = damp(R.vis, run, run ? 1.6 : 2.6, dt); if (!e) { if (R.pl) R.pl.visible = false; return; }
  if (R.vis > .002 || R.hot > .005 || R.pl?.visible) plume(e, t);
  if (run > .3 && R0() < dt * 9) { const q = R0() * 6.28, r = R0() * .7, o = e.pos.clone().addScaledVector(e.fwd, e.p.exit ?? 7); o.x += Math.cos(q) * r; o.y += Math.sin(q) * r; G.fx.add(o, V3(Math.cos(q) * r * 14, Math.sin(q) * r * 14, 52 + R0() * 30), [7, 2.6, .7], 0, .009, .9, .02); } // hot grains of the fuel elements
  const S = G.snd; if (S.ctx) { R.s1 ||= [S.loop(64, 'lowpass', 0, 'world', 1.2), S.loop(150, 'bandpass', 0, 'world', .8), S.loop(46, 'lowpass', 0, 'ui', 2)]; const inside = G.cine ? .12 : G.st.ambient(P.p) > .5 ? 1 : .5; S.set(R.s1[0], run * 1.5 * inside, 58 + run * 26 + Math.sin(t * 1.3) * 4); S.set(R.s1[1], run * .34 * inside, 130 + 40 * run); S.set(R.s1[2], (run * .5 + (R.cd ? .10 : 0)) * (G.cine ? .5 : 1)); }
  if (run && !G.cine && G.playing && G.set.shake) { const C = G.cam, n = (a, b) => Math.sin(t * a + b) * .6 + Math.sin(t * a * 1.37 + b * 2.3) * .4, k = run * G.set.shake * (G.set.calm ? 0 : 1); C.position.x += n(31, 1) * .0042 * k; C.position.y += n(27, 2) * .0055 * k; C.rotation.z += n(17, 3) * .0019 * k; C.rotation.x += n(23, 4) * .0016 * k - .012 * k; C.rotation.y += n(19, 5) * .0011 * k; }
}

// ------------------------------------------------------------------ drawing: the dial and the panel in play
// The direction to the Sun in the drawings, where the perigee is on the left and y points down. k: 1 around the giant of the ice moon.
const sunDir = (k = own()) => { const P = plan(), s = G.sky.sunI.toArray(), e = P.lam && k ? [P.p, P.q] : [planeDir(P.th), planeDir(P.th + PI / 2)], n = Math.atan2(dot(e[1], s), dot(e[0], s)); return [-Math.cos(n), -Math.sin(n)]; }, sunTurn = k => { const [x, y] = sunDir(k); return (Math.atan2(y, x) * 180 / PI).toFixed(0); };
const dialK = () => { const o = R.o, rr = inner(); if (F.dep.gone || o.open) return { s: 4.2, x: -17, y: 12, p: 5 }; const a = o.a / rr, s = 30 / a; return { s, x: -a * o.e * s, y: 0, p: Math.min(21, s) }; };
function dialSvg() { const o = R.o, rr = inner(), k = dialK(), dk = `<circle cx="${k.x.toFixed(1)}" cy="${k.y}" r="${k.p.toFixed(1)}" fill="#d9dedc"/><path d="M${k.x.toFixed(1)} ${(k.y - k.p).toFixed(1)}a${k.p.toFixed(1)} ${k.p.toFixed(1)} 0 0 0 0 ${(2 * k.p).toFixed(1)}Z" fill="#1c2529" transform="rotate(${sunTurn()} ${k.x.toFixed(1)} ${k.y})"/>`; if (o.open) { let d = ''; for (let i = 0; i <= 24; i++) { const nu = i / 24 * 2.46, r = o.rp * (1 + o.e) / (1 + o.e * Math.cos(nu)) / rr * k.s * 1.25; d += `${i ? 'L' : 'M'}${(k.x - Math.cos(nu) * r).toFixed(1)} ${(k.y - Math.sin(nu) * r).toFixed(1)}`; } return `<clipPath id="dc"><rect x="-36" y="-36" width="72" height="72"/></clipPath>${dk}<path clip-path="url(#dc)" d="${d}" fill="none" stroke="#fff" stroke-width="2.4"/>`; }
  const a = o.a / rr * k.s, b = a * Math.sqrt(1 - o.e ** 2); return `${dk}<ellipse rx="${a.toFixed(1)}" ry="${b.toFixed(1)}" fill="none" stroke="#fff" stroke-width="2.4"/>`; }
function dialDot(t) { const p = place(t), k = dialK(), r = Math.min(p.r / inner() * k.s * (R.o.open ? 1.25 : 1), 46); return [cl(k.x - Math.cos(p.nu) * r, -34, 34), cl(k.y - Math.sin(p.nu) * r, -34, 34)]; }
function hud(dt) {
  let h = R.hud; if (!h?.isConnected) { h = $('#dep') || el('div'); h.id = 'dep'; if (!h.parentNode) G.ui.hud.append(h); R.hud = h; R.hk = ''; } const d = F.dep, on = !!d && !d.gone; if ((R.ht = (R.ht || 0) + dt) < .1) return; R.ht = 0; if (!on) { if (R.hk !== 'no') { R.hk = 'no'; h.innerHTML = ''; } return; }
  const n = d.burn || burnNo(), big = d.burn || R.cd, k = (big ? 'b' : 'c') + n; const X = 270; if (R.hk !== k) { R.hk = k; let q = ''; const W = X - 20; for (let i = 0; i <= 20; i++) q += `<path d="M${10 + i * W / 20} 13v${i % 5 ? 5 : 10}" stroke="#fff" stroke-width="1.6"/>`; h.innerHTML = big ? `<div class="r"><b></b><span></span></div><svg width="${X}" height="26"><path d="M10 13H${X - 10}" stroke="#fff" stroke-width="1.6"/>${q}<polygon points="-6,0 6,0 0,11" fill="#fff"/></svg><div class="r"><span></span><span></span></div>` : `<div class="r"><b></b><span></span></div><div class="r"><span></span><span></span></div>`; }
  const q = h.querySelectorAll('.r>*'), set = (i, s) => { if (q[i].textContent !== s) q[i].textContent = s; }, p = place(G.time), v = speedAt(R.o, p.r); if (big) { const f = d.burn ? d.x - n + 1 : n - frac() < d.x + 1e-6 ? d.x - n + 1 : 0; set(0, `Burn ${n} of ${D.burns}`); set(1, d.burn ? `${Math.ceil((n - d.x) * D.sec)} s left` : `Engine start in ${Math.max(0, Math.ceil(nextBurn()))} s`); set(2, `+${num(f * plan().dv * 1000)} of ${num(plan().dv * 1000)} m/s`); set(3, `${num(G.st.prop)} kg propellant`); $('polygon', h).style.transform = `translateX(${(10 + cl(f, 0, 1) * (X - 20)).toFixed(1)}px)`; }
  else { set(0, again(d) ? `Burn ${n} is not complete` : `Burn ${n} in ${mmss(nextBurn())}`); set(1, ''); set(2, `${num(p.r - inner())} km high`); set(3, `${num(v, 2)} km/s`); }
}

// ------------------------------------------------------------------ the departure plan, in the book
// All curves come from the real orbit numbers. The planet is at the focus and the perigee is on the left.
export function plot(W = 476, H = 330) {
  if (plan().lam) return plot2(W, H - 28); const P = plan(), d = F.dep, s = (W - 78) / ((P.legs[2].ra + P.rp) / P.R), fx = 58 + P.rp / P.R * s, cy = H / 2, f = n => n.toFixed(1), pr = s, cur = d ? d.x : 0; let o = '';
  const path = (q, c) => { if (q.open) { let t = ''; for (let i = 0; i <= 60; i++) { const nu = i / 60 * Math.min(2.5, Math.acos(-1 / q.e) - .02), r = q.rp * (1 + q.e) / (1 + q.e * Math.cos(nu)) / P.R * s; t += `${i ? 'L' : 'M'}${f(fx - Math.cos(nu) * r)} ${f(cy - Math.sin(nu) * r)}`; if (cy - Math.sin(nu) * r < -20) break; } return `<path class="${c}" d="${t}"/>`; } const a = q.a / P.R * s; return `<ellipse class="${c}" cx="${f(fx + a * q.e)}" cy="${cy}" rx="${f(a)}" ry="${f(a * Math.sqrt(1 - q.e * q.e))}"/>`; };
  if (G.st.world === 'giant') { const R1 = [[1.24, 1.99], [2.05, 2.36]]; for (const [a, b] of R1) { o += `<path class="ring" d="M${f(fx + a * s)} ${cy}H${f(fx + b * s)}"/>`; if (fx - a * s > 0) o += `<path class="ring" d="M${f(fx - a * s)} ${cy}H${f(Math.max(fx - b * s, 0))}"/>`; } o += `<text x="${f(fx + 1.62 * s)}" y="${cy + 18}" text-anchor="middle">Rings</text>`; }
  o += `<circle class="air" cx="${f(fx)}" cy="${cy}" r="${f(pr * (1 + 250 / P.R) + .8)}"/><circle class="day" cx="${f(fx)}" cy="${cy}" r="${f(pr)}"/><path class="dark" d="M${f(fx)} ${f(cy - pr)}a${f(pr)} ${f(pr)} 0 0 0 0 ${f(2 * pr)}Z" transform="rotate(${sunTurn()} ${f(fx)} ${cy})"/>`;
  P.legs.forEach((q, i) => { o += path(q, i <= cur + 1e-6 ? (i === Math.floor(cur + 1e-6) && !d?.burn && Math.abs(cur - i) < 1e-3 ? 'now' : 'old') : 'next'); }); if (d && Math.abs(cur - Math.round(cur)) > 1e-3) o += path(R.o, 'now');
  const lab = (n, x, y) => `<rect class="tag" x="${f(x - 8)}" y="${f(y - 9)}" width="16" height="18"/><text class="n" x="${f(x)}" y="${f(y + 5)}" text-anchor="middle">${n}</text>`; for (const i of [1, 2]) { const q = P.legs[i], a = q.a / P.R * s, b = a * Math.sqrt(1 - q.e * q.e), t = i === 1 ? .5 : 1.0; o += lab(i, fx + a * q.e + a * Math.cos(t), cy + b * Math.sin(t)); } { const q = P.legs[3]; let nu = .9, r, y; for (; nu < 2.45; nu += .01) { r = q.rp * (1 + q.e) / (1 + q.e * Math.cos(nu)) / P.R * s; y = cy - Math.sin(nu) * r; if (y < 26) break; } o += lab(3, fx - Math.cos(nu) * r, y); }
  const px = fx - P.rp / P.R * s; o += `<path class="mark" d="M${f(px - 4)} ${cy}H${f(px - 20)}V${cy + 62}"/><text x="2" y="${cy + 77}">Perigee,</text><text x="2" y="${cy + 91}">all burns</text>${ray(W, H, 0)}`;
  const t = G.time, q = d ? place(t) : { nu: t / ORBIT * 2 * PI + G.st.W.sky.ph - PI, r: P.rp }, x = fx - Math.cos(q.nu) * q.r / P.R * s, y = cy - Math.sin(q.nu) * q.r / P.R * s; if (y > 6 && x < W - 6) o += `<circle class="me" cx="${f(x)}" cy="${f(y)}" r="5.5"/>`;
  return `<svg class="plot" viewBox="0 0 ${W} ${H}">${o}</svg>`;
}
const ray = (W, H, k) => `<path class="mark" transform="translate(${W - 26} ${H - 22}) rotate(${sunTurn(k)})" d="M16 0H-16m6 -4l-6 4l6 4"/><text x="${W - 50}" y="${H - 17}" text-anchor="end">Sunlight</text>`; // an arrow along the sunlight
// The way out of the ice moon: the moon and its orbit, the fall, and two burns at the giant.
function plot2(W, H) {
  const P = plan(), d = F.dep, Rg = P.G.R, s = (W - 92) / ((P.legs[2].ra + P.gp) / Rg), fx = 52 + P.gp / Rg * s, cy = H * .54, f = n => n.toFixed(1), cur = d ? d.x : 0, am = P.am / Rg * s; let o = '';
  const at = (q, nu) => { const r = q.rp * (1 + q.e) / (1 + q.e * Math.cos(nu)) / Rg * s; return [fx - Math.cos(nu) * r, cy - Math.sin(nu) * r]; }, path = (q, c, a, b) => { let t = ''; for (let i = 0; i <= 70; i++) { const [x, y] = at(q, a + (b - a) * i / 70); t += `${i ? 'L' : 'M'}${f(x)} ${f(y)}`; if (y < -20) break; } return `<path class="${c}" d="${t}"/>`; };
  for (const [a, b] of [[1.24, 1.99], [2.05, 2.36]]) o += `<path class="ring" d="M${f(fx + a * s)} ${cy}H${f(fx + b * s)}M${f(fx - a * s)} ${cy}H${f(Math.max(fx - b * s, 0))}"/>`;
  o += `<circle class="moonway" cx="${f(fx)}" cy="${f(cy)}" r="${f(am)}"/><circle class="air" cx="${f(fx)}" cy="${f(cy)}" r="${f(s + 1)}"/><circle class="day" cx="${f(fx)}" cy="${f(cy)}" r="${f(s)}"/><path class="dark" d="M${f(fx)} ${f(cy - s)}a${f(s)} ${f(s)} 0 0 0 0 ${f(2 * s)}Z" transform="rotate(${sunTurn(1)} ${f(fx)} ${f(cy)})"/>`;
  const c = i => cur >= i - 1e-6 && (i === 3 || cur < i + 1 - 1e-6) ? 'now' : cur > i ? 'old' : 'next'; o += path(P.legs[1], c(1), -PI, 0); { const q = P.legs[2], a = q.a / Rg * s; o += `<ellipse class="${c(2)}" cx="${f(fx + a * q.e)}" cy="${f(cy)}" rx="${f(a)}" ry="${f(a * Math.sqrt(1 - q.e * q.e))}"/>`; } o += path(P.legs[3], c(3), 0, Math.acos(-1 / P.legs[3].e) - .03);
  const mx = fx + am, lab = (n, x, y) => `<rect class="tag" x="${f(x - 8)}" y="${f(y - 9)}" width="16" height="18"/><text class="n" x="${f(x)}" y="${f(y + 5)}" text-anchor="middle">${n}</text>`; o += `<circle class="moon" cx="${f(mx)}" cy="${f(cy)}" r="5"/><circle class="${cur < 1 ? 'now' : 'old'} ring0" cx="${f(mx)}" cy="${f(cy)}" r="10"/><text x="${f(mx + 15)}" y="${f(cy - 10)}">Moon, burn 1</text>`;
  { const [x, y] = at(P.legs[1], -1.7); o += lab(1, x, y); const q = P.legs[2], a = q.a / Rg * s, b = a * Math.sqrt(1 - q.e * q.e); o += lab(2, fx + a * q.e + a * Math.cos(1.05), cy - b * Math.sin(1.05)); let nu = .9; while (nu < 2.4 && at(P.legs[3], nu)[1] > 26) nu += .01; const e = at(P.legs[3], nu); o += lab(3, ...e); }
  const px = fx - P.gp / Rg * s; o += `<path class="mark" d="M${f(px - 4)} ${f(cy)}H${f(px - 14)}V${f(cy + 78)}"/><text x="2" y="${f(cy + 93)}">Perigee,</text><text x="2" y="${f(cy + 107)}">burns 2 and 3</text>${ray(W, H, 1)}`;
  if (d) { const t = G.time, q = place(t); let x, y; if (!own()) { x = mx - Math.cos(q.nu) * 10; y = cy - Math.sin(q.nu) * 10; } else [x, y] = [fx - Math.cos(q.nu) * q.r / Rg * s, cy - Math.sin(q.nu) * q.r / Rg * s]; if (y > 6 && x < W - 6) o += `<circle class="me" cx="${f(x)}" cy="${f(y)}" r="5.5"/>`; }
  return `<svg class="plot" viewBox="0 0 ${W} ${H}">${o}</svg>`;
}
const why2 = P => { const a = P.legs[1], slow = a.v * a.rp / a.ra, far = (slow * P.dv + P.dv ** 2 / 2) / (a.v * P.dv + P.dv ** 2 / 2); return `<p class="why">Burn 1 leaves the moon against its motion, so the station falls to the giant. It is ${(a.v / slow).toFixed(1)} times as fast there. A burn at the distance of the moon adds only ${Math.round(far * 100)}% as much energy. A first burn along the motion of the moon also works, but then the next perigee comes after ${span(P.other.T)}, not ${span(P.fall)}.</p>`; };
function table2() {
  const P = plan(), n = F.dep ? Math.floor(F.dep.x + 1e-6) : -1, L = P.legs, g = P.G.R, row = (i, a, b, c, e) => `<tr class="${i === n ? 'cur' : ''}"><td>${i ? 'After burn ' + i : F.dep ? 'At the start' : 'Now'}</td><td>${a}</td><td>${b}</td><td>${c}</td><td>${e}</td></tr>`, dv = '+' + num(P.dv * 1000) + ' m/s';
  return `<table class="ot"><tr><th></th><th>Speed at perigee</th><th>Push</th><th>Highest point</th><th>Period</th></tr>${row(0, num(L[0].v, 2) + ' km/s, moon', '', num(P.alt) + ' km', span(L[0].T))}${row(1, num(L[1].v, 2) + ' km/s, giant', dv, num(Math.round(L[1].ra - g)) + ' km', 'Falls for ' + span(P.fall))}${row(2, num(L[2].v, 2) + ' km/s', dv, num(Math.round(L[2].ra - g)) + ' km', span(L[2].T))}${row(3, num(L[3].v, 2) + ' km/s', dv, 'None', 'Never returns')}</table>`; }
export function table() {
  if (plan().lam) return table2(); const P = plan(), n = F.dep ? Math.floor(F.dep.x + 1e-6) : -1; return `<table class="ot"><tr><th></th><th>Speed at perigee</th><th>Push</th><th>Highest point</th><th>Period</th></tr>${P.legs.map((q, i) => `<tr class="${i === n ? 'cur' : ''}"><td>${i ? 'After burn ' + i : F.dep ? 'At the start' : 'Now'}</td><td>${num(q.v, 2)} km/s</td><td>${i ? '+' + num(P.dv * 1000) + ' m/s' : ''}</td><td>${q.open ? 'None' : num(Math.round(q.ra - P.R)) + ' km'}</td><td>${q.open ? 'Never returns' : span(q.T)}</td></tr>`).join('')}</table>`; }
const row = c => `<div class="ck ${c.ok ? 'ok' : ''}"><svg viewBox="0 0 21 21"><rect x="1" y="1" width="18" height="18"/><path d="M4 10l5 6L20-2"/></svg><span>${c.n}</span><b class="${c.ok ? '' : 'no'}">${c.v}</b></div>`;
UI.prototype.p_guidance = function () {
  const d = F.dep, w = el('div', 'fin'), L = el('div'), Q = el('div'), b = el('div', 'rowb'), but = (c, t, f, dis) => { const q = el('button', c, t); q.disabled = !!dis; q.onclick = f; b.append(q); return q; }; const P = plan();
  if (!d) {
    const c = checks(), m = c.filter(k => !k.ok); L.innerHTML = `<h4>Before the station can leave</h4><div class="cks">${c.map(row).join('')}</div>`;
    if (R.ask) { L.append(el('p', 'say one', `The station will not come back to ${WORLDS[G.st.world].the}. No more debris drifts past. Start now?`)); but('act', 'Start the departure', () => { R.ask = 0; this.close(); depart(); }, m.length); but('alt', 'Not yet', () => { R.ask = 0; G.snd.play('ui'); this.draw(); }); }
    else { L.append(el('p', 'say one', m.length ? `<b>Next step</b>${m[0].h}` : `<b>Everything is ready</b>${P.lam ? `Burn 1 must push against the motion of the moon. The next chance is in ${mmss(chance() - G.time)}.` : 'The first burn comes at the next perigee.'} The computer starts the engine by itself.`)); but('act', 'Start the departure', () => { R.ask = 1; G.snd.play('ui'); this.draw(); }, m.length); }
  } else if (d.gone) { const p = place(G.time); L.innerHTML = `<h4>The station left ${who()}</h4><table><tr><td>Distance</td><td>${num(Math.round((p.r - inner()) / 1000) * 1000)} km</td></tr><tr><td>Speed</td><td>${num(speedAt(R.o, p.r), 2)} km/s</td></tr><tr><td>Speed that stays when it is far away</td><td>${num(R.o.out, 2)} km/s</td></tr><tr><td>Left on orbit</td><td>${d.orbit}</td></tr></table>`; }
  else {
    const n = d.burn || burnNo(), redo = again(d), c = checks(), m = c.filter(k => !k.ok), p = place(G.time);
    L.innerHTML = `<h4>${d.burn ? `Burn ${n} is running` : redo ? `Burn ${n} is not complete` : R.cd ? `Burn ${n} starts in ${Math.max(0, Math.ceil(nextBurn()))} seconds` : `Burn ${n} of ${D.burns} starts in ${mmss(nextBurn())}`}</h4><div class="cks">${c.map(row).join('')}</div><table class="st"><tr><td>Altitude above ${who()}</td><td>${num(p.r - inner())} km</td></tr><tr><td>Speed</td><td>${num(speedAt(R.o, p.r), 2)} km/s</td></tr></table>`;
    L.append(el('p', 'say one', m.length ? `<b>Next step</b>${m[0].h}` : d.burn ? 'The engine stops by itself when the speed is right.' : redo ? 'The engine can start again at once.' : n > 1 ? 'You can wait here. You eat and drink from the lockers while time passes.' : 'The computer starts the engine by itself.'));
    if (d.burn || R.cd) but('alt', d.burn ? 'Stop the engine' : 'Stop the count', () => { stop('You stopped it.'); this.draw(); }); else if (redo) but('act', 'Start the engine again', () => { d.now = G.time + NEAR; this.close(); }, m.length || d.now); else { but('act', 'Wait for perigee', () => { this.close(); wait(perWait()); }, nextBurn() < NEAR + 14); if (n > (P.lam ? 2 : 1)) but('alt', 'Wait for the highest point', () => { this.close(); wait(apoWait()); }, apoWait() > perWait()); }
  }
  L.append(b); const a = P.legs[1], va = a.v * a.rp / a.ra, far = (va * P.dv + P.dv ** 2 / 2) / (a.v * P.dv + P.dv ** 2 / 2); Q.innerHTML = plot() + table() + (P.lam ? why2(P) : `<p class="why">Each burn is at perigee, where the station is fastest. There the engine adds the most energy. The same burn at the highest point of orbit 1 adds only ${Math.round(far * 100)}% as much.</p>`);
  w.append(L, Q); this.box(d ? 'Flight plan' : 'Departure plan', w, {});
}; UI.live.add('guidance');

// ------------------------------------------------------------------ the ending
// Camera path. u: seconds from the engine cutoff. Positions are in units of the size of the station, from its center.
const PATH = [ // u, position, look, field of view, up, exposure
  [-14, [1.50, .06, 1.62], [0, .03, .78], 44, [0, 1, 0], 1.7], [-7, [1.85, .26, .95], [0, .0, .55], 45, [0, 1, 0], 1.7], [0, [1.85, .62, .55], [0, -.06, .22], 46, [0, 1, 0], 1.7], [5, [1.25, 1.10, 1.15], [.08, -.08, 0], 47, [0, 1, 0], 1.7], [10, [.62, 1.42, 1.42], [.16, -.12, -.10], 48, [0, 1, 0], 1.3],
  [15, [.52, 1.85, 1.10], [.24, -.14, -.12], 48, [0, 1, -.25], 1.25], [21, [.70, 2.25, .66], [.36, -.08, -.08], 48, [0, .7, -.7], 1.3], [28, [.86, 2.52, .38], [.44, 0, -.06], 47, [0, .25, -1], 1.35], [37, [.98, 2.74, .24], [.38, 0, -.05], 46, [0, .1, -1], 1.45], [47, [1.06, 2.94, .18], [-.06, 0, -.04], 46, [0, .05, -1], 1.5], [57, [1.12, 3.06, .15], [-.26, 0, -.04], 46, [0, .04, -1], 1.5], [90, [1.16, 3.16, .14], [-.28, 0, -.04], 46, [0, .04, -1], 1.5]];
// Time from the perigee, as a logarithm. It runs faster and faster, so that days of flight take half a minute.
const WARP = [[0, 24], [2, 28], [5, 66], [9, 115], [15, 205], [24, 400], [32, 950], [40, 2600], [48, 6600], [55, 9000]].map(q => [q[0], Math.log(q[1])]);
const samp = (i, u, K = PATH) => { const n = K.length; let k = 0; while (k < n - 2 && u > K[k + 1][0]) k++; const a = K[k], b = K[k + 1], h = b[0] - a[0], s = cl((u - a[0]) / h, 0, 1), g = (q, j) => Array.isArray(q[i]) ? q[i][j] : q[i], tan = (q, j) => q <= 0 || q >= n - 1 ? 0 : (g(K[q + 1], j) - g(K[q - 1], j)) / (K[q + 1][0] - K[q - 1][0]), H = j => { const m0 = tan(k, j) * h, m1 = tan(k + 1, j) * h, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * g(a, j) + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * g(b, j) + (s3 - s2) * m1; }; return Array.isArray(a[i]) ? [H(0), H(1), H(2)] : H(0); };
function size() { const lo = V3(1e9, 1e9, 1e9), hi = lo.clone().negate(), q = V3(); for (const c of G.st.cells.values()) { G.st.center(c, q); lo.min(q.clone().subScalar(2.2)); hi.max(q.clone().addScalar(2.2)); } for (const e of G.st.eqs) if (e.kind === 'ext') { q.copy(e.pos).addScaledVector(e.fwd, (BUILDS[e.type].reach || 1) * CELL * .8); lo.min(q); hi.max(q); } const c = lo.clone().add(hi).multiplyScalar(.5); return { c, r: Math.max(11, hi.sub(lo).length() / 2 * 1.06) }; }
const KEEP = ['hp', 'food', 'water', 'warm', 'o2', 'jet'];
function beginCine() { const S = G.st, P = G.pl; G.ui.close(false); G.ui.panel = 'cine'; R.cine = { s: 0, cut: (D.burns - F.dep.x) * D.sec, ...size(), keep: { p: KEEP.map(k => P[k]), air: { ...S.air }, T: S.T, water: S.water, bat: S.bat }, warp: 0, pos: V3(), look: V3(), up: V3(), n: 0 }; G.snd.music = 0; G.snd.ending(); }
function updCine(dt) {
  const c = R.cine, S = G.st, P = G.pl, d = F.dep; c.s += dt; const u = c.s - c.cut; if (!c.card && G.ui.panel !== 'cine') { c.s = Math.max(c.s, c.cut + 50); d.x = D.burns; if (d.burn) cutoff(); setOrbit(); c.skip = 1; }
  P.hp = Math.max(P.hp, c.keep.p[0]); KEEP.forEach((k, i) => { if (i) P[k] = c.keep.p[i]; }); Object.assign(S.air, c.keep.air); S.T = c.keep.T; S.water = c.keep.water; S.bat = Math.max(S.bat, c.keep.bat); P.vis = 0; P.pain = 0; P.v.multiplyScalar(.9); G.lampOn = false;
  if (u > 0) { const now = Math.max(G.time - d.tp, 1); if (c.skip) d.tp = G.time - 9000; else if (u < 55) { c.off ??= Math.log(now) - WARP[0][1]; const w = Math.exp(samp(1, u, WARP) + c.off * (1 - sm(u, 0, 8))); if (w > now) d.tp = G.time - w; } R.pk = null; }
  const a = samp(1, u), l = samp(2, u), up = samp(4, u); c.pos.set(...a).multiplyScalar(c.r).add(c.c); c.look.set(...l).multiplyScalar(c.r).add(c.c); c.up.set(...up).normalize(); c.fov = samp(3, u); const cm = G.cine ||= {}; cm.pos = c.pos; cm.look = c.look; cm.up = c.up; cm.fov = c.fov; G.exp = samp(5, u); if (d.burn) { const n = Math.sin(c.s * 23) * .0016 + Math.sin(c.s * 31) * .001; c.pos.y += n * c.r; }
  if (u > 47 && !c.card) { c.card = 1; finish(); }
  if (c.card && G.ui.panel !== 'end') keepFlying();
}
function finish() {
  const d = F.dep; d.gone = 1; d.x = D.burns; const T = BODY[G.st.world] || BODY.earth, low = 2 * PI * Math.sqrt((T.R + 420) ** 3 / T.mu), w = R.won = { orbit: d.orbit, days: +(G.time / ORBIT * low / 86400).toFixed(1), world: G.st.world, at: Date.now() }; try { localStorage.setItem('perigee-won', JSON.stringify(w)); } catch { }
  G.goal('depart'); G.stats.left = d.orbit; G.saveGame(); G.ui.panel = null; G.ui.open('end');
}
export function keepFlying() { R.cine = null; G.cine = null; if (G.ui.panel === 'end') G.ui.close(); G.lampOn = null; G.applySet(); G.black = 1; G.exp = .8; G.snd.endStop(); G.ui.gk = null; G.ui.dirty = 1; G.note('The station flies on', 'The Sun does not set here. Your machines, your garden, and your air still need you.', 'info'); G.saveGame(); }
UI.prototype.p_end = function () {
  const s = G.stats, w = R.won || {}, d = F.dep, S = G.st, g = G.doneG, rows = [['Left on orbit', num(d.orbit)], ['Time in orbit', num(w.days ?? 0, 1) + ' days'], ['Final speed, far from the planet', num(R.o.out, 1) + ' km/s'], ['Modules', num(S.n)], ['Parts built', num(s.built || 0)], ['Items collected', num(s.items || 0)]]; if (g.catch) rows.push(['Debris caught by hand', num(g.catch)]); if (s.grown) rows.push(['Crops harvested', num(s.grown)]); const sh = s.showers || 0; if (sh) rows.push(['Debris showers survived', num(sh)]); if (s.storms) rows.push(['Solar storms survived', num(s.storms)]);
  const t = el('div', 'log', `<table>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><p class="cr">Earth pictures: NASA Blue Marble. Typeface: B612 by Airbus, ENAC, and Intactile Design. 3D drawing: three.js.</p>`), b = el('div', 'rowb'), k = el('button', 'act', 'Keep flying'), n = el('button', 'alt', 'New station'); k.onclick = keepFlying; n.onclick = () => { keepFlying(); G.saveGame(); G.ui.close(false); G.unlock(); G.playing = false; G.ui.title(); $('.title .menu')?.querySelectorAll('button').forEach(q => { if (q.textContent === 'New station') q.click(); }); };
  b.append(k, n); this.p.className = 'pan left end'; const p = el('p', 'lead', `${S.name ? nameHtml(S.name) : 'The station'} is free. It will not return to ${S.world === 'ice' ? 'the moon or the giant' : S.W.the}.`); this.box('Escape', [p, t, b], { slim: 1, close: keepFlying });
};
UI.prototype.leftMark = function (m) { let w; try { w = JSON.parse(localStorage.getItem('perigee-won')); } catch { } if (w?.orbit) m.append(el('p', 'won', `You left on orbit ${w.orbit}`)); };

// ------------------------------------------------------------------ the system
const FIN = {
  id: 'finale',
  reset(g, sv) {
    G = g; g.fin = FIN; if (g.ui) g.ui.ic.site_tug ||= g.ui.ic.engine; if (R) { R.loose.forEach(o => g.scene.remove(o.m)); R.pl?.removeFromParent(); if (R.hud) R.hud.innerHTML = ''; } const old = R; F = { ...fresh(), ...JSON.parse(JSON.stringify(sv || {})) }; R = { rx: 0, hot: 0, vis: 0, thr: 0, rad: 0, loose: [], push: V3(), o: null, plan: null, per: null, s1: old?.s1, hud: old?.hud, hk: '' }; g.sky.orb = null; g.sky.alt = g.st.W.sky.alt; g.world.quiet = false; g.fx && (g.fx.drift = 0, g.fx.far.visible = true, g.fx.far.count = g.fx.F);
    const d = F.dep; if (d) { d.burn = 0; d.now = 0; setOrbit(); if (final() || d.x >= D.burns) { d.x = D.burns; setOrbit(); if (!d.gone) { d.gone = 1; d.tp = g.time - 9000; } } g.sky.orb = orb; g.world.quiet = d.x >= 1; } g.ui?.orbit();
    if (F.here && !d) { const s = g.world.makeSite('tug', true); s.g.position.z = -1; s.g.position.y = 0; s.v = 0; s.hold = true; s.hull.off.copy(s.g.position); }
  },
  save: () => F,
  get state() { return F; }, get run() { return R; }, depart, stop, wait, checks, nextBurn, field, plan, keepFlying, perWait, apoWait, place: t => place(t), set(x) { F.dep.x = x; R.per = null; setOrbit(); G.ui.orbit(); }, // set: for tests
  update(g, dt, t) {
    updTug(dt); g.underway = F.dep && (F.dep.burn || !F.dep.gone && nextBurn() < 45) ? 1 : 0; if (R.w) updWait(dt); else if (!R.cine || F.dep.burn) updDepart(dt, t); const d = F.dep; if (R.loose.length) updLoose(dt);
    if (d && !d.gone && R.escT > 2.1 && !R.cine) { R.fade = (R.fade || 0) + dt; g.black = Math.max(g.black || 0, Math.min(1.04, R.fade * 2)); if (R.fade > .6) beginCine(); } if (R.cine) updCine(dt);
  },
  frame(g, dt, t) {
    if (!R) return; const d = F.dep; if (d) { if (!R.o) setOrbit(); const p = place(g.time); g.st.alt = p.r - inner(); g.world.quiet = d.x >= .999; const f = g.fx.far, k = g.world.quiet ? 0 : 1 - sm(d.x, .55, .98); f.count = Math.round(g.fx.F * k); f.visible = k > 0; if (g.world.quiet && !d.burn) g.fx.drift = 0; }
    engineFx(dt, t); if (R.vis > .01) g.sky.earthLit = Math.max(g.sky.earthLit, .15 * R.vis); if (g.playing) hud(dt); if (R.cine) { g.black = damp(g.black || 0, 0, 1.5, dt); g.sky.earthLit = Math.max(g.sky.earthLit, .36 - .20 * sm(R.cine.s - R.cine.cut, 14, 22)); } // starlight and ring light
  },
  warn() {
    const o = []; if (R.rad > 0) o.push([R.rad > .55 ? 'bad' : 'warn', 'Radiation']); const d = F.dep; if (d && !d.gone && !R.cine) { const s = nextBurn(); if (R.cd) o.push(['bad', `Engine start in ${mmss(Math.max(0, s))}`]); else if (d.burn && G.st.ambient(G.pl.p) < .5) o.push(['warn', 'You are outside. Hold on']); else if (!d.burn && (s < 150 || again(d))) { const m = missing(); if (m.length) o.push(['bad', m[0].n.replace(/,.*/, '') + ': not ready']); } } return o;
  },
  lights() { const e = R.hot > .03 && eqOf('engine'); if (!e) return []; const h = R.hot, z = e.pos.z + (e.p.exit ?? 7); return [[e.pos.x + 1.6, e.pos.y + 1.3, z - 1.2, [1, .36, .12], 26 * h * h], [e.pos.x, e.pos.y, z + 2.2, [.5, .5, 1], 20 * R.vis]]; },
  noSleep() { const d = F.dep; return d && !d.gone && (d.burn || nextBurn() < 150) ? 'The engine starts soon. Use the guidance computer to wait.' : ''; },
};
SYS.push(FIN);
