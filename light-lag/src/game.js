// The mission screen: state, controls, panels.
(function (root) {
  const LL = root.LL, C = LL.C, DT = LL.DT, ui = LL.ui, M = LL.map;
  const RATES = LL.RATES = [6, 24, 80]; // minutes for each real second
  const TOOLDEF = LL.TOOLDEF = {
    go: ['Go', 'Fly to a place and stop there.'], pass: ['Pass', 'Fly through a point at cruise speed. The engine is off most of the way.'], catch: ['Catch', 'Match speed with a moving target and hold it.'], ram: ['Intercept', 'Hit a moving target. The probe is lost too.'],
    wait: ['Wait', 'Wait for a time or a signal.'], waitdt: ['Wait', 'Wait on the clock of the probe.'], shield: ['Shield', 'Raise the shield. Engine and instruments are off.'], mark: ['Mark', 'Send a short pulse that everyone can hear.'], stop: ['Stop', 'Brake until the probe stands still.']
  };
  const AIM = { go: 1, pass: 1, catch: 1, ram: 1 };

  const G = LL.G = {
    start(m, saved) {
      this.m = m; this.w = saved ? LL.replay(m, saved.sent, saved.i) : new LL.World(m);
      this.sel = this.w.probes.length === 1 && m.id !== 'first' ? this.w.probes[0].id : null; this.draft = []; this.rf = null; this.tool = m.tools.includes('go') ? 'go' : m.tools.find(t => AIM[t]) || 'go'; this.edit = -1; this.playing = false; this.rate = 3; this.av = 10; this.touched = {}; this.ffwd = false; this.acc = 0;
      this.cam = new LL.Cam(); this.fitted = false; this.fx = []; this.newsSeen = this.w.news.length; this.radio = null; this.radioQ = []; this.dirty = true; this.belief = null; this.modal = null; this.ended = 0; this.hoverTrack = false; this.hist = false; this.dimT = 0; this.logOpen = false; this.shown = null; this.sentAny = this.w.sent.length;
    },
    save() { if (!this.m || this.w.outcome) { LL.store.current = null; } else LL.store.current = { id: this.m.id, seed: this.m.seed, i: this.w.i, sent: this.w.sent.map(s => ({ i: s.i, id: s.id, prog: s.prog, reflex: s.reflex })) }; LL.persist(); },
    probe() { return this.w.probes.find(p => p.id === this.sel); },
    select(id) { if (this.sel === id) return; this.sel = id; this.draft = []; this.edit = -1; this.dirty = true; const p = this.probe(); this.rf = p ? this.latest(p).reflex : null; if (p && p.fixed) this.rf = null; },
    // the program that the probe should have when all sent orders arrive
    latest(p) { const o = this.w.sent.filter(s => s.id === p.id).pop(); return o ? { prog: o.prog, reflex: o.reflex, sent: true } : { prog: [], reflex: null }; },
    changed() { const p = this.probe(); if (!p) return false; return this.draft.length > 0 || JSON.stringify(this.rf) !== JSON.stringify(this.latest(p).reflex); },
    canSend() { const lim = this.m.orderLimit; return !!this.probe() && !this.probe().fixed && this.changed() && !this.w.outcome && !(lim && this.w.sent.length >= lim); },
    send() {
      if (!this.canSend()) return false; const p = this.probe(); let prog = this.draft.map(o => Object.assign({}, o));
      if (!prog.length) prog = this.remaining(p); // only the reflex changed: keep the rest of the program
      this.w.send(p.id, prog, this.rf); this.draft = []; this.edit = -1; this.dirty = true; LL.sfx('send'); this.fx.push({ k: 'send', t: 0 }); this.save(); return true;
    },
    remaining(p) { const b = this.belief && !this.beliefDraft ? this.belief : LL.predict(this.w), q = b.probes.find(x => x.id === p.id), l = this.latest(p).prog; if (!q) return l; const last = q.snaps.filter(s => s.i * DT <= this.w.t + LL.dist(p, this.w.station)).pop(); return last && last.prog === l ? l.slice(last.pc) : l; },
    rewind(k) { // go back to just before message k was sent
      const sent = this.w.sent.slice(), s = sent[k]; const w = LL.replay(this.m, sent.slice(0, k), s ? s.i : 0);
      this.w = w; this.newsSeen = w.news.length; this.playing = false; this.ffwd = false; this.radio = null; this.radioQ = []; this.fx = []; this.ended = 0; this.shown = null; this.modal = null; this.sel = null; if (s) { this.select(s.id); this.draft = s.prog.map(o => Object.assign({}, o)); this.rf = s.reflex; } this.dirty = true; LL.sfx('back'); this.save();
    },
    add(op) { this.draft.push(op); this.dirty = true; this.edit = op.op === 'wait' || op.op === 'shield' ? this.draft.length - 1 : this.edit; LL.sfx('add'); },
    addSimple(k) {
      const t = this.w.t;
      if (k === 'wait') { const b = this.belief, last = this.finishes().filter(x => x !== null).pop(); const base = Math.max(last || t, t); this.add({ op: 'wait', kind: 'clock', t: Math.ceil((base + 30) / 10) * 10 }); }
      else if (k === 'waitdt') this.add({ op: 'wait', kind: 'dt', d: 60 }); else if (k === 'shield') this.add({ op: 'shield', d: 180 }); else this.add({ op: k });
    },
    // ---- prediction
    think(force) {
      const now = ui.time; if (!this.dirty && !force && now - (this.beliefT || 0) < (this.playing || this.ffwd ? 0.2 : 9)) return;
      const p = this.probe(), use = p && (this.draft.length || this.hoverOp); let prog = this.draft; if (this.hoverOp) prog = prog.concat([this.hoverOp]);
      this.belief = LL.predict(this.w, use ? { id: p.id, prog, reflex: this.rf } : null); this.beliefDraft = use ? prog : null; this.beliefT = now; this.dirty = false;
    },
    finishes() { // forecast end time of each draft step
      const b = this.belief; if (!b || !this.beliefDraft) return []; const p = b.probes.find(x => x.id === this.sel); if (!p) return [];
      return this.beliefDraft.map((o, i) => { const s = p.snaps.find(s => s.prog === this.beliefDraft && s.pc === i + 1); return s ? s.i * DT : null; });
    },
    ctx() { return { w: this.w, sel: this.sel, draft: this.draft, sent: this.w.sent.length, hoverTrack: this.hoverTrack, hyperN: this.curves ? this.curves.list.length : 0, reflex: id => this.w.sent.some(s => s.id === id && s.reflex) }; },
    coach() { if (!LL.settings.hints) return null; const c = this.m.coach; if (!c) return null; const x = this.ctx(); this.coachI = this.coachI || {}; const key = this.m.id; let i = 0; while (i < c.length - 1 && c[i].done(x)) i++; return c[i].text; },

    // ---- time
    advance(dt) {
      const w = this.w; if (w.outcome) { if (this.ended < 1.4) { this.ended += dt; if (this.ended >= 1.4) { this.playing = this.ffwd = false; this.finish(); } } return; }
      if (this.modal || (!this.playing && !this.ffwd)) return;
      const cap = this.m.endT || 6000; let n;
      if (this.ffwd) n = Math.min(64, Math.ceil(dt * 900 / DT)); else { this.acc += dt * (this.rate === 3 ? this.auto(dt) : RATES[this.rate]) / DT; n = Math.min(400, Math.floor(this.acc)); this.acc -= n; }
      for (let i = 0; i < n && !w.outcome; i++) { w.step(); if (w.news.length > this.newsSeen && this.takeNews()) break; if (w.t >= cap) { this.playing = this.ffwd = false; break; } }
      if (ui.time - (this.saveT || 0) > 5) { this.saveT = ui.time; this.save(); }
    },
    // Automatic speed: slow enough to see a message travel, fast when nothing happens.
    auto(dt) {
      const w = this.w, b = this.belief, S = w.station, t = w.t; let v = 60;
      if (b) {
        let D = 0, next = 1e9;
        for (const p of b.probes) { const o = w.sent.filter(s => s.id === p.id).pop(), q = o && b.signals.find(s => s.id === o.sid), g = q && q.got[p.id]; if (g !== undefined) { const h = p.hist.at(g), back = g + Math.hypot(h.x - S.x, h.y - S.y); if (t < back + 1) D = Math.max(D, back - o.t); } for (const r of p.reports) { if (r.type === 'order' || r.type === 'toa') continue; const a = r.t + Math.hypot(r.x - S.x, r.y - S.y); if (a > t && a < next) next = a; } }
        if (D) v = LL.clamp(D / 7, 4, 60); else if (next < 1e9) v = LL.clamp((next - t) / 1.2, 12, 100);
      }
      if (ui.time - (this.newsT || -9) < 0.9) v = Math.min(v, 12);
      this.av += (v - this.av) * Math.min(1, dt * 5); return this.av;
    },
    takeNews() { // returns true when time must stop
      const w = this.w; let stop = false, snd = null;
      while (this.newsSeen < w.news.length) {
        const n = w.news[this.newsSeen++]; this.dirty = true; const big = n.type === 'goal' || n.type === 'lost' || n.type === 'job' || n.type === 'radio' || n.sig === 'flash' || n.type === 'gone';
        if (n.type === 'chat') { if (!this.radio || this.radio.type === 'chat') { this.radio = n; this.radioT = ui.time; } snd = snd || 'radio'; continue; } if (n.type === 'radio') { if (this.radio && this.radio.type === 'radio') this.radioQ.push(n); else this.radio = n; snd = 'radio'; stop = true; } else if (n.type === 'lost' || n.type === 'gone') { snd = 'lost'; stop = true; } else if (n.sig === 'flash') { snd = 'flash'; stop = true; this.fx.push({ k: 'flash', t: 0 }); } else if (n.type === 'goal') snd = snd === 'lost' ? snd : 'goal'; else snd = snd || 'news';
        if (n.x !== undefined && n.ent !== 'station') this.fx.push({ k: 'light', t: 0, x: n.x, y: n.y, bad: n.type === 'lost' });
        const quiet = n.type === 'toa' && (n.sig === 'mark' || n.n > 3) || n.type === 'order';
        if (this.ffwd && !quiet) stop = true;
      }
      if (snd) { LL.sfx(snd); this.newsT = ui.time; }
      if (stop) { this.ffwd = false; if (LL.settings.pauseNews) this.playing = false; }
      return stop;
    },
    finish() {
      const w = this.w, st = LL.starsFor(this.m, w); LL.store.current = null;
      if (w.outcome.win) { LL.sfx('win'); LL.app.won(this.m, w, st); this.modal = 'win'; } else { LL.sfx('lost'); this.modal = 'fail'; }
      LL.persist();
    },

    // ---- frame
    frame(g, W, H, dt) {
      const w = this.w, L = this.layout(W, H);
      if (!this.fitted || this.lastW !== W || this.lastH !== H) { const keep = this.fitted ? { x: this.cam.x, y: this.cam.y, k: this.cam.k } : null; this.cam.fit(this.m.view, L.map); if (keep) Object.assign(this.cam, keep); this.fitted = true; this.lastW = W; this.lastH = H; }
      ui.off = !!this.modal; this.keys(); ui.off = false;
      this.advance(dt);
      this.curves = this.m.hyper ? LL.curves(w) : null;
      ui.off = !!this.modal; this.pointer(L, W, H); this.think();
      this.chart(g, W, H, dt);
      this.top(g, W, L); this.left(g, W, H, L); this.right(g, W, H, L); this.bottom(g, W, H, L, dt);
      ui.off = false; if (this.modal) this.modals(g, W, H);
    },
    layout(W, H) { const l = 236, r = this.probe() ? 316 : 0; return { l, r, map: { x: l + 10, y: 60, w: W - l - 316 - 20, h: H - 60 - 96 } }; },
    keys() {
      if (ui.key('Escape')) { if (this.logOpen) this.logOpen = false; else if (this.draft.length) { this.draft = []; this.edit = -1; this.dirty = true; LL.sfx('del'); } else this.modal = 'menu'; }
      if (!(ui.showFocus && ui.focus)) { if (ui.key(' ')) this.togglePlay(); if (ui.key('Enter')) this.send(); }
      if (ui.key('f')) this.skip(); if (ui.key('l')) this.logOpen = !this.logOpen; if (ui.key('g')) { LL.settings.ghosts = !LL.settings.ghosts; } if (ui.key('0') || ui.key('Home')) this.fitted = false;
      if (ui.key('.')) { this.rate = this.rate === 3 ? 2 : Math.min(2, this.rate + 1); } if (ui.key(',')) this.rate = this.rate === 3 ? 0 : Math.max(0, this.rate - 1); if (ui.key('a')) this.rate = 3;
      if (ui.key('Backspace') && this.draft.length) { this.draft.pop(); this.edit = -1; this.dirty = true; LL.sfx('del'); }
      const ps = w => w.probes.filter(p => !p.known.dead && !p.fixed), list = ps(this.w); for (const [k, d] of [['q', -1], ['e', 1]]) if (ui.key(k) && list.length) { const i = list.findIndex(p => p.id === this.sel); this.select(list[(i + d + list.length) % list.length].id); }
      this.toolList().forEach((t, i) => { if (ui.key(String(i + 1))) this.pick(t); });
    },
    toolList() { return this.m.tools.filter(t => t !== 'reflex'); },
    pick(t) { if (!this.probe() || this.probe().fixed) return; if (AIM[t]) { this.tool = t; LL.sfx('click'); } else this.addSimple(t); },
    togglePlay() { if (this.w.outcome) return; this.ffwd = false; this.playing = !this.playing; LL.sfx('click'); },
    skip() { if (this.w.outcome) return; this.ffwd = !this.ffwd; if (this.ffwd) this.playing = true; LL.sfx('click'); },

    // ---- pointer on the chart
    find(px, py) { // what is under the pointer
      const cam = this.cam, w = this.w; let best = null, bd = 18; const near = (o, x, y, bias) => { const d = Math.hypot(cam.X(x) - px, cam.Y(y) - py) - (bias || 0); if (d < bd) { bd = d; best = o; } };
      for (const b of w.bodies) if (b.kind !== 'sun' && !(w.station.body === b.id && !this.isGoal(b.id))) near({ body: b }, b.x, b.y);
      for (const e of w.things) { const s = w.seen(e); if (s && !s.dead && !w.held(e)) { near({ thing: e }, s.x, s.y, 4); const q = this.belief && this.belief.now[e.id]; if (q) near({ thing: e }, q.x, q.y, 2); } }
      const sel = this.probe(); for (const p of w.probes) { if (p === sel) continue; const s = w.seen(p); if (s && !s.dead) near({ probe: p }, s.x, s.y, sel ? -9 : 3); } // with a probe selected, places win over other probes
      return best;
    },
    isGoal(id) { return this.w.goals.some(g => g.at === id); },
    snapTrack(x, y) { // nearest point on a predicted track
      let best = null, bd = 10 / this.cam.k; for (const e of this.w.things) { const s = this.w.seen(e); if (!s || s.dead || this.w.held(e)) continue; const v = s.vx * s.vx + s.vy * s.vy; if (v < 1e-5) continue; let t = s.t + ((x - s.x) * s.vx + (y - s.y) * s.vy) / v; if (e.plan) { let bt = t, b2 = 1e9; for (let q = this.w.t; q < this.w.t + 2400; q += 10) { const p = LL.thingAt(this.w, e, q), d = Math.hypot(p.x - x, p.y - y); if (d < b2) { b2 = d; bt = q; } } t = bt; } if (t < s.t) continue; const p = LL.thingAt(this.w, e, t), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = { x: p.x, y: p.y, t, e }; } } return best;
    },
    opAt(h, x, y, snap) {
      const t = this.tool, w = this.w, p = this.probe(); if (!p || p.fixed || (this.draft.length && this.draft[this.draft.length - 1].op === 'ram')) return null; const cr = this.cruise || 0.3;
      if (t === 'catch' || t === 'ram') return h && h.thing ? (t === 'catch' ? LL.stepCatch(w, h.thing.id, { cruise: cr }) : LL.stepRam(w, h.thing.id, { cruise: cr })) : null;
      const o = h && h.body ? LL.stepGo(w, h.body.id) : { op: 'go', x: +(snap ? snap.x : x).toFixed(2), y: +(snap ? snap.y : y).toFixed(2) }; o.cruise = cr; if (t === 'pass') o.pass = true; if (snap && !(h && h.body)) o.name = 'the track'; return o;
    },
    pointer(L, W, H) {
      const cam = this.cam, on = ui.free() && !ui.off && ui.mx >= 0; this.hover = null; this.snap = null; const was = this.hoverOp; this.hoverOp = null;
      if (on && ui.wheel) cam.zoom(Math.exp(-ui.wheel * 0.0016), ui.mx, ui.my);
      if (ui.pinch && on) cam.zoom(ui.pinch, ui.mx, ui.my);
      if (on && ui.press) this.drag = { x: ui.mx, y: ui.my, cx: cam.x, cy: cam.y, moved: false };
      if (this.drag && ui.down) { const dx = ui.mx - this.drag.x, dy = ui.my - this.drag.y; if (Math.hypot(dx, dy) > 6) this.drag.moved = true; if (this.drag.moved) { cam.x = this.drag.cx - dx / cam.k; cam.y = this.drag.cy + dy / cam.k; } }
      if (on) {
        const x = cam.ux(ui.mx), y = cam.uy(ui.my), h = this.hover = this.find(ui.mx, ui.my); if (!h || h.thing) this.snap = this.snapTrack(x, y); if (this.snap) this.hoverTrack = true;
        const op = (h && h.probe) ? null : this.opAt(h, x, y, this.snap), lastOp = this.draft[this.draft.length - 1]; if (op) ui.cursor = 'crosshair'; if (h) ui.cursor = 'pointer';
        if (op && !(this.drag && this.drag.moved) && this.changedOp(op, was) && ui.time - (this.hoverT || 0) > 0.07) { this.dirty = true; this.hoverT = ui.time; } this.hoverOp = op && lastOp && lastOp.op === op.op && lastOp.x !== undefined && Math.hypot(lastOp.x - op.x, lastOp.y - op.y) < 12 / cam.k ? null : op; // no second forecast on top of the last step
        if (ui.release && this.drag && !this.drag.moved) { if (h && h.probe) { this.select(h.probe.id); LL.sfx('click'); } else if (op) { const n = this.edit; this.add(op); this.edit = n; this.hoverOp = null; } else if (h && h.thing && this.probe()) this.note = { t: ui.time, text: 'Choose Catch or Intercept to follow a moving object.' }; else if (!this.probe()) this.note = { t: ui.time, text: 'Select a probe first.' }; }
        if (ui.right) { if (this.draft.length) { this.draft.pop(); this.edit = -1; this.dirty = true; LL.sfx('del'); } }
      }
      if (!!was !== !!this.hoverOp) this.dirty = true;
      if (ui.release) this.drag = null;
    },
    changedOp(a, b) { return !b || a.x !== b.x || a.y !== b.y || a.id !== b.id || a.op !== b.op; },

    // ---- chart
    chart(g, W, H, dt) {
      const w = this.w, cam = this.cam, S = w.station, t = w.t, b = this.belief, sel = this.probe(), gh = LL.settings.ghosts;
      g.drawImage(LL.blueprint(Math.round(W * ui.s), Math.round(H * ui.s)), 0, 0, W, H);
      M.rings(g, cam, S, W, H); M.shadow(g, cam, w, W, H); M.zones(g, cam, w);
      if (this.curves) for (const [A, B, d] of this.curves.list) M.hyperbola(g, cam, A, B, d, 'rgba(255,255,255,0.75)');
      M.flares(g, cam, w, t, true, W, H);
      M.bodies(g, cam, w, ui.s, this.hover && this.hover.body && this.hover.body.id);
      for (const e of w.things) { if (w.held(e)) continue; const s = w.seen(e); if (!s) continue; M.trail(g, cam, e.hist, s.t); M.track(g, cam, w, e, W, H); if (e.plume && s.live && !(e.plumeOff && s.t >= e.plumeOff)) this.plume(g, e, s); }
      if (b) {
        M.signals(g, cam, b.signals.filter(s => s.id !== 9e5), t); this.answers(g, b);
        for (const p of b.probes) { const on = p.id === this.sel; if (!on && !gh) continue; M.future(g, cam, p.hist, t, on ? 'rgba(255,255,255,0.95)' : 'rgba(169,200,224,0.55)', on ? 1.8 : 1.2); }
        if (b.draft && b.draft.got !== undefined && sel) { const q = b.probes.find(p => p.id === this.sel).hist.at(b.draft.got), x = cam.X(q.x), y = cam.Y(q.y); g.strokeStyle = C.light; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 6, 0, 7); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke(); }
      }
      for (const p of w.probes) { const s = w.seen(p); if (s) M.trail(g, cam, p.hist, s.t); }
      // ghosts
      if (b && gh) for (const e of w.things.concat(w.probes)) {
        const s = w.seen(e), q = b.now[e.id]; if (!s || !q || s.dead || w.held(e)) continue; const x = cam.X(q.x), y = cam.Y(q.y), X = cam.X(s.x), Y = cam.Y(s.y); if (Math.hypot(x - X, y - Y) < 9 && s.live) continue;
        g.strokeStyle = 'rgba(169,200,224,0.5)'; g.lineWidth = 1; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(X, Y); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
        LL.icon(g, e.icon || e.cls, x, y, e.icon === 'visitor' ? 13 : 9, Math.hypot(q.vx, q.vy) > 0.003 ? Math.atan2(-q.vy, q.vx) : 0, { ghost: true, color: C.ghost });
      }
      // what is seen
      for (const e of w.things) { if (w.held(e)) continue; const s = w.seen(e); if (!s) continue; this.sprite(g, e, s, e.icon, e.icon === 'visitor' ? 14 : 9); }
      for (const p of w.probes) { const s = w.seen(p); if (s) this.sprite(g, p, s, p.cls, 11); }
      this.labels(g, W, H); this.effects(g, dt);
    },
    // The answer that should be on its way: a dashed ring from each probe that has your order by now.
    answers(g, b) {
      const w = this.w, S = w.station, cam = this.cam, t = w.t;
      for (const p of b.probes) {
        const o = w.sent.filter(s => s.id === p.id).pop(), q = o && b.signals.find(s => s.id === o.sid), at = q && q.got[p.id]; if (at === undefined || at > t) continue;
        const h = p.hist.at(at, {}), D = Math.hypot(h.x - S.x, h.y - S.y), R = t - at, x = cam.X(h.x), y = cam.Y(h.y);
        if (!this.touched[o.sid]) { this.touched[o.sid] = 1; if (R < 20) { this.fx.push({ k: 'touch', t: 0, x: h.x, y: h.y }); LL.sfx('touch'); } }
        if (R > D + 8 || !w.clear(S.x, S.y, h.x, h.y)) continue; const dir = Math.atan2(-(S.y - h.y), S.x - h.x);
        g.save(); g.globalAlpha = LL.clamp((D + 8 - R) / 8, 0, 1) * 0.9; g.strokeStyle = C.light; g.lineWidth = 1.6; g.setLineDash([4, 5]); g.beginPath(); g.arc(x, y, Math.max(2, R * cam.k), dir - 0.75, dir + 0.75); g.stroke(); g.restore();
      }
    },
    plume(g, e, s) { const cam = this.cam, a = Math.atan2(-s.vy, s.vx), L = e.plume * cam.k, x = cam.X(s.x), y = cam.Y(s.y); g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,240,190,0.75)'); gr.addColorStop(1, 'rgba(255,106,69,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(16, -2); g.lineTo(L, -L * 0.07); g.lineTo(L, L * 0.07); g.lineTo(16, 2); g.fill(); g.restore(); },
    sprite(g, e, s, icon, r) {
      const cam = this.cam, x = cam.X(s.x), y = cam.Y(s.y), v = Math.hypot(s.vx, s.vy), sel = e.id === this.sel, F = LL.FLAG;
      if (s.dead) { g.strokeStyle = C.danger; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); return; }
      if (sel) { g.strokeStyle = C.line; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(x, y, r + 9, a - 0.38, a + 0.38); g.stroke(); } }
      g.save(); if (!s.live) g.globalAlpha = 0.5; LL.icon(g, icon, x, y, r, v > 0.003 ? Math.atan2(-s.vy, s.vx) : (e.ang || 0), { burn: s.f & F.BURN && s.live, shield: s.f & F.SHIELD, time: LL.settings.motion ? ui.time : 0 }); g.restore();
      if (e.cargo && e.known.tr >= 0 && this.known(e).cargo) { g.strokeStyle = C.line; g.lineWidth = 1.2; g.strokeRect(x + 7, y + 7, 7, 7); }
    },
    known(p) { return this.w.snapOf(p); },
    labels(g, W, H) {
      const w = this.w, cam = this.cam, b = this.belief; const place = (x, y, lines, col) => M.place(g, x, y, lines, col, 'rlab');
      for (const e of w.probes.concat(w.things)) { const s = w.seen(e); if (s && !w.held(e)) M.boxes.push([cam.X(s.x) - 9, cam.Y(s.y) - 9, 18, 18]); }
      if (b && this.beliefDraft) { const p = b.probes.find(q => q.id === this.sel); if (p) this.finishes().forEach((t, i) => { if (t !== null) { const q = p.hist.at(t); M.boxes.push([cam.X(q.x) - 9, cam.Y(q.y) - 9, 18, 18]); } }); }
      for (const p of w.probes) { const s = w.seen(p); if (!s) continue; const age = w.t - s.t, x = cam.X(s.x), y = cam.Y(s.y); place(x + 4, y, s.dead ? [p.name, 'lost'] : p.id === this.sel || (this.hover && this.hover.probe === p) || (w.probes.length <= 3 && !this.beliefDraft) ? [p.name, s.live ? 'seen ' + LL.dur(age) + ' late' : 'no signal'] : [p.name]); }
      for (const e of w.things) { const s = w.seen(e); if (!s || w.held(e) || s.dead) continue; const v = Math.hypot(s.vx, s.vy); place(cam.X(s.x) + 4, cam.Y(s.y), [e.name, (s.live ? 'seen ' + LL.dur(w.t - s.t) + ' late' : 'last seen ' + LL.dur(w.t - s.t) + ' ago') + (v > 0.003 ? ', ' + v.toFixed(2) + ' c' : '')].concat(apparent(s, w.station, v))); }
      // step numbers and arrival times on the draft path
      if (b && this.beliefDraft) {
        const p = b.probes.find(q => q.id === this.sel), F = this.finishes(); let n = 0; const seen = {};
        this.beliefDraft.forEach((o, i) => { n++; if (F[i] === null || !p) return; const q = p.hist.at(F[i]), x = cam.X(q.x), y = cam.Y(q.y), hov = this.hoverOp && i === this.beliefDraft.length - 1, key = Math.round(x / 8) + ',' + Math.round(y / 8), k = seen[key] = (seen[key] || 0) + 1;
          if (k === 1) { g.fillStyle = hov ? 'rgba(233,241,244,0.7)' : C.line; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); LL.text(g, String(n), x, y + 4.5, 12, C.ink, { a: 'center', w: 800 }); }
          if (o.op === 'go' || o.op === 'catch' || o.op === 'ram') M.place(g, x, y, [(o.op === 'ram' ? 'hits ' : o.op === 'catch' ? 'has it ' : 'there ') + LL.clock(F[i])].concat(hov && this.snap ? [this.snap.e.name + ' here at ' + LL.clock(this.snap.t)] : []), C.line, 'abrl', 13); });
        if (this.hoverOp && F[F.length - 1] === null && this.hoverOp.x !== undefined) M.tag(g, cam.X(this.hoverOp.x), cam.Y(this.hoverOp.y), ['not reached'], C.danger, { below: true });
      } else if (this.snap) M.tag(g, cam.X(this.snap.x), cam.Y(this.snap.y), [this.snap.e.name + ' here at ' + LL.clock(this.snap.t)], C.line, { below: true });
      if (this.hover && this.hover.body && !this.beliefDraft) { const q = this.hover.body; M.tag(g, cam.X(q.x), cam.Y(q.y) - 4, [q.name, LL.dur(LL.dist(q, w.station)) + ' away'], C.line); }
      if (this.note && ui.time - this.note.t < 2.6) M.tag(g, ui.mx, ui.my - 22, [this.note.text], C.light, { W, H });
    },
    effects(g, dt) {
      const cam = this.cam, S = this.w.station, sx = cam.X(S.x), sy = cam.Y(S.y);
      for (const f of this.fx) { f.t += dt; if (f.k === 'light') { const q = LL.clamp(f.t / 0.7, 0, 1); if (q >= 1 && f.t > 1.1) { f.dead = 1; continue; } const x = cam.X(f.x), y = cam.Y(f.y), a = LL.lerp(0, 1, Math.max(0, q - 0.35)), k0 = Math.max(0, q - 0.35), k1 = q; g.strokeStyle = f.bad ? C.danger : C.light; g.lineWidth = 2.5; g.globalAlpha = f.t > 0.7 ? 1 - (f.t - 0.7) / 0.4 : 1; g.beginPath(); g.moveTo(LL.lerp(x, sx, k0), LL.lerp(y, sy, k0)); g.lineTo(LL.lerp(x, sx, k1), LL.lerp(y, sy, k1)); g.stroke(); if (f.t > 0.6) { g.beginPath(); g.arc(sx, sy, 10 + (f.t - 0.6) * 50, 0, 7); g.stroke(); } g.globalAlpha = 1; }
        else if (f.k === 'touch') { if (f.t > 0.9) { f.dead = 1; continue; } const x = cam.X(f.x), y = cam.Y(f.y); g.save(); g.globalAlpha = 1 - f.t / 0.9; g.strokeStyle = C.light; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8 + f.t * 26, 0, 7); g.stroke(); g.restore(); }
        else if (f.k === 'send') { if (f.t > 0.5) f.dead = 1; g.globalAlpha = Math.max(0, 1 - f.t * 2); g.fillStyle = C.light; g.beginPath(); g.arc(sx, sy, 12 + f.t * 40, 0, 7); g.fill(); g.globalAlpha = 1; }
        else if (f.k === 'flash') { if (f.t > 1.2) f.dead = 1; if (LL.settings.motion) { g.fillStyle = 'rgba(255,248,225,' + 0.35 * Math.max(0, 1 - f.t / 1.2) + ')'; g.fillRect(0, 0, ui.W, ui.H); } } }
      this.fx = this.fx.filter(f => !f.dead);
    },

    // ---- panels
    top(g, W, L) {
      const w = this.w, x0 = L.l + 16, cw = 424, x = Math.round(L.map.x + L.map.w / 2 - cw / 2), y = 8; ui.block(x, y, cw, 48); LL.card(g, x, y, cw, 48);
      LL.digits(g, LL.clock(w.t), x + 12, y + 34, 26, C.ink, 800);
      const bx = x + cw - 278; if (ui.button('play', bx, y + 8, 40, 32, '', { icon: this.playing || this.ffwd ? 'pause' : 'play', kind: 'main', iconSize: 8, tip: this.playing ? 'Pause (Space)' : 'Start time (Space)', disabled: !!w.outcome })) this.togglePlay();
      if (ui.button('rate3', bx + 46, y + 8, 50, 32, 'Auto', { size: 13, pad: 2, on: this.rate === 3 && !this.ffwd, tip: 'Time runs slowly when a message travels, and fast when nothing happens (A)' })) { this.rate = 3; this.ffwd = false; this.playing = true; }
      ['play', 'play2', 'play3'].forEach((ic, i) => { if (ui.button('rate' + i, bx + 98 + i * 34, y + 8, 35, 32, '', { icon: ic, iconSize: 7, on: this.rate === i && !this.ffwd, tip: RATES[i] + ' minutes each second (, and .)' })) { this.rate = i; this.ffwd = false; this.playing = true; } });
      if (ui.button('skip', bx + 206, y + 8, 64, 32, 'News', { icon: 'next', iconSize: 7, size: 13, on: this.ffwd, pad: 2, tip: 'Skip to the next news (F)', disabled: !!w.outcome })) this.skip();
      if (this.m.watch) LL.text(g, (w.score.pts || 0) + ' points. The watch ends at ' + LL.clock(this.m.endT), x + cw / 2, y + 66, 13, C.dim, { a: 'center', w: 600 });
      if (this.m.limitText) LL.text(g, this.m.limitText(w), x + cw / 2, y + 66, 13, C.light, { a: 'center', w: 600 });
      else if (this.m.deadline) { const left = this.m.deadline - w.t; LL.text(g, 'Time limit ' + LL.clock(this.m.deadline), x + cw / 2, y + 66, 13, left < 120 ? C.danger : C.dim, { a: 'center', w: 600 }); }
    },
    left(g, W, H, L) {
      const w = this.w, x = 8, wd = L.l - 8; ui.block(x, 8, wd, 44); LL.card(g, x, 8, wd, 44); if (ui.button('menu', x + 6, 14, 34, 32, '', { icon: 'menu', iconSize: 8, tip: 'Menu (Esc)' })) this.modal = 'menu'; LL.text(g, this.m.title, x + 50, 36, 18, C.ink, { w: 800 });
      let y = 60; const list = w.probes; const h = list.length > 4 ? 46 : 54;
      for (const p of list) {
        const s = w.seen(p), k = p.known, sel = p.id === this.sel; ui.block(x, y, wd, h); const used = !p.fixed && ui.hit('card:' + p.id, x, y, wd, h, { disabled: k.dead }); LL.card(g, x, y, wd, h, { fill: sel ? '#fffef6' : ui.hot === 'card:' + p.id ? '#f8faf4' : C.paper }); if (sel) { g.fillStyle = C.ink; g.fillRect(x, y, 5, h); }
        g.save(); if (k.dead) g.globalAlpha = 0.45; LL.icon(g, p.cls, x + 24, y + h / 2, 11, -0.5, { color: C.ink, fill: '#cfdbe2' }); LL.text(g, p.name, x + 44, y + 20, 15, C.ink, { w: 800 }); const st = this.state(p); LL.text(g, fitText(g, st.text, wd - 54, 13), x + 44, y + 38, 13, st.bad ? C.dangerInk : C.ink2);
        if (!p.fixed) { const f = k.tr > -1e8 ? p.hist.fuel[Math.max(0, Math.min(p.hist.fuel.length - 1, Math.floor(k.tr / DT) - p.hist.i0))] / p.fuel0 : 1; g.fillStyle = C.rule; g.fillRect(x + wd - 58, y + 12, 48, 5); g.fillStyle = f < 0.2 ? C.dangerInk : C.ink; g.fillRect(x + wd - 58, y + 12, 48 * f, 5); if (ui.over(x + wd - 60, y + 6, 54, 16)) ui.tip = { text: 'Fuel: ' + Math.round(f * 100) + '%', x: x + wd - 34, y: y + 6, h: 14 }; } g.restore();
        ui.ring('card:' + p.id, x, y, wd, h); if (used) this.select(p.id); y += h + 5;
      }
      // goals
      y += 4; const allG = w.goals.filter(q => !q.hidden), goals = this.m.watch ? allG.filter(q => !q.failed).slice(0, 5) : allG, tw = wd - 40; let gh = 30; const hs = goals.map(q => LL.paraH(g, this.goalText(q), tw, 14, { lh: 18, w: 600 })); gh += hs.reduce((a, b) => a + b + 5, 0); const mk = this.marks(), mh = mk.length ? mk.length * 18 + 30 : 0; gh += mh; const co = this.coach(), ch = co ? LL.paraH(g, co, wd - 24, 14, { lh: 19 }) + 16 : 0; gh += ch;
      ui.block(x, y, wd, gh); LL.card(g, x, y, wd, gh); LL.text(g, this.m.watch ? (goals.length ? 'Jobs' + (allG.length > goals.length ? ' (first ' + goals.length + ')' : '') : 'No jobs yet') : 'Goals', x + 12, y + 21, 14, C.ink2, { w: 600 }); let yy = y + 30;
      goals.forEach((q, i) => { g.strokeStyle = q.known ? C.goodInk : C.ink; g.lineWidth = 1.4; g.strokeRect(x + 12.5, yy + 3.5, 12, 12); if (q.known) LL.glyph(g, 'check', x + 18.5, yy + 9.5, 7, C.goodInk); LL.para(g, this.goalText(q), x + 32, yy + 14, tw, 14, q.known ? C.goodInk : C.ink, { lh: 18, w: 600 }); yy += hs[i] + 5; });
      if (mh) { g.fillStyle = C.rule; g.fillRect(x + 12, yy + 3, wd - 24, 1); LL.text(g, 'Forecast: marks arrive at', x + 12, yy + 20, 13, C.ink2); mk.forEach((q, i) => { LL.text(g, q[0], x + 12, yy + 38 + i * 18, 13, C.ink, { w: 600 }); LL.text(g, q[1], x + wd - 12, yy + 38 + i * 18, 13, C.ink, { a: 'right', w: 800 }); }); yy += mh; }
      if (co) { g.fillStyle = '#fff3c4'; g.fillRect(x + 6, yy + 2, wd - 12, ch - 6); LL.para(g, co, x + 12, yy + 18, wd - 24, 14, C.ink, { lh: 19 }); }
      this.leftEnd = y + gh;
    },
    marks() { // when the coming mark of each probe reaches the listener, so that the player can compare them
      const f = [].concat(this.m.focus || [])[0], b = this.belief, w = this.w; if (!f || !b || Array.isArray(this.m.focus)) return []; const t = w.t, out = [];
      for (const p of w.probes) { const s = b.signals.filter(q => q.kind === 'mark' && q.src === p.id && (q.got[f] === undefined || q.got[f] > t)).pop(); if (s && s.got[f] !== undefined) out.push([p.name, LL.clock(s.got[f])]); } return out;
    },
    goalText(q) { if (q.kind === 'data' && !q.plain) { const w = this.w, b = w.ent(q.at); return q.text + (q.known ? '' : ' (' + Math.floor(this.dataKnown(q) / 60) + ' of ' + q.need / 60 + ' h)'); } if ((q.kind === 'scan' || q.kind === 'stones' || q.kind === 'assign') && !q.known) return q.text + ' (' + (q.kind === 'scan' ? this.w.news.filter(n => n.type === 'scan').length : q.have) + ' of ' + (q.kind === 'stones' ? 5 : q.need) + ')'; return q.text; },
    dataKnown(q) { // minutes of data whose light has arrived; follows the light delay
      const i = Math.floor((this.w.t - LL.dist(this.w.ent(q.at), this.w.station)) / DT); return (q.log && q.log[i]) || 0;
    },
    state(p) {
      const w = this.w, k = p.known, s = this.known(p), age = LL.dur(w.t - k.tr); if (k.dead) return { text: 'Lost', bad: true }; if (!k.live) return { text: 'No signal for ' + age, bad: true };
      const o = w.sent.filter(q => q.id === p.id).pop(); if (o && s.order < o.sid) { const q = this.belief && this.belief.signals.find(q => q.id === o.sid), g = q && q.got[p.id]; if (g === undefined && q && q.over) return { text: 'Your order did not arrive', bad: true }; return { text: g !== undefined && g <= w.t ? 'Order there, no answer yet' : 'Order on its way' }; }
      if (p.fixed) return { text: 'Listens. ' + LL.dur(LL.dist(p, w.station)) + ' away' }; if (s.stack) return { text: 'Reflex: ' + LL.opName(s.prog[s.pc] || { op: 'stop' }) }; const op = s.prog[s.pc]; if (op && op.op === 'ram' && this.belief) { const q = this.belief.probes.find(z => z.id === p.id), r = q && q.reports.find(z => z.type === 'hit'); if (r) return { text: 'Hits ' + op.name + ' at ' + LL.clock(r.t), bad: r.t - w.t < 120 }; } return { text: op ? LL.opName(op) : s.reflex ? 'Ready, reflex set' : 'Ready' };
    },
    right(g, W, H, L) {
      const p = this.probe(); if (!p) return; const x = W - 324, wd = 316, w = this.w; let y = 8; const lim = this.m.orderLimit, noMore = lim && w.sent.length >= lim;
      if (p.fixed || p.known.dead) return;
      const refl = this.m.tools.includes('reflex'), tl = this.toolList(), rows = Math.ceil(tl.length / 3), F = this.finishes(), b = this.belief;
      const stepH = this.draft.map((o, i) => 34 + (i === this.edit ? this.editH(o) : 0)), listH = Math.min(H - 250 - rows * 36 - (refl ? 70 : 0), Math.max(58, stepH.reduce((a, c) => a + c, 0) + 8)), fc = this.forecast(p), fh = fc.length * 19 + 10; const h = 62 + rows * 36 + listH + (refl ? 66 : 0) + fh + 58;
      ui.block(x, y, wd, h); LL.card(g, x, y, wd, h); LL.text(g, 'Message to ' + p.name, x + 14, y + 26, 18, C.ink, { w: 800 }); const s = w.seen(p); LL.text(g, noMore ? 'The dish is down. No more messages today.' : 'One-way light time: ' + LL.dur(LL.dist(s || p, w.station)) + (lim ? '. You have ' + (lim - w.sent.length) + ' message.' : ''), x + 14, y + 45, 13, noMore ? C.dangerInk : C.ink2); y += 56;
      const bw = (wd - 28) / 3; tl.forEach((t, i) => { const d = TOOLDEF[t]; if (ui.button('tool:' + t, x + 14 + (i % 3) * bw, y + Math.floor(i / 3) * 36, bw - 4, 32, d[0], { icon: t === 'waitdt' ? 'wait' : t, iconSize: 8, size: 14, pad: 8, a: 'left', on: AIM[t] && this.tool === t, tip: d[1] + ' (' + (i + 1) + ')', disabled: noMore, sound: AIM[t] ? 'click' : 'none' })) this.pick(t); }); y += rows * 36 + 4;
      g.fillStyle = C.rule; g.fillRect(x + 14, y, wd - 28, 1);
      if (!this.draft.length) { const l = this.latest(p), run = l.sent ? l.prog : []; const txt = noMore ? '' : run.length ? 'Last message: ' + run.map(LL.opName).join(', ') + '.' : AIM[this.tool] ? { go: 'Click a place on the map to add a step.', pass: 'Click a point to fly through.', catch: 'Click a moving object to catch it.', ram: 'Click a moving object to intercept it.' }[this.tool] : ''; LL.para(g, fitLines(g, txt, wd - 32, 14, 2), x + 14, y + 24, wd - 28, 14, C.ink2, { lh: 19 }); if (run.length && !noMore && ui.button('copy', x + wd - 84, y + listH - 22, 70, 24, 'Edit it', { icon: 'copy', iconSize: 6, size: 12, pad: 2, tip: 'Copy the last message to change it' })) { this.draft = this.remaining(p).map(o => Object.assign({}, o)); if (!this.draft.length) this.draft = run.map(o => Object.assign({}, o)); this.dirty = true; } }
      else ui.area('steps', x + 8, y + 2, wd - 12, listH, y0 => { let yy = y0 + 4; const x1 = x + 14, w1 = wd - 34; this.draft.forEach((o, i) => { const on = i === this.edit, hh = stepH[i]; if (on) { g.fillStyle = '#fffef6'; g.fillRect(x1 - 4, yy, w1 + 8, hh - 2); } if (ui.hit('step:' + i, x1, yy, w1 - 76, 32)) this.edit = on ? -1 : i; g.fillStyle = C.ink; g.beginPath(); g.arc(x1 + 10, yy + 16, 9, 0, 7); g.fill(); LL.text(g, String(i + 1), x1 + 10, yy + 20.5, 12, C.paper, { a: 'center', w: 800 }); LL.text(g, fitText(g, LL.opName(o), w1 - 108, 14, 600), x1 + 26, yy + (F[i] ? 14 : 21), 14, ui.hot === 'step:' + i ? '#1b5597' : C.ink, { w: 600 }); if (F[i]) LL.text(g, 'done ' + LL.clock(F[i]), x1 + 26, yy + 29, 12, C.ink2); ui.ring('step:' + i, x1, yy, w1 - 76, 32);
          const sm = { size: 10, kind: 'ghost', iconSize: 6 }; if (ui.button('up:' + i, x1 + w1 - 76, yy + 4, 24, 24, '', Object.assign({ icon: 'up', disabled: i === 0, tip: 'Move up' }, sm))) this.swap(i, i - 1); if (ui.button('dn:' + i, x1 + w1 - 52, yy + 4, 24, 24, '', Object.assign({ icon: 'down', disabled: i === this.draft.length - 1, tip: 'Move down' }, sm))) this.swap(i, i + 1); if (ui.button('rm:' + i, x1 + w1 - 28, yy + 4, 26, 24, '', Object.assign({ icon: 'x', tip: 'Remove', sound: 'del' }, sm))) { this.kill = i; } if (on) this.editor(g, o, i, x1, yy + 34, w1); yy += hh; }); return yy - y0 + 2; });
      if (this.kill !== undefined && this.kill !== null) { this.draft.splice(this.kill, 1); this.kill = null; this.edit = -1; this.dirty = true; }
      y += listH;
      if (refl) { g.fillStyle = C.rule; g.fillRect(x + 14, y, wd - 28, 1); LL.text(g, 'Reflex', x + 14, y + 22, 14, C.ink, { w: 800 }); const on = !!this.rf; const v = ui.seg('rf', x + 74, y + 6, wd - 88, 24, [[false, 'None'], [true, 'On flash, shield']], on, { size: 13 }); if (v !== on) { this.rf = v ? { when: 'flash', ops: [{ op: 'shield', d: 240 }] } : null; this.dirty = true; } if (this.rf) { const o = this.rf.ops[0], d = this.nudge('rfd', x + 74, y + 34, o.d, [-60, -10, 10, 60], g, LL.dur(o.d)); if (d !== o.d) { this.rf = { when: 'flash', ops: [{ op: 'shield', d: LL.clamp(d, 10, 1200) }] }; this.dirty = true; } } y += 66; }
      g.fillStyle = C.rule; g.fillRect(x + 14, y, wd - 28, 1); fc.forEach((f, i) => { LL.text(g, f[0], x + 14, y + 20 + i * 19, 13, f[2] ? C.dangerInk : C.ink2, { w: f[2] ? 600 : 400 }); if (f[1]) LL.text(g, f[1], x + wd - 14, y + 20 + i * 19, 13, C.ink, { a: 'right', w: 600 }); }); y += fh;
      if (ui.button('send', x + 14, y + 8, wd - 108, 40, 'Send message', { kind: 'main', size: 17, disabled: !this.canSend(), tip: 'Enter', sound: 'none' })) this.send(); if (ui.button('clear', x + wd - 88, y + 8, 74, 40, 'Clear', { size: 14, pad: 4, disabled: !this.draft.length, sound: 'del' })) { this.draft = []; this.edit = -1; this.dirty = true; }
      this.rightEnd = y + 58;
    },
    swap(i, j) { const d = this.draft; [d[i], d[j]] = [d[j], d[i]]; if (this.edit === i) this.edit = j; else if (this.edit === j) this.edit = i; this.dirty = true; },
    editH(o) { return o.op === 'wait' ? (this.m.noClock ? 32 : 62) : o.op === 'shield' || o.op === 'go' || o.op === 'catch' || o.op === 'ram' ? 32 : 0; },
    nudge(id, x, y, v, steps, g, label) { // value with step buttons on both sides
      const neg = steps.filter(s => s < 0), pos = steps.filter(s => s > 0), bw = 32, lab = steps.length > 4 ? 82 : 96; let X = x; const f = s => (s > 0 ? '+' : '') + (Math.abs(s) >= 60 && s % 60 === 0 ? s / 60 + 'h' : s);
      for (const s of neg) { if (ui.button(id + s, X, y, bw, 26, f(s), { size: 12, pad: 1 })) v += s; X += bw + 1; } LL.text(g, label, X + lab / 2, y + 18, 14, C.ink, { a: 'center', w: 800 }); X += lab; for (const s of pos) { if (ui.button(id + s, X, y, bw, 26, f(s), { size: 12, pad: 1 })) v += s; X += bw + 1; } return v;
    },
    editor(g, o, i, x, y, wd) {
      const set = () => { this.dirty = true; };
      if (o.op === 'go' || o.op === 'catch' || o.op === 'ram') { LL.text(g, 'Top speed', x + 4, y + 17, 12, C.ink2); const v = ui.seg('cr' + i, x + 66, y, wd - 70, 25, LL.CRUISES.map(c => [c, c + ' c']), o.cruise || 0.3, { size: 12 }); if (v !== (o.cruise || 0.3)) { o.cruise = v; this.cruise = v; set(); } }
      if (o.op === 'shield') { const v = this.nudge('sh' + i, x + 14, y, o.d, [-60, -10, 10, 60], g, LL.dur(o.d)); if (v !== o.d) { o.d = LL.clamp(v, 10, 2000); set(); } }
      if (o.op === 'wait') {
        let yy = y; if (!this.m.noClock) { const v = ui.seg('wk' + i, x + 2, yy, wd - 6, 25, [['clock', 'Until'], ['dt', 'For'], ['hear', this.m.call ? 'Until the call' : 'Until a mark']], o.kind, { size: 12 }); if (v !== o.kind) { o.kind = v; if (v === 'dt' && !o.d) o.d = 60; if (v === 'clock' && !o.t) o.t = Math.ceil(this.w.t / 10) * 10 + 60; if (v === 'hear') o.sig = this.m.call ? 'call' : 'mark'; set(); } yy += 30; }
        if (o.kind === 'clock') { const v = this.nudge('wt' + i, x - 1, yy, o.t, [-60, -10, -1, 1, 10, 60], g, LL.clock(o.t).replace('day ', 'd')); if (v !== o.t) { o.t = Math.max(0, v); set(); } } else if (o.kind === 'dt') { const v = this.nudge('wd' + i, x - 1, yy, o.d, [-60, -10, -1, 1, 10, 60], g, LL.dur(o.d)); if (v !== o.d) { o.d = Math.max(1, v); set(); } }
      }
    },
    cover() { return ['Shield is enough up to', LL.dur(Math.max(0, (this.rf.ops[0].d - 120) / 1.5)) + ' from the Sun']; },
    forecast(p) { // lines under the program
      const b = this.belief, out = []; if (!b || !this.beliefDraft) { if (this.rf) out.push(this.cover()); return out; } const d = b.draft, q = b.probes.find(z => z.id === p.id); if (!d || !q) return out;
      if (b.assume && this.draft.some(o => o.sig === 'call')) out.push(['If it calls at ' + LL.clock(b.assume.t) + ':', '']);
      if (d.got === undefined) { out.push(['The order will not arrive: no clear line.', '', true]); return out; } out.push(['Order arrives', LL.clock(d.got)]); if (this.rf) out.push(this.cover());
      const F = this.finishes(), last = F[F.length - 1]; if (last) { const e = q.hist.at(last); out.push(['You see the end', LL.clock(last + Math.hypot(e.x - this.w.station.x, e.y - this.w.station.y))]); } else if (F.length) out.push(['Not finished in this forecast', '', true]);
      out.push(['Fuel at the end', Math.round(100 * q.fuel / p.fuel0) + '%', q.fuel <= 0]);
      const mk = b.signals.filter(s => s.kind === 'mark' && s.src === p.id && s.t >= this.w.t).pop(); if (mk) { const f = this.m.focus; if (f) for (const q of [].concat(f)) { const n = this.w.ent(q), at = mk.got[q]; out.push(['Mark reaches ' + (n.icon === 'visitor' ? 'the ' : '') + n.name, at === undefined ? 'never' : LL.clock(at), at === undefined]); } else out.push(['Mark is sent', LL.clock(mk.t)]); if (this.m.noClock) { const g = q.g; out.push(['Ship clock speed', Math.round(100 / g) + '%']); } }
      const dead = q.reports.find(r => r.type === 'lost'); if (dead) out.push(['Danger: the storm hits it at ' + LL.clock(dead.t), '', true]);
      for (const z of this.m.map.zones || []) { const n = q.hist.x.length; for (let i = 0; i < n; i++) { const t = (q.hist.i0 + i) * DT; if (t > (z.until || 1e9)) break; if (t > this.w.t && Math.hypot(q.hist.x[i] - z.x, q.hist.y[i] - z.y) < z.r) { out.push(['Danger: it enters the ' + z.text.split(' ')[0] + ' at ' + LL.clock(t), '', true]); break; } } }
      return out;
    },
    bottom(g, W, H, L, dt) {
      const w = this.w, x = L.l + 16, wd = Math.min(560, W - L.l - (this.probe() ? 330 : 16) - 24), all = w.news.filter(n => n.type !== 'radio' && n.type !== 'chat' && !(n.type === 'toa' && n.sig === 'mark')), n = this.logOpen ? Math.min(14, all.length) : Math.min(3, all.length);
      const h = this.logOpen ? 14 * 19 + 34 : Math.max(1, n) * 19 + 12, y = H - h - 8; if (all.length || this.logOpen) {
        ui.block(x, y, wd, h); if (this.logOpen) LL.card(g, x, y, wd, h); else { g.fillStyle = 'rgba(5,30,62,0.72)'; g.fillRect(x, y, wd, h); } const col = this.logOpen ? C.ink : C.line, dim = this.logOpen ? C.ink2 : C.dim; if (this.logOpen) LL.text(g, 'All news, oldest first', x + 12, y + 20, 14, C.ink2, { w: 600 });
        const row = (e, yy) => { LL.digits(g, LL.clock(e.t).replace('day ', 'd'), x + 10, yy, 13, dim); LL.text(g, fitText(g, (e.type === 'goal' ? 'Goal done: ' : '') + e.text + (e.t - e.tr > 1.5 && e.type !== 'goal' ? ' (it happened at ' + LL.clock(e.tr) + ')' : ''), wd - 90, 13), x + 72, yy, 13, e.bad ? (this.logOpen ? C.dangerInk : C.danger) : e.type === 'goal' ? (this.logOpen ? C.goodInk : C.good) : col, { w: e.type === 'goal' || e.bad ? 600 : 400 }); };
        if (this.logOpen) ui.area('log', x + 2, y + 28, wd - 6, h - 32, y0 => { all.forEach((e, i) => row(e, y0 + 14 + i * 19)); return all.length * 19 + 4; }); else all.slice(-n).forEach((e, i) => row(e, y + 19 + i * 19));
        if (ui.button('log', x + wd - 30, y + 4, 26, 22, '', { icon: this.logOpen ? 'x' : 'up', iconSize: 6, kind: this.logOpen ? 'ghost' : 'blue', tip: 'All news (L)' })) this.logOpen = !this.logOpen; if (this.logOpen && !this.logWas) (ui.scroll.log = ui.scroll.log || { y: 0, h: 0 }).to = 1e6; this.logWas = this.logOpen;
      }
      if (this.radio && this.radio.type === 'chat' && ui.time - this.radioT > 5 + this.radio.text.length / 14) this.radio = null;
      if (this.radio && !this.logOpen) { const rw = Math.min(wd, 480), th = LL.paraH(g, this.radio.text, rw - 28, 16, { lh: 22 }), rh = th + 74, ry = y - rh - 10; ui.block(x, ry, rw, rh); LL.card(g, x, ry, rw, rh, { fill: '#fffef6' }); LL.text(g, this.radio.who, x + 14, ry + 24, 15, C.ink2, { w: 800 }); LL.para(g, this.radio.text, x + 14, ry + 48, rw - 28, 16, C.ink, { lh: 22 }); if (ui.button('radio', x + rw - 94, ry + rh - 38, 80, 28, this.radio.type === 'chat' ? 'Close' : 'Understood', { size: 13, pad: 2, kind: 'main' })) { this.radio = this.radioQ.shift() || null; if (this.radio) LL.sfx('radio'); } }
      // chart tools
      const bx = W - 40 - (this.probe() ? 324 : 0), by = H - 40; if (ui.button('fit', bx, by, 32, 32, '', { icon: 'fit', kind: 'blue', iconSize: 8, tip: 'Show the full map (0)' })) this.fitted = false; ui.block(bx - 40, by, 72, 32); if (ui.button('ghosts', bx - 38, by, 32, 32, '', { icon: 'pass', kind: 'blue', iconSize: 8, on: LL.settings.ghosts, tip: 'Show forecasts for everything (G)' })) LL.settings.ghosts = !LL.settings.ghosts;
      if (!this.probe() && !w.outcome) LL.text(g, 'Select a probe', W - 60, 40, 15, C.dim, { a: 'right' });
    },
    modals(g, W, H) {
      ui.block(0, 0, W, H); g.fillStyle = 'rgba(3,18,40,0.6)'; g.fillRect(0, 0, W, H); const w = this.w, k = this.modal, wd = 430; const box = (h, title) => { const x = (W - wd) / 2, y = (H - h) / 2; LL.card(g, x, y, wd, h); LL.text(g, title, x + 24, y + 42, 26, C.ink, { w: 800 }); return [x + 24, y + 58]; };
      const B = (id, x, y, l, o) => ui.button(id, x, y, wd - 48, 40, l, o);
      if (k === 'menu') { let [x, y] = box(424, 'Paused'); if (B('m:resume', x, y + 8, 'Continue', { kind: 'main' }) || ui.key('Escape')) this.modal = null; if (B('m:back', x, y + 56, 'Go back to an earlier message', { disabled: !w.sent.length })) this.modal = 'rewind'; if (B('m:restart', x, y + 104, 'Restart this mission')) this.rewind(0); if (B('m:brief', x, y + 152, 'Read the briefing')) this.modal = 'brief'; if (B('m:hint', x, y + 200, 'Give me a hint', { disabled: !LL.HINTS[this.m.id] })) this.modal = 'hint'; if (B('m:set', x, y + 248, 'Settings')) LL.app.go('settings', { back: 'game' }); if (B('m:quit', x, y + 296, 'Save and leave')) { this.save(); LL.app.leave(this.m); } }
      else if (k === 'brief' || k === 'hint' || k === 'fhint') { const tx = k !== 'brief' ? LL.HINTS[this.m.id] : this.m.brief.join('\n\n'), th = LL.paraH(g, tx, wd - 48, 16, { lh: 23 }); let [x, y] = box(th + 140, k !== 'brief' ? 'Hint' : this.m.title); LL.para(g, tx, x, y + 26, wd - 48, 16, C.ink, { lh: 23 }); if (B('m:ok', x, y + th + 26, 'Continue', { kind: 'main' }) || ui.key('Escape')) this.modal = k === 'fhint' ? 'fail' : null; }
      else if (k === 'rewind') { const s = w.sent, rows = Math.min(8, s.length); let [x, y] = box(200 + rows * 38, 'Go back to a message'); LL.text(g, 'Time returns to the moment before you sent it.', x, y + 14, 14, C.ink2); ui.area('rw', x, y + 28, wd - 44, rows * 38, y0 => { s.forEach((o, i) => { const p = w.ent(o.id); if (ui.button('rw:' + i, x, y0 + i * 38, wd - 56, 34, fitText(g, LL.clock(o.t) + '  ' + p.name + ': ' + (o.prog.map(LL.opName).join(', ') || 'reflex only'), wd - 80, 14, 600), { a: 'left', size: 14 })) this.want = i; }); return s.length * 38; }); if (this.want !== undefined && this.want !== null) { const i = this.want; this.want = null; this.rewind(i); return; } if (B('m:close', x, y + 40 + rows * 38, 'Close', {}) || ui.key('Escape')) this.modal = w.outcome ? 'fail' : 'menu'; }
      else if (k === 'fail') { const why = w.outcome.why; const th = LL.paraH(g, why, wd - 48, 17, { lh: 24 }); let [x, y] = box(th + 328, 'Not this time'); LL.para(g, why, x, y + 26, wd - 48, 17, C.ink, { lh: 24 }); y += th + 28; if (B('f:back', x, y, 'Go back to a message', { kind: 'main', disabled: !w.sent.length })) { if (w.sent.length > 1) this.modal = 'rewind'; else return this.rewind(0); } if (B('f:again', x, y + 48, 'Restart')) { this.rewind(0); return; } if (B('f:true', x, y + 96, 'See what really happened')) LL.app.go('debrief'); if (B('f:hint', x, y + 144, 'Give me a hint', { disabled: !LL.HINTS[this.m.id] })) this.modal = 'fhint'; if (B('f:quit', x, y + 192, 'Leave')) LL.app.leave(this.m); }
      else if (k === 'win') { const st = LL.starsFor(this.m, w), t = this.m.done || 'Done.', th = LL.paraH(g, t, wd - 48, 17, { lh: 24 }); let [x, y] = box(th + 250 + st.length * 28, 'Complete'); LL.para(g, t, x, y + 26, wd - 48, 17, C.ink, { lh: 24 }); y += th + 30; st.forEach((s, i) => { LL.glyph(g, 'star', x + 10, y + 6 + i * 28, 9, s.ok ? '#c69200' : C.rule, s.ok); LL.text(g, s.text, x + 30, y + 12 + i * 28, 15, s.ok ? C.ink : C.ink2, { w: s.ok ? 600 : 400 }); }); y += st.length * 28 + 14; if (B('w:next', x, y, LL.app.nextLabel(this.m), { kind: 'main' })) LL.app.afterWin(this.m); if (B('w:true', x, y + 48, 'See what really happened')) LL.app.go('debrief'); if (B('w:again', x, y + 96, 'Play it again')) this.rewind(0); }
    }
  };
  // How fast does the picture of a thing seem to come? Each new picture has a shorter way to go.
  const apparent = (s, S, v) => { const vr = (s.vx * (S.x - s.x) + s.vy * (S.y - s.y)) / (Math.hypot(S.x - s.x, S.y - s.y) || 1); return v > 0.35 && vr > 0.35 && s.live ? ['its picture moves at ' + (vr / (1 - vr)).toFixed(1) + ' c'] : []; };
  const fitText = LL.fitText = (g, s, w, size, wt) => { if (LL.width(g, s, size, wt) <= w) return s; while (s.length > 1 && LL.width(g, s + '…', size, wt) > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
  const fitLines = LL.fitLines = (g, s, w, size, n) => { const L = LL.wrap(g, s, w, size); return L.length <= n ? s : L.slice(0, n).join(' ').replace(/.{3}$/, '…'); };
})(typeof window !== 'undefined' ? window : globalThis);
