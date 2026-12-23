// Tower models. Each tower is an instrument that shows its operation.
import * as THREE from 'three';
import { TOWERS } from './data.js';
import { glyphGeometry } from './glyphs.js';
import { mats } from './world.js';

const enamel = {};
export const enamelOf = type => (enamel[type] ||= new THREE.MeshPhysicalMaterial({ color: TOWERS[type].color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }));
const V = (x, y) => new THREE.Vector2(x, y);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const lathe = (pts, m, y = 0) => mesh(new THREE.LatheGeometry(pts.map(p => V(...p)), 40), m, 0, y);
const ring = (r, t, m, y = 0, flat = true) => { const g = new THREE.TorusGeometry(r, t, 10, 48); if (flat) g.rotateX(Math.PI / 2); return mesh(g, m, 0, y); };
const bar = (l, r, m) => mesh(new THREE.CapsuleGeometry(r, l, 6, 16), m);
const sign = (key, s, m) => { const g = glyphGeometry(key).clone(); g.computeBoundingBox(); g.center(); const o = mesh(g, m); o.scale.setScalar(s); return o; };

const make = {
  // A turret with a minus sign for a barrel.
  sub(g, e, p) {
    g.add(lathe([[0.3, 0], [0.2, 0.1], [0.15, 0.32], [0.24, 0.42], [0, 0.44]], mats.brass, 0.2));
    const head = p.head = new THREE.Group(); head.position.y = 0.78; g.add(head);
    head.add(mesh(new THREE.SphereGeometry(0.27, 32, 24), e));
    const b = p.barrel = new THREE.Group(); head.add(b);
    const l = bar(0.62, 0.1, mats.steel); l.rotation.x = Math.PI / 2; l.position.z = 0.4; b.add(l);
    const c = ring(0.13, 0.035, mats.brass, 0, false); c.position.z = 0.74; b.add(c);
    head.add(ring(0.28, 0.03, mats.brass));
  },
  // The division sign itself: two spheres and a blade that turns between them.
  div(g, e, p) {
    for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.5, 12), mats.brass, s * 0.52, 0.92); g.add(c); g.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), mats.brass, s * 0.52, 1.7)); }
    const top = bar(1.04, 0.045, mats.brass); top.rotation.z = Math.PI / 2; top.position.y = 1.62; g.add(top);
    p.up = mesh(new THREE.SphereGeometry(0.17, 32, 24), e, 0, 1.33); p.down = mesh(new THREE.SphereGeometry(0.17, 32, 24), e, 0, 0.5); g.add(p.up, p.down);
    const blade = p.blade = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.035, 48), mats.steel, 0, 0.92); g.add(blade);
    for (let i = 0; i < 3; i++) { const h = mesh(new THREE.BoxGeometry(0.9, 0.045, 0.05), e); h.rotation.y = i * Math.PI / 3; blade.add(h); }
  },
  // A mortar with a plus-shaped mouth.
  add(g, e, p) {
    const head = p.head = new THREE.Group(); head.position.y = 0.5; g.add(head);
    const tilt = p.barrel = new THREE.Group(); tilt.rotation.x = 0.62; head.add(tilt);
    const s = new THREE.Shape(), a = 0.13, b = 0.36; [[-a, b], [a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    const t = new THREE.ExtrudeGeometry(s, { depth: 0.75, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }); t.rotateX(-Math.PI / 2); tilt.add(mesh(t, e, 0, 0));
    const m = t.clone(); m.scale(1.12, 0.12, 1.12); tilt.add(mesh(m, mats.brass, 0, 0.72));
    for (const x of [-0.44, 0.44]) { const w = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 32), mats.walnut, x, 0); w.rotation.z = Math.PI / 2; head.add(w); const h = ring(0.27, 0.03, mats.brass, 0, false); h.rotation.y = Math.PI / 2; h.position.x = x; head.add(h); }
  },
  // Rings that shrink toward a point and never reach it.
  lim(g, e, p) {
    g.add(lathe([[0.3, 0], [0.1, 0.14], [0.05, 0.6], [0, 0.62]], mats.brass, 0.2)); p.rings = [];
    for (let i = 0; i < 5; i++) { const r = ring(0.58 * 0.7 ** i, 0.045 * 0.86 ** i, i % 2 ? mats.brass : e, 0.62 + i * 0.2); g.add(r); p.rings.push(r); }
    g.add(p.tip = mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#9ff5e2', emissiveIntensity: 4 }), 0, 1.62));
  },
  // A dome with a tangent rod that rocks on it. The dome rings when it fires.
  ddx(g, e, p) {
    p.dome = mesh(new THREE.SphereGeometry(0.52, 48, 24, 0, 7, 0, Math.PI / 2), e, 0, 0.22); g.add(p.dome, ring(0.53, 0.045, mats.brass, 0.24));
    const piv = p.rod = new THREE.Group(); piv.position.y = 0.24; g.add(piv);
    const r = bar(1.35, 0.045, mats.brass); r.rotation.z = Math.PI / 2; r.position.y = 0.57; piv.add(r);
    for (const s of [-1, 1]) piv.add(mesh(new THREE.SphereGeometry(0.1, 20, 16), mats.steel, s * 0.72, 0.57));
  },
  // A sigma over a bowl that collects.
  sum(g, e, p) {
    g.add(lathe([[0.16, 0], [0.12, 0.2], [0.55, 0.5], [0.62, 0.66], [0.56, 0.66], [0.1, 0.34], [0, 0.32]], mats.brass, 0.2));
    p.spin = sign('\u03a3', 0.95, e); p.spin.position.y = 1.28; g.add(p.spin); p.orb = [];
    for (let i = 0; i < 4; i++) { const o = mesh(new THREE.SphereGeometry(0.07, 16, 12), mats.steel); g.add(o); p.orb.push(o); }
  },
  // A long-range telescope that carries the radical sign.
  root(g, e, p) {
    for (let i = 0; i < 3; i++) { const l = mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.05, 10), mats.walnut); const a = i * Math.PI * 2 / 3; l.position.set(Math.cos(a) * 0.24, 0.66, Math.sin(a) * 0.24); l.rotation.set(-Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42); g.add(l); }
    const head = p.head = new THREE.Group(); head.position.y = 1.24; g.add(head); p.barrel = new THREE.Group(); head.add(p.barrel);
    const t = mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.75, 28), e); t.rotation.x = Math.PI / 2; p.barrel.add(t);
    const t2 = mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.5, 28), mats.brass); t2.rotation.x = Math.PI / 2; t2.position.z = 0.55; p.barrel.add(t2);
    for (const z of [-0.36, 0.34]) { const r = ring(z < 0 ? 0.17 : 0.13, 0.03, mats.brass, 0, false); r.position.z = z; p.barrel.add(r); }
  },
  // A prism on a stand.
  ddy(g, e, p) {
    g.add(lathe([[0.34, 0], [0.12, 0.1], [0.08, 0.4], [0.2, 0.5], [0, 0.52]], mats.brass, 0.2));
    const c = p.crystal = mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshPhysicalMaterial({ color: TOWERS.ddy.color, emissive: '#0f6e50', emissiveIntensity: 0.7, roughness: 0.05, clearcoat: 1, flatShading: true })); c.scale.set(0.75, 1.35, 0.75); c.position.y = 1.32; g.add(c);
    p.halo = ring(0.5, 0.03, mats.brass, 1.32); g.add(p.halo);
  },
  // A logarithmic spiral shell.
  ln(g, e, p) {
    const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 5, r = 0.05 * Math.exp(0.158 * a); pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); }
    const cv = new THREE.CatmullRomCurve3(pts), t = new THREE.TubeGeometry(cv, 180, 1, 14), q = t.attributes.position, c = new THREE.Vector3();
    for (let i = 0; i <= 180; i++) { cv.getPointAt(i / 180, c); const r = 0.012 + c.length() * 0.3; for (let j = 0; j <= 14; j++) { const k = i * 15 + j; q.setXYZ(k, c.x + (q.getX(k) - c.x) * r, c.y + (q.getY(k) - c.y) * r, (q.getZ(k) - c.z) * r); } }
    t.computeVertexNormals(); g.add(lathe([[0.32, 0], [0.12, 0.12], [0.1, 0.3], [0, 0.32]], mats.brass, 0.2));
    p.shell = mesh(t, e, 0, 1.1); g.add(p.shell);
  },
};

export function towerModel(type) {
  const group = new THREE.Group(), body = new THREE.Group(), p = {}; group.add(body);
  body.add(lathe([[0, 0], [0.66, 0], [0.66, 0.07], [0.58, 0.12], [0.55, 0.2], [0, 0.2]], mats.walnut));
  const bands = [0, 1, 2].map(i => { const r = ring(0.66 - i * 0.045, 0.028, mats.brass, 0.07 + i * 0.065); r.visible = i === 0; body.add(r); return r; });
  make[type](body, enamelOf(type), p);
  let kick = 0, level = 0, ang = 0;
  return {
    group, body, p, type,
    fire() { kick = 1; },
    setLevel(l) { level = l; bands.forEach((b, i) => (b.visible = i <= l)); },
    update(t, dt, aim) {
      kick = Math.max(0, kick - dt * 4); const k = kick * kick;
      if (p.head) { let d = aim - ang; d = Math.atan2(Math.sin(d), Math.cos(d)); ang += d * (1 - Math.exp(-dt * 14)); p.head.rotation.y = ang; }
      if (type === 'sub' || type === 'root') p.barrel.position.z = -k * 0.24;
      if (type === 'add') p.barrel.position.y = -k * 0.16;
      if (type === 'div') { p.blade.rotation.y += dt * (1.2 + k * 40); p.up.position.y = 1.33 - k * 0.25; p.down.position.y = 0.5 + k * 0.25; }
      if (type === 'lim') p.rings.forEach((r, i) => { const w = Math.sin(t * 1.6 - i * 0.7); r.position.y = 0.62 + i * 0.2 + w * 0.05; r.rotation.set(w * 0.1, 0, Math.cos(t * 1.3 - i) * 0.1); });
      if (type === 'ddx') { p.rod.rotation.set(0, t * 0.5, Math.sin(t * 1.4) * 0.32); const s = 1 + k * 0.2; p.dome.scale.set(s, 1 - k * 0.25, s); }
      if (type === 'sum') { p.spin.rotation.y = Math.sin(t * 0.8) * 0.5 + k * 6; p.orb.forEach((o, i) => { const a = t * 1.7 + i * Math.PI / 2, r = 0.62 - k * 0.5; o.position.set(Math.cos(a) * r, 1.02 + Math.sin(a * 2) * 0.1, Math.sin(a) * r); }); }
      if (type === 'ddy') { p.crystal.rotation.y = t * 0.7; p.crystal.position.y = 1.32 + Math.sin(t * 1.7) * 0.05; p.crystal.material.emissiveIntensity = 0.7 + k * 6; p.halo.rotation.set(Math.sin(t) * 0.3, 0, Math.cos(t * 0.8) * 0.3); }
      if (type === 'ln') { p.shell.rotation.set(0, Math.sin(t * 0.6) * 0.5, -t * 0.5 - k * 3); p.shell.scale.setScalar(1 + k * 0.15); }
      const s = 1 + level * 0.07; body.scale.set(s + k * 0.03, s - k * 0.05, s + k * 0.03);
    },
  };
}

// Small pictures of the towers for the build tray.
export function thumbnails(env, types) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(200, 200); r.toneMapping = THREE.ACESFilmicToneMapping;
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, 0.1, 20); c.position.set(1.9, 2.9, 4.6); c.lookAt(0, 0.78, 0);
  s.environment = env(r); const k = new THREE.DirectionalLight('#fff0d8', 3); k.position.set(-3, 5, 4); s.add(k); const out = {};
  for (const t of types) { const m = towerModel(t); m.update(0.6, 0.01, 0.7); m.update(0.6, 1, 0.7); s.add(m.group); r.render(s, c); out[t] = r.domElement.toDataURL('image/webp', 0.9); s.remove(m.group); }
  r.dispose(); r.forceContextLoss(); return out;
}
