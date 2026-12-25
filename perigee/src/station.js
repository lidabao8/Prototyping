// The station: grid, hull meshes, collision, machines, and life support.
import * as THREE from 'three';
import { CELL, BUILDS, PROC, CROPS, KWH, ITEMS, WORLDS, ORBIT } from './data.js';
import { PIECES, OUTSIDE } from './structure.js';
import { Kit, V3 } from './geo.js';
import { buildEquip } from './equip.js';
import { SIZE } from './equip2.js';
import { prop } from './props.js';
import { U } from './mats.js';
import { MACH } from './machines.js';
import { ROOM, room, isRoom, refuse, slotOk, spot, cupola, roomSum, BED } from './cells.js';
import { SHAPE, SHADE } from './models/rooms.js';
import { SIG } from './signal.js';
export const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export const key = (x, y, z) => x + ',' + y + ',' + z;
export const pressurized = c => !!c && c.type !== 'truss';
const cl = THREE.MathUtils.clamp, sm = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp, damp = THREE.MathUtils.damp;
const ups = [V3(0, 1, 0), V3(0, 1, 0), V3(0, 0, -1), V3(0, 0, -1), V3(0, 1, 0), V3(0, 1, 0)];
export const faceN = DIRS.map(d => V3(...d));
const faceM = DIRS.map((d, i) => new THREE.Matrix4().makeBasis(ups[i].clone().cross(faceN[i]), ups[i], faceN[i]));
export const faceX = i => ups[i].clone().cross(faceN[i]), faceY = i => ups[i].clone();
const PG = {}; const pieceGeos = n => PG[n] ||= PIECES[n]();
export const hash = (x, y, z, d) => (Math.imul(x * 73 + y * 179 + z * 283 + d * 37 + 9001, 2654435761) >>> 0) / 4294967296;

// Hull drawing and collision for a set of cells. The station and the wrecks both use it.
export class Hull {
  constructor(parent, matsIn, matsOut, proxies = true) { this.g = new THREE.Group(); parent.add(this.g); this.mi = matsIn; this.mo = matsOut; this.inst = {}; this.cells = new Map(); this.boxes = []; this.off = V3(); this.prox = proxies; }
  cell(x, y, z) { return this.cells.get(key(x, y, z)); }
  nb(c, d, n = 1) { const D = DIRS[d]; return this.cell(c.x + D[0] * n, c.y + D[1] * n, c.z + D[2] * n); }
  center(c, o = V3()) { return o.set(c.x * CELL, c.y * CELL, c.z * CELL); }
  open(c, d) { const n = this.nb(c, d); return pressurized(c) && pressurized(n) && !(c.torn?.[d]) && !(c.type === 'airlock' && c.out === d) && !(n.type === 'airlock' && n.out === (d ^ 1)); }
  extAt() { return null; }
  put(name, m) { const k = name; m.c = this.cur; (this.want[k] ||= []).push(m); }
  rebuild() {
    this.want = {}; this.boxes = []; this.domes = null; const B = (min, max, ref) => { const b = { min, max, ...ref }; this.boxes.push(b); return b; };
    const slab = (c, d, u0, u1, v0, v1, w0, w1, ref) => { const X = faceX(d), Y = faceY(d), N = faceN[d], o = this.center(c); const p = [], add = (u, v, w) => p.push(o.clone().addScaledVector(X, u).addScaledVector(Y, v).addScaledVector(N, w)); add(u0, v0, w0); add(u1, v1, w1); return B(p[0].clone().min(p[1]), p[0].clone().max(p[1]), { cell: c, dir: d, ...ref }); };
    this.slab = slab;
    for (const c of this.cells.values()) { this.cur = c;
      const base = new THREE.Matrix4().makeTranslation(c.x * CELL, c.y * CELL, c.z * CELL), M = d => base.clone().multiply(faceM[d]);
      if (c.type === 'truss') {
        this.put('node', base); slab(c, 0, -.82, .82, -.82, .82, -.82, .82, { dir: -1 });
        for (let d = 0; d < 6; d++) if (this.nb(c, d) || this.extAt(c, d) || c.arms?.[d]) { this.put('arm', M(d)); slab(c, d, -.8, .8, -.8, .8, .82, 2.18, {}); if (c.shield?.[d]) { this.put('shield', M(d)); } }
        continue;
      }
      if (SHAPE[c.type]) { // the room types of cells.js
        const pass = (d, R = 2.2, w0 = 1.88, w1 = 2.22) => { const a = 1.06; slab(c, d, -R, -a, -R, R, w0, w1, {}); slab(c, d, a, R, -R, R, w0, w1, {}); slab(c, d, -a, a, a, R, w0, w1, {}); slab(c, d, -a, a, -R, -a, w0, w1, {}); };
        SHAPE[c.type](this, c, { base, M, pass, slab: (...a) => slab(c, ...a), shield: (d, m) => { if (c.shield?.[d]) { this.put('shield', m); slab(c, d, -2.05, 2.05, -2.05, 2.05, 2.2, 2.52, { shield: 1 }); } } }); continue; }
      this.put('frame', base);
      Hull.fit?.(this, c, base); // events.js: a fan and a breaker box in each module
      for (let d = 0; d < 6; d++) {
        if (c.torn?.[d]) continue; const m = M(d), h = hash(c.x, c.y, c.z, d), hole = this.open(c, d), out = c.type === 'airlock' && c.out === d;
        if (hole || out) {
          this.put('door', m); if (out) this.put('doorOut', m); const a = 1.06; slab(c, d, -2.2, -a, -2.2, 2.2, 1.88, 2.22, {}); slab(c, d, a, 2.2, -2.2, 2.2, 1.88, 2.22, {}); slab(c, d, -a, a, a, 2.2, 1.88, 2.22, {}); slab(c, d, -a, a, -2.2, -a, 1.88, 2.22, {});
        } else {
          slab(c, d, -2.2, 2.2, -2.2, 2.2, 1.9, 2.2, { solid: 1 });
          if (c.win?.[d]) this.put('win', m); else { this.put(d === 2 ? 'ceil' : d === 3 ? 'floor' : h < .62 ? 'inA' : 'inB', m); if (!pressurized(this.nb(c, d))) this.put(h * 7 % 1 < .66 ? 'outA' : 'outB', m); }
          if (c.shield?.[d]) { this.put('shield', m); slab(c, d, -2.05, 2.05, -2.05, 2.05, 2.2, 2.52, { shield: 1 }); }
        }
      }
    }
    for (const name in this.want) for (const mat in pieceGeos(name)) {
      const k = name + mat, L = this.want[name]; let I = this.inst[k]; if (!I || I.capa < L.length) { if (I) { this.g.remove(I); I.dispose(); } const capa = L.length + 6; I = this.inst[k] = new THREE.InstancedMesh(pieceGeos(name)[mat], (OUTSIDE[name] ? this.mo : this.mi)[mat], capa); I.capa = capa; I.frustumCulled = false; I.receiveShadow = mat !== 'glass' && mat !== 'glow' && mat !== 'lamp'; I.castShadow = (name === 'node' || name === 'arm' || name === 'doorOut') && I.receiveShadow && mat !== 'decal'; this.g.add(I); }
      I.count = L.length; L.forEach((m, i) => I.setMatrixAt(i, m)); I.instanceMatrix.needsUpdate = true; if (this.tint) this.tint(I, name, mat, L);
    }
    for (const k in this.inst) if (!Object.keys(this.want).some(n => k.startsWith(n) && pieceGeos(n)[k.slice(n.length)])) this.inst[k].count = 0;
    this.shadows();
  }
  shadows() { // plain slabs cast the hull shadow, which costs far less than the detailed walls
    if (this.sh) { this.g.remove(this.sh); this.sh.geometry.dispose(); } const pos = []; const q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (const c of this.cells.values()) if (pressurized(c)) for (let d = 0; d < 6; d++) {
      if (c.torn?.[d]) continue; const o = this.center(c), X = faceX(d), Y = faceY(d), N = faceN[d], P = (u, v, w) => { const p = o.clone().addScaledVector(X, u).addScaledVector(Y, v).addScaledVector(N, w); return [p.x, p.y, p.z]; }; if (SHADE[c.type]?.(this, c, d, q, P)) continue;
      const hole = this.open(c, d) || (c.type === 'airlock' && c.out === d), win = c.win?.[d]; const r = hole ? 1.1 : win ? 1.09 : 0, n = 24;
      for (const w of [1.98, 2.12]) { if (!r) { q(P(-2.2, -2.2, w), P(2.2, -2.2, w), P(2.2, 2.2, w), P(-2.2, 2.2, w)); continue; } for (let i = 0; i < n; i++) { const a = i / n * 6.28318531, b = (i + 1) / n * 6.28318531, R = t => 2.2 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); q(P(Math.cos(a) * r, Math.sin(a) * r, w), P(Math.cos(a) * R(a), Math.sin(a) * R(a), w), P(Math.cos(b) * R(b), Math.sin(b) * R(b), w), P(Math.cos(b) * r, Math.sin(b) * r, w)); } }
      if (win) { const e = .05; q(P(-r, -e, 2.08), P(r, -e, 2.08), P(r, e, 2.08), P(-r, e, 2.08)); q(P(-e, -r, 2.08), P(e, -r, 2.08), P(e, r, 2.08), P(-e, r, 2.08)); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.sh = new THREE.Mesh(g, Hull.shm ||= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide })); this.sh.castShadow = true; this.sh.frustumCulled = false; this.sh.renderOrder = -5; if (pos.length) this.g.add(this.sh);
  }
  ray(o, d, max, skip) {
    let best = null, bt = max; const ox = o.x - this.off.x, oy = o.y - this.off.y, oz = o.z - this.off.z, ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9);
    for (const b of this.boxes) { if (b.off || skip && skip(b)) continue; let t1 = (b.min.x - ox) * ix, t2 = (b.max.x - ox) * ix; let a = Math.min(t1, t2), c = Math.max(t1, t2); t1 = (b.min.y - oy) * iy; t2 = (b.max.y - oy) * iy; a = Math.max(a, Math.min(t1, t2)); c = Math.min(c, Math.max(t1, t2)); t1 = (b.min.z - oz) * iz; t2 = (b.max.z - oz) * iz; a = Math.max(a, Math.min(t1, t2)); c = Math.min(c, Math.max(t1, t2)); if (c >= Math.max(a, 0) && a < bt && a > 0) { bt = a; best = b; } }
    if (!best) return null; const p = o.clone().addScaledVector(d, bt), n = V3(), q = p.clone().sub(this.off); let m = 1e9; for (const [k, i] of [['x', 0], ['y', 1], ['z', 2]]) { const a = Math.abs(q[k] - best.min[k]), c = Math.abs(q[k] - best.max[k]); if (a < m) { m = a; n.set(0, 0, 0); n[k] = -1; } if (c < m) { m = c; n.set(0, 0, 0); n[k] = 1; } } return { t: bt, b: best, p, n };
  }
  push(p, r, v, onHit) {
    let hit = 0; for (const b of this.boxes) { if (b.off) continue; const x = p.x - this.off.x, y = p.y - this.off.y, z = p.z - this.off.z; if (x < b.min.x - r || x > b.max.x + r || y < b.min.y - r || y > b.max.y + r || z < b.min.z - r || z > b.max.z + r) continue;
      const cx = cl(x, b.min.x, b.max.x), cy = cl(y, b.min.y, b.max.y), cz = cl(z, b.min.z, b.max.z); let dx = x - cx, dy = y - cy, dz = z - cz, l = Math.hypot(dx, dy, dz), pen;
      if (l >= r) continue; if (l < 1e-5) { const e = [[x - b.min.x, -1, 0, 0], [b.max.x - x, 1, 0, 0], [y - b.min.y, 0, -1, 0], [b.max.y - y, 0, 1, 0], [z - b.min.z, 0, 0, -1], [b.max.z - z, 0, 0, 1]].sort((a, c) => a[0] - c[0])[0]; dx = e[1]; dy = e[2]; dz = e[3]; pen = r + e[0]; } else { dx /= l; dy /= l; dz /= l; pen = r - l; }
      p.x += dx * pen; p.y += dy * pen; p.z += dz * pen; if (v) { const k = v.x * dx + v.y * dy + v.z * dz; if (k < 0) { hit = Math.max(hit, -k); v.x -= dx * k * 1.08; v.y -= dy * k * 1.08; v.z -= dz * k * 1.08; } } } return hit; }
}

const PRIO = ['scrubber', 'o2gen', 'heater', 'suppress', 'water', 'recycler', 'sabatier', 'laser', 'guidance', 'nav', 'dish', 'hydro', 'bed', 'research', 'galley', 'furnace'];
const prio = e => (PRIO.indexOf(e.type) + 1) || 99; // machines that are not in the list get power last
let uid = 1;
export class Station extends Hull {
  constructor(scene, mats, world) {
    super(scene, mats.int, mats.ext); this.mats = mats; this.world = world; this.W = WORLDS[world]; this.eqs = []; this.leaks = []; this.doors = [];
    this.air = { o2: 21, co2: .35, n2: 79 }; this.T = 21.5; this.water = 6; this.prop = 0; this.bat = 5; this.alt = 420; this.lamp = 1; this.stat = {}; this.time = 0; this.mod = { rad: 1, bat: 1, crop: 1 }; this.use = 1; this.sunV = V3(0, 1, 0); this.sunI = 1;
    this.eg = new THREE.Group(); scene.add(this.eg); this.fx = null; this.emit = () => { }; this.sfx = () => { };
  }
  static start(scene, mats, world) {
    const s = new Station(scene, mats, world); s.add(0, 0, 0, 'module', { win: { 3: 1 } }); s.add(1, 0, 0, 'airlock', { out: 0 }); s.add(0, 0, 1, 'truss'); s.add(0, 0, 2, 'truss');
    s.rebuild(); const q = (t, x, y, z, d, sl = 0) => s.place(t, s.cell(x, y, z), d, sl, 0, true);
    q('monitor', 0, 0, 0, 5, 2); q('scrubber', 0, 0, 0, 5, 1); q('battery', 0, 0, 0, 4, 0); q('solar', 0, 0, 2, 0); for (const [t, x, y, z, d, sl] of s.W.start) q(t, x, y, z, d, sl); s.bat = 6; s.rebuild(); return s;
  }
  add(x, y, z, type, o = {}) { const c = { x, y, z, type, ...o }; this.cells.set(key(x, y, z), c); return c; }
  extAt(c, d) { return this.eqs?.find(e => e.kind === 'ext' && e.cell === c && e.dir === d); }
  reserved(x, y, z) { const k = key(x, y, z); for (const e of this.eqs) if (e.kind === 'ext') { const D = DIRS[e.dir]; for (let i = 1; i <= BUILDS[e.type].reach; i++) if (key(e.cell.x + D[0] * i, e.cell.y + D[1] * i, e.cell.z + D[2] * i) === k) return 'Equipment is in the way'; } for (const c of this.cells.values()) if (c.type === 'airlock') { const D = DIRS[c.out]; if (key(c.x + D[0], c.y + D[1], c.z + D[2]) === k) return 'That would block the airlock'; } else if (c.type === 'dome') { const D = DIRS[c.out]; if (key(c.x + D[0], c.y + D[1], c.z + D[2]) === k) return 'That would block the view from the dome'; } return ''; }
  get n() { return roomSum(this.cells.values(), 'vol'); } // air volume, in modules
  has(t) { return this.eqs.filter(e => e.type === t && e.hp > 0).length; }
  share(t) { let n = 0; for (const e of this.eqs) if (e.type === t && e.hp > 0) n += e.cap ?? 1; return n; } // like has(), but a unit with a fault counts for less. e.cap: its share of the rated output, e.duty: its extra use of power (events.js, wear.js)
  canCell(c, d, type) { if (!c) return 'Aim at the station'; const D = DIRS[d], x = c.x + D[0], y = c.y + D[1], z = c.z + D[2]; if (this.cell(x, y, z)) return 'There is no room'; if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 9) return 'Too far from the core'; if (c.win?.[d]) return 'A window is here'; if (c.shield?.[d]) return 'A debris shield is here'; if (this.eqs.some(e => e.cell === c && e.dir === d)) return c.type === 'storage' ? 'The cargo frame is on this wall' : 'Clear the equipment from this wall first'; if (this.hung?.(c, d)) return 'Take down what hangs on this wall first'; const r = this.reserved(x, y, z); if (r) return r;
    if (type !== 'truss') for (let i = 0; i < 6; i++) { const n = this.cell(x + DIRS[i][0], y + DIRS[i][1], z + DIRS[i][2]); if (n && pressurized(n)) { if (n.win?.[i ^ 1] || n.shield?.[i ^ 1]) return 'It would cover a window or shield'; if (this.eqs.some(e => e.cell === n && e.dir === (i ^ 1))) return 'It would cover equipment next door'; if (this.hung?.(n, i ^ 1)) return 'It would cover what hangs next door'; } }
    if (type === 'dome' && this.cell(x + D[0], y + D[1], z + D[2])) return 'The dome needs open space in front of it';
    if (type === 'airlock') { if (!pressurized(c)) return 'Attach it to a module'; if (this.cell(x + D[0], y + D[1], z + D[2])) return 'The outer hatch needs open space'; } return ''; }
  canFace(c, d, type) { if (!c || d < 0) return 'Aim at a hull wall'; if (!pressurized(c)) return type === 'shield' ? 'Aim at a module wall' : 'Aim at a module wall'; if (this.nb(c, d)) return 'Something is attached here'; if (c.type === 'airlock' && c.out === d) return 'This is the outer hatch'; if (type === 'window' && c.win?.[d]) return 'A window is here'; if (type === 'shield' && c.shield?.[d]) return 'A shield is here'; if (type === 'shield' && c.win?.[d]) return 'It would block the window'; if (this.eqs.some(e => e.cell === c && e.dir === d && (e.kind === 'ext' || type === 'window'))) return 'Clear the equipment from this wall first'; if (type === 'window' && this.hung?.(c, d)) return 'Take down what hangs on this wall first'; return refuse(this, c, d, type, type); }
  canRack(c, d, s, type) { if (!pressurized(c) || d < 0) return 'Aim at a wall inside'; if (c.type === 'airlock') return 'Keep the airlock clear'; if (this.open(c, d)) return 'This is a passage'; if (c.win?.[d]) return 'A window is here'; if (this.eqs.some(e => e.kind === 'rack' && e.cell === c && e.dir === d && e.slot === s)) return 'Another machine is here'; if (this.hung?.(c, d, s)) return 'Take down what hangs here first'; return refuse(this, c, d, 'rack', type) || slotOk(type, s); }
  canExt(c, d, type) { if (!c || d < 0) return 'Aim at the outside of the station'; if (this.nb(c, d)) return 'There is no room'; if (c.type === 'airlock' && c.out === d) return 'This is the outer hatch'; if (c.win?.[d]) return 'A window is here'; if (c.shield?.[d]) return 'A shield is here'; { const w = refuse(this, c, d, 'ext', type); if (w) return w; } if (this.extAt(c, d)) return 'Equipment is mounted here'; const D = DIRS[d]; for (let i = 1; i <= BUILDS[type].reach; i++) { const x = c.x + D[0] * i, y = c.y + D[1] * i, z = c.z + D[2] * i; if (this.cell(x, y, z)) return 'It needs more open space'; const r = this.reserved(x, y, z); if (r) return r; }
    return MACH[type]?.place?.(this, c, d) || ''; }
  matrix(kind, c, d, slot = 0, rot = 0) {
    const N = faceN[d], X = faceX(d), Y = faceY(d), p = this.center(c), m = new THREE.Matrix4();
    if (kind === 'ext') { p.addScaledVector(N, 2.2); m.makeBasis(X, Y, N); } else { p.addScaledVector(N, 1.905).addScaledVector(X, slot & 1 ? .82 : -.82).addScaledVector(Y, slot & 2 ? .82 : -.82); const z = N.clone().negate(); m.makeBasis(Y.clone().cross(z), Y, z); }
    m.multiply(new THREE.Matrix4().makeRotationZ(rot * Math.PI / 2)); return m.setPosition(p);
  }
  place(type, c, d, slot = 0, rot = 0, instant = false) {
    const kind = BUILDS[type]?.kind || 'rack', e = { id: uid++, type, kind, cell: c, dir: d, slot, rot, on: true, hp: 1, run: 0, want: false, st: {}, dep: instant ? 1 : 0, age: 0 };
    if (type === 'hydro') e.st.p = Array(8).fill(null).length && { seed: null, t: 0 }; if (type === 'locker') e.st.inv = {}; if (PROC[type]) e.st = { r: -1, n: 0, t: 0, out: {} }; if (type === 'water') e.st = { ice: 0, t: 0 }; if (type === 'net') e.st = { inv: {}, n: 0 }; if (type === 'laser') e.st = { cd: 0 }; MACH[type]?.init?.(e);
    this.mount(e); this.eqs.push(e); this.rebuild(); return e;
  }
  mount(e) { const g = buildEquip(e.type); g.matrixAutoUpdate = false; g.matrix.copy(this.matrix(e.kind, e.cell, e.dir, e.slot, e.rot)); g.matrixWorldNeedsUpdate = true; if (e.kind === 'ext') g.traverse(o => { }); this.eg.add(g); e.g = g; e.p = g.userData.p; e.pos = V3().setFromMatrixPosition(g.matrix); e.fwd = V3().setFromMatrixColumn(g.matrix, 2); if (e.kind === 'rack') g.traverse(o => { if (o.isMesh) o.castShadow = false; if (o.isMesh && o.name && this.mats.int[o.name] && o.material === this.mats.ext[o.name]) o.material = this.mats.int[o.name]; }); }
  remove(e) { MACH[e.type]?.gone?.(this, e); this.eg.remove(e.g); e.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); } }); this.eqs.splice(this.eqs.indexOf(e), 1); this.rebuild(); }
  canRemoveCell(c) { if (c.x === 0 && c.y === 0 && c.z === 0) return 'This is the core module'; if (this.eqs.some(e => e.cell === c && !BUILDS[e.type]?.fixed)) return 'Remove the equipment on it first'; if (this.hung?.(c)) return 'Take down what hangs in it first'; if (c.type === 'airlock' && [...this.cells.values()].filter(q => q.type === 'airlock').length < 2) return 'This is the only airlock'; const seen = new Set(['0,0,0']), st = [this.cell(0, 0, 0)]; while (st.length) { const q = st.pop(); for (let d = 0; d < 6; d++) { const n = this.nb(q, d); if (n && n !== c && !seen.has(key(n.x, n.y, n.z))) { seen.add(key(n.x, n.y, n.z)); st.push(n); } } } return seen.size < this.cells.size - 1 ? 'Other parts hang from this one' : ''; }
  removeCell(c) { for (const e of this.eqs.filter(e => e.cell === c)) this.remove(e); this.cells.delete(key(c.x, c.y, c.z)); this.leaks = this.leaks.filter(l => { if (l.cell === c) this.eg.remove(l.g); return l.cell !== c; }); this.rebuild(); }
  rebuild() {
    super.rebuild(); for (const e of this.eqs) {
      const m = e.g.matrix, add = (a, b) => { const p = V3(...a).applyMatrix4(m), q = V3(...b).applyMatrix4(m); this.boxes.push({ min: p.clone().min(q), max: p.clone().max(q), eq: e, cell: e.cell, dir: e.dir }); };
      if (BUILDS[e.type]?.fixed) add([-2.07, -.43, 0], [.43, 2.07, .5]); else if (e.kind === 'rack') add([-.74, -.74, 0], [.74, .74, e.type === 'bunk' ? .28 : .46]); else { const S = { solar: [.8, .8, .95], radiator: [1.5, .5, .32], net: [.8, .8, .45], dish: [.7, .7, 1.2], thruster: [1.0, 1.0, 2.2], tank: [1.05, 1.05, 3.4], rtg: [.9, .9, 2.8], laser: [.8, .8, 1.5] }[e.type] || MACH[e.type]?.size || SIZE[e.type] || [.8, .8, 1.5]; add([-S[0], -S[1], 0], S); if (e.type === 'radiator') add([-1.55, -.06, .3], [1.55, .06, 4.0]); }
    }
    // hatches
    const old = this.doors; this.doors = []; for (const c of this.cells.values()) if (c.type === 'airlock') { c.st ||= { p: 1, inner: 1, outer: 0, to: 1, ph: 0 }; for (let d = 0; d < 6; d++) { const out = c.out === d; if (!out && !this.open(c, d)) continue; let D = old.find(o => o.c === c && o.d === d); if (!D) { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(faceM[d]).setPosition(this.center(c).addScaledVector(faceN[d], 2.06)); const gs = pieceGeos('leaf'); const mk = () => { const h = new THREE.Group(); for (const k in gs) { const q = new THREE.Mesh(gs[k], this.mats.int[k]); q.castShadow = q.receiveShadow = k === 'paint'; h.add(q); } return h; }; const a = mk(), b = mk(); b.rotation.z = Math.PI; g.add(a, b); this.eg.add(g); D = { c, d, out, g, a, b, v: 0 }; } else old.splice(old.indexOf(D), 1); D.box = this.slab(c, d, -1.1, 1.1, -1.1, 1.1, 1.98, 2.14, { door: D }); this.doors.push(D); } } for (const o of old) this.eg.remove(o.g);
    this.vol = this.occ(); this.dirty = true; const L = this.cells.values.bind(this.cells); this.nl = roomSum(L(), 'loss'); this.ns = roomSum(L(), 'sun'); this.nw = roomSum(L(), 'lamp'); this.after?.();
  }
  occ() { const o = []; for (const c of this.cells.values()) if (pressurized(c) && !room(c).clear) o.push([c.x, c.y, c.z]); return o; } // dust shows sunbeams, but not in glass rooms, where it would hide the view
  cellAt(p) { return this.cell(Math.round(p.x / CELL), Math.round(p.y / CELL), Math.round(p.z / CELL)) || (this.domes && cupola(this, p, CELL)) || undefined; }
  // Air at a point: 1 in the cabin, 0 in vacuum, between while an airlock pumps.
  ambient(p) { const c = this.cellAt(p); if (!pressurized(c)) return 0; if (c.type === 'airlock') return c.st.p; return 1; }
  cycle(c) { const s = c.st; if (s.ph) return false; s.to = s.p > .5 ? 0 : 1; s.ph = 1; s.t = 0; this.sfx('hatch', this.center(c)); return true; }

  get pressure() { return this.air.o2 + this.air.co2 + this.air.n2; }
  get waterCap() { return 20 + 40 * this.has('tank'); } get propCap() { return 60 + 60 * this.has('tank') + 160 * this.has('bigtank'); } get batCap() { return 10 * this.share('battery') * this.mod.bat + 14 * this.has('flywheel'); }
  tick(dt, breathing) { // dt in seconds
    const m = dt / 60, n = this.n, S = this.stat, A = this.air; this.time += dt; let gen = 0;
    for (const e of this.eqs) { e.want = false; if (e.hp <= 0 || !e.on) continue; if (e.type === 'solar') { const k = this.sunV.dot(e.fwd); e.out = 3 * Math.sqrt(Math.max(0, 1 - k * k)) * this.sunI * this.W.sun * e.dep * (e.cap ?? 1) * (this.sunK || 1); gen += e.out; } if (e.type === 'rtg') gen += e.out = 1.8 * (this.mod.rtg || 1); const X = MACH[e.type]; if (X?.gen) gen += X.gen(this, e) || 0;
      const s = e.st; e.want = { scrubber: A.co2 > .12, o2gen: A.o2 < 21.2 && this.water > .02, heater: this.T < 19 || (e.run && this.T < 20.5), water: s.ice > 0 && this.water < this.waterCap - .01, recycler: this.water < this.waterCap, sabatier: A.co2 > .3 && this.water < this.waterCap, hydro: s.p?.seed && s.p.t < 1 && this.water > .01, furnace: s.n > 0, galley: s.n > 0, nav: true, dish: true, laser: true }[e.type] || X?.want?.(this, e) || false; }
    const lights = this.nw; let av = gen + (this.bat > .001 ? 99 : 0), used = 0; const lit = av >= lights; if (lit) { av -= lights; used += lights; } this.dark = !lit;
    let inside = lit ? lights : 0, short = false; const L = this.eqs.filter(e => e.want).sort((a, b) => prio(a) - prio(b));
    for (const e of this.eqs) if (!e.want) e.run = 0; for (const e of L) { const q = (MACH[e.type]?.load?.(this, e) ?? BUILDS[e.type].load ?? 0) * (e.duty || 1); e.kw = q; if (av >= q) { av -= q; used += q; e.run = 1; if (e.kind === 'rack') inside += q; } else { e.run = 0; short = true; } }
    const cap = this.batCap; this.bat = cl(this.bat + (gen - used) * m, 0, cap); S.gen = gen; S.used = used; S.short = short || this.dark;
    // air
    if (breathing) { A.o2 -= .5 * m / n * breathing; A.co2 += .25 * m / n * breathing; }
    let rad = 0; for (const e of this.eqs) {
      if (e.type === 'radiator' && e.hp > 0) { e.out = 2.2 * this.mod.rad * ((this.T + 273) / 294) ** 4 * cl((this.T - 20.2) / 2, 0, 1) * e.dep * (e.cap ?? 1); rad += e.out; } if (!e.run) continue; const s = e.st; MACH[e.type]?.run?.(this, e, dt, m);
      if (e.type === 'scrubber') A.co2 -= Math.min(A.co2, .9 * m / n * cl(A.co2 / .45, 0, 1)); if (e.type === 'o2gen') { A.o2 += 1.5 * m / n; this.water -= .25 * m; }
      if (e.type === 'water') { s.t += m / .28; if (s.t >= 1) { s.t = 0; s.ice--; } this.water = Math.min(this.waterCap, this.water + 2 * m / .28); } if (e.type === 'recycler') this.water += .07 * m; if (e.type === 'sabatier') { A.co2 = Math.max(0, A.co2 - .5 * m / n); this.water += .06 * m; }
      if (e.type === 'hydro') { s.p.t = Math.min(1, s.p.t + dt / CROPS[s.p.seed].t * this.mod.crop * cl(1 - Math.abs(this.T - 21) / 16, .1, 1)); this.water -= .03 * m; A.o2 += .07 * m / n; A.co2 = Math.max(0, A.co2 - .06 * m / n); }
      if (PROC[e.type]) { const r = PROC[e.type][s.r]; s.t += dt / r.t * (e.type === 'furnace' ? this.mod.smelt || 1 : 1) * (this.haste?.(e) || 1); if (s.t >= 1) { s.t = 0; s.n--; for (const k in r.out) s.out[k] = (s.out[k] || 0) + r.out[k]; this.sfx('done', e.pos); this.emit('proc', e); } }
    }
    this.water = cl(this.water, 0, this.waterCap);
    let lk = 0; for (const l of this.leaks) lk += l.s; S.leak = lk; if (lk) { const f = Math.exp(-.09 * lk * m / n); A.o2 *= f; A.n2 *= f; A.co2 *= f; } A.o2 = Math.max(0, A.o2);
    // heat
    const wins = [...this.cells.values()].reduce((a, c) => a + (c.win ? DIRS.reduce((q, _, d) => q + (c.win[d] ? Math.max(0, this.sunV.dot(faceN[d])) : 0), 0) : 0), 0);
    S.sun = (.22 * this.ns + .3 * wins) * this.sunI * this.W.sun; S.loss = .30 * this.nl * this.W.cold * ((this.T + 273) / 294) ** 4; S.elec = inside + this.eqs.reduce((a, e) => a + (e.type === 'rtg' && e.hp > 0 ? pressurized(e.cell) ? .5 : .15 : 0), 0) + (this.heat || 0); this.heat = 0; S.body = .12; S.rad = rad; S.radCap = 2.2 * this.mod.rad * this.share('radiator'); const net = S.sun + S.elec + S.body - S.loss - rad; S.net = net; this.T = cl(this.T + net * m / (.5 * n), -80, 70);
    // orbit
    S.drag = .75 * Math.exp(-(this.alt - 420) / this.W.air) * this.W.drag * (1 + .05 * this.has('solar')) * (this.dragK || 1) * (this.airK || 1); /* airK: dust storms and plumes, see worlds.js */ if (this.alt < 600) this.alt -= S.drag * m * this.use;
    for (const e of this.eqs) { e.age += dt; if (e.dep < 1) e.dep = Math.min(1, e.dep + dt / 3.2); }
    for (const c of this.cells.values()) if (c.type === 'airlock') this.lock(c, dt);
  }
  lock(c, dt) { const s = c.st; if (!s.ph) return; s.t += dt; const op = s.to ? 'outer' : 'inner', nx = s.to ? 'inner' : 'outer'; if (s.ph === 1) { s[op] = Math.max(0, s[op] - dt / .75); if (s[op] <= 0) { s.ph = 2; s.t = 0; this.sfx(s.to ? 'fill' : 'vent', this.center(c)); } } else if (s.ph === 2) { s.p = cl(s.p + (s.to ? 1 : -1) * dt / 1.9, 0, 1); if (s.p === s.to) { s.ph = 3; if (!s.to) { this.air.o2 -= .12 / this.n; this.air.n2 -= .5 / this.n; } this.sfx('hatch', this.center(c)); } } else { s[nx] = Math.min(1, s[nx] + dt / .8); if (s[nx] >= 1) s.ph = 0; } }

  puncture(c, d, u, v, size = 1) { if (!c || !pressurized(c)) return null; let w; [u, v, w] = spot(this, c, d, u, v); const g = prop('puncture', this.mats.int), p = this.center(c).addScaledVector(faceN[d], w).addScaledVector(faceX(d), u).addScaledVector(faceY(d), v); g.position.copy(p); g.quaternion.setFromRotationMatrix(faceM[d]); g.rotateY(Math.PI); g.scale.setScalar(1.6); this.eg.add(g); const l = { cell: c, dir: d, s: size, pos: p, n: faceN[d].clone(), g, u, v }; this.leaks.push(l); return l; }
  seal(l) { this.eg.remove(l.g); this.leaks.splice(this.leaks.indexOf(l), 1); const g = prop('patch', this.mats.int); g.position.copy(l.pos).addScaledVector(l.n, .03); g.quaternion.copy(l.g.quaternion); this.eg.add(g); }

  // --- drawing
  view(dt, cam, pp, t) {
    const lampT = this.dark ? .0 : 1; this.lamp = this.dark ? damp(this.lamp, 0, 9, dt) : damp(this.lamp, 1 + (Math.random() < .02 && this.lamp < .97 ? -.7 : 0), 5, dt); const l = this.lamp, red = (1 - l) * (.55 + .45 * Math.sin(t * 3)) * (this.dark ? 1 : 0); this.red = red;
    this.mats.int.lamp.color.setRGB(7 * l + 2.4 * red, 7 * l + .12 * red, 7 * l + .06 * red); for (const k in this.mats.int) { const m = this.mats.int[k]; if (m.envMap) m.envMapIntensity = .06 + .62 * l; }
    for (const D of this.doors) { const s = D.c.st, v = D.out ? s.outer : s.inner, e = v * v * (3 - 2 * v); D.a.position.x = e * 1.06; D.b.position.x = -e * 1.06; D.box.off = v > .6; }
    for (const e of this.eqs) this.anim(e, dt, t, pp);
    // one screen per frame keeps text uploads cheap
    const S = this.eqs.filter(e => e.p.scr && e.pos.distanceToSquared(pp) < 60); if (S.length) { this.si = ((this.si || 0) + 1) % S.length; const e = S[this.si]; if (t - (e.sd || -9) > .22) { e.sd = t; this.draw(e, t); } }
  }
  anim(e, dt, t, pp) {
    const p = e.p, r = e.rv = damp(e.rv || 0, e.run, 3, dt), s = e.st; if (e.kind === 'rack' && e.pos.distanceToSquared(pp) > 400) return; const ph = (e.ph = (e.ph || 0) + dt * r);
    switch (e.type) {
      case 'scrubber': p.fan.rotation.z = -(e.a = (e.a || 0) + dt * r * 9); break;
      case 'water': { const f = cl(this.water / this.waterCap, .02, 1); p.level.scale.y = damp(p.level.scale.y, f, 4, dt); p.ice.forEach((o, i) => { const k = s.ice - i, v = i === Math.min(s.ice, 4) - 1 && s.ice <= 4 ? 1 - s.t * .8 : k > 0 ? 1 : 0; const c = o.scale.x; o.scale.setScalar(damp(c, Math.max(v, .001), 8, dt)); o.visible = c > .01; o.rotation.set(t * .3 + i, t * .2 * (i + 1), 0); }); break; }
      case 'o2gen': { const m = V.m; for (let i = 0; i < 56; i++) { const k = (i * .618 + ph * (.35 + (i % 7) * .05)) % 1, a = i * 2.4, R = .03 + (i * .37 % 1) * .06; m.makeTranslation((i & 1 ? -.44 : -.04) + Math.cos(a) * R, -.14 + k * .6, p.bz + Math.sin(a) * R); const q = r > .03 ? .5 + (i % 5) * .22 : 0; m.elements[0] = m.elements[5] = m.elements[10] = q; p.bub.setMatrixAt(i, m); } p.bub.instanceMatrix.needsUpdate = true; break; }
      case 'heater': p.cm.color.setScalar(.03 + r * 2.6); break;
      case 'hydro': { const L = e.hp > 0 && e.on && !this.dark ? 1 : .02; p.lm.color.setScalar(L * 2.4); const g = s.p.seed ? .12 + s.p.t * .98 : 0; p.plants.forEach((o, i) => { const k = damp(o.scale.x, Math.max(g * (.88 + (i % 3) * .1), .001), 3, dt); o.scale.setScalar(k); o.visible = k > .01; o.rotation.z = Math.sin(t * .9 + i) * .03; }); break; }
      case 'galley': p.fire.visible = r > .05; p.fire.scale.setScalar(.98 + Math.sin(t * 9) * .01); break;
      case 'locker': { e.o = damp(e.o || 0, e.open ? 1 : 0, 6, dt); p.d1.rotation.y = -e.o * 1.9; p.d2.rotation.y = e.o * 1.9; break; }
      case 'battery': p.bars.forEach((o, i) => { o.visible = this.bat / Math.max(this.batCap, .01) * 6 > i + .05; }); break;
      case 'furnace': { const h = e.h = damp(e.h || 0, r, 1.2, dt); p.mm.color.setRGB(.02 + h * 4.2, .02 + h * 2.6, .02 + h * 2); const w = .75 + Math.sin(t * 5) * .03 * h; p.melt.scale.set(w + Math.sin(t * 7.3) * .04 * h, w + Math.cos(t * 6.1) * .04 * h, .8); p.melt.visible = s.n > 0 || h > .05; break; }
      case 'solar': { const d = 1 - (1 - e.dep) ** 3, a = (1 - d) * 1.52 + .015; let y = 0, z = .92; p.leaves.forEach((o, i) => { const u = i % 2 ? -1 : 1; o.position.set(0, y, z); o.rotation.x = u * a * (i % 2 ? 1 : 1); y += -Math.sin(u * a) * .9; z += Math.cos(a) * .9; }); p.boom.scale.z = Math.max(z - .9, .01); const loc = V.a.copy(this.sunV).transformDirection(V.m.copy(e.g.matrix).invert()); const tgt = Math.atan2(loc.y, loc.x) - Math.PI / 2; let df = ((tgt - (e.a || 0)) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2; if (this.sunI > .02 && !s.jam) e.a = (e.a || 0) + cl(df, -dt * .5, dt * .5); p.rot.rotation.z = e.a || 0; break; }
      case 'radiator': { const d = 1 - (1 - e.dep) ** 3, a = (1 - d) * 1.5 + .012; let y = 0, z = .3; p.leaves.forEach((o, i) => { const u = i % 2 ? -1 : 1; o.position.set(0, y, z); o.rotation.x = u * a; y += -Math.sin(u * a) * .92; z += Math.cos(a) * .92; }); break; }
      case 'dish': p.rot.rotation.z = t * .35 * (e.run ? 1 : 0) + (e.a || 0); break;
      case 'laser': { if (s.tgt) { const loc = V.a.copy(s.tgt).sub(e.pos).applyMatrix4(V.m.copy(e.g.matrix).setPosition(0, 0, 0).invert()).normalize(); p.rot.rotation.z = Math.atan2(loc.y, loc.x) + Math.PI / 2; p.gun.rotation.x = Math.acos(cl(loc.z, -1, 1)); } else { p.rot.rotation.z += dt * .2; p.gun.rotation.x = damp(p.gun.rotation.x, .9, 2, dt); } break; }
      default: MACH[e.type]?.anim?.(this, e, dt, t, r);
    }
    if (e.item) { e.item.rotation.y = t * .8; }
  }
  draw(e, t) {
    const { c, x, t: tex } = e.p.scr, W = c.width, H = c.height, A = this.air, S = this.stat; const bg = '#07131d', fg = '#dfeaf0', dim = '#7f98a8', { ok, am, rd } = SIG, bl = '#6cc4ff';
    x.fillStyle = bg; x.fillRect(0, 0, W, H); const T = (s, X, Y, px, col = fg, al = 'left', w = 400) => { x.font = `${w} ${px}px B612, sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, X, Y); }; const bar = (X, Y, w, h, f, col) => { x.fillStyle = '#17303f'; x.fillRect(X, Y, w, h); x.fillStyle = col; x.fillRect(X, Y, w * cl(f, 0, 1), h); };
    if (this.dark && e.type !== 'monitor') { tex.needsUpdate = true; return; }
    if (e.hp <= 0) { x.fillStyle = Math.sin(t * 6) > 0 ? '#3a0f0a' : bg; x.fillRect(0, 0, W, H); T('Damaged', W / 2, H * .42, 54, rd, 'center', 700); T('Repair with the constructor', W / 2, H * .72, 24, fg, 'center'); tex.needsUpdate = true; return; }
    if (e.type === 'monitor') {
      T('Station', 16, 26, 26, fg, 'left', 700); T(this.dark ? 'No power' : S.leak ? 'Hull leak' : 'Normal', W - 16, 26, 22, this.dark || S.leak ? rd : ok, 'right', 700);
      const R = [['Oxygen', A.o2.toFixed(1) + ' kPa', A.o2 / 25, A.o2 < 17 ? rd : ok], ['CO₂', A.co2.toFixed(2) + ' kPa', A.co2 / 3, A.co2 > 1.4 ? rd : ok], ['Heat', this.T.toFixed(1) + ' °C', (this.T + 5) / 50, Math.abs(this.T - 21) > 7 ? rd : am], ['Water', this.water.toFixed(1) + ' L', this.water / this.waterCap, bl], ['Battery', (this.bat * KWH).toFixed(2) + ' kWh', this.bat / Math.max(this.batCap, .01), this.bat < 2 ? rd : ok]]; const h = (H - 92) / 5; R.forEach((r, i) => { const y = 58 + i * h; T(r[0], 16, y + 9, 21, dim); T(r[1], W - 16, y + 9, 23, fg, 'right', 700); bar(16, y + 24, W - 32, 6, r[2], r[3]); }); T(`${(S.gen || 0).toFixed(1)} kW in, ${(S.used || 0).toFixed(1)} kW out`, 16, H - 16, 19, dim);
    } else if (e.type === 'nav') {
      const cx = W * .3, cy = H * .5, R = H * .40; x.strokeStyle = '#24506a'; x.lineWidth = 1.5; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(cx, cy, R * i / 3, 0, 7); x.stroke(); } const a = t * 1.4; const gr = x.createConicGradient(a, cx, cy); gr.addColorStop(0, 'rgba(108,196,255,0)'); gr.addColorStop(.85, 'rgba(108,196,255,0)'); gr.addColorStop(1, 'rgba(108,196,255,.5)'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); (this.contacts || []).forEach((q, i) => { const b = q.a, r = R * q.r; x.fillStyle = am; x.beginPath(); x.arc(cx + Math.cos(b) * r, cy + Math.sin(b) * r, 5, 0, 7); x.fill(); }); T(this.alt.toFixed(1) + ' km', W - 14, 40, 34, fg, 'right', 700); { const v = (S.tether || 0) - (this.alt < 600 ? S.drag || 0 : 0); T((v < 0 ? '−' : '+') + Math.abs(v).toFixed(2) + ' km/min', W - 14, 74, 20, v < 0 ? am : ok, 'right'); } T(this.prop.toFixed(0) + ' kg', W - 14, 128, 30, fg, 'right', 700); T('propellant', W - 14, 156, 19, dim, 'right'); T((this.contacts || []).length + ' contacts', W - 14, H - 26, 22, bl, 'right');
    } else if (MACH[e.type]?.screen) {
      MACH[e.type].screen(this, e, { x, W, H, T, bar, t, big: (a, b, col = fg) => { T(a, W / 2, H * .40, H * .30, col, 'center', 700); T(b, W / 2, H * .76, H * .125, dim, 'center'); }, col: { bg, fg, dim, ok, am, rd, bl } });
    } else {
      const s = e.st, big = (a, b, col = fg) => { T(a, W / 2, H * .40, H * .30, col, 'center', 700); T(b, W / 2, H * .76, H * .125, dim, 'center'); };
      const st = !e.on ? 'Off' : e.run ? 'Running' : e.want ? 'No power' : 'Standby';
      switch (e.type) { case 'water': big(this.water.toFixed(1) + ' L', s.ice ? `${s.ice} ice loaded` : 'Load ice', bl); if (s.ice) bar(20, H - 16, W - 40, 6, s.t, bl); break; case 'o2gen': big(A.o2.toFixed(1), 'kPa oxygen, ' + st.toLowerCase(), A.o2 < 17 ? rd : ok); break; case 'scrubber': T(A.co2.toFixed(2) + ' kPa CO₂', W / 2, H * .36, H * .30, A.co2 > 1.4 ? rd : ok, 'center', 700); T(st, W / 2, H * .76, H * .2, dim, 'center'); break; case 'recycler': case 'sabatier': big(st, e.type === 'recycler' ? '+0.07 L/min' : '+0.06 L/min', ok); break;
        case 'furnace': case 'galley': if (s.n) { big(Math.round(s.t * 100) + '%', s.n + ' in the queue', am); bar(20, H - 14, W - 40, 6, s.t, am); } else big(Object.keys(s.out).length ? 'Ready' : 'Empty', Object.keys(s.out).length ? 'Collect' : 'Load it', Object.keys(s.out).length ? ok : fg); break; }
    }
    tex.needsUpdate = true;
  }
  save() { return { w: this.world, cells: [...this.cells.values()].map(({ x, y, z, type, out, win, shield, look }) => ({ x, y, z, type, out, win, shield, look })), eqs: this.eqs.map(e => ({ t: e.type, c: key(e.cell.x, e.cell.y, e.cell.z), d: e.dir, s: e.slot, r: e.rot, on: e.on, hp: e.hp, st: { ...e.st, tgt: undefined } })), mod: this.mod, leaks: this.leaks.map(l => ({ c: key(l.cell.x, l.cell.y, l.cell.z), d: l.dir, u: l.u, v: l.v, s: l.s })), air: this.air, T: this.T, water: this.water, prop: this.prop, bat: this.bat, alt: this.alt, time: this.time }; }
  static load(scene, mats, o) { const s = new Station(scene, mats, o.w); for (const c of o.cells) s.add(c.x, c.y, c.z, c.type, { out: c.out, win: c.win, shield: c.shield, look: c.look }); for (const e of o.eqs) { const q = s.place(e.t, s.cells.get(e.c), e.d, e.s, e.r, true); q.on = e.on; q.hp = e.hp; q.st = Object.assign(q.st, e.st); } s.mod = { ...s.mod, ...o.mod }; s.rebuild(); for (const l of o.leaks) s.puncture(s.cells.get(l.c), l.d, l.u, l.v, l.s); for (const k of ['air', 'T', 'water', 'prop', 'bat', 'alt', 'time']) s[k] = o[k]; return s; }
}
const V = { m: new THREE.Matrix4(), a: V3() };
