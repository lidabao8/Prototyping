import * as T from 'three';
// HDR pipeline: sky -> scene (MSAA) -> bloom chain -> light shafts -> final grade.
const VS = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat = (fragmentShader, uniforms, extra) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });

export class Post {
  constructor(renderer) {
    this.r = renderer; this.levels = 6; this.samples = 4;
    this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.scene.add(this.q);
    this.down = mat(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float first;
      vec3 s(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(60.));
        if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.7,l);c/=1.+l*.06;}return c;}
      void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125
        +(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;gl_FragColor=vec4(c,1.);}`,
      { t: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } });
    this.up = mat(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float k;
      void main(){vec3 c=texture2D(t,v).rgb*4.;
        c+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.;
        c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;
        gl_FragColor=vec4(c/16.*k,1.);}`, { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 0.8 } }, { blending: T.AdditiveBlending, transparent: true });
    this.rays = mat(`varying vec2 v;uniform sampler2D t;uniform vec2 sun;uniform float asp,amt;
      void main(){vec3 c=vec3(0.);vec2 d=(sun-v)/26.*.92,p=v;float w=1.;
        float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5);p+=d*j;
        for(int i=0;i<26;i++){vec2 q=(p-sun)*vec2(asp,1.);vec3 s=min(texture2D(t,p).rgb,vec3(4.));c+=s*w*exp(-dot(q,q)*11.);w*=.955;p+=d;}
        gl_FragColor=vec4(c/26.*amt,1.);}`, { t: { value: null }, sun: { value: new T.Vector2() }, asp: { value: 1 }, amt: { value: 1 } });
    const U = this.u = {
      tScene: { value: null }, tBloom: { value: null }, tRays: { value: null }, tLow: { value: null },
      bloom: { value: 1 }, rays: { value: 1 }, blur: { value: 0 }, cen: { value: new T.Vector2(0.5, 0.5) }, ca: { value: 0 }, caHit: { value: 0 },
      grain: { value: 1 }, vig: { value: 1 }, expo: { value: 1 }, gam: { value: 1 }, sun: { value: new T.Vector3() }, asp: { value: 1 }, time: { value: 0 },
      shock: { value: new T.Vector4(0, 0, 0, 0) }, dmg: { value: 0 }, fade: { value: 0 }, dim: { value: 0 }, flash: { value: 0 }, flare: { value: 1 }, tint: { value: new T.Color(1, 1, 1) }, contrast: { value: 0 },
    };
    this.final = mat(`varying vec2 v;uniform sampler2D tScene,tBloom,tRays,tLow;uniform float bloom,rays,blur,ca,caHit,grain,vig,expo,gam,asp,time,dmg,fade,dim,flash,flare,contrast;
      uniform vec2 cen;uniform vec3 sun,tint;uniform vec4 shock;
      vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);
        const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
        c=A*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(B*c,0.,1.);}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec2 p=v,asv=vec2(asp,1.);
        if(shock.w>.001){vec2 d=(v-shock.xy)*asv;float l=length(d),k=exp(-pow((l-shock.z)*9.,2.));p-=normalize(d+1e-5)/asv*k*shock.w*.05;}
        vec2 e=p-cen;float r2=dot((v-.5)*asv,(v-.5)*asv);
        vec3 c;float cc=(ca*.0035+caHit*.02)*(.2+r2);
        if(blur>.003){c=vec3(0.);float amt=blur*smoothstep(.12,.75,length(e*asv)),j=h(gl_FragCoord.xy+time);
          for(int i=0;i<9;i++){float f=1.-amt*(float(i)+j)/9.;vec2 s=cen+e*f;c.r+=texture2D(tScene,s+(v-.5)*cc).r;c.g+=texture2D(tScene,s).g;c.b+=texture2D(tScene,s-(v-.5)*cc).b;}c/=9.;}
        else{c=vec3(texture2D(tScene,p+(v-.5)*cc).r,texture2D(tScene,p).g,texture2D(tScene,p-(v-.5)*cc).b);}
        c+=texture2D(tBloom,p).rgb*bloom*.16;c+=texture2D(tRays,p).rgb*rays;
        if(sun.z>0.&&flare>0.){vec3 sc=min(texture2D(tLow,sun.xy).rgb,vec3(2.5));float k=smoothstep(.5,2.,max(sc.r,sc.b))*sun.z*flare;
          vec2 ax=(vec2(.5)-sun.xy)*asv,q=(v-.5)*asv;
          for(int i=0;i<5;i++){float f=float(i),o=i==0?.35:i==1?.72:i==2?1.25:i==3?1.6:-.35;vec2 g=q-ax*(o*2.-1.)*1.;float rr=.02+.035*fract(f*.618+.2);
            float dd=length(g);c+=mix(vec3(1.,.5,.25),vec3(.35,.7,.9),fract(f*.37))*k*.035*smoothstep(rr,rr*.86,dd)*(.35+.65*dd/rr);}
          vec2 st=(v-sun.xy)*asv;c+=vec3(1.,.72,.5)*k*.32*exp(-abs(st.y)*190.)*exp(-abs(st.x)*3.4);}
        c*=expo*tint;c*=1.-vig*.5*smoothstep(.12,1.05,r2);
        c=aces(c*1.05);c=pow(c,vec3(1./2.2));
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.08);c=mix(c,c*c*(3.-2.*c),.16+contrast*.4);
        c=mix(c,vec3(.75,.07,.04),dmg*smoothstep(.1,.8,r2)*.8);
        c+=flash;c=mix(c,c*.16+vec3(.02,.016,.024),dim);
        c+=(h(gl_FragCoord.xy+fract(time)*917.)-.5)*(.006+.035*grain*(1.-l*.6));
        c=pow(max(c,0.),vec3(1./gam));gl_FragColor=vec4(c*(1.-fade),1.);}`, U);
  }
  size(w, h, samples) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0);
    if (w === this.w && h === this.h && samples === this.samples && this.main) return;
    [this.main, this.sky, this.rayRT, ...(this.chain || [])].forEach(t => t?.dispose());
    this.w = w; this.h = h; this.samples = samples;
    const o = { type: T.HalfFloatType, depthBuffer: false };
    this.main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples, depthBuffer: true });
    this.sky = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: true });
    this.chain = Array.from({ length: this.levels }, (_, i) => new T.WebGLRenderTarget(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)), o));
    this.rayRT = new T.WebGLRenderTarget(Math.max(2, w >> 2), Math.max(2, h >> 2), o);
    this.u.asp.value = this.rays.uniforms.asp.value = w / h;
  }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.scene, this.cam); }
  render(sky, scene, cam, opt) {
    const { r, chain, u } = this;
    r.autoClear = true; r.setRenderTarget(this.sky); r.render(sky.scene, sky.cam);
    r.setRenderTarget(this.main); r.render(scene, cam);
    r.autoClear = false;
    let src = this.main;
    chain.forEach((c, i) => { const d = this.down.uniforms; d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); d.first.value = i ? 0 : 1; this.pass(this.down, c); src = c; });
    const rays = opt.rays && u.sun.value.z > 0.01;
    if (rays) { const y = this.rays.uniforms; y.t.value = chain[1].texture; y.sun.value.copy(u.sun.value); y.amt.value = u.sun.value.z * 0.34; this.pass(this.rays, this.rayRT); }
    for (let i = chain.length - 1; i > 0; i--) { const p = this.up.uniforms; p.t.value = chain[i].texture; p.px.value.set(1 / chain[i].width, 1 / chain[i].height); p.k.value = 0.85; this.pass(this.up, chain[i - 1]); }
    u.tScene.value = this.main.texture; u.tBloom.value = chain[0].texture; u.tLow.value = chain[2].texture; u.tRays.value = this.rayRT.texture;
    u.rays.value = rays ? 1 : 0;
    this.pass(this.final, null);
    r.autoClear = true;
  }
}
