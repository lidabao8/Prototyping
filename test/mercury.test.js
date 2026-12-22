'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
// One function body instead of a vm context: the bot plays a whole game and vm is slow
const src = ['../js/util.js', '../js/mercury/rules.js', 'mercury-bot.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
const { Merc, MERC, WORKS, STAGES, ADVANCES, Columns, V3, DEG, MercBot } = new Function(src + '\nreturn { Merc, MERC, WORKS, STAGES, ADVANCES, Columns, V3, DEG, MercBot };')();
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what || ''} ${a} should be ${b}`);
const run = (s, days) => { for (let i = 0; i < days * 10; i++) s.tick(0.1); };
// plenty of everything, all stages open, and receivers that take in all light
const TAKE = MERC.RECEIVE;
const plain = (o) => { MERC.RECEIVE = TAKE; return new Merc(o); };
const rich = (o) => { const s = new Merc(o); MERC.RECEIVE = 1e9; s.stock = 1e5; s.mirrors = 1e5; s.keep = 1e9; s.stage = 6; return s; };
const eq = (deg, lat) => { const a = deg * DEG, b = (lat || 0) * DEG; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; };
const ok = (w) => { assert.ok(!w.err, w.err); return w; };

test('Mercury has its real mass and a core of about three quarters of it', () => {
  const s = plain();
  near(s.total(), MERC.MASS, 1); assert.equal(Columns.n, 10242);
  const core = s.core.reduce((a, b) => a + b, 0) / MERC.MASS; assert.ok(core > 0.7 && core < 0.78, core);
});

test('a mine needs a carrier, stays for good, and digs deeper with each size', () => {
  const s = rich(), m = ok(s.place({ type: 'mine', p: eq(0, 11), a: 10 * DEG }));
  run(s, 20); assert.equal(m.state, 'nolift'); assert.equal(s.mass, 1);
  ok(s.place({ type: 'track', p: eq(-15), q: eq(15) }));
  run(s, 20); const first = m.flow; assert.ok(first > 0, m.state);
  run(s, 160); assert.ok(s.works.includes(m)); assert.equal(m.state, 'deep'); assert.ok(m.flow > 0 && m.flow < first * 0.75, 'slower in hard ground');
  s.upgrade(m.id); run(s, 13); assert.ok(m.flow > first * 1.4, m.flow);
  for (let k = 0; k < 3; k++) { s.upgrade(m.id); run(s, 25); } assert.equal(m.level, 5);
  run(s, 60); assert.ok(m.depth > 0.17, 'the largest reaches the core ' + m.depth); assert.ok(m.metal > 0);
});

test('no matter appears or vanishes', () => {
  const s = plain(), b = new MercBot(s);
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

test('a splitter works below a ring only, reaches the core, and works beside it ride down', () => {
  const s = rich();
  assert.ok(s.check({ type: 'splitter', p: eq(-15), q: eq(15) }).err);
  const R = ok(s.place({ type: 'ring', axis: [0, 1, 0], from: eq(0) }));
  const f = ok(s.place({ type: 'solar', p: eq(0, 9), a: 8 * DEG }));
  assert.ok(s.check({ type: 'splitter', p: eq(-15, 50), q: eq(15, 50) }).err);
  s.upgrade(R.id); const w = ok(s.place({ type: 'splitter', p: eq(-15), q: eq(15) }));
  run(s, 200); assert.ok(w.metal > w.flow * 0.42, 'mostly core metal'); assert.ok(Math.min(...s.r) < MERC.CORE);
  assert.ok(s.works.includes(f), 'nothing is destroyed'); assert.ok(f.cells.some(i => s.r[i] < 0.93), 'the ground below it sank');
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
  const s = plain(), w = s.place({ type: 'solar', p: eq(5), a: 10 * DEG });
  run(s, 20); assert.ok(w.flow > 0); run(s, 75); assert.equal(w.flow, 0); assert.equal(w.state, 'night');
  const q = rich(); q.mirrors = 0; const R = q.place({ type: 'ring', axis: [0, 1, 0], from: eq(0) });
  q.place({ type: 'splitter', p: eq(-15), q: eq(15) }); q.place({ type: 'mine', p: eq(60), a: 15 * DEG });
  q.prio.mine = 3; q.prio.split = 1; run(q, 14); assert.ok(q.shares.mine > q.shares.split, JSON.stringify(q.shares)); assert.ok(R.paid);
});

test('a loaded game goes on step for step like the saved one', () => {
  const s = plain(), b = new MercBot(s); s.stock = 4000; b.run(330); assert.ok(s.stage >= 3);
  const c = Merc.unpack(JSON.parse(JSON.stringify(s.pack()))), d = Merc.unpack(JSON.parse(JSON.stringify(s.pack())));
  run(s, 20); run(c, 20); run(d, 20);
  near(c.stock, s.stock, 0.01); near(c.total(), s.total(), 0.01); assert.equal(c.stock, d.stock);
  assert.deepEqual(c.works.map(w => w.type + w.state), s.works.map(w => w.type + w.state));
});

test('an empty purse always recovers', () => {
  const s = plain(); s.stock = 0; run(s, 60); assert.ok(s.stock >= 25);
});

test('stages open works, sizes and advances in turn', () => {
  const s = plain(); assert.match(s.check({ type: 'ring', axis: [0, 1, 0], from: eq(0) }).err, /stage 2/);
  s.stock = 1e4; s.mirrors = 1000; const m = ok(s.place({ type: 'mine', p: eq(0, 11), a: 13 * DEG })); ok(s.place({ type: 'mine', p: eq(0, -16), a: 13 * DEG })); ok(s.place({ type: 'track', p: eq(-15), q: eq(15) }));
  run(s, 15); assert.ok(s.upgrade(m.id).err); assert.ok(s.advance('coils').err);
  run(s, 80); assert.ok(s.stage >= 1, s.made); assert.ok(!s.upgrade(m.id).err); assert.ok(!s.advance('coils').err); assert.ok(s.advance('coils').err);
  assert.ok(!s.check({ type: 'ring', axis: [0, 1, 0], from: eq(0) }).err);
  for (const [k, a] of Object.entries(ADVANCES)) assert.ok(a.stage < STAGES.length && a.cost > 0, k);
});

test('mirrors need receivers, and a forge wins more metal', () => {
  const s = rich(); MERC.RECEIVE = TAKE; run(s, 1); assert.equal(s.now.swarm, TAKE);
  const R = ok(s.place({ type: 'ring', axis: [0, 1, 0], from: eq(0) })), c = ok(s.place({ type: 'receiver', ring: R.id, ang: 0.4 }));
  run(s, 30); near(s.now.swarm, TAKE + WORKS.receiver.take, 1e-6); assert.equal(c.state, 'glare');
  ok(s.place({ type: 'splitter', p: eq(-15), q: eq(15) })); run(s, 20); near(s.now.won, MERC.RECOVER, 1e-9);
  ok(s.place({ type: 'forge', ring: R.id, ang: -0.4 })); run(s, 30); assert.ok(s.now.won > MERC.RECOVER + 0.05, s.now.won);
});

test('a scripted player goes through all stages; what is in orbit stays', () => {
  const s = plain(); new MercBot(s).run(1500);
  assert.ok(s.gone, 'mass left ' + s.mass); assert.equal(s.stage, STAGES.length); assert.ok(s.done > 0 && s.done < 1200, s.done);
  assert.equal(Math.round(s.engine), MERC.ENGINE); assert.ok(s.works.length > 10 && s.works.every(w => WORKS[w.type].where === 'orbit'));
  const T = Object.values(s.passed); assert.ok(T.every((t, i) => !i || t >= T[i - 1] + 20), 'every stage takes a while ' + T);
});
