'use strict';

const App = {
  sim: null, view: null, ui: null,
  speed: 1, paused: false, last: 0, acc: 0,
  keys: {}, undoStack: [], redoStack: [], clip: null,

  init() {
    this.canvas = $('#canvas');
    this.view = new MapView(this.canvas);
    this.ui = new UI(this);
    window.addEventListener('resize', () => this.view.resize());
    this.view.resize();
    this.bindInput();
    this.boot();
    requestAnimationFrame((t) => { this.last = t; this.loop(t); });
  },

  boot() { this.start(new Sim({ seed: 1 + Math.floor(Date.now() / 1000) % 1e6 })); },

  start(sim) {
    this.sim = sim;
    this.view.sim = sim;
    this.view.base.clear(); this.view.detail.clear(); this.view.cams = {}; this.view.map = null;
    this.view.setMap(sim.mapList[0]);
    this.undoStack = []; this.redoStack = [];
    this.acc = 0;
    this.setTool(null);
    this.ui.refresh();
  },

  get map() { return this.view.map; },

  // ---------------- frame ----------------
  loop(t) {
    const dt = Math.min(0.1, (t - this.last) / 1000 || 0);
    this.last = t;
    this.frame(dt);
    requestAnimationFrame((q) => this.loop(q));
  },

  frame(dt) {
    const run = this.running();
    if (run) {
      this.acc += dt * this.speed;
      const t0 = performance.now();
      let n = 0;
      while (this.acc >= TICK && n < 16) {
        this.sim.tick(); this.acc -= TICK; n++;
        if (performance.now() - t0 > 24) { this.acc = Math.min(this.acc, TICK); break; }
      }
    }
    this.view.dtSim = run ? dt * this.speed : 0;
    this.view.ts += this.view.dtSim;
    this.moveCamera(dt);
    this.drain();
    this.drawView(dt);
    this.updateTip();
    this.ui.frame(dt);
  },
  running() { return !this.paused && !(this.ui.screen === 'title'); },
  drawView(dt) { this.view.draw(dt, this.paused ? 0 : this.acc / TICK); },

  drain() {
    const ev = this.sim.events;
    for (const e of ev) this.event(e);
    ev.length = 0;
  },

  event(e) {
    const here = !e.map || e.map === this.map.id;
    if (e.type === 'built' && here) { this.view.addFx('built', e.x, e.y); SFX.play('built'); } else if (e.type === 'line' && here) SFX.play('line');
    else if (e.type === 'removed' && here) this.view.addFx('gone', e.x, e.y);
    else if (e.type === 'link') SFX.play('link');
    else if (e.type === 'tech') { this.ui.toast(`${TECHS[e.key].name} is ready${TECHS[e.key].gives ? '. ' + TECHS[e.key].gives : ''}`, 'good'); SFX.play('tech'); } else if (e.type === 'milestone') { this.ui.toast('Done: ' + MILESTONES.find(m => m.id === e.id).name.toLowerCase(), 'good'); SFX.play('idea'); }
  },

  moveCamera(dt) {
    const k = this.keys, v = 900 * dt;
    let dx = 0, dy = 0;
    if (k.KeyA || k.ArrowLeft) dx += v; if (k.KeyD || k.ArrowRight) dx -= v;
    if (k.KeyW || k.ArrowUp) dy += v; if (k.KeyS || k.ArrowDown) dy -= v;
    if (dx || dy) { this.activeView().pan(dx, dy); this.hoverChanged(true); }
  },
  activeView() { return this.view; },

  // ---------------- tools ----------------
  setTool(t) {
    this.view.tool = t; this.view.preview = null; this.view.box = null; this.lineFrom = null; this.drag = null;
    this.hoverChanged(true);
    this.setHint();
    this.ui.timer = 0;
  },

  setHint() {
    const t = this.view.tool, h = $('#hint');
    let s = '';
    if (t) {
      if (t.kind === 'build') s = `<b>${MACHINES[t.type].name}</b> Click to place, drag for a row, R to rotate, Esc to stop`;
      else if (t.kind === 'line') s = this.lineFrom ? '<b>Belt</b> Click where it should end' : '<b>Belt</b> Drag from a building or a line to where goods should go';
      else if (t.kind === 'demolish') s = '<b>Demolish</b> Click something, or drag a box. Everything is refunded';
      else if (t.kind === 'copy') s = '<b>Copy</b> Drag a box around what you want';
      else if (t.kind === 'paste') s = '<b>Paste</b> Click to place, R to rotate, Esc to stop';
      else if (t.kind === 'upgrade') s = '<b>Upgrade</b> Click something, or drag a box';
      else if (t.kind === 'link') s = `<b>${LINKS[t.type].name} line</b> Click the station at the other end`;
      else s = this.moreHints(t);
    }
    if (h.innerHTML !== s) h.innerHTML = s;
  },
  moreHints() { return ''; },

  mark() {
    this.undoStack.push(Blueprint.snapshot(this.sim, this.map));
    if (this.undoStack.length > 60) this.undoStack.shift();
    this.redoStack = [];
  },
  undo(redo) {
    const from = redo ? this.redoStack : this.undoStack, to = redo ? this.undoStack : this.redoStack;
    const s = from.pop();
    if (!s) { this.ui.toast(redo ? 'Nothing to redo' : 'Nothing to undo'); return; }
    if (s.map !== this.map.id) this.view.setMap(this.sim.maps[s.map]);
    to.push(Blueprint.snapshot(this.sim, this.map));
    Blueprint.restore(this.sim, s);
    this.dropDead();
    SFX.play('remove');
  },
  dropDead() {
    const v = this.view;
    for (const id of [...v.sel]) if (!this.map.ents.has(id)) v.sel.delete(id);
    if (v.selSeg && !this.map.segs.has(v.selSeg)) v.selSeg = null;
    if (v.selLink && !this.sim.links.has(v.selLink)) v.selLink = null;
    if (v.hover && !this.map.ents.has(v.hover.id)) v.hover = null;
  },

  fail(msg) { this.ui.toast(msg, 'bad'); SFX.play('bad'); },

  // positions for the building tool: one, or a row while dragging
  buildSpots(t, w) {
    const [bw, bh] = this.map.size(t.type, t.rot), d = MACHINES[t.type];
    const at = (p) => [Math.floor(p.x - bw / 2 + 0.5), Math.floor(p.y - bh / 2 + 0.5)];
    const b = at(w);
    if (!this.drag || !this.drag.row) return [b];
    const a = this.drag.row, dx = b[0] - a[0], dy = b[1] - a[1], hor = Math.abs(dx) >= Math.abs(dy);
    const step = d.link ? Math.floor(d.reach * 1.8) : hor ? bw : bh, n = Math.floor(Math.abs(hor ? dx : dy) / step), out = [];
    for (let i = 0; i <= Math.min(n, 60); i++) out.push(hor ? [a[0] + Math.sign(dx) * i * step, a[1]] : [a[0], a[1] + Math.sign(dy) * i * step]);
    return out;
  },

  placeAll(t, spots) {
    let ok = 0, why = null;
    this.mark();
    for (const [x, y] of spots) {
      const r = this.sim.place(this.map.id, t.type, x, y, t.rot, { tier: Math.min(t.tier || 1, this.sim.tierMax), recipe: t.recipe, clock: t.clock, slots: t.slots, data: t.data });
      if (r.err) why = r.err; else ok++;
    }
    if (ok) SFX.play('place'); else { this.undoStack.pop(); this.fail(why); }
  },

  // ---------------- mouse ----------------
  tileUnder() { const w = this.view.toWorld(this.view.mouse.x, this.view.mouse.y); return { x: Math.floor(w.x), y: Math.floor(w.y), wx: w.x, wy: w.y }; },

  // the end of a line under the cursor: a building or a tile
  endUnder(t) { const e = this.map.entAt(t.x, t.y); return e ? { m: e.id } : { x: t.x, y: t.y }; },

  linkAt(t) {
    for (const l of this.sim.links.values()) {
      if (!l.path || l.ma !== this.map.id) continue;
      for (const p of l.path) if (Math.abs(p[0] - t.x) <= 0.5 && Math.abs(p[1] - t.y) <= 0.5) return l;
    }
    return null;
  },

  hoverChanged(force) {
    const v = this.view;
    if (!this.map) return;
    const t = this.tileUnder(), key = t.x + ',' + t.y + ',' + (this.drag ? this.drag.kind : '') + this.map.version;
    if (!force && key === this.lastTile) return;
    this.lastTile = key;
    v.hover = v.mouse.inside ? this.map.entAt(t.x, t.y) : null;
    this.updatePreview(t);
  },

  updatePreview(t) {
    const v = this.view, tool = v.tool, d = this.drag;
    v.preview = null;
    if (d && d.kind === 'line') { this.previewLine(d.from, this.endUnder(t)); return; }
    if (!tool) return;
    if (tool.kind === 'build') {
      if (!v.mouse.inside) return;
      const items = this.buildSpots(tool, { x: t.wx, y: t.wy }).map(([x, y]) => { const bad = this.map.blocked(tool.type, x, y, tool.rot, true); return { type: tool.type, x, y, rot: tool.rot, tier: tool.tier, bad }; });
      v.preview = { items };
    } else if (tool.kind === 'paste') {
      const bp = tool.bp, x = Math.floor(t.wx - bp.w / 2 + 0.5), y = Math.floor(t.wy - bp.h / 2 + 0.5), bad = Blueprint.conflicts(this.sim, this.map, bp, x, y);
      v.preview = { items: bp.ents.map((e, i) => ({ type: e.type, x: x + e.x, y: y + e.y, rot: e.rot || 0, tier: e.tier, bad: bad[i] })), lines: bp.lines, x, y, bad };
    } else if (tool.kind === 'line') {
      if (this.lineFrom) this.previewLine(this.lineFrom, this.endUnder(t));
    } else if (tool.kind === 'link') this.previewLink(tool, t);
  },

  previewLink(tool, t) {
    const v = this.view, a = this.sim.ent(tool.from), b = this.map.entAt(t.x, t.y);
    v.preview = { from: a, targets: [...this.sim.nodes].filter(e => e.map === this.map && e !== a) };
    if (b && b !== a && Transport.isNode(b)) { const p = this.sim.planLink(tool.type, a, b); v.preview.to = b; v.preview.path = p.path; v.preview.err = p.err; v.preview.len = p.len; }
  },

  previewLine(from, to) {
    const v = this.view, p = this.sim.planLine(this.map, from, to);
    const A = from.m ? this.sim.ent(from.m) : null, B = to.m ? this.sim.ent(to.m) : null;
    v.preview = { path: p.path, kind: p.kind, err: p.err, from: A, to: B, plan: p };
    // light up buildings that could use these goods
    if (A || p.fromSeg) {
      const m = A ? this.sim.outMask(A) : p.fromSeg.carries;
      if (m && m !== ALL_MASK) v.preview.targets = [...this.map.ents.values()].filter(e => e !== A && e !== B && e.type !== 'hub' && !e.slots && v.see(e.x, e.y, e.x + e.w, e.y + e.h) && (this.sim.inMask(e) & m || this.sim.recipeUsing(e, m)));
    }
  },

  drawLine(from, to) {
    const p = this.sim.planLine(this.map, from, to);
    if (p.err) { this.fail(p.err); return false; }
    this.mark();
    const r = this.sim.connect(this.map.id, from, to, { tier: this.lineTier || 1 });
    if (r.err) { this.undoStack.pop(); this.fail(r.err); return false; }
    SFX.play('place');
    this.map.version++;
    return true;
  },

  bindInput() {
    const c = this.canvas, v = this.view;
    const at = (e) => { const b = c.getBoundingClientRect(); v.mouse.x = e.clientX - b.left; v.mouse.y = e.clientY - b.top; v.mouse.inside = true; };
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('mousedown', (e) => { at(e); SFX.init(); this.down(e); e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    window.addEventListener('mousemove', (e) => { at(e); if (e.target !== c && !this.drag) v.mouse.inside = false; this.move(e); });
    window.addEventListener('mouseup', (e) => { if (this.drag) { at(e); this.up(e); } });
    c.addEventListener('mouseleave', () => { if (!this.drag) { v.mouse.inside = false; this.hoverChanged(true); } });
    c.addEventListener('wheel', (e) => {
      e.preventDefault(); at(e);
      const f = Math.exp(-U.clamp(e.deltaY * (e.deltaMode === 1 ? 20 : 1), -120, 120) * (e.ctrlKey ? 0.01 : 0.0022));
      this.zoom(v.mouse.x, v.mouse.y, f);
      this.hoverChanged(true);
    }, { passive: false });
    window.addEventListener('keydown', (e) => this.key(e));
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; });
  },

  zoom(x, y, f) { this.view.zoomAt(x, y, f); },

  down(e) {
    const v = this.view, t = this.tileUnder(), tool = v.tool, base = { sx: v.mouse.x, sy: v.mouse.y, moved: false, t };
    if (e.button === 1 || e.button === 2) { this.drag = Object.assign(base, { kind: 'pan', button: e.button }); return; }
    if (e.button !== 0) return;
    if (tool) {
      if (tool.kind === 'build') { this.drag = Object.assign(base, { kind: 'row', row: this.buildSpots(tool, { x: t.wx, y: t.wy })[0] }); return; }
      if (tool.kind === 'line') {
        if (this.lineFrom) { const ok = this.drawLine(this.lineFrom, this.endUnder(t)); if (ok) this.lineFrom = null; this.setHint(); this.hoverChanged(true); return; }
        this.drag = Object.assign(base, { kind: 'line', from: this.endUnder(t) });
        this.updatePreview(t);
        return;
      }
      if (tool.kind === 'demolish' || tool.kind === 'copy' || tool.kind === 'upgrade') { this.drag = Object.assign(base, { kind: 'box' }); this.setBox(t); return; }
      if (tool.kind === 'paste') { this.paste(t); return; }
      if (tool.kind === 'link') { this.finishLinkTool(tool, this.map.entAt(t.x, t.y)); return; }
      if (this.moreDown(tool, t)) return;
    }
    if (e.shiftKey) { this.drag = Object.assign(base, { kind: 'box', select: true }); this.setBox(t); return; }
    const ent = this.map.entAt(t.x, t.y), seg = ent ? null : Belts.segAt(this.map, t.x, t.y);
    this.drag = Object.assign(base, { kind: 'pick', ent, seg });
  },
  moreDown() { return false; },

  move() {
    const d = this.drag, v = this.view;
    if (!d) { this.hoverChanged(); return; }
    const dx = v.mouse.x - d.sx, dy = v.mouse.y - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true;
      if (d.kind === 'pick') {
        if (d.ent && this.sim.outMask(d.ent)) { d.kind = 'line'; d.from = { m: d.ent.id }; } else if (d.seg) { d.kind = 'line'; d.from = { x: d.t.x, y: d.t.y }; } else d.kind = 'pan';
      }
    }
    if (d.kind === 'pan' && d.moved) { v.pan(v.mouse.x - (d.px === undefined ? d.sx : d.px), v.mouse.y - (d.py === undefined ? d.sy : d.py)); d.px = v.mouse.x; d.py = v.mouse.y; this.canvas.style.cursor = 'grabbing'; }
    if (d.kind === 'box') this.setBox(this.tileUnder());
    this.hoverChanged();
  },

  setBox(t) {
    const d = this.drag, tool = this.view.tool;
    this.view.box = { x0: d.t.x, y0: d.t.y, x1: t.x, y1: t.y, bad: tool && tool.kind === 'demolish' };
  },

  up() {
    const d = this.drag, v = this.view, t = this.tileUnder(), tool = v.tool;
    this.canvas.style.cursor = '';
    if (d.kind === 'row') { const spots = this.buildSpots(tool, { x: t.wx, y: t.wy }); this.drag = null; this.placeAll(tool, spots); this.hoverChanged(true); return; }
    this.drag = null;
    if (d.kind === 'pan') { if (!d.moved && d.button === 2) { if (tool) this.setTool(null); else this.deselect(); } return; }
    if (d.kind === 'line') {
      if (!d.moved && tool && tool.kind === 'line') { this.lineFrom = d.from; this.setHint(); this.hoverChanged(true); return; }
      const same = t.x === d.t.x && t.y === d.t.y, end = this.endUnder(t);
      if (!same && !(end.m && end.m === d.from.m)) this.drawLine(d.from, end);
      this.hoverChanged(true);
      return;
    }
    if (d.kind === 'box') { const b = v.box; v.box = null; this.boxDone(b, d, tool); this.hoverChanged(true); return; }
    if (d.kind === 'pick') this.pick(d.ent, d.seg, t);
  },

  deselect() { const v = this.view; v.sel.clear(); v.selSeg = null; v.selLink = null; this.ui.picker = null; this.ui.timer = 0; },

  pick(ent, seg, t) {
    const v = this.view;
    this.deselect();
    if (ent) v.sel.add(ent.id); else if (seg) v.selSeg = seg.id; else { const l = this.linkAt(t); if (l) v.selLink = l.id; }
    SFX.play('click');
  },

  boxDone(b, d, tool) {
    const x0 = Math.min(b.x0, b.x1), y0 = Math.min(b.y0, b.y1), x1 = Math.max(b.x0, b.x1), y1 = Math.max(b.y0, b.y1), m = this.map;
    const hit = (e) => e.x <= x1 && e.y <= y1 && e.x + e.w > x0 && e.y + e.h > y0;
    const ents = [...m.ents.values()].filter(hit);
    const segs = [...m.segs.values()].filter(s => s.path.some(p => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1));
    if (d.select) { this.deselect(); for (const e of ents) if (e !== m.hub) this.view.sel.add(e.id); return; }
    if (tool.kind === 'demolish') {
      const single = !d.moved, links = single && !ents.length && !segs.length ? [this.linkAt(d.t)].filter(Boolean) : [];
      if (!ents.length && !segs.length && !links.length) return;
      if (ents.length === 1 && ents[0] === m.hub && !segs.length) { this.fail('The hub stays'); return; }
      this.mark();
      for (const e of ents) if (e !== m.hub) this.sim.remove(e.id);
      if (!single || !ents.length) for (const s of segs) if (m.segs.has(s.id)) this.sim.removeSeg(m, s.id);
      for (const l of links) this.sim.removeLink(l.id);
      this.dropDead(); SFX.play('remove');
    } else if (tool.kind === 'copy') {
      const bp = Blueprint.capture(m, x0, y0, x1, y1);
      if (!bp || !bp.ents.length) { this.fail('Nothing to copy in that box'); return; }
      this.clip = bp; this.setTool({ kind: 'paste', bp });
    } else if (tool.kind === 'upgrade') this.upgradeAll(ents, segs);
  },

  upgradeAll(ents, segs) {
    const s = this.sim;
    if (s.tierMax < 2 && s.beltMax < 2) { this.fail('Research fast belts or better machines first'); return; }
    this.mark();
    let n = 0;
    for (const e of ents) if ((e.upTo || e.tier) < s.tierMax && s.upgrade(e, s.tierMax)) n++;
    for (const q of segs) if ((q.upTo || q.tier) < s.beltMax && s.upgradeSeg(this.map, q, s.beltMax)) n++;
    if (n) { this.ui.toast(`Upgrading ${n} ${n === 1 ? 'thing' : 'things'}`); SFX.play('place'); } else { this.undoStack.pop(); this.ui.toast('Already the best version you know'); }
  },

  paste(t) {
    const bp = this.view.tool.bp, x = Math.floor(t.wx - bp.w / 2 + 0.5), y = Math.floor(t.wy - bp.h / 2 + 0.5);
    this.mark();
    const made = Blueprint.place(this.sim, this.map, bp, x, y);
    if (!made.length) { this.undoStack.pop(); this.fail('None of it fits here'); return; }
    if (made.length < bp.ents.length) this.ui.toast(`${bp.ents.length - made.length} did not fit and were left out`);
    SFX.play('place');
    this.hoverChanged(true);
  },

  finishLinkTool(tool, b) {
    const a = this.sim.ent(tool.from);
    if (!a || !b) { this.fail('Click a station'); return; }
    const p = this.sim.planLink(tool.type, a, b);
    if (p.err) { this.fail(p.err); return; }
    if (this.sim.opts.creative !== true) this.mark();
    this.sim.addLink(tool.type, a.id, b.id, Object.assign({}, p));
    SFX.play('place');
    this.setTool(null);
  },

  // ---------------- cursor text ----------------
  updateTip() {
    const v = this.view, ui = this.ui, tool = v.tool, pv = v.preview;
    if (!v.mouse.inside || ui.screen || (this.drag && this.drag.kind === 'pan')) { ui.setTip(null); return; }
    const X = v.mouse.x, Y = v.mouse.y;
    let h = null;
    if (pv && pv.plan) {
      h = pv.err ? `<div class="bad">${pv.err}</div>` : pv.path ? this.lineTip(pv) : null;
    } else if (tool && tool.kind === 'link' && pv) h = pv.err ? `<div class="bad">${pv.err}</div>` : pv.len ? `<b>${LINKS[tool.type].name} line</b><div>${ui.cost(this.sim.linkCost(tool.type, pv.len, 1), this.map.stock)}</div>` : null;
    else if (tool && tool.kind === 'build' && pv && pv.items.length) {
      const i = pv.items[0];
      h = ui.buildTip(tool.type, i.x, i.y, i.rot, i.bad) + (pv.items.length > 1 ? `<div>${pv.items.length} in a row</div>` : '');
    } else if (tool && tool.kind === 'paste' && pv) { const n = Object.keys(pv.bad).length; h = `<div>${ui.cost(Blueprint.cost(this.sim, tool.bp), this.map.stock)}</div>${n ? `<div class="bad">${n} will not fit</div>` : ''}`; } else if (!tool && v.hover && !v.sel.has(v.hover.id)) {
      const e = v.hover, st = ui.status(e);
      h = `<b>${e.d.name}${e.tier > 1 ? ' ' + TIERS[e.tier].name : ''}</b>${e.r ? `<div>${e.r.name}</div>` : ''}<div style="color:${st.color}">${st.text}</div>`;
    } else if (!tool && !v.hover) h = this.groundTip();
    ui.setTip(h, X, Y);
  },
  lineTip(pv) {
    const n = pv.path.length, c = BELTS[pv.kind][1], src = pv.from;
    let t = `<b>${c.name}</b><div class="dim">${n} ${n === 1 ? 'tile' : 'tiles'}, up to ${U.perMin(beltRate(pv.kind, 1))}</div>`;
    if (src && src.r) { const k = Object.keys(src.r.out)[0], r = src.r.out[k] / src.r.t * src.rate; t += `<div>${this.ui.item(k, 14)}${U.perMin(r)}</div>${this.ui.feeds(k, r)}`; } else if (src && src.dig) { const r = src.d.rate * src.factor * src.rate; t += `<div>${this.ui.item(src.dig, 14)}${U.perMin(r)}</div>${this.ui.feeds(src.dig, r)}`; }
    return t;
  },
  groundTip() {
    const t = this.tileUnder(), m = this.map;
    if (!m.inb(t.x, t.y) || this.view.cam.z < 5) return null;
    const i = m.ix(t.x, t.y);
    if (m.lines[i]) return null;
    return m.dep[i] ? `${this.ui.item(ITEM_KEYS[m.dep[i] - 1], 14)}${ITEMS[ITEM_KEYS[m.dep[i] - 1]].name}` : null;
  },

  // ---------------- keyboard ----------------
  key(e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') { if (e.code === 'Escape') e.target.blur(); return; }
    const ctrl = e.ctrlKey || e.metaKey, ui = this.ui;
    if (e.code === 'Escape') { if (ui.screen) { if (ui.screen !== 'title') ui.close(); } else if (this.view.tool) this.setTool(null); else this.deselect(); return; }
    if (ui.screen) { if ((e.code === 'KeyT' && ui.screen === 'tech') || (e.code === 'KeyG' && ui.screen === 'stats')) ui.close(); return; }
    if (ctrl) {
      if (e.code === 'KeyZ') { e.preventDefault(); this.undo(e.shiftKey); } else if (e.code === 'KeyY') { e.preventDefault(); this.undo(true); } else if (e.code === 'KeyC') { this.copySelection(); } else if (e.code === 'KeyV') { this.pasteClip(); }
      return;
    }
    if (e.repeat && !/Arrow|Key[WASD]/.test(e.code)) return;
    this.keys[e.code] = true;
    if (/Arrow|Space|Digit/.test(e.code)) e.preventDefault();
    switch (e.code) {
      case 'Space': this.togglePause(); break;
      case 'KeyB': this.toggleTool('line'); break;
      case 'KeyX': if (this.view.sel.size && !this.view.tool) this.removeSelection(); else this.toggleTool('demolish'); break;
      case 'Delete': case 'Backspace': this.removeSelection(); break;
      case 'KeyC': if (this.view.sel.size) this.copySelection(); else this.toggleTool('copy'); break;
      case 'KeyV': this.pasteClip(); break;
      case 'KeyU': this.toggleTool('upgrade'); break;
      case 'KeyQ': this.pipette(); break;
      case 'KeyR': this.rotate(); break;
      case 'KeyZ': this.undo(false); break;
      case 'KeyY': this.undo(true); break;
      case 'KeyT': ui.showTech(); break;
      case 'KeyG': ui.showStats(); break;
      case 'KeyP': this.toggleOverlay('power'); break;
      case 'KeyO': this.toggleOverlay('range'); break;
      case 'KeyH': this.toggleOverlay('heat'); break;
      case 'Home': this.goHome(); break;
      case 'F1': e.preventDefault(); ui.showMenu(); break;
      default: {
        const m = /^Digit([1-9])$/.exec(e.code);
        if (m) { const cs = [...document.querySelectorAll('#build .tab')]; const b = cs[+m[1] - 1]; if (b) { ui.cat = b.dataset.act.split(':')[1]; ui.timer = 0; } } else this.moreKeys(e);
      }
    }
  },
  moreKeys() {},

  toggleTool(kind) { const t = this.view.tool; this.setTool(t && t.kind === kind ? null : { kind }); },
  toggleOverlay(k) { this.view.overlay = this.view.overlay === k ? null : k; this.ui.timer = 0; },
  togglePause() { this.paused = !this.paused; this.ui.timer = 0; },
  goHome() { const h = this.map.hub; if (h) { this.view.cam.x = h.x + h.w / 2; this.view.cam.y = h.y + h.h / 2; } },
  rotate() {
    const t = this.view.tool;
    if (!t) return;
    if (t.kind === 'build') t.rot = (t.rot + 1) % 4; else if (t.kind === 'paste') t.bp = this.clip = Blueprint.turn(t.bp);
    this.hoverChanged(true);
  },
  pipette() {
    const e = this.view.hover || (this.view.sel.size === 1 ? this.map.ents.get([...this.view.sel][0]) : null);
    if (!e || e.d.cat === 'none') { this.setTool(null); return; }
    const o = Blueprint.ent(e);
    this.setTool({ kind: 'build', type: e.type, rot: e.rot, tier: o.tier, recipe: o.recipe, clock: o.clock, slots: o.slots, data: o.data });
  },
  copySelection() {
    const ids = this.view.sel;
    if (!ids.size) { this.toggleTool('copy'); return; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const id of ids) { const e = this.map.ents.get(id); x0 = Math.min(x0, e.x); y0 = Math.min(y0, e.y); x1 = Math.max(x1, e.x + e.w - 1); y1 = Math.max(y1, e.y + e.h - 1); }
    const bp = Blueprint.capture(this.map, x0 - 1, y0 - 1, x1 + 1, y1 + 1);
    if (!bp || !bp.ents.length) return;
    bp.ents = bp.ents.filter(e => ids.has(e.id));
    bp.lines = bp.lines.filter(l => (!l.from || !l.from.m || ids.has(l.from.m)) && (!l.to || !l.to.m || ids.has(l.to.m)));
    this.clip = bp; this.setTool({ kind: 'paste', bp });
  },
  pasteClip() { if (this.clip) this.setTool({ kind: 'paste', bp: this.clip }); else this.ui.toast('Copy something first'); },

  removeSelection() {
    const v = this.view;
    if (!v.sel.size && !v.selSeg && !v.selLink) return;
    this.mark();
    for (const id of [...v.sel]) this.sim.remove(id);
    if (v.selSeg) this.sim.removeSeg(this.map, v.selSeg);
    if (v.selLink) this.sim.removeLink(v.selLink);
    this.dropDead(); SFX.play('remove'); this.hoverChanged(true); this.ui.timer = 0;
  },

  goto(e) {
    if (!e) return;
    if (e.map !== this.map) this.view.setMap(e.map);
    this.view.cam.x = e.x + e.w / 2; this.view.cam.y = e.y + e.h / 2;
    this.view.cam.z = Math.max(this.view.cam.z, 14);
    this.deselect(); this.view.sel.add(e.id);
  },

  onClose() { this.last = performance.now(); },
  input(k, v) {
    const e = this.map.ents.get([...this.view.sel][0]);
    if (k === 'clock' && e) { this.sim.setClock(e, v / 100); this.ui.timer = 0; }
  },

  // ---------------- buttons ----------------
  action(a, x, y, ev) {
    const s = this.sim, v = this.view, ui = this.ui, m = this.map;
    const e = v.sel.size === 1 ? m.ents.get([...v.sel][0]) : null, seg = v.selSeg ? m.segs.get(v.selSeg) : null;
    SFX.play('click');
    switch (a) {
      case 'speed': this.speed = +x; this.paused = false; break;
      case 'pause': this.togglePause(); break;
      case 'overlay': this.toggleOverlay(x); break;
      case 'menu': ui.showMenu(); break;
      case 'close': ui.close(); break;
      case 'tech': ui.showTech(); break;
      case 'stats': ui.showStats(); break;
      case 'node': ui.showTech(x); break;
      case 'find': ui.showTech(x); break;
      case 'research': if (s.startResearch(x)) ui.showTech(x); break;
      case 'cat': ui.cat = x; break;
      case 'pick': this.setTool(v.tool && v.tool.type === x ? null : { kind: 'build', type: x, rot: 0 }); break;
      case 'tool': this.toggleTool(x); break;
      case 'undo': this.undo(false); break;
      case 'goto': this.goto(s.ent(+x)); break;
      case 'cycle': { const g = ui.troubleIds[x]; if (g) { ui.attention = (ui.attention + 1) % g.ids.length; this.goto(s.ent(g.ids[ui.attention])); } break; }
      case 'recipe': if (e) { this.mark(); s.setRecipe(e, x); } break;
      case 'upgrade': if (e) { this.mark(); s.upgrade(e, +x); } break;
      case 'cancelup': if (e) s.cancelUpgrade(e); break;
      case 'onoff': if (e) e.on = !e.on; break;
      case 'clone': this.pipette(); break;
      case 'remove': case 'lremove': this.removeSelection(); break;
      case 'copy': this.copySelection(); break;
      case 'upall': this.upgradeAll([...v.sel].map(id => m.ents.get(id)), []); break;
      case 'mode': if (e) { e.slots[+x].mode = y; s.solveIn = 0; } break;
      case 'unslot': if (e) { const q = e.slots.splice(+x, 1)[0]; m.stock[q.item] += q.n * e.mult; s.flowsChanged(e); } break;
      case 'pickslot': ui.picker = e ? e.id : null; break;
      case 'slot': if (e) { Transport.ensureSlot(s, e, x, 'request'); ui.picker = null; } break;
      case 'link': if (e) this.setTool({ kind: 'link', type: x, from: e.id }); break;
      case 'veh': { const l = s.links.get(+x), why = l && s.setVehicles(l, l.n + +y); if (why) this.fail(why); break; }
      case 'lprio': { const l = s.links.get(+x); if (l) { l.prio = l.prio > 0 ? 0 : 1; s.dirtyLinks = true; } break; }
      case 'unlink': this.mark(); s.removeLink(+x); this.dropDead(); break;
      case 'prio': if (seg) { const j = m.juncs.get(x === 'out' ? seg.from.j : seg.to.j), f = x === 'out' ? 'prioOut' : 'prioIn'; j[f] = j[f] === seg.id ? 0 : seg.id; } break;
      case 'ltier': if (seg) { this.mark(); s.upgradeSeg(m, seg, +x); } break;
      case 'lclear': if (seg) Belts.clear(m, seg); break;
      case 'mute': SFX.muted = !SFX.muted; ui.showMenu(); break;
      case 'newmoon': ui.close(); this.start(new Sim({ seed: 1 + Math.floor(Date.now() / 1000) % 1e6 })); break;
      default: this.moreActions(a, x, y, ev);
    }
    ui.timer = 0;
  },
  moreActions() {},
};

window.addEventListener('load', () => App.init());
