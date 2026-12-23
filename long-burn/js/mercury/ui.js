'use strict';

// Panels of the Mercury test. They show what the rules say and call back into
// `app` (main.js) for anything that changes the game.

const WORK_ICONS = {
  mine: '<ellipse cx="17" cy="13" rx="14" ry="8"/><ellipse cx="17" cy="14" rx="9" ry="5"/><ellipse cx="17" cy="15" rx="4" ry="2"/>',
  track: '<path d="M2 21C14 21 24 17 31 5M6 24v-4M14 23v-5M21 20l-2-5"/><circle cx="31" cy="5" r="2"/>',
  solar: '<path d="M8 7h20l4 13H3zM13 7l-3 13M22 7l2 13M6 13h24"/>',
  radiator: '<path d="M7 22V5M12 22V5M17 22V5M22 22V5M27 22V5M4 22h26"/>',
  ring: '<circle cx="17" cy="13" r="6"/><ellipse cx="17" cy="13" rx="15" ry="5" transform="rotate(-18 17 13)"/>',
  yard: '<path d="M3 8c9-4 19-4 28 0M17 5v6M11 11h12v6H11zM8 23l5-3M17 23v-3M26 23l-5-3"/>',
  receiver: '<path d="M4 6c2 12 24 12 26 0M17 15v8M10 23h14M9 13l8-9 8 9"/><circle cx="17" cy="4" r="2"/>',
  forge: '<path d="M3 7c9-3 19-3 28 0M7 11h8v11H7zM19 11h8v11h-8zM9 22v3M13 22v3M21 22v3M25 22v3M7 16h8M19 16h8"/>',
  wings: '<path d="M3 8c9-4 19-4 28 0M17 5v17M4 12h10v8H4zM20 12h10v8H20z"/>',
  splitter: '<path d="M3 5c9-3 19-3 28 0M17 3v13M2 18h11l4 7 4-7h11"/>',
};

const MercUI = {
  $: (id) => document.getElementById(id),
  html(el, h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } },
  pt: (v) => `${U.num(v)} Pt`,
  power: (v) => U.si(v * MERC.POWER_W, 'W'),

  init(app) {
    this.app = app;
    const $ = this.$;
    $('mtop').innerHTML = `<div class="stat"><b id="sMetal"></b><span id="sMetal2"></span></div>
      <div class="stat"><b id="sPower"></b><span id="sPower2"></span></div>
      <div class="stat"><b id="sMass"></b><span id="sMass2"></span></div>
      <div class="stat" title="Metal turned into mirrors, and how much of the Sun they cover"><b id="sMir"></b><span id="sMir2"></span></div>
      <div class="stat" title="Metal in the star engine. It takes 120,000 Pt"><b id="sEng"></b><span id="sEng2"></span></div>
      <span class="grow"></span>
      <span class="segs" id="look"><button class="seg on" data-v="">Surface</button><button class="seg" data-v="metal">Metal</button><button class="seg" data-v="heat">Heat</button></span>
      <button class="btn" id="bSun" title="Tab">See the Sun</button>
      <span class="date" id="day"></span>
      <span class="segs" id="speed"><button class="seg" data-v="0" title="Space">Pause</button><button class="seg on" data-v="1">1×</button><button class="seg" data-v="2">2×</button><button class="seg" data-v="4">4×</button></span>
      <button class="btn" id="bMenu">Menu</button>`;
    $('build').innerHTML = WORK_KEYS.map((k, i) => `<button class="work" data-k="${k}"><svg viewBox="0 0 34 26" aria-hidden="true">${WORK_ICONS[k]}</svg><b>${WORKS[k].name}</b><span></span></button>`).join('');
    $('flow').innerHTML = `<h3>Spare metal</h3>
      <div class="row"><span>Hold back</span><span class="segs" id="keep">${[0, 100, 500, 2000].map(v => `<button class="seg" data-v="${v}">${v}</button>`).join('')}</span></div>
      <label for="split" class="dim">The rest becomes</label><input type="range" id="split" min="0" max="100" step="5"><div class="ends"><span id="toM"></span><span id="toE"></span></div>
      <h3>Who gets power first</h3>
      ${Object.keys(MERC_GROUPS).map(g => `<div class="row" data-group="${g}"><span>${MERC_GROUPS[g]}</span><span class="segs prio" data-g="${g}">${['Last', 'Even', 'First'].map((n, i) => `<button class="seg" data-v="${i + 1}">${n}</button>`).join('')}</span></div>`).join('')}`;
    const pickSeg = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) fn(b.dataset.v); });
    pickSeg('look', v => app.setOverlay(v)); pickSeg('speed', v => app.setSpeed(+v)); pickSeg('keep', v => { app.sim.keep = +v; });
    $('build').addEventListener('click', e => { const b = e.target.closest('.work'); if (b) app.setTool(app.tool === b.dataset.k ? null : b.dataset.k); });
    $('build').addEventListener('pointerover', e => { const b = e.target.closest('.work'); if (!b) return; const r = b.getBoundingClientRect(), d = WORKS[b.dataset.k]; this.tip(`<b>${d.name}</b><br>${d.desc}<br><span class="dim">${this.costText(b.dataset.k)}</span>`, r.left + r.width / 2, r.top - 8, true); });
    $('build').addEventListener('pointerout', () => this.tip(''));
    $('split').addEventListener('input', e => { app.sim.split = e.target.value / 100; });
    for (const s of document.querySelectorAll('.prio')) s.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) app.sim.prio[s.dataset.g] = +b.dataset.v; });
    $('bSun').addEventListener('click', () => app.toggleSun()); $('bMenu').addEventListener('click', () => this.menu());
    $('goal').addEventListener('click', e => { if (e.target.closest('[data-do]')) this.advances(); });
    $('side').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) app.act(b.dataset.do); });
    $('sheet').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) app.act(b.dataset.do, b.dataset.v); else if (e.target.id === 'sheet') this.close(); });
    // buttons do not keep the keyboard, so Space always pauses
    document.addEventListener('click', e => { if (e.target.closest('button') && this.$('sheet').classList.contains('hidden')) this.$('view').focus({ preventScroll: true }); });
  },

  costText(k) {
    const d = WORKS[k], z = d.size, per = z ? (d.geom === 'disc' ? ` for a ${z.by * 2}° wide one` : ` for each ${z.by}° of length`) : '';
    const does = k === 'receiver' ? `takes in ${this.power(d.take)}` : k === 'forge' ? `works through ${d.cap} Pt a day` : d.group === 'yard' ? `up to ${d.cap} Pt of mirrors a day` : k === 'solar' ? `${this.power(d.cap)} at noon` : d.group ? `digs ${d.cap} Pt a day` : d.cap ? `carries ${d.cap} Pt a day` : 'cooling';
    return `${d.cost} Pt of metal${per}: ${does}`;
  },
  on(id, v) { for (const b of this.$(id).children) b.classList.toggle('on', b.dataset.v === String(v)); },

  update() {
    const app = this.app, s = app.sim, N = s.now, $ = this.$, set = (id, t) => { const e = $(id); if (e._t !== t) { e._t = t; e.textContent = t; } };
    set('sMetal', this.pt(s.stock)); set('sMetal2', `Metal, +${U.num(N.metal)}/day`);
    set('sPower', this.power(N.supply)); set('sPower2', N.demand > N.supply * 1.02 ? `Power, needs ${this.power(N.demand)}` : `Power, uses ${this.power(Math.min(N.demand, N.supply))}`); $('sPower2').classList.toggle('short', N.demand > N.supply * 1.02);
    set('sMass', `${(s.mass * 100).toFixed(s.mass > 0.995 || s.mass < 0.1 ? 2 : 1)}%`); set('sMass2', s.gone ? 'Mercury, gone' : 'Mercury left');
    set('sMir', this.pt(s.mirrors)); set('sMir2', `Mirrors, ${this.share(s.mirrors / MERC.SWARM_FULL)}`);
    set('sEng', s.done ? 'Finished' : this.pt(s.engine)); set('sEng2', s.done ? `Engine, day ${Math.round(s.done)}` : `Engine, ${this.share(s.engine / MERC.ENGINE)}`);
    set('day', `Day ${Math.floor(s.time)}`);
    const late = s.stage < ENGINE_STAGE; $('split').disabled = late; $('split').title = late ? `The engine opens with stage ${ENGINE_STAGE + 1}` : '';
    // nothing to divide before there are yards, and only what is known is listed
    $('flow').classList.toggle('hidden', s.stage < WORKS.yard.stage);
    for (const q of $('flow').querySelectorAll('[data-group]')) q.classList.toggle('hidden', WORK_KEYS.every(k => WORKS[k].group !== q.dataset.group || WORKS[k].stage > s.stage));
    this.on('look', app.overlay); this.on('speed', app.speed); this.on('keep', s.keep);
    if (document.activeElement !== $('split')) $('split').value = s.split * 100;
    set('toM', `Mirrors +${U.num(N.toMirrors)}`); set('toE', late ? `Engine: stage ${ENGINE_STAGE + 1}` : `Engine +${U.num(N.toEngine)}`);
    for (const p of document.querySelectorAll('.prio')) for (const b of p.children) b.classList.toggle('on', +b.dataset.v === s.prio[p.dataset.g]);
    set('bSun', app.view.look() === 'sun' ? 'Back to Mercury' : 'See the Sun');
    for (const b of $('build').children) { const k = b.dataset.k, d = WORKS[k]; b.classList.toggle('on', app.tool === k); const shut = d.stage > s.stage; b.classList.toggle('shut', shut); b.classList.toggle('poor', !shut && s.stock < d.cost); const t = b.lastElementChild, x = shut ? `Stage ${d.stage + 1}` : `${(WORK_KEYS.indexOf(k) + 1) % 10} · ${d.cost} Pt`; if (t.textContent !== x) t.textContent = x; }
    this.stage(s);
    this.side();
  },
  stage(s) {
    const g = STAGES[s.stage], ready = Object.keys(ADVANCES).filter(k => ADVANCES[k].stage <= s.stage && !s.adv[k]), can = ready.filter(k => ADVANCES[k].cost <= s.stock).length;
    const f = (kind, v) => kind === 'pct' ? this.share(v) : kind === 'power' ? this.power(v) : U.num(v);
    const next = WORK_KEYS.filter(k => WORKS[k].stage === s.stage + 1).map(k => WORKS[k].name.toLowerCase()); if (s.stage + 1 === ENGINE_STAGE) next.push('star engine'); if (MAX_LEVEL[s.stage + 1] > MAX_LEVEL[s.stage]) next.push(`size ${MAX_LEVEL[s.stage + 1]}`);
    this.html(this.$('goal'), (g ? `<h3>Stage ${s.stage + 1} of ${STAGES.length}</h3><b>${g.name}</b>${g.aims.map(([n, kind, goal, now]) => { const v = Math.max(0, now(s)), k = Math.min(1, v / goal); return `<div class="aim${k >= 1 ? ' met' : ''}"><div class="row"><span>${n}</span><span>${f(kind, Math.min(v, goal))} of ${f(kind, goal)}</span></div><div class="bar sun"><i style="width:${(k * 100).toFixed(1)}%"></i></div></div>`; }).join('')}<p class="dim">${g.hint}</p>${next.length ? `<p class="dim">Opens next: ${next.join(', ')}.</p>` : ''}` : '<b>Everything done</b><p class="dim">Mercury is gone and the engine stands. Start again from the menu and try to be faster.</p>')
      + (ready.length ? `<button class="btn${can ? ' ready' : ''}" data-do="advances">Advances: ${can ? `${can} you can pay for` : `${ready.length} open`}</button>` : ''));
  },
  advances() {
    const s = this.app.sim;
    this.open(`<h1>Advances</h1><p class="dim">Paid once with metal. Each makes all works of its kind better for good. You hold ${this.pt(s.stock)}.</p>
      ${STAGES.map((g, i) => { const L = Object.keys(ADVANCES).filter(k => ADVANCES[k].stage === i); return L.length ? `<h3>Stage ${i + 1}: ${g.name}</h3>${L.map(k => { const a = ADVANCES[k], own = s.adv[k] !== undefined, shut = a.stage > s.stage; return `<div class="adv${shut ? ' shut' : ''}"><div><b>${a.name}</b><span class="dim">${a.desc}</span></div>${own ? '<span class="own">In use</span>' : `<button class="btn" data-do="advance" data-v="${k}" ${shut || s.stock < a.cost ? 'disabled' : ''}>${U.num(a.cost)} Pt</button>`}</div>`; }).join('')}` : ''; }).join('')}
      <p style="margin-top:16px"><button class="btn main" data-do="close">Go on</button></p>`);
  },
  share: (v) => v <= 0 ? '0%' : v < 0.001 ? '<0.1%' : (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%',

  // the selected work, or what holds the whole up when nothing is selected
  side() {
    const app = this.app, s = app.sim, w = s.work(app.selected), el = this.$('side');
    if (!w) {
      const slow = {}; for (const q of s.works) if (['nolift', 'hot', 'full', 'power', 'noring', 'busy', 'glare'].includes(q.state)) { const k = q.state === 'busy' && q.type !== 'ring' && q.type !== 'track' ? '' : q.state; if (k) (slow[k] || (slow[k] = [])).push(q); }
      const text = { nolift: 'without a carrier', hot: 'too hot', full: 'held up by a full ring or track', power: 'short of power', noring: 'waiting for their ring', busy: 'carrying all they can', glare: 'taking in all they can' };
      const L = Object.keys(slow);
      el.classList.toggle('hidden', !L.length);
      this.html(el, L.length ? `<h3>Held up</h3>${L.map(k => `<button class="btn" data-do="find:${k}"><span>${slow[k].length} ${text[k]}</span><span class="dim">Show</span></button>`).join('')}` : '');
      return;
    }
    el.classList.remove('hidden');
    const d = WORKS[w.type], up = s.upgradeCost(w), row = (a, b) => `<div class="row"><span class="dim">${a}</span><span>${b}</span></div>`, bad = ['nolift', 'hot', 'full', 'power', 'noring', 'busy', 'glare'].includes(w.state);
    let r = '';
    if (w.paid < w.cost) r += row('Built', `${this.pt(w.paid)} of ${U.num(w.cost)}`) + `<div class="bar"><i style="width:${w.paid / w.cost * 100}%"></i></div>`;
    if (w.type === 'solar') r += row('Power now', this.power(w.flow));
    else if (w.type === 'receiver') r += row('Takes in', this.power(w.flow)) + row('All receivers', `${this.power(s.now.swarm)} of ${this.power(s.now.take)}`) + row('Mirrors could give', this.power(s.now.light));
    else if (w.type === 'forge') r += row('Works through a day', `${U.num(w.flow)} of ${U.num(s.cap(w))} Pt`) + row('Metal won overall', U.pct(s.now.won));
    else if (d.group === 'yard') r += row('Mirrors a day', `${U.num(w.flow)} of ${U.num(s.cap(w))} Pt`);
    else if (d.group) r += row('Digs a day', `${U.num(w.flow)} of ${U.num(s.cap(w))} Pt`) + row('Metal a day', this.pt(w.metal || 0));
    else if (d.cap) r += row('Carries a day', `${U.num(w.flow)} of ${U.num(s.cap(w))} Pt`);
    if (w.T !== undefined) r += row('Heat', `<span class="${w.T > 1 ? 'warn' : ''}">${U.pct(w.T)}${w.T > 1 ? ' of the limit' : ''}</span>`);
    if (w.type === 'mine' && w.left !== undefined) r += row('Depth', `${Math.round(w.depth * MERC.RADIUS_KM)} km`) + row('Full speed down to', `${Math.round((1 - MERC.FLOORS[w.level - 1]) * MERC.RADIUS_KM)} km`);
    this.html(el, `<h2>${d.name}${w.level > 1 ? ` ${w.level}` : ''}</h2><p class="${bad ? 'warn' : 'dim'}">${s.why(w)}</p>${r}
      ${up ? w.level >= s.topLevel() ? `<p class="dim">Size ${w.level + 1} opens with stage ${MAX_LEVEL.findIndex(l => l > w.level) + 1}.</p>` : `<button class="btn" data-do="upgrade" ${w.paid < w.cost ? 'disabled' : ''}><span>Size ${w.level + 1}: 3 times as ${w.type === 'mine' ? 'fast' : 'strong'}</span><span class="dim">${U.num(up)} Pt</span></button>` : ''}
      <button class="btn danger" data-do="remove"><span>Take down</span><span class="dim">Delete, +${U.num(w.paid)} Pt</span></button>`);
  },

  tip(h, x, y, above) {
    const t = this.$('tip');
    t.classList.toggle('hidden', !h); if (!h) return;
    this.html(t, h);
    const w = t.offsetWidth, q = t.offsetHeight;
    t.style.left = U.clamp(above ? x - w / 2 : x + 18, 6, innerWidth - w - 6) + 'px'; t.style.top = U.clamp(above ? y - q : y + 16, 6, innerHeight - q - 6) + 'px';
  },
  say(text, kind) {
    const L = this.$('log'), e = document.createElement('div'); e.textContent = text; if (kind) e.className = kind;
    L.append(e); while (L.children.length > 3) L.firstChild.remove();
    setTimeout(() => { e.style.opacity = 0; setTimeout(() => e.remove(), 700); }, 5000);
  },

  open(h) { this.$('sheet').innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; this.$('sheet').classList.remove('hidden'); const b = this.$('sheet').querySelector('button'); if (b) b.focus(); this.app.held = true; },
  close() { this.$('sheet').classList.add('hidden'); this.app.held = false; this.$('view').focus({ preventScroll: true }); },
  intro() {
    this.open(`<h1>Take Mercury apart</h1><p>Build works that stay and grow: mines, rings, mirrors and forges. In seven stages they take a whole planet apart and make a star engine of it.</p>
      <ul><li><b>Build:</b> choose a work below, then drag on the planet. Drag further for a larger one.</li>
      <li><b>Look:</b> drag to turn Mercury, right-drag to tilt, wheel to zoom.</li>
      <li><b>Metal</b> pays for everything. <b>Power</b> limits how fast you can dig and lift. <b>Heat</b> slows works that sit too close together.</li>
      <li><b>Stages:</b> meet the aims at the top left. Each stage opens new works, larger sizes and advances.</li></ul>
      <button class="btn main" data-do="close">Start</button>`);
  },
  menu() {
    this.open(`<h1>Mercury test</h1><p class="dim">The game saves itself in this browser every 20 seconds.</p>
      <h3>Picture</h3><p><span class="segs">${Object.keys(QUALITY).map(k => `<button class="seg ${MercGfx.now.q === k && !Object.keys(MercGfx.now.set).length ? 'on' : ''}" data-do="quality" data-v="${k}">${QUALITY[k]}</button>`).join('')}</span> <button class="btn" data-do="gfx">All graphics settings</button></p>
      <h3>Keys</h3><p class="dim">1 to 0 choose a work. A opens the advances. Escape lets go. Delete takes down the selected work, with all of its metal back. Space pauses. Tab shows the Sun. M and H show metal and heat.</p>
      <p style="margin-top:18px"><button class="btn main" data-do="close">Go on</button><button class="btn danger" data-do="restart">Start again</button><a class="btn" href="index.html">The full game</a></p>`);
  },
  result(kind) {
    const s = this.app.sim;
    this.open(`<h1>${kind === 'engine' ? 'The star engine is finished' : 'Mercury is gone'}</h1>
      <p>${kind === 'engine' ? 'Its 120,000 Pt of metal came out of a planet. The rest of Mercury is still there to take.' : 'Where a planet was, there is a ring of dust and the works you hung above it.'}</p>
      <table><tr><td>Day</td><td>${Math.round(s.time)}</td></tr><tr><td>Engine finished</td><td>${s.done ? 'day ' + Math.round(s.done) : this.share(s.engine / MERC.ENGINE)}</td></tr><tr><td>Mirrors</td><td>${this.pt(s.mirrors)}, ${this.share(s.mirrors / MERC.SWARM_FULL)} of the Sun</td></tr><tr><td>Mercury left</td><td>${(s.mass * 100).toFixed(1)}%</td></tr><tr><td>Metal won</td><td>${this.pt(s.made)}</td></tr></table>
      <button class="btn main" data-do="${kind === 'engine' ? 'sun' : 'close'}">${kind === 'engine' ? 'See it' : 'Go on'}</button>`);
  },
};
