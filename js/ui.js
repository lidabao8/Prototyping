'use strict';

const $ = (sel) => document.querySelector(sel);

// A panel redraws its markup only when its structure changes. Numbers go
// through live() and are patched in place, so buttons never vanish mid-click.
class Panel {
  constructor(el) { this.el = typeof el === 'string' ? $(el) : el; this.html = null; this.vals = {}; }
  live(key, text) { this.vals[key] = String(text); return `<span data-l="${key}"></span>`; }
  bar(key, frac, color) { this.vals[key] = U.clamp(frac, 0, 1); return `<i class="bar"><i data-w="${key}" style="background:${color}"></i></i>`; }
  draw(fn) {
    this.vals = {};
    const html = fn(this);
    if (html !== this.html) { this.el.innerHTML = html; this.html = html; this.nodes = null; }
    if (!this.nodes) { this.nodes = [...this.el.querySelectorAll('[data-l]')]; this.bars = [...this.el.querySelectorAll('[data-w]')]; }
    for (const n of this.nodes) { const v = this.vals[n.dataset.l]; if (v !== undefined && n.textContent !== v) n.textContent = v; }
    for (const n of this.bars) { const v = (this.vals[n.dataset.w] * 100).toFixed(1) + '%'; if (n.style.width !== v) n.style.width = v; }
  }
}

const CATS = [['extract', 'Extract'], ['process', 'Process'], ['make', 'Make'], ['power', 'Power'], ['transport', 'Transport'], ['support', 'Support']];

class UI {
  constructor(app) {
    this.app = app;
    this.top = new Panel('#top'); this.goods = new Panel('#goods'); this.side = new Panel('#side'); this.build = new Panel('#build');
    this.modal = $('#modal'); this.box = $('#modal-box'); this.tip = $('#tip'); this.toasts = $('#toasts');
    this.cat = 'extract'; this.timer = 0; this.screen = null; this.picker = null; this.attention = 0;
    for (const id of ['#top', '#goods', '#side', '#build', '#modal-box']) {
      $(id).addEventListener('click', (e) => this.click(e));
      $(id).addEventListener('input', (e) => this.input(e));
      $(id).addEventListener('contextmenu', (e) => e.preventDefault());
    }
    this.modal.addEventListener('mousedown', (e) => { if (e.target === this.modal && this.screen && this.screen !== 'title') this.close(); });
  }

  get sim() { return this.app.sim; }
  get map() { return this.app.view.map; }

  frame(dt) {
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 0.2;
    this.refresh();
  }

  refresh() {
    if (!this.sim) return;
    this.top.draw((p) => this.topHtml(p));
    this.goods.draw((p) => this.goodsHtml(p));
    this.side.draw((p) => this.sideHtml(p));
    this.build.draw((p) => this.buildHtml(p));
    if (this.screen === 'tech') this.techLive();
    if (this.screen === 'stats') this.statsLive();
  }

  // ---------------- small pieces ----------------
  item(k, size) { return `<span class="it" title="${ITEMS[k].name}">${Art.img('item', k, size || 16)}</span>`; }
  cost(c, stock) {
    return Object.keys(c).map(k => `<span class="cost ${stock && stock[k] < c[k] ? 'short' : ''}">${this.item(k, 14)}${U.num(c[k])}</span>`).join('');
  }
  btn(act, label, cls, title) { return `<button class="btn ${cls || ''}" data-act="${act}" ${title ? `title="${U.esc(title)}"` : ''}>${label}</button>`; }

  toast(text, kind) {
    const d = document.createElement('div');
    d.className = 'toast ' + (kind || '');
    d.textContent = text;
    this.toasts.appendChild(d);
    while (this.toasts.children.length > 4) this.toasts.removeChild(this.toasts.firstChild);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 400); }, kind === 'big' ? 5200 : 2600);
  }

  // ---------------- top bar ----------------
  topHtml(p) {
    const s = this.sim, a = this.app;
    const sp = (v, t) => `<button class="seg ${!a.paused && a.speed === v ? 'on' : ''}" data-act="speed:${v}" title="${t}">${v}×</button>`;
    const ov = (k, t, key) => `<button class="seg ${a.view.overlay === k ? 'on' : ''}" data-act="overlay:${k}" title="${t} (${key})">${t}</button>`;
    return `<button class="btn" data-act="menu">Menu</button>
      ${this.placeHtml(p)}
      <span class="grow"></span>
      ${this.counterHtml(p)}
      <span class="grow"></span>
      <span class="segs">${ov('power', 'Power', 'P')}${ov('range', 'Range', 'O')}${this.extraOverlays(ov)}</span>
      <button class="btn" data-act="stats" title="Production graphs (G)">Graphs</button>
      <button class="btn" data-act="tech" title="Technology (T)">Technology</button>
      <span class="date">${p.live('year', this.dateText())}</span>
      <span class="segs"><button class="seg ${a.paused ? 'on' : ''}" data-act="pause" title="Pause (Space)">${a.paused ? 'Paused' : 'Pause'}</button>${sp(1, 'Normal speed')}${sp(2, 'Double speed')}${sp(4, 'Four times speed')}</span>`;
  }
  dateText() { const y = this.sim.year(), m = Math.floor((y % 1) * 12); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m] + ' ' + Math.floor(y); }
  placeHtml() { return `<span class="place">${this.map.def.name}</span>`; }
  counterHtml() { return ''; }
  extraOverlays() { return ''; }

  // ---------------- goods in the hub ----------------
  goodsHtml(p) {
    const s = this.sim, m = this.map, cap = s.hubCap(m);
    const rows = ITEM_KEYS.filter(k => m.stock[k] >= 0.5 || s.total[k] > 0 || START_STOCK[k]).map(k => {
      const v = m.stock[k], r = s.rates[k][0] - s.rates[k][1], miss = m.missing && m.missing[k];
      return `<div class="good ${v >= cap ? 'full' : ''} ${miss ? 'miss' : ''}" title="${ITEMS[k].name}: ${ITEMS[k].desc}">${this.item(k, 16)}<span class="gn">${ITEMS[k].name}</span><b>${p.live('n' + k, U.num(Math.floor(v)))}</b><em class="${r < -0.005 ? 'down' : ''}">${p.live('r' + k, Math.abs(r) < 0.005 ? '' : (r > 0 ? '+' : '−') + U.num(Math.abs(r) * 60))}</em></div>`;
    }).join('');
    const q = m.queue.length;
    const miss = q ? Object.keys(m.missing || {}).filter(k => m.missing[k] >= 0.5) : [];
    return `<h3>In the hub <small>net per minute</small></h3>${rows}
      ${q ? `<div class="queue"><b>${p.live('q', q)}</b> waiting to be built${miss.length ? `<div>Short of ${miss.slice(0, 3).map(k => `${this.item(k, 14)}${p.live('m' + k, U.num(Math.ceil(m.missing[k])))}`).join(' ')}</div>` : ''}</div>` : ''}`;
  }

  // ---------------- right side ----------------
  sideHtml(p) {
    const v = this.app.view, ids = [...v.sel].filter(id => this.map.ents.has(id));
    if (ids.length === 1) return this.entHtml(p, this.map.ents.get(ids[0]));
    if (ids.length > 1) return this.manyHtml(p, ids);
    const seg = v.selSeg && this.map.segs.get(v.selSeg);
    if (seg) return this.lineHtml(p, seg);
    const link = v.selLink && this.sim.links.get(v.selLink);
    if (link) return `<h2>${LINKS[link.type].name} line</h2>${this.linkHtml(p, link, null)}`;
    return this.idleHtml(p);
  }

  idleHtml(p) {
    const s = this.sim;
    let h = '<h3>Research</h3>';
    if (s.research) {
      const t = TECHS[s.research.key], tot = Object.values(t.cost).reduce((a, b) => a + b, 0), got = Object.values(s.research.paid).reduce((a, b) => a + b, 0);
      const labs = this.map.list.concat(...s.mapList.filter(m => m !== this.map).map(m => m.list)).filter(e => e.d.lab).length;
      h += `<button class="wide" data-act="tech"><b>${t.name}</b>${p.bar('rb', got / tot, 'var(--ice)')}<span class="dim">${Object.keys(t.cost).map(k => `${this.item(k, 14)}${p.live('rc' + k, U.num(s.research.paid[k] || 0))}/${U.num(t.cost[k])}`).join(' ')}</span></button>`;
      if (!labs) h += '<p class="warn">Build a lab to work on this.</p>';
    } else h += `<button class="wide" data-act="tech"><b>Nothing chosen</b><span class="dim">Pick a technology for your labs</span></button>`;
    const open = MILESTONES.filter(m => !s.done[m.id]).slice(0, 3);
    if (open.length) h += `<h3>Ideas</h3>${open.map(m => `<div class="idea"><b>${m.name}</b><span>${m.hint || ''}</span></div>`).join('')}`;
    const bad = this.troubles();
    if (bad.length) h += `<h3>Needs attention</h3>${bad.slice(0, 6).map(b => `<button class="wide row" data-act="cycle:${b.key}"><i class="dot" style="background:${b.color}"></i><span>${b.text}</span><b>${p.live('t' + b.key, b.ids.length)}</b></button>`).join('')}`;
    return h;
  }

  troubles() {
    const g = {};
    for (const e of this.map.list || []) {
      const t = this.app.view.trouble(e);
      if (!t) continue;
      const key = t + '_' + e.type + '_' + (e.why || '');
      if (!g[key]) g[key] = { key, ids: [], color: ST_COLOR[t], text: `${e.d.name}: ${this.status(e).short}` };
      g[key].ids.push(e.id);
    }
    this.troubleIds = g;
    return Object.values(g).sort((a, b) => b.ids.length - a.ids.length);
  }

  // ---------------- why is it slow ----------------
  status(e) {
    const nm = ITEMS[e.why] ? ITEMS[e.why].name.toLowerCase() : '';
    if (!e.built) {
      const c = this.sim.costOf(e.type, e.tier), miss = Object.keys(c).filter(k => (e.paid[k] || 0) < c[k] - 0.5 && this.map.stock[k] < 1);
      return { short: 'waiting', text: miss.length ? `Waiting for ${miss.map(k => ITEMS[k].name.toLowerCase()).join(' and ')}` : 'About to be built', color: ST_COLOR.wait };
    }
    if (e.st === 'off') return { short: 'switched off', text: 'Switched off', color: ST_COLOR.off };
    if (e.st === 'nopower' && e.why === 'net') return { short: 'no power', text: 'Not in reach of a pylon', color: ST_COLOR.nopower };
    if (e.st === 'nopower') return { short: 'no power', text: 'The network has no power', color: ST_COLOR.nopower };
    if (e.st === 'norecipe') return { short: 'nothing to do', text: 'Nothing to work on here', color: ST_COLOR.norecipe };
    if (e.st === 'idle') return { short: 'idle', text: 'No technology chosen', color: ST_COLOR.idle };
    if (e.st === 'worn') return { short: 'worn out', text: `Worn: short of ${nm || 'replacement goods'}`, color: ST_COLOR.worn };
    if (e.st === 'noinput' && (e.util < 0.9 || !e.active)) {
      const up = this.trace(e, e.why, true);
      const src = up ? ` from the ${up.d.name.toLowerCase()}` : e.d.lab ? ' in the hub' : '';
      return { short: `short of ${nm}`, text: up || e.d.lab ? `Short of ${nm}${src}` : `Nothing brings ${nm} here`, color: ST_COLOR.noinput, cause: up };
    }
    if (e.st === 'blocked') {
      const dn = this.trace(e, e.why, false);
      return { short: `full of ${nm}`, text: e.outs.length ? `Making more ${nm} than is taken` : `Nothing takes its ${nm}. Draw a belt out of it`, color: ST_COLOR.blocked, cause: dn };
    }
    if (e.net && e.net.sat < 0.98 && e.d.power > 0) return { short: 'low power', text: `Low power, running at ${U.pct(e.speed)}`, color: ST_COLOR.nopower };
    if (e.cooling < 0.98) return { short: 'too hot', text: `Area too hot, running at ${U.pct(e.speed)}`, color: ST_COLOR.nopower };
    return { short: 'running', text: e.d.power < 0 ? `Supplying ${U.si(e.out * e.mult * 1000, 'W')}` : e.r || e.d.extract ? `Running, busy ${U.pct(Math.min(1, e.util))} of the time` : 'Working', color: ST_COLOR.run };
  }

  // follow lines to the building responsible for a shortage or a jam
  trace(e, k, up) {
    const seen = new Set(), q = [...(up ? e.ins : e.outs)];
    while (q.length) {
      const s = q.shift();
      if (!s || seen.has(s)) continue;
      seen.add(s);
      const end = up ? s.from : s.to;
      if (!end) continue;
      if (end.m) {
        const o = this.map.ents.get(end.m);
        if (o && ITEMS[k] && ((up ? this.sim.outMask(o) : this.sim.inMask(o)) & bit(k))) return o;
      } else { const j = this.map.juncs.get(end.j); if (j) q.push(...(up ? j.inSegs || [] : j.outSegs || [])); }
    }
    return null;
  }

  // ---------------- one building ----------------
  entHtml(p, e) {
    const s = this.sim, d = e.d, st = this.status(e);
    let h = `<div class="head">${Art.img('machine', e.type, 40)}<div><h2>${d.name}${e.tier > 1 ? ' ' + TIERS[e.tier].name : ''}</h2><p>${d.desc}</p></div></div>
      <div class="status"><i class="dot" style="background:${st.color}"></i>${p.live('st', st.text)}${st.cause ? `<button class="link" data-act="goto:${st.cause.id}">Go there</button>` : ''}</div>`;
    if (d.extract) {
      const r = d.rate * e.factor * e.rate * s.param('mining');
      h += `<div class="rates">${this.item(e.dig, 18)}<b>${p.live('dg', U.perMin(r))}</b><span class="dim">ground richness ${U.pct(e.factor)}</span></div>`;
    }
    const rec = s.recipesFor(e.type);
    if (rec.length) {
      h += '<h3>Recipe</h3>' + rec.map(k => this.recipeHtml(k, e.recipe === k, e.rate)).join('');
    }
    if (d.lab) h += `<p class="dim">Uses ${U.num(d.lab * e.rate * s.param('labs') * 60)} goods a minute, from belts first and then from the hub.</p>`;
    if (d.fuel) h += `<p class="dim">Burns up to ${Object.keys(d.fuel).map(k => `${U.perMin(d.fuel[k] * e.rate)} of ${ITEMS[k].name.toLowerCase()}`).join(', ')}. In store: ${Object.keys(d.fuel).map(k => p.live('fu' + k, U.num(Math.floor(e.inb[k] || 0)))).join(', ')}.</p>`;
    h += this.powerHtml(p, e);
    h += this.extraEnt(p, e);
    if (e.slots) h += this.slotsHtml(p, e);
    if (Transport.isNode(e)) h += this.nodeLinksHtml(p, e);
    if (e.type !== 'hub' && d.power > 0 && !e.slots && s.known('overclock')) h += this.clockHtml(p, e);
    const max = s.tierMax;
    if (!d.noTier && e.tier < max && !e.upTo && e.type !== 'pylon' && e.type !== 'pylon2') {
      const c = {}, a = s.costOf(e.type, e.tier), b = s.costOf(e.type, e.tier + 1);
      for (const k of Object.keys(b)) if (b[k] > (a[k] || 0)) c[k] = b[k] - (a[k] || 0);
      h += `<button class="wide" data-act="upgrade:${e.tier + 1}"><b>Upgrade to ${TIERS[e.tier + 1].name}</b><span class="dim">Ten times the output</span><span>${this.cost(c, this.map.stock)}</span></button>`;
    } else if (e.upTo) h += `<button class="wide" data-act="cancelup"><b>Upgrading to ${TIERS[e.upTo].name}</b><span class="dim">Click to cancel</span></button>`;
    if (e !== this.map.hub) h += `<div class="acts">${d.power ? this.btn('onoff', e.on ? 'Switch off' : 'Switch on') : ''}${this.btn('clone', 'Build another', '', 'Pick up the same building (Q)')}${this.btn('remove', 'Demolish', 'danger', 'Full refund (X)')}</div>`;
    return h;
  }
  extraEnt() { return ''; }

  recipeHtml(k, on, rate) {
    const r = RECIPES[k], q = (o) => Object.keys(o).map(i => `${this.item(i, 16)}${U.num(o[i] / r.t * rate * 60)}`).join(' ');
    return `<button class="recipe ${on ? 'on' : ''}" data-act="recipe:${k}" title="${U.esc(r.desc || r.name)}"><b>${r.name}</b><span>${Object.keys(r.in).length ? q(r.in) : 'nothing'} <i class="to"></i> ${q(r.out)}</span></button>`;
  }

  powerHtml(p, e) {
    const d = e.d, n = e.net || (e.d.reach ? e.poleNet : null);
    if (!n) return '';
    const use = d.power > 0 ? `Uses ${p.live('dr', U.si(e.draw * e.mult * 1000, 'W'))}. ` : '';
    return `<div class="power"><span>${use}Network ${p.live('pd', U.si(n.demand * 1000, 'W'))} of ${p.live('ps', U.si(n.supply * 1000, 'W'))}</span>${p.bar('pb', n.supply ? n.demand / n.supply : 1, n.sat < 0.98 ? 'var(--bad)' : 'var(--volt)')}</div>`;
  }

  clockHtml(p, e) {
    return `<div class="clock"><label>Speed <b>${p.live('ck', U.pct(e.clock))}</b></label><input type="range" data-in="clock" min="25" max="250" step="5" value="${Math.round(e.clock * 100)}"><span class="dim">${p.live('cd', `Full draw ${U.si(e.fullDraw * 1000, 'W')}`)}</span></div>`;
  }

  // ---------------- stations ----------------
  slotsHtml(p, e) {
    const s = this.sim, cap = Transport.slotCap(e), n = s.slotCount(e);
    let h = `<h3>Goods <small>${U.num(cap)} each</small></h3>`;
    e.slots.forEach((q, i) => {
      h += `<div class="slot"><div class="good">${Art.img('item', q.item, 18)}<span class="gn">${ITEMS[q.item].name}</span><b>${p.live('s' + i, U.num(Math.floor(q.n)))}</b><button class="x" data-act="unslot:${i}" title="Remove">×</button></div>${p.bar('sb' + i, q.n / cap, ITEMS[q.item].color)}
        <span class="segs">${Object.keys(MODES).map(m => `<button class="seg ${q.mode === m ? 'on' : ''}" data-act="mode:${i}:${m}" title="${{ supply: 'Send to stations that want it', request: 'Fetch it from other stations', store: 'Hold it: take any surplus, give when asked' }[m]}">${MODES[m]}</button>`).join('')}</span></div>`;
    });
    if (e.slots.length < n) {
      if (this.picker === e.id) h += `<div class="picks">${ITEM_KEYS.filter(k => !e.slots.some(q => q.item === k)).map(k => `<button data-act="slot:${k}" title="${ITEMS[k].name}">${Art.img('item', k, 20)}</button>`).join('')}</div>`;
      else h += this.btn('pickslot', `Add a good (${n - e.slots.length} free)`, 'full');
    }
    const tr = Object.keys(e.transit).filter(k => e.transit[k] >= 1);
    if (tr.length) h += `<p class="dim">Passing through: ${tr.map(k => this.item(k, 14)).join('')}</p>`;
    return h;
  }

  nodeLinksHtml(p, e) {
    const s = this.sim, L = [...s.links.values()].filter(l => l.a === e.id || l.b === e.id);
    const near = (e.near || []).length;
    let h = `<h3>Connections</h3><p class="dim">${near ? `Drones reach ${near} other ${near === 1 ? 'station' : 'stations'}.` : 'No other station within drone range.'}</p>`;
    for (const l of L) h += this.linkHtml(p, l, e);
    const can = Object.keys(LINKS).filter(k => k !== 'drone' && s.known(LINKS[k].tech) && this.linkFits(k, e));
    if (can.length) h += `<div class="acts">${can.map(k => this.btn('link:' + k, `New ${LINKS[k].name.toLowerCase()} line`, '', LINKS[k].desc)).join('')}</div>`;
    return h;
  }
  linkFits() { return true; }

  linkHtml(p, l, e) {
    const s = this.sim, L = LINKS[l.type], o = e ? s.ent(l.a === e.id ? l.b : l.a) : null, k = 'L' + l.id;
    const st = !l.built ? 'Being built' : l.why || 'Running';
    const away = (x) => x ? (x.map !== this.map ? x.map.def.name : x.d.name.toLowerCase()) : '';
    return `<div class="lk"><div><b>${L.name}${o ? ` to ${o.map !== this.map ? o.map.def.name : 'a ' + away(o)}` : ''}</b><span class="dim">${p.live(k + 's', st)}, ${p.live(k + 'f', U.num(l.rate ? l.rate * 60 : 0))} a minute</span></div>
      <div class="acts">${L.vehicle ? `${this.btn(`veh:${l.id}:-1`, '−')}<span class="cnt">${l.n}</span>${this.btn(`veh:${l.id}:1`, '+', '', `One more ${L.name.toLowerCase()}: ${U.list(L.vehicle)}`)}` : ''}
      <button class="btn ${l.prio > 0 ? 'on' : ''}" data-act="lprio:${l.id}" title="Preferred links are used first">Preferred</button>${o ? this.btn('goto:' + o.id, 'Go') : ''}${this.btn('unlink:' + l.id, 'Remove', 'danger')}</div></div>`;
  }

  // ---------------- lines and groups ----------------
  lineHtml(p, s) {
    const m = this.map, sim = this.sim, spec = s.spec(), max = beltRate(s.kind, s.tier);
    const list = (mask) => ITEM_KEYS.filter(k => mask & bit(k));
    const wants = list(s.wants), on = {};
    for (const [, t, c] of s.items()) on[ITEM_KEYS[t]] = (on[ITEM_KEYS[t]] || 0) + c;
    let h = `<h2>${spec.name}</h2><div class="rates"><b>${p.live('lf', U.perMin(s.flow))}</b><span class="dim">of ${U.perMin(max)}</span></div>${p.bar('lb', s.flow / max, 'var(--ice)')}`;
    if (!s.built) h += '<p class="dim">Waiting to be built.</p>';
    h += `<p class="dim">Carrying ${Object.keys(on).length ? '' : 'nothing yet'}</p><div class="rates">${Object.keys(on).map(k => `${this.item(k, 16)}${p.live('o' + k, U.num(on[k]))}`).join(' ')}</div>`;
    h += `<p class="dim">${s.to ? (wants.length > 8 ? 'Takes anything downstream.' : wants.length ? 'Wanted downstream: ' + wants.map(k => ITEMS[k].name.toLowerCase()).join(', ') + '.' : 'Nothing downstream uses this.') : 'This line leads nowhere yet. Drag from its end to carry on.'}</p>`;
    const jo = s.from && s.from.j ? m.juncs.get(s.from.j) : null, ji = s.to && s.to.j ? m.juncs.get(s.to.j) : null;
    if (jo && jo.outs.length > 1) h += `<button class="wide ${jo.prioOut === s.id ? 'on' : ''}" data-act="prio:out"><b>Fill this side first</b><span class="dim">${jo.prioOut === s.id ? 'On. The other side gets what is left' : 'Off. Goods split evenly'}</span></button>`;
    if (ji && ji.ins.length > 1) h += `<button class="wide ${ji.prioIn === s.id ? 'on' : ''}" data-act="prio:in"><b>Let this side in first</b><span class="dim">${ji.prioIn === s.id ? 'On. The other side waits' : 'Off. Sides take turns'}</span></button>`;
    for (let t = 1; t <= sim.beltMax; t++) if (t !== s.tier) h += `<button class="wide" data-act="ltier:${t}"><b>${BELTS[s.kind][t].name}</b><span class="dim">${U.perMin(beltRate(s.kind, t))}</span></button>`;
    h += `<div class="acts">${this.btn('lclear', 'Empty into the hub')}${this.btn('lremove', 'Demolish', 'danger')}</div>`;
    return h;
  }

  manyHtml(p, ids) {
    const g = {};
    for (const id of ids) { const e = this.map.ents.get(id); g[e.type] = (g[e.type] || 0) + 1; }
    return `<h2>${ids.length} buildings</h2>${Object.keys(g).map(k => `<div class="good">${Art.img('machine', k, 20)}<span class="gn">${MACHINES[k].name}</span><b>${g[k]}</b></div>`).join('')}
      <div class="acts">${this.btn('copy', 'Copy', '', 'Ctrl+C')}${this.sim.tierMax > 1 ? this.btn('upall', 'Upgrade all') : ''}${this.btn('remove', 'Demolish', 'danger', 'Full refund')}</div>${this.extraMany(p, ids)}`;
  }
  extraMany() { return ''; }

  // ---------------- build bar ----------------
  cats() { return CATS; }
  shown(k) { const d = MACHINES[k]; return d.cat !== 'none' && (!d.on || d.on.includes(this.map.def.kind || 'surface') || d.on.includes(this.map.id)); }

  buildHtml(p) {
    const t = this.app.view.tool, s = this.sim;
    const all = Object.keys(MACHINES).filter(k => this.shown(k));
    const cats = this.cats().filter(c => all.some(k => MACHINES[k].cat === c[0] && s.unlockedMachine(k)));
    if (!cats.some(c => c[0] === this.cat)) this.cat = cats[0][0];
    const list = all.filter(k => MACHINES[k].cat === this.cat);
    const tool = (id, name, key, title) => `<button class="tool ${t && t.kind === id ? 'on' : ''}" data-act="tool:${id}" title="${title}"><b>${name}</b><kbd>${key}</kbd></button>`;
    return `<div class="tabs">${cats.map(([k, n], i) => `<button class="tab ${this.cat === k ? 'on' : ''}" data-act="cat:${k}" style="--c:${CAT_COLOR[k]}">${n}<kbd>${i + 1}</kbd></button>`).join('')}</div>
      <div class="bar-row"><div class="mach">${list.map(k => {
    const known = s.unlockedMachine(k), d = MACHINES[k];
    return `<button class="m ${t && t.type === k ? 'on' : ''} ${known ? '' : 'locked'}" data-act="${known ? 'pick:' + k : 'find:' + d.tech}" title="${U.esc(d.name + '. ' + d.desc + (known ? '' : ' Needs ' + TECHS[d.tech].name + '.'))}">${Art.img('machine', k, 38)}<span>${d.name}</span><small>${known ? this.cost(s.costOf(k, 1)) : 'Research first'}</small></button>`;
  }).join('')}</div>
      <div class="tools">${tool('line', 'Belt', 'B', 'Drag from one building to another. Pipes are used for liquids and gases')}${tool('demolish', 'Demolish', 'X', 'Click or drag. Everything is refunded')}${tool('copy', 'Copy', 'C', 'Drag a box, then paste it anywhere')}${tool('upgrade', 'Upgrade', 'U', 'Raise buildings and belts to the best version you know')}${this.extraTools(tool)}
      <button class="tool" data-act="undo" title="Undo (Ctrl+Z)"><b>Undo</b><kbd>Z</kbd></button></div></div>`;
  }
  extraTools() { return ''; }

  // ---------------- tooltip at the cursor ----------------
  setTip(html, x, y) {
    if (!html) { if (this.tipOn) { this.tip.style.display = 'none'; this.tipOn = false; } return; }
    if (this.tipHtml !== html) { this.tip.innerHTML = html; this.tipHtml = html; }
    this.tip.style.display = 'block'; this.tipOn = true;
    const w = this.tip.offsetWidth || 200, h = this.tip.offsetHeight || 60, W = window.innerWidth, H = window.innerHeight;
    this.tip.style.left = Math.min(x + 18, W - w - 8) + 'px';
    this.tip.style.top = (y + 20 + h > H - 8 ? y - h - 12 : y + 20) + 'px';
  }

  // what a building would do here, and what it could feed
  buildTip(type, x, y, rot, why) {
    const s = this.sim, d = MACHINES[type], m = this.map, [w, h] = m.size(type, rot);
    let t = `<b>${d.name}</b>`;
    if (why) return t + `<div class="bad">${why}</div>`;
    if (d.extract) {
      const yv = m.yieldAt(type, x, y, rot);
      if (yv.item) { const r = d.rate * yv.factor * s.param('mining'); t += `<div>${this.item(yv.item, 14)}${U.perMin(r)}</div>${this.feeds(yv.item, r)}`; }
    } else if (d.def && RECIPES[d.def]) {
      const r = RECIPES[d.def], k = Object.keys(r.out)[0];
      t += `<div>${Object.keys(r.in).map(i => this.item(i, 14) + U.num(r.in[i] / r.t * 60)).join(' ')} <i class="to"></i> ${this.item(k, 14)}${U.perMin(r.out[k] / r.t)}</div>${this.feeds(k, r.out[k] / r.t)}`;
    } else if (d.sun) t += `<div>${U.si(-d.power * m.def.sun * 1000, 'W')} in this sunlight</div>`;
    else if (d.power < 0) t += `<div>${U.si(-d.power * 1000, 'W')}</div>`;
    if (d.power > 0 && !Network.poweredAt(m, x, y, w, h)) t += '<div class="bad">No pylon in reach</div>';
    const c = s.costOf(type, 1), miss = Object.keys(c).filter(k => m.stock[k] < c[k]);
    if (miss.length && !s.opts.creative) t += `<div class="dim">Will wait for ${miss.map(k => ITEMS[k].name.toLowerCase()).join(', ')}</div>`;
    return t;
  }

  // how many of the next machine an output could keep busy
  feeds(k, rate) {
    const out = [];
    for (const r of Object.keys(RECIPES)) {
      const R = RECIPES[r];
      if (!R.in[k] || !this.sim.unlockedRecipe(r) || !this.sim.unlockedMachine(R.at)) continue;
      const n = rate / (R.in[k] / R.t);
      out.push(`${n < 10 ? n.toFixed(1) : Math.round(n)} for ${Object.keys(R.out).map(o => ITEMS[o].name.toLowerCase()).join(' and ')}`);
    }
    return out.length ? `<div class="dim">Machines it can feed: ${out.slice(0, 4).join(', ')}</div>` : '';
  }

  // ---------------- screens ----------------
  open(name, html) { this.screen = name; this.box.className = name; this.box.innerHTML = html; this.modal.classList.remove('hidden'); this.setTip(null); }
  close() { this.screen = null; this.modal.classList.add('hidden'); this.box.innerHTML = ''; this.app.onClose(); }

  showTech(focus) {
    const s = this.sim, X = 172, Y = 96, xs = Object.values(TECHS).map(t => t.x), ys = Object.values(TECHS).map(t => t.y);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), W = (Math.max(...xs) - x0 + 1) * X + 20, H = (Math.max(...ys) - y0 + 1) * Y + 20;
    const cx = (t) => (t.x - x0) * X + X / 2 + 10, cy = (t) => (t.y - y0) * Y + Y / 2 + 10;
    let lines = '';
    const seen = new Set();
    for (const k of Object.keys(TECHS)) for (const n of TECHS[k].near) {
      const id = k < n ? k + n : n + k;
      if (seen.has(id)) continue;
      seen.add(id);
      const a = TECHS[k], b = TECHS[n], on = s.techs[k] && s.techs[n], open = s.techs[k] || s.techs[n];
      lines += `<line x1="${cx(a)}" y1="${cy(a)}" x2="${cx(b)}" y2="${cy(b)}" stroke="${on ? '#5fe0a0' : open ? '#4a608f' : '#26314a'}" stroke-width="2"/>`;
    }
    const sel = this.techSel = focus || this.techSel || (s.research && s.research.key) || Object.keys(TECHS).find(k => s.available(k)) || 'landing';
    const nodes = Object.keys(TECHS).map(k => {
      const t = TECHS[k], cls = s.techs[k] ? 'known' : s.research && s.research.key === k ? 'now' : s.queue.includes(k) ? 'next' : s.available(k) ? 'ready' : 'far';
      return `<button class="node ${cls} ${sel === k ? 'sel' : ''}" data-act="node:${k}" style="left:${cx(t) - 74}px;top:${cy(t) - 28}px;--c:${BRANCHES[t.branch].color}"><b>${t.name}</b><small>${cls === 'known' ? 'Known' : cls === 'now' ? 'Researching' : cls === 'next' ? 'Up next' : this.cost(t.cost)}</small></button>`;
    }).join('');
    const scroll = this.screen === 'tech' ? [$('#web').scrollLeft, $('#web').scrollTop] : null;
    this.open('tech', `<div id="web"><div style="position:relative;width:${W}px;height:${H}px"><svg width="${W}" height="${H}">${lines}</svg>${nodes}</div></div><aside id="techinfo"></aside>`);
    const web = $('#web');
    if (scroll) { web.scrollLeft = scroll[0]; web.scrollTop = scroll[1]; } else { const t = TECHS[sel]; web.scrollLeft = cx(t) - (web.clientWidth || 700) / 2; web.scrollTop = cy(t) - (web.clientHeight || 500) / 2; }
    this.techPanel = new Panel('#techinfo');
    this.techKnown = Object.keys(s.techs).length + (s.research ? s.research.key : '') + s.queue.length;
    this.techLive();
  }

  techLive() {
    const s = this.sim, key = this.techSel, t = TECHS[key];
    if (this.techKnown !== Object.keys(s.techs).length + (s.research ? s.research.key : '') + s.queue.length) { this.showTech(); return; }
    this.techPanel.draw((p) => {
      const now = s.research && s.research.key === key, paid = now ? s.research.paid : (s.leftovers && s.leftovers[key]) || {};
      const path = s.techs[key] || s.available(key) ? null : s.techPath(key);
      return `<button class="x" data-act="close" title="Close (Esc)">×</button><h2>${t.name}</h2><p class="dim">${BRANCHES[t.branch].name}. ${REAL[t.real]}.</p><p>${t.desc}</p>${t.gives ? `<p class="gives">${t.gives}</p>` : ''}
        ${Object.keys(t.cost).map(k => `<div class="good">${this.item(k, 16)}<span class="gn">${ITEMS[k].name}</span><b>${s.techs[key] ? U.num(t.cost[k]) : p.live('c' + k, U.num(paid[k] || 0)) + ' / ' + U.num(t.cost[k])}</b></div>`).join('')}
        ${s.techs[key] ? '<p class="gives">You know this.</p>' : now ? '<p class="gives">Your labs are working on this.</p>' : `<button class="btn main" data-act="research:${key}">${path ? `Research this and ${path.length - 1} before it` : 'Research this'}</button>`}
        ${path ? `<p class="dim">First: ${path.slice(0, -1).map(k => TECHS[k].name).join(', ')}.</p>` : ''}
        <p class="dim foot">Labs use goods from the hub of the world they stand on, and leave ${RESEARCH_RESERVE} of each for building.</p>`;
    });
  }

  showStats() {
    this.open('stats', `<button class="x" data-act="close" title="Close (Esc)">×</button><h2>Production, all worlds</h2><p class="dim">Per minute over the last half hour. The filled line is made, the thin line is used.</p><div id="graphs"></div>`);
    const s = this.sim, keys = ITEM_KEYS.filter(k => s.total[k] > 0 || s.used[k] > 0);
    $('#graphs').innerHTML = keys.length ? keys.map(k => `<div class="graph"><div>${this.item(k, 18)}<b>${ITEMS[k].name}</b><span data-g="${k}"></span></div><canvas width="560" height="110" data-c="${k}"></canvas></div>`).join('') : '<p>Nothing has been made yet.</p>';
    this.statsLive();
  }

  statsLive() {
    const s = this.sim, H = s.history;
    for (const c of document.querySelectorAll('#graphs canvas')) {
      const k = c.dataset.c, g = c.getContext('2d'), W = c.width, h = c.height, col = ITEMS[k].color;
      g.clearRect(0, 0, W, h);
      const at = (i, n) => { const r = H[i] && H[i][k]; return r ? r[n] : 0; };
      let max = 0.01;
      for (let i = 0; i < H.length; i++) max = Math.max(max, at(i, 0), at(i, 1));
      const X = (i) => W - (H.length - 1 - i) * W / 359, Y = (v) => h - 4 - v / max * (h - 14);
      g.strokeStyle = 'rgba(160,190,240,0.14)'; g.lineWidth = 1; g.beginPath(); for (const f of [0, 0.5, 1]) { g.moveTo(0, Y(max * f)); g.lineTo(W, Y(max * f)); } g.stroke();
      if (H.length > 1) {
        g.beginPath(); g.moveTo(X(0), h); for (let i = 0; i < H.length; i++) g.lineTo(X(i), Y(at(i, 0))); g.lineTo(X(H.length - 1), h); g.closePath(); g.fillStyle = U.rgba(col, 0.25); g.fill();
        g.beginPath(); for (let i = 0; i < H.length; i++) g.lineTo(X(i), Y(at(i, 0))); g.strokeStyle = col; g.lineWidth = 2.5; g.stroke();
        g.beginPath(); for (let i = 0; i < H.length; i++) g.lineTo(X(i), Y(at(i, 1))); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 1.2; g.stroke();
      }
      const t = document.querySelector(`[data-g="${k}"]`);
      if (t) t.textContent = `made ${U.num(s.rates[k][0] * 60)}, used ${U.num(s.rates[k][1] * 60)}`;
    }
  }

  helpHtml() {
    const K = [['Drag from a building', 'Draw a belt or pipe to another building, a line, or open ground'], ['Drag the ground', 'Move the view. Right or middle drag works too'], ['Wheel', 'Zoom'], ['W A S D', 'Move the view'],
      ['Click', 'Select a building, line or track'], ['Shift + drag', 'Select a group'], ['1 to 6', 'Open a tab of the build bar'], ['Q', 'Pick up the building under the cursor'], ['R', 'Rotate'], ['B', 'Belt tool'], ['X', 'Demolish'], ['C, V', 'Copy a box, paste it'], ['U', 'Upgrade'],
      ['Ctrl+Z, Ctrl+Y', 'Undo, redo'], ['P, O, H', 'Power, range and heat views'], ['T, G', 'Technology, graphs'], ['Space', 'Pause. You can build while paused'], ['Home', 'Back to the hub'], ['Esc', 'Put the tool away']];
    return `<h2>Controls</h2><div class="keys">${K.map(([a, b]) => `<kbd>${a}</kbd><span>${b}</span>`).join('')}</div>
      <h3>Good to know</h3><ul><li>Belts sort themselves. A branch only gets goods that something further down can use.</li><li>Join two lines to merge them, drag off a line to split it. Click a side to give it priority.</li><li>Anything in the hub can be used for building. Demolishing refunds everything.</li><li>A machine that stands still shows a mark. Click it to see why and jump to the cause.</li></ul>`;
  }

  showMenu() {
    this.open('menu', `<button class="x" data-act="close" title="Close (Esc)">×</button><h1>The Long Burn</h1>${this.menuButtons()}${this.helpHtml()}`);
  }
  menuButtons() { return `<div class="acts">${this.btn('newmoon', 'Start again')}${this.btn('mute', SFX.muted ? 'Sound on' : 'Sound off')}</div>`; }

  // ---------------- input ----------------
  input(e) {
    const k = e.target.dataset.in;
    if (k) this.app.input(k, e.target.value, e.target);
  }

  click(ev) {
    const b = ev.target.closest('[data-act]');
    if (!b || b.disabled) return;
    SFX.init();
    const [a, x, y] = b.dataset.act.split(':');
    this.app.action(a, x, y, ev);
    this.timer = 0;
    if (b.blur) b.blur();
  }
}
