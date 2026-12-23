'use strict';

// Stations and everything that moves goods between them. Each kind of good is
// sent towards the nearest station that wants it, over any mix of links, and
// may be handed on through stations in between.

const MODES = { supply: 'Supply', request: 'Request', store: 'Store' };
const FAR = 1e9;

const Transport = {
  isNode(e) { return !!(e.d.slots || e.type === 'hub'); },

  // ---------------- what a station holds ----------------
  slot(e, item) { return e.slots ? e.slots.find(s => s.item === item) : null; },

  // a forecast works with small stores, or it would spend its time filling them
  slotCap(e) { return e.d.store * TIERS[e.tier].rate * (e.map.sim.frozen ? 0.2 : 1); },

  ensureSlot(sim, e, item, mode) {
    if (!e.slots) return null;
    let s = this.slot(e, item);
    if (s) return s;
    if (e.slots.length >= sim.slotCount(e)) return null;
    s = { item, mode, n: 0 };
    e.slots.push(s);
    sim.flowsChanged(e);
    return s;
  },

  // goods offered to the network: [freely given, given only to real requests]
  offer(sim, e, item) {
    if (e.type === 'hub') return [0, Math.max(0, Math.floor(e.map.stock[item] - sim.hubReserve(e.map)))];
    const s = this.slot(e, item), t = e.transit[item] || 0;
    if (!s || s.mode === 'request') return [t, 0];
    return s.mode === 'supply' ? [s.n * e.mult + t, 0] : [t, s.n * e.mult];
  },

  // room for goods from the network: [requested, storable]
  want(sim, e, item) {
    const coming = e.coming[item] || 0;
    if (e.type === 'hub') {
      // a hub asks outright for what it was told to keep and what its plans still lack
      const m = e.map, st = m.stock[item], ask = Math.max(m.keep[item] || 0, m.wear && m.wear[item] ? Math.ceil(m.wear[item]) + 20 : 0, m.missing && m.missing[item] ? st + m.missing[item] : 0);
      return [Math.max(0, Math.ceil(ask - st - coming)), Math.max(0, sim.hubCap(m) - st - coming)];
    }
    const s = this.slot(e, item);
    if (!s || s.mode === 'supply') return [0, 0];
    const r = Math.max(0, (this.slotCap(e) - s.n) * e.mult - coming - (e.transit[item] || 0));
    return s.mode === 'request' ? [r, 0] : [0, r];
  },

  take(sim, e, item, q) {
    if (e.type === 'hub') { e.map.stock[item] -= q; return; }
    const t = Math.min(q, e.transit[item] || 0);
    if (t) { e.transit[item] -= t; q -= t; }
    if (q) { const s = this.slot(e, item); s.n = Math.max(0, s.n - q / e.mult); }
  },

  put(sim, e, item, q) {
    if (e.type === 'hub') { e.map.stock[item] += q; return; }
    const s = this.slot(e, item);
    if (s && s.mode !== 'supply') {
      const k = Math.min(q, Math.max(0, this.slotCap(e) - s.n) * e.mult);
      s.n += k / e.mult; q -= k;
    }
    if (q) e.transit[item] = (e.transit[item] || 0) + q;
  },

  // ---------------- the network ----------------
  rebuild(sim) {
    sim.dirtyLinks = false;
    const nodes = sim.nodes = [];
    for (const m of sim.mapList) for (const e of m.ents.values()) {
      if (!e.built || !this.isNode(e)) continue;
      e.near = []; e.back = [];
      if (!e.dr) { e.dr = new Float64Array(ITEM_KEYS.length); e.ds = new Float64Array(ITEM_KEYS.length); e.dh = new Float64Array(ITEM_KEYS.length); }
      nodes.push(e);
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      if (a.map !== b.map) continue;
      const [least, d] = Fields.reach(a, b);
      if (least > Math.max(sim.droneRange(a), sim.droneRange(b))) continue;
      a.near.push({ e: b, d }); b.near.push({ e: a, d });
      a.back.push([b, 1]); b.back.push([a, 1]);
    }
    for (const e of nodes) e.near.sort((p, q) => p.d - q.d);
    for (const l of sim.links.values()) {
      l.ea = sim.ent(l.a); l.eb = sim.ent(l.b);
      if (!l.built || !l.ea || !l.eb || !l.ea.built || !l.eb.built) continue;
      const w = l.prio > 0 ? 0.4 : l.prio < 0 ? 4 : 1.1;
      const off = l.ea.map !== l.eb.map;
      l.eb.back.push([l.ea, w, off]);
      if (!LINKS[l.type].oneWay) l.ea.back.push([l.eb, w, off]);
    }
    sim.solveIn = 0;
  },

  // Distance from every station to the nearest one that wants each good: dr for
  // requests, ds for stations that store, dh for the hub. A hub takes surplus
  // from its own world only; from elsewhere it gets what it asks for.
  solve(sim) {
    const nodes = sim.nodes;
    for (let t = 0; t < ITEM_KEYS.length; t++) {
      const item = ITEM_KEYS[t];
      const qr = [], qs = [], qh = [];
      for (const e of nodes) {
        e.dr[t] = FAR; e.ds[t] = FAR; e.dh[t] = FAR;
        const [r, s] = this.want(sim, e, item);
        // a station that is nearly full does not count, or it would hold up those further on
        if (r >= (e.type === 'hub' ? 1 : Math.max(1, this.slotCap(e) * e.mult * 0.1))) { e.dr[t] = 0; qr.push(e); }
        if (s >= 1) { if (e.type === 'hub') { e.dh[t] = 0; qh.push(e); } else { e.ds[t] = 0; qs.push(e); } }
      }
      this.spread(qr, t, 'dr');
      this.spread(qs, t, 'ds');
      this.spread(qh, t, 'dh', true);
    }
  },

  spread(q, t, f, local) {
    for (let i = 0; i < q.length; i++) {
      const e = q[i], d = e[f][t];
      for (const [p, w, off] of e.back) if (p[f][t] > d + w + 1e-9 && !(local && off)) { p[f][t] = d + w; q.push(p); }
    }
  },

  // how much of a good should go from station a to its neighbor b
  shipment(sim, a, b, t, cap) {
    const item = ITEM_KEYS[t];
    const [free, held] = this.offer(sim, a, item);
    if (free + held < 1) return 0;
    let f, have;
    if (b.dr[t] < a.dr[t]) { f = 'dr'; have = free + held; } else if (a.dr[t] >= FAR && b.ds[t] < a.ds[t]) { f = 'ds'; have = free; } else if (a.dr[t] >= FAR && a.map === b.map && b.dh[t] < a.dh[t]) { f = 'dh'; have = free; } else return 0;
    if (have < 1) return 0;
    let room;
    if (b[f][t] === 0) { const w = this.want(sim, b, item); room = f === 'dr' ? w[0] : w[1]; }
    else room = b.type === 'hub' ? sim.hubCap(b.map) * 1.2 - b.map.stock[item] - (b.coming[item] || 0) : cap * 2 - (b.transit[item] || 0) - (b.coming[item] || 0);
    return Math.max(0, Math.floor(Math.min(have, room, cap)));
  },

  // fill a vehicle at a for the trip to b
  load(sim, a, b, cargo, cap) {
    let used = 0;
    for (const k of Object.keys(cargo)) used += cargo[k];
    let free = cap - used;
    if (free < 1) return used;
    const pick = [];
    for (let t = 0; t < ITEM_KEYS.length; t++) { const q = this.shipment(sim, a, b, t, cap); if (q >= 1) pick.push([ITEM_KEYS[t], q]); }
    pick.sort((p, q) => p[1] - q[1]);
    pick.forEach(([item, q], i) => {
      const n = Math.floor(Math.min(q, free / (pick.length - i)));
      if (n < 1) return;
      this.take(sim, a, item, n);
      cargo[item] = (cargo[item] || 0) + n;
      b.coming[item] = (b.coming[item] || 0) + n;
      free -= n;
    });
    return cap - free;
  },

  unload(sim, e, cargo) {
    for (const k of Object.keys(cargo)) {
      e.coming[k] = Math.max(0, (e.coming[k] || 0) - cargo[k]);
      this.put(sim, e, k, cargo[k]);
      delete cargo[k];
    }
  },

  tick(sim) {
    if (sim.dirtyLinks) this.rebuild(sim);
    if (--sim.solveIn <= 0) { this.solve(sim); sim.solveIn = 5; }
    for (const e of sim.nodes) {
      if (e.slots) this.settle(sim, e);
      if ((sim.tickNo + e.id) % 3 === 0) this.dispatch(sim, e);
    }
    this.fly(sim);
    for (const l of sim.links.values()) if (l.built) this.runLink(sim, l);
  },

  // goods passing through move into a matching slot when there is room
  settle(sim, e) {
    for (const k in e.transit) {
      if (!e.transit[k]) { delete e.transit[k]; continue; }
      const s = this.slot(e, k);
      if (!s || s.mode === 'supply') continue;
      const q = Math.min(e.transit[k], (this.slotCap(e) - s.n) * e.mult);
      if (q > 0) { s.n += q / e.mult; e.transit[k] -= q; }
    }
  },

  has(e, item) { return e.type === 'hub' ? e.map.stock[item] >= 1 : (e.transit[item] || 0) >= 1 || (this.slot(e, item) || { n: 0 }).n * e.mult >= 1; },
  // how empty a store is, from 0 to 1, counting goods on their way
  empty(sim, e, item, real) { const w = this.want(sim, e, item)[real ? 0 : 1]; return e.type === 'hub' ? (w > 0 ? 1 : 0) : w / (this.slotCap(e) * e.mult); },

  dispatch(sim, a) {
    if (a.away >= sim.droneCount(a) || !a.near.length) return;
    if (a.type !== 'hub' && a.speed < 0.1) return;
    // one flight stands for a drone from every copy of the station
    const cap = LINKS.drone.cap * TIERS[a.tier].rate * sim.param('droneCap') * a.mult;
    for (let k = 0; k < ITEM_KEYS.length; k++) {
      const t = (a.rrItem + k) % ITEM_KEYS.length;
      if (!this.has(a, ITEM_KEYS[t])) continue;
      let best = null, bd = FAR, bf = 0;
      const real = a.dr[t] < FAR, own = real ? a.dr[t] : Math.min(a.ds[t], a.dh[t]);
      for (const n of a.near) {
        const d = real ? n.e.dr[t] : Math.min(n.e.ds[t], n.e.dh[t]);
        if (d >= own || d > bd) continue;
        // of several that want it, the emptiest goes first
        const f = d ? 0 : this.empty(sim, n.e, ITEM_KEYS[t], real);
        if (d < bd || f > bf) { bd = d; bf = f; best = n; }
      }
      if (!best) continue;
      const q = this.shipment(sim, a, best.e, t, cap);
      if (q < 1) continue;
      if (q < cap / 2 && q < sim.waitFor(a, t, cap)) continue;
      const item = ITEM_KEYS[t];
      this.take(sim, a, item, q);
      best.e.coming[item] = (best.e.coming[item] || 0) + q;
      a.away++;
      a.rrItem = (t + 1) % ITEM_KEYS.length;
      sim.flights.push({ a: a.id, b: best.e.id, item, q, t: 0, T: best.d / (LINKS.drone.speed * sim.param('droneSpeed')) + 0.5, back: false });
      return;
    }
  },

  fly(sim) {
    const F = sim.flights;
    let w = 0;
    for (let i = 0; i < F.length; i++) {
      const f = F[i];
      f.t += TICK;
      if (f.t >= f.T) {
        const a = sim.ent(f.a), b = sim.ent(f.b);
        if (!f.back) {
          const to = b || a;
          if (to) {
            if (b) b.coming[f.item] = Math.max(0, (b.coming[f.item] || 0) - f.q);
            this.put(sim, to, f.item, f.q);
            sim.count.drone += f.q;
          }
          f.q = 0; f.back = true; f.t = 0;
        } else { if (a) a.away = Math.max(0, a.away - 1); continue; }
      }
      F[w++] = f;
    }
    F.length = w;
  },

  // ---------------- drawn links ----------------
  capacity(sim, l) { return (LINKS[l.type].cap || 0) * TIERS[l.ea ? l.ea.tier : 1].rate * sim.param('cap_' + l.type); },
  throughput(sim, l) { return LINKS[l.type].stream * TIERS[l.ea ? l.ea.tier : 1].rate * sim.param('cap_' + l.type); },

  // steady streams: canisters or climbers leave twice a second
  runStream(sim, l, a, b) {
    let w = 0;
    for (const p of l.pk) {
      p.t += TICK;
      if (p.t < l.time) { l.pk[w++] = p; continue; }
      const q = this.sum(p.cargo);
      l.moved += q; sim.count[l.type] = (sim.count[l.type] || 0) + q;
      this.unload(sim, p.back ? a : b, p.cargo);
    }
    l.pk.length = w;
    if ((sim.tickNo + l.id) % 5) return;
    if (a.speed < 0.02) { l.why = 'No power'; return; }
    const cap = Math.max(1, Math.floor(this.throughput(sim, l) * 0.5 * Math.min(1, a.speed)));
    let any = false;
    for (const back of LINKS[l.type].oneWay ? [false] : [false, true]) {
      const cargo = {}, n = this.load(sim, back ? b : a, back ? a : b, cargo, cap);
      if (n >= 1) { l.pk.push({ t: 0, back, cargo }); any = true; }
    }
    if (any) { a.busy = sim.tickNo; l.why = ''; } else if (sim.tickNo - (a.busy || 0) > 20) l.why = 'Nothing to carry';
  },
  sum(c) { let q = 0; for (const k in c) q += c[k]; return q; },

  runLink(sim, l) {
    const a = l.ea, b = l.eb;
    if (!a || !b || !a.built || !b.built) return;
    if (LINKS[l.type].stream) { this.runStream(sim, l, a, b); return; }
    for (const v of l.veh) this.runVehicle(sim, l, v, a, b);
  },

  runVehicle(sim, l, v, a, b) {
    const L = LINKS[l.type], here = v.at ? b : a, there = v.at ? a : b;
    if (v.move) {
      v.t += TICK * (v.speed || 1);
      if (v.t < l.time) return;
      v.move = false; v.t = 0; v.at = v.at ? 0 : 1;
      const dest = v.at ? b : a;
      let q = 0;
      for (const k of Object.keys(v.cargo)) q += v.cargo[k];
      l.moved += q;
      sim.count[l.type] = (sim.count[l.type] || 0) + q;
      this.unload(sim, dest, v.cargo);
      return;
    }
    v.t += TICK;
    if (here.d.power > 0 && here.speed < 0.05) { l.why = 'No power'; return; }
    if ((sim.tickNo + l.id) % 3 && v.sum < 1) return;
    const cap = this.capacity(sim, l);
    v.sum = this.load(sim, here, there, v.cargo, cap);
    if (v.t < L.load) return;
    const full = v.sum >= cap * 0.95;
    if (!full && v.t < L.load + 5) return;
    if (v.sum < 1) {
      // run empty only if there is something to fetch
      let fetch = false;
      for (let t = 0; t < ITEM_KEYS.length && !fetch; t++) fetch = this.shipment(sim, there, here, t, cap) >= Math.min(cap, 10);
      if (!fetch) { l.why = 'Nothing to carry'; return; }
    }
    if (L.fuel && !sim.burnFuel(l, here)) { l.why = 'No propellant'; return; }
    l.why = '';
    if (l.ma !== l.mb) sim.emit('depart', { link: l.id, map: here.map.id, x: here.x + here.w / 2, y: here.y + here.h / 2 });
    v.move = true; v.t = 0; v.sum = 0;
  },
};
