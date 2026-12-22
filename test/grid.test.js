'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');

test('tiles stay near square and rows step down towards the poles', () => {
  const run = load();
  const r = run(`[560, 700, 760, 800, 900, 1080, 1200, 1620].map(n => {
    const g = Grid.of(n), w = [];
    for (let y = 0; y < g.h; y++) if (y >= g.cap && y < g.h - g.cap) w.push(g.width(y));
    const mirror = [...g.cols].every((c, y) => c === g.cols[g.h - 1 - y]);
    const thick = g.bands.filter(b => b[0] >= g.cap && b[1] <= g.h - g.cap).map(b => b[1] - b[0]);
    return { n, lo: Math.min(...w), hi: Math.max(...w), mirror, top: g.cols[g.h / 2], bands: g.bands.length, thin: Math.min(...thick), sum: g.bands.reduce((a, b) => a + b[1] - b[0], 0) === g.h };
  })`);
  for (const q of r) { assert.ok(q.lo > 0.78 && q.hi < 1.31, JSON.stringify(q)); assert.ok(q.mirror); assert.equal(q.top, q.n); assert.ok(q.thin >= 4, 'thinnest band ' + JSON.stringify(q)); assert.ok(q.sum); }
});

test('neighbors agree with each other everywhere, over shift lines and round the back', () => {
  const run = load();
  const r = run(`
    const g = Grid.of(560); let bad = 0, two = 0, gaps = 0;
    for (let y = 0; y < g.h - 1; y++) for (let x = 0; x < g.cols[y]; x++) {
      const s = g.next(x, y, 1);
      if (!s.length) gaps++;
      if (s.length > 1) two++;
      for (const q of s) if (!g.next(q, y + 1, -1).includes(x) || !g.adjacent([x, y], [q, y + 1]) || !g.adjacent([q, y + 1], [x, y])) bad++;
      // touching tiles are close on the ground
      for (const q of s) if (g.dist(g.unit(x + 0.5, y + 0.5), g.unit(q + 0.5, y + 1.5)) > 1.3) bad++;
    }
    const e = g.cols[100];
    ({ bad, two, gaps, round: g.adjacent([0, 100], [e - 1, 100]), wrap: [g.ix(-1, 100) === g.ix(e - 1, 100), g.ix(e, 100) === g.ix(0, 100)], tile: [0, 1, 777, g.tiles - 1].every(i => g.ix(...g.tile(i)) === i) })`);
  assert.equal(r.bad, 0); assert.equal(r.gaps, 0); assert.ok(r.two > 0); assert.ok(r.round); assert.deepEqual([...r.wrap], [true, true]); assert.ok(r.tile);
});

test('points and tiles turn into each other, and distances are true', () => {
  const run = load();
  const r = run(`
    const g = Grid.of(900), rnd = U.rng(4); let worst = 0, off = 0;
    for (let i = 0; i < 4000; i++) {
      const y = 1 + rnd() * (g.h - 2), x = rnd() * g.cols[Math.floor(y)], q = g.locate(g.unit(x, y));
      worst = Math.max(worst, Math.abs(q[0] - x) * (g.cols[Math.floor(y)] > 20 ? 1 : 0), Math.abs(q[1] - y));
      const u = g.unit(x, y), v = g.offset(u, 6, -8); off = Math.max(off, Math.abs(g.dist(u, v) - 10));
    }
    const a = g.unit(0.5, 225.5), b = g.unit(450.5, 225.5);
    ({ worst, off, half: g.dist(a, b), east: g.offset(a, 5, 0)[0] > a[0], south: g.offset(a, 0, 5)[1] < a[1],
      rect: [g.rectDist(g.unit(5, 225.5), 0, 220, 10, 10), g.rectDist(g.unit(-7, 225), 0, 220, 10, 10), g.rectDist(g.unit(5, 240), 0, 220, 10, 10), g.rectDist(g.unit(899.5, 225), 898, 220, 10, 10)] })`);
  assert.ok(r.worst < 1e-6, 'round trip ' + r.worst); assert.ok(r.off < 1e-6); assert.ok(Math.abs(r.half - 450) < 1);
  assert.ok(r.east && r.south);
  assert.equal(r.rect[0], 0); assert.ok(Math.abs(r.rect[1] - 7) < 0.05); assert.ok(Math.abs(r.rect[2] - 10) < 0.05); assert.equal(r.rect[3], 0);
});

test('boxes work across the back of the world and over shift lines', () => {
  const run = load();
  const r = run(`
    const g = Grid.of(900), m = { grid: g }, b = new Box(g, 895, 220, 4, 230);
    const line = g.bands.find(q => q[2] === 900)[0], c = new Box(g, 300, line + 3, 260, line - 3);
    let n = 0, k = 0;
    for (let y = 210; y < 240; y++) for (let x = 0; x < 900; x++) if (b.has(x, y)) n++;
    for (let y = line - 6; y < line + 6; y++) for (let x = 0; x < g.cols[y]; x++) if (c.has(x, y)) k++;
    ({ n, k, holds: [b.holds(896, 221, 5, 3), b.holds(1, 221, 5, 3)], meets: [b.meets(4, 230, 3, 3), b.meets(5, 230, 3, 3), b.meets(892, 219, 3, 1), b.meets(892, 219, 4, 2), b.meets(893, 222, 4, 2)],
      around: (() => { const a = Box.around(m, [{ x: 898, y: 200, w: 4, h: 3 }, { x: 5, y: 205, w: 3, h: 3 }], 1); return [a.holds(897, 199, 12, 10), a.has(896, 204), a.has(9, 204)]; })() })`);
  assert.equal(r.n, 110); assert.ok(r.k > 150 && r.k < 190, 'over a line ' + r.k);
  assert.deepEqual([...r.holds], [true, false]); assert.deepEqual([...r.meets], [true, false, false, true, true]);
  assert.deepEqual([...r.around], [true, false, false]);
});

const OPEN = `
  const s = new Sim({ seed: 5, creative: true, start: 'moon' }), m = s.maps.moon, g = m.grid;
  m.terrain.fill(0); m.dep.fill(0);
  const line = g.bands.find(q => q[2] === g.n)[0];     // first row of the widest band
  const at = (t, x, y, o) => { const e = s.place('moon', t, x, y, 0, o); if (e.err) throw new Error(t + ' ' + e.err); return e; };
  const fill = (e, k, n) => { e.slots = [{ item: k, mode: 'supply', n }]; m.dirtyFlows = true; };
  const good = (p) => p.every((q, i) => !i || g.adjacent(p[i - 1], q));
`;

test('buildings keep off shift lines, and wrap round the back', () => {
  const run = load();
  run(OPEN);
  const r = run(`
    const a = s.place('moon', 'station', 10, line - 1, 0).err, b = at('station', 10, line), c = at('station', g.n - 1, 170);
    ({ a, b: !!b.id, x: c.x, under: [m.entAt(0, 171) === c, m.entAt(1, 171) === c, m.entAt(2, 171)], again: s.place('moon', 'lab', 1, 171, 0).err, pole: s.place('moon', 'lab', 1, 0, 0).err || 'free' })`);
  assert.match(r.a, /grid shifts/); assert.ok(r.b); assert.equal(r.x, 699); assert.deepEqual([...r.under], [true, true, null]); assert.match(r.again, /already here/);
});

test('belts carry goods over a shift line and round the back, and keep every item', () => {
  const run = load();
  run(OPEN);
  const r = run(`
    const go = (x0, y0, x1, y1) => {
      const a = at('station', x0, y0), b = at('station', x1, y1); fill(a, 'ore', 200);
      const q = Bot.join(s, 'moon', a, b), n = q.path.length; s.run(60);
      return { ok: good(q.path), n, got: Transport.slot(b, 'ore').n + a.slots[0].n + q.items().reduce((t, i) => t + i[2], 0), len: q.len };
    };
    const over = go(100, line + 8, 80, line - 12), back = go(g.n - 8, 170, 9, 170), south = go(200, g.h - line - 12, 160, g.h - line + 9);
    // a branch and a junction on the line itself
    const q = [...m.segs.values()][0], t = q.path.findIndex(p => p[1] === line), c = at('station', 60, line + 6);
    const br = Bot.join(s, 'moon', { x: q.path[t][0], y: q.path[t][1] }, c);
    const text = Save.text(s), twin = Save.parse(text); s.run(20); twin.run(20);
    ({ over, back, south, br: good(br.path), same: Save.text(s) === Save.text(twin), paths: [...m.segs.values()].every(k => JSON.stringify(Save.unpackPath(Save.packPath(k.path, g), g)) === JSON.stringify(k.path)) })`);
  for (const k of ['over', 'back', 'south']) { assert.ok(r[k].ok, k); assert.equal(r[k].got, 200, k + ' ' + JSON.stringify(r[k])); assert.ok(r[k].len < 60, k + ' is direct: ' + r[k].len); }
  assert.ok(r.br); assert.ok(r.same); assert.ok(r.paths);
});

test('tracks, power and drones reach over a shift line', () => {
  const run = load();
  run(OPEN);
  const r = run(`
    const a = at('station', 100, line + 4), b = at('station', 80, line - 30), p = s.planLink('train', a, b);
    const x = g.across(100, line + 4, line - 7), c = at('station', x, line - 7);
    const pole = at('pylon', 104, line + 1), q = at('pylon', g.across(104, line + 1, line - 9), line - 9);
    s.run(1);
    ({ path: good(p.path.filter((_, i) => 1)) || p.path.length, len: p.len, wired: m.wires.some(w => w.includes(pole) && w.includes(q)), near: a.near.some(n => n.e === c), covers: Network.covers(m, pole, c) })`);
  assert.ok(r.len > 26 && r.len < 62, 'track ' + r.len); assert.ok(r.wired); assert.ok(r.near); assert.ok(r.covers);
});

test('blueprints and copies land on both sides of a shift line', () => {
  const run = load();
  run(OPEN);
  const r = run(`
    const X = 100, Y = line + 20, st = at('station', X, Y), sm = at('smelter', X + 5, Y), py = at('pylon', X + 4, Y + 4);
    st.slots = [{ item: 'ore', mode: 'request', n: 0 }, { item: 'metal', mode: 'supply', n: 0 }];
    Bot.join(s, 'moon', st, sm); Bot.join(s, 'moon', sm, st);
    const bp = Blueprint.capture(m, X - 1, Y - 2, X + 9, Y + 6), before = m.segs.size;
    const far = Blueprint.place(s, m, bp, 300, line - 20), split = Blueprint.place(s, m, bp, 340, line - 2);
    const b = Fields.block(m, X - 1, Y - 2, X + 9, Y + 6), box = [X - 20, line - 30, X + 30, Y + 8], cells = Fields.cells(m, b, ...box);
    const seen = new Set(); let clash = 0, off = 0; const B = new Box(g, ...box);
    for (const c of cells) for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const k = m.ix(b.x + c[0] + i, b.y + c[1] + j); if (seen.has(k) || m.occ[k]) clash++; seen.add(k); }
    for (const c of cells) if (!B.meets(b.x + c[0], b.y + c[1], b.w, b.h)) off++;
    ({ parts: bp.ents.length, far: far.length, lines: m.segs.size - before, split: split.length, n: cells.length, north: cells.filter(c => b.y + c[1] + b.h <= line).length, clash, off })`);
  assert.equal(r.far, r.parts); assert.ok(r.lines >= 2); assert.ok(r.n > 15, 'copies ' + r.n); assert.ok(r.north > 4, 'copies north ' + r.north); assert.equal(r.clash, 0); assert.equal(r.off, 0);
});
