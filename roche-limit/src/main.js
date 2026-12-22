import * as T from 'three';
import { SECTORS, TOTAL, startOf, sectorAt, DIFFICULTY } from './sectors.js';
import { Sky } from './sky.js';
import { Post } from './post.js';
import { Field, HAZE, HAZE_U } from './field.js';
import { Ship } from './ship.js';
import { Fx } from './fx.js';
import { Audio } from './audio.js';
import { Input, keyName } from './input.js';
import { UI, $, num } from './ui.js';
import { load, save } from './settings.js';
import { noise3 } from './noise.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { clamp, lerp } = T.MathUtils, ease = (k, dt) => 1 - Math.exp(-k * dt);
const { s: S, rec } = load();
const audio = new Audio(), input = new Input($('gl'), () => S);
let R, scene, cam, sky, post, field, ship, fx, sun, bounce, hemi, pmrem, envRT;
const env = { uSkyT: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uHaze: { value: 0.0008 }, uFar: { value: 1650 }, uDust: { value: new T.Color() }, uSunD: { value: V() } };

// Ship body. q: attitude. w: turn rates about its own axes (x pitch up, y yaw left, z roll left), rad/s.
// aL and aW hold what the thrusters did this frame, so that the jets you see match the motion.
const P = { p: V(), v: V(), q: new T.Quaternion(), w: V(), aL: V(), aW: V() };
const RCS_LIN = 84, RCS_ROT = [4.2, 4.2, 8.5];   // full-power accelerations: units/s2 and rad/s2
const C = { cq: new T.Quaternion(), pull: 0, fov: 62, trauma: 0, blend: 1, p: V(), q: new T.Quaternion(), t: 0 }; // camera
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
const ui = new UI(game); window.roche = { game, P, C, get field() { return field; }, get run() { return run; }, get state() { return state; }, get ship() { return ship; }, info: () => R.info.render, S, auto: false, dry: false, frame: (dt, n = 1) => { while (n--) frame(dt); } }; // small hook for automated tests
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
  const steps = [function* () { yield* sky.build(); }, function* () { yield* field.build(); }, function* () { yield 'Fitting the ship'; ship = new Ship(scene, env); fx = new Fx(scene, env); yield 'Warming up the engines'; }];
  let n = 0; const paint = () => new Promise(r => { const c = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(c); r(); }, 0)); });
  for (const g of steps) for (const msg of g()) { $('l-text').textContent = msg; $('s-load').querySelector('i').style.width = Math.min(100, ++n / 13 * 100) + '%'; await paint(); }
  if (!matchMedia('(pointer:fine)').matches && matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch'), input.device = 'touch';
  addEventListener('touchstart', () => { document.body.classList.add('touch'); input.device = 'touch'; }, { once: true, passive: true });
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  applySettings(); ui.sel = rec.sector; resetWorld(rec.sector, true);
  frame(1 / 60, true); await paint();
  state = 'menu'; ui.menu(); requestAnimationFrame(loop);
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => audio.start(), { capture: true });
  addEventListener('blur', () => game.pause());
  document.addEventListener('visibilitychange', () => { if (document.hidden) game.pause(); audio.apply(document.hidden && S.bgMute); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) game.pause(); [...$('rows').children].forEach(r => r.draw()); });
}

const ENERGY = { Mint: [[0.12, 1, 0.68], '#5ef0c0'], Yellow: [[1, 0.8, 0.08], '#ffd83d'], Blue: [[0.16, 0.5, 1], '#6fb4ff'], White: [[0.9, 0.95, 1], '#ffffff'] };
let shOld;
function applySettings() {
  Object.assign(audio.vol, { master: S.master / 100, music: S.music / 100, effects: S.effectsVol / 100, ui: S.uiVol / 100 }); audio.apply();
  const D = document.documentElement; D.dataset.text = S.textSize; D.style.setProperty('--hs', S.hudScale / 100); D.style.setProperty('--ho', S.hudOpacity / 100);
  D.classList.toggle('contrast', S.contrast); const e = ENERGY[S.energyColour]; D.style.setProperty('--energy', e[1]); $('h-fps').hidden = S.fps === 'Off';
  if (field?.cellU) field.cellU.uCol.value.setRGB(...e[0]);
  if (!R) return;
  const sh = { Off: 0, Low: 1024, High: 2048, Ultra: 4096 }[S.shadows];
  if (sh !== shOld) { shOld = sh; R.shadowMap.enabled = !!sh; sun.castShadow = !!sh; if (sh) { sun.shadow.mapSize.set(sh, sh); sun.shadow.map?.dispose(); sun.shadow.map = null; } scene.traverse(o => o.material && (o.material.needsUpdate = true)); }
  const k = { Low: 0, Medium: 1, High: 2 }[S.effects]; if (fx) { fx.dg.instanceCount = [140, 320, 520][k]; fx.cloud.visible = k > 0; fx.cloud.geometry.instanceCount = [0, 18, 34][k]; }
  const u = post.u; u.bloom.value = S.bloom / 100; u.grain.value = S.grain ? 1 : 0; u.ca.value = S.aberration ? 1 : 0; u.gam.value = S.brightness / 100; u.flare.value = S.flare ? 1 : 0;
  if (ship) setLook(look.a, look.b, look.t * look.t * (3 - 2 * look.t));
  resize();
}
function resize() {
  if (!post) return; const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  let k = dpr * S.scale / 100 * dyn; const cap = Math.sqrt(4.2e6 / (w * h)); k = Math.min(k, cap * Math.max(1, S.scale / 100));
  R.setSize(Math.round(w * dpr), Math.round(h * dpr), false); post.size(w * k, h * k, { Off: 0, '2x': 2, '4x': 4 }[S.aa]); env.uRes.value.set(post.w, post.h); env.uSkyT.value = post.sky.texture;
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
  look.a = look.b = i; look.t = 1; setLook(i, i, 1); planetAng = SECTORS[i].planet; ship.root.visible = true; ship.resetTrails(); fx.P.forEach(k => (k.l = 0));
  sky.update(cam, planetAng, time, innerHeight); bakeEnv(); C.t = 0; slow = 1;
}

// ---------------------------------------------------------------- run
function startRun(i) {
  const D = DIFFICULTY[rec.diff]; resetWorld(i, false);
  run = { from: i, si: i, D, d0: startOf(i), hull: D.hull, energy: 100, lag: 100, score: 0, chain: 0, ct: 0, bestChain: 0, cells: 0, passes: 0, top: 0, t: 0, inv: 0, tide: 6, low: 0, hint: 0, ht: 0, thr: 0.8, boost: 0, out: 0, over: false, wasBoost: false, far: startOf(i), rcsUsed: 0 };
  P.v.set(0, 0, -SECTORS[i].speed * 0.7); C.blend = 0; state = 'play'; input.playing = true; input.x = input.y = 0; input.tog = false; input.tap.clear(); rec.runs++; game.store();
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

const cmd = V(), fol = V(), al = V(), lat = V();
function step(dt) {
  const r = run, d = -P.p.z, { sec, i, t, start, extra, beyond } = sectorAt(Math.max(0, d)), live = !r.over;
  r.t += dt; const inT = clamp((r.t - 0.9) / 0.9, 0, 1), inv = S.invert ? -1 : 1, sens = S.sens / 100;
  const powered = r.energy > 0, brake = input.brake && powered, boost = input.boost && powered && !brake && inT > 0;
  if (boost && !r.wasBoost) { audio.boost(); shake(0.28); input.rumble(0.5, 160); } r.wasBoost = boost;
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
  // Main engine: pushes along the nose only
  const cruise = sec.speed * r.D.speed * (1 + extra * 0.08), want = !powered ? 0 : cruise * (boost ? 1.8 : brake ? 0.42 : 1), helped = S.assist !== 'Off', vp = P.v.dot(nose);
  const am = powered && !brake && vp < want ? Math.min((want - vp) * (boost ? 1.7 : 1.1), boost ? 80 : 46) : 0; P.v.addScaledVector(nose, am * dt);
  // RCS translation: your arrow keys first, then the flight assist cancels the slide that is left over
  const amax = { Off: 40, Low: 34, Standard: 84, High: 130 }[S.assist] * (powered ? 1 : 0), man = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)); al.set(0, 0, 0);
  qi.copy(P.q).invert(); lat.copy(P.v).applyQuaternion(qi);
  if (amax) {
    if (helped) { const g = { Low: 1.5, Standard: 2.6, High: 4.2 }[S.assist]; al.x = (sx * 34 - lat.x) * g; al.y = (sy * 34 - lat.y) * g; const l = Math.hypot(al.x, al.y), mx = boost ? amax * 0.75 : amax; if (l > mx) { al.x *= mx / l; al.y *= mx / l; } }
    else { al.x = sx * amax; al.y = sy * amax; }
    if (sz) al.z = -sz * 40; else if (brake && vp > want) al.z = Math.min((vp - want) * 1.8, 72); else if (helped && vp > want && !boost) al.z = Math.min((vp - want) * 0.9, 40);
  }
  P.v.addScaledVector(right, al.x * dt).addScaledVector(up, al.y * dt).addScaledVector(nose, -al.z * dt); P.aL.addScaledVector(al, dt / RCS_LIN);
  r.slide = Math.hypot(lat.x, lat.y); if (live) r.energy = Math.max(0, r.energy - man * 1.6 * r.D.drain * dt); r.man = man;
  // Tides
  if (sec.tide && live) {
    const was = r.tide; r.tide -= dt; if (was > 2 && r.tide <= 2) { ui.call('Tide pulse, hold left', true); audio.tide(); }
    if (r.tide < 0) { const f = Math.sin(clamp(-r.tide / 2, 0, 1) * Math.PI); t1.set(0.92, -0.38, 0); P.v.addScaledVector(t1, 58 * f * dt); C.trauma = Math.max(C.trauma, 0.42 * f); if (r.tide < -2) r.tide = Math.max(6, 9 - extra); }
  }
  // Lane edge
  field.lane(d, t1); t0.copy(P.p).sub(t1).setZ(0); const off = Math.hypot(t0.x, t0.y / 0.8); r.out = off > 175 ? r.out + dt : 0; if (off > 165) P.v.addScaledVector(t0.normalize(), -(off - 165) * 1.5 * dt);
  P.p.addScaledVector(P.v, dt);
  r.thr = !powered || brake ? 0 : 0.3 + 0.7 * clamp(am / 40, 0, 1); r.boost = boost ? 1 : 0; r.top = Math.max(r.top, P.v.length());
  if (!live) return;
  // Energy
  r.energy = Math.max(0, r.energy - (3.6 + (boost ? 8.5 : 0) - (brake ? 0.8 : 0) + (r.out > 0.4 ? 9 : 0)) * r.D.drain * dt * inT);
  if (r.energy <= 0 && !r.dead) { r.dead = true; ui.call('Engines out', true); audio.warn(); } if (r.energy > 0) r.dead = false;
  if (r.energy > 0 && r.energy < 22) { r.low -= dt; if (r.low <= 0) { audio.warn(); r.low = 2.4; } } else r.low = 0;
  if (!powered && P.v.length() < 17) return finish('energy');
  if (-P.p.z > r.far) { gain((-P.p.z - r.far) * 0.5 * mult()); r.far = -P.p.z; }
  if (r.chain) { r.ct -= dt; if (r.ct <= 0) r.chain = 0; }
  // Cells
  for (const c of field.cells) { if (c.got || Math.abs(c.p.z - P.p.z) > 22) continue; const L = c.p.distanceTo(P.p); if (L < 17) c.p.lerp(P.p, ease(4 + (17 - L) * 1.2, dt)); if (L < 5.6) { c.got = 1; r.cells++; link(); gain(50 * c.val * mult()); r.energy = Math.min(100, r.energy + (c.val > 1 ? 11 : 3)); audio.collect(r.chain % 12, c.val > 1); fx.collect(P.p, P.v, c.val > 1 ? 26 : 9); r.glow = 1; } }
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
      if (vn < 13) { if (r.scr <= 0) { r.scr = 0.1; audio.scrape(); fx.sparks(at, nn, P.v, 14, 16); shake(0.12); input.rumble(0.3, 60); } break; }
      t0.set(at.x - P.p.x, at.y - P.p.y, at.z - P.p.z).cross(nn).multiplyScalar(Math.min(0.5, vn * 0.008)); qi.copy(P.q).invert(); P.w.add(t0.applyQuaternion(qi)).clampLength(0, 3.2); /* an off-centre hit spins the ship */ fx.sparks(at, nn, k.v.clone().addScaledVector(P.v, 0.4), 70, 34); fx.dustPuff(at, nn, k.v, 16, 2.6);
      if (r.inv <= 0) { const dmg = vn > 75 * r.D.speed ? 2 : 1; r.hull -= dmg; r.inv = 1.3; r.chain = 0; ui.hull(Math.max(0, r.hull), r.D.hull); shake(0.55 + vn * 0.005); audio.hit(clamp(vn / 80, 0.2, 1)); input.rumble(1, 320); r.dmg = 1; r.hitFx = 1; slow = 0.2; slowT = 0.09; if (r.hull <= 0) return finish('hull', vn); ui.call(r.hull === 1 ? 'Last hull plate' : dmg > 1 ? 'Two plates lost' : 'Hull hit', true); }
      break;
    }
  }
  r.threat = lerp(r.threat || 0, threat, ease(3, dt));
  // Gates and sectors
  const g = field.gates.find(g => !g.done && g.d <= -P.p.z); if (g) { g.done = 1; t0.copy(g.p).sub(P.p).setZ(0); if (t0.length() < 30) { r.hull = Math.min(r.D.hull, r.hull + 1); r.energy = Math.min(100, r.energy + 30); ui.hull(r.hull, r.D.hull); gain(500 * mult()); link(2); audio.gate(); r.shock = { p: g.p.clone(), t: 0 }; if (!S.flashes) r.flash = 0.25; ui.call('Relay reached, hull repaired'); } else ui.call('Relay missed', true); }
  if (i !== r.si) { r.si = i; rec.sector = Math.max(rec.sector, i); game.store(); look.a = look.b; look.b = i; look.t = 0; look.baked = 0; ui.title(sec.name, sec.note); r.tide = 6; }
  if (beyond && !r.past) { r.past = true; audio.gate(); ui.title('Past the limit', 'No pilot has a chart for this. The field gets denser until you stop.'); }
}

function record() { const s = Math.round(run.score), b = rec.best[rec.diff] || 0; rec.far = Math.max(rec.far, -P.p.z); if (s > b) rec.best[rec.diff] = s; game.store(); return s > b; }
function finish(why, vn) {
  const r = run; r.over = true; r.endT = 0; const isBest = record(), d = -P.p.z, nm = r.past ? 'past the limit' : SECTORS[r.si].at;
  if (why === 'hull') { fx.explode(P.p, t0.copy(P.v).multiplyScalar(0.35)); audio.explode(); shake(1); ship.root.visible = false; r.shock = { p: P.p.clone(), t: 0 }; if (!S.flashes) r.flash = 0.22; slow = 0.16; slowT = 0.55; P.v.multiplyScalar(0.3); input.rumble(1, 700); }
  r.res = { title: why === 'hull' ? `Lost ${nm}` : `Adrift ${nm}`, why: why === 'hull' ? (vn * 3 > 200 ? `The last plate broke in a ${Math.round(vn * 3)} m/s impact. Brake earlier: a slower ship turns in less space.` : 'The last plate broke. Relay gates repair one plate each if you fly through the middle.') : 'The energy ran out. Save boost for open space, and follow the lines of cells.',
    score: r.score, isBest, from: r.from, si: r.si, d, stats: [['Distance', `${((d - r.d0) * 0.003).toFixed(1)} km`], ['Cells', num(r.cells)], ['Close passes', num(r.passes)], ['Best multiplier', `×${Math.max(1, r.bestChain)}`], ['Top speed', `${num(r.top * 3)} m/s`]] };
}

// ---------------------------------------------------------------- camera, HUD, frame
function menuFlight(dt) { const d = -P.p.z; field.line(d + 26, t0).sub(P.p).normalize(); P.v.lerp(t0.multiplyScalar(26), ease(1.5, dt)); P.p.addScaledVector(P.v, dt); t1.copy(P.v).normalize(); pointAt(t1, 0.9, fol); fol.z = clamp(fol.z, -0.3, 0.3);
  for (const [k, n] of [['x', 0], ['y', 1], ['z', 2]]) { const a = clamp((fol[k] - P.w[k]) * 4, -0.9, 0.9); P.w[k] += a * dt; P.aW[k] += a / RCS_ROT[n] * dt; } const wl = P.w.length(); if (wl > 1e-6) P.q.multiply(Q.setFromAxisAngle(t1.copy(P.w).divideScalar(wl), wl * dt)).normalize(); }
const mP = V(), mQ = new T.Quaternion(), m4 = new T.Matrix4(), cP = V(), cQ = new T.Quaternion();
function orbit(dt) { // menu shot: low behind the left engine, with the planet beyond
  C.t += dt; const a = -0.98 + Math.sin(C.t * 0.1) * 0.2, wide = cam.aspect > 1; const R0 = wide ? 17 : 24; mP.set(Math.sin(a) * R0, 3.2 + Math.sin(C.t * 0.13) * 1.2, Math.cos(a) * R0).add(P.p);
  t0.copy(P.p); t1.copy(P.p).sub(mP).setY(0).normalize(); t2.set(-t1.z, 0, t1.x); t0.addScaledVector(t2, wide ? -5.2 : 0); t0.y += wide ? 0.4 : -3; m4.lookAt(mP, t0, t1.set(0, 1, 0)); mQ.setFromRotationMatrix(m4);
}
function chase(dt) {
  const calm = S.calm, dist = { Close: 12, Standard: 14.5, Far: 20 }[S.camDist] * (cam.aspect < 0.8 ? 1.35 : 1);
  if (S.camMode === 'Level') { if (Math.abs(nose.y) < 0.985) lev.set(0, 1, 0); else lev.set(0, 1, 0).applyQuaternion(C.cq); m4.lookAt(aim.set(0, 0, 0), nose, lev); Q.setFromRotationMatrix(m4); C.cq.slerp(Q, ease(6, dt)); } else C.cq.slerp(P.q, ease(7, dt));
  const sp = P.v.length(), acc = run.boost ? 1 : 0; C.pull += ((calm ? 0 : acc * 3.6 - (input.brake ? 1.8 : 0)) - C.pull) * ease(2.6, dt);
  cQ.copy(C.cq); cP.set(P.w.y * 0.6, dist * 0.29 - P.w.x * 0.5, dist + C.pull).applyQuaternion(cQ).add(P.p); cQ.multiply(Q.setFromEuler(E.set(-0.075, 0, 0)));
  const cr = SECTORS[run.si].speed * run.D.speed, f = S.fov + (calm ? 0 : clamp((sp - cr) / cr, -0.4, 1) * 17); C.fov += (f - C.fov) * ease(3, dt);
}
function camera(dt) {
  if (!run) { orbit(dt); cam.position.copy(mP); cam.quaternion.copy(mQ); cam.fov = 46; }
  else {
    if (!run.over || ship.root.visible) chase(dt); else { cP.addScaledVector(P.v, dt * 0.6); }
    if (C.blend < 1) { // launch shot: from the side of the nose, round to the chase position
      C.blend = Math.min(1, C.blend + dt / (S.calm ? 0.6 : 2.1)); const e = C.blend, s = e * e * e * (e * (e * 6 - 15) + 10), a = lerp(2.5, 0, s), D0 = lerp(9.5, cP.distanceTo(P.p), s);
      t0.set(Math.sin(a) * D0, lerp(0.4, cP.y - P.p.y, s), Math.cos(a) * D0).add(P.p); m4.lookAt(t0, P.p, t1.set(0, 1, 0)); mQ.setFromRotationMatrix(m4); const w = clamp((s - 0.55) / 0.45, 0, 1), ww = w * w * (3 - 2 * w); cam.position.copy(t0).lerp(cP, ww); cam.quaternion.copy(mQ).slerp(cQ, ww); cam.fov = lerp(48, C.fov, s);
    } else { cam.position.copy(cP); cam.quaternion.copy(cQ); cam.fov = C.fov; }
    C.trauma = Math.max(0, C.trauma - dt * 1.25); const k = (S.calm ? 0 : S.shake / 100), a = (C.trauma ** 2 + (run.boost ? 0.012 : 0)) * k, n = (o, f) => noise3(time * f, o, 3.7);
    if (a > 0) { E.set(n(1, 17) * a * 0.075, n(2, 16) * a * 0.075, n(3, 14) * a * 0.12); cam.quaternion.multiply(Q.setFromEuler(E)); cam.position.addScaledVector(t0.set(n(4, 19), n(5, 21), 0).applyQuaternion(cam.quaternion), a * 1.6); }
  }
  if (cam.aspect < 0.9) cam.fov = Math.min(88, cam.fov * 1.18);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const proj = (v, o) => { o.copy(v).project(cam); o.x = (o.x * 0.5 + 0.5) * innerWidth; o.y = (0.5 - o.y * 0.5) * innerHeight; return o; };
const kn = (...a) => a.map(k => keyName(S.keys[k])).join(' '), say = o => () => { const d = input.device === 'mouse' && S.steer !== 'Mouse' ? 'keys' : input.device; return (o[d] || o.keys)(); };
const HINTS = [
  [say({ touch: () => 'Drag on the left side to turn', pad: () => 'Left stick: pitch and yaw', mouse: () => 'Move the mouse to turn', keys: () => `${kn('up', 'down')} pitch, ${kn('left', 'right')} yaw, ${kn('rollL', 'rollR')} roll` }), () => Math.hypot(input.x, input.y) > 0.4],
  [say({ touch: () => 'The arrow buttons slide the ship', pad: () => 'Right stick: slide. Shoulder buttons: roll', keys: () => 'Arrow keys slide the ship with the RCS jets' }), () => run.man > 0.4],
  [() => `The ${{ Mint: 'green', Yellow: 'yellow', Blue: 'blue', White: 'white' }[S.energyColour]} cells are fuel. Follow the line.`, () => run.cells > 3],
  [say({ touch: () => 'Hold Boost for speed. It burns energy.', pad: () => 'Hold A for boost. It burns energy.', keys: () => `Hold ${kn('boost')} for boost. It burns energy.` }), () => run.boost],
  [say({ touch: () => 'Hold Brake to turn in less space', pad: () => 'Hold B to brake and turn in less space', keys: () => `Hold ${kn('brake')} to brake and turn in less space` }), () => input.brake],
];
function hudRefresh() { ui.redraw(); ui.last = {}; }
const warns = [...document.querySelectorAll('.warn')], vis = (e, on) => { if (e.v !== on) { e.v = on; e.style.visibility = on ? 'visible' : 'hidden'; } };
function hud(dt) {
  const r = run, d = -P.p.z, sp = P.v.length(), low = r.energy < 22;
  ui.t('h-score', num(r.score)); ui.t('h-speed', String(Math.round(sp * 3))); ui.t('h-sas', S.sas === 'Off' ? 'SAS off' : 'SAS'); $('h-sas').classList.toggle('off', S.sas === 'Off'); ui.t('h-enum', String(Math.ceil(r.energy))); ui.t('h-elab', r.energy <= 0 ? 'Coasting, reach a cell' : low ? 'Energy low' : 'Energy');
  ui.st('h-en', 'transform', `scaleX(${(r.energy / 100).toFixed(3)})`); r.lag = r.lag > r.energy ? Math.max(r.energy, r.lag - dt * 26) : r.energy; ui.st('h-elag', 'transform', `scaleX(${(r.lag / 100).toFixed(3)})`); $('cluster').classList.toggle('low', low);
  $('h-chain').classList.toggle('on', r.chain > 0); if (r.chain) { $('h-chain').lastElementChild.textContent = `×${mult()}`; $('h-chain').firstElementChild.style.transform = `scaleX(${(r.ct / 5).toFixed(2)})`; }
  ui.st('h-mark', 'left', (clamp(d / TOTAL, 0, 1) * 100).toFixed(1) + '%'); const c = sectorAt(d); ui.t('h-sector', r.out > 0.4 ? 'Thick dust, return to the lane' : r.away ? 'Wrong way, turn around' : c.beyond ? `Past the limit by ${num((d - TOTAL) * 0.003)} km` : c.sec.name);
  const k = ease(8, dt); lag.x += (P.w.y * 13 - lag.x) * k; lag.y += (P.w.x * 10 - lag.y) * k; if (!S.calm) $('cluster').style.translate = `${lag.x.toFixed(1)}px ${lag.y.toFixed(1)}px`;
  // Nose cross, path dot
  const on = C.blend > 0.9 && !r.over; $('marks').style.opacity = on ? 1 : 0;
  if (on) {
    proj(t0.copy(P.p).addScaledVector(nose, 170), t0); proj(t1.copy(P.v).normalize().multiplyScalar(170).add(P.p), t1); $('m-nose').setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); const v = $('m-vel'), l = $('m-line'); v.setAttribute('cx', t1.x.toFixed(1)); v.setAttribute('cy', t1.y.toFixed(1)); l.setAttribute('x1', t0.x); l.setAttribute('y1', t0.y); l.setAttribute('x2', t1.x); l.setAttribute('y2', t1.y);
    let n = 0; if (S.markers) for (const q of field.rocks) { if (n > 2) break; t0.copy(q.p).sub(P.p); t1.copy(P.v).sub(q.v); const vv = t1.lengthSq(), tt = t0.dot(t1) / vv; if (tt < 0.12 || tt > 1.7) continue; t2.copy(t1).multiplyScalar(tt).sub(t0); if (t2.length() > q.r * 0.95 + 2.5) continue; const D = q.p.distanceTo(cam.position); proj(q.p, t1); if (t1.z > 1) continue; const e = warns[n++]; e.setAttribute('cx', t1.x.toFixed(1)); e.setAttribute('cy', t1.y.toFixed(1)); e.setAttribute('r', Math.min(innerHeight * 0.7, q.r * 1.12 / D / Math.tan(cam.fov * 0.00873) * innerHeight / 2 + 4).toFixed(1)); e.style.opacity = clamp(1.7 - tt, 0.25, 1); } warns.forEach((e, i) => vis(e, i < n));
    const g = field.gate, G = $('m-gate'); if (g && g.d - d < 1200) { proj(g.p, t0); t0.x = clamp(t0.x, 40, innerWidth - 40); t0.y = clamp(t0.y, 60, innerHeight - 150); G.setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); const tx = `Relay ${num((g.d - d) * 3)} m`; if (G.tx !== tx) G.lastElementChild.textContent = G.tx = tx; vis(G, true); } else vis(G, false);
    // Arrow to the next cell when it is out of view
    let best = null, bd = 420; for (const q of field.cells) { const z = P.p.z - q.p.z; if (z > 25 && z < bd) { bd = z; best = q; } } const M = $('m-cell'); let show = false;
    if (best) { t0.copy(best.p).project(cam); lev.copy(best.p).applyMatrix4(cam.matrixWorldInverse); if (lev.z > 0) t0.set(lev.x * 9, lev.y * 9, 2); if (t0.z > 1 || Math.abs(t0.x) > 0.96 || Math.abs(t0.y) > 0.96) { const a = Math.atan2(-t0.y * innerHeight, t0.x * innerWidth), R0 = Math.min(innerWidth, innerHeight) * 0.3; M.setAttribute('transform', `translate(${innerWidth / 2 + Math.cos(a) * R0} ${innerHeight / 2 + Math.sin(a) * R0}) rotate(${a * 57.3 + 90})`); show = true; } } vis(M, show);
  }
  if (S.hints && rec.runs <= 3 && r.from === 0 && !r.over) { const h = HINTS[r.hint]; r.ht += dt; if (!h || r.ht < 0) ui.hint(''); else if (r.t > 4.3) { if (!r.hs) { r.hs = r.ht; ui.hint(h[0]()); } if ((h[1]() && r.ht - r.hs > 1.6) || r.ht - r.hs > 7) { r.hint++; r.hs = 0; r.ht = -3; ui.hint(''); } } } else if ($('h-hint').classList.contains('on')) ui.hint('');
}

function frame(dt, paused) {
  if (!paused) {
    time += dt; slowT -= dt; if (slowT < 0) slow = Math.min(1, slow + dt * (run?.over ? 0.8 : 7)); const g = dt * slow;
    if (run) {
      const n = Math.max(1, Math.ceil(g / (1 / 110))); for (let i = 0; i < n; i++) { if (run.over) { P.p.addScaledVector(P.v, g / n); P.v.multiplyScalar(Math.exp(-0.5 * g / n)); } else step(g / n); }
      if (run.over) { run.endT += dt; run.thr = run.boost = 0; if (run.endT > 2.5 && state === 'play') { state = 'end'; input.playing = false; audio.muffle(true); ui.end(run.res); } }
    } else menuFlight(g);
    basis(); ship.root.position.copy(P.p); ship.root.quaternion.copy(P.q);
    if (g > 0) { P.aL.divideScalar(g); P.aW.divideScalar(g); }
    camera(g || 1e-5);
    if (look.t < 1) { look.t = Math.min(1, look.t + dt / 5); const s = look.t * look.t * (3 - 2 * look.t); setLook(look.a, look.b, s); const q = Math.floor(look.t * 3); if (q > look.baked) { look.baked = q; sky.update(cam, planetAng, time, post.h); bakeEnv(); } }
    const s = sectorAt(Math.max(0, -P.p.z)), nx = SECTORS[Math.min(5, s.i + 1)].planet, pa = s.i === 5 ? lerp(41, 47, s.t) : lerp(s.sec.planet, nx, s.t); planetAng += (pa - planetAng) * ease(0.8, dt);
    field.update(g, P.p, cam.position, time, { Low: 0.55, Medium: 0.8, High: 1.1, Ultra: 2 }[S.rockDetail] * 1.2);
    ship.update(g, time, { thrust: run ? run.thr : 0.55, boost: run ? run.boost : 0, dead: !!run?.over, a: P.aL, w: P.aW }, cam); fx.update(g, cam.position, P.v, time); P.aL.set(0, 0, 0); P.aW.set(0, 0, 0);
    if (run) hud(dt);
    // Follow light
    const sd = sky.u.uSun.value; t0.copy(P.p).addScaledVector(nose, 62); const tx = 230 / (shOld || 1024); t0.set(Math.round(t0.x / tx) * tx, Math.round(t0.y / tx) * tx, Math.round(t0.z / tx) * tx); sun.target.position.copy(t0); sun.position.copy(t0).addScaledVector(sd, 320);
    t1.copy(sky.u.uCen.value).normalize(); bounce.target.position.copy(P.p); bounce.position.copy(P.p).addScaledVector(t1, 100); bounce.intensity = 0.35 + planetAng * 0.022;
    const r = run, u = post.u, sp = P.v.length(); u.time.value = time % 100;
    if (r) { for (const [k, f] of [['dmg', 2.2], ['flash', 3], ['hitFx', 3.2]]) r[k] = Math.max(0, (r[k] || 0) - dt * f); u.dmg.value = r.over ? 0 : Math.max(r.dmg * (S.flashes ? 0.4 : 1), r.hull === 1 ? 0.16 + 0.06 * Math.sin(time * 5) : 0); u.flash.value = r.flash; u.caHit.value = S.aberration ? r.hitFx + r.boost * 0.12 : 0;
      if (r.shock) { r.shock.t += dt * slow; proj(r.shock.p, t0); const q = r.shock.t; u.shock.value.set(t0.x / innerWidth, 1 - t0.y / innerHeight, q * 1.5, t0.z < 1 && !S.calm ? Math.max(0, 1 - q / 0.9) : 0); if (q > 1) r.shock = null; } else u.shock.value.w = 0; } else { u.dmg.value = u.flash.value = u.caHit.value = u.shock.value.w = 0; }
    u.blur.value = r && !S.calm ? S.blur / 100 * clamp((sp - 60) / 130, 0, 1) * 0.22 : 0; t0.copy(P.v).normalize().multiplyScalar(500).add(cam.position).project(cam); u.cen.value.set(clamp(t0.x * 0.5 + 0.5, 0, 1), clamp(t0.y * 0.5 + 0.5, 0, 1));
    t0.copy(cam.position).addScaledVector(sd, 1000); t1.copy(t0).applyMatrix4(cam.matrixWorldInverse); t0.project(cam); const o = Math.max(Math.abs(t0.x), Math.abs(t0.y)); u.sun.value.set(t0.x * 0.5 + 0.5, t0.y * 0.5 + 0.5, t1.z < 0 ? clamp((1.5 - o) / 0.5, 0, 1) : 0);
    audio.engine(state === 'play' && !(r && r.over), r ? r.thr : 0.4, r ? r.boost : 0, sp, Math.abs(P.w.y)); audio.rcs(state === 'play' && !(r && r.over) ? ship.level : 0); if (r) audio.heat += ((r.over ? 0 : clamp(0.16 + r.si * 0.09 + mult() * 0.05 + (r.threat || 0) * 0.35, 0, 1)) - audio.heat) * ease(0.5, dt);
  }
  if (window.roche.dry) return;
  const u = post.u, dm = { settings: 1, help: 1, pause: 0.55, end: 0.45 }[ui.cur] || 0; u.dim.value += (dm - u.dim.value) * ease(9, 1 / 60); u.expo.value = 1; R.info.reset();
  sky.update(cam, planetAng, time, post.h); post.render(sky, scene, cam, { rays: S.rays });
}

let last = 0, acc = 0, cnt = 0, good = 0, ceil = 1, fT = 0, fN = 0;
function loop(now) {
  requestAnimationFrame(loop); if (!last) { last = now; return; }
  const cap = state === 'pause' || state === 'menu' && ui.cur !== 'menu' ? 30 : S.fpsCap === 'None' ? 999 : +S.fpsCap, el = now - last; if (el < 1000 / cap - 2.5) return; last = now; const dt = Math.min(0.05, el / 1000);
  input.poll(dt);
  if (state === 'play' && input.sas) { S.sas = S.sas === 'Off' ? 'Hold' : 'Off'; game.store(); audio.ok(); ui.call(S.sas === 'Off' ? 'SAS off, rotation is free' : 'SAS on'); }
  if (state === 'play') { if (input.pause) game.pause(); } else for (const n of input.nav) ui.nav({ a: 'a', b: 'b', start: 'start', lb: 'lb', rb: 'rb', up: 'up', down: 'down', left: 'left', right: 'right' }[n]);
  frame(dt, state === 'pause');
  fT += el; fN++; if (fT > 500) { if (S.fps === 'On') $('h-fps').textContent = `${Math.round(fN / fT * 1000)} fps, ${post.w} by ${post.h}`; fT = fN = 0; }
  if (state === 'play' && S.dynres && el < 400) { // dynamic resolution
    acc += el; if (++cnt >= 60) { const av = acc / cnt, want = 1000 / Math.min(60, cap); acc = cnt = 0; if (av > want * 1.22 && dyn > 0.5) { ceil = dyn - 0.05; dyn = Math.max(0.5, dyn - 0.12); good = 0; resize(); } else if (av < want * 1.08 && dyn < ceil && ++good > 8) { dyn = Math.min(ceil, dyn + 0.06); good = 0; resize(); } }
  } else if (!S.dynres && dyn < 1) { dyn = ceil = 1; resize(); }
}
boot();
