'use strict';

// Every model of the game on one page, each turning slowly in its own window.
// One canvas lies under the whole page and draws the windows that are on screen.

const Gallery = {
  night: 0, run: 1, lod: 0, cells: [], t: 0,
  names: { v_loco: 'Train engine', v_wagon: 'Train wagon', v_drone: 'Drone', v_rocket: 'Rocket', v_tug: 'Tug', v_cycler: 'Cycler', v_pod: 'Mass driver pod', v_climber: 'Elevator climber', x_junction: 'Belt joint', v_collector: 'Swarm collector', n_rock0: 'Rock', n_rock1: 'Boulder', n_rock2: 'Stones', n_pine: 'Fir', n_tree: 'Tree', n_bush: 'Bush', n_grass: 'Grass', n_herb: 'Herbs', n_ore: 'Ore', n_ice: 'Ice', n_carbon: 'Carbon', n_rare: 'Rare elements' },
  name(k) { return MACHINES[k] ? MACHINES[k].name : this.names[k] || (ITEMS[k.slice(2)] ? ITEMS[k.slice(2)].name : k === 'i_drum' ? 'Drum, for liquids and gases' : k.slice(2)); },
  start() {
    const c = document.querySelector('#view'), r = this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.setScissorTest(true); Mat.ready(); Mat.u.uPR.value = 1e6; Mat.u.uAir.value = 0.5;
    const S = this.scene = new THREE.Scene(); this.sky(); this.cam = new THREE.PerspectiveCamera(28, 1, 0.05, 200); this.key = new THREE.DirectionalLight(0xfff1dd, 3.6); this.key.castShadow = true; const s = this.key.shadow; s.mapSize.set(2048, 2048); s.normalBias = 0.02; s.bias = -0.0004; s.camera.far = 60; this.fill = new THREE.DirectionalLight(0x8ea8e8, 0.4); this.fill.position.set(-4, 3, -5); S.add(this.key, this.key.target, this.fill);
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({ color: 0x3a4250, roughness: 0.9 })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; S.add(this.floor);
    const K = Object.keys(MODELS), G = [['Buildings', K.filter((k) => MACHINES[k])], ['Vehicles', K.filter((k) => /^[vx]_/.test(k))], ['Goods', K.filter((k) => /^i_/.test(k))], ['Rocks and plants', K.filter((k) => /^n_/.test(k))]], list = document.querySelector('#list');
    for (const [title, L] of G) { const h = document.createElement('h2'), g = document.createElement('div'); h.textContent = title; g.className = 'grid'; list.append(h, g); for (const k of L) { const e = document.createElement('div'), n = document.createElement('span'); e.className = 'cell'; n.textContent = this.name(k); e.append(n); g.append(e); const q = { k, e, az: 0.6 + this.cells.length * 0.4, el: 0.48, zoom: 1, held: false }; this.cells.push(q); this.hold(q); } }
    for (const id of ['light', 'run', 'lod']) document.querySelector('#' + id).addEventListener('click', (ev) => { const v = ev.target.dataset.v; if (v === undefined) return; for (const b of ev.currentTarget.children) b.classList.toggle('on', b === ev.target); if (id === 'light') { this.night = +v; this.sky(); } else this[id] = +v; });
    let last = 0; const loop = (t) => { requestAnimationFrame(loop); const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; this.frame(dt); }; requestAnimationFrame(loop);
  },
  hold(q) {
    q.e.addEventListener('pointerdown', (ev) => { q.held = true; q.x = ev.clientX; q.y = ev.clientY; q.e.setPointerCapture(ev.pointerId); }); q.e.addEventListener('pointermove', (ev) => { if (!q.held) return; q.az -= (ev.clientX - q.x) * 0.01; q.el = U.clamp(q.el + (ev.clientY - q.y) * 0.008, -0.35, 1.5); q.x = ev.clientX; q.y = ev.clientY; q.still = true; });
    for (const n of ['pointerup', 'pointercancel']) q.e.addEventListener(n, () => { q.held = false; }); q.e.addEventListener('wheel', (ev) => { if (!ev.shiftKey) return; ev.preventDefault(); q.zoom = U.clamp(q.zoom * Math.exp((ev.deltaY || ev.deltaX) * 0.0016), 0.25, 2.5); }, { passive: false });
  },
  // what shines on the models from all around
  sky() {
    if (!this.pm) { this.pm = new THREE.PMREMGenerator(this.r); this.es = new THREE.Scene(); this.eu = { k: { value: 1 } }; this.es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: this.eu, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 p; uniform float k; void main() { vec3 d = normalize(p); float u = d.y; vec3 c = u > 0.0 ? mix(vec3(0.62, 0.72, 0.85), vec3(0.10, 0.22, 0.50), pow(u, 0.55)) : mix(vec3(0.30, 0.30, 0.32), vec3(0.12, 0.12, 0.13), pow(-u, 0.4)); c += vec3(1.0, 0.85, 0.6) * pow(max(0.0, dot(d, normalize(vec3(0.5, 0.62, 0.6)))), 40.0) * 6.0; gl_FragColor = vec4(c * k, 1.0); }' }))); }
    this.eu.k.value = this.night ? 0.05 : 1; if (this.env) this.env.dispose(); this.env = this.pm.fromScene(this.es, 0.02); this.scene.environment = this.env.texture;
  },
  mesh(q) {
    const id = q.k + this.lod; if (q.id === id) return q.mesh; const md = Models.get(q.k); q.size = md.size; q.space = md.space; const c = new Crowd(md, this.lod, false, 1); if (q.crowd) q.crowd.dispose(); q.crowd = c; q.id = id; return q.mesh = c.mesh;
  },
  frame(dt) {
    const r = this.r, W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); if (this.W !== W || this.H !== H) { this.W = W; this.H = H; r.setPixelRatio(dpr); r.setSize(W, H, false); }
    this.t += dt; Mat.u.uTime.value = this.t; const n = this.night; Mat.u.uSun.value.set(0.5, n ? -0.6 : 0.62, 0.6).normalize(); this.key.intensity = n ? 0 : 3.6; this.fill.intensity = n ? 0.5 : 0.35; const bg = n ? 0x05070c : 0x121a29; r.setClearColor(bg, 1); r.setScissor(0, 0, W, H); r.setViewport(0, 0, W, H); r.clear(); let made = 0;
    for (const q of this.cells) {
      const b = q.e.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) continue; if (q.id !== q.k + this.lod && made++ > 1) continue; if (!q.held && !q.still) q.az += dt * 0.25;
      const m = this.mesh(q), s = q.size, x = b.left, y = H - b.bottom, w = b.width, h = b.height, R = Math.max(s.x * 1.2, s.z * 1.2, s.y * 0.85), D = R * 4.5 * q.zoom, ty = s.y * 0.44, it = (MACHINES[q.k] && MACHINES[q.k].extract || [])[0], col = q.k.startsWith('i_') && ITEMS[q.k.slice(2)] ? new THREE.Color(ITEMS[q.k.slice(2)].color) : it ? new THREE.Color(ITEMS[it].color) : new THREE.Color(q.k.startsWith('n_') ? 0xb0aaa2 : 0x7fb4ff);
      q.crowd.add(Gallery.I, this.t * (this.run || 0.0001), this.run, this.run * 0.9, 0.3, q.crowd.model.name.match(/^n_(pine|tree|bush|grass|herb)/) ? 1 : col.r, /^n_(pine|tree|bush|grass|herb)/.test(q.k) ? 1 : col.g, /^n_(pine|tree|bush|grass|herb)/.test(q.k) ? 1 : col.b, this.run ? 0 : 4); q.crowd.flush();
      this.cam.aspect = w / h; this.cam.near = D * 0.05; this.cam.far = D * 6; this.cam.position.set(Math.sin(q.az) * Math.cos(q.el) * D, ty + Math.sin(q.el) * D, Math.cos(q.az) * Math.cos(q.el) * D); this.cam.lookAt(0, ty, 0); this.cam.updateProjectionMatrix(); Mat.u.uEye.value.copy(this.cam.position);
      const c = this.key.shadow.camera, z = R * 1.7; c.left = c.bottom = -z; c.right = c.top = z; c.updateProjectionMatrix(); this.key.position.set(5, 6.2, 6).multiplyScalar(R * 0.7); this.floor.scale.setScalar(R * 1.55); this.floor.position.y = MACHINES[q.k] && q.space ? -1.2 : -0.005; this.floor.visible = q.el > 0 && !(MACHINES[q.k] && q.space);
      this.scene.add(m); r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); r.render(this.scene, this.cam); this.scene.remove(m);
    }
  },
};
Gallery.I = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
window.addEventListener('load', () => Gallery.start());
