'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
// One function body instead of a vm context: the bot plays a whole game and vm is slow
const src = ['../js/util.js', '../js/mercury/rules.js', 'mercury-bot.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
const { Merc, MERC, WORKS, Columns, V3, DEG, MercBot } = new Function(src + '\nreturn { Merc, MERC, WORKS, Columns, V3, DEG, MercBot };')();
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what || ''} ${a} should be ${b}`);
const run = (s, days) => { for (let i = 0; i < days * 10; i++) s.tick(0.1); };
const rich = (o) => { const s = new Merc(o); s.stock = 1e5; s.mirrors = 1e5; s.keep = 1e9; return s; };
const eq = (deg, lat) => { const a = deg * DEG, b = (lat || 0) * DEG; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; };
const ok = (w) => { assert.ok(!w.err, w.err); return w; };

test('Mercury has its real mass and a core of about three quarters of it', () => {
  const s = new Merc();
  near(s.total(), MERC.MASS, 1); assert.equal(Columns.n, 10242);
  const core = s.core.reduce((a, b) => a + b, 0) / MERC.MASS; assert.ok(core > 0.7 && core < 0.78, core);
});

test('a mine needs a carrier, then gives metal and sinks no deeper than its floor', () => {
  const s = rich(), m = ok(s.place({ type: 'mine', p: eq(0, 11), a: 10 * DEG }));
  run(s, 20); assert.equal(m.state, 'nolift'); assert.equal(s.mass, 1);
  ok(s.place({ type: 'track', p: eq(-15), q: eq(15) }));
  const before = s.stock; run(s, 20); assert.ok(m.flow > 0, m.state); assert.ok(s.waste > 0);
  run(s, 80); assert.ok(!s.works.includes(m), 'a used-up mine clears itself away');
  assert.ok(Math.min(...s.r) > MERC.MINE_FLOOR - 0.01, Math.min(...s.r)); assert.ok(s.stock > before);
});

test('no matter appears or vanishes', () => {
  const s = new Merc(), b = new MercBot(s);
  s.stock = 3000; b.run(300);
  const have = s.total() + s.stock + s.mirrors + s.engine + s.waste + s.works.reduce((q, w) => q + w.paid, 0);
  // the landed smelter adds a little while the stock is empty
  assert.ok(have >= MERC.MASS + 3000 - 1 && have < MERC.MASS + 3000 + 300 * 0.6 + 1, have - MERC.MASS);
  for (let i = 0; i < Columns.n; i++) assert.ok(s.rock[i] >= 0 && s.core[i] >= 0 && s.ore[i] >= -1e-9 && s.ore[i] <= s.rock[i] + 1e-9);
});

test('removing gives everything back, a ring takes what hangs on it', () => {
  const s = rich(), R = ok(s.place({ type: 'ring', axis: [0, 1, 0], from: eq(0) }));
  ok(s.place({ type: 'yard', ring: R.id, ang: 0.3 })); ok(s.place({ type: 'wings', ring: R.id, ang: -0.3 }));
  run(s, 50); assert.equal(R.paid, R.cost); s.remove(R.id);
  assert.equal(s.works.length, 0); near(s.stock, 1e5, 1e-6);
});

test('a splitter works below a ring only, reaches the core, and the ground beside it is lost', () => {
  const s = rich();
  assert.ok(s.check({ type: 'splitter', p: eq(-15), q: eq(15) }).err);
  const R = ok(s.place({ type: 'ring', axis: [0, 1, 0], from: eq(0) }));
  const f = ok(s.place({ type: 'solar', p: eq(0, 9), a: 8 * DEG }));
  assert.match(s.check({ type: 'splitter', p: eq(-15), q: eq(15) }).warn, /will be lost/);
  assert.ok(s.check({ type: 'splitter', p: eq(-15, 50), q: eq(15, 50) }).err);
  s.upgrade(R.id); const w = ok(s.place({ type: 'splitter', p: eq(-15), q: eq(15) }));
  run(s, 200); assert.ok(w.metal > w.flow * 0.6, 'mostly core metal'); assert.ok(Math.min(...s.r) < MERC.CORE);
  assert.ok(!s.works.includes(f)); assert.ok(s.lost >= 1);
});

test('heat slows digging and radiators help', () => {
  const go = (cool) => {
    const s = rich(); s.place({ type: 'ring', axis: [0, 1, 0], from: eq(0) });
    const w = s.place({ type: 'splitter', p: eq(-15), q: eq(15) });
    if (cool) for (const a of [-20, -8, 8, 20]) ok(s.place({ type: 'wings', ring: s.works[0].id, ang: Merc.ringAngle(s.works[0], eq(a)) }));
    run(s, 35); s.upgrade(w.id); run(s, 40); return w;
  };
  const a = go(false), b = go(true); assert.ok(a.T > b.T * 1.3, `${a.T} ${b.T}`); assert.ok(b.flow > a.flow);
});

test('power: solar follows the Sun, short power is shared by priority', () => {
  const s = new Merc(), w = s.place({ type: 'solar', p: eq(5), a: 10 * DEG });
  run(s, 20); assert.ok(w.flow > 0); run(s, 75); assert.equal(w.flow, 0); assert.equal(w.state, 'night');
  const q = rich(); q.mirrors = 0; const R = q.place({ type: 'ring', axis: [0, 1, 0], from: eq(0) });
  q.place({ type: 'splitter', p: eq(-15), q: eq(15) }); q.place({ type: 'mine', p: eq(60), a: 15 * DEG });
  q.prio.mine = 3; q.prio.split = 1; run(q, 14); assert.ok(q.shares.mine > q.shares.split, JSON.stringify(q.shares)); assert.ok(R.paid);
});

test('a loaded game goes on step for step like the saved one', () => {
  const s = new Merc(), b = new MercBot(s); s.stock = 4000; b.run(150);
  const c = Merc.unpack(JSON.parse(JSON.stringify(s.pack()))), d = Merc.unpack(JSON.parse(JSON.stringify(s.pack())));
  run(s, 20); run(c, 20); run(d, 20);
  near(c.stock, s.stock, 0.01); near(c.total(), s.total(), 0.01); assert.equal(c.stock, d.stock);
  assert.deepEqual(c.works.map(w => w.type + w.state), s.works.map(w => w.type + w.state));
});

test('an empty purse always recovers', () => {
  const s = new Merc(); s.stock = 0; run(s, 60); assert.ok(s.stock >= 25);
});

test('a scripted player finishes the engine and takes all of Mercury apart', () => {
  const s = new Merc(); new MercBot(s).run(1500);
  assert.ok(s.gone, 'mass left ' + s.mass); assert.ok(s.done > 0 && s.done < 1300, s.done);
  assert.deepEqual(MERC.ENGINE, Math.round(s.engine));
});
