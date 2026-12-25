// Drawing: colors, paper, print texture, engraved bodies and icons.
(function (root) {
  const LL = root.LL;
  const C = LL.C = {
    deep: '#07284f', blue: '#0c3767', mid: '#144a82', pale: '#7fa6c9',
    line: '#e9f1f4', dim: 'rgba(233,241,244,0.62)', faint: 'rgba(233,241,244,0.26)', ghost: '#a9c8e0',
    paper: '#eef1ea', paper2: '#dfe5e0', ink: '#103a6c', ink2: '#48688d', rule: '#b9c6cc',
    light: '#ffd447', lightInk: '#8a6200', danger: '#ff6a45', dangerInk: '#b4300f', good: '#bfe8c8', goodInk: '#1c6b45'
  };
  LL.FONT = '"National Park", "Trebuchet MS", sans-serif';
  const font = LL.font = LL.font || ((size, w) => (w || 400) + ' ' + size + 'px ' + LL.FONT); // the picture tool sets its own
  let mk = LL.makeCanvas = LL.makeCanvas || function (w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  LL.text = function (g, s, x, y, size, color, o) {
    o = o || {}; g.font = font(size, o.w); g.fillStyle = color; g.textAlign = o.a || 'left'; g.textBaseline = o.b || 'alphabetic'; g.fillText(s, x, y);
  };
  LL.width = function (g, s, size, w) { g.font = font(size, w); return g.measureText(s).width; };
  // Clock digits in equal cells, so that a running clock does not shake.
  LL.digits = function (g, s, x, y, size, color, w) {
    g.font = font(size, w || 600); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const cell = size * 0.6; let cx = x;
    for (const ch of s) { const d = /\d/.test(ch), k = d ? cell : ch === ':' ? size * 0.32 : g.measureText(ch).width; g.fillText(ch, cx + k / 2, y); cx += k; }
    return cx - x;
  };
  const wrapCache = new Map();
  LL.wrap = function (g, s, width, size, w) {
    const key = size + '|' + (w || 400) + '|' + Math.round(width) + '|' + s; let r = wrapCache.get(key); if (r) return r;
    g.font = font(size, w); r = [];
    for (const para of s.split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (line && g.measureText(t).width > width) { r.push(line); line = word; } else line = t; } r.push(line); }
    if (wrapCache.size > 600) wrapCache.clear(); wrapCache.set(key, r); return r;
  };
  LL.clearText = () => wrapCache.clear();
  LL.para = function (g, s, x, y, width, size, color, o) { // returns the y after the text
    o = o || {}; const lh = o.lh || size * 1.45, L = LL.wrap(g, s, width, size, o.w);
    for (const l of L) { LL.text(g, l, o.a === 'center' ? x + width / 2 : x, y, size, color, o); y += lh; }
    return y;
  };
  LL.paraH = (g, s, width, size, o) => LL.wrap(g, s, width, size, o && o.w).length * ((o && o.lh) || size * 1.45);

  // ---- textures
  function noiseTile(n, seed, amp, fibers, light) {
    const c = mk(n, n), g = c.getContext('2d'), r = LL.rng(seed), d = g.createImageData(n, n);
    const low = []; const m = 16; for (let i = 0; i < m * m; i++) low.push(r());
    const lo = (x, y) => { const fx = x / n * m, fy = y / n * m, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, q = (a, b) => low[(a % m) + (b % m) * m]; const s = t => t * t * (3 - 2 * t); return LL.lerp(LL.lerp(q(ix, iy), q(ix + 1, iy), s(u)), LL.lerp(q(ix, iy + 1), q(ix + 1, iy + 1), s(u)), s(v)); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const k = (lo(x, y) - 0.5) * 0.55 + (r() - 0.5) * 0.9, i = (y * n + x) * 4, a = Math.abs(k) * amp * 255, w = k > 0 === light ? 255 : 0;
      d.data[i] = w ? 235 : 0; d.data[i + 1] = w ? 245 : 20; d.data[i + 2] = w ? 255 : 50; d.data[i + 3] = a;
    }
    g.putImageData(d, 0, 0);
    g.lineWidth = 0.6;
    for (let i = 0; i < fibers; i++) { const x = r() * n, y = r() * n, a = r() * 6.3, l = 5 + r() * 16; g.strokeStyle = 'rgba(' + (light ? '225,238,248,' : '30,60,90,') + (0.04 + r() * 0.08) + ')'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 4, y + Math.sin(a) * l * 0.5 + r() * 4, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return c;
  }
  let tiles = null;
  LL.tiles = () => tiles || (tiles = { blue: noiseTile(384, 7, 0.085, 240, true), paper: noiseTile(256, 11, 0.045, 160, false) });
  let bgc = null, bgk = '';
  LL.blueprint = function (W, H) { // full sheet of print, cached for each size
    const k = W + 'x' + H; if (bgk === k) return bgc;
    const c = mk(Math.max(1, W), Math.max(1, H)), g = c.getContext('2d');
    const gr = g.createRadialGradient(W * 0.5, H * 0.45, H * 0.1, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.62);
    gr.addColorStop(0, '#11447b'); gr.addColorStop(0.55, C.blue); gr.addColorStop(1, C.deep);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = g.createPattern(LL.tiles().blue, 'repeat'); g.fillRect(0, 0, W, H);
    bgc = c; bgk = k; return c;
  };
  // A sheet of white paper with a blue area that was put on with a brush.
  let shc = null, shk = '';
  LL.brushed = function (W, H, box) {
    const k = [W, H, box.x, box.y, box.w, box.h].map(Math.round).join(); if (shk === k) return shc;
    const c = mk(W, H), g = c.getContext('2d'), r = LL.rng(42);
    g.fillStyle = C.paper; g.fillRect(0, 0, W, H); g.fillStyle = g.createPattern(LL.tiles().paper, 'repeat'); g.fillRect(0, 0, W, H);
    const m = mk(W, H), q = m.getContext('2d'), u = H / 720; // brush mask, one thin row at a time
    const curve = (n, seed) => { const v = [], z = LL.rng(seed); for (let i = 0; i < 400; i++) v.push(z() * 2 - 1); return t => { const p = t / n, i = Math.floor(p), f = p - i, k = f * f * (3 - 2 * f); return v[i % 400] * (1 - k) + v[(i + 1) % 400] * k; }; };
    const La = curve(70 * u, 1), Lb = curve(13 * u, 2), Lc = curve(3 * u, 3), Ra = curve(60 * u, 4), Rb = curve(11 * u, 5), Rc = curve(3 * u, 6);
    q.fillStyle = '#000'; for (let y = 0; y < box.h; y++) { const x0 = box.x + (La(y) * 13 + Lb(y) * 7 + Lc(y) * 3) * u, x1 = box.x + box.w + (Ra(y) * 16 + Rb(y) * 9 + Rc(y) * 3) * u; q.fillRect(x0, box.y + y, x1 - x0, 1); }
    const top = curve(260 * u, 7), top2 = curve(24 * u, 8), bot = curve(300 * u, 9), bot2 = curve(28 * u, 10);
    q.globalCompositeOperation = 'destination-out'; for (let x = 0; x < W; x++) { const a = (6 + top(x) * 5 + top2(x) * 1.6) * u, b = (6 + bot(x) * 5 + bot2(x) * 1.6) * u; q.fillRect(x, box.y - 2, 1.2, a + 2); q.fillRect(x, box.y + box.h - b, 1.2, b + 4); }
    const streak = (x, y, l, w, al) => { const gr = q.createLinearGradient(x, 0, x + l, 0); gr.addColorStop(0, 'rgba(0,0,0,' + al + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(Math.min(x, x + l), y, Math.abs(l), w); };
    for (let i = 0; i < 90; i++) { const left = r() < 0.5, y = box.y + r() * box.h; streak(left ? box.x - 18 * u : box.x + box.w + 24 * u, y, (left ? 1 : -1) * (30 + r() * 110) * u, (0.8 + r() * 1.8) * u, 0.35 + r() * 0.55); } // dry bristles leave paper
    q.globalCompositeOperation = 'source-over'; for (let i = 0; i < 46; i++) { const left = r() < 0.5, y = box.y + (0.03 + r() * 0.94) * box.h; streak(left ? box.x + 4 : box.x + box.w - 4, y, (left ? -1 : 1) * (14 + r() * 34) * u, (0.7 + r() * 1.4) * u, 0.5 + r() * 0.4); }
    q.globalCompositeOperation = 'source-in'; q.drawImage(LL.blueprint(W, H), 0, 0);
    g.drawImage(m, 0, 0); shc = c; shk = k; return c;
  };
  // Paper card.
  let pat = null, patFor = null;
  LL.card = function (g, x, y, w, h, o) {
    o = o || {};
    g.save(); g.shadowColor = 'rgba(2,16,36,0.45)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.fillStyle = o.fill || C.paper; g.fillRect(x, y, w, h); g.restore();
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); if (patFor !== g) { patFor = g; pat = g.createPattern(LL.tiles().paper, 'repeat'); } g.fillStyle = pat; g.fillRect(0, 0, w, h); g.restore();
  };

  // ---- engraved bodies. All are symbols: at true scale they would be invisible.
  function hatch(g, r, step, a, k) { // parallel lines, clipped to the current path
    const c = Math.cos(a), s = Math.sin(a); g.beginPath();
    for (let d = -r; d <= r; d += step) { const from = k === undefined ? -r : k * r + Math.abs(d) * 0.2; g.moveTo(c * from - s * d, s * from + c * d); g.lineTo(c * r - s * d, s * r + c * d); }
    g.stroke();
  }
  const cache = {}, TAU2 = Math.PI * 2;
  function sprite(kind, r, sc, sun) {
    const key = kind + '|' + Math.round(r * 4) + '|' + sc + '|' + Math.round(sun * 12); if (cache[key]) return cache[key];
    const pad = r * 2.6 + 6, c = mk(Math.ceil(pad * 2 * sc), Math.ceil(pad * 2 * sc)), g = c.getContext('2d'); g.scale(sc, sc); g.translate(pad, pad);
    paintBody(g, kind, r, sun); c.pad = pad; return cache[key] = c;
  }
  function paintBody(g, kind, r, sun) {
    const rnd = LL.rng(kind.length * 77 + 3); g.strokeStyle = C.line; g.lineWidth = Math.max(0.8, r * 0.07); g.lineCap = 'round';
    if (kind === 'sun') {
      g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,240,180,0.9)';
      for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, l = i % 4 === 0 ? 0.95 : i % 2 ? 0.35 : 0.6; g.lineWidth = i % 4 === 0 ? 1.2 : 0.7; g.beginPath(); g.moveTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18); g.lineTo(Math.cos(a) * r * (1.25 + l), Math.sin(a) * r * (1.25 + l)); g.stroke(); }
      return;
    }
    if (kind === 'site') { g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.stroke(); g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45); g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); } g.stroke(); g.fillStyle = C.line; g.beginPath(); g.arc(0, 0, 1.6, 0, 7); g.fill(); return; }
    if (kind === 'saturn') { g.save(); g.rotate(-0.35); g.scale(1, 0.32); g.lineWidth = 1.1; for (const q of [1.5, 1.72, 1.86, 2.15]) { g.beginPath(); g.arc(0, 0, r * q, Math.PI, 0); g.stroke(); } g.restore(); }
    const lump = []; for (let i = 0; i < 11; i++) lump.push((0.78 + rnd() * 0.34) * (1 + 0.12 * Math.cos(4 * Math.PI * i / 11)));
    const outline = () => { g.beginPath(); if (kind === 'rock') { lump.forEach((q, i) => { const a = i / 11 * TAU2; i ? g.lineTo(Math.cos(a) * q * r, Math.sin(a) * q * r) : g.moveTo(q * r, 0); }); g.closePath(); } else g.arc(0, 0, r, 0, TAU2); };
    outline();
    g.fillStyle = '#1a5490'; g.fill(); g.save(); g.clip();
    g.lineWidth = Math.max(0.6, r * 0.05);
    if (kind === 'jupiter' || kind === 'saturn') { g.save(); g.rotate(kind === 'saturn' ? -0.35 : -0.05); for (const [y, h, al] of [[-0.62, 0.12, 0.5], [-0.3, 0.2, 0.8], [0.12, 0.1, 0.45], [0.3, 0.2, 0.7], [0.68, 0.14, 0.4]]) { g.fillStyle = 'rgba(233,241,244,' + al * 0.5 + ')'; g.fillRect(-r, y * r, r * 2, h * r); } if (kind === 'jupiter') { g.fillStyle = C.line; g.beginPath(); g.ellipse(r * 0.35, r * 0.4, r * 0.2, r * 0.11, 0, 0, 7); g.fill(); } g.restore(); }
    if (kind === 'mars') { g.fillStyle = 'rgba(233,241,244,0.75)'; g.beginPath(); g.ellipse(0, -r, r * 0.5, r * 0.25, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(233,241,244,0.28)'; g.beginPath(); g.ellipse(-r * 0.1, r * 0.15, r * 0.6, r * 0.2, 0.3, 0, 7); g.fill(); }
    if (kind === 'neptune' || kind === 'uranus') { g.strokeStyle = 'rgba(233,241,244,0.5)'; g.save(); g.rotate(kind === 'uranus' ? 1.4 : -0.3); for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(0, i * r * 0.36, r, r * 0.16, 0, 0, Math.PI); g.stroke(); } g.restore(); }
    if (kind === 'rock') { g.strokeStyle = 'rgba(233,241,244,0.7)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse((rnd() - 0.5) * r, (rnd() - 0.5) * r, r * 0.2, r * 0.14, rnd() * 3, 0, 7); g.stroke(); } }
    g.strokeStyle = 'rgba(4,28,60,0.85)'; g.lineWidth = Math.max(0.9, r * 0.09); hatch(g, r * 1.1, Math.max(1.8, r * 0.17), sun + Math.PI, 0.05); // night side
    g.restore(); g.strokeStyle = C.line; g.lineWidth = Math.max(1.1, r * 0.07); outline(); g.stroke();
    if (kind === 'saturn') { g.save(); g.rotate(-0.35); g.scale(1, 0.32); g.lineWidth = 1.1; for (const q of [1.5, 1.72, 1.86, 2.15]) { g.beginPath(); g.arc(0, 0, r * q, 0, Math.PI); g.stroke(); } g.restore(); }
    if (kind === 'uranus') { g.save(); g.rotate(1.2); g.scale(1, 0.25); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r * 1.7, 0, 7); g.stroke(); g.restore(); }
  }
  LL.body = function (g, kind, x, y, r, sunAngle, sc) { const s = sprite(kind, r, sc || 1, kind === 'sun' || kind === 'site' ? 0 : sunAngle || 0); g.drawImage(s, x - s.pad, y - s.pad, s.pad * 2, s.pad * 2); };

  // ---- ship icons, pointing along +x. o.ghost draws an outline only.
  LL.icon = function (g, kind, x, y, r, ang, o) {
    o = o || {}; g.save(); g.translate(x, y); g.rotate(ang || 0); g.lineWidth = o.lw || 1.5; g.lineJoin = 'round'; g.lineCap = 'round';
    const col = o.color || C.line, fill = o.fill || '#1a5490'; g.strokeStyle = col; g.fillStyle = fill; if (o.ghost) g.setLineDash([3, 3]);
    const P = (pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] * r, p[1] * r) : g.moveTo(p[0] * r, p[1] * r)); if (close !== false) g.closePath(); if (!o.ghost) g.fill(); g.stroke(); };
    if (o.burn) { g.save(); g.setLineDash([]); g.strokeStyle = C.light; g.lineWidth = 1.6; g.beginPath(); for (const q of [-0.22, 0, 0.22]) { g.moveTo(-r * 0.85, q * r); g.lineTo(-r * (1.7 + (q ? 0 : 0.6) + 0.3 * Math.sin((o.time || 0) * 30 + q * 9)), q * r * 1.5); } g.stroke(); g.restore(); }
    switch (kind) {
      case 'kestrel': P([[1.1, 0], [-0.3, 0.3], [-0.75, 0.85], [-0.6, 0.2], [-0.85, 0], [-0.6, -0.2], [-0.75, -0.85], [-0.3, -0.3]]); break;
      case 'mule': case 'tug': P([[0.8, -0.35], [0.8, 0.35], [-0.6, 0.5], [-0.9, 0.25], [-0.9, -0.25], [-0.6, -0.5]]); P([[0.8, -0.35], [1.15, -0.6]], false); P([[0.8, 0.35], [1.15, 0.6]], false); break;
      case 'heron': P([[0.35, 0.35], [-0.35, 0.35], [-0.35, -0.35], [0.35, -0.35]]); g.beginPath(); g.arc(0, 0, r * 0.95, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.95, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); break;
      case 'pod': P([[0.8, 0], [0.4, 0.65], [-0.4, 0.65], [-0.8, 0], [-0.4, -0.65], [0.4, -0.65]]); break;
      case 'seed': g.beginPath(); g.ellipse(0, 0, r * 1.05, r * 0.42, 0, 0, 7); if (!o.ghost) g.fill(); g.stroke(); g.beginPath(); g.moveTo(-r * 1.05, 0); g.quadraticCurveTo(0, r * 0.5, r * 1.05, 0); g.stroke(); break;
      case 'stone': P([[0.9, 0], [0.35, 0.6], [-0.5, 0.55], [-0.85, 0.05], [-0.45, -0.6], [0.4, -0.5]]); break;
      case 'visitor': P([[1.35, -0.5], [1.35, 0.5], [1.05, 0.62], [1.05, -0.62]]); P([[1.05, -0.16], [1.05, 0.16], [-1.3, 0.16], [-1.3, -0.16]]); for (const q of [0.55, 0, -0.55]) { g.beginPath(); g.ellipse(q * r, 0, r * 0.14, r * 0.5, 0, 0, 7); if (!o.ghost) g.fill(); g.stroke(); } break;
      default: g.beginPath(); g.arc(0, 0, r * 0.6, 0, 7); if (!o.ghost) g.fill(); g.stroke();
    }
    if (o.shield) { g.setLineDash([]); g.lineWidth = 2; g.strokeStyle = C.line; g.beginPath(); g.arc(0, 0, r * 1.55, 0, 7); g.stroke(); }
    g.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
