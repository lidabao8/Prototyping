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

const CATS = [['extract', 'Extract'], ['process', 'Process'], ['make', 'Make'], ['power', 'Power'], ['transport', 'Transport'], ['support', 'Support'], ['solar', 'Swarm'], ['star', 'Engines']];

class UI {
  constructor(app) {
    this.app = app;
    this.top = new Panel('#top'); this.goods = new Panel('#goods'); this.side = new Panel('#side'); this.build = new Panel('#build');
    this.modal = $('#modal'); this.box = $('#modal-box'); this.tip = $('#tip'); this.toasts = $('#toasts');
    this.cat = 'extract'; this.timer = 0; this.screen = null; this.picker = null; this.attention = 0;
    for (const id of ['#top', '#goods', '#side', '#build', '#modal-box']) {
      $(id).addEventListener('click', (e) => this.click(e));
      $(id).addEventListener('input', (e) => this.input(e));
      $(id).addEventListener('change', (e) => this.changed(e));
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
    this.side.draw((p) => this.sideHtml(p));
    const sp = !!this.app.space;
    $('#build').classList.toggle('hidden', sp); $('#goods').classList.toggle('hidden', sp);
    if (!sp) { this.goods.draw((p) => this.goodsHtml(p)); this.build.draw((p) => this.buildHtml(p)); }
    if (this.screen === 'tech') this.techLive();
    if (this.screen === 'stats') this.statsLive();
  }

  // ---------------- small pieces ----------------
  item(k, size) { return `<span class="it" title="${ITEMS[k].name}">${Art.img('item', k, size || 16)}</span>`; }
  cost(c, stock) {
    return Object.keys(c).map(k => `<span class="cost ${stock && stock[k] < c[k] ? 'short' : ''}">${this.item(k, 14)}${U.num(c[k])}</span>`).join('');
  }
  btn(act, label, cls, title) { return `<button class="btn ${cls || ''}" data-act="${act}" ${title ? `title="${U.esc(title)}"` : ''}>${label}</button>`; }

  // large words over the picture, for the few moments that deserve them
  caption(text, small, secs) {
    const c = $('#caption');
    clearTimeout(this.capT);
    if (!text) { c.className = ''; return; }
    c.innerHTML = `${text}${small ? `<small>${small}</small>` : ''}`; c.className = 'on';
    if (secs) this.capT = setTimeout(() => { c.className = ''; }, secs * 1000);
  }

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
      <span class="segs">${a.space ? '' : ov('power', 'Power', 'P') + ov('range', 'Range', 'O') + ov('traffic', 'Traffic', 'L') + ov('trouble', 'Trouble', 'K') + this.extraOverlays(ov)}</span>
      <button class="btn" data-act="stats" title="Production graphs (G)">Graphs</button>
      <button class="btn" data-act="tech" title="Technology (T)">Technology</button>
      <span class="date">${p.live('year', this.dateText())}</span>
      <span class="segs"><button class="seg ${a.paused ? 'on' : ''}" data-act="pause" title="Pause (Space)">${a.paused ? 'Paused' : 'Pause'}</button>${sp(1, 'Normal speed')}${sp(2, 'Double speed')}${sp(4, 'Four times speed')}</span>`;
  }
  dateText() { const y = this.sim.year(), m = Math.floor((y % 1) * 12); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m] + ' ' + (y < 20000 ? Math.floor(y) : Math.floor(y).toLocaleString('en-US')); }
  // jump straight to any map in use
  placeHtml() {
    const a = this.app, here = a.space ? '' : this.map.id;
    const ids = Object.keys(WORLDS).filter(k => k === here || (this.sim.maps[k] && (this.sim.maps[k].hub || this.sim.missions.some(q => q.map === k))));
    return `<button class="btn ${a.space ? 'on' : ''}" data-act="system" title="Zoom out to the solar system (M)">Solar system</button>
      <select data-in="site" aria-label="Go to a site" title="Go to a site (Tab)">${a.space ? '<option value="" selected>Go to a site</option>' : ''}${ids.map(k => `<option value="${k}" ${k === here ? 'selected' : ''}>${WORLDS[k].name}</option>`).join('')}</select>`;
  }
  // how far the Sun has moved, always in sight
  counterHtml(p) {
    const st = this.sim.star, F = this.app.burn && this.app.burn.plan ? this.app.burn.plan.force : st.push, on = Math.hypot(F[0], F[1]) > 1;
    return `<button class="counter ${on ? 'on' : ''}" data-act="star" title="The Sun, its engines and the deadline">Sun moved <b>${p.live('mv', U.dist_m(st.moved()))}</b>${on ? `<i class="arrow" style="transform:rotate(${Math.round(Math.atan2(F[0], F[1]) * 18 / Math.PI) * 10}deg)"></i>` : ''}</button>`;
  }
  extraOverlays(ov) { return !this.app.space && this.map.def.cool ? ov('heat', 'Heat', 'H') : ''; }

  // ---------------- goods in the hub ----------------
  goodsHtml(p) {
    const s = this.sim, m = this.map, cap = s.hubCap(m);
    if (!m.hub) return `<h3>${m.def.name}</h3><p class="dim">${m.def.desc}</p>${this.worldFacts(m.id)}`;
    const rows = ITEM_KEYS.filter(k => m.stock[k] >= 0.5 || s.total[k] > 0 || START_STOCK[k]).map(k => {
      const v = m.stock[k], r = s.rates[k][0] - s.rates[k][1], miss = m.missing && m.missing[k];
      return `<div class="good ${v >= cap ? 'full' : ''} ${miss ? 'miss' : ''}" title="${ITEMS[k].name}: ${ITEMS[k].desc}">${this.item(k, 16)}<span class="gn">${ITEMS[k].name}</span><b>${p.live('n' + k, U.num(Math.floor(v)))}</b><em class="${r < -0.005 ? 'down' : ''}">${p.live('r' + k, Math.abs(r) < 0.005 ? '' : (r > 0 ? '+' : '−') + U.num(Math.abs(r) * 60))}</em></div>`;
    }).join('');
    const q = m.queue.length;
    const miss = q ? Object.keys(m.missing || {}).filter(k => m.missing[k] >= 0.5) : [];
    return `<h3>${m.def.name} hub <small>net per minute</small></h3>${rows}
      ${q ? `<div class="queue"><b>${p.live('q', q)}</b> waiting to be built${miss.length ? `<div>Short of ${miss.slice(0, 3).map(k => `${this.item(k, 14)}${p.live('m' + k, U.num(Math.ceil(m.missing[k])))}`).join(' ')}</div>` : ''}</div>` : ''}`;
  }

  // ---------------- right side ----------------
  sideHtml(p) {
    if (this.app.space) return this.app.space.sel === 'sun' ? this.starHtml(p) : this.bodyHtml(p, this.app.space.sel);
    const T = this.app.view.tool;
    if (T && T.kind === 'link' && T.type !== 'train') return this.targetsHtml(p, T);
    if (T && T.kind === 'paste') return this.printsHtml(p, T.bp);
    const v = this.app.view, ids = [...v.sel].filter(id => this.map.ents.has(id));
    if (ids.length === 1) return this.entHtml(p, this.map.ents.get(ids[0]));
    if (ids.length > 1) return this.manyHtml(p, ids);
    const seg = v.selSeg && this.map.segs.get(v.selSeg);
    if (seg) return this.lineHtml(p, seg);
    const link = v.selLink && this.sim.links.get(v.selLink);
    if (link) return `<h2>${LINKS[link.type].name} line</h2>${this.linkHtml(p, link, null)}`;
    return this.idleHtml(p);
  }

  // ---------------- worlds ----------------
  worldFacts(id) {
    const w = WORLDS[id], has = Object.keys(Object.assign({}, w.deposits, w.polar)).filter(k => ITEMS[k]);
    const row = (a, b) => `<div class="good"><span class="gn">${a}</span><b>${b}</b></div>`;
    return `${row('Sunlight', U.pct(w.sun))}${w.orbit ? '' : row('Gravity', U.pct(w.gravity)) + row('Air', w.air >= 0.5 ? 'Thick' : w.air ? 'Thin' : 'None')}${w.cool ? row('Heat', w.cool > 20000 ? 'Thin air helps' : 'Only radiators') : ''}${w.fuel > 1 ? row('Propellant to leave', w.fuel) : ''}${has.length ? `<div class="good"><span class="gn">Ground</span>${has.map(k => this.item(k, 16)).join('')}</div>` : ''}${this.extraFacts(id)}`;
  }
  extraFacts() { return ''; }

  bodyHtml(p, b) {
    const s = this.sim, B = BODIES[b], ids = [b, b + '_o'].filter(k => WORLDS[k]);
    let h = `<h2>${B.name}</h2>`;
    if (!ids.length) return h + `<p class="dim">${b === 'sun' ? 'The star all of this is about.' : 'Nothing to build on here.'}</p>${this.extraBody(p, b)}`;
    for (const id of ids) {
      const w = WORLDS[id], m = s.maps[id], q = s.missions.find(k => k.map === id);
      h += `<h3>${w.kind === 'surface' ? 'Surface' : w.kind === 'sun' ? 'Close orbit' : w.name}</h3><p class="dim">${w.desc}</p>${id === b ? this.worldFacts(id) : ''}
        ${m && m.hub ? `<div class="rates"><span class="dim">${p.live('bn' + id, m.ents.size - 1)} buildings${m.queue.length ? `, ${m.queue.length} waiting` : ''}</span></div>` : q ? '<p class="gives">A hub is on its way.</p>' : ''}
        ${this.btn('enter:' + id, m && m.hub ? 'Go there' : w.kind === 'surface' ? 'Look around and land' : 'Build here', 'full')}`;
    }
    return h + this.extraBody(p, b);
  }
  extraBody(p, b) { return b === 'sun' ? '' : ''; }

  // ---------------- the Sun ----------------
  years(y) { return y >= 1e6 ? (y / 1e6).toFixed(2) + ' million years' : Math.round(y).toLocaleString('en-US') + ' years'; }
  compass(F) { const a = (Math.atan2(F[0], F[1]) * 180 / Math.PI + 360) % 360; return ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(a / 45) % 8]; }

  starHtml(p) {
    const a = this.app, s = this.sim, st = s.star, b = a.burn, plan = b && b.plan, F = plan ? plan.force : st.push, f = Math.hypot(F[0], F[1]), acc = f / st.mass;
    const row = (n, v, c) => `<div class="good"><span class="gn">${n}</span><b ${c ? `class="${c}"` : ''}>${v}</b></div>`;
    let h = `<h2>The Sun</h2>${row('Moved', p.live('s1', U.dist_m(st.moved())))}${row('Drifting at', p.live('s2', st.speed() < 1 ? U.sci(st.speed()) + ' m/s' : st.speed() < 1000 ? st.speed().toFixed(1) + ' m/s' : (st.speed() / 1000).toFixed(2) + ' km/s'))}
      ${row('Push', p.live('s3', f > 1 ? U.sci(acc, 2) + ' m/s²' : 'none'))}${f > 1 ? row('Towards', this.compass(F)) : ''}`;
    const sw = plan ? plan.swarm : st.swarm, cov = Math.min(1, sw / STAR.FULL);
    h += `<h3>Swarm</h3>${row('Collectors', p.live('s4', U.num(sw)))}${row('Sunlight caught', p.live('s5', cov <= 0 ? 'none' : cov < 0.001 ? U.sci(cov * 100) + '%' : (cov * 100).toFixed(cov < 0.1 ? 2 : 0) + '%'))}${p.bar('s6', sw > 0 ? (Math.log10(Math.max(1e-6, cov)) + 6) / 6 : 0, 'var(--sun)')}<p class="dim">The bar counts in powers of ten.</p>`;
    if (isFinite(st.deadline)) {
      h += '<h3>The explosion</h3>';
      if (st.nova) h += `${row('Went off', st.nova.gap.toFixed(1) + ' pc away')}${row('Result', st.nova.grade)}`;
      else {
        const fc = a.forecast(), g = fc ? st.gap(fc) : st.gap(), gr = STAR.GRADES.find(q => g < q.to);
        h += `${row('In', p.live('s7', this.years(st.yearsLeft())))}${row('Distance now', p.live('s8', st.gap().toFixed(2) + ' pc'))}${row(f > 1 ? 'If this push lasts' : 'With no push', p.live('s9', `${g.toFixed(1)} pc, ${gr.name.toLowerCase()}`))}`;
      }
    }
    if (b && !plan) h += `<p>Working out what the factories can keep up forever.</p>${p.bar('bp', b.progress(), 'var(--sun)')}${this.btn('burnstop', 'Cancel', 'full')}`;
    else if (plan) h += `<button class="btn burn full" data-act="burnstop">Stop burning</button><p class="dim">${p.live('bs', U.num(STAR.BURN_SPEED * a.speed))} years a second. Nothing can be built meanwhile.</p>${plan.why.map(w => `<p class="warn">${w}</p>`).join('')}`;
    else if (f > 1) h += `<button class="btn burn full" data-act="burnstart">Start burn time</button><p class="dim">Thousands of years a second, with the factories at their steady rate. Stop whenever you like.</p>`;
    else h += '<p class="dim">Burn time opens once something is pushing on the Sun. Land a hub in close orbit and build a mirror or an engine.</p>';
    h += `<div class="acts">${this.btn('stars', 'Look at the stars')}${this.btn('enter:sun', s.maps.sun && s.maps.sun.hub ? 'Go to close orbit' : 'Look at close orbit')}</div>`;
    return h;
  }

  // ---------------- blueprints ----------------
  printsHtml(p, bp) {
    const L = this.app.library();
    return `<h2>${bp.name ? U.esc(bp.name) : 'Copied'}</h2><p class="dim">${bp.ents.length} ${bp.ents.length === 1 ? 'building' : 'buildings'}, ${bp.w} by ${bp.h} tiles.</p><div class="bpc">${this.cost(Blueprint.cost(this.sim, bp), this.map.stock)}</div>
      <label class="name">Save it as <input type="text" id="bpname" maxlength="28" placeholder="Name" value="${U.esc(bp.name || '')}"></label>${this.btn('bpsave', 'Save this blueprint', 'full')}
      ${L.length ? `<h3>Saved blueprints</h3>${L.map((b, i) => `<div class="print"><button class="wide ${b === bp ? 'on' : ''}" data-act="bpuse:${i}">${this.thumb(b)}<span><b>${U.esc(b.name)}</b><span class="dim">${b.ents.length} buildings, ${b.w} by ${b.h}</span></span></button><button class="x" data-act="bpdel:${i}" title="Delete">×</button></div>`).join('')}` : ''}`;
  }
  // a small drawing of a blueprint
  thumb(bp) {
    this.thumbs = this.thumbs || new Map();
    let u = this.thumbs.get(bp);
    if (u) return u;
    const S = 96, c = Art.canvas(S, S), g = c.getContext('2d'), k = S / (Math.max(bp.w, bp.h) + 0.6);
    g.scale(k, k); g.translate((S / k - bp.w) / 2, (S / k - bp.h) / 2);
    g.strokeStyle = LINE_EDGE[1]; g.lineWidth = 0.4; g.beginPath();
    for (const l of bp.lines) l.path.forEach((q, i) => i ? g.lineTo(q[0] + 0.5, q[1] + 0.5) : g.moveTo(q[0] + 0.5, q[1] + 0.5));
    g.stroke();
    for (const e of bp.ents) { const [w, h] = Blueprint.sizeOf(e); g.save(); g.translate(e.x, e.y); Art.machine(g, e.type, w, h, e.tier || 1, e.rot || 0); g.restore(); }
    u = `<img class="ic" src="${c.toDataURL()}" width="48" height="48" alt="">`;
    this.thumbs.set(bp, u);
    return u;
  }

  targetsHtml(p, T) {
    const s = this.sim, a = s.ent(T.from), L = LINKS[T.type];
    const list = s.nodes.filter(e => e !== a && e.map !== a.map).map(e => [e, s.planLink(T.type, a, e)]).filter(q => !q[1].err);
    return `<h2>${L.name} from ${U.esc(s.nodeName(a))}</h2><p class="dim">${L.desc} Choose where it goes.</p>
      ${list.map(([e, q]) => `<button class="wide" data-act="linkto:${e.id}"><b>${e.map.def.name}: ${U.esc(s.nodeName(e))}</b><span class="dim">${Math.round(q.time)} seconds${q.fuel ? `, ${q.fuel} propellant a trip` : ''}</span><span>${this.cost(s.linkCost(T.type, q.len, 1, q.extra), a.map.stock)}</span></button>`).join('')}
      ${list.length ? '' : `<p class="warn">${this.noTarget(T.type, a)}</p>`}${this.btn('tool:link', 'Cancel')}`;
  }
  noTarget(type, a) {
    if (type === 'elevator') { const n = Object.values(WORLDS).find(w => w.orbit && w.body === a.map.def.body); const r = this.sim.nodes.find(e => e.map.def === n && LINKS.elevator.to.includes(e.type)); return r ? this.sim.planLink(type, a, r).err : `First build a dock or a hub in ${n ? n.name : 'orbit'}.`; }
    if (type === 'driver') return 'First build a catcher in an orbit.';
    if (type === 'rocket') return 'There is no hub or station on another world yet. Open the solar system view and land somewhere.';
    return 'There is nothing suitable to connect to yet.';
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
    if (e.st === 'idle') return { short: 'idle', text: e.d.replicate ? 'Nothing to copy' : 'No technology chosen', color: ST_COLOR.idle };
    if (e.st === 'worn') return { short: 'worn out', text: `Worn: short of ${nm || 'replacement goods'}`, color: ST_COLOR.worn };
    if (e.st === 'noinput' && (e.util < 0.9 || !e.active)) {
      const up = this.trace(e, e.why, true);
      // a full line is the usual reason a big machine goes hungry
      const full = e.ins.find(q => q.carries & bit(e.why) && q.flow > beltRate(q.kind, q.tier) * 0.93);
      if (full) return { short: `short of ${nm}`, text: `Short of ${nm}: the ${full.spec().name.toLowerCase()} into it is full`, color: ST_COLOR.noinput, cause: up };
      const keep = up && up.type === 'hub' ? this.sim.hubReserve(up.map) : 0;
      if (keep && up.map.stock[e.why] >= 1) return { short: `short of ${nm}`, text: `Short of ${nm}: the hub keeps its last ${keep} for building. Bring in more`, color: ST_COLOR.noinput, cause: up };
      const src = up ? ` from the ${up.d.name.toLowerCase()}` : e.d.lab ? ' in the hub' : '';
      return { short: `short of ${nm}`, text: up || e.d.lab ? `Short of ${nm}${src}` : `Nothing brings ${nm} here`, color: ST_COLOR.noinput, cause: up };
    }
    if (e.st === 'blocked') {
      const dn = this.trace(e, e.why, false);
      return { short: `full of ${nm}`, text: e.outs.length ? `Making more ${nm} than is taken` : `Nothing takes its ${nm}. Draw a belt out of it`, color: ST_COLOR.blocked, cause: dn };
    }
    if (e.net && e.net.sat < 0.98 && e.d.power > 0) return { short: 'low power', text: `Low power, running at ${U.pct(e.speed)}`, color: ST_COLOR.nopower };
    if (e.cooling < 0.98) return { short: 'too hot', text: `Area too hot, running at ${U.pct(e.speed)}`, color: ST_COLOR.nopower };
    if (e.d.extract && !e.d.anywhere && e.factor < 0.5) return { short: 'running', text: `Running, but this ground is thin: ${U.pct(e.factor)} of the usual speed. Put it farther onto the deposit`, color: ST_COLOR.run };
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
    let h = `<div class="head">${Art.img('machine', e.type, 40)}<div><h2>${Transport.isNode(e) ? U.esc(s.nodeName(e)) : d.name}${e.tier > 1 ? ' ' + TIERS[e.tier].name : ''}</h2><p>${d.desc}</p></div></div>
      <div class="status"><i class="dot" style="background:${st.color}"></i>${p.live('st', st.text)}${st.cause ? `<button class="link" data-act="goto:${st.cause.id}">Go there</button>` : ''}</div>`;
    if (d.extract) {
      const r = d.rate * e.factor * e.rate * s.param('mining');
      h += `<div class="rates">${this.item(e.dig, 18)}<b>${p.live('dg', U.perMin(r * e.mult))}</b><span class="dim">ground richness ${U.pct(e.factor)}</span></div>`;
    }
    const rec = s.recipesFor(e.type);
    if (rec.length) {
      h += '<h3>Recipe</h3>' + rec.map(k => this.recipeHtml(k, e.recipe === k, e.rate)).join('');
    }
    if (d.lab) h += `<p class="dim">Uses ${U.num(d.lab * e.rate * s.param('labs') * 60)} goods a minute, from belts first and then from the hub.</p>`;
    if (d.fuel) h += `<p class="dim">Burns up to ${Object.keys(d.fuel).map(k => `${U.perMin(d.fuel[k] * e.rate)} of ${ITEMS[k].name.toLowerCase()}`).join(', ')}. In store: ${Object.keys(d.fuel).map(k => p.live('fu' + k, U.num(Math.floor(e.inb[k] || 0)))).join(', ')}.</p>`;
    h += this.powerHtml(p, e);
    h += this.copiesHtml(p, e);
    h += this.extraEnt(p, e);
    if (e.slots) h += this.slotsHtml(p, e);
    if (e.type === 'hub') h += this.keepHtml(p, e);
    if (Transport.isNode(e)) h += this.nodeLinksHtml(p, e);
    if (e.slots) h += `<label class="name">Name <input type="text" data-in="name" maxlength="24" placeholder="${U.esc(e.d.name)} ${e.no}" value="${U.esc(e.name || '')}"></label>`;
    if (e.type !== 'hub' && d.power > 0 && !e.slots && !d.jet && s.known('overclock')) h += this.clockHtml(p, e);
    const max = s.tierMax;
    if (!d.noTier && e.tier < max && !e.upTo && e.type !== 'pylon' && e.type !== 'pylon2') {
      const c = {}, a = s.costOf(e.type, e.tier), b = s.costOf(e.type, e.tier + 1);
      for (const k of Object.keys(b)) if (b[k] > (a[k] || 0)) c[k] = b[k] - (a[k] || 0);
      h += `<button class="wide" data-act="upgrade:${e.tier + 1}"><b>Upgrade to ${TIERS[e.tier + 1].name}</b><span class="dim">Ten times the output</span><span>${this.cost(c, this.map.stock)}</span></button>`;
    } else if (e.upTo) h += `<button class="wide" data-act="cancelup"><b>Upgrading to ${TIERS[e.upTo].name}</b><span class="dim">Click to cancel</span></button>`;
    if (e !== this.map.hub) h += `<div class="acts">${d.power ? this.btn('onoff', e.on ? 'Switch off' : 'Switch on') : ''}${this.btn('clone', 'Build another', '', 'Pick up the same building (Q)')}${this.btn('remove', 'Demolish', 'danger', 'Full refund (X)')}</div>`;
    return h;
  }
  copiesHtml(p, e) {
    const f = Fields.of(e), m = this.map, row = (n, v) => `<div class="good"><span class="gn">${n}</span><b>${v}</b></div>`;
    if (e.d.replicate) {
      const left = m.fields.reduce((a, q) => a + q.cells.length - q.n, 0);
      return `<h3>Copying</h3>${row('Copies to make', p.live('rp', U.num(left)))}${row('Builds', p.live('rs', U.num(e.d.replicate * e.rate * this.sim.param('replicate')) + ' buildings a second'))}<p class="dim">Choose Replicate, drag a box round a block that works on its own, then drag over the area to fill.</p>${this.btn('tool:replicate', 'Choose a block', 'full')}`;
    }
    if (!f) return '';
    const c = f.n < f.cells.length ? Object.keys(m.missing || {}).filter(k => m.missing[k] >= 0.5) : [];
    return `<h3>Copied block</h3>${row('Copies standing', p.live('cp', `${U.num(f.n)} of ${U.num(f.cells.length)}`))}${p.bar('cb', f.n / f.cells.length, 'var(--good)')}
      <p class="dim">What you change here changes in every copy. ${f.n < f.cells.length && !m.list.some(q => q.d.replicate) ? '<span class="warn">Build a replicator to make the rest.</span>' : c.length ? `Short of ${c.slice(0, 3).map(k => ITEMS[k].name.toLowerCase()).join(', ')}.` : ''}</p>
      <div class="acts">${this.btn('replicate', 'Add more')}${this.btn('uncopy', 'Remove the copies', 'danger', 'Full refund')}</div>`;
  }

  extraEnt(p, e) {
    const d = e.d, s = this.sim, st = s.star;
    let h = '';
    const row = (n, v) => `<div class="good"><span class="gn">${n}</span><b>${v}</b></div>`;
    if (d.jet) {
      const v = Star.exhaust(s, e), F = Star.jetForce(e.flow, v) * (d.share || 1) * e.mult, D = Star.aim(e.map, e), q = d.pull ? 1 : -1;
      if (d.ballast) { const b = (e.data && e.data.ballast) || 0, need = Star.ballastFor(Star.jetForce(d.jet.flow * e.rate, v) * d.share); h += `<h3>Ballast</h3>${row(ITEMS[d.ballast].name, p.live('b5', `${U.num(b)} of ${U.num(need)}`))}${p.bar('b6', b / need, 'var(--ice)')}<p class="dim">The heavier the engine, the harder it can pull before it would drift away from the Sun.</p>`; }
      h += `<h3>Jet</h3>${row('Throws', p.live('j1', `${U.num(e.flow)} of ${U.num(d.jet.flow * e.rate)} a second`))}${row('That is', p.live('j2', U.sci(e.flow * STAR.UNIT) + ' kg/s'))}${row(d.pull ? 'Pulls the Sun' : 'Pushes the Sun', this.compass([D[0] * q, D[1] * q]))}${row('With', p.live('j3', U.sci(F / st.mass, 2) + ' m/s²'))}
        <div class="clock"><label>Exhaust speed <b>${p.live('j4', Math.round(v / 1000).toLocaleString('en-US') + ' km/s')}</b></label><input type="range" data-in="exhaust" min="10" max="100" step="5" value="${Math.round(((e.data && e.data.v) || 1) * 100)}"><span class="dim">Push rises in step with speed, power with its square. Full draw ${p.live('j5', U.si(e.fullDraw * 1000, 'W'))}.</span></div>`;
    }
    if (d.mirror) {
      const foil = e.data ? e.data.foil : 0, cap = d.mirror * TIERS[e.tier].rate, D = Star.dir(e.map, e);
      h += `<h3>Sail</h3>${row('Foil', p.live('m1', `${U.num(foil)} of ${U.num(cap)}`))}${p.bar('m2', foil / cap, 'var(--sun)')}${row('Pulls the Sun', this.compass(D))}${row('With', p.live('m3', U.sci(Star.mirrorForce(foil) * e.mult / st.mass, 2) + ' m/s²'))}`;
    }
    if (d.wear) h += `<h3>Upkeep</h3>${row('Condition', p.live('w1', U.pct(e.cond)))}<p class="dim">Uses ${Object.keys(d.wear).map(k => `${U.num(d.wear[k] * TIERS[e.tier].cost * 60)} ${ITEMS[k].name.toLowerCase()}`).join(', ')} a minute from this hub.${e.lack ? ` <span class="warn">Short of ${ITEMS[e.lack].name.toLowerCase()}.</span>` : ''}</p>`;
    if (d.radiate) h += `<h3>Heat</h3>${row('Can carry off', p.live('h1', U.si(d.radiate * TIERS[e.tier].rate * s.param('radiate') * 1000, 'W')))}${row('In use', p.live('h2', U.pct(e.load || 0)))}`;
    if (e.cooling < 0.98) h += '<p class="warn">Too much heat here. Build a radiator nearby, or spread things out.</p>';
    if (d.beam) h += `<p class="dim">The swarm can feed receivers ${p.live('b1', U.si(st.swarm * STAR.BEAM * 1000, 'W'))} in all. This one gets ${p.live('b2', U.pct(st.beamShare))} of what it could take.</p>`;
    if (d.swarm) h += `<p class="dim">The swarm catches ${p.live('b3', U.si(st.coverage() * PHYS.LSUN, 'W'))}. This one gets ${p.live('b4', U.pct(st.starShare))} of what it could take.</p>`;
    if (e.r && e.r.launch) h += `<p class="dim">${p.live('l1', U.num(st.swarm))} collectors in the swarm. Each lasts ${U.num(STAR.SWARM_LIFE * s.param('swarmLife'))} years.</p>`;
    return h;
  }

  recipeHtml(k, on, rate) {
    const r = RECIPES[k], q = (o) => Object.keys(o).map(i => `${this.item(i, 16)}${U.num(o[i] / r.t * rate * 60)}`).join(' ');
    return `<button class="recipe ${on ? 'on' : ''}" data-act="recipe:${k}" title="${U.esc(r.desc || r.name)}"><b>${r.name}</b><span>${Object.keys(r.in).length ? q(r.in) : 'nothing'} <i class="to"></i> ${r.launch ? `${U.num(r.launch / r.t * rate * 60)} collectors` : q(r.out)}</span></button>`;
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
    let h = `<h3>Goods <small>${U.num(cap * e.mult)} each</small></h3>`;
    e.slots.forEach((q, i) => {
      h += `<div class="slot"><div class="good">${Art.img('item', q.item, 18)}<span class="gn">${ITEMS[q.item].name}</span><b>${p.live('s' + i, U.num(Math.floor(q.n * e.mult)))}</b><button class="x" data-act="unslot:${i}" title="Remove">×</button></div>${p.bar('sb' + i, q.n / cap, ITEMS[q.item].color)}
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

  // standing orders to other sites
  keepHtml(p, e) {
    const m = e.map, ks = Object.keys(m.keep).filter(k => m.keep[k] > 0);
    const near = this.sim.mapList.length > 1 || ks.length;
    if (!near) return '';
    let h = '<h3>Ask other sites for</h3><p class="dim">Whatever your plans here still lack is always asked for. Add goods to keep in stock too.</p>';
    for (const k of ks) h += `<div class="good">${this.item(k, 16)}<span class="gn">${ITEMS[k].name}</span>${this.btn(`keep:${k}:-1`, '−')}<b class="cnt">${p.live('k' + k, U.num(m.keep[k]))}</b>${this.btn(`keep:${k}:1`, '+')}</div>`;
    if (this.picker === e.id) h += `<div class="picks">${ITEM_KEYS.filter(k => !m.keep[k]).map(k => `<button data-act="keep:${k}:1" title="${ITEMS[k].name}">${Art.img('item', k, 20)}</button>`).join('')}</div>`;
    else h += this.btn('pickslot', 'Add a good', 'full');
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
  linkFits(k, e) { const L = LINKS[k]; return L.from ? L.from.includes(e.type) : e.map.def.kind === 'surface'; }

  linkHtml(p, l, e) {
    const s = this.sim, L = LINKS[l.type], o = e ? s.ent(l.a === e.id ? l.b : l.a) : null, k = 'L' + l.id;
    const st = !l.built ? 'Being built' : l.why || 'Running';
    return `<div class="lk"><div><b>${L.name}${o ? ` ${l.b === e.id && L.oneWay ? 'from' : 'to'} ${o.map !== this.map ? o.map.def.name + ', ' : ''}${U.esc(s.nodeName(o))}` : ''}</b><span class="dim">${p.live(k + 's', st)}, ${p.live(k + 'f', U.num(l.rate ? l.rate * 60 : 0))} a minute${L.stream ? ` of ${U.num(Transport.throughput(s, l) * 60)}` : l.fuel ? `, ${l.fuel} propellant a trip` : ''}</span></div>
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
      <div class="acts">${this.btn('copy', 'Copy', '', 'Ctrl+C')}${this.sim.known('replicator') ? this.btn('replicate', 'Replicate', '', 'Fill an area with copies (N)') : ''}${this.sim.tierMax > 1 ? this.btn('upall', 'Upgrade all') : ''}${this.btn('remove', 'Demolish', 'danger', 'Full refund')}</div>${this.extraMany(p, ids)}`;
  }
  extraMany() { return ''; }

  // ---------------- build bar ----------------
  cats() { return CATS; }
  shown(k) { const d = MACHINES[k], w = this.map.def; return d.cat !== 'none' && !(d.extract && !d.anywhere && !w.deposits) && (!d.on || d.on.includes(this.map.def.kind || 'surface') || d.on.includes(this.map.id)); }

  buildHtml(p) {
    if (!this.map.hub) return this.surveyHtml(p);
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
  extraTools(tool) { return `${this.sim.known('replicator') ? tool('replicate', 'Replicate', 'N', 'Fill an area with copies of a block') : ''}<button class="tool" data-act="prints" title="Saved blueprints"><b>Blueprints</b></button>`; }

  // a map without a hub can only be looked at, or landed on
  surveyHtml(p) {
    const s = this.sim, m = this.map, q = s.missions.find(k => k.map === m.id), f = s.opts.creative ? null : s.sender();
    let t;
    if (q) t = `<b>The hub lands in ${p.live('eta', Math.max(0, Math.ceil(q.T - q.t)))} seconds.</b>`;
    else if (s.opts.creative) t = '<b>Click where the hub should stand.</b>';
    else if (!f) t = '<b>To build here, first build a launch pad on a site you already have.</b><span class="dim"> Research reusable rockets to get one.</span>';
    else t = `<b>Click where the hub should stand.</b> <span class="dim">Sent from ${f.map.def.name}:</span> ${this.cost(SITE_KIT.cost, f.map.stock)}`;
    return `<div class="survey"><span>${t}</span>${this.btn('system', 'Back to the solar system')}</div>`;
  }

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
      t += `<div>${Object.keys(r.in).map(i => this.item(i, 14) + U.num(r.in[i] / r.t * 60)).join(' ')} <i class="to"></i> ${k ? `${this.item(k, 14)}${U.perMin(r.out[k] / r.t)}` : `${U.perMin(r.launch / r.t)} collectors`}</div>${k ? this.feeds(k, r.out[k] / r.t) : ''}`;
    } else if (d.sun) t += `<div>${U.si(-d.power * m.def.sun * 1000, 'W')} in this sunlight</div>`;
    else if (d.power < 0) t += `<div>Up to ${U.si(-d.power * 1000, 'W')}</div>`;
    if (d.jet || d.mirror) { const e = { x, y, w, h }, D = Star.dir(m, e), k = d.pull ? 1 : -1; t += `<div>${d.pull ? 'Pulls' : 'Pushes'} the Sun ${this.compass([D[0] * k, D[1] * k])}</div>`; }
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
    const K = [['Drag from a building', 'Draw a belt or pipe to another building, a line, or open ground'], ['Drag the ground', 'Move over the world. Middle drag works too'], ['Right drag', 'Turn and tilt the view'], ['Wheel', 'Zoom, from one machine out to the whole system'], ['W A S D', 'Move the view'],
      ['Click', 'Select a building, line or track'], ['Shift + drag', 'Select a group'], ['1 to 6', 'Open a tab of the build bar'], ['Q', 'Pick up the building under the cursor'], ['R', 'Rotate'], ['B', 'Belt tool'], ['X', 'Demolish'], ['C, V', 'Copy a box, paste it'], ['U', 'Upgrade'], ['N', 'Fill an area with copies'],
      ['Ctrl+Z, Ctrl+Y', 'Undo, redo'], ['P, O, H, L, K', 'Power, range, heat, traffic and trouble views'], ['T, G', 'Technology, graphs'], ['M, Tab', 'Solar system, next site'], ['Space', 'Pause. You can build while paused'], ['Home', 'Back to the hub'], ['F', 'Turn north up'], ['Esc', 'Put the tool away']];
    return `<h2>Controls</h2><div class="keys">${K.map(([a, b]) => `<kbd>${a}</kbd><span>${b}</span>`).join('')}</div>
      <h3>Good to know</h3><ul><li>Belts sort themselves. A branch only gets goods that something further down can use.</li><li>Join two lines to merge them, drag off a line to split it. Click a side to give it priority.</li><li>Anything in the hub can be used for building. Demolishing refunds everything. Belts and drones always leave a little in the hub, so building never stops for want of a few plates.</li><li>A machine that stands still shows a mark. Click it to see why and jump to the cause.</li></ul>`;
  }

  showMenu() {
    this.open('menu', `<button class="x" data-act="close" title="Close (Esc)">×</button><h1>The Long Burn</h1>
      <div class="acts">${this.btn('close', 'Carry on', 'main')}${this.btn('save', 'Save now')}${this.btn('export', 'Save to a file')}${this.btn('import', 'Open a file')}${this.btn('newgame', 'New game')}</div>
      <label class="vol">Sound <input type="range" data-in="volume" min="0" max="100" step="5" value="${Math.round(SFX.volume * 100)}"></label>
      <div class="opt"><b>Graphics</b><span class="segs">${['low', 'medium', 'high', 'ultra'].map(k => `<button class="seg ${this.app.gfx.q === k && !Object.keys(this.app.gfx.set).length ? 'on' : ''}" data-act="gfx:${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</span><span class="dim">Lower is faster. ${this.app.fps ? `Now ${this.app.fps} frames a second${this.app.view.stage.scale < 0.99 ? `, at ${Math.round(this.app.view.stage.scale * 100)}% sharpness to keep up` : ''}.` : ''}</span>${this.btn('gfxpage', 'All graphics settings')}</div>
      <div class="opt"><b>Daylight</b><span class="segs">${[[0, 'Day and night'], [1, 'Always day']].map(([v, n]) => `<button class="seg ${this.app.gfx.day === v ? 'on' : ''}" data-act="day:${v}">${n}</button>`).join('')}</span></div>
      <p class="dim" id="savenote">Saved in this browser every 30 seconds. Nothing happens while the game is closed.</p>${this.debugHtml()}${this.helpHtml()}`);
  }
  showGfx() {
    const was = this.screen === 'gfx' ? $('#modal-box').scrollTop : 0, a = document.activeElement, act = a && a.dataset ? a.dataset.act : null; this.open('gfx', Gfx.page(this.app.gfx, this.app.fps, this.app.view.stage.scale)); const b = $('#modal-box'); b.scrollTop = was;
    const f = act && [...b.querySelectorAll('[data-act]')].find((e) => e.dataset.act === act); if (f) f.focus({ preventScroll: true });
  }
  debugHtml() {
    if (!this.app.debug) return '';
    return `<h3>Testing</h3><div class="acts">${this.btn('dbg:tech', 'Know everything')}${this.btn('dbg:fill', 'Fill this hub')}${this.btn('dbg:free', this.sim.opts.creative ? 'Building costs goods' : 'Build for free')}${this.btn('dbg:skip', 'Run 10 minutes')}${this.extraDebug()}</div>`;
  }
  extraDebug() { return `${this.btn('dbg:swarm', 'Swarm ×10')}${this.btn('dbg:nova', 'Skip to the deadline')}`; }

  showTitle(saved) {
    this.open('title', `<h1>The Long Burn</h1>
      <p class="lead">Two white dwarfs, four parsecs away, will merge and explode in two million years. Nothing on Earth would survive it at that range. So move the Sun.</p>
      <div class="acts">${saved ? this.btn('close', 'Continue', 'main') : ''}${this.btn('newgame', 'New game', saved ? '' : 'main')}${this.btn('import', 'Open a file')}${this.btn('gfxpage', 'Graphics')}</div>${this.helpHtml()}`);
  }

  // ---------------- a new game ----------------
  showNew() {
    const o = this.newOpts || (this.newOpts = { preset: 'standard', start: START_WORLD, tech: 'none', rich: 1, stock: 1, years: 2e6, dist: STAR.BLAST, dir: STAR.BLAST_ANGLE, heat: 1, seed: '' });
    const seg = (k, list) => `<span class="segs">${list.map(([v, t]) => `<button class="seg ${String(o[k]) === String(v) ? 'on' : ''}" data-act="set:${k}:${v}">${t}</button>`).join('')}</span>`;
    const row = (n, h, d) => `<div class="opt"><b>${n}</b>${h}${d ? `<span class="dim">${d}</span>` : ''}</div>`;
    const nova = o.years > 0;
    this.open('new', `<button class="x" data-act="close" title="Close (Esc)">×</button><h2>New game</h2>
      <div class="presets">${Object.keys(PRESETS).map(k => `<button class="wide ${o.preset === k ? 'on' : ''}" data-act="preset:${k}"><b>${PRESETS[k].name}</b><span class="dim">${PRESETS[k].desc}</span></button>`).join('')}</div>
      ${row('Start on', seg('start', START_WORLDS.map(k => [k, WORLDS[k].name])))}
      ${row('Already known', seg('tech', [['none', 'Nothing'], ['some', 'The basics'], ['all', 'Everything']]))}
      ${row('Deposits', seg('rich', [[0.5, 'Poor'], [1, 'Normal'], [2, 'Rich'], [5, 'Absurd']]))}
      ${row('Goods to start with', seg('stock', [[1, 'A little'], [4, 'Plenty']]))}
      ${row('Building', seg('free', [[0, 'Costs goods'], [1, 'Free']]))}
      ${row('Heat', seg('heat', [[1, 'Has to go somewhere'], [0, 'Ignored']]))}
      ${row('The supernova', seg('years', [[5e5, '500,000 years'], [2e6, '2 million'], [1e7, '10 million'], [1e8, '100 million'], [0, 'Never']]))}
      ${nova ? row('How far away', seg('dist', [[2, '2 pc'], [4, '4 pc'], [8, '8 pc'], [15, '15 pc']])) + row('In which direction', seg('dir', [[0, 'North'], [45, 'North-east'], [90, 'East'], [135, 'South-east'], [180, 'South']]), 'Engines work best at the poles, so a blast to the side is harder to dodge.') : ''}
      <label class="name">Map number <input type="text" id="seed" maxlength="9" placeholder="Random" value="${U.esc(o.seed)}"></label>
      ${Save.stored() ? '<p class="warn">The game saved in this browser will be replaced. Save it to a file first if you want to keep it.</p>' : ''}
      <div class="acts">${this.btn('newstart', 'Start', 'main')}${Save.stored() ? this.btn('export', 'Save the old game to a file') : ''}${this.btn('back', 'Back')}</div>`);
  }
  // settings as the simulation wants them
  chosen() {
    const o = this.newOpts, r = { start: o.start, richness: +o.rich, stock: +o.stock, tech: o.tech };
    if (+o.free) { r.creative = true; }
    if (!+o.heat) r.noHeat = true;
    if (+o.years) { r.deadline = +o.years; r.blast = +o.dist; r.blastAngle = +o.dir; } else r.endless = true;
    const n = parseInt(o.seed, 10);
    if (n > 0) r.seed = n;
    return r;
  }

  showResult() {
    const n = this.sim.star.nova;
    this.open('result', `<p class="dim">The year ${n.year.toLocaleString('en-US')}</p><h1 class="${n.win ? 'gives' : 'warn'}">${n.grade}</h1><p class="lead">${STAR.GRADES.find(g => g.name === n.grade).text}</p>
      <div class="facts"><div><b>${n.gap.toFixed(1)} pc</b><span>from the explosion</span></div><div><b>${U.dist_m(n.moved)}</b><span>the Sun has moved</span></div><div><b>${U.num(this.sim.star.launched)}</b><span>collectors launched</span></div><div><b>${U.num(this.sim.index.size)}</b><span>buildings standing</span></div></div>
      <p class="dim">${n.win ? (n.gap < 50 ? 'Past 50 parsecs nothing at all would have reached you. That takes a stronger engine, or several.' : 'There is no better result than this.') : 'The factories are still there, and so is the Sun. A longer burn or a stronger push would do it.'}</p>
      <div class="acts">${this.btn('close', 'Keep playing', 'main')}${this.btn('newgame', 'New game')}</div>`);
  }

  // ---------------- input ----------------
  input(e) {
    const k = e.target.dataset.in;
    if (k && k !== 'site' && k !== 'name') this.app.input(k, e.target.value, e.target);
  }

  changed(e) {
    const k = e.target.dataset.in;
    if (k === 'site' || k === 'name') { this.app.changed(k, e.target.value); e.target.blur(); }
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
