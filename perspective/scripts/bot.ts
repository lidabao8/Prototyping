/** Plays the solver's plan with the real physics, through the same push that the keys give. No drawing. */
import { Vector3 } from 'three';
import type { LevelDef } from '../src/logic/types';
import { clamp, heightAt, World, type Port, type Surface } from '../src/logic/world';

export interface Step { to: number; at: [number, number, number]; yaw: number; pitch: number; turn: [number, number][] }
export interface Result { ok: boolean; why: string; seconds: number; worst: number; falls: number }

export function play(def: LevelDef, plan: Step[]): Result {
  const w = new World(def), push = new Vector3(), dt = 1 / 60;
  let yaw = w.view.yaw, pitch = w.view.pitch, spin: [number, number][] = [], ticks = 0, worst = 0;
  const tick = () => {
    const p0 = w.ball.p.clone(), falls = w.falls, y0 = w.view.yaw, q0 = w.view.pitch, speed = w.ball.v.length();
    const dy = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0));
    w.view.set(y0 + clamp(dy, -0.03, 0.03), q0 + clamp(pitch - q0, -0.02, 0.02));
    for (const [i, a] of spin) { const b = w.bodies[i]; if (!(b.def.rotor!.heavy && w.carries(b))) b.spin = clamp((a - b.angle) * 12, -2, 2); }
    const moving = w.bodies.some(b => Math.abs(b.spin) > 1e-3 || b.def.drift || (b.lift > 0 && b.lift < 1) || (b.scatter > 0 && b.scatter < 1));
    w.advance(dt, push); ticks++;
    // With everything else at rest, the marble may move on the screen only as fast as it rolls.
    if (!moving && w.falls === falls && Math.abs(dy) + Math.abs(pitch - q0) < 1e-4)
      worst = Math.max(worst, w.view.screenDistance(p0, w.ball.p) - Math.max(speed, w.ball.v.length()) * dt);
  };
  const flat = (v: Vector3) => v.setY(0);
  /** Push toward a world point, slowing down in time. */
  const toward = (at: Vector3, stop = true) => {
    const d = flat(at.clone().sub(w.ball.p)), l = d.length();
    push.copy(d).multiplyScalar(1 / Math.max(l, 1e-6)).multiplyScalar(stop ? Math.min(1, l * 1.1) : 1);
    return l;
  };
  const world = (s: Surface, p: Vector3) => s.body.toWorld(p, new Vector3()).add(w.stray(s, new Vector3()));
  /** A run at an edge: back off, then roll straight at it. */
  let run: { port: Port; body: Surface['body']; at: Vector3; back: number; go: boolean; left: number } | null = null;
  const attack = (): boolean => {
    if (!run || run.body !== w.ball.on.body || --run.left < 0) { run = null; return false; }
    const edge = run.body.toWorld(run.at, new Vector3()).add(w.stray(w.ball.on, new Vector3())), out = run.port.worldOut, off = flat(w.ball.p.clone().sub(edge));
    const back = -(off.x * out.x + off.z * out.z), pull = off.addScaledVector(out, back).multiplyScalar(-1);
    if (!run.go) {
      toward(edge.addScaledVector(out, -run.back));
      if (pull.length() < 0.08 && back > run.back - 0.15) { run.go = true; run.left = 100; }
      return true;
    }
    push.copy(out).addScaledVector(pull, 2).normalize();
    return true;
  };
  /** One tick of travel to a place. Returns true on arrival. */
  const travel = (to: Surface, at: Vector3): boolean => {
    push.set(0, 0, 0);
    if (w.ball.lost || attack() || w.ball.air > 0.3) return false;
    const near = w.links; w.refreshAll();
    const route = w.route(to, at);
    w.links = near;
    if (!route) { toward(world(w.ball.on, middle(w.ball.on))); return false; }
    while (route.length > 1 && !route[0].through && route[0].surface === w.ball.on && flat(world(route[0].surface, route[0].p).sub(w.ball.p)).length() < 0.25 && !route[1].through) route.shift();
    const k = route.findIndex(r => r.surface !== w.ball.on), next = route[Math.max(0, k)];
    if (k < 0) return toward(world(route.at(-1)!.surface, route.at(-1)!.p)) < 0.15 && w.ball.v.length() < 0.3;
    if (!next.through) { toward(world(next.surface, next.p), false); push.multiplyScalar(0.7); return false; }
    // A crossing needs a run-up, straight at the edge.
    const [p]: [Port, Port] = next.through, a = route[k - 1];
    // Between two stones of one bridge there is no kerb.
    if (p.surface.by && next.surface.body === p.body) { toward(world(a.surface, a.p).addScaledVector(p.worldOut, 0.8), false); push.multiplyScalar(0.6); return false; }
    const s = p.surface, room = Math.abs(p.out.x) ? s.x1 - s.x0 : s.z1 - s.z0;
    run = { port: p, body: p.body, at: a.p.clone(), back: Math.min(1.3, s.by ? 1.3 : room - 0.9), go: false, left: 360 };
    return false;
  };
  const middle = (s: Surface) => new Vector3((s.x0 + s.x1) / 2, heightAt(s, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2), (s.z0 + s.z1) / 2);
  const until = (n: number, f: () => boolean) => { for (let i = 0; i < n; i++) { if (f()) return true; tick(); } return false; };
  const rest = (n: number) => { push.set(0, 0, 0); for (let i = 0; i < n; i++) tick(); };
  const done = (why: string): Result => ({ ok: !why, why, seconds: ticks / 60, worst, falls: w.falls });
  rest(60);
  const pads = () => {
    for (const p of w.pads) if (!p.down && p.body === w.ball.on.body) {
      const s = w.surfaceAt(p.body, p.p)!;
      if (!until(2400, () => p.down || travel(s, p.p))) return false;
      rest(330);
    }
    return true;
  };
  for (const [n, st] of plan.entries()) {
    const to = w.surfaces[st.to], at = new Vector3(...st.at);
    if (!pads()) return done(`step ${n + 1}: disc`);
    const home = w.ball.on;
    if (home.by) {
      // On a loose stone: first find the view that mends the bridge.
      const c = home.body.dirToWorld(home.body.shardDir!, new Vector3());
      yaw = Math.atan2(c.x, c.z); pitch = Math.asin(c.y);
      if (!until(400, () => { toward(world(w.ball.on, middle(w.ball.on))); return home.body.whole; })) return done(`step ${n + 1}: stones do not hold`);
      rest(60);
    }
    spin = st.turn; yaw = st.yaw; pitch = st.pitch; run = null;
    until(240, () => { toward(world(w.ball.on, middle(w.ball.on))); return false; });
    if (!until(3600, () => { travel(to, at); return w.ball.on.body === to.body && w.ball.air < 0.05; })) return done(`step ${n + 1}: no crossing to ${to.body.def.id}, on ${w.ball.on.body.def.id}, ${w.falls} falls`);
    until(60, () => { toward(world(w.ball.on, middle(w.ball.on))); return false; });
  }
  if (!pads()) return done('last disc');
  // Leave the good view behind: the last stretch must work from any viewpoint.
  if (!until(2400, () => { travel(w.surfaceAt(w.goal.body, w.goal.p)!, w.goal.p); return w.atGoal(); })) return done('goal not reached');
  return done('');
}
