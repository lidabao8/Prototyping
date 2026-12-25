// Runs the worker's own code with a stand-in for the browser, and checks what it sends back and how long it rests.
import { naca } from '../src/shapes.js';
let got = 0, steps = 0, last = null; globalThis.self = { postMessage(m) { if (m.t === 'air') { got++; steps += m.steps; last = m; self.onmessage({ data: { t: 'back', b: m.b } }); } else console.log(m); } };
await import('../src/air-worker.js'); const send = data => self.onmessage({ data });
for (const [nx, ny, c] of [[288, 144, 48], [384, 192, 64], [512, 256, 86]]) {
  send({ t: 'init', nx, ny }); const p = naca('4412', 60), f = new Float32Array(p.length * 2); p.forEach(([x, y], i) => { f[2 * i] = nx * .3 + (x - .25) * c; f[2 * i + 1] = ny / 2 + .4 + y * c; });
  send({ t: 'body', pts: f, slip: new Float32Array(p.length).fill(1), om: 0, re: 4000, chord: c, smag: .1 }); send({ t: 'rate', rate: 1000 }); got = steps = 0; const t0 = performance.now(), u0 = process.cpuUsage().user; await new Promise(r => setTimeout(r, 4000)); const dt = (performance.now() - t0) / 1000, u = (process.cpuUsage().user - u0) / 1e6;
  console.log(`${nx} by ${ny}: ${(got / dt).toFixed(0)} pictures a second, ${(steps / dt).toFixed(0)} steps a second, ${(100 * u / dt).toFixed(0)} % of one core, lift ${last?.f.cl.toFixed(2)}, sound ${last.b.length === nx * ny * 3 && last.b.every(Number.isFinite)}`);
}
process.exit(0);
