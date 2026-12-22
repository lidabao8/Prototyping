'use strict';

// Belts and pipes. Each unbranched stretch is one segment holding a ring buffer
// of items and the gaps between them, so a long full belt costs the same per
// step as a short one. Junctions merge and split by themselves.
//
//   segment.from / .to:  { m: buildingId } | { j: junctionId } | null
//   gap[0] is the distance from the first item to the end of the segment,
//   gap[i] the distance from item i to item i - 1.

const PULL_PAST = 6;       // how far back a machine may reach for a missing input
const LOCK_SLACK = 3;      // batches one input may run ahead of another

class Seg {
  constructor(id, kind, tier, path, from, to) {
    this.id = id; this.kind = kind; this.tier = tier;
    this.path = path; this.from = from; this.to = to;
    this.built = false; this.paid = 0; this.mult = 1; this.fid = 0;
    this.n = 0; this.head = 0; this.sum = 0; this.jam = 1;
    this.wants = 0; this.carries = 0; this.lock = 0; this.need = null; this.sent = null;
    this.stray = 0; this.flow = 0; this.moved = 0;
    this.pts = null; this.len = 0;
  }

  spec() { return BELTS[this.kind][this.tier]; }

  // corner points and total length, given the buildings at each end
  shape(a, b) {
    const pts = [], p = this.path;
    if (!p.length) {
      // two buildings standing side by side
      const x0 = Math.max(a.x, b.x), x1 = Math.min(a.x + a.w, b.x + b.w);
      const y0 = Math.max(a.y, b.y), y1 = Math.min(a.y + a.h, b.y + b.h);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const hor = x0 === x1, s = hor ? Math.sign(b.x - a.x) : Math.sign(b.y - a.y);
      this.pts = hor ? [[cx - 0.4 * s, cy], [cx + 0.4 * s, cy]] : [[cx, cy - 0.4 * s], [cx, cy + 0.4 * s]];
      this.len = 0.8;
      return;
    }
    const edge = (e, t) => {
      let x = t[0] + 0.5, y = t[1] + 0.5;
      if (t[0] < e.x) x += 0.5; else if (t[0] >= e.x + e.w) x -= 0.5; else if (t[1] < e.y) y += 0.5; else y -= 0.5;
      return [x, y];
    };
    if (a) pts.push(edge(a, p[0]));
    for (const t of p) pts.push([t[0] + 0.5, t[1] + 0.5]);
    if (b) pts.push(edge(b, p[p.length - 1]));
    // keep only corners
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const q = out[out.length - 1], c = pts[i], r = pts[i + 1];
      if ((q[0] === c[0] && c[0] === r[0]) || (q[1] === c[1] && c[1] === r[1])) continue;
      out.push(c);
    }
    out.push(pts[pts.length - 1]);
    this.pts = out;
    let L = 0;
    for (let i = 1; i < out.length; i++) L += Math.abs(out[i][0] - out[i - 1][0]) + Math.abs(out[i][1] - out[i - 1][1]);
    this.len = L;
  }

  alloc() {
    const cap = Math.ceil(this.len / BELT_GAP) + 3;
    this.cap = cap;
    this.gap = new Float64Array(cap);
    this.typ = new Uint8Array(cap);
    this.cnt = new Uint16Array(cap);
    this.n = 0; this.head = 0; this.sum = 0; this.jam = 1;
  }

  // items as [distance from start, type, count], first to leave first
  items() {
    const out = [];
    let d = this.len;
    for (let i = 0; i < this.n; i++) {
      const k = (this.head + i) % this.cap;
      d -= this.gap[k];
      out.push([d, this.typ[k], this.cnt[k]]);
    }
    return out;
  }

  load(items) {
    this.alloc();
    let at = this.len;
    for (const [d, t, c] of items) {
      if (this.n >= this.cap) break;
      const pos = Math.max(0, Math.min(d, this.n ? at - BELT_GAP : this.len));
      this.gap[this.n] = Math.max(0, at - pos); this.typ[this.n] = t; this.cnt[this.n] = c;
      this.sum += this.gap[this.n];
      at = pos; this.n++;
    }
  }

  // add goods at the start; returns how many fitted
  push(type, count, over) {
    if (!this.built) return 0;
    const stack = this.spec().stack;
    const tail = this.len - this.sum;
    if (this.n === 0 || (tail >= BELT_GAP - 1e-6 && this.n < this.cap)) {
      const pos = this.n === 0 ? Math.min(over, this.len) : Math.min(over, tail - BELT_GAP);
      const k = (this.head + this.n) % this.cap;
      const c = count < stack ? count : stack;
      const g = (this.n === 0 ? this.len : tail) - Math.max(0, pos);
      this.gap[k] = g; this.typ[k] = type; this.cnt[k] = c;
      if (this.n === 0) this.sum = 0;
      this.sum += g; this.n++;
      this.moved += c;
      if (this.lock) this.sent[type] += c;
      return c;
    }
    const k = (this.head + this.n - 1) % this.cap;
    if (stack > 1 && this.typ[k] === type && this.cnt[k] < stack) {
      const c = Math.min(count, stack - this.cnt[k]);
      this.cnt[k] += c;
      this.moved += c;
      if (this.lock) this.sent[type] += c;
      return c;
    }
    return 0;
  }

  // on a shared belt feeding one kind of machine, keep the inputs in step
  mayEnter(type) {
    if (!(this.wants & (1 << type))) return false;
    if (!this.lock || !(this.lock & (1 << type))) return true;
    const own = this.sent[type] / this.need[type];
    for (let t = 0; t < ITEM_KEYS.length; t++) {
      if (t !== type && (this.lock & (1 << t)) && own > this.sent[t] / this.need[t] + LOCK_SLACK) return false;
    }
    return true;
  }

  pop() {
    const g = this.gap[this.head];
    this.head = (this.head + 1) % this.cap;
    this.n--;
    if (this.n) this.gap[this.head] += g; else { this.sum = 0; }
    this.jam = 1;
  }

  removeAt(i) {
    if (i === 0) { this.pop(); return; }
    const at = (k) => (this.head + k) % this.cap;
    const g = this.gap[at(i)];
    if (i < this.n - 1) this.gap[at(i + 1)] += g; else this.sum -= g;
    for (let k = i; k < this.n - 1; k++) {
      this.gap[at(k)] = this.gap[at(k + 1)]; this.typ[at(k)] = this.typ[at(k + 1)]; this.cnt[at(k)] = this.cnt[at(k + 1)];
    }
    this.n--;
    this.jam = 1;
  }

  // move everything forward by up to d, closing gaps behind a blocked head
  advance(d) {
    if (!this.n) return;
    let k = this.head, move = d;
    const g0 = this.gap[k];
    if (g0 >= move) { this.gap[k] = g0 - move; this.sum -= move; this.jam = 1; return; }
    if (g0 > 0) { this.sum -= g0; move -= g0; this.gap[k] = 0; }
    let i = this.jam;
    for (; i < this.n; i++) {
      k = (this.head + i) % this.cap;
      const ex = this.gap[k] - BELT_GAP;
      if (ex >= move) { this.gap[k] -= move; this.sum -= move; break; }
      if (ex > 0) { this.gap[k] = BELT_GAP; this.sum -= ex; move -= ex; }
    }
    this.jam = Math.max(1, Math.min(i, this.n));
  }

  cost() {
    const c = this.spec().cost, o = {};
    for (const k of Object.keys(c)) o[k] = c[k] * this.len;
    return o;
  }

  // point at a distance from the start
  at(d) {
    const p = this.pts;
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.abs(dx) + Math.abs(dy);
      if (d <= l || i === p.length - 1) { const t = l ? Math.min(1, d / l) : 0; return [p[i - 1][0] + dx * t, p[i - 1][1] + dy * t]; }
      d -= l;
    }
    return p[0];
  }
}

const Belts = {
  // ---------------- topology edits ----------------
  attach(sim, map, seg) {
    const a = seg.from && seg.from.m ? map.ents.get(seg.from.m) : null;
    const b = seg.to && seg.to.m ? map.ents.get(seg.to.m) : null;
    seg.shape(a, b);
    if (!seg.gap) seg.alloc();
    map.segs.set(seg.id, seg);
    for (const [x, y] of seg.path) map.lines[map.ix(x, y)]++;
    if (seg.from && seg.from.j) map.juncs.get(seg.from.j).outs.push(seg.id);
    if (seg.to && seg.to.j) map.juncs.get(seg.to.j).ins.push(seg.id);
    map.dirtyBelts = true; map.version++;
  },

  detach(sim, map, seg) {
    map.segs.delete(seg.id);
    for (const [x, y] of seg.path) map.lines[map.ix(x, y)]--;
    if (seg.from && seg.from.j) { const j = map.juncs.get(seg.from.j); if (j) j.outs = j.outs.filter(i => i !== seg.id); }
    if (seg.to && seg.to.j) { const j = map.juncs.get(seg.to.j); if (j) j.ins = j.ins.filter(i => i !== seg.id); }
    map.dirtyBelts = true; map.version++;
  },

  junctionAt(map, x, y, kind) {
    for (const j of map.juncs.values()) if (j.x === x && j.y === y && j.kind === kind) return j;
    return null;
  },

  // the line under a tile; prefers one that keeps the wanted kind
  segAt(map, x, y, kind) {
    if (!map.inb(x, y) || !map.lines[map.ix(x, y)]) return null;
    let found = null;
    for (const s of map.segs.values()) {
      for (const p of s.path) if (p[0] === x && p[1] === y) { if (!kind || s.kind === kind) return s; found = found || s; break; }
    }
    return kind ? null : found;
  },

  // make (or find) a junction on a line at tile x, y
  junctionOn(sim, map, x, y, kind) {
    const have = this.junctionAt(map, x, y, kind);
    if (have) return have;
    const s = this.segAt(map, x, y, kind);
    if (!s) return null;
    const k = s.path.findIndex(p => p[0] === x && p[1] === y);
    const j = { id: sim.nextId++, x, y, kind, ins: [], outs: [], rr: {}, turn: 0, prioIn: 0, prioOut: 0 };
    map.juncs.set(j.id, j);
    const items = s.items(), built = s.built, paid = s.paid, len = s.len;
    this.detach(sim, map, s);
    const mk = (path, from, to) => {
      const q = new Seg(sim.nextId++, s.kind, s.tier, path, from, to);
      q.built = built; q.upTo = s.upTo;
      this.attach(sim, map, q);
      return q;
    };
    const L1 = k > 0 || s.from ? mk(s.path.slice(0, k + 1), s.from, { j: j.id }) : null;
    const L2 = k < s.path.length - 1 || s.to ? mk(s.path.slice(k), { j: j.id }, s.to) : null;
    const cut = L1 ? L1.len : 0;
    if (L1) L1.load(items.filter(i => i[0] <= cut));
    if (L2) L2.load(items.filter(i => i[0] > cut).map(i => [i[0] - cut, i[1], i[2]]));
    if (!built) {
      // share out what was already paid and requeue both halves
      if (L1) L1.paid = paid * L1.len / len;
      if (L2) L2.paid = paid * L2.len / len;
      const at = map.queue.indexOf(s.id);
      const ids = [L1, L2].filter(Boolean).map(q => q.id);
      if (at >= 0) map.queue.splice(at, 1, ...ids); else map.queue.push(...ids);
    }
    if (s.upTo) for (const q of [L1, L2]) if (q) map.queue.push(q.id);
    return j;
  },

  // drop junctions that no longer join anything
  tidy(sim, map, jid) {
    const j = map.juncs.get(jid);
    if (!j) return;
    if (!j.ins.length || !j.outs.length) {
      if (j.ins.length + j.outs.length > 1) return;
      for (const id of j.ins) map.segs.get(id).to = null;
      for (const id of j.outs) map.segs.get(id).from = null;
      map.juncs.delete(jid);
      map.dirtyBelts = true;
      return;
    }
    if (j.ins.length !== 1 || j.outs.length !== 1) return;
    const a = map.segs.get(j.ins[0]), b = map.segs.get(j.outs[0]);
    if (a.fid || b.fid) return;
    if (a === b || a.tier !== b.tier || a.built !== b.built || a.upTo || b.upTo) return;
    const ia = a.items(), ib = b.items(), la = a.len;
    this.detach(sim, map, a); this.detach(sim, map, b);
    map.juncs.delete(jid);
    const s = new Seg(sim.nextId++, a.kind, a.tier, a.path.concat(b.path.slice(1)), a.from, b.to);
    s.built = a.built; s.paid = a.paid + b.paid;
    this.attach(sim, map, s);
    s.load(ib.map(i => [i[0] + la, i[1], i[2]]).concat(ia));
    if (!s.built) {
      const at = map.queue.indexOf(a.id);
      map.queue = map.queue.filter(i => i !== a.id && i !== b.id);
      map.queue.splice(Math.max(0, at), 0, s.id);
    }
    return s;
  },

  // ---------------- what flows where ----------------
  rebuild(sim, map) {
    map.dirtyBelts = false;
    for (const e of map.ents.values()) { e.ins = []; e.outs = []; }
    const segs = [...map.segs.values()];
    for (const s of segs) {
      s.target = null;
      if (s.from && s.from.m) { const e = map.ents.get(s.from.m); if (e) e.outs.push(s); }
      if (s.to && s.to.m) { const e = map.ents.get(s.to.m); if (e) { e.ins.push(s); s.target = e; } }
      s.tj = s.to && s.to.j ? map.juncs.get(s.to.j) : null;
    }
    for (const j of map.juncs.values()) {
      j.outSegs = j.outs.map(i => map.segs.get(i));
      j.inSegs = j.ins.map(i => map.segs.get(i));
      if (j.prioIn && !j.ins.includes(j.prioIn)) j.prioIn = 0;
      if (j.prioOut && !j.outs.includes(j.prioOut)) j.prioOut = 0;
    }
    // downstream first
    const seen = new Set(), order = [];
    for (const s0 of segs) {
      if (seen.has(s0)) continue;
      const st = [[s0, 0]];
      seen.add(s0);
      while (st.length) {
        const top = st[st.length - 1], outs = top[0].tj ? top[0].tj.outSegs : [];
        if (top[1] < outs.length) { const n = outs[top[1]++]; if (!seen.has(n)) { seen.add(n); st.push([n, 0]); } } else { order.push(top[0]); st.pop(); }
      }
    }
    map.order = order;
    this.flows(sim, map);
  },

  // wants: goods accepted somewhere downstream. carries: goods that can arrive.
  flows(sim, map) {
    map.dirtyFlows = false;
    const order = map.order, N = ITEM_KEYS.length;
    const kindMask = (s) => s.kind === 'pipe' ? FLUID_MASK : SOLID_MASK;
    for (const s of order) { s.wants = 0; s.carries = 0; s.lock = 0; s.term = undefined; s.need = null; }
    for (let pass = 0; pass < 4; pass++) {
      let same = true;
      for (const s of order) {
        let w = 0;
        if (s.target) w = sim.inMask(s.target) & kindMask(s);
        else if (s.tj) for (const o of s.tj.outSegs) w |= o.wants;
        if (w !== s.wants) { s.wants = w; same = false; }
      }
      for (let i = order.length - 1; i >= 0; i--) {
        const s = order[i];
        let c = 0;
        if (s.from && s.from.m) c = sim.outMask(map.ents.get(s.from.m)) & kindMask(s);
        else if (s.from && s.from.j) for (const o of map.juncs.get(s.from.j).inSegs) c |= o.carries;
        if (c !== s.carries) { s.carries = c; same = false; }
      }
      if (same) break;
    }
    // shared belts: when every machine at the end needs the same several goods,
    // remember the ratio so the belt can never clog with just one of them
    for (const s of order) {
      let term = 0, need = null;            // 0 none, -1 mixed, else mask
      if (s.target) {
        const r = sim.needs(s.target);
        if (r) { term = s.wants; need = r; } else term = -1;
      } else if (s.tj) {
        need = new Float64Array(N);
        for (const o of s.tj.outSegs) {
          if (o.term === undefined || o.term === -1 || (term && o.term !== term)) { term = -1; break; }
          if (!o.term) continue;
          term = o.term;
          for (let t = 0; t < N; t++) need[t] += o.need[t];
        }
      }
      s.term = term; s.need = need;
      const both = term > 0 ? term & s.carries : 0;
      if (both & (both - 1)) {
        s.lock = both;
        // count from what is already there, so repeated changes cannot add up
        if (!s.sent) s.sent = new Float64Array(N); else s.sent.fill(0);
        for (let i = 0; i < s.n; i++) { const k = (s.head + i) % s.cap; s.sent[s.typ[k]] += s.cnt[k]; }
        if (s.target) for (let t = 0; t < N; t++) if (both & (1 << t)) s.sent[t] += Math.floor(s.target.inb[ITEM_KEYS[t]] || 0);
      }
    }
  },

  // ---------------- movement ----------------
  tick(sim, map) {
    if (map.dirtyBelts) this.rebuild(sim, map);
    else if (map.dirtyFlows) this.flows(sim, map);
    for (const s of map.order) {
      if (!s.n || !s.built) continue;
      const d = s.spec().speed * TICK;
      let stuck = false;
      while (s.n && s.gap[s.head] <= d) {
        const t = s.typ[s.head], c = s.cnt[s.head];
        const got = this.deliver(sim, map, s, t, c, d - s.gap[s.head]);
        if (got >= c) { s.pop(); continue; }
        if (got > 0) s.cnt[s.head] -= got;
        stuck = true;
        break;
      }
      s.advance(d);
      if (stuck && s.gap[s.head] === 0) {
        if (s.target) this.reachPast(sim, map, s);
        this.strays(sim, map, s);
      } else s.stray = 0;
    }
  },

  deliver(sim, map, s, t, c, over) {
    if (s.target) return s.target.built ? sim.accept(s.target, ITEM_KEYS[t], c) : 0;
    const j = s.tj;
    if (!j) return 0;
    if (j.inSegs.length > 1) {
      // take turns while others are waiting
      const pref = j.prioIn ? map.segs.get(j.prioIn) : j.inSegs[j.turn % j.inSegs.length];
      if (pref !== s && this.waiting(pref, j)) return 0;
    }
    const n = j.outSegs.length;
    let got = 0;
    if (j.prioOut) {
      const p = map.segs.get(j.prioOut);
      if (p.mayEnter(t)) got = p.push(t, c, over);
    }
    if (got < c && !(got && j.prioOut)) {
      const st = j.rr[t] || 0;
      for (let i = 0; i < n; i++) {
        const k = (st + i) % n, o = j.outSegs[k];
        if (o.id === j.prioOut || !o.mayEnter(t)) continue;
        got = o.push(t, c, over);
        if (got) { j.rr[t] = (k + 1) % n; break; }
      }
    }
    if (got && j.inSegs.length > 1) j.turn = (j.inSegs.indexOf(s) + 1) % j.inSegs.length;
    return got;
  },

  // is another input waiting at the junction with something that could go?
  waiting(s, j) {
    if (!s.built || !s.n || s.gap[s.head] > s.spec().speed * TICK) return false;
    const t = s.typ[s.head];
    for (const o of j.outSegs) if (o.mayEnter(t)) return true;
    return false;
  },

  // a machine may pick a missing input from just behind the front item
  reachPast(sim, map, s) {
    const e = s.target, t0 = s.typ[s.head];
    if (!e.built) return;
    for (let i = 1; i < s.n && i < PULL_PAST; i++) {
      const k = (s.head + i) % s.cap;
      if (s.typ[k] === t0) continue;
      const got = sim.accept(e, ITEM_KEYS[s.typ[k]], s.cnt[k]);
      if (!got) continue;
      if (got >= s.cnt[k]) s.removeAt(i); else s.cnt[k] -= got;
      return;
    }
  },

  // full of one input while the machine at the end waits for another
  clogged(s, t) {
    const e = s.target;
    if (!e || !e.built || e.st !== 'noinput' || !ITEMS[e.why] || ITEM_IX[e.why] === t || !(s.carries & bit(e.why)) || s.sum > (s.n - 1) * BELT_GAP + 0.01) return false;
    for (let i = 1; i < s.n && i < PULL_PAST; i++) if (s.typ[(s.head + i) % s.cap] === ITEM_IX[e.why]) return false;
    return true;
  },

  // goods nobody downstream uses are flown back to the hub instead of blocking
  strays(sim, map, s) {
    if (!map.hub || (!s.target && !s.tj)) return;
    const t = s.typ[s.head];
    if (s.wants & (1 << t) && !this.clogged(s, t)) { s.stray = 0; return; }
    s.stray += TICK;
    if (s.stray < STRAY_TIME) return;
    s.stray = STRAY_TIME * 0.7;
    map.stock[ITEM_KEYS[t]] += s.cnt[s.head] * s.mult;
    s.pop();
  },

  // everything on a line goes back to the hub's stock
  clear(map, s) {
    for (const [, t, c] of s.items()) map.stock[ITEM_KEYS[t]] += c * s.mult;
    s.load([]);
  },
};
