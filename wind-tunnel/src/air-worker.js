// Runs the live air away from the drawing. It rests at least 30 % of the time, so one core never sits at 100 %.
import { Air } from './lbm.js';
let air = null, rate = 1000, on = false, spare = [], last = 0, body = null, cl = 0, budget = 0;
const post = (steps, f) => { const n = air.n, b = spare.pop() || new Float32Array(n * 3); if (b.length !== n * 3) return post2(steps, f, new Float32Array(n * 3)); post2(steps, f, b); };
const post2 = (steps, f, b) => { const n = air.n; air.skin(); b.set(air.ux, 0); b.set(air.uy, n); b.set(air.rho, 2 * n); self.postMessage({ t: 'air', b, steps, f, nx: air.nx, ny: air.ny }, [b.buffer]); };
function apply() { if (!body) return; const m = body; body = null; air.setRe(m.re, m.chord, m.smag); air.setBody(m.pts, { slip: m.slip, om: m.om }); air.omT = m.om ? 3 : 0; }
let acc = 0, sum = 0, F = [0, 0, 0], sent = 0, speed = 0;
function loop() {
  const t0 = performance.now(), dt = Math.min(.1, (t0 - last) / 1000); last = t0;
  if (on && air) {
    apply(); acc = Math.min(acc + dt * rate, 260); let done = 0; const lim = t0 + 11;
    while (acc >= 10 && performance.now() < lim) { air.step(10); acc -= 10; done += 10; }
    if (acc > 120) acc = 0; // too slow for real time: the air simply runs slower
    if (done) {
      const f = air.forces(); F[0] += f.cl * done; F[1] += f.cd * done; F[2] += f.cm * done; sum += done; cl += .08 * (f.cl - cl); if (Math.abs(cl) < 8) air.relaxEdge(cl, .1);
      if (!air.ok()) { air.reset(); cl = 0; self.postMessage({ t: 'reset' }); }
      const now = performance.now(); if (now - sent > 26) { speed = sum / Math.max(1, now - sent) * 1000; sent = now; post(sum, { cl: F[0] / sum, cd: F[1] / sum, cm: F[2] / sum, speed }); sum = 0; F = [0, 0, 0]; }
    }
  }
  const used = performance.now() - t0; setTimeout(loop, Math.max(4, used * .45));
}
self.onmessage = e => { const m = e.data; if (m.t === 'init') { air = new Air(m.nx, m.ny, .1); on = true; cl = 0; } else if (m.t === 'body') body = m; else if (m.t === 'rate') rate = m.rate; else if (m.t === 'on') on = m.on; else if (m.t === 'reset') { air.reset(); cl = 0; } else if (m.t === 'back') { if (spare.length < 3) spare.push(m.b); } };
last = performance.now(); loop();
