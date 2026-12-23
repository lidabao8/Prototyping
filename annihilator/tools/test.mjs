import assert from 'node:assert/strict';
import * as M from '../src/math.js';
import { Game, readSpec, rng } from '../src/sim.js';
import { MAPS } from '../src/data.js';
const show = f => M.toHTML(M.tokens(f)).replace(/<\/?i>/g, '');
const D = (s, v, n = 1) => { let f = M.parse(s); while (n--) f = M.derive(f, v); return f && show(f); };
assert.equal(D('x^2', 'x'), '2x'); assert.equal(D('x^2', 'x', 3), '0'); assert.equal(D('e^{x}', 'y'), '0');
assert.equal(D('e^{x}', 'x'), 'e<sup>x</sup>'); assert.equal(D('e^{x+y}', 'y'), 'e<sup>x+y</sup>');
assert.equal(D('e^{x^2}', 'x'), null); assert.equal(D('e^{x^2}', 'y'), '0'); assert.equal(D('e^{xy}', 'x'), null);
assert.equal(D('sinx', 'x', 2), '\u2212sin x'); assert.equal(D('sinx', 'x', 4), 'sin x');
assert.equal(D('3x^2y+2x', 'x'), '6xy+2'); assert.equal(D('x^3+x^2', 'x', 2), '6x+2');
assert.equal(show(M.log(M.parse('e^{e^{xy}}'))), 'e<sup>xy</sup>');
assert.deepEqual(M.numOps.div(100, 3), { n: 33, left: 1 }); assert.deepEqual(M.numOps.root(48), { n: 6, left: 12 });
assert.deepEqual(M.numOps.div(-7, 2), { n: -3, left: -1 });
assert(!M.numHelps('sub', 2, 5) && M.numHelps('sub', 3, 5) && !M.numHelps('div', 29, 2) && !M.numHelps('sub', -3, 1));
const g = new Game(MAPS[0]);
const e = g.spawn(readSpec('100', rng(1))[0]);
g.apply(e, 'div', 10, 0); assert.equal(e.n, 10); g.apply(e, 'sub', 10, 0); assert(!e.alive);
const f = g.spawn(readSpec('5!', rng(1))[0]); g.apply(f, 'sub', 3, 0); assert.equal(f.n, 120);
const p = g.spawn({ kind: 'num', n: 100, f: null }); assert(!g.helps(p, 'ddx'), 'numbers ignore d/dx');
for (const m of MAPS) for (let i = 0; i < m.waves.length + 12; i++) assert(new Game(m).buildWave(i).length);
console.log('All math tests passed');
// Every map can be finished: each function has a counter among the unlocked towers.
for (const m of MAPS) for (let i = 0; i < m.waves.length; i++) {
  const g = new Game(m); g.wave = i; const types = Object.keys(m.unlock).filter(t => g.unlocked(t));
  for (const e of g.buildWave(i)) if (e.f) {
    let f = e.f, n = 0; while (f.length && n++ < 20) { const c = types.map(t => g.result({ f }, t, 1, 0)).filter(r => r?.f).sort((a, b) => M.size(a.f) - M.size(b.f))[0]; assert(c, `${m.id} wave ${i + 1}: nothing works on ${show(f)}`); f = c.f; }
    assert(!f.length);
  }
}
// Enemies in line do not overlap for long.
{ const q = new Game(MAPS[0]); q.wave = 6; q.preview = q.buildWave(6); q.startWave(); for (let i = 0; i < 900; i++) q.step(1 / 60);
  const s = q.enemies.map(e => e.s).sort((a, b) => a - b); for (let i = 1; i < s.length; i++) assert(s[i] - s[i - 1] > 0.5); }
console.log('Map tests passed');
