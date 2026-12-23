/** Proves and plays every puzzle of the pool, and writes src/levels/extra.ts. Usage: npm run extra */
import { readFileSync, writeFileSync } from 'node:fs';
import type { LevelDef } from '../src/logic/types';
import { idle } from './design';
import { guideTo, text } from './cues';
import { solve } from './solver';

const pool = JSON.parse(readFileSync('scripts/pool.json', 'utf8')) as LevelDef[];
const all = pool.map((def, i) => {
  const s = solve(def);
  if (!s || s.crossings !== def.crossings || idle(def, false).length) throw new Error(`Puzzle ${i + 1} is not proven.`);
  return { ...guideTo(def, s.moves), def: { ...def, name: '', hint: '', help: '' } };
}).sort((a, b) => a.def.crossings - b.def.crossings || a.par - b.par);
writeFileSync('src/levels/extra.ts', `import type { Guide, LevelDef } from '../logic/types';\n\n/** Written by \`npm run extra\`. Do not edit. */\nexport const EXTRA: (Guide & { def: LevelDef })[] = [${all.map(g => `\n  ${text(g)},`).join('')}\n];\n`);
console.log(`${all.length} puzzles, ${all[0].def.crossings} to ${all.at(-1)!.def.crossings} crossings`);
