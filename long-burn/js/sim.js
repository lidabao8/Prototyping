'use strict';

// The whole game state and its fixed step. Nothing here touches the page.
// Step order: power, production, belts, transport, construction, research, heat.

class Sim {
  constructor(opts) {
    opts = opts || {};
    this.opts = Object.assign({ seed: 1, start: START_WORLD, richness: 1, creative: false }, opts);
    this.rng = U.rng(this.opts.seed);
    this.tickNo = 0;
    this.time = 0;                     // seconds of play
    this.nextId = 1;
    this.index = new Map();            // id -> building
    this.maps = {}; this.mapList = [];
    this.links = new Map();
    this.flights = []; this.nodes = []; this.solveIn = 0; this.dirtyLinks = true;
    this.techs = {}; this.research = null; this.queue = []; // researched, current, up next
    this.params = {};
    this.total = {}; this.used = {}; this.acc = {}; this.rates = {}; this.history = [];
    for (const k of ITEM_KEYS) { this.total[k] = 0; this.used[k] = 0; this.acc[k] = [0, 0]; this.rates[k] = [0, 0]; }
    this.count = { drone: 0 };
    this.missions = [];                // hubs on their way to new sites
    this.done = {};                    // milestones
    this.events = [];
    for (const k of Object.keys(TECHS)) if (TECHS[k].free || this.opts.creative || (START_TECH[this.opts.tech] || []).includes(k)) this.techs[k] = true;
    this.applyTechs();
    this.star = new Star(this);
    if (!opts.bare) this.setup();
  }

  setup() {
    const m = this.addMap(this.opts.start);
    this.land(m.id, m.landing.x - 2, m.landing.y - 2, true);
    for (const k of Object.keys(START_STOCK)) m.stock[k] = Math.min(this.hubCap(m), START_STOCK[k] * (this.opts.stock || 1));
  }

  addMap(id) {
    if (this.maps[id]) return this.maps[id];
    const m = new GameMap(id, WORLDS[id], this.opts.seed, this.opts.richness, this.like && this.like.maps[id]);
    m.sim = this;
    this.maps[id] = m;
    this.mapList.push(m);
    m.list = [];
    return m;
  }

  ent(id) { return this.index.get(id) || null; }
  emit(type, data) { if (this.events.length < 400) this.events.push(Object.assign({ type }, data)); }

  nodeName(e) { return e.name || (e.type === 'hub' ? 'Hub' : `${e.d.name} ${e.no}`); }

  // ---------------- queries used by milestones and the interface ----------------
  made(k) { return this.total[k]; }
  rate(k) { return this.rates[k][0]; }
  sites() { return this.mapList.filter(m => m.hub && m.hub.built).length; }
  year() { return 2031 + this.time * YEARS_PER_SEC; }

  // ---------------- technology ----------------
  known(tech) { return !tech || !!this.techs[tech]; }
  available(key) { return !this.techs[key] && TECHS[key].near.some(n => this.techs[n]); }
  param(k) { return this.params[k] || 1; }

  applyTechs() {
    this.params = {};
    for (const k of Object.keys(this.techs)) {
      const p = TECHS[k] && TECHS[k].params;
      if (p) for (const q of Object.keys(p)) this.params[q] = (this.params[q] || 1) * p[q];
    }
    this.tierMax = this.techs.mk3 ? 3 : this.techs.mk2 ? 2 : 1;
    this.beltMax = this.techs.belts3 ? 3 : this.techs.belts2 ? 2 : 1;
  }

  startResearch(key) {
    if (this.techs[key]) return false;
    if (!this.available(key)) {
      // queue the way there: nearest known neighbor first
      const path = this.techPath(key);
      if (!path) return false;
      this.queue = path.slice(1);
      key = path[0];
    } else this.queue = this.queue.filter(k => k !== key);
    if (this.research && this.research.key === key) return true;
    const left = this.leftovers || (this.leftovers = {});
    if (this.research) left[this.research.key] = this.research.paid;
    this.research = { key, paid: left[key] || {} };
    delete left[key];
    this.researchChanged();
    return true;
  }

  // cheapest chain of technologies leading to one
  techPath(key) {
    const best = {}, prev = {}, open = [];
    const price = (k) => Object.values(TECHS[k].cost).reduce((a, b) => a + b, 0) + 1;
    for (const k of Object.keys(TECHS)) if (this.available(k)) { best[k] = price(k); open.push(k); }
    while (open.length) {
      open.sort((a, b) => best[a] - best[b]);
      const k = open.shift();
      if (k === key) { const p = []; for (let q = k; q; q = prev[q]) p.unshift(q); return p; }
      for (const n of Object.keys(TECHS)) {
        if (this.techs[n] || !TECHS[n].near.includes(k)) continue;
        const c = best[k] + price(n);
        if (best[n] === undefined || c < best[n]) { best[n] = c; prev[n] = k; if (!open.includes(n)) open.push(n); }
      }
    }
    return null;
  }

  researchChanged() { for (const m of this.mapList) m.dirtyFlows = true; }

  learn(key) {
    this.techs[key] = true;
    this.applyTechs();
    this.emit('tech', { key });
    for (const e of this.index.values()) this.refresh(e);
    this.dirtyLinks = true;
    if (this.research && this.research.key === key) {
      this.research = null;
      while (this.queue.length) { const k = this.queue.shift(); if (!this.techs[k] && this.available(k)) { this.startResearch(k); break; } }
    }
    this.researchChanged();
  }

  unlockedMachine(type) { return this.known(MACHINES[type].tech); }
  unlockedRecipe(key) { return this.known(RECIPES[key].tech); }
  recipesFor(type) { return Object.keys(RECIPES).filter(k => RECIPES[k].at === type && this.unlockedRecipe(k)); }

  // ---------------- costs ----------------
  costOf(type, tier) {
    const c = {}, base = MACHINES[type].cost, T = TIERS[tier || 1];
    for (const k of Object.keys(base)) c[k] = base[k] * T.cost;
    if (tier >= 2) c.electronics = (c.electronics || 0) + 10 * (tier === 3 ? 10 : 1);
    if (tier >= 3) c.sc = (c.sc || 0) + 25;
    return c;
  }

  linkCost(type, len, vehicles, extra) {
    const L = LINKS[type], c = {};
    for (const k of Object.keys(L.costPer || {})) c[k] = (c[k] || 0) + Math.ceil(L.costPer[k] * len);
    for (const k of Object.keys(L.cost || {})) c[k] = (c[k] || 0) + L.cost[k];
    for (const k of Object.keys(extra || {})) c[k] = (c[k] || 0) + extra[k];
    for (const k of Object.keys(L.vehicle || {})) c[k] = (c[k] || 0) + L.vehicle[k] * vehicles;
    return c;
  }

  // ---------------- building ----------------
  land(mapId, x, y, instant) {
    const m = this.addMap(mapId);
    const e = this.place(mapId, m.def.hubType || 'hub', x, y, 0, { force: true });
    if (e.err) return e;
    m.hub = e;
    if (instant) this.finish(e);
    return e;
  }

  // Put down a building. It is built as soon as the goods for it are in stock.
  place(mapId, type, x, y, rot, opt) {
    opt = opt || {};
    const map = this.maps[mapId], d = MACHINES[type];
    const why = map.blocked(type, x, y, rot || 0, true);
    if (why) return { err: why };
    if (!opt.force && !this.unlockedMachine(type)) return { err: 'Not researched yet' };
    const [w, h] = map.size(type, rot || 0);
    x = map.grid.wrap(x, y);
    const moved = this.makeWay(map, { x, y, w, h });
    if (!moved) return { err: 'A line is in the way' };
    const e = {
      id: opt.id || this.nextId++, type, d, map, x, y, w, h, rot: rot || 0,
      tier: Math.min(opt.tier || 1, d.noTier ? 1 : 3), clock: opt.clock || 1, recipe: null, built: false, paid: {}, bt: 0,
      inb: {}, outb: {}, prog: 0, active: false, draw: 0, out: 0, speed: 0, util: 0, st: 'wait', why: '',
      ins: [], outs: [], rr: 0, rrItem: 0, mult: 1, cond: 1, fed: 1, flow: 0, lack: '', cooling: 1, net: null, on: opt.on !== false,
    };
    if (e.id >= this.nextId) this.nextId = e.id + 1;
    e.u = map.middle(e);
    if (d.slots) { e.slots = opt.slots ? opt.slots.map(s => ({ item: s.item, mode: s.mode, n: 0 })) : []; }
    if (d.fuel1 && !e.slots.length) e.slots.push({ item: d.fuel1, mode: 'request', n: 0 });
    if (d.slots || type === 'hub') { e.no = opt.no || 1 + [...map.ents.values()].filter(o => o.type === type).reduce((n, o) => Math.max(n, o.no || 0), 0); e.name = opt.name || ''; e.transit = {}; e.coming = {}; e.away = 0; e.waits = {}; }
    const avail = this.recipesFor(type);
    if (avail.length) e.recipe = opt.recipe && avail.includes(opt.recipe) ? opt.recipe : (avail.includes(d.def) ? d.def : avail[0]);
    else if (opt.recipe && RECIPES[opt.recipe]) e.recipe = opt.recipe;
    if (opt.recipe) e.chosen = true;
    if (opt.data) e.data = Object.assign({}, opt.data);
    if (d.extract) { const yv = map.yieldAt(type, x, y, rot || 0); e.dig = yv.item; e.factor = yv.factor; }
    this.index.set(e.id, e);
    map.ents.set(e.id, e);
    map.setOcc(e, e.id);
    map.version++;
    this.refresh(e);
    if (this.opts.creative && !opt.force) this.finish(e);
    else map.queue.push(e.id);
    return e;
  }

  finish(e) {
    e.built = true;
    e.st = 'run';
    e.map.queue = e.map.queue.filter(i => i !== e.id);
    e.map.dirtyNets = true; e.map.dirtyBelts = true; e.map.version++;
    if (Transport.isNode(e)) this.dirtyLinks = true;
    this.emit('built', { map: e.map.id, x: e.x + e.w / 2, y: e.y + e.h / 2, ent: e.type });
  }

  // recompute everything that depends on recipe, tier, clock or technology
  refresh(e) {
    const d = e.d, T = TIERS[e.tier];
    e.rate = T.rate * e.clock;
    const r = e.recipe && RECIPES[e.recipe];
    e.r = r || null;
    e.fullDraw = Math.max(0, d.power) * T.power * Math.pow(e.clock, CLOCK_EXP) * (r ? r.power : 1) * this.param('power');
    if (d.stellar) e.fullDraw = Math.max(0, d.power) * e.rate;
    if (d.jet) { const v = Star.exhaust(this, e); e.fullDraw = Star.jetPower(d.jet.flow * e.rate, v) / 1000; }
    e.capIn = {}; e.capOut = {};
    if (d.burns) for (const k of d.burns) e.capIn[k] = Math.max(20, Math.ceil(d.jet.flow * e.rate * 4));
    if (r) {
      const per = e.rate / r.t;
      for (const k of Object.keys(r.in)) e.capIn[k] = Math.max(r.in[k] * 2, Math.ceil(per * r.in[k] * 3));
      for (const k of Object.keys(r.out)) e.capOut[k] = Math.max(r.out[k] * 2, Math.ceil(per * r.out[k] * 3));
    }
    if (d.also && e.dig) for (const k of Object.keys(d.also)) e.capOut[k] = Math.max(4, Math.ceil(d.rate * d.also[k] * e.factor * e.rate * 3));
    if (d.extract) e.capOut[e.dig] = Math.max(4, Math.ceil(d.rate * e.factor * e.rate * 3));
    if (d.fuel) for (const k of Object.keys(d.fuel)) e.capIn[k] = Math.max(4, Math.ceil(d.fuel[k] * e.rate * 60));
    if (d.takes) for (const k of Object.keys(d.takes)) e.capIn[k] = Math.max(d.takes[k] * 2, Math.ceil(d.takes[k] * e.rate * 4));
    if (d.lab) for (const k of ITEM_KEYS) if (!ITEMS[k].fluid) e.capIn[k] = 20 * T.rate;
    e.map.dirtyFlows = true;
  }

  flowsChanged(e) { e.map.dirtyFlows = true; }

  setRecipe(e, key) {
    if (e.recipe === key || !this.recipesFor(e.type).includes(key)) return;
    this.empty(e);
    e.recipe = key; e.chosen = true; e.prog = 0;
    this.refresh(e);
  }
  setClock(e, c) { e.clock = U.clamp(Math.round(c * 100) / 100, CLOCK_MIN, CLOCK_MAX); this.refresh(e); }

  // move a building's contents to the hub's stock
  empty(e) {
    const st = e.map.stock, m = e.mult;
    for (const b of [e.inb, e.outb]) for (const k of Object.keys(b)) { st[k] += b[k] * m; delete b[k]; }
    if (e.slots) for (const s of e.slots) { st[s.item] += s.n * m; s.n = 0; }
    if (e.data) { if (e.data.foil) { st.foil += e.data.foil * m; e.data.foil = 0; } if (e.data.ballast) { st[e.d.ballast] += e.data.ballast * m; e.data.ballast = 0; } }
    if (e.transit) for (const k of Object.keys(e.transit)) { st[k] += e.transit[k]; delete e.transit[k]; }
  }

  remove(id) {
    const e = this.ent(id);
    if (!e || e === e.map.hub) return false;
    const map = e.map;
    Fields.release(this, map, e);
    if (map.dirtyBelts) Belts.rebuild(this, map);
    for (const s of [...map.segs.values()]) if ((s.from && s.from.m === id) || (s.to && s.to.m === id)) this.removeSeg(map, s.id);
    for (const l of [...this.links.values()]) if (l.a === id || l.b === id) this.removeLink(l.id);
    this.empty(e);
    for (const k of Object.keys(e.paid)) map.stock[k] += e.paid[k];
    map.setOcc(e, 0);
    map.ents.delete(id); this.index.delete(id);
    map.queue = map.queue.filter(i => i !== id);
    map.dirtyNets = true; map.dirtyBelts = true; map.version++;
    if (Transport.isNode(e)) this.dirtyLinks = true;
    this.emit('removed', { map: map.id, x: e.x + e.w / 2, y: e.y + e.h / 2 });
    return true;
  }

  // ask for a higher (or lower) version of a building already standing
  upgrade(e, tier) {
    if (e.d.noTier || tier < 1 || tier > this.tierMax || e.type === 'pylon') return false;
    if (!e.built) {
      for (const k of Object.keys(e.paid)) { e.map.stock[k] += e.paid[k]; }
      e.paid = {}; e.tier = tier; this.refresh(e); return true;
    }
    this.cancelUpgrade(e);
    if (tier === e.tier) return true;
    if (this.opts.creative || tier < e.tier) {
      if (!this.opts.creative) {
        const a = this.costOf(e.type, e.tier), b = this.costOf(e.type, tier);
        for (const k of Object.keys(a)) { const q = a[k] - (b[k] || 0); if (q > 0) { e.map.stock[k] += q * e.mult; e.paid[k] -= q; } }
      }
      e.tier = tier; this.refresh(e); this.trim(e); e.map.version++; e.map.dirtyNets = true;
      return true;
    }
    e.upTo = tier; e.upPaid = {};
    e.map.queue.push(e.id);
    return true;
  }

  cancelUpgrade(e) {
    if (!e.upTo) return;
    for (const k of Object.keys(e.upPaid)) e.map.stock[k] += e.upPaid[k];
    e.upTo = 0; e.upPaid = null;
    e.map.queue = e.map.queue.filter(i => i !== e.id);
  }

  // goods above a lowered capacity go back to stock
  trim(e) {
    for (const [b, c] of [[e.inb, e.capIn], [e.outb, e.capOut]]) for (const k of Object.keys(b)) {
      const over = b[k] - (c[k] || 0);
      if (over > 0) { b[k] -= over; e.map.stock[k] += over * e.mult; }
    }
  }

  // ---------------- lines ----------------
  // goods a building sends out / takes in, as bit masks
  outMask(e) {
    if (!e) return 0;
    if (e.type === 'hub') return ALL_MASK;
    if (e.slots) return e.slots.reduce((m, s) => m | bit(s.item), 0);
    if (e.d.extract) return e.dig ? (e.d.also ? maskOf([e.dig].concat(Object.keys(e.d.also))) : bit(e.dig)) : 0;
    return e.r ? maskOf(Object.keys(e.r.out)) : 0;
  }

  inMask(e) {
    if (!e) return 0;
    if (e.type === 'hub') return ALL_MASK;
    if (e.slots) return (e.slots.length < this.slotCount(e) ? ALL_MASK : e.slots.reduce((m, s) => m | bit(s.item), 0));
    if (e.d.lab) return this.research ? maskOf(Object.keys(TECHS[this.research.key].cost)) & SOLID_MASK : SOLID_MASK;
    if (e.d.fuel) return maskOf(Object.keys(e.d.fuel));
    if (e.d.takes || e.d.burns) return maskOf(Object.keys(e.d.takes || {}).concat(e.d.burns || []));
    return e.r ? maskOf(Object.keys(e.r.in)) : 0;
  }

  // consumption rate per good, for machines with a fixed appetite
  needs(e) {
    const src = e.r ? e.r.in : e.d.takes;
    if (!src || e.d.burns) return null;
    const a = new Float64Array(ITEM_KEYS.length);
    for (const k of Object.keys(src)) a[ITEM_IX[k]] = src[k] * e.rate / (e.r ? e.r.t : 1);
    return a;
  }

  // Draw a line. ends: { m: id } a building, { x, y } a tile. The path is found
  // unless one is given. Returns { seg } or { err }.
  connect(mapId, from, to, opt) {
    opt = opt || {};
    const map = this.maps[mapId];
    const plan = this.planLine(map, from, to, opt);
    if (plan.err) return plan;
    const A = from.m ? this.ent(from.m) : null, B = to.m ? this.ent(to.m) : null;
    const kind = plan.kind;
    if (A && B) this.adapt(A, B, kind);
    else if (A && plan.toSeg) this.adaptDown(map, A, plan.toSeg, kind);
    const fj = plan.fromSeg ? Belts.junctionOn(this, map, from.x, from.y, kind) : null;
    const tj = plan.toSeg ? Belts.junctionOn(this, map, to.x, to.y, kind) : null;
    const tier = Math.min(opt.tier || 1, this.opts.creative ? 3 : this.beltMax);
    const s = new Seg(this.nextId++, kind, tier, plan.path, A ? { m: A.id } : fj ? { j: fj.id } : null, B ? { m: B.id } : tj ? { j: tj.id } : null);
    Belts.attach(this, map, s);
    if (this.opts.creative) { s.built = true; s.paid = 1; } else map.queue.push(s.id);
    let out = s;
    if (fj) { const q = Belts.tidy(this, map, fj.id); if (q) out = q; }
    if (tj) { const q = Belts.tidy(this, map, tj.id); if (q && map.juncs.has(tj.id) === false) out = q; }
    return { seg: out };
  }

  // work out kind and path without building anything (also used for the preview)
  planLine(map, from, to, opt) {
    opt = opt || {};
    for (const q of [from, to]) if (!q.m && map.inb(q.x, q.y)) q.x = map.grid.wrap(q.x, q.y);
    const A = from.m ? this.ent(from.m) : null, B = to.m ? this.ent(to.m) : null;
    if (A && A === B) return { err: 'Drag to another building' };
    if (A && !this.outMask(A)) return { err: `${A.d.name} has nothing to send` };
    if (B && !this.inMask(B) && !this.recipesFor(B.type).length) return { err: `${B.d.name} takes no goods` };
    const pick = opt.kind || null;
    let fromSeg = A ? null : Belts.segAt(map, from.x, from.y, pick), toSeg = B ? null : Belts.segAt(map, to.x, to.y, pick);
    let kind = pick;
    if (!kind) kind = fromSeg ? fromSeg.kind : A ? this.chooseKind(A, B, toSeg) : toSeg ? toSeg.kind : 'belt';
    if (fromSeg && fromSeg.kind !== kind) fromSeg = null;
    if (toSeg && toSeg.kind !== kind) toSeg = Belts.segAt(map, to.x, to.y, kind);
    if ((A && A.fid) || (B && B.fid) || (fromSeg && fromSeg.fid) || (toSeg && toSeg.fid)) return { err: 'This block has copies. Goods come and go through its station' };
    if (fromSeg && toSeg && fromSeg === toSeg && !(fromSeg.to === null)) return { err: 'That would feed the line into itself' };
    if (B) {
      const o = A ? this.outMask(A) : fromSeg ? fromSeg.carries : 0, km = kind === 'pipe' ? FLUID_MASK : SOLID_MASK;
      if (o && !(o & this.inMask(B) & km) && !this.recipeUsing(B, o & km)) {
        const what = ITEM_KEYS.find(k => o & km & bit(k)) || ITEM_KEYS.find(k => o & bit(k));
        return { err: `${B.d.name} has no use for ${ITEMS[what].name.toLowerCase()}` };
      }
    }
    if (A && B && this.touching(A, B)) return { path: [], kind, fromSeg, toSeg };
    if (!A && !B && from.x === to.x && from.y === to.y) return { err: 'Drag to draw a line' };
    const open = (t) => [[t.x, t.y]];
    const src = A ? map.ring(A) : open(from), dst = B ? map.ring(B) : open(to);
    const path = map.route(src, dst, { blockRect: opt.blockRect });
    if (!path) return { err: 'No way through' };
    if (path.length < 2 && !A && !B) return { err: 'Too short' };
    return { path, kind, fromSeg, toSeg };
  }

  touching(a, b) {
    return a.map.ring(a).some(t => a.map.inside(b, t[0], t[1]));
  }

  // belt or pipe? whichever carries something the target still lacks
  chooseKind(A, B, toSeg) {
    const o = this.outMask(A);
    if (toSeg) return toSeg.kind;
    if (!B) return A.type === 'hub' || (o & SOLID_MASK) ? 'belt' : 'pipe';
    let m = o & this.inMask(B);
    if (A.slots && this.isMaker(B)) m = this.inMask(B); // a station can be told to fetch it
    if (!m) { const r = this.recipeUsing(B, o); if (r) m = o & maskOf(Object.keys(RECIPES[r].in)); else m = o; }
    const has = (kind) => [...B.map.segs.values()].some(s => s.to && s.to.m === B.id && s.kind === kind && s.from && s.from.m === A.id);
    if ((m & SOLID_MASK) && (m & FLUID_MASK) && has('belt')) return 'pipe';
    return m & SOLID_MASK ? 'belt' : 'pipe';
  }

  isMaker(e) { return !!(e.r || e.d.burns || e.d.takes || e.d.fuel || e.d.lab); }

  // a recipe of e that uses any of these goods, if it has not been set by hand
  recipeUsing(e, mask) {
    if (e.chosen || !e.r) return null;
    return this.recipesFor(e.type).find(k => maskOf(Object.keys(RECIPES[k].in)) & mask) || null;
  }

  // set recipes and station slots to suit a new connection
  adapt(A, B, kind) {
    const km = kind === 'pipe' ? FLUID_MASK : SOLID_MASK;
    if (B.r && !(this.outMask(A) & this.inMask(B) & km) && !A.slots) {
      const r = this.recipeUsing(B, this.outMask(A) & km);
      if (r) { this.empty(B); B.recipe = r; this.refresh(B); }
    }
    if (B.slots && !A.slots && A.type !== 'hub') for (const k of ITEM_KEYS) if (this.outMask(A) & bit(k) & km) Transport.ensureSlot(this, B, k, 'supply');
    if (A.slots && this.isMaker(B)) for (const k of ITEM_KEYS) if (this.inMask(B) & bit(k) & km) Transport.ensureSlot(this, A, k, 'request');
  }

  adaptDown(map, A, seg, kind) {
    if (map.dirtyBelts) Belts.rebuild(this, map);
    const km = kind === 'pipe' ? FLUID_MASK : SOLID_MASK;
    if (seg.target && seg.target.slots && !A.slots) for (const k of ITEM_KEYS) if (this.outMask(A) & bit(k) & km) Transport.ensureSlot(this, seg.target, k, 'supply');
    if (A.slots) for (const k of ITEM_KEYS) if (seg.wants & bit(k) && seg.wants !== km) Transport.ensureSlot(this, A, k, 'request');
  }

  removeSeg(map, id) {
    const s = map.segs.get(id);
    if (!s) return false;
    Fields.release(this, map, s);
    Belts.clear(map, s);
    this.refundSeg(map, s);
    Belts.detach(this, map, s);
    map.queue = map.queue.filter(i => i !== id);
    for (const end of [s.from, s.to]) if (end && end.j) Belts.tidy(this, map, end.j);
    return true;
  }

  // lines record the share of their cost already paid, 0 to 1
  refundSeg(map, s) {
    if (this.opts.creative) return;
    const c = s.cost(), f = s.built ? 1 : s.paid;
    for (const k of Object.keys(c)) map.stock[k] += c[k] * f * s.mult;
    if (s.upTo) Fields.giveBack(this, map, s);
  }

  upgradeSeg(map, s, tier) {
    if (tier > this.beltMax || s.tier === tier || s.upTo) return false;
    const items = s.items();
    if (this.opts.creative || !s.built) { this.refundSeg(map, s); s.tier = tier; s.paid = 0; map.version++; return true; }
    if (tier < s.tier) {
      this.refundSeg(map, s);
      Belts.clear(map, s);
      s.tier = tier; s.built = false; s.paid = 0; map.queue.push(s.id); map.version++;
      return true;
    }
    s.load(items);
    s.upTo = tier; s.upPaid = 0;
    if (!map.queue.includes(s.id)) map.queue.push(s.id);
    return true;
  }

  // reroute lines around a new building; false if one cannot be moved
  makeWay(map, rect) {
    const inside = (x, y) => map.inside(rect, x, y);
    let any = false;
    for (let j = rect.y; j < rect.y + rect.h && !any; j++) for (let i = rect.x; i < rect.x + rect.w; i++) if (map.lines[map.ix(i, j)]) { any = true; break; }
    if (!any) return true;
    for (const j of map.juncs.values()) if (inside(j.x, j.y)) return false;
    for (const l of this.links.values()) if (l.path && l.ma === map.id && l.path.some(p => inside(p[0], p[1]))) return false;
    const jobs = [];
    for (const s of map.segs.values()) {
      if (!s.path.some(p => inside(p[0], p[1]))) continue;
      if (s.fid) return false;
      const end = (q, t) => q ? (q.m ? map.ring(map.ents.get(q.m)) : [[map.juncs.get(q.j).x, map.juncs.get(q.j).y]]) : [t];
      if ((!s.from && inside(s.path[0][0], s.path[0][1])) || (!s.to && inside(...s.path[s.path.length - 1]))) return false;
      const path = map.route(end(s.from, s.path[0]), end(s.to, s.path[s.path.length - 1]), { blockRect: rect });
      if (!path) return false;
      jobs.push([s, path]);
    }
    for (const [s, path] of jobs) {
      const items = s.items(), L = s.len;
      const paid = this.opts.creative ? null : s.cost();
      Belts.detach(this, map, s);
      s.path = path; s.gap = null;
      Belts.attach(this, map, s);
      const keep = items.map(i => [i[0] * s.len / L, i[1], i[2]]);
      s.load(keep);
      // anything a shorter line cannot hold goes back to stock
      let lost = items.slice(s.n);
      for (const [, t, c] of lost) map.stock[ITEM_KEYS[t]] += c;
      if (paid && s.built) { const now = s.cost(); for (const k of Object.keys(now)) map.stock[k] += paid[k] - now[k]; }
    }
    return true;
  }

  // ---------------- long-distance links ----------------
  planLink(type, a, b) {
    const L = LINKS[type];
    if (!a || !b || a === b) return { err: 'Connect two stations' };
    if (!Transport.isNode(a) || !Transport.isNode(b)) return { err: 'Both ends must be stations' };
    if (!this.known(L.tech)) return { err: 'Not researched yet' };
    if (type !== 'train') return this.planHop(type, L, a, b);
    if (a.map !== b.map) return { err: 'A train stays on one world' };
    const path = a.map.route(a.map.ring(a), a.map.ring(b), { diag: true, turn: 0.9, limit: 400000 });
    if (!path) return { err: 'No way through' };
    let len = 0;
    for (let i = 1; i < path.length; i++) len += path[i][1] !== path[i - 1][1] && path[i][0] !== path[i - 1][0] && !a.map.grid.adjacent(path[i - 1], path[i]) ? 1.414 : 1;
    return { path, len: Math.max(1, len), time: Math.max(1.5, len / (L.speed * this.param('trainSpeed'))) };
  }

  // links that leave the map
  planHop(type, L, a, b) {
    if (L.from && !L.from.includes(a.type)) return { err: `Starts at a ${MACHINES[L.from[0]].name.toLowerCase()}` };
    if (L.to && !L.to.includes(b.type)) return { err: `Ends at a ${MACHINES[L.to[0]].name.toLowerCase()}` };
    if (a.map === b.map) return { err: 'Choose a station on another world or in orbit' };
    const A = a.map.def, B = b.map.def, same = A.body === B.body;
    const hop = this.hop(A.body, B.body), out = { len: 1, time: (L.base + hop * (L.slow || 1)) / this.param('speed_' + type) };
    if (type === 'elevator') {
      if (!same || B.kind !== 'orbit') return { err: `The cable ends in ${A.name} orbit` };
      if (!A.cable) return { err: 'No cable can stand on this world' };
      if (A.cableTech && !this.known(A.cableTech)) return { err: `Needs ${TECHS[A.cableTech].name.toLowerCase()}` };
      if ([...this.links.values()].some(l => l.type === 'elevator' && l.a === a.id)) return { err: 'This base already holds a cable' };
      out.extra = { composites: A.cable };
    }
    if (L.to && type === 'driver' && B.kind === 'surface') return { err: 'Ends at a catcher in space' };
    if (L.space && (A.kind === 'surface' || B.kind === 'surface')) return { err: `${L.name}s stay in space` };
    if (L.apart && same) return { err: 'A cycler runs between two different planets' };
    if (L.fuel) {
      const land = B.kind === 'surface' ? B.fuel * (B.air ? 0.5 : 1) : 1;
      out.fuel = type === 'tug' ? Math.ceil(2 + hop * 0.4) : Math.ceil((A.fuel + land + (same ? 0 : 3 + hop * 0.6)) * this.param('fuel'));
    }
    return out;
  }

  // travel seconds between two bodies
  hop(p, q) {
    if (p === q) return 0;
    const at = (k) => k === 'sun' ? 0.1 : BODIES[k].parent ? BODIES[BODIES[k].parent].a : BODIES[k].a;
    return Math.max(1.5, 10 * Math.sqrt(Math.abs(at(p) - at(q))));
  }

  // propellant for a round trip is loaded where the route starts
  burnFuel(l, here) {
    if (here !== l.ea || !l.fuel) return true;
    const need = Math.ceil(l.fuel * Math.pow(TIERS[here.tier].rate, 0.8)), s = Transport.slot(here, 'propellant');
    if (this.opts.creative) return true;
    if (!s || s.n * here.mult < need) return false;
    s.n -= need / here.mult; this.tally('propellant', 0, need);
    return true;
  }

  addLink(type, aId, bId, opt) {
    opt = opt || {};
    const a = this.ent(aId), b = this.ent(bId);
    const p = opt.time ? opt : this.planLink(type, a, b);
    if (p.err) return p;
    const l = { id: opt.id || this.nextId++, type, a: aId, b: bId, ma: a.map.id, mb: b.map.id, path: p.path || null, len: p.len, time: p.time,
      veh: [], pk: [], fuel: p.fuel || 0, extra: p.extra || null, n: opt.n || 1, prio: opt.prio || 0, built: false, paid: {}, moved: 0, flow: 0, why: '', ea: a, eb: b };
    if (l.id >= this.nextId) this.nextId = l.id + 1;
    if (l.path && l.ma === l.mb) for (const [x, y] of l.path) a.map.lines[a.map.ix(x, y)]++;
    this.links.set(l.id, l);
    if (this.opts.creative) this.finishLink(l); else a.map.queue.push(l.id);
    a.map.version++;
    return { link: l };
  }

  finishLink(l) {
    l.built = true;
    while (!LINKS[l.type].stream && l.veh.length < l.n) l.veh.push({ at: l.veh.length % 2, move: false, t: -(l.veh.length * l.time / l.n), sum: 0, cargo: {} });
    this.dirtyLinks = true;
    this.emit('link', { link: l.id });
  }

  // vehicles are bought one at a time and refunded when removed
  setVehicles(l, n) {
    n = U.clamp(n, 1, 12);
    const map = this.maps[l.ma], c = LINKS[l.type].vehicle || {};
    while (l.n < n) {
      if (l.built && !this.opts.creative) {
        for (const k of Object.keys(c)) if (map.stock[k] < c[k]) return `Needs ${U.list(c)}`;
        for (const k of Object.keys(c)) { map.stock[k] -= c[k]; l.paid[k] = (l.paid[k] || 0) + c[k]; }
      }
      l.n++;
      if (l.built) this.finishLink(l);
    }
    while (l.n > n) {
      l.n--;
      if (l.built) {
        this.scrapVehicle(l, l.veh.pop());
        if (!this.opts.creative) for (const k of Object.keys(c)) { map.stock[k] += c[k]; l.paid[k] -= c[k]; }
      }
    }
    return null;
  }

  scrapVehicle(l, v) {
    const b = v.move ? (v.at ? l.ea : l.eb) : (v.at ? l.ea : l.eb);
    for (const k of Object.keys(v.cargo)) {
      if (b && b.coming) b.coming[k] = Math.max(0, (b.coming[k] || 0) - v.cargo[k]);
      this.maps[l.ma].stock[k] += v.cargo[k];
    }
    v.cargo = {};
  }

  removeLink(id) {
    const l = this.links.get(id);
    if (!l) return false;
    const map = this.maps[l.ma];
    for (const v of l.veh) this.scrapVehicle(l, v);
    for (const p of l.pk) this.scrapVehicle(l, { move: true, at: p.back ? 1 : 0, cargo: p.cargo });
    l.pk = [];
    for (const k of Object.keys(l.paid)) map.stock[k] += l.paid[k];
    if (l.path && l.ma === l.mb) for (const [x, y] of l.path) map.lines[map.ix(x, y)]--;
    this.links.delete(id);
    map.queue = map.queue.filter(i => i !== id);
    this.dirtyLinks = true; map.version++;
    return true;
  }

  slotCount(e) { return e.d.slots + (e.tier - 1) * 2; }
  hubCap(map) { return map.hub ? map.hub.d.store * TIERS[map.hub.tier].rate : 0; }
  // belts and drones leave this much in the hub, so building and research never starve
  hubReserve(map) { return HUB_RESERVE[map.hub ? map.hub.tier : 1]; }
  droneRange(e) { return e.d.range * this.param('droneRange'); }
  droneCount(e) { return e.d.drones; }
  // small loads leave at once only after a short wait for more
  waitFor(a, t, cap) {
    const w = a.waits[t];
    if (w === undefined) { a.waits[t] = this.tickNo; return cap; }
    if (this.tickNo - w > 30) { delete a.waits[t]; return 1; }
    return cap;
  }

  // ---------------- goods in and out of buildings ----------------
  accept(e, k, c) {
    if (e.type === 'hub') {
      const room = Math.floor(this.hubCap(e.map) - e.map.stock[k]);
      const q = Math.min(c, room);
      if (q <= 0) return 0;
      e.map.stock[k] += q;
      return q;
    }
    if (e.slots) {
      const s = Transport.ensureSlot(this, e, k, 'supply');
      if (!s) return 0;
      const q = Math.min(c, Math.floor(Transport.slotCap(e) - s.n));
      if (q <= 0) return 0;
      s.n += q;
      return q;
    }
    const cap = e.capIn[k];
    if (!cap) return 0;
    const have = e.inb[k] || 0, q = Math.min(c, Math.floor(cap - have));
    if (q <= 0) return 0;
    e.inb[k] = have + q;
    return q;
  }

  // goods of type k that e can hand to a belt now
  onHand(e, k) {
    if (e.type === 'hub') return Math.floor(e.map.stock[k] - this.hubReserve(e.map));
    if (e.slots) { const s = Transport.slot(e, k); return s ? Math.floor(s.n) : 0; }
    return Math.floor(e.outb[k] || 0);
  }
  withdraw(e, k, q) {
    if (e.type === 'hub') e.map.stock[k] -= q;
    else if (e.slots) Transport.slot(e, k).n -= q;
    else e.outb[k] -= q;
  }

  // hand goods to the lines leading out
  feed(e) {
    const n = e.outs.length;
    if (!n) return;
    let idle = 0;
    for (let guard = 0; idle < n && guard < 64; guard++) {
      const s = e.outs[e.rr % n];
      e.rr = (e.rr + 1) % n;
      if (this.feedOne(e, s)) idle = 0; else idle++;
    }
  }

  feedOne(e, s) {
    if (!s.built || !s.wants) return false;
    const N = ITEM_KEYS.length, over = s.spec().speed * TICK;
    const st = s.rt || 0;
    for (let i = 0; i < N; i++) {
      const t = (st + i) % N;
      if (!s.mayEnter(t)) continue;
      const have = this.onHand(e, ITEM_KEYS[t]);
      if (have < 1) continue;
      const q = s.push(t, have, over);
      if (!q) return false;
      this.withdraw(e, ITEM_KEYS[t], q);
      s.rt = (t + 1) % N;
      return true;
    }
    return false;
  }

  // ---------------- production ----------------
  tally(k, made, used) {
    const a = this.acc[k];
    a[0] += made; a[1] += used;
    this.total[k] += made; this.used[k] += used;
  }

  generation(e) {
    const d = e.d, T = TIERS[e.tier].rate;
    if (!e.on) return 0;
    let p = -d.power * T;
    if (d.sun) p *= e.map.def.sun;
    if (d.param) p *= this.param(d.param);
    if (d.beam) p *= this.star.beamShare;
    if (d.swarm) p *= this.star.starShare;
    if (d.wear) p *= e.cond;
    if (d.heat) p *= e.cooling;
    if (d.fuel) {
      const u = e.net ? e.net.used : 0;
      for (const k of Object.keys(d.fuel)) {
        if (!((e.inb[k] || 0) > 0)) { e.st = 'noinput'; e.why = k; return 0; }
        const q = Math.min(e.inb[k], d.fuel[k] * T * u * TICK);
        e.inb[k] -= q; this.tally(k, 0, q * e.mult);
      }
      e.st = 'run'; e.why = '';
    }
    return p;
  }

  runMachine(e) {
    const d = e.d;
    e.draw = 0;
    if (!e.on) { e.st = 'off'; e.speed = 0; return; }
    const sat = e.net ? (d.stellar ? e.net.satBig : e.net.sat) : 0;
    const speed = d.power > 0 ? sat * e.cooling : 1;
    e.speed = speed;
    if (d.wear) this.service(e);
    if (d.jet) { this.runJet(e, speed); return; }
    if (d.mirror) { this.runMirror(e); return; }
    if (e.d.extract) this.runMine(e, d.wear ? speed * e.cond : speed);
    else if (e.r) this.runRecipe(e, speed);
    else if (d.lab) this.runLab(e, speed);
    else if (d.replicate) { e.active = Fields.busy(e.map); e.st = e.active ? 'run' : 'idle'; e.why = ''; }
    else if (e.slots || e.type === 'hub') { e.draw = d.power > 1000 && this.tickNo - (e.busy || -99) > 20 ? e.fullDraw * IDLE_POWER : e.fullDraw; e.active = true; e.st = speed < 0.1 && d.power > 0 ? 'nopower' : 'run'; }
    if (d.power > 0) {
      if (!e.slots) e.draw = e.active ? e.fullDraw : e.fullDraw * IDLE_POWER;
      if (!e.net && e.st !== 'norecipe') { e.st = 'nopower'; e.why = 'net'; } else if (e.st === 'run' && sat < 0.02) { e.st = 'nopower'; e.why = ''; }
    }
    e.util += ((e.active ? speed : 0) - e.util) * 0.03;
  }

  runMine(e, speed) {
    const k = e.dig;
    if (!k) { e.active = false; e.st = 'norecipe'; return; }
    const have = e.outb[k] || 0, cap = e.capOut[k], also = e.d.also;
    // a scoop lets go of whatever has nowhere to go, as long as something sells
    let room = have < cap;
    if (also && !room) for (const j in also) if ((e.outb[j] || 0) < e.capOut[j]) room = true;
    if (!room) { e.active = false; e.st = 'blocked'; e.why = k; return; }
    e.active = true; e.st = 'run'; e.why = '';
    e.prog += e.d.rate * e.factor * e.rate * speed * (e.d.stellar ? 1 : this.param('mining')) * TICK;
    if (also) {
      const n = Math.floor(e.prog);
      if (n <= 0) return;
      e.prog -= n;
      const q = Math.min(n, Math.max(0, cap - have)); e.outb[k] = have + q; this.tally(k, q * e.mult, 0);
      for (const j in also) { const h = e.outb[j] || 0, p = Math.min(n * also[j], Math.max(0, e.capOut[j] - h)); e.outb[j] = h + p; this.tally(j, p * e.mult, 0); }
      return;
    }
    const n = Math.min(Math.floor(e.prog), Math.ceil(cap - have));
    if (n > 0) { e.prog -= n; if (e.prog > 1) e.prog = 1; e.outb[k] = have + n; this.tally(k, n * e.mult, 0); }
  }

  runRecipe(e, speed) {
    const r = e.r;
    let n = Infinity;
    for (const k in r.in) { const a = Math.floor((e.inb[k] || 0) / r.in[k]); if (a < n) { n = a; if (!a) { e.active = false; e.st = 'noinput'; e.why = k; return; } } }
    // a separator lets surplus gas go, as long as something it makes still has room
    let room = r.vent ? 0 : 1;
    if (r.vent) for (const k in r.out) if (e.capOut[k] - (e.outb[k] || 0) >= r.out[k]) room = 1; else e.why = k;
    if (!room) { e.active = false; e.st = 'blocked'; return; }
    if (!r.vent) for (const k in r.out) {
      const a = Math.floor((e.capOut[k] - (e.outb[k] || 0)) / r.out[k]);
      if (a < n) { n = a; if (a <= 0) { e.active = false; e.st = 'blocked'; e.why = k; return; } }
    }
    e.active = true; e.st = 'run'; e.why = '';
    e.prog += e.rate / r.t * speed * TICK;
    const c = Math.min(Math.floor(e.prog), n);
    if (c <= 0) return;
    e.prog -= c; if (e.prog > 1) e.prog = 1;
    for (const k in r.in) { e.inb[k] -= r.in[k] * c; this.tally(k, 0, r.in[k] * c * e.mult); }
    if (r.launch) { const n = r.launch * c * e.mult; this.star.swarm += n; this.star.launched += n; }
    for (const k in r.out) {
      let q = r.out[k] * c;
      if (r.vent) q = Math.min(q, Math.max(0, e.capOut[k] - (e.outb[k] || 0)));
      e.outb[k] = (e.outb[k] || 0) + q; this.tally(k, q * e.mult, 0);
    }
  }

  // engines wear out unless the hub at the Sun has replacement goods
  service(e) {
    const st = e.map.stock, m = TIERS[e.tier].cost * TICK * e.mult;
    let got = 1, short = '';
    for (const k in e.d.wear) { const n = e.d.wear[k] * m; if (st[k] < n) { got = 0; short = k; } }
    if (got) for (const k in e.d.wear) { const n = e.d.wear[k] * m; st[k] -= n; this.tally(k, 0, n); }
    e.fed += (got - e.fed) * 0.02;
    e.lack = short;
    e.cond += (got - e.cond) * TICK * YEARS_PER_SEC / STAR.WEAR_TIME;
  }

  runJet(e, speed) {
    let want = e.d.jet.flow * e.rate;
    const full = want;
    if (e.d.ballast) want = Math.min(want, this.ballast(e));
    let have = 0;
    for (const k of e.d.burns) have += e.inb[k] || 0;
    const could = Math.min(want, have / TICK), flow = could * speed * e.cond;
    e.draw = could > 0 ? e.fullDraw * could / full : 0;
    e.active = could > 0;
    let q = flow * TICK;
    for (const k of e.d.burns) { const t = Math.min(q, e.inb[k] || 0); if (t > 0) { e.inb[k] -= t; q -= t; this.tally(k, 0, t * e.mult); } }
    e.flow += (flow - e.flow) * 0.2;
    e.st = could <= 0 ? 'noinput' : speed < 0.02 ? 'nopower' : e.cond < 0.9 && e.lack ? 'worn' : 'run';
    if (want <= 0) e.st = 'noinput';
    e.why = want <= 0 ? e.d.ballast : e.st === 'noinput' ? 'plasma' : e.st === 'worn' ? e.lack : e.st === 'nopower' && !e.net ? 'net' : '';
    e.util += (flow / full - e.util) * 0.03;
  }

  // a tug can only pull as hard as its own gravity holds the Sun. Returns the
  // most plasma it may throw each second, and takes on more ballast.
  ballast(e) {
    const D = e.data || (e.data = {}), k = e.d.ballast, v = Star.exhaust(this, e);
    const need = Star.ballastFor(Star.jetForce(e.d.jet.flow * e.rate, v) * e.d.share);
    D.ballast = D.ballast || 0;
    const q = Math.min(e.d.takes[k] * e.rate * TICK, e.inb[k] || 0, Math.max(0, need - D.ballast));
    if (q > 0) { D.ballast += q; e.inb[k] -= q; }
    return e.d.jet.flow * e.rate * Math.min(1, D.ballast / need);
  }

  runMirror(e) {
    const D = e.data || (e.data = { foil: 0 }), cap = e.d.mirror * TIERS[e.tier].rate, m = e.d.takes.foil * e.rate * TICK;
    const old = D.foil * TICK * YEARS_PER_SEC / STAR.FOIL_LIFE;
    D.foil -= old; this.tally('foil', 0, old * e.mult);
    const q = Math.min(m, e.inb.foil || 0, Math.max(0, cap - D.foil));
    if (q > 0) { e.inb.foil -= q; D.foil += q; }
    e.active = q > 0; e.st = D.foil >= cap * 0.99 ? 'run' : q > 0 ? 'run' : 'noinput'; e.why = e.st === 'noinput' ? 'foil' : '';
    e.util += ((D.foil / cap) - e.util) * 0.03;
  }

  runLab(e, speed) {
    const R = this.research;
    if (!R || this.frozen) { e.active = false; e.st = 'idle'; e.why = ''; return; }
    const cost = TECHS[R.key].cost;
    e.prog += e.rate * e.d.lab * speed * this.param('labs') * TICK * e.mult;
    let n = Math.floor(e.prog);
    if (e.active && n < 1) return;
    let got = 0, short = '';
    const st = e.map.stock, keep = RESEARCH_RESERVE;
    while (n > 0) {
      // work on whichever good is furthest behind
      let best = null, bf = 2;
      for (const k in cost) {
        const left = cost[k] - (R.paid[k] || 0);
        if (left <= 0) continue;
        if ((e.inb[k] || 0) * e.mult < 1 && st[k] < keep + 1) { short = k; continue; }
        const f = (R.paid[k] || 0) / cost[k];
        if (f < bf) { bf = f; best = k; }
      }
      if (!best) break;
      let q = Math.min(n, cost[best] - (R.paid[best] || 0), Math.max(1, Math.ceil(n / 4)));
      if ((e.inb[best] || 0) * e.mult >= 1) { q = Math.min(q, Math.floor(e.inb[best] * e.mult)); e.inb[best] -= q / e.mult; } else { q = Math.min(q, Math.floor(st[best] - keep)); st[best] -= q; }
      R.paid[best] = (R.paid[best] || 0) + q;
      this.tally(best, 0, q);
      n -= q; got += q; e.prog -= q;
    }
    if (e.prog > 1) e.prog = 1;
    e.active = got > 0;
    e.st = got ? 'run' : 'noinput'; e.why = got ? '' : short;
    let all = true;
    for (const k in cost) if ((R.paid[k] || 0) < cost[k]) { all = false; break; }
    if (all) this.learn(R.key);
  }

  // ---------------- construction ----------------
  pay(map, cost, paid) {
    let done = true;
    for (const k of Object.keys(cost)) {
      const left = cost[k] - (paid[k] || 0);
      if (left <= 1e-9) continue;
      const q = Math.min(left, Math.max(0, map.stock[k]));
      if (q > 0) { map.stock[k] -= q; paid[k] = (paid[k] || 0) + q; }
      if (q < left - 1e-9) { done = false; map.missing[k] = (map.missing[k] || 0) + left - q; }
    }
    return done;
  }

  construct(map) {
    map.missing = {};
    if (this.frozen) return;
    if (!map.queue.length) { map.buildBank = 0; return; }
    if (!map.hub || !map.hub.built) return;
    map.buildBank = Math.min(3, map.buildBank + BUILD_SPEED * this.param('build') * TICK);
    const q = map.queue.slice(0, 300);
    for (const id of q) {
      if (map.buildBank <= 0) break;
      const e = map.ents.get(id);
      if (e) {
        if (!e.built) {
          if (!this.pay(map, this.costOf(e.type, e.tier), e.paid)) continue;
          map.buildBank -= 1;
          this.finish(e);
        } else if (e.upTo) {
          const a = this.costOf(e.type, e.tier), b = this.costOf(e.type, e.upTo), c = {};
          for (const k of Object.keys(b)) if (b[k] > (a[k] || 0)) c[k] = (b[k] - (a[k] || 0)) * e.mult;
          if (!this.pay(map, c, e.upPaid)) continue;
          for (const k of Object.keys(c)) e.paid[k] = (e.paid[k] || 0) + c[k] / e.mult;
          map.buildBank -= 1;
          e.tier = e.upTo; e.upTo = 0; e.upPaid = null;
          this.refresh(e); this.finish(e);
        } else map.queue = map.queue.filter(i => i !== id);
        continue;
      }
      const s = map.segs.get(id);
      if (s) {
        if (s.built && !s.upTo) { map.queue = map.queue.filter(i => i !== id); continue; }
        if (s.upTo) { this.upgradeLine(map, s, id); continue; }
        const c = this.times(s.cost(), s.mult);
        if (this.payShare(map, c, s, 'paid')) this.lineDone(map, s, id);
        continue;
      }
      const l = this.links.get(id);
      if (l) {
        if (this.pay(map, this.linkCost(l.type, l.len, l.n, l.extra), l.paid)) {
          map.buildBank -= 1;
          map.queue = map.queue.filter(i => i !== id);
          this.finishLink(l);
        }
        continue;
      }
      map.queue = map.queue.filter(i => i !== id);
    }
  }

  // lines are paid for in proportion, so a half-paid line refunds exactly
  payShare(map, cost, s, field) {
    let f = 1 - (s[field] || 0);
    for (const k of Object.keys(cost)) if (cost[k] > 0) f = Math.min(f, Math.max(0, map.stock[k]) / cost[k]);
    if (f > 0) {
      for (const k of Object.keys(cost)) if (cost[k] > 0) map.stock[k] -= cost[k] * f;
      s[field] = (s[field] || 0) + f;
    }
    if (s[field] >= 1 - 1e-9) return true;
    for (const k of Object.keys(cost)) if (cost[k] > 0) map.missing[k] = (map.missing[k] || 0) + cost[k] * (1 - s[field]);
    return false;
  }

  times(c, n) { if (n === 1) return c; const o = {}; for (const k of Object.keys(c)) o[k] = c[k] * n; return o; }

  // what changes hands when a line gets better, for one copy of it
  upgradeGap(s) {
    const old = s.cost(), t = s.tier;
    s.tier = s.upTo; const next = s.cost(); s.tier = t;
    const extra = {}, back = {};
    for (const k of new Set([...Object.keys(old), ...Object.keys(next)])) {
      const d = (next[k] || 0) - (old[k] || 0);
      if (d > 0) extra[k] = d; else if (d < 0) back[k] = -d;
    }
    return { extra, back };
  }

  // pay only the difference, and hand back goods the better line does not use
  upgradeLine(map, s, id) {
    const { extra, back } = this.upgradeGap(s);
    if (!this.payShare(map, this.times(extra, s.mult), s, 'upPaid')) return;
    for (const k of Object.keys(back)) map.stock[k] += back[k] * s.mult;
    s.tier = s.upTo; s.upTo = 0;
    this.lineDone(map, s, id);
  }

  lineDone(map, s, id) {
    map.buildBank -= 0.25;
    s.built = true; s.paid = 1; s.upPaid = 0;
    map.queue = map.queue.filter(i => i !== id);
    map.dirtyBelts = true; map.version++;
    for (const end of [s.from, s.to]) if (end && end.j) Belts.tidy(this, map, end.j);
    this.emit('line', { map: map.id, seg: s.id });
  }

  trickle(map) {
    if (!map.hub || !map.hub.built) return;
    for (const k of Object.keys(HUB_TRICKLE)) {
      const [floor, rate] = HUB_TRICKLE[k];
      if (map.stock[k] < floor) { map.stock[k] += rate * TICK; this.tally(k, rate * TICK, 0); }
    }
  }

  // ---------------- new sites ----------------
  // Which site could send a hub: one with a launch pad and the goods in stock.
  sender() {
    let best = null;
    for (const m of this.mapList) {
      if (!m.hub || !m.list.some(e => e.type === 'pad' && e.built)) continue;
      const miss = {};
      for (const k of Object.keys(SITE_KIT.cost)) if (m.stock[k] < SITE_KIT.cost[k]) miss[k] = SITE_KIT.cost[k] - Math.floor(m.stock[k]);
      const short = Object.values(miss).reduce((a, b) => a + b, 0);
      if (!best || short < best.short) best = { map: m, miss, short };
    }
    return best;
  }

  expedition(mapId, x, y) {
    const m = this.addMap(mapId);
    if (m.hub || this.missions.some(q => q.map === mapId)) return { err: 'A hub is already there or on its way' };
    const why = m.blocked('hub', x, y, 0);
    if (why) return { err: why };
    let from = null, T = 1;
    if (!this.opts.creative) {
      from = this.sender();
      if (!from) return { err: 'Needs a launch pad on a site you already have' };
      if (from.short) return { err: `${from.map.def.name} is short of ${U.list(from.miss)}` };
      for (const k of Object.keys(SITE_KIT.cost)) { from.map.stock[k] -= SITE_KIT.cost[k]; if (!SITE_KIT.stock[k]) this.tally(k, 0, SITE_KIT.cost[k]); }
      T = 3 + this.hop(from.map.def.body, m.def.body);
      const pad = from.map.list.find(e => e.type === 'pad');
      this.emit('depart', { map: from.map.id, x: pad.x + 2, y: pad.y + 2 });
    }
    const q = { map: mapId, from: from ? from.map.id : null, x, y, t: 0, T };
    this.missions.push(q);
    return { mission: q };
  }

  fly() {
    for (const q of [...this.missions]) {
      q.t += TICK;
      if (q.t < q.T) continue;
      this.missions.splice(this.missions.indexOf(q), 1);
      const e = this.land(q.map, q.x, q.y, true);
      const m = this.maps[q.map];
      if (e.err) continue;
      for (const k of Object.keys(SITE_KIT.stock)) m.stock[k] += SITE_KIT.stock[k];
      this.emit('landed', { map: q.map, x: q.x + 2.5, y: q.y + 2.5 });
    }
  }

  // ---------------- the step ----------------
  tick() {
    this.tickNo++;
    this.time += TICK;
    this.star.before();
    for (const m of this.mapList) Network.tick(this, m);
    for (const m of this.mapList) {
      if (m.dirtyBelts) Belts.rebuild(this, m);
      for (const e of m.list) this.runMachine(e);
      for (const e of m.list) if (e.outs.length) this.feed(e);
      Belts.tick(this, m);
    }
    Transport.tick(this);
    this.star.tick();
    if (this.missions.length) this.fly();
    for (const m of this.mapList) { this.construct(m); if (!this.frozen) Fields.tick(this, m); this.trickle(m); }
    if (this.tickNo % 5 === 0) for (const m of this.mapList) Network.heatTick(this, m);
    if (this.tickNo % 10 === 0) this.second();
  }

  second() {
    for (const k of ITEM_KEYS) {
      const a = this.acc[k], r = this.rates[k];
      r[0] += (a[0] - r[0]) * 0.1; r[1] += (a[1] - r[1]) * 0.1;
      a[0] = a[1] = 0;
    }
    for (const m of this.mapList) for (const s of m.segs.values()) { s.flow += (s.moved - s.flow) * 0.25; s.moved = 0; }
    for (const l of this.links.values()) { const d = l.moved - (l.seen || 0); l.seen = l.moved; l.rate = (l.rate || 0) + (d - (l.rate || 0)) * 0.04; }
    if (this.tickNo % 50 === 0) {
      const row = {};
      for (const k of ITEM_KEYS) if (this.rates[k][0] > 1e-3 || this.rates[k][1] > 1e-3) row[k] = [this.rates[k][0], this.rates[k][1]];
      this.history.push(row);
      if (this.history.length > 360) this.history.shift();
    }
    for (const m of MILESTONES) if (!this.done[m.id] && m.test(this)) { this.done[m.id] = Math.floor(this.year()); this.emit('milestone', { id: m.id }); }
  }

  run(seconds) { for (let i = 0; i < seconds * 10; i++) this.tick(); }
}
