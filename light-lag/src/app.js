// All screens other than the mission itself, and the saved data.
(function (root) {
  const LL = root.LL, C = LL.C, ui = LL.ui, DT = LL.DT, G = LL.G, M = LL.map;
  const KEY = 'light-lag-1';
  const DEF = () => ({ v: 1, done: {}, letters: {}, current: null, watch: { best: 0, runs: 0 }, reply: null, ended: false, settings: { music: 0.6, sfx: 0.7, scale: 1, motion: true, hints: true, ghosts: true, pauseNews: true } });
  LL.load = function () {
    let d = null; try { d = JSON.parse(root.localStorage.getItem(KEY)); } catch (e) { /* no storage */ }
    const s = DEF(); if (d && d.v === 1) { Object.assign(s, d); s.settings = Object.assign(DEF().settings, d.settings); } LL.store = s; LL.settings = s.settings;
  };
  LL.persist = function () { try { root.localStorage.setItem(KEY, JSON.stringify(LL.store)); LL.saveFail = false; } catch (e) { LL.saveFail = true; } };
  LL.load();

  const A = LL.app = {
    screen: 'title', arg: null, t: 0, sel: null, debug: false,
    go(s, arg) { if (s !== this.screen) LL.sfx('page'); this.prev = this.screen; this.screen = s; this.arg = arg || {}; this.t = 0; ui.focus = null; ui.active = null; if (s === 'debrief') D.open(G.w, G.m); if (s === 'letters') { L.id = (arg && arg.id) || L.first(); } if (s === 'ending') E.open(); },
    open(id) { const m = LL.mission(id); return !!m && (LL.settings.unlock || !m.act || m.extra || LL.MISSIONS.indexOf(m) === 0 || !!LL.store.done[LL.MISSIONS[LL.MISSIONS.indexOf(m) - 1].id]); },
    play(m, saved) { G.start(m, saved); this.go('game'); G.save(); },
    resume() { const c = LL.store.current; if (!c) return; const m = c.seed !== undefined && c.seed !== null ? LL.watchMission(c.seed) : LL.mission(c.id); if (!m) { LL.store.current = null; return; } this.play(m, c); },
    leave(m) { this.go(m.watch ? 'watch' : 'campaign'); },
    won(m, w, st) {
      const S = LL.store; if (m.watch) { const p = w.score.pts || 0; S.watch.runs++; if (p > S.watch.best) { S.watch.best = p; S.watch.seed = m.seed; } return; } const n = st.filter(s => s.ok).length, o = S.done[m.id]; if (m.act && !m.extra && !o) { S.sent = (S.sent || 0) + w.sent.length; S.light = Math.round((S.light || 0) + w.sent.reduce((a, s) => { const q = w.signals.find(z => z.id === s.sid); return a + (q && q.got[s.id] ? q.got[s.id] - s.t : 0); }, 0)); }
      S.done[m.id] = { stars: Math.max(n, o ? o.stars : 0), t: Math.min(w.outcome.t, o ? o.t : 1e9), orders: Math.min(w.sent.length, o ? o.orders : 1e9) };
      if (m.id === 'stones') S.stones = Math.max(S.stones || 0, w.score.stones);
    },
    nextLabel(m) { if (m.id === 'reply') return 'Speak to the Visitor'; return LL.LETTERS[m.id] ? 'Read the letter from Ines' : 'Continue'; },
    afterWin(m) { if (m.id === 'reply') return this.go('ending'); if (LL.LETTERS[m.id]) { this.go('letters', { id: m.id, next: true }); } else this.leave(m); },
    tune() { const s = this.screen; if (s === 'game' || s === 'debrief' || s === 'brief') { const a = (s === 'brief' ? this.arg.m : G.m).act || 2; return 'act' + a; } return s === 'ending' || (this.arg && this.arg.end) ? 'end' : 'title'; },
    // one frame. W and H are in interface units.
    frame(g, W, H, dt) {
      this.t += dt; LL.audio.vol.music = LL.settings.music; LL.audio.vol.sfx = LL.settings.sfx; LL.audio.play(this.tune());
      (S[this.screen] || S.title)(g, W, H, dt);
    }
  };

  // ---- shared pieces
  const blue = (g, W, H) => g.drawImage(LL.blueprint(Math.round(W * ui.s), Math.round(H * ui.s)), 0, 0, W, H);
  const head = (g, W, t, back) => { LL.text(g, t, 40, 62, 34, C.line, { w: 800 }); if (ui.button('back', W - 140, 32, 100, 38, 'Back', { kind: 'blue' }) || ui.key('Escape')) A.go(back); };
  const stars = (g, x, y, n, tot, r, on, off) => { for (let i = 0; i < tot; i++) LL.glyph(g, 'star', x + i * (r * 2 + 4), y, r, i < n ? on : off, i < n); };

  const S = {};
  // ---- title: the print shows a station, a probe, and a signal that crosses at a constant speed
  S.title = function (g, W, H, dt) {
    const m = Math.min(W, H) * 0.05, box = { x: m + 12, y: m, w: W - 2 * m - 24, h: H - 2 * m };
    g.drawImage(LL.brushed(Math.round(W * ui.s), Math.round(H * ui.s), { x: Math.round(box.x * ui.s), y: Math.round(box.y * ui.s), w: Math.round(box.w * ui.s), h: Math.round(box.h * ui.s) }), 0, 0, W, H);
    // scene
    const sx = W * 0.60, sy = H * 0.36, px = W * 0.83, py = H * 0.62, D = Math.hypot(px - sx, py - sy), T = LL.settings.motion ? A.t : 2.2, per = 9, u = (T % per), v = D / 3;
    g.save(); g.beginPath(); g.rect(box.x + 6, box.y + 6, box.w - 14, box.h - 10); g.clip();
    g.strokeStyle = 'rgba(233,241,244,0.13)'; g.lineWidth = 1; for (let i = 1; i < 14; i++) { g.beginPath(); g.arc(sx, sy, i * D / 5, 0, 7); g.stroke(); }
    LL.body(g, 'saturn', sx, sy, Math.min(W, H) * 0.075, Math.PI * 0.8, ui.s); LL.body(g, 'rock', W * 0.52, H * 0.83, 13, Math.PI, ui.s); LL.body(g, 'jupiter', W * 0.9, H * 0.2, 24, Math.PI, ui.s);
    const turned = u > 3, a = -0.9 + (turned ? Math.min(1, (u - 3) / 0.8) * 1.6 : 0), q = turned ? Math.max(0, u - 3.8) : 0, X = px + Math.cos(a) * q * q * 3.2, Y = py + Math.sin(a) * q * q * 3.2;
    const seenT = u - 3; // the station still sees the old probe
    for (const t0 of [0, -per]) { const R = (T % per - t0) * v; if (R > 0 && R < W) { g.globalAlpha = LL.clamp(1.3 - R / (D * 2.2), 0, 1); g.strokeStyle = C.light; g.lineWidth = 2.5; g.beginPath(); g.arc(sx, sy, R, 0, 7); g.stroke(); g.globalAlpha *= 0.12; g.lineWidth = 14; g.beginPath(); g.arc(sx, sy, Math.max(0, R - 7), 0, 7); g.stroke(); g.globalAlpha = 1; } }
    if (u > 3) { const R = (u - 3) * v; g.globalAlpha = LL.clamp(1.2 - R / (D * 1.6), 0, 1); g.strokeStyle = C.light; g.lineWidth = 1.5; g.setLineDash([4, 6]); g.beginPath(); g.arc(px, py, R, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    const old = u < 6.2; if (old) LL.icon(g, 'kestrel', px, py, 21, -0.9, {}); LL.icon(g, 'kestrel', X, Y, 21, a, { ghost: old, color: old ? C.ghost : C.line, burn: turned && !old, time: ui.time, lw: old ? 1.3 : 1.5 });
    g.restore();
    const x = box.x + Math.max(36, box.w * 0.055), ts = Math.min(118, W * 0.092); let y = box.y + box.h * 0.27;
    g.save(); g.font = LL.font(ts, 800); g.textAlign = 'left'; g.strokeStyle = C.ghost; g.lineWidth = 1.2; g.setLineDash([4, 4]); g.strokeText('Light Lag', x + ts * 0.16, y - ts * 0.09); g.restore(); LL.text(g, 'Light Lag', x, y, ts, C.line, { w: 800 });
    LL.text(g, 'You command from here. It happens over there, later.', x + 3, y + ts * 0.26 + 26, 19, C.dim);
    const cur = LL.store.current, any = Object.keys(LL.store.done).length; const bw = 270; y = box.y + box.h * 0.45; const it = []; if (cur) it.push(['resume', 'Continue mission', () => A.resume(), 1]); it.push(['campaign', any ? 'Campaign' : 'Start', () => any ? A.go('campaign') : A.go('brief', { m: LL.MISSIONS[0] }), !cur]); if (any || LL.settings.unlock) it.push(['watch', 'Open watch', () => A.go('watch')]); if (any) it.push(['letters', 'Letters', () => A.go('letters')]); it.push(['facts', 'What is real', () => A.go('facts')], ['settings', 'Settings', () => A.go('settings', { back: 'title' })]);
    const bh = Math.min(46, (box.h * 0.5 - 20) / it.length - 6); for (const [id, l, f, main] of it) { if (ui.button('t:' + id, x, y, bw, bh, l, { kind: main ? 'light' : 'blue', a: 'left', size: 18, pad: 16 })) f(); y += bh + 7; }
    if (LL.saveFail) LL.text(g, 'This browser does not let the game save.', x, box.y + box.h - 18, 13, C.danger);
  };

  // ---- campaign
  const ACTS = [['Act 1', 'Ceres', 'Minutes'], ['Act 2', 'Titan', 'Hours'], ['Act 3', 'Triton and Ceres', 'Days']];
  S.campaign = function (g, W, H) {
    blue(g, W, H); head(g, W, 'Campaign', 'title');
    const cols = 3, gap = 22, x0 = 40, cw = (W - 80 - gap * 2) / 3, extra = (LL.EXTRA || []), y0 = 104, bottom = 74, ch = Math.min(112, (H - y0 - bottom - 60) / 4 - 10);
    ACTS.forEach((a, i) => { const x = x0 + i * (cw + gap); LL.text(g, a[1], x, y0 + 14, 22, C.line, { w: 800 }); LL.text(g, a[2], x + cw, y0 + 14, 15, C.dim, { a: 'right' });
      LL.MISSIONS.filter(m => m.act === i + 1).forEach((m, j) => tile(g, m, x, y0 + 28 + j * (ch + 10), cw, ch)); });
    const y = H - 66; if (extra.length) { const n = extra.filter(m => LL.store.done[m.id]).length; if (ui.button('files', 40, y, 250, 42, 'Side files (' + n + ' of ' + extra.length + ')', { kind: 'blue', disabled: !A.open('flash') && !LL.store.done.breath, tip: 'Short puzzles. They open after "One breath".' })) A.go('files'); }
    if (ui.button('watch', 304, y, 170, 42, 'Open watch', { kind: 'blue' })) A.go('watch'); if (ui.button('letters', 488, y, 150, 42, 'Letters', { kind: 'blue', disabled: !Object.keys(LL.store.done).length })) A.go('letters'); if (LL.store.ended && ui.button('ending', 652, y, 170, 42, 'See the ending', { kind: 'blue' })) A.go('ending');
    const tot = LL.MISSIONS.concat(extra).reduce((s, m) => s + ((LL.store.done[m.id] || {}).stars || 0), 0); LL.glyph(g, 'star', W - 130, y + 21, 10, C.light, true); LL.text(g, tot + ' of ' + (LL.MISSIONS.length + extra.length) * 3, W - 112, y + 27, 17, C.line, { w: 600 });
  };
  function tile(g, m, x, y, w, h) {
    const open = A.open(m.id) || m.extra, d = LL.store.done[m.id], id = 'm:' + m.id, used = ui.hit(id, x, y, w, h, { disabled: !open }), hot = ui.hot === id; const next = open && !d;
    if (open) { LL.card(g, x, y, w, h, { fill: hot ? '#fffef6' : C.paper }); } else { g.strokeStyle = C.faint; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
    if (next && !m.extra) { g.fillStyle = C.light; g.fillRect(x, y, 6, h); }
    const col = open ? C.ink : C.faint; LL.text(g, m.title, x + 20, y + 32, 21, col, { w: 800 }); if (!open) LL.glyph(g, 'lock', x + w - 26, y + 26, 9, C.faint); else stars(g, x + w - 74, y + 26, d ? d.stars : 0, 3, 8, '#c69200', C.rule);
    if (open && h > 62) LL.para(g, LL.fitLines(g, m.brief[0], w - 40, 14, Math.max(1, Math.floor((h - 44) / 19))), x + 20, y + 54, w - 40, 14, C.ink2, { lh: 19 });
    ui.ring(id, x, y, w, h); if (used) A.go('brief', { m });
  }
  S.files = function (g, W, H) {
    blue(g, W, H); head(g, W, 'Side files', 'campaign'); LL.text(g, 'Short puzzles. Each one uses a single idea.', 40, 92, 16, C.dim); const cw = (W - 80 - 44) / 3, L = LL.EXTRA || [], ch = 118;
    ui.area('files', 32, 112, W - 60, H - 130, y0 => { L.forEach((m, i) => tile(g, m, 40 + (i % 3) * (cw + 22), y0 + 8 + Math.floor(i / 3) * (ch + 14), cw, ch)); return Math.ceil(L.length / 3) * (ch + 14) + 20; });
  };

  // ---- briefing
  S.brief = function (g, W, H) {
    const m = A.arg.m, back = m.watch ? 'watch' : m.extra ? 'files' : 'campaign'; blue(g, W, H); if (A.pre !== m) { A.pre = m; A.preW = new LL.World(m); }
    const w = A.preW, cw = Math.min(500, W * 0.44), x = 40, cam = new LL.Cam(); cam.fit(m.view, { x: cw + 70, y: 60, w: W - cw - 110, h: H - 120 });
    M.rings(g, cam, w.station, W, H); M.shadow(g, cam, w, W, H); M.zones(g, cam, w); M.bodies(g, cam, w, ui.s);
    for (const e of w.things) { const s = w.seen(e); if (s) { M.track(g, cam, w, e, W, H, true); LL.icon(g, e.icon, cam.X(s.x), cam.Y(s.y), 11, Math.atan2(-s.vy, s.vx)); LL.text(g, e.name, cam.X(s.x) + 14, cam.Y(s.y) + 4, 13, C.line, { w: 600 }); } }
    for (const p of w.probes) { const s = w.seen(p); if (s) { LL.icon(g, p.cls, cam.X(s.x), cam.Y(s.y), 11, 0); M.place(g, cam.X(s.x), cam.Y(s.y), [p.name], C.line); } }
    LL.card(g, x, 32, cw, H - 64); let y = 82; LL.text(g, m.title, x + 30, y, 34, C.ink, { w: 800 }); y += 14;
    const foot = 168; ui.area('brief', x + 10, y, cw - 20, H - 32 - y - foot, y0 => { let yy = y0 + 24; for (const p of m.brief) yy = LL.para(g, p, x + 30, yy, cw - 64, 17, C.ink, { lh: 25 }) + 10; return yy - y0; });
    y = H - 32 - foot + 8; g.fillStyle = C.rule; g.fillRect(x + 30, y - 6, cw - 60, 1); const s = m.stars || {}; const t = ['Finish the mission']; if (s.stones) t.push('Save all 5 stones'); else if (s.orders) t.push('Send at most ' + s.orders + (s.orders === 1 ? ' message' : ' messages')); if (s.time) t.push('Finish by ' + LL.clock(s.time)); if (m.watch) { t.length = 0; t.push('The watch ends at ' + LL.clock(m.endT)); }
    t.forEach((q, i) => { LL.glyph(g, m.watch ? 'wait' : 'star', x + 40, y + 16 + i * 25, 9, '#c69200'); LL.text(g, q, x + 60, y + 22 + i * 25, 15, C.ink); });
    if (ui.button('begin', x + 30, H - 92, cw - 190, 44, 'Take the desk', { kind: 'main', size: 18 }) || ui.key('Enter')) A.play(m); if (ui.button('back', x + cw - 150, H - 92, 120, 44, 'Back') || ui.key('Escape')) A.go(back);
  };

  // ---- the mission
  S.game = (g, W, H, dt) => G.frame(g, W, H, dt);

  // ---- debrief: the truth, as a chart or as a spacetime diagram
  const D = {
    open(w, m) { this.w = w; this.m = m; this.T = w.outcome ? w.t : w.t; this.t = 0; this.play = true; this.view = this.view || 'chart'; this.cam = null; }
  };
  S.debrief = function (g, W, H, dt) {
    const w = D.w, m = D.m; blue(g, W, H); const box = { x: 40, y: 92, w: W - 80, h: H - 92 - 100 };
    if (D.play) { D.t += dt * D.T / 14; if (D.t >= D.T) { D.t = D.T; D.play = false; } }
    if (D.view === 'chart') D.chart(g, W, H, box); else D.space(g, W, H, box);
    g.fillStyle = 'rgba(5,30,62,0.6)'; g.fillRect(0, 0, W, 84); LL.text(g, 'What really happened', 40, 54, 30, C.line, { w: 800 });
    const v = ui.seg('dv', W - 560, 26, 300, 36, [['chart', 'Chart'], ['space', 'Spacetime diagram']], D.view, { kind: 'blue', size: 14 }); if (v !== D.view) { D.view = v; }
    if (ui.button('back', W - 220, 26, 180, 36, 'Back to the mission', { kind: 'light', size: 14 }) || ui.key('Escape')) { A.screen = 'game'; }
    const y = H - 56; ui.block(0, y - 30, W, 90); if (ui.button('dplay', 40, y - 20, 48, 40, '', { icon: D.play ? 'pause' : 'play', kind: 'blue' }) || ui.key(' ')) { if (D.t >= D.T) D.t = 0; D.play = !D.play; }
    LL.digits(g, LL.clock(D.t), 104, y + 8, 22, C.line, 800); const x0 = 240, wd = W - 300; ui.hit('dscrub', x0 - 8, y - 18, wd + 16, 36, { silent: true }); if (ui.active === 'dscrub' && ui.down) { D.t = LL.clamp((ui.mx - x0) / wd, 0, 1) * D.T; D.play = false; }
    g.fillStyle = C.faint; g.fillRect(x0, y - 2, wd, 4); g.fillStyle = C.light; g.fillRect(x0, y - 2, wd * D.t / D.T, 4); for (const s of w.sent) { g.fillStyle = C.light; g.fillRect(x0 + wd * s.t / D.T - 1, y - 12, 2, 8); } for (const n of w.news) if (n.type === 'goal' || n.type === 'lost') { g.fillStyle = n.type === 'lost' ? C.danger : C.good; g.fillRect(x0 + wd * n.tr / D.T - 1.5, y + 5, 3, 9); } g.fillStyle = C.line; g.beginPath(); g.arc(x0 + wd * D.t / D.T, y, 9, 0, 7); g.fill();
  };
  // state that the station saw at time T
  D.seenAt = function (e, T) { const S = D.w.station, tr = LL.retard(S.x, S.y, T, e.hist); return e.hist.at(tr, {}); };
  D.chart = function (g, W, H, box) {
    const w = D.w, m = D.m, t = D.t; if (!D.cam || D.cw !== W) { D.cam = new LL.Cam(); D.cam.fit(m.view, box); D.cw = W; } const cam = D.cam; if (ui.wheel && ui.my > 90 && ui.my < H - 90) cam.zoom(Math.exp(-ui.wheel * 0.0016), ui.mx, ui.my);
    M.rings(g, cam, w.station, W, H); M.shadow(g, cam, w, W, H); M.flares(g, cam, w, t, false, W, H); M.bodies(g, cam, w, ui.s); M.signals(g, cam, w.signals, t);
    for (const s of w.signals) if (s.kind === 'pulse' && t > s.t && t - s.t < 200) { g.globalAlpha = 0.6 - (t - s.t) / 340; g.strokeStyle = C.light; g.lineWidth = 1; g.beginPath(); g.arc(cam.X(s.x), cam.Y(s.y), (t - s.t) * cam.k, 0, 7); g.stroke(); g.globalAlpha = 1; }
    const names = []; for (const e of w.things.concat(w.probes)) { const lt = e.hist.last * DT, q = e.hist.at(Math.min(t, lt), {}), s = D.seenAt(e, t), icon = e.icon || e.cls, r = icon === 'visitor' ? 14 : 10, x = cam.X(q.x), y = cam.Y(q.y), X = cam.X(s.x), Y = cam.Y(s.y); M.trail(g, cam, e.hist, Math.min(t, lt), 'rgba(233,241,244,0.5)'); if (e.dead && t > lt) { g.strokeStyle = C.danger; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); continue; }
      if (Math.hypot(x - X, y - Y) > 8) { g.setLineDash([2, 4]); g.strokeStyle = C.faint; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.setLineDash([]); LL.icon(g, icon, X, Y, r, Math.atan2(-s.vy, s.vx), { ghost: true, color: C.ghost }); }
      LL.icon(g, icon, x, y, r, Math.hypot(q.vx, q.vy) > 0.003 ? Math.atan2(-q.vy, q.vx) : 0, { burn: q.f & 1, shield: q.f & 2, time: ui.time }); names.push([x, y, e.name]); M.boxes.push([x - 9, y - 9, 18, 18]); }
    for (const [x, y, s] of names) M.place(g, x, y, [s], C.line);
    LL.text(g, 'Solid: the true position. Dashed: what you saw at that time.', 40, H - 98, 14, C.dim);
  };
  D.space = function (g, W, H, box) { // distance from the station to the right, time up
    const w = D.w, S = w.station, T = D.T, r = (x, y) => Math.hypot(x - S.x, y - S.y); let R = 10; for (const e of w.probes.concat(w.things)) { if (e.kind === 'thing' && !e.known) continue; for (let i = 0; i < e.hist.x.length; i += 20) R = Math.max(R, r(e.hist.x[i], e.hist.y[i])); }
    R = Math.min(R * 1.08, D.m.view.r * 2.4); const x0 = box.x + 70, y1 = box.y + box.h - 26, kx = (box.w - 230) / R, ky = (box.h - 40) / T, X = d => x0 + d * kx, Y = t => y1 - t * ky;
    const st = LL.niceStep(T / 9, [30, 60, 120, 180, 240, 480, 960]); g.lineWidth = 1; for (let t = 0; t <= T; t += st) { g.strokeStyle = 'rgba(233,241,244,0.13)'; g.beginPath(); g.moveTo(x0, Y(t)); g.lineTo(X(R), Y(t)); g.stroke(); LL.text(g, LL.clock(t).replace('day ', 'd'), x0 - 10, Y(t) + 4, 12, C.dim, { a: 'right' }); }
    const sr = LL.niceStep(R / 7, [2, 5, 10, 20, 30, 60, 120, 240, 480]); for (let d = sr; d < R; d += sr) { g.strokeStyle = 'rgba(233,241,244,0.13)'; g.beginPath(); g.moveTo(X(d), Y(0)); g.lineTo(X(d), Y(T)); g.stroke(); LL.text(g, LL.dur(d), X(d), y1 + 18, 12, C.dim, { a: 'center' }); }
    g.strokeStyle = C.line; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, Y(0)); g.lineTo(x0, Y(T)); g.stroke(); LL.text(g, 'You', x0, Y(T) - 8, 13, C.line, { a: 'center', w: 600 });
    g.save(); g.beginPath(); g.rect(x0 - 2, box.y, box.w - 60, Y(0) - box.y + 2); g.clip();
    // light: orders out, answers back
    const lit = (a, b, c, d, col, lw, dash) => { if (b > D.t) return; const k = d > D.t && d > b ? (D.t - b) / (d - b) : 1; g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); g.moveTo(X(a), Y(b)); g.lineTo(X(a + (c - a) * k), Y(b + (d - b) * k)); g.stroke(); g.setLineDash([]); };
    for (const s of w.signals) if (s.kind === 'order' && s.got[s.to] !== undefined) { const p = w.ent(s.to), h = p.hist.at(s.got[s.to]), v = s.em.find(e => e.n !== 'station' && s.got[s.to] - e.t - Math.hypot(h.x - e.x, h.y - e.y) > -1 && s.got[s.to] - e.t - Math.hypot(h.x - e.x, h.y - e.y) < 1); if (v) { lit(0, s.t, r(v.x, v.y), v.t, C.light, 1.8); lit(r(v.x, v.y), v.t, r(h.x, h.y), s.got[s.to], C.light, 1.8); } else lit(0, s.t, r(h.x, h.y), s.got[s.to], C.light, 1.8); }
    for (const n of w.news) if (n.x !== undefined && n.ent !== 'station' && n.t > n.tr) lit(r(n.x, n.y), n.tr, 0, n.t, n.type === 'goal' ? C.good : n.type === 'lost' ? C.danger : 'rgba(255,212,71,0.45)', n.type === 'goal' || n.type === 'lost' ? 1.8 : 1, [5, 4]);
    for (const f of w.flares) { g.strokeStyle = C.danger; g.lineWidth = 1.5; const d = r(f.x, f.y); lit(d, f.t0, 0, f.t0 + d, '#fff3c0', 1.5); }
    const ends = []; for (const e of w.things.concat(w.probes)) { const h = e.hist, n = Math.min(h.x.length - 1, Math.floor(D.t / DT)); if (n < 1) continue; g.strokeStyle = e.kind === 'thing' ? 'rgba(169,200,224,0.95)' : C.line; g.lineWidth = e.kind === 'thing' ? 1.6 : 2.4; g.beginPath(); for (let i = 0; i <= n; i += 4) i ? g.lineTo(X(r(h.x[i], h.y[i])), Y(i * DT)) : g.moveTo(X(r(h.x[0], h.y[0])), Y(0)); g.stroke(); ends.push([X(r(h.x[n], h.y[n])), Y(n * DT), e.name]); }
    g.restore(); ends.sort((a, b) => a[1] - b[1] || a[0] - b[0]); const used = []; for (const [x, y, s] of ends) { if (x > X(R) + 4) continue; const up = y - 6 - 14 * ends.length < box.y ? 14 : -14; let yy = up > 0 ? y + 8 : y - 6; while (used.some(q => Math.abs(q[1] - yy) < 14 && Math.abs(q[0] - x) < 90)) yy += up; used.push([x, yy]); LL.text(g, s, x + 8, yy, 12, C.line, { w: 600 }); }
    // slope key
    const kx0 = W - 170, ky0 = box.y + 40; LL.text(g, 'Light', kx0, ky0, 13, C.light, { w: 600 }); g.strokeStyle = C.light; g.lineWidth = 2; const l = Math.min(70, 60 * kx, 90); g.beginPath(); g.moveTo(kx0 + 40, ky0); const dl = Math.min(60, 60); const ex = LL.clamp(dl * kx, 4, 90), ey = ex / kx * ky; g.lineTo(kx0 + 40 + ex, ky0 - ey); g.stroke();
    LL.para(g, 'Each line is a history. Nothing can be flatter than a light line. Your orders go up and right. The answers go up and left.', kx0, ky0 + 26, 140, 13, C.dim, { lh: 18 }); LL.text(g, 'Distance from you', x0 + 90, box.y + box.h + 12 - 2, 0.1, C.dim);
  };
  LL.debrief = D;

  // ---- letters
  const L = { id: null, first() { return Object.keys(LL.LETTERS).filter(k => LL.store.done[k]).pop() || 'first'; } };
  S.letters = function (g, W, H) {
    blue(g, W, H); const all = Object.keys(LL.LETTERS).filter(k => LL.store.done[k] || k === L.id), a = LL.LETTERS[L.id], next = A.arg.next; LL.store.letters[L.id] = 1;
    LL.text(g, 'Letters from Ines', 40, 62, 34, C.line, { w: 800 });
    const lw = Math.min(280, W * 0.25); ui.area('ll', 36, 92, lw + 10, H - 120, y0 => { all.forEach((k, i) => { if (ui.button('l:' + k, 40, y0 + 4 + i * 42, lw - 6, 36, LL.LETTERS[k].title, { kind: 'blue', a: 'left', size: 15, on: k === L.id })) { L.id = k; (ui.scroll.letter || {}).to = 0; } }); return all.length * 42 + 8; });
    const board = LL.boardAt(L.id), bs = board ? 232 : 0, x = lw + 76, w = Math.min(680 + (bs ? bs + 30 : 0), W - x - 40), y = 32, h = H - 64 - 0; LL.card(g, x, y, w, h); LL.text(g, a.title, x + 36, y + 56, 28, C.ink, { w: 800 }); LL.text(g, 'Perennial, ' + a.date + '. This letter traveled ' + a.lag + '.', x + 36, y + 80, 14, C.ink2);
    if (board) LL.drawBoard(g, board, x + w - bs - 36, y + 118, bs); const tw = w - (bs ? bs + 40 : 0);
    ui.area('letter', x + 20, y + 94, tw - 40, h - 170, y0 => { let yy = y0 + 28; for (const p of a.body) yy = LL.para(g, p, x + 36, yy, tw - 84, 18, C.ink, { lh: 27 }) + 14; LL.text(g, 'Ines', x + 36, yy + 4, 19, C.ink, { w: 600 }); yy += 28;  return yy - y0; });
    if (A.arg.end) { if (ui.button('lend', x + 36, y + h - 62, 240, 42, 'The end', { kind: 'main', size: 17 }) || ui.key('Enter') || ui.key('Escape')) A.go('title'); }
    else if (next) { if (ui.button('lnext', x + 36, y + h - 62, 240, 42, 'Next mission', { kind: 'main', size: 17 }) || ui.key('Enter')) { const i = LL.MISSIONS.findIndex(m => m.id === L.id); A.go('brief', { m: LL.MISSIONS[i + 1] }); } if (ui.button('lback', x + 288, y + h - 62, 140, 42, 'Campaign') || ui.key('Escape')) A.go('campaign'); }
    else if (ui.button('lback', x + 36, y + h - 62, 140, 42, 'Back') || ui.key('Escape')) A.go(A.prev === 'title' ? 'title' : 'campaign');
  };

  S.facts = function (g, W, H) {
    blue(g, W, H); head(g, W, 'What is real', 'title'); const x = 40, w = W - 80, cols = W > 1000 ? 2 : 1, cw = (w - 30 * (cols - 1) - 20) / cols;
    ui.area('facts', x, 92, w, H - 120, y0 => { const ys = Array(cols).fill(y0 + 6); LL.FACTS.forEach(f => { const i = ys.indexOf(Math.min(...ys)), X = x + i * (cw + 30), h = LL.paraH(g, f[1], cw - 48, 16, { lh: 24 }) + 62; LL.card(g, X + 4, ys[i], cw - 8, h); LL.text(g, f[0], X + 24, ys[i] + 32, 19, C.ink, { w: 800 }); LL.para(g, f[1], X + 24, ys[i] + 58, cw - 48, 16, C.ink, { lh: 24 }); ys[i] += h + 16; }); return Math.max(...ys) - y0; });
  };

  S.settings = function (g, W, H) {
    blue(g, W, H); const s = LL.settings, w = 520, h = 536, x = (W - w) / 2, y = Math.max(8, (H - h) / 2); LL.card(g, x, y, w, h); LL.text(g, 'Settings', x + 30, y + 48, 30, C.ink, { w: 800 }); let yy = y + 92; const X = x + 30, wd = w - 60;
    const row = (id, l, v) => { LL.text(g, l, X, yy + 6, 16, C.ink); const n = ui.slider(id, X + 200, yy, wd - 260, v); LL.text(g, Math.round(n * 100) + '%', X + wd, yy + 6, 14, C.ink2, { a: 'right' }); yy += 40; return n; };
    s.music = row('s:mus', 'Music', s.music); const f = row('s:sfx', 'Sounds', s.sfx); if (f !== s.sfx && ui.release) LL.sfx('news'); s.sfx = f; LL.audio.vol.music = s.music; LL.audio.vol.sfx = s.sfx; LL.audio.setVol();
    LL.text(g, 'Interface size', X, yy + 6, 16, C.ink); const sc = ui.seg('s:sc', X + 200, yy - 13, wd - 200, 28, [[0.85, 'Small'], [1, 'Normal'], [1.15, 'Large'], [1.3, 'Extra']], s.scale); if (sc !== s.scale) this.sc = s.scale = sc; yy += 28;
    for (const [k, l] of [['hints', 'Show the next step in missions'], ['pauseNews', 'Stop time for important news'], ['ghosts', 'Show forecasts for all objects'], ['motion', 'Moving effects and flashes']]) { s[k] = ui.toggle('s:' + k, X, yy, wd, l, s[k]); yy += 36; }
    if (LL.fullscreen) { if (ui.button('s:full', X, yy + 6, wd, 36, 'Full screen')) LL.fullscreen(); yy += 44; }
    const armed = this.erase && ui.time - this.erase < 5; if (ui.button('s:erase', X, yy + 6, wd, 36, armed ? 'Press again to erase all progress' : 'Erase all progress', { danger: true, kind: armed ? 'main' : 'line' })) { if (armed) { const keep = LL.settings; LL.store = Object.assign(DEF(), { settings: keep }); LL.settings = LL.store.settings; this.erase = 0; } else this.erase = ui.time; }
    if (ui.button('s:ok', X, y + h - 62, wd, 42, 'Done', { kind: 'main' }) || ui.key('Escape')) { LL.persist(); if (A.arg.back === 'game') { A.screen = 'game'; } else A.go(A.arg.back || 'title'); }
  };

  // ---- ending
  const E = { open() { this.stage = 0; this.i = 0; this.t = 0; this.pick = null; LL.store.ended = true; LL.persist(); } };
  LL.ending = E;
  S.ending = function (g, W, H, dt) {
    blue(g, W, H); E.t += dt; const cx = W / 2, sx = W * 0.16, sy = H * 0.5;
    if (E.stage === 0) { // the room
      const l = LL.ENDING[E.i], w = Math.min(640, W - 80), x = (W - w) / 2, th = LL.paraH(g, l[1], w - 72, 21, { lh: 32 }), h = th + 150, y = (H - h) / 2; LL.card(g, x, y, w, h); LL.text(g, l[0], x + 36, y + 46, 18, C.ink2, { w: 800 }); LL.para(g, l[1], x + 36, y + 82, w - 72, 21, C.ink, { lh: 32 }); if (ui.button('e:next', x + 36, y + h - 64, 180, 42, 'Continue', { kind: 'main' }) || ui.key('Enter')) { if (++E.i >= LL.ENDING.length) { E.stage = 1; E.t = 0; } }
      return;
    }
    if (E.stage === 1) { const w = Math.min(620, W - 80), x = (W - w) / 2; let y = H / 2 - 150; LL.text(g, 'Your message', cx, y, 34, C.line, { a: 'center', w: 800 }); LL.text(g, 'It goes to the Visitor, and to the star behind it. You can\'t change it later.', cx, y + 32, 16, C.dim, { a: 'center' }); y += 62; for (const r of LL.REPLIES) { if (ui.button('e:' + r.id, x, y, w, 56, r.text, { kind: 'blue', size: 19, sound: 'send' })) { E.pick = r; LL.store.reply = r.id; LL.persist(); E.stage = 2; E.t = 0; } y += 70; } return; }
    // the message leaves. Time runs faster and faster.
    const t = E.t, T = 34, ly = t < 4 ? 0.0008 * (t / 4) : t < T ? 0.0008 + (20 - 0.0008) * Math.pow((t - 4) / (T - 4), 1.7) : 20, f = Math.sqrt(ly / 20), span = W * 0.74, X = d => sx + span * Math.sqrt(d / 20);
    LL.body(g, 'sun', sx, sy, 13, 0, ui.s); LL.text(g, 'You', sx, sy + 46, 15, C.line, { a: 'center', w: 600 });
    LL.PASSED.forEach(([d, n], i) => { const last = i === LL.PASSED.length - 1, x = X(d), y = sy + (last ? 0 : Math.sin(i * 2.4) * H * 0.2 - H * 0.03), on = ly >= d - 1e-6; if (i === 0) { if (on && t < 11) LL.text(g, n, sx + 40, sy - 56, 15, 'rgba(233,241,244,' + LL.clamp((11 - t) / 2, 0, 1) + ')'); return; } g.globalAlpha = on ? 1 : 0.35; g.fillStyle = C.line; const r = last ? 6 : 3.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (on) { g.strokeStyle = C.line; g.lineWidth = 1; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.78; g.beginPath(); g.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)); g.lineTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)); g.stroke(); } } LL.text(g, n, x, y + 26, last ? 16 : 13, C.line, { a: 'center', w: 600 }); g.globalAlpha = 1; });
    if (t < T + 2) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.strokeStyle = C.light; g.lineWidth = 2.5; g.globalAlpha = LL.clamp((T + 2 - t) / 2, 0, 1); g.beginPath(); g.arc(sx, sy, Math.max(16, X(ly) - sx), -0.9, 0.9); g.stroke(); g.globalAlpha *= 0.12; g.lineWidth = 16; g.beginPath(); g.arc(sx, sy, Math.max(10, X(ly) - sx - 8), -0.9, 0.9); g.stroke(); g.restore(); }
    const days = ly * 365.25; LL.text(g, ly < 0.02 ? (days * 24 < 48 ? Math.round(days * 24) + ' hours' : Math.round(days) + ' days') : ly < 2 ? (ly * 12).toFixed(0) + ' months' : ly.toFixed(1) + ' years', cx, 70, 30, C.line, { a: 'center', w: 800 }); LL.text(g, '"' + E.pick.text + '"', cx, 104, 18, C.light, { a: 'center' });
    if (t > T + 1.5) { const n = Math.min(3, Math.floor((t - T - 1.5) / 5) + 1); for (let i = 0; i < n; i++) { const a = LL.clamp((t - T - 1.5 - i * 5) / 1.5, 0, 1); g.globalAlpha = a; LL.text(g, LL.EPILOGUE[i], cx, H - 186 + i * 28, 18, C.line, { a: 'center' }); g.globalAlpha = 1; }
      const st = LL.store.stones, lt = LL.store.light || 0; if (n >= 3 && lt > 60) LL.text(g, 'You sent ' + LL.store.sent + ' messages in the campaign. Light carried them for ' + LL.dur(lt) + '.', cx, H - 186 + 4 * 28 - 4, 16, C.dim, { a: 'center' });
      if (n >= 3 && st) { LL.text(g, st === 5 ? 'All five stones arrived. The children on Hektor sleep under the wrong-size blankets.' : st + ' of the five stones arrived. Nobody told them about the others yet.', cx, H - 186 + 3 * 28, 16, C.dim, { a: 'center' }); }
      if (t > T + 14 && ui.button('e:done', cx - 100, H - 58, 200, 40, 'One more letter', { kind: 'light' })) A.go('letters', { id: 'reply', end: true }); }
    else if (ui.button('e:skip', W - 130, H - 58, 90, 36, 'Skip', { kind: 'blue', size: 14 })) E.t = T + 1.5;
  };

  // ---- open watch
  S.watch = function (g, W, H) {
    blue(g, W, H); head(g, W, 'Open watch', 'title'); const w = 560, x = 40, b = LL.store.watch; LL.card(g, x, 100, w, 330); let y = LL.para(g, 'One shift of 48 hours on a new map. Jobs come in as you work: cargo that drifts, places to visit, pulses to find, and storms. Each job gives points. A lost probe costs 200.\nThe same number gives the same map, so you can play against a friend.', x + 30, 142, w - 60, 17, C.ink, { lh: 26 });
    this.seed = this.seed || 1 + Math.floor((ui.time * 7919) % 9000); LL.text(g, 'Map number', x + 30, y + 26, 16, C.ink2); const v = G.nudge('ws', x + 150, y + 8, this.seed, [-100, -10, -1, 1, 10, 100], g, String(this.seed)); this.seed = LL.clamp(v, 1, 9999); if (ui.button('w:rnd', x + 460, y + 8, 76, 26, 'New', { size: 13, pad: 2 })) this.seed = 1 + Math.floor(LL.rng(Math.floor(ui.time * 1000))() * 9998);
    if (ui.button('w:go', x + 30, y + 62, w - 60, 46, 'Take the watch', { kind: 'main', size: 18 })) A.go('brief', { m: LL.watchMission(this.seed) }); if (!this.wm || this.wm.seed !== this.seed) { this.wm = LL.watchMission(this.seed); this.ww = new LL.World(this.wm); }
    if (W > 900) { const cam = new LL.Cam(), q = this.ww; cam.fit(this.wm.view, { x: x + w + 40, y: 90, w: W - x - w - 80, h: H - 130 }); g.save(); g.beginPath(); g.rect(x + w + 24, 84, W - x - w - 48, H - 110); g.clip(); M.rings(g, cam, q.station, W, H); M.shadow(g, cam, q, W, H); M.bodies(g, cam, q, ui.s); for (const p of q.probes) LL.icon(g, p.cls, cam.X(p.x), cam.Y(p.y), 9, 0); g.restore(); }
    LL.text(g, b.best ? 'Best score: ' + b.best + ' (map ' + b.seed + ')' : 'No score yet', x + 30, 412, 15, C.ink2);
  };
  LL.screens = S;
})(typeof window !== 'undefined' ? window : globalThis);
