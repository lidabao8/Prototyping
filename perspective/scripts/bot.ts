/** Plays the solver's plan with the real physics, through the same push that the keys give. No drawing. */
import { Vector3 } from 'three';
import type { LevelDef } from '../src/logic/types';
import { BELT, clamp, World, type Port, type Surface } from '../src/logic/world';
import type { Move } from './solver';

export interface Result { ok: boolean; why: string; seconds: number; worst: number; falls: number }
type Run = { to: Surface; p: Port; f: Surface; on: Surface; body: Surface['body']; at: Vector3; dir: Vector3; back: number; go: boolean; left: number; stuck: number; long: number };

export function play(def: LevelDef, plan: Move[], trace = false): Result {
  const w = new World(def), push = new Vector3(), dt = 1 / 60;
  let yaw = w.view.yaw, pitch = w.view.pitch, spin: [number, number][] = [], ticks = 0, worst = 0, run: Run | null = null;
  const tick = () => {
    const p0 = w.ball.p.clone(), falls = w.falls, y0 = w.view.yaw, q0 = w.view.pitch, speed = w.ball.v.length();
    const dy = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0));
    w.view.set(y0 + clamp(dy, -0.03, 0.03), q0 + clamp(pitch - q0, -0.02, 0.02));
    for (const [i, a] of spin) { const b = w.bodies[i], d = Math.atan2(Math.sin(a - b.angle), Math.cos(a - b.angle)); if (!b.def.rotor!.auto && !(b.def.rotor!.heavy && w.carries(b))) b.spin = clamp(d * 12, -1.6, 1.6); }
    if (w.ball.on.belt && w.ball.air < 0.05) { push.addScaledVector(w.ball.on.body.dirToWorld(new Vector3(w.ball.on.belt[0], 0, w.ball.on.belt[1]), new Vector3()), -BELT / 3.7); if (push.length() > 1) push.normalize(); }
    const moving = !!w.ball.tube || w.bumpers.some(b => b.kick > 0.05) || w.bodies.some(b => Math.abs(b.spin) > 1e-3 || b.def.rotor?.auto || (b.pan > 0 && b.pan < 1) || b.def.drift || (b.lift > 0 && b.lift < 1) || (b.scatter > 0 && b.scatter < 1));
    w.advance(dt, push); ticks++;
    if (trace && ticks % 15 === 0) { const l = w.local(); console.log((ticks / 60).toFixed(2), w.ball.on.body.def.id, w.ball.on.id, `${l.x.toFixed(2)},${l.y.toFixed(2)},${l.z.toFixed(2)}`, 'v', w.ball.v.length().toFixed(1), 'push', push.toArray().map(x => x.toFixed(1)).join(), 'view', (w.view.yaw * 57.3).toFixed(0), (w.view.pitch * 57.3).toFixed(0), run ? (run.go ? 'RUN' : 'back') : '', w.links.map(l => `${l.p.surface.id}${l.far ? '<' : '>'}${l.f.id}${l.real ? 'r' : ''}`).join(' '), 'tone', w.tone, w.ball.lost ? 'LOST' : w.ball.flying ? 'fly' : ''); }
    // With everything else at rest, the marble may move on the screen only as fast as it rolls.
    if (!moving && w.falls === falls && Math.abs(dy) + Math.abs(pitch - q0) < 1e-4)
      worst = Math.max(worst, w.view.screenDistance(p0, w.ball.p) - Math.max(speed, w.ball.v.length()) * dt);
  };
  const flat = (v: Vector3) => v.setY(0);
  let aim: Vector3 | null = null;
  /** Places on the floor that are not to be touched by chance. */
  const traps = [...w.springs.map(s => ({ ...s, r: 1 })), ...w.switches.map(s => ({ body: s.body, p: s.p, r: 0.85, idle: () => !s.armed as boolean })), ...w.tunnels.flatMap(t => t.ends.map(e => ({ body: e.body, p: e.p, r: 1 }))), ...w.bumpers.map(s => ({ body: s.body, p: s.p, r: s.r + 0.44 }))];
  /** Is there floor of the same building under this world point, away from the edge? */
  const firm = (q: Vector3) => { const l = w.ball.on.body.toLocal(q, new Vector3()); return w.surfaces.some(f => f.body === w.ball.on.body && Math.abs(f.y0 - w.ball.on.y0) < 1.2 && l.x > f.x0 + 0.3 && l.x < f.x1 - 0.3 && l.z > f.z0 + 0.3 && l.z < f.z1 - 0.3); };
  /** Push toward a world point, slowing down in time. */
  const toward = (at: Vector3, stop = true) => {
    const d = flat(at.clone().sub(w.ball.p)), l = d.length();
    push.copy(d).multiplyScalar(1 / Math.max(l, 1e-6)).multiplyScalar(stop ? Math.min(1, l * 1.1) : 1);
    // Go round a spring that is not the target.
    for (const s of traps) if (s.body === w.ball.on.body && s.p !== aim && !(s as { idle?: () => boolean }).idle?.()) { // A switch that was just used does nothing until the marble has left it.
      const o = flat(w.ball.p.clone().sub(s.body.toWorld(s.p, new Vector3()))), n = o.length();
      if (n < s.r) {
        // The shorter way round, but never the way that leads over the edge.
        const side = new Vector3(-o.z, 0, o.x).multiplyScalar(Math.sign(o.x * push.z - o.z * push.x) || 1).divideScalar(Math.max(n, 1e-3));
        if (!firm(w.ball.p.clone().addScaledVector(side, 0.7)) && firm(w.ball.p.clone().addScaledVector(side, -0.7))) side.multiplyScalar(-1);
        push.addScaledVector(o, (s.r - n) * 2.4 / Math.max(n, 1e-3)).addScaledVector(side, (s.r - n) * 1.2);
      }
      if (push.length() > 1) push.normalize();
      if (n < s.r) push.multiplyScalar(0.45);
    }
    if (w.ball.on.slick) { // On ice, steer against the slide.
      push.multiplyScalar(0.7).addScaledVector(w.ball.v, -0.35).setY(0); if (push.length() > 1) push.normalize();
    }
    // Too fast near an edge that is not to be crossed.
    if (stop && w.ball.v.length() > 0.9 && !firm(w.ball.p.clone().addScaledVector(w.ball.v, 0.3))) brake();
    return l;
  };
  const world = (s: Surface, p: Vector3) => s.body.toWorld(p, new Vector3()).add(w.stray(s, new Vector3()));
  /** Stop, and stay. */
  const brake = () => { if (!w.ball.on.slick) { push.set(0, 0, 0); return false; } push.copy(w.ball.v).setY(0).multiplyScalar(-0.6); if (push.length() > 1) push.normalize(); if (w.ball.flying) push.set(0, 0, 0); return false; };
  /** The place to go to while the view is turned away, because the edge came to lie behind the marble. */
  let retreat: Vector3 | null = null;
  /** A run at an edge: back off, then roll straight at it. */
  const attack = (): boolean => {
    if (!run || run.body !== w.ball.on.body || --run.left < 0) { run = null; return false; }
    // As seen from here: loose stones stand at different depths.
    const mark = run.body.toWorld(run.at, new Vector3()).add(w.stray(run.on, new Vector3())), edge = run.on.by ? w.view.ground(mark, w.ball.p.y - 0.3) : mark, out = run.body.dirToWorld(run.dir, new Vector3()), off = flat(w.ball.p.clone().sub(edge));
    const back = -(off.x * out.x + off.z * out.z), pull = off.addScaledVector(out, back).multiplyScalar(-1);
    if (!run.go) {
      toward(edge.addScaledVector(out, -run.back));
      if (w.ball.v.length() < 0.05) run.stuck++;
      if (run.stuck > 60 && back < 0.2 && !run.on.by) { retreat = run.at.clone().addScaledVector(run.dir, -run.back); run = null; return true; }
      if ((pull.length() < 0.1 && back > run.back - 0.2 && back < run.back + 0.4) || ((run.stuck > 60 || ++run.long > 240) && pull.length() < 0.5 && back < run.back + 0.4)) {
        // Moving parts: go only while the way is open, and will still be open on arrival.
        const busy = (b: Surface['body']) => b.def.drift || b.def.rotor?.auto || b.def.blink;
        if (w.bodies.some(busy)) { // One that passes in front closes the way too.
          const t0 = w.time, a0 = w.bodies.map(b => b.angle); let why = '', ok = !run.to.body.def.blink || w.pulse(run.to.body) > 6;
          for (const t of run.to.body.def.drift ? [0.4, 0.8, 1.15, 1.6] : [0.4, 0.8, 1.15]) {
            w.time = t0 + t; w.bodies.forEach((b, i) => { b.angle = a0[i] + (b.def.rotor?.auto ?? 0) * t / 57.2958; }); w.pose();
            const e = run.body.toWorld(run.at, new Vector3()), m = run.p.surface.body === run.body ? e : e.addScaledVector(w.view.c, (run.p.worldMid.y - e.y) / w.view.c.y), g = w.way(run.p, run.f, m);
            why += ` ${g?.margin.toFixed(2)}/${((m.x - run.p.worldMid.x) * run.p.worldOut.x + (m.z - run.p.worldMid.z) * run.p.worldOut.z).toFixed(2)}`;
            if (!g || g.margin < 0.12 || Math.abs((m.x - run.p.worldMid.x) * run.p.worldOut.x + (m.z - run.p.worldMid.z) * run.p.worldOut.z) > 0.5) ok = false;
          }
          w.time = t0; w.bodies.forEach((b, i) => { b.angle = a0[i]; }); w.pose();
          // The end of a mill moves away, so the place for the run must be found again.
          if (process.env.DBG && !ok && ticks % 60 === 0) console.log('dbg', (ticks / 60).toFixed(0), why);
          if (!ok) { if (w.ball.on.body.def.rotor?.auto || run.to.body.def.rotor?.auto) run = null; return true; }
        }
        run.go = true; run.left = 110;
      }
      return true;
    }
    push.copy(out).addScaledVector(pull, 2).normalize(); if (run.to.slick) push.multiplyScalar(0.6); // Not too fast on to ice.
    return true;
  };
  /** One tick of travel to a place. Returns true on arrival. */
  const travel = (to: Surface, at: Vector3): boolean => {
    push.set(0, 0, 0);
    if (w.ball.lost || w.ball.flying || w.ball.tube) return false;
    if (attack()) return false;
    // At rest on an edge: first roll back on to the floor.
    if (w.ball.air > 0.3) { if (w.ball.v.length() < 0.4) { const s = w.ball.on; toward(world(s, new Vector3((s.x0 + s.x1) / 2, s.y0, (s.z0 + s.z1) / 2)), false); } return false; }
    const route = w.route(to, at);
    if (!route) return w.ball.on.crumble === undefined ? (brake(), false) : false;
    while (route.length > 1 && !route[0].through && route[0].surface === w.ball.on && flat(world(route[0].surface, route[0].p).sub(w.ball.p)).length() < 0.25 && !route[1].through) route.shift();
    const k = route.findIndex(r => r.surface !== w.ball.on), next = route[Math.max(0, k)];
    if (k < 0) return toward(world(route.at(-1)!.surface, route.at(-1)!.p)) < 0.15 && w.ball.v.length() < 0.3;
    if (!next.through) { toward(world(next.surface, next.p), false); push.multiplyScalar(0.7); return false; }
    const s = w.ball.on, { at: e, dir } = next.through;
    // Between two stones of one bridge nothing is in the way.
    if (next.through.flat) { toward(e.clone().addScaledVector(dir, 0.6), false); push.multiplyScalar(0.6); return false; }
    // Otherwise take a run-up, as long as the floor allows.
    const inside = (d: number) => { const l = s.body.toLocal(e.clone().addScaledVector(dir, -d), new Vector3()); return w.surfaces.some(f => f.body === s.body && l.x > f.x0 + 0.3 && l.x < f.x1 - 0.3 && l.z > f.z0 + 0.3 && l.z < f.z1 - 0.3); };
    let back = w.switches.some(x => !x.armed && x.body === s.body) ? 0.3 : 0.5;
    if (s.by) back = 0.45; else for (let d = 0.5; d <= 0.95; d += 0.1) { if (w.switches.some(x => { if (x.body !== s.body) return false; const l = flat(e.clone().addScaledVector(dir, -d).sub(x.body.toWorld(x.p, new Vector3()))).length(); return x.armed ? l < 0.8 : l > 0.65; })) break; if (inside(d)) back = d; }
    run = { to, p: next.through.p, f: next.through.f, on: s, body: s.body, at: s.body.toLocal(e.clone().sub(w.stray(s, new Vector3())), new Vector3()), dir: s.body.dirToLocal(dir, new Vector3()), back, go: false, stuck: 0, long: 0, left: [s, to].some(x => x.body.def.drift || x.body.def.blink || x.body.def.rotor?.auto) ? ([s, to].some(x => x.body.def.rotor?.auto) ? 420 : 1900) : 360 };
    return false;
  };
  const until = (n: number, f: () => boolean) => { for (let i = 0; i < n; i++) { if (f()) return true; tick(); } return false; };
  /** From some sides another building seems to stand in the way. Then look from elsewhere. */
  const look = () => { let n = 0; return () => { if (run?.go) return; if (++n % 420 === 0) { yaw += 1.3; pitch = 0.75; } }; };
  /** An edge that seems to lie on this floor would lift the marble on its way. Then first look from elsewhere. */
  const clear = () => { for (let k = 0; k < 8 && w.ball.on.crumble === undefined && w.links.some(l => l.far && !l.real); k++) { yaw += 0.7; pitch = 0.75; until(70, brake); } };
  const rest = (n: number) => { push.set(0, 0, 0); for (let i = 0; i < n; i++) tick(); };
  const done = (why: string): Result => ({ ok: !why, why, seconds: ticks / 60, worst, falls: w.falls });
  rest(60);
  let tone: 0 | 1 = 0;
  for (const [n, m] of plan.entries()) {
    const label = `move ${n + 1}`;
    if (w.falls) return done(`${label}: fell off`);
    run = null;
    if (!('to' in m) || m.tunnel !== undefined || m.spring !== undefined) clear();
    if ('flip' in m) {
      const s = w.switches[m.flip!], turn = look(); aim = s.p; tone = tone ? 0 : 1;
      if (!until(2600, () => {
        if (w.tone === tone) return true;
        // It works again only after the marble has rolled off.
        if (!s.armed && w.ball.on.body === s.body) { const c = w.surfaceAt(s.body, s.p)!; toward(world(c, new Vector3((c.x0 + c.x1) / 2, c.y0, (c.z0 + c.z1) / 2))); return false; }
        turn(); travel(w.surfaceAt(s.body, s.p)!, s.p); return false; })) return done(`${label}: switch not reached`);
      aim = null; run = null; until(60, brake); continue;
    }
    if (!('to' in m)) {
      const goal = m.pad !== undefined ? w.pads[m.pad] : w.lights[m.light!], got = () => m.pad !== undefined ? w.pads[m.pad].down : w.lights[m.light!].got;
      const turn = look();
      if (!until(2600, () => (turn(), got()) || (travel(w.surfaceAt(goal.body, goal.p)!, goal.p), false))) return done(`${label}: did not fetch ${JSON.stringify(m)}`);
      run = null; until(m.pad !== undefined ? 330 : 30, brake);
      continue;
    }
    if (w.bodies.some(b => b.def.pan) && w.ball.on.crumble === undefined) until(270, brake);
    const to = w.surfaces[m.to], at = new Vector3(...m.at);
    if (m.tunnel !== undefined) {
      const e = w.tunnels[m.tunnel].ends.find(e => e.s.id === m.from)!, turn = look(); aim = e.p;
      if (!until(2600, () => { turn(); travel(e.s, e.p); return w.ball.on.body === to.body && !w.ball.tube; })) return done(`${label}: tunnel did not reach ${to.body.def.id}`);
      aim = null; run = null; until(40, brake); continue;
    }
    if (m.spring !== undefined) {
      const s = w.springs[m.spring], pad = w.surfaceAt(s.body, s.p)!;
      const turn = look(); aim = s.p;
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
    until(300, () => { brake(); return ticks > 0 && Math.abs(Math.atan2(Math.sin(w.view.yaw - yaw), Math.cos(w.view.yaw - yaw))) + Math.abs(w.view.pitch - pitch) < 1e-3 && (!w.ball.on.body.def.blink || w.pulse(w.ball.on.body) > 0) && spin.every(([i, a]) => !!w.bodies[i].def.rotor!.auto || Math.abs(Math.sin((w.bodies[i].angle - a) / 2)) < 0.004); });
    let held = 0;
    if (!until(5400, () => {
      if (retreat) { yaw = m.yaw + 2.2; if (toward(here.body.toWorld(retreat, new Vector3())) < 0.2) { retreat = null; yaw = m.yaw; push.set(0, 0, 0); } }
      else if (Math.abs(Math.sin((w.view.yaw - yaw) / 2)) > 1e-3) brake();
      else travel(to, at); held = w.ball.on.body === to.body && (to.body !== here.body || w.ball.on === to) && w.ball.air < 0.05 ? held + 1 : 0; return w.falls > 0 || held > 5; /* Not only a corner on the way. */ }) || w.falls) return done(`${label}: no crossing to ${to.body.def.id}, on ${w.ball.on.body.def.id}, ${w.falls} falls`);
    run = null; retreat = null;
    if (to.crumble === undefined) until(50, brake);
  }
  run = null; clear();
  const turn = look();
  if (!until(2600, () => { turn(); travel(w.surfaceAt(w.goal.body, w.goal.p)!, w.goal.p); return w.atGoal(); })) return done('goal not reached');
  return done('');
}
