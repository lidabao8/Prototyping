/** Tests of the marble: the kerb, the fall, the step, and then random rolling under random views. */
import { Vector3 } from 'three';
import { LEVELS } from '../src/levels/index';
import { RADIUS, World } from '../src/logic/world';
import { DEG, PITCH_MAX, PITCH_MIN, viewFor } from '../src/logic/view';

let bad = 0;
const check = (name: string, ok: boolean, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${note}`); };
const X = new Vector3(1, 0, 0), dt = 1 / 60;
const from = (x: number, z: number) => { const w = new World(LEVELS[0]); w.view.set(100 * DEG, 40 * DEG); w.ball.p.set(x, 2 + RADIUS, z); w.ball.v.set(0, 0, 0); return w; };
const push = (w: World, d: Vector3, s: number) => { for (let i = 0; i < s * 60; i++) w.advance(dt, d); return w; };

{ const w = push(from(-2.45, 3), X, 4); check('a marble at rest by the kerb stays, even when pushed', !w.falls && w.ball.p.y > 2, `x ${w.ball.p.x.toFixed(2)}`); }
{ const w = push(from(-3.2, 3), new Vector3(0.45, 0, 0), 4); check('a slow marble stays', !w.falls && w.ball.p.y > 2, `x ${w.ball.p.x.toFixed(2)}`); }
{ const w = push(from(-4, 2.6), new Vector3(0.94, 0, -0.34), 1.0); check('a glancing touch of the long side stays', w.ball.p.z > 2 && !w.falls, `z ${w.ball.p.z.toFixed(2)}`); }
{ const w = push(from(-5, 3), X, 1.8); const over = w.ball.p.y < 1; push(w, new Vector3(), 2.6); check('a run-up goes over the edge, and the marble returns to the start', over && w.falls === 1 && w.ball.p.distanceTo(new Vector3(-7, 2 + RADIUS, 3)) < 0.1, `over ${over}, falls ${w.falls}, x ${w.ball.p.x.toFixed(2)} y ${w.ball.p.y.toFixed(2)}`); }
// The same run at the far tower, with the view more and more wrong. `off` is the visible height of the step.
{
  const g = new World(LEVELS[0]), a = g.ports.find(p => p.body.def.id === 'a' && p.out.x > 0)!, b = g.ports.find(p => p.body.def.id === 'b' && p.out.x < 0)!, v = viewFor(a.worldMid, b.worldMid), out: string[] = [];
  for (const deg of [-7, -5, -3, -1.5, 0, 1.5, 3, 5, 7]) {
    const w = from(-3.8, 3); w.view.set(v.yaw, v.pitch + deg * DEG); w.refresh();
    const l = w.linkBetween(a, b), step = l ? w.shift(w.ports[a.id], w.ports[b.id]).y + w.ports[b.id].worldMid.y - 2 : NaN;
    for (let i = 0; i < 80 && w.ball.on.body.def.id === 'a' && !w.falls; i++) w.advance(dt, X);
    const end = w.ball.on.body.def.id === 'b' ? 'crossed' : w.ball.p.y > 2 ? 'stopped' : 'fell';
    out.push(`${deg}: step ${step.toFixed(2)} ${end}`);
    if (deg === 0) check('an exact view lets the marble cross', end === 'crossed');
    if (step > 0.2) check(`a step up of ${step.toFixed(2)} stops the marble`, end !== 'crossed');
  }
  console.log('     ' + out.join(', '));
}

let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
let crossed = 0, falls = 0;
for (const [n, def] of LEVELS.entries()) {
  let worst = 0, c = 0, f = 0;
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
      if (k % 17 === 0) heading += (rnd() - 0.5) * 0.9;
      a.copy(w.ball.p); const body = w.ball.on.body, was = w.falls, speed = w.ball.v.length(), still = w.bodies.every(b => b.scatter === 0 || b.scatter === 1);
      w.advance(dt, d.set(Math.sin(heading), 0, Math.cos(heading)));
      if (w.falls !== was) { f++; continue; }
      if (w.ball.on.body !== body) c++;
      if (!Number.isFinite(w.ball.p.x + w.ball.p.y + w.ball.p.z)) { bad++; console.log('lost its place', n + 1); break; }
      // The first moments after the test has thrown the view round do not count.
      if (k % 120 < 12) continue;
      const jump = w.view.screenDistance(a, w.ball.p) - Math.max(speed, w.ball.v.length()) * dt;
      if (still && !w.bodies.some(b => b.def.drift || (b.lift > 0 && b.lift < 1))) { worst = Math.max(worst, jump); if (jump > 0.05) { bad++; console.log(`jump ${jump.toFixed(3)} in level ${n + 1} at step ${k}, on ${w.ball.on.body.def.id}, knock ${w.knock.toFixed(1)}, links ${w.links.length}, scatter ${w.ball.on.body.scatter}, air ${w.ball.air.toFixed(2)}`); break; } }
    }
  }
  crossed += c; falls += f;
  console.log(`     ${n + 1}. ${def.name}: ${c} crossings, ${f} falls, largest jump ${worst.toFixed(3)}`);
}
console.log(`${crossed} crossings, ${falls} falls, ${bad} faults`);
process.exit(bad ? 1 : 0);
