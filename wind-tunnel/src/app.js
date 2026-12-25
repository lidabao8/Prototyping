// Boot, input, the frame loop, and moving between screens.
import { C, FONT, use, box, text, width, clamp } from './gfx.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { Tunnel } from './tunnel.js';
import { load, save as write, fresh } from './save.js';
import { JOBS, GROUPS, KITS, byId } from './jobs.js';
import { Shop } from './shop.js';
import { Flyer } from './flyer.js';
import { Title, Board, Settings, Wall, Ending, Notes } from './menus.js';
import { AIR } from './flight.js';

export class App {
  constructor(cv, { inline = false } = {}) {
    this.cv = cv; this.g = cv.getContext('2d'); this.inline = inline; this.save = load(); this.ui = new UI(); this.audio = new Audio(this.save.set); this.ui.sound = n => this.audio.play(n); this.overlay = null; this.toastT = 0; this.tunnel = new Tunnel({ inline, quality: this.save.set.quality === 'auto' ? 'mid' : this.save.set.quality }); this.tunnel.prime(); this.setRate(); this.slowT = 0; this.wipe = 0; this.resize(); this.go('title');
  }
  setRate() { this.tunnel.link.setRate({ low: 700, mid: 900, high: 1100 }[this.tunnel.quality]); }
  quality() { const q = this.save.set.quality; this.tunnel.setQuality(q === 'auto' ? 'mid' : q); this.tunnel.prime(); this.setRate(); this.store(); if (this.screen?.slipA !== undefined) this.screen.slipA = null; }
  size(w, h, dpr = 1) { this.pw = w; this.ph = h; this.dpr = dpr; this.resize(); }
  resize() { const w = this.pw || 1280, h = this.ph || 720, k = this.save.set.scale || 1; const s = Math.max(.35, Math.min(w / (1180 * k), h / (680 * k))), t = Math.min(s, 1.6 * k); this.k = t; this.W = Math.round(w / t); this.H = Math.round(h / t); }
  go(n) { this.name = n; this.wipe = 1; this.ui.focus = null; this.screen = new { title: Title, jobs: Board, wall: Wall, notes: Notes, ending: Ending }[n](this); }
  open(j) { this.name = 'shop'; this.wipe = 1; this.screen = new Shop(this, j); } openFree() { this.name = 'shop'; this.wipe = 1; this.screen = new Shop(this, null); }
  back(job, free) { free ? this.openFree() : this.open(job); }
  settings() { this.overlay = new Settings(this); }
  unlocked(g) { if (this.save.set.openAll) return true; const i = GROUPS.findIndex(q => q.id === g), ok = id => this.save.marks[id]?.[0]; if (i === 0) return true; if (g === 'last') return JOBS.filter(j => ok(j.id)).length >= 9; return this.unlocked(GROUPS[i - 1].id) && JOBS.filter(j => j.group === GROUPS[i - 1].id && ok(j.id)).length >= 2; }
  nextJob(after) { const i = after ? JOBS.indexOf(after) : -1, L = [...JOBS.slice(i + 1), ...JOBS.slice(0, i + 1)]; return L.find(j => !this.save.marks[j.id]?.[0] && this.unlocked(j.group)) || (after ? JOBS[(i + 1) % JOBS.length] : JOBS.find(j => (this.save.marks[j.id] || []).filter(Boolean).length < 3) || JOBS[0]); }
  /** from the workshop, or once more with the same shape */
  launch(shop, last, auto) {
    if (last) { this.fly(last.job, last.shape, { ...last.opt, auto: auto ?? false }); return; } const j = shop.job, shape = shop.shape.map(p => p.slice()); if (!j) { this.flyFree(shop); return; }
    if (j.kind === 'bench') { this.sign(shop); return; } this.fly(j, shape, { setup: shop.setup ? { ...shop.setup } : null });
  }
  fly(j, shape, opt) { this.name = 'fly'; this.wipe = 1; this.screen = new Flyer(this, j, shape, opt); }
  flyFree(shop) { const F = shop.F, kit = KITS[F.kit], tiny = kit.length < 1, mars = F.air === 'mars', V = kit.V * (mars && F.kit !== 'rust' ? 2.6 : !mars && F.kit === 'rust' ? .3 : 1); const j = { id: 'free', kind: 'fly', kit: F.kit, name: kit.name + ' over ' + (mars ? 'Mars' : 'the coast'), sky: mars ? 'mars' : tiny ? 'room' : F.air === 'high' ? 'morning' : 'noon', air: F.air, marks: [{ text: 'Fly as you like. Esc ends the flight.', test: () => true }], lesson: '', goal: {}, free: true, small: tiny, world: tiny ? { land: [[-900, 0], [900, 0]], things: [{ t: 'mug', x: 4, h: .22, w: .18 }, { t: 'book', x: 9, h: .4, w: .5 }] } : { land: [[-9000, 0], [700, 0], [1200, 40], [1700, 14], [2600, 90], [3200, 30], [4200, 0], [5200, 120], [6400, 20], [9000, 0], [30000, 0]], bump: 2.4, strips: [[-200, 600], [4150, 4260]], things: [] } }; this.fly(j, shop.shape.map(p => p.slice()), { free: true, start: { x: 0, z: tiny ? .8 : 90, v: V, thr: .7 } }); }
  sign(shop) { // a bench job: the numbers are the test
    const j = shop.job, r = shop.res, m = j.marks.map(q => !!q.test(r)); const ok = m[0]; if (ok) { const s = this.save, old = s.marks[j.id] || [false, false, false]; s.marks[j.id] = old.map((q, i) => q || m[i]); s.wall = s.wall.filter(w => w.id !== j.id); s.wall.push({ id: j.id, p: shop.shape.map(([x, y]) => [Math.round(x * 1e3) / 1e3, Math.round(y * 1e3) / 1e3]) }); this.store(); } this.audio.play(ok ? 'win' : 'wrong'); this.overlay = new Signed(this, shop, m); }
  store() { write(this.save); }
  erase() { const set = this.save.set; this.save = fresh(); this.save.set = set; this.audio.set = set; this.store(); this.overlay = null; this.go('title'); this.toast('Your save is empty now.'); }
  restore(t) { try { const s = JSON.parse(decodeURIComponent(escape(atob(String(t).trim().replace(/^WTS1\./, ''))))); if (s.v !== 1 || typeof s.marks !== 'object') throw 0; const f = fresh(); this.save = { ...f, ...s, set: { ...f.set, ...s.set } }; this.audio.set = this.save.set; this.audio.volumes(); this.store(); this.overlay = null; this.resize(); this.go('title'); this.toast('Save loaded.'); } catch { this.toast('That text is not a Wind Tunnel save.'); } }
  toast(s) { this.toastS = s; this.toastT = 3.2; this.speak?.(s); }
  copy(s) { const ok = () => this.toast('Copied as text.'); if (globalThis.navigator?.clipboard?.writeText) navigator.clipboard.writeText(s).then(ok, () => this.toast('The browser did not allow the copy.')); else this.toast('This browser cannot copy.'); }
  paste(f) { const ask = () => { this.waiting = f; this.toast('Press Ctrl+V, or Command+V on a Mac, to paste it here.'); }; if (globalThis.navigator?.clipboard?.readText) navigator.clipboard.readText().then(s => s ? f(s) : ask(), ask); else ask(); }
  fullscreen() { const d = globalThis.document; if (!d) return; d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen?.()?.catch?.(() => this.toast('Full screen is not allowed on this page.')); }
  frame(dt) {
    dt = Math.min(dt, .05); const g = this.g; use(g); g.setTransform(this.k * this.dpr, 0, 0, this.k * this.dpr, 0, 0); g.globalAlpha = 1; this.ui.begin(); if (this.overlay) { const u = this.ui, hit = u.hit, w = u.wheel, p = u.press, r = u.release; u.block = true; u.hit = []; u.wheel = 0; u.press = u.release = false; const keys = u.keys; u.keys = new Set(); if (this.name !== 'fly' || this.screen.state === 'pause') this.screen.frame(this.name === 'fly' ? 0 : dt); u.block = false; u.hit = hit; u.wheel = w; u.press = p; u.release = r; u.keys = keys; u.order = []; u.tip = null; this.overlay?.frame(dt); }
    else this.screen.frame(dt);
    if (this.toastT > 0) { this.toastT -= dt; const w = width(this.toastS, 17, 600) + 40; g.globalAlpha = clamp(this.toastT * 2, 0, 1); box(this.W / 2 - w / 2, this.H - 76, w, 40, 6, '#15241f', 'rgba(255,255,255,.3)'); text(this.toastS, this.W / 2, this.H - 50, 17, { a: 'center', c: '#fff', w: 600 }); g.globalAlpha = 1; } this.ui.tooltip(this.W, this.H);
    if (this.wipe > 0) { this.wipe = Math.max(0, this.wipe - dt * 4.5); g.fillStyle = `rgba(7,20,26,${this.wipe * .9})`; g.fillRect(0, 0, this.W, this.H); } this.ui.end(); this.audio.update();
    // automatic air detail: step down when the air cannot keep its pace
    if (this.save.set.quality === 'auto' && !this.inline && this.tunnel.link.on) { const L = this.tunnel.link; if (L.f.speed > 0 && L.f.speed < L.rate * .55) this.slowT += dt; else this.slowT = Math.max(0, this.slowT - dt); if (this.slowT > 5 && this.tunnel.quality === 'mid') { this.slowT = 0; this.tunnel.setQuality('low'); this.tunnel.prime(); this.setRate(); if (this.screen.slipA !== undefined) this.screen.slipA = null; } }
  }
}
class Signed {
  constructor(app, shop, m) { this.app = app; this.shop = shop; this.m = m; }
  frame() {
    const { app, shop, m } = this, { W, H, ui } = app, g = app.g, j = shop.job, ok = m[0]; g.fillStyle = 'rgba(8,24,30,.5)'; g.fillRect(0, 0, W, H); const w = 520, h = 330, x = (W - w) / 2, y = (H - h) / 2; box(x, y, w, h, 8, '#eef2ea', C.deep); text(ok ? 'Signed off' : 'Not yet', x + 32, y + 50, 30, { w: 700 }); let yy = y + 88; j.marks.forEach((q, i) => { g.beginPath(); g.arc(x + 44, yy - 5, 9, 0, 7); g.fillStyle = m[i] ? C.red : 'rgba(21,36,31,.1)'; g.fill(); g.strokeStyle = m[i] ? C.redLo : 'rgba(21,36,31,.4)'; g.lineWidth = 1.5; g.stroke(); text(q.text, x + 66, yy + 1, 17, { w: m[i] ? 700 : 500 }); yy += 30; }); yy += 8; const words = j.lesson.split(' '); let l = ''; for (const q of words) { if (width(l + q, 15.5) > w - 70) { text(l, x + 32, yy, 15.5, { c: C.soft }); yy += 21; l = ''; } l += q + ' '; } text(l, x + 32, yy, 15.5, { c: C.soft });
    const by = y + h - 58, nx = app.nextJob(j); if (ok && ui.button('q1', 'Next job', x + 32, by, 130, 42, { red: true })) { app.overlay = null; return app.open(nx); } if (ui.button('q2', ok ? 'Improve it' : 'Keep drawing', x + (ok ? 172 : 32), by, 140, 42, { red: !ok }) || ui.pressed('Escape')) app.overlay = null; }
}
export function boot() {
  const cv = document.getElementById('c'), app = new App(cv), u = app.ui; globalThis.app = app;
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; app.size(w, h, d); }; addEventListener('resize', fit); fit();
  const pos = e => { u.x = e.clientX / app.k; u.y = e.clientY / app.k; }; cv.addEventListener('pointermove', pos); cv.addEventListener('pointerdown', e => { if (e.button) return; pos(e); u.down = true; u.press = true; app.audio.start(); try { cv.setPointerCapture(e.pointerId); } catch { /* not needed */ } cv.focus(); }); const up = e => { pos(e); if (u.down) { u.down = false; u.release = true; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('wheel', e => { e.preventDefault(); u.wheel += clamp(e.deltaY, -120, 120); }, { passive: false });
  addEventListener('keydown', e => { app.audio.start(); if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Slash'].includes(e.code) || (e.ctrlKey || e.metaKey) && ['KeyZ', 'KeyY', 'KeyS', 'KeyD'].includes(e.code)) e.preventDefault(); if (!e.repeat || e.code.startsWith('Arrow')) u.hit.push(e.code); u.keys.add(e.code); }); addEventListener('keyup', e => { u.keys.delete(e.code); if (e.key === 'Meta') u.keys.clear(); }); addEventListener('blur', () => { u.keys.clear(); u.down = false; if (app.name === 'fly' && app.screen.state === 'fly') app.screen.state = 'pause'; });
  addEventListener('paste', e => { const s = e.clipboardData?.getData('text'), f = app.waiting; if (f && s) { e.preventDefault(); app.waiting = null; f(s); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { app.wasOn = app.tunnel.link.on; app.tunnel.link.power(false); app.audio.c?.suspend(); app.store(); } else { app.tunnel.link.power(app.wasOn !== false); app.audio.c?.resume(); } }); const live = document.getElementById('say'); app.speak = s => { live.textContent = s; };
  let last = performance.now(), nm = ''; const loop = t => { const p = navigator.getGamepads?.(); app.pad = p && [...p].find(q => q && q.connected) || null; try { app.frame((t - last) / 1000); } catch (e) { console.error(e); app.errs = (app.errs || 0) + 1; if (app.errs === 1) app.toast('Something broke on this screen. Your save is safe.'); if (app.errs > 30) { app.errs = 0; app.overlay = null; app.go('title'); } } last = t; cv.style.cursor = u.cursor; const n = app.name + (app.screen.job?.name || ''); if (n !== nm) { nm = n; live.textContent = { title: 'Wind Tunnel, main menu', jobs: 'Job board', shop: 'Workshop: ' + (app.screen.job?.name || 'open tunnel'), fly: 'Flight: ' + (app.screen.job?.name || ''), wall: 'The wall', notes: 'How true is it', ending: 'The ending' }[app.name] || ''; } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
