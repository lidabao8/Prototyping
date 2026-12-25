// Joins one mission to the picture, the sound and the controls.
import { Run, DT } from './sim/run.js';
import { WEAPONS, SENS } from './sim/data.js';
import { fly } from './sim/ai.js';
import { clamp, hyp, smooth, lerp, wrap } from './sim/util.js';
import { snrOf, seenRange } from './sim/sensors.js';
import { heatOf, shared } from './render/view.js';
import { Fx } from './render/fx.js';
import { Vector3 } from '../vendor/three.js';

export const DIFFICULTY = {
  warm: { name: 'Warm', text: 'Your hull is almost four times as strong as theirs. Their pilots react slowly.', hp: 3.6, skill: 0.6 },
  cold: { name: 'Cold', text: 'Your hull is more than twice as strong as theirs. The normal choice.', hp: 2.4, skill: 0.85 },
  zero: { name: 'Absolute zero', text: 'Your hull is only a little stronger. Their pilots are fast, and nothing tells you when they see you.', hp: 1.35, skill: 1.3 },
};

export class Game {
  constructor(view, input, settings, audio) {
    this.view = view; this.in = input; this.set = settings; this.audio = audio; this.fx = new Fx(view);
    this.run = null; this.cam = { x: 0, y: 0, W: 34, want: 26, sx: 0, sy: 0 }; this.acc = 0; this.time = 0; this.paused = false; this.scale = 1; this.gentle = false; this.warp = false; this.v3 = new Vector3(); this.wreckM = new Map(); this.dawn = 0;
  }
  start(mission, o = {}) {
    this.stop();
    const d = DIFFICULTY[this.set.difficulty] || DIFFICULTY.cold;
    this.run = new Run(mission, { hull: o.hull, fittings: o.fittings, skill: d.skill, hpScale: d.hp, seed: o.seed, taperLost: o.taperLost });
    this.mission = mission; const w = this.run.world, v = this.view;
    for (const c of w.ash) v.makeAsh(c);
    const sky = v.sky.material.uniforms;
    if (mission.backdrop === 'hob') { v.makeDwarf(0, -132, -34, 86, 0.62, 3.1); sky.uGlare.value = 0.17; }
    if (mission.backdrop === 'both') { this.hob = v.makeDwarf(-18, -136, -34, 86, 0.62, 3.1); this.ingle = v.makeDwarf(26, 132, -40, 78, 0.45, 17.7); sky.uGlare.value = 0.15; sky.uGlareN.value = 0.09; }
    const p = this.run.player; this.cam.x = p.x; this.cam.y = p.y; this.cam.want = 26; this.cam.W = 60;
    this.gentle = false; this.warp = false; this.acc = 0; this.paused = false; this.mode = ''; this.scale = 1; this.dawn = 0; shared.uVis.value = 0; v.mFinal.uniforms.uDim.value = 1; shared.uSunC.value.setRGB(1.6, 1, 0.62);
    w.onEvent = e => this.onEvent(e);
    return this.run;
  }
  stop() { this.view.clearScene(); this.fx.clear(); this.wreckM.clear(); this.run = null; this.hob = this.ingle = null; }
  onEvent(e) {
    const w = this.run.world, me = this.run.player;
    this.fx.event(e, me);
    if (this.audio) this.audio.event(e, me);
    if (this.onSim) this.onSim(e);
  }
  // Screen position of a point in the plane of the game.
  project(x, y, z = 0) { const p = this.v3.set(x, y, z).project(this.view.cam); return [(p.x * 0.5 + 0.5) * this.view.w, (0.5 - p.y * 0.5) * this.view.h, p.z < 1]; }
  unproject(sx, sy) {
    const c = this.view.cam, p = this.v3.set(sx / this.view.w * 2 - 1, 1 - sy / this.view.h * 2, 0.5).unproject(c); const dx = p.x - c.position.x, dy = p.y - c.position.y, dz = p.z - c.position.z, t = -c.position.z / dz; return [c.position.x + dx * t, c.position.y + dy * t];
  }
  control(dt) {
    const i = this.in, p = this.run.player, c = p.ctl, w = this.run.world;
    if (!p.alive || this.run.choice?.pick === null && this.run.choice) { c.thr = 0; c.fire = false; c.turn = 0; c.sx = c.sy = 0; return; }
    const [mx, my] = this.unproject(i.mx, i.my); this.mx = mx; this.my = my;
    c.ax = mx - p.x; c.ay = my - p.y;
    const cold = i.held('gas');
    c.turn = 0; c.aimA = null; c.thr = 0; c.sx = c.sy = 0;
    if (cold) { c.sx = (i.held('right') ? 1 : 0) - (i.held('left') ? 1 : 0); c.sy = (i.held('thrust') ? 1 : 0) - (i.held('back') ? 1 : 0); }
    else {
      c.turn = (i.held('left') ? 1 : 0) - (i.held('right') ? 1 : 0);
      if (i.held('thrust')) c.thr = this.gentle ? 0.25 : 1;
      if (i.held('brake') || i.held('back')) {
        const q = w.wells[0]; let vx = 0, vy = 0;
        if (q) { const dx = p.x - q.x, dy = p.y - q.y, r = hyp(dx, dy) || 1, v = Math.sqrt(q.gm / r) * (Math.sign(dx * p.vy - dy * p.vx) || 1); vx = -dy / r * v; vy = dx / r * v; } // near the black hole, a stop is a fall: go for a round orbit
        const pull = p.pull; if (q) p.pull = [0, 0]; fly(p, vx, vy, this.gentle ? 0.25 : 1, 0.02); p.pull = pull;
      }
      if (i.held('match')) { const k = this.target(); if (k) fly(p, k.vx, k.vy, this.gentle ? 0.25 : 1, 0.02); }
    }
    if (i.mr) c.aimA = Math.atan2(c.ay, c.ax);
    c.fire = i.ml && !i.overUI;
    if (WEAPONS[p.weaponId]?.kind !== 'beam' && c.fire && p.cool[p.weapon] > 0) c.fire = true;
    if (i.hit('port')) { c.rad[0] = !c.rad[0]; this.audio?.ui(c.rad[0] ? 'open' : 'fold'); }
    if (i.hit('star')) { c.rad[1] = !c.rad[1]; this.audio?.ui(c.rad[1] ? 'open' : 'fold'); }
    if (i.hit('cast')) c.cast = true;
    if (i.hit('gentle')) { this.gentle = !this.gentle; this.audio?.ui('tick'); }
    for (let k = 0; k < 3; k++) if (i.hit('w' + (k + 1)) && k < p.spec.weapons.length) { p.weapon = k; this.audio?.ui('tick'); }
    if (i.hit('slow')) { this.warp = !this.warp; this.audio?.ui('tick'); }
    if (i.hit('zoom')) this.cam.want = this.cam.want > 60 ? 26 : 90;
    if (i.wheel) { this.cam.want = clamp(this.cam.want * Math.exp(i.wheel * 0.0011), 10, 130); i.wheel = 0; }
    // slow thought stops when something is near enough to matter
    const danger = [...p.tracks.values()].some(k => k.q > 0.25 && k.age < 3 && k.ship.spec.weapons.length && !k.ship.ai?.passive && hyp(k.x - p.x, k.y - p.y) < 24) || w.slugs.some(g => g.team !== p.team) || this.run.seenNow > 0.5 && this.set.warnSeen;
    if (this.warp && (danger || i.held('think') || c.fire)) { this.warp = false; this.audio?.ui('tick'); }
    p.think = i.held('think') ? 1 : this.warp ? -1 : 0;
  }
  // The contact nearest to the cursor.
  target() { const p = this.run.player; let b = null, bd = 1e9; for (const k of p.tracks.values()) { if (k.q < 0.3) continue; const d = hyp(k.x - (this.mx ?? p.x), k.y - (this.my ?? p.y)); if (d < bd) { bd = d; b = k; } } return b; }

  frame(dt) {
    const run = this.run; if (!run) return;
    this.time += dt;
    const p = run.player, w = run.world;
    if (!this.paused) {
      if (run.state === 'play') this.control(dt);
      else { p.ctl.thr = 0; p.ctl.fire = false; p.ctl.turn = 0; p.think = 0; }
      const want = run.state !== 'play' ? 0.55 : p.think > 0 ? 0.25 : p.think < 0 ? 3 : 1;
      this.scale += (want - this.scale) * (1 - Math.exp(-dt * 9));
      this.acc += Math.min(dt, 0.05) * this.scale;
      let n = 0; while (this.acc >= DT && n++ < 12) { run.step(); this.acc -= DT; w.events.length = 0; }
      if (n >= 12) this.acc = 0;
    }
    this.draw(dt, this.paused ? 0 : dt * this.scale);
    this.in.endFrame();
  }

  draw(dt, sdt) {
    const run = this.run, v = this.view, p = run.player, w = run.world, ex = this.acc, fx = this.fx, C = this.cam;
    // camera
    C.W += (C.want - C.W) * (1 - Math.exp(-dt * 6));
    const k = 1 - Math.exp(-dt * 7), px = p.x + p.vx * ex, py = p.y + p.vy * ex;
    const ox = clamp((this.in.mx / v.w - 0.5), -0.5, 0.5) * C.W * 0.28, oy = clamp(0.5 - this.in.my / v.h, -0.5, 0.5) * C.W * 0.28 / v.cam.aspect;
    C.sx += (ox - C.sx) * k * 0.6; C.sy += (oy - C.sy) * k * 0.6;
    if (p.alive) { C.x = px; C.y = py; }
    const sh = fx.shake * fx.shake * (this.set.shake ?? 1) * C.W * 0.008, dist = C.W / 2 / (Math.tan(v.cam.fov * Math.PI / 360) * v.cam.aspect);
    const cx = C.x + C.sx + (Math.random() - 0.5) * sh, cy = C.y + C.sy + (Math.random() - 0.5) * sh;
    v.cam.position.set(cx, cy - dist * 0.2, dist * 0.98); v.cam.up.set(0, 1, 0); v.cam.lookAt(cx, cy, 0); v.cam.near = dist * 0.1; v.cam.far = dist * 4 + 400; v.cam.updateProjectionMatrix(); v.cam.updateMatrixWorld();
    v.sky.material.uniforms.uCam.value.set(cx, cy); v.sky.material.uniforms.uZoom.value = C.W / v.cam.aspect;
    const zoom = this.zoomK = Math.max(1.25, C.W / 26 * 0.95);
    if (this.hob) { this.hob.position.x = -18 + cx * 0.4; }
    // rocks
    for (const r of w.rocks) { let m = v.rocks.get(r.id); if (!m) { m = v.makeRock(r); v.rocks.set(r.id, m); } m.position.x = r.x + r.vx * ex; m.position.y = r.y + r.vy * ex; if (r.vault) m.rotation.z += dt * 0.004; }
    // ships
    const seen = new Set();
    for (const s of w.ships) {
      if (!s.alive) continue;
      let x = s.x + s.vx * ex, y = s.y + s.vy * ex, fade = 1, own = s.team === 0;
      if (!own) {
        const t = p.tracks.get(s.id), raw = p.raw?.get(s.id) || 0;
        if (!p.alive || run.state !== 'play' && run.flags.calm) { fade = 1; }
        else {
          if (!t || t.q < 0.02) { fade = 0; if (raw > 0.3 && Math.random() < raw * 0.5) { const j = 1.6 / (raw + 0.3); v.dot(x + (Math.random() - 0.5) * j, y + (Math.random() - 0.5) * j, 0, 0.1 * zoom, 0.05 + raw * 0.12, 1.4, 1); } }
          else {
            const sharp = smooth(0.35, 0.95, t.q) * (t.age > 0.4 ? Math.max(0, 1 - t.age / 2.5) : 1);
            fade = sharp; if (t.q < 0.95) { x = lerp(t.x + t.vx * ex, x, smooth(0.7, 0.95, t.q)); y = lerp(t.y + t.vy * ex, y, smooth(0.7, 0.95, t.q)); }
            const blur = (1 - sharp) * Math.max(0, 1 - t.age / 4), e = Math.min(1.5, t.err);
            if (blur > 0.02) for (let i = 0; i < 5; i++) v.dot(x + (Math.random() - 0.5) * e * 1.6, y + (Math.random() - 0.5) * e * 1.6, 0, (0.22 + e * 0.35) * (0.7 + Math.random() * 0.6) * zoom, 0.13 * blur * Math.min(2, 0.5 + t.snr * 0.5), 1.8);
          }
        }
      }
      if (fade < 0.02) { const m = v.ships.get(s.id); if (m) m.g.visible = false; continue; }
      seen.add(s.id);
      let m = v.ships.get(s.id); if (!m) { m = v.makeShip(s.hull, own); if (s !== p) m.uEdge.value = own ? 1.2 : 0.4; v.ships.set(s.id, m); }
      m.g.visible = true; m.uFade.value = fade; v.poseShip(m, s, { x, y, zoom, plume: fade });
      if (fade > 0.3) this.shipLight(s, x, y, zoom, sdt, fade, m);
    }
    for (const [id, m] of v.ships) { if (m.wreck) { if (!w.wrecks.includes(m.wreck)) { v.dropShip(m); v.ships.delete(id); } continue; } const s = w.ships.find(q => q.id === id); if (!s || !s.alive) { v.dropShip(m); v.ships.delete(id); } }
    // wrecks keep the shape of the ship and cool down
    for (const q of w.wrecks) {
      let m = this.wreckM.get(q.id);
      if (!m) { m = v.makeShip(q.hull, false); m.fins.forEach(f => f.mesh.visible = false); m.uEdge.value = 0.3; this.wreckM.set(q.id, m); v.ships.set('w' + q.id, m); m.wreck = q; }
      const L = (w.ships.find(s => s.hull === q.hull)?.spec.len || 1.1) * zoom, T_ = 300 + (q.T + 500) * Math.exp(-q.t / 24), h = heatOf(T_);
      m.g.visible = true; m.g.position.set(q.x, q.y, -0.05); m.g.scale.setScalar(L); m.g.rotation.set(q.t * 0.13, q.t * 0.07, q.a); m.uH.value.set([h * 0.5, h * 0.3, h * 1.3, h * 0.3, h * 0.2, h * 0.8]); m.uDamage.value = 1; m.plume.visible = false;
      if (q.P > 0.02) v.light(q.x, q.y, 0.4, Math.min(3, q.P * 0.8));
      if (sdt > 0 && Math.random() < sdt * 22 * Math.exp(-q.t / 14)) fx.gas(q.x, q.y, q.vx, q.vy, 1, 0.12, 3.2, 0.5 * Math.exp(-q.t / 18) + 0.05, 0.22);
    }
    for (const b of w.blocks) {
      const h = 2.2 * b.P / (0.25 + b.P * 0.4), x = b.x + b.vx * ex, y = b.y + b.vy * ex; v.dot(x, y, 0, 0.13 * zoom, h + 0.2, 0.7, 2); v.dot(x, y, 0, 0.42 * zoom, h * 0.18, 2.2); v.light(x, y, 0.4, Math.min(1.6, b.P * 1.6));
      if (sdt > 0 && Math.random() < sdt * 16) fx.add(x, y, 0, b.vx + (Math.random() - 0.5) * 0.2, b.vy + (Math.random() - 0.5) * 0.2, 0, 1.4, h * 0.5, 0.025, 0);
    }
    for (const g of w.slugs) {
      const x = g.x + g.vx * ex, y = g.y + g.vy * ex;
      if (g.team !== 0 && SENS * p.spec.sens * g.P / ((x - p.x) ** 2 + (y - p.y) ** 2 + 0.01) < p.noise) continue;
      const h = 0.5 + 2 * g.P / 0.03, rvx = g.vx - p.vx, rvy = g.vy - p.vy, l = Math.min(0.13, g.t); v.streak(x - rvx * l, y - rvy * l, 0, x, y, 0, 0.045 * Math.sqrt(zoom), h, 1.5, 1.6); v.dot(x, y, 0, 0.12 * zoom, h * 0.35, 2.4);
    }
    for (const d of w.dartList) {
      const x = d.x + d.vx * ex, y = d.y + d.vy * ex, vis = d.team === 0 || SENS * d.P / ((x - p.x) ** 2 + (y - p.y) ** 2 + 0.01) > p.noise; if (!vis) continue;
      const c = Math.cos(d.a), s = Math.sin(d.a), z = Math.sqrt(zoom); v.streak(x - c * 0.16 * z, y - s * 0.16 * z, 0, x + c * 0.16 * z, y + s * 0.16 * z, 0, 0.03 * z, d.awake ? 0.6 : 0.13, 1, 1.3);
      if (d.awake && d.fuel > 0) { v.streak(x - c * 0.95 * z, y - s * 0.95 * z, 0, x - c * 0.18 * z, y - s * 0.18 * z, 0, 0.07 * z, 1.9, 1.7, 1.5); v.light(x, y, 0.3, 0.25); if (sdt > 0) fx.add(x - c * 0.3, y - s * 0.3, 0, d.vx - c * 1.2, d.vy - s * 1.2, 0, 0.5, 0.35, 0.05, 0, 0.2); }
    }
    for (const s of w.ships) if (s.alive && s.beam) {
      const mine = s.team === 0, know = mine || (p.tracks.get(s.id)?.q || 0) > 0.3; const L = s.spec.len * 0.4, a = Math.atan2(s.beam.y - s.y, s.beam.x - s.x);
      if (know) v.streak(s.x + Math.cos(a) * L, s.y + Math.sin(a) * L, 0.06, s.beam.x, s.beam.y, 0.06, 0.03 * zoom, 0.16 + 0.05 * Math.random(), 1.2, 1.1);
      if (s.beam.hit) { const q = s.beam.hit; v.dot(q.x + (Math.random() - 0.5) * 0.3, q.y + (Math.random() - 0.5) * 0.3, 0.1, 0.2 * zoom, 2.4, 1.6); v.light(q.x, q.y, 0.4, 0.8); if (sdt > 0) fx.sparks(q.x, q.y, q.vx, q.vy, 2, 0.8, 0.6, 1.3); }
    }
    fx.specks(cx, cy, C.W, p.vx, p.vy, dt);
    fx.update(sdt, C);
    const u = v.mFinal.uniforms; u.uGrain.value = (this.set.grain ?? 1) * (0.6 + 0.4 * p.noise); u.uHit.value = fx.hit * fx.hit * 0.5 * (this.set.flash ?? 1);
    shared.uVis.value = 0;
    v.render(this.time);
  }
  shipLight(s, x, y, zoom, sdt, fade, m) {
    const v = this.view, c = Math.cos(s.a), n = Math.sin(s.a), L = s.spec.len * zoom;
    if (s.noz > 0.05) { v.light(x - c * L * 0.8, y - n * L * 0.8, 0.3, s.noz * 0.55 * fade); v.dot(x - c * L * 0.52, y - n * L * 0.52, 0.02, 0.1 * L, s.noz * 1.6 * fade, 1.6); }
    for (let i = 0; i < 2; i++) if (s.radOpen[i] > 0.1) { const r = s.radNormal(i), h = heatOf(s.radT[i]) * s.radOpen[i]; if (h > 0.05) v.light(x + r[0] * L * 0.7, y + r[1] * L * 0.7, 0.25, h * 0.35 * fade); }
    if (s.engine) { v.streak(x, y + 0.6, 0, x - 26, y + 0.6, 0, 0.7, 1.4, 1.5); v.streak(x, y + 0.6, 0, x - 14, y + 0.6, 0, 0.3, 3, 1.6); v.light(x - 3, y, 0.5, 5); }
    if (s.gasOn && sdt > 0 && s.gasDir) for (let i = 0; i < 2; i++) this.fx.add(x - s.gasDir[0] * 0.2 * zoom, y - s.gasDir[1] * 0.2 * zoom, 0, s.vx - s.gasDir[0] * (0.8 + Math.random() * 0.5) + (Math.random() - 0.5) * 0.3, s.vy - s.gasDir[1] * (0.8 + Math.random() * 0.5) + (Math.random() - 0.5) * 0.3, 0, 0.45, 0.07, 0.04, 0, 0.25);
  }
}
