// Around the game: title, pause, stations, credits, captions, messages, and the picture of each station.
import { UI, el } from './ui.js';
import { SYS } from './machines.js';
import { Sound } from './audio.js';
import { V3 } from './geo.js';
import { CELL, ORBIT, WORLDS, MODES, GOALS, BUILDS } from './data.js';
import { onKeys, fixKeys, capHtml, keyName, device, release } from './keys.js';
import { nav } from './focus.js';
import * as saves from './saves.js';
import './photo.js';
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const btn = (c, t, f, id) => { const b = el('button', c, t); b.onclick = f; if (id) b.dataset.id = id; return b; };
const orbits = n => `${(+n || 0).toFixed(1)} orbits`, day = t => t ? new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Date not known';
const ago = t => { const s = (Date.now() - t) / 1000; return s < 50 ? 'a moment ago' : s < 90 ? 'one minute ago' : s < 3600 ? Math.round(s / 60) + ' minutes ago' : s < 5400 ? 'one hour ago' : s < 86400 ? Math.round(s / 3600) + ' hours ago' : 'on ' + day(t); };
const facts = e => `${WORLDS[e.w]?.n || 'Unknown orbit'}. ${MODES[e.mode]?.n || 'Standard'}.`, rooms = n => n === 1 ? '1 module' : `${n || 0} modules`;
let G = null;

// ---- the camera around the station: on the title, and for the pictures
// The box of the station with its outside equipment.
function bounds(S, o = {}) { const a = V3(1e9, 1e9, 1e9), b = V3(-1e9, -1e9, -1e9), q = V3(); for (const c of S.cells.values()) { q.set(c.x, c.y, c.z).multiplyScalar(CELL); a.min(q.clone().subScalar(2.2)); b.max(q.clone().addScalar(2.2)); } for (const e of S.eqs) if (e.kind === 'ext') { q.copy(e.pos).addScaledVector(e.fwd, (BUILDS[e.type]?.reach || 1) * CELL * .8); a.min(q); b.max(q); } o.c = a.clone().add(b).multiplyScalar(.5); o.r = b.distanceTo(a) / 2; return o; }
// a: angle around, h: height in radii, k: distance in radii, side: how far the station stands to the right
function frameShot(C, B, a, h, k, side, fov) { const d = B.r * k + 2.5, R = V3(Math.cos(a), 0, -Math.sin(a)); C.position.set(Math.sin(a) * d, B.r * h, Math.cos(a) * d).add(B.c); C.up.set(0, 1, 0); C.lookAt(R.multiplyScalar(-side * d).add(B.c)); if (C.fov !== fov) { C.fov = fov; C.updateProjectionMatrix(); } }
const lit = (g, from, off = 55) => { for (let t = from; t < from + ORBIT; t += 3) if (g.sky.visAt(t + 3) > .5 && g.sky.visAt(t) <= .5) return t + off; return from; };

// ---- captions, from Sound.captions = { sound: text }
const CAPT = { fire: 'Grapple fires', latch: 'Hook takes hold', clunk: 'Thump', alarm: 'Alarm', warn: 'Warning tone', hurt: 'Blow', hit: 'Debris strikes the hull', hatch: 'Hatch moves', vent: 'Air rushes out', fill: 'Air rushes in', boom: 'Engine burns', seal: 'Patch seals', laser: 'Laser fires', flame: 'Fire takes hold', zap: 'Sparks crackle', flood: 'Nitrogen floods the module', geiger: 'Radiation counter clicks', ignite: 'Nuclear engine starts', cutoff: 'Engine stops', craft: 'Tool finishes', done: 'Machine finishes', learn: 'Chime' };
function captions(g) {
  const box = el('div'); box.id = 'caps'; g.ui.hud.append(box); const on = []; g.cap = (t, pan = 0) => { if (!g.set.caps || !t) return; const x = pan < -.25 ? 'l' : pan > .25 ? 'r' : ''; let c = on.find(q => q.t === t); if (!c) { c = { t, e: el('p', x, `<i></i><span>${esc(t)}</span><i></i>`) }; on.push(c); box.append(c.e); if (on.length > 4) on.shift().e.remove(); } c.e.className = x; c.s = 2.6; };
  g.capTick = dt => { if (!on.length) return; for (let i = on.length - 1; i >= 0; i--) { const c = on[i]; if ((c.s -= dt) < 0) { c.e.remove(); on.splice(i, 1); } else if (c.s < .4) c.e.style.opacity = '.4'; else if (c.e.style.opacity) c.e.style.opacity = ''; } };
  const s = g.snd; s.onplay = (n, pan) => { const t = (Sound.captions || CAPT)[n]; if (t && g.playing) g.cap(t, pan); }; if (!Sound.captions) { const p = s.play.bind(s); s.play = (n, k) => { s.onplay(n, 0); p(n, k); }; } }

// ---- parts of the game object
export function join(g) {
  G = g; captions(g); saves.watch(g); onKeys(() => { const u = g.ui; if (!u) return; u.ph = null; u.gk = u.gi = null; u.dirty = 1; u.hs.forEach((d, i) => { d.children[1].textContent = device() === 'pad' ? '' : keyName('tool' + (i + 1)); }); for (const r of [u.p, u.t, $('.scope')]) if (r) fixKeys(r); foot(u); });
  const canvas = g.r.domElement; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); g.saveGame(); g.playing = false; g.manual = true; g.stop('The picture stopped', 'The graphics driver ended the 3D view. Your station is saved. Load the game again to go on.'); });
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) navigator.keyboard?.lock?.(['Escape']).catch?.(() => { }); else navigator.keyboard?.unlock?.(); if (g.ui.panel === 'settings' || g.ui.panel === 'pause') g.ui.draw(); foot(g.ui); });
  addEventListener('gamepadconnected', () => foot(g.ui)); }
const P = {
  // Shows a station on the title. A save that does not load gives the first station instead.
  showStation(sv) { let ok = 0; if (sv) try { this.reset(sv.st.w, sv); ok = 1; } catch (e) { console.warn('The last station does not load', e); this.badSave = sv.slot; } if (!ok) this.reset(this.world_ || 'giant', null); this.slot = null; this.lost = 0; Object.assign(this.world, { leakT: 1e9, showerT: 1e9, nextSite: 1e9 }); this.time = lit(this, this.time); this.tourA = null; },
  tour(dt) { const B = this.tourB ||= {}; if (this.tourA == null || this.tourS !== this.st) { this.tourS = this.st; this.tourA = 2.35; this.tourT = 0; bounds(this.st, B); } const q = this.motion ? 1 : .35; this.tourA += dt * .026 * q; const t = this.tourT += dt * q, n = innerWidth < innerHeight ? 0 : .23; frameShot(this.cam, B, this.tourA, .30 + .34 * Math.sin(t * .043 + .4), 1.72 + .26 * Math.sin(t * .031 + 1.2), n, 47); const up = this.st.W.sky.cam || 0; if (up) { const C = this.cam; C.position.y += up * .5; C.lookAt(V3(Math.cos(this.tourA), 0, -Math.sin(this.tourA)).multiplyScalar(-n * C.position.distanceTo(B.c)).add(B.c)); } },
  // A small picture of the station from outside, for the list of stations.
  portrait() {
    const C = this.cam, F = this.post.f, id = this.slot; if (!id || !this.st || this.manual === 2) return; const keep = { p: C.position.clone(), q: C.quaternion.clone(), f: C.fov, exp: this.exp }, U = ['uVis', 'uFrost', 'uHurt', 'uFade', 'uCO2', 'uBlack', 'uFlare', 'uRad'].map(k => [F[k], F[k].value]), H = this.hands, hv = [H.root.visible, H.claw.visible], s = document.createElement('canvas'), W = 320, hh = 180; let url = '';
    try { for (const [u] of U) u.value = 0; H.root.visible = H.claw.visible = false; const B = bounds(this.st), t = lit(this, this.time, 80); this.sky.update(t); frameShot(C, B, 2.55, .42, 1.5, 0, 42); C.aspect = W / hh; C.updateProjectionMatrix(); C.updateMatrixWorld(true); this.light(0, t); this.head.intensity = 0; F.uExp.value = .82; this.post.render(this.scene, C, this.sun, t); s.width = W; s.height = hh; this.copyView(s.getContext('2d'), W, hh); url = s.toDataURL('image/jpeg', .74); } catch (e) { console.warn('No picture', e); }
    for (const [u, v] of U) u.value = v; [H.root.visible, H.claw.visible] = hv; C.position.copy(keep.p); C.quaternion.copy(keep.q); C.fov = keep.f; C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); C.updateMatrixWorld(true); const t = this.time + (this.tOff || 0); this.sky.update(t); this.light(0, t); if (url) saves.putPicture(id, url); this.picT = performance.now(); },
  copyView(x, w, h) { x.drawImage(this.r.domElement, 0, 0, w, h); },
  save(name, data) { const a = document.createElement('a'), u = typeof data === 'string' && data.startsWith('data:') ? data : URL.createObjectURL(typeof data === 'string' ? new Blob([data], { type: 'application/json' }) : data); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); if (!u.startsWith('data:')) setTimeout(() => URL.revokeObjectURL(u), 20000); },
  full() { const d = document, e = d.documentElement; try { if (d.fullscreenElement) d.exitFullscreen(); else (e.requestFullscreen?.({ navigationUI: 'hide' }) || e.webkitRequestFullscreen?.())?.catch?.(() => { }); } catch { } },
  // Back to the title, without loading the page again.
  async quit(msg) {
    const u = this.ui; this.saveGame(); this.photo?.close(true); this.playing = false; u.close(false); $('#dead')?.remove(); this.unlock(); release(); this.snd.endStop?.(); Object.assign(this, { grab: null, cine: null, burn: null, tOff: 0, sl: 0, lampOn: null, lost: 0 }); for (const s of SYS) if (s.frame && s.id === 'telescope') s.frame(this, 0, this.time); u.q.notes.replaceChildren(); for (const k in u.lamps) { u.lamps[k].remove(); delete u.lamps[k]; } u.t?.remove(); this.black = 1; this.slot = null;
    try { const sv = this.hasSave(); await this.setWorld(sv?.st.w || this.world_); this.showStation(sv); u.gk = null; u.title(); if (msg) u.say(...msg); } catch (e) { console.error(e); location.reload(); } },
  // Another tab took this station.
  away() { this.playing = false; this.unlock(); this.ui.close(false); this.ui.open('away'); },
  listed() { if (this.ui.panel === 'stations') this.ui.draw(); },
  // The game can not go on. This is the only page that does not need the rest of the game.
  stop(t, d) {
    const gl = /webgl|context/i.test(d || '') && !/driver/.test(d), L = document.getElementById('load'); this.manual = true; L.className = 'halt'; L.innerHTML = `<h1></h1><p></p>${gl ? '<ul><li>Use a current version of Chrome, Edge, Firefox, or Safari.</li><li>Turn on hardware acceleration (graphics acceleration) in the settings of the browser. Then start the browser again.</li><li>Update the graphics driver.</li></ul>' : ''}<button>Load the game again</button><small></small>`; L.querySelector('h1').textContent = gl ? 'Perigee needs WebGL 2' : t; L.querySelector('p').textContent = gl ? 'This browser did not start the WebGL 2 graphics that the game draws with.' : /[.]$/.test(d || '') ? d : 'Your saved stations are safe.'; L.querySelector('small').textContent = gl || !/[.]$/.test(d || '') ? 'Message: ' + (d || 'none') : ''; const b = L.querySelector('button'); b.onclick = () => location.reload(); b.focus(); },
};
export const parts = P;

// ---- title
const touch = () => { try { return matchMedia('(hover: none) and (pointer: coarse)').matches; } catch { return false; } }, padHere = () => { try { return [...navigator.getGamepads?.() || []].some(Boolean); } catch { return false; } };
function foot(u) { const s = u?.t && $('small', u.t); if (!s) return; const no = touch() && !padHere(); s.className = no ? 'need' : ''; s.innerHTML = no ? '<b>Perigee needs a mouse and a keyboard, or a gamepad.</b><br>It does not work with touch.' : `${device() === 'pad' ? `${capHtml('ok')}Choose` : `Mouse and keyboard, or a gamepad`}<br>Headphones recommended`; const f = $('.fs', u.t); if (f) f.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }
Object.assign(UI.prototype, {
  titleMore(t, m, add, sv) {
    const g = this.g, L = saves.stations(), nw = [...m.children].find(b => b.textContent === 'New station'), make = nw.onclick; nw.onclick = () => { if (saves.isFull()) { this.msg = saves.failText('max')[1]; this.open('stations'); } else make(); }; if (sv) { const e = saves.entry(sv.slot); m.firstChild.append(el('i', '', `${esc(e?.name)}, ${orbits(e?.orbits)}`)); m.firstChild.dataset.first = ''; }
    if (L.length) add('Stations', () => this.open('stations')); else add('Load a station from a file', () => this.open('stations')); add('Controls and settings', () => this.open('settings')); add('Credits', () => this.open('credits'));
    const bad = L.filter(e => !saves.read(e.id).o); if (bad.length || g.badSave) m.append(el('p', 'warn', `${bad.length ? `“${esc(bad[0].name)}” is damaged.` : 'The last station does not load.'} Open Stations to use an earlier automatic save.`)); g.badSave = null;
    const f = el('button', 'fs', 'Full screen'); f.onclick = () => g.full(); if (document.documentElement.requestFullscreen) t.append(f); setTimeout(() => foot(this)); foot({ t }); if (nav.on()) setTimeout(() => nav.focus(nav.first(t))); },
  // A message on the title or on a page.
  say(t, d) { this.msg = d ? `<b>${t}</b> ${d}` : t; this.open('stations'); },
  // Starts a saved station. i is the number of an automatic save. force: take it from another tab.
  async play(id, i, force) {
    const g = this.g, { o, why } = saves.read(id, i); if (!o) { this.msg = `This save is damaged. ${why} Choose an automatic save, or put the save in a file to keep it.`; this.sel = id; this.open('stations'); return; }
    if (!force && await saves.busy(id)) { this.open('taken', { id, i }); return; } if (g.playing) g.saveGame(); g.playing = false; this.close(false); this.t?.remove(); this.t = null; $('#dead')?.remove(); this.gk = null;
    try { await g.begin(o); nav.off(); } catch (e) { console.error(e); g.slot = null; g.playing = false; this.sel = id; await g.quit(['This station does not load.', 'Choose an earlier automatic save. The station is still in the list.']); } },

  // ---- pause
  p_pause() {
    const g = this.g, e = saves.entry(g.slot), w = el('div', 'pz'), L = el('div', 'mnu'), R = el('div'), S = g.st, goal = GOALS[g.goalI], fail = g.saveBad && saves.failText(g.saveBad); if (this.dp !== 'pause' || !this.p.firstChild) if (performance.now() - (g.picT || -1e9) > 45000) g.wantPic = 1; const add = (t, f, c = '') => L.append(btn(c, t, f, t));
    add('Continue', () => this.close(), 'act'); add('Photo mode', () => { this.close(false); g.photo.open(); }); add('Stations', () => this.sub('stations')); add('Controls and settings', () => this.sub('settings')); if (document.documentElement.requestFullscreen) add(document.fullscreenElement ? 'Leave full screen' : 'Full screen', () => g.full()); add('Save and quit', () => g.quit());
    L.firstChild.dataset.first = ''; R.innerHTML = `<div class="pic">${this.pic(g.slot)}</div><table><tr><td>Orbits flown</td><td>${(g.time / ORBIT).toFixed(1)}</td></tr><tr><td>Altitude</td><td>${S.alt.toFixed(0)} km</td></tr><tr><td>Difficulty</td><td>${MODES[g.mode]?.n || ''}</td></tr>${goal ? `<tr><td>Next</td><td>${goal.t}</td></tr>` : ''}</table><p class="${fail ? 'no' : 'soft'}">${fail ? fail.join('. ') : e ? `Saved ${ago(e.date)}.` : 'Not saved yet.'}</p>`;
    w.append(L, R); this.box(esc(g.name || e?.name || 'Paused'), w, { slim: 1 }); },
  pic(id, c = '') { const s = saves.picture(id); return s ? `<img class="${c}" src="${s}" alt="">` : `<div class="nop ${c}">No picture yet</div>`; },

  // ---- stations
  p_stations() {
    const g = this.g, A = saves.stations(), w = el('div', 'cat sts'), L = el('div', 'list'), D = el('div', 'det'); if (!A.some(e => e.id === this.sel)) this.sel = g.playing && g.slot || A[0]?.id; const re = m => { this.msg = m || ''; this.ask = null; this.draw(); };
    if (this.msg) { L.append(el('p', 'say one', this.msg)); this.msg = ''; } if (!A.length) L.append(el('p', 'say', 'There are no saved stations in this browser. Start a new station, or load one from a file.'));
    for (const e of A) { const bad = !saves.read(e.id).o, b = btn('st' + (e.id === this.sel ? ' sel' : ''), `${this.pic(e.id)}<div><b>${esc(e.name)}</b>${g.playing && e.id === g.slot ? '<span class="here">You are here</span>' : ''}<p>${bad ? '<span class="no">Damaged</span>' : `${facts(e)} ${orbits(e.orbits)}, ${rooms(e.rooms)}`}${e.won ? '. It left its orbit' : ''}</p><p>${day(e.date)}</p></div>`, () => { if (this.sel === e.id && !bad && this.ask == null) { this.go(e, bad); return; } this.sel = e.id; this.ask = null; g.snd.play('ui'); this.draw(); }, 's' + e.id); L.append(b); }
    const e = A.find(q => q.id === this.sel); if (e) {
      const { o, why } = saves.read(e.id), here = g.playing && e.id === g.slot, H = el('div', 'nm'); D.innerHTML = this.pic(e.id, 'big'); D.append(H); if (this.ask === 'name') { H.innerHTML = `<input type="text" maxlength="24" value="${esc(e.name)}" aria-label="Name of the station">`; const i = H.firstChild, end = ok => { if (this.ask !== 'name') return; this.ask = null; if (ok && saves.rename(e.id, i.value)) { if (here) g.name = saves.entry(e.id).name; saves.told(); } this.draw(); }; i.ondone = end; i.onblur = () => end(true); setTimeout(() => { i.focus(); i.select?.(); }); } else H.append(el('h3', '', esc(e.name)));
      if (this.ask === 'del') { D.append(el('p', 'no', `Delete “${esc(e.name)}” and its automatic saves? You can not get them back.`)); const r = el('div', 'rowb'); r.append(btn('act red', 'Delete it', () => { saves.remove(e.id); saves.told(); this.sel = null; g.snd.play('clunk'); re(`“${esc(e.name)}” is deleted.`); }, 'delyes'), btn('alt', 'Keep it', () => re(), 'keep')); r.lastChild.dataset.first = ''; D.append(r); }
      else if (this.ask?.i != null) { const q = this.ask; D.append(el('p', '', `Go back to ${orbits(q.orbits)}? The station loses what came after it.`)); const r = el('div', 'rowb'); r.append(btn('act', 'Go back', () => { this.ask = null; if (here) { g.playing = false; } this.play(e.id, q.i); }, 'goback'), btn('alt', 'Cancel', () => re(), 'cancel')); D.append(r); }
      else { D.append(el('p', '', o ? `${facts(e)} ${orbits(e.orbits)}, ${rooms(e.rooms)}.` : `<span class="no">This save is damaged.</span> ${why}`)); const r = el('div', 'rowb'); if (here) r.append(btn('act', 'Continue', () => this.close(), 'go')); else { const b = btn('act', g.playing ? 'Fly this station' : 'Continue', () => this.go(e, !o), 'go'); b.disabled = !o; r.append(b); } D.append(r);
        const t = el('div', 'acts'), a = (n, f, dis) => { const b = btn('', n, f, n); b.disabled = !!dis; t.append(b); }; a('Change the name', () => { this.ask = 'name'; this.draw(); }); a('Make a copy', () => { const m = saves.duplicate(e.id); saves.told(); g.snd.play(m ? 'no' : 'craft'); re(m || `“${esc(e.name)}” has a copy now.`); }); a('Save to a file', () => { if (here) g.saveGame(); const f = saves.toFile(e.id); g.save(f.name, f.text); g.snd.play('craft'); re(`The file ${esc(f.name)} is in your downloads.`); }); a(here ? 'You can not delete the station that you fly' : 'Delete', () => { this.ask = 'del'; g.snd.play('ui'); this.draw(); }, here); D.append(t); }
      if (e.auto.length && !this.ask) { D.append(el('h4', '', 'Earlier, saved automatically')); const t = el('div', 'acts'); for (const q of [...e.auto].sort((x, y) => y.orbits - x.orbits)) t.append(btn('', `${orbits(q.orbits)}<span>${day(q.date)}</span>`, () => { const r = saves.read(e.id, q.i); if (!r.o) { g.snd.play('no'); re('This automatic save is damaged. ' + r.why); return; } this.ask = q; g.snd.play('ui'); this.draw(); }, 'a' + q.i)); D.append(t); } }
    const r = el('div', 'rowb ft'), f = el('input'); f.setAttribute('type', 'file'); f.setAttribute('accept', '.json,application/json'); f.setAttribute('tabindex', '-1'); f.className = 'file'; f.onchange = async () => { const q = f.files?.[0]; if (!q) return; const m = saves.fromFile(await q.text()); if (m.id) { this.sel = m.id; saves.told(); } g.snd.play(m.id ? 'craft' : 'no'); re(m.id ? `“${esc(saves.entry(m.id).name)}” is loaded from the file.` : m.why); };
    r.append(btn('alt', 'Load from a file', () => f.click(), 'file'), f, el('span', '', `${A.length} of ${saves.MAX} stations`)); const box = el('div', 'stl'); box.append(L, r); w.append(box, D); this.box('Stations', w).style.overflow = 'hidden'; },
  go(e, bad) { if (bad) { this.g.snd.play('no'); return; } if (this.g.playing && e.id === this.g.slot) this.close(); else this.play(e.id); },
  p_taken() { const g = this.g, { id, i } = this.arg, r = el('div', 'rowb'); r.append(btn('act', 'Fly it here', () => this.play(id, i, 1), 'here'), btn('alt', 'Leave it there', () => this.close(false), 'there')); this.box('This station is open in another tab', [el('p', '', 'Only one tab can save a station. If you fly it here, the other tab stops.'), r], { slim: 1 }); void g; },
  p_away() { const g = this.g, r = el('div', 'rowb'); r.append(btn('act', 'Go to the title', () => { this.close(false); g.quit(); }, 'title')); this.back = () => { this.close(false); g.quit(); }; this.box('Another tab flies this station now', [el('p', '', 'This tab stopped. It did not save after that, so nothing is lost.'), r], { slim: 1 }); },

  p_credits() {
    const w = el('div', 'cred', `<table><tr><td>Game, models, textures, and sounds</td><td>Made in code for this game</td></tr><tr><td>3D drawing</td><td>three.js, MIT license</td></tr><tr><td>Typeface</td><td>B612, SIL Open Font License. Airbus, ENAC, and Intactile Design made it for cockpit screens.</td></tr><tr><td>Pictures of Earth</td><td>NASA Blue Marble and related NASA images</td></tr></table><h4>Physics</h4><p>Heat leaves the station only through radiators. Each gas in the cabin has its own pressure. The escape uses two-body orbits, and three short burns at the lowest point give more energy than one long burn. This is the Oberth effect.</p><p>Times and distances are shorter than in reality, so one orbit takes ten minutes.</p>`); this.box('Credits', w, { slim: 1 }); },
});
SYS.push({
  id: 'shell',
  warn(g) { return g.saveBad ? [['warn', 'Not saved']] : []; },
  frame(g, dt) { g.capTick?.(dt); if (g.wantPic && g.playing && !g.cine && g.draw === Object.getPrototypeOf(g).draw) { g.wantPic = 0; g.portrait(); if (g.ui.panel === 'pause' && $('.pz .pic', g.ui.p)) $('.pz .pic', g.ui.p).innerHTML = g.ui.pic(g.slot); } },
});
