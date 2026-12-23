// Items, recipes, buildables, and all balance numbers. No drawing and no rules here.
export const CELL = 4.4;
export const ORBIT = 600;            // seconds of play for one orbit
export const KWH = 0.153;            // one kW-minute of play, shown in kWh of orbit time

export const ITEMS = {
  scrap:    { n: 'Aluminum scrap', d: 'Skin and stringers from broken satellites.' },
  polymer:  { n: 'Polymer', d: 'Tank liners, brackets, cable ties. Cuts and welds easily.' },
  foil:     { n: 'Foil blanket', d: 'Multi-layer insulation. It stops radiated heat.' },
  wire:     { n: 'Wire', d: 'Harness copper, still in its sleeve.' },
  ice:      { n: 'Ice', d: 'Ring ice or frozen coolant. Melt it in a water processor.' },
  iron:     { n: 'Nickel-iron ore', d: 'Cut it from a boulder. Smelts into steel.' },
  silica:   { n: 'Silicate ore', d: 'Cut it from a boulder. Smelts into glass.' },
  titanium: { n: 'Titanium strut', d: 'Load-bearing parts of a wreck.' },
  lithium:  { n: 'Lithium cell', d: 'It still holds a charge.' },
  chip:     { n: 'Avionics board', d: 'Radiation-hard electronics from a wreck.' },
  alloy:    { n: 'Aluminum ingot', d: 'Clean metal from the furnace.' },
  steel:    { n: 'Steel plate', d: 'Heavy, strong, magnetic.' },
  glass:    { n: 'Glass', d: 'Fused silica for windows and lenses.' },
  seedp:    { n: 'Potato eyes', d: 'Plant them in a hydroponic rack.' },
  seedl:    { n: 'Lettuce seeds', d: 'Plant them in a hydroponic rack. Grows fast.' },
  potato:   { n: 'Potato', d: 'Edible raw. Better cooked.', food: 12, water: 2 },
  lettuce:  { n: 'Lettuce', d: 'Crisp and mostly water.', food: 14, water: 10 },
  ration:   { n: 'Ration bar', d: 'Dense and dry.', food: 32, water: -4 },
  meal:     { n: 'Hot meal', d: 'Potatoes and greens. It also warms you.', food: 60, water: 12, warm: 25 },
  pouch:    { n: 'Water pouch', d: 'Half a liter to drink anywhere.', food: 0, water: 42 },
  patch:    { n: 'Hull patch', d: 'Seals one puncture. Aim at a leak and hold.' },
  n2:       { n: 'Gas bottle', d: 'Nitrogen and oxygen. Vent it to raise cabin pressure.', use: 'vent' },
};
export const ITEM_KEYS = Object.keys(ITEMS);
export const TOOLS = {
  grapple: { n: 'Grapple', d: 'Fires a magnetic claw on a line.' },
  welder:  { n: 'Constructor', d: 'Builds, repairs, and takes apart.' },
  cutter:  { n: 'Plasma cutter', d: 'Cuts wrecks and boulders.' },
};

// Crafted by hand, anywhere.
export const CRAFTS = [
  { id: 'cutter', tool: 'cutter', cost: { scrap: 4, wire: 3, polymer: 2 }, t: 2 },
  { id: 'patch', out: { patch: 2 }, cost: { foil: 1, polymer: 1, scrap: 1 }, t: 1 },
  { id: 'pouch', out: { pouch: 1 }, cost: { polymer: 1 }, liters: .5, t: .8 },
  { id: 'prop', n: 'Propellant', d: 'Ice packed into the thruster tank, 10 kg at a time.', icon: 'ice', cost: { ice: 2 }, prop: 10, t: 1 },
  { id: 'n2', out: { n2: 1 }, cost: { alloy: 1, ice: 2 }, need: ['alloy'], t: 2 },
  { id: 'tank2', up: 'tank2', n: 'Large oxygen tank', d: 'Your suit holds twice the oxygen.', icon: 'n2', cost: { alloy: 3, polymer: 4, wire: 2 }, need: ['alloy'], t: 3 },
  { id: 'grap2', up: 'grap2', n: 'Long-line grapple', d: 'More range and a faster winch.', icon: 'grapple', cost: { steel: 2, wire: 5, alloy: 2 }, need: ['steel'], t: 3 },
  { id: 'jet2', up: 'jet2', n: 'High-thrust jets', d: 'Your suit moves faster and uses less gas.', icon: 'titanium', cost: { titanium: 3, chip: 1, alloy: 2 }, need: ['titanium', 'chip'], t: 3 },
  { id: 'cut2', up: 'cut2', n: 'Focused cutter tip', d: 'Cuts twice as fast.', icon: 'cutter', cost: { titanium: 2, glass: 1, lithium: 1 }, need: ['titanium', 'glass'], t: 3 },
];

// kind: cell (a grid volume), face (changes a cell wall), rack (mounts inside), ext (mounts outside)
export const BUILDS = {
  module:   { kind: 'cell', g: 'Structure', n: 'Module', d: 'A pressurized room. It joins the rooms next to it.', cost: { scrap: 6, polymer: 4, foil: 3 } },
  truss:    { kind: 'cell', g: 'Structure', n: 'Truss', d: 'Open frame. Mount outside equipment on it.', cost: { scrap: 4 } },
  airlock:  { kind: 'cell', g: 'Structure', n: 'Airlock', d: 'A second way in and out.', cost: { alloy: 4, polymer: 4, wire: 3 }, need: ['alloy'] },
  window:   { kind: 'face', g: 'Structure', n: 'Window', d: 'Replaces a clear wall. It lets sunlight and heat in.', cost: { glass: 3, alloy: 1 }, need: ['glass'] },
  shield:   { kind: 'face', g: 'Structure', n: 'Debris shield', d: 'A spaced plate outside the hull. It stops most small hits.', cost: { alloy: 1, foil: 2 }, need: ['alloy'] },

  solar:    { kind: 'ext', g: 'Power', n: 'Solar wing', d: 'Up to 3 kW in sunlight. It turns on one axis, so mount it across the path of the Sun.', cost: { foil: 4, wire: 4, scrap: 4 }, reach: 2, max: 3 },
  battery:  { kind: 'rack', g: 'Power', n: 'Battery', d: 'Stores 1.5 kWh for the dark side.', cost: { lithium: 2, wire: 3, scrap: 2 }, need: ['lithium'] },
  rtg:      { kind: 'ext', g: 'Power', n: 'Isotope generator', d: '1.8 kW, day and night. It also makes heat.', cost: { steel: 5, titanium: 4, chip: 2, lithium: 2 }, need: ['steel', 'titanium', 'chip', 'lithium'], reach: 1 },

  water:    { kind: 'rack', g: 'Water and air', n: 'Water processor', d: 'Melts ice into drinking water.', cost: { scrap: 4, polymer: 4, wire: 2 }, load: .7 },
  o2gen:    { kind: 'rack', g: 'Water and air', n: 'Oxygen generator', d: 'Splits water into oxygen.', cost: { scrap: 4, wire: 4, polymer: 3 }, load: .9 },
  scrubber: { kind: 'rack', g: 'Water and air', n: 'CO₂ scrubber', d: 'Removes the carbon dioxide you breathe out.', cost: { foil: 4, polymer: 4, wire: 3 }, load: .4 },
  recycler: { kind: 'rack', g: 'Water and air', n: 'Water recycler', d: 'Recovers water from the cabin air.', cost: { steel: 2, polymer: 6, chip: 1 }, need: ['steel', 'chip'], load: .5 },
  sabatier: { kind: 'rack', g: 'Water and air', n: 'Sabatier reactor', d: 'Turns carbon dioxide into water.', cost: { titanium: 3, steel: 2, chip: 1 }, need: ['titanium', 'steel', 'chip'], load: .6 },
  tank:     { kind: 'ext', g: 'Water and air', n: 'Storage tank', d: 'Holds 40 L more water and 60 kg more propellant.', cost: { steel: 3, alloy: 2 }, need: ['steel'], reach: 1 },

  radiator: { kind: 'ext', g: 'Heat', n: 'Radiator', d: 'Sheds up to 2.2 kW of heat into space.', cost: { scrap: 4, foil: 4, wire: 1 }, reach: 1 },
  heater:   { kind: 'rack', g: 'Heat', n: 'Heater', d: 'Turns on when the cabin is below 19 °C.', cost: { scrap: 2, wire: 4 }, load: 1.6 },

  hydro:    { kind: 'rack', g: 'Food', n: 'Hydroponic rack', d: 'Grows food and turns CO₂ into oxygen.', cost: { polymer: 5, scrap: 3, wire: 3 }, load: .5 },
  galley:   { kind: 'rack', g: 'Food', n: 'Galley', d: 'Cooks hot meals.', cost: { scrap: 4, wire: 3, polymer: 2 }, load: .8 },
  bunk:     { kind: 'rack', g: 'Food', n: 'Bunk', d: 'Sleep to pass time and heal.', cost: { foil: 4, polymer: 3 } },

  research: { kind: 'rack', g: 'Work', n: 'Research bench', d: 'Take an item apart to learn what it can make.', cost: { scrap: 4, wire: 3, polymer: 2 }, load: .2 },
  furnace:  { kind: 'rack', g: 'Work', n: 'Induction furnace', d: 'Smelts scrap and ore. It makes a lot of heat.', cost: { scrap: 7, wire: 5, foil: 3 }, load: 2.4 },
  locker:   { kind: 'rack', g: 'Work', n: 'Locker', d: 'Stores items. You keep them if you die.', cost: { scrap: 4, polymer: 2 } },
  net:      { kind: 'ext', g: 'Work', n: 'Capture net', d: 'Catches debris that drifts into it. Face it into the stream.', cost: { polymer: 6, wire: 4, scrap: 4 }, reach: 1 },

  nav:      { kind: 'rack', g: 'Orbit', n: 'Navigation console', d: 'Shows contacts. Fly to one, or raise your orbit.', cost: { chip: 2, wire: 4, alloy: 2 }, need: ['chip', 'alloy'], load: .3 },
  thruster: { kind: 'ext', g: 'Orbit', n: 'Thruster', d: 'Pushes the station. More thrusters waste less propellant.', cost: { steel: 3, titanium: 2, chip: 1 }, need: ['steel', 'titanium', 'chip'], reach: 1 },
  dish:     { kind: 'ext', g: 'Orbit', n: 'Radar dish', d: 'Finds more contacts and gives an earlier debris warning.', cost: { alloy: 3, chip: 1, wire: 4 }, need: ['chip', 'alloy'], reach: 1, load: .3 },
  laser:    { kind: 'ext', g: 'Orbit', n: 'Laser broom', d: 'Burns debris off course before it hits.', cost: { titanium: 3, lithium: 3, chip: 3, glass: 2 }, need: ['titanium', 'lithium', 'chip', 'glass'], reach: 1, load: .4 },
};
export const GROUPS = ['Structure', 'Power', 'Water and air', 'Heat', 'Food', 'Work', 'Orbit'];

export const PROC = {
  furnace: [
    { in: { scrap: 2 }, out: { alloy: 1 }, t: 14 },
    { in: { iron: 2 }, out: { steel: 1 }, t: 18 },
    { in: { silica: 2 }, out: { glass: 1 }, t: 18 },
  ],
  galley: [
    { in: { potato: 2 }, out: { meal: 1 }, t: 14, liters: .3 },
    { in: { potato: 1, lettuce: 1 }, out: { meal: 1 }, t: 14, liters: .2 },
  ],
};
export const CROPS = {
  seedp: { n: 'Potatoes', t: 300, out: { potato: 4 }, seed: 1 },
  seedl: { n: 'Lettuce', t: 190, out: { lettuce: 3 }, seed: 1 },
};
// Items worth taking apart at the research bench.
export const STUDY = ['alloy', 'glass', 'steel', 'lithium', 'chip', 'titanium'];

export const DRIFT = [ // weight, item, count
  [30, 'scrap', 1], [24, 'polymer', 1], [17, 'foil', 1], [15, 'wire', 1], [15, 'ice', 1], [9, 'can', 1],
];
export const CAN_LOOT = [
  [5, { ration: 2 }], [4, { seedp: 2 }], [4, { seedl: 2 }], [3, { n2: 1, patch: 1 }], [4, { scrap: 3, wire: 2 }],
  [3, { lithium: 1 }], [2, { chip: 1 }], [4, { polymer: 3, foil: 2 }], [2, { pouch: 2 }],
];
export const CRATE_LOOT = [
  [5, { lithium: 2 }], [5, { chip: 2 }], [4, { ration: 3, seedp: 1 }], [3, { titanium: 2, chip: 1 }],
  [3, { alloy: 3 }], [2, { n2: 2, patch: 2 }], [2, { seedl: 2, lithium: 1 }],
];
export const SITES = {
  module: { n: 'Dead module', d: 'Crates, titanium, avionics', r: 5 },
  sat: { n: 'Relay satellite', d: 'Lithium, avionics, wire', r: 4 },
  rock: { n: 'Boulder', d: 'Nickel-iron, silicates, ice', r: 7 },
};

export const GOALS = [
  { id: 'catch', t: 'Catch 3 pieces of debris', h: 'Aim the grapple at debris. Click to fire, then hold to reel in. Go out through the airlock first.', n: 3 },
  { id: 'module', t: 'Build a module', h: 'Select the constructor (2). Press B to choose Module, then aim at any wall.' , n: 1 },
  { id: 'water', t: 'Build a water processor', h: 'Mount it on a clear wall inside. Press R to turn it.', n: 1 },
  { id: 'melt', t: 'Load ice into the processor', h: 'Look at the processor and press F. Press E to drink.', n: 1 },
  { id: 'o2gen', t: 'Build an oxygen generator', h: 'It turns water into air. Without it, the cabin air runs out.', n: 1 },
  { id: 'radiator', t: 'Mount a radiator outside', h: 'Equipment makes heat, and vacuum does not carry it away. Mount it on a truss or a hull.', n: 1 },
  { id: 'hydro', t: 'Grow food', h: 'Build a hydroponic rack. Seeds are in the canisters that drift past.', n: 1 },
  { id: 'net', t: 'Mount a capture net', h: 'Put it on the front of the station, where the stream comes from.', n: 1 },
  { id: 'research', t: 'Study an item', h: 'Build a research bench and a furnace. Study an aluminum ingot first.', n: 1 },
  { id: 'cutter', t: 'Cut material from a wreck', h: 'Craft a plasma cutter. Wrecks drift past the station from time to time.', n: 1 },
  { id: 'nav', t: 'Fly to a contact', h: 'Study avionics boards, then build a navigation console. Pack ice into propellant.', n: 1 },
  { id: 'high', t: 'Raise the orbit to 600 km', h: 'Above 600 km the air is too thin to pull the station down.', n: 1 },
];
export const count = (o, k) => o[k] || 0;
export const pick = (table, r = Math.random()) => {
  let s = 0; for (const t of table) s += t[0]; r *= s;
  for (const t of table) if ((r -= t[0]) <= 0) return t; return table[0];
};

export const WORLDS = {
  giant: { n: 'Ringed giant', d: 'Low orbit under the rings. Ring ice falls past the station, so water is common. The cold is stronger here.', ice: 1.9, cold: 1.15, drag: .85, giant: 1 },
  earth: { n: 'Earth', d: 'A broken satellite belt. There is more metal and less ice, and the air drags the station down faster.', ice: .8, cold: 1, drag: 1.25 },
};
