// Point defense: two rotary cannons that fold out and track small rocks, real rounds in flight, and debris with physics.
import * as T from 'three';
const V = () => new T.Vector3(), a = V(), b = V(), c = V(), d = V(), n0 = V(), hv = V(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), M = new T.Matrix4(), S = V(), X = V();
const MUZZLE = 420, RANGE = 480, RATE = 90, SMALL = 6.5, ROUNDS = 420, CHUNKS = 540, KINDS = 3, CAPC = 240, UNFOLD = 1.5, STAGES = [0.02, 0.17, 0.4, 0.74, 0.9];
const rnd = () => Math.random() - 0.5, ball = (o, s) => o.set(rnd(), rnd(), rnd()).normalize().multiplyScalar(s);
export const tough = r => r <= SMALL ? 2 + r * r * 0.35 : 17 * (r / SMALL) ** 1.35; // hits that a rock takes: 17 at 6.5 units, about 105 at 25, 270 at 50

export class Pdc {
  constructor(x, hits) {
    this.x = x; this.hits = hits; const { scene, field } = x; this.i = this.ci = 0;
    this.R = Array.from({ length: ROUNDS }, () => ({ l: 0, p: V(), v: V(), o: V() })); this.C = Array.from({ length: CHUNKS }, () => ({ l: 0, p: V(), v: V(), ax: V(), s: V(), q: new T.Quaternion(), near: [] }));
    this.G = x.ship.guns.map(g => ({ g, dir: V().set(0, 0, -1), aim: V(), err: V(), k: null, on: 0, t: 0, dep: 0, turn: 0, rate: 0, hot: 0 }));
    // Tracers: a quad between two points of the flight path, always turned to the camera
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position);
    this.aA = new T.InstancedBufferAttribute(new Float32Array(ROUNDS * 3), 3); this.aB = new T.InstancedBufferAttribute(new Float32Array(ROUNDS * 4), 4); g.setAttribute('A', this.aA); g.setAttribute('B', this.aB);
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 A;attribute vec4 B;varying vec2 v;varying float k;void main(){v=vec2(position.x*2.,position.y+.5);k=B.w;vec4 a=viewMatrix*vec4(A,1.),b=viewMatrix*vec4(B.xyz,1.);if(b.z>-.4&&a.z>-.4){gl_Position=vec4(2.,2.,2.,1.);return;}
        if(b.z>-.4)b=mix(a,b,(a.z+.4)/(a.z-b.z));if(a.z>-.4)a=mix(b,a,(b.z+.4)/(b.z-a.z));vec4 p=mix(a,b,v.y);vec3 s=normalize(cross(b.xyz-a.xyz+vec3(1e-4),p.xyz));p.xyz+=s*position.x*(.1-p.z*.0055);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;varying float k;void main(){float w=1.-v.x*v.x;float e=smoothstep(0.,.75,v.y)*smoothstep(1.,.96,v.y);vec3 c=mix(vec3(3.2,.85,.16),vec3(6.,4.,2.),w*w*v.y);gl_FragColor=vec4(c*w*w*e*k,1.);}` }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; scene.add(this.m);
    // Debris uses the rock material, so a piece looks like the rock that it came from
    this.D = Array.from({ length: KINDS }, (_, i) => { const m = field.chunkMesh([1, 3, 5][i], CAPC); scene.add(m); return m; });
    this.clear();
  }
  clear() { for (const r of this.R) r.l = 0; for (const k of this.C) k.l = 0; this.log = []; this.brk = []; this.level = 0; this.near = []; this.kills = 0; for (const g of this.G) { g.k = null; g.on = g.dep = g.rate = g.hot = g.t = 0; g.dir.set(0, 0, -1); g.err.set(0, 0, 0); g.g.pose(0, g.dir, 0, 0); } }
  get ready() { return this.G.some(g => g.dep >= 1); }
  state() { return this.G.flatMap(g => [g.dep, g.dir.x, g.dir.y, g.dir.z, g.turn % 6.2832]); }
  // Sounds and gas when a gun passes the next stage of the movement
  stages(g, was, now) {
    const { audio, fx, P } = this.x; STAGES.forEach((s, i) => { if ((was < s) === (now < s)) return; audio.servo(i, now < was); if (i > 0 || now < was) return;
      const out = X.set(g.g.s, 0, 0).applyQuaternion(P.q).clone(), o = g.g.pos.clone().applyQuaternion(P.q).add(P.p); for (let k = 0; k < 14; k++) { ball(hv, 2).addScaledVector(out, 1 + Math.random() * 2).add(P.v); fx.emit(o, hv, 0.2 + Math.random() * 0.3, 0.12, [0.16, 0.165, 0.18], { a: 0.12, grow: 0.9, stretch: 0 }); } });
  }
  // ---- aiming
  solve(k, o) { // where to point so that a round and the rock meet; null when out of range
    const { P } = this.x; a.copy(k.p).sub(o); b.copy(k.v).sub(P.v); const A = b.lengthSq() - MUZZLE * MUZZLE, B = 2 * a.dot(b), C = a.lengthSq(), D = B * B - 4 * A * C; if (D < 0) return null;
    const t = (-B - Math.sqrt(D)) / (2 * A); if (!(t > 0) || t * MUZZLE > RANGE * 1.1) return null; this.tof = t; return c.copy(a).addScaledVector(b, t);
  }
  blocked(o, k) { a.copy(k.p).sub(o); const L = a.length(); a.divideScalar(L); for (const q of this.near) { if (q === k || q.r <= SMALL) continue; b.copy(q.p).sub(o); const s = b.dot(a); if (s > 0 && s < L && b.lengthSq() - s * s < (q.r * 1.02) ** 2) return true; } return false; }
  // How important a rock is; the lowest number is first. It is the gap between the rock and the path that the ship is on now.
  // Rocks at the same gap (all rocks that will hit have gap 0) go by time. 99: not a target.
  threat(k) {
    const { P } = this.x; if (k.atk) return k.eta < 5.5 ? k.eta * 0.4 : 99; /* a rock that flies at the freighter comes first */ a.copy(k.p).sub(P.p); b.copy(P.v).sub(k.v); if (k.missile) { const L = a.length(); return k.lost || L > 300 ? 99 : L / Math.max(25, a.dot(b) / L); } const s = b.lengthSq(); if (s < 25) return a.length() < 60 + k.r ? a.length() / 10 : 99; const t = a.dot(b) / s; if (t < 0.05 || t > 7) return 99; const gap = Math.max(0, a.addScaledVector(b, -t).length() - k.r - 2.4); if (gap > (k.r > SMALL ? 9 : 26)) return 99;
    return gap + t * 0.8 + (k.r > SMALL && tough(k.r) - (k.dmg || 0) > t * RATE * 1.6 ? 12 : 0); // a large rock that cannot break in time waits
  }
  arc(g, dir) { return dir.x * g.g.s > (dir.z < 0 ? -0.17 : this.targets ? -0.14 : 0.1) && !(this.haul && dir.y < -0.6); }
  shoot(dt, all) {
    const { P, ship, fx, audio } = this.x, inv = Q.copy(P.q).invert().clone(), sp = P.v.length(), loose = 1 + 0.45 * (sp / 100) ** 2.4; let firing = 0;
    const list = all ? (this.targets || this.near.filter(k => k.r > 0.7)).filter(k => !k.gone).map(k => [this.threat(k), k]).filter(e => e[0] < 99).sort((p, q) => p[0] - q[0]) : []; const taken = new Set(this.G.map(g => g.k).filter(Boolean));
    for (const [n, g] of this.G.entries()) {
      const fit = this.health ? this.health[n] : 1, on = all && fit > 0.04, jam = fit < 0.5 && (this.x.field.T * 1.7 + n * 0.4) % 1 > 0.3 + fit; // a damaged gun is less exact, then it jams, then it stops
      // Fold out or in. The right gun starts a moment after the left one. The barrels stop before the gun folds.
      const was = g.dep, first = this.G[1 - n].dep, hold = on && n === 0 && g.dep === 0 && first < 0.1; if (on && !hold) g.dep = Math.min(1, g.dep + dt / UNFOLD); else if (!on && g.rate < 12 && g.dir.z < -0.97) g.dep = Math.max(0, g.dep - dt / UNFOLD * 1.15); if (was !== g.dep) this.stages(g, was, g.dep);
      const armed = on && g.dep >= 1; g.hot = Math.max(0, g.hot - dt); g.warm = Math.max(0, (g.warm || 0) - dt); const o = g.g.pos.clone().applyQuaternion(P.q).add(P.p); g.wait = (g.wait || 0) - dt; let k = g.k; const see = k => { const s = this.solve(k, o); return s && this.arc(g, d.copy(s).normalize().applyQuaternion(inv)) && !this.blocked(o, k); };
      if (k && (!armed || k.gone || this.threat(k) > 98 || !see(k))) { taken.delete(k); k = g.k = null; }
      // Change the target when another rock is clearly nearer to the path
      if (k && g.wait <= 0) { g.wait = 0.25; const now = this.threat(k), e = list.find(e => e[0] < now - 8 && !taken.has(e[1]) && see(e[1])); if (e) { taken.delete(k); k = g.k = null; } }
      if (!k && armed && list.length) {
        g.wait = 0.25; const e = list.find(e => !taken.has(e[1]) && see(e[1])) || list.find(e => see(e[1])); if (e) {
          k = g.k = e[1]; taken.add(k); g.on = 0; const L = k.p.distanceTo(o);
          // The first solution is wrong: too little lead against the motion of the rock, plus a random part
          ball(g.err, 1); a.copy(k.p).sub(o).normalize(); g.err.addScaledVector(a, -g.err.dot(a)).normalize(); b.copy(k.v).sub(P.v); b.addScaledVector(a, -b.dot(a)); if (b.length() > 1) g.err.addScaledVector(b.normalize(), -1.3).normalize(); g.err.multiplyScalar((k.r * 1.3 + 1.2 + L * 0.016) * (0.8 + Math.random() * 0.5) * (g.warm > 0 ? 0.45 : 1)); // a gun that already fires has a better first solution
        }
      }
      const want = d.set(0.02 * g.g.s, 0, -1); let far = 100;
      if (k) {
        const s = this.solve(k, o); far = s.length(); g.on += dt; // the crew sees the first rounds pass, then corrects. High speed makes this slow.
        if (g.on > this.tof * 0.7 + 0.12) g.err.multiplyScalar(Math.exp(-dt / (0.1 * loose))); want.copy(s).add(g.err).normalize().applyQuaternion(inv);
      }
      if (g.dir.angleTo(want) > 2) want.set(g.g.s, 0.05, 0).normalize(); // to turn from ahead to behind, go around the outside
      const an = g.dir.angleTo(want), mx = (k ? 11 : 2) * dt; if (an > 1e-4) g.dir.lerp(want, Math.min(1, mx / an)).normalize(); g.rate += ((k ? 58 : armed ? 16 : 0) - g.rate) * (1 - Math.exp(-dt * (k ? 7 : 3))); g.turn += g.rate * dt; g.g.pose(g.dep, g.dir, g.turn, g.hot);
      if (k && an < 0.05 + mx && far < RANGE && g.rate > 34 && !jam) {
        firing++; g.hot = 0.05; g.warm = 1; g.t -= dt; let q = 0; while (g.t <= 0 && q++ < 4) { g.t += 1 / RATE; const w = 0.0018 * loose * (1 + 2.5 * (1 - fit)); a.copy(g.dir).applyQuaternion(P.q); a.x += (rnd() + rnd()) * w; a.y += (rnd() + rnd()) * w; a.z += (rnd() + rnd()) * w; a.normalize(); const v = a.clone().multiplyScalar(MUZZLE).add(P.v), late = Math.min(dt, Math.max(0, -g.t)); g.g.muzzle(b).addScaledVector(P.v, -late); /* where the muzzle was when this round left */ this.log.push([this.x.field.T - late, b.clone(), v]); this.fire(b, v, late, dt); }
      } else g.t = 0;
    }
    while (this.log.length && this.log[0][0] < this.x.field.T - 13) this.log.shift(); while (this.brk.length && this.brk[0][0] < this.x.field.T - 13) this.brk.shift();
    this.level += (((this.firing = firing) ? 0.55 + firing * 0.16 : 0) - this.level) * (1 - Math.exp(-dt * 30)); audio.pdc(this.level);
  }
  // p: the muzzle at the moment of the shot, late: how long ago that was. The round then moves only by that time in this frame, so it leaves the barrel and not a point ahead of it.
  fire(p, v, late = 0, dt = 0) {
    const { P, fx } = this.x, r = this.R[this.i = (this.i + 1) % ROUNDS]; r.p.copy(p); r.o.copy(p); r.v.copy(v); r.l = 1.35; r.born = 0; r.late = late; r.fresh = true; r.k = this.i % 3 === 0 ? 1.3 : 0.6;
    if (Math.random() < 0.3) { a.copy(v).sub(P.v).normalize(); fx.emit(b.copy(p).addScaledVector(P.v, late - dt), hv.copy(a).multiplyScalar(9 + Math.random() * 7).add(P.v), 0.4, 0.2, [0.12, 0.11, 0.11], { a: 0.2, grow: 1.9, stretch: 0 }); }
  }
  // ---- rounds
  rounds(dt, live) {
    const { field, haz, fx, P } = this.x;
    for (const r of this.R) {
      if (r.l <= 0) continue; const h = r.fresh ? r.late : dt; r.fresh = false; if (h <= 0) continue; r.l -= h; r.born += h; r.o.copy(r.p); const L = r.v.length() * h; a.copy(r.v).normalize(); let best = L, hit = null, wreck = null;
      for (const k of this.near) {
        if (k.gone) continue; b.copy(k.p).sub(r.p); const s = b.dot(a), R = k.r * 1.35, m = b.lengthSq() - s * s; if (m > R * R) continue; const w = Math.sqrt(R * R - m), t0 = Math.max(0, s - w), t1 = Math.min(best, s + w); if (t0 >= t1) continue;
        for (let i = 0, t = t0; i < 26 && t <= t1; i++) { const g = field.surface(k, c.copy(r.p).addScaledVector(a, t)); if (g < 0.12) { best = t; hit = k; wreck = null; break; } t += Math.max(0.2, Math.min(g, 60) * 0.75); } // steps as long as the free distance, so the hit is on the surface
      }
      for (const z of haz.list) { if (z.gone || z.k === 'crate' || z.held || z.k === 'vent' || z.p.distanceTo(r.p) > z.R + L + 4) continue; for (let t = 0; t < best; t += 0.8) if (haz.surface(z, c.copy(r.p).addScaledVector(a, t)) < 0.1) { best = t; wreck = z; hit = null; break; } }
      let piece = null; if (!hit && !wreck) for (const k of this.big) { b.copy(k.p).sub(r.p); const s = b.dot(a); if (k.l > 0 && s > 0 && s < best && b.lengthSq() - s * s < k.r * k.r) { best = s; piece = k; } }
      const e = a.clone(); if (this.targets) { let mis = null; for (const m of this.targets) { if (m.gone) continue; b.copy(m.v).multiplyScalar(-dt).add(m.p).sub(r.p); c.copy(r.v).sub(m.v); const t = b.dot(c) / c.lengthSq(); if (t < 0 || t > h || t * L / h > best) continue; if (b.addScaledVector(c, -t).length() < 2.3) { best = t * L / h; mis = m; } } if (mis) { r.l = 0; this.onMissile(mis); continue; } }
      r.p.addScaledVector(e, best); if (!hit && !wreck && !piece) continue; r.l = 0; const at = r.p.clone();
      if (hit) {
        field.surface(hit, at, n0); const n = n0.clone(), col = this.dust(hit); fx.sparks(at, n, hit.v, 8, 30, [8, 4, 1.4]); fx.dustPuff(at, n, hit.v, 2, 0.6 + Math.min(1.4, hit.r * 0.2), col.map(x => x * 1.7)); this.bits(hit, at, n, 1 + (Math.random() < 0.4));
        if (live) { hit.dmg = (hit.dmg || 0) + 1; hit.w += rnd() * 0.5 / (hit.r * Math.max(1, hit.r / 6)); { const f = hit.dmg / tough(hit.r); hit.heat0 ??= hit.heat; hit.heat = Math.max(hit.heat, 0.75 * f * f); } /* the cracks begin to glow */ if (hit.dmg >= tough(hit.r)) this.kill(hit, e); }
      } else if (wreck) { haz.surface(wreck, at, n0, hv); fx.sparks(at, n0.clone(), hv.clone(), 9, 34, [7, 4, 1.8]); }
      else { fx.sparks(at, n0.copy(e).negate(), piece.v, 6, 20); this.split(piece, e); }
    }
  }
  dust(k) { return k.ice ? [0.34, 0.42, 0.47] : k.heat ? [0.34, 0.15, 0.08] : [0.23, 0.185, 0.15]; }
  // ---- breaking
  kill(k, dir, own = true, part = 0) { // own: the guns did it. part: the rock splits, so there is less debris
    const { field, haz } = this.x; for (const h of haz.list) if (h.rock === k) h.gone = 1; k.gone = k.broke = 1; k.goneT = field.T; field.old.rocks.push(k); if (own) this.kills++; const o = { part, p: k.p.clone(), v: k.v.clone(), r: k.r, s: k.s, sd: k.sd, heat: k.heat0 ?? k.heat, ice: k.ice, ax: k.ax.clone(), w: k.w, dir: dir.clone() }; this.brk.push([field.T, o]); this.shatter(o); if (own) this.onKill?.(k);
  }
  shatter(k) {
    const { fx, audio, P, field } = this.x, near = field.rocks.filter(q => !q.gone && q.p.distanceTo(k.p) < q.r * 1.35 + k.r + 42), col = this.dust(k), B = k.r > SMALL, less = k.part ? 0.4 : 1, n = Math.min(64, Math.round(11 + k.r * 3)) * less, g = Math.min(130, Math.round(16 + k.r * 7)) * less, pw = Math.min(26, 7 + k.r * 1.1), R = Math.min(k.r, 16);
    // Large pieces first: they start inside the rock and keep its motion and turn. The far side gets more of the push.
    const push = (s, r, v) => { ball(s, k.r * (0.25 + 0.55 * Math.cbrt(Math.random()))); v.copy(s).normalize().multiplyScalar(pw * (0.35 + Math.random() * 0.9) * (0.55 / (0.3 + r / k.r))); v.addScaledVector(k.dir, pw * (0.25 + Math.random() * 0.5)); v.add(a.copy(k.ax).multiplyScalar(k.w).cross(s)).add(k.v); s.add(k.p); };
    const s = V(), v = V(); for (let i = 0; i < n; i++) { const r = Math.min(k.r, 11 + k.r * 0.08) * (i < 4 && !k.part ? 0.5 - i * 0.05 : 0.14 + 0.24 * Math.random() ** 1.5); push(s, r, v); this.chunk(s, v, r, k, near, (B ? 8 : 6) + Math.random() * 4); } for (let i = 0; i < g; i++) { const r = 0.05 + Math.random() ** 2 * 0.05 * R; push(s, r + k.r * 0.03, v); this.chunk(s, v, r, k, near, 3 + Math.random() * 4); }
    n0.copy(k.dir).negate(); fx.emit(k.p, k.v, B ? 0.24 : 0.16, k.r * (B ? 1.3 : 2.2), [5, 2.6, 1.1], { stretch: 0, grow: R * 12 }); const D = Math.min(90, Math.round(16 + k.r * 4)), lit = col.map(x => x * 1.5);
    for (let i = 0; i < D; i++) { ball(a, k.r * 0.6 * Math.random()); ball(b, 3 + Math.random() * pw).addScaledVector(k.dir, 3).add(k.v); fx.emit(a.add(k.p), b, (B ? 0.6 : 0.9) + Math.random() * (B ? 1 : 1.5), k.r * (0.45 + Math.random() * 0.6) * (B ? 0.6 : 1), B ? col.map(x => x * 0.55) : lit, { a: B ? 0.13 : 0.32, grow: k.r * (B ? 0.9 : 1.9), stretch: 0, drag: 1.7 }); }
    const N = Math.min(240, 40 + k.r * 9 | 0); for (let i = 0; i < N; i++) { ball(b, 12 + Math.random() * 34); a.copy(b).setLength(B ? k.r * 0.7 : 0).add(k.p); b.add(k.v); fx.emit(a, b, 0.5 + Math.random() * 1.1, 0.14 + Math.random() * 0.16, k.heat ? [7, 1.8, 0.3] : k.ice ? [1.6, 2.6, 3.4] : [6, 2.4, 0.7], { stretch: 0.03, near }); }
    a.copy(k.p).sub(P.p); audio.crumble(Math.max(0.12, 1 - a.length() / 300) * Math.min(1.5, 0.4 + k.r * 0.12), Math.max(-1, Math.min(1, a.applyQuaternion(Q.copy(P.q).invert()).x / 60)));
  }
  bits(k, at, n, count) { const { field } = this.x, s = V(), v = V(); if (!k.nb || k.nbT < field.T - 1) { k.nb = field.rocks.filter(q => q !== k && q.p.distanceTo(k.p) < q.r * 1.35 + 40); k.nbT = field.T; } for (let i = 0; i < count; i++) { s.copy(at).addScaledVector(n, 0.15); ball(v, 5).addScaledVector(n, 5 + Math.random() * 9).add(k.v); this.chunk(s, v, 0.05 + Math.random() * 0.13, k, k.nb, 2 + Math.random() * 2); } }
  split(k, dir) { const s = V(), v = V(); for (let i = 0; i < 4; i++) { const r = k.r * (0.3 + Math.random() * 0.3); ball(s, k.r * 0.5); ball(v, 6 + Math.random() * 7).add(k.v).addScaledVector(dir, 4); this.chunk(s.add(k.p), v, r, k, k.near, 4 + Math.random() * 2); } this.x.fx.dustPuff(k.p, n0.set(0, 0, 0), k.v, 4, k.r * 0.8, this.dust(k)); k.l = 0; }
  chunk(p, v, r, k, near, life) { const o = this.C[this.ci = (this.ci + 1) % CHUNKS]; o.p.copy(p); o.v.copy(v); o.r = r; o.l = life; ball(o.ax, 1); o.w = rnd() * Math.min(16, 5 / Math.sqrt(r + 0.05)); o.q.setFromAxisAngle(ball(a, 1), Math.random() * 6.28); o.s.set(0.75 + Math.random() * 0.5, 0.6 + Math.random() * 0.5, 0.8 + Math.random() * 0.6).multiplyScalar(r); o.kind = Math.random() * KINDS | 0; o.sd = k.sd; o.heat = k.heat; o.ice = k.ice; o.near = near; o.old = 0; }
  // One small body against rocks, wrecks and the ship. It bounces off and does no damage.
  bounce(o, r, near, dt, e = 0.42) {
    const { field, haz, P, ship } = this.x; let hit = 0;
    const turn = (n, sv) => { const vn = (o.v.x - sv.x) * n.x + (o.v.y - sv.y) * n.y + (o.v.z - sv.z) * n.z; if (vn < 0) { o.v.sub(sv).addScaledVector(n, -vn).multiplyScalar(0.82).addScaledVector(n, -vn * e).add(sv); hit = Math.max(hit, -vn); } };
    for (const k of near) { if (k.gone || k.p.distanceToSquared(o.p) > (k.r * 1.35 + r) ** 2) continue; let g = field.surface(k, o.p); if (g < r) { field.surface(k, o.p, n0); o.p.addScaledVector(n0, r - g + 0.01); turn(n0, k.v); } }
    if (r > 0.1) for (const h of haz.list) { if (h.gone || h.k === 'vent' || h.p.distanceToSquared(o.p) > (h.R + r) ** 2) continue; const g = haz.surface(h, o.p, n0, hv); if (g < r) { o.p.addScaledVector(n0, r - g + 0.01); turn(n0, hv); } }
    if (ship.root.visible && o.p.distanceToSquared(P.p) < 196) { // the ship is fast, so test the whole step
      d.copy(o.v).sub(P.v).multiplyScalar(dt); const D = d.lengthSq(); for (const [x, y, z, R] of this.hits) { X.set(x, y, z).applyQuaternion(P.q).add(P.p); a.copy(o.p).sub(X); const t = D > 1e-8 ? Math.max(0, Math.min(1, a.dot(d) / D)) : 0; b.copy(a).addScaledVector(d, -t); const L = b.length(); if (L < R + r) { if (L > 1e-3) n0.copy(b).divideScalar(L); else n0.copy(d).normalize().negate(); o.p.copy(X).addScaledVector(n0, R + r + 0.02); turn(n0, P.v); if (hit) this.tick = Math.max(this.tick || 0, Math.min(1, r * 1.6)); break; } }
    }
    return hit;
  }
  debris(dt, cam) {
    const { fx, field } = this.x, cnt = [0, 0, 0]; this.big.length = 0; this.tick = 0;
    for (const o of this.C) {
      if (o.l <= 0) continue; o.l -= dt; o.old += dt; if (o.l <= 0 || o.p.distanceToSquared(cam) > 420 * 420) { o.l = 0; continue; }
      o.p.addScaledVector(o.v, dt); if (o.old > 0.04) { const h = this.bounce(o, o.r * 0.8, o.near, dt); if (h > 2) { ball(o.ax, 1); o.w = rnd() * Math.min(14, h / (o.r + 0.3)); if (o.r > 0.35 && h > 5) fx.dustPuff(o.p, n0, o.v, 2, o.r * 0.6, this.dust(o)); } } if (o.r > 0.75 && o.old > 0.25) this.big.push(o);
      o.q.premultiply(Q.setFromAxisAngle(o.ax, o.w * dt)); const m = this.D[o.kind], i = cnt[o.kind]; if (i >= CAPC) continue; cnt[o.kind]++; const f = Math.min(1, o.l / 0.7); M.compose(o.p, o.q, S.copy(o.s).multiplyScalar(f)); M.toArray(m.instanceMatrix.array, i * 16); const I = m.geometry.attributes.aI.array; I[i * 4] = o.sd; I[i * 4 + 1] = o.heat * Math.max(0, 1 - o.old * 0.1); I[i * 4 + 2] = o.ice; I[i * 4 + 3] = 0;
    }
    this.D.forEach((m, i) => { m.count = cnt[i]; m.visible = cnt[i] > 0; m.instanceMatrix.needsUpdate = m.geometry.attributes.aI.needsUpdate = true; }); if (this.tick > 0.12 && !(this.tk > field.T)) { this.tk = field.T + 0.07; this.x.audio.tick(this.tick); }
  }
  // live: the run. film: the replay, which fires the recorded rounds again.
  update(dt, cam, { live = false, film = false, haul = false, from = 0, to = 0, guns = null, health = null, targets = null } = {}) {
    const { field, P } = this.x; this.haul = haul; this.health = health; this.targets = targets; this.big ??= []; this.near = field.rocks.filter(k => k.p.distanceToSquared(P.p) < (RANGE + 90 + k.r) ** 2);
    if (film) {
      let n = 0; if (guns) this.G.forEach((g, i) => { const [dep, x, y, z, turn] = guns.slice(i * 5, i * 5 + 5); if (dep !== g.dep && this.shown) this.stages(g, g.dep, dep); g.dep = dep; g.dir.set(x, y, z).normalize(); g.turn = turn; g.hot = Math.max(0, g.hot - dt); }); this.shown = true;
      for (const [t, p, v] of this.log) if (t > from && t <= to) { this.fire(p, v, to - t, dt); n++; a.copy(p).sub(P.p).applyQuaternion(Q2.copy(P.q).invert()); this.G[a.x > 0 ? 0 : 1].hot = 0.05; }
      for (const g of this.G) g.g.pose(g.dep, g.dir, g.turn, g.hot); for (const [t, k] of this.brk) if (t > from && t <= to) this.shatter(k); this.level += ((n ? 0.8 : 0) - this.level) * Math.min(1, dt * 14); this.x.audio.pdc(this.level);
    } else { this.shown = false; this.shoot(dt, live); }
    if (dt > 0) this.rounds(dt, live); this.debris(dt, cam); this.draw(dt);
  }
  draw() {
    let n = 0; const { P } = this.x; for (const r of this.R) { if (r.l <= 0 || r.born <= 0) continue; a.copy(r.v).sub(P.v); const V0 = a.length(), L = Math.min(4.2, r.born * V0); a.multiplyScalar(L / V0); this.aA.setXYZ(n, r.p.x - a.x, r.p.y - a.y, r.p.z - a.z); this.aB.setXYZW(n, r.p.x, r.p.y, r.p.z, r.k * Math.min(1, r.l * 5)); n++; }
    this.m.geometry.instanceCount = n; this.m.visible = n > 0; this.aA.needsUpdate = this.aB.needsUpdate = true;
  }
}
