// Compares the live air with published values. node tools/lbm-check.mjs
import { Air } from '../src/lbm.js';
import { naca } from '../src/shapes.js';
const circle = (cx, cy, r, n = 120) => { const p = []; for (let i = 0; i < n; i++) p.push(cx + r * Math.cos(i / n * 2 * Math.PI), cy + r * Math.sin(i / n * 2 * Math.PI)); return p; };
function run(name, nx, ny, chord, re, body, steps, smag = 0) {
  const a = new Air(nx, ny, 0.1); a.setRe(re, chord, smag); a.setBody(body(a));
  let cl = 0; const T = [], L = [], D = [];
  for (let t = 0; t < steps; t += 20) { a.step(20); const f = a.forces(); cl += .1 * (f.cl - cl); a.relaxEdge(cl, .05); if (t > steps * .5) { T.push(t); L.push(f.cl); D.push(f.cd); } }
  const mean = x => x.reduce((s, v) => s + v, 0) / x.length, ml = mean(L), md = mean(D);
  const cr = []; for (let i = 1; i < L.length; i++) if (L[i - 1] < ml && L[i] >= ml) cr.push(T[i]);
  const st = cr.length > 2 ? chord * (cr.length - 1) / (cr.at(-1) - cr[0]) / .1 : 0;
  console.log(name.padEnd(28), 'Cd', md.toFixed(4), 'Cl', ml.toFixed(3), 'Cl amp', ((Math.max(...L) - Math.min(...L)) / 2).toFixed(3), 'St', st.toFixed(3), a.ok() ? '' : 'BLEW UP');
}
const foil = (al, c) => a => { const p = naca('0012', 100), r = -al * Math.PI / 180, o = []; for (const [x, y] of p) o.push(a.cx + c * ((x - .25) * Math.cos(r) - y * Math.sin(r)), a.cy + .37 + c * ((x - .25) * Math.sin(r) + y * Math.cos(r))); return o; };
run('cylinder Re 100', 480, 280, 20, 100, a => circle(a.cx, a.cy + .3, 10), 40000);
run('cylinder Re 200', 480, 280, 20, 200, a => circle(a.cx, a.cy + .3, 10), 40000);
for (const al of [0, 4, 8, 12, 20]) run('NACA 0012 Re 1000 a=' + al, 480, 280, 80, 1000, foil(al, 80), 20000);
run('NACA 0012 Re 5000 a=0', 480, 280, 80, 5000, foil(0, 80), 20000);
