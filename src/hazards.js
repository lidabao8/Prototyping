import * as T from 'three';
import { box, merge, rod, hullMat, prismRing } from './ship.js';
import { HAZE, HAZE_U } from './field.js';
import { sectorAt } from './sectors.js';
import { rng } from './noise.js';

// Obstacles that are not rocks. Each solid part is a capsule: [ax, ay, az, bx, by, bz, radius] in local axes.
const V = () => new T.Vector3(), a = V(), b = V(), c = V(), l = V(), q = new T.Quaternion(), M = new T.Matrix4(), ONE = new T.Vector3(1, 1, 1), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0);
const CAP = 40, RING_R = 34, ARC = 30, JET = 105;
const GIRDER = [[-36, 0, 0, 36, 0, 0, 3.4], [-4, 0, 0, 7, 0, 0, 6], [22, -9, 0, 22, 9, 0, 1.6]];
const SEG = 20, GAP = [6, 7, 13], WRECK = [];
for (let i = 0; i < SEG; i++) if (!GAP.includes(i)) { const t = i / SEG * 6.2832, u = (i + 1) / SEG * 6.2832; WRECK.push([Math.cos(t) * RING_R, Math.sin(t) * RING_R, 0, Math.cos(u) * RING_R, Math.sin(u) * RING_R, 0, 3.6]); }
const SPOKE = [[0.35, 18], [2.6, 21], [4.7, 16]]; for (const [t, r] of SPOKE) WRECK.push([Math.cos(t) * r, Math.sin(t) * r, 0, Math.cos(t) * RING_R, Math.sin(t) * RING_R, 0, 1.3]);
const PYLON = [[-ARC, 0, -5, -ARC, 0, 5, 3], [ARC, 0, -5, ARC, 0, 5, 3]], MINE = [[0, 0, 0, 0, 0, 0, 1.9]];
export const SOLID = { girder: GIRDER, ring: WRECK, arc: PYLON, mine: MINE, vent: [], crate: [] };
export const SIZE = { girder: 40, ring: RING_R + 8, arc: ARC + 6, mine: 5, vent: 0, crate: 9 };

function girderGeo() {
  const P = [], r = rng(5), g = 0x8d9298, d = 0x4a4e54, ru = 0x8a4526, w = 2.3;
  const at = i => -36 + i * 6; // twelve bays, with the ends torn open
  for (const y of [-w, w]) for (const z of [-w, w]) P.push([box(66 + r() * 5, 0.55, 0.55, (r() - 0.5) * 3, y, z), g]);
  for (let i = 0; i <= 12; i++) { const x = at(i); for (const s of [-w, w]) { P.push([rod([x, -w, s], [x, w, s], 0.17), d], [rod([x, s, -w], [x, s, w], 0.17), d]); if (i < 12 && r() < 0.88) { P.push([rod([x, i % 2 ? w : -w, s], [x + 6, i % 2 ? -w : w, s], 0.14), r() < 0.25 ? ru : g]); P.push([rod([x, s, i % 2 ? w : -w], [x + 6, s, i % 2 ? -w : w], 0.14), d]); } } }
  for (const [x, z] of [[-3, 0], [6, 0]]) P.push([prismRing(5.2, 5.6, 7.5, 12, x, 0, z), x < 0 ? g : 0xb8b6ae], [prismRing(4.2, 5.7, 1, 12, x + 4.2, 0, z), ru]);
  P.push([box(1.6, 19, 1.6, 22, 0, 0), g]); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) if (r() < 0.8) P.push([box(4.6, 2.5, 0.14, 24.6, s * (3.6 + k * 2.7), 0, r() * 0.4 - 0.2, r() * 0.3), 0x26355a]);
  for (let i = 0; i < 26; i++) P.push([box(0.7 + r() * 2.2, 0.5 + r() * 1.2, 0.5 + r() * 1.4, r() * 64 - 32, (r() < 0.5 ? -1 : 1) * 2.4, r() * 4 - 2), r() < 0.3 ? ru : d]);
  for (let i = 0; i < 9; i++) { const s = r() < 0.5 ? -1 : 1; P.push([rod([s * 34, r() * 4 - 2, r() * 4 - 2], [s * (37 + r() * 5), r() * 8 - 4, r() * 8 - 4], 0.12), d]); }
  return merge(P);
}
function ringGeo() {
  const P = [], r = rng(9), g = 0x9a9ea2, d = 0x3f4349, pale = 0xc2bfb6, ru = 0x8a4526;
  for (let i = 0; i < SEG; i++) {
    if (GAP.includes(i)) continue; const t = (i + 0.5) / SEG * 6.2832, L = 2 * RING_R * Math.sin(Math.PI / SEG), put = (o, y, z = 0) => { o.translate(0, y, z); o.rotateZ(t - Math.PI / 2); return o; };
    P.push([put(box(L * 0.97, 5, 6.4), RING_R), i % 5 === 2 ? pale : g], [put(box(L * 1.02, 4.2, 5.4), RING_R), d], [put(box(0.7, 5.8, 7.2, L * 0.5), RING_R), d], [put(box(L * 0.8, 0.5, 2.4, 0, 2.8), RING_R), i % 4 ? d : ru]);
    for (let k = 0; k < 6; k++) P.push([put(box(0.5 + r() * 2.4, 0.5, 0.4 + r() * 1.8, (r() - 0.5) * L * 0.8, r() < 0.5 ? 2.6 : -2.6, (r() - 0.5) * 5), RING_R), r() < 0.5 ? d : g]);
    for (const e of [i - 1, i + 1]) if (GAP.includes((e + SEG) % SEG)) for (let k = 0; k < 9; k++) { const s = e > i ? -1 : 1, y = r() * 4 - 2, z = r() * 5 - 2.5; P.push([put(rod([s * L * 0.4, y, z], [s * L * (0.55 + r() * 0.3), y + r() * 2 - 1, z + r() * 2 - 1], 0.14), RING_R), d]); } // torn ends
  }
  for (const [t, R] of SPOKE) { const A = [Math.cos(t), Math.sin(t)], n = [-A[1], A[0]]; for (const s of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) P.push([rod([A[0] * (R + r() * 2) + n[0] * s, A[1] * (R + r() * 2) + n[1] * s, z], [A[0] * RING_R + n[0] * s, A[1] * RING_R + n[1] * s, z], 0.2), g]); for (let k = R + 2; k < RING_R; k += 2.6) P.push([box(2.2, 0.25, 2.2, A[0] * k, A[1] * k, 0, 0, 0, t + Math.PI / 2), d]); }
  return merge(P);
}
function pylonGeo() {
  const P = [], g = 0x9a9ea2, d = 0x34383e, cu = 0xa8643a;
  for (const s of [-1, 1]) { const x = s * ARC; P.push([box(3.4, 3.4, 13, x), d], [box(4.6, 4.6, 3, x, 0, -5), g], [box(4.6, 4.6, 3, x, 0, 5), g], [box(1.4, 9, 1.4, x + s * 1.2), g], [box(0.5, 7, 6, x + s * 3.6), 0x26355a]);
    for (let k = 0; k < 4; k++) P.push([prismRing(1.9 - k * 0.32, 1.9 - k * 0.32, 0.5, 14, x - s * (2.2 + k * 0.85), 0, 0), cu]); P.push([prismRing(0.4, 0.4, 4, 10, x - s * 3.6, 0, 0), g]); }
  return merge(P);
}
function mineGeo() {
  const P = [[new T.IcosahedronGeometry(1.35, 1), 0x4c5056], [new T.TorusGeometry(1.42, 0.16, 6, 24), 0xa33a1c]];
  for (const d of [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]) { const k = 1.12 / Math.sqrt(3), e = 2.2 / Math.sqrt(3); P.push([rod(d.map(v => v * k), d.map(v => v * e), 0.13), 0x9a9ea2]); }
  return merge(P);
}

function crateGeo() {
  const P = [[prismRing(1.25, 1.25, 3.4, 8, 0, 0, 0), 0xc9c4b6], [prismRing(1.38, 1.38, 0.35, 8, -1.1, 0, 0), 0xb4522a], [prismRing(1.38, 1.38, 0.35, 8, 1.1, 0, 0), 0xb4522a], [prismRing(0.5, 0.8, 0.5, 8, 1.9, 0, 0), 0x4a4e54], [prismRing(0.8, 0.5, 0.5, 8, -1.9, 0, 0), 0x4a4e54], [box(1.2, 0.5, 1.2, 0, 1.3, 0), 0x4a4e54]];
  for (const s of [-1, 1]) P.push([box(0.5, 0.05, 2.6, 0, 0.4, s * 2.4), 0x26355a], [rod([0, 0, s], [0, 0.4, s * 1.5], 0.06), 0x9a9ea2]); return merge(P).rotateY(Math.PI / 2);
}

export class Hazards {
  constructor(scene, env) {
    this.list = []; this.old = []; this.next = 0; this.u = { uT: { value: 0 }, ...env };
    const inst = (g, m, n = CAP) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(o); return o; };
    const solid = g => { const m = inst(g, hullMat(env, { roughness: 0.6, metalness: 0.35, envMapIntensity: 1.9 }, 2)); m.castShadow = m.receiveShadow = true; return m; };
    this.m = { girder: solid(girderGeo()), ring: solid(ringGeo()), arc: solid(pylonGeo()), mine: solid(mineGeo()), crate: solid(crateGeo()) };
    const withData = g => { g.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(CAP * 4), 4).setUsage(T.DynamicDrawUsage)); return g; };
    const add = (vs, fs) => new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: vs, fragmentShader: fs });
    const N = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
    // Arc between two pylons. aD.x: 0 off, 0-0.5 charging, 1 live.
    this.beam = inst(withData(new T.PlaneGeometry(1, 1, 1, 1)), add(`attribute vec4 aD;varying vec2 v;varying vec4 d;void main(){v=uv;d=aD;mat4 m=modelMatrix*instanceMatrix;vec3 ax=normalize(mat3(m)*vec3(1.,0.,0.)),c=(m*vec4(position.x*${(ARC - 5.6) * 2}.,0.,0.,1.)).xyz,s=normalize(cross(ax,cameraPosition-c));gl_Position=projectionMatrix*viewMatrix*vec4(c+s*position.y*13.,1.);}`.replace(/(\d+\.\d+)\.,/, '$1,'),
      `varying vec2 v;varying vec4 d;uniform float uT;${N}void main(){float y=(v.y-.5)*2.,e=sin(v.x*3.1416),k=0.;for(int i=0;i<3;i++){float f=float(i),t=floor(uT*24.+f*7.)*3.7+d.y*50.;float w=(n(vec2(v.x*7.+t,f*9.))-.5)*.75+(n(vec2(v.x*27.-t,f*5.))-.5)*.28;k+=.022/(abs(y-w*e)+.012)*(i==0?1.:.45);}
        float fade=1.-y*y;fade*=fade;vec3 c=d.x>.9?mix(vec3(.5,.25,1.6),vec3(2.2,1.9,3.4),min(1.,k*.35))*k*1.3:vec3(.45,.2,1.2)*.05/(abs(y)+.05)*d.x*step(.45,fract(uT*11.));gl_FragColor=vec4(max(vec3(0.),c*fade),1.);}`));
    // Vapour jet from a vent in the ice. aD.x: strength.
    const cg = new T.CylinderGeometry(1, 0.12, 1, 20, 12, true); cg.translate(0, 0.5, 0);
    this.jet = inst(withData(cg), add(`attribute vec4 aD;varying vec2 v;varying vec4 d;varying vec3 vN,vV;void main(){v=vec2(uv.x,position.y);d=aD;vec3 p=position;p.xz*=15.;p.y*=${JET}.*(.25+.75*min(1.,aD.x*1.3));vec4 m=viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.);vV=normalize(-m.xyz);vN=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*vec3(position.x,0.,position.z));gl_Position=projectionMatrix*m;}`,
      `varying vec2 v;varying vec4 d;varying vec3 vN,vV;uniform float uT;${N}void main(){float l=clamp(v.y,0.,1.),e=pow(abs(dot(normalize(vN),normalize(vV))),1.5),a=v.x*6.2832;vec2 p=vec2(cos(a),sin(a))*1.6;float k=n(p+vec2(d.y*30.,l*9.-uT*5.))*.6+n(p*2.3+vec2(l*22.-uT*11.,d.y*9.))*.4;gl_FragColor=vec4(vec3(.5,.72,.85)*e*smoothstep(.25,.75,k+.35*(1.-l))*pow(1.-l,1.2)*(.35+1.5*exp(-l*7.))*d.x,1.);}`));
    // Warning lights: a camera-facing glow. aD: color and size.
    this.glow = inst(withData(new T.PlaneGeometry(1, 1)), add(`attribute vec4 aD;varying vec2 v;varying vec3 c;void main(){v=uv*2.-1.;c=aD.rgb;vec4 p=viewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*aD.w*(1.-p.z*.004);gl_Position=projectionMatrix*p;}`,
      `varying vec2 v;varying vec3 c;void main(){float r=max(0.,1.-length(v));gl_FragColor=vec4(c*(pow(r,3.)*.6+4.*pow(r,14.)),1.);}`));
  }
  reset(d0, calm) { this.list = []; this.old = []; this.frozen = false; this.calm = calm; this.next = d0 + 700; this.seen = {}; }
  // Called while the field grows. Nothing here ever closes the safe line completely.
  extend(z, field) {
    if (this.calm) return;
    while (this.next < z) {
      const d = this.next, { sec, start, extra } = sectorAt(d), H = sec.hazards, R = field.rand, D = field.diff;
      if (!H.length || d < start + 240 || d > start + sec.len - 170 && !extra) { this.next += 40; continue; }
      const fresh = !this.seen[start]; this.seen[start] = 1; const kind = fresh ? H[0] : H[Math.min(H.length - 1, R() ** 1.5 * H.length | 0)];
      field.line(d, a); field.line(d + 12, b).sub(a).normalize(); const an = R() * 6.283, side = c.set(Math.cos(an), Math.sin(an), 0).clone(), clear = Math.max(9, sec.clear / Math.sqrt(D.dens));
      const h = { k: kind, p: a.clone(), q: new T.Quaternion(), ax: V().set(0, 0, 1), w: 0, t: R() * 4, sd: R(), R: SIZE[kind], caps: SOLID[kind], hit: 0 };
      if (kind === 'girder') { h.p.addScaledVector(side, 41 + clear); h.ax.set(R() - 0.5, R() - 0.5, 1.2).normalize(); h.w = (0.22 + R() * 0.3) * (R() < 0.5 ? -1 : 1); h.q.setFromAxisAngle(h.ax, R() * 6.28); }
      else if (kind === 'ring') { h.q.setFromUnitVectors(new T.Vector3(0, 0, -1), b); h.ax.copy(b); h.w = (0.12 + R() * 0.16) * (R() < 0.5 ? -1 : 1); }
      else if (kind === 'arc') { h.q.setFromUnitVectors(X, side); h.p.addScaledVector(c.set(-side.y, side.x, 0), 8.5); }
      else if (kind === 'vent') { const r = 15 + R() * 6; h.r = r; h.p.addScaledVector(side, r * 1.15 + clear + 14); h.q.setFromUnitVectors(Y, side.clone().negate()); h.dir = side.clone().negate(); field.clearAround(h.p, r * 1.6); field.add(h.p, r, { ...sec, ice: 9, heat: 0, drift: 0 }, { still: true }); const k = field.rocks[field.rocks.length - 1]; k.w = 0; h.rock = k; }
      if (kind === 'mine') { const n = 4 + (R() * 3 | 0) + (extra * 2 | 0); for (let i = 0; i < n; i++) { field.line(d + i * 17, a); const t = R() * 6.283, q0 = clear + 5 + R() * 20; this.list.push({ ...h, p: a.clone().add(b.set(Math.cos(t) * q0, Math.sin(t) * q0, 0)), q: new T.Quaternion(), ax: V().set(R(), R(), R()).normalize(), w: 0.6, sd: R(), arm: 0, v: V() }); } }
      else { if (h.R) field.clearAround(h.p, h.R); this.list.push(h); }
      this.next += sec.hazGap * (0.75 + R() * 0.5) / Math.sqrt(D.dens) / (1 + extra * 0.2);
    }
  }
  blocks(p, r) { for (const h of this.list) if (h.R && h.p.distanceTo(p) < h.R + r * 1.1) return true; return false; }
  // Nearest solid surface to a point; `n` receives the outward normal and `v` the speed of the surface there.
  surface(h, p, n, v) {
    q.copy(h.q).invert(); l.copy(p).sub(h.p).applyQuaternion(q); let best = 1e9;
    for (const [x, y, z, x2, y2, z2, r] of h.caps) { a.set(x, y, z); b.set(x2 - x, y2 - y, z2 - z); const L = b.lengthSq(), t = L ? Math.max(0, Math.min(1, c.copy(l).sub(a).dot(b) / L)) : 0; a.addScaledVector(b, t); const D = a.distanceTo(l) - r; if (D < best) { best = D; if (n) n.copy(l).sub(a); } }
    if (n) { n.normalize().applyQuaternion(h.q); v.copy(h.ax).multiplyScalar(h.w).cross(c.copy(p).sub(h.p)); if (h.v) v.add(h.v); } return best;
  }
  // Distance from a point to the middle of a live arc, or a large number
  arcDist(h, p) { if (h.k !== 'arc' || h.on < 1) return 99; l.copy(p).sub(h.p).applyQuaternion(q.copy(h.q).invert()); return Math.abs(l.x) > ARC ? 99 : Math.hypot(l.y, l.z); }
  // Push of a vapour jet at a point, 0 to 1
  push(h, p) { if (h.k !== 'vent' || h.on < 0.05) return 0; l.copy(p).sub(h.p); const y = l.dot(h.dir) - h.r * 0.8, r = Math.sqrt(Math.max(0, l.lengthSq() - l.dot(h.dir) ** 2)); return y < 0 || y > JET ? 0 : h.on * Math.max(0, 1 - (r / (4 + y * 0.15)) ** 2) * (1 - y / JET); }
  put(kind, p, o = {}) { const h = { k: kind, p: p.clone(), q: new T.Quaternion(), ax: V().set(0, 0, 1), w: 0, t: 0, sd: 0.3, R: SIZE[kind], caps: SOLID[kind], hit: 0, ...o }; this.list.push(h); return h; }
  update(dt, ship, cam, time, now = 0) {
    this.u.uT.value = time; const n = {}, put = (m, k, d) => { const i = k in n ? n[k] : 0; if (i >= CAP) return; m.setMatrixAt(i, M); if (d) m.geometry.attributes.aD.setXYZW(i, ...d); n[k] = i + 1; }; let w = 0; const cz = this.frozen ? 1e9 : Math.max(cam.z, ship.z) + 60; while (this.old.length && this.old[0].goneT < now - 13) this.old.shift();
    for (const h of this.list) {
      if (h.p.z - h.R > cz + (h.k === 'crate' ? 600 : 0) || h.gone) { h.goneT = now; this.old.push(h); continue; }
      if ((h.v || h.held) && !this.frozen) { h.log ??= []; h.log.push([now, h.p.clone(), h.held ? h.q.clone() : null]); if (h.log.length > 800) h.log.shift(); } this.list[w++] = h; h.t += dt; h.hit = Math.max(0, h.hit - dt);
      if (h.w && dt) h.q.premultiply(q.setFromAxisAngle(h.ax, h.w * dt)).normalize();
      const far = ship.z - h.p.z > 1650;
      if (h.k === 'arc') { const t = h.t % 3.4; h.on = t < 1.5 ? 0 : t < 2.1 ? (t - 1.5) / 1.2 : 1; }
      if (h.k === 'vent') { const t = h.t % 4.6; h.on = Math.min(1, Math.max(0, t < 1.4 ? 0 : t < 2 ? (t - 1.4) / 0.6 : (4.6 - t) / 0.7)); h.p.copy(h.rock.p); }
      if (h.v) h.p.addScaledVector(h.v, dt);
      if (far) continue; M.compose(h.p, h.q, ONE);
      if (this.m[h.k]) put(this.m[h.k], h.k);
      if (h.k === 'arc' && h.on > 0) put(this.beam, 'beam', [h.on, h.sd, 0, 0]);
      if (h.k === 'vent') { M.setPosition(a.copy(h.p).addScaledVector(h.dir, h.r * 0.75)); if (h.on > 0.02) put(this.jet, 'jet', [h.on, h.sd, 0, 0]); }
      const lamp = (x, y, z, col, s) => { M.setPosition(a.set(x, y, z).applyQuaternion(h.q).add(h.p)); put(this.glow, 'glow', [...col, s]); };
      if (h.k === 'mine') { const f = h.arm ? (h.t * 9 % 1 < 0.5 ? 1 : 0.15) : h.t * 0.9 % 1 < 0.15 ? 1 : 0.25; lamp(0, 0, 0, [2.6 * f, (h.arm ? 0.12 : 0.6) * f, 0.05 * f], h.arm ? 15 : 9); }
      if (h.k === 'crate' && !h.held) { const f = h.t % 1.2 < 0.6 ? 1 : 0.35; lamp(0, 2.2, 0, [2.6 * f, 1.7 * f, 0.5 * f], 16); }
      const bl = (h.t + h.sd) % 1.6 < 0.2; if (bl && h.k === 'girder') { lamp(-35, 0, 0, [2.4, 0.5, 0.1], 7); lamp(35, 0, 0, [2.4, 0.5, 0.1], 7); } if (bl && h.k === 'ring') { lamp(RING_R - 4, 0, 0, [2.4, 0.5, 0.1], 7); lamp(-RING_R + 4, 0, 0, [2.4, 0.5, 0.1], 7); }
    }
    this.list.length = w;
    for (const [k, m] of [...Object.entries(this.m), ['beam', this.beam], ['jet', this.jet], ['glow', this.glow]]) { m.count = n[k] || 0; if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.geometry.attributes.aD) m.geometry.attributes.aD.needsUpdate = true; } }
  }
}
