'use strict';

// Everything that stands and moves on one map: buildings, belts and what they
// carry, trains, drones, rockets, rocks and trees, smoke and light.

const LIGHT_OF = { run: 0, noinput: 1, blocked: 2, nopower: 3, norecipe: 1, worn: 1, wait: 4, idle: 4, off: 5 };
const SMOKE = { // where a working building breathes: place, size, life, color, opacity, speed, often per second
  smelter: [[1.06, 2.9, -0.92], 0.55, 3.4, [0.40, 0.38, 0.37], 0.42, 1.1, 3], fission: [[1.12, 2.15, -1.18], 0.95, 4.2, [0.95, 0.97, 1.0], 0.34, 0.9, 3], mill: [[0, 1.78, -0.72], 0.4, 2.4, [0.75, 0.75, 0.78], 0.24, 0.8, 2], refinery: [[-0.62, 3.3, -0.62], 0.35, 2.2, [0.95, 0.96, 1], 0.22, 0.9, 1.6],
  fabricator: [[-1.12, 2.1, 1.14], 0.3, 2.2, [0.7, 0.7, 0.72], 0.22, 0.8, 1.6], mine: [[0.32, 0.4, 0.28], 0.65, 2.0, null, 0.30, 0.5, 2.4], drill: [[0.35, 0.7, 0], 0.6, 1.6, [0.92, 0.96, 1], 0.22, 0.5, 2], separator: [[0, 1.75, 1.32], 0.3, 1.6, [0.85, 0.8, 1], 0.18, 0.7, 1.2],
};
const M16 = new Float32Array(16);

class Site {
  constructor(view, map, world) {
    this.app = view; this.map = map; this.world = world; this.grid = map.grid; this.ground = map.land; this.R = map.R; this.space = !!map.def.space; this.group = new THREE.Group(); this.crowds = new Crowds(this.group); this.lines = new Lines(this); this.group.add(this.lines.group);
    this.plumes = new Plumes(this.group); this.copies = new Map(); this.cells = new Map(); this.vt = new WeakMap(); this.rockets = []; this.cables = new Map(); this.pools = new Pools(this.group);
  }
  get sim() { return this.app.sim; }
  // ground height, the sea counting as ground
  heightOver(u) { return this.space || this.map.def.gas ? 0 : Math.max(0, this.ground.height(u)); }

  // ---------------- where a building stands ----------------
  // its model's frame: x east, y up, z south, turned and fitted to the tiles
  place(m, type, x, y, rot, M) {
    const g = m.grid, [w, h] = m.size(type, rot), u = g.unitIn(x + w / 2, y + h / 2, y); let r = this.R;
    if (!this.space) { let t = -9, s = 0; for (const [a, b] of [[0.5, 0.5], [0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92]]) { const q = this.heightOver(g.unitIn(x + w * a, y + h * b, y)); t = Math.max(t, q); s += q; } r += t * 0.6 + s / 5 * 0.4 + 0.02; }
    const c = Math.hypot(u[0], u[2]) || 1e-9, E = [u[2] / c, 0, -u[0] / c], S = U3.cross(E, u), k = g.width(Math.min(g.h - 1, Math.floor(y + h / 2))), q = rot & 3;
    // a quarter turn clockwise from above sends the model's x to the south
    const ax = [[E, k, 1], [S, 1, 1], [E, k, -1], [S, 1, -1]][q], az = [[S, 1, 1], [E, k, -1], [S, 1, -1], [E, k, 1]][q]; M = M || new Float32Array(16);
    for (let i = 0; i < 3; i++) { M[i] = ax[0][i] * ax[1] * ax[2]; M[4 + i] = u[i]; M[8 + i] = az[0][i] * az[1] * az[2]; M[12 + i] = u[i] * r; } M[3] = M[7] = M[11] = 0; M[15] = 1; return M;
  }
  frameOf(m, e) { const k = e.x + ',' + e.y + ',' + e.rot; if (!e._m || e._k !== k) { e._m = this.place(m, e.type, e.x, e.y, e.rot); e._k = k; } return e._m; }
  copyFrame(e, c) { const k = e.id + '/' + c[0] + ',' + c[1]; let M = this.copies.get(k); if (!M) { M = this.place(this.map, e.type, e.x + c[0], e.y + c[1], e.rot); this.copies.set(k, M); } return M; }
  static at(M, v) { return [M[12] + M[0] * v[0] + M[4] * v[1] + M[8] * v[2], M[13] + M[1] * v[0] + M[5] * v[1] + M[9] * v[2], M[14] + M[2] * v[0] + M[6] * v[1] + M[10] * v[2]]; }

  // ---------------- one frame ----------------
  // V: { eye, up, fwd, right, tx, ty, edge, detail, near, dt, dtSim, alpha, t }
  see(x, y, z, r) {
    const V = this.V, a = x - V.eye[0], b = y - V.eye[1], c = z - V.eye[2], d = a * V.fwd[0] + b * V.fwd[1] + c * V.fwd[2]; if (d < -r) return -1;
    const s = Math.abs(a * V.right[0] + b * V.right[1] + c * V.right[2]), t = Math.abs(a * V.up[0] + b * V.up[1] + c * V.up[2]); if (s - r * V.cx > d * V.tx || t - r * V.cy > d * V.ty) return -1;
    // behind the curve of the world?
    const l = Math.sqrt(x * x + y * y + z * z), q = (x * V.e[0] + y * V.e[1] + z * V.e[2]) / l; if (q < V.edge - r / this.R * 0.8) return -1;
    return Math.sqrt(a * a + b * b + c * c);
  }
  lod(d, r) { const q = d / (V_SIZE(r) * this.V.detail); return q < 13 ? 0 : q < 42 ? 1 : 2; }

  draw(V) {
    this.V = V; const m = this.map; this.lines.refresh(m); this.lines.refreshTracks(this.sim, m); this.lines.refreshWires(m); this.lines.feed(V.dtSim); this.plumes.begin(); this.puffs = this.world.puffs;
    if (this.version !== m.version) { this.version = m.version; if (this.copies.size > 20000) this.copies.clear(); }
    for (const e of m.ents.values()) this.ent(e, this.frameOf(m, e), true);
    for (const f of m.fields) { const L = f.ents.map((i) => m.ents.get(i)).filter(Boolean); f.cells.forEach((c, i) => { for (const e of L) this.ent(e, this.copyFrame(e, c), i < f.n, i >= f.n); }); }
    this.junctions(); this.goods(); this.trains(); this.drones(); this.traffic(); if (!this.space && !m.def.gas) this.scatter();
    for (const pv of this.extra || []) this.ghost(pv);
    this.plumes.end(); this.pools.flush(); this.crowds.flush();
  }

  ent(e, M, real, plan) {
    const md = e._md || (e._md = Models.get(e.type)), r = md.size.r, x = M[12] + M[4] * r * 0.4, y = M[13] + M[5] * r * 0.4, z = M[14] + M[6] * r * 0.4, d = this.see(x, y, z, r); if (d < 0 || d > r * 420) return; const V = this.V, lod = this.lod(d, r);
    if (!e.built || plan) { let k = 0; if (!plan) { const cost = this.sim.costOf(e.type, e.tier); let need = 0, have = 0; for (const q in cost) { need += cost[q]; have += e.paid[q] || 0; } k = need ? have / need : 0; } this.crowds.of(e.type, Math.max(lod, 1), true).add(M, 0, 0, k * md.size.y / 3, 0, 0.30, 0.66, 1.0, 0); return; }
    if (real && e._f !== V.frame) { e._f = V.frame; e._r = U.lerp(e._r || 0, e.active ? Math.max(0.15, Math.min(1, e.speed || 0)) : 0, Math.min(1, V.dtSim * 3)); if (e.d.radiate) e._h = U.lerp(e._h || 0, e.load || 0, Math.min(1, V.dtSim)); e.vt = (e.vt || 0) + V.dtSim * (e.type === 'hub' || e.slots ? 1 : e._r); }
    if (e._out !== (e.r || e.dig || '')) { e._out = e.r || e.dig || ''; const k = e.r ? Object.keys(e.r.out)[0] : e.dig, c = k ? ItemColor[ITEM_IX[k]] : SITE_GRAY; e._c = [c.r, c.g, c.b]; } let c = e._c; if (e.slots && e.slots.length) { const q = ItemColor[ITEM_IX[e.slots[0].item]]; c = [q.r, q.g, q.b]; }
    if (e._s === undefined) e._s = (e.id * 0.618) % 1; let st = LIGHT_OF[e.st] || 0; if (e.st === 'noinput' && e.util > 0.25) st = 0; if (e.st === 'blocked' && e.util > 0.15) st = 0; if (e.d.link || e.type === 'hub') st = e.d.link && e.poleNet && e.poleNet.sat < 0.98 ? 3 : 0;
    this.crowds.of(e.type, lod).add(M, e.vt, e._r, e.d.radiate ? e._h : 0.55 + 0.45 * e._r, e._s, c[0], c[1], c[2], st);
    if (V.night > 0.05 && d < 170 && !this.space) { const p = POOL[e.type] || (e.type === 'hub' || e.r || e.slots || e.d.lab ? POOL.any : null); if (p) this.pools.add(M, r * p[1], p[0], V.night * p[2] * (e.type === 'hub' ? 1 : 0.35 + 0.65 * e._r)); }
    if (d < 95 * V.detail && V.dtSim > 0 && e._r > 0.05) this.breathe(e, M, d); if (e.flow > 0 || (e.type === 'intake' && e._r > 0.05)) this.jet(e, M); if (e.type === 'elevator') this.cable(e, M);
  }
  breathe(e, M, d) {
    const s = SMOKE[e.type]; if (!s || !this.puffs) return; const V = this.V, rate = s[6] * e._r * V.dt * (d < 45 ? 1 : 0.5); if (Math.random() > rate) return;
    const p = Site.at(M, s[0]), j = () => (Math.random() - 0.5) * 0.35, wind = this.world.wind(p), c = s[3] || this.world.dust; this.puffs.add(p, [0, 1, 2].map((i) => M[4 + i] * s[5] + wind[i] * 0.35 + j() * 0.6), s[2] * (0.8 + Math.random() * 0.5), s[1] * 0.38, s[1] * (1.6 + Math.random()), c, s[4], 0.35);
    if (e.type === 'smelter' && Math.random() < 0.5) { const q = Site.at(M, [1.05, 0.72, 0.55]); this.puffs.add(q, [0, 1, 2].map((i) => M[4 + i] * 1.4 + M[i] * 0.8 + j() * 2), 0.5, 0.06, 0.02, [6, 2.2, 0.5], 0, 1); }
  }
  jet(e, M) {
    const up = [M[4], M[5], M[6]], t = this.V.t, big = this.map.def.kind === 'sun', k = Math.min(1, 0.35 + (e._r || 0)), F = this.app.firstLight || 0;
    if (e.type === 'polarjet') { this.plumes.add(Site.at(M, [0, 1.7, 0]), up, 0.42, 62, 7, [1.0, 0.86, 0.95], [0.55, 0.42, 1.0], 2.6 * k, 0.9, t); this.plumes.add(Site.at(M, [0, 1.7, 0]), up, 0.20, 34, 5, [1.6, 1.6, 1.9], [0.7, 0.7, 1.4], 4 * k, 1.4, t); } else if (e.type === 'twinjet') { this.plumes.add(Site.at(M, [0, 1.9, 0]), up, 0.55, 95, 8, [1.0, 0.93, 0.85], [1.0, 0.45, 0.30], 2.8 * k, 1.1, t); this.plumes.add(Site.at(M, [0, 1.9, 0]), up, 0.26, 50, 6, [1.8, 1.7, 1.6], [1.4, 0.8, 0.5], 4.4 * k, 1.6, t); this.plumes.add(Site.at(M, [0, -0.1, 0]), up.map((v) => -v), 0.34, 34, 5, [1.0, 0.93, 0.85], [1.0, 0.45, 0.30], 2.6 * k, 1.1, t); } else if (e.type === 'startug') { const s = U3.norm([0, 1, 2].map((q) => -up[q] * 0.17 + M[8 + q] * 0.985)), q0 = Site.at(M, [0, 1.47, 1.75]); this.plumes.add(q0, s, 0.36, 150, 6, [0.85, 0.95, 1.3], [0.35, 0.55, 1.5], 3.2 * k, 1.2, t); this.plumes.add(q0, s, 0.17, 90, 5, [1.6, 1.8, 2.2], [0.7, 1.0, 2.0], 5 * k, 1.8, t); } else if (e.type === 'intake') this.plumes.add(Site.at(M, [0, 2.2, 0]), up.map((v) => -v), 0.22, 36, 9, [1.3, 0.75, 0.5], [1.2, 0.35, 0.10], 1.9 * k, 0.3, -t);
  }
  // the ribbon of an elevator, from its foot up to the shell and along it
  cable(e, M) {
    const top = this.world.shell; if (!top) return; let c = this.cables.get(e.id); if (!c) { const h = top - Math.hypot(M[12], M[13], M[14]) - 4.2, g = new THREE.BoxGeometry(0.30, h, 0.03); g.translate(0, h / 2 + 4.2, 0); const n = g.attributes.position.count, w = new THREE.Mesh(g, CableMat.get()); w.matrixAutoUpdate = false; w.matrix.fromArray(M); w.matrixWorldNeedsUpdate = true; this.group.add(w); c = { mesh: w, h: h + 4.2, n }; this.cables.set(e.id, c); }
    c.seen = this.V.frame;
  }

  junctions() {
    const J = this.lines.juncs; if (!J || !J.size) return; for (const u of J.values()) { const r = this.R + this.heightCache(u), d = this.see(u[0] * r, u[1] * r, u[2] * r, 0.8); if (d < 0 || d > 260) continue; this.crowds.of('x_junction', d < 22 ? 0 : d < 60 ? 1 : 2).add(this.stand(u, r, 0, 1), 0, 1, 0, 0, 1, 1, 1, 0); }
  }
  heightCache(u) { const H = this.hc || (this.hc = new Map()), k = (u[0] * 1e4 | 0) * 73856093 ^ (u[1] * 1e4 | 0) * 19349663 ^ (u[2] * 1e4 | 0) * 83492791; let h = H.get(k); if (h === undefined) { if (H.size > 60000) H.clear(); h = this.heightOver(u); H.set(k, h); } return h; }
  // upright frame at a point, turned about its up by a
  stand(u, r, a, s, M) {
    M = M || M16; const c = Math.hypot(u[0], u[2]) || 1e-9, ex = u[2] / c, ez = -u[0] / c, S = [-ez * u[1], ez * u[0] - ex * u[2], ex * u[1]], E = [ex, 0, ez], ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 0; i < 3; i++) { M[i] = (E[i] * ca + S[i] * sa) * s; M[4 + i] = u[i] * s; M[8 + i] = (S[i] * ca - E[i] * sa) * s; M[12 + i] = u[i] * r; } M[3] = M[7] = M[11] = 0; M[15] = 1; return M;
  }

  // ---------------- goods on belts ----------------
  goods() {
    const V = this.V, lim = 105 * V.detail, off = TICK * V.alpha; let left = 26000;
    for (const c of this.lines.list) {
      const s = c.s; if (!s.built || !s.n || s.kind === 'pipe') continue; const q = c.curve, mid = c.u, r = this.R, reach = q.len * 0.55 + 1, d = this.see(mid[0] * r, mid[1] * r, mid[2] * r, reach); if (d < 0 || d - reach > lim) continue;
      const k = q.len / s.len, go = s.spec().speed * off, N = s.n, cap = s.cap; let at = s.len, ahead = Infinity;
      for (let i = 0; i < N && left > 0; i++) {
        const j = (s.head + i) % cap; at -= s.gap[j]; let p = Math.min(at + go, s.len, ahead - BELT_GAP); if (p < at) p = at; ahead = p; q.matrix(M16, p * k, 0.155, 0); const e = V.eye, dx = M16[12] - e[0], dy = M16[13] - e[1], dz = M16[14] - e[2], D = dx * dx + dy * dy + dz * dz; if (D > lim * lim) continue;
        const n = s.cnt[j], z = 1 + 0.35 * Math.min(1, (n - 1) / 19), key = ITEM_KEYS[s.typ[j]], lod = D < 90 * V.detail ? 0 : D < 1100 * V.detail ? 1 : 2; if (z > 1) for (let h = 0; h < 11; h++) if (h % 4 < 3) M16[h] *= z; const col = ItemColor[s.typ[j]]; this.crowds.of(MODELS['i_' + key] ? 'i_' + key : 'i_drum', lod).add(M16, 0, 1, 0, (j * 0.37) % 1, col.r, col.g, col.b, 0); left--;
      }
    }
  }

  // ---------------- vehicles ----------------
  trains() {
    const more = TICK * this.V.alpha; if (!this.lines.tracks) return;
    for (const l of this.sim.links.values()) {
      if (!l.path || l.ma !== this.map.id || !l.built) continue; const t = this.lines.tracks.get(l.id); if (!t) continue; const c = t.curve;
      for (const v of l.veh) {
        const f0 = v.move ? U.clamp((v.t + more) / l.time, 0, 1) : 0, f = v.at ? 1 - U.smooth(f0) * 0.35 - f0 * 0.65 : U.smooth(f0) * 0.35 + f0 * 0.65, dir = v.at ? -1 : 1, head = 2.6 + f * Math.max(0, c.len - 5.2), key = Object.keys(v.cargo)[0], col = key ? ItemColor[ITEM_IX[key]] : SITE_GRAY;
        for (let k = 0; k < 3; k++) { c.matrix(M16, head + dir * (1 - k) * 1.72, 0.165, 0, dir < 0); const d = this.see(M16[12], M16[13], M16[14], 1); if (d < 0 || d > 420) continue; this.crowds.of(k ? 'v_wagon' : 'v_loco', this.lod(d, 1)).add(M16, this.V.t, v.move ? 1 : 0, 0, 0, col.r, col.g, col.b, 0); }
      }
    }
  }
  drones() {
    const V = this.V, sim = this.sim, more = TICK * V.alpha;
    for (const f of sim.flights) {
      const a = sim.ent(f.a), b = sim.ent(f.b); if (!a || !b || a.map !== this.map) continue; let t = U.clamp((f.t + more) / f.T, 0, 1); const A = this.map.middle(a), B = this.map.middle(b), s = U.smooth(t), q = f.back ? 1 - s : s, side = f.back ? -0.7 : 0.7;
      const u = U3.norm([0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * q)), go = U3.norm(U3.sub(B, A).map((v) => f.back ? -v : v)), sd = U3.norm(U3.cross(go, u)), lift = Math.min(1, Math.min(t, 1 - t) * 6), h = 2.0 + 2.2 * lift, r = this.R + this.heightCache(u) + h, F = U3.cross(u, sd), p = [0, 1, 2].map((i) => u[i] * r + sd[i] * side * lift), d = this.see(p[0], p[1], p[2], 0.6); if (d < 0 || d > 230) continue;
      const lean = 0.22 * Math.sin(Math.min(1, t * 1.2) * Math.PI); for (let i = 0; i < 3; i++) { const w = F[i] * Math.cos(lean) - u[i] * Math.sin(lean), n = u[i] * Math.cos(lean) + F[i] * Math.sin(lean); M16[i] = sd[i] * 1.25; M16[4 + i] = n * 1.25; M16[8 + i] = -w * 1.25; M16[12 + i] = p[i]; } M16[3] = M16[7] = M16[11] = 0; M16[15] = 1;
      const c = f.back ? SITE_GRAY : ItemColor[ITEM_IX[f.item]]; this.crowds.of('v_drone', this.lod(d, 0.55)).add(M16, V.t, 1, 0, 0, c.r, c.g, c.b, 0);
    }
  }
  // rockets, tugs, climbers, pods: whatever comes and goes between maps
  traffic() {
    const V = this.V, sim = this.sim, more = TICK * V.alpha, stand = new Set();
    for (const l of sim.links.values()) {
      if (l.ma === l.mb || !l.built) continue; const a = sim.ent(l.a), b = sim.ent(l.b); if (!a || !b || (a.map !== this.map && b.map !== this.map)) continue; const type = l.type;
      for (const v of l.veh) {
        const from = v.at ? b : a, to = v.at ? a : b, t = v.t + more; let e = null, h = 0, fire = 0;
        if (!v.move) { e = from; if (e.map !== this.map || stand.has(e.id)) continue; stand.add(e.id); } else if (from.map === this.map && t < 7) { e = from; h = 0.9 * t * t * (1 + t * 0.35); fire = 1; stand.add(e.id); } else if (to.map === this.map && l.time - t < 5) { const q = l.time - t; e = to; h = 1.1 * q * q + q * 0.6; fire = q > 0.15 ? 0.8 : 0; } if (!e) continue;
        const M = this.frameOf(this.map, e), key = Object.keys(v.cargo)[0], c = key ? ItemColor[ITEM_IX[key]] : SITE_GRAY; if (type === 'tug' || type === 'cycler') { this.ship(type === 'tug' ? 'v_tug' : 'v_cycler', M, h, c, fire, V); continue; }
        const y = 0.20 + h; M16.set(M); const k = Math.hypot(M[0], M[1], M[2]), kz = Math.hypot(M[8], M[9], M[10]); for (let i = 0; i < 3; i++) { M16[i] /= k; M16[8 + i] /= kz; M16[12 + i] = M[12 + i] + M[4 + i] * y; } const d = this.see(M16[12], M16[13], M16[14], 3); if (d < 0) continue; this.crowds.of('v_rocket', this.lod(d, 1.6)).add(M16, V.t, 1, 0, 0, c.r, c.g, c.b, 0);
        if (fire) { const p = [0, 1, 2].map((i) => M16[12 + i] + M[4 + i] * 0.2), dn = [-M[4], -M[5], -M[6]]; this.plumes.add(p, dn, 0.26, 2.6 + Math.min(5, h * 0.4), 2.2, [2.4, 1.7, 0.9], [1.8, 0.6, 0.12], 3.2 * fire, 0.8, V.t); if (this.puffs && V.dtSim > 0 && this.world.look && d < 200) for (let i = 0; i < (h < 14 ? 3 : 1); i++) { const w = Math.random() * 6.28, s = (h < 8 ? 3.4 : 0.8) * (0.5 + Math.random()); this.puffs.add(h < 8 ? Site.at(M, [Math.cos(w) * 0.6, 0.35, Math.sin(w) * 0.6]) : p, [0, 1, 2].map((q) => (M[q] * Math.cos(w) + M[8 + q] * Math.sin(w)) * s + M[4 + q] * (h < 8 ? 0.4 : -1.5)), 2.6 + Math.random(), 0.45, 2.2, [0.86, 0.84, 0.82], this.map.def.air ? 0.5 : 0.22, 1.1); } }
      }
      if (type === 'driver' && a.map === this.map) { const M = this.frameOf(this.map, a), sl = 0.36; for (const p of l.pk) { const t = p.t + more; if (t > 2.4) continue; const s = 10 * t + 40 * t * t, at = Site.at(M, [0, 2.4 + s * sl, -4.2 - s]); this.pod(at, [0, 1, 2].map((i) => -M[8 + i] + M[4 + i] * sl), Object.keys(p.cargo)[0], V); } }
      if (type === 'driver' && b.map === this.map) { const M = this.frameOf(this.map, b); for (const p of l.pk) { const q = l.time - p.t - more; if (q > 2 || q < 0) continue; const s = q * 26; this.pod(Site.at(M, [s * 0.5, 1.4 + s * 0.8, s * 0.2]), [0, 1, 2].map((i) => -(M[i] * 0.5 + M[4 + i] * 0.8 + M[8 + i] * 0.2)), Object.keys(p.cargo)[0], V); } }
      if (type === 'elevator') { const e = a.map.def.orbit ? b : a, o = e === a ? b : a; if (e.map === this.map) this.climb(l, e, o, more, V); }
    }
    for (const [id, c] of this.cables) if (c.seen !== V.frame) { this.group.remove(c.mesh); c.mesh.geometry.dispose(); this.cables.delete(id); }
    for (const q of sim.missions) if (q.map === this.map.id && q.T - q.t < 6) { const left = Math.max(0, q.T - q.t - more), M = this.place(this.map, 'hub', q.x, q.y, 0), h = left * left * 1.4; for (let i = 0; i < 3; i++) M[12 + i] += M[4 + i] * h; this.crowds.of('hub', 0).add(M, 0, 1, 0, 0, 1, 1, 1, 0); if (left > 0.1) for (const s of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) this.plumes.add(Site.at(M, [s[0] * 1.4, 0.1, s[1] * 1.4]), [-M[4], -M[5], -M[6]], 0.22, 4, 2, [2.2, 1.7, 1.0], [1.6, 0.6, 0.2], 3, 0.8, V.t); }
  }
  ship(name, M, h, c, fire, V) { const o = Site.at(M, [0, 2.6, -3.4 - h * 1.6]); for (let i = 0; i < 3; i++) { M16[i] = M[i]; M16[4 + i] = M[4 + i]; M16[8 + i] = M[8 + i]; M16[12 + i] = o[i]; } M16[3] = M16[7] = M16[11] = 0; M16[15] = 1; const d = this.see(o[0], o[1], o[2], 4); if (d < 0) return; this.crowds.of(name, this.lod(d, 2)).add(M16, V.t, 1, 0, 0, c.r, c.g, c.b, 0); if (fire) this.plumes.add(Site.at(M16, [0, 0, name === 'v_tug' ? 1.7 : 4.4]), [M[8], M[9], M[10]], name === 'v_tug' ? 0.3 : 0.7, 7, 2.4, [1.0, 1.3, 2.2], [0.4, 0.6, 1.8], 2.4, 1, V.t); }
  pod(p, dir, key, V) { const d = this.see(p[0], p[1], p[2], 1); if (d < 0) return; const f = U3.norm(dir), u0 = U3.norm(p), s = U3.norm(U3.cross(f, u0)), u = U3.cross(s, f), c = key ? ItemColor[ITEM_IX[key]] : SITE_GRAY; for (let i = 0; i < 3; i++) { M16[i] = s[i]; M16[4 + i] = u[i]; M16[8 + i] = -f[i]; M16[12 + i] = p[i]; } M16[3] = M16[7] = M16[11] = 0; M16[15] = 1; this.crowds.of('v_pod', this.lod(d, 0.4)).add(M16, 0, 1, 0, 0, c.r, c.g, c.b, 0); }
  climb(l, e, o, more, V) {
    const M = this.frameOf(this.map, e), up = [M[4], M[5], M[6]], top = this.world.shell, r0 = Math.hypot(M[12], M[13], M[14]) + 4.4, B = o.map.middle(o), arc = Math.acos(U.clamp(U3.dot(up, B), -1, 1)) * top, H = top - r0, L = H + arc; let n = 0;
    for (const p of l.pk) { const f = U.clamp((p.t + more) / l.time, 0, 1), down = p.back === (e === l.a || this.sim.ent(l.a) === e), s = (down ? 1 - f : f) * L; if (++n > 60) break; const c = ItemColor[ITEM_IX[Object.keys(p.cargo)[0]]] || SITE_GRAY; let u = up, r = r0 + Math.min(s, H); if (s > H && arc > 0.01) u = U3.norm([0, 1, 2].map((i) => up[i] + (B[i] - up[i]) * (s - H) / arc)); const d = this.see(u[0] * r, u[1] * r, u[2] * r, 1); if (d < 0 || d > 500) continue; this.stand(u, r, 0, 1); for (let i = 0; i < 3; i++) M16[12 + i] += M16[8 + i] * (down ? 0.36 : -0.36); this.crowds.of('v_climber', this.lod(d, 0.8)).add(M16, 0, 1, 0, 0, c.r, c.g, c.b, 0); }
  }

  // ---------------- rocks, trees and what lies on deposits ----------------
  scatter() {
    const V = this.V, g = this.grid, S = 9, reach = Math.min(120, 58 * V.near), at = U3.norm(V.at), h = Math.hypot(...V.eye) - this.R; if (h > 210) return;
    const [cx, cy] = g.locate(at), row0 = Math.floor(cy / S), span = Math.ceil(reach / S); let made = 0;
    for (let j = row0 - span; j <= row0 + span; j++) {
      if (j < 0 || j * S >= g.h) continue; const y = Math.min(g.h - 1, j * S + S / 2), sin = Math.sin((y + 0.5) * Math.PI / g.h), n = Math.max(1, Math.round(g.n * sin / S)), i0 = Math.floor(cx / g.cols[Math.min(g.h - 1, Math.floor(cy))] * n), w = Math.min(Math.floor(n / 2), span);
      for (let i = i0 - w; i <= i0 + w; i++) {
        const k = j * 4096 + ((i % n) + n) % n; let c = this.cells.get(k); if (!c) { const l = (((i % n) + n) % n + 0.5) / n * TAU, t = (j * S + S / 2) * Math.PI / g.h, u = [Math.sin(t) * Math.sin(l), Math.cos(t), Math.sin(t) * Math.cos(l)]; if (g.dist(u, at) > reach + 6) continue; if (made > 5 && !this.world.stage.hurry) continue; made++; c = this.sow(k, j * S, S, l, TAU / n, u); this.cells.set(k, c); }
        const r = this.R, d = this.see(c.u[0] * r, c.u[1] * r, c.u[2] * r, S * 0.8); if (d < 0 || d > reach * 2.6) continue;
        for (const q of c.L) { if (this.map.occ[q.i] || this.map.lines[q.i]) continue; const M = q.M, D = Math.hypot(M[12] - V.eye[0], M[13] - V.eye[1], M[14] - V.eye[2]); if (D > (q.g ? 34 * V.near : q.s * 125 * V.near)) continue; this.crowds.of(q.n, D < 16 * V.detail * q.s + 6 ? 0 : D < 42 * V.detail * q.s + 14 ? 1 : 2).add(M, V.t, 0, 0, q.r, q.c[0], q.c[1], q.c[2], 0); }
      }
    }
    if (this.cells.size > 900) { let k = 0; for (const key of this.cells.keys()) { this.cells.delete(key); if (++k > 300) break; } }
  }
  sow(key, y0, S, lon, dl, uc) {
    const m = this.map, g = this.grid, r = U.rng((key ^ m.seed) >>> 0 || 1), L = [], b = m.def.body, land = m.land, look = LOOK[b], base = [look.rock, look.mid].map(lin), P = this.world.bio; const put = (n, u, s, col, i, sink) => { const h = land.height(u); if (m.def.sea && h < 0.12 && n !== 'n_rock2') return; const M = new Float32Array(16); this.stand(u, this.R + h - (sink || 0.04), r() * 6.28, s, M); L.push({ n, M, s, c: col, i, r: r(), g: n === 'n_grass' || n === 'n_herb' }); };
    const many = b === 'earth' ? 34 : 15;
    for (let q = 0; q < many; q++) {
      const y = y0 + r() * S, l = lon + (r() - 0.5) * dl; if (y < 1 || y >= g.h - 1) continue; const t = y * Math.PI / g.h, u = [Math.sin(t) * Math.sin(l), Math.cos(t), Math.sin(t) * Math.cos(l)], [x, yy] = g.locate(u), i = g.ix(Math.floor(x), Math.floor(yy)), T = m.terrain[i], k = r(), v = 0.75 + r() * 0.5; if (T === T_LIQUID) continue; const c = base[r() < 0.6 ? 0 : 1], tint = [c.r * 1.7 * v, c.g * 1.7 * v, c.b * 1.7 * v];
      if (m.dep[i]) { if (k < 0.55) { const it = ITEM_KEYS[m.dep[i] - 1]; put('n_' + it, u, 0.55 + r() * 0.55, tint, i, 0.02); } continue; }
      if (b === 'earth' && T !== T_ROUGH) { const f = P.fbm(u[0] * 7.5, u[1] * 7.5, u[2] * 7.5, 3) + 0.10, cold = Math.abs(u[1]) > 0.62; if (Math.abs(u[1]) < 0.86 && k < U.clamp(f * 3.2, 0.02, 0.85)) { put(cold || r() < 0.35 ? 'n_pine' : 'n_tree', u, 0.95 + r() * 0.8, [1, 1, 1], i, 0.05); continue; } if (k > 0.86) { put('n_bush', u, 0.6 + r() * 0.6, [1, 1, 1], i, 0.05); continue; } if (k < 0.90 && q > 8) continue; }
      if (T === T_ROUGH ? k < 0.5 : k < (b === 'earth' ? 0.10 : 0.30)) { const big = Math.pow(r(), 3); put(['n_rock0', 'n_rock1', 'n_rock2'][Math.floor(r() * 3)], u, 0.30 + big * (T === T_ROUGH ? 1.9 : 1.1), tint, i, 0.06); }
    }
    if (b === 'earth') for (let q = 0; q < 90; q++) { // grass, only drawn close by
      const y = y0 + r() * S, l = lon + (r() - 0.5) * dl; if (y < 1 || y >= g.h - 1) continue; const t = y * Math.PI / g.h, u = [Math.sin(t) * Math.sin(l), Math.cos(t), Math.sin(t) * Math.cos(l)]; if (Math.abs(u[1]) > 0.78) continue; const [x, yy] = g.locate(u), i = g.ix(Math.floor(x), Math.floor(yy)); if (m.terrain[i] || m.dep[i]) continue; const f = P.fbm(u[0] * 19, u[1] * 19, u[2] * 19, 2); if (f < -0.12 + r() * 0.3) continue; const v = 0.8 + r() * 0.4; put(r() < 0.10 ? 'n_herb' : 'n_grass', u, 0.7 + r() * 0.7, [v * 0.55, v * 0.60, v * 0.55], i, 0.02);
    }
    return { u: uc, L };
  }

  // a building that is only being considered
  ghost(p) { const M = this.place(this.map, p.type, p.x, p.y, p.rot || 0), md = Models.get(p.type), c = p.bad ? [1.0, 0.22, 0.16] : [0.35, 1.0, 0.62]; const d = this.see(M[12], M[13], M[14], md.size.r); if (d < 0) return; for (let i = 0; i < 3; i++) M[12 + i] += M[4 + i] * 0.02; this.crowds.of(p.type, this.lod(d, md.size.r), true).add(M, this.V.t, 0.6, 0, 0, c[0], c[1], c[2], 0); }

  dispose() { this.lines.dispose(); this.crowds.dispose(); for (const c of this.cables.values()) c.mesh.geometry.dispose(); }
}
// light that falls on the ground round a building at night: color, reach, strength
const POOL = { any: [[1.0, 0.80, 0.55], 1.9, 1.7], smelter: [[1.0, 0.50, 0.18], 2.3, 3.4], lab: [[0.55, 0.78, 1.0], 1.9, 2.4], fission: [[0.45, 0.80, 1.0], 1.9, 2.4], fusion: [[0.70, 0.62, 1.0], 1.9, 3], pad: [[1.0, 0.86, 0.66], 1.7, 2.6], mine: [[1.0, 0.84, 0.60], 1.9, 1.6] };
class Pools {
  constructor(group) {
    this.cap = 512; this.n = 0; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.geo = g; this.A = {}; for (const [k, w] of [['iX', 4], ['iZ', 3], ['iU', 3], ['iK', 3]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * w), w).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.A[k] = a; }
    // brightens what is already there, so the ground keeps its own color
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -20, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, vertexShader: 'attribute vec4 iX; attribute vec3 iZ, iU, iK; varying vec2 q; varying vec3 c; void main() { q = position.xz; c = iK; vec3 p = iX.xyz + (iZ * position.z + cross(iU, iZ) * position.x) * iX.w; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }', fragmentShader: 'varying vec2 q; varying vec3 c; void main() { float r = length(q); if (r > 1.0) discard; float a = pow(1.0 - r, 1.6); gl_FragColor = vec4(c * a, 0.0); }' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; group.add(this.mesh);
  }
  add(M, r, c, k) { if (this.n >= this.cap) return; const i = this.n++, A = this.A, l = Math.hypot(M[8], M[9], M[10]); A.iX.array.set([M[12] + M[4] * 0.35, M[13] + M[5] * 0.35, M[14] + M[6] * 0.35, r], i * 4); A.iZ.array.set([M[8] / l, M[9] / l, M[10] / l], i * 3); A.iU.array.set([M[4], M[5], M[6]], i * 3); A.iK.array.set([c[0] * k, c[1] * k, c[2] * k], i * 3); }
  flush() { this.geo.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const k in this.A) this.A[k].needsUpdate = true; this.n = 0; }
}
const V_SIZE = (r) => Math.max(0.35, r);
const SITE_GRAY = new THREE.Color(0.55, 0.58, 0.62);
const CableMat = { get() { return this.m || (this.m = Mat.patch(new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.45, metalness: 0.8 }), { key: 'cable', uniforms: {} })); } };
