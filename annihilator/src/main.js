import * as THREE from 'three';
import { MAPS, TOWERS, BOARD } from './data.js';
import { Game } from './sim.js';
import { View } from './view.js';
import { Rig } from './camera.js';
import { Post } from './post.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { environment, room } from './world.js';
import { thumbnails } from './models.js';

const KEY = 'annihilator', $c = document.getElementById('view');
let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* storage is off */ }

const app = {
  save, speed: 1, paused: false, held: false, placing: null, audio: new Audio(),
  store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage is off */ } },

  begin(map) { this.demo = false; this.load(map); this.ui.lives = this.ui.chalk = null; this.ui.begin(); this.rig.goal.d = this.rig.fit(); this.rig.home(); this.audio.play('wave'); },
  load(map) {
    this.view?.dispose(); this.game = new Game(map); this.view = new View(scene, this.game, this.rig, (e, k, d) => this.ui?.say(e, k, d));
    this.paused = this.held = false; this.speed = 1; this.placing = null; this.view.selected = null; this.slow = 0; this.ui?.clearFloats();
  },
  toTitle() { this.demoStart(); this.ui.title(); },
  // Behind the title, a small defense plays by itself.
  demoStart() {
    this.demo = true; this.load(MAPS[0]); const g = this.game; g.chalk = 1e5; g.wave = 8; g.preview = g.buildWave(8);
    for (const [t, x, z, k, l] of [['div', 0, -3, 3, 1], ['sub', 5, -3, 3, 1], ['lim', 8, -1, 0, 1], ['sub', 8, 2, 6, 1], ['root', 4, 2, 0, 1], ['add', -1, 3, 4, 1], ['sub', -6, 2, 2, 2], ['sub', -4, -3, 1, 2], ['div', -11, -3, 3, 2]]) { const w = g.wave; const b = g.build(t, x, z) || (g.map.unlock[t] ? null : (g.map = { ...g.map, unlock: { ...g.map.unlock, [t]: 1 } }, g.build(t, x, z))); if (b) { g.upgrade(b); g.dial(b, k); } g.wave = w; }
  },

  setSpeed(s) { this.speed = s; this.paused = false; }, setPause(p) { this.paused = p; },
  nextWave() { if (this.game.startWave()) { this.ui.note(null); if (this.placing && !this.shift) this.cancel(); } },
  pickTower(type, e) {
    if (this.placing === type) { this.cancel(); return; }
    if (this.game.chalk < TOWERS[type].cost) { this.audio.play('no'); this.ui.banner('', `${TOWERS[type].name} costs ${TOWERS[type].cost} chalk.`); return; }
    this.select(null); this.placing = type; this.audio.play('click'); this.dragCard = e ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; if (e) ptr.type = e.pointerType;
  },
  cancel() { this.placing = null; this.dragCard = null; this.view.setGhost(null); },
  select(t) { this.view.selected = t; this.ui.panel(t); if (t) this.audio.play('click'); },
  turnDial(d) { const t = this.view.selected; if (!t || !TOWERS[t.type].dial) return; const k = t.k; this.game.dial(t, t.k + d); this.audio.play(k === t.k ? 'no' : 'click'); this.ui.panel(t); },
  upgrade() { const t = this.view.selected; if (!t) return; if (this.game.upgrade(t)) this.ui.panel(t); else this.audio.play('no'); },
  sell() { const t = this.view.selected; if (t) { this.game.sell(t); this.select(null); } },
  place() {
    const s = this.spot; if (!s) return; const t = this.game.build(this.placing, s.x, s.z);
    if (!t) { this.audio.play('no'); return; }
    if (!this.shift || this.game.chalk < TOWERS[t.type].cost) { this.cancel(); if (TOWERS[t.type].dial && ptr.type === 'mouse') this.select(t); }
  },
  setQuality(q) { save.quality = q; this.store(); if (q !== 'auto') { post.level = q; scale = [0.75, 1, 1][q]; } else { post.level = 2; scale = 1; } resize(); },
};

const renderer = new THREE.WebGLRenderer({ canvas: $c, powerPreference: 'high-performance', antialias: false });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 1, 220), post = new Post(renderer);
let scale = 1; const rig = app.rig = new Rig(cam);
function resize() {
  const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2, 2560 / w) * scale; renderer.setPixelRatio(r); renderer.setSize(w, h, false);
  // Leave space for the tray by moving the image up a little.
  cam.aspect = w / h; cam.setViewOffset(w, h, 0, app.demo ? 0 : 34, w, h); cam.updateProjectionMatrix(); post.resize(Math.max(2, Math.floor(w * r)), Math.max(2, Math.floor(h * r)));
  if (rig.tall !== rig.was) { rig.was = rig.tall; rig.home(); } rig.goal.d = Math.min(rig.goal.d, rig.fit() * 1.25); if (app.view) app.view.fx.pm.uniforms.k.value = h * r;
}
const project = (x, y, z) => { v.set(x, y, z).project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }, v = new THREE.Vector3();

// ---- input
const ptr = { x: -1, y: -1, type: 'mouse', down: new Map(), over: false };
const ndc = (x, y) => [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2];
function groundAt(x, y) { const p = rig.ground(...ndc(x, y)); if (!p) return null; for (let i = 0; i < 3; i++) { const h = app.view.h(p.x, p.z), d = rig.ray.ray.direction, o = rig.ray.ray.origin, t = (h - o.y) / d.y; p.set(o.x + d.x * t, h, o.z + d.z * t); } return p; }
function enemyAt(x, y) { let best = null, bd = ptr.type === 'mouse' ? 34 : 46; for (const e of app.game.enemies) { const q = app.view.vis.get(e.id); if (!q?.sx && q?.sx !== 0) continue; const s = project(q.sx, q.sy, q.sz), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = e; } } return best; }
function towerAt(x, y) { let best = null, bd = 40; for (const t of app.game.towers) { const s = project(t.x, app.view.h(t.x, t.z) + 0.75, t.z), size = Math.max(24, 900 / rig.now.d), d = Math.hypot(s.x - x, s.y - y); if (d < Math.min(size, 64) && d < Math.max(bd, size)) { bd = d; best = t; } } return best; }
const playing = () => !app.demo && !app.ui.veil;

$c.addEventListener('pointerdown', e => {
  app.audio.start(); if (!playing()) return; ptr.type = e.pointerType; ptr.x = e.clientX; ptr.y = e.clientY; $c.setPointerCapture(e.pointerId);
  ptr.down.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, b: e.button, moved: false }); rig.vel.x = rig.vel.z = 0;
});
addEventListener('pointermove', e => {
  if (!playing()) return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.type = e.pointerType; ptr.over = e.target === $c; app.shift = e.shiftKey;
  const p = ptr.down.get(e.pointerId); if (!p) return; if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 7) return; p.moved = true;
  if (ptr.down.size === 2) {
    const o = [...ptr.down.entries()].find(([id]) => id !== e.pointerId)[1], a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (a > 0 && b > 0) rig.zoom(a / b, ...ndc((e.clientX + o.x) / 2, (e.clientY + o.y) / 2));
  } else if (p.b === 2) rig.turn(-(e.clientX - p.x) * 0.005, (e.clientY - p.y) * 0.004);
  else if (!(app.placing && ptr.type !== 'mouse')) { const a = rig.ground(...ndc(p.x, p.y)), b = a && rig.ground(...ndc(e.clientX, e.clientY)); if (b) rig.pan(...((A, B) => [A.x - B.x, A.z - B.z])(rig.ground(...ndc(p.x, p.y), new THREE.Vector3()), b)); }
  p.x = e.clientX; p.y = e.clientY;
});
addEventListener('pointerup', e => {
  const p = ptr.down.get(e.pointerId); ptr.down.delete(e.pointerId); if (!playing()) return;
  const c = app.dragCard; if (c && app.placing) { app.dragCard = null; if (Math.hypot(e.clientX - c.x, e.clientY - c.y) > 26) { aim(); if (document.elementFromPoint(e.clientX, e.clientY) === $c && app.spot?.ok) app.place(); else app.cancel(); } return; }
  if (!p || (p.moved && !(app.placing && ptr.type !== 'mouse'))) return;
  if (p.b === 2) { if (app.placing) app.cancel(); else app.select(null); return; }
  if (p.b) return; aim();
  if (app.placing) { app.place(); return; }
  const en = enemyAt(e.clientX, e.clientY); if (en) { if (!app.game.tick(en)) app.audio.play('no'); return; }
  app.select(towerAt(e.clientX, e.clientY));
});
addEventListener('pointercancel', e => { ptr.down.delete(e.pointerId); if (app.dragCard) app.cancel(); });
$c.addEventListener('wheel', e => { e.preventDefault(); if (playing()) rig.zoom(Math.exp(Math.sign(e.deltaY) * Math.min(80, Math.abs(e.deltaY)) * 0.0018), ...ndc(e.clientX, e.clientY)); }, { passive: false });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  app.shift = e.shiftKey; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (app.ui.veil) { if (k === 'escape' && app.ui.esc) app.ui.esc(); return; } if (app.demo) return;
  if ('wasd'.includes(k) || k.startsWith('arrow')) { rig.keys.add(k); return; } if (e.repeat && !'qe'.includes(k)) return;
  if (k === ' ') { e.preventDefault(); document.activeElement?.blur(); app.nextWave(); }
  else if (k === 'escape') { if (app.placing) app.cancel(); else if (app.view.selected) app.select(null); else app.ui.menu(); }
  else if (/^[1-9]$/.test(k)) { const t = app.ui.have[k - 1]; if (t) app.pickTower(t); }
  else if (k === 'q') app.turnDial(-1); else if (k === 'e') app.turnDial(1); else if (k === 'u') app.upgrade(); else if (k === 'x') app.sell(); else if (k === 'r') rig.home();
  else if (k === 'p') app.setPause(!app.paused); else if (k === 'f') app.setSpeed({ 1: 2, 2: 4, 4: 1 }[app.speed]);
});
addEventListener('keyup', e => { app.shift = e.shiftKey; rig.keys.delete(e.key.toLowerCase()); });
addEventListener('blur', () => { rig.keys.clear(); ptr.down.clear(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !app.demo && app.game.active && !app.ui.veil) app.ui.menu(); if (app.audio.c) document.hidden ? app.audio.c.suspend() : app.audio.c.resume(); });
addEventListener('resize', resize);

function aim() {
  app.spot = null; if (!app.placing) { app.view.setGhost(null); return; }
  const lift = ptr.type === 'mouse' ? 0 : 44, p = groundAt(ptr.x, ptr.y - lift); if (!p || (!ptr.over && !app.dragCard)) { app.view.setGhost(null); return; }
  const x = Math.round(p.x * 2) / 2, z = Math.round(p.z * 2) / 2; if (Math.abs(x) > BOARD.w / 2 || Math.abs(z) > BOARD.d / 2) { app.view.setGhost(null); return; }
  const ok = app.game.canPlace(x, z); app.spot = { x, z, ok }; app.view.setGhost(app.placing, x, z, ok);
}
function pointAt() {
  app.view.hover = null; let e = null;
  if (playing() && !app.placing && ptr.over && ptr.type === 'mouse' && !ptr.down.size) { e = enemyAt(ptr.x, ptr.y); if (!e) app.view.hover = towerAt(ptr.x, ptr.y); }
  $c.style.cursor = app.placing ? 'none' : e ? 'crosshair' : app.view.hover ? 'pointer' : ptr.down.size ? 'grabbing' : 'default';
  if (app.placing && !app.spot) $c.style.cursor = 'default';
  const q = e && app.view.vis.get(e.id); if (q) { const s = project(q.sx, q.sy, q.sz); app.ui.hover(e, s.x, s.y); } else app.ui.hover(null);
}

function events() {
  const g = app.game, list = g.events.splice(0);
  for (const ev of list) {
    const quiet = app.demo; app.view.event(ev, quiet ? { play() {} } : app.audio); if (quiet) continue;
    if (ev.type === 'wave') { app.ui.banner(ev.boss ? 'Boss wave' : `Wave ${ev.n}`); if (!ev.boss) app.audio.play('wave'); }
    if (ev.type === 'kill' && ev.e.boss) app.slow = 0.9;
    if (ev.type === 'clear') { app.audio.play('clear'); app.ui.banner('Cleared', `+${ev.bonus} chalk`); const fresh = app.ui.tray(); app.ui.preview(); if (fresh.length) app.ui.banner(TOWERS[fresh[0]].name, `New tower. ${TOWERS[fresh[0]].does}`); }
    if (ev.type === 'over') { app.cancel(); app.select(null); const b = save.best ||= {}, o = b[g.map.id], won = ev.won || !!o?.won; b[g.map.id] = { won, wave: Math.max(o?.wave || 0, g.wave + (ev.won ? 0 : 1)), lives: Math.max(o?.lives || 0, ev.won ? g.lives : 0) }; app.store(); app.audio.play(ev.won ? 'won' : 'lost'); if (g.enemies.length || ev.won) rig.look(g.paths[0].at(1e9).x, g.paths[0].at(1e9).z, 15, 2.6); setTimeout(() => { if (app.game === g) app.ui.result(ev.won); }, 1500); }
  }
}

// ---- loop
let last = 0, slowFrames = 0, frames = 0;
function advance(dt) {
  const g = app.game; app.slow = Math.max(0, (app.slow || 0) - dt);
  const run = !app.paused && !app.held && !app.ui.veil, rate = run ? app.speed * (app.slow > 0 ? 0.3 : 1) : 0;
  if (rate) g.update(dt * rate); if (app.demo) { g.lives = 20; if (!g.active) { g.wave = 8; g.preview = g.buildWave(8); g.startWave(); } }
  app.audio.busy += ((g.active ? 1 : 0) - app.audio.busy) * dt * 0.8;
  events();
  if (app.demo) { const w = innerWidth > 900 ? -7 : 0; Object.assign(rig.goal, { x: w + Math.sin(rig.t * 0.1) * 1.5, z: 0.5, d: 27, yaw: Math.sin(rig.t * 0.07) * 0.35, pitch: 0.68 }); }
  rig.update(dt); aim(); pointAt(); roomParts.tick(rig.t);
  scene.fog.near = rig.now.d + 18; scene.fog.far = rig.now.d + 95;
  app.view.update(run ? dt * (app.slow > 0 ? 0.35 : 1) : dt * 0.0001, cam, !app.demo); if (!app.demo) app.ui.frame(); app.ui.floats(run ? dt : 0, project);
  post.mOut.uniforms.hurt.value = app.view.board.hit * 0.75;
}
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = Math.min(0.05, raw || 0.016);
  advance(dt); draw();
  // In automatic mode, lower the quality when frames are slow.
  if ((save.quality ?? 'auto') === 'auto' && raw < 0.5 && ++frames > 90) { slowFrames += raw > 0.024 ? 1 : -0.7; slowFrames = Math.max(0, slowFrames); if (slowFrames > 70) { slowFrames = 0; frames = 0; if (post.level > 1) post.level = 1; else if (scale > 0.8) scale = 0.75; else if (post.level) post.level = 0; else if (scale > 0.6) scale = 0.55; else frames = -1e9; resize(); } }
}
const draw = () => post.render(scene, cam, cam.position.distanceTo(v.set(rig.now.x, 0, rig.now.z)), rig.t);

let roomParts;
async function boot() {
  await Promise.allSettled(['20px "DM Serif Display"', 'italic 20px "DM Serif Display"', '500 17px "Alegreya Sans"'].map(f => document.fonts.load(f)));
  scene.environment = environment(renderer); scene.environmentIntensity = 0.62; roomParts = room(scene);
  if (save.volume != null) app.audio.volume = save.volume; if (save.music != null) app.audio.music = save.music;
  app.thumbs = thumbnails(environment, Object.keys(TOWERS)); app.demoStart(); app.ui = new UI(app); app.ui.title();
  if (save.quality != null && save.quality !== 'auto') app.setQuality(save.quality); resize(); rig.home(true); Object.assign(rig.now, { d: 48, pitch: 0.5 }); rig.rate = 3; setTimeout(() => (rig.rate = 9), 2500);
  if (new URLSearchParams(location.search).has('test')) window.__app = Object.assign(app, { rig, post, advance, draw, project, resize, frame });
  else requestAnimationFrame(frame);
}
boot();
