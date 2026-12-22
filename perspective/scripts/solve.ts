/**
 * Proves that every level can be finished, and prints how.
 * Searches over: which connected piece of stone the walker is on, which pads are down,
 * and where the walker's last rotor was left. For each pair of edges it tries the one
 * viewpoint (their common line of sight) that brings them together.
 */
import { writeFileSync } from 'node:fs';
import { LEVELS } from '../src/levels/index';
import { World, type Port, type Surface } from '../src/logic/world';
import { DEG, PITCH_MAX, PITCH_MIN, viewFor } from '../src/logic/view';

const STEP = 7.5;
/** One crossing, in a form that scripts/play.mjs can carry out in the real game. */
interface Step { from: number; to: number; yaw: number; pitch: number; turn: [number, number][] }
interface State { island: number; pads: string; path: string[]; steps: Step[] }
const plans: Step[][] = [];
let failed = false;
const verbose = process.argv.includes('-v');

for (const [n, def] of LEVELS.entries()) {
  const w = new World(def);
  const island = islands(w);
  const rotors = w.bodies.filter(b => b.def.rotor);
  const startI = island.get((w.place as { surface: Surface }).surface)!;
  const goalI = island.get(w.surfaceAt(w.goal.body, w.goal.p)!)!;
  const seen = new Map<string, State>();
  // A heavy rotor keeps the angle it had when the walker got on.
  const queue: (State & { heavy: number | null })[] = [{ island: startI, pads: '', path: [], steps: [], heavy: null }];
  const wins: State[] = [];
  while (queue.length) {
    const s = queue.shift()!;
    const key = `${s.island}|${s.pads}|${s.heavy}`;
    if (seen.has(key)) continue;
    seen.set(key, s);
    if (s.island === goalI) { wins.push(s); continue; }
    let pads = s.pads.split(',').filter(Boolean);
    for (const p of w.pads) if (island.get(w.surfaceAt(p.body, p.p)!) === s.island && !pads.includes(p.id)) pads = [...pads, p.id].sort();
    if (pads.join() !== s.pads) { queue.unshift({ ...s, pads: pads.join(), path: [...s.path, `[pad ${pads.join()}]`] }); continue; }
    for (const b of w.bodies) b.lift = b.def.lift && pads.includes(b.def.lift.pad) ? 1 : 0;
    const here = [...island].filter(([, i]) => i === s.island).map(([f]) => f);
    w.place = { kind: 'surface', surface: here[0], p: w.pads[0]?.p.clone() ?? w.goal.p.clone() };
    const found = new Map<string, { to: Port; label: string; heavy: number | null; step: Step; score: number }>();
    const phases = w.bodies.some(b => b.def.drift) ? [0, 0.25, 0.5, 0.75] : [0];
    for (const phase of phases) {
      const drift = w.bodies.find(b => b.def.drift);
      if (drift) w.time = phase * drift.def.drift!.period;
      for (const from of w.ports) for (const to of w.ports) {
        if (island.get(from.surface) !== s.island || island.get(to.surface) === s.island) continue;
        const spin = rotors.filter(r => r === from.body || r === to.body);
        for (const angles of product(spin.length)) {
          let ok = true;
          spin.forEach((r, i) => {
            const a = angles[i] * STEP;
            if (r.def.rotor!.heavy && r === from.body && a !== s.heavy) ok = false;
            r.angle = a * DEG;
          });
          if (!ok) continue;
          w.refresh();
          const real = from.worldMid.distanceTo(to.worldMid) < 0.45;
          const high = from.worldMid.y > to.worldMid.y ? from : to, low = high === from ? to : from;
          let v = viewFor(high.worldMid, low.worldMid);
          const broken = [from.body, to.body].find(b => b.shardDir && !w.carries(b));
          if (real) {
            v = { yaw: 0.3, pitch: 0.6 };
            if (broken) { const d = broken.dirToWorld(broken.shardDir!); v = { yaw: Math.atan2(d.x, d.z), pitch: Math.asin(d.y) }; }
          }
          // The camera cannot go lower or higher than its limits. Near them, the tolerance may still help.
          const clamped = v.pitch < PITCH_MIN || v.pitch > PITCH_MAX;
          v.pitch = Math.min(PITCH_MAX, Math.max(PITCH_MIN, v.pitch));
          w.view.set(v.yaw, v.pitch);
          if (!w.linkBetween(from, to) || !w.crossing(from, to, from.mid)) continue;
          const heavyTo = to.body.def.rotor?.heavy ? angles[spin.indexOf(to.body)] * STEP : null;
          const k = `${to.body.def.id}:${heavyTo}`;
          // Prefer a real touch, then a comfortable view.
          const score = (real ? 0 : clamped ? 9 : 1 + Math.abs(v.pitch - 0.6)) ;
          if ((found.get(k)?.score ?? 99) > score + 1e-6) found.set(k, {
            to, heavy: heavyTo, score,
            step: { from: from.id, to: to.id, yaw: v.yaw, pitch: v.pitch, turn: spin.map((r, i) => [r.index, angles[i] * STEP * DEG]) },
            label: `${from.body.def.id}->${to.body.def.id}${spin.length ? '@' + angles.map(a => a * STEP).join('/') : ''} ${real ? (broken ? `mend ${deg(v.yaw)},${deg(v.pitch)}` : 'touch') : `view ${deg(v.yaw)},${deg(v.pitch)}${clamped ? ' (at the camera limit)' : ''}`}`,
          });
        }
      }
    }
    for (const f of found.values()) queue.push({ island: island.get(f.to.surface)!, pads: s.pads, path: [...s.path, f.label], steps: [...s.steps, f.step], heavy: f.heavy });
  }
  if (!wins.length) failed = true;
  plans.push(wins[0]?.steps ?? []);
  console.log(`${wins.length ? 'ok  ' : 'FAIL'} ${n + 1}. ${def.name}: ${wins[0]?.path.join('  ') ?? 'no route; reached ' + [...seen.values()].map(s => s.path.join(' ')).join(' | ')}`);
  if (verbose) for (const s of seen.values()) console.log('      ', s.path.join('  ') || '(start)');
}
if (process.argv.includes('--plan')) writeFileSync('scripts/plan.json', JSON.stringify(plans));
if (failed) process.exit(1);

function deg(r: number) { return Math.round(r / DEG); }
function product(n: number): number[][] {
  if (!n) return [[]];
  const rest = product(n - 1), out: number[][] = [];
  for (let i = 0; i < 360 / STEP; i++) for (const r of rest) out.push([i, ...r]);
  return out;
}
/** Groups surfaces that are joined within one body. */
function islands(w: World): Map<Surface, number> {
  const id = new Map<Surface, number>();
  const saved = w.place; w.links = [];
  let n = 0;
  for (const s of w.surfaces) {
    if (id.has(s)) continue;
    w.place = { kind: 'surface', surface: s, p: s.body.pivot.clone().set((s.x0 + s.x1) / 2, 0, (s.z0 + s.z1) / 2) };
    for (const t of w.surfaces) if (t.body === s.body && w.route(t, w.goal.p)) id.set(t, n);
    n++;
  }
  w.place = saved;
  return id;
}
