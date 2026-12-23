// Small modeling kit: beveled primitives that merge into one mesh per material.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Box with one smooth chamfer. 96 vertices, so bevels are cheap enough to use everywhere.
export function box(w, h, d, r = .012) {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const hs = [w / 2, h / 2, d / 2], pos = [], nor = [], uv = [], idx = [];
  for (let ax = 0; ax < 3; ax++) for (const s of [1, -1]) {
    const a = (ax + 1) % 3, b = (ax + 2) % 3, base = pos.length / 3;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const p = [0, 0, 0], n = [0, 0, 0], sa = i < 2 ? -1 : 1, sb = j < 2 ? -1 : 1, ea = i === 0 || i === 3, eb = j === 0 || j === 3;
      n[ax] = s; if (ea) n[a] = sa; if (eb) n[b] = sb;
      const l = Math.hypot(...n); n[0] /= l; n[1] /= l; n[2] /= l;
      p[ax] = s * (hs[ax] - r) + n[ax] * r; p[a] = sa * (hs[a] - r) + n[a] * r; p[b] = sb * (hs[b] - r) + n[b] * r;
      pos.push(...p); nor.push(...n); uv.push(0, 0);
    }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const k = base + i * 4 + j; const q = s > 0 ? [k, k + 4, k + 1, k + 1, k + 4, k + 5] : [k, k + 1, k + 4, k + 1, k + 5, k + 4]; idx.push(...q);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
const own = (g, su, sv) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * su, u.getY(i) * sv); g.userData.own = 1; return g; };
// Solid of revolution about Y from [radius, y] points. Sharp corners stay sharp: repeat a point.
export function lathe(pts, seg = 20) {
  const out = []; for (let i = 0; i < pts.length; i++) { out.push(new THREE.Vector2(Math.max(pts[i][0], 1e-4), pts[i][1])); }
  let R = 0; for (const p of pts) R = Math.max(R, p[0]);
  const parts = []; // one strip per segment pair keeps flat faces flat
  for (let i = 0; i < out.length - 1; i++) { if (out[i].distanceTo(out[i + 1]) < 1e-5) continue; const g = new THREE.LatheGeometry([out[i], out[i + 1]], seg); parts.push(g); }
  const g = mergeGeometries(parts); return own(g, Math.PI * 2 * R, .3);
}
export function cyl(r1, r2, h, seg = 18, bev = .006) {
  bev = Math.min(bev, h / 3, Math.max(r1, r2) / 2);
  return lathe([[0, -h / 2], [Math.max(r2 - bev, 0), -h / 2], [r2, -h / 2 + bev], [r1, h / 2 - bev], [Math.max(r1 - bev, 0), h / 2], [0, h / 2]], seg);
}
export const pipe = (pts, r = .015, seg = 6, n = 0) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'catmullrom', .3); const L = c.getLength(); return own(new THREE.TubeGeometry(c, n || Math.max(4, Math.min(48, L / .06 | 0)), r, seg), L, r * 6); };
export const torus = (R, r, s1 = 28, s2 = 8, arc = Math.PI * 2) => own(new THREE.TorusGeometry(R, r, s2, s1, arc), R * 6, r * 6);
export const ball = (r, a = 18, b = 12) => own(new THREE.SphereGeometry(r, a, b), r * 6, r * 3);
export const cap = (r, l, s = 10) => own(new THREE.CapsuleGeometry(r, l, 4, s), r * 6, l + r);
export const ngon = (n, R, rot = 0) => Array.from({ length: n }, (_, i) => new THREE.Vector2(Math.cos(i / n * 6.28318531 + rot) * R, Math.sin(i / n * 6.28318531 + rot) * R));
export function plate(outer, holes = [], depth = .05, bevel = .01, bs = 1) {
  const s = new THREE.Shape(outer); for (const h of holes) s.holes.push(new THREE.Path(h));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(depth - bevel * 2, .001), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: bs, curveSegments: 10 });
  g.translate(0, 0, bevel - depth / 2); g.clearGroups(); const m = mergeVertices(g, 1e-4); return m;
}
export const rect = (w, h, c = 0) => c ? [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]].map(p => new THREE.Vector2(...p)) : [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(p => new THREE.Vector2(...p));
export function quad(w, h, uvr) { const g = new THREE.PlaneGeometry(w, h); if (uvr) { const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, uvr[0] + u.getX(i) * uvr[2], uvr[1] + u.getY(i) * uvr[3]); } g.userData.own = 1; return g; }

function boxUV(g) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i));
    if (x >= y && x >= z) u.setXY(i, p.getZ(i), p.getY(i)); else if (y >= z) u.setXY(i, p.getX(i), p.getZ(i)); else u.setXY(i, p.getX(i), p.getY(i));
  }
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
export class Kit {
  constructor() { this.parts = {}; this.st = [new THREE.Matrix4()]; }
  at(x, y, z, rx = 0, ry = 0, rz = 0, fn) { this.st.push(this.st.at(-1).clone().multiply(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(1, 1, 1)))); fn(this); this.st.pop(); return this; }
  add(mat, g, x = 0, y = 0, z = 0, color = 0xffffff, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    if (!g.index) g = mergeVertices(g);
    _m.compose(V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), V3(sx, sy, sz)).premultiply(this.st.at(-1));
    const o = g.userData.own; g.applyMatrix4(_m); if (!o) boxUV(g);
    const n = g.attributes.position.count, c = new Float32Array(n * 3); _c.set(color);
    for (let i = 0; i < n; i++) { c[i * 3] = _c.r; c[i * 3 + 1] = _c.g; c[i * 3 + 2] = _c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); for (const k in g.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {}; (this.parts[mat] ||= []).push(g); return this;
  }
  geos() { const o = {}; for (const k in this.parts) o[k] = mergeGeometries(this.parts[k]); return o; }
  mesh(mats, shadow = true) {
    const gr = new THREE.Group(), gs = this.geos();
    for (const k in gs) { const m = new THREE.Mesh(gs[k], mats[k]); const soft = k === 'glass' || k === 'decal' || k === 'glow' || k === 'lamp'; m.castShadow = shadow && !soft; m.receiveShadow = !soft; m.name = k; gr.add(m); }
    return gr;
  }
}
// Repeats fn along a line, centered.
export const row = (n, step, fn) => { for (let i = 0; i < n; i++) fn((i - (n - 1) / 2) * step, i); };
