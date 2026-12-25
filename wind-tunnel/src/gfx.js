// Colors, lettering and small drawing helpers. Everything on screen goes through here.
export const C = {
  paint: '#a9c4b4', paintHi: '#c3d8ca', paintLo: '#86a596', paintEdge: '#5e7f70', deep: '#2f4a40', ink: '#15241f', soft: '#3d574c',
  plate: '#eef2ea', plateLo: '#d5ddd2', glass: '#07141a', glass2: '#0e222a', smoke: '#e6f4f1',
  red: '#d8402a', redLo: '#a82c1b', lift: '#f6c12d', drag: '#ff7a4a', ok: '#1f8a5b', bad: '#c23b22', steel: '#74878a', white: '#ffffff', blue: '#4bb3d6',
};
export const FONT = 'NatPark, "Hanken Grotesk", system-ui, sans-serif';
let mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const setCanvasMaker = f => { mk = f; };
export const canvas = (w, h) => mk(w, h);
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const num = (v, d = 0) => { const s = Math.abs(v) < .5 * 10 ** -d ? (0).toFixed(d) : v.toFixed(d); const [a, b] = s.replace('-', '').split('.'); return (s[0] === '-' ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, ',') + (b ? '.' + b : ''); };
let g; export const use = ctx => { g = ctx; };
export const ctx = () => g;
export function font(size, weight = 500) { g.font = `${weight} ${size}px ${FONT}`; }
export function text(s, x, y, size = 16, o = {}) {
  font(size, o.w || 500); g.fillStyle = o.c || C.ink; g.textAlign = o.a || 'left'; g.textBaseline = o.b || 'alphabetic';
  if (o.alpha !== undefined) { g.save(); g.globalAlpha *= o.alpha; } g.fillText(s, x, y); if (o.alpha !== undefined) g.restore();
}
/** digits on a fixed pitch, so that moving numbers do not shake */
export function digits(s, x, y, size, o = {}) {
  font(size, o.w || 600); g.fillStyle = o.c || C.ink; g.textBaseline = o.b || 'alphabetic'; g.textAlign = 'center';
  const d = g.measureText('0').width * 1.04, wd = c => /[0-9]/.test(c) ? d : c === '−' ? d * .86 : c === ' ' ? d * .5 : g.measureText(c).width * 1.12; let W = 0; for (const c of s) W += wd(c);
  let p = o.a === 'right' ? x - W : o.a === 'center' ? x - W / 2 : x; for (const c of s) { const k = wd(c); g.fillText(c, p + k / 2, y); p += k; } return W;
}
export const width = (s, size, w = 500) => { font(size, w); return g.measureText(s).width; };
export function wrap(s, w, size, weight = 500) { font(size, weight); const out = []; for (const para of String(s).split('\n')) { let l = ''; for (const q of para.split(' ')) { const t = l ? l + ' ' + q : q; if (g.measureText(t).width > w && l) { out.push(l); l = q; } else l = t; } out.push(l); } return out; }
export function para(s, x, y, w, size = 16, o = {}) { const L = wrap(s, w, size, o.w || 500), lh = o.lh || size * 1.42; L.forEach((l, i) => text(l, x, y + i * lh, size, o)); return y + L.length * lh; }
export function rr(x, y, w, h, r = 6) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function box(x, y, w, h, r, fill, stroke, lw = 1) { rr(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
export function grad(x0, y0, x1, y1, ...st) { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => q.addColorStop(t, c)); return q; }
/** painted sheet metal */
export function panel(x, y, w, h, r = 4) {
  box(x, y, w, h, r, grad(0, y, 0, y + h, [0, C.paintHi], [.04, C.paint], [1, '#9ebaaa']), C.paintEdge);
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + r, y + 1.5); g.lineTo(x + w - r, y + 1.5); g.stroke();
}
export function screw(x, y, r = 4.5, a = .6) { g.fillStyle = '#7d9689'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(21,36,31,.55)'; g.lineWidth = 1; g.stroke(); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - Math.cos(a) * r * .65, y - Math.sin(a) * r * .65); g.lineTo(x + Math.cos(a) * r * .65, y + Math.sin(a) * r * .65); g.stroke(); }
/** engraved label plate */
export function plate(x, y, w, h, r = 3) { box(x, y, w, h, r, grad(0, y, 0, y + h, [0, '#f6f8f3'], [1, '#e3e9df']), 'rgba(47,74,64,.45)'); }
export function lamp(x, y, on, c = C.ok, r = 6) {
  g.fillStyle = on ? c : '#5b6f66'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(21,36,31,.7)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = `rgba(255,255,255,${on ? .65 : .25})`; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .3, 0, 7); g.fill();
}
/** three rivets: the marks a job has earned */
export function rivets(x, y, m, r = 6, gap = 18) { for (let i = 0; i < 3; i++) { const on = m && m[i]; g.beginPath(); g.arc(x + i * gap, y, r, 0, 7); g.fillStyle = on ? C.red : 'rgba(21,36,31,.14)'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = on ? C.redLo : 'rgba(21,36,31,.4)'; g.stroke(); if (on) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x + i * gap - r * .3, y - r * .3, r * .28, 0, 7); g.fill(); } } }
export function gauge(x, y, r, v, lo, hi, o = {}) {
  const a0 = Math.PI * .75, a1 = Math.PI * 2.25, at = q => lerp(a0, a1, clamp((q - lo) / (hi - lo), 0, 1));
  g.fillStyle = '#f3f5ef'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = C.deep; g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.stroke();
  for (const [p, q, c] of o.bands || []) { g.strokeStyle = c; g.lineWidth = r * .1; g.beginPath(); g.arc(x, y, r * .86, at(p), at(q)); g.stroke(); }
  const n = o.n || 6; for (let i = 0; i <= n * 2; i++) { const a = lerp(a0, a1, i / n / 2), k = i % 2 ? .82 : .74; g.strokeStyle = C.ink; g.lineWidth = i % 2 ? 1 : 1.8; g.beginPath(); g.moveTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); g.lineTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); g.stroke(); if (!(i % 2) && r > 34 && (!o.skip || i % (2 * o.skip) === 0)) text(num(lerp(lo, hi, i / n / 2), o.d || 0), x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56, r * .17, { a: 'center', b: 'middle', c: C.soft, w: 600 }); }
  const a = at(v); g.strokeStyle = o.c || C.red; g.lineWidth = Math.max(2, r * .055); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(a) * r * .16, y - Math.sin(a) * r * .16); g.lineTo(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); g.stroke(); g.lineCap = 'butt'; g.fillStyle = C.ink; g.beginPath(); g.arc(x, y, r * .09, 0, 7); g.fill();
  if (o.label) text(o.label, x, y + r * .4, r * .19, { a: 'center', w: 600, c: C.soft }); if (o.value) digits(o.value, x, y + r * .78, r * .24, { a: 'center', w: 700 });
}
export function path(p, close = true) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); }
/** draw a wing section: ox, oy is the nose, c the chord in pixels, al the nose-up angle */
export function section(shape, ox, oy, c, al = 0, o = {}) {
  const ca = Math.cos(al), sa = Math.sin(al), px = o.pivot ?? 0; g.beginPath(); shape.forEach(([x, y], i) => { const X = x - px, q = ox + (o.flip ? -1 : 1) * c * (X * ca + y * sa) + px * c * 0, r = oy - c * (-X * sa + y * ca) * (o.inv ? -1 : 1); i ? g.lineTo(q, r) : g.moveTo(q, r); }); g.closePath();
  if (o.fill !== null) { g.fillStyle = o.fill || C.red; g.fill(); } if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw || 1.5; g.lineJoin = 'round'; g.stroke(); }
}
