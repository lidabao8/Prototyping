'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');

const BASE = `
  const s = new Sim({ seed: 3, start: 'moon' }), m = s.maps.moon;
  m.terrain.fill(0); m.dep.fill(ITEM_IX.ore + 1); m.rich.fill(10);
  for (const k of ITEM_KEYS) m.stock[k] = 900;
  const at = (t, x, y) => { const e = s.place('moon', t, x, y, 0); if (e.err) throw new Error(t + e.err); return e; };
  const X = m.landing.x + 10, Y = m.landing.y - 20;
  const a = at('mine', X, Y), b = at('mine', X, Y + 4), c = at('smelter', X + 6, Y + 2), d = at('fabricator', X + 12, Y + 2);
  Bot.wire(s, 'moon', a); Bot.wire(s, 'moon', c); Bot.wire(s, 'moon', d);
  Bot.join(s, 'moon', a, c); Bot.join(s, 'moon', b, c); Bot.join(s, 'moon', c, d);
  const shape = () => JSON.stringify([...m.ents.values()].map(e => { const o = Blueprint.ent(e); return [o.id, o.type, o.x, o.y, o.rot, o.tier, o.recipe]; }).sort((p, q) => p[0] - q[0])) + [...m.segs.values()].map(q => Blueprint.lineKey(Blueprint.line(m, q))).sort().join('\\n');
  const total = () => { const c = Bot.census(s); return ITEM_KEYS.map(k => (c[k] || 0) - (s.total[k] - s.used[k])); };
`;

test('a copied block works like the original, turned or not', () => {
  const run = load();
  run(BASE);
  const r = run(`
    s.opts.creative = true;
    const bp = Blueprint.capture(m, X - 1, Y - 1, X + 16, Y + 8);
    let t = bp; for (let i = 0; i < 4; i++) t = Blueprint.turn(t);
    const same = JSON.stringify(t.ents.map(e => [e.x, e.y])) === JSON.stringify(bp.ents.map(e => [e.x, e.y]));
    const p1 = Blueprint.place(s, m, bp, X, Y - 20), p2 = Blueprint.place(s, m, Blueprint.turn(bp), X + 30, Y - 20);
    s.run(1);
    const links = (es) => { const ids = new Set(es.map(e => e.id)); return [...m.segs.values()].filter(q => q.from && q.to && ids.has(q.from.m) && ids.has(q.to.m)).length; };
    [bp.ents.length, bp.lines.length, same, p1.length, links(p1), p2.length, links(p2)]`);
  assert.equal(r[1], 3); assert.ok(r[2]);
  assert.equal(r[3], r[0]); assert.equal(r[4], 3);
  assert.equal(r[5], r[0]); assert.equal(r[6], 3);
});

test('undo puts back exactly what was there, and costs nothing', () => {
  const run = load();
  run(BASE);
  const r = run(`
    s.run(20);
    const before = shape(), t0 = total(), snap = Blueprint.snapshot(s, m);
    const cut = [...m.segs.values()].find(q => q.to.m === d.id), e = at('station', X + 12, Y + 9);
    s.techs.drones = true;
    s.connect('moon', { x: cut.path[1][0], y: cut.path[1][1] }, { m: b.id });
    s.remove(a.id); s.remove(c.id);
    at('solar', X + 6, Y + 2);
    s.run(5);
    const mid = shape();
    Blueprint.restore(s, snap);
    s.run(10);
    const t1 = total();
    [before === shape(), mid !== before, Math.max(...t0.map((v, i) => Math.abs(v - t1[i]))), m.queue.length]`.replace("at('station'", "(s.techs.drones = true, at('station'").replace('Y + 9);', 'Y + 9));'));
  assert.ok(r[0], 'same buildings and lines'); assert.ok(r[1]);
  assert.ok(r[2] < 1e-6, `drift ${r[2]}`); assert.equal(r[3], 0);
});
