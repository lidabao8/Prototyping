// The room and the board. The board is a slate slab in the shape of z = f(x, y), like the
// plaster surface models that mathematics departments kept in glass cabinets.
import * as THREE from 'three';
import { BOARD } from './data.js';
import { rng } from './sim.js';
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js';

export const mats = {
  plaster: new THREE.MeshStandardMaterial({ color: '#e6e0d4', roughness: 0.82 }),
  brass: new THREE.MeshStandardMaterial({ color: '#c89b4e', metalness: 1, roughness: 0.27 }),
  darkBrass: new THREE.MeshStandardMaterial({ color: '#7d5a2c', metalness: 1, roughness: 0.42 }),
  walnut: new THREE.MeshPhysicalMaterial({ color: '#4a2a1e', roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  steel: new THREE.MeshStandardMaterial({ color: '#aeb8c4', metalness: 1, roughness: 0.22 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#dff7ef', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.35, clearcoat: 1, envMapIntensity: 2 }),
};

export function environment(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#2b1d38');
  const box = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box('#ffdfb4', 9, -8, 9, 4, 7, 5); box('#8fb4ff', 3.2, 10, 5, -6, 5, 9); box('#ffb3a0', 1.8, 2, 3, 11, 12, 2); box('#fff3df', 3.5, 0, 12, 0, 8, 3); box('#5d3a6e', 1, 0, -8, 0, 30, 30);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
}

export function room(scene) {
  scene.background = new THREE.Color('#1d1327'); scene.fog = new THREE.Fog('#2a1b38', 45, 120);
  const key = new THREE.DirectionalLight('#ffe2bd', 3.1); key.position.set(-13, 21, 9); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 3;
  Object.assign(key.shadow.camera, { left: -19, right: 19, top: 15, bottom: -15, near: 4, far: 50 });
  const rim = new THREE.DirectionalLight('#7f9dff', 0.9); rim.position.set(12, 8, -14);
  scene.add(key, rim, new THREE.HemisphereLight('#c9b4ff', '#3a1f2a', 0.35));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(140, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#33203f', roughness: 0.62 }));
  floor.position.y = -3.6; floor.receiveShadow = true; scene.add(floor);

  // Cabinet pieces around the board, soft in the background.
  const set = new THREE.Group(); scene.add(set);
  const put = (geo, mat, x, z, y, s) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.setScalar(s); m.castShadow = true; set.add(m);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 1.6, 48), mats.walnut); p.position.set(x, -2.8, z); set.add(p);
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.09, 12, 64).rotateX(Math.PI / 2), mats.brass); r.position.set(x, -2, z); set.add(r); return m;
  };
  const plaster2 = mats.plaster.clone(); plaster2.side = 2;
  const knot = put(new THREE.TorusKnotGeometry(1.5, 0.42, 220, 28), mats.plaster, -23, -13, 1.2, 1.05);
  const klein = new ParametricGeometry((u, v, t) => {
    u *= Math.PI * 2; v *= Math.PI * 2; const r = 1.6, c = Math.cos(u / 2), s = Math.sin(u / 2), a = r + c * Math.sin(v) - s * Math.sin(2 * v);
    t.set(a * Math.cos(u), s * Math.sin(v) + c * Math.sin(2 * v), a * Math.sin(u));
  }, 72, 36);
  const k2 = put(klein, plaster2, 23, -14, 1, 0.95);
  const breather = new ParametricGeometry((u, v, t) => { // Pseudosphere (tractricoid)
    const a = (u - 0.5) * 6, b = v * Math.PI * 2, s = 1 / Math.cosh(a); t.set(s * Math.cos(b) * 2, (a - Math.tanh(a)) * 1.25, s * Math.sin(b) * 2);
  }, 60, 40);
  put(breather, plaster2, 0, -21, 1.1, 1.05);
  // String model of a hyperboloid.
  const pts = []; for (let i = 0; i < 64; i++) for (const d of [1.9, -1.9]) { const a = i / 64 * Math.PI * 2; pts.push(Math.cos(a) * 2, -2, Math.sin(a) * 2, Math.cos(a + d) * 2, 2.4, Math.sin(a + d) * 2); }
  const lg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  for (const [x, z] of [[-13, -20], [27, 3]]) {
    const l = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#e8a06a' })); l.position.set(x, 0, z); set.add(l);
    put(new THREE.TorusGeometry(2, 0.1, 12, 64).rotateX(Math.PI / 2), mats.brass, x, z, 2.4, 1);
  }
  put(new THREE.IcosahedronGeometry(1.9, 0), mats.plaster, 13, -20, 0.1, 1);
  put(new THREE.DodecahedronGeometry(1.8, 0), mats.brass, -27, 3, -0.1, 1);
  return { key, tick: t => { knot.rotation.y = t * 0.12; k2.rotation.y = -t * 0.1; } };
}

const W = BOARD.w, D = BOARD.d;
const CHALK = ['\u222b e\u02e3 dx = e\u02e3 + C', 'd/dx x\u207f = n x\u207f\u207b\u00b9', 'e^(i\u03c0) + 1 = 0', '\u03a3 1/n\u00b2 = \u03c0\u00b2/6', '1729 = 1\u00b3 + 12\u00b3', 'x\u2212x = 0', '\u2202f/\u2202y', 'a\u00b2 + b\u00b2 = c\u00b2', 'lim 1/n = 0', '\u221a2 \u2209 \u211a', 'n \u2261 0 (mod p)', 'ln e\u02e3 = x'];

function paint(map, paths) {
  const S = 128, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = b.width = W * S; c.height = b.height = D * S;
  const g = c.getContext('2d'), h = b.getContext('2d'), r = rng(map.id.length * 99 + 5), X = x => (x + W / 2) * S, Z = z => (z + D / 2) * S;
  const base = { line: ['#23464a', '#17343a'], sine: ['#27405c', '#192c45'], saddle: ['#2d4a3c', '#1b352c'] }[map.id];
  const gr = g.createRadialGradient(X(-3), Z(-2), 0, X(0), Z(0), W * S * 0.62); gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  h.fillStyle = '#808080'; h.fillRect(0, 0, b.width, b.height);
  // Wiped chalk and scratches.
  for (let i = 0; i < 90; i++) {
    const x = r() * c.width, y = r() * c.height, a = r() * 3, l = 150 + r() * 700;
    g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, -70, 0, 70); q.addColorStop(0, 'rgba(220,235,230,0)'); q.addColorStop(0.5, `rgba(220,235,230,${0.012 + r() * 0.03})`); q.addColorStop(1, 'rgba(220,235,230,0)'); g.fillStyle = q; g.fillRect(-l / 2, -70, l, 140); g.restore();
  }
  for (let i = 0; i < 26000; i++) { const v = r() > 0.5; g.fillStyle = v ? 'rgba(235,245,240,.06)' : 'rgba(0,0,0,.09)'; const s = 1 + r() * 3; const x = r() * c.width, y = r() * c.height; g.fillRect(x, y, s, s); h.fillStyle = v ? '#8d8d8d' : '#707070'; h.fillRect(x, y, s, s); }
  // Coordinate grid. The origin is where the path ends.
  const o = paths[0].at(1e9), ox = Math.round(o.x), oz = Math.round(o.z);
  const line = (x0, y0, x1, y1, w, a) => { g.lineWidth = w; g.strokeStyle = `rgba(226,240,234,${a})`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  for (let x = -W / 2; x <= W / 2; x++) line(X(x), 0, X(x), c.height, 2, x % 5 === 0 ? 0.17 : 0.075);
  for (let z = -8; z <= 8; z++) line(0, Z(z), c.width, Z(z), 2, z % 5 === 0 ? 0.17 : 0.075);
  line(0, Z(oz), c.width, Z(oz), 6, 0.42); line(X(ox), 0, X(ox), c.height, 6, 0.42);
  g.fillStyle = 'rgba(226,240,234,.5)'; g.font = `italic ${S * 0.34}px "DM Serif Display", serif`; g.textAlign = 'center';
  for (let x = -12; x <= 12; x += 3) if (x) g.fillText(String(x).replace('-', '\u2212'), X(ox + x), Z(oz) + S * 0.42);
  for (let z = -9; z <= 9; z += 3) if (z) g.fillText(String(z).replace('-', '\u2212'), X(ox) - S * 0.35, Z(oz - z) + S * 0.12);
  // Notes in chalk, only where there is room.
  let n = 0; const used = [];
  for (let i = 0; i < 900 && n < 11; i++) {
    const x = -11.5 + r() * 23, z = -7.4 + r() * 14.8; if (paths.some(p => p.dist(x, z) < 1.35 || p.dist(x - 1.4, z) < 1.3 || p.dist(x + 1.4, z) < 1.3) || Math.abs(z - oz) < 0.9 || Math.abs(x - ox) < 2 || Math.abs(x) > 11 || used.some(u => Math.abs(u[0] - x) < 4 && Math.abs(u[1] - z) < 0.9)) continue; used.push([x, z]);
    g.save(); g.translate(X(x), Z(z)); g.rotate((r() - 0.5) * 0.35); g.fillStyle = `rgba(232,242,236,${0.2 + r() * 0.16})`; g.font = `italic ${S * (0.38 + r() * 0.2)}px "DM Serif Display", serif`; g.fillText(CHALK[n++], 0, 0); g.restore();
  }
  // The path.
  const stroke = (q, w, col, dx = 0) => paths.forEach(p => { q.lineWidth = w * S; q.strokeStyle = col; q.lineJoin = q.lineCap = 'round'; q.beginPath(); p.p.forEach((a, i) => q[i ? 'lineTo' : 'moveTo'](X(a.x) + dx, Z(a.z) + dx)); q.stroke(); });
  g.filter = 'blur(14px)'; stroke(g, 1.75, 'rgba(6,10,14,.6)'); g.filter = 'none';
  stroke(g, 1.36, '#b8ac98'); stroke(g, 1.2, '#cfc4b1'); stroke(h, 1.36, '#606060');
  // Tiles across the path.
  for (const p of paths) for (let s = 0; s < p.len; s += 0.72) { const a = p.at(s, 0.6), q = p.at(s, -0.6); g.lineWidth = 3; g.strokeStyle = 'rgba(80,60,55,.28)'; g.beginPath(); g.moveTo(X(a.x), Z(a.z)); g.lineTo(X(q.x), Z(q.z)); g.stroke(); h.lineWidth = 5; h.strokeStyle = '#303030'; h.beginPath(); h.moveTo(X(a.x), Z(a.z)); h.lineTo(X(q.x), Z(q.z)); h.stroke(); }
  const tex = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return [tex(c, true), tex(b, false)];
}

export class Board {
  constructor(scene, map, paths) {
    this.map = map; this.paths = paths; this.group = new THREE.Group(); this.scene = scene; scene.add(this.group);
    const nx = 112, nz = 68, H = map.height, base = -2.1, pos = [], uv = [], idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * W, z = (j / nz - 0.5) * D; pos.push(x, H(x, z), z); uv.push(i / nx, 1 - j / nz); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    this.tex = paint(map, paths);
    const top = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.tex[0], bumpMap: this.tex[1], bumpScale: 2.5, roughness: 0.74 })); top.receiveShadow = true; this.group.add(top); this.top = top;
    // Sides in plaster, with a brass line along the edge.
    const rim = []; const seg = 60;
    for (let i = 0; i < seg; i++) rim.push([(i / seg - 0.5) * W, D / 2]); for (let i = 0; i < seg; i++) rim.push([W / 2, (0.5 - i / seg) * D]);
    for (let i = 0; i < seg; i++) rim.push([(0.5 - i / seg) * W, -D / 2]); for (let i = 0; i < seg; i++) rim.push([-W / 2, (i / seg - 0.5) * D]);
    const sp = [], si = []; rim.forEach(([x, z]) => sp.push(x, H(x, z), z, x, base, z));
    rim.forEach((_, i) => { const a = i * 2, b = ((i + 1) % rim.length) * 2; si.push(a, a + 1, b, b, a + 1, b + 1); });
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setIndex(si); const sg2 = sg.toNonIndexed(); sg2.computeVertexNormals();
    const side = new THREE.Mesh(sg2, new THREE.MeshStandardMaterial({ color: '#d8cfbf', roughness: 0.8, side: 2 })); side.castShadow = side.receiveShadow = true; this.group.add(side);
    const tube = (pts, r, m, closed) => { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0), pts.length * 2, r, 6, closed), m); t.castShadow = t.receiveShadow = true; this.group.add(t); };
    tube(rim.map(([x, z]) => new THREE.Vector3(x, H(x, z), z)), 0.1, mats.brass, true);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(W + 1.4, 0.7, D + 1.4), mats.walnut); foot.position.y = base - 0.35; foot.receiveShadow = foot.castShadow = true; this.group.add(foot);
    // Brass rails beside the path.
    for (const p of paths) for (const o of [-0.7, 0.7]) {
      const pts = []; for (let s = 0; s <= p.len - 1; s += 0.4) { const a = p.at(s, o); if (Math.abs(a.x) < W / 2) pts.push(new THREE.Vector3(a.x, H(a.x, a.z) + 0.03, a.z)); }
      tube(pts, 0.05, mats.brass, false);
    }
    // The origin: what the player protects.
    const e = paths[0].at(1e9); this.origin = new THREE.Group(); this.origin.position.set(e.x, H(e.x, e.z), e.z);
    const add = (geo, m, y, k) => { const q = new THREE.Mesh(geo, m); q.position.y = y; q.castShadow = q.receiveShadow = true; this.origin.add(q); if (k) this[k] = q; return q; };
    add(new THREE.CylinderGeometry(1, 1.12, 0.22, 48), mats.walnut, 0.11); add(new THREE.TorusGeometry(1, 0.06, 10, 64).rotateX(Math.PI / 2), mats.brass, 0.22);
    this.glow = new THREE.MeshStandardMaterial({ color: '#fff0cf', emissive: '#ffca70', emissiveIntensity: 2.2, roughness: 0.4 });
    add(new THREE.SphereGeometry(0.34, 32, 24), this.glow, 0.95, 'core');
    add(new THREE.TorusGeometry(0.62, 0.04, 10, 64), mats.brass, 0.95, 'r1'); add(new THREE.TorusGeometry(0.76, 0.04, 10, 64), mats.brass, 0.95, 'r2');
    this.group.add(this.origin); this.hit = 0;
  }
  h(x, z) { return this.map.height(x, z); }
  tick(t, dt) {
    this.hit = Math.max(0, this.hit - dt * 1.5); this.r1.rotation.set(t * 0.5, t * 0.8, 0); this.r2.rotation.set(-t * 0.6, 0, t * 0.4);
    this.core.scale.setScalar(1 + Math.sin(t * 2) * 0.03 - this.hit * 0.35); this.glow.emissive.set(this.hit > 0.05 ? '#ff4a2a' : '#ffca70');
  }
  dispose() { this.scene.remove(this.group); this.group.traverse(o => o.geometry && o.geometry.dispose()); this.tex.forEach(t => t.dispose()); }
}
