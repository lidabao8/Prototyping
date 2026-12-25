// Everything outside the station: drifting debris, wrecks, boulders, and debris showers.
import * as THREE from 'three';
import { CELL, DRIFT, CAN_LOOT, CRATE_LOOT, SITES, pick, BUILDS, ITEMS } from './data.js';
import { V3 } from './geo.js';
import { prop, boulder, oreNode, wreckNode, satBody } from './props.js';
import { Hull, DIRS, faceN, faceX, faceY, pressurized, key } from './station.js';
import { buildEquip } from './equip.js';
import { SYS } from './machines.js';
import { room } from './cells.js';
const R = () => Math.random(), cl = THREE.MathUtils.clamp;
export class World {
  constructor(game) { this.g = game; this.items = []; this.site = null; this.nextSite = 250; this.spawnT = 0; this.leakT = 420; this.showerT = 900; this.shower = null; this.quiet = false; this.contacts = []; this.contactT = 0; this.pool = {}; this.seedN = R() * 1000; for (let i = 0; i < 34; i++) this.spawn(-80 + i * 4.2); }
  extent() { let x = 4, y = 4; for (const c of this.g.st.cells.values()) { x = Math.max(x, c.x * CELL + 2.2); y = Math.max(y, Math.abs(c.y) * CELL + 2.2); } for (const e of this.g.st.eqs) if (e.kind === 'ext' && DIRS[e.dir][0] > 0) x = Math.max(x, e.cell.x * CELL + 2.2 + BUILDS[e.type].reach * CELL); return { x, y }; }
  spawn(z = -88, kind = null) {
    const W = this.g.st.W, k = kind || pick(W.table ||= [...DRIFT.map(d => [d[0] * (W.drift[d[1]] ?? 1), d[1]]), ...W.own])[1], v = (R() * 3) | 0; const m = prop(k, this.g.mats.ext, v), a = R() * 6.28, r = 3 + Math.sqrt(R()) * 17; m.traverse(o => { o.castShadow = o.isMesh && o.castShadow; });
    const p = V3(5 + Math.cos(a) * r, Math.sin(a) * r, z); if (Math.abs(z) < 14 && r < 11) p.x += 13; m.position.copy(p); m.rotation.set(R() * 6, R() * 6, R() * 6); const s = k === 'can' ? 1.05 : 1.15; m.scale.setScalar(s); this.g.scene.add(m);
    this.items.push({ k, m, p: m.position, v: V3((R() - .5) * .16, (R() - .5) * .16, 2.1 + R() * 1.1), b: 2.1 + R() * 1.1, ax: V3(R() - .5, R() - .5, R() - .5).normalize(), w: .15 + R() * .7, r: .42 }); }
  drop(it) { this.g.scene.remove(it.m); it.m.traverse(o => o.geometry?.dispose()); const i = this.items.indexOf(it); if (i >= 0) this.items.splice(i, 1); it.gone = 1; }
  name(k) { return World.names[k] || ITEMS[k].n; }
  loot(it) { return it.loot ? { ...it.loot } : it.k === 'can' ? pick(CAN_LOOT)[1] : World.loot[it.k]?.() || { [it.k]: 1 }; }
  update(dt, t) {
    const G = this.g, S = G.st, P = G.pl; this.spawnT -= dt; if (this.spawnT <= 0 && this.items.length < 58 && !this.quiet) { this.spawnT = 1.15 + R() * .9; this.spawn(); }
    const nets = S.eqs.filter(e => e.type === 'net' && e.hp > 0 && e.dep > .6);
    for (const it of [...this.items]) {
      if (it.net) { it.p.lerp(it.net, 1 - Math.exp(-dt * 4)); it.m.scale.multiplyScalar(1 - dt * .6); if ((it.nt -= dt) < 0) this.drop(it); continue; }
      if (!it.hooked && !it.pull) { it.v.z += (it.b - it.v.z) * dt * .5; it.v.x *= 1 - dt * .05; it.v.y *= 1 - dt * .05; }
      if (it.pull) { const d = P.eye().addScaledVector(P.dir(), .35).add(V3(0, -.25, 0)).sub(it.p), L = d.length(); it.pull += dt * 26; it.p.addScaledVector(d.normalize(), Math.min(L, it.pull * dt)); it.m.scale.multiplyScalar(1 - dt * 3.4); if (L < .3 || it.m.scale.x < .1) { G.gain(it.loot || this.loot(it), it.k === 'can'); this.drop(it); } it.m.rotateOnAxis(it.ax, dt * 5); continue; }
      it.p.addScaledVector(it.v, dt); it.m.rotateOnAxis(it.ax, it.w * dt); if (Math.abs(it.p.z) < 60) { if (S.push(it.p, it.r, it.v) > .01) { it.sl ||= R() * 6.28; it.v.x += Math.cos(it.sl) * dt * 4; it.v.y += Math.sin(it.sl) * dt * 4; } /* debris slides off the hull */ if (this.site?.hull) this.site.hull.push(it.p, it.r, it.v); }
      for (const e of nets) { if (e.st.n >= 14 || it.hooked || it.claim) continue; const c = e.nc ||= e.pos.clone().addScaledVector(e.fwd, 2.6), d = it.p.distanceTo(c), front = -e.fwd.z > .5, rr = front ? 6.5 : 3.6; if (d < rr) { it.v.addScaledVector(c.clone().sub(it.p).normalize(), dt * 5 * (1 - d / rr + .25)); if (d < 1.55) { const L = this.loot(it); for (const k in L) e.st.inv[k] = (e.st.inv[k] || 0) + L[k]; e.st.n++; it.net = c.clone().add(V3((R() - .5) * 1.4, (R() - .5) * 1.4, (R() - .5))); it.nt = 9999; (e.vis ||= []).push(it); if (e.vis.length > 9) { const o = e.vis.shift(); o.nt = 0; } it.m.scale.setScalar(.8); it.net.add(V3()); G.snd.play('net', 1, c); break; } } }
      if (it.p.z > 78 || it.p.lengthSq() > 160 * 160) { if (G.hands.gr.it !== it) this.drop(it); }
      if (it.net) it.m.scale.setScalar(.82);
    }
    for (const it of this.items) if (it.net) { it.m.scale.setScalar(.82); it.nt = it.nt === 0 ? 0 : 9999; }
    this.updSite(dt, t); this.events(dt, t);
  }
  // --- wrecks and boulders
  makeSite(type, near = false, plan = null) {
    const G = this.g, M = G.mats, s = { type, g: new THREE.Group(), nodes: [], crates: [], r: SITES[type].r, hold: false, plan, seed: (this.seedN += 7.3) }; const node = (kind, p, n, y, mesh, r = .6) => { mesh.position.copy(p); mesh.quaternion.setFromUnitVectors(V3(0, 1, 0), n); s.g.add(mesh); s.nodes.push({ kind, p: p.clone().addScaledVector(n, .2), n, r, hp: 1, y, m: mesh }); };
    if (type === 'rock') { const { mesh, rad } = boulder(M.ext, s.seed, 6.2, G.st.W.stone); s.g.add(mesh); s.rad = rad; const ks = G.st.W.rock || ['iron', 'iron', 'iron', 'iron', 'silica', 'silica', 'silica', 'silica', 'ice', 'ice', 'ice', 'core', 'core', 'core']; ks.forEach((k, i) => { const y = 1 - (i + .5) / ks.length * 2, a = i * 2.4 + s.seed, q = Math.sqrt(1 - y * y), d = V3(Math.cos(a) * q, y, Math.sin(a) * q); node(k, d.clone().multiplyScalar(rad(d) - .12), d, 2 + (R() * 2 | 0), oreNode(M.ext, k, i + 1), .75); }); }
    if (type === 'module') {
      const H = s.hull = new Hull(s.g, M.wreck, M.wreckOut), L = 2 + (R() * 2 | 0); for (let i = 0; i < L; i++) { const c = { x: 0, y: 0, z: i, type: 'module', torn: {} }; if (i === 0) c.torn[5] = 1; if (i === L - 1) { c.torn[R() < .5 ? 0 : 2] = 1; } if (R() < .5) c.torn[1] = 1; H.cells.set(key(0, 0, i), c); } if (R() < .6) H.cells.set(key(0, 1, 0), { x: 0, y: 1, z: 0, type: 'truss' }); H.rebuild(); s.hc = V3(0, 0, -(L - 1) * CELL / 2); H.g.position.copy(s.hc);
      const cs = [...H.cells.values()].filter(c => c.type === 'module'); cs.forEach(c => { for (let i = 0; i < 2; i++) { const m = prop('crate', M.ext); m.position.set((R() - .5) * 2.2, (R() - .5) * 2.2, c.z * CELL + (R() - .5) * 2).add(s.hc); m.rotation.set(R() * 6, R() * 6, R() * 6); s.g.add(m); s.crates.push({ m, p: m.position, ax: V3(R() - .5, R() - .5, R() - .5).normalize() }); }
        for (let i = 0; i < 3; i++) { const d = [0, 1, 2, 3, 4, 5][R() * 6 | 0]; if (c.torn[d] || H.nb(c, d)) continue; const inn = R() < .5, k = ['titanium', 'chip', 'lithium'][R() * 3 | 0]; const p = H.center(c).addScaledVector(faceN[d], inn ? 1.88 : 2.2).addScaledVector(faceX(d), (R() - .5) * 2.2).addScaledVector(faceY(d), (R() - .5) * 2.2).add(s.hc); node(k, p, faceN[d].clone().multiplyScalar(inn ? -1 : 1), k === 'titanium' ? 2 : 1, wreckNode(M.ext, k), .8); } });
    }
    if (type === 'sat') { const b = satBody(M.ext); s.g.add(b); s.box = V3(1.4, 1.4, 2.2); for (const d of [0, 1]) { if (d === 1 && R() < .5) continue; const w = buildEquip('solar'), p = w.userData.p; w.position.copy(faceN[d]).multiplyScalar(1.3); w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(faceX(d), faceY(d), faceN[d])); let y = 0, z = .92; const cut = d ? 8 : 5 + (R() * 3 | 0); p.leaves.forEach((o, i) => { const a = (i % 2 ? -1 : 1) * (.05 + (i > cut - 3 ? .4 : 0)); o.position.set(0, y, z); o.rotation.x = a; o.visible = i < cut; y -= Math.sin(a) * .9; z += Math.cos(a) * .9; }); p.boom.scale.z = 4; p.rot.rotation.z = .5; s.g.add(w); } const dh = buildEquip('dish'); dh.position.set(0, 0, 2.5); s.g.add(dh);
      [['lithium', 1], ['lithium', 0], ['chip', 2], ['chip', 3], ['chip', 1], ['titanium', 2], ['titanium', 3], ['titanium', 0]].forEach(([k, d], i) => { const p = faceN[d].clone().multiplyScalar(1.3).add(V3(0, 0, (i % 3 - 1) * 1.35)).addScaledVector(faceX(d), i % 2 ? .4 : -.4); node(k, p, faceN[d].clone(), k === 'titanium' ? 2 : 1, wreckNode(M.ext, k), .8); }); }
    World.make[type]?.(this, s, node);
    const e = this.extent(); s.g.position.set(e.x + (s.half ? Math.max(s.half + 9, s.r + 7) : s.r + 9), (R() - .5) * 6, near ? -70 : -150); s.g.rotation.set(0, 0, 0); G.scene.add(s.g); this.site = s; s.age = 0; return s;
  }
  dropSite() { const s = this.site; if (!s) return; s.gone?.(); this.g.scene.remove(s.g); this.site = null; this.nextSite = 200 + R() * 120; }
  updSite(dt) {
    const s = this.site, G = this.g; if (!s) { if (this.quiet) return; if ((this.nextSite -= dt) < 0) { if (!this.bag?.length) this.bag = this.bag || G.known.iron ? Object.entries(G.st.W.sites).flatMap(([k, n]) => Array(Math.ceil(n / 2)).fill(k)).sort(() => R() - .5) : ['module', 'rock', 'sat', 'rock'] /* a new player gets each kind early, and no kind stays away for long */; const k = World.next?.(this) || this.bag.shift(); this.makeSite(k.type || k, false, k.type ? k : null); G.note(SITES[this.site.type].n + ' approaching', this.site.plan?.d || 'It passes the airlock side in about a minute.', 'info'); G.snd.play('warn'); } return; }
    s.age += dt; const z = s.g.position.z; let v = Math.abs(z) > 26 ? 2.6 : .30; if (s.hold && z > -2) v = 0; if (s.stay?.() && z > -2) v = 0; if (s.leave) v = 6; s.v = THREE.MathUtils.damp(s.v ?? v, v, .8, dt); s.g.position.z += s.v * dt; if (s.hull) s.hull.off.copy(s.g.position).add(s.hc);
    for (const c of s.crates) { if (!c.open) c.m.rotateOnAxis(c.ax, dt * .1); } if (z > 130) this.dropSite(); }
  pushSite(p, r, v) { const s = this.site; if (!s) return 0; if (s.sdf) return s.push(p, r, v); if (s.hull) return s.hull.push(p, r, v); const q = p.clone().sub(s.g.position); if (s.rad) { const L = q.length(); if (L > 14 || L < .01) return 0; const n = q.divideScalar(L), h = s.rad(n) + r; if (L < h) { p.addScaledVector(n, h - L); const k = v.dot(n); if (k < 0) { v.addScaledVector(n, -k * 1.05); return -k; } } return 0; }
    const b = s.box, c = V3(cl(q.x, -b.x, b.x), cl(q.y, -b.y, b.y), cl(q.z, -b.z, b.z)), d = q.clone().sub(c), L = d.length(); if (L < r) { const n = L > 1e-4 ? d.divideScalar(L) : V3(0, 1, 0); p.addScaledVector(n, r - L); const k = v.dot(n); if (k < 0) { v.addScaledVector(n, -k); return -k; } } return 0; }
  raySite(o, d, max) { const s = this.site; if (!s) return null; if (s.sdf) return s.ray(o, d, max); if (s.hull) { const h = s.hull.ray(o, d, max); return h && { t: h.t, p: h.p, n: h.n }; } const p = o.clone(); for (let t = 0; t < max;) { p.copy(o).addScaledVector(d, t); const q = p.clone().sub(s.g.position), L = q.length(); let h; if (s.rad) { if (L > 16) h = L - 13; else h = (L - s.rad(q.divideScalar(L || 1))) * .5; } else { const b = s.box; h = Math.hypot(Math.max(Math.abs(q.x) - b.x, 0), Math.max(Math.abs(q.y) - b.y, 0), Math.max(Math.abs(q.z) - b.z, 0)); } if (h < .04) return { t, p, n: p.clone().sub(s.g.position).normalize() }; t += Math.max(h, .04); } return null; }
  // --- navigation
  refresh() { const n = 3 + (this.g.st.has('dish') ? 3 : 0); this.contacts = World.list?.(this, n) || Array.from({ length: n }, () => { const type = pick(Object.entries(this.g.st.W.sites).map(q => [q[1], q[0]]))[1], r = .25 + R() * .75; return { type, r, a: R() * 6.28, kg: Math.round(8 + r * 22), up: Math.round((R() - .35) * 14) }; }); this.g.st.contacts = this.contacts; this.contactT = 400; }
  // --- impacts
  events(dt, t) {
    const G = this.g, S = G.st; if (this.quiet) { this.shower = null; return; } // quiet: the station has left the debris
    if ((this.contactT -= dt) < 0) this.refresh();
    if ((this.leakT -= dt * G.M.ev) < 0) { this.leakT = 260 + R() * 260; this.impact(false); }
    this.showerT -= dt * (this.showerT > 120 ? G.M.ev : 1); const lead = S.has('dish') ? 110 : 60; if (!this.shower && this.showerT < lead) { this.shower = { warned: 1, t: 0, n: Math.min(2 + S.n * .4 | 0, 7), next: 1 }; G.note('Debris shower in ' + lead + ' seconds', 'Get inside. Keep hull patches ready.', 'bad'); G.snd.play('alarm_debris'); }
    if (this.shower && this.showerT < 0) { const h = this.shower; h.t += dt; G.shake = Math.max(G.shake, .05); for (let i = 0; i < 4; i++) if (R() < .5) { const p = V3((R() - .5) * 70, (R() - .5) * 50, -160); G.fx.add(p, V3((R() - .5) * 6, (R() - .5) * 6, 260 + R() * 160), [7, 6.2, 5], 0, .07 + R() * .08, 1.1, .035); } if ((h.next -= dt) < 0) { h.next = 15 / h.n * (.5 + R()); this.impact(true); } const amb = S.ambient(G.pl.p); if (amb < .1 && R() < dt * .13) { G.hurt(24, 'Hit by debris'); G.fx.sparks(G.pl.eye().addScaledVector(G.pl.dir(), .8), 14, V3(0, 0, 1)); } if (h.t > 18) { this.shower = null; G.stats.showers = (G.stats.showers || 0) + 1; this.showerT = 520 + R() * 300; G.note('Shower passed', 'Check the hull and the equipment for damage.', 'info'); } }
  }
  impact(big) {
    const G = this.g, S = G.st, fs = []; for (const c of S.cells.values()) for (let d = 0; d < 6; d++) { if (S.nb(c, d) || (c.type === 'airlock')) continue; const e = S.extAt(c, d), w = d === 5 ? 5 : d === 4 ? .5 : 1.4; if (e) fs.push([w, c, d, e]); else if (pressurized(c)) fs.push([w * room(c).hit, c, d, null]); } if (!fs.length) return; const [, c, d, e] = pick(fs), u = (R() - .5) * 2.6, v = (R() - .5) * 2.6, p = S.center(c).addScaledVector(faceN[d], e ? 3 : 2.25).addScaledVector(faceX(d), u).addScaledVector(faceY(d), v);
    const L = S.eqs.find(q => q.type === 'laser' && q.run && q.st.cd <= G.time); if (L && R() < .8) { L.st.cd = G.time + 2.2; const f = p.clone().add(V3((R() - .5) * 20, 6 + R() * 10, -40)); L.st.tgt = f; L.st.fire = .45; G.fx.burst(f, 26, V3(0, 0, 1), 6, 1.5, [9, 5, 3], 0, .05, .8, .03); G.snd.play('laser', 1, L.pos); return; }
    const near = G.pl.p.distanceTo(p); G.shake = Math.max(G.shake, cl(1.1 - near / 28, .15, .8)); G.snd.play('hit', .8 + R() * .5, p); G.fx.burst(p, 34, faceN[d], 7, 1, [16, 9, 4], 0, .012, .9, .03); G.fx.puff(p, 12, faceN[d], 3);
    if (e || !(c.shield?.[d])) for (const y of SYS) y.impact?.(G, c, d, big, e);
    if (e) { e.hp = Math.max(0, e.hp - (big ? .6 : .34)); if (e.hp <= 0) G.note(BUILDS[e.type].n + ' damaged', 'Repair it with the constructor.', 'bad'); return; } if (c.shield?.[d] && R() < .88) return; if (!big && R() < (room(c).soft || 0)) return; // fabric layers stop small debris
   
    if (S.leaks.length > Math.min(1 + S.n * .35, 4)) return; const free = [0, 1, 2, 3].filter(s => !S.eqs.some(q => q.kind === 'rack' && q.cell === c && q.dir === d && q.slot === s) && !S.hung?.(c, d, s)); let uu = u * .5, vv = v * .5; if (c.win?.[d]) { uu = 1.5; vv = 1.4; } else if (free.length) { const s = free[R() * free.length | 0]; uu = (s & 1 ? .82 : -.82) + (R() - .5) * .8; vv = (s & 2 ? .82 : -.82) + (R() - .5) * .8; } else { uu = 0; vv = 1.72; }
    const shut = (a, b) => { const q = S.center(c).addScaledVector(faceN[d], 1.42).addScaledVector(faceX(d), a).addScaledVector(faceY(d), b), k = q.clone(); S.push(q, .2, null); return q.distanceTo(k) > .02; }; // a player must be able to see the hole and reach it
    for (let i = 0; i < 24 && shut(uu, vv); i++) { if (c.win?.[d]) { uu = R() < .5 ? 1.5 : -1.5; vv = (R() - .5) * 2.8; } else { uu = (R() - .5) * 3; vv = (R() - .5) * 3; } }
    const l = S.puncture(c, d, uu, vv, big ? 1.3 : .9); if (l) { G.fx.puff(l.pos, 26, faceN[d].clone().negate(), 3.4, 1.4); G.note('Hull puncture', 'Air is escaping. Find the jet of vapor and patch it.', 'bad'); G.snd.play('alarm_leak'); }
  }
}
// Other modules add kinds of wreck here: World.make.NAME = (world, s, node) => { fill s.g, s.hull or s.rad or s.box, s.nodes, s.crates }
World.make = {};
// Kinds of debris that hold more than one item: World.loot.NAME = () => ({ item: count }). worlds.js fills it. World.names: their names in the prompts.
World.loot = {}; World.names = { can: 'Canister' };
// places.js: World.next(world) gives the next site that drifts past, World.list(world, n) the contacts in range. Both can carry a plan: { type, seed, d }.
