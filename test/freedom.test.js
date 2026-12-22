'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= Math.abs(b) * tol, `${what || ''} ${a} should be ${b}`);

test('gas scoops work at Jupiter and nowhere else, and a cycler brings the gas home', () => {
  const run = load();
  const r = run(`
    const s = new Sim({ seed: 9, start: 'moon', creative: true }), out = {};
    for (const id of ['jupiter', 'jupiter_o', 'moon_o']) s.land(id, 100, s.addMap(id).h / 2, true);
    out.moon = s.place('moon', 'scoop', 20, 170, 0).err;
    const deck = Bot.put(s, 'jupiter', 'scoop', 108, s.maps.jupiter.h / 2), orb = Bot.put(s, 'jupiter_o', 'scoop', 109, s.maps.jupiter_o.h / 2);
    out.rate = [deck.factor, orb.factor, deck.dig];
    const A = Bot.put(s, 'jupiter_o', 'dock', 100, s.maps.jupiter_o.h / 2 + 12, { slots: [{ item: 'propellant', mode: 'request' }, { item: 'hydrogen', mode: 'supply' }, { item: 'helium', mode: 'supply' }] });
    const B = Bot.put(s, 'moon_o', 'dock', 112, s.maps.moon_o.h / 2, { slots: [{ item: 'propellant', mode: 'request' }, { item: 'hydrogen', mode: 'request' }, { item: 'helium', mode: 'request' }] });
    for (const e of [orb, A]) Bot.wire(s, 'jupiter_o', e); Bot.wire(s, 'moon_o', B); Bot.wire(s, 'jupiter', deck);
    for (let i = 0; i < 8; i++) Bot.wire(s, 'jupiter_o', Bot.put(s, 'jupiter_o', 'fission', 80, s.maps.jupiter_o.h / 2 - 10)), 0;
    for (const e of s.maps.jupiter_o.ents.values()) if (e.type === 'fission') e.inb.rare = 1e6;
    Bot.join(s, 'jupiter_o', orb, A);
    out.same = s.planLink('cycler', A, Bot.put(s, 'jupiter_o', 'dock', 130, s.maps.jupiter_o.h / 2 + 30)).err;
    const l = s.addLink('cycler', A.id, B.id); out.link = l.err || 'ok';
    const c0 = Bot.census(s);
    s.run(150);
    const c1 = Bot.census(s);
    out.got = [Transport.slot(B, 'hydrogen').n, Transport.slot(B, 'helium').n];
    out.bal = ['hydrogen', 'helium'].map(k => c1[k] - (c0[k] || 0) - s.total[k] + s.used[k]);
    out.cost = s.linkCost('cycler', 1, 1).metal;
    out`);
  assert.match(r.moon, /Only at Jupiter/); assert.deepEqual([...r.rate], [1, 0.4, 'hydrogen']);
  assert.match(r.same, /another world/); assert.equal(r.link, 'ok');
  assert.ok(r.got[0] > 100 && r.got[1] > 25, 'gas arrived ' + r.got); near(r.got[1] / r.got[0], 0.25, 0.2);
  for (const b of r.bal) assert.ok(Math.abs(b) < 1e-6, 'balance ' + b);
  assert.equal(r.cost, 1500);
});

test('the settings of a new game do what they say', () => {
  const run = load();
  const r = run(`
    const mk = (o) => new Sim(Object.assign({ seed: 4 }, o)), out = {};
    const rich = (s) => { const m = s.mapList[0]; let a = 0; for (const v of m.rich) a += v; return a; };
    out.starts = START_WORLDS.map(w => { const s = mk({ start: w }), m = s.maps[w]; let near = {}; for (let y = -45; y < 45; y++) for (let x = -45; x < 45; x++) { const i = m.ix(...m.shift(m.landing.x, m.landing.y, x, y)); if (m.dep[i]) near[ITEM_KEYS[m.dep[i] - 1]] = 1; } return [w, !!m.hub, !!near.ore, !!near.ice, !!near.rare]; });
    out.rich = rich(mk({ richness: 2 })) / rich(mk({}));
    out.tech = ['none', 'some', 'all'].map(t => Object.keys(mk({ tech: t }).techs).length);
    out.stock = mk({ stock: 4 }).maps.earth.stock.metal / mk({}).maps.earth.stock.metal;
    out.end = [mk({ endless: true }).star.deadline, mk({ deadline: 1e8 }).star.deadline];
    const s = mk({ blast: 8, blastAngle: 90 }); out.blast = s.star.blastPos().map(v => Math.round(v / PHYS.PC * 1000) / 1000); out.gap = s.star.gap();
    out.presets = Object.keys(PRESETS).map(k => !!mk(PRESETS[k].opts));
    const t = Save.parse(Save.text(mk({ start: 'mars', deadline: 1e7, blast: 8 }))); out.saved = [t.star.deadline, t.star.gap(), t.mapList[0].id];
    out`);
  for (const w of r.starts) assert.deepEqual([...w].slice(1), [true, true, true, true], w[0]);
  near(r.rich, 2, 0.1, 'richness'); assert.ok(r.tech[0] === 1 && r.tech[1] > 10 && r.tech[2] > 40);
  assert.equal(r.end[0], Infinity); assert.equal(r.end[1], 1e8); assert.ok(r.stock > 3);
  assert.deepEqual([...r.blast], [8, 0, 0]); near(r.gap, 8, 1e-6);
  assert.deepEqual([...r.saved], [1e7, 8, 'mars']);
});
