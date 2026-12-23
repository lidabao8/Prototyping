/**
 * Proves that every level can be finished, and that none can be finished in fewer
 * crossings than intended. Every open edge of every platform can connect, so this tries
 * all views on a grid, with all rotor angles, from every place the walker can reach.
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { LEVELS } from '../src/levels/index';
import { World, type Surface } from '../src/logic/world';
import { DEG, PITCH_MAX, PITCH_MIN } from '../src/logic/view';

/** One crossing, in a form that scripts/play.mjs can carry out in the real game. */
interface Step { to: number; at: [number, number, number]; yaw: number; pitch: number; turn: [number, number][] }
interface State { island: number; pads: string; heavy: number | null; path: string[]; steps: Step[] }
const verbose = process.argv.includes('-v');
const only = process.argv.map(Number).filter(n => n > 0 && n < 99);
const plans: Step[][] = [];
let failed = false;

for (const [n, def] of LEVELS.entries()) {
  if (only.length && !only.includes(n + 1)) { plans.push([]); continue; }
  const w = new World(def), island = islands(w);
  const rotors = w.bodies.filter(b => b.def.rotor);
  const turn = rotors.length > 1 ? 15 : 7.5;
  const at = (s: Surface) => island.get(s)!;
  const goal = at(w.surfaceAt(w.goal.body, w.goal.p)!);
  const queue: State[] = [{ island: at(w.ball.on), pads: '', heavy: null, path: [], steps: [] }];
  const seen = new Set<string>(), all: State[] = [];
  let win: State | null = null;
  while (queue.length) {
    const s = queue.shift()!;
    for (const p of w.pads) if (at(w.surfaceAt(p.body, p.p)!) === s.island && !s.pads.includes(p.id)) { s.pads += p.id; s.path = [...s.path, '[disc]']; }
    const key = `${s.island}|${s.pads}|${s.heavy}`;
    if (seen.has(key)) continue;
    seen.add(key); all.push(s);
    if (s.island === goal) { win ??= s; if (!verbose) break; continue; }
    for (const b of w.bodies) b.lift = b.def.lift && s.pads.includes(b.def.lift.pad) ? 1 : 0;
    const mine = w.ports.filter(p => at(p.surface) === s.island), rest = w.ports.filter(p => at(p.surface) !== s.island);
    w.ball.on = mine[0].surface; w.ball.air = 0;
    const held = w.bodies.find(b => b.shardDir && w.carries(b));
    for (const b of w.bodies) if (b.shardDir) b.scatter = 1;
    const best = new Map<string, { score: number; next: State }>();
    const drift = w.bodies.find(b => b.def.drift);
    for (const phase of drift ? [0, 0.25, 0.5, 0.75] : [0]) for (const angles of product(rotors.length, Math.round(360 / turn))) {
      if (drift) w.time = phase * drift.def.drift!.period;
      let ok = true;
      rotors.forEach((r, i) => { const a = angles[i] * turn; if (r.def.rotor!.heavy && w.carries(r) && a !== s.heavy) ok = false; r.angle = a * DEG; });
      if (!ok) continue;
      if (held) held.scatter = 0;
      w.pose();
      const pairs = mine.flatMap(a => rest.filter(b => a.worldOut.dot(b.worldOut) < -0.95).map(b => [a, b] as const));
      if (!pairs.length) continue;
      // The views that mend broken bridges come first, then a grid.
      const views = w.bodies.filter(b => b.shardDir).map(b => { const c = b.dirToWorld(b.shardDir!, new Vector3()); return [Math.atan2(c.x, c.z) / DEG, Math.asin(c.y) / DEG]; });
      for (let y = -180; y < 180; y += 5) for (let q = 10; q <= 68; q += 4) views.push([y, q]);
      for (const [y, q] of views) {
        w.view.set(y * DEG, Math.min(PITCH_MAX, Math.max(PITCH_MIN, q * DEG)));
        for (const [a, b] of pairs) {
          const heavy = b.body.def.rotor?.heavy ? angles[rotors.indexOf(b.body)] * turn : null;
          const k = `${at(b.surface)}:${heavy}`, l = w.linkBetween(a, b);
          if (!l) continue;
          const score = l.distance + Math.abs(q - 35) / 200 + (l.real ? 0 : 0.1) + (b.surface.by ? w.shardAngle(b.body) : 0) + 2 * (1 + a.worldOut.dot(b.worldOut));
          const old = best.get(k);
          if (old && old.score <= score) continue;
          const c = w.crossing(a, b, a.mid);
          if (!c) continue;
          best.set(k, { score, next: {
            island: at(b.surface), pads: s.pads, heavy,
            path: [...s.path, `${a.body.def.id}->${b.body.def.id}${rotors.length ? '@' + angles.map(x => x * turn).join('/') : ''} ${Math.round(y)},${Math.round(q)}${l.real ? ' touch' : ''}`],
            steps: [...s.steps, { to: b.surface.id, at: inside(b.surface, c.b), yaw: y * DEG, pitch: w.view.pitch, turn: rotors.map((r, i) => [r.index, angles[i] * turn * DEG]) }],
          } });
        }
      }
    }
    for (const b of best.values()) queue.push(b.next);
  }
  plans.push(win?.steps ?? []);
  const short = win && win.steps.length < def.crossings;
  if (!win || short) failed = true;
  console.log(`${!win ? 'FAIL' : short ? 'EASY' : 'ok  '} ${n + 1}. ${def.name} (${def.crossings}): ${win?.path.join('  ') ?? 'no route'}`);
  if (verbose || !win) for (const s of all) console.log('      ', s.path.join('  ') || '(start)');
}
if (process.argv.includes('--plan')) writeFileSync('scripts/plan.json', JSON.stringify(plans));
if (failed) process.exit(1);

function inside(s: Surface, p: Vector3): [number, number, number] { void s; return [p.x, p.y, p.z]; }
function product(n: number, k: number): number[][] {
  if (!n) return [[]];
  const rest = product(n - 1, k), out: number[][] = [];
  for (let i = 0; i < k; i++) for (const r of rest) out.push([i, ...r]);
  return out;
}
/** Groups surfaces that are joined within one body. */
function islands(w: World): Map<Surface, number> {
  const id = new Map<Surface, number>(), saved = w.ball.on;
  w.links = [];
  let n = 0;
  for (const s of w.surfaces) {
    if (id.has(s)) continue;
    w.ball.on = s;
    // Whoever stands on a loose stone can turn the view until all of them are whole.
    for (const t of w.surfaces) if (t.body === s.body && (s.by || w.route(t, w.goal.p))) id.set(t, n);
    n++;
  }
  w.ball.on = saved;
  return id;
}
