import { Section, bluffDrag } from '../src/solver.js';
import { naca } from '../src/shapes.js';
const rad = Math.PI / 180, f = (x, n = 3) => x.toFixed(n).padStart(n + 4);
const ref = { '0006': [.92, 9], '0009': [1.32, 13.4], '0012': [1.59, 16], '2412': [1.68, 16.8], '4412': [1.67, 14], '23012': [1.79, 18], '4415': [1.64, 14], '0018':[1.5,16],'4421':[1.5,16] };
for (const c of Object.keys(ref)) { const t = performance.now(), s = new Section(naca(c)), P = s.polar(6e6, -4, 22), m = P.reduce((a, b) => b.cl > a.cl ? b : a), d = P.reduce((a, b) => b.cd < a.cd ? b : a);
  console.log(c.padEnd(6), 'a0', f(s.zero() / rad, 2), 'cm0', f(s.at(0, 6e6).cm), 'slope/deg', f((s.at(4 * rad, 6e6).cl - s.at(0, 6e6).cl) / 4), 'clmax', f(m.cl, 2), 'at', m.a, 'tests', ref[c].join(' at '), ' cdmin', f(d.cd, 4), 'cl0', f(s.at(0, 6e6).cl), (performance.now() - t).toFixed(0) + 'ms'); }
for (const re of [1e5, 3e5, 1e6, 3e6]) { const s = new Section(naca('0012')), P = s.polar(re, 0, 22), m = P.reduce((a, b) => b.cl > a.cl ? b : a); console.log('0012 at Re', re, 'clmax', f(m.cl, 2), 'at', m.a, 'cd0', f(P[0].cd, 4), 'cd8', f(P[8].cd, 4)); }
if (process.argv[2]) for (const r of new Section(naca(process.argv[2])).polar(+process.argv[3] || 3e6, -6, 24, 2)) console.log(f(r.a, 0), 'cl', f(r.cl), 'cd', f(r.cd, 4), 'cm', f(r.cm), 'w', f(r.w, 2), 'sep', f(r.fu, 2), f(r.fl, 2), 'tr', r.tr.map(v => v.toFixed(2)).join(' '));
