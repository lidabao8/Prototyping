// The interface: tray, panels, notes, and sheets.
import { TOWERS, ORDER, MAPS, BOARD, upgradeCost } from './data.js';
import { Path } from './sim.js';
import * as M from './math.js';

const el = (html, parent) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const n = t.content.firstElementChild; parent.append(n); return n; };
const ICON = {
  pause: '<svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg>', play: '<svg viewBox="0 0 20 20"><path d="M4 1.5 18 10 4 18.5z"/></svg>',
  menu: '<svg viewBox="0 0 20 20"><path d="M1 3h18v2.4H1zM1 8.8h18v2.4H1zM1 14.6h18V17H1z"/></svg>',
};
const sign = s => s.replace(/^d\/dx$/, 'd/d<i>x</i>').replace(/^\u2202\/\u2202y$/, '\u2202/\u2202<i>y</i>');
export const expr = e => M.toHTML(e.f ? M.tokens(e.f) : e.fact ? [{ s: e.fact + '!', u: 0 }] : M.numTokens(e.n));

// Short lessons. The first one that applies to the next wave and is still new is shown.
const NOTES = [
  ['start', e => e.kind === 'num', 'Zero is the only kill', '3 \u2212 1 \u2212 1 \u2212 1 = 0', 'Place a Subtract tower beside the path. You can also click a number yourself to move it one step toward zero.'],
  ['big', e => e.kind === 'num' && e.n >= 12, 'Cut large numbers first', '18 \u00f72 \u22129 = 0', 'Divide comes first on the path, Subtract after it. A kill in three operations or less pays extra.'],
  ['neg', e => !e.f && e.n < 0, 'Negative numbers', '\u22125 +5 = 0', 'Subtract cannot help here. Use an Add tower. Its blast also changes positive numbers, so aim it away from them.'],
  ['prime', e => !e.f && e.n >= 11 && M.isPrime(e.n), 'Primes wear a crown', '23 \u22121 = 22 \u00f72 = 11', 'Divide cannot cut a prime. Subtract something first, and it is a normal number again.'],
  ['fn', e => e.kind === 'fn', 'Functions', '<i>x</i><sup>2</sup> \u2192 2<i>x</i> \u2192 2 \u2192 0', 'Only Derivative, Partial, and Log work on a function. When only a constant is left, number towers can finish it.'],
  ['counter', e => e.kind === 'counter', 'Counters', '<i>n</i> \u2192 <i>n</i> + 1', 'A number on a gear grows while it walks. Hit it early.'],
  ['fact', e => e.kind === 'fact', 'Factorials', '4! = 24', 'The first hit opens it. The number inside has many divisors, so Divide is a good answer.'],
  ['sin', e => e.f && e.f.some(t => t.k === 's'), 'Sine never ends', 'sin <i>x</i> \u2192 cos <i>x</i> \u2192 \u2212sin <i>x</i>', 'Derivative only turns it around. It has no <i>y</i>, so one hit from Partial makes it 0.'],
  ['y', e => e.f && M.hasVar(e.f, 'y') && !e.f.some(t => t.k === 'e'), 'A second variable', '\u2202/\u2202<i>y</i> <i>x</i><sup>2</sup> = 0', 'Partial removes everything without a <i>y</i>. Derivative removes everything without an <i>x</i>.'],
  ['exp', e => e.f && e.f.some(t => t.k === 'e') && !M.hasVar(e.f, 'y'), 'It is its own derivative', 'd/d<i>x</i> <i>e<sup>x</sup></i> = <i>e<sup>x</sup></i>', 'Partial kills it because it has no <i>y</i>. Log takes the <i>x</i> down, and then Derivative works.'],
  ['expxy', e => e.f && e.f.some(t => t.k === 'e') && M.hasVar(e.f, 'y'), 'Safe from both derivatives', 'ln <i>e<sup>x+y</sup></i> = <i>x</i> + <i>y</i>', 'Put Log first on the path. After it, the derivatives work again.'],
];

export class UI {
  constructor(app) {
    this.app = app; this.root = document.getElementById('ui'); this.pops = document.getElementById('pops'); this.pool = []; this.cache = {};
    this.hud = el(`<div hidden>
      <div id="status"><div id="lives"><b></b><span>Lives</span></div><div id="chalk"><b></b><span>Chalk</span></div><div id="ticks"><em>${'<u></u>'.repeat(5)}</em><span>Your shots</span></div></div>
      <div id="count"></div>
      <div id="tools"><button data-a="pause" aria-label="Pause" title="Pause (P)">${ICON.pause}</button><button data-s="1" title="Speed (F)">1\u00d7</button><button data-s="2" title="Speed (F)">2\u00d7</button><button data-s="4" title="Speed (F)">4\u00d7</button><button data-a="menu" aria-label="Menu" title="Menu (Esc)">${ICON.menu}</button></div>
      <div id="banner" role="status"></div><div id="tray" class="sheet"></div><div id="tip" class="sheet" hidden></div>
      <div id="next" class="sheet"><h4></h4><ul></ul><button class="go" id="go"><span></span><kbd>Space</kbd></button></div>
      <div id="panel" class="sheet" hidden></div><div id="note" class="sheet" hidden></div><div id="hover" class="sheet" hidden></div></div>`, this.root);
    this.$ = s => this.hud.querySelector(s);
    this.$('#tools').onclick = e => { const b = e.target.closest('button'); if (!b) return; app.audio.play('click'); if (b.dataset.s) app.setSpeed(+b.dataset.s); else if (b.dataset.a === 'pause') app.setPause(!app.paused); else this.menu(); };
    this.$('#go').onclick = () => app.nextWave();
    this.seen = new Set(app.save.seen || []);
  }
  show(id, on) { this.$(id).hidden = !on; }
  set(key, node, html) { if (this.cache[key] !== html) { this.cache[key] = html; node.innerHTML = html; return true; } return false; }

  // ---- title
  title() {
    this.closeSheet(); this.hud.hidden = true; this.titleEl?.remove();
    const plot = m => { const l = m.paths.map(p => { const q = new Path(p); let d = ''; for (let s = 0; s <= q.len; s += q.len / 90) { const a = q.at(s); d += (d ? 'L' : 'M') + ((a.x / BOARD.w + 0.5) * 128).toFixed(1) + ' ' + ((a.z / BOARD.d + 0.5) * 78).toFixed(1); } const e = q.at(1e9); return `<path d="${d}" fill="none" stroke="#dce8cf" stroke-width="3.4" stroke-linecap="round"/><circle cx="${(e.x / BOARD.w + 0.5) * 128}" cy="${(e.z / BOARD.d + 0.5) * 78}" r="5.5" fill="#f2b04a"/>`; }).join(''); return `<svg viewBox="0 0 128 78" aria-hidden="true"><path d="M0 39H128M64 0V78" stroke="#dce8cf" stroke-opacity=".3"/>${l}</svg>`; };
    const best = this.app.save.best || {};
    this.titleEl = el(`<main id="title" class="sheet"><h1>Annihilator</h1><p>Numbers and functions are marching on the origin. Your towers are operations. Reduce everything to zero before it arrives.</p><div class="maps">${MAPS.map((m, i) => `<button data-m="${i}">${plot(m)}<div><h2>${m.name}</h2><p>${m.blurb}${best[m.id] ? ` <em>${best[m.id].won ? `Won with ${best[m.id].lives} lives` : `Reached wave ${best[m.id].wave}`}</em>` : ''}</p></div></button>`).join('')}</div><div class="foot"><button class="plain" data-a="settings">Settings and controls</button></div></main>`, this.root);
    this.titleEl.onclick = e => { const b = e.target.closest('button'); if (!b) return; this.app.audio.start(); this.app.audio.play('click'); if (b.dataset.a) this.settings(); else this.app.begin(MAPS[+b.dataset.m]); };
  }
  begin() {
    this.titleEl?.remove(); this.titleEl = null; this.closeSheet(); this.hud.hidden = false; this.cache = {}; this.note(null); this.tray(); this.preview(); this.panel(null);
  }

  // ---- tray
  tray() {
    const { game, thumbs } = this.app, tr = this.$('#tray'), have = ORDER.filter(t => game.unlocked(t)), fresh = this.trayMap === game ? have.filter(t => !this.have.includes(t)) : [];
    this.have = have; this.trayMap = game; tr.innerHTML = ''; this.cards = {};
    have.forEach((type, i) => {
      const d = TOWERS[type], b = this.cards[type] = el(`<button class="${fresh.includes(type) ? 'new' : ''}" aria-label="${d.name}, ${d.cost} chalk"><kbd>${i + 1}</kbd><img src="${thumbs[type]}" alt="" draggable="false"><b>${d.name}</b><span>${d.cost}</span></button>`, tr);
      b.onpointerdown = e => { if (e.button) return; e.preventDefault(); b.releasePointerCapture?.(e.pointerId); this.app.pickTower(type, e); };
      b.onkeydown = e => { if (e.key === 'Enter') this.app.pickTower(type); };
      b.onpointerenter = e => { if (e.pointerType === 'mouse') this.tip(type, b); }; b.onpointerleave = () => this.show('#tip', false);
    });
    return fresh;
  }
  tip(type, b) { const d = TOWERS[type], t = this.$('#tip'); t.innerHTML = `<h3>${d.name}</h3><p>${d.does}</p>`; t.hidden = false; const r = b.getBoundingClientRect(); t.style.left = Math.max(8, Math.min(innerWidth - 308, r.left + r.width / 2 - 150)) + 'px'; }

  // ---- next wave
  preview() {
    const g = this.app.game, groups = [];
    for (const e of g.preview) {
      const key = (e.boss ? 'boss' : '') + (e.f ? JSON.stringify(e.f) : e.fact ? 'f' + e.fact : e.kind + (e.n < 0 ? '-' : '') + String(Math.abs(e.n)).length);
      let q = groups.find(a => a.key === key); if (!q) groups.push(q = { key, e, lo: e.n, hi: e.n, c: 0, from: new Set() }); q.from.add(e.path); q.c++; q.lo = Math.min(q.lo, e.n); q.hi = Math.max(q.hi, e.n);
    }
    const s = n => M.toHTML(M.numTokens(n)), end = g.wave >= g.map.waves.length;
    this.$('#next h4').textContent = 'Next to arrive';
    this.$('#next ul').innerHTML = groups.slice(0, 6).map(q => `<li><span>${q.e.f || q.e.fact || q.lo === q.hi ? expr(q.e) : `${s(q.lo)} to ${s(q.hi)}`}</span><span>${q.e.boss ? 'boss' : q.e.kind === 'counter' ? `\u00d7${q.c}, growing` : '\u00d7' + q.c}${g.paths.length > 1 ? (q.from.size > 1 ? ', both sides' : q.from.has(0) ? (this.app.rig.tall ? ', top' : ', left') : this.app.rig.tall ? ', bottom' : ', right') : ''}</span></li>`).join('');
    this.$('#go span').textContent = `Start wave ${g.wave + 1}`;
    this.$('#count').textContent = g.map.name + (end ? `, wave ${g.wave + 1}` : `, wave ${g.wave + 1} of ${g.map.waves.length}`);
    for (const n of NOTES) if (!this.seen.has(n[0]) && g.preview.some(n[1])) { this.seen.add(n[0]); this.app.save.seen = [...this.seen]; this.app.store(); this.note(n); return; }
  }
  note(n) { const b = this.$('#note'); b.hidden = !n; if (!n) return; b.innerHTML = `<h3>${n[2]}</h3><p class="math eq" style="font-size:22px;margin-bottom:6px">${n[3]}</p><p>${n[4]}</p><button class="plain">Got it</button>`; b.querySelector('button').onclick = () => { this.note(null); this.app.audio.play('click'); }; b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; }

  // ---- selected tower
  panel(t) {
    const p = this.$('#panel'); this.sel = t; this.cache.up = null; if (!t) { p.hidden = true; return; }
    const d = TOWERS[t.type], g = this.app.game, c = t.level < 2 ? upgradeCost(t.type, t.level) : 0, gain = [];
    if (c) { if (d.dial) gain.push(`dial up to ${d.dial[t.level + 1]}`); if (d.grab) gain.push(`collects ${d.grab[t.level + 1]}`); gain.push('more range'); if (!d.dial && t.type !== 'lim') gain.push('faster'); if (t.type === 'lim') gain.push('slower enemies'); }
    const was = !p.hidden; p.hidden = false; p.style.animation = was ? 'none' : '';
    p.innerHTML = `<h3><span>${d.name}</span><span class="math">${sign(d.sign(t.k))}</span></h3><p>${d.does}</p>
      ${d.dial ? `<div id="dial"><button data-d="-1" aria-label="Lower" ${t.k <= d.min ? 'disabled' : ''}>\u2212</button><output>${t.k}</output><button data-d="1" aria-label="Higher" ${t.k >= d.dial[t.level] ? 'disabled' : ''}>+</button></div><small>Turn the dial at any time, free. Keys Q and E.</small>` : ''}
      ${['sub', 'div', 'ddy', 'ln'].includes(t.type) ? `<div id="aim"><span>Aim at</span>${[['first', 'first'], ['large', 'largest'], ['small', 'smallest']].map(([k, n]) => `<button data-aim="${k}" aria-pressed="${t.aim === k}">${n}</button>`).join('')}</div>` : ''}
      ${c ? `<button class="go" data-a="up"><span>Upgrade to level ${t.level + 2}</span><span class="math">${c}</span></button><small>${gain.join(', ').replace(/^./, a => a.toUpperCase())}. ${t.level === 1 && t.type !== 'lim' && t.type !== 'sum' ? d.top : ''}</small>` : `<small>Highest level. ${t.type === 'lim' || t.type === 'sum' ? '' : d.top.replace('Level 3 ', '').replace(/^./, a => a.toUpperCase())}</small>`}
      <button class="plain" data-a="sell">Sell for ${g.refund(t)}</button>`;
    p.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const a = this.app; if (b.dataset.d) a.turnDial(+b.dataset.d); else if (b.dataset.aim) { t.aim = b.dataset.aim; a.audio.play('click'); this.panel(t); } else if (b.dataset.a === 'up') a.upgrade(); else a.sell(); };
  }

  // ---- each frame
  frame() {
    const a = this.app, g = a.game, L = this.$('#lives'), K = this.$('#chalk'), bump = (n, c) => { n.className = ''; n.offsetWidth; n.className = c; };
    if (this.lives !== g.lives) { L.firstChild.textContent = g.lives; if (this.lives > g.lives) bump(L, 'bad'); this.lives = g.lives; }
    if (this.chalk !== g.chalk) { K.firstChild.textContent = g.chalk; if (g.chalk > this.chalk) bump(K, 'bump'); this.chalk = g.chalk; for (const t in this.cards) this.cards[t].classList.toggle('poor', g.chalk < TOWERS[t].cost); }
    for (const t in this.cards) this.cards[t].classList.toggle('on', a.placing === t);
    this.$('#ticks').querySelectorAll('u').forEach((u, i) => { const f = Math.round(Math.max(0, Math.min(1, g.ticks - i)) * 20) * 5; if (u.f !== f) u.style.setProperty('--f', (u.f = f) + '%'); });
    const up = this.sel && this.sel.level < 2 && this.$('#panel [data-a=up]'); if (up) up.disabled = g.chalk < upgradeCost(this.sel.type, this.sel.level);
    this.show('#next', !g.active && !g.over && !(innerWidth < 760 && this.sel));
    const w = g.active ? 'w' + g.enemies.length + g.queue.length : ''; if (w && this.cache.c !== w) { this.cache.c = w; this.$('#count').textContent = `Wave ${g.wave + 1}, ${g.enemies.length + g.queue.length} left`; }
    this.$('#tools').querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', !a.paused && a.speed === +b.dataset.s));
    this.set('pp', this.$('[data-a=pause]'), a.paused ? ICON.play : ICON.pause); this.$('[data-a=pause]').setAttribute('aria-pressed', !!a.paused);
  }
  hover(e, x, y) {
    const h = this.$('#hover'); if (!e) { h.hidden = true; return; }
    const g = this.app.game, by = ORDER.filter(t => t !== 'lim' && t !== 'sum' && g.unlocked(t) && (t === 'div' ? g.helps(e, t, 2) || g.helps(e, t, 3) : g.helps(e, t, 1))).map(t => TOWERS[t].name), v = g.value(e);
    let s = by.length ? `${by.join(', ')} ${by.length > 1 ? 'work' : 'works'}.` : 'No tower here works on it yet.';
    if (!e.f && !e.fact && M.isPrime(e.n)) s = 'Prime, so Divide does nothing. ' + s; if (e.kind === 'counter') s += ' It is growing.'; if (e.fact) s = 'The first hit opens it.';
    if (this.set('hv', h, `<b>${expr(e)}</b>${s}`) || h.hidden) h.hidden = false; h.style.left = Math.max(130, Math.min(innerWidth - 130, x)) + 'px'; h.style.top = Math.max(130, y) + 'px';
  }
  banner(a, b = '') { const n = this.$('#banner'); n.innerHTML = a + (b ? `<small>${b}</small>` : ''); n.className = ''; n.offsetWidth; n.className = 'show'; }

  // ---- words that float over the board
  say(e, kind, d) {
    if (this.hud.hidden) return; let html = d;
    if (kind === 'kill' || kind === 'elegant') { const f = d.e, h = f.hist; if (kind === 'kill' && !f.boss && h.length > 6) html = `+${d.pay}`; else html = `${M.toHTML(f.first)} ${f.f ? '\u2192 0' : h.filter(Boolean).slice(-7).join(' ') + ' = 0'}<small>+${d.pay}</small>`; }
    if (this.pool.filter(p => p.t < 1).length > 26 && kind === 'kill') return;
    let p = this.pool.find(p => p.t >= 1); if (!p) this.pool.push(p = { n: el('<div class="pop"></div>', this.pops) });
    p.n.className = 'pop ' + kind; p.n.innerHTML = html; Object.assign(p, { t: 0, life: kind === 'elegant' ? 1.9 : kind === 'leak' ? 1.6 : 1.1, x: e.x, z: e.z, y: this.app.view.h(e.x, e.z) + 1.3 });
  }
  floats(dt, project) { for (const p of this.pool) { if (p.t >= 1) continue; p.t += dt / p.life; const s = project(p.x, p.y, p.z), k = p.t; p.n.style.transform = `translate(${s.x.toFixed(1)}px,${(s.y - 46 * (1 - (1 - k) ** 2)).toFixed(1)}px) translate(-50%,-50%) scale(${(k < 0.12 ? 0.6 + k * 4 : 1.08 - Math.min(0.08, (k - 0.12) * 0.6)).toFixed(3)})`; p.n.style.opacity = k >= 1 ? 0 : k > 0.65 ? (1 - k) / 0.35 : 1; } }
  clearFloats() { for (const p of this.pool) { p.t = 1; p.n.style.opacity = 0; } }

  // ---- sheets
  sheet(html, on, esc) { this.closeSheet(); this.veil = el(`<div class="veil"><section class="modal sheet" role="dialog" aria-modal="true">${html}</section></div>`, this.root); this.esc = esc; this.veil.onclick = e => { const b = e.target.closest('[data-a]'); if (b) { this.app.audio.play('click'); on(b.dataset.a, b); } else if (e.target === this.veil && esc) esc(); }; this.veil.querySelector('button')?.focus({ preventScroll: true }); }
  closeSheet() { this.veil?.remove(); this.veil = null; }
  menu() { const a = this.app, back = () => { this.closeSheet(); a.held = false; }; a.held = true; this.sheet(`<h2>Paused</h2><button class="go" data-a="go"><span>Continue</span></button><div class="row"><button class="plain" data-a="set">Settings and controls</button><button class="plain" data-a="re">Restart map</button><button class="plain" data-a="out">Choose another map</button></div>`, k => { if (k === 'go') back(); if (k === 'set') this.settings(() => this.menu()); if (k === 're') { a.begin(a.game.map); } if (k === 'out') a.toTitle(); }, back); }
  settings(back) {
    const a = this.app, s = a.save, done = back || (() => this.closeSheet());
    this.sheet(`<h2>Settings</h2><label>Sound <input type="range" min="0" max="1" step=".05" data-v="volume" value="${a.audio.volume}"></label><label>Music <input type="range" min="0" max="1" step=".05" data-v="music" value="${a.audio.music}"></label>
      <label>Graphics <span class="seg">${[['auto', 'Automatic'], [0, 'Low'], [1, 'Medium'], [2, 'High']].map(([k, n]) => `<button data-a="q" data-q="${k}" aria-pressed="${String(s.quality ?? 'auto') === String(k)}">${n}</button>`).join('')}</span></label>
      <dl><dt>Move the view</dt><dd>drag, or W A S D</dd><dt>Turn the view</dt><dd>right drag</dd><dt>Zoom</dt><dd>wheel or pinch</dd><dt>Reset the view</dt><dd>R</dd><dt>Choose a tower</dt><dd>1 to 9</dd><dt>Place several</dt><dd>hold Shift</dd><dt>Turn a dial</dt><dd>Q, E</dd><dt>Upgrade, sell</dt><dd>U, X</dd><dt>Start wave</dt><dd>Space</dd><dt>Pause, speed</dt><dd>P, F</dd></dl><button class="go" data-a="ok"><span>Done</span></button>`,
      (k, b) => { if (k === 'ok') done(); if (k === 'q') { a.setQuality(b.dataset.q === 'auto' ? 'auto' : +b.dataset.q); b.parentNode.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); } }, done);
    this.veil.querySelectorAll('[data-v]').forEach(i => (i.oninput = () => { a.audio[i.dataset.v] = s[i.dataset.v] = +i.value; a.audio.apply(); a.store(); }));
  }
  result(won) {
    const a = this.app, g = a.game, i = MAPS.indexOf(g.map), nxt = won && MAPS[i + 1];
    this.sheet(`<h2 class="${won ? '' : 'red'}">${won ? 'Q.E.D.' : 'The origin fell'}</h2><p>${won ? `${g.map.name} is finished. Everything is zero.` : `You held until wave ${g.wave + 1}.`}</p><dl><dt>Reduced to zero</dt><dd>${g.kills}</dd><dt>In three operations or less</dt><dd>${g.elegant}</dd><dt>Lives left</dt><dd>${g.lives}</dd></dl>
      ${nxt ? `<button class="go" data-a="next"><span>Play ${nxt.name}</span></button>` : ''}<button class="go" data-a="${won ? 'on' : 're'}"><span>${won ? 'Continue with endless waves' : 'Try again'}</span></button><div class="row">${won ? '<button class="plain" data-a="re">Play this map again</button>' : ''}<button class="plain" data-a="out">Choose another map</button></div>`,
      k => { if (k === 'next') a.begin(nxt); if (k === 're') a.begin(g.map); if (k === 'out') a.toTitle(); if (k === 'on') { g.keepGoing(); this.closeSheet(); this.preview(); this.tray(); } });
  }
}
