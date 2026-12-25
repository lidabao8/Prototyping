// The test pilot flies every job with good and bad shapes. node tools/jobs-check.mjs [job] [shape...]
import { JOBS } from '../src/jobs.js';
import { Run } from '../src/run.js';
import { naca, START, plate } from '../src/shapes.js';
const good = { first: ['4412', '6409'], gorge: ['4412', '4415'], mail: ['2412', '4412'], short: ['4415', '4418'], race: ['1408', '0009'], freight: ['4415', '2415'], gusts: ['4415', '2415'], gnat: ['plate'], mars: ['plate5', '6406'], crossing: ['4412', '2415', '4415'], loop: ['0012', '0015'] };
const bad = { first: ['plank', '0012'], gorge: ['brick', '0012'], mail: ['brick'], short: ['0012', '1408'], race: ['4421', '6412'], freight: ['0013'], gusts: ['1410'], gnat: ['4412', '4421'], mars: ['0012'], crossing: ['0012', '4421'], loop: ['4412'] };
const get = s => s === 'plate' ? plate(.06, .4, .035) : s === 'plate5' ? plate(.05, .4, .055) : START[s] ? START[s]() : naca(s, 60);
const only = process.argv[2], sh = process.argv.slice(3);
for (const j of JOBS) { if (j.kind !== 'fly' || only && only !== j.id) continue;
  for (const [k, l] of sh.length ? [['?', sh]] : [['good', good[j.id]], ['bad', bad[j.id]]]) for (const s of l || []) {
    const t0 = performance.now(), r = new Run(j, get(s), { auto: true }), t1 = performance.now(); let n = 0; const log = []; while (!r.done && n++ < 120 * 900) { r.step(1 / 120); if (process.env.LOG && n % (+process.env.LOG) === 0) { const f = r.f; console.log(f.t.toFixed(1), 'x', f.x.toFixed(1), 'h', f.height.toFixed(2), 'z', f.z.toFixed(1), 'V', f.V.toFixed(1), 'al', (f.al / .01745).toFixed(1), 'ga', (f.ga / .01745).toFixed(1), 'th', (f.th / .01745).toFixed(1), 'thr', f.thr.toFixed(2), 'el', f.el.toFixed(2), 'cl', f.co.cl.toFixed(2), 'w', f.co.w.toFixed(2), 'g', f.gn.toFixed(1), 'fuel', f.fuel.toFixed(1)); } }
    const q = r.r; console.log(j.id.padEnd(9), k.padEnd(5), s.padEnd(7), r.ok ? 'PASS' : 'fail', r.marks.map(m => m ? 'o' : '.').join(''), 'x', q.x.toFixed(0), 't', q.t.toFixed(1), 'sink', q.sink.toFixed(1), 'off', q.off > 1e8 ? '-' : q.off.toFixed(0), 'roll', q.roll > 1e8 ? '-' : q.roll.toFixed(0), 'stalls', q.stalls, 'g', q.g.toFixed(1), 'fuel', q.fuel.toFixed(1), 'gates', q.gates, 'a900', (q.at900 || 0).toFixed(0), r.why || '', 'clmax', r.f.polars[0].clmax.toFixed(2), '@', (r.f.polars[0].stall * 57.3).toFixed(0), (t1 - t0).toFixed(0) + 'ms'); } }
