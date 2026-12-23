'use strict';

// Replicators fill an area with copies of a block. Only the original block is
// simulated. Its buildings and lines carry a multiplier, `mult`, which says how
// many of them there really are, so a thousand copies cost no more than one.
//
//   What a building or line of a block holds is per copy. What a station has in
//   transit or on its way is counted once for the whole field.
//
// A block has to stand alone: goods come and go through a station inside it.

const Fields = {
  LIMIT: 3000,

  get(map, id) { return map.fields.find(f => f.id === id) || null; },
  of(e) { return e.fid ? this.get(e.map, e.fid) : null; },

  // ---------------- choosing a block ----------------
  // everything that lies wholly inside a box, or why it will not do
  block(map, x0, y0, x1, y1) {
    const box = Box.of(map, x0, y0, x1, y1), g = map.grid;
    const ents = [], segs = [], ids = new Set();
    for (const e of map.ents.values()) {
      if (e.type === 'hub' || !box.holds(e.x, e.y, e.w, e.h)) continue;
      if (e.fid) return { field: this.of(e) };
      ents.push(e); ids.add(e.id);
    }
    if (!ents.length) return { err: 'Drag a box round some buildings' };
    const own = new Set(), juncs = new Set();
    for (const s of map.segs.values()) {
      if (!s.path.every(p => box.has(p[0], p[1])) || (!s.path.length && !(s.from && ids.has(s.from.m)))) continue;
      if ((s.from && s.from.m && !ids.has(s.from.m)) || (s.to && s.to.m && !ids.has(s.to.m))) continue;
      segs.push(s); own.add(s.id);
      for (const q of [s.from, s.to]) if (q && q.j) juncs.add(q.j);
    }
    for (const s of map.segs.values()) {
      if (own.has(s.id)) continue;
      for (const q of [s.from, s.to]) if (q && (ids.has(q.m) || juncs.has(q.j))) return { err: 'A line leads out of this block. Goods have to come and go through a station inside it', at: s };
    }
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    const x0_ = ents[0].x, row = ents[0].y;
    let split = false;
    const see = (x, y) => { if (g.band[y] !== g.band[row]) split = true; x = x0_ + g.delta(x - x0_, y); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); };
    for (const e of ents) { see(e.x, e.y); see(e.x + e.w - 1, e.y + e.h - 1); }
    for (const s of segs) for (const p of s.path) see(p[0], p[1]);
    if (split) return { err: 'The grid shifts inside this block. Choose one that lies on one side of the line' };
    return { map, x: a, y: b, w: c - a + 1, h: d - b + 1, ents: ents.map(e => e.id), segs: segs.map(s => s.id) };
  },

  members(map, f) { return { ents: f.ents.map(i => map.ents.get(i)).filter(Boolean), segs: f.segs.map(i => map.segs.get(i)).filter(Boolean) }; },

  // does a copy moved by dx, dy fit?
  fits(map, mem, dx, dy) {
    for (const e of mem.ents) {
      if (map.blocked(e.type, e.x + dx, e.y + dy, e.rot)) return false;
      if (e.d.extract && map.yieldAt(e.type, e.x + dx, e.y + dy, e.rot).item !== e.dig) return false;
    }
    const band = map.grid.band, B = mem.ents.length ? band[mem.ents[0].y + dy] : -1;
    if (mem.ents.some(e => band[e.y + dy] !== B)) return false;
    for (const s of mem.segs) for (const p of s.path) {
      const x = p[0] + dx, y = p[1] + dy;
      if (!map.inb(x, y) || band[y] !== B) return false;
      const i = map.ix(x, y);
      if (map.terrain[i] || map.occ[i]) return false;
    }
    return true;
  },

  // Where copies would go in an area, nearest first. They keep the block's own
  // spacing; past a shift line they start again from the edge of the new band.
  cells(map, b, x0, y0, x1, y1) {
    const box = Box.of(map, x0, y0, x1, y1), mem = this.members(map, b), out = [], g = map.grid, home = g.band[b.y];
    const taken = new Set([b.x + ',0']);
    for (const c of b.cells || []) taken.add(g.wrap(b.x + c[0], b.y + c[1]) + ',' + c[1]);
    for (const [r0, r1, n] of g.bands) {
      if (r1 <= box.y0 || r0 > box.y1) continue;
      const own = g.band[r0] === home, mid = (b.x + b.w / 2) / g.cols[b.y] * n;
      const x = own ? b.x : Math.round(mid - b.w / 2), base = own ? b.y : r0 > b.y ? r0 : r1 - b.h;
      // columns either way from the block's own, half the way round at most
      const lead = box.lon * n / TAU - x, wide = box.span * n / TAU, most = Math.floor((n / 2 - b.w) / b.w);
      for (let y = base + Math.ceil((Math.max(r0, box.y0) - base) / b.h - 0.5) * b.h; y + b.h / 2 <= box.y1 + 1; y += b.h) {
        if (y < r0 || y + b.h > r1 || y + b.h / 2 < box.y0) continue;
        for (let i = -most; i <= most; i++) {
          const q = i * b.w + b.w / 2 - lead, at = g.wrap(x + i * b.w, y), key = at + ',' + (y - b.y);
          if (((q % n) + n) % n > wide || taken.has(key)) continue;
          taken.add(key);
          if (this.fits(map, mem, x + i * b.w - b.x, y - b.y)) out.push([x + i * b.w - b.x, y - b.y]);
        }
      }
    }
    const far = (c) => g.dist(g.unitIn(b.x + c[0], b.y + c[1], b.y + c[1]), g.unitIn(b.x, b.y, b.y));
    return out.map(c => [far(c), c]).sort((p, q) => p[0] - q[0]).slice(0, this.LIMIT).map(p => p[1]);
  },

  // ---------------- making a field ----------------
  start(sim, map, b, cells) {
    let f = b.id ? b : null;
    if (!f) {
      f = { id: sim.nextId++, x: b.x, y: b.y, w: b.w, h: b.h, ents: b.ents, segs: b.segs, cells: [], n: 0, paid: {}, map };
      map.fields.push(f);
      this.claim(map, f);
    }
    for (const c of cells) { f.cells.push([c[0], c[1]]); this.mark(map, f, c, true); }
    map.version++;
    if (sim.opts.creative) while (f.n < f.cells.length && this.ready(sim, map, f)) this.grow(sim, map, f);
    return f;
  },

  claim(map, f) { const q = this.members(map, f); for (const e of q.ents) e.fid = f.id; for (const s of q.segs) s.fid = f.id; },

  // reserve or free the ground under one copy. Lines are marked with -id.
  mark(map, f, c, on) {
    const q = this.members(map, f);
    for (const s of q.segs) for (const p of s.path) { const i = map.ix(p[0] + c[0], p[1] + c[1]); if (on) map.occ[i] = -f.id; else if (map.occ[i] === -f.id) map.occ[i] = 0; }
    for (const e of q.ents) for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) map.occ[map.ix(x + c[0], y + c[1])] = on ? e.id : 0;
  },

  // the original has to be finished before it can be copied
  ready(sim, map, f) {
    if (!f.n) {
      // nothing copied yet, so the block may have changed since it was chosen
      if (f.ents.some(i => !map.ents.has(i)) || f.segs.some(i => !map.segs.has(i))) {
        const ids = f.ents, old = { ents: f.ents, segs: f.segs };
        for (const e of map.ents.values()) if (e.fid === f.id) e.fid = 0;
        for (const s of map.segs.values()) if (s.fid === f.id) s.fid = 0;
        const b = this.block(map, f.x, f.y, f.x + f.w - 1, f.y + f.h - 1);
        if (b.err || b.field || b.ents.length !== ids.length) { f.ents = old.ents; this.drop(sim, map, f, f.cells.map((_, i) => i)); return false; }
        f.ents = b.ents; f.segs = b.segs;
        this.claim(map, f);
      }
    }
    const q = this.members(map, f);
    return q.ents.every(e => e.built && !e.upTo) && q.segs.every(s => s.built && !s.upTo);
  },

  costOf(sim, map, f) {
    const c = {}, q = this.members(map, f);
    const add = (o) => { for (const k of Object.keys(o)) c[k] = (c[k] || 0) + o[k]; };
    for (const e of q.ents) add(sim.costOf(e.type, e.tier));
    for (const s of q.segs) add(s.cost());
    return c;
  },

  // ---------------- one more copy ----------------
  grow(sim, map, f) {
    const c = f.cells[f.n], a = f.n + 1, b = a + 1, k0 = a / b, q = this.members(map, f), st = map.stock;
    for (const e of q.ents) {
      // what is inside is shared out over one more building
      for (const o of [e.inb, e.outb]) for (const k of Object.keys(o)) o[k] *= k0;
      if (e.slots) for (const s of e.slots) s.n *= k0;
      if (e.data) for (const k of ['foil', 'ballast']) if (e.data[k]) e.data[k] *= k0;
      e.cond = (e.cond * a + 1) / b;
      e.mult = b;
      if (e.d.extract) this.blend(map, e, c, a);
      sim.refresh(e);
      if (Transport.isNode(e)) sim.dirtyLinks = true;
    }
    for (const s of q.segs) {
      const on = {};
      for (const [, t, n] of s.items()) on[ITEM_KEYS[t]] = (on[ITEM_KEYS[t]] || 0) + n;
      if (Object.keys(on).some(k => st[k] < on[k])) Belts.clear(map, s); else for (const k of Object.keys(on)) st[k] -= on[k];
      s.mult = b;
    }
    f.n++;
    map.dirtyExtra = true; map.version++;
    sim.emit('built', { map: map.id, x: f.x + c[0] + f.w / 2, y: f.y + c[1] + f.h / 2, ent: 'copy' });
  },

  // mines in a field dig at the average of their spots, none faster than the original
  blend(map, e, c, a) {
    const own = map.yieldAt(e.type, e.x, e.y, e.rot).factor, here = map.yieldAt(e.type, e.x + c[0], e.y + c[1], e.rot).factor;
    e.factor = (e.factor * a + Math.min(own, here)) / (a + 1);
  },
  reblend(map, f) {
    for (const e of this.members(map, f).ents) if (e.d.extract) {
      e.factor = map.yieldAt(e.type, e.x, e.y, e.rot).factor;
      for (let i = 0; i < f.n; i++) this.blend(map, e, f.cells[i], i + 1);
    }
  },

  // ---------------- taking copies away ----------------
  // remove some copies by index; their goods and contents go back to stock
  drop(sim, map, f, list) {
    const gone = new Set(list), q = this.members(map, f), st = map.stock;
    let cut = 0;
    f.cells = f.cells.filter((c, i) => { if (!gone.has(i)) return true; this.mark(map, f, c, false); if (i < f.n) cut++; return false; });
    if (cut) {
      f.n -= cut;
      for (const e of q.ents) {
        if (e.upTo) sim.cancelUpgrade(e);
        for (const o of [e.inb, e.outb]) for (const k of Object.keys(o)) st[k] += o[k] * cut;
        if (e.slots) for (const s of e.slots) st[s.item] += s.n * cut;
        if (e.data && e.data.foil) st.foil += e.data.foil * cut;
        if (e.data && e.data.ballast) st[e.d.ballast] += e.data.ballast * cut;
        for (const k of Object.keys(e.paid)) st[k] += e.paid[k] * cut;
        e.mult = f.n + 1;
        if (Transport.isNode(e)) sim.dirtyLinks = true;
      }
      for (const s of q.segs) {
        if (s.upTo) { this.giveBack(sim, map, s); s.upTo = 0; s.upPaid = 0; }
        for (const [, t, n] of s.items()) st[ITEM_KEYS[t]] += n * cut;
        if (!sim.opts.creative) { const c = s.cost(), g = s.built ? 1 : s.paid; for (const k of Object.keys(c)) st[k] += c[k] * g * cut; }
        s.mult = f.n + 1;
      }
      this.reblend(map, f);
      for (const e of q.ents) sim.refresh(e);
    }
    if (!f.cells.length) {
      for (const k of Object.keys(f.paid)) st[k] += f.paid[k];
      for (const e of q.ents) e.fid = 0;
      for (const s of q.segs) s.fid = 0;
      map.fields = map.fields.filter(g => g !== f);
    }
    map.dirtyExtra = true; map.dirtyBelts = true; map.version++;
  },
  giveBack(sim, map, s) {
    if (!s.upPaid || sim.opts.creative) return;
    const c = sim.upgradeGap(s).extra;
    for (const k of Object.keys(c)) map.stock[k] += c[k] * s.upPaid * s.mult;
  },
  dissolve(sim, map, f) { if (f) this.drop(sim, map, f, f.cells.map((_, i) => i)); },
  release(sim, map, o) { if (o.fid) this.dissolve(sim, map, this.get(map, o.fid)); },

  // copies whose ground meets a box, as [field, indexes]
  under(map, x0, y0, x1, y1) {
    const out = [], box = Box.of(map, x0, y0, x1, y1);
    for (const f of map.fields) {
      const L = [];
      f.cells.forEach((c, i) => { if (box.meets(f.x + c[0], f.y + c[1], f.w, f.h)) L.push(i); });
      if (L.length) out.push([f, L]);
    }
    return out;
  },

  // ---------------- the step ----------------
  speed(sim, map) {
    let r = 0;
    for (const e of map.list) if (e.d.replicate) r += e.d.replicate * e.rate * e.speed * e.mult;
    return r * sim.param('replicate');
  },
  busy(map) { for (const f of map.fields) if (f.n < f.cells.length) return true; return false; },

  tick(sim, map) {
    if (!map.fields.length || !this.busy(map)) { map.copyBank = 0; return; }
    const r = this.speed(sim, map);
    map.copyBank = (map.copyBank || 0) + r * TICK;
    for (const f of [...map.fields]) {
      const size = f.ents.length;
      let guard = 0;
      while (f.n < f.cells.length && guard++ < 40) {
        if (!this.ready(sim, map, f)) break;
        if (r <= 0 && map.copyBank < size) break;
        const c = this.costOf(sim, map, f), left = f.cells.length - f.n;
        let done = true;
        for (const k of Object.keys(c)) {
          const need = c[k] - (f.paid[k] || 0);
          if (need > 1e-9) {
            const q = Math.min(need, Math.max(0, map.stock[k] - RESEARCH_RESERVE));
            if (q > 0) { map.stock[k] -= q; f.paid[k] = (f.paid[k] || 0) + q; }
            if (q < need - 1e-9) done = false;
          }
          // ask other sites for the next few copies as well
          const ahead = c[k] * Math.min(left, 20) - (f.paid[k] || 0) - map.stock[k];
          if (ahead > 0 && guard === 1) map.missing[k] = (map.missing[k] || 0) + ahead;
        }
        if (!done) { map.copyBank = Math.min(map.copyBank, size); return; }
        if (map.copyBank < size) return;
        map.copyBank -= size;
        f.paid = {};
        this.grow(sim, map, f);
      }
    }
    map.copyBank = Math.min(map.copyBank, 50);
  },

  // ---------------- geometry for other parts ----------------
  // distance between two stations over all their copies: [nearest, average]
  reach(a, b) {
    const g = a.map.grid;
    if ((a.mult < 2 && b.mult < 2) || (a.fid && a.fid === b.fid)) { const d = a.map.dist(a, b); return [d, d]; }
    const spots = (e) => (this.spots(e) || [[0, 0]]).map(c => a.map.middle({ x: e.x + c[0], y: e.y + c[1], w: e.w, h: e.h }));
    const A = spots(a), B = spots(b), sa = Math.ceil(A.length / 60), sb = Math.ceil(B.length / 60);
    let lo = Infinity, sum = 0, n = 0;
    for (let i = 0; i < A.length; i += sa) for (let j = 0; j < B.length; j += sb) { const d = g.dist(A[i], B[j]); if (d < lo) lo = d; sum += d; n++; }
    return [lo, sum / n];
  },

  // offsets of every standing copy of a building, the original first
  spots(e) {
    const f = e.mult > 1 ? this.of(e) : null;
    return f ? [[0, 0]].concat(f.cells.slice(0, f.n)) : null;
  },

  // ---------------- saving and undo ----------------
  pack(map) { return map.fields.map(f => ({ id: f.id, x: f.x, y: f.y, w: f.w, h: f.h, ents: f.ents, segs: f.segs, c: f.cells.flat(), n: f.n, paid: f.paid })); },
  unpack(sim, map, list) {
    for (const q of list || []) {
      const f = { id: q.id, x: q.x, y: q.y, w: q.w, h: q.h, ents: q.ents, segs: q.segs, cells: [], n: q.n, paid: q.paid || {}, map };
      for (let i = 0; i < q.c.length; i += 2) f.cells.push([q.c[i], q.c[i + 1]]);
      map.fields.push(f);
      this.claim(map, f);
      for (const c of f.cells) this.mark(map, f, c, true);
      this.reblend(map, f);
      for (const e of this.members(map, f).ents) sim.refresh(e);
    }
  },

  // before the rest of an undo: take away copies that should not be there
  undoFirst(sim, map, want) {
    for (const f of [...map.fields]) {
      const w = want.find(q => q.id === f.id);
      if (!w) { this.dissolve(sim, map, f); continue; }
      const keep = new Set(w.cells.map(c => c.join()));
      const L = []; f.cells.forEach((c, i) => { if (!keep.has(c.join())) L.push(i); });
      if (L.length) this.drop(sim, map, f, L);
    }
  },
  // after it: plan the copies that are missing again
  undoLast(sim, map, want) {
    for (const w of want) {
      let f = this.get(map, w.id);
      if (!f) {
        const b = this.block(map, w.x, w.y, w.x + w.w - 1, w.y + w.h - 1);
        if (b.err || b.field || b.w !== w.w || b.h !== w.h) continue;
        f = Object.assign({ id: w.id, cells: [], n: 0, paid: {} }, b);
        map.fields.push(f); this.claim(map, f);
      }
      const have = new Set(f.cells.map(c => c.join())), mem = this.members(map, f);
      this.start(sim, map, f, w.cells.filter(c => !have.has(c.join()) && this.fits(map, mem, c[0], c[1])));
      if (!f.cells.length) this.dissolve(sim, map, f);
    }
  },
};
