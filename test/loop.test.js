'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

// main.js on its own, with just enough of a page to load it
function app() {
  const asked = [], ctx = vm.createContext({ console, performance, location: { search: '' }, window: { addEventListener() {} }, requestAnimationFrame: (f) => asked.push(f) });
  for (const f of ['util', 'main']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
  return { asked, run: (code) => vm.runInContext(code, ctx) };
}

test('time never runs backwards, even when a frame was due before the clock was set', () => {
  const a = app();
  a.run('var got = []; App.frame = (dt) => got.push(dt); App.last = 1000; App.loop(700); App.loop(750); App.loop(5000);');
  assert.deepStrictEqual([...a.run('got')], [0, 0.05, 0.1]);
});

test('one bad frame does not stop the game', () => {
  const a = app();
  assert.throws(() => a.run("App.frame = () => { throw new Error('bad frame'); }; App.loop(16);"), /bad frame/);
  assert.strictEqual(a.asked.length, 1);
});
