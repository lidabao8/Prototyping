'use strict';

// One buildable map: a world's surface, an orbit, or the space around the Sun.
// Terrain is regenerated from the seed, so saves only hold what the player built.

const T_OPEN = 0, T_ROUGH = 1, T_LIQUID = 2;

class GameMap {
  constructor(id, def, seed, richness, like) {
    this.id = id;
    this.def = def;
    this.w = this.h = def.size;
    this.seed = (seed ^ Math.imul(def.seed, 7919)) >>> 0;
    this.richness = richness || 1;
    const n = this.w * this.h;
    // a copy used for forecasts shares the ground of the original
    this.terrain = like ? like.terrain : new Uint8Array(n);
    this.dep = like ? like.dep : new Uint8Array(n);     // item index + 1
    this.rich = like ? like.rich : new Uint8Array(n);   // tenths
    this.occ = new Int32Array(n);     // building id
    this.lines = new Uint8Array(n);   // belts and pipes crossing the tile
    this.craters = [];
    this.ents = new Map();
    this.segs = new Map();
    this.juncs = new Map();
    this.queue = [];                  // ids waiting to be built, in order
    this.stock = {};
    for (const k of ITEM_KEYS) this.stock[k] = 0;
    this.hub = null;
    this.keep = {};                   // goods the hub asks other sites for
    this.missing = {};
    this.fields = [];                 // blocks copied by replicators, see fields.js
    this.landing = { x: def.start ? def.start[0] : def.size / 2, y: def.start ? def.start[1] : def.size / 2 };
    this.dirtyBelts = true; this.dirtyNets = true;
    this.nets = [];
    this.order = [];
    this.buildBank = 0;
    this.version = 0;                 // bumped on every visible change
    if (!like) this.generate();
  }

  inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  ix(x, y) { return y * this.w + x; }

  // ---------------- generation ----------------
  generate() {
    const d = this.def, w = this.w, h = this.h, s = this.seed;
    if (d.space) return;
    const rnd = U.rng(s + 5);
    const water = d.water ? U.noiseField(w, h, 60, s + 3, 3) : null, rough = d.rough ? U.noiseField(w, h, 26, s, 3) : null;
    for (let i = 0; i < w * h; i++) {
      if (water && water[i] < d.water) this.terrain[i] = T_LIQUID;
      else if (rough && rough[i] > d.rough) this.terrain[i] = T_ROUGH;
    }
    for (let k = 0; k < (d.crater || 0); k++) {
      const r = 5 + Math.pow(rnd(), 3) * 26;
      this.craters.push({ x: rnd() * w, y: rnd() * h, r, a: rnd() });
    }
    const dep = d.deposits || {};
    for (const k of Object.keys(dep)) {
      for (let n = 0; n < dep[k]; n++) this.blob(k, rnd() * w, rnd() * h, 3.5 + rnd() * 4.5, 0.8 + rnd() * 0.9, rnd);
    }
    if (d.polar) for (const k of Object.keys(d.polar)) {
      if (k === 'band') continue;
      for (let n = 0; n < d.polar[k]; n++) {
        const y = Math.pow(rnd(), 1.4) * d.polar.band * h;
        this.blob(k, rnd() * w, rnd() < 0.5 ? y : h - y, 4 + rnd() * 4, 0.8 + rnd() * 0.8, rnd);
      }
    }
    // the starting area is always workable
    const L = this.landing, near = d.near || {};
    this.clear(L.x, L.y, 15);
    let a = rnd() * Math.PI * 2;
    for (const k of Object.keys(near)) for (let n = 0; n < near[k]; n++) {
      const dist = k === 'ore' ? 15 + n * 7 : 24 + rnd() * 8;
      a += 0.85 + rnd() * 0.3;
      const x = L.x + Math.cos(a) * dist, y = L.y + Math.sin(a) * dist;
      this.clear(x, y, 9);
      this.blob(k, x, y, 5 + rnd() * 1.5, 1.05, rnd);
    }
  }

  clear(cx, cy, r) {
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(this.h - 1, cy + r); y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.w - 1, cx + r); x++) {
        if (U.dist(x, y, cx, cy) <= r) this.terrain[this.ix(x, y)] = T_OPEN;
      }
    }
  }

  blob(item, cx, cy, r, rich, rnd) {
    const s = Math.floor(rnd() * 1e6), it = ITEM_IX[item] + 1;
    for (let y = Math.max(1, Math.floor(cy - r * 1.4)); y < Math.min(this.h - 1, cy + r * 1.4); y++) {
      for (let x = Math.max(1, Math.floor(cx - r * 1.4)); x < Math.min(this.w - 1, cx + r * 1.4); x++) {
        const d = U.dist(x + 0.5, y + 0.5, cx, cy) / (r * (0.7 + 0.6 * U.noise(x / 3, y / 3, s)));
        if (d >= 1) continue;
        const i = this.ix(x, y);
        if (this.terrain[i] === T_LIQUID) continue;
        this.dep[i] = it;
        this.rich[i] = Math.round(10 * U.clamp(rich * this.richness * (this.def.rich || this.def.poor || 1) * (1.35 - 0.7 * d), 0.3, 20));
      }
    }
  }

  // ---------------- placement ----------------
  size(type, rot) {
    const s = MACHINES[type].size;
    return rot & 1 ? [s[1], s[0]] : s;
  }

  // why a building cannot stand here, or null when it can
  blocked(type, x, y, rot, ignoreLines) {
    const [w, h] = this.size(type, rot), d = MACHINES[type];
    if (d.on && !d.on.includes(this.def.kind) && !d.on.includes(this.id)) return WORLDS[d.on[0]] && d.on[0] !== 'sun' ? `Only at ${WORLDS[d.on[0]].name}` : d.on[0] === 'surface' ? 'Only on the ground' : 'Only in space';
    if (d.airless && this.def.air) return 'Needs a world without air';
    if (type === 'elevator' && !this.def.cable) return 'No cable can stand on this world';
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if (!this.inb(i, j)) return 'Outside the map';
      const k = this.ix(i, j);
      if (this.terrain[k] === T_ROUGH) return 'Ground too rough';
      if (this.terrain[k] === T_LIQUID) return 'Water';
      if (this.occ[k]) return 'Something is already here';
      if (this.lines[k] && !ignoreLines) return 'A line is in the way';
      if (this.def.disc && U.dist(i + 0.5, j + 0.5, this.w / 2, this.h / 2) < this.def.disc + 2) return 'Too close to the Sun';
    }
    if (d.extract && !this.yieldAt(type, x, y, rot).item) return this.def.space ? 'Nothing to dig in space' : d.extract[0] === 'ice' ? 'Needs ice' : 'Needs a deposit';
    if (d.jet && Star.inPlane(this, x + w / 2, y + h / 2)) return 'This jet would hit the planets';
    if (d.unique && this.countOf(type) >= 1) return 'Only one per map';
    return null;
  }

  countOf(type) { let n = 0; for (const e of this.ents.values()) if (e.type === type) n++; return n; }

  // what an extractor would dig here, and how fast compared with its base rate
  yieldAt(type, x, y, rot) {
    const d = MACHINES[type], [w, h] = this.size(type, rot);
    if (d.anywhere) return { item: d.extract[0], factor: typeof d.anywhere === 'object' ? d.anywhere[this.id] || 1 : 1 };
    const sum = {};
    for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) {
      if (!this.inb(i, j)) continue;
      const k = this.ix(i, j);
      if (!this.dep[k]) continue;
      const it = ITEM_KEYS[this.dep[k] - 1];
      if (d.extract.includes(it)) sum[it] = (sum[it] || 0) + this.rich[k] / 10;
    }
    let best = null;
    for (const k of Object.keys(sum)) if (!best || sum[k] > sum[best]) best = k;
    return { item: best, factor: best ? Math.min(4, sum[best] / 20) : 0 };
  }

  setOcc(e, id) {
    for (let j = e.y; j < e.y + e.h; j++) for (let i = e.x; i < e.x + e.w; i++) this.occ[this.ix(i, j)] = id;
  }

  entAt(tx, ty) {
    if (!this.inb(tx, ty)) return null;
    const id = this.occ[this.ix(tx, ty)];
    return id ? this.ents.get(id) || null : null;
  }

  // Shortest tidy path for a line or track. Buildings and terrain block it,
  // other lines can be crossed, and running along on top of one is discouraged.
  //   from / to: arrays of [x, y] start and goal tiles
  route(from, to, opt) {
    opt = opt || {};
    const w = this.w, h = this.h, diag = !!opt.diag, extra = opt.blockRect;
    const disc = this.def.disc ? (this.def.disc + 1) * (this.def.disc + 1) : 0;
    const free = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      const i = y * w + x;
      if (this.terrain[i] || this.occ[i]) return false;
      if (disc && (x + 0.5 - w / 2) * (x + 0.5 - w / 2) + (y + 0.5 - h / 2) * (y + 0.5 - h / 2) < disc) return false;
      return !(extra && x >= extra.x && y >= extra.y && x < extra.x + extra.w && y < extra.y + extra.h);
    };
    const goals = new Set();
    let gx = 0, gy = 0;
    for (const [x, y] of to) if (free(x, y) || opt.openEnds) { goals.add(y * w + x); }
    if (!goals.size) return null;
    let gx0 = Infinity, gy0 = Infinity, gx1 = -Infinity, gy1 = -Infinity;
    for (const g of goals) { gx = g % w; gy = (g / w) | 0; gx0 = Math.min(gx0, gx); gx1 = Math.max(gx1, gx); gy0 = Math.min(gy0, gy); gy1 = Math.max(gy1, gy); }
    const heur = (x, y) => {
      const dx = x < gx0 ? gx0 - x : x > gx1 ? x - gx1 : 0, dy = y < gy0 ? gy0 - y : y > gy1 ? y - gy1 : 0;
      return diag ? Math.max(dx, dy) + 0.41 * Math.min(dx, dy) : dx + dy;
    };
    const DIRS = diag ? [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]] : [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const nd = DIRS.length;
    // state = tile * nd + incoming direction, so turns can be priced
    const best = new Map(), came = new Map();
    const heap = [], hf = [];
    const push = (s, f) => {
      heap.push(s); hf.push(f);
      let n = heap.length - 1;
      while (n > 0) { const p = (n - 1) >> 1; if (hf[p] <= hf[n]) break; [heap[p], heap[n]] = [heap[n], heap[p]]; [hf[p], hf[n]] = [hf[n], hf[p]]; n = p; }
    };
    const pop = () => {
      const top = heap[0], li = heap.pop(), lf = hf.pop();
      if (heap.length) {
        heap[0] = li; hf[0] = lf;
        for (let n = 0; ;) {
          const l = n * 2 + 1, r = l + 1; let m = n;
          if (l < heap.length && hf[l] < hf[m]) m = l;
          if (r < heap.length && hf[r] < hf[m]) m = r;
          if (m === n) break;
          [heap[m], heap[n]] = [heap[n], heap[m]]; [hf[m], hf[n]] = [hf[n], hf[m]]; n = m;
        }
      }
      return top;
    };
    for (const [x, y, dir] of from) {
      if (!free(x, y) && !opt.openEnds) continue;
      for (let k = 0; k < nd; k++) {
        if (dir !== undefined && dir !== k) continue;
        const s = (y * w + x) * nd + k;
        const c0 = this.lines[y * w + x] ? 3 : 0;
        best.set(s, c0); came.set(s, -1); push(s, c0 + heur(x, y));
      }
    }
    const TURN = opt.turn === undefined ? 0.6 : opt.turn, limit = opt.limit || 160000;
    let end = -1, iter = 0;
    const closed = new Set();
    while (heap.length && iter++ < limit) {
      const s = pop();
      if (closed.has(s)) continue;
      closed.add(s);
      const t = (s / nd) | 0, dir = s % nd;
      if (goals.has(t)) { end = s; break; }
      const x = t % w, y = (t / w) | 0, g = best.get(s);
      for (let k = 0; k < nd; k++) {
        const nx = x + DIRS[k][0], ny = y + DIRS[k][1];
        const nt = ny * w + nx;
        if (!free(nx, ny) && !(opt.openEnds && nx >= 0 && nx < w && goals.has(nt))) continue;
        if (k >= 4 && (!free(nx, y) || !free(x, ny))) continue;
        let c = k >= 4 ? 1.414 : 1;
        if (k !== dir) {
          let dd = Math.abs(DIRS[k][0] - DIRS[dir][0]) + Math.abs(DIRS[k][1] - DIRS[dir][1]);
          if (DIRS[k][0] === -DIRS[dir][0] && DIRS[k][1] === -DIRS[dir][1]) continue;
          c += diag ? TURN * dd * dd : TURN;
        }
        if (this.lines[nt]) {
          // crossing is nearly free; following an existing line is not
          const ax = nx + DIRS[k][0], ay = ny + DIRS[k][1];
          c += this.inb(ax, ay) && this.lines[ay * w + ax] ? 4 : 0.7;
          if (this.lines[t]) c += 4;
          if (goals.has(nt)) c += 2;
        }
        if (this.dep[nt] && !diag) c += 0.15;
        const ns = nt * nd + k, ng = g + c;
        const old = best.get(ns);
        if (old === undefined || ng < old - 1e-9) { best.set(ns, ng); came.set(ns, s); push(ns, ng + heur(nx, ny)); }
      }
    }
    if (end < 0) return null;
    const path = [];
    for (let s = end; s !== -1; s = came.get(s)) { const t = (s / nd) | 0; path.push([t % w, (t / w) | 0]); }
    return path.reverse();
  }
}

// tiles touching a building's sides (no corners)
function ringTiles(e) {
  const out = [];
  for (let i = 0; i < e.w; i++) { out.push([e.x + i, e.y - 1]); out.push([e.x + i, e.y + e.h]); }
  for (let j = 0; j < e.h; j++) { out.push([e.x - 1, e.y + j]); out.push([e.x + e.w, e.y + j]); }
  return out;
}
