// GLSL for worlds, air, clouds, rings, stars, and everything that stands on the ground.
export const NOISE = `
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s/.9375; }
float fbm2(vec3 p){ return (vn(p)*.65+vn(p*2.1+3.)*.35); }`;
const SPLINE = `
uniform highp sampler2DArray tA; uniform float N, R, hs, sea;
vec4 spline(vec3 f){ vec2 p=f.yz*N+2.; ivec2 c=ivec2(floor(p)); vec2 d=p-floor(p)-.5; vec3 wx=vec3(.5*(.5-d.x)*(.5-d.x),.75-d.x*d.x,.5*(.5+d.x)*(.5+d.x)), wy=vec3(.5*(.5-d.y)*(.5-d.y),.75-d.y*d.y,.5*(.5+d.y)*(.5+d.y));
  vec4 s=vec4(0.); int m=int(N)+3; for(int j=0;j<3;j++)for(int i=0;i<3;i++) s+=texelFetch(tA,ivec3(clamp(c+ivec2(i-1,j-1),ivec2(0),ivec2(m)),int(f.x+.5)),0)*wx[i]*wy[j]; return s; }`;
export const planetVS = `
attribute vec3 fuv, tu, tv; varying vec4 vA; varying vec3 vL, vNl, vW; varying vec3 vF, vT, vB; ${SPLINE}
void main(){ vA=spline(fuv); float e=.6/N; float hx=max(spline(fuv+vec3(0,e,0)).x,sea)-max(spline(fuv-vec3(0,e,0)).x,sea), hy=max(spline(fuv+vec3(0,0,e)).x,sea)-max(spline(fuv-vec3(0,0,e)).x,sea);
  vec3 d=normalize(position); vNl=normalize(cross(tu*2.*e+d*hx*hs,tv*2.*e+d*hy*hs)); if(dot(vNl,d)<0.) vNl=-vNl;
  vL=d; vF=fuv; vT=normalize(tu); vB=normalize(tv); vec4 w=modelMatrix*vec4(d*R*(1.+max(vA.x,sea)*hs),1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const planetFS = `
varying vec4 vA; varying vec3 vL, vNl, vW, vF, vT, vB; uniform highp sampler2DArray tB, tC, tD; uniform sampler2D pal; uniform highp mat3 inv;
uniform float N, R, sea, time, air, frost, liquid, mode, over, glow, sel, tox, cloudy; uniform vec3 sun, cam, cGround, cVeg, cRock, cSea, cSky, sunCol; uniform vec4 brush, wave; uniform vec3 brushCol; ${NOISE}
vec3 exoCol(float k, float n){ if(k<1.5) return mix(vec3(.10,.42,.36),vec3(.62,.22,.55),smoothstep(.45,.6,n)); if(k<2.5) return mix(vec3(.09,.05,.12),vec3(.25,.08,.3),n); if(k<3.5) return mix(vec3(.2,.55,.7),vec3(.75,.9,1.),smoothstep(.4,.8,n)); if(k<4.5) return mix(vec3(.10,.03,.02),vec3(.35,.07,.03),n); if(k<5.5) return mix(vec3(.24,.1,.32),vec3(.65,.33,.12),smoothstep(.45,.7,n)); return mix(vec3(.85,.35,.5),vec3(.55,.85,.75),smoothstep(.45,.55,n)); }
void main(){
  vec3 up=normalize(vL), P=up*R; float dist=length(cam-vW); float fine=smoothstep(R*5.,R*1.,dist);
  float n1=fbm(P*1.1+3.), n2=fbm(P*3.7+9.), n3=mix(.5,fbm2(P*13.),fine); float h=vA.x+(n2-.5)*.05+(n3-.5)*.018; float T=vA.y+(n1-.5)*7.+(n3-.5)*3., w=vA.z, v=vA.w;
  // fields in the neighborhood, blended into smooth shapes
  vec3 wr=(vec3(vn(P*2.3),vn(P*2.3+40.),vn(P*2.3+80.))-.5)*.95; vec2 q=vF.yz*N+2.+vec2(dot(wr,vT),dot(wr,vB)); ivec2 c=ivec2(floor(q)); vec2 d=q-floor(q)-.5; vec3 wx=vec3(.5*(.5-d.x)*(.5-d.x),.75-d.x*d.x,.5*(.5+d.x)*(.5+d.x)), wy=vec3(.5*(.5-d.y)*(.5-d.y),.75-d.y*d.y,.5*(.5+d.y)*(.5+d.y));
  float id[9]; float wt[9]; float pop=0., fire=0., none=0., lava=0., rad=0., exs=0., inf=0., exo=0., em=0.; int lay=int(vF.x+.5), M=int(N)+3;
  for(int j=0;j<3;j++)for(int i=0;i<3;i++){ ivec3 t=ivec3(clamp(c+ivec2(i-1,j-1),ivec2(0),ivec2(M)),lay); float k=wx[i]*wy[j]; vec4 B=texelFetch(tB,t,0), C=texelFetch(tC,t,0), D=texelFetch(tD,t,0); int a=j*3+i; float o=floor(B.y*255.+.5), ct=B.z;
    pop+=B.x*2.*k; fire+=B.w*k; lava+=C.x*k; rad+=C.y*k; float e=C.w*k; exs+=e; if(e>em){ em=e; exo=floor(C.z*255.+.5); } inf+=D.z*k; none+=o<.5?k:k*(1.-ct); id[a]=o<.5?-1.:mode<.5?o:mode<1.5?floor(D.x*255.+.5):floor(D.y*255.+.5); wt[a]=o<.5?0.:k*ct; }
  float w1=0., w2=0., who=-1.; for(int a=0;a<9;a++){ if(id[a]<0.) continue; float s=0.; for(int b=0;b<9;b++) if(id[b]==id[a]) s+=wt[b]; if(id[a]==who) continue; if(s>w1){ w2=w1; w1=s; who=id[a]; } else if(s>w2) w2=s; }
  bool water=h<sea; vec3 col, Nn=normalize(vNl); float spec=0., alt=h-max(sea,-.3); vec3 emi=vec3(0.);
  float ice=frost*smoothstep(-5.,-9.,T);
  if(water){
    float dep=sea-h; vec3 deep=cSea*.42, sh=mix(cSea,vec3(.16,.52,.50),.5); col=mix(sh,deep,smoothstep(.0,.16,dep)); float foam=smoothstep(.014,.0,dep-.005*sin(time*1.3+n2*30.))*.4; col=mix(col,vec3(.9),foam*(1.-step(.5,liquid)));
    vec3 wv=vec3(vn(P*5.+time*.35),vn(P*5.+20.-time*.3),vn(P*5.+50.+time*.25))-.5; Nn=normalize(up+wv*mix(.10,.012,smoothstep(R*.4,R*1.6,dist))); spec=mix(1.,.09,smoothstep(R*.4,R*1.6,dist));
    if(liquid>.5&&liquid<1.5){ float cr=smoothstep(.35,.62,fbm(P*1.8+vec3(time*.02))); emi+=mix(vec3(2.6,.62,.08),vec3(.25,.03,.01),cr)*.9; col=vec3(.05); spec=0.; } else if(liquid>1.5) emi+=cSea*.10*(.5+n1);
    if(liquid<.5){ float ic=ice*smoothstep(.35,.42,n2+ice*.3-.05); col=mix(col,vec3(.50,.60,.68)*(.85+.2*n3),ic); spec*=1.-ic*.8; Nn=normalize(mix(Nn,up,ic)); }
    if(wave.w>0.){ float a=acos(clamp(dot(up,wave.xyz),-1.,1.)), W=fract(wave.w), S=floor(wave.w)/100.; float f=(a-W*4.)*R; col=mix(col,vec3(1.),S*smoothstep(.5,.0,abs(f))); }
  } else {
    float slope=1.-dot(Nn,up); vec3 g=cGround*(.42+.62*n2); g=mix(g,g*vec3(.62,.6,.62),w*.55);
    vec3 vc=cVeg*(.62+.55*n2)*(1.25-.75*v); vc=mix(vc,vc*vec3(.62,.82,.95),smoothstep(12.,-2.,T)); vc=mix(vc,mix(vc,vec3(.30,.25,.09),.5),smoothstep(.5,.2,w)); col=mix(g,vc,smoothstep(.06,.42,v+(n3-.5)*.25));
    col=mix(col,cGround*1.0,smoothstep(.028,.008,alt)*step(-5.,sea)*.8);
    float rk=smoothstep(.10,.30,slope*1.4+(n3-.5)*.12)+smoothstep(.62,.85,alt); col=mix(col,cRock*(.6+.75*n3),clamp(rk,0.,1.)*.9);
    if(exs>.02) col=mix(col,exoCol(exo,n2),smoothstep(.02,.3,exs+(n3-.5)*.15)*.88);
    // farms and paved ground follow the people
    float farm=smoothstep(.05,.22,pop)*(1.-smoothstep(.55,1.,pop))*(1.-clamp(rk,0.,1.)); vec3 cell=floor(P*7.+vec3(n2)*1.5); float fh=h31(cell); col=mix(col,mix(vec3(.50,.40,.14),mix(vec3(.24,.30,.09),vec3(.34,.22,.11),step(.66,fh)),step(.33,fh)),farm*.5*fine*step(.2,air)); col=mix(col,vec3(.27,.26,.27)*(.7+.6*n3),smoothstep(.55,1.15,pop)*.75);
    float sn=frost*smoothstep(-1.,-7.,T+slope*10.); col=mix(col,vec3(.62,.68,.76)*(.86+.2*n3),sn*.95);
    col=mix(col,vec3(.13,.12,.11)*(.6+.8*n3),smoothstep(.02,.4,rad)*.75); if(tox>.5) col*=vec3(.95,1.,.8);
    if(lava>.01){ float cr=fbm(P*4.-vec3(time*.04)); float l=smoothstep(.02,.35,lava); col=mix(col,vec3(.03),l); emi+=mix(vec3(3.2,.75,.08),vec3(.3,.03,.0),smoothstep(.3,.65,cr+(1.-lava)*.3))*l; }
    if(fire>.01){ float f=fbm(P*6.+up*-time*1.1+vec3(time*.4)); emi+=vec3(3.,.85,.12)*smoothstep(.42,.75,f)*min(1.,fire*2.2); col*=1.-min(1.,fire*1.5)*.6; }
    if(inf>.3) col=mix(col,vec3(.42,.55,.08),(inf-.3)*.9*(.4+.6*n3));
    if(wave.w>0.){ float a=acos(clamp(dot(up,wave.xyz),-1.,1.)), W=fract(wave.w), S=floor(wave.w)/100.; float f=(a-W*4.)*R; col=mix(col,vec3(.5,.7,.8),S*step(alt,.16*S)*smoothstep(.9,.0,abs(f+.4))); }
  }
  float day=dot(up,sun), dif=max(dot(Nn,sun),0.); vec3 low=mix(vec3(1.),vec3(1.25,.72,.42),smoothstep(.35,.0,day)*air); float lit=smoothstep(-.06-.08*air,.14,day);
  vec3 L=sunCol*low*(dif*1.45+.10*air)*lit+cSky*air*.10*lit+vec3(.10,.13,.22)*glow; vec3 o=col*L+emi;
  if(spec>0.){ vec3 V=normalize(inv*(cam-vW)); vec3 H=normalize(V+sun); o+=sunCol*low*pow(max(dot(Nn,H),0.),70.)*1.1*lit*spec; o+=cSky*pow(1.-max(dot(V,up),0.),4.)*.25*lit*air; }
  // city lights
  if(!water&&pop>.03){ float s=smoothstep(.72,.98,vn(P*22.))*fine*smoothstep(R*.35,R*1.2,dist)+smoothstep(.5,.9,n2)*.22; o+=vec3(1.7,1.0,.42)*s*smoothstep(.05,.9,pop)*(1.-smoothstep(-.05,.16,day))*1.25; }
  // land of each nation, culture, or faith
  if(over>0.&&who>0.&&!water){ vec3 pc=texture2D(pal,vec2((who+.5)/256.,(mode+.5)/3.)).rgb; float un=max(w2,none), ed=w1-un; float in_=smoothstep(0.,.10,ed), fw=max(fwidth(ed),.012); float line=smoothstep(0.,fw,ed)*(1.-smoothstep(.13,.13+fw*2.,ed)); float inner=smoothstep(.75,.08,ed)*in_; vec3 lt=vec3(.55)+.6*lit*(.35+.65*dif); float hit=abs(who-sel)<.5&&mode<.5?1.:0.; o=mix(o,pc*lt,(in_*(.22+.12*hit)+inner*.36)*over); o=mix(o,pc*(lt+.35+hit*.5),line*.92*over); }
  if(brush.w>0.){ float a=acos(clamp(dot(up,brush.xyz),-1.,1.))*R, r=brush.w; float ln=max(fwidth(a),.004); float ring=smoothstep(ln*2.2,ln*.8,abs(a-r)); o=mix(o,brushCol*1.4,ring*.95); o+=brushCol*.05*step(a,r); }
  vec3 V=normalize(cam-vW); vec3 upW=normalize(transpose(inv)*up); float rim=pow(1.-max(dot(V,upW),0.),3.2); o=mix(o,cSky*sunCol*(.10+.9*lit),rim*air*.72*smoothstep(R*.15,R*1.8,dist));
  gl_FragColor=vec4(o,1.); }`;
export const shellVS = `varying vec3 vW, vL; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const airFS = `varying vec3 vW; uniform vec3 cam, center, sunW, cSky; uniform float R, air;
void main(){ vec3 d=normalize(vW-cam), oc=center-cam; float t=dot(oc,d); vec3 p=cam+d*t-center; float r=length(p); float H=R*.12; float k=smoothstep(R+H,R*.98,r); k=k*k*1.15; vec3 n=normalize(p); float s=dot(n,sunW); float lit=smoothstep(-.35,.45,s); vec3 c=mix(vec3(1.,.42,.18)*.9,cSky,smoothstep(-.18,.35,s)); gl_FragColor=vec4(c*k*lit*air*1.05,1.); }`;
export const cloudFS = `varying vec3 vW, vL; uniform vec3 cam, sun, cCloud, center; uniform float time, amount, fade; uniform float seed; ${NOISE}
void main(){ vec3 p=normalize(vL); float a=time*.004; vec3 q=vec3(p.x*cos(a*(1.+p.y*p.y))-p.z*sin(a*(1.+p.y*p.y)),p.y,p.x*sin(a*(1.+p.y*p.y))+p.z*cos(a*(1.+p.y*p.y))); vec3 wv=vec3(vn(q*3.+seed),vn(q*3.+9.+seed),vn(q*3.+21.)); float n=fbm(q*vec3(3.2,5.,3.2)+wv*1.5+seed+time*.002); float d=smoothstep(1.02-amount*.72,1.32-amount*.72,n+.12*fbm(q*17.)); float day=dot(p,sun); float lit=smoothstep(-.1,.3,day); vec3 c=cCloud*(mix(vec3(1.1,.55,.35),vec3(1.12),smoothstep(-.05,.35,day))*lit+.012); gl_FragColor=vec4(c,d*.86*fade); }`;
export const gasFS = `varying vec3 vW, vL; uniform vec3 cam, sun, sunCol, c1, c2, c3, c4, cSky; uniform float time, seed, glow; uniform mat3 inv; ${NOISE}
void main(){ vec3 p=normalize(vL); float a=time*.012*(1.+.6*sin(p.y*11.+seed)); vec3 q=vec3(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a)); vec3 w=vec3(fbm(q*vec3(3.,9.,3.)+seed),fbm(q*vec3(4.,12.,4.)+seed+5.),fbm(q*6.+seed+11.)); float y=q.y*7.+(w.x-.5)*1.7+(w.y-.5)*.7; float b=vn(vec3(y*1.3,seed,2.)), e=vn(vec3(y*3.7+4.,seed,7.)); vec3 c=mix(c1,c2,smoothstep(.25,.7,b)); c=mix(c,c3,smoothstep(.5,.85,e)*.8); vec3 sp=normalize(vec3(cos(seed),-.36,sin(seed))); float s=length((q-sp)*vec3(1.,1.9,1.)); c=mix(c,c4,smoothstep(.30,.12,s+(w.z-.5)*.14)*.85); c*=.82+.36*w.z; float day=dot(p,sun); vec3 V=normalize(inv*(cam-vW)); float rim=pow(1.-max(dot(V,p),0.),3.); float lit=smoothstep(-.12,.25,day); vec3 o=c*(sunCol*max(day,0.)*1.35+.06*lit+vec3(.10,.13,.22)*glow); o=mix(o,cSky*lit*.9,rim*.6); gl_FragColor=vec4(o,1.); }`;
export const ringFS = `varying vec3 vL, vW; uniform vec3 sunW, center, col; uniform float R, seed; ${NOISE}
void main(){ float r=length(vL.xz)/R; float b=vn(vec3(r*26.,seed,0.))*.6+vn(vec3(r*90.,seed,3.))*.4; float a=smoothstep(1.42,1.5,r)*smoothstep(2.35,2.2,r)*(.25+.75*b)*(1.-.85*smoothstep(.02,.0,abs(r-1.95))); vec3 p=vW-center; float t=dot(p,sunW); float sh=t<0.?smoothstep(R*.97,R*1.03,length(p-sunW*t)):1.; gl_FragColor=vec4(col*(.55+.7*b)*(.08+.95*sh),a*.82); }`;
export const starFS = `varying vec3 vL, vW; uniform vec3 col, cam, center; uniform float time, flare; ${NOISE}
void main(){ vec3 p=normalize(vL); float n=fbm(p*5.+vec3(time*.05)), m=fbm(p*14.-vec3(time*.08)); vec3 V=normalize(cam-vW); float mu=max(dot(V,normalize(vW-center)),0.); float k=.55+1.0*smoothstep(.3,.75,n)+.35*m-.35*smoothstep(.62,.72,fbm(p*3.+4.)); gl_FragColor=vec4(col*col*k*(.75+1.1*pow(mu,.6))*vec3(1.25,1.,.8)*(1.+flare*2.),1.); }`;
export const glowFS = `varying vec2 v; uniform vec3 col; uniform float flare; void main(){ float r=length(v)*2.; float g=.16*pow(max(0.,1.-r),2.6)+.018/(r*r*9.+.03)*max(0.,1.-r); gl_FragColor=vec4(col*g*(1.+flare*2.5),1.); }`;
export const skyFS = `varying vec3 vL; uniform float seed; ${NOISE}
void main(){ vec3 p=normalize(vL); float band=exp(-pow(dot(p,normalize(vec3(.32,.86,.4))),2.)*7.); float n=fbm(p*2.2+seed), m=fbm(p*5.+n*2.+seed); float neb=band*smoothstep(.38,.85,m); vec3 c=vec3(.0045,.0065,.017); c+=neb*mix(vec3(.030,.040,.105),vec3(.095,.045,.075),smoothstep(.35,.7,n))*1.1; c+=band*vec3(.008,.010,.020); c*=1.-.55*smoothstep(.5,.72,fbm(p*7.+20.))*band; vec3 q=p*170.; vec3 i=floor(q); float r=h31(i); float d=length(fract(q)-.5-(vec3(h31(i+7.),h31(i+13.),h31(i+19.))-.5)*.5); float s=step(.9935-band*.006,r)*smoothstep(.20,.0,d); c+=s*mix(vec3(.6,.75,1.),vec3(1.,.8,.55),h31(i+3.))*(.35+3.*pow(h31(i+5.),6.)); gl_FragColor=vec4(c,1.); }`;
// houses, trees: an instance knows its foot, its size, its turn, and its color
export const propVS = `attribute vec4 iP, iQ; attribute vec3 iC; attribute float part; varying vec3 vN, vC, vU, vp; varying float vPart, vSeed; varying vec3 vS; uniform float time;
void main(){ vec3 u=normalize(iP.xyz), a=normalize(cross(u,abs(u.y)<.95?vec3(0,1,0):vec3(1,0,0))), b=cross(u,a); float c=cos(iQ.x), s=sin(iQ.x); vec3 X=a*c+b*s, Z=b*c-a*s; vec3 p=position*vec3(iP.w,iQ.y,iP.w); vS=position*vec3(1.,iQ.y/iP.w,1.); vec3 l=iP.xyz+X*p.x+u*p.y+Z*p.z; vN=normalize(X*normal.x+u*normal.y+Z*normal.z); vU=u; vC=iC; vPart=part; vSeed=iQ.z; vp=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(l,1.); }`;
export const propFS = `varying vec3 vN, vC, vU, vS, vp; varying float vPart, vSeed; uniform vec3 sun, sunCol, cSky; uniform float air, glow, lights;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+vSeed*91.)*43758.5453); }
void main(){ vec3 n=normalize(vN); float day=dot(vU,sun), lit=smoothstep(-.06-.08*air,.14,day), d=max(dot(n,sun),0.); vec3 low=mix(vec3(1.),vec3(1.25,.72,.42),smoothstep(.35,.0,day)*air); vec3 c=vPart>1.5?vec3(.20,.13,.08):vPart>.5?mix(vC*.45,vec3(.30,.14,.09),.45):vC; vec3 o=c*(sunCol*low*(d*1.45+.12)*lit+cSky*air*.14*lit+vec3(.10,.13,.22)*glow);
  if(lights>0.&&vPart<.5&&abs(vp.y)<.5){ vec2 u=vec2(abs(vp.x)>.5?vS.z:vS.x,vS.y)*vec2(4.,4.); vec2 g=fract(u); float win=step(.25,g.x)*step(g.x,.75)*step(.25,g.y)*step(g.y,.8)*step(.45,h(floor(u))); o+=vec3(1.0,.6,.26)*win*(1.-smoothstep(-.02,.2,day))*lights; } gl_FragColor=vec4(o,1.); }`;
export const shipVS = `attribute float part; attribute vec3 iC; varying vec3 vN, vC, vW; varying float vPart; uniform float time;
void main(){ vec3 p=position; if(part>2.5&&part<3.5) p.y+=sin(time*7.+instanceMatrix[3].x)*abs(p.x)*.55; mat4 m=modelMatrix*instanceMatrix; vec4 w=m*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(m)*normal); vC=iC; vPart=part; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const shipFS = `varying vec3 vN, vC, vW; varying float vPart; uniform float boost; void main(){ vec3 s=normalize(-vW); vec3 c=vPart>3.5?vec3(.9,.8,.6):vPart>2.5?vC*.75:vPart>1.5?vec3(0.):vPart>.5?vC:vec3(.42,.44,.50); float d=max(dot(normalize(vN),s),0.); vec3 o=c*(d*1.5+.22+boost); if(vPart>1.5&&vPart<2.5) o=vec3(.7,1.5,3.2)*1.3; if(vPart>3.5) o*=1.8; gl_FragColor=vec4(o,1.); }`;
export const ptVS = `attribute vec4 aC; attribute float aS; varying vec4 vC; uniform float px; void main(){ vC=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(aS*px/max(.01,-m.z),420.); }`;
export const ptFS = `varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.0,r); gl_FragColor=vec4(vC.rgb*a*vC.a,1.); }`;
export const smokeFS = `varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.2,r); gl_FragColor=vec4(vC.rgb,a*vC.a); }`;
export const holeFS = `varying vec2 v; uniform float time; ${NOISE} void main(){ float r=length(v)*2., a=atan(v.y,v.x); float n=fbm(vec3(cos(a+time*2.-r*5.)*2.,sin(a+time*2.-r*5.)*2.,r*6.)); float d=smoothstep(.30,.36,r)*smoothstep(1.,.4,r); gl_FragColor=vec4(mix(vec3(2.2,.95,.3),vec3(.5,.2,1.1),r)*d*(.15+1.1*n),d); }`;
