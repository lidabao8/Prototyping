// Plays every mission several times with the scripted player. Usage: node tools/playthrough.mjs [runs] [mission] [skill] [hull]
import { Run } from '../src/sim/run.js'; import { MISSIONS, skirmish } from '../src/sim/missions.js'; import { attachBot } from './bot.mjs';
const [N = 6, only = '', skill = 1, hull = ''] = process.argv.slice(2);
const list = only.startsWith('sk:') ? [skirmish(only.split(':')[1], only.split(':')[2], 5)] : MISSIONS.filter(m => !only || only === '-' || m.id === only);
for (const m of list) {
  let win = 0; const times = [], why = {}, pk = [], seen = [];
  for (let i = 0; i < +N; i++) {
    const r = new Run(m, { seed: (m.seed || 1) + i * 101, skill: { 0: 0.6, 1: 0.85, 2: 1.3 }[skill], hpScale: { 0: 3.6, 1: 2.4, 2: 1.35 }[skill], hull: hull || (m.recommend) || 'wick', fittings: kit(MISSIONS.indexOf(m)) }); attachBot(r);
    const ctx = r.world; let c = 0;
    while (r.state === 'play' && ctx.t < 1200) { r.step(); ctx.events.length = 0; if (++c % 600 === 0 && !Number.isFinite(r.player.T + r.player.x)) throw new Error('NaN'); }
    if (r.state === 'win') win++; else { const k = r.state === 'play' ? 'timeout: ' + r.objectives.filter(o => o.state === 'open').map(o => o.id) : r.reason; why[k] = (why[k] || 0) + 1; }
    times.push(ctx.t | 0); pk.push(r.player.stats.peakT | 0); seen.push(r.seenTime | 0);
  }
  console.log(m.id.padEnd(9), `${win}/${N}`, 't', times.join(','), 'peak', pk.join(','), 'seen', seen.join(','), JSON.stringify(why), r_wave(m));
}
// A player at this point of the campaign can afford about this much.
function kit(i) { return i < 0 ? [] : ['fins', 'plate', 'rails'].slice(0, i < 2 ? 0 : i < 4 ? 1 : i < 6 ? 2 : 3); }
function r_wave() { return ''; }
