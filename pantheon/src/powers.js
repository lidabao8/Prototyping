// What a god can do. "paint" powers work while the pointer is down; "click" powers work once; "two" powers need two targets.
import { rand, range, pick, clamp, topo, disk, arc, norm, add, randDir, perp, smooth, len, dist } from './math.js';
import { GOO, UNDEAD, HIVE, DEMON, FIRST_WILD, SPECIES } from './data.js';
import { at, isSea, solid, bodyPos, toWorld, orbitR } from './bodies.js';
import { nat, civ, log, settle, revolt, declareWar, endWar, ally, shift, atWar, newFaith, citiesOf } from './nations.js';
import { spawnShip, pirates } from './ships.js';
import { add_, strike, wild, beast, meteor, destroy, blast } from './ents.js';

export const TABS = [['look', 'Look', 'magnifying-glass'], ['land', 'Land', 'mountains'], ['life', 'Life', 'sprout'], ['fate', 'Nations', 'crown'], ['wrath', 'Wrath', 'lightning-storm'], ['sky', 'Space', 'ringed-planet']];
const P = (tab, id, name, icon, kind, text) => ({ tab, id, name, icon, kind, text });
export const POWERS = [
  P('land', 'raise', 'Raise land', 'mountaintop', 'paint', 'Lift the ground. Seas become shores, and hills become mountains'),
  P('land', 'lower', 'Lower land', 'dig-hole', 'paint', 'Sink the ground until water fills it'),
  P('land', 'flat', 'Flatten', 'flat-platform', 'paint', 'Level the ground to the height where you started'),
  P('land', 'rain', 'Rain', 'heavy-rain', 'paint', 'Water dry land and put out fires'),
  P('land', 'warm', 'Heat', 'sun', 'paint', 'Warm the ground. The effect fades over centuries'),
  P('land', 'cool', 'Cold', 'snowflake-1', 'paint', 'Cool the ground. The effect fades over centuries'),
  P('land', 'enchant', 'Enchanted land', 'fairy-wand', 'paint', 'Strange woods where people thrive. It spreads a little'),
  P('land', 'crystal', 'Crystal land', 'crystal-cluster', 'paint', 'Crystals make nations rich'),
  P('land', 'fungal', 'Fungal land', 'mushrooms-cluster', 'paint', 'Mushrooms grow in any climate and feed people'),
  P('land', 'candy', 'Candy land', 'wrapped-sweet', 'paint', 'Sweet, bright, and full of food'),
  P('land', 'corrupt', 'Corrupted land', 'evil-tree', 'paint', 'A slow poison. Few people can live here'),
  P('land', 'infernal', 'Infernal land', 'flame-claws', 'paint', 'Burned ground that starts fires'),
  P('land', 'cleanse', 'Cleanse', 'sparkles', 'paint', 'Remove fire, lava, radiation, and strange land'),
  P('life', 'plants', 'Plants', 'plant-seed', 'paint', 'Sow grass and forest where the climate allows it'),
  P('life', 'herds', 'Herds', 'deer', 'paint', 'Wild animals. They feed people'),
  ...Object.entries(SPECIES).map(([k, s]) => P('life', 'sp-' + k, s.name, s.icon, 'click', `Start a people. ${s.name} like about ${s.temp} °C`)),
  P('life', 'awaken', 'Awaken', 'obelisk', 'click', 'The herds here learn to think and become a new people'),
  P('life', 'dragon', 'Dragon', 'dragon-head', 'click', 'Flies between cities and burns them'),
  P('life', 'colossus', 'Colossus', 'crab', 'click', 'A walking mountain that crushes cities'),
  P('life', 'wyrm', 'Sand wyrm', 'worm-mouth', 'click', 'Digs under the ground and turns it to desert'),
  P('life', 'saucer', 'Flying saucer', 'ufo', 'click', 'Visitors who take people away'),
  P('life', 'undead', 'Undead', 'raise-zombie', 'click', 'The dead walk, and each victim joins them'),
  P('life', 'hive', 'Hive', 'alien-bug', 'click', 'An alien nest that grows over the land'),
  P('life', 'demons', 'Demons', 'daemon-skull', 'click', 'Open a gate to somewhere worse'),
  P('life', 'goo', 'Gray goo', 'gooey-molecule', 'click', 'Machines that eat a whole world'),
  P('fate', 'bless', 'Bless', 'prayer', 'click', 'A nation grows faster and stays loyal for 40 years'),
  P('fate', 'curse', 'Curse', 'cursed-star', 'click', 'A nation weakens and loses loyalty for 40 years'),
  P('fate', 'inspire', 'Inspire', 'light-bulb', 'click', 'Give a nation half an era of knowledge'),
  P('fate', 'forget', 'Forget', 'broken-tablet', 'click', 'A nation loses half an era of knowledge'),
  P('fate', 'gold', 'Gold', 'coins', 'click', 'Fill the treasury of a nation'),
  P('fate', 'claim', 'Give land', 'flying-flag', 'paint', 'Start on a nation, then drag. The land becomes its own'),
  P('fate', 'spite', 'Start a war', 'crossed-swords', 'two', 'Click two nations. They go to war'),
  P('fate', 'peace', 'Make peace', 'peace-dove', 'click', 'End every war of a nation'),
  P('fate', 'ally', 'Make allies', 'linked-rings', 'two', 'Click two nations. They sign a pact'),
  P('fate', 'revolt', 'Revolt', 'mailed-fist', 'click', 'The nearest city breaks away'),
  P('fate', 'faith', 'New faith', 'holy-symbol', 'click', 'A prophet starts a religion'),
  P('fate', 'plague', 'Plague', 'virus', 'click', 'Sickness that travels along with trade'),
  P('fate', 'heal', 'Heal', 'healing', 'paint', 'Cure the sick and bring people back'),
  P('wrath', 'lightning', 'Lightning', 'lightning-tree', 'click', 'One bolt, exactly where you point'),
  P('wrath', 'fire', 'Fire', 'wildfires', 'paint', 'Set the land on fire'),
  P('wrath', 'storm', 'Storm', 'lightning-storm', 'click', 'Rain and lightning for some years'),
  P('wrath', 'tornado', 'Tornado', 'tornado', 'click', 'Walks where it wants'),
  P('wrath', 'quake', 'Earthquake', 'earth-crack', 'click', 'Breaks the ground along a line'),
  P('wrath', 'volcano', 'Volcano', 'volcano', 'click', 'A new mountain, with lava'),
  P('wrath', 'tsunami', 'Tsunami', 'big-wave', 'click', 'Start it in the sea. It drowns low coasts'),
  P('wrath', 'acid', 'Acid rain', 'acid', 'paint', 'Kills plants and poisons the soil'),
  P('wrath', 'meteor', 'Meteor', 'burning-meteor', 'click', 'A rock from the sky'),
  P('wrath', 'bomb', 'Bomb', 'unlit-bomb', 'click', 'Removes a district'),
  P('wrath', 'nuke', 'Nuclear bomb', 'nuclear-bomb', 'click', 'Removes a city and leaves radiation'),
  P('wrath', 'antimatter', 'Antimatter', 'atom', 'click', 'Removes a country and the ground below it'),
  P('wrath', 'beam', 'Sky beam', 'laser-burst', 'click', 'Light that melts stone'),
  P('wrath', 'hole', 'Black hole', 'vortex', 'click', 'Eats the whole planet'),
  P('sky', 'planet', 'New planet', 'ringed-planet', 'system', 'Click a place in the system, then shape the planet'),
  P('sky', 'moon', 'New moon', 'moon-orbit', 'world', 'Click a planet, then shape its moon'),
  P('sky', 'shape', 'Shape planet', 'globe', 'world', 'Change the look, climate, and orbit of a planet'),
  P('sky', 'ring', 'Rings', 'planet-core', 'world', 'Add or remove rings'),
  P('sky', 'throw', 'Throw asteroid', 'asteroid', 'click', 'Send a mountain to this place'),
  P('sky', 'moonfall', 'Moonfall', 'falling-rocks', 'world', 'Pull the moon of a planet down'),
  P('sky', 'gate', 'Star gate', 'magic-portal', 'two', 'Click two worlds. Ships jump between them'),
  P('sky', 'fleet', 'Gift of ships', 'spaceship', 'click', 'Give a nation three warships'),
  P('sky', 'pirates', 'Pirates', 'pirate-flag', 'world', 'Three raiders with no flag'),
  P('sky', 'leviathan', 'Leviathan', 'spiked-tentacle', 'world', 'It swims between worlds and eats ships'),
  P('sky', 'flare', 'Solar flare', 'sunbeams', 'star', 'Burns the sunlit side of every world and damages ships'),
  P('sky', 'shatter', 'Break planet', 'exploding-planet', 'world', 'Only rubble is left'),
];
export const POWER = Object.fromEntries(POWERS.map((p) => [p.id, p]));
const EXOS = { enchant: 1, corrupt: 2, crystal: 3, infernal: 4, fungal: 5, candy: 6 };
export const owner = (S, b, d) => { const n = b?.N && nat(S, b.own[at(b, d)]); return n && n.id < FIRST_WILD && !n.dead ? n : null; };
const awe = (S, b, d, v) => { const n = owner(S, b, d); if (n) n.awe += v; };

// returns a short message when a power cannot work
export function use(S, id, c) {
  const { b, d } = c, dt = c.dt ?? 0.05, size = c.size || 1; if (!b && id !== 'flare') return 'Click a world'; const p = POWER[id]; const needsLand = ['paint', 'click'].includes(p.kind) || id === 'spite' || id === 'ally'; if (needsLand && !['lightning', 'meteor'].includes(id) && !b.N) return `${b.name} has no ground`;
  const T = b?.N ? topo(b.N) : null, a = size / (b?.R || 1), n = d && b.N ? owner(S, b, d) : null, i0 = d && b?.N ? at(b, d) : 0, brush = (fn, k = 1) => disk(T, d, a * k, (i, f) => fn(i, smooth(0, 0.7, f))), wet = d && b?.N && isSea(b, i0);
  if (EXOS[id]) { brush((i, f) => { if (!isSea(b, i) && f > 0.3) { b.exo[i] = EXOS[id]; b.exs[i] = Math.max(b.exs[i], f); } }); return; }
  if (id.startsWith('sp-')) { if (wet) return 'Choose dry land'; if (!b.N) return 'This world has no ground'; const sp = id.slice(3); if (b.air < 0.24 || b.tox) return `${b.name} has no air to breathe. Give it air in Shape planet`; if (n) return `${n.name} already lives here. Choose empty land`; if (!settle(S, b, d, sp)) return 'There is no room for a new nation'; S.fx.push({ k: 'grace', pid: b.id, d }); return; }
  const need = () => 'Click the land of a nation';
  switch (id) {
    case 'raise': case 'lower': brush((i, f) => { b.h[i] = clamp(b.h[i] + (id === 'raise' ? 1 : -1) * f * dt * 0.7, -1.6, 1.7); }); b.seaDirty = true; if (b.sea < -5) b.fresh = true; return;
    case 'flat': { const h = c.start ?? b.h[i0]; brush((i, f) => { b.h[i] += (h - b.h[i]) * Math.min(1, f * dt * 3); }); b.seaDirty = true; return; }
    case 'rain': brush((i, f) => { b.wet[i] = Math.min(1, b.wet[i] + f * dt * 1.6); b.fire[i] = 0; b.lava[i] = Math.max(0, b.lava[i] - dt * f); }); if (rand(S) < 0.4) S.fx.push({ k: 'rain', pid: b.id, d, size }); awe(S, b, d, dt * 4); return;
    case 'warm': case 'cool': brush((i, f) => { b.toff[i] = clamp(b.toff[i] + (id === 'warm' ? 1 : -1) * f * dt * 22, -70, 90); }); return;
    case 'cleanse': brush((i, f) => { b.fire[i] = 0; b.lava[i] = 0; b.rad[i] = 0; b.exs[i] = 0; b.exo[i] = 0; b.toff[i] *= 1 - f * dt * 2; if (b.own[i] >= FIRST_WILD) { b.ctl[i] -= dt * 4 * f; if (b.ctl[i] < 0) b.own[i] = 0; } if (b.inf[i] > 0) b.inf[i] = -1; }); return;
    case 'plants': brush((i, f) => { if (!isSea(b, i)) b.veg[i] = Math.min(1, b.veg[i] + f * dt * 1.6); }); return;
    case 'herds': brush((i, f) => { if (!isSea(b, i)) b.fauna[i] = Math.min(1, b.fauna[i] + f * dt * 1.4); }); return;
    case 'awaken': { if (wet) return 'Choose dry land'; if (n) return `${n.name} already lives here`; if (b.fauna[i0] < 0.08) return 'There are no herds here. Add herds first'; const t = b.temp[i0], sp = Object.entries(SPECIES).reduce((x, y) => Math.abs(x[1].temp - t) + rand(S) * 9 < Math.abs(y[1].temp - t) ? x : y)[0]; settle(S, b, d, sp); S.fx.push({ k: 'grace', pid: b.id, d }); return; }
    case 'dragon': case 'colossus': case 'wyrm': case 'saucer': beast(S, b, d, id); S.fx.push({ k: 'grace', pid: b.id, d, bad: 1 }); return;
    case 'undead': case 'hive': case 'demons': case 'goo': if (wet) return 'Choose dry land'; wild(S, b, d, { undead: UNDEAD, hive: HIVE, demons: DEMON, goo: GOO }[id], 0.8); S.fx.push({ k: 'grace', pid: b.id, d, bad: 1 }); log(S, { undead: 'The dead rise on ', hive: 'A hive nests on ', demons: 'A demon gate opens on ', goo: 'Gray goo is loose on ' }[id] + b.name, { k: 'beast', pid: b.id, d, big: 1 }); return;
    case 'claim': { const m = c.nid && nat(S, c.nid); if (!m || m.dead) return 'Start on the land of a nation, then drag'; brush((i, f) => { if (isSea(b, i) || b.own[i] === m.id || f < 0.4) return; const old = b.own[i]; b.own[i] = m.id; b.ctl[i] = 0.4; b.cit[i] = 0; if (!old || b.pop[i] < 0.03) { b.cul[i] = m.cul; b.rel[i] = m.rel; b.pop[i] = Math.max(0.08, b.pop[i]); } }); m.by[b.id] ||= { pop: 1, area: 1, front: 0 }; return; }
    case 'heal': brush((i, f) => { if (b.inf[i] > 0) b.inf[i] = -1; b.rad[i] *= 1 - f * dt * 2; if (b.own[i]) b.pop[i] = Math.min(1.4, b.pop[i] + f * dt * 0.25); }); awe(S, b, d, dt * 8); return;
    case 'fire': brush((i, f) => { if (!isSea(b, i) && rand(S) < f * dt * 5) b.fire[i] = 1; }); awe(S, b, d, -dt * 14); return;
    case 'acid': brush((i, f) => { b.veg[i] *= 1 - f * dt * 1.6; b.fauna[i] *= 1 - f * dt * 1.6; b.pop[i] *= 1 - f * dt * 0.7; if (!isSea(b, i)) b.rad[i] = Math.min(0.5, b.rad[i] + f * dt * 0.2); }); if (rand(S) < 0.4) S.fx.push({ k: 'rain', pid: b.id, d, size, bad: 1 }); awe(S, b, d, -dt * 14); return;
    case 'bless': case 'curse': case 'inspire': case 'forget': case 'gold': { if (!n) return need(); if (id === 'bless') { n.bless = 40; n.curse = 0; n.awe += 25; } if (id === 'curse') { n.curse = 40; n.bless = 0; n.awe -= 25; } if (id === 'inspire') { n.tech = Math.min(10.9, n.tech + 0.5); n.awe += 12; } if (id === 'forget') n.tech = Math.max(0, n.tech - 0.5); if (id === 'gold') n.gold += 400; S.fx.push({ k: 'grace', pid: b.id, d, bad: id === 'curse' || id === 'forget' }); log(S, `${{ bless: 'A blessing falls on', curse: 'A curse falls on', inspire: 'New ideas come to', forget: 'Old knowledge is lost in', gold: 'Gold rains on' }[id]} ${n.name}`, { k: 'god', pid: b.id, d, n: n.id }); return; }
    case 'spite': case 'ally': { if (!n) return need(); const m = c.nid && nat(S, c.nid); if (!m || m.dead) return { pick: n.id }; if (m === n) return 'Choose a different nation'; if (id === 'ally') { for (const w of [...S.wars]) if ((w.A.includes(n.id) && w.B.includes(m.id)) || (w.B.includes(n.id) && w.A.includes(m.id))) endWar(S, w); ally(S, m, n); } else { const w = declareWar(S, m, n, 'the will of heaven'); if (!w) return 'They are already at war'; w.force = S.year + 30; } return { done: 1 }; }
    case 'peace': { if (!n) return need(); const L = S.wars.filter((w) => w.A.includes(n.id) || w.B.includes(n.id)); if (!L.length) return `${n.name} is at peace`; for (const w of L) endWar(S, w, `Heaven ends the ${w.name}`); return; }
    case 'revolt': { if (!n) return need(); const L = citiesOf(S, n.id, b.id).filter((x) => x.id !== n.cap); if (!L.length) return `${n.name} has only its capital here`; revolt(S, L.reduce((x, y) => arc(x.d, d) < arc(y.d, d) ? x : y)); return; }
    case 'faith': if (!n) return need(); newFaith(S, n, 'devout'); S.fx.push({ k: 'grace', pid: b.id, d }); return;
    case 'plague': if (!n) return need(); brush((i) => { if (b.own[i] && b.inf[i] <= 0) b.inf[i] = 0.12; }, 0.6); n.awe -= 12; log(S, `A plague falls on ${n.name}`, { k: 'ruin', pid: b.id, d, n: n.id }); return;
    case 'lightning': strike(S, b, d, 'lightning'); awe(S, b, d, -4); return;
    case 'storm': case 'tornado': add_(S, { k: id, pid: b.id, d, h: perp(d) }); awe(S, b, d, -6); return;
    case 'quake': strike(S, b, d, 'quake'); awe(S, b, d, -10); return;
    case 'volcano': if (wet) { disk(T, d, 1 / b.R, (i, f) => { b.h[i] += 0.12 * f; }); } add_(S, { k: 'volcano', pid: b.id, d }); awe(S, b, d, -10); return;
    case 'tsunami': if (!wet) return 'Start it in the sea'; add_(S, { k: 'tsunami', pid: b.id, d }); return;
    case 'meteor': meteor(S, b, d, 0.35 + size * 0.3); awe(S, b, d, -10); return;
    case 'bomb': case 'nuke': case 'antimatter': add_(S, { k: 'bomb', w: id, pid: b.id, d, T: 0.9 }); awe(S, b, d, -18); return;
    case 'beam': add_(S, { k: 'beam', pid: b.id, d }); awe(S, b, d, -14); return;
    case 'hole': add_(S, { k: 'hole', pid: b.id, d }); log(S, `A black hole opens on ${b.name}`, { k: 'ruin', pid: b.id, d, big: 1 }); return;
    case 'ring': b.ring = b.ring ? 0 : 1; b.look = (b.look || 0) + 1; return;
    case 'throw': { const L = S.bodies.filter((x) => x.kind === 'rock' && x !== b), o = bodyPos(S, b); const r = L.length ? L.reduce((x, y) => dist(bodyPos(S, x), o) < dist(bodyPos(S, y), o) ? x : y) : null, from = r ? bodyPos(S, r) : add(o, randDir(S), 120); if (r) { S.fx.push({ k: 'boom', p: from, size: 3 }); S.outposts = S.outposts.filter((x) => x.pid !== r.id); const D = S.debris.length; destroy(S, r, '', true); S.debris.length = D; } meteor(S, b, d, 2.3, { T: 7, src: from }); log(S, r ? `${r.name} leaves its orbit and flies toward ${b.name}` : `An asteroid flies toward ${b.name}`, { k: 'ruin', pid: b.id, d, big: 1 }); return; }
    case 'moonfall': { const m = S.bodies.find((x) => x.parent === b.id) || (b.parent && S.byId[b.parent] ? b : null); if (!m) return `${b.name} has no moon`; const h = S.byId[m.parent]; if (S.ents.some((e) => e.moon === m.id)) return 'The moon is already falling'; add_(S, { k: 'moonfall', pid: h.id, moon: m.id }); log(S, `${m.name} starts to fall toward ${h.name}`, { k: 'ruin', pid: h.id, big: 1 }); return; }
    case 'gate': { const o = c.pid2; if (!o || !S.byId[o]) return { pickBody: b.id }; if (o === b.id) return 'Choose a different world'; S.gates.push({ a: o, b: b.id }); if (S.gates.length > 6) S.gates.shift(); log(S, `A star gate joins ${S.byId[o].name} and ${b.name}`, { k: 'god', pid: b.id, big: 1 }); return { done: 1 }; }
    case 'fleet': { if (!n) return need(); if (b.N === 0) return need(); for (let i = 0; i < 3; i++) { const s = spawnShip(S, i ? 'corvette' : 'cruiser', n.id, { pid: b.id }); if (!s) return 'There are too many ships'; s.d = d; s.p = toWorld(S, b, norm(add(d, randDir(S), 0.1)), b.R * 1.2); const o = bodyPos(S, b); s.v = perp(norm([s.p[0] - o[0], s.p[1] - o[1], s.p[2] - o[2]])); s.mode = 'cruise'; s.to = b.id; s.pid = 0; s.task = { k: 'guard', pid: b.id }; } log(S, `${n.name} finds three warships in its sky`, { k: 'god', pid: b.id, d, n: n.id }); return; }
    case 'pirates': if (!pirates(S, b).length) return 'There are too many ships'; log(S, `Pirates come to ${b.name}`, { k: 'space', pid: b.id }); return;
    case 'leviathan': beast(S, b, [0, 1, 0], 'leviathan'); log(S, `A void leviathan swims near ${b.name}`, { k: 'beast', pid: b.id, big: 1 }); return;
    case 'flare': S.fx.push({ k: 'flare' }); for (const B of S.bodies) if (B.N) { const o = bodyPos(S, B), T = topo(B.N), s = norm(c.local ? c.local(B) : [-o[0], -o[1], -o[2]]); for (let i = 0; i < T.n; i++) { const f = T.dir[i * 3] * s[0] + T.dir[i * 3 + 1] * s[1] + T.dir[i * 3 + 2] * s[2]; if (f > 0) { B.toff[i] += 26 * f; B.pop[i] *= 1 - 0.3 * f; if (rand(S) < 0.06 * f && B.veg[i] > 0.3) B.fire[i] = 1; } } } for (const s of S.ships) if (s.mode === 'cruise' || s.mode === 'orbit') s.hp -= range(S, 20, 70); log(S, 'A solar flare burns every world', { k: 'ruin', big: 1 }); return;
    case 'shatter': destroy(S, b, 'A god breaks'); return;
  }
}
export { pick, len, blast, orbitR, shift, atWar, civ, solid };
