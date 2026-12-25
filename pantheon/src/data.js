// Peoples, eras, ships, laws, ages, and planet presets.
export const SPECIES = {
  human: { name: 'Humans', icon: 'person', temp: 17, tol: 17, g: 1, grow: 1, war: 1, craft: 1.05, hue: 0.58, style: 0, tongue: 0 },
  elf: { name: 'Elves', icon: 'elf-ear', temp: 19, tol: 13, g: 0.8, grow: 0.8, war: 0.95, craft: 1.15, hue: 0.4, style: 1, tongue: 1 },
  dwarf: { name: 'Dwarves', icon: 'dwarf-face', temp: 6, tol: 17, g: 1.4, grow: 0.85, war: 1.15, craft: 1.15, hue: 0.09, style: 2, tongue: 2 },
  orc: { name: 'Orcs', icon: 'orc-head', temp: 25, tol: 17, g: 1.1, grow: 1.2, war: 1.3, craft: 0.82, hue: 0.99, style: 3, tongue: 3 },
  saurian: { name: 'Saurians', icon: 'lizardman', temp: 40, tol: 17, g: 1, grow: 1, war: 1.1, craft: 0.95, dry: 1, hue: 0.17, style: 3, tongue: 4 },
  frostkin: { name: 'Frostkin', icon: 'ice-golem', temp: -14, tol: 18, g: 0.7, grow: 0.85, war: 1.05, craft: 1, hue: 0.51, style: 2, tongue: 5 },
};
export const ERAS = ['Stone', 'Bronze', 'Iron', 'Sail', 'Gunpowder', 'Steam', 'Atomic', 'Space', 'Interplanetary', 'Fusion', 'Ascendant'];
export const era = (t) => ERAS[Math.max(0, Math.min(10, Math.floor(t)))];

// reserved owners: they obey no treaty
export const UNDEAD = 251, GOO = 252, HIVE = 253, DEMON = 254, PIRATE = 255, FIRST_WILD = 251;
export const WILD = {
  251: { name: 'The undead', color: '#9db38c', power: 1.05, spread: 0.55 },
  252: { name: 'Gray goo', color: '#8f96a3', power: 1.5, spread: 1.3 },
  253: { name: 'The hive', color: '#b04fd0', power: 1.4, spread: 0.6 },
  254: { name: 'Demons', color: '#d8371f', power: 1.4, spread: 0.55 },
  255: { name: 'Pirates', color: '#3b3f46', power: 1, spread: 0 },
};

// sea ships live on a surface; the rest fly between worlds
export const SHIPS = {
  boat: { name: 'Trade ship', sea: 1, hp: 20, speed: 1.1, dmg: 0, cost: 8, tech: 1, size: 0.13 },
  galley: { name: 'War galley', sea: 1, hp: 50, speed: 1.25, dmg: 6, cost: 18, tech: 1.5, size: 0.17 },
  settler: { name: 'Settler ship', sea: 1, hp: 26, speed: 1.0, dmg: 0, cost: 16, tech: 1.8, size: 0.15 },
  transport: { name: 'Troop ship', sea: 1, hp: 45, speed: 1.1, dmg: 1, cost: 22, tech: 2, size: 0.17 },
  hauler: { name: 'Hauler', hp: 50, speed: 15, dmg: 0, cost: 45, tech: 7, size: 0.5 },
  ark: { name: 'Colony ark', hp: 80, speed: 11, dmg: 0, cost: 110, tech: 7.2, size: 0.75 },
  lander: { name: 'Troop lander', hp: 90, speed: 13, dmg: 1, cost: 75, tech: 7.5, size: 0.6 },
  corvette: { name: 'Corvette', hp: 80, speed: 19, dmg: 7, cost: 65, tech: 7.2, size: 0.45 },
  cruiser: { name: 'Cruiser', hp: 200, speed: 15, dmg: 15, cost: 150, tech: 8, size: 0.75 },
  dreadnought: { name: 'Dreadnought', hp: 520, speed: 11, dmg: 36, cost: 380, tech: 9, size: 1.15 },
};

export const LAWS = {
  wars: ['Wars', 'Nations can declare war'],
  rebellion: ['Rebellions', 'Unhappy cities can break away'],
  expansion: ['Expansion', 'Civilizations claim new land'],
  spaceflight: ['Spaceflight', 'Nations can build spaceships'],
  nukes: ['Nuclear weapons', 'Nations at war can launch missiles'],
  plots: ['Plots', 'Ruling houses scheme and overthrow'],
  disasters: ['Disasters', 'Quakes, storms, and meteors at random'],
  monsters: ['Monsters', 'Monsters and pirates appear by themselves'],
  plagues: ['Plagues', 'Sickness starts by itself'],
  ages: ['Changing ages', 'World ages follow one another'],
  hunger: ['Hunger', 'People need food from the land'],
  evolution: ['Evolution', 'Peoples adapt to their world and split'],
};
export const AGES = {
  hope: { name: 'Age of Hope', text: 'Calm weather and good harvests', temp: 0, wet: 0, grow: 1 },
  sun: { name: 'Age of Sun', text: 'Hot, dry years', temp: 10, wet: -0.15, grow: 0.9 },
  ice: { name: 'Age of Ice', text: 'The snow line moves toward the equator', temp: -16, wet: 0, grow: 0.85 },
  tears: { name: 'Age of Tears', text: 'Rain without end', temp: -2, wet: 0.35, grow: 1.05 },
  ash: { name: 'Age of Ash', text: 'Volcanoes wake and crops fail', temp: -6, wet: -0.05, grow: 0.7 },
  dark: { name: 'Age of Dark', text: 'Monsters come out, and loyalty fades', temp: -7, wet: 0, grow: 0.8, loyal: -14 },
  wonder: { name: 'Age of Wonders', text: 'Ideas spread fast', temp: 1, wet: 0.05, grow: 1.15, craft: 1.7 },
  chaos: { name: 'Age of Chaos', text: 'Old friends turn on each other', temp: 0, wet: 0, grow: 0.95, loyal: -10, war: 1 },
};
export const EXO = ['None', 'Enchanted', 'Corrupted', 'Crystal', 'Infernal', 'Fungal', 'Candy'];

const base = { kind: 'solid', R: 10, water: 0.6, warm: 15, air: 1, tox: 0, cont: 1.3, rough: 0.5, crater: 0, day: 150, tilt: 0.35, clouds: 0.5, life: 0.8, ring: 0, col: { ground: '#b99a63', veg: '#4d8a38', rock: '#7c746b', sea: '#17588f', sky: '#7db8ff' } };
const P = (name, icon, o) => ({ name, icon, ...base, ...o, col: { ...base.col, ...(o.col || {}) } });
export const PRESETS = {
  temperate: P('Temperate', 'earth-america', { mean: 20 }),
  ocean: P('Ocean', 'big-wave', { mean: 19, water: 0.87, clouds: 0.65, cont: 2.2, col: { sea: '#0f6f9c', sky: '#8fd0ff', veg: '#3f9a52' } }),
  jungle: P('Jungle', 'palm-tree', { mean: 28, water: 0.45, warm: 26, cont: 1.9, clouds: 0.7, life: 1, col: { veg: '#2c7a34', sea: '#1c7f86', ground: '#8a6a3e', sky: '#a8e0c8' } }),
  desert: P('Desert', 'cactus', { mean: 44, R: 8, water: 0.06, warm: 26, air: 0.55, clouds: 0.1, life: 0.12, crater: 0.3, col: { ground: '#d08a4c', rock: '#8e4f33', sea: '#2f8c86', sky: '#f0b98a', veg: '#8a8a3c' } }),
  ice: P('Ice', 'snowflake-1', { mean: -24, R: 7, water: 0.35, warm: -14, air: 0.4, clouds: 0.25, life: 0.1, cont: 2, col: { ground: '#9fb0ba', rock: '#6f8494', sea: '#2d6c97', sky: '#c4e6ff', veg: '#5f8f78' } }),
  lava: P('Lava', 'volcano', { mean: 330, R: 6.5, water: 0.22, warm: 90, air: 0.3, tox: 1, clouds: 0.15, life: 0, liquid: 1, rough: 0.8, col: { ground: '#4a3a38', rock: '#2e2728', sea: '#ff5a14', sky: '#ff8a50', veg: '#6a5a30' } }),
  toxic: P('Toxic', 'acid', { mean: 62, R: 9, water: 0.4, warm: 40, tox: 1, clouds: 0.85, life: 0, liquid: 2, col: { ground: '#a79a45', rock: '#6d6a3c', sea: '#86b81c', sky: '#d8e06a', veg: '#7a9a30' } }),
  barren: P('Barren', 'moon', { mean: -15, R: 4, water: 0, warm: 0, air: 0, clouds: 0, life: 0, crater: 1, rough: 0.35, day: 220, col: { ground: '#a5a09a', rock: '#7b7672', sky: '#8890a0' } }),
  alien: P('Violet', 'crystal-growth', { mean: 17, R: 9, water: 0.5, warm: 12, cont: 1.7, col: { ground: '#c7a4a0', veg: '#9a3fae', rock: '#6a5a78', sea: '#2a3f9c', sky: '#e09cff' } }),
  gas: P('Gas giant', 'ringed-planet', { kind: 'gas', R: 22, water: 0, warm: 0, air: 1, life: 0, clouds: 0, day: 70, col: { ground: '#d9b48a', rock: '#a56a48', veg: '#efe0c4', sea: '#8a5238', sky: '#f0cda0' } }),
  icegiant: P('Ice giant', 'ringed-planet', { kind: 'gas', R: 16, water: 0, warm: 0, air: 1, life: 0, clouds: 0, day: 90, col: { ground: '#5f97d8', rock: '#3a62b0', veg: '#a6d8ee', sea: '#2c4a94', sky: '#8cc4ff' } }),
  asteroid: P('Asteroid', 'asteroid', { kind: 'rock', R: 1.6, water: 0, warm: 0, air: 0, life: 0, crater: 1, clouds: 0, col: { ground: '#8d8174', rock: '#5f564e' } }),
};
