// Ship shapes, built from simple solids. The nose points to +x and the top to +z. A length of 1 is the hull.
// Each vertex has a part number, and each part has its own temperature.
import * as T from '../../vendor/three.js';
export const PART = { hull: 0, engine: 1, core: 2, gun: 3, foil: 4, trim: 5 };

class Kit {
  constructor() { this.pos = []; this.nor = []; this.part = []; this.loc = []; }
  add(geo, part, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const o = new T.Group(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix();
    g.applyMatrix4(o.matrix);
    if (sx * sy * sz < 0) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } }
    g.computeVertexNormals();
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { this.pos.push(p[i]); this.nor.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) this.part.push(part);
    return this;
  }
  pair(geo, part, x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = 1) { this.add(geo, part, x, y, z, rx, ry, rz, sx, sy, sz); this.add(geo, part, x, -y, z, -rx, ry, -rz, sx, sy, sz); return this; }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute('aPart', new T.BufferAttribute(new Float32Array(this.part), 1));
    g.computeBoundingSphere();
    return g;
  }
}
const box = (x, y, z) => new T.BoxGeometry(x, y, z);
// Solid of revolution along x from pairs (x, radius).
const lathe = (pts, seg = 10) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(p[1], 0.0005), p[0])), seg); g.rotateZ(-Math.PI / 2); return g; };
const tube = (r, l, seg = 8) => { const g = new T.CylinderGeometry(r, r, l, seg); g.rotateZ(-Math.PI / 2); return g; };
const ring = (R, r, seg = 28) => { const g = new T.TorusGeometry(R, r, 6, seg); g.rotateY(Math.PI / 2); return g; };
const ball = (r, d = 1) => new T.IcosahedronGeometry(r, d);
const bell = (r, l) => lathe([[l * 0.5, r * 0.3], [l * 0.35, r * 0.34], [l * 0.1, r * 0.62], [-l * 0.5, r], [-l * 0.5, r * 0.93], [l * 0.1, r * 0.55], [l * 0.33, r * 0.28]], 14);

const B = {
  wick(k) {
    k.add(lathe([[0.5, 0.004], [0.44, 0.022], [0.3, 0.05], [0.12, 0.062], [0.02, 0.062], [0.0, 0.045]], 8), 0);
    k.add(tube(0.03, 0.62, 6), 0, -0.1);
    k.add(lathe([[0.02, 0.07], [0, 0.085], [-0.14, 0.085], [-0.16, 0.07]], 8), 2);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.52; k.add(ball(0.034, 1), 4, -0.23, Math.cos(a) * 0.058, Math.sin(a) * 0.058, 0, 0, 0, 1.6, 1, 1); }
    for (const x of [-0.02, -0.17, -0.3]) k.add(ring(0.092, 0.006, 18), 5, x);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; k.add(box(0.3, 0.008, 0.008), 5, -0.16, Math.cos(a) * 0.092, Math.sin(a) * 0.092); }
    k.add(lathe([[-0.3, 0.05], [-0.33, 0.066], [-0.37, 0.05]], 10), 0);
    k.add(bell(0.075, 0.15), 1, -0.44);
    k.add(box(0.3, 0.018, 0.022), 3, 0.2, 0, 0.07); k.add(tube(0.008, 0.32, 6), 3, 0.33, 0, 0.076); k.add(box(0.08, 0.05, 0.03), 0, 0.1, 0, 0.068);
    k.pair(box(0.05, 0.03, 0.012), 5, 0.35, 0.05, 0, 0, 0, 0.4);
  },
  moth(k) {
    const s = new T.Shape(); s.moveTo(0.5, 0); s.lineTo(0.02, 0.1); s.lineTo(-0.28, 0.3); s.lineTo(-0.34, 0.27); s.lineTo(-0.2, 0.06); s.lineTo(-0.24, 0); s.lineTo(-0.2, -0.06); s.lineTo(-0.34, -0.27); s.lineTo(-0.28, -0.3); s.lineTo(0.02, -0.1); s.lineTo(0.5, 0);
    k.add(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 1 }), 0, 0, 0, -0.015);
    k.add(lathe([[0.3, 0.004], [0.2, 0.03], [0.0, 0.045], [-0.2, 0.045], [-0.26, 0.03]], 8), 2, 0, 0, 0.03);
    k.pair(bell(0.052, 0.12), 1, -0.33, 0.055, 0.005, 0, 0, 0);
    k.pair(tube(0.012, 0.3, 6), 3, 0.05, 0.13, 0.02, 0, 0, 0); k.pair(box(0.12, 0.03, 0.03), 5, -0.08, 0.13, 0.02, 0, 0, 0);
    k.pair(ball(0.028, 1), 4, -0.18, 0.2, 0.03, 0, 0, 0);
  },
  rime(k) {
    k.add(lathe([[0.5, 0.002], [0.3, 0.03], [0.0, 0.042], [-0.25, 0.036], [-0.32, 0.02]], 9), 0);
    // nested foil shields, like the shields of a space telescope
    for (let i = 0; i < 5; i++) { const x = 0.2 - i * 0.11, r = 0.12 + i * 0.012; k.add(lathe([[x, 0.05], [x - 0.13, r], [x - 0.135, r - 0.004], [x - 0.01, 0.046]], 6), 4, 0, 0, 0, 0.52); }
    k.add(lathe([[-0.24, 0.05], [-0.34, 0.05]], 8), 2);
    k.add(bell(0.06, 0.14), 1, -0.42);
    k.add(tube(0.007, 0.5, 5), 3, 0.2, 0, 0.055); k.add(ball(0.02, 1), 3, 0.46, 0, 0.055);
  },
  kiln(k) {
    k.add(box(0.5, 0.17, 0.12), 0, 0.02); k.add(lathe([[0.5, 0.03], [0.42, 0.07], [0.27, 0.095], [0.26, 0.02]], 8), 0, 0, 0, 0, 0.39);
    k.pair(lathe([[0.18, 0.02], [0.15, 0.062], [-0.2, 0.062], [-0.23, 0.02]], 10), 2, -0.02, 0.125, 0, 0, 0, 0);
    for (const x of [-0.18, -0.02, 0.14]) k.add(box(0.03, 0.31, 0.135), 5, x);
    k.add(box(0.12, 0.24, 0.1), 0, -0.27); k.pair(bell(0.085, 0.17), 1, -0.41, 0.085, 0, 0, 0, 0);
    k.pair(tube(0.012, 0.42, 6), 3, 0.24, 0.05, 0.085, 0, 0, 0); k.add(box(0.14, 0.15, 0.05), 0, 0.06, 0, 0.08);
    k.pair(box(0.1, 0.04, 0.05), 4, 0.26, 0.09, 0.02, 0, 0, 0);
  },
  mote(k) {
    k.add(new T.OctahedronGeometry(0.16, 0), 0, 0, 0, 0, 0, 0, 0, 1.5, 0.8, 0.8); k.add(ball(0.075, 1), 2, -0.05);
    k.add(lathe([[0.36, 0.17], [0.3, 0.12], [0.25, 0.03], [0.26, 0.02], [0.33, 0.115]], 14), 4);
    for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; k.add(box(0.36, 0.01, 0.01), 5, -0.2, Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0, Math.sin(a) * 0.3, -Math.cos(a) * 0.3); }
    k.add(bell(0.06, 0.13), 1, -0.3);
  },
  shade(k) {
    // a crescent: two horns around an open middle
    const s = new T.Shape(); s.moveTo(0.42, 0.2); s.quadraticCurveTo(0.02, 0.3, -0.3, 0.1); s.lineTo(-0.36, 0); s.lineTo(-0.3, -0.1); s.quadraticCurveTo(0.02, -0.3, 0.42, -0.2); s.quadraticCurveTo(0.05, -0.17, -0.1, 0); s.quadraticCurveTo(0.05, 0.17, 0.42, 0.2);
    k.add(new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 8 }), 0, 0, 0, -0.02);
    k.add(ball(0.075, 1), 2, -0.19, 0, 0.02, 0, 0, 0, 1.3, 1, 0.8); k.add(tube(0.011, 0.5, 6), 3, 0.12, 0, 0.0); k.add(box(0.12, 0.05, 0.06), 5, -0.08);
    k.add(bell(0.07, 0.14), 1, -0.42);
  },
  pall(k) {
    // a tuning fork: the lance runs between the two bars
    k.pair(box(0.72, 0.045, 0.06), 0, 0.14, 0.085, 0, 0, 0, -0.03); k.add(box(0.2, 0.2, 0.1), 0, -0.24); k.add(tube(0.05, 0.18, 8), 2, -0.24, 0, 0.045);
    k.add(tube(0.009, 0.62, 6), 3, 0.16); for (let i = 0; i < 5; i++) k.add(ring(0.045, 0.006, 12), 4, -0.06 + i * 0.12);
    k.add(bell(0.075, 0.15), 1, -0.41);
  },
  sexton(k) {
    k.add(box(0.78, 0.16, 0.1), 0, 0.02); k.add(box(0.5, 0.24, 0.05), 0, -0.05, 0, 0.02); k.add(box(0.3, 0.1, 0.16), 2, -0.12);
    for (let i = 0; i < 6; i++) k.add(box(0.02, 0.27, 0.12), 5, -0.28 + i * 0.12);
    k.pair(tube(0.014, 0.5, 6), 3, 0.22, 0.07, 0.07, 0, 0, 0); k.pair(box(0.16, 0.05, 0.06), 4, 0.02, 0.15, 0, 0, 0, 0);
    k.pair(bell(0.09, 0.16), 1, -0.45, 0.075, 0, 0, 0, 0);
  },
  cairn(k) {
    for (let i = 0; i < 4; i++) k.add(lathe([[-0.05, 0.02], [-0.045, 0.2 - i * 0.04], [0.045, 0.19 - i * 0.04], [0.05, 0.02]], 9), i === 1 ? 2 : 0, 0, 0, -0.16 + i * 0.11, 0, -Math.PI / 2, i * 0.4);
    k.add(tube(0.016, 0.5, 6), 3, 0.2, 0, 0.23); k.add(box(0.14, 0.09, 0.07), 5, 0, 0, 0.22);
    for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 1; k.add(box(0.34, 0.02, 0.02), 5, Math.cos(a) * 0.25, Math.sin(a) * 0.25, -0.18, 0, 0, a); }
  },
  urn(k) {
    for (let i = 0; i < 3; i++) k.add(ball(0.13, 2), 2, 0.2 - i * 0.24);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.add(box(0.82, 0.012, 0.012), 0, -0.03, Math.cos(a) * 0.155, Math.sin(a) * 0.155); }
    for (let i = 0; i < 5; i++) k.add(ring(0.156, 0.009, 24), 0, 0.34 - i * 0.18); k.add(lathe([[0.5, 0.02], [0.44, 0.08], [0.36, 0.1], [0.35, 0.02]], 10), 4);
    k.add(bell(0.1, 0.13), 1, -0.46);
  },
  vesper(k) {
    // a needle through a large ring
    k.add(lathe([[0.62, 0.001], [0.3, 0.018], [0.0, 0.03], [-0.3, 0.018], [-0.42, 0.012]], 8), 0);
    k.add(ring(0.24, 0.014, 48), 0, 0, 0, 0, 0, 0.5, 0, 0.8); k.add(ring(0.27, 0.006, 48), 4, 0, 0, 0, 0, 0.5, 0);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.add(box(0.006, 0.23, 0.006), 5, -Math.sin(a) * 0.06, Math.cos(a) * 0.12, Math.sin(a) * 0.1, a); }
    k.add(ball(0.05, 2), 2, 0, 0, 0, 0, 0, 0, 1.8, 1, 1); k.add(bell(0.045, 0.12), 1, -0.44); k.pair(tube(0.006, 0.4, 5), 3, 0.2, 0.05, 0, 0, 0, 0);
  },
  tender(k) {
    k.add(tube(0.045, 0.9, 8), 0); for (let i = 0; i < 4; i++) { k.pair(tube(0.055, 0.17, 10), 2, 0.28 - i * 0.19, 0.105, 0, 0, 0, 0); k.add(tube(0.05, 0.17, 10), 2, 0.28 - i * 0.19, 0, 0.1); }
    for (let i = 0; i < 5; i++) k.add(box(0.012, 0.36, 0.2), 5, 0.375 - i * 0.19, 0, 0.03); k.add(lathe([[0.56, 0.02], [0.5, 0.08], [0.4, 0.09], [0.38, 0.03]], 8), 0); k.add(ball(0.03, 1), 4, 0.5, 0, 0.08);
    k.pair(bell(0.075, 0.13), 1, -0.5, 0.07, 0, 0, 0, 0);
  },
};
const FINS = { wick: [-0.13, 0.32, 0.3], moth: [-0.12, 0.2, 0.26], rime: [-0.29, 0.13, 0.34], kiln: [-0.03, 0.44, 0.36], shade: [-0.16, 0.24, 0.3], pall: [-0.22, 0.26, 0.32], sexton: [-0.02, 0.52, 0.34], cairn: [0, 0.3, 0.26], urn: [-0.03, 0.5, 0.2], vesper: [0, 0.2, 0.42], tender: [-0.02, 0.76, 0.34], mote: null };
const HINGE = { wick: 0.09, moth: 0.24, rime: 0.05, kiln: 0.19, shade: 0.2, pall: 0.12, sexton: 0.14, cairn: 0.17, urn: 0.16, vesper: 0.24, tender: 0.18 };

const cache = {};
export function hullGeometry(id) {
  if (!cache[id]) { const k = new Kit(); B[id](k); cache[id] = k.build(); }
  return cache[id];
}
// One radiator: tilted slats that face outward. It folds along y.
export function finGeometry(id) {
  const f = FINS[id]; if (!f) return null;
  if (!cache['f' + id]) {
    const k = new Kit(), [x0, len, w] = f, n = Math.max(4, Math.round(w / 0.045));
    for (let i = 0; i < n; i++) k.add(box(len, 0.05, 0.004), 0, x0, (i + 0.5) * w / n, 0, 0.62);
    for (let i = 0; i <= 3; i++) k.add(box(0.008, w, 0.014), 5, x0 - len / 2 + i * len / 3, w / 2, 0);
    cache['f' + id] = k.build();
  }
  return { geo: cache['f' + id], hinge: HINGE[id] };
}
export const hasFins = id => !!FINS[id];
