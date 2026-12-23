import {
  NeutralToneMapping, AdditiveBlending, CylinderGeometry, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, GreaterDepth, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, PMREMGenerator, BackSide, SphereGeometry, Points, Raycaster, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { BELT, clamp, CRUMBLE, dirOf, DOOR, RADIUS, type Body, type World } from '../logic/world';
import { DEG } from '../logic/view';
import { applyHour, makeBackdrop, Sky, skyUniforms } from './backdrop';
import { Post } from './post';
import { buildBody, buildBumper, buildDoor, buildMouth, buildSpring, buildSwitch, ring, type BodyView } from './builder';
import { material, makeKit } from './materials';
import { hourOf } from './palette';
import { Marble } from './marble';


export class Stage {
  readonly renderer: WebGLRenderer;
  readonly camera = new OrthographicCamera();
  readonly scene = new Scene();
  readonly marble = new Marble();
  readonly target = new Vector3();
  zoom = 1;
  /** 0..1. Lowers and shrinks the scene to leave room for the title. */
  drop = 0;
  private half = 0;
  private readonly lead = new Vector3();
  private readonly sky = new Sky();
  private readonly post = new Post();
  private readonly dome = makeDome();
  private readonly sun = new DirectionalLight();
  private readonly hemi = new HemisphereLight();
  private readonly kit = makeKit();
  private level = new Group();
  private bodies: BodyView[] = [];
  private pads: { mesh: Mesh<BufferGeometry, MeshStandardMaterial>; sink: number }[] = [];
  private doors: Group[] = [];
  private springs: { plate: Group; y: number }[] = [];
  private lights: { mesh: Group; gone: number; lamp: Mesh; off: Mesh }[] = [];
  private readonly ghost: Mesh<SphereGeometry, MeshBasicMaterial>;
  private switches: { plate: Group; turn: number; press: number }[] = [];
  private bumpers: Group[] = [];
  private swirl!: ShaderMaterial;
  private portal!: Mesh<BufferGeometry, ShaderMaterial>;
  private motes!: Points<BufferGeometry, ShaderMaterial>;
  private birds: Mesh[] = [];
  private center = new Vector3();
  private reach = 12; private tall = 8;
  private ratio = Math.min(devicePixelRatio, 2);
  /** 1 is full. Falls only if the machine cannot keep up. */
  private quality = 1;
  private mode: 'auto' | 'high' | 'low' = 'auto';
  private slow = 0; private frames = 0;
  private world!: World;
  private readonly ray = new Raycaster();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.035; this.sun.shadow.radius = 3;
    this.scene.add(makeBackdrop(), this.sun, this.sun.target, this.hemi, this.marble.body, this.marble.caster);
    this.marble.body.traverse(o => { o.renderOrder = 3; });
    // Where stone hides the marble, a faint shape still shows.
    const ghost = new Mesh(this.marble.caster.geometry, new MeshBasicMaterial({ color: '#e2503f', transparent: true, opacity: 0.32, depthFunc: GreaterDepth, depthWrite: false }));
    ghost.renderOrder = 2; this.marble.body.add(ghost);
    this.ghost = new Mesh(new SphereGeometry(RADIUS * 0.96, 32, 20), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); this.ghost.renderOrder = 4; this.scene.add(this.ghost);
    this.makeAir();
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  private makeAir() {
    const n = 150, p = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 40 - 20; p[i * 3 + 1] = Math.random() * 24 - 10; p[i * 3 + 2] = Math.random() * 40 - 20; s[i] = Math.random(); }
    const g = new BufferGeometry().setAttribute('position', new BufferAttribute(p, 3)).setAttribute('seed', new BufferAttribute(s, 1));
    this.motes = new Points(g, new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: skyUniforms.uTime, uSize: { value: 4 }, uColor: { value: new Color() } },
      vertexShader: `attribute float seed; uniform float uTime, uSize; varying float vA;
void main(){ vec3 p = position; p.x += sin(uTime * .21 + seed * 40.) * 1.6; p.z += cos(uTime * .17 + seed * 70.) * 1.6; p.y = mod(p.y + 10. + uTime * (.12 + seed * .25), 24.) - 10.;
vA = (.25 + .75 * pow(.5 + .5 * sin(uTime * (.6 + seed) + seed * 50.), 2.)) * smoothstep(-10., -6., p.y) * smoothstep(14., 9., p.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); gl_PointSize = uSize * (.5 + seed); }`,
      fragmentShader: 'uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(uColor, vA * .7 * smoothstep(.5, .05, d)); }',
    }));
    this.motes.frustumCulled = false;
    this.scene.add(this.motes);
    const wing = new MeshBasicMaterial({ color: '#ffffff', side: DoubleSide });
    for (let i = 0; i < 7; i++) {
      const b = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0.16, 0, 0, -0.1, 0.5, 0, -0.14, 0, 0, 0.1, 0, 0, -0.06, -0.5, 0, -0.14]), 3));
      const m = new Mesh(b, wing); m.frustumCulled = false; this.birds.push(m); this.scene.add(m);
    }
  }

  load(world: World, index: number) {
    this.scene.remove(this.level);
    this.level.traverse(o => { if (o instanceof Mesh) o.geometry.dispose(); });
    this.world = world; this.level = new Group(); this.pads = [];
    this.scene.add(this.level);

    const hour = hourOf(index);
    const az = (world.def.view.yaw + 62) * DEG, el = hour.height * DEG;
    const dir = new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    applyHour(hour, dir);
    this.sun.color.copy(hour.sun); this.sun.intensity = hour.sunPower;
    this.hemi.color.copy(hour.sky); this.hemi.groundColor.copy(hour.bounce); this.hemi.intensity = hour.fill * 0.5;
    this.kit.stone.color.copy(hour.stone); this.kit.roof.color.copy(hour.roof);
    this.light(hour.fill);
    this.kit.lamp.emissiveIntensity = 2.5 + hour.night * 4;
    this.kit.dark.emissive.set('#ffb45a'); this.kit.dark.emissiveIntensity = hour.night * 1.5;
    this.motes.material.uniforms.uColor.value.copy(hour.sun);

    this.bodies = world.bodies.map(b => { const v = buildBody(world, b, this.kit); this.level.add(v.group); return v; });
    for (const p of world.pads) {
      const m = new Mesh(ring(0.62, 0.62), material('plain', { color: '#d8a544', roughness: 0.3, metalness: 0.5, emissive: new Color('#ff9f2e'), emissiveIntensity: 0.25 }));
      const r = new Mesh(ring(0.84, 0.12), this.kit.brass);
      m.position.copy(p.p).y += 0.05; r.position.copy(p.p).y += 0.01;
      m.receiveShadow = r.receiveShadow = true;
      this.bodies[p.body.index].group.add(m, r);
      this.pads.push({ mesh: m, sink: 0 });
    }
    this.doors = world.doors.map(d => {
      const m = buildDoor(this.kit, d.x1 - d.x0, d.z1 - d.z0, DOOR);
      m.position.set((d.x0 + d.x1) / 2, d.y, (d.z0 + d.z1) / 2); this.bodies[d.body.index].group.add(m); return m;
    });
    this.springs = world.springs.map(s => {
      const { base, plate } = buildSpring(this.kit), to = s.body.toLocal(s.to, new Vector3());
      base.position.copy(s.p); plate.position.copy(s.p); plate.rotation.y = Math.atan2(to.x - s.p.x, to.z - s.p.z);
      this.bodies[s.body.index].group.add(base, plate); return { plate, y: s.p.y };
    });
    this.switches = world.switches.map(s => { const { base, plate } = buildSwitch(this.kit); base.position.copy(s.p); plate.position.copy(s.p); this.bodies[s.body.index].group.add(base, plate); return { plate, turn: 0, press: 0 }; });
    this.bumpers = world.bumpers.map(s => { const { base, cap } = buildBumper(this.kit, s.r); base.position.copy(s.p); cap.position.copy(s.p); this.bodies[s.body.index].group.add(base, cap); return cap; });
    this.swirl = new ShaderMaterial({
      toneMapped: false, uniforms: { uTime: skyUniforms.uTime },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vP; uniform float uTime; void main(){ float r = length(vP) / .46, a = atan(vP.y, vP.x); float s = .5 + .5 * sin(a * 3. + log(r + .05) * 5. + uTime * 2.6);
vec3 c = mix(vec3(.02, .03, .1), vec3(.25, .5, 1.3), s * smoothstep(.12, .95, r)); gl_FragColor = vec4(c + vec3(1., .75, .35) * smoothstep(.86, 1., r) * .9, 1.); }`,
    });
    for (const t of world.tunnels) for (const e of t.ends) { const m = buildMouth(this.kit), hole = new Mesh(new CylinderGeometry(0.46, 0.46, 0.012, 40), this.swirl); hole.position.y = 0.012; m.add(hole); m.position.copy(e.p); this.bodies[e.body.index].group.add(m); }
    this.lights = world.lights.map((l, n) => {
      const mesh = new Group(), lamp = new Mesh(new SphereGeometry(0.23, 24, 16), this.kit.lamp), off = new Mesh(lamp.geometry, this.kit.dark); off.visible = false;
      // Lights that have an order carry as many beads as their number.
      if (world.def.ordered) for (let i = 0; i <= n; i++) { const b = new Mesh(new SphereGeometry(0.085, 14, 10), this.kit.brass); b.position.set((i - n / 2) * 0.24, 0.66, 0); mesh.add(b); }
      mesh.add(lamp, off, new Mesh(ring(0.42, 0.045).translate(0, -0.02, 0), this.kit.brass), new Mesh(ring(0.42, 0.045).translate(0, -0.02, 0).rotateX(Math.PI / 2), this.kit.brass));
      this.bodies[l.body.index].group.add(mesh); return { mesh, gone: 0, lamp, off };
    });
    const face = dirOf[world.def.goal.face];
    this.portal = new Mesh(new PlaneGeometry(1, 1.95).translate(0, 0.99, 0), new ShaderMaterial({
      transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false, uniforms: { uTime: skyUniforms.uTime, uOpen: { value: 0 }, uLit: { value: world.lit ? 1 : 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime, uOpen, uLit; void main(){ vec2 p = vec2((vUv.x - .5), vUv.y * 1.95 + .015); float r = p.y > 1.46 ? length(vec2(p.x, p.y - 1.46)) : abs(p.x); if (r > .49) discard;
float w = .5 + .5 * sin(uTime * 1.4 - r * 9. + p.y * 2.); vec3 c = mix(vec3(1., .82, .45), vec3(1., .98, .9), smoothstep(.5, 0., r) + uOpen); gl_FragColor = vec4(c * c * (1.5 + w * .5), .6 + .2 * w * smoothstep(.52, 0., r) + .25 * smoothstep(.5, 0., r) + uOpen); gl_FragColor = mix(vec4(.1, .14, .3, .82), gl_FragColor, uLit); }`,
    }));
    this.portal.position.copy(world.goal.p); this.portal.rotation.y = Math.atan2(face[0], face[1]);
    this.bodies[world.goal.body.index].group.add(this.portal);

    // Frame the walkable stone, with turned and raised parts where they will finally be.
    const lo = new Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate(), all: Vector3[] = [];
    let low = 1e9;
    for (const x of world.bodies) { x.lift = x.def.lift ? 1 : 0; x.pan = x.def.pan && x.def.pan.by[1] > 0 ? 1 : 0; x.update(0); }
    for (const f of world.surfaces) for (const [x, z] of [[f.x0, f.z0], [f.x1, f.z1], [f.x0, f.z1], [f.x1, f.z0]]) {
      const v = f.body.toWorld(new Vector3(x, f.y0, z));
      lo.min(v); hi.max(v); low = Math.min(low, v.y); all.push(v, v.clone().setY(v.y + 2.6));
    }
    for (const x of world.bodies) { x.lift = x.pan = 0; x.update(0); }
    this.center.addVectors(lo, hi).multiplyScalar(0.5);
    // One frame that holds the level from every side, so that the picture never breathes in and out while it turns.
    this.reach = 0; this.tall = 0;
    for (const v of all) {
      const d = Math.hypot(v.x - this.center.x, v.z - this.center.z);
      this.reach = Math.max(this.reach, d);
      this.tall = Math.max(this.tall, Math.abs(v.y - this.center.y) * 0.85 + d * 0.5);
    }
    this.reach = Math.max(8.5, this.reach + 1.6); this.lead.copy(world.worldPosition(tmp));
    skyUniforms.uFade.value.set(low - 2.5, low - 12);
    const R = this.reach + 6, sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 1; sc.far = 110; sc.updateProjectionMatrix();
    this.sun.position.copy(this.center).addScaledVector(dir, 55); this.sun.target.position.copy(this.center);
    this.target.copy(this.center); this.sky.reset();
    this.marble.body.scale.setScalar(1);
  }

  /** `auto` lowers the picture only when the machine cannot keep up. */
  picture(mode: 'auto' | 'high' | 'low') {
    this.mode = mode; this.ratio = mode === 'low' ? Math.min(devicePixelRatio, 1) : Math.min(devicePixelRatio, 2); this.quality = mode === 'low' ? 0.5 : 1;
    const size = mode === 'low' ? 2048 : 4096, s = this.sun.shadow;
    if (s.mapSize.x !== size) { s.mapSize.set(size, size); s.map?.dispose(); s.map = null; }
    this.resize();
  }
  /** The picture as a file. It must be read in the same turn as it is drawn. */
  photo(then: (b: Blob | null) => void) { this.draw(0, 0); this.renderer.domElement.toBlob(then, 'image/png'); }

  /** Where the marble was in the best run, at this moment. Null: nothing to show. */
  past(p: Vector3 | null, dt: number) {
    const m = this.ghost.material; if (p) this.ghost.position.copy(p);
    m.opacity += ((p && p.distanceTo(this.world.ball.p) > 0.7 ? 0.42 : 0) - m.opacity) * (1 - Math.exp(-dt * 8)); this.ghost.visible = m.opacity > 0.01;
  }

  resize() {
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(innerWidth, innerHeight, false);
    const b = this.renderer.getDrawingBufferSize(skyUniforms.uRes.value);
    this.sky.resize(b.x, b.y, this.quality); this.post.resize(b.x, b.y);
  }

  /** Light from the whole sky, so that brass and tiles have something to reflect. */
  private light(fill: number) {
    const g = new PMREMGenerator(this.renderer);
    this.scene.environment?.dispose();
    this.scene.environment = g.fromScene(this.dome, 0.03).texture;
    this.scene.environmentIntensity = 0.3 + fill * 0.16;
    g.dispose();
  }

  /** World units from the middle to the top of the screen. */
  get halfHeight(): number { return this.half / this.zoom; }

  aim(dt: number) {
    const w = this.world, v = w.view;
    const a = innerWidth / innerHeight, c = this.camera;
    this.half = Math.max(this.tall * 1.12, this.reach * 0.96 / a);
    // The view turns about a fixed point. The frame leans toward the marble only as far as the player zooms in.
    this.lead.lerp(w.worldPosition(tmp), 1 - Math.exp(-dt * 3));
    const f = clamp((this.zoom - 1) * 1.2, 0, 0.95);
    this.target.lerpVectors(this.center, this.lead, f).addScaledVector(v.up, -this.half * (0.05 - this.drop * 0.45));
    const h = this.halfHeight * (1 + this.drop * 0.3);
    c.top = h; c.bottom = -h; c.right = h * a; c.left = -h * a; c.near = 1; c.far = 260;
    c.position.copy(this.target).addScaledVector(v.c, 120);
    c.up.set(0, 1, 0); c.lookAt(this.target); c.updateProjectionMatrix(); c.updateMatrixWorld();
    skyUniforms.uYaw.value = v.yaw; skyUniforms.uPitch.value = v.pitch;
  }

  /** Draw the marble in front of a nearer platform that it is about to roll on to. Invisible, as it moves along the line of sight. */
  private shownPosition(real: Vector3): Vector3 {
    const w = this.world, c = w.view.c;
    let pull = 0;
    if (!w.ball.lost) for (const l of w.links) if (l.q || l.far) {
      if (l.q) {
        const m = l.p.worldMid, n = l.p.worldOut, o = (real.x - m.x) * n.x + (real.z - m.z) * n.z, side = Math.abs((real.x - m.x) * n.z - (real.z - m.z) * n.x);
        if (o > -0.8 && side < l.p.hw + 0.5) pull = Math.max(pull, (l.q.worldMid.dot(c) - m.dot(c)) + 0.6);
      } else pull = Math.max(pull, w.shift(l, tmp2).length() + 0.6);
    }
    return tmp2.copy(real).addScaledVector(c, pull);
  }

  /** The body under a screen position, and where it was hit. */
  pick(x: number, y: number): { body: Body; point: Vector3 } | null {
    this.ray.setFromCamera(new Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.camera);
    const hit = this.ray.intersectObjects(this.bodies.map(b => b.group), true)[0];
    if (!hit) return null;
    for (let o = hit.object; o; o = o.parent!) { const i = this.bodies.findIndex(b => b.group === o); if (i >= 0) return { body: this.world.bodies[i], point: hit.point }; if (!o.parent) break; }
    return null;
  }
  /** Point on the level plane through y, under a screen position. */
  onPlane(x: number, y: number, h: number): Vector3 {
    this.ray.setFromCamera(new Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), this.camera);
    return this.world.view.ground(this.ray.ray.origin, h);
  }

  draw(dt: number, open: number) {
    // Change of size clears the canvas, so it must come before the picture is drawn, never after.
    this.pace(dt);
    const w = this.world, t = (skyUniforms.uTime.value += dt);
    w.bodies.forEach((b, i) => {
      const g = this.bodies[i].group, c = Math.cos(b.angle), s = Math.sin(b.angle), p = b.pivot;
      g.rotation.y = b.angle;
      g.position.set(p.x - p.x * c - p.z * s + b.offset.x, b.offset.y, p.z + p.x * s - p.z * c + b.offset.z);
      if (b.shardDir) for (const k of this.bodies[i].shards) k.mesh.position.copy(b.shardDir).multiplyScalar(k.by * b.scatter);
    });
    w.pads.forEach((p, i) => {
      const v = this.pads[i]; v.sink += ((p.down ? 1 : 0) - v.sink) * (1 - Math.exp(-dt * 4));
      v.mesh.position.y = p.p.y + 0.05 - v.sink * 0.06; v.mesh.material.emissiveIntensity = 0.25 + v.sink * 1.3;
    });
    w.doors.forEach((d, i) => { this.doors[i].position.y = d.y - (d.open * d.open * (3 - 2 * d.open)) * (DOOR + 0.02); this.doors[i].visible = d.open < 1; });
    w.springs.forEach((s, i) => { const v = this.springs[i]; v.plate.position.y = v.y + 0.06 + s.kick * 0.6; });
    w.switches.forEach((s, i) => {
      const v = this.switches[i]; v.turn += ((w.tone ? Math.PI : 0) + Math.PI - v.turn) * (1 - Math.exp(-dt * 7)); v.press += ((s.armed ? 0 : 1) - v.press) * (1 - Math.exp(-dt * 12));
      v.plate.rotation.y = v.turn; v.plate.position.y = s.p.y - v.press * 0.02;
    });
    w.bumpers.forEach((s, i) => { const k = 1 + s.kick * 0.28; this.bumpers[i].scale.set(k, 1 - s.kick * 0.2, k); });
    w.lights.forEach((l, i) => {
      const v = this.lights[i]; v.gone = clamp(v.gone + (l.got ? dt * 2.2 : -dt * 4), 0, 1);
      v.mesh.position.set(l.p.x, l.p.y + 0.72 + Math.sin(t * 1.6 + i) * 0.07 + v.gone * 1.6, l.p.z); v.mesh.rotation.y = t * 0.9 + v.gone * 9;
      const ready = !w.def.ordered || w.lights.every((o, k) => k >= i || o.got); v.lamp.visible = ready; v.off.visible = !ready;
      v.mesh.scale.setScalar(Math.max(0.001, 1 - v.gone ** 2)); v.mesh.visible = v.gone < 1;
    });
    for (const [i, b] of this.bodies.entries()) {
      for (const f of b.belts) f.arrows.forEach((m, k) => {
        const u = ((t * BELT * 0.8 / f.len + k / f.arrows.length) % 1 + 1) % 1, at = f.from + f.len * (f.sign > 0 ? u : 1 - u);
        m.position[f.along] = at; m.scale.setScalar(Math.max(0.001, Math.min(1, Math.min(u, 1 - u) * f.len * 2.6)));
      });
      for (const k of b.tiles) {
        const c = k.surface.crumble ?? 0, gone = c > CRUMBLE;
        k.sink = gone ? Math.min(1, k.sink + dt * 1.6) : Math.max(0, k.sink - dt * 2);
        // It shakes, then falls, and later rises again.
        k.mesh.position.set(!gone && c > 0 ? Math.sin(t * 61 + k.surface.x0) * 0.018 : 0, (!gone && c > 0 ? -0.03 : 0) - k.sink * k.sink * 9, !gone && c > 0 ? Math.cos(t * 53 + k.surface.z0) * 0.018 : 0);
        k.mesh.visible = k.sink < 1;
      }
      if (b.glass) {
        const g = b.glass, body = w.bodies[i].def, mist = body.mist, high = w.view.pitch / DEG;
        // How far the view is inside the range where this is solid. For the colours it is all or nothing.
        const pulse = w.pulse(w.bodies[i]), used = w.bodies[i].used;
        const there = body.once ? (used === 2 ? -160 : 60) : body.blink ? (pulse > 0 ? 40 : -60) : body.tint !== undefined ? (body.tint === w.tone ? 25 : -60) : mist ? Math.min(high - mist.from, mist.to - high) * 2.5 : w.glint(w.bodies[i]);
        if (g.marks) g.marks.visible = there >= 0;
        g.clear += (clamp(there >= 0 ? 0.62 + there * 0.03 : 0.32 + there * 0.002, body.once ? 0 : 0.2, mist || body.once ? 0.97 : 0.88) - g.clear) * (1 - Math.exp(-dt * 14));
        // Before it goes, it beats faster and faster.
        const beat = body.blink && pulse > 0 && pulse < 3 ? 0.5 + 0.5 * Math.cos(t * (9 + (3 - pulse) * 6)) : 0;
        if (body.once) { const q = this.bodies[i].group; g.mesh.visible = g.clear > 0.02; if (used === 1) q.position.y += Math.sin(t * 47) * 0.012; if (used === 2) q.position.y -= (1 - g.clear) * 2.5; }
        g.material.opacity = g.clear * (1 - beat * 0.5); g.material.emissiveIntensity = there >= 0 ? 0.35 : 0.22; g.material.depthWrite = there >= 0;
        for (const m of g.mesh.children) { m.castShadow = there >= 0; m.renderOrder = 1; }
      }
    }
    const u = this.portal.material.uniforms; u.uOpen.value = open; u.uLit.value += ((w.lit ? 1 : 0) - u.uLit.value) * (1 - Math.exp(-dt * 3));
    this.birds.forEach((b, i) => {
      const a = t * 0.13 + i * 0.16 + (i % 2) * 0.05, R = this.reach + 3 + (i % 3) * 0.9;
      b.position.set(this.center.x + Math.cos(a) * R, this.center.y + 5.5 + (i % 4) * 0.5 + Math.sin(t * 0.4 + i) * 0.4, this.center.z + Math.sin(a) * R);
      b.rotation.y = -a;
      const f = Math.sin(t * 7 + i * 1.7) * 0.22 * (0.5 + 0.5 * Math.sin(t * 0.5 + i)) + 0.08, q = b.geometry.getAttribute('position') as BufferAttribute;
      q.setY(2, f); q.setY(5, f); q.needsUpdate = true;
    });
    this.motes.position.copy(this.center); this.motes.material.uniforms.uSize.value = 6 * this.ratio * this.zoom;
    const real = w.worldPosition(tmp3);
    this.marble.update(dt, this.shownPosition(real), real, w.ball.v, w.ball.up);
    const tube = w.ball.tube ? Math.min(1, Math.abs(w.ball.tube.t * 2 - 1) * 1.35) : 1;
    this.marble.body.scale.setScalar(Math.max(0.001, (1 - open * 1.02) * tube));
    this.marble.caster.visible = open < 0.5 && tube > 0.6;
    this.sky.render(this.renderer);
    this.post.render(this.renderer, this.scene, this.camera, this.target);
  }

  /** Lower the resolution on slow machines instead of dropping frames. */
  private pace(dt: number) {
    this.frames++; if (dt > 0.026) this.slow++;
    if (this.frames < 90) return;
    if (this.mode !== 'auto') { this.frames = this.slow = 0; return; }
    if (this.slow > 55 && this.quality > 0.4) { this.quality -= 0.2; this.ratio = Math.max(0.75, this.ratio * 0.84); this.resize(); }
    this.frames = this.slow = 0;
  }
}
function makeDome(): Scene {
  const s = new Scene(), { uTop, uHorizon, uShade, uSunC, uSun } = skyUniforms;
  s.add(new Mesh(new SphereGeometry(10, 32, 24), new ShaderMaterial({
    side: BackSide, toneMapped: false, uniforms: { uTop, uHorizon, uShade, uSunC, uSun },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vDir; uniform vec3 uTop, uHorizon, uShade, uSunC, uSun; void main(){ vec3 r = normalize(vDir);
vec3 c = r.y > 0. ? mix(uHorizon, uTop, 1. - exp(-r.y * 3.)) : mix(uHorizon, mix(uShade, uHorizon, .4), 1. - exp(r.y * 4.)); gl_FragColor = vec4(c * 1.15 + uSunC * pow(max(dot(r, uSun), 0.), 40.) * 3., 1.); }`,
  })));
  return s;
}
const tmp = new Vector3(), tmp2 = new Vector3(), tmp3 = new Vector3();
