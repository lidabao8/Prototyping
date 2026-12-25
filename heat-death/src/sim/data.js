// All numbers of the game. Units: km, s, K, GW, GJ. Every ship, friend or enemy, uses the same fields and the same rules.
export const SIGMA = 5.670374e-8;      // W / (m2 K4), Stefan-Boltzmann constant
export const SKY = 3;                  // K, there are no stars left
export const SENS = 9000;              // a cold sensor detects 1 MW (0.001 GW) at 3 km
export const HULL_EMIT = 3.4e-13;      // GW / K4, emissivity x sigma x area of the hull
export const HULL_C = 0.0004;          // GJ / K, a thin foil skin that changes temperature fast
export const MIN_BLOCK_T = 420;        // K, a block below this is not worth casting

export const HULLS = {
  wick: {
    name: 'Wick', role: 'Corvette', team: 0,
    text: 'The ship you know best. It does each job well enough and forgives one mistake.',
    accel: 0.1, turn: 1.7, hp: 100, C: 0.12, Tmax: 1500, rad: 30000, leak: 1.0e-5,
    engHeat: 1.0, plume: 0.25, gas: 0.8, blocks: 3, idle: 0.045, r: 0.34, sens: 1,
    weapons: ['coil', 'dart'], darts: 4, len: 1.15, range: 9,
  },
  moth: {
    name: 'Moth', role: 'Interceptor', team: 0,
    text: 'Light and quick. Its small sink fills fast and also empties fast, so it lives in short attacks.',
    accel: 0.15, turn: 2.5, hp: 70, C: 0.07, Tmax: 1450, rad: 25000, leak: 0.9e-5,
    engHeat: 0.85, plume: 0.2, gas: 1.1, blocks: 2, idle: 0.035, r: 0.3, sens: 1,
    weapons: ['coil', 'lance'], darts: 0, len: 0.95, range: 7,
  },
  rime: {
    name: 'Rime', role: 'Stalker', team: 0,
    text: 'Nested foil shields keep the hull almost as cold as the sky. It is hard to see and easy to break.',
    accel: 0.085, turn: 1.5, hp: 75, C: 0.11, Tmax: 1450, rad: 26000, leak: 0.3e-5,
    engHeat: 0.9, plume: 0.17, gas: 1.8, blocks: 3, idle: 0.03, r: 0.32, sens: 1.35,
    weapons: ['lance', 'dart'], darts: 6, len: 1.2, range: 7,
  },
  kiln: {
    name: 'Kiln', role: 'Cruiser', team: 0,
    text: 'A huge sink and twin coilguns. Everyone will see you. Bring enough heat capacity to make that their problem.',
    accel: 0.07, turn: 1.0, hp: 190, C: 0.26, Tmax: 1600, rad: 60000, leak: 2.2e-5,
    engHeat: 1.6, plume: 0.45, gas: 0.6, blocks: 4, idle: 0.09, r: 0.52, sens: 0.95,
    weapons: ['twin', 'lance', 'dart'], darts: 6, len: 1.5, range: 8,
  },
  // The Quiet
  mote: {
    name: 'Mote', role: 'Picket drone', team: 1,
    text: 'A cheap sensor drone. It has no radiators to open, so it always glows a little. It tells the others what it sees.',
    accel: 0.12, turn: 2.6, hp: 26, C: 0.034, Tmax: 1300, rad: 0, leak: 7e-5,
    engHeat: 0.34, plume: 0.1, gas: 0, blocks: 0, idle: 0.012, r: 0.28, sens: 1.15,
    weapons: ['pop'], darts: 0, len: 0.6, range: 7,
  },
  shade: {
    name: 'Shade', role: 'Hunter', team: 1,
    text: 'The common warship of the Quiet, equal to a Wick. Broadside to you, it cools from the side that you cannot see.',
    accel: 0.1, turn: 1.7, hp: 85, C: 0.12, Tmax: 1500, rad: 30000, leak: 0.9e-5,
    engHeat: 1.0, plume: 0.24, gas: 0.6, blocks: 2, idle: 0.045, r: 0.34, sens: 1,
    weapons: ['coil'], darts: 0, len: 1.15, range: 10,
  },
  pall: {
    name: 'Pall', role: 'Lancer', team: 1,
    text: 'Its lance cannot miss, and it warms your hull until every sensor can see you. Close in, or break the line of sight.',
    accel: 0.085, turn: 1.4, hp: 75, C: 0.14, Tmax: 1500, rad: 34000, leak: 0.8e-5,
    engHeat: 0.95, plume: 0.22, gas: 0.6, blocks: 2, idle: 0.05, r: 0.34, sens: 1.1,
    weapons: ['lance'], darts: 0, len: 1.35, range: 9,
  },
  sexton: {
    name: 'Sexton', role: 'Cruiser', team: 1,
    text: 'Twin coilguns and darts. It is slow, and it needs a long time to cool. Attack while its radiators are open.',
    accel: 0.06, turn: 0.9, hp: 180, C: 0.26, Tmax: 1600, rad: 60000, leak: 2.0e-5,
    engHeat: 1.6, plume: 0.45, gas: 0.3, blocks: 3, idle: 0.09, r: 0.55, sens: 1,
    weapons: ['twin', 'dart'], darts: 6, len: 1.6, range: 11,
  },
  cairn: {
    name: 'Cairn', role: 'Sentry', team: 1, fixed: true,
    text: 'A gun platform on a cold rock. It has good sensors and no engine.',
    accel: 0, turn: 0.8, hp: 90, C: 0.2, Tmax: 1500, rad: 30000, leak: 1.0e-5,
    engHeat: 0, plume: 0, gas: 0, blocks: 0, idle: 0.05, r: 0.5, sens: 1.15,
    weapons: ['coil'], darts: 0, len: 1.2, range: 16,
  },
  urn: {
    name: 'Urn', role: 'Heat tanker', team: 1, civil: true,
    text: 'It carries ten thousand years of stored heat in molten salt. It has no guns. When it breaks, everything near it is lit.',
    accel: 0.03, turn: 0.5, hp: 130, C: 1.2, Tmax: 2400, rad: 20000, leak: 1.6e-5,
    engHeat: 1.2, plume: 0.4, gas: 0, blocks: 0, idle: 0.1, r: 0.6, sens: 0.7,
    weapons: [], darts: 0, len: 1.7, range: 20, hot: 1500,
  },
  vesper: {
    name: 'Vesper', role: 'The Quiet\'s first mind', team: 1,
    text: 'The oldest ship that still thinks. It built your hull, so it knows what you do when you are hot.',
    accel: 0.11, turn: 1.9, hp: 200, C: 0.2, Tmax: 1600, rad: 50000, leak: 0.4e-5,
    engHeat: 1.1, plume: 0.22, gas: 1.5, blocks: 8, idle: 0.045, r: 0.45, sens: 1.3,
    weapons: ['coil', 'lance', 'dart'], darts: 8, len: 1.5, range: 9,
  },
  tender: {
    name: 'Tallow', role: 'Tender', team: 0, civil: true,
    text: 'Your tender. It carries the spare heat sinks, and it worries.',
    accel: 0.03, turn: 0.4, hp: 420, C: 0.8, Tmax: 1600, rad: 60000, leak: 1.6e-5,
    engHeat: 1.0, plume: 0.35, gas: 0, blocks: 0, idle: 0.1, r: 0.65, sens: 0.9,
    weapons: [], darts: 0, len: 1.9, range: 20,
  },
};

export const WEAPONS = {
  coil: { name: 'Coilgun', kind: 'slug', heat: 4.4, cool: 0.9, speed: 4.4, dmg: 17, spread: 0.007, flash: 0.35, life: 11, recoil: 0.003 },
  twin: { name: 'Twin coilgun', kind: 'slug', heat: 7.6, cool: 1.25, speed: 4.2, dmg: 12, spread: 0.01, flash: 0.55, life: 11, recoil: 0.004, n: 2 },
  pop: { name: 'Light coilgun', kind: 'slug', heat: 1.7, cool: 1.4, speed: 3.8, dmg: 7, spread: 0.018, flash: 0.12, life: 8, recoil: 0.004 },
  lance: { name: 'Lance', kind: 'beam', heat: 1.7, dps: 11, full: 7.5, max: 26, warm: 0.07, flash: 0.05 },
  dart: { name: 'Dart', kind: 'dart', heat: 0.25, cool: 1.6, speed: 0.5, dmg: 36, seek: 2600, accel: 0.42, burn: 15, life: 90, glow: 0.05, flash: 0 },
};

// Fittings change one or two numbers each. A ship has three places for them.
export const FITTINGS = {
  sink: { name: 'Lithium jacket', cost: 3, text: 'The sink holds 30% more heat. The ship accelerates 8% less.', mod: s => { s.C *= 1.3; s.accel *= 0.92; } },
  fins: { name: 'Folded fins', cost: 3, text: 'Radiators have 35% more area. They cool faster and look brighter.', mod: s => { s.rad *= 1.35; } },
  foil: { name: 'Gold foil', cost: 3, text: 'Half as much heat leaks from the sink to the hull.', mod: s => { s.leak *= 0.5; } },
  bell: { name: 'Film-cooled bell', cost: 4, text: 'The engine makes 25% less heat and a 30% dimmer plume.', mod: s => { s.engHeat *= 0.75; s.plume *= 0.7; } },
  gas: { name: 'Neon tanks', cost: 2, text: 'Twice as much cold gas for silent maneuvers.', mod: s => { s.gas *= 2; } },
  block: { name: 'Spare blocks', cost: 2, text: 'Two more heat blocks to cast.', mod: s => { s.blocks += 2; } },
  eye: { name: 'Cryogenic eye', cost: 4, text: 'The sensor is 40% more sensitive.', mod: s => { s.sens *= 1.4; } },
  rails: { name: 'Superconducting rails', cost: 5, text: 'Guns and lances make 25% less heat.', mod: s => { s.gunHeat = (s.gunHeat || 1) * 0.75; } },
  plate: { name: 'Whipple plates', cost: 3, text: 'The hull is 35% stronger. The ship accelerates 8% less.', mod: s => { s.hp *= 1.35; s.accel *= 0.92; } },
  rack: { name: 'Dart rack', cost: 3, text: 'Four more darts. Ships with no launcher get one.', mod: s => { s.darts += 4; if (!s.weapons.includes('dart')) s.weapons = [...s.weapons, 'dart']; } },
  gyro: { name: 'Heavy gyros', cost: 2, text: 'The ship turns 40% faster, with no heat.', mod: s => { s.turn *= 1.4; } },
  slow: { name: 'Cold logic', cost: 3, text: 'Fast thought makes half as much heat, and the ship makes 30% less heat at rest.', mod: s => { s.thinkHeat = 0.5; s.idle *= 0.7; } },
};
export const SLOTS = 3;

export function makeSpec(hull, fittings = []) {
  const s = { ...HULLS[hull], gunHeat: 1, thinkHeat: 1 };
  s.weapons = [...s.weapons];
  for (const f of fittings) if (FITTINGS[f]) FITTINGS[f].mod(s);
  return s;
}
