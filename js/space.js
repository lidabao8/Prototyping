'use strict';

// The view above a single map: worlds, routes and the Sun's jet in one 3D
// picture, at sizes and distances made for the eye. Zooming out far enough it
// turns into a flat chart of the nearest stars, which is true to scale and shows
// where the Sun is going.
//
// cam: the body looked at, the way it is looked at from (yaw and height), and the
// distance d. Past CHART the distance drives the scale of the chart instead.

const CHART = 30000, CHART_POW = 3.35;

class SpaceView {
  constructor(app) { this.app = app; this.cam = { focus: 'earth', yaw: 0.6, el: 0.5, d: 500, x: 0, y: 0 }; this.sel = 'earth'; this.hits = []; this.hover = null; this.hoverMap = null; this.goal = null; this.blend = null; }
  get v() { return this.app.view; }
  get sim() { return this.app.sim; }
  size() { return Math.min(this.v.cw, this.v.ch); }
  time() { return this.v.sky(); }
  entry(b) { return WORLDS[b] ? b : WORLDS[b + '_o'] ? b + '_o' : null; }

  // ---------------- camera ----------------
  dir(c) { const e = Math.cos(c.el); return [Math.sin(c.yaw) * e, Math.sin(c.el), Math.cos(c.yaw) * e]; }
  // place and directions in the frame of the cosmos
  pose() {
    const c = this.cam, b = this.dir(c), D = Math.min(c.d, CHART * 1.6), F = this.at || Cosmos.pos(c.focus, this.time()); let p = U3.add(F, U3.mul(b, D)), r = U3.norm(U3.cross([0, 1, 0], b)), u = U3.cross(b, r); const q = this.blend;
    if (q) { const k = U.smooth(q.t), o = q.from, rel = o.rel, l0 = Math.hypot(...rel), l = Math.exp(U.lerp(Math.log(l0), Math.log(D), k)), d = U3.norm([0, 1, 2].map((i) => rel[i] / l0 * (1 - k) + b[i] * k)); p = U3.add(F, U3.mul(d, l)); const bb = U3.norm([0, 1, 2].map((i) => o.b[i] * (1 - k) + d[i] * k)), uu = U3.norm([0, 1, 2].map((i) => o.u[i] * (1 - k) + u[i] * k)); r = U3.norm(U3.cross(uu, bb)); u = U3.cross(bb, r); return { p, r, u, b: bb }; }
    return { p, r, u, b };
  }
  // 0 among the worlds, 1 among the stars
  starry() { return U.smooth((this.cam.d / CHART - 0.75) / 0.75); }
  minD(b) { return Cosmos.radius(b) * (b === 'sun' ? 1.5 : 2.2); }
  maxD() { return CHART * Math.pow(150 * PHYS.PC / (90 * PHYS.AU), 1 / CHART_POW); }
  // pixels to a meter on the chart
  scale() { return this.size() / (90 * PHYS.AU * Math.pow(Math.max(0.2, this.cam.d / CHART), CHART_POW)); }
  dFor(s) { return CHART * Math.pow(this.size() / s / (90 * PHYS.AU), 1 / CHART_POW); }

  refocus(b) { if (b === this.cam.focus) return; const t = this.time(), a = this.at || Cosmos.pos(this.cam.focus, t); this.cam.focus = b; this.slide = { from: a, t: 0 }; }
  zoomAt(sx, sy, f) {
    const c = this.cam; this.goal = null;
    if (f > 1) {
      let best = null, bd = 80; for (const h of this.hits) { const d = Math.hypot(sx - h.x, sy - h.y) - h.r; if (d < bd) { bd = d; best = h; } } if (best && this.starry() < 0.4) this.refocus(best.body);
      if (c.d / f < this.minD(c.focus)) { const m = best && best.map && best.body === c.focus ? best.map : this.entry(c.focus); if (m) { this.app.enter(m, true); return; } f = c.d / this.minD(c.focus); }
      if (this.starry() > 0.3) { c.x *= 0.9; c.y *= 0.9; }
    } else if (c.focus !== 'sun') { const B = BODIES[c.focus], r = Cosmos.ORBIT[c.focus]; if (c.d > r * 1.5) this.refocus(B.parent || 'sun'); }
    c.d = Math.min(this.maxD(), c.d / f);
  }
  pan(dx, dy) { const c = this.cam; this.goal = null; if (this.starry() > 0.6) { const s = this.scale(); c.x -= dx / s; c.y -= dy / s; return; } c.yaw -= dx * 0.005; c.el = U.clamp(c.el + dy * 0.005, -1.45, 1.45); }

  // come out of a map: the camera starts where it was
  from(map) {
    const b = map.def.body, t = this.time(), p = this.v.pose(), P = Cosmos.toWorld(b, p.p, t), d = Math.hypot(...P), n = U3.mul(P, 1 / d); this.cam = { focus: b, yaw: Math.atan2(n[0], n[2]), el: U.clamp(Math.asin(U.clamp(n[1], -1, 1)), -1.2, 1.2), d: Math.max(d, this.minD(b) * 1.08), x: 0, y: 0 }; this.sel = b; this.at = null; this.slide = null; this.goal = { d: this.cam.d * 1.45 };
    this.blend = { t: 0, from: { rel: P, u: Cosmos.toWorld(b, p.u, t), b: Cosmos.toWorld(b, p.b, t) } };
  }
  look(b) { this.sel = b; this.refocus(b); this.cam.x = this.cam.y = 0; this.goal = { d: b === 'sun' ? 9500 : Cosmos.radius(b) * 5.2 }; if (b === 'sun') this.goal.el = 0.62; }
  drift(dx, dy) { for (const c of [this.cam, this.goal]) if (c && c.x !== undefined) { c.x -= dx; c.y += dy; } }
  // frame the Sun, the blast and the way ahead
  showStars() {
    const st = this.sim.star, B = st.blastPos(), f = this.app.forecast() || st.pos, pts = [st.pos, [0, 0], f].concat(isFinite(st.deadline) ? [B] : []), x = pts.map((p) => p[0]), y = pts.map((p) => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    this.refocus('sun'); this.sel = 'sun'; const span = Math.max(x1 - x0, y1 - y0, 6 * PHYS.PC) * 1.8; this.goal = { d: this.dFor(this.size() / span), x: (x0 + x1) / 2 - st.pos[0], y: -((y0 + y1) / 2 - st.pos[1]) };
  }
  move(dt) {
    const c = this.cam, g = this.goal; if (this.blend) { this.blend.t += dt / 0.9; if (this.blend.t >= 1) this.blend = null; }
    if (this.slide) { this.slide.t += dt / 0.8; const F = Cosmos.pos(c.focus, this.time()), k = U.smooth(Math.min(1, this.slide.t)); this.at = [0, 1, 2].map((i) => U.lerp(this.slide.from[i], F[i], k)); if (this.slide.t >= 1) { this.slide = null; this.at = null; } } else this.at = null;
    if (!g) return; const k = 1 - Math.exp(-dt * 3.0); c.d = Math.exp(U.lerp(Math.log(c.d), Math.log(g.d), k)); if (g.x !== undefined) { c.x = U.lerp(c.x, g.x, k); c.y = U.lerp(c.y, g.y, k); } if (g.el !== undefined) c.el = U.lerp(c.el, g.el, k); if (Math.abs(Math.log(c.d / g.d)) < 0.004 && (g.x === undefined || Math.hypot(c.x - g.x, c.y - g.y) * this.scale() < 1)) this.goal = null;
  }

  // ---------------- drawing ----------------
  project(p) { const c = this.now, v = U3.sub(p, c.p), z = -U3.dot(v, c.b), T = this.v.tan; if (z < 1) return { x: -9999, y: -9999, z, off: true }; const k = this.v.ch / 2; return { x: this.v.cw / 2 + U3.dot(v, c.r) / z / T * k, y: k - U3.dot(v, c.u) / z / T * k, z, r: 1 / z / T * k }; }
  // the chart's own projection: meters east and north of where the Sun began
  toScreen(p) { const s = this.scale(); return { x: (p.x - this.cam.x) * s + this.v.cw / 2, y: (p.y - this.cam.y) * s + this.v.ch / 2 }; }
  among(q) { const p = this.sim.star.pos; return this.toScreen({ x: q[0] - p[0], y: -(q[1] - p[1]) }); }

  draw(dt, alpha) {
    const v = this.v, g = v.ctx, st = v.stage; v.t += dt; v.alpha = alpha; v.alphaT = alpha * TICK; v.now = null; this.move(dt); this.now = this.pose(); st.resize(v.cw, v.ch, window.devicePixelRatio || 1); const far = this.starry(), t = this.time(), f = this.cam.focus, F = Cosmos.pos(f, t), C = this.now;
    st.busy = false; const loc = { p: Cosmos.toLocal(f, U3.sub(C.p, F), t), r: Cosmos.toLocal(f, C.r, t), u: Cosmos.toLocal(f, C.u, t), b: Cosmos.toLocal(f, C.b, t) }; if (far < 1) st.render({ space: true, body: f, cam: loc, t, time: v.t, sim: this.sim, dt, dtSim: v.dtSim, alpha, fov: FOV, exposure: 1.0, fade: Math.max(v.fade || 0, far * 0.93), starK: 1 - far * 0.6 }); else st.blank(v);
    g.setTransform(v.dpr, 0, 0, v.dpr, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, v.cw, v.ch); this.hits = [];
    if (far > 0) { if (far >= 1) { g.fillStyle = 'rgba(4,6,11,0.35)'; g.fillRect(0, 0, v.cw, v.ch); } this.drawGalaxy(g, far); this.sunOnChart(g, far); this.drawScale(g, far); }
    if (far < 0.9) { g.globalAlpha = 1 - far; this.orbits(g, t); this.jet(g); this.bodies(g, t); this.drawRoutes(g, t); this.drawMissions(g, t); g.globalAlpha = 1; }
  }

  orbits(g, t) {
    for (const b of Object.keys(BODIES)) {
      if (b === 'sun') continue; const B = BODIES[b], par = B.parent ? Cosmos.pos(B.parent, t) : [0, 0, 0], r = Cosmos.ORBIT[b], i = Cosmos.TILT[b] || 0, on = b === this.sel; if (B.parent && this.cam.d > 16000) continue; const P = []; for (let k = 0; k <= 128; k++) { const a = k / 128 * TAU, q = this.project([par[0] + Math.sin(a) * r, par[1] + Math.sin(a + 1) * r * i, par[2] + Math.cos(a) * r]); P.push(q); }
      g.strokeStyle = on ? 'rgba(143,199,255,0.65)' : 'rgba(143,165,210,0.24)'; g.lineWidth = on ? 1.4 : 1; g.beginPath(); let pen = false; const D = (this.discs || []).find((d) => d.b === b); for (const q of P) { if (q.off || this.behind(q, b) || (D && Math.hypot(q.x - D.x, q.y - D.y) < D.r * 1.12 + 5)) { pen = false; continue; } if (pen) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); pen = true; } g.stroke();
    }
  }
  // hidden by a world that stands nearer?
  behind(q, but) { for (const h of this.discs || []) if (h.z < q.z - 1 && h.b !== but && Math.hypot(q.x - h.x, q.y - h.y) < h.r * 0.99) return true; return false; }

  bodies(g, t) {
    this.discs = []; const L = []; for (const b of Object.keys(BODIES)) { const q = this.project(Cosmos.pos(b, t)); if (q.off) continue; const r = Cosmos.radius(b) * q.r; L.push([b, q, r]); this.discs.push({ b, x: q.x, y: q.y, z: q.z, r }); }
    for (const [b, q, r] of L) {
      const B = BODIES[b]; if (q.x < -r - 80 || q.y < -r - 80 || q.x > this.v.cw + r + 80 || q.y > this.v.ch + r + 80) continue; if (B.parent) { const p = this.project(Cosmos.pos(B.parent, t)); if (Math.hypot(p.x - q.x, p.y - q.y) < 16 + Cosmos.radius(B.parent) * p.r * 0.4 && r < 14) continue; } if (this.behind(q, b)) continue;
      if (r < 2.4) { g.fillStyle = B.color; g.beginPath(); g.arc(q.x, q.y, 2.2, 0, 7); g.fill(); } const rr = Math.max(r, 5); if (this.sel === b || this.hover === b) { g.strokeStyle = this.sel === b ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.45)'; g.lineWidth = 1.2; g.beginPath(); g.arc(q.x, q.y, rr * 1.04 + 6, 0, 7); g.stroke(); }
      const m = this.sim.maps[b]; this.hits.push({ body: b, x: q.x, y: q.y, r: Math.max(r, 10), map: this.entry(b) }); this.label(g, B.name, q.x, q.y + rr * 1.04 + 20, this.sel === b, !!(m && m.hub)); if (m && m.hub && r > 24) this.hubDot(g, m, b, t); this.platform(g, b, q, rr, t);
    }
  }
  hubDot(g, m, b, t) { const p = U3.add(Cosmos.pos(b, t), Cosmos.toWorld(b, U3.mul(m.middle(m.hub), Cosmos.radius(b) * 1.01), t)), q = this.project(p), c = this.project(Cosmos.pos(b, t)); if (q.z > c.z) return; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(q.x, q.y, 2.6, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, 6.5, 0, 7); g.stroke(); }

  // the orbital site as a small station circling the world
  stationAt(b, t) { const m = this.sim.maps[b + '_o'], R = Cosmos.radius(b), w = WORLDS[b + '_o'], S = Grid.of(w.n).R; if (m && m.hub) return U3.add(Cosmos.pos(b, t), Cosmos.toWorld(b, U3.mul(m.middle(m.hub), S), t)); const u = m ? Grid.of(w.n).unit(m.landing.x, m.landing.y) : [0, 0, 1]; return U3.add(Cosmos.pos(b, t), Cosmos.toWorld(b, U3.mul(u, S), t)); }
  platform(g, b, p, r, t) {
    const id = b + '_o'; if (!WORLDS[id]) return; const m = this.sim.maps[id], built = m && m.hub; if (r < 16 && !built) return; const q = this.project(this.stationAt(b, t)), hid = q.z > p.z && Math.hypot(q.x - p.x, q.y - p.y) < r; if (hid || (r < 9 && !built)) return; const k = r > 60 ? 7 : 5; g.save(); g.translate(q.x, q.y); g.rotate(this.v.t * 0.1); g.strokeStyle = built ? '#cfe0ff' : 'rgba(143,165,210,0.8)'; g.fillStyle = built ? '#29406b' : '#0c1322'; g.lineWidth = 1.4; if (!built) g.setLineDash([2, 2]); g.beginPath(); g.rect(-k, -k * 0.45, k * 2, k * 0.9); g.rect(-k * 0.3, -k, k * 0.6, k * 2); g.fill(); g.stroke(); g.setLineDash([]); g.restore();
    this.hits.push({ body: b, x: q.x, y: q.y, r: 13, map: id, orbit: true }); if (r > 70 || this.hoverMap === id) this.label(g, WORLDS[id].name, q.x + 14, q.y + 4, this.hoverMap === id, built, 'left');
  }

  // the push on the Sun, as a jet of light
  jet(g) {
    const st = this.sim.star, b = this.app.burn, on = st.jets > 0 || (b && b.plan && b.plan.flow > 0); if (!on) return; const F = b && b.plan ? b.plan.force : st.push, l = Math.hypot(...F); if (l < 1) return; const d = [-F[0] / l, -F[1] / l, -(F[2] || 0) / l], R = 250, len = R * 7 * (0.96 + 0.04 * Math.sin(this.v.t * 11)), a = this.project(U3.mul(d, R)), e = this.project(U3.mul(d, R + len)); if (a.off || e.off) return; const nx = -(e.y - a.y), ny = e.x - a.x, n = Math.hypot(nx, ny) || 1, w0 = 6 * a.r, w1 = 95 * e.r;
    const gr = g.createLinearGradient(a.x, a.y, e.x, e.y); gr.addColorStop(0, 'rgba(255,245,225,0.95)'); gr.addColorStop(0.25, 'rgba(255,180,100,0.5)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = gr; g.globalCompositeOperation = 'lighter'; for (const k of [1, 0.45]) { g.beginPath(); g.moveTo(a.x - nx / n * w0 * k, a.y - ny / n * w0 * k); g.lineTo(e.x - nx / n * w1 * k, e.y - ny / n * w1 * k); g.lineTo(e.x + nx / n * w1 * k, e.y + ny / n * w1 * k); g.lineTo(a.x + nx / n * w0 * k, a.y + ny / n * w0 * k); g.closePath(); g.fill(); } g.globalCompositeOperation = 'source-over';
  }

  sunOnChart(g, f) { const p = this.toScreen({ x: 0, y: 0 }); g.globalAlpha = f; const h = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26); h.addColorStop(0, 'rgba(255,240,205,1)'); h.addColorStop(0.18, 'rgba(255,200,110,0.9)'); h.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = h; g.fillRect(p.x - 26, p.y - 26, 52, 52); this.hits.push({ body: 'sun', x: p.x, y: p.y, r: 12, map: 'sun' }); this.label(g, 'Sun', p.x, p.y + 24, this.sel === 'sun', false); const st = this.sim.star, F = this.app.burn && this.app.burn.plan ? this.app.burn.plan.force : st.push, l = Math.hypot(F[0], F[1]); if (l > 1 && st.jets > 0) { const a = Math.atan2(F[1], -F[0]), len = 46 + 3 * Math.sin(this.v.t * 11); g.save(); g.translate(p.x, p.y); g.rotate(a); const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(255,240,210,0.95)'); gr.addColorStop(1, 'rgba(255,120,50,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(3, -1.4); g.lineTo(len, -5); g.lineTo(len, 5); g.lineTo(3, 1.4); g.closePath(); g.fill(); g.restore(); } g.globalAlpha = 1; }

  drawGalaxy(g, f) {
    const st = this.sim.star, s = this.scale(), B = st.blastPos(), b = this.among(B), pc = PHYS.PC * s;
    g.globalAlpha = f;
    if (isFinite(st.deadline)) {
      const names = ['', 'Severe damage inside', 'Safe beyond', 'Untouched beyond'], cols = ['255,107,107', '255,170,90', '95,224,160', '143,199,255'];
      [8, 20, 50].forEach((d, i) => {
        const r = d * pc;
        if (r < 14 || r > 40000) return;
        if (i === 0) { g.fillStyle = 'rgba(255,80,60,0.10)'; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); }
        if (i === 1) { g.fillStyle = 'rgba(255,150,70,0.05)'; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); }
        g.strokeStyle = `rgba(${cols[i]},0.5)`; g.lineWidth = 1.2; g.setLineDash([6, 5]); g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.stroke(); g.setLineDash([]);
        if (r > 60) { const y = b.y + r + (i === 0 ? -8 : 16); this.label(g, i === 0 ? 'Sterilized inside 8 pc' : i === 1 ? 'Safe beyond 20 pc' : 'Untouched beyond 50 pc', b.x, y, false, false); }
      });
    }
    for (const [name, d, deg] of NEIGHBOURS) {
      const a = deg * Math.PI / 180, p = this.among([Math.sin(a) * d * PHYS.PC, Math.cos(a) * d * PHYS.PC]);
      if (p.x < -50 || p.y < -50 || p.x > this.v.cw + 50 || p.y > this.v.ch + 50) continue;
      g.fillStyle = 'rgba(205,222,255,0.9)'; g.beginPath(); g.arc(p.x, p.y, 1.9, 0, 7); g.fill();
      if (d * pc > 70 || pc > 26) { g.globalAlpha = f * 0.7; this.label(g, name, p.x + 7, p.y + 4, false, false, 'left'); g.globalAlpha = f; }
    }
    // the way the Sun has come, and where this push would take it
    const T = st.trail.concat([[st.pos[0] / PHYS.PC, st.pos[1] / PHYS.PC]]);
    g.strokeStyle = 'rgba(255,190,110,0.8)'; g.lineWidth = 2; g.beginPath();
    T.forEach((q, i) => { const p = this.among([q[0] * PHYS.PC, q[1] * PHYS.PC]); if (i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }); g.stroke();
    const fc = this.app.forecast();
    if (fc && !st.nova) { const a = this.among(st.pos), q = this.among(fc); g.strokeStyle = 'rgba(255,190,110,0.45)'; g.lineWidth = 1.2; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]); if (U.dist(a.x, a.y, q.x, q.y) > 30) { g.beginPath(); g.arc(q.x, q.y, 4, 0, 7); g.stroke(); this.label(g, 'At the deadline', q.x + 9, q.y + 4, false, false, 'left'); } }
    if (st.moved() * s > 12) { const o = this.among([0, 0]); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1; g.beginPath(); g.arc(o.x, o.y, 4, 0, 7); g.stroke(); this.label(g, 'Where the Sun was', o.x + 9, o.y + 4, false, false, 'left'); }
    if (isFinite(st.deadline)) this.drawPair(g, b, st);
    g.globalAlpha = 1;
  }

  // the two white dwarfs, circling faster as time runs out
  drawPair(g, b, st) {
    const n = this.app.novaT;
    if (st.nova && n === undefined) { g.strokeStyle = 'rgba(180,200,255,0.35)'; for (const r of [10, 16, 23]) { g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.stroke(); } this.label(g, 'Remnant', b.x, b.y + 40, false, false); return; }
    if (n === undefined || n < 1.2) {
      const left = U.clamp(st.yearsLeft() / st.deadline, 0, 1), r = 3 + 4 * Math.pow(left, 0.25), a = this.v.t * (3 + 9 * (1 - left)) * (n === undefined ? 1 : 1 + n * 4);
      for (const q of [0, Math.PI]) { const x = b.x + Math.cos(a + q) * r, y = b.y + Math.sin(a + q) * r, h = g.createRadialGradient(x, y, 0, x, y, 9); h.addColorStop(0, 'rgba(220,235,255,0.95)'); h.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = h; g.fillRect(x - 9, y - 9, 18, 18); }
      this.label(g, 'White dwarf pair', b.x, b.y - 18, false, false);
      return;
    }
    // the explosion: a flash, then a shell racing outwards
    const t = n - 1.2, size = this.size(), fl = Math.max(0, 1 - t / 1.4);
    g.globalAlpha = 1;
    const R = 30 + size * 0.5 * Math.min(1, t * 1.6), h = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, R);
    const k = Math.max(0.12, 1 - t / 5); h.addColorStop(0, `rgba(255,255,255,${k})`); h.addColorStop(0.2, `rgba(190,215,255,${0.7 * k})`); h.addColorStop(1, 'rgba(120,150,255,0)');
    g.fillStyle = h; g.fillRect(b.x - R, b.y - R, R * 2, R * 2);
    for (const [q, c] of [[1, '200,220,255'], [0.86, '255,190,150'], [0.7, '180,140,255']]) { const r = t * size * 0.16 * q; g.strokeStyle = `rgba(${c},${Math.max(0, 0.8 - t / 7)})`; g.lineWidth = 3; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.stroke(); }
    if (fl > 0) { g.fillStyle = `rgba(255,255,255,${fl * 0.9})`; g.fillRect(0, 0, this.v.cw, this.v.ch); }
  }


  label(g, text, x, y, on, site, align) { g.font = `${on ? 700 : 400} 12.5px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(5,7,12,0.7)'; g.fillText(text, x + 1, y + 1); g.fillStyle = on ? '#ffffff' : site ? '#cfe0ff' : '#94a2bd'; g.fillText(text, x, y); }

  // ---------------- traffic ----------------
  spot(id, t) { const d = WORLDS[id]; if (d.kind === 'sun') return [0, 0, 0]; if (d.orbit) return this.stationAt(d.body, t); const m = this.sim.maps[id], P = Cosmos.pos(d.body, t); return m && m.hub ? U3.add(P, Cosmos.toWorld(d.body, U3.mul(m.middle(m.hub), Cosmos.radius(d.body)), t)) : P; }
  curve(a, b, k) { const L = Math.hypot(...U3.sub(b, a)), m = U3.add(U3.mul(U3.add(a, b), 0.5), [0, L * 0.16, 0]), s = 1 - k; return [0, 1, 2].map((i) => s * s * a[i] + 2 * s * k * m[i] + k * k * b[i]); }
  way(g, a, b) { g.beginPath(); let pen = false; for (let i = 0; i <= 32; i++) { const q = this.project(this.curve(a, b, i / 32)); if (q.off || this.behind(q)) { pen = false; continue; } if (pen) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); pen = true; } g.stroke(); }
  drawRoutes(g, t) {
    const more = this.v.alphaT; for (const l of this.sim.links.values()) {
      if (l.ma === l.mb || !l.built) continue; const a = this.spot(l.ma, t), b = this.spot(l.mb, t), cap = LINKS[l.type].stream ? Transport.throughput(this.sim, l) : Transport.capacity(this.sim, l) * l.n / (l.time + 3), use = U.clamp((l.rate || 0) / Math.max(1, cap), 0, 1); g.strokeStyle = `rgba(143,199,255,${0.26 + 0.5 * use})`; g.lineWidth = l.type === 'elevator' || l.type === 'cycler' ? 2.4 : 1 + use * 1.4; this.way(g, a, b);
      const dot = (f, back, cargo, big) => { const q = this.project(this.curve(a, b, back ? 1 - f : f)); if (q.off || this.behind(q)) return; const k = Object.keys(cargo)[0]; g.fillStyle = k ? ITEMS[k].color : '#8a97b0'; g.beginPath(); g.arc(q.x, q.y, big ? 3.2 : 2, 0, 7); g.fill(); if (big) { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.stroke(); } };
      for (const v of l.veh) if (v.move) dot(U.clamp((v.t + more) / l.time, 0, 1), v.at, v.cargo, true); for (const p of l.pk) dot(U.clamp((p.t + more) / l.time, 0, 1), p.back, p.cargo, false);
    }
  }
  drawMissions(g, t) { for (const q of this.sim.missions) { const b = this.spot(q.map, t), a = q.from ? this.spot(q.from, t) : U3.add(b, [400, 200, 0]), k = U.clamp((q.t + this.v.alphaT) / q.T, 0, 1), p = this.project(this.curve(a, b, U.smooth(k))); g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 1; g.setLineDash([3, 4]); this.way(g, a, b); g.setLineDash([]); if (p.off) continue; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(p.x, p.y, 4, 0, 7); g.fill(); this.label(g, 'New hub', p.x + 9, p.y - 7, true, false, 'left'); } }

  // a bar of a round length, on the chart only
  drawScale(g, f) {
    const s = this.scale(), want = 120 / s, unit = want < 0.1 * PHYS.PC ? [PHYS.AU, 'AU'] : [PHYS.PC, 'pc'], e = Math.pow(10, Math.floor(Math.log10(want / unit[0]))), n = want / unit[0] / e, k = (n >= 5 ? 5 : n >= 2 ? 2 : 1) * e, w = k * unit[0] * s, x = 20, y = this.v.ch - 22; g.globalAlpha = f; g.strokeStyle = 'rgba(148,162,189,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y - 4); g.stroke(); this.label(g, `${k >= 1 ? k.toLocaleString('en-US') : +k.toPrecision(1)} ${unit[1]}`, x + w + 8, y + 2, false, false, 'left'); g.globalAlpha = 1;
  }

  // ---------------- mouse ----------------
  hitAt(x, y) { let best = null, bd = 1e9; for (const h of this.hits) { const d = Math.hypot(x - h.x, y - h.y) - (h.orbit ? h.r + 6 : h.r); if (d < 6 && d < bd) { bd = d; best = h; } } return best; }
  over(x, y) { const h = this.hitAt(x, y); this.hover = h ? h.body : null; this.hoverMap = h && h.orbit ? h.map : null; return h; }
}
