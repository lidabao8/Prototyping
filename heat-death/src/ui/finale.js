// The last scene. It is the only time that the camera leaves the plane of the game and looks at the horizon.
import { shared } from '../render/view.js';
import { Ship } from '../sim/ship.js';
import { clamp, smooth, lerp } from '../sim/util.js';
export class Finale {
  constructor(view, kind, hull, vesperAlive) {
    this.v = view; this.kind = kind; this.t = 0; view.clearScene(); view.misc.visible = true;
    this.a = view.makeDwarf(-60, 330, 10, 30, 0.62, 3.1); this.b = view.makeDwarf(62, 330, 26, 26, 0.45, 17.7);
    this.moon = view.makeRock({ r: 7, weight: true, x: -27, y: 62, seed: 11.3 }); this.moon.position.z = -4; view.rocks.set('m', this.moon);
    this.vault = view.makeRock({ r: 5, vault: true, x: 34, y: 88, seed: 4 }); this.vault.position.z = 6; view.rocks.set('v', this.vault);
    const put = (h, x, y, z, a, s, own) => { const q = new Ship(h, { T: 900 }); q.radT = [900, 900]; q.radOpen = [1, 1]; q.a = a; q.Th = 300; const m = view.makeShip(h, own); view.ships.set('f' + x, m); return { q, m, x, y, z, s, own }; };
    this.s = [put(hull, 0.35, 0.6, 0.1, 1.15, 1.15, true), put('tender', 3.2, 6, -0.1, 1.9, 2.0, true), put(vesperAlive ? 'vesper' : 'wick', -4.6, 6.2, 0.9, 1.0, 1.7, !vesperAlive), put('shade', 8.6, 12, 1.6, 2.2, 1.2, false), put('mote', -8.4, 13, 2.2, 0.6, 0.7, false)];
    this.s.forEach((o, i) => { o.m.uEdge.value = i === 0 ? 1.5 : 0.9; });
  }
  frame(dt, now, grain) {
    const v = this.v, t = this.t += dt, light = this.kind === 'light', u = v.mFinal.uniforms;
    const join = smooth(0, 9, t), one = light ? smooth(9, 24, t) : 0, d = light ? 1 : 1 + smooth(4, 45, t) * 0.55, dawn = light ? smooth(13, 27, t) : 0, glow = light ? smooth(8, 20, t) : 0;
    const sep = light ? lerp(60, 27.5, join) * (1 - 0.93 * one) : lerp(60, 34, smooth(0, 14, t)) * d;
    this.a.position.set(-sep, 330, 22 - 6 * one); this.b.position.set(sep * 0.95, 330, 22 + 7 * (1 - one) - 6 * one); this.a.scale.setScalar(30 + 4 * one); this.b.scale.setScalar(26 * (1 - 0.3 * one));
    this.a.rotation.z += dt * 0.01; this.b.rotation.z -= dt * 0.012;
    this.a.material.uniforms.uTouch.value = this.b.material.uniforms.uTouch.value = glow * 1.1;
    if (light) { const k = smooth(8.2, 11, t) * (1 - smooth(20, 27, t)); if (k > 0) { v.dot(0, 318, 24, 13 + 4 * Math.sin(t * 2), 2.2 * k, 2.2); v.streak(0, 318, 24 - 46 * k, 0, 318, 24 + 46 * k, 3.4, 1.6 * k, 1.8); } v.dot(0, 316, 17, 100, 0.24 * glow, 2.6); }
    shared.uVis.value = dawn; shared.uSun.value.set(-0.05, 0.93, 0.34).normalize(); shared.uSunC.value.setRGB(2.5 * dawn, 1.75 * dawn, 1.1 * dawn);
    this.s.forEach((o, i) => {
      const q = o.q, f = light ? 1 : 1 - smooth(16 + i * 6, 22 + i * 6, t); q.radOpen[0] = q.radOpen[1] = f; q.radT[0] = q.radT[1] = 300 + (light ? 480 : 620) * f; q.T = 500 + 400 * f; q.Th = 180 + 120 * f; q.x = o.x + Math.sin(t * 0.07 + i) * 0.12; q.y = o.y; q.a += dt * 0.004 * (i % 2 ? 1 : -1); q.noz = 0;
      v.poseShip(o.m, q, { x: q.x, y: q.y, z: o.z + Math.sin(t * 0.11 + i * 2) * 0.08, zoom: o.s / q.spec.len }); o.m.body.rotation.x = 0.12 * Math.sin(i * 3);
    });
    if (light) { v.light(0, 40, 14, 60 * glow * (1 - dawn)); }
    const c = v.cam; c.up.set(0, 0, 1); const s = Math.sin(t * 0.03) * 0.8; c.position.set(-0.6 + s, -5.4 + t * 0.012, 1.25); c.lookAt(0.3 + s * 0.4, 14, 1.9); c.near = 0.2; c.far = 700; c.updateProjectionMatrix(); c.updateMatrixWorld();
    for (let i = 0; i < 40; i++) { const x = ((i * 0.618) % 1 - 0.5) * 30, y = 2 + ((i * 0.377) % 1) * 24, z = ((i * 0.77 + t * 0.002) % 1 - 0.3) * 9; v.dot(x, y, z, 0.01, 0.12 + 0.5 * dawn, 1.4, 0.7); }
    v.sky.material.uniforms.uCam.value.set(3, 9); v.sky.material.uniforms.uGlare.value = 0; v.sky.material.uniforms.uGlareN.value = 0;
    u.uGrain.value = grain * 0.6 * (1 - dawn); u.uHit.value = 0; u.uDim.value = light ? 1 : 1 - 0.55 * smooth(34, 52, t); v.render(now);
  }
}
