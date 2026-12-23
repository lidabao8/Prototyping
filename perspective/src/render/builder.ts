import {
  BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Matrix4, Mesh, Path, Shape,
  SphereGeometry, TorusGeometry, Vector2, Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Block, Deco, Stair } from '../logic/types';
import { dirOf, LIP, STONE, type Body, type Surface, type World } from '../logic/world';
import { beam, cloud, crystal, glass, paper, type Kit } from './materials';

type Slot = keyof Kit;
/** Collects geometry by material, so that each moving body is only a few draw calls. */
class Pile {
  private parts: Partial<Record<Slot, BufferGeometry[]>> = {};
  add(slot: Slot, g: BufferGeometry, x = 0, y = 0, z = 0, turn = 0) {
    const f = g.index ? g.toNonIndexed() : g;
    f.deleteAttribute('uv');
    if (turn) f.applyMatrix4(new Matrix4().makeRotationY(turn));
    f.translate(x, y, z);
    (this.parts[slot] ??= []).push(f);
  }
  /** A box given by its limits. */
  box(slot: Slot, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    this.add(slot, new BoxGeometry(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  }
  /** Same, pushed out by m on every side in plan. */
  course(slot: Slot, b: { x0: number; x1: number; z0: number; z1: number }, m: number, y0: number, y1: number) {
    this.box(slot, b.x0 - m, b.x1 + m, y0, y1, b.z0 - m, b.z1 + m);
  }
  build(kit: Kit): Group {
    const g = new Group();
    for (const [slot, list] of Object.entries(this.parts)) {
      const m = new Mesh(mergeGeometries(list), kit[slot as Slot]);
      m.castShadow = slot !== 'lamp'; m.receiveShadow = true;
      g.add(m);
    }
    return g;
  }
}

/** A round-headed opening, set just proud of a wall. */
function archPanel(w: number, h: number, depth: number): BufferGeometry {
  const s = new Shape(), r = w / 2;
  s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath();
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 });
}
function archFrame(w: number, h: number, t: number, depth: number): BufferGeometry {
  const s = new Shape(), r = w / 2, R = r + t;
  s.moveTo(-R, 0); s.lineTo(-R, h - r); s.absarc(0, h - r, R, Math.PI, 0, true); s.lineTo(R, 0);
  s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0); s.closePath();
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 });
}

interface Plan { x0: number; x1: number; z0: number; z1: number }
/** Rows of openings on all four faces of a rectangular shaft. */
function openings(p: Pile, b: Plan, top: number, bottom: number, beside: Plan[], size = 0.62, pitch = 2) {
  const rows = Math.floor((top - bottom) / 3.4);
  const faces = [
    { len: b.x1 - b.x0, x: (i: number) => b.x0 + i, z: () => b.z1, turn: 0 },
    { len: b.x1 - b.x0, x: (i: number) => b.x0 + i, z: () => b.z0, turn: Math.PI },
    { len: b.z1 - b.z0, x: () => b.x1, z: (i: number) => b.z0 + i, turn: Math.PI / 2 },
    { len: b.z1 - b.z0, x: () => b.x0, z: (i: number) => b.z0 + i, turn: -Math.PI / 2 },
  ];
  for (const f of faces) {
    const n = Math.max(1, Math.round(f.len / pitch));
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      const at = (i + 0.5) * f.len / n, y = top - 2.3 - r * 3.4, tall = r % 2 ? size * 1.5 : size * 2.4;
      // No window where another building stands against this wall.
      const nx = Math.sin(f.turn), nz = Math.cos(f.turn), x = f.x(at) + nx * 0.3, z = f.z(at) + nz * 0.3, e = size / 2 + 0.25;
      if (beside.some(o => x + Math.abs(nz) * e > o.x0 && x - Math.abs(nz) * e < o.x1 && z + Math.abs(nx) * e > o.z0 && z - Math.abs(nx) * e < o.z1)) continue;
      p.add('dark', archPanel(size, tall, 0.02), f.x(at), y, f.z(at), f.turn);
      p.add('stone', archFrame(size, tall, 0.11, 0.09), f.x(at), y, f.z(at), f.turn);
      p.add('stone', new BoxGeometry(size + 0.4, 0.1, 0.24), f.x(at), y - 0.05, f.z(at), f.turn);
    }
  }
}

function block(p: Pile, b: Block, sharp = false, beside: Plan[] = []) {
  const { y } = b;
  // The walking edge is exactly the visible edge. Everything below steps in from it.
  p.course(b.slick ? 'ice' : 'stone', b, 0, y - (sharp ? STONE : 0.34), y);
  if (sharp) return;
  p.course('stone', b, -0.1, y - 0.5, y - 0.34);
  if (b.style === 'slab') {
    p.course('stone', b, -0.3, y - 0.72, y - 0.5);
    return;
  }
  if (b.style === 'float') {
    const w = Math.min(b.x1 - b.x0, b.z1 - b.z0) / 2;
    for (let i = 0; i < 5; i++) p.course('stone', b, -0.18 - (w - 0.25) * (i / 5), y - 0.5 - (i + 1) * 0.55, y - 0.5 - i * 0.55);
    return;
  }
  // dentils under the cornice
  const step = 0.4;
  for (let x = b.x0 + 0.3; x < b.x1 - 0.2; x += step) for (const z of [b.z0 + 0.12, b.z1 - 0.12]) p.add('stone', new BoxGeometry(0.17, 0.2, 0.16), x, y - 0.6, z);
  for (let z = b.z0 + 0.3; z < b.z1 - 0.2; z += step) for (const x of [b.x0 + 0.12, b.x1 - 0.12]) p.add('stone', new BoxGeometry(0.16, 0.2, 0.17), x, y - 0.6, z);
  const inner = { x0: b.x0 + 0.2, x1: b.x1 - 0.2, z0: b.z0 + 0.2, z1: b.z1 - 0.2 };
  p.course('stone', inner, 0, y - 30, y - 0.5);
  p.course('stone', inner, 0.07, y - 1.08, y - 0.95);
  for (let k = 1; k < 4; k++) p.course('stone', inner, 0.08, y - 0.9 - k * 3.4 - 0.22, y - 0.9 - k * 3.4);
  openings(p, inner, y - 0.6, y - 14.5, beside.filter(o => o !== b));
}

function ramp(p: Pile, s: Stair, beside: Plan[]) {
  const [dx, dz] = dirOf[s.dir], w = s.w ?? 2, rise = s.y1 - s.y0;
  const base = Math.min(s.y0, s.y1) - 0.5;
  const put = (slot: Slot, along: number, len: number, across: number, wide: number, y0: number, y1: number) => {
    const cx = s.x + dx * (along + len / 2) + dz * across, cz = s.z + dz * (along + len / 2) + dx * across;
    p.add(slot, new BoxGeometry(dx ? len : wide, y1 - y0, dz ? len : wide), cx, (y0 + y1) / 2, cz);
  };
  // One smooth slope, with a kerb on each side.
  const slope = (across: number, wide: number, up: number) => {
    const g = new Shape(); g.moveTo(0, base); g.lineTo(s.len, base); g.lineTo(s.len, s.y1 + up); g.lineTo(0, s.y0 + up); g.closePath();
    p.add('stone', new ExtrudeGeometry(g, { depth: wide, bevelEnabled: false }).translate(0, 0, across - wide / 2), s.x, 0, s.z, Math.atan2(-dz, dx));
  };
  slope(0, w - LIP.w * 2, 0);
  for (const e of [-1, 1]) slope(e * (w / 2 - LIP.w / 2), LIP.w, LIP.h / Math.cos(Math.atan2(rise, s.len)));
  put('stone', 0.12, s.len - 0.24, 0, w - 0.4, base - 30, base);
  const shaft = { x0: dx ? Math.min(s.x, s.x + dx * s.len) + 0.12 : s.x - w / 2 + 0.2, x1: dx ? Math.max(s.x, s.x + dx * s.len) - 0.12 : s.x + w / 2 - 0.2, z0: dz ? Math.min(s.z, s.z + dz * s.len) + 0.12 : s.z - w / 2 + 0.2, z1: dz ? Math.max(s.z, s.z + dz * s.len) - 0.12 : s.z + w / 2 - 0.2 };
  openings(p, shaft, base + 0.4, base - 13, beside);
}

const lathe = (pts: [number, number][], seg = 28) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);

const footing = (d: Deco): Plan => ({ x0: d.x - d.w / 2, x1: d.x + d.w / 2, z0: d.z - d.w / 2, z1: d.z + d.w / 2 });
function deco(p: Pile, d: Deco, beside: Plan[]) {
  const h = d.w / 2, sq = { x0: d.x - h, x1: d.x + h, z0: d.z - h, z1: d.z + h };
  p.course('stone', sq, -0.12, d.y - 30, d.y - 0.3);
  p.course('stone', sq, 0, d.y - 0.3, d.y);
  p.course('stone', sq, -0.05, d.y - 0.72, d.y - 0.6);
  if (d.roof !== 'tree') openings(p, { x0: sq.x0 + 0.12, x1: sq.x1 - 0.12, z0: sq.z0 + 0.12, z1: sq.z1 - 0.12 }, d.y - 0.4, d.y - 16, beside.filter(o => Math.abs((o.x0 + o.x1) / 2 - d.x) + Math.abs((o.z0 + o.z1) / 2 - d.z) > 0.01), Math.min(0.62, d.w * 0.3), 3);
  const at = [d.x, d.y, d.z] as const;
  if (d.roof === 'dome') {
    const r = h * 0.8;
    p.add('stone', new CylinderGeometry(r, r, 0.42, 32), d.x, d.y + 0.21, d.z);
    p.add('stone', new CylinderGeometry(r * 1.08, r * 1.08, 0.1, 32), d.x, d.y + 0.44, d.z);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.add('dark', new BoxGeometry(0.03, 0.26, 0.17), d.x + Math.cos(a) * r, d.y + 0.2, d.z - Math.sin(a) * r, a); }
    p.add('roof', new SphereGeometry(r, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2), d.x, d.y + 0.48, d.z);
    p.add('brass', lathe([[0.09, 0], [0.05, 0.12], [0.11, 0.2], [0.03, 0.3], [0, 0.62]], 10), d.x, d.y + 0.44 + r, d.z);
  } else if (d.roof === 'spire') {
    p.course('stone', sq, -0.3, d.y, d.y + 0.35);
    p.add('roof', new ConeGeometry(h * 0.98, d.w * 1.05, 4), d.x, d.y + 0.35 + d.w * 0.525, d.z, Math.PI / 4);
    p.add('brass', lathe([[0.07, 0], [0.1, 0.1], [0.02, 0.2], [0, 0.6]], 8), d.x, d.y + 0.3 + d.w * 1.03, d.z);
  } else if (d.roof === 'lantern') {
    const r = h * 0.62;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.add('stone', new CylinderGeometry(0.06, 0.08, 0.85, 8), d.x + Math.cos(a) * r, d.y + 0.42, d.z + Math.sin(a) * r); }
    p.add('lamp', new SphereGeometry(r * 0.42, 16, 12), d.x, d.y + 0.42, d.z);
    p.add('stone', new CylinderGeometry(r * 1.3, r * 1.3, 0.12, 24), d.x, d.y + 0.9, d.z);
    p.add('roof', new SphereGeometry(r * 1.12, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), d.x, d.y + 0.95, d.z);
    p.add('brass', new SphereGeometry(0.09, 10, 8), d.x, d.y + 1.0 + r * 1.12, d.z);
  } else if (d.roof === 'tree') {
    p.course('stone', sq, 0, d.y, d.y + 0.16);
    p.course('dark', sq, -0.14, d.y + 0.1, d.y + 0.18);
    const s = h * 0.62;
    p.add('dark', new CylinderGeometry(0.05, 0.07, 0.4, 6), at[0], d.y + 0.34, at[2]);
    p.add('leaf', lathe([[0, 0], [s * 0.7, 0.12], [s, 0.6], [s * 0.92, 1.1], [s * 0.6, 1.8], [s * 0.22, 2.4], [0, 2.75]], 9), at[0], d.y + 0.42, at[2]);
  }
}

function gate(p: Pile, at: Vector3, face: [number, number]) {
  const turn = Math.atan2(face[0], face[1]);
  p.add('stone', archFrame(1.05, 2, 0.24, 0.44), at.x - face[0] * 0.22, at.y, at.z - face[1] * 0.22, turn);
  // The brass lining stands clear of the stone on every side, so no two faces share a plane.
  p.add('brass', archFrame(0.95, 1.95, 0.11, 0.52), at.x - face[0] * 0.26, at.y - 0.02, at.z - face[1] * 0.26, turn);
  p.add('brass', new SphereGeometry(0.12, 12, 10), at.x, at.y + 2.36, at.z);
}

/** Turns every material of a pile into one. */
const all = (kit: Kit, m: Kit['stone']): Kit => Object.fromEntries(Object.keys(kit).map(k => [k, m])) as unknown as Kit;

export interface BodyView { group: Group; shards: { mesh: Group; by: number }[]; tiles: { mesh: Group; surface: Surface; sink: number }[]; glass: { mesh: Group; material: Kit['glass']; clear: number; marks: Group | null } | null;
  /** Arrows on a running floor, and how it runs. */
  belts: { arrows: Mesh[]; along: 'x' | 'z'; from: number; len: number; sign: number }[] }

export function buildBody(w: World, body: Body, kit: Kit): BodyView {
  const d = body.def, group = new Group(), shards: BodyView['shards'] = [], tiles: BodyView['tiles'] = [], belts: BodyView['belts'] = [], soft = d.mirage || d.mist || d.tint !== undefined || d.once || d.blink;
  let clear: BodyView['glass'] = null;
  // Geometry is authored in level coordinates. The group moves it.
  if (d.shards) {
    for (const f of w.surfaces) if (f.body === body) {
      const p = new Pile();
      block(p, { x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y: f.y0, style: 'slab' }, true);
      for (const l of w.lips) if (l.surface === f) p.box('stone', l.x0, l.x1, l.y - LIP.h - 0.05, l.y, l.z0, l.z1);
      const m = p.build(kit);
      shards.push({ mesh: m, by: f.by });
      group.add(m);
    }
  } else {
    const p = new Pile(), g = soft ? new Pile() : p;
    const plans: Plan[] = [...(d.blocks ?? []), ...(d.deco ?? []).map(footing)];
    for (const f of w.surfaces) if (f.body === body && f.crumble !== undefined) {
      // Each tile falls by itself.
      const t = new Pile();
      t.box('clay', f.x0 + 0.015, f.x1 - 0.015, f.y0 - 0.2, f.y0, f.z0 + 0.015, f.z1 - 0.015);
      t.box('clay', f.x0 + 0.12, f.x1 - 0.12, f.y0 - 0.34, f.y0 - 0.2, f.z0 + 0.12, f.z1 - 0.12);
      for (const l of w.lips) if (l.surface === f) t.box('clay', l.x0, l.x1, l.y - LIP.h - 0.05, l.y, l.z0, l.z1);
      const mesh = t.build(kit); tiles.push({ mesh, surface: f, sink: 0 }); group.add(mesh);
    }
    for (const b of d.blocks ?? []) if (!b.crumble) block(g, b, false, plans);
    for (const l of w.lips) if (l.surface.body === body && l.surface.crumble === undefined) g.box('stone', l.x0, l.x1, l.y - LIP.h - 0.05, l.y, l.z0, l.z1);
    for (const s of d.stairs ?? []) ramp(p, s, plans);
    for (const t of d.deco ?? []) deco(p, t, plans);
    for (const k of d.blocks ?? []) if (k.belt) {
      const [dx, dz] = dirOf[k.belt], along = dx ? 'x' as const : 'z' as const, from = (dx ? k.x0 : k.z0) + 0.3, len = (dx ? k.x1 - k.x0 : k.z1 - k.z0) - 0.6, sign = dx + dz, n = Math.round(len / 0.75), arrows: Mesh[] = [];
      const s = new Shape(); s.moveTo(-0.5, -0.22); s.lineTo(0, 0.12); s.lineTo(0.5, -0.22); s.lineTo(0.5, 0.0); s.lineTo(0, 0.34); s.lineTo(-0.5, 0); s.closePath();
      const shape = new ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }).rotateX(Math.PI / 2).rotateY(Math.atan2(dx, dz));
      for (let i = 0; i < n; i++) { const m = new Mesh(shape, kit.brass); m.position.set((k.x0 + k.x1) / 2, k.y + 0.016, (k.z0 + k.z1) / 2); m.receiveShadow = true; arrows.push(m); group.add(m); }
      belts.push({ arrows, along, from, len, sign });
    }
    // Brass bands join a weight to what it moves.
    if (d.pan || w.bodies.some(o => o.def.pan?.on === d.id)) for (const k of d.blocks ?? []) { p.course('brass', k, 0.03, k.y - 0.3, k.y - 0.2); p.course('brass', k, 0.03, k.y - 0.15, k.y - 0.12); }
    if (d.rotor) {
      const v = new Vector3(...d.rotor.pivot);
      const top = v.y - 0.72;
      p.add('roof', new CylinderGeometry(0.95, 0.95, 0.7, 40), v.x, top - 0.35, v.z);
      p.add('brass', new TorusGeometry(0.98, 0.07, 10, 48).rotateX(Math.PI / 2), v.x, top - 0.1, v.z);
      p.add('brass', new TorusGeometry(0.98, 0.07, 10, 48).rotateX(Math.PI / 2), v.x, top - 0.62, v.z);
      // Round studs are for the hand. Teeth mean that it turns by itself.
      if (d.rotor.gear) p.add('coral', new TorusGeometry(1.0, 0.06, 10, 48).rotateX(Math.PI / 2), v.x, top - 0.36, v.z);
      if (d.rotor.auto || d.rotor.gear) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.add('brass', new BoxGeometry(0.26, 0.34, 0.2), v.x + Math.cos(a) * 1.08, top - 0.36, v.z - Math.sin(a) * 1.08, a); }
      if (!d.rotor.auto) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.13; p.add('brass', new SphereGeometry(0.1, 10, 8), v.x + Math.cos(a) * 1.02, top - (d.rotor.gear ? 0.62 : 0.36), v.z + Math.sin(a) * 1.02); }
      if (d.rotor.heavy) p.box('stone', v.x - 0.8, v.x + 0.8, top, v.y + 0.6, v.z - 0.8, v.z + 0.8);
    }
    if (w.goal.body === body) gate(p, w.goal.p, dirOf[w.def.goal.face]);
    group.add(p.build(kit));
    if (soft) {
      const m = d.mist ? cloud() : d.tint !== undefined ? crystal(d.tint) : d.once ? paper() : d.blink ? beam() : glass(), mesh = g.build(all(kit, m)); let marks: Group | null = null;
      if (d.tint !== undefined) {
        // The colours have marks too, for those who do not tell them apart: squares and rings.
        const q = new Pile();
        for (const k of d.blocks ?? []) { const long = k.x1 - k.x0 >= k.z1 - k.z0, n = Math.floor((long ? k.x1 - k.x0 : k.z1 - k.z0) / 1.6); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; mark(q, d.tint, long ? k.x0 + (k.x1 - k.x0) * t : (k.x0 + k.x1) / 2, k.y + 0.001, long ? (k.z0 + k.z1) / 2 : k.z0 + (k.z1 - k.z0) * t, 0.36); } }
        marks = q.build(kit); group.add(marks);
      }
      if (d.mist) { const puff = new Pile(); for (const k of d.blocks ?? []) for (let x = k.x0 + 0.35; x < k.x1; x += 0.62) for (let z = k.z0 + 0.35; z < k.z1; z += 0.62) { const r = 0.42 + 0.16 * Math.sin(x * 7.1 + z * 3.7); puff.add('stone', new SphereGeometry(r, 14, 10), x, k.y - 0.42 - r * 0.35, z); } mesh.add(...puff.build(all(kit, m)).children); }
      if (d.once) {
        // Folds, as on a paper boat.
        const q = new Pile();
        for (const k of d.blocks ?? []) { const long = k.x1 - k.x0 >= k.z1 - k.z0, L = Math.hypot(k.x1 - k.x0, k.z1 - k.z0) - 0.9, a = Math.atan2(k.z1 - k.z0, k.x1 - k.x0); for (const s of [1, -1]) q.add('brass', new BoxGeometry(L, 0.008, 0.035), (k.x0 + k.x1) / 2, k.y + 0.004 + (s > 0 ? 0.001 : 0), (k.z0 + k.z1) / 2, s * a); q.add('brass', new BoxGeometry(long ? 0.035 : k.x1 - k.x0 - 0.3, 0.008, long ? k.z1 - k.z0 - 0.3 : 0.035), (k.x0 + k.x1) / 2, k.y + 0.003, (k.z0 + k.z1) / 2); }
        marks = q.build(kit); group.add(marks);
      }
      group.add(mesh); clear = { mesh, material: m, clear: 0, marks };
    }
  }
  if (d.rotor) {
    // The shaft does not need to turn, but it must rise and fall with the bridge.
    const v = d.rotor.pivot, p = new Pile();
    if (d.shards) p.add('roof', new CylinderGeometry(0.7, 0.7, 0.4, 32), v[0], v[1] - 1.1, v[2]);
    p.add('stone', new CylinderGeometry(0.62, 0.62, 30, 32), v[0], v[1] - 1.3 - 15, v[2]);
    for (let i = 0; i < 4; i++) p.add('stone', new CylinderGeometry(0.76, 0.76, 0.22, 32), v[0], v[1] - 1.6 - i * 3, v[2]);
    group.add(p.build(kit));
  }
  return { group, shards, tiles, glass: clear, belts };
}

/** The sign of a colour: a square for one, a ring for the other. */
function mark(p: Pile, tint: 0 | 1, x: number, y: number, z: number, r: number, slot: Slot = 'stone') {
  if (tint) p.add(slot, new CylinderGeometry(r, r, 0.012, 4), x, y + 0.006, z); else p.add(slot, new TorusGeometry(r * 0.72, r * 0.2, 4, 28).rotateX(Math.PI / 2).scale(1, 0.12, 1), x, y + 0.006, z);
}
/** A round plate, one half in each colour. The half on the side of the arrow is there now. */
export function buildSwitch(kit: Kit): { base: Group; plate: Group } {
  const b = new Pile(), p = new Pile();
  b.add('brass', new TorusGeometry(0.6, 0.05, 8, 48).rotateX(Math.PI / 2), 0, 0.02, 0);
  b.add('dark', new CylinderGeometry(0.58, 0.58, 0.02, 40), 0, 0.012, 0);
  for (const k of [0, 1] as const) { p.add(k ? 'coral' : 'teal', new CylinderGeometry(0.53, 0.53, 0.05, 30, 1, false, 0.03, Math.PI - 0.06), 0, 0.02, 0, k ? Math.PI : 0); mark(p, k, k ? -0.26 : 0.26, 0.046, 0, 0.13, 'stone'); }
  const s = new Shape(); s.moveTo(-0.16, 0); s.lineTo(0.16, 0); s.lineTo(0, -0.2); s.closePath();
  b.add('brass', new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), -0.86, 0.01, 0);
  return { base: b.build(kit), plate: p.build(kit) };
}
/** The mouth of a tunnel: a brass ring round the dark. */
export function buildMouth(kit: Kit): Group {
  const p = new Pile();
  p.add('brass', new TorusGeometry(0.47, 0.07, 10, 48).rotateX(Math.PI / 2), 0, 0.03, 0);
  p.add('roof', new TorusGeometry(0.6, 0.05, 8, 48).rotateX(Math.PI / 2), 0, 0.012, 0);
  return p.build(kit);
}
/** A post with a sprung collar. */
export function buildBumper(kit: Kit, r: number): { base: Group; cap: Group } {
  const b = new Pile(), c = new Pile();
  b.add('stone', new CylinderGeometry(r * 0.72, r * 0.84, 0.5, 28), 0, 0.25, 0);
  b.add('brass', new TorusGeometry(r * 0.86, 0.035, 8, 32).rotateX(Math.PI / 2), 0, 0.03, 0);
  c.add('coral', new TorusGeometry(r * 0.78, r * 0.24, 12, 36).rotateX(Math.PI / 2), 0, 0.3, 0);
  c.add('roof', new SphereGeometry(r * 0.8, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 1), 0, 0.48, 0);
  c.add('brass', new SphereGeometry(0.07, 12, 8), 0, 0.48 + r * 0.6 + 0.03, 0);
  return { base: b.build(kit), cap: c.build(kit) };
}

/** A slab of stone across a path. Its foot is at y 0. */
export function buildDoor(kit: Kit, w: number, d: number, h: number): Group {
  const p = new Pile(), x = w / 2, z = d / 2;
  p.box('roof', -x, x, -0.1, h - 0.12, -z, z);
  p.box('brass', -x - 0.04, x + 0.04, h - 0.12, h, -z, z);
  const long = w > d;
  for (const e of [-0.6, 0, 0.6]) p.add('brass', new SphereGeometry(0.1, 12, 8).scale(long ? 1 : 0.5, 1, long ? 0.5 : 1), long ? e : x, h * 0.5, long ? z : e);
  for (const e of [-0.6, 0, 0.6]) p.add('brass', new SphereGeometry(0.1, 12, 8).scale(long ? 1 : 0.5, 1, long ? 0.5 : 1), long ? e : -x, h * 0.5, long ? -z : e);
  return p.build(kit);
}
/** A plate on a coil. The plate moves; the coil is drawn long enough to follow. */
export function buildSpring(kit: Kit): { base: Group; plate: Group } {
  const b = new Pile(), p = new Pile();
  b.add('dark', new CylinderGeometry(0.5, 0.52, 0.03, 36), 0, 0.02, 0);
  b.add('brass', new TorusGeometry(0.5, 0.045, 8, 40).rotateX(Math.PI / 2), 0, 0.03, 0);
  p.add('roof', new CylinderGeometry(0.4, 0.4, 0.05, 36), 0, 0, 0);
  p.add('brass', new TorusGeometry(0.4, 0.035, 8, 36).rotateX(Math.PI / 2), 0, 0.02, 0);
  // An arrow shows where it throws. It points along +z.
  const s = new Shape(); s.moveTo(-0.17, -0.12); s.lineTo(0, 0.2); s.lineTo(0.17, -0.12); s.lineTo(0, -0.03); s.closePath();
  p.add('lamp', new ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).rotateX(Math.PI / 2), 0, 0.05, 0);
  for (let i = 0; i < 5; i++) p.add('brass', new TorusGeometry(0.24, 0.03, 6, 24).rotateX(Math.PI / 2), 0, -0.1 - i * 0.12, 0);
  return { base: b.build(kit), plate: p.build(kit) };
}

export const ring = (r: number, t: number) => { const s = new Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); if (r > t) { const h = new Path(); h.absarc(0, 0, r - t, 0, Math.PI * 2, true); s.holes.push(h); } return new ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2); };
