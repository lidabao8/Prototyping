// Pilot record: totals over all runs, and milestones that pay credits once.
export const STATS = [['runs', 'Runs'], ['km', 'Distance', ' km'], ['time', 'Flight time', ' min'], ['cells', 'Energy cells'], ['passes', 'Close passes'], ['rocks', 'Rocks shot'], ['broke', 'Rocks broken by impact'], ['missiles', 'Missiles shot'], ['dodged', 'Missiles dodged'], ['shaken', 'Hunters shaken off'], ['flares', 'Solar flares sheltered'], ['storms', 'Storms without damage'], ['kills', 'Hunters destroyed'], ['saved', 'Freighters delivered'], ['salvage', 'Salvage collected'], ['tricks', 'Maneuvers']];
// What one run adds to the totals
export const part = r => { const o = r.o; return { runs: 1, km: Math.max(0, r.far - r.d0) * 0.003, time: r.t / 60, cells: r.cells, passes: r.passes, rocks: o.hunt ? 0 : r.shot || 0, broke: r.broke || 0, missiles: o.hunt ? r.shot || 0 : 0, dodged: r.dodged || 0, shaken: r.shaken || 0, flares: r.flares || 0, storms: r.storms || 0, kills: r.kills || 0, saved: r.saved || 0, salvage: r.salvage || 0, tricks: r.tricks || 0 }; };
export const total = (rec, r) => { const t = {}, q = r && !r.tallied ? part(r) : {}; for (const [k] of STATS) t[k] = (rec.st[k] || 0) + (q[k] || 0); t.sector = rec.sector; t.top = Math.max(rec.st.top || 0, r?.top * 3 || 0); t.chain = Math.max(rec.st.chain || 0, r?.bestChain || 0); t.medals = Object.values(rec.trial).filter(x => x.m).length; t.gold = Object.values(rec.trial).filter(x => x.m === 3).length; t.school = rec.st.school || 0; t.perfect = Object.values(rec.escort).filter(x => x > 94).length; t.night = rec.st.night || (r && !r.over && r.mods.night && (r.far - r.d0) * 0.003 > 10 ? 1 : 0); return t; };
// id, name, what to do, credits, value to reach, total that counts
export const MILES = [
  ['school', 'Licensed', 'Complete the flight school.', 150, 1, 'school'],
  ['pass1', 'Paint scraper', 'Fly 25 close passes.', 100, 25, 'passes'], ['pass2', 'Hair\'s breadth', 'Fly 250 close passes.', 500, 250, 'passes'],
  ['chain', 'Unbroken', 'Reach the ×8 multiplier.', 200, 8, 'chain'],
  ['far1', 'Shipyard visitor', 'Reach the shoals.', 100, 1, 'sector'], ['far2', 'Ice pilot', 'Reach the ice veil.', 300, 3, 'sector'], ['far3', 'At the limit', 'Reach the last sector.', 800, 5, 'sector'],
  ['km', 'Long hauler', 'Fly 250 km in total.', 400, 250, 'km'], ['fast', 'Redline', 'Reach 480 m/s.', 250, 480, 'top'],
  ['shot1', 'Gunner', 'Shoot 50 rocks.', 150, 50, 'rocks'], ['shot2', 'Quarry', 'Shoot 500 rocks.', 600, 500, 'rocks'], ['ram', 'Battering ram', 'Break 20 rocks with the hull.', 200, 20, 'broke'],
  ['mis1', 'Point defense', 'Shoot 25 missiles.', 250, 25, 'missiles'], ['dodge', 'Slippery', 'Dodge 15 missiles.', 300, 15, 'dodged'], ['shake1', 'Clean escape', 'Shake off a hunter.', 300, 1, 'shaken'], ['shake2', 'Ghost', 'Shake off 10 hunters.', 900, 10, 'shaken'],
  ['kill1', 'Turnabout', 'Destroy a hunter with the railgun.', 400, 1, 'kills'], ['kill2', 'Wolf hunter', 'Destroy 10 hunters.', 1200, 10, 'kills'],
  ['save1', 'Safe conduct', 'Deliver a freighter.', 200, 1, 'saved'], ['save2', 'Not a scratch', 'Deliver a freighter with 95% hull or more.', 500, 1, 'perfect'],
  ['storm', 'Weathered', 'Fly through 3 debris storms without damage.', 400, 3, 'storms'], ['salv', 'Finders keepers', 'Collect 15 salvage crates.', 250, 15, 'salvage'], ['trick', 'Show-off', 'Do 40 maneuvers.', 300, 40, 'tricks'], ['night', 'Night flight', 'Fly 10 km on the dark side in one custom flight.', 300, 1, 'night'],
  ['flare', 'In the shade', 'Shelter from 3 solar flares.', 250, 3, 'flares'], ['medal', 'On the clock', 'Get a medal in each of the six time trials.', 600, 6, 'medals'], ['gold', 'Course record', 'Get three gold medals.', 900, 3, 'gold'],
];
// The rank follows from the number of milestones
export const RANKS = [[0, 'Cadet'], [2, 'Pilot'], [5, 'First pilot'], [9, 'Captain'], [14, 'Commander'], [20, 'Commodore'], [27, 'Legend']];
export const rank = rec => { const n = Object.keys(rec.ms).length; return RANKS.filter(r => r[0] <= n).pop()[1]; };
// New milestones since the last look; marks them and pays
export function award(rec, r) { const t = total(rec, r), out = []; for (const [id, name, , pay, goal, k] of MILES) if (!rec.ms[id] && t[k] >= goal) { rec.ms[id] = 1; rec.cr += pay; out.push([name, pay]); } return out; }
export function tally(rec, r) { if (r.tallied || r.o.school) return; const t = total(rec, r); r.tallied = true; for (const [k] of STATS) rec.st[k] = Math.round(t[k] * 100) / 100; rec.st.top = Math.round(t.top); rec.st.chain = t.chain; if (t.night || r.mods.night && (r.far - r.d0) * 0.003 > 10) rec.st.night = 1; }
