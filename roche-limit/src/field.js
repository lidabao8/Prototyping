import * as T from 'three';
import { rng, noise3, fbm, makeShape } from './noise.js';
import { sectorAt as realSector } from './sectors.js';

const SHAPES = 7, LODS = [30, 13, 6], CAP = 420, CELL = 160, VIEW = 1700, SLAB = 40;
const V = () => new T.Vector3();
const a = V(), b = V(), c = V(), M = new T.Matrix4(), Q = new T.Quaternion(), S = V();

function rockGeometry(f, n) {
  // Sphere made of six n x n grids, with exact normals from the shape function.
  const pos = [], nor = [], ao = [], idx = [];
  const ax = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const p = V(), t1 = V(), t2 = V(), q1 = V(), q2 = V(), u = V(), w = V(), nn = V();
  for (const A of ax) {
    nn.fromArray(A); u.set(A[1], A[2], A[0]); w.crossVectors(nn, u);
    const base = pos.length / 3;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const s = Math.tan((i / n * 2 - 1) * 0.7854), t = Math.tan((j / n * 2 - 1) * 0.7854);
      p.copy(nn).addScaledVector(u, s).addScaledVector(w, t).normalize();
      const r = f(p.x, p.y, p.z), e = 1.1 / n;
      t1.copy(u).addScaledVector(p, -u.dot(p)).normalize(); t2.crossVectors(p, t1);
      q1.copy(p).addScaledVector(t1, e).normalize(); const r1 = f(q1.x, q1.y, q1.z); q1.multiplyScalar(r1);
      q2.copy(p).addScaledVector(t2, e).normalize(); const r2 = f(q2.x, q2.y, q2.z); q2.multiplyScalar(r2);
      p.multiplyScalar(r); pos.push(p.x, p.y, p.z);
      q1.sub(p); q2.sub(p); q1.cross(q2).normalize(); nor.push(q1.x, q1.y, q1.z);
      ao.push(T.MathUtils.clamp(0.3 + (r - 0.5) * 1.5, 0.25, 1));
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = base + j * (n + 1) + i; idx.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('aAo', new T.Float32BufferAttribute(ao, 1)); g.setIndex(idx);
  return g;
}

function detailTexture() {
  const n = 512, h = new Float32Array(n * n), cr = new Float32Array(n * n), d = new Uint8Array(n * n * 4), G = 9, r = rng(4);
  const pts = Array.from({ length: G * G }, () => [r(), r()]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n;
    let k = 0, am = 0.5;
    for (let o = 0, fr = 6; o < 6; o++, fr *= 2) { const q = noise3(u * fr, v * fr, 0.37 + o, fr); k += am * (o < 3 ? 0.6 - Math.abs(q) * 1.6 : q); am *= 0.55; }
    const gx = u * G + noise3(u * 8, v * 8, 4.5, 8) * 0.7, gy = v * G + noise3(u * 8, v * 8, 9.5, 8) * 0.7;
    const ix = Math.floor(gx), iy = Math.floor(gy); let f1 = 9, f2 = 9;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const p = pts[((iy + j + G * 2) % G) * G + (ix + i + G * 2) % G], D = Math.hypot(ix + i + p[0] - gx, iy + j + p[1] - gy);
      if (D < f1) { f2 = f1; f1 = D; } else if (D < f2) f2 = D;
    }
    const e = Math.max(0, 1 - (f2 - f1) * 7); cr[y * n + x] = e * e; h[y * n + x] = k - e * e * 0.16;
  }
  const at = (x, y) => h[((y + n) % n) * n + (x + n) % n], q = v => Math.max(0, Math.min(255, v)) | 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4;
    d[i] = q((at(x, y) * 0.9 + 0.38) * 255); d[i + 1] = q(128 + (at(x - 1, y) - at(x + 1, y)) * 900); d[i + 2] = q(128 + (at(x, y - 1) - at(x, y + 1)) * 900); d[i + 3] = q(cr[y * n + x] * 255);
  }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// Shared by every solid in the scene: distance fade into the already drawn sky, plus lit haze.
export const HAZE = `
vec3 veil(vec3 dir){float s=max(dot(dir,uSunD),0.);return uDust*(.2+1.1*pow(s,6.)+.35*pow(s,2.));}
float veilAmt(){return clamp((uHaze-.0009)*480.,0.,.62);}
vec3 haze(vec3 col,vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);vec3 dir=d/L;
 vec3 g=veil(dir),sky=mix(texture2D(uSkyT,gl_FragCoord.xy/uRes).rgb,g,veilAmt());
 float f=1.-exp(-L*uHaze);col=mix(col,mix(g,min(sky,vec3(1.)),.12),f);return mix(col,sky,smoothstep(uFar*.84,uFar,L));}`;
export const HAZE_U = `uniform sampler2D uSkyT;uniform vec2 uRes;uniform float uHaze,uFar;uniform vec3 uDust,uSunD;`;

let fixed = null; // the title screen stays in one sector
const sectorAt = d => fixed || realSector(d);
export class Field {
  constructor(scene, env) { this.scene = scene; this.env = env; this.rocks = []; this.cells = []; this.gates = []; this.rand = rng(1); this.free = []; }
  *build() {
    this.shapes = []; this.meshes = []; this.geos = [];
    const det = detailTexture();
    const mat = this.mat = new T.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 1.35 });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.env, { tDet: { value: det }, uRA: this.uA = { value: new T.Color() }, uRB: this.uB = { value: new T.Color() }, uT: this.uT = { value: 0 } });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute float aAo;attribute vec4 aI;varying vec3 vO,vNO,vWP;varying mat3 vNM;varying float vAo,vSc;varying vec4 vI;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        vO=position;vNO=normal;vAo=aAo;vI=aI;mat3 iM=mat3(instanceMatrix);vSc=length(iM[0]);vNM=normalMatrix*(iM/vSc);vWP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        ${HAZE_U}uniform sampler2D tDet;uniform vec3 uRA,uRB;uniform float uT;varying vec3 vO,vNO,vWP;varying mat3 vNM;varying float vAo,vSc;varying vec4 vI;${HAZE}
        vec4 tri(vec3 p,vec3 w,vec3 n,out vec3 g){vec4 x=texture2D(tDet,p.zy),y=texture2D(tDet,p.xz),z=texture2D(tDet,p.xy);
          vec2 gx=x.gb*2.-1.,gy=y.gb*2.-1.,gz=z.gb*2.-1.;g=vec3(0.,gx.y,gx.x)*w.x+vec3(gy.x,0.,gy.y)*w.y+vec3(gz.xy,0.)*w.z;return x*w.x+y*w.y+z*w.z;}`)
        .replace('#include <color_fragment>', `
        vec3 bn=normalize(vNO),bw=pow(abs(bn),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 g1,g2;
        float sc=sqrt(vSc);vec3 off=vI.x*vec3(3.1,5.7,1.3);
        vec4 d1=tri(vO*(.16+sc*.05)+off,bw,bn,g1),d2=tri(vO*(.55+sc*.3)+off,bw,bn,g2);
        float hh=d1.r*.6+d2.r*.4;vec3 alb=mix(uRB,uRA,smoothstep(.22,.72,hh+(vAo-.75)*.5));
        alb*=.78+.5*fract(vI.x*7.13);alb=mix(alb,alb*vec3(1.16,.92,.76),fract(vI.x*3.7)*.6);
        float ic=vI.z*smoothstep(.12,.5,hh+bn.y*.2);alb=mix(alb,vec3(.55,.72,.8)*(.6+hh*.7),ic);
        diffuseColor.rgb=alb*mix(.45,1.,vAo)*(1.-.55*d1.a*(1.-ic));`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(.93-.2*d2.r,.24+.3*d2.r,ic);`)
        .replace('#include <normal_fragment_maps>', `vec3 on=normalize(bn+(g1*.75+g2*.6)*mix(1.,.55,ic));normal=normalize(vNM*on);`)
        .replace('#include <emissivemap_fragment>', `float hot=vI.y*smoothstep(1.-vI.y*.75,1.,d1.a*1.05+(1.-vAo)*.5)*(.75+.25*sin(uT*1.7+vI.x*40.+vO.y*3.));
        totalEmissiveRadiance+=vec3(5.,.95,.16)*hot*hot*2.2;`)
        .replace('#include <opaque_fragment>', `
        vec3 vd=normalize(cameraPosition-vWP);float bs=pow(1.-max(dot(normalize(vNM*bn),normalize(vViewPosition)),0.),3.);
        outgoingLight+=uDust*bs*pow(max(dot(-vd,uSunD),0.),3.)*.9*vAo;
        outgoingLight+=vec3(.25,.55,.7)*ic*bs*.16;
        outgoingLight=haze(outgoingLight,vWP);
        #include <opaque_fragment>`);
    };
    for (let i = 0; i < SHAPES; i++) {
      yield 'Breaking up the moon';
      const f = makeShape(i + 11); this.shapes.push(f);
      this.meshes.push(LODS.map((n, l) => {
        const g = rockGeometry(f, n); g.setAttribute('aI', new T.InstancedBufferAttribute(new Float32Array(CAP * 4), 4).setUsage(T.DynamicDrawUsage));
        const m = new T.InstancedMesh(g, mat, CAP); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.count = 0;
        m.castShadow = l < 2; m.receiveShadow = l < 2; this.scene.add(m); return m;
      }));
    }
    yield 'Charging the cells';
    // Small grit near the camera. It never collides and gives a strong sense of speed.
    const pg = rockGeometry(this.shapes[2], 5); this.pebN = 420;
    pg.setAttribute('aI', new T.InstancedBufferAttribute(new Float32Array(this.pebN * 4), 4));
    this.peb = new T.InstancedMesh(pg, mat, this.pebN); this.peb.frustumCulled = false; this.scene.add(this.peb); this.pebP = [];
    for (let i = 0; i < this.pebN; i++) {
      const r = this.rand; pg.attributes.aI.setXYZW(i, r(), 0, 0, 0);
      this.pebP.push({ p: V().set(r(), r(), r()).multiplyScalar(260), q: new T.Quaternion().setFromEuler(new T.Euler(r() * 6, r() * 6, r() * 6)), s: 0.1 + r() ** 3 * 0.75 });
    }
    // Energy cells
    const cg = new T.OctahedronGeometry(1, 0); cg.scale(0.62, 1.25, 0.62);
    this.cellU = { uCol: { value: new T.Color(0.12, 1, 0.68) }, uT: { value: 0 }, ...this.env };
    const cm = new T.ShaderMaterial({ uniforms: this.cellU,
      vertexShader: `varying vec3 n,w,o;void main(){o=position;mat4 m=modelMatrix*instanceMatrix;n=normalize(mat3(m)*normal);vec4 p=m*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `varying vec3 n,w,o;uniform vec3 uCol;uniform float uT;${HAZE_U}${HAZE}void main(){vec3 v=normalize(cameraPosition-w);float f=pow(1.-abs(dot(n,v)),1.6);
        float s=pow(max(dot(reflect(-v,n),uSunD),0.),24.);vec3 c=uCol*(1.1+2.2*f)+vec3(1.)*(s*3.+.35*smoothstep(.5,.0,length(o)));gl_FragColor=vec4(mix(c,haze(c,w),.6),1.);}` });
    this.cellM = new T.InstancedMesh(cg, cm, 160); this.cellM.frustumCulled = false;
    const rg = new T.TorusGeometry(1.9, 0.07, 5, 28);
    this.cellR = new T.InstancedMesh(rg, new T.ShaderMaterial({ uniforms: this.cellU, vertexShader: cm.vertexShader,
      fragmentShader: `varying vec3 n,w,o;uniform vec3 uCol;${HAZE_U}${HAZE}void main(){vec3 c=uCol*1.3+.12;gl_FragColor=vec4(mix(c,haze(c,w),.8),1.);}` }), 160); this.cellR.frustumCulled = false;
    this.cellG = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: this.cellU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;varying float d;void main(){v=uv*2.-1.;vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);d=-p.z;p.xy+=position.xy*(15.+d*.034);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;varying float d;uniform vec3 uCol;void main(){float r=length(v);float a=pow(max(0.,1.-r),3.)*.5+.5*pow(max(0.,1.-r),12.);gl_FragColor=vec4(uCol*a*smoothstep(1500.,700.,d),1.);}` }), 160); this.cellG.frustumCulled = false;
    this.scene.add(this.cellM, this.cellR, this.cellG); this.kinds = [[this.cellM, this.cellR, this.cellG]];
    // Two more pickups, with their own shape and color: three cannon shells, and a hull plate
    const join = gs => { const o = new T.BufferGeometry(), L = gs.map(g => g.toNonIndexed()); for (const k of ['position', 'normal']) o.setAttribute(k, new T.Float32BufferAttribute(L.flatMap(g => [...g.attributes[k].array]), 3)); return o; };
    const shell = x => new T.LatheGeometry([[0, -1.05], [0.27, -1.05], [0.27, -0.93], [0.21, -0.9], [0.27, -0.84], [0.27, 0.25], [0.2, 0.36], [0.2, 0.5], [0.13, 0.85], [0, 1.1]].map(p => new T.Vector2(...p)), 12).translate(x, Math.abs(x) > 0.1 ? -0.12 : 0.1, 0);
    const slab = (r, h, z) => new T.CylinderGeometry(r, r, h, 6).rotateX(Math.PI / 2).translate(0, 0, z), bolts = Array.from({ length: 6 }, (_, i) => new T.CylinderGeometry(0.09, 0.09, 0.42, 6).rotateX(Math.PI / 2).translate(Math.cos(i * 1.0472 + 0.5236) * 0.72, Math.sin(i * 1.0472 + 0.5236) * 0.72, 0));
    for (const [g, col] of [[join([-0.6, 0, 0.6].map(shell)), [1, 0.4, 0.05]], [join([slab(1.12, 0.2, 0), slab(0.52, 0.34, 0), ...bolts]), [0.62, 0.76, 1]]]) {
      const uniforms = { ...this.cellU, uCol: { value: new T.Color(...col) } }; this.kinds.push([[g, cm], [rg, this.cellR.material], [this.cellG.geometry, this.cellG.material]].map(([g, m]) => { const M = m.clone(); M.uniforms = uniforms; const o = new T.InstancedMesh(g, M, 24); o.frustumCulled = false; o.count = 0; this.scene.add(o); return o; }));
    }
    this.buildGate();
  }
  chunkMesh(shape, cap) {
    const g = rockGeometry(this.shapes[shape], 4); g.setAttribute('aI', new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage)); const m = new T.InstancedMesh(g, this.mat, cap); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; return m;
  }
  buildGate() {
    // Relay ring at the end of each sector.
    const g = this.gateG = new T.Group(), R = 30;
    const body = new T.MeshStandardMaterial({ color: 0x8d8a86, roughness: 0.42, metalness: 0.75 }), dark = new T.MeshStandardMaterial({ color: 0x24262b, roughness: 0.6, metalness: 0.6 });
    const li = this.gateL = new T.MeshBasicMaterial({ color: new T.Color(5, 3.1, 1.5) });
    const box = (m, w, h, d, r, an, z = 0, n = 16) => {
      const im = new T.InstancedMesh(new T.BoxGeometry(w, h, d), m, n), o = new T.Object3D();
      for (let i = 0; i < n; i++) { const t = (i + an) / n * 6.2832; o.position.set(Math.cos(t) * r, Math.sin(t) * r, z); o.rotation.z = t; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      im.castShadow = im.receiveShadow = true; g.add(im);
    };
    box(body, 4.2, 9.6, 6, R + 3, 0); box(dark, 2.6, 12.4, 3.6, R + 3, 0.5); box(body, 6.5, 2, 8, R + 4, 0.5); box(li, 0.3, 6.4, 0.5, R + 0.8, 0, 2.2); box(li, 0.3, 6.4, 0.5, R + 0.8, 0, -2.2);
    box(dark, 14, 1.1, 1.1, R + 13, 0.5, 0, 4); box(body, 3, 13, 0.5, R + 21, 0.5, 0, 4); box(li, 0.5, 0.5, 0.5, R + 23, 0.5, 0.6, 4); box(dark, 1, 1.4, 10, R + 5.4, 0, 0);
    g.visible = false; this.scene.add(g);
  }
  setLook(A, B, t) {
    if (!this.uA) return;
    const C = (o, x, y) => o.setHex(x).lerp(S2.setHex(y), t); C(this.uA.value, A.rock[0], B.rock[0]); C(this.uB.value, A.rock[1], B.rock[1]);
  }
  // Centre of the lane, and the safe line that always has free space around it.
  lane(d, o) { return o.set(120 * Math.sin(d / 900) + 60 * Math.sin(d / 410 + 1) - 50.5, 50 * Math.sin(d / 700 + 2) + 24 * Math.sin(d / 330) - 45.5, -d); }
  line(d, o) {
    const w = this.weave(d); this.lane(d, o);
    o.x += w * (0.7 * Math.sin(d / 171 + this.ph) + 0.45 * Math.sin(d / 97 + this.ph * 2)); o.y += w * 0.72 * (0.7 * Math.sin(d / 143 + this.ph * 3) + 0.4 * Math.sin(d / 83));
    return o;
  }
  weave(d) { const { sec, t } = sectorAt(Math.max(0, d)); const k = Math.min(1, t * 5), i = this.prevWeave(d); return this.calm ? 9 * Math.min(1, Math.max(0, d - this.d0) / 500) : (i + (sec.weave - i) * k) * Math.min(1, Math.max(0, d - this.d0) / 500); }
  prevWeave(d) { const s = sectorAt(Math.max(0, d)); return s.start > 0 ? sectorAt(s.start - 1).sec.weave : s.sec.weave; }

  reset(d0, diff, seed, calm) {
    fixed = calm ? { ...realSector(d0), t: 0.4 } : null; this.T = 0; this.old = { rocks: [], cells: [] }; this.frozen = false; this.log = []; this.slab = seed; this.rand = rng(seed); this.ph = this.rand() * 6.28; this.d0 = d0; this.diff = diff; this.calm = calm;
    this.rocks = []; this.cells = []; this.gates.length = 0; this.next = Math.floor((d0 - 200) / SLAB); this.nextCell = d0 + 180; this.cellN = 0; this.lastGate = -1;
    this.gateG.visible = false;
    this.haz?.reset(d0, calm); this.seed = seed % 9973; this.around = new Set(); this.tick = 0; this.extend(d0); this.lane(d0, c); this.surround(c, c.clone().set(0, 0, -80), 0, true); if (!calm) this.openStart(d0);
  }
  // Free space at the start of a run: wide around the ship, then narrower until the normal field begins.
  openStart(d0) {
    const p0 = this.line(d0, V()), dir = this.line(d0 + 90, V()).sub(p0).normalize(), q = V();
    this.rocks = this.rocks.filter(k => {
      const s = -k.p.z - d0; if (s > 900) return true; const room = (s < 420 ? 110 : 110 * (900 - s) / 480) + k.r * 1.15; k.v.set(0, 0, 0); // still, so that nothing drifts into the gap
      return this.line(d0 + s, q).distanceTo(k.p) > room && q.copy(dir).multiplyScalar(Math.max(0, s)).add(p0).distanceTo(k.p) > room;
    });
  }
  note(p, r) { this.log.push({ p: p.clone(), r }); if (this.log.length > 70) this.log.shift(); }
  bump(k) { (k.log ??= []).push({ T: this.T, p: k.p.clone(), v: k.v.clone() }); } // before a hit changes a rock
  clearAround(p, R) { this.log = this.log.filter(k => k.p.distanceTo(p) > R + k.r * 1.1); this.rocks = this.rocks.filter(k => k.p.distanceTo(p) > R + k.r * 1.1); }
  add(p, r, sec, o = {}) {
    const R = this.rand, dr = o.still ? 0 : sec.drift * (0.4 + R()) * (this.calm ? 0.05 : 1);
    const an = R() * 6.283;
    this.rocks.push({ p: p.clone(), r, s: (R() * SHAPES) | 0, v: V().set(Math.cos(an) * dr, Math.sin(an) * dr * 0.6, 0),
      ax: V().set(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), an: R() * 6.283, w: (R() - 0.5) * (r > 30 ? 0.06 : 0.7) , sd: R(),
      heat: R() < sec.heat ? 0.5 + R() * 0.5 : 0, ice: R() < sec.ice ? 0.6 + R() * 0.4 : 0, near: 99, hit: 0 });
  }
  extend(d) {
    const D = this.diff;
    while (this.next * SLAB < d + VIEW) {
      this.rand = rng((this.slab ^ Math.imul(this.next, 2654435761)) >>> 0); const R = this.rand; // each slab has its own numbers, so the field does not depend on how you fly
      const z = this.next++ * SLAB, { sec, extra, start, t } = sectorAt(Math.max(0, z)), calm = this.calm;
      const quiet = (z < this.d0 + 160) || t * sec.len < 90 && start > 0;
      const clear = calm ? 48 : Math.max(8.5, sec.clear / Math.sqrt(D.dens) * (quiet ? 2.4 : 1) - extra * 1.5);
      let n = calm ? 7 : sec.density * D.dens * (1 + extra * 0.25) * (0.75 + 0.5 * R()) * (quiet ? 0.45 : 0.82 + 0.4 * t);
      n = Math.floor(n + R());
      this.haz?.extend(z + SLAB, this);
      const ok = r => {
        if (this.haz?.blocks(a, r)) return false;
        for (let k = -1; k <= 1; k++) { this.line(z + k * Math.min(r, 60) * 0.8, b); b.z = a.z; if (b.distanceTo(a) < r * 1.12 + clear) return false; }
        for (const q of this.log) { if (q.p.distanceTo(a) < (q.r + r) * 0.92) return false; }
        return true;
      };
      for (let i = 0; i < n; i++) for (let tr = 0; tr < 5; tr++) {
        const r = sec.r[0] + (sec.r[1] - sec.r[0]) * R() ** 2.6, an = R() * 6.283;
        if (R() < 0.42) { this.line(z, a); const q = r * 1.12 + clear + 1 + R() * 26; a.x += Math.cos(an) * q; a.y += Math.sin(an) * q; } // hug the safe line
        else { this.lane(z, a); const q = Math.sqrt(R()) * 210; a.x += Math.cos(an) * q; a.y += Math.sin(an) * q * 0.75; }
        a.z = -z - R() * SLAB; if (ok(r)) { this.add(a, r, sec); this.note(a, r); break; }
      }
      if (!calm && !quiet && R() < sec.giants * SLAB / 130) for (let tr = 0; tr < 6; tr++) {
        const r = 38 + R() * 34, an = R() * 6.283; this.line(z, a); const q = r * 1.14 + clear + 2 + R() * 18; a.x += Math.cos(an) * q; a.y += Math.sin(an) * q; a.z = -z;
        if (ok(r)) { this.add(a, r, sec, { still: true }); this.note(a, r); break; }
      }
      for (let i = 0; i < 1; i++) { // large scenery outside the lane
        const an = R() * 6.283, q = 330 + R() * 560, r = 40 + R() ** 2 * 60; this.lane(z, a); a.x += Math.cos(an) * q; a.y += Math.sin(an) * q * 0.55; a.z -= R() * SLAB;
        if (q > 230 + r) this.add(a, r, sec, { still: true });
      }
      if (!calm) {
        const g = sectorAt(Math.max(0, z)); // relay gate at each sector boundary
        const end = g.start + g.sec.len;
        if (!g.beyond && end - z <= SLAB && this.lastGate !== g.i) { this.lastGate = g.i; this.line(end, a); this.gates.push({ d: end, p: a.clone(), i: g.i, done: end <= this.d0 + 1 }); }
      }
      while (!calm && this.nextCell < z) this.cellGroup();
    }
  }
  // Open field: cubes of space around the ship, outside the lane, that fill with the same rocks each time you come back.
  surround(p, v, dt, all) {
    this.tick -= dt; if (this.tick > 0 && !all) return; this.tick = 0.1;
    const cl = T.MathUtils.clamp, cx = p.x + cl(v.x * 6, -500, 500), cy = p.y + cl(v.y * 6, -400, 400), cz = p.z + cl(v.z * 6, -750, 750), RX = 680, RY = 520, RZ = 900, f = Math.floor, want = [], keep = new Set();
    for (let k = f((cz - RZ) / CELL); k <= f((cz + RZ) / CELL); k++) for (let i = f((cx - RX) / CELL); i <= f((cx + RX) / CELL); i++) for (let j = f((cy - RY) / CELL); j <= f((cy + RY) / CELL); j++) {
      const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL, z = (k + 0.5) * CELL; if (((x - cx) / RX) ** 2 + ((y - cy) / RY) ** 2 > 1) continue; const key = i + ',' + j + ',' + k; keep.add(key); if (!this.around.has(key)) want.push([Math.hypot(x - p.x, y - p.y, z - p.z), i, j, k, key]);
    }
    let gone = false; for (const key of this.around) if (!keep.has(key)) { this.around.delete(key); gone = true; } if (gone) this.rocks = this.rocks.filter(q => { if (q.gone) return false; if (!q.cell || this.around.has(q.cell)) return true; if (q.p.distanceTo(p) < 500) { q.goneT = this.T; this.old.rocks.push(q); } return false; });
    want.sort((a, b) => a[0] - b[0]);
    for (const [, i, j, k, key] of all ? want : want.slice(0, 30)) {
      this.around.add(key); const r = rng(((i * 73856093) ^ (j * 19349663) ^ (k * 83492791) ^ this.seed) >>> 0), old = this.rand, mid = -(k + 0.5) * CELL, { sec } = sectorAt(Math.max(0, mid)); this.rand = r;
      const n = 1.3 + sec.density * 0.17 + r() * 1.6 | 0;
      for (let q = 0; q < n; q++) {
        a.set((i + r()) * CELL, (j + r()) * CELL, (k + r()) * CELL); const R = r() < 0.07 ? 28 + r() * 32 : 3 + r() ** 2 * 19; this.lane(-a.z, b); if (Math.hypot(a.x - b.x, (a.y - b.y) / 0.75) < 205 + R * 1.3 || a.distanceTo(p) < R + 60 || this.haz?.blocks(a, R)) continue;
        this.add(a, R, sec, { still: r() < 0.5 }); const o = this.rocks[this.rocks.length - 1]; o.cell = key; o.grow = all ? 1 : 0;
      }
      this.rand = old;
    }
  }
  // One energy cell at a time, always the same distance apart in a sector. Every fifth cell is a large one.
  cellGroup() {
    const R = this.rand, d = this.nextCell, { sec, i } = sectorAt(d), big = ++this.cellN % 5 === 0, a0 = R() * 6.28, off = big ? 0 : R() * Math.min(sec.clear * 0.5, 6);
    this.line(d, c); c.x += Math.cos(a0) * off; c.y += Math.sin(a0) * off; this.cells.push({ p: c.clone(), val: big ? 3 : 1, t: R() * 6, got: 0 }); const gap = 240 * (1 + i * 0.07), n = this.cellN;
    // Between the energy cells, a little off the line: gun ammunition and hull plates
    for (const [kind, at, every] of [[1, 2, 7], [2, 5, 7]]) if (n % every === at) { const an = R() * 6.28, q = 10 + R() * 12; this.line(d + gap / 2, c); c.x += Math.cos(an) * q; c.y += Math.sin(an) * q * 0.8; this.clearAround(c, 6); this.note(c, 7); this.cells.push({ p: c.clone(), val: 1, kind, t: R() * 6, got: 0 }); }
    this.nextCell += gap;
  }
  // Surface distance of a point to a rock, using the same function as the mesh.
  surface(k, p, n) {
    a.copy(p).sub(k.p); const L = a.length(); if (L > k.r * 1.35 + 6) return 99;
    Q.setFromAxisAngle(k.ax, -k.an); a.applyQuaternion(Q).divideScalar(L || 1);
    const f = this.shapes[k.s], r = f(a.x, a.y, a.z) * k.r;
    if (n) { // outward normal by finite differences
      const e = 0.04; b.set(a.y, -a.x, 0.01).cross(a).normalize(); c.crossVectors(a, b);
      const g = (q, o) => { o.copy(a).addScaledVector(q, e).normalize(); return o.multiplyScalar(f(o.x, o.y, o.z)); };
      const o0 = a.clone().multiplyScalar(r / k.r), p1 = g(b, V()).sub(o0), p2 = g(c, V()).sub(o0);
      n.crossVectors(p1, p2).normalize(); if (n.dot(a) < 0) n.negate(); n.lerp(a, 0.35).normalize().applyQuaternion(Q.invert());
    }
    return L - r;
  }
  update(dt, ship, cam, time, detail, vel, look) {
    if (this.uT) this.uT.value = time; this.cellU.uT.value = time;
    const d = -ship.z, O = this.old; if (!this.frozen) { this.T += dt; this.extend(d); this.surround(ship, vel, dt); while (O.rocks.length && O.rocks[0].goneT < this.T - 13) O.rocks.shift(); while (O.cells.length && O.cells[0].goneT < this.T - 13) O.cells.shift(); }
    const cz = this.frozen ? 1e9 : Math.max(cam.z, ship.z) + 60;
    for (const L of this.meshes) for (const m of L) m.count = 0;
    let w = 0;
    for (let i = 0; i < this.rocks.length; i++) {
      const k = this.rocks[i]; if (k.gone && !this.frozen) continue;
      if (!k.cell && k.p.z - k.r > cz) { k.goneT = this.T; O.rocks.push(k); continue; }
      this.rocks[w++] = k;
      k.p.addScaledVector(k.v, dt); k.an += k.w * dt; k.hit = Math.max(0, k.hit - dt);
      const e = (k.p.distanceTo(cam) - k.r) / (k.r * detail);
      let l = e < 5 ? 0 : e < (k.cell ? 12 : 24) ? 1 : 2; if (k.r > 30 && l > 1) l = 1;
      if (k.cell) { b.copy(k.p).sub(cam); if (b.dot(look) < -k.r - 130) continue; } const m = this.meshes[k.s][l]; if (m.count >= CAP) continue;
      M.compose(k.p, Q.setFromAxisAngle(k.ax, k.an), S.setScalar(k.grow < 1 ? k.r * (k.grow = Math.min(1, k.grow + dt * 0.7)) : k.r)); M.toArray(m.instanceMatrix.array, m.count * 16);
      const I = m.geometry.attributes.aI.array, j = m.count * 4; I[j] = k.sd; I[j + 1] = k.heat; I[j + 2] = k.ice; I[j + 3] = 0; m.count++;
    }
    this.rocks.length = w;
    for (const L of this.meshes) for (const m of L) {
      if (!m.count) continue;
      for (const [at, n] of [[m.instanceMatrix, 16], [m.geometry.attributes.aI, 4]]) { at.clearUpdateRanges(); at.addUpdateRange(0, m.count * n); at.needsUpdate = true; }
    }
    // grit
    let ch = false; const B = 260, H = 130;
    this.peb.visible = detail > 0.6;
    for (let i = 0; i < this.pebN; i++) {
      const k = this.pebP[i]; let mv = !k.i;
      for (const x of ['x', 'y', 'z']) { while (k.p[x] - cam[x] > H) { k.p[x] -= B; mv = true; } while (k.p[x] - cam[x] < -H) { k.p[x] += B; mv = true; } }
      if (mv) { k.i = 1; M.compose(k.p, k.q, S.setScalar(k.s)); this.peb.setMatrixAt(i, M); ch = true; }
    }
    if (ch) this.peb.instanceMatrix.needsUpdate = true;
    // cells
    w = 0; const n = [0, 0, 0];
    for (let i = 0; i < this.cells.length; i++) {
      const k = this.cells[i]; if (k.got || !this.frozen && k.p.z > ship.z + 40) { k.goneT = this.T; O.cells.push(k); continue; } this.cells[w++] = k;
      k.t += dt; const s = (k.val > 1 ? 3.4 : 2.4) * (1 + 0.06 * Math.sin(k.t * 4));
      M.compose(k.p, Q.setFromEuler(E.set(0.35, k.t * 1.6, 0.2)), S.setScalar(s)); const K = this.kinds[k.kind || 0], j = n[k.kind || 0]; if (j >= K[0].instanceMatrix.count) continue; n[k.kind || 0]++; K[0].setMatrixAt(j, M); K[2].setMatrixAt(j, M);
      M.compose(k.p, Q.setFromEuler(E.set(k.t * 0.9, k.t * 0.7, 0)), S); K[1].setMatrixAt(j, M);
    }
    this.cells.length = w;
    this.kinds.forEach((K, i) => { for (const m of K) { m.count = n[i]; m.visible = n[i] > 0; m.instanceMatrix.needsUpdate = true; } });
    const g = this.gates.find(g => g.d > d - 90); this.gate = g && g.d > d ? g : null;
    this.gateG.visible = !!g && g.d < d + 1300; if (g) { this.gateG.position.copy(g.p); this.gateG.rotation.z = time * 0.05; }
    if (this.gates.length && this.gates[0].d < d - 200) this.gates.shift();
  }
  counts() { return this.rocks.length; }
}
const S2 = new T.Color(), E = new T.Euler();
