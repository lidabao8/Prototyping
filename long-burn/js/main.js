'use strict';

const App = {
  sim: null, view: null, ui: null,
  speed: 1, paused: false, started: false, last: 0, acc: 0,
  keys: {}, undoStack: [], redoStack: [], clip: null,
  space: null, fade: null, burn: null, novaT: undefined, saveIn: 30, debug: /[?&]debug/.test(location.search),

  init() {
    this.canvas = $('#canvas');
    this.recallGfx();
    try { this.view = new MapView(this.canvas, this); } catch (e) { console.error(e); this.noGraphics(e); return; }
    this.useGfx();
    this.ui = new UI(this);
    this.spaceView = new SpaceView(this);
    window.addEventListener('resize', () => this.view.resize());
    this.view.resize();
    SFX.recall();
    this.watch(); this.load().then(() => { this.bindInput(); this.boot(); $('#loading').classList.add('done'); requestAnimationFrame((t) => { this.last = t; this.loop(t); }); }).catch((e) => { console.error(e); this.noGraphics(e); });
  },
  // make every model and picture before the game opens, so nothing stalls later
  async load() {
    const L = Object.keys(MODELS), M = Object.keys(MACHINES), n = L.length + M.length, rest = () => new Promise((f) => setTimeout(f, 0)); let k = 0, t = performance.now();
    const step = async (what) => { k++; if (performance.now() - t < 30) return; $('#loadbar').style.width = (k / n * 100).toFixed(1) + '%'; $('#loadnote').textContent = what; await rest(); t = performance.now(); };
    for (const q of L) { const m = Models.get(q); Models.geo(m, 1); await step('Making the models'); }
    const I = Icons.begin(this.view.stage.r); for (const q of M) { Art.models[q] = I.one(q); await step('Taking the pictures'); } I.end();
  },

  // ---------------- graphics settings ----------------
  GFX_KEY: 'longburn.gfx', gfx: { q: 'high', day: 0, auto: true, set: {} }, // set: choices that differ from the ready-made quality q
  recallGfx() { const g = this.gfx; try { Object.assign(g, JSON.parse(localStorage.getItem(this.GFX_KEY)) || {}); } catch (e) { /* default */ } if (!QUALITY[g.q]) g.q = 'high'; if (!g.set || typeof g.set !== 'object') g.set = {}; Tex.N = Gfx.choose(g.q, g.set).tex; },
  useGfx() {
    const q = Gfx.resolve(this.gfx.q, this.gfx.set), v = this.view; Cosmos.still = !!this.gfx.day; v.stage.setQuality(q); v.stage.scale = 1; this.pace = { sum: 0, n: 0, wait: 6, good: 0 }; CAMERA.smooth = q.smooth; CAMERA.turn = q.turn; FOV = q.fov; v.tan = Math.tan(FOV * Math.PI / 360); $('#fps').classList.toggle('hidden', !q.fps);
    // textures take a few seconds, so let the page show the new choice first
    if (q.tex !== Tex.N) { this.ui.toast('Making the textures. This takes a moment'); clearTimeout(this.texT); this.texT = setTimeout(() => { Mat.remake(Gfx.resolve(this.gfx.q, this.gfx.set).tex); this.onClose(); }, 120); }
  },
  keepGfx() { try { localStorage.setItem(this.GFX_KEY, JSON.stringify(this.gfx)); } catch (e) { /* not kept */ } this.useGfx(); },
  // a ready-made quality clears the player's own changes to the picture, but not to the camera
  setGfx(q) { const own = this.gfx.set; this.gfx.q = q; this.gfx.auto = false; this.gfx.set = {}; for (const [k] of Gfx.GROUPS.find((g) => g[0] === 'Camera')[1]) if (own[k] !== undefined) this.gfx.set[k] = own[k]; this.keepGfx(); },
  setOption(k, v) {
    if (k === 'day') this.gfx.day = +v; else { const d = Gfx.all.find((q) => q[0] === k), c = d && d[2].find((q) => String(q[0]) === v); if (!c) return; if (Gfx.choose(this.gfx.q, {})[k] === c[0]) delete this.gfx.set[k]; else this.gfx.set[k] = c[0]; this.gfx.auto = false; } this.keepGfx();
  },
  // keep the picture smooth: fewer pixels first, then a lower quality unless one was chosen
  keepPace(dt) {
    const p = this.pace, st = this.view.stage; if (dt <= 0 || dt >= 0.1 || document.hidden) return; p.sum += dt; if (++p.n < 50) return; const a = p.sum / p.n; p.sum = p.n = 0; this.fps = Math.round(1 / a); if (st.q.fps) $('#fps').textContent = this.fps + ' fps'; if (!st.q.dynamic) return;
    if (a > 0.0235) { p.good = 0; if (st.scale > 0.62) { st.scale = Math.max(0.6, st.scale * 0.87); p.wait = Math.min(120, p.wait * 1.7); } else if (this.gfx.auto && this.gfx.q !== 'low') { const L = Object.keys(QUALITY); this.gfx.q = L[L.indexOf(this.gfx.q) - 1]; const w = p.wait; this.useGfx(); st.scale = 0.8; this.pace.wait = w; } } else if (a < 0.0178 && st.scale < 1 && ++p.good > p.wait) { p.good = 0; st.scale = Math.min(1, st.scale * 1.12); }
  },

  noGraphics(e) { let gl = '2D only'; try { const c = document.createElement('canvas'); gl = c.getContext('webgl2') ? 'WebGL 2 works' : c.getContext('webgl') ? 'WebGL 1 only' : 'no WebGL'; } catch (x) { /* no canvas */ } $('#loading').classList.add('done'); $('#modal').classList.remove('hidden'); $('#modal-box').innerHTML = '<h1>The Long Burn</h1><p class="lead">This browser could not start 3D graphics (WebGL 2). Try a current version of Chrome or Edge, and check that hardware acceleration is on in the browser settings.</p><p class="dim">' + U.esc(gl + '. ' + (e ? e.message || e : '')).slice(0, 400) + '</p>'; },

  // tell the player, once, when something in the picture fails; it is the only way to hear of it
  watch() {
    let told = false; const tell = (x) => { if (told) return; told = true; this.ui.toast('Something went wrong: ' + String(x).replace(/\s+/g, ' ').slice(0, 260), 'bad'); };
    window.addEventListener('error', (e) => tell(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); window.addEventListener('unhandledrejection', (e) => tell(e.reason && e.reason.message || e.reason));
    this.view.stage.r.debug.onShaderError = (gl, p, vs, fs) => { const m = (gl.getProgramInfoLog(p) || '') + ' ' + (gl.getShaderInfoLog(fs) || '') + ' ' + (gl.getShaderInfoLog(vs) || ''); console.error(m); tell('graphics: ' + m.trim()); };
    this.canvas.parentElement.querySelector('#world').addEventListener('webglcontextlost', (e) => { e.preventDefault(); Save.store(this.sim); this.noGraphics(new Error('The graphics card stopped. The game is saved: reload the page')); });
  },

  boot() {
    const t = Save.stored();
    let sim = null;
    if (t) try { sim = Save.parse(t); } catch (e) { console.error(e); this.ui.toast('The saved game could not be read, so this is a new one', 'bad'); }
    this.start(sim || this.fresh());
    this.ui.showTitle(!!sim);
  },
  fresh(opts) { return new Sim(Object.assign({ seed: 1 + Math.floor(Date.now() / 1000) % 1e6 }, opts)); },

  start(sim) {
    this.sim = sim;
    this.view.sim = sim;
    this.view.stage.forget(); this.view.site = null; this.view.paint = null; this.view.cams = {}; this.view.map = null; this.view.oreMap = null;
    this.space = null; this.fade = null; this.burn = null; this.novaT = undefined;
    this.view.setMap(sim.mapList.find(m => m.hub) || sim.mapList[0]);
    this.undoStack = []; this.redoStack = [];
    this.acc = 0;
    this.setTool(null);
    this.ui.refresh();
  },

  get map() { return this.view.map; },

  // ---------------- frame ----------------
  loop(t) {
    // a frame is stamped when it was due, which can be before onClose() set the clock
    const dt = U.clamp((t - this.last) / 1000 || 0, 0, 0.1);
    this.last = t;
    requestAnimationFrame((q) => this.loop(q)); // first, so one bad frame cannot stop the game
    this.frame(dt);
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
    if (this.burn) this.runBurn(dt);
    if (this.novaT !== undefined) this.runNova(dt);
    this.view.dtSim = run ? dt * this.speed : 0;
    this.view.ts += this.view.dtSim;
    this.moveCamera(dt);
    this.drain();
    this.autosave(dt);
    this.drawView(dt);
    this.listen(dt);
    this.updateTip();
    this.ui.frame(dt);
    this.keepPace(dt);
  },
  running() { return this.started && !this.paused && !this.burn && this.novaT === undefined && this.ui.screen !== 'title'; },
  drawView(dt) {
    const a = U.clamp(this.acc / TICK, 0, 1); // also while paused, or everything would hop back
    if (this.space) this.space.draw(dt, a); else this.view.draw(dt, a);
    this.drawFade(dt);
  },

  // ---------------- burn time ----------------
  forecast() {
    const st = this.sim.star, b = this.burn && this.burn.plan, F = b ? b.force : st.push;
    if (st.nova || !isFinite(st.deadline)) return null;
    return Math.hypot(F[0], F[1]) > 1 ? st.forecast(F, (b ? b.flow : st.flow) * STAR.UNIT) : st.forecast([0, 0], 0);
  },
  startBurn() {
    if (this.burn) return;
    if (!this.space) this.toSpace('sun');
    this.burn = new Burn(this.sim);
    this.paused = false;
    this.ui.timer = 0;
  },
  stopBurn(quiet) {
    const b = this.burn;
    if (!b) return;
    this.burn = null;
    b.stop();
    if (b.used && !quiet) this.ui.toast(`Back to build time. The Sun has moved ${U.dist_m(this.sim.star.moved())}`);
    this.ui.timer = 0;
  },
  runBurn(dt) {
    const b = this.burn;
    if (!b.plan) {
      if (!b.work(16)) return;
      if (b.plan.after < 1) { this.burn = null; this.fail(b.plan.why[0] || 'No engine can keep running on what the factories make'); return; }
      b.used = true; SFX.play('ignite'); this.space.showStars();
      return;
    }
    if (this.paused || this.ui.screen) return;
    SFX.play('rumble');
    const p = this.sim.star.pos.slice(), over = b.step(STAR.BURN_SPEED * this.speed * dt), q = this.sim.star.pos;
    if (this.space && this.space.starry() > 0.5) this.space.drift(q[0] - p[0], q[1] - p[1]);
    if (over) this.stopBurn(true);
    for (const m of MILESTONES) if (!this.sim.done[m.id] && m.test(this.sim)) { this.sim.done[m.id] = Math.floor(this.sim.year()); this.sim.emit('milestone', { id: m.id }); }
  },

  // the explosion: watch it, then read what it did
  runNova(dt) {
    const was = this.novaT;
    this.novaT += dt;
    const n = this.sim.star.nova, at = (t) => was < t && this.novaT >= t;
    if (was === 0) this.ui.caption(`The year ${n.year.toLocaleString('en-US')}`, 'Two white dwarfs touch.');
    if (at(1.2)) { SFX.play('nova'); this.ui.caption(''); }
    if (at(3.2)) this.ui.caption(`${n.gap.toFixed(1)} parsecs away`, `The light will take ${Math.round(n.gap * 3.262)} years to reach Earth.`);
    if (at(6.2)) { SFX.play('light'); this.ui.caption(n.win ? 'And then it does, and people look up.' : 'And then it does.'); }
    if (this.novaT > 9.4) this.endNova();
  },

  endNova() { this.novaT = undefined; this.ui.caption(''); this.ui.showResult(); Save.store(this.sim); },

  // the first time anything truly pushes the Sun
  firstLight() {
    const e = (this.sim.maps.sun.engines || []).find(q => q.d.jet && q.flow > 0);
    SFX.play('ignite');
    this.ui.caption('First light', 'The Sun has begun to move.', 5);
    if (e && !this.space && this.map === e.map) this.view.addFx('light', e.x + e.w / 2, e.y + e.h / 2, { T: 2.6 });
  },
  // how much machinery can be heard from here
  listen(dt) {
    this.earT = (this.earT || 0) - dt;
    if (this.earT > 0) return;
    this.earT = 0.5;
    let n = 0;
    const v = this.view;
    if (!this.space && this.running() && v.now && v.cam.d < 150) for (const e of this.map.list) if (e.active && v.see(e)) { n += e.speed; if (n > 40) break; }
    SFX.ambience(Math.sqrt(n / 40) * U.clamp(34 / v.cam.d, 0.2, 1), this.space ? 1 : 0);
  },

  // ---------------- moving between scales ----------------
  // a short dip to black hides the change of scene
  startFade() { this.fadeT = 1; },
  drawFade(dt) { this.fadeT = Math.max(0, (this.fadeT || 0) - dt / 0.45); this.view.fade = U.smooth(this.fadeT); },

  toSpace(body) {
    if (this.space) return;
    this.keepTool();
    this.space = this.spaceView;
    this.space.from(this.map);
    if (body) this.space.look(body);
    this.ui.setTip(null); this.ui.timer = 0;
  },
  keepTool() { if (!(this.view.tool && this.view.tool.kind === 'link')) this.setTool(null); this.drag = null; this.canvas.style.cursor = ''; },

  // open a map: from space, or straight from another map
  enter(id, near) {
    if (this.novaT !== undefined) return;
    if (this.burn) this.stopBurn();
    const m = this.sim.addMap(id);
    if (!this.space && m === this.map) return;
    const was = this.space, v = this.view, seen = !!v.cams[id] || m === this.map, S = was && was.pose(), t = v.sky(), b = m.def.body, same = was && was.cam.focus === b;
    this.keepTool(); this.space = null;
    if (!(near && same)) this.startFade();
    v.setMap(m);
    if (same && near) {
      // go on from where the camera was, over the same ground
      const p = Cosmos.toLocal(b, U3.sub(S.p, Cosmos.pos(b, t)), t), u = U3.norm(p), up = Cosmos.toLocal(b, S.u, t); v.cam = { u, f: U3.norm(U3.sub(up, U3.mul(u, U3.dot(up, u)))), d: Math.min(v.far() * 0.98, Math.hypot(...p) - m.R), p: 0.72 }; v.now = null; v.eye = null;
      v.passage = new Passage({ p, r: Cosmos.toLocal(b, S.r, t), u: up, b: Cosmos.toLocal(b, S.b, t) }); // the tilt comes in slowly
      const h = m.hub && !m.def.space ? m.middle(m.hub) : null; if (h && U3.dot(h, u) > 0.35) v.goal = { u: h, d: m.R * 0.75 }; else v.goal = { u, d: m.R * 1.1 };
    } else if (!m.hub) { v.cam.d = m.R * 0.9; v.goal = { u: v.cam.u, d: m.R * 0.5 }; }
    else if (!seen || v.cam.d > m.R) { v.look(m.middle(m.hub), 46, true); v.cam.d = m.R * 0.9; v.goal = { u: m.middle(m.hub), d: 46 }; }
    if (!m.hub && !this.sim.missions.some(q => q.map === id)) this.setTool({ kind: 'land' });
    this.ui.timer = 0;
  },
  nextSite() {
    const L = this.sim.mapList.filter(m => m.hub);
    if (L.length) this.enter(L[(L.indexOf(this.map) + 1) % L.length].id);
  },

  autosave(dt) {
    if (!this.started || this.ui.screen === 'title' || (this.burn && !this.burn.plan)) return;
    this.saveIn -= dt;
    if (this.saveIn > 0) return;
    this.saveIn = 30;
    const why = Save.store(this.sim);
    if (why && !this.saveWarned) { this.saveWarned = true; this.ui.toast(why, 'bad'); }
  },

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
    else if (e.type === 'nova') { this.stopBurn(true); this.ui.close(); if (!this.space) this.toSpace('sun'); this.novaT = 0; this.space.showStars(); this.setTool(null); } else if (e.type === 'depart') { if (here && !this.space) this.view.addFx('launch', e.x, e.y, { T: 1.6 }); if (here) SFX.play('launch'); } else if (e.type === 'landed') {
      this.ui.toast(`The hub has landed: ${WORLDS[e.map].name}`, 'big'); SFX.play('tech');
      if (here && !this.space) { this.view.addFx('built', e.x, e.y); if (this.view.tool && this.view.tool.kind === 'land') this.setTool(null); this.view.look(this.map.grid.unit(e.x, e.y), Math.min(40, this.view.cam.d)); }
    }
    else if (e.type === 'tech') { this.ui.toast(`${TECHS[e.key].name} is ready${TECHS[e.key].gives ? '. ' + TECHS[e.key].gives : ''}`, 'good'); SFX.play('tech'); } else if (e.type === 'milestone') {
      const n = MILESTONES.find(m => m.id === e.id).name; this.ui.toast('Done: ' + n[0].toLowerCase() + n.slice(1), 'good'); SFX.play('idea'); if (e.id === 'jet') this.firstLight(); }
  },

  moveCamera(dt) {
    const k = this.keys, v = 900 * dt;
    let dx = 0, dy = 0;
    if (k.KeyA || k.ArrowLeft) dx += v; if (k.KeyD || k.ArrowRight) dx -= v;
    if (k.KeyW || k.ArrowUp) dy += v; if (k.KeyS || k.ArrowDown) dy -= v;
    if (dx || dy) { this.activeView().pan(dx, dy); this.hoverChanged(true); } else if (!this.space && this.view.eye && this.view.eye.moving) this.hoverChanged(); // the camera is still coming to rest
  },
  activeView() { return this.space || this.view; },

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
      else if (t.kind === 'replicate') s = t.block ? '<b>Replicate</b> Drag over the area to fill with copies' : '<b>Replicate</b> Drag a box round a block that works on its own';
      else if (t.kind === 'upgrade') s = '<b>Upgrade</b> Click something, or drag a box';
      else if (t.kind === 'link') s = `<b>${LINKS[t.type].name} line</b> Click the station at the other end`;
      else s = this.moreHints(t);
    }
    if (h.innerHTML !== s) h.innerHTML = s;
  },
  moreHints(t) { return t.kind === 'land' ? '<b>Land</b> Drag to look around, click to choose a spot for the hub' : ''; },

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
    const [bw, bh] = this.map.size(t.type, t.rot), d = MACHINES[t.type], g = this.map.grid;
    const at = (p) => [Math.floor(p.x - bw / 2 + 0.5), Math.floor(p.y - bh / 2 + 0.5)];
    const b = at(w);
    if (!this.drag || !this.drag.row) return [b];
    const a = this.drag.row, dx = g.delta(b[0] - g.across(a[0], a[1], U.clamp(b[1], 0, g.h - 1)), U.clamp(b[1], 0, g.h - 1)), dy = b[1] - a[1], hor = Math.abs(dx) >= Math.abs(dy);
    const step = d.link ? Math.floor(d.reach * 1.8) : hor ? bw : bh, n = Math.floor(Math.abs(hor ? dx : dy) / step), out = [];
    for (let i = 0; i <= Math.min(n, 60); i++) out.push(hor ? [a[0] + Math.sign(dx) * i * step, a[1]] : [g.across(a[0], a[1], U.clamp(a[1] + Math.sign(dy) * i * step, 0, g.h - 1)), a[1] + Math.sign(dy) * i * step]);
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
  // tools that point at things look at walls and roofs, the others at the ground
  tileUnder() { const v = this.view, k = v.tool ? v.tool.kind : '', w = v.toWorld(v.mouse.x, v.mouse.y, !/^(build|paste|land|replicate|copy)$/.test(k)); return { x: Math.floor(w.x), y: Math.floor(w.y), wx: w.x, wy: w.y, off: w.off }; },

  // the end of a line under the cursor: a building or a tile
  endUnder(t) { const e = this.map.entAt(t.x, t.y); return e ? { m: e.id } : { x: t.x, y: t.y }; },

  linkAt(t) {
    for (const l of this.sim.links.values()) {
      if (!l.path || l.ma !== this.map.id) continue;
      for (const p of l.path) if (p[1] === t.y && Math.abs(this.map.grid.delta(p[0] - t.x, t.y)) <= 0.5) return l;
    }
    return null;
  },

  hoverChanged(force) {
    const v = this.view;
    if (!this.map || this.space) return;
    const t = this.tileUnder(), key = t.x + ',' + t.y + ',' + (this.drag ? this.drag.kind : '') + this.map.version;
    if (!force && key === this.lastTile) return;
    this.lastTile = key;
    v.hover = v.mouse.inside && !t.off ? this.map.entAt(t.x, t.y) : null;
    this.updatePreview(t);
  },

  updatePreview(t) {
    const v = this.view, tool = v.tool, d = this.drag;
    v.preview = null;
    if (d && d.kind === 'line') { this.previewLine(d.from, this.endUnder(t)); return; }
    if (!tool || t.off) return;
    if (tool.kind === 'land') {
      if (!v.mouse.inside) return;
      const x = Math.floor(t.wx - 2), y = Math.floor(t.wy - 2);
      v.preview = { items: [{ type: 'hub', x, y, rot: 0, tier: 1, bad: this.map.blocked('hub', x, y, 0) }] };
    } else if (tool.kind === 'build') {
      if (!v.mouse.inside) return;
      const items = this.buildSpots(tool, { x: t.wx, y: t.wy }).map(([x, y]) => { const bad = this.map.blocked(tool.type, x, y, tool.rot, true); return { type: tool.type, x, y, rot: tool.rot, tier: tool.tier, bad }; });
      v.preview = { items };
    } else if (tool.kind === 'paste') {
      const bp = tool.bp, x = Math.floor(t.wx - bp.w / 2 + 0.5), y = Math.floor(t.wy - bp.h / 2 + 0.5), bad = Blueprint.conflicts(this.sim, this.map, bp, x, y);
      v.preview = { items: bp.ents.map((e, i) => ({ type: e.type, x: x + e.x, y: y + e.y, rot: e.rot || 0, tier: e.tier, bad: bad[i] })), lines: bp.lines, x, y, bad };
    } else if (tool.kind === 'replicate') {
      if (tool.block) { const b = v.box || { x0: t.x, y0: t.y, x1: t.x, y1: t.y }; v.preview = { block: tool.block, cells: this.copyCells(tool.block, b) }; }
    } else if (tool.kind === 'line') {
      if (this.lineFrom) this.previewLine(this.lineFrom, this.endUnder(t));
    } else if (tool.kind === 'link') this.previewLink(tool, t);
  },

  // ---------------- replicators ----------------
  copyCells(b, r) { return Fields.cells(this.map, b, new Box(this.map.grid, r.x0, r.y0, r.x1, r.y1)); },
  chooseBlock(box) {
    if (!this.sim.known('replicator')) { this.fail('Research replicators first'); return; }
    const b = Fields.block(this.map, box);
    if (b.err) { this.fail(b.err); return; }
    this.deselect();
    this.setTool({ kind: 'replicate', block: b.field || b });
  },
  replicateSelection() {
    const L = [...this.view.sel].map(id => this.map.ents.get(id)).filter(Boolean);
    if (!L.length) { this.toggleTool('replicate'); return; }
    const f = Fields.of(L[0]);
    if (f) { this.deselect(); this.setTool({ kind: 'replicate', block: f }); return; }
    this.chooseBlock(Box.around(this.map, L, 1));
  },
  plantCopies(b, box) {
    const cells = this.copyCells(b, box);
    if (!cells.length) { this.fail('No copy fits there'); return; }
    this.mark();
    const f = Fields.start(this.sim, this.map, b, cells);
    SFX.play('place');
    this.ui.toast(`${cells.length} ${cells.length === 1 ? 'copy' : 'copies'} planned`, 'good');
    if (!this.sim.opts.creative && !this.map.list.some(e => e.d.replicate)) this.ui.toast('Build a replicator here to make the copies');
    this.setTool(null);
    this.view.sel.add(f.ents[0]);
  },

  // ---------------- saved blueprints ----------------
  BP_KEY: 'longburn.blueprints',
  library() { if (!this.lib) try { this.lib = JSON.parse(localStorage.getItem(this.BP_KEY)) || []; } catch (e) { this.lib = []; } return this.lib; },
  keepLibrary() { try { localStorage.setItem(this.BP_KEY, JSON.stringify(this.lib)); } catch (e) { this.fail('The browser would not store the blueprint'); } this.ui.timer = 0; },
  saveBlueprint(name) {
    const t = this.view.tool, bp = t && t.kind === 'paste' ? t.bp : null;
    if (!bp) return;
    const n = (name || '').trim() || `Blueprint ${this.library().length + 1}`;
    const L = this.library(), at = L.findIndex(q => q.name === n), o = JSON.parse(JSON.stringify(Object.assign({}, bp, { name: n })));
    for (const e of o.ents) delete e.name;
    if (at >= 0) L[at] = o; else L.unshift(o);
    this.keepLibrary();
    this.ui.toast(`Saved as ${n}`, 'good');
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
      if (m && m !== ALL_MASK) v.preview.targets = [...this.map.ents.values()].filter(e => e !== A && e !== B && e.type !== 'hub' && !e.slots && v.see(e) && (this.sim.inMask(e) & m || this.sim.recipeUsing(e, m)));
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

  zoom(x, y, f) {
    if (this.space) { this.space.zoomAt(x, y, f); return; }
    const v = this.view;
    if (f < 1 && v.cam.d / f > v.far()) { v.cam.d = v.far(); this.toSpace(); return; }
    v.zoomAt(x, y, f);
  },

  spaceDown(e) { this.drag = { kind: 'space', sx: this.view.mouse.x, sy: this.view.mouse.y, moved: false, button: e.button, two: e.detail === 2 }; },
  spaceUp(d) {
    if (d.moved || d.button !== 0) return;
    const h = this.space.hitAt(this.view.mouse.x, this.view.mouse.y);
    if (!h) return;
    SFX.play('click');
    if (h.orbit || (d.two && h.map)) { this.enter(h.map); return; }
    if (d.two || this.space.sel === h.body) this.space.look(h.body);
    this.space.sel = h.body; this.ui.timer = 0;
  },

  down(e) {
    if (this.space) { this.spaceDown(e); return; }
    const v = this.view, t = this.tileUnder(), tool = v.tool, base = { sx: v.mouse.x, sy: v.mouse.y, moved: false, t };
    if (e.button === 1 || e.button === 2) { this.drag = Object.assign(base, { kind: e.button === 1 ? 'pan' : 'turn', button: e.button }); return; }
    if (e.button !== 0) return;
    if (tool) {
      if (tool.kind === 'build') { this.drag = Object.assign(base, { kind: 'row', row: this.buildSpots(tool, { x: t.wx, y: t.wy })[0] }); return; }
      if (tool.kind === 'line') {
        if (this.lineFrom) { const ok = this.drawLine(this.lineFrom, this.endUnder(t)); if (ok) this.lineFrom = null; this.setHint(); this.hoverChanged(true); return; }
        this.drag = Object.assign(base, { kind: 'line', from: this.endUnder(t) });
        this.updatePreview(t);
        return;
      }
      if (tool.kind === 'demolish' || tool.kind === 'copy' || tool.kind === 'upgrade' || tool.kind === 'replicate') { this.drag = Object.assign(base, { kind: 'box' }); this.setBox(t); return; }
      if (tool.kind === 'paste') { this.paste(t); return; }
      if (tool.kind === 'link') { this.finishLinkTool(tool, this.map.entAt(t.x, t.y)); return; }
      if (this.moreDown(tool, t)) return;
    }
    if (e.shiftKey) { this.drag = Object.assign(base, { kind: 'box', select: true }); this.setBox(t); return; }
    const ent = this.map.entAt(t.x, t.y), seg = ent ? null : Belts.segAt(this.map, t.x, t.y);
    this.drag = Object.assign(base, { kind: 'pick', ent, seg });
  },
  moreDown(tool, t) {
    if (tool.kind !== 'land') return false;
    this.drag = { kind: 'land', sx: this.view.mouse.x, sy: this.view.mouse.y, moved: false, t };
    return true;
  },
  landAt(t) {
    const r = this.sim.expedition(this.map.id, Math.floor(t.wx - 2), Math.floor(t.wy - 2));
    if (r.err) { this.fail(r.err); return; }
    this.setTool(null); SFX.play('launch');
  },

  move() {
    const d = this.drag, v = this.view;
    if (this.space) {
      if (!d) { this.space.over(v.mouse.x, v.mouse.y); return; }
      if (!d.moved && Math.hypot(v.mouse.x - d.sx, v.mouse.y - d.sy) > 5) d.moved = true;
      if (d.moved) { this.space.pan(v.mouse.x - (d.px === undefined ? d.sx : d.px), v.mouse.y - (d.py === undefined ? d.sy : d.py)); d.px = v.mouse.x; d.py = v.mouse.y; }
      return;
    }
    if (!d) { this.hoverChanged(); return; }
    const dx = v.mouse.x - d.sx, dy = v.mouse.y - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true;
      if (d.kind === 'pick') {
        if (d.ent && this.sim.outMask(d.ent)) { d.kind = 'line'; d.from = { m: d.ent.id }; } else if (d.seg) { d.kind = 'line'; d.from = { x: d.t.x, y: d.t.y }; } else d.kind = 'pan';
      }
    }
    if ((d.kind === 'pan' || d.kind === 'land' || d.kind === 'turn') && d.moved) {
      const x = d.px === undefined ? d.sx : d.px, y = d.py === undefined ? d.sy : d.py;
      if (d.kind === 'turn') v.orbit(v.mouse.x - x, v.mouse.y - y); else v.drag(x, y, v.mouse.x, v.mouse.y);
      d.px = v.mouse.x; d.py = v.mouse.y; this.canvas.style.cursor = 'grabbing';
    }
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
    if (d.kind === 'space') { this.drag = null; if (this.space) this.spaceUp(d); return; }
    if (d.kind === 'land') { this.drag = null; if (!d.moved) this.landAt(t); return; }
    if (d.kind === 'row') { const spots = this.buildSpots(tool, { x: t.wx, y: t.wy }); this.drag = null; this.placeAll(tool, spots); this.hoverChanged(true); return; }
    this.drag = null;
    if (d.kind === 'pan' || d.kind === 'turn') { if (!d.moved && d.button === 2) { if (tool) this.setTool(null); else this.deselect(); } return; }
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
    if (!ent && !seg && v.skyHit) { this.toSpace(v.skyHit); return; }
    if (ent) v.sel.add(ent.id); else if (seg) v.selSeg = seg.id; else { const l = this.linkAt(t); if (l) v.selLink = l.id; }
    SFX.play('click');
  },

  boxDone(b, d, tool) {
    const m = this.map, box = new Box(m.grid, b.x0, b.y0, b.x1, b.y1);
    const ents = [...m.ents.values()].filter(e => box.meets(e.x, e.y, e.w, e.h)), segs = [...m.segs.values()].filter(s => s.path.some(p => box.has(p[0], p[1])));
    if (tool && tool.kind === 'replicate') { if (tool.block) this.plantCopies(tool.block, b); else this.chooseBlock(box); return; }
    if (d.select) { this.deselect(); for (const e of ents) if (e !== m.hub) this.view.sel.add(e.id); return; }
    if (tool.kind === 'demolish') {
      const single = !d.moved, links = single && !ents.length && !segs.length ? [this.linkAt(d.t)].filter(Boolean) : [];
      // copies under the box go, unless their original goes with them
      const copies = Fields.under(m, box);
      if (!ents.length && !segs.length && !links.length && !copies.length) return;
      if (ents.length === 1 && ents[0] === m.hub && !segs.length) { this.fail('The hub stays'); return; }
      this.mark();
      for (const [f, L] of copies) Fields.drop(this.sim, m, f, L);
      for (const e of ents) if (e !== m.hub) this.sim.remove(e.id);
      if (!single || !ents.length) for (const s of segs) if (m.segs.has(s.id)) this.sim.removeSeg(m, s.id);
      for (const l of links) this.sim.removeLink(l.id);
      this.dropDead(); SFX.play('remove');
    } else if (tool.kind === 'copy') {
      const bp = Blueprint.capture(m, box);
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
    this.mark();
    this.sim.addLink(tool.type, a.id, b.id, Object.assign({}, p));
    SFX.play('place');
    this.setTool(null);
  },

  // ---------------- cursor text ----------------
  updateTip() {
    const v = this.view, ui = this.ui, tool = v.tool, pv = v.preview;
    if (this.space || !v.mouse.inside || ui.screen || (this.drag && /pan|turn/.test(this.drag.kind))) { ui.setTip(null); return; }
    const X = v.mouse.x, Y = v.mouse.y;
    let h = null;
    if (pv && pv.plan) {
      h = pv.err ? `<div class="bad">${pv.err}</div>` : pv.path ? this.lineTip(pv) : null;
    } else if (tool && tool.kind === 'link' && pv) h = pv.err ? `<div class="bad">${pv.err}</div>` : pv.len ? `<b>${LINKS[tool.type].name} line</b><div>${ui.cost(this.sim.linkCost(tool.type, pv.len, 1), this.map.stock)}</div>` : null;
    else if (tool && tool.kind === 'land' && pv) h = pv.items[0].bad ? `<div class="bad">${pv.items[0].bad}</div>` : this.groundTip() || '<div>Land here</div>';
    else if (tool && tool.kind === 'build' && pv && pv.items.length) {
      const i = pv.items[0];
      h = ui.buildTip(tool.type, i.x, i.y, i.rot, i.bad) + (pv.items.length > 1 ? `<div>${pv.items.length} in a row</div>` : '');
    } else if (tool && tool.kind === 'replicate' && pv && pv.cells) {
      const n = pv.cells.length, c = Fields.costOf(this.sim, this.map, tool.block);
      for (const k of Object.keys(c)) c[k] = Math.ceil(c[k] * Math.max(1, n));
      h = `<b>${n} ${n === 1 ? 'copy' : 'copies'}</b><div>${ui.cost(c, this.map.stock)}</div>`;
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
    if (t.off || !m.inb(t.x, t.y) || this.view.ppt < 5) return null;
    const i = m.ix(t.x, t.y);
    if (m.lines[i]) return null;
    return m.dep[i] ? `${this.ui.item(ITEM_KEYS[m.dep[i] - 1], 14)}${ITEMS[ITEM_KEYS[m.dep[i] - 1]].name}` : null;
  },

  // ---------------- keyboard ----------------
  key(e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') { if (e.code === 'Escape') e.target.blur(); return; }
    const ctrl = e.ctrlKey || e.metaKey, ui = this.ui;
    if (this.novaT !== undefined && (e.code === 'Escape' || e.code === 'Space')) { e.preventDefault(); this.endNova(); return; }
    if (e.code === 'Escape') { if (ui.screen) { if ((ui.screen === 'new' || ui.screen === 'gfx') && !this.started) ui.showTitle(!!Save.stored()); else if (ui.screen !== 'title') ui.close(); } else if (this.view.tool) this.setTool(null); else this.deselect(); return; }
    if (ui.screen) { if ((e.code === 'KeyT' && ui.screen === 'tech') || (e.code === 'KeyG' && ui.screen === 'stats')) ui.close(); return; }
    if (ctrl) {
      if (e.code === 'KeyZ') { e.preventDefault(); this.undo(e.shiftKey); } else if (e.code === 'KeyY') { e.preventDefault(); this.undo(true); } else if (e.code === 'KeyC') { this.copySelection(); } else if (e.code === 'KeyV') { this.pasteClip(); }
      return;
    }
    if (this.space && !/Space|KeyT|KeyG|KeyM|Tab|F1|Arrow|Key[WASD]/.test(e.code)) return;
    if (e.repeat && !/Arrow|Key[WASD]/.test(e.code)) return;
    this.keys[e.code] = true;
    if (/Arrow|Space|Digit|Tab/.test(e.code)) e.preventDefault();
    switch (e.code) {
      case 'Space': this.togglePause(); break;
      case 'KeyB': this.toggleTool('line'); break;
      case 'KeyX': if (this.view.sel.size && !this.view.tool) this.removeSelection(); else this.toggleTool('demolish'); break;
      case 'Delete': case 'Backspace': this.removeSelection(); break;
      case 'KeyC': if (this.view.sel.size) this.copySelection(); else this.toggleTool('copy'); break;
      case 'KeyV': this.pasteClip(); break;
      case 'KeyU': this.toggleTool('upgrade'); break;
      case 'KeyN': if (this.view.sel.size && !this.view.tool) this.replicateSelection(); else this.toggleTool('replicate'); break;
      case 'KeyQ': this.pipette(); break;
      case 'KeyR': this.rotate(); break;
      case 'KeyZ': this.undo(false); break;
      case 'KeyY': this.undo(true); break;
      case 'KeyT': ui.showTech(); break;
      case 'KeyG': ui.showStats(); break;
      case 'KeyP': this.toggleOverlay('power'); break;
      case 'KeyO': this.toggleOverlay('range'); break;
      case 'KeyH': this.toggleOverlay('heat'); break;
      case 'KeyL': this.toggleOverlay('traffic'); break;
      case 'KeyK': this.toggleOverlay('trouble'); break;
      case 'KeyM': if (this.space) this.enter(this.map.id); else this.toSpace('sun'); break;
      case 'KeyF': if (!this.space) { this.view.northUp(); } break;
      case 'Tab': this.nextSite(); break;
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
  goHome() { const h = this.map.hub, v = this.view; if (this.space) { this.enter(this.map.id); return; } if (h) { v.look(this.map.middle(h), Math.min(v.cam.d, 42)); v.goal.f = MapView.north(v.goal.u); } else v.northUp(); },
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
    const L = [...ids].map(id => this.map.ents.get(id)).filter(Boolean), bp = L.length ? Blueprint.capture(this.map, Box.around(this.map, L, 1)) : null;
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
    if (e.map !== this.map || this.space) this.enter(e.map.id);
    this.view.lookAt(e, Math.min(this.view.cam.d, 36));
    this.deselect(); this.view.sel.add(e.id);
  },

  onClose() { this.last = performance.now(); },
  changed(k, v) {
    if (k === 'site' && v) this.enter(v);
    if (k === 'name') { const e = this.map.ents.get([...this.view.sel][0]); if (e) e.name = v.trim(); }
    this.ui.timer = 0;
  },

  exportSave() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([Save.text(this.sim)], { type: 'application/json' }));
    a.download = `long-burn-${Math.floor(this.sim.year())}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  importSave() {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = '.json,application/json';
    i.addEventListener('change', () => {
      const f = i.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { this.start(Save.parse(r.result)); this.started = true; this.ui.close(); this.ui.toast('Loaded', 'good'); } catch (e) { this.fail(e instanceof SyntaxError ? 'That file is not a Long Burn save' : e.message); } };
      r.readAsText(f);
    });
    i.click();
  },
  debugAct(x) {
    const s = this.sim;
    if (x === 'tech') for (const k of Object.keys(TECHS)) if (!s.techs[k]) s.learn(k);
    if (x === 'fill') for (const k of ITEM_KEYS) this.map.stock[k] = s.hubCap(this.map);
    if (x === 'free') s.opts.creative = !s.opts.creative;
    if (x === 'swarm') { s.star.swarm = Math.max(10, s.star.swarm * 10); s.star.launched += 10; }
    if (x === 'nova') s.time = s.star.deadline / YEARS_PER_SEC - 5;
    if (x === 'skip') for (let i = 0; i < 6000; i++) s.tick();
    this.ui.close();
  },
  input(k, v) {
    const e = this.map.ents.get([...this.view.sel][0]);
    if (k === 'volume') { SFX.init(); SFX.setVolume(v / 100); return; }
    if (k === 'exhaust' && e) { (e.data || (e.data = {})).v = v / 100; this.sim.refresh(e); this.ui.timer = 0; }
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
      case 'gfx': this.setGfx(x); if (ui.screen === 'gfx') ui.showGfx(); else ui.showMenu(); break;
      case 'gfxpage': ui.showGfx(); break;
      case 'gset': this.setOption(x, y); ui.showGfx(); break;
      case 'day': this.setOption('day', x); ui.showMenu(); break;
      case 'close': if ((ui.screen === 'new' || ui.screen === 'gfx') && !this.started) { ui.showTitle(!!Save.stored()); break; } this.started = true; ui.close(); break;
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
      case 'replicate': this.replicateSelection(); break;
      case 'uncopy': if (e && e.fid) { this.mark(); Fields.dissolve(s, m, Fields.of(e)); SFX.play('remove'); } break;
      case 'bpsave': this.saveBlueprint(($('#bpname') || {}).value); break;
      case 'bpuse': { const b = this.library()[+x]; if (b) { this.clip = b; this.setTool({ kind: 'paste', bp: b }); } break; }
      case 'bpdel': this.library().splice(+x, 1); this.keepLibrary(); break;
      case 'prints': if (this.library().length) { this.clip = this.library()[0]; this.setTool({ kind: 'paste', bp: this.clip }); } else { this.toggleTool('copy'); ui.toast('No blueprints yet. Copy something and save it'); } break;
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
      case 'newgame': ui.showNew(); break;
      case 'preset': { const o = ui.newOpts, q = PRESETS[x].opts; o.preset = x; o.years = q.endless ? 0 : q.deadline || 2e6; o.free = q.creative ? 1 : 0; o.tech = q.creative ? 'all' : 'none'; this.keepSeed(); ui.showNew(); break; }
      case 'set': ui.newOpts[x] = y; ui.newOpts.preset = ''; this.keepSeed(); ui.showNew(); break;
      case 'back': if (this.running() || this.started) ui.showMenu(); else ui.showTitle(!!Save.stored()); break;
      case 'newstart': this.keepSeed(); this.newGame(ui.chosen()); break;
      case 'save': { const why = Save.store(s); $('#savenote').textContent = why || 'Saved.'; break; }
      case 'export': this.exportSave(); break;
      case 'import': this.importSave(); break;
      case 'dbg': this.debugAct(x); break;
      case 'system': if (this.space) this.space.look('sun'); else this.toSpace('sun'); break;
      case 'enter': this.enter(x); break;
      case 'star': if (this.space) { this.space.look('sun'); } else this.toSpace('sun'); break;
      case 'stars': if (this.space) this.space.showStars(); break;
      case 'burnstart': this.startBurn(); break;
      case 'burnstop': this.stopBurn(); break;
      case 'linkto': { const t = v.tool; if (t && t.kind === 'link') this.finishLinkTool(t, s.ent(+x)); break; }
      case 'keep': { const k = m.keep[x] || 0, d = +y * (k >= 1000 ? 500 : 100); m.keep[x] = Math.max(0, k + d); if (!m.keep[x]) delete m.keep[x]; ui.picker = null; break; }
      default: this.moreActions(a, x, y, ev);
    }
    ui.timer = 0;
  },
  keepSeed() { const i = $('#seed'); if (i) this.ui.newOpts.seed = i.value.replace(/\D/g, ''); },
  newGame(opts) { this.started = true; this.start(this.fresh(opts)); this.ui.close(); Save.store(this.sim); },
  moreActions() {},
};

window.addEventListener('load', () => App.init());
