'use strict';

// Copies of what has been built. The same descriptions serve blueprints, undo
// and saves, so all three agree on what a building or a line is.

const Blueprint = {
  ent(e) {
    const o = { id: e.id, type: e.type, x: e.x, y: e.y };
    if (e.rot) o.rot = e.rot;
    if ((e.upTo || e.tier) > 1) o.tier = e.upTo || e.tier;
    if (e.clock !== 1) o.clock = e.clock;
    if (e.recipe && (e.chosen || e.recipe !== e.d.def)) o.recipe = e.recipe;
    if (e.slots && e.slots.length) o.slots = e.slots.map(s => ({ item: s.item, mode: s.mode }));
    if (e.data) o.data = Object.assign({}, e.data);
    if (!e.on) o.on = false;
    if (e.name) o.name = e.name;
    return o;
  },

  line(map, s) {
    const end = (q) => {
      if (!q) return null;
      if (q.m) return { m: q.m };
      const j = map.juncs.get(q.j);
      const o = { x: j.x, y: j.y };
      if (q === s.from && j.prioOut === s.id) o.prio = 1;
      if (q === s.to && j.prioIn === s.id) o.prio = 1;
      return o;
    };
    return { kind: s.kind, tier: s.upTo || s.tier, path: s.path, from: end(s.from), to: end(s.to) };
  },

  lineKey(l) {
    const e = (q) => !q ? '-' : q.m ? 'm' + q.m : q.x + ',' + q.y + (q.prio ? '!' : '');
    return `${l.kind}${l.tier}|${e(l.from)}|${e(l.to)}|${l.path.map(p => p.join()).join(' ')}`;
  },

  // put a described line on the map as it was, without routing
  addLine(sim, map, l) {
    const s = new Seg(sim.nextId++, l.kind, Math.min(l.tier, sim.opts.creative ? 3 : sim.beltMax), l.path.map(p => [p[0], p[1]]), null, null);
    const end = (q, isFrom) => {
      if (!q) return null;
      if (q.m) return map.ents.has(q.m) ? { m: q.m } : null;
      let j = Belts.junctionAt(map, q.x, q.y, l.kind);
      if (j) for (const id of j.ins.concat(j.outs)) { const o = map.segs.get(id); if (o && o.fid) Fields.release(sim, map, o); }
      if (!j) { j = { id: sim.nextId++, x: q.x, y: q.y, kind: l.kind, ins: [], outs: [], rr: {}, turn: 0, prioIn: 0, prioOut: 0 }; map.juncs.set(j.id, j); }
      if (q.prio) { if (isFrom) j.prioOut = s.id; else j.prioIn = s.id; }
      return { j: j.id };
    };
    s.from = end(l.from, true); s.to = end(l.to, false);
    if (!s.path.length && !(s.from && s.to)) return null;
    Belts.attach(sim, map, s);
    if (sim.opts.creative) { s.built = true; s.paid = 1; } else map.queue.push(s.id);
    return s;
  },

  tidyAll(sim, map) {
    for (const id of [...map.juncs.keys()]) Belts.tidy(sim, map, id);
  },

  // ---------------- copying ----------------
  // everything inside a box, moved to start at 0, 0
  capture(map, x0, y0, x1, y1) {
    const box = Box.of(map, x0, y0, x1, y1);
    const ents = [], ids = new Set();
    for (const e of map.ents.values()) {
      if (e.type === map.def.hubType || e.type === 'hub') continue;
      if (box.holds(e.x, e.y, e.w, e.h)) { ents.push(this.ent(e)); ids.add(e.id); }
    }
    const lines = [];
    for (const s of map.segs.values()) {
      if (!s.path.every(p => box.has(p[0], p[1]))) continue;
      const l = this.line(map, s);
      if (l.from && l.from.m && !ids.has(l.from.m)) l.from = null;
      if (l.to && l.to.m && !ids.has(l.to.m)) l.to = null;
      if (!s.path.length && !(l.from && l.to)) continue;
      lines.push(l);
    }
    if (!ents.length) return null;
    // columns are counted from the meridian through the first building
    const g = map.grid, r = ents[0], far = (x, y) => r.x + g.delta(x - g.across(r.x, r.y, y), y), mv = (q) => q && !q.m ? Object.assign({}, q, { x: far(q.x, q.y) }) : q;
    for (const e of ents) if (e !== r) e.x = far(e.x, e.y);
    for (const l of lines) { l.path = l.path.map(p => [far(p[0], p[1]), p[1]]); l.from = mv(l.from); l.to = mv(l.to); }
    return this.shift({ ents, lines, kind: map.def.kind || 'surface' });
  },

  shift(bp) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const see = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
    for (const e of bp.ents) { const [w, h] = this.sizeOf(e); see(e.x, e.y); see(e.x + w - 1, e.y + h - 1); }
    for (const l of bp.lines) for (const p of l.path) see(p[0], p[1]);
    if (x0 === Infinity) return null;
    const mv = (q) => q && !q.m ? Object.assign({}, q, { x: q.x - x0, y: q.y - y0 }) : q;
    return {
      kind: bp.kind, w: x1 - x0 + 1, h: y1 - y0 + 1,
      ents: bp.ents.map(e => Object.assign({}, e, { x: e.x - x0, y: e.y - y0 })),
      lines: bp.lines.map(l => ({ kind: l.kind, tier: l.tier, path: l.path.map(p => [p[0] - x0, p[1] - y0]), from: mv(l.from), to: mv(l.to) })),
    };
  },

  sizeOf(e) { const s = MACHINES[e.type].size; return e.rot & 1 ? [s[1], s[0]] : s; },

  // quarter turn clockwise
  turn(bp) {
    const H = bp.h, pt = (x, y) => [H - 1 - y, x];
    const mv = (q) => { if (!q || q.m) return q; const p = pt(q.x, q.y); return Object.assign({}, q, { x: p[0], y: p[1] }); };
    return {
      kind: bp.kind, name: bp.name, w: bp.h, h: bp.w,
      ents: bp.ents.map(e => { const [, h] = this.sizeOf(e); return Object.assign({}, e, { x: H - e.y - h, y: e.x, rot: ((e.rot || 0) + 1) % 4 }); }),
      lines: bp.lines.map(l => ({ kind: l.kind, tier: l.tier, path: l.path.map(p => pt(p[0], p[1])), from: mv(l.from), to: mv(l.to) })),
    };
  },

  cost(sim, bp) {
    const c = {};
    const add = (o) => { for (const k of Object.keys(o)) c[k] = (c[k] || 0) + o[k]; };
    for (const e of bp.ents) add(sim.costOf(e.type, Math.min(e.tier || 1, sim.tierMax)));
    for (const l of bp.lines) { const b = BELTS[l.kind][l.tier].cost, o = {}; for (const k of Object.keys(b)) o[k] = b[k] * Math.max(1, l.path.length); add(o); }
    for (const k of Object.keys(c)) c[k] = Math.ceil(c[k]);
    return c;
  },

  // the tile dx, dy into a blueprint laid down at x, y
  spot(map, x, y, dx, dy) { const q = Math.max(0, Math.min(map.h - 1, y + dy)), r = Math.max(0, Math.min(map.h - 1, y)); return [map.grid.across(x, r, q) + dx, y + dy]; },

  // reasons each building would not fit, by index
  conflicts(sim, map, bp, x, y) {
    const out = {};
    bp.ents.forEach((e, i) => {
      const p = this.spot(map, x, y, e.x, e.y), why = map.blocked(e.type, p[0], p[1], e.rot || 0) || (sim.unlockedMachine(e.type) ? null : 'Not researched yet');
      if (why) out[i] = why;
    });
    return out;
  },

  // paste; buildings that do not fit are left out along with their lines
  place(sim, map, bp, x, y) {
    const ids = {}, made = [];
    for (const e of bp.ents) {
      const p = this.spot(map, x, y, e.x, e.y);
      if (map.blocked(e.type, p[0], p[1], e.rot || 0)) continue;
      const r = sim.place(map.id, e.type, p[0], p[1], e.rot || 0, Object.assign({}, e, { id: 0, name: '', tier: Math.min(e.tier || 1, sim.opts.creative ? 3 : sim.tierMax) }));
      if (!r.err) { ids[e.id] = r.id; made.push(r); }
    }
    const g = map.grid, at = (i, j) => { const p = this.spot(map, x, y, i, j); return map.inb(p[0], p[1]) ? [g.wrap(p[0], p[1]), p[1]] : p; };
    const mv = (q) => { if (!q) return null; if (q.m) return { m: ids[q.m] }; const p = at(q.x, q.y); return Object.assign({}, q, { x: p[0], y: p[1] }); };
    for (const l of bp.lines) {
      if ((l.from && l.from.m && !ids[l.from.m]) || (l.to && l.to.m && !ids[l.to.m])) continue;
      const path = l.path.map(p => at(p[0], p[1]));
      // over a shift line the tiles may no longer meet, so such a line finds its own way
      if (path.some((p, i) => i && !(map.inb(p[0], p[1]) && map.inb(path[i - 1][0], path[i - 1][1]) && g.adjacent(path[i - 1], p)))) {
        if (l.from && l.from.m && l.to && l.to.m) sim.connect(map.id, { m: ids[l.from.m] }, { m: ids[l.to.m] }, { kind: l.kind, tier: l.tier });
        continue;
      }
      if (path.some(p => !map.inb(p[0], p[1]) || map.terrain[map.ix(p[0], p[1])] || map.occ[map.ix(p[0], p[1])])) continue;
      this.addLine(sim, map, { kind: l.kind, tier: l.tier, path, from: mv(l.from), to: mv(l.to) });
    }
    this.tidyAll(sim, map);
    return made;
  },

  // ---------------- undo ----------------
  snapshot(sim, map) {
    return { map: map.id, fields: map.fields.map(f => ({ id: f.id, x: f.x, y: f.y, w: f.w, h: f.h, cells: f.cells.map(c => c.slice()) })), ents: [...map.ents.values()].map(e => this.ent(e)), lines: [...map.segs.values()].map(s => this.line(map, s)),
      links: [...sim.links.values()].filter(l => l.ma === map.id).map(l => ({ id: l.id, type: l.type, a: l.a, b: l.b, n: l.n, prio: l.prio, path: l.path, len: l.len, time: l.time, fuel: l.fuel, extra: l.extra })) };
  },

  restore(sim, snap) {
    const map = sim.maps[snap.map];
    const want = new Map(snap.ents.map(e => [e.id, e]));
    const links = new Set(snap.links.map(l => l.id));
    Fields.undoFirst(sim, map, snap.fields || []);
    for (const l of [...sim.links.values()]) if (l.ma === map.id && !links.has(l.id)) sim.removeLink(l.id);
    for (const e of [...map.ents.values()]) { const w = want.get(e.id); if (!w || w.x !== e.x || w.y !== e.y || (w.rot || 0) !== e.rot) sim.remove(e.id); }
    const keys = new Set(snap.lines.map(l => this.lineKey(l)));
    const have = new Set();
    for (const s of [...map.segs.values()]) {
      const k = this.lineKey(this.line(map, s));
      if (keys.has(k)) { have.add(k); continue; }
      Fields.release(sim, map, s);
      Belts.clear(map, s); sim.refundSeg(map, s); Belts.detach(sim, map, s);
      map.queue = map.queue.filter(i => i !== s.id);
    }
    for (const w of snap.ents) {
      const e = map.ents.get(w.id);
      if (!e) { sim.place(map.id, w.type, w.x, w.y, w.rot || 0, w); continue; }
      if ((e.upTo || e.tier) !== (w.tier || 1)) sim.upgrade(e, w.tier || 1);
      const r = w.recipe || e.d.def;
      if (e.recipe && r && e.recipe !== r) sim.setRecipe(e, r);
      if (e.clock !== (w.clock || 1)) sim.setClock(e, w.clock || 1);
    }
    for (const l of snap.lines) if (!have.has(this.lineKey(l))) this.addLine(sim, map, l);
    this.tidyAll(sim, map);
    for (const l of snap.links) if (!sim.links.has(l.id) && sim.ent(l.a) && sim.ent(l.b)) sim.addLink(l.type, l.a, l.b, l);
    Fields.undoLast(sim, map, snap.fields || []);
  },
};
