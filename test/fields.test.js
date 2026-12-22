'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= Math.abs(b) * tol + 1e-9, `${what || ''} ${a} should be ${b}`);

// a stand-alone smelting block on open Moon ground: ore comes in and metal
// leaves through the station, power from a pylon
const BLOCK = `
  const make = () => {
    const s = new Sim({ seed: 5, start: 'moon' }), m = s.maps.moon;
    for (const k of Object.keys(TECHS)) s.techs[k] = true;
    s.applyTechs();
    for (const k of ITEM_KEYS) m.stock[k] = 1000;
    m.terrain.fill(0); m.dep.fill(0);
    return s;
  };
  // a clear rectangle near the hub for a grid of blocks
  const room = (m, w, h) => {
    for (let r = 8; r < 120; r++) for (let a = 0; a < 40; a++) {
      const x = Math.round(m.landing.x + Math.cos(a / 6.4) * r), y = Math.round(m.landing.y + Math.sin(a / 6.4) * r);
      let ok = m.grid.whole(y, h);
      for (let j = y; j < y + h && ok; j++) for (let i = x; i < x + w; i++) if (!m.inb(i, j) || m.terrain[m.ix(i, j)] || m.occ[m.ix(i, j)] || m.dep[m.ix(i, j)]) { ok = false; break; }
      if (ok) return [x, y];
    }
    throw new Error('no room');
  };
  const block = (s, x, y) => {
    const m = s.maps.moon, P = (t, i, j, o) => { const e = s.place('moon', t, x + i, y + j, 0, o); if (e.err) throw new Error(t + ' ' + e.err); return e; };
    const st = P('station', 0, 0, { slots: [{ item: 'ore', mode: 'request' }, { item: 'metal', mode: 'supply' }] });
    const a = P('smelter', 5, 0); P('pylon', 4, 4);
    Bot.join(s, 'moon', st, a); Bot.join(s, 'moon', a, st);
    for (let i = 0; i < 6; i++) P('solar', 3 * (i % 3), 5 + 3 * Math.floor(i / 3));
    return st;
  };
`;

test('a block has to stand alone before it can be copied', () => {
  const run = load();
  run(BLOCK);
  const r = run(`
    const s = make(), m = s.maps.moon, [x, y] = room(m, 27, 22), st = block(s, x, y);
    s.run(20);
    const good = Fields.block(m, x - 1, y - 1, x + 9, y + 11);
    const lone = Fields.block(m, x + 100, y, x + 101, y + 1).err;
    const c = s.connect('moon', { m: st.id }, { m: m.hub.id });
    const bad = Fields.block(m, x - 1, y - 1, x + 9, y + 11).err;
    ({ w: good.w, h: good.h, n: good.ents.length, segs: good.segs.length, lone, bad, c: c.err || 'ok' })`);
  assert.equal(r.w, 9); assert.equal(r.h, 11); assert.equal(r.n, 9); assert.equal(r.segs, 2);
  assert.match(r.lone, /Drag a box/); assert.match(r.bad, /leads out/);
});

test('copies made by a replicator work like the same buildings placed one by one', () => {
  const run = load();
  run(BLOCK);
  const r = run(`
    const go = (copies) => {
      const s = make(), m = s.maps.moon, [x, y] = room(m, 27, 22);
      block(s, x, y);
      if (copies) {
        s.run(15);
        Bot.wire(s, 'moon', Bot.put(s, 'moon', 'replicator', m.landing.x - 12, m.landing.y));
        for (let i = 0; i < 14; i++) Bot.put(s, 'moon', 'solar', m.landing.x - 4, m.landing.y - 9);
        const b = Fields.block(m, x, y, x + 8, y + 10);
        const cells = Fields.cells(m, b, x, y, x + 26, y + 21);
        Fields.start(s, m, b, cells);
        for (let i = 0; i < 60; i++) { for (const k of ITEM_KEYS) m.stock[k] = 900; s.run(1); }
      } else for (const i of [0, 1, 2]) for (const j of [0, 1]) if (i || j) block(s, x + i * 9, y + j * 11);
      for (let i = 0; i < 60; i++) { for (const k of ITEM_KEYS) m.stock[k] = 900; s.run(1); }
      const a = s.total.metal, ore = s.used.ore, t0 = s.time;
      for (let i = 0; i < 60; i++) { for (const k of ITEM_KEYS) m.stock[k] = 900; s.run(1); }
      const sm = [...m.ents.values()].filter(e => e.type === 'smelter');
      return { metal: (s.total.metal - a) / (s.time - t0), ore: (s.used.ore - ore) / (s.time - t0), n: sm.reduce((q, e) => q + e.mult, 0), sims: sm.length, draw: m.nets.reduce((q, n) => q + n.demand, 0), heat: m.heat.reduce((q, h) => q + h, 0), f: m.fields.length ? m.fields[0].n : 0 };
    };
    [go(false), go(true)]`);
  const [a, b] = r;
  assert.equal(a.n, 6); assert.equal(b.n, 6); assert.equal(a.sims, 6); assert.equal(b.sims, 1); assert.equal(b.f, 5);
  assert.ok(a.metal > 5, 'the blocks run: ' + a.metal);
  near(b.metal, a.metal, 0.02, 'metal'); near(b.ore, a.ore, 0.02, 'ore');
});

test('copying, upgrading and removing copies neither makes nor loses goods', () => {
  const run = load();
  run(BLOCK);
  const r = run(`
    const s = make(), m = s.maps.moon, [x, y] = room(m, 27, 22), out = {};
    const st = block(s, x, y);
    for (let i = 0; i < 14; i++) Bot.put(s, 'moon', 'solar', m.landing.x - 4, m.landing.y - 9);
    Bot.wire(s, 'moon', Bot.put(s, 'moon', 'replicator', m.landing.x - 12, m.landing.y));
    for (const k of ITEM_KEYS) m.stock[k] = 950;
    s.run(30);
    const flowless = (c) => { for (const k of ITEM_KEYS) c[k] = (c[k] || 0) - s.total[k] + s.used[k]; return c; };
    const c0 = flowless(Bot.census(s));
    const diff = () => { const c = flowless(Bot.census(s)); let d = 0; for (const k of ITEM_KEYS) d = Math.max(d, Math.abs(c[k] - c0[k])); return d; };
    const b = Fields.block(m, x, y, x + 8, y + 10), f = Fields.start(s, m, b, Fields.cells(m, b, x, y, x + 26, y + 21));
    s.run(20); out.grown = [f.n, diff()];
    // a saved game carries on exactly
    const t = Save.parse(Save.text(s)); s.run(20); t.run(20);
    out.same = Save.text(s) === Save.text(t);
    out.occ = m.occ.every((v, i) => v === t.maps.moon.occ[i]);
    const sm = [...m.ents.values()].find(e => e.type === 'smelter');
    const snap = Blueprint.snapshot(s, m);
    m.stock.parts += 500; m.stock.metal += 800; m.stock.electronics += 300; for (const [k, n] of [['parts', 500], ['metal', 800], ['electronics', 300]]) c0[k] += n;
    s.upgrade(sm, 2); for (const q of m.segs.values()) s.upgradeSeg(m, q, 2);
    s.run(20); out.up = [sm.tier, sm.mult, [...m.segs.values()].map(q => q.tier + ':' + q.mult).join(), diff()];
    out.guard = s.connect('moon', { m: st.id }, { m: m.hub.id }).err;
    out.under = Fields.under(m, x + 10, y, x + 10, y).map(q => q[1].length);
    Fields.drop(s, m, f, [0]); out.one = [f.n, sm.mult, diff()];
    Blueprint.restore(s, snap); s.run(60); out.undo = [m.fields.length, m.fields[0].n, diff()];
    s.remove(sm.id); out.gone = [m.fields.length, diff(), [...m.ents.values()].every(e => e.mult === 1 && !e.fid), m.occ.some(v => v < 0)];
    Blueprint.restore(s, snap); s.run(80); out.back = [m.fields.length, m.fields.length && m.fields[0].n, diff()];
    out`);
  assert.equal(r.grown[0], 5); assert.ok(r.grown[1] < 1e-6, 'growing ' + r.grown[1]);
  assert.ok(r.same, 'save and load'); assert.ok(r.occ, 'ground in use');
  assert.equal(r.up[0], 2); assert.equal(r.up[1], 6); assert.equal(r.up[2], '2:6,2:6'); assert.ok(r.up[3] < 1e-6, 'upgrade ' + r.up[3]);
  assert.match(r.guard, /copies/); assert.deepEqual([...r.under], [1]);
  assert.deepEqual([r.one[0], r.one[1]], [4, 5]); assert.ok(r.one[2] < 1e-6, 'one less ' + r.one[2]);
  assert.equal(r.undo[0], 1); assert.equal(r.undo[1], 5); assert.ok(r.undo[2] < 1e-6, 'undo ' + r.undo[2]);
  assert.equal(r.gone[0], 0); assert.ok(r.gone[1] < 1e-6, 'demolish ' + r.gone[1]); assert.ok(r.gone[2]); assert.ok(!r.gone[3]);
  assert.equal(r.back[0], 1); assert.equal(r.back[1], 5); assert.ok(r.back[2] < 1e-6, 'undo again ' + r.back[2]);
});

test('a crowded area runs hot, slows evenly, and radiators cool it', () => {
  const run = load();
  const r = run(`
    const s = new Sim({ seed: 5, start: 'moon', creative: true }), m = s.maps.moon, L = m.landing, out = [];
    s.params.power = 1;
    const at = (t, i, j, o) => { const e = s.place('moon', t, Math.floor(L.x / 16) * 16 + i, Math.floor(L.y / 16) * 16 + 16 + j, 0, o); return e.err ? null : e; };
    m.terrain.fill(0);
    const f = []; for (let k = 0; k < 9; k++) f.push(at('refinery', (k % 3) * 4, Math.floor(k / 3) * 4, { tier: 2 }));
    const list = f.filter(Boolean);
    for (let i = 0; i < 60; i++) s.place('moon', 'solar', Math.floor(L.x / 16) * 16 - 16 + (i % 10) * 3, Math.floor(L.y / 16) * 16 + 32 + Math.floor(i / 10) * 3, 0, { tier: 3 });
    at('pylon', 13, 13); at('pylon2', 12, 9);
    const keep = () => { for (const e of list) { e.inb.ice = e.capIn.ice; e.outb = {}; } };
    const go = () => { for (let i = 0; i < 100; i++) { keep(); s.tick(); } const c = list.map(e => e.cooling); return [Math.min(...c), Math.max(...c), m.hot]; };
    out.push(go()); const x = list[0].cooling; keep(); s.tick(); out.push(Math.abs(list[0].cooling - x));
    at('radiator', 13, 0, { tier: 2 }); out.push(go());
    s.opts.noHeat = true; out.push(go());
    out.push(list.length, new Sim({ start: 'earth' }).maps.earth.def.cool === undefined);
    out`);
  assert.equal(r[4], 9); assert.ok(r[0][0] < 0.95, 'hot ' + r[0]); assert.ok(r[1] < 1e-9, 'steady'); assert.ok(r[2][0] > 0.999, 'cooled ' + r[2]); assert.equal(r[3][0], 1); assert.ok(r[5]);
});
