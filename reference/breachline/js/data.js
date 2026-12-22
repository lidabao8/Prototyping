'use strict';

const WORLD_W = 1600;
const WORLD_H = 900;
const CELL = 10;
const GW = WORLD_W / CELL; // 160
const GH = WORLD_H / CELL; // 90

// ---------------------------------------------------------------------------
// Damage classes. Turrets are either light or armored; units are either
// light or armored. Every weapon has a multiplier against each class, which
// is what gives each unit a clear job (and clear weaknesses).
//   unit.vs   = { light, armored, wall, core }   (unit -> structure)
//   tower.vs  = { light, armored }               (turret -> unit)
// ---------------------------------------------------------------------------
const UNIT_TYPES = {
  raider: {
    name: 'Raider', role: 'Skirmisher', cls: 'light', armorType: 'light', cost: 30,
    hp: 70, speed: 86, range: 110, dmg: 5, rof: 3,
    vs: { light: 1.6, armored: 0.3, wall: 0.15, core: 0.25 },
    color: '#5ee7ff', size: 6, art: 0.68,
    strong: 'Light turrets (Vulcan, Arc, Stasis, Pylon)', weak: 'Armored turrets, walls, the core',
    desc: 'Fast, cheap hunters that shred lightly built turrets and flank. Paper-thin.',
  },
  bulwark: {
    name: 'Bulwark', role: 'Tank', cls: 'heavy', armorType: 'armored', cost: 90,
    hp: 380, speed: 40, range: 90, dmg: 6, rof: 1,
    vs: { light: 1, armored: 1, wall: 0.6, core: 0.5 },
    taunt: true,
    color: '#5b9dff', size: 9, art: 0.65,
    strong: 'Soaking fire: turrets (except Lance) target it first', weak: 'Barely scratches anything',
    desc: 'A wall of armor. Taunts nearby turrets so the damage dealers live.',
  },
  striker: {
    name: 'Striker', role: 'Anti-armor', cls: 'antiarmor', armorType: 'light', cost: 75,
    hp: 90, speed: 52, range: 165, dmg: 40, rof: 0.5,
    vs: { light: 0.4, armored: 2.0, wall: 0.3, core: 1.0 },
    color: '#ffd166', size: 7, art: 0.66,
    strong: 'Armored turrets (Hammer, Quake, Lance) and the core', weak: 'Light turrets, walls, gatling fire',
    desc: 'Rocket pods that crack heavy emplacements. Fragile up close.',
  },
  longbow: {
    name: 'Longbow', role: 'Artillery', cls: 'artillery', armorType: 'light', cost: 100,
    hp: 70, speed: 36, range: 270, minRange: 90, dmg: 32, splash: 45, rof: 0.35,
    vs: { light: 0.8, armored: 1.2, wall: 2.5, core: 1.0 },
    color: '#a8b8ff', size: 8, art: 0.68,
    strong: 'Walls and turret clusters from extreme range', weak: 'Anything closer than 90 — keep it back',
    desc: 'Splash shells from beyond almost every turret. Helpless when caught.',
  },
  breacher: {
    name: 'Breacher', role: 'Sapper', cls: 'siege', armorType: 'armored', cost: 65,
    hp: 170, speed: 46, range: 28, dmg: 30, rof: 0.8,
    vs: { light: 0.15, armored: 0.15, wall: 5, core: 0.6 },
    defuse: 26,
    color: '#ffb36b', size: 7, art: 0.66,
    strong: 'Walls and tank traps; defuses mines it walks over', weak: 'Useless against turrets',
    desc: 'Demolition crew. Blows holes in ramparts and clears minefields.',
  },
  aegis: {
    name: 'Aegis', role: 'Shield Gen', cls: 'shield', armorType: 'armored', cost: 80,
    hp: 140, speed: 44, range: 0, dmg: 0, rof: 0,
    vs: {}, aura: 130, shield: 55, shieldRegen: 5,
    color: '#7cf0ff', size: 8, art: 0.68,
    strong: 'Shields every unit nearby', weak: 'No weapon; Arc coils overload shields',
    desc: 'Projects regenerating energy shields on nearby units.',
  },
  mender: {
    name: 'Mender', role: 'Repair', cls: 'repair', armorType: 'light', cost: 70,
    hp: 90, speed: 48, range: 0, dmg: 0, rof: 0,
    vs: {}, aura: 120, heal: 5,
    color: '#6dffb0', size: 7, art: 0.66,
    strong: 'Heals every damaged unit nearby', weak: 'No weapon, fragile',
    desc: 'Field repair. Keeps a slow push alive.',
  },
  ghost: {
    name: 'Ghost', role: 'Infiltrator', cls: 'jammer', armorType: 'light', cost: 70,
    hp: 70, speed: 58, range: 0, dmg: 0, rof: 0,
    vs: {}, aura: 140, jam: 0.55, reveal: 150, cloak: 50,
    color: '#c59bff', size: 6, art: 0.66,
    strong: 'Cloaked: turrets cannot see it beyond 50 range unless a Pylon detects it. Jams turrets, reveals mines', weak: 'No weapon; Pylons and splash',
    desc: 'Invisible saboteur. Jams turrets (-45% fire rate, -15% range) and spots mines.',
  },
};
const UNIT_ORDER = ['raider', 'bulwark', 'striker', 'longbow', 'breacher', 'aegis', 'mender', 'ghost'];
const SUPPORT_CLS = new Set(['shield', 'repair', 'jammer']);

// ---------------------------------------------------------------------------
// Enemy turrets (3x3 cells)
// ---------------------------------------------------------------------------
const TOWER_TYPES = {
  vulcan: { name: 'Vulcan', role: 'Gatling', armor: 'light', cost: 50, hp: 520, range: 135, dmg: 4, rof: 6, vs: { light: 1.6, armored: 0.35 }, color: '#ffb347', desc: 'Spinning gatling. Shreds light units, nearly useless against armor.' },
  hammer: { name: 'Hammer', role: 'Cannon', armor: 'armored', cost: 85, hp: 900, range: 150, dmg: 45, rof: 0.55, vs: { light: 0.5, armored: 1.8 }, color: '#ff6b4a', desc: 'Heavy cannon built to crack tanks and sappers. Slow to swing at light units.' },
  quake:  { name: 'Quake', role: 'Mortar', armor: 'armored', cost: 90, hp: 600, range: 220, minRange: 60, dmg: 24, splash: 55, rof: 0.35, flight: 1.1, vs: { light: 1, armored: 1 }, color: '#ff9a5a', desc: 'Lobbed splash shells. Punishes clumped formations; blind up close.' },
  arc:    { name: 'Arc', role: 'Tesla Coil', armor: 'light', cost: 75, hp: 560, range: 120, dmg: 12, rof: 1.1, chain: 4, shieldMult: 3, vs: { light: 1, armored: 1 }, color: '#ffe066', desc: 'Chain lightning that jumps between units. Triple damage to shields.' },
  lance:  { name: 'Lance', role: 'Railgun', armor: 'armored', cost: 110, hp: 450, range: 290, dmg: 70, rof: 0.22, charge: 0.55, vs: { light: 1.2, armored: 1.2 }, ignoresTaunt: true, color: '#ff4d6d', desc: 'Extreme-range sniper. Ignores Bulwark taunts and picks off key units.' },
  frost:  { name: 'Stasis', role: 'Slow Field', armor: 'light', cost: 60, hp: 520, range: 130, slow: 0.5, dmg: 2.5, rof: 2, vs: { light: 1, armored: 1 }, color: '#7fd8ff', desc: 'Slows every unit in range by 50%.' },
  pylon:  { name: 'Pylon', role: 'Sensor / Repair', armor: 'light', cost: 70, hp: 480, range: 140, heal: 15, detect: 170, color: '#7dff9a', desc: 'Repairs nearby turrets and walls. Its radar reveals cloaked Ghosts.' },
};
const TOWER_ORDER = ['vulcan', 'hammer', 'quake', 'arc', 'lance', 'frost', 'pylon'];
const TOWER_SIZE = 3; // cells

// Fortifications (1x1 cells, 10px) and hidden mines. Walls are two tiles
// thick (ramparts four), so a breach means chewing through several tiles.
const FORT_TYPES = {
  wall:      { name: 'Wall', cost: 2, hp: 250, desc: 'Blocks movement until breached.' },
  rampart:   { name: 'Rampart', cost: 4, hp: 550, desc: 'Reinforced wall. Very hard to breach.' },
  barricade: { name: 'Tank Trap', cost: 2, hp: 90, desc: 'Cheap obstacle that funnels and stalls units.' },
  mine:      { name: 'Mine', cost: 15, dmg: 90, radius: 40, trigger: 10, desc: 'Hidden explosive. Ghosts reveal mines; Breachers defuse them.' },
};

// size is in cells (8 x 10px)
const CORE_DEF = { name: 'Command Core', hp: 36000, size: 8, range: 230, dmg: 35, rof: 2, vs: { light: 1, armored: 1 } };

// ---------------------------------------------------------------------------
// Formations: offsets are generated per group, front-to-back by marching rank
// ---------------------------------------------------------------------------
const FORMATIONS = {
  free:   { name: 'Free', key: 'Clump', desc: 'StarCraft-style: keeps relative positions when moving far, converges when the target is inside the group.' },
  line:   { name: 'Line', desc: 'Wide front, two or three ranks deep. Tanks in front.' },
  column: { name: 'Column', desc: 'Narrow two-wide column. Good for fords and gates.' },
  wedge:  { name: 'Wedge', desc: 'Arrowhead with tanks at the tip and support tucked behind.' },
  box:    { name: 'Box', desc: 'Armored shell around artillery and support in the middle.' },
};
const FORMATION_ORDER = ['free', 'line', 'column', 'wedge', 'box'];

// ---------------------------------------------------------------------------
// Commander abilities (assault phase)
// ---------------------------------------------------------------------------
const ABILITIES = {
  repair: { name: 'Repair Drop', key: 'z', charges: 1, price: 90, radius: 130, amount: 90, color: '#6dffb0', desc: 'Instantly repairs units in the area.' },
  smoke:  { name: 'Smoke Screen', key: 'c', charges: 1, price: 100, radius: 150, duration: 7, color: '#b8c4cc', desc: 'Units inside take 65% less damage.' },
  strike: { name: 'Airstrike', key: 'v', charges: 1, price: 160, radius: 95, dmg: 180, delay: 1.3, color: '#ffcf5a', desc: 'Bombards turrets and walls after a short delay.' },
  decoy:  { name: 'Decoy', key: 'b', charges: 1, price: 110, hp: 500, duration: 9, color: '#c59bff', desc: 'Hologram that draws all nearby turret fire.' },
};
const ABILITY_ORDER = ['repair', 'smoke', 'strike', 'decoy'];

const DIFFICULTIES = {
  easy:   { name: 'Recruit',   ai: 0.65, reserve: 0.0,  midBuilds: 2, desc: 'Thinner walls, smaller budget, slow to react.' },
  normal: { name: 'Commander', ai: 1.1,  reserve: 0.12, midBuilds: 4, desc: 'A competent, adaptive siege defender.' },
  hard:   { name: 'Warlord',   ai: 1.3,  reserve: 0.18, midBuilds: 6, desc: 'Deep pockets, layered walls, fast rapid-deploy.' },
};

const SQUAD_COLORS = ['#5ee7ff', '#ffd166', '#ff7ab6', '#8cff6b', '#c59bff'];
const SQUAD_NAMES = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];

// ---------------------------------------------------------------------------
// Battlefields: open terrain. The army deploys left of `deployX`; the enemy
// fortifies everything right of `zoneX` around the core.
// ---------------------------------------------------------------------------
const MAPS = [
  {
    id: 'riverside', name: 'Riverside Siege', seed: 7331,
    desc: 'A river with three fords guards an open-field fortress. Plenty of room to flank.',
    theme: { ground: '#18231d', ground2: '#203024', ground3: '#141c17', water: '#17405a', bank: '#2b3b2a', rock: '#3d4440', rockHi: '#59605a', forest: 'forest' },
    deployX: 230, zoneX: 860, core: [1440, 450],
    river: { pts: [[700, -30], [740, 200], [690, 420], [650, 640], [720, 930]], w: 58, fords: [[735, 170, 44], [688, 430, 44], [679, 760, 44]] },
    lakes: [],
    rocks: [[430, 250, 48], [380, 690, 56], [1010, 110, 50], [1080, 800, 55], [540, 470, 30], [990, 330, 34], [990, 590, 34], [1570, 100, 60], [1570, 810, 60]],
    cliffs: [],
    forests: [[290, 450, 70], [880, 460, 55], [520, 110, 60], [540, 810, 60], [1240, 120, 55], [1240, 790, 55], [180, 130, 60], [170, 780, 60]],
  },
  {
    id: 'highland', name: 'Highland Fortress', seed: 4242,
    desc: 'Canyon ridges carve the approach into narrow passes. Breach or go around.',
    theme: { ground: '#2a2318', ground2: '#33291b', ground3: '#211b13', water: '#1f4a55', bank: '#3a3020', rock: '#4a3f30', rockHi: '#6a5a44', forest: 'scrub' },
    deployX: 230, zoneX: 880, core: [1430, 470], aiBonus: 0.95,
    river: null,
    lakes: [[330, 270, 55], [360, 690, 48], [1180, 160, 40]],
    rocks: [[800, 470, 40], [1570, 110, 50], [1570, 830, 50]],
    cliffs: [
      { pts: [[610, -20], [650, 250]], w: 46 },
      { pts: [[600, 400], [660, 600]], w: 46 },
      { pts: [[640, 760], [610, 930]], w: 46 },
      { pts: [[990, 40], [1040, 300]], w: 40 },
      { pts: [[1050, 600], [990, 860]], w: 40 },
    ],
    forests: [[480, 470, 60], [820, 160, 55], [820, 780, 55], [180, 470, 55]],
  },
];
