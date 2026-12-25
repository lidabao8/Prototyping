// The telescope: it follows stars by itself and collects data. The player can look through it and record guide stars.
import * as THREE from 'three';
import { LAB, DEPART } from './data.js';
import { MACH, SYS } from './machines.js';
import { el, mmss } from './ui.js';
import { fixKeys, keyText } from './keys.js';
import { V3 } from './geo.js';
import { rng } from './mats.js';
import { addData } from './research.js';
const damp = THREE.MathUtils.damp, cl = THREE.MathUtils.clamp, sm = THREE.MathUtils.smoothstep, D2R = Math.PI / 180;
const place = (ra, dec) => { const a = (ra - 70.2) * D2R, d = dec * D2R; return V3(Math.cos(d) * Math.cos(a), Math.sin(d), -Math.cos(d) * Math.sin(a)); }; // a direction among the stars
// Real bright stars: name, right ascension and declination in degrees, magnitude, color. The first five are the guide stars.
// The Sun of this sky stands where it is in late May, at 60 degrees right ascension, so these stars fill the night side.
export const CAT = [
  ['Antares', 247.35, -26.43, .6, 'r'], ['Spica', 201.30, -11.16, .6, 'b'], ['Arcturus', 213.92, 19.18, -.1, 'o'], ['Vega', 279.23, 38.78, 0, 'b'], ['Altair', 297.70, 8.87, .6, 'w'],
  ['', 245.30, -25.59, 2.9, 'b'], ['', 248.97, -28.22, 2.8, 'b'], ['', 240.08, -22.62, 2.3, 'b'], ['', 241.36, -19.81, 2.6, 'b'], ['', 239.71, -26.11, 2.9, 'b'], ['', 263.40, -37.10, 1.6, 'b'], ['', 264.33, -43.00, 1.9, 'w'], ['', 252.54, -34.29, 2.3, 'o'],
  ['', 190.42, -1.45, 2.7, 'w'], ['', 195.54, 10.96, 2.8, 'w'], ['', 203.67, -.60, 3.4, 'w'], ['', 199.73, -13.0, 4.7, 'w'], ['', 202.9, -9.6, 4.9, 'o'], ['', 221.25, 27.07, 2.4, 'o'], ['', 208.67, 18.40, 2.7, 'w'], ['', 206.8, 17.46, 4.5, 'o'], ['', 233.67, 26.71, 2.2, 'w'], ['', 217.96, 30.37, 3.6, 'o'],
  ['', 281.08, 39.67, 3.9, 'w'], ['', 281.19, 37.61, 4.3, 'w'], ['', 282.52, 33.36, 3.5, 'b'], ['', 284.74, 32.69, 3.2, 'b'], ['', 283.63, 36.90, 4.3, 'r'], ['', 296.56, 10.61, 2.7, 'o'], ['', 298.83, 6.41, 3.7, 'o'], ['', 310.36, 45.28, 1.25, 'w'], ['', 305.56, 40.26, 2.2, 'w'], ['', 292.68, 27.96, 3.1, 'o'],
  ['', 263.73, 12.56, 2.1, 'w'], ['', 283.82, -26.30, 2.0, 'b'], ['', 276.04, -34.38, 1.85, 'b'], ['', 219.90, -60.83, -.1, 'w'], ['', 210.96, -60.37, .6, 'b'], ['', 186.65, -63.10, .8, 'b'], ['', 222.72, -16.04, 2.7, 'w'], ['', 229.25, -9.38, 2.6, 'b'], ['', 236.07, 6.43, 2.6, 'o'], ['', 249.29, -10.57, 2.6, 'b'],
].map(([n, ra, dec, mag, c]) => ({ n, mag, c, d: place(ra, dec) }));
export const GUIDE = CAT.slice(0, 5);
const TINT = { r: [1, .42, .22], o: [1, .68, .40], w: [1, .97, .92], b: [.70, .82, 1] };
const FOV = 12, WIDE = 34, TILT = -.26, IN = 1.15, R = 440; // TILT: the tube can turn 105 degrees from its mount. R: the eyepiece, in a view 1000 units high
const star2world = (g, d, o) => { const e = g.sky.u.uStars.value.elements; return o.set(e[0] * d.x + e[1] * d.y + e[2] * d.z, e[3] * d.x + e[4] * d.y + e[5] * d.z, e[6] * d.x + e[7] * d.y + e[8] * d.z); };
const world2star = (g, d, o) => { const e = g.sky.u.uStars.value.elements; return o.set(e[0] * d.x + e[3] * d.y + e[6] * d.z, e[1] * d.x + e[4] * d.y + e[7] * d.z, e[2] * d.x + e[5] * d.y + e[8] * d.z); };
const toLocal = (e, d, o) => { const m = e.g.matrix.elements; return o.set(m[0] * d.x + m[1] * d.y + m[2] * d.z, m[4] * d.x + m[5] * d.y + m[6] * d.z, m[8] * d.x + m[9] * d.y + m[10] * d.z); };
const limb = g => -Math.sqrt(1 - 1 / (1 + g.sky.alt) ** 2); // height of the planet's edge, as a sine
const A = V3(), B = V3(), C = V3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), M4 = new THREE.Matrix4();
let G = null, view = null;

// --- the machine
const faces = e => e.fwd.y < -.5 ? LAB.low : 1; // a telescope under the station sees mostly the planet
export const scopeRate = g => g.st.eqs.reduce((a, e) => a + (e.type === 'telescope' && e.run && e.hp > 0 ? e.rate || 0 : 0), 0);
let tk = -1, nth = 0;
MACH.telescope = {
  size: [.85, .85, 2.3],
  want: () => true,
  run(S, e, dt) { if (S !== G?.st) return; if (tk !== S.time) { tk = S.time; nth = 0; } e.rate = (LAB.dark + (LAB.sun - LAB.dark) * S.sunI) * faces(e) * (nth++ ? LAB.more : 1); addData(G, e.rate * dt / 60); },
  use(g, e, r) {
    if (e.hp <= 0 || !e.on || !e.run) return { ...r, e: e.hp > 0 ? r.onoff : null, go: r.tog };
    return { s: `${(e.rate || 0).toFixed(1)} data per minute. ${faces(e) < 1 ? 'The planet blocks most of its view.' : g.st.sunI > .5 ? 'It collects more on the dark side.' : 'The sky is dark.'}`, e: 'Look through', go: () => openScope(g, e), f: r.onoff, go2: r.tog }; },
  // It follows one star, then turns slowly to the next. In sunlight it looks away from the Sun.
  anim(S, e, dt, t, r) {
    const p = e.p; if (!p.rot && !p.tube) return; if (!G || S !== G.st) return;
    if (view?.e === e) star2world(G, view.d, A); else if (S.sunI > .5) { A.copy(S.sunV).negate(); lift(e, A, .35); e.si = null; } else {
      if (e.si != null) star2world(G, CAT[e.si].d, A); if (e.si == null || t > e.sn || A.y < limb(G) + .12 || toLocal(e, A, B).z < .15) { e.sn = t + 24 + (e.id * 7 % 9); const from = e.sc = (e.sc ?? e.id) + 1; e.si = null; for (let i = 0; i < CAT.length; i++) { const k = 5 + (from * 7 + i) % (CAT.length - 5); /* never a guide star: finding those is the player's work */ star2world(G, CAT[k].d, A); if (A.y > limb(G) + .2 && toLocal(e, A, B).z > .2) { e.si = k; break; } } if (e.si == null) { A.set(0, 1, 0); lift(e, A, .35); } } }
    toLocal(e, A, B).normalize(); const tl = Math.acos(cl(B.z, -1, 1)); e.az ??= 0; e.tl ??= .5; let az = B.x * B.x + B.y * B.y > 1e-4 ? Math.atan2(B.y, B.x) + Math.PI / 2 : e.az, d = (az - e.az) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    if (view?.e === e) { e.az += d * (1 - Math.exp(-dt * 12)); e.tl = damp(e.tl, tl, 12, dt); e.va = e.vt = 0; } else { const go = .12 + .88 * r; e.va = damp(e.va || 0, cl(d * .9, -.32, .32) * go, 1.6, dt); e.vt = damp(e.vt || 0, cl((tl - e.tl) * .9, -.25, .25) * go, 1.6, dt); if (!e.run) { e.va = damp(e.va, 0, 3, dt); e.vt = damp(e.vt, 0, 3, dt); } e.az += e.va * dt; e.tl += e.vt * dt; }
    if (p.rot) p.rot.rotation.z = e.az; if (p.tube) p.tube.rotation.x = Math.min(e.tl, 1.45); if (p.lid) { e.lid = damp(e.lid ?? 0, e.run ? S.sunI > .5 ? .55 : 1 : 0, 2, dt); p.lid.rotation.x = -e.lid * 1.8; }
  },
  gone(S, e) { if (view?.e === e) closeScope(G, true); },
};
// Raises a direction above the mounting plane, so the tube stays clear of the hull.
const lift = (e, d, min) => { const z = d.dot(e.fwd); if (z < min) { d.addScaledVector(e.fwd, -z); if (d.lengthSq() < 1e-4) d.set(e.fwd.y, e.fwd.z, e.fwd.x).addScaledVector(e.fwd, -(e.fwd.y * e.fwd.x + e.fwd.z * e.fwd.y + e.fwd.x * e.fwd.z)); d.normalize().multiplyScalar(Math.sqrt(1 - min * min)).addScaledVector(e.fwd, min); } return d; };

// --- looking through it
const bad = g => Object.entries(g.ui.lamps || {}).filter(([, q]) => q.className === 'bad').map(([k]) => k);
function lens(e, o) { const p = e.p; if (p.tube && p.lens) { p.tube.updateWorldMatrix(true, false); return o.copy(p.lens).applyMatrix4(p.tube.matrixWorld); } return o.copy(e.pos).addScaledVector(e.fwd, 2.4); }
export function openScope(g, e) {
  if (view || !g.playing) return; const v = view = { e, k: 0, to: 1, d: V3(), u: V3(), vx: 0, vy: 0, fov: FOV, t: 0, lock: null, p: g.pl.p.clone(), hp: g.pl.hp, o2: g.pl.o2, bad: new Set(bad(g)), q0: g.cam.quaternion.clone(), f0: g.cam.fov, p0: g.cam.position.clone() };
  A.set(0, 0, 1); if (e.p.tube) { e.p.tube.updateWorldMatrix(true, false); A.transformDirection(e.p.tube.matrixWorld); } else A.copy(e.fwd); lift(e, A, .05); world2star(g, A, v.d).normalize();
  B.set(0, 1, 0).applyQuaternion(v.q0).addScaledVector(A, -B.dot(A)); if (B.lengthSq() < .01) B.set(1, 0, 0).applyQuaternion(v.q0).addScaledVector(A, -B.dot(A)); world2star(g, B.normalize(), v.u);
  g.pl.v.set(0, 0, 0); g.grab = { x: 0, y: 0, esc: () => leave(g) }; g.cine = v.c = { pos: V3(), look: V3(), up: V3(), fov: g.cam.fov }; const s = stars(g); s.visible = true; if (s.parent !== g.scene) g.scene.add(s); aim(g, v); face(g, v); g.ui.r.classList.add('look'); g.snd.play('lens');
}
function leave(g, why) { if (!view || !view.to) return; view.to = 0; view.lock = null; g.snd.play('lenso'); if (why) g.note('You stop looking through the telescope', why, 'bad'); }
export function closeScope(g, now) { if (!view) return; if (!now) return leave(g); view.el?.remove(); if (sky) sky.visible = false; g.sky.u.uZoom.value = 1; g.ui.r.classList.remove('look'); view.e.g.visible = true; view = null; g.grab = null; g.cine = null; }
export const scopeView = () => view;
// Moves the camera between the eyes of the player and the lens.
function aim(g, v) {
  const c = v.c, k = v.k * v.k * (3 - 2 * v.k); v.e.g.visible = v.k < .55; star2world(g, v.d, A); star2world(g, v.u, B); C.crossVectors(A, B).normalize(); M4.makeBasis(C, B, A.negate()); Q1.setFromRotationMatrix(M4); Q0.copy(v.q0).slerp(Q1, k);
  lens(v.e, c.pos).addScaledVector(A.set(0, 0, -1).applyQuaternion(Q1), .06).lerp(v.p0, 1 - k); c.look.set(0, 0, -1).applyQuaternion(Q0).multiplyScalar(20).add(c.pos); c.up.set(0, 1, 0).applyQuaternion(Q0); c.fov = Math.exp(Math.log(v.f0) * (1 - k) + Math.log(v.fov) * k);
}
function look(g, dt) {
  const v = view, P = g.pl, e = v.e, a = g.grab; v.t += dt; P.p.copy(v.p); P.v.set(0, 0, 0); v.k = cl(v.k + dt / (v.to ? IN : -.6), 0, 1); if (!v.to && v.k <= 0) return closeScope(g, true);
  if (v.to) { // danger ends the view
    const w = bad(g).find(k => !v.bad.has(k)); if (P.hp < v.hp - 1) leave(g, 'You are hurt.'); else if (w) leave(g, g.ui.lamps[w].textContent + '.'); else if (P.helmet && P.o2 < 45 && v.o2 >= 45) leave(g, 'Your suit is low on oxygen.'); else if (!e.run) leave(g, 'It has no power.'); else if (e.hp <= 0) leave(g, 'It is damaged.'); v.hp = Math.max(Math.min(v.hp, P.hp + 1), P.hp); for (const k of v.bad) if (!g.ui.lamps[k]) v.bad.delete(k);
    if (v.t > .3 && (g.edge.KeyE || g.edge.Escape)) leave(g); }
  // The mouse turns the tube slowly. A fast motion turns it faster and widens the view.
  const sp = Math.hypot(a.x, a.y) / Math.max(dt, .004), on = v.to && v.k > .7 ? .14 + .75 * sm(sp, .5, 5) : 0; v.vx = damp(v.vx, cl(a.x / dt * on, -1.1, 1.1), 7, dt); v.vy = damp(v.vy, cl(a.y / dt * on, -1.1, 1.1), 7, dt); a.x = a.y = 0;
  C.crossVectors(v.d, v.u); v.d.addScaledVector(C, v.vx * dt).addScaledVector(v.u, -v.vy * dt).normalize(); star2world(g, v.d, A); if (toLocal(e, A, B).z < TILT) { lift(e, A, TILT); world2star(g, A, v.d); v.vx *= .8; v.vy *= .8; } v.u.addScaledVector(v.d, -v.u.dot(v.d)).normalize();
  v.fov = damp(v.fov, FOV + (WIDE - FOV) * sm(Math.hypot(v.vx, v.vy), .10, .7), 3.2, dt); record(g, v, dt); aim(g, v); face(g, v);
}
// Hold the mouse button on a guide star to record it.
function record(g, v, dt) {
  const dark = g.sky.vis < .1; let n = null, best = .0125; v.msg = dark ? '' : 'The Sun is too bright. Wait for the dark side.'; if (dark && v.to && v.k >= 1) for (const s of GUIDE) { const a = s.d.angleTo(v.d); if (a < best) { best = a; n = s; } }
  if (n && star2world(g, n.d, A).y < limb(g)) n = null; if (n && (v.rt = (v.rt || 0) - dt) < 0) { v.rt = .25; lens(v.e, B).addScaledVector(A, .3); v.block = !!g.st.ray(B, A, 60, b => b.eq === v.e); } if (n && v.block) { v.msg = 'The station is in the way.'; n = null; }
  v.near = n; const L = v.lock, go = n && g.m.down && !g.sights.includes(n.n); if (go) { if (L?.s !== n) v.lock = { s: n, t: 0 }; const q = v.lock, o = q.t; q.t += dt; v.d.lerp(n.d, 1 - Math.exp(-dt * 1.2)).normalize(); if (Math.floor(o * 2.5) !== Math.floor(q.t * 2.5)) g.snd.play('ui'); if (q.t >= LAB.hold) { v.lock = null; g.sights.push(n.n); v.hit = { n: n.n, t: v.t }; addData(g, LAB.sight); g.snd.play('sight'); const c = g.sights.length; g.note(n.n + ' is recorded', `${LAB.sight} more data. ${c < DEPART.sights ? `${c} of ${DEPART.sights} sightings for the guidance computer.` : c === DEPART.sights ? 'The guidance computer has all the sightings it needs.' : 'An extra sighting.'}`, 'good'); g.ui.dirty = 1; g.saveGame(); } }
  else if (L) { L.t -= dt * 1.6; if (L.t <= 0) v.lock = null; }
}

// --- the stars that show only in this view. They keep their real places, so the constellations are right.
let sky = null;
function stars(g) {
  if (sky) return sky; const p = [], c = [], s = [], put = (d, mag, tint, size) => { const k = 11 * Math.pow(10, -.25 * mag); p.push(d.x, d.y, d.z); c.push(...tint.map(x => x * k)); s.push(size); }; for (const q of CAT) put(q.d, q.mag, TINT[q.c], 5.6 - q.mag * .72);
  // Faint stars, more of them along the galaxy, and three globular clusters: M4 beside Antares, M13, and M5.
  const R = rng(11), n = V3(.35, .8, .48).normalize(), d = V3(), K = ['o', 'w', 'w', 'b', 'b']; for (let i = 0; i < 9000; i++) { d.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1); if (d.lengthSq() > 1) { i--; continue; } d.normalize(); if (R() < .6) d.addScaledVector(n, -d.dot(n) * (.72 + .28 * R())).normalize(); put(d, 4.6 + 4.2 * Math.sqrt(R()), TINT[K[R() * 5 | 0]].map(x => x * 2), 1.7); }
  for (const [ra, dec, w] of [[245.9, -26.53, .30], [250.42, 36.46, .22], [229.64, 2.08, .22]]) { const o = place(ra, dec); for (let i = 0; i < 260; i++) { const r = w * D2R * .3 * Math.sqrt(-2 * Math.log(1 - R() * .995)) * (.35 + .65 * R()); d.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize().multiplyScalar(r).add(o).normalize(); put(d, 7.2 + 1.8 * R(), TINT.w, 1.3); } }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('aC', new THREE.Float32BufferAttribute(c, 3)); b.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1));
  sky = new THREE.Points(b, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uL: { value: 0 }, uH: { value: 720 } }, vertexShader: 'attribute vec3 aC; attribute float aS; uniform float uL,uH; varying vec3 vC; void main(){ vec3 d=normalize(mat3(modelMatrix)*position); vC=aC*smoothstep(uL,uL+.02,d.y); vec4 m=viewMatrix*vec4(cameraPosition+d*600.,1.); gl_Position=projectionMatrix*m; gl_PointSize=max(aS*uH/110.,2.); }', fragmentShader: 'varying vec3 vC; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); if(r>1.) discard; gl_FragColor=vec4(vC*(exp(-r*r*34.)*1.2+exp(-r*7.)*.09)*(1.-r),1.); }' }));
  sky.frustumCulled = false; sky.renderOrder = 940; sky.matrixAutoUpdate = false; return sky;
}

// --- the eyepiece: a printed reticle in SVG
const arc = f => { const a = Math.min(f, .9999) * Math.PI * 2, r = 46; return `M0 ${-r}A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`; };
function face(g, v) {
  if (!v.el) {
    let t = ''; for (let i = 0; i < 72; i++) { const a = i * 5 * D2R, r = i % 6 ? i % 2 ? 431 : 427 : 418; t += `M${(Math.sin(a) * R).toFixed(1)} ${(-Math.cos(a) * R).toFixed(1)}L${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`; } let c = ''; for (const s of [-1, 1]) { c += `M${s * 24} 0H${s * 300}M0 ${s * 24}V${s * 300}`; for (let i = 1; i < 8; i++) { const q = i % 2 ? 5 : 10, x = s * (24 + i * 36); c += `M${x} ${-q}v${q * 2}M${-q} ${x}h${q * 2}`; } }
    v.el = el('div', 'scope', `<svg viewBox="-500 -500 1000 1000"><g class="iris"><path class="mask" fill-rule="evenodd" d="M-6000 -6000H6000V6000H-6000ZM${R} 0A${R} ${R} 0 1 0 ${-R} 0A${R} ${R} 0 1 0 ${R} 0Z"/><circle r="${R}" class="rim"/></g><g class="ret"><path d="${t}"/><path d="${c}"/><circle r="150"/></g>${GUIDE.map(() => '<g class="gs"><path class="br" d="M-26 -14v-12h12M14 -26h12v12M26 14v12h-12M-14 26h-12v-12"/><path class="ck" d="M-9 0l7 8 14-19"/><path class="pt" d="M0 -13l8 14h-16z"/><text></text></g>').join('')}<path class="arc"/><text class="msg" y="236"></text><text class="msg b" y="264"></text></svg><div class="sl"></div><div class="sk"><span><kbd>Click</kbd>Hold on a guide star</span><span><kbd>Mouse</kbd>Turn the telescope</span><span><kbd>E</kbd>Leave</span></div>`);
    fixKeys(v.el); g.ui.r.prepend(v.el); const q = s => v.el.querySelector(s); v.dom = { iris: q('.iris'), ret: q('.ret'), arc: q('.arc'), msg: q('.msg'), sub: v.el.querySelectorAll('.msg')[1], list: q('.sl'), gs: [...v.el.querySelectorAll('.gs')].map(o => ({ o, x: o.querySelector('text'), pt: o.querySelector('.pt'), a: {} })) };
  }
  const o = v.dom, k = v.k * v.k * (3 - 2 * v.k), set = (n, a, s) => { const m = n.c_ ||= {}; if (m[a] !== s) { m[a] = s; n.setAttribute(a, s); } }, txt = (n, s) => { if (n.t_ !== s) n.textContent = n.t_ = s; }; set(o.iris, 'transform', `scale(${(1 + (1 - k) ** 1.5 * 2.4).toFixed(3)})`); const show = sm(v.k, .6, 1).toFixed(2); set(o.ret, 'opacity', show);
  // Guide stars: brackets on the star, or a pointer at the rim.
  star2world(g, v.d, A); star2world(g, v.u, B); C.crossVectors(A, B); const W = innerWidth, H = innerHeight, unit = 500 * H / Math.min(W, H) / Math.tan(v.c.fov * D2R / 2), lm = limb(g), dark = g.sky.vis < .1, used = []; let w = face.w ||= V3();
  GUIDE.forEach((s, i) => {
    const q = o.gs[i], have = g.sights.includes(s.n); star2world(g, s.d, w); const z = w.dot(A), x = w.dot(C), y = w.dot(B), hid = w.y < lm, X = x / Math.max(z, .01) * unit, Y = -y / Math.max(z, .01) * unit, inn = z > .2 && X * X + Y * Y < 380 * 380; let cls = 'gs' + (inn ? ' in' : ' out') + (have ? ' ok' : '') + (hid ? ' hid' : '') + (v.near === s ? ' on' : '') + (v.hit?.n === s.n && v.t - v.hit.t < 1 ? ' new' : ''); set(q.o, 'class', cls); set(q.o, 'opacity', dark ? show : (show * .35).toFixed(2));
    if (inn) { set(q.o, 'transform', `translate(${X.toFixed(1)} ${Y.toFixed(1)})`); set(q.x, 'x', '36'); set(q.x, 'y', '6'); set(q.x, 'text-anchor', 'start'); txt(q.x, hid ? s.n + ', behind the planet' : s.n); return; }
    const L = Math.hypot(x, y) || 1, a = Math.atan2(x / L, y / L), ux = x / L, uy = -y / L; let r = 402; for (const u of used) if (Math.abs(((a - u + 9.4248) % 6.2832) - 3.1416) < .22) r -= 34; used.push(a); set(q.o, 'transform', `translate(${(ux * r).toFixed(1)} ${(uy * r).toFixed(1)})`); set(q.pt, 'transform', `rotate(${(a / D2R).toFixed(1)})`);
    const side = ux > .3 ? -1 : ux < -.3 ? 1 : 0; set(q.x, 'x', side * 20 + ''); set(q.x, 'y', side ? '6' : uy > 0 ? '-20' : '32'); set(q.x, 'text-anchor', side < 0 ? 'end' : side ? 'start' : 'middle'); txt(q.x, `${s.n} ${Math.round(Math.acos(cl(z, -1, 1)) / D2R)}°${hid ? ', behind the planet' : ''}`);
  });
  set(o.arc, 'd', v.lock ? arc(v.lock.t / LAB.hold) : 'M0 0'); txt(o.msg, v.k < 1 ? '' : v.msg || (v.near ? g.sights.includes(v.near.n) ? 'You recorded this star' : v.lock ? 'Hold still' : keyText('Hold the mouse button to record it') : '')); let sub = ''; if (!dark && v.k >= 1) { const f = Math.floor(g.time); if (v.ds !== f) { v.ds = f; let q = 0; while (q < 600 && g.sky.visAt(g.time + q)) q += 2; v.dq = q; } sub = 'Dark in ' + mmss(v.dq); } txt(o.sub, sub);
  const l = `<h3>Telescope</h3><p>${g.sights.length < DEPART.sights ? `Record ${DEPART.sights} guide stars for the guidance computer.` : 'You have the sightings that you need.'}</p><table>${GUIDE.map(s => `<tr class="${g.sights.includes(s.n) ? 'ok' : ''}"><td>${s.n}</td><td>${g.sights.includes(s.n) ? 'Recorded' : ''}</td></tr>`).join('')}</table>`; if (v.lh !== l) o.list.innerHTML = v.lh = l; set(o.list, 'style', `opacity:${show}`);
}
SYS.push({
  id: 'telescope',
  reset(g) { G = g; },
  update(g, dt) { if (view) look(g, dt); },
  frame(g) { if (view && (!g.playing || g.ui.panel)) closeScope(g, true); if (view && sky) { sky.matrix.copy(M4.setFromMatrix3(g.sky.u.uStars.value)).transpose(); sky.matrixWorld.copy(sky.matrix); g.sky.u.uZoom.value = Math.max(1, 1700 / view.c.fov ** 2); sky.material.uniforms.uL.value = limb(g); sky.material.uniforms.uH.value = g.H || 720; } },
});
