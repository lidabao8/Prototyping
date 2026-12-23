/** Writes src/levels/guide.ts: the shortest way through each level for the "Show me" hint, and the time for the third star. Usage: npm run guide */
import { readFileSync, writeFileSync } from 'node:fs';
import { LEVELS } from '../src/levels/index';
import { guideTo, text } from './cues';
import type { Move } from './solver';

const plans = JSON.parse(readFileSync('scripts/plan.json', 'utf8')) as Move[][], all = LEVELS.map((def, i) => guideTo(def, plans[i]));
writeFileSync('src/levels/guide.ts', `import type { Guide } from '../logic/types';\n\n/** Written by \`npm run guide\`. Do not edit. */\nexport const GUIDE: Guide[] = [${all.map(g => `\n  ${text(g)},`).join('')}\n];\n`);
console.log(all.map((g, i) => `${i + 1}: ${g.par} s, ${g.cues.length} cues`).join('\n'));
