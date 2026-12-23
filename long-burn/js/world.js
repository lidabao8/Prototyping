'use strict';

// One buildable map: a world's surface, the space round a world, or the space
// round the Sun. All of them are round; grid.js explains the tiles. Terrain is
// regenerated from the seed, so saves only hold what the player built.

const T_OPEN = 0, T_ROUGH = 1, T_LIQUID = 2, T_POLE = 3;

// The lie of the land. Everything here is a smooth function of a point on the
// ground, so the tiles, the picture and the height of a building always agree.
class Land {
  constructor(def, seed, grid) {
    this.def = def; this.grid = grid; this.seed = seed; this.R = grid.R;
    this.flat = [];                   // [unit, radius]: kept clear for building
    this.craters = [];
    this.n1 = U.perlin(seed + 3); this.n2 = U.perlin(seed + 11); this.n3 = U.perlin(seed + 29); this.n4 = U.perlin(seed + 47);
    this.seaScale = def.seaScale || 60;
    // thresholds that give the wanted share of sea and rough ground
    const pick = (f, share) => {
      const v = [], N = 4000, G = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y); v.push(f([r * Math.sin(i * G), y, r * Math.cos(i * G)])); }
      return v.sort((a, b) => a - b)[Math.floor(share * (N - 1))];
    };
    this.seaAt = def.sea ? pick((u) => this.wet(u), def.sea) : -9;
    this.roughAt = def.rough ? pick((u) => this.crag(u), 1 - def.rough) : 9;
  }

  wet(u) { const k = this.R / this.seaScale; return this.n1.fbm(u[0] * k, u[1] * k, u[2] * k, 4); }
  crag(u) { const k = this.R / 26; return this.n2.fbm(u[0] * k, u[1] * k, u[2] * k, 3); }

  // 1 inside the cleared ground, falling to 0 a little outside
  eased(u) {
    let f = 0;
    for (const [c, r] of this.flat) {
      const d = u[0] * c[0] + u[1] * c[1] + u[2] * c[2];
      if (d < 0.8) continue;
      const q = this.grid.dist(u, c) / r;
      if (q < 1.6) f = Math.max(f, q <= 1 ? 1 : U.smooth((1.6 - q) / 0.6));
    }
    return f;
  }

  // how far above the sea and into the mountains a point is; negative is outside
  parts(u) {
    const d = this.def, e = this.flat.length ? this.eased(u) : 0;
    return [d.sea ? this.wet(u) - this.seaAt + e * 0.7 : 1, d.rough ? this.crag(u) - this.roughAt - e * 0.9 : -1];
  }
  kind(u) { const p = this.parts(u); return p[0] < 0 ? T_LIQUID : p[1] > 0 ? T_ROUGH : T_OPEN; }

  // height of the ground in tiles; the sea is at 0
  height(u) {
    const d = this.def, R = this.R;
    if (d.space || d.gas) return 0;
    const [w, c] = this.parts(u), x = u[0] * R, y = u[1] * R, z = u[2] * R;
    this.w = w; this.c = c;            // left for whoever wants to know more than the height
    let h = 0.35 + (0.5 + this.n3.fbm(x / 62, y / 62, z / 62, 3)) * (d.roll || 1) * 1.6;
    if (w < 0) return -0.12 - Math.min(4, -w * 26);
    if (c > 0) {
      // ridges grow out of the plain, steepest a little way in
      const t = Math.min(1, c * 4.2), r = 1 - Math.abs(this.n4.fbm(x / 15, y / 15, z / 15, 4)) * 2.6;
      h += (d.relief || 6) * (U.smooth(Math.min(1, t * 1.6)) * 0.28 + t * (0.25 + 0.75 * Math.max(0, r)));
    }
    if (w < 0.09) h = 0.12 + (h - 0.12) * U.smooth(w / 0.09);
    for (const q of this.craters) {
      const dot = u[0] * q.u[0] + u[1] * q.u[1] + u[2] * q.u[2];
      if (dot < q.cos) continue;
      const s = this.grid.dist(u, q.u) / q.r, deep = Math.min(3.2, 0.5 + q.r * 0.13);
      // bowl with a flat floor, a raised rim, and a skirt of thrown rock
      if (s < 1) h -= deep * U.smooth((1 - s) / 0.42) * 0.9;
      h += deep * 0.42 * (s < 1 ? U.smooth((s - 0.62) / 0.38) : Math.exp(-(s - 1) * 5.5));
    }
    return h;
  }
}

class GameMap {
  constructor(id, def, seed, richness, like) {
    this.id = id;
    this.def = def;
    const g = this.grid = Grid.of(def.n);
    this.h = g.h; this.R = g.R;
    this.seed = (seed ^ Math.imul(def.seed, 7919)) >>> 0;
    this.richness = richness || 1;
    const n = g.tiles;
    // a copy used for forecasts shares the ground of the original
    this.terrain = like ? like.terrain : new Uint8Array(n);
    this.dep = like ? like.dep : new Uint8Array(n);     // item index + 1
    this.rich = like ? like.rich : new Uint8Array(n);   // tenths
    this.land = like ? like.land : new Land(def, this.seed, g);
    this.occ = new Int32Array(n);     // building id
    this.lines = new Uint8Array(n);   // belts and pipes crossing the tile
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
    const st = def.start || [0, 0], ly = (90 - st[0]) / 180 * g.h, lx = st[1] / 360 * g.cols[Math.floor(ly)];
    this.landing = { x: Math.round(lx), y: Math.round(ly) };
    this.dirtyBelts = true; this.dirtyNets = true;
    this.nets = [];
    this.order = [];
    this.buildBank = 0;
    this.version = 0;                 // bumped on every visible change
    if (!like) this.generate();
  }

  inb(x, y) { return y >= 0 && y < this.h; }
  ix(x, y) { return this.grid.ix(x, y); }

  // ---------------- places ----------------
  // middle of a footprint as a point on the unit sphere
  middle(e) { return this.grid.unitIn(e.x + e.w / 2, e.y + e.h / 2, e.y); }
  dist(a, b) { return this.grid.dist(a.u || this.middle(a), b.u || this.middle(b)); }
  // the tile dx east and dy south of a tile, following the meridian first
  shift(x, y, dx, dy) { const q = Math.max(0, Math.min(this.h - 1, y + dy)); return [this.grid.wrap(this.grid.across(x, y, q) + dx, q), q]; }
  // is a tile inside a footprint?
  inside(r, x, y) { return y >= r.y && y < r.y + r.h && this.grid.wrap(x - r.x, y) < r.w; }

  // ---------------- generation ----------------
  generate() {
    const d = this.def, g = this.grid, L = this.land;
    const pole = (y) => y < g.cap || y >= g.h - g.cap;
    if (d.space || d.gas) { for (let y = 0; y < g.h; y++) if (pole(y)) this.terrain.fill(T_POLE, g.start[y], g.start[y + 1]); return; }
    const rnd = U.rng(this.seed + 5), per = g.tiles / 262144;
    const any = () => { const y = 1 - 2 * rnd(), a = rnd() * TAU, r = Math.sqrt(1 - y * y); return [r * Math.sin(a), y, r * Math.cos(a)]; };
    const home = g.unit(this.landing.x, this.landing.y), near = d.near || {}, blobs = [];
    // the starting area is always workable
    L.flat.push([home, 17]);
    let a = rnd() * TAU;
    for (const k of Object.keys(near)) for (let n = 0; n < near[k]; n++) {
      const dist = k === 'ore' ? 15 + n * 7 : 24 + rnd() * 8;
      a += 0.85 + rnd() * 0.3;
      const u = g.offset(home, Math.cos(a) * dist, Math.sin(a) * dist);
      L.flat.push([u, 9]);
      blobs.push([k, u, 5 + rnd() * 1.5, 1.05]);
    }
    for (let k = 0; k < (d.crater || 0) * per; k++) {
      const r = 5 + Math.pow(rnd(), 3) * 26, u = any();
      if (g.dist(u, home) < r + 30) continue;
      L.craters.push({ u, r, cos: Math.cos(Math.min(3, r * 1.7 / g.R)) });
    }
    for (let y = 0; y < g.h; y++) for (let x = 0, i = g.start[y]; x < g.cols[y]; x++, i++) this.terrain[i] = pole(y) ? T_POLE : L.kind(g.unitIn(x + 0.5, y + 0.5, y));
    const dep = d.deposits || {};
    for (const k of Object.keys(dep)) for (let n = 0; n < dep[k] * per; n++) this.blob(k, any(), 3.5 + rnd() * 4.5, 0.8 + rnd() * 0.9, rnd);
    if (d.polar) for (const k of Object.keys(d.polar)) {
      if (k === 'band') continue;
      for (let n = 0; n < d.polar[k] * per; n++) {
        const y = Math.sqrt(rnd()) * d.polar.band * g.h, q = rnd() < 0.5 ? y : g.h - y, t = rnd() * TAU, s = Math.sin(q * Math.PI / g.h);
        this.blob(k, [s * Math.sin(t), Math.cos(q * Math.PI / g.h), s * Math.cos(t)], 4 + rnd() * 4, 0.8 + rnd() * 0.8, rnd);
      }
    }
    for (const b of blobs) this.blob(b[0], b[1], b[2], b[3], rnd);
  }

  // every tile whose middle is within r of a point
  each(u, r, fn) {
    const g = this.grid, [cx, cy] = g.locate(u), row = Math.floor(cy), l = cx / g.cols[row];
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(g.h - 1, cy + r); y++) {
      const n = g.cols[y], w = Math.min(Math.ceil(r / g.width(y)) + 1, Math.floor(n / 2)), m = Math.floor(l * n);
      for (let x = m - w; x <= m + w; x++) { const p = g.unitIn(x + 0.5, y + 0.5, y), d = g.dist(u, p); if (d <= r) fn(g.wrap(x, y), y, d, p); }
    }
  }

  blob(item, u, r, rich, rnd) {
    const N = U.perlin(Math.floor(rnd() * 1e6)), it = ITEM_IX[item] + 1, R = this.R / 3.4, much = rich * this.richness * (this.def.rich || this.def.poor || 1);
    this.each(u, r * 1.4, (x, y, dist, p) => {
      const d = dist / (r * (1 + 0.62 * N.at(p[0] * R, p[1] * R, p[2] * R)));
      if (d >= 1) return;
      const i = this.ix(x, y);
      if (this.terrain[i] >= T_LIQUID) return;
      this.dep[i] = it;
      this.rich[i] = Math.round(10 * U.clamp(much * (1.35 - 0.7 * d), 0.3, 20));
    });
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
    if (y < 0 || y + h > this.h) return 'Too close to the pole';
    if (!this.grid.whole(y, h)) return 'The grid shifts here. Move it off the line';
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const k = this.ix(i, j), t = this.terrain[k];
      if (t) return t === T_ROUGH ? 'Ground too rough' : t === T_LIQUID ? 'Water' : 'Too close to the pole';
      if (this.occ[k]) return 'Something is already here';
      if (this.lines[k] && !ignoreLines) return 'A line is in the way';
    }
    if (d.extract && !this.yieldAt(type, x, y, rot).item) return this.def.space ? 'Nothing to dig in space' : d.extract[0] === 'ice' ? 'Needs ice' : 'Needs a deposit';
    if (d.jet && Star.inPlane(this, { x, y, w, h })) return 'This jet would hit the planets';
    if (d.unique && this.countOf(type) >= 1) return 'Only one per map';
    return null;
  }

  countOf(type) { let n = 0; for (const e of this.ents.values()) if (e.type === type) n++; return n; }

  // what an extractor would dig here, and how fast compared with its base rate
  yieldAt(type, x, y, rot) {
    const d = MACHINES[type], [w, h] = this.size(type, rot), g = this.grid;
    if (d.anywhere) return { item: d.extract[0], factor: typeof d.anywhere === 'object' ? d.anywhere[this.id] || 1 : 1 };
    const sum = {}, base = Math.max(0, Math.min(g.h - 1, y));
    for (let j = Math.max(0, y - 1); j <= Math.min(g.h - 1, y + h); j++) for (let i = x - 1; i <= x + w; i++) {
      const k = g.ix(g.across(i, base, j), j);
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

  // tiles touching a building's sides (no corners)
  ring(e) {
    const out = [], g = this.grid, seen = new Set();
    const add = (x, y) => { const i = g.ix(x, y); if (!seen.has(i)) { seen.add(i); out.push([g.wrap(x, y), y]); } };
    for (let i = e.x; i < e.x + e.w; i++) { for (const q of g.next(i, e.y, -1)) add(q, e.y - 1); for (const q of g.next(i, e.y + e.h - 1, 1)) add(q, e.y + e.h); }
    for (let j = e.y; j < e.y + e.h; j++) { add(e.x - 1, j); add(e.x + e.w, j); }
    return out;
  }

  // Shortest tidy path for a line or track. Buildings and terrain block it,
  // other lines can be crossed, and running along on top of one is discouraged.
  //   from / to: arrays of [x, y] start and goal tiles
  route(from, to, opt) {
    opt = opt || {};
    const g = this.grid, h = this.h, diag = !!opt.diag, extra = opt.blockRect;
    const free = (x, y) => {
      if (y < 0 || y >= h) return false;
      const i = g.ix(x, y);
      if (this.terrain[i] || this.occ[i]) return false;
      return !(extra && this.inside(extra, x, y));
    };
    const goals = new Set(), G = [];
    for (const [x, y] of to) if (y >= 0 && y < h && (free(x, y) || opt.openEnds)) { goals.add(g.ix(x, y)); G.push([(x + 0.5) * TAU / g.cols[y], y]); }
    if (!goals.size) return null;
    // the goals as a patch: a middle longitude, a half width, and rows
    const l0 = G[0][0], turn = (l) => { l = ((l % TAU) + TAU) % TAU; return l > Math.PI ? l - TAU : l; };
    let a0 = 0, a1 = 0, gy0 = Infinity, gy1 = -Infinity;
    for (const [l, y] of G) { const d = turn(l - l0); a0 = Math.min(a0, d); a1 = Math.max(a1, d); gy0 = Math.min(gy0, y); gy1 = Math.max(gy1, y); }
    const lc = l0 + (a0 + a1) / 2, half = (a1 - a0) / 2 + 1e-9, few = Math.min(g.cols[gy0], g.cols[gy1]);
    const heur = (x, y) => {
      const n = g.cols[y], dl = Math.abs(turn((x + 0.5) * TAU / n - lc)) - half;
      const dx = dl > 0 ? Math.floor(dl * Math.min(n, few) / TAU + 0.5) : 0, dy = y < gy0 ? gy0 - y : y > gy1 ? y - gy1 : 0;
      return diag ? Math.max(dx, dy) + 0.41 * Math.min(dx, dy) : dx + dy;
    };
    const DIRS = diag ? [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]] : [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const nd = DIRS.length;
    // state = tile * nd + incoming direction, so turns can be priced
    const best = new Map(), came = new Map(), at = new Map();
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
    for (const [x0, y] of from) {
      if (!free(x0, y) && !(opt.openEnds && y >= 0 && y < h)) continue;
      const x = g.wrap(x0, y), t = g.ix(x, y);
      at.set(t, [x, y]);
      for (let k = 0; k < nd; k++) {
        const s = t * nd + k, c0 = this.lines[t] ? 3 : 0;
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
      const [x, y] = at.get(t), cost = best.get(s);
      for (let k = 0; k < nd; k++) {
        const dx = DIRS[k][0], dy = DIRS[k][1], ny = y + dy;
        if (ny < 0 || ny >= h || (DIRS[dir][0] === -dx && DIRS[dir][1] === -dy)) continue;
        // slanting steps stay inside a band
        if (k >= 4 && (g.cols[y] !== g.cols[ny] || !free(x + dx, y) || !free(x, ny))) continue;
        for (const q of dy && !dx ? g.next(x, y, dy) : [x + dx]) {
          const nx = g.wrap(q, ny), nt = g.start[ny] + nx;
          if (!free(nx, ny) && !(opt.openEnds && goals.has(nt))) continue;
          let c = k >= 4 ? 1.414 : 1;
          if (k !== dir) { const dd = Math.abs(dx - DIRS[dir][0]) + Math.abs(dy - DIRS[dir][1]); c += diag ? TURN * dd * dd : TURN; }
          if (this.lines[nt]) {
            // crossing is nearly free; following an existing line is not
            const ay = ny + dy, ax = dy && !dx ? (g.next(nx, ny, dy)[0]) : nx + dx;
            c += ay >= 0 && ay < h && ax !== undefined && this.lines[g.ix(ax, ay)] ? 4 : 0.7;
            if (this.lines[t]) c += 4;
            if (goals.has(nt)) c += 2;
          }
          if (this.dep[nt] && !diag) c += 0.15;
          const ns = nt * nd + k, ng = cost + c, old = best.get(ns);
          if (old === undefined || ng < old - 1e-9) { best.set(ns, ng); came.set(ns, s); if (!at.has(nt)) at.set(nt, [nx, ny]); push(ns, ng + heur(nx, ny)); }
        }
      }
    }
    if (end < 0) return null;
    const path = [];
    for (let s = end; s !== -1; s = came.get(s)) path.push(at.get((s / nd) | 0).slice());
    return path.reverse();
  }
}
