// HDR pipeline: 4x MSAA scene -> half-size occlusion and light shafts -> bloom -> lens, grade, helmet.
import * as THREE from 'three';
const V = 'precision highp float; in vec3 position; out vec2 uv; void main(){ uv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const H = 'precision highp float; precision highp int; in vec2 uv; out vec4 o;\n';
const pass = (fs, uniforms, extra = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V, fragmentShader: H + fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });

export const OCC = 24; // side of the interior volume texture
export class Post {
  constructor(r) {
    this.r = r; this.scene = new THREE.Scene(); this.cam = new THREE.Camera();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.scene.add(this.q);
    const f = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    const depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture });
    this.a = new THREE.WebGLRenderTarget(4, 4, { ...f, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.b = this.a.clone();
    this.N = 6; this.mips = Array.from({ length: this.N }, () => new THREE.WebGLRenderTarget(4, 4, f));
    this.ups = Array.from({ length: this.N - 1 }, () => new THREE.WebGLRenderTarget(4, 4, f));
    this.occ = new THREE.Data3DTexture(new Uint8Array(OCC ** 3), OCC, OCC, OCC); this.occ.format = THREE.RedFormat; this.occ.unpackAlignment = 1; this.occ.needsUpdate = true;
    const S = this.shared = { uInvP: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2() }, uT: { value: 0 } };
    this.ao = pass(/* glsl */`
      precision highp sampler2DShadow; precision highp sampler3D;
      uniform sampler2D tD; uniform mat4 uInvP,uP,uCam,uShM; uniform vec2 uRes; uniform float uT,uAO,uVol,uCell; uniform sampler2DShadow tSh; uniform sampler3D tOcc; uniform vec3 uSunV; uniform float uSunI;
      vec3 vp(vec2 u){ float d=texture(tD,u).r; vec4 p=uInvP*vec4(u*2.-1.,d*2.-1.,1.); return p.xyz/p.w; }
      float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      void main(){
        float d=texture(tD,uv).r; vec3 p=vp(uv); vec2 px=1./uRes;
        float ao=1.; float noise=ign(gl_FragCoord.xy);
        if(d<.99999&&uAO>0.){
          vec3 r=vp(uv+vec2(px.x,0.))-p, l=p-vp(uv-vec2(px.x,0.)), t=vp(uv+vec2(0.,px.y))-p, bt=p-vp(uv-vec2(0.,px.y));
          vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l, abs(t.z)<abs(bt.z)?t:bt));
          float R=clamp(-p.z*.22,.05,.62), sc=.5*uP[1][1]*R/-p.z, s=0.;
          float ph=noise*6.2831853;
          for(int i=0;i<12;i++){ float fi=(float(i)+.5)/12., a=ph+float(i)*2.39996; vec2 u=uv+vec2(cos(a)*uRes.y/uRes.x,sin(a))*sqrt(fi)*sc;
            vec3 v=vp(u)-p; float dd=dot(v,v), k=max(dot(v,n)-.012*-p.z*.25-.004,0.); float fo=max(1.-dd/(R*R),0.); s+=k/(sqrt(dd)+.02)*fo; }
          ao=clamp(1.-s*.235*uAO,0.,1.); ao*=ao;
        }
        // Dust in cabin air catches sunlight. There is no dust in vacuum, so only sample inside.
        float vol=0.;
        if(uVol>0.&&uSunI>.001){
          vec3 w0=uCam[3].xyz, w1=(uCam*vec4(p,1.)).xyz; vec3 dir=w1-w0; float L=min(length(dir),13.); dir=normalize(dir);
          float st=L/16.; 
          for(int i=0;i<16;i++){ vec3 w=w0+dir*st*(float(i)+noise); ivec3 c=ivec3(floor(w/uCell+.5))+${OCC / 2};
            if(texelFetch(tOcc,c,0).r<.5) continue;
            vec4 s=uShM*vec4(w,1.); s.xyz/=s.w; vol+=texture(tSh,vec3(s.xy,s.z-.0008))*st; }
          float g=dot(dir,uSunV); vol*=uSunI*(.35+1.6*pow(max(g,0.),6.)+.35*g*g);
        }
        o=vec4(ao,vol*uVol,min(-p.z,500.),1.);
      }`, { ...S, tD: { value: depthTexture }, tSh: { value: null }, uShM: { value: new THREE.Matrix4() }, tOcc: { value: this.occ }, uSunV: { value: new THREE.Vector3() }, uSunI: { value: 0 }, uAO: { value: 1 }, uVol: { value: 1 }, uCell: { value: 4.4 } });
    this.blur = pass(`uniform sampler2D t; uniform vec2 uD; void main(){ vec4 c=texture(t,uv); vec2 s=c.rg; float w=1.;
      for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture(t,uv+uD*float(i)); float k=exp(-abs(q.b-c.b)/(c.b*.02+.02))*exp(-float(i*i)*.09); s+=q.rg*k; w+=k; } o=vec4(s/w,c.b,1.); }`, { t: { value: null }, uD: { value: new THREE.Vector2() } });
    this.down = pass(`uniform sampler2D t; uniform vec2 uD; uniform float uFirst; vec3 s(float x,float y){ vec3 c=min(texture(t,uv+uD*vec2(x,y)).rgb,vec3(60.)); if(!(c.r+c.g+c.b>=0.)) c=vec3(0.); return c; }
      float k(vec3 c){ return uFirst>.5?1./(1.+max(c.r,max(c.g,c.b))*.25):1.; }
      void main(){ vec3 a=s(-1.,-1.),b=s(1.,-1.),c=s(-1.,1.),d=s(1.,1.),e=s(0.,0.),f=s(-2.,0.),g=s(2.,0.),h=s(0.,-2.),i=s(0.,2.);
      float wa=k(a)*.16,wb=k(b)*.16,wc=k(c)*.16,wd=k(d)*.16,we=k(e)*.16,wf=k(f)*.05,wg=k(g)*.05,wh=k(h)*.05,wi=k(i)*.05;
      o=vec4((a*wa+b*wb+c*wc+d*wd+e*we+f*wf+g*wg+h*wh+i*wi)/(wa+wb+wc+wd+we+wf+wg+wh+wi),1.); }`, { t: { value: null }, uD: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
    this.up = pass(`uniform sampler2D t,t2; uniform vec2 uD; uniform float uW; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c+=texture(t,uv+vec2(x,y)*uD).rgb*float((2-abs(x))*(2-abs(y))); o=vec4(texture(t2,uv).rgb+c/16.*uW,1.); }`, { t: { value: null }, t2: { value: null }, uD: { value: new THREE.Vector2() }, uW: { value: 1 } });
    this.fin = pass(/* glsl */`
      uniform sampler2D t,tB,tA,tD; uniform vec2 uRes; uniform float uT,uExp,uBloom,uVis,uFrost,uHurt,uFade,uAsp,uBlack,uCrack,uCO2,uFlare,uRad,uGrain,uGam,uFid; uniform vec4 uLook; uniform vec3 uSunS,uVolC,uTint;
      float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      float fb(vec2 p){ return n(p)*.5+n(p*2.1+3.)*.25+n(p*4.3+7.)*.15+n(p*9.1)*.1; }
      vec3 agx(vec3 v){ // AgX base with a mild punch
        v=mat3(.8424790622530940,.0423282422610123,.0423756549057051,.0784335999999992,.8784686364697720,.0784336,.0792237451477643,.0791661274605434,.8791429737931040)*v;
        v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.); vec3 a=v*v,b=a*a;
        v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
        float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.16)); v=l+(v-l)*1.24;
        v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;
        return pow(clamp(v,0.,1.),vec3(1.)); }
      vec4 aov(vec2 u){ // depth-aware upsample
        vec2 s=1./vec2(textureSize(tA,0)); vec2 f=u/s-.5, b=floor(f); f-=b; float d=texture(tD,u).r; vec4 a=vec4(0.); float w=0.; float ref=-1.;
        vec4 c=texture(tA,u); ref=c.b;
        for(int i=0;i<4;i++){ vec2 k=vec2(i&1,i>>1); vec4 q=texture(tA,(b+k+.5)*s); float g=mix(1.-f.x,f.x,k.x)*mix(1.-f.y,f.y,k.y)*exp(-abs(q.b-ref)/(ref*.05+.02))+1e-4; a+=q*g; w+=g; } return a/w; }
      void main(){
        vec2 c=uv-.5; float r2=dot(c*vec2(uAsp,1.),c*vec2(uAsp,1.));
        vec2 u=uv-c*(.25*(uAsp*uAsp+1.)-r2)*uVis*.05;                         // visor bends light near the edge
        float ice=0.; vec2 off=vec2(0.);
        if(uFrost>.001){ float e=length(c*vec2(uAsp*.62,1.))*1.55; float f=fb(uv*vec2(uAsp,1.)*9.)+.35*fb(uv*vec2(uAsp,1.)*34.); ice=smoothstep(1.05-uFrost*.75,1.35-uFrost*.45,e+f*.55); off=(vec2(n(uv*90.),n(uv*90.+9.))-.5)*ice*.022; u+=off; }
        float ca=(.0004+uVis*.0004+uCO2*.006)*r2*2.2; vec2 cd=c*ca*2.;
        vec3 s=vec3(texture(t,u+cd).r,texture(t,u).g,texture(t,u-cd).b);
        if(uCO2>.01){ float w=uCO2*.006; s=mix(s,.5*(texture(t,u+vec2(sin(uT*1.3),cos(uT))*w).rgb+texture(t,u-vec2(cos(uT*.9),sin(uT*1.1))*w).rgb),.7); }
        vec4 a=aov(u); float lum=dot(s,vec3(.3,.6,.1));
        s*=mix(mix(vec3(.05,.045,.05),vec3(1.),a.r),vec3(1.),smoothstep(1.2,5.,lum*uExp));
        s+=a.g*uVolC;
        vec3 bl=texture(tB,u).rgb/6.; s=mix(s,bl,uBloom)+bl*uVis*.012;
        // lens and visor ghosts from the Sun
        if(uFlare>.001){ vec2 sp=uSunS.xy; vec2 v=(uv-sp)*vec2(uAsp,1.); float d=length(v); vec3 f=vec3(0.);
          f+=vec3(1.,.9,.75)*.5*exp(-d*7.); f+=vec3(.55,.7,1.)*exp(-abs(v.y)*190.)*exp(-abs(v.x)*2.6)*.5;
          for(int i=0;i<5;i++){ float k=float(i)*.42-.5; if(i==0) k=1.65; vec2 g=(uv-(.5+(.5-sp)*k))*vec2(uAsp,1.); float R=.028+.03*h(vec2(float(i),3.)); float q=max(abs(g.x)*.866+abs(g.y)*.5,abs(g.y));
            f+=mix(vec3(.3,.5,1.),vec3(1.,.55,.25),h(vec2(float(i),1.)))*smoothstep(R,R*.86,q)*(.25+.75*smoothstep(R*.2,R,q))*.055; }
          s+=f*uFlare/uExp*.55; }
        s*=uTint;
        s*=uExp*mix(1.,1.-r2*.62,1.);
        s=mix(s,vec3(.62,.72,.8)*(.35+.4*n(uv*140.)),ice*.55);
        vec3 k=agx(s);
        k=mix(k,k*k*(3.-2.*k),.22); 
        float ed=smoothstep(.25,.95,length(c)*1.35);
        k=mix(k,vec3(dot(k,vec3(.3,.6,.1)))*vec3(1.,.42,.36),uHurt*ed*.85);
        k=mix(k,vec3(dot(k,vec3(.3,.6,.1))),uRad*.5);                     // radiation sickness drains the color
        k*=1.-uFade*smoothstep(.05,.75,length(c)+uFade*.45);
        if(uVis>.001){ // helmet rim
          vec2 q=c*vec2(uAsp,1.)/vec2(.93*max(uAsp/1.78,.75),.60); float e=pow(pow(abs(q.x),3.4)+pow(abs(q.y+.02),3.4),1./3.4); float y=(1.-uVis)*1.;
          float rim=smoothstep(.985+y,1.06+y,e); float lip=smoothstep(.95+y,.99+y,e)*(1.-rim);
          k=mix(k,vec3(.012,.013,.015),rim); k+=lip*vec3(.05,.06,.075)*(.6+.4*c.y); }
        k=pow(max(k,0.),vec3(uGam));
        if(uLook.x!=1.||uLook.y!=0.||uLook.z!=0.){ float g=dot(k,vec3(.3,.59,.11)); k=mix(vec3(g),k,uLook.x); k=mix(k,k*k*(3.-2.*k),max(uLook.y,0.)); k=mix(k,k*.86+.055,max(-uLook.y,0.)); k*=1.+uLook.z*vec3(.10,.01,-.13); } // film: color, contrast, warmth
        if(uFid>.5){ vec2 q=(uv-.5)*vec2(uAsp,1.)*5.,z=abs(q-clamp(floor(q+.5),-2.,2.)); float w=5./uRes.y*1.1; if(min(z.x,z.y)<w&&max(z.x,z.y)<.075) k*=.12; } // the crosses of a survey camera
        k*=1.-uBlack;
        k+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*(.022*uGrain+uLook.w+uRad*.05)*(1.-k*.6);
        o=vec4(k,1.);
      }`, { ...S, t: { value: null }, tB: { value: null }, tA: { value: null }, tD: { value: depthTexture }, uExp: { value: 1 }, uBloom: { value: .07 }, uVis: { value: 0 }, uFrost: { value: 0 }, uHurt: { value: 0 }, uFade: { value: 0 }, uAsp: { value: 1 }, uBlack: { value: 0 }, uCrack: { value: 0 }, uCO2: { value: 0 }, uFlare: { value: 0 }, uRad: { value: 0 }, uGrain: { value: 1 }, uGam: { value: 1 }, uFid: { value: 0 }, uLook: { value: { x: 1, y: 0, z: 0, w: 0, set(x, y, z, w) { Object.assign(this, { x, y, z, w }); } } }, uSunS: { value: new THREE.Vector3() }, uVolC: { value: new THREE.Color(1, .93, .82) }, uTint: { value: new THREE.Color(1, 1, 1) } });
    this.f = this.fin.uniforms; this.quality = 2;
  }
  setQuality(q, aa = q > 0) { this.quality = q; this.main.samples = aa ? 4 : 0; this.main.dispose(); }
  resize(w, h) {
    w = Math.max(8, w | 0); h = Math.max(8, h | 0); if (this.w === w && this.h === h) return; this.w = w; this.h = h;
    this.main.setSize(w, h); const k = this.quality > 1 ? 2 : 3; this.a.setSize(w / k | 0, h / k | 0); this.b.setSize(w / k | 0, h / k | 0);
    let x = w, y = h; this.mips.forEach((m, i) => { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); m.setSize(x, y); this.ups[i]?.setSize(x, y); });
  }
  run(mat, to) { this.q.material = mat; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  render(scene, cam, sun, t) {
    const r = this.r; r.setRenderTarget(this.main); r.clear(); r.render(scene, cam);
    const S = this.shared; S.uInvP.value.copy(cam.projectionMatrixInverse); S.uP.value.copy(cam.projectionMatrix); S.uCam.value.copy(cam.matrixWorld); S.uRes.value.set(this.w, this.h); S.uT.value = t % 1000;
    const A = this.ao.uniforms, sm = sun.shadow.map; A.tSh.value = sm ? sm.depthTexture : null; A.uShM.value.copy(sun.shadow.matrix); const O = this.opt || {}; A.uVol.value = (O.shafts ?? this.quality > 0) && sm ? this.volume ?? 1 : 0; A.uAO.value = (O.ao ?? this.quality > 0) ? 1 : 0; this.f.uBloom.value = .07 * (O.bloom ?? 1);
    this.run(this.ao, this.a);
    const B = this.blur.uniforms; B.t.value = this.a.texture; B.uD.value.set(1 / this.a.width, 0); this.run(this.blur, this.b);
    B.t.value = this.b.texture; B.uD.value.set(0, 1 / this.a.height); this.run(this.blur, this.a);
    let src = this.main; const D = this.down.uniforms;
    this.mips.forEach((m, i) => { D.t.value = src.texture; D.uD.value.set(1 / src.width, 1 / src.height); D.uFirst.value = i ? 0 : 1; this.run(this.down, m); src = m; });
    const U = this.up.uniforms; for (let i = this.N - 2; i >= 0; i--) { U.t.value = src.texture; U.t2.value = this.mips[i].texture; U.uD.value.set(1 / src.width, 1 / src.height); U.uW.value = 1; this.run(this.up, this.ups[i]); src = this.ups[i]; }
    const F = this.f; F.t.value = this.lens ? this.blurFar(cam) : this.main.texture; F.tB.value = src.texture; F.tA.value = this.lens ? this.lx.one : this.a.texture; F.uAsp.value = this.w / this.h;
    this.run(this.fin, null);
  }
}
