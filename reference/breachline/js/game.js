'use strict';

const MAX_ARMY = 48;
const RETREAT_SPEED = 1.8; // retreating units run
const START_CREDITS = 2200;
const MAX_ROUNDS = 8;
const ROUND_TIME = 180;
const BOUNTY = 0.3;
const SLOT_GAP = 17;       // spacing between formation slots

// Marching rank: tanks lead, sappers right behind them, damage dealers in
// the middle, support behind, artillery last.
function unitRank(u) {
  const t = u.type || u;
  return { bulwark: 0, breacher: 1, raider: 2, striker: 2, aegis: 3, mender: 4, ghost: 4, longbow: 5 }[t] ?? 2;
}

// damage class of a structure, for the unit.vs matrix
function structClass(s) {
  return s.kind === 'tower' ? s.def.armor : s.kind === 'core' ? 'core' : 'wall';
}
function vsMult(src, s) {
  if (!src || !src.vs) return 1;
  const v = src.vs[structClass(s)];
  return v == null ? 1 : v;
}

// ---------------------------------------------------------------------------
// Formation slot generator. Returns Map(unitId -> {f, s}) in the group's
// heading frame (f = forward, s = sideways), centred on the group.
// ---------------------------------------------------------------------------
function formationOffsets(units, form) {
  const out = new Map();
  const n = units.length;
  if (!n) return out;
  const sorted = units.slice().sort((a, b) => unitRank(a) - unitRank(b) || b.def.hp - a.def.hp || a.id - b.id);
  const sp = SLOT_GAP;
  const slots = [];
  if (form === 'line') {
    const cols = Math.max(5, Math.ceil(n / 3));
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - row * cols);
      slots.push({ f: -row * sp, s: (col - (inRow - 1) / 2) * sp });
    }
  } else if (form === 'column') {
    for (let i = 0; i < n; i++) slots.push({ f: -Math.floor(i / 2) * sp * 0.95, s: (i % 2 ? 0.5 : -0.5) * sp });
  } else if (form === 'wedge') {
    let i = 0, r = 0;
    while (i < n) {
      const w = Math.min(r + 1, n - i);
      for (let k = 0; k < w; k++) slots.push({ f: -r * sp * 0.85, s: (k - (w - 1) / 2) * sp });
      i += w; r++;
    }
  } else if (form === 'box') {
    const side = Math.ceil(Math.sqrt(n));
    const cells = [];
    for (let gy = 0; gy < side; gy++) for (let gx = 0; gx < side; gx++) {
      const cxn = gx - (side - 1) / 2, cyn = gy - (side - 1) / 2;
      cells.push({ f: -cyn * sp, s: cxn * sp, ring: Math.max(Math.abs(cxn), Math.abs(cyn)) });
    }
    // outer ring first (front side first), so armor ends up on the shell
    cells.sort((a, b) => b.ring - a.ring || b.f - a.f);
    for (let i = 0; i < n; i++) slots.push(cells[i]);
  } else {
    // compact clump (used for "free" when converging)
    for (let i = 0; i < n; i++) {
      const r = sp * 0.62 * Math.sqrt(i), a = i * 2.399;
      slots.push({ f: Math.cos(a) * r, s: Math.sin(a) * r });
    }
  }
  // centre the shape on the anchor
  const mf = slots.reduce((a, b) => a + b.f, 0) / n, ms = slots.reduce((a, b) => a + b.s, 0) / n;
  sorted.forEach((u, i) => out.set(u.id, { f: slots[i].f - mf, s: slots[i].s - ms }));
  return out;
}

class Game {
  constructor(mapIndex, diffKey) {
    this.mapIndex = mapIndex;
    this.def = MAPS[mapIndex];
    this.grid = new Grid(this.def);
    this.diffKey = diffKey;
    this.diff = DIFFICULTIES[diffKey];
    this.phase = 'plan'; // plan | assault | report | victory | defeat
    this.round = 0;
    this.maxRounds = MAX_ROUNDS;
    this.credits = START_CREDITS;
    this.units = [];
    this.towers = [];
    this.forts = [];
    this.mines = [];
    this.core = null;
    this.projectiles = [];
    this.effects = [];
    this.particles = [];
    this.floaters = [];
    this.smokes = [];
    this.strikes = [];
    this.decoys = [];
    this.charges = {};
    this.log = [];
    this.events = [];
    this.selection = new Set();
    this.controlGroups = [[], [], [], [], []];
    this.activeSquad = 0;
    this.formation = 'wedge';
    this.squadForm = ['wedge', 'wedge', 'wedge', 'wedge', 'wedge'];
    this.autoGroups = [null, null, null, null, null];
    this.nextId = 1;
    this.time = 0;
    this.realTime = 0;
    this.towersVersion = 0;
    this.shake = 0;
    this.ending = null;
    this.retreatAll = false;
    this.lastReport = null;
    this.threatCache = null;
    this.stats = { towersKilled: 0, wallsBroken: 0, unitsLost: 0, coreDmg: 0 };
    this.rec = null;
    this.resetCharges();
    this.addCore();
    this.ai = new DefenseAI(this);
    this.ai.initialBuild();
  }

  emit(type, data) { this.events.push({ type, data }); }
  addLog(text, kind) { this.log.push({ round: this.round + 1, text, kind: kind || 'intel' }); this.emit('log'); }
  resetCharges() { for (const k of ABILITY_ORDER) this.charges[k] = ABILITIES[k].charges; }
  dmgMult(level) { return 1 + 0.4 * (level - 1); }
  minUnitCost() { return Math.min(...UNIT_ORDER.map(k => UNIT_TYPES[k].cost)); }
  alive() { return this.units.filter(u => !u.dead); }
  selectedUnits() { return this.units.filter(u => !u.dead && this.selection.has(u.id)); }

  // ---------------------------------------------------------------------
  // Structures
  // ---------------------------------------------------------------------
  makeStruct(kind, type, cx, cy, w, h, def, hp) {
    return {
      id: this.nextId++, kind, type, def, cx, cy, w, h,
      x: (cx + w / 2) * CELL, y: (cy + h / 2) * CELL, half: w * CELL / 2,
      hp, maxHp: hp, invested: def.cost || 0, dead: false, hitFlash: 0, healGlow: 0, spawnAnim: 1, lastHitBy: null,
    };
  }

  addCore() {
    const [x, y] = this.def.core;
    const n = CORE_DEF.size;
    const cx = Math.round(x / CELL) - n / 2, cy = Math.round(y / CELL) - n / 2;
    const s = this.makeStruct('core', 'core', cx, cy, n, n, CORE_DEF, CORE_DEF.hp);
    s.cool = 1; s.angle = Math.PI; s.recoil = 0;
    this.core = s;
    this.grid.place(s);
  }

  addTower(type, cx, cy, building) {
    const def = TOWER_TYPES[type];
    const t = this.makeStruct('tower', type, cx, cy, TOWER_SIZE, TOWER_SIZE, def, def.hp);
    Object.assign(t, {
      level: 1, cool: Math.random(), angle: Math.PI + U.rand(-0.5, 0.5), dmgDealt: 0, roundDmg: 0,
      building: !!building, buildT: building ? 3 : 0, buildMax: 3, jammed: false,
      prio: this.ai ? (this.ai.prio[type] || 'first') : 'first', chargeT: 0, chargeTarget: null, frostTargets: [],
      recoil: 0, spin: 0, spinV: 0, fireT: 0, idleT: Math.random() * 10, hasTarget: false, seed: Math.random() * 100,
    });
    if (building) t.hp = t.maxHp * 0.35;
    this.towers.push(t);
    this.grid.place(t);
    this.towersVersion++;
    this.emit('sfx', 'build');
    return t;
  }

  addFort(type, cx, cy) {
    const def = FORT_TYPES[type];
    const s = this.makeStruct(type === 'barricade' ? 'barricade' : 'wall', type, cx, cy, 1, 1, def, def.hp);
    this.forts.push(s);
    this.grid.place(s);
    return s;
  }

  addMine(x, y) {
    const m = { id: this.nextId++, kind: 'mine', type: 'mine', def: FORT_TYPES.mine, x, y, half: 0, dead: false, revealed: false, invested: FORT_TYPES.mine.cost };
    this.mines.push(m);
    return m;
  }

  upgradeTower(t, cost) {
    t.level++;
    t.invested += cost;
    const newMax = Math.round(t.def.hp * (1 + 0.35 * (t.level - 1)));
    t.hp += newMax - t.maxHp;
    t.maxHp = newMax;
    t.spawnAnim = 1;
    this.towersVersion++;
  }

  removeStruct(s) {
    s.dead = true;
    if (s.kind === 'mine') { const i = this.mines.indexOf(s); if (i >= 0) this.mines.splice(i, 1); return; }
    this.grid.remove(s);
    const list = s.kind === 'tower' ? this.towers : this.forts;
    const i = list.indexOf(s);
    if (i >= 0) list.splice(i, 1);
    if (s.kind === 'tower') this.towersVersion++;
  }

  threat() {
    if (this.threatCache && this.threatCache.v === this.towersVersion) return this.threatCache;
    const dps = new Float32Array(GW * GH);
    for (const t of this.towers) {
      const v = this.towerDps(t);
      if (!v) continue;
      const r = t.def.range, m = t.def.minRange || 0;
      const x0 = Math.max(0, Math.floor((t.x - r) / CELL)), x1 = Math.min(GW - 1, Math.floor((t.x + r) / CELL));
      const y0 = Math.max(0, Math.floor((t.y - r) / CELL)), y1 = Math.min(GH - 1, Math.floor((t.y + r) / CELL));
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const d = U.dist(t.x, t.y, (cx + 0.5) * CELL, (cy + 0.5) * CELL);
        if (d <= r && d >= m) dps[cy * GW + cx] += v;
      }
    }
    this.threatCache = { v: this.towersVersion, dps };
    return this.threatCache;
  }

  towerDps(t) {
    const d = t.def;
    if (!d.dmg) return 0;
    let v = d.dmg * d.rof * this.dmgMult(t.level);
    if (d.chain) v *= 1.6;
    if (d.splash) v *= 1.6;
    if (t.type === 'frost') v += 25;
    return v;
  }

  // ---------------------------------------------------------------------
  // Army management (plan phase)
  // ---------------------------------------------------------------------
  makeUnit(type, squad) {
    const def = UNIT_TYPES[type];
    return {
      id: this.nextId++, type, def, squad, x: 100, y: 450, hp: def.hp, maxHp: def.hp,
      shield: 0, shieldMax: 0, shieldRegen: 0, plan: [], queue: [],
      endMode: 'assault', holdPos: false,
      path: null, pathIdx: 0, pathGoal: null, pathVer: -1, repathT: 0, losT: 0, direct: false,
      target: null, blockTarget: null, targetT: 0, engaged: false,
      cool: Math.random() * 0.6, ang: 0, turret: 0, slow: 1, slowNext: 1, vx: 0, vy: 0,
      dead: false, hitFlash: 0, healGlow: 0, retreat: false, atHome: false, detected: false,
      home: { x: 100, y: 450 }, stuckT: 0, lastX: 0, lastY: 0, fresh: true, moving: false, recoil: 0,
    };
  }

  buyUnit(type) {
    const def = UNIT_TYPES[type];
    if (this.phase !== 'plan' || this.alive().length >= MAX_ARMY || this.credits < def.cost) return null;
    this.credits -= def.cost;
    const u = this.makeUnit(type, this.activeSquad);
    // new recruits join their squad's planned orders
    const mate = this.units.filter(o => o.squad === this.activeSquad && !o.dead).pop();
    if (mate) { u.plan = mate.plan.slice(); u.endMode = mate.endMode; }
    this.units.push(u);
    this.assignHomes();
    this.emit('army');
    return u;
  }

  scrapUnits(units) {
    if (this.phase !== 'plan') return;
    for (const u of units) {
      this.credits += u.fresh ? u.def.cost : Math.round(u.def.cost * 0.5);
      const i = this.units.indexOf(u);
      if (i >= 0) this.units.splice(i, 1);
      this.selection.delete(u.id);
    }
    this.assignHomes();
    this.emit('army');
  }

  buyCharge(key) {
    const ab = ABILITIES[key];
    if (this.phase !== 'plan' || this.credits < ab.price || this.charges[key] >= ab.charges + 3) return false;
    this.credits -= ab.price;
    this.charges[key]++;
    this.emit('army');
    return true;
  }

  assignSquad(units, squad) {
    for (const u of units) u.squad = squad;
    if (this.phase === 'plan') this.assignHomes();
    this.emit('army');
  }

  // Units the player has hand-placed keep their spot; the rest fill free slots.
  assignHomes() {
    const all = this.alive();
    const placed = all.filter(u => u.customHome);
    const list = all.filter(u => !u.customHome).sort((a, b) => a.squad - b.squad || unitRank(a) - unitRank(b) || a.id - b.id);
    const rows = 15, gap = 23;
    const slots = [];
    for (let col = 0; col < 8; col++) for (let row = 0; row < rows; row++) {
      const s = { x: this.def.deployX - 26 - col * gap, y: WORLD_H / 2 - (rows - 1) / 2 * gap + row * gap };
      if (!placed.some(u => U.dist(u.home.x, u.home.y, s.x, s.y) < 18)) slots.push(s);
    }
    list.forEach((u, i) => { u.home = slots[i] || { x: 40, y: 40 + i * 20 }; });
    if (this.phase === 'plan') for (const u of all) { u.x = u.home.x; u.y = u.home.y; u.ang = u.turret = 0; }
  }

  moveHomes(units, dx, dy) {
    if (this.phase !== 'plan' || !units.length) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const u of units) { minX = Math.min(minX, u.home.x); maxX = Math.max(maxX, u.home.x); minY = Math.min(minY, u.home.y); maxY = Math.max(maxY, u.home.y); }
    dx = U.clamp(dx, 16 - minX, this.def.deployX - 14 - maxX);
    dy = U.clamp(dy, 16 - minY, WORLD_H - 16 - maxY);
    for (const u of units) {
      const nx = u.home.x + dx, ny = u.home.y + dy;
      if (this.grid.terrainBlocked(nx, ny)) continue;
      u.home = { x: nx, y: ny };
      u.x = nx; u.y = ny;
      u.customHome = true;
    }
  }

  settleHomes() {
    const all = this.alive();
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j];
        const min = a.def.size + b.def.size + 4;
        const dx = b.home.x - a.home.x, dy = b.home.y - a.home.y, d = Math.hypot(dx, dy) || 0.01;
        if (d >= min) continue;
        const push = (min - d) / 2, ox = (dx || 0.01) / d * push, oy = dy / d * push;
        const mover = b.customHome ? b : a, sgn = mover === b ? 1 : -1;
        const nx = U.clamp(mover.home.x + ox * 2 * sgn, 16, this.def.deployX - 14), ny = U.clamp(mover.home.y + oy * 2 * sgn, 16, WORLD_H - 16);
        if (!this.grid.terrainBlocked(nx, ny)) mover.home = { x: nx, y: ny };
      }
    }
    for (const u of all) { u.x = u.home.x; u.y = u.home.y; }
  }

  resetArrangement() {
    for (const u of this.units) u.customHome = false;
    this.assignHomes();
    this.emit('army');
  }

  // control groups (1-5): selection shortcuts, SC2 style
  setControlGroup(i, units) { this.controlGroups[i] = units.map(u => u.id); for (const u of units) u.squad = i; if (this.phase === 'plan') this.assignHomes(); this.emit('army'); }
  controlGroupUnits(i) { const ids = new Set(this.controlGroups[i]); return this.alive().filter(u => ids.has(u.id) || u.squad === i); }

  // ---------------------------------------------------------------------
  // Orders. Every command makes one shared order "spec". In the plan phase
  // the spec goes on each unit's planned queue; during an assault a live
  // group is made from it immediately. Groups march as a formation behind a
  // virtual anchor that follows one shared path (StarCraft-style).
  // ---------------------------------------------------------------------
  snap(p) {
    if (!this.grid.terrainBlocked(p.x, p.y)) return { x: p.x, y: p.y };
    const [cx, cy] = this.grid.nearestWalkable(this.grid.cellX(p.x), this.grid.cellY(p.y));
    return { x: (cx + 0.5) * CELL, y: (cy + 0.5) * CELL };
  }

  centroidOf(units) {
    let x = 0, y = 0;
    for (const u of units) { x += u.x; y += u.y; }
    return { x: x / units.length, y: y / units.length };
  }

  issue(units, spec, append) {
    units = units.filter(u => !u.dead);
    if (!units.length) return;
    for (const u of units) { this.squadForm[u.squad] = spec.form; u.holdPos = false; }
    if (this.phase === 'assault') {
      const grp = this.makeGroup(spec, units);
      for (const u of units) {
        u.retreat = false; u.atHome = false; u.path = null;
        u.queue = append ? u.queue.concat([grp]) : [grp];
      }
    } else if (this.phase === 'plan') {
      for (const u of units) u.plan = append ? u.plan.concat([spec]) : [spec];
    }
    this.emit('orders');
  }

  makeGroup(spec, units) {
    return {
      id: this.nextId++, spec, kind: spec.kind, pts: spec.pts, target: spec.target || null, form: spec.form,
      members: units.slice(), speed: units.length ? Math.min(...units.map(u => u.def.speed)) : 40,
      started: false, arrived: false, arriveT: 0, offsets: new Map(), path: [], pi: 0,
      ax: 0, ay: 0, heading: 0, waitT: 0, pathVer: -1, repathT: 3, breach: null, breachT: 0,
    };
  }

  commandMove(units, x, y, append, kind) {
    const p = this.snap({ x, y });
    this.issue(units, { kind: kind || 'move', pts: [p], form: this.formation }, append);
    this.marker(p.x, p.y, kind === 'amove' ? '#ff9a5a' : '#5ee7ff');
  }

  commandPath(units, pts, append, kind) {
    if (!pts.length) return;
    pts = pts.map(p => this.snap(p));
    this.issue(units, { kind: kind || 'move', pts, form: this.formation }, append);
    const l = pts[pts.length - 1];
    this.marker(l.x, l.y, kind === 'amove' ? '#ff9a5a' : '#5ee7ff');
  }

  commandAttack(units, s, append) {
    if (!s || s.dead) return;
    this.issue(units, { kind: 'attack', pts: [{ x: s.x, y: s.y }], target: s, form: this.formation }, append);
    this.marker(s.x, s.y, '#ff5d5d');
  }

  commandAssault(units) {
    for (const u of units) u.endMode = 'assault';
    if (this.core.dead) return;
    this.issue(units, { kind: 'amove', pts: [{ x: this.core.x, y: this.core.y }], form: this.formation, core: true }, false);
  }

  clearOrders(u) { if (this.phase === 'assault') u.queue = []; else u.plan = []; }
  commandHold(units) { for (const u of units) { this.clearOrders(u); u.endMode = 'hold'; u.holdPos = true; } this.emit('orders'); }
  commandStop(units) { for (const u of units) { this.clearOrders(u); u.endMode = 'hold'; u.holdPos = false; } this.emit('orders'); }
  clearRoutes(units) { for (const u of units) this.clearOrders(u); this.emit('orders'); }
  setEndMode(units, m) { for (const u of units) { u.endMode = m; if (m === 'assault') u.holdPos = false; } this.emit('orders'); }

  commandRetreat(units) {
    if (this.phase !== 'assault') return;
    for (const u of units) { u.queue = []; u.retreat = true; u.atHome = false; u.path = null; u.holdPos = false; }
    this.emit('orders');
  }

  // Change formation; also re-forms the selected units' current orders.
  setFormation(f, units) {
    this.formation = f;
    for (const u of units) this.squadForm[u.squad] = f;
    if (this.phase === 'plan') {
      for (const u of units) for (const s of u.plan) s.form = f;
    } else {
      const groups = new Set(units.map(u => u.queue[0]).filter(Boolean));
      for (const g of groups) { g.form = f; if (g.started) this.computeOffsets(g, this.groupMembers(g)); }
    }
    this.emit('orders');
  }

  marker(x, y, color) { this.effect({ kind: 'ring', x, y, r0: 16, r1: 4, life: 0.4, color, w: 2 }); }

  // --- group runtime ---
  groupMembers(grp) { return grp.members.filter(u => !u.dead && !u.retreat && u.queue[0] === grp); }

  startGroup(grp, mem) {
    grp.started = true;
    const c = this.centroidOf(mem);
    grp.ax = c.x; grp.ay = c.y;
    this.buildGroupPath(grp, 0);
    const p1 = grp.path.find(p => U.dist(p.x, p.y, c.x, c.y) > 20) || grp.pts[grp.pts.length - 1];
    grp.heading = Math.atan2(p1.y - c.y, p1.x - c.x);
    this.computeOffsets(grp, mem);
  }

  computeOffsets(grp, mem) {
    if (!mem.length) return;
    if (grp.form === 'free') {
      // SC2 "magic box": far moves keep relative positions, moves into the
      // group's own footprint converge into a clump
      const c = this.centroidOf(mem);
      const dest = grp.pts[grp.pts.length - 1];
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, spread = 0;
      for (const u of mem) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); y0 = Math.min(y0, u.y); y1 = Math.max(y1, u.y); spread = Math.max(spread, U.dist(u.x, u.y, c.x, c.y)); }
      const inside = dest.x > x0 - 30 && dest.x < x1 + 30 && dest.y > y0 - 30 && dest.y < y1 + 30;
      if (inside || spread > 200) grp.offsets = formationOffsets(mem, 'clump');
      else { grp.offsets = new Map(); for (const u of mem) grp.offsets.set(u.id, { abs: true, dx: u.x - c.x, dy: u.y - c.y }); }
    } else grp.offsets = formationOffsets(mem, grp.form);
  }

  buildGroupPath(grp, fromLeg) {
    const path = [{ x: grp.ax, y: grp.ay, leg: fromLeg }];
    let px = grp.ax, py = grp.ay;
    for (let i = fromLeg; i < grp.pts.length; i++) {
      const seg = this.grid.findPath(px, py, grp.pts[i].x, grp.pts[i].y);
      for (let k = 1; k < seg.length; k++) path.push({ x: seg[k].x, y: seg[k].y, leg: i });
      path.push({ x: grp.pts[i].x, y: grp.pts[i].y, leg: i });
      px = grp.pts[i].x; py = grp.pts[i].y;
    }
    grp.path = path; grp.pi = 0; grp.pathVer = this.grid.version;
  }

  slotOf(grp, u) {
    const o = grp.offsets.get(u.id) || { f: 0, s: 0 };
    let x, y;
    if (o.abs) { x = grp.ax + o.dx; y = grp.ay + o.dy; }
    else {
      const c = Math.cos(grp.heading), s = Math.sin(grp.heading);
      x = grp.ax + c * o.f - s * o.s; y = grp.ay + s * o.f + c * o.s;
    }
    x = U.clamp(x, 6, WORLD_W - 6); y = U.clamp(y, 6, WORLD_H - 6);
    if (!this.walkableAt(x, y)) {
      // squeeze the slot back toward the anchor until it fits
      for (let k = 1; k <= 4; k++) {
        const px = x + (grp.ax - x) * k / 4, py = y + (grp.ay - y) * k / 4;
        if (this.walkableAt(px, py)) return { x: px, y: py };
      }
      return { x: grp.ax, y: grp.ay };
    }
    return { x, y };
  }

  updateGroups(dt) {
    const groups = new Set();
    for (const u of this.units) if (!u.dead && !u.retreat && u.queue.length) groups.add(u.queue[0]);
    for (const g of groups) this.updateGroup(g, dt);
  }

  updateGroup(grp, dt) {
    if (grp.kind === 'attack') return;
    const mem = this.groupMembers(grp);
    if (!mem.length) return;
    if (!grp.started) this.startGroup(grp, mem);
    if (mem.some(u => !grp.offsets.has(u.id))) {
      if (grp.form === 'free') { for (const u of mem) if (!grp.offsets.has(u.id)) grp.offsets.set(u.id, { abs: true, dx: U.clamp(u.x - grp.ax, -60, 60), dy: U.clamp(u.y - grp.ay, -60, 60) }); }
      else this.computeOffsets(grp, mem);
    }
    let near = 0, eng = 0, slow = 0;
    for (const u of mem) {
      const s = this.slotOf(grp, u);
      u.slotX = s.x; u.slotY = s.y;
      if (U.dist(u.x, u.y, s.x, s.y) < 34) near++;
      if (u.engaged || u.blockTarget) eng++;
      slow += u.slow;
    }
    grp.breachT -= dt;
    if (grp.breachT <= 0) grp.breach = null;
    const formed = near >= mem.length * 0.65;
    const stalled = eng > mem.length * 0.25;
    grp.waitT = formed ? 0 : grp.waitT + dt;
    if (grp.arrived) { grp.arriveT += dt; return; }
    if (stalled || !(formed || grp.waitT > 3)) return;
    // advance the anchor along the shared path
    let step = grp.speed * (slow / mem.length) * dt * (formed ? 1 : 0.5);
    while (step > 0 && grp.pi < grp.path.length - 1) {
      const nx = grp.path[grp.pi + 1];
      const d = U.dist(grp.ax, grp.ay, nx.x, nx.y);
      if (d <= step) { grp.ax = nx.x; grp.ay = nx.y; grp.pi++; step -= d; }
      else { grp.ax += (nx.x - grp.ax) / d * step; grp.ay += (nx.y - grp.ay) / d * step; step = 0; }
    }
    // face the way we're going (looking a little ahead to smooth corners)
    let look = null;
    for (let k = grp.pi + 1; k < grp.path.length; k++) { if (U.dist(grp.path[k].x, grp.path[k].y, grp.ax, grp.ay) > 24) { look = grp.path[k]; break; } }
    if (look) grp.heading = U.angleLerp(grp.heading, Math.atan2(look.y - grp.ay, look.x - grp.ax), Math.min(1, dt * 2.5));
    if (grp.pi >= grp.path.length - 1) grp.arrived = true;
    // a wall came down: look for a shorter way
    grp.repathT -= dt;
    if (grp.pathVer !== this.grid.version && grp.repathT <= 0 && !grp.arrived) {
      grp.repathT = 3;
      const leg = grp.path[Math.min(grp.pi + 1, grp.path.length - 1)].leg;
      this.buildGroupPath(grp, leg);
    }
  }

  // idle units set to "push to core" fall in with their squad's assault
  joinAuto(u) {
    let g = this.autoGroups[u.squad];
    if (!g || g.arrived || !this.groupMembers(g).length && g.started) {
      g = this.makeGroup({ kind: 'amove', pts: [{ x: this.core.x, y: this.core.y }], form: this.squadForm[u.squad], core: true, auto: true }, []);
      this.autoGroups[u.squad] = g;
    }
    g.members.push(u);
    g.speed = Math.min(...g.members.filter(m => !m.dead).map(m => m.def.speed));
    u.queue = [g];
    return g;
  }

  // ---------------------------------------------------------------------
  // Round lifecycle
  // ---------------------------------------------------------------------
  launch() {
    if (this.phase !== 'plan' || !this.alive().length) return false;
    const live = new Map();
    for (const u of this.alive()) {
      u.plan = u.plan.filter(s => !(s.target && s.target.dead));
      u.queue = u.plan.map(spec => {
        if (!live.has(spec)) live.set(spec, this.makeGroup(spec, []));
        const g = live.get(spec);
        g.members.push(u);
        return g;
      });
      Object.assign(u, { retreat: false, atHome: false, path: null, target: null, blockTarget: null, stuckT: 0, engaged: false });
    }
    for (const g of live.values()) g.speed = Math.min(...g.members.map(m => m.def.speed));
    this.autoGroups = [null, null, null, null, null];
    this.rec = {
      round: this.round + 1, composition: {}, clsValue: {}, towerDmg: {}, towerInvest: {},
      structLost: [], unitsLost: [], coreDmg: 0, bounty: 0, heat: new Float32Array(HW * HH),
      abilitiesUsed: 0, unitsSent: this.alive().length, minesHit: 0, minesDefused: 0, drops: [],
    };
    for (const u of this.alive()) {
      this.rec.composition[u.type] = (this.rec.composition[u.type] || 0) + 1;
      this.rec.clsValue[u.def.cls] = (this.rec.clsValue[u.def.cls] || 0) + u.def.cost;
    }
    for (const t of this.towers) {
      this.rec.towerInvest[t.type] = (this.rec.towerInvest[t.type] || 0) + t.invested;
      t.roundDmg = 0;
    }
    this.time = 0; this.heatT = 0; this.idleT = 0;
    this.ending = null;
    this.retreatAll = false;
    this.phase = 'assault';
    this.ai.prepareRound();
    this.emit('phase');
    return true;
  }

  orderRetreatAll() {
    if (this.phase !== 'assault' || this.retreatAll) return;
    this.retreatAll = true;
    this.retreatAt = this.time;
    this.commandRetreat(this.alive());
  }

  finishRound() {
    const result = this.ending.result;
    this.ending = null;
    this.round++;
    this.units = this.units.filter(u => !u.dead);
    for (const u of this.units) {
      Object.assign(u, { hp: u.maxHp, shield: 0, queue: [], retreat: false, atHome: false, path: null, fresh: false, target: null, blockTarget: null, engaged: false, holdPos: false });
    }
    this.selection = new Set([...this.selection].filter(id => this.units.some(u => u.id === id)));
    this.projectiles = []; this.smokes = []; this.strikes = []; this.decoys = [];
    this.autoGroups = [null, null, null, null, null];
    for (const t of this.towers) { t.building = false; t.chargeT = 0; t.chargeTarget = null; }
    const report = { round: this.round, rec: this.rec, coreHp: this.core.hp, aiMsgs: [], income: 0 };
    if (result === 'victory' || this.core.dead) {
      this.phase = 'victory';
    } else {
      const income = 1200 + 80 * this.round;
      this.credits += income;
      report.income = income;
      const logStart = this.log.length;
      this.ai.adapt(this.rec);
      report.aiMsgs = this.log.slice(logStart);
      if (this.round >= this.maxRounds) { this.phase = 'defeat'; report.reason = 'Out of rounds — the core still stands.'; }
      else if (!this.units.length && this.credits < this.minUnitCost()) { this.phase = 'defeat'; report.reason = 'Your army is depleted.'; }
      else this.phase = 'report';
      for (const u of this.units) { u.x = u.home.x; u.y = u.home.y; }
    }
    this.resetCharges();
    this.lastReport = report;
    this.emit('phase');
  }

  continueToPlan() {
    if (this.phase === 'report') { this.phase = 'plan'; this.assignHomes(); this.emit('phase'); }
  }

  // ---------------------------------------------------------------------
  // Abilities
  // ---------------------------------------------------------------------
  useAbility(key, x, y) {
    if (this.phase !== 'assault' || !(this.charges[key] > 0)) return false;
    const ab = ABILITIES[key];
    this.charges[key]--;
    this.rec.abilitiesUsed++;
    if (key === 'repair') {
      for (const u of this.alive()) {
        if (U.dist(u.x, u.y, x, y) > ab.radius) continue;
        u.hp = Math.min(u.maxHp, u.hp + ab.amount);
        u.healGlow = 1;
      }
      this.effect({ kind: 'ring', x, y, r0: 10, r1: ab.radius, life: 0.6, color: ab.color, w: 4 });
      for (let i = 0; i < 24; i++) this.particle(x + U.rand(-ab.radius, ab.radius) * 0.6, y + U.rand(-ab.radius, ab.radius) * 0.6, U.rand(-20, 20), U.rand(-60, -20), 0.9, 3, ab.color, 'plus');
      this.emit('sfx', 'heal');
    } else if (key === 'smoke') {
      const puffs = [];
      for (let i = 0; i < 14; i++) puffs.push({ dx: U.rand(-1, 1) * ab.radius * 0.6, dy: U.rand(-1, 1) * ab.radius * 0.6, r: U.rand(40, 75), ph: Math.random() * 6 });
      this.smokes.push({ x, y, r: ab.radius, t: ab.duration, max: ab.duration, puffs });
      this.emit('sfx', 'smoke');
    } else if (key === 'strike') {
      this.strikes.push({ x, y, t: ab.delay, max: ab.delay, r: ab.radius });
      this.emit('sfx', 'click');
    } else if (key === 'decoy') {
      this.decoys.push({ isDecoy: true, x, y, hp: ab.hp, maxHp: ab.hp, t: ab.duration, max: ab.duration, ang: Math.random() * 6 });
      this.effect({ kind: 'ring', x, y, r0: 5, r1: 50, life: 0.4, color: ab.color, w: 3 });
      this.emit('sfx', 'build');
    }
    this.emit('charges');
    return true;
  }

  inSmoke(x, y) {
    for (const s of this.smokes) if (U.dist2(x, y, s.x, s.y) <= s.r * s.r) return true;
    return false;
  }

  // ---------------------------------------------------------------------
  // Simulation
  // ---------------------------------------------------------------------
  update(dt) {
    this.realTime += dt;
    this.updateCosmetic(dt);
    if (this.phase !== 'assault') return;
    this.time += dt;
    this.pathBudget = 7;
    const alive = this.alive();

    if (this.time >= ROUND_TIME && !this.retreatAll) {
      this.orderRetreatAll();
      this.addLog('Time is up — the army falls back to the deployment zone.', 'alert');
    }

    this.heatT -= dt;
    if (this.heatT <= 0) {
      this.heatT = 0.5;
      for (const u of alive) {
        const hx = U.clamp(Math.floor(u.x / HC), 0, HW - 1), hy = U.clamp(Math.floor(u.y / HC), 0, HH - 1);
        this.rec.heat[hy * HW + hx] += 1;
      }
    }

    // --- auras, jamming, detection ---
    for (const u of alive) { u.shieldMax = 0; u.shieldRegen = 0; u.slowNext = 1; }
    for (const t of this.towers) t.jammed = false;
    for (const a of alive) {
      const def = a.def;
      if (def.cloak) a.detected = this.towers.some(p => p.type === 'pylon' && !p.building && U.dist(p.x, p.y, a.x, a.y) <= p.def.detect);
      if (!def.aura) continue;
      const r2 = def.aura * def.aura;
      if (a.type === 'aegis') {
        for (const u of alive) if (U.dist2(a.x, a.y, u.x, u.y) <= r2) {
          u.shieldMax = Math.max(u.shieldMax, def.shield);
          u.shieldRegen = Math.min(def.shieldRegen * 2, u.shieldRegen + def.shieldRegen);
        }
      } else if (a.type === 'mender') {
        for (const u of alive) if (u.hp < u.maxHp && U.dist2(a.x, a.y, u.x, u.y) <= r2) {
          u.hp = Math.min(u.maxHp, u.hp + def.heal * (u === a ? 0.5 : 1) * dt);
          u.healGlow = Math.max(u.healGlow, 0.35);
        }
      } else if (a.type === 'ghost') {
        for (const t of this.towers) if (U.dist2(a.x, a.y, t.x, t.y) <= r2) t.jammed = true;
        const rv = def.reveal * def.reveal;
        for (const m of this.mines) if (!m.revealed && U.dist2(a.x, a.y, m.x, m.y) <= rv) {
          m.revealed = true;
          this.floater(m.x, m.y - 14, 'MINE', '#ff5d5d', 12);
        }
      }
    }
    for (const u of alive) {
      if (u.shieldMax > 0) u.shield = Math.min(u.shieldMax, u.shield + u.shieldRegen * dt);
      else u.shield = Math.max(0, u.shield - 60 * dt);
    }

    // --- enemy fire ---
    for (let i = this.towers.length - 1; i >= 0; i--) { const t = this.towers[i]; if (t) this.updateTower(t, dt, alive); }
    if (!this.core.dead) this.updateCore(dt, alive);
    for (const f of this.forts) { f.hitFlash = Math.max(0, f.hitFlash - dt * 4); f.healGlow = Math.max(0, f.healGlow - dt); }

    // --- army ---
    this.updateGroups(dt);
    for (const u of alive) if (!u.dead) this.updateUnit(u, dt);
    this.separate(this.alive());
    this.updateMines(this.alive());
    this.updateProjectiles(dt);
    this.updateAbilities(dt);
    this.ai.midRound(dt);

    // --- end conditions ---
    if (!this.ending) {
      const live = this.alive();
      if (this.core.dead) this.ending = { t: 3, result: 'victory' };
      else if (!live.length) this.ending = { t: 1.6, result: 'round' };
      else if (live.every(u => u.retreat && (u.atHome || this.safeFromFire(u)))) this.ending = { t: 0.6, result: 'round' };
      else if (this.retreatAll && this.time - this.retreatAt > 20) this.ending = { t: 0.5, result: 'round' };
      this.idleT = live.some(u => u.moving || (u.target && !u.target.dead)) ? 0 : (this.idleT || 0) + dt;
      if (!this.ending && !this.retreatAll && this.idleT > 8 && this.time > 10) {
        this.addLog('No contact for a while — the army pulls back to regroup.', 'alert');
        this.orderRetreatAll();
      }
    } else {
      this.ending.t -= dt;
      if (this.ending.t <= 0) this.finishRound();
    }
  }

  // --- unit brain ---
  updateUnit(u, dt) {
    const def = u.def;
    u.hitFlash = Math.max(0, u.hitFlash - dt * 5);
    u.healGlow = Math.max(0, u.healGlow - dt);
    u.recoil = Math.max(0, u.recoil - dt * 5);
    u.slow = u.slowNext;
    u.repathT -= dt; u.losT -= dt;

    let grp = u.retreat ? null : u.queue[0] || null;
    if (!grp && !u.retreat && u.endMode === 'assault' && !u.holdPos && !this.core.dead) grp = this.joinAuto(u);

    // pick a target (each unit prefers what it is built to kill)
    u.targetT -= dt;
    if (u.targetT <= 0 || (u.target && u.target.dead)) { u.targetT = 0.2; u.target = this.pickTarget(u, grp); }
    const tg = u.target && !u.target.dead ? u.target : null;
    const inRange = tg && this.inRange(u, tg, def.range);
    const aggressive = !grp || grp.kind === 'amove';
    u.engaged = !!(aggressive && inRange && this.engageable(u, tg, grp));

    // where to go
    let gx = null, gy = null, mul = 1;
    if (u.retreat) {
      if (U.dist(u.x, u.y, u.home.x, u.home.y) < 24 || (u.atHome && U.dist(u.x, u.y, u.home.x, u.home.y) < 60)) u.atHome = true;
      else { gx = u.home.x; gy = u.home.y; mul = RETREAT_SPEED; }
    } else if (grp) {
      if (grp.kind === 'attack') {
        if (grp.target.dead) u.queue.shift();
        else {
          const close = def.dmg ? this.inRange(u, grp.target, def.range * 0.95) : U.dist(u.x, u.y, grp.target.x, grp.target.y) < 60;
          if (!close) { gx = grp.target.x; gy = grp.target.y; }
        }
      } else if (grp.started && u.slotX != null) {
        gx = u.slotX; gy = u.slotY;
        if (grp.arrived && (U.dist(u.x, u.y, gx, gy) < 10 || grp.arriveT > 4)) { u.queue.shift(); gx = null; }
        else if (u.engaged) gx = null;
      }
    }
    this.moveUnit(u, gx, gy, mul, dt, grp);

    // shoot
    if (!def.dmg) { u.turret = u.ang; return; }
    u.cool -= dt;
    if (tg) u.turret = U.angleLerp(u.turret, Math.atan2(tg.y - u.y, tg.x - u.x), Math.min(1, dt * 10));
    else u.turret = U.angleLerp(u.turret, u.ang, Math.min(1, dt * 4));
    if (tg && inRange && u.cool <= 0) {
      u.cool = 1 / def.rof;
      this.unitFire(u, tg);
    }
  }

  moveUnit(u, gx, gy, mul, dt, grp) {
    const def = u.def;
    u.moving = false;
    if (gx == null) { u.blockTarget = null; u.vx = u.vy = 0; return; }
    const dist = U.dist(u.x, u.y, gx, gy);
    if (dist < 1.5) { u.blockTarget = null; u.vx = u.vy = 0; return; }
    // straight line if nothing is in the way, otherwise A*
    if (u.losT <= 0 || !u.losGoal || U.dist(u.losGoal.x, u.losGoal.y, gx, gy) > 20) {
      u.direct = this.grid.lineClear(u.x, u.y, gx, gy);
      u.losT = 0.3 + Math.random() * 0.2;
      u.losGoal = { x: gx, y: gy };
    }
    let nx = gx, ny = gy;
    if (!u.direct) {
      const stale = !u.path || !u.pathGoal || U.dist(u.pathGoal.x, u.pathGoal.y, gx, gy) > 30 || (u.repathT <= 0 && u.pathVer !== this.grid.version) || u.repathT < -4;
      if (stale && this.pathBudget > 0) {
        this.pathBudget--;
        u.path = this.grid.findPath(u.x, u.y, gx, gy);
        u.pathIdx = 0; u.pathGoal = { x: gx, y: gy }; u.pathVer = this.grid.version; u.repathT = 1.5 + Math.random();
      }
      if (u.path && u.path.length) {
        while (u.pathIdx < u.path.length - 1 && U.dist(u.x, u.y, u.path[u.pathIdx].x, u.path[u.pathIdx].y) < 8) u.pathIdx++;
        nx = u.path[u.pathIdx].x; ny = u.path[u.pathIdx].y;
      }
    } else u.path = null;
    let dx = nx - u.x, dy = ny - u.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.5) return;
    dx /= d; dy /= d;
    const forest = this.grid.terrainAt(u.x, u.y) === T_FOREST ? 0.75 : 1;
    const sp = def.speed * (u.retreat ? mul : u.slow) * forest;
    const step = Math.min(d, sp * dt);
    const blocker = this.grid.structAt(u.x + dx * (def.size + 4), u.y + dy * (def.size + 4));
    if (blocker) {
      u.blockTarget = blocker;
      if (grp && grp.kind !== 'attack') { grp.breach = blocker; grp.breachT = 3; }
    } else {
      u.blockTarget = null;
      let mx = u.x + dx * step, my = u.y + dy * step;
      if (!this.walkableAt(mx, my)) {
        if (this.walkableAt(mx, u.y)) my = u.y;
        else if (this.walkableAt(u.x, my)) mx = u.x;
        else { mx = u.x; my = u.y; }
      }
      u.vx = (mx - u.x) / dt; u.vy = (my - u.y) / dt;
      u.x = mx; u.y = my;
      u.moving = true;
    }
    u.ang = U.angleLerp(u.ang, Math.atan2(dy, dx), Math.min(1, dt * 8));
    u.stuckT += dt;
    if (u.stuckT > 1.2) {
      if (!u.blockTarget && U.dist(u.x, u.y, u.lastX, u.lastY) < 3 && dist > 12) {
        u.repathT = -10; u.losT = 0; u.direct = false;
        const jx = u.x + U.rand(-4, 4), jy = u.y + U.rand(-4, 4);
        if (this.walkableAt(jx, jy)) { u.x = jx; u.y = jy; }
      }
      u.stuckT = 0; u.lastX = u.x; u.lastY = u.y;
    }
    if (u.moving && Math.random() < dt * 4) this.particle(u.x - Math.cos(u.ang) * def.size, u.y - Math.sin(u.ang) * def.size, U.rand(-8, 8), U.rand(-8, 8), 0.7, U.rand(1.5, 3), 'rgba(160,160,150,0.25)', 'dust');
  }

  safeFromFire(u) {
    if (u.x > this.def.zoneX - 120) return false;
    for (const t of this.towers) if (U.dist(u.x, u.y, t.x, t.y) < t.def.range + 40) return false;
    return U.dist(u.x, u.y, this.core.x, this.core.y) > CORE_DEF.range + 40;
  }

  walkableAt(x, y) {
    if (x < 4 || y < 4 || x > WORLD_W - 4 || y > WORLD_H - 4) return false;
    return !this.grid.terrainBlocked(x, y) && !this.grid.structAt(x, y);
  }

  inRange(u, s, r) {
    const d = U.dist(u.x, u.y, s.x, s.y);
    return d - (s.half || 0) <= r && d >= (u.def.minRange || 0);
  }

  // stop and fight this? (attack-move / idle only)
  engageable(u, s, grp) {
    if (s.kind === 'tower' || s.kind === 'core') return vsMult(u.def, s) >= 0.3;
    return s === u.blockTarget || (grp && s === grp.breach);
  }

  pickTarget(u, grp) {
    const def = u.def;
    if (!def.range) return null;
    if (grp && grp.kind === 'attack' && !grp.target.dead && this.inRange(u, grp.target, def.range)) return grp.target;
    let best = null, bs = -Infinity;
    const consider = (s, bonus) => {
      if (!this.inRange(u, s, def.range)) return;
      const sc = vsMult(def, s) * 100 + bonus - U.dist(u.x, u.y, s.x, s.y) * 0.05;
      if (sc > bs) { bs = sc; best = s; }
    };
    for (const t of this.towers) consider(t, 0);
    if (!this.core.dead) consider(this.core, 0);
    if (u.blockTarget && !u.blockTarget.dead) consider(u.blockTarget, 40);
    if (grp && grp.breach && !grp.breach.dead && (def.vs.wall || 0) >= 1) consider(grp.breach, 60);
    if (u.type === 'breacher') for (const s of this.grid.structsInRadius(u.x, u.y, def.range + 4)) if (s.kind === 'wall' || s.kind === 'barricade') consider(s, 0);
    return best;
  }

  // SC2-style bumping: moving units shove idle ones aside; units on hold
  // position (or busy shooting) stand firm.
  separate(alive) {
    const mob = (u) => u.holdPos ? 0.05 : u.engaged ? 0.25 : u.moving ? 0.4 : 1;
    for (let i = 0; i < alive.length; i++) {
      const a = alive[i];
      for (let j = i + 1; j < alive.length; j++) {
        const b = alive[j];
        const min = a.def.size + b.def.size + 1.5;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;
        const d = Math.sqrt(d2) || 0.01, push = min - d;
        const ux = (dx || 0.01) / d, uy = dy / d;
        const ma = mob(a), mb = mob(b), tot = ma + mb;
        const sa = push * ma / tot, sb = push * mb / tot;
        if (this.walkableAt(a.x - ux * sa, a.y - uy * sa)) { a.x -= ux * sa; a.y -= uy * sa; }
        if (this.walkableAt(b.x + ux * sb, b.y + uy * sb)) { b.x += ux * sb; b.y += uy * sb; }
      }
    }
  }

  updateMines(alive) {
    for (let i = this.mines.length - 1; i >= 0; i--) {
      const m = this.mines[i];
      // breachers sweep mines they walk over
      const sapper = alive.find(u => !u.dead && u.def.defuse && U.dist(u.x, u.y, m.x, m.y) < u.def.defuse);
      if (sapper) {
        this.rec.minesDefused++;
        this.floater(m.x, m.y - 14, 'DEFUSED', '#ffb36b', 12);
        this.effect({ kind: 'ring', x: m.x, y: m.y, r0: 12, r1: 2, life: 0.4, color: '#ffb36b', w: 2 });
        this.removeStruct(m);
        continue;
      }
      let trig = false;
      for (const u of alive) if (!u.dead && U.dist(u.x, u.y, m.x, m.y) < m.def.trigger + u.def.size) { trig = true; break; }
      if (!trig) continue;
      const r = m.def.radius;
      for (const u of alive) {
        if (u.dead) continue;
        const d = U.dist(u.x, u.y, m.x, m.y);
        if (d <= r) this.damageUnit(u, m.def.dmg * (1 - 0.5 * d / r), null, {});
      }
      this.rec.minesHit++;
      this.explode(m.x, m.y, 1.4, '#ff7b4a');
      this.floater(m.x, m.y - 20, 'MINE!', '#ff5d5d', 14);
      this.shake = Math.max(this.shake, 6);
      this.emit('sfx', 'bigboom');
      this.removeStruct(m);
    }
  }

  // --- enemy turrets ---
  targetable(u, t) {
    if (!u.def.cloak) return true;
    return u.detected || U.dist(u.x, u.y, t.x, t.y) <= u.def.cloak;
  }

  acquire(t, range, alive) {
    const r2 = range * range;
    const m2 = t.def.minRange ? t.def.minRange * t.def.minRange : 0;
    let best = null, bd = Infinity;
    for (const dc of this.decoys) {
      const d2 = U.dist2(t.x, t.y, dc.x, dc.y);
      if (d2 <= r2 && d2 >= m2 && d2 < bd) { best = dc; bd = d2; }
    }
    if (best) return best;
    // Bulwarks taunt everything except railguns
    if (!t.def.ignoresTaunt) {
      for (const u of alive) {
        if (u.dead || !u.def.taunt) continue;
        const d2 = U.dist2(t.x, t.y, u.x, u.y);
        if (d2 <= r2 && d2 >= m2 && d2 < bd) { best = u; bd = d2; }
      }
      if (best) return best;
    }
    let bs = -Infinity;
    for (const u of alive) {
      if (u.dead || !this.targetable(u, t)) continue;
      const d2 = U.dist2(t.x, t.y, u.x, u.y);
      if (d2 > r2 || d2 < m2) continue;
      const near = -Math.sqrt(d2);
      const bonus = (t.def.vs && t.def.vs[u.def.armorType] || 1) * 30;
      let s = near + bonus;
      if (t.prio === 'strong') s = u.hp + u.shield;
      else if (t.prio === 'weak') s = -u.hp;
      else if (t.prio === 'support') s = (SUPPORT_CLS.has(u.def.cls) ? 10000 : 0) + near;
      else if (t.prio === 'artillery') s = (u.def.cls === 'artillery' ? 20000 : u.def.cls === 'antiarmor' ? 15000 : SUPPORT_CLS.has(u.def.cls) ? 10000 : 0) + near;
      else if (t.prio === 'siege') s = (u.def.cls === 'siege' ? 20000 : 0) + near;
      if (s > bs) { bs = s; best = u; }
    }
    return best;
  }

  updateTower(t, dt, alive) {
    t.hitFlash = Math.max(0, t.hitFlash - dt * 4);
    t.healGlow = Math.max(0, t.healGlow - dt);
    t.recoil = Math.max(0, t.recoil - dt * 4);
    t.fireT = Math.max(0, t.fireT - dt);
    t.spinV = Math.max(0, t.spinV - dt * 1.5);
    t.spin += t.spinV * dt * 30;
    if (t.building) {
      t.buildT -= dt;
      t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.65 / t.buildMax * dt);
      if (t.buildT <= 0) { t.building = false; this.effect({ kind: 'ring', x: t.x, y: t.y, r0: 8, r1: 40, life: 0.4, color: '#ff5d5d', w: 3 }); }
      return;
    }
    const def = t.def;
    const lv = this.dmgMult(t.level);
    const range = def.range * (t.jammed ? 0.85 : 1);
    const rate = t.jammed ? 0.55 : 1;

    if (t.type === 'pylon') {
      for (const o of this.grid.structsInRadius(t.x, t.y, range)) {
        if (o === t || o.kind === 'core' || o.hp >= o.maxHp) continue;
        o.hp = Math.min(o.maxHp, o.hp + def.heal * lv * rate * dt * (o.kind === 'tower' ? 1 : 0.5));
        o.healGlow = 0.4;
      }
      t.hp = Math.min(t.maxHp, t.hp + def.heal * 0.4 * dt);
      t.angle += dt * 1.2;
      return;
    }
    if (t.type === 'frost') {
      const r2 = range * range;
      t.frostTargets = [];
      for (const u of alive) {
        if (u.dead || U.dist2(t.x, t.y, u.x, u.y) > r2 || !this.targetable(u, t)) continue;
        u.slowNext = Math.min(u.slowNext, 1 - def.slow);
        this.damageUnit(u, def.dmg * def.rof * lv * rate * dt, t, {});
        t.frostTargets.push(u);
      }
      t.angle += dt * (t.frostTargets.length ? 2.5 : 0.7);
      return;
    }
    if (t.chargeT > 0) {
      const tg = t.chargeTarget;
      if (!tg || tg.dead || tg.hp <= 0) { t.chargeT = 0; t.chargeTarget = null; return; }
      t.angle = U.angleLerp(t.angle, Math.atan2(tg.y - t.y, tg.x - t.x), Math.min(1, dt * 12));
      t.chargeT -= dt * rate;
      if (t.chargeT <= 0) { this.fireLance(t, tg, lv); t.chargeTarget = null; }
      return;
    }
    t.cool -= dt * rate;
    const target = this.acquire(t, range, alive);
    t.hasTarget = !!target;
    if (!target) {
      // idle scan sweep toward the approach
      t.idleT += dt;
      const base = Math.atan2(this.core.y - t.y, this.core.x - t.x) + Math.PI;
      t.angle = U.angleLerp(t.angle, base + Math.sin(t.idleT * 0.5 + t.seed) * 0.9, Math.min(1, dt * 1.5));
      return;
    }
    const want = Math.atan2(target.y - t.y, target.x - t.x);
    t.angle = U.angleLerp(t.angle, want, Math.min(1, dt * (t.type === 'hammer' ? 5 : 10)));
    if (t.type === 'vulcan') t.spinV = Math.min(1, t.spinV + dt * 3);
    if (t.cool > 0) return;
    t.cool = 1 / def.rof;
    t.recoil = 1; t.fireT = 0.15;
    const reach = TOWER_SIZE * CELL * 0.62;
    const tipX = t.x + Math.cos(t.angle) * reach, tipY = t.y + Math.sin(t.angle) * reach;

    if (t.type === 'vulcan') {
      this.damageUnit(target, def.dmg * lv, t, {});
      this.effect({ kind: 'tracer', x1: tipX, y1: tipY, x2: target.x + U.rand(-4, 4), y2: target.y + U.rand(-4, 4), life: 0.06, color: '#ffd27a', w: 1.5 });
      this.effect({ kind: 'flash', x: tipX, y: tipY, r: 7, life: 0.05, color: '#ffd27a' });
      if (Math.random() < 0.4) this.particle(t.x, t.y, U.rand(-40, 40), U.rand(-40, 40), 0.4, 1.5, '#d8b060', 'spark');
      this.emit('sfx', 'gat');
    } else if (t.type === 'hammer') {
      this.projectiles.push({ kind: 'shell', x: tipX, y: tipY, target, speed: 520, dmg: def.dmg * lv, src: t });
      this.effect({ kind: 'flash', x: tipX, y: tipY, r: 14, life: 0.1, color: '#ffb07a' });
      for (let i = 0; i < 4; i++) this.particle(tipX, tipY, Math.cos(t.angle) * 40 + U.rand(-20, 20), Math.sin(t.angle) * 40 + U.rand(-20, 20), 0.8, U.rand(4, 7), 'rgba(80,80,80,0.5)', 'smoke');
      this.emit('sfx', 'cannon');
    } else if (t.type === 'quake') {
      const lead = target.isDecoy ? 0 : def.flight * 0.85;
      this.projectiles.push({ kind: 'mortar', sx: t.x, sy: t.y, tx: target.x + (target.vx || 0) * lead + U.rand(-10, 10), ty: target.y + (target.vy || 0) * lead + U.rand(-10, 10), t: 0, flight: def.flight, dmg: def.dmg * lv, splash: def.splash, src: t });
      this.effect({ kind: 'flash', x: t.x, y: t.y, r: 16, life: 0.12, color: '#ffb07a' });
      for (let i = 0; i < 5; i++) this.particle(t.x, t.y, U.rand(-25, 25), U.rand(-25, 25), 1, U.rand(4, 8), 'rgba(90,90,90,0.5)', 'smoke');
      this.emit('sfx', 'mortar');
    } else if (t.type === 'arc') {
      const hit = [target];
      let cur = target, dmg = def.dmg * lv;
      const pts = [[t.x, t.y - 6], [cur.x, cur.y]];
      this.damageUnit(cur, dmg, t, { shieldMult: def.shieldMult });
      for (let i = 1; i < def.chain; i++) {
        let nb = null, nd = 70 * 70;
        for (const u of alive) {
          if (u.dead || hit.includes(u)) continue;
          const d2 = U.dist2(cur.x, cur.y, u.x, u.y);
          if (d2 < nd) { nd = d2; nb = u; }
        }
        if (!nb) break;
        dmg *= 0.8;
        hit.push(nb);
        this.damageUnit(nb, dmg, t, { shieldMult: def.shieldMult });
        pts.push([nb.x, nb.y]);
        cur = nb;
      }
      this.effect({ kind: 'lightning', pts: jaggedPoints(pts), life: 0.16, color: '#fff3a0' });
      this.emit('sfx', 'zap');
    } else if (t.type === 'lance') {
      t.chargeT = def.charge;
      t.chargeTarget = target;
      t.recoil = 0;
    }
  }

  updateCore(dt, alive) {
    const c = this.core, def = CORE_DEF;
    c.hitFlash = Math.max(0, c.hitFlash - dt * 4);
    c.recoil = Math.max(0, c.recoil - dt * 4);
    c.cool -= dt;
    let best = null, bd = Infinity;
    for (const dc of this.decoys) { const d = U.dist(c.x, c.y, dc.x, dc.y); if (d <= def.range && d < bd) { bd = d; best = dc; } }
    if (!best) for (const u of alive) { if (u.dead || !this.targetable(u, c)) continue; const d = U.dist(c.x, c.y, u.x, u.y); if (d <= def.range && d < bd) { bd = d; best = u; } }
    if (!best) return;
    c.angle = U.angleLerp(c.angle, Math.atan2(best.y - c.y, best.x - c.x), Math.min(1, dt * 6));
    if (c.cool > 0) return;
    c.cool = 1 / def.rof;
    c.recoil = 1;
    const tipX = c.x + Math.cos(c.angle) * 34, tipY = c.y + Math.sin(c.angle) * 34;
    this.projectiles.push({ kind: 'shell', x: tipX, y: tipY, target: best, speed: 560, dmg: def.dmg, src: c });
    this.effect({ kind: 'flash', x: tipX, y: tipY, r: 16, life: 0.1, color: '#ff9a7a' });
    this.emit('sfx', 'cannon');
  }

  fireLance(t, tg, lv) {
    const def = t.def;
    this.damageUnit(tg, def.dmg * lv, t, {});
    t.recoil = 1; t.fireT = 0.3;
    const reach = TOWER_SIZE * CELL * 0.75;
    const tipX = t.x + Math.cos(t.angle) * reach, tipY = t.y + Math.sin(t.angle) * reach;
    this.effect({ kind: 'beam', x1: tipX, y1: tipY, x2: tg.x, y2: tg.y, life: 0.3, color: '#ff4d6d', w: 5 });
    this.effect({ kind: 'flash', x: tg.x, y: tg.y, r: 18, life: 0.15, color: '#ff8fa3' });
    for (let i = 0; i < 8; i++) this.particle(tg.x, tg.y, U.rand(-120, 120), U.rand(-120, 120), 0.35, 2, '#ffb3c1', 'spark');
    this.emit('sfx', 'rail');
  }

  unitFire(u, tg) {
    const sz = u.def.size;
    const tipX = u.x + Math.cos(u.turret) * (sz + 4), tipY = u.y + Math.sin(u.turret) * (sz + 4);
    const h = Math.max(0, tg.half - 3);
    const ax = U.clamp(u.x, tg.x - h, tg.x + h), ay = U.clamp(u.y, tg.y - h, tg.y + h);
    u.recoil = 1;
    if (u.type === 'longbow') {
      this.projectiles.push({ kind: 'arty', sx: tipX, sy: tipY, tx: ax + U.rand(-8, 8), ty: ay + U.rand(-8, 8), t: 0, flight: 1.0, dmg: u.def.dmg, splash: u.def.splash, src: u.def });
      this.effect({ kind: 'flash', x: tipX, y: tipY, r: 10, life: 0.08, color: '#cfe0ff' });
      this.emit('sfx', 'arty');
    } else if (u.type === 'striker') {
      // two-rocket salvo
      for (const side of [-1, 1]) {
        const ox = -Math.sin(u.turret) * 3 * side, oy = Math.cos(u.turret) * 3 * side;
        this.projectiles.push({ kind: 'rocket', x: tipX + ox, y: tipY + oy, target: tg, ax, ay, speed: 300 + side * 20, dmg: u.def.dmg / 2, src: u.def, ang: u.turret + side * 0.25 });
      }
      this.emit('sfx', 'arty');
    } else if (u.type === 'breacher') {
      this.damageStruct(tg, u.def.dmg, u.def);
      this.explode(ax, ay, 0.7, '#ffb36b');
      this.emit('sfx', 'boom');
    } else {
      this.damageStruct(tg, u.def.dmg, u.def);
      const heavy = u.type === 'bulwark';
      this.effect({ kind: 'tracer', x1: tipX, y1: tipY, x2: ax + U.rand(-4, 4), y2: ay + U.rand(-4, 4), life: 0.07, color: heavy ? '#9fd0ff' : '#7ff3ff', w: heavy ? 2.5 : 1.2 });
      this.effect({ kind: 'flash', x: tipX, y: tipY, r: heavy ? 8 : 4, life: 0.05, color: '#bff6ff' });
      if (heavy) { this.explode(ax, ay, 0.3, '#9fd0ff'); this.emit('sfx', 'cannon'); } else this.emit('sfx', 'pew');
    }
  }

  updateProjectiles(dt) {
    const alive = this.alive();
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (p.kind === 'shell') {
        const tg = p.target;
        const gone = tg.dead || tg.hp <= 0;
        const tx = gone ? p.lx : tg.x, ty = gone ? p.ly : tg.y;
        p.lx = tx; p.ly = ty;
        const d = U.dist(p.x, p.y, tx, ty);
        const step = p.speed * dt;
        if (d <= step || gone && d < 4) {
          if (!gone) this.damageUnit(tg, p.dmg, p.src, {});
          this.explode(tx, ty, 0.5, '#ff8a5a');
          this.projectiles.splice(i, 1);
        } else {
          p.x += (tx - p.x) / d * step; p.y += (ty - p.y) / d * step;
          p.ang = Math.atan2(ty - p.y, tx - p.x);
        }
      } else if (p.kind === 'rocket') {
        const tg = p.target;
        const tx = p.ax, ty = p.ay;
        const want = Math.atan2(ty - p.y, tx - p.x);
        p.ang = U.angleLerp(p.ang, want, Math.min(1, dt * 9));
        p.x += Math.cos(p.ang) * p.speed * dt; p.y += Math.sin(p.ang) * p.speed * dt;
        if (Math.random() < 0.7) this.particle(p.x, p.y, U.rand(-6, 6), U.rand(-6, 6), 0.45, U.rand(2, 3.5), 'rgba(200,200,200,0.35)', 'smoke');
        if (U.dist(p.x, p.y, tx, ty) < 7) {
          if (!tg.dead) this.damageStruct(tg, p.dmg, p.src);
          this.explode(tx, ty, 0.45, '#ffd166');
          this.projectiles.splice(i, 1);
        }
      } else {
        p.t += dt;
        if (p.t < p.flight) continue;
        if (p.kind === 'mortar') {
          const r2 = p.splash * p.splash;
          for (const u of alive) {
            if (u.dead) continue;
            const d2 = U.dist2(u.x, u.y, p.tx, p.ty);
            if (d2 <= r2) this.damageUnit(u, p.dmg * (1 - 0.5 * Math.sqrt(d2) / p.splash), p.src, {});
          }
          for (const dc of this.decoys) if (U.dist2(dc.x, dc.y, p.tx, p.ty) <= r2) dc.hp -= p.dmg;
          this.explode(p.tx, p.ty, 1.1, '#ff9a5a');
        } else {
          for (const s of this.grid.structsInRadius(p.tx, p.ty, p.splash)) {
            const d = Math.max(0, U.dist(s.x, s.y, p.tx, p.ty) - s.half);
            this.damageStruct(s, p.dmg * (1 - 0.4 * Math.min(1, d / p.splash)), p.src);
          }
          this.explode(p.tx, p.ty, 1, '#a8c8ff');
        }
        this.emit('sfx', 'boom');
        this.projectiles.splice(i, 1);
      }
    }
  }

  updateAbilities(dt) {
    for (let i = this.smokes.length - 1; i >= 0; i--) { const s = this.smokes[i]; s.t -= dt; if (s.t <= 0) this.smokes.splice(i, 1); }
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i];
      s.t -= dt;
      if (s.t > 0) continue;
      const ab = ABILITIES.strike;
      const src = { vs: { light: 1, armored: 1, wall: 1.5, core: 0.4 }, cls: 'strike' };
      for (const st of this.grid.structsInRadius(s.x, s.y, s.r)) this.damageStruct(st, ab.dmg, src);
      for (const m of this.mines.slice()) if (U.dist(m.x, m.y, s.x, s.y) <= s.r) { this.explode(m.x, m.y, 1, '#ff7b4a'); this.removeStruct(m); }
      for (let k = 0; k < 6; k++) setTimeout(() => this.explode(s.x + U.rand(-s.r, s.r) * 0.7, s.y + U.rand(-s.r, s.r) * 0.7, 1.4, '#ffcf5a'), k * 70);
      this.shake = Math.max(this.shake, 10);
      this.emit('sfx', 'bigboom');
      this.strikes.splice(i, 1);
    }
    for (let i = this.decoys.length - 1; i >= 0; i--) {
      const d = this.decoys[i];
      d.t -= dt; d.ang += dt * 2;
      if (d.t <= 0 || d.hp <= 0) {
        this.effect({ kind: 'ring', x: d.x, y: d.y, r0: 10, r1: 45, life: 0.35, color: '#c59bff', w: 2 });
        this.decoys.splice(i, 1);
      }
    }
  }

  // --- damage ---
  damageUnit(u, dmg, src, opts) {
    if (u.isDecoy) { u.hp -= dmg; return; }
    if (u.dead) return;
    let d = dmg;
    const vs = src && src.def && src.def.vs;
    if (vs) d *= vs[u.def.armorType] || 1;
    if (this.smokes.length && this.inSmoke(u.x, u.y)) d *= 0.35;
    const before = u.hp + u.shield;
    if (u.shield > 0) {
      const sm = (opts && opts.shieldMult) || 1;
      const abs = Math.min(u.shield, d * sm);
      u.shield -= abs;
      d -= abs / sm;
    }
    if (d > 0) u.hp -= d;
    u.hitFlash = 1;
    const dealt = before - (Math.max(0, u.hp) + u.shield);
    if (src && src.kind === 'tower') {
      src.dmgDealt += dealt;
      src.roundDmg += dealt;
      this.rec.towerDmg[src.type] = (this.rec.towerDmg[src.type] || 0) + dealt;
    }
    if (u.hp <= 0) this.killUnit(u);
  }

  killUnit(u) {
    u.dead = true;
    u.hp = 0;
    this.rec.unitsLost.push(u.type);
    this.stats.unitsLost++;
    this.selection.delete(u.id);
    this.explode(u.x, u.y, 1.1, '#5ee7ff');
    this.effects.push({ kind: 'scorch', x: u.x, y: u.y, r: u.def.size * 1.8, t: 0, life: 14 });
    this.shake = Math.max(this.shake, 3);
    this.emit('sfx', 'boom');
    this.emit('army');
  }

  damageStruct(s, dmg, src) {
    if (!s || s.dead || s.kind === 'mine') return;
    const amount = dmg * vsMult(src, s);
    const d = Math.min(s.hp, amount);
    s.hp -= amount;
    s.hitFlash = 1;
    s.lastHitBy = src ? src.cls : null;
    if (s.kind === 'core') { this.rec.coreDmg += d; this.stats.coreDmg += d; }
    if (s.hp <= 0) this.destroyStruct(s, s.lastHitBy);
  }

  destroyStruct(s, cls) {
    if (s.dead) return;
    this.rec.structLost.push({ kind: s.kind, type: s.type, x: s.x, y: s.y, by: cls, invested: s.invested, sector: this.ai.sectorOf(s.x, s.y), cx: s.cx, cy: s.cy });
    if (s.kind === 'core') {
      this.removeStruct(s);
      for (let i = 0; i < 10; i++) setTimeout(() => this.explode(s.x + U.rand(-50, 50), s.y + U.rand(-50, 50), 2.4, '#ff7b4a'), i * 160);
      this.shake = 18;
      this.emit('sfx', 'bigboom');
      return;
    }
    if (s.kind === 'tower') {
      const bounty = Math.round(s.invested * BOUNTY);
      this.credits += bounty;
      this.rec.bounty += bounty;
      this.stats.towersKilled++;
      this.floater(s.x, s.y - 20, '+' + bounty + 'cr', '#ffe066', 14);
      this.explode(s.x, s.y, 1.6, '#ff7b4a');
      this.effects.push({ kind: 'scorch', x: s.x, y: s.y, r: s.half * 1.4, t: 0, life: 40 });
      this.shake = Math.max(this.shake, 6);
      this.emit('sfx', 'bigboom');
      if (Math.random() < 0.12) {
        const k = U.pick(ABILITY_ORDER);
        this.charges[k]++;
        this.rec.drops.push(k);
        this.floater(s.x, s.y - 40, '+1 ' + ABILITIES[k].name, ABILITIES[k].color, 13);
        this.emit('charges');
      }
      this.emit('credits');
    } else {
      this.stats.wallsBroken++;
      for (let i = 0; i < 5; i++) this.particle(s.x, s.y, U.rand(-80, 80), U.rand(-80, 80), U.rand(0.3, 0.7), U.rand(1.5, 3), s.kind === 'barricade' ? '#8a8a80' : '#9a9088', 'spark');
      this.effect({ kind: 'flash', x: s.x, y: s.y, r: 10, life: 0.15, color: '#e0d0b0' });
      this.emit('sfx', 'boom');
    }
    this.removeStruct(s);
  }

  // ---------------------------------------------------------------------
  // Cosmetics
  // ---------------------------------------------------------------------
  effect(e) { e.t = 0; this.effects.push(e); }
  particle(x, y, vx, vy, life, size, color, kind) {
    if (this.particles.length > 1500) return;
    this.particles.push({ x, y, vx, vy, life, max: life, size, color, kind });
  }
  floater(x, y, text, color, size) { this.floaters.push({ x, y, text, color, size: size || 14, t: 0, life: 1.6 }); }
  explode(x, y, scale, color) {
    this.effect({ kind: 'ring', x, y, r0: 4, r1: 30 * scale, life: 0.35, color, w: 3 });
    this.effect({ kind: 'flash', x, y, r: 22 * scale, life: 0.18, color: '#fff2c0' });
    const n = Math.round(9 * scale);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = U.rand(40, 160) * scale;
      this.particle(x, y, Math.cos(a) * s, Math.sin(a) * s, U.rand(0.25, 0.55), U.rand(1.2, 2.5), U.pick(['#ffd27a', '#ff9a5a', '#fff2c0', color]), 'spark');
    }
    for (let i = 0; i < n * 0.6; i++) {
      this.particle(x + U.rand(-6, 6), y + U.rand(-6, 6), U.rand(-25, 25), U.rand(-25, 25), U.rand(0.8, 1.5), U.rand(5, 11) * scale, 'rgba(60,60,60,0.5)', 'smoke');
    }
  }

  updateCosmetic(dt) {
    this.shake = Math.max(0, this.shake - dt * 30);
    for (let i = this.effects.length - 1; i >= 0; i--) { const e = this.effects[i]; e.t += dt; if (e.t >= e.life) this.effects.splice(i, 1); }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const drag = p.kind === 'smoke' ? 1.5 : 3;
      p.vx *= Math.max(0, 1 - drag * dt); p.vy *= Math.max(0, 1 - drag * dt);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) { const f = this.floaters[i]; f.t += dt; if (f.t >= f.life) this.floaters.splice(i, 1); }
    for (const t of this.towers) { t.spawnAnim = Math.max(0, t.spawnAnim - dt * 2.5); if (this.phase !== 'assault') { t.idleT += dt; t.angle += Math.sin(t.idleT * 0.4 + t.seed) * dt * 0.25; if (t.type === 'pylon' || t.type === 'frost') t.angle += dt; } }
    for (const f of this.forts) f.spawnAnim = Math.max(0, f.spawnAnim - dt * 2.5);
  }
}

function jaggedPoints(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    for (let k = 1; k < 5; k++) {
      const t = k / 5;
      out.push([ax + (bx - ax) * t + U.rand(-7, 7), ay + (by - ay) * t + U.rand(-7, 7)]);
    }
    out.push([bx, by]);
  }
  return out;
}
