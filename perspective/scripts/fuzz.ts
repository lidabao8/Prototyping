/** Random walking under random views. The walker must stay on stone and never jump on the screen. */
import { Vector3 } from 'three';
import { LEVELS } from '../src/levels/index';
import { heightAt, World } from '../src/logic/world';
import { PITCH_MAX, PITCH_MIN, viewFor } from '../src/logic/view';

let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
let bad = 0, total = 0, offset = 0;
for (const [n, def] of LEVELS.entries()) {
  let crossed = 0, worst = 0;
  for (let run = 0; run < 60; run++) {
    const w = new World(def), a = new Vector3(), b = new Vector3(), d = new Vector3();
    let heading = rnd() * 7;
    for (let k = 0; k < 900; k++) {
      const place = w.place;
      if (k % 90 === 0 && place.kind === 'surface') {
        // Look near a real solution, off by up to 3 degrees, so that most crossings have an offset.
        const mine = w.ports.filter(p => p.surface.body === place.surface.body), others = w.ports.filter(p => p.surface.body !== place.surface.body);
        const p = mine[Math.floor(rnd() * mine.length)], q = others[Math.floor(rnd() * others.length)];
        if (p && q) {
          const [h, l] = p.worldMid.y > q.worldMid.y ? [p, q] : [q, p], v = viewFor(h.worldMid, l.worldMid);
          w.view.set(v.yaw + (rnd() - 0.5) * 0.1, Math.min(PITCH_MAX, Math.max(PITCH_MIN, v.pitch + (rnd() - 0.5) * 0.1)));
          const here = w.worldPosition(a); heading = Math.atan2(p.worldMid.x + p.worldOut.x * 2 - here.x, p.worldMid.z + p.worldOut.z * 2 - here.z);
        }
      }
      if (k % 17 === 0) heading += (rnd() - 0.5) * 0.9;
      const drift = w.bodies.some(x => x.def.drift || x.def.lift);
      if (!drift) w.advance(1 / 60); else w.refresh();
      const from = w.place; w.worldPosition(a);
      w.walk(d.set(Math.sin(heading), 0, Math.cos(heading)).multiplyScalar(2.7 / 60)); w.settle(1 / 60, false);
      const jump = w.view.screenDistance(a, w.worldPosition(b));
      worst = Math.max(worst, jump);
      if (from.kind === 'surface' && w.place.kind === 'surface' && from.surface.body !== w.place.surface.body) crossed++;
      if (from.kind === 'gap' && w.place.kind === 'surface') { crossed++; offset++; }
      const p = w.place;
      if (p.kind === 'surface') {
        const s = p.surface, e = 1e-3;
        if (p.p.x < s.x0 - e || p.p.x > s.x1 + e || p.p.z < s.z0 - e || p.p.z > s.z1 + e || Math.abs(heightAt(s, p.p.x, p.p.z) - p.p.y) > e) { bad++; console.log('off the stone', n + 1, p.p); break; }
      }
      if (jump > 0.12) { bad++; console.log(`jump ${jump.toFixed(3)} in level ${n + 1}, ${from.kind} to ${w.place.kind}`); break; }
    }
  }
  total += crossed;
  console.log(`${n + 1}. ${def.name}: ${crossed} crossings, largest step ${worst.toFixed(3)}`);
}
console.log(`${total} crossings, ${offset} of them over a visible offset, ${bad} faults`);
process.exit(bad ? 1 : 0);
