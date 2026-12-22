'use strict';

// One map as the player sees it: the camera, what is under the cursor, the marks
// drawn on the ground, and the flat layer of signs and words on top.
//
// cam.u is the point looked at, cam.f the way that is up on the screen (a
// direction along the ground), cam.d the distance and cam.p the tilt. The
// direction is carried along as the camera moves, so the poles are nothing special.
//
// cam is where the player wants to look. What is drawn, this.eye, follows it
// smoothly (js/gfx/camera.js). Moving the camera reckons with an even ball, not
// with the hills, so that dragging and zooming are never thrown about by them.

const ST_COLOR = { run: INK.good, noinput: INK.warn, blocked: INK.blue, nopower: INK.bad, wait: '#8a97b0', off: '#5b6780', idle: '#8a97b0', norecipe: INK.warn, worn: INK.warn };
const FONT = '"DIN Alternate", Bahnschrift, "Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif';
const LINE_EDGE = [null, '#667aa6', '#8fc7ff', '#e0b8ff'];
let FOV = 42;
const D_MIN = 5.5, P_MAX = 1.5;
const rgba = (hex, a, k) => { const c = lin(hex); k = k || 1; return [c.r * k, c.g * k, c.b * k, a]; };

class MapView {
  constructor(canvas, app) {
    this.app = app; this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.gl = $('#world'); this.stage = new Stage(this.gl);
    this.dpr = 1; this.cw = 800; this.ch = 600; this.cam = { u: [0, 0, 1], f: [0, 1, 0], d: 34, p: 0.72 }; this.goal = null; this.cams = {}; this.sim = null; this.map = null; this.mouse = { x: 0, y: 0, inside: false };
    this.overlay = null; this.fx = []; this.alphaT = 0; this.alpha = 0; this.t = 0; this.ts = 0; this.dtSim = 0; this.hover = null; this.sel = new Set(); this.selSeg = null; this.selLink = null; this.tool = null; this.box = null; this.preview = null; this.poses = {};
    this.paint = null; this.tan = Math.tan(FOV * Math.PI / 360);
  }
  // pixels a tile covers at the middle of the screen
  get ppt() { return this.ch / (2 * this.tan * (this.now ? this.now.dist : this.cam.d)); }

  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect(); this.dpr = Math.min(2, window.devicePixelRatio || 1); this.cw = r.width || 800; this.ch = r.height || 600; this.canvas.width = Math.round(this.cw * this.dpr); this.canvas.height = Math.round(this.ch * this.dpr);
    for (const c of [this.canvas, this.gl]) { c.style.width = this.cw + 'px'; c.style.height = this.ch + 'px'; } this.stage.resize(this.cw, this.ch, window.devicePixelRatio || 1);
  }

  setMap(map) {
    if (this.map) this.cams[this.map.id] = JSON.parse(JSON.stringify(this.cam)); this.map = map; this.goal = null; const c = this.cams[map.id];
    if (c) this.cam = JSON.parse(JSON.stringify(c)); else { const u = map.grid.unit(map.landing.x + 0.5, map.landing.y + 0.5); this.cam = { u, f: MapView.north(u), d: 34, p: 0.72 }; }
    this.eye = null; this.passage = null; this.now = null; this.site = null; this.stage.hurry = true; this.sel.clear(); this.selSeg = null; this.selLink = null; this.fx.length = 0; if (this.stage.worlds.get(map.def.body)) this.stage.worlds.get(map.def.body).puffs.clear();
  }
  static north(u) { const n = Math.abs(u[1]) > 0.999 ? [0, 0, -1] : [0, 1, 0]; return U3.norm(U3.sub(n, U3.mul(u, U3.dot(n, u)))); }

  // ---------------- the camera ----------------
  heightAt(u) { const m = this.map; return m.def.space || m.def.gas ? 0 : Math.max(0, m.land.height(u)); }
  tilt(d, p) { const R = this.map.R; return p * (1 - U.smooth((d - R * 0.7) / (R * 1.5))); }
  // a camera h above the even ball, as a place and three directions
  frame(c, h) {
    const T = U3.mul(c.u, this.map.R + h), p = this.tilt(c.d, c.p), cp = Math.cos(p), sp = Math.sin(p), b = U3.norm([0, 1, 2].map((i) => c.u[i] * cp - c.f[i] * sp)), r = U3.norm(U3.cross(c.f, b));
    return { p: [0, 1, 2].map((i) => T[i] + b[i] * c.d), r, u: U3.cross(b, r), b, at: T, dist: c.d };
  }
  follow() { if (!this.eye) { this.eye = new Follow(this.cam, this.heightAt(this.cam.u)); this.h0 = this.eye.h; this.clearHills(1); } return this.eye; }
  // keep above the hills, looking a little way ahead
  clearHills(dt) {
    const e = this.eye, c = this.frame(e.see(), e.h), l = Math.hypot(...c.p), n = U3.mul(c.p, 1 / l), k = Math.max(1, e.see().d * 0.05) / this.map.R, alt = l - this.map.R; if (alt > 40) { e.clear(0, 0, dt); return; }
    let top = this.heightAt(n); const here = top; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, -2]]) top = Math.max(top, this.heightAt(U3.norm([0, 1, 2].map((i) => n[i] + (c.r[i] * x - c.b[i] * y) * k)))); e.clear(top + 1.3 - alt, here + 0.5 - alt, dt);
  }
  pose() { const e = this.follow(), c = this.frame(e.see(), e.h); if (e.lift) { const q = U3.mul(U3.norm(c.p), e.lift); c.p = U3.add(c.p, q); c.at = U3.add(c.at, q); } return this.passage ? this.passage.to(c) : c; }
  glideOn(dt) { this.glide(dt); const e = this.follow(); e.step(this.cam, dt, (u) => this.heightAt(u), this.map.R); this.h0 = e.h; this.clearHills(dt); if (this.passage && !this.passage.step(dt)) this.passage = null; this.now = null; }
  ray(sx, sy) { const c = this.now || (this.now = this.pose()), x = (sx / this.cw * 2 - 1) * this.tan * this.cw / this.ch, y = (1 - sy / this.ch * 2) * this.tan; return [c.p, U3.norm([0, 1, 2].map((i) => c.r[i] * x + c.u[i] * y - c.b[i]))]; }
  static sphere(o, d, r) { const b = U3.dot(o, d), c = U3.dot(o, o) - r * r, h = b * b - c; if (h < 0) return -1; const s = Math.sqrt(h), t = -b - s; return t > 0 ? t : -b + s; }
  // the point on the ground under a point on the screen, or null
  groundAt(sx, sy) {
    const [o, d] = this.ray(sx, sy), R = this.map.R; let t = MapView.sphere(o, d, R + (this.h0 || 0)); if (t < 0) t = MapView.sphere(o, d, R); if (t < 0) return null; if (this.map.def.space || this.map.def.gas) return U3.norm(U3.add(o, U3.mul(d, t)));
    for (let i = 0; i < 5; i++) { const u = U3.norm(U3.add(o, U3.mul(d, t))), q = MapView.sphere(o, d, R + this.heightAt(u)); if (q < 0) return u; if (Math.abs(q - t) < 0.01) return u; t = t + (q - t) * 0.85; } return U3.norm(U3.add(o, U3.mul(d, t)));
  }
  // tile under a point on the screen. A tall building in front counts, unless
  // the ground itself is wanted
  toWorld(sx, sy, solid) {
    const u = this.groundAt(sx, sy), g = this.map.grid; if (!u) return { x: -1, y: -1, off: true }; let [x, y] = g.locate(u);
    if (solid && this.map.ents.size) { const [o, d] = this.ray(sx, sy), end = U3.mul(u, this.map.R + (this.h0 || 0)), L = Math.hypot(...U3.sub(end, o)), slope = Math.max(0.12, -U3.dot(d, u)), back = Math.min(L * 0.8, 5.6 / slope), n = 16; for (let i = 0; i < n; i++) { const p = U3.add(o, U3.mul(d, L - back * (1 - i / n))), l = Math.hypot(...p), v = U3.mul(p, 1 / l), [a, b] = g.locate(v), e = this.map.entAt(Math.floor(a), U.clamp(Math.floor(b), 0, g.h - 1)); if (e && e.built && l - this.map.R - this.heightAt(v) < Models.get(e.type).size.y * 0.86) { x = a; y = b; break; } } }
    return { x, y, u };
  }
  // screen place of a point; hidden is true behind the world
  project(p) { const c = this.now || (this.now = this.pose()), v = U3.sub(p, c.p), z = -U3.dot(v, c.b); if (z < 0.05) return { x: -999, y: -999, hidden: true }; const x = U3.dot(v, c.r) / z / this.tan, y = U3.dot(v, c.u) / z / this.tan, R = this.map.def.kind === 'sun' ? 250 : Cosmos.radius(this.map.def.body), t = MapView.sphere(c.p, U3.norm(v), R * 0.985); return { x: this.cw / 2 + x * this.ch / 2, y: this.ch / 2 - y * this.ch / 2, z, hidden: t > 0 && t < Math.hypot(...v) }; }
  toScreen(x, y, lift) { const g = this.map.grid, u = g.unit(x, U.clamp(y, 0, g.h - 0.001)); return this.project(U3.mul(u, this.map.R + this.heightAt(u) + (lift || 0))); }

  // turn the world so that the ground at a comes to b
  carry(a, b) { const c = this.cam, ax = U3.cross(a, b), s = Math.hypot(...ax); if (s < 1e-9) return; const k = U3.mul(ax, 1 / s), t = Math.atan2(s, U3.dot(a, b)), co = Math.cos(t), si = Math.sin(t), rot = (v) => { const w = U3.cross(k, v), d = U3.dot(k, v); return [0, 1, 2].map((i) => v[i] * co + w[i] * si + k[i] * d * (1 - co)); }; c.u = U3.norm(rot(c.u)); c.f = rot(c.f); c.f = U3.norm(U3.sub(c.f, U3.mul(c.u, U3.dot(c.f, c.u)))); this.now = null; }
  // where a point on the screen meets the even ball, for the camera that is wanted
  shell(sx, sy) { const h = this.follow().h, c = this.frame(this.cam, h), x = (sx / this.cw * 2 - 1) * this.tan * this.cw / this.ch, y = (1 - sy / this.ch * 2) * this.tan, d = U3.norm([0, 1, 2].map((i) => c.r[i] * x + c.u[i] * y - c.b[i])), t = MapView.sphere(c.p, d, this.map.R + h); return t > 0 ? U3.norm(U3.add(c.p, U3.mul(d, t))) : null; }
  // move the middle of the view as the ground at a goes to b, at most a given angle, without turning the view
  shift(a, b, most) { const ax = U3.cross(a, b), s = Math.hypot(...ax); if (s < 1e-12) return; const t = Math.min(most, Math.atan2(s, U3.dot(a, b))), k = U3.mul(ax, 1 / s), u = this.cam.u, w = U3.cross(k, u), d = U3.dot(k, u), co = Math.cos(t), si = Math.sin(t); this.carry(u, U3.norm([0, 1, 2].map((i) => u[i] * co + w[i] * si + k[i] * d * (1 - co)))); }
  // hold the ground under the cursor, but near the horizon do not race
  drag(x0, y0, x1, y1) { const a = this.shell(x0, y0), b = this.shell(x1, y1); if (a && b) this.shift(b, a, 2.5 * Math.hypot(x1 - x0, y1 - y0) * this.perPixel()); else this.pan((x1 - x0) * 1.5, (y1 - y0) * 1.5); this.goal = null; }
  // angle along the ground that one pixel covers at the middle of the screen
  perPixel() { return 2 * this.tan * this.cam.d / this.ch / this.map.R; }
  // slide by pixels
  pan(dx, dy) { const c = this.cam, k = this.perPixel(), r = U3.cross(c.f, c.u), v = U3.norm([0, 1, 2].map((i) => c.u[i] - r[i] * dx * k + c.f[i] * dy * k)); this.carry(c.u, v); this.goal = null; }
  orbit(dx, dy) { const c = this.cam, a = dx * 0.0055 * CAMERA.turn, r = U3.cross(c.f, c.u), co = Math.cos(a), s = Math.sin(a); c.f = U3.norm([0, 1, 2].map((i) => c.f[i] * co + r[i] * s)); c.p = U.clamp(c.p - dy * 0.0045 * CAMERA.turn, 0, P_MAX); this.now = null; }
  zoomAt(sx, sy, f) { const a = this.shell(sx, sy), c = this.cam, d = c.d; this.goal = null; c.d = U.clamp(c.d / f, D_MIN, this.far()); this.now = null; const b = a && (f > 1 || c.d < this.map.R) ? this.shell(sx, sy) : null; if (b) this.shift(b, a, 1.6 * Math.abs(c.d - d) / this.map.R); }
  // past this distance the view opens out to the whole system
  far() { return this.map.R * 2.6; }
  // glide to a place; now: jump
  look(u, d, now) { const c = this.cam; if (now) { this.carry(c.u, u); if (d) c.d = d; this.goal = null; this.eye = null; return; } this.goal = { u, d: d || c.d }; }
  lookAt(e, d, now) { this.look(e.u || this.map.middle(e), d, now); }
  northUp() { this.goal = { u: this.cam.u, d: this.cam.d, f: MapView.north(this.cam.u) }; }
  glide(dt) {
    const g = this.goal, c = this.cam; if (!g) return; const k = 1 - Math.exp(-dt * 5.5), v = U3.norm([0, 1, 2].map((i) => c.u[i] + (g.u[i] - c.u[i]) * k)); if (U3.dot(c.u, g.u) > -0.95) this.carry(c.u, v); else { const s = U3.cross(c.f, c.u); this.carry(c.u, U3.norm([0, 1, 2].map((i) => c.u[i] + s[i] * k))); } c.d = Math.exp(U.lerp(Math.log(c.d), Math.log(g.d), k)); if (g.f) { const f = U3.add(U3.mul(c.f, 1 - k), U3.mul(g.f, k)); c.f = U3.norm(U3.sub(f, U3.mul(c.u, U3.dot(f, c.u)))); } this.now = null;
    if (U3.dot(c.u, g.u) > 1 - 1e-9 && Math.abs(c.d / g.d - 1) < 0.003 && (!g.f || U3.dot(c.f, g.f) > 0.99999)) this.goal = null;
  }

  see(e) { const u = e.u || this.map.middle(e), q = this.project(U3.mul(u, this.map.R)); return !q.hidden && q.x > -60 && q.y > -60 && q.x < this.cw + 60 && q.y < this.ch + 60; }

  // ---------------- one frame ----------------
  // maps to draw: this one, and the ground or orbit that belongs to it
  maps() { const m = this.map, s = this.sim.maps, L = [m], b = m.def.body, o = m.def.orbit ? s[b] : s[b + '_o']; if (o && o !== m) L.push(o); return L; }
  still() { return Cosmos.still; }

  draw(dt, alpha) {
    const m = this.map, st = this.stage; this.t += dt; this.alpha = alpha; this.glideOn(dt); const c = this.now = this.pose(); st.resize(this.cw, this.ch, window.devicePixelRatio || 1); this.stage.cam.fov = FOV;
    const w = st.world(m.def.body, this.sim), site = this.site = w.site(this, m); if (!this.paint || this.paint.view !== site) { if (this.paint) for (const p of [this.paint, this.base]) p.mesh.parent && p.mesh.parent.remove(p.mesh); this.paint = new Paint(site, 0.13); this.base = new Paint(site, 0.09); this.baseKey = ''; }
    this.paint.clear(); const ghosts = this.marksOn(this.paint, dt); this.standing(dt);
    if (w.ground && w.ground.u) { const t = this.tool, on = t && t.kind !== 'land' && !m.def.space ? 1 : t && t.kind === 'land' ? 0.7 : 0; w.ground.u.uGrid.value = U.lerp(w.ground.u.uGrid.value, c.dist < 260 ? on : 0, Math.min(1, dt * 9)); const a = this.mouse.inside && this.groundAt(this.mouse.x, this.mouse.y); if (a) w.ground.u.uGridAt.value.set(...a); w.ground.u.uGridR.value = U.clamp(c.dist * 0.8, 14, 90); }
    st.busy = false; st.render({ view: this, body: m.def.body, map: m, maps: this.maps(), cam: c, at: c.at, dist: c.dist, sim: this.sim, t: this.sky(), time: this.t, dt, dtSim: this.dtSim, alpha, fov: FOV, ghosts, paint: [this.base, this.paint], exposure: this.exposure(dt), fade: this.fade || 0, starK: this.starK(c) });
    this.signs(dt);
  }
  sky() { return this.sim ? this.sim.time * 1 + this.alpha * TICK : 0; }
  // eyes get used to the dark
  exposure(dt) { const s = this.stage.sunNow, m = this.map; let e = 1; if (s && m.def.kind !== 'sun') { const d = U3.dot(U3.norm(this.now ? this.now.at : this.cam.u), s); e = U.lerp(2.3, 1.0, U.smooth((d + 0.2) / 0.5)); } else if (m.def.kind === 'sun') e = 0.82; this.ex = U.lerp(this.ex || e, e, Math.min(1, dt * 1.5)); return this.ex; }
  starK(c) { const l = LOOK[this.map.def.body]; if (!l || !l.air || !this.stage.sunNow) return 1; const h = Math.hypot(...c.p) - this.map.R, s = U3.dot(U3.norm(c.p), this.stage.sunNow); return U.lerp(1, U.clamp(h / 200, 0.12, 1), U.smooth((s + 0.1) / 0.3) * (l.airK || 1)); }

  // ---------------- marks on the ground ----------------
  // overlays change slowly and are kept between frames
  standing(dt) {
    const p = this.base, m = this.map, o = this.overlay, reach = o === 'power' || (this.tool && this.tool.kind === 'build'); this.baseT = (this.baseT || 0) - dt; const key = [o, reach, m.id, m.version].join(); if (key === this.baseKey && (this.baseT > 0 || (o !== 'heat' && o !== 'traffic' && o !== 'trouble'))) return; this.baseKey = key; this.baseT = 0.7; p.clear(); const near = (u, r) => m.grid.dist(u, this.cam.u) < r + this.cam.d * 2.2 + 40;
    if (o === 'heat') this.heatOn(p); if (reach) { let n = 0; for (const e of m.ents.values()) if (e.d.reach && near(m.middle(e), e.d.reach) && n++ < 90) { const u = m.middle(e); p.disc(u, e.d.reach, [1.0, 0.86, 0.35, o === 'power' ? 0.10 : 0.06]); if (o === 'power') p.circle(u, e.d.reach, 0.12, [1.0, 0.86, 0.35, 0.55]); } }
    if (o === 'traffic' && this.site) for (const c of this.site.lines.list) { const s = c.s; if (!s.built) continue; const f = Math.min(1, s.flow / beltRate(s.kind, s.tier)), stuck = s.n > 2 && s.flow < 0.05 && s.gap[s.head] === 0; p.along(c.curve, 0.5, stuck ? rgba(INK.blue, 0.85) : f < 0.02 ? [0.35, 0.4, 0.5, 0.6] : rgba(f < 0.6 ? U.mix('#3f9f7a', INK.warn, f / 0.6) : U.mix(INK.warn, INK.bad, (f - 0.6) / 0.4), 0.85), 0.46); }
    if (o === 'trouble') for (const e of m.ents.values()) { if (!e.built || e.d.link || !near(m.middle(e), 5)) continue; const t = this.trouble(e), slow = !t && e.d.power > 0 && e.speed < 0.97, c = t ? ST_COLOR[t] : slow ? INK.warn : e.st === 'off' || e.st === 'idle' ? '#5b6780' : INK.good; p.rect(e.x, e.y, e.w, e.h, rgba(c, t ? 0.75 : 0.42), 0.45); p.outline(e.x, e.y, e.w, e.h, rgba(c, 0.95), 0.14, 0.45); }
    if (o === 'range') { for (const e of this.sim.nodes) { if (e.map !== m) continue; const u = m.middle(e), r = this.sim.droneRange(e); if (!near(u, r)) continue; p.disc(u, r, [0.3, 1.0, 0.45, 0.045]); p.circle(u, r, 0.14, [0.35, 1.0, 0.5, 0.55]); for (const n of e.near || []) if (n.e.id > e.id) p.line(this.between(u, m.middle(n.e)), 0.14, [0.35, 1, 0.5, 0.8], false, 1.2); } }
    if (m.def.kind === 'sun') { const g = m.grid, L = [[], [], [], []], b = STAR.BAND * Math.PI / 180; for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU; for (const [k, q] of [[0, b], [1, -b]]) { const c = Math.cos(q), s = Math.sin(q); L[k].push(Cosmos.toLocal('sun', [c * Math.sin(a), s, c * Math.cos(a)], 0)); } } p.line(L[0], 0.35, [0.45, 0.7, 1.0, 0.45], true, 3); p.line(L[1], 0.35, [0.45, 0.7, 1.0, 0.45], true, 3); if (this.tool) this.gridShell(p); }
    else if (m.def.space && this.tool) this.gridShell(p);
  }
  // space has no ground to draw a grid on, so lay one out
  gridShell(p) { const m = this.map, g = m.grid, [cx, cy] = g.locate(this.cam.u), y0 = Math.floor(cy), w = 24, c = [0.45, 0.75, 1.0, 0.20]; for (let y = Math.max(0, y0 - w); y <= Math.min(g.h - 1, y0 + w); y++) { const k = g.cols[y], x0 = Math.floor(cx / g.cols[y0] * k), L = []; for (let x = x0 - w; x <= x0 + w; x += 4) L.push(g.unitIn(x, y, y)); p.line(L, y && g.cols[y - 1] !== k ? 0.09 : 0.028, y && g.cols[y - 1] !== k ? [1, 0.7, 0.3, 0.7] : c); } for (const [r0, r1, k] of g.bands) { const a = Math.max(r0, y0 - w), b = Math.min(r1, y0 + w + 1); if (b <= a) continue; const x0 = Math.floor(cx / g.cols[y0] * k); for (let x = x0 - w; x <= x0 + w + 1; x++) { const L = []; for (let y = a; y < b; y += 4) L.push(g.unitIn(x, y, a)); L.push(g.unitIn(x, b, a)); p.line(L, 0.028, c); } } }
  heatOn(p) { const m = this.map; if (!m.heat || !m.def.cool || m.def.cool === Infinity) return; const c = Network.heatCells(m); for (let k = 0; k < c.n; k++) { if (!m.heat[k] || m.grid.dist(c.mid[k], this.cam.u) > this.cam.d * 2.4 + 60) continue; const t = m.heat[k] / m.cool[k]; if (t < 0.02) continue; const col = t > 1 ? [1.0, 0.12, 0.05, Math.min(0.62, 0.3 + t * 0.12)] : [0.10 + 0.9 * t, 0.45 - 0.2 * t, 0.8 - 0.7 * t, 0.34]; p.disc(c.mid[k], HEAT_CELL * 0.5, col); p.circle(c.mid[k], HEAT_CELL * 0.5, 0.1, [col[0], col[1], col[2], 0.7]); } }
  between(a, b) { const n = Math.max(2, Math.ceil(this.map.grid.dist(a, b) / 2)), L = []; for (let i = 0; i <= n; i++) L.push(U3.norm([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * i / n))); return L; }

  // selection, boxes and the tool in hand. Returns the buildings to show as ghosts
  marksOn(p, dt) {
    const m = this.map, g = m.grid, W = [1, 1, 1, 0.95], wd = Math.max(0.07, 1.9 / this.ppt), pulse = 0.05 * Math.sin(this.t * 4); const ghosts = [];
    for (const id of this.sel) { const e = m.ents.get(id), f = e && Fields.of(e); if (!f) continue; const c = [0.6, 0.45, 1.0, 0.85]; p.outline(f.x, f.y, f.w, f.h, c, wd * 0.8); for (const k of f.cells) p.outline(f.x + k[0], f.y + k[1], f.w, f.h, [0.6, 0.45, 1, 0.45], wd * 0.8); break; }
    for (const id of this.sel) { const e = m.ents.get(id); if (!e) continue; p.corners(e.x, e.y, e.w, e.h, W, wd * 1.3, 0.14 + pulse); const u = m.middle(e); if (e.d.range && !e.d.extract) p.circle(u, e.d.radiate ? e.d.range : this.sim.droneRange(e), wd, [0.35, 1, 0.5, 0.6]); if (e.d.reach) p.circle(u, e.d.reach, wd, [1.0, 0.86, 0.35, 0.7]); }
    if (this.selSeg && this.site) for (const c of this.site.lines.list) if (c.s.id === this.selSeg) p.along(c.curve, 0.12, W, 0.5); if (this.selLink && this.site && this.site.lines.tracks) { const t = this.site.lines.tracks.get(this.selLink); if (t) p.along(t.curve, 0.2, W, 0.4); }
    const h = this.hover; if (h && !this.sel.has(h.id) && !this.tool) p.corners(h.x, h.y, h.w, h.h, [1, 1, 1, 0.5], wd, 0.12);
    if (this.box) { const b = this.box, B = new Box(g, b.x0, b.y0, b.x1, b.y1), c = b.bad ? [1.0, 0.18, 0.12] : [0.35, 0.72, 1.0]; p.patch(B, [...c, 0.20], [...c, 0.95], wd); }
    const v = this.preview, OK = [0.35, 1.0, 0.62], NO = [1.0, 0.18, 0.12]; if (v) {
      if (v.items) for (const i of v.items) { ghosts.push(i); const [w, q] = m.size(i.type, i.rot || 0), c = i.bad ? NO : OK, d = MACHINES[i.type]; p.rect(i.x, i.y, w, q, [...c, 0.16]); p.outline(i.x, i.y, w, q, [...c, 0.95], wd); if (d.reach || d.range) p.circle(g.unitIn(i.x + w / 2, i.y + q / 2, i.y), d.reach || (d.radiate ? d.range : d.range), wd * 0.8, d.reach ? [1.0, 0.86, 0.35, 0.8] : [0.35, 1, 0.5, 0.6]); }
      if (v.lines) for (const l of v.lines) { const L = l.path.map((q) => { const [x, y] = Blueprint.spot(m, v.x, v.y, q[0], q[1]); return m.inb(x, y) ? g.unitIn(x + 0.5, y + 0.5, y) : null; }).filter(Boolean); if (L.length > 1) p.line(L, 0.4, [0.35, 0.8, 1.0, 0.55], false, 0.7); }
      if (v.cells) { const b = v.block, all = [[0, 0]].concat(v.cells); p.outline(b.x, b.y, b.w, b.h, [0.6, 0.45, 1, 0.95], wd); for (const c of v.cells.slice(0, 700)) { p.outline(b.x + c[0], b.y + c[1], b.w, b.h, [...OK, 0.75], wd); if (v.cells.length < 60) p.rect(b.x + c[0], b.y + c[1], b.w, b.h, [...OK, 0.08]); } if (v.cells.length <= 24) for (const c of v.cells) for (const id of b.ents) { const e = m.ents.get(id); if (e) ghosts.push({ type: e.type, x: e.x + c[0], y: e.y + c[1], rot: e.rot }); } }
      const c = v.err ? NO : OK; if (v.path && v.path.length) { let L = v.path.map((q) => g.unitIn(q[0] + 0.5, q[1] + 0.5, q[1])); if (L.length === 1) L = [g.offset(L[0], -0.35, 0), g.offset(L[0], 0.35, 0)]; p.line(L, v.kind ? 0.5 : 0.9, [...c, 0.42]); p.line(L, 0.12, [...c, 1], false, 0.9); const n = L.length; for (let i = 1; i < n; i += 3) { const a = L[i - 1], b = L[i], d = U3.norm(U3.sub(b, a)), s = U3.norm(U3.cross(d, b)), k = 0.22 / m.R, q = (x, y) => U3.norm([0, 1, 2].map((j) => b[j] + d[j] * x * k + s[j] * y * k)); p.line([q(-0.6, -0.9), q(0.5, 0), q(-0.6, 0.9)], 0.10, [1, 1, 1, 0.95]); } }
      for (const e of [v.from, v.to]) if (e) p.corners(e.x, e.y, e.w, e.h, [...c, 1], wd * 1.4, 0.2); for (const e of v.targets || []) p.corners(e.x, e.y, e.w, e.h, [1.0, 0.75, 0.25, 0.95], wd * 1.2, 0.2 + 0.12 * Math.abs(Math.sin(this.t * 3)));
    }
    this.fxOn(p, dt); return ghosts;
  }

  // ---------------- effects ----------------
  addFx(type, x, y, o) { if (this.fx.length < 200) this.fx.push(Object.assign({ type, x, y, t: 0 }, o)); }
  fxOn(p, dt) {
    const g = this.map.grid, S = this.site, Pf = S.world.puffs; let w = 0;
    for (const f of this.fx) {
      const first = f.t === 0; f.t += dt; const T = f.T || 0.8; if (f.t > T) continue; const k = f.t / T, u = f.u || (f.u = g.unit(f.x, U.clamp(f.y, 0, g.h - 0.01))), at = first && U3.mul(u, S.R + S.heightOver(u) + 0.3);
      if (f.type === 'built') { p.circle(u, 0.8 + k * 2.4, 0.16 * (1 - k) + 0.03, [0.45, 0.85, 1.4, 1 - k]); if (first && this.cam.d < 160) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, e = g.offset(u, Math.cos(a) * 1.4, Math.sin(a) * 1.4), d = U3.sub(U3.mul(e, S.R), U3.mul(u, S.R)); Pf.add(U3.add(at, U3.mul(d, 0.9)), U3.mul(d, 0.7), 1.1, 0.25, 0.9, S.world.dust, S.space ? 0 : 0.42, 1.6); if (i % 2) Pf.add(U3.add(at, U3.mul(u, 0.6)), U3.add(U3.mul(d, 1.1), U3.mul(u, 1.6)), 0.6, 0.07, 0.02, [1.5, 3.2, 6], 0, 0.8); } }
      else if (f.type === 'gone') { p.circle(u, 2.4 - k * 2, 0.12, [1.4, 0.6, 0.35, 1 - k]); if (first && !S.space) for (let i = 0; i < 10; i++) { const a = i * 0.63, d = U3.sub(U3.mul(g.offset(u, Math.cos(a), Math.sin(a)), S.R), U3.mul(u, S.R)); Pf.add(U3.add(at, U3.mul(d, 0.8)), U3.mul(d, 0.6), 1.2, 0.3, 1.1, S.world.dust, 0.45, 1.4); } }
      else if (f.type === 'light') { p.circle(u, 3 + k * 80, 0.6 + 2 * k, [2.2, 1.6, 0.9, 0.9 * (1 - k)]); if (first) for (let i = 0; i < 26; i++) { const a = i * 0.24, d = U3.sub(U3.mul(g.offset(u, Math.cos(a), Math.sin(a)), S.R), U3.mul(u, S.R)); Pf.add(at, U3.add(U3.mul(d, 9), U3.mul(u, 6 * (i % 3))), 1.6, 0.5, 2.6, [1.1, 0.7, 0.35], 0, 1.5); } }
      this.fx[w++] = f;
    }
    this.fx.length = w;
  }

  // ---------------- signs and words over the picture ----------------
  signs(dt) {
    const g = this.ctx; g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, this.cw, this.ch); g.globalAlpha = 1; if (!this.sim) return; if (this.map.def.kind === 'sun') this.sunSigns(g); this.drawMarks(g); this.neighborNames(g); if (this.guideOn !== false && !this.tool && this.overlay === null) this.drawGuide(g);
  }
  top(e, more) { const M = this.site && !e._ghost ? this.site.frameOf(this.map, e) : null, h = Models.get(e.type).size.y + (more || 0); return M ? [M[12] + M[4] * h, M[13] + M[5] * h, M[14] + M[6] * h] : null; }
  text(g, s, x, y, on, align, dim) { g.font = `${on ? 700 : 500} 12.5px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(5,7,12,0.75)'; g.fillText(s, x + 1, y + 1); g.fillStyle = on ? '#ffffff' : dim || 'rgba(207,224,255,0.9)'; g.fillText(s, x, y); }

  // names of the worlds in the sky, while the cursor is near them
  neighborNames(g) {
    if (this.tool || !this.mouse.inside) return; const b0 = this.map.def.body, t = this.sky(), P0 = Cosmos.pos(b0, t), c = this.now; let best = null, bd = 44;
    for (const b of Object.keys(BODIES)) { if (b === b0) continue; const v = Cosmos.toLocal(b0, U3.sub(Cosmos.pos(b, t), P0), t), q = this.project(v); if (q.hidden) continue; const r = Cosmos.radius(b) / q.z / this.tan * this.ch / 2, d = Math.hypot(q.x - this.mouse.x, q.y - this.mouse.y) - r; if (d < bd) { bd = d; best = { b, q, r }; } } this.skyHit = best && bd < 8 ? best.b : null;
    if (best) { const { b, q, r } = best; g.strokeStyle = 'rgba(207,224,255,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(q.x, q.y, r + 6, 0, 7); g.stroke(); this.text(g, BODIES[b].name, q.x, q.y + r + 22, true); }
  }
  sunSigns(g) { const R = this.map.R + 6; for (const [n, v] of [['North pole of the Sun', [0, 1, 0]], ['South pole of the Sun', [0, -1, 0]]]) { const u = Cosmos.toLocal('sun', v, 0), q = this.project(U3.mul(u, R)); if (!q.hidden) this.text(g, n, q.x, q.y - 8); } const u = this.cam.u, w = Cosmos.toWorld('sun', u, 0), b = U3.norm([w[0], 0, w[2]]), q = this.project(U3.mul(Cosmos.toLocal('sun', b, 0), this.map.R)); if (!q.hidden && this.cam.d > 60) this.text(g, "The planets' plane. Keep jets clear of it", q.x, q.y); }

  // warning marks above buildings that are not working, at a readable size
  drawMarks(g) {
    const z = this.ppt; if (z < 5.5) return; const s = U.clamp(z * 0.30, 7, 13); let n = 0;
    for (const e of this.map.ents.values()) {
      if (!e.built) continue; const c = this.trouble(e); if (!c) continue; const p = this.top(e, 0.45); if (!p) continue; const q = this.project(p); if (q.hidden || q.x < -20 || q.y < -20 || q.x > this.cw + 20 || q.y > this.ch + 20 || q.z > this.cam.d * 2.5) continue; if (++n > 160) return; const y = q.y - 2 * Math.abs(Math.sin(this.t * 2 + e.id));
      g.fillStyle = 'rgba(8,11,19,0.92)'; Art.circle(g, q.x, y, s); g.fill(); g.strokeStyle = ST_COLOR[c] || INK.warn; g.lineWidth = 1.6; g.stroke();
      if (c === 'nopower') this.bolt(g, q.x, y, s * 0.62, INK.bad); else if (ITEMS[e.why]) { Art.item(g, e.why, q.x, y, s * 0.45, false); if (c === 'blocked') { g.strokeStyle = INK.blue; g.beginPath(); g.moveTo(q.x - s * 0.6, y + s * 0.6); g.lineTo(q.x + s * 0.6, y - s * 0.6); g.stroke(); } } else { g.fillStyle = INK.warn; g.font = `700 ${Math.round(s * 1.3)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', q.x, y + 1); g.textBaseline = 'alphabetic'; }
    }
  }
  // only show a mark when a building is mostly standing still
  trouble(e) { if (e.st === 'nopower') return e.d.power > 0 ? 'nopower' : null; if (e.st === 'noinput' && e.util < 0.25) return 'noinput'; if (e.st === 'blocked' && e.util < 0.15) return 'blocked'; if (e.st === 'norecipe') return 'norecipe'; if (e.st === 'worn') return 'worn'; return null; }
  bolt(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x + r * 0.25, y - r); g.lineTo(x - r * 0.6, y + r * 0.15); g.lineTo(x - r * 0.02, y + r * 0.15); g.lineTo(x - r * 0.25, y + r); g.lineTo(x + r * 0.6, y - r * 0.2); g.lineTo(x + r * 0.05, y - r * 0.2); g.closePath(); g.fill(); }

  // One pointer at a time until the first metal reaches the hub.
  guide() {
    const s = this.sim, m = this.map, h = m.hub, G = m.grid; if (!h || s.sites() > 1 || s.made('parts') >= 1 || !m.def.deposits || Object.keys(s.techs).length > 2) return null;
    const L = [...m.ents.values()], mid = (e) => this.top(e, 0.5), of = (t) => L.filter((e) => e.type === t), mine = of('mine').find((e) => e.dig === 'ore'), sm = of('smelter')[0];
    if (!mine) {
      if (!this.oreAt || this.oreMap !== m) { this.oreMap = m; this.oreAt = null; let best = 1e9; const c = m.middle(h); m.each(c, 48, (x, y, d, u) => { if (m.dep[m.ix(x, y)] !== ITEM_IX.ore + 1 || d >= best) return; const f = m.yieldAt('mine', x - 1, y - 1, 0).factor, D = f >= 1 ? d : f > 0.5 ? d + 25 : 1e9; if (D < best) { best = D; this.oreAt = u; } }); }
      return this.oreAt && [U3.mul(this.oreAt, m.R + this.heightAt(this.oreAt) + 0.6), 'Put a mine on this ore'];
    }
    const lit = (e) => !e.built || e.net, dark = [mine, sm].find((e) => e && !lit(e)); if (dark) return [mid(dark), 'No power here. Place a pylon that reaches it']; if (!sm) return [mid(mine), 'Now a smelter, next to the mine']; if (!mine.outs.length) return [mid(mine), 'Drag from the mine to the smelter']; if (!sm.outs.length) return [mid(sm), 'Drag from the smelter to the hub']; if (s.made('metal') >= 1 && !of('fabricator').length) return [mid(h), 'Metal is coming in. A fabricator turns it into machine parts'];
    const f = of('fabricator')[0]; if (f && !f.ins.length) return [mid(h), 'Drag from the hub to the fabricator']; if (f && !f.outs.length) return [mid(f), 'Drag from the fabricator back to the hub']; return null;
  }
  drawGuide(g) {
    const q = this.guide(); if (!q || !q[0]) return; const p = this.project(q[0]), b = 5 * Math.abs(Math.sin(this.t * 2.4)); g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (p.hidden && p.x === -999) { p.x = this.cw / 2; p.y = this.ch * 0.8; }
    const w = g.measureText(q[1]).width + 26, x = U.clamp(p.x, w / 2 + 190, this.cw - w / 2 - 260), y = U.clamp(p.y - 40, 90, this.ch - 190); g.fillStyle = 'rgba(10,14,23,0.92)'; g.strokeStyle = INK.sun; g.lineWidth = 1.5; Art.rr(g, x - w / 2, y - 15 - b, w, 30, 5); g.fill(); g.stroke();
    if (Math.abs(x - p.x) < w / 2 && y < p.y) { g.fillStyle = INK.sun; g.beginPath(); g.moveTo(p.x - 7, y + 17 - b); g.lineTo(p.x + 7, y + 17 - b); g.lineTo(p.x, y + 27 - b); g.closePath(); g.fill(); } g.fillStyle = '#ffffff'; g.fillText(q[1], x, y - b); g.textBaseline = 'alphabetic';
  }
}
