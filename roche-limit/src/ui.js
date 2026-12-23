import { SECTORS, TOTAL, startOf, DIFFICULTY } from './sectors.js';
import { ringProfile } from './sky.js';
import { TABS, PRESETS, DEFAULTS, DEFAULT_KEYS } from './settings.js';
import { keyName } from './input.js';
import { UPGRADES, COST, PAINTS, PAINT_COST, FLAMES, FLAME_COST, describe, today, dayName } from './jobs.js';
import { MILES, STATS, total, award, rank } from './records.js';
import { MODS, factor } from './mods.js';
import { MEDAL, goals, secs } from './trial.js';
export const $ = id => document.getElementById(id);
export const num = n => Math.round(n).toLocaleString('en-US');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

// The ring chart is the map of the game: outer edge on the left, planet on the right.
export function drawRing(cv, o = {}) {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio); if (!w) return; cv.width = w * d; cv.height = h * d; const x = cv.getContext('2d'); x.scale(d, d);
  for (let i = 0; i < w; i++) {
    const f = i / w, v = ringProfile(1 - f), lit = o.lit ? o.lit(f) : 1, warm = f;
    x.fillStyle = `rgb(${(232 - 14 * warm) * lit | 0},${(212 - 78 * warm) * lit | 0},${(190 - 108 * warm) * lit | 0})`;
    if (o.plot) { const y = 5 + v * (h - 8); x.globalAlpha = 1; x.fillRect(i, h - y, 1, y); } else { x.globalAlpha = 0.16 + 0.84 * v; x.fillRect(i, 0, 1, h); }
  }
  x.globalAlpha = 1;
}

const DIFF = 10; // place of the difficulty in the main menu
export class UI {
  constructor(g) {
    this.g = g; this.last = {}; this.stack = [];
    document.addEventListener('pointerover', e => { const b = e.target.closest('.list button,.row,footer button'); if (b && e.pointerType === 'mouse' && document.activeElement !== b) { b.focus({ preventScroll: true }); } });
    document.addEventListener('focusin', e => { if (e.target.matches('.list button,.row,#c-hit button,footer button')) g.audio.move(); if (this.cur === 'menu' && e.target.closest('#menu')) this.chart(); if (e.target.classList.contains('row')) this.describe(e.target); });
    document.addEventListener('keydown', e => this.key(e));
    const fs = $('s-replay'); let fd = null; fs.onclick = e => { const f = e.target.dataset?.f; if (f === 'end') g.skip(); else if (f) { g.film(f); e.target.blur(); } }; fs.onpointerdown = e => { if (!e.target.dataset?.f) fd = [e.clientX, e.clientY]; }; addEventListener('pointerup', () => (fd = null)); addEventListener('pointercancel', () => (fd = null)); fs.onpointermove = e => { if (fd) { g.film('turn', e.clientX - fd[0], e.clientY - fd[1]); fd = [e.clientX, e.clientY]; } }; fs.onwheel = e => g.film('zoom', e.deltaY > 0 ? 1.12 : 0.89); $('shop-back').onclick = () => this.back(); $('ph-save').onclick = e => g.photoSave(e.currentTarget); $('ph-back').onclick = () => g.photoEnd(); $('ph-f').oninput = e => (this.ph.fov = +e.target.value); $('ph-r').oninput = e => (this.ph.roll = +e.target.value); $('ph-l').oninput = e => g.photoLight(+e.target.value);
    $('b-pause').onclick = () => g.pause(); $('set-back').onclick = $('help-back').onclick = () => this.back();
    addEventListener('resize', () => this.redraw());
  }
  screen(n) { document.body.dataset.screen = n; this.cur = n; this.redraw(); }
  list(id, items) {
    const n = $(id); n.replaceChildren(...items.map(([t, f, small, opt]) => { const b = el('button', '', t); if (small) b.append(el(opt ? 'span' : 'small', opt ? 'opt' : '', small)); b.onclick = () => { this.g.audio.ok(); f(b); }; if (opt) b.adj = opt; return b; }));
  }
  focus(id, i = 0) { requestAnimationFrame(() => $(id).querySelectorAll('button')[i]?.focus({ preventScroll: true })); }
  open(n) { this.stack.push([this.cur, document.activeElement]); this.screen(n); if (n === 'settings') this.settings(this.tab || 0); if (n === 'help') { this.help(); requestAnimationFrame(() => $('help-back').focus()); } }
  back() { const s = this.stack.pop(); if (!s) return; this.g.audio.back(); this.g.store(); this.screen(s[0]); requestAnimationFrame(() => s[1]?.focus?.()); }

  photo(p) { this.ph = p; $('ph-f').value = p.fov; $('ph-r').value = 0; $('ph-l').value = 100; this.screen('photo'); requestAnimationFrame(() => $('ph-save').focus()); }
  film(r) { this.t('f-pause', r.held ? 'Play' : 'Pause'); this.t('f-rate', r.rate + '×'); this.t('f-view', 'Camera: ' + ['film', 'orbit', 'tail'][r.mode]); }
  toast(h, p) { const b = $('toast'), e = el('div'); e.append(el('b', '', h), el('span', '', p)); b.append(e); if (b.children.length > 3) b.firstChild.remove(); setTimeout(() => e.remove(), 4200); }
  menu(i = 0) {
    const g = this.g, R = g.rec; this.stack.length = 0;
    this.sel = Math.min(this.sel ?? R.sector, R.sector);
    const names = Object.keys(DIFFICULTY), diff = d => { R.diff = names[(names.indexOf(R.diff) + d + names.length) % names.length]; g.store(); this.menu(DIFF); };
    const small = (o, d) => o[d] ? num(o[d]) : ''; this.list('menu', [['Fly', () => g.fly(this.sel)], ['Pursuit', () => g.fly(this.sel, { hunt: 1 }), small(R.hunt, R.diff)], ['Escort', () => g.fly(this.sel, { escort: 1 }), R.escort[this.sel] ? R.escort[this.sel] + '%' : ''], ['Time trial', () => this.shop('trial')], ['Custom flight', () => this.shop('custom'), small({ a: R.custom }, 'a')], ['Contracts', () => this.shop('jobs')], ['Daily run', () => this.shop('daily'), small(R.daily, today())],
      ['Ship', () => this.shop('ship'), `${num(R.cr)} credits`], ['Records', () => this.shop('records'), rank(R)], ['Flight school', () => g.fly(0, { school: 1 }), R.st.school ? '' : 'New'], ['Difficulty:', () => diff(1), R.diff, diff], ['Settings', () => this.open('settings')], ['How to fly', () => this.open('help')], ['Open replay', b => g.openReplay(b)]]);
    $('c-hit').replaceChildren(...SECTORS.map((s, k) => { const b = el('button'); b.style.width = s.len / TOTAL * 100 + '%'; b.disabled = k > R.sector; b.setAttribute('aria-label', s.name + (b.disabled ? ', not reached' : '')); b.title = b.disabled ? 'Reach this sector to start here' : s.name; b.onclick = () => { this.sel = k; g.audio.ok(); g.preview(k); this.chart(); }; b.onfocus = () => { if (this.sel !== k) { this.sel = k; this.chart(); } }; return b; }));
    this.screen('menu'); this.focus('menu', i);
  }
  chart() {
    const R = this.g.rec, s = SECTORS[this.sel], a = startOf(this.sel) / TOTAL, b = a + s.len / TOTAL, open = (startOf(R.sector) + SECTORS[R.sector].len) / TOTAL;
    drawRing($('c-ring'), { plot: true, lit: f => f >= a && f < b ? 1 : f < open ? 0.5 : 0.2 });
    $('c-name').textContent = s.name; const D = DIFFICULTY[R.diff], foc = [...$('menu').children].indexOf(document.activeElement), hunt = foc === 1, T = R.trial[this.sel], G = goals(this.sel), say = { 3: `The same course each time, with a ghost of your best flight. Gold ${G[2]} s, silver ${G[1]} s, bronze ${G[0]} s.`, 2: 'Bring a slow freighter to the next relay. Rocks fly at it from the sides, and only you can stop them.', 4: 'Choose your own rules: speed, rocks, darkness, storms and more.', 9: 'Ten short lessons in a quiet field. Nothing can damage the ship.', 8: 'Your totals and the milestones that pay credits.' };
    $('c-note').textContent = foc === DIFF ? D.note : say[foc] || (hunt ? 'A hunter chases you from this sector. Inside 900 m it locks on and launches missiles.' : s.note); const best = (hunt ? R.hunt : R.best)[R.diff], tr = foc === 3; $('c-best').textContent = tr ? (T ? `Your best: ${secs(T.t)}${T.m ? ', ' + MEDAL[T.m] : ''}` : 'Not flown yet') : best ? `Best as ${R.diff}: ${num(best)}` : `No ${R.diff} score yet`;
  }
  redraw() { if (this.cur === 'menu') this.chart(); if (this.cur === 'play') drawRing($('h-ring')); if (this.cur === 'end') drawRing($('e-ring').firstChild); if (this.cur === 'help') this.help(); }

  // Contracts, upgrades and the daily run share one screen: rows on the left, details on the right
  shop(kind, at = 0) {
    const g = this.g, R = g.rec, rows = [], row = (name, val, desc, go, off) => { const r = el('div', 'row' + (off ? ' off' : '')), v = el('div', 'val one'); v.append(el('span', '', val)); r.tabIndex = 0; r.role = 'button'; r.append(el('span', '', name), v); r.d = [name, desc]; r.onclick = r.go = () => { if (!go) return g.audio.back(); g.audio.ok(); go(); }; rows.push(r); }, again = () => { g.store(); this.shop(kind, rows.indexOf(document.activeElement)); };
    if (this.cur !== 'shop') { this.stack.push([this.cur, document.activeElement]); this.screen('shop'); } $('shop-t').textContent = { jobs: 'Contracts', ship: 'Ship', daily: 'Daily run', trial: 'Time trial', records: 'Records', custom: 'Custom flight' }[kind]; $('shop-c').textContent = kind === 'custom' ? `Score ×${factor(R.mods).toFixed(2)}` : kind === 'records' ? `${rank(R)}, ${Object.keys(R.ms).length} of ${MILES.length} milestones` : kind === 'trial' ? 'Standard ship, no upgrades' : kind === 'daily' ? dayName(today()) : `${num(R.cr)} credits`;
    if (kind === 'jobs') { for (const j of g.offers()) row(`${j.name}, ${SECTORS[j.sector].name}`, `${num(j.pay)} credits`, describe(j) + ' Select to fly.', () => { this.sel = j.sector; g.fly(j.sector, { job: j }); }); row('New offers', '50 credits', R.cr < 50 ? 'You need 50 credits.' : 'Replaces these three contracts. A completed contract also brings new offers.', R.cr < 50 ? null : () => { R.cr -= 50; R.jobSeed++; again(); }, R.cr < 50); }
    if (kind === 'ship') {
      for (const [k, U] of Object.entries(UPGRADES)) { const l = R.up[k] || 0, full = l >= U.max, c = COST[l], poor = !full && R.cr < c; row(`${U.name}, level ${l} of ${U.max}`, full ? 'Complete' : `${num(c)} credits`, (l ? U.note(l) + ' ' : '') + (full ? '' : U.next) + (poor ? ` You need ${num(c - R.cr)} more credits.` : ''), full || poor ? null : () => { R.cr -= c; R.up[k] = l + 1; again(); }, full || poor); }
      for (const n of Object.keys(FLAMES)) { const own = R.flames.includes(n), poor = !own && R.cr < FLAME_COST; row(`Engine flame, ${n.toLowerCase()}`, R.flame === n ? 'In use' : own ? 'Use' : `${FLAME_COST} credits`, poor ? `You need ${num(FLAME_COST - R.cr)} more credits.` : 'Changes the color of the main engine.', poor ? null : () => { if (!own) { R.cr -= FLAME_COST; R.flames.push(n); } R.flame = n; g.paint(); again(); }, poor); }
      for (const n of Object.keys(PAINTS)) { const own = R.paints.includes(n), poor = !own && R.cr < PAINT_COST; row(`Paint, ${n.toLowerCase()}`, R.paint === n ? 'In use' : own ? 'Use' : `${PAINT_COST} credits`, poor ? `You need ${num(PAINT_COST - R.cr)} more credits.` : 'Changes the color of the armor only.', poor ? null : () => { if (!own) { R.cr -= PAINT_COST; R.paints.push(n); } R.paint = n; g.paint(); again(); }, poor); }
    }
    if (kind === 'daily') {
      const d = today(), best = R.daily[d], say = `Roche Limit daily run, ${dayName(d)}: ${num(best || 0)}`; row("Fly today's run", best ? `Best ${num(best)}` : 'Not flown', 'Everybody gets the same field on the same day (UTC). Three rivals, Medium difficulty and a standard ship without upgrades. You can try again as often as you want.', () => g.fly(0, { daily: d }));
      if (best) row('Copy my result', 'Copy', 'Puts your score in the clipboard, so that you can send it to a friend. Scores stay on this device.', () => { const r = rows[1], t = r.lastChild.firstChild; Promise.resolve(navigator.clipboard?.writeText(say)).then(() => (t.textContent = 'Copied'), () => (t.textContent = 'Not possible here')); });
      for (const k of Object.keys(R.daily).filter(k => k !== d).sort().reverse().slice(0, 7)) row(dayName(k), num(R.daily[k]), 'Your best score on that day.', null, true);
    }
    if (kind === 'custom') {
      row(`Fly from ${SECTORS[this.sel].name}`, R.custom ? `Best ${num(R.custom)}` : 'Not flown', `The flight uses the rules below and your difficulty, ${R.diff}. Harder rules give more points. The result has its own best score.`, () => g.fly(this.sel, { custom: 1 }));
      for (const [k, [name, f, what]] of Object.entries(MODS)) row(name, R.mods[k] ? 'On' : 'Off', `${what} Score ×${f}.`, () => { R.mods[k] = !R.mods[k]; again(); }, !R.mods[k]);
    }
    if (kind === 'trial') SECTORS.forEach((s, i) => { const T = R.trial[i], G = goals(i), lock = i > R.sector; row(s.name, lock ? 'Not reached' : T ? `${secs(T.t)}${T.m ? ', ' + MEDAL[T.m] : ''}` : 'Not flown', lock ? 'Reach this sector in a normal flight first.' : `Fly to the relay as fast as you can. Gold ${G[2]} s, silver ${G[1]} s, bronze ${G[0]} s. The rocks are always the same.${T ? ' A pale ship shows your best flight.' : ''} Each new medal pays credits.`, lock ? null : () => { this.sel = i; g.fly(i, { trial: 1 }); }, lock); });
    if (kind === 'records') {
      if (award(R).length) { g.store(); $('shop-c').textContent = `${rank(R)}, ${Object.keys(R.ms).length} of ${MILES.length} milestones`; }
      const t = total(R); for (const [id, name, what, pay, goal, k] of MILES) { const ok = R.ms[id], v = Math.min(goal, Math.floor(t[k] || 0)); row(name, ok ? 'Done' : goal > 1 ? `${num(v)} of ${num(goal)}` : 'Open', `${what} ${ok ? `You got ${num(pay)} credits.` : `Pays ${num(pay)} credits.`}`, null, !ok); }
      for (const [k, name, u] of STATS) row(name, `${(t[k] || 0) < 10 && u ? (t[k] || 0).toFixed(1) : num(t[k] || 0)}${u || ''}`, 'Total of all your flights since this version.', null, true);
    }
    $('shop-rows').replaceChildren(...rows); requestAnimationFrame(() => (rows[Math.max(0, at)] || rows[0]).focus({ preventScroll: true }));
  }

  settings(t) {
    this.tab = t; const S = this.g.S;
    $('tabs').replaceChildren(...TABS.map(([n], i) => { const b = el('button', '', n); b.role = 'tab'; b.ariaSelected = i === t; b.tabIndex = i === t ? 0 : -1; b.onclick = () => { this.g.audio.ok(); this.settings(i); }; return b; }));
    $('rows').replaceChildren(...TABS[t][1].map(r => this.row(r, S))); $('rows').scrollTop = 0; requestAnimationFrame(() => $('rows').firstChild.focus({ preventScroll: true }));
    $('set-keys').textContent = 'Arrow keys: move and change. Page Up and Page Down: next page. Esc: back.';
  }
  row([k, name, type, desc], S) {
    const r = el('div', 'row'), lab = el('span', '', name); r.tabIndex = 0; r.append(lab); r.d = [name, desc]; r.ariaLabel = name;
    const set = v => { this.set(k, v); };
    if (Array.isArray(type) && typeof type[0] === 'number') {
      const [lo, hi, st, u] = type, w = el('div', 'sl'), tr = el('div', 'tr'), f = el('i'), t = el('span'); tr.append(f); w.append(tr, t); r.append(w); r.role = 'slider'; r.ariaValueMin = lo; r.ariaValueMax = hi;
      r.draw = () => { const v = S[k]; f.style.width = (v - lo) / (hi - lo) * 100 + '%'; t.textContent = v + u; r.ariaValueNow = v; r.ariaValueText = v + u; };
      r.adj = d => set(Math.max(lo, Math.min(hi, S[k] + d * st)));
      const pt = e => { const b = tr.getBoundingClientRect(); const v = Math.round((lo + Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * (hi - lo)) / st) * st; if (v !== S[k]) set(v); };
      tr.onpointerdown = e => { tr.setPointerCapture(e.pointerId); pt(e); tr.onpointermove = pt; }; tr.onpointerup = tr.onpointercancel = () => (tr.onpointermove = null);
    } else if (type === 'action' || type === 'key') {
      const v = el('div', 'val one'), b = el('span'); v.append(b); r.append(v); r.role = 'button';
      r.draw = () => { b.textContent = type === 'key' ? (r.wait ? 'Press a key' : keyName(S.keys[k.slice(4)])) : k === 'fullscreen' ? (document.fullscreenElement ? 'Leave' : 'Enter') : r.done ? 'Done' : 'Reset'; };
      r.go = () => type === 'key' ? this.bind(r, k.slice(4)) : this.action(k, r); r.onclick = r.go;
    } else {
      const op = type === 'bool' ? ['Off', 'On'] : type, get = () => type === 'bool' ? (S[k] ? 'On' : 'Off') : S[k], v = el('div', 'val'), a = el('button'), t = el('span'), b = el('button'); a.tabIndex = b.tabIndex = -1; a.ariaLabel = 'Previous'; b.ariaLabel = 'Next'; v.append(a, t, b); r.append(v); r.role = 'spinbutton';
      r.draw = () => { const i = op.indexOf(get()); t.textContent = r.ariaValueText = get(); a.toggleAttribute('data-off', i <= 0); b.toggleAttribute('data-off', i >= op.length - 1); };
      const to = i => { if (op[i] == null) return; set(type === 'bool' ? op[i] === 'On' : op[i]); };
      r.adj = d => to(op.indexOf(get()) + d); a.onclick = () => r.adj(-1); b.onclick = () => r.adj(1); r.go = t.onclick = () => to((op.indexOf(get()) + 1) % op.length);
    }
    r.draw(); return r;
  }
  set(k, v) {
    const S = this.g.S; if (k === 'quality') { if (v === 'Custom') return; Object.assign(S, PRESETS[v]); } else if (k in PRESETS.High) S.quality = 'Custom';
    S[k] = v; this.g.audio.move(); this.g.applySettings(); [...$('rows').children].forEach(r => r.draw());
  }
  action(k, r) {
    const g = this.g; g.audio.ok();
    if (k === 'fullscreen') { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); Promise.resolve(p).catch(() => { $('desc').lastChild.textContent = 'This browser does not let the page go fullscreen.'; }).then(() => r.draw()); return; }
    if (k === 'resetKeys') g.S.keys = { ...DEFAULT_KEYS }; if (k === 'resetAll') { Object.assign(g.S, DEFAULTS, { keys: { ...DEFAULT_KEYS } }); g.applySettings(); }
    r.done = true; [...$('rows').children].forEach(x => x.draw());
  }
  bind(r, k) {
    r.wait = true; r.draw(); this.g.input.capture = c => { r.wait = false; const K = this.g.S.keys; if (c !== 'Escape') { const o = Object.keys(K).find(n => K[n] === c); if (o) K[o] = K[k]; K[k] = c; this.g.audio.ok(); } this.g.store();[...$('rows').children].forEach(x => x.draw()); };
  }
  describe(r) { const d = $(this.cur === 'shop' ? 'shop-d' : 'desc'); d.firstElementChild.textContent = r.d[0]; d.lastElementChild.textContent = r.d[1]; }

  key(e) {
    if (this.cur === 'play' || this.cur === 'load') return; if (this.cur === 'photo') { if (e.code === 'Escape') { e.preventDefault(); this.g.photoEnd(); } return; } if (this.cur === 'replay') { e.preventDefault(); const f = { Space: 'pause', ArrowLeft: 'slower', ArrowRight: 'faster', KeyC: 'view', KeyR: 'again' }[e.code]; if (!e.repeat) f ? this.g.film(f) : /Escape|Enter/.test(e.code) && this.g.skip(); return; } const k = e.code;
    const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Escape: 'b', PageDown: 'rb', PageUp: 'lb' }[k] || (k === 'Enter' && document.activeElement?.classList.contains('row') || k === 'Space' && document.activeElement?.classList.contains('row') ? 'a' : 0);
    if (this.cur === 'pause' && k === this.g.S.keys.pause) return this.g.resume();
    if (d) { e.preventDefault(); this.nav(d); }
  }
  nav(d) {
    const A = document.activeElement, c = this.cur; if (c === 'photo') { if (d === 'b' || d === 'start') this.g.photoEnd(); else if (d === 'a') $('ph-save').click(); return; }
    if (d === 'a') { A?.go ? A.go() : A?.click?.(); return; }
    if (d === 'b') { if (c === 'pause') this.g.resume(); else if (c === 'end') this.g.toMenu(); else this.back(); return; }
    if (d === 'start') { if (c === 'pause') this.g.resume(); return; }
    if ((d === 'lb' || d === 'rb') && c === 'settings') { this.settings((this.tab + (d === 'rb' ? 1 : TABS.length - 1)) % TABS.length); return; }
    if (d === 'left' || d === 'right') {
      const s = d === 'left' ? -1 : 1; if (A?.adj) return A.adj(s);
      if (c === 'menu') { const n = Math.max(0, Math.min(this.g.rec.sector, this.sel + s)); if (n !== this.sel) { this.sel = n; this.g.audio.move(); this.g.preview(n); this.chart(); } } return;
    }
    if (d !== 'up' && d !== 'down') return;
    const L = c === 'settings' ? [...$('rows').children, $('set-back')] : c === 'shop' ? [...$('shop-rows').children, $('shop-back')] : c === 'help' ? [$('help-back')] : [...document.querySelector(`#s-${c} .list`).children], i = L.indexOf(A);
    if (c === 'help') { document.querySelector('.help').scrollBy(0, d === 'up' ? -80 : 80); return; }
    const n = L[(i + (d === 'up' ? -1 : 1) + L.length) % L.length] || L[0]; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); if (c === 'menu') this.chart();
  }
  pause() {
    const g = this.g; this.stack.length = 0; this.list('pmenu', [['Resume', () => g.resume()], ['Restart run', () => g.fly(g.run.from, g.run.o)], ['How to fly', () => this.open('help')], ['Photo mode', () => g.photo()], ['Settings', () => this.open('settings')], ['End run', () => g.toMenu()]]);
    $('p-sub').textContent = `${SECTORS[g.run.si].name}, ${num(g.run.score)} points`; this.screen('pause'); this.focus('pmenu');
  }
  end(r) {
    const g = this.g; this.stack.length = 0; $('e-title').textContent = r.title; $('e-why').textContent = r.job ? `${r.job}. ${r.why}` : r.why; $('e-score').textContent = r.win ? r.win.big : num(r.score); $('e-best').textContent = r.isBest ? 'New best' : ''; 
    $('e-stats').replaceChildren(...r.stats.map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); return d; }));
    $('e-ring').lastElementChild.style.left = Math.min(1, r.d / TOTAL) * 100 + '%';
    this.list('emenu', [...(r.o.school ? [['Fly the outer ring', () => { this.sel = 0; g.fly(0); }]] : []), ...(r.o.escort && r.win?.title !== 'Freighter lost' && r.from < SECTORS.length - 1 ? [['Next sector', () => { this.sel = r.from + 1; g.fly(r.from + 1, { escort: 1 }); }]] : []), ['Fly again', () => g.fly(r.from, r.job && !r.jobOpen ? {} : r.o)], ['Watch replay', () => g.replay()], ['Save replay', b => g.saveReplay(b)], ...(r.si > r.from && r.si <= g.rec.sector ? [[`Start from ${SECTORS[r.si].name}`, () => { this.sel = r.si; g.fly(r.si, r.o.hunt ? { hunt: 1 } : r.o.custom ? { custom: 1 } : {}); }]] : []), ['Main menu', () => g.toMenu()]]); this.screen('end'); this.focus('emenu');
  }
  help() {
    const K = this.g.S.keys, touch = document.body.classList.contains('touch'), n = (...a) => a.map(k => keyName(K[k])).join(' '), slide = n('slideU', 'slideL', 'slideD', 'slideR'), rows = touch ? [['Pitch and yaw', 'Drag on the left'], ['Slide', 'Arrow buttons'], ['Throttle', 'Faster and Slower buttons'], ['Change view', 'View button'], ['Turn camera', 'Drag on the right']] :
      [['Pitch', `${n('up')} down, ${n('down')} up`], ['Yaw', n('left', 'right')], ['Roll', n('rollL', 'rollR')], ['Slide', slide === 'Up arrow Left arrow Down arrow Right arrow' ? 'Arrow keys' : slide], ['Slide forward, back', n('slideF', 'slideB')], ['Throttle up, down', `${n('boost')}, ${n('brake')}`], ['Full throttle, cut', n('full', 'cut')], ['Change view', n('view')], ['Turn camera', this.g.S.steer === 'Mouse' ? 'Middle mouse drag' : 'Mouse drag'], ['Center camera', n('center')], ['Look behind', `Hold ${n('back')}`], ['Release decoys', n('decoy')], ['Railgun', n('rail')], ['SAS on or off', n('sas')], ['Point defense on or off', n('pdc')], ['Pause', `${n('pause')} or Esc`], ['Gamepad', 'Sticks, A, B, Y, shoulder buttons']];
    const t = $('helptext'), tb = el('table'); rows.forEach(r => { const q = el('tr'); q.append(el('td', '', r[0]), el('td', '', r[1])); tb.append(q); });
    const sec = (h, p) => [el('h3', '', h), el('p', '', p)];
    t.replaceChildren(tb, ...sec('The ship slides', 'The cross is your nose. The dot is where you really go. After a turn, the dot needs time to catch up. Steer the dot, not the cross. The arrow keys push the dot directly.'), ...sec('The jets do the work', 'Every turn and slide comes from the RCS jets. Each jet burns only as hard as the ship needs. SAS and slide control use the same jets for you.'), ...sec('Energy is fuel', 'A higher throttle burns more of it. You can leave the lane, but the cells are only in the lane. At zero the ship coasts, and it can still hit things. One cell starts the engines again. After ten seconds without energy, you can end the run.'), ...sec('Point defense', 'Two rotary cannons fold out of the sides when you collect orange shells. For 14 seconds they shoot the rocks that are nearest to your path. A small rock breaks quickly. A large rock takes much longer. The first rounds miss, then the guns correct the aim. At high speed they mostly miss. Turn them off to fold them in and save the ammunition.'), ...sec('Railgun', 'It fires one slug along your nose. The slug goes through small rocks and splits a larger one. A shot costs energy, and the gun must cool down. In a pursuit, turn the ship around and hit the hunter two to four times to destroy it.'), ...sec('Storms, salvage and maneuvers', 'From the third sector, debris storms cross your path from one side. Lost cargo beside the lane holds credits, energy or ammunition. A barrel roll near a rock, a flip and burn, and a flight between two rocks give extra points.'), ...sec('Hull', 'A faster impact and a larger rock do more damage. At 0% the ship is lost. The hull does not repair itself: each pale blue plate that you collect gives back 25%. The rock also takes the hit. A small rock breaks to pieces and hardly slows the ship. A larger rock splits or stays whole, and it can stop you.'), ...sec('Pursuit', 'A hunter follows your path. Inside 900 m, with nothing between you, it gets a lock and launches missiles. A large rock between you breaks the lock. The guns shoot only at missiles in this mode, and only firing uses ammunition. Without ammunition, slide hard when the missile is about 200 m away, release decoys, or lead it into a rock. The hunter flies faster when you get farther away, so speed alone does not save you. Keep rocks between you for 3.5 seconds, or use full throttle just after a relay, to shake it off. A better one comes later. Each relay makes the hunter fall back and gives you a decoy.'), ...sec('Solar flares', 'From the second sector, the sun sometimes flares. You get ten seconds of warning, and a marker shows the nearest shade. Slow down behind that rock until the flare is over. In the open, a flare takes energy and disturbs the markers.'), ...sec('Hard difficulty', 'A hit also damages the part of the ship that it touches. The small ship plan on the left shows each part. A damaged engine limits the throttle. Damaged jets turn and slide slowly. Damaged sensors lose the markers. A damaged tank leaks energy, and a damaged gun jams. A hull plate repairs the worst part fully and each other part by 25%.'), ...sec('Contracts and rivals', 'Contracts pay credits, and each run pays a small amount too. Buy upgrades and paint on the Ship page. Rival ships take some of the cells. Be ahead of them at a relay for extra points.'), ...sec('Fly close', 'A close pass gives points and a little energy. Cells and close passes build a multiplier. A hit resets it.'));
    const cv = $('drift').firstChild, w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio); if (!w) return; cv.width = w * d; cv.height = h * d; const x = cv.getContext('2d'); x.scale(d, d);
    // Diagram: nose direction versus real path through one turn
    const P = f => [w * (0.1 + 0.36 * f + 0.4 * f * f * f), h * (0.9 - 0.78 * f + 0.16 * f * f)], col = getComputedStyle(document.documentElement).getPropertyValue('--energy');
    x.strokeStyle = 'rgb(246 239 230/.55)'; x.setLineDash([3, 7]); x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(...P(i / 40)); x.stroke(); x.setLineDash([]); x.font = '600 16px Sofia'; x.lineWidth = 2.5;
    [0.05, 0.36, 0.66, 0.95].forEach((f, i) => {
      const [a, b] = P(f), [c, e] = P(f + 0.02), v = Math.atan2(e - b, c - a), n = v + [0, 0.85, 0.7, 0.1][i], L = Math.min(w, h) * 0.2;
      x.save(); x.translate(a, b); x.fillStyle = x.strokeStyle = '#f6efe6'; x.beginPath(); x.arc(Math.cos(v) * L, Math.sin(v) * L, 5, 0, 7); x.fill(); x.save(); x.translate(Math.cos(n) * L, Math.sin(n) * L); x.beginPath(); for (const [p, q] of [[-9, 0], [9, 0], [0, -9], [0, 9]]) { x.moveTo(p * 0.4, q * 0.4); x.lineTo(p, q); } x.stroke(); x.restore();
      if (i === 1) { x.fillText('path', Math.cos(v) * L - 12, Math.sin(v) * L - 14); x.fillText('nose', Math.cos(n) * L + 14, Math.sin(n) * L + 6); }
      x.rotate(n); x.beginPath(); x.moveTo(17, 0); x.lineTo(-9, 11); x.lineTo(-4, 0); x.lineTo(-9, -11); x.fill(); x.restore();
    });
    x.fillStyle = '#6d5b54'; x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = Math.min(w, h) * (0.13 + 0.025 * Math.sin(i * 2.7)); x.lineTo(w * 0.28 + Math.cos(a) * r, h * 0.2 + Math.sin(a) * r); } x.fill();
  }

  // HUD: only touch the DOM when a value changes
  t(id, v) { if (this.last[id] !== v) { this.last[id] = v; $(id).textContent = v; } }
  st(id, p, v) { const k = id + p; if (this.last[k] !== v) { this.last[k] = v; $(id).style[p] = v; } }
  hull(n) { $('h-hull').firstChild.style.width = n + '%'; this.t('h-hnum', n + '%'); $('h-hull').parentNode.classList.toggle('one', n < 25); }
  call(t, bad) { const p = el('p', bad ? 'bad' : '', t), c = $('h-call'); if (c.children.length > 1) c.firstChild.remove(); c.append(p); setTimeout(() => p.remove(), 1300); }
  hint(t) { if (t) $('h-hint').textContent = t; $('h-hint').classList.toggle('on', !!t); }
  title(h, p) { const e = $('h-title'); e.firstElementChild.textContent = h; e.lastElementChild.textContent = p; e.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => e.classList.remove('on'), 3600); }
}
