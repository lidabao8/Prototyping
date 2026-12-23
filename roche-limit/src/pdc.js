// Point defense: four turrets that track small rocks, real rounds in flight, and debris with physics.
import * as T from 'three';
const V = () => new T.Vector3(), a = V(), b = V(), c = V(), d = V(), n0 = V(), hv = V(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), M = new T.Matrix4(), S = V(), X = V();
const MUZZLE = 420, RANGE = 235, RATE = 30, SMALL = 6.5, ROUNDS = 420, CHUNKS = 540, KINDS = 3, CAPC = 240, COST = 0.02;
const rnd = () => Math.random() - 0.5, ball = (o, s) => o.set(rnd(), rnd(), rnd()).normalize().multiplyScalar(s);
export const tough = r => 3 + r * r * 0.75; // hits that a rock takes

export class Pdc {
  constructor(x, hits) {
    this.x = x; this.hits = hits; const { scene, field } = x; this.i = this.ci = 0;
    this.R = Array.from({ length: ROUNDS }, () => ({ l: 0, p: V(), v: V(), o: V() })); this.C = Array.from({ length: CHUNKS }, () => ({ l: 0, p: V(), v: V(), ax: V(), s: V(), q: new T.Quaternion(), near: [] }));
    this.G = x.ship.guns.map(g => ({ g, dir: V().set(0, 0, -1), aim: V(), err: V(), k: null, on: 0, t: 0, side: 1 }));
    // Tracers: a quad between two points of the flight path, always turned to the camera
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position);
    this.aA = new T.InstancedBufferAttribute(new Float32Array(ROUNDS * 3), 3); this.aB = new T.InstancedBufferAttribute(new Float32Array(ROUNDS * 4), 4); g.setAttribute('A', this.aA); g.setAttribute('B', this.aB);
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 A;attribute vec4 B;varying vec2 v;varying float k;void main(){v=vec2(position.x*2.,position.y+.5);k=B.w;vec4 a=viewMatrix*vec4(A,1.),b=viewMatrix*vec4(B.xyz,1.);if(b.z>-.4&&a.z>-.4){gl_Position=vec4(2.,2.,2.,1.);return;}
        if(b.z>-.4)b=mix(a,b,(a.z+.4)/(a.z-b.z));if(a.z>-.4)a=mix(b,a,(b.z+.4)/(b.z-a.z));vec4 p=mix(a,b,v.y);vec3 s=normalize(cross(b.xyz-a.xyz+vec3(1e-4),p.xyz));p.xyz+=s*position.x*(.15-p.z*.006);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;varying float k;void main(){float w=1.-v.x*v.x;float e=smoothstep(0.,.75,v.y)*smoothstep(1.,.96,v.y);vec3 c=mix(vec3(3.2,.85,.16),vec3(6.,4.,2.),w*w*v.y);gl_FragColor=vec4(c*w*w*e*k,1.);}` }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; scene.add(this.m);
    // Debris uses the rock material, so a piece looks like the rock that it came from
    this.D = Array.from({ length: KINDS }, (_, i) => { const m = field.chunkMesh([1, 3, 5][i], CAPC); scene.add(m); return m; });
    this.clear();
  }
  clear() { for (const r of this.R) r.l = 0; for (const k of this.C) k.l = 0; this.log = []; this.brk = []; this.level = 0; this.near = []; this.kills = 0; for (const g of this.G) { g.k = null; g.on = 0; g.dir.set(0, 0, -1); g.err.set(0, 0, 0); } }
  // ---- aiming
  solve(k, o) { // where to point so that a round and the rock meet; null when out of range
    const { P } = this.x; a.copy(k.p).sub(o); b.copy(k.v).sub(P.v); const A = b.lengthSq() - MUZZLE * MUZZLE, B = 2 * a.dot(b), C = a.lengthSq(), D = B * B - 4 * A * C; if (D < 0) return null;
    const t = (-B - Math.sqrt(D)) / (2 * A); if (!(t > 0) || t * MUZZLE > RANGE * 1.15) return null; this.tof = t; return c.copy(a).addScaledVector(b, t);
  }
  blocked(o, k) { a.copy(k.p).sub(o); const L = a.length(); a.divideScalar(L); for (const q of this.near) { if (q === k || q.r <= SMALL) continue; b.copy(q.p).sub(o); const s = b.dot(a); if (s > 0 && s < L && b.lengthSq() - s * s < (q.r * 1.02) ** 2) return true; } return false; }
  threat(k) { // time until the rock is nearest, for rocks that come close to the path of the ship
    const { P } = this.x; a.copy(k.p).sub(P.p); b.copy(P.v).sub(k.v); const s = b.lengthSq(); if (s < 25) return a.length() < 60 + k.r ? 1 : 99; const t = a.dot(b) / s; if (t < 0.05) return 99; return a.addScaledVector(b, -t).length() - k.r < 26 ? t : 99;
  }
  arc(g, dir) { const y = dir.y * g.g.k; return y > -0.06 && (dir.z < 0.35 || y > 0.35) && !(this.haul && g.g.k < 0 && y > 0.3); }
  shoot(dt, on) {
    const { P, ship, fx, audio } = this.x, inv = Q.copy(P.q).invert().clone(), sp = P.v.length(), loose = 1 + (sp / 100) ** 2.6; let firing = 0, spent = 0;
    const list = on ? this.near.filter(k => k.r <= SMALL && k.r > 0.7 && !k.gone).map(k => [this.threat(k), k]).filter(e => e[0] < 6).sort((p, q) => p[0] - q[0]) : []; const taken = new Set(this.G.map(g => g.k).filter(Boolean));
    for (const g of this.G) {
      const o = g.g.pos.clone().applyQuaternion(P.q).add(P.p); g.wait = (g.wait || 0) - dt; let k = g.k; const see = k => { const s = this.solve(k, o); return s && this.arc(g, d.copy(s).normalize().applyQuaternion(inv)) && !this.blocked(o, k); };
      if (k && (!on || k.gone || this.threat(k) > 6 || !see(k))) { taken.delete(k); k = g.k = null; }
      if (!k && list.length && g.wait <= 0) {
        g.wait = 0.08; const e = list.find(e => !taken.has(e[1]) && see(e[1])) || list.find(e => see(e[1])); if (e) {
          k = g.k = e[1]; taken.add(k); g.on = 0; const L = k.p.distanceTo(o);
          // The first solution is wrong: too little lead against the motion of the rock, plus a random part
          ball(g.err, 1); a.copy(k.p).sub(o).normalize(); g.err.addScaledVector(a, -g.err.dot(a)).normalize(); b.copy(k.v).sub(P.v); b.addScaledVector(a, -b.dot(a)); if (b.length() > 1) g.err.addScaledVector(b.normalize(), -1.3).normalize(); g.err.multiplyScalar((k.r * 1.5 + 2 + L * 0.026) * (0.8 + Math.random() * 0.5));
        }
      }
      const want = d.set(0, 0.04 * g.g.k, -1); let far = 100;
      if (k) {
        const s = this.solve(k, o); far = s.length(); g.on += dt; // the crew sees the first rounds pass, then corrects. High speed makes this slow.
        if (g.on > this.tof * 0.7 + 0.12) g.err.multiplyScalar(Math.exp(-dt / (0.2 * loose))); want.copy(s).add(g.err).normalize().applyQuaternion(inv);
      }
      const an = g.dir.angleTo(want), mx = (k ? 7 : 2) * dt; if (an > 1e-4) g.dir.lerp(want, Math.min(1, mx / an)).normalize(); g.g.point(g.dir);
      if (k && an < 0.05 + mx && far < RANGE) {
        firing++; g.t -= dt; let q = 0; while (g.t <= 0 && q++ < 4) { g.t += 1 / RATE; g.side = -g.side; const w = 0.0036 * loose; a.copy(g.dir).applyQuaternion(P.q); a.x += (rnd() + rnd()) * w; a.y += (rnd() + rnd()) * w; a.z += (rnd() + rnd()) * w; a.normalize(); g.g.muzzle(g.side, b).applyQuaternion(P.q).add(P.p); spent += COST; const v = a.clone().multiplyScalar(MUZZLE).add(P.v); this.fire(b, v, -g.t); this.log.push([this.x.field.T, b.clone(), v]); }
      } else g.t = 0;
    }
    while (this.log.length && this.log[0][0] < this.x.field.T - 13) this.log.shift(); while (this.brk.length && this.brk[0][0] < this.x.field.T - 13) this.brk.shift();
    this.level += ((firing ? 0.55 + firing * 0.12 : 0) - this.level) * (1 - Math.exp(-dt * 30)); audio.pdc(this.level); return spent;
  }
  fire(p, v, late = 0) {
    const { P, fx } = this.x, r = this.R[this.i = (this.i + 1) % ROUNDS]; r.p.copy(p); r.o.copy(p); r.v.copy(v); r.l = 1.1; r.born = 0; r.late = Math.max(0, late); r.k = this.i % 3 === 0 ? 1.25 : 0.6;
    if (this.quiet) return; a.copy(v).sub(P.v).normalize(); // flash: a short star that moves with the ship
    fx.emit(b.copy(p).addScaledVector(a, 0.25), P.v, 0.04, 0.9 + Math.random() * 0.6, [8, 4.8, 1.9], { stretch: 0, drag: 0 }); fx.emit(b.copy(p).addScaledVector(a, 0.5), hv.copy(a).multiplyScalar(26).add(P.v), 0.05, 0.22, [5, 2.2, 0.6], { stretch: 0.03 });
    if (Math.random() < 0.25) fx.emit(p, hv.copy(a).multiplyScalar(9 + Math.random() * 5).add(P.v), 0.35, 0.18, [0.11, 0.1, 0.1], { a: 0.2, grow: 1.6, stretch: 0 });
  }
  // ---- rounds
  rounds(dt, live) {
    const { field, haz, fx, P } = this.x;
    for (const r of this.R) {
      if (r.l <= 0) continue; const h = dt + r.late; r.late = 0; r.l -= h; r.born += h; r.o.copy(r.p); const L = r.v.length() * h; a.copy(r.v).normalize(); let best = L, hit = null, wreck = null;
      for (const k of this.near) {
        if (k.gone) continue; b.copy(k.p).sub(r.p); const s = b.dot(a), R = k.r * 1.35, m = b.lengthSq() - s * s; if (m > R * R) continue; const w = Math.sqrt(R * R - m), t0 = Math.max(0, s - w), t1 = Math.min(best, s + w); if (t0 >= t1) continue;
        const N = Math.min(14, Math.ceil((t1 - t0) / Math.max(0.35, k.r * 0.3))); for (let i = 0; i <= N; i++) { const t = t0 + (t1 - t0) * i / N; if (field.surface(k, c.copy(r.p).addScaledVector(a, t)) < 0.12) { best = t; hit = k; wreck = null; break; } }
      }
      for (const z of haz.list) { if (z.gone || z.k === 'crate' || z.held || z.k === 'vent' || z.p.distanceTo(r.p) > z.R + L + 4) continue; for (let t = 0; t < best; t += 0.8) if (haz.surface(z, c.copy(r.p).addScaledVector(a, t)) < 0.1) { best = t; wreck = z; hit = null; break; } }
      let piece = null; if (!hit && !wreck) for (const k of this.big) { b.copy(k.p).sub(r.p); const s = b.dot(a); if (k.l > 0 && s > 0 && s < best && b.lengthSq() - s * s < k.r * k.r) { best = s; piece = k; } }
      const e = a.clone(); r.p.addScaledVector(e, best); if (!hit && !wreck && !piece) continue; r.l = 0; const at = r.p.clone();
      if (hit) {
        field.surface(hit, at, n0); const n = n0.clone(), col = this.dust(hit); fx.sparks(at, n, hit.v, 8, 30, [8, 4, 1.4]); fx.dustPuff(at, n, hit.v, 2, 0.6 + Math.min(1.4, hit.r * 0.2), col.map(x => x * 1.7)); this.bits(hit, at, n, 1 + (Math.random() < 0.4));
        if (hit.r <= SMALL && live) { hit.dmg = (hit.dmg || 0) + 1; hit.w += rnd() * 0.5 / hit.r; if (hit.dmg >= tough(hit.r)) this.kill(hit, e); }
      } else if (wreck) { haz.surface(wreck, at, n0, hv); fx.sparks(at, n0.clone(), hv.clone(), 9, 34, [7, 4, 1.8]); }
      else { fx.sparks(at, n0.copy(e).negate(), piece.v, 6, 20); this.split(piece, e); }
    }
  }
  dust(k) { return k.ice ? [0.34, 0.42, 0.47] : k.heat ? [0.34, 0.15, 0.08] : [0.23, 0.185, 0.15]; }
  // ---- breaking
  kill(k, dir) {
    const { field } = this.x; k.gone = k.broke = 1; k.goneT = field.T; field.old.rocks.push(k); this.kills++; const o = { p: k.p.clone(), v: k.v.clone(), r: k.r, s: k.s, sd: k.sd, heat: k.heat, ice: k.ice, ax: k.ax.clone(), w: k.w, dir: dir.clone() }; this.brk.push([field.T, o]); this.shatter(o); this.onKill?.(k);
  }
  shatter(k) {
    const { fx, audio, P, field } = this.x, near = field.rocks.filter(q => !q.gone && q.p.distanceTo(k.p) < q.r * 1.35 + 45), col = this.dust(k), n = Math.round(11 + k.r * 3), g = Math.round(16 + k.r * 7), pw = 7 + k.r * 1.1;
    // Large pieces first: they start inside the rock and keep its motion and turn. The far side gets more of the push.
    const push = (s, r, v) => { ball(s, k.r * (0.25 + 0.55 * Math.cbrt(Math.random()))); v.copy(s).normalize().multiplyScalar(pw * (0.35 + Math.random() * 0.9) * (0.55 / (0.3 + r / k.r))); v.addScaledVector(k.dir, pw * (0.25 + Math.random() * 0.5)); v.add(a.copy(k.ax).multiplyScalar(k.w).cross(s)).add(k.v); s.add(k.p); };
    const s = V(), v = V(); for (let i = 0; i < n; i++) { const r = k.r * (i < 4 ? 0.5 - i * 0.05 : 0.14 + 0.24 * Math.random() ** 1.5); push(s, r, v); this.chunk(s, v, r, k, near, 6 + Math.random() * 4); } for (let i = 0; i < g; i++) { const r = 0.05 + Math.random() ** 2 * 0.05 * k.r; push(s, r + k.r * 0.03, v); this.chunk(s, v, r, k, near, 3 + Math.random() * 4); }
    n0.copy(k.dir).negate(); fx.emit(k.p, k.v, 0.16, k.r * 2.2, [5, 2.6, 1.1], { stretch: 0, grow: k.r * 12 }); const D = Math.round(16 + k.r * 4), lit = col.map(x => x * 1.5);
    for (let i = 0; i < D; i++) { ball(a, k.r * 0.6 * Math.random()); ball(b, 3 + Math.random() * pw).addScaledVector(k.dir, 3).add(k.v); fx.emit(a.add(k.p), b, 0.9 + Math.random() * 1.5, k.r * (0.45 + Math.random() * 0.6), lit, { a: 0.32, grow: k.r * 1.9, stretch: 0, drag: 1.7 }); }
    const N = 40 + k.r * 9 | 0; for (let i = 0; i < N; i++) { ball(b, 12 + Math.random() * 34).add(k.v); fx.emit(k.p, b, 0.5 + Math.random() * 1.1, 0.14 + Math.random() * 0.16, k.heat ? [7, 1.8, 0.3] : k.ice ? [1.6, 2.6, 3.4] : [6, 2.4, 0.7], { stretch: 0.03, near }); }
    a.copy(k.p).sub(P.p); audio.crumble(Math.max(0.12, 1 - a.length() / 300) * Math.min(1, 0.4 + k.r * 0.12), Math.max(-1, Math.min(1, a.applyQuaternion(Q.copy(P.q).invert()).x / 60)));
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
  update(dt, cam, { live = false, film = false, haul = false, from = 0, to = 0 } = {}) {
    const { field, P } = this.x; this.haul = haul; let cost = 0; this.big ??= []; this.near = field.rocks.filter(k => k.p.distanceToSquared(P.p) < (RANGE + 90 + k.r) ** 2);
    if (film) { let n = 0; for (const [t, p, v] of this.log) if (t > from && t <= to) { this.fire(p, v, to - t); n++; const g = this.G[0]; a.copy(v).sub(P.v).normalize().applyQuaternion(Q2.copy(P.q).invert()); let best = null, bd = 9; for (const g of this.G) { const L = g.g.pos.distanceTo(b.copy(p).sub(P.p).applyQuaternion(Q2)); if (L < bd) { bd = L; best = g; } } if (best) best.g.point(best.dir.copy(a)); } for (const [t, k] of this.brk) if (t > from && t <= to) this.shatter(k); this.level += ((n ? 0.8 : 0) - this.level) * Math.min(1, dt * 14); this.x.audio.pdc(this.level); }
    else cost = this.shoot(dt, live);
    if (dt > 0) this.rounds(dt, live); this.debris(dt, cam); this.draw(dt); return cost;
  }
  draw() {
    let n = 0; const { P } = this.x; for (const r of this.R) { if (r.l <= 0 || r.born <= 0) continue; a.copy(r.v).sub(P.v); const V0 = a.length(), L = Math.min(13, r.born * V0); a.multiplyScalar(L / V0); this.aA.setXYZ(n, r.p.x - a.x, r.p.y - a.y, r.p.z - a.z); this.aB.setXYZW(n, r.p.x, r.p.y, r.p.z, r.k * Math.min(1, r.l * 5)); n++; }
    this.m.geometry.instanceCount = n; this.m.visible = n > 0; this.aA.needsUpdate = this.aB.needsUpdate = true;
  }
}
