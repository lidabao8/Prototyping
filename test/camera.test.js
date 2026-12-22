'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');

// the camera must follow the hand without jerks, whatever the ground is like
const ctx = vm.createContext({ console, performance, setTimeout, self: {}, navigator: { userAgent: '' } });
for (const f of ['util', 'data', 'grid', 'world', 'lib/three', 'gfx/tex', 'gfx/mat', 'gfx/kit', 'gfx/settings', 'gfx/camera']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f });
// view.js needs a page only to be made, not to move
vm.runInContext('const INK = {}, LOOK = {};' + fs.readFileSync(path.join(__dirname, '..', 'js', 'view.js'), 'utf8') + `
  globalThis.view = (hills) => { const v = Object.create(MapView.prototype), g = Grid.of(900); Object.assign(v, { map: { def: {}, R: g.R, grid: g, land: { height: hills } }, cw: 1600, ch: 900, tan: Math.tan(FOV * Math.PI / 360), cam: { u: [0, 0, 1], f: [0, 1, 0], d: 30, p: 1.2 }, goal: null, eye: null, passage: null }); return v; };
  globalThis.K = { U3, Turn, Follow, Passage, Gfx, CAMERA };`, ctx);
const { view, K } = ctx, { U3, Turn, Gfx } = K, D = 1 / 60;
const rough = (u) => 2.5 + 2.5 * Math.sin(u[0] * 170) * Math.sin(u[1] * 210) + 0.6 * Math.sin(u[0] * 900 + u[1] * 700);
const angle = (a, b) => Math.acos(Math.min(1, U3.dot(a, b)));

test('turns go to axes and back', () => {
  for (const f of [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-0.6, 0.8, 0]]) { const u = [0, 0, 1], x = U3.cross(u, f), a = Turn.axes(Turn.of(x, u, f)); assert.ok(angle(a[1], u) < 1e-6 && angle(a[2], f) < 1e-6 && angle(a[0], x) < 1e-6); }
});

test('dragging over rough ground neither turns nor shakes the view', () => {
  const v = view(rough); v.pose(); let last = null, step = null, worst = 0, twist = 0;
  for (let i = 0; i < 240; i++) {
    if (i < 180) v.drag(800, 500, 800 + 6, 500 + 3); v.glideOn(D); const c = v.pose(), s = last && U3.sub(c.p, last.p);
    if (step && i > 20) worst = Math.max(worst, Math.hypot(...U3.sub(s, step)) / Math.hypot(...s, 0.02)); if (last) twist = Math.max(twist, Math.abs(angle(c.b, last.b) - angle(U3.norm(c.at), U3.norm(last.at)))); step = s; last = c;
  }
  assert.ok(worst < 0.35, 'jerk ' + worst); assert.ok(twist < 0.004, 'turn ' + twist);
});

test('the eye never sinks into a hill, and rises without tipping the view', () => {
  const v = view((u) => 9 * Math.exp(-Math.pow((u[1] - 0.12) * 40, 2))); v.cam.d = 8; v.pose(); let last = null;
  for (let i = 0; i < 400; i++) { v.pan(0, 6); v.glideOn(D); const c = v.pose(), l = Math.hypot(...c.p); assert.ok(l - v.map.R > v.heightAt(U3.mul(c.p, 1 / l)) + 0.4); if (last) assert.ok(angle(c.b, last.b) < 0.03, 'tip ' + angle(c.b, last.b)); last = c; }
});

test('dragging near the horizon does not race', () => {
  const v = view(() => 0); v.cam.p = 1.45; v.pose(); let far = 0;
  for (let y = 100; y < 800; y++) { const u = v.cam.u; v.drag(700, y, 700, y + 1); far = Math.max(far, angle(u, v.cam.u) / v.perPixel()); } assert.ok(far < 2.6, 'race ' + far);
});

test('zooming keeps the point under the cursor, and the spring comes to rest', () => {
  const v = view(() => 0); v.cam.p = 0.5; v.pose(); const a = v.shell(1000, 300); for (let i = 0; i < 4; i++) v.zoomAt(1000, 300, 1.2); assert.ok(angle(a, v.shell(1000, 300)) * v.map.R < 0.4);
  for (let i = 0; i < 120; i++) v.glideOn(D); const s = v.eye.see(); assert.ok(angle(s.u, v.cam.u) < 1e-5 && Math.abs(s.d / v.cam.d - 1) < 1e-4 && !v.eye.moving);
});

test('the same movement whatever the frame rate', () => {
  const run = (n) => { const v = view(() => 0); v.pose(); v.pan(300, 100); v.orbit(200, 40); for (let i = 0; i < n; i++) v.glideOn(0.1 / n); return v.pose(); }, a = run(3), b = run(15); assert.ok(Math.hypot(...U3.sub(a.p, b.p)) < 0.05);
});

test('coming in from space starts from the picture that was there', () => {
  const v = view(rough); v.pose(); const from = { p: [30, 40, 400], r: [1, 0, 0], u: [0, 1, 0], b: [0, 0, 1] }; v.passage = new K.Passage(from); let last = v.pose(); assert.ok(angle(last.b, from.b) < 1e-6);
  for (let i = 0; i < 80; i++) { v.glideOn(D); const c = v.pose(); assert.ok(angle(c.b, last.b) < 0.08); last = c; } assert.strictEqual(v.passage, null);
});

test('every graphics setting has a value for every quality, and bad choices are dropped', () => {
  for (const q of Object.keys(Gfx.PRESETS)) { const o = Gfx.resolve(q, { aa: 'nonsense', gone: 1 }); for (const [k, , list, by] of Gfx.all) { assert.strictEqual(by.length, 4, k); for (const v of by) assert.ok(list.some((c) => c[0] === v), k + ' ' + v); assert.ok(list.some((c) => c[0] === o[k]), k); } assert.ok(o.dpr && o.bloom); }
  assert.strictEqual(Gfx.resolve('low', { shadow: 4096 }).shadow, 4096);
});
