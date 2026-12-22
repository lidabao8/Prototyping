'use strict';

// Everything above a single map: one true-to-scale zoom from a planet's disc
// out to the solar system. Positions are meters from the Sun; the camera is
// tied to a body so that it rides along its orbit.

class SpaceView {
  constructor(app) {
    this.app = app;
    this.cam = { focus: 'earth', x: 0, y: 0, s: 3e-5 };
    this.sel = 'earth'; this.hits = []; this.hover = null;
    this.tex = new Map();
  }

  get v() { return this.app.view; }
  get sim() { return this.app.sim; }

  // ---------------- where things are ----------------
  angle(b) { return -(BODIES[b].phase || 0) - this.years() / BODIES[b].years * Math.PI * 2; }
  years() { return (this.sim.time + this.v.alphaT) * YEARS_PER_SEC; }
  pos(b) {
    const B = BODIES[b];
    if (!B || b === 'sun') return { x: 0, y: 0 };
    const t = this.angle(b), r = B.parent ? B.km * 1000 : B.a * PHYS.AU, p = B.parent ? this.pos(B.parent) : { x: 0, y: 0 };
    return { x: p.x + Math.cos(t) * r, y: p.y + Math.sin(t) * r };
  }
  centre() { const f = this.pos(this.cam.focus); return { x: f.x + this.cam.x, y: f.y + this.cam.y }; }
  toScreen(p) { const c = this.c0 || this.centre(), s = this.cam.s; return { x: (p.x - c.x) * s + this.v.cw / 2, y: (p.y - c.y) * s + this.v.ch / 2 }; }
  toSpace(sx, sy) { const c = this.centre(), s = this.cam.s; return { x: (sx - this.v.cw / 2) / s + c.x, y: (sy - this.v.ch / 2) / s + c.y }; }
  radius(b) { return BODIES[b].r * 1000; }
  size() { return Math.min(this.v.cw, this.v.ch); }

  refocus(b) {
    if (b === this.cam.focus) return;
    const c = this.centre(), p = this.pos(b);
    this.cam.focus = b; this.cam.x = c.x - p.x; this.cam.y = c.y - p.y;
  }

  minScale() { return this.size() / (150 * PHYS.PC); }
  // 0 among the planets, 1 among the stars
  starry() { return U.clamp((Math.log10(this.size() / this.cam.s / PHYS.AU) - 2.3) / 1.4, 0, 1); }

  zoomAt(sx, sy, f) {
    const c = this.cam;
    if (f > 1) {
      // ride with whatever is under the cursor
      let best = null, bd = 90;
      for (const h of this.hits) { const d = U.dist(sx, sy, h.x, h.y) - h.r; if (d < bd) { bd = d; best = h; } }
      if (best) this.refocus(best.body);
      const R = this.radius(c.focus) * c.s;
      if (R > this.size() * 0.4) {
        const m = best && best.map ? best.map : this.entry(c.focus);
        if (m) { this.app.enter(m); return; }
        if (R > this.size() * 0.55) return;
      }
    } else if (c.focus !== 'sun') {
      const B = BODIES[c.focus], orbit = (B.parent ? B.km * 1000 : B.a * PHYS.AU) * c.s;
      if (orbit < this.size() * 0.42) this.refocus(B.parent || 'sun');
    }
    const p = this.toSpace(sx, sy);
    c.s = Math.max(this.minScale(), c.s * f); this.goal = null;
    const q = this.toSpace(sx, sy);
    c.x += p.x - q.x; c.y += p.y - q.y;
    // drift the focus towards the middle while closing in
    if (f > 1) { c.x *= 0.93; c.y *= 0.93; }
  }
  pan(dx, dy) { this.cam.x -= dx / this.cam.s; this.cam.y -= dy / this.cam.s; }

  // the map a body opens into
  entry(b) { return WORLDS[b] ? b : WORLDS[b + '_o'] ? b + '_o' : null; }

  // come out of a map: its world fills the view
  from(map) {
    const b = map.def.body;
    this.cam = { focus: b, x: 0, y: 0, s: this.size() * 0.36 / this.radius(b) };
    this.sel = b;
  }
  look(b) {
    const B = BODIES[b];
    this.sel = b; this.refocus(b); this.goal = null;
    this.cam.x = this.cam.y = 0;
    this.cam.s = b === 'sun' ? this.size() / (3.4 * PHYS.AU) : this.size() * 0.12 / (B.r * 1000);
  }

  // ---------------- drawing ----------------
  draw(dt, alpha) {
    const v = this.v, g = v.ctx;
    // glide towards a chosen scale
    if (this.goal) {
      const c = this.cam, k = 1 - Math.exp(-dt * 3.2);
      c.s = Math.exp(U.lerp(Math.log(c.s), Math.log(this.goal.s), k)); c.x = U.lerp(c.x, this.goal.x, k); c.y = U.lerp(c.y, this.goal.y, k);
      if (Math.abs(Math.log(c.s / this.goal.s)) < 0.004 && Math.hypot(c.x - this.goal.x, c.y - this.goal.y) * c.s < 1) this.goal = null;
    }
    v.t += dt; v.alphaT = alpha * TICK;
    this.c0 = this.centre();
    g.setTransform(v.dpr, 0, 0, v.dpr, 0, 0); g.globalAlpha = 1;
    g.fillStyle = '#05070c'; g.fillRect(0, 0, v.cw, v.ch);
    this.stars(g);
    this.hits = [];
    const far = this.starry();
    if (far > 0) this.drawGalaxy(g, far);
    this.drawOrbits(g);
    if (far < 1) this.drawSwarm(g);
    this.drawSun(g);
    this.drawExtras(g);
    if (far < 0.6) { for (const b of Object.keys(BODIES)) if (b !== 'sun') this.drawBody(g, b); this.drawRoutes(g); }
    this.drawMissions(g);
    this.drawScale(g);
    this.c0 = null;
  }

  stars(g) {
    for (let i = 0; i < 340; i++) {
      const b = U.hash2(i, 5, 77);
      g.fillStyle = `rgba(${b > 0.8 ? '255,220,190' : '205,222,255'},${0.12 + 0.5 * b * b})`;
      const r = 0.7 + b * b * 1.3;
      g.fillRect(U.hash2(i, 1, 77) * this.v.cw, U.hash2(i, 2, 77) * this.v.ch, r, r);
    }
  }

  drawOrbits(g) {
    const S = this.toScreen({ x: 0, y: 0 });
    g.lineWidth = 1;
    for (const b of Object.keys(BODIES)) {
      const B = BODIES[b];
      if (b === 'sun') continue;
      const r = (B.parent ? B.km * 1000 : B.a * PHYS.AU) * this.cam.s;
      if (r < 12 || r > 60000) continue;
      const c = B.parent ? this.toScreen(this.pos(B.parent)) : S;
      if (B.parent && r < 26) continue;
      g.strokeStyle = b === this.sel ? 'rgba(143,199,255,0.55)' : 'rgba(143,165,210,0.2)';
      g.beginPath(); g.arc(c.x, c.y, r, 0, Math.PI * 2); g.stroke();
    }
  }

  drawSun(g) {
    const p = this.toScreen({ x: 0, y: 0 }), R = this.radius('sun') * this.cam.s, r = Math.max(5, R);
    if (p.x < -r * 6 - 200 || p.y < -r * 6 - 200 || p.x > this.v.cw + r * 6 + 200 || p.y > this.v.ch + r * 6 + 200) return;
    this.sunDisc(g, p.x, p.y, r, this.v.t);
    this.hits.push({ body: 'sun', x: p.x, y: p.y, r: Math.max(r, 12), map: this.entry('sun') });
    this.label(g, 'Sun', p.x, p.y + r + 15, this.sel === 'sun', false);
  }

  sunDisc(g, x, y, r, t) {
    const gl = Math.max(26, r * 3.4), h = g.createRadialGradient(x, y, r * 0.6, x, y, gl);
    h.addColorStop(0, 'rgba(255,196,107,0.75)'); h.addColorStop(0.3, 'rgba(255,150,60,0.22)'); h.addColorStop(1, 'rgba(255,130,40,0)');
    g.fillStyle = h; g.fillRect(x - gl, y - gl, gl * 2, gl * 2);
    const d = g.createRadialGradient(x - r * 0.1, y - r * 0.1, 0, x, y, r);
    d.addColorStop(0, '#fff6dc'); d.addColorStop(0.55, '#ffd584'); d.addColorStop(0.9, '#ff9c3d'); d.addColorStop(1, '#f07a25');
    g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    if (r > 40) {
      g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip();
      for (let i = 0; i < 70; i++) {
        const a = U.hash2(i, 1, 5) * 6.283 + t * 0.01, q = Math.sqrt(U.hash2(i, 2, 5)) * r, k = (0.04 + 0.07 * U.hash2(i, 3, 5)) * r;
        g.fillStyle = `rgba(255,${190 + 50 * U.hash2(i, 4, 5)},130,${0.10 + 0.08 * Math.sin(t * 0.7 + i)})`;
        g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, k, 0, 7); g.fill();
      }
      g.restore();
    }
  }

  // ---------------- swarm, jets, and the stars beyond ----------------
  drawSwarm(g) {
    const st = this.sim.star, r = 0.4 * PHYS.AU * this.cam.s;
    if (st.swarm < 1 || r < 6 || r > 4000) return;
    const p = this.toScreen({ x: 0, y: 0 }), f = U.clamp((Math.log10(st.swarm / STAR.FULL) + 6) / 6, 0.05, 1), n = Math.round(60 + 900 * f * f);
    for (let i = 0; i < n; i++) {
      const q = r * (0.93 + 0.14 * U.hash2(i, 2, 8)), a = U.hash2(i, 1, 8) * 6.283 + this.v.ts * 0.25 * (0.8 + 0.4 * U.hash2(i, 3, 8));
      g.fillStyle = `rgba(255,238,190,${0.25 + 0.5 * U.hash2(i, 4, 8)})`;
      g.fillRect(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q, 1.5, 1.5);
    }
  }

  drawExtras(g) {
    // jets are drawn at a readable size at any distance
    const st = this.sim.star, b = this.app.burn, on = st.jets > 0 || (b && b.plan && b.plan.flow > 0);
    if (!on) return;
    const F = b && b.plan ? b.plan.force : st.push, p = this.toScreen({ x: 0, y: 0 });
    if (Math.hypot(F[0], F[1]) < 1) return;
    const a = Math.atan2(F[1], -F[0]), R = Math.max(5, this.radius('sun') * this.cam.s), len = Math.max(46, R * 5) * (0.94 + 0.06 * Math.sin(this.v.t * 11));
    g.save(); g.translate(p.x, p.y); g.rotate(a);
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, 'rgba(255,240,210,0.95)'); gr.addColorStop(0.3, 'rgba(255,170,90,0.5)'); gr.addColorStop(1, 'rgba(255,120,50,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(R * 0.6, -1.4); g.lineTo(len, -len * 0.09); g.lineTo(len, len * 0.09); g.lineTo(R * 0.6, 1.4); g.closePath(); g.fill();
    g.restore();
  }

  // a point fixed among the stars, [east, north] in meters from where the Sun began
  among(q) { const p = this.sim.star.pos; return this.toScreen({ x: q[0] - p[0], y: -(q[1] - p[1]) }); }

  drawGalaxy(g, f) {
    const st = this.sim.star, s = this.cam.s, B = st.blastPos(), b = this.among(B), pc = PHYS.PC * s;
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

  // hold the stars still while the Sun moves among them
  drift(dx, dy) { for (const c of [this.cam, this.goal]) if (c) { c.x -= dx; c.y += dy; } }

  // frame the Sun, the blast and the way ahead
  showStars() {
    const st = this.sim.star, B = st.blastPos(), f = this.app.forecast() || st.pos, pts = [st.pos, [0, 0], f].concat(isFinite(st.deadline) ? [B] : []);
    const x = pts.map(p => p[0]), y = pts.map(p => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    this.refocus('sun'); this.sel = 'sun';
    const span = Math.max(x1 - x0, y1 - y0, 6 * PHYS.PC) * 1.8;
    this.goal = { s: this.size() / span, x: (x0 + x1) / 2 - st.pos[0], y: -((y0 + y1) / 2 - st.pos[1]) };
  }

  drawBody(g, b) {
    const B = BODIES[b], p = this.toScreen(this.pos(b)), R = this.radius(b) * this.cam.s;
    if (B.parent) { const q = this.toScreen(this.pos(B.parent)); if (U.dist(p.x, p.y, q.x, q.y) < 26 + Math.max(4, this.radius(B.parent) * this.cam.s)) return; }
    const r = Math.max(B.parent ? 2.6 : 3.6, R), v = this.v;
    if (p.x < -r - 60 || p.y < -r - 60 || p.x > v.cw + r + 60 || p.y > v.ch + r + 60) return;
    // the lit side faces the Sun
    const S = this.toScreen({ x: 0, y: 0 }), a = Math.atan2(S.y - p.y, S.x - p.x);
    if (B.ring && r > 4) { g.strokeStyle = 'rgba(226,205,155,0.6)'; g.lineWidth = r * 0.3; g.beginPath(); g.ellipse(p.x, p.y, r * 1.9, r * 0.6, -0.4, 0, 7); g.stroke(); }
    const surf = WORLDS[b] ? this.sim.maps[b] : null;
    g.save(); g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.clip();
    g.fillStyle = B.color; g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    if (r > 16 && WORLDS[b]) {
      const im = surf ? v.baseImage(surf) : this.roughDisc(b);
      g.imageSmoothingEnabled = true; g.drawImage(im, p.x - r, p.y - r, r * 2, r * 2);
      g.fillStyle = U.rgba(B.color, 0.22); g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    }
    if (r > 5) {
      const h = g.createRadialGradient(p.x + Math.cos(a) * r * 0.5, p.y + Math.sin(a) * r * 0.5, r * 0.15, p.x - Math.cos(a) * r * 0.1, p.y - Math.sin(a) * r * 0.1, r * 1.35);
      h.addColorStop(0, 'rgba(255,255,255,0.16)'); h.addColorStop(0.45, 'rgba(0,0,0,0.05)'); h.addColorStop(1, 'rgba(2,4,10,0.9)');
      g.fillStyle = h; g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    }
    g.restore();
    if (r > 40 && surf) this.siteDots(g, surf, p, r);
    if (WORLDS[b] && WORLDS[b].air && r > 12) { g.strokeStyle = 'rgba(140,195,255,0.35)'; g.lineWidth = Math.max(1, r * 0.03); g.beginPath(); g.arc(p.x, p.y, r * 1.015, 0, 7); g.stroke(); }
    if (this.sel === b || this.hover === b) { g.strokeStyle = this.sel === b ? '#ffffff' : 'rgba(255,255,255,0.45)'; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x, p.y, r + 5, 0, 7); g.stroke(); }
    this.hits.push({ body: b, x: p.x, y: p.y, r: Math.max(r, 9), map: this.entry(b) });
    const near = !B.parent || U.dist(p.x, p.y, ...Object.values(this.toScreen(this.pos(B.parent)))) > 60;
    if (near && this.showLabel(b, r)) this.label(g, B.name, p.x, p.y + r + 14, this.sel === b, !!(surf && surf.hub));
    this.drawPlatform(g, b, p, r);
  }
  showLabel(b) { const B = BODIES[b]; return B.parent || b === this.sel || B.a * PHYS.AU * this.cam.s > 34; }

  // the orbital site as a small station circling the disc
  platformAt(b, p, r) { const a = -0.9 + this.v.t * 0.03, d = Math.max(r * 1.22, r + 15); return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; }
  drawPlatform(g, b, p, r) {
    const id = b + '_o', m = this.sim.maps[id];
    if (!WORLDS[id] || (r < 22 && !(m && m.hub))) return;
    const q = this.platformAt(b, p, r), built = m && m.hub, k = r > 60 ? 7 : 4;
    if (r > 22) { g.strokeStyle = 'rgba(143,199,255,0.22)'; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, U.dist(q.x, q.y, p.x, p.y), 0, 7); g.stroke(); }
    g.save(); g.translate(q.x, q.y); g.rotate(this.v.t * 0.1);
    g.strokeStyle = built ? '#cfe0ff' : 'rgba(143,165,210,0.7)'; g.fillStyle = built ? '#29406b' : '#0c1322'; g.lineWidth = 1.4;
    if (!built) g.setLineDash([2, 2]);
    g.beginPath(); g.rect(-k, -k * 0.45, k * 2, k * 0.9); g.rect(-k * 0.3, -k, k * 0.6, k * 2); g.fill(); g.stroke(); g.setLineDash([]);
    g.restore();
    this.hits.push({ body: b, x: q.x, y: q.y, r: 13, map: id, orbit: true });
    if (r > 60 || (this.hoverMap === id)) this.label(g, WORLDS[id].name, q.x + 14, q.y + 4, this.hoverMap === id, false, 'left');
  }

  siteDots(g, m, p, r) {
    if (!m.hub) return;
    for (const e of m.ents.values()) {
      if (!e.built || e.type !== 'hub') continue;
      const x = p.x - r + (e.x + 2.5) / m.w * r * 2, y = p.y - r + (e.y + 2.5) / m.h * r * 2;
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke();
    }
  }

  // a quick speckled disc for worlds whose map has not been opened yet
  roughDisc(b) {
    if (this.tex.has(b)) return this.tex.get(b);
    const c = Art.canvas(128, 128), g = c.getContext('2d'), th = WORLDS[b].theme, f = U.noiseField(128, 128, 26, WORLDS[b].seed, 4);
    const im = g.createImageData(128, 128), h = (s) => { const n = parseInt(s.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const lo = h(th.lo), hi = h(th.hi), sea = th.sea ? h(th.sea) : null;
    for (let i = 0; i < 128 * 128; i++) { const t = U.clamp((f[i] - 0.3) * 2.2, 0, 1), q = sea && f[i] < 0.42 ? sea : null; for (let k = 0; k < 3; k++) im.data[i * 4 + k] = q ? q[k] : lo[k] + (hi[k] - lo[k]) * t; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    this.tex.set(b, c);
    return c;
  }

  label(g, text, x, y, on, site, align) {
    g.font = `${on ? 700 : 400} 12.5px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = 'rgba(5,7,12,0.7)'; g.fillText(text, x + 1, y + 1);
    g.fillStyle = on ? '#ffffff' : site ? '#cfe0ff' : '#94a2bd'; g.fillText(text, x, y);
  }

  // ---------------- traffic ----------------
  // screen point of a map: its disc, or its platform
  spot(id) {
    const d = WORLDS[id];
    const p = this.toScreen(this.pos(d.body)), r = Math.max(3.6, this.radius(d.body) * this.cam.s);
    if (d.kind === 'sun') return p;
    if (!d.orbit) return { x: p.x, y: p.y, r };
    return r < 22 && !(this.sim.maps[id] && this.sim.maps[id].hub) ? p : this.platformAt(d.body, p, r);
  }

  curve(a, b, t) {
    const mx = (a.x + b.x) / 2 - (b.y - a.y) * 0.12, my = (a.y + b.y) / 2 + (b.x - a.x) * 0.12, s = 1 - t;
    return { x: s * s * a.x + 2 * s * t * mx + t * t * b.x, y: s * s * a.y + 2 * s * t * my + t * t * b.y };
  }

  drawRoutes(g) {
    const more = this.v.alphaT;
    for (const l of this.sim.links.values()) {
      if (l.ma === l.mb || !l.built) continue;
      const a = this.spot(l.ma), b = this.spot(l.mb), mid = this.curve(a, b, 0.5);
      if (U.dist(a.x, a.y, b.x, b.y) < 8) continue;
      const cap = LINKS[l.type].stream ? Transport.throughput(this.sim, l) : Transport.capacity(this.sim, l) * l.n / (l.time + 3), use = U.clamp((l.rate || 0) / Math.max(1, cap), 0, 1);
      g.strokeStyle = `rgba(143,199,255,${0.22 + 0.5 * use})`; g.lineWidth = l.type === 'elevator' || l.type === 'cycler' ? 2.4 : 1 + use * 1.4;
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mid.x * 2 - (a.x + b.x) / 2, mid.y * 2 - (a.y + b.y) / 2, b.x, b.y); g.stroke();
      const dot = (t, back, cargo, big) => {
        const p = this.curve(a, b, back ? 1 - t : t), k = Object.keys(cargo)[0];
        g.fillStyle = k ? ITEMS[k].color : '#8a97b0'; g.beginPath(); g.arc(p.x, p.y, big ? 3.2 : 2, 0, 7); g.fill();
        if (big) { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.stroke(); }
      };
      for (const v of l.veh) if (v.move) dot(U.clamp((v.t + more) / l.time, 0, 1), v.at, v.cargo, true);
      for (const p of l.pk) dot(U.clamp((p.t + more) / l.time, 0, 1), p.back, p.cargo, false);
    }
  }

  drawMissions(g) {
    for (const q of this.sim.missions) {
      const b = this.spot(q.map), a = q.from ? this.spot(q.from) : { x: b.x - 80, y: b.y - 80 }, t = U.clamp((q.t + this.v.alphaT) / q.T, 0, 1), p = this.curve(a, b, U.smooth(t));
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.setLineDash([3, 4]); g.beginPath(); for (let i = 0; i <= 20; i++) { const k = this.curve(a, b, i / 20); g.lineTo(k.x, k.y); } g.stroke(); g.setLineDash([]);
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(p.x, p.y, 4, 0, 7); g.fill();
      this.label(g, 'New hub', p.x + 9, p.y - 7, true, false, 'left');
    }
  }

  // a bar of a round length
  drawScale(g) {
    const want = 120 / this.cam.s, unit = this.scaleUnit(want);
    const e = Math.pow(10, Math.floor(Math.log10(want / unit[0]))), n = want / unit[0] / e, k = (n >= 5 ? 5 : n >= 2 ? 2 : 1) * e, w = k * unit[0] * this.cam.s, x = 20, y = this.v.ch - 22;
    g.strokeStyle = 'rgba(148,162,189,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y - 4); g.stroke();
    this.label(g, `${k >= 1 ? k.toLocaleString('en-US') : +k.toPrecision(1)} ${unit[1]}`, x + w + 8, y + 2, false, false, 'left');
  }
  scaleUnit(want) { return want < 0.05 * PHYS.AU ? [1000, 'km'] : want < 0.1 * PHYS.PC ? [PHYS.AU, 'AU'] : [PHYS.PC, 'pc']; }

  // ---------------- mouse ----------------
  hitAt(x, y) {
    let best = null, bd = 1e9;
    for (const h of this.hits) { const d = U.dist(x, y, h.x, h.y) - (h.orbit ? h.r + 6 : h.r); if (d < 6 && d < bd) { bd = d; best = h; } }
    return best;
  }
  over(x, y) { const h = this.hitAt(x, y); this.hover = h ? h.body : null; this.hoverMap = h && h.orbit ? h.map : null; return h; }
}
