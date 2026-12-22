'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');

const BASE = `
  const s = new Sim({ seed: 3, start: 'moon' }), m = s.maps.moon, L = m.landing;
  const D = (k, t, x, y) => Bot.dig(s, 'moon', k, t || 'mine', x, y);
  const P = (t, x, y, o) => Bot.put(s, 'moon', t, x, y, o);
  const J = (a, b, o) => Bot.join(s, 'moon', a, b, o);
  const drift = () => { const c = Bot.census(s); return Math.max(...ITEM_KEYS.map(k => Math.abs((c[k] || 0) - (START_STOCK[k] || 0) - (s.total[k] - s.used[k])))); };
`;

test('ore becomes parts, and the books balance', () => {
  const run = load();
  run(BASE);
  const r = run(`
    const mi = D('ore'), sm = P('smelter', mi.x + 6, mi.y), fa = P('fabricator', mi.x + 12, mi.y);
    for (const e of [mi, sm, fa]) Bot.wire(s, 'moon', e);
    J(mi, sm); J(sm, fa); J(fa, m.hub);
    s.run(180);
    [s.made('parts'), drift(), sm.st]`);
  assert.ok(r[0] > 30, `parts ${r[0]}`);
  assert.ok(r[1] < 1e-6, `drift ${r[1]}`);
});

test('dragging a line onto a fresh machine picks a recipe that fits', () => {
  const run = load();
  run(BASE);
  const r = run(`
    const ice = D('ice', 'drill'), re = P('refinery', ice.x + 6, ice.y), hub = m.hub;
    J(ice, re); const pipe = J(re, hub);
    const mi = D('ore'), bad = s.connect('moon', { m: mi.id }, { m: re.id });
    [pipe.kind, bad.err]`);
  assert.equal(r[0], 'pipe');
  assert.match(r[1], /no use for ore/);
});

test('short power slows machines in proportion', () => {
  const run = load();
  run(BASE);
  const r = run(`
    s.opts.creative = true;
    const mi = D('ore'); Bot.wire(s, 'moon', mi);
    const a = []; for (let i = 0; i < 6; i++) { const q = P('smelter', mi.x + 6 + i * 4, mi.y); Bot.wire(s, 'moon', q); a.push(q); }
    for (const q of a) q.inb.ore = 400;
    for (const q of a) { q.capOut.metal = 1e6; }
    s.run(3); const n0 = a.reduce((t, q) => t + (q.outb.metal || 0), 0);
    s.run(20); const n1 = a.reduce((t, q) => t + (q.outb.metal || 0), 0);
    [mi.net.sat, (n1 - n0) / 20 / 6]`);
  assert.ok(r[0] > 0.2 && r[0] < 0.4, `satisfaction ${r[0]}`);
  assert.ok(Math.abs(r[0] - r[1]) < 0.05, `${r}`);
});

test('drones and trains move goods between stations without losing any', () => {
  const run = load();
  run(BASE);
  const r = run(`
    s.techs.drones = s.techs.rail = true; s.applyTechs();
    for (const k of ['metal', 'parts', 'electronics', 'silicon']) { m.stock[k] = 900; START_STOCK[k] = 900; }
    const far = D('ore', 'mine', L.x + 90, L.y - 30);
    const st = P('station', far.x + 6, far.y), sun = P('solar', far.x + 6, far.y + 6), sun2 = P('solar', far.x + 10, far.y + 6), sun3 = P('solar', far.x + 14, far.y + 6);
    P('pylon', far.x + 5, far.y + 4, { gap: 0 });
    J(far, st);
    const home = P('station', L.x + 8, L.y); Bot.wire(s, 'moon', home);
    home.slots = [{ item: 'ore', mode: 'request', n: 0 }];
    const near = P('station', L.x + 8, L.y + 12); Bot.wire(s, 'moon', near); near.slots = [{ item: 'ore', mode: 'request', n: 0 }];
    const l = s.addLink('train', st.id, home.id);
    if (l.err) throw new Error(l.err);
    s.run(400);
    [st.slots[0].mode, home.slots[0].n, near.slots[0].n, s.count.train, s.count.drone, drift()]`);
  assert.equal(r[0], 'supply');
  assert.ok(r[3] > 200, `by train ${r[3]}`);
  assert.ok(r[2] > 50, `handed on by drone ${r[2]} home ${r[1]} drones ${r[4]}`);
  assert.ok(r[5] < 1e-6, `drift ${r[5]}`);
});

test('research uses up its goods and unlocks things', () => {
  const run = load();
  run(BASE);
  const r = run(`
    const lab = P('lab', L.x + 8, L.y);
    const locked = s.place('moon', 'station', L.x - 12, L.y, 0).err;
    s.startResearch('drones');
    m.stock.parts = 200; m.stock.electronics = 200;
    s.run(10); const p0 = m.stock.parts;
    s.run(90);
    [locked, !!s.techs.drones, p0 > m.stock.parts, s.available('rail'), s.techPath('superconductors')]`);
  assert.match(r[0], /Not researched/);
  assert.ok(r[1]); assert.ok(r[2]); assert.ok(r[3]);
  assert.ok(r[4].length >= 2);
});

test('demolishing everything refunds everything', () => {
  const run = load();
  run(BASE);
  const r = run(`
    const mi = D('ore'), sm = P('smelter', mi.x + 6, mi.y), so = P('solar', mi.x + 12, mi.y);
    Bot.wire(s, 'moon', mi); Bot.wire(s, 'moon', sm);
    J(mi, sm); J(sm, m.hub);
    s.run(40);
    for (const e of [...m.ents.values()]) s.remove(e.id);
    for (const g of [...m.segs.values()]) s.removeSeg(m, g.id);
    const c = Bot.census(s);
    [m.ents.size, m.segs.size, drift(), m.stock.silicon]`);
  assert.equal(r[0], 1); assert.equal(r[1], 0);
  assert.ok(r[2] < 1e-6); assert.ok(r[3] >= 60);
});

test('an empty stockpile always recovers', () => {
  const run = load();
  run(BASE);
  const r = run(`
    for (const k of ITEM_KEYS) m.stock[k] = 0;
    s.run(200);
    const mi = D('ore'), sm = P('smelter', mi.x + 6, mi.y); Bot.wire(s, 'moon', mi); Bot.wire(s, 'moon', sm);
    J(mi, sm); J(sm, m.hub);
    s.run(300);
    [mi.built, sm.built, m.stock.metal]`);
  assert.ok(r[0] && r[1]); assert.ok(r[2] > 60, `metal ${r[2]}`);
});
