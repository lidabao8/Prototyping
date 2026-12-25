// Machines. Rack units: +Z points into the room, 1.5 m square. Outside units: +Z points away from the hull.
import * as THREE from 'three';
import { Kit, box, cyl, pipe, torus, ball, plate, rect, ngon, quad, lathe, cap, row, V3 } from './geo.js';
import { C, dec } from './structure.js';
const PI = Math.PI;
export let M; export const setMats = m => { M = m; };
export const body = (k, col = C.bone, d = .36) => {
  k.add('paint', box(1.5, 1.5, d, .03), 0, 0, d / 2, col); for (const x of [-1, 1]) { k.add('metal', box(.06, 1.5, .06, .01), x * .72, 0, d + .015, C.steel); k.add('paint', cyl(.016, .016, .5, 8), x * .72, 0, d + .1, C.gold); for (const y of [-.23, .23]) k.add('metal', box(.03, .03, .09, .006), x * .72, y, d + .06, C.steel); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) { k.add('metal', cyl(.02, .02, .02, 8, .004), x * .64, y * .68, d + .005, 0x8f949b, PI / 2); }
  k.add('rubber', box(1.42, .05, .03, .008), 0, .73, d - .0, C.dark); return d;
};
export const vents = (k, x, y, z, w, n, s = .045) => { k.add('paint', box(w + .06, n * s + .05, .02, .008), x, y, z, 0x1c1f23); row(n, s, q => k.add('metal', box(w, .02, .02, .004), x, y + q, z + .015, 0x9ba0a8, .6)); };
export const knobs = (k, x, y, z, n, s = .09) => row(n, s, (q, i) => { k.add('metal', cyl(.026, .03, .035, 14, .005), x + q, y, z + .018, i % 3 ? 0x3a3f46 : C.steel, PI / 2); k.add('paint', box(.006, .024, .006, .002), x + q, y + .01, z + .038, C.white, 0, 0, i); });
export const leds = (k, x, y, z, cols, s = .05) => row(cols.length, s, (q, i) => k.add('glow', box(.022, .012, .008, .003), x + q, y, z, cols[i]));
function screen(g, x, y, z, w, h, rx = 0) {
  const c = document.createElement('canvas'); c.width = 384; c.height = Math.round(384 * h / w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(quad(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) })); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); return { c, t, x: c.getContext('2d'), m };
}
export const bezel = (k, x, y, z, w, h) => { k.add('paint', plate(rect(w + .09, h + .09, .02), [rect(w, h, .008)], .035, .008), x, y, z + .008, 0x1c1f23); };
const sub = (g, k, x = 0, y = 0, z = 0) => { const s = k.mesh(M); s.position.set(x, y, z); g.add(s); return s; };
export const make = fn => () => { const k = new Kit(), later = []; const p = { sub: (kk, x, y, z) => { const o = new THREE.Group(); o.add(kk.mesh(M)); later.push([o, x, y, z]); return o; }, scr: null }; fn(k, p); const g = k.mesh(M); for (const [o, x = 0, y = 0, z = 0] of later) { o.position.set(x, y, z); g.add(o); } if (p.screen) p.scr = screen(g, ...p.screen); if (p.extra) p.extra(g, p); g.userData.p = p; return g; };

export const EQUIP = {
  water: make((k, p) => {
    const d = body(k); k.add('paint', box(.62, 1.1, .1, .03), -.3, .05, d + .04, 0x2a2f36);
    k.add('metal', cyl(.25, .25, .09, 28), -.3, .5, d + .2, C.steel); k.add('metal', cyl(.25, .25, .09, 28), -.3, -.4, d + .2, C.steel); k.add('glass', cyl(.22, .22, .84, 28), -.3, .05, d + .2, 0xcfe8ff); for (let i = 0; i < 3; i++) k.add('metal', torus(.228, .01, 28, 6), -.3, -.2 + i * .25, d + .2, C.steel, PI / 2);
    k.add('glow', torus(.2, .008, 28, 6), -.3, .445, d + .2, 0x59b4ff, PI / 2);
    k.add('metal', pipe([[-.3, -.42, .2], [-.3, -.58, .2], [.0, -.6, .2], [.3, -.6, .16], [.3, -.45, .12]], .028, 10), 0, 0, d, C.steel); k.add('metal', cyl(.05, .05, .1, 14), .3, -.4, d + .1, C.steel, PI / 2); k.add('paint', cyl(.024, .036, .1, 12), .3, -.4, d + .2, C.blue, PI / 2);
    dec(k, 'h2o', .14, .34, .56, d + .003); bezel(k, .34, .3, d, .5, .32); knobs(k, .34, -.02, d, 4); leds(k, .34, -.12, d + .004, [0x59ff9a, 0x59ff9a, 0xffb347, 0x59b4ff]); vents(k, .34, -.24, d, .4, 3);
    p.screen = [.34, .3, d + .006, .5, .32]; const w = new Kit(); w.add('glass', cyl(.205, .205, .8, 24), 0, .4, 0, 0x3aa0ff); w.add('glass', cyl(.2, .2, .8, 24), 0, .4, 0, 0x3aa0ff); p.level = p.sub(w, -.3, -.35, d + .2);
    p.ice = [0, 1, 2, 3].map(i => { const q = new Kit(), g = new THREE.IcosahedronGeometry(.11, 1), a = g.attributes.position; for (let j = 0; j < a.count; j++) { const v = 1 + Math.sin(a.getX(j) * 40 + i) * .13 + Math.sin(a.getY(j) * 50) * .1; a.setXYZ(j, a.getX(j) * v, a.getY(j) * v, a.getZ(j) * v); } q.add('ice', g, 0, 0, 0, 0xd8efff); return p.sub(q, -.3 + (i % 2 - .5) * .14, -.12 + i * .15, d + .2 + (i > 1 ? .05 : -.04)); });
  }),
  o2gen: make((k, p) => {
    const d = body(k); k.add('paint', box(.8, .86, .08, .03), -.24, .16, d + .03, 0x2a2f36);
    for (const x of [-.44, -.04]) { k.add('metal', cyl(.14, .14, .08, 22), x, .5, d + .15, C.steel); k.add('metal', cyl(.14, .14, .08, 22), x, -.18, d + .15, C.steel); k.add('glass', cyl(.115, .115, .62, 22), x, .16, d + .15, 0xcfe8ff); k.add('metal', cyl(.02, .02, .56, 10), x, .16, d + .15, 0xd8a25a); k.add('glow', torus(.1, .007, 22, 6), x, -.135, d + .15, 0x59d0ff, PI / 2); }
    k.add('metal', pipe([[-.44, .54, .15], [-.44, .64, .15], [-.24, .66, .15], [.1, .66, .12], [.3, .6, .1]], .024, 10), 0, 0, d, C.steel); k.add('metal', pipe([[-.44, -.22, .15], [-.44, -.34, .15], [-.04, -.34, .15], [-.04, -.22, .15]], .024, 10), 0, 0, d, C.blue);
    vents(k, -.24, -.5, d, .7, 4); dec(k, 'o2', .18, .43, -.5, d + .003); bezel(k, .42, .3, d, .4, .34); knobs(k, .42, -.02, d, 3); leds(k, .42, -.14, d + .004, [0x59ff9a, 0x59ff9a, 0x59d0ff]);
    p.screen = [.42, .3, d + .006, .4, .34]; const bg = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 8, 6), M.glass, 56); p.extra = g => { bg.frustumCulled = false; g.add(bg); }; p.bub = bg; p.bz = d + .15;
  }),
  scrubber: make((k, p) => {
    const d = body(k); k.add('paint', plate(rect(1.02, 1.02, .1), [ngon(36, .43)], .1, .02), -.16, .12, d + .04, 0x99a5a8); k.add('metal', torus(.43, .02, 40, 8), -.16, .12, d + .09, C.steel); k.add('rubber', cyl(.42, .42, .02, 36), -.16, .12, d + .004, 0x0c0d0f, PI / 2);
    for (let i = 0; i < 4; i++) k.add('metal', torus(.1 + i * .1, .006, 36, 5), -.16, .12, d + .105, C.steel); for (let i = 0; i < 4; i++) k.add('metal', cyl(.007, .007, .86, 6), -.16, .12, d + .1, C.steel, 0, 0, i * PI / 4);
    for (let i = 0; i < 3; i++) { k.add('paint', box(.32, .3, .1, .02), .52, .44 - i * .34, d + .03, i === 1 ? C.slate : 0xd6d1c3); k.add('metal', cyl(.012, .012, .2, 8), .52, .44 - i * .34, d + .12, C.steel, 0, 0, PI / 2); }
    bezel(k, -.32, -.58, d, .5, .2); leds(k, .12, -.52, d + .004, [0x59ff9a, 0x59ff9a, 0x59ff9a, 0xffb347]); knobs(k, .3, -.62, d, 4); p.screen = [-.32, -.58, d + .006, .5, .2];
    const f = new Kit(); f.add('metal', cyl(.08, .06, .08, 18), 0, 0, .02, 0x4a5058, PI / 2); for (let i = 0; i < 7; i++) f.at(0, 0, 0, 0, 0, i / 7 * PI * 2, f => f.add('paint', box(.32, .15, .012, .005), .22, 0, 0, 0x59616b, .55)); p.fan = p.sub(f, -.16, .12, d + .05);
  }),
  recycler: make((k, p) => {
    const d = body(k); k.add('metal', cyl(.27, .27, .86, 30), -.2, .22, d + .16, 0xc6cbd3, 0, 0, PI / 2); for (const x of [-.62, .22]) k.add('paint', cyl(.3, .3, .07, 30), -.0 + x, .22, d + .16, C.blue, 0, 0, PI / 2); for (let i = 0; i < 9; i++) k.add('metal', torus(.285, .014, 30, 6), -.52 + i * .08, .22, d + .16, 0xc8854a, 0, PI / 2);
    k.add('metal', pipe([[.26, .22, .16], [.45, .22, .16], [.5, .0, .16], [.5, -.3, .14], [.2, -.4, .1], [-.5, -.4, .1]], .03, 10), 0, 0, d, C.steel); bezel(k, .5, .52, d, .32, .24); vents(k, -.3, -.55, d, .6, 3); knobs(k, .4, -.58, d, 4); dec(k, 'h2o', .1, -.55, -.24, d + .003); p.screen = [.5, .52, d + .006, .32, .24];
  }),
  sabatier: make((k, p) => {
    const d = body(k); k.add('foil', cyl(.24, .24, .9, 26), -.32, .08, d + .16, 0xd9a441); for (const y of [-.4, .56]) k.add('metal', cyl(.26, .22, .1, 26), -.32, y, d + .16, C.steel); k.add('paint', plate(rect(.2, .4, .04), [rect(.12, .32, .03)], .04, .008), -.32, .08, d + .41, 0x2a2f36); k.add('glow', box(.12, .32, .01, .003), -.32, .08, d + .4, 0xff6a1f);
    k.add('metal', pipe([[-.32, .6, .16], [-.32, .68, .16], [.1, .68, .12], [.1, .3, .1], [.45, .1, .1], [.45, -.5, .1]], .026, 10), 0, 0, d, C.steel); bezel(k, .42, .42, d, .4, .3); dec(k, 'caution', .07, -.3, -.62, d + .003); vents(k, .4, -.5, d, .4, 4); p.screen = [.42, .42, d + .006, .4, .3];
  }),
  heater: make((k, p) => {
    const d = body(k, 0xd6d1c3, .24); k.add('paint', plate(rect(1.1, .9, .08), [rect(1.0, .8, .06)], .08, .015), 0, .12, d + .03, C.slate); k.add('metal', box(1.0, .8, .02, .005), 0, .12, d, 0xd0d3d8); for (let i = 0; i < 12; i++) k.add('metal', cyl(.006, .006, .84, 6), -.46 + i * .084, .12, d + .075, C.steel);
    dec(k, 'caution', .07, .35, -.52, d + .003); knobs(k, -.4, -.52, d, 3); const c = new Kit(); row(5, .15, y => c.add('glow', cyl(.013, .013, .94, 8), 0, y, 0, 0xff5a18, 0, 0, PI / 2)); p.coil = p.sub(c, 0, .12, d + .035); p.coil.traverse(o => { if (o.isMesh) o.material = (p.cm = M.glow.clone()); });
  }),
  hydro: make((k, p) => {
    k.add('paint', box(1.5, 1.5, .06, .02), 0, 0, .03, 0xcfd2cc); for (const x of [-1, 1]) k.add('paint', box(.07, 1.5, .5, .02), x * .715, 0, .25, C.bone); for (const y of [-1, 0, 1]) k.add('paint', box(1.4, .07, .5, .02), 0, y * .715, .25, y ? C.bone : 0xb9bdb6);
    for (const y of [0, 1]) { k.add('paint', box(1.34, .05, .4, .015), 0, y * .715 - .655 + .04, .25, 0x2b3036); for (let i = 0; i < 4; i++) k.add('rubber', cyl(.09, .07, .06, 14), -.48 + i * .32, y * .715 - .64 + .08, .26, 0x15171a); k.add('metal', pipe([[-.66, y * .715 - .57, .08], [.66, y * .715 - .57, .08]], .014, 8), 0, 0, 0, C.blue); }
    for (const x of [-1, 1]) { k.add('paint', cyl(.016, .016, .5, 8), x * .715, 0, .58, C.gold); for (const y of [-.23, .23]) k.add('metal', box(.03, .03, .08, .006), x * .715, y, .54, C.steel); }
    const l = new Kit(); for (const y of [0, 1]) for (const z of [.14, .32]) l.add('glow', box(1.24, .012, .05, .004), 0, y * .715 - .05, z, 0xffb2d8); p.light = p.sub(l); p.light.traverse(o => { if (o.isMesh) o.material = (p.lm = M.glow.clone()); });
    p.plants = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const q = new Kit(), g = new THREE.PlaneGeometry(.085, .17, 2, 3); for (let n = 0; n < 11; n++) { const h = g.clone(), a = h.attributes.position; for (let v = 0; v < a.count; v++) { const t = a.getY(v) / .17 + .5, x = a.getX(v) * Math.sin(Math.min(t * 2.6 + .35, PI)) * 1.25; a.setXYZ(v, x, t * .17, -t * t * .07 + Math.abs(x) * .5); } h.computeVertexNormals(); const gr = .55 + n % 4 * .15; q.at(0, n * .013, 0, 0, n * 2.4, 0, q => q.add('leaf', h, 0, 0, .012, new THREE.Color(.13 * gr, .50 * gr, .10 * gr), .28 + (1 - n / 11) * .85)); } q.add('leaf', cyl(.007, .01, .16, 6), 0, .06, 0, 0x5a8a3a); const s = p.sub(q, -.48 + i * .32, j * .715 - .53, .26); s.rotation.y = i * 1.7 + j; p.plants.push(s); }
  }),
  galley: make((k, p) => {
    const d = body(k); k.add('paint', box(.92, .68, .06, .03), -.2, .3, d + .02, C.slate); k.add('metal', plate(rect(.8, .56, .06), [rect(.6, .36, .05)], .05, .012), -.2, .3, d + .08, C.steel); k.add('glass', box(.6, .36, .012, .003), -.2, .3, d + .08, 0xffd9a8); k.add('metal', cyl(.018, .018, .6, 10), -.2, .02, d + .13, C.steel, 0, 0, PI / 2);
    bezel(k, .47, .42, d, .28, .3); knobs(k, .47, .12, d, 3); for (let i = 0; i < 4; i++) { k.add('foil', box(.2, .28, .07, .03), -.5 + i * .25, -.4, d + .06, [0xe8e6e2, 0xd9a441, 0xe8e6e2, 0xb8d0e8][i]); k.add('paint', box(.12, .09, .004, .001), -.5 + i * .25, -.36, d + .097, C.white); } k.add('metal', box(1.05, .04, .03, .008), -.12, -.32, d + .11, C.steel);
    k.add('metal', cyl(.03, .03, .1, 12), .52, -.36, d + .05, C.steel, PI / 2); p.screen = [.47, .42, d + .006, .28, .3]; const g = new Kit(); g.add('glow', box(.56, .32, .01, .003), 0, 0, 0, 0xff8a30); p.fire = p.sub(g, -.2, .3, d + .056);
  }),
  bunk: make((k, p) => {
    k.add('paint', box(1.5, 1.5, .05, .02), 0, 0, .03, C.slate); k.add('cloth', box(.98, 1.44, .16, .075), 0, 0, .12, C.blue); k.add('cloth', box(.86, 1.02, .14, .065), 0, -.16, .19, 0x44729f); k.add('cloth', box(.56, .26, .13, .06), 0, .53, .21, C.white); for (const y of [-.45, .05]) { k.add('cloth', box(1.36, .07, .02, .008), 0, y, .268, 0x23272d); k.add('metal', box(.1, .1, .025, .008), .2, y, .275, C.steel); } k.add('metal', cyl(.012, .012, 1.0, 8), .02, -.15, .265, C.steel);
    k.add('lamp', box(.24, .05, .03, .01), .56, .6, .09, 0xffd9a0); k.add('paint', box(.2, .3, .08, .02), -.62, .3, .08, C.bone);
  }),
  locker: make((k, p) => {
    k.add('paint', box(1.5, 1.5, .4, .03), 0, 0, .2, C.slate); k.add('paint', box(1.38, 1.38, .02, .005), 0, 0, .40, 0x15171a); const dr = s => { const q = new Kit(); q.add('paint', box(.7, 1.42, .05, .02), s * -.35, 0, 0, C.bone); q.add('paint', box(.52, .5, .02, .01), s * -.35, .36, .03, 0xd6d1c3); q.add('paint', box(.52, .5, .02, .01), s * -.35, -.36, .03, 0xd6d1c3); q.add('paint', cyl(.016, .016, .4, 8), s * -.63, 0, .09, C.gold); for (const y of [-.18, .18]) q.add('metal', box(.03, .03, .08, .006), s * -.63, y, .05, C.steel); if (s > 0) dec(q, 'bar', .1, -.35, .36, .0415); else dec(q, 'pn', .04, .35, .36, .0415); return q; };
    p.d1 = p.sub(dr(-1), -.71, 0, .43); p.d2 = p.sub(dr(1), .71, 0, .43);
  }),
  battery: make((k, p) => {
    const d = body(k, C.slate, .3); p.bars = []; for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * .42, y = i < 3 ? .3 : -.34; k.add('paint', box(.37, .56, .14, .025), x, y, d + .04, 0xc9572c); k.add('paint', box(.37, .1, .15, .02), x, y + .2, d + .042, 0x23272d); for (const s of [-.1, .1]) k.add('metal', cyl(.024, .024, .05, 10), x + s, y + .2, d + .13, 0xd8a25a, PI / 2); }
    k.add('rubber', pipe([[-.52, .5, .14], [-.4, .56, .17], [-.1, .56, .17], [.02, .5, .14]], .02, 8), 0, 0, d, C.orange); k.add('rubber', pipe([[-.1, .5, .14], [.0, .62, .17], [.3, .6, .17], [.42, .5, .14]], .02, 8), 0, 0, d, C.dark); dec(k, 'volt', .08, 0, -.67, d + .003);
    for (let i = 0; i < 6; i++) { const q = new Kit(); q.add('glow', box(.24, .035, .01, .003), 0, 0, 0, 0x6affb0); p.bars.push(p.sub(q, (i % 3 - 1) * .42, (i < 3 ? .3 : -.34) - .12, d + .114)); }
  }),
  furnace: make((k, p) => {
    const d = body(k, 0x4a4f56, .32); k.add('paint', box(1.0, 1.0, .1, .04), -.12, .12, d + .04, 0x2b2f35); k.add('metal', plate(ngon(32, .44), [ngon(32, .3)], .12, .02), -.12, .12, d + .12, 0x9aa0a8); k.add('rubber', cyl(.31, .31, .02, 32), -.12, .12, d + .07, 0x08080a, PI / 2); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.add('metal', cyl(.02, .02, .03, 6, .004), -.12 + Math.cos(a) * .37, .12 + Math.sin(a) * .37, d + .185, 0x6d737b, PI / 2); }
    for (let i = 0; i < 4; i++) k.add('metal', torus(.29 - i * .008, .018, 34, 8), -.12, .12, d + .09 + i * .03, 0xc8743a); for (const s of [-1, 1]) k.add('metal', pipe([[-.12 + s * .28, .12, .1], [-.12 + s * .46, -.2, .12], [-.12 + s * .46, -.6, .06]], .024, 8), 0, 0, d, 0xc8743a);
    bezel(k, .54, .44, d, .24, .3); knobs(k, .54, .16, d, 2); dec(k, 'caution', .075, -.12, -.6, d + .003); vents(k, .54, -.25, d, .22, 7); p.screen = [.54, .44, d + .006, .24, .3];
    const q = new Kit(); q.add('glow', ball(.15, 20, 14), 0, 0, 0, 0xff7a22); p.melt = p.sub(q, -.12, .12, d + .14); p.melt.traverse(o => { if (o.isMesh) o.material = (p.mm = M.glow.clone()); });
  }),
  research: make((k, p) => {
    const d = body(k, C.bone, .26); k.add('paint', box(1.3, .08, .56, .02), 0, -.42, d + .24, C.slate); k.add('metal', box(1.24, .02, .5, .006), 0, -.375, d + .24, 0xd0d3d8); for (const x of [-.55, .55]) k.add('metal', box(.05, .3, .05, .01), x, -.56, d + .1, C.steel, .7);
    bezel(k, 0, .3, d, 1.1, .62); k.add('paint', box(.2, .1, .2, .02), -.48, -.32, d + .16, 0x2a2f36); k.add('metal', pipe([[-.48, -.3, .16], [-.48, .02, .2], [-.3, .08, .3], [-.12, -.02, .3]], .018, 8), 0, 0, d, C.steel); k.add('paint', cyl(.05, .035, .1, 14), -.1, -.07, d + .3, 0x2a2f36, 0, 0, .5); k.add('glow', ball(.018, 8, 6), -.085, -.12, d + .3, 0x59d0ff);
    knobs(k, .4, -.08, d, 5, .075); k.add('rubber', torus(.12, .012, 24, 6), .0, -.36, d + .28, C.dark, PI / 2); p.screen = [0, .3, d + .006, 1.1, .62]; const q = new Kit(); q.add('glow', box(.26, .002, .26, .0005), 0, 0, 0, 0x59d0ff); p.scan = p.sub(q, 0, -.3, d + .28); p.slot = V3(0, -.24, d + .28);
  }),
  nav: make((k, p) => {
    const d = body(k, 0x3a414a, .22); bezel(k, 0, .22, d + .02, 1.28, .84); k.add('paint', box(1.36, .92, .04, .02), 0, .22, d, 0x15171a); k.add('paint', box(1.2, .07, .4, .02), 0, -.42, d + .2, C.slate, .35); row(12, .062, (x, i) => { for (let j = 0; j < 3; j++) k.add('paint', box(.05, .014, .05, .005), x - .16, -.36 - j * .021, d + .13 + j * .062, i > 9 ? C.orange : 0xcfcabd, .35); });
    k.add('rubber', cyl(.05, .06, .04, 16), .45, -.38, d + .22, C.dark, .35); k.add('rubber', cap(.024, .12), .45, -.29, d + .25, C.dark, .35); k.add('glow', ball(.012, 8, 6), .45, -.205, d + .28, 0xff5030); leds(k, -.4, -.62, d + .004, [0x59ff9a, 0xffb347, 0x59ff9a, 0x59ff9a, 0xffb347]); knobs(k, .2, -.62, d, 6); p.screen = [0, .22, d + .03, 1.28, .84];
  }),
  monitor: make((k, p) => { // comes with the first module
    const d = body(k, 0x3a414a, .12); k.add('paint', box(1.36, 1.0, .04, .02), 0, .14, d, 0x15171a); bezel(k, 0, .14, d + .02, 1.28, .92); knobs(k, -.3, -.55, d, 6); leds(k, .35, -.55, d + .004, [0x59ff9a, 0x59ff9a, 0xffb347, 0x59ff9a]); k.add('rubber', cyl(.05, .05, .03, 20), .6, -.55, d + .01, C.dark, PI / 2); p.screen = [0, .14, d + .03, 1.28, .92];
  }),

  solar: make((k, p) => {
    k.add('metal', plate(rect(1.6, 1.6, .2), [], .1, .02), 0, 0, .06, C.steel); k.add('paint', cyl(.4, .5, .28, 28), 0, 0, .24, C.white, PI / 2); k.add('metal', cyl(.44, .44, .06, 28), 0, 0, .42, 0x8f949b, PI / 2); for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.add('metal', cyl(.03, .03, .04, 6), Math.cos(a) * .6, Math.sin(a) * .6, .12, 0x8f949b, PI / 2); }
    const r = new Kit(); r.add('paint', cyl(.3, .36, .2, 24), 0, 0, .55, C.white, PI / 2); r.add('foil', box(.9, .3, .3, .04), 0, 0, .72, 0xd9a441); r.add('paint', box(2.9, .16, .14, .02), 0, 0, .86, C.white); p.rot = p.sub(r); p.leaves = [];
    p.extra = g => { for (let i = 0; i < 8; i++) { const q = new Kit(); for (const s of [-1, 1]) { q.add('solar', box(1.32, .012, .86, .002), s * .74, 0, .45, 0xffffff); q.add('metal', box(1.36, .02, .025, .005), s * .74, 0, .012, C.steel); q.add('metal', box(1.36, .02, .025, .005), s * .74, 0, .888, C.steel); for (const e of [.07, 1.41]) q.add('metal', box(.022, .02, .9, .004), s * e, 0, .45, C.steel); } const m = q.mesh(M); p.rot.add(m); p.leaves.push(m); } const b = new Kit(); b.add('metal', cyl(.035, .035, 1, 10), 0, 0, .5, C.steel, PI / 2); for (let i = 0; i < 9; i++) b.add('metal', cyl(.05, .05, .012, 10), 0, 0, i / 8, 0x9aa0a8, PI / 2); p.boom = b.mesh(M); p.boom.position.z = .9; p.rot.add(p.boom); };
  }),
  radiator: make((k, p) => {
    k.add('metal', plate(rect(1.6, 1.0, .1), [], .1, .02), 0, 0, .06, C.steel); k.add('paint', box(2.6, .34, .2, .04), 0, 0, .2, C.white); for (const y of [-.24, .24]) k.add('metal', cyl(.05, .05, 2.9, 14), 0, y, .22, 0xc8854a, 0, 0, PI / 2); k.add('rubber', pipe([[-.6, .3, .1], [-1.2, .4, .15], [-1.42, .24, .22]], .035, 8), 0, 0, 0, C.dark); p.leaves = [];
    p.extra = g => { for (let i = 0; i < 4; i++) { const q = new Kit(); q.add('paint', box(3.1, .035, .9, .012), 0, 0, .46, 0xf6f6f4); for (let j = 0; j < 10; j++) for (const s of [-1, 1]) q.add('paint', cyl(.016, .016, .88, 6), -1.4 + j * .311, s * .02, .46, 0xe4e6e6, PI / 2); for (const s of [-1, 1]) q.add('metal', cyl(.03, .03, .92, 8), s * 1.56, 0, .46, 0xc8854a, PI / 2); q.add('metal', cyl(.028, .028, 3.0, 8), 0, 0, 0, C.steel, 0, 0, PI / 2); const m = q.mesh(M); g.add(m); p.leaves.push(m); } };
  }),
  net: make((k, p) => {
    k.add('metal', plate(rect(1.6, 1.6, .2), [], .1, .02), 0, 0, .06, C.steel); k.add('paint', cyl(.3, .42, .3, 22), 0, 0, .24, C.white, PI / 2); k.add('glow', torus(.31, .012, 26, 6), 0, 0, .36, 0xffb347); const R = 1.9, L = 3.2, n = 8;
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + PI / 8, b = a + PI / 4, x = Math.cos(a), y = Math.sin(a); k.add('metal', pipe([[x * .3, y * .3, .3], [x * 1.1, y * 1.1, .9], [x * 1.72, y * 1.72, 2], [x * R, y * R, L]], .035, 8), 0, 0, 0, C.steel); k.add('metal', pipe([[x * R, y * R, L], [Math.cos(b) * R, Math.sin(b) * R, L]], .04, 8, 2), 0, 0, 0, C.gold); k.add('paint', ball(.075, 12, 8), x * R, y * R, L, C.orange); }
    for (let j = 1; j < 11; j++) { const t = j / 11, r = .3 + (R - .3) * Math.pow(t, .62), z = .3 + (L - .3) * t; k.add('cloth', torus(r * .985, .008, 32, 4), 0, 0, z, 0xe8c88a); } for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6, r = (.3 + (R - .3) * Math.pow(t, .62)) * .985, b = a + t * .5 * (i % 2 ? 1 : -1); pts.push([Math.cos(b) * r, Math.sin(b) * r, .3 + (L - .3) * t]); } k.add('cloth', pipe(pts, .007, 4, 12), 0, 0, 0, 0xe8c88a); }
  }),
  dish: make((k, p) => {
    k.add('metal', plate(rect(1.4, 1.4, .2), [], .1, .02), 0, 0, .06, C.steel); k.add('paint', cyl(.2, .3, .9, 22), 0, 0, .5, C.white, PI / 2); k.add('foil', box(.6, .5, .4, .05), 0, .3, .32, 0xd9a441);
    const q = new Kit(); q.add('paint', box(.3, .5, .3, .04), 0, 0, 0, C.slate); const pts = []; for (let i = 0; i <= 8; i++) { const r = i / 8 * 1.45; pts.push([r, r * r * .25]); } for (let i = 8; i >= 0; i--) { const r = i / 8 * 1.45; pts.push([r, r * r * .25 - .03]); } q.at(0, 0, .25, PI / 2 - .5, 0, 0, q => { q.add('paint', lathe(pts, 40), 0, 0, 0, C.white); q.add('metal', torus(1.45, .025, 48, 8), 0, .52, 0, C.steel, PI / 2); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; q.add('metal', pipe([[Math.cos(a) * 1.2, .36, Math.sin(a) * 1.2], [0, 1.1, 0]], .018, 6, 2), 0, 0, 0, C.steel); } q.add('foil', cyl(.09, .13, .2, 16), 0, 1.1, 0, 0xd9a441); }); p.rot = p.sub(q, 0, 0, 1.0);
  }),
  thruster: make((k, p) => {
    k.add('metal', plate(rect(1.8, 1.8, .2), [], .12, .02), 0, 0, .07, C.steel); k.add('foil', cyl(.75, .85, .7, 30), 0, 0, .5, 0xd9a441, PI / 2); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.add('paint', ball(.32, 20, 14), Math.cos(a) * .92, Math.sin(a) * .92, .42, C.white); k.add('metal', torus(.325, .02, 28, 6), Math.cos(a) * .92, Math.sin(a) * .92, .42, C.steel); }
    const pts = [[.16, 0], [.13, .16], [.2, .36], [.36, .7], [.55, 1.15], [.66, 1.55], [.64, 1.55], [.53, 1.15], [.34, .7], [.18, .36], [.1, .16]]; k.add('metal', lathe(pts, 40), 0, 0, .85, 0x77706a, PI / 2); for (const t of [[.2, .36], [.36, .7], [.55, 1.15]]) k.add('metal', torus(t[0] + .01, .018, 36, 6), 0, 0, .85 + t[1], 0xb08a5a); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.add('metal', pipe([[Math.cos(a) * .5, Math.sin(a) * .5, .8], [Math.cos(a) * .4, Math.sin(a) * .4, 1.1], [Math.cos(a) * .22, Math.sin(a) * .22, 1.2]], .02, 6), 0, 0, 0, C.steel); } p.nozzle = 2.4;
  }),
  tank: make((k, p) => {
    k.add('metal', plate(rect(1.6, 1.6, .2), [], .1, .02), 0, 0, .06, C.steel); k.add('foil', cap(1.05, 1.1, 34), 0, 0, 1.85, 0xe8e6e2, PI / 2); for (const z of [1.2, 1.85, 2.5]) { k.add('metal', torus(1.065, .035, 44, 8), 0, 0, z, C.steel); } for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.add('metal', pipe([[Math.cos(a) * .7, Math.sin(a) * .7, .1], [Math.cos(a) * 1.12, Math.sin(a) * 1.12, .9], [Math.cos(a) * 1.12, Math.sin(a) * 1.12, 2.7]], .04, 8), 0, 0, 0, C.steel); } k.add('metal', cyl(.14, .2, .2, 18), 0, 0, 3.5, C.steel, PI / 2); k.add('paint', box(.7, .3, .03, .01), 0, 0, 0, C.white); 
  }),
  rtg: make((k, p) => {
    k.add('metal', plate(rect(1.4, 1.4, .2), [], .1, .02), 0, 0, .06, C.steel); k.add('metal', cyl(.12, .2, .7, 16), 0, 0, .4, C.steel, PI / 2); k.add('paint', cyl(.42, .42, 1.9, 28), 0, 0, 1.7, 0x3a3f46, PI / 2); for (let i = 0; i < 12; i++) k.at(0, 0, 1.7, 0, 0, i / 12 * PI * 2, k => k.add('paint', box(.5, .02, 1.8, .006), .66, 0, 0, 0x2b2f35)); for (const z of [.95, 1.7, 2.45]) k.add('glow', torus(.425, .01, 34, 6), 0, 0, z, 0xff5a1f); k.add('metal', cyl(.3, .42, .16, 28), 0, 0, 2.72, C.steel, PI / 2);
  }),
  laser: make((k, p) => {
    k.add('metal', plate(rect(1.6, 1.6, .2), [], .1, .02), 0, 0, .06, C.steel); k.add('paint', cyl(.55, .65, .4, 30), 0, 0, .3, C.white, PI / 2); const y = new Kit(); for (const s of [-1, 1]) y.add('paint', box(.14, .5, .9, .04), s * .48, 0, .4, C.slate); y.add('metal', cyl(.52, .52, .08, 30), 0, 0, .04, C.steel, PI / 2); p.rot = p.sub(y, 0, 0, .52);
    p.extra = g => { const q = new Kit(); q.add('paint', cyl(.3, .3, 1.2, 28), 0, 0, .1, C.white, PI / 2); q.add('metal', cyl(.33, .33, .08, 28), 0, 0, .66, C.steel, PI / 2); q.add('metal', cyl(.33, .33, .08, 28), 0, 0, -.4, C.steel, PI / 2); q.add('glow', cyl(.2, .2, .01, 28), 0, 0, .705, 0x6a4aff, PI / 2); q.add('glass', cyl(.27, .27, .02, 28), 0, 0, .72, 0xcfe0ff, PI / 2); q.add('foil', box(.4, .3, .5, .05), 0, .38, -.1, 0xd9a441); p.gun = q.mesh(M); p.gun.position.z = .72; p.rot.add(p.gun); };
  }),
};
export function buildEquip(type) { const g = (EQUIP[type] || EQUIP.locker)(); g.userData.type = type; return g; }
