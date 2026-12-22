'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load');
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= Math.abs(b) * tol, `${what || ''} ${a} should be ${b}`);

const SUN = `
  const s = new Sim({ seed: 3, start: 'sun', creative: true }), m = s.maps.sun, st = s.star;
  const C = m.w / 2;
  const at = (t, x, y, o) => { const e = s.place('sun', t, x, y, 0, o); if (e.err) throw new Error(t + ' ' + e.err); return e; };
`;

test('the published numbers for the baseline engine', () => {
  const run = load();
  const r = run(`
    const units = 1e15 / STAR.UNIT, F = Star.jetForce(units, 0.004 * PHYS.C);
    const go = (myr) => { const s = new Sim({ bare: true }); s.star.coast([0, -F], myr * 1e6 * PHYS.YEAR, 0, 50); return [s.star.moved() / PHYS.PC, s.star.speed() / 1000]; };
    const loss = (() => { const s = new Sim({ bare: true }); s.star.coast([0, -F], 1e6 * PHYS.YEAR, 1e15, 50); return [1 - s.star.mass / PHYS.MSUN, s.star.moved() / PHYS.PC]; })();
    const full = (() => { const s = new Sim({ bare: true }); s.star.coast([0, -F], 2e6 * PHYS.YEAR, 1e15, 50); return s.star.gap(); })();
    ({ a: F / PHYS.MSUN, p: Star.jetPower(units, 0.004 * PHYS.C) / PHYS.LSUN, lift: 1e15 * PHYS.LIFT / PHYS.LSUN, one: go(1), mid: go(1.5), two: go(2), late: go(1.9), loss, full,
      mirror: Star.mirrorForce(STAR.MIRROR_FULL) / PHYS.MSUN, intake: MACHINES.intake.power * 1000 / (MACHINES.intake.rate * STAR.UNIT), reactor: -MACHINES.sreactor.power * 1000 / STAR.UNIT,
      twin: MACHINES.twinjet.jet.v / PHYS.C, polar: (() => { const mdot = PHYS.LSUN / (PHYS.LIFT + 0.5 * 5e5 * 5e5); return [mdot, mdot * 5e5 / PHYS.MSUN]; })() })`);
  near(r.a, 6.03e-10, 0.02); near(r.p, 1.88, 0.02); near(r.lift, 0.5, 0.02);
  near(r.one[0], 9.73, 0.02); near(r.mid[0], 21.89, 0.02); near(r.two[0], 38.92, 0.02); near(r.late[0], 35.12, 0.02);
  near(r.one[1], 19.0, 0.02); near(r.two[1], 38.1, 0.02);
  near(r.loss[0], 0.016, 0.03); near(r.loss[1], 9.73, 0.02); near(r.full, 42.9, 0.02);
  near(r.mirror, 3.2e-13, 0.02);
  near(r.intake, 1.91e11, 0.001, 'lifting cost'); near(r.reactor, 8.65e13 * 0.3, 0.01, 'helium yield');
  near(r.twin, 0.004, 0.01); near(r.polar[0], 1.2e15, 0.05); near(r.polar[1], 3.0e-10, 0.05);
});

test('engines push the way they should, add up, and cancel', () => {
  const run = load();
  run(SUN);
  const r = run(`
    const f = (e) => { e.flow = 100; const d = Star.dir(m, e), k = st.forceOf(e) * (e.d.pull ? 1 : -1); return [d[0] * k, d[1] * k]; };
    const n = at('twinjet', C - 3, 20), so = at('twinjet', C - 3, m.h - 20 - 7), e2 = at('polarjet', C - 60, 40);
    const mi = at('mirror', C - 3, 60, {}); mi.data = { foil: 1000 };
    const bad = s.place('sun', 'twinjet', 20, C - 4, 0).err;
    const a = f(n), b = f(so), c = f(mi);
    m.engines = [n, so]; Network.rebuild(s, m); n.flow = so.flow = 100; st.pos = [0, 0]; st.vel = [0, 0];
    const F = [a[0] + b[0], a[1] + b[1]];
    ({ north: a, south: b, mirror: c, sum: F, bad })`);
  assert.ok(r.north[1] < 0 && Math.abs(r.north[0]) < Math.abs(r.north[1]) * 0.05, 'a northern jet pushes south');
  assert.ok(r.south[1] > 0); assert.ok(r.mirror[1] > 0, 'a northern mirror pulls north');
  assert.ok(Math.abs(r.sum[1]) < Math.abs(r.north[1]) * 1e-6, 'opposite engines cancel');
  assert.match(r.bad, /planets/);
});

// a complete polar jet and a complete fusion engine, fed by belts and pipes
const RIG = `
  const feedHub = (goods) => { s.sources = goods; };
  const tick0 = s.tick.bind(s);
  s.tick = () => { for (const k of Object.keys(s.sources || {})) m.stock[k] = Math.min(9000, m.stock[k] + s.sources[k] * TICK); tick0(); };
  const J = (a, b, o) => Bot.join(s, 'sun', a, b, Object.assign({ tier: 3 }, o));
  const wire = (e) => Bot.wire(s, 'sun', e);
`;

test('a polar jet runs on swarm light alone', () => {
  const run = load();
  run(SUN); run(RIG);
  const r = run(`
    st.swarm = STAR.FULL * 0.5;
    const jet = at('polarjet', C - 2, 40, { tier: 2 }), it = at('intake', C - 3, 60, { tier: 2 });
    const rc = []; for (let i = 0; i < 1; i++) rc.push(at('sreceiver', C + 10, 50 + i * 6, { tier: 3 }));
    at('sradiator', C + 4, 44, { tier: 2 });
    [jet, it, ...rc].forEach(wire);
    J(it, jet);
    feedHub({ parts: 5, sc: 5 });
    s.run(30);
    [jet.st, it.st, jet.flow, jet.net.satBig, st.accel(), st.pos[1], st.jets, s.param('jet_polarjet')]`);
  near(r[2], 100, 0.03, 'flow'); near(r[3], 1, 0.01);
  near(r[4], 100 * 1e11 * 5e5 * r[7] / 1.989e30, 0.05, 'acceleration'); assert.ok(r[5] < 0);
});

test('a fusion engine lifts its own fuel and outgrows the sunlight it started with', () => {
  const run = load();
  run(SUN); run(RIG);
  const r = run(`
    st.swarm = STAR.FULL * 0.02;
    const jet = at('twinjet', C - 3, 20, { tier: 2 }), it = at('intake', C - 3, 60, { tier: 2 }), it2 = at('intake', C + 14, 50, { tier: 2 });
    const sp = at('separator', C + 24, 40, { tier: 2, recipe: 'separation' }), re = at('sreactor', C + 32, 38, { tier: 2 }), rc = at('sreceiver', C - 20, 40, { tier: 2 });
    jet.data = { v: 0.5 }; s.refresh(jet);
    at('sradiator', C + 38, 46, { tier: 3 }); at('sradiator', C + 6, 20, { tier: 3 });
    [jet, it, it2, sp, re, rc].forEach(wire);
    J(it, jet); J(it2, sp); J(sp, re); J(sp, jet);
    feedHub({ parts: 8, sc: 8, cores: 1 });
    s.run(200);
    const sun = st.coverage() * PHYS.LSUN;
    [jet.st + jet.why, jet.flow, jet.net.supply * 1000 / sun, re.st, sp.st + sp.why, st.accel(), s.param('jet_twinjet')]`);
  assert.ok(r[1] > 95, `flow ${r}`); assert.ok(r[2] > 3, `power against sunlight ${r[2]}`);
  near(r[5], r[1] * 1e11 * 1.2e6 * r[6] * 0.5 / 1.989e30, 0.03);
});

test('burn time finds the same thrust as a long stretch of build time', () => {
  const run = load();
  run(SUN); run(RIG);
  const r = run(`
    // a swarm kept up by launches at a fixed rate, and engines on short rations
    st.swarm = 0;
    const jet = at('polarjet', C - 2, 40, { tier: 2 }), it = at('intake', C - 3, 60, { tier: 2 }), rc = at('sreceiver', C + 10, 50, { tier: 3 }), mi = at('mirror', C - 3, m.h - 60);
    [jet, it, rc].forEach(wire); J(it, jet);
    const LR = 0.02; // collectors a second: about a twentieth of what is needed for full thrust
    const patch = (q) => { const t = q.tick.bind(q), M = () => q.maps.sun; q.tick = () => { q.star.swarm += LR * TICK; q.star.launched += LR * TICK; for (const k of ['parts', 'sc']) M().stock[k] += 0.05 * TICK; const u = q.maps.sun.ents.get(mi.id); u.inb.foil = Math.min(40, (u.inb.foil || 0) + 0.1 * TICK); t(); }; };
    patch(s);
    s.run(20);
    const b = new Burn(s); patch(b.copy); while (!b.work(100));
    const plan = [Math.hypot(...b.plan.force), b.plan.swarm];
    // build time: speed the slow processes up instead of waiting ten thousand years
    st.swarm = LR * STAR.SWARM_LIFE * s.param('swarmLife') * 12;
    for (const e of [jet, it]) { e.cond = b.plan.ents.find(q => q.id === e.id).cond; }
    mi.data.foil = 0.1 * STAR.FOIL_LIFE * 12;
    for (const k of ['parts', 'sc']) m.stock[k] = 0;
    let F = 0, fed = 0, n = 0;
    for (let i = 0; i < 4000; i++) { s.tick(); if (i > 500) { F += Math.hypot(...st.push); fed += jet.lack ? 0 : 1; n++; } }
    [plan[0], F / n, plan[1], st.swarm, b.plan.ents.find(q => q.id === jet.id).cond, fed / n]`);
  near(r[0], r[1], 0.03, 'thrust'); near(r[2], r[3], 0.03, 'swarm');
  assert.ok(Math.abs(r[4] - r[5]) < 0.04, `condition ${r[4]} ${r[5]}`);
});

test('the deadline ends in the grade the distance earned', () => {
  const run = load();
  run(SUN); run(RIG);
  const r = run(`
    st.swarm = 0;
    const b = new Burn(s); while (!b.work(100)); b.used = true;
    const F = Star.jetForce(1e4, 1.2e6);
    b.plan.force = [0, -F]; b.plan.flow = 1e4;
    let n = 0; while (!b.step(10000) && n < 500) n++;
    b.stop();
    const near0 = new Sim({ start: 'sun', creative: true, deadline: 10 }); near0.run(125);
    [n, st.nova, near0.star.nova, s.year()]`);
  near(r[0], 200, 0.02); near(r[1].gap, 43, 0.03); assert.equal(r[1].grade, 'Safe'); assert.ok(r[1].win);
  assert.equal(r[2].grade, 'Sterilised'); assert.ok(!r[2].win);
});
