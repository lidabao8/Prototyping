// Rooms: the special modules, comfort, paint, things for the walls, and the name of the station.
import * as THREE from 'three';
import { BUILDS, CELL, CROPS, ITEMS, KWH, ORBIT } from './data.js';
import { V3 } from './geo.js';
import { MACH, SYS } from './machines.js';
import { Station, DIRS, faceN, faceX, faceY, pressurized, key, hash } from './station.js';
import { OUTSIDE } from './structure.js';
import { ROOM, room, refuse, freeFace, glassFace, curveU, axis, WORK, BED, HOLD, cleanName as clean } from './cells.js';
import { growBed, cargoBoxes, FRAME, DECOR, PRINTS, BULBS } from './models/decor.js';
import { Kit, box } from './geo.js';
import { UI, el, scale, mmss } from './ui.js';
import * as PL from './places.js';
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, sm = THREE.MathUtils.smoothstep, R = Math.random;
let G = null;

// ------------------------------------------------------------------ rooms
// Some rooms come with equipment: beds in a greenhouse, a bunk in the crew quarters, and the cargo frame of a storage bay.
Station.prototype.fit = function (c) {
  const F = ROOM[c.type]?.fit; if (!F) return; if (c.type === 'storage') { this.place('hold', c, c.out, 0, 0, true); return; }
  const sides = [c.out, 5, 4, 0, 1].filter((d, i, a) => d !== 2 && d !== 3 && a.indexOf(d) === i && !this.open(c, d)); for (const [t, s] of F) { const d = sides.find(d => !this.canRack(c, d, s, t)); if (d !== undefined) this.place(t, c, d, s, 0, true); } };
Station.prototype.haste = e => e.type === 'furnace' && e.cell.type === 'workshop' ? WORK.speed : 1;
// Inside a storage bay every net opens the store.
Station.prototype.wallEq = function (h, p) { const c = h?.b?.cell; return c?.type === 'storage' && !h.b.door && this.cellAt(p) === c && !this.open(c, h.b.dir) ? this.eqs.find(e => e.type === 'hold' && e.cell === c) : null; };

MACH.bed = {
  init(e) { e.st = { p: { seed: null, t: 0 } }; },
  want: (S, e) => !!e.st.p.seed && e.st.p.t < 1 && S.water > .01,
  load: (S, e) => lit(S, e) ? 0 : BED.load,
  run(S, e, dt, m) { const p = e.st.p, k = (e.lit ? BED.sun : BED.lamp) * cl(1 - Math.abs(S.T - 21) / 16, .1, 1), n = S.n; p.t = Math.min(1, p.t + dt / CROPS[p.seed].t * S.mod.crop * k); S.water -= .03 * m; S.air.o2 += .07 * m / n; S.air.co2 = Math.max(0, S.air.co2 - .06 * m / n); },
  anim(S, e, dt) { const p = e.p, s = e.st.p, t = e.gt = damp(e.gt ?? s.t, s.seed ? s.t : 0, 3, dt), k = s.seed || ''; if (k !== e.gk || Math.abs(t - (e.gd ?? -1)) > .004) { e.gk = k; e.gd = t; growBed(p, k, t); } const L = e.run && !e.lit && !S.dark ? 1 : 0; e.lv = damp(e.lv || 0, L, 5, dt); p.lm.color.setScalar(.06 + e.lv * 2.2); },
};
const lit = (S, e) => e.lit = S.sunI > .3 && glassFace(S, e.cell, e.dir);
MACH.hold = {
  init(e) { e.st = { inv: {} }; },
  anim(S, e) { // boxes behind the nets, one for each 1/49 of the store
    let n = 0; for (const k in e.st.inv) n += e.st.inv[k]; const v = (S.ver || 0) * 1e6 + n; if (e.bv === v) return; e.bv = v; const g = e.bx ||= cargoBoxes(S.mats.int, 49).map(m => (e.g.add(m), m)), P = places(S, e), q = n ? Math.max(1, Math.ceil(P.length * Math.pow(n / HOLD, .72))) : 0, c = [0, 0];
    for (let i = 0; i < Math.min(q, P.length); i++) { const k = (i * 7 + 3) % 5 < 2 ? 1 : 0, m = g[k], j = c[k]++; m.setMatrixAt(j, P[i]); m.instanceColor.setXYZ(j, BOXC[k][(i * 5 + 1) % BOXC[k].length], -1, 0); } g.forEach((m, k) => { m.count = c[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); },
};
const BOXC = [[0xe9e6de, 0x59616b, 0xc9672c, 0xd8d3c4, 0x35608f], [0xc9b892, 0x8a9a86, 0xd9cfb4, 0x6f7f8f]];
function places(S, e) { // where the boxes go, in the frame of the cargo frame
  const c = e.cell, L = [], a = axis(c), inv = new THREE.Matrix4().copy(e.g.matrix).invert(), o = S.center(c), M = (d, X, Y, x, y, w, t) => { const N = faceN[d], p = o.clone().addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(N, w), z = N.clone().negate().multiplyScalar(Math.cos(t)).addScaledVector(Y, -Math.sin(t)), y2 = z.clone().cross(X); return new THREE.Matrix4().makeBasis(X, y2, z).setPosition(p).premultiply(inv); };
  for (let i = 0; i < 9; i++) { const x = (i * 4 % 9) % 3 - 1, y = ((i * 4 % 9) / 3 | 0) - 1; L.push(new THREE.Matrix4().makeRotationZ((i % 3 - 1) * .03).setPosition(FRAME[0] + x * .82, FRAME[1] + y * .82, .24)); }
  const J = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) J.push([(i - 2) * .73, s]); for (let k = 0; k < 10; k++) for (let d = 0; d < 6; d++) { if (d >> 1 === a || S.open(c, d)) continue; const [x, s] = J[(k * 3 + d) % 10], t = s * .37, u = curveU(d, a), X = u ? faceX(d) : faceY(d), Y = u ? faceY(d) : faceX(d).negate(); L.push(M(d, X, Y, x, Math.sin(t) * 1.69, Math.cos(t) * 1.69, t)); } return L; }


// ------------------------------------------------------------------ comfort
// Seven parts add up to 100. The crew heals faster, sleeps better, and eats less in a comfortable station.
const NOISE = { furnace: 5, sabatier: 2.5, propel: 3, scrubber: 2, recycler: 2, o2gen: 1.5, heater: 1.5, water: 1.5, galley: 1, router: 1, arm: .5, suppress: .2, bed: .2, hydro: .3, research: .3, nav: .3, guidance: .4 };
const NAMES = ['Bare', 'Plain', 'Livable', 'Comfortable', 'Home'];
const num = (v, d = 0) => v.toFixed(d);
export const loud = (S, c) => { let n = 0; for (const e of S.eqs) if (e.run && e.kind === 'rack') { const k = NOISE[e.type] || 0; if (!k) continue; if (e.cell === c) n += k; else for (let d = 0; d < 6; d++) if (S.nb(c, d) === e.cell && S.open(c, d)) n += k * .35 * room(e.cell).noise; } return 42 + 14 * Math.log10(1 + n * room(c).noise); };
const effect = k => ({ k, heal: .6 + k, food: 1.08 - .2 * k, sleep: 29 + 40 * k });
export function comfort(S) {
  const P = [], add = (id, n, v, max, now, more) => P.push({ id, n, v: cl(v, 0, max), max, now, more }), cells = [...S.cells.values()].filter(pressurized), rack = S.eqs.filter(e => e.kind === 'rack').length, D = S.deco || [];
  const vol = Math.max(0, 55 * S.n - .8 * rack); add('space', 'Space', (vol - 40) / 290 * 15, 15, `You have ${num(vol)} cubic meters of open room.`, 'Build more rooms.');
  let port = 0, glass = 0, dome = 0; for (const c of cells) { if (c.type === 'dome') dome = 1; if (c.type === 'greenhouse') glass = 1; for (let d = 0; d < 6; d++) if (c.win?.[d]) port++; }
  const str = D.some(o => o.t === 'lights' && o.st.on), warm = cells.some(c => c.look?.l === 'warm'); add('light', 'Light', S.dark ? 0 : 5 + (port || glass || dome ? 2 : 0) + (str ? 2 : 0) + (warm ? 1 : 0), 10, S.dark ? 'The lamps have no power.' : str ? 'The lamps are on, and a string of lights is up.' : 'The lamps are on.', 'Hang a string of lights. Set a warm light in one room.');
  let crops = 0, bags = 0; for (const e of S.eqs) if (e.st.p?.seed) crops += e.type === 'bed' ? 2 : 1.2; for (const o of D) if (o.t === 'plant' && o.st.w > 0) bags++; add('plants', 'Plants', crops + bags * 2.5, 15, crops || bags ? `${[crops && 'crops grow', bags && bags > 1 ? `${bags} plants in bags are green` : 'one plant in a bag is green'].filter(Boolean).join(', and ')}.`.replace(/^./, q => q.toUpperCase()) : 'Nothing green grows here.', 'Grow crops, and water the plants in bags.');
  add('view', 'View', dome ? 15 : port * 3 + glass * 5, dome ? 15 : 15, dome ? 'You can see the whole planet from the dome.' : port + glass ? `${[port && (port > 1 ? port + ' windows' : 'One window'), glass && 'a greenhouse'].filter(Boolean).join(' and ')}.`.replace(/^a /, 'A ') : 'There is no window.', 'An observation dome gives the full view.');
  add('warm', 'Warmth', 15 * Math.min(sm(S.T, 12, 19), 1 - sm(S.T, 24, 31)), 15, `The cabin is at ${num(S.T)} °C.`, 'Keep it between 19 and 24 °C.');
  const beds = S.eqs.filter(e => e.type === 'bunk').map(e => [loud(S, e.cell), e]).sort((a, b) => a[0] - b[0])[0], dB = beds ? beds[0] : loud(S, S.cell(0, 0, 0)); add('quiet', 'Quiet', (61 - dB) / 16 * 15, 15, `${beds ? 'At the quietest bunk' : 'In the first module'} the noise is ${num(dB)} decibels.`, beds ? 'Put the bunk far from the machines. Crew quarters stop most of the noise.' : 'Build a bunk far from the machines.');
  const kinds = new Set(D.map(o => o.t)).size, painted = cells.filter(c => c.look?.i).length, finds = D.some(o => o.t === 'shelf') ? (PL.foundIds?.(G) || []).length : 0; add('own', 'Personal things', kinds * 1.5 + Math.min(painted, 4) + finds * 1.2 + (S.name ? 1 : 0), 15, kinds || painted || finds ? [kinds && `${kinds} ${kinds > 1 ? 'kinds of things hang' : 'thing hangs'} on the walls.`, painted && `${painted} painted ${painted > 1 ? 'rooms' : 'room'}.`, finds && `${finds} ${finds > 1 ? 'finds' : 'find'} on the shelf.`].filter(Boolean).join(' ') : 'It looks like the day it was made.', 'Paint the rooms. Hang things on the walls.');
  const total = P.reduce((a, p) => a + p.v, 0); return { parts: P, level: total, name: NAMES[Math.min(4, total / 20 | 0)], ...effect(total / 100) }; }
// Health from one sleep, in the place where the player is.
export const rest = g => { const c = g.st.cellAt(g.pl.p), L = c?.look?.l; return Math.round((g.cf || comfort(g.st)).sleep * (c?.type === 'quarters' ? 1.2 : 1) * (L === 'warm' || L === 'red' ? 1.08 : 1)); };

const bars = c => `<table class="cft">${c.parts.map(p => `<tr><td><b>${p.n}</b></td><td><i style="--f:${(p.v / p.max * 100).toFixed(1)}%"></i></td><td>${Math.round(p.v)} of ${p.max}</td><td>${p.now}${p.v < p.max * .8 ? ` <em>${p.more}</em>` : ''}</td></tr>`).join('')}</table>`;
const pct = v => Math.round(v * 100) + '%';
UI.prototype.p_comfort = function () {
  const g = this.g, c = g.cf = comfort(g.st), t = el('div', 'cfh', `<div><b>${Math.round(c.level)}</b><span>${c.name}</span></div><div>${scale(c.level, 0, 100, 60, 100, 20)}</div>`), e = el('div', 'cfe', `<table><tr><td>Health returns</td><td>${pct(c.heal)} of the usual speed</td></tr><tr><td>You use food</td><td>${pct(c.food)} of the usual speed</td></tr><tr><td>Sleep heals here</td><td>${rest(g)} health</td></tr></table>`);
  this.box('Comfort', [t, el('div', '', bars(c)), e, el('p', 'say one', 'Sleep heals 20% more in crew quarters, and 8% more in a room with warm or red light.')], { slim: 1 }); };
UI.live.add('comfort');
UI.stationExtra.push(ui => { const g = ui.g, S = g.st, c = g.cf = comfort(S), d = el('div', 'cfs'), a = el('section', '', `<h4>Comfort<span>${c.name}</span></h4>${scale(c.level, 0, 100, 60, 100, 20)}`), b = el('button', 'alt sm', 'What it is made of'); b.onclick = () => { ui.panel = 'comfort'; g.snd.play('page'); ui.draw(); };
  const n = el('section', 'nm', '<h4>Name</h4>'); n.append(nameField(g, S.name || '', v => rename(v)), el('p', 'say one', 'The name is painted on the hull.')); a.append(b); d.append(a, n); return d; });

// ------------------------------------------------------------------ the name of the station
const IDEAS = ['Kestrel', 'Halcyon', 'Low Harbor', 'Tern', 'Meridian', 'Lantern', 'Second Wind', 'Sparrow', 'Fair Haven', 'Long Reach', 'Juniper', 'North Light', 'Pelican', 'Quiet Bay', 'Wren', 'Foxglove', 'Little Bear', 'Cape Clear', 'Marigold', 'Swift'];
// A text line with a button that suggests a name. on(v) gets each new name. Keys that you type here do not reach the game.
export function nameField(g, v, on) {
  const d = el('div', 'namef'), i = el('input'), b = el('button', 'alt sm', 'Suggest a name'); i.setAttribute('type', 'text'); i.setAttribute('maxlength', '24'); i.setAttribute('spellcheck', 'false'); i.setAttribute('autocomplete', 'off'); i.setAttribute('placeholder', 'No name'); i.setAttribute('aria-label', 'Name of the station'); i.value = v; i.setAttribute('value', v);
  i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') i.blur(); }; i.onkeyup = e => e.stopPropagation(); i.oninput = () => on(clean(i.value)); i.onchange = () => { i.value = clean(i.value); on(i.value); }; i.onfocus = () => { g.typing = 1; }; i.onblur = () => { g.typing = 0; };
  b.onclick = () => { let q; do q = IDEAS[R() * IDEAS.length | 0]; while (q === i.value); i.value = q; i.setAttribute('value', q); on(q); g.snd.play('ui'); }; d.append(i, b); return d; }
function rename(v) { const S = G.st; v = clean(v); if (S.name === v) return; S.name = v; letter(S); }
UI.newExtra.push(ui => { const g = ui.g, d = el('div'); g.nextName = IDEAS[R() * IDEAS.length | 0]; d.append(el('h4', 'modeh', 'Name of the station'), nameField(g, g.nextName, v => { g.nextName = v; })); return d; });

// Lettering on the hull: one painted plate for each side that has a free wall, three at most.
let plateG;
function letter(S) {
  for (const m of S.plates || []) S.eg.remove(m); S.plates = []; if (!S.name) { S.nameT?.dispose(); S.nameT = null; S.nameS = ''; return; }
  const L = []; for (const d of [1, 0, 5, 4, 2]) { let b = null, bs = 1e9; for (const c of S.cells.values()) { if (c.type !== 'module' || c.win?.[d] || c.shield?.[d] || !freeFace(S, c, d)) continue; const s = Math.abs(c.x) + Math.abs(c.y) * .9 + Math.abs(c.z); if (s < bs) { bs = s; b = c; } } if (b) L.push([b, d]); if (L.length > 2) break; } if (!L.length) return;
  if (S.nameS !== S.name) { S.nameS = S.name; const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d'), s = S.name.toUpperCase(); let px = 146; const f = () => { x.font = `700 ${px}px B612, "Helvetica Neue", Arial, sans-serif`; }; f(); while (px > 40 && x.measureText(s).width > 960) { px -= 4; f(); } const w = [...s].map(q => x.measureText(q).width), W = w.reduce((a, b) => a + b, 0), sp = s.length > 1 ? Math.min(px * .34, Math.max(0, (900 - W) / (s.length - 1))) : 0; let X = 512 - (W + sp * (s.length - 1)) / 2; x.fillStyle = '#fff'; x.textBaseline = 'middle'; [...s].forEach((q, i) => { x.fillText(q, X, 86); X += w[i] + sp; }); S.nameT?.dispose(); const t = S.nameT = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const D = S.mats.ext.decal, m = S.nameM = D.clone(); m.onBeforeCompile = D.onBeforeCompile; m.customProgramCacheKey = D.customProgramCacheKey; m.map = t; }
  plateG ||= [(() => { const k = new Kit(); k.add('paint', box(3.72, .56, .05, .012), 0, 0, 2.205, 0xf0eee8); return k.geos().paint; })(), (() => { const k = new Kit(), q = new THREE.PlaneGeometry(3.6, .5625); q.userData.own = 1; k.add('decal', q, 0, 0, 2.2325); return k.geos().decal; })()];
  for (const [c, d] of L) { const o = new THREE.Group(), p = paintOf(c.look?.h), q = p?.c ?? 0xf0eee8, dark = lum(q) < .28, a = new THREE.Mesh(plateG[0], tinted(S.mats.ext.paint, p ? q : 0)), b = new THREE.Mesh(plateG[1], ink(S, dark)); a.receiveShadow = b.receiveShadow = true; o.add(a, b); o.matrixAutoUpdate = false; o.matrix.makeBasis(faceX(d), faceY(d), faceN[d]).setPosition(S.center(c)); S.eg.add(o); S.plates.push(o); } }
const lum = c => .3 * Math.pow((c >> 16) / 255, 2.2) + .59 * Math.pow((c >> 8 & 255) / 255, 2.2) + .11 * Math.pow((c & 255) / 255, 2.2);
const TM = {}, tinted = (m, c) => !c ? m : TM[c] ||= (() => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.color.setHex(c); return q; })();
const ink = (S, dark) => { const k = dark ? 'nameL' : 'nameD', m = S[k] && S[k].map === S.nameT ? S[k] : (S[k] = S.nameM.clone()); m.onBeforeCompile = S.nameM.onBeforeCompile; m.customProgramCacheKey = S.nameM.customProgramCacheKey; m.map = S.nameT; m.color.setHex(dark ? 0xf0ece0 : 0x1d2430); return m; };

// ------------------------------------------------------------------ paint
export const PAINTS = [
  { id: '', n: 'Bare panels', d: 'The color from the factory.' },
  { id: 'z93', n: 'Z-93 white', c: 0xf6f5f0, d: 'Zinc oxide. It keeps radiators cold.' },
  { id: 'gray', n: 'Console gray', c: 0x7f888c, d: 'The panels of the Apollo cabin.' },
  { id: 'tan', n: 'Workshop tan', c: 0xcdb287, d: 'The walls of Skylab.' },
  { id: 'cabin', n: 'Cabin green', c: 0x7fb5a0, d: 'Calm for the eye. From Soviet cabins.' },
  { id: 'primer', n: 'Zinc chromate', c: 0x9aa63a, d: 'Green primer. It stops corrosion.' },
  { id: 'soyuz', n: 'Blanket green', c: 0x5b6a55, d: 'The outer cloth of Soyuz.' },
  { id: 'blue', n: 'Insignia blue', c: 0x2b5597, d: 'The blue of flags and badges.' },
  { id: 'orange', n: 'International orange', c: 0xe0501e, d: 'Easy to see. Launch suits use it.' },
  { id: 'oxide', n: 'Red oxide', c: 0x8c3b2a, d: 'Iron primer for steel.' },
  { id: 'kapton', n: 'Kapton amber', c: 0xd09a35, d: 'The film on thermal blankets.' },
  { id: 'z307', n: 'Z307 black', c: 0x23262a, d: 'Flat black from telescope tubes.' },
];
const paintOf = id => id ? PAINTS.find(p => p.id === id) : null;
export const PATTERNS = ['Plain', 'Band', 'Two-tone', 'Chevron', 'Columns', 'Frame'];
export const LIGHTS = [{ id: 'warm', n: 'Warm', c: [1, .80, .58], h: 0xffd9a8 }, { id: '', n: 'Neutral', h: 0xfff6e8 }, { id: 'cool', n: 'Cool', c: [.72, .87, 1], h: 0xcfe6ff }, { id: 'red', n: 'Red, for night', c: [1, .16, .07], k: .55, h: 0xff5a3c }];
const NOPAT = /^(ceil|floor|door|win|stDoor|stPort|stEndI|wsFloor|ghFloor|quCeil|quFloor|doFloor|cupIn|cup|ghRoof|quFrame|ghFrame|tuTube)$/, SKIP = /^(frame|wsFrame|doFrame|stFrame|tuFrame|node|arm|shield|doorOut|stPad|tuStub)$/, HULLF = /^(quFrame|ghFrame)$/;
const mixc = (a, b, t) => { let o = 0; for (const s of [16, 8, 0]) o = o << 8 | Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return o; };
// Writes the colors of each hull piece. The shader in mats.js reads them.
Station.prototype.tint = function (I, name, mat, L) {
  if (mat !== 'paint' && mat !== 'cloth' && mat !== 'lamp') return; I.L = L; I.nm = name; I.mt = mat; if (!I.instanceColor) { I.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(I.capa * 3), 3); } const a = I.instanceColor, ext = OUTSIDE[name] || HULLF.test(name);
  L.forEach((m, i) => { const k = m.c?.look, was = m.c?.was; if (mat === 'lamp') { a.setXYZ(i, k?.l ? LIGHTS.find(q => q.id === k.l).h : -1, -1, k?.l ? -2 : 0); return; } if (SKIP.test(name)) { a.setXYZ(i, -1, -1, 0); return; }
    const get = q => { const p = paintOf(q?.[ext ? 'h' : 'i']), s = paintOf(q?.[ext ? 'hs' : 's']); let c = p?.c; if (c && (name === 'ceil' || name === 'quCeil')) c = mixc(c, 0xffffff, .5); return [c, s?.c ?? 0xe9e6de, NOPAT.test(name) ? 0 : q?.[ext ? 'hp' : 'p'] || 0]; }; let [c, s, p] = get(k);
    if (was) { const [c0, s0, p0] = get(was.look), t = sm(was.t, 0, 1), base = 0xdedbd2; if ((c ?? 0) !== (c0 ?? 0)) c = mixc(c0 ?? base, c ?? base, t); if (p !== p0) { if (t < .5) { p = p0; s = mixc(s0, c0 ?? base, t * 2); } else s = mixc(c ?? base, s, t * 2 - 1); } else if (p) s = mixc(s0, s, t); }
    a.setXYZ(i, c ?? -1, s, p); }); a.needsUpdate = true; };
const retint = S => { for (const k in S.inst) { const I = S.inst[k]; if (I.L && I.count) S.tint(I, I.nm, I.mt, I.L); } };
const brush = () => G.brush ||= { c: 'cabin', s: 'z93', p: 1 };
const same = (a = {}, b, ext) => (a[ext ? 'h' : 'i'] || '') === b.c && (a[ext ? 'hp' : 'p'] || 0) === b.p && (!b.p || (a[ext ? 'hs' : 's'] || '') === b.s);
function spray(c, ext, at, n) { const b = brush(), S = G.st, old = { ...c.look }, k = c.look ||= {}; if (ext) { k.h = b.c; k.hs = b.s; k.hp = b.p; } else { k.i = b.c; k.s = b.s; k.p = b.p; } c.was = { look: old, t: 0 }; retint(S); if (ext) letter(S); G.stats.painted = (G.stats.painted || 0) + 1; G.snd.play('spray'); const q = new THREE.Color(paintOf(b.c)?.c ?? 0xe9e6de), l = .25 + .5 * S.lamp; for (let i = 0; i < 46; i++) G.fx.add(at.clone().addScaledVector(n, .12), V3(R() - .5, R() - .5, R() - .5).multiplyScalar(2.6).addScaledVector(n, .5), [q.r * l, q.g * l, q.b * l], .55, .06 + R() * .07, .7 + R() * .8, 0, .8); }
const roomN = c => c.type === 'module' ? (c.x || c.y || c.z ? 'Module' : 'First module') : BUILDS[c.type].n;
// A wall in a small drawing, for the paint card.
const wallSvg = (c, s, p, w = 92, h = 70) => { const X = v => ((v + 2) / 4 * w).toFixed(1), Y = v => ((2 - v) / 4 * h).toFixed(1), r = (x0, y0, x1, y1) => `<rect x="${X(x0)}" y="${Y(y1)}" width="${(X(x1) - X(x0)).toFixed(1)}" height="${(Y(y0) - Y(y1)).toFixed(1)}" fill="${s}"/>`, g = { 0: '', 1: r(-2, .52, 2, .8) + r(-2, .88, 2, .95), 2: r(-2, -2, 2, 0), 3: `<path d="M${X(-2)} ${Y(-.62)}L${X(0)} ${Y(.62)}L${X(2)} ${Y(-.62)}V${Y(-.26)}L${X(0)} ${Y(.98)}L${X(-2)} ${Y(-.26)}Z" fill="${s}"/>`, 4: [-1, 1].map(q => r(q * .1 - (q < 0 ? .2 : 0), -2, q * .1 + (q > 0 ? .2 : 0), 2) + r(q * .38 - (q < 0 ? .06 : 0), -2, q * .38 + (q > 0 ? .06 : 0), 2)).join(''), 5: `<path d="M${X(-1.6)} ${Y(-1.6)}H${X(1.6)}V${Y(1.6)}H${X(-1.6)}Z" fill="none" stroke="${s}" stroke-width="${w * .045}"/>` }[p]; return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${c}"/>${g}<path d="M${w / 2} 0V${h}M0 ${h / 2}H${w}" stroke="#12181b" stroke-opacity=".35" stroke-width="1"/><rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" fill="none" stroke="#12181b" stroke-width="1.5"/></svg>`; };
const hex = id => '#' + (paintOf(id)?.c ?? 0xe4e0d6).toString(16).padStart(6, '0');
UI.prototype.p_paint = function () {
  const g = this.g, b = brush(), S = g.st, A = el('div', 'two pnt'), L = el('div', '', '<h4>Paint</h4>'), Q = el('div'), chips = el('div', 'chips'), set = (k, v) => () => { b[k] = v; g.snd.play('ui'); this.draw(); };
  for (const p of PAINTS) { const e = el('button', b.c === p.id ? 'on' : '', `<i style="background:${hex(p.id)}"></i><b>${p.n}</b><span>${p.d}</span>`); e.dataset.p = p.id; e.onclick = set('c', p.id); chips.append(e); } L.append(chips);
  Q.append(el('h4', '', 'Pattern')); const pat = el('div', 'pats'); PATTERNS.forEach((n, i) => { const e = el('button', b.p === i ? 'on' : '', wallSvg(hex(b.c), hex(b.s), i) + `<span>${n}</span>`); e.dataset.q = i; e.onclick = set('p', i); pat.append(e); }); Q.append(pat, el('h4', '', 'Second color')); const s2 = el('div', 'chip2'); for (const p of PAINTS) { const e = el('button', b.s === p.id ? 'on' : '', `<i style="background:${hex(p.id)}"></i>`); e.title = p.n; e.setAttribute('aria-label', p.n); e.dataset.s = p.id; e.onclick = set('s', p.id); s2.append(e); } Q.append(s2);
  const c = S.cellAt(g.pl.p); Q.append(el('h4', '', 'Light in this room')); if (c && pressurized(c)) { const l = el('div', 'lits'); for (const q of LIGHTS) { const e = el('button', (c.look?.l || '') === q.id ? 'on' : '', `<i style="background:#${q.h.toString(16)}"></i>${q.n}`); e.dataset.l = q.id; e.onclick = () => { (c.look ||= {}).l = q.id; retint(S); g.snd.play('switch'); this.draw(); }; l.append(e); } Q.append(l); } else Q.append(el('p', 'say one', 'Go into a room to change its light.'));
  const r = el('div', 'rowb'), go = el('button', 'act', 'Use this paint'); go.onclick = () => { g.hands.setBuild('paint'); g.hands.select(1); this.close(); }; r.append(go, el('span', '', 'One polymer paints one room, or the outside of one module.')); Q.append(r); A.append(L, Q); this.box('Paint card', A, {}); };

// ------------------------------------------------------------------ things for the walls
// w, h: size on the wall. z: how far it stands out. floor: it may lie on the floor. n: variants.
const HANG = { poster: { w: .64, h: .88, n: PRINTS.length }, clock: { w: .42, h: .42 }, lights: { w: 1.5, h: .28 }, plant: { w: .42, h: .72, dy: -.12 }, shelf: { w: 1.02, h: .48 }, cushion: { w: .46, h: .46, floor: 1 }, strap: { w: .52, h: .12, floor: 1 }, mug: { w: .16, h: .18 }, guitar: { w: .36, h: .92, dy: .0 }, speaker: { w: .3, h: .5, dy: .06 } };
const WALLW = 1.885, RAILS = { module: [[-.62, -.06, .62, .06], [-.06, .9, .06, 1.6]], quarters: [[-.66, -.06, .66, .06]], dome: [[-.72, -.06, .72, .06]], workshop: [[-.62, -.06, .62, .06]], greenhouse: [[-.62, -.06, .62, .06], [-.06, .9, .06, 1.6]] }, FLOORR = { module: [[-.06, -.56, .06, .56]], quarters: [[-.06, -.56, .06, .56]], workshop: [[-.06, -.56, .06, .56]], greenhouse: [[-.06, -.5, .06, .5]], dome: [[-.06, -.72, .06, .72]] };
const over = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m, rectOf = (t, u, v) => { const H = HANG[t], y = v + (H.dy || 0); return [u - H.w / 2, y - H.h / 2, u + H.w / 2, y + H.h / 2]; };
// Why this thing can not hang here, or ''.
function canHang(S, c, d, t, u, v, skip) {
  if (!c || !pressurized(c)) return 'Aim at a wall inside'; if (c.type === 'airlock') return 'Keep the airlock clear'; const no = refuse(S, c, d, 'decor', t); if (no) return no; const H = HANG[t], r = rectOf(t, u, v), op = S.open(c, d), hole = op || c.win?.[d]; if (d === 2) return 'The ceiling lights are here'; if (d === 3 && !H.floor) return 'Hang this on a side wall';
  if (r[0] < -1.86 || r[2] > 1.86 || r[1] < -1.86 || r[3] > 1.86) return 'It needs more room'; if (hole) { if (over(r, [-1.24, -1.24, 1.24, 1.24])) return op ? 'Keep the passage clear' : 'It would cover the window'; if (over(r, [-1.66, -.45, -1.46, .45]) || over(r, [1.46, -.45, 1.66, .45]) || c.win?.[d] && (over(r, [-1.6, -.75, -1.4, .75]) || over(r, [1.4, -.75, 1.6, .75]))) return 'A handrail is here'; }
  else { if (c.type === 'workshop' && d !== 3 && r[3] > .06) return 'Tools hang here'; if (c.type === 'module' && d !== 3 && hash(c.x, c.y, c.z, d) >= .62 && over(r, [-1.57, .07, -.07, 1.57])) return 'Pipes run here'; for (const q of (d === 3 ? FLOORR : RAILS)[c.type] || []) if (over(r, q)) return 'A handrail is here'; }
  for (const e of S.eqs) if (e.kind === 'rack' && e.cell === c && e.dir === d) { const x = e.slot & 1 ? .82 : -.82, y = e.slot & 2 ? .82 : -.82; if (over(r, [x - .75, y - .75, x + .75, y + .75])) return 'A machine is here'; } for (const o of S.deco || []) if (o !== skip && o.c === c && o.d === d && over(r, rectOf(o.t, o.u, o.v), .015)) return 'Something hangs here'; for (const l of S.leaks) if (l.cell === c && l.dir === d && over(r, [l.u - .15, l.v - .15, l.u + .15, l.v + .15])) return 'Patch the puncture first'; return ''; }
// Does anything hang in this cell, on this face, or over this slot?
Station.prototype.hung = function (c, d, s) { return (this.deco || []).some(o => o.c === c && (d === undefined || o.d === d) && (s === undefined || over(rectOf(o.t, o.u, o.v), [(s & 1 ? .82 : -.82) - .75, (s & 2 ? .82 : -.82) - .75, (s & 1 ? .82 : -.82) + .75, (s & 2 ? .82 : -.82) + .75]))); };
const pose = (S, c, d, u, v, m = new THREE.Matrix4()) => { const N = faceN[d], z = N.clone().negate(), Y = faceY(d), X = Y.clone().cross(z); return m.makeBasis(X, Y, z).setPosition(S.center(c).addScaledVector(faceX(d), u).addScaledVector(Y, v).addScaledVector(N, WALLW)); };
Station.prototype.hang = function (t, c, d, u, v, k = 0, st) { const o = { t, c, d, u, v, k, st: { ...USE[t].init, ...st } }, q = DECOR[t](this.mats.int, k); o.g = q.g; o.p = q.p; o.g.matrixAutoUpdate = false; pose(this, c, d, u, v, o.g.matrix); o.g.matrixWorldNeedsUpdate = true; o.pos = V3().setFromMatrixPosition(o.g.matrix); o.fwd = faceN[d].clone().negate(); o.at = o.pos.clone().addScaledVector(faceY(d), HANG[t].dy || 0).addScaledVector(o.fwd, .08); this.eg.add(o.g); (this.deco ||= []).push(o); return o; };
Station.prototype.unhang = function (o) { if (play === o) putBack(true); this.eg.remove(o.g); this.deco.splice(this.deco.indexOf(o), 1); };

const say = (t, d) => G.note(t, d, 'info');
// What each thing does. init: its saved state. use(o): { s, e, go }. anim(o, dt, t).
const USE = {
  poster: { use: o => ({ n: PRINTS[o.k].n, s: PRINTS[o.k].d, e: 'Smooth it down', go() { o.w = 1; G.snd.play('page'); } }), anim(o, dt, t) { o.w = damp(o.w || 0, 0, 2.2, dt); o.p.sheet.rotation.set(-.10 * o.w * (.5 + .5 * Math.sin(t * 17)), 0, .035 * Math.sin(t * 11) * o.w); o.p.sheet.position.z = .03 * o.w; } },
  clock: { use: () => { const v = G.sky.visAt(G.time); let q = 0; while (q < ORBIT && G.sky.visAt(G.time + q) === v) q += 2; return { s: `Orbit ${(G.time / ORBIT | 0) + 1}, ${Math.round(G.sky.phase(G.time) * 100) % 100}% of the turn. ${v ? 'Sunset' : 'Sunrise'} in ${mmss(q)}.`, e: 'Ring the chime', go() { for (let i = 0; i < 2; i++) pluck(i ? 659 : 523, .16, i * .28, 2.2, .3); } }; },
    anim(o, dt, t) { const f = G.sky.phase(G.time), W = G.st.world; o.p.a.rotation.z = -f * Math.PI * 2; o.p.b.rotation.z = -(G.time / ORBIT / 12) * Math.PI * 2; if (o.w !== W) { o.w = W; const s = new THREE.Shape(); let a = null, b = null; const N = 200, ph = i => G.sky.phase(i / N * ORBIT); for (let i = 0; i < N; i++) { const x = G.sky.visAt(i / N * ORBIT) > .5, y = G.sky.visAt((i + 1) / N * ORBIT) > .5; if (x && !y) a = ph(i + .5); if (!x && y) b = ph(i + .5); } if (a !== null && b !== null) { if (b < a) b += 1; const P = []; for (let i = 0; i <= 24; i++) { const q = (a + (b - a) * i / 24) * Math.PI * 2; P.push(new THREE.Vector2(Math.sin(q) * .176, Math.cos(q) * .176)); } for (let i = 24; i >= 0; i--) { const q = (a + (b - a) * i / 24) * Math.PI * 2; P.push(new THREE.Vector2(Math.sin(q) * .163, Math.cos(q) * .163)); } s.setFromPoints(P); const g = new THREE.ExtrudeGeometry(s, { depth: .001, bevelEnabled: false }); const c = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) { c[i] = .02; c[i + 1] = .05; c[i + 2] = .13; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.p.night.geometry = g; } } } },
  lights: { init: { on: 1 }, use: o => ({ s: ['Off', 'On', 'Slow twinkle'][o.st.on], e: ['Turn on', 'Let them twinkle', 'Turn off'][o.st.on], go() { o.st.on = (o.st.on + 1) % 3; G.snd.play('switch'); } }), anim(o, dt, t) { const k = o.st.on && !G.st.dark ? o.st.on === 2 ? .62 + .38 * Math.sin(t * 1.4 + o.u) : 1 : 0; o.l = damp(o.l || 0, k, 5, dt); o.p.glow.color.setScalar(.05 + o.l * 3.6); }, light: o => o.l > .05 && [1, .66, .36, 1.9 * o.l] },
  plant: { init: { w: 1 }, use: o => ({ s: o.st.w > .5 ? 'Green and healthy' : o.st.w > 0 ? 'The bag is almost dry' : 'It hangs its leaves. It needs water.', e: 'Give it water', go() { if (o.st.w > .9) { G.snd.play('no'); return say('The bag is full', 'It has water for many minutes.'); } if (G.st.water < .1) { G.snd.play('no'); return say('The tank is empty', 'Load ice into a water processor.'); } G.st.water -= .1; o.st.w = 1; o.w = 1; G.snd.play('drink'); } }), anim(o, dt, t) { o.w = damp(o.w || 0, 0, 1.5, dt); o.dr = damp(o.dr ?? sm(o.st.w, 0, .25), sm(o.st.w, 0, .25), .8, dt); const d = 1 - o.dr; o.p.top.rotation.set(d * 1.15 + Math.sin(t * .8 + o.u * 3) * .02, 0, Math.sin(t * .6 + o.v) * .03 + Math.sin(t * 9) * .08 * o.w); o.p.top.scale.set(1 - d * .2, 1 - d * .3, 1 - d * .2); } },
  shelf: { use: o => { const L = PL.foundIds?.(G) || [], n = L.length, id = L[(o.i || 0) % Math.max(n, 1)], f = PL.FINDS?.find(q => q.id === id); return n ? { s: `${f?.n || id}. ${f?.d || ''}`, e: n > 1 ? 'Look at the next find' : 'Turn it around', go() { o.i = ((o.i || 0) + 1) % n; o.w = 1; G.snd.play('clunk', 1.8); } } : { s: 'Rare finds go here. You have a bolt from the first module, and a stone.', e: 'Tap the bolt', go() { o.w = 1; pluck(1568, .10, 0, 1.6, .05); } }; }, anim(o, dt, t) { o.w = damp(o.w || 0, 0, 1.6, dt); fill(o, t); if (o.p.keep.visible) o.p.keep.rotation.z = Math.sin(t * 13) * .05 * o.w; o.p.items.children.forEach((q, i) => { const on = i === (o.i || 0) % o.p.items.children.length; q.rotation.y = damp(q.rotation.y, on ? Math.sin(t * .7) * .7 + o.w * 4 : .3, 4, dt); q.position.z = damp(q.position.z, on ? .17 : .12, 5, dt); }); } },
  cushion: { use: o => ({ s: 'Soft, and tied to the wall', e: 'Press it', go() { o.sq = 1; G.snd.play('plop'); } }), anim(o, dt) { o.sv = (o.sv || 0) + (-(o.q || 0) * 90 - (o.sv || 0) * 9) * dt; if (o.sq) { o.sv = -9; o.sq = 0; } o.q = cl((o.q || 0) + o.sv * dt, -.6, .4); o.p.soft.scale.set(1 - o.q * .22, 1 - o.q * .22, 1 + o.q); } },
  strap: { use: o => ({ s: 'It holds you in one place', e: hold === o ? 'Let go' : 'Put a foot in it', go() { hold = hold === o ? null : o; o.w = 1; G.snd.play('seal'); } }), anim(o, dt, t) { o.w = damp(o.w || 0, 0, 2, dt); o.p.loop.rotation.x = Math.sin(t * 1.1 + o.u * 5) * .12 + Math.sin(t * 12) * .3 * o.w; if (hold === o && dt > 0) { const P = G.pl, q = T.a.copy(o.pos).addScaledVector(o.fwd, .95).sub(P.p); if (q.length() > 1.5 || G.k.KeyW || G.k.KeyS || G.k.KeyA || G.k.KeyD || G.k.Space || G.k.KeyC) hold = null; else { P.v.lerp(q.multiplyScalar(2.4), 1 - Math.exp(-dt * 6)); } } } },
  mug: { init: { f: 1 }, use: o => ({ s: o.st.f > 0 ? 'Hot tea, under a lid' : 'Empty', e: o.st.f > 0 ? 'Drink' : 'Fill it', go() { const P = G.pl; if (o.st.f > 0) { if (P.helmet) { G.snd.play('no'); return say('Your helmet is on', 'Drink when the cabin air is safe.'); } o.st.f = 0; o.w = 1; P.water = Math.min(100, P.water + 6); P.warm = Math.min(100, P.warm + 12); G.snd.play('drink'); } else { if (G.st.water < .2) { G.snd.play('no'); return say('The tank is empty', 'Load ice into a water processor.'); } G.st.water -= .2; o.st.f = 1; G.snd.play('plop'); } } }), anim(o, dt, t) { o.w = damp(o.w || 0, 0, 1.4, dt); const m = o.p.mug, k = Math.sin(Math.min(1, o.w * 1.2) * Math.PI); m.position.z = .075 + k * .28; m.rotation.x = k * .7; m.rotation.y = Math.sin(t * .5) * .06; if (o.st.f && dt > 0 && R() < dt * 2.2 && G.pl.p.distanceToSquared(o.pos) < 9) G.fx.add(T.a.copy(o.pos).addScaledVector(o.fwd, .09).add(T.b.set(0, .09, 0)).clone(), V3(R() - .5, R() * .6, R() - .5).multiplyScalar(.06), [.10, .10, .11], .12, .014, 1.6, 0, .3); } },
  guitar: { use: o => play === o ? { n: 'Guitar', top: 1, s: '1 to 6: one string. Space: all strings. Hold A, S, or D: another chord.', e: 'Put it back', go: () => putBack() } : { s: 'A short neck, for a small room', e: 'Play', go: () => take(o) }, anim(o, dt, t) { const q = o.p; q.str.forEach((s, i) => { const a = o.vib?.[i] || 0; if (a) { o.vib[i] = a < .004 ? 0 : a * Math.exp(-dt * 2.4); s.position.x = (i - 2.5) * .0062 + Math.sin(t * 190 + i) * .0035 * a; } }); } },
  speaker: { init: { on: 0 }, use: o => ({ s: o.st.on ? 'It plays a slow tune' : 'Off', e: o.st.on ? 'Turn off' : 'Play music', go() { o.st.on = o.st.on ? 0 : 1; o.nx = 0; G.snd.play('switch'); } }), anim(o, dt, t) { const on = o.st.on && !G.st.dark; o.p.led.color.setScalar(on ? 3 : .15); o.b = damp(o.b || 0, 0, 7, dt); o.p.cone.position.z = .152 + o.b * .012 * Math.sin(t * 60); if (on && dt > 0) tune(o, t); } },
};
const T = { a: V3(), b: V3(), q: new THREE.Quaternion(), m: new THREE.Matrix4() }; let hold = null, play = null;
function fill(o, t) { // finds on the shelf, made to one size
  if (t - (o.ft ?? -9) < 1) return; o.ft = t; const L = PL.findModel && PL.foundIds?.(G) || [], k = L.join(); if (k === o.fk) return; o.fk = k; o.p.items.clear(); o.p.keep.visible = !L.length; const w = L.length > 10 ? 6 : 5, q = w > 5 ? .162 : .19; L.slice(0, 12).forEach((id, i) => { const m = PL.findModel(G.mats.int, id); if (!m) return; const b = new THREE.Box3().setFromObject(m), s = b.getSize(V3()), c = b.getCenter(V3()), f = (w > 5 ? .138 : .155) / Math.max(s.x, s.y, s.z, .01), h = new THREE.Group(); m.position.sub(c).multiplyScalar(f); m.scale.multiplyScalar(f); h.add(m); const row = i / w | 0; h.position.set((i % w - (w - 1) / 2) * q, row ? .105 : -.10, .12); o.p.items.add(h); }); }

// --- plucked strings: noise in a short loop that loses its high tones (Karplus and Strong)
const tones = {};
export function pluck(f, g = .3, at = 0, d = 2.2, bright = .5) {
  const s = G?.snd; if (!s?.ctx) return; const C = s.ctx, id = Math.round(f * 10) + '|' + bright; let b = tones[id]; if (!b || b.C !== C) { const r = C.sampleRate, n = r * 2.6 | 0, q = C.createBuffer(1, n, r), x = q.getChannelData(0), p = Math.max(2, Math.round(r / f - .5)); let l = 0; for (let i = 0; i < p; i++) { const w = R() * 2 - 1; l += (w - l) * (.25 + bright * .7); x[i] = l; } const k = Math.pow(.001, 1 / (f * 2.4)); for (let i = p; i < n; i++) x[i] = (x[i - p] + x[i - p + 1]) * .5 * Math.min(k, .9992); let m = .01; for (let i = 0; i < n; i += 7) m = Math.max(m, Math.abs(x[i])); for (let i = 0; i < n; i++) x[i] *= Math.min(1, (n - i) / 900) / m; b = tones[id] = { C, q }; }
  const t = C.currentTime + at + .005, S = C.createBufferSource(), v = C.createGain(), l = C.createBiquadFilter(); S.buffer = b.q; l.type = 'lowpass'; l.frequency.value = 900 + bright * 5200; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + d); S.connect(l).connect(v).connect(s.world); if (s.rev) v.connect(s.rev); S.start(t); S.stop(t + d + .05); }
const OPEN = [73.42, 98, 146.83, 196, 246.94, 293.66], FRET = { KeyA: 5, KeyS: 7, KeyD: 12 }; // open G tuning, so every chord is a clean one
function take(o) { if (G.pl.helmet) { G.snd.play('no'); return say('Your gloves are on', 'Play it when the cabin air is safe.'); } play = o; hold = null; o.vib = [0, 0, 0, 0, 0, 0]; o.pl = 0; const b = o.p.body; b.updateWorldMatrix(true, false); T.m.copy(b.matrixWorld); G.scene.add(b); T.m.decompose(b.position, b.quaternion, b.scale); o.home = { p: b.position.clone(), q: b.quaternion.clone() }; G.grab = { x: 0, y: 0, raw: 1, esc: () => putBack() }; G.snd.play('grab'); }
function putBack(now) { const o = play; if (!o) return; play = null; if (G.grab) G.grab = null; o.back = now ? 0 : 1; if (now) stow(o); else G.snd.play('clunk', 1.7); }
function stow(o) { const b = o.p.body; o.g.add(b); b.position.set(0, 0, .07); b.quaternion.identity(); b.scale.setScalar(1); o.back = 0; }
function strum(o, i, at = 0, g = .34) { const k = G.k; let f = 0; for (const q in FRET) if (k[q]) f = FRET[q]; pluck(OPEN[i] * Math.pow(2, f / 12), g, at, 2.6, .55); o.vib[i] = 1; G.stats.notes = (G.stats.notes || 0) + 1; }
function guitar(dt, t) {
  for (const o of G.st.deco) if (o.t === 'guitar' && (o === play || o.back)) { const b = o.p.body, C = G.cam; if (o === play) { G.hands.root.visible = G.hands.claw.visible = false; o.pl = Math.min(1, o.pl + dt * 1.8); const k = sm(o.pl, 0, 1), tgt = T.a.set(-.02, -.225 + Math.sin(t * 1.1) * .004, -.52).applyQuaternion(C.quaternion).add(C.position); T.q.setFromEuler(new THREE.Euler(-.30, -.12, 1.18)); T.q.premultiply(C.quaternion); b.position.lerpVectors(o.home.p, tgt, k); b.quaternion.slerpQuaternions(o.home.q, T.q, k); } else { o.pl = Math.max(0, o.pl - dt * 2.2); const k = 1 - Math.exp(-dt * 7); b.position.lerp(o.home.p, k); b.quaternion.slerp(o.home.q, k); if (o.pl <= 0) stow(o); } } }
// The speaker improvises on four chords: a low note, then a few high ones.
const CH = [[98, 146.8, 196, 246.9, 293.7, 392], [82.4, 123.5, 196, 246.9, 329.6, 392], [65.4, 130.8, 196, 261.6, 329.6, 392], [73.4, 146.8, 185, 220, 293.7, 440]];
function tune(o, t) { if (t < (o.nx || 0)) return; const n = o.n = (o.n || 0) + 1, c = CH[(n / 16 | 0) % 4], q = n % 8, v = cl(1.15 - G.pl.p.distanceTo(o.pos) / 13, 0, 1) ** 2 * .22; o.nx = t + .36; if (v < .005) return; if (!q) { pluck(c[0], v * 1.2, 0, 2.6, .2); o.b = 1; } else if (q === 4 || R() < .42) { pluck(c[1 + (R() * 5 | 0)], v * (.5 + R() * .4), R() * .02, 1.8, .4); o.b = .5; } }

// --- the constructor with paint or a thing for the wall. It gives true when it did the work of this frame.
let gh = null, ghT = '', vr = 0;
const ghost = t => { if (gh && ghT === t + vr) return gh; if (gh) G.scene.remove(gh); ghT = t + vr; gh = DECOR[t](G.mats.int, vr % (HANG[t].n || 1)).g; if (t !== 'poster') gh.traverse(o => { if (o.isMesh) { o.material = G.hands.gm; o.renderOrder = 958; } }); gh.matrixAutoUpdate = false; gh.visible = false; G.scene.add(gh); return gh; };
const aimed = (S, T_) => { if (!T_ || T_.out || T_.h.t > 5.5) return null; const p = T_.h.p, X = faceX(T_.d), Y = faceY(T_.d), o = S.center(T_.c), q = p.clone().sub(o), u = q.dot(X), v = q.dot(Y); return { u, v, o: (S.deco || []).find(D => D.c === T_.c && D.d === T_.d && over([u, v, u, v], rectOf(D.t, D.u, D.v), .02)) }; };
function weld(H, dt, inp, A) {
  const S = G.st, t = H.build, kind = t && BUILDS[t].kind, a = aimed(S, A);
  if (a?.o && inp.x) { const o = a.o; H.hold += dt / .7; H.welding = true; H.msg = { t: 'Taking down', bar: H.hold }; if (H.hold >= 1) { H.hold = 0; S.unhang(o); G.gain(o.t === 'plant' ? { seedl: 1, polymer: 1 } : { ...BUILDS[o.t].cost }); G.snd.play('grab'); } return true; }
  if (kind !== 'paint' && kind !== 'decor') return false; if (inp.x && A && !a?.o) return false; H.hold = 0; if (inp.rclick) { G.ui.open(kind === 'paint' ? 'paint' : 'build'); return true; } const B = BUILDS[t];
  if (kind === 'paint') { const b = brush(), c = A?.c, ok = c && pressurized(c) && A.h.t < 9, ext = A?.out, p = paintOf(b.c) || PAINTS[0]; let err = !ok ? 'Aim at the wall of a room' : same(c.look, b, ext) ? 'It has this paint' : !H.has(B.cost) ? 'Not enough material' : ''; if (inp.r) { const i = PAINTS.findIndex(q => q.id === b.c); b.c = PAINTS[(i + 1) % PAINTS.length].id; G.snd.play('tab'); }
    if (ok) { const q = S.center(c); H.edge.visible = true; H.edge.position.copy(q); H.edge.scale.setScalar(ext ? 4.5 : 3.72); const w = err ? [1.5, .3, .16] : [.22, .75, 1.5]; H.lm.color.setRGB(w[0] * 1.6, w[1] * 1.6, w[2] * 1.6); }
    H.msg = { t: p.n + (b.p ? `, ${PATTERNS[b.p].toLowerCase()} in ${(paintOf(b.s) || PAINTS[0]).n}` : ''), s: ok ? `${roomN(c)}, ${ext ? 'outside' : 'inside'}` : '', cost: B.cost, bad: !!err, sub: err, k: [['Click', 'Paint'], ['R', 'Next color'], ['Right click', 'Paint card']] };
    if (inp.click) { if (err) { G.snd.play('no'); return true; } H.pay(B.cost); spray(c, ext, A.h.p, A.h.n); H.kick.z += .02; G.ui.dirty = 1; } return true; }
  const n = HANG[t].n || 1; if (inp.r && n > 1) { vr = (vr + 1) % n; G.snd.play('tab'); } const g = ghost(t), u = a ? Math.round(a.u / .04) * .04 : 0, v = a ? Math.round((a.v - (HANG[t].dy || 0)) / .04) * .04 : 0; let err = !A ? 'Aim at a wall inside' : A.out ? 'Hang this inside' : !a ? 'Come closer' : A.b.eq ? 'A machine is here' : canHang(S, A.c, A.d, t, u, v) || (!H.has(B.cost) ? 'Not enough material' : '');
  if (a && !A.b.eq) { pose(S, A.c, A.d, u, v, g.matrix); g.matrixWorldNeedsUpdate = true; g.visible = true; } const w = err ? [1.5, .3, .16] : [.22, .75, 1.5]; H.gm.uniforms.c.value.setRGB(...w); H.msg = { t: t === 'poster' ? PRINTS[vr].n : B.n, cost: B.cost, bad: !!err, sub: err, k: [['Click', 'Hang it'], ...(n > 1 ? [['R', 'Next print']] : []), a?.o ? ['X', 'Hold to take it down'] : ['B', 'Menu']] };
  if (inp.click) { if (err) { G.snd.play('no'); H.kick.x += .008; return true; } H.pay(B.cost); const o = S.hang(t, A.c, A.d, u, v, vr % n); o.w = 1; G.snd.play('seal'); G.fx.puff(o.pos, 8, o.fwd, 1); H.kick.z += .02; H.rt = 1; G.goal(t); G.ui.dirty = 1; } return true; }

// ------------------------------------------------------------------ the system
const ROOMS = {
  id: 'rooms', rename, weld, rest: () => rest(G), comfort: () => comfort(G.st), pluck,
  // Material for a part made by hand. A workshop wastes less of it.
  inShop: () => G.st.cellAt(G.pl.p)?.type === 'workshop',
  cost: c => { if (!ROOMS.inShop() || c.prop) return c.cost; const o = {}; for (const k in c.cost) o[k] = Math.max(1, Math.round(c.cost[k] * WORK.cost)); return o; },
  reset(g, sv) {
    G = g; g.rooms = ROOMS; hold = play = null; g.grab = null; if (gh) { g.scene.remove(gh); gh = null; ghT = ''; } const S = g.st; S.deco = []; S.name = clean(sv ? sv.name : g.nextName); g.nextName = ''; g.brush = sv?.brush || null;
    for (const o of sv?.deco || []) { const c = S.cells.get(o.c); if (c && HANG[o.t]) S.hang(o.t, c, o.d, o.u, o.v, o.k || 0, o.st); } g.cf = comfort(S); this.t = 0; letter(S); },
  save(g) { const S = g.st; return { name: S.name, brush: g.brush, deco: S.deco.map(o => ({ t: o.t, c: key(o.c.x, o.c.y, o.c.z), d: o.d, u: +o.u.toFixed(3), v: +o.v.toFixed(3), k: o.k, st: o.st })) }; },
  update(g, dt, t) {
    const S = g.st; if ((this.t -= dt) < 0) { this.t = 1; g.cf = comfort(S); } for (const o of S.deco) if (o.t === 'plant') o.st.w = Math.max(0, o.st.w - dt / 1500);
    if (play) { const e = g.edge; if (g.ui.panel || g.pl.helmet) putBack(); else { for (let i = 0; i < 6; i++) if (e['Digit' + (i + 1)]) strum(play, i); if (e.Space) for (let i = 0; i < 6; i++) strum(play, i, i * .028, .22); if (g.grab) { g.pl.yaw -= g.grab.x; g.pl.pitch = cl(g.pl.pitch - g.grab.y, -1.54, 1.54); } if (e.KeyE && this.pt) putBack(); } this.pt = !!play; } else this.pt = false; },
  frame(g, dt, t) {
    const S = g.st, C = g.cam.position; if (gh && !(g.playing && g.hands.name === 'welder' && g.hands.build && ghT.startsWith(g.hands.build) && !g.ui.panel)) gh.visible = false; if (g.ui?.panel === 'pause') dt = 0;
    let q = 0; for (const c of S.cells.values()) if (c.was) { q = 1; if ((c.was.t += dt / .9) >= 1) c.was = null; } if (q) retint(S);
    for (const o of S.deco) { const d = o.pos.distanceToSquared(C); o.g.visible = d < 110; if (d < 110) USE[o.t].anim(o, dt, t); } guitar(dt, t); },
  near(g) { if (play) return [{ p: g.pl.eye().addScaledVector(g.pl.dir(), .6), r: 1, max: 2, ...item(play) }]; const c = g.st.cellAt(g.pl.p), L = []; for (const o of g.st.deco) if (o.c === c && o.pos.distanceToSquared(g.pl.p) < 7) L.push({ p: o.at, r: Math.min(.36, Math.max(HANG[o.t].w, HANG[o.t].h) * .42), max: 2.6, ...item(o) }); return L; },
  lights(g) { const L = []; for (const o of g.st.deco) { const f = USE[o.t].light?.(o); if (f && o.g.visible) L.push([o.pos.x + o.fwd.x * .4, o.pos.y + o.fwd.y * .4, o.pos.z + o.fwd.z * .4, f.slice(0, 3), f[3]]); } return L; },
};
const item = o => { const q = USE[o.t].use(o); return { t: q.n || BUILDS[o.t].n, s: q.s, e: q.e, go: q.go, top: q.top }; };
SYS.push(ROOMS);
Station.prototype.after = function () { this.ver = (this.ver || 0) + 1; if (this.deco) letter(this); };
// The lamp in the middle of a room: color, strength, and the emergency light.
export const roomLight = (c, l, red) => { const q = room(c).lum, p = c.look?.l && LIGHTS.find(q => q.id === c.look.l); return [p ? p.c : q.slice(0, 3), q[3] * (p?.k || 1) * l + red * 2, red > .02]; };
