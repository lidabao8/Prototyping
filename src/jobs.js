// Contracts and ship upgrades. Pure data and rules: main.js runs them, ui.js shows them.
import { SECTORS, DIFFICULTY } from './sectors.js';
import { rng } from './noise.js';

export const COST = [400, 900, 1800];
export const UPGRADES = {
  tank: { name: 'Energy tank', max: 3, note: l => `The tank lasts ${l * 20}% longer.`, next: 'Each level makes a full tank last 20% longer.' },
  rcs: { name: 'RCS jets', max: 3, note: l => `Slides and turns are ${l * 14}% stronger.`, next: 'Each level makes slides and turns 14% stronger.' },
  engine: { name: 'Main engine', max: 3, note: l => `Speed and thrust are up ${l * 6}%.`, next: 'Each level adds 6% speed and thrust. A faster ship needs earlier turns.' },
  hull: { name: 'Hull armor', max: 2, note: l => `Hits do ${l * 18}% less damage.`, next: 'Each level lowers the damage of a hit by 18%.' },
  ammo: { name: 'Ammunition rack', max: 2, note: l => `A load of shells lasts ${l * 25}% longer.`, next: 'Each level makes a load of orange shells last 25% longer.' },
  decoy: { name: 'Decoy launcher', max: 2, note: l => `You start a pursuit with ${2 + l} decoys.`, next: 'Each level adds one decoy for the pursuit.' },
  rail: { name: 'Railgun capacitor', max: 2, note: l => `A railgun shot costs ${l * 25}% less energy and cools ${l * 20}% faster.`, next: 'Each level saves 25% of the energy of a shot and cools the railgun 20% faster.' },
  magnet: { name: 'Cell collector', max: 3, note: l => `Pulls in cells from ${51 + l * 18} m.`, next: 'Each level pulls in cells from 18 m farther away.' },
};
export const PAINTS = { Grey: 0xffffff, Rust: 0xe08a62, Navy: 0x8e9fc0, Olive: 0xa7b078, Black: 0x5a5d63, Bone: 0xfff0cf, Red: 0xd4483a, Teal: 0x5fa8a2, Sand: 0xdcb983, Plum: 0x8d6a92 };
// Color of the engine flame: red, green, blue, and how much it replaces the blue
export const FLAMES = { Blue: [0, 0, 0, 0], White: [1, 0.96, 0.9, 1], Violet: [0.6, 0.34, 1, 1], Green: [0.3, 1, 0.55, 1], Gold: [1, 0.62, 0.2, 1] }, FLAME_COST = 400;
export const PAINT_COST = 250;
export function stats(rec, stock) {
  const u = stock ? {} : rec.up || {}, l = k => u[k] || 0;
  return { drain: 1 / (1 + 0.2 * l('tank')), rcs: 1 + 0.14 * l('rcs'), engine: 1 + 0.06 * l('engine'), armor: 1 - 0.18 * l('hull'), rail: 1 - 0.25 * l('rail'), railT: 1 - 0.2 * l('rail'), ammo: 1 + 0.25 * l('ammo'), decoys: 2 + l('decoy'), reach: 17 + 6 * l('magnet') };
}

const TYPES = {
  salvage: { name: 'Black boxes', base: 520, what: s => `Three black boxes drift near the lane in ${at(s)}. Fly close to each one.` },
  survey: { name: 'Deep survey', base: 760, what: s => `Two survey beacons are far outside the lane in ${at(s)}. There are no cells there, so plan your energy.` },
  haul: { name: 'Rescue pod', base: 700, what: s => `Slow to less than 180 m/s, clamp a rescue pod, and carry it to the relay. The ship is heavier with the pod.`, where: 1 },
  courier: { name: 'Courier', base: 460, what: (s, j) => `Reach the relay at the end of ${at(s)} in ${j.time} seconds.` },
  clean: { name: 'Fragile cargo', base: 600, what: s => `Reach the relay at the end of ${at(s)} without one hull hit.` },
  race: { name: 'Race', base: 640, what: s => `Three rival ships start with you. Be first at the relay at the end of ${at(s)}.` },
};
const at = s => { const n = SECTORS[s].name; return /^The /.test(n) ? 't' + n.slice(1) : n === 'Moonfall' ? n : 'the ' + n[0].toLowerCase() + n.slice(1); };
export const describe = j => TYPES[j.type].what(j.sector, j);
// Three offers, always of different types, only in sectors that the pilot has reached
export function offers(rec) {
  const r = rng(9176 + (rec.jobSeed || 0) * 7919), T = Object.keys(TYPES), out = [], hard = DIFFICULTY[rec.diff];
  while (out.length < 3) {
    const type = T.splice(r() * T.length | 0, 1)[0], sector = out.length === 0 ? rec.sector : r() * (rec.sector + 1) | 0, S = SECTORS[sector];
    out.push({ type, sector, name: TYPES[type].name, time: Math.round(S.len / (S.speed * hard.speed * 1.16)), pay: Math.round(TYPES[type].base * (1 + 0.35 * sector) * hard.score / 10) * 10, id: `${rec.jobSeed || 0}-${out.length}` });
  }
  return out;
}
export const today = () => new Date().toISOString().slice(0, 10);
export const dayName = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
export const daySeed = d => { let h = 2166136261; for (const c of 'roche' + d) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
