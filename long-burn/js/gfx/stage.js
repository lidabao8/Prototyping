'use strict';

// Puts a frame together: stars, Sun and far worlds behind, the world in hand in
// front, then light effects. A camera is a place and three directions, given in
// the frame of one world; the stage turns it into the frame of every other.

class World3 {
  constructor(stage, body, sim) {
    this.stage = stage; this.body = body; this.R = Cosmos.radius(body); this.scene = new THREE.Scene(); this.sites = new Map(); this.look = LOOK[body] || null; this.sun3 = body === 'sun';
    this.shell = WORLDS[body + '_o'] ? Grid.of(WORLDS[body + '_o'].n).R : 0;
    this.light = new THREE.DirectionalLight(0xfff1de, 4.2); this.light.castShadow = true; const s = this.light.shadow; s.mapSize.set(stage.q.shadow || 16, stage.q.shadow || 16); s.bias = -0.0006; s.normalBias = 0.035; s.radius = 1.6; this.light.target = new THREE.Object3D(); this.fill = new THREE.DirectionalLight(0x9fb8ff, 0.2); this.amb = new THREE.AmbientLight(0x7f95c0, 0.1);
    this.scene.add(this.light, this.light.target, this.fill, this.fill.target, this.amb); this.puffs = new Puffs(1500); this.scene.add(this.puffs.mesh); this.dust = [0.6, 0.55, 0.5]; if (this.look && this.look.dust) { const c = lin(this.look.dust); this.dust = [c.r * 1.6, c.g * 1.6, c.b * 1.6]; }
    this.bio = U.perlin(991); if (this.look && this.look.air) { this.air = Air.make(this.R, this.look); this.air.renderOrder = 9; this.airScene = new THREE.Scene(); } if (body === 'earth') { this.clouds = Air.clouds(this.R); this.scene.add(this.clouds); } this.setGround(sim);
  }
  setGround(sim) {
    if (this.sun3) return; const real = sim.maps[this.body] || null; if (this.ground && this.real === real) return; if (this.ground) { this.scene.remove(this.ground.group, this.ground.water); this.ground.dispose(); } this.real = real;
    let m = real; if (!m) { const def = WORLDS[this.body], g = Grid.of(def.n); m = new GameMap(this.body, def, sim.opts ? sim.seed || 3 : 3, 1); m.dep = m.dep; }
    this.ground = new Ground(m); this.scene.add(this.ground.group, this.ground.water);
  }
  site(view, map) { let s = this.sites.get(map.id); if (!s || s.map !== map) { if (s) { this.scene.remove(s.group); s.dispose(); } s = new Site(view, map, this); this.sites.set(map.id, s); this.scene.add(s.group); } return s; }
  wind(p) { const u = U3.norm(p), a = 0.7, c = Math.hypot(u[0], u[2]) || 1, k = this.look && this.look.air ? 1 : 0; return [u[2] / c * k * a, 0.15 * k, -u[0] / c * k * a]; }
  dispose() { for (const s of this.sites.values()) s.dispose(); if (this.ground) this.ground.dispose(); this.light.shadow.dispose(); }
}

class Stage {
  constructor(canvas) {
    this.canvas = canvas; this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false }); this.setup();
  }
  setup() {
    const r = this.r; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = true; Tex.cache; Mat.ready();
    this.post = new Post(r); this.stars = new Stars(); this.sun = new SunBall(); this.jet = new Plumes(this.sun.scene); this.around = new Around(r); this.far = new Map(); this.worlds = new Map(); this.cam = new THREE.PerspectiveCamera(45, 1, 0.1, 5000); this.cam.matrixAutoUpdate = false; this.scale = 1; this.swarm = new SwarmCloud(); this.setQuality(Gfx.resolve('high'));
  }
  // q: what Gfx.resolve gives
  setQuality(q) {
    this.q = q; this.qk = JSON.stringify(q); const n = q.shadow || 16; for (const w of this.worlds.values()) { const s = w.light.shadow; if (s.mapSize.x !== n) { s.mapSize.set(n, n); if (s.map) { s.map.dispose(); s.map = null; } } }
    Tex.aniso(Math.min(q.aniso, this.r.capabilities.getMaxAnisotropy())); Mat.u.uRelief.value = q.relief; Mat.u.uPocks.value = q.pocks; this.sized = '';
  }
  resize(w, h, dpr) { const k = Math.min(dpr, this.q.dpr) * this.q.res / 100 * this.scale, W = Math.max(64, Math.round(w * k)), H = Math.max(64, Math.round(h * k)), key = W + 'x' + H + this.qk; if (key === this.sized) return; this.sized = key; this.W = W; this.H = H; this.r.setSize(W, H, false); this.post.size(W, H, this.q); this.cam.aspect = w / h; }
  world(body, sim) { let w = this.worlds.get(body); if (!w) { w = new World3(this, body, sim); this.worlds.set(body, w); } return w; }
  forget() { for (const w of this.worlds.values()) w.dispose(); this.worlds.clear(); for (const f of this.far.values()) f.dispose(); this.far.clear(); }

  // set the camera in some world's frame. c: { p, r, u, b } place, right, up, back
  aim(c, near, far) { const m = this.cam; m.near = near; m.far = far; m.updateProjectionMatrix(); if (this.jit) { m.projectionMatrix.elements[8] += this.jit[0]; m.projectionMatrix.elements[9] += this.jit[1]; m.projectionMatrixInverse.copy(m.projectionMatrix).invert(); } m.matrixWorld.set(c.r[0], c.u[0], c.b[0], c.p[0], c.r[1], c.u[1], c.b[1], c.p[1], c.r[2], c.u[2], c.b[2], c.p[2], 0, 0, 0, 1); m.matrixWorldInverse.copy(m.matrixWorld).invert(); m.matrix.copy(m.matrixWorld); m.position.set(...c.p); m.matrixWorldAutoUpdate = false; }
  static turn(c, f, d) { return { p: d ? U3.add(f(c.p), d) : f(c.p), r: f(c.r), u: f(c.u), b: f(c.b) }; }

  // shared values that describe the world about to be drawn
  tell(body, sun, eye, R, look, haze) { const u = Mat.u; u.uSun.value.set(...sun); u.uPR.value = R; u.uEye.value.set(...eye); u.uTrace.value.set(0, 0, 0); u.uCenter.value = body === 'sun' ? 1 : 0; u.uAir.value = look && look.air ? (look.airK || 1) : 0; u.uDusk.value.set((look && look.dusk) || '#ffffff'); u.uHazeK.value = haze && look && look.air ? 0.0024 * (look.airK || 1) * 143 / R : 0; if (look && look.air) u.uHaze.value.set(look.air); if (look && look.dust) u.uDust.value.set(look.dust); }

  // o: { body, cam (in the body's frame), t: calendar for the sky, time, sim, dt, exposure, fade, space }
  render(o) {
    const r = this.r, t = o.t, b0 = o.body, P0 = Cosmos.pos(b0, t), C = Stage.turn(o.cam, (v) => Cosmos.toWorld(b0, v, t), P0), post = this.post; Mat.u.uTime.value = o.time; this.sun.u.uTime.value = o.time; this.jit = post.jitter(); let shine = null;
    r.setRenderTarget(post.main); r.setClearColor(0x000000, 1); r.clear(); this.cam.fov = o.fov || 45;
    const lit = o.starK === undefined ? 1 : o.starK; this.stars.pts.material.uniforms.uK.value = lit; this.stars.pts.material.uniforms.uPx.value = Math.max(1, this.H / 900); this.stars.way.material.uniforms.uK.value = lit; this.aim({ p: [0, 0, 0], r: C.r, u: C.u, b: C.b }, 0.1, 10); r.render(this.stars.scene, this.cam);
    // far things, farthest first
    const L = []; for (const b of ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'ceres', 'jupiter', 'saturn', 'uranus', 'neptune']) { if (b === b0 && !o.space && b !== 'sun') continue; const P = Cosmos.pos(b, t), d = Math.hypot(...U3.sub(C.p, P)), R = Cosmos.radius(b); if (b !== 'sun' && R / d < 0.0012) continue; L.push([d, b, P, R]); } L.sort((x, y) => y[0] - x[0]);
    for (const [d, b, P, R] of L) {
      const c = Stage.turn({ p: U3.sub(C.p, P), r: C.r, u: C.u, b: C.b }, (v) => Cosmos.toLocal(b, v, t)); if (b !== 'sun') { const f = -U3.dot(c.p, U3.mul(c.b, -1)), side = Math.hypot(...U3.sub(c.p, U3.mul(c.b, U3.dot(c.p, c.b)))); if (U3.dot(c.p, c.b) < -R * 2.4) continue; }
      this.aim(c, Math.max(0.5, d - R * 7.5), d + R * 7.5); r.clearDepth();
      if (b === 'sun') { const u = this.sun.u, close = b0 === 'sun'; u.uClose.value = close ? 1 : 0; u.uK.value = 1; this.jet.begin(); const J = o.jet || (o.sim && o.sim.star.jets > 0 ? o.sim.star.push : null), jl = J ? Math.hypot(...J) : 0; if (jl > 1 && (o.space || !close)) { const d = Cosmos.toLocal('sun', [-J[0] / jl, -J[1] / jl, -(J[2] || 0) / jl], t), p = U3.mul(d, R * 0.985), y = o.time * 0.6; this.jet.add(p, d, R * 0.045, R * 9, 9, [1.0, 0.80, 0.62], [1.0, 0.36, 0.20], 2.4, 0.5, y); this.jet.add(p, d, R * 0.022, R * 5.5, 7, [1.8, 1.7, 1.6], [1.3, 0.75, 0.45], 3.4, 1.2, y); } this.jet.end(); r.render(this.sun.scene, this.cam); this.swarm.update(o.sim, o.time, R); if (this.swarm.on) { this.aim(c, Math.max(1, d - 900), d + 900); r.render(this.swarm.scene, this.cam); } continue; }
      const w = this.farWorld(b, o.sim, o.space && b === b0); if (!w) continue; const s = U3.norm(Cosmos.toLocal(b, U3.mul(P, -1), t)); this.tell(b, s, c.p, R, w.look, false); w.amb.intensity = o.space ? 0.55 : 0.10; w.sun.position.set(...U3.mul(s, 1000)); if (w.air) { w.air.material.uniforms.uSunL.value.set(...s); } if (w.clouds) { w.clouds.material.uniforms.uSunL.value.set(...s); w.clouds.material.uniforms.uTime.value = o.time; } if (w.ring) w.ring.material.uniforms.uSunL.value.set(...s); w.sun.target.position.set(0, 0, 0); if (w.air && this.around.tex && b0 !== 'sun') { w.scene.environment = this.around.tex; w.scene.environmentIntensity = 0.85; } r.render(w.scene, this.cam);
    }
    if (!o.space) shine = this.near(o, t); else this.aim(C, Math.max(1, Math.hypot(...o.cam.p) * 0.05), 60000);
    post.finish(this.cam, Object.assign({}, o, { sun: shine, where: o.space ? 'space' : b0, flat: o.space ? Math.hypot(...o.cam.p) : undefined }), null); this.jit = null;
  }

  // nothing but stars, far away
  blank() { this.jit = null; const r = this.r, post = this.post; r.setRenderTarget(post.main); r.setClearColor(0x000000, 1); r.clear(); this.cam.fov = 42; this.stars.pts.material.uniforms.uK.value = 0.35; this.stars.way.material.uniforms.uK.value = 0.4; this.aim({ p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], b: [0, 0, 1] }, 0.1, 10); r.render(this.stars.scene, this.cam); post.finish(this.cam, { where: 'chart', flat: 1e9 }, null); }

  // at most one new far world a frame, so nothing stalls
  farWorld(b, sim, now) { let f = this.far.get(b); const map = sim && sim.maps[b] && WORLDS[b] ? sim.maps[b] : null; if (f && (f.real || !map)) return f; if (!now && this.busy) return f || null; this.busy = true; if (f) f.dispose(); f = new FarWorld(b, map && map.def.kind === 'surface' ? map : null); this.far.set(b, f); return f; }

  near(o, t) {
    const b = o.body, w = this.world(b, o.sim), c = o.cam, sc = w.scene, R = w.R, h = Math.hypot(...c.p), up = U3.norm(o.at), sun = b === 'sun' ? U3.mul(up, 1) : U3.norm(Cosmos.toLocal(b, U3.mul(Cosmos.pos(b, t), -1), t)); w.sunAt = sun; this.sunNow = sun; w.setGround(o.sim);
    this.tell(b, sun, c.p, b === 'sun' ? Cosmos.SIZE.sun : R, w.look, true); const elev = b === 'sun' ? 1 : U3.dot(up, sun), day = U.smooth((elev + 0.14) / 0.34), far = U.smooth((o.dist - R * 0.6) / (R * 1.2));
    // one map of shadows round the point looked at
    const L = w.light, S = Math.pow(1.35, Math.ceil(Math.log(Math.max(9, Math.min(130, o.dist * 0.95 + 6)) * this.q.reach) / Math.log(1.35))), at = U3.mul(up, Math.hypot(...o.at)); L.color.set(0xfff1de); L.intensity = 4.3; L.castShadow = this.q.shadow > 0 && o.dist < 260 && b !== 'sun'; L.shadow.radius = this.q.soft; const cam = L.shadow.camera; if (cam.right !== S) { cam.left = cam.bottom = -S; cam.right = cam.top = S; cam.near = 1; cam.far = 420; cam.updateProjectionMatrix(); } const tx = 2 * S / this.q.shadow; L.shadow.normalBias = 0.02 + tx * 0.6; L.shadow.bias = -0.0002 - tx * 0.0012;
    // step the map by whole texels so shadows do not crawl
    const z = sun, x = U3.norm(Math.abs(z[1]) < 0.9 ? U3.cross([0, 1, 0], z) : U3.cross([1, 0, 0], z)), y = U3.cross(z, x), q = [U3.dot(at, x), U3.dot(at, y), U3.dot(at, z)].map((v) => Math.round(v / tx) * tx), snap = [0, 1, 2].map((i) => x[i] * q[0] + y[i] * q[1] + z[i] * q[2]); L.target.position.set(...snap); L.position.set(...U3.add(snap, U3.mul(sun, 210)));
    if (b === 'sun') { L.position.set(...U3.mul(at, 0.3)); L.target.position.set(...at); L.color.set(0xffc37a); L.intensity = 3.0; w.fill.position.set(...U3.add(at, U3.add(U3.mul(up, 90), U3.mul(c.r, -70)))); w.fill.target.position.set(...at); w.fill.color.set(0xfff0dc); w.fill.intensity = 2.3; w.amb.intensity = 0.25; w.amb.color.set(0xffc898); } else { w.fill.position.set(...U3.add(at, U3.add(U3.mul(c.b, 60), U3.mul(up, 50)))); w.fill.target.position.set(...at); w.fill.color.set(0x8ea8e8); w.fill.intensity = 1.9 * (1 - day) * (1 - far); w.amb.color.set(0x7088b8); w.amb.intensity = 0.16 + 0.95 * (1 - day) * (1 - far); }
    sc.environment = this.around.update(w.look, elev, b === 'sun', this.hurry); sc.environmentIntensity = b === 'sun' ? 0.8 : 0.92; Around.frame(Mat.u.uEnvRot.value, up, sun);
    if (w.air) { w.air.material.uniforms.uSunL.value.set(...sun); } if (w.clouds) { const u = w.clouds.material.uniforms; u.uSunL.value.set(...sun); u.uTime.value = o.time; u.uFade.value = U.smooth((h - R - 120) / 170); u.uEyeC.value.set(...c.p); w.clouds.visible = true; }
    if (w.ground) { w.ground.casts(this.q.hills > 0); if (this.hurry) for (let i = 0; i < 12 && (w.ground.update(c.p, this.q.ground, 1e9) > 0 || w.ground.queue.length); i++); w.ground.update(c.p, this.q.ground, o.budget || 3); }
    this.aim(c, Math.max(0.12, Math.min(8, o.dist * 0.03)), Math.max(o.dist * 3, h + (w.shell || R) + 120)); const T = Math.tan(this.cam.fov * Math.PI / 360), A = this.cam.aspect;
    const V = { eye: c.p, e: U3.norm(c.p), up: c.u, right: c.r, fwd: U3.mul(c.b, -1), tx: T * A, ty: T, cx: Math.sqrt(1 + T * T * A * A), cy: Math.sqrt(1 + T * T), edge: 0, detail: this.q.detail * 0.75 * Math.min(1.4, this.H / 900), near: this.q.near, night: b === 'sun' ? 0 : 1 - U.smooth((elev + 0.10) / 0.26), dt: o.dt, dtSim: o.dtSim, alpha: o.alpha, t: o.time, at: o.at, frame: (this.frame = (this.frame || 0) + 1) };
    for (const m of o.maps) { const s = w.site(o.view, m), a = s.R / h; V.edge = b === 'sun' ? (h > s.R ? Math.cos(Math.acos(Math.min(1, 240 / h)) + Math.acos(Math.min(1, 240 / s.R))) : -1) : Math.cos(Math.acos(Math.min(1, R / Math.max(R + 0.5, h))) + Math.acos(Math.min(1, R / Math.max(R, s.R + 4)))); s.extra = m === o.map ? o.ghosts : null; s.draw(Object.assign({}, V)); s.group.visible = true; }
    for (const [id, s] of w.sites) if (!o.maps.includes(s.map)) s.group.visible = false;
    w.puffs.step(o.dt); if (o.paint) for (const p of o.paint) { p.flush(); if (p.mesh.parent !== sc) sc.add(p.mesh); }
    // the air behind everything first, then the veil of air over the ground
    if (w.air) { w.air.material.uniforms.uVeil.value = 0; w.airScene.add(w.air); this.r.render(w.airScene, this.cam); w.air.material.uniforms.uVeil.value = 1; w.air.visible = o.dist > R * 0.25; sc.add(w.air); }
    const P = this.post, G = Mat.u, on = P.prev && P.prevAt === b && !this.hurry; G.tPrev.value = P.prev ? P.prev.texture : null; if (on) { G.uPrevVP.value.copy(P.prevVP); G.uTrace.value.set(b === 'sun' ? 0 : this.q.rays, this.q.ssr, this.q.taa ? P.n : 0); }
    this.hurry = false; this.r.clearDepth(); this.r.render(sc, this.cam); G.uTrace.value.set(0, 0, 0); if (w.air) w.air.visible = true; this.tris = this.r.info.render.triangles; this.calls = this.r.info.render.calls;
    // where the Sun is on the screen, and how much air there is to show its beams
    if (b === 'sun') return null; const sz = -U3.dot(sun, c.b); if (sz < 0.05) return null; const sx = U3.dot(sun, c.r) / sz / T / A, sy = U3.dot(sun, c.u) / sz / T; return { x: sx * 0.5 + 0.5, y: sy * 0.5 + 0.5, k: 0.45 * (w.look && w.look.air ? 0.35 + 0.65 * (w.look.airK || 1) * (1 - U.smooth((elev - 0.1) / 0.7) * 0.7) : 0.12) * Math.max(0, 1 - Math.max(Math.abs(sx), Math.abs(sy)) * 0.45) * (1 - far) };
  }
}

// collectors round the Sun, seen as a band of glitter
class SwarmCloud {
  constructor() {
    const n = 7000, a = new Float32Array(n * 4), r = U.rng(5); for (let i = 0; i < n; i++) { a[i * 4] = r() * 6.2832; a[i * 4 + 1] = 1.6 + r() * 1.15 + (r() < 0.3 ? r() * 0.5 : 0); a[i * 4 + 2] = Math.asin(r() * 2 - 1) * (0.25 + 0.75 * r()); a[i * 4 + 3] = r(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); this.n = n; this.u = { uT: { value: 0 }, uR: { value: 250 }, uK: { value: 1 } };
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: 'attribute vec4 a; uniform float uT, uR; varying float vB; void main() { float l = a.x + uT * 0.03 / pow(a.y, 1.5) * (0.8 + a.w * 0.4), i = a.z; vec3 p = vec3(cos(l), 0.0, sin(l)); p = vec3(p.x * cos(i), p.x * sin(i), p.z) * uR * a.y; vec4 v = viewMatrix * vec4(p, 1.0); float tw = pow(0.5 + 0.5 * sin(uT * (0.7 + a.w) + a.w * 60.0), 12.0); vB = 0.35 + 3.0 * tw; gl_PointSize = clamp(1400.0 / -v.z, 1.3, 5.0); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float vB; uniform float uK; void main() { vec2 q = abs(gl_PointCoord - 0.5) * 2.0; float d = q.x + q.y; if (d > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.88, 0.62) * vB * uK, 1.0); }' })); this.pts.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.pts);
  }
  update(sim, t, R) { const s = sim ? sim.star.swarm : 0; this.on = s >= 1; if (!this.on) return; const f = U.clamp((Math.log10(s / STAR.FULL) + 6) / 6, 0.04, 1); this.pts.geometry.setDrawRange(0, Math.round(this.n * f * f + 40)); this.u.uT.value = t; this.u.uR.value = R; }
}
