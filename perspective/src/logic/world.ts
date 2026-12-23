import { Vector3 } from 'three';
import type { BodyDef, LevelDef, Side } from './types';
import { DEG, View } from './view';

/** Largest apparent offset between two edges that still lets the walker cross, in world units. */
export const EPS = 0.5;
export const EPS_OFF = 0.62;
/** Edges must face each other to within this (dot product of outward directions). */
const FACING = -0.95;
export const RADIUS = 0.24;
/** Two edges must share at least this width, as seen, for the walker to fit through. */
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
interface Box { body: Body; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }

export interface OnSurface { kind: 'surface'; surface: Surface; p: Vector3 }
/** Part way over the visible offset between two edges. Both ends are kept in body space. */
export interface OnGap { kind: 'gap'; from: Port; to: Port; p: Vector3; q: Vector3; t: number }
export type Place = OnSurface | OnGap;

export interface PadState { id: string; body: Body; p: Vector3; down: boolean }
export interface Waypoint { surface: Surface; p: Vector3; through?: [Port, Port] }

export class World {
  readonly bodies: Body[];
  readonly surfaces: Surface[] = [];
  readonly ports: Port[] = [];
  readonly boxes: Box[] = [];
  readonly pads: PadState[];
  readonly goal: { body: Body; p: Vector3 };
  links: Link[] = [];
  place: Place;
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
    this.place = { kind: 'surface', surface: s, p: sp };
    this.view.set(def.view.yaw * DEG, def.view.pitch * DEG);
    this.refresh();
  }

  body(id: string): Body {
    const b = this.bodies.find(b => b.def.id === id);
    if (!b) throw new Error(`${this.def.name}: no body ${id}`);
    return b;
  }

  private addBody(body: Body) {
    const d = body.def;
    for (const b of d.blocks ?? []) {
      this.surfaces.push({ id: this.surfaces.length, body, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: b.y, sx: 0, sz: 0 });
      const depth = b.style === 'tower' ? 30 : b.style === 'arcade' ? b.depth ?? 4 : b.style === 'float' ? 1.4 : 0.6;
      this.boxes.push({ body, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: b.y - depth, y1: b.y });
    }
    for (const s of d.stairs ?? []) {
      const [dx, dz] = dirOf[s.dir], hw = (s.w ?? 2) / 2, k = (s.y1 - s.y0) / s.len;
      const ex = s.x + dx * s.len, ez = s.z + dz * s.len;
      const x0 = dx ? Math.min(s.x, ex) : s.x - hw, x1 = dx ? Math.max(s.x, ex) : s.x + hw;
      const z0 = dz ? Math.min(s.z, ez) : s.z - hw, z1 = dz ? Math.max(s.z, ez) : s.z + hw;
      const sx = dx * k, sz = dz * k;
      this.surfaces.push({ id: this.surfaces.length, body, x0, x1, z0, z1, y0: dx + dz > 0 ? s.y0 : s.y1, sx, sz });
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
    }
    for (const s of this.surfaces) if (s.body === body) this.addEdges(s);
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
      for (const [a, b] of free) if (b - a > MIN_SHARED) this.ports.push({
        id: this.ports.length, body: s.body, surface: s, out: new Vector3(ox, 0, oz), hw: (b - a) / 2,
        mid: ox ? new Vector3(at, y, (a + b) / 2) : new Vector3((a + b) / 2, y, at),
        worldMid: new Vector3(), worldOut: new Vector3(),
      });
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

  /** Bodies that the walker stands on now. */
  carries(b: Body): boolean {
    const w = this.place;
    return w.kind === 'surface' ? w.surface.body === b : w.from.body === b || w.to.body === b;
  }
  /** Angle between the present view and the direction in which a broken body looks whole. */
  shardAngle(b: Body): number {
    if (!b.shardDir) return 0;
    return b.dirToWorld(b.shardDir, tmp1).angleTo(this.view.c);
  }
  solid(b: Body): boolean { return !b.shardDir || this.carries(b) || this.shardAngle(b) < SHARD_CONE; }

  // ---------------------------------------------------------------- links

  refresh() {
    for (const b of this.bodies) b.update(this.time);
    for (const p of this.ports) { p.body.toWorld(p.mid, p.worldMid); p.body.dirToWorld(p.out, p.worldOut); }
    const before = this.links, next: Link[] = [];
    for (let i = 0; i < this.ports.length; i++) for (let j = i + 1; j < this.ports.length; j++) {
      const a = this.ports[i], b = this.ports[j];
      const was = before.some(l => l.a === a && l.b === b);
      const link = this.linkBetween(a, b, was ? EPS_OFF : EPS);
      if (link) next.push(link);
    }
    this.links = next;
  }

  /**
   * Two edges connect when they look close together on the screen, face each other, are
   * both in sight, and are in an order of depth that the eye accepts. Edges that really
   * touch connect from every viewpoint.
   */
  linkBetween(a: Port, b: Port, eps = EPS): Link | null {
    if (a.surface === b.surface) return null;
    if (a.worldOut.dot(b.worldOut) > FACING) return null;
    if (!this.solid(a.body) || !this.solid(b.body)) return null;
    const real = this.touching(a, b);
    if (!real) {
      const near = a.worldMid.dot(this.view.c) > b.worldMid.dot(this.view.c) ? a : b;
      if (near.worldOut.dot(this.view.ahead) < -0.1) return null;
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
    const dx = b.worldMid.x - a.worldMid.x, dz = b.worldMid.z - a.worldMid.z;
    return Math.abs(b.worldMid.y - a.worldMid.y) < 0.3 && Math.abs(dx * a.worldOut.x + dz * a.worldOut.z) < EPS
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

  // ---------------------------------------------------------------- walking

  worldPosition(out = new Vector3()): Vector3 {
    const w = this.place;
    if (w.kind === 'surface') return w.surface.body.toWorld(w.p, out);
    w.from.body.toWorld(w.p, out);
    return out.lerp(w.to.body.toWorld(w.q, tmp5), w.t);
  }

  linksOf(p: Port): Port[] {
    const r: { port: Port; d: number }[] = [];
    for (const l of this.links) {
      if (l.a === p) r.push({ port: l.b, d: (l.real ? 0 : 1) + l.distance });
      else if (l.b === p) r.push({ port: l.a, d: (l.real ? 0 : 1) + l.distance });
    }
    return r.sort((a, b) => a.d - b.d).map(x => x.port);
  }

  /**
   * Where a walker who leaves `from` at a point (body space) comes down beyond the edge
   * of `to`. The apparent offset is kept: stepping off 0.3 to the left of centre lands 0.3
   * to the left as seen on the screen, and beyond the visible end of the edge there is nothing.
   */
  landing(from: Port, to: Port, at: Vector3): { q: Vector3; gap: number } | null {
    const w = from.body.toWorld(at, tmp1);
    // Bodies that truly touch meet in plan. Otherwise they meet along the line of sight.
    const real = this.touching(from, to);
    const g = real ? tmp2.set(w.x, to.worldMid.y, w.z) : this.view.ground(w, to.worldMid.y, tmp2);
    // Travel along `from.out` until the edge line of `to`.
    const rx = to.worldMid.x - g.x, rz = to.worldMid.z - g.z;
    const facing = from.worldOut.x * to.worldOut.x + from.worldOut.z * to.worldOut.z;
    const gap = (rx * to.worldOut.x + rz * to.worldOut.z) / facing;
    const reach = real ? EPS_OFF * 1.2 : EPS_OFF / Math.max(0.17, this.view.c.y) + 0.1;
    if (Math.abs(gap) > reach) return null;
    const run = Math.max(gap, 0) + 0.002;
    g.x += from.worldOut.x * run; g.z += from.worldOut.z * run;
    const side = (g.x - to.worldMid.x) * -to.worldOut.z + (g.z - to.worldMid.z) * to.worldOut.x;
    if (Math.abs(side) > to.hw + 1e-3) return null;
    const q = to.body.toLocal(g, new Vector3());
    q.y = heightAt(to.surface, q.x, q.z);
    return { q, gap };
  }

  /** A port of this surface that a body-space point has just crossed. */
  private portBeyond(s: Surface, x: number, z: number, margin = 0): Port[] {
    return this.ports.filter(p => {
      if (p.body !== s.body || Math.abs(heightAt(s, clamp(x, s.x0, s.x1), clamp(z, s.z0, s.z1)) - p.mid.y) > STEP_UP) return false;
      const rx = x - p.mid.x, rz = z - p.mid.z;
      const o = rx * p.out.x + rz * p.out.z, side = rx * -p.out.z + rz * p.out.x;
      return o >= -1e-6 && o < 0.6 && Math.abs(side) <= p.hw - margin;
    });
  }

  /** Can the walker's foot rest here: on stone, or over an open connection? */
  private footing(s: Surface, x: number, z: number, y: number): boolean {
    if (within(s, x, z)) return true;
    if (this.surfaceAt(s.body, tmp6.set(x, y, z))) return true;
    for (const p of this.portBeyond(s, x, z)) for (const q of this.linksOf(p)) {
      const land = this.landing(p, q, tmp6.set(x, y, z));
      if (land) return true;
    }
    return false;
  }

  private stands(s: Surface, x: number, z: number, y: number): boolean {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      if (!this.footing(s, x + Math.cos(a) * RADIUS, z + Math.sin(a) * RADIUS, y)) return false;
    }
    return true;
  }

  /** Move the walker by a horizontal world displacement. Returns the distance walked. */
  walk(d: Vector3): number {
    const w = this.place;
    const len = Math.hypot(d.x, d.z);
    if (len < 1e-7) return 0;
    if (w.kind === 'gap') {
      const along = d.x * w.from.worldOut.x + d.z * w.from.worldOut.z;
      this.moveGap(w, along);
      return Math.abs(along);
    }
    const s = w.surface, l = s.body.dirToLocal(tmp4.set(d.x, 0, d.z), new Vector3());
    // Climbing is slower over the ground, so that the pace along the slope is even.
    const rise = (s.sx * l.x + s.sz * l.z) / len, k = 1 / Math.hypot(1, rise);
    const x = w.p.x, z = w.p.z;
    for (const [mx, mz] of [[l.x * k, l.z * k], [l.x * k, 0], [0, l.z * k]]) {
      if (Math.hypot(mx, mz) < len * 0.08) continue;
      if (this.tryMove(w, x + mx, z + mz)) return Math.hypot(mx, mz);
    }
    return 0;
  }

  private tryMove(w: OnSurface, x: number, z: number): boolean {
    const s = w.surface;
    const y = heightAt(s, x, z);
    // A walker who is already too near an edge (it moved away) may always walk back from it.
    if (!this.stands(s, x, z, y)) {
      const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
      const inward = Math.hypot(x - cx, z - cz) < Math.hypot(w.p.x - cx, w.p.z - cz);
      if (!(inward && within(s, x, z) && !this.stands(s, w.p.x, w.p.z, w.p.y))) return false;
    }
    if (within(s, x, z)) { w.p.set(x, y, z); return true; }
    const n = this.surfaceAt(s.body, tmp6.set(x, y, z), STEP_UP, s);
    if (n) { w.surface = n; w.p.set(x, heightAt(n, x, z), z); return true; }
    for (const p of this.portBeyond(s, x, z)) for (const to of this.linksOf(p)) {
      const land = this.landing(p, to, tmp6.set(x, p.mid.y, z));
      if (!land) continue;
      if (land.gap > 0.02) this.place = { kind: 'gap', from: p, to, p: new Vector3(x, p.mid.y, z), q: land.q, t: 0 };
      else this.place = { kind: 'surface', surface: to.surface, p: land.q };
      return true;
    }
    return false;
  }

  private gapLength(w: OnGap): number {
    const a = w.from.body.toWorld(w.p, tmp1), b = w.to.body.toWorld(w.q, tmp2);
    return Math.max(0.02, Math.min(a.distanceTo(b), this.view.ground(a, b.y, tmp3).distanceTo(b)));
  }
  private moveGap(w: OnGap, along: number) {
    w.t += along / this.gapLength(w);
    if (w.t >= 1) this.place = { kind: 'surface', surface: w.to.surface, p: w.q };
    else if (w.t <= 0) {
      const p = w.p.clone().addScaledVector(w.from.out, -0.01);
      this.place = { kind: 'surface', surface: w.from.surface, p };
    }
  }

  /** If the view moves away while the walker is between two edges, it steps on to the nearer one. */
  settle(dt: number, idle: boolean) {
    const w = this.place;
    if (w.kind !== 'gap') return;
    const open = this.links.some(l => (l.a === w.from && l.b === w.to) || (l.b === w.from && l.a === w.to));
    if (!open || idle) this.moveGap(w, (w.t >= 0.5 ? 1 : -1) * dt * Math.max(2.2, open ? 0 : this.gapLength(w) * 5));
  }

  // ---------------------------------------------------------------- routes

  /** Shortest route over what is connected now. Null if the target cannot be reached. */
  route(target: Surface, point: Vector3): Waypoint[] | null {
    const w = this.place;
    const start = w.kind === 'surface' ? w.surface : w.t > 0.5 ? w.to.surface : w.from.surface;
    interface Node { cost: number; at: Vector3; prev: number; via: Waypoint[]; done: boolean }
    const nodes = new Map<number, Node>();
    nodes.set(start.id, { cost: 0, at: w.kind === 'surface' ? w.p.clone() : (w.t > 0.5 ? w.q : w.p).clone(), prev: -1, via: [], done: false });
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
        if (o.body !== s.body || o === s) continue;
        const m = sharedEdge(s, o, n.at);
        if (m) offer(o, n.cost + n.at.distanceTo(m.a), m.b, [{ surface: s, p: m.a }, { surface: o, p: m.b }]);
      }
      for (const p of this.ports) {
        if (p.surface !== s) continue;
        for (const q of this.linksOf(p)) {
          const c = this.crossing(p, q, n.at);
          if (c) offer(q.surface, n.cost + n.at.distanceTo(c.a) + 0.3, c.b, [{ surface: s, p: c.a }, { surface: q.surface, p: c.b, through: [p, q] }]);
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
      const b = land.q.clone().addScaledVector(q.out, -0.35);
      b.y = heightAt(q.surface, b.x, b.z);
      best = { a: at.addScaledVector(p.out, -0.3), b };
    }
    return best;
  }

  // ---------------------------------------------------------------- time

  /** Advance moving parts. Nothing here ever jumps: every value follows a continuous curve. */
  advance(dt: number) {
    this.time += dt;
    for (const b of this.bodies) {
      if (b.def.rotor) {
        if (b.def.rotor.heavy && this.carries(b)) b.spin *= Math.exp(-dt * 12);
        b.angle += b.spin * dt;
        b.spin *= Math.exp(-dt * 5);
      }
      if (b.def.lift && this.pads.some(p => p.id === b.def.lift!.pad && p.down)) b.lift = Math.min(1, b.lift + dt / 4.5);
      if (b.shardDir) {
        // Underfoot, shards draw together just enough for the error to stay out of sight.
        const a = Math.sin(Math.min(Math.PI / 2, this.shardAngle(b)));
        const held = Math.min(1, 0.07 / Math.max(a, 1e-4));
        if (this.carries(b)) b.scatter = Math.min(b.scatter, Math.max(held, b.scatter - dt * 1.2));
        else b.scatter = Math.min(1, b.scatter + dt * 0.6);
      }
    }
    this.refresh();
    const w = this.place;
    if (w.kind === 'surface') for (const p of this.pads)
      if (!p.down && p.body === w.surface.body && p.p.distanceTo(w.p) < 0.75) p.down = true;
  }

  atGoal(): boolean {
    const w = this.place;
    return w.kind === 'surface' && w.surface.body === this.goal.body && this.goal.p.distanceTo(w.p) < 1;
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

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const tmp1 = new Vector3(), tmp2 = new Vector3(), tmp3 = new Vector3(), tmp4 = new Vector3(), tmp5 = new Vector3(), tmp6 = new Vector3(), tmp7 = new Vector3();
