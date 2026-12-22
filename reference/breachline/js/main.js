'use strict';

const App = {
  game: null,
  speed: 1,
  paused: false,
  last: 0,
  keys: {},
  lastSquadKey: { i: -1, t: 0 },

  init() {
    this.canvas = $('#canvas');
    this.renderer = new Renderer(this.canvas);
    this.ui = new UI(this);
    window.addEventListener('resize', () => this.renderer.resize());
    this.renderer.resize();
    this.bindInput();
    this.bindHud();
    this.start(0, 'normal', true); // live battlefield behind the title screen
    this.ui.showTitle();
    requestAnimationFrame((t) => this.loop(t));
  },

  start(mapIndex, diff, silent) {
    this.game = new Game(mapIndex, diff);
    this.renderer.setGame(this.game);
    this.renderer.armed = null;
    this.renderer.amove = false;
    this.paused = false;
    $('#pause-overlay').classList.remove('show');
    this.game.events.length = 0;
    this.ui.refresh();
    if (!silent) SFX.init();
  },

  launch() {
    if (this.game.launch()) { SFX.play('launch'); this.ui.refresh(); }
  },

  armAbility(k) {
    const g = this.game;
    if (g.phase !== 'assault' || !(g.charges[k] > 0)) return;
    this.renderer.armed = this.renderer.armed === k ? null : k;
    this.renderer.amove = false;
    this.ui.renderCard();
  },

  selectSquad(i, add) {
    const g = this.game;
    const members = g.alive().filter(u => u.squad === i);
    const now = performance.now();
    // pressing the same squad twice quickly jumps the camera to it
    if (this.lastSquadKey.i === i && now - this.lastSquadKey.t < 350 && members.length) {
      const c = g.centroidOf(members);
      this.renderer.centerOn(c.x, c.y);
    }
    this.lastSquadKey = { i, t: now };
    if (!add) g.selection.clear();
    for (const u of members) g.selection.add(u.id);
    if (g.phase === 'plan') g.activeSquad = i;
    this.selectionChanged();
  },

  selectionChanged() {
    if (!this.game.selection.size) this.renderer.amove = false;
    if (this.game.phase === 'plan') this.ui.refresh(); else this.ui.renderSelection();
  },

  setFormation(f) {
    this.game.setFormation(f, this.game.selectedUnits());
    this.ui.renderCard();
  },

  // command-card / hotkey actions
  command(id) {
    const g = this.game, sel = g.selectedUnits();
    if (id === 'amove') { if (sel.length) { this.renderer.amove = !this.renderer.amove; this.renderer.armed = null; } }
    else if (id === 'hold') g.commandHold(sel);
    else if (id === 'stop') g.commandStop(sel);
    else if (id === 'assault') g.commandAssault(sel);
    else if (id === 'retreat') g.commandRetreat(sel);
    else if (id === 'clear') g.clearRoutes(sel);
    else if (id === 'scrap') g.scrapUnits(sel);
    if (g.phase === 'plan') this.ui.refresh(); else this.ui.renderSelection();
  },

  setSpeed(s) {
    this.speed = U.clamp(s, 1, 3);
    document.querySelectorAll('.spd').forEach(b => b.classList.toggle('on', +b.dataset.speed === this.speed));
  },

  togglePause() {
    if (!this.game || this.game.phase !== 'assault') return;
    this.paused = !this.paused;
    $('#pause-overlay').classList.toggle('show', this.paused);
    $('#btn-pause').classList.toggle('on', this.paused);
  },

  toggleThreat() {
    this.renderer.showThreat = !this.renderer.showThreat;
    $('#btn-threat').classList.toggle('on', this.renderer.showThreat);
  },

  bindHud() {
    document.querySelectorAll('.spd').forEach(b => b.addEventListener('click', () => this.setSpeed(+b.dataset.speed)));
    $('#btn-pause').addEventListener('click', () => this.togglePause());
    $('#btn-threat').addEventListener('click', () => this.toggleThreat());
    $('#btn-mute').addEventListener('click', () => { SFX.init(); SFX.muted = !SFX.muted; $('#btn-mute').classList.toggle('on', !SFX.muted); });
    $('#btn-mute').classList.add('on');
    $('#btn-help').addEventListener('click', () => this.ui.showHelp());
    $('#btn-menu').addEventListener('click', () => this.ui.showTitle());
    // minimap: click or drag to look around
    const mm = $('#minimap');
    let dragging = false;
    const look = (e) => {
      const b = mm.getBoundingClientRect();
      this.renderer.centerOn((e.clientX - b.left) / b.width * WORLD_W, (e.clientY - b.top) / b.height * WORLD_H);
    };
    mm.addEventListener('mousedown', (e) => { dragging = true; look(e); });
    window.addEventListener('mousemove', (e) => { if (dragging) look(e); });
    window.addEventListener('mouseup', () => { dragging = false; });
  },

  modalOpen() { return !this.ui.modal.classList.contains('hidden'); },

  // ---------------------------------------------------------------------
  // Mouse (trackpad friendly — everything is left-click):
  //   nothing selected:  drag = box-select, click = select unit
  //   units selected:    click ground = move, click enemy = focus attack,
  //                      drag = route, click own unit = select it
  //   Q then click/drag: attack-move
  //   plan phase:        drag a unit inside the deployment zone = rearrange
  //   Option + drag:     box-select at any time
  // ---------------------------------------------------------------------
  bindInput() {
    const c = this.canvas, r = this.renderer;
    let drag = null, lastClick = 0, lastClickId = null;
    const local = (e) => { const b = c.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };

    c.addEventListener('contextmenu', (e) => { e.preventDefault(); r.armed = null; r.amove = false; this.ui.renderCard(); });
    c.addEventListener('mousedown', (e) => {
      const g = this.game;
      if (!g || this.modalOpen() || e.button !== 0) return;
      const p = local(e), w = r.toWorld(p.x, p.y);
      if (r.armed) { drag = { kind: 'cast', start: p }; return; }
      const u = r.pickUnit(w.x, w.y);
      const live = g.phase === 'plan' || g.phase === 'assault';
      let kind;
      if (e.altKey) kind = 'box';
      else if (u && !r.amove && g.phase === 'plan' && u.x < g.def.deployX) kind = 'arrange';
      else if (u && !r.amove) kind = 'unit';
      else if (g.selection.size && live) kind = 'command';
      else kind = 'box';
      drag = { kind, start: p, last: p, unit: u, moved: false, pts: [w], grabbed: false };
      if (kind === 'arrange' && !g.selection.has(u.id)) {
        if (!e.shiftKey) g.selection.clear();
        g.selection.add(u.id);
        drag.grabbed = true;
        this.selectionChanged();
      }
    });
    window.addEventListener('mousemove', (e) => {
      const g = this.game;
      const p = local(e);
      r.mouse.x = p.x; r.mouse.y = p.y;
      const b = c.getBoundingClientRect();
      r.mouse.inside = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
      if (drag && g) {
        if (!drag.moved && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) drag.moved = true;
        if (drag.moved) {
          if (drag.kind === 'box' || drag.kind === 'unit') {
            drag.kind = 'box';
            r.box = { x0: drag.start.x, y0: drag.start.y, x1: p.x, y1: p.y };
          } else if (drag.kind === 'arrange') {
            const a = r.toWorld(drag.last.x, drag.last.y), w = r.toWorld(p.x, p.y);
            g.moveHomes(g.selectedUnits(), w.x - a.x, w.y - a.y);
            drag.last = p;
          } else if (drag.kind === 'command') {
            const w = r.toWorld(p.x, p.y), l = drag.pts[drag.pts.length - 1];
            if (U.dist(l.x, l.y, w.x, w.y) > 10) drag.pts.push(w);
            r.drawPath = drag.pts;
          }
        }
      }
      this.updateHover();
    });
    window.addEventListener('mouseup', (e) => {
      const g = this.game;
      if (e.button !== 0 || !drag || !g) return;
      const d = drag;
      drag = null; r.box = null; r.drawPath = null;
      if (this.modalOpen()) return;
      const p = local(e), w = r.toWorld(p.x, p.y);
      const sel = g.selectedUnits();
      if (d.kind === 'cast') {
        if (r.mouse.inside && g.useAbility(r.armed, w.x, w.y)) { r.armed = null; this.ui.renderCard(); }
        return;
      }
      if (d.kind === 'box') {
        if (d.moved) {
          const a = r.toWorld(Math.min(d.start.x, p.x), Math.min(d.start.y, p.y));
          const b2 = r.toWorld(Math.max(d.start.x, p.x), Math.max(d.start.y, p.y));
          if (!e.shiftKey) g.selection.clear();
          for (const u of g.alive()) if (u.x >= a.x - u.def.size && u.x <= b2.x + u.def.size && u.y >= a.y - u.def.size && u.y <= b2.y + u.def.size) g.selection.add(u.id);
        } else if (!e.shiftKey) g.selection.clear();
        SFX.play('click');
        this.selectionChanged();
        return;
      }
      if (d.kind === 'arrange' && d.moved) { g.settleHomes(); SFX.play('click'); this.ui.refresh(); return; }
      if (d.kind === 'unit' || d.kind === 'arrange') {
        if (d.grabbed) return;
        const u = d.unit, now = performance.now();
        if (now - lastClick < 320 && lastClickId === u.id) {
          // double-click: every unit of that type on screen (SC2)
          if (!e.shiftKey) g.selection.clear();
          const a = r.toWorld(0, 0), b2 = r.toWorld(r.cw, r.ch);
          for (const o of g.alive()) if (o.type === u.type && o.x >= a.x && o.x <= b2.x && o.y >= a.y && o.y <= b2.y) g.selection.add(o.id);
        } else if (e.shiftKey) g.selection.has(u.id) ? g.selection.delete(u.id) : g.selection.add(u.id);
        else { g.selection.clear(); g.selection.add(u.id); }
        lastClick = now; lastClickId = u.id;
        SFX.play('click');
        this.selectionChanged();
        return;
      }
      if (d.kind === 'command' && sel.length) {
        const kind = r.amove ? 'amove' : 'move';
        if (d.moved && d.pts.length >= 2) g.commandPath(sel, simplifyPath(d.pts, 14), e.shiftKey, kind);
        else {
          const s = r.amove ? null : r.pickStruct(w.x, w.y);
          if (s && s.kind !== 'mine') g.commandAttack(sel, s, e.shiftKey);
          else g.commandMove(sel, w.x, w.y, e.shiftKey, kind);
        }
        if (!e.shiftKey) r.amove = false;
        SFX.play('click');
        if (g.phase === 'plan') this.ui.refresh(); else this.ui.renderSelection();
      }
    });
    c.addEventListener('mouseleave', () => { r.hover = null; this.ui.showTip(null); });
    // trackpad: two-finger scroll pans, pinch (ctrl+wheel) zooms; notched mouse wheel zooms
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      const p = local(e);
      const notched = e.deltaMode === 1 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY));
      if (e.ctrlKey) r.zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.012));
      else if (notched) r.zoomAt(p.x, p.y, e.deltaY < 0 ? 1.15 : 1 / 1.15);
      else r.pan(-e.deltaX, -e.deltaY);
    }, { passive: false });

    window.addEventListener('blur', () => { this.keys = {}; });
    window.addEventListener('keydown', (e) => {
      const g = this.game;
      if (e.metaKey || e.ctrlKey) return; // leave browser shortcuts alone
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if (!g) return;
      if (this.modalOpen()) {
        if (k === 'enter') { const b = this.ui.modalBox.querySelector('.launch'); if (b) b.click(); }
        else if (k === 'escape') { const b = this.ui.modalBox.querySelector('[data-close]'); if (b) b.click(); }
        return;
      }
      const sel = g.selectedUnits();
      const digit = /^Digit([1-5])$/.exec(e.code);
      if (digit) {
        const i = +digit[1] - 1;
        if (e.shiftKey) { g.assignSquad(sel, i); g.activeSquad = i; this.selectionChanged(); }
        else this.selectSquad(i, false);
        return;
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { e.preventDefault(); return; }
      const ab = ABILITY_ORDER.find(a => ABILITIES[a].key === k);
      if (k === ' ') { e.preventDefault(); this.togglePause(); }
      else if (k === 'escape') {
        if (this.renderer.armed || this.renderer.amove) { this.renderer.armed = null; this.renderer.amove = false; this.ui.renderCard(); }
        else { g.selection.clear(); this.selectionChanged(); }
      }
      else if (k === 'tab') { e.preventDefault(); for (const u of g.alive()) g.selection.add(u.id); this.selectionChanged(); }
      else if (k === 'q') { this.command('amove'); }
      else if (k === 'e' || k === 'h') this.command('hold');
      else if (k === 'x') this.command('stop');
      else if (k === 'g') this.command('assault');
      else if (k === 'r') this.command('retreat');
      else if (k === 'f') { const i = FORMATION_ORDER.indexOf(g.formation); this.setFormation(FORMATION_ORDER[(i + 1) % FORMATION_ORDER.length]); }
      else if (ab) this.armAbility(ab);
      else if (k === 't') this.toggleThreat();
      else if (k === '[') this.setSpeed(this.speed - 1);
      else if (k === ']') this.setSpeed(this.speed + 1);
      else if (k === '=' || k === '+') this.renderer.zoomAt(this.renderer.cw / 2, this.renderer.ch / 2, 1.2);
      else if (k === '-' || k === '_') this.renderer.zoomAt(this.renderer.cw / 2, this.renderer.ch / 2, 1 / 1.2);
      else if (k === 'enter' && g.phase === 'plan') this.launch();
      else if ((k === 'delete' || k === 'backspace') && g.phase === 'plan') { e.preventDefault(); this.command('clear'); }
    });
    window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
  },

  updateHover() {
    const g = this.game, r = this.renderer;
    if (!g || !r.mouse.inside || r.box || r.drawPath) { r.hover = null; this.ui.showTip(null); return; }
    const w = r.toWorld(r.mouse.x, r.mouse.y);
    r.hoverUnit = r.pickUnit(w.x, w.y);
    r.hover = r.hoverUnit ? null : r.pickStruct(w.x, w.y);
    const hasSel = g.selection.size > 0;
    const arrange = r.hoverUnit && g.phase === 'plan' && r.hoverUnit.x < g.def.deployX;
    this.canvas.style.cursor = r.armed || r.amove ? 'crosshair' : arrange ? 'grab' : r.hoverUnit ? 'pointer'
      : (r.hover && hasSel) ? 'crosshair' : hasSel && (g.phase === 'plan' || g.phase === 'assault') ? 'cell' : 'default';
    this.ui.showTip(r.armed ? null : r.hover, r.mouse.x, r.mouse.y);
  },

  loop(ts) {
    const dt = Math.min(0.05, (ts - (this.last || ts)) / 1000);
    this.last = ts;
    const g = this.game;
    if (g) {
      // WASD / arrow camera
      if (!this.modalOpen()) {
        const pan = 650 * dt, k = this.keys;
        let px = 0, py = 0;
        if (k.a || k.arrowleft) px += pan;
        if (k.d || k.arrowright) px -= pan;
        if (k.w || k.arrowup) py += pan;
        if (k.s || k.arrowdown) py -= pan;
        if (px || py) this.renderer.pan(px, py);
      }
      if (g.phase === 'assault' && !this.paused) {
        const total = dt * this.speed;
        const n = Math.ceil(total / 0.02);
        for (let i = 0; i < n; i++) g.update(total / n);
      } else if (g.phase !== 'assault') {
        g.update(dt);
      }
      this.drainEvents();
      if (this.renderer.hover) this.updateHover();
      this.renderer.draw();
      this.ui.frame(dt);
    }
    requestAnimationFrame((t) => this.loop(t));
  },

  drainEvents() {
    const g = this.game;
    let army = false, phase = false, log = false, charges = false, orders = false;
    for (const ev of g.events) {
      if (ev.type === 'sfx') { if (!this.modalOpen() || g.phase === 'assault') SFX.play(ev.data); }
      else if (ev.type === 'phase') phase = true;
      else if (ev.type === 'army' || ev.type === 'credits') army = true;
      else if (ev.type === 'orders') orders = true;
      else if (ev.type === 'log') log = true;
      else if (ev.type === 'charges') charges = true;
    }
    g.events.length = 0;
    if (phase) {
      this.renderer.armed = null;
      this.renderer.amove = false;
      this.paused = false;
      $('#pause-overlay').classList.remove('show');
      $('#btn-pause').classList.remove('on');
      this.ui.refresh();
      if (g.phase === 'report' || g.phase === 'victory' || g.phase === 'defeat') this.ui.showReport(g.lastReport);
      return;
    }
    if (g.phase === 'plan' && (army || orders)) this.ui.refresh();
    if (log) { this.ui.renderIntel(); if (g.phase === 'assault') SFX.play('alert'); }
    if (g.phase === 'assault') {
      if (charges) this.ui.renderCard();
      if (army || orders) this.ui.renderSelection();
    }
  },
};

// Ramer–Douglas–Peucker simplification for hand-drawn routes
function simplifyPath(pts, eps) {
  if (pts.length < 3) return pts.slice();
  let idx = -1, md = 0;
  const a = pts[0], b = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = U.segDist(pts[i].x, pts[i].y, a.x, a.y, b.x, b.y);
    if (d > md) { md = d; idx = i; }
  }
  if (md <= eps) return [a, b];
  const l = simplifyPath(pts.slice(0, idx + 1), eps), r = simplifyPath(pts.slice(idx), eps);
  return l.slice(0, -1).concat(r);
}

window.addEventListener('DOMContentLoaded', () => App.init());
