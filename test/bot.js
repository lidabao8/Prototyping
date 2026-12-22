'use strict';
// A small scripted player used by the tests. Runs inside the game's context.
const Bot = {
  // nearest free spot to x, y with a one-tile margin for lines
  spot(m, type, x, y, gap) {
    const [w, h] = m.size(type, 0), g = gap === undefined ? 1 : gap;
    for (let r = 0; r < 60; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const y0 = Math.max(0, Math.min(m.h - 1, Math.round(y))), py = y0 + j;
      if (!m.inb(0, py)) continue;
      const px = m.grid.across(Math.round(x), y0, py) + i;
      if (m.blocked(type, px, py, 0)) continue;
      let ok = true;
      for (let b = py - g; b < py + h + g && ok; b++) for (let a = px - g; a < px + w + g; a++) if (!m.inb(a, b) || m.occ[m.ix(m.grid.across(a, py, b), b)]) { ok = false; break; }
      if (ok) return [px, py];
    }
    return null;
  },
  put(s, map, type, x, y, opt) {
    const m = s.maps[map], p = this.spot(m, type, x, y, opt && opt.gap);
    if (!p) throw new Error('no room for ' + type);
    const e = s.place(map, type, p[0], p[1], 0, opt);
    if (e.err) throw new Error(type + ': ' + e.err);
    return e;
  },
  // best nearby deposit spot for an extractor
  dig(s, map, item, type, x, y) {
    const m = s.maps[map];
    x = x === undefined ? m.landing.x : x; y = y === undefined ? m.landing.y : y;
    let best = null, bs = -1e9;
    for (const far of [45, 90, 220]) {
      if (best) break;
      m.each(m.grid.unit(x, y), far, (i, j, d) => {
        if (m.dep[m.ix(i, j)] !== ITEM_IX[item] + 1 || -d < bs - 40) return;
        i--; j--;
        if (m.blocked(type, i, j, 0)) return;
        const yv = m.yieldAt(type, i, j, 0), sc = yv.item === item ? Math.min(1.4, yv.factor) * 25 - d : -1e9;
        if (sc > bs) { bs = sc; best = [i, j]; }
      });
    }
    if (!best) throw new Error('no ' + item);
    return s.place(map, type, best[0], best[1], 0);
  },
  // the point some tiles from one building towards another
  toward(m, a, b, tiles) {
    const d = m.dist(a, b) || 1, t = Math.min(1, tiles / d);
    return m.grid.locate([0, 1, 2].map(k => a.u[k] + (b.u[k] - a.u[k]) * t));
  },
  join(s, map, a, b, opt) {
    const r = s.connect(map, a.id ? { m: a.id } : a, b.id ? { m: b.id } : b, opt);
    if (r.err) throw new Error(`${a.type || 'tile'} to ${b.type || 'tile'}: ${r.err}`);
    return r.seg;
  },
  // a chain of pylons so that a building has power
  wire(s, map, e) {
    const m = s.maps[map];
    for (let guard = 0; guard < 40; guard++) {
      if (Network.poweredAt(m, e.x, e.y, e.w, e.h)) return;
      let q = null, bd = 1e9;
      for (const p of m.ents.values()) if (p.d.reach) { const d = m.dist(p, e); if (d < bd) { bd = d; q = p; } }
      const [x, y] = this.toward(m, q, e, Math.min(bd, q.type === 'hub' ? 13 : 15));
      this.put(s, map, 'pylon', x, y, { gap: 0 });
    }
    throw new Error('cannot wire ' + e.type);
  },
  // every good that exists anywhere, for conservation checks
  census(s) {
    const c = {};
    const add = (k, n) => { c[k] = (c[k] || 0) + n; };
    const addAll = (o, m) => { if (o) for (const k of Object.keys(o)) add(k, o[k] * (m || 1)); };
    for (const m of s.mapList) {
      addAll(m.stock);
      for (const e of m.ents.values()) {
        addAll(e.inb, e.mult); addAll(e.outb, e.mult); addAll(e.transit); addAll(e.paid, e.mult); addAll(e.upPaid);
        if (e.data && e.data.foil) add('foil', e.data.foil * e.mult);
        if (e.data && e.data.ballast) add(e.d.ballast, e.data.ballast * e.mult);
        if (e.slots) for (const q of e.slots) add(q.item, q.n * e.mult);
      }
      for (const f of m.fields) addAll(f.paid);
      for (const g of m.segs.values()) {
        for (const [, t, n] of g.items()) add(ITEM_KEYS[t], n * (g.mult || 1));
        const k = g.cost(), f = g.built ? 1 : g.paid;
        for (const i of Object.keys(k)) add(i, k[i] * f * (g.mult || 1));
      }
    }
    for (const l of s.links.values()) { addAll(l.paid); for (const v of l.veh) addAll(v.cargo); for (const p of l.pk) addAll(p.cargo); }
    for (const q of s.missions) addAll(SITE_KIT.stock);
    for (const f of s.flights) if (f.q) add(f.item, f.q);
    if (s.research) addAll(s.research.paid);
    return c;
  },
};
