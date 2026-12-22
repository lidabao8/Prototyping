'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');

const BASE = `
  const s = new Sim({ seed: 3, start: 'earth' }), E = s.maps.earth;
  for (const t of ['fibre', 'rockets', 'grid', 'superconductors', 'driver', 'orbit', 'elevator', 'drones']) s.techs[t] = true;
  s.applyTechs();
  const give = (m) => { for (const k of ITEM_KEYS) { s.total[k] += 900 - m.stock[k]; m.stock[k] = 900; } };
  give(E);
  const P = (map, t, x, y, o) => { const m = s.maps[map], h = m.hub; const e = Bot.put(s, map, t, h.x + x, h.y + y, o); Bot.wire(s, map, e); return e; };
  const link = (t, a, b) => { const r = s.addLink(t, a.id, b.id); if (r.err) throw new Error(t + ': ' + r.err); return r.link; };
  const drift = () => { const c = Bot.census(s); return Math.max(...ITEM_KEYS.map(k => Math.abs((c[k] || 0) - (START_STOCK[k] || 0) - (s.total[k] - s.used[k])))); };
`;

test('a rocket founds a site on the Moon and keeps it supplied', () => {
  const run = load();
  run(BASE);
  const r = run(`
    const early = s.expedition('moon', s.addMap('moon').landing.x, s.addMap('moon').landing.y).err;
    const pad = P('earth', 'pad', 8, 0);
    s.run(30); give(E);
    const L = s.addMap('moon').landing, q = s.expedition('moon', L.x, L.y);
    if (q.err) throw new Error(q.err);
    s.run(10);
    const M = s.maps.moon, hub = !!M.hub, first = M.stock.metal;
    const l = link('rocket', pad, M.hub);
    M.stock.metal = 0; M.stock.parts = 0; s.total.metal -= first; s.total.parts -= 80;
    M.keep = { parts: 150 };
    s.run(200);
    [early, hub, first, l.why, M.stock.parts, s.used.propellant, drift()]`);
  assert.match(r[0], /launch pad/); assert.ok(r[1]); assert.ok(r[2] >= 200);
  assert.ok(r[4] >= 150, `parts ${r[4]} ${r[3]}`);
  assert.ok(r[5] > 100, 'rockets burn propellant');
  assert.ok(r[6] < 1e-6, `drift ${r[6]}`);
});

test('mass driver, elevator and tug move goods, one way or both', () => {
  const run = load();
  run(BASE);
  const r = run(`
    s.opts.creative = true;
    const H = (id) => { const m = s.addMap(id); if (!m.hub) { const q = s.expedition(id, m.landing.x, m.landing.y); if (q.err) throw new Error(q.err); s.run(2); } return m; };
    const M = H('moon'), O = H('moon_o'), Q = H('earth_o');
    const pow = (map, n, x) => { for (let i = 0; i < n; i++) P(map, 'solar', x + i * 3, -14, { gap: 0 }); };
    pow('moon', 24, -30);
    const dr = P('moon', 'driver', 10, 0), ca = P('moon_o', 'catcher', 10, 0), el = P('moon', 'elevator', -12, 0), dk = P('moon_o', 'dock', -12, 0), dk2 = P('earth_o', 'dock', 10, 0);
    dr.slots = [{ item: 'metal', mode: 'supply', n: 600 }]; ca.slots = [{ item: 'metal', mode: 'request', n: 0 }];
    el.slots = [{ item: 'ice', mode: 'supply', n: 500 }, { item: 'parts', mode: 'request', n: 0 }];
    dk.slots = [{ item: 'ice', mode: 'request', n: 0 }, { item: 'parts', mode: 'supply', n: 400 }, { item: 'silicon', mode: 'supply', n: 400 }];
    dk2.slots = [{ item: 'silicon', mode: 'request', n: 0 }];
    const c0 = Bot.census(s), t0 = Object.assign({}, s.total);
    const bad = s.planLink('driver', el, ca).err, bad2 = s.planLink('elevator', el, dk2).err;
    link('driver', dr, ca); link('elevator', el, dk); link('tug', dk, dk2);
    s.run(60);
    const c1 = Bot.census(s);
    const lost = Math.max(...['metal', 'ice', 'parts', 'silicon'].map(k => Math.abs(c1[k] - c0[k] - (s.total[k] - t0[k]))));
    [bad, bad2, ca.slots[0].n, dk.slots[0].n, el.slots[1].n, dk2.slots[0].n, lost]`);
  assert.match(r[0], /mass driver/); assert.match(r[1], /Moon orbit/);
  assert.ok(r[2] >= 590, `thrown ${r[2]}`); assert.ok(r[3] > 300, `up ${r[3]}`); assert.ok(r[4] > 300, `down ${r[4]}`); assert.ok(r[5] > 200, `tugged ${r[5]}`);
  assert.ok(r[6] < 1e-6, `lost ${r[6]}`);
});

test('saving and loading changes nothing', () => {
  const run = load();
  run(BASE);
  const r = run(`
    const mi = Bot.dig(s, 'earth', 'ore', 'mine'), sm = P('earth', 'smelter', 8, 8), fa = P('earth', 'fabricator', 14, 8), pad = P('earth', 'pad', -12, 0), st = P('earth', 'station', 8, 14);
    Bot.wire(s, 'earth', mi);
    Bot.join(s, 'earth', mi, sm); const g = Bot.join(s, 'earth', sm, fa); Bot.join(s, 'earth', fa, E.hub);
    Bot.join(s, 'earth', { x: g.path[0][0], y: g.path[0][1] }, st);
    s.startResearch('overclock'); P('earth', 'lab', -8, 8);
    s.run(25); give(E);
    const L = s.addMap('moon').landing; const q = s.expedition('moon', L.x, L.y); if (q.err) throw new Error(q.err);
    s.run(9); link('rocket', pad, s.maps.moon.hub); s.maps.moon.keep = { metal: 400 };
    s.run(31.3);
    P('earth', 'solar', 20, 20); // something still waiting to be built
    const text = Save.text(s), t = Save.parse(text), again = Save.text(t);
    s.run(60); t.run(60);
    const a = Save.text(s), b = Save.text(t);
    let at = -1; if (a !== b) { at = 0; while (a[at] === b[at]) at++; }
    [text === again, a === b, at < 0 ? '' : a.slice(at - 80, at + 60) + ' <> ' + b.slice(at - 80, at + 60), text.length]`);
  assert.ok(r[0], 'loading and saving again gives the same file');
  assert.ok(r[1], r[2]);
});
