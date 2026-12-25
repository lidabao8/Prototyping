// Copies the icons that the game uses from game-icons (CC BY 3.0) into src/icons.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { POWERS, TABS } from '../src/powers.js';
import { PRESETS, SPECIES } from '../src/data.js';
const { icons } = JSON.parse(readFileSync(new URL('../node_modules/@iconify-json/game-icons/icons.json', import.meta.url)));
const want = new Set([...POWERS.map((p) => p.icon), ...TABS.map((t) => t[2]), ...Object.values(PRESETS).map((p) => p.icon), ...Object.values(SPECIES).map((s) => s.icon), 'pause-button', 'play-button', 'fast-forward-button', 'scales', 'scroll-unfurled', 'cog', 'save', 'cancel', 'perspective-dice-six-faces-random', 'spaceship', 'crossed-swords', 'person', 'crown', 'family-tree', 'globe', 'striped-sun', 'histogram', 'hourglass', 'family-house', 'cargo-ship', 'magnifying-glass']);
const out = {}, miss = []; for (const k of want) icons[k] ? (out[k] = icons[k].body.replace(/fill="currentColor"/g, '')) : miss.push(k);
if (miss.length) { console.error('missing:', miss.join(' ')); const all = Object.keys(icons); for (const m of miss) console.error(m, '->', all.filter((k) => m.split('-').some((w) => w.length > 3 && k.includes(w))).slice(0, 18).join(' ')); process.exit(1); }
writeFileSync(new URL('../src/icons.js', import.meta.url), '// Made by tools/icons.mjs from game-icons.net, CC BY 3.0\nexport default ' + JSON.stringify(out) + ';\n'); console.log(want.size, 'icons');
