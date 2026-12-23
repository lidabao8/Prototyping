import { Vector3 } from 'three';
import type { BodyDef, LevelDef, Side } from './types';
import { DEG, View } from './view';

/** Largest apparent offset between two edges that still counts as one path, in world units. */
export const EPS = 0.5;
/** Edges must face each other to within this (dot product of outward directions). */
const FACING = -0.95;
/** The marble. */
export const RADIUS = 0.3;
const GRAVITY = 13, TOP_SPEED = 3.7, CLIMB_SPEED = 2.7, PUSH = 7, COAST = 2.2, BOUNCE = 0.3;
/** A kerb along every open edge. The marble needs a run-up to get over it. */
export const LIP = { w: 0.12, h: 0.1 };
/** A longer drop than this loses the marble. */
const DROP = 1.2;
/** Two edges must share at least this width, as seen, for the marble to fit through. */
const MIN_SHARED = 0.62;
export const SHARD_CONE = 5 * DEG;
const STEP_UP = 0.35;

export const dirOf: Record<Side, [number, number]> = { 'x+': [1, 0], 'x-': [-1, 0], 'z+': [0, 1], 'z-': [0, -1] };

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export class Body {
  readonly pivot: Vector3;
  readonly offset = new Vector3();
  angle: number;
  spin = 0;
  lift = 0;
  /** 0 is at rest, 1 is fully moved by the weight of the marble. */
  pan = 0;
  /** Seconds that the weight has been there, up to the moment when it counts. */
  load = 0;
  /** Paper that the marble is on, or has left. */
  used: 0 | 1 | 2 = 0;
  /** 1 = shards fully scattered, 0 = whole. */
  scatter: number;
  private cos = 1; private sin = 0;
  /** The stones came into line while the marble was on them, so they hold until it leaves. */
  whole = false;
  readonly shardDir: Vector3 | null;

  constructor(readonly def: BodyDef, readonly index: number) {
    this.pivot = new Vector3(...((def.rotor ?? def.turn)?.pivot ?? [0, 0, 0]));
    this.angle = ((def.rotor ?? def.turn)?.angle ?? 0) * DEG;
    this.scatter = def.shards ? 1 : 0;
    this.shardDir = def.shards ? new View(def.shards.yaw * DEG, def.shards.pitch * DEG).c.clone() : null;
    this.update(0);
  }
  update(time: number) {
    this.cos = Math.cos(this.angle); this.sin = Math.sin(this.angle);
    this.offset.set(0, 0, 0);
    const d = this.def.drift;
    if (d) {
      const k = Math.sin((time / d.period + (d.phase ?? 0)) * Math.PI * 2), by = d.by ?? [0, d.amp ?? 0, 0];
      this.offset.x += by[0] * k; this.offset.y += by[1] * k; this.offset.z += by[2] * k;
    }
    if (this.def.pan) {
      const k = smooth(this.pan), by = this.def.pan.by;
      this.offset.x += by[0] * k; this.offset.y += by[1] * k; this.offset.z += by[2] * k;
    }
    if (this.def.lift) {
      const k = smooth(this.lift), by = this.def.lift.by;
      this.offset.x += by[0] * k; this.offset.y += by[1] * k; this.offset.z += by[2] * k;
    }
  }
  toWorld(p: Vector3, out = new Vector3()): Vector3 {
    const x = p.x - this.pivot.x, z = p.z - this.pivot.z;
    return out.set(
      this.pivot.x + x * this.cos + z * this.sin + this.offset.x,
      p.y + this.offset.y,
      this.pivot.z - x * this.sin + z * this.cos + this.offset.z);
  }
  toLocal(p: Vector3, out = new Vector3()): Vector3 {
    const x = p.x - this.offset.x - this.pivot.x, z = p.z - this.offset.z - this.pivot.z;
    return out.set(
      this.pivot.x + x * this.cos - z * this.sin,
      p.y - this.offset.y,
      this.pivot.z + x * this.sin + z * this.cos);
  }
  dirToWorld(p: Vector3, out = new Vector3()): Vector3 {
    return out.set(p.x * this.cos + p.z * this.sin, p.y, -p.x * this.sin + p.z * this.cos);
  }
  dirToLocal(p: Vector3, out = new Vector3()): Vector3 {
    return out.set(p.x * this.cos - p.z * this.sin, p.y, p.x * this.sin + p.z * this.cos);
  }
}

/** A walkable rectangle in body space, level or sloped along one axis. */
export interface Surface {
  id: number; body: Body;
  x0: number; x1: number; z0: number; z1: number;
  y0: number; sx: number; sz: number;
  /** How far a loose stone stands toward the camera. Zero for buildings. */
  by: number;
  slick?: boolean;
  /** Which way this floor runs, in body space. */
  belt?: [number, number];
  /** Seconds since the marble first touched a tile that crumbles. 0 is whole. */
  crumble?: number;
}
export const heightAt = (s: Surface, x: number, z: number) => s.y0 + s.sx * (x - s.x0) + s.sz * (z - s.z0);
const within = (s: Surface, x: number, z: number, m = 0) =>
  x >= s.x0 - m && x <= s.x1 + m && z >= s.z0 - m && z <= s.z1 + m;

/** An open edge of a platform. Every such edge can connect; there is nothing to mark by hand. */
export interface Port {
  id: number; body: Body; surface: Surface;
  mid: Vector3; out: Vector3; hw: number;
  worldMid: Vector3; worldOut: Vector3;
}
/**
 * A way over one edge.
 * - `q` is set: the edges `p` and `q` meet. Either they truly touch, or they belong to two loose stones of one bridge.
 * - otherwise: the platform of `p` is the nearer one, and beyond its edge the eye sees the floor `f`, at any angle.
 */
export interface Link { p: Port; q: Port | null; f: Surface; real: boolean; /** The marble is on the far side. */ far: boolean; e: Vector3 }
/** One end of a tunnel. */
export interface Mouth { body: Body; p: Vector3; s: Surface }
export interface Door { pad: string; body: Body; x0: number; x1: number; z0: number; z1: number; y: number; open: number }
/** A place where the marble fits over an edge: `e` on the edge, `margin` is how much room there is. All in the world. */
export interface Way { p: Port; f: Surface; e: Vector3; margin: number }
/** A solid box, perhaps tilted (axis i runs along the slope, j is up), in body space. */
interface Solid { body: Body; surface: Surface | null; c: Vector3; axes: [Vector3, Vector3, Vector3]; half: [number, number, number]; walk: boolean; door?: Door }
/** A solid, moved along the line of sight to where it seems to be. */
interface Near { solid: Solid; shift: Vector3; /** Counts only where the eye can see it. */ seen?: boolean }
export interface Lip { surface: Surface; x0: number; x1: number; z0: number; z1: number; y: number }
interface Box { body: Body; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }

/** The marble. `p` is its centre, at its true place in the world. `on` is the stone that it rests on or last touched. */
export interface Ball { p: Vector3; v: Vector3; on: Surface; up: Vector3; air: number; high: number; lost: number; loose: number; flying: boolean; /** On the way through a tunnel: `t` runs from 0 to 1. */ tube: { from: Mouth; to: Mouth; t: number } | null }

export interface PadState { id: string; body: Body; p: Vector3; down: boolean }
/** `through`: this point lies across an edge. `at` is the crossing point in the world, `dir` the direction of travel. */
export interface Waypoint { surface: Surface; p: Vector3; through?: { at: Vector3; dir: Vector3; flat: boolean; p: Port; f: Surface } }

export class World {
  readonly bodies: Body[];
  readonly surfaces: Surface[] = [];
  readonly ports: Port[] = [];
  readonly boxes: Box[] = [];
  readonly solids: Solid[] = [];
  readonly lips: Lip[] = [];
  readonly pads: PadState[];
  readonly lights: { body: Body; p: Vector3; got: boolean }[];
  readonly springs: { body: Body; p: Vector3; to: Vector3; rise: number; kick: number }[];
  readonly doors: Door[] = [];
  readonly switches: { body: Body; p: Vector3; armed: boolean }[];
  readonly tunnels: { ends: [Mouth, Mouth]; armed: boolean }[];
  readonly bumpers: { body: Body; p: Vector3; r: number; kick: number }[];
  /** Which colour is there now. */
  tone: 0 | 1 = 0;
  readonly goal: { body: Body; p: Vector3 };
  links: Link[] = [];
  /** Surfaces that the marble could touch in the last step, and those of them that it is still inside. */
  /** Pairs of surfaces that share an edge in one building. */
  private readonly joined = new Set<number>();
  private readonly start = new Vector3(); private readonly before = new Vector3(); private readonly moved = new Vector3(); private readonly contact = new Vector3();
  /** How far the marble was in front of each edge that it can roll over. */
  private readonly fore = new Map<number, number>();
  private met = new Set<string>(); private readonly ghosts = new Set<string>();
  readonly ball: Ball;
  /** Speed of the hardest knock in the last step, for sound. */
  knock = 0;
  falls = 0;
  readonly view = new View();
  time = 0;
  /** After a fall, keep the lights and the discs that were already found. */
  gentle = false;

  constructor(readonly def: LevelDef) {
    this.bodies = def.bodies.map((b, i) => new Body(b, i));
    for (const body of this.bodies) this.addBody(body);
    this.pads = (def.pads ?? []).map(p => ({ id: p.id, body: this.body(p.body), p: new Vector3(...p.at), down: false }));
    this.lights = (def.lights ?? []).map(l => ({ body: this.body(l.body), p: new Vector3(...l.at), got: false }));
    this.springs = (def.springs ?? []).map(l => ({ body: this.body(l.body), p: new Vector3(...l.at), to: new Vector3(...l.to), rise: l.rise ?? 1.6, kick: 0 }));
    this.switches = (def.switches ?? []).map(l => ({ body: this.body(l.body), p: new Vector3(...l.at), armed: true }));
    this.bumpers = (def.bumpers ?? []).map(l => ({ body: this.body(l.body), p: new Vector3(...l.at), r: l.r, kick: 0 }));
    const mouth = (m: { body: string; at: [number, number, number] }): Mouth => { const body = this.body(m.body), p = new Vector3(...m.at), s = this.surfaceAt(body, p); if (!s) throw new Error(`${def.name}: a tunnel ends in the air`); return { body, p, s }; };
    this.tunnels = (def.tunnels ?? []).map(t => ({ ends: [mouth(t.a), mouth(t.b)], armed: true }));
    for (const d of def.doors ?? []) {
      const door: Door = { pad: d.pad, body: this.body(d.body), x0: d.x0, x1: d.x1, z0: d.z0, z1: d.z1, y: d.y, open: 0 };
      const s = this.surfaceAt(door.body, new Vector3((d.x0 + d.x1) / 2, d.y, (d.z0 + d.z1) / 2));
      if (!s) throw new Error(`${def.name}: a door is not on a surface`);
      this.doors.push(door); this.addBox(door.body, s, d.x0, d.x1, d.y - 0.1, d.y + DOOR, d.z0, d.z1, false); this.solids.at(-1)!.door = door;
    }
    this.goal = { body: this.body(def.goal.body), p: new Vector3(...def.goal.at) };
    const sb = this.body(def.start.body), sp = new Vector3(...def.start.at);
    const s = this.surfaceAt(sb, sp);
    if (!s) throw new Error(`${def.name}: start is not on a surface`);
    if (!this.surfaceAt(this.goal.body, this.goal.p)) throw new Error(`${def.name}: goal is not on a surface`);
    this.view.set(def.view.yaw * DEG, def.view.pitch * DEG);
    this.ball = { p: new Vector3(), v: new Vector3(), on: s, up: new Vector3(0, 1, 0), air: 0, high: 0, lost: 0, loose: 0, flying: false, tube: null };
    this.respawn(0);
    this.refresh();
  }

  body(id: string): Body {
    const b = this.bodies.find(b => b.def.id === id);
    if (!b) throw new Error(`${this.def.name}: no body ${id}`);
    return b;
  }

  private addBody(body: Body) {
    const d = body.def;
    if (d.shards) { this.addStones(body); return; }
    for (const b of d.blocks ?? []) {
      if (b.crumble) {
        for (let x = b.x0; x < b.x1 - 0.01; x++) for (let z = b.z0; z < b.z1 - 0.01; z++) {
          this.surfaces.push({ id: this.surfaces.length, body, x0: x, x1: Math.min(b.x1, x + 1), z0: z, z1: Math.min(b.z1, z + 1), y0: b.y, sx: 0, sz: 0, by: 0, crumble: 0 });
          const s = this.surfaces.at(-1)!; this.addBox(body, s, s.x0, s.x1, b.y - STONE, b.y, s.z0, s.z1);
        }
        continue;
      }
      this.surfaces.push({ id: this.surfaces.length, body, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: b.y, sx: 0, sz: 0, by: 0, slick: b.slick, belt: b.belt && dirOf[b.belt] });
      const depth = b.style === 'tower' ? 30 : b.style === 'arcade' ? b.depth ?? 4 : b.style === 'float' ? 1.4 : 0.6;
      this.boxes.push({ body, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: b.y - depth, y1: b.y });
      this.addBox(body, this.surfaces.at(-1)!, b.x0, b.x1, b.y - depth, b.y, b.z0, b.z1);
    }
    for (const s of d.stairs ?? []) {
      const [dx, dz] = dirOf[s.dir], hw = (s.w ?? 2) / 2, k = (s.y1 - s.y0) / s.len;
      const ex = s.x + dx * s.len, ez = s.z + dz * s.len;
      const x0 = dx ? Math.min(s.x, ex) : s.x - hw, x1 = dx ? Math.max(s.x, ex) : s.x + hw;
      const z0 = dz ? Math.min(s.z, ez) : s.z - hw, z1 = dz ? Math.max(s.z, ez) : s.z + hw;
      const sx = dx * k, sz = dz * k;
      this.surfaces.push({ id: this.surfaces.length, body, x0, x1, z0, z1, y0: dx + dz > 0 ? s.y0 : s.y1, sx, sz, by: 0 });
      this.addRamp(body, this.surfaces.at(-1)!, s.x, s.z, dx, dz, s.len, s.y0, s.y1, hw);
      const n = Math.ceil(s.len);
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n, top = s.y0 + (s.y1 - s.y0) * a;
        const xa = s.x + dx * s.len * a, xb = s.x + dx * s.len * b, za = s.z + dz * s.len * a, zb = s.z + dz * s.len * b;
        this.boxes.push({
          body, y1: top, y0: Math.min(s.y0, s.y1) - 0.5,
          x0: dx ? Math.min(xa, xb) : x0, x1: dx ? Math.max(xa, xb) : x1,
          z0: dz ? Math.min(za, zb) : z0, z1: dz ? Math.max(za, zb) : z1,
        });
      }
    }
    for (const t of d.deco ?? []) {
      const h = t.w / 2, extra = t.roof === 'spire' ? t.w * 1.2 : t.roof === 'flat' ? 0 : t.w * 0.6;
      this.boxes.push({ body, x0: t.x - h, x1: t.x + h, z0: t.z - h, z1: t.z + h, y0: t.y - (t.depth ?? 30), y1: t.y + extra });
      this.addBox(body, null, t.x - h, t.x + h, t.y - (t.depth ?? 30), t.y, t.z - h, t.z + h);
    }
    for (const s of this.surfaces) if (s.body === body) { this.addEdges(s); for (const o of this.surfaces) if (o !== s && o.body === body && sharedEdge(s, o, ZERO)) this.joined.add(s.id * 4096 + o.id); }
  }

  private addBox(body: Body, surface: Surface | null, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, walk = !!surface) {
    this.solids.push({
      body, surface, walk, c: new Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
      axes: [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)], half: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2],
    });
  }
  /** A slope is a tilted slab with a kerb on each side. */
  private addRamp(body: Body, surface: Surface, x: number, z: number, dx: number, dz: number, len: number, y0: number, y1: number, hw: number) {
    const long = Math.hypot(len, y1 - y0), co = len / long, si = (y1 - y0) / long;
    const along = new Vector3(dx * co, si, dz * co), up = new Vector3(-dx * si, co, -dz * si), across = new Vector3().crossVectors(along, up);
    const mid = new Vector3(x + dx * len / 2, (y0 + y1) / 2, z + dz * len / 2);
    const put = (side: number, wide: number, bottom: number, top: number, walk: boolean) => this.solids.push({
      body, surface, walk, axes: [along, up, across], half: [long / 2, (top - bottom) / 2, wide / 2],
      c: mid.clone().addScaledVector(across, side).addScaledVector(up, (top + bottom) / 2),
    });
    put(0, hw * 2, -0.4, 0, true);
    for (const e of [-1, 1]) put(e * (hw - LIP.w / 2), LIP.w, -0.2, LIP.h, false);
  }
  /** Loose stones: each one is a platform of its own, one unit square, at its own depth. */
  private addStones(body: Body) {
    const list: Surface[] = [], c = body.shardDir!, blocks = body.def.blocks ?? [];
    for (const b of blocks) for (let x = b.x0; x < b.x1 - 0.01; x++) for (let z = b.z0; z < b.z1 - 0.01; z++)
      list.push({ id: 0, body, x0: x, x1: Math.min(b.x1, x + 1), z0: z, z1: Math.min(b.z1, z + 1), y0: b.y, sx: 0, sz: 0, by: 0 });
    // Stones nearer to the right viewpoint come further forward. Then, from there, no stone
    // shows its side in front of the next one, and the surface looks whole.
    const rank = (s: Surface) => s.x0 * c.x + s.z0 * c.z;
    [...list].sort((p, q) => rank(p) - rank(q)).forEach((s, k) => { s.by = 0.8 + 6.4 * (k / list.length) + 0.45 * (((k + 1) * 0.618034) % 1); });
    for (const s of list) {
      s.id = this.surfaces.length; this.surfaces.push(s);
      this.addBox(body, s, s.x0, s.x1, s.y0 - STONE, s.y0, s.z0, s.z1);
    }
    const inside = (x: number, z: number) => blocks.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1);
    for (const s of list) for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const mx = (s.x0 + s.x1) / 2, mz = (s.z0 + s.z1) / 2, hx = (s.x1 - s.x0) / 2, hz = (s.z1 - s.z0) / 2;
      this.addPort(s, ox, oz, new Vector3(mx + ox * hx, s.y0, mz + oz * hz), ox ? hz : hx);
      // Only the outline of the whole bridge has a kerb.
      if (!inside(mx + ox, mz + oz)) this.addLip(s, ox, oz, ox ? (ox > 0 ? s.x1 : s.x0) : oz > 0 ? s.z1 : s.z0, ox ? s.z0 : s.x0, ox ? s.z1 : s.x1, s.y0);
    }
  }
  private addPort(s: Surface, ox: number, oz: number, mid: Vector3, hw: number) {
    this.ports.push({ id: this.ports.length, body: s.body, surface: s, out: new Vector3(ox, 0, oz), hw, mid, worldMid: new Vector3(), worldOut: new Vector3() });
  }
  private addLip(surface: Surface, ox: number, oz: number, at: number, a: number, b: number, y: number) {
    // Lips on crossing sides differ by a hair in height, so that no two faces share a plane.
    const inner = at - (ox + oz) * LIP.w, lo = Math.min(at, inner), hi = Math.max(at, inner), top = y + LIP.h - (oz ? 0.002 : 0);
    const l: Lip = ox ? { surface, x0: lo, x1: hi, z0: a, z1: b, y: top } : { surface, x0: a, x1: b, z0: lo, z1: hi, y: top };
    this.lips.push(l);
    this.addBox(surface.body, surface, l.x0, l.x1, y - 0.1, top, l.z0, l.z1, false);
  }

  /** Finds the parts of each side of a platform that have neither more stone nor a wall beside them. */
  private addEdges(s: Surface) {
    const sides: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [ox, oz] of sides) {
      // The sides of a stair have a kerb. Its ends are open.
      if ((s.sx && oz) || (s.sz && ox)) continue;
      const at = ox ? (ox > 0 ? s.x1 : s.x0) : oz > 0 ? s.z1 : s.z0;
      let free: [number, number][] = [ox ? [s.z0, s.z1] : [s.x0, s.x1]];
      const y = heightAt(s, ox ? at : s.x0, oz ? at : s.z0);
      const cut = (o: { x0: number; x1: number; z0: number; z1: number }) => {
        const near = ox ? (ox > 0 ? o.x0 - at : at - o.x1) : oz > 0 ? o.z0 - at : at - o.z1;
        const far = ox ? (ox > 0 ? o.x1 - at : at - o.x0) : oz > 0 ? o.z1 - at : at - o.z0;
        if (near > 0.3 || far < 0.05) return;
        const [lo, hi] = ox ? [o.z0, o.z1] : [o.x0, o.x1];
        free = free.flatMap(([a, b]) => [[a, Math.min(b, lo)], [Math.max(a, hi), b]] as [number, number][]).filter(([a, b]) => b - a > 1e-6);
      };
      for (const o of this.surfaces) if (o !== s && o.body === s.body) {
        const px = clamp(ox ? at : (s.x0 + s.x1) / 2, o.x0, o.x1), pz = clamp(oz ? at : (s.z0 + s.z1) / 2, o.z0, o.z1);
        if (Math.abs(heightAt(o, px, pz) - y) < STEP_UP) cut(o);
      }
      for (const d of s.body.def.deco ?? []) if (d.y > y + 0.2) cut({ x0: d.x - d.w / 2, x1: d.x + d.w / 2, z0: d.z - d.w / 2, z1: d.z + d.w / 2 });
      for (const [a, b] of free) {
        if (b - a > 0.05 && s.crumble === undefined) this.addLip(s, ox, oz, at, a, b, y);
        if (b - a > MIN_SHARED) this.addPort(s, ox, oz, ox ? new Vector3(at, y, (a + b) / 2) : new Vector3((a + b) / 2, y, at), (b - a) / 2);
      }
    }
  }

  /** The surface of a body under a point, nearest in height. */
  surfaceAt(body: Body, p: Vector3, tolerance = STEP_UP, except?: Surface): Surface | null {
    let best: Surface | null = null, bd = tolerance;
    for (const s of this.surfaces) {
      if (s.body !== body || s === except || !within(s, p.x, p.z, 1e-6)) continue;
      const d = Math.abs(heightAt(s, p.x, p.z) - p.y);
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }

  /** The marble rests on this body, on the floor or on a kerb. */
  carries(b: Body): boolean { return this.ball.on.body === b && !this.ball.lost && !this.ball.flying && this.ball.loose < 0.4; }
  /** Where a loose stone stands now, away from its place in the whole bridge. */
  stray(s: Surface, out: Vector3): Vector3 {
    return s.by ? s.body.dirToWorld(s.body.shardDir!, out).multiplyScalar(s.by * s.body.scatter) : out.set(0, 0, 0);
  }
  /** Angle between the present view and the direction in which a broken body looks whole. */
  shardAngle(b: Body): number {
    if (!b.shardDir) return 0;
    return b.dirToWorld(b.shardDir, tmp1).angleTo(this.view.c);
  }

  // ---------------------------------------------------------------- links

  /** Put the parts of the level where they are now. */
  pose() {
    for (const b of this.bodies) b.update(this.time);
    for (const p of this.ports) { p.body.toWorld(p.mid, p.worldMid).add(this.stray(p.surface, tmp1)); p.body.dirToWorld(p.out, p.worldOut); }
  }
  /** How far the view is inside the range in which this glass is solid, in degrees. Negative is outside. */
  glint(b: Body): number {
    const m = b.def.mirage;
    return m ? m.half - Math.abs(Math.atan2(Math.sin(this.view.yaw - m.yaw * DEG), Math.cos(this.view.yaw - m.yaw * DEG))) / DEG : 180;
  }
  /** Seconds until a part that comes and goes will go. Negative: seconds until it is back. */
  pulse(b: Body): number {
    const k = b.def.blink; if (!k) return 99;
    const t = (((this.time / k.period + (k.phase ?? 0)) % 1) + 1) % 1 * k.period;
    return t < k.on ? k.on - t : t - k.period;
  }
  /** Is this stone there now? */
  present(f: Surface): boolean {
    const { tint, mist } = f.body.def;
    if (tint !== undefined && tint !== this.tone) return false;
    if (mist && (this.view.pitch < mist.from * DEG || this.view.pitch > mist.to * DEG)) return false;
    if (f.body.used === 2) return false;
    // Far down in the cloud nobody can see it.
    if (f.body.def.lift && f.body.lift < 0.9 && Math.abs(f.body.def.lift.by[1]) > 20) return false;
    if (this.pulse(f.body) < 0) return false;
    if (this.glint(f.body) < 0) return false;
    return !f.crumble || f.crumble < CRUMBLE;
  }
  /** Find what the edges near the marble connect to in this view. */
  refresh() {
    this.pose();
    this.links = [];
    const b = this.ball, foot = tmp8.copy(b.p);
    foot.y -= RADIUS;
    if (b.flying || b.lost) return;
    for (const p of this.ports) {
      if (!this.present(p.surface)) continue;
      const own = this.sameStone(p.surface, b.on);
      if (own) {
        if (!this.close(p, foot)) continue;
        for (const q of this.ports) if (q.surface !== p.surface && this.present(q.surface)) {
          const pair = !!p.surface.by && q.body === p.body, real = this.touching(p, q);
          if ((real || pair) && this.meet(p, q, real)) this.links.push({ p, q, f: q.surface, real, far: false, e: p.worldMid.clone() });
        }
        for (const f of this.surfaces) if (!this.kin(p.surface, f) && this.present(f)) { const e = this.beyond(p, f, foot); if (e) this.links.push({ p, q: null, f, real: false, far: false, e }); }
      } else if (!this.kin(p.surface, b.on)) {
        // The marble may be on the farther floor, about to roll on to a nearer platform.
        const k = (p.worldMid.y - foot.y) / this.view.c.y;
        if (k < 0.02) continue;
        const m = tmp7.copy(foot).addScaledVector(this.view.c, k);
        if (!this.close(p, m)) continue;
        const e = this.beyond(p, b.on, m);
        if (e) this.links.push({ p, q: null, f: b.on, real: false, far: true, e });
      }
    }
  }
  /** Stones of one bridge meet edge to edge. Parts of one platform at one height have nothing to do. */
  private kin(a: Surface, b: Surface): boolean { return a === b || (a.body === b.body && (this.joined.has(a.id * 4096 + b.id) || !!a.by || (a.y0 === b.y0 && !a.sx && !a.sz && !b.sx && !b.sz))); }
  private close(p: Port, c: Vector3): boolean {
    const rx = c.x - p.worldMid.x, rz = c.z - p.worldMid.z, o = rx * p.worldOut.x + rz * p.worldOut.z;
    return o > -1.4 && o < 1.2 && Math.abs(rx * p.worldOut.z - rz * p.worldOut.x) < p.hw + 0.6 && Math.abs(c.y - p.worldMid.y) < 1.6;
  }
  /** How far along the line of sight from `e` the floor `f` lies. Negative is behind. */
  private cast(e: Vector3, f: Surface): number {
    const l = f.body.toLocal(tmp1.copy(e).sub(this.stray(f, tmp2)), tmp3), d = f.body.dirToLocal(this.view.c, tmp4);
    const down = d.y - f.sx * d.x - f.sz * d.z;
    return down < 0.08 ? NaN : (heightAt(f, l.x, l.z) - l.y) / down;
  }
  /** What the eye sees just beyond the edge of `p`, next to the marble at `m`: the floor `f`, not hidden by anything? */
  private beyond(p: Port, f: Surface, m: Vector3): Vector3 | null {
    if (drifting(p.body) || drifting(f.body)) return null;
    const tx = -p.worldOut.z, tz = p.worldOut.x, u = clamp((m.x - p.worldMid.x) * tx + (m.z - p.worldMid.z) * tz, -p.hw, p.hw);
    const e = new Vector3(p.worldMid.x + tx * u, p.worldMid.y, p.worldMid.z + tz * u), t = this.cast(e, f);
    if (!(t < -0.02)) return null;
    const g = tmp5.copy(e).addScaledVector(p.worldOut, 0.4), k = this.cast(g, f);
    const l = f.body.toLocal(g.addScaledVector(this.view.c, k).sub(this.stray(f, tmp2)), tmp6), x = clamp(l.x, f.x0 + 0.05, f.x1 - 0.05), z = clamp(l.z, f.z0 + 0.05, f.z1 - 0.05);
    if (Math.hypot(x - l.x, z - l.z) > 0.6) return null;
    return this.hidden(f.body.toWorld(l.set(x, heightAt(f, x, z), z), tmp5).add(this.stray(f, tmp2))) ? null : e;
  }
  /** Glass, tiles and loose stones hide nothing for the eye, but the marble on them still does not touch what lies under them. */
  private under(p: Vector3): boolean {
    const b = this.ball.on;
    if (!b.by && b.crumble === undefined && !thin(b.body)) return false;
    for (const f of this.surfaces) if (f.body === b.body && this.present(f)) {
      const k = this.cast(p, f); if (!(k > 0.02)) continue;
      const l = f.body.toLocal(tmp1.copy(p).addScaledVector(this.view.c, k).sub(this.stray(f, tmp2)), tmp3);
      if (within(f, l.x, l.z)) return true;
    }
    return false;
  }
  private hidden(p: Vector3): boolean { return this.blocked(tmp9.set(p.x, p.y + 0.04, p.z)); }

  /** The best place in this view to roll over the edge `p` between its platform and the floor `f`. With `only`, just that place. */
  way(p: Port, f: Surface, only?: Vector3): Way | null {
    if (this.kin(p.surface, f) || !this.present(f) || !this.present(p.surface) || drifting(p.body) || drifting(f.body)) return null;
    const c = this.cast(p.worldMid, f);
    if (!(c < -0.02)) return null;
    const mid = this.on(f, tmp5.copy(p.worldMid).addScaledVector(p.worldOut, 0.45)), r = p.hw + 0.4;
    if (mid.x < f.x0 - r || mid.x > f.x1 + r || mid.z < f.z0 - r || mid.z > f.z1 + r) return null;
    const tx = -p.worldOut.z, tz = p.worldOut.x, room = (l: Vector3, t = f) => Math.min(l.x - t.x0, t.x1 - l.x, l.z - t.z0, t.z1 - l.z);
    let best: Way | null = null;
    const n = only ? 0 : Math.max(1, Math.round((p.hw - 0.4) / 0.25));
    for (let i = -n; i <= n; i++) {
      const u = only ? (only.x - p.worldMid.x) * tx + (only.z - p.worldMid.z) * tz : (i / n) * Math.max(0, p.hw - 0.4);
      if (Math.abs(u) > p.hw - 0.3) continue;
      const at = (o: number, side = 0) => tmp5.set(p.worldMid.x + tx * (u + side) + p.worldOut.x * o, p.worldMid.y, p.worldMid.z + tz * (u + side) + p.worldOut.z * o);
      let margin: number;
      if (f.by || f.crumble !== undefined) {
        // A floor of small tiles: the marble needs one to land on, and others round it.
        const tiled = (o: number, side: number) => this.surfaces.some(t => t.body === f.body && this.present(t) && room(this.on(t, at(o, side)), t) > 0);
        margin = room(this.on(f, at(0.45))) > 0.04 && tiled(0.45, 0.35) && tiled(0.45, -0.35) && tiled(0.85, 0) ? 0.5 - Math.abs(u) * 0.05 : 0;
      } else margin = Math.min(room(this.on(f, at(0.45))) - 0.2, room(this.on(f, at(0.8))) - 0.2, 0.7) - Math.abs(u) * 0.02;
      if (margin < 0.12 || (best && margin <= best.margin)) continue;
      if ([[0.35, 0], [0.45, 0.3], [0.45, -0.3], [0.8, 0]].some(([o, side]) => this.hidden(this.seen(f, at(o, side)))) || this.hidden(at(-0.5))) continue;
      best = { p, f, e: at(0).clone(), margin };
    }
    return best;
  }
  /** The point of the floor `f` on the line of sight through a world point, in the world and in the space of its body. */
  seen(f: Surface, at: Vector3): Vector3 { const k = this.cast(at, f); return at.addScaledVector(this.view.c, k); }
  private on(f: Surface, at: Vector3): Vector3 { return f.body.toLocal(this.seen(f, at).sub(this.stray(f, tmp2)), new Vector3()); }

  /** Surfaces that move as one: a whole building, or one loose stone. */
  sameStone(a: Surface, b: Surface): boolean { return a === b || (a.body === b.body && !a.by); }

  /** Do two edges face each other, close enough on the screen or in truth, with room for the marble? */
  meet(a: Port, b: Port, real: boolean): boolean {
    if (a.worldOut.dot(b.worldOut) > FACING) return false;
    if (!real && (drifting(a.body) || drifting(b.body))) return false;
    const g = real ? tmp2.copy(b.worldMid) : this.view.ground(b.worldMid, a.worldMid.y, tmp2);
    const ox = a.worldOut.x, oz = a.worldOut.z, rx = g.x - a.worldMid.x, rz = g.z - a.worldMid.z;
    const gap = rx * ox + rz * oz, side = rx * -oz + rz * ox;
    if (Math.min(a.hw, side + b.hw) - Math.max(-a.hw, side - b.hw) < MIN_SHARED) return false;
    return Math.abs(gap) * Math.hypot(ox * this.view.right.x + oz * this.view.right.z, (ox * this.view.ahead.x + oz * this.view.ahead.z) * this.view.c.y) < EPS;
  }

  /** Do two edges truly meet, whatever the view? */
  touching(a: Port, b: Port): boolean {
    const loose = a.surface.by || b.surface.by;
    const dx = b.worldMid.x - a.worldMid.x, dz = b.worldMid.z - a.worldMid.z;
    return Math.abs(b.worldMid.y - a.worldMid.y) < (loose ? 0.1 : 0.3) && Math.abs(dx * a.worldOut.x + dz * a.worldOut.z) < (loose ? 0.12 : EPS)
      && a.hw + b.hw - Math.abs(dx * -a.worldOut.z + dz * a.worldOut.x) > MIN_SHARED;
  }

  /** Does stone stand between this point and the camera? */
  blocked(from: Vector3): boolean {
    for (const x of this.boxes) {
      if (thin(x.body)) continue;
      const o = x.body.toLocal(from, tmp3), d = x.body.dirToLocal(this.view.c, tmp4);
      let t0 = 0.02, t1 = 1e9;
      // One slab at a time, without making any objects: this runs very often.
      let a = (x.x0 - o.x) / (d.x || 1e-12), b = (x.x1 - o.x) / (d.x || 1e-12);
      if (a > b) { const k = a; a = b; b = k; } if (a > t0) t0 = a; if (b < t1) t1 = b;
      a = (x.z0 - o.z) / (d.z || 1e-12); b = (x.z1 - o.z) / (d.z || 1e-12);
      if (a > b) { const k = a; a = b; b = k; } if (a > t0) t0 = a; if (b < t1) t1 = b;
      if (t1 <= t0 + 1e-4) continue;
      a = (x.y0 - o.y) / d.y; b = (x.y1 - o.y) / d.y;
      if (a > t0) t0 = a; if (b < t1) t1 = b;
      if (t1 > t0 + 1e-4) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- the marble

  worldPosition(out = new Vector3()): Vector3 { return out.copy(this.ball.p); }

  /**
   * How far to move `q` along the line of sight so that its edge is at the same depth as
   * the edge of `p`. On the screen nothing changes. What is left between the two edges is
   * exactly the offset that the player sees: a gap, a step up or a step down.
   */
  shift(l: Link, out = new Vector3()): Vector3 {
    if (l.real) return out.set(0, 0, 0);
    // A floor behind an edge comes forward until it is level with the edge; an edge in front of the marble goes back to the floor.
    if (!l.q) return out.copy(this.view.c).multiplyScalar(-this.cast(l.e, l.f) * (l.far ? -1 : 1));
    const { p, q } = l, c = this.view.c, co = c.x * p.worldOut.x + c.z * p.worldOut.z;
    const d = (q.worldMid.x - p.worldMid.x) * p.worldOut.x + (q.worldMid.z - p.worldMid.z) * p.worldOut.z;
    return out.copy(c).multiplyScalar(-(d * co + (q.worldMid.y - p.worldMid.y) * c.y) / (co * co + c.y * c.y));
  }

  respawn(height = 1.1) {
    const b = this.ball, body = this.body(this.def.start.body), at = new Vector3(...this.def.start.at);
    b.on = this.surfaceAt(body, at)!; body.toWorld(at, b.p); b.p.y += RADIUS + height;
    b.v.set(0, 0, 0); b.air = b.lost = b.loose = 0; b.flying = false; b.high = b.p.y - height - RADIUS; this.links = []; this.fore.clear();
    for (const s of this.surfaces) if (s.crumble) s.crumble = 0;
    // Everything starts again. If the lights stayed, a fall would be the quick way back.
    if (!this.gentle) { for (const l of this.lights) l.got = false; for (const p of this.pads) p.down = false; }
    this.tone = 0; b.tube = null; for (const x of this.bodies) x.used = 0;
  }

  /** Everything solid close to the marble: what is truly there, and what seems to be there. */
  private around(): Near[] {
    const b = this.ball, near: Near[] = [], met = new Set<string>();
    const offer = (solid: Solid, shift: Vector3) => {
      const q = this.inside(solid, tmp1.copy(b.p).sub(shift), tmp2), m = RADIUS + 0.35;
      if (Math.abs(q.x) < solid.half[0] + m && Math.abs(q.y) < solid.half[1] + m && Math.abs(q.z) < solid.half[2] + m) near.push({ solid, shift });
    };
    // Stone that appears where the marble already is must not throw it out. It counts once the marble is clear of it.
    const group = (key: string, first: number) => {
      const deep = near.length > first && near.slice(first).some(n => this.press(n, tmp6) > 0.03);
      if (deep && (!this.met.has(key) || this.ghosts.has(key))) { this.ghosts.add(key); near.length = first; } else this.ghosts.delete(key);
      met.add(key);
    };
    const seen = b.lost ? [] : this.links.filter(l => !l.real), target = (l: Link) => l.far ? l.p.surface : l.f;
    // What is truly there. Stone that seems to be elsewhere counts there instead.
    const others = new Map<Surface, Solid[]>();
    for (const s of this.solids) {
      if ((s.surface && !this.present(s.surface)) || (s.door && s.door.open > 0.92)) continue;
      if (!s.surface || this.sameStone(s.surface, b.on)) offer(s, ZERO);
      else if (!seen.some(l => target(l) === s.surface)) { const o = others.get(s.surface); if (o) o.push(s); else others.set(s.surface, [s]); }
    }
    for (const [k, list] of others) { const first = near.length; for (const s of list) offer(s, ZERO); group(`${k.id}`, first); }
    for (const l of seen) {
      const shift = this.shift(l), first = near.length;
      for (const s of this.solids) if (s.surface === target(l) && !(s.door && s.door.open > 0.92)) offer(s, shift);
      for (let i = first; i < near.length; i++) near[i].seen = !l.q;
      group(`${l.p.id} ${l.q?.id} ${l.far} ${l.f.id}`, first);
    }
    this.met = met;
    return near;
  }
  /** A world point in the axes of a solid, from its centre. */
  private inside(s: Solid, p: Vector3, out: Vector3): Vector3 {
    if (s.surface?.by) p.sub(this.stray(s.surface, tmp3));
    const l = s.body.toLocal(p, tmp3).sub(s.c);
    if (s.door) l.y += s.door.open * DOOR;
    return out.set(l.dot(s.axes[0]), l.dot(s.axes[1]), l.dot(s.axes[2]));
  }
  /** Depth and direction in which the marble must leave a solid. */
  private press(n: Near, out: Vector3): number {
    const { solid: s, shift } = n, q = this.inside(s, tmp1.copy(this.ball.p).sub(shift), tmp2), h = s.half;
    const x = clamp(q.x, -h[0], h[0]), y = clamp(q.y, -h[1], h[1]), z = clamp(q.z, -h[2], h[2]);
    let dx = q.x - x, dy = q.y - y, dz = q.z - z, depth = 0;
    const d = Math.hypot(dx, dy, dz);
    if (d >= RADIUS) return 0;
    if (d > 1e-6) { depth = RADIUS - d; dx /= d; dy /= d; dz /= d; }
    if (d > 1e-6 && (n.seen || (!s.walk && !s.door && this.links.some(l => l.far)))) {
      // A nearer platform may cover this part of the stone. What cannot be seen is not there.
      const w = this.contact.copy(s.c).addScaledVector(s.axes[0], x).addScaledVector(s.axes[1], y).addScaledVector(s.axes[2], z);
      s.body.toWorld(w, w); if (s.surface?.by) w.add(this.stray(s.surface, tmp3));
      if (this.hidden(w) || this.under(w)) return 0;
    }
    if (d <= 1e-6) {
      // The centre itself is in the stone. Leave through the nearest face, but never downward.
      const ex = h[0] - Math.abs(q.x), ey = h[1] - q.y, ez = h[2] - Math.abs(q.z), e = Math.min(ex, ey, ez);
      dx = e === ex ? Math.sign(q.x) || 1 : 0; dy = !dx && e === ey ? 1 : 0; dz = dx || dy ? 0 : Math.sign(q.z) || 1; depth = e + RADIUS;
    }
    const a = s.axes;
    s.body.dirToWorld(tmp4.set(0, 0, 0).addScaledVector(a[0], dx).addScaledVector(a[1], dy).addScaledVector(a[2], dz), out);
    return depth;
  }

  /** `push` is the wish of the player: a horizontal world direction, no longer than 1. */
  private roll(push: Vector3, dt: number, near: Near[]) {
    const b = this.ball, up = b.up, down = b.air < 0.03, pushing = push.lengthSq() > 1e-4;
    b.v.y -= GRAVITY * dt;
    if (!b.lost) {
      const slope = down && up.y > 0.6 ? up : UP;
      const dir = tmp5.copy(push).addScaledVector(slope, -push.dot(slope));
      const climb = Math.max(0, dir.y);
      if (climb > 0) dir.multiplyScalar(1 - (1 - CLIMB_SPEED / TOP_SPEED) * Math.min(1, climb * 2));
      const want = dir.multiplyScalar(TOP_SPEED).sub(tmp6.copy(b.v).addScaledVector(slope, -b.v.dot(slope)));
      if (down && b.on.belt) want.add(b.on.body.dirToWorld(tmp6.set(b.on.belt[0], 0, b.on.belt[1]), tmp7).multiplyScalar(BELT));
      if (!down) want.y = 0;
      const most = (pushing ? (down ? PUSH : PUSH * 0.3) : down ? COAST : 0) * (b.on.slick && down ? 0.3 : 1) * (b.flying ? 0 : 1) * dt, l = want.length();
      if (l > 1e-9) b.v.addScaledVector(want, Math.min(1, most / l));
      // On a slope the push also carries the weight of the marble.
      if (down && climb > 0.05) b.v.addScaledVector(tmp6.set(0, 1, 0).addScaledVector(slope, -slope.y), GRAVITY * dt * Math.min(1, push.length()));
    }
    this.before.copy(b.p);
    b.p.addScaledVector(b.v, dt);
    b.air += dt; b.loose += dt;
    const start = this.start.copy(b.p), most0 = 0.006 + b.v.length() * dt;
    for (let i = 0; i < 6; i++) {
      let hit: Near | null = null, most = 1e-6;
      for (const n of near) { const d = this.press(n, tmp6); if (d > most) { most = d; hit = n; tmp7.copy(tmp6); } }
      if (!hit) break;
      b.p.addScaledVector(tmp7, most);
      const into = b.v.dot(tmp7);
      if (into < 0) { b.v.addScaledVector(tmp7, -into * (into < -1.2 ? 1 + BOUNCE : 1)); this.knock = Math.max(this.knock, -into); }
      if (tmp7.y > 0.5) {
        if (hit.solid.surface) b.loose = 0;
        if (hit.solid.walk && !b.lost) {
          if (b.high - (b.p.y - RADIUS) > DROP) { b.lost = 1e-6; break; }
          if (b.flying) { b.flying = false; const k = Math.min(0.3, 0.9 / Math.max(0.1, Math.hypot(b.v.x, b.v.z))); b.v.x *= k; b.v.z *= k; }
          b.high = b.p.y - RADIUS; b.loose = 0;
          if (hit.shift === ZERO && hit.solid.surface) b.on = hit.solid.surface;
        }
        // Only a flat face gives grip. An edge does not, so a kerb or a step takes speed to climb.
        const face = hit.solid.body.dirToWorld(hit.solid.axes[1], tmp5);
        if (face.dot(tmp7) > 0.995) { b.air = 0; up.copy(tmp7); }
      }
    }
    for (const s of this.bumpers) if (s.body === b.on.body && !b.lost) {
      const c = s.body.toWorld(s.p, tmp7), dx = b.p.x - c.x, dz = b.p.z - c.z, d = Math.hypot(dx, dz), h = b.p.y - RADIUS - c.y;
      if (d >= s.r + RADIUS || h > 0.5 || h < -0.3) continue;
      const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, out = b.v.x * nx + b.v.z * nz;
      b.p.x += nx * (s.r + RADIUS - d); b.p.z += nz * (s.r + RADIUS - d);
      if (out < BUMP) { b.v.x += nx * (BUMP - out); b.v.z += nz * (BUMP - out); s.kick = 1; this.knock = Math.max(this.knock, 4); }
    }
    // Stone may only ease the marble out, never throw it.
    const eased = b.p.distanceTo(start);
    if (eased > most0) b.p.lerpVectors(start, b.p, most0 / eased);
    if (b.lost) return;
    for (const k of this.fore.keys()) if (!this.links.some(l => l.far && l.p.id * 4096 + l.f.id === k)) this.fore.delete(k);
    for (const l of this.links) if (!l.real) {
      // Past the edge, the marble goes to the true depth of the other stone. This moves it
      // only along the line of sight, so it cannot be seen, and its speed does not change.
      const s = this.shift(l, this.moved), to = l.far ? l.p.surface : l.f;
      if (l.q) {
        const q = l.q, side = Math.abs((b.p.x - s.x - q.worldMid.x) * q.worldOut.z - (b.p.z - s.z - q.worldMid.z) * q.worldOut.x);
        const past = (b.p.x - l.p.worldMid.x) * l.p.worldOut.x + (b.p.z - l.p.worldMid.z) * l.p.worldOut.z;
        const over = (b.p.x - s.x - q.worldMid.x) * q.worldOut.x + (b.p.z - s.z - q.worldMid.z) * q.worldOut.z;
        if (past <= 0 || over >= 0 || over < -1 || side > q.hw + RADIUS || b.p.y - s.y < q.worldMid.y + RADIUS - 0.05) continue;
      } else {
        const mx = b.p.x - (l.far ? s.x : 0), mz = b.p.z - (l.far ? s.z : 0), past = (mx - l.p.worldMid.x) * l.p.worldOut.x + (mz - l.p.worldMid.z) * l.p.worldOut.z;
        if (l.far) {
          // An edge that passes over the marble because the view turns does not pick it up. The marble itself must roll over it.
          // The edge can also move between two steps, so the last place is kept as seen from the edge.
          const k = l.p.id * 4096 + l.f.id, was = this.fore.get(k) ?? past - (b.p.x - this.before.x) * l.p.worldOut.x - (b.p.z - this.before.z) * l.p.worldOut.z;
          const side = Math.abs((mx - l.p.worldMid.x) * l.p.worldOut.z - (mz - l.p.worldMid.z) * l.p.worldOut.x);
          if (was < 0 || past >= 0 || past < -1 || side > l.p.hw || b.v.x * l.p.worldOut.x + b.v.z * l.p.worldOut.z > -0.2) { this.fore.set(k, past); continue; }
          this.fore.set(k, was);
        } else if (past <= 0) continue;
        const g = to.body.toLocal(tmp1.copy(b.p).sub(s).sub(this.stray(to, tmp2)), tmp6);
        if (!within(to, g.x, g.z) || g.y < heightAt(to, g.x, g.z) + RADIUS - 0.05) continue;
      }
      b.p.sub(s); b.high -= s.y; b.on = to; this.fore.clear();
      this.met.clear(); this.refresh(); near.length = 0; near.push(...this.around());
      return;
    }
  }

  // ---------------------------------------------------------------- routes

  /** The foot of the marble in the space of the body that carries it. */
  local(): Vector3 { const b = this.ball; return b.on.body.toLocal(tmp1.copy(b.p).sub(this.stray(b.on, tmp2)), new Vector3()).setY(this.ball.p.y - RADIUS - b.on.body.offset.y); }

  /** Where one can roll between two parts of one building. A closed door shuts the seam. */
  seam(s: Surface, o: Surface, from: Vector3): { a: Vector3; b: Vector3 } | null {
    const m = sharedEdge(s, o, from);
    return m && !this.doors.some(d => d.body === s.body && d.open < 0.92 && Math.abs(d.y - m.a.y) < 0.6 && m.a.x > d.x0 - 0.3 && m.a.x < d.x1 + 0.3 && m.a.z > d.z0 - 0.3 && m.a.z < d.z1 + 0.3) ? m : null;
  }

  /** Shortest route over what is connected now. Null if the target cannot be reached. */
  route(target: Surface, point: Vector3): Waypoint[] | null {
    const start = this.ball.on;
    interface Node { cost: number; at: Vector3; prev: number; via: Waypoint[]; done: boolean }
    const nodes = new Map<number, Node>();
    nodes.set(start.id, { cost: 0, at: this.local(), prev: -1, via: [], done: false });
    for (;;) {
      let id = -1, best = Infinity;
      for (const [k, n] of nodes) if (!n.done && n.cost < best) { best = n.cost; id = k; }
      if (id < 0) return null;
      const n = nodes.get(id)!; n.done = true;
      const s = this.surfaces[id];
      if (s === target) {
        const path: Waypoint[] = [{ surface: target, p: point.clone() }];
        for (let k = id; k >= 0; k = nodes.get(k)!.prev) path.unshift(...nodes.get(k)!.via);
        return path;
      }
      const offer = (to: Surface, cost: number, at: Vector3, via: Waypoint[]) => {
        const old = nodes.get(to.id);
        if (!old || (!old.done && cost < old.cost)) nodes.set(to.id, { cost, at, prev: id, via, done: false });
      };
      for (const o of this.surfaces) {
        if (o.body !== s.body || o === s || s.by || !this.present(o)) continue;
        const m = this.seam(s, o, n.at);
        if (m) offer(o, n.cost + n.at.distanceTo(m.a), m.b, [{ surface: s, p: m.a }, { surface: o, p: m.b }]);
      }
      const local = (f: Surface, w: Vector3) => f.body.toLocal(tmp1.copy(w).sub(this.stray(f, tmp2)), new Vector3());
      const go = (f: Surface, e: Vector3, dir: Vector3, margin: number, flat: boolean, p: Port, low: Surface) => {
        // `e` is on the edge, in the plane of the nearer platform.
        const a = local(s, s.by || flat ? e.clone().addScaledVector(dir, -0.3) : this.seen(s, e.clone().addScaledVector(dir, -0.3))), b = local(f, flat ? e.clone().addScaledVector(dir, 0.4) : this.seen(f, e.clone().addScaledVector(dir, 0.4)));
        offer(f, n.cost + n.at.distanceTo(a) + 0.3 + 6 * Math.max(0, 0.7 - margin), b, [{ surface: s, p: a }, { surface: f, p: b, through: { at: flat ? e.clone() : this.seen(s, e.clone()), dir, flat: flat && !!s.by && s.body === f.body, p, f: low } }]);
      };
      for (const p of this.ports) {
        if (p.surface === s) {
          for (const q of this.ports) if (q.surface !== s && this.present(q.surface) && (this.touching(p, q) || (s.by && q.body === s.body)) && this.meet(p, q, this.touching(p, q))) {
            const side = clamp((q.worldMid.x - p.worldMid.x) * -p.worldOut.z + (q.worldMid.z - p.worldMid.z) * p.worldOut.x, -p.hw, p.hw), lo = Math.max(-p.hw, side - q.hw), hi = Math.min(p.hw, side + q.hw), u = (lo + hi) / 2;
            go(q.surface, p.worldMid.clone().add(tmp5.set(-p.worldOut.z * u, 0, p.worldOut.x * u)), p.worldOut.clone(), 0.7, true, p, q.surface);
          }
          for (const f of this.surfaces) { const w = this.way(p, f); if (w) go(f, w.e, p.worldOut.clone(), w.margin, false, p, f); }
        } else { const w = this.way(p, s); if (w) go(p.surface, w.e, p.worldOut.clone().negate(), w.margin, false, p, s); }
      }
    }
  }

  // ---------------------------------------------------------------- time

  /** Advance everything. Nothing here ever jumps: every value follows a continuous curve. */
  advance(dt: number, push: Vector3 = ZERO) {
    this.time += dt;
    const ball = this.ball, held = Math.min(ball.air, Math.abs(ball.loose)) < 0.1 && !ball.lost && !ball.flying, home = ball.on;
    const foot = home.body.toLocal(tmp1.copy(ball.p).sub(this.stray(home, tmp2)), new Vector3()), way = home.body.dirToLocal(ball.v, new Vector3());
    for (const b of this.bodies) {
      if (b.def.rotor) {
        if (b.def.rotor.heavy && this.carries(b)) b.spin *= Math.exp(-dt * 12);
        if (b.def.rotor.gear) {
          // The one that turns faster leads. Both are set once in each step, so that the two angles always add up to the same.
          const o = this.body(b.def.rotor.gear); if (b.index < o.index) { if (Math.abs(b.spin) >= Math.abs(o.spin)) o.spin = -b.spin; else b.spin = -o.spin; }
        }
        b.angle += (b.spin + (b.def.rotor.auto ?? 0) * DEG) * dt;
        b.spin *= Math.exp(-dt * 5);
      }
      if (b.def.lift) b.lift = clamp(b.lift + (this.pads.some(p => p.id === b.def.lift!.pad && p.down) ? dt / 4.5 : -dt / 1.5), 0, 1);
      if (b.def.pan) {
        // The weight must rest for a moment first, so that the marble has time to roll clear of the edge.
        const down = ball.on.body.def.id === b.def.pan.on && !ball.lost && !ball.flying && !ball.tube;
        b.load = clamp(b.load + (down ? dt : -dt), 0, PAN.wait); b.pan = clamp(b.pan + (b.load === 0 ? -dt : b.load === PAN.wait ? dt : 0) / PAN.move, 0, 1);
      }
      if (b.shardDir) {
        // Loose stones are loose until the marble is on one of them and the view is right. Then
        // they draw together just enough for the error to stay out of sight.
        const a = this.shardAngle(b), on = this.carries(b);
        if (on && held && a < SHARD_CONE) b.whole = true; else if (!on) b.whole = false;
        // The stones wait while the marble is in the air, so that none moves away from under it.
        if (b.whole && held) b.scatter = Math.max(Math.min(b.scatter, (HOLD / Math.max(HOLD, Math.sin(Math.min(Math.PI / 2, a)))) ** 2), b.scatter - dt * 1.4);
        else if (!b.whole && !on) b.scatter = Math.min(1, b.scatter + dt * 0.6);
      }
    }
    for (const d of this.doors) d.open = clamp(d.open + (this.pads.some(p => p.id === d.pad && p.down) ? dt : -dt) / 1.2, 0, 1);
    for (const s of this.surfaces) if (s.crumble !== undefined) {
      if (s.crumble > 0) { s.crumble += dt; if (s.crumble > CRUMBLE + 5 && this.ball.on !== s) s.crumble = 0; }
      else if (this.ball.on === s && this.ball.air < 0.05 && !this.ball.lost) s.crumble = 1e-3;
    }
    for (const b of this.bodies) if (b.def.once) { if (b.used === 0 && ball.on.body === b && ball.air < 0.1 && !ball.lost) b.used = 1; else if (b.used === 1 && ball.on.body !== b) b.used = 2; }
    for (const s of this.springs) s.kick *= Math.exp(-dt * 5);
    for (const s of this.bumpers) s.kick *= Math.exp(-dt * 6);
    this.pose();
    if (ball.tube) { this.crawl(dt); return; }
    // Whatever moves under the marble takes it along.
    if (held) { const y = ball.p.y; home.body.toWorld(foot, ball.p).add(this.stray(home, tmp2)); home.body.dirToWorld(way, ball.v); ball.high += ball.p.y - y; }
    this.refresh();
    this.knock = 0;
    const n = Math.max(1, Math.ceil(dt * 240)), near = this.around();
    for (let i = 0; i < n; i++) this.roll(push, dt / n, near);
    if (!ball.lost && ((ball.p.y - RADIUS < ball.high - 4 && !(ball.flying && ball.v.y > 0)) || ball.loose > 1.6)) ball.lost = 1e-6;
    if (ball.lost) { ball.lost += dt; if (ball.lost > 1.1) { this.falls++; this.respawn(); } return; }
    if (ball.air < 0.1) for (const s of this.springs) if (s.body === ball.on.body && s.p.distanceTo(this.local()) < 0.45) this.launch(s);
    if (ball.air < 0.1) {
      const l = this.local(), at = (m: { body: Body; p: Vector3 }) => m.body === ball.on.body ? m.p.distanceTo(l) : 9;
      for (const s of this.switches) { const d = at(s); if (d > 1) s.armed = true; else if (d < 0.6 && s.armed) { s.armed = false; this.tone = this.tone ? 0 : 1; } }
      for (const t of this.tunnels) {
        const d = t.ends.map(at);
        if (Math.min(...d) > 0.85) t.armed = true;
        else if (t.armed && Math.min(...d) < 0.42) { const i = d[0] < d[1] ? 0 : 1; t.armed = false; ball.tube = { from: t.ends[i], to: t.ends[1 - i], t: 0 }; ball.v.set(0, 0, 0); this.links = []; return; }
      }
    }
    for (const [i, l] of this.lights.entries()) if (!l.got && (!this.def.ordered || this.lights.every((o, k) => k >= i || o.got)) && l.body === ball.on.body && l.p.distanceTo(this.local()) < 0.8) l.got = true;
    if (ball.air < 0.1) for (const p of this.pads)
      if (!p.down && p.body === ball.on.body && p.p.distanceTo(this.local()) < 0.75) p.down = true;
  }

  /** Down through one ring and up through the other. */
  private crawl(dt: number) {
    const b = this.ball, u = b.tube!, was = u.t; u.t = Math.min(1, u.t + dt / 0.9);
    const m = u.t < 0.5 ? u.from : u.to, deep = 1 - Math.abs(u.t * 2 - 1);
    // Drawn to the middle of the ring first, so that nothing jumps.
    const at = m.body.toWorld(m.p, tmp1); at.y += RADIUS - deep * deep * 1.6;
    if (u.t < 0.5) { const k = 1 - Math.exp(-dt * 14); b.p.x += (at.x - b.p.x) * k; b.p.z += (at.z - b.p.z) * k; b.p.y = at.y; } else b.p.copy(at);
    if (was < 0.5 && u.t >= 0.5) b.on = u.to.s;
    b.v.set(0, 0, 0); b.air = b.loose = 0; b.high = at.y - RADIUS; this.links = [];
    if (u.t === 1) { b.tube = null; this.met.clear(); this.refresh(); }
  }

  /** A true arc, worked out from the weight of the marble. */
  private launch(s: World['springs'][number]) {
    const b = this.ball, end = s.to.y + RADIUS, top = Math.max(b.p.y, end) + s.rise, vy = Math.sqrt(2 * GRAVITY * (top - b.p.y)), t = vy / GRAVITY + Math.sqrt(2 * (top - end) / GRAVITY);
    b.v.set((s.to.x - b.p.x) / t, vy, (s.to.z - b.p.z) / t);
    b.flying = true; b.air = 1; b.loose = -t; b.high = s.to.y + 0.6; s.kick = 1; this.links = [];
  }
  get lit(): boolean { return this.lights.every(l => l.got); }

  atGoal(): boolean {
    const b = this.ball;
    return this.lit && !b.lost && b.air < 0.2 && b.on.body === this.goal.body && this.goal.p.distanceTo(this.local()) < 0.95;
  }
}

/** Where two rectangles of one body meet, if they do: a point on each side of the seam. */
function sharedEdge(s: Surface, o: Surface, from: Vector3): { a: Vector3; b: Vector3 } | null {
  const x0 = Math.max(s.x0, o.x0), x1 = Math.min(s.x1, o.x1), z0 = Math.max(s.z0, o.z0), z1 = Math.min(s.z1, o.z1);
  const w = x1 - x0, d = z1 - z0, e = 1e-6;
  if (w < -e || d < -e || Math.max(w, d) < RADIUS * 2) return null;
  const pick = (v: number, lo: number, hi: number) => hi - lo < 0.9 ? (lo + hi) / 2 : clamp(v, lo + 0.4, hi - 0.4);
  const x = pick(from.x, x0, x1), z = pick(from.z, z0, z1);
  if (Math.abs(heightAt(s, x, z) - heightAt(o, x, z)) > STEP_UP) return null;
  const step = (r: Surface, sign: number) => {
    const p = new Vector3(x, 0, z);
    if (w < d) p.x += sign * 0.05 * Math.sign((r.x0 + r.x1) / 2 - x); else p.z += sign * 0.05 * Math.sign((r.z0 + r.z1) / 2 - z);
    p.y = heightAt(r, p.x, p.z);
    return p;
  };
  return { a: step(s, 1), b: step(o, 1) };
}

/** The eye sees through these. */
const thin = (b: Body) => !!(b.shardDir || b.def.mirage || b.def.mist || b.def.tint !== undefined || b.def.once || b.def.blink);
const drifting = (b: Body) => b.scatter > 0 && b.scatter < 1 && !b.whole;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Height of a door. */
export const DOOR = 1.1;
/** Speed of a running floor, and of the marble when a post has thrown it back. */
export const BELT = 1.9;
const BUMP = 3.4;
/** Seconds for a balance to move. */
const PAN = { wait: 0.8, move: 3.2 };
/** Seconds that a cracked tile holds. */
export const CRUMBLE = 2.2;
/** Thickness of a loose stone. */
export const STONE = 0.24;
/** Sine of the largest error, as an angle, that held stones let through. */
const HOLD = 0.014;
const ZERO = new Vector3(), UP = new Vector3(0, 1, 0);
const tmp1 = new Vector3(), tmp2 = new Vector3(), tmp3 = new Vector3(), tmp4 = new Vector3(), tmp5 = new Vector3(), tmp6 = new Vector3(), tmp7 = new Vector3(), tmp8 = new Vector3(), tmp9 = new Vector3();
