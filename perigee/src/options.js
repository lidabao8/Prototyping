// Settings: the values, what they change, and the pages that show them.
import { UI, el } from './ui.js';
import { ACTIONS, GROUPS_K, bind, unbind, preset, presetNow, capture, keysOf, padOf, label, padLabel, bindSettings, keyName, device } from './keys.js';
import { SIG, SIGNALS } from './signal.js';
// Graphics that a preset sets. A value of its own in g.set goes before it.
export const PRESET = [{ shadow: 0, ao: 0, shafts: 0, aa: 0, bloom: 1, grain: 1, scale: .8 }, { shadow: 1, ao: 1, shafts: 1, aa: 1, bloom: 1, grain: 1, scale: 1 }, { shadow: 2, ao: 1, shafts: 1, aa: 1, bloom: 1, grain: 1, scale: 1 }];
export const START = { sens: 1, invY: false, vol: .8, volFx: 1, volUi: 1, volMusic: 1, volMach: 1, fov: 78, gfx: 2, auto: true, fps: 0, bright: 0, shake: 1, head: 1, tFast: false, tZoom: false, tFire: false, tHold: false, caps: false, text: 1, hc: false, cb: 'std', calm: false, dot: 'dot', dotSize: 1, padSens: 1, invPad: false, swap: false, aim: 1, rumble: 1 };
export const opt = (g, k) => g.set[k] ?? PRESET[g.set.gfx][k];
export function loadSet() { const s = { ...START }; try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) s.calm = true; } catch { } let o = null; try { o = JSON.parse(localStorage.getItem('perigee-set')); } catch { } if (o && typeof o === 'object') { for (const k in o) if (k in START ? typeof o[k] === typeof START[k] || k === 'shake' : k in PRESET[0] || k === 'keys' || k === 'pad') s[k] = o[k]; if (o.music === false && o.volMusic == null) s.volMusic = 0; } s.shake = +s.shake; if (!PRESET[s.gfx]) s.gfx = 2; if (!SIGNALS[s.cb]) s.cb = 'std'; return s; }
export function apply(g) {
  const s = g.set, D = document.documentElement, u = g.ui?.r; s.music = s.volMusic > 0; try { localStorage.setItem('perigee-set', JSON.stringify(s)); } catch { } bindSettings(s);
  g.snd.vol = s.vol; g.snd.music = s.music ? 1 : 0; if (g.snd.out) g.snd.out.gain.value = s.vol;
  const O = g.post.opt = { ao: opt(g, 'ao'), shafts: opt(g, 'shafts'), bloom: opt(g, 'bloom') ? 1 : 0, grain: opt(g, 'grain') ? 1 : 0 }, aa = opt(g, 'aa'), n = [1024, 2048, 4096][opt(g, 'shadow')], m = opt(g, 'scale'); let size = false; g.post.f.uGrain.value = O.grain; g.post.f.uGam.value = 1 / (1 + s.bright * .3);
  if (g.q !== s.gfx || g.qa !== aa) { g.q = s.gfx; g.qa = aa; g.post.setQuality(s.gfx, aa); size = true; } if (g.qn !== n) { g.qn = n; g.sun.shadow.mapSize.set(n, n); g.sun.shadow.map?.dispose(); g.sun.shadow.map = null; } if (g.qm !== m) { g.qm = g.res = m; size = true; } if (!s.auto && g.res !== m) { g.res = m; size = true; } if (size) g.size();
  Object.assign(SIG, SIGNALS[s.cb]); D.style.setProperty('--t', s.text); if (u) { for (const [c, v] of [['hc', s.hc], ['calm', s.calm], ['cb-rg', s.cb === 'rg'], ['cb-by', s.cb === 'by'], ['huge', s.text > 1.17]]) u.classList.toggle(c, !!v); const c = g.ui.q?.cross; if (c) { c.dataset.dot = s.dot; c.style.setProperty('--d', s.dotSize); } } }

// ---- the pages
const pct = v => Math.round(v * 100) + '%', OFF = [[false, 'Off'], [true, 'On']], TOG = [[false, 'Hold'], [true, 'Press once']];
//  key, name, explanation, kind: 's' slider [min, max, step, format], 'c' choice [[value, name] ...]
export const PAGES = {
  pic: ['Picture', [
    ['gfx', 'Quality', 'Sets the next seven lines together.', 'c', [[0, 'Low'], [1, 'Medium'], [2, 'High']]],
    ['shadow', 'Shadows', 'How sharp the shadows of the Sun are.', 'c', [[0, 'Low'], [1, 'Medium'], [2, 'High']]],
    ['ao', 'Corner shading', 'Darkens corners and gaps.', 'c', [[0, 'Off'], [1, 'On']]],
    ['shafts', 'Light in the air', 'Sunlight shows on the dust in the cabin.', 'c', [[0, 'Off'], [1, 'On']]],
    ['bloom', 'Glow', 'Very bright things glow a little.', 'c', [[0, 'Off'], [1, 'On']]],
    ['grain', 'Film grain', 'A fine noise, as on film.', 'c', [[0, 'Off'], [1, 'On']]],
    ['aa', 'Smooth edges', 'Removes steps on edges.', 'c', [[0, 'Off'], [1, 'On']]],
    ['scale', 'Resolution', 'Lower is faster and less sharp.', 's', [.5, 1, .05, pct]],
    ['auto', 'Automatic resolution', 'Lowers the resolution when the game is slow.', 'c', OFF],
    ['fps', 'Frame limit', 'A limit keeps the computer cooler and quieter.', 'c', [[0, 'None'], [30, '30'], [60, '60'], [120, '120']]],
    ['bright', 'Brightness', 'Raise it until you can see the dark side of the hull.', 's', [-1, 1, .1, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 10).toFixed(0)]],
    ['full', 'Full screen', 'F11 does the same in most browsers.', 'full'],
  ]],
  view: ['View and motion', [
    ['fov', 'Field of view', 'How wide you see.', 's', [60, 110, 1, v => v + '°']],
    ['head', 'Head motion', 'The view leans and drifts as you float.', 's', [0, 1, .1, pct]],
    ['shake', 'Camera shake', 'From impacts and engines.', 's', [0, 1, .1, pct]],
    ['calm', 'Less motion', 'Stops moving pages, blinking lamps, head motion, and shake.', 'c', OFF],
    ['dot', 'Aim mark', 'The mark in the center of the view.', 'c', [['dot', 'Dot'], ['cross', 'Cross'], ['ring', 'Ring'], ['none', 'None']]],
    ['dotSize', 'Aim mark size', '', 's', [1, 3, .25, v => v.toFixed(2)]],
  ]],
  snd: ['Sound', [
    ['vol', 'Volume', 'All sounds together.', 's', [0, 1, .05, pct]], ['volFx', 'Effects', 'Tools, hatches, and impacts.', 's', [0, 1, .05, pct]], ['volMach', 'Machines', 'Fans, pumps, and engines.', 's', [0, 1, .05, pct]], ['volUi', 'Alarms and pages', 'Warnings and interface sounds.', 's', [0, 1, .05, pct]], ['volMusic', 'Music', '', 's', [0, 1, .05, pct]],
    ['caps', 'Captions', 'Writes important sounds on the screen and shows their side.', 'c', OFF],
  ]],
  read: ['Reading', [
    ['text', 'Text size', 'For pages, prompts, and messages.', 's', [.9, 1.5, .05, pct]],
    ['hc', 'High contrast', 'Dark plates behind the text in the view, and black on white pages.', 'c', OFF],
    ['cb', 'Signal colors', 'Choose the set where you can tell the three marks apart.', 'c', [['std', 'Standard'], ['rg', 'Red and green look alike'], ['by', 'Blue and yellow look alike']]],
    ['', '', '', 'marks'],
  ]],
};
const row = (n, d, c, cls = '') => { const r = el('div', 'opt ' + cls, `<div><b>${n}</b>${d ? `<p>${d}</p>` : ''}</div>`); r.append(c); return r; };
export function control(g, [k, name, , kind, a], ui) {
  const G = g, now = () => k in PRESET[0] ? opt(G, k) : G.set[k];
  if (kind === 's') { const w = el('label', 'rng', `<input type="range" min="${a[0]}" max="${a[1]}" step="${a[2]}" value="${now()}" aria-label="${name}"><span>${a[3](now())}</span>`), i = w.firstChild; i.oninput = () => { G.set[k] = +i.value; w.lastChild.textContent = a[3](G.set[k]); G.applySet(); if (k === 'text') return; if (k === 'volUi' || k === 'vol') G.snd.play('ui'); if (k === 'volFx') G.snd.play('latch'); }; return w; }
  if (kind === 'c') { const w = el('div', 'cho'); for (const [v, n] of a) { const b = el('button', now() === v ? 'on' : '', n); b.setAttribute('aria-pressed', now() === v); b.dataset.id = k + v; b.onclick = () => { if (k === 'gfx') for (const q in PRESET[0]) delete G.set[q]; G.set[k] = v; G.applySet(); G.snd.play('switch'); if (k === 'caps' && v) G.cap?.('Captions are on', 0); ui.draw(); }; w.append(b); } return w; }
  if (kind === 'full') { const w = el('div', 'cho'), on = !!document.fullscreenElement; for (const [v, n] of OFF) { const b = el('button', on === v ? 'on' : '', n); b.dataset.id = k + v; b.onclick = () => { if (!!document.fullscreenElement !== v) G.full(); }; w.append(b); } return w; }
  return el('div', 'marks', '<p><i class="g"></i>Good</p><p><i class="y"></i>Caution</p><p><i class="r"></i>Danger</p>'); }

// Keys: every action with two keys. Gamepad: one button for each.
function keysPage(G, ui, pad) {
  const say = ui.ks || '', head = el('p', 'ksay', say || (pad ? 'Choose a line, then press a button on the gamepad.' : 'Choose a key, then press the new one. Mouse buttons and the wheel work too.')); ui.ks = '';
  const start = (b, id, i) => { const old = b.innerHTML; b.innerHTML = pad ? 'Press a button' : 'Press a key'; b.classList.add('wait'); head.textContent = pad ? 'Press a button on the gamepad. Esc keeps the old one.' : 'Press the new key. Esc keeps the old one. Delete leaves it empty.';
    capture(pad ? 'pad' : 'key', c => { const A = ACTIONS.find(a => a.id === id); if (c === null) { G.snd.play('no'); } else if (c === 'Delete') { unbind(id, i); ui.ks = `“${short(A.n)}” has ${keysOf(id).length ? 'one key less' : 'no key now'}.`; } else { const o = bind(id, i, c), n = pad ? padLabel(+c.slice(3)) : label(c); ui.ks = o ? `${n} was for “${short(ACTIONS.find(a => a.id === o).n)}”. ${pad ? padOf(o) != null ? `That is on ${padLabel(padOf(o))} now.` : 'That has no button now.' : keysOf(o).length ? `That is on ${label(keysOf(o)[0])} now.` : 'That has no key now. Give it one.'}` : `${n} is for “${short(A.n)}” now.`; G.snd.play('switch'); } G.applySet(); ui.draw(); }); void old; };
  const t = el('div', 'kt' + (pad ? ' padset' : '')); if (pad) for (const [n, k] of [['Float', 'move'], ['Look', 'look']]) t.append(el('div', 'kr fix', `<span>${n}</span><em>${G.set.swap === (k === 'move') ? 'Right stick' : 'Left stick'}</em>`));
  GROUPS_K.forEach((n, gi) => { t.append(el('h4', '', n)); for (const a of ACTIONS) { if (a.g !== gi) continue; if (pad && (/^(fwd|back|left|right|tool\d)$/.test(a.id))) continue; const r = el('div', 'kr' + (!pad && !keysOf(a.id).length ? ' none' : ''), `<span>${a.n}</span>`); for (let i = 0; i < (pad ? 1 : 2); i++) { const v = pad ? padLabel(padOf(a.id)) : label(keysOf(a.id)[i]), b = el('button', v ? '' : 'mt', v ? v.replace('<', '&lt;') : i ? 'Add' : 'Not set'); b.dataset.id = a.id + i; b.setAttribute('aria-label', `${a.n}, ${v || 'not set'}`); b.onclick = () => start(b, a.id, i); r.append(b); } t.append(r); } });
  const p = el('div', 'rowb'); if (pad) p.append(btn('alt', 'Standard buttons', () => { preset('pad'); ui.ks = 'The gamepad has its standard buttons.'; G.applySet(); ui.draw(); })); else for (const [k, n] of [['right', 'Standard keys'], ['left', 'Keys for a mouse in the left hand']]) { const b = btn(presetNow() === k ? 'alt on' : 'alt', n, () => { preset(k); ui.ks = k === 'left' ? 'Float with I J K L. The right mouse button uses the tool.' : 'All keys are standard again.'; G.applySet(); ui.draw(); }); p.append(b); } return [head, t, p]; }
const short = s => s.split('.')[0], btn = (c, t, f) => { const b = el('button', c, t); b.onclick = f; return b; };
const KEYO = [['sens', 'Mouse speed', '', 's', [.2, 3, .05, v => v.toFixed(2)]], ['invY', 'Mouse up and down', '', 'c', [[false, 'Normal'], [true, 'Reversed']]], ['tFast', 'Move faster', 'Press once, and it stays on until you stop.', 'c', TOG], ['tZoom', 'Zoom', '', 'c', TOG], ['tFire', 'Reel, weld, and cut', 'Press again to stop.', 'c', TOG], ['tHold', 'Patch and take apart', '', 'c', TOG]];
const PADO = [['padSens', 'Look speed', '', 's', [.3, 2.5, .05, v => v.toFixed(2)]], ['invPad', 'Look up and down', '', 'c', [[false, 'Normal'], [true, 'Reversed']]], ['swap', 'Sticks', 'For play with the other hand.', 'c', [[false, 'Float with the left'], [true, 'Float with the right']]], ['aim', 'Aim help', 'The view slows down near things that you can take.', 'c', [[0, 'Off'], [1, 'A little'], [2, 'More']]], ['rumble', 'Vibration', '', 's', [0, 1, .1, pct]]];
const IDX = [['keys', 'Keys'], ['mouse', 'Mouse and holding'], ['pad', 'Gamepad'], ['pic', 'Picture'], ['view', 'View and motion'], ['snd', 'Sound'], ['read', 'Reading']];
UI.prototype.p_settings = function () {
  const G = this.g, k = this.sp ||= device() === 'pad' ? 'pad' : 'keys', w = el('div', 'set'), L = el('div', 'idx'), C = el('div', 'rcol'), R = el('div', 'list'); for (const [i, n] of IDX) { const b = el('button', i === k ? 'on' : '', n); b.dataset.t = i; if (i === k) b.dataset.first = ''; b.onclick = () => { if (this.sp !== i) { this.sp = i; this.fresh = 1; G.snd.play('page'); } this.draw(); }; L.append(b); }
  let T0 = null; const rows = Q => { for (const q of Q) R.append(q[3] === 'marks' ? control(G, q, this) : row(q[1], q[2], control(G, q, this), q[0] in PRESET[0] ? 'sub' : '')); };
  if (k === 'mouse') rows(KEYO); else if (k === 'keys' || k === 'pad') { const [say, T, P] = keysPage(G, this, k === 'pad'); C.append(say); if (k === 'pad') rows(PADO); R.append(T, P); T0 = T; } else rows(PAGES[k][1]); if (k !== 'keys') { const Q = k === 'mouse' ? KEYO : k === 'pad' ? PADO : PAGES[k][1], b = btn('alt', 'Standard values for this page', () => { for (const [q] of Q) if (q in PRESET[0]) delete G.set[q]; else if (q in START) G.set[q] = START[q]; G.snd.play('switch'); G.applySet(); this.draw(); }); b.dataset.id = 'std'; const r = el('div', 'rowb'); r.append(b); if (k === 'pad') R.insertBefore(r, T0); else R.append(r); } C.append(R);
  if (k === 'pic' && Object.keys(PRESET[0]).some(q => G.set[q] != null && G.set[q] !== PRESET[G.set.gfx][q])) R.firstChild.querySelector('p').textContent = 'You changed some of the lines below. Choose a quality to set them again.';
  w.append(L, C); this.box('Settings', w).style.overflow = 'hidden'; if (this.fresh) { this.fresh = 0; R.scrollTop = 0; } };
