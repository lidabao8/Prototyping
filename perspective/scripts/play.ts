/** Finishes every level with the real physics, from the solver's plan. Usage: npm run play */
import { readFileSync } from 'node:fs';
import { LEVELS } from '../src/levels/index';
import { play, type Step } from './bot';

const plans = JSON.parse(readFileSync('scripts/plan.json', 'utf8')) as Step[][];
let bad = 0;
for (const [i, def] of LEVELS.entries()) {
  const r = play(def, plans[i]);
  if (!r.ok || r.worst > 0.03) bad++;
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${i + 1}. ${def.name}: ${r.seconds.toFixed(0)} s, ${r.falls} falls, largest jump on screen ${r.worst.toFixed(4)} ${r.why}`);
}
process.exit(bad ? 1 : 0);
