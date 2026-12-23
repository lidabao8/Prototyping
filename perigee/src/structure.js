// Hull pieces. Every face piece uses a frame with +Z pointing out of the cell.
import { Kit, box, cyl, pipe, torus, ball, plate, rect, ngon, quad, lathe, row } from './geo.js';
import { DECALS } from './mats.js';
export const C = { bone: 0xe9e6de, white: 0xf0eee8, graph: 0x23272d, slate: 0x59616b, gold: 0xe0a526, blue: 0x35608f, orange: 0xc9571c, steel: 0xb9bec6, dark: 0x101214, amber: 0xffb347 };
export const dec = (k, name, h, x, y, z, rx = 0, ry = 0, rz = 0, tint = 0xffffff) => { const u = DECALS[name]; return k.add('decal', quad(h * u[4], h, u), x, y, z, tint, rx, ry, rz); };
const PI = Math.PI;
const rail = (k, x, y, z, L, vert, col = C.gold, out = -1) => { k.at(x, y, z, 0, 0, vert ? PI / 2 : 0, k => { k.add('paint', cyl(.017, .017, L, 10), 0, 0, out * .085, col, 0, 0, PI / 2); for (const s of [-1, 1]) { k.add('metal', box(.05, .035, .1, .008), s * (L / 2 - .04), 0, out * .045, C.steel); k.add('metal', box(.09, .06, .015, .005), s * (L / 2 - .04), 0, out * .004, C.steel); } }); };
const screws = (k, w, h, z, r = .013) => { for (const x of [-1, 1]) for (const y of [-1, 1]) k.add('metal', cyl(r, r, .012, 8, .003), x * w, y * h, z, 0x9a9ea5, PI / 2); };

function wallIn(kind) {
  const k = new Kit(), z0 = 1.92; k.add('paint', box(3.86, 3.86, .05), 0, 0, 2.0, C.graph);
  const S = .82, bone = kind === 'floor' ? 0x6d757e : kind === 'ceil' ? C.white : C.bone;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.at(sx * S, sy * S, z0, 0, 0, 0, k => {
    const v = kind === 'B' ? (sx + sy * 2 + 3) / 2 % 3 | 0 : kind === 'A' ? (sx * sy > 0 ? 0 : 3) : 0;
    if (kind === 'ceil' && sx * sy < 9) {
      k.add('paint', box(1.5, 1.5, .06, .02), 0, 0, .03, bone); k.add('paint', box(.5, 1.26, .05, .015), sx * .36, 0, -.005, C.slate); k.add('lamp', box(.40, 1.16, .02, .008), sx * .36, 0, -.028, 0xfff1dc);
      row(3, .34, y => k.add('metal', box(.42, .012, .02, .003), sx * .36, y, -.045, C.steel));
      for (let i = 0; i < 9; i++) k.add('paint', box(.44, .028, .03, .005), -sx * .32, (i - 4) * .075, -.012, 0x3a4048, .5); k.add('paint', box(.56, .8, .03, .012), -sx * .32, 0, .0, C.slate); screws(k, .68, .68, -.003);
      return;
    }
    if (kind === 'floor') {
      k.add('paint', box(1.5, 1.5, .06, .02), 0, 0, .03, bone); for (let i = 0; i < 7; i++) k.add('rubber', box(1.2, .07, .018, .006), 0, (i - 3) * .17, -.004, 0x22262b); screws(k, .68, .68, -.003); k.add('metal', torus(.04, .008, 12, 6, PI), .66, 0, -.002, C.steel, -PI / 2, 0, 0); return;
    }
    if (v === 0) { // equipment rack door
      k.add('paint', box(1.5, 1.5, .06, .02), 0, 0, .03, bone); k.add('paint', box(1.28, .56, .03, .014), 0, .36, -.004, 0xd6d1c3); k.add('paint', box(1.28, .56, .03, .014), 0, -.3, -.004, 0xd6d1c3);
      k.add('paint', box(.3, .07, .02, .01), 0, .10, -.02, C.slate); k.add('paint', box(.3, .07, .02, .01), 0, -.55, -.02, C.slate); screws(k, .69, .69, -.004); screws(k, .58, .22, -.018); dec(k, 'pn', .035, .38, .6, -.021, 0, PI); dec(k, 'rack', .05, -.4, -.06, -.021, 0, PI);
      for (let i = 0; i < 5; i++) k.add('rubber', box(.018, .2, .02, .005), -.5 + i * .05, .4, -.014, 0x15171a);
    } else if (v === 1) { // soft stowage
      k.add('cloth', box(1.48, 1.48, .1, .045), 0, 0, .03, 0xc9c6bb); for (const y of [-.38, .38]) { k.add('cloth', box(1.36, .66, .09, .042), 0, y, -.03, 0xd8d5ca); k.add('cloth', box(.07, .7, .02, .008), -.4, y, -.078, C.blue); k.add('cloth', box(.07, .7, .02, .008), .4, y, -.078, C.blue); for (const x of [-.4, .4]) k.add('metal', box(.09, .06, .02, .006), x, y + .12, -.088, C.steel); k.add('paint', box(.3, .14, .006, .003), 0, y + .1, -.077, C.white); dec(k, 'pn2', .035, 0, y + .1, -.0815, 0, PI); }
    } else if (v === 2) { // cable and duct bay
      k.add('paint', box(1.5, 1.5, .04, .02), 0, 0, .05, C.slate); for (let i = 0; i < 4; i++) k.add('rubber', pipe([[-.74, .5 - i * .06, 0], [-.3, .5 - i * .06, -.02], [.05, .2 - i * .06, -.02], [.74, .2 - i * .06, 0]], .02, 7), 0, 0, 0, [0x1a1c1f, C.orange, 0x1a1c1f, 0xd0ccc0][i]);
      k.add('foil', cyl(.13, .13, 1.44, 16), 0, -.45, -.03, 0xd8dadd, 0, 0, PI / 2); for (const x of [-.6, -.2, .2, .6]) k.add('metal', cyl(.14, .14, .04, 16), x, -.45, -.03, C.steel, 0, 0, PI / 2); k.add('paint', box(.36, .3, .1, .015), .45, -.02, -.0, C.bone); dec(k, 'volt', .07, .45, -.02, -.052, 0, PI);
    } else { // fabric padding
      k.add('paint', box(1.5, 1.5, .06, .02), 0, 0, .03, bone); for (const x of [-.34, .34]) for (const y of [-.34, .34]) k.add('cloth', box(.63, .63, .07, .034), x, y, -.004, 0x9fa9ae); 
      k.add('metal', cyl(.03, .03, .02, 12), 0, 0, -.01, C.steel, PI / 2);
    }
  });
  k.add('metal', box(.07, 3.5, .03, .006), 0, 0, 1.935, C.steel); k.add('metal', box(3.5, .07, .03, .006), 0, 0, 1.94, C.steel);
  if (kind === 'A' || kind === 'B') { rail(k, 0, 0, 1.925, 1.1, false); rail(k, 0, 1.25, 1.925, .6, true, C.blue); }
  if (kind === 'floor') rail(k, 0, 0, 1.925, 1.0, true, C.gold);
  return k.geos();
}
function wallOut(kind) {
  const k = new Kit(); k.add('paint', box(4.0, 4.0, .06), 0, 0, 2.09, C.graph);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.at(sx * .95, sy * .95, 2.14, 0, 0, 0, k => {
    const a = kind === 'A' ? sx * sy > 0 : sx < 0;
    if (a) { k.add('paint', box(1.84, 1.84, .06, .02), 0, 0, 0, C.white); k.add('paint', box(1.5, .7, .02, .008), 0, .42, .034, 0xe3e1da); for (const x of [-.8, 0, .8]) for (const y of [-.8, 0, .8]) if (x || y) k.add('metal', cyl(.018, .018, .02, 8, .004), x, y, .033, 0x8f949b, PI / 2); k.add('paint', box(.5, .34, .03, .01), -.5, -.4, .034, 0xcfcdc6); }
    else { for (const x of [-.46, .46]) for (const y of [-.46, .46]) k.add('foil', box(.9, .9, .1, .046), x, y, 0, kind === 'A' ? 0xe8e6e2 : 0xd9a441); for (const x of [-.46, .46]) for (const y of [-.46, .46]) k.add('metal', cyl(.03, .03, .012, 10, .003), x, y, .05, C.steel, PI / 2); }
  });
  rail(k, 0, 1.0, 2.17, 1.3, true, C.gold, 1); rail(k, 0, -1.0, 2.17, 1.3, true, C.gold, 1);
  k.add('metal', box(.1, 4.0, .05, .01), 0, 0, 2.145, C.steel); k.add('metal', box(4.0, .1, .05, .01), 0, 0, 2.145, C.steel);
  if (kind === 'A') { dec(k, 'hand', .07, .42, .3, 2.1905); dec(k, 'noStep', .08, -1.3, -.18, 2.1755); dec(k, 'target', .2, 1.4, 1.7, 2.1755); } else { dec(k, 'tri', .16, -1.4, 1.62, 2.1755); dec(k, 'pn2', .06, -.95, -.22, 2.1755); }
  return k.geos();
}
const oct = R => ngon(8, R / Math.cos(PI / 8), PI / 8);
function door() {
  const k = new Kit(); k.add('paint', plate(rect(3.9, 3.9), [oct(1.12)], .3, .02), 0, 0, 2.06, C.bone);
  k.add('paint', plate(oct(1.34), [oct(1.1)], .08, .018), 0, 0, 1.9, C.slate); k.add('cloth', plate(oct(1.17), [oct(1.04)], .2, .05, 3), 0, 0, 2.06, 0x2d3d52);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.at(Math.cos(a) * 1.235, Math.sin(a) * 1.235, 1.858, 0, 0, a, k => { k.add(i % 2 ? 'metal' : 'lamp', box(.035, i % 2 ? .3 : .62, .012, .004), 0, 0, 0, i % 2 ? C.steel : 0xffe8c8); }); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.at(sx * 1.56, sy * 1.56, 1.9, 0, 0, 0, k => { k.add('paint', box(.62, .62, .06, .02), 0, 0, 0, 0xcfcabd); k.add('paint', box(.4, .3, .06, .015), 0, sy * .06, -.04, C.slate); screws(k, .26, .26, -.034); k.add('rubber', cyl(.025, .025, .05, 10), .1, sy * .06, -.08, C.dark, PI / 2); k.add('metal', cyl(.032, .032, .03, 10), -.08, sy * .06, -.08, C.steel, PI / 2); });
  rail(k, 1.56, 0, 1.91, .7, true, C.blue); rail(k, -1.56, 0, 1.91, .7, true, C.blue); dec(k, 'hatch', .12, 0, 1.5, 1.9085, 0, PI, 0, 0x30363e); dec(k, 'pn', .035, 0, -1.5, 1.9085, 0, PI);
  return k.geos();
}
// The outer hatch rim, seen from outside.
function doorOut() {
  const k = new Kit(); k.add('paint', plate(oct(1.42), [oct(1.12)], .1, .02), 0, 0, 2.24, C.white); k.add('metal', plate(oct(1.2), [oct(1.1)], .14, .01), 0, 0, 2.26, C.steel);
  for (const s of [-1, 1]) { dec(k, 'hazard', .11, 0, s * 1.29, 2.2915); rail(k, s * 1.62, 0, 2.21, 1.5, true, C.gold, 1); k.at(s * 1.3, 1.5, 2.26, 0, 0, 0, k => { k.add('metal', cyl(.09, .11, .1, 14), 0, 0, 0, C.steel, PI / 2); k.add('lamp', cyl(.07, .07, .02, 14), 0, 0, .055, 0xffffff, PI / 2); }); }
  dec(k, 'vac', .1, 0, -1.6, 2.2105); return k.geos();
}
function leaf() { // half of the hatch, origin on the seam, extends to +X
  const k = new Kit(), h = 1.16, p = [[0, -h], [.5, -h], [h, -.5], [h, .5], [.5, h], [0, h]].map(q => ({ x: q[0], y: q[1] })), V = p.map(q => ngon(1, 0)[0].set(q.x, q.y));
  k.add('paint', plate(V, [], .1, .014), 0, 0, 0, 0xc4c6c4); for (const s of [-1, 1]) { k.add('paint', box(.8, .5, .03, .012), .52, .42, s * .055, 0xaab0b2); k.add('paint', box(.8, .5, .03, .012), .52, -.42, s * .055, 0xaab0b2); k.add('metal', box(.05, 2.2, .03, .008), .03, 0, s * .055, C.steel); dec(k, 'hazard', .09, .55, 0, s * .056 + s * .001, 0, s < 0 ? PI : 0); k.add('metal', cyl(.05, .05, .06, 14), .17, 0, s * .07, C.steel, PI / 2); k.add('glow', box(.02, .5, .008, .003), .11, .42, s * .072, 0xff9a3a); k.add('glow', box(.02, .5, .008, .003), .11, -.42, s * .072, 0xff9a3a); }
  k.add('rubber', box(.02, 2.2, .11, .006), -.004, 0, 0, C.dark); return k.geos();
}
function win() {
  const k = new Kit(), R = 1.12, c = ngon(40, R), z = 2.06; k.add('paint', plate(rect(3.9, 3.9), [c], .3, .02), 0, 0, z, C.bone);
  k.add('metal', torus(R - .005, .045, 48, 10), 0, 0, 1.9, C.steel); k.add('metal', torus(R - .03, .05, 48, 10), 0, 0, 2.2, C.steel); k.add('rubber', torus(R - .03, .035, 48, 8), 0, 0, 2.02, C.dark);
  k.add('glass', cyl(R - .02, R - .02, .02, 40, .002), 0, 0, 2.02, 0xdfeaff, PI / 2); k.add('glass', cyl(R - .02, R - .02, .02, 40, .002), 0, 0, 2.14, 0xdfeaff, PI / 2);
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; k.add('metal', cyl(.022, .022, .03, 6, .004), Math.cos(a) * 1.24, Math.sin(a) * 1.24, 1.9, 0x8f949b, PI / 2); k.add('metal', cyl(.028, .028, .04, 6, .004), Math.cos(a) * 1.26, Math.sin(a) * 1.26, 2.22, 0x8f949b, PI / 2); }
  k.add('metal', box(.05, 2.2, .05, .01), 0, 0, 2.08, 0x9298a0); k.add('metal', box(2.2, .05, .05, .01), 0, 0, 2.08, 0x9298a0);
  for (const s of [-1, 1]) rail(k, s * 1.5, 0, 1.91, 1.3, true, C.gold); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { k.add('paint', box(.56, .56, .05, .02), sx * 1.55, sy * 1.55, 1.9, 0xcfcabd); k.add('foil', box(.7, .7, .09, .04), sx * 1.52, sy * 1.52, 2.22, 0xe8e6e2); }
  k.add('paint', torus(1.42, .06, 48, 8), 0, 0, 2.22, C.white); return k.geos();
}
function frame() {
  const k = new Kit(), ax = [[0, 0, 0], [0, 0, PI / 2], [0, PI / 2, 0]];
  ax.forEach((r, i) => k.at(0, 0, 0, ...r, k => { for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    // local X runs along the edge
    const ceil = i !== 1 && (sy > 0), a = Math.atan2(sz, sy);
    k.at(0, sy * 1.83, sz * 1.83, a, 0, 0, k => { k.add('paint', box(3.62, .06, .40, .02), 0, 0, 0, i === 1 ? 0x4a525c : 0x3a414a); if (ceil) { k.add('paint', box(3.3, .05, .16, .012), 0, -.03, 0, C.slate); k.add('lamp', box(3.2, .02, .09, .006), 0, -.055, 0, 0xffe9cc); } else { k.add('metal', cyl(.022, .022, 3.4, 8), 0, -.05, .06, 0xa8adb5, 0, 0, PI / 2); k.add('rubber', cyl(.026, .026, 3.4, 8), 0, -.05, -.05, i ? 0x15171a : 0x7d2f14, 0, 0, PI / 2); row(4, 1.0, x => k.add('metal', box(.05, .05, .22, .01), x, -.045, 0, C.steel)); } });
    k.add('paint', box(4.38, .24, .24, .03), 0, sy * 2.07, sz * 2.07, 0xaeb2b4); k.at(0, sy * 2.2, sz * 2.2, a, 0, 0, k => row(5, .9, x => k.add('metal', box(.12, .02, .08, .006), x, -.088, 0, C.steel)));
  } }));
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { k.add('paint', ball(.24, 14, 10), x * 1.84, y * 1.84, z * 1.84, 0x4a525c); k.add('paint', box(.34, .34, .34, .05), x * 2.03, y * 2.03, z * 2.03, 0x8d9296); }
  return k.geos();
}
function node() {
  const k = new Kit(), a = .72, rods = (r, col) => { for (const s of [-1, 1]) for (const t of [-1, 1]) { k.add('metal', cyl(r, r, a * 2, 10), s * a, 0, t * a, col); k.add('metal', cyl(r, r, a * 2, 10), 0, s * a, t * a, col, 0, 0, PI / 2); k.add('metal', cyl(r, r, a * 2, 10), s * a, t * a, 0, col, PI / 2); } };
  rods(.05, C.steel); for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) k.add('metal', ball(.1, 14, 10), x * a, y * a, z * a, 0xc9ced6);
  for (const s of [-1, 1]) { k.add('metal', cyl(.026, .026, 1.9, 8), 0, 0, s * a, 0x9aa0a8, 0, 0, PI / 4 * s); k.add('metal', cyl(.026, .026, 1.9, 8), s * a, 0, 0, 0x9aa0a8, PI / 4 * s); }
  k.add('foil', box(.8, .8, .8, .07), 0, 0, 0, 0xd9a441); k.add('paint', box(.5, .3, .84, .02), .05, .1, 0, C.white); k.add('paint', box(.84, .4, .4, .02), 0, -.1, 0, C.slate); dec(k, 'tri', .14, .05, .1, .4215); 
  k.add('rubber', pipe([[-.4, .3, .5], [-.5, .5, .6], [-.68, .6, .3], [-.68, .6, -.6]], .022), 0, 0, 0, C.dark); return k.geos();
}
function arm() {
  const k = new Kit(), a = .72; for (const x of [-1, 1]) for (const y of [-1, 1]) { k.add('metal', cyl(.05, .05, 1.42, 10), x * a, y * a, 1.45, C.steel, PI / 2); k.add('metal', cyl(.075, .075, .08, 12), x * a, y * a, 1.6, 0xc9ced6, PI / 2); }
  for (const s of [-1, 1]) { k.add('metal', cyl(.026, .026, 2.0, 8), 0, s * a, 1.45, 0x9aa0a8, PI / 2, 0, PI / 4 * s); k.add('metal', cyl(.026, .026, 2.0, 8), s * a, 0, 1.45, 0x9aa0a8, PI / 4 * s + PI / 2); }
  k.add('metal', plate(rect(1.7, 1.7, .12), [rect(1.2, 1.2, .1)], .08, .012), 0, 0, 2.14, 0xaab0b8); for (const x of [-1, 1]) for (const y of [-1, 1]) k.add('metal', cyl(.03, .03, .04, 6), x * .73, y * .73, 2.19, 0x8f949b, PI / 2);
  k.at(-a, .1, 1.45, 0, 0, 0, k => { k.add('paint', box(.05, .3, .8, .01), 0, .2, 0, C.white); k.add('paint', cyl(.017, .017, .9, 8), -.1, -.2, 0, C.gold, PI / 2); for (const s of [-.4, .4]) k.add('metal', box(.12, .04, .04, .006), -.05, -.2, s, C.steel); });
  for (let i = 0; i < 3; i++) k.add('rubber', cyl(.024, .024, 1.4, 7), .3 + i * .055, -.66, 1.45, [C.dark, C.orange, 0xb9b4a6][i], PI / 2); return k.geos();
}
function shield() {
  const k = new Kit(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { k.add('paint', box(1.98, 1.98, .05, .018), sx * 1.02, sy * 1.02, 2.46, 0xcfd2d2); k.add('paint', box(1.7, 1.7, .02, .008), sx * 1.02, sy * 1.02, 2.488, 0xdcdedc); for (const x of [-.8, .8]) for (const y of [-.8, .8]) { k.add('metal', cyl(.028, .028, .3, 8), sx * 1.02 + x, sy * 1.02 + y, 2.31, C.steel, PI / 2); k.add('metal', cyl(.05, .05, .02, 10, .004), sx * 1.02 + x, sy * 1.02 + y, 2.5, 0x8f949b, PI / 2); } }
  k.add('paint', box(4.0, .12, .012, .004), 0, 1.6, 2.5, C.orange); return k.geos();
}
export const PIECES = { inA: () => wallIn('A'), inB: () => wallIn('B'), ceil: () => wallIn('ceil'), floor: () => wallIn('floor'), outA: () => wallOut('A'), outB: () => wallOut('B'), door, doorOut, leaf, win, frame, node, arm, shield };
// Pieces lit by cabin lights use the cabin reflections; the rest reflect Earth.
export const OUTSIDE = { outA: 1, outB: 1, doorOut: 1, node: 1, arm: 1, shield: 1 };
