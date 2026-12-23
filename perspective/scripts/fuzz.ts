/** Tests of the marble: the start, the stop, the edge, the fall, and then random rolling under random views. */
import { Vector3 } from 'three';
import { LEVELS } from '../src/levels/index';
import type { LevelDef } from '../src/logic/types';
import { solve } from './solver';
import { RADIUS, World } from '../src/logic/world';
import { DEG, PITCH_MAX, PITCH_MIN, viewFor } from '../src/logic/view';

let bad = 0;
const check = (name: string, ok: boolean, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${note}`); };
const plain = (bodies: LevelDef['bodies'], start: LevelDef['start']): LevelDef => ({ name: '', hint: '', help: '', view: { yaw: 0, pitch: 40 }, crossings: 1, start, goal: { body: start.body, at: start.at, face: 'x+' }, bodies });
/** One terrace alone, and two terraces at different heights of which one turns. */
const EDGE = plain([{ id: 'a', blocks: [{ x0: -8, x1: -2, z0: 2, z1: 4, y: 2 }] }, { id: 'b', blocks: [{ x0: 20, x1: 24, z0: 2, z1: 4, y: -1 }] }], { body: 'a', at: [-7, 2, 3] });
const PAIR = plain([{ id: 'a', blocks: [{ x0: -2, x1: 2, z0: -2, z1: 4, y: 4 }] }, { id: 'b', rotor: { pivot: [7, 0, -5], angle: 0 }, blocks: [{ x0: 3, x1: 11, z0: -7, z1: -3, y: 0, style: 'slab' }] }], { body: 'a', at: [0, 4, 0] });
const X = new Vector3(1, 0, 0), dt = 1 / 60;
const from = (x: number, z: number) => { const w = new World(EDGE); w.view.set(100 * DEG, 40 * DEG); w.ball.p.set(x, 2 + RADIUS, z); w.ball.v.set(0, 0, 0); return w; };
const push = (w: World, d: Vector3, s: number) => { for (let i = 0; i < s * 60; i++) w.advance(dt, d); return w; };

{ const w = push(from(-2.15, 3), new Vector3(), 4); check('a marble at rest close to the edge stays', !w.falls && w.ball.p.y > 2 && Math.abs(w.ball.p.x + 2.15) < 0.01, `x ${w.ball.p.x.toFixed(2)}`); }
{ const w = push(from(-7, 3), X, 1), x = w.ball.p.x; push(w, new Vector3(), 1); check('the marble stops soon after the key is up', w.ball.p.x - x < 0.6 && w.ball.v.length() < 0.02, `after ${(w.ball.p.x - x).toFixed(2)}`); }
{ const w = push(from(-7, 3), X, 0.3); check('the marble is fast soon after the key is down', w.ball.v.x > 3.3, `speed ${w.ball.v.x.toFixed(2)}`); }
{ const w = push(from(-2.6, 3), new Vector3(0.3, 0, 0), 1.6); check('nothing holds the marble at the edge', w.ball.p.y < 1.5, `y ${w.ball.p.y.toFixed(2)}`); }
{ const w = push(from(-5, 3), X, 1.6); const over = w.ball.p.y < 1; push(w, new Vector3(), 2.8); check('after a fall the marble returns to the start', over && w.falls === 1 && w.ball.p.distanceTo(new Vector3(-7, 2 + RADIUS, 3)) < 0.1, `over ${over}, falls ${w.falls}`); }
let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
// Any angle: wherever the eye sees a floor beyond an edge, the marble rolls on to it, and back again.
{
  let tried = 0; const miss: string[] = [];
  for (let k = 0; tried < 240 && k < 40000; k++) {
    const g = new World(PAIR), rot = g.bodies[1], yaw = (rnd() * 2 - 1) * Math.PI, pitch = (12 + rnd() * 54) * DEG, angle = rnd() * 6.3;
    rot.angle = angle; g.view.set(yaw, pitch); g.pose();
    const p = g.ports[Math.floor(rnd() * g.ports.length)], f = g.surfaces.find(f => f.body !== p.body)!, m = g.way(p, f);
    if (!m || m.margin < 0.3) continue;
    tried++;
    for (const back of [false, true]) {
      const w = new World(PAIR); w.bodies[1].angle = angle; w.view.set(yaw, pitch); w.pose();
      const q = w.ports[p.id], to = w.surfaces[f.id], d = q.worldOut.clone(), e = m.e.clone(), start = back ? w.seen(to, e.clone().addScaledVector(d, 0.8)) : e.clone().addScaledVector(d, -1.3);
      w.ball.p.copy(start).y += RADIUS; w.ball.v.copy(d).multiplyScalar(back ? -2.6 : 1.5); w.ball.on = back ? to : q.surface; w.ball.high = start.y; w.refresh();
      if (back) d.negate();
      let jump = 0;
      for (let i = 0; i < 75 && w.ball.on.body === (back ? to : q.surface).body; i++) { const a = w.ball.p.clone(), s = w.ball.v.length(); w.advance(dt, d); jump = Math.max(jump, w.view.screenDistance(a, w.ball.p) - Math.max(s, w.ball.v.length()) * dt); }
      if (w.ball.on.body === (back ? to : q.surface).body || jump > 0.03) miss.push(`${back ? 'back' : 'over'} yaw ${(yaw / DEG).toFixed(0)} pitch ${(pitch / DEG).toFixed(0)} angle ${(angle / DEG).toFixed(0)} margin ${m.margin.toFixed(2)} jump ${jump.toFixed(3)}${w.ball.lost || w.falls ? ' fell' : ''}`);
    }
  }
  check(`${tried} overlaps at random angles can be crossed in both directions`, miss.length === 0, `${miss.length} of ${tried * 2} failed ${miss.slice(0, 6).join('; ')}`);
}

const only = process.argv.map(Number).filter(n => n > 0 && n < 99);
let crossed = 0, falls = 0;
for (const [n, def] of LEVELS.entries()) {
  if (only.length && !only.includes(n + 1)) continue;
  let worst = 0, c = 0, f = 0;
  // Ways that the solver knows, with every disc, as pairs of buildings. Anything else would be a shortcut.
  const strip = (s: string) => s.replace(/\d+$/, ''), ways = new Set([...(solve(def)?.edges ?? []), ...(def.bodies.some(b => b.pan) ? solve(def, { hasty: true })?.edges ?? [] : [])].flatMap(e => { const [x, y] = e.split(/[-=]>/).map(strip); return e.includes('=>') ? [`${x}${y}`] : [`${x}${y}`, `${y}${x}`]; })), odd = new Set<string>();
  for (let run = 0; run < 16; run++) {
    const w = new World(def), a = new Vector3(), d = new Vector3();
    let heading = rnd() * 7;
    for (let k = 0; k < 1200; k++) {
      if (k % 120 === 0) {
        // Look near a real solution, off by up to 3 degrees, so that most crossings have an offset.
        const mine = w.ports.filter(p => p.body === w.ball.on.body), others = w.ports.filter(p => p.body !== w.ball.on.body);
        const p = mine[Math.floor(rnd() * mine.length)], q = others[Math.floor(rnd() * others.length)], [h, l] = p.worldMid.y > q.worldMid.y ? [p, q] : [q, p], v = viewFor(h.worldMid, l.worldMid);
        w.view.set(v.yaw + (rnd() - 0.5) * 0.1, Math.min(PITCH_MAX, Math.max(PITCH_MIN, v.pitch + (rnd() - 0.5) * 0.1)));
        heading = Math.atan2(p.worldMid.x + p.worldOut.x * 2 - w.ball.p.x, p.worldMid.z + p.worldOut.z * 2 - w.ball.p.z);
      }
      if (k % 300 === 0) for (const b of w.bodies) if (b.def.rotor) b.spin = (rnd() - 0.5) * 6;
      if (k % 17 === 0) heading += (rnd() - 0.5) * 0.9;
      a.copy(w.ball.p); const body = w.ball.on.body, was = w.falls, speed = w.ball.v.length(), still = w.bodies.every(b => b.scatter === 0 || b.scatter === 1) && !w.ball.tube && w.bumpers.every(b => b.kick < 0.02);
      w.advance(dt, d.set(Math.sin(heading), 0, Math.cos(heading)));
      if (w.falls !== was) { f++; continue; }
      if (w.ball.on.body !== body) { c++; const k = body.def.id + w.ball.on.body.def.id; if (!ways.has(k)) odd.add(k); }
      if (!Number.isFinite(w.ball.p.x + w.ball.p.y + w.ball.p.z)) { bad++; console.log('lost its place', n + 1); break; }
      // The first moments after the test has thrown the view round do not count.
      if (k % 120 < 12) continue;
      const jump = w.view.screenDistance(a, w.ball.p) - Math.max(speed, w.ball.v.length()) * dt;
      if (still && !w.ball.tube && w.bumpers.every(b => b.kick < 0.02) && !w.bodies.some(b => b.def.drift || b.def.pan || b.def.rotor?.auto || (b.lift > 0 && b.lift < 1))) { worst = Math.max(worst, jump); if (jump > 0.07) { bad++; console.log(`jump ${jump.toFixed(3)} in level ${n + 1} at step ${k}, on ${w.ball.on.body.def.id}, knock ${w.knock.toFixed(1)}, links ${w.links.length}, scatter ${w.ball.on.body.scatter}, air ${w.ball.air.toFixed(2)}`); break; } }
    }
  }
  crossed += c; falls += f;
  console.log(`     ${n + 1}. ${def.name}: ${c} crossings, ${f} falls, largest jump ${worst.toFixed(3)}${odd.size ? `  UNKNOWN WAYS: ${[...odd].join(' ')}` : ''}`);
  if (odd.size) bad++;
}
console.log(`${crossed} crossings, ${falls} falls, ${bad} faults`);
process.exit(bad ? 1 : 0);
