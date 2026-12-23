'use strict';

// Versioned saves. Terrain comes back from the seed; everything else is stored
// exactly, so a loaded game carries on step for step like the one that was saved.

const SAVE_VERSION = 2;   // 1 was the flat game

const Save = {
  // plain fields copied both ways
  ENT: ['clock', 'recipe', 'chosen', 'built', 'paid', 'inb', 'outb', 'prog', 'active', 'draw', 'out', 'speed', 'util', 'st', 'why', 'rr', 'rrItem', 'mult', 'cooling', 'on', 'data',
    'upTo', 'upPaid', 'transit', 'coming', 'away', 'waits', 'no', 'name', 'busy', 'cond', 'fed', 'flow', 'lack'],
  LINK: ['id', 'type', 'a', 'b', 'ma', 'mb', 'path', 'len', 'time', 'fuel', 'extra', 'n', 'prio', 'built', 'paid', 'moved', 'why', 'veh', 'pk', 'rate', 'seen'],
  SIM: ['tickNo', 'time', 'nextId', 'techs', 'research', 'queue', 'leftovers', 'total', 'used', 'acc', 'rates', 'count', 'done', 'flights', 'missions'],

  pack(sim) {
    // settle anything recomputed on demand, so both copies start alike
    sim.solveIn = 0; sim.dirtyLinks = true;
    const o = { v: SAVE_VERSION, opts: sim.opts, rng: sim.rng.s, history: sim.history.slice(-240), maps: [], links: [] };
    for (const k of this.SIM) if (sim[k] !== undefined) o[k] = sim[k];
    for (const m of sim.mapList) {
      m.dirtyBelts = m.dirtyNets = true;
      if (!m.hub && !m.ents.size && !m.segs.size && !sim.missions.some(q => q.map === m.id)) continue;
      const w = { id: m.id, stock: m.stock, queue: m.queue, bank: m.buildBank, hub: m.hub ? m.hub.id : 0, keep: m.keep, missing: m.missing, ents: [], segs: [], juncs: [] };
      if (m.fields.length) { w.fields = Fields.pack(m); w.copyBank = m.copyBank || 0; }
      for (const e of m.ents.values()) {
        const q = { id: e.id, t: e.type, x: e.x, y: e.y };
        if (e.rot) q.rot = e.rot;
        if (e.tier > 1) q.tier = e.tier;
        if (e.slots) q.slots = e.slots;
        for (const k of this.ENT) {
          const v = e[k];
          if ((k === 'cond' || k === 'fed') && v < 1) { q[k] = v; continue; }
          if (v === undefined || v === null || v === 0 || v === '' || v === false) continue;
          if (typeof v === 'object' && !Object.keys(v).length) continue;
          if ((k === 'clock' || k === 'mult' || k === 'cooling' || k === 'cond' || k === 'fed') && v === 1) continue;
          if ((k === 'built' || k === 'on') && v === true) continue;
          q[k] = v;
        }
        if (!e.built) q.plan = 1;
        if (!e.on) q.offed = 1;
        w.ents.push(q);
      }
      for (const s of m.segs.values()) {
        this.settle(s);
        const q = { id: s.id, k: s.kind === 'pipe' ? 1 : 0, t: s.tier, p: this.packPath(s.path, m.grid), f: s.from, o: s.to };
        if (!s.built) q.plan = s.paid; if (s.upTo) { q.u = s.upTo; q.up = s.upPaid; }
        if (s.n) { q.i = []; for (let i = 0; i < s.n; i++) { const a = (s.head + i) % s.cap; q.i.push(s.gap[a], s.typ[a], s.cnt[a]); } }
        for (const k of ['rt', 'stray', 'flow', 'moved']) if (s[k]) q[k] = s[k];
        if (s.mult > 1) q.m = s.mult;
        w.segs.push(q);
      }
      for (const j of m.juncs.values()) w.juncs.push([j.id, j.x, j.y, j.kind === 'pipe' ? 1 : 0, j.ins, j.outs, j.rr, j.turn, j.prioIn, j.prioOut]);
      o.maps.push(w);
    }
    for (const l of sim.links.values()) { const q = {}; for (const k of this.LINK) if (l[k] !== undefined) q[k] = l[k]; o.links.push(q); }
    if (typeof Star !== 'undefined' && sim.star) o.star = Star.pack(sim);
    return o;
  },

  // item gaps are kept to a tenth of a millitile, in the live game too
  settle(s) {
    let sum = 0;
    for (let i = 0; i < s.n; i++) { const a = (s.head + i) % s.cap; s.gap[a] = Math.round(s.gap[a] * 1e4) / 1e4; sum += s.gap[a]; }
    if (sum > s.len && s.n) { const a = (s.head + s.n - 1) % s.cap; s.gap[a] = Math.max(0, s.gap[a] - (sum - s.len)); sum = s.len; }
    s.sum = sum; s.jam = 1;
  },

  // Paths as a start and runs of steps: "120,44,r5d3". Where a step to the next
  // row could go two ways, at a shift line, D and U stand for the second.
  packPath(p, g) {
    if (!p.length) return '';
    let o = p[0][0] + ',' + p[0][1] + ',', run = 0, last = '';
    for (let i = 1; i <= p.length; i++) {
      let c = '';
      if (i < p.length) {
        const [x, y] = p[i - 1], [nx, ny] = p[i];
        if (ny === y) c = g.wrap(x + 1, y) === nx ? 'r' : 'l'; else { const k = g.next(x, y, ny - y).indexOf(nx); c = ny > y ? 'dDs'[k] : 'uUw'[k]; }
      }
      if (c === last) run++; else { if (last) o += last + run; last = c; run = 1; }
    }
    return o;
  },
  unpackPath(t, g) {
    if (!t) return [];
    const [x0, y0, runs] = t.split(','), p = [[+x0, +y0]];
    let x = +x0, y = +y0;
    for (const m of (runs || '').matchAll(/([rldusDUw])(\d+)/g)) for (let i = 0; i < +m[2]; i++) {
      if (m[1] === 'r') x = g.wrap(x + 1, y); else if (m[1] === 'l') x = g.wrap(x - 1, y);
      else { const k = 'dDs'.indexOf(m[1]), dy = k >= 0 ? 1 : -1; x = g.next(x, y, dy)[k >= 0 ? k : 'uUw'.indexOf(m[1])]; y += dy; }
      p.push([x, y]);
    }
    return p;
  },

  unpack(o, like) {
    if (!o || !o.v || !o.maps) throw new Error('This is not a Long Burn save');
    if (o.v < 2) throw new Error('This save is from the flat version of the game. Its maps do not exist any more');
    if (o.v > SAVE_VERSION) throw new Error('This save is from a newer version of the game');
    const sim = new Sim(Object.assign({}, o.opts, { bare: true }));
    if (like) sim.like = like;
    delete sim.opts.bare;
    sim.rng.s = o.rng;
    for (const k of this.SIM) if (o[k] !== undefined) sim[k] = o[k];
    for (const k of ITEM_KEYS) { for (const f of ['total', 'used']) sim[f][k] = sim[f][k] || 0; for (const f of ['acc', 'rates']) sim[f][k] = sim[f][k] || [0, 0]; }
    sim.history = o.history || [];
    sim.applyTechs();
    for (const w of o.maps) {
      if (!WORLDS[w.id]) continue;
      const m = sim.addMap(w.id);
      Object.assign(m.stock, w.stock);
      for (const q of w.ents) {
        const d = MACHINES[q.t];
        if (!d) continue;
        const [bw, bh] = m.size(q.t, q.rot || 0);
        const e = { id: q.id, type: q.t, d, map: m, x: q.x, y: q.y, w: bw, h: bh, rot: q.rot || 0, tier: q.tier || 1,
          clock: 1, recipe: null, built: true, paid: {}, bt: 0, inb: {}, outb: {}, prog: 0, active: false, draw: 0, out: 0, speed: 0, util: 0, st: '', why: '',
          ins: [], outs: [], rr: 0, rrItem: 0, mult: 1, cooling: 1, cond: 1, fed: 1, flow: 0, lack: '', net: null, on: true };
        e.u = m.middle(e);
        if (d.slots) e.slots = [];
        if (d.slots || q.t === 'hub') { e.transit = {}; e.coming = {}; e.away = 0; e.waits = {}; }
        for (const k of this.ENT) if (q[k] !== undefined) e[k] = q[k];
        if (q.slots) e.slots = q.slots;
        if (e.upTo && !e.upPaid) e.upPaid = {};
        if (q.plan) e.built = false;
        if (q.offed) e.on = false;
        if (d.extract) { const yv = m.yieldAt(q.t, q.x, q.y, e.rot); e.dig = yv.item; e.factor = yv.factor; }
        m.ents.set(e.id, e); sim.index.set(e.id, e); m.setOcc(e, e.id);
        sim.refresh(e);
      }
      m.hub = w.hub ? m.ents.get(w.hub) || null : null;
      for (const j of w.juncs) m.juncs.set(j[0], { id: j[0], x: j[1], y: j[2], kind: j[3] ? 'pipe' : 'belt', ins: j[4], outs: j[5], rr: j[6], turn: j[7], prioIn: j[8], prioOut: j[9] });
      for (const q of w.segs) {
        const s = new Seg(q.id, q.k ? 'pipe' : 'belt', q.t, this.unpackPath(q.p, m.grid), q.f, q.o);
        s.measure();
        s.alloc();
        s.built = q.plan === undefined; s.paid = s.built ? 1 : q.plan;
        if (q.u) { s.upTo = q.u; s.upPaid = q.up || 0; }
        const it = q.i || [];
        for (let i = 0; i < it.length; i += 3) { const k = i / 3; s.gap[k] = it[i]; s.typ[k] = it[i + 1]; s.cnt[k] = it[i + 2]; s.sum += it[i]; s.n++; }
        for (const k of ['rt', 'stray', 'flow', 'moved']) if (q[k]) s[k] = q[k];
        if (q.m) s.mult = q.m;
        m.segs.set(s.id, s);
        for (const [x, y] of s.path) m.lines[m.ix(x, y)]++;
      }
      Fields.unpack(sim, m, w.fields); m.copyBank = w.copyBank || 0;
      m.queue = w.queue; m.buildBank = w.bank || 0; m.keep = w.keep || {}; m.missing = w.missing || {};
      m.dirtyBelts = m.dirtyNets = true;
    }
    for (const q of o.links || []) {
      const l = Object.assign({ pk: [], veh: [], fuel: 0, extra: null }, q);
      l.ea = sim.ent(l.a); l.eb = sim.ent(l.b);
      if (!l.ea || !l.eb) continue;
      sim.links.set(l.id, l);
      if (l.path && l.ma === l.mb) for (const [x, y] of l.path) { const m = sim.maps[l.ma]; m.lines[m.ix(x, y)]++; }
    }
    if (typeof Star !== 'undefined' && sim.star) Star.unpack(sim, o.star);
    sim.dirtyLinks = true; sim.solveIn = 0;
    return sim;
  },

  text(sim) { return JSON.stringify(this.pack(sim)); },
  parse(t) { return this.unpack(JSON.parse(t)); },

  // ---------------- browser storage ----------------
  KEY: 'longburn.save.3d',
  store(sim) {
    try { localStorage.setItem(this.KEY, this.text(sim)); return null; } catch (e) { return 'The browser would not store the save. Use Export to keep a file.'; }
  },
  stored() { try { return localStorage.getItem(this.KEY); } catch (e) { return null; } },
};
