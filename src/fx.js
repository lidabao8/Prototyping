import * as T from 'three';
import { HAZE_U } from './field.js';
const V = () => new T.Vector3(), t0 = V(), t1 = V();

export class Fx {
  constructor(scene, env) {
    const N = this.N = 1800; this.i = 0; this.P = Array.from({ length: N }, () => ({ l: 0 }));
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position);
    this.aP = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.aV = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); this.aC = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
    g.setAttribute('iP', this.aP); g.setAttribute('iV', this.aV); g.setAttribute('iC', this.aC);
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 iP,iC;attribute vec3 iV;varying vec2 v;varying vec4 c;void main(){v=position.xy*2.;c=iC;vec4 p=viewMatrix*vec4(iP.xyz,1.);vec3 s=(viewMatrix*vec4(iV,0.)).xyz;
        float l=length(s.xy);vec2 d=l>1e-4?s.xy/l:vec2(0.,1.);p.xyz+=s*position.y;p.xy+=(d*position.y+vec2(d.y,-d.x)*position.x)*iP.w;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;varying vec4 c;void main(){float a=max(0.,1.-dot(v,v));a*=a;gl_FragColor=vec4(c.rgb*a,a*c.a);}` }));
    this.m.frustumCulled = false; this.m.renderOrder = 5; scene.add(this.m);

    // Speed dust: short quads that wrap around the camera and stretch along the velocity
    const D = this.D = 520, dg = new T.InstancedBufferGeometry(); dg.index = q.index; dg.setAttribute('position', q.attributes.position);
    const s = new Float32Array(D * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random(); dg.setAttribute('s', new T.InstancedBufferAttribute(s, 4)); this.dg = dg;
    this.du = { cam: { value: V() }, vel: { value: V() }, amt: { value: 1 }, ...env };
    this.dust = new T.Mesh(dg, new T.ShaderMaterial({ uniforms: this.du, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 s;uniform vec3 cam,vel;varying vec2 v;varying float a;varying vec3 w;void main(){v=position.xy*2.;const float B=150.;vec3 p=cam+(fract(s.xyz-cam/B)-.5)*B;
        vec3 d=normalize(vel+vec3(0.,0.,-.001)),e=p-cam;vec3 r=normalize(cross(d,e));float L=length(e);p+=d*position.y*(.12+length(vel)*.032)+r*position.x*(.035+.05*s.w)*(1.+L*.012);
        a=smoothstep(75.,30.,L)*smoothstep(3.,14.,L)*(.25+s.w);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 v;varying float a;varying vec3 w;uniform float amt;${HAZE_U}void main(){float s=max(dot(normalize(w-cameraPosition),uSunD),0.);float k=(1.-v.x*v.x)*(1.-v.y*v.y);gl_FragColor=vec4((uDust*2.+.1)*(.35+2.2*pow(s,4.))*k*a*amt*.55,1.);}` }));
    this.dust.frustumCulled = false; this.dust.renderOrder = 4; scene.add(this.dust);

    // Lit dust clouds
    const K = 34, cg = new T.InstancedBufferGeometry(); cg.index = q.index; cg.setAttribute('position', q.attributes.position);
    const k = new Float32Array(K * 4); for (let i = 0; i < k.length; i++) k[i] = Math.random(); cg.setAttribute('s', new T.InstancedBufferAttribute(k, 4));
    this.cu = { cam: { value: V() }, uT: { value: 0 }, amt: { value: 1 }, ...env };
    this.cloud = new T.Mesh(cg, new T.ShaderMaterial({ uniforms: this.cu, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 s;uniform vec3 cam;uniform float uT;varying vec2 v,q;varying float a;varying vec3 w;void main(){q=position.xy*2.;const float B=900.;vec3 p=cam+(fract(s.xyz-cam/B)-.5)*B;float L=length(p-cam);
        float r=s.w*6.28+uT*.02*(s.w-.5);v=mat2(cos(r),-sin(r),sin(r),cos(r))*q+s.xy*9.;a=smoothstep(60.,190.,L)*smoothstep(450.,300.,L);w=p;vec4 m=viewMatrix*vec4(p,1.);m.xy+=position.xy*(150.+170.*s.w);gl_Position=projectionMatrix*m;}`,
      fragmentShader: `varying vec2 v,q;varying float a;varying vec3 w;uniform float amt;${HAZE_U}
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
        void main(){float r=dot(q,q);if(r>1.)discard;float d=n(v*1.7)*.5+n(v*3.7)*.3+n(v*8.1)*.2;d=smoothstep(.32,.85,d)*(1.-r)*(1.-r);
        float s=max(dot(normalize(w-cameraPosition),uSunD),0.);vec3 c=uDust*(.16+1.1*pow(s,5.)+.3*s*s);gl_FragColor=vec4(c,d*a*amt*.5);}` }));
    this.cloud.frustumCulled = false; this.cloud.renderOrder = 3; scene.add(this.cloud);
  }
  emit(p, v, life, size, col, o = {}) {
    const k = this.P[this.i = (this.i + 1) % this.N]; k.p = (k.p || V()).copy(p); k.v = (k.v || V()).copy(v); k.l = k.L = life; k.s = size; k.c = col; k.a = o.a ?? 0; k.g = o.grow ?? 0; k.st = o.stretch ?? 0.03; k.d = o.drag ?? 0.8; k.b = o.near;
  }
  sparks(p, n, base, count, power, col = [6, 2.4, 0.7]) {
    for (let i = 0; i < count; i++) {
      t0.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(power * (0.3 + Math.random())); if (t0.dot(n) < 0) t0.addScaledVector(n, -1.6 * t0.dot(n));
      this.emit(p, t0.add(base), 0.25 + Math.random() * 0.7, 0.07 + Math.random() * 0.09, col, { stretch: 0.018 });
    }
  }
  dustPuff(p, n, base, count, size, col = [0.2, 0.16, 0.13]) {
    for (let i = 0; i < count; i++) { t0.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(14).addScaledVector(n, 6).add(base); this.emit(p, t0, 0.7 + Math.random() * 0.9, size * (0.4 + Math.random()), col, { a: 0.55, grow: size * 1.8, stretch: 0, drag: 1.4 }); }
  }
  collect(p, base, n, col = [0.4, 4, 2.6]) { for (let i = 0; i < n; i++) { t0.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(8 + Math.random() * 14).add(base); this.emit(p, t0, 0.3 + Math.random() * 0.35, 0.16, col, { stretch: 0.012, drag: 0.2 }); } }
  explode(p, base) {
    const n = t1.set(0, 0, 1).clone();
    for (let i = 0; i < 26; i++) { t0.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(6 + Math.random() * 20).add(base); this.emit(p, t0, 0.5 + Math.random() * 0.8, 1.6 + Math.random() * 2.6, [0.95, 0.27, 0.06], { a: 0.45, grow: 5, stretch: 0, drag: 2 }); }
    this.dustPuff(p, n.set(0, 0, 0), base, 30, 5, [0.09, 0.07, 0.07]); this.sparks(p, n, base, 220, 55); this.sparks(p, n, base, 60, 90, [2, 4, 7]);
    this.emit(p, base, 0.22, 13, [5, 2.6, 1.2], { stretch: 0, grow: 20 });
  }
  update(dt, cam, vel, time) {
    let n = 0;
    for (const k of this.P) {
      if (k.l <= 0) continue; k.l -= dt; if (k.l <= 0) continue;
      k.p.addScaledVector(k.v, dt); if (k.b && this.bounce) this.bounce(k, 0.06, k.b, dt, 0.55); const f = k.l / k.L; k.s += k.g * dt * f;
      this.aP.setXYZW(n, k.p.x, k.p.y, k.p.z, k.s); t0.copy(k.v).sub(vel).multiplyScalar(k.st); if (t0.length() > 6) t0.setLength(6); this.aV.setXYZ(n, t0.x, t0.y, t0.z); this.aC.setXYZW(n, k.c[0] * f, k.c[1] * f, k.c[2] * f, k.a * f); n++;
    }
    this.m.geometry.instanceCount = n; this.aP.needsUpdate = this.aV.needsUpdate = this.aC.needsUpdate = true;
    this.du.cam.value.copy(cam); this.du.vel.value.copy(vel); this.cu.cam.value.copy(cam); this.cu.uT.value = time;
  }
}
