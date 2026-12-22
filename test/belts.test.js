'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');

// a bare map with free building, a source belt end we can stuff by hand
const SETUP = `
  const s = new Sim({ seed: 5, creative: true, start: 'moon' }), m = s.maps.moon;
  m.terrain.fill(0); m.dep.fill(0);
  const X = 100, Y = 100;
  const line = (x0, y0, x1, y1, o) => { const r = s.connect('moon', { x: x0, y: y0 }, { x: x1, y: y1 }, o); if (r.err) throw new Error(r.err); return r.seg; };
  // stations make convenient endless sources and sinks
  const box = (x, y) => { const e = s.place('moon', 'station', x, y, 0); if (e.err) throw new Error(e.err); return e; };
  const fill = (e, k, n) => { e.slots = [{ item: k, mode: 'supply', n }]; m.dirtyFlows = true; };
  const got = (e, k) => { const q = e.slots.find(i => i.item === k); return q ? q.n : 0; };
`;

test('each belt tier reaches its rated speed', () => {
  const run = load();
  run(SETUP);
  const r = run(`[1, 2, 3].map(t => {
    const a = box(X, Y + t * 10), b = box(X + 30, Y + t * 10);
    a.tier = b.tier = 3; fill(a, 'ore', 1e6);
    Bot.join(s, 'moon', a, b, { tier: t });
    s.run(20); const n0 = got(b, 'ore'); s.run(20);
    return (got(b, 'ore') - n0) / 20 / beltRate('belt', t);
  })`);
  for (const f of r) assert.ok(f > 0.97 && f < 1.03, `ratio ${f}`);
});

test('a branch splits evenly, and overflows when one side is blocked', () => {
  const run = load();
  run(SETUP);
  const r = run(`
    const a = box(X, Y), b = box(X + 30, Y), c = box(X + 15, Y + 12);
    fill(a, 'ore', 1e6);
    Bot.join(s, 'moon', a, b);
    const seg = [...m.segs.values()][0], t = seg.path[10];
    Bot.join(s, 'moon', { x: t[0], y: t[1] }, c);
    s.run(30); const b0 = got(b, 'ore'), c0 = got(c, 'ore');
    s.run(20); const db = got(b, 'ore') - b0, dc = got(c, 'ore') - c0;
    s.run(200);
    [db, dc, got(b, 'ore'), got(c, 'ore'), Transport.slotCap(b)]`);
  assert.ok(Math.abs(r[0] - r[1]) <= 2, `${r[0]} vs ${r[1]}`);
  assert.equal(r[2], r[4]); assert.equal(r[3], r[4]);
});

test('a priority side is served first', () => {
  const run = load();
  run(SETUP);
  const r = run(`
    const a = box(X, Y), b = box(X + 30, Y), c = box(X + 15, Y + 12);
    fill(a, 'ore', 1e6);
    Bot.join(s, 'moon', a, b);
    const t = [...m.segs.values()][0].path[10];
    const br = Bot.join(s, 'moon', { x: t[0], y: t[1] }, c);
    const j = m.juncs.get(br.from.j); j.prioOut = br.id;
    s.run(20);
    [got(b, 'ore'), got(c, 'ore')]`);
  assert.equal(r[0], 0); assert.ok(r[1] > 80, `got ${r[1]}`);
});

test('merging shares a full belt fairly and never exceeds its rate', () => {
  const run = load();
  run(SETUP);
  const r = run(`
    const a = box(X, Y), a2 = box(X, Y + 12), b = box(X + 30, Y);
    b.tier = 3; fill(a, 'ore', 1e6); fill(a2, 'metal', 1e6);
    Bot.join(s, 'moon', a, b);
    const t = [...m.segs.values()][0].path[12];
    Bot.join(s, 'moon', a2, { x: t[0], y: t[1] });
    s.run(30); const o0 = got(b, 'ore'), m0 = got(b, 'metal');
    s.run(40); [(got(b, 'ore') - o0) / 40, (got(b, 'metal') - m0) / 40, beltRate('belt', 1)]`);
  assert.ok(Math.abs(r[0] - r[1]) < 0.4, `${r}`);
  assert.ok(Math.abs(r[0] + r[1] - r[2]) < 0.4, `${r}`);
});

test('a station feeds two ingredients down one belt without clogging', () => {
  const run = load();
  run(SETUP);
  const r = run(`
    const a = box(X, Y); a.tier = 3;
    a.slots = [{ item: 'metal', mode: 'supply', n: 5000 }, { item: 'silicon', mode: 'supply', n: 5000 }];
    const f = s.place('moon', 'chipfab', X + 14, Y, 0), g = s.place('moon', 'chipfab', X + 14, Y + 8, 0), b = box(X + 26, Y); b.tier = 3;
    const seg = Bot.join(s, 'moon', a, f);
    Bot.join(s, 'moon', { x: seg.path[5][0], y: seg.path[5][1] }, g);
    Bot.join(s, 'moon', f, b); Bot.join(s, 'moon', g, b);
    for (const e of [f, g, a, b]) Bot.wire(s, 'moon', e);
    for (let i = 0; i < 6; i++) Bot.put(s, 'moon', 'solar', X + 14 + i * 3, Y - 8, { gap: 0 });
    s.run(300); const n = got(b, 'electronics'); s.run(100);
    [(got(b, 'electronics') - n) / 100, f.util, g.util]`);
  assert.ok(r[0] > 0.93, `electronics per second ${r[0]}`);
});

test('goods are not stranded when nothing downstream wants them', () => {
  const run = load();
  run(SETUP);
  const r = run(`
    const a = box(X, Y), f = s.place('moon', 'smelter', X + 14, Y, 0);
    fill(a, 'ore', 100);
    Bot.wire(s, 'moon', f);
    Bot.join(s, 'moon', a, f);
    s.run(10);
    a.slots = [{ item: 'metal', mode: 'supply', n: 0 }];
    const before = m.stock.ore;
    s.setRecipe(f, 'smelt_c'); f.r = null; f.recipe = null; m.dirtyFlows = true;
    s.run(120);
    const left = [...m.segs.values()].reduce((n, q) => n + q.n, 0);
    [left, m.stock.ore > before]`);
  assert.equal(r[0], 0); assert.ok(r[1]);
});

test('cutting, joining and rerouting lines keeps every item', () => {
  const run = load();
  run(SETUP);
  const r = run(`
    s.opts.creative = false; for (const k of ITEM_KEYS) m.stock[k] = 500;
    const a = box(X, Y), b = box(X + 30, Y), c = box(X + 15, Y + 14);
    s.run(5); fill(a, 'ore', 250);
    const main = Bot.join(s, 'moon', a, b);
    s.run(8);
    const T = () => { const c = Bot.census(s); return ITEM_KEYS.map(k => (c[k] || 0) - (s.total[k] - s.used[k])); };
    const t0 = T();
    const p = main.path[12];
    const br = Bot.join(s, 'moon', { x: p[0], y: p[1] }, c);
    s.run(6);
    const put = s.place('moon', 'pylon', main.path[20][0], main.path[20][1], 0);
    const put2 = s.place('moon', 'smelter', main.path[4][0] - 1, main.path[4][1] - 1, 0);
    s.run(6);
    s.removeSeg(m, br.id);
    s.run(3);
    s.remove(put.id);
    const t1 = T();
    [put.err || '', put2.err || '', m.juncs.size, Math.max(...t0.map((v, i) => Math.abs(v - t1[i])))]`);
  assert.equal(r[0], ''); assert.equal(r[1], '');
  assert.equal(r[2], 0, 'the junction is gone once it joins only two pieces');
  assert.ok(r[3] < 1e-6, `drift ${r[3]}`);
});
