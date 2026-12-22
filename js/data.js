'use strict';

// All content and balance. Rates are per second of play; the calendar runs at
// one month per second, so nothing here is meant as a real-time figure.

const TICK = 0.1;            // seconds per simulation step
const YEARS_PER_SEC = 1 / 12;

// ---------------------------------------------------------------- goods
// shape: how the item is drawn on belts, so color is never the only cue
const ITEMS = {
  ore:         { name: 'Ore',            color: '#c98a5e', shape: 'rock',    kind: 'raw',  desc: 'Mixed rock, rich in iron, aluminum, titanium and silicon oxides.' },
  ice:         { name: 'Ice',            color: '#a9e4ff', shape: 'diamond', kind: 'raw',  desc: 'Water ice. The start of every fuel.' },
  carbon:      { name: 'Carbon',         color: '#8f98a8', shape: 'rock',    kind: 'raw',  desc: 'Coal, carbonates or tar, depending on the world.' },
  rare:        { name: 'Rare elements',  color: '#c48bff', shape: 'diamond', kind: 'raw',  desc: 'Rare earths, uranium and thorium.' },
  plasma:      { name: 'Plasma',         color: '#ff8a47', shape: 'drop',    kind: 'raw',  fluid: true, desc: 'Lifted off the Sun: about three quarters hydrogen, one quarter helium.' },
  metal:       { name: 'Metal',          color: '#d4dde8', shape: 'bar',     kind: 'made', desc: 'Structural metal.' },
  silicon:     { name: 'Silicon',        color: '#6a93ff', shape: 'square',  kind: 'made', desc: 'Refined silicon for chips and solar cells.' },
  propellant:  { name: 'Propellant',     color: '#8dffa8', shape: 'drop',    kind: 'made', fluid: true, desc: 'Rocket fuel and oxidizer.' },
  hydrogen:    { name: 'Hydrogen',       color: '#ffa3cd', shape: 'drop',    kind: 'made', fluid: true, desc: 'Reducing agent and fusion fuel.' },
  helium:      { name: 'Helium',         color: '#ffe58a', shape: 'drop',    kind: 'made', fluid: true, desc: 'The fuel that lets an engine outshine the Sun.' },
  electronics: { name: 'Electronics',    color: '#45e0a0', shape: 'square',  kind: 'made', desc: 'Chips and control systems.' },
  parts:       { name: 'Machine parts',  color: '#ffb957', shape: 'gear',    kind: 'made', desc: 'Motors, bearings, valves.' },
  composites:  { name: 'Composites',     color: '#7f9fb0', shape: 'bar',     kind: 'made', desc: 'Carbon fiber and nanotube laminates.' },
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
  composites:  { name: 'Carbon fiber',         at: 'mill', t: 2,      in: { carbon: 2 },              out: { composites: 1 }, power: 1 },
  nanotubes:   { name: 'Nanotubes',            at: 'mill', t: 2,      in: { carbon: 2, hydrogen: 1 }, out: { composites: 3 }, power: 1.6, tech: 'nanotubes', desc: 'Three times the yield, given a little hydrogen.' },
  foil:        { name: 'Mirror foil',          at: 'foilmill', t: 1,  in: { metal: 1 },               out: { foil: 2 },   power: 1 },
  volatiles:   { name: 'Baking rock',          at: 'separator', t: 4, in: { ore: 10 },                out: { hydrogen: 2, helium: 1 }, power: 1.6, vent: true, desc: 'Drives trapped solar wind out of plain ground. Slow, but works anywhere there is ore. Gas you do not collect is let go.' },
  separation:  { name: 'Splitting plasma',     at: 'separator', t: 1, in: { plasma: 4 },              out: { hydrogen: 3, helium: 1 }, power: 1, tech: 'lifting', vent: true, desc: 'Sorts solar plasma into hydrogen and helium. Gas you do not collect falls back into the Sun.' },
  foil_c:      { name: 'Carbon foil',          at: 'foilmill', t: 1,  in: { composites: 1 },          out: { foil: 8 },   power: 1, tech: 'foil2', desc: 'Woven from nanotubes, so thin that four times as much comes from each unit.' },
  leaching:    { name: 'Rare elements from rock', at: 'separator', t: 4, in: { ore: 12 },             out: { rare: 1 },   power: 2, tech: 'leaching', desc: 'Every rock holds a trace of everything. Slow and hungry, but no deposit is needed.' },
  cores:       { name: 'Fusion cores',         at: 'yard', t: 4,      in: { sc: 2, parts: 3, helium: 2 }, out: { cores: 1 }, power: 1 },
  collectors:  { name: 'Launch collectors',    at: 'launcher', t: 5,  in: { foil: 10, electronics: 1 }, out: {}, launch: 5, power: 1, desc: 'Five sun-tracking mirrors join the swarm.' },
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
  fission: { name: 'Fission plant', cat: 'power', size: [4, 4], power: -3000, cost: { metal: 80, parts: 40, electronics: 20 }, fuel: { rare: 0.05 }, heat: 0.3, tech: 'fission',
    desc: 'Steady power anywhere, burning a trickle of rare elements.' },
  pylon: { name: 'Pylon', cat: 'power', size: [1, 1], power: 0, cost: { metal: 3 }, reach: 8, link: 18,
    desc: 'Powers everything in range and links to other pylons by itself.' },
  pylon2: { name: 'High pylon', cat: 'power', size: [2, 2], power: 0, cost: { metal: 12, electronics: 2 }, reach: 16, link: 46, tech: 'grid',
    desc: 'Twice the reach, and long spans between sites.' },
  lab: { name: 'Lab', cat: 'support', size: [3, 3], power: 120, cost: { metal: 20, parts: 6, electronics: 6 }, lab: 1,
    desc: 'Studies the current technology using goods from the hub, or belted straight in.' },
  station: { name: 'Station', cat: 'transport', size: [3, 3], power: 40, cost: { metal: 25, parts: 10, electronics: 4 }, slots: 4, store: 300, drones: 3, range: 26, tech: 'drones',
    desc: 'Stores goods and trades them with other stations. Drones cover short hops; draw a train line for long ones.' },
  depot: { name: 'Warehouse', cat: 'transport', size: [4, 4], power: 40, cost: { metal: 80, parts: 20, electronics: 8 }, slots: 2, store: 6000, drones: 3, range: 26, tech: 'rail',
    desc: 'A station with room for twenty times as much of two goods. Set them to store and it takes any surplus.' },
  radiator: { name: 'Radiator', cat: 'support', size: [2, 4], power: 0, cost: { metal: 40, parts: 10 }, radiate: 4000, range: 20, tech: 'radiators',
    desc: 'On a world without thick air, heat only leaves by shining away. Carries heat off everything nearby.' },
  replicator: { name: 'Replicator', cat: 'support', size: [5, 5], power: 1200, cost: { metal: 200, parts: 120, electronics: 80 }, replicate: 4, tech: 'replicator',
    desc: 'A workshop that builds workshops. Choose a block of buildings and an area, and it fills the area with copies as fast as goods allow.' },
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
  foilmill: { name: 'Foil mill', cat: 'make', size: [3, 3], power: 160, cost: { metal: 25, parts: 10, electronics: 4 }, def: 'foil', tech: 'foil',
    desc: 'Rolls metal into film a few atoms thick.' },
  separator: { name: 'Separator', cat: 'process', size: [3, 4], power: 320, cost: { metal: 40, parts: 20, electronics: 12 }, def: 'volatiles', tech: 'isotopes',
    desc: 'Pulls hydrogen and helium out of rock, or out of solar plasma.' },
  yard: { name: 'Assembly yard', cat: 'make', size: [5, 4], power: 600, cost: { metal: 120, parts: 60, electronics: 40, sc: 20 }, def: 'cores', tech: 'fusion',
    desc: 'Puts fusion cores together.' },
  fusion: { name: 'Fusion plant', cat: 'power', size: [4, 4], power: -30000, cost: { metal: 200, parts: 100, sc: 40, cores: 4 }, fuel: { hydrogen: 0.4 }, heat: 0.3, param: 'fusion', tech: 'fusion',
    desc: 'Ten fission plants in one, burning hydrogen.' },
  receiver: { name: 'Beam receiver', cat: 'power', size: [4, 4], power: -20000, cost: { metal: 120, silicon: 80, electronics: 40, sc: 10 }, beam: true, tech: 'beam',
    desc: 'Turns power beamed from the swarm into current, on any world. Each collector can feed 2 MW.' },
  launcher: { name: 'Swarm launcher', cat: 'solar', size: [4, 5], power: 1500, cost: { metal: 200, parts: 100, electronics: 60, sc: 20 }, def: 'collectors', tech: 'swarm', airless: true,
    desc: 'Throws thin collectors into orbit around the Sun. The more of the Sun they cover, the more power there is for engines.' },
  mirror: { name: 'Statite mirror', cat: 'star', size: [7, 3], power: 0, cost: { metal: 100, parts: 60, electronics: 60 }, takes: { foil: 20 }, mirror: 20000, tech: 'statites', pull: true, on: ['sun'],
    desc: 'A giant sail held up by sunlight. Reflected light pulls the Sun towards it, very gently. Feed it foil and it grows.' },
  intake: { name: 'Plasma intake', cat: 'star', size: [5, 5], stellar: true, power: 1.91e20, cost: { metal: 300, parts: 120, sc: 80 }, extract: ['plasma'], anywhere: true, rate: 10, heat: 0.01, wear: { parts: 0.02, sc: 0.004 }, tech: 'lifting', on: ['sun'],
    desc: 'Heats a patch of the Sun and lifts the plasma off it with magnetic fields. Needs stellar amounts of power.' },
  sreceiver: { name: 'Stellar receiver', cat: 'star', size: [5, 5], stellar: true, power: -4e20, cost: { metal: 200, silicon: 200, electronics: 80, sc: 40 }, swarm: true, tech: 'lifting', on: ['sun'],
    desc: 'Gathers light from the swarm on the scale an engine needs.' },
  sreactor: { name: 'Stellar reactor', cat: 'star', size: [6, 6], stellar: true, power: -2.6e21, cost: { metal: 400, parts: 200, sc: 150, cores: 40 }, fuel: { helium: 1 }, heat: 0.02, wear: { parts: 0.03, cores: 0.002 }, tech: 'hefusion', on: ['sun'],
    desc: 'Burns helium into oxygen. The only source that can outshine the Sun.' },
  sradiator: { name: 'Stellar radiator', cat: 'star', size: [3, 7], power: 0, cost: { metal: 200, parts: 60, composites: 100 }, radiate: 5e19, range: 26, tech: 'lifting', on: ['sun'],
    desc: 'Thousands of kilometers of glowing ribbon. Engines this close to the Sun slow down without them.' },
  startug: { name: 'Star tug', cat: 'star', size: [7, 7], stellar: true, power: 2e20, jet: { flow: 10, v: 2e6 }, pull: true, share: 0.96, ballast: 'metal', takes: { metal: 4 }, cost: { metal: 800, parts: 300, sc: 250, cores: 20 }, burns: ['hydrogen', 'plasma'], heat: 0.02, wear: { parts: 0.03, sc: 0.006 }, tech: 'startug', on: ['sun'],
    desc: 'One very fast jet, aimed to miss the Sun by a little. The engine is held in front by its own weight, and its gravity pulls the Sun along. It needs ballast to pull with.' },
  scoop: { name: 'Gas scoop', cat: 'extract', size: [5, 3], power: 700, cost: { metal: 60, parts: 30, electronics: 15 }, extract: ['hydrogen'], also: { helium: 0.25 }, anywhere: { jupiter: 1, jupiter_o: 0.4 }, rate: 4, tech: 'scoops', on: ['jupiter', 'jupiter_o'],
    desc: 'Breathes in the air of a giant planet and sorts it into hydrogen and helium. From orbit it dips a hose, at less than half the rate.' },
  polarjet: { name: 'Polar jet', cat: 'star', size: [4, 6], stellar: true, power: 1.25e20, jet: { flow: 10, v: 5e5 }, cost: { metal: 300, parts: 150, sc: 100 }, burns: ['hydrogen', 'plasma'], heat: 0.02, wear: { parts: 0.02, sc: 0.004 }, tech: 'nozzles', on: ['sun'],
    desc: 'A magnetic nozzle that aims hot plasma straight away from the Sun. The Sun is pushed the other way.' },
  twinjet: { name: 'Twin-jet engine', cat: 'star', size: [6, 7], stellar: true, power: 7.2e20, jet: { flow: 10, v: 1.2e6 }, cost: { metal: 500, parts: 250, sc: 200, cores: 40 }, burns: ['hydrogen', 'plasma'], heat: 0.02, wear: { parts: 0.03, sc: 0.006, cores: 0.001 }, tech: 'twinjet', on: ['sun'],
    desc: 'Fires one jet out into space and one at the Sun, which holds the engine up and pushes the Sun away from it.' },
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
  cycler: { name: 'Cycler', from: ['dock'], to: ['dock', 'catcher'], stream: 120, base: 6, slow: 2.4, apart: true, space: true, cost: { metal: 1500, parts: 500, electronics: 300, sc: 100 }, tech: 'cyclers',
    desc: 'A string of huge ships that never stop, coasting past two worlds forever. Costly to start, then a steady river of goods with no fuel at all.' },
  tug: { name: 'Tug', space: true, from: ['dock'], to: ['dock', 'catcher'], cap: 300, load: 3, base: 2, slow: 1.4, vehicle: { metal: 100, parts: 60, electronics: 40 }, tech: 'orbit', fuel: true,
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
  moon: { name: 'Moon', body: 'moon', size: 512, sun: 1, air: 0, cool: 9000, gravity: 0.17, seed: 11, fuel: 8, cable: 500,
    theme: { base: '#2b2e36', lo: '#1d2027', hi: '#454955', rock: '#5d616e' },
    rough: 0.62, crater: 70, start: [256, 408],
    deposits: { ore: 90, rare: 26 }, polar: { ice: 60, band: 0.2 }, near: { ore: 3, ice: 1, rare: 1 },
    desc: 'Low gravity, no air, metal everywhere, and ice in the shadowed polar craters.' },
  mercury: { name: 'Mercury', body: 'mercury', size: 512, sun: 6.7, air: 0, cool: 4500, gravity: 0.38, seed: 37, fuel: 14, cable: 0,
    theme: { base: '#39342f', lo: '#26221f', hi: '#5c544b', rock: '#756a5e' }, rough: 0.63, crater: 95, start: [256, 420],
    deposits: { ore: 120, rare: 30 }, rich: 1.8, polar: { ice: 24, band: 0.12 }, near: { ore: 4, rare: 1, ice: 1 },
    desc: 'Fierce sunlight and more metal than anywhere. The best place to build a swarm.' },
  ceres: { name: 'Ceres', body: 'ceres', size: 384, sun: 0.13, air: 0, cool: 14000, gravity: 0.03, seed: 53, fuel: 3, cable: 120,
    theme: { base: '#2e2d2b', lo: '#1f1e1d', hi: '#4a4845', rock: '#64615c' }, rough: 0.64, crater: 60, start: [192, 192],
    deposits: { ice: 70, carbon: 40, ore: 34, rare: 22 }, rich: 1.3, near: { ice: 2, carbon: 1, ore: 2, rare: 1 },
    desc: 'The largest asteroid: half ice, with carbon and metal, and almost no gravity to climb out of.' },
  mars: { name: 'Mars', body: 'mars', size: 512, sun: 0.4, air: 0.01, cool: 30000, gravity: 0.38, seed: 41, fuel: 18, cable: 1200,
    theme: { base: '#5a3324', lo: '#3f241b', hi: '#8a5337', rock: '#8b6350' }, rough: 0.65, crater: 40, start: [256, 256],
    deposits: { ore: 80, carbon: 60, ice: 44, rare: 20 }, near: { ore: 3, carbon: 2, ice: 1, rare: 1 },
    desc: 'Carbon, water and room to spread out. The thin air stops mass drivers, but an elevator stands easily here.' },
  jupiter: { name: 'Jupiter', body: 'jupiter', size: 384, sun: 0.03, air: 1, gravity: 2.5, seed: 67, fuel: 90, cable: 0, start: [192, 192],
    theme: { base: '#a9805c', lo: '#6d4a35', hi: '#d9bd97', rock: '#8a6448' }, bands: ['#a9805c', '#cfae86', '#8a5c42', '#d9c3a0', '#b08a66', '#74503b', '#c8a47c'],
    desc: 'Factories hung from balloons in the cloud tops. Nothing here but hydrogen and helium, without end, and a very long way up.' },
  sun: { name: 'The Sun', body: 'sun', kind: 'sun', space: true, size: 320, sun: 60, air: 0, cool: 6e19, gravity: 0, seed: 1, fuel: 2, disc: 40, start: [160, 74],
    theme: {}, desc: 'Close orbit, seen from the side, with the poles at the top and bottom. Engines go here. Where you put one decides which way it pushes.' },
  earth_o: { name: 'Earth orbit', body: 'earth', orbit: true },
  moon_o: { name: 'Moon orbit', body: 'moon', orbit: true },
  mercury_o: { name: 'Mercury orbit', body: 'mercury', orbit: true },
  ceres_o: { name: 'Ceres orbit', body: 'ceres', orbit: true },
  mars_o: { name: 'Mars orbit', body: 'mars', orbit: true },
  jupiter_o: { name: 'Jupiter orbit', body: 'jupiter', orbit: true },
};
for (const k of Object.keys(WORLDS)) {
  const w = WORLDS[k];
  w.kind = w.kind || (w.orbit ? 'orbit' : 'surface');
  if (w.orbit) Object.assign(w, { space: true, size: 256, sun: Math.max(w.body === 'earth' ? 1 : 0, WORLDS[w.body].sun) * 1.3, air: 0, cool: 9000, gravity: 0, seed: 1, fuel: 1, theme: {}, desc: `Open space above ${WORLDS[w.body].name}. No ground, no weather, steady sunlight.` });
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
// a few real neighbors: distance in parsecs, direction made up for a flat sky
const NEIGHBOURS = [['Alpha Centauri', 1.34, 205], ["Barnard's Star", 1.83, 75], ['Sirius', 2.64, 285], ['Epsilon Eridani', 3.2, 150], ['Procyon', 3.5, 320], ['Tau Ceti', 3.65, 238],
  ['Altair', 5.1, 98], ['Vega', 7.7, 42], ['Fomalhaut', 7.7, 262], ['Pollux', 10.4, 338], ['Arcturus', 11.3, 118], ['Capella', 13.1, 302], ['Castor', 15.6, 18], ['Aldebaran', 20, 222], ['Regulus', 24.3, 165], ['Alioth', 25.3, 58], ['Mizar', 25.4, 352], ['Gacrux', 27.2, 190], ['Algol', 27.6, 275], ['Achernar', 42.7, 130], ['Spica', 76, 210]];

const SITE_KIT = { cost: { metal: 200, parts: 80, electronics: 30, silicon: 50, propellant: 60 }, stock: { metal: 200, parts: 80, electronics: 30, silicon: 50 } };

// ---------------------------------------------------------------- the Sun and its engines
// One unit of plasma, hydrogen or helium per second at the Sun stands for UNIT
// kilograms per second. Everything else about engines is in SI units.
const STAR = {
  UNIT: 1e11,
  REACTOR_EFF: 0.3,
  FULL: 1e6,                 // collectors that would cover the whole Sun
  BEAM: 2000,                // kW each collector can send to receivers on worlds
  SWARM_LIFE: 2000,          // years a collector lasts
  FOIL_LIFE: 5000,           // years foil lasts in a mirror
  MIRROR_FULL: 2e6,          // foil in a mirror that covers half the sky
  WEAR_TIME: 500,            // years for an unserviced engine to lose most of its output
  BAND: 12,                  // degrees either side of the planets' plane kept clear of jets
  DEADLINE: 2e6,             // years
  BLAST: 4,                  // parsecs
  BLAST_ANGLE: 0,            // degrees clockwise from north
  GRADES: [                  // final distance in parsecs
    { to: 8, name: 'Sterilized', win: false, text: 'The blast strips the ozone away and boils the seas. Nothing on Earth lives through it.' },
    { to: 20, name: 'Severe damage', win: false, text: 'Cosmic rays and a sky full of X-rays. Some things survive, deep down.' },
    { to: 50, name: 'Safe', win: true, text: 'A second sun in the sky for a season, and a thin shower of radiation. Life goes on.' },
    { to: Infinity, name: 'Untouched', win: true, text: 'A bright new star, for a while. Nobody would have known.' },
  ],
  TUG_DISTANCE: 2.5e9,       // meters from the Sun's center to a star tug
  BALLAST: 5e14,             // kilograms that one unit of ballast stands for
  BURN_SPEED: 10000,         // years per second of play in burn time
};

// ---------------------------------------------------------------- technology
// near: neighbors in the web. Any one known neighbor makes a node available.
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
  fibre:      { name: 'Carbon fiber',       branch: 'mat', x: -1, y: 1, near: ['landing', 'carbothermic'], cost: { metal: 150, parts: 40 }, real: 'now', desc: 'Light, strong and made from almost nothing but carbon.', gives: 'Composite mill, recipe: composite parts' },
  nanotubes:  { name: 'Nanotubes',          branch: 'mat', x: -2, y: 1, near: ['fibre', 'doping'], cost: { composites: 150, electronics: 100 }, real: 'soon', desc: 'Grown in bulk instead of by the gram.', gives: 'Recipe: nanotubes' },
  cable:      { name: 'Flawless cable',     branch: 'mat', x: -2, y: 2, near: ['nanotubes', 'elevator'], cost: { composites: 1500, electronics: 600 }, real: 'far', desc: 'Nanotube cable without a single defect over 100,000 km. The only thing strong enough for Earth.', gives: 'Elevators on Earth' },
  grid:       { name: 'High-voltage grid',  branch: 'power', x: 1, y: 0, near: ['landing'], cost: { metal: 150, electronics: 20 }, real: 'now', desc: 'Long spans and wide coverage.', gives: 'High pylon' },
  fission:    { name: 'Fission power',      branch: 'power', x: 2, y: 0, near: ['grid'], cost: { parts: 100, electronics: 80 }, real: 'now', desc: 'Compact reactors for places the Sun does not reach.', gives: 'Fission plant' },
  rockets:    { name: 'Reusable rockets',   branch: 'launch', x: 0, y: 1, near: ['landing', 'fibre', 'grid'], cost: { parts: 120, electronics: 60 }, real: 'now', desc: 'The first way off the ground, and the way to found a new site.', gives: 'Launch pad and rockets' },
  driver:     { name: 'Mass drivers',       branch: 'launch', x: 1, y: 1, near: ['rockets', 'grid'], cost: { metal: 600, electronics: 200, sc: 40 }, real: 'soon', desc: 'An electromagnetic track that throws cargo off airless worlds.', gives: 'Mass driver and catcher' },
  orbit:      { name: 'Orbital docks',      branch: 'launch', x: 0, y: 2, near: ['rockets', 'driver'], cost: { metal: 400, parts: 150, electronics: 80 }, real: 'soon', desc: 'Docks and slow, frugal tugs between orbits.', gives: 'Dock and tugs' },
  elevator:   { name: 'Space elevators',    branch: 'launch', x: -1, y: 2, near: ['orbit', 'fibre'], cost: { composites: 300, electronics: 200 }, real: 'soon', desc: 'Existing fibers are strong enough for a cable down to the Moon.', gives: 'Elevator base, for low gravity' },
  mk2:        { name: 'Second generation',  branch: 'auto', x: -1, y: -2, near: ['overclock', 'swarmbots'], cost: { parts: 400, electronics: 250 }, real: 'soon', desc: 'Every machine rebuilt around ten times the output.', gives: 'Mk 2 buildings: ten times the output' },
  belts3:     { name: 'Pallet belts',       branch: 'auto', x: -2, y: -2, near: ['belts2', 'mk2'], cost: { composites: 400, sc: 150, parts: 600 }, real: 'soon', desc: 'Superconducting tracks carrying whole pallets.', gives: 'Pallet belt and plasma stream' },
  mk3:        { name: 'Third generation',   branch: 'auto', x: -1, y: -3, near: ['mk2', 'belts3'], cost: { parts: 5000, electronics: 3500, sc: 1000 }, real: 'far', desc: 'A hundred times the first machines, from the same footprint.', gives: 'Mk 3 buildings: a hundred times the output' },
  isotopes:   { name: 'Isotope separation', branch: 'power', x: 3, y: 0, near: ['fission'], cost: { electronics: 200, sc: 40 }, real: 'now', desc: 'Gas out of rock, atom by atom.', gives: 'Separator: hydrogen and helium from ore' },
  fusion:     { name: 'Fusion power',       branch: 'power', x: 4, y: 0, near: ['isotopes'], cost: { parts: 800, electronics: 500, sc: 300 }, real: 'soon', desc: 'Deuterium and tritium first, then anything hydrogen offers.', gives: 'Fusion plant, assembly yard for fusion cores' },
  hefusion:   { name: 'Helium burning',     branch: 'star', x: 5, y: 0, near: ['fusion', 'lifting'], cost: { cores: 300, sc: 2500, electronics: 5000 }, real: 'far', desc: 'The reaction that runs red giants, held in a bottle.', gives: 'Stellar reactor' },
  foil:       { name: 'Ultrathin foil',     branch: 'solar', x: 2, y: 1, near: ['driver', 'fission', 'grid'], cost: { metal: 500, electronics: 150 }, real: 'soon', desc: 'A square kilometer that weighs a few hundred kilograms.', gives: 'Foil mill' },
  swarm:      { name: 'Solar swarm',        branch: 'solar', x: 3, y: 1, near: ['foil', 'isotopes'], cost: { foil: 600, electronics: 300, parts: 300 }, real: 'soon', desc: 'Not one shell but millions of separate collectors, each on its own orbit.', gives: 'Swarm launcher' },
  beam:       { name: 'Power beaming',      branch: 'solar', x: 3, y: 2, near: ['swarm'], cost: { electronics: 500, sc: 150 }, real: 'soon', desc: 'Microwaves from the swarm to anywhere in the solar system.', gives: 'Beam receiver' },
  statites:   { name: 'Statites',           branch: 'solar', x: 4, y: 2, near: ['swarm', 'beam'], cost: { foil: 3000, electronics: 400 }, real: 'soon', desc: 'Mirrors so light that sunshine alone holds them still.', gives: 'Statite mirror: the first push on the Sun' },
  lifting:    { name: 'Star lifting',       branch: 'star', x: 4, y: 1, near: ['swarm', 'fusion', 'statites'], cost: { sc: 1500, electronics: 2500, parts: 2500 }, real: 'far', desc: 'Raising matter off the surface of the Sun with its own light.', gives: 'Plasma intake, stellar receiver, splitting plasma' },
  nozzles:    { name: 'Magnetic nozzles',   branch: 'star', x: 5, y: 2, near: ['lifting', 'statites'], cost: { sc: 4000, electronics: 3000 }, real: 'far', desc: 'Fields that hold a jet wider than a planet.', gives: 'Polar jet' },
  twinjet:    { name: 'Twin-jet engine',    branch: 'star', x: 6, y: 1, near: ['nozzles', 'hefusion'], cost: { cores: 1200, sc: 8000, electronics: 8000 }, real: 'far', desc: 'One jet to push, one to stay in place.', gives: 'Twin-jet engine' },
  // refinements: the same buildings, better
  labs2:      { name: 'Modeling',          branch: 'auto', x: 2, y: -2, near: ['drones2', 'radiators'], cost: { parts: 250, electronics: 250 }, real: 'now', desc: 'Test it in the computer first.', gives: 'Labs work three times as fast', params: { labs: 3 } },
  replicator: { name: 'Replicators',        branch: 'auto', x: 0, y: -3, near: ['swarmbots', 'mk2'], cost: { parts: 800, electronics: 500 }, real: 'soon', desc: 'Machines that copy machines. Proposed for the Moon in 1980, and waiting ever since.', gives: 'Replicator: fills an area with copies of a block' },
  replicator2: { name: 'Self-copying plants', branch: 'auto', x: 1, y: -3, near: ['replicator'], cost: { parts: 5000, electronics: 4000, sc: 500 }, real: 'far', desc: 'Every copy lends a hand with the next.', gives: 'Replicators work eight times as fast', params: { replicate: 8 } },
  mining2:    { name: 'Deep mining',        branch: 'mat', x: -3, y: -1, near: ['belts2', 'superconductors'], cost: { parts: 500, composites: 200 }, real: 'soon', desc: 'Follow the good rock down instead of scraping the top.', gives: 'Mines and drills dig twice as fast', params: { mining: 2 } },
  radiators:  { name: 'Hot radiators',      branch: 'power', x: 2, y: -1, near: ['rail', 'fission', 'grid'], cost: { metal: 200, electronics: 40 }, real: 'now', desc: 'The hotter a radiator runs, the less of it you need.', gives: 'Radiator' },
  radiators2: { name: 'Droplet radiators',  branch: 'power', x: 3, y: -2, near: ['radiators', 'motors', 'labs2'], cost: { sc: 200, composites: 300, parts: 800 }, real: 'soon', desc: 'Sprays of molten metal that cool in flight and are caught again.', gives: 'Radiators carry off three times the heat', params: { radiate: 3 } },
  motors:     { name: 'Lossless motors',    branch: 'power', x: 3, y: -1, near: ['radiators', 'isotopes'], cost: { sc: 250, parts: 600 }, real: 'soon', desc: 'Superconducting windings all through the factory.', gives: 'Machines use 40% less power', params: { power: 0.6 } },
  leaching:   { name: 'Leaching',           branch: 'mat', x: 4, y: -1, near: ['isotopes', 'motors'], cost: { electronics: 400, sc: 80 }, real: 'now', desc: 'Patient chemistry on plain rock.', gives: 'Recipe: rare elements from ore' },
  fusion2:    { name: 'Clean fusion',       branch: 'power', x: 5, y: -1, near: ['fusion', 'leaching'], cost: { cores: 80, sc: 800, electronics: 1500 }, real: 'far', desc: 'Helium-3 burns without a storm of neutrons, and nearly all of it becomes current.', gives: 'Fusion plants give three times the power', params: { fusion: 3 } },
  rockets2:   { name: 'Nuclear rockets',    branch: 'launch', x: 1, y: 2, near: ['orbit', 'driver'], cost: { parts: 500, electronics: 400, rare: 150 }, real: 'soon', desc: 'A reactor heats the propellant. Tested on the ground in the 1960s.', gives: 'Rockets and tugs: half the propellant, 60% faster', params: { fuel: 0.5, speed_rocket: 1.6, speed_tug: 1.6 } },
  driver2:    { name: 'Superconducting launch', branch: 'launch', x: 1, y: 3, near: ['rockets2', 'foil2'], cost: { sc: 400, parts: 1200 }, real: 'soon', desc: 'Longer tracks, stiffer cables, no gaps between loads.', gives: 'Mass drivers and elevators carry three times as much', params: { cap_driver: 3, cap_elevator: 3 } },
  foil2:      { name: 'Carbon foil',        branch: 'solar', x: 2, y: 2, near: ['foil', 'rockets2', 'beam'], cost: { composites: 800, electronics: 300 }, real: 'soon', desc: 'A few atoms of carbon under one of metal.', gives: 'Recipe: carbon foil' },
  swarmlife:  { name: 'Self-mending swarm', branch: 'solar', x: 3, y: 3, near: ['beam', 'statites'], cost: { electronics: 2500, sc: 400 }, real: 'far', desc: 'Collectors that patch, steer and replace each other.', gives: 'Collectors last ten times as long', params: { swarmLife: 10 } },
  scoops:     { name: 'Gas scoops',         branch: 'launch', x: 2, y: 3, near: ['driver2', 'foil2', 'rockets2'], cost: { composites: 400, parts: 600, electronics: 300 }, real: 'soon', desc: 'Jupiter has more hydrogen than everything else together. Hang a factory in it.', gives: 'Gas scoop, for Jupiter' },
  cyclers:    { name: 'Cyclers',            branch: 'launch', x: 0, y: 3, near: ['orbit', 'elevator', 'driver2'], cost: { metal: 900, parts: 900, electronics: 500, sc: 100 }, real: 'soon', desc: 'An orbit that meets two planets again and again. Get up to speed once.', gives: 'Cycler lines between docks at different planets' },
  startug:    { name: 'Star tug',           branch: 'star', x: 6, y: 0, near: ['hefusion', 'twinjet'], cost: { cores: 900, sc: 9000, electronics: 9000 }, real: 'far', desc: 'Do not push. Hang in front and let gravity do the holding.', gives: 'Star tug: pulls the Sun with one fast jet' },
  nozzles2:   { name: 'Hotter polar jets',  branch: 'star', x: 6, y: 2, near: ['nozzles'], cost: { sc: 12000, electronics: 8000 }, real: 'far', desc: 'The same plasma, thrown harder.', gives: 'Polar jets: 60% more exhaust speed', params: { jet_polarjet: 1.6 } },
  twinjet2:   { name: 'Ultrahot jets',      branch: 'star', x: 7, y: 1, near: ['twinjet'], cost: { cores: 6000, sc: 25000, electronics: 25000 }, real: 'far', desc: 'Speed costs power by the square, and the Sun has plenty.', gives: 'Twin jets: twice the exhaust speed', params: { jet_twinjet: 2 } },
};

const START_WORLD = 'earth';
const START_WORLDS = ['earth', 'moon', 'mars', 'mercury', 'ceres'];
// what a new game may already know
const START_TECH = {
  none: [],
  some: ['overclock', 'drones', 'rail', 'belts2', 'swarmbots', 'carbothermic', 'doping', 'superconductors', 'fibre', 'grid', 'fission', 'rockets', 'radiators'],
  all: Object.keys(TECHS),
};
// ready-made settings for a new game
const PRESETS = {
  standard: { name: 'Standard', desc: 'Two million years to get 20 parsecs away.', opts: {} },
  slow: { name: 'Slow light', desc: 'A hundred million years. Long enough for mirrors alone.', opts: { deadline: 1e8 } },
  endless: { name: 'Endless', desc: 'No supernova. See how far you can take the Sun.', opts: { endless: true } },
  creative: { name: 'Creative', desc: 'Everything known, and nothing costs anything.', opts: { creative: true, endless: true } },
};
const START_STOCK = { metal: 260, parts: 90, electronics: 30, silicon: 60 };
// The hub slowly makes these by itself while the stock is nearly empty, so no
// position is ever a dead end.
const HUB_TRICKLE = { metal: [40, 0.6], parts: [20, 0.2], silicon: [16, 0.15], electronics: [10, 0.08] };
const BUILD_SPEED = 3;           // buildings started per second on each map
const STRAY_TIME = 2;            // seconds before an unwanted item is carried back to the hub
const HUB_RESERVE = [0, 60, 200, 600]; // by tier: belts and drones out of a hub leave this much of each good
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
  { id: 'mk2', name: 'Upgrade a machine to Mk 2', hint: 'Research second generation, then select a building or use the upgrade tool.', test: (s) => [...s.index.values()].some(e => e.tier > 1) },
  { id: 'rate60', name: 'Make 600 metal a minute', hint: 'More mines, more smelters. Copy a block that works.', test: (s) => s.rate('metal') >= 10 },
  { id: 'copies', name: 'Let machines build machines', hint: 'A replicator fills an area with copies of a block. The block needs its own station.', test: (s) => s.mapList.some(m => m.fields.some(f => f.n > 0)) },
  { id: 'swarm', name: 'Launch the first collectors', hint: 'Foil and electronics go into a swarm launcher on an airless world. Mercury is ideal.', test: (s) => s.star.launched > 0 },
  { id: 'nudge', name: 'Move the Sun 1 meter', hint: 'Land a hub at the Sun and feed foil to a statite mirror.', test: (s) => s.star.moved() >= 1 },
  { id: 'jet', name: 'Light a jet', hint: 'Plasma intakes, stellar receivers and a polar jet, joined by plasma pipes near one of the poles.', test: (s) => s.star.jets > 0 },
  { id: 'cores', name: 'Assemble a fusion core', hint: 'Helium comes out of plain rock in a separator, or out of the Sun. The assembly yard does the rest.', test: (s) => s.made('cores') >= 1 },
  { id: 'course', name: 'Set a course to safety', hint: 'Select the Sun to see where this push would leave it at the deadline. Past 20 parsecs, life on Earth goes on.', test: (s) => { const st = s.star; return isFinite(st.deadline) && !st.nova && Math.hypot(st.push[0], st.push[1]) > 1 && st.gap(st.forecast(st.push, st.flow * STAR.UNIT)) >= 20; } },
  { id: 'parsec', name: 'Move the Sun one parsec', hint: 'Start burn time. The push has to be kept up for hundreds of thousands of years.', test: (s) => s.star.moved() >= PHYS.PC },
];
