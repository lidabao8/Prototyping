'use strict';

// Coarse heat grid used by the AI to remember where the army goes
const HC = 40;
const HW = Math.ceil(WORLD_W / HC); // 40
const HH = Math.ceil(WORLD_H / HC); // 23
const SECTORS = 16;
const RINGS = [150, 290];
const MAX_TOWERS = 60;

const COUNTERS = {
  light:     { vulcan: 3, arc: 1.2, quake: 1 },
  heavy:     { hammer: 3, lance: 1.4, frost: 1 },
  antiarmor: { vulcan: 2.5, arc: 1.5, lance: 1 },
  artillery: { lance: 3, pylon: 1, vulcan: 0.8 },
  siege:     { hammer: 2.5, frost: 1.2, quake: 1 },
  shield:    { arc: 3, hammer: 0.8 },
  repair:    { lance: 2, quake: 1.5 },
  jammer:    { pylon: 2.5, arc: 1.5, quake: 1 },
};
const BASE_WEIGHT = { vulcan: 1, hammer: 1, quake: 0.6, arc: 0.6, lance: 0.5, frost: 0.5, pylon: 0.3 };
const CLS_LIST = ['light', 'heavy', 'antiarmor', 'artillery', 'siege', 'shield', 'repair', 'jammer'];
const CLS_LABEL = {
  light: 'Raiders', heavy: 'Bulwark tanks', antiarmor: 'Strikers', artillery: 'Artillery', siege: 'Sappers',
  shield: 'Shield generators', repair: 'Field repair', jammer: 'Ghost infiltrators',
};
const COUNTER_MSG = {
  light: 'Raider swarms are hunting our light turrets. Deploying Vulcan gatlings and Arc coils.',
  heavy: 'Bulwarks are soaking our fire. Hammer cannons to crack them, Lances to snipe past them.',
  antiarmor: 'Striker rockets are cracking our armored emplacements. Gatlings and coils will shred them.',
  artillery: 'Enemy artillery is outranging our turrets. Deploying Lance railguns to counter-snipe.',
  siege: 'Sappers are tearing down our walls. Hammer cannons will stop them at the ramparts.',
  shield: 'Shield generators detected. Arc coils deployed to overload shields.',
  repair: 'Field repair is sustaining the army. Railguns will snipe Menders first.',
  jammer: 'Cloaked infiltrators are jamming the grid. Building Pylon radar to expose them.',
};
const DIR_NAMES = ['eastern', 'south-eastern', 'southern', 'south-western', 'western', 'north-western', 'northern', 'north-eastern'];

class DefenseAI {
  constructor(game) {
    this.g = game;
    this.mult = game.diff.ai * (game.def.aiBonus || 1);
    this.budget = Math.round(4300 * this.mult);
    this.profile = {};
    for (const c of CLS_LIST) this.profile[c] = 1 / CLS_LIST.length;
    this.observed = new Float32Array(HW * HH);
    this.eff = {};
    for (const t of TOWER_ORDER) this.eff[t] = 1;
    this.lostTo = {};
    this.roundsSeen = 0;
    this.prio = { vulcan: 'first', hammer: 'strong', quake: 'first', arc: 'first', lance: 'strong', frost: 'first', pylon: 'first' };
    this.cx = game.core.x; this.cy = game.core.y;
    this.prior = this.computePrior();
    this.rings = RINGS.map(() => Array.from({ length: SECTORS }, () => ({ on: false, gate: false, thick: false })));
    this.reserved = this.computeReserved();
    this.spots = this.computeSpots();
    this.midT = 5; this.midBuilds = 0; this.trapDrops = 0; this.seenLost = 0;
    this.prediction = null;
  }

  // ---------------------------------------------------------------------
  // Geometry helpers
  // ---------------------------------------------------------------------
  sectorOf(x, y) {
    let a = Math.atan2(y - this.cy, x - this.cx);
    if (a < 0) a += Math.PI * 2;
    return Math.floor(a / (Math.PI * 2 / SECTORS)) % SECTORS;
  }
  dirName(sector) {
    const a = (sector + 0.5) * Math.PI * 2 / SECTORS;
    return DIR_NAMES[Math.round(a / (Math.PI / 4)) % 8];
  }
  heatIdx(x, y) { return U.clamp(Math.floor(y / HC), 0, HH - 1) * HW + U.clamp(Math.floor(x / HC), 0, HW - 1); }

  ringCells(ri, s, withGate, thick) {
    const g = this.g.grid, R = RINGS[ri];
    const step = Math.PI * 2 / SECTORS;
    const a0 = s * step, a1 = a0 + step, mid = a0 + step / 2;
    const gateHalf = 34 / R;
    const out = [];
    const seen = new Set();
    const add = (cx, cy, layer) => {
      if (!g.inb(cx, cy) || cx * CELL < this.g.def.zoneX - 20) return;
      const i = g.idx(cx, cy);
      if (seen.has(i) || !g.walkable(i)) return;
      seen.add(i);
      out.push({ cx, cy, i, layer });
    };
    // walls are two tiles thick; reinforced sectors get two more rows behind
    const layers = thick ? [0, 1, 2, 3] : [0, 1];
    for (const layer of layers) {
      const rr = R + layer * CELL;
      let prev = null;
      // start from the true sector edge so neighbouring sectors join up
      for (let a = a0 - 8 / rr; a < a1; a += 4 / rr) {
        if (withGate && Math.abs(a - mid) < gateHalf) { prev = null; continue; }
        const cx = g.cellX(this.cx + Math.cos(a) * rr), cy = g.cellY(this.cy + Math.sin(a) * rr);
        // keep the wall 4-connected so nothing slips through diagonal corners
        if (prev && prev[0] !== cx && prev[1] !== cy) add(cx, prev[1], layer);
        add(cx, cy, layer);
        prev = [cx, cy];
      }
    }
    return out;
  }

  computeReserved() {
    const set = new Set();
    for (let ri = 0; ri < RINGS.length; ri++) for (let s = 0; s < SECTORS; s++) for (const c of this.ringCells(ri, s, false, true)) set.add(c.i);
    return set;
  }

  computeSpots() {
    const g = this.g.grid, spots = [];
    const n = TOWER_SIZE;
    for (let cy = 1; cy < GH - n; cy += 4) for (let cx = Math.ceil(this.g.def.zoneX / CELL); cx < GW - n; cx += 4) {
      const x = (cx + n / 2) * CELL, y = (cy + n / 2) * CELL;
      if (U.dist(x, y, this.cx, this.cy) < 68) continue;
      let ok = true;
      for (let dy = 0; dy < n && ok; dy++) for (let dx = 0; dx < n; dx++) {
        const i = g.idx(cx + dx, cy + dy);
        if (!g.walkable(i) || this.reserved.has(i)) { ok = false; break; }
      }
      if (ok) spots.push({ cx, cy, x, y });
    }
    return spots;
  }

  spotFree(sp) {
    if (!this.g.grid.cellsFree(sp.cx, sp.cy, TOWER_SIZE, TOWER_SIZE)) return false;
    for (const t of this.g.towers) if (U.dist2(t.x, t.y, sp.x, sp.y) < 40 * 40) return false;
    return true;
  }

  // Where would an attacker plausibly walk? A* from the deployment zone.
  computePrior() {
    const g = this.g, heat = new Float32Array(HW * HH);
    for (const y of [140, 300, 450, 600, 760]) {
      const path = g.grid.findPath(g.def.deployX - 40, y, this.cx, this.cy, { ignoreStructs: true });
      let prev = { x: g.def.deployX - 40, y };
      for (const p of path) {
        const d = U.dist(prev.x, prev.y, p.x, p.y);
        for (let k = 0; k < d; k += 20) {
          const x = prev.x + (p.x - prev.x) * k / d, y2 = prev.y + (p.y - prev.y) * k / d;
          if (x < g.def.zoneX - 200) continue;
          heat[this.heatIdx(x, y2)] += 1;
        }
        prev = p;
      }
    }
    return normalizeArr(blur(heat));
  }

  heat() {
    const w = this.roundsSeen === 0 ? 1 : 0.3;
    const obs = normalizeArr(this.observed);
    const h = new Float32Array(HW * HH);
    for (let i = 0; i < h.length; i++) h[i] = this.prior[i] * w + obs[i] * (1 - w);
    return h;
  }

  sectorHeat(heat) {
    const out = new Array(SECTORS).fill(0);
    for (let hy = 0; hy < HH; hy++) for (let hx = 0; hx < HW; hx++) {
      const x = (hx + 0.5) * HC, y = (hy + 0.5) * HC;
      const d = U.dist(x, y, this.cx, this.cy);
      if (d < 100 || d > 480) continue;
      out[this.sectorOf(x, y)] += heat[hy * HW + hx];
    }
    return out;
  }

  // ---------------------------------------------------------------------
  // Tower selection & placement
  // ---------------------------------------------------------------------
  typeWeights() {
    const w = {};
    for (const t of TOWER_ORDER) w[t] = BASE_WEIGHT[t];
    for (const c of CLS_LIST) for (const t in COUNTERS[c]) w[t] += this.profile[c] * COUNTERS[c][t] * 2.5;
    for (const t of TOWER_ORDER) w[t] *= this.eff[t];
    if ((this.lostTo.artillery || 0) >= 1.5) { w.lance *= 1.4; w.pylon *= 1.6; }
    if ((this.lostTo.strike || 0) >= 1.5) w.pylon *= 1.3;
    if ((this.lostTo.antiarmor || 0) >= 1.5) { w.vulcan *= 1.3; w.arc *= 1.2; }
    const combat = this.g.towers.filter(t => t.type !== 'pylon').length;
    const pylons = this.g.towers.length - combat;
    if (combat < 5 || pylons >= combat / 5) w.pylon = 0;
    return w;
  }

  existingCoverage(exclude) {
    const ex = new Float32Array(HW * HH);
    for (const t of this.g.towers) {
      if (t === exclude || t.type === 'pylon') continue;
      const r = t.def.range, pw = (t.type === 'frost' ? 0.6 : 1) * (1 + 0.3 * (t.level - 1));
      this.forHeatInRange(t.x, t.y, r, (i) => { ex[i] += pw; });
    }
    return ex;
  }

  forHeatInRange(x, y, r, fn) {
    const x0 = Math.max(0, Math.floor((x - r) / HC)), x1 = Math.min(HW - 1, Math.floor((x + r) / HC));
    const y0 = Math.max(0, Math.floor((y - r) / HC)), y1 = Math.min(HH - 1, Math.floor((y + r) / HC));
    const r2 = r * r;
    for (let hy = y0; hy <= y1; hy++) for (let hx = x0; hx <= x1; hx++) {
      if (U.dist2(x, y, (hx + 0.5) * HC, (hy + 0.5) * HC) <= r2) fn(hy * HW + hx);
    }
  }

  spotScore(sp, type, heat, ex) {
    const def = TOWER_TYPES[type];
    if (type === 'pylon') {
      let s = 0;
      for (const o of this.g.towers) if (U.dist(o.x, o.y, sp.x, sp.y) < def.range) s += o.type === 'pylon' ? -3 : o.invested / 150;
      return s;
    }
    let s = 0;
    this.forHeatInRange(sp.x, sp.y, def.range, (i) => { s += heat[i] / (1 + 0.6 * ex[i]); });
    const d = U.dist(sp.x, sp.y, this.cx, this.cy);
    return s * (d < RINGS[1] - 20 ? 1.15 : 0.9);
  }

  bestSpot(type, heat, ex, filter) {
    let best = null, bs = 0;
    for (const sp of this.spots) {
      if (filter && !filter(sp)) continue;
      if (!this.spotFree(sp)) continue;
      const s = this.spotScore(sp, type, heat, ex);
      if (s > bs) { bs = s; best = sp; }
    }
    return { spot: best, score: bs };
  }

  // ---------------------------------------------------------------------
  // Construction
  // ---------------------------------------------------------------------
  initialBuild() {
    const heat = this.heat();
    const sh = this.sectorHeat(heat);
    const order = [...Array(SECTORS).keys()].sort((a, b) => sh[b] - sh[a]);
    // inner ring: complete, one gate toward the most likely approach
    for (let s = 0; s < SECTORS; s++) this.rings[0][s].on = true;
    this.rings[0][order[0]].gate = true;
    // outer ring: the west-facing half, with a killzone gate
    for (let s = 4; s <= 11; s++) this.rings[1][s].on = true;
    this.rings[1][order[0]].gate = true;
    if (this.g.diffKey === 'easy') this.rings[1][order[1]].gate = true;
    const walls = this.buildWalls();
    const built = this.spendTowers(false);
    const mines = this.layMines(Math.round(6 * this.mult), heat);
    this.g.addLog(`Fortress online: ${walls} wall sections, ${this.describeBuilt(built)}, ${mines} hidden mines. Killzone gate faces the ${this.dirName(order[0])} approach.`, 'build');
    this.updatePrediction();
  }

  buildWalls() {
    const g = this.g;
    let n = 0;
    for (let ri = 0; ri < RINGS.length; ri++) {
      for (let s = 0; s < SECTORS; s++) {
        const st = this.rings[ri][s];
        if (!st.on) continue;
        if (st.gate) {
          // clear any old wall standing in a newly opened gate
          const keep = new Set(this.ringCells(ri, s, true, true).map(c => c.i));
          for (const c of this.ringCells(ri, s, false, true)) {
            const cur = g.grid.struct[c.i];
            if (!keep.has(c.i) && cur && cur.kind === 'wall') g.removeStruct(cur);
          }
        }
        for (const c of this.ringCells(ri, s, st.gate, st.thick)) {
          const type = st.thick && c.layer < 2 ? 'rampart' : 'wall';
          const cur = g.grid.struct[c.i];
          if (cur) {
            if (cur.kind === 'wall' && cur.type === 'wall' && type === 'rampart' && this.budget >= 8) {
              g.removeStruct(cur);
              g.addFort('rampart', c.cx, c.cy);
              this.budget -= 8; n++;
            }
            continue;
          }
          const cost = FORT_TYPES[type].cost;
          if (this.budget < cost) return n;
          g.addFort(type, c.cx, c.cy);
          this.budget -= cost; n++;
        }
      }
    }
    return n;
  }

  repairAll() {
    const g = this.g;
    let spent = 0;
    const list = g.towers.concat(g.forts).filter(s => s.hp < s.maxHp).sort((a, b) => (a.kind === 'tower' ? 0 : 1) - (b.kind === 'tower' ? 0 : 1));
    for (const s of list) {
      const cost = Math.ceil((1 - s.hp / s.maxHp) * (s.invested || s.def.cost) * 0.5);
      if (cost > this.budget) continue;
      this.budget -= cost; spent += cost;
      s.hp = s.maxHp;
    }
    return spent;
  }

  layMines(n, heat) {
    const g = this.g;
    if (n <= 0) return 0;
    const cands = [];
    for (let hy = 0; hy < HH; hy++) for (let hx = 0; hx < HW; hx++) {
      const x = (hx + 0.5) * HC, y = (hy + 0.5) * HC;
      const d = U.dist(x, y, this.cx, this.cy);
      if (x < g.def.zoneX - 140 || d < RINGS[1] + 20 || d > 560) continue;
      cands.push({ x, y, h: heat[hy * HW + hx] });
    }
    cands.sort((a, b) => b.h - a.h);
    let placed = 0;
    for (const c of cands) {
      if (placed >= n || this.budget < FORT_TYPES.mine.cost || g.mines.length >= 44) break;
      if (c.h <= 0.05) break;
      const x = c.x + U.rand(-16, 16), y = c.y + U.rand(-16, 16);
      if (g.grid.terrainBlocked(x, y) || g.grid.structAt(x, y)) continue;
      if (g.mines.some(m => U.dist2(m.x, m.y, x, y) < 40 * 40)) continue;
      g.addMine(x, y);
      this.budget -= FORT_TYPES.mine.cost;
      placed++;
    }
    return placed;
  }

  // dotted tank-trap line across a sector, outside the outer wall
  layTraps(sector) {
    const g = this.g;
    const R = RINGS[1] + 80;
    const step = Math.PI * 2 / SECTORS;
    let n = 0, k = 0;
    // short two-tile blocks with gaps: funnels units rather than sealing them in
    for (let a = sector * step - step * 0.3; a < (sector + 1.3) * step; a += 9 / R) {
      if (k++ % 3 === 2) continue;
      const x = this.cx + Math.cos(a) * R, y = this.cy + Math.sin(a) * R;
      const cx = g.grid.cellX(x), cy = g.grid.cellY(y);
      if (!g.grid.inb(cx, cy) || x < g.def.zoneX - 60 || !g.grid.cellsFree(cx, cy, 1, 1) || this.budget < FORT_TYPES.barricade.cost) continue;
      g.addFort('barricade', cx, cy);
      this.budget -= FORT_TYPES.barricade.cost; n++;
    }
    return n;
  }

  spendTowers(allowUpgrades) {
    const g = this.g;
    const built = { count: 0, types: {}, upgrades: [] };
    const reserve = Math.min(400, this.budget * g.diff.reserve);
    const minCost = Math.min(...TOWER_ORDER.map(t => TOWER_TYPES[t].cost));
    const heat = this.heat();
    let guard = 60;
    while (guard-- > 0 && this.budget - reserve >= minCost) {
      const avail = this.budget - reserve;
      const w = this.typeWeights();
      const ex = this.existingCoverage(null);
      const maxW = Math.max(...TOWER_ORDER.map(t => w[t]));
      const upCands = allowUpgrades ? g.towers.filter(t => t.level < 3 && w[t.type] >= maxW * 0.45 && Math.round(t.def.cost * 0.75 * t.level) <= avail) : [];
      if (upCands.length && Math.random() < Math.min(0.45, 0.15 + 0.05 * g.round)) {
        upCands.sort((a, b) => b.roundDmg - a.roundDmg);
        const t = upCands[0];
        const cost = Math.round(t.def.cost * 0.75 * t.level);
        this.budget -= cost;
        g.upgradeTower(t, cost);
        built.upgrades.push(`${t.def.name} to Mk ${['I', 'II', 'III'][t.level - 1]}`);
        continue;
      }
      // turret cap: past it, money goes into upgrades
      if (g.towers.length >= MAX_TOWERS) {
        if (!upCands.length) break;
        const t = upCands.sort((a, b) => b.roundDmg - a.roundDmg)[0];
        const cost = Math.round(t.def.cost * 0.75 * t.level);
        this.budget -= cost;
        g.upgradeTower(t, cost);
        built.upgrades.push(`${t.def.name} to Mk ${['I', 'II', 'III'][t.level - 1]}`);
        continue;
      }
      const types = TOWER_ORDER.filter(t => TOWER_TYPES[t].cost <= avail && w[t] > 0);
      if (!types.length) break;
      const type = U.weighted(types.map(t => [t, w[t] * w[t]]));
      const { spot, score } = this.bestSpot(type, heat, ex);
      if (!spot || score <= 0.01) { if (upCands.length) continue; break; }
      this.budget -= TOWER_TYPES[type].cost;
      g.addTower(type, spot.cx, spot.cy, false);
      built.count++;
      built.types[type] = (built.types[type] || 0) + 1;
    }
    return built;
  }

  describeBuilt(built) {
    const parts = Object.entries(built.types).map(([t, n]) => `${n} ${TOWER_TYPES[t].name}`);
    return parts.length ? parts.join(', ') : 'no new turrets';
  }

  // ---------------------------------------------------------------------
  // Between rounds: learn, then rebuild
  // ---------------------------------------------------------------------
  adapt(rec) {
    const g = this.g;
    const first = this.roundsSeen === 0;

    // composition profile
    const total = Object.values(rec.clsValue).reduce((a, b) => a + b, 0) || 1;
    const share = {};
    for (const c of CLS_LIST) share[c] = (rec.clsValue[c] || 0) / total;
    for (const c of CLS_LIST) this.profile[c] = first ? share[c] * 0.8 + this.profile[c] * 0.2 : this.profile[c] * 0.4 + share[c] * 0.6;

    // movement heat
    const fresh = normalizeArr(blur(rec.heat));
    for (let i = 0; i < this.observed.length; i++) this.observed[i] = this.observed[i] * 0.5 + fresh[i];
    this.roundsSeen++;

    // turret effectiveness
    const effs = {};
    let sum = 0, n = 0;
    for (const t in rec.towerInvest) {
      if (t === 'pylon') continue;
      effs[t] = (rec.towerDmg[t] || 0) / rec.towerInvest[t];
      sum += effs[t]; n++;
    }
    const avg = n ? sum / n : 0;
    if (avg > 0) for (const t in effs) this.eff[t] = U.clamp(this.eff[t] * 0.6 + U.clamp(effs[t] / avg, 0.5, 1.6) * 0.4, 0.6, 1.5);

    // what destroyed our stuff
    for (const k in this.lostTo) this.lostTo[k] *= 0.5;
    const towerLostBy = {};
    for (const l of rec.structLost) if (l.kind === 'tower') { this.lostTo[l.by] = (this.lostTo[l.by] || 0) + 1; towerLostBy[l.by] = (towerLostBy[l.by] || 0) + 1; }

    // ---- intel ----
    const dom = CLS_LIST.reduce((a, b) => share[a] >= share[b] ? a : b);
    if (share[dom] >= 0.3) g.addLog(`${COUNTER_MSG[dom]} (${Math.round(share[dom] * 100)}% of army value)`, 'intel');
    if ((towerLostBy.artillery || 0) >= 2) g.addLog(`Lost ${towerLostBy.artillery} turrets to artillery. Adding repair Pylons and counter-battery Lances.`, 'intel');
    if ((towerLostBy.antiarmor || 0) >= 2) g.addLog(`Striker rockets destroyed ${towerLostBy.antiarmor} emplacements. Fielding light turrets that shred them.`, 'intel');
    if (rec.minesDefused >= 2) g.addLog(`Sappers defused ${rec.minesDefused} mines. Shifting the minefield.`, 'intel');
    if ((towerLostBy.strike || 0) >= 2) g.addLog(`Airstrikes destroyed ${towerLostBy.strike} turrets. Dispersing the grid.`, 'intel');
    if (rec.minesHit) g.addLog(`Minefield claimed ${rec.minesHit} detonation${rec.minesHit > 1 ? 's' : ''}. Seeding more along the approach.`, 'intel');

    // ---- walls: breaches, flanks, gates ----
    const sh = this.sectorHeat(fresh);
    const shTotal = sh.reduce((a, b) => a + b, 0) || 1;
    const breached = {};
    for (const l of rec.structLost) {
      if (l.kind !== 'wall') continue;
      const ri = U.dist(l.x, l.y, this.cx, this.cy) < (RINGS[0] + RINGS[1]) / 2 ? 0 : 1;
      breached[ri + ':' + l.sector] = (breached[ri + ':' + l.sector] || 0) + 1;
    }
    const thickened = [];
    for (const key in breached) {
      if (breached[key] < 4) continue;
      const [ri, s] = key.split(':').map(Number);
      const st = this.rings[ri][s];
      if (!st.thick) { st.thick = true; thickened.push(`${this.dirName(s)} ${ri ? 'outer' : 'inner'} wall`); }
    }
    if (thickened.length) g.addLog(`Walls breached: ${thickened.join(', ')}. Rebuilding as double-thick ramparts.`, 'build');
    const flanks = [];
    for (let s = 0; s < SECTORS; s++) {
      if (!this.rings[1][s].on && sh[s] / shTotal > 0.12) { this.rings[1][s].on = true; flanks.push(this.dirName(s)); }
    }
    if (flanks.length) g.addLog(`Army flanked through the ${[...new Set(flanks)].join(' & ')} approach. Extending the outer wall.`, 'build');
    // gate that saw heavy traffic gets sealed and moved
    for (let s = 0; s < SECTORS; s++) {
      const st = this.rings[1][s];
      if (!st.gate || sh[s] / shTotal < 0.25 || rec.coreDmg < 150) continue;
      st.gate = false;
      let best = -1, bs = Infinity;
      for (let k = 0; k < SECTORS; k++) {
        if (k === s || !this.rings[1][k].on || this.rings[1][k].gate) continue;
        if (Math.abs(k - s) > 3 && Math.abs(k - s) < SECTORS - 3) continue;
        if (sh[k] < bs) { bs = sh[k]; best = k; }
      }
      if (best >= 0) this.rings[1][best].gate = true;
      g.addLog(`The ${this.dirName(s)} gate was overrun. Sealed it${best >= 0 ? ` and opened a new killzone to the ${this.dirName(best)}` : ''}.`, 'build');
      break;
    }
    const hot = [...Array(SECTORS).keys()].sort((a, b) => sh[b] - sh[a]);
    const second = hot.find(s => this.dirName(s) !== this.dirName(hot[0]) && sh[s] / shTotal > 0.2);
    g.addLog(`Main thrust came from the ${this.dirName(hot[0])}${second !== undefined ? ` with a second push from the ${this.dirName(second)}` : ''}. Shifting coverage.`, 'intel');

    // ---- economy ----
    let income = Math.round((1500 + 140 * g.round) * this.mult);
    if (rec.coreDmg > 600) { income = Math.round(income * 1.15); g.addLog(`Core took ${Math.round(rec.coreDmg)} damage. Emergency budget authorized.`, 'alert'); }
    // war-chest top-up for lost turrets keeps the defense from collapsing outright
    const lostValue = rec.structLost.filter(l => l.kind === 'tower').reduce((a, l) => a + l.invested, 0);
    income += Math.round(lostValue * 0.4 * this.mult);
    this.budget += income;

    const repaired = this.repairAll();
    this.sellIdle();
    const walls = this.buildWalls();
    if (repaired > 0 || walls > 0) g.addLog(`Repairs: ${repaired} credits on damaged structures, ${walls} wall sections rebuilt.`, 'build');
    const heat = this.heat();
    const traps = this.layTraps(hot[0]);
    const mines = this.layMines(Math.round((4 + rec.minesHit + g.round) * this.mult), heat);
    if (traps || mines) g.addLog(`Laid ${traps} tank traps across the ${this.dirName(hot[0])} approach${mines ? ` and ${mines} new mines` : ''}.`, 'build');
    this.updatePriorities(share);
    const built = this.spendTowers(true);
    if (built.count) g.addLog(`Constructed ${this.describeBuilt(built)}.`, 'build');
    if (built.upgrades.length) g.addLog(`Upgraded ${built.upgrades.join(', ')}.`, 'build');
    for (const t of g.towers) t.roundDmg = 0;
    this.updatePrediction();
  }

  sellIdle() {
    const g = this.g;
    const heat = this.heat();
    const w = this.typeWeights();
    const maxW = Math.max(...TOWER_ORDER.map(t => w[t]));
    const cands = [];
    for (const t of g.towers) {
      if (t.type === 'pylon') continue;
      const ex = this.existingCoverage(t);
      const s = this.spotScore(t, t.type, heat, ex);
      const best = this.bestSpot(t.type, heat, ex).score || 1;
      const obsolete = w[t.type] / maxW < 0.3 && t.roundDmg < 40;
      if (s / best < 0.15 || obsolete) cands.push({ t, rel: s / best });
    }
    cands.sort((a, b) => a.rel - b.rel);
    const sold = cands.slice(0, 4 + Math.floor(g.round / 2));
    if (!sold.length) return;
    let refund = 0;
    for (const { t } of sold) { refund += Math.round(t.invested * 0.6); g.removeStruct(t); }
    this.budget += refund;
    g.addLog(`Relocated ${sold.length} idle turret${sold.length > 1 ? 's' : ''} (+${refund} recovered).`, 'sell');
  }

  updatePriorities(share) {
    const g = this.g;
    const support = share.shield + share.repair + share.jammer;
    const next = Object.assign({}, this.prio);
    next.vulcan = support > 0.35 ? 'support' : 'first';
    next.hammer = share.siege > 0.25 ? 'siege' : 'strong';
    next.lance = share.artillery > 0.2 ? 'artillery' : support > 0.3 ? 'support' : 'strong';
    next.arc = share.shield > 0.2 ? 'support' : 'first';
    const label = { first: 'the nearest unit', strong: 'the toughest unit', weak: 'the weakest unit', support: 'support units', artillery: 'artillery', siege: 'sappers' };
    const changes = [];
    for (const t of ['vulcan', 'hammer', 'lance', 'arc']) if (next[t] !== this.prio[t]) changes.push(`${TOWER_TYPES[t].name}s now target ${label[next[t]]}`);
    this.prio = next;
    for (const t of g.towers) t.prio = this.prio[t.type] || 'first';
    if (changes.length) g.addLog(`Targeting doctrine updated: ${changes.join('; ')}.`, 'prio');
  }

  updatePrediction() {
    if (!this.roundsSeen) { this.prediction = null; return; }
    const sh = this.sectorHeat(normalizeArr(this.observed));
    const best = sh.indexOf(Math.max(...sh));
    let dom = null, bv = 0;
    for (const c of CLS_LIST) if (this.profile[c] > bv) { bv = this.profile[c]; dom = c; }
    this.prediction = { dir: this.dirName(best), cls: dom };
  }

  // ---------------------------------------------------------------------
  // During a round
  // ---------------------------------------------------------------------
  prepareRound() {
    this.midT = 5; this.midBuilds = 0; this.trapDrops = 0; this.seenLost = 0; this.lastDrop = -99;
  }

  midRound(dt) {
    const g = this.g;
    // breach response: drop tank traps just inside a fresh hole
    const lost = g.rec.structLost;
    while (this.seenLost < lost.length) {
      const l = lost[this.seenLost++];
      if (l.kind !== 'wall' || this.trapDrops >= g.diff.midBuilds || this.budget < 20 || g.time - (this.lastDrop || -99) < 6) continue;
      const dx = this.cx - l.x, dy = this.cy - l.y, d = Math.hypot(dx, dy) || 1;
      const bx = l.x + dx / d * 40, by = l.y + dy / d * 40;
      let n = 0;
      const offs = [-25, -15, -5, 5, 15, 25].map(o => [-dy / d * o, dx / d * o]);
      for (const [ox, oy] of offs) {
        const cx = g.grid.cellX(bx + ox), cy = g.grid.cellY(by + oy);
        if (!g.grid.cellsFree(cx, cy, 1, 1)) continue;
        if (g.units.some(u => !u.dead && U.dist(u.x, u.y, (cx + 0.5) * CELL, (cy + 0.5) * CELL) < 24)) continue;
        g.addFort('barricade', cx, cy).spawnAnim = 1;
        this.budget -= FORT_TYPES.barricade.cost; n++;
      }
      if (n) {
        this.trapDrops++;
        this.lastDrop = g.time;
        g.addLog(`Wall breached in the ${this.dirName(l.sector)} sector — dropping tank traps behind it.`, 'alert');
      }
    }

    if (this.midBuilds >= g.diff.midBuilds || g.towers.length >= MAX_TOWERS + 6) return;
    this.midT -= dt;
    if (this.midT > 0) return;
    this.midT = 4;
    const near = g.alive().filter(u => U.dist(u.x, u.y, this.cx, this.cy) < 560 && !u.retreat);
    if (near.length < 2) return;
    const c = g.centroidOf(near);
    const w = this.typeWeights();
    const types = TOWER_ORDER.filter(t => t !== 'pylon' && TOWER_TYPES[t].cost <= this.budget);
    if (!types.length) return;
    const type = U.weighted(types.map(t => [t, w[t] * w[t]]));
    const def = TOWER_TYPES[type];
    const dc = U.dist(c.x, c.y, this.cx, this.cy);
    let best = null, bs = 0;
    for (const sp of this.spots) {
      const d = U.dist(sp.x, sp.y, c.x, c.y);
      if (d < 110 || d > def.range + 40 || U.dist(sp.x, sp.y, this.cx, this.cy) > dc) continue;
      if (!this.spotFree(sp)) continue;
      let s = 0;
      for (const u of near) if (U.dist(u.x, u.y, sp.x, sp.y) <= def.range) s++;
      if (s > bs) { bs = s; best = sp; }
    }
    if (!best || bs < 2) return;
    g.addTower(type, best.cx, best.cy, true);
    this.budget -= def.cost;
    this.midBuilds++;
    g.addLog(`Rapid-deploying a ${def.name} against the ${this.dirName(this.sectorOf(c.x, c.y))} push.`, 'alert');
    g.floater(best.x, best.y - 30, 'RAPID DEPLOY', '#ff5d5d', 13);
  }
}

function normalizeArr(a) {
  let mx = 0;
  for (let i = 0; i < a.length; i++) if (a[i] > mx) mx = a[i];
  const out = new Float32Array(a.length);
  if (mx > 0) for (let i = 0; i < a.length; i++) out[i] = a[i] / mx;
  return out;
}

function blur(a) {
  const out = new Float32Array(a.length);
  for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= HW || ny >= HH) continue;
      const w = dx || dy ? 0.5 : 1;
      s += a[ny * HW + nx] * w; n += w;
    }
    out[y * HW + x] = s / n;
  }
  return out;
}
