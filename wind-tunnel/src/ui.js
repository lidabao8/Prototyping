// A small immediate-mode interface on the canvas. Widgets are drawn and tested in the same call.
import { C, ctx, box, text, width, grad, clamp, lerp, para, wrap } from './gfx.js';
export class UI {
  constructor() { this.x = -1; this.y = -1; this.down = false; this.press = false; this.release = false; this.wheel = 0; this.keys = new Set(); this.hit = []; this.typed = ''; this.hot = null; this.active = null; this.focus = null; this.order = []; this.cursor = 'default'; this.sound = () => {}; this.tip = null; this.block = false; this.kbd = false; this.zones = []; this.last = []; }
  begin() { this.order = []; this.cursor = 'default'; this.tip = null; this.zones = []; if (this.press) this.kbd = false; if (this.pressed('Tab')) { this.kbd = true; const L = this.last, i = L.indexOf(this.focus); this.focus = L.length ? L[(i + (this.keys.has('ShiftLeft') ? L.length - 1 : 1)) % L.length] : null; } }
  end() { this.last = this.order; if (this.focus && !this.order.includes(this.focus)) this.focus = null; if (!this.down) this.active = null; this.press = this.release = false; this.wheel = 0; this.hit = []; this.typed = ''; }
  pressed(k) { return this.hit.includes(k); }
  held(...k) { return k.some(q => this.keys.has(q)); }
  over(x, y, w, h) { return !this.block && this.x >= x && this.x < x + w && this.y >= y && this.y < y + h; }
  widget(id, x, y, w, h, off) {
    if (!off && !this.block) this.order.push(id); const o = this.over(x, y, w, h); this.zones.push({ id, x, y, w, h, off });
    if (o && !off) { this.cursor = 'pointer'; if (this.press) { this.active = id; this.focus = id; } }
    const key = !off && !this.block && this.kbd && this.focus === id && (this.pressed('Enter') || this.pressed('Space'));
    const click = !off && (o && this.release && this.active === id || key); if (click) this.sound('click'); return { over: o && !off, held: this.active === id && this.down, click, focus: this.kbd && this.focus === id };
  }
  ring(x, y, w, h, r = 6) { box(x - 3, y - 3, w + 6, h + 6, r + 3, null, '#0b57d0', 3); }
  button(id, label, x, y, w, h = 38, o = {}) {
    const s = this.widget(id, x, y, w, h, o.off), g = ctx(), hot = s.over || s.held, big = o.big, col = o.red ? [C.red, '#c2341f'] : o.dark ? ['#35534a', '#27403a'] : o.on ? ['#234038', '#2d4c43'] : ['#f4f7f1', '#dfe7dc'];
    g.save(); if (o.off) g.globalAlpha *= .45; const dy = s.held ? 1.5 : 0;
    if (!s.held) box(x, y + 2.5, w, h, 5, 'rgba(21,36,31,.35)'); box(x, y + dy, w, h, 5, grad(0, y, 0, y + h, [0, hot ? (o.red ? '#ea5238' : o.dark || o.on ? '#3f6156' : '#ffffff') : col[0]], [1, col[1]]), o.red ? C.redLo : C.deep, 1);
    text(label, o.left ? x + 14 : x + w / 2, y + dy + h / 2 + 1, o.size || (big ? 21 : 16), { a: o.left ? 'left' : 'center', b: 'middle', w: big ? 700 : 600, c: o.red || o.dark || o.on ? '#fff' : C.ink }); g.restore();
    if (s.focus) this.ring(x, y, w, h); if (s.over && o.tip) this.tip = o.tip; return s.click;
  }
  link(id, label, x, y, size = 16, o = {}) { const w = width(label, size, 600), s = this.widget(id, x - 4, y - size, w + 8, size * 1.45), g = ctx(); text(label, x, y, size, { w: 600, c: o.c || C.ink }); g.strokeStyle = o.c || C.ink; g.lineWidth = s.over ? 2 : 1; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + w, y + 4); g.stroke(); if (s.focus) this.ring(x - 4, y - size, w + 8, size * 1.45); return s.click; }
  tabs(id, items, value, x, y, w, h = 32, o = {}) { const n = items.length, k = w / n; let v = value; const g = ctx(); box(x, y, w, h, 5, '#6d8a7c', C.deep); items.forEach(([key, label], i) => { const s = this.widget(id + key, x + i * k, y, k, h), on = key === value; if (on) box(x + i * k + 2, y + 2, k - 4, h - 4, 4, C.plate, null); else if (s.over) box(x + i * k + 2, y + 2, k - 4, h - 4, 4, 'rgba(255,255,255,.2)'); text(label, x + i * k + k / 2, y + h / 2 + 1, o.size || 14.5, { a: 'center', b: 'middle', w: 600, c: on ? C.ink : '#fff' }); if (s.focus) this.ring(x + i * k, y, k, h); if (s.click) v = key; }); return v; }
  slider(id, v, lo, hi, x, y, w, o = {}) {
    const g = ctx(), h = o.h || 26, s = this.widget(id, x - 10, y - h / 2, w + 20, h, o.off), v0 = clamp(v, lo, hi); let r = v0; v = v0; const given = arguments[1];
    if (s.held) r = lerp(lo, hi, clamp((this.x - x) / w, 0, 1)); if (s.focus) { const st = o.step || (hi - lo) / 40; if (this.pressed('ArrowLeft')) r = v - st; if (this.pressed('ArrowRight')) r = v + st; } if (s.over && this.wheel) { r = v - Math.sign(this.wheel) * (o.step || (hi - lo) / 40); this.wheel = 0; } r = clamp(r, lo, hi); if (o.step && r !== v) r = Math.round(r / o.step) * o.step;
    box(x - 2, y - 3, w + 4, 6, 3, '#4d695d', 'rgba(21,36,31,.6)'); if (o.marks) for (const m of o.marks) { const q = x + w * (m - lo) / (hi - lo); g.fillStyle = C.soft; g.fillRect(q - .75, y + 7, 1.5, 5); }
    if (o.zone) for (const [a, b, c] of o.zone) { g.fillStyle = c; const p = x + w * clamp((a - lo) / (hi - lo), 0, 1); g.fillRect(p, y - 2, x + w * clamp((b - lo) / (hi - lo), 0, 1) - p, 4); }
    const q = x + w * clamp((r - lo) / (hi - lo), 0, 1); box(q - 8, y - 11 + 1.5, 16, 22, 4, 'rgba(21,36,31,.35)'); box(q - 8, y - 11, 16, 22, 4, grad(0, y - 11, 0, y + 11, [0, s.over || s.held ? '#fff' : '#f0f3ec'], [1, '#ccd6ca']), C.deep); g.strokeStyle = o.c || C.red; g.lineWidth = 2.5; g.beginPath(); g.moveTo(q, y - 7); g.lineTo(q, y + 7); g.stroke();
    if (s.focus) this.ring(x - 10, y - h / 2, w + 20, h); return r === v0 ? given : r;
  }
  check(id, on, label, x, y, o = {}) { const w = 46 + width(label, 16, 500), s = this.widget(id, x, y - 14, w, 28), g = ctx(); box(x, y - 10, 36, 20, 10, on ? C.ok : '#71887c', C.deep); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + (on ? 26 : 10), y, 7.5, 0, 7); g.fill(); text(label, x + 46, y + 1, 16, { b: 'middle', c: o.c }); if (s.focus) this.ring(x, y - 14, w, 28); return s.click ? !on : on; }
  tooltip(W, H) { if (!this.tip) return; const L = wrap(this.tip, 250, 14.5), w = Math.max(...L.map(l => width(l, 14.5))) + 24, h = L.length * 20 + 14, x = clamp(this.x + 14, 8, W - w - 8), y = this.y + 22 + h > H ? this.y - h - 12 : this.y + 22; box(x, y, w, h, 5, '#15241f', 'rgba(255,255,255,.25)'); para(this.tip, x + 12, y + 21, 250, 14.5, { c: '#fff', lh: 20 }); }
}
