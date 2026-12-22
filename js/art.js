'use strict';

// Every picture in the game is drawn here: goods, buildings, icons.
// Buildings are drawn in tile units with a scale of u pixels per tile.

const INK = {
  plate: '#182033', plate2: '#212c45', edge: '#7f95bd', glow: '#a8c8ff', dark: '#0d1220',
  hot: '#ffa552', sun: '#ffb347', good: '#5fe0a0', warn: '#ffd25e', bad: '#ff6b6b', blue: '#6fb1ff',
};
const CAT_COLOR = { extract: '#e0a26c', process: '#ff9d6b', make: '#8fc7ff', power: '#f2e27a', transport: '#8dffa8', support: '#c6b3ff', solar: '#fff0b8', star: '#ff8a47', none: '#dfe7f3' };

const Art = {
  cache: new Map(),

  canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    return c;
  },

  // ---------------- goods ----------------
  // small glyph with a soft glow, r = radius in px
  item(ctx, key, x, y, r, glow) {
    const it = ITEMS[key], c = it.color;
    if (glow) {
      const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.1);
      g.addColorStop(0, U.rgba(c, 0.4)); g.addColorStop(1, U.rgba(c, 0));
      ctx.fillStyle = g; ctx.fillRect(x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
    }
    ctx.fillStyle = c; ctx.strokeStyle = U.mix(c, '#ffffff', 0.45); ctx.lineWidth = Math.max(0.6, r * 0.18);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    switch (it.shape) {
      case 'diamond': ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.8, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.8, y); ctx.closePath(); break;
      case 'square': ctx.rect(x - r * 0.75, y - r * 0.75, r * 1.5, r * 1.5); break;
      case 'bar': ctx.rect(x - r, y - r * 0.5, r * 2, r); break;
      case 'drop': ctx.arc(x, y, r * 0.8, 0, 7); break;
      case 'ring': ctx.arc(x, y, r * 0.85, 0, 7); ctx.moveTo(x + r * 0.35, y); ctx.arc(x, y, r * 0.35, 0, 7, true); break;
      case 'gear':
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, q = i % 2 ? r * 0.7 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
        ctx.closePath(); break;
      default: ctx.moveTo(x - r, y + r * 0.2); ctx.lineTo(x - r * 0.4, y - r * 0.8); ctx.lineTo(x + r * 0.5, y - r * 0.7); ctx.lineTo(x + r, y + r * 0.1); ctx.lineTo(x + r * 0.3, y + r * 0.8); ctx.lineTo(x - r * 0.6, y + r * 0.8); ctx.closePath();
    }
    ctx.fill(); ctx.stroke();
  },

  itemSprite(key, r) {
    const id = 'i' + key + r;
    let c = this.cache.get(id);
    if (!c) {
      const s = Math.ceil(r * 4.4);
      c = this.canvas(s, s);
      this.item(c.getContext('2d'), key, s / 2, s / 2, r, true);
      this.cache.set(id, c);
    }
    return c;
  },

  // ---------------- drawing helpers ----------------
  rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); },
  circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); },
  lines(g, a) { g.beginPath(); for (const s of a) { g.moveTo(s[0], s[1]); for (let i = 2; i < s.length; i += 2) g.lineTo(s[i], s[i + 1]); } g.stroke(); },
  gear(g, x, y, r, n, a) {
    g.beginPath();
    for (let i = 0; i < n * 4; i++) { const t = a + (i / (n * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.78; g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); }
    g.closePath();
  },

  // the shared base: a dark plate with a thin bright edge
  plate(g, w, h, col, tier) {
    const m = 0.08, r = 0.28;
    g.fillStyle = 'rgba(0,0,0,0.35)'; this.rr(g, m + 0.06, m + 0.1, w - 2 * m, h - 2 * m, r); g.fill();
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, INK.plate2); gr.addColorStop(1, INK.plate);
    g.fillStyle = gr; this.rr(g, m, m, w - 2 * m, h - 2 * m, r); g.fill();
    g.strokeStyle = U.mix(col, '#5d6f94', 0.35); g.lineWidth = 0.07; g.stroke();
    if (tier > 1) { g.strokeStyle = U.rgba(col, 0.55); g.lineWidth = 0.04; this.rr(g, m + 0.13, m + 0.13, w - 2 * m - 0.26, h - 2 * m - 0.26, r * 0.7); g.stroke(); }
    for (let i = 1; i < tier; i++) { g.fillStyle = col; this.circle(g, w - 0.34 - (i - 1) * 0.24, 0.34, 0.075); g.fill(); }
  },

  // ---------------- buildings ----------------
  // t: animation phase in turns, on: running. Static art has t = 0.
  machine(g, type, w, h, tier, rot) {
    const d = MACHINES[type], col = CAT_COLOR[d.cat] || INK.edge, cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const fn = this.kinds[d.art || type];
    if (fn) fn.call(this, g, w, h, cx, cy, R, col, tier, rot || 0);
    else { this.plate(g, w, h, col, tier); g.strokeStyle = col; g.lineWidth = 0.08; this.circle(g, cx, cy, R * 0.5); g.stroke(); }
  },

  kinds: {
    hub(g, w, h, cx, cy, R, col, tier) {
      g.strokeStyle = '#51618a'; g.lineWidth = 0.22;
      Art.lines(g, [[0.5, 0.5, w - 0.5, h - 0.5], [w - 0.5, 0.5, 0.5, h - 0.5]]);
      for (const [x, y] of [[0.5, 0.5], [w - 0.5, 0.5], [0.5, h - 0.5], [w - 0.5, h - 0.5]]) { g.fillStyle = INK.plate2; Art.circle(g, x, y, 0.38); g.fill(); g.strokeStyle = INK.edge; g.lineWidth = 0.07; g.stroke(); }
      const gr = g.createRadialGradient(cx - 0.4, cy - 0.5, 0.2, cx, cy, R * 0.85);
      gr.addColorStop(0, '#3a4a72'); gr.addColorStop(1, '#161d30');
      g.fillStyle = gr; Art.circle(g, cx, cy, R * 0.82); g.fill();
      g.strokeStyle = '#c9d8f5'; g.lineWidth = 0.09; g.stroke();
      g.strokeStyle = '#6f83ad'; g.lineWidth = 0.05; Art.circle(g, cx, cy, R * 0.6); g.stroke();
      g.strokeStyle = '#c9d8f5'; g.lineWidth = 0.13;
      Art.lines(g, [[cx - 0.4, cy - 0.5, cx - 0.4, cy + 0.5], [cx + 0.4, cy - 0.5, cx + 0.4, cy + 0.5], [cx - 0.4, cy, cx + 0.4, cy]]);
      for (let i = 1; i < tier; i++) { g.fillStyle = INK.good; Art.circle(g, cx - 0.2 + (i - 1) * 0.4, cy + 1.05, 0.1); g.fill(); }
    },
    mine(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, R * 0.72); g.fill();
      g.strokeStyle = U.rgba(col, 0.6); g.lineWidth = 0.05; g.stroke();
    },
    drill(g, w, h, cx, cy, R, col, tier) { Art.kinds.mine(g, w, h, cx, cy, R, '#a9e4ff', tier); },
    smelter(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.08;
      g.beginPath(); g.moveTo(cx - 0.85, cy - 0.7); g.lineTo(cx + 0.85, cy - 0.7); g.lineTo(cx + 0.55, cy + 0.75); g.lineTo(cx - 0.55, cy + 0.75); g.closePath(); g.fill(); g.stroke();
      const gr = g.createLinearGradient(0, cy - 0.3, 0, cy + 0.7); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(1, '#e2571f');
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 0.7, cy - 0.25); g.lineTo(cx + 0.7, cy - 0.25); g.lineTo(cx + 0.48, cy + 0.65); g.lineTo(cx - 0.48, cy + 0.65); g.closePath(); g.fill();
    },
    refinery(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.strokeStyle = col; g.lineWidth = 0.08; g.fillStyle = INK.dark;
      Art.rr(g, cx - 0.95, cy - 0.85, 0.75, 1.7, 0.36); g.fill(); g.stroke();
      Art.rr(g, cx + 0.2, cy - 0.45, 0.75, 1.3, 0.36); g.fill(); g.stroke();
      Art.lines(g, [[cx - 0.2, cy + 0.4, cx + 0.2, cy + 0.4], [cx - 0.2, cy - 0.6, cx + 0.57, cy - 0.6, cx + 0.57, cy - 0.45]]);
      g.fillStyle = '#a9e4ff'; Art.rr(g, cx - 0.82, cy + 0.05, 0.49, 0.66, 0.22); g.fill();
      g.fillStyle = '#8dffa8'; Art.rr(g, cx + 0.33, cy + 0.15, 0.49, 0.56, 0.22); g.fill();
    },
    fabricator(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, R * 0.74); g.fill();
    },
    chipfab(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.strokeStyle = '#45e0a0'; g.lineWidth = 0.07;
      const s = 0.72, a = [];
      for (let i = -1; i <= 1; i++) { a.push([cx + i * 0.42, cy - s - 0.3, cx + i * 0.42, cy - s], [cx + i * 0.42, cy + s, cx + i * 0.42, cy + s + 0.3], [cx - s * 1.2 - 0.35, cy + i * 0.42, cx - s * 1.2, cy + i * 0.42], [cx + s * 1.2, cy + i * 0.42, cx + s * 1.2 + 0.35, cy + i * 0.42]); }
      Art.lines(g, a);
      g.fillStyle = INK.dark; Art.rr(g, cx - s * 1.2, cy - s, s * 2.4, s * 2, 0.14); g.fill(); g.stroke();
      g.fillStyle = 'rgba(69,224,160,0.25)'; Art.rr(g, cx - 0.42, cy - 0.34, 0.84, 0.68, 0.08); g.fill();
    },
    solar(g, w, h, cx, cy, R, col, tier) {
      const m = 0.1;
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(m + 0.05, m + 0.1, w - 2 * m, h - 2 * m);
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2b4c9b'); gr.addColorStop(0.5, '#1b2f6b'); gr.addColorStop(1, '#27479a');
      g.fillStyle = gr; g.fillRect(m, m, w - 2 * m, h - 2 * m);
      g.strokeStyle = 'rgba(160,196,255,0.35)'; g.lineWidth = 0.035;
      const a = []; for (let i = 1; i < 6; i++) { const x = m + (w - 2 * m) * i / 6, y = m + (h - 2 * m) * i / 6; a.push([x, m, x, h - m], [m, y, w - m, y]); }
      Art.lines(g, a);
      g.strokeStyle = tier > 1 ? '#ffe9a8' : '#8fa9dd'; g.lineWidth = 0.08; g.strokeRect(m, m, w - 2 * m, h - 2 * m);
      for (let i = 1; i < tier; i++) { g.fillStyle = '#ffe9a8'; Art.circle(g, w - 0.34 - (i - 1) * 0.24, 0.34, 0.075); g.fill(); }
    },
    fission(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, R * 0.75); g.fill(); g.strokeStyle = col; g.lineWidth = 0.09; g.stroke();
      g.fillStyle = U.rgba(col, 0.85);
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; g.beginPath(); g.arc(cx, cy, R * 0.6, a - 0.5, a + 0.5); g.arc(cx, cy, R * 0.24, a + 0.5, a - 0.5, true); g.closePath(); g.fill(); }
      Art.circle(g, cx, cy, R * 0.13); g.fill();
    },
    pylon(g, w, h, cx, cy, R, col) {
      g.strokeStyle = '#cdbf74'; g.lineWidth = 0.08 * w;
      Art.lines(g, [[cx - R * 0.7, cy - R * 0.7, cx + R * 0.7, cy + R * 0.7], [cx + R * 0.7, cy - R * 0.7, cx - R * 0.7, cy + R * 0.7]]);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, R * 0.5); g.fill(); g.strokeStyle = col; g.stroke();
      g.fillStyle = col; Art.circle(g, cx, cy, R * 0.22); g.fill();
    },
    pylon2(g, w, h, cx, cy, R, col, t) {
      Art.kinds.pylon(g, w, h, cx, cy, R, col, t);
      g.strokeStyle = U.rgba(col, 0.5); g.lineWidth = 0.06; g.strokeRect(0.2, 0.2, w - 0.4, h - 0.4);
    },
    lab(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.strokeStyle = col; g.lineWidth = 0.08; g.fillStyle = INK.dark;
      g.beginPath(); g.moveTo(cx - 0.28, cy - 0.95); g.lineTo(cx - 0.28, cy - 0.3); g.lineTo(cx - 0.85, cy + 0.65); g.quadraticCurveTo(cx - 0.9, cy + 0.9, cx - 0.6, cy + 0.9); g.lineTo(cx + 0.6, cy + 0.9); g.quadraticCurveTo(cx + 0.9, cy + 0.9, cx + 0.85, cy + 0.65); g.lineTo(cx + 0.28, cy - 0.3); g.lineTo(cx + 0.28, cy - 0.95); g.fill(); g.stroke();
      Art.lines(g, [[cx - 0.42, cy - 0.95, cx + 0.42, cy - 0.95]]);
      g.fillStyle = U.rgba(col, 0.75); g.beginPath(); g.moveTo(cx - 0.52, cy + 0.25); g.lineTo(cx + 0.52, cy + 0.25); g.lineTo(cx + 0.76, cy + 0.7); g.quadraticCurveTo(cx + 0.78, cy + 0.8, cx + 0.6, cy + 0.8); g.lineTo(cx - 0.6, cy + 0.8); g.quadraticCurveTo(cx - 0.78, cy + 0.8, cx - 0.76, cy + 0.7); g.closePath(); g.fill();
    },
    station(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.strokeStyle = U.rgba(col, 0.7); g.lineWidth = 0.06;
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Art.lines(g, [[cx + x * 1.05, cy + y * 0.6, cx + x * 1.05, cy + y * 1.05, cx + x * 0.6, cy + y * 1.05]]);
    },
    depot(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = '#29406b'; g.strokeStyle = U.rgba(col, 0.6); g.lineWidth = 0.05;
      for (let i = 0; i < 4; i++) for (const j of [0, 3]) { Art.rr(g, 0.38 + i * 0.83, 0.42 + j * 0.8, 0.72, 0.74, 0.08); g.fill(); g.stroke(); }
    },
    radiator(g, w, h, cx, cy, R, col, tier) {
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0.16, 0.2, w - 0.24, h - 0.24);
      const v = h >= w, L = v ? h : w, W = v ? w : h, n = Math.round(L / 0.42);
      g.save(); if (!v) { g.translate(w, 0); g.rotate(Math.PI / 2); }
      g.fillStyle = '#2a1d24'; g.fillRect(0.12, 0.12, W - 0.24, L - 0.24);
      const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#5a2c2c'); gr.addColorStop(0.5, '#c25a3a'); gr.addColorStop(1, '#5a2c2c');
      g.strokeStyle = gr; g.lineWidth = 0.17; const a = []; for (let i = 0; i < n; i++) { const y = 0.34 + i * (L - 0.68) / (n - 1); a.push([0.24, y, W - 0.24, y]); } Art.lines(g, a);
      g.strokeStyle = '#9fb0d0'; g.lineWidth = 0.13; Art.lines(g, [[W / 2, 0.2, W / 2, L - 0.2]]);
      g.strokeStyle = '#7f95bd'; g.lineWidth = 0.06; g.strokeRect(0.12, 0.12, W - 0.24, L - 0.24);
      for (let i = 1; i < tier; i++) { g.fillStyle = '#ffd6c8'; Art.circle(g, W - 0.3, 0.3 + (i - 1) * 0.24, 0.08); g.fill(); }
      g.restore();
    },
    sradiator(g, w, h, cx, cy, R, col, tier) { Art.kinds.radiator(g, w, h, cx, cy, R, col, tier); },
    replicator(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.strokeStyle = U.rgba(col, 0.4); g.lineWidth = 0.05; const a = []; for (let i = 1; i < 5; i++) a.push([0.4, i, w - 0.4, i], [i, 0.4, i, h - 0.4]); Art.lines(g, a);
      for (const [x, y, k] of [[1.25, 1.25, 1], [w - 1.25, h - 1.25, 0.55]]) { g.fillStyle = INK.dark; g.strokeStyle = U.rgba(col, k); g.lineWidth = 0.09; Art.rr(g, x - 0.62, y - 0.62, 1.24, 1.24, 0.12); g.fill(); g.stroke(); Art.circle(g, x, y, 0.3); g.stroke(); }
      g.strokeStyle = col; g.lineWidth = 0.1; Art.lines(g, [[2.05, 2.05, w - 2.15, h - 2.15], [w - 2.15, h - 2.6, w - 2.15, h - 2.15, w - 2.6, h - 2.15]]);
    },
    mill(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.strokeStyle = '#7f9fb0'; g.lineWidth = 0.07;
      const a = []; for (let i = -3; i <= 3; i++) { a.push([cx + i * 0.3 - 0.35, cy - 0.85, cx + i * 0.3 + 0.35, cy + 0.85], [cx + i * 0.3 + 0.35, cy - 0.85, cx + i * 0.3 - 0.35, cy + 0.85]); }
      g.save(); Art.circle(g, cx, cy, R * 0.68); g.fillStyle = INK.dark; g.fill(); g.clip(); Art.lines(g, a); g.restore();
      g.strokeStyle = col; g.lineWidth = 0.08; Art.circle(g, cx, cy, R * 0.68); g.stroke();
    },
    pad(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = '#0c111d'; Art.circle(g, cx, cy, R * 0.8); g.fill();
      g.strokeStyle = U.rgba(col, 0.8); g.lineWidth = 0.08; g.setLineDash([0.4, 0.24]); Art.circle(g, cx, cy, R * 0.8); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#dfe9ff'; Art.circle(g, cx, cy, 0.62); g.fill();
      g.fillStyle = '#9fb0d0'; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a - 0.3) * 0.6, cy + Math.sin(a - 0.3) * 0.6); g.lineTo(cx + Math.cos(a) * 1.1, cy + Math.sin(a) * 1.1); g.lineTo(cx + Math.cos(a + 0.3) * 0.6, cy + Math.sin(a + 0.3) * 0.6); g.closePath(); g.fill(); }
      g.fillStyle = '#5b6a8c'; Art.circle(g, cx, cy, 0.28); g.fill();
    },
    driver(g, w, h, cx, cy, R, col, tier, rot) {
      Art.plate(g, w, h, col, tier);
      const L = Math.max(w, h), v = h >= w;
      g.save(); g.translate(cx, cy); if (!v) g.rotate(Math.PI / 2); if (rot === 2 || rot === 3) g.rotate(Math.PI);
      g.fillStyle = INK.dark; g.fillRect(-0.42, -L / 2 + 0.3, 0.84, L - 0.6);
      g.strokeStyle = '#4deaff'; g.lineWidth = 0.14;
      for (let y = -L / 2 + 0.7; y < L / 2 - 0.3; y += 0.62) Art.lines(g, [[-0.85, y, 0.85, y]]);
      g.strokeStyle = '#dfe9ff'; g.lineWidth = 0.08; Art.lines(g, [[-0.42, -L / 2 + 0.3, -0.42, L / 2 - 0.3], [0.42, -L / 2 + 0.3, 0.42, L / 2 - 0.3]]);
      g.fillStyle = col; g.beginPath(); g.moveTo(0, -L / 2 + 0.25); g.lineTo(-0.3, -L / 2 + 0.75); g.lineTo(0.3, -L / 2 + 0.75); g.closePath(); g.fill();
      g.restore();
    },
    catcher(g, w, h, cx, cy, R, col, tier) {
      g.strokeStyle = '#51618a'; g.lineWidth = 0.16; Art.lines(g, [[0.3, 0.3, w - 0.3, h - 0.3], [w - 0.3, 0.3, 0.3, h - 0.3]]);
      g.fillStyle = INK.plate; Art.circle(g, cx, cy, R * 0.92); g.fill(); g.strokeStyle = col; g.lineWidth = 0.1; g.stroke();
      g.strokeStyle = U.rgba(col, 0.45); g.lineWidth = 0.05;
      for (const q of [0.72, 0.5, 0.28]) { Art.circle(g, cx, cy, R * q); g.stroke(); }
      const a = []; for (let i = 0; i < 8; i++) a.push([cx, cy, cx + Math.cos(i * Math.PI / 4) * R * 0.9, cy + Math.sin(i * Math.PI / 4) * R * 0.9]); Art.lines(g, a);
      for (let i = 1; i < tier; i++) { g.fillStyle = col; Art.circle(g, w - 0.3 - (i - 1) * 0.24, 0.25, 0.08); g.fill(); }
    },
    elevator(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, R * 0.7); g.fill(); g.strokeStyle = col; g.lineWidth = 0.08; g.stroke();
      g.strokeStyle = '#7f9fb0'; g.lineWidth = 0.1; Art.lines(g, [[0.45, 0.45, cx, cy], [w - 0.45, 0.45, cx, cy], [0.45, h - 0.45, cx, cy], [w - 0.45, h - 0.45, cx, cy]]);
      g.fillStyle = '#ffffff'; Art.circle(g, cx, cy, 0.2); g.fill();
      g.fillStyle = col; g.beginPath(); g.moveTo(cx - 0.3, cy - 0.45); g.lineTo(cx, cy - 0.95); g.lineTo(cx + 0.3, cy - 0.45); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(cx - 0.3, cy + 0.45); g.lineTo(cx, cy + 0.95); g.lineTo(cx + 0.3, cy + 0.45); g.closePath(); g.fill();
    },
    dock(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.08;
      Art.rr(g, cx - 0.62, 0.35, 1.24, h - 0.7, 0.3); g.fill(); g.stroke();
      for (const y of [0.95, cy, h - 0.95]) for (const x of [-1, 1]) { g.fillStyle = '#29406b'; Art.rr(g, cx + x * 1.12 - 0.36, y - 0.26, 0.72, 0.52, 0.1); g.fill(); g.stroke(); }
    },
    foilmill(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; Art.rr(g, 0.4, 0.4, w - 0.8, h - 0.8, 0.2); g.fill();
      g.fillStyle = '#fff6d0'; g.beginPath(); g.moveTo(cx - 0.7, cy - 0.55); g.lineTo(cx + 0.75, cy + 0.35); g.lineTo(cx + 0.75, cy + 0.62); g.lineTo(cx - 0.7, cy - 0.28); g.closePath(); g.fill();
      for (const [x, y] of [[-0.7, -0.4], [0.75, 0.48]]) { g.fillStyle = '#2c3a5c'; g.strokeStyle = col; g.lineWidth = 0.08; Art.circle(g, cx + x, cy + y, 0.36); g.fill(); g.stroke(); }
    },
    separator(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.08; Art.rr(g, 0.5, 0.5, w - 1, h - 1, 0.7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,163,205,0.8)'; Art.rr(g, 0.7, 0.75, w / 2 - 0.85, h - 1.5, 0.35); g.fill();
      g.fillStyle = 'rgba(255,229,138,0.8)'; Art.rr(g, cx + 0.15, 0.75, w / 2 - 0.85, h - 1.5, 0.35); g.fill();
    },
    yard(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.strokeStyle = U.rgba(col, 0.55); g.lineWidth = 0.08; Art.lines(g, [[0.5, 0.75, w - 0.5, 0.75], [0.5, h - 0.75, w - 0.5, h - 0.75], [1.1, 0.75, 1.1, h - 0.75], [w - 1.1, 0.75, w - 1.1, h - 0.75]]);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, 1.05); g.fill(); g.strokeStyle = '#ff6b88'; g.lineWidth = 0.22; Art.circle(g, cx, cy, 0.78); g.stroke();
      g.fillStyle = '#ffd6de'; Art.circle(g, cx, cy, 0.28); g.fill();
    },
    fusion(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, R * 0.8); g.fill();
      g.strokeStyle = '#8f7bff'; g.lineWidth = 0.42; Art.circle(g, cx, cy, R * 0.52); g.stroke();
      g.strokeStyle = '#4deaff'; g.lineWidth = 0.12; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; Art.lines(g, [[cx + Math.cos(a) * R * 0.32, cy + Math.sin(a) * R * 0.32, cx + Math.cos(a) * R * 0.74, cy + Math.sin(a) * R * 0.74]]); }
    },
    receiver(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = '#1b2f6b'; Art.circle(g, cx, cy, R * 0.82); g.fill(); g.strokeStyle = col; g.lineWidth = 0.09; g.stroke();
      g.strokeStyle = 'rgba(160,196,255,0.5)'; g.lineWidth = 0.05; for (const q of [0.6, 0.4, 0.2]) { Art.circle(g, cx, cy, R * q); g.stroke(); }
      g.strokeStyle = col; g.lineWidth = 0.09; Art.lines(g, [[cx, cy, cx + R * 0.55, cy - R * 0.55]]); g.fillStyle = col; Art.circle(g, cx + R * 0.55, cy - R * 0.55, 0.18); g.fill();
    },
    launcher(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.09; g.beginPath(); g.moveTo(cx - 1.2, h - 0.5); g.lineTo(cx - 0.5, 0.6); g.lineTo(cx + 0.5, 0.6); g.lineTo(cx + 1.2, h - 0.5); g.closePath(); g.fill(); g.stroke();
      for (let i = 0; i < 3; i++) { const y = h - 1 - i * 1.25, k = 0.62 - i * 0.12; g.fillStyle = '#fff6d0'; g.beginPath(); for (let v = 0; v < 6; v++) g.lineTo(cx + Math.cos(v * Math.PI / 3) * k, y + Math.sin(v * Math.PI / 3) * k * 0.7); g.closePath(); g.fill(); }
    },
    mirror(g, w, h, cx, cy, R, col, tier) {
      g.strokeStyle = '#51618a'; g.lineWidth = 0.12; Art.lines(g, [[0.4, cy, w - 0.4, cy], [cx, 0.4, cx, h - 0.4]]);
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(0.5, '#b79f63'); gr.addColorStop(1, '#fff2bd');
      g.fillStyle = gr; Art.rr(g, 0.25, cy - 0.6, w - 0.5, 1.2, 0.55); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.06; g.stroke();
      g.fillStyle = INK.plate2; g.strokeStyle = col; Art.circle(g, cx, cy, 0.55); g.fill(); g.stroke();
      for (let i = 1; i < tier; i++) { g.fillStyle = col; Art.circle(g, cx - 0.2 + (i - 1) * 0.4, cy, 0.12); g.fill(); }
    },
    intake(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = '#1c0e08'; Art.circle(g, cx, cy, R * 0.82); g.fill();
      const gr = g.createRadialGradient(cx, cy, 0.1, cx, cy, R * 0.7); gr.addColorStop(0, '#ffe0b0'); gr.addColorStop(0.5, '#ff8a47'); gr.addColorStop(1, 'rgba(180,60,20,0)');
      g.fillStyle = gr; Art.circle(g, cx, cy, R * 0.7); g.fill();
      g.strokeStyle = col; g.lineWidth = 0.13; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.3; g.beginPath(); g.arc(cx, cy, R * 0.82, a, a + 1); g.stroke(); }
    },
    sreceiver(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, '#fff0b8', tier);
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(0.35, '#d99a3a'); gr.addColorStop(1, '#3a2a18');
      g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(cx + Math.cos(i * Math.PI / 4 + 0.39) * R * 0.86, cy + Math.sin(i * Math.PI / 4 + 0.39) * R * 0.86); g.closePath(); g.fill();
      g.strokeStyle = '#fff0b8'; g.lineWidth = 0.08; g.stroke();
      const a = []; for (let i = 0; i < 8; i++) a.push([cx, cy, cx + Math.cos(i * Math.PI / 4 + 0.39) * R * 0.86, cy + Math.sin(i * Math.PI / 4 + 0.39) * R * 0.86]); g.lineWidth = 0.05; Art.lines(g, a);
    },
    sreactor(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; Art.circle(g, cx, cy, R * 0.86); g.fill();
      g.strokeStyle = '#4deaff'; g.lineWidth = 0.2; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; Art.lines(g, [[cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62, cx + Math.cos(a) * R * 0.82, cy + Math.sin(a) * R * 0.82]]); }
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.55); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, '#ffe58a'); gr.addColorStop(1, '#a34a1c');
      g.fillStyle = gr; Art.circle(g, cx, cy, R * 0.5); g.fill();
    },
    // engines are drawn with the exhaust to the north and turned to face away from the Sun
    polarjet(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.12;
      const L = Math.max(w, h) / 2 - 0.5, W = Math.min(w, h) / 2 - 0.4;
      g.save(); g.translate(cx, cy);
      g.beginPath(); g.moveTo(-W, -L); g.quadraticCurveTo(-0.3, 0, -W * 0.8, L); g.lineTo(W * 0.8, L); g.quadraticCurveTo(0.3, 0, W, -L); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#4deaff'; for (const y of [-0.55, 0, 0.55]) Art.lines(g, [[-W * 0.62, y * L, W * 0.62, y * L]]);
      g.restore();
    },
    // the tug's jet points down, at the Sun and just past it
    startug(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      g.save(); g.translate(cx, cy);
      g.fillStyle = '#2c3a5c'; g.strokeStyle = '#7f95bd'; g.lineWidth = 0.1;
      for (const x of [-2.1, -0.7, 0.7, 2.1]) { Art.rr(g, x - 0.58, -h / 2 + 0.55, 1.16, 2, 0.2); g.fill(); g.stroke(); }
      g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.13;
      g.beginPath(); g.moveTo(-0.7, -0.6); g.lineTo(0.7, -0.6); g.quadraticCurveTo(0.6, 1.2, 1.9, h / 2 - 0.55); g.lineTo(-1.9, h / 2 - 0.55); g.quadraticCurveTo(-0.6, 1.2, -0.7, -0.6); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#4deaff'; for (const y of [0.1, 0.8, 1.5]) Art.lines(g, [[-0.62 - y * 0.35, y, 0.62 + y * 0.35, y]]);
      g.fillStyle = '#ffe58a'; Art.circle(g, 0, -0.45, 0.42); g.fill();
      g.restore();
    },
    scoop(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      const v = h > w; g.save(); g.translate(cx, cy); if (v) g.rotate(Math.PI / 2);
      g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.1;
      g.beginPath(); g.moveTo(-2.1, -1); g.lineTo(-0.3, -0.45); g.lineTo(-0.3, 0.45); g.lineTo(-2.1, 1); g.closePath(); g.fill(); g.stroke();
      for (const [x, c] of [[0.65, 'rgba(255,163,205,0.85)'], [1.65, 'rgba(255,229,138,0.85)']]) { g.fillStyle = c; Art.circle(g, x, 0, 0.45); g.fill(); g.stroke(); }
      g.restore();
    },
    twinjet(g, w, h, cx, cy, R, col, tier) {
      Art.plate(g, w, h, col, tier);
      const L = h / 2 - 0.5, W = w / 2 - 0.7;
      g.save(); g.translate(cx, cy);
      for (const q of [-1, 1]) { g.fillStyle = INK.dark; g.strokeStyle = col; g.lineWidth = 0.12; g.beginPath(); g.moveTo(-W, q * L); g.quadraticCurveTo(-0.5, q * L * 0.5, -0.8, q * 0.7); g.lineTo(0.8, q * 0.7); g.quadraticCurveTo(0.5, q * L * 0.5, W, q * L); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = '#2a3550'; Art.circle(g, 0, 0, 1.25); g.fill(); g.strokeStyle = '#4deaff'; g.lineWidth = 0.18; g.stroke();
      g.fillStyle = '#ffe58a'; Art.circle(g, 0, 0, 0.5); g.fill();
      g.restore();
    },
  },

  // moving pieces, drawn on top of the cached picture while zoomed in
  moving(g, e, t) {
    const w = e.w, h = e.h, cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2;
    const fn = this.movers[e.d.mover || e.d.art || e.type];
    if (fn) { g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, e, t, cx, cy, R); }
  },
  movers: {
    mine(g, e, t, cx, cy, R) {
      const c = ITEMS[e.dig] ? ITEMS[e.dig].color : INK.edge;
      g.save(); g.translate(cx, cy); g.rotate(t * 1.6);
      g.strokeStyle = '#c8d3e8'; g.lineWidth = 0.1; Art.gear(g, 0, 0, R * 0.6, 8, 0); g.stroke();
      g.strokeStyle = c; g.lineWidth = 0.12;
      for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); Art.lines(g, [[0.15, 0, R * 0.42, 0.12]]); }
      g.fillStyle = c; Art.circle(g, 0, 0, 0.14); g.fill();
      g.restore();
    },
    drill(g, e, t, cx, cy, R) { Art.movers.mine(g, e, t, cx, cy, R); },
    fabricator(g, e, t, cx, cy, R) {
      g.fillStyle = '#2c3a5c'; g.strokeStyle = '#8fc7ff'; g.lineWidth = 0.07;
      Art.gear(g, cx - 0.28, cy - 0.12, 0.62, 8, t * 1.2); g.fill(); g.stroke();
      Art.gear(g, cx + 0.5, cy + 0.42, 0.4, 6, -t * 1.6 + 0.3); g.fill(); g.stroke();
      g.fillStyle = INK.dark; Art.circle(g, cx - 0.28, cy - 0.12, 0.16); g.fill(); Art.circle(g, cx + 0.5, cy + 0.42, 0.1); g.fill();
    },
    smelter(g, e, t, cx, cy) {
      if (e.speed < 0.05 || !e.active) { g.fillStyle = 'rgba(13,18,32,0.6)'; g.beginPath(); g.moveTo(cx - 0.7, cy - 0.25); g.lineTo(cx + 0.7, cy - 0.25); g.lineTo(cx + 0.48, cy + 0.65); g.lineTo(cx - 0.48, cy + 0.65); g.closePath(); g.fill(); return; }
      const p = 0.5 + 0.5 * Math.sin(t * 5);
      g.fillStyle = `rgba(255,190,110,${0.12 + 0.14 * p})`; Art.circle(g, cx, cy + 0.15, 1.15); g.fill();
    },
    chipfab(g, e, t, cx, cy) {
      if (!e.active) return;
      const x = Math.sin(t * 2.4) * 0.6;
      g.strokeStyle = '#b8ffe0'; g.lineWidth = 0.05; Art.lines(g, [[cx + x, cy - 0.55, cx + x, cy + 0.55]]);
    },
    lab(g, e, t, cx, cy) {
      if (!e.active) return;
      g.fillStyle = 'rgba(230,220,255,0.9)';
      for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; Art.circle(g, cx - 0.25 + i * 0.25, cy + 0.7 - p * 0.9, 0.07 * (1 - p * 0.5)); g.fill(); }
    },
    mill(g, e, t, cx, cy, R) {
      if (!e.active) return;
      g.strokeStyle = '#cfe6f2'; g.lineWidth = 0.09; g.beginPath(); g.arc(cx, cy, R * 0.68, t * 2, t * 2 + 1.1); g.stroke();
    },
    yard(g, e, t, cx, cy) { if (!e.active) return; g.strokeStyle = '#ffd6de'; g.lineWidth = 0.1; g.beginPath(); g.arc(cx, cy, 0.78, t * 1.5, t * 1.5 + 1.6); g.stroke(); },
    fusion(g, e, t, cx, cy, R) { if (e.out <= 0) return; g.strokeStyle = `rgba(230,220,255,${0.6 + 0.3 * Math.sin(t * 7)})`; g.lineWidth = 0.2; Art.circle(g, cx, cy, R * 0.52); g.stroke(); },
    launcher(g, e, t, cx) { if (!e.active) return; const p = (t * 0.6) % 1; g.fillStyle = `rgba(255,255,255,${1 - p})`; Art.circle(g, cx, e.h - 0.8 - p * (e.h + 1), 0.28 * (1 - p * 0.6)); g.fill(); },
    intake(g, e, t, cx, cy, R) { if (e.st !== 'run') return; for (let i = 0; i < 5; i++) { const p = (t * 0.7 + i / 5) % 1, a = i * 2.4 + t * 0.3; g.fillStyle = `rgba(255,214,150,${0.8 * p})`; Art.circle(g, cx + Math.cos(a) * R * 0.75 * (1 - p), cy + Math.sin(a) * R * 0.75 * (1 - p), 0.14); g.fill(); } },
    sreactor(g, e, t, cx, cy, R) { if (e.out <= 0) return; g.fillStyle = `rgba(255,240,190,${0.16 + 0.1 * Math.sin(t * 4)})`; Art.circle(g, cx, cy, R * 0.8); g.fill(); },
    driver(g, e, t, cx, cy) {
      const L = Math.max(e.w, e.h), v = e.h >= e.w, run = e.map && e.map.sim && e.map.sim.tickNo - (e.busy || -99) < 12;
      if (!run) return;
      const p = (t * 1.8) % 1, y = L / 2 - 0.5 - (L - 1) * p * p;
      g.save(); g.translate(cx, cy); if (!v) g.rotate(Math.PI / 2); if (e.rot === 2 || e.rot === 3) g.rotate(Math.PI);
      g.fillStyle = '#ffffff'; Art.rr(g, -0.24, y - 0.35, 0.48, 0.7, 0.2); g.fill();
      g.fillStyle = `rgba(77,234,255,${0.6 * (1 - p)})`; g.fillRect(-0.85, y - 0.1, 1.7, 0.2);
      g.restore();
    },
    radiator(g, e) { if (!e.load) return; g.fillStyle = `rgba(255,130,70,${0.5 * e.load})`; g.fillRect(0.14, 0.14, e.w - 0.28, e.h - 0.28); },
    sradiator(g, e) { Art.movers.radiator(g, e); },
    replicator(g, e, t) {
      const p = e.active ? (t * 0.5) % 1 : 0, x = e.active ? 1.25 + (e.w - 2.5) * U.smooth(p) : 1.25;
      g.strokeStyle = '#efe8ff'; g.lineWidth = 0.12; Art.lines(g, [[0.35, x, e.w - 0.35, x]]);
      g.fillStyle = '#efe8ff'; Art.circle(g, x, x, 0.17); g.fill();
    },
    scoop(g, e, t, cx, cy) { if (!e.active) return; const v = e.h > e.w; g.save(); g.translate(cx, cy); if (v) g.rotate(Math.PI / 2); g.strokeStyle = 'rgba(255,225,190,0.7)'; g.lineWidth = 0.07; for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1, x = -2.1 + q * 1.8, k = 0.95 - q * 0.55; Art.lines(g, [[x, -k, x, k]]); } g.restore(); },
    fission(g, e, t, cx, cy, R) {
      if (e.out <= 0) return;
      g.strokeStyle = `rgba(150,220,255,${0.35 + 0.2 * Math.sin(t * 3)})`; g.lineWidth = 0.1; Art.circle(g, cx, cy, R * 0.67); g.stroke();
    },
  },

  // cached building picture at a given scale (device px per tile)
  sprite(type, w, h, tier, rot, u) {
    const id = `${type}|${w}|${h}|${tier}|${rot}|${u}`;
    let c = this.cache.get(id);
    if (!c) {
      const pad = 0.25;
      c = this.canvas((w + pad * 2) * u, (h + pad * 2) * u);
      const g = c.getContext('2d');
      g.scale(u, u); g.translate(pad, pad);
      this.machine(g, type, w, h, tier, rot);
      c.pad = pad;
      this.cache.set(id, c);
    }
    return c;
  },

  // ---------------- icons for the interface ----------------
  icons: new Map(),
  models: {}, // pictures of the 3D models, once they exist
  icon(kind, key, size) {
    size = size || 40;
    if (kind === 'machine' && this.models[key]) return this.models[key];
    const id = kind + key + size;
    let url = this.icons.get(id);
    if (url) return url;
    const c = this.canvas(size * 2, size * 2), g = c.getContext('2d');
    if (kind === 'item') this.item(g, key, size, size, size * 0.62, false);
    else {
      const [w, h] = MACHINES[key].size, s = size * 2 / (Math.max(w, h) + 0.2);
      g.translate(size, size); g.scale(s, s); g.translate(-w / 2, -h / 2);
      this.machine(g, key, w, h, 1, 0);
      this.moving(g, { w, h, d: MACHINES[key], type: key, dig: (MACHINES[key].extract || [])[0], speed: 1, active: true, out: 1, util: 1 }, 0.15);
    }
    url = c.toDataURL();
    this.icons.set(id, url);
    return url;
  },
  img(kind, key, size, cls) { return `<img class="ic ${cls || ''}" src="${this.icon(kind, key, size)}" width="${size}" height="${size}" alt="">`; },
};
