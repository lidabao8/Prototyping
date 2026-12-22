'use strict';

// Draws one map: terrain, lines, buildings, vehicles, overlays and the tool in
// hand. Camera x, y is the tile at the middle of the screen, z is px per tile.

const LINE_EDGE = [null, '#667aa6', '#8fc7ff', '#e0b8ff'];
const ST_COLOR = { run: INK.good, noinput: INK.warn, blocked: INK.blue, nopower: INK.bad, wait: '#8a97b0', off: '#5b6780', idle: '#8a97b0', norecipe: INK.warn, worn: INK.warn };
const MIN_Z = 2.2, MAX_Z = 64, DETAIL = 16, CH = 32;

class MapView {
  constructor(canvas, app) {
    this.app = app;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1; this.cw = 800; this.ch = 600;
    this.cam = { x: 0, y: 0, z: 20 };
    this.cams = {};
    this.sim = null; this.map = null;
    this.mouse = { x: 0, y: 0, inside: false };
    this.overlay = null;          // power, heat, range, traffic
    this.fx = []; this.alphaT = 0;
    this.t = 0; this.ts = 0; this.dtSim = 0;
    this.base = new Map(); this.detail = new Map();
    this.hover = null; this.sel = new Set(); this.selSeg = null; this.selLink = null;
    this.tool = null;             // see main.js
    this.box = null; this.preview = null;
  }

  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cw = r.width || 800; this.ch = r.height || 600;
    this.canvas.width = Math.round(this.cw * this.dpr); this.canvas.height = Math.round(this.ch * this.dpr);
    this.canvas.style.width = this.cw + 'px'; this.canvas.style.height = this.ch + 'px';
  }

  setMap(map) {
    if (this.map) this.cams[this.map.id] = Object.assign({}, this.cam);
    this.map = map;
    const c = this.cams[map.id];
    this.cam = c ? Object.assign({}, c) : { x: map.landing.x + 0.5, y: map.landing.y + 0.5, z: 20 };
    this.sel.clear(); this.selSeg = null; this.selLink = null; this.fx.length = 0;
  }

  toWorld(sx, sy) { return { x: (sx - this.cw / 2) / this.cam.z + this.cam.x, y: (sy - this.ch / 2) / this.cam.z + this.cam.y }; }
  toScreen(x, y) { return { x: (x - this.cam.x) * this.cam.z + this.cw / 2, y: (y - this.cam.y) * this.cam.z + this.ch / 2 }; }
  clampCam() {
    const m = this.map;
    this.cam.z = U.clamp(this.cam.z, MIN_Z * 0.5, MAX_Z);
    this.cam.x = U.clamp(this.cam.x, 0, m.w); this.cam.y = U.clamp(this.cam.y, 0, m.h);
  }
  zoomAt(sx, sy, f) {
    const b = this.toWorld(sx, sy);
    this.cam.z = U.clamp(this.cam.z * f, MIN_Z * 0.5, MAX_Z);
    this.cam.x = b.x - (sx - this.cw / 2) / this.cam.z;
    this.cam.y = b.y - (sy - this.ch / 2) / this.cam.z;
    this.clampCam();
  }
  pan(dx, dy) { this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; this.clampCam(); }

  // ---------------- terrain pictures ----------------
  // whole map at 2 px per tile with sunlight from the north-west
  baseImage(map) {
    let c = this.base.get(map.id);
    if (c) return c;
    const K = 2, W = map.w * K, H = map.h * K, th = map.def.theme;
    c = Art.canvas(W, H);
    const g = c.getContext('2d'), im = g.createImageData(W, H), px = im.data;
    const h1 = U.noiseField(W, H, 90, map.seed + 41, 5), h2 = U.noiseField(W, H, 7, map.seed + 77, 2);
    const hg = new Float32Array(W * H);
    for (let i = 0; i < hg.length; i++) hg[i] = h1[i] * 26 + h2[i] * 1.6;
    if (map.def.bands) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) hg[y * W + x] = h1[y * W + x] * 8;
    for (const k of map.craters) {
      const r = k.r * K, cx = k.x * K, cy = k.y * K, R = r * 1.5;
      for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(H, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x < Math.min(W, cx + R); x++) {
        const d = U.dist(x, y, cx, cy) / r;
        if (d > 1.5) continue;
        const bowl = d < 1 ? -(1 - d * d) * 0.55 : 0, rim = Math.exp(-Math.pow((d - 1) / 0.16, 2)) * 0.36;
        hg[y * W + x] += (bowl + rim) * Math.min(9, r * 0.28);
      }
    }
    const hex = (s) => { const n = parseInt(s.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const lo = hex(th.lo), mid = hex(th.base), hi = hex(th.hi), rock = hex(th.rock), sea = hex(th.sea || '#0e2438');
    const bandCols = (map.def.bands || []).map(hex);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      // wobble the lookup a little so patches do not end in square steps
      const jx = U.clamp(Math.floor((x + (h2[i] - 0.5) * 5) / K), 0, map.w - 1), jy = U.clamp(Math.floor((y + (h2[W * H - 1 - i] - 0.5) * 5) / K), 0, map.h - 1);
      const tile = jy * map.w + jx, T = map.terrain[tile];
      const l = hg[y * W + Math.max(0, x - 1)], r = hg[y * W + Math.min(W - 1, x + 1)], u = hg[Math.max(0, y - 1) * W + x], d = hg[Math.min(H - 1, y + 1) * W + x];
      let s = U.clamp((r - l + d - u) * 0.34 + (h1[i] - 0.5) * 0.9, -1, 1), a = mid, b = s > 0 ? hi : lo, t = Math.abs(s);
      if (bandCols.length) {
        const q = (y / H * 9 + (h1[i] - 0.5) * 1.6 + (h2[i] - 0.5) * 0.1 + 9) % bandCols.length, n = Math.floor(q);
        a = bandCols[n]; b = bandCols[(n + 1) % bandCols.length]; t = U.smooth((q - n) * 1.6 - 0.3);
      } else if (T === T_LIQUID) { a = sea; b = hi; t = 0.05 + 0.08 * h2[i]; } else if (T === T_ROUGH) { a = rock; b = s + (h2[i] - 0.5) * 1.4 > 0 ? hi : lo; t = Math.min(1, 0.25 + Math.abs(s + (h2[i] - 0.5) * 1.6) * 0.8); }
      const o = i * 4;
      let R = a[0] + (b[0] - a[0]) * t, G = a[1] + (b[1] - a[1]) * t, B = a[2] + (b[2] - a[2]) * t;
      const dep = map.dep[tile];
      if (dep) { const c2 = this.depColor(dep), f = 0.16 + 0.2 * h2[i]; R += (c2[0] - R) * f; G += (c2[1] - G) * f; B += (c2[2] - B) * f; }
      px[o] = R; px[o + 1] = G; px[o + 2] = B; px[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    this.base.set(map.id, c);
    return c;
  }

  grit() {
    if (this.gritImg) return this.gritImg;
    const c = this.gritImg = Art.canvas(256, 256), g = c.getContext('2d'), r = U.rng(99);
    for (let i = 0; i < 1500; i++) {
      const x = r() * 254, y = r() * 254, s = 0.6 + r() * r() * 3;
      g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.03 + r() * 0.06})` : `rgba(0,0,0,${0.06 + r() * 0.12})`;
      g.fillRect(x, y, s, s * (0.6 + r() * 0.5));
    }
    for (let i = 0; i < 26; i++) {
      const x = 8 + r() * 240, y = 8 + r() * 240, q = 1.5 + r() * 5;
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = q * 0.3; g.beginPath(); g.arc(x, y, q, 2.6, 5.6); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(x, y, q, -0.4, 2.4); g.stroke();
    }
    return c;
  }

  depColor(dep) {
    this.dc = this.dc || {};
    if (!this.dc[dep]) { const n = parseInt(ITEMS[ITEM_KEYS[dep - 1]].color.slice(1), 16); this.dc[dep] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    return this.dc[dep];
  }

  // crystals and boulders, one picture per 32 x 32 tiles
  detailChunk(map, cx, cy) {
    const id = map.id + ':' + cx + ',' + cy;
    let c = this.detail.get(id);
    if (c !== undefined) return c;
    let any = false;
    const x0 = cx * CH, y0 = cy * CH;
    for (let y = y0; y < y0 + CH && !any; y++) for (let x = x0; x < x0 + CH; x++) if (map.inb(x, y) && (map.dep[map.ix(x, y)] || map.terrain[map.ix(x, y)] === T_ROUGH)) { any = true; break; }
    if (!any) { this.detail.set(id, null); return null; }
    c = Art.canvas(CH * DETAIL, CH * DETAIL);
    const g = c.getContext('2d'), D = DETAIL;
    for (let y = y0; y < y0 + CH; y++) for (let x = x0; x < x0 + CH; x++) {
      if (!map.inb(x, y)) continue;
      const i = map.ix(x, y), dep = map.dep[i];
      const h = (n) => U.hash2(x * 7 + n, y * 13 + n * 3, map.seed);
      const px = (x - x0) * D, py = (y - y0) * D;
      if (dep) {
        const it = ITEMS[ITEM_KEYS[dep - 1]], n = 1 + Math.round(map.rich[i] / 9 * h(1));
        for (let k = 0; k < Math.min(4, n); k++) {
          const r = 1.6 + h(k * 5 + 4) * 2.6, a = U.clamp(px + h(k * 5 + 2) * D, 5, CH * D - 6), b = U.clamp(py + h(k * 5 + 3) * D, 5, CH * D - 6);
          g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(a + 1, b + 1.4, r, r * 0.8, 0, 0, 7); g.fill();
          g.fillStyle = U.mix(it.color, '#10131c', 0.18 + 0.4 * h(k + 9));
          g.beginPath();
          const q = h(k + 20) * 6;
          for (let v = 0; v < 5; v++) g.lineTo(a + Math.cos(q + v * 1.256) * r, b + Math.sin(q + v * 1.256) * r * 0.85);
          g.closePath(); g.fill();
          g.fillStyle = U.mix(it.color, '#ffffff', 0.4); g.fillRect(a - r * 0.4, b - r * 0.5, 1.1, 1.1);
        }
      } else if (map.terrain[i] === T_ROUGH && h(1) < 0.5) {
        const r = 2.5 + h(4) * 5, a = U.clamp(px + h(2) * D, 9, CH * D - 11), b = U.clamp(py + h(3) * D, 9, CH * D - 11);
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(a + 1.5, b + 2, r, r * 0.8, 0, 0, 7); g.fill();
        g.fillStyle = U.mix(map.def.theme.rock, map.def.theme.lo, h(5) * 0.6);
        g.beginPath(); const q = h(6) * 6; for (let v = 0; v < 6; v++) g.lineTo(a + Math.cos(q + v * 1.047) * r * (0.8 + 0.3 * h(v + 30)), b + Math.sin(q + v * 1.047) * r * 0.8); g.closePath(); g.fill();
      }
    }
    if (this.detail.size > 400) this.detail.clear();
    this.detail.set(id, c);
    return c;
  }

  // ---------------- frame ----------------
  draw(dt, alpha) {
    const g = this.ctx, m = this.map, sim = this.sim;
    this.t += dt; this.alpha = alpha;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.globalAlpha = 1;
    g.fillStyle = m.def.space ? '#05070c' : '#070a11'; g.fillRect(0, 0, this.cw, this.ch);
    const z = this.cam.z, a = this.toWorld(0, 0), b = this.toWorld(this.cw, this.ch);
    this.vis = { x0: a.x - 1, y0: a.y - 1, x1: b.x + 1, y1: b.y + 1 };
    if (m.def.space) this.drawSpace(g); else this.drawGround(g);
    // tile coordinates from here on
    g.save();
    g.translate(this.cw / 2 - this.cam.x * z, this.ch / 2 - this.cam.y * z); g.scale(z, z);
    if (this.tool && this.tool.kind !== 'land' && z > 9) this.drawGrid(g);
    if (this.overlay === 'heat') this.drawHeat(g);
    if (this.overlay === 'power' || (this.tool && this.tool.kind === 'build')) this.drawReach(g);
    this.drawTracks(g);
    this.drawLines(g);
    if (m.fields.length) this.drawFields(g);
    this.drawEnts(g);
    if (this.overlay === 'traffic') this.drawTraffic(g);
    if (this.overlay === 'trouble') this.drawTrouble(g);
    this.drawWires(g);
    this.drawVehicles(g);
    if (this.overlay === 'range') this.drawRange(g);
    this.drawFx(g, dt);
    this.drawSelection(g);
    this.drawTool(g);
    g.restore();
    if (sim) this.drawMarks(g);
    if (this.guideOn !== false && !this.tool && this.overlay === null) this.drawGuide(g);
  }

  drawGround(g) {
    const m = this.map, z = this.cam.z, img = this.baseImage(m);
    const p = this.toScreen(0, 0);
    // only the part in view, or a large map costs a lot when close
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = z < 2 ? 'high' : 'low';
    const K = img.width / m.w, V = this.vis, sx = Math.max(0, Math.floor(V.x0)), sy = Math.max(0, Math.floor(V.y0)), ex = Math.min(m.w, Math.ceil(V.x1)), ey = Math.min(m.h, Math.ceil(V.y1));
    if (ex > sx && ey > sy) g.drawImage(img, sx * K, sy * K, (ex - sx) * K, (ey - sy) * K, p.x + sx * z, p.y + sy * z, (ex - sx) * z, (ey - sy) * z);
    if (z > 8) {
      // fine grit, so the ground stays crisp up close
      const u = z / 32, w = 256 * u, a = Math.min(1, (z - 8) / 10);
      // one tile of grit at the size it is needed, laid as a pattern
      const n = Math.max(8, Math.round(w * this.dpr));
      if (this.gritN !== n) { this.gritN = n; const c = Art.canvas(n, n); c.getContext('2d').drawImage(this.grit(), 0, 0, n, n); this.gritPat = g.createPattern(c, 'repeat'); }
      const x0 = Math.max(0, p.x), y0 = Math.max(0, p.y), x1 = Math.min(this.cw, p.x + m.w * z), y1 = Math.min(this.ch, p.y + m.h * z), k = w / n;
      g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.scale(k, k); g.fillStyle = this.gritPat;
      g.fillRect((x0 - p.x) / k, (y0 - p.y) / k, (x1 - x0) / k, (y1 - y0) / k);
      g.restore();
    }
    if (z > 6) {
      const v = this.vis;
      for (let cy = Math.max(0, Math.floor(v.y0 / CH)); cy <= Math.min((m.h - 1) / CH, v.y1 / CH); cy++) for (let cx = Math.max(0, Math.floor(v.x0 / CH)); cx <= Math.min((m.w - 1) / CH, v.x1 / CH); cx++) {
        const c = this.detailChunk(m, cx, cy);
        if (c) { const q = this.toScreen(cx * CH, cy * CH); g.drawImage(c, q.x, q.y, CH * z, CH * z); }
      }
    }
    g.strokeStyle = 'rgba(143,199,255,0.25)'; g.lineWidth = 1; g.strokeRect(p.x, p.y, m.w * z, m.h * z);
  }

  drawSpace(g) {
    for (let i = 0; i < 260; i++) {
      const p = 0.15 + U.hash2(i, 3, 9) * 0.35, x = (U.hash2(i, 1, 9) * this.cw - this.cam.x * this.cam.z * p * 0.2) % this.cw, y = (U.hash2(i, 2, 9) * this.ch - this.cam.y * this.cam.z * p * 0.2) % this.ch;
      g.fillStyle = `rgba(200,220,255,${p})`; g.fillRect((x + this.cw) % this.cw, (y + this.ch) % this.ch, p * 3.4, p * 3.4);
    }
    const m = this.map, z = this.cam.z, p = this.toScreen(0, 0);
    if (m.def.kind === 'sun') this.drawSunBack(g);
    g.strokeStyle = 'rgba(143,199,255,0.18)'; g.lineWidth = 1; g.strokeRect(p.x, p.y, m.w * z, m.h * z);
  }

  // ---------------- around the Sun ----------------
  drawSunBack(g) {
    const m = this.map, z = this.cam.z, c = this.toScreen(m.w / 2, m.h / 2), R = m.def.disc * z, st = this.sim.star;
    // the planets' plane, where jets are not allowed
    const L = m.w * z, a = STAR.BAND * Math.PI / 180;
    g.fillStyle = 'rgba(143,199,255,0.05)';
    for (const q of [1, -1]) { g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + q * L, c.y - Math.tan(a) * L); g.lineTo(c.x + q * L, c.y + Math.tan(a) * L); g.closePath(); g.fill(); }
    this.app.spaceView.sunDisc(g, c.x, c.y, R, this.t);
    // the swarm, seen edge on in many tilted rings
    const f = st.swarm > 0 ? U.clamp((Math.log10(st.swarm / STAR.FULL) + 6) / 6, 0.04, 1) : 0, n = Math.round(420 * f);
    for (let i = 0; i < n; i++) {
      const tilt = (U.hash2(i, 1, 3) - 0.5) * 2.8, r = (1.35 + U.hash2(i, 2, 3) * 0.9) * R, t = U.hash2(i, 3, 3) * 6.283 + this.ts * 0.12 * (1 + U.hash2(i, 4, 3));
      const x = Math.cos(t) * r, y = Math.sin(t) * r * 0.2;
      if (Math.sin(t) < 0 && Math.hypot(x, y) < R) continue;
      g.fillStyle = `rgba(255,240,200,${0.35 + 0.4 * U.hash2(i, 5, 3)})`;
      g.fillRect(c.x + x * Math.cos(tilt) - y * Math.sin(tilt), c.y + x * Math.sin(tilt) + y * Math.cos(tilt), 1.8, 1.8);
    }
    g.font = `400 12px ${FONT}`; g.textAlign = 'center'; g.fillStyle = 'rgba(148,162,189,0.9)';
    g.fillText('North pole', c.x, c.y - R - 8 - Math.min(20, R * 0.1)); g.fillText('South pole', c.x, c.y + R + 18 + Math.min(20, R * 0.1));
    if (R > 90) { g.fillText("Planets' plane, keep jets clear", c.x + R + 130, c.y + 4); }
    for (const e of m.ents.values()) if (e.built && e.d.jet && e.flow > 0) { this.drawPlume(g, e, c); const o = Fields.spots(e); if (o) for (const q of this.shifted([e], [0, 0]).concat(...o.slice(1, 200).map(k => this.shifted([e], k))).slice(1)) this.drawPlume(g, q, c); }
    this.drawPush(g, c, R);
  }

  // exhaust: always straight away from the Sun, and for a twin jet also into it
  drawPlume(g, e, c) {
    const p = this.toScreen(e.x + e.w / 2, e.y + e.h / 2), z = this.cam.z, a = Math.atan2(p.y - c.y, p.x - c.x);
    const k = U.clamp(Math.log10(1 + e.flow) / 3, 0.2, 1), D = U.dist(p.x, p.y, c.x, c.y) - this.map.def.disc * z;
    const beam = (dir, len, w) => {
      g.save(); g.translate(p.x, p.y); g.rotate(dir);
      const gr = g.createLinearGradient(0, 0, len, 0), fl = 0.85 + 0.15 * Math.sin(this.ts * 9 + e.id);
      gr.addColorStop(0, `rgba(255,236,200,${0.85 * fl})`); gr.addColorStop(0.25, `rgba(255,170,90,${0.45 * fl})`); gr.addColorStop(1, 'rgba(255,120,50,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -w * 0.35); g.lineTo(len, -w * 1.5); g.lineTo(len, w * 1.5); g.lineTo(0, w * 0.35); g.closePath(); g.fill();
      g.restore();
    };
    if (e.d.ballast) {
      // past the edge of the Sun and out the other side
      const full = U.dist(p.x, p.y, c.x, c.y), miss = Math.asin(Math.min(1, this.map.def.disc * z * 1.12 / full));
      beam(a + Math.PI + miss, full * 2.3, 1.1 * z * k);
      return;
    }
    beam(a, (24 + 70 * k) * z, 1.5 * z * k);
    if (e.type === 'twinjet') beam(a + Math.PI, Math.max(4, D), 1.0 * z * k);
  }

  drawPush(g, c, R) {
    const st = this.sim.star, F = st.push, f = Math.hypot(F[0], F[1]);
    if (f < 1) return;
    const a = Math.atan2(-F[1], F[0]), len = R * U.clamp(0.35 + (Math.log10(f / PHYS.MSUN) + 16) * 0.09, 0.3, 0.95);
    g.save(); g.translate(c.x, c.y); g.rotate(a);
    g.strokeStyle = '#3a1503'; g.fillStyle = '#3a1503'; g.lineWidth = Math.max(3, R * 0.05); g.beginPath(); g.moveTo(-len * 0.4, 0); g.lineTo(len * 0.8, 0); g.stroke();
    g.beginPath(); g.moveTo(len, 0); g.lineTo(len * 0.72, -R * 0.1); g.lineTo(len * 0.72, R * 0.1); g.closePath(); g.fill();
    g.restore();
  }

  drawGrid(g) {
    const v = this.vis, m = this.map;
    g.strokeStyle = 'rgba(160,190,240,0.09)'; g.lineWidth = 1 / this.cam.z;
    g.beginPath();
    for (let x = Math.max(0, Math.floor(v.x0)); x <= Math.min(m.w, v.x1); x++) { g.moveTo(x, Math.max(0, v.y0)); g.lineTo(x, Math.min(m.h, v.y1)); }
    for (let y = Math.max(0, Math.floor(v.y0)); y <= Math.min(m.h, v.y1); y++) { g.moveTo(Math.max(0, v.x0), y); g.lineTo(Math.min(m.w, v.x1), y); }
    g.stroke();
  }

  see(x0, y0, x1, y1) { const v = this.vis; return x1 >= v.x0 && y1 >= v.y0 && x0 <= v.x1 && y0 <= v.y1; }

  // ---------------- belts and pipes ----------------
  trace(g, pts) {
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.42);
    g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }

  bounds(s) {
    if (s.bb && s.bbp === s.pts) return s.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of s.pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    s.bbp = s.pts; s.bb = [x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5];
    return s.bb;
  }

  drawLines(g, list, juncs) {
    const z = this.cam.z, groups = {}, ghosts = [], seen = [];
    for (const s of list || this.map.segs.values()) {
      const b = this.bounds(s);
      if (!this.see(b[0], b[1], b[2], b[3])) continue;
      if (!s.built) { ghosts.push(s); continue; }
      seen.push(s);
      const k = s.kind + s.tier;
      (groups[k] = groups[k] || []).push(s);
    }
    g.lineCap = 'butt'; g.lineJoin = 'round';
    for (const k of Object.keys(groups)) {
      const list = groups[k], pipe = list[0].kind === 'pipe', tier = list[0].tier, w = pipe ? 0.42 : 0.62;
      g.beginPath(); for (const s of list) this.trace(g, s.pts);
      if (z > 5) { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = w + 0.16; g.stroke(); }
      g.strokeStyle = LINE_EDGE[tier]; g.lineWidth = z > 5 ? w : Math.max(w * 0.7, 1.2 / z); g.stroke();
      if (z <= 5) continue;
      g.strokeStyle = pipe ? '#0d1626' : '#111828'; g.lineWidth = w - 0.11; g.stroke();
      if (z > 9 && !pipe) {
        g.strokeStyle = 'rgba(150,175,225,0.16)'; g.lineWidth = w - 0.16;
        g.setLineDash([0.09, 0.91]); g.lineDashOffset = -(this.ts * BELTS.belt[tier].speed) % 1; g.stroke(); g.setLineDash([]);
      }
    }
    if (z > 5) for (const s of seen) if (s.kind === 'pipe' && s.n) this.drawFluid(g, s); else if (s.kind === 'belt' && s.n) this.drawItems(g, s);
    if (z <= 5) for (const s of seen) if (s.n) { g.strokeStyle = ITEMS[ITEM_KEYS[s.typ[s.head]]].color; g.lineWidth = 0.8 / z; g.beginPath(); this.trace(g, s.pts); g.stroke(); }
    if (ghosts.length) {
      g.strokeStyle = 'rgba(140,200,255,0.65)'; g.lineWidth = 0.34; g.setLineDash([0.3, 0.3]);
      g.beginPath(); for (const s of ghosts) this.trace(g, s.pts); g.stroke(); g.setLineDash([]);
    }
    if (z > 9) {
      g.fillStyle = 'rgba(190,210,250,0.5)';
      for (const s of seen) this.arrows(g, s);
      for (const j of juncs || this.map.juncs.values()) if (this.see(j.x, j.y, j.x + 1, j.y + 1) && j.ins.length + j.outs.length > 2) this.drawJunction(g, j);
    }
  }

  arrows(g, s) {
    const p = s.pts;
    for (let i = 1; i < p.length; i++) {
      const dx = Math.sign(p[i][0] - p[i - 1][0]), dy = Math.sign(p[i][1] - p[i - 1][1]), l = Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]);
      if (l < 1.4) continue;
      const x = (p[i][0] + p[i - 1][0]) / 2, y = (p[i][1] + p[i - 1][1]) / 2, w = 0.36;
      g.beginPath(); g.moveTo(x + dx * 0.16 - dy * 0, y + dy * 0.16); g.lineTo(x - dx * 0.12 - dy * w * 0.4, y - dy * 0.12 + dx * w * 0.4); g.lineTo(x - dx * 0.12 + dy * w * 0.4, y - dy * 0.12 - dx * w * 0.4); g.closePath(); g.fill();
    }
  }

  drawJunction(g, j) {
    const x = j.x + 0.5, y = j.y + 0.5;
    g.fillStyle = '#1b2540'; g.strokeStyle = '#a9c4f0'; g.lineWidth = 0.07;
    Art.circle(g, x, y, 0.36); g.fill(); g.stroke();
    g.fillStyle = '#a9c4f0'; Art.circle(g, x, y, 0.1); g.fill();
    for (const [id, out] of [[j.prioOut, true], [j.prioIn, false]]) {
      const s = id && this.map.segs.get(id);
      if (!s) continue;
      const q = s.at(out ? 0.75 : s.len - 0.75);
      g.fillStyle = INK.good; Art.circle(g, q[0], q[1], 0.17); g.fill();
    }
  }

  // walk the items from the front, sliding them by the fraction of a step
  drawItems(g, s) {
    const z = this.cam.z, off = s.spec().speed * TICK * this.alpha, small = z < 13;
    let d = s.len, ahead = Infinity;
    const N = s.n, cap = s.cap, dense = small && N > 6 ? 2 : 1;
    // walk corner points backwards alongside the items
    const p = s.pts;
    let k = p.length - 1, end = s.len, legStart = end - (Math.abs(p[k][0] - p[k - 1][0]) + Math.abs(p[k][1] - p[k - 1][1]));
    const v = this.vis, u = this.dpr * z;
    const rad = Math.max(2, Math.round(u * 0.21));
    if (small && this.streak(g, s, off)) return;
    for (let i = 0; i < N; i++) {
      const q = (s.head + i) % cap;
      d -= s.gap[q];
      let pos = Math.min(d + off, s.len, ahead - BELT_GAP);
      if (pos < d) pos = d;
      ahead = pos;
      while (pos < legStart && k > 1) { k--; end = legStart; legStart = end - (Math.abs(p[k][0] - p[k - 1][0]) + Math.abs(p[k][1] - p[k - 1][1])); }
      if (dense > 1 && i % dense) continue;
      const f = end > legStart ? Math.max(0, pos - legStart) / (end - legStart) : 0;
      const x = p[k - 1][0] + (p[k][0] - p[k - 1][0]) * f, y = p[k - 1][1] + (p[k][1] - p[k - 1][1]) * f;
      if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
      const key = ITEM_KEYS[s.typ[q]];
      if (small) { g.fillStyle = ITEMS[key].color; g.fillRect(x - 0.15, y - 0.15, 0.3, 0.3); continue; }
      const img = Art.itemSprite(key, rad), w = img.width / u;
      if (s.cnt[q] > 1) {
        // bundles sit on a pallet that grows with the load
        const b = 0.2 + 0.07 * Math.min(1, s.cnt[q] / 20);
        g.fillStyle = 'rgba(200,220,255,0.28)'; g.fillRect(x - b, y - b, b * 2, b * 2);
      }
      g.drawImage(img, x - w / 2, y - w / 2, w, w);
    }
  }

  // from further away a well filled belt of one good is a single dashed stroke
  streak(g, s, off) {
    const n = s.n, tail = s.len - s.sum;
    if (n < 5) return false;
    const gap = (s.sum - s.gap[s.head]) / (n - 1);
    if (tail > gap * 2 + 0.6 || s.gap[s.head] > gap * 2 + 0.6) return false;
    const t = s.typ[s.head];
    for (let i = 1; i < n; i++) if (s.typ[(s.head + i) % s.cap] !== t) return false;
    g.strokeStyle = ITEMS[ITEM_KEYS[t]].color; g.lineWidth = 0.3; g.setLineDash([0.3, Math.max(0.05, gap - 0.3)]);
    g.lineDashOffset = -(tail + (s.jam > 1 ? 0 : off) - 0.15);
    g.beginPath(); this.trace(g, s.pts); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    return true;
  }

  drawFluid(g, s) {
    const key = ITEM_KEYS[s.typ[s.head]], full = Math.min(1, s.n * BELT_GAP / s.len);
    g.strokeStyle = U.rgba(ITEMS[key].color, 0.25 + 0.55 * full); g.lineWidth = 0.24;
    g.beginPath(); this.trace(g, s.pts); g.stroke();
    if (this.cam.z > 11) {
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 0.1; g.setLineDash([0.22, 0.78]); g.lineCap = 'round';
      const going = s.gap[s.head] > 0 || s.jam <= 1;
      g.lineDashOffset = going ? -(this.ts * s.spec().speed) % 1 : 0;
      g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
    }
  }

  // ---------------- buildings ----------------
  drawEnts(g, list) {
    const z = this.cam.z, m = this.map;
    const u = z * this.dpr, su = u <= 8 ? 8 : u <= 16 ? 16 : u <= 26 ? 26 : u <= 40 ? 40 : u <= 64 ? 64 : 96;
    g.imageSmoothingEnabled = true;
    for (const e of list || m.ents.values()) {
      if (!this.see(e.x, e.y, e.x + e.w, e.y + e.h)) continue;
      if (z < 4) {
        g.fillStyle = e.built ? CAT_COLOR[e.d.cat] || INK.edge : 'rgba(140,200,255,0.4)';
        g.fillRect(e.x + 0.1, e.y + 0.1, e.w - 0.2, e.h - 0.2);
        continue;
      }
      const c = Art.sprite(e.type, e.w, e.h, e.tier, e.rot, su);
      if (!e.built) {
        g.globalAlpha = 0.38;
        g.drawImage(c, e.x - c.pad, e.y - c.pad, e.w + c.pad * 2, e.h + c.pad * 2);
        g.globalAlpha = 1;
        g.strokeStyle = 'rgba(140,200,255,0.8)'; g.lineWidth = 0.06; g.setLineDash([0.25, 0.2]); g.strokeRect(e.x + 0.12, e.y + 0.12, e.w - 0.24, e.h - 0.24); g.setLineDash([]);
        const cost = this.sim.costOf(e.type, e.tier); let need = 0, have = 0;
        for (const k of Object.keys(cost)) { need += cost[k]; have += e.paid[k] || 0; }
        if (need) { g.fillStyle = 'rgba(140,200,255,0.8)'; g.fillRect(e.x + 0.2, e.y + e.h - 0.34, (e.w - 0.4) * have / need, 0.14); }
        continue;
      }
      if (e.d.jet) {
        const d = Star.dir(m, e);
        g.save(); g.translate(e.x + e.w / 2, e.y + e.h / 2); g.rotate(Math.atan2(d[0], d[1])); g.drawImage(c, -e.w / 2 - c.pad, -e.h / 2 - c.pad, e.w + c.pad * 2, e.h + c.pad * 2); g.restore();
      } else g.drawImage(c, e.x - c.pad, e.y - c.pad, e.w + c.pad * 2, e.h + c.pad * 2);
      if (z >= 9) { g.save(); g.translate(e.x, e.y); e.vt = (e.vt || 0) + this.dtSim * (e.active ? Math.max(0.1, e.speed) : 0); Art.moving(g, e, e.vt); g.restore(); }
      if (z >= 9) this.drawLabel(g, e);
      if (e.upTo) { g.strokeStyle = INK.good; g.lineWidth = 0.08; g.setLineDash([0.3, 0.2]); g.lineDashOffset = -this.t; g.strokeRect(e.x + 0.05, e.y + 0.05, e.w - 0.1, e.h - 0.1); g.setLineDash([]); }
    }
  }

  // ---------------- copied blocks ----------------
  // The original is drawn once into a picture of its own, belts moving and all,
  // and that picture is laid down for every copy in view.
  drawFields(g) {
    for (const f of this.map.fields) {
      const cells = f.cells.filter(c => this.see(f.x + c[0], f.y + c[1], f.x + c[0] + f.w, f.y + c[1] + f.h));
      if (!cells.length) continue;
      const q = Fields.members(this.map, f), round = this.map.def.kind === 'sun';
      const img = this.blockPicture(f, q, round);
      f.cells.forEach((c, i) => {
        const x = f.x + c[0], y = f.y + c[1];
        if (!this.see(x, y, x + f.w, y + f.h)) return;
        const made = i < f.n;
        if (!made) g.globalAlpha = 0.3;
        g.drawImage(img, x - 0.5, y - 0.5, f.w + 1, f.h + 1);
        if (round) this.drawEnts(g, this.shifted(q.ents, c));
        g.globalAlpha = 1;
        if (!made) { g.strokeStyle = 'rgba(140,200,255,0.6)'; g.lineWidth = Math.max(0.05, 1 / this.cam.z); g.setLineDash([0.4, 0.3]); g.strokeRect(x, y, f.w, f.h); g.setLineDash([]); }
      });
    }
  }
  shifted(ents, c) { return ents.map(e => Object.create(e, { x: { value: e.x + c[0] }, y: { value: e.y + c[1] }, vt: { value: e.vt, writable: true } })); }

  blockPicture(f, q, linesOnly) {
    const px = Math.min(this.cam.z * this.dpr, 1600 / Math.max(f.w + 1, f.h + 1)), W = Math.ceil((f.w + 1) * px), H = Math.ceil((f.h + 1) * px);
    let c = f.pic;
    if (!c || c.width !== W || c.height !== H) c = f.pic = Art.canvas(W, H);
    const g = c.getContext('2d'), vis = this.vis, dt = this.dtSim;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.setTransform(px, 0, 0, px, -(f.x - 0.5) * px, -(f.y - 0.5) * px);
    this.vis = { x0: f.x - 1, y0: f.y - 1, x1: f.x + f.w + 1, y1: f.y + f.h + 1 };
    this.dtSim = 0;
    const juncs = new Set();
    for (const s of q.segs) for (const e of [s.from, s.to]) if (e && e.j) juncs.add(this.map.juncs.get(e.j));
    this.drawLines(g, q.segs, juncs);
    if (!linesOnly) this.drawEnts(g, q.ents);
    this.vis = vis; this.dtSim = dt;
    return c;
  }

  // a small product badge, plus stored amounts on stations
  drawLabel(g, e) {
    const u = this.cam.z * this.dpr, y = e.y + e.h - 0.42;
    if (e.r && e.w > 1 && Object.keys(e.r.out).length) {
      const k = Object.keys(e.r.out)[0], r = Math.max(3, Math.round(u * 0.2)), c = Art.itemSprite(k, r), w = c.width / u;
      g.fillStyle = 'rgba(9,13,22,0.85)'; Art.circle(g, e.x + 0.44, y, 0.31); g.fill();
      g.drawImage(c, e.x + 0.44 - w / 2, y - w / 2, w, w);
    }
    if (e.slots) {
      const n = Math.max(1, e.slots.length), cap = Transport.slotCap(e), bw = Math.min(0.42, 1.7 / n);
      const x0 = e.x + e.w / 2 - n * bw / 2;
      e.slots.forEach((s, i) => {
        const f = Math.min(1, s.n / cap), h = 1.3, bx = x0 + i * bw;
        g.fillStyle = 'rgba(8,12,20,0.9)'; g.fillRect(bx + 0.03, e.y + e.h / 2 - h / 2, bw - 0.06, h);
        g.fillStyle = ITEMS[s.item].color; g.fillRect(bx + 0.03, e.y + e.h / 2 + h / 2 - h * f, bw - 0.06, h * f);
        if (s.mode === 'request') { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.04; g.strokeRect(bx + 0.03, e.y + e.h / 2 - h / 2, bw - 0.06, h); }
      });
    }
  }

  drawWires(g) {
    if (this.cam.z < 3.2) return;
    const m = this.map;
    if (!m.wires) return;
    const strong = this.overlay === 'power';
    g.lineWidth = Math.max(0.05, 1 / this.cam.z);
    for (const [p, q] of m.wires) {
      const x0 = p.x + p.w / 2, y0 = p.y + p.h / 2, x1 = q.x + q.w / 2, y1 = q.y + q.h / 2;
      if (!this.see(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1) + 1)) continue;
      const ok = !p.poleNet || p.poleNet.sat > 0.98;
      g.strokeStyle = ok ? `rgba(242,226,122,${strong ? 0.9 : 0.34})` : `rgba(255,107,107,${strong ? 1 : 0.6})`;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + U.dist(x0, y0, x1, y1) * 0.06, x1, y1); g.stroke();
    }
  }

  // ---------------- tracks and vehicles ----------------
  trackPath(l) {
    if (l.curve && l.curveOf === l.path) return l.curve;
    const p = l.path.map(q => [q[0] + 0.5, q[1] + 0.5]), pts = [p[0]];
    // round corners by sampling a quadratic through the midpoints
    for (let i = 1; i < p.length - 1; i++) {
      const a = p[i - 1], b = p[i], c = p[i + 1];
      if ((b[0] - a[0]) * (c[1] - b[1]) === (b[1] - a[1]) * (c[0] - b[0])) { pts.push(b); continue; }
      const m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
      for (let k = 0; k <= 4; k++) { const t = k / 4, s = 1 - t; pts.push([s * s * m0[0] + 2 * s * t * b[0] + t * t * m1[0], s * s * m0[1] + 2 * s * t * b[1] + t * t * m1[1]]); }
    }
    if (p.length > 1) pts.push(p[p.length - 1]);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + U.dist(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1]));
    l.curveOf = l.path;
    return l.curve = { pts, cum, len: cum[cum.length - 1] || 0.01 };
  }

  along(c, d) {
    d = U.clamp(d, 0, c.len);
    let lo = 0, hi = c.cum.length - 1;
    while (hi - lo > 1) { const k = (lo + hi) >> 1; if (c.cum[k] <= d) lo = k; else hi = k; }
    const a = c.pts[lo], b = c.pts[hi], f = c.cum[hi] > c.cum[lo] ? (d - c.cum[lo]) / (c.cum[hi] - c.cum[lo]) : 0;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }

  drawTracks(g) {
    const z = this.cam.z;
    for (const l of this.sim.links.values()) {
      if (!l.path || l.ma !== this.map.id) continue;
      const c = this.trackPath(l);
      g.beginPath(); c.pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
      g.lineJoin = 'round'; g.lineCap = 'butt';
      if (!l.built) { g.strokeStyle = 'rgba(140,200,255,0.6)'; g.lineWidth = 0.5; g.setLineDash([0.5, 0.4]); g.stroke(); g.setLineDash([]); continue; }
      if (z > 7) {
        g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.95; g.stroke();
        g.strokeStyle = '#4b566f'; g.lineWidth = 0.8; g.setLineDash([0.16, 0.34]); g.stroke(); g.setLineDash([]);
        g.strokeStyle = '#aebbd6'; g.lineWidth = 0.52; g.stroke();
        g.strokeStyle = '#1a2133'; g.lineWidth = 0.4; g.stroke();
      } else { g.strokeStyle = this.selLink === l.id ? '#ffffff' : '#9fb0d0'; g.lineWidth = Math.max(0.3, 1.6 / z); g.stroke(); }
    }
  }

  drawVehicles(g) {
    const sim = this.sim, z = this.cam.z, more = TICK * this.alpha;
    for (const l of sim.links.values()) {
      if (!l.path || l.ma !== this.map.id || !l.built) continue;
      const c = this.trackPath(l);
      l.veh.forEach((v) => {
        const t = v.move ? U.clamp((v.t + more) / l.time, 0, 1) : 0;
        let f = v.move ? t : 0; if (v.at) f = 1 - f;
        const col = Object.keys(v.cargo)[0], dir = v.at ? -1 : 1, head = 1.7 + f * Math.max(0, c.len - 3.4);
        for (let k = 0; k < 3; k++) {
          const p = this.along(c, head + dir * (1 - k) * 1.55);
          g.save(); g.translate(p[0], p[1]); g.rotate(p[2] + (dir < 0 ? Math.PI : 0));
          g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(-0.66, -0.3, 1.4, 0.78);
          g.fillStyle = k ? '#2a3550' : '#dfe9ff'; Art.rr(g, -0.7, -0.36, 1.4, 0.72, k ? 0.1 : 0.26); g.fill();
          if (k && col) { g.fillStyle = ITEMS[col].color; g.fillRect(-0.55, -0.22, 1.1 * Math.min(1, 0.25 + 0.75 * this.cargoSum(v) / Transport.capacity(sim, l)), 0.44); }
          if (!k) { g.fillStyle = '#5fe0a0'; g.fillRect(0.32, -0.2, 0.16, 0.4); }
          g.restore();
        }
      });
    }
    const lift = Math.max(0.2, 3 / z);
    for (const f of sim.flights) {
      const a = sim.ent(f.a), b = sim.ent(f.b);
      if (!a || !b || a.map !== this.map) continue;
      let t = U.smooth((f.t + more) / f.T); if (f.back) t = 1 - t;
      const x = U.lerp(a.x + a.w / 2, b.x + b.w / 2, t), y = U.lerp(a.y + a.h / 2, b.y + b.h / 2, t) - Math.sin(t * Math.PI) * 0.8;
      if (!this.see(x - 1, y - 1, x + 1, y + 1)) continue;
      if (z < 7) { g.fillStyle = f.back ? '#8a97b0' : ITEMS[f.item].color; g.fillRect(x - lift / 2, y - lift / 2, lift, lift); continue; }
      g.fillStyle = 'rgba(0,0,0,0.3)'; Art.circle(g, x + 0.2, y + 0.7, 0.22); g.fill();
      g.strokeStyle = '#cfe0ff'; g.lineWidth = 0.07; Art.lines(g, [[x - 0.3, y - 0.3, x + 0.3, y + 0.3], [x + 0.3, y - 0.3, x - 0.3, y + 0.3]]);
      if (!f.back) { const r = Math.max(3, Math.round(z * this.dpr * 0.2)), c = Art.itemSprite(f.item, r), w = c.width / (z * this.dpr); g.drawImage(c, x - w / 2, y - w / 2, w, w); }
    }
  }
  cargoSum(v) { let q = 0; for (const k in v.cargo) q += v.cargo[k]; return q; }

  // ---------------- overlays ----------------
  drawReach(g) {
    const m = this.map;
    g.fillStyle = 'rgba(242,226,122,0.07)'; g.strokeStyle = 'rgba(242,226,122,0.35)'; g.lineWidth = 1 / this.cam.z;
    g.beginPath();
    const list = [];
    for (const e of m.ents.values()) if (e.d.reach && this.see(e.x - e.d.reach, e.y - e.d.reach, e.x + e.d.reach, e.y + e.d.reach)) { list.push(e); g.moveTo(e.x + e.w / 2 + e.d.reach, e.y + e.h / 2); g.arc(e.x + e.w / 2, e.y + e.h / 2, e.d.reach, 0, Math.PI * 2); }
    g.fill('nonzero');
    if (this.overlay === 'power') { g.stroke(); }
  }

  drawHeat(g) {
    const m = this.map;
    if (!m.heat || !m.def.cool || m.def.cool === Infinity) return;
    for (let j = 0; j < m.hc; j++) for (let i = 0; i < m.hc; i++) {
      const k = j * m.hc + i;
      if (!m.heat[k] || !this.see(i * HEAT_CELL, j * HEAT_CELL, (i + 1) * HEAT_CELL, (j + 1) * HEAT_CELL)) continue;
      const t = m.heat[k] / m.cool[k];
      if (t < 0.02) continue;
      g.fillStyle = t > 1 ? `rgba(255,80,50,${Math.min(0.55, 0.25 + t * 0.12)})` : `rgba(${Math.round(80 + 175 * t)},${Math.round(150 - 40 * t)},${Math.round(200 - 140 * t)},0.28)`;
      g.fillRect(i * HEAT_CELL, j * HEAT_CELL, HEAT_CELL, HEAT_CELL);
    }
  }

  // how full each line is: faint when idle, red when it can take no more
  drawTraffic(g) {
    g.fillStyle = 'rgba(6,9,16,0.45)'; g.fillRect(this.vis.x0, this.vis.y0, this.vis.x1 - this.vis.x0, this.vis.y1 - this.vis.y0);
    g.lineCap = 'round'; g.lineWidth = Math.max(0.42, 2 / this.cam.z);
    for (const s of this.map.segs.values()) {
      const b = this.bounds(s);
      if (!s.built || !this.see(b[0], b[1], b[2], b[3])) continue;
      const f = Math.min(1, s.flow / beltRate(s.kind, s.tier)), stuck = s.n > 2 && s.flow < 0.05 && s.gap[s.head] === 0;
      g.strokeStyle = stuck ? INK.blue : f < 0.02 ? 'rgba(150,165,195,0.45)' : f < 0.6 ? U.mix('#3f9f7a', INK.warn, f / 0.6) : U.mix(INK.warn, INK.bad, (f - 0.6) / 0.4);
      g.beginPath(); this.trace(g, s.pts); g.stroke();
    }
    g.lineCap = 'butt';
  }

  // every building in the color of what it is doing
  drawTrouble(g) {
    for (const e of this.map.ents.values()) {
      if (!e.built || e.d.link || !this.see(e.x, e.y, e.x + e.w, e.y + e.h)) continue;
      const t = this.trouble(e), slow = !t && e.d.power > 0 && e.speed < 0.97;
      g.fillStyle = U.rgba(t ? ST_COLOR[t] : slow ? INK.warn : e.st === 'off' || e.st === 'idle' ? '#5b6780' : INK.good, t ? 0.55 : 0.28);
      g.fillRect(e.x, e.y, e.w, e.h);
    }
  }

  // ---------------- first steps ----------------
  // One pointer at a time until the first metal reaches the hub.
  guide() {
    const s = this.sim, m = this.map, h = m.hub;
    if (!h || s.sites() > 1 || s.made('parts') >= 1 || !m.def.deposits || Object.keys(s.techs).length > 2) return null;
    const L = [...m.ents.values()], mid = (e) => [e.x + e.w / 2, e.y], of = (t) => L.filter(e => e.type === t), mine = of('mine').find(e => e.dig === 'ore'), sm = of('smelter')[0];
    if (!mine) {
      if (!this.oreAt || this.oreMap !== m) {
        this.oreMap = m; let best = 1e9; this.oreAt = null;
        for (let y = Math.max(0, h.y - 45); y < Math.min(m.h, h.y + 45); y++) for (let x = Math.max(0, h.x - 45); x < Math.min(m.w, h.x + 45); x++) if (m.dep[m.ix(x, y)] === ITEM_IX.ore + 1) { const d = U.dist(x, y, h.x + 2, h.y + 2); if (d < best) { const f = m.yieldAt('mine', x - 1, y - 1, 0).factor, D = f >= 1 ? d : f > 0.5 ? d + 25 : 1e9; if (D < best) { best = D; this.oreAt = [x + 0.5, y]; } } }
      }
      return this.oreAt && [this.oreAt, 'Put a mine on this ore'];
    }
    const lit = (e) => !e.built || e.net, dark = [mine, sm].find(e => e && !lit(e));
    if (dark) return [mid(dark), 'No power here. Place a pylon that reaches it'];
    if (!sm) return [mid(mine), 'Now a smelter, next to the mine'];
    if (!mine.outs.length) return [mid(mine), 'Drag from the mine to the smelter'];
    if (!sm.outs.length) return [mid(sm), 'Drag from the smelter to the hub'];
    if (s.made('metal') >= 1 && !of('fabricator').length) return [mid(h), 'Metal is coming in. A fabricator turns it into machine parts'];
    const f = of('fabricator')[0];
    if (f && !f.ins.length) return [mid(h), 'Drag from the hub to the fabricator'];
    if (f && !f.outs.length) return [mid(f), 'Drag from the fabricator back to the hub'];
    return null;
  }
  drawGuide(g) {
    const q = this.guide();
    if (!q) return;
    const p = this.toScreen(q[0][0], q[0][1]), b = 5 * Math.abs(Math.sin(this.t * 2.4));
    g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(q[1]).width + 26, x = U.clamp(p.x, w / 2 + 190, this.cw - w / 2 - 260), y = U.clamp(p.y - 46, 90, this.ch - 190);
    g.fillStyle = 'rgba(10,14,23,0.92)'; g.strokeStyle = INK.sun; g.lineWidth = 1.5; Art.rr(g, x - w / 2, y - 15 - b, w, 30, 5); g.fill(); g.stroke();
    if (Math.abs(x - p.x) < w / 2 && y < p.y) { g.fillStyle = INK.sun; g.beginPath(); g.moveTo(p.x - 7, y + 17 - b); g.lineTo(p.x + 7, y + 17 - b); g.lineTo(p.x, y + 27 - b); g.closePath(); g.fill(); }
    g.fillStyle = '#ffffff'; g.fillText(q[1], x, y - b);
    g.textBaseline = 'alphabetic';
  }

  drawRange(g) {
    g.lineWidth = 1.5 / this.cam.z;
    for (const e of this.sim.nodes) {
      if (e.map !== this.map) continue;
      const r = this.sim.droneRange(e);
      g.strokeStyle = 'rgba(141,255,168,0.35)'; g.fillStyle = 'rgba(141,255,168,0.04)';
      Art.circle(g, e.x + e.w / 2, e.y + e.h / 2, r); g.fill(); g.stroke();
      for (const n of e.near || []) if (n.e.id > e.id) { g.strokeStyle = 'rgba(141,255,168,0.7)'; g.setLineDash([0.4, 0.4]); Art.lines(g, [[e.x + e.w / 2, e.y + e.h / 2, n.e.x + n.e.w / 2, n.e.y + n.e.h / 2]]); g.setLineDash([]); }
    }
  }

  // warning marks above buildings that are not working, at a readable size
  drawMarks(g) {
    const z = this.cam.z;
    if (z < 5) return;
    const s = U.clamp(z * 0.42, 7, 13);
    for (const e of this.map.ents.values()) {
      if (!e.built || !this.see(e.x, e.y, e.x + e.w, e.y + e.h)) continue;
      const c = this.trouble(e);
      if (!c) continue;
      const p = this.toScreen(e.x + e.w / 2, e.y + (e.h > 1 ? 0.15 : -0.2));
      g.fillStyle = 'rgba(8,11,19,0.92)'; Art.circle(g, p.x, p.y, s); g.fill();
      g.strokeStyle = ST_COLOR[c] || INK.warn; g.lineWidth = 1.6; g.stroke();
      if (c === 'nopower') this.bolt(g, p.x, p.y, s * 0.62, INK.bad);
      else if (ITEMS[e.why]) { Art.item(g, e.why, p.x, p.y, s * 0.45, false); if (c === 'blocked') { g.strokeStyle = INK.blue; g.beginPath(); g.moveTo(p.x - s * 0.6, p.y + s * 0.6); g.lineTo(p.x + s * 0.6, p.y - s * 0.6); g.stroke(); } }
      else { g.fillStyle = INK.warn; g.font = `700 ${Math.round(s * 1.3)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', p.x, p.y + 1); }
    }
  }

  // only show a mark when a building is mostly standing still
  trouble(e) {
    if (e.st === 'nopower') return e.d.power > 0 ? 'nopower' : null;
    if (e.st === 'noinput' && e.util < 0.25) return 'noinput';
    if (e.st === 'blocked' && e.util < 0.15) return 'blocked';
    if (e.st === 'norecipe') return 'norecipe';
    if (e.st === 'worn') return 'worn';
    return null;
  }

  bolt(g, x, y, r, c) {
    g.fillStyle = c; g.beginPath();
    g.moveTo(x + r * 0.25, y - r); g.lineTo(x - r * 0.6, y + r * 0.15); g.lineTo(x - r * 0.02, y + r * 0.15); g.lineTo(x - r * 0.25, y + r); g.lineTo(x + r * 0.6, y - r * 0.2); g.lineTo(x + r * 0.05, y - r * 0.2); g.closePath(); g.fill();
  }

  // ---------------- effects ----------------
  addFx(type, x, y, o) { if (this.fx.length < 200) this.fx.push(Object.assign({ type, x, y, t: 0 }, o)); }

  drawFx(g, dt) {
    let w = 0;
    const hub = this.map.hub;
    for (const f of this.fx) {
      f.t += dt;
      const T = f.T || 0.6;
      if (f.t > T) continue;
      const p = f.t / T;
      if (f.type === 'built') {
        g.strokeStyle = `rgba(150,215,255,${1 - p})`; g.lineWidth = 0.1; Art.circle(g, f.x, f.y, 0.6 + p * 2.2); g.stroke();
        if (hub && p < 0.6) { g.strokeStyle = `rgba(150,215,255,${0.5 * (1 - p / 0.6)})`; g.lineWidth = 0.05; Art.lines(g, [[hub.x + 2.5, hub.y + 2.5, f.x, f.y]]); }
      } else if (f.type === 'launch') {
        // seen from above: smoke spreads, the rocket grows and is gone
        g.fillStyle = `rgba(210,220,240,${0.28 * (1 - p)})`; for (let i = 0; i < 9; i++) { const a = i * 0.7 + f.x; Art.circle(g, f.x + Math.cos(a) * p * 4.2, f.y + Math.sin(a) * p * 4.2, 0.5 + p * 1.5); g.fill(); }
        const k = 0.6 + p * p * 5, y = f.y - p * p * 9; g.globalAlpha = Math.max(0, 1 - p * 1.1);
        g.fillStyle = '#ffd08a'; Art.circle(g, f.x, y + k * 0.35, k * 0.42); g.fill(); g.fillStyle = '#ffffff'; Art.circle(g, f.x, y, k * 0.34); g.fill(); g.globalAlpha = 1;
      } else if (f.type === 'light') {
        // an engine catching for the first time
        const R = 3 + p * 90; g.strokeStyle = `rgba(255,220,160,${0.8 * (1 - p)})`; g.lineWidth = 0.4 + 2 * p; Art.circle(g, f.x, f.y, R); g.stroke();
        const h = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 26); h.addColorStop(0, `rgba(255,250,230,${1 - p})`); h.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = h; Art.circle(g, f.x, f.y, 26); g.fill();
      } else if (f.type === 'gone') { g.strokeStyle = `rgba(255,150,120,${0.8 * (1 - p)})`; g.lineWidth = 0.1; Art.circle(g, f.x, f.y, 2 - p * 1.6); g.stroke(); }
      this.fx[w++] = f;
    }
    this.fx.length = w;
  }

  // ---------------- selection and tools ----------------
  outline(g, e, col, pad) {
    const p = pad === undefined ? 0.12 : pad, x = e.x - p, y = e.y - p, w = e.w + p * 2, h = e.h + p * 2, k = Math.min(0.7, w * 0.3);
    g.strokeStyle = col; g.lineWidth = Math.max(0.09, 1.6 / this.cam.z);
    Art.lines(g, [[x, y + k, x, y, x + k, y], [x + w - k, y, x + w, y, x + w, y + k], [x + w, y + h - k, x + w, y + h, x + w - k, y + h], [x + k, y + h, x, y + h, x, y + h - k]]);
  }

  drawSelection(g) {
    for (const id of this.sel) {
      const e = this.map.ents.get(id), f = e && Fields.of(e);
      if (!f) continue;
      g.strokeStyle = 'rgba(198,179,255,0.8)'; g.lineWidth = 1.4 / this.cam.z; g.strokeRect(f.x, f.y, f.w, f.h);
      g.strokeStyle = 'rgba(198,179,255,0.4)';
      for (const c of f.cells) if (this.see(f.x + c[0], f.y + c[1], f.x + c[0] + f.w, f.y + c[1] + f.h)) g.strokeRect(f.x + c[0], f.y + c[1], f.w, f.h);
      break;
    }
    for (const id of this.sel) { const e = this.map.ents.get(id); if (e) { this.outline(g, e, '#ffffff'); if (e.d.range && !e.d.extract) { g.strokeStyle = 'rgba(141,255,168,0.4)'; g.lineWidth = 1 / this.cam.z; Art.circle(g, e.x + e.w / 2, e.y + e.h / 2, e.d.radiate ? e.d.range : this.sim.droneRange(e)); g.stroke(); } if (e.d.reach) { g.strokeStyle = 'rgba(242,226,122,0.5)'; g.lineWidth = 1 / this.cam.z; Art.circle(g, e.x + e.w / 2, e.y + e.h / 2, e.d.reach); g.stroke(); } } }
    const s = this.selSeg && this.map.segs.get(this.selSeg);
    if (s) { g.strokeStyle = '#ffffff'; g.lineWidth = 0.1; g.setLineDash([0.4, 0.25]); g.beginPath(); this.trace(g, s.pts); g.stroke(); g.setLineDash([]); }
    const h = this.hover;
    if (h && !this.sel.has(h.id) && !this.tool) this.outline(g, h, 'rgba(255,255,255,0.45)');
    if (this.box) {
      const b = this.box, x = Math.min(b.x0, b.x1), y = Math.min(b.y0, b.y1), w = Math.abs(b.x1 - b.x0) + 1, hh = Math.abs(b.y1 - b.y0) + 1;
      g.fillStyle = b.bad ? 'rgba(255,107,107,0.14)' : 'rgba(143,199,255,0.12)'; g.fillRect(x, y, w, hh);
      g.strokeStyle = b.bad ? INK.bad : '#8fc7ff'; g.lineWidth = 1.4 / this.cam.z; g.strokeRect(x, y, w, hh);
    }
  }

  ghost(g, type, x, y, rot, tier, bad) {
    const [w, h] = this.map.size(type, rot), u = this.cam.z * this.dpr, su = u <= 16 ? 16 : u <= 40 ? 40 : 64;
    const c = Art.sprite(type, w, h, tier || 1, rot, su);
    g.globalAlpha = 0.72; g.drawImage(c, x - c.pad, y - c.pad, w + c.pad * 2, h + c.pad * 2); g.globalAlpha = 1;
    g.fillStyle = bad ? 'rgba(255,80,80,0.32)' : 'rgba(95,224,160,0.12)'; g.fillRect(x, y, w, h);
    g.strokeStyle = bad ? INK.bad : INK.good; g.lineWidth = 0.07; g.strokeRect(x + 0.04, y + 0.04, w - 0.08, h - 0.08);
    const d = MACHINES[type];
    if (d.reach || d.range) { g.strokeStyle = d.reach ? 'rgba(242,226,122,0.7)' : 'rgba(141,255,168,0.6)'; g.lineWidth = 1.2 / this.cam.z; Art.circle(g, x + w / 2, y + h / 2, d.reach || d.range); g.stroke(); }
  }

  // the block to be copied and where copies would stand
  drawPlan(g, pv) {
    const b = pv.block;
    g.strokeStyle = '#ffffff'; g.lineWidth = 2 / this.cam.z; g.strokeRect(b.x - 0.1, b.y - 0.1, b.w + 0.2, b.h + 0.2);
    g.fillStyle = 'rgba(95,224,160,0.16)'; g.strokeStyle = 'rgba(95,224,160,0.75)'; g.lineWidth = 1.2 / this.cam.z;
    for (const c of pv.cells) { const x = b.x + c[0], y = b.y + c[1]; if (!this.see(x, y, x + b.w, y + b.h)) continue; g.fillRect(x + 0.1, y + 0.1, b.w - 0.2, b.h - 0.2); g.strokeRect(x + 0.1, y + 0.1, b.w - 0.2, b.h - 0.2); }
  }

  drawTool(g) {
    const pv = this.preview;
    if (!pv) return;
    if (pv.cells) this.drawPlan(g, pv);
    if (pv.items) for (const i of pv.items) this.ghost(g, i.type, i.x, i.y, i.rot, i.tier, i.bad);
    if (pv.lines) {
      g.strokeStyle = 'rgba(95,224,160,0.6)'; g.lineWidth = 0.3; g.beginPath();
      for (const l of pv.lines) l.path.forEach((p, i) => i ? g.lineTo(pv.x + p[0] + 0.5, pv.y + p[1] + 0.5) : g.moveTo(pv.x + p[0] + 0.5, pv.y + p[1] + 0.5));
      g.stroke();
    }
    if (pv.path) {
      const p = pv.path, c = pv.err ? INK.bad : pv.kind === 'pipe' ? '#8dffa8' : '#8fc7ff';
      g.lineJoin = 'round'; g.strokeStyle = U.rgba(c, 0.3); g.lineWidth = 0.7; g.beginPath();
      p.forEach((q, i) => i ? g.lineTo(q[0] + 0.5, q[1] + 0.5) : g.moveTo(q[0] + 0.5, q[1] + 0.5));
      if (p.length === 1) g.lineTo(p[0][0] + 0.6, p[0][1] + 0.5);
      g.stroke();
      g.strokeStyle = c; g.lineWidth = 0.16; g.setLineDash([0.4, 0.3]); g.lineDashOffset = -this.t * 3; g.stroke(); g.setLineDash([]);
    }
    if (pv.from) this.outline(g, pv.from, '#8fc7ff', 0.18);
    if (pv.to) this.outline(g, pv.to, pv.err ? INK.bad : INK.good, 0.18);
    if (pv.targets) for (const e of pv.targets) this.outline(g, e, 'rgba(95,224,160,0.75)', 0.1);
  }
}

const FONT = '"DIN Alternate", Bahnschrift, "Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif';
