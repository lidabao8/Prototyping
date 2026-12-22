import * as T from 'three';
import { SECTORS, TOTAL, startOf, sectorAt, DIFFICULTY } from './sectors.js';
import { Sky } from './sky.js';
import { Post } from './post.js';
import { Field, HAZE, HAZE_U } from './field.js';
import { Ship } from './ship.js';
import { Fx } from './fx.js';
import { Hazards } from './hazards.js';
import { Cockpit } from './cockpit.js';
import { Audio } from './audio.js';
import { Input, keyName } from './input.js';
import { UI, $, num } from './ui.js';
import { load, save } from './settings.js';
import { noise3 } from './noise.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { clamp, lerp } = T.MathUtils, ease = (k, dt) => 1 - Math.exp(-k * dt);
const { s: S, rec } = load();
const audio = new Audio(), input = new Input($('gl'), () => S);
let R, scene, cam, sky, post, field, ship, haz, deck, fx, sun, bounce, hemi, pmrem, envRT;
const env = { uSkyT: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uHaze: { value: 0.0008 }, uFar: { value: 1650 }, uDust: { value: new T.Color() }, uSunD: { value: V() } };

// Ship body. q: attitude. w: turn rates about its own axes (x pitch up, y yaw left, z roll left), rad/s.
// aL and aW hold what the thrusters did this frame, so that the jets you see match the motion.
const P = { p: V(), v: V(), q: new T.Quaternion(), w: V(), aL: V(), aW: V() };
const RCS_LIN = 84, RCS_ROT = [4.2, 4.2, 8.5];   // full-power accelerations: units/s2 and rad/s2
const C = { cq: new T.Quaternion(), pull: 0, fov: 62, trauma: 0, blend: 1, yaw: 0, pitch: 0, zoom: 1, sy: 0, sp: 0, sz: 1, view: '', p: V(), q: new T.Quaternion(), t: 0 }; // camera
const look = { a: 0, b: 0, t: 1 };
let state = 'load', time = 0, slow = 1, slowT = 0, run = null, dyn = 1, planetAng = 15, lag = { x: 0, y: 0 };
const t0 = V(), t1 = V(), t2 = V(), nose = V(), right = V(), up = V(), E = new T.Euler(0, 0, 0, 'YXZ'), Q = new T.Quaternion();
const HITS = [[0, 0, -6.6, 0.42], [0, 0, -4.8, 0.9], [0, 0, -2.6, 1.2], [0, 0, 0, 1.35], [0, 0, 2.4, 1.35], [1.65, 0, -0.6, 0.6], [-1.65, 0, -0.6, 0.6], [1.65, 0, 2.6, 0.6], [-1.65, 0, 2.6, 0.6], [0, 0, 5.2, 1.05]];

const game = {
  S, rec, audio, input, get run() { return run; },
  store() { save(S, rec); },
  applySettings,
  preview(i) { cut(() => resetWorld(i, true)); },
  fly(i) { audio.start(); audio.muffle(false); cut(() => startRun(i)); },
  pause() { if (state !== 'play') return; state = 'pause'; input.playing = false; audio.muffle(true); ui.pause(); },
  resume() { state = 'play'; input.playing = true; input.tap.clear(); last = 0; audio.muffle(false); ui.screen('play'); hudRefresh(); },
  toMenu() { if (run && !run.over) record(); cut(() => { run = null; ui.sel = Math.min(ui.sel ?? 0, rec.sector); resetWorld(ui.sel, true); state = 'menu'; input.playing = false; audio.muffle(false); audio.heat = 0; ui.menu(); }); },
};
const ui = new UI(game); window.roche = { game, P, C, get field() { return field; }, get run() { return run; }, get state() { return state; }, get ship() { return ship; }, get haz() { return haz; }, get deck() { return deck; }, get M() { return M; }, get post() { return post; }, get sun() { return sun; }, info: () => R.info.render, S, auto: false, dry: false, frame: (dt, n = 1) => { while (n--) frame(dt); } }; // small hook for automated tests
function cut(f) { $('cut').classList.add('on'); setTimeout(() => { f(); $('cut').classList.remove('on'); }, 290); }

// ---------------------------------------------------------------- set-up
async function boot() {
  try { R = new T.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance', stencil: false }); }
  catch { $('l-text').textContent = 'This game needs WebGL 2. Turn on hardware acceleration in the browser settings, then reload.'; return; }
  R.setPixelRatio(1); R.toneMapping = T.NoToneMapping; R.info.autoReset = false;
  R.shadowMap.type = T.PCFShadowMap;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(62, 1, 0.3, 2600); scene.add(cam);
  sun = new T.DirectionalLight(0xffffff, 4); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -115, right: 115, top: 115, bottom: -115, near: 1, far: 620 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.35;
  bounce = new T.DirectionalLight(0xffa27a, 0.7); hemi = new T.HemisphereLight(0x8890a8, 0x4a3430, 0.35); scene.add(sun, sun.target, bounce, bounce.target, hemi);
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: env, depthTest: false, depthWrite: false, vertexShader: 'varying vec3 w;void main(){vec4 v=inverse(projectionMatrix)*vec4(position.xy,1.,1.);w=transpose(mat3(viewMatrix))*(v.xyz/v.w);gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec3 w;${HAZE_U}${HAZE}void main(){gl_FragColor=vec4(mix(texture2D(uSkyT,gl_FragCoord.xy/uRes).rgb,veil(normalize(w)),veilAmt()),1.);}` }));
  back.frustumCulled = false; back.renderOrder = -100; scene.add(back); // the sky pass is drawn first, then used here and in the haze
  sky = new Sky(R); post = new Post(R); field = new Field(scene, env); pmrem = new T.PMREMGenerator(R);
  const steps = [function* () { yield* sky.build(); }, function* () { yield* field.build(); }, function* () { yield 'Fitting the ship'; ship = new Ship(scene, env); deck = new Cockpit(ship.body); yield 'Placing the wrecks'; haz = field.haz = new Hazards(scene, env); fx = new Fx(scene, env); yield 'Warming up the engines'; }];
  let n = 0; const paint = () => new Promise(r => { const c = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(c); r(); }, 0)); });
  for (const g of steps) for (const msg of g()) { $('l-text').textContent = msg; $('s-load').querySelector('i').style.width = Math.min(100, ++n / 13 * 100) + '%'; await paint(); }
  if (!matchMedia('(pointer:fine)').matches && matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch'), input.device = 'touch';
  addEventListener('touchstart', () => { document.body.classList.add('touch'); input.device = 'touch'; }, { once: true, passive: true });
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  applySettings(); ui.sel = rec.sector; resetWorld(rec.sector, true);
  frame(1 / 60, true); await paint();
  state = 'menu'; ui.menu(); requestAnimationFrame(loop);
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => audio.start(), { capture: true });
  $('b-end').onclick = giveUp;
  addEventListener('blur', () => game.pause());
  document.addEventListener('visibilitychange', () => { if (document.hidden) game.pause(); audio.apply(document.hidden && S.bgMute); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) game.pause(); [...$('rows').children].forEach(r => r.draw()); });
}

const ENERGY = { Mint: [[0.12, 1, 0.68], '#5ef0c0'], Yellow: [[1, 0.8, 0.08], '#ffd83d'], Blue: [[0.16, 0.5, 1], '#6fb4ff'], White: [[0.9, 0.95, 1], '#ffffff'] };
let shOld;
// The title screen always runs at full quality. Settings show your own choice, and so does the flight. (?plain turns this off.)
const show = () => !run && ui.cur !== 'settings' && !/[?&]plain/.test(location.search); let shown = null;
const gfx = () => show() ? { ...S, scale: (devicePixelRatio || 1) < 1.5 ? 150 : 125, aa: '4x', shadows: 'Ultra', rockDetail: 'Ultra', effects: 'High', rays: true, flare: true, bloom: Math.max(100, S.bloom) } : S;
function applySettings() {
  Object.assign(audio.vol, { master: S.master / 100, music: S.music / 100, effects: S.effectsVol / 100, ui: S.uiVol / 100 }); audio.apply();
  const D = document.documentElement; D.dataset.text = S.textSize; D.style.setProperty('--hs', S.hudScale / 100); D.style.setProperty('--ho', S.hudOpacity / 100);
  D.classList.toggle('contrast', S.contrast); const e = ENERGY[S.energyColour]; D.style.setProperty('--energy', e[1]); $('h-fps').hidden = S.fps === 'Off';
  if (field?.cellU) field.cellU.uCol.value.setRGB(...e[0]);
  if (!R) return; const G = gfx();
  const sh = { Off: 0, Low: 1024, High: 2048, Ultra: 4096 }[G.shadows];
  if (sh !== shOld) { const was = shOld; shOld = sh; R.shadowMap.enabled = !!sh; sun.castShadow = !!sh; if (sh) { sun.shadow.mapSize.set(sh, sh); sun.shadow.map?.dispose(); sun.shadow.map = null; } if (!sh !== !was) scene.traverse(o => o.material && (o.material.needsUpdate = true)); }
  const k = { Low: 0, Medium: 1, High: 2 }[G.effects]; if (fx) { fx.dg.instanceCount = [140, 320, 520][k]; fx.cloud.visible = k > 0; fx.cloud.geometry.instanceCount = [0, 18, 34][k]; }
  const u = post.u; u.bloom.value = G.bloom / 100; u.grain.value = G.grain ? 1 : 0; u.ca.value = G.aberration ? 1 : 0; u.gam.value = S.brightness / 100; u.flare.value = G.flare ? 1 : 0;
  if (ship && C.view !== S.view) setView(S.view);
  if (ship) setLook(look.a, look.b, look.t * look.t * (3 - 2 * look.t));
  resize();
}
const VIEWS = ['Chase', 'High', 'Nose', 'Cockpit'];
const inside = () => !!run && (C.view === 'Cockpit' || C.view === 'Nose');
function setView(v) { C.view = v; C.yaw = C.pitch = C.sy = C.sp = 0; C.zoom = C.sz = 1; if (run && state !== 'load') C.blend = 1; if (deck) deck.clock = 0; }
function resize() {
  if (!post) return; const G = gfx(), w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  let k = dpr * G.scale / 100 * dyn; const cap = Math.sqrt(4.2e6 / (w * h)); k = Math.min(k, cap * Math.max(1, G.scale / 100));
  R.setSize(Math.round(w * dpr), Math.round(h * dpr), false); post.size(w * k, h * k, { Off: 0, '2x': 2, '4x': 4 }[G.aa]); env.uRes.value.set(post.w, post.h); env.uSkyT.value = post.sky.texture;
  cam.aspect = w / h; $('marks').setAttribute('viewBox', `0 0 ${w} ${h}`);
}
addEventListener('resize', () => R && resize());

function bakeEnv() { sky.u.uDisc.value = 0; const n = pmrem.fromScene(sky.scene, 0, 0.1, 500); envRT?.dispose(); envRT = n; scene.environment = n.texture; sky.u.uDisc.value = 1; }
function setLook(a, b, t) {
  const A = SECTORS[a], B = SECTORS[b]; sky.setLook(A, B, t); field.setLook(A, B, t);
  env.uDust.value.setHex(A.dust).lerp(new T.Color(B.dust), t); env.uHaze.value = lerp(A.haze, B.haze, t) * (S.contrast ? 0.35 : 1); env.uSunD.value.copy(sky.u.uSun.value);
  sun.color.copy(sky.u.uSunCol.value); sun.intensity = lerp(A.sunPow, B.sunPow, t) * 1.5; ship.lamp.intensity = 110 + 260 * lerp(A.ice, B.ice, t);
}
function resetWorld(i, calm) {
  const d0 = startOf(i) + (calm ? 1200 : 0), D = DIFFICULTY[rec.diff];
  field.reset(d0, D, calm ? 7 + i : (Math.random() * 1e9) | 0, calm);
  field.line(d0, P.p); P.v.set(0, 0, -30); P.w.set(0, 0, 0); P.aL.set(0, 0, 0); P.aW.set(0, 0, 0); P.q.identity(); C.cq.identity(); C.pull = C.trauma = 0;
  M.i = M.t = 0; look.a = look.b = i; look.t = 1; setLook(i, i, 1); planetAng = SECTORS[i].planet; ship.root.visible = true; ship.resetTrails(); fx.P.forEach(k => (k.l = 0));
  sky.update(cam, planetAng, time, innerHeight); bakeEnv(); C.t = 0; slow = 1;
}

// ---------------------------------------------------------------- run
function startRun(i) {
  const D = DIFFICULTY[rec.diff]; resetWorld(i, false);
  run = { from: i, si: i, D, d0: startOf(i), hull: D.hull, energy: 100, lag: 100, score: 0, chain: 0, ct: 0, bestChain: 0, cells: 0, passes: 0, top: 0, t: 0, inv: 4, tide: 6, low: 0, hint: 0, ht: 0, th: CRUISE, thr: 0.8, boost: 0, out: 0, over: false, wasBoost: false, far: startOf(i), rcsUsed: 0 };
  // Start along the lane, with four seconds in which a hit does no damage
  field.line(startOf(i) + 90, t0).sub(P.p).normalize(); P.q.setFromUnitVectors(t1.set(0, 0, -1), t0); C.cq.copy(P.q); P.v.copy(t0).multiplyScalar(SECTORS[i].speed * 0.7); basis(); C.view = S.view; C.yaw = C.pitch = C.sy = C.sp = 0; C.zoom = C.sz = 1; C.blend = inside() ? 1 : 0; C.fv = ''; state = 'play'; input.playing = true; input.x = input.y = 0; input.tap.clear(); rec.runs++; game.store();
  ui.screen('play'); ui.hull(run.hull, D.hull); hudRefresh(); ui.title(SECTORS[i].name, SECTORS[i].note);
}
const mult = () => 1 + Math.min(7, Math.floor(run.chain / 4));
function link(n = 1) { run.chain += n; run.ct = 5; run.bestChain = Math.max(run.bestChain, mult()); }
function gain(n) { run.score += n * run.D.score; }
function shake(k) { C.trauma = Math.min(1, C.trauma + k); }

function basis() { nose.set(0, 0, -1).applyQuaternion(P.q); right.set(1, 0, 0).applyQuaternion(P.q); up.set(0, 1, 0).applyQuaternion(P.q); }
// Turn-rate commands that point the nose along `dir` and level the wings. Used by the lane-follow mode and the test pilot.
const qi = new T.Quaternion(), aim = V(), lev = V();
function pointAt(dir, k, o) { qi.copy(P.q).invert(); aim.copy(dir).applyQuaternion(qi); lev.set(0, 1, 0).applyQuaternion(qi); return o.set(Math.atan2(aim.y, Math.hypot(aim.x, aim.z)) * k, -Math.atan2(aim.x, -aim.z) * k, -Math.atan2(lev.x, lev.y) * k); }

const CRUISE = 0.54; // throttle that gives the normal speed of a sector
const look3 = V(), cmd = V(), fol = V(), al = V(), lat = V();
function step(dt) {
  const r = run, d = -P.p.z, { sec, i, t, start, extra, beyond } = sectorAt(Math.max(0, d)), live = !r.over;
  r.t += dt; const inT = clamp((r.t - 0.9) / 0.9, 0, 1), inv = S.invert ? -1 : 1, sens = S.sens / 100;
  const powered = r.energy > 0;
  // Throttle lever: stays where you leave it
  if (window.roche.auto) r.th = CRUISE; else if (live) { r.th = clamp(r.th + ((input.thrUp ? 1 : 0) - (input.thrDn ? 1 : 0)) * 0.55 * dt, 0, 1); if (input.full) r.th = 1; if (input.cut) r.th = 0; }
  const high = clamp((r.th - CRUISE) / (1 - CRUISE), 0, 1); if (high > 0.75 && !r.wasBoost && powered) { audio.boost(); shake(0.28); input.rumble(0.5, 160); r.wasBoost = true; } if (high < 0.5) r.wasBoost = false;
  field.lane(d + 60, t0); field.lane(d - 20, t1); const lane = t0.sub(t1).normalize(); r.away = lane.dot(nose) < 0.1;
  // Attitude. The stick asks for a turn rate; SAS holds it. With SAS off, the stick is raw torque and the ship keeps spinning.
  const auto = window.roche.auto; let ix = input.x * inT, iy = input.y * inT * inv, ir = input.r * inT, sx = input.tx * inT, sy = input.ty * inT, sz = input.tz * inT;
  if (auto) { field.line(d + 75, t1).sub(P.p).normalize(); pointAt(t1, 3.4, fol); field.line(d + 14, t1).sub(P.p); qi.copy(P.q).invert(); t1.applyQuaternion(qi); sx = clamp(t1.x / 8, -1, 1); sy = clamp(t1.y / 8, -1, 1); }
  cmd.set(-iy * 1.25, -ix * 1.25, -ir * 2.3).multiplyScalar(sens);
  if (auto) cmd.copy(fol).clampScalar(-1.25, 1.25);
  else if (S.sas === 'Follow lane') { pointAt(lane, 1.2, fol); if (Math.abs(ix) < 0.04) cmd.y = clamp(fol.y, -0.6, 0.6); if (Math.abs(iy) < 0.04) cmd.x = clamp(fol.x, -0.6, 0.6); if (Math.abs(ir) < 0.04) cmd.z = clamp(fol.z, -1, 1); }
  const stiff = 9 - S.smoothing * 0.055, sas = auto || S.sas !== 'Off';
  for (const [k, n] of [['x', 0], ['y', 1], ['z', 2]]) {
    const mx = powered ? RCS_ROT[n] : 0.7, raw = [-iy, -ix, -ir][n];
    let a = sas ? clamp((cmd[k] - P.w[k]) * stiff, -mx, mx) : raw * mx * 0.5; if (!sas && P.w[k] * a > 0 && Math.abs(P.w[k]) > 2.6) a = 0;
    P.w[k] += a * dt; P.aW[k] += a / mx * (powered ? 1 : 0.17) * dt;
  }
  const wl = P.w.length(); if (wl > 1e-6) { Q.setFromAxisAngle(t1.copy(P.w).divideScalar(wl), wl * dt); P.q.multiply(Q).normalize(); }
  basis();
  // Main engine: pushes along the nose only. Slide control on: the throttle is a speed to hold. Off: raw thrust.
  const cruise = sec.speed * r.D.speed * (1 + extra * 0.08), want = powered ? cruise * r.th / CRUISE : 0, helped = S.assist !== 'Off', vp = P.v.dot(nose);
  const am = !powered ? 0 : helped ? (vp < want ? Math.min((want - vp) * (1.1 + high * 0.6), 46 + high * 34) : 0) : r.th * 80; P.v.addScaledVector(nose, am * dt);
  // RCS translation: your arrow keys first, then the flight assist cancels the slide that is left over
  const amax = { Off: 40, Low: 34, Standard: 84, High: 130 }[S.assist] * (powered ? 1 : 0), man = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)); al.set(0, 0, 0);
  qi.copy(P.q).invert(); lat.copy(P.v).applyQuaternion(qi);
  if (amax) {
    if (helped) { const g = { Low: 1.5, Standard: 2.6, High: 4.2 }[S.assist]; al.x = (sx * 34 - lat.x) * g; al.y = (sy * 34 - lat.y) * g; const l = Math.hypot(al.x, al.y), mx = amax * (1 - high * 0.25); if (l > mx) { al.x *= mx / l; al.y *= mx / l; } }
    else { al.x = sx * amax; al.y = sy * amax; }
    if (sz) al.z = -sz * 40; else if (helped && vp > want) al.z = Math.min((vp - want) * 1.5, 68);
  }
  P.v.addScaledVector(right, al.x * dt).addScaledVector(up, al.y * dt).addScaledVector(nose, -al.z * dt); P.aL.addScaledVector(al, dt / RCS_LIN);
  r.slide = Math.hypot(lat.x, lat.y); if (live) r.energy = Math.max(0, r.energy - man * 1.6 * r.D.drain * dt); r.man = man; r.retro = al.z > 3; P.v.clampLength(0, 700);
  // Tides
  if (sec.tide && live) {
    const was = r.tide; r.tide -= dt; if (was > 2 && r.tide <= 2) { ui.call('Tide pulse, hold left', true); audio.tide(); }
    if (r.tide < 0) { const f = Math.sin(clamp(-r.tide / 2, 0, 1) * Math.PI); t1.set(0.92, -0.38, 0); P.v.addScaledVector(t1, 58 * f * dt); C.trauma = Math.max(C.trauma, 0.42 * f); if (r.tide < -2) r.tide = Math.max(6, 9 - extra); }
  }
  // Distance to the lane. The ship may leave it, but the energy cells are only there.
  field.lane(d, t1); t0.copy(P.p).sub(t1).setZ(0); const off = Math.hypot(t0.x, t0.y / 0.8); r.out = off > 230 ? off : 0;
  P.p.addScaledVector(P.v, dt);
  r.thr = !powered || r.th < 0.01 ? 0 : helped ? 0.1 + 0.35 * r.th + 0.55 * clamp(am / 50, 0, 1) : r.th; r.boost = powered ? high : 0; r.top = Math.max(r.top, P.v.length());
  if (!live) return;
  // Energy
  r.energy = Math.max(0, r.energy - (0.8 + 2.8 * Math.min(1, r.th / CRUISE) + 8.5 * high) * r.D.drain * dt * inT);
  // No energy: the ship coasts and can still hit things. A cell starts the engines again; after ten seconds the pilot may give up.
  if (r.energy <= 0) { if (!r.empty) { ui.call('Engines out', true); audio.warn(); } r.empty = (r.empty || 0) + dt; } else r.empty = 0;
  if (r.energy > 0 && r.energy < 22) { r.low -= dt; if (r.low <= 0) { audio.warn(); r.low = 2.4; } } else r.low = 0;
  if (-P.p.z > r.far) { gain((-P.p.z - r.far) * 0.5 * mult()); r.far = -P.p.z; }
  if (r.chain) { r.ct -= dt; if (r.ct <= 0) r.chain = 0; }
  // Cells
  for (const c of field.cells) { if (c.got || Math.abs(c.p.z - P.p.z) > 22) continue; const L = c.p.distanceTo(P.p); if (L < 17 || c.pull) { c.pull = (c.pull || 0) + dt; c.p.addScaledVector(P.v, dt).lerp(P.p, Math.min(1, dt / Math.max(dt, 0.33 - c.pull))); } /* moves with the ship, so it always arrives */ if (L < 5.6 || c.pull > 0.33) { c.got = 1; r.cells++; link(); gain(50 * c.val * mult()); r.energy = Math.min(100, r.energy + (c.val > 1 ? 11 : 3)); audio.collect(r.chain % 12, c.val > 1); fx.collect(P.p, P.v, c.val > 1 ? 26 : 9); r.glow = 1; } }
  // Rocks
  r.inv -= dt; r.scr = (r.scr || 0) - dt; const qs = P.q; let threat = 0;
  for (const k of field.rocks) {
    t0.copy(k.p).sub(P.p); const L = t0.length(); if (L > k.r * 1.35 + 14) continue;
    const s = field.surface(k, P.p) - 1.6; if (s < 40) { k.near = Math.min(k.near, s); threat = Math.max(threat, 1 - s / 14); }
    if (k.near < 5.5 && !k.done && t0.dot(P.v) < 0) { k.done = 1; const sp = P.v.length(); if (k.hit <= 0 && k.r > 2.2 && sp > 45 && r.inv < 0) { const q = 1 - Math.max(0, k.near) / 5.5; r.passes++; link(); gain((60 + 90 * q) * mult()); r.energy = Math.min(100, r.energy + 1.5); shake(0.1 + 0.16 * q); audio.pass(clamp(t0.dot(right) / 10, -1, 1), q); input.rumble(0.25 + q * 0.3, 110); ui.call(q > 0.75 ? 'Paint scraper' : 'Close pass'); } }
    for (const [x, y, z, rad] of HITS) {
      t1.set(x, y, z).applyQuaternion(qs).add(P.p); const pen = rad - field.surface(k, t1, null); if (pen <= 0) continue;
      const n = t2; field.surface(k, t1, n); P.p.addScaledVector(n, pen + 0.05); const vn = -(P.v.dot(n) - k.v.dot(n)); if (vn <= 0) break;
      P.v.addScaledVector(n, vn * 1.4); k.v.addScaledVector(n, -vn * Math.min(0.5, 14 / (k.r * k.r))); k.hit = 1; const at = t1.addScaledVector(n, -rad).clone(), nn = n.clone();
      if (strike(at, nn, vn, k.v)) return;
      break;
    }
  }
  if (hazards(dt)) return;
  r.threat = lerp(r.threat || 0, threat, ease(3, dt));
  // Gates and sectors
  const g = field.gates.find(g => !g.done && g.d <= -P.p.z); if (g) { g.done = 1; t0.copy(g.p).sub(P.p).setZ(0); if (t0.length() < 30) { r.hull = Math.min(r.D.hull, r.hull + 1); r.energy = Math.min(100, r.energy + 30); ui.hull(r.hull, r.D.hull); gain(500 * mult()); link(2); audio.gate(); r.shock = { p: g.p.clone(), t: 0 }; if (!S.flashes) r.flash = 0.25; ui.call('Relay reached, hull repaired'); } else ui.call('Relay missed', true); }
  if (i !== r.si) { r.si = i; rec.sector = Math.max(rec.sector, i); game.store(); look.a = look.b; look.b = i; look.t = 0; look.baked = 0; ui.title(sec.name, sec.note); r.tide = 6; }
  if (beyond && !r.past) { r.past = true; audio.gate(); ui.title('Past the limit', 'No pilot has a chart for this. The field gets denser until you stop.'); }
}

function giveUp() { if (run && !run.over && run.empty > 10) finish('energy'); }
function record() { const s = Math.round(run.score), b = rec.best[rec.diff] || 0; rec.far = Math.max(rec.far, -P.p.z); if (s > b) rec.best[rec.diff] = s; game.store(); return s > b; }
// Contact with something solid. n: surface normal at `at`, vn: closing speed, kv: speed of the other body. Returns true when the run ends.
function strike(at, nn, vn, kv, txt) {
  const r = run;
  if (vn < 13) { if (r.scr <= 0) { r.scr = 0.1; audio.scrape(); fx.sparks(at, nn, P.v, 14, 16); shake(0.12); input.rumble(0.3, 60); } return false; }
  t0.copy(at).sub(P.p).cross(nn).multiplyScalar(Math.min(0.5, vn * 0.008)); qi.copy(P.q).invert(); P.w.add(t0.applyQuaternion(qi)).clampLength(0, 3.2); /* an off-centre hit spins the ship */ fx.sparks(at, nn, kv.clone().addScaledVector(P.v, 0.4), 70, 34); fx.dustPuff(at, nn, kv, 16, 2.6);
  return hurt(vn > 75 * r.D.speed ? 2 : 1, vn, txt);
}
function hurt(dmg, vn, txt) {
  const r = run; if (r.inv > 0) return false;
  r.hull -= dmg; r.inv = 1.3; r.chain = 0; ui.hull(Math.max(0, r.hull), r.D.hull); shake(0.55 + vn * 0.005); audio.hit(clamp(vn / 80, 0.2, 1)); input.rumble(1, 320); r.dmg = 1; r.hitFx = 1; slow = 0.2; slowT = 0.09;
  if (r.hull <= 0) { finish('hull', vn, txt); return true; } ui.call(r.hull === 1 ? 'Last hull plate' : dmg > 1 ? 'Two plates lost' : 'Hull hit', true); return false;
}
// After the pilot ends the run, the dead ship still bounces off what it meets
function drift(dt) {
  P.p.addScaledVector(P.v, dt); P.v.multiplyScalar(Math.exp(-0.5 * dt)); if (!ship.root.visible) return;
  const push = (gap, n, rad) => { const pen = rad - gap; P.p.addScaledVector(n, pen + 0.05); const vn = -P.v.dot(n); if (vn > 0) P.v.addScaledVector(n, vn * 1.4); };
  for (const [x, y, z, rad] of HITS) {
    hp.set(x, y, z).applyQuaternion(P.q).add(P.p);
    for (const k of field.rocks) if (k.p.distanceTo(hp) < k.r * 1.35 + rad) { const g = field.surface(k, hp); if (g < rad) { field.surface(k, hp, hn); return push(g, hn, rad); } }
    for (const h of haz.list) if (h.p.distanceTo(hp) < h.R + 14) { const g = haz.surface(h, hp, hn, hv); if (g < rad) return push(g, hn, rad); }
  }
}
const lp = V(), hv = V(), hn = V(), hp = V();
// Wrecks, vents, mines and arcs
function hazards(dt) {
  const r = run; r.hazard = false;
  for (const h of haz.list) {
    const L = h.p.distanceTo(P.p);
    if (h.k === 'vent') { const f = haz.push(h, P.p); if (f > 0.02) { P.v.addScaledVector(h.dir, 95 * f * dt); C.trauma = Math.max(C.trauma, 0.34 * f); r.hazard = true; } continue; }
    if (h.k === 'mine') {
      if (!h.arm && L < 62) { h.arm = 0.001; if (h.p.z < P.p.z) audio.warn(); }
      if (h.arm) { h.arm += dt; r.hazard = true; if (L > 1) h.v.lerp(hv.copy(P.p).sub(h.p).multiplyScalar(20 / L), ease(3, dt)); if (L < 9 || h.arm > 3.2) { h.gone = 1; fx.explode(h.p, hv.copy(h.v)); audio.explode(); shake(clamp(1 - L / 60, 0, 0.7)); if (L < 15) { hv.copy(P.p).sub(h.p).normalize(); P.v.addScaledVector(hv, 26); if (hurt(1, 45, 'A mine broke the last plate. Go around a mine at more than 45 m, or be gone before it closes in.')) return true; } continue; } }
    }
    if (L > h.R + 14) continue; if (h.k !== 'mine') r.hazard = true;
    if (haz.arcDist(h, P.p) < 3.6 && r.inv <= 0) { r.energy = Math.max(0, r.energy - 15); if (!S.flashes) r.flash = 0.2; fx.sparks(P.p, nose, P.v, 60, 40, [3, 2.4, 7]); if (hurt(1, 40, 'An arc broke the last plate. The arc flickers before it fires: wait, or fly past a pylon.')) return true; ui.call('Arc hit, energy lost', true); }
    for (const [x, y, z, rad] of HITS) {
      hp.set(x, y, z).applyQuaternion(P.q).add(P.p); const pen = rad - haz.surface(h, hp, hn, hv); if (pen <= 0) continue;
      P.p.addScaledVector(hn, pen + 0.05); const vn = hv.dot(hn) - P.v.dot(hn); if (vn <= 0) break; P.v.addScaledVector(hn, vn * 1.35); h.hit = 1;
      if (strike(hp.clone().addScaledVector(hn, -rad), hn.clone(), vn, hv.clone(), vn * 3 > 200 ? null : 'The last plate broke against a wreck. Watch how it turns, then pass behind the part that moves away.')) return true; break;
    }
  }
  return false;
}
function finish(why, vn, txt) {
  const r = run; r.over = true; r.endT = 0; const isBest = record(), d = -P.p.z, nm = r.past ? 'past the limit' : SECTORS[r.si].at;
  if (why === 'hull') { fx.explode(P.p, t0.copy(P.v).multiplyScalar(0.35)); audio.explode(); shake(1); ship.root.visible = false; r.shock = { p: P.p.clone(), t: 0 }; if (!S.flashes) r.flash = 0.22; slow = 0.16; slowT = 0.55; P.v.multiplyScalar(0.3); input.rumble(1, 700); }
  r.res = { title: why === 'hull' ? `Lost ${nm}` : `Adrift ${nm}`, why: why === 'hull' ? txt || (vn * 3 > 200 ? `The last plate broke in a ${Math.round(vn * 3)} m/s impact. Lower the throttle earlier: a slower ship turns in less space.` : 'The last plate broke. Relay gates repair one plate each if you fly through the middle.') : 'The energy ran out. High throttle burns it fast, and the cells are only in the lane.',
    score: r.score, isBest, from: r.from, si: r.si, d, stats: [['Distance', `${((d - r.d0) * 0.003).toFixed(1)} km`], ['Cells', num(r.cells)], ['Close passes', num(r.passes)], ['Best multiplier', `×${Math.max(1, r.bestChain)}`], ['Top speed', `${num(r.top * 3)} m/s`]] };
}

// ---------------------------------------------------------------- camera, HUD, frame
// Title screen: the ship flies a list of maneuvers. Its engine and jets fire for the motion that you see.
const sm = (s, a = 0, b = 1) => { const x = clamp((s - a) / (b - a), 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }, TAU = Math.PI * 2;
const SHOW = [ // [seconds, s => { yaw, pitch, roll, x, y: offset from the path, v: speed, thr }], s from 0 to 1
  [3.5, s => ({ roll: -0.5 * Math.sin(s * TAU), x: 5 * Math.sin(s * TAU) })],
  [3.2, s => ({ roll: TAU * sm(s), y: 2.5 * Math.sin(s * Math.PI) })],                                                  // barrel roll
  [10, s => ({ yaw: Math.PI * (sm(s, 0.03, 0.26) + sm(s, 0.6, 0.84)), v: 28 - 20 * sm(s, 0.28, 0.6) + 26 * sm(s, 0.86, 1), thr: s > 0.29 && s < 0.59 ? 1 : s > 0.86 ? 1 : 0 })], // flip and burn, then flip back
  [6, s => ({ x: 7 * (sm(s, 0, 0.25) - 2 * sm(s, 0.33, 0.62) + sm(s, 0.72, 1)), y: 3 * Math.sin(sm(s) * TAU), v: 30, thr: 0.15 })], // slides on the jets alone
  [4.6, s => ({ pitch: TAU * sm(s), thr: 0 })],                                                                         // end over end
  [5.5, s => ({ roll: -2 * TAU * sm(s), x: 6 * Math.sin(sm(s) * TAU), y: 5 * (1 - Math.cos(sm(s) * TAU)), v: 34, thr: 0.8 })], // corkscrew
  [6, s => { const k = sm(s, 0, 0.3) - sm(s, 0.68, 1); return { yaw: -1.25 * k, roll: 0.55 * k, pitch: 0.2 * k, x: -5 * Math.sin(s * Math.PI), thr: 0 }; }], // broadside drift
];
const M = { i: 0, t: 0, thr: 0.4, boost: 0 }, mq = new T.Quaternion(), qe = new T.Quaternion(), md = V();
function menuFlight(dt) {
  if ((M.t += dt) > SHOW[M.i][0]) { M.t = 0; M.i = (M.i + 1) % SHOW.length; }
  const o = { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, v: 28, thr: 0.4, ...(S.calm ? {} : SHOW[M.i][1](M.t / SHOW[M.i][0])) }, d = -P.p.z;
  // Path: speed along the line, plus the offset
  field.line(d + 12, md).sub(field.line(d - 12, t1)).normalize(); field.line(d, t0); t0.x += o.x; t0.y += o.y; t0.sub(P.p).setZ(0).multiplyScalar(2.2).addScaledVector(md, o.v).sub(P.v).multiplyScalar(2.4).clampLength(0, 36); P.v.addScaledVector(t0, dt); P.p.addScaledVector(P.v, dt);
  qi.copy(P.q).invert(); t0.applyQuaternion(qi); if (t0.z < 0 && o.thr) t0.z = 0; P.aL.addScaledVector(t0, dt / 30); M.thr = o.thr; M.boost = o.thr > 0.9 ? 0.6 : 0; // the engine does the forward push
  // Attitude: along the path, plus the maneuver
  m4.lookAt(t1.set(0, 0, 0), md, t2.set(0, 1, 0)); mq.setFromRotationMatrix(m4).multiply(qe.setFromEuler(E.set(o.pitch, o.yaw, o.roll, 'YXZ'))); qe.copy(P.q).invert().multiply(mq); if (qe.w < 0) qe.set(-qe.x, -qe.y, -qe.z, -qe.w); fol.set(qe.x, qe.y, qe.z).multiplyScalar(2 * 5);
  for (const [k, n] of [['x', 0], ['y', 1], ['z', 2]]) { const a = clamp((fol[k] - P.w[k]) * 9, -RCS_ROT[n], RCS_ROT[n]); P.w[k] += a * dt; P.aW[k] += a / RCS_ROT[n] * dt; }
  const wl = P.w.length(); if (wl > 1e-6) P.q.multiply(Q.setFromAxisAngle(t1.copy(P.w).divideScalar(wl), wl * dt)).normalize();
}
const mP = V(), mQ = new T.Quaternion(), m4 = new T.Matrix4(), cP = V(), cQ = new T.Quaternion();
function orbit(dt) { // menu shot: low behind the left engine, with the planet beyond
  field.line(-P.p.z, lp).lerp(P.p, 0.4); // the camera follows the path more than the ship, so that slides are visible
  C.t += dt; const a = -0.98 + Math.sin(C.t * 0.11) * (S.calm ? 0.2 : 0.42), wide = cam.aspect > 1; const R0 = wide ? 23 : 30; mP.set(Math.sin(a) * R0, 3.2 + Math.sin(C.t * 0.13) * 1.2, Math.cos(a) * R0).add(lp);
  t0.copy(lp); t1.copy(lp).sub(mP).setY(0).normalize(); t2.set(-t1.z, 0, t1.x); t0.addScaledVector(t2, wide ? -5.6 : 0); t0.y += wide ? 0.4 : -3; m4.lookAt(mP, t0, t1.set(0, 1, 0)); mQ.setFromRotationMatrix(m4);
}
function chase(dt) {
  const v = C.view, io = inside(), k0 = ease(14, dt), L = input.look; C.yaw -= L.x * (io ? 1.1 : 1.9); C.pitch -= L.y * (io ? 0.9 : 1.4); C.zoom = clamp(C.zoom * 1.12 ** L.zoom, io ? 0.45 : 0.55, io ? 1.25 : 2.4); L.x = L.y = L.zoom = 0;
  if (io) C.yaw = clamp(C.yaw, -2.2, 2.2); else if (Math.abs(C.yaw) > Math.PI) { const w = Math.sign(C.yaw) * 2 * Math.PI; C.yaw -= w; C.sy -= w; } C.pitch = clamp(C.pitch, io ? -1.1 : -1.45, io ? 1.1 : 1.45);
  C.sy += (C.yaw - C.sy) * k0; C.sp += (C.pitch - C.sp) * k0; C.sz += (C.zoom - C.sz) * k0;
  if (io) { // fixed to the ship; the head moves a little under acceleration
    cQ.copy(P.q); const s = deck.sway, a = S.calm ? 0 : 0.022; s.lerp(t0.set(-P.aL.x * a, -P.aL.y * a, -P.aL.z * a + run.boost * a * 1.6), ease(5, dt)); if (v === 'Cockpit') cP.copy(deck.root.position).add(s); else cP.set(0, 0.1, -8.1); cP.applyQuaternion(P.q).add(P.p); C.cq.copy(P.q);
    cQ.multiply(Q.setFromEuler(E.set(C.sp + (v === 'Cockpit' ? -0.03 : 0), C.sy, 0))); const cr = SECTORS[run.si].speed * run.D.speed, f = (v === 'Cockpit' ? S.cockFov : S.fov) * C.sz + (S.calm ? 0 : clamp((P.v.length() - cr) / cr, 0, 1) * 6); C.fov += (clamp(f, 25, 115) - C.fov) * (C.fv === v ? ease(6, dt) : 1); C.fv = v; return;
  }
  const calm = S.calm, hi = v === 'High', dist = C.sz * (hi ? 1.25 : 1) * { Close: 12, Standard: 14.5, Far: 20 }[S.camDist] * (cam.aspect < 0.8 ? 1.35 : 1);
  if (S.camMode === 'Level') { if (Math.abs(nose.y) < 0.985) lev.set(0, 1, 0); else lev.set(0, 1, 0).applyQuaternion(C.cq); m4.lookAt(aim.set(0, 0, 0), nose, lev); Q.setFromRotationMatrix(m4); C.cq.slerp(Q, ease(6, dt)); } else C.cq.slerp(P.q, ease(7, dt));
  const sp = P.v.length(), acc = run.boost; C.pull += ((calm ? 0 : acc * 3.6 - (run.retro ? 1.8 : 0)) - C.pull) * ease(2.6, dt);
  cQ.copy(C.cq); cQ.multiply(Q.setFromEuler(E.set(C.sp, C.sy, 0))); cP.set(P.w.y * 0.6, dist * (hi ? 0.62 : 0.29) - P.w.x * 0.5, dist + C.pull).applyQuaternion(cQ).add(P.p); cQ.multiply(Q.setFromEuler(E.set(hi ? -0.36 : -0.075, 0, 0)));
  const cr = SECTORS[run.si].speed * run.D.speed, f = S.fov + (calm ? 0 : clamp((sp - cr) / cr, -0.4, 1) * 17); C.fov += (Math.min(f, 118) - C.fov) * (C.fv === v ? ease(3, dt) : 1); C.fv = v;
}
function camera(dt) {
  if (!run) { orbit(dt); cam.position.copy(mP); cam.quaternion.copy(mQ); cam.fov = 46; }
  else {
    if (!run.over || ship.root.visible) chase(dt); else { if (inside()) { C.view = 'Chase'; cQ.copy(P.q); cP.set(0, 4.5, 15).applyQuaternion(cQ).add(P.p); C.fov = S.fov; } cP.addScaledVector(P.v, dt * 0.6); }
    if (C.blend < 1) { // launch shot: from the side of the nose, round to the chase position
      C.blend = Math.min(1, C.blend + dt / (S.calm ? 0.6 : 2.1)); const e = C.blend, s = e * e * e * (e * (e * 6 - 15) + 10), a = lerp(2.5, 0, s), D0 = lerp(9.5, cP.distanceTo(P.p), s);
      t0.set(Math.sin(a) * D0, lerp(0.4, cP.y - P.p.y, s), Math.cos(a) * D0).add(P.p); m4.lookAt(t0, P.p, t1.set(0, 1, 0)); mQ.setFromRotationMatrix(m4); const w = clamp((s - 0.55) / 0.45, 0, 1), ww = w * w * (3 - 2 * w); cam.position.copy(t0).lerp(cP, ww); cam.quaternion.copy(mQ).slerp(cQ, ww); cam.fov = lerp(48, C.fov, s);
    } else { cam.position.copy(cP); cam.quaternion.copy(cQ); cam.fov = C.fov; }
    C.trauma = Math.max(0, C.trauma - dt * 1.25); const k = (S.calm ? 0 : S.shake / 100), a = (C.trauma ** 2 + run.boost * 0.012) * k, n = (o, f) => noise3(time * f, o, 3.7), io = inside();
    if (a > 0) { E.set(n(1, 17) * a * 0.075, n(2, 16) * a * 0.075, n(3, 14) * a * 0.12); if (io) { E.x *= 0.5; E.y *= 0.5; E.z *= 0.35; } cam.quaternion.multiply(Q.setFromEuler(E)); cam.position.addScaledVector(t0.set(n(4, 19), n(5, 21), 0).applyQuaternion(cam.quaternion), a * (io ? 0.05 : 1.6)); }
  }
  const ck = !!run && C.view === 'Cockpit' && C.blend >= 1 && ship.root.visible; deck.root.visible = ck; ship.ext.visible = !ck; ship.uIn.value = ck ? 1 : 0; cam.near = ck ? 0.08 : 0.3; document.body.classList.toggle('cockpit', ck && Math.abs(C.sy) < 0.6 && C.sp < 0.35);
  if (cam.aspect < 0.9) cam.fov = Math.min(88, cam.fov * 1.18);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const proj = (v, o) => { o.copy(v).project(cam); o.x = (o.x * 0.5 + 0.5) * innerWidth; o.y = (0.5 - o.y * 0.5) * innerHeight; return o; };
const kn = (...a) => a.map(k => keyName(S.keys[k])).join(' '), say = o => () => { const d = input.device === 'mouse' && S.steer !== 'Mouse' ? 'keys' : input.device; return (o[d] || o.keys)(); };
const r0 = () => run.view0 ??= C.view;
const HINTS = [
  [say({ touch: () => 'Drag on the left side to turn', pad: () => 'Left stick: pitch and yaw', mouse: () => 'Move the mouse to turn', keys: () => `${kn('up', 'down')} pitch, ${kn('left', 'right')} yaw, ${kn('rollL', 'rollR')} roll` }), () => Math.hypot(input.x, input.y) > 0.4],
  [say({ touch: () => 'The arrow buttons slide the ship', pad: () => 'Right stick: slide. Shoulder buttons: roll', keys: () => 'Arrow keys slide the ship with the RCS jets' }), () => run.man > 0.4],
  [say({ touch: () => 'View changes the camera. Drag on the right side to turn it.', pad: () => 'Y changes the camera. The directional pad turns it.', keys: () => `${kn('view')} changes the camera. Drag with the mouse to turn it.` }), () => C.view !== r0() || Math.abs(C.yaw) > 0.2],
  [() => `The ${{ Mint: 'green', Yellow: 'yellow', Blue: 'blue', White: 'white' }[S.energyColour]} cells are fuel. Follow the line.`, () => run.cells > 3],
  [say({ touch: () => 'Faster and Slower move the throttle', pad: () => 'A raises the throttle, B lowers it', keys: () => `${kn('boost')} raises the throttle, ${kn('brake')} lowers it` }), () => Math.abs(run.th - CRUISE) > 0.1],
  [() => 'High throttle burns more energy. Without energy the engines stop.', () => false],
];
function hudRefresh() { ui.redraw(); ui.last = {}; }
const warns = [...document.querySelectorAll('.warn')], vis = (e, on) => { if (e.v !== on) { e.v = on; e.style.visibility = on ? 'visible' : 'hidden'; } };
function hud(dt) {
  const r = run, d = -P.p.z, sp = P.v.length(), low = r.energy < 22;
  ui.t('h-score', num(r.score)); ui.t('h-speed', String(Math.round(sp * 3))); ui.t('h-sas', S.sas === 'Off' ? 'SAS off' : 'SAS'); $('h-sas').classList.toggle('off', S.sas === 'Off'); ui.t('h-enum', String(Math.ceil(r.energy))); ui.t('h-elab', r.empty ? 'No energy' : low ? 'Energy low' : 'Energy');
  ui.st('h-en', 'transform', `scaleX(${(r.energy / 100).toFixed(3)})`); r.lag = r.lag > r.energy ? Math.max(r.energy, r.lag - dt * 26) : r.energy; ui.st('h-elag', 'transform', `scaleX(${(r.lag / 100).toFixed(3)})`); $('cluster').classList.toggle('low', low);
  ui.st('h-thr', 'transform', `scaleY(${r.th.toFixed(3)})`); ui.t('h-tnum', `Throttle ${Math.round(r.th * 100)}%`);
  $('h-chain').classList.toggle('on', r.chain > 0); if (r.chain) { $('h-chain').lastElementChild.textContent = `×${mult()}`; $('h-chain').firstElementChild.style.transform = `scaleX(${(r.ct / 5).toFixed(2)})`; }
  ui.st('h-mark', 'left', (clamp(d / TOTAL, 0, 1) * 100).toFixed(1) + '%'); const c = sectorAt(d); ui.t('h-sector', r.out ? `Lane ${num(r.out * 3)} m away, no cells here` : r.away ? 'Wrong way, turn around' : c.beyond ? `Past the limit by ${num((d - TOTAL) * 0.003)} km` : c.sec.name);
  const k = ease(8, dt); lag.x += (P.w.y * 13 - lag.x) * k; lag.y += (P.w.x * 10 - lag.y) * k; if (!S.calm) $('cluster').style.translate = `${lag.x.toFixed(1)}px ${lag.y.toFixed(1)}px`;
  const E0 = $('b-end'), give = r.empty > 10 && !r.over; if (E0.on !== give) { E0.on = give; E0.classList.toggle('on', give); } if (give) { const t = { touch: 'Tap here to end the run', pad: 'Press X to end the run' }[input.device] || 'Press Enter to end the run'; if (E0.textContent !== t) E0.textContent = t; }
  // Nose cross, path dot
  const on = C.blend > 0.9 && !r.over; $('marks').style.opacity = on ? 1 : 0;
  if (on) {
    proj(t0.copy(P.p).addScaledVector(nose, 170), t0); proj(t1.copy(P.v).normalize().multiplyScalar(170).add(P.p), t1); $('m-nose').setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); vis($('m-nose'), t0.z < 1); vis($('m-vel'), t1.z < 1); vis($('m-line'), t0.z < 1 && t1.z < 1); const v = $('m-vel'), l = $('m-line'); v.setAttribute('cx', t1.x.toFixed(1)); v.setAttribute('cy', t1.y.toFixed(1)); l.setAttribute('x1', t0.x); l.setAttribute('y1', t0.y); l.setAttribute('x2', t1.x); l.setAttribute('y2', t1.y);
    let n = 0; if (S.markers) for (const q of [...haz.list.filter(h => h.arm), ...field.rocks]) { if (n > 2) break; t0.copy(q.p).sub(P.p); t1.copy(P.v).sub(q.v); const vv = t1.lengthSq(), tt = t0.dot(t1) / vv; if (tt < 0.12 || tt > 1.7) continue; t2.copy(t1).multiplyScalar(tt).sub(t0); if (t2.length() > (q.r || 16) * 0.95 + 2.5) continue; const D = q.p.distanceTo(cam.position); proj(q.p, t1); if (t1.z > 1) continue; const e = warns[n++]; e.setAttribute('cx', t1.x.toFixed(1)); e.setAttribute('cy', t1.y.toFixed(1)); e.setAttribute('r', Math.min(innerHeight * 0.7, (q.r || 3) * 1.12 / D / Math.tan(cam.fov * 0.00873) * innerHeight / 2 + 4).toFixed(1)); e.style.opacity = clamp(1.7 - tt, 0.25, 1); } warns.forEach((e, i) => vis(e, i < n));
    const g = field.gate, G = $('m-gate'); if (g && g.d - d < 1200) { proj(g.p, t0); if (t0.z > 1) t0.x = innerWidth - t0.x; t0.x = clamp(t0.x, 40, innerWidth - 40); t0.y = clamp(t0.y, 60, innerHeight - 150); G.setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); const tx = `Relay ${num((g.d - d) * 3)} m`; if (G.tx !== tx) G.lastElementChild.textContent = G.tx = tx; vis(G, true); } else vis(G, false);
    // Arrow to the next cell when it is out of view
    let best = r.out ? { p: field.lane(d + 120, lp) } : null, bd = r.out ? 0 : 420; for (const q of field.cells) { const z = P.p.z - q.p.z; if (z > 25 && z < bd) { bd = z; best = q; } } const M = $('m-cell'); let show = false;
    if (best) { t0.copy(best.p).project(cam); lev.copy(best.p).applyMatrix4(cam.matrixWorldInverse); if (lev.z > 0) t0.set(lev.x * 9, lev.y * 9, 2); if (t0.z > 1 || Math.abs(t0.x) > 0.96 || Math.abs(t0.y) > 0.96) { const a = Math.atan2(-t0.y * innerHeight, t0.x * innerWidth), R0 = Math.min(innerWidth, innerHeight) * 0.3; M.setAttribute('transform', `translate(${innerWidth / 2 + Math.cos(a) * R0} ${innerHeight / 2 + Math.sin(a) * R0}) rotate(${a * 57.3 + 90})`); show = true; } } vis(M, show);
  }
  if (S.hints && rec.runs <= 3 && r.from === 0 && !r.over) { const h = HINTS[r.hint]; r.ht += dt; if (!h || r.ht < 0) ui.hint(''); else if (r.t > 4.3) { if (!r.hs) { r.hs = r.ht; ui.hint(h[0]()); } if ((h[1]() && r.ht - r.hs > 1.6) || r.ht - r.hs > 7) { r.hint++; r.hs = 0; r.ht = -3; ui.hint(''); } } } else if ($('h-hint').classList.contains('on')) ui.hint('');
}

function frame(dt, paused) {
  if (!paused) {
    time += dt; slowT -= dt; if (slowT < 0) slow = Math.min(1, slow + dt * (run?.over ? 0.8 : 7)); const g = dt * slow;
    if (run) {
      const n = Math.max(1, Math.ceil(g / (1 / 110))); for (let i = 0; i < n; i++) { if (run.over) drift(g / n); else step(g / n); }
      if (run.over) { run.endT += dt; run.thr = run.boost = 0; if (run.endT > (ship.root.visible ? 0.6 : 2.5) && state === 'play') { state = 'end'; input.playing = false; audio.muffle(true); ui.end(run.res); } }
    } else menuFlight(g);
    basis(); ship.root.position.copy(P.p); ship.root.quaternion.copy(P.q);
    if (g > 0) { P.aL.divideScalar(g); P.aW.divideScalar(g); }
    camera(g || 1e-5);
    if (look.t < 1) { look.t = Math.min(1, look.t + dt / 5); const s = look.t * look.t * (3 - 2 * look.t); setLook(look.a, look.b, s); const q = Math.floor(look.t * 3); if (q > look.baked) { look.baked = q; sky.update(cam, planetAng, time, post.h); bakeEnv(); } }
    const s = sectorAt(Math.max(0, -P.p.z)), nx = SECTORS[Math.min(5, s.i + 1)].planet, pa = s.i === 5 ? lerp(41, 47, s.t) : lerp(s.sec.planet, nx, s.t); planetAng += (pa - planetAng) * ease(0.8, dt);
    cam.getWorldDirection(look3); field.update(g, P.p, cam.position, time, { Low: 0.55, Medium: 0.8, High: 1.1, Ultra: 2 }[gfx().rockDetail] * 1.2, P.v, look3);
    haz.update(g, P.p, cam.position, time);
    ship.update(g, time, { thrust: run ? run.thr : M.thr, boost: run ? run.boost : M.boost, dead: !!run?.over, a: P.aL, w: P.aW }, cam); fx.update(g, cam.position, P.v, time); P.aL.set(0, 0, 0); P.aW.set(0, 0, 0);
    if (deck.root.visible) { ship.engineLight.intensity = 0; const g0 = field.gate; deck.update(dt, { input, thr: run.thr, boost: run.boost, throttle: run.th, retro: run.retro, q: P.q, v: P.v, speed: P.v.length(), slide: run.slide || 0, relay: g0 ? g0.d + P.p.z : null, sas: S.sas, jets: ship.jt.array, level: ship.level, energy: run.energy, energyCol: ENERGY[S.energyColour][1], hull: run.hull, hullMax: run.D.hull, sector: s.beyond ? 'Past the limit' : s.sec.name, tide: !!s.sec.tide && run.tide < 2, hazard: run.hazard }); }
    if (run) hud(dt);
    // Follow light
    const sd = sky.u.uSun.value; t0.copy(P.p).addScaledVector(nose, 62); const tx = 230 / (shOld || 1024); t0.set(Math.round(t0.x / tx) * tx, Math.round(t0.y / tx) * tx, Math.round(t0.z / tx) * tx); sun.target.position.copy(t0); sun.position.copy(t0).addScaledVector(sd, 320);
    t1.copy(sky.u.uCen.value).normalize(); bounce.target.position.copy(P.p); bounce.position.copy(P.p).addScaledVector(t1, 100); bounce.intensity = 0.35 + planetAng * 0.022;
    const r = run, u = post.u, sp = P.v.length(); u.time.value = time % 100;
    if (r) { for (const [k, f] of [['dmg', 2.2], ['flash', 3], ['hitFx', 3.2]]) r[k] = Math.max(0, (r[k] || 0) - dt * f); u.dmg.value = r.over ? 0 : Math.max(r.dmg * (S.flashes ? 0.4 : 1), r.hull === 1 ? 0.16 + 0.06 * Math.sin(time * 5) : 0); u.flash.value = r.flash; u.caHit.value = S.aberration ? r.hitFx + r.boost * 0.12 : 0;
      if (r.shock) { r.shock.t += dt * slow; proj(r.shock.p, t0); const q = r.shock.t; u.shock.value.set(t0.x / innerWidth, 1 - t0.y / innerHeight, q * 1.5, t0.z < 1 && !S.calm ? Math.max(0, 1 - q / 0.9) : 0); if (q > 1) r.shock = null; } else u.shock.value.w = 0; } else { u.dmg.value = u.flash.value = u.caHit.value = u.shock.value.w = 0; }
    u.blur.value = r && !S.calm ? S.blur / 100 * clamp((sp - 60) / 130, 0, 1) * 0.22 * (deck.root.visible ? 0 : Math.max(0, 1 - Math.hypot(C.sy, C.sp) * 1.6)) : 0; t0.copy(P.v).normalize().multiplyScalar(500).add(cam.position).project(cam); u.cen.value.set(clamp(t0.x * 0.5 + 0.5, 0, 1), clamp(t0.y * 0.5 + 0.5, 0, 1));
    t0.copy(cam.position).addScaledVector(sd, 1000); t1.copy(t0).applyMatrix4(cam.matrixWorldInverse); t0.project(cam); const o = Math.max(Math.abs(t0.x), Math.abs(t0.y)); u.sun.value.set(t0.x * 0.5 + 0.5, t0.y * 0.5 + 0.5, t1.z < 0 ? clamp((1.5 - o) / 0.5, 0, 1) : 0);
    audio.engine(state === 'play' && !(r && r.over), r ? r.thr : 0.4, r ? r.boost : 0, sp, Math.abs(P.w.y)); audio.rcs(state === 'play' && !(r && r.over) ? ship.level : 0); if (r) audio.heat += ((r.over ? 0 : clamp(0.16 + r.si * 0.09 + mult() * 0.05 + (r.threat || 0) * 0.35, 0, 1)) - audio.heat) * ease(0.5, dt);
  }
  if (window.roche.dry) return;
  if (shown !== show()) { shown = show(); dyn = ceil = 1; acc = cnt = good = 0; applySettings(); }
  const u = post.u, dm = { settings: 1, help: 1, pause: 0.55, end: 0.45 }[ui.cur] || 0; u.dim.value += (dm - u.dim.value) * ease(9, 1 / 60); u.expo.value = 1; R.info.reset();
  sky.update(cam, planetAng, time, post.h); post.render(sky, scene, cam, { rays: gfx().rays });
}

let last = 0, acc = 0, cnt = 0, good = 0, ceil = 1, fT = 0, fN = 0;
function loop(now) {
  requestAnimationFrame(loop); if (!last) { last = now; return; }
  const cap = state === 'pause' || state === 'menu' && ui.cur !== 'menu' ? 30 : S.fpsCap === 'None' ? 999 : +S.fpsCap, el = now - last; if (el < 1000 / cap - 2.5) return; last = now; const dt = Math.min(0.05, el / 1000);
  input.poll(dt);
  if (state === 'play' && input.sas) { S.sas = S.sas === 'Off' ? 'Hold' : 'Off'; game.store(); audio.ok(); ui.call(S.sas === 'Off' ? 'SAS off, rotation is free' : 'SAS on'); }
  if (state === 'play' && input.view) { S.view = VIEWS[(VIEWS.indexOf(C.view) + 1) % VIEWS.length]; setView(S.view); game.store(); audio.move(); ui.call(S.view + ' view'); }
  if (state === 'play' && input.quit) giveUp();
  if (state === 'play' && input.center) { C.yaw = C.pitch = 0; C.zoom = 1; }
  if (state !== 'play') input.look.x = input.look.y = input.look.zoom = 0;
  if (state === 'play') { if (input.pause) game.pause(); } else for (const n of input.nav) ui.nav({ a: 'a', b: 'b', start: 'start', lb: 'lb', rb: 'rb', up: 'up', down: 'down', left: 'left', right: 'right' }[n]);
  frame(dt, state === 'pause');
  fT += el; fN++; if (fT > 500) { if (S.fps === 'On') $('h-fps').textContent = `${Math.round(fN / fT * 1000)} fps, ${post.w} by ${post.h}`; fT = fN = 0; }
  if (shown && S.dynres && state === 'menu' && el < 900) { acc += el; if (++cnt >= 24) { if (acc / cnt > 42 && dyn > 0.4) { dyn = Math.max(0.4, dyn - 0.2); resize(); } acc = cnt = 0; } } // a slow computer still gets a smooth title screen
  else if (state === 'play' && S.dynres && el < 400) { // dynamic resolution
    acc += el; if (++cnt >= 60) { const av = acc / cnt, want = 1000 / Math.min(60, cap); acc = cnt = 0; if (av > want * 1.22 && dyn > 0.5) { ceil = dyn - 0.05; dyn = Math.max(0.5, dyn - 0.12); good = 0; resize(); } else if (av < want * 1.08 && dyn < ceil && ++good > 8) { dyn = Math.min(ceil, dyn + 0.06); good = 0; resize(); } }
  } else if (!S.dynres && dyn < 1) { dyn = ceil = 1; resize(); }
}
boot();
