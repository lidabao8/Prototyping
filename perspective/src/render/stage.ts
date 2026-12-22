import {
  NeutralToneMapping, AdditiveBlending, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, GreaterDepth, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, Points, Raycaster, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { clamp, dirOf, type Body, type Link, type Port, type World } from '../logic/world';
import { DEG } from '../logic/view';
import { applyHour, makeBackdrop, skyUniforms } from './backdrop';
import { buildBody, buildPort, ring, type BodyView, type PortView } from './builder';
import { material, makeKit } from './materials';
import { hourAt } from './palette';
import { Walker } from './walker';

interface Joint { mesh: Mesh<BufferGeometry, MeshBasicMaterial>; a: Port; b: Port; open: number }
interface Ripple { mesh: Mesh<BufferGeometry, MeshBasicMaterial>; age: number; body: Body; p: Vector3 }

export class Stage {
  readonly renderer: WebGLRenderer;
  readonly camera = new OrthographicCamera();
  readonly scene = new Scene();
  readonly walker = new Walker();
  readonly target = new Vector3();
  zoom = 1;
  /** 0..1. Lowers and shrinks the scene to leave room for the title. */
  drop = 0;
  private half = 0;
  private extent: Vector3[] = [];
  private readonly sun = new DirectionalLight();
  private readonly hemi = new HemisphereLight();
  private readonly kit = makeKit();
  private level = new Group();
  private bodies: BodyView[] = [];
  private ports: PortView[] = [];
  private joints: Joint[] = [];
  private ripples: Ripple[] = [];
  private pads: { mesh: Mesh<BufferGeometry, MeshStandardMaterial>; sink: number }[] = [];
  private portal!: Mesh<BufferGeometry, ShaderMaterial>;
  private motes!: Points<BufferGeometry, ShaderMaterial>;
  private birds: Mesh[] = [];
  private center = new Vector3();
  private reach = 12;
  private ratio = Math.min(devicePixelRatio, 2);
  private slow = 0; private frames = 0;
  private world!: World;
  private readonly ray = new Raycaster();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.035; this.sun.shadow.radius = 3;
    this.scene.add(makeBackdrop(), this.sun, this.sun.target, this.hemi, this.walker.body, this.walker.caster);
    this.walker.body.traverse(o => { o.renderOrder = 3; });
    // Where stone hides the walker, a faint shape still shows.
    const ghost = new Mesh(this.walker.caster.geometry, new MeshBasicMaterial({ color: '#e2503f', transparent: true, opacity: 0.32, depthFunc: GreaterDepth, depthWrite: false }));
    ghost.renderOrder = 2; this.walker.body.add(ghost);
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

  load(world: World, index: number, count: number) {
    this.scene.remove(this.level);
    this.level.traverse(o => { if (o instanceof Mesh) o.geometry.dispose(); });
    for (const p of this.ports) p.material.dispose();
    this.world = world; this.level = new Group(); this.joints = []; this.ripples = []; this.pads = [];
    this.scene.add(this.level);

    const hour = hourAt(count > 1 ? index / (count - 1) : 0);
    const az = (world.def.view.yaw + 62) * DEG, el = hour.height * DEG;
    const dir = new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    applyHour(hour, dir);
    this.sun.color.copy(hour.sun); this.sun.intensity = hour.sunPower;
    this.hemi.color.copy(hour.sky); this.hemi.groundColor.copy(hour.bounce); this.hemi.intensity = hour.fill;
    this.kit.stone.color.copy(hour.stone); this.kit.roof.color.copy(hour.roof);
    this.kit.lamp.emissiveIntensity = 1 + hour.night * 2.4;
    this.kit.dark.emissive.set('#ffb45a'); this.kit.dark.emissiveIntensity = hour.night * 0.5;
    this.motes.material.uniforms.uColor.value.copy(hour.sun);

    this.bodies = world.bodies.map(b => { const v = buildBody(world, b, this.kit); this.level.add(v.group); return v; });
    this.ports = world.ports.map(p => { const v = buildPort(p, this.kit.brass); this.bodies[p.body.index].group.add(v.mesh); return v; });
    for (const p of world.pads) {
      const m = new Mesh(ring(0.62, 0.62), material('plain', { color: '#d8a544', roughness: 0.3, metalness: 0.5, emissive: new Color('#ff9f2e'), emissiveIntensity: 0.25 }));
      const r = new Mesh(ring(0.84, 0.12), this.kit.brass);
      m.position.copy(p.p).y += 0.05; r.position.copy(p.p).y += 0.01;
      m.receiveShadow = r.receiveShadow = true;
      this.bodies[p.body.index].group.add(m, r);
      this.pads.push({ mesh: m, sink: 0 });
    }
    const face = dirOf[world.def.goal.face];
    this.portal = new Mesh(new PlaneGeometry(1.04, 1.98).translate(0, 0.99, 0), new ShaderMaterial({
      transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false, uniforms: { uTime: skyUniforms.uTime, uOpen: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime, uOpen; void main(){ vec2 p = vec2((vUv.x - .5) * 1.04, vUv.y * 1.98); float r = p.y > 1.46 ? length(vec2(p.x, p.y - 1.46)) : abs(p.x); if (r > .52) discard;
float w = .5 + .5 * sin(uTime * 1.4 - r * 9. + p.y * 2.); vec3 c = mix(vec3(1., .82, .45), vec3(1., .98, .9), smoothstep(.5, 0., r) + uOpen); gl_FragColor = vec4(c, .55 + .2 * w * smoothstep(.52, 0., r) + .25 * smoothstep(.5, 0., r) + uOpen); }`,
    }));
    this.portal.position.copy(world.goal.p); this.portal.rotation.y = Math.atan2(face[0], face[1]);
    this.bodies[world.goal.body.index].group.add(this.portal);

    // Frame the walkable stone, with raised parts where they will finally be.
    const lo = new Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate(), v = new Vector3();
    let low = 1e9;
    this.extent = []; this.half = 0;
    for (const s of world.surfaces) for (const [x, z] of [[s.x0, s.z0], [s.x1, s.z1]]) {
      v.set(x, s.y0, z);
      const l = s.body.def.lift; if (l) v.add(new Vector3(...l.by));
      lo.min(v); hi.max(v); low = Math.min(low, v.y);
      this.extent.push(v.clone(), v.clone().setY(v.y + 2.4));
    }
    for (const b of world.bodies) for (const d of b.def.deco ?? []) {
      v.set(d.x, d.y + d.w, d.z); const l = b.def.lift; if (l) v.add(new Vector3(...l.by));
      this.extent.push(v.clone());
    }
    this.center.addVectors(lo, hi).multiplyScalar(0.5);
    this.reach = 0;
    for (const s of world.surfaces) for (const [x, z] of [[s.x0, s.z0], [s.x1, s.z1], [s.x0, s.z1], [s.x1, s.z0]])
      this.reach = Math.max(this.reach, Math.hypot(x - this.center.x, z - this.center.z));
    this.reach = Math.max(8.5, this.reach + 1.6);
    skyUniforms.uFade.value.set(low - 3, low - 13);
    const R = this.reach + 6, sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 1; sc.far = 110; sc.updateProjectionMatrix();
    this.sun.position.copy(this.center).addScaledVector(dir, 55); this.sun.target.position.copy(this.center);
    this.target.copy(this.center);
    this.walker.body.scale.setScalar(1);
  }

  resize() {
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.renderer.getDrawingBufferSize(skyUniforms.uRes.value);
  }

  /** World units from the middle to the top of the screen. */
  get halfHeight(): number { return this.half / this.zoom; }

  aim(dt: number) {
    const w = this.world, v = w.view;
    // Frame the level as it looks from here. Panning and zoom do not change what lines up.
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of this.extent) { const x = p.dot(v.right), y = p.dot(v.up); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const a = innerWidth / innerHeight, c = this.camera;
    const fit = Math.max((y1 - y0) / 2 * 1.2 + 0.6, ((x1 - x0) / 2 + 1.6) / a, this.reach * 0.5);
    const k = this.half ? 1 - Math.exp(-dt * 2) : 1;
    this.half += (fit - this.half) * k;
    const me = w.worldPosition(tmp), f = clamp((this.zoom - 1) * 1.2, 0.12, 0.9);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - this.half * (0.07 - this.drop * 0.5);
    const px = mx + (me.dot(v.right) - mx) * f, py = my + (me.dot(v.up) - my) * f;
    const want = tmp3.set(0, 0, 0).addScaledVector(v.right, px).addScaledVector(v.up, py).addScaledVector(v.c, this.center.dot(v.c));
    if (k === 1) this.target.copy(want); else this.target.lerp(want, 1 - Math.exp(-dt * 2.6));
    const h = this.halfHeight * (1 + this.drop * 0.3);
    c.top = h; c.bottom = -h; c.right = h * a; c.left = -h * a; c.near = 1; c.far = 260;
    c.position.copy(this.target).addScaledVector(v.c, 120);
    c.up.set(0, 1, 0); c.lookAt(this.target); c.updateProjectionMatrix(); c.updateMatrixWorld();
    skyUniforms.uYaw.value = v.yaw; skyUniforms.uPitch.value = v.pitch;
  }

  /** Draw the walker in front of a nearer platform that it is about to step on. Invisible, as it moves along the line of sight. */
  private shownPosition(real: Vector3): Vector3 {
    const w = this.world, place = w.place;
    let pull = 0;
    const depth = real.dot(w.view.c);
    const near = (p: Port) => { pull = Math.max(pull, p.worldMid.dot(w.view.c) - depth + 0.8); };
    if (place.kind === 'gap') { near(place.from); near(place.to); }
    else for (const p of w.ports) if (p.body === place.surface.body && p.worldMid.distanceTo(real) < 1.6)
      for (const q of w.linksOf(p)) if (q.worldMid.dot(w.view.c) > p.worldMid.dot(w.view.c)) near(q);
    return tmp2.copy(real).addScaledVector(w.view.c, pull);
  }

  private updateJoints(dt: number, links: Link[]) {
    for (const l of links) if (!this.joints.some(j => j.a === l.a && j.b === l.b)) {
      const g = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(12), 3));
      g.setIndex([0, 1, 2, 2, 1, 3]);
      const m = new Mesh(g, new MeshBasicMaterial({ color: '#ffd587', side: DoubleSide, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
      m.frustumCulled = false; m.renderOrder = 1;
      this.level.add(m); this.joints.push({ mesh: m, a: l.a, b: l.b, open: 0 });
    }
    this.joints = this.joints.filter(j => {
      const on = links.some(l => l.a === j.a && l.b === j.b);
      j.open = clamp(j.open + (on ? dt * 3 : -dt * 5), 0, 1);
      if (!on && j.open === 0) { this.level.remove(j.mesh); j.mesh.geometry.dispose(); j.mesh.material.dispose(); return false; }
      // The strip runs from one visible edge to the other, so it has the shape of the offset.
      const pos = j.mesh.geometry.getAttribute('position') as BufferAttribute;
      const corner = (i: number, p: Port, s: number) => pos.setXYZ(i, p.worldMid.x - p.worldOut.z * s * p.hw, p.worldMid.y + 0.012, p.worldMid.z + p.worldOut.x * s * p.hw);
      corner(0, j.a, 1); corner(1, j.a, -1); corner(2, j.b, -1); corner(3, j.b, 1);
      pos.needsUpdate = true;
      j.mesh.material.opacity = j.open * j.open * (3 - 2 * j.open);
      return true;
    });
  }

  ripple(body: Body, local: Vector3, ok: boolean) {
    const m = new Mesh(ring(0.42, 0.07), new MeshBasicMaterial({ color: ok ? '#ffc860' : '#7b86ad', transparent: true, depthWrite: false }));
    m.position.copy(local).y += 0.03;
    this.bodies[body.index].group.add(m); this.ripples.push({ mesh: m, age: 0, body, p: local });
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

  draw(dt: number, speed: number, dir: Vector3 | null, open: number): boolean {
    const w = this.world, t = (skyUniforms.uTime.value += dt);
    w.bodies.forEach((b, i) => {
      const g = this.bodies[i].group, c = Math.cos(b.angle), s = Math.sin(b.angle), p = b.pivot;
      g.rotation.y = b.angle;
      g.position.set(p.x - p.x * c - p.z * s + b.offset.x, b.offset.y, p.z + p.x * s - p.z * c + b.offset.z);
      if (b.shardDir) for (const k of this.bodies[i].shards) {
        k.mesh.position.copy(b.shardDir).multiplyScalar(k.by * b.scatter);
      }
    });
    for (const v of this.ports) {
      let near = 0;
      for (const q of w.ports) if (q !== v.port && q.surface !== v.port.surface) near = Math.max(near, w.nearness(v.port, q));
      if (w.links.some(l => l.a === v.port || l.b === v.port)) near = 1;
      v.port.glow += (near - v.port.glow) * (1 - Math.exp(-dt * 6));
      v.material.emissiveIntensity = v.port.glow * v.port.glow * 1.5;
      v.mesh.visible = !v.port.body.shardDir || w.solid(v.port.body);
    }
    w.pads.forEach((p, i) => {
      const v = this.pads[i]; v.sink += ((p.down ? 1 : 0) - v.sink) * (1 - Math.exp(-dt * 4));
      v.mesh.position.y = p.p.y + 0.05 - v.sink * 0.06; v.mesh.material.emissiveIntensity = 0.25 + v.sink * 1.3;
    });
    this.updateJoints(dt, w.links);
    this.ripples = this.ripples.filter(r => {
      r.age += dt * 1.7; r.mesh.scale.setScalar(0.5 + r.age * 0.9); r.mesh.material.opacity = Math.max(0, 1 - r.age);
      if (r.age < 1) return true;
      r.mesh.removeFromParent(); r.mesh.geometry.dispose(); return false;
    });
    this.portal.material.uniforms.uOpen.value = open;
    this.birds.forEach((b, i) => {
      const a = t * 0.13 + i * 0.16 + (i % 2) * 0.05, R = this.reach + 3 + (i % 3) * 0.9;
      b.position.set(this.center.x + Math.cos(a) * R, this.center.y + 5.5 + (i % 4) * 0.5 + Math.sin(t * 0.4 + i) * 0.4, this.center.z + Math.sin(a) * R);
      b.rotation.y = -a;
      const f = Math.sin(t * 7 + i * 1.7) * 0.22 * (0.5 + 0.5 * Math.sin(t * 0.5 + i)) + 0.08, q = b.geometry.getAttribute('position') as BufferAttribute;
      q.setY(2, f); q.setY(5, f); q.needsUpdate = true;
    });
    this.motes.position.copy(this.center); this.motes.material.uniforms.uSize.value = 6 * this.ratio * this.zoom;
    const real = w.worldPosition(tmp3);
    const foot = this.walker.update(dt, this.shownPosition(real), real, speed, dir);
    this.walker.body.scale.setScalar(Math.max(0.001, 1 - open * 1.02));
    this.walker.caster.visible = open < 0.5;
    this.renderer.render(this.scene, this.camera);
    this.pace(dt);
    return foot;
  }

  /** Lower the resolution on slow machines instead of dropping frames. */
  private pace(dt: number) {
    this.frames++; if (dt > 0.026) this.slow++;
    if (this.frames < 90) return;
    if (this.slow > 55 && this.ratio > 0.75) { this.ratio = Math.max(0.75, this.ratio - 0.35); this.resize(); }
    this.frames = this.slow = 0;
  }
}
const tmp = new Vector3(), tmp2 = new Vector3(), tmp3 = new Vector3();
