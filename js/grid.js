'use strict';

// The building grid of a round world. Rows run from the north pole to the south
// pole, one tile apart. A row is cut into whole columns, and because rows get
// shorter towards the poles, the number of columns steps down at a few latitudes
// (shift lines), so tiles stay close to square everywhere.
//
//   A tile is [x, y]: column (east) and row (south). Columns wrap round.
//   Rows with the same number of columns form a band. A building stands inside
//   one band. Lines cross shift lines, stepping sideways to the nearest column.
//
// Points on the ground are unit vectors: Y is north, longitude 0 faces +Z and
// east is +X. One tile is one unit of length, so the radius is columns / 2 pi.

const TAU = Math.PI * 2;

class Grid {
  static of(n) { const c = Grid.cache || (Grid.cache = new Map()); if (!c.has(n)) c.set(n, new Grid(n)); return c.get(n); }

  constructor(n) {
    this.n = n; this.h = n / 2; this.R = n / TAU;
    const steps = [n, n * 0.8, n * 0.6, n * 0.4];
    for (let c = n * 0.4 / 1.6; c > 5; c /= 1.6) steps.push(Math.max(4, Math.round(c / 4) * 4));
    const h = this.h;
    this.cols = new Int32Array(h); this.start = new Int32Array(h + 1); this.band = new Int16Array(h);
    let at = 0;
    for (let y = 0; y < h; y++) {
      const ideal = n * Math.sin((y + 0.5) * Math.PI / h);
      let k = 0;
      while (k < steps.length - 1 && ideal < (steps[k] + steps[k + 1]) / 2) k++;
      this.cols[y] = steps[k];
      this.band[y] = y && this.cols[y - 1] === steps[k] ? this.band[y - 1] : y ? this.band[y - 1] + 1 : 0;
      this.start[y] = at; at += steps[k];
    }
    this.start[h] = at;
    this.cap = 7;                     // rows round each pole too cramped to build on
    this.tiles = at;
    this.bands = [];                  // [first row, row after the last, columns]
    for (let y = 0; y < h; y++) if (!y || this.band[y] !== this.band[y - 1]) this.bands.push([y, h, this.cols[y]]); else this.bands[this.bands.length - 1][1] = y + 1;
    this.bands.forEach((b, i) => { if (i < this.bands.length - 1) b[1] = this.bands[i + 1][0]; });
  }

  // ---------------- tiles ----------------
  wrap(x, y) { const n = this.cols[y]; return x >= 0 && x < n ? x : ((x % n) + n) % n; }
  ix(x, y) { return this.start[y] + this.wrap(x, y); }
  // shortest way round for a difference in columns
  delta(d, y) { const n = this.cols[y]; d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; }
  // the tile of an index
  tile(i) {
    let lo = 0, hi = this.h - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.start[m] <= i) lo = m; else hi = m - 1; }
    return [i - this.start[lo], lo];
  }
  // the column in row y1 straight north or south of column x in row y0
  across(x, y0, y1) { const a = this.cols[y0], b = this.cols[y1]; return a === b ? x : Math.floor((x + 0.5) * b / a); }

  // Neighbors in the next row, dy = -1 or 1. At a shift line the finer row's
  // tiles each touch one coarser tile, which may touch two of them back.
  next(x, y, dy) {
    const y1 = y + dy;
    if (y1 < 0 || y1 >= this.h) return [];
    x = this.wrap(x, y);
    const a = this.cols[y], b = this.cols[y1];
    if (a === b) return [x];
    if (a > b) return [Math.floor((x + 0.5) * b / a)];
    const out = [];
    for (let q = Math.floor(x * b / a) - 1; q <= Math.ceil((x + 1) * b / a); q++) if (q >= 0 && q < b && Math.floor((q + 0.5) * a / b) === x) out.push(q);
    return out;
  }
  // do two tiles share a side?
  adjacent(a, b) {
    const dy = b[1] - a[1];
    if (!dy) { const d = Math.abs(this.delta(b[0] - a[0], a[1])); return d === 1; }
    return Math.abs(dy) === 1 && this.next(a[0], a[1], dy).includes(this.wrap(b[0], b[1]));
  }
  // a footprint of rows y to y + h - 1 stays inside one band
  whole(y, h) { return y >= 0 && y + h <= this.h && this.band[y] === this.band[y + h - 1]; }

  // ---------------- points ----------------
  // continuous tile coordinates to a unit vector; the row decides the columns
  unit(x, y) {
    const r = y < 0 ? 0 : y >= this.h ? this.h - 1 : Math.floor(y);
    return this.unitIn(x, y, r);
  }
  unitIn(x, y, row) {
    const t = y * Math.PI / this.h, l = x * TAU / this.cols[row], s = Math.sin(t);
    return [s * Math.sin(l), Math.cos(t), s * Math.cos(l)];
  }
  // back again: the point's continuous column and row
  locate(u) {
    const l = Math.hypot(u[0], u[1], u[2]) || 1, y = Math.acos(Math.max(-1, Math.min(1, u[1] / l))) * this.h / Math.PI, r = Math.min(this.h - 1, Math.floor(y));
    let a = Math.atan2(u[0], u[2]);
    if (a < 0) a += TAU;
    return [a * this.cols[r] / TAU, y];
  }
  // tiles along the ground between two points
  dist(a, b) {
    const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2];
    return this.R * 2 * Math.asin(Math.min(1, Math.sqrt(x * x + y * y + z * z) / 2));
  }
  // the point some tiles east and south of another
  offset(u, east, south) {
    const d = Math.hypot(east, south);
    if (d < 1e-9) return u.slice();
    const c = Math.hypot(u[0], u[2]) || 1e-9, E = [u[2] / c, 0, -u[0] / c], S = [u[1] * u[0] / c, -c, u[1] * u[2] / c];
    const a = d / this.R, ca = Math.cos(a), sa = Math.sin(a) / d, o = [];
    for (let k = 0; k < 3; k++) o.push(u[k] * ca + (E[k] * east + S[k] * south) * sa);
    return o;
  }
  // distance from a point to the nearest spot of a footprint
  rectDist(u, x, y, w, h) {
    const n = this.cols[y], yc = Math.acos(Math.max(-1, Math.min(1, u[1]))) * this.h / Math.PI;
    const yq = yc < y ? y : yc > y + h ? y + h : yc;
    let d = Math.atan2(u[0], u[2]) * n / TAU - (x + w / 2);
    d = ((d % n) + n) % n; if (d > n / 2) d -= n;
    const q = d < -w / 2 ? -w / 2 : d > w / 2 ? w / 2 : d;
    if (q === d && yq === yc) return 0;
    return this.dist(u, this.unitIn(x + w / 2 + q, yq, y));
  }
  // width of a tile in a row, compared with its height
  width(y) { return this.n * Math.sin((y + 0.5) * Math.PI / this.h) / this.cols[y]; }
}

// A patch of ground between two latitudes and two longitudes: what a box drawn
// over the map covers.
class Box {
  // a box, or the corner tiles of one
  static of(map, x0, y0, x1, y1) { return x0 instanceof Box ? x0 : new Box(map.grid, x0, y0, x1, y1); }

  constructor(g, x0, y0, x1, y1) {
    this.g = g;
    y0 = Math.max(0, Math.min(g.h - 1, y0)); y1 = Math.max(0, Math.min(g.h - 1, y1));
    const a = TAU / g.cols[y0], b = TAU / g.cols[y1], ca = (x0 + 0.5) * a, cb = (x1 + 0.5) * b;
    let d = ((cb - ca) % TAU + TAU) % TAU; if (d > Math.PI) d -= TAU;
    const lo = Math.min(-a / 2, d - b / 2), hi = Math.max(a / 2, d + b / 2);
    this.y0 = Math.min(y0, y1); this.y1 = Math.max(y0, y1);
    this.lon = ca + lo; this.span = Math.min(TAU, hi - lo);
    this.from = [x0, y0]; this.to = [x1, y1];
  }
  // round some buildings, with a margin in tiles
  static around(map, ents, pad) {
    const g = map.grid, e0 = ents[0], at = (e, x) => x * TAU / g.cols[e.y];
    const c = at(e0, e0.x), b = Object.create(Box.prototype);
    let lo = Infinity, hi = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const e of ents) {
      let d = ((at(e, e.x) - c) % TAU + TAU) % TAU; if (d > Math.PI) d -= TAU;
      const p = (pad || 0) * TAU / g.cols[e.y];
      lo = Math.min(lo, d - p); hi = Math.max(hi, d + at(e, e.w) + p); y0 = Math.min(y0, e.y - (pad || 0)); y1 = Math.max(y1, e.y + e.h - 1 + (pad || 0));
    }
    return Object.assign(b, { g, y0: Math.max(0, y0), y1: Math.min(g.h - 1, y1), lon: c + lo, span: Math.min(TAU, hi - lo) });
  }

  off(l) { return ((l - this.lon) % TAU + TAU) % TAU; }
  // is the middle of a tile inside?
  has(x, y) { return y >= this.y0 && y <= this.y1 && this.off((x + 0.5) * TAU / this.g.cols[y]) <= this.span; }
  // does it hold a whole footprint, or any part of one?
  holds(x, y, w, h) { return this.has(x, y) && this.has(x + w - 1, y) && this.has(x, y + h - 1) && this.has(x + w - 1, y + h - 1); }
  meets(x, y, w, h) {
    if (y > this.y1 || y + h <= this.y0) return false;
    const a = TAU / this.g.cols[y], q = this.off(x * a), e = 1e-9;
    return q < this.span - e || q + w * a > TAU + e;
  }
}
