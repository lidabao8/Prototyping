// Plain versions of the engine, the guidance computer, and the lost tug. finale.js uses one only when equip2.js has no better model.
import { make, body, bezel, knobs, leds, vents } from './equip.js';
import { Kit, box, cyl, pipe, torus, plate, rect, ngon, lathe, row, V3 } from './geo.js';
import * as THREE from 'three';
import { C, dec } from './structure.js';
const PI = Math.PI;
export const engine = make((k, p) => {
  k.add('metal', plate(rect(1.7, 1.7, .2), [ngon(24, .5)], .12, .02), 0, 0, .06, C.steel); for (const x of [-1, 1]) for (const y of [-1, 1]) { k.add('metal', cyl(.045, .045, 1.5, 10), x * .62, y * .62, .8, C.steel, PI / 2); k.add('metal', cyl(.028, .028, 1.6, 8), x * .62, 0, .8, C.steel, PI / 2 + y * .5); k.add('metal', cyl(.028, .028, 1.6, 8), 0, x * .62, .8, C.steel, PI / 2, 0, y * .5); }
  k.add('paint', cyl(1.15, 1.02, .34, 44), 0, 0, 1.7, C.bone, PI / 2); k.add('metal', torus(1.13, .03, 44, 8), 0, 0, 1.88, C.steel); // shadow shield
  k.add('metal', cyl(.78, .78, 1.7, 40), 0, 0, 2.9, 0xaab0b6, PI / 2); for (const z of [2.1, 2.9, 3.7]) k.add('metal', torus(.8, .035, 40, 8), 0, 0, z, C.steel); k.add('metal', lathe([[.78, 0], [.66, .22], [.4, .4], [.26, .5]], 36), 0, 0, 3.74, 0x8d9298, PI / 2);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .52, x = Math.cos(a) * .94, y = Math.sin(a) * .94; k.add('metal', cyl(.05, .05, .5, 10), x * .98, y * .98, 1.98, C.steel, PI / 2); }
  k.add('metal', pipe([[.45, .45, .2], [.7, .7, 1], [1.02, .75, 1.9], [1.02, .5, 3.2], [.62, .42, 4.2], [.5, .3, 4.6]], .06, 10), 0, 0, 0, C.steel); k.add('metal', pipe([[-.45, -.45, .2], [-.7, -.7, 1], [-1.02, -.75, 1.9], [-1.02, -.5, 3.2], [-.62, -.42, 4.2], [-.5, -.3, 4.6]], .06, 10), 0, 0, 0, C.steel); k.add('paint', cyl(.24, .24, .5, 20), .98, .62, 2.5, C.blue, PI / 2); k.add('paint', cyl(.2, .2, .42, 20), -.98, -.62, 2.6, C.orange, PI / 2);
  dec(k, 'caution', .12, 0, 1.17, 1.7, -PI / 2);
  p.drums = Array.from({ length: 6 }, (_, i) => { const q = new Kit(), a = i / 6 * PI * 2 + .52; q.add('metal', cyl(.17, .17, 1.4, 20), 0, 0, 0, 0xc9ccd0, PI / 2); q.add('paint', box(.05, .3, 1.36, .02), .135, 0, 0, 0x2a2d31); q.add('paint', cyl(.18, .18, .06, 20), 0, 0, -.72, C.gold, PI / 2); q.add('paint', box(.05, .14, .02, .004), 0, .08, -.76, C.dark); return p.sub(q, Math.cos(a) * .94, Math.sin(a) * .94, 2.9); });
  const b = new Kit(), R = [[.27, 0], [.2, .18], [.3, .5], [.52, 1.0], [.76, 1.6], [.95, 2.2], [1.08, 2.8]], out = R.map(([r, y]) => [r + .035, y]); b.add('metal', lathe([...out, [1.08, 2.8], ...R.slice().reverse()], 48), 0, 0, 0, 0x8a8580, PI / 2); for (let i = 1; i < 6; i++) b.add('metal', torus(out[i + 1][0] + .01, .018, 48, 6), 0, 0, R[i + 1][1] - .05, 0x7a7672);
  const o = p.sub(b, 0, 0, 4.2); p.extra = () => { o.traverse(m => { if (m.isMesh) { p.bell = m.material = m.material.clone(); } }); }; p.exit = 7;
});
export const guidance = make((k, p) => {
  const d = body(k); k.add('paint', box(.62, 1.24, .06, .02), -.4, 0, d + .02, 0x2a2f36); bezel(k, .3, .3, d, .74, .62); knobs(k, .3, -.14, d, 6); leds(k, .3, -.24, d + .004, [0x59ff9a, 0x59ff9a, 0xffb347, 0x59ff9a, 0x59b4ff]); vents(k, .3, -.46, d, .66, 5); dec(k, 'pn', .05, -.4, -.5, d + .052); k.add('metal', torus(.27, .03, 36, 10), -.4, .22, d + .06, C.steel); p.screen = [.3, .3, d + .006, .74, .62];
  const ring = r => { const q = new Kit(); q.add('metal', torus(r, .014, 36, 8), 0, 0, 0, 0xc8a24a); for (const s of [-1, 1]) q.add('metal', cyl(.012, .012, .05, 8), s * (r + .015), 0, 0, C.steel, 0, 0, PI / 2); return q; };
  p.plat = new THREE.Group(); p.g1 = p.sub(ring(.22), 0, 0, 0); p.g2 = p.sub(ring(.17), 0, 0, 0); const c = ring(.12); c.add('paint', box(.11, .11, .11, .015), 0, 0, 0, C.bone); c.add('metal', cyl(.025, .03, .05, 12), 0, 0, .07, C.dark, PI / 2); p.g3 = p.sub(c, 0, 0, 0); p.extra = g => { p.plat.position.set(-.4, .22, d + .2); g.add(p.plat); p.plat.add(p.g1); p.g1.add(p.g2); p.g2.add(p.g3); };
});
export function tug(mats) {
  const k = new Kit(), S = 0x8d9297, T = -7;
  for (const x of [-.55, .55]) for (const y of [-.55, .55]) k.add('metal', cyl(.05, .05, 13, 8), x, y, .9, S, PI / 2); for (let i = 0; i < 13; i++) { const z = -5.1 + i; for (const [a, b, r] of [[0, .55, PI / 2], [0, -.55, PI / 2], [.55, 0, 0], [-.55, 0, 0]]) k.add('metal', cyl(.028, .028, 1.1, 6), a, b, z, S, 0, 0, r); if (i < 12) { const s = i % 2 ? 1 : -1; for (const y of [-.55, .55]) k.add('metal', cyl(.022, .022, 1.48, 6), 0, y, z + .5, S, PI / 2, 0, s * .74); for (const x of [-.55, .55]) k.add('metal', cyl(.022, .022, 1.48, 6), x, 0, z + .5, S, PI / 2 + s * .74); } }
  // reactor, with an opening on top where the cover sits
  k.add('metal', cyl(.92, .92, 2.0, 36), 0, -.12, T, 0x777b80, PI / 2); for (const z of [-.95, 0, .95]) k.add('metal', torus(.93, .04, 36, 8), 0, -.12, T + z, C.steel); k.add('paint', plate(rect(1.42, 1.42, .1), [rect(1.0, 1.0, .06)], .26, .02), 0, .84, T, 0x5c6166, PI / 2); k.add('paint', box(1.0, .04, 1.0, .01), 0, .74, T, 0x17191c); for (let i = 0; i < 6; i++) { const a = -.5 - i * .44; k.add('metal', cyl(.12, .12, 1.7, 14), Math.cos(a) * 1.0, -.12 + Math.sin(a) * 1.0, T, C.steel, PI / 2); }
  k.add('metal', cyl(.5, .74, .7, 30), 0, -.12, T - 1.3, 0x4a4d51, -PI / 2);
  k.add('paint', cyl(1.55, 1.3, .55, 44), 0, 0, -5.45, 0xb8b2a6, PI / 2); k.add('metal', torus(1.54, .035, 44, 8), 0, 0, -5.16, C.steel); dec(k, 'caution', .3, 0, .7, -5.735, 0, PI); // shadow shield
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { if (s > 0 && i === 3) continue; k.add('metal', box(.98, .03, 3.4, .01), s * (1.2 + i * 1.02), 0, -1.6, i % 2 ? 0x3c4044 : 0x46494d, 0, 0, s > 0 && i === 2 ? .3 : 0); for (let j = 0; j < 4; j++) k.add('metal', cyl(.02, .02, 3.3, 6), s * (.84 + i * 1.02 + j * .24), .03, -1.6, C.steel, PI / 2); } k.add('metal', cyl(.05, .05, 4.0, 8), s * 2.4, 0, -3.36, C.steel, 0, 0, PI / 2); }
  // tanks. The one at -X is torn open
  const prof = (r, l) => [[.05, 0], [r * .55, .12], [r * .85, .4], [r, .9], [r, l - .9], [r * .85, l - .4], [r * .55, l - .12], [.05, l]]; k.add('foil', lathe(prof(1.15, 4.4), 36), 1.85, 0, 1.0, 0xc9a45a, PI / 2);
  k.add('foil', lathe(prof(1.15, 4.4).slice(0, 4), 36), -1.85, 0, 1.0, 0xc9a45a, PI / 2); k.add('foil', lathe(prof(1.15, 4.4).slice(4), 36), -1.85, 0, 1.0, 0xc9a45a, PI / 2); for (let i = 0; i < 9; i++) { if (i > 3 && i < 7) continue; const a = i / 9 * PI * 2, w = 1.7; k.add('foil', box(.8, .03, w, .01), -1.85 + Math.cos(a) * (1.13 + (i % 3) * .05), Math.sin(a) * (1.13 + (i % 3) * .05), 3.2, 0xb8954f, 0, 0, a - PI / 2 + (i % 2) * .16); } k.add('metal', cyl(1.0, 1.0, 1.7, 26), -1.85, 0, 3.2, 0x24262a, PI / 2);
  for (const x of [-1, 1]) for (const z of [1.7, 4.6]) k.add('metal', cyl(.05, .05, 1.0, 8), x * .9, 0, z, C.steel, 0, 0, PI / 2);
  k.add('paint', box(1.5, 1.3, 1.5, .08), 0, 0, 6.6, 0xaaa498); k.add('metal', torus(.6, .05, 32, 8), 0, 0, 7.4, C.steel); k.add('metal', lathe([[.22, 0], [.3, .3], [.55, .9], [.62, 1.3], [.6, 1.3], [.5, .9], [.2, 0]], 30), 0, 0, 7.4, 0x5c5854, PI / 2);
  for (let i = 0; i < 4; i++) k.add('rubber', pipe([[.5, .5 - i * .1, 5.9], [.7, .7, 5.2], [.62, .6 + i * .05, 4], [.6, .58, 2]], .025, 6), 0, 0, 0, [0x1a1c1f, C.orange, 0x1a1c1f, 0xbdb8aa][i]);
  return { mesh: k.mesh(mats), parts: { reactor: V3(0, 0, T), top: .97, shield: -5.45, shieldR: 1.5, tanks: [V3(1.85, 0, 3.2), V3(-1.85, 0, 3.2)] } };
}
