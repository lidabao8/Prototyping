/** Plays the solver's plan with the real physics, through the same push that the keys give. No drawing. */
import { Vector3 } from 'three';
import type { LevelDef } from '../src/logic/types';
import { clamp, World, type Port, type Surface } from '../src/logic/world';
import type { Move } from './solver';

export interface Result { ok: boolean; why: string; seconds: number; worst: number; falls: number }
type Run = { to: Surface; p: Port; f: Surface; on: Surface; body: Surface['body']; at: Vector3; dir: Vector3; back: number; go: boolean; left: number; stuck: number };

export function play(def: LevelDef, plan: Move[], trace = false): Result {
  const w = new World(def), push = new Vector3(), dt = 1 / 60;
  let yaw = w.view.yaw, pitch = w.view.pitch, spin: [number, number][] = [], ticks = 0, worst = 0, run: Run | null = null;
  const tick = () => {
    const p0 = w.ball.p.clone(), falls = w.falls, y0 = w.view.yaw, q0 = w.view.pitch, speed = w.ball.v.length();
    const dy = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0));
    w.view.set(y0 + clamp(dy, -0.03, 0.03), q0 + clamp(pitch - q0, -0.02, 0.02));
    for (const [i, a] of spin) { const b = w.bodies[i], d = Math.atan2(Math.sin(a - b.angle), Math.cos(a - b.angle)); if (!(b.def.rotor!.heavy && w.carries(b))) b.spin = clamp(d * 12, -1.6, 1.6); }
    const moving = w.bodies.some(b => Math.abs(b.spin) > 1e-3 || b.def.drift || (b.lift > 0 && b.lift < 1) || (b.scatter > 0 && b.scatter < 1));
    w.advance(dt, push); ticks++;
    if (trace && ticks % 15 === 0) { const l = w.local(); console.log((ticks / 60).toFixed(2), w.ball.on.body.def.id, w.ball.on.id, `${l.x.toFixed(2)},${l.y.toFixed(2)},${l.z.toFixed(2)}`, 'v', w.ball.v.length().toFixed(1), 'push', push.toArray().map(x => x.toFixed(1)).join(), 'view', (w.view.yaw * 57.3).toFixed(0), (w.view.pitch * 57.3).toFixed(0), run ? (run.go ? 'RUN' : 'back') : '', w.links.map(l => `${l.p.surface.id}${l.far ? '<' : '>'}${l.f.id}${l.real ? 'r' : ''}`).join(' '), w.ball.lost ? 'LOST' : w.ball.flying ? 'fly' : ''); }
    // With everything else at rest, the marble may move on the screen only as fast as it rolls.
    if (!moving && w.falls === falls && Math.abs(dy) + Math.abs(pitch - q0) < 1e-4)
      worst = Math.max(worst, w.view.screenDistance(p0, w.ball.p) - Math.max(speed, w.ball.v.length()) * dt);
  };
  const flat = (v: Vector3) => v.setY(0);
  let aim: World['springs'][number] | null = null;
  /** Push toward a world point, slowing down in time. */
  const toward = (at: Vector3, stop = true) => {
    const d = flat(at.clone().sub(w.ball.p)), l = d.length();
    push.copy(d).multiplyScalar(1 / Math.max(l, 1e-6)).multiplyScalar(stop ? Math.min(1, l * 1.1) : 1);
    // Go round a spring that is not the target.
    for (const s of w.springs) if (s.body === w.ball.on.body && s !== aim) {
      const o = flat(w.ball.p.clone().sub(s.body.toWorld(s.p, new Vector3()))), n = o.length();
      if (n < 1) push.addScaledVector(o, (1 - n) * 2.4 / Math.max(n, 1e-3)).addScaledVector(new Vector3(-o.z, 0, o.x).multiplyScalar(Math.sign(o.x * push.z - o.z * push.x) || 1), (1 - n) * 1.2 / Math.max(n, 1e-3));
      if (push.length() > 1) push.normalize();
    }
    if (w.ball.on.slick) { // On ice, steer against the slide.
      push.multiplyScalar(0.7).addScaledVector(w.ball.v, -0.35).setY(0); if (push.length() > 1) push.normalize();
    }
    return l;
  };
  const world = (s: Surface, p: Vector3) => s.body.toWorld(p, new Vector3()).add(w.stray(s, new Vector3()));
  /** Stop, and stay. */
  const brake = () => { push.copy(w.ball.v).setY(0).multiplyScalar(-0.6); if (push.length() > 1) push.normalize(); if (w.ball.flying) push.set(0, 0, 0); return false; };
  /** A run at an edge: back off, then roll straight at it. */
  const attack = (): boolean => {
    if (!run || run.body !== w.ball.on.body || --run.left < 0) { run = null; return false; }
    // As seen from here: loose stones stand at different depths.
    const mark = run.body.toWorld(run.at, new Vector3()).add(w.stray(run.on, new Vector3())), edge = run.on.by ? w.view.ground(mark, w.ball.p.y - 0.3) : mark, out = run.body.dirToWorld(run.dir, new Vector3()), off = flat(w.ball.p.clone().sub(edge));
    const back = -(off.x * out.x + off.z * out.z), pull = off.addScaledVector(out, back).multiplyScalar(-1);
    if (!run.go) {
      toward(edge.addScaledVector(out, -run.back));
      if (w.ball.v.length() < 0.05) run.stuck++;
      if ((pull.length() < 0.1 && back > run.back - 0.2 && back < run.back + 0.4) || (run.stuck > 60 && pull.length() < 0.4)) {
        // Moving parts: go only while the way is open, and will still be open on arrival.
        if (w.ball.on.body.def.drift || run.to.body.def.drift) {
          const t0 = w.time; let ok = true;
          for (const t of [0.45, 0.9]) {
            w.time = t0 + t; w.pose();
            const e = run.body.toWorld(run.at, new Vector3()), m = run.p.surface.body === run.body ? e : e.addScaledVector(w.view.c, (run.p.worldMid.y - e.y) / w.view.c.y), g = w.way(run.p, run.f, m);
            if (!g || g.margin < 0.14 || Math.abs((m.x - run.p.worldMid.x) * run.p.worldOut.x + (m.z - run.p.worldMid.z) * run.p.worldOut.z) > 0.5) ok = false;
          }
          w.time = t0; w.pose();
          if (!ok) return true;
        }
        run.go = true; run.left = 110;
      }
      return true;
    }
    push.copy(out).addScaledVector(pull, 2).normalize();
    return true;
  };
  /** One tick of travel to a place. Returns true on arrival. */
  const travel = (to: Surface, at: Vector3): boolean => {
    push.set(0, 0, 0);
    if (w.ball.lost || w.ball.flying) return false;
    if (attack() || w.ball.air > 0.3) return false;
    const route = w.route(to, at);
    if (!route) return w.ball.on.crumble === undefined ? (brake(), false) : false;
    while (route.length > 1 && !route[0].through && route[0].surface === w.ball.on && flat(world(route[0].surface, route[0].p).sub(w.ball.p)).length() < 0.25 && !route[1].through) route.shift();
    const k = route.findIndex(r => r.surface !== w.ball.on), next = route[Math.max(0, k)];
    if (k < 0) return toward(world(route.at(-1)!.surface, route.at(-1)!.p)) < 0.15 && w.ball.v.length() < 0.3;
    if (!next.through) { toward(world(next.surface, next.p), false); push.multiplyScalar(0.7); return false; }
    const s = w.ball.on, { at: e, dir } = next.through;
    // Between two stones of one bridge there is no kerb.
    if (next.through.flat) { toward(e.clone().addScaledVector(dir, 0.6), false); push.multiplyScalar(0.6); return false; }
    // Otherwise take a run-up, as long as the floor allows.
    const inside = (d: number) => { const l = s.body.toLocal(e.clone().addScaledVector(dir, -d), new Vector3()); return w.surfaces.some(f => f.body === s.body && l.x > f.x0 + 0.3 && l.x < f.x1 - 0.3 && l.z > f.z0 + 0.3 && l.z < f.z1 - 0.3); };
    let back = 0.6;
    if (s.by) back = 1.3; else for (let d = 0.5; d <= (s.slick ? 3 : 1.6); d += 0.1) if (inside(d)) back = d;
    run = { to, p: next.through.p, f: next.through.f, on: s, body: s.body, at: s.body.toLocal(e.clone().sub(w.stray(s, new Vector3())), new Vector3()), dir: s.body.dirToLocal(dir, new Vector3()), back, go: false, stuck: 0, left: s.body.def.drift || to.body.def.drift ? 1900 : 360 };
    return false;
  };
  const until = (n: number, f: () => boolean) => { for (let i = 0; i < n; i++) { if (f()) return true; tick(); } return false; };
  /** From some sides another building seems to stand in the way. Then look from elsewhere. */
  const look = () => { let n = 0; return () => { if (++n % 420 === 0) { yaw += 1.3; pitch = 0.75; } }; };
  const rest = (n: number) => { push.set(0, 0, 0); for (let i = 0; i < n; i++) tick(); };
  const done = (why: string): Result => ({ ok: !why, why, seconds: ticks / 60, worst, falls: w.falls });
  rest(60);
  for (const [n, m] of plan.entries()) {
    const label = `move ${n + 1}`;
    if (w.falls) return done(`${label}: fell off`);
    run = null;
    if (!('to' in m)) {
      const goal = m.pad !== undefined ? w.pads[m.pad] : w.lights[m.light!], got = () => m.pad !== undefined ? w.pads[m.pad].down : w.lights[m.light!].got;
      const turn = look();
      if (!until(2600, () => (turn(), got()) || (travel(w.surfaceAt(goal.body, goal.p)!, goal.p), false))) return done(`${label}: did not fetch ${JSON.stringify(m)}`);
      run = null; until(m.pad !== undefined ? 330 : 30, brake);
      continue;
    }
    const to = w.surfaces[m.to], at = new Vector3(...m.at);
    if (m.spring !== undefined) {
      const s = aim = w.springs[m.spring], pad = w.surfaceAt(s.body, s.p)!;
      const turn = look();
      if (!until(2600, () => { turn(); if (!w.ball.flying) travel(pad, s.p); else push.set(0, 0, 0); return w.ball.on.body === to.body && w.ball.air < 0.05 && !w.ball.flying; })) return done(`${label}: spring did not reach ${to.body.def.id}`);
      aim = null; until(60, brake); continue;
    }
    const here = w.ball.on;
    if (here.by) {
      // On a loose stone: first find the view that mends the bridge.
      const c = here.body.dirToWorld(here.body.shardDir!, new Vector3());
      yaw = Math.atan2(c.x, c.z); pitch = Math.asin(c.y);
      if (!until(400, () => { brake(); return here.body.whole; })) return done(`${label}: stones do not hold`);
      until(40, brake);
    }
    spin = m.turn; yaw = m.yaw; pitch = m.pitch;
    // Wait on solid ground for the view and the bridges to turn. A cracked tile gives no time for that.
    until(300, () => { brake(); return ticks > 0 && Math.abs(Math.atan2(Math.sin(w.view.yaw - yaw), Math.cos(w.view.yaw - yaw))) + Math.abs(w.view.pitch - pitch) < 1e-3 && spin.every(([i, a]) => Math.abs(Math.sin((w.bodies[i].angle - a) / 2)) < 0.004); });
    if (!until(5400, () => { travel(to, at); return w.falls > 0 || (w.ball.on.body === to.body && (to.body !== here.body || w.ball.on === to) && w.ball.air < 0.05); }) || w.falls) return done(`${label}: no crossing to ${to.body.def.id}, on ${w.ball.on.body.def.id}, ${w.falls} falls`);
    run = null; if (to.crumble === undefined) until(50, brake);
  }
  run = null;
  const turn = look();
  if (!until(2600, () => { turn(); travel(w.surfaceAt(w.goal.body, w.goal.p)!, w.goal.p); return w.atGoal(); })) return done('goal not reached');
  return done('');
}
