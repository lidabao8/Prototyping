'use strict';

// Tools, input, saves and the frame loop of the Mercury test.

const MERC_SAVE = 'longburn.mercury.v2';

class MercApp {
  constructor() {
    this.sim = this.load() || new Merc();
    this.speed = 1; this.overlay = ''; this.tool = null; this.selected = 0; this.hover = 0; this.held = false;
    this.drag = null; this.spec = null; this.mouse = [0, 0]; this.over = false; this.owed = 0; this.saved = 0; this.found = 0;
    this.view = new MercView(MercUI.$('view'), this.sim);
    MercUI.init(this); this.input();
    if (this.sim.time < 0.5) { const s = this.sim; this.view.lookAt([Math.cos(0.7), 0.25, Math.sin(0.7)]); if (s) MercUI.intro(); }
    this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }

  // ---------------- saves ----------------
  read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  write(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  load() { try { const t = this.read(MERC_SAVE); return t ? Merc.unpack(JSON.parse(t)) : null; } catch (e) { return null; } }
  save() { this.saved = performance.now(); if (!this.write(MERC_SAVE, JSON.stringify(this.sim.pack())) && !this.warned) { this.warned = true; MercUI.say('This browser does not let the game save', 'bad'); } }

  // ---------------- what the panels ask for ----------------
  setSpeed(v) { this.speed = v; if (v) this.was = v; }
  setOverlay(v) { this.overlay = this.overlay === v ? '' : v; }
  setTool(k) { if (k && WORKS[k].stage > this.sim.stage) { MercUI.say(`${WORKS[k].name} opens with stage ${WORKS[k].stage + 1}, ${STAGES[WORKS[k].stage].name}`); return; } this.tool = k; this.drag = null; this.spec = null; if (k) { this.selected = 0; if (this.view.look() === 'sun') this.view.goto('mercury'); } MercUI.$('view').classList.toggle('aim', !!k); if (!k) MercUI.tip(''); }
  toggleSun() { this.setTool(null); this.view.goto(this.view.look() === 'sun' ? 'mercury' : 'sun'); }
  act(what, v) {
    const s = this.sim;
    if (what === 'close') { MercUI.close(); }
    else if (what === 'sun') { MercUI.close(); this.view.goto('sun'); }
    else if (what === 'quality') { MercGfx.preset(v); MercUI.menu(); }
    else if (what === 'gfx') { MercUI.close(); MercGfx.open(this.view); }
    else if (what === 'advance') { const r = s.advance(v); if (r.err) MercUI.say(r.err, 'bad'); MercUI.advances(); }
    else if (what === 'restart') { this.sim = new Merc(); this.view.setSim(this.sim); this.selected = 0; this.setTool(null); this.save(); MercUI.close(); MercUI.intro(); }
    else if (what === 'remove' && this.selected) { const r = s.remove(this.selected); if (!r.err) MercUI.say(`${U.num(r.back)} Pt of metal came back`); this.selected = 0; }
    else if (what === 'upgrade') { const r = s.upgrade(this.selected); if (r.err) MercUI.say(r.err, 'bad'); }
    else if (what.startsWith('find:')) { const L = s.works.filter(w => w.state === what.slice(5)); if (L.length) { const w = L[this.found++ % L.length]; this.selected = w.id; if (this.view.look() === 'sun') this.view.goto('mercury'); this.view.lookAt(s.middle(w)); } }
  }

  // ---------------- drawing on the planet ----------------
  // what the pointer would build now
  aim(px, py) {
    const k = this.tool, d = WORKS[k], hit = d.geom === 'hung' ? this.view.pickRing(px, py, this.sim) : null;
    if (d.geom === 'hung') return hit ? { type: k, ring: hit.ring, ang: hit.ang } : null;
    const at = this.view.pick(px, py).dir, a = this.drag && this.drag.dir;
    if (d.geom === 'disc') { const p = a || at; if (!p) return null; let r = a && at ? V3.angle(a, at) : 0; if (!a || r < 1.5 * DEG) r = d.size.by * DEG; return { type: k, p, a: U.clamp(r, d.size.min * DEG, d.size.max * DEG) }; }
    if (d.geom === 'arc') {
      if (!a) { if (!at) return null; const t = this.guide(at); return { type: k, p: V3.norm(V3.mad(at, 1, t, -0.2)), q: V3.norm(V3.mad(at, 1, t, 0.2)), idle: true }; }
      if (!at || V3.angle(a, at) < 1.5 * DEG) return this.spec;
      const max = d.size.max * DEG, w = V3.angle(a, at); let p = a, q = w > max ? V3.slerp(a, at, max / w) : at;
      if (k === 'splitter') [p, q] = this.snap(p, q);
      return { type: k, p, q };
    }
    // a ring runs through the point and the way the pointer is dragged
    const p = a || at; if (!p) return null;
    const t = a && at && V3.angle(a, at) > 3 * DEG ? at : V3.norm(V3.mad(p, 1, this.east(p), 0.5));
    const c = V3.cross(p, t); return Math.hypot(...c) < 1e-3 ? null : { type: k, axis: V3.norm(c), from: p };
  }
  east(p) { const c = V3.cross([0, 1, 0], p); return Math.hypot(...c) < 0.05 ? [1, 0, 0] : V3.norm(c); }
  // before dragging, a splitter lies along the nearest ring
  guide(p) { if (this.tool === 'splitter') { const R = this.sim.rings().sort((a, b) => Math.abs(V3.dot(a.axis, p)) - Math.abs(V3.dot(b.axis, p)))[0]; if (R) return V3.norm(V3.cross(R.axis, p)); } return this.east(p); }
  // splitters settle under a ring when both ends are close to it
  snap(p, q) {
    for (const R of this.sim.rings()) if (Math.abs(V3.dot(R.axis, p)) < 0.14 && Math.abs(V3.dot(R.axis, q)) < 0.14) { const f = (v) => V3.norm(V3.mad(v, 1, R.axis, -V3.dot(v, R.axis))); return [f(p), f(q)]; }
    return [p, q];
  }
  preview() {
    if (!this.tool || !this.over || this.view.look() === 'sun') { this.spec = null; this.state = ''; return; }
    const [x, y] = this.mouse, d = WORKS[this.tool]; this.spec = this.aim(x, y);
    if (!this.spec) { this.state = 'bad'; MercUI.tip(d.geom === 'hung' ? (this.sim.rings().length ? 'Point at an orbital ring' : 'Build an orbital ring first') : '', x, y); return; }
    const c = this.sim.check(this.spec), poor = c.cost > this.sim.stock;
    this.state = c.err ? 'bad' : c.warn ? 'warn' : 'ok';
    MercUI.tip(`<b>${d.name}, ${U.num(c.cost)} Pt</b>${c.err ? `<br><span class="bad">${c.err}</span>` : `${c.note ? '<br>' + c.note : ''}${c.warn ? `<br><span class="warn">${c.warn}</span>` : ''}${poor ? '<br><span class="dim">Will be built as metal comes in</span>' : ''}`}${!this.drag && (d.size || d.geom === 'ring') ? `<br><span class="dim">Drag ${d.geom === 'disc' ? 'outward to size it' : d.geom === 'arc' ? 'to draw it' : 'to aim it'}</span>` : ''}`, x, y);
  }
  finish() {
    const s = this.spec; this.drag = null;
    if (!s) return;
    const r = this.sim.place({ ...s, idle: undefined });
    if (r.err) { MercUI.say(r.err, 'bad'); return; }
    this.refresh = 0;
    if (!this.shift && WORKS[r.type].geom !== 'disc' && WORKS[r.type].geom !== 'hung') this.setTool(null);
  }

  input() {
    const c = MercUI.$('view');
    let mode = '', from = [0, 0], moved = 0;
    const at = (e) => { this.mouse = [e.clientX, e.clientY]; this.shift = e.shiftKey; };
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('pointerdown', e => {
      at(e); from = [e.clientX, e.clientY]; moved = 0; c.focus({ preventScroll: true });
      try { c.setPointerCapture(e.pointerId); } catch (x) { /* the pointer is already gone */ }
      if (e.button === 0 && this.tool && this.view.look() !== 'sun') { mode = 'build'; const p = this.view.pick(e.clientX, e.clientY); this.drag = { dir: p.dir }; if (!p.dir && WORKS[this.tool].geom !== 'hung') { this.drag = null; mode = 'turn'; } }
      else mode = e.button === 0 ? 'turn' : 'tilt';
    });
    c.addEventListener('pointermove', e => {
      const dx = e.clientX - from[0], dy = e.clientY - from[1]; at(e); this.over = true;
      if (mode === 'turn' || mode === 'tilt') { moved += Math.abs(dx) + Math.abs(dy); if (moved > 4) { if (mode === 'turn') this.view.drag(dx, dy); else this.view.turn(dx, dy); } }
      from = [e.clientX, e.clientY];
    });
    const up = (e) => {
      if (mode === 'build') { at(e); this.preview(); this.finish(); }
      else if (mode === 'turn' && moved <= 4 && this.view.look() !== 'sun') this.selected = this.view.pick(e.clientX, e.clientY).id || 0;
      else if (mode === 'tilt' && moved <= 4) this.setTool(null);
      mode = '';
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { mode = ''; this.drag = null; });
    c.addEventListener('pointerleave', () => { if (!mode) { this.over = false; if (this.tool) MercUI.tip(''); } });
    c.addEventListener('wheel', e => { e.preventDefault(); this.view.zoom(Math.exp(U.clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * 0.0016), e.clientX, e.clientY); }, { passive: false });
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(), sheet = !MercUI.$('sheet').classList.contains('hidden');
      if (k === 'escape') { if (sheet) MercUI.close(); else if (this.tool) this.setTool(null); else if (this.selected) this.selected = 0; else MercUI.menu(); return; }
      if (sheet) return;
      if (k === ' ') { e.preventDefault(); this.setSpeed(this.speed ? 0 : this.was || 1); }
      else if (k === 'tab') { if (document.activeElement === c || document.activeElement === document.body) { e.preventDefault(); this.toggleSun(); } }
      else if (k === 'delete' || k === 'backspace') this.act('remove');
      else if (k === 'a') MercUI.advances();
      else if (k === 'm') this.setOverlay('metal'); else if (k === 'h') this.setOverlay('heat');
      else if (k >= '0' && k <= '9') this.setTool(WORK_KEYS[(+k + 9) % 10]);
    });
    addEventListener('beforeunload', () => this.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.save(); });
  }

  // ---------------- news ----------------
  news() {
    const s = this.sim;
    for (const e of s.events.splice(0)) {
      const n = e.work ? WORKS[e.work].name : '';
      if (e.type === 'built' && ['ring', 'splitter', 'track'].includes(e.work)) MercUI.say(`${n} finished`);
      if (e.type === 'advance') MercUI.say(`${e.name}: in use everywhere`, 'good');
      if (e.type === 'stage' && STAGES[e.stage]) MercUI.say(`Stage ${e.stage + 1}: ${STAGES[e.stage].name}.${e.open.length ? ` New: ${e.open.join(', ').toLowerCase()}` : ''}`, 'good');
      if (e.type === 'broken') { MercUI.say('Mercury is coming apart. Your works hold on to what is left'); this.view.shake(1); }
      if (e.type === 'engine' || e.type === 'gone') { this.view.shake(0.6); MercUI.result(e.type); this.save(); }
    }
    if (this.selected && !s.work(this.selected)) this.selected = 0;
  }

  loop(now) {
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.25, (now - this.last) / 1000); this.last = now;
    if (!this.held && this.speed) {
      this.owed = Math.min(1.2, this.owed + dt * this.speed);
      const t0 = performance.now(); while (this.owed >= 0.1) { this.sim.tick(0.1); this.owed -= 0.1; if (performance.now() - t0 > 14) { this.owed = Math.min(this.owed, 0.3); break; } }
    }
    this.news(); this.preview();
    this.hover = !this.tool && this.over && now - (this.hoverAt || 0) > 90 ? (this.hoverAt = now, this.view.look() === 'sun' ? 0 : this.view.pick(this.mouse[0], this.mouse[1]).id || 0) : this.tool ? 0 : this.hover;
    this.view.frame(this.sim, { dt, overlay: this.overlay, selected: this.selected, hover: this.hover, ghost: this.spec, ghostState: this.state });
    if (now - (this.refresh || 0) > 180) { this.refresh = now; MercUI.update(); }
    if (now - this.saved > 20000) this.save();
  }
}

let mercApp;
try { mercApp = new MercApp(); } catch (e) {
  const f = document.getElementById('fail'); f.classList.remove('hidden');
  for (const id of ['mtop', 'goal', 'side', 'flow', 'build']) document.getElementById(id).classList.add('hidden');
  f.innerHTML = '<div><h2>Mercury could not be drawn</h2><p class="dim"></p></div>'; f.querySelector('p').textContent = e.message; console.error(e);
}
