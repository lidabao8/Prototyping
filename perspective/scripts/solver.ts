/**
 * Finds the shortest way through a level, and with that every shortcut. Any edge can meet any
 * floor at any angle, so this looks from every side (a grid of views), with every angle of the
 * rotors and at many moments of the moving parts, from every place that the marble can reach.
 */
import { Vector3 } from 'three';
import type { LevelDef } from '../src/logic/types';
import { World, type Body, type Surface } from '../src/logic/world';
import { DEG, PITCH_MAX, PITCH_MIN } from '../src/logic/view';

/** One crossing or one jump, in a form that the bot can carry out. */
export interface Step { from: number; to: number; at: [number, number, number]; yaw: number; pitch: number; turn: [number, number][]; spring?: number; tunnel?: number }
/** Things to do between crossings: press a disc or fetch a light, by index. */
export interface Task { pad?: number; light?: number; flip?: number }
export type Move = Step | Task;
export interface Solution { moves: Move[]; path: string[]; crossings: number; reached: string[]; edges: string[] }
interface State { surface: number; pads: string; lights: number; heavy: number | null; tone: 0 | 1; gone: number; crossings: number; moves: Move[]; path: string[] }
interface Hop { to: number; heavy: number | null; score: number; step: Step; text: string }

/** Parts of the level that can be switched off, to prove that each of them is needed. */
export interface Without { pads?: boolean; springs?: boolean; bodies?: string[]; views?: 'fixed'; switches?: boolean; tunnels?: boolean;
  /** A quick player: whatever a weight moves may be at either end, wherever the marble is. */
  hasty?: boolean }

/** What was already found out about a level. Leaving a part out only removes ways, so all searches share this. */
const known = new WeakMap<LevelDef, Record<string, { w: World; shut: Map<string, number[]>; hops: Map<string, Hop[]> }>>();

export function solve(def: LevelDef, without: Without = {}, coarse: boolean | 'fine' = false): Solution | null {
  const all0 = known.get(def) ?? {}; known.set(def, all0);
  // Its own copy of the level: the search changes the clocks of parts that come and go.
  const { w, shut, hops } = all0[`${coarse}${without.hasty ? ' hasty' : ''}`] ??= { w: new World(def.bodies.some(b => b.blink) ? structuredClone(def) : def), shut: new Map(), hops: new Map() };
  const rotors = w.bodies.filter(b => b.def.rotor);
  const turn = coarse === 'fine' ? 10 : coarse ? 30 : 15, dy = coarse === 'fine' ? 2 : coarse ? 10 : 5, dp = coarse === 'fine' ? 2 : coarse ? 6 : 4;
  const gone = (b: Body) => !!without.bodies?.includes(b.def.id);
  /** Which surfaces belong together, with these discs down. */
  const islands = (pads: string): number[] => {
    let id = shut.get(pads);
    if (id) return id;
    for (const d of w.doors) d.open = pads.includes(d.pad) ? 1 : 0;
    id = w.surfaces.map(() => -1); let n = 0;
    for (const s of w.surfaces) {
      if (id[s.id] >= 0) continue;
      const list = [s]; id[s.id] = n;
      for (let k = 0; k < list.length; k++) for (const t of w.surfaces) if (id[t.id] < 0 && t.body === s.body) {
        const c = new Vector3((list[k].x0 + list[k].x1) / 2, 0, (list[k].z0 + list[k].z1) / 2);
        // Whoever is on a loose stone can turn the view until all of them are whole.
        if (list[k].by || w.seam(list[k], t, c)) { id[t.id] = n; list.push(t); }
      }
      n++;
    }
    shut.set(pads, id); return id;
  };
  /** All ways out of one island. */
  const from = (home: number, pads: string, heavy: number | null, tone: 0 | 1, gone = 0): Hop[] => {
    const id = islands(pads), key = `${home}|${pads}|${heavy}|${tone}|${gone}`, old = hops.get(key);
    if (old) return old;
    const mine = w.surfaces.filter(s => id[s.id] === home), body = mine[0].body, best = new Map<string, Hop>();
    for (const b of w.bodies) { b.lift = b.def.lift && pads.includes(b.def.lift.pad) ? 1 : 0; if (b.shardDir) b.scatter = b === body ? 0 : 1; }
    for (const s of w.surfaces) if (s.crumble !== undefined) s.crumble = 0;
    w.ball.on = mine[0]; w.ball.air = 0; w.tone = tone;
    for (const b of w.bodies) b.used = gone & (1 << b.index) ? 2 : 0;
    const scales = w.bodies.filter(b => b.def.pan);
    for (const other of w.bodies) {
      const rest = w.surfaces.filter(s => s.body === other && id[s.id] !== home);
      if (!rest.length) continue;
      const spin = rotors.filter(r => r === body || r === other), moving = [body, other].filter(b => b.def.drift), clock = moving.length ? Math.max(...moving.map(b => b.def.drift!.period)) * (moving.length > 1 ? 2 : 1) : 0;
      const mp = w.ports.filter(p => mine.includes(p.surface)), rp = w.ports.filter(p => rest.includes(p.surface));
      for (const pans of without.hasty ? product(scales.filter(b => b === body || b === other).length, 2) : [[]]) for (let c = 0; c < (clock ? (moving.length > 1 ? 16 : 8) : 1); c++) for (const angles of product(spin.length, Math.round(360 / turn))) {
        w.time = clock * c / (moving.length > 1 ? 16 : 8);
        // Whatever comes and goes is there, if one waits for it.
        for (const b of w.bodies) if (b.def.blink) b.def.blink.phase = (((0.1 - w.time / b.def.blink.period) % 1) + 1) % 1;
        for (const b of scales) b.pan = b.def.pan!.on === body.def.id ? 1 : 0;
        if (without.hasty) scales.filter(b => b === body || b === other).forEach((b, i) => { b.pan = pans[i]; });
        let ok = true;
        for (const r of rotors) r.angle = r.def.rotor!.angle * DEG;
        spin.forEach((r, i) => { const a = angles[i] * turn; if (r === body && r.def.rotor!.heavy && a !== heavy) ok = false; r.angle = a * DEG; });
        // Two bridges on one gear: the angle of the second follows from the first.
        if (spin.length === 2 && spin[0].def.rotor!.gear === spin[1].def.id) { if (angles[1]) continue; spin[1].angle = (spin[0].def.rotor!.angle + spin[1].def.rotor!.angle) * DEG - spin[0].angle; }
        if (!ok) continue;
        w.pose();
        const weight = other.def.rotor?.heavy ? Math.round(other.angle / DEG) : null;
        const put = (a: Surface, b: Surface, at: Vector3, score: number, touch: boolean, y: number, q: number) => {
          const k = `${id[b.id]}:${weight}`, was = best.get(k);
          if (was && was.score <= score) return;
          const l = b.body.toLocal(at.clone().sub(w.stray(b, new Vector3())), new Vector3());
          best.set(k, { to: b.id, heavy: weight, score,
            step: { from: a.id, to: b.id, at: [l.x, l.y, l.z], yaw: y * DEG, pitch: q * DEG, turn: spin.map(r => [r.index, r.angle]) },
            text: `${name(a)}->${name(b)}${spin.length ? '@' + spin.map(r => Math.round(r.angle / DEG)).join('/') : ''} ${Math.round(y)},${Math.round(q)}${touch ? ' touch' : ''}` });
        };
        const views: [number, number][] = [];
        for (const b of [body, other]) if (b.shardDir) { const d = b.dirToWorld(b.shardDir, new Vector3()); views.push([Math.atan2(d.x, d.z) / DEG, Math.asin(d.y) / DEG]); }
        for (let y = -180; y < 180; y += dy) for (let q = 14; q <= 68; q += dp) views.push([y, q]);
        // A quick look, so that most pairs need no exact work: does the line of sight take the edge anywhere near the floor?
        const mids = new Map<Surface, { x: number; y: number; z: number; r: number }>();
        for (const f of [...mine, ...rest]) {
          const rise = Math.abs(f.sx) * (f.x1 - f.x0) + Math.abs(f.sz) * (f.z1 - f.z0), m = f.body.toWorld(new Vector3((f.x0 + f.x1) / 2, f.y0 + (f.sx * (f.x1 - f.x0) + f.sz * (f.z1 - f.z0)) / 2, (f.z0 + f.z1) / 2)).add(w.stray(f, new Vector3()));
          mids.set(f, { x: m.x, y: m.y, z: m.z, r: Math.hypot(f.x1 - f.x0, f.z1 - f.z0) / 2 + 1.3 + rise * 3 });
        }
        const near = (p: { worldMid: Vector3; hw: number }, f: Surface, sx: number, sz: number) => {
          const m = mids.get(f)!, h = p.worldMid.y - m.y, x = p.worldMid.x - sx * h - m.x, z = p.worldMid.z - sz * h - m.z, r = m.r + p.hw;
          return h > -m.r && x * x + z * z < r * r;
        };
        // Edges that truly meet do so from every view, as long as both are there.
        for (const p of mp) for (const q of rp) if (w.touching(p, q) && w.meet(p, q, true)) {
          const v = views.find(([y, k]) => { w.view.set(y * DEG, k * DEG); return Math.abs(k - 34) < 3 && w.present(p.surface) && w.present(q.surface); });
          if (v) put(p.surface, q.surface, q.worldMid.clone().addScaledVector(q.worldOut, -0.4), 2 * (1 + p.worldOut.dot(q.worldOut)), true, ...v);
        }
        for (const [y, q] of views) {
          w.view.set(y * DEG, Math.min(PITCH_MAX, Math.max(PITCH_MIN, q * DEG)));
          const tilt = Math.abs(q - 35) / 80;
          const loose = other.shardDir ? w.shardAngle(other) : 0;
          const sx = w.view.c.x / w.view.c.y, sz = w.view.c.z / w.view.c.y;
          for (const p of mp) for (const f of rest) { const g = near(p, f, sx, sz) && w.way(p, f); if (g) put(p.surface, f, w.seen(f, g.e.clone().addScaledVector(p.worldOut, 0.4)), 0.8 - g.margin + tilt + loose * 8 + 0.1, false, y, q); }
          for (const p of rp) for (const f of mine) { const g = near(p, f, sx, sz) && w.way(p, f); if (g) put(f, p.surface, g.e.clone().addScaledVector(p.worldOut, -0.4), 0.8 - g.margin + tilt + loose * 8 + 0.1, false, y, q); }
        }
      }
    }
    for (const [i, s] of w.springs.entries()) if (s.body === body && id[w.surfaceAt(s.body, s.p)!.id] === home) {
      const land = w.surfaces.find(f => { const l = f.body.toLocal(s.to, new Vector3()); return !f.by && l.x > f.x0 && l.x < f.x1 && l.z > f.z0 && l.z < f.z1 && Math.abs(l.y - f.y0) < 0.1; });
      if (land) best.set(`s${i}`, { to: land.id, heavy: null, score: 0, step: { from: w.surfaceAt(s.body, s.p)!.id, to: land.id, at: [s.p.x, s.p.y, s.p.z], yaw: 0, pitch: 0, turn: [], spring: i }, text: `${name(w.surfaceAt(s.body, s.p)!)}=>${name(land)} spring` });
    }
    for (const [i, t] of w.tunnels.entries()) for (const k of [0, 1]) if (t.ends[k].body === body && id[t.ends[k].s.id] === home) {
      const { s, p } = t.ends[k], o = t.ends[1 - k].s;
      best.set(`t${i}${k}`, { to: o.id, heavy: null, score: 0, step: { from: s.id, to: o.id, at: [p.x, p.y, p.z], yaw: 0, pitch: 0, turn: [], tunnel: i }, text: `${name(s)}=>${name(o)} tunnel` });
    }
    const r = [...best.values()]; hops.set(key, r); return r;
  };
  const name = (s: Surface) => { const same = w.surfaces.filter(o => o.body === s.body); return s.body.def.id + (same.length > 1 && !s.by && s.crumble === undefined ? same.indexOf(s) : ''); };
  const start = w.surfaceAt(w.bodies.find(b => b.def.id === def.start.body)!, new Vector3(...def.start.at))!.id, end = w.surfaceAt(w.goal.body, w.goal.p)!.id, all = (1 << w.lights.length) - 1;
  const queue: State[] = [{ surface: start, pads: '', lights: 0, heavy: null, tone: 0, gone: 0, crossings: 0, moves: [], path: [] }], seen = new Set<string>(), reached = new Set<string>(), edges = new Set<string>();
  while (queue.length) {
    let s = queue.shift()!;
    // Whatever can be picked up on this island is picked up.
    for (let again = true; again;) {
      again = false;
      const id = islands(s.pads), here = id[s.surface];
      w.pads.forEach((p, i) => { if (!without.pads && !s.pads.includes(p.id) && id[w.surfaceAt(p.body, p.p)!.id] === here) { s = { ...s, pads: [...s.pads, p.id].sort().join(''), moves: [...s.moves, { pad: i }], path: [...s.path, `[disc ${p.id}]`] }; again = true; } });
      if (again) continue;
      w.lights.forEach((l, i) => { if (!(s.lights & (1 << i)) && (!def.ordered || (s.lights & ((1 << i) - 1)) === (1 << i) - 1) && id[w.surfaceAt(l.body, l.p)!.id] === here) { s = { ...s, lights: s.lights | (1 << i), moves: [...s.moves, { light: i }], path: [...s.path, `(light ${i + 1})`] }; } });
    }
    const id = islands(s.pads), key = `${id[s.surface]}|${s.pads}|${s.lights}|${s.heavy}|${s.tone}|${s.gone}`;
    if (seen.has(key)) continue;
    seen.add(key); reached.add(name(w.surfaces[s.surface]));
    if (s.lights === all && id[s.surface] === id[end]) return { moves: s.moves, path: s.path, crossings: s.crossings, reached: [...reached], edges: [...edges] };
    if (!without.switches) { const i = w.switches.findIndex(l => id[w.surfaceAt(l.body, l.p)!.id] === id[s.surface]); if (i >= 0) queue.unshift({ ...s, tone: s.tone ? 0 : 1, moves: [...s.moves, { flip: i }], path: [...s.path, '(colour)'] }); }
    for (const h of from(id[s.surface], s.pads, s.heavy, s.tone, s.gone)) {
      if (gone(w.surfaces[h.to].body) || (without.springs && h.step.spring !== undefined) || (without.tunnels && h.step.tunnel !== undefined)) continue;
      edges.add(h.text.split(' ')[0].replace(/@.*/, ''));
      queue.push({ surface: h.to, pads: s.pads, lights: s.lights, tone: s.tone, gone: s.gone | (w.surfaces[s.surface].body.def.once ? 1 << w.surfaces[s.surface].body.index : 0), heavy: h.heavy, crossings: s.crossings + 1, moves: [...s.moves, h.step], path: [...s.path, h.text] });
    }
  }
  last = { reached: [...reached], edges: [...edges] };
  return null;
}
/** What the last failed search could reach, for messages. */
export let last = { reached: [] as string[], edges: [] as string[] };

function product(n: number, k: number): number[][] {
  if (!n) return [[]];
  const rest = product(n - 1, k), out: number[][] = [];
  for (let i = 0; i < k; i++) for (const r of rest) out.push([i, ...r]);
  return out;
}
