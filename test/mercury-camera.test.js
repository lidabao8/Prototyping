'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const c = vm.createContext({ console, performance }); c.self = c;
for (const f of ['util', 'lib/three', 'gfx/camera', 'mercury/rules', 'mercury/view']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), c, { filename: f });
const { THREE, MercView, V3, CAMERA } = vm.runInContext('({ THREE, MercView, V3, CAMERA })', c);

// the camera of the view over very rough ground, without any drawing
function eye(o) {
  const v = Object.create(MercView.prototype), rough = (d) => 97 + 3 * Math.sin(d[0] * 90) * Math.sin(d[1] * 80 + d[2] * 70);
  Object.assign(v, { q: { fov: 45 }, hh: 900, w: 1600, sim: { gone: false }, planet: { radius: rough, pick: () => null }, post: { cut() {} }, sun: { group: new THREE.Object3D() }, cam: new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 5000), at: 'mercury', fly: 0, jolt: 0, time: 0, s: { yaw: 0.55, pitch: 0.2, dist: 3500 } }, o);
  v.g = { q: MercView.facing(V3.norm([0.7, 0.2, 0.5])), alt: 9, tilt: 1.2 }; v.sun.group.position.set(15000, 0, 0); v.cut(); v.move(1 / 60); return v;
}
// largest change between two frames of how the eye moves and turns
function rough(v, n, each) {
  let p = v.cam.position.clone(), q = v.cam.quaternion.clone(), d = null, jerk = 0, turn = 0;
  for (let i = 0; i < n; i++) { if (each) each(i); v.move(1 / 60); const s = v.cam.position.clone().sub(p); if (d && i > 5) jerk = Math.max(jerk, s.distanceTo(d)); turn = Math.max(turn, q.angleTo(v.cam.quaternion)); d = s; p = v.cam.position.clone(); q = v.cam.quaternion.clone(); }
  return { jerk, turn };
}
test('a drag over rough ground does not shake or tip the view', () => {
  const v = eye(), r = rough(v, 240, (i) => { if (i < 160) v.drag(6, 3); });
  assert.ok(r.jerk < 0.06, 'jerk ' + r.jerk); assert.ok(r.turn < 0.01, 'turn ' + r.turn);
});
test('the eye stays above the ground', () => {
  const v = eye(); for (let i = 0; i < 300; i++) { v.drag(9, 5); v.move(1 / 60); const p = v.cam.position, l = p.length(); assert.ok(l > v.planet.radius([p.x / l, p.y / l, p.z / l]) + 0.3); }
});
test('the view turns only when it is asked to', () => {
  const v = eye(); v.g.alt = 40; const q = v.cam.quaternion.clone(); for (let i = 0; i < 200; i++) v.move(1 / 60);
  assert.ok(q.angleTo(v.cam.quaternion) < 1e-6);
});
test('a flight to the Sun can be turned back halfway without a jerk', () => {
  const v = eye(); let was = null, big = 0; v.goto('sun');
  for (let i = 0; i < 700; i++) { if (i === 50) v.goto('mercury'); if (i === 300) v.goto('sun'); v.move(1 / 60); const l = Math.log(v.cam.position.length()); assert.ok(v.cam.position.length() > 95); if (was) { const s = l - was[0]; if (was[1] !== undefined) big = Math.max(big, Math.abs(s - was[1])); was = [l, s]; } else was = [l]; }
  assert.ok(big < 0.012, 'step ' + big); assert.strictEqual(v.fly, 1);
});
test('the same picture at any frame rate', () => {
  const A = eye(), B = eye(); for (const v of [A, B]) { v.drag(80, 30); v.zoom(2); } for (let i = 0; i < 20; i++) A.move(1 / 20); for (let i = 0; i < 120; i++) B.move(1 / 120);
  assert.ok(A.cam.position.distanceTo(B.cam.position) < 0.05, String(A.cam.position.distanceTo(B.cam.position)));
});
