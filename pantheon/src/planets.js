// Draws worlds. The hidden samples go to the graphics card, and the shader turns them into smooth land and borders.
import * as THREE from 'three';
import { topo, faceDir, clamp, mul, norm, sub, dot, qrot, qinv, hash } from './math.js';
import { bodyQ, bodyPos, HS, solid, ground } from './bodies.js';
import { AGES, FIRST_WILD } from './data.js';
import * as G from './shaders.js';
import { Scatter } from './scatter.js';

const geos = {}, col = (h) => new THREE.Color(h);
function sphere(M) {
  if (geos[M]) return geos[M]; const w = M + 1, n = 6 * w * w, p = new Float32Array(n * 3), f = new Float32Array(n * 3), tu = new Float32Array(n * 3), tv = new Float32Array(n * 3), I = [], e = 1e-3, H = Math.PI / 2;
  for (let q = 0; q < 6; q++) { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const k = (q * w * w + j * w + i) * 3, a = i / M * 2 - 1, b = j / M * 2 - 1, d = faceDir(q, a, b), u = norm(sub(faceDir(q, a + e, b), faceDir(q, a - e, b))), v = norm(sub(faceDir(q, a, b + e), faceDir(q, a, b - e))); p.set(d, k); f.set([q, i / M, j / M], k); tu.set(mul(u, H), k); tv.set(mul(v, H), k); }
    const a = [faceDir(q, 0, 0), faceDir(q, 0.1, 0), faceDir(q, 0, 0.1)], x = sub(a[1], a[0]), y = sub(a[2], a[0]), flip = dot([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], a[0]) < 0;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const s = q * w * w + j * w + i; if (flip) I.push(s, s + w, s + 1, s + 1, s + w, s + w + 1); else I.push(s, s + 1, s + w, s + 1, s + w + 1, s + w); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('fuv', new THREE.BufferAttribute(f, 3)); g.setAttribute('tu', new THREE.BufferAttribute(tu, 3)); g.setAttribute('tv', new THREE.BufferAttribute(tv, 3)); g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(I), 1) : I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.2); return geos[M] = g;
}
const ball = new THREE.SphereGeometry(1, 72, 40), disc = new THREE.PlaneGeometry(1, 1), U = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
const tex = (P, type) => { const t = new THREE.DataArrayTexture(type === THREE.FloatType ? new Float32Array(P * P * 24) : new Uint8Array(P * P * 24), P, P, 6); t.format = THREE.RGBAFormat; t.type = type; t.needsUpdate = true; return t; };
const lin = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };

export class Planet {
  constructor(V, b) { this.V = V; this.b = b; this.group = new THREE.Group(); this.spin = new THREE.Group(); this.group.add(this.spin); V.scene.add(this.group); this.sun = new THREE.Vector3(1, 0, 0); this.sunW = new THREE.Vector3(); this.inv = new THREE.Matrix3(); this.last = -9; this.make(); }
  make() {
    const b = this.b, V = this.V; this.spin.clear(); for (const m of [this.air, this.ring]) if (m) this.group.remove(m); this.scatter?.dispose(); this.scatter = null; this.look = b.look || 0; this.kind = b.kind; this.clouds = null; const shared = { cam: V.camPos, time: V.time, sunCol: V.sunCol, glow: V.glow };
    if (solid(b)) {
      const P = topo(b.N).P; this.tA?.dispose(); this.tB?.dispose(); this.tC?.dispose(); this.tD?.dispose(); this.tA = tex(P, THREE.FloatType); this.tB = tex(P, THREE.UnsignedByteType); this.tC = tex(P, THREE.UnsignedByteType); this.tD = tex(P, THREE.UnsignedByteType); const n = topo(b.N).n; this.pop = new Float32Array(n); this.ctl = new Float32Array(n); this.own = new Uint8Array(n);
      const u = this.u = { ...U({ tA: this.tA, tB: this.tB, tC: this.tC, tD: this.tD, pal: V.pal, inv: this.inv, N: b.N, R: b.R, hs: HS, sea: b.sea, air: b.air, frost: 1, liquid: 0, tox: 0, cloudy: 0, sun: this.sun, cGround: col(b.col.ground), cVeg: col(b.col.veg), cRock: col(b.col.rock), cSea: col(b.col.sea), cSky: col(b.col.sky), brush: new THREE.Vector4(), wave: new THREE.Vector4() }), cam: { value: V.camPos }, time: V.time, sunCol: V.sunCol, glow: V.glow, mode: V.mode, over: V.over, sel: V.sel, brushCol: V.brushCol };
      this.mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: G.planetVS, fragmentShader: G.planetFS }); this.mesh = new THREE.Mesh(sphere(24), this.mat); this.mesh.frustumCulled = false; this.spin.add(this.mesh); this.last = -9; this.snap = true;
      this.cu = { ...U({ sun: this.sun, center: this.group.position, amount: 0.5, fade: 1, seed: b.seed % 91, cCloud: col('#ffffff') }), time: V.time }; this.clouds = new THREE.Mesh(ball, new THREE.ShaderMaterial({ uniforms: this.cu, vertexShader: G.shellVS, fragmentShader: G.cloudFS, transparent: true, depthWrite: false })); this.clouds.renderOrder = 4; this.spin.add(this.clouds); this.scatter = new Scatter(V, this);
    } else if (b.kind === 'gas') { this.u = { ...U({ sun: this.sun, inv: this.inv, seed: b.seed % 57, c1: col(b.col.ground), c2: col(b.col.veg), c3: col(b.col.rock), c4: col(b.col.sea), cSky: col(b.col.sky) }), ...{ cam: { value: V.camPos }, time: V.time, sunCol: V.sunCol, glow: V.glow } }; this.mesh = new THREE.Mesh(ball, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: G.shellVS, fragmentShader: G.gasFS })); this.spin.add(this.mesh); }
    else { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = b.seed % 50, k = 0.8 + 0.2 * Math.sin(x * 2.3 + s) * Math.cos(y * 3.1 + s) + 0.13 * Math.sin(z * 4.7 + s * 2) + 0.07 * Math.sin(x * 9 + y * 7 + s); p.setXYZ(i, x * k * 1.15, y * k * 0.8, z * k); } g.computeVertexNormals(); const n = p.count; g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); const c = col(b.col.ground); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array([c.r, c.g, c.b]), 3)); this.mesh = new THREE.InstancedMesh(g, V.shipMat, 1); this.mesh.setMatrixAt(0, new THREE.Matrix4()); this.mesh.frustumCulled = false; this.spin.add(this.mesh); this.u = null; }
    if (b.kind !== 'rock') { this.au = { ...U({ center: this.group.position, sunW: this.sunW, cSky: col(b.col.sky), R: b.R, air: b.air }), cam: { value: V.camPos } }; this.air = new THREE.Mesh(ball, new THREE.ShaderMaterial({ uniforms: this.au, vertexShader: G.shellVS, fragmentShader: G.airFS, side: THREE.BackSide, ...lin })); this.air.renderOrder = 5; this.group.add(this.air); } else this.air = null;
    this.ring = null; if (b.ring) { const g = new THREE.RingGeometry(1.4, 2.36, 128, 1); g.rotateX(-Math.PI / 2); this.ru = U({ center: this.group.position, sunW: this.sunW, col: col(b.col.ground).lerp(new THREE.Color('#ffffff'), 0.35), R: b.R, seed: b.seed % 37 }); this.ring = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.ru, vertexShader: G.shellVS, fragmentShader: G.ringFS.replace(/length\(vL\.xz\)\/R/g, 'length(vL.xz)'), side: THREE.DoubleSide, transparent: true, depthWrite: false })); this.ring.renderOrder = 6; this.group.add(this.ring); } void shared; void disc;
  }
  dispose() { this.V.scene.remove(this.group); this.scatter?.dispose(); for (const t of [this.tA, this.tB, this.tC, this.tD]) t?.dispose(); }
  // copy the fields into textures, with ease between the steps of the simulation
  pack(snap) {
    const b = this.b, T = topo(b.N), n = T.n, { pop, ctl, own } = this, A = this.tA.image.data, B = this.tB.image.data, C = this.tC.image.data, D = this.tD.image.data, e = snap ? 1 : 0.24, sea = b.sea, nb = T.nb;
    for (let i = 0; i < n; i++) { let o = b.own[i], c = b.ctl[i]; if (b.h[i] < sea) { o = 0; for (let q = 0; q < 4; q++) { const j = nb[i * 4 + q]; if (b.own[j] && b.h[j] >= sea) { o = b.own[j]; c = b.ctl[j]; break; } } } if (o !== own[i]) { ctl[i] = own[i] && o && c > 0.3 ? c : 0; own[i] = o; } ctl[i] += (c - ctl[i]) * e; pop[i] += (b.pop[i] - pop[i]) * e; }
    for (let k = 0, m = T.pad.length; k < m; k++) { const i = T.pad[k], q = k * 4; A[q] = b.h[i]; A[q + 1] = b.temp[i]; A[q + 2] = b.wet[i]; A[q + 3] = b.veg[i]; B[q] = Math.min(255, pop[i] * 127); B[q + 1] = own[i]; B[q + 2] = ctl[i] * 255; B[q + 3] = Math.min(255, b.fire[i] * 255); C[q] = Math.min(255, b.lava[i] * 255); C[q + 1] = b.rad[i] * 255; C[q + 2] = b.exo[i]; C[q + 3] = Math.min(255, b.exs[i] * 255); let j = i; if (!b.own[i] && own[i]) for (let r = 0; r < 4; r++) if (b.own[nb[i * 4 + r]] === own[i]) { j = nb[i * 4 + r]; break; } D[q] = b.cul[j]; D[q + 1] = b.rel[j]; D[q + 2] = b.inf[i] > 0 ? 80 + b.inf[i] * 175 : 0; }
    this.tA.needsUpdate = this.tB.needsUpdate = this.tC.needsUpdate = this.tD.needsUpdate = true;
  }
  update(S, t, focus) {
    const b = this.b, V = this.V; if ((b.look || 0) !== this.look || this.kind !== b.kind || (b.N && this.pop.length !== topo(b.N).n)) this.make();
    const p = bodyPos(S, b, V.year), q = bodyQ({ year: V.year }, b), g = this.group; const sh = b.shake > 0 && focus && !V.calm ? b.shake * 0.05 * b.R * 0.3 : 0; g.position.set(p[0] + Math.sin(t * 61) * sh, p[1] + Math.sin(t * 47) * sh, p[2]); this.spin.quaternion.set(q[0], q[1], q[2], q[3]); this.pos = p; this.q = q;
    const s = norm(mul(p, -1)); this.sunW.set(...s); this.sun.set(...qrot(qinv(q), s)); this.inv.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(this.spin.quaternion.clone().invert())); const d = V.camPos.distanceTo(g.position); this.d = d; const near = b.R / d; const r = b.R; this.vis = near > 0.004;
    if (solid(b)) {
      const u = this.u, c = b.col; this.mesh.geometry = sphere(near > 0.3 && V.quality > 0 ? 144 : near > 0.12 ? 72 : near > 0.03 ? 36 : 14); if (this.scatter.R !== r) { this.scatter.R = r; this.scatter.dirty = true; } u.R.value = r; u.sea.value = b.sea; u.air.value = b.air; u.tox.value = b.tox ? 1 : 0; u.liquid.value = b.liquid || 0; u.frost.value = clamp(b.air * 2 + b.water * 2); for (const [k, h] of [['cGround', c.ground], ['cVeg', c.veg], ['cRock', c.rock], ['cSea', c.sea], ['cSky', c.sky]]) u[k].value.set(h);
      const gap = focus ? 0.1 : near > 0.08 ? 0.5 : 2.5; if (t - this.last > gap || this.snap || b.touched) { this.pack(this.snap || !focus || S.paused); this.last = t; this.snap = false; b.touched = false; }
      const wet = clamp(b.clouds * (0.35 + b.air * 0.65) * (b.air > 0.04 ? 1 : 0) + (AGES[b.age].wet || 0) * 0.4); this.clouds.visible = wet > 0.03; this.clouds.scale.setScalar(r * 1.062); this.cu.amount.value = wet; this.cu.fade.value = (1 - 0.94 * clamp((1.0 - (d - r) / r) * 1.6)) * (V.cloudsOn ? 1 : 0.12); this.cu.cCloud.value.set(b.age === 'ash' ? '#7d746c' : b.tox ? c.sky : '#ffffff');
      const w = S.ents.find((e) => e.k === 'tsunami' && e.pid === b.id); if (w) { const a = w.t * 2.6 / r; u.wave.value.set(...w.d, Math.floor(clamp(1 - w.t / 9) * 100) + Math.min(0.999, a / 4)); } else u.wave.value.w = 0;
      this.scatter.update(S, t, focus && near > 0.13);
    } else { this.mesh.scale.setScalar(r); if (this.u?.c1) { this.u.c1.value.set(b.col.ground); this.u.c2.value.set(b.col.veg); this.u.c3.value.set(b.col.rock); this.u.c4.value.set(b.col.sea); this.u.cSky.value.set(b.col.sky); } }
    if (this.air) { this.air.scale.setScalar(r * 1.13); this.au.R.value = r; this.au.air.value = b.kind === 'gas' ? 0.8 : b.air; this.au.cSky.value.set(b.age === 'ash' ? '#a08a78' : b.col.sky); this.air.visible = b.air > 0.02; }
    if (this.ring) { this.ring.scale.setScalar(r); this.ru.R.value = r; this.ring.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), b.tilt); }
  }
  // the ground under a ray, in the frame of the planet
  hit(o, d) {
    const b = this.b, c = this.pos, oc = sub(o, c), k = dot(oc, d); let r = b.R * (b.N ? 1 + Math.max(b.sea, 0) * HS : 1), res = null; for (let i = 0; i < 4; i++) { const D = k * k - dot(oc, oc) + r * r; if (D < 0) { if (i) break; if (b.kind === 'solid') return null; return null; } const s = -k - Math.sqrt(D); if (s < 0) return null; const p = [oc[0] + d[0] * s, oc[1] + d[1] * s, oc[2] + d[2] * s]; res = { s, d: norm(qrot(qinv(this.q), p)) }; if (!b.N) break; r = ground(b, res.d); } return res;
  }
}
export { FIRST_WILD, hash };
