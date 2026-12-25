// A small immediate-mode interface on the canvas. Each frame draws a control and tells if it was used.
(function (root) {
  const LL = root.LL, C = LL.C;
  const ui = LL.ui = {
    g: null, W: 0, H: 0, s: 1, time: 0, mx: -1, my: -1, down: false, press: false, release: false, right: false, wheel: 0, keys: [], held: {},
    hot: null, active: null, focus: null, showFocus: false, order: [], rects: {}, prev: {}, off: false, cursor: 'default', tip: null, blocks: [], blocked: [], scroll: {}, touch: false,
    begin(g, W, H, s, dt) {
      this.g = g; this.W = W; this.H = H; this.s = s; this.time += dt; this.dt = dt; this.order = []; this.prev = this.rects; this.rects = {}; this.off = false; this.cursor = 'default'; this.tip = null; this.blocked = this.blocks; this.blocks = []; this.hot = null;
      // Tab moves the focus
      const t = this.keys.findIndex(k => k.key === 'Tab');
      if (t >= 0 && this.last && this.last.length) { const n = this.last.length, i = this.last.indexOf(this.focus), d = this.keys[t].shift ? -1 : 1; this.focus = this.last[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n]; this.showFocus = true; }
      if (this.press) this.showFocus = false;
    },
    end() {
      this.last = this.order; if (this.focus && !this.order.includes(this.focus)) this.focus = null;
      if (this.tip && !this.touch) { const k = this.tip.text + Math.round(this.tip.x); if (k !== this.tipK) { this.tipK = k; this.tipT = this.time; } if (this.press) this.tipT = this.time + 0.8; if (this.time - this.tipT > 0.45) this.drawTip(); } else this.tipK = null;
      if (this.release) this.active = null;
      this.press = this.release = this.right = false; this.wheel = 0; this.keys = [];
    },
    key(k) { const i = this.keys.findIndex(e => !e.used && e.key.toLowerCase() === k.toLowerCase() && !e.ctrl); if (i < 0 || this.off) return false; this.keys[i].used = true; return true; },
    over(x, y, w, h) { return this.mx >= x && this.my >= y && this.mx < x + w && this.my < y + h; },
    block(x, y, w, h) { this.blocks.push([x, y, w, h]); }, // the map ignores the pointer here
    free() { return !this.blocks.concat(this.blocked).some(b => this.over(...b)); },
    // Behavior of a control. Returns true when it is used.
    hit(id, x, y, w, h, o) {
      o = o || {}; this.rects[id] = { x, y, w, h, off: !!(o.disabled || this.off) };
      if (o.disabled || this.off) return false;
      if (!o.nofocus) this.order.push(id);
      const c = this.clip; const inside = this.over(x, y, w, h) && (!c || this.over(...c));
      if (inside) { this.hot = id; this.cursor = 'pointer'; if (o.tip) this.tip = { text: o.tip, x: x + w / 2, y, h }; }
      if (inside && this.press) { this.active = id; this.focus = id; }
      let used = inside && this.release && this.active === id;
      if (this.focus === id && this.showFocus) { const k = this.keys.find(e => !e.used && (e.key === 'Enter' || e.key === ' ')); if (k) { k.used = true; used = true; } }
      if (used && !o.silent) LL.sfx && LL.sfx(o.sound || 'click');
      return used;
    },
    ring(id, x, y, w, h) { if (this.focus === id && this.showFocus) { const g = this.g; g.strokeStyle = C.light; g.lineWidth = 3; g.strokeRect(x - 3, y - 3, w + 6, h + 6); g.strokeStyle = C.ink; g.lineWidth = 1; g.strokeRect(x - 5, y - 5, w + 10, h + 10); } },
    // kinds: main (solid ink), line (outline on paper), blue (outline on print), ghost (text only)
    button(id, x, y, w, h, label, o) {
      o = o || {}; const used = this.hit(id, x, y, w, h, o), g = this.g, hot = this.hot === id && !o.disabled, act = this.active === id && hot, kind = o.kind || 'line';
      const onBlue = kind === 'blue' || kind === 'light'; let fg = onBlue ? C.line : C.ink, bg = null;
      if (kind === 'main') { fg = C.paper; bg = hot ? '#1b5597' : C.ink; } else if (kind === 'light') { bg = hot ? '#ffe27d' : C.light; fg = '#152c48'; }
      else if (o.on) { bg = onBlue ? C.line : C.ink; fg = onBlue ? C.ink : C.paper; } else if (hot) bg = onBlue ? 'rgba(233,241,244,0.16)' : 'rgba(16,58,108,0.10)';
      if (o.danger) { fg = kind === 'main' ? C.paper : C.dangerInk; if (kind === 'main') bg = hot ? '#cf4520' : C.dangerInk; }
      g.save(); if (o.disabled) g.globalAlpha = 0.4;
      const dy = act ? 1 : 0;
      if (bg) { g.fillStyle = bg; g.fillRect(x, y + dy, w, h); }
      if (kind !== 'ghost' && kind !== 'main' && kind !== 'light') { g.strokeStyle = o.danger ? C.dangerInk : onBlue ? C.dim : C.ink2; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5 + dy, w - 1, h - 1); }
      const pad = o.pad === undefined ? 12 : o.pad; let size = o.size || 15; if (label) { const room = w - (o.icon ? pad + 28 : 8); while (size > 10 && LL.width(g, label, size, 600) > room) size -= 0.5; }
      if (o.icon) { const lw = label ? LL.width(g, label, size, 600) + 8 : 0, ix = o.a === 'left' ? x + pad + 9 : x + (w - lw) / 2 + (label ? -1 : 0); LL.glyph(g, o.icon, label ? ix : x + w / 2, y + h / 2 + dy, o.iconSize || 9, fg); if (label) LL.text(g, label, ix + 15, y + h / 2 + dy + size * 0.35, size, fg, { w: 600 }); }
      else if (o.a === 'left') LL.text(g, label, x + pad, y + h / 2 + dy + size * 0.35, size, fg, { w: 600 });
      else LL.text(g, label, x + w / 2, y + h / 2 + dy + size * 0.35, size, fg, { a: 'center', w: 600 });
      if (o.hint) LL.text(g, o.hint, x + w - 8, y + h / 2 + dy + 4, 11, fg, { a: 'right' });
      g.restore(); this.ring(id, x, y, w, h); return used;
    },
    seg(id, x, y, w, h, opts, val, o) { // one choice from a row
      const n = opts.length, cw = w / n; let r = val;
      opts.forEach((p, i) => { if (this.button(id + ':' + i, x + i * cw, y, cw + 1, h, p[1], Object.assign({}, o, { on: p[0] === val, size: (o && o.size) || 13, pad: 4 }))) r = p[0]; });
      return r;
    },
    slider(id, x, y, w, val, o) { // 0..1
      this.hit(id, x - 8, y - 12, w + 16, 24, { silent: true }); const g = this.g;
      if (this.active === id && this.down) val = LL.clamp((this.mx - x) / w, 0, 1);
      if (this.focus === id && this.showFocus) for (const k of this.keys) { if (k.key === 'ArrowLeft') { val = Math.max(0, val - 0.05); k.used = true; } if (k.key === 'ArrowRight') { val = Math.min(1, val + 0.05); k.used = true; } }
      g.fillStyle = C.rule; g.fillRect(x, y - 1.5, w, 3); g.fillStyle = C.ink; g.fillRect(x, y - 1.5, w * val, 3); g.beginPath(); g.arc(x + w * val, y, 8, 0, 7); g.fill();
      this.ring(id, x - 8, y - 12, w + 16, 24); return val;
    },
    toggle(id, x, y, w, label, val, o) {
      const used = this.hit(id, x, y, w, 30), g = this.g; const sx = x + w - 42;
      LL.text(g, label, x, y + 20, 16, C.ink); g.fillStyle = val ? C.ink : C.rule; g.fillRect(sx, y + 5, 40, 20); g.fillStyle = C.paper; g.fillRect(sx + (val ? 22 : 3), y + 8, 15, 14);
      this.ring(id, x - 4, y, w + 8, 30); return used ? !val : val;
    },
    // Scroll area: call fn(y0) that draws and returns the content height.
    area(id, x, y, w, h, fn) {
      const g = this.g, st = this.scroll[id] || (this.scroll[id] = { y: 0, h: 0 });
      const max = Math.max(0, st.h - h);
      if (this.over(x, y, w, h) && !this.off && this.wheel) { st.y += this.wheel * 0.7; this.wheel = 0; }
      if (this.touch && this.active === null && this.down && this.over(x, y, w, h)) st.y -= this.dy || 0;
      if (st.to !== undefined) { st.y = st.to; st.to = undefined; }
      st.y = LL.clamp(st.y, 0, max);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const old = this.clip; this.clip = [x, y, w, h];
      st.h = fn(y - st.y); this.clip = old; g.restore();
      if (max > 0) { const th = Math.max(24, h * h / st.h), ty = y + (h - th) * (st.y / max); g.fillStyle = C.rule; g.fillRect(x + w - 4, y, 3, h); g.fillStyle = C.ink2; g.fillRect(x + w - 5, ty, 5, th); this.rects[id + ':bar'] = { x: x + w - 12, y, w: 14, h }; if (this.over(x + w - 12, y, 14, h) && this.press) this.active = id + ':bar'; if (this.active === id + ':bar' && this.down) st.y = LL.clamp((this.my - y - th / 2) / (h - th), 0, 1) * max; }
      return st;
    },
    drawTip() {
      const g = this.g, L = LL.wrap(g, this.tip.text, 260, 13), w = Math.max(...L.map(l => LL.width(g, l, 13))) + 16, h = L.length * 18 + 10;
      const x = LL.clamp(this.tip.x - w / 2, 6, this.W - w - 6); let y = this.tip.y - h - 8; if (y < 6) y = this.tip.y + this.tip.h + 8;
      g.fillStyle = '#04203f'; g.fillRect(x, y, w, h); g.strokeStyle = C.dim; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      L.forEach((l, i) => LL.text(g, l, x + 8, y + 18 + i * 18, 13, C.line));
    }
  };
  // Small line icons.
  LL.glyph = function (g, k, x, y, r, col, fill) {
    g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = col; g.lineWidth = 1.8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    const L = (...p) => { g.moveTo(p[0] * r, p[1] * r); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i] * r, p[i + 1] * r); };
    const A = (cx, cy, q, a, b) => { g.moveTo((cx + Math.cos(a) * q) * r, (cy + Math.sin(a) * q) * r); g.arc(cx * r, cy * r, q * r, a, b); };
    switch (k) {
      case 'go': L(-0.9, 0.7, 0, 0.7); L(-0.9, 0, 0.6, 0, 0.15, -0.45); L(0.6, 0, 0.15, 0.45); L(0.95, -0.6, 0.95, 0.6); break;
      case 'pass': L(-1, 0, 1, 0, 0.5, -0.5); L(1, 0, 0.5, 0.5); L(0, -0.7, 0, -0.35); L(0, 0.7, 0, 0.35); break;
      case 'catch': A(0.3, 0, 0.35, 0, 6.29); L(-1, 0.75, -0.1, 0.75); A(0.3, 0, 0.8, 1.2, 5.1); break;
      case 'ram': A(0.2, 0, 0.75, 0, 6.29); L(-1, 0, 0.2, 0); L(0.2, -0.3, 0.2, 0.3); break;
      case 'wait': A(0, 0, 0.9, 0, 6.29); L(0, -0.5, 0, 0, 0.4, 0.25); break;
      case 'shield': L(0, -1, 0.8, -0.6, 0.7, 0.35, 0, 1, -0.7, 0.35, -0.8, -0.6, 0, -1); break;
      case 'mark': A(0, 0, 0.18, 0, 6.29); A(0, 0, 0.55, -0.8, 0.8); A(0, 0, 0.55, 2.34, 3.94); A(0, 0, 0.95, -0.8, 0.8); A(0, 0, 0.95, 2.34, 3.94); break;
      case 'stop': L(-0.65, -0.65, 0.65, -0.65, 0.65, 0.65, -0.65, 0.65, -0.65, -0.65); break;
      case 'up': L(-0.6, 0.3, 0, -0.35, 0.6, 0.3); break;
      case 'down': L(-0.6, -0.3, 0, 0.35, 0.6, -0.3); break;
      case 'x': L(-0.5, -0.5, 0.5, 0.5); L(-0.5, 0.5, 0.5, -0.5); break;
      case 'pause': g.lineWidth = r * 0.45; L(-0.4, -0.6, -0.4, 0.6); L(0.4, -0.6, 0.4, 0.6); break;
      case 'play': L(-0.5, -0.75, 0.75, 0, -0.5, 0.75, -0.5, -0.75); g.fill(); break;
      case 'play2': L(-0.9, -0.65, 0, 0, -0.9, 0.65, -0.9, -0.65); L(0, -0.65, 0.9, 0, 0, 0.65, 0, -0.65); g.fill(); break;
      case 'play3': L(-1.2, -0.6, -0.45, 0, -1.2, 0.6, -1.2, -0.6); L(-0.4, -0.6, 0.35, 0, -0.4, 0.6, -0.4, -0.6); L(0.4, -0.6, 1.15, 0, 0.4, 0.6, 0.4, -0.6); g.fill(); break;
      case 'next': L(-0.8, -0.7, 0.3, 0, -0.8, 0.7, -0.8, -0.7); g.fill(); L(0.7, -0.7, 0.7, 0.7); break;
      case 'menu': L(-0.9, -0.6, 0.9, -0.6); L(-0.9, 0, 0.9, 0); L(-0.9, 0.6, 0.9, 0.6); break;
      case 'back': A(0.05, 0.1, 0.75, -2.4, 2.2); L(-0.95, -0.75, -0.5, -0.4, -0.05, -0.75); break;
      case 'star': g.lineWidth = 1.3; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.42 : 1; i ? g.lineTo(Math.cos(a) * q * r, Math.sin(a) * q * r) : g.moveTo(Math.cos(a) * q * r, Math.sin(a) * q * r); } break;
      case 'letter': L(-1, -0.65, 1, -0.65, 1, 0.65, -1, 0.65, -1, -0.65, 0, 0.15, 1, -0.65); break;
      case 'check': L(-0.6, 0.05, -0.15, 0.5, 0.65, -0.5); break;
      case 'lock': L(-0.6, -0.05, 0.6, -0.05, 0.6, 0.85, -0.6, 0.85, -0.6, -0.05); A(0, -0.1, 0.4, Math.PI, 0); break;
      case 'fit': L(-0.9, -0.4, -0.9, -0.9, -0.4, -0.9); L(0.9, -0.4, 0.9, -0.9, 0.4, -0.9); L(-0.9, 0.4, -0.9, 0.9, -0.4, 0.9); L(0.9, 0.4, 0.9, 0.9, 0.4, 0.9); break;
      case 'copy': L(-0.3, -0.8, 0.8, -0.8, 0.8, 0.4, -0.3, 0.4, -0.3, -0.8); L(-0.3, -0.3, -0.8, -0.3, -0.8, 0.8, 0.3, 0.8, 0.3, 0.4); break;
    }
    if (k === 'star' && fill) { g.closePath(); g.fill(); }
    g.stroke(); g.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
