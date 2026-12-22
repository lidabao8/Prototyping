import { Color, Group, LatheGeometry, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry, TorusGeometry, Vector2, Vector3, CircleGeometry, MeshBasicMaterial, type BufferGeometry, type Material } from 'three';

/** A small traveller: long coral cloak, wide straw hat, and a lantern. */
export class Walker {
  readonly body = new Group();
  /** Unseen copy that stands where the walker truly is, to cast an honest shadow. */
  readonly caster: Mesh;
  private readonly inner = new Group();
  private readonly lantern = new Group();
  private readonly blob: Mesh;
  private phase = 0; private pace = 0; private heading = 0;

  constructor() {
    const cloak = new MeshStandardMaterial({ color: '#e2503f', roughness: 0.8 });
    const dark = new MeshStandardMaterial({ color: '#7c2036', roughness: 0.9 });
    const straw = new MeshStandardMaterial({ color: '#f3dca4', roughness: 0.75 });
    const skin = new MeshStandardMaterial({ color: '#8a5a44', roughness: 0.8 });
    const glow = new MeshStandardMaterial({ color: '#fff3cf', emissive: new Color('#ffc45a'), emissiveIntensity: 2.2 });
    const add = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, to: Group = this.inner) => { const k = new Mesh(g, m); k.position.set(x, y, z); k.receiveShadow = false; to.add(k); return k; };
    const L = (p: [number, number][], n = 24) => new LatheGeometry(p.map(q => new Vector2(...q)), n);
    const shape = L([[0, 0.04], [0.27, 0.05], [0.255, 0.2], [0.2, 0.5], [0.15, 0.78], [0.1, 0.86], [0, 0.88]]);
    add(shape, cloak);
    add(L([[0.272, 0.04], [0.276, 0.09], [0.266, 0.13]]), straw);
    add(L([[0.2, 0.62], [0.215, 0.6], [0.15, 0.86], [0.1, 0.9]]), dark);
    add(new SphereGeometry(0.135, 20, 16), skin, 0, 0.98);
    add(L([[0.33, 1.02], [0.32, 1.045], [0.17, 1.1], [0.1, 1.2], [0, 1.26]]), straw);
    add(L([[0.33, 1.02], [0.12, 1.06]]), dark);
    add(new TorusGeometry(0.155, 0.016, 8, 24).rotateX(Math.PI / 2), cloak, 0, 1.115);
    this.lantern.position.set(0.24, 0.62, 0.1);
    add(new CylinderGeometry(0.05, 0.05, 0.1, 10), glow, 0, -0.12, 0, this.lantern);
    add(new CylinderGeometry(0.012, 0.06, 0.05, 10), dark, 0, -0.045, 0, this.lantern);
    add(new CylinderGeometry(0.008, 0.008, 0.1, 6), dark, 0, 0, 0, this.lantern);
    this.inner.add(this.lantern);
    this.body.add(this.inner);
    this.blob = new Mesh(new CircleGeometry(0.3, 24).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#1c2550', transparent: true, opacity: 0.26, depthWrite: false }));
    this.blob.position.y = 0.025;
    this.body.add(this.blob);
    this.caster = new Mesh(shape.clone(), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    this.caster.castShadow = true;
  }

  /** Returns true on each footfall. */
  update(dt: number, shown: Vector3, real: Vector3, speed: number, dir: Vector3 | null): boolean {
    this.body.position.copy(shown); this.caster.position.copy(real);
    const moving = speed > 0.15 ? 1 : 0;
    this.pace += (moving - this.pace) * Math.min(1, dt * 9);
    const old = this.phase;
    this.phase += dt * 10.5 * this.pace;
    if (dir) {
      const want = Math.atan2(dir.x, dir.z);
      let d = want - this.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      this.heading += d * Math.min(1, dt * 11);
    }
    this.inner.rotation.set(0.09 * this.pace, this.heading, Math.sin(this.phase) * 0.055 * this.pace, 'YXZ');
    this.inner.position.y = Math.abs(Math.sin(this.phase)) * 0.055 * this.pace;
    const t = performance.now() / 1000;
    this.inner.scale.y = 1 + Math.sin(t * 1.9) * 0.008;
    this.lantern.rotation.x = Math.sin(this.phase + 0.6) * 0.3 * this.pace + Math.sin(t * 1.3) * 0.05;
    return Math.floor(old / Math.PI) !== Math.floor(this.phase / Math.PI) && this.pace > 0.5;
  }
}
