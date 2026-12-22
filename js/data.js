'use strict';

// All content and balance. Rates are per second of play; the calendar runs at
// one month per second, so nothing here is meant as a real-time figure.

const TICK = 0.1;            // seconds per simulation step
const YEARS_PER_SEC = 1 / 12;

// ---------------------------------------------------------------- goods
// shape: how the item is drawn on belts, so colour is never the only cue
const ITEMS = {
  ore:         { name: 'Ore',            color: '#c98a5e', shape: 'rock',    kind: 'raw',  desc: 'Mixed rock, rich in iron, aluminium, titanium and silicon oxides.' },
  ice:         { name: 'Ice',            color: '#a9e4ff', shape: 'diamond', kind: 'raw',  desc: 'Water ice. The start of every fuel.' },
  carbon:      { name: 'Carbon',         color: '#8f98a8', shape: 'rock',    kind: 'raw',  desc: 'Coal, carbonates or tar, depending on the world.' },
  rare:        { name: 'Rare elements',  color: '#c48bff', shape: 'diamond', kind: 'raw',  desc: 'Rare earths, uranium and thorium.' },
  plasma:      { name: 'Plasma',         color: '#ff8a47', shape: 'drop',    kind: 'raw',  fluid: true, desc: 'Lifted off the Sun: about three quarters hydrogen, one quarter helium.' },
  metal:       { name: 'Metal',          color: '#d4dde8', shape: 'bar',     kind: 'made', desc: 'Structural metal.' },
  silicon:     { name: 'Silicon',        color: '#6a93ff', shape: 'square',  kind: 'made', desc: 'Refined silicon for chips and solar cells.' },
  propellant:  { name: 'Propellant',     color: '#8dffa8', shape: 'drop',    kind: 'made', fluid: true, desc: 'Rocket fuel and oxidiser.' },
  hydrogen:    { name: 'Hydrogen',       color: '#ffa3cd', shape: 'drop',    kind: 'made', fluid: true, desc: 'Reducing agent and fusion fuel.' },
  helium:      { name: 'Helium',         color: '#ffe58a', shape: 'drop',    kind: 'made', fluid: true, desc: 'The fuel that lets an engine outshine the Sun.' },
  electronics: { name: 'Electronics',    color: '#45e0a0', shape: 'square',  kind: 'made', desc: 'Chips and control systems.' },
  parts:       { name: 'Machine parts',  color: '#ffb957', shape: 'gear',    kind: 'made', desc: 'Motors, bearings, valves.' },
  composites:  { name: 'Composites',     color: '#7f9fb0', shape: 'bar',     kind: 'made', desc: 'Carbon fibre and nanotube laminates.' },
  sc:          { name: 'Superconductors', color: '#4deaff', shape: 'ring',   kind: 'made', desc: 'Wire that carries current without loss.' },
  foil:        { name: 'Mirror foil',    color: '#fff6d0', shape: 'bar',     kind: 'made', desc: 'Reflective film thinner than a soap bubble.' },
  cores:       { name: 'Fusion cores',   color: '#ff6b88', shape: 'ring',    kind: 'made', desc: 'Complete reactor vessels, magnets included.' },
};
const ITEM_KEYS = Object.keys(ITEMS);
const ITEM_IX = {};
ITEM_KEYS.forEach((k, i) => { ITEM_IX[k] = i; });
const bit = (k) => 1 << ITEM_IX[k];
const FLUID_MASK = ITEM_KEYS.reduce((m, k) => ITEMS[k].fluid ? m | bit(k) : m, 0);
const ALL_MASK = (1 << ITEM_KEYS.length) - 1;
const SOLID_MASK = ALL_MASK & ~FLUID_MASK;
const maskOf = (keys) => keys.reduce((m, k) => m | bit(k), 0);

// ---------------------------------------------------------------- belts
// throughput = speed / GAP * stack. Bundles only form when a belt is crowded.
const BELT_GAP = 0.4;
const BELTS = {
  belt: [
    null,
    { name: 'Belt',          speed: 3,  stack: 1,  cost: { metal: 0.25 } },
    { name: 'Fast belt',     speed: 5,  stack: 5,  cost: { metal: 0.5, parts: 0.25 } },
    { name: 'Pallet belt',   speed: 8,  stack: 20, cost: { composites: 0.5, sc: 0.25 } },
  ],
  pipe: [
    null,
    { name: 'Pipe',          speed: 4,  stack: 2,  cost: { metal: 0.25 } },
    { name: 'Main',          speed: 6,  stack: 12, cost: { metal: 0.5, parts: 0.25 } },
    { name: 'Plasma stream', speed: 10, stack: 80, cost: { composites: 0.5, sc: 0.25 } },
  ],
};
const beltRate = (kind, tier) => BELTS[kind][tier].speed / BELT_GAP * BELTS[kind][tier].stack;

// ---------------------------------------------------------------- tiers
const TIERS = [null,
  { name: 'Mk 1', rate: 1,   power: 1,  cost: 1 },
  { name: 'Mk 2', rate: 10,  power: 7,  cost: 5 },
  { name: 'Mk 3', rate: 100, power: 50, cost: 25 },
];
const CLOCK_MIN = 0.25, CLOCK_MAX = 2.5, CLOCK_EXP = 2.2; // power rises as clock^2.2
const IDLE_POWER = 0.05;

// ---------------------------------------------------------------- recipes
// at: machine, t: seconds per batch, power: multiplier on the machine's own draw
const RECIPES = {
  smelt:       { name: 'Electric smelting',    at: 'smelter', t: 1,   in: { ore: 2 },                 out: { metal: 1 },  power: 1.4, desc: 'Melts rock with current alone. Works anywhere, hungry for power.' },
  smelt_c:     { name: 'Carbon smelting',      at: 'smelter', t: 1,   in: { ore: 2, carbon: 1 },      out: { metal: 2 },  power: 0.6, tech: 'carbothermic', desc: 'Twice the metal for less power, if you have carbon.' },
  silicon:     { name: 'Silicon refining',     at: 'smelter', t: 1,   in: { ore: 2 },                 out: { silicon: 1 }, power: 1 },
  propellant:  { name: 'Hydrogen and oxygen',  at: 'refinery', t: 1,  in: { ice: 1 },                 out: { propellant: 2 }, power: 1 },
  hydrogen:    { name: 'Electrolysis',         at: 'refinery', t: 1,  in: { ice: 1 },                 out: { hydrogen: 2 }, power: 1.2 },
  parts:       { name: 'Machining',            at: 'fabricator', t: 1, in: { metal: 2 },              out: { parts: 1 },  power: 1 },
  electronics: { name: 'Chip printing',        at: 'chipfab', t: 2,   in: { silicon: 2, metal: 1 },   out: { electronics: 1 }, power: 1 },
  electronics_r: { name: 'Doped chips',        at: 'chipfab', t: 2,   in: { silicon: 1, rare: 1 },    out: { electronics: 2 }, power: 1, tech: 'doping', desc: 'Rare elements in place of metal and half the silicon.' },
  sc:          { name: 'Superconducting tape', at: 'chipfab', t: 4,   in: { rare: 1, metal: 2 },      out: { sc: 1 },     power: 1.5, tech: 'superconductors' },
  propellant_c: { name: 'Methane and oxygen',  at: 'refinery', t: 1,  in: { hydrogen: 2, carbon: 1 }, out: { propellant: 4 }, power: 0.8, tech: 'rockets', desc: 'Stretches scarce ice with carbon.' },
  parts_c:     { name: 'Composite parts',      at: 'fabricator', t: 1.5, in: { metal: 1, composites: 1 }, out: { parts: 3 }, power: 1, tech: 'fibre', desc: 'Six times the parts from each unit of metal.' },
  composites:  { name: 'Carbon fibre',         at: 'mill', t: 2,      in: { carbon: 2 },              out: { composites: 1 }, power: 1 },
  nanotubes:   { name: 'Nanotubes',            at: 'mill', t: 2,      in: { carbon: 2, hydrogen: 1 }, out: { composites: 3 }, power: 1.6, tech: 'nanotubes', desc: 'Three times the yield, given a little hydrogen.' },
};

// ---------------------------------------------------------------- machines
// power in kW (negative = generates). size [w, h] in tiles. reach = pylon radius.
const MACHINES = {
  hub: { name: 'Hub', cat: 'none', size: [5, 5], power: -400, cost: {}, reach: 14, store: 1000, drones: 6, range: 30,
    desc: 'Holds the goods that buildings are made from. Anything belted in here can be spent anywhere on this map.' },
  mine: { name: 'Mine', cat: 'extract', size: [3, 3], power: 90, cost: { metal: 12, parts: 4 }, extract: ['ore', 'carbon', 'rare'], rate: 1, reach5: true,
    desc: 'Digs whatever deposit is under and around it. Deposits never run out; richer ground digs faster.' },
  drill: { name: 'Ice drill', cat: 'extract', size: [3, 3], power: 90, cost: { metal: 12, parts: 4 }, extract: ['ice'], rate: 1, reach5: true,
    desc: 'Melts ice out of shadowed craters.' },
  smelter: { name: 'Smelter', cat: 'process', size: [3, 3], power: 180, cost: { metal: 15, parts: 5 }, def: 'smelt',
    desc: 'Ore into metal or silicon.' },
  refinery: { name: 'Refinery', cat: 'process', size: [3, 3], power: 200, cost: { metal: 20, parts: 8, electronics: 2 }, def: 'propellant',
    desc: 'Ice into propellant or hydrogen.' },
  fabricator: { name: 'Fabricator', cat: 'make', size: [3, 3], power: 140, cost: { metal: 20, parts: 5 }, def: 'parts',
    desc: 'Metal into machine parts.' },
  chipfab: { name: 'Chip fab', cat: 'make', size: [4, 3], power: 260, cost: { metal: 25, parts: 10, silicon: 10 }, def: 'electronics',
    desc: 'Electronics, and later superconductors.' },
  solar: { name: 'Solar field', cat: 'power', size: [3, 3], power: -150, cost: { metal: 6, silicon: 8 }, sun: true,
    desc: 'Free power that scales with sunlight. Strong at Mercury, weak past Mars.' },
  fission: { name: 'Fission plant', cat: 'power', size: [4, 4], power: -3000, cost: { metal: 80, parts: 40, electronics: 20 }, fuel: { rare: 0.05 }, tech: 'fission',
    desc: 'Steady power anywhere, burning a trickle of rare elements.' },
  pylon: { name: 'Pylon', cat: 'power', size: [1, 1], power: 0, cost: { metal: 3 }, reach: 8, link: 18,
    desc: 'Powers everything in range and links to other pylons by itself.' },
  pylon2: { name: 'High pylon', cat: 'power', size: [2, 2], power: 0, cost: { metal: 12, electronics: 2 }, reach: 16, link: 46, tech: 'grid',
    desc: 'Twice the reach, and long spans between sites.' },
  lab: { name: 'Lab', cat: 'support', size: [3, 3], power: 120, cost: { metal: 20, parts: 6, electronics: 6 }, lab: 1,
    desc: 'Studies the current technology using goods from the hub, or belted straight in.' },
  station: { name: 'Station', cat: 'transport', size: [3, 3], power: 40, cost: { metal: 25, parts: 10, electronics: 4 }, slots: 4, store: 300, drones: 3, range: 26, tech: 'drones',
    desc: 'Stores goods and trades them with other stations. Drones cover short hops; draw a train line for long ones.' },
  mill: { name: 'Composite mill', cat: 'make', size: [3, 3], power: 200, cost: { metal: 25, parts: 12, electronics: 4 }, def: 'composites', tech: 'fibre',
    desc: 'Carbon into light, strong composites.' },
  pad: { name: 'Launch pad', cat: 'transport', size: [4, 4], power: 60, cost: { metal: 60, parts: 30, electronics: 12 }, slots: 5, store: 300, drones: 3, range: 26, tech: 'rockets', on: ['surface'], fuel1: 'propellant',
    desc: 'A station with reusable rockets. They reach any orbit or world, for a lot of propellant. Also launches the hub for a new site.' },
  driver: { name: 'Mass driver', cat: 'transport', size: [3, 9], power: 2500, cost: { metal: 220, parts: 80, electronics: 60, sc: 30 }, slots: 3, store: 600, drones: 4, range: 26, tech: 'driver', on: ['surface'], airless: true,
    desc: 'Throws goods from an airless world to a catcher in any orbit. Huge volume, no fuel, heavy power use.' },
  catcher: { name: 'Catcher', cat: 'transport', size: [4, 4], power: 80, cost: { metal: 80, parts: 40, electronics: 20 }, slots: 6, store: 1000, drones: 4, range: 30, tech: 'driver', on: ['orbit', 'sun'],
    desc: 'Catches what mass drivers throw, and works as a station.' },
  elevator: { name: 'Elevator base', cat: 'transport', size: [4, 4], power: 400, cost: { metal: 120, parts: 60, electronics: 30 }, slots: 6, store: 1000, drones: 4, range: 30, tech: 'elevator', on: ['surface'],
    desc: 'The foot of a cable to orbit. Cheap both ways once it stands. The cable is the expensive part.' },
  dock: { name: 'Dock', cat: 'transport', size: [4, 4], power: 80, cost: { metal: 80, parts: 40, electronics: 20 }, slots: 6, store: 1000, drones: 4, range: 30, tech: 'orbit', on: ['orbit', 'sun'], fuel1: 'propellant',
    desc: 'A station in space for tugs, elevators and rockets.' },
};

// ---------------------------------------------------------------- links between stations
const LINKS = {
  drone: { name: 'Drone', cap: 10, speed: 9 },
  train: { name: 'Train', cap: 120, speed: 14, load: 1.5, costPer: { metal: 0.5 }, vehicle: { metal: 30, parts: 20, electronics: 5 }, tech: 'rail',
    desc: 'Cheap and high volume. The track finds its own way between two stations.' },
  rocket: { name: 'Rocket', from: ['pad'], cap: 60, load: 2, base: 2, vehicle: { metal: 80, parts: 50, electronics: 25 }, tech: 'rockets', fuel: true,
    desc: 'Works anywhere. Each round trip burns propellant at the pad.' },
  driver: { name: 'Mass driver', from: ['driver'], to: ['catcher'], stream: 40, base: 1.5, cost: {}, tech: 'driver', oneWay: true,
    desc: 'A steady stream of canisters to a catcher in any orbit.' },
  elevator: { name: 'Elevator', from: ['elevator'], to: ['dock', 'catcher', 'station', 'hub'], stream: 25, base: 4, tech: 'elevator',
    desc: 'Climbers carry goods both ways between the surface and the orbit above it.' },
  tug: { name: 'Tug', from: ['dock'], to: ['dock', 'catcher'], cap: 300, load: 3, base: 2, slow: 1.4, vehicle: { metal: 100, parts: 60, electronics: 40 }, tech: 'orbit', fuel: true,
    desc: 'Slow and frugal, between any two orbits.' },
};

// ---------------------------------------------------------------- worlds
// kind: surface or orbit. sun: sunlight compared with Earth's orbit. fuel: rocket
// propellant to leave (and to land, for airless worlds). cable: composites for
// an elevator, 0 where none can stand.
const WORLDS = {
  earth: { name: 'Earth', body: 'earth', size: 512, sun: 0.7, air: 1, gravity: 1, seed: 23, fuel: 40, cable: 6000, cableTech: 'cable',
    theme: { base: '#33402f', lo: '#232d25', hi: '#56633f', rock: '#6a6656', sea: '#142f47' }, water: 0.36, rough: 0.66, start: [256, 256],
    deposits: { ore: 60, carbon: 40, ice: 26, rare: 14 }, poor: 0.75, near: { ore: 3, carbon: 1, ice: 1, rare: 1 },
    desc: 'Everything is here in modest amounts, and leaving is expensive.' },
  moon: { name: 'Moon', body: 'moon', size: 512, sun: 1, air: 0, gravity: 0.17, seed: 11, fuel: 8, cable: 500,
    theme: { base: '#2b2e36', lo: '#1d2027', hi: '#454955', rock: '#5d616e' },
    rough: 0.62, crater: 70, start: [256, 408],
    deposits: { ore: 90, rare: 26 }, polar: { ice: 60, band: 0.2 }, near: { ore: 3, ice: 1, rare: 1 },
    desc: 'Low gravity, no air, metal everywhere, and ice in the shadowed polar craters.' },
  earth_o: { name: 'Earth orbit', body: 'earth', orbit: true },
  moon_o: { name: 'Moon orbit', body: 'moon', orbit: true },
};
for (const k of Object.keys(WORLDS)) {
  const w = WORLDS[k];
  w.kind = w.kind || (w.orbit ? 'orbit' : 'surface');
  if (w.orbit) Object.assign(w, { space: true, size: 256, sun: (WORLDS[w.body].sun > 1 ? WORLDS[w.body].sun : 1) * 1.3, air: 0, gravity: 0, seed: 1, fuel: 1, theme: {}, desc: `Open space above ${WORLDS[w.body].name}. No ground, no weather, steady sunlight.` });
}
// a: distance from the Sun in AU (or from the parent, in km), years per orbit, radius in km
const BODIES = {
  sun: { name: 'Sun', r: 696000, color: '#ffc46b' },
  mercury: { name: 'Mercury', a: 0.387, years: 0.241, r: 2440, color: '#a79a8c', phase: 1.1 },
  venus: { name: 'Venus', a: 0.723, years: 0.615, r: 6052, color: '#e3c88f', phase: 3.9 },
  earth: { name: 'Earth', a: 1, years: 1, r: 6371, color: '#5b93d6', phase: 0.4 },
  moon: { name: 'Moon', parent: 'earth', km: 384400, years: 0.0748, r: 1737, color: '#b9bdc8', phase: 2 },
  mars: { name: 'Mars', a: 1.524, years: 1.88, r: 3390, color: '#d0714a', phase: 5.3 },
  ceres: { name: 'Ceres', a: 2.77, years: 4.6, r: 470, color: '#98938b', phase: 2.7 },
  jupiter: { name: 'Jupiter', a: 5.2, years: 11.86, r: 69911, color: '#d6ab82', phase: 4.4 },
  saturn: { name: 'Saturn', a: 9.54, years: 29.4, r: 58232, color: '#e2cd9b', phase: 0.9, ring: true },
  uranus: { name: 'Uranus', a: 19.2, years: 84, r: 25362, color: '#a5dbe2', phase: 3.1 },
  neptune: { name: 'Neptune', a: 30.1, years: 165, r: 24622, color: '#5b7fe0', phase: 5.8 },
};
const SITE_KIT = { cost: { metal: 200, parts: 80, electronics: 30, silicon: 50, propellant: 60 }, stock: { metal: 200, parts: 80, electronics: 30, silicon: 50 } };

// ---------------------------------------------------------------- technology
// near: neighbours in the web. Any one known neighbour makes a node available.
const REAL = { now: 'Exists today', soon: 'Plausible', far: 'Extreme' };
const BRANCHES = {
  auto:  { name: 'Automation', color: '#ffb957' },
  mat:   { name: 'Materials',  color: '#7fb4d8' },
  power: { name: 'Power',      color: '#f2e27a' },
  launch: { name: 'Launch',    color: '#8dffa8' },
  solar: { name: 'Solar',      color: '#fff6d0' },
  star:  { name: 'Stellar',    color: '#ff8a47' },
};
const TECHS = {
  landing:    { name: 'First site',         branch: 'auto', x: 0, y: 0, near: [], cost: {}, real: 'now', desc: 'Where everything starts.', free: true },
  overclock:  { name: 'Overclocking',       branch: 'auto', x: -1, y: -1, near: ['landing'], cost: { parts: 30 }, real: 'now', desc: 'Run machines up to 250%. Power rises much faster than output.', gives: 'Speed control on every machine' },
  drones:     { name: 'Cargo drones',       branch: 'auto', x: 0, y: -1, near: ['landing'], cost: { parts: 30, electronics: 20 }, real: 'now', desc: 'Stations that trade goods with each other.', gives: 'Station' },
  rail:       { name: 'Railways',           branch: 'auto', x: 1, y: -1, near: ['drones'], cost: { metal: 200, parts: 60 }, real: 'now', desc: 'High-volume track between distant stations.', gives: 'Train lines' },
  belts2:     { name: 'Fast belts',         branch: 'auto', x: -2, y: -1, near: ['overclock'], cost: { parts: 80, electronics: 20 }, real: 'now', desc: 'Eight times the flow, bundling goods when crowded.', gives: 'Fast belt and main pipe' },
  swarmbots:  { name: 'Building drones',    branch: 'auto', x: 0, y: -2, near: ['drones'], cost: { parts: 60, electronics: 40 }, real: 'soon', desc: 'Four times the building speed on every map.', gives: 'Building speed ×4', params: { build: 4 } },
  drones2:    { name: 'Heavy drones',       branch: 'auto', x: 1, y: -2, near: ['drones', 'rail', 'swarmbots'], cost: { parts: 200, electronics: 120 }, real: 'soon', desc: 'Drones carry three times as much, half as far again.', gives: 'Drone load ×3, range ×1.5', params: { droneCap: 3, droneRange: 1.5 } },
  carbothermic: { name: 'Carbon smelting',  branch: 'mat', x: -1, y: 0, near: ['landing'], cost: { metal: 120, parts: 20 }, real: 'now', desc: 'The old way of making metal, still the cheapest where carbon is found.', gives: 'Recipe: carbon smelting' },
  doping:     { name: 'Rare-earth chips',   branch: 'mat', x: -2, y: 0, near: ['carbothermic', 'belts2'], cost: { electronics: 60 }, real: 'now', desc: 'Four times the chips from each unit of silicon.', gives: 'Recipe: doped chips' },
  superconductors: { name: 'Superconductors', branch: 'mat', x: -3, y: 0, near: ['doping'], cost: { electronics: 120, metal: 200 }, real: 'now', desc: 'The magnets that every big machine later depends on.', gives: 'Recipe: superconducting tape' },
  fibre:      { name: 'Carbon fibre',       branch: 'mat', x: -1, y: 1, near: ['landing', 'carbothermic'], cost: { metal: 150, parts: 40 }, real: 'now', desc: 'Light, strong and made from almost nothing but carbon.', gives: 'Composite mill, recipe: composite parts' },
  nanotubes:  { name: 'Nanotubes',          branch: 'mat', x: -2, y: 1, near: ['fibre', 'doping'], cost: { composites: 150, electronics: 100 }, real: 'soon', desc: 'Grown in bulk instead of by the gram.', gives: 'Recipe: nanotubes' },
  cable:      { name: 'Flawless cable',     branch: 'mat', x: -2, y: 2, near: ['nanotubes', 'elevator'], cost: { composites: 1500, electronics: 600 }, real: 'far', desc: 'Nanotube cable without a single defect over 100,000 km. The only thing strong enough for Earth.', gives: 'Elevators on Earth' },
  grid:       { name: 'High-voltage grid',  branch: 'power', x: 1, y: 0, near: ['landing'], cost: { metal: 150, electronics: 20 }, real: 'now', desc: 'Long spans and wide coverage.', gives: 'High pylon' },
  fission:    { name: 'Fission power',      branch: 'power', x: 2, y: 0, near: ['grid'], cost: { parts: 100, electronics: 80 }, real: 'now', desc: 'Compact reactors for places the Sun does not reach.', gives: 'Fission plant' },
  rockets:    { name: 'Reusable rockets',   branch: 'launch', x: 0, y: 1, near: ['landing', 'fibre', 'grid'], cost: { parts: 120, electronics: 60 }, real: 'now', desc: 'The first way off the ground, and the way to found a new site.', gives: 'Launch pad and rockets' },
  driver:     { name: 'Mass drivers',       branch: 'launch', x: 1, y: 1, near: ['rockets', 'grid'], cost: { metal: 600, electronics: 200, sc: 40 }, real: 'soon', desc: 'An electromagnetic track that throws cargo off airless worlds.', gives: 'Mass driver and catcher' },
  orbit:      { name: 'Orbital docks',      branch: 'launch', x: 0, y: 2, near: ['rockets', 'driver'], cost: { metal: 400, parts: 150, electronics: 80 }, real: 'soon', desc: 'Docks and slow, frugal tugs between orbits.', gives: 'Dock and tugs' },
  elevator:   { name: 'Space elevators',    branch: 'launch', x: -1, y: 2, near: ['orbit', 'fibre'], cost: { composites: 300, electronics: 200 }, real: 'soon', desc: 'Existing fibres are strong enough for a cable down to the Moon.', gives: 'Elevator base, for low gravity' },
};

const START_WORLD = 'earth';
const START_STOCK = { metal: 260, parts: 90, electronics: 30, silicon: 60 };
// The hub slowly makes these by itself while the stock is nearly empty, so no
// position is ever a dead end.
const HUB_TRICKLE = { metal: [40, 0.6], parts: [20, 0.2], silicon: [16, 0.15], electronics: [10, 0.08] };
const BUILD_SPEED = 3;           // buildings started per second on each map
const STRAY_TIME = 2;            // seconds before an unwanted item is carried back to the hub
const RESEARCH_RESERVE = 20;     // labs leave this much of each good in the hub

const MILESTONES = [
  { id: 'metal', name: 'Pour the first metal', hint: 'Put a mine on ore, a smelter beside it, and drag a belt from one to the other.', test: (s) => s.made('metal') >= 1 },
  { id: 'parts', name: 'Make machine parts', hint: 'Two metal make one part. Belt them into the hub so you can build with them.', test: (s) => s.made('parts') >= 1 },
  { id: 'chips', name: 'Print electronics', hint: 'Smelt silicon as well as metal and bring both to a chip fab.', test: (s) => s.made('electronics') >= 1 },
  { id: 'tech', name: 'Finish a technology', hint: 'Build a lab, then choose something under Technology.', test: (s) => Object.keys(s.techs).length > 1 },
  { id: 'fuel', name: 'Turn ice into propellant', hint: 'Drill the pale blue ice and pipe the propellant to the hub.', test: (s) => s.made('propellant') >= 1 },
  { id: 'station', name: 'Trade goods between two stations', hint: 'Research cargo drones. One station supplies, the other requests.', test: (s) => s.count.drone > 0 },
  { id: 'train', name: 'Run a train', hint: 'Research railways, select a station and draw a line to a distant one.', test: (s) => s.count.train > 0 },
  { id: 'orbit', name: 'Leave the ground', hint: 'Build a launch pad with propellant, then open the solar system view and choose a world to land on.', test: (s) => s.sites() > 1 },
  { id: 'haul', name: 'Carry goods between worlds', hint: 'Draw a rocket route from a launch pad to a station somewhere else.', test: (s) => (s.count.rocket || 0) + (s.count.driver || 0) + (s.count.elevator || 0) + (s.count.tug || 0) > 0 },
  { id: 'throw', name: 'Throw something off the Moon', hint: 'A mass driver needs an airless world, a lot of power, and a catcher in orbit.', test: (s) => (s.count.driver || 0) > 0 },
  { id: 'rate60', name: 'Make 600 metal a minute', hint: 'More mines, more smelters. Copy a block that works.', test: (s) => s.rate('metal') >= 10 },
];
