// Places that drift past, beyond the dead module, the relay satellite, and the boulder: how each one behaves, which comes next, and the save of the one that is near.
// The record of finds and its page are in finds.js. The models are in models/places.js and models/finds.js.
//   A place is a site of world.js with these extra parts:
//   s.sdf(q)       distance from the point q (in the space of the place) to its surface. push, ray, and near of the site use it.
//   s.st           its state, plain JSON, saved: { cut: ids of nodes, open: ids of crates, find: id or null, ... }
//   s.plan         { type, seed, d } from which the same place can be built again
//   s.tick(dt, t)  its rules, each frame while the player is in the game. s.anim(dt, t) moves its parts, also in panels.
//   s.close()      things to use up close, as in SYS.near. s.hint() gives the lamps, s.lit(L) the lights.
import * as THREE from 'three';
import { SITES, PLACES as X, PALLET_LOOT, STORE_LOOT, CELL, BUILDS, pick } from './data.js';
import { SYS, MACH } from './machines.js';
import { V3 } from './geo.js';
import { World } from './world.js';
import { Hull, DIRS, faceN, faceX, faceY, key } from './station.js';
import { oreNode, prop } from './props.js';
import { buildEquip, setMats } from './equip.js';
import { rng } from './mats.js';
import * as M from './models/places.js';
import { findModel } from './models/finds.js';
import { FINDS, found, foundIds, met, seeSights, recordOf, loadRecord, slip } from './finds.js';
export { FINDS, foundIds, findModel };
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, sm = THREE.MathUtils.smoothstep, PI = Math.PI, TAU = PI * 2, R = Math.random, Y = V3(0, 1, 0), any = r => V3(R() - .5, R() - .5, R() - .5).multiplyScalar(r * 2);
let G = null, Q = null; // the game, and the saved state: { n: places so far, bag, seen: { type: n of its last visit } }
// New sound names, each with an older sound that plays until the sound file has it.
const OLD = { vaporjet: 'vent', ventgas: 'vent', ratchet: 'servo', springout: 'boom', buswake: 'learn', arc: 'zap', hosefit: 'latch', hosepop: 'hit', drumclose: 'switch', gripring: 'grab', spinstop: 'seal', hatchfree: 'hatch', findtake: 'loot' };
const say = (n, k) => { G.snd.play(n, k); if (OLD[n]) G.snd.play(OLD[n], k); };

// ------------------------------------------------------------------ shared behavior
const T = { q: V3(), a: V3(), n: V3() }, E_ = .012;
// Gives a site its distance function, and from it the collision and the ray test.
function solid(s, sdf, far) {
  s.sdf = sdf; s.far = far; s.loc ||= p => T.q.copy(p).sub(s.g.position); s.turn ||= n => n;
  s.grad = q => { const a = T.a.copy(q), d = sdf(a), n = V3(); for (const k of 'xyz') { a.copy(q); a[k] += E_; n[k] = sdf(a) - d; } return n.lengthSq() > 1e-12 ? n.normalize() : n.set(0, 1, 0); };
  s.push = (p, r, v) => { const q = s.loc(p); if (q.lengthSq() > far * far) return 0; const l = q.clone(), d = sdf(l); if (d >= r) return 0; const n = s.turn(s.grad(l)); p.addScaledVector(n, r - d); return s.bounce ? s.bounce(l, n, v) : bounce(n, v); };
  s.ray = (o, d, max) => { const p = V3(); for (let t = 0, i = 0; t < max && i < 110; i++) { p.copy(o).addScaledVector(d, t); const l = s.loc(p), L = l.length(), h = L > far + 2 ? L - far : sdf(l); if (h < .02) return { t, p, n: s.turn(s.grad(s.loc(p).clone())) }; t += Math.max(h * (h > .5 ? 1 : .9), .02); } return null; };
}
const bounce = (n, v) => { const k = v ? v.dot(n) : 0; if (k < 0) { v.addScaledVector(n, -k * 1.05); return -k; } return 0; };
const world = (s, l) => l.clone().add(s.g.position), away = s => G.pl.p.distanceTo(s.g.position);
const stays = s => { s.stay = () => !!s.hose || away(s) < s.r + X.stay; };
// Places to cut. Each has an id, so the save knows which are gone.
function nodes(s, L, add, r = .62) { L.forEach((n, i) => { if (s.st.cut.includes(i)) return; const m = n.kind === 'ice' ? oreNode(G.mats.ext, 'ice', i + 3) : n.kind === 'core' ? oreNode(G.mats.ext, 'core', i + 1) : M.mount(n.mats || G.mats.ext, n.kind), k = n.scale || 1; add(n.kind, n.p, n.n, n.y || 1, m, n.r || r); if (k !== 1) m.traverse(o => { if (o.isMesh) o.scale.setScalar(k); }); const o = s.nodes.at(-1); o.id = i; o.label = n.label; o.cut = () => { s.st.cut.push(i); n.cut?.(o); }; }); }
function crate(s, id, p, loot, n, r) { if (s.st.open.includes(id)) return; const m = prop('crate', G.mats.ext); m.position.copy(p); m.rotation.set(r() * 6, r() * 6, r() * 6); s.g.add(m); s.crates.push({ m, p: m.position, ax: V3(r() - .5, r() - .5, r() - .5).normalize(), id, loot, n }); }
// A rare find. seat: the group that it hangs in. The id is chosen once and then saved.
function rare(s, p, r, chance, seat = s.g, like = null) {
  const st = s.st, roll = r(), c = r(); if (st.find === undefined) { const have = foundIds(G), L = FINDS.map(f => f.id).filter(i => !have.includes(i)); st.find = roll < chance && L.length ? like && L.includes(like) && c < .5 ? like : L[Math.min(L.length - 1, c * L.length | 0)] : null; } if (!st.find || foundIds(G).includes(st.find)) return;
  const m = findModel(G.mats.ext, st.find); m.scale.setScalar(1.7); m.position.copy(p); m.rotation.set(r() * 6, r() * 6, 0); seat.add(m); s.rare = { id: st.find, m, p, seat, t: 0 };
}
function tickRare(s, dt) {
  const f = s.rare; if (!f) return; f.m.rotation.y += dt * .25; f.w = f.m.getWorldPosition(f.w || V3()); if ((f.t -= dt) < 0) { f.t = 1.4 + R(); if (f.w.distanceTo(G.pl.p) < 22) G.fx.add(f.w.clone().add(any(.12)), V3(), [9, 8, 6], 0, .02, .5); } }
const takeRare = s => { const f = s.rare; if (!f) return; const g = f.m, w = f.w.clone(), q = g.getWorldQuaternion(new THREE.Quaternion()); f.seat.remove(g); G.scene.add(g); g.position.copy(w); g.quaternion.copy(q); G.world.items.push({ k: 'scrap', m: g, p: g.position, v: V3(), b: 0, ax: V3(0, 1, 0), w: 1, r: .2, pull: .01, loot: {}, keep: 1 }); g.traverse(o => { if (o.isMesh) o.geometry = o.geometry.clone(); }); s.rare = null; (s.st || s.st0).find = null; say('findtake'); found(f.id); };
const puffs = (p, n, rate, dt, v, size, k = 1, spread = .16) => { let c = dt * rate; c = (c | 0) + (R() < c % 1 ? 1 : 0); const l = (.12 + .88 * G.sky.vis) * k; for (let i = 0; i < c; i++) { const u = v * (.7 + R() * .6); G.fx.add(p.clone().add(any(.06)), n.clone().multiplyScalar(u).add(any(u * spread)), [.62 * l, .68 * l, .74 * l], .16 * k, size * (.7 + R() * .6), .7 + R() * .7, 0, .55); } };
// The push of a jet of gas along n from p.
const jet = (p, n, a, reach, dt, k = 1) => { const q = T.n.copy(G.pl.p).sub(p), h = q.dot(n); if (h < 0 || h > reach) return 0; const w = q.addScaledVector(n, -h).length(), W = .5 + h * .3; if (w > W) return 0; const f = a * k * (1 - h / reach) * (1 - (w / W) ** 2 * .6); G.pl.v.addScaledVector(n, f * dt); G.shake = Math.max(G.shake, .10 * f / a); return f; };

// ------------------------------------------------------------------ spinning satellite
const spun = (q, a, o = V3()) => { const c = Math.cos(a), n = Math.sin(a); return o.set(q.x * c + q.z * n, q.y, -q.x * n + q.z * c); };
World.make.spin = (W, s, add) => {
  const r = start(s, 'spin'), v = r() * 2 | 0, { mesh, parts } = M.spinner(G.mats.wreckOut, v), st = s.st, B = parts.boxes, cy = M.SPIN; s.rot = mesh; s.g.add(mesh); st.w ??= s.plan.w; st.a ??= r() * TAU; st.w0 ??= Math.abs(st.w); s.r = 7;
  s.loc = p => { const x = p.x - s.g.position.x, z = p.z - s.g.position.z, c = Math.cos(st.a), n = Math.sin(st.a); return T.q.set(x * c - z * n, p.y - s.g.position.y, x * n + z * c); }; s.turn = n => spun(n.clone(), st.a, n);
  solid(s, q => { let d = M.dCyl(Math.hypot(q.x, q.z) - cy.hub, q.y, 1.16); d = Math.min(d, M.dCyl(Math.hypot(q.x, q.z) - .46, q.y, cy.top)); for (const b of B) d = Math.min(d, M.dBox(q, b)); return d; }, 6.6);
  // The surface moves. It gives its speed to whatever touches it.
  s.bounce = (l, n, v) => { const w = spun(l, st.a), u = V3(st.w * w.z, 0, -st.w * w.x), rel = v.clone().sub(u), k = rel.dot(n); if (k >= 0) return 0; const sp = u.length(); v.addScaledVector(n, -k * (sp > .7 ? 1.5 : 1.05)); if (sp > .7) { v.addScaledVector(u, .55).addScaledVector(n, sp * .35); v.clampLength(0, 9); if (!s.hold_) thrown(s, sp); } return Math.min(-k, 7 + (-k - 7) * .3); };
  nodes(s, parts.nodes, (k, p, n, y, m, q) => { add(k, p, n, y, m, q); const o = s.nodes.at(-1); mesh.add(m); o.l = o.p.clone(); o.ln = n.clone(); }); place(s);
  rare(s, V3(0, -1.75, 0), r, X.rare, mesh);
  s.tick = (dt, t) => {
    const P = G.pl, k = G.k, D = X.spin; st.a = (st.a + st.w * dt) % TAU; mesh.rotation.y = st.a; place(s);
    const g = G.hands.gr; if (g.s === 'anchor' && g.site && s.lo && !st.w) s.lo = null;
    if (s.hold_ && (s.leave || P.p.distanceTo(s.g.position) > 4)) s.hold_ = null;
    if (s.hold_) { // hold the ring: turn with the satellite, and fire the jets against the spin
      const h = s.hold_, o = V3(Math.sin(st.a + h.a) * .42, h.y * 1.78, Math.cos(st.a + h.a) * .42); P.p.copy(s.g.position).add(o); P.v.set(0, 0, 0); P.yaw += st.w * dt; P.bump = 0; const f = V3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), rt = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)), tan = V3(o.z, 0, -o.x).normalize(), free = !G.ui.panel && !G.grab;
      const F = V3().addScaledVector(rt, free ? (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) : 0).addScaledVector(f, free ? (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) : 0), tq = F.dot(tan); h.key = [['D', rt], ['A', rt.clone().negate()], ['W', f], ['S', f.clone().negate()]].map(([n, d]) => [d.dot(tan) * -Math.sign(st.w), n]).sort((a, b) => b[0] - a[0])[0][1]; P.jetU = 0;
      if (F.lengthSq() && P.jet > 0) { P.jet = Math.max(0, P.jet - dt * D.gas * (P.ups.jet2 ? .6 : 1)); P.jetU = .8; st.w += tq * D.jet * dt * (P.ups.jet2 ? 1.5 : 1); const c = P.eye().addScaledVector(F, -.4).add(V3(0, -.35, 0)); for (let i = 0; i < 2; i++) G.fx.add(c.clone().add(any(.05)), F.clone().multiplyScalar(-4).add(any(.5)), [.16, .17, .19], .03, .035, .4, 0, .6); if (st.w && Math.sign(st.w) !== s.sg && s.sg) st.w = 0; }
    } s.sg = Math.sign(st.w); if (st.w && Math.abs(st.w) < D.still) st.w = 0; if (!st.w && !st.still) { st.still = 1; s.lo = null; say('spinstop'); G.snd.play('goal'); G.note('The satellite is still', 'Now you can cut it.', 'good'); }
  };
  // The grapple line winds onto the drum. The brake of the winch takes the spin away, and the line pulls you closer.
  s.line = (dt, inp, g, H) => {
    if (!st.w || s.hold_) { s.lo = null; return false; } const P = G.pl, D = X.spin; if (!s.lo || s.lg !== g.it0) { s.lo = s.loc(g.p).clone(); s.lg = g.it0 = {}; s.wrap = 0; } s.wrap += Math.abs(st.w) * dt;
    const c = s.g.position, y = cl(s.lo.y, -.9, .9), dx = P.p.x - c.x, dz = P.p.z - c.z, L = Math.hypot(dx, dz), a = Math.atan2(dx, dz), claw = spun(s.lo, st.a).add(c), rc = Math.hypot(s.lo.x, s.lo.z); let d = Math.atan2(claw.x - c.x, claw.z - c.z) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const lim = Math.acos(cl(1 / Math.max(L, 1.01), 0, 1)); // the angle where the line leaves the drum
    if (Math.abs(d) < lim && s.wrap < 1.5 || rc > 1.6 && s.wrap < .5) g.p.copy(claw); else { const e = a + Math.sign(st.w) * lim; g.p.lerp(V3(c.x + Math.sin(e) * 1.01, c.y + y, c.z + Math.cos(e) * 1.01), 1 - Math.exp(-dt * 14)); }
    const u = g.p.clone().sub(P.p), l = u.length(); H.msg = { t: 'The line winds onto the satellite', s: inp.down ? 'It pulls you closer. Fire your jets away from it.' : `One turn in ${turnS(st.w)}`, k: [['Hold click', 'Brake the spin'], ['Right click', 'Let go']], bar: Math.abs(st.w) / st.w0 };
    if (inp.down) { H.reeling = 1; st.w -= Math.sign(st.w) * Math.min(Math.abs(st.w), D.brake * dt * (P.ups.grap2 ? 1.5 : 1)); if (l > 1) P.v.addScaledVector(u.divideScalar(l), D.pull * dt); H.kick.z = damp(H.kick.z, .03 + R() * .006, 14, dt); if (R() < dt * 16) G.fx.sparks(H.tip(), 1, u); g.sl = 0; } else { H.reeling = .3; st.w *= 1 - dt * .004; }
    if (l > (P.ups.grap2 ? 62 : 40)) { g.s = 'back'; s.lo = null; G.note('The line ran out', 'Stay within 35 meters.', 'info'); } return true; };
  s.close = () => { const L = []; if (s.hold_) { L.push({ p: G.pl.eye().addScaledVector(G.pl.dir(), .6), r: .5, top: 1, t: 'You hold the docking ring', s: st.w ? G.pl.jet > 0 ? `One turn in ${turnS(st.w)}. Hold ${s.hold_.key} to fire your jets against the spin.` : 'Your jets are empty. Brake the spin with the grapple.' : 'The satellite is still.', e: 'Let go', go: () => { s.hold_ = null; G.pl.v.copy(s.g.position).sub(G.pl.p).negate().setX(0).setZ(0).normalize().multiplyScalar(1.4); } }); return L; }
    for (const y of [-1, 1]) L.push({ p: s.g.position.clone().add(V3(0, y * 1.35, 0)), r: .75, max: 2.6, t: 'Docking ring', s: st.w ? `It turns once in ${turnS(st.w)}. Here the surface is slow.` : 'The satellite is still.', e: st.w ? 'Hold on' : null, go: () => { const q = G.pl.p.clone().sub(s.g.position); s.hold_ = { y, a: Math.atan2(q.x, q.z) - st.a, key: 'A' }; say('gripring'); if (G.hands.gr.s !== 'idle') G.hands.release(); } }); return L; };
  s.hint = () => st.w && Math.abs(st.w) > .1 && away(s) < 9 && !s.hold_ ? [['warn', 'Moving arms']] : [];
};
const turnS = w => { const n = TAU / Math.abs(w); return n > 90 ? 'more than a minute' : n.toFixed(0) + ' seconds'; };
const thrown = (s, sp) => { if (G.time - (s.th || -9) < 1.2) return; s.th = G.time; if (sp > 1.4) { G.note('The spin throws you off', 'Brake it with the grapple, or hold the ring at its end and fire your jets.', 'warn'); G.shake = Math.max(G.shake, .5); if (sp > X.spin.hurt) G.hurt((sp - 3) * 5, 'A spinning satellite struck you'); } };
const place = s => { const c = s.st.a; for (const n of s.nodes) if (n.l) { spun(n.l, c, n.p); spun(n.ln, c, n.n); } };

// ------------------------------------------------------------------ ice: a ring fragment at the giant, a burst rocket stage at Earth
const icy = (s, vents, r) => { // jets of vapor where the Sun heats it
  const D = X.ice; s.vents = vents.map((v, i) => { const m = M.ventMesh(G.mats.ext); m.position.copy(v.p); m.quaternion.setFromUnitVectors(Y, v.n); m.scale.setScalar(v.k || .8); s.g.add(m); return { ...v, w: D.every[0] + r() * (D.every[1] - D.every[0]), c: r() * 9, on: 0 }; });
  s.tick = dt => { const L = G.sky.vis; s.gas = 0; for (const v of s.vents) { const sun = L > .25 ? sm(v.n.dot(G.sky.sun), .02, .3) : 0, p = v.o ||= V3(); p.copy(v.p).add(s.g.position).addScaledVector(v.n, .1); if (sun <= 0) { v.on = 0; v.c = Math.min(v.c, v.w - D.warn - D.blow - .5); continue; } v.c += dt; const c = v.c - (v.w - D.warn - D.blow), d = p.distanceTo(G.pl.p); if (c > D.warn + D.blow) { v.c = 0; v.on = 0; continue; }
      if (c > 0 && c < D.warn) puffs(p, v.n, 26 * c / D.warn, dt, 1.4, .05, .7, .3); else if (c >= D.warn) { if (!v.on) { v.on = 1; if (d < 20) { say('vaporjet', cl(1.2 - d / 20, .2, 1)); } } const k = sm(c - D.warn, 0, .3) * sm(D.warn + D.blow - c, 0, .7) * (.4 + .6 * sun); puffs(p, v.n, 120 * k, dt, 8.5, .10, 1.2, .12); const f = jet(p, v.n, D.push, D.reach, dt, k); if (f > 1) { s.gas = 1; if (!s.told) { s.told = 1; G.note('A jet of vapor pushes you', 'Sunlight heats the ice. On the dark side the jets stop.', 'warn'); } met('n:geyser'); } if (d < 12) met('n:geyser'); } else if (R() < dt * 2) puffs(p, v.n, 1 / dt, dt, .5, .05, .5, .4); } };
  s.hint = () => s.gas ? [['warn', 'Vapor jet']] : [];
};
World.make.ice = (W, s, add) => {
  const r = start(s, 'ice'), { mesh, rad, free } = M.fragment(G.mats.ext, s.plan.seed % 997); s.g.add(mesh); s.free.push(free); let far = 0; const dir = (i, n) => { const y = 1 - (i + .5) / n * 2, a = i * 2.4 + s.plan.seed % 7, q = Math.sqrt(1 - y * y); return V3(Math.cos(a) * q, y, Math.sin(a) * q); }; for (let i = 0; i < 60; i++) far = Math.max(far, rad(dir(i, 60))); s.r = far; s.half = Math.max(rad(V3(1, 0, 0)), rad(V3(-1, 0, 0)));
  solid(s, q => { const l = q.length(); return l < .01 ? -1 : (l - rad(T.n.copy(q).divideScalar(l))) * .72; }, far + 1.5);
  const N = 20, vent = new Set([2, 7, 11, 16, 13]), L = [], V = []; for (let i = 0; i < N; i++) { const d = dir(i, N), p = d.clone().multiplyScalar(rad(d) - .1), n = s.grad(p.clone().multiplyScalar(1.02)); if (vent.has(i)) V.push({ p: p.addScaledVector(n, .06), n, k: 1.1 }); else L.push({ kind: i % 4 === 1 ? 'core' : 'ice', p, n, y: i % 4 === 1 ? 1 : 3, r: .8 }); } nodes(s, L, add); icy(s, V, r);
  const d = dir(5.5, N); rare(s, d.multiplyScalar(rad(d) + .3), r, X.rare, s.g, 'slice'); };
World.make.stage = (W, s, add) => {
  const r = start(s, 'stage'), { mesh, parts } = M.stage(G.mats.wreckOut, r() * 2 | 0), S = M.STAGE; s.g.add(mesh); s.r = 6;
  const z = (S.z0 + S.z1) / 2, h = (S.z1 - S.z0) / 2; solid(s, q => { const l = Math.hypot(q.x, q.y), out = M.dCyl(l - S.R - .04, q.z - z, h), inn = M.dCyl(l - S.R + .3, q.z - (S.z0 - 2 + S.floor - .5) / 2, (S.floor - .5 - S.z0 + 2) / 2), eng = M.dCyl(l - .8, q.z - 4.7, 1.5); return Math.min(Math.max(out, -inn), eng); }, 7);
  nodes(s, parts.nodes, add); icy(s, parts.vents, r); rare(s, parts.find, r, X.rare); };

// ------------------------------------------------------------------ radar satellite with a reactor
World.make.radar = (W, s, add) => {
  const r = start(s, 'radar'), { mesh, parts } = M.radar(G.mats.wreckOut, r() * 2 | 0), st = s.st, D = X.radar, K = M.RADAR, c = K.core; s.g.add(mesh); s.r = 7; st.shut ??= 0; s.crank = parts.crank;
  const arm = [-1, 1].map(k => ({ x: k * 1.02, y: .1, a: k * -.42, b: { c: V3(0, 0, 1.15), h: V3(.09, .5, 3.35) } })), t = V3(); solid(s, q => { const l = Math.hypot(q.x, q.y); let d = M.dCyl(l - .74, q.z - 1.2, 3.35); d = Math.min(d, M.dCyl(l - .5, q.z + 3.1, 1.1), M.dCyl(l - .84, q.z + 4.4, .22), M.dCyl(l - (.8 + (q.z + 4.5) * .19), q.z + 5.4, 1.2)); for (const o of arm) { const x = q.x - o.x, y = q.y - o.y, C = Math.cos(-o.a), S = Math.sin(-o.a); d = Math.min(d, M.dBox(t.set(x * C - y * S, x * S + y * C, q.z), o.b)); } return d; }, 7.2);
  nodes(s, parts.nodes.map(n => ({ ...n, scale: n.kind === 'thermo' ? .9 : .82 })), add, .5); rare(s, parts.find, r, X.rare);
  // Beads of frozen coolant around the reactor. They scatter when you touch them.
  const B = s.beads = Array.from({ length: 64 }, () => { const a = r() * TAU, q = 1.1 + r() * r() * 2.6; return { p: V3(Math.cos(a) * q, Math.sin(a) * q, c.z + (r() - .4) * 3.4), v: V3(r() - .5, r() - .5, r() - .5).multiplyScalar(.05), s: .018 + r() * r() * .055 }; }), I = s.bm = new THREE.InstancedMesh(M.beadGeo(), s.bmat = beadMat(), B.length); I.frustumCulled = false; s.g.add(I); s.free.push(() => I.dispose()); const m4 = new THREE.Matrix4();
  s.flux = 0; s.field = p => { const x = p.x - s.g.position.x - c.x, y = p.y - s.g.position.y - c.y, z = p.z - s.g.position.z - c.z, d = Math.hypot(x, y, z); if (d > D.far) return 0; if (z > K.shield && Math.hypot(x, y) * K.shield / z < K.sr) return 0; return cl((D.far - d) / (D.far - 1.4), 0, 1) * (st.shut >= 1 ? D.shut : 1); };
  s.tick = dt => { const P = G.pl, I_ = s.flux = s.field(P.p), o = s.g.position; if (I_ > 0) { G.dose = Math.min(100, (G.dose || 0) + I_ * D.dose * dt); if (R() < dt * (1 + I_ * I_ * 34)) G.snd.play('geiger', .5 + R() * .6); } else if (R() < dt * .3 && away(s) < 16) G.snd.play('geiger', .4);
    const q = T.a.copy(P.p).sub(o), sp = P.v.length(); let hit = 0; for (let i = 0; i < B.length; i++) { const b = B[i], x = b.p.x - q.x, y = b.p.y - q.y, z = b.p.z - q.z, d = Math.hypot(x, y, z); if (d < .42 + b.s) { b.v.set(P.v.x + x / d * (.5 + sp * .7), P.v.y + y / d * (.5 + sp * .7), P.v.z + z / d * (.5 + sp * .7)).add(any(.2)); b.p.x += x / d * .1; b.p.y += y / d * .1; b.p.z += z / d * .1; hit = Math.max(hit, sp); } b.p.addScaledVector(b.v, dt); b.v.multiplyScalar(1 - dt * .03); m4.makeScale(b.s, b.s, b.s).setPosition(b.p); I.setMatrixAt(i, m4); } I.instanceMatrix.needsUpdate = true;
    if (hit) { G.snd.play('clunk', 2.4 + R()); if (hit > D.bead && G.time - (s.bh || -9) > .5) { s.bh = G.time; G.hurt(D.hurt * (hit - 1.5), 'Frozen coolant broke your visor'); if (!s.told) { s.told = 1; G.note('Frozen coolant', 'The beads are hard. Fly slowly between them.', 'warn'); } } } };
  s.anim = dt => { s.ca = damp(s.ca || 0, st.shut * TAU * 3 + (s.near_ ? (G.hands.pt || 0) * TAU : 0), 9, dt); s.crank.rotation.y = -s.ca; s.near_ = 0; };
  s.close = () => { const p = world(s, K.drive), L = []; if (st.shut < 1) { s.near_ = G.hands.prompt?.t === 'Hand drive'; L.push({ p, r: .4, max: 2.6, t: 'Hand drive', s: 'It closes the control drums. The reactor then gives off less radiation.', e: 'Hold to turn the drive', hold: 3.2, go: () => { st.shut = 1; say('drumclose'); G.snd.play('goal'); G.note('The control drums are closed', 'Radiation is down to one third. The fuel stays hot, so do not stay long.', 'good'); } }); } else L.push({ p, r: .35, max: 2.4, t: 'Hand drive', s: 'The control drums are closed.' }); return L; };
  s.hint = () => s.flux > .02 ? [[s.flux > .3 ? 'bad' : 'warn', 'Radiation from the reactor']] : [];
};
const beadMat = () => { const m = beadMat.m ||= new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: .16, metalness: 1 }); m.envMap = G.mats.ext.metal.envMap; return m; };

// ------------------------------------------------------------------ cargo spaceplane
World.make.plane = (W, s, add) => {
  const r = start(s, 'plane'), { mesh, parts } = M.plane(G.mats.wreckOut, r() * 2 | 0), st = s.st, D = X.plane, K = M.PLANE, H = K.hinge; s.g.add(mesh); s.r = 7.5; s.half = 4.6; st.door ??= 0; st.gone ??= []; s.dv = st.door; s.doors = parts.doors; s.crank = parts.crank;
  const slab = { c: V3(-.63, -.03, (K.z0 + K.z1) / 2), h: V3(.66, .1, (K.z1 - K.z0) / 2) }, t = V3(), PB = s.pal = []; K.rails.forEach((z, i) => { if (i >= s.plan.n || st.gone.includes(i)) return; const v = r() * 3 | 0, m = M.pallet(G.mats.ext, v), p = V3(0, -.42, z); m.position.copy(p); s.g.add(m); PB.push({ i, m, v, p, b: { c: V3(0, .02, z), h: V3(.6, .46, .76) } }); });
  solid(s, q => { let d = 99; for (const b of parts.boxes) d = Math.min(d, M.dBox(q, b)); for (const o of PB) d = Math.min(d, M.dBox(q, o.b)); for (const k of [1, -1]) { const x = (q.x * k - H.x), y = q.y - H.y, a = s.dv * K.open + K.tilt, C = Math.cos(a), S = Math.sin(a); d = Math.min(d, M.dBox(t.set(x * C - y * S, x * S + y * C, q.z), slab)); } return d; }, 8.4);
  nodes(s, parts.nodes, add); rare(s, parts.find, r, X.rare); s.out = [];
  s.anim = dt => { const pt = s.near_ ? G.hands.pt || 0 : 0, v = Math.min(1, st.door + (st.door < 1 ? pt / D.turns : 0)); s.dv = damp(s.dv, v, 7, dt); const e = s.dv * s.dv * (3 - 2 * s.dv) * .35 + s.dv * .65; s.doors[0].rotation.z = -e * K.open; s.doors[1].rotation.z = e * K.open; s.ca = damp(s.ca || 0, (st.door * D.turns + pt) * TAU, 14, dt); s.crank.rotation.y = s.ca; s.near_ = 0; };
  s.tick = dt => { for (const o of [...s.out]) { if (o.gone) { s.out.splice(s.out.indexOf(o), 1); continue; } const P = G.pl, q = P.p.clone().sub(o.p), d = q.length(), rel = o.v.clone().sub(P.v), v = rel.dot(q) / (d || 1); if (d < 1.15 && !o.hooked) { q.divideScalar(d || 1); if (v > .1) P.v.addScaledVector(q, v * 1.3); P.p.addScaledVector(q, 1.15 - d); if (v > .8 && G.time - (o.hit || -9) > 1) { o.hit = G.time; G.hurt(D.hit * Math.min(v, 2.2), 'A cargo pallet crushed you'); G.note('The pallet hit you', 'Stay beside it, not above it.', 'warn'); } } } };
  s.close = () => { const L = [], n = Math.round(st.door * 100); if (st.door < 1) { s.near_ = G.hands.prompt?.t === 'Bay door crank'; L.push({ p: world(s, K.crank).add(V3(-.1, 0, 0)), r: .5, max: 2.5, t: 'Bay door crank', s: n ? `The doors are ${n}% open.` : 'It opens the doors by hand.', e: 'Hold to turn the crank', hold: D.turn, go: () => { st.door = Math.min(1, st.door + 1 / D.turns); say('ratchet'); G.snd.play('clunk', 1.7); G.hands.pt = 0; if (st.door >= 1) { G.snd.play('goal'); G.note('The bay is open', 'Release the pallets from the side.', 'good'); } } }); }
    if (st.door >= D.pass) for (const o of PB) L.push({ p: world(s, o.p).add(V3(0, .4, 0)), r: .75, max: 3.9, t: 'Cargo pallet', s: 'Springs push it out of the bay. Stay beside it.', e: 'Hold to release it', hold: 1, go: () => launch(s, o) }); return L; };
};
function launch(s, o) {
  const D = X.plane, m = o.m, p = world(s, o.p), h = s.pal.indexOf(o); if (h < 0) return; s.pal.splice(h, 1); s.st.gone.push(o.i); s.g.remove(m); m.position.copy(p); G.scene.add(m); m.traverse(q => { if (q.isMesh) q.geometry = q.geometry.clone(); }); say('springout'); G.shake = Math.max(G.shake, .25); G.fx.puff(p.clone().add(V3(0, -.3, 0)), 16, Y, 2);
  const it = { k: 'can', n: 'Cargo pallet', m, p: m.position, v: V3((R() - .5) * .2, D.spring, (s.v || 0) + (R() - .5) * .2), b: s.v || 0, ax: V3(R() - .5, .3, R() - .5).normalize(), w: .12 + R() * .2, r: .85, claim: 1, loot: pick(PALLET_LOOT)[1], open: q => { let i = 0; const w = q.p.clone(); for (const k in q.loot) G.hands.fly(k, w.clone().add(any(.4)).add(V3(i++ * .15, 0, 0)), { [k]: q.loot[k] }); G.fx.puff(w, 34, Y, 2.2); G.snd.play('loot'); G.snd.play('clunk'); G.world.drop(q); } }; G.world.items.push(it); s.out.push(it);
}

// ------------------------------------------------------------------ propellant depot and its hose
World.make.depot = (W, s, add) => {
  const r = start(s, 'depot'), { mesh, parts } = M.depot(G.mats.wreckOut, r() * 2 | 0), st = s.st, D = X.depot, K = M.DEPOT; s.g.add(mesh); s.r = 6.2; s.half = 2.6; st.p ??= +(D.p[0] + r() * (D.p[1] - D.p[0])).toFixed(1); st.kg ??= s.plan.kg; s.open = 0;
  solid(s, q => { const l = Math.hypot(q.x, q.y); let d = 99; for (const k of [-1, 1]) { const z = q.z - k * K.tank, h = Math.max(Math.abs(z) - K.half, 0) * 1.7; d = Math.min(d, (Math.hypot(l, h) - K.R) * .8); } d = Math.min(d, M.dCyl(l - .78, q.z, .95)); for (const b of parts.boxes) d = Math.min(d, M.dBox(q, b)); return d; }, 7);
  nodes(s, parts.nodes, add); rare(s, parts.find.clone().add(V3(-.4, 1.0, .5)), r, X.rare);
  s.anim = dt => { s.nv = damp(s.nv ?? st.p, st.p + (R() - .5) * .1 * (s.open || 0), 8, dt); parts.needle.rotation.z = 2.36 - Math.min(s.nv, 10) / 10 * 4.71; s.wv = damp(s.wv || 0, s.open ? 1 : 0, 5, dt); parts.wheel.rotation.z = -s.wv * 5; };
  s.tick = dt => { const o = world(s, K.vent), g = G.hands.gr; s.open = s.opened ? 1 : 0; s.opened = 0; if (s.open) { const k = cl(st.p / 4, .15, 1); st.p = Math.max(.2, st.p - D.vent * dt); puffs(o, K.jet, 150 * k, dt, 10, .11, 1.2, .10); jet(o, K.jet, D.push, 9, dt, k); if ((s.vs = (s.vs || 0) - dt) < 0) { s.vs = 1.5; say('ventgas'); } if (st.p <= D.safe && !s.ok) { s.ok = 1; G.snd.play('goal'); G.note('The pressure is safe', 'Connect the hose to the fill coupling.', 'good'); } } else { s.vs = 0; if (!s.hose && st.kg > 1) st.p = Math.min(10, st.p + D.boil * dt * G.sky.vis); if (st.p > D.safe) s.ok = 0; }
    if (g.s === 'anchor' && g.site && g.p.distanceTo(world(s, K.port)) < .6 && !s.hose && st.kg > .5) { G.hands.release(); connect(s); } };
  s.close = () => { const L = [], a = `${st.p.toFixed(1)} bar`; L.push({ p: world(s, K.valve), r: .3, max: 2.6, t: 'Vent valve', s: st.p > D.safe ? `The pressure is ${a}. Vent it below ${D.safe} bar.` : `The pressure is ${a}. It is safe.`, e: st.p > .3 ? 'Hold to vent' : null, hold: 60, bar: st.p / 8, go: () => { } });
    if (G.hands.prompt?.t === 'Vent valve' && G.k.KeyE) s.opened = 1; L.push({ p: world(s, K.port), r: .3, max: 2.6, t: 'Fill coupling', s: s.hose ? s.hose.to ? `${st.kg.toFixed(0)} kg left.` : 'Take the hose to your station.' : st.kg <= .5 ? 'The tanks are empty.' : `${st.kg.toFixed(0)} kg of propellant. The pressure is ${a}.`, e: s.hose ? 'Disconnect the hose' : st.kg > .5 ? 'Connect the hose' : null, go: () => s.hose ? unhook(s, '') : connect(s) }); return L; };
  s.hint = () => s.open ? [['warn', 'Vent open']] : [];
};
function connect(s) {
  const D = X.depot, st = s.st, p = world(s, M.DEPOT.port); if (st.p > D.safe) { say('hosepop'); G.fx.burst(p, 60, V3(-1, 0, 0), 9, .5, [.6, .66, .72], .2, .08, 1, 0, .5); const n = G.pl.p.clone().sub(p).normalize(); G.pl.v.addScaledVector(n, 5.5); G.hurt(D.hurt, 'A bursting hose struck you'); st.kg *= .8; st.p *= .75; G.note('The hose burst off', `The pressure was too high. Vent it below ${D.safe} bar first.`, 'bad'); return; }
  s.hose = { a: p, to: null, b: V3(), g: rope() }; say('hosefit'); G.note('The hose is connected', 'Take the other end to a tank or a truss of your station.', 'info'); s.vv = 0; }
function unhook(s, why, kind = 'info') { const h = s.hose; if (!h) return; s.hose = null; G.scene.remove(h.g.m); h.g.m.geometry.dispose(); if (why) { say('hosefit', .8); G.note('Hose disconnected', why, kind); } }
// Where the hose fits on the station: tanks, thrusters, and every truss.
function ports() { const S = G.st, L = []; for (const e of S.eqs) if (e.hp > 0 && (e.type === 'tank' || e.type === 'bigtank' || e.type === 'thruster')) L.push({ p: e.pos.clone().addScaledVector(e.fwd, 1.2), r: 1.2, n: BUILDS[e.type].n }); for (const c of S.cells.values()) if (c.type === 'truss') L.push({ p: S.center(c), r: 1, n: 'Truss' }); return L; }
function tickHose(s, dt, t) {
  const h = s.hose, P = G.pl, S = G.st, D = X.depot, st = s.st; h.a.copy(M.DEPOT.port).add(s.g.position); if (h.to) h.b.copy(h.to); else h.b.copy(P.p).addScaledVector(P.dir(), .3).add(V3(Math.cos(P.yaw) * .28, -.42, -Math.sin(P.yaw) * .28)); const L = h.a.distanceTo(h.b); h.g.set(h.a, h.b, Math.max(0, 1 - L / D.hose), t, h.to ? 1 : 0);
  if (L > D.hose) return unhook(s, 'It is not long enough.', 'warn'); if (s.leave) return unhook(s, 'The depot moves away.', 'warn');
  if (h.to) { const k = Math.min(D.flow * dt, st.kg, S.propCap - S.prop); st.kg -= k; S.prop += k; h.sum = (h.sum || 0) + k; if (st.kg <= .01) unhook(s, `The depot is empty. You took ${h.sum.toFixed(0)} kg.`, 'good'); else if (S.prop >= S.propCap - .01) unhook(s, `Your tanks are full. ${st.kg.toFixed(0)} kg stay in the depot.${st.kg > 20 ? ' Build a storage tank to take more.' : ''}`, 'good'); }
}
// A thick hose between two points. It hangs in slow curves, because nothing pulls it down.
function rope() {
  const N = 44, C = 7, n = N * C, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), O = new Float32Array(n * 3), K = new Float32Array(n * 3), ix = []; for (let i = 0; i < n; i++) { const w = (i / C | 0) % 6 === 0; K.set(w ? [.75, .76, .78] : [.62, .13, .02], i * 3); } for (let i = 0; i < N - 1; i++) for (let j = 0; j < C; j++) { const a = i * C + j, b = i * C + (j + 1) % C; ix.push(a, b, a + C, b, b + C, a + C); } for (const [k, a] of [['position', P], ['normal', O], ['color', K]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, G.mats.ext.rubber); m.frustumCulled = false; m.castShadow = true; G.scene.add(m); const d = V3(), x = V3(), y = V3(), p = V3(), q = V3();
  return { m, set(a, b, slack, t, on) { d.copy(b).sub(a); const L = d.length() || 1; d.divideScalar(L); x.set(0, 1, 0).cross(d); if (x.lengthSq() < .01) x.set(1, 0, 0); x.normalize(); y.copy(d).cross(x); const w = Math.min(slack * 5, 3.2) * Math.min(1, L / 6); for (let i = 0; i < N; i++) { const u = i / (N - 1), e = Math.sin(u * PI), r = .034 * (on ? 1 + .22 * Math.max(0, Math.sin(u * 26 - t * 9)) : 1); p.copy(a).addScaledVector(d, u * L).addScaledVector(x, w * e * (Math.sin(u * 7 + t * .5) * .5 + Math.sin(u * 15 - t * .7) * .16)).addScaledVector(y, w * e * (Math.cos(u * 6 - t * .4) * .5 - .3)); for (let j = 0; j < C; j++) { const h = j / C * TAU; q.copy(x).multiplyScalar(Math.cos(h)).addScaledVector(y, Math.sin(h)); const k = (i * C + j) * 3; O[k] = q.x; O[k + 1] = q.y; O[k + 2] = q.z; P[k] = p.x + q.x * r; P[k + 1] = p.y + q.y * r; P[k + 2] = p.z + q.z * r; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } };
}

// ------------------------------------------------------------------ derelict station
// Rooms on a grid. A chain leads from the torn room through a jammed hatch to the room with the power bus. The store has its own door.
export function derelictPlan(seed) {
  const r = rng(seed), C = [], K = new Set(), at = (c, d) => [c.x + DIRS[d][0], c.y + DIRS[d][1], c.z + DIRS[d][2]], nb = p => DIRS.filter(D => K.has(key(p[0] + D[0], p[1] + D[1], p[2] + D[2]))).length;
  const put = (from, d, role) => { const p = from ? at(from, d) : [0, 0, 0]; if (K.has(key(...p)) || from && nb(p) > 1 || Math.abs(p[1]) > 1 || Math.abs(p[0]) > 2) return null; const c = { x: p[0], y: p[1], z: p[2], type: 'module', torn: {}, role, up: from ? d ^ 1 : -1 }; C.push(c); K.add(key(...p)); return c; }, D = () => { const L = [4, 5, 0, 1, 4, 5, 2, 3], i = r() * 8 | 0; return L.map((_, k) => L[(k + i) % 8]); }, grow = (from, role) => { for (const d of D()) { const c = put(from, d, role); if (c) return c; } return null; };
  const a = put(null, 0, 'torn'), b = grow(a, 'hall'), c = b && grow(b, 'bus'), e = c && grow(c, 'store'); if (!e) return derelictPlan(seed + 1); const n = X.derelict.cells[0] + (r() * (X.derelict.cells[1] - X.derelict.cells[0] + 1) | 0); for (let i = 0; i < 30 && C.length < n; i++) { const f = [a, b, c, b][r() * 4 | 0], o = grow(f, f === c ? 'inner' : 'outer'); if (!o && r() < .3) break; } if (C.length < X.derelict.cells[0]) return derelictPlan(seed + 1);
  const free = c => [0, 1, 4, 5, 2, 3].filter(d => !K.has(key(...at(c, d)))), W = f => f[r() * f.length | 0]; a.torn[W(free(a).filter(d => d !== 3))] = 1; for (const o of C) if (o.role === 'outer' && r() < .6) o.torn[W(free(o))] = 1; return { C, a, b, c, e, r, free };
}
const rackKept = {}, rackGeo = t => rackKept[t] ||= (() => { setMats(G.mats.wreck); const o = buildEquip(t), p = o.userData.p; if (p.fire) p.fire.visible = false; p.plants?.forEach((q, i) => { q.visible = i % 3 !== 1; q.scale.set(.7, .55, .7); q.rotation.z = (i % 2 - .5) * .7; q.traverse(z => { const a = z.geometry?.attributes.color; if (a) for (let j = 0; j < a.count; j++) { const l = a.getY(j); a.setXYZ(j, l * .62, l * .40, l * .20); } }); }); setMats(G.mats.ext); return M.bake([o], G.mats.wreck).mesh; })();
const outKept = {}, outGeo = (t, v) => outKept[t + v] ||= (() => { setMats(G.mats.wreckOut); const o = buildEquip(t), p = o.userData.p; let y = 0, z = p.rot ? .92 : .3; p.leaves?.forEach((q, i) => { const a = (i % 2 ? -1 : 1) * (.08 + (i > 3 + v ? .5 : .04 * i)); q.position.set(0, y, z); q.rotation.x = a; y -= Math.sin(a) * .9; z += Math.cos(a) * .9; q.visible = i < 5 + v * 2; }); if (p.boom) p.boom.scale.z = Math.max(1, z - 1.6); if (p.rot) p.rot.rotation.z = .5 + v * 1.9; setMats(G.mats.ext); return M.bake([o], G.mats.wreckOut).mesh; })();
const wallM = (c, d, off, u = 0, v = 0) => { const N = faceN[d], z = N.clone().negate(), y = faceY(d), m = new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z); return m.setPosition(V3(c.x * CELL, c.y * CELL, c.z * CELL).addScaledVector(N, off).addScaledVector(faceX(d), u).addScaledVector(y, v)); };
World.make.derelict = (W, s, add) => {
  start(s, 'derelict'); const P_ = derelictPlan(s.plan.seed), { C, b, c, e, r, free } = P_, st = s.st, m = G.mats; st.hatch ??= 0; st.power ??= 0;
  const H = s.hull = new Hull(s.g, m.wreck, m.wreckOut), lo = V3(9, 9, 9), hi = V3(-9, -9, -9); for (const q of C) { H.cells.set(key(q.x, q.y, q.z), q); lo.min(q); hi.max(q); } for (const q of [P_.a, b, c]) { const d = free(q).filter(d => !q.torn[d]).at(-1); if (d != null && r() < .7) { const D = DIRS[d]; const k = [q.x + D[0], q.y + D[1], q.z + D[2]]; if (!H.cells.has(key(...k)) && DIRS.filter(E => H.cells.has(key(k[0] + E[0], k[1] + E[1], k[2] + E[2]))).length < 2) H.cells.set(key(...k), { x: k[0], y: k[1], z: k[2], type: 'truss' }); break; } }
  H.rebuild(); s.hc = lo.clone().add(hi).multiplyScalar(-CELL / 2); H.g.position.copy(s.hc); s.in = new THREE.Group(); s.in.position.copy(s.hc); s.g.add(s.in); s.half = (hi.x - lo.x + 1) * CELL / 2; s.r = Math.hypot(hi.x - lo.x + 1, hi.y - lo.y + 1, hi.z - lo.z + 1) * CELL / 2;
  const L = p => p.clone().add(s.hc), ctr = q => V3(q.x * CELL, q.y * CELL, q.z * CELL), hold = (g, M4) => { g.matrixAutoUpdate = false; g.matrix.copy(M4); g.matrixWorldNeedsUpdate = true; s.in.add(g); return g; };
  // torn walls, dead racks, and things that float
  const bakeL = []; for (const q of C) for (const d in q.torn) { const o = M.tornEdge(m.wreckOut, q.x + q.z + +d + 9); const N = faceN[d], M4 = new THREE.Matrix4().makeBasis(faceX(+d), faceY(+d), N).setPosition(ctr(q)); hold(o, M4); }
  const kinds = ['galley', 'bunk', 'locker', 'scrubber', 'o2gen', 'heater', 'battery', 'hydro'], busD = free(c).filter(d => d !== 2 && d !== 3 && !c.torn[d])[0] ?? free(c)[0]; let nr = 0; for (const q of C) for (const d of free(q)) { if (q.torn[d] || d === 2 || q === c && d === busD) continue; for (const [u, v] of [[-.82, -.82], [.82, .82], [.82, -.82]]) if (nr < 10 && r() < (q === e ? .55 : .26)) { nr++; const o = rackGeo(q === e ? 'locker' : kinds[r() * kinds.length | 0]).clone(), M4 = wallM(q, d, 1.905, u, v); o.matrixAutoUpdate = false; o.matrix.copy(M4); bakeL.push(o); const A = V3(-.74, -.74, 0).applyMatrix4(M4), B = V3(.74, .74, .46).applyMatrix4(M4); H.boxes.push({ min: A.clone().min(B), max: A.clone().max(B), cell: q, dir: d, taken: 1 }); } }
  if (bakeL.length) { const k = join(bakeL, m.wreck); s.in.add(k.mesh); s.free.push(k.free); }
  // dead equipment on the outside: a solar wing with lost leaves, a radiator, a dish
  { const O = [], F = C.flatMap(q => free(q).filter(d => !q.torn[d]).map(d => [q, d])), T_ = ['solar', 'radiator', 'dish', 'solar', 'tank']; for (const t of T_) { if (!F.length) break; const [[q, d]] = F.splice(r() * F.length | 0, 1), o = outGeo(t, r() * 2 | 0).clone(); o.matrixAutoUpdate = false; const M4 = new THREE.Matrix4().makeBasis(faceX(d), faceY(d), faceN[d]).setPosition(ctr(q).addScaledVector(faceN[d], 2.2)); o.matrix.copy(M4); O.push(o); const h = t === 'tank' ? V3(1, 1, 3.4) : V3(.8, .8, t === 'dish' ? 1.2 : .9), A = V3(-h.x, -h.y, 0).applyMatrix4(M4), B_ = h.clone().applyMatrix4(M4); H.boxes.push({ min: A.clone().min(B_), max: A.clone().max(B_), cell: q, dir: d, taken: 1 }); } const k = join(O, m.wreckOut); k.mesh.children.forEach(o => { o.castShadow = !/decal|glass|glow|lamp/.test(o.name); }); s.in.add(k.mesh); s.free.push(k.free); }
  s.float = []; for (const n of ['pouch', 'wire', 'patch', 'ration', 'wire', 'polymer', 'pouch', 'scrap', 'foil', 'ration', 'meal']) { const q = C[r() * C.length | 0], o = prop(n, m.wreck, r() * 3 | 0); o.scale.setScalar(.62); o.position.copy(ctr(q)).add(V3((r() - .5) * 2.8, (r() - .5) * 2.6, (r() - .5) * 2.8)); o.rotation.set(r() * 6, r() * 6, r() * 6); o.traverse(z => { z.castShadow = false; }); s.in.add(o); s.float.push({ m: o, a: V3(r() - .5, r() - .5, r() - .5).normalize(), w: .1 + r() * .3 }); }
  s.free.push(() => s.float.forEach(f => f.m.traverse(o => o.geometry?.dispose())));
  // the two doors. A door is a pair of leaves between two rooms.
  const door = (from, to, open) => { const d = to.up ^ 1, D = M.leafPair(m.wreck), M4 = new THREE.Matrix4().makeBasis(faceX(d), faceY(d), faceN[d]).setPosition(ctr(from).addScaledVector(faceN[d], 2.2)); hold(D.mesh, M4); const box = H.slab(from, d, -1.12, 1.12, -1.12, 1.12, 2.1, 2.3, {}); return { ...D, d, box, v: open, p: ctr(from).addScaledVector(faceN[d], 2.2) }; };
  s.hatch = door(b, c, st.hatch); s.store = door(c, e, st.power ? 1 : 0); s.hatch.a.rotation.z = .035; const hd = s.hatch.d, hn = faceN[hd].clone().negate();
  // clamps on the jammed hatch, crates, and parts to cut
  const list = [.72, .02, -.7].map((v, i) => ({ kind: 'steel', label: 'Hatch clamp', p: L(s.hatch.p.clone().addScaledVector(hn, .1).addScaledVector(faceY(hd), v).addScaledVector(faceX(hd), (i - 1) * .06)), n: hn, y: 1, r: .5, clamp: 1 }));
  const wall = (q, kind) => { // on a free part of a wall, not in a rack, on the power bus, or in the equipment outside
    for (let i = 0; i < 9; i++) { const F = free(q).filter(d => !q.torn[d]), d = F[r() * F.length | 0] ?? 3, inn = r() < .6, p = ctr(q).addScaledVector(faceN[d], inn ? 1.87 : 2.2).addScaledVector(faceX(d), (r() < .5 ? -.82 : .82) + (r() - .5) * .3).addScaledVector(faceY(d), (r() - .5) * 2), c_ = p.clone().addScaledVector(faceN[d], inn ? -.25 : .25);
      if (inn && q === c && d === busD || H.boxes.some(b => b.taken && ['x', 'y', 'z'].every(k => c_[k] > b.min[k] - .5 && c_[k] < b.max[k] + .5))) continue; list.push({ kind, y: kind === 'titanium' ? 2 : 1, p: L(p), n: inn ? faceN[d].clone().negate() : faceN[d].clone(), r: .7, scale: 1.25 }); return; } }; for (const q of C) { wall(q, 'titanium'); if (r() < .8) wall(q, 'chip'); if (r() < .4) wall(q, 'lithium'); }
  const mk = M.mount; list.forEach((n, i) => { if (st.cut.includes(i) || n.clamp && st.hatch) return; add(n.kind, n.p, n.n, n.y, n.clamp ? M.latch(m.ext) : mk(m.ext, n.kind), n.r); const o = s.nodes.at(-1); if (n.clamp) { const f = faceX(hd), z = f.clone().cross(hn); o.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, hn, z)); } else o.m.traverse(q => { if (q.isMesh) q.scale.setScalar(n.scale); }); o.id = i; o.label = n.label; o.cut = () => { st.cut.push(i); if (n.clamp && !s.nodes.some(q => q.label === 'Hatch clamp')) { st.hatch = 1; say('hatchfree'); G.snd.play('hit', .6); G.shake = Math.max(G.shake, .3); G.note('The hatch is free', 'Find the power bus.', 'good'); } }; });
  let id = 0; for (const q of C) if (q !== e && q !== b && q !== c) { const n = q === P_.a || r() < .6 ? 1 : 0; for (let i = 0; i < n; i++) crate(s, id, L(ctr(q).add(V3((r() - .5) * 2, (r() - .5) * 2, (r() - .5) * 2))), null, null, r); id++; } for (let i = 0; i < 3; i++) crate(s, 20 + i, L(ctr(e).add(V3((i - 1) * 1.1, (r() - .5) * 1.4, (r() - .5) * 1.6))), pick(STORE_LOOT, r())[1], 'Sealed case', r);
  rare(s, ctr(e).add(V3(.2, .9, .3)), r, 1, s.in);
  for (const o of [...s.nodes, ...s.crates]) o.m.traverse(q => { q.castShadow = false; }); // most of them are inside, where the Sun does not reach
  // the power bus and the broken cable
  const B = M.bus(m.wreck), BM = wallM(c, busD, 1.905); hold(B.mesh, BM); s.cell = B.parts.cell; s.cell.traverse(o => { if (o.isMesh) o.material = m.ext[o.name] || o.material; }); s.cell.visible = !!st.power; s.slot = L(B.parts.slot.clone().applyMatrix4(BM)); H.boxes.push((() => { const a = V3(-.75, -.75, 0).applyMatrix4(BM), b_ = V3(.75, .75, .28).applyMatrix4(BM); return { min: a.clone().min(b_), max: a.clone().max(b_), cell: c, dir: busD }; })());
  { const d = s.store.d, X_ = faceX(d), N = faceN[d].clone().negate(), p = s.store.p.clone().addScaledVector(X_, 1.28).addScaledVector(N, .42).addScaledVector(faceY(d), .55), z = X_.clone().negate(), k = M.cable(m.wreck), q = new THREE.Matrix4().makeBasis(faceY(d).cross(z), faceY(d), z).setPosition(p.clone().addScaledVector(X_, .5)); hold(k, q); s.tip = L(p.clone().addScaledVector(X_, -.62)); s.arcT = X.derelict.arc; }
  s.on = st.power ? 1 : 0; s.rooms = C.map(q => L(ctr(q))); s.has = p => C.some(q => Math.abs(p.x - s.g.position.x - s.hc.x - q.x * CELL) < 2.2 && Math.abs(p.y - s.g.position.y - s.hc.y - q.y * CELL) < 2.2 && Math.abs(p.z - s.g.position.z - s.hc.z - q.z * CELL) < 2.2);
  s.dark = p => s.on < .5 && s.has(p); s.lamp = 0; s.free.push(() => lampOff());
  s.anim = (dt, t) => { const f = k => k * k * (3 - 2 * k); s.hatch.v = damp(s.hatch.v, st.hatch, 2.4, dt); s.on = Math.min(1, Math.max(0, s.on + (st.power ? dt / 2.6 : -dt * 3))); s.store.v = damp(s.store.v, st.power && s.on >= 1 ? 1 : 0, 2, dt); for (const D of [s.hatch, s.store]) { const e = f(cl(D.v, 0, 1)); D.a.position.x = .02 + e * 1.05; D.b.position.x = -.02 - e * 1.05; D.box.off = D.v > .6; } for (const o of s.float) o.m.rotateOnAxis(o.a, dt * o.w);
    const k = st.power ? s.on < 1 ? (Math.sin(t * 47) * Math.sin(t * 31) > .2 - s.on ? s.on : .04) : .92 + .08 * Math.sin(t * 2.1) * (R() < .015 ? 0 : 1) : 0; s.lamp = damp(s.lamp, k, 22, dt); for (const w of [m.wreck, m.wreckOut]) w.lamp.color.setRGB(.03 + 3.4 * s.lamp, .03 + 2.7 * s.lamp, .03 + 1.8 * s.lamp); };
  s.tick = dt => { if (!st.power || s.on < 1) return; const tip = T.a.copy(s.tip).add(s.g.position); s.arcT -= dt; if (s.arcT < .7 && R() < dt * 26) G.fx.sparks(tip, 1, V3(0, 0, 0)); if (s.arcT < 0) { s.arcT = X.derelict.arc * (.85 + R() * .3); s.flash = .3; const d = tip.distanceTo(G.pl.p); G.fx.sparks(tip, 26, any(.5)); if (d < 16) say('arc', cl(1.3 - d / 14, .2, 1)); if (d < X.derelict.reach) { G.hurt(X.derelict.hurt, 'A live cable struck you'); G.pl.v.addScaledVector(G.pl.p.clone().sub(tip).normalize(), 4); G.fx.beam(2, tip, G.pl.p.clone().add(V3(0, -.3, 0)), .012, [6, 9, 16]); G.note('A live cable', 'It arcs every few seconds. Pass it after an arc.', 'warn'); } } s.flash = Math.max(0, (s.flash || 0) - dt); };
  s.lit = L => { const o = s.g.position; if (s.lamp > .03) for (const q of s.rooms) L.push([q.x + o.x, q.y + o.y + 1, q.z + o.z, [1, .84, .60], 9 * s.lamp]); if (s.flash > 0) L.push([s.tip.x + o.x, s.tip.y + o.y, s.tip.z + o.z, [.6, .8, 1], 16 * s.flash]); };
  s.close = () => { const L_ = [], n = G.pl.inv.lithium || 0; L_.push({ p: world(s, s.slot), r: .55, max: 2.6, t: 'Power bus', s: st.power ? 'It gives power to the lights and the store.' : n ? 'It is dead. A lithium cell can wake it.' : 'It is dead. It needs a lithium cell. You have none.', e: st.power ? 'Take the cell out' : n ? 'Insert a lithium cell' : null, go: () => { if (st.power) { st.power = 0; G.gain({ lithium: 1 }); s.cell.visible = false; G.snd.play('switch'); return; } G.pl.inv.lithium--; st.power = 1; s.cell.visible = true; say('buswake'); G.snd.play('switch'); G.fx.sparks(world(s, s.slot), 24, V3(0, 0, 0)); G.note('The power is back', 'The door of the store opens.', 'good'); } });
    if (!st.power) L_.push({ p: world(s, L(s.store.p)), r: .9, max: 2.2, t: 'Store', s: 'The door is locked. It needs power.' }); if (!st.hatch) L_.push({ p: world(s, L(s.hatch.p)), r: .9, max: 2.4, t: 'Jammed hatch', s: G.pl.tools.cutter ? 'Cut the three clamps with the plasma cutter.' : 'You need a plasma cutter for the three clamps.' }); return L_; };
};
const lampOff = () => { for (const w of [G.mats.wreck, G.mats.wreckOut]) w.lamp.color.setScalar(.03); };
// Outside a wreck that stands between the player and the airlock: first out to its nearest free side, then along that side.
const around = (s, H, p) => {
  const h = G.pl.homePt(), d = h.clone().sub(p), D = d.length(); if (p.distanceTo(s.g.position) > s.r + 6 || !H.ray(p, d.divideScalar(D || 1), D)) return null; let b = null, bl = 1e9; const lo = V3(1e9, 1e9, 1e9), hi = V3(-1e9, -1e9, -1e9); for (const c of H.cells.values()) for (const k of 'xyz') { lo[k] = Math.min(lo[k], c[k] * CELL - 3.6); hi[k] = Math.max(hi[k], c[k] * CELL + 3.6); } lo.add(H.off); hi.add(H.off);
  if (p.y >= hi.y - .4 || p.y <= lo.y + .4 || p.z >= hi.z - .4 || p.z <= lo.z + .4) return V3(p.x + Math.sign(h.x - p.x) * 5, p.y, p.z);
  for (const [k, e, f] of [['y', hi.y, 1], ['y', lo.y, -1], ['z', hi.z, 1], ['z', lo.z, -1]]) { const l = Math.abs(e - p[k]), n = V3(); n[k] = f; if (l < bl && !H.ray(p, n, l)) { bl = l; b = p.clone(); b[k] = e + f; } } return b;
};
// The way out of a wreck, for the suit's return (hold H): from room to room to the nearest torn wall. It gives the next point to fly to, or null when the player is outside.
World.prototype.wayOut = function (p) {
  const s = this.site, H = s?.hull; if (!H) return null; const o = H.off, at = q => H.cells.get(key(...q)), l = [p.x - o.x, p.y - o.y, p.z - o.z], c0 = at(l.map(v => Math.round(v / CELL))); if (!c0?.torn || ['x', 'y', 'z'].some((k, i) => Math.abs(l[i] - c0[k] * CELL) > 2.25)) return around(s, H, p);
  const shut = (c, d) => [s.hatch, s.store].some(D => D && !D.box.off && D.p.distanceToSquared(V3(c.x * CELL, c.y * CELL, c.z * CELL).addScaledVector(faceN[d], 2.2)) < .01), Q_ = [[c0, -1]], seen = new Set([c0]); let go = -1;
  for (const [c, first] of Q_) { const t = Object.keys(c.torn)[0]; if (t != null) { go = first < 0 ? +t : first; break; } for (let d = 0; d < 6; d++) { const D = DIRS[d], n = at([c.x + D[0], c.y + D[1], c.z + D[2]]); if (n?.torn && !seen.has(n) && !shut(c, d)) { seen.add(n); Q_.push([n, first < 0 ? d : first]); } } } if (go < 0) return null;
  const N = faceN[go], q = V3(l[0] - c0.x * CELL, l[1] - c0.y * CELL, l[2] - c0.z * CELL), k = q.dot(N), off = q.addScaledVector(N, -k).length(); return V3(c0.x * CELL, c0.y * CELL, c0.z * CELL).addScaledVector(N, off > .55 ? Math.min(k, 1) : 4.4).add(o); };
// Joins models that share geometry, each with its own matrix, into one mesh per material.
const join = (list, mats) => M.bake(list, mats, true);

// ------------------------------------------------------------------ a place starts from its plan
let cur = null; // the place that is near, so that a new game can clean up after it
function start(s, type) { cur = s; stays(s); s.plan ||= plan(type); s.st = s.plan.st ? JSON.parse(JSON.stringify(s.plan.st)) : { cut: [], open: [] }; s.free = []; s.gone = () => { for (const f of s.free) f(); if (s.hose) unhook(s, ''); s.free = []; }; return rng(s.plan.seed); }
export function plan(type, seed = (R() * 1e6 | 0) + 1) {
  const r = rng(seed + 77), I = SITES[type], p = { type, seed }; if (!I.from) { delete p.seed; return p; } const say = (a, b) => { p.d = a + ' ' + b; };
  if (type === 'spin') { const D = X.spin.w; p.w = (D[0] + r() * (D[1] - D[0])) * (r() < .5 ? -1 : 1); say(`It turns once in ${(TAU / Math.abs(p.w)).toFixed(0)} seconds.`, 'Stop it before you touch it. Reaction wheels, lithium, avionics.'); }
  if (type === 'plane') { p.n = 2 + (r() * 2 | 0); say(`${p.n === 2 ? 'Two' : 'Three'} cargo pallets, and heat tiles.`, 'Open the bay with the hand crank.'); }
  if (type === 'depot') { const D = X.depot.kg; p.kg = Math.round((D[0] + r() * (D[1] - D[0])) / 5) * 5; say(`About ${Math.round(p.kg / 10) * 10} kg of propellant.`, 'Vent the pressure, then connect the hose.'); }
  if (type === 'derelict') say(`${derelictPlan(seed).C.length} dark rooms, one of them locked.`, 'Bring the cutter and a lithium cell.'); if (type === 'radar') say('Thermoelectric modules and avionics.', 'Its reactor is radioactive. Go to the far end first.'); if (type === 'ice' || type === 'stage') say(type === 'ice' ? 'Much ice, and drill cores.' : 'It is full of ice.', 'Sunlight makes jets of vapor. Work on the dark side.'); return p; }
// Which kinds can come now. At Earth the ice is in a burst rocket stage.
const FIRST = ['module', 'rock', 'sat', 'rock'], fits = k => (k !== 'ice' || G.st.W.ice >= 1.2) && (k !== 'stage' || G.st.W.ice < 1.2) && (k !== 'depot' || G.st.has('thruster') || Q.n > 14);
export const open = () => Object.keys(SITES).filter(k => SITES[k].from && SITES[k].from <= Q.n && World.make[k] && fits(k));
World.next = W => {
  G = W.g; if (!Q) return null; let k; if (Q.n < FIRST.length) k = FIRST[Q.n]; else { if (!Q.bag.length) { const L = open().sort((a, b) => (Q.seen[a] || 0) - (Q.seen[b] || 0) || R() - .5), B = ['rock', 'module', 'sat', 'rock', ...L.slice(0, 3)]; for (let i = B.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [B[i], B[j]] = [B[j], B[i]]; } if (L.length && !Object.keys(Q.seen).some(q => SITES[q]?.from)) { B.splice(B.indexOf(L[0]), 1); B.unshift(L[0]); } if (B[0] === Q.last && B.length > 1) B.push(B.shift()); Q.bag = B; } k = Q.bag.shift(); }
  return plan(k); };
World.list = (W, n) => { // contacts: always a boulder and a wreck, then a mix of what is open
  G = W.g; if (!Q || !G.st) return null; const L = open(), used = new Set(), out = []; const add = k => { const r = .25 + R() * .75, p = plan(k); used.add(k); out.push({ ...p, r, a: R() * TAU, kg: Math.round(8 + r * 22), up: Math.round((R() - .35) * 14) }); }; add('rock'); add(R() < .6 ? 'module' : 'sat'); while (out.length < n) { const F = L.filter(k => !used.has(k)); add(F.length && (R() < .72 || out.length === 2) ? F[R() * F.length | 0] : ['rock', 'module', 'sat'][R() * 3 | 0]); } return out; };

// ------------------------------------------------------------------ the system
SYS.push({
  id: 'places',
  reset(g, sv) {
    G = g; cur?.gone?.(); cur = null; lampOff(); Q = g.places = { n: sv?.n ?? (g.time > 60 ? Math.min(12, Math.floor(g.time / 560)) : 0), bag: [...(sv?.bag || [])].filter(k => SITES[k]), seen: { ...sv?.seen }, last: sv?.last }; loadRecord(g, sv?.rec, !!sv); mods(g);
    const o = sv?.site; if (o && World.make[o.type] && SITES[o.type]?.from) { const s = g.world.makeSite(o.type, false, { ...o.plan, st: o.st }); s.g.position.set(...o.p); s.hold = !!o.hold; s.age = 5; s.v = 0; s.had = 1; if (s.hull) s.hull.off.copy(s.g.position).add(s.hc); }
  },
  save(g) { const s = g.world.site, o = { n: Q.n, bag: Q.bag, seen: Q.seen, last: Q.last, rec: recordOf() }; if (s?.st && s.plan && !s.leave) { const { st, ...p } = s.plan; o.site = { type: s.type, plan: p, p: s.g.position.toArray().map(v => +v.toFixed(2)), hold: s.hold ? 1 : 0, st: { ...s.st, open: [...new Set([...s.st.open, ...s.crates.filter(c => c.open && c.id != null).map(c => c.id)])] } }; } return o; },
  update(g, dt, t) {
    const s = g.world.site; mods(g); if (s && !s.had) { s.had = 1; Q.n++; Q.seen[s.type] = Q.n; Q.last = s.type; if (!s.st) old(s); }
    if (s && !s.met && away(s) < s.r + 7) { s.met = 1; met('s:' + s.type); }
    if (s) { tickRare(s, dt); if (s.crates.length) for (const c of s.crates) if (c.open && c.id != null && s.st && !s.st.open.includes(c.id)) s.st.open.push(c.id); s.tick?.(dt, t); if (s.hose) tickHose(s, dt, t); } seeSights(dt, t);
    if (g.pl.ups.lining) for (const e of g.st.eqs) if (e.type === 'furnace' && e.run) g.st.heat = (g.st.heat || 0) - X.lining;
  },
  frame(g, dt, t) { const s = g.world.site; if (g.ui?.panel !== 'pause') s?.anim?.(dt, t); slip(dt); },
  near(g) { const s = g.world.site, L = s?.close?.() || []; if (!s) return L; if (s.rare?.w) L.push({ p: s.rare.w, r: .4, max: 3, t: FINDS.find(f => f.id === s.rare.id).n, s: 'A rare find', e: 'Take', top: 1, go: () => takeRare(s) });
    if (s.hose && !s.hose.to) { let b = null, bd = 6; for (const q of ports()) { const d = q.p.distanceTo(g.pl.p); if (d < bd) { bd = d; b = q; } } if (b) L.push({ p: b.p, r: b.r, max: 5, top: 1, t: b.n, s: g.st.prop >= g.st.propCap - .5 ? `Your tanks are full: ${g.st.propCap} kg.` : 'The hose fits here.', e: g.st.prop >= g.st.propCap - .5 ? null : 'Connect the hose', go: () => { s.hose.to = b.p.clone().addScaledVector(g.pl.p.clone().sub(b.p).normalize(), .55); say('hosefit'); g.snd.play('duct'); g.note('Propellant flows', `${s.st.kg.toFixed(0)} kg are in the depot.`, 'good'); } }); } return L; },
  warn(g) { return g.world.site?.hint?.() || []; },
  lights(g) { const L = []; g.world.site?.lit?.(L); return L; },
  mark(g) { const s = g.world.site, h = s?.hose, o = {}; if (h?.to) o.hose = [h.to, `Propellant ${g.st.prop.toFixed(0)} of ${g.st.propCap} kg`]; if (h && !h.to) { let b = null, bd = 1e9; for (const q of ports()) { const d = q.p.distanceTo(g.pl.p); if (d < bd) { bd = d; b = q; } } if (b && bd > 5) o.hose = [b.p, `Hose to ${b.n.toLowerCase()} ${bd.toFixed(0)} m`]; } for (const q of s?.out || []) { const d = q.p.distanceTo(g.pl.p); if (d > 4) o.pallet = [q.p, `Cargo pallet ${d.toFixed(0)} m`]; } return o; },
  gain(g, o, can) { for (const k in o) if (o[k] > 0) met('i:' + k, o[k]); },
  noSleep(g) { return g.world.site?.hose ? 'The hose is connected.' : ''; },
});
// Dead modules and boulders can hold a rare find too.
const old = s => {
  if (s.type !== 'module' && s.type !== 'rock') return; const q = { g: s.g, st: s.st0 = {} }; let p;
  if (s.type === 'rock') { if (R() > X.rareOld / 2 || foundIds(G).includes('slice')) return; q.st.find = 'slice'; p = V3(R() - .5, R() - .5, R() - .5).normalize(); p.multiplyScalar(s.rad(p) + .3); } else { const c = s.crates[0]; p = c ? c.p.clone().add(V3(.3, .5, .2)) : V3(); }
  rare(q, p, R, X.rareOld); s.rare = q.rare; };
const mods = g => { const U = g.pl.ups, m = g.st.mod; m.smelt = U.lining ? X.smelt : 1; m.rtg = U.rtg2 ? X.rtg : 1; };

// ------------------------------------------------------------------ machines
MACH.furnace = { gen: (S, e) => { e.back = G?.st === S && G.pl?.ups.recover && e.run ? X.recover : 0; if (e.back) S.heat = (S.heat || 0) - e.back; return e.back; } };
MACH.flywheel = {
  init(e) { e.st = {}; },
  anim(S, e, dt) { const k = S.bat / Math.max(S.batCap, .01); e.w = damp(e.w ?? k, k, 1.5, dt); e.p.rotor.rotation.z -= dt * (e.hp > 0 ? .4 + e.w * 34 : 0); },
  screen(S, e, d) { const { W, H, T, col } = d, k = S.bat / Math.max(S.batCap, .01); T(e.hp <= 0 ? 'Stopped' : Math.round(k * 240) * 100 + ' rpm', W / 2, H * .52, H * .46, e.hp <= 0 || k < .15 ? col.rd : col.ok, 'center', 700); },
  use(g, e, r) { return { s: e.hp <= 0 ? r.s : `All batteries: ${(g.st.bat * .153).toFixed(2)} of ${(g.st.batCap * .153).toFixed(2)} kWh` }; },
};
// Pictures for the navigation console and the record.
export const SITE_ICON = { spin: m => M.spinner(m, 0).mesh, radar: m => M.radar(m, 0).mesh, plane: m => { const o = M.plane(m, 0); o.parts.doors[0].rotation.z = -1.9; o.parts.doors[1].rotation.z = 1.9; return o.mesh; }, depot: m => M.depot(m, 0).mesh, ice: m => M.fragment(m, 42).mesh, stage: m => M.stage(m, 0).mesh,
  derelict: m => { const g = new THREE.Group(), H = new Hull(g, m, m), P = derelictPlan(12); for (const c of P.C) H.cells.set(key(c.x, c.y, c.z), c); H.rebuild(); for (const c of P.C) { const b = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.6, 4.6)); b.position.set(c.x * CELL, c.y * CELL, c.z * CELL); b.material.visible = false; g.add(b); } H.g.traverse(o => { if (o.isInstancedMesh) o.visible = o.count > 0; }); return g; } };
