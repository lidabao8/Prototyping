import { Vector3 } from 'three';
import type { BodyDef, LevelDef, Side } from './types';
import { DEG, View } from './view';

/** Largest apparent offset between two edges that still counts as one path, in world units. */
export const EPS = 0.5;
export const EPS_OFF = 0.62;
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
    if (d) this.offset.y += d.amp * Math.sin((time / d.period + (d.phase ?? 0)) * Math.PI * 2);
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
export interface Link { a: Port; b: Port; real: boolean; distance: number }
/** A solid box, perhaps tilted (axis i runs along the slope, j is up), in body space. */
interface Solid { body: Body; surface: Surface | null; c: Vector3; axes: [Vector3, Vector3, Vector3]; half: [number, number, number]; walk: boolean }
/** A solid, moved along the line of sight to where it seems to be. */
interface Near { solid: Solid; shift: Vector3 }
export interface Lip { surface: Surface; x0: number; x1: number; z0: number; z1: number; y: number }
interface Box { body: Body; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }

/** The marble. `p` is its centre, at its true place in the world. `on` is the stone that it rests on or last touched. */
export interface Ball { p: Vector3; v: Vector3; on: Surface; up: Vector3; air: number; high: number; lost: number; loose: number }

export interface PadState { id: string; body: Body; p: Vector3; down: boolean }
export interface Waypoint { surface: Surface; p: Vector3; through?: [Port, Port] }

export class World {
  readonly bodies: Body[];
  readonly surfaces: Surface[] = [];
  readonly ports: Port[] = [];
  readonly boxes: Box[] = [];
  readonly solids: Solid[] = [];
  readonly lips: Lip[] = [];
  readonly pads: PadState[];
  readonly goal: { body: Body; p: Vector3 };
  links: Link[] = [];
  /** Surfaces that the marble could touch in the last step, and those of them that it is still inside. */
  private readonly start = new Vector3();
  private met = new Set<string>(); private readonly ghosts = new Set<string>();
  readonly ball: Ball;
  /** Speed of the hardest knock in the last step, for sound. */
  knock = 0;
  falls = 0;
  readonly view = new View();
  time = 0;

  constructor(readonly def: LevelDef) {
    this.bodies = def.bodies.map((b, i) => new Body(b, i));
    for (const body of this.bodies) this.addBody(body);
    this.pads = (def.pads ?? []).map(p => ({ id: p.id, body: this.body(p.body), p: new Vector3(...p.at), down: false }));
    this.goal = { body: this.body(def.goal.body), p: new Vector3(...def.goal.at) };
    const sb = this.body(def.start.body), sp = new Vector3(...def.start.at);
    const s = this.surfaceAt(sb, sp);
    if (!s) throw new Error(`${def.name}: start is not on a surface`);
    if (!this.surfaceAt(this.goal.body, this.goal.p)) throw new Error(`${def.name}: goal is not on a surface`);
    this.view.set(def.view.yaw * DEG, def.view.pitch * DEG);
    this.ball = { p: new Vector3(), v: new Vector3(), on: s, up: new Vector3(0, 1, 0), air: 0, high: 0, lost: 0, loose: 0 };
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
      this.surfaces.push({ id: this.surfaces.length, body, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: b.y, sx: 0, sz: 0, by: 0 });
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
    for (const s of this.surfaces) if (s.body === body) this.addEdges(s);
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
        if (b - a > 0.05) this.addLip(s, ox, oz, at, a, b, y);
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

  /** The body that the marble rests on now. */
  carries(b: Body): boolean { return this.ball.on.body === b && !this.ball.lost && this.ball.air < 0.4; }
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
  /** Find what the edges near the marble connect to in this view. */
  refresh() {
    this.pose();
    const before = this.links, next: Link[] = [], c = this.ball.p;
    for (const a of this.ports) {
      if (!this.sameStone(a.surface, this.ball.on)) continue;
      const rx = c.x - a.worldMid.x, rz = c.z - a.worldMid.z, o = rx * a.worldOut.x + rz * a.worldOut.z, side = Math.abs(rx * a.worldOut.z - rz * a.worldOut.x);
      if (o < -1.8 || o > 1.2 || side > a.hw + 0.8 || Math.abs(c.y - a.worldMid.y) > 1.6) continue;
      for (const b of this.ports) {
        const was = before.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
        const link = this.linkBetween(a, b, was ? EPS_OFF : EPS);
        if (link) next.push(link);
      }
    }
    this.links = next;
  }
  /** Every link of the level in this view, wherever the marble is. */
  refreshAll() {
    this.pose(); this.links = [];
    for (let i = 0; i < this.ports.length; i++) for (let j = i + 1; j < this.ports.length; j++) { const l = this.linkBetween(this.ports[i], this.ports[j]); if (l) this.links.push(l); }
  }
  /** Surfaces that move as one: a whole building, or one loose stone. */
  sameStone(a: Surface, b: Surface): boolean { return a === b || (a.body === b.body && !a.by); }

  /**
   * Two edges connect when they look close together on the screen, face each other, are
   * both in sight, and are in an order of depth that the eye accepts. Edges that really
   * touch connect from every viewpoint.
   */
  linkBetween(a: Port, b: Port, eps = EPS): Link | null {
    if (a.surface === b.surface) return null;
    if (a.worldOut.dot(b.worldOut) > FACING) return null;
    const real = this.touching(a, b);
    if (!real) {
      // Stones that drift apart again meet nothing until they are at rest.
      if (drifting(a.body) || drifting(b.body)) return null;
      const near = a.worldMid.dot(this.view.c) > b.worldMid.dot(this.view.c) ? a : b;
      // The side of a building would show between the two edges. A loose stone is thin enough.
      if (!near.surface.by && near.worldOut.dot(this.view.ahead) < -0.1) return null;
    }
    // Lay b on the plane of a, along the line of sight. Now both edges are lines on one floor plan.
    const g = real ? tmp2.copy(b.worldMid) : this.view.ground(b.worldMid, a.worldMid.y, tmp2);
    const ox = a.worldOut.x, oz = a.worldOut.z, rx = g.x - a.worldMid.x, rz = g.z - a.worldMid.z;
    const gap = rx * ox + rz * oz, side = rx * -oz + rz * ox;
    const lo = Math.max(-a.hw, side - b.hw), hi = Math.min(a.hw, side + b.hw);
    if (hi - lo < MIN_SHARED) return null;
    const seen = Math.abs(gap) * Math.hypot(ox * this.view.right.x + oz * this.view.right.z, (ox * this.view.ahead.x + oz * this.view.ahead.z) * this.view.c.y);
    if (seen >= eps) return null;
    if (!real && ![0.5, 0.15, 0.85].some(k => { const s = lo + (hi - lo) * k; return this.inSight(a, s) && this.inSight(b, side - s); })) return null;
    return { a, b, real, distance: seen };
  }

  /** Do two edges truly meet, whatever the view? */
  touching(a: Port, b: Port): boolean {
    const loose = a.surface.by || b.surface.by;
    const dx = b.worldMid.x - a.worldMid.x, dz = b.worldMid.z - a.worldMid.z;
    return Math.abs(b.worldMid.y - a.worldMid.y) < (loose ? 0.1 : 0.3) && Math.abs(dx * a.worldOut.x + dz * a.worldOut.z) < (loose ? 0.12 : EPS)
      && a.hw + b.hw - Math.abs(dx * -a.worldOut.z + dz * a.worldOut.x) > MIN_SHARED;
  }

  /** Is the stone behind an edge visible, at a distance `along` from the middle of the edge? */
  inSight(p: Port, along = 0): boolean {
    const o = tmp2.copy(p.worldMid).addScaledVector(p.worldOut, -0.7);
    o.x -= p.worldOut.z * along; o.z += p.worldOut.x * along; o.y += 0.12;
    return !this.blocked(o);
  }

  /** Does stone stand between this point and the camera? */
  blocked(from: Vector3): boolean {
    for (const x of this.boxes) {
      if (x.body.shardDir) continue;
      const o = x.body.toLocal(from, tmp3), d = x.body.dirToLocal(this.view.c, tmp4);
      let t0 = 0.02, t1 = Infinity;
      for (const [p, v, lo, hi] of [[o.x, d.x, x.x0, x.x1], [o.y, d.y, x.y0, x.y1], [o.z, d.z, x.z0, x.z1]] as const) {
        if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) { t0 = 1; t1 = 0; break; } continue; }
        const a = (lo - p) / v, b = (hi - p) / v;
        t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
      }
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
  shift(p: Port, q: Port, out = new Vector3()): Vector3 {
    if (this.touching(p, q)) return out.set(0, 0, 0);
    const c = this.view.c, co = c.x * p.worldOut.x + c.z * p.worldOut.z;
    const d = (q.worldMid.x - p.worldMid.x) * p.worldOut.x + (q.worldMid.z - p.worldMid.z) * p.worldOut.z;
    return out.copy(c).multiplyScalar(-(d * co + (q.worldMid.y - p.worldMid.y) * c.y) / (co * co + c.y * c.y));
  }

  respawn(height = 1.1) {
    const b = this.ball, body = this.body(this.def.start.body), at = new Vector3(...this.def.start.at);
    b.on = this.surfaceAt(body, at)!; body.toWorld(at, b.p); b.p.y += RADIUS + height;
    b.v.set(0, 0, 0); b.air = b.lost = b.loose = 0; b.high = b.p.y - height - RADIUS; this.links = [];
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
    const seen = b.lost ? [] : this.links.filter(l => !l.real);
    // What is truly there. Stone that seems to be elsewhere counts there instead.
    const others = new Map<Surface, Solid[]>();
    for (const s of this.solids) {
      if (!s.surface || this.sameStone(s.surface, b.on)) offer(s, ZERO);
      else if (!seen.some(l => l.b.surface === s.surface)) { const o = others.get(s.surface); if (o) o.push(s); else others.set(s.surface, [s]); }
    }
    for (const [k, list] of others) { const first = near.length; for (const s of list) offer(s, ZERO); group(`${k.id}`, first); }
    for (const l of seen) {
      const shift = this.shift(l.a, l.b), first = near.length;
      for (const s of this.solids) if (s.surface === l.b.surface) offer(s, shift);
      group(`${l.a.id} ${l.b.id}`, first);
    }
    this.met = met;
    return near;
  }
  /** A world point in the axes of a solid, from its centre. */
  private inside(s: Solid, p: Vector3, out: Vector3): Vector3 {
    if (s.surface?.by) p.sub(this.stray(s.surface, tmp3));
    const l = s.body.toLocal(p, tmp3).sub(s.c);
    return out.set(l.dot(s.axes[0]), l.dot(s.axes[1]), l.dot(s.axes[2]));
  }
  /** Depth and direction in which the marble must leave a solid. */
  private press(n: Near, out: Vector3): number {
    const { solid: s, shift } = n, q = this.inside(s, tmp1.copy(this.ball.p).sub(shift), tmp2), h = s.half;
    const x = clamp(q.x, -h[0], h[0]), y = clamp(q.y, -h[1], h[1]), z = clamp(q.z, -h[2], h[2]);
    let dx = q.x - x, dy = q.y - y, dz = q.z - z, depth: number;
    const d = Math.hypot(dx, dy, dz);
    if (d >= RADIUS) return 0;
    if (d > 1e-6) { depth = RADIUS - d; dx /= d; dy /= d; dz /= d; }
    else {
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
      if (!down) want.y = 0;
      const most = (pushing ? (down ? PUSH : PUSH * 0.3) : down ? COAST : 0) * dt, l = want.length();
      if (l > 1e-9) b.v.addScaledVector(want, Math.min(1, most / l));
      // On a slope the push also carries the weight of the marble.
      if (down && climb > 0.05) b.v.addScaledVector(tmp6.set(0, 1, 0).addScaledVector(slope, -slope.y), GRAVITY * dt * Math.min(1, push.length()));
    }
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
        if (hit.solid.walk && !b.lost) {
          if (b.high - (b.p.y - RADIUS) > DROP) { b.lost = 1e-6; return; }
          b.high = b.p.y - RADIUS; b.loose = 0;
          if (hit.shift === ZERO && hit.solid.surface) b.on = hit.solid.surface;
        }
        // Only a flat face gives grip. An edge does not, so a kerb or a step takes speed to climb.
        const face = hit.solid.body.dirToWorld(hit.solid.axes[1], tmp5);
        if (face.dot(tmp7) > 0.995) { b.air = 0; up.copy(tmp7); }
      }
    }
    // Stone may only ease the marble out, never throw it.
    const eased = b.p.distanceTo(start);
    if (eased > most0) b.p.lerpVectors(start, b.p, most0 / eased);
    if (b.lost) return;
    for (const l of this.links) if (!l.real && this.sameStone(l.a.surface, b.on)) {
      // Past the edge, the marble goes to the true depth of the other stone. This moves it
      // only along the line of sight, so it cannot be seen, and its speed does not change.
      const s = this.shift(l.a, l.b, tmp5), side = Math.abs((b.p.x - s.x - l.b.worldMid.x) * l.b.worldOut.z - (b.p.z - s.z - l.b.worldMid.z) * l.b.worldOut.x);
      const past = (b.p.x - l.a.worldMid.x) * l.a.worldOut.x + (b.p.z - l.a.worldMid.z) * l.a.worldOut.z;
      const over = (b.p.x - s.x - l.b.worldMid.x) * l.b.worldOut.x + (b.p.z - s.z - l.b.worldMid.z) * l.b.worldOut.z;
      if (past <= 0 || over >= 0 || over < -1 || side > l.b.hw + RADIUS || b.p.y - s.y < l.b.worldMid.y + RADIUS - 0.05) continue;
      b.p.sub(s); b.high -= s.y; b.on = l.b.surface;
      this.met.clear(); this.refresh(); near.length = 0; near.push(...this.around());
      return;
    }
  }

  linksOf(p: Port): Port[] {
    const r: { port: Port; d: number }[] = [];
    for (const l of this.links) {
      if (l.a === p) r.push({ port: l.b, d: (l.real ? 0 : 1) + l.distance });
      else if (l.b === p) r.push({ port: l.a, d: (l.real ? 0 : 1) + l.distance });
    }
    return r.sort((a, b) => a.d - b.d).map(x => x.port);
  }

  /** The point of `to` that a point on the edge of `from` seems to meet (body space). Beyond the visible end of the edge there is nothing. */
  landing(from: Port, to: Port, at: Vector3): Vector3 | null {
    const g = from.body.toWorld(at, new Vector3()).add(this.stray(from.surface, tmp1)).sub(this.shift(from, to, tmp2));
    if (Math.abs((g.x - to.worldMid.x) * -to.worldOut.z + (g.z - to.worldMid.z) * to.worldOut.x) > to.hw + 1e-3) return null;
    return to.body.toLocal(g.sub(this.stray(to.surface, tmp1)), g);
  }

  // ---------------------------------------------------------------- routes

  /** The foot of the marble in the space of the body that carries it. */
  local(): Vector3 { const b = this.ball; return b.on.body.toLocal(tmp1.copy(b.p).sub(this.stray(b.on, tmp2)), new Vector3()).setY(this.ball.p.y - RADIUS - b.on.body.offset.y); }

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
        if (o.body !== s.body || o === s || s.by) continue;
        const m = sharedEdge(s, o, n.at);
        if (m) offer(o, n.cost + n.at.distanceTo(m.a), m.b, [{ surface: s, p: m.a }, { surface: o, p: m.b }]);
      }
      for (const p of this.ports) {
        if (p.surface !== s) continue;
        for (const q of this.linksOf(p)) {
          const c = this.crossing(p, q, n.at);
          if (c) offer(q.surface, n.cost + n.at.distanceTo(c.a) + 0.3 + 20 * this.links.find(l => (l.a === p && l.b === q) || (l.a === q && l.b === p))!.distance, c.b, [{ surface: s, p: c.a }, { surface: q.surface, p: c.b, through: [p, q] }]);
        }
      }
    }
  }

  /** A point on the shared part of two connected edges, and one just inside the other side. */
  crossing(p: Port, q: Port, toward: Vector3): { a: Vector3; b: Vector3 } | null {
    const tx = -p.out.z, tz = p.out.x;
    const want = clamp((toward.x - p.mid.x) * tx + (toward.z - p.mid.z) * tz, -p.hw, p.hw);
    let best: { a: Vector3; b: Vector3 } | null = null, bd = Infinity;
    const n = Math.ceil(p.hw * 6);
    for (let i = -n; i <= n; i++) {
      const s = (i / n) * (p.hw - RADIUS - 0.08);
      const at = new Vector3(p.mid.x + tx * s, p.mid.y, p.mid.z + tz * s);
      const land = this.landing(p, q, at);
      if (!land) continue;
      const ok = [-1, 1].every(e => this.landing(p, q, tmp7.copy(at).add(tmp5.set(tx * e * (RADIUS + 0.04), 0, tz * e * (RADIUS + 0.04)))));
      if (!ok || Math.abs(s - want) >= bd) continue;
      bd = Math.abs(s - want);
      const b = land.clone().addScaledVector(q.out, -0.35);
      b.y = heightAt(q.surface, b.x, b.z);
      best = { a: at.addScaledVector(p.out, -0.3), b };
    }
    return best;
  }

  // ---------------------------------------------------------------- time

  /** Advance everything. Nothing here ever jumps: every value follows a continuous curve. */
  advance(dt: number, push: Vector3 = ZERO) {
    this.time += dt;
    const ball = this.ball, held = ball.air < 0.1 && !ball.lost, home = ball.on;
    const foot = home.body.toLocal(tmp1.copy(ball.p).sub(this.stray(home, tmp2)), new Vector3()), way = home.body.dirToLocal(ball.v, new Vector3());
    for (const b of this.bodies) {
      if (b.def.rotor) {
        if (b.def.rotor.heavy && this.carries(b)) b.spin *= Math.exp(-dt * 12);
        b.angle += b.spin * dt;
        b.spin *= Math.exp(-dt * 5);
      }
      if (b.def.lift && this.pads.some(p => p.id === b.def.lift!.pad && p.down)) b.lift = Math.min(1, b.lift + dt / 4.5);
      if (b.shardDir) {
        // Loose stones are loose until the marble is on one of them and the view is right. Then
        // they draw together just enough for the error to stay out of sight.
        const a = this.shardAngle(b), on = this.carries(b);
        if (on && a < SHARD_CONE) b.whole = true; else if (!on) b.whole = false;
        if (b.whole) b.scatter = Math.max(Math.min(b.scatter, (HOLD / Math.max(HOLD, Math.sin(Math.min(Math.PI / 2, a)))) ** 2), b.scatter - dt * 1.4);
        else if (!on) b.scatter = Math.min(1, b.scatter + dt * 0.6);
      }
    }
    this.pose();
    // Whatever moves under the marble takes it along.
    if (held) { home.body.toWorld(foot, ball.p).add(this.stray(home, tmp2)); home.body.dirToWorld(way, ball.v); }
    this.refresh();
    this.knock = 0;
    const n = Math.max(1, Math.ceil(dt * 240)), near = this.around();
    for (let i = 0; i < n; i++) this.roll(push, dt / n, near);
    if (!ball.lost && (ball.p.y - RADIUS < ball.high - 4 || ball.loose > 1.6)) ball.lost = 1e-6;
    if (ball.lost) { ball.lost += dt; if (ball.lost > 1.1) { this.falls++; this.respawn(); } return; }
    if (ball.air < 0.1) for (const p of this.pads)
      if (!p.down && p.body === ball.on.body && p.p.distanceTo(this.local()) < 0.75) p.down = true;
  }

  atGoal(): boolean {
    const b = this.ball;
    return !b.lost && b.air < 0.2 && b.on.body === this.goal.body && this.goal.p.distanceTo(this.local()) < 0.95;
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

const drifting = (b: Body) => b.scatter > 0 && b.scatter < 1 && !b.whole;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Thickness of a loose stone. */
export const STONE = 0.24;
/** Sine of the largest error, as an angle, that held stones let through. */
const HOLD = 0.014;
const ZERO = new Vector3(), UP = new Vector3(0, 1, 0);
const tmp1 = new Vector3(), tmp2 = new Vector3(), tmp3 = new Vector3(), tmp4 = new Vector3(), tmp5 = new Vector3(), tmp6 = new Vector3(), tmp7 = new Vector3();
