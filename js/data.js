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
};

// ---------------------------------------------------------------- links between stations
const LINKS = {
  drone: { name: 'Drone', cap: 10, speed: 9 },
  train: { name: 'Train', cap: 120, speed: 14, load: 1.5, costPer: { metal: 0.5 }, vehicle: { metal: 30, parts: 20, electronics: 5 }, tech: 'rail',
    desc: 'Cheap and high volume. The track finds its own way between two stations.' },
};

// ---------------------------------------------------------------- worlds
const WORLDS = {
  moon: { name: 'Moon', size: 512, sun: 1, air: 0, gravity: 0.17, seed: 11,
    theme: { base: '#2b2e36', lo: '#1d2027', hi: '#454955', rock: '#5d616e', dust: '#33363f' },
    rough: 0.62, crater: 70, start: [256, 408],
    deposits: { ore: 90, rare: 26, ice: 0 }, polar: { ice: 60, band: 0.2 },
    near: { ore: 3, ice: 1, rare: 1 },
    desc: 'Low gravity, no air, metal everywhere, and ice in the shadowed polar craters.' },
};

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
  landing:    { name: 'Landing site',       branch: 'auto', x: 0, y: 0, near: [], cost: {}, real: 'now', desc: 'Where everything starts.', free: true },
  overclock:  { name: 'Overclocking',       branch: 'auto', x: -1, y: -1, near: ['landing'], cost: { parts: 30 }, real: 'now', desc: 'Run machines up to 250%. Power rises much faster than output.', gives: 'Clock control on every machine' },
  drones:     { name: 'Cargo drones',       branch: 'auto', x: 1, y: -1, near: ['landing'], cost: { parts: 30, electronics: 20 }, real: 'now', desc: 'Stations that trade goods with each other.', gives: 'Station' },
  rail:       { name: 'Railways',           branch: 'auto', x: 2, y: -2, near: ['drones'], cost: { metal: 200, parts: 60 }, real: 'now', desc: 'High-volume track between distant stations.', gives: 'Train lines' },
  belts2:     { name: 'Fast belts',         branch: 'auto', x: -2, y: -2, near: ['overclock', 'swarmbots'], cost: { parts: 80, electronics: 20 }, real: 'now', desc: 'Six times the flow, bundling goods when crowded.', gives: 'Fast belt and main pipe' },
  swarmbots:  { name: 'Construction drones', branch: 'auto', x: 0, y: -2, near: ['drones', 'overclock'], cost: { parts: 60, electronics: 40 }, real: 'soon', desc: 'Four times the building speed on every map.', gives: 'Building speed ×4' },
  carbothermic: { name: 'Carbon smelting',  branch: 'mat', x: -2, y: 0, near: ['landing', 'doping'], cost: { metal: 120, parts: 20 }, real: 'now', desc: 'The old way of making metal, still the cheapest where carbon is found.', gives: 'Recipe: carbon smelting' },
  doping:     { name: 'Rare-earth chips',   branch: 'mat', x: -2, y: 1, near: ['landing', 'carbothermic', 'superconductors'], cost: { electronics: 60 }, real: 'now', desc: 'Four times the chips from each unit of silicon.', gives: 'Recipe: doped chips' },
  superconductors: { name: 'Superconductors', branch: 'mat', x: -1, y: 2, near: ['doping', 'fission'], cost: { electronics: 120, metal: 200 }, real: 'now', desc: 'The magnets that every big machine later depends on.', gives: 'Recipe: superconducting tape' },
  grid:       { name: 'High-voltage grid',  branch: 'power', x: 1, y: 1, near: ['landing', 'fission'], cost: { metal: 150, electronics: 20 }, real: 'now', desc: 'Long spans and wide coverage.', gives: 'High pylon' },
  fission:    { name: 'Fission power',      branch: 'power', x: 1, y: 2, near: ['grid', 'superconductors'], cost: { parts: 100, electronics: 80 }, real: 'now', desc: 'Compact reactors for places the Sun does not reach.', gives: 'Fission plant' },
};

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
  { id: 'fuel', name: 'Turn ice into propellant', hint: 'Drill ice in the blue ground and pipe the propellant to the hub.', test: (s) => s.made('propellant') >= 1 },
  { id: 'station', name: 'Trade goods between two stations', hint: 'Research cargo drones. One station supplies, the other requests.', test: (s) => s.count.drone > 0 },
  { id: 'train', name: 'Run a train', hint: 'Research railways, select a station and draw a line to a distant one.', test: (s) => s.count.train > 0 },
  { id: 'rate60', name: 'Make 600 metal a minute', hint: 'More mines, more smelters. Copy a block that works.', test: (s) => s.rate('metal') >= 10 },
];
