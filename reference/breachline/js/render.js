'use strict';

// Shapes and Icons live in art.js

class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = null;
    this.dpr = 1; this.s0 = 1;
    this.cam = { x: 0, y: 0, z: 1 };
    this.showThreat = true;
    this.mouse = { x: -1000, y: -1000, inside: false };
    this.hover = null;   // hovered structure
    this.hoverUnit = null;
    this.armed = null;   // armed ability key
    this.box = null;     // selection box in screen coords
    this.drawPath = null; // route being drawn (world pts)
    this.amove = false;   // attack-move armed
  }

  setGame(g) {
    this.game = g;
    this.terrain = this.buildTerrain();
    this.threatImg = null;
    this.cam = { x: 0, y: 0, z: 1 };
    this.clampCam();
  }

  get scale() { return this.s0 * this.cam.z; }

  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = window.devicePixelRatio || 1;
    this.cw = r.width; this.ch = r.height;
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
    this.canvas.style.width = r.width + 'px';
    this.canvas.style.height = r.height + 'px';
    this.s0 = Math.min(r.width / WORLD_W, r.height / WORLD_H);
    this.clampCam();
  }

  clampCam() {
    const s = this.scale, vw = this.cw / s, vh = this.ch / s;
    this.cam.x = vw >= WORLD_W ? (WORLD_W - vw) / 2 : U.clamp(this.cam.x, 0, WORLD_W - vw);
    this.cam.y = vh >= WORLD_H ? (WORLD_H - vh) / 2 : U.clamp(this.cam.y, 0, WORLD_H - vh);
  }
  zoomAt(sx, sy, f) {
    const before = this.toWorld(sx, sy);
    this.cam.z = U.clamp(this.cam.z * f, 1, 3.2);
    this.cam.x = before.x - sx / this.scale;
    this.cam.y = before.y - sy / this.scale;
    this.clampCam();
  }
  pan(dx, dy) { this.cam.x -= dx / this.scale; this.cam.y -= dy / this.scale; this.clampCam(); }
  toWorld(sx, sy) { return { x: sx / this.scale + this.cam.x, y: sy / this.scale + this.cam.y }; }
  toScreen(wx, wy) { return { x: (wx - this.cam.x) * this.scale, y: (wy - this.cam.y) * this.scale }; }

  // ---------------- static terrain ----------------
  buildTerrain() {
    const g = this.game, def = g.def, th = def.theme, grid = g.grid;
    const k = Math.min(2, window.devicePixelRatio || 1) * 1.25;
    const c = document.createElement('canvas');
    c.width = WORLD_W * k; c.height = WORLD_H * k;
    const x = c.getContext('2d');
    x.scale(k, k);
    const rnd = U.seeded(def.seed);

    x.fillStyle = th.ground; x.fillRect(0, 0, WORLD_W, WORLD_H);
    for (let i = 0; i < 700; i++) {
      const px = rnd() * WORLD_W, py = rnd() * WORLD_H, r = 20 + rnd() * 110;
      const col = rnd() < 0.5 ? th.ground2 : th.ground3;
      const grd = x.createRadialGradient(px, py, 0, px, py, r);
      grd.addColorStop(0, U.rgba(col, 0.55)); grd.addColorStop(1, U.rgba(col, 0));
      x.fillStyle = grd; x.fillRect(px - r, py - r, r * 2, r * 2);
    }
    for (let i = 0; i < 5000; i++) {
      x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.08)';
      x.fillRect(rnd() * WORLD_W, rnd() * WORLD_H, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    x.strokeStyle = 'rgba(160,220,255,0.03)'; x.lineWidth = 1;
    for (let gx = 0; gx <= WORLD_W; gx += 40) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, WORLD_H); x.stroke(); }
    for (let gy = 0; gy <= WORLD_H; gy += 40) { x.beginPath(); x.moveTo(0, gy); x.lineTo(WORLD_W, gy); x.stroke(); }

    // tire tracks / dirt trails for texture
    x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      x.beginPath();
      let px = rnd() * WORLD_W, py = rnd() * WORLD_H;
      x.moveTo(px, py);
      for (let j = 0; j < 6; j++) { px += (rnd() - 0.3) * 160; py += (rnd() - 0.5) * 120; x.lineTo(px, py); }
      x.stroke();
    }

    const smooth = (pts) => {
      x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        x.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      const l = pts[pts.length - 1]; x.lineTo(l[0], l[1]);
    };
    x.lineCap = 'round'; x.lineJoin = 'round';

    // forests (ground tint first)
    for (const [fx, fy, fr] of def.forests) {
      const grd = x.createRadialGradient(fx, fy, fr * 0.3, fx, fy, fr);
      grd.addColorStop(0, th.forest === 'forest' ? 'rgba(20,40,22,0.7)' : 'rgba(60,50,25,0.5)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = grd; x.beginPath(); x.arc(fx, fy, fr, 0, 7); x.fill();
    }

    // water
    if (def.river) {
      const rv = def.river;
      smooth(rv.pts); x.strokeStyle = th.bank; x.lineWidth = rv.w + 22; x.stroke();
      smooth(rv.pts); x.strokeStyle = th.water; x.lineWidth = rv.w; x.stroke();
      smooth(rv.pts); x.strokeStyle = 'rgba(120,200,255,0.10)'; x.lineWidth = rv.w * 0.5; x.stroke();
      smooth(rv.pts); x.strokeStyle = 'rgba(160,220,255,0.10)'; x.lineWidth = 2; x.setLineDash([18, 26]); x.stroke(); x.setLineDash([]);
      for (const [fx, fy, fr] of rv.fords) {
        // bridge oriented across the local flow
        let best = 0, bd = Infinity;
        for (let i = 0; i < rv.pts.length - 1; i++) {
          const d = U.segDist(fx, fy, rv.pts[i][0], rv.pts[i][1], rv.pts[i + 1][0], rv.pts[i + 1][1]);
          if (d < bd) { bd = d; best = i; }
        }
        const a = Math.atan2(rv.pts[best + 1][1] - rv.pts[best][1], rv.pts[best + 1][0] - rv.pts[best][0]);
        x.save(); x.translate(fx, fy); x.rotate(a);
        x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(-fr + 4, -rv.w / 2 - 12 + 5, fr * 2, rv.w + 24);
        x.fillStyle = '#5b4a36'; x.fillRect(-fr, -rv.w / 2 - 12, fr * 2, rv.w + 24);
        x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 1;
        for (let p = -rv.w / 2 - 12; p < rv.w / 2 + 12; p += 6) { x.beginPath(); x.moveTo(-fr, p); x.lineTo(fr, p); x.stroke(); }
        x.fillStyle = '#3a2e22'; x.fillRect(-fr, -rv.w / 2 - 12, 4, rv.w + 24); x.fillRect(fr - 4, -rv.w / 2 - 12, 4, rv.w + 24);
        x.restore();
      }
    }
    for (const [lx, ly, lr] of def.lakes) {
      x.fillStyle = th.bank; x.beginPath(); x.arc(lx, ly, lr + 10, 0, 7); x.fill();
      x.fillStyle = th.water; x.beginPath(); x.arc(lx, ly, lr, 0, 7); x.fill();
      x.fillStyle = 'rgba(140,210,255,0.08)'; x.beginPath(); x.ellipse(lx - lr * 0.2, ly - lr * 0.25, lr * 0.5, lr * 0.3, 0.3, 0, 7); x.fill();
    }

    // rocks & cliffs
    const rockBlob = (cx, cy, r) => {
      const n = 9, pts = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const rr = r * (0.85 + rnd() * 0.3); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px + 6, py + 8) : x.moveTo(px + 6, py + 8)); x.fill();
      x.fillStyle = th.rock; x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.closePath(); x.fill();
      x.fillStyle = th.rockHi; x.beginPath(); pts.forEach(([px, py], i) => { const qx = cx + (px - cx) * 0.6 - r * 0.15, qy = cy + (py - cy) * 0.6 - r * 0.2; i ? x.lineTo(qx, qy) : x.moveTo(qx, qy); }); x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(cx + (rnd() - 0.5) * r, cy + (rnd() - 0.5) * r); x.lineTo(cx + (rnd() - 0.5) * r, cy + (rnd() - 0.5) * r); x.stroke(); }
    };
    for (const [rx, ry, rr] of def.rocks) rockBlob(rx, ry, rr + 4);
    for (const cl of def.cliffs) {
      const [a, b] = cl.pts;
      const len = U.dist(a[0], a[1], b[0], b[1]);
      for (let s = 0; s <= len; s += cl.w * 0.45) {
        const t = s / len;
        rockBlob(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, cl.w * 0.62);
      }
    }

    // trees
    for (const [fx, fy, fr] of def.forests) {
      for (let i = 0; i < fr * 0.9; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * fr;
        const tx = fx + Math.cos(a) * d, ty = fy + Math.sin(a) * d;
        if (grid.terrainBlocked(tx, ty)) continue;
        const tr = th.forest === 'forest' ? 6 + rnd() * 6 : 3 + rnd() * 4;
        x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.arc(tx + 3, ty + 4, tr, 0, 7); x.fill();
        x.fillStyle = th.forest === 'forest' ? (rnd() < 0.5 ? '#1f3a24' : '#27462a') : (rnd() < 0.5 ? '#4a4a2a' : '#5a5330');
        x.beginPath(); x.arc(tx, ty, tr, 0, 7); x.fill();
        x.fillStyle = 'rgba(200,240,160,0.07)'; x.beginPath(); x.arc(tx - tr * 0.3, ty - tr * 0.3, tr * 0.5, 0, 7); x.fill();
      }
    }
    // scattered debris
    for (let i = 0; i < 260; i++) {
      const px = rnd() * WORLD_W, py = rnd() * WORLD_H;
      if (grid.terrainAt(px, py) !== T_OPEN) continue;
      x.fillStyle = th.forest === 'forest' ? 'rgba(40,52,44,0.9)' : 'rgba(70,58,40,0.9)';
      x.beginPath(); x.arc(px, py, 1.5 + rnd() * 3, 0, 7); x.fill();
    }

    // deployment zone and enemy territory
    const dg = x.createLinearGradient(0, 0, def.deployX, 0);
    dg.addColorStop(0, 'rgba(94,231,255,0.10)'); dg.addColorStop(1, 'rgba(94,231,255,0.02)');
    x.fillStyle = dg; x.fillRect(0, 0, def.deployX, WORLD_H);
    x.strokeStyle = 'rgba(94,231,255,0.35)'; x.setLineDash([8, 8]); x.lineWidth = 2;
    x.beginPath(); x.moveTo(def.deployX, 0); x.lineTo(def.deployX, WORLD_H); x.stroke();
    x.strokeStyle = 'rgba(255,93,93,0.22)';
    x.beginPath(); x.moveTo(def.zoneX, 0); x.lineTo(def.zoneX, WORLD_H); x.stroke();
    x.setLineDash([]);
    const eg = x.createLinearGradient(def.zoneX, 0, WORLD_W, 0);
    eg.addColorStop(0, 'rgba(255,60,60,0.0)'); eg.addColorStop(1, 'rgba(255,60,60,0.06)');
    x.fillStyle = eg; x.fillRect(def.zoneX, 0, WORLD_W - def.zoneX, WORLD_H);
    x.font = 'bold 13px Rajdhani, sans-serif'; x.textAlign = 'center';
    x.fillStyle = 'rgba(94,231,255,0.5)';
    x.save(); x.translate(18, WORLD_H / 2); x.rotate(-Math.PI / 2); x.fillText('DEPLOYMENT ZONE', 0, 0); x.restore();
    x.fillStyle = 'rgba(255,93,93,0.35)';
    x.save(); x.translate(def.zoneX + 14, WORLD_H / 2); x.rotate(-Math.PI / 2); x.fillText('ENEMY TERRITORY', 0, 0); x.restore();
    return c;
  }

  buildThreatImage() {
    const g = this.game;
    const th = g.threat();
    const c = document.createElement('canvas');
    c.width = GW; c.height = GH;
    const x = c.getContext('2d');
    const img = x.createImageData(GW, GH);
    for (let i = 0; i < GW * GH; i++) {
      const v = th.dps[i];
      if (v <= 0) continue;
      const t = U.clamp(v / 180, 0, 1);
      img.data[i * 4] = 255; img.data[i * 4 + 1] = Math.round(200 - t * 170); img.data[i * 4 + 2] = Math.round(60 - t * 40);
      img.data[i * 4 + 3] = Math.round((0.10 + t * 0.32) * 255);
    }
    x.putImageData(img, 0, 0);
    this.threatImg = c;
    this.threatV = th.v;
  }

  // ---------------- frame ----------------
  draw() {
    const g = this.game, ctx = this.ctx;
    if (!g) return;
    const T = g.realTime;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, this.cw, this.ch);
    const sh = g.shake;
    const sx = sh ? U.rand(-sh, sh) * 0.5 : 0, sy = sh ? U.rand(-sh, sh) * 0.5 : 0;
    const s = this.scale * this.dpr;
    ctx.setTransform(s, 0, 0, s, (-this.cam.x * this.scale + sx) * this.dpr, (-this.cam.y * this.scale + sy) * this.dpr);
    ctx.drawImage(this.terrain, 0, 0, WORLD_W, WORLD_H);

    for (const e of g.effects) if (e.kind === 'scorch') {
      ctx.fillStyle = `rgba(0,0,0,${0.45 * (1 - e.t / e.life)})`;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
    }
    if (this.showThreat && (g.phase === 'plan' || g.phase === 'assault')) {
      if (!this.threatImg || this.threatV !== g.towersVersion) this.buildThreatImage();
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = g.phase === 'assault' ? 0.5 : 1;
      ctx.drawImage(this.threatImg, 0, 0, WORLD_W, WORLD_H);
      ctx.globalAlpha = 1;
    }

    this.drawRoutes(ctx, T);
    this.drawMines(ctx, T);
    this.drawForts(ctx);
    this.drawTowerAuras(ctx, T);
    for (const t of g.towers) this.drawTower(ctx, t, T);
    this.drawCore(ctx, T);
    for (const d of g.decoys) this.drawDecoy(ctx, d, T);
    this.drawUnits(ctx, T);
    this.drawProjectiles(ctx);
    this.drawEffects(ctx);
    this.drawParticles(ctx);
    this.drawSmokes(ctx, T);
    this.drawStrikes(ctx, T);
    this.drawFloaters(ctx);
    this.drawCursor(ctx, T);
    this.drawDrawing(ctx);

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const vg = ctx.createRadialGradient(this.cw / 2, this.ch / 2, Math.min(this.cw, this.ch) * 0.5, this.cw / 2, this.ch / 2, Math.max(this.cw, this.ch) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, this.cw, this.ch);
    if (this.box) {
      const b = this.box;
      ctx.strokeStyle = 'rgba(94,231,255,0.9)'; ctx.lineWidth = 1;
      ctx.fillStyle = 'rgba(94,231,255,0.08)';
      ctx.fillRect(Math.min(b.x0, b.x1), Math.min(b.y0, b.y1), Math.abs(b.x1 - b.x0), Math.abs(b.y1 - b.y0));
      ctx.strokeRect(Math.min(b.x0, b.x1) + 0.5, Math.min(b.y0, b.y1) + 0.5, Math.abs(b.x1 - b.x0), Math.abs(b.y1 - b.y0));
    }
  }

  drawMines(ctx, T) {
    const g = this.game;
    for (const m of g.mines) {
      if (!m.revealed) continue;
      ctx.fillStyle = '#2a1414'; ctx.beginPath(); ctx.arc(m.x, m.y, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = `rgba(255,80,80,${0.5 + Math.sin(T * 6 + m.id) * 0.5})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, 2.5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,93,93,0.25)'; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.arc(m.x, m.y, m.def.radius, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  drawForts(ctx) {
    const g = this.game, c = CELL;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    for (const f of g.forts) if (f.kind === 'wall') ctx.fillRect(f.cx * c + 2, f.cy * c + 3, c, c);
    for (const f of g.forts) {
      const x = f.cx * c, y = f.cy * c;
      const k = f.hp / f.maxHp;
      if (f.kind === 'barricade') {
        const h = c * 0.38;
        ctx.save(); ctx.translate(x + c / 2, y + c / 2);
        ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-h + 1, -h + 2); ctx.lineTo(h + 1, h + 2); ctx.moveTo(h + 1, -h + 2); ctx.lineTo(-h + 1, h + 2); ctx.stroke();
        ctx.strokeStyle = f.hitFlash > 0.5 ? '#fff' : k > 0.5 ? '#9a9a90' : '#6a6a62'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-h, -h); ctx.lineTo(h, h); ctx.moveTo(h, -h); ctx.lineTo(-h, h); ctx.stroke();
        ctx.restore();
        continue;
      }
      const ramp = f.type === 'rampart';
      const base = ramp ? [92, 100, 110] : [128, 120, 110];
      const dim = 0.55 + 0.45 * k;
      ctx.fillStyle = f.hitFlash > 0.5 ? '#ffffff' : `rgb(${base[0] * dim | 0},${base[1] * dim | 0},${base[2] * dim | 0})`;
      ctx.fillRect(x, y, c, c);
      ctx.fillStyle = `rgba(255,255,255,${ramp ? 0.07 : 0.11})`;
      ctx.fillRect(x, y, c, c * 0.25);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.75;
      ctx.strokeRect(x + 0.4, y + 0.4, c - 0.8, c - 0.8);
      if (k < 0.6) {
        ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(x + c * 0.2, y + c * 0.15); ctx.lineTo(x + c * 0.5, y + c * 0.55); ctx.lineTo(x + c * 0.35, y + c * 0.85);
        if (k < 0.3) { ctx.moveTo(x + c * 0.8, y + c * 0.1); ctx.lineTo(x + c * 0.6, y + c * 0.45); ctx.lineTo(x + c * 0.85, y + c * 0.75); }
        ctx.stroke();
      }
      if (f.healGlow > 0) { ctx.strokeStyle = `rgba(125,255,154,${f.healGlow})`; ctx.strokeRect(x + 0.5, y + 0.5, c - 1, c - 1); }
    }
  }

  drawCore(ctx, T) {
    const g = this.game, c = g.core;
    if (c.dead) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(c.x, c.y, 46, 0, 7); ctx.fill();
      return;
    }
    const frac = c.hp / c.maxHp;
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Shapes.poly(ctx, 8, 44, Math.PI / 8); ctx.save(); ctx.translate(5, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = c.hitFlash > 0.6 ? '#ffffff' : '#2a1518'; Shapes.poly(ctx, 8, 42, Math.PI / 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,77,77,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3a1a1f'; Shapes.poly(ctx, 8, 30, Math.PI / 8); ctx.fill();
    ctx.rotate(T * 0.4);
    ctx.strokeStyle = 'rgba(255,120,90,0.5)'; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.rotate(-T * 0.4);
    ctx.rotate(c.angle);
    const rk = (c.recoil || 0) * 5;
    ctx.fillStyle = '#5a2a20'; ctx.fillRect(6 - rk, -7, 30, 5); ctx.fillRect(6 - rk, 2, 30, 5);
    ctx.fillStyle = '#7a3a2a'; ctx.fillRect(32 - rk, -8, 5, 7); ctx.fillRect(32 - rk, 1, 5, 7);
    ctx.fillStyle = '#ff6b4a'; Shapes.roundRect(ctx, -12, -12, 24, 24, 4); ctx.fill();
    ctx.restore();
    const pulse = 0.7 + Math.sin(T * 3) * 0.3;
    const grd = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, 18);
    grd.addColorStop(0, `rgba(255,230,200,${pulse})`); grd.addColorStop(1, 'rgba(255,40,40,0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(c.x, c.y, 18, 0, 7); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath(); ctx.arc(c.x, c.y, 54, 0, 7); ctx.stroke();
    ctx.strokeStyle = frac > 0.5 ? '#ff5d5d' : frac > 0.25 ? '#ff9a3c' : '#ffe066';
    ctx.beginPath(); ctx.arc(c.x, c.y, 54, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
    ctx.fillStyle = 'rgba(255,170,170,0.9)'; ctx.font = 'bold 12px Rajdhani, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CORE ' + Math.ceil(c.hp), c.x, c.y + 72);
  }

  bar(ctx, x, y, w, frac, color, frac2, color2) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
    ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * U.clamp(frac, 0, 1), 3);
    if (frac2) { ctx.fillStyle = color2; ctx.fillRect(x - w / 2, y - 3, w * U.clamp(frac2, 0, 1), 2); }
  }

  drawDecoy(ctx, d, T) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.globalAlpha = 0.5 + Math.sin(T * 20) * 0.15;
    ctx.scale(0.9, 0.9);
    Shapes.unit(ctx, 'bulwark', 0, T, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(197,155,255,0.6)'; ctx.setLineDash([2, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(d.x, d.y, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    this.bar(ctx, d.x, d.y - 34, 34, d.hp / d.maxHp, '#c59bff', d.t / d.max, '#ffffff');
  }

  drawEffects(ctx) {
    for (const e of this.game.effects) {
      const k = e.t / e.life, a = 1 - k;
      if (e.kind === 'tracer') {
        ctx.strokeStyle = U.rgba(e.color, a); ctx.lineWidth = e.w;
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke();
      } else if (e.kind === 'beam') {
        ctx.strokeStyle = U.rgba(e.color, a * 0.4); ctx.lineWidth = e.w * 3 * a + 1;
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        ctx.strokeStyle = `rgba(255,240,245,${a})`; ctx.lineWidth = e.w * 0.6;
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke();
      } else if (e.kind === 'lightning') {
        ctx.strokeStyle = U.rgba(e.color, a); ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(e.pts[0][0], e.pts[0][1]);
        for (let i = 1; i < e.pts.length; i++) ctx.lineTo(e.pts[i][0], e.pts[i][1]);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${a * 0.8})`; ctx.lineWidth = 1; ctx.stroke();
      } else if (e.kind === 'ring') {
        ctx.strokeStyle = U.rgba(e.color, a); ctx.lineWidth = e.w * a + 0.5;
        ctx.beginPath(); ctx.arc(e.x, e.y, Math.max(0.1, U.lerp(e.r0, e.r1, Math.sqrt(k))), 0, 7); ctx.stroke();
      } else if (e.kind === 'flash') {
        const grd = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r);
        grd.addColorStop(0, U.rgba(e.color, a)); grd.addColorStop(1, U.rgba(e.color, 0));
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
      }
    }
  }

  drawParticles(ctx) {
    for (const p of this.game.particles) {
      const a = p.life / p.max;
      if (p.kind === 'smoke' || p.kind === 'dust') {
        ctx.globalAlpha = a * (p.kind === 'dust' ? 0.6 : 0.8);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - a * 0.6), 0, 7); ctx.fill();
      } else if (p.kind === 'plus') {
        ctx.globalAlpha = a; ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 1, p.y - 4, 2, 8); ctx.fillRect(p.x - 4, p.y - 1, 8, 2);
      } else {
        ctx.globalAlpha = a; ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  drawSmokes(ctx, T) {
    for (const s of this.game.smokes) {
      const fade = Math.min(1, s.t / 1.2, (s.max - s.t) / 0.5 + 0.2);
      for (const p of s.puffs) {
        const x = s.x + p.dx + Math.sin(T * 0.7 + p.ph) * 8, y = s.y + p.dy + Math.cos(T * 0.6 + p.ph) * 8;
        const grd = ctx.createRadialGradient(x, y, 0, x, y, p.r);
        grd.addColorStop(0, `rgba(190,200,205,${0.32 * fade})`); grd.addColorStop(1, 'rgba(190,200,205,0)');
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
      }
    }
  }

  drawStrikes(ctx, T) {
    for (const s of this.game.strikes) {
      const k = 1 - s.t / s.max;
      ctx.strokeStyle = `rgba(255,207,90,${0.5 + Math.sin(T * 20) * 0.3})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1 - k), 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x - s.r - 8, s.y); ctx.lineTo(s.x + s.r + 8, s.y); ctx.moveTo(s.x, s.y - s.r - 8); ctx.lineTo(s.x, s.y + s.r + 8); ctx.stroke();
    }
  }

  drawFloaters(ctx) {
    ctx.textAlign = 'center';
    for (const f of this.game.floaters) {
      const k = f.t / f.life;
      ctx.globalAlpha = 1 - k * k;
      ctx.font = `bold ${f.size}px Rajdhani, sans-serif`;
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(f.text, f.x + 1, f.y - k * 30 + 1);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - k * 30);
    }
    ctx.globalAlpha = 1;
  }

  drawDrawing(ctx) {
    const p = this.drawPath;
    if (!p || p.length < 2) return;
    ctx.strokeStyle = 'rgba(94,231,255,0.95)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y);
    for (const q of p) ctx.lineTo(q.x, q.y);
    ctx.stroke();
    const l = p[p.length - 1];
    ctx.fillStyle = '#5ee7ff'; ctx.beginPath(); ctx.arc(l.x, l.y, 4, 0, 7); ctx.fill();
  }

  // ---------------- orders: one route per group + arrival formation ----------------
  drawRoutes(ctx, T) {
    const g = this.game;
    if (g.phase === 'plan') {
      const specs = new Map();
      for (const u of g.alive()) u.plan.forEach((s, i) => {
        if (!specs.has(s)) specs.set(s, { members: [], prev: i ? u.plan[i - 1] : null });
        specs.get(s).members.push(u);
      });
      for (const [spec, info] of specs) {
        const sel = info.members.some(u => g.selection.has(u.id));
        const from = info.prev ? info.prev.pts[info.prev.pts.length - 1] : g.centroidOf(info.members);
        this.drawOrder(ctx, spec, from, info.members, sel, T, null);
      }
      // what happens after the route
      for (const u of g.alive()) {
        if (!g.selection.has(u.id)) continue;
        const last = u.plan.length ? u.plan[u.plan.length - 1].pts.slice(-1)[0] : u;
        if (u.endMode === 'hold') { ctx.strokeStyle = U.rgba(SQUAD_COLORS[u.squad], 0.7); ctx.lineWidth = 1; ctx.strokeRect(u.x - 4, u.y - 4, 8, 8); }
        if (u.endMode === 'assault' && !g.core.dead && u.plan.length && !u.plan[u.plan.length - 1].core) {
          ctx.strokeStyle = 'rgba(255,154,90,0.25)'; ctx.setLineDash([2, 7]); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(g.core.x, g.core.y); ctx.stroke(); ctx.setLineDash([]);
        }
      }
    } else if (g.phase === 'assault') {
      const groups = new Set();
      for (const u of g.alive()) {
        if (!g.selection.has(u.id)) continue;
        if (u.retreat) {
          ctx.strokeStyle = 'rgba(255,93,93,0.35)'; ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(u.home.x, u.home.y); ctx.stroke(); ctx.setLineDash([]);
        } else for (const q of u.queue) groups.add(q);
      }
      let prevEnd = null;
      for (const grp of groups) {
        const mem = grp.members.filter(m => !m.dead);
        if (!mem.length) continue;
        const from = grp.started ? { x: grp.ax, y: grp.ay } : (prevEnd || g.centroidOf(mem));
        this.drawOrder(ctx, grp.spec, from, mem, true, T, grp);
        prevEnd = grp.pts[grp.pts.length - 1];
      }
    }
  }

  drawOrder(ctx, spec, from, members, sel, T, grp) {
    const kind = spec.kind;
    const col = kind === 'amove' ? '#ff9a5a' : kind === 'attack' ? '#ff5d5d' : SQUAD_COLORS[members[0].squad];
    let pts = [from].concat(spec.pts);
    if (grp && grp.started && kind !== 'attack') pts = [from].concat(grp.path.slice(grp.pi + 1));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = U.rgba(col, sel ? 0.85 : 0.3); ctx.lineWidth = sel ? 1.8 : 1.2;
    ctx.setLineDash(kind === 'amove' ? [10, 5] : [6, 6]); ctx.lineDashOffset = -T * 25;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke(); ctx.setLineDash([]);
    if (!grp) for (let i = 1; i < pts.length - 1; i++) { ctx.fillStyle = U.rgba(col, sel ? 0.9 : 0.35); Shapes.circle(ctx, pts[i].x, pts[i].y, 2.5); ctx.fill(); }
    if (grp && grp.started) { // the formation anchor
      ctx.fillStyle = U.rgba(col, 0.9);
      ctx.save(); ctx.translate(grp.ax, grp.ay); ctx.rotate(grp.heading);
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-3, -4); ctx.lineTo(-1, 0); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const end = pts[pts.length - 1];
    if (kind === 'attack' && spec.target) {
      const s = spec.target;
      ctx.strokeStyle = U.rgba('#ff5d5d', sel ? 0.95 : 0.4); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, (s.half || 8) + 5, 0, 7);
      ctx.moveTo(s.x - s.half - 12, s.y); ctx.lineTo(s.x - s.half - 2, s.y); ctx.moveTo(s.x + s.half + 2, s.y); ctx.lineTo(s.x + s.half + 12, s.y);
      ctx.stroke();
      return;
    }
    if (spec.core) return;
    const prev = pts.length > 1 ? pts[pts.length - 2] : from;
    const heading = Math.atan2(end.y - prev.y, end.x - prev.x);
    this.formationPreview(ctx, members, spec.form, end.x, end.y, heading, col, sel ? 0.55 : 0.2);
  }

  formationPreview(ctx, members, form, x, y, heading, col, alpha) {
    if (!members.length) return;
    let pos;
    if (form === 'free') {
      const c = this.game.centroidOf(members);
      const spread = Math.max(...members.map(u => U.dist(u.x, u.y, c.x, c.y)));
      if (spread > 200) {
        const offs = formationOffsets(members, 'clump');
        pos = members.map(u => { const o = offs.get(u.id); return [x + o.f, y + o.s]; });
      } else pos = members.map(u => [x + u.x - c.x, y + u.y - c.y]);
    } else {
      const offs = formationOffsets(members, form);
      const cs = Math.cos(heading), sn = Math.sin(heading);
      pos = members.map(u => { const o = offs.get(u.id); return [x + cs * o.f - sn * o.s, y + sn * o.f + cs * o.s]; });
    }
    ctx.lineWidth = 1;
    members.forEach((u, i) => {
      ctx.strokeStyle = U.rgba(col, alpha);
      ctx.fillStyle = U.rgba(UNIT_TYPES[u.type].color, alpha * 0.35);
      Shapes.circle(ctx, pos[i][0], pos[i][1], u.def.size); ctx.fill(); ctx.stroke();
    });
    // facing arrow
    if (form !== 'free') {
      ctx.strokeStyle = U.rgba(col, alpha); ctx.lineWidth = 1.5;
      const fx = x + Math.cos(heading) * 30, fy = y + Math.sin(heading) * 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(fx, fy);
      ctx.lineTo(fx - Math.cos(heading - 0.5) * 6, fy - Math.sin(heading - 0.5) * 6);
      ctx.moveTo(fx, fy); ctx.lineTo(fx - Math.cos(heading + 0.5) * 6, fy - Math.sin(heading + 0.5) * 6);
      ctx.stroke();
    }
  }

  drawTowerAuras(ctx, T) {
    const g = this.game;
    for (const t of g.towers) {
      if (t.building) continue;
      if (t.type === 'frost') {
        const r = t.def.range * (t.jammed ? 0.85 : 1);
        ctx.fillStyle = 'rgba(127,216,255,0.045)';
        Shapes.circle(ctx, t.x, t.y, r); ctx.fill();
        ctx.strokeStyle = 'rgba(127,216,255,0.15)'; ctx.lineWidth = 1;
        Shapes.circle(ctx, t.x, t.y, r * (0.6 + 0.4 * ((T * 0.5 + t.seed) % 1))); ctx.stroke();
        if (g.phase === 'assault') for (const u of t.frostTargets || []) {
          if (u.dead) continue;
          ctx.strokeStyle = 'rgba(127,216,255,0.3)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(u.x, u.y); ctx.stroke();
        }
      } else if (t.type === 'pylon') {
        // radar sweep (this is what exposes cloaked Ghosts)
        const r = t.def.detect, a = t.angle;
        ctx.fillStyle = 'rgba(125,255,154,0.06)';
        ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.arc(t.x, t.y, r, a - 0.35, a + 0.35); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(125,255,154,0.10)'; ctx.lineWidth = 1;
        Shapes.circle(ctx, t.x, t.y, r); ctx.stroke();
        for (const o of g.towers) {
          if (o === t || o.healGlow <= 0 || U.dist(o.x, o.y, t.x, t.y) > t.def.range) continue;
          ctx.strokeStyle = `rgba(125,255,154,${0.5 * o.healGlow})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(o.x, o.y); ctx.stroke();
        }
      }
      if (t.chargeT > 0 && t.chargeTarget) {
        const k = 1 - t.chargeT / t.def.charge;
        ctx.strokeStyle = `rgba(255,77,109,${0.25 + k * 0.6})`; ctx.lineWidth = 0.8 + k * 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.chargeTarget.x, t.chargeTarget.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  drawTower(ctx, t, T) {
    const g = this.game;
    ctx.save();
    ctx.translate(t.x, t.y);
    const sc = 1 + t.spawnAnim * 0.5;
    ctx.scale(sc, sc);
    ctx.globalAlpha = t.building ? 0.55 + Math.sin(T * 10) * 0.15 : 1 - t.spawnAnim * 0.6;
    Shapes.tower(ctx, t, T);
    ctx.globalAlpha = 1;
    const R = TOWER_SIZE * CELL / 2;
    if (t.building) {
      const k = 1 - t.buildT / t.buildMax;
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, R + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,200,120,0.5)'; ctx.lineWidth = 1;
      for (let i = -R; i <= R; i += 6) { ctx.beginPath(); ctx.moveTo(i, -R); ctx.lineTo(i + 6, R); ctx.stroke(); }
    }
    if (t.jammed) {
      ctx.strokeStyle = 'rgba(197,155,255,0.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2 + T * 3; const r = R + 2 + (i % 2 ? 2.5 : -1.5); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.stroke();
    }
    if (t.healGlow > 0) { ctx.strokeStyle = `rgba(125,255,154,${t.healGlow})`; ctx.lineWidth = 1.5; Shapes.circle(ctx, 0, 0, R + 1); ctx.stroke(); }
    ctx.restore();
    if (t.hp < t.maxHp) this.bar(ctx, t.x, t.y - R - 6, 26, t.hp / t.maxHp, '#ff5d5d');
    if (g.phase === 'assault' && g.units.some(u => !u.dead && g.selection.has(u.id) && u.queue[0] && u.queue[0].kind === 'attack' && u.queue[0].target === t)) {
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(T * 2);
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.arc(0, 0, R + 5, -0.4, 0.4); ctx.stroke(); }
      ctx.restore();
    }
  }

  drawUnits(ctx, T) {
    const g = this.game;
    for (const u of g.units) {
      if (u.dead || !u.def.aura || g.phase !== 'assault') continue;
      ctx.strokeStyle = U.rgba(u.def.color, 0.12); ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]); ctx.lineDashOffset = -T * 15;
      Shapes.circle(ctx, u.x, u.y, u.def.aura); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const u of g.units) {
      if (u.dead) continue;
      const def = u.def;
      const sel = g.selection.has(u.id);
      const col = SQUAD_COLORS[u.squad];
      if (sel) {
        ctx.strokeStyle = '#7dff9a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(u.x, u.y + 1, def.size + 3.5, (def.size + 3.5) * 0.8, 0, 0, 7); ctx.stroke();
        if (def.range && (this.hoverUnit === u || g.selection.size <= 3)) {
          ctx.strokeStyle = 'rgba(125,255,154,0.15)'; ctx.setLineDash([3, 5]);
          Shapes.circle(ctx, u.x, u.y, def.range); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      const cloaked = def.cloak && g.phase === 'assault';
      ctx.save();
      ctx.translate(u.x, u.y);
      if (!cloaked) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(1.5, 3, def.size + 2, def.size * 0.8, u.ang, 0, 7); ctx.fill(); }
      ctx.rotate(u.ang);
      ctx.scale(def.art, def.art);
      if (cloaked) ctx.globalAlpha = u.detected ? 0.85 : 0.3 + Math.sin(T * 7 + u.id) * 0.08;
      Shapes.unit(ctx, u.type, u.turret - u.ang, T, u.hitFlash > 0.7 ? 1 : 0, u.recoil);
      ctx.restore();
      ctx.globalAlpha = 1;
      if (cloaked && u.detected) { ctx.strokeStyle = 'rgba(255,93,93,0.8)'; ctx.lineWidth = 1; Shapes.circle(ctx, u.x, u.y, def.size + 4); ctx.stroke(); }
      if (def.taunt && g.phase === 'assault') { ctx.strokeStyle = 'rgba(91,157,255,0.35)'; ctx.lineWidth = 1; Shapes.circle(ctx, u.x, u.y, def.size + 3 + Math.sin(T * 3) * 1.2); ctx.stroke(); }
      ctx.fillStyle = col;
      Shapes.circle(ctx, u.x - def.size - 2, u.y - def.size - 2, 1.8); ctx.fill();
      if (u.shield > 1) {
        const a = U.clamp(u.shield / Math.max(1, u.shieldMax), 0, 1);
        ctx.strokeStyle = `rgba(124,240,255,${0.25 + a * 0.5})`; ctx.lineWidth = 1.2;
        ctx.fillStyle = `rgba(124,240,255,${0.05 + a * 0.07})`;
        Shapes.circle(ctx, u.x, u.y, def.size + 5); ctx.fill(); ctx.stroke();
      }
      if (u.slow < 1) { ctx.strokeStyle = 'rgba(127,216,255,0.7)'; ctx.lineWidth = 1.5; Shapes.circle(ctx, u.x, u.y, def.size + 2); ctx.stroke(); }
      if (u.healGlow > 0) {
        ctx.fillStyle = `rgba(109,255,176,${u.healGlow * 0.8})`;
        ctx.fillRect(u.x - 1, u.y - def.size - 10, 2, 6); ctx.fillRect(u.x - 3, u.y - def.size - 8, 6, 2);
      }
      if (u.hp < u.maxHp || sel) this.bar(ctx, u.x, u.y - def.size - 6, def.size * 2 + 6, u.hp / u.maxHp, u.hp / u.maxHp > 0.4 ? '#6dffb0' : '#ffb347', u.shieldMax ? u.shield / u.shieldMax : 0, '#7cf0ff');
      if (u.blockTarget && g.phase === 'assault') { ctx.fillStyle = 'rgba(255,200,100,0.9)'; Shapes.circle(ctx, u.x + def.size, u.y + def.size, 1.6); ctx.fill(); }
      if (u.holdPos && sel) { ctx.strokeStyle = 'rgba(255,224,102,0.8)'; ctx.lineWidth = 1; ctx.strokeRect(u.x - def.size - 3, u.y - def.size - 3, def.size * 2 + 6, def.size * 2 + 6); }
    }
  }

  drawProjectiles(ctx) {
    for (const p of this.game.projectiles) {
      if (p.kind === 'shell') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang || 0);
        ctx.fillStyle = '#ffd2a0'; ctx.fillRect(-3, -1.5, 6, 3);
        ctx.fillStyle = 'rgba(255,140,90,0.4)'; ctx.fillRect(-10, -1, 7, 2);
        ctx.restore();
      } else if (p.kind === 'rocket') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
        ctx.fillStyle = '#e8e2c8'; ctx.fillRect(-3, -1, 6, 2);
        ctx.fillStyle = `rgba(255,${150 + Math.random() * 80 | 0},60,0.9)`; ctx.beginPath(); ctx.moveTo(-3, -1.2); ctx.lineTo(-7 - Math.random() * 3, 0); ctx.lineTo(-3, 1.2); ctx.fill();
        ctx.restore();
      } else {
        const k = p.t / p.flight;
        const x = U.lerp(p.sx, p.tx, k), y = U.lerp(p.sy, p.ty, k);
        const h = Math.sin(k * Math.PI) * 60;
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; Shapes.circle(ctx, x, y, 2.5); ctx.fill();
        ctx.fillStyle = p.kind === 'mortar' ? '#ffb07a' : '#cfe0ff';
        Shapes.circle(ctx, x, y - h, 3 + h / 30); ctx.fill();
        if (p.kind === 'mortar') {
          ctx.strokeStyle = `rgba(255,120,80,${0.25 + k * 0.5})`; ctx.lineWidth = 1.2;
          Shapes.circle(ctx, p.tx, p.ty, p.splash * (1.1 - k * 0.3)); ctx.stroke();
        }
      }
    }
  }

  drawCursor(ctx, T) {
    const g = this.game;
    if (!this.mouse.inside) return;
    const w = this.toWorld(this.mouse.x, this.mouse.y);
    if (this.armed && g.phase === 'assault') {
      const ab = ABILITIES[this.armed];
      const r = ab.radius || 30;
      ctx.strokeStyle = U.rgba(ab.color, 0.9); ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]); ctx.lineDashOffset = -T * 20;
      Shapes.circle(ctx, w.x, w.y, r); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = U.rgba(ab.color, 0.08); ctx.fill();
      if (this.armed === 'strike') for (const s of g.grid.structsInRadius(w.x, w.y, r)) { ctx.strokeStyle = 'rgba(255,207,90,0.9)'; ctx.strokeRect(s.cx * CELL, s.cy * CELL, s.w * CELL, s.h * CELL); }
      return;
    }
    const s = this.hover;
    if (s && s.kind === 'tower') {
      const range = s.def.range * (s.jammed ? 0.85 : 1);
      ctx.strokeStyle = U.rgba(s.def.color, 0.7); ctx.lineWidth = 1.5;
      ctx.fillStyle = U.rgba(s.def.color, 0.06);
      Shapes.circle(ctx, s.x, s.y, range); ctx.fill(); ctx.stroke();
      if (s.def.minRange) { ctx.setLineDash([4, 4]); Shapes.circle(ctx, s.x, s.y, s.def.minRange); ctx.stroke(); ctx.setLineDash([]); }
    } else if (s && s.kind === 'core') {
      ctx.strokeStyle = 'rgba(255,107,74,0.6)'; ctx.lineWidth = 1.5;
      Shapes.circle(ctx, s.x, s.y, CORE_DEF.range); ctx.stroke();
    } else if (s) {
      ctx.strokeStyle = 'rgba(255,220,150,0.9)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(s.cx * CELL, s.cy * CELL, CELL, CELL);
    }
    // ghost formation where a click would send the selection
    const sel = g.selectedUnits();
    if (sel.length && !this.hoverUnit && !s && !this.box && !this.drawPath && (g.phase === 'plan' || g.phase === 'assault')) {
      const c = g.centroidOf(sel);
      const heading = Math.atan2(w.y - c.y, w.x - c.x);
      this.formationPreview(ctx, sel, g.formation, w.x, w.y, heading, this.amove ? '#ff9a5a' : '#7dff9a', 0.35);
      if (this.amove) {
        ctx.strokeStyle = 'rgba(255,154,90,0.95)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(w.x - 9, w.y); ctx.lineTo(w.x + 9, w.y); ctx.moveTo(w.x, w.y - 9); ctx.lineTo(w.x, w.y + 9); ctx.stroke();
        Shapes.circle(ctx, w.x, w.y, 6); ctx.stroke();
      }
    }
  }

  // ---------------- minimap ----------------
  drawMinimap(m, W, H) {
    const g = this.game;
    if (!g || !this.terrain) return;
    const sx = W / WORLD_W, sy = H / WORLD_H;
    m.drawImage(this.terrain, 0, 0, W, H);
    m.fillStyle = 'rgba(0,0,0,0.25)'; m.fillRect(0, 0, W, H);
    m.fillStyle = '#a49a90';
    const fw = Math.max(1, CELL * sx), fh = Math.max(1, CELL * sy);
    for (const f of g.forts) m.fillRect(f.cx * CELL * sx, f.cy * CELL * sy, fw, fh);
    for (const t of g.towers) { m.fillStyle = TOWER_TYPES[t.type].color; m.fillRect(t.x * sx - 2, t.y * sy - 2, 4, 4); }
    if (!g.core.dead) { m.fillStyle = '#ff3b3b'; m.fillRect(g.core.x * sx - 4, g.core.y * sy - 4, 8, 8); }
    m.fillStyle = '#ff5d5d';
    for (const mn of g.mines) if (mn.revealed) m.fillRect(mn.x * sx - 1, mn.y * sy - 1, 2, 2);
    for (const u of g.units) {
      if (u.dead) continue;
      m.fillStyle = g.selection.has(u.id) ? '#ffffff' : SQUAD_COLORS[u.squad];
      m.fillRect(u.x * sx - 1.5, u.y * sy - 1.5, 3, 3);
    }
    const a = this.toWorld(0, 0), b = this.toWorld(this.cw, this.ch);
    m.strokeStyle = 'rgba(255,255,255,0.85)'; m.lineWidth = 1;
    m.strokeRect(Math.max(0, a.x) * sx + 0.5, Math.max(0, a.y) * sy + 0.5, (Math.min(WORLD_W, b.x) - Math.max(0, a.x)) * sx - 1, (Math.min(WORLD_H, b.y) - Math.max(0, a.y)) * sy - 1);
  }

  centerOn(x, y) {
    this.cam.x = x - this.cw / this.scale / 2;
    this.cam.y = y - this.ch / this.scale / 2;
    this.clampCam();
  }

  // ---------------- picking ----------------
  pickUnit(wx, wy) {
    let best = null, bd = Infinity;
    for (const u of this.game.units) {
      if (u.dead) continue;
      const d = U.dist(u.x, u.y, wx, wy);
      if (d < u.def.size + 5 && d < bd) { bd = d; best = u; }
    }
    return best;
  }

  pickStruct(wx, wy) {
    const g = this.game;
    const s = g.grid.structAt(wx, wy);
    if (s) return s;
    for (const t of g.towers) if (U.dist(t.x, t.y, wx, wy) < TOWER_SIZE * CELL / 2 + 3) return t;
    for (const m of g.mines) if (m.revealed && U.dist(m.x, m.y, wx, wy) < 10) return m;
    return null;
  }
}
