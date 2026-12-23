/** Proves that every level can be finished, that no way is shorter than intended, and that no part can be left out. */
import { writeFileSync } from 'node:fs';
import { LEVELS } from '../src/levels/index';
import { resting } from './design';
import { last, solve, type Move } from './solver';

const verbose = process.argv.includes('-v'), fine = process.argv.includes('--fine') ? 'fine' as const : false, only = process.argv.map(Number).filter(n => n > 0 && n < 99);
const plans: Move[][] = [];
let failed = false;
for (const [n, def] of LEVELS.entries()) {
  if (only.length && !only.includes(n + 1)) { plans.push([]); continue; }
  const s = solve(def, {}, fine), idle: string[] = [];
  if (s) {
    if (def.pads?.length && solve(def, { pads: true }, fine)) idle.push('discs');
    if (def.springs?.length && solve(def, { springs: true }, fine)) idle.push('springs');
    if (def.tunnels?.length && solve(def, { tunnels: true }, fine)) idle.push('tunnels');
    if (def.switches?.length && solve(def, { switches: true }, fine)) idle.push('switches');
    if (resting(def) && solve(resting(def)!, {}, fine)) idle.push('weights');
    for (const b of def.bodies) if (b.id !== def.start.body && b.id !== def.goal.body && !def.pads?.some(p => p.body === b.id) && !def.lights?.some(p => p.body === b.id) && !def.switches?.some(p => p.body === b.id)) if (solve(def, { bodies: [b.id] }, fine)) idle.push(b.id);
  }
  const hasty = s && def.bodies.some(b => b.pan) ? solve(def, { hasty: true }, fine) : null;
  const short = s && Math.min(s.crossings, hasty?.crossings ?? 99) < def.crossings;
  if (!s || short || idle.length) failed = true;
  plans.push(s?.moves ?? []);
  console.log(`${!s ? 'FAIL' : short ? 'EASY' : idle.length ? 'IDLE' : 'ok  '} ${n + 1}. ${def.name} (${def.crossings}): ${s ? `${s.crossings}: ${s.path.join('  ')}` : `no route, reached ${last.reached.join(' ')}`}${idle.length ? `  NOT NEEDED: ${idle.join(', ')}` : ''}`);
  if (verbose) console.log('       ', (s ?? last).edges.join(' '));
}
if (process.argv.includes('--plan')) writeFileSync('scripts/plan.json', JSON.stringify(plans));
if (failed) process.exit(1);
