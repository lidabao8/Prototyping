'use strict';

// Power and heat. Networks are only worked out again when something is built or
// removed; every step just adds up supply and demand.

const HEAT_CELL = 16;

const Network = {
  rebuild(sim, map) {
    map.dirtyNets = false;
    const list = map.list = [...map.ents.values()].filter(e => e.built);
    const poles = list.filter(e => e.d.reach);
    const parent = poles.map((_, i) => i);
    const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    const join = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[Math.max(a, b)] = Math.min(a, b); };
    // bucket the poles so large bases stay quick
    const S = 24, grid = new Map(), R = map.R, key = (x, y, z) => ((x + 512) * 1024 + y + 512) * 1024 + z + 512, cell = (v) => Math.floor(v * R / S);
    poles.forEach((p, i) => {
      const k = key(cell(p.u[0]), cell(p.u[1]), cell(p.u[2]));
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(i);
    });
    const near = (u, r, fn) => {
      const lo = u.map(v => Math.floor((v * R - r) / S)), hi = u.map(v => Math.floor((v * R + r) / S));
      for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) { const g = grid.get(key(i, j, k)); if (g) for (const p of g) fn(p); }
    };
    map.wires = [];
    const maxLink = 46;
    poles.forEach((p, i) => {
      near(p.u, maxLink, (j) => {
        if (j <= i) return;
        const q = poles[j], d = map.dist(p, q);
        if (d <= Math.max(p.d.link || p.d.reach, q.d.link || q.d.reach)) { map.wires.push([p, q, d]); }
      });
    });
    // join along the shortest spans first so the drawn wires form a tidy tree
    map.wires.sort((a, b) => a[2] - b[2]);
    const at = new Map(poles.map((p, i) => [p, i]));
    map.wires = map.wires.filter(([p, q]) => {
      const a = at.get(p), b = at.get(q);
      if (find(a) === find(b)) return false;
      join(a, b);
      return true;
    });
    // a building in reach of a pole belongs to its network, and joins networks that share it
    const own = new Map();
    for (const e of list) {
      e.net = null;
      if (!e.d.power && !e.d.powered) continue;
      near(e.u, 24, (j) => {
        const q = poles[j];
        if (q !== e && !this.covers(map, q, e)) return;
        if (own.has(e)) join(own.get(e), j); else own.set(e, j);
      });
    }
    const nets = new Map();
    const netOf = (i) => {
      const r = find(i);
      if (!nets.has(r)) nets.set(r, { id: nets.size, supply: 0, demand: 0, used: 0, sat: 1, ents: [], poles: [] });
      return nets.get(r);
    };
    poles.forEach((p, i) => { const n = netOf(i); n.poles.push(p); p.poleNet = n; });
    for (const [e, j] of own) { e.net = netOf(j); e.net.ents.push(e); }
    map.nets = [...nets.values()];
    map.beams = list.filter(e => e.d.beam || e.d.swarm);
    map.engines = list.filter(e => e.d.jet || e.d.mirror);
    this.extras(sim, map);
  },

  // the parts that also change when a block gets another copy
  extras(sim, map) {
    map.dirtyExtra = false;
    // a minute of replacement goods, which the hub asks other sites for by itself
    map.wear = {};
    for (const e of map.list) if (e.d.wear) for (const k of Object.keys(e.d.wear)) map.wear[k] = (map.wear[k] || 0) + e.d.wear[k] * TIERS[e.tier].cost * e.mult * 60;
    this.heatSetup(sim, map);
  },

  // does pole q reach building footprint e?
  covers(map, q, e) { return map.grid.rectDist(q.u, e.x, e.y, e.w, e.h) <= q.d.reach; },

  // would a building here have power? used by the build cursor
  poweredAt(map, x, y, w, h) {
    const e = { x, y, w, h };
    for (const q of map.ents.values()) if (q.d.reach && this.covers(map, q, e)) return true;
    return false;
  },

  tick(sim, map) {
    if (map.dirtyNets) this.rebuild(sim, map);
    else if (map.dirtyExtra) this.extras(sim, map);
    for (const n of map.nets) {
      let supply = 0, demand = 0, big = 0;
      for (const e of n.ents) {
        const m = e.mult;
        if (e.d.power < 0 || e.d.gen) {
          e.out = sim.generation(e);
          supply += e.out * m;
        }
        if (e.d.stellar) { if (e.d.power > 0) big += e.draw * m; } else if (e.d.power > 0) demand += e.draw * m;
      }
      // engines at the Sun come after everything small on the same network
      n.supply = supply; n.demand = demand + big;
      n.sat = demand > supply ? supply / demand : 1;
      n.satBig = big > 0 ? Math.min(1, Math.max(0, supply - demand) / big) : supply > 0 ? 1 : 0;
      n.used = supply > 0 ? Math.min(1, n.demand / supply) : 0;
    }
  },

  // ---------------- heat ----------------
  // The ground is cut into squares of about HEAT_CELL tiles, in rows like the
  // building grid. Each loses some heat by itself, and radiators nearby carry off
  // more. Copies of a block heat their own squares.
  heatCells(map) {
    if (map.hot0) return map.hot0;
    const g = map.grid, rows = Math.ceil(g.h / HEAT_CELL), cols = [], start = [0], mid = [];
    for (let j = 0; j < rows; j++) {
      const y = Math.min(g.h - 1, j * HEAT_CELL + HEAT_CELL / 2), n = Math.max(1, Math.round(g.n * Math.sin((y + 0.5) * Math.PI / g.h) / HEAT_CELL)), t = (y + 0.5) * Math.PI / g.h;
      cols.push(n); start.push(start[j] + n);
      for (let i = 0; i < n; i++) { const l = (i + 0.5) * TAU / n; mid.push([Math.sin(t) * Math.sin(l), Math.cos(t), Math.sin(t) * Math.cos(l)]); }
    }
    return map.hot0 = { rows, cols, start, mid, n: start[rows] };
  },
  heatCell(map, x, y) {
    const c = this.heatCells(map), j = U.clamp(Math.floor(y / HEAT_CELL), 0, c.rows - 1), n = map.grid.cols[U.clamp(Math.floor(y), 0, map.h - 1)];
    return c.start[j] + Math.min(c.cols[j] - 1, Math.floor(((x % n + n) % n) / n * c.cols[j]));
  },
  heatSetup(sim, map) {
    const c = this.heatCells(map);
    if (!map.heat) { map.heat = new Float64Array(c.n); map.cool = new Float64Array(c.n); }
    map.rads = [];
    const cellOf = (e, o) => this.heatCell(map, e.x + o[0] + e.w / 2, e.y + o[1] + e.h / 2);
    for (const e of map.list) {
      const spots = Fields.spots(e);
      e.cell = cellOf(e, [0, 0]);
      e.cells = spots ? spots.map(o => cellOf(e, o)) : null;
      if (!e.d.radiate) continue;
      const cap = e.d.radiate * TIERS[e.tier].rate * sim.param('radiate'), R = e.d.range;
      for (const o of spots || [[0, 0]]) {
        const u = map.middle({ x: e.x + o[0], y: e.y + o[1], w: e.w, h: e.h }), own = cellOf(e, o), cells = [];
        for (let k = 0; k < c.n; k++) if (k === own || map.grid.dist(u, c.mid[k]) <= R + HEAT_CELL * 0.62) cells.push(k);
        map.rads.push({ e, cells, cap });
      }
    }
  },

  // Heat is judged on what the area would give off if it were cool, so a hot area
  // settles at one steady speed instead of flickering.
  heatTick(sim, map) {
    const base = map.def.cool;
    if (!map.heat) return;
    if (!base || base === Infinity || sim.opts.noHeat) { if (map.hot) for (const e of map.list) e.cooling = 1; map.hot = 0; return; }
    const H = map.heat, C = map.cool;
    H.fill(0); C.fill(base);
    for (const e of map.list) {
      const d = e.d, k = d.heat === undefined ? 1 : d.heat;
      const q = d.power > 0 ? e.draw * k * (e.net ? d.stellar ? e.net.satBig : e.net.sat : 0) : d.power < 0 && d.heat && e.cooling > 0 ? e.out / e.cooling * k * (e.net ? e.net.used : 0) : 0;
      if (!q) continue;
      if (e.cells) for (const c of e.cells) H[c] += q; else H[e.cell] += q;
    }
    for (const e of map.list) if (e.d.radiate) e.load = 0;
    for (const r of map.rads) {
      let need = 0;
      for (const k of r.cells) need += Math.max(0, H[k] - C[k]);
      if (need <= 0) continue;
      const f = Math.min(1, r.cap / need);
      r.e.load = Math.max(r.e.load, Math.min(1, need / r.cap));
      for (const k of r.cells) C[k] += f * Math.max(0, H[k] - C[k]);
    }
    let hot = 0;
    const slow = (k) => { const t = H[k] / C[k]; if (t > hot) hot = t; return t > 1.0001 ? 1 / t : 1; };
    for (const e of map.list) {
      if (!e.cells) { e.cooling = slow(e.cell); continue; }
      let sum = 0;
      for (const k of e.cells) sum += slow(k);
      e.cooling = sum / e.cells.length;
    }
    map.hot = hot;
  },
};
