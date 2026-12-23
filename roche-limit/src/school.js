// Flight school: one short task after another in a quiet field. No damage and no energy use.
import * as T from 'three';
const a = new T.Vector3();
// Each step: text(kn, device), test(x, dt) returns progress 0..1. x: { P, run, input, C, field, nose, mem }
const add = (x, v, dt, goal) => (x.mem.n = (x.mem.n || 0) + v * dt) / goal;
const STEPS = [
  { say: (k, d) => d === 'touch' ? 'Drag on the left side to turn the ship.' : d === 'pad' ? 'Turn the ship with the left stick.' : `Turn the ship with ${k('up', 'left', 'down', 'right')}.`, test: (x, dt) => add(x, Math.hypot(x.input.x, x.input.y) > 0.3 ? Math.hypot(x.P.w.x, x.P.w.y) : 0, dt, 1.3) },
  { skip: d => d === 'touch', say: (k, d) => d === 'pad' ? 'Roll with the shoulder buttons.' : `Roll with ${k('rollL', 'rollR')}.`, test: (x, dt) => add(x, Math.abs(x.input.r) > 0.3 ? Math.abs(x.P.w.z) : 0, dt, 2) },
  { say: (k, d) => `The cross is your nose, the dot is your real path. ${d === 'touch' ? 'Push the dot sideways with the arrow buttons.' : d === 'pad' ? 'Push the dot with the right stick.' : 'Push the dot with the arrow keys.'}`, test: (x, dt) => add(x, Math.hypot(x.input.tx, x.input.ty) > 0.3 ? 1 : 0, dt, 1.4) },
  { say: (k, d) => d === 'touch' ? 'Hold Faster until the throttle is above 90%.' : d === 'pad' ? 'Hold A until the throttle is above 90%.' : `Hold ${k('boost')} until the throttle is above 90%. ${k('full')} does it at once.`, test: x => x.run.th > 0.9 ? 1 : x.run.th * 0.9 },
  { say: (k, d) => `Now slow to less than 120 m/s. ${d === 'touch' ? 'Hold Slower.' : d === 'pad' ? 'Hold B.' : `Hold ${k('brake')}, or press ${k('cut')} to cut the throttle.`}`, test: x => x.P.v.length() * 3 < 120 ? 1 : 0.5 },
  { say: () => 'Set the throttle to about half, then fly through the green cell. Cells are fuel.', prep: x => { x.mem.c0 = x.run.cells; }, test: (x) => { if (x.run.cells > x.mem.c0) return 1; if (!x.field.cells.some(c => !c.got && !c.kind)) x.field.cells.push({ p: place(x, 210, 5), val: 1, t: 0, got: 0 }); return 0; } },
  { say: () => 'Orange shells load the guns. The guns choose the rocks that are nearest to your path. Watch them break two rocks.', prep: x => { x.mem.s0 = x.run.shot || 0; x.run.ammo = 25; x.S.pdc = true; }, test: (x) => { const n = (x.run.shot || 0) - x.mem.s0; if (n < 2 && x.run.ammo < 4) x.run.ammo = 14; x.mem.r = (x.mem.r || []).filter(k => !k.gone && a.copy(k.p).sub(x.P.p).dot(x.nose) > 20); while (n < 2 && x.mem.r.length < 3) { const p = place(x, 200 + Math.random() * 90, 16); x.field.add(p, 3 + Math.random() * 2, { drift: 0, heat: 0, ice: 0 }, { still: true }); x.mem.r.push(x.field.rocks[x.field.rocks.length - 1]); } return n / 2; } },
  { say: (k, d) => `${d === 'touch' ? 'Tap Rail' : d === 'pad' ? 'Press both shoulder buttons' : `Press ${k('rail')}`} to fire the railgun along your nose. It splits a large rock, but it costs energy.`, prep: x => { x.run.ammo = 0; const p = x.P.p.clone().addScaledVector(x.nose, 190); x.field.add(p, 14, { drift: 0, heat: 0, ice: 0 }, { still: true }); }, test: x => { if (x.rail.cool > 0) x.mem.f = 1; return x.mem.f || 0; } },
  { say: (k, d) => d === 'touch' ? 'Tap View to change the camera.' : d === 'pad' ? 'Press Y to change the camera.' : `Press ${k('view')} to change the camera.`, prep: x => { x.mem.v = x.C.view; }, test: x => x.C.view !== x.mem.v ? 1 : 0 },
  { say: (k, d) => d === 'touch' ? '' : `Hold ${d === 'pad' ? 'X' : k('back')} to look behind you. You need this in a pursuit.`, skip: d => d === 'touch', test: (x, dt) => add(x, x.input.back ? 1 : 0, dt, 0.7) },
];
const place = (x, d, off) => { const an = Math.random() * 6.28; return x.P.p.clone().addScaledVector(x.nose, d).add(a.set(Math.cos(an) * off, Math.sin(an) * off, 0)); };
export class School {
  constructor(x, on) { this.x = x; this.on = on; this.i = -1; this.wait = 1.2; x.mem = {}; }
  get count() { return STEPS.length; }
  step(dt) {
    const x = this.x, s = STEPS[this.i], d = x.input.device; if (this.done) return; if (this.wait > 0) { if ((this.wait -= dt) > 0) return; do this.i++; while (STEPS[this.i]?.skip?.(d)); if (this.i >= STEPS.length) { this.done = true; this.on.done(); return; } x.mem = {}; STEPS[this.i].prep?.(x); return; }
    const p = s.test(x, dt); this.p = Math.min(1, p); this.text = s.say(x.kn, d); if (p >= 1) { this.wait = 1.3; this.text = ''; this.on.good(this.i); }
  }
}
