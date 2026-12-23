// Image pipeline: scene (HDR, depth) -> contact shadows -> focus blur -> bloom -> color grade.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const common = `varying vec2 v; uniform sampler2D tD; uniform vec2 px; uniform mat4 pi; uniform float near, far;
float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
vec3 pos(vec2 u){ float d=texture2D(tD,u).x; vec4 p=pi*vec4(u*2.-1.,d*2.-1.,1.); return p.xyz/p.w; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
const mat = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: common + f, depthTest: false, depthWrite: false });

export class Post {
  constructor(r) {
    this.r = r; const T = { type: THREE.HalfFloatType, depthBuffer: false };
    this.scene = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.scene.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.mix = new THREE.WebGLRenderTarget(4, 4, T);
    const base = () => ({ tD: { value: this.scene.depthTexture }, px: { value: new THREE.Vector2() }, pi: { value: new THREE.Matrix4() }, near: { value: 1 }, far: { value: 1 } });
    this.mAO = mat(base(), `void main(){
      vec3 p=pos(v); if(-p.z>far*.6){ gl_FragColor=vec4(1.); return; }
      vec3 n=normalize(cross(dFdx(p),dFdy(p))); float a=ign(gl_FragCoord.xy)*6.283, o=0.; float R=.9;
      for(int i=0;i<12;i++){ float q=(float(i)+.5)/12.; a+=2.399963; vec2 u=v+vec2(cos(a)*px.y/px.x*0.+cos(a),sin(a)*px.y/px.x)*sqrt(q)*R*.9/-p.z;
        vec3 d=pos(u)-p; float l=length(d); o+=max(0.,dot(n,d)/(l+1e-4)-.12)*smoothstep(R*1.6,0.,l); }
      gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.); }`);
    this.mMix = mat({ ...base(), tC: { value: this.scene.texture }, tA: { value: this.ao.texture }, focus: { value: 20 }, amount: { value: 1 } }, `
      uniform sampler2D tC,tA; uniform float focus,amount;
      float coc(float z){ return clamp((abs(z-focus)-focus*.2)/focus*1.5,0.,1.)*amount; }
      vec3 shade(vec2 u){ return texture2D(tC,u).rgb; }
      void main(){ float z=lin(texture2D(tD,v).x), ao=0., w=0.;
        for(int x=-2;x<=1;x++)for(int y=-2;y<=1;y++){ vec2 u=v+(vec2(x,y)+.5)*px*2.; float k=max(.001,1.-abs(lin(texture2D(tD,u).x)-z)*2.); ao+=texture2D(tA,u).r*k; w+=k; }
        ao/=w; float c=coc(z); vec3 s=shade(v); float t=1.;
        if(amount>0.){ float a=ign(gl_FragCoord.xy)*6.283; for(int i=0;i<26;i++){ a+=2.399963; float r=sqrt((float(i)+.5)/26.)*.011; vec2 u=v+vec2(cos(a)*px.x/px.y,sin(a))*r;
          float zz=lin(texture2D(tD,u).x), cc=coc(zz); if(zz>z+.5) cc=min(cc,c); float k=smoothstep(r-.002,r+.001,cc*.011); s+=min(shade(u),vec3(6.))*k; t+=k; } }
        gl_FragColor=vec4(s/t*mix(vec3(.10,.09,.16),vec3(1.),ao),1.); }`);
    this.mOut = mat({ tC: { value: this.mix.texture }, px: { value: new THREE.Vector2() }, hurt: { value: 0 }, time: { value: 0 } }, `
      uniform sampler2D tC; uniform float hurt,time;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec3 c=texture2D(tC,v).rgb; c=aces(c*.86); c=pow(c,vec3(1./2.2));
        float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.12); c+=mix(vec3(.018,.0,.03),vec3(.02,.012,-.012),l)*(1.-l);
        vec2 q=v-.5; float e=dot(q,q); c*=1.-e*.62; c=mix(c,vec3(.75,.08,.06),hurt*smoothstep(.12,.5,e));
        c+=(ign(gl_FragCoord.xy+fract(time)*60.)-.5)/160.; gl_FragColor=vec4(c,1.); }`);
    this.quad = new FullScreenQuad(); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.55, 1.05);
    this.level = 2;
  }
  resize(w, h) {
    this.scene.setSize(w, h); this.mix.setSize(w, h); this.ao.setSize(w >> 1, h >> 1); this.bloom.setSize(w, h);
    for (const m of [this.mAO, this.mMix, this.mOut]) m.uniforms.px.value.set(1 / w, 1 / h);
  }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.quad.render(this.r); }
  render(scene, cam, focus, time) {
    const r = this.r; r.setRenderTarget(this.scene); r.clear(); r.render(scene, cam);
    for (const m of [this.mAO, this.mMix]) { m.uniforms.pi.value.copy(cam.projectionMatrixInverse); m.uniforms.near.value = cam.near; m.uniforms.far.value = cam.far; }
    if (this.level > 0) this.pass(this.mAO, this.ao); else { r.setRenderTarget(this.ao); r.setClearColor(0xffffff, 1); r.clear(); r.setClearColor(0, 1); }
    this.mMix.uniforms.focus.value = focus; this.mMix.uniforms.amount.value = this.level > 1 ? 1 : 0;
    this.pass(this.mMix, this.mix);
    this.bloom.render(r, null, this.mix, 0, false);
    this.mOut.uniforms.time.value = time; this.pass(this.mOut, null);
  }
}
