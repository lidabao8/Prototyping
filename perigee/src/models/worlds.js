// Debris that only drifts at Mars and at the ice moon: a piece of a heat shield, an old probe, and a block of ice.
import * as THREE from 'three';
import { box, cyl, pipe, torus, plate, rect, V3 } from '../geo.js';
import { C, dec } from '../structure.js';
import { PROP, lump, noise3, sheet, two } from '../props.js';
const PI = Math.PI;
// A torn sector of a blunt cone. off moves it along its normal, so one shape gives the tiles, the shell, and the liner.
function sector(r0, r1, a, off, seed, n = 14, tilt = .36, cut = 1) {
  const p = [], ix = [], uv = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = i / n, f = j / n, jag = cut * (noise3(f * 9 + seed, 3, 1) - .5) * .16, r = r0 + (r1 - r0 + jag * (1 - f * .2)) * u, t = (f - .5) * a * (1 + cut * (noise3(u * 7 + seed, 8, 2) - .5) * .16), z = -r * tilt; p.push(Math.cos(t) * r - (r0 + r1) / 2 - off * tilt, Math.sin(t) * r, z + (r0 + r1) / 2 * tilt - off); uv.push(u, f); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = i * (n + 1) + j; ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
PROP.shell = (k, v = 0) => {
  const s = 3 + v * 4, a = 1.05 + (v % 2) * .35; two(k, 'paint', sector(.16, 1.0, a, .030, s), 0, 0, 0, 0x2a211c); two(k, 'metal', sector(.15, .97, a * .985, 0, s), 0, 0, 0, 0xb59a68); two(k, 'paint', sector(.18, .95, a * .96, -.022, s), 0, 0, 0, 0xcfc8b8);
  // tiles on the outside: burnt, with gaps, and some are lost
  const T = 1 - .36 * .30; for (let i = 0; i < 6; i++) { const r = .24 + i * .13, n = Math.max(2, Math.round(r * a / .125)); for (let j = 0; j < n; j++) { const h = noise3(i * 3.1 + s, j * 2.7, 4); if (h < .30) continue; const t = ((j + .5) / n - .5) * a * .93, c = .055 + h * .10 - (i < 2 ? .02 : 0); k.add('paint', box(.118, r * a / n * .90, .026, .006), Math.cos(t) * r - .58 * T - .014, Math.sin(t) * r, -r * .36 + .209 - .046, new THREE.Color(c * 1.25, c * .92, c * .74), 0, .345, t); } }
  for (const t of [-.36, .02, .37]) k.add('metal', box(.72, .022, .05, .005), .0 + (Math.cos(t) - 1) * .5, Math.sin(t) * .58, .055 - .0, 0x9aa0a8, 0, .345, t);   // ribs on the inside
  k.add('metal', torus(.62, .014, 20, 6, a * .8), -.58, 0, .038, 0x8c9199, 0, 0, -a * .4); k.add('rubber', pipe([[.05, -.25, .05], [.2, -.1, .12], [.18, .1, .05], [.3, .28, .1]], .010, 6), 0, 0, 0, C.orange);
  for (let i = 0; i < 5; i++) k.add('metal', cyl(.016, .016, .03, 8), -.28 + i * .13, .06 + (i % 2) * .1, .075 - i * .045, 0x6b7078, PI / 2);
};
PROP.probe = (k, v = 0) => {
  k.add('foil', box(.36, .40, .34, .035), 0, 0, 0, 0xd9a441); for (const x of [-1, 1]) for (const y of [-1, 1]) k.add('metal', box(.026, .42, .026, .004), x * .175, 0, y * .165, C.steel); k.add('paint', box(.28, .02, .26, .006), 0, .21, 0, C.white); for (let i = 0; i < 5; i++) k.add('metal', box(.26, .012, .012, .002), 0, .224, -.1 + i * .05, 0x9aa0a8);
  // the dish, a camera, and a broken solar panel
  { const r = .23, P = []; for (let i = 0; i <= 8; i++) P.push(new THREE.Vector2(Math.max(r * i / 8, 1e-3), .10 * (i / 8) ** 2)); two(k, 'paint', new THREE.LatheGeometry(P, 26), 0, -.24, 0, 0xe6e2d6, PI); k.add('metal', torus(r, .007, 30, 6), 0, -.34, 0, C.steel, PI / 2); for (const a of [0, 2.1, 4.2]) k.add('metal', pipe([[Math.cos(a) * r * .9, -.33, Math.sin(a) * r * .9], [0, -.44, 0]], .005, 5), 0, 0, 0, 0x8f949b); k.add('metal', cyl(.02, .014, .04, 10), 0, -.44, 0, C.graph); }
  k.add('paint', cyl(.05, .05, .16, 18), .05, .05, .24, C.graph, PI / 2); k.add('metal', torus(.05, .008, 20, 6), .05, .05, .32, C.steel); k.add('glass', cyl(.042, .042, .006, 18, .001), .05, .05, .31, 0x8fb8d8, PI / 2); k.add('paint', box(.08, .07, .1, .01), -.1, -.06, .2, C.slate);
  k.add('metal', cyl(.012, .012, .16, 8), .25, 0, 0, C.steel, 0, 0, PI / 2); const L = v % 3 ? 2 : 3; for (let i = 0; i < L; i++) { const y = i === L - 1 ? .12 : 0; k.add('rubber', box(.215, .34, .012, .002), .44 + i * .225, 0, y * .4, 0x14233f, 0, -y * 3, 0); for (let q = 0; q < 3; q++) k.add('metal', box(.20, .005, .004, .001), .44 + i * .225, -.09 + q * .09, .008 + y * .4, 0x9fb0c4, 0, -y * 3, 0); k.add('metal', box(.225, .012, .018, .002), .44 + i * .225, .172, y * .4, C.steel, 0, -y * 3, 0); }
  two(k, 'rubber', sheet(.16, .3, .05, 5 + v, 8, 6), .44 + L * .225, .02, .09, 0x14233f, 0, -.7, 0); k.add('metal', cyl(.006, .006, .62, 6), -.17, .30, -.12, C.steel, .3, 0, .5); k.add('metal', cyl(.012, .008, .22, 10), -.2, -.1, 0, 0x8f949b, 0, 0, PI / 2); dec(k, 'bar', .09, .06, -.1, .1725);
};
PROP.berg = (k, v = 0) => { k.add('ice', lump(.46, 4, .8, 1.5, 21 + v * 6, .55), 0, 0, 0, 0xcfe6f6, 0, 0, 0, 1.15, .85, 1); k.add('ice', lump(.25, 3, .8, 2, 31 + v, .55), .36, .20, .1, 0xe2f1fb); k.add('ice', lump(.2, 3, .8, 2, 41 + v, .5), -.34, -.22, .16, 0xdaedf9); k.add('ice', lump(.13, 2, .8, 2, 51 + v, .5), -.1, .36, -.12, 0xeef7fc); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = (i / 8 - .5) * .6; k.add('rock', lump(.035 + (i % 3) * .012, 1, .7, 2, i + v, .4), Math.cos(a) * .42, y, Math.sin(a) * .40, 0x6d6a66); } };
