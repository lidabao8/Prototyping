import * as T from 'three';
import { SECTORS, TOTAL, startOf, sectorAt, DIFFICULTY } from './sectors.js';
import { Sky } from './sky.js';
import { Post } from './post.js';
import { Field, HAZE, HAZE_U } from './field.js';
import { Ship } from './ship.js';
import { Fx } from './fx.js';
import { Hazards } from './hazards.js';
import { Cockpit } from './cockpit.js';
import { Rivals } from './rivals.js';
import { Replay } from './replay.js';
import { Pdc, tough } from './pdc.js';
import { Pursuit, HAMMER, FAR } from './pursuit.js';
import { stats, offers, today, daySeed, dayName, PAINTS, FLAMES } from './jobs.js';
import { Trial, MEDAL, goals, medal, secs, seedOf } from './trial.js';
import { Rail, COOL, COST } from './rail.js';
import { Escort } from './escort.js';
import { factor, apply } from './mods.js';
import { School } from './school.js';
import { Photo } from './photo.js';
import { award, tally, rank } from './records.js';
import { Audio } from './audio.js';
import { Input, keyName } from './input.js';
import { UI, $, num } from './ui.js';
import { load, save } from './settings.js';
import { noise3 } from './noise.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { clamp, lerp } = T.MathUtils, ease = (k, dt) => 1 - Math.exp(-k * dt);
const { s: S, rec } = load();
const audio = new Audio(), input = new Input($('gl'), () => S);
let rail, esc, photo, R, scene, cam, sky, post, field, ship, haz, deck, rivals, rep, pdc, hunt, fx, sun, bounce, hemi, pmrem, envRT;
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
  fly(i, o = {}) { audio.start(); audio.muffle(false); cut(() => startRun(i, o)); },
  offers: () => offers(rec), paint() { ship.hullM.color.setHex(PAINTS[rec.paint] ?? 0xffffff); ship.pu.uTint.value.set(...(FLAMES[rec.flame] || FLAMES.Blue)); },
  replay() { if (rep.file) startReplay(rep.file); },
  // Save the last seconds as a small file, and open one again
  saveReplay(b) {
    if (!rep.file) return; const t = new Date(), z = n => String(n).padStart(2, '0'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(rep.file)], { type: 'application/json' })); a.download = `roche-limit-replay-${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}-${z(t.getHours())}${z(t.getMinutes())}.json`;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); if (b) b.textContent = 'Replay saved';
  },
  openReplay(b) {
    const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = async () => { try { if (f.files[0].size > 2e7) throw new Error('too large'); game.playFile(JSON.parse(await f.files[0].text())); } catch { b.textContent = 'This file is not a replay'; audio.back(); setTimeout(() => (b.textContent = 'Open replay'), 3000); } }; f.click();
  },
  playFile(o) {
    rep.read(o); /* throws before anything changes */ const si = clamp(o.si | 0, 0, SECTORS.length - 1), A = clamp(o.look?.[0] | 0, 0, SECTORS.length - 1), B = clamp(o.look?.[1] | 0, 0, SECTORS.length - 1), lt = clamp(+o.look?.[2] || 0, 0, 1);
    audio.start(); audio.muffle(false); ui.screen('load'); cut(() => { run = null; resetWorld(si, false, DIFFICULTY.Medium, 1); look.a = A; look.b = B; look.t = 1; setLook(A, B, lt); planetAng = clamp(+o.planet || SECTORS[si].planet, 1, 60); if (Object.hasOwn(PAINTS, o.paint)) ship.hullM.color.setHex(PAINTS[o.paint]); sky.update(cam, planetAng, time, innerHeight); bakeEnv(); startReplay(o); });
  }, skip() { if (state === 'replay') endReplay(); }, film(k, x, y) { if (state === 'replay') { rep.control(k, x, y); ui.film(rep); } },
  pause() { if (state !== 'play') return; state = 'pause'; pdc.level = 0; audio.pdc(0); input.playing = false; audio.muffle(true); ui.pause(); },
  resume() { state = 'play'; input.playing = true; input.tap.clear(); last = 0; audio.muffle(false); ui.screen('play'); hudRefresh(); },
  // Photo mode: the world stands still and the camera is free
  photo() {
    state = 'photo'; photo.keep = [cam.position.clone(), cam.quaternion.clone(), cam.fov, cam.near]; const near = field.rocks.filter(k => k.p.distanceTo(P.p) < 210 + k.r); photo.open(P.p, cam.quaternion, p => near.some(k => k.p.distanceTo(p) < k.r * 1.35 + 1.5 && field.surface(k, p) < 1.2));
    deck.root.visible = false; ship.ext.visible = true; ship.uIn.value = 0; document.body.classList.remove('cockpit'); const u = post.u; for (const k of ['blur', 'dmg', 'flash', 'caHit']) u[k].value = 0; u.shock.value.w = 0; ui.photo(photo);
  },
  photoLight(v) { post.u.gam.value = S.brightness / 100 * v / 100; },
  photoSave(b) { photo.apply(); photoWorld(); frame(0, true); $('gl').toBlob(f => { if (!f) return; const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = `roche-limit-${Date.now().toString(36)}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); b.textContent = 'Picture saved'; setTimeout(() => (b.textContent = 'Save picture'), 2000); }, 'image/png'); audio.ok(); },
  photoEnd() { const [p, q, f, n] = photo.keep; cam.position.copy(p); cam.quaternion.copy(q); cam.fov = f; cam.near = n; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); post.u.gam.value = S.brightness / 100; state = 'pause'; audio.back(); ui.pause(); },
  toMenu() { if (run && !run.over) { record(); bank(); tally(rec, run); award(rec, run); game.store(); } cut(() => { rep.stop(); rep.clear(); run = null; game.paint(); ui.sel = Math.min(ui.sel ?? 0, rec.sector); resetWorld(ui.sel, true); state = 'menu'; input.playing = false; audio.muffle(false); audio.heat = 0; ui.menu(); }); },
};
const ui = new UI(game); window.roche = { game, P, C, get field() { return field; }, get run() { return run; }, get state() { return state; }, get ship() { return ship; }, get haz() { return haz; }, get deck() { return deck; }, get M() { return M; }, get rivals() { return rivals; }, get rep() { return rep; }, get pdc() { return pdc; }, get hunt() { return hunt; }, get photo() { return photo; }, get rail() { return rail; }, get esc() { return esc; }, rec, get post() { return post; }, get sun() { return sun; }, info: () => R.info.render, S, auto: false, dry: false, frame: (dt, n = 1) => { while (n--) frame(dt); } }; // small hook for automated tests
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
  const steps = [function* () { yield* sky.build(); }, function* () { yield* field.build(); }, function* () { yield 'Fitting the ship'; ship = new Ship(scene, env); deck = new Cockpit(ship.body); rivals = new Rivals(ship); yield 'Placing the wrecks'; haz = field.haz = new Hazards(scene, env); fx = new Fx(scene, env); yield 'Warming up the engines'; }];
  let n = 0; const paint = () => new Promise(r => { const c = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(c); r(); }, 0)); });
  for (const g of steps) for (const msg of g()) { $('l-text').textContent = msg; $('s-load').querySelector('i').style.width = Math.min(100, ++n / 13 * 100) + '%'; await paint(); }
  if (!matchMedia('(pointer:fine)').matches && matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch'), input.device = 'touch';
  addEventListener('touchstart', () => { document.body.classList.add('touch'); input.device = 'touch'; }, { once: true, passive: true });
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  pdc = new Pdc({ P, scene, field, haz, ship, fx, audio }, HITS); fx.bounce = (o, r, near, dt, e) => pdc.bounce(o, r, near, dt, e);
  pdc.onKill = k => { run.shot = (run.shot || 0) + 1; gain((40 + 15 * k.r) * mult()); if (k.r > 14) shake(clamp(1.2 - k.p.distanceTo(P.p) / 260, 0, 0.5)); }; 
  const pts = (n, t) => { link(4); gain(n * mult()); ui.call(t); };
  hunt = new Pursuit({ P, scene, field, haz, ship, fx, audio, rivals }, {
    call: (t, bad) => { ui.call(t, bad); if (bad) audio.warn(); }, boom: m => { rep.event('boom', m.p, m.v.clone().multiplyScalar(0.6)); shake(clamp(0.7 - m.p.distanceTo(P.p) / 90, 0, 0.6)); },
    stop: () => { run.shot = (run.shot || 0) + 1; pts(400, 'Missile destroyed'); }, flare: (p, v) => rep.event('flare', p, v), decoy: () => { run.dodged = (run.dodged || 0) + 1; pts(300, 'Decoy hit'); }, shaken: () => { run.shaken = (run.shaken || 0) + 1; pts(1500, 'You shook off the hunter'); audio.gate(); }, dodge: () => { run.dodged = (run.dodged || 0) + 1; pts(500, 'Missile dodged'); }, rock: () => { run.dodged = (run.dodged || 0) + 1; pts(300, 'Missile hit a rock'); },
    hit: (m, at) => { P.v.addScaledVector(t0.copy(m.v).sub(P.v).normalize(), 14); P.w.x += Math.random() - 0.5; P.w.z += (Math.random() - 0.5) * 2; run.inv = Math.min(run.inv, 0); hurt(32, 60, 'A missile broke the hull. Keep ammunition for the guns, or slide hard when the missile is about 200 m away.', at); },
    hurt: n => { rep.event('hit', hunt.h.p.clone(), V(0, 0, 1), hunt.h.v.clone(), hunt.h.v.clone()); pts(800, `Hunter hit, ${n} more`); }, killed: () => { run.kills = (run.kills || 0) + 1; pts(5000, 'Hunter destroyed'); audio.gate(); shake(0.4); },
  }); pdc.onMissile = m => hunt.shot(m);
  rail = new Rail({ P, scene, field, haz, fx, audio }, {
    small: (k, d) => pdc.kill(k, d.clone()), large: (k, d, at) => { if (k.r > 34) { fx.sparks(at, d.clone().negate(), k.v, 90, 60, [4, 5, 8]); fx.dustPuff(at, d.clone().negate(), k.v, 26, 5); k.dmg = (k.dmg || 0) + tough(k.r) * 0.34; if (k.dmg < tough(k.r)) return; } splitRock(k, d.clone(), 26, true); shake(clamp(0.7 - at.distanceTo(P.p) / 300, 0, 0.5)); },
    wreck: (z, at) => { if (z.k === 'mine') { z.gone = 1; rep.event('boom', z.p, z.v || V()); } else fx.sparks(at, nose.clone().negate(), P.v, 80, 50, [4, 5, 8]); },
    line: (o, d, end) => { const off = p => { t0.copy(p).sub(o); const s = t0.dot(d); return s > 0 && s < end ? Math.sqrt(Math.max(0, t0.lengthSq() - s * s)) : 1e9; }; if (hunt.active) { for (const m of [...hunt.list]) if (!m.gone && off(m.p) < 3.5) { m.hp = 1; hunt.shot(m); } if (hunt.h.on && off(hunt.h.p) < 4 + hunt.dist * 0.008) hunt.wound(); } },
    show: (o, e) => { rep.event('rail', o, e); shake(0.45); input.rumble(0.9, 180); },
  });
  esc = new Escort({ P, scene, field, ship, rivals }, {
    hit: (k, n, at, dmg) => { rep.event('hit', at, n, k.v, k.v.clone().add(P.v).multiplyScalar(0.5)); if (k.r < 12) pdc.kill(k, n.clone().negate(), false); audio.hit(0.5); ui.call(`Freighter hit, −${dmg}%`, true); },
    lost: () => { const f = esc.f; for (const z of [-9, 0, 9]) rep.event('boom', t0.set(0, 0, z).applyQuaternion(f.q).add(f.p).clone(), f.v.clone().multiplyScalar(0.6)); shake(0.6); finish('lost'); },
  }); rep = new Replay({ P, cam, hunt, field, haz, ship, fx, rivals, pdc, play: {
    hit(a, n, kv, b) { fx.sparks(a, n, b, 70, 34); fx.dustPuff(a, n, kv, 16, 2.6); if (rep.on) audio.hit(0.5); },
    boom(p, v) { fx.explode(p, v); audio.explode(); },
    flare(p, v) { fx.emit(p, v, 2.6, 0.75, [9, 6.5, 3.6], { stretch: 0, drag: 0 }); fx.emit(p, v, 2.4, 1.9, [1.6, 0.8, 0.3], { stretch: 0, drag: 0 }); for (let i = 0; i < 46; i++) { t0.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(7).add(v); fx.emit(p, t0, 0.5 + Math.random() * 2, 0.07 + Math.random() * 0.08, [7, 4, 1.6], { stretch: 0.02, drag: 0.1 }); } audio.flare(); },
    rail(o, e) { rail.show(o, e); },
  } }); game.paint(); photo = new Photo($('s-photo'), cam); applySettings(); ui.sel = rec.sector; resetWorld(rec.sector, true);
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

function bakeEnv() { sky.u.uDisc.value = 0; const n = pmrem.fromScene(sky.scene, 0, 0.1, 500); envRT?.dispose(); envRT = n; scene.environment = n.texture; sky.u.uDisc.value = C.night ? 0 : 1; }
// The dark side: no sun, a weak glow from the planet, and a strong lamp
function night() { const k = C.night; sky.u.uDisc.value = k ? 0 : 1; scene.environmentIntensity = k ? 0.1 : 1; hemi.intensity = k ? 0.06 : 0.35; if (k) { sun.base = sun.intensity = sun.base * 0.012; ship.lamp.intensity = 1500; } ship.lamp.angle = k ? 0.62 : 0.42; }
function setLook(a, b, t) {
  const A = SECTORS[a], B = SECTORS[b]; sky.setLook(A, B, t); field.setLook(A, B, t);
  env.uDust.value.setHex(A.dust).lerp(new T.Color(B.dust), t); env.uHaze.value = lerp(A.haze, B.haze, t) * (S.contrast ? 0.35 : 1); env.uSunD.value.copy(sky.u.uSun.value);
  sun.color.copy(sky.u.uSunCol.value); sun.base = sun.intensity = lerp(A.sunPow, B.sunPow, t) * 1.5; ship.lamp.intensity = 110 + 260 * lerp(A.ice, B.ice, t); if (C.night) night();
}
let pending = null;
function resetWorld(i, calm, D = DIFFICULTY[rec.diff], seed = (Math.random() * 1e9) | 0) {
  const d0 = startOf(i) + (calm ? 1200 : 0); rep.stop(); rep.clear(); rivals.reset('off', d0, 1); hunt.reset(false); esc.reset(false); rail.reset(); C.night = !calm && !!(state !== 'replay' && pending?.night);
  field.reset(d0, D, calm ? 7 + i : seed, calm);
  field.line(d0, P.p); P.v.set(0, 0, -30); P.w.set(0, 0, 0); P.aL.set(0, 0, 0); P.aW.set(0, 0, 0); P.q.identity(); C.cq.identity(); C.pull = C.trauma = 0;
  menuReset(d0); look.a = look.b = i; look.t = 1; setLook(i, i, 1); planetAng = SECTORS[i].planet; ship.root.visible = true; ship.resetTrails(); fx.P.forEach(k => (k.l = 0)); pdc.clear();
  sky.update(cam, planetAng, time, innerHeight); bakeEnv(); night(); C.t = 0; slow = 1;
}

// ---------------------------------------------------------------- run
function startRun(i, o = {}) {
  const same = o.daily || o.trial, B = DIFFICULTY[same || o.school ? 'Medium' : rec.diff], up = stats(rec, !!same), mods = o.custom ? { ...rec.mods } : {}, D = apply({ ...B, harm: B.harm * up.armor }, mods), seed = o.daily ? daySeed(o.daily) : o.trial ? seedOf(i) : (Math.random() * 1e9) | 0; pending = mods; resetWorld(i, !!o.school, D, seed); pending = null; const d0 = startOf(i) + (o.school ? 1200 : 0);
  run = { o, up, mods, hits: HITS, job: null, from: i, si: i, D, d0, hull: 100, parts: D.parts ? Object.fromEntries(PARTS.map(k => [k, 100])) : null, energy: TANK, lag: TANK, score: 0, chain: 0, ct: 0, bestChain: 0, ammo: 0, cells: 0, passes: 0, top: 0, t: 0, inv: 4, tide: 6, low: 0, hint: 0, ht: 0, th: CRUISE, thr: 0.8, boost: 0, out: 0, over: false, wasBoost: false, far: d0, rcsUsed: 0 };
  // Start along the lane, with four seconds in which a hit does no damage
  field.line(d0 + 90, t0).sub(P.p).normalize(); P.q.setFromUnitVectors(t1.set(0, 0, -1), t0); C.cq.copy(P.q); P.v.copy(t0).multiplyScalar(SECTORS[i].speed * 0.7); basis(); C.view = S.view; C.yaw = C.pitch = C.sy = C.sp = 0; C.zoom = C.sz = 1; C.blend = inside() ? 1 : 0; C.fv = ''; state = 'play'; input.playing = true; input.x = input.y = 0; input.tap.clear(); rec.runs++; game.store();
  hunt.reset(!!o.hunt, startOf(i), rec.diff); 
  rivals.reset(o.hunt || o.trial || o.school || o.escort ? 'off' : o.daily || o.job?.type === 'race' ? 'race' : S.rivals ? 'free' : 'off', startOf(i), seed); if (o.job) jobStart(o.job);
  ui.screen('play'); ui.hull(run.hull); hudRefresh(); const h = rivals.hunter; h.ghost = false; if (o.trial) { run.trial = new Trial(i, rec.trial[i]); h.ghost = true; rivals.skin(h, 'Your best', 0x9fc4ff); const g = goals(i); ui.title(SECTORS[i].name, `Gold ${g[2]} s, silver ${g[1]} s, bronze ${g[0]} s. The clock is running.`); }
  else if (o.school) { run.school = new School({ P, run, input, C, field, nose, S, kn, rail }, { good: () => { audio.collect(4, true); ui.call('Good'); }, done: () => finish('win') }); ui.title('Flight school', 'A quiet field. Nothing here can damage the ship.'); }
  else if (o.escort) { run.ammo = 15; run.end = startOf(i) + SECTORS[i].len; esc.reset(true, d0, run.end, i, rec.diff); ui.title('Escort', 'Stay near the freighter. It reloads your guns, and rocks fly at it from the sides. Bring it to the relay.'); }
  else if (o.hunt) { hunt.reset(true, startOf(i), rec.diff); run.ammo = HUNT_AMMO * up.ammo; hunt.decoys = up.decoys; hunt.most = up.decoys + 1; rivals.skin(h, 'Hunter', 0xa8372a); ui.title('Pursuit', 'A hunter follows you. It speeds up when you do. Put rocks between you, and shoot its missiles.'); } else ui.title(SECTORS[i].name, SECTORS[i].note);
}
// Contracts
const POD = [0, -3.2, 0, 1.5];
function jobStart(j) {
  const a = startOf(j.sector), len = SECTORS[j.sector].len, J = run.job = { ...j, got: 0, need: 0, end: a + len, state: 'open' }, put = (f, off) => { field.line(a + len * f, t0); const an = Math.random() * 6.28; t0.x += Math.cos(an) * off; t0.y += Math.sin(an) * off * 0.75; field.clearAround(t0, 12); haz.put('crate', t0, { w: 0.4, ax: V(0.3, 1, 0.2).normalize() }); J.need++; };
  if (j.type === 'salvage') for (const f of [0.25, 0.5, 0.75]) put(f + Math.random() * 0.1, 30 + Math.random() * 25);
  if (j.type === 'survey') for (const f of [0.3, 0.66]) put(f, 300 + Math.random() * 120);
  if (j.type === 'haul') put(0.24, 24);
}
function jobEnd(ok, t) { const J = run.job; if (J.state !== 'open') return; J.state = ok ? 'done' : 'failed'; if (ok) { run.paid = J.pay; rec.cr += J.pay; rec.jobSeed++; game.store(); audio.gate(); ui.call(`Contract complete, ${num(J.pay)} credits`); } else { audio.warn(); ui.call(t || 'Contract failed', true); } }
function jobStep(dt) {
  const J = run.job, d = -P.p.z; if (!J || J.state !== 'open') return; let best = null, bl = 1e9; const at = d >= J.end;
  for (const h of haz.list) if (h.k === 'crate' && !h.held && !h.gone) { const L = h.p.distanceTo(P.p); if (L < bl) { bl = L; best = h; } }
  J.t = (J.t || 0) + dt; J.mark = best; J.dist = bl;
  if (best && bl < (J.type === 'survey' ? 26 : 16)) {
    if (J.type === 'haul') { if (P.v.length() < 60) { best.held = 1; run.haul = 1; run.hits = [...HITS, POD]; audio.ok(); ui.call('Pod clamped, go to the relay'); } else if (!(J.slow > run.t)) { J.slow = run.t + 2; ui.call('Too fast to clamp', true); } }
    else { best.gone = 1; J.got++; audio.gate(); fx.collect(best.p, P.v, 24); if (J.got === J.need) return jobEnd(true); ui.call(J.type === 'survey' ? 'Beacon scanned' : 'Black box recovered'); }
  }
  if (J.need && !run.haul && !best) return jobEnd(false, 'Contract failed, target lost');
  if (J.type === 'haul') { if (at) jobEnd(!!run.haul, 'Contract failed, no pod'); } else if (J.type === 'courier') { if (at) jobEnd(true); else if (J.t > J.time) jobEnd(false, 'Contract failed, too late'); } else if (J.type === 'clean') { if (at) jobEnd(true); } else if (J.type === 'race' && at) { const n = rivals.place(d); jobEnd(n === 1, `Contract failed, number ${n} at the relay`); }
}
function jobText() {
  const J = run.job; if (!J) return ''; if (J.state !== 'open') return J.state === 'done' ? 'Contract complete' : 'Contract failed'; const left = num(Math.max(0, J.end + P.p.z) * 3);
  return J.type === 'salvage' ? `Black box ${J.got + 1} of ${J.need}, ${num(J.dist * 3)} m` : J.type === 'survey' ? `Beacon ${J.got + 1} of ${J.need}, ${num(J.dist * 3)} m` : J.type === 'haul' ? (run.haul ? `Pod to the relay, ${left} m` : `Rescue pod, ${num(J.dist * 3)} m`) : J.type === 'courier' ? `${Math.max(0, J.time - J.t).toFixed(0)} s, relay ${left} m` : J.type === 'clean' ? `No hits, relay ${left} m` : '';
}
// Credits for the run itself. Each run pays only one time.
function bank() { const r = run; if (r.banked || r.o.school) return r.banked || 0; r.banked = Math.max(1, Math.round(r.score / 100)); rec.cr += r.banked; game.store(); return r.banked; }
function rivalStep() {
  const r = run, d = -P.p.z;
  for (const k of rivals.list) {
    if (!k.on || k.ghost || k.p.distanceTo(P.p) > 17) continue;
    for (const [x, y, z, rad] of r.hits) { hp.set(x, y, z).applyQuaternion(P.q).add(P.p); const pen = rad - rivals.surface(k, hp, hn); if (pen <= 0) continue; P.p.addScaledVector(hn, pen + 0.05); const vn = (k.v.x - P.v.x) * hn.x + (k.v.y - P.v.y) * hn.y + (k.v.z - P.v.z) * hn.z; if (vn <= 0) break; P.v.addScaledVector(hn, vn * 0.8); k.kick.addScaledVector(hn, -Math.min(9, vn * 0.2)); if (strike(hp.clone().addScaledVector(hn, -rad), hn.clone(), vn, k.v.clone(), 6, `The hull broke against the ${k.name}. Give other ships more room.`)) return true; break; }
  }
  if (rivals.joined) { ui.call(`${rivals.joined} is behind you`); rivals.joined = null; } return false;
}
const mult = () => 1 + Math.min(7, Math.floor(run.chain / 4));
const TANK = 300, CELL = 30, RICH = 75, CHAIN = 7; // full energy, energy in a normal and in a large cell, seconds that the multiplier lasts
function link(n = 1) { run.chain += n; run.ct = CHAIN; run.bestChain = Math.max(run.bestChain, mult()); }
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
  if (r.mods.free && live) r.energy = TANK;
  if (r.school && live) { r.energy = TANK; r.inv = 1; r.school.step(dt); if (r.over) return; }
  if (r.trial && live) { r.trial.record(r.t, P); if (d >= r.trial.end) return finish('win'); }
  if (live && (r.look = (r.look || 0) - dt) < 0) { r.look = 0.5; milestones(); }
  const powered = r.energy > 0;
  // Throttle lever: stays where you leave it
  if (window.roche.auto) r.th = CRUISE; else if (live) { r.th = clamp(r.th + ((input.thrUp ? 1 : 0) - (input.thrDn ? 1 : 0)) * 0.55 * dt, 0, 1); if (input.full) r.th = 1; if (input.cut) r.th = 0; }
  if (r.parts) { r.th = Math.min(r.th, 0.36 + 0.64 * fit('engine')); if (fit('tank') < 0.75) r.energy = Math.max(0, r.energy - (1 - fit('tank')) * 3 * dt); } // engine: less throttle. tank: a leak
  const jl = 0.3 + 0.7 * fit('jetsL'), jr = 0.3 + 0.7 * fit('jetsR'), sput = fit('engine') < 0.4 && noise3(r.t * 3.1, 4.2, 1.7) > 0.12 ? 0.15 : 1;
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
    const mx = powered ? RCS_ROT[n] * (jl + jr) / 2 * r.up.rcs * (r.haul ? 0.7 : 1) : 0.7, raw = [-iy, -ix, -ir][n];
    let a = sas ? clamp((cmd[k] - P.w[k]) * stiff, -mx, mx) : raw * mx * 0.5; if (!sas && P.w[k] * a > 0 && Math.abs(P.w[k]) > 2.6) a = 0;
    P.w[k] += a * dt; P.aW[k] += a / mx * (powered ? 1 : 0.17) * dt;
  }
  const wl = P.w.length(); if (wl > 1e-6) { Q.setFromAxisAngle(t1.copy(P.w).divideScalar(wl), wl * dt); P.q.multiply(Q).normalize(); }
  basis();
  // Main engine: pushes along the nose only. Slide control on: the throttle is a speed to hold. Off: raw thrust.
  const mass = r.haul ? 0.72 : 1, cruise = sec.speed * r.D.speed * (1 + extra * 0.08) * r.up.engine; r.cruise = sec.speed * r.D.speed * (1 + extra * 0.08); const want = powered ? cruise * r.th / CRUISE : 0, helped = S.assist !== 'Off', vp = P.v.dot(nose);
  const am = !powered ? 0 : helped ? (vp < want ? Math.min((want - vp) * (1.1 + high * 0.6), (46 + high * 34) * mass * r.up.engine) : 0) : r.th * 80 * mass * r.up.engine; P.v.addScaledVector(nose, am * sput * dt);
  // RCS translation: your arrow keys first, then the flight assist cancels the slide that is left over
  const amax = { Off: 40, Low: 34, Standard: 84, High: 130 }[S.assist] * (powered ? 1 : 0) * r.up.rcs * mass, man = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)); al.set(0, 0, 0);
  qi.copy(P.q).invert(); lat.copy(P.v).applyQuaternion(qi);
  if (amax) {
    if (helped) { const g = { Low: 1.5, Standard: 2.6, High: 4.2 }[S.assist]; al.x = (sx * 34 - lat.x) * g; al.y = (sy * 34 - lat.y) * g; const l = Math.hypot(al.x, al.y), mx = amax * (1 - high * 0.25); if (l > mx) { al.x *= mx / l; al.y *= mx / l; } }
    else { al.x = sx * amax; al.y = sy * amax; }
    if (sz) al.z = -sz * 40; else if (helped && vp > want) al.z = Math.min((vp - want) * 1.5, 68);
  }
  al.x *= al.x > 0 ? jl : jr; al.y *= (jl + jr) / 2; // the left jets push to the right, and the other way
  P.v.addScaledVector(right, al.x * dt).addScaledVector(up, al.y * dt).addScaledVector(nose, -al.z * dt); P.aL.addScaledVector(al, dt / RCS_LIN);
  r.slide = Math.hypot(lat.x, lat.y); if (live) r.energy = Math.max(0, r.energy - man * 1.6 * r.D.drain * r.up.drain * dt); r.man = man; r.retro = al.z > 3; P.v.clampLength(0, 700);
  // Tides
  if (sec.tide && live) {
    const was = r.tide; r.tide -= dt; if (was > 2 && r.tide <= 2) { ui.call('Tide pulse, hold left', true); audio.tide(); }
    if (r.tide < 0) { const f = Math.sin(clamp(-r.tide / 2, 0, 1) * Math.PI); t1.set(0.92, -0.38, 0); P.v.addScaledVector(t1, 58 * f * dt); C.trauma = Math.max(C.trauma, 0.42 * f); if (r.tide < -2) r.tide = Math.max(6, 9 - extra); }
  }
  // Distance to the lane. The ship may leave it, but the energy cells are only there.
  field.lane(d, t1); t0.copy(P.p).sub(t1).setZ(0); const off = Math.hypot(t0.x, t0.y / 0.8); r.out = off > 230 ? off : 0;
  P.p.addScaledVector(P.v, dt);
  r.thr = !powered || r.th < 0.01 ? 0 : helped ? 0.1 + 0.35 * r.th + 0.55 * clamp(am / 50, 0, 1) : r.th; r.thr *= sput; r.boost = powered ? high : 0; r.top = Math.max(r.top, P.v.length());
  if (!live) return;
  // Energy
  r.energy = Math.max(0, r.energy - (0.8 + 2.8 * Math.min(1, r.th / CRUISE) + 8.5 * high) * r.D.drain * r.up.drain * dt * inT);
  // No energy: the ship coasts and can still hit things. A cell starts the engines again; after ten seconds the pilot may give up.
  if (r.energy <= 0) { if (!r.empty) { ui.call('Engines out', true); audio.warn(); } r.empty = (r.empty || 0) + dt; } else r.empty = 0;
  if (r.energy > 0 && r.energy < TANK * 0.22) { r.low -= dt; if (r.low <= 0) { audio.warn(); r.low = 2.4; } } else r.low = 0;
  if (-P.p.z > r.far) { gain((-P.p.z - r.far) * 0.5 * mult()); r.far = -P.p.z; }
  if (r.chain) { r.ct -= dt; if (r.ct <= 0) r.chain = 0; }
  // Cells
  for (const c of field.cells) { if (c.got || r.over || Math.abs(c.p.z - P.p.z) > r.up.reach + 5) continue; const L = c.p.distanceTo(P.p); if (L < r.up.reach || c.pull) { c.pull = (c.pull || 0) + dt; c.p.addScaledVector(P.v, dt).lerp(P.p, Math.min(1, dt / Math.max(dt, 0.33 - c.pull))); } /* moves with the ship, so it always arrives */ if (L < 5.6 || c.pull > 0.33) { c.got = 1; if (c.kind) { take(c.kind); continue; } r.cells++; link(c.val > 1 ? 6 : 4); gain((c.val > 1 ? 600 : 250) * mult()); r.energy = Math.min(TANK, r.energy + (c.val > 1 ? RICH : CELL)); audio.collect(r.chain % 12, c.val > 1); fx.collect(P.p, P.v, c.val > 1 ? 26 : 9); r.glow = 1; } }
  // Rocks
  r.inv -= dt; r.scr = (r.scr || 0) - dt; const qs = P.q; let threat = 0;
  for (const k of field.rocks) {
    if (k.gone || k.free > field.T) continue; t0.copy(k.p).sub(P.p); const L = t0.length(); if (L > k.r * 1.35 + 14) continue;
    const s = field.surface(k, P.p) - 1.6; if (s < 40) { k.near = Math.min(k.near, s); threat = Math.max(threat, 1 - s / 14); }
    if (k.near < 5.5 && !k.done && t0.dot(P.v) < 0) { k.done = 1; const sp = P.v.length(); if (k.hit <= 0 && k.r > 2.2 && sp > 45 && r.inv < 0) { const q = 1 - Math.max(0, k.near) / 5.5; r.passes++; if (r.t - (r.lastP ?? -9) < 0.4) trick('Threaded', 300); r.lastP = r.t; link(); gain((60 + 90 * q) * mult()); if (r.energy > 0) r.energy = Math.min(TANK, r.energy + 4); shake(0.1 + 0.16 * q); audio.pass(clamp(t0.dot(right) / 10, -1, 1), q); input.rumble(0.25 + q * 0.3, 110); ui.call(q > 0.75 ? 'Paint scraper' : 'Close pass'); } }
    for (const [x, y, z, rad] of r.hits) {
      t1.set(x, y, z).applyQuaternion(qs).add(P.p); const pen = rad - field.surface(k, t1, null); if (pen <= 0) continue;
      const n = t2; field.surface(k, t1, n); const vn = -(P.v.dot(n) - k.v.dot(n)); if (vn <= 0) { P.p.addScaledVector(n, pen + 0.05); break; }
      const at = t1.addScaledVector(n, -rad).clone(), nn = n.clone(), kv = k.v.clone(), mu = crash(k, nn, vn); k.hit = 1; if (!k.gone) P.p.addScaledVector(nn, pen + 0.05);
      if (strike(at, nn, vn, kv, k.r, null, mu)) return; if (k.gone) { slow = 1; slowT = 0; } // the ship flies through what it breaks, without a pause
      break;
    }
  }
  if (hazards(dt) || rivalStep()) return;
  jobStep(dt); flareStep(dt); stormStep(dt); salvageStep(); tricks(dt, am);
  if (r.o.escort && !r.over && esc.f.p.distanceTo(P.p) < 85) { r.ammo = Math.min(Math.max(15, r.ammo), r.ammo + dt * 0.55); }
  if (r.o.escort && esc.at >= r.end && !r.over) return finish('win');
  r.threat = lerp(r.threat || 0, threat, ease(3, dt));
  // Gates and sectors
  const g = field.gates.find(g => !g.done && g.d <= -P.p.z); if (g) { g.done = 1; t0.copy(g.p).sub(P.p).setZ(0); if (t0.length() < 30) { r.energy = Math.min(TANK, r.energy + 90); gain(500 * mult()); link(2); audio.gate(); r.shock = { p: g.p.clone(), t: 0 }; if (!S.flashes) r.flash = 0.25; if (hunt.active) { hunt.relay(); ui.call('Relay reached, the hunter falls back'); } else ui.call('Relay reached, energy up'); } else ui.call('Relay missed', true); }
  if (i !== r.si && !r.school) { if (i > r.si && rivals.list.some(k => k.on && k.d > d - 900)) { const n = rivals.place(d); if (n === 1) { gain(600 * mult()); setTimeout(() => ui.call('First at the relay'), 900); } else if (r.job?.type !== 'race') setTimeout(() => ui.call(`Number ${n} at the relay`), 900); } r.si = i; rec.sector = Math.max(rec.sector, i); game.store(); look.a = look.b; look.b = i; look.t = 0; look.baked = 0; ui.title(sec.name, sec.note); r.tide = 6; }
  if (beyond && !r.past && !r.school) { r.past = true; audio.gate(); ui.title('Past the limit', 'No pilot has a chart for this. The field gets denser until you stop.'); }
}

// Ammunition starts the guns for a short time. A plate repairs a quarter of the hull.
const AMMO = 14, AMMO_MAX = 30, PLATE = 25, HUNT_AMMO = 4; // in the pursuit mode a load is smaller, but only firing uses it
function take(kind) {
  const r = run; link(3); r.glow = 1; fx.collect(P.p, P.v, 22, kind === 1 ? [6, 2, 0.3] : [2, 2.8, 4.4]);
  if (kind === 1) { r.ammo = r.o.hunt ? Math.min(12, r.ammo + 3 * r.up.ammo) : Math.min(AMMO_MAX, r.ammo + AMMO * r.up.ammo); gain(200 * mult()); audio.load(); ui.call(S.pdc ? 'Guns loaded' : `Guns loaded, ${input.device === 'touch' ? 'tap PDC' : 'press ' + keyName(S.keys.pdc)} to use them`); }
  else if (r.hull < 100 || r.parts && PARTS.some(k => r.parts[k] < 100)) { if (r.parts) { const w = PARTS.reduce((a, b) => r.parts[b] < r.parts[a] ? b : a); for (const k of PARTS) r.parts[k] = k === w ? 100 : Math.min(100, r.parts[k] + 25); } r.hull = Math.min(100, r.hull + PLATE); ui.hull(r.hull); gain(200 * mult()); audio.plate(); ui.call(`Hull repaired to ${r.hull}%`); } else { gain(600 * mult()); audio.plate(); ui.call('Hull is full, extra points'); }
}
function milestones() { const was = rank(rec); setTimeout(() => { if (rank(rec) !== was) ui.toast(rank(rec), 'New rank'); }); for (const [n, pay] of award(rec, run)) { ui.toast(n, `Milestone, ${num(pay)} credits`); audio.medal(); game.store(); } }
// Maneuvers that give extra points
function trick(name, n) { run.tricks = (run.tricks || 0) + 1; gain(n * mult()); link(2); ui.call(name); audio.pass(0, 0.6); }
function tricks(dt, am) {
  const r = run, sp = P.v.length(); if (r.school) return; r.rollA = Math.abs(P.w.z) < 0.7 || r.rollA * P.w.z < 0 ? 0 : r.rollA + P.w.z * dt; if (r.threat > 0.05) r.risk = r.t; if (Math.abs(r.rollA) > 6.28 && sp > 55) { r.rollA = 0; if (r.t - (r.risk ?? -9) < 1.6) trick('Barrel roll', 200); }
  r.flipT = (r.flipT || 0) - dt; if (sp > 55 && nose.dot(P.v) / sp < -0.88) r.back = r.t; if (r.back && r.t - r.back < 0.1 && am > 20 && r.flipT < 0) { r.flipT = 14; trick('Flip and burn', 350); }
}
const quiet = r => r.o.hunt || r.o.trial || r.o.daily || r.o.school || r.o.escort || /race|courier|clean/.test(r.job?.type || '');
// Debris storm: for nine seconds, rocks cross your path from one side
function stormStep(dt) {
  const r = run, M = r.mods.storm; if (quiet(r) || r.si < 2 && !M) return; const S0 = r.st ??= { t: M ? 9 : 34 + Math.random() * 30, n: 0 }, was = S0.t; if (was > 5 && was < 6 && r.fl && r.fl.t < 17 && !M) return; S0.t -= dt; if (S0.t > 5) return;
  if (was > 5) { S0.s = Math.random() < 0.5 ? -1 : 1; S0.hull = r.hull; field.lane(-P.p.z + 30, t0); field.lane(-P.p.z - 10, t1); S0.d = t0.sub(t1).normalize().cross(t1.set(0, 1, 0)).multiplyScalar(-S0.s).setY((Math.random() - 0.5) * 0.4).normalize().clone(); ui.call(`Debris storm from the ${S0.s > 0 ? 'right' : 'left'}`, true); audio.warn(); }
  if (S0.t > 0) return; if (S0.t > -9) { S0.n -= dt; while (S0.n < 0) { S0.n += 0.15; const t = 2.6 + Math.random() * 1.4, sp = 62 + Math.random() * 34; t0.set((Math.random() - 0.5) * 90, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 120).add(P.p).addScaledVector(P.v, t).addScaledVector(S0.d, -sp * t); if (t0.distanceTo(P.p) < 70) continue; field.add(t0, 1.6 + Math.random() ** 2 * 4, { ...SECTORS[r.si], drift: 0 }, { still: true }); const k = field.rocks[field.rocks.length - 1]; k.v.copy(S0.d).multiplyScalar(sp); k.grow = 0; k.w *= 3; } return; }
  if (S0.t < -12.5) { r.st = null; if (M) (r.st = { t: 14 + Math.random() * 8, n: 0 }); if (r.hull >= S0.hull) { r.storms = (r.storms || 0) + 1; link(4); gain(1800 * mult()); audio.gate(); ui.call('Through the storm, no damage'); } }
}
function stormText(r) { const s = r.st; return !s || s.t > 5 || s.t < -9 ? '' : s.t > 0 ? `Debris storm in ${Math.ceil(s.t)} s, from the ${s.s > 0 ? 'right' : 'left'}` : 'Debris storm'; }
// Lost cargo beside the lane: a reason to leave the line
function salvageStep() {
  const r = run, d = -P.p.z; if (quiet(r) && !r.o.escort || r.job) return; r.sal ??= d + 480;
  if (d + 900 > r.sal) { field.line(r.sal, t0); const an = Math.random() * 6.28, q = 38 + Math.random() * 36; t0.x += Math.cos(an) * q; t0.y += Math.sin(an) * q * 0.75; field.clearAround(t0, 13); haz.put('crate', t0, { w: 0.5, ax: V(0.3, 1, 0.2).normalize(), salv: 1 }); r.sal += 1000 + Math.random() * 800; }
  r.crate = null; let bl = 430; for (const h of haz.list) { if (!h.salv || h.gone) continue; const L = h.p.distanceTo(P.p); if (L < 17) { h.gone = 1; loot(h); } else if (L < bl && t0.copy(h.p).sub(P.p).dot(P.v) > 0) { bl = L; r.crate = h; } }
}
function loot(h) {
  const r = run, x = Math.random(); r.salvage = (r.salvage || 0) + 1; link(4); gain(500 * mult()); audio.load(); fx.collect(h.p, P.v, 26, [5, 3, 0.8]);
  if (x < 0.5) { const c = Math.round((60 + r.si * 25 + Math.random() * 60) / 10) * 10; r.paid = (r.paid || 0) + c; rec.cr += c; game.store(); ui.call(`Salvage, ${c} credits`); } else if (x < 0.75) { r.energy = TANK; ui.call('Salvage, full tank'); } else { r.ammo = Math.min(AMMO_MAX, r.ammo + 20); ui.call('Salvage, ammunition'); }
}
// Railgun
function shootRail() { const r = run, cost = COST * r.up.rail; if (r.mods.guns) return ui.call('No weapons on this flight'); if (rail.dial !== null) return; if (r.energy < cost + 8) { ui.call('Not enough energy for the railgun', true); audio.back(); return; } if (rail.trigger() && !r.school) r.energy -= cost; }
// Solar flare: ten seconds of warning, then hide in the shade of a rock. In the open, the radiation takes energy and disturbs the sensors.
const WARN = 10, BURST = 3.6, fs = V();
function shaded(p) { const sd = sky.u.uSun.value; for (const k of field.rocks) { if (k.gone || k.r < 5) continue; fs.copy(k.p).sub(p); const s = fs.dot(sd); if (s > 0 && s < 460 && fs.lengthSq() - s * s < (k.r * 0.95) ** 2) return true; } return false; }
function findShade() { // the best place behind a large rock that the ship can still reach
  const sd = sky.u.uSun.value; let best = null, bc = 1e9; for (const k of field.rocks) { if (k.gone || k.r < 7 || k.p.distanceToSquared(P.p) > 440 * 440) continue; fs.copy(k.p).addScaledVector(sd, -(k.r * 1.3 + 9)).sub(P.p); const f = fs.dot(nose), side = Math.sqrt(Math.max(0, fs.lengthSq() - f * f)); if (f < 60) continue; const c = side * 1.6 + Math.abs(f - 240) * 0.4 - Math.min(k.r, 40) * 2.2; if (c > bc) continue; const q = fs.clone().add(P.p); if (field.rocks.some(o => o !== k && !o.gone && o.p.distanceToSquared(q) < (o.r * 1.35 + 7) ** 2)) continue; bc = c; best = { k, p: q }; } return best;
}
function flareStep(dt) {
  const r = run, o = r.o; if (r.si < 1 || o.hunt || o.trial || o.daily || o.school || r.past || o.escort || C.night || /race|courier/.test(r.job?.type || '')) { r.fl = null; return; }
  const F = r.fl ??= { t: 42 + Math.random() * 35, f: 0, safe: false, in: 0, chk: 0, at: null }, was = F.t; F.t -= dt; if (F.t > WARN) return;
  if (was > WARN && !findShade()) { F.t = WARN + 4; return; } // only when there is a place to hide
  if (was > WARN) { ui.call('Solar flare in 10 seconds', true); audio.warn(); F.in = 0; F.at = null; }
  if ((F.chk -= dt) < 0) { F.chk = 0.12; F.safe = shaded(P.p); const A = F.at; if (A) A.p.copy(A.k.p).addScaledVector(sky.u.uSun.value, -(A.k.r * 1.3 + 9)); if (F.t > 0 && !F.safe && (!A || A.k.gone || fs.copy(A.p).sub(P.p).dot(nose) < -10)) F.at = findShade(); }
  if (F.t > 0) { const n = Math.ceil(F.t); if (n !== F.n && n <= 3) audio.beep(520, 0.12); F.n = n; return; }
  if (was > 0) audio.burst(BURST); const q = clamp(-F.t / BURST, 0, 1); F.f = Math.sin(q * Math.PI) ** 0.6; if (F.safe) F.in += dt; else { r.energy = Math.max(0, r.energy - 24 * F.f * r.D.drain * dt); C.trauma = Math.max(C.trauma, 0.2 * F.f); if (Math.random() < dt * 26) audio.tick(0.7); }
  if (q >= 1) { const ok = F.in > BURST * 0.75; r.fl = null; run.fl = { t: 85 + Math.random() * 40, f: 0, safe: false, in: 0, chk: 0, at: null }; if (ok) { r.flares = (r.flares || 0) + 1; link(4); gain(1500 * mult()); audio.gate(); ui.call('The rock took the flare'); } else ui.call('The flare is over'); }
}
function flareText(r) { const F = r.fl; return !F || F.t > WARN ? '' : F.t > 0 ? `Solar flare in ${Math.ceil(F.t)} s${F.safe ? ', you are in the shade' : ''}` : F.safe ? 'Solar flare, you are in the shade' : 'Solar flare, energy is falling'; }
function trialText(r) { const T = r.trial, g = r.over ? null : T.compare(r.t, -P.p.z); return `${r.t.toFixed(1)} s${g == null || r.t < 1.5 ? '' : g > 0.05 ? `, ${g.toFixed(1)} s behind` : g < -0.05 ? `, ${(-g).toFixed(1)} s ahead` : ', level'}`; }
function photoWorld() { cam.getWorldDirection(look3); field.frozen = true; field.update(0, P.p, cam.position, time, { Low: 0.55, Medium: 0.8, High: 1.1, Ultra: 2 }[gfx().rockDetail] * 1.2, P.v, look3); field.frozen = false; fx.update(0, cam.position, P.v, time); sunView(); }
function sunView() { const u = post.u; t0.copy(cam.position).addScaledVector(sky.u.uSun.value, 1000); t1.copy(t0).applyMatrix4(cam.matrixWorldInverse); t0.project(cam); const o = Math.max(Math.abs(t0.x), Math.abs(t0.y)); u.sun.value.set(t0.x * 0.5 + 0.5, t0.y * 0.5 + 0.5, t1.z < 0 && !C.night ? clamp((1.5 - o) / 0.5, 0, 1) : 0); }
function giveUp() { if (run && !run.over && run.empty > 10) finish('energy'); }
function record() { const s = Math.round(run.score); if (run.o.school || run.o.trial || run.o.escort) return false; if (run.o.custom) { const b = rec.custom || 0; rec.custom = Math.max(b, s); game.store(); return s > b; } if (run.o.daily) { const D = rec.daily, k = run.o.daily, was = D[k] || 0; D[k] = Math.max(was, s); for (const x of Object.keys(D).sort().slice(0, -10)) delete D[x]; game.store(); return s > was; } const B = run.o.hunt ? rec.hunt : rec.best, b = B[rec.diff] || 0; rec.far = Math.max(rec.far, -P.p.z); if (s > b) B[rec.diff] = s; game.store(); return s > b; }
// Contact with something solid. n: surface normal at `at`, vn: closing speed, kv: speed of the other body. Returns true when the run ends.
// Damage in percent: it grows with the speed of the impact and with the size of the other body.
const harm = (vn, size) => 26 * (vn / 60) ** 1.35 * clamp((size / 8) ** 0.45, 0.45, 2.2);
// Two bodies hit. The ship weighs as much as a rock of 3 units (9 m) radius, so a small rock hardly slows it and a large one stops it.
// mu: part of the total mass that is in the rock. The energy that each kilogram of rock takes decides if it holds, splits or breaks to pieces.
const SHIP_MASS = 125, SPLIT = 8, SMASH = 34;
function crash(k, n, vn) {
  const m = k.r ** 3, mu = m / (m + SHIP_MASS), e = vn * Math.sqrt(1 - mu) * (1 + (k.dmg || 0) / tough(k.r)), smash = vn > 13 && e > SMASH, split = vn > 13 && !smash && e > SPLIT, J = (smash ? 1 : split ? 1.15 : 1.4) * vn;
  P.v.addScaledVector(n, J * mu); field.bump(k); k.v.addScaledVector(n, -J * (1 - mu)); if (!smash && !split) return mu;
  const dir = n.clone().negate(); run.broke = (run.broke || 0) + 1; if (smash) pdc.kill(k, dir, false, 0); else splitRock(k, dir, 3 + vn * 0.12); return mu;
}
// Two or three real rocks stay. They move apart, away from the ship. dir: direction of the push
function splitRock(k, dir, pw, own = false) {
  const n = dir.clone().negate(); pdc.kill(k, dir, own, 1);
  const s1 = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).cross(n).normalize(), s2 = s1.clone().cross(n);
  for (const [r, x, y, z] of [[0.72, 0.5, 0, 0.15], [0.62, -0.55, 0.2, 0.2], ...(k.r > 6 ? [[0.45, -0.1, -0.65, 0.3]] : [])]) { const o = s1.clone().multiplyScalar(x).addScaledVector(s2, y).addScaledVector(dir, z); field.add(t0.copy(k.p).addScaledVector(o, k.r), k.r * r, SECTORS[run.si], { still: true }); const c = field.rocks[field.rocks.length - 1]; c.v.copy(k.v).addScaledVector(o, pw / 0.6); c.sd = k.sd; c.heat = k.heat; c.ice = k.ice; c.cell = k.cell; c.w = (Math.random() - 0.5) * 1.2; c.born = field.T; c.free = field.T + 0.3; c.done = 1; }
}
function strike(at, nn, vn, kv, size, txt, mu = 1) {
  const r = run;
  if (vn < 13) { if (r.scr <= 0) { r.scr = 0.1; audio.scrape(); fx.sparks(at, nn, P.v, 14, 16); shake(0.12); input.rumble(0.3, 60); } return false; }
  t0.copy(at).sub(P.p).cross(nn).multiplyScalar(Math.min(0.5, vn * 0.008) * mu); qi.copy(P.q).invert(); P.w.add(t0.applyQuaternion(qi)).clampLength(0, 3.2); /* an off-centre hit spins the ship */ rep.event('hit', at, nn, kv, kv.clone().addScaledVector(P.v, 0.4));
  return hurt(harm(vn, size), vn, txt, at);
}
// Hard difficulty: the ship has parts, and a hit damages the part that it touches.
const PARTS = ['sensors', 'jetsL', 'jetsR', 'gunL', 'gunR', 'tank', 'engine'], PART_NAME = { sensors: 'Sensors', jetsL: 'Left jets', jetsR: 'Right jets', gunL: 'Left gun', gunR: 'Right gun', tank: 'Tank', engine: 'Engine' };
const PART_AT = { sensors: [[0, 0.3, -6.6]], jetsL: [[-1.25, 0, -3.9], [-2.3, 0, 3.05]], jetsR: [[1.25, 0, -3.9], [2.3, 0, 3.05]], gunL: [[-2.4, 0, 0.9]], gunR: [[2.4, 0, 0.9]], tank: [[0.4, 1.3, 0.6], [-0.5, -1.25, -0.8]], engine: [[0.7, 0.8, 4.6], [-0.8, -0.6, 5]] };
const fit = k => run?.parts ? run.parts[k] / 100 : 1;
function partAt(p) { const l = hp.copy(p).sub(P.p).applyQuaternion(qi.copy(P.q).invert()); if (l.z < -4.4) return 'sensors'; if (l.z > 3.9) return 'engine'; if (Math.abs(l.x) < 1.25 || Math.abs(l.y) > 1.1 && Math.abs(l.x) < 1.6) return 'tank'; return (l.z > -0.4 && l.z < 2.2 ? 'gun' : 'jets') + (l.x < 0 ? 'L' : 'R'); }
function breakPart(k, dmg) { const p = run.parts, was = p[k]; for (const q of PARTS) p[q] = Math.max(0, Math.round(p[q] - dmg * (q === k ? 2.4 : dmg > 30 ? 0.4 : 0))); return `, ${PART_NAME[k].toLowerCase()} ${p[k] === 0 && was > 0 ? 'out' : 'hit'}`; }
// Smoke, sparks and fire at the damaged places. The replay uses the recorded values.
function wounds(dt, parts) {
  if (!parts || !ship.root.visible) return; const R = Math.random, B = V();
  for (const k of PARTS) {
    const h = parts[k] / 100; if (h > 0.76) continue; const bad = 1 - h, gas = k === 'tank' || k.startsWith('jets');
    for (const o of PART_AT[k]) {
      t0.set(...o).applyQuaternion(P.q).add(P.p).addScaledVector(P.v, -dt); t1.set(o[0] || 0.01, o[1] + (o[0] ? 0 : 0.6), k === 'engine' ? 1.5 : 0).normalize().applyQuaternion(P.q);
      if (R() < bad * dt * 38) { B.set(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(gas ? 2.5 : 1.6).addScaledVector(t1, gas ? 7 * bad : 2).addScaledVector(nose, -9 - R() * 8).add(P.v); fx.emit(t0, B, 0.5 + R() * 0.7, 0.09 + bad * 0.1, gas ? [0.13, 0.15, 0.17] : [0.05, 0.045, 0.045], { a: gas ? 0.08 : 0.55, grow: 0.7 + bad * 0.7, stretch: 0 }); }
      if (h < 0.5 && R() < bad * dt * 5) for (let i = 0; i < 7; i++) { B.set(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(15).addScaledVector(t1, 5).add(P.v); fx.emit(t0, B, 0.2 + R() * 0.4, 0.05, k === 'sensors' || k.startsWith('gun') ? [2, 3.4, 7] : [7, 3, 0.8], { stretch: 0.02 }); }
      if (h < 0.3 && !gas && R() < dt * 30) { B.copy(t1).multiplyScalar(1.5).addScaledVector(nose, -5 - R() * 4).add(P.v); fx.emit(t0, B, 0.16 + R() * 0.2, 0.22 + R() * 0.2, [4.5, 1.5, 0.3], { stretch: 0, grow: 0.5 }); }
    }
  }
}
function hurt(raw, vn, txt, at) {
  const r = run; if (r.inv > 0) return false;
  if (r.job?.type === 'clean') jobEnd(false, 'Contract failed, cargo broken');
  const dmg = Math.max(1, Math.round(raw * r.D.harm)), k = clamp(dmg / 40, 0.15, 1); r.hull = Math.max(0, r.hull - dmg); r.inv = 0.4 + 0.9 * k; r.chain = 0; ui.hull(r.hull); shake(0.3 + 0.6 * k); audio.hit(clamp(vn / 80, 0.2, 1)); input.rumble(1, 320); const what = r.parts ? breakPart(partAt(at || P.p), dmg) : ''; r.dmg = 0.4 + 0.6 * k; r.hitFx = 0.3 + 0.7 * k; slow = 0.2; slowT = 0.09;
  if (r.hull <= 0) { finish('hull', vn, txt); return true; } ui.call(`Hull −${dmg}%${what}`, true); return false;
}
// After the pilot ends the run, the dead ship still bounces off what it meets
function drift(dt) {
  P.p.addScaledVector(P.v, dt); P.v.multiplyScalar(Math.exp(-0.5 * dt)); if (!ship.root.visible) return;
  const push = (gap, n, rad) => { const pen = rad - gap; P.p.addScaledVector(n, pen + 0.05); const vn = -P.v.dot(n); if (vn > 0) P.v.addScaledVector(n, vn * 1.4); };
  for (const [x, y, z, rad] of run.hits) {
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
      if (h.arm) { h.arm += dt; r.hazard = true; if (L > 1) h.v.lerp(hv.copy(P.p).sub(h.p).multiplyScalar(20 / L), ease(3, dt)); if (L < 9 || h.arm > 3.2) { h.gone = 1; rep.event('boom', h.p, h.v); shake(clamp(1 - L / 60, 0, 0.7)); if (L < 15) { hv.copy(P.p).sub(h.p).normalize(); P.v.addScaledVector(hv, 26); if (hurt(28, 45, 'A mine broke the hull. Go around a mine at more than 45 m, or be gone before it closes in.', h.p)) return true; } continue; } }
    }
    if (h.k === 'crate' || L > h.R + 14) continue; if (h.k !== 'mine') r.hazard = true;
    if (haz.arcDist(h, P.p) < 3.6 && r.inv <= 0) { r.energy = Math.max(0, r.energy - 40); if (!S.flashes) r.flash = 0.2; fx.sparks(P.p, nose, P.v, 60, 40, [3, 2.4, 7]); if (hurt(22, 40, 'An arc broke the hull. The arc flickers before it fires: wait, or fly past a pylon.', t2.set(0, 0, -6).applyQuaternion(P.q).add(P.p))) return true; ui.call('Arc hit, energy lost', true); }
    for (const [x, y, z, rad] of r.hits) {
      hp.set(x, y, z).applyQuaternion(P.q).add(P.p); const pen = rad - haz.surface(h, hp, hn, hv); if (pen <= 0) continue;
      P.p.addScaledVector(hn, pen + 0.05); const vn = hv.dot(hn) - P.v.dot(hn); if (vn <= 0) break; P.v.addScaledVector(hn, vn * 1.35); h.hit = 1;
      if (strike(hp.clone().addScaledVector(hn, -rad), hn.clone(), vn, hv.clone(), 14, vn * 3 > 200 ? null : 'The hull broke against a wreck. Watch how it turns, then pass behind the part that moves away.')) return true; break;
    }
  }
  return false;
}
function trialEnd(r) {
  const i = r.from, t = Math.round(r.t * 100) / 100, old = rec.trial[i], m = medal(i, t), best = !old || t < old.t, up = Math.max(0, m - (old?.m || 0)) * 150 * (1 + i * 0.25), g = goals(i); if (best) rec.trial[i] = { t, m: Math.max(m, old?.m || 0), g: r.trial.g }; if (up) { rec.cr += up; r.paid = (r.paid || 0) + up; } game.store();
  return { best, big: secs(t), title: m ? `${MEDAL[m][0].toUpperCase()}${MEDAL[m].slice(1)} medal` : 'Relay reached', why: (old ? best ? `${(old.t - t).toFixed(2)} s faster than your best.` : `${(t - old.t).toFixed(2)} s slower than your best.` : 'Your first time on this course. Next time, a ghost flies it with you.') + (m < 3 ? ` You need ${g[m]} s for ${MEDAL[m + 1]}.` : '') };
}
function escortEnd(r) {
  const i = r.from, hp = esc.hp, old = rec.escort[i] || 0, best = hp > old, pay = Math.round(320 * (1 + 0.35 * i) * r.D.score * (0.3 + 0.7 * hp / 100) / 10) * 10; if (best) rec.escort[i] = hp; r.saved = 1; rec.cr += pay; r.paid = (r.paid || 0) + pay; rec.sector = Math.max(rec.sector, Math.min(SECTORS.length - 1, i + 1)); game.store();
  return { best, big: `${hp}%`, title: hp > 94 ? 'Perfect delivery' : 'Freighter delivered', why: `The freighter reached the relay with ${hp}% of its hull. ${old ? `Your best here is ${Math.max(old, hp)}%.` : 'The next sector is open.'}` };
}
function schoolEnd() { rec.st.school = 1; game.store(); return { best: false, big: '', title: 'You can fly', why: 'You know all the controls now. The outer ring is the first real flight: stay in the lane, collect the cells and watch your speed.' }; }
function finish(why, vn, txt) {
  const r = run, win = why === 'win'; r.over = true; r.endT = 0; let isBest = record(), W = null; if (win) { audio.gate(); W = r.trial ? trialEnd(r) : r.o.escort ? escortEnd(r) : schoolEnd(); isBest = W.best; } else if (why === 'lost') W = { best: false, big: num(r.score), title: 'Freighter lost', why: 'Too many rocks reached the freighter. Fly beside it, keep the guns loaded, and use the railgun on the rock with the red ring.' }; tally(rec, r); milestones(); const pay = bank(), d = -P.p.z, nm = r.past ? 'past the limit' : SECTORS[r.si].at;
  r.overT = field.T; if (r.job) jobEnd(false); if (why === 'hull') { rep.event('boom', P.p, P.v.clone().multiplyScalar(0.35)); if (r.haul) for (const h of haz.list) if (h.held) h.gone = 1; shake(1); ship.root.visible = false; r.shock = { p: P.p.clone(), t: 0 }; if (!S.flashes) r.flash = 0.22; slow = 0.16; slowT = 0.55; P.v.multiplyScalar(0.3); input.rumble(1, 700); }
  r.res = { win: W, title: W ? W.title : why === 'hull' ? `Lost ${nm}` : `Adrift ${nm}`, why: W ? W.why : why === 'hull' ? txt || (vn * 3 > 200 ? `The hull broke in a ${Math.round(vn * 3)} m/s impact. Lower the throttle earlier: a slower ship turns in less space.` : 'The hull broke. It does not repair itself: collect the pale blue plates near the lane.') : 'The energy ran out. High throttle burns it fast, and the cells are only in the lane.',
    score: r.score, isBest, from: r.from, o: r.o, hull: why === 'hull', si: r.si, d, job: r.job && (r.job.state === 'done' ? `Contract complete: ${num(r.job.pay)} credits` : 'Contract failed'), stats: [['Credits', '+' + num(pay + (r.paid || 0))], ...(r.trial ? [['Gold', secs(goals(r.from)[2])], ['Your best', rec.trial[r.from] ? secs(rec.trial[r.from].t) : 'None']] : []), ['Distance', `${((d - r.d0) * 0.003).toFixed(1)} km`], ['Cells', num(r.cells)], ['Close passes', num(r.passes)], ...(r.o.hunt ? [['Missiles shot', num(r.shot || 0)], ['Missiles dodged', num(r.dodged || 0)], ['Hunters shaken off', num(r.shaken || 0)], ['Hunters destroyed', num(r.kills || 0)]] : [['Rocks shot', num(r.shot || 0)]]), ['Maneuvers', num(r.tricks || 0)], ...(r.salvage ? [['Salvage', num(r.salvage)]] : []), ['Best multiplier', `×${Math.max(1, r.bestChain)}`], ['Top speed', `${num(r.top * 3)} m/s`]] };
}

// ---------------------------------------------------------------- camera, HUD, frame
// Title screen: a fast flight through obstacles that stand in the way. Each maneuver goes around what you see ahead.
const sm = (s, a = 0, b = 1) => { const x = clamp((s - a) / (b - a), 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }, bump = (s, a, b, c, d) => sm(s, a, b) - sm(s, c, d), TAU = Math.PI * 2, V0 = 62;
// T: seconds. f(s): { yaw, pitch, roll, x, y: offset from the straight path, v: speed, thr }. ob: [when, kind, x, y, radius]
const CRUISE_SEG = { T: 0.8, f: () => ({}), ob: [] };
const SHOW = [
  { T: 2.7, f: s => ({ x: -16.5 * bump(s, 0.12, 0.44, 0.58, 0.92), roll: 0.95 * bump(s, 0.08, 0.24, 0.3, 0.48) - 0.8 * bump(s, 0.56, 0.7, 0.76, 0.95) }), ob: [[0.52, 'rock', 0, 0, 9]] },   // slide around a rock
  { T: 3, f: s => ({ y: 17 * bump(s, 0.12, 0.44, 0.56, 0.9), x: -5 * Math.sin(s * Math.PI), roll: TAU * sm(s, 0.12, 0.88), pitch: 0.35 * bump(s, 0.08, 0.25, 0.3, 0.5) - 0.35 * bump(s, 0.55, 0.7, 0.75, 0.95) }), ob: [[0.5, 'rock', 1, -1, 9.5]] }, // barrel roll over a rock
  { T: 5.6, f: s => ({ y: 12.5 * (bump(s, 0.04, 0.2, 0.27, 0.45) - bump(s, 0.27, 0.45, 0.55, 0.73) + bump(s, 0.55, 0.73, 0.8, 0.97)), x: -4 * Math.sin(s * Math.PI), roll: 0.9 * Math.sin(s * TAU * 1.5), pitch: 0.4 * Math.cos(s * TAU * 1.85) * bump(s, 0, 0.12, 0.88, 1) }), ob: [[0.235, 'rock', 0, -3, 7.5], [0.5, 'rock', 0, 3, 7.5], [0.765, 'rock', 0, -3, 7.5]] }, // over, under, over
  { T: 8.4, f: s => ({ v: V0 - 46 * sm(s, 0.21, 0.46) + 46 * sm(s, 0.72, 0.97), yaw: Math.PI * (sm(s, 0.03, 0.2) + sm(s, 0.52, 0.7)), y: 20 * bump(s, 0.4, 0.6, 0.74, 0.96), x: -5 * bump(s, 0.4, 0.6, 0.74, 0.96), thr: s > 0.2 && s < 0.46 || s > 0.71 ? 1 : 0 }), ob: [[0.66, 'rock', 8, -19, 25]] }, // flip and burn: too big to pass at full speed
  { T: 3.8, f: s => ({ roll: -2 * TAU * sm(s, 0.05, 0.95), x: 5 * Math.sin(sm(s) * TAU), y: 4 * Math.sin(sm(s) * TAU * 2), v: V0 + 18 * bump(s, 0.1, 0.4, 0.6, 0.95), thr: s < 0.5 ? 1 : 0.4 }), ob: [[0.5, 'ring', 0, 0, 0]] }, // corkscrew through a broken ring
  { T: 2.7, f: s => ({ x: -13.5 * bump(s, 0.12, 0.44, 0.58, 0.92), roll: 1.45 * bump(s, 0.1, 0.4, 0.6, 0.9) }), ob: [[0.52, 'girder', 0, 0, 0]] }, // on its side past a girder
  { T: 3.6, f: s => ({ x: -9 * bump(s, 0.05, 0.3, 0.7, 0.95), y: -5 * Math.sin(sm(s) * TAU), roll: TAU * sm(s, 0.1, 0.7), v: V0 + 34 * bump(s, 0.1, 0.45, 0.65, 1), thr: s < 0.55 ? 1 : 0.3 }), ob: [[0.4, 'mine', 5, 7, 0], [0.5, 'mine', 7, -6, 0], [0.6, 'mine', 4, 2, 0]] }, // full throttle past mines before they go off
];
const M = { t: 0, thr: 0.4, boost: 0, d: 0, plan: [], ev: [], last: -1, i: 0 }, mq = new T.Quaternion(), qe = new T.Quaternion(), md = V(), ma = V();
const along = (g, s) => { let d = 0; const n = 60; for (let i = 0; i < n; i++) d += (g.f((i + 0.5) / n * s).v ?? V0) * g.T * s / n; return d; };
function menuReset(d) { M.t = 0; M.d = d; M.plan = [{ g: CRUISE_SEG, d, L: along(CRUISE_SEG, 1), i: -1 }]; M.ev = []; M.last = -1; M.fresh = true; M.bag = []; }
function menuPlan() {
  let e = M.plan[M.plan.length - 1];
  while (e.d + e.L < M.d + 1680) {
    if (!M.bag.length) M.bag = SHOW.map((_, i) => i).sort(() => Math.random() - 0.5); let i = M.bag.pop(); if (i === e.i) { M.bag.unshift(i); i = M.bag.pop(); } const g = S.calm ? { ...CRUISE_SEG, T: 6 } : SHOW[i]; e = { g, i, d: e.d + e.L, L: along(g, 1) }; M.plan.push(e);
    for (const [s, kind, x, y, r] of g.ob) {
      const D = e.d + along(g, s); field.line(D + 4, t1).sub(field.line(D - 4, t0)).normalize(); field.line(D, t0); t0.x += x; t0.y += y;
      if (kind === 'rock') { field.add(t0, r, { ...SECTORS[ui.sel ?? 0], drift: 0 }, { still: true }); const k = field.rocks[field.rocks.length - 1]; k.w *= 0.5; }
      else if (kind === 'ring') haz.put('ring', t0, { q: new T.Quaternion().setFromUnitVectors(V(0, 0, -1), t1).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -0.7)), ax: t1.clone(), w: 0.04 });
      else if (kind === 'girder') haz.put('girder', t0, { q: new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2 - 0.12) });
      else M.ev.push({ d: D + 30, h: haz.put('mine', t0, { arm: 1, v: V(), sd: Math.random() }) });
    }
  }
}
function menuFlight(dt) {
  if (dt < 1e-5) return; menuPlan(); let e = M.plan[0]; M.t += dt;
  if (M.t > e.g.T) { M.t -= e.g.T; M.plan.shift(); e = M.plan[0]; M.d = e.d; M.d += V0 * M.t; } const s = M.t / e.g.T, o = { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, v: V0, thr: 0.45, ...e.g.f(s) }; M.i = e.i; M.s = s; M.d += o.v * dt;
  for (const x of M.ev) if (!x.done && M.d > x.d) { x.done = 1; x.h.gone = 1; fx.explode(x.h.p, t0.set(0, 0, 0)); } M.ev = M.ev.filter(x => !x.done);
  field.line(M.d + 8, md).sub(field.line(M.d - 8, t1)).normalize(); field.line(M.d, t0); t0.x += o.x; t0.y += o.y; t1.copy(t0).sub(P.p).divideScalar(dt); if (M.fresh) { P.v.copy(t1.copy(md).multiplyScalar(V0)); M.fresh = false; ma.set(0, 0, 0); }
  t2.copy(t1).sub(P.v).divideScalar(dt); ma.lerp(t2, ease(14, dt)); P.v.copy(t1); P.p.copy(t0);
  qi.copy(P.q).invert(); t0.copy(ma).applyQuaternion(qi); if (t0.z < 0 || Math.abs(t0.z) < 8) t0.z = 0; P.aL.addScaledVector(t0.clampLength(0, RCS_LIN), dt / RCS_LIN); M.thr = o.thr; M.boost = o.thr > 0.9 ? 0.7 : 0; // the engine does the forward push
  m4.lookAt(t1.set(0, 0, 0), md, t2.set(0, 1, 0)); mq.setFromRotationMatrix(m4).multiply(qe.setFromEuler(E.set(o.pitch, o.yaw, o.roll, 'YXZ'))); qe.copy(P.q).invert().multiply(mq); if (qe.w < 0) qe.set(-qe.x, -qe.y, -qe.z, -qe.w); fol.set(qe.x, qe.y, qe.z).multiplyScalar(2 * 9);
  for (const k of ['x', 'y', 'z']) { const a = clamp((fol[k] - P.w[k]) * 14, -14, 14); P.w[k] += a * dt; P.aW[k] += a / 14 * dt; }
  const wl = P.w.length(); if (wl > 1e-6) P.q.multiply(Q.setFromAxisAngle(t1.copy(P.w).divideScalar(wl), wl * dt)).normalize();
}
const mP = V(), mQ = new T.Quaternion(), m4 = new T.Matrix4(), cP = V(), cQ = new T.Quaternion();
function orbit(dt) { // menu shot: low behind the left engine, with the planet beyond
  field.line(-P.p.z, lp); t0.copy(P.p).sub(lp).multiplyScalar(0.92); C.off ??= V(); C.off.lerp(t0, C.t ? ease(3.2, dt) : 1); lp.add(C.off); // the camera follows a dodge a moment later, so that the move is visible
  C.t += dt; const a = -0.98 + Math.sin(C.t * 0.11) * (S.calm ? 0.2 : 0.3), wide = cam.aspect > 1; const R0 = wide ? 27 : 33; mP.set(Math.sin(a) * R0, 3.2 + Math.sin(C.t * 0.13) * 1.2, Math.cos(a) * R0).add(lp);
  t0.copy(lp); t1.copy(lp).sub(mP).setY(0).normalize(); t2.set(-t1.z, 0, t1.x); t0.addScaledVector(t2, wide ? -5.6 : 0); t0.y += wide ? 0.4 : -3; m4.lookAt(mP, t0, t1.set(0, 1, 0)); mQ.setFromRotationMatrix(m4);
}
function chase(dt) {
  const v = C.view, back = input.back && state === 'play', io = inside() && !back, k0 = ease(14, dt), L = input.look; C.yaw -= L.x * (io ? 1.1 : 1.9); C.pitch -= L.y * (io ? 0.9 : 1.4); C.zoom = clamp(C.zoom * 1.12 ** L.zoom, io ? 0.45 : 0.55, io ? 1.25 : 2.4); L.x = L.y = L.zoom = 0;
  if (io) C.yaw = clamp(C.yaw, -2.2, 2.2); else if (Math.abs(C.yaw) > Math.PI) { const w = Math.sign(C.yaw) * 2 * Math.PI; C.yaw -= w; C.sy -= w; } C.pitch = clamp(C.pitch, io ? -1.1 : -1.45, io ? 1.1 : 1.45);
  C.sy += (C.yaw - C.sy) * k0; C.sp += (C.pitch - C.sp) * k0; C.sz += (C.zoom - C.sz) * k0;
  if (io) { // fixed to the ship; the head moves a little under acceleration
    cQ.copy(P.q); const s = deck.sway, a = S.calm ? 0 : 0.022; s.lerp(t0.set(-P.aL.x * a, -P.aL.y * a, -P.aL.z * a + run.boost * a * 1.6), ease(5, dt)); if (v === 'Cockpit') cP.copy(deck.root.position).add(s); else cP.set(0, 0.1, -8.1); cP.applyQuaternion(P.q).add(P.p); C.cq.copy(P.q);
    cQ.multiply(Q.setFromEuler(E.set(C.sp + (v === 'Cockpit' ? -0.03 : 0), C.sy, 0))); const cr = SECTORS[run.si].speed * run.D.speed, f = (v === 'Cockpit' ? S.cockFov : S.fov) * C.sz + (S.calm ? 0 : clamp((P.v.length() - cr) / cr, 0, 1) * 6); C.fov += (clamp(f, 25, 115) - C.fov) * (C.fv === v ? ease(6, dt) : 1); C.fv = v; return;
  }
  const calm = S.calm, hi = v === 'High', dist = C.sz * (hi ? 1.25 : 1) * { Close: 12, Standard: 14.5, Far: 20 }[S.camDist] * (cam.aspect < 0.8 ? 1.35 : 1);
  if (S.camMode === 'Level') { if (Math.abs(nose.y) < 0.985) lev.set(0, 1, 0); else lev.set(0, 1, 0).applyQuaternion(C.cq); m4.lookAt(aim.set(0, 0, 0), nose, lev); Q.setFromRotationMatrix(m4); C.cq.slerp(Q, ease(6, dt)); } else C.cq.slerp(P.q, ease(7, dt));
  const sp = P.v.length(), acc = run.boost; C.pull += ((calm ? 0 : acc * 3.6 - (run.retro ? 1.8 : 0)) - C.pull) * ease(2.6, dt);
  cQ.copy(C.cq); cQ.multiply(Q.setFromEuler(E.set(back ? 0 : C.sp, back ? Math.PI : C.sy, 0))); cP.set(P.w.y * 0.6, dist * (hi ? 0.62 : 0.29) - P.w.x * 0.5, dist + C.pull).applyQuaternion(cQ).add(P.p); cQ.multiply(Q.setFromEuler(E.set(hi ? -0.36 : -0.075, 0, 0)));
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
  const ck = !!run && C.view === 'Cockpit' && !(input.back && state === 'play') && C.blend >= 1 && ship.root.visible; deck.root.visible = ck; ship.ext.visible = !ck; ship.uIn.value = ck ? 1 : 0; cam.near = ck ? 0.08 : 0.3; document.body.classList.toggle('cockpit', ck && Math.abs(C.sy) < 0.6 && C.sp < 0.35);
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
  [() => `The ${{ Mint: 'green', Yellow: 'yellow', Blue: 'blue', White: 'white' }[S.energyColour]} cells are fuel. Follow the line.`, () => run.cells > 1],
  [() => 'Orange shells load the guns. Pale blue plates repair the hull.', () => run.ammo > 0 || run.t > 40],
  [say({ touch: () => 'Faster and Slower move the throttle', pad: () => 'A raises the throttle, B lowers it', keys: () => `${kn('boost')} raises the throttle, ${kn('brake')} lowers it` }), () => Math.abs(run.th - CRUISE) > 0.1],
  [() => 'High throttle burns more energy. Without energy the engines stop.', () => false],
];
// Ship plan: one shape for each part, and the name of the worst one
function plan(r) {
  const e = $('h-plan'), key = r.parts ? PARTS.map(k => r.parts[k]).join() : ''; if (e.key === key) return; e.key = key; e.hidden = !key; if (!key) return;
  let w = PARTS[0]; for (const k of PARTS) { const v = r.parts[k], c = v > 75 ? 'ok' : v > 40 ? 'mid' : v > 0 ? 'bad' : 'bad out'; for (const s of e.querySelectorAll(`[data-p=${k}]`)) s.setAttribute('class', c); if (v < r.parts[w]) w = k; }
  e.lastElementChild.textContent = r.parts[w] > 99 ? 'All parts good' : `${PART_NAME[w]} ${r.parts[w]}%`;
}
function hudRefresh() { ui.redraw(); ui.last = {}; }
const warns = [...document.querySelectorAll('.warn')], vis = (e, on) => { if (e.v !== on) { e.v = on; e.style.visibility = on ? 'visible' : 'hidden'; } };
function hud(dt) {
  const r = run, d = -P.p.z, sp = P.v.length(), low = r.energy < TANK * 0.22;
  ui.t('h-score', num(r.score)); ui.t('h-speed', String(Math.round(sp * 3))); ui.t('h-sas', S.sas === 'Off' ? 'SAS off' : 'SAS'); $('h-sas').classList.toggle('off', S.sas === 'Off'); ui.t('h-pdc', r.ammo > 0 ? `PDC ${Math.ceil(r.ammo)} s` : 'PDC'); $('h-pdc').classList.toggle('off', !S.pdc); $('h-pdc').classList.toggle('none', S.pdc && !r.ammo); $('h-pdc').classList.toggle('hot', pdc.level > 0.3); ui.t('h-enum', String(Math.ceil(r.energy))); ui.t('h-elab', r.empty ? 'No energy' : low ? 'Energy low' : 'Energy');
  ui.st('h-en', 'transform', `scaleX(${(r.energy / TANK).toFixed(3)})`); r.lag = r.lag > r.energy ? Math.max(r.energy, r.lag - dt * 78) : r.energy; ui.st('h-elag', 'transform', `scaleX(${(r.lag / TANK).toFixed(3)})`); $('cluster').classList.toggle('low', low);
  ui.st('h-thr', 'transform', `scaleY(${r.th.toFixed(3)})`); ui.t('h-tnum', `Throttle ${Math.round(r.th * 100)}%`);
  $('h-chain').classList.toggle('on', r.chain > 0); if (r.chain) { $('h-chain').lastElementChild.textContent = `×${mult()}`; $('h-chain').firstElementChild.style.transform = `scaleX(${(r.ct / CHAIN).toFixed(2)})`; }
  ui.st('h-mark', 'left', (clamp(d / TOTAL, 0, 1) * 100).toFixed(1) + '%'); const c = sectorAt(d); ui.t('h-sector', r.school ? 'Flight school' : r.out ? `Lane ${num(r.out * 3)} m away, no cells here` : r.away ? 'Wrong way, turn around' : c.beyond ? `Past the limit by ${num((d - TOTAL) * 0.003)} km` : c.sec.name);
  const k = ease(8, dt); lag.x += (P.w.y * 13 - lag.x) * k; lag.y += (P.w.x * 10 - lag.y) * k; if (!S.calm) $('cluster').style.translate = `${lag.x.toFixed(1)}px ${lag.y.toFixed(1)}px`;
  const E0 = $('b-end'), give = r.empty > 10 && !r.over; if (E0.on !== give) { E0.on = give; E0.classList.toggle('on', give); } if (give) { const t = { touch: 'Tap here to end the run', pad: 'Press X to end the run' }[input.device] || 'Press Enter to end the run'; if (E0.textContent !== t) E0.textContent = t; }
  const J = r.job, jt = jobText(), race = rivals.mode === 'race' ? `Number ${rivals.place(d)} of 4` : '', ft = flareText(r); if (!hunt.active) ui.t('h-job', r.trial ? trialText(r) : r.school ? (r.school.i < 0 ? '' : `Lesson ${Math.min(r.school.i + 1, r.school.count)} of ${r.school.count}`) : r.o.escort ? [`Freighter ${esc.hp}%, ${esc.f.p.distanceTo(P.p) > 110 ? `${num(esc.f.p.distanceTo(P.p) * 3)} m ${esc.wait ? 'ahead, waiting' : t0.copy(esc.f.p).sub(P.p).dot(P.v) < 0 ? 'behind you' : 'ahead'}` : `relay ${num(Math.max(0, r.end - esc.at) * 3)} m`}`] : [stormText(r), ft, jt, race].filter(Boolean).join('  ·  ').replace('  ·  ', ', ')); if (!hunt.active) $('h-job').classList.toggle('bad', J?.state === 'failed' || r.trial?.gap > 0.05 || !!ft && !r.fl.safe || !!stormText(r) || r.o.escort && esc.hp < 40); { const k = rail.dial, e = $('m-rail'); vis(e, k !== null); if (k !== null) { e.style.strokeDashoffset = (100 - Math.abs(k) * 100).toFixed(1); e.classList.toggle('hot', k > 0); } }
  huntHud(r);
  // Nose cross, path dot
  const on = C.blend > 0.9 && !r.over; const sf = fit('sensors'), lost = sf < 0.76 && noise3(time * 2.6, 8.1, 3.3) > 0.1 + sf * 0.45 || r.fl?.f > 0.15 && !r.fl.safe && noise3(time * 7, 2.1, 6.3) > -0.15; $('marks').style.opacity = on && !lost ? 1 : 0; $('marks').classList.toggle('blind', sf < 0.35); plan(r);
  const behind = input.back && state === 'play'; if (on) {
    proj(t0.copy(P.p).addScaledVector(nose, 170), t0); proj(t1.copy(P.v).normalize().multiplyScalar(170).add(P.p), t1); $('m-nose').setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); vis($('m-nose'), t0.z < 1); vis($('m-vel'), t1.z < 1); vis($('m-line'), t0.z < 1 && t1.z < 1); const v = $('m-vel'), l = $('m-line'); v.setAttribute('cx', t1.x.toFixed(1)); v.setAttribute('cy', t1.y.toFixed(1)); l.setAttribute('x1', t0.x); l.setAttribute('y1', t0.y); l.setAttribute('x2', t1.x); l.setAttribute('y2', t1.y);
    let n = 0; if (S.markers) for (const q of [...(esc.active ? esc.rocks.slice(0, 2) : []), ...haz.list.filter(h => h.arm), ...field.rocks]) { if (n > 2) break; const thr = esc.active && q.atk && n < 2; t0.copy(q.p).sub(P.p); t1.copy(P.v).sub(q.v); const vv = t1.lengthSq(), tt = t0.dot(t1) / vv; if (!thr && (tt < 0.12 || tt > 1.7)) continue; t2.copy(t1).multiplyScalar(tt).sub(t0); if (!thr && t2.length() > (q.r || 16) * 0.95 + 2.5) continue; const D = q.p.distanceTo(cam.position); proj(q.p, t1); if (t1.z > 1) continue; const e = warns[n++]; e.setAttribute('cx', t1.x.toFixed(1)); e.setAttribute('cy', t1.y.toFixed(1)); e.setAttribute('r', Math.min(innerHeight * 0.7, (q.r || 3) * 1.12 / D / Math.tan(cam.fov * 0.00873) * innerHeight / 2 + 4).toFixed(1)); e.style.opacity = thr ? 1 : clamp(1.7 - tt, 0.25, 1); } warns.forEach((e, i) => vis(e, i < n));
    const g = field.gate, G = $('m-gate'); if (g && !behind && g.d - d < 1200) { proj(g.p, t0); if (t0.z > 1) t0.x = innerWidth - t0.x; t0.x = clamp(t0.x, 40, innerWidth - 40); t0.y = clamp(t0.y, 60, innerHeight - 150); G.setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); const tx = `Relay ${num((g.d - d) * 3)} m`; if (G.tx !== tx) G.lastElementChild.textContent = G.tx = tx; vis(G, true); } else vis(G, false);
    const jm = $('m-job'), FA = r.fl && r.fl.t < WARN && !r.fl.safe && r.fl.at, jh = FA || J?.state === 'open' && J.mark || r.crate; if (jh) { proj(jh.p, t0); const back = t0.z > 1; if (back) { t0.x = innerWidth - t0.x; t0.y = innerHeight - 170; } jm.setAttribute('transform', `translate(${clamp(t0.x, 40, innerWidth - 40).toFixed(1)} ${clamp(t0.y, 90, innerHeight - 170).toFixed(1)})`); const tx = FA ? `Shade ${num(FA.p.distanceTo(P.p) * 3)} m` : jh === r.crate ? `Salvage ${num(r.crate.p.distanceTo(P.p) * 3)} m` : `${num(J.dist * 3)} m`; if (jm.tx !== tx) jm.lastElementChild.textContent = jm.tx = tx; } vis(jm, !!jh);
    rivals.list.forEach((k, n) => { const e = $('m-r' + n); let ok = k.on; if (ok) { proj(t1.copy(k.p).addScaledVector(up, 4), t0); ok = t0.z < 1 && t0.x > 0 && t0.x < innerWidth && t0.y > 30; if (ok) { e.setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); const tx = `${k.name} ${num(k.p.distanceTo(P.p) * 3)} m`; if (e.tx !== tx) e.firstElementChild.textContent = e.tx = tx; } } vis(e, ok); });
    { let m = 0; for (const q of field.cells) { const z = P.p.z - q.p.z; if (m > 1 || !q.kind || q.got || z < 12 || z > 520) continue; proj(t1.copy(q.p).addScaledVector(up, -5), t0); if (t0.z > 1 || t0.x < 0 || t0.x > innerWidth || t0.y > innerHeight - 120 || t0.y < (innerWidth < 600 ? 275 : 128)) continue; const e = $('m-p' + m++); e.setAttribute('transform', `translate(${t0.x.toFixed(1)} ${(t0.y + 16).toFixed(1)})`); const tx = `${q.kind === 1 ? 'Ammunition' : 'Hull plate'} ${num(q.p.distanceTo(P.p) * 3)} m`; if (e.tx !== tx) e.firstElementChild.textContent = e.tx = tx; vis(e, true); } for (; m < 2; m++) vis($('m-p' + m), false); }
    { const L = hunt.active ? hunt.list.filter(m => !m.lost) : []; for (let i = 0; i < 3; i++) { const e = $('m-m' + i), m = L[i]; vis(e, !!m); if (!m) continue; lev.copy(m.p).applyMatrix4(cam.matrixWorldInverse); proj(m.p, t0); const seen = lev.z < 0 && t0.x > 20 && t0.x < innerWidth - 20 && t0.y > 20 && t0.y < innerHeight - 20; e.classList.toggle('seen', seen); if (seen) e.setAttribute('transform', `translate(${t0.x.toFixed(1)} ${t0.y.toFixed(1)})`); else { const a = Math.atan2(-(lev.y - Math.max(0, lev.z) * 0.12), lev.x), R0 = Math.min(innerWidth, innerHeight) * 0.24; e.setAttribute('transform', `translate(${innerWidth / 2 + Math.cos(a) * R0} ${innerHeight / 2 + Math.sin(a) * R0}) rotate(${a * 57.3 + 90})`); } } }
    // Arrow to the next cell when it is out of view
    let best = r.out ? { p: field.lane(d + 120, lp) } : null, bd = r.out ? 0 : 420; for (const q of field.cells) { if (q.kind) continue; const z = P.p.z - q.p.z; if (z > 25 && z < bd) { bd = z; best = q; } } const M = $('m-cell'); let show = false;
    if (best && !behind && !r.school) { t0.copy(best.p).project(cam); lev.copy(best.p).applyMatrix4(cam.matrixWorldInverse); if (lev.z > 0) t0.set(lev.x * 9, lev.y * 9, 2); if (t0.z > 1 || Math.abs(t0.x) > 0.96 || Math.abs(t0.y) > 0.96) { const a = Math.atan2(-t0.y * innerHeight, t0.x * innerWidth), R0 = Math.min(innerWidth, innerHeight) * 0.3; M.setAttribute('transform', `translate(${innerWidth / 2 + Math.cos(a) * R0} ${innerHeight / 2 + Math.sin(a) * R0}) rotate(${a * 57.3 + 90})`); show = true; } } vis(M, show);
  }
  if (r.school) { const t = r.over ? '' : r.school.text || ''; if (r.said !== t) ui.hint(r.said = t); } else if (S.hints && rec.runs <= 3 && r.from === 0 && !hunt.active && !r.trial && !r.over) { const h = HINTS[r.hint]; r.ht += dt; if (!h || r.ht < 0) ui.hint(''); else if (r.t > 4.3) { if (!r.hs) { r.hs = r.ht; ui.hint(h[0]()); } if ((h[1]() && r.ht - r.hs > 1.6) || r.ht - r.hs > 7) { r.hint++; r.hs = 0; r.ht = -3; ui.hint(''); } } } else if ($('h-hint').classList.contains('on')) ui.hint('');
}

// Distance strip: you are at the right end, the red part is hammerlock range
function huntHud(r) {
  const e = $('h-hunt'), on = hunt.active; if (e.hidden === on) { e.hidden = !on; document.body.classList.toggle('hunt', on); e.children[0].style.width = HAMMER / FAR * 100 + '%'; } if (!on) return; const X = d => (clamp(1 - d / FAR, 0, 1) * 100).toFixed(1) + '%', m = hunt.next, [, h, L] = e.children;
  h.style.left = X(hunt.dist); h.classList.toggle('bad', hunt.near); L.style.transform = `scaleX(${hunt.lock.toFixed(2)})`; for (let i = 0; i < 4; i++) { const k = hunt.list[i], n = e.children[3 + i]; n.style.display = k && !k.lost ? 'block' : 'none'; if (k) n.style.left = X(k.D); }
  ui.t('h-dec', `Decoys ${hunt.decoys}`); const tb = $('t-dec'), tx = `Decoy ${hunt.decoys}`; if (tb.textContent !== tx) tb.textContent = tx; h.style.visibility = hunt.away > 0 ? 'hidden' : '';
  ui.t('h-job', r.over ? '' : hunt.away > 0 && !m ? 'No hunter on the sensors' : hunt.far > 0.4 && !m ? `Losing the hunter, ${Math.max(1, Math.ceil(5 - hunt.far))} s` : m ? `Missile ${num(m.D * 3)} m` : hunt.lock > 0.02 ? `Lock ${Math.round(hunt.lock * 100)}%, hunter ${num(hunt.dist * 3)} m` : `Hunter ${num(hunt.dist * 3)} m`); $('h-job').classList.toggle('bad', !!m || hunt.near);
}
function snap() { rep.snap(run.overT ?? field.T, { score: Math.round(run.score), result: run.res.title, si: run.si, look: [look.a, look.b, look.t * look.t * (3 - 2 * look.t)], planet: planetAng, paint: rec.paint }); }
function startReplay(file) { state = 'replay'; input.playing = false; dyn = ceil = 1; acc = cnt = good = 0; resize(); /* full resolution */ audio.muffle(false); rep.start(file); ui.screen('replay'); ui.film(rep); }
function endReplay() { if (!run) { state = 'wait'; game.toMenu(); return; } /* an opened file */ rep.stop(); state = 'end'; audio.muffle(true); ui.end(run.res); }
function frame(dt, paused) {
  if (!paused) {
    time += dt; slowT -= dt; if (slowT < 0) slow = Math.min(1, slow + dt * (run?.over ? 0.8 : 7)); let g = dt * slow; const film = state === 'replay';
    if (film) { g = rep.step(dt); if (g < 0) { endReplay(); g = 0; } deck.root.visible = false; ship.ext.visible = true; ship.uIn.value = 0; document.body.classList.remove('cockpit'); }
    else if (run) {
      const n = Math.max(1, Math.ceil(g / (1 / 110))); for (let i = 0; i < n; i++) { if (run.over) drift(g / n); else step(g / n); }
      if (run.over) { run.endT += dt; run.thr = run.boost = 0; if (run.endT > (ship.root.visible ? 0.6 : 2.5) && state === 'play') { snap(); if (S.replay && run.res.hull && rep.file) return startReplay(rep.file); state = 'end'; input.playing = false; audio.muffle(true); ui.end(run.res); } }
    } else if (state !== 'wait') menuFlight(g);
    basis(); ship.root.position.copy(P.p); ship.root.quaternion.copy(P.q);
    if (g > 0 && !film) { P.aL.divideScalar(g); P.aW.divideScalar(g); }
    if (!film) camera(g || 1e-5);
    if (look.t < 1) { look.t = Math.min(1, look.t + dt / 5); const s = look.t * look.t * (3 - 2 * look.t); setLook(look.a, look.b, s); const q = Math.floor(look.t * 3); if (q > look.baked) { look.baked = q; sky.update(cam, planetAng, time, post.h); bakeEnv(); } }
    const s = sectorAt(run || film ? Math.max(0, -P.p.z) : startOf(ui.sel ?? 0) + 1200), nx = SECTORS[Math.min(5, s.i + 1)].planet, pa = s.i === 5 ? lerp(41, 47, s.t) : lerp(s.sec.planet, nx, s.t); planetAng += (pa - planetAng) * ease(0.8, dt);
    cam.getWorldDirection(look3); field.update(g, P.p, cam.position, time, { Low: 0.55, Medium: 0.8, High: 1.1, Ultra: 2 }[gfx().rockDetail] * 1.2, P.v, look3);
    if (run && !film) rivals.update(run.over ? g : g, { d: -P.p.z }, field, run.cruise || 80, time);
    if (run?.haul && !film) for (const h of haz.list) if (h.held) { h.held = Math.min(2, h.held + g * 2); t0.set(0, -3.2, 0).applyQuaternion(P.q).add(P.p); h.p.lerp(t0, h.held >= 2 ? 1 : h.held - 1); h.q.slerp(P.q, h.held - 1); }
    { if (run && !film) hunt.update(g, run, run.cruise || 80, time); if (run && !film) esc.update(g, run, run.cruise || 80, time); rail.update(g, !!run && !run.over && !film, run ? COOL * run.up.railT : COOL);
    if (run?.trial && !film) { const h = rivals.hunter, G = run.over ? null : run.trial.pose(run.t); h.on = !!G && G.p.distanceTo(P.p) > 15; if (G) { h.p.copy(G.p); h.q.copy(G.q); } rivals.show(h, h.p, h.q, h.on, 0.7, time); }
    if (film || run) hunt.draw(film ? rep.missiles || [] : hunt.list, g, P.v);
      const chased = !!run?.o.hunt && !film, on = !!run && !run.over && !film && S.pdc && !run.mods.guns && run.ammo > 0 && (!chased || hunt.alert) && (!run.o.escort || esc.rocks.some(k => k.eta < 6) || run.ammo > 14); pdc.update(g, cam.position, { live: on, film, haul: !!run?.haul, from: rep.from, to: rep.t, guns: rep.guns, targets: chased ? hunt.list : null, health: run?.parts ? [fit('gunR'), fit('gunL')] : null }); wounds(g, film ? rep.parts : run?.parts);
      if (on && (chased || run.o.escort ? pdc.firing : pdc.ready)) { run.ammo = Math.max(0, run.ammo - g); if (!run.ammo) { ui.call('Guns empty'); audio.back(); } } } // the time counts only while the guns are out, or in a pursuit while they fire
    haz.update(g, P.p, cam.position, time, field.T);
    if (run && !film) rep.record(run.thr, run.boost, run.parts && PARTS.map(k => run.parts[k]));
    ship.update(g, time, { thrust: film ? rep.thr : run ? run.thr : M.thr, boost: film ? rep.boost : run ? run.boost : M.boost, dead: film ? !ship.root.visible : !!run?.over, a: P.aL, w: P.aW }, cam); fx.update(g, cam.position, P.v, time); P.aL.set(0, 0, 0); P.aW.set(0, 0, 0);
    if (deck.root.visible) { ship.engineLight.intensity = 0; const g0 = field.gate; deck.update(dt, { input, thr: run.thr, boost: run.boost, throttle: run.th, retro: run.retro, q: P.q, v: P.v, speed: P.v.length(), slide: run.slide || 0, relay: g0 ? g0.d + P.p.z : null, sas: S.sas, jets: ship.jt.array, level: ship.level, energy: run.energy, tank: TANK, energyCol: ENERGY[S.energyColour][1], hull: run.hull, ammo: run.ammo, sector: s.beyond ? 'Past the limit' : s.sec.name, tide: !!s.sec.tide && run.tide < 2, hazard: run.hazard }); }
    if (run && !film) hud(dt);
    // Follow light
    const sd = sky.u.uSun.value; t0.copy(P.p).addScaledVector(nose, 62); const tx = 230 / (shOld || 1024); t0.set(Math.round(t0.x / tx) * tx, Math.round(t0.y / tx) * tx, Math.round(t0.z / tx) * tx); sun.target.position.copy(t0); sun.position.copy(t0).addScaledVector(sd, 320);
    t1.copy(sky.u.uCen.value).normalize(); bounce.target.position.copy(P.p); bounce.position.copy(P.p).addScaledVector(t1, 100); bounce.intensity = (0.35 + planetAng * 0.022) * (C.night ? 0.1 : 1);
    const r = run, u = post.u, sp = P.v.length(); u.time.value = time % 100;
    if (r) { for (const [k, f] of [['dmg', 2.2], ['flash', 3], ['hitFx', 3.2]]) r[k] = Math.max(0, (r[k] || 0) - dt * f); u.dmg.value = r.over || film ? 0 : Math.max(r.dmg * (S.flashes ? 0.4 : 1), r.hull < 25 ? 0.16 + 0.06 * Math.sin(time * 5) : 0); { const F = film ? 0 : r.fl?.f || 0; u.flash.value = r.flash + (S.flashes ? 0 : F * (r.fl?.safe ? 0.02 : 0.09 + 0.05 * noise3(time * 9, 1, 2))); sun.intensity = sun.base * (1 + 1.8 * F); } u.caHit.value = S.aberration ? r.hitFx + r.boost * 0.12 : 0;
      if (r.shock) { r.shock.t += dt * slow; proj(r.shock.p, t0); const q = r.shock.t; u.shock.value.set(t0.x / innerWidth, 1 - t0.y / innerHeight, q * 1.5, t0.z < 1 && !S.calm ? Math.max(0, 1 - q / 0.9) : 0); if (q > 1) r.shock = null; } else u.shock.value.w = 0; } else { u.dmg.value = u.flash.value = u.caHit.value = u.shock.value.w = 0; }
    u.ca.value = !film && gfx().aberration ? 1 : 0; if (film) u.caHit.value = u.shock.value.w = 0; // the replay is a sharp picture
    // Speed blur only while you look and fly straight ahead. A turn, a slide or a turned camera makes the picture sharp at once.
    { cam.getWorldDirection(t0); const off = t0.angleTo(P.v), turn = Math.hypot(P.w.x, P.w.y, P.w.z * 0.5), k = r && !film && !S.calm && !deck.root.visible ? clamp(1 - (off - 0.07) / 0.1, 0, 1) * clamp(1 - (turn - 0.08) / 0.2, 0, 1) : 0; C.straight = Math.min(k, (C.straight || 0) + dt * 0.8); u.blur.value = S.blur / 100 * clamp((sp - 60) / 130, 0, 1) * 0.22 * C.straight; } t0.copy(P.v).normalize().multiplyScalar(500).add(cam.position).project(cam); u.cen.value.set(clamp(t0.x * 0.5 + 0.5, 0, 1), clamp(t0.y * 0.5 + 0.5, 0, 1));
    sunView();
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
  if (state === 'play' && input.pdc) { S.pdc = !S.pdc; game.store(); audio.ok(); ui.call(S.pdc ? (run.ammo > 0 ? 'Guns out' : 'Guns on, no ammunition') : 'Guns stowed'); }
  if (state === 'play' && input.rail && !run.over) shootRail();
  if (state === 'play' && input.decoy && hunt.active && !run.over) hunt.deploy();
  if (state === 'play' && input.view) { S.view = VIEWS[(VIEWS.indexOf(C.view) + 1) % VIEWS.length]; setView(S.view); game.store(); audio.move(); ui.call(S.view + ' view'); }
  if (state === 'play' && input.quit) giveUp();
  if (state === 'play' && input.center) { C.yaw = C.pitch = 0; C.zoom = 1; }
  if (state !== 'play') input.look.x = input.look.y = input.look.zoom = 0;
  if (state === 'replay') { for (const n of input.nav) if (n === 'b' || n === 'start') { endReplay(); break; } else game.film({ a: 'pause', up: 'view', left: 'slower', right: 'faster', down: 'again' }[n]); } else if (state === 'play') { if (input.pause) game.pause(); } else for (const n of input.nav) ui.nav({ a: 'a', b: 'b', start: 'start', lb: 'lb', rb: 'rb', up: 'up', down: 'down', left: 'left', right: 'right' }[n]);
  if (state === 'photo') { if (input.g2) { photo.turn(input.g2[0] * dt * 0.6, input.g2[1] * dt * 0.6); } photo.apply(); photoWorld(); }
  frame(dt, state === 'pause' || state === 'photo');
  fT += el; fN++; if (fT > 500) { if (S.fps === 'On') $('h-fps').textContent = `${Math.round(fN / fT * 1000)} fps, ${post.w} by ${post.h}`; fT = fN = 0; }
  if (shown && S.dynres && state === 'menu' && el < 900) { acc += el; if (++cnt >= 24) { if (acc / cnt > 42 && dyn > 0.4) { dyn = Math.max(0.4, dyn - 0.2); resize(); } acc = cnt = 0; } } // a slow computer still gets a smooth title screen
  else if (state === 'play' && S.dynres && el < 400) { // dynamic resolution
    acc += el; if (++cnt >= 60) { const av = acc / cnt, want = 1000 / Math.min(60, cap); acc = cnt = 0; if (av > want * 1.22 && dyn > 0.5) { ceil = dyn - 0.05; dyn = Math.max(0.5, dyn - 0.12); good = 0; resize(); } else if (av < want * 1.08 && dyn < ceil && ++good > 8) { dyn = Math.min(ceil, dyn + 0.06); good = 0; resize(); } }
  } else if (!S.dynres && dyn < 1) { dyn = ceil = 1; resize(); }
}
boot();
