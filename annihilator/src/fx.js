// Sparks, shards, rings, and beams. All of them use fixed pools.
import * as THREE from 'three';
const C = new THREE.Color(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
const rnd = (a, b) => a + Math.random() * (b - a);

export class FX {
  constructor(scene, height) {
    this.h = height; const N = this.N = 1800; this.i = 0; this.live = [];
    this.pos = new Float32Array(N * 3); this.col = new Float32Array(N * 3); this.siz = new Float32Array(N); this.par = Array.from({ length: N }, () => ({ l: 0 }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.siz, 1));
    this.pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 800 } },
      vertexShader: 'attribute float size; attribute vec3 color; varying vec3 c; uniform float k; void main(){ c=color; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=size*k/-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: 'varying vec3 c; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*5.)-.007; if(a<=0.) discard; gl_FragColor=vec4(c*a,a); }' });
    this.points = new THREE.Points(g, this.pm); this.points.frustumCulled = false; scene.add(this.points);
    const K = this.K = 420; this.sh = Array.from({ length: K }, () => ({ l: 0 })); this.si = 0;
    this.shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.13), new THREE.MeshStandardMaterial({ roughness: 0.45 }), K); this.shards.frustumCulled = false; this.shards.castShadow = true;
    for (let i = 0; i < K; i++) { this.shards.setMatrixAt(i, M4.makeScale(0, 0, 0)); this.shards.setColorAt(i, C.set('#fff')); } scene.add(this.shards);
    const rg = new THREE.RingGeometry(0.9, 1, 72).rotateX(-Math.PI / 2), pool = (n, geo) => Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2 })); m.visible = false; m.frustumCulled = false; scene.add(m); return { m, l: 0 }; });
    this.rings = pool(36, rg); this.beams = pool(24, new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5));
  }
  spark(x, y, z, color, n = 10, v = 3, size = 0.22, life = 0.6, up = 2) {
    C.set(color);
    for (let j = 0; j < n; j++) { const i = this.i = (this.i + 1) % this.N, a = rnd(0, 6.283), s = rnd(0.2, 1) * v; Object.assign(this.par[i], { l: life * rnd(0.5, 1), m: life, vx: Math.cos(a) * s, vy: rnd(0, 1) * up, vz: Math.sin(a) * s, s: size * rnd(0.5, 1), r: C.r * 2.4, g: C.g * 2.4, b: C.b * 2.4 }); this.pos.set([x, y, z], i * 3); }
  }
  shatter(x, y, z, color, n = 16, v = 3.4) {
    C.set(color);
    for (let j = 0; j < n; j++) { const i = this.si = (this.si + 1) % this.K, a = rnd(0, 6.283), s = rnd(0.3, 1) * v; this.sh[i] = { l: rnd(0.7, 1.3), x: x + rnd(-0.3, 0.3), y: y + rnd(-0.2, 0.4), z, vx: Math.cos(a) * s, vy: rnd(1.5, 5), vz: Math.sin(a) * s, a: rnd(0, 6), b: rnd(0, 6), w: rnd(-12, 12), s: rnd(0.5, 1.5) }; this.shards.setColorAt(i, C); }
    this.shards.instanceColor.needsUpdate = true;
  }
  ring(x, z, r0, r1, color, life = 0.5, a = 1) { const o = this.rings.reduce((p, q) => (q.l < p.l ? q : p)); Object.assign(o, { l: life, t: life, r0, r1, a }); o.m.material.color.set(color).multiplyScalar(1.8); o.m.position.set(x, this.h(x, z) + 0.16, z); }
  beam(a, b, color, w = 0.05, life = 0.25) { const o = this.beams.reduce((p, q) => (q.l < p.l ? q : p)); Object.assign(o, { l: life, t: life, w }); o.m.material.color.set(color).multiplyScalar(4); o.m.position.copy(a); o.m.lookAt(b); o.len = a.distanceTo(b); }
  update(dt) {
    for (let i = 0; i < this.N; i++) { const p = this.par[i]; if (p.l <= 0) { if (this.siz[i]) this.siz[i] = 0; continue; } p.l -= dt; p.vy -= 5 * dt; const f = Math.exp(-2.4 * dt), k = Math.max(0, p.l / p.m); p.vx *= f; p.vz *= f; const o = i * 3; this.pos[o] += p.vx * dt; this.pos[o + 1] += p.vy * dt; this.pos[o + 2] += p.vz * dt; this.col[o] = p.r * k; this.col[o + 1] = p.g * k; this.col[o + 2] = p.b * k; this.siz[i] = p.s; }
    for (const a of ['position', 'color', 'size']) this.points.geometry.attributes[a].needsUpdate = true;
    let any = false;
    for (let i = 0; i < this.K; i++) { const p = this.sh[i]; if (p.l === 0) continue; any = true; p.l = Math.max(0, p.l - dt); p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const f = this.h(p.x, p.z) + 0.06; if (p.y < f && Math.abs(p.x) < 14 && Math.abs(p.z) < 8.5) { p.y = f; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; p.w *= 0.6; } p.a += p.w * dt; const s = p.s * Math.min(1, p.l * 3); this.shards.setMatrixAt(i, M4.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.a, p.b, 0)), S.setScalar(s))); }
    if (any) this.shards.instanceMatrix.needsUpdate = true;
    for (const o of this.rings) { o.l = Math.max(0, o.l - dt); o.m.visible = o.l > 0; if (o.l) { const k = 1 - o.l / o.t, e = 1 - (1 - k) ** 3; o.m.scale.setScalar(o.r0 + (o.r1 - o.r0) * e); o.m.material.opacity = (1 - k) * o.a; } }
    for (const o of this.beams) { o.l = Math.max(0, o.l - dt); o.m.visible = o.l > 0; if (o.l) { const k = o.l / o.t; o.m.scale.set(o.w * k, o.w * k, o.len); o.m.material.opacity = k; } }
  }
}
