'use strict';

// Terrain codes
const T_OPEN = 0, T_WATER = 1, T_ROCK = 2, T_FOREST = 3;

// ---------------------------------------------------------------------------
// Grid: terrain, structure occupancy and A* pathfinding.
// Structures are not hard obstacles for the pathfinder: they cost extra in
// proportion to their HP, so units will choose to breach a weak wall rather
// than take a long detour — and stop to blast it when they reach it.
// ---------------------------------------------------------------------------
class Grid {
  constructor(def) {
    this.def = def;
    this.terrain = new Uint8Array(GW * GH);
    this.struct = new Array(GW * GH).fill(null);
    this.version = 0;
    for (let cy = 0; cy < GH; cy++) {
      for (let cx = 0; cx < GW; cx++) {
        const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL;
        let t = T_OPEN;
        for (const [fx, fy, fr] of def.forests) if (U.dist(x, y, fx, fy) < fr) t = T_FOREST;
        if (def.river && U.polyDist(x, y, def.river.pts) < def.river.w / 2 &&
            !def.river.fords.some(([fx, fy, fr]) => U.dist(x, y, fx, fy) < fr)) t = T_WATER;
        for (const [lx, ly, lr] of def.lakes) if (U.dist(x, y, lx, ly) < lr) t = T_WATER;
        for (const [rx, ry, rr] of def.rocks) if (U.dist(x, y, rx, ry) < rr) t = T_ROCK;
        for (const c of def.cliffs) if (U.polyDist(x, y, c.pts) < c.w / 2) t = T_ROCK;
        this.terrain[cy * GW + cx] = t;
      }
    }
    // A* scratch buffers
    this.g = new Float32Array(GW * GH);
    this.came = new Int32Array(GW * GH);
    this.seen = new Int32Array(GW * GH);
    this.closed = new Int32Array(GW * GH);
    this.stamp = 0;
  }

  idx(cx, cy) { return cy * GW + cx; }
  inb(cx, cy) { return cx >= 0 && cy >= 0 && cx < GW && cy < GH; }
  cellX(x) { return Math.floor(x / CELL); }
  cellY(y) { return Math.floor(y / CELL); }
  walkable(i) { const t = this.terrain[i]; return t === T_OPEN || t === T_FOREST; }

  terrainAt(x, y) {
    const cx = this.cellX(x), cy = this.cellY(y);
    if (!this.inb(cx, cy)) return T_ROCK;
    return this.terrain[this.idx(cx, cy)];
  }
  terrainBlocked(x, y) { const t = this.terrainAt(x, y); return t === T_WATER || t === T_ROCK; }
  structAt(x, y) {
    const cx = this.cellX(x), cy = this.cellY(y);
    if (!this.inb(cx, cy)) return null;
    return this.struct[this.idx(cx, cy)];
  }

  cellsFree(cx, cy, w, h) {
    for (let y = cy; y < cy + h; y++) for (let x = cx; x < cx + w; x++) {
      if (!this.inb(x, y)) return false;
      const i = this.idx(x, y);
      if (!this.walkable(i) || this.struct[i]) return false;
    }
    return true;
  }

  place(s) {
    for (let y = s.cy; y < s.cy + s.h; y++) for (let x = s.cx; x < s.cx + s.w; x++) this.struct[this.idx(x, y)] = s;
    this.version++;
  }
  remove(s) {
    for (let y = s.cy; y < s.cy + s.h; y++) for (let x = s.cx; x < s.cx + s.w; x++) {
      const i = this.idx(x, y);
      if (this.struct[i] === s) this.struct[i] = null;
    }
    this.version++;
  }

  // structures whose footprint intersects a circle
  structsInRadius(x, y, r) {
    const out = new Set();
    const x0 = Math.max(0, this.cellX(x - r)), x1 = Math.min(GW - 1, this.cellX(x + r));
    const y0 = Math.max(0, this.cellY(y - r)), y1 = Math.min(GH - 1, this.cellY(y + r));
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const s = this.struct[this.idx(cx, cy)];
      if (!s || out.has(s)) continue;
      const nx = U.clamp(x, cx * CELL, cx * CELL + CELL), ny = U.clamp(y, cy * CELL, cy * CELL + CELL);
      if (U.dist2(x, y, nx, ny) <= r * r) out.add(s);
    }
    return [...out];
  }

  nearestWalkable(cx, cy) {
    if (this.inb(cx, cy) && this.walkable(this.idx(cx, cy))) return [cx, cy];
    for (let r = 1; r < 24; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = cx + dx, y = cy + dy;
        if (this.inb(x, y) && this.walkable(this.idx(x, y))) return [x, y];
      }
    }
    return [U.clamp(cx, 0, GW - 1), U.clamp(cy, 0, GH - 1)];
  }

  structCost(s) {
    if (s.kind === 'core') return 2;
    return 1 + s.hp / 15; // tiles are 10px, so each costs about the same detour as before
  }

  // A* from world point to world point. opts.ignoreStructs for "empty map" queries.
  findPath(sx, sy, tx, ty, opts) {
    const ignore = opts && opts.ignoreStructs;
    let [scx, scy] = this.nearestWalkable(this.cellX(sx), this.cellY(sy));
    let [tcx, tcy] = this.nearestWalkable(this.cellX(tx), this.cellY(ty));
    const start = this.idx(scx, scy), goal = this.idx(tcx, tcy);
    if (start === goal) return [{ x: tx, y: ty }];
    const stamp = ++this.stamp;
    const g = this.g, came = this.came, seen = this.seen, closed = this.closed;
    const heap = [], hf = [];
    const push = (i, f) => {
      heap.push(i); hf.push(f);
      let n = heap.length - 1;
      while (n > 0) {
        const p = (n - 1) >> 1;
        if (hf[p] <= hf[n]) break;
        [heap[p], heap[n]] = [heap[n], heap[p]]; [hf[p], hf[n]] = [hf[n], hf[p]];
        n = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const li = heap.pop(), lf = hf.pop();
      if (heap.length) {
        heap[0] = li; hf[0] = lf;
        let n = 0;
        for (;;) {
          const l = n * 2 + 1, r = l + 1;
          let m = n;
          if (l < heap.length && hf[l] < hf[m]) m = l;
          if (r < heap.length && hf[r] < hf[m]) m = r;
          if (m === n) break;
          [heap[m], heap[n]] = [heap[n], heap[m]]; [hf[m], hf[n]] = [hf[n], hf[m]];
          n = m;
        }
      }
      return top;
    };
    const h = (i) => {
      const dx = Math.abs(i % GW - tcx), dy = Math.abs(((i / GW) | 0) - tcy);
      return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy);
    };
    g[start] = 0; seen[start] = stamp; came[start] = -1;
    push(start, h(start));
    const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
    let found = false, iter = 0;
    while (heap.length && iter++ < 60000) {
      const cur = pop();
      if (closed[cur] === stamp) continue;
      closed[cur] = stamp;
      if (cur === goal) { found = true; break; }
      const cx = cur % GW, cy = (cur / GW) | 0;
      for (const [dx, dy, base] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (!this.inb(nx, ny)) continue;
        const ni = ny * GW + nx;
        if (!this.walkable(ni) || closed[ni] === stamp) continue;
        if (dx && dy) {
          // no corner cutting past terrain or structures
          const a = cy * GW + nx, b = ny * GW + cx;
          if (!this.walkable(a) || !this.walkable(b)) continue;
          if (!ignore && (this.struct[a] || this.struct[b]) && !this.struct[ni]) continue;
        }
        let c = base * (this.terrain[ni] === T_FOREST ? 1.4 : 1);
        const s = ignore ? null : this.struct[ni];
        if (s) c += this.structCost(s);
        const ng = g[cur] + c;
        if (seen[ni] !== stamp || ng < g[ni]) {
          seen[ni] = stamp; g[ni] = ng; came[ni] = cur;
          push(ni, ng + h(ni));
        }
      }
    }
    if (!found) return [{ x: tx, y: ty }];
    const cells = [];
    for (let i = goal; i !== -1; i = came[i]) cells.push(i);
    cells.reverse();
    const pts = cells.map(i => ({ x: (i % GW + 0.5) * CELL, y: (((i / GW) | 0) + 0.5) * CELL, s: !ignore && !!this.struct[i] }));
    // the final point is the requested target if it is reachable terrain
    if (!this.terrainBlocked(tx, ty) && !this.structAt(tx, ty)) pts[pts.length - 1] = { x: tx, y: ty };
    return this.smooth(pts, ignore);
  }

  // terrain-and-structure-clear straight line (with a little body width)
  lineClear(x0, y0, x1, y1, ignore) {
    const d = U.dist(x0, y0, x1, y1);
    const n = Math.ceil(d / 6);
    const nx = d ? -(y1 - y0) / d * 7 : 0, ny = d ? (x1 - x0) / d * 7 : 0;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      for (const o of [0, 1, -1]) {
        const px = x + nx * o, py = y + ny * o;
        if (this.terrainBlocked(px, py)) return false;
        if (!ignore && this.structAt(px, py)) return false;
      }
    }
    return true;
  }

  smooth(pts, ignore) {
    if (pts.length <= 2) return pts;
    const out = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && (pts[j].s || pts[i].s || !this.lineClear(pts[i].x, pts[i].y, pts[j].x, pts[j].y, ignore))) j--;
      out.push(pts[j]);
      i = j;
    }
    return out;
  }
}
