import * as T from 'three';
import { rng, noise3, fbm, makeShape } from './noise.js';
import { SECTORS } from './sectors.js';

export const NOISE_GLSL = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 RM=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
float fb(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*vn(p);p=RM*p*2.03;a*=.5;}return s;}`;

const quad = new T.PlaneGeometry(2, 2);
const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

function bakePlanet(renderer) {
  const rt = new T.WebGLRenderTarget(2048, 1024, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 8, wrapS: T.RepeatWrapping, depthBuffer: false });
  const m = new T.ShaderMaterial({
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 v;${NOISE_GLSL}
    vec3 rot(vec3 p,vec3 c,float a){return p*cos(a)+cross(c,p)*sin(a)+c*dot(c,p)*(1.-cos(a));}
    void main(){
      float lo=v.x*6.2831853,la=(v.y-.5)*3.14159265;
      vec3 p=vec3(-cos(lo)*cos(la),sin(la),sin(lo)*cos(la));
      float eye=0.;
      for(int i=0;i<7;i++){float f=float(i);
        float l=-.9+f*.31+.1*sin(f*3.),o=f*2.4;
        vec3 c=normalize(vec3(cos(o)*cos(l),sin(l),sin(o)*cos(l)));
        float r=i==3?.2:.05+.06*fract(f*.37),d=length((p-c)*vec3(1.,1.7,1.))/r;
        if(d<2.){float k=smoothstep(2.,0.,d);p=normalize(rot(p,c,k*k*5.));eye+=smoothstep(1.,.3,d)*(i==3?1.:.5);}
      }
      vec3 q=p*vec3(1.,3.2,1.);
      vec3 w=vec3(fb(q*2.2+3.,5),fb(q*2.2+17.,5),fb(q*2.2+41.,5))-.5;
      float lat=p.y+.05*w.x+.018*(fb(p*vec3(9.,30.,9.)+w*6.,5)-.5);
      float b=.5+.5*sin(lat*21.+2.5*sin(lat*7.));
      float fine=fb(vec3(p.xz*2.5,lat*46.)+w*3.2,6);
      float sw=fb(p*vec3(5.,14.,5.)+w*9.,6);
      vec3 cream=vec3(.86,.72,.55),rose=vec3(.70,.36,.25),plum=vec3(.27,.13,.16),pale=vec3(.95,.88,.78),teal=vec3(.24,.33,.38);
      vec3 c=mix(rose,cream,smoothstep(.25,.75,b+(fine-.5)*.9));
      c=mix(c,plum,smoothstep(.56,.8,fine)*.65*(1.-b*.5));
      c=mix(c,pale,smoothstep(.52,.75,sw)*.55);
      c=mix(c,vec3(.78,.27,.15),clamp(eye,0.,1.)*.6);
      c=mix(c,teal*(.6+fine),smoothstep(.62,.93,abs(p.y))*.85);
      c*=.62+.76*fb(p*vec3(12.,36.,12.)+w*11.,5);
      gl_FragColor=vec4(c,1.);}`, depthTest: false });
  renderTo(renderer, rt, m); m.dispose();
  return rt.texture;
}
export function renderTo(renderer, rt, mat) {
  const s = new T.Scene(); const q = new T.Mesh(quad, mat); q.frustumCulled = false; s.add(q);
  renderer.setRenderTarget(rt); renderer.render(s, ortho); renderer.setRenderTarget(null);
}

// 0..1 = inner..outer edge. Shared by the ring in the sky and the depth chart in the UI.
export function ringProfile(x) {
  let v = 0.55 + 0.9 * noise3(x * 9, 3.3, 1.7) + 0.55 * noise3(x * 34, 8.1, 2.2) + 0.35 * noise3(x * 120, 1.1, 9.4);
  const gap = (c, w, k) => { const d = Math.abs(x - c) / w; if (d < 1) v *= 1 - k * (1 - d ** 6); };
  gap(0.655, 0.035, 0.96); gap(0.875, 0.008, 0.95); gap(0.33, 0.014, 0.8); gap(0.18, 0.02, 0.7); gap(0.51, 0.006, 0.85);
  return Math.max(0, Math.min(1, v)) * Math.min(1, x * 9) * Math.min(1, (1 - x) * 22);
}

export class Sky {
  constructor(renderer) {
    this.r = renderer;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(60, 1, 0.1, 500);
    this.u = {
      uSun: { value: new T.Vector3(-0.7, 0.3, -0.7).normalize() }, uSunCol: { value: new T.Color() },
      uA: { value: new T.Color() }, uB: { value: new T.Color() }, uC: { value: new T.Color() },
      uDisc: { value: 1 }, uTime: { value: 0 },
      uCen: { value: new T.Vector3() }, uRad: { value: 20 }, uRN: { value: new T.Vector3(0.2, 0.97, 0.12).normalize() },
    };
  }
  *build() {
    const u = this.u;
    yield 'Mapping the sky';
    this.cube = new T.WebGLCubeRenderTarget(768, { type: T.HalfFloatType, generateMipmaps: false });
    const bake = new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
      vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 d;${NOISE_GLSL}
      void main(){vec3 p=normalize(d);
        vec3 w=vec3(fb(p*2.+1.,5),fb(p*2.+9.,5),fb(p*2.+23.,5))-.5;
        float a=fb(p*1.7+w*2.2,7),b=fb(p*3.4+w*3.+11.,7);
        float lanes=1.-abs(fb(p*2.6+w*2.6+31.,7)*2.-1.);
        float band=exp(-pow(dot(p,normalize(vec3(.35,.86,.36)))*2.1+w.x*.8,2.));
        gl_FragColor=vec4(smoothstep(.36,.78,a),smoothstep(.42,.8,b),pow(lanes,5.),band);}` }));
    const cc = new T.CubeCamera(0.1, 50, this.cube), cs = new T.Scene(); cs.add(bake); cc.update(this.r, cs);
    bake.geometry.dispose(); bake.material.dispose();

    const dome = new T.Mesh(new T.SphereGeometry(400, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false,
      uniforms: { ...u, tCube: { value: this.cube.texture } },
      vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 d;uniform samplerCube tCube;uniform vec3 uSun,uSunCol,uA,uB,uC;uniform float uDisc;
      void main(){vec3 p=normalize(d);vec4 n=textureCube(tCube,vec3(-p.x,p.yz));
        float m=n.w,s=max(dot(p,uSun),0.);
        vec3 c=uA*.6;
        c+=uB*(n.x*.75+.12)*(.25+m*1.1);
        c+=uC*n.y*n.x*(.12+m*.95)*(.5+1.3*pow(s,2.));
        c*=1.-.72*n.z*smoothstep(.1,.8,m);
        c+=uSunCol*(pow(s,6.)*.05+pow(s,48.)*.16+pow(s,420.)*.7)*mix(.35,1.,uDisc);
        c+=uSunCol*uDisc*smoothstep(.99972,.99984,s)*46.;
        gl_FragColor=vec4(c,1.);}` }));
    dome.renderOrder = -10; this.scene.add(dome);

    const r = rng(5), N = 5200, pos = [], col = [];
    for (let i = 0; i < N; i++) {
      let z = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - z * z);
      const v = new T.Vector3(Math.cos(a) * s, z, Math.sin(a) * s);
      if (i % 5 < 3) v.addScaledVector(new T.Vector3(0.35, 0.86, 0.36), -v.dot(new T.Vector3(0.35, 0.86, 0.36)) * 0.8).normalize();
      pos.push(v.x * 390, v.y * 390, v.z * 390);
      const b = 0.22 + 5 * Math.pow(r(), 14), t = r();
      const c = new T.Color().setRGB(1, 0.72 + 0.25 * t, 0.5 + 0.6 * t).multiplyScalar(b); col.push(c.r, c.g, c.b);
    }
    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    this.stars = new T.Points(sg, new T.ShaderMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false,
      uniforms: { uS: { value: 1 } },
      vertexShader: `attribute vec3 color;varying vec3 c;uniform float uS;void main(){c=color;float l=max(c.r,.3);gl_PointSize=uS*(1.6+min(l,3.)*.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 c;void main(){vec2 p=gl_PointCoord*2.-1.;gl_FragColor=vec4(c*exp(-dot(p,p)*3.5),1.);}` }));
    this.stars.frustumCulled = false; this.stars.renderOrder = -9; this.scene.add(this.stars);

    yield 'Painting the planet';
    const tex = bakePlanet(this.r);
    const W = 1024, d = new Uint8Array(W * 4);
    for (let i = 0; i < W; i++) {
      const x = i / (W - 1), v = ringProfile(x), t = 0.5 + 0.5 * noise3(x * 14, 5, 5);
      d.set([205 + 40 * t, 178 + 44 * t, 146 + 56 * t, v * 255], i * 4);
    }
    const ring = new T.DataTexture(d, W, 1); ring.minFilter = ring.magFilter = T.LinearFilter; ring.needsUpdate = true;
    const ru = { ...u, tMap: { value: tex }, tRing: { value: ring } };
    const vs = `varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
    this.planet = new T.Mesh(new T.SphereGeometry(1, 128, 80), new T.ShaderMaterial({ uniforms: ru, vertexShader: vs,
      fragmentShader: `varying vec3 vP,vN;varying vec2 vU;uniform sampler2D tMap,tRing;uniform vec3 uSun,uSunCol,uCen,uRN;uniform float uRad,uTime;
      void main(){vec3 n=normalize(vN),v=normalize(-vP);
        float band=sin(vU.y*34.)*.5+sin(vU.y*81.)*.3,ph=uTime*.012,f1=fract(ph),f2=fract(ph+.5);
        vec3 c=mix(texture2D(tMap,vU+vec2(band*(f1-.5)*.03,0.)).rgb,texture2D(tMap,vU+vec2(band*(f2-.5)*.03,0.)).rgb,abs(f1*2.-1.));
        c=pow(c,vec3(1.7));
        float nl=dot(n,uSun),day=smoothstep(-.12,.55,nl);
        vec3 q=(vP-uCen)/uRad;float t=-dot(q,uRN)/dot(uSun,uRN),sh=1.;
        if(t>0.){float r=(length(q+uSun*t)-1.32)/1.35;if(r>0.&&r<1.)sh=1.-.82*texture2D(tRing,vec2(r,.5)).a;}
        float nv=max(dot(n,v),0.),rim=pow(1.-nv,3.2);
        vec3 lit=c*uSunCol*day*sh*2.3;
        lit*=mix(vec3(1.,.42,.2),vec3(1.),smoothstep(-.05,.4,nl));
        lit*=mix(1.,.45,rim);
        lit+=vec3(1.,.62,.4)*uSunCol*rim*smoothstep(-.25,.5,nl)*1.25;
        lit+=c*.012;
        gl_FragColor=vec4(lit,smoothstep(0.,.035,nv));}`, transparent: true }));
    this.planet.renderOrder = -5; this.scene.add(this.planet);
    this.atmo = new T.Mesh(new T.SphereGeometry(1.11, 96, 48), new T.ShaderMaterial({ uniforms: ru, vertexShader: vs, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      fragmentShader: `varying vec3 vP,vN;uniform vec3 uSun,uSunCol,uCen;uniform float uRad;
      void main(){vec3 d=normalize(vP);float b=dot(uCen,d);float h=length(uCen-d*b)/uRad;
        vec3 n=normalize(d*b-uCen);float k=exp(-max(h-1.,0.)*34.)*smoothstep(1.11,1.07,h);
        float s=smoothstep(-.35,.6,dot(n,uSun));
        gl_FragColor=vec4(vec3(1.,.55,.33)*uSunCol*k*s*.8,1.);}` }));
    this.atmo.renderOrder = -6; this.scene.add(this.atmo);
    this.ring = new T.Mesh(new T.RingGeometry(1.32, 2.67, 220, 1), new T.ShaderMaterial({ uniforms: ru, vertexShader: vs, side: T.DoubleSide, transparent: true, depthWrite: false,
      fragmentShader: `varying vec3 vP;uniform sampler2D tRing;uniform vec3 uSun,uSunCol,uCen;uniform float uRad;
      void main(){vec3 q=(vP-uCen)/uRad;vec4 t=texture2D(tRing,vec2((length(q)-1.32)/1.35,.5));
        float b=dot(q,uSun),e=length(q-uSun*b),sh=b<0.?smoothstep(.97,1.03,e):1.;
        float fs=pow(max(dot(normalize(vP),uSun),0.),5.);
        gl_FragColor=vec4(pow(t.rgb,vec3(2.))*uSunCol*(.42+1.7*fs)*(sh*.97+.03),t.a*.82);}` }));
    this.ring.renderOrder = -4; this.scene.add(this.ring);
    this.buildMoon(vs);
  }
  // The shattered moon: a sphere cut into cells that have started to come apart.
  buildMoon(vs) {
    const r = rng(77), cells = [];
    for (let i = 0; i < 26; i++) { const z = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - z * z); cells.push(new T.Vector3(Math.cos(a) * s, z, Math.sin(a) * s)); }
    const away = new T.Vector3(0.7, 0.25, 0.6).normalize();
    const g = new T.IcosahedronGeometry(1, 46), p = g.attributes.position, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), m = new T.Vector3();
    const nor = [], V = [a, b, c], out = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 3) {
      V.forEach((v, k) => v.fromBufferAttribute(p, i + k));
      m.copy(a).add(b).add(c).normalize();
      m.x += 0.12 * noise3(m.x * 6, m.y * 6, m.z * 6); m.y += 0.12 * noise3(m.y * 6, m.z * 6, 7);
      let best = 0, bd = -2;
      cells.forEach((q, k) => { const d = q.dot(m); if (d > bd) { bd = d; best = k; } });
      const q = cells[best], f = Math.max(0, q.dot(away)), push = 0.05 + 0.75 * f * f * f, sc = 0.94 - 0.1 * f;
      V.forEach((v, k) => {
        const h = 1 + 0.035 * fbm(v.x * 5, v.y * 5, v.z * 5, 4);
        nor.push(v.x, v.y, v.z);
        v.multiplyScalar(h).sub(q).multiplyScalar(sc).add(q).addScaledVector(q, push);
        v.toArray(out, (i + k) * 3);
      });
    }
    g.setAttribute('position', new T.BufferAttribute(out, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    this.moon = new T.Group();
    const body = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.u, vertexShader: vs.replace('varying vec2 vU;', 'varying vec2 vU;varying vec3 vO;').replace('vU=uv;', 'vU=uv;vO=position;'), side: T.DoubleSide,
      fragmentShader: `varying vec3 vP,vN,vO;uniform vec3 uSun,uSunCol;${NOISE_GLSL}
      void main(){vec3 n=normalize(vN);float d=length(vO);
        float h=fb(vO*7.,5);vec3 g=vec3(dFdx(h),dFdy(h),0.);
        float l=smoothstep(-.05,.9,dot(n,uSun)+(h-.5)*.7);
        vec3 c=mix(vec3(.16,.13,.12),vec3(.44,.38,.33),h)*uSunCol*l*.9;
        c+=vec3(1.,.26,.07)*(gl_FrontFacing?0.:.5);
        gl_FragColor=vec4(c+.004,1.);}` }));
    const core = new T.Mesh(new T.SphereGeometry(0.84, 40, 24), new T.ShaderMaterial({ uniforms: this.u, vertexShader: vs.replace('varying vec2 vU;', 'varying vec2 vU;varying vec3 vO;').replace('vU=uv;', 'vU=uv;vO=position;'),
      fragmentShader: `varying vec3 vO;uniform float uTime;${NOISE_GLSL}void main(){float n=fb(vO*5.+uTime*.03,4);gl_FragColor=vec4(mix(vec3(.9,.12,.02),vec3(3.,1.1,.35),smoothstep(.35,.7,n)),1.);}` }));
    const shape = makeShape(3), dg = new T.IcosahedronGeometry(1, 3), dp = dg.attributes.position;
    for (let i = 0; i < dp.count; i++) { a.fromBufferAttribute(dp, i); a.multiplyScalar(shape(a.x, a.y, a.z)); dp.setXYZ(i, a.x, a.y, a.z); }
    dg.computeVertexNormals();
    const n = 260, deb = new T.InstancedMesh(dg, new T.ShaderMaterial({ uniforms: this.u,
      vertexShader: `varying vec3 vN;void main(){vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 vN;uniform vec3 uSun,uSunCol;void main(){gl_FragColor=vec4(vec3(.34,.29,.25)*uSunCol*smoothstep(-.05,.9,dot(normalize(vN),uSun))*.9+.004,1.);}` }), n);
    const M = new T.Matrix4(), Q = new T.Quaternion();
    for (let i = 0; i < n; i++) {
      const t = Math.pow(r(), 1.5), spread = 0.3 + t * 1.1;
      a.copy(away).multiplyScalar(0.9 + t * 4.2).add(b.set(r() - 0.5, (r() - 0.5) * 0.55, r() - 0.5).multiplyScalar(spread * 2));
      const s = 0.012 + 0.1 * Math.pow(r(), 5);
      Q.setFromEuler(new T.Euler(r() * 6, r() * 6, 0)); M.compose(a, Q, c.setScalar(s)); deb.setMatrixAt(i, M);
    }
    deb.frustumCulled = false;
    this.moon.add(body, core, deb); this.moon.renderOrder = -3; this.scene.add(this.moon);
  }
  // Blend the whole look between two sectors.
  setLook(a, b, t) {
    const C = (o, x, y) => o.setHex(x).lerp(tmpC.setHex(y), t), u = this.u;
    C(u.uA.value, a.sky[0], b.sky[0]); C(u.uB.value, a.sky[1], b.sky[1]); C(u.uC.value, a.sky[2], b.sky[2]);
    C(u.uSunCol.value, a.sunCol, b.sunCol);
    u.uSun.value.fromArray(a.sun).normalize().lerp(tmpV.fromArray(b.sun).normalize(), t).normalize();
    this.look = [a, b, t];
  }
  update(cam, angDeg, time, height) {
    const u = this.u; u.uTime.value = time;
    this.cam.quaternion.copy(cam.quaternion); this.cam.fov = cam.fov; this.cam.aspect = cam.aspect; this.cam.updateProjectionMatrix();
    const D = 120, R = D * Math.sin(angDeg * Math.PI / 180);
    u.uRad.value = R; u.uCen.value.set(0.56 + angDeg * 0.006, -0.13 - angDeg * 0.0035, -0.83).normalize().multiplyScalar(D);
    for (const m of [this.planet, this.atmo, this.ring]) { m.position.copy(u.uCen.value); m.scale.setScalar(R); }
    this.planet.quaternion.setFromUnitVectors(tmpV.set(0, 1, 0), u.uRN.value);
    this.planet.rotateY(time * 0.004 + 1);
    this.ring.quaternion.setFromUnitVectors(tmpV.set(0, 0, 1), u.uRN.value);
    this.moon.position.set(-0.13, 0.3, -1).normalize().multiplyScalar(100);
    this.moon.scale.setScalar(4.2 + angDeg * 0.13);
    this.moon.rotation.set(0.2, 0.5 + time * 0.003, 0.1);
    this.stars.material.uniforms.uS.value = Math.max(1, height / 900);
  }
}
const tmpC = new T.Color(), tmpV = new T.Vector3();
