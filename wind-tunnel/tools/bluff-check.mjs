// Blunt bodies against published drag, based on frontal width. node tools/bluff-check.mjs
import { Section, bluffDrag } from '../src/solver.js';
const P = Math.PI, ell = (a, b, n = 80) => Array.from({ length: n }, (_, i) => [a / 2 + a / 2 * Math.cos(2 * P * i / n), b / 2 * Math.sin(2 * P * i / n)]);
const poly = v => { const o = []; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; for (let k = 0; k < 20; k++) o.push([a[0] + (b[0] - a[0]) * k / 20, a[1] + (b[1] - a[1]) * k / 20]); } return o; };
const box = (l, h) => poly([[l, h / 2], [0, h / 2], [0, -h / 2], [l, -h / 2]]);
const half = (n = 40) => Array.from({ length: n + 1 }, (_, i) => [.5 * Math.sin(P * i / n) * 1, .5 * Math.cos(P * i / n)]);
const t = [
  ['cylinder Re 5e4', ell(1, 1), 5e4, 1.2], ['cylinder Re 1e6', ell(1, 1), 1e6, .35],
  ['ellipse 2:1 laminar', ell(1, .5), 1e5, .6], ['ellipse 2:1 turbulent', ell(1, .5), 2e6, .2], ['ellipse 4:1 laminar', ell(1, .25), 1e5, .35], ['ellipse 8:1 laminar', ell(1, .125), 1e5, .25],
  ['plate across', box(.03, 1), 1e5, 1.98], ['square', box(1, 1), 1e5, 2.1], ['box 1:2 (l/h 0.5)', box(.5, 1), 1e5, 2.5], ['box l/h 0.65', box(.65, 1), 1e5, 2.9], ['box l/h 3', box(3, 1), 1e5, 1.3],
  ['diamond', poly([[1, 0], [.5, .5], [0, 0], [.5, -.5]]), 1e5, 1.6], ['triangle, point first', poly([[.87, .5], [0, 0], [.87, -.5]]), 1e5, 1.4], ['triangle, flat first', poly([[.87, 0], [0, .5], [0, -.5]]), 1e5, 2.0],
  ['half round, flat first', half().reverse().map(([x, y]) => [x, y]), 1e5, 2.15], ['half round, round first', half().map(([x, y]) => [.5 - x, y]), 1e5, 1.15] ];
for (const [n, s, re, ref] of t) { let y0 = 9, y1 = -9; for (const q of s) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const h = y1 - y0; const S = new Section(s), r = S.at(0, re); console.log(n.padEnd(26), 'Cd', (bluffDrag(s, 0, re / h) / h).toFixed(2), 'section', (r.cd / h).toFixed(2), 'tests', ref, '  w', r.w.toFixed(2), 'cl', r.cl.toFixed(2)); }
