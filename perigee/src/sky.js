// Planet, rings, atmosphere, Sun, and stars, traced per pixel behind everything else.
// World axes: +Y is away from the planet, -Z is the direction of flight.
import * as THREE from 'three';
import { ORBIT } from './data.js';
export const ALT = .105;             // drawn altitude in Earth radii
const INC = 51.6 * Math.PI / 180;
const frag = /* glsl */`
precision highp float; precision highp int;
in vec3 vDir; out vec4 o;
uniform vec3 uSun; uniform mat3 uEarth, uStars; uniform sampler2D tDay, tNight, tCloud;
uniform float uT, uAlt, uNoSun, uLow, uGiant; uniform vec3 uPole;
uniform float uStorm; uniform mat3 uMag; uniform sampler2D tAur;
uniform float uZoom; // makes the stars sharper through the telescope
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+7.1; a*=.5; } return s; }
vec2 uvOf(vec3 p){ return vec2(atan(-p.z,p.x)/6.2831853+.5, asin(clamp(p.y,-1.,1.))/3.14159265+.5); }
vec4 samp(sampler2D t, vec2 uv, vec2 dx, vec2 dy){ return textureGrad(t,uv,dx,dy); }
vec3 stars(vec3 d){
  vec3 c=vec3(0);
  for(int k=0;k<2;k++){ float s=k==0?90.:210.; vec3 q=d*s, i=floor(q); vec3 r=h33(i+float(k)*17.);
    if(r.x>(k==0?.985:.978)){ vec3 p=i+.2+.6*h33(i+5.); float a=length(cross(d,normalize(p)))*s;
      float m=pow(r.y,7.)*9.+.16; vec3 t=mix(vec3(1.,.72,.5),vec3(.62,.76,1.),r.z);
      c+=mix(vec3(1),t,.7)*m*exp(-a*a*(k==0?60.:26.)*uZoom); } }
  vec3 g=normalize(vec3(.35,.8,.48)); float b=dot(d,g), w=exp(-b*b*22.);
  if(w>.02){ float f=fbm(d*5.), f2=fbm(d*13.+3.); float dust=smoothstep(.42,.66,fbm(d*7.+9.))*exp(-b*b*90.);
    c+=w*(vec3(.95,.86,.78)*pow(f*f2*3.1,2.2)*.085)*(1.-dust*.85); }
  return c; }
int gN=0; vec2 gDx,gDy; float gW=0., gP=0.; // gP: size of one pixel in planet radii. gW: size of one pixel at the rings. It hides ringlets that are too thin to draw. gN: more than 0 in extra samples of one pixel, which use the texture size of the first
// Ring opacity at radius r, in planet radii. Gaps and ringlets are fixed noise in one dimension.
float ringD(float r){
  if(r<1.24||r>2.36) return 0.;
  float a=n3(vec3(r*26.,1.,0.)), b=n3(vec3(r*95.,2.,0.)), c=n3(vec3(r*420.,3.,0.));
  if(gW>0.){ a=mix(a,.5,smoothstep(.012,.05,gW)); b=mix(b,.5,smoothstep(.003,.012,gW)); c=mix(c,.5,smoothstep(.0007,.003,gW)); }
  float d=smoothstep(1.24,1.5,r)*mix(.22,.92,smoothstep(1.46,1.60,r))*(.55+.75*a)*(.72+.5*b)*(.88+.24*c);
  d*=1.-.93*smoothstep(.030,.022,abs(r-2.02)); d*=mix(1.,.62,smoothstep(2.05,2.07,r)); d*=1.-.85*smoothstep(.007,.004,abs(r-2.24)); d*=1.-.6*smoothstep(.010,.004,abs(r-1.72));
  return clamp(d*smoothstep(2.36,2.34,r),0.,.97); }
vec4 ringAt(vec3 ro, vec3 rd, float tmax){
  float dn=dot(rd,uPole); if(abs(dn)<1e-4) return vec4(0); float t=-dot(ro,uPole)/dn; if(t<0.||t>tmax) return vec4(0);
  vec3 p=ro+rd*t; float r=length(p), d=ringD(r); if(uAlt>.4) d*=smoothstep(.004,.034,t); if(d<=0.) return vec4(0);
  float cosS=dot(uSun,uPole), side=sign(cosS)*sign(-dn), op=1.-pow(1.-d,1./max(abs(dn),.14));
  float sb=dot(p,uSun), sd=sqrt(max(dot(p,p)-sb*sb,0.)); float sh=sb<0.?smoothstep(.993,1.012,sd):1.;
  float ph=dot(rd,uSun), lit=side>0.?(.62+.5*pow(max(-ph,0.),6.)):.34*(1.-d*.8)+.9*pow(max(ph,0.),10.)*(1.-d);
  vec3 col=mix(vec3(.62,.52,.42),vec3(.93,.86,.76),n3(vec3(r*33.,9.,0.))); col=mix(col,vec3(.55,.60,.68),smoothstep(1.6,1.3,r)*.6);
  return vec4(col*vec3(1.06,1.,.92)*(lit*sh*1.75+.004),op); }
// Aurora during a solar storm. Curtains follow the magnetic oval and stand on a shell above the air.
// The ray moves in steps. Between two steps a curtain is crossed almost in a straight line, so its light has an exact integral, with no noise and no bands.
vec3 aurora(vec3 ro, vec3 rd, float b, float pd, bool hit){
  float R0=1.0140, R1=uGiant>.5?1.078:1.062, d1=R1*R1-pd*pd; if(d1<0.) return vec3(0);
  float d0=R0*R0-pd*pd, h1=sqrt(d1), h0=d0>0.?sqrt(d0):0., ta=max(-b-h1,0.), t0=-b-h0, L=max(t0-ta,0.), G=hit?0.:2.*h0, T=hit?L:L+(h1-h0);
  float oval=uGiant>.5?.60:.66; vec3 col=vec3(0);
  float c0=abs((uMag*(ro+rd*ta)).y), c1=abs((uMag*(ro+rd*(ta+.5*T))).y), c2=abs((uMag*(ro+rd*(hit?t0:h1-b))).y);
  if(max(c0,max(c1,c2))<cos(oval+.42)) return col;
  int N=hit?14:40; float dt=T/float(N), pt=0., ph=0., j=h13(vec3(gl_FragCoord.xy*.71,fract(uT)*97.)); vec3 s0=vec3(0); const vec3 W=vec3(.0036,.0050,.0030);
  for(int i=0;i<=N+1;i++){
    float x=clamp(dt*(float(i)-j),0.,T), t=ta+x+(x>L?G:0.); vec3 p=ro+rd*t; float r=length(p); p/=r; vec3 q=uMag*p;
    float th=acos(min(abs(q.y),1.)), u=atan(q.z,q.x)/6.2831853+(q.y<0.?.37:0.), h=(r-R0)/(R1-R0);
    vec4 A=textureLod(tAur,vec2(u*3.,uT*.0028),0.), B=textureLod(tAur,vec2(u*10.+(A.a-.5)*.35,th*1.6+uT*.011),0.);
    vec3 s=vec3(th-oval)-vec3(-.062,.0,.050)-(A.rgb-.5)*.20-(B.rgb-.5)*.052;
    float st=t-pt; if(i>0&&st>1e-6&&st<dt*1.6){
      vec3 ds=s-s0, k=sign(ds)*max(abs(ds),1e-5), I=st*W*.886*(tanh(clamp(1.2*s/W,-9.,9.))-tanh(clamp(1.2*s0/W,-9.,9.)))/k;
      float night=1.-smoothstep(-.20,.02,dot(p,uSun)), wd=(th-oval)/.085, wide=exp(-wd*wd)*st*.045;
      if(night>0.&&I.x+I.y+I.z+wide>1e-6){
        vec3 H=clamp(mix(vec3(ph),vec3(h),clamp(-s0/k,0.,1.)),0.,1.);
        vec3 C=textureLod(tAur,vec2(u*41.,uT*.021+.31),0.).gba, D=textureLod(tAur,vec2(u*113.,uT*.05+.7),0.).rgb, P=textureLod(tAur,vec2(u*2.+.5,uT*.0052+.13),0.).bra;
        vec3 ray=(.18+2.3*C*C)*(.55+.9*D*D), bright=smoothstep(.30,.72,P)*1.25+.10; ray=mix(ray,vec3(1),.25);
        vec3 E=I*ray*bright*night*98.*smoothstep(1.,.62,H);
        if(uGiant>.5){                             // hydrogen: red and blue lines, with violet at the foot
          vec3 lo=exp(-H*5.2), hi=H*exp(-H*2.4)*2.6, ft=exp(-H*H*190.);
          col+=vec3(1.,.13,.30)*dot(E,lo)*1.5+vec3(.20,.20,1.)*dot(E,hi)*.62+vec3(.62,.38,1.)*dot(E,ft)*1.1+vec3(.55,.09,.30)*wide*night*exp(-h*3.)*18.;
        } else {                                   // oxygen green below and red above, with a nitrogen fringe at the foot
          vec3 lo=exp(-H*6.)*smoothstep(-.01,.04,H), hi=smoothstep(.14,.42,H)*exp(-H*2.2), ft=exp(-H*H*420.);
          col+=vec3(.13,1.,.36)*dot(E,lo)*1.35+vec3(.95,.07,.13)*dot(E,hi)*.80+vec3(.95,.25,.62)*dot(E,ft)*.75+vec3(.05,.42,.17)*wide*night*exp(-h*4.)*18.;
        }
      }
    }
    s0=s; ph=h; pt=t;
  }
  return col*uStorm; }
vec3 shade(vec3 rd){
  float D=1.+uAlt; vec3 ro=vec3(0,D,0); float L1=smoothstep(5.,1.5,uAlt), L2=smoothstep(1.2,.2,uAlt); // fine detail fades with distance
  float b=dot(ro,rd), pd=D*length(rd.xz), disc=1.-pd*pd;   // pd: closest approach to the center. This form stays exact far away
  vec3 col=vec3(0); float sunVis=1.;
  float tca=-b;
  bool hit=disc>0.&&b<0.;
  vec3 sunCol=vec3(1.,.96,.9);
  if(hit){
   if(uGiant>.5){
    float t=-b-sqrt(max(disc,0.)); vec3 n=ro+rd*t, e=uEarth*n, v=-rd;
    vec2 uv=uvOf(e); vec2 dx=gN>0?gDx:dFdx(uv), dy=gN>0?gDy:dFdy(uv);
    if(abs(dx.x)>.5) dx.x-=sign(dx.x); if(abs(dy.x)>.5) dy.x-=sign(dy.x); gDx=dx; gDy=dy;
    float mu=dot(n,uSun), day=smoothstep(-.10,.14,mu);
    vec3 q=e*vec3(210.,360.,210.); float d1=uLow>.5?.5:mix(.5,fbm(q),L1), d2=uLow>.5?.5:mix(.5,fbm(q*3.7+d1*2.),L2);
    vec2 wu=uv+vec2(d1-.5,(d2-.5)*.35)*.0016; vec4 T=samp(tDay,wu,dx,dy);
    vec3 so=uEarth*normalize(n+(uSun-n*mu)*.0032/max(mu+.14,.14)); float hs=samp(tDay,uvOf(so)+vec2(d1-.5,(d2-.5)*.35)*.0016,dx,dy).a;
    float h=T.a+(d2-.5)*.20+(d1-.5)*.16, rel=clamp((h-hs-(d1-.5)*.1)*2.6,-.55,.6);
    vec3 alb=T.rgb*T.rgb; alb*=mix(.72,1.26,smoothstep(.2,.8,d1*.5+d2*.5));
    vec3 warm=mix(vec3(1.,.40,.16),vec3(1.,.97,.93),smoothstep(-.02,.32,mu));
    float rs=0.; { float sn=dot(uSun,uPole), k=-dot(n,uPole)/sn; if(k>0.) rs=ringD(length(n+uSun*k)); }
    vec3 g=alb*warm*(max(mu,0.)*1.12+day*.06)*(1.+rel)*(1.-rs*.86);
    // storms on the dark side
    if(day<.995){
    vec3 cell=floor(e*26.); vec3 r3=h33(cell+floor(uT*.7)*3.1); float tw=fract(uT*.7);
    float fl=step(.984,r3.x)*exp(-tw*7.)*(.6+.4*sin(tw*70.)); vec3 lp=normalize((cell+.4+.2*r3.yzx)/26.);
    vec3 lq=lp*26.-cell; lq=min(lq,1.-lq); float lr=min(min(lq.x,min(lq.y,lq.z))/26.,.0154);   // the glow ends before its cell does
    float ld=length(e-lp), lw=lr>.004?max(0.,1.-ld*ld/(lr*lr)):0.; fl*=lw*lw; g+=fl*(1.-day)*(vec3(.55,.62,1.)*exp(-ld*150.)*1.6+vec3(.5,.45,.9)*exp(-ld*48.)*.3)*(.4+h*1.4);
    }
    g+=alb*vec3(.0032,.0036,.005)*(1.-day);
    float cosv=max(dot(n,v),0.), hz=1.-exp(-.07/(cosv+.07));
    vec3 hc=mix(vec3(.80,.30,.12),vec3(.60,.66,.74),smoothstep(-.05,.28,mu))*smoothstep(-.17,.22,mu);
    float mie=pow(max(dot(rd,uSun),0.),8.);
    col=mix(g,hc*.95+mie*day*.4,hz);
    vec4 R=ringAt(ro,rd,t); col=mix(col,R.rgb,R.a);
   } else {
    float t=-b-sqrt(max(disc,0.)); vec3 n=ro+rd*t; vec3 e=uEarth*n;
    vec2 uv=uvOf(e); vec2 dx=gN>0?gDx:dFdx(uv), dy=gN>0?gDy:dFdy(uv);
    if(abs(dx.x)>.5) dx.x-=sign(dx.x); if(abs(dy.x)>.5) dy.x-=sign(dy.x); gDx=dx; gDy=dy;
    float mu=dot(n,uSun), day=smoothstep(-.09,.16,mu);
    vec3 alb=samp(tDay,uv,dx,dy).rgb; alb*=alb;
    float ocean=smoothstep(.02,.09,alb.b-alb.r*1.05)*smoothstep(.5,.2,alb.r);
    float det=uLow>.5?.5:mix(.5,fbm(e*230.),L1); float det2=uLow>.5?.5:mix(.5,fbm(e*900.),L2);
    alb=mix(alb*mix(.62,1.42,det)*mix(.78,1.22,det2), vec3(.006,.026,.062)+alb*.55, ocean);
    // clouds, with their shadow on the ground
    vec3 warp=vec3(det-.5,det2-.5,det-det2)*.0032;
    vec2 cu=uvOf(normalize(e+warp)); float cl=samp(tCloud,cu,dx,dy).r;
    float edge=uLow>.5?.5:mix(.5,fbm(e*vec3(420.,520.,420.)+2.),L2);
    cl=smoothstep(.05,.8,cl*1.25+(edge-.5)*.55*smoothstep(.0,.25,cl)*(1.-cl*.55)); 
    vec3 se=uEarth*normalize(n+ (uSun-n*mu)*.0035/max(mu+.12,.12)); float sh=samp(tCloud,uvOf(normalize(se+warp)),dx,dy).r;
    vec3 warm=mix(vec3(1.,.36,.12),vec3(1.,.97,.93),smoothstep(-.02,.3,mu));
    float direct=max(mu,0.)*1.05+day*.05;
    vec3 v=-rd, hv=normalize(v+uSun); float rough=mix(.0,1.,det2);
    float gl=pow(max(dot(n,hv),0.),mix(140.,420.,rough))*1.9+pow(max(dot(n,hv),0.),26.)*.16;
    vec3 g=alb*direct*warm*(1.-.62*smoothstep(.1,.7,sh));
    g+=ocean*gl*warm*day*(1.-cl)*2.;
    float relief=1.+(edge-.5)*.7+clamp((cl-smoothstep(.05,.8,sh*1.25))*1.1,-.35,.35);
    vec3 cc=warm*(max(mu,0.)*.98+day*.06)*relief*.86;
    g=mix(g,cc,cl*.96);
    float nt=samp(tNight,uv,dx,dy).r; nt*=nt;
    float sp=uLow>.5?1.:smoothstep(.35,.75,n3(e*2600.))*1.8+.25;
    g+=nt*sp*vec3(1.,.62,.27)*2.1*(1.-day)*(1.-cl*.75);
    g+=vec3(.0011,.0016,.0028)*(1.-day)*(1.+cl*5.);
    // aerial haze, thicker toward the limb
    float cosv=max(dot(n,v),0.), path=1./(cosv+.075);
    float hz=1.-exp(-path*.085);
    float mie=pow(max(dot(rd,uSun),0.),8.);
    vec3 hc=mix(vec3(.75,.27,.10),vec3(.17,.40,.92),smoothstep(-.05,.26,mu))*smoothstep(-.15,.22,mu);
    col=mix(g,hc*1.12+mie*day*.3,hz);
   }
    sunVis=0.;
  } else {
    vec3 s=stars(uStars*rd);
    if(uGiant>.5){ vec4 R=ringAt(ro,rd,1e9); s=s*(1.-R.a)+R.rgb*R.a; sunVis*=1.-R.a*.9; }
    float a=pd-1.;
    if(b<0.&&a<.06){
      vec3 q=normalize(ro+rd*tca); float mu=dot(q,uSun);
      float x=a/.0095;                                  // height in scale units
      float lit=smoothstep(-.2,.12,mu);
      float cosS=dot(rd,uSun), mie=pow(max(cosS,0.),24.);
      float low=exp(-x*1.05), mid=exp(-pow(max(x-.5,0.)*.62,1.35)), hi=exp(-x*.34);
      vec3 dayc=vec3(.62,.80,1.)*low*1.15+vec3(.12,.36,1.)*mid*.72+vec3(.03,.10,.55)*hi*.34;
      vec3 dusk=vec3(1.,.27,.05)*low*1.5+vec3(1.,.58,.25)*exp(-pow((x-1.1)*1.1,2.))*.5+vec3(.20,.42,1.)*exp(-pow((x-3.)*.6,2.))*.32+vec3(.05,.10,.5)*hi*.2;
      if(uGiant>.5){ dayc=vec3(.86,.80,.70)*low*1.1+vec3(.42,.55,.78)*mid*.6+vec3(.10,.17,.42)*hi*.34; dusk=vec3(1.,.30,.07)*low*1.6+vec3(1.,.62,.32)*exp(-pow((x-1.1)*1.1,2.))*.5+vec3(.34,.36,.72)*exp(-pow((x-3.)*.6,2.))*.3+vec3(.08,.08,.4)*hi*.2; }
      vec3 at=mix(dusk,dayc,smoothstep(-.02,.24,mu))*lit*(1.+mie*5.);
      float ext=exp(-low*4.-mid*.5); s*=ext; sunVis*=mix(0.,1.,smoothstep(.0,.02,a));
      sunCol=mix(vec3(1.,.25,.04),sunCol,smoothstep(.0,.022,a));
      float ag=exp(-pow((a-.0145)/.0013,2.));           // airglow
      at+=ag*mix(vec3(.10,.24,.10),vec3(.20,.12,.30),uGiant)*.16*(1.-lit*.9);
      at+=exp(-x*.8)*vec3(.002,.004,.01);
      at*=min(1.,.012/max(gP,1e-5)); col=s+at;           // far away the air is thinner than a pixel
    } else col=s;
  }
  if(uStorm>.001&&uLow<.5&&b<0.) col+=aurora(ro,rd,b,pd,hit);
  if(uNoSun<.5&&sunVis>0.){
    float cs=dot(rd,uSun), ang=acos(clamp(cs,-1.,1.));
    float disk=smoothstep(.0078,.0068,ang);
    col+=sunCol*sunVis*(disk*900.+exp(-ang*95.)*5.+exp(-ang*24.)*.45);
  }
  return col; }
void main(){
  vec3 rd=normalize(vDir), dx=dFdx(rd), dy=dFdy(rd); float px=max(length(dx),length(dy)); gW=px*max(uAlt-.3,0.); gP=px*(1.+uAlt); gDx=vec2(px,0.); gDy=vec2(0.,px);
  vec3 col=shade(rd);
  // Far away the edge of the planet and the rings are thinner than a pixel, so take more samples there.
  if(uAlt>.4&&uLow<.5&&rd.y<0.){ float D=1.+uAlt, pd=D*length(rd.xz), w=px*D*1.5; bool edge=abs(pd-1.)<w+.03;
    if(edge||(uAlt>3.&&pd<1.)||(uGiant>.5&&uAlt>1.4&&pd>1.&&pd<2.5)){ gN=1; for(int i=1;i<4;i++){ vec2 j=vec2(i==1?.5:i==2?-.25:.25,i==1?.12:i==2?.5:-.45); col+=shade(normalize(rd+dx*j.x+dy*j.y)); } col*=.25; } }
  o=vec4(col,1.);
}`;
// Cloud bands for the giant, baked once. RGB is color and A is cloud height.
const bake = /* glsl */`precision highp float; in vec2 uv; out vec4 o;
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p,int n){ float a=.5,s=0.; for(int i=0;i<n;i++){ s+=a*n3(p); p=p*2.02+5.3; a*=.52; } return s; }
float jet(float l){ return sin(l*13.)*.6+sin(l*29.+1.3)*.35+sin(l*53.+.4)*.18; }
void main(){
  float lon=(uv.x-.5)*6.2831853, lat=(uv.y-.5)*3.14159265; vec3 p=vec3(cos(lat)*cos(lon),sin(lat),-cos(lat)*sin(lon));
  float s=0.; vec3 q=p; vec2 storm=vec2(0);
  // ovals
  float spot=0.; for(int i=0;i<16;i++){ float f=float(i); float la=(h13(vec3(f,1.,2.))-.5)*1.9, lo=(h13(vec3(f,5.,3.))-.5)*6.28, R=mix(.018,.085,pow(h13(vec3(f,9.,1.)),3.)); vec3 c=vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo)); vec3 d=q-c; d.y*=1.7; float r=length(d)/R; if(r<3.){ float w=exp(-r*r*.7)*3.4*(la>0.?1.:-1.); float cs=cos(w),sn=sin(w); vec3 t=normalize(cross(vec3(0,1,0),c)), b=cross(c,t); vec2 k=vec2(dot(d,t),dot(d,b)); k=mat2(cs,sn,-sn,cs)*k; q=normalize(c+t*k.x+b*k.y/1.0); spot=max(spot,exp(-r*r*1.6)*(R>.03?1.:.55)); } }
  // each step moves the sample along the jets and through eddies
  for(int i=0;i<5;i++){ float f=float(i); float l=asin(clamp(q.y,-1.,1.)); float a=jet(l)*.05; float ca=cos(a),sa=sin(a); q.xz=mat2(ca,sa,-sa,ca)*q.xz;
    vec3 e=vec3(n3(q*vec3(7.,15.,7.)*(1.+f*.9)+f),n3(q*vec3(7.,15.,7.)*(1.+f*.9)+f+31.),n3(q*vec3(7.,15.,7.)*(1.+f*.9)+f+67.))-.5; float sh=.35+.65*abs(cos(l*13.+.6)); q=normalize(q+e*vec3(1.,.42,1.)*.075/(1.+f*.75)*sh); }
  float l=asin(clamp(q.y,-1.,1.)); float band=fbm(vec3(l*9.,.5,.2),4)*1.15+.1*sin(l*31.)+.07*sin(l*67.);
  float tex=fbm(q*vec3(22.,60.,22.),7), fil=fbm(q*vec3(10.,90.,10.)+tex*1.6,6);
  float x=clamp((band-.26)*1.5+(fil-.5)*.62,0.,1.);
  vec3 c=mix(vec3(.30,.36,.42),vec3(.55,.55,.52),smoothstep(0.,.25,x)); c=mix(c,vec3(.72,.53,.38),smoothstep(.22,.42,x)); c=mix(c,vec3(.88,.77,.62),smoothstep(.40,.62,x)); c=mix(c,vec3(.95,.92,.86),smoothstep(.62,.9,x));
  c=mix(c,vec3(.58,.31,.20),smoothstep(.58,.74,fbm(vec3(l*17.,3.,1.),3)+(fil-.5)*.3)*.72);
  c=mix(c,vec3(.34,.45,.55),smoothstep(.75,1.25,abs(l))*.75);
  c=mix(c,mix(vec3(.80,.42,.26),vec3(.97,.94,.88),h13(vec3(floor(uv.x*3.),floor(uv.y*5.),1.))),spot*.7);
  c*=.86+.3*tex; o=vec4(clamp(c,0.,1.),clamp(x*.55+tex*.5+spot*.25,0.,1.)); }`;
export function bakeGiant(r, N = 4096) {
  const rt = new THREE.WebGLRenderTarget(N, N / 2, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, anisotropy: 8 });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float; in vec3 position; out vec2 uv; void main(){ uv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: bake, depthTest: false, depthWrite: false, toneMapped: false })); m.frustumCulled = false;
  const s = new THREE.Scene(); s.add(m); r.setRenderTarget(rt); r.render(s, new THREE.Camera()); r.setRenderTarget(null); m.material.dispose(); return rt.texture;
}
const vert = /* glsl */`
out vec3 vDir; uniform mat4 uInv;
void main(){ vec4 p=uInv*vec4(position.xy,1.,1.); vDir=mat3(uInvView)*(p.xyz/p.w); gl_Position=vec4(position.xy,1.,1.); }`;

// Smooth noise that repeats, for the aurora. Four channels, two octaves each.
function auroraNoise() {
  const N = 256, d = new Uint8Array(N * N * 4), h = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
  const n = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * f * (f * (f * 6 - 15) + 10); g = g * g * g * (g * (g * 6 - 15) + 10); const H = (a, b) => h((a % p + p) % p, (b % p + p) % p, s), a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), e = H(i + 1, j + 1); return a + (b - a) * f + (c - a + (a - b - c + e) * f) * g; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 4; c++) d[(y * N + x) * 4 + c] = 255 * (n(x / 16, y / 16, 16, c + 1) * .72 + n(x / 8, y / 8, 32, c + 9) * .28);
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export class Sky {
  constructor(maps) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.u = {
      uSun: { value: new THREE.Vector3(0, 1, 0) }, uEarth: { value: new THREE.Matrix3() }, uStars: { value: new THREE.Matrix3() },
      tDay: { value: maps.day }, tNight: { value: maps.night }, tCloud: { value: maps.cloud },
      uT: { value: 0 }, uAlt: { value: ALT }, uNoSun: { value: 0 }, uZoom: { value: 1 }, uLow: { value: 0 }, uGiant: { value: maps.giant ? 1 : 0 }, uPole: { value: new THREE.Vector3(0, 1, 0) }, uInv: { value: new THREE.Matrix4() }, uInvView: { value: new THREE.Matrix4() },
      uStorm: { value: 0 }, uMag: { value: new THREE.Matrix3() }, tAur: { value: auroraNoise() },   // uStorm: aurora strength, 0 to 1. Solar storms set it.
    };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, uniforms: this.u, fragmentShader: frag,
      vertexShader: 'uniform mat4 uInvView;\n' + vert, depthWrite: false, depthTest: true, side: THREE.DoubleSide, toneMapped: false,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 900;
    this.mesh.onBeforeRender = (r, s, cam) => {
      this.u.uInv.value.copy(cam.projectionMatrixInverse); this.u.uInvView.value.copy(cam.matrixWorld);
      this.mesh.material.uniformsNeedUpdate = true;
    };
    this.sun = this.u.uSun.value; this.m = new THREE.Matrix4(); this.i3 = new THREE.Matrix3();
    // Sun, fixed among the stars. The angle to the orbit plane keeps light on the station sides.
    this.sunI = new THREE.Vector3(1, .36, .18).normalize();
    this.vis = 1; this.warm = 0; this.earthLit = 1; this.alt = ALT; // drawn altitude in planet radii. The ending raises it.
  }
  // t: seconds since the start. Sets the attitude of the sky relative to the station.
  update(t) {
    if (this.orb) this.alt = this.orb.alt(t); const th = this.th = this.angle(t);
    const a = new THREE.Vector3(1, 0, 0), b = new THREE.Vector3(0, Math.sin(INC), -Math.cos(INC));
    const up = a.clone().multiplyScalar(Math.cos(th)).addScaledVector(b, Math.sin(th));
    const fwd = a.multiplyScalar(-Math.sin(th)).addScaledVector(b, Math.cos(th));
    const right = fwd.clone().cross(up);
    this.m.makeBasis(right, up, fwd.negate());
    const M = this.u.uStars.value.setFromMatrix4(this.m);
    this.sun.copy(this.sunI).applyMatrix3(this.i3.copy(M).transpose());
    this.u.uPole.value.set(0, 1, 0).applyMatrix3(this.i3);
    const spin = t / ORBIT * Math.PI * 2 * .064 + 1.9, c = Math.cos(spin), s = Math.sin(spin);
    this.u.uEarth.value.set(c, 0, s, 0, 1, 0, -s, 0, c).multiply(M); this.u.uMag.value.set(.9816, -.1908, 0, .1908, .9816, 0, 0, 0, 1).multiply(this.u.uEarth.value);   // the magnetic pole is 11° from the pole of rotation
    const el = Math.asin(this.sun.y), dip = -Math.acos(1 / (1 + this.alt)), x = el - dip; this.u.uAlt.value = this.alt;
    this.vis = THREE.MathUtils.smoothstep(x, -.004, .05); this.warm = 1 - THREE.MathUtils.smoothstep(x, .0, .13);
    this.earthLit = THREE.MathUtils.smoothstep(this.sun.y, -.3, .75) * Math.min(1, ((1 + ALT) / (1 + this.alt)) ** 2);
    this.u.uT.value = t;
  }
  setWorld(maps) { this.u.tDay.value = maps.day; this.u.tNight.value = maps.night || maps.day; this.u.tCloud.value = maps.cloud || maps.day; this.u.uGiant.value = maps.giant ? 1 : 0; }
  // Fraction of the orbit, and where the dark part lies. For the orbit strip in the HUD.
  // Place on the orbit, in radians. orb replaces the circle when the station leaves: { angle(t), alt(t), svg(), dot(t), text(t) }. See finale.js.
  angle(t) { return this.orb ? this.orb.angle(t) : t / ORBIT * Math.PI * 2 - 1.12; }
  phase(t) { return ((t / ORBIT) % 1 + 1) % 1; }
  visAt(t) {
    const th = this.angle(t), s = this.sunI, alt = this.orb ? this.orb.alt(t) : this.alt;
    const y = Math.cos(th) * s.x + Math.sin(th) * (Math.sin(INC) * s.y - Math.cos(INC) * s.z);
    return Math.asin(y) > -Math.acos(1 / (1 + alt));
  }
}
