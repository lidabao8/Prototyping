// Room types: what makes each kind of pressurized cell different. Numbers and rules only; the hull pieces are in models/rooms.js.
// vol: air volume. loss: heat lost to space. sun: heat gained in sunlight. All are shares of a plain module. lamp: kW of light. hit: how often debris finds it.
// noise: how much machine noise passes. lum: strength and color of the cabin light. out: the room has a direction (the side away from the wall it was built on).
import { CROPS, AUTO } from './data.js';
export const ROOM = {
  module:     { vol: 1, loss: 1, sun: 1, lamp: .08, hit: 1, noise: 1, lum: [1, .95, .87, 11.5] },
  airlock:    { vol: 1, loss: 1, sun: 1, lamp: .08, hit: 1, noise: 1, lum: [1, .84, .64, 11.5] },
  tunnel:     { vol: .3, loss: .35, sun: .3, lamp: .03, hit: .4, noise: .7, lum: [1, .95, .87, 5.5], own: 1 },
  quarters:   { vol: 1.15, loss: .7, sun: .8, lamp: .05, hit: 1, noise: .35, lum: [1, .84, .64, 9], own: 1, fit: [['bunk', 1]], soft: .6 },
  storage:    { vol: .8, loss: .85, sun: .9, lamp: .06, hit: .9, noise: .8, lum: [1, .97, .92, 9.5], own: 1, fit: [['hold', 0]] },
  workshop:   { vol: 1, loss: 1, sun: 1, lamp: .14, hit: 1, noise: 1.2, lum: [.96, .98, 1, 14], own: 1 },
  greenhouse: { vol: 1.1, loss: 1.7, sun: 2.4, lamp: .06, hit: 1.15, noise: 1, lum: [1, .93, .82, 6.5], own: 1, clear: 1, fit: [['bed', 0], ['bed', 1]] },
  dome:       { vol: 1.15, loss: 1.35, sun: 1.3, lamp: .02, hit: 1.1, noise: .5, lum: [1, .78, .55, 2.6], own: 1, clear: 1 },
};
export const room = c => ROOM[c.type] || ROOM.module;
export const isRoom = t => !!ROOM[t]?.own;
export const WORK = { cost: .7, speed: 1.6 };                          // in a workshop: share of the material for parts made by hand, and speed of its furnaces
export const BED = { sun: 1.5, lamp: 1, yield: 1.5, load: .25 };       // a planting bed: growth in sunlight and under its lamp, harvest, and lamp power
export const HOLD = 960;                                               // items in a storage bay
export const CUP = { r: 1.62, top: 1.02, z0: 2.1, z1: 3.12 };          // the cupola: radius at the ring and at the top window, and both heights
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// Curved glass of the greenhouse: how far it stands from the center of the cell at (u, v). roof: the top face.
export const glassW = (u, v, roof) => { const a = cl(1 - (u / 1.9) ** 2, 0, 1), b = roof ? cl(1 - (v / 1.9) ** 2, 0, 1) : v < -.5 ? 1 - cl((-.5 - v) / 1.4, 0, 1) ** 2 * .9 : 1 - cl((v + .5) / 2.4, 0, 1) ** 2.4; return 1.94 + .52 * a ** .8 * b ** .8; };
// A free face has nothing beside it, so it can show its own shape. Other faces need a flat wall for what is mounted there.
export const freeFace = (h, c, d) => !h.nb(c, d) && !h.extAt(c, d);
export const glassFace = (h, c, d) => c.type === 'greenhouse' && d !== 3 && !h.open(c, d) && freeFace(h, c, d);
export const axis = c => (c.out ?? 2) >> 1;

// Why something can not be mounted on this wall, or ''. kind: rack, ext, window, shield, or decor.
export function refuse(h, c, d, kind, type) {
  const t = c.type; if (type === 'bed' && t !== 'greenhouse') return 'Planting beds need the light of a greenhouse';
  if (t === 'tunnel') return { rack: 'The tunnel is too narrow for machines', ext: 'The tunnel is too narrow to carry this. Use a truss or a module', window: 'The tunnel is too narrow for a window', shield: 'The tunnel is too small for a shield', decor: 'The tunnel is too narrow for this' }[kind];
  if (t === 'storage') { if (kind === 'rack') return 'The curved walls hold cargo. Mount machines in another room'; if (kind === 'window') return 'The curved wall can not hold a window'; if (kind === 'shield') return 'The curved wall can not hold a shield'; if (kind === 'decor') return 'Cargo nets cover this wall'; }
  if (t === 'quarters') { if (kind === 'ext') return 'The fabric hull can not carry this. Use a truss or a module'; if (kind === 'shield') return 'The fabric layers already stop most small hits'; }
  if (t === 'greenhouse') { if (kind === 'window') return 'The walls are glass already'; if (kind === 'shield') return 'It would block the sunlight'; if (kind === 'ext' && d !== 3) return 'The glass can not carry this. Use the floor side'; if (kind === 'rack' && type !== 'bed' && glassFace(h, c, d)) return 'The glass can not carry this. Planting beds fit under the windows'; if (kind === 'decor' && glassFace(h, c, d)) return 'The glass can not carry this'; if (type === 'bed' && (d === 2 || d === 3)) return 'Mount it under a window on a side wall'; }
  if (t === 'dome' && d === c.out) return kind === 'rack' || kind === 'decor' ? 'It would block the view' : 'The dome is here';
  return ''; }
export const slotOk = (type, slot) => type === 'bed' && slot > 1 ? 'Aim lower. The bed goes under the window' : '';
// Moves a puncture onto the real wall. Gives [u, v, w]: the place on the face and the distance from the center of the cell.
export function spot(h, c, d, u, v) {
  if (c.type === 'tunnel') return [cl(u, -.75, .75), cl(v, -.75, .75), 1.26];
  if (c.type === 'storage') { const cap = d >> 1 === axis(c); if (cap) { const k = Math.min(1, 1.5 / Math.max(Math.hypot(u, v), .01)); return [u * k, v * k, 1.86]; } const e = curveU(d, axis(c)); if (e) { v = cl(v, -1.25, 1.25); u = cl(u, -1.6, 1.6); return [u, v, Math.sqrt(1.94 ** 2 - v * v)]; } u = cl(u, -1.25, 1.25); v = cl(v, -1.6, 1.6); return [u, v, Math.sqrt(1.94 ** 2 - u * u)]; }
  if (glassFace(h, c, d)) { u = cl(u, -1.45, 1.45); v = cl(v, d === 2 ? -1.45 : .15, 1.45); return [u, v, glassW(u, v, d === 2) - .07]; }
  if (c.type === 'dome' && d === c.out) { const a = Math.atan2(v, u); return [Math.cos(a) * 1.76, Math.sin(a) * 1.76, 1.84]; }
  return [u, v, 1.86]; }
// true when the axis of a round room runs along the X direction of face d
export const curveU = (d, a) => a === 0 ? d > 1 : a === 2 ? d < 2 : false;
// The point p is in the cupola of a dome: the dome cell, or null.
export function cupola(h, p, C) { for (const c of h.domes || []) { const D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]][c.out], x = p.x - c.x * C, y = p.y - c.y * C, z = p.z - c.z * C, w = x * D[0] + y * D[1] + z * D[2]; if (w > 2.1 && w < CUP.z1 + .1 && x * x + y * y + z * z - w * w < 1.75 * 1.75) return c; } return null; }
export const roomSum = (cells, k) => { let s = 0; for (const c of cells) if (c.type !== 'truss') s += room(c)[k]; return s; };

// Storage and crops, for every module that works with them. A storage bay is a large locker, and a planting bed is a better hydroponic rack.
export const isStore = e => e.type === 'locker' || e.type === 'hold', isCrop = e => e.type === 'hydro' || e.type === 'bed';
export const capOf = e => e.type === 'hold' ? HOLD : AUTO.cap;
export const harvest = e => { const o = { ...CROPS[e.st.p.seed].out }; if (e.type === 'bed') for (const k in o) o[k] = Math.round(o[k] * BED.yield); return o; };
// The name of the station: 18 letters at most, and safe to put in a page.
export const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 18), nameHtml = s => cleanName(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
