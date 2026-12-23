import * as T from 'three';
import { HAZE, HAZE_U } from './field.js';
import { rng } from './noise.js';

const mix = (a, b, t) => a + (b - a) * t;
// Split hard edges so that flat plates stay flat
export function crease(g, ang = 0.72) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = p.count, F = [], map = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const key = i => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); F.push(f); for (let k = 0; k < 3; k++) { const s = key(i + k); (map.get(s) || map.set(s, []).get(s)).push(i / 3); } }
  const out = new Float32Array(n * 3), cs = Math.cos(ang), U = F.map(f => f.clone().normalize());
  for (let i = 0; i < n; i++) { const f = i / 3 | 0; a.set(0, 0, 0); for (const o of map.get(key(i))) if (U[o].dot(U[f]) > cs) a.add(F[o]); if (a.lengthSq() < 1e-14) a.set(0, 1, 0); a.normalize().toArray(out, i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g;
}
const xf = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => { g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(...s))); return g; };
export const box = (w, h, d, ...t) => xf(crease(new T.BoxGeometry(w, h, d)), ...t);
export function merge(parts) {
  let n = 0; parts = parts.map(([g, c]) => { g = g.index ? g.toNonIndexed() : g; n += g.attributes.position.count; return [g, new T.Color(c)]; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const [g, c] of parts) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); for (let i = 0; i < g.attributes.position.count; i++) c.toArray(C, (o + i) * 3); o += g.attributes.position.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); return g;
}
function panelTexture() {
  // R: plate tone, G: seam depth, B: wear
  const n = 1024, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'), r = rng(12);
  x.fillStyle = 'rgb(200,255,60)'; x.fillRect(0, 0, n, n);
  const split = (X, Y, W, H, k) => {
    if (k > 0 && (W > 90 || H > 90) && (r() < 0.93 || k > 3)) { const v = W > H ? r() < 0.85 : r() < 0.2, f = 0.3 + r() * 0.4; if (v) { split(X, Y, W * f, H, k - 1); split(X + W * f, Y, W * (1 - f), H, k - 1); } else { split(X, Y, W, H * f, k - 1); split(X, Y + H * f, W, H * (1 - f), k - 1); } return; }
    const t = 178 + r() * 62 | 0; x.fillStyle = `rgb(${t},255,${40 + r() * 60 | 0})`; x.fillRect(X, Y, W, H); x.strokeStyle = 'rgb(120,20,150)'; x.lineWidth = 3; x.strokeRect(X, Y, W, H);
    x.fillStyle = 'rgb(130,90,130)'; for (let i = 14; i < W - 8; i += 26) { x.fillRect(X + i, Y + 9, 3, 3); x.fillRect(X + i, Y + H - 12, 3, 3); }
    if (r() < 0.16 && W > 60 && H > 50) { x.fillStyle = 'rgb(70,60,120)'; for (let i = 0; i < 5; i++) x.fillRect(X + W * 0.25, Y + H * 0.3 + i * 8, W * 0.5, 4); }
  };
  split(0, 0, n, n, 7);
  for (let i = 0; i < 1500; i++) { x.globalAlpha = 0.05 + r() * 0.12; x.fillStyle = r() < 0.5 ? 'rgb(90,200,220)' : 'rgb(235,255,120)'; const w = 2 + r() * r() * 46; x.fillRect(r() * n, r() * n, w, 1 + r() * 4); }
  const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}

export const rod = (a, b, r = 0.035) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(), g = crease(new T.CylinderGeometry(r, r, L, 7), 1.2); g.applyMatrix4(new T.Matrix4().compose(A.addScaledVector(d, 0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); return g; };
export const prismRing = (r1, r2, L, n, x, y, z) => { const g = crease(new T.CylinderGeometry(r1, r2, L, n), 0.4); g.rotateZ(Math.PI / 2); g.translate(x, y, z); return g; }; // drum along x
let tex;
// Hull plates. kind 0: ship armor, 1: ship hardware, 2: large wrecks
export function hullMat(env, o, kind) {
    tex ??= panelTexture(); const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...o }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, env, { tP: { value: tex } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vON,vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;vec4 hp=vec4(position,1.);\n#ifdef USE_INSTANCING\nhp=instanceMatrix*hp;\n#endif\nvWP=(modelMatrix*hp).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HAZE_U}varying vec3 vO,vON,vWP;uniform sampler2D tP;${HAZE}
        vec3 pan(vec3 p,float k){vec3 a=abs(vON);vec2 u=a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;return texture2D(tP,u*k+.5).rgb;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 pt=pan(vO,${kind === 2 ? '.05' : '.19'}),p2=pan(vO+3.7,${kind === 2 ? '.13' : '.47'});
        ${kind === 2 ? `diffuseColor.rgb*=mix(.5,1.15,pt.r)*mix(.75,1.05,p2.r)*mix(.35,1.,smoothstep(.05,.6,pt.g))*mix(.7,1.,smoothstep(.05,.6,p2.g));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.075,.035),smoothstep(.3,.6,p2.b+pt.b*.5)*.55);` : kind ? `diffuseColor.rgb*=.7+.45*pt.r;if(vO.z>4.55)diffuseColor.rgb*=mix(vec3(1.),vec3(.55,.62,.85),smoothstep(5.2,6.2,vO.z))*(.8+.3*step(.4,fract(atan(vO.y,vO.x)*9.5)));`
        : `diffuseColor.rgb*=mix(.62,1.12,pt.r)*mix(.8,1.06,p2.r)*mix(.35,1.,smoothstep(.05,.6,pt.g))*mix(.7,1.,smoothstep(.05,.6,p2.g));
          float band=step(-3.2,vO.z)*step(vO.z,-2.86)+step(1.66,vO.z)*step(vO.z,1.8)*step(1.6,abs(vO.x));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.05,.02)*(.6+.6*pt.r),clamp(band,0.,1.)*step(.22,p2.b+pt.r*.35));
          float chip=smoothstep(.36,.5,p2.b)*.35;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.33,.31),chip);
          diffuseColor.rgb*=1.-.35*smoothstep(1.8,3.7,vO.z);`}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=clamp(roughness*(.62+pt.b*1.2),.14,1.);`)
      .replace('#include <normal_fragment_maps>', `{float h=(pt.g*.014+p2.g*.006)*${kind === 2 ? '3.' : '1.'};vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);vec3 gr=sign(dt)*(dFdx(h)*R1+dFdy(h)*R2);vec3 nn=abs(dt)*normal-gr;if(dot(nn,nn)>1e-16)normal=normalize(mix(normal,normalize(nn),.6));}`)
      .replace('#include <opaque_fragment>', `outgoingLight=mix(outgoingLight,haze(outgoingLight,vWP),${kind === 2 ? '1.' : '.5'});\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'ship' + kind; return m; 
}

// ---------------------------------------------------------------- reaction control system
// Eight blocks of four jets: two rings of four blocks, ahead of and behind the centre of mass.
// Each jet knows where it sits and which way its gas goes. Force on the ship is the opposite way.
const RING = [[-3.9, 1.2, 0.93], [3.05, 2.24, 1.3]]; // z, half width, half height of the hull there
export const JETS = [];
for (const [z, rx, ry] of RING) for (let i = 0; i < 4; i++) {
  const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i];                              // block at right, top, left, bottom
  const add = (px, py, pz, dx, dy, dz) => { const d = new T.Vector3(dx, dy, dz).normalize(); JETS.push({ p: new T.Vector3(px, py, pz), d }); };
  for (const k of [-1, 1]) {
    add(c * rx - s * 0.2 * k, s * ry + c * 0.2 * k, z, -s * k, c * k, 0);          // sideways pair, for sliding, roll, pitch and yaw
    add(c * rx, s * ry, z + 0.26 * k, c * 0.2, s * 0.2, k);                        // fore and aft pair, for slowing down and turning
  }
}
const N = JETS.length, ARM = 3;
const COL = JETS.map(({ p, d }) => { const f = d.clone().negate(), q = p.clone().cross(f).divideScalar(ARM); return [f.x, f.y, f.z, q.x, q.y, q.z]; });
export class RCS {
  constructor() { this.t = new Float64Array(N); this.want = new Float64Array(6); this.net = new Float64Array(6); }
  // Find the jet throttles (never negative) whose summed force and torque equal the acceleration
  // that the ship really gets this frame. a: linear, w: angular, both in ship axes, scaled to 1 = full.
  solve(a, w) {
    const t = this.t, W = this.want, r = new Float64Array(6); W.set([a.x * 4, a.y * 4, a.z * 7.6, w.x * 3, w.y * 3, w.z * 3.2]);
    if (W.every(v => Math.abs(v) < 0.02)) { t.fill(0); this.net.fill(0); return t; }
    // Projected gradient from zero: finds the solution with the least gas, so opposing jets stay off.
    t.fill(0); r.set(W); const step = 1 / 17;
    for (let it = 0; it < 110; it++) {
      for (let i = 0; i < N; i++) { const c = COL[i]; let g = -0.035; for (let k = 0; k < 6; k++) g += c[k] * r[k]; t[i] = Math.max(0, t[i] + g * step); }
      r.set(W); for (let i = 0; i < N; i++) if (t[i]) { const c = COL[i]; for (let k = 0; k < 6; k++) r[k] -= c[k] * t[i]; }
    }
    for (let k = 0; k < 6; k++) this.net[k] = W[k] - r[k];
    return t;
  }
}

const PLUME_V = `varying vec3 vN,vV;varying float vL;uniform float uLen;void main(){vL=uv.y;vec4 m=modelViewMatrix*vec4(position.xy,position.z*uLen,1.);vV=normalize(-m.xyz);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}`;

function decal(text, sub) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#1c2024'; x.textAlign = 'center'; x.font = '800 120px SofiaX, Sofia, sans-serif'; x.fillText(text, 256, 130); x.font = '600 44px Sofia, sans-serif'; x.fillText(sub, 256, 190);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

export class Ship {
  constructor(scene, env) {
    this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body); scene.add(this.root); this.scene = scene; this.rcs = new RCS();
    const plate = 0xa9aeb4, pale = 0xd6d3ca, grey = 0x8a9097, mid = 0x62676e, dark = 0x1b1d20, rust = 0x9c3a1e;
    const lathe = (pts, seg = 48) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg); g.rotateX(Math.PI / 2); return crease(g, 0.45); }; // [radius, z]
    const cyl = (r1, r2, h, ...t) => xf(crease(new T.CylinderGeometry(r1, r2, h, 18), 0.6), ...t);
    // Faceted armour: eight-sided sections [z, half width, half height, chamfer], joined by flat faces
    const prism = (secs, x = 0, y = 0) => {
      const v = [], ix = []; for (const [z, w, h, c] of secs) for (const [a, b] of [[w, h - c], [w - c * 1.35, h], [-w + c * 1.35, h], [-w, h - c], [-w, -h + c], [-w + c * 1.35, -h], [w - c * 1.35, -h], [w, -h + c]]) v.push(x + a, y + b, z);
      for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < 8; j++) { const a = i * 8 + j, b = i * 8 + (j + 1) % 8; ix.push(a, b, a + 8, b, b + 8, a + 8); }
      const e = (secs.length - 1) * 8; for (let j = 1; j < 7; j++) ix.push(0, j + 1, j, e, e + j, e + j + 1);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); return crease(g, 0.12);
    };
    const HULL = [[-7.5, 0.3, 0.17, 0.08], [-6.9, 0.62, 0.36, 0.18], [-5.2, 0.98, 0.68, 0.32], [-2.6, 1.36, 1.06, 0.46], [0.6, 1.5, 1.2, 0.5], [2.9, 1.5, 1.2, 0.5], [3.7, 1.22, 1.02, 0.44], [4.2, 0.98, 0.9, 0.4]];
    const sec = (z, o = 0) => { let i = 0; while (i < HULL.length - 2 && z > HULL[i + 1][0]) i++; const a = HULL[i], b = HULL[i + 1], f = (z - a[0]) / (b[0] - a[0]); return [z, mix(a[1], b[1], f) + o, mix(a[2], b[2], f) + o, mix(a[3], b[3], f)]; };
    const span = (z0, z1, o, bev = 0.07) => [z0, z0 + bev, ...HULL.map(h => h[0]).filter(z => z > z0 + bev + 0.05 && z < z1 - bev - 0.05), z1 - bev, z1].map((z, i, A) => sec(z, i === 0 || i === A.length - 1 ? o - bev : o));
    const P = [], H = [], r = rng(17); // armour, bare hardware
    H.push([prism(HULL.map(h => [h[0], h[1] - 0.1, h[2] - 0.1, h[3]])), dark]); // pressure hull, seen in the gaps
    for (const [a, b, o, c] of [[-7.5, -6.55, 0, mid], [-6.45, -4.55, 0, plate], [-4.42, -3.38, 0.04, plate], [-3.26, -1.5, 0, plate], [-1.3, 0.75, 0.05, plate], [0.95, 2.45, 0, plate], [2.6, 3.62, 0.03, mid]]) P.push([prism(span(a, b, o)), c]);
    // Raised plates on the roof, belly and flanks
    const slab = (x, y, z, w, h, d, c, rz = 0, rx = 0) => P.push([box(w, h, d, x, y, z, rx, 0, rz), c]);
    for (const [z, w, d, c] of [[-0.75, 0.95, 0.85, pale], [0.25, 0.95, 0.7, plate], [1.7, 1.25, 1.15, plate]]) for (const s of [-1, 1]) slab(0, s * 1.25, z, w, 0.09, d, c);
    for (const s of [-1, 1]) {
      // Side sponsons: propellant bunkers under their own armour
      const X = s * 1.72; H.push([prism([[-2.3, 0.12, 0.28, 0.1], [-1.5, 0.34, 0.55, 0.18], [3.3, 0.36, 0.6, 0.2], [3.95, 0.24, 0.42, 0.14]], X), dark]);
      for (const [a, b, w0, w1, c] of [[-2.36, -1.42, 0.15, 0.4, mid], [-1.3, 0.1, 0.41, 0.42, plate], [0.22, 1.5, 0.42, 0.43, pale], [1.62, 2.62, 0.43, 0.43, plate], [2.74, 3.7, 0.43, 0.34, mid]]) P.push([prism([[a, w0 - 0.05, w0 + 0.12, 0.13], [a + 0.07, w0, w0 + 0.19, 0.18], [b - 0.07, w1, w1 + 0.19, 0.18], [b, w1 - 0.05, w1 + 0.12, 0.13]], X), c]);
      // Shoulder intakes and conduits in the trench between hull and sponson
      for (const y of [-0.62, 0.62]) H.push([rod([s * 1.52, y, -1.4], [s * 1.52, y, 3.2], 0.06), grey], [rod([s * 1.64, y * 1.02, -0.9], [s * 1.64, y * 1.02, 2.6], 0.035), rust]);
    }
    // Dorsal spine with the sensor mast, ventral airlock and docking collar
    P.push([prism([[1.0, 0.26, 0.1, 0.05], [1.3, 0.36, 0.26, 0.1], [3.1, 0.36, 0.28, 0.1], [3.6, 0.24, 0.14, 0.06]], 0, 1.32), mid]);
    H.push([rod([0, 1.4, 1.75], [0, 2.15, 1.95], 0.045), grey], [box(0.5, 0.05, 0.12, 0, 2.02, 1.92), mid], [rod([0.2, 2.0, 1.92], [0.2, 2.5, 2.0], 0.014), grey], [rod([-0.2, 2.0, 1.92], [-0.2, 2.35, 2.0], 0.014), grey], [xf(crease(new T.SphereGeometry(0.11, 12, 8), 1), 0, 2.2, 1.96), pale]);
    H.push([cyl(0.42, 0.5, 0.2, 0, -1.28, -0.2), mid], [cyl(0.3, 0.3, 0.26, 0, -1.29, -0.2), dark]);
    // Surface clutter: boxes, hatches, vents and pipe runs, denser toward the drive
    for (let i = 0; i < 150; i++) {
      const z = -5.8 + 8.6 * Math.sqrt(r()), [, w, h, c] = sec(z), top = r() < 0.5 ? 1 : -1, x = (r() * 2 - 1) * (w - c * 1.5), lo = 0.04 + r() * r() * 0.12, q = r() < 0.55 ? mid : r() < 0.6 ? grey : dark, slope = -Math.atan((sec(z + 0.2)[2] - sec(z - 0.2)[2]) / 0.4) * top;
      if (Math.abs(x) < 0.5 && z > -1.3 && z < 2.4) continue; H.push([box(0.06 + r() * 0.26, lo, 0.08 + r() * 0.42, x, top * (h + 0.045), z, slope), q]);
    }
    for (let i = 0; i < 46; i++) { const z = -5.6 + r() * 3.2, [, w, h, c] = sec(z), s = r() < 0.5 ? -1 : 1; H.push([box(0.05 + r() * 0.07, 0.06 + r() * 0.2, 0.08 + r() * 0.4, s * (w + 0.03), (r() * 2 - 1) * (h - c) * 0.8, z, 0, s * 0.14), r() < 0.5 ? mid : dark]); }
    for (const [x, z0, z1] of [[0.72, -3.2, -1.55], [-0.6, -6.2, -4.7], [0.5, -6.1, -4.7], [-0.78, -3.2, -1.6]]) { const a = sec(z0)[2] + 0.05, b = sec(z1)[2] + 0.05; H.push([rod([x * 0.8, a, z0], [x, b, z1], 0.03), grey], [rod([x * 0.8, -a, z0], [x, -b, z1], 0.03), grey]); }
    // Drive section: thrust block, coil rings, wide cone
    H.push([lathe([[0.2, 3.9], [1.02, 4.0], [1.08, 4.12], [1.08, 4.3], [0.86, 4.42], [0.2, 4.44]], 24), mid]);
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.2832; H.push([box(0.12, 0.2, 0.62, Math.cos(t) * 0.94, Math.sin(t) * 0.94, 4.45, 0, 0, t - Math.PI / 2), i % 3 ? grey : dark]); }
    H.push([lathe([[0.5, 4.4], [0.62, 4.62], [0.8, 4.95], [1.02, 5.45], [1.17, 5.95], [1.22, 6.3], [1.17, 6.3], [1.1, 5.95], [0.95, 5.48], [0.72, 5.0], [0.45, 4.7], [0.02, 4.62]], 48), 0x3b3a3a]);
    for (const [q, z] of [[0.74, 4.8], [0.92, 5.18], [1.06, 5.56], [1.17, 5.92]]) H.push([lathe([[q - 0.03, z - 0.06], [q + 0.07, z - 0.04], [q + 0.07, z + 0.04], [q - 0.03, z + 0.06]], 48), 0x57534f]);
    // RCS blocks set into the armour, with a bell for each jet
    for (const [z, rx, ry] of RING) for (let i = 0; i < 4; i++) { const v = i % 2, s = i < 2 ? 1 : -1; H.push([v ? box(0.5, 0.2, 0.62, 0, s * (ry - 0.07), z) : box(0.2, 0.5, 0.62, s * (rx - 0.07), 0, z), dark]); P.push([v ? box(0.32, 0.12, 0.4, 0, s * (ry + 0.03), z) : box(0.12, 0.32, 0.4, s * (rx + 0.03), 0, z), rust]); }
    for (const { p, d } of JETS) { const g = crease(new T.CylinderGeometry(0.075, 0.05, 0.1, 14, 1, true), 1); g.applyMatrix4(new T.Matrix4().compose(p.clone().addScaledVector(d, 0.03), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), new T.Vector3(1, 1, 1))); H.push([g, 0xb9b4aa]); }

    const paint = (o, kind) => hullMat(env, o, kind);
    const ext = this.ext = new T.Group(); this.body.add(ext); const mk = (g, m) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; ext.add(x); return x; };
    this.env = env; this.hullM = paint({ roughness: 0.62, metalness: 0.3, envMapIntensity: 2.8 }, 0); mk(merge(P), this.hullM); mk(merge(H), paint({ roughness: 0.5, metalness: 0.6, envMapIntensity: 2.6 }, 1));
    const dm = new T.MeshStandardMaterial({ map: decal('RL-07', 'Roche salvage'), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const s of [-1, 1]) { const q = new T.Mesh(new T.PlaneGeometry(0.95, 0.48), dm); q.position.set(s * 2.145, 0.02, -0.6); q.rotation.y = s * Math.PI / 2; ext.add(q); }
    // Lit ports along the crew decks
    const pg = []; for (const [z, y] of [[-5.9, 0.06], [-5.6, 0.06], [-5.3, 0.06], [-4.9, 0.1], [-2.9, 0.3], [-2.65, 0.3], [-2.4, 0.3]]) for (const s of [-1, 1]) pg.push([box(0.03, 0.055, 0.12, s * (sec(z)[1] + 0.012), y, z), 0xffffff]);
    ext.add(new T.Mesh(merge(pg), new T.MeshBasicMaterial({ color: new T.Color(3.2, 2.3, 1.2) })));

    // Point defense: one seven-barrel rotary cannon on each side. It lies in a bay under two doors and folds out in stages.
    // Gun axes: -z is the muzzle, +y points away from the hull. dep goes from 0 (closed) to 1 (ready).
    const gm = paint({ roughness: 0.42, metalness: 0.7, envMapIntensity: 2.8 }, 1), DL = 1.56, DW = 0.33, steel = 0x6d6a66, F = 2.17;
    const frame = merge([...[-1, 1].flatMap(q => [[box(0.09, 0.11, DL + 0.26, q * (DW + 0.05), 0.03, 0), mid], [box(DW * 2 + 0.2, 0.11, 0.1, 0, 0.03, q * (DL / 2 + 0.06)), mid], [rod([q * (DW + 0.02), 0.09, -DL / 2], [q * (DW + 0.02), 0.09, DL / 2], 0.028), grey]]), [box(0.16, 0.13, 0.16, 0.1, 0.03, DL / 2 + 0.14), rust]]);
    const door = q => merge([[box(DW, 0.045, DL, -q * DW / 2, 0.02, 0), plate], [box(DW * 0.6, 0.03, DL * 0.36, -q * DW * 0.5, 0.05, -DL * 0.24), pale], [box(DW * 0.6, 0.03, DL * 0.3, -q * DW * 0.5, 0.05, DL * 0.27), mid], ...[-0.55, 0, 0.55].map(z => [box(0.07, 0.05, 0.12, -q * 0.03, -0.02, z), dark])]);
    const mount = merge([[cyl(0.17, 0.21, 0.5, 0, -0.42, 0), steel], [cyl(0.25, 0.25, 0.09, 0, -0.2, 0), dark], [cyl(0.21, 0.23, 0.05, 0, -0.13, 0), mid], ...[-1, 1].flatMap(q => [[box(0.06, 0.32, 0.3, q * 0.205, -0.02, 0.02), mid], [rod([q * 0.17, 0, 0], [q * 0.265, 0, 0], 0.075), dark], [rod([q * 0.13, -0.42, 0.16], [q * 0.2, -0.04, 0.12], 0.026), pale]])]);
    const breech = merge([[lathe([[0.02, -0.26], [0.13, -0.26], [0.155, -0.2], [0.155, 0.1], [0.12, 0.16], [0.02, 0.16]], 20), mid], [box(0.2, 0.12, 0.26, 0, 0.14, -0.04), pale], [box(0.09, 0.07, 0.3, 0.12, 0.1, 0.1), dark], [lathe([[0.02, 0.17], [0.19, 0.17], [0.205, 0.2], [0.205, 0.5], [0.19, 0.53], [0.02, 0.53]], 24), pale], [lathe([[0.19, 0.26], [0.215, 0.26], [0.215, 0.3], [0.19, 0.3]], 24), rust], [lathe([[0.19, 0.41], [0.215, 0.41], [0.215, 0.45], [0.19, 0.45]], 24), dark], ...[0, 1, 2, 3, 4].map(k => [box(0.05, 0.075, 0.075, -0.15 - 0.03 * Math.sin(k * 0.78), 0.05 + 0.05 * Math.sin(k * 0.78), 0.26 - k * 0.085, 0, 0, 0.3), dark])]);
    const seven = Array.from({ length: 7 }, (_, k) => [Math.cos(k * 0.8976) * 0.078, Math.sin(k * 0.8976) * 0.078]), ringZ = (z, w, q, c) => [lathe([[0.03, z - w], [q, z - w], [q, z + w], [0.03, z + w]], 21), c];
    const cluster = merge([...seven.flatMap(([x, y]) => [[rod([x, y, 0.1], [x, y, -1.2], 0.025), steel], [rod([x, y, -1.19], [x, y, -1.203], 0.014), 0x060606]]), [rod([0, 0, 0.1], [0, 0, -1.0], 0.034), dark], ringZ(-0.12, 0.04, 0.125, mid), ringZ(-0.56, 0.022, 0.115, dark), ringZ(-1.08, 0.035, 0.118, mid)]);
    const flashM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { k: { value: 1 } }, vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 v;uniform float k;void main(){float x=abs(v.x-.5)*2.,y=v.y,w=.16+.8*sin(min(1.,y*1.5)*3.1416*.75),e=max(0.,1.-x/w);gl_FragColor=vec4(mix(vec3(6.,1.7,.25),vec3(11.,7.5,4.),e*e*(1.-y))*e*e*smoothstep(1.,.25,y)*smoothstep(0.,.04,y)*k,1.);}` });
    const fq = new T.PlaneGeometry(0.62, 1.5); fq.translate(0, 0.75, 0); fq.rotateX(-Math.PI / 2); const back = x => { const c = 1.9, q = x - 1; return 1 + (c + 1) * q * q * q + c * q * q; }, st = (d, a, b) => Math.max(0, Math.min(1, (d - a) / (b - a))), io = x => x * x * (3 - 2 * x);
    this.guns = [1, -1].map(s => {
      const root = new T.Group(), lift = new T.Group(), yaw = new T.Group(), tilt = new T.Group(), sled = new T.Group(), doors = [1, -1].map(q => { const m = mk(door(q), this.hullM); m.position.set(q * DW, 0.075, 0); root.add(m); return m; }), add = (g, to, m = gm) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; to.add(x); return x; };
      root.position.set(s * F, 0, 0.92); root.rotation.z = -s * Math.PI / 2; ext.add(root); add(frame, root); const pit = new T.Mesh(new T.PlaneGeometry(DW * 2, DL).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x050506 })); pit.position.y = 0.03; root.add(pit);
      const lamps = new T.Mesh(merge([-1, 1].map(q => [box(DW * 1.5, 0.02, 0.03, 0, 0.05, q * (DL / 2 - 0.04)), 0xffffff])), new T.MeshBasicMaterial({ color: 0 })); root.add(lamps);
      root.add(lift); lift.add(yaw); add(mount, yaw); yaw.add(tilt); add(breech, tilt); tilt.add(sled); const spin = add(cluster, sled), flash = new T.Group(); for (let k = 0; k < 3; k++) { const f = new T.Mesh(fq, flashM); f.rotation.z = k * 1.047; flash.add(f); } flash.position.z = -1.2; flash.visible = false; flash.name = 'flash'; sled.add(flash); lift.visible = false;
      const H = 0.5, l = new T.Vector3(), tip = new T.Vector3();
      return { s, pos: new T.Vector3(s * (F + H), 0, 0.92), H, flash,
        pose(dep, dir, turn, hot) {
          const open = back(io(st(dep, 0, 0.24))), up = back(st(dep, 0.17, 0.46)), sw = back(io(st(dep, 0.4, 0.76))), ex = back(st(dep, 0.72, 0.9)); l.set(-s * dir.y, s * dir.x, dir.z);
          doors[0].rotation.z = -2.05 * open; doors[1].rotation.z = 2.05 * open; lift.visible = dep > 0.1; lift.position.y = -0.62 + (0.62 + H) * up; const f = Math.min(1, sw), el = Math.asin(Math.max(-0.24, Math.min(1, l.y)));
          yaw.rotation.y = Math.atan2(-l.x, -l.z) * (dep >= 1 ? 1 : f * f); tilt.rotation.x = Math.PI * (1 - sw) + el * f; sled.position.z = 0.42 * (1 - ex); spin.rotation.z = turn; lamps.material.color.setRGB(3.4, 1.3, 0.2).multiplyScalar(io(st(dep, 0.04, 0.2)) * (dep < 1 ? 1 : 0.35));
          flash.visible = hot > 0; if (hot > 0) { flash.rotation.z = Math.random() * 6.28; const z = 0.6 + Math.random() * 0.7; flash.scale.set(z, z, 0.6 + Math.random() * 0.9); }
        },
        // The real end of the barrels in the world, from the model itself
        muzzle(o) { sled.updateWorldMatrix(true, false); return o.copy(tip.set(0, 0.06, -1.24)).applyMatrix4(sled.matrixWorld); } };
    });
    this.guns.forEach(g => g.pose(0, new T.Vector3(0, 0, -1), 0, 0));

    // Main engine plume and glow
    this.pu = { uT: { value: 0 }, uP: { value: 1 }, uBoost: { value: 0 }, uLen: { value: 1 }, uTint: { value: new T.Vector4(0, 0, 0, 0) } };
    const pm = new T.ShaderMaterial({ uniforms: this.pu, vertexShader: PLUME_V, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      fragmentShader: `varying vec3 vN,vV;varying float vL;uniform float uT,uP,uBoost;uniform vec4 uTint;
        void main(){float l=clamp(vL,0.,1.),e=pow(abs(dot(normalize(vN),normalize(vV))),1.5);
          float di=pow(.5+.5*cos(l*(34.-uBoost*8.)-.6),5.)*exp(-l*4.)*1.2*uBoost;
          float fl=.9+.1*sin(uT*90.+l*22.)*sin(uT*57.);
          vec3 a=mix(vec3(.5,1.35,2.7),vec3(.7,1.9,4.),uBoost),b=mix(vec3(.1,.42,1.),vec3(.16,.6,1.8),uBoost);
          vec3 c=mix(a,b,smoothstep(0.,.5,l))*(1.+di);c=mix(c,uTint.rgb*c.b,uTint.a);gl_FragColor=vec4(c*e*smoothstep(0.,.1,l)*pow(max(0.,1.-l),1.7)*fl*uP*(.75+.6*uBoost),1.);}` });
    const plume = (R, L) => { const g = new T.CylinderGeometry(R, R, L, 28, 14, true); g.rotateX(Math.PI / 2); g.translate(0, 0, L / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) { const t = Math.max(0, p.getZ(i) / L), k = 1 + 0.35 * Math.sqrt(t) - 0.75 * t; uv.setY(i, t); p.setXY(i, p.getX(i) * k, p.getY(i) * k); } return g; };
    for (const k of [1, 2, 3]) { const m = new T.Mesh(plume([0, 1.0, 0.5, 0.2][k], [0, 10, 15, 21][k]), pm); m.position.set(0, 0, 5.9); m.frustumCulled = false; this.body.add(m); (this.plumes ??= []).push(m); }
    const throat = new T.Mesh(new T.CircleGeometry(0.98, 32), new T.ShaderMaterial({ uniforms: this.pu, transparent: true, blending: T.AdditiveBlending, depthWrite: false, vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float uP,uBoost;uniform vec4 uTint;void main(){float r=length(v);float k=max(0.,1.-r);vec3 a=mix(vec3(.5,1.7,3.8),vec3(.7,2.3,5.4),uBoost)*pow(k,2.6)+vec3(1.4,2.2,3.4)*pow(k,6.);a=mix(a,uTint.rgb*a.b,uTint.a);gl_FragColor=vec4(a*(.03+uP)*(.8+.6*uBoost),1.);}` })); throat.position.z = 5.55; this.body.add(throat);
    this.engineLight = new T.PointLight(0xff8a4a, 60, 60, 1.6); this.engineLight.position.set(0, 0, 8.5); this.body.add(this.engineLight);

    // One plume per jet. Length and brightness follow that jet's throttle.
    const jg = new T.CylinderGeometry(0.62, 0.07, 1, 16, 6, true); jg.translate(0, 0.5, 0);
    this.jt = new T.InstancedBufferAttribute(new Float32Array(N), 1).setUsage(T.DynamicDrawUsage); jg.setAttribute('aT', this.jt);
    this.jets = new T.InstancedMesh(jg, new T.ShaderMaterial({ uniforms: { uT: this.pu.uT, uIn: this.uIn = { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: `attribute float aT;varying float l,t;varying vec3 vN,vV,vB;void main(){l=position.y;t=aT;vec3 p=position;p.xz*=(.55+.45*sqrt(max(l,0.)))*(.6+.5*aT);p.y*=.6+3.6*aT;vec4 bp=instanceMatrix*vec4(p,1.);vB=bp.xyz;vec4 m=modelViewMatrix*bp;vV=normalize(-m.xyz);vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);gl_Position=aT<.02?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,
      fragmentShader: `varying float l,t;varying vec3 vN,vV,vB;uniform float uT,uIn;void main(){vec3 k=vB-vec3(0.,1.15,-3.05);if(uIn>.5&&abs(k.x)<1.25&&abs(k.y)<1.1&&abs(k.z)<1.2)discard;float q=clamp(l,0.,1.),e=pow(clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.),1.3),core=exp(-q*7.);vec3 c=mix(vec3(.62,.6,.57),vec3(1.7,1.66,1.58),core);gl_FragColor=vec4(c*e*pow(1.-q,2.)*(.8+3.2*core)*(.3+.7*t)*(.93+.07*sin(uT*130.+t*40.)),1.);}` }), N);
    const M = new T.Matrix4(); JETS.forEach(({ p, d }, i) => { M.compose(p.clone().addScaledVector(d, 0.07), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), new T.Vector3(1, 1, 1)); this.jets.setMatrixAt(i, M); });
    this.jets.frustumCulled = false; this.jets.renderOrder = 4; this.body.add(this.jets);

    // Navigation lights: green right, red left, white strobe
    this.nav = []; for (const [x, y, z, c] of [[2.2, 0.45, 2.2, [0.2, 5, 1.4]], [-2.2, 0.45, 2.2, [6, 0.5, 0.2]], [0, 2.34, 1.96, [5, 4.8, 4.5]]]) { const m = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(...c) })); m.position.set(x, y, z); ext.add(m); this.nav.push(m); }
    this.lamp = new T.SpotLight(0xe6efff, 0, 420, 0.42, 0.7, 1.05); this.lamp.position.set(0, -0.3, -7.7); this.lamp.target.position.set(0, -4, -60); this.body.add(this.lamp, this.lamp.target);

    // Engine trail
    this.trails = [[0, 0, 7, 0.5, 0]].map(([x, y, z, w, tip]) => {
      const N = 56, g = new T.BufferGeometry(), idx = []; for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 6), 3).setUsage(T.DynamicDrawUsage));
      const s = new Float32Array(N * 2); for (let i = 0; i < N; i++) s[i * 2] = -1, s[i * 2 + 1] = 1; g.setAttribute('sd', new T.BufferAttribute(s, 1)); g.setIndex(idx);
      const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        vertexShader: `attribute vec3 color;attribute float sd;varying vec3 c;varying float s,d;void main(){c=color;s=sd;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}`,
        fragmentShader: `varying vec3 c;varying float s,d;void main(){float k=1.-s*s;gl_FragColor=vec4(c*k*k*smoothstep(1.5,9.,d),1.);}` }));
      m.frustumCulled = false; scene.add(m); return { off: new T.Vector3(x, y, z), w, tip, N, g, m, pts: [] };
    });
    this.fr = 0;
  }
  // A second ship for a rival pilot: same shape, its own paint and engine
  twin(color) {
    const root = new T.Group(), hull = this.ext.clone(); hull.children[0].material = hullMat(this.env, { roughness: 0.62, metalness: 0.3, envMapIntensity: 2.8, color }, 0); hull.traverse(m => { if (m.material === this.hullM) m.material = hull.children[0].material; }); root.add(hull);
    const pm = this.plumes[0].material.clone(); for (const p of this.plumes) { const o = new T.Mesh(p.geometry, pm); o.position.copy(p.position); o.frustumCulled = false; root.add(o); } root.visible = false; this.scene.add(root); return { root, u: pm.uniforms };
  }
  resetTrails() { this.trails.forEach(t => (t.pts.length = 0)); }
  update(dt, time, st, cam) { // st: {thrust, boost, dead, a, w}: a and w are this frame's commanded accelerations
    const jt = st.dead ? null : this.rcs.solve(st.a, st.w); this.level = 0;
    for (let i = 0; i < N; i++) { const v = jt ? Math.min(1, jt[i]) : 0; this.jt.array[i] = v; this.level += v; } this.jt.needsUpdate = true;
    const u = this.pu, k = 1 - Math.exp(-dt * 8);
    u.uT.value = time; u.uP.value += (st.thrust - u.uP.value) * k; u.uBoost.value += (st.boost - u.uBoost.value) * k; u.uLen.value = 0.3 + u.uP.value * 0.7 + u.uBoost.value * 0.5;
    this.engineLight.intensity = 26 * u.uP.value * (1 + u.uBoost.value); this.engineLight.color.setRGB(0.3, 0.68, 1.2).lerp(BL, u.uBoost.value); const ti = u.uTint.value; if (ti.w) this.engineLight.color.setRGB(ti.x, ti.y, ti.z);
    const f = time % 1.4; this.nav[0].visible = this.nav[1].visible = f < 0.9; this.nav[2].visible = f > 1.2;
    this.root.updateMatrixWorld();
    for (const t of this.trails) {
      const str = st.dead ? 0 : t.tip ? 0 : u.uP.value * 0.8;
      const p = t.off.clone().applyMatrix4(this.body.matrixWorld);
      const L = t.pts[0]; if (dt > 0 && (!L || L.p.distanceTo(p) > 1.4)) { t.pts.unshift({ p, a: str, b: u.uBoost.value, age: 0 }); if (t.pts.length > t.N) t.pts.pop(); } else if (L) L.p.copy(p);
      const P = t.g.attributes.position.array, C = t.g.attributes.color.array, n = t.pts.length;
      for (let i = 0; i < t.N; i++) {
        const q = t.pts[Math.min(i, n - 1)]; if (!q) { P.fill(0); break; }
        if (i < n) q.age += dt; const o = t.pts[Math.min(i + 1, n - 1)], pr = t.pts[Math.max(0, Math.min(i, n - 1) - 1)];
        A.copy(o.p).sub(pr.p); B.copy(cam.position).sub(q.p); A.cross(B).normalize(); if (!isFinite(A.x)) A.set(1, 0, 0);
        const life = Math.max(0, 1 - q.age / 1.1) * (1 - i / t.N), w = t.w * (t.tip ? 1 : 0.75 + q.age * 1.6), v = i < n ? life * life * q.a : 0;
        for (let s = 0; s < 2; s++) { const j = (i * 2 + s) * 3, z = s ? w : -w; P[j] = q.p.x + A.x * z; P[j + 1] = q.p.y + A.y * z; P[j + 2] = q.p.z + A.z * z;
          if (t.tip) { C[j] = C[j + 1] = C[j + 2] = v * 0.9; } else if (ti.w) { const g = v * mix(0.8, 1.4, q.b); C[j] = g * ti.x; C[j + 1] = g * ti.y; C[j + 2] = g * ti.z; } else { C[j] = v * 0.12; C[j + 1] = v * 0.45; C[j + 2] = v * mix(0.95, 1.7, q.b); } }
      }
      t.g.attributes.position.needsUpdate = t.g.attributes.color.needsUpdate = true;
    }
  }
}
const BL = new T.Color(0.32, 0.8, 1.5), A = new T.Vector3(), B = new T.Vector3();
