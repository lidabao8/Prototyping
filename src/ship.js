import * as T from 'three';
import { HAZE, HAZE_U } from './field.js';
import { rng } from './noise.js';

const mix = (a, b, t) => a + (b - a) * t;
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// Smooth hull through cross sections [z, halfWidth, halfHeight, y, squareness, x]
function loft(sec, rings = 40, seg = 28) {
  const pos = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const f = i / rings * (sec.length - 1), k = Math.min(sec.length - 2, f | 0), t = f - k, g = j => sec[Math.max(0, Math.min(sec.length - 1, j))];
    const s = [0, 1, 2, 3, 4, 5].map(n => cr(g(k - 1)[n] ?? 0, g(k)[n] ?? 0, g(k + 1)[n] ?? 0, g(k + 2)[n] ?? 0, t));
    for (let j = 0; j <= seg; j++) {
      const an = j / seg * 6.28318, c = Math.cos(an), q = Math.sin(an), e = 2 / Math.max(2, s[4]);
      pos.push(s[5] + Math.sign(c) * Math.abs(c) ** e * Math.max(0.01, s[1]), s[3] + Math.sign(q) * Math.abs(q) ** e * Math.max(0.01, s[2]), s[0]);
    }
  }
  const W = seg + 1;
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * W + j; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  for (const [r, fl] of [[0, 1], [rings, 0]]) { // caps
    const c = pos.length / 3; let x = 0, y = 0; for (let j = 0; j < seg; j++) { x += pos[(r * W + j) * 3]; y += pos[(r * W + j) * 3 + 1]; } pos.push(x / seg, y / seg, pos[r * W * 3 + 2]);
    for (let j = 0; j < seg; j++) { const a = r * W + j; fl ? idx.push(c, a + 1, a) : idx.push(c, a, a + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return orient(crease(g));
}
// Split hard edges so that flat plates stay flat
function crease(g, ang = 0.72) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = p.count, F = [], map = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const key = i => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); F.push(f); for (let k = 0; k < 3; k++) { const s = key(i + k); (map.get(s) || map.set(s, []).get(s)).push(i / 3); } }
  const out = new Float32Array(n * 3), cs = Math.cos(ang), U = F.map(f => f.clone().normalize());
  for (let i = 0; i < n; i++) { const f = i / 3 | 0; a.set(0, 0, 0); for (const o of map.get(key(i))) if (U[o].dot(U[f]) > cs) a.add(F[o]); if (a.lengthSq() < 1e-14) a.set(0, 1, 0); a.normalize().toArray(out, i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g;
}
function orient(g) { return g; }
const xf = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => { g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(...s))); return g; };
const mirror = g => { const m = g.clone(); const flip = m.index ? m.toNonIndexed() : m; flip.applyMatrix4(new T.Matrix4().makeScale(-1, 1, 1)); for (const k of ['position', 'normal']) { const a = flip.attributes[k].array; for (let i = 0; i < a.length; i += 9) for (let j = 0; j < 3; j++) { const t = a[i + 3 + j]; a[i + 3 + j] = a[i + 6 + j]; a[i + 6 + j] = t; } } return flip; };
const box = (w, h, d, ...t) => xf(crease(new T.BoxGeometry(w, h, d)), ...t);
function merge(parts) {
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

const PLUME_V = `varying vec3 vN,vV;varying float vL;uniform float uLen;void main(){vL=uv.y;vec4 m=modelViewMatrix*vec4(position.xy,position.z*uLen,1.);vV=normalize(-m.xyz);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}`;

export class Ship {
  constructor(scene, env) {
    this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body); scene.add(this.root); this.scene = scene;
    const white = 0xd9d2c4, teal = 0x2f6d6c, coral = 0xd4472a, grey = 0x5d6064, dark = 0x1b1d20;
    const both = (g, c) => [[g, c], [mirror(g), c]];
    // Centre hull: a blunt tug nose that widens into the engine block
    const hull = loft([[-5.6, 0.1, 0.07, -0.16, 2], [-5.0, 0.42, 0.2, -0.13, 2.4], [-3.6, 0.72, 0.42, 0, 3], [-1.8, 0.98, 0.62, 0.08, 3.6], [0.2, 1.12, 0.7, 0.1, 4.4], [2.2, 1.0, 0.64, 0.08, 4.8], [3.5, 0.74, 0.5, 0.05, 4.8]], 46, 36);
    const spine = loft([[-1.2, 0.05, 0.05, 0.66, 3], [-0.3, 0.34, 0.24, 0.78, 3.4], [1.4, 0.36, 0.28, 0.76, 4], [3.2, 0.2, 0.14, 0.6, 4]], 16, 16);
    const keel = loft([[-3.4, 0.05, 0.04, -0.42, 3], [-2.2, 0.5, 0.18, -0.5, 4], [1.8, 0.62, 0.24, -0.58, 4], [3.2, 0.36, 0.14, -0.44, 4]], 18, 16);
    const nac = loft([[-2.6, 0.12, 0.2, -0.12, 3, 2.75], [-2.2, 0.5, 0.5, -0.12, 3.6, 2.75], [-0.6, 0.66, 0.6, -0.12, 4, 2.75], [1.8, 0.7, 0.64, -0.12, 4, 2.75], [3.4, 0.6, 0.56, -0.12, 3, 2.75], [4.0, 0.52, 0.5, -0.12, 2.2, 2.75]], 30, 28);
    const wing = (pts, th) => { // flat plate with a bevelled edge: [x,y,z front, z back]
      const v = [], ix = []; pts.forEach(([x, y, f, b, k = 1]) => { const h = th * k, m = (f + b) / 2; v.push(x, y, f, x, y + h, mix(f, b, 0.22), x, y + h, mix(f, b, 0.8), x, y, b, x, y - h, mix(f, b, 0.8), x, y - h, mix(f, b, 0.22)); });
      for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 6; j++) { const a = i * 6 + j, c = i * 6 + (j + 1) % 6; ix.push(a, a + 6, c, c, a + 6, c + 6); }
      const e = (pts.length - 1) * 6; for (let j = 1; j < 5; j++) { ix.push(e, e + j + 1, e + j); ix.push(0, j, j + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); return crease(g, 0.5);
    };
    const strut = wing([[0.7, 0.05, -1.7, 2.7], [2.4, -0.1, -0.9, 2.4]], 0.17);
    const outer = wing([[3.2, -0.1, -1.2, 2.5, 1], [4.7, 0.12, 0.7, 3.1, 0.7], [5.5, 0.5, 2.0, 3.7, 0.4]], 0.13);
    const tip = wing([[5.44, 0.48, 1.9, 3.75], [5.6, 0.9, 2.5, 3.9, 0.7]], 0.05);
    const fin = xf(wing([[0, 0, -0.9, 1.5], [1.25, 0, 0.75, 1.95, 0.6]], 0.075), 2.75, 0.45, 1.6, 0, 0, 1.18);
    const chin = wing([[0.5, -0.12, -4.4, -3.1], [1.5, -0.26, -3.2, -2.7, 0.6]], 0.06);
    const parts = [[hull, white], [spine, teal], [keel, grey], ...both(nac, white), ...both(strut, teal), ...both(outer, white), ...both(tip, coral), ...both(fin, teal), ...both(chin, coral)];
    // Working hardware
    const r = rng(9), hw = [];
    hw.push(...both(box(0.24, 0.3, 2.4, 1.12, 0.2, 0.9), dark), ...both(box(0.5, 0.1, 1.5, 2.75, 0.52, -0.2), dark), ...both(box(0.1, 0.5, 2.0, 3.44, -0.12, 0.4), grey));
    for (let i = 0; i < 5; i++) hw.push(...both(box(0.46, 0.07, 0.12, 2.75, 0.58, -0.75 + i * 0.27), grey));
    for (let i = 0; i < 11; i++) { const z = -0.2 + r() * 3.2; hw.push(...both(box(0.08 + r() * 0.2, 0.05 + r() * 0.1, 0.1 + r() * 0.45, 0.4 + r() * 0.45, 0.68 + r() * 0.05 - Math.max(0, z - 2) * 0.12, z), r() < 0.5 ? dark : grey)); }
    hw.push([xf(crease(new T.CylinderGeometry(0.012, 0.03, 1.5, 6)), 0.2, 1.5, 2.5, 0.3), dark], [xf(crease(new T.CylinderGeometry(0.012, 0.03, 1.0, 6)), -0.16, 1.25, 2.7, 0.4), dark]);
    const nozzle = (x, y, z, R) => {
      const L = [[R * 1.02, -0.5], [R * 1.12, -0.1], [R * 1.1, 0.25], [R * 0.98, 0.52], [R * 0.9, 0.5], [R * 0.84, 0.2], [R * 0.5, -0.12], [0.01, -0.16]].map(p => new T.Vector2(...p));
      const g = crease(new T.LatheGeometry(L, 28), 0.5); g.rotateX(Math.PI / 2); g.scale(1, 1, 1); return xf(g, x, y, z);
    };
    for (const s of [-1, 1]) { hw.push([nozzle(2.75 * s, -0.12, 4.0, 0.5), 0x3a3634]); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283; hw.push([box(0.12, 0.05, 0.62, 2.75 * s + Math.cos(an) * 0.57, -0.12 + Math.sin(an) * 0.57, 4.1, 0, 0, an + 1.57), dark]); } }
    hw.push([nozzle(0.4, 0.06, 3.5, 0.26), 0x3a3634], [nozzle(-0.4, 0.06, 3.5, 0.26), 0x3a3634]);

    const tex = panelTexture();
    const paint = (o, pn) => { const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, envMapIntensity: 1.35, ...o }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, env, { tP: { value: tex } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vON,vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;vWP=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HAZE_U}varying vec3 vO,vON,vWP;uniform sampler2D tP;${HAZE}
        vec3 pan(vec3 p,vec3 n){vec3 a=abs(n);vec2 u=a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;return texture2D(tP,u*.17+.5).rgb;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 pp=vec3(abs(vO.x),vO.yz),pt=pan(pp,vON);diffuseColor.rgb*=mix(.62,1.12,pt.r)*mix(.35,1.,smoothstep(.05,.6,pt.g));
        ${pn ? `float nx=abs(pp.x-2.75);float st=step(pp.z,-1.45)*step(-1.75,pp.z)*step(nx,.8)+step(2.75,pp.z)*step(pp.z,3.05)*step(nx,.8)+step(pp.x,1.3)*(step(-4.3,pp.z)*step(pp.z,-4.05));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.075,.03)*pt.r*1.2,clamp(st,0.,1.)*step(.15,diffuseColor.r));
        float soot=smoothstep(2.2,4.,vO.z)*.65;diffuseColor.rgb*=1.-soot*(.5+.5*pt.b);` : ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=clamp(roughness*(.7+pt.b*1.1),.12,1.);`)
      .replace('#include <normal_fragment_maps>', `{float h=pt.g*.012;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);vec3 gr=sign(dt)*(dFdx(h)*R1+dFdy(h)*R2);vec3 nn=abs(dt)*normal-gr;if(dot(nn,nn)>1e-16)normal=normalize(mix(normal,normalize(nn),.7));}`)
      .replace('#include <opaque_fragment>', `outgoingLight=mix(outgoingLight,haze(outgoingLight,vWP),.5);\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'ship' + pn; return m; };
    const mk = (g, m) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; this.body.add(x); return x; };
    this.meshes = [mk(merge(parts), paint({ roughness: 0.42, metalness: 0.25 }, 1)), mk(merge(hw), paint({ roughness: 0.48, metalness: 0.8 }, 0))];
    const canopy = loft([[-3.3, 0.06, 0.03, 0.36, 2], [-2.7, 0.4, 0.26, 0.42, 2.4], [-1.7, 0.54, 0.42, 0.52, 2.6], [-0.6, 0.46, 0.34, 0.6, 2.8], [-0.1, 0.32, 0.2, 0.62, 3]], 22, 24);
    this.meshes.push(mk(canopy, new T.MeshStandardMaterial({ color: 0x0b1416, roughness: 0.06, metalness: 0.6, envMapIntensity: 2.4, side: T.DoubleSide })));
    const frame = []; for (const z of [-2.35, -1.2]) frame.push([xf(crease(new T.TorusGeometry(0.5, 0.03, 5, 20, Math.PI)), 0, z < -2 ? 0.38 : 0.5, z, 0, 0, 0, z < -2 ? [0.98, 0.74, 1.4] : [1.06, 0.95, 1.4]), dark]); mk(merge(frame), this.meshes[1].material);

    // Engine light, plumes, glow
    this.pu = { uT: { value: 0 }, uP: { value: 1 }, uBoost: { value: 0 }, uLen: { value: 1 } };
    const pm = new T.ShaderMaterial({ uniforms: this.pu, vertexShader: PLUME_V, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      fragmentShader: `varying vec3 vN,vV;varying float vL;uniform float uT,uP,uBoost;
        float h(float x){return fract(sin(x*91.7)*4375.5);}
        void main(){float l=vL,e=pow(abs(dot(normalize(vN),normalize(vV))),1.5);
          float di=pow(.5+.5*cos(l*(34.-uBoost*8.)-.6),5.)*exp(-l*4.)*1.4*(.4+uBoost);
          float fl=.88+.12*sin(uT*90.+l*22.)*sin(uT*57.);
          vec3 a=mix(vec3(2.6,1.02,.36),vec3(.85,1.7,3.1),uBoost),b=mix(vec3(.9,.16,.05),vec3(.16,.36,1.5),uBoost);
          vec3 c=mix(a*1.8,b,smoothstep(0.,.55,l))*(1.+di);gl_FragColor=vec4(c*e*pow(1.-l,1.7)*fl*uP,1.);}` });
    const plume = (R, L) => { const g = new T.CylinderGeometry(R, R * 0.12, L, 24, 12, true); g.rotateX(Math.PI / 2); g.translate(0, 0, L / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, p.getZ(i) / L); 
      for (let i = 0; i < p.count; i++) { const t = p.getZ(i) / L, k = (1 + 0.55 * Math.sin(Math.min(1, t * 2.2) * Math.PI)) * (1 - t * 0.55) / (1 - t * 0.88); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } return g; };
    this.nozzles = [];
    for (const [x, y, z, R, L] of [[2.75, -0.12, 4.05, 0.42, 5.4], [-2.75, -0.12, 4.05, 0.42, 5.4], [0.4, 0.06, 3.6, 0.2, 2.2], [-0.4, 0.06, 3.6, 0.2, 2.2]]) {
      for (const k of [1, 0.55]) { const m = new T.Mesh(plume(R * k, L * (k < 1 ? 0.7 : 1)), pm); m.position.set(x, y, z); m.frustumCulled = false; this.body.add(m); }
      const d = new T.Mesh(new T.CircleGeometry(R * 1.05, 24), new T.ShaderMaterial({ uniforms: this.pu, vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float uP,uBoost;void main(){float r=length(v);vec3 a=mix(vec3(5.,2.1,.8),vec3(2.2,3.6,6.),uBoost);gl_FragColor=vec4(a*(.25+uP)*(1.15-r*.8)*(.75+.25*step(.12,abs(fract(r*3.)-.5))),1.);}` }));
      d.position.set(x, y, z + 0.02); this.body.add(d); this.nozzles.push(new T.Vector3(x, y, z + 0.4));
    }
    const glow = new T.ShaderMaterial({ uniforms: this.pu, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;uniform float uP;void main(){v=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*(3.6+uP*1.6);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;uniform float uP,uBoost;void main(){float r=length(v);gl_FragColor=vec4(mix(vec3(1.,.38,.14),vec3(.3,.55,1.2),uBoost)*pow(max(0.,1.-r),3.)*.55*uP,1.);}` });
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), glow); m.position.set(2.75 * s, -0.12, 4.9); this.body.add(m); }
    this.engineLight = new T.PointLight(0xff8a4a, 60, 60, 1.6); this.engineLight.position.set(0, 0.6, 7); this.body.add(this.engineLight);
    // Navigation lights
    this.nav = []; for (const [x, y, z, c2] of [[5.6, 0.9, 3.3, [0.2, 5, 1.4]], [-5.6, 0.9, 3.3, [6, 0.5, 0.2]], [0, 1.05, 3.0, [5, 4.5, 4]]]) { const m = new T.Mesh(new T.SphereGeometry(0.055, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(...c2) })); m.position.set(x, y, z); this.body.add(m); this.nav.push(m); }
    this.lamp = new T.SpotLight(0xe6efff, 0, 420, 0.42, 0.7, 1.05); this.lamp.position.set(0, -0.3, -4.6); this.lamp.target.position.set(0, -4, -60); this.body.add(this.lamp, this.lamp.target);

    // Ribbon trails
    this.trails = [[2.75, -0.12, 4.6, 0.36, 0], [-2.75, -0.12, 4.6, 0.36, 0], [5.58, 0.7, 3.8, 0.07, 1], [-5.58, 0.7, 3.8, 0.07, 1]].map(([x, y, z, w, tip]) => {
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
  resetTrails() { this.trails.forEach(t => (t.pts.length = 0)); }
  update(dt, time, st, cam) { // st: {thrust, boost, turn, dead}
    const u = this.pu, k = 1 - Math.exp(-dt * 8);
    u.uT.value = time; u.uP.value += (st.thrust - u.uP.value) * k; u.uBoost.value += (st.boost - u.uBoost.value) * k; u.uLen.value = 0.35 + u.uP.value * 0.65 + u.uBoost.value * 0.75;
    this.engineLight.intensity = 50 * u.uP.value * (1 + u.uBoost.value); this.engineLight.color.setRGB(1, 0.5, 0.25).lerp(BL, u.uBoost.value);
    const f = time % 1.4; this.nav[0].visible = this.nav[1].visible = f < 0.9; this.nav[2].visible = f > 1.2;
    this.root.updateMatrixWorld();
    for (const t of this.trails) {
      const str = st.dead ? 0 : t.tip ? Math.min(1, st.boost * 0.7 + st.turn * 0.8) * 0.3 : u.uP.value * 0.8;
      const p = t.off.clone().applyMatrix4(this.body.matrixWorld);
      const L = t.pts[0]; if (dt > 0 && (!L || L.p.distanceTo(p) > 1.4)) { t.pts.unshift({ p, a: str, b: u.uBoost.value, age: 0 }); if (t.pts.length > t.N) t.pts.pop(); } else if (L) L.p.copy(p);
      const P = t.g.attributes.position.array, C = t.g.attributes.color.array, n = t.pts.length;
      for (let i = 0; i < t.N; i++) {
        const q = t.pts[Math.min(i, n - 1)]; if (!q) { P.fill(0); break; }
        if (i < n) q.age += dt; const o = t.pts[Math.min(i + 1, n - 1)], pr = t.pts[Math.max(0, Math.min(i, n - 1) - 1)];
        A.copy(o.p).sub(pr.p); B.copy(cam.position).sub(q.p); A.cross(B).normalize(); if (!isFinite(A.x)) A.set(1, 0, 0);
        const life = Math.max(0, 1 - q.age / 1.1) * (1 - i / t.N), w = t.w * (t.tip ? 1 : 0.75 + q.age * 1.6), v = i < n ? life * life * q.a : 0;
        for (let s = 0; s < 2; s++) { const j = (i * 2 + s) * 3, z = s ? w : -w; P[j] = q.p.x + A.x * z; P[j + 1] = q.p.y + A.y * z; P[j + 2] = q.p.z + A.z * z;
          if (t.tip) { C[j] = C[j + 1] = C[j + 2] = v * 0.9; } else { C[j] = v * mix(1.0, 0.25, q.b); C[j + 1] = v * mix(0.33, 0.5, q.b); C[j + 2] = v * mix(0.12, 1.3, q.b); } }
      }
      t.g.attributes.position.needsUpdate = t.g.attributes.color.needsUpdate = true;
    }
  }
}
const BL = new T.Color(0.35, 0.6, 1.3), A = new T.Vector3(), B = new T.Vector3();
