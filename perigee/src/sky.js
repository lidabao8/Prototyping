// Planet, rings, atmosphere, Sun, and stars, traced per pixel behind everything else.
// World axes: +Y is away from the planet, -Z is the direction of flight.
import * as THREE from 'three';
import { ORBIT, WORLDS, BODY } from './data.js';
import { moonDir } from './orbit.js';
import { VENTS } from './worldmaps.js';
export const ALT = .105;             // drawn altitude in Earth radii. Each world has its own: WORLDS[w].sky.alt
const INC = 51.6 * Math.PI / 180;
// The shader has one version for each view, so a frame pays only for the planet it shows. fall: the giant from the inside of the rings, with the ice moon in its sky.
const base = /* glsl */`
precision highp float; precision highp int;
in vec3 vDir; out vec4 o;   // vDir is in the frame of the planet: +Y is away from its center
uniform vec3 uSun; uniform mat3 uEarth; uniform sampler2D tDay, tNight, tCloud;
uniform float uT, uAlt, uNoSun, uLow; uniform vec3 uPole; uniform mat3 uSky;
uniform float uStorm; uniform mat3 uMag; uniform sampler2D tAur;
uniform float uSunK, uDust, uGR; uniform vec3 uG, uShine; uniform mat3 uMoonM; uniform vec4 uV[4]; // uSunK: the part of the Sun that shows. uG, uGR: center and size of the second body, in planet radii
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
`;
const aurora = /* glsl */`// Aurora during a solar storm. Curtains follow the magnetic oval and stand on a shell above the air.
// The ray moves in steps. Between two steps a curtain is crossed almost in a straight line, so its light has an exact integral, with no noise and no bands.
vec3 aurora(vec3 ro, vec3 rd, float b, float pd, bool hit){
  float R0=1.0140, R1=GIANT>0?1.078:1.062, d1=R1*R1-pd*pd; if(d1<0.) return vec3(0);
  float d0=R0*R0-pd*pd, h1=sqrt(d1), h0=d0>0.?sqrt(d0):0., ta=max(-b-h1,0.), t0=-b-h0, L=max(t0-ta,0.), G=hit?0.:2.*h0, T=hit?L:L+(h1-h0);
  float oval=GIANT>0?.60:.66; vec3 col=vec3(0);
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
        if(GIANT>0){                             // hydrogen: red and blue lines, with violet at the foot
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
`;
const air = /* glsl */`vec3 shade(vec3 rd){
  float D=1.+uAlt; vec3 ro=vec3(0,D,0); float L1=smoothstep(5.,1.5,uAlt), L2=smoothstep(1.2,.2,uAlt); // fine detail fades with distance
  float b=dot(ro,rd), pd=D*length(rd.xz), disc=1.-pd*pd;   // pd: closest approach to the center. This form stays exact far away
  vec3 col=vec3(0); float sunVis=1.;
  float tca=-b;
  bool hit=disc>0.&&b<0.;
  vec3 sunCol=vec3(1.,.96,.9);
  if(hit){
   if(GIANT>0){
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
    vec3 s=stars(uSky*rd);
#ifdef FALL
    s=farMoon(s,ro,rd,sunVis);
#endif
    if(GIANT>0){ vec4 R=ringAt(ro,rd,1e9); s=s*(1.-R.a)+R.rgb*R.a; sunVis*=1.-R.a*.9; }
    float a=pd-1.;
    if(b<0.&&a<.06){
      vec3 q=normalize(ro+rd*tca); float mu=dot(q,uSun);
      float x=a/.0095;                                  // height in scale units
      float lit=smoothstep(-.2,.12,mu);
      float cosS=dot(rd,uSun), mie=pow(max(cosS,0.),24.);
      float low=exp(-x*1.05), mid=exp(-pow(max(x-.5,0.)*.62,1.35)), hi=exp(-x*.34);
      vec3 dayc=vec3(.62,.80,1.)*low*1.15+vec3(.12,.36,1.)*mid*.72+vec3(.03,.10,.55)*hi*.34;
      vec3 dusk=vec3(1.,.27,.05)*low*1.5+vec3(1.,.58,.25)*exp(-pow((x-1.1)*1.1,2.))*.5+vec3(.20,.42,1.)*exp(-pow((x-3.)*.6,2.))*.32+vec3(.05,.10,.5)*hi*.2;
      if(GIANT>0){ dayc=vec3(.86,.80,.70)*low*1.1+vec3(.42,.55,.78)*mid*.6+vec3(.10,.17,.42)*hi*.34; dusk=vec3(1.,.30,.07)*low*1.6+vec3(1.,.62,.32)*exp(-pow((x-1.1)*1.1,2.))*.5+vec3(.34,.36,.72)*exp(-pow((x-3.)*.6,2.))*.3+vec3(.08,.08,.4)*hi*.2; }
      vec3 at=mix(dusk,dayc,smoothstep(-.02,.24,mu))*lit*(1.+mie*5.);
      float ext=exp(-low*4.-mid*.5); s*=ext; sunVis*=mix(0.,1.,smoothstep(.0,.02,a));
      sunCol=mix(vec3(1.,.25,.04),sunCol,smoothstep(.0,.022,a));
      float ag=exp(-pow((a-.0145)/.0013,2.));           // airglow
      at+=ag*mix(vec3(.10,.24,.10),vec3(.20,.12,.30),float(GIANT))*.16*(1.-lit*.9);
      at+=exp(-x*.8)*vec3(.002,.004,.01);
      at*=min(1.,.012/max(gP,1e-5)); col=s+at;           // far away the air is thinner than a pixel
    } else col=s;
  }
  #ifdef AURORA
  if(uStorm>.001&&uLow<.5&&b<0.) col+=aurora(ro,rd,b,pd,hit);
#endif
  if(uNoSun<.5&&sunVis>0.){
    float cs=dot(rd,uSun), ang=acos(clamp(cs,-1.,1.));
    float disk=smoothstep(.0078,.0068,ang);
    col+=sunCol*sunVis*uSunK*(disk*900.+exp(-ang*95.)*5.+exp(-ang*24.)*.45);
  }
  return col; }
`;
const main = /* glsl */`void main(){
  vec3 rd=normalize(vDir), dx=dFdx(rd), dy=dFdy(rd); float px=max(length(dx),length(dy)); gW=px*max(uAlt-.3,0.);
#if defined(FALL)||GROUND>0
  gX=px;
#endif
  gP=px*(1.+uAlt); gDx=vec2(px,0.); gDy=vec2(0.,px);
  vec3 col=shade(rd);
  // Far away the edge of the planet and the rings are thinner than a pixel, so take more samples there.
  if((uAlt>.4||CRISP>0)&&uLow<.5&&rd.y<0.){ float D=1.+uAlt, pd=D*length(rd.xz), w=px*D*1.5; bool edge=abs(pd-1.)<w+(CRISP>0?.0:.03);
    if(edge||(uAlt>3.&&pd<1.)||(GIANT>0&&uAlt>1.4&&pd>1.&&pd<2.5)){ gN=1; for(int i=1;i<4;i++){ vec2 j=vec2(i==1?.5:i==2?-.25:.25,i==1?.12:i==2?.5:-.45); col+=shade(normalize(rd+dx*j.x+dy*j.y)); } col*=.25; } }
  o=vec4(col,1.);
}`;
// Ground of a solid world. Noise with its slope, and craters with their slope, so that the light is right at every size.
const ground = /* glsl */`
float gX=0.; // angle of one pixel
vec4 nd(vec3 x){ vec3 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  float a=h13(i),b=h13(i+vec3(1,0,0)),c=h13(i+vec3(0,1,0)),d=h13(i+vec3(1,1,0)),e=h13(i+vec3(0,0,1)),f1=h13(i+vec3(1,0,1)),g=h13(i+vec3(0,1,1)),h=h13(i+1.);
  float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f1,k7=-a+b+c-d+e-f1-g+h;
  return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,du*(vec3(k1,k2,k3)+u.yzx*vec3(k4,k5,k6)+u.zxy*vec3(k6,k4,k5)+k7*u.yzx*u.zxy)); }
vec4 pits(vec3 p,float f,float dens,float deep){ // slope (xyz) and height
  vec3 q=p*f, b=floor(q-.5); vec4 r=vec4(0.);
  for(int i=0;i<8;i++){ vec3 c=b+vec3(float(i&1),float((i>>1)&1),float((i>>2)&1)), k=h33(c+3.); if(k.z>dens) continue; vec3 v=c+.5+(k.yzx-.5)*.6; float R=mix(.10,.34,k.x*k.x), dn=abs(length(v)-f); if(dn>=R*.96) continue; R*=sqrt(1.-dn*dn/(R*R)); v=normalize(v)*f;
    vec3 d=q-v; float L=length(d), x=L/R; if(x>1.9) continue; float z=deep*mix(.4,1.,k.y), e=x-1., s=x<1.?34.:7., rim=.30*exp(-e*e*s), fl=k.y>.55?.60:.12, dh=(x<fl?0.:x<1.?2.1*x*smoothstep(1.02,.86,x):0.)-2.*e*s*rim; r.xyz+=d/max(L,1e-4)*dh*z; r.w+=(x<1.?-min(1.05*(1.-x*x),fl<.3?1.:.67):0.)+rim; }
  return r; }
void mapAt(vec3 e,out vec2 uv,out vec2 dx,out vec2 dy){ uv=uvOf(e); dx=gN>0?gDx:dFdx(uv); dy=gN>0?gDy:dFdy(uv); if(abs(dx.x)>.5) dx.x-=sign(dx.x); if(abs(dy.x)>.5) dy.x-=sign(dy.x); gDx=dx; gDy=dy; }
vec3 east(vec3 e){ return normalize(vec3(e.z,0.,-e.x)+vec3(1e-6,0.,0.)); }
`;
const mars = /* glsl */`
// The small dark moon: an ellipsoid with craters. uG is its center from the camera.
vec3 rockMoon(vec3 s,vec3 rd,inout float sv){
  float dm=length(uG), c=dot(rd,uG)/dm; if(c<0.||1.-c*c>1.7*uGR*uGR/(dm*dm)) return s; vec3 ax=vec3(1.30,.90,1.08)*uGR; mat3 M=uMoonM; vec3 o=M*(-uG)/ax, d=M*rd/ax; float a=dot(d,d), b=dot(o,d), q=b*b-a*(dot(o,o)-1.), cov=smoothstep(-1.,1.,q/(a*max(2.6*gX*dm/uGR,1e-5))+.0); if(cov<=0.) return s; float t=(-b-sqrt(max(q,0.)))/a; vec3 p=o+d*t;
  vec4 g=pits(p,1.7,.75,.62)+pits(p,3.7,.8,.5)+pits(p,8.,.7,.42); vec4 w=nd(p*5.); vec3 x=p-vec3(.93,.12,.34); float l=length(x)/.42; if(l<1.5){ float e=l-1.; g.xyz+=normalize(x+1e-4)*(l<1.?1.35*l:0.)-normalize(x+1e-4)*2.*e*8.*.3*exp(-e*e*8.)*.9; }  // one crater is almost as large as the moon
  vec3 n=normalize(p/ax*uGR-g.xyz*.9-(w.yzw)*.13), sb=M*uSun; float m=max(dot(n,sb),0.), gr=smoothstep(.6,.9,n3(vec3(p.y*9.,p.z*22.,1.)));
  vec3 D=vec3(0.,1.+uAlt,0.)+uG; float bs=dot(D,uSun), lit=bs<0.?smoothstep(.99,1.01,sqrt(max(dot(D,D)-bs*bs,0.))):1.; // in the shadow of the planet
  vec3 k=vec3(.165,.138,.116)*(.75+.5*w.x)*(1.-gr*.15); vec3 col=k*(m*lit*1.25+vec3(.10,.055,.03)*max(dot(n,M*vec3(0.,-1.,0.)),0.)*.35+.004); sv*=1.-cov; return mix(s,col,cov); }
// Dust clouds. x: cover, yzw: slope for the light
float dustK=.5; // how high a place on the dust is
vec4 puffs(vec3 q){ vec3 b=floor(q-.5), g=vec3(0.); float s=1e-5; for(int i=0;i<8;i++){ vec3 c=b+vec3(float(i&1),float((i>>1)&1),float((i>>2)&1)), k=h33(c+.5), d=q-c-.5-(k-.5)*.64; float w=exp(-10.*dot(d,d))*(.35+k.z); s+=w; g+=w*d; } return vec4(clamp(1.+log(s)*.32,0.,1.),-g/s*2.); } // round tops with narrow gaps between them, and their slope
vec4 dustAt(vec3 e,float fp){ vec3 q=e*3.1+vec3(uT*.0011,0.,uT*.0007); vec4 a=nd(q+vec3(4.,0.,9.)), b=nd(q*2.3+a.yzw*.25), c=nd(q*6.1+b.yzw*.42+uT*.004); vec3 w=q+b.yzw*.05+c.yzw*.030; vec4 d=nd(w*15.+uT*.006), P=puffs(w*14.+d.yzw*.10), F=130.*fp<.7?puffs(w.yzx*42.+d.yzw*.30):vec4(.5,0.,0.,0.), H=nd(w*118.+d.yzw*.8);
  float up=smoothstep(.40,.62,b.x*.55+c.x*.45), k=a.x*.46+b.x*.26+c.x*.16+d.x*.12; dustK=mix(.52,P.x*.50+F.x*.38+H.x*.12,up*.85+.15); // the columns stand where the dust is thick. Between them it lies flat
  return vec4(smoothstep(1.02-uDust*.98,1.20-uDust*.98,k+.32),a.yzw*.16+b.yzw*.24+c.yzw*.30+d.yzw*.24+(P.yzw*.52+F.wyz*.50)*up+H.yzw*(.10+.16*up)); }
vec3 shade(vec3 rd){
  float D=1.+uAlt; vec3 ro=vec3(0,D,0); float b=dot(ro,rd), pd=D*length(rd.xz), disc=1.-pd*pd, sv=1.; vec3 col=vec3(0.), sc=vec3(1.,.95,.88); bool hit=disc>0.&&b<0.; float cosS=dot(rd,uSun);
  if(hit){
    float t=-b-sqrt(max(disc,0.)); vec3 n=ro+rd*t, e=uEarth*n, v=-rd, sb=uEarth*uSun; vec2 uv,dx,dy; mapAt(e,uv,dx,dy); float mu=dot(n,uSun), cosv=max(dot(n,v),0.), fp=gX*t/max(cosv,.10);
    vec4 T=samp(tDay,uv,dx,dy), N=samp(tNight,uv,dx,dy); vec3 alb=T.rgb*T.rgb, E=east(e), No=cross(e,E); vec2 sl=(N.rg-.5)*2.; vec3 g=E*sl.x+No*sl.y; float ro_=min(N.b*2.,1.), dk=max(N.b*2.-1.,0.)*.0+smoothstep(.30,.12,dot(alb,vec3(.4)));
    vec4 du=uDust>.004?dustAt(e,fp):vec4(0.); float cov=du.x*min(uDust*3.,1.);
    if(cov<.97&&uLow<.5){                         // detail finer than the map, down to a pixel
      float mk=n3(e*13.+5.), mm=smoothstep(.38,.62,mk), f=150., a=.26, h=0.; mat3 Q=mat3(.80,.36,-.48,-.60,.48,-.64,0.,.80,.60); vec3 qe=e; for(int i=0;i<5;i++){ float w=1.-smoothstep(.22,.60,f*fp); if(w<=0.) break; vec4 q=nd(qe*f+float(i)*11.); float r=i==1||i==3?(q.x>.5?-1.:1.)*1.1:1.; vec3 qg=q.yzw*r; for(int j=0;j<i;j++) qg=transpose(Q)*qg; g+=qg*a*w*(.18+.42*ro_+.55*mm); h+=(r==1.?q.x-.5:(.25-abs(q.x-.5))*1.3)*w*(1.1+.5*mm); f*=2.31; a*=.88; qe=Q*qe; } // each octave is turned, so the grid of the noise does not show
      float w=1.-smoothstep(.10,.34,120.*fp); if(w>0.){ vec4 q=pits(e,120.,(.06+.40*ro_)*(.3+1.1*n3(e*8.+40.)),.62); g+=q.xyz*w; h+=q.w*.16*w; } w=1.-smoothstep(.10,.34,370.*fp); if(w>0.){ vec4 q=pits(e,370.,(.05+.42*ro_)*smoothstep(.35,.75,n3(e*19.+2.))*1.5,.58); g+=q.xyz*w; h+=q.w*.12*w; }
      float dn=1.-smoothstep(.2,.5,900.*fp); if(dn>0.&&dk>.01){ float r=dot(e,normalize(vec3(.3,1.,.2)))*2600.+n3(e*330.)*7.; g+=No*cos(r)*.35*dk*dn*smoothstep(.45,.6,n3(e*95.+4.)); }  // dunes on dark sand
      alb*=clamp(1.+h*.62,.45,1.6); }
    g-=e*dot(e,g); vec3 nb=normalize(e-g*1.35); float ml=dot(nb,sb), sh=1.;
    if(mu>-.05&&mu<.75&&uLow<.5){ vec3 td=sb-e*mu; td/=max(length(td),.05); float s1=samp(tDay,uvOf(normalize(e+td*.0045)),dx,dy).a, s2=samp(tDay,uvOf(normalize(e+td*.0120)),dx,dy).a, tn=max(mu,.02)/sqrt(1.-min(mu*mu,.99)); // long shadows of rims and walls
      sh=1.-smoothstep(0.,.006,(s1-T.a)/22.-.0045*tn*.62)*.8; sh*=1.-smoothstep(0.,.010,(s2-T.a)/22.-.0120*tn*.62)*.8; }
    float day=smoothstep(-.10,.12,mu), dir=max(ml,0.)*smoothstep(-.03,.05,mu)*sh; vec3 warm=mix(vec3(.95,.52,.34),vec3(1.,.96,.90),smoothstep(-.02,.30,mu));
    vec3 q=alb*(warm*dir*1.18+day*vec3(.060,.043,.034)*(1.+.6*max(mu,0.)));
    float ci=N.a*N.a*1.3; ci=clamp(ci*(1.-uDust),0.,.92); q=mix(q,mix(vec3(.75,.50,.42),vec3(.86,.89,.95),smoothstep(.0,.3,mu))*(max(mu,0.)*.86+day*.05),ci*.80);                                     // thin ice cloud
    if(cov>0.){ vec3 gd=du.yzw-e*dot(e,du.yzw), nc=normalize(e-gd*1.7); float mc=max(dot(nc,sb),0.)*smoothstep(-.04,.10,mu); float th=n3(e*7.+vec3(uT*.002,0.,0.))*.5+n3(e*23.+gd*2.)*.32+n3(e*71.+gd*3.)*.18; vec3 dc=mix(vec3(.36,.175,.078),vec3(.68,.42,.23),smoothstep(.30,.68,th))*mix(.62,1.22,smoothstep(.25,.80,dustK)); q=mix(q,dc*(warm*mc*1.10+day*.075),cov*.985); }
    q+=(alb*vec3(.0032,.0026,.0024)+vec3(.00045,.00032,.00026)*(1.+3.*cov))*(1.-day);                       // starlight on the night side
    float path=1./(cosv+.055), hz=1.-exp(-path*(.030+.085*uDust)); float fw=pow(max(cosS,0.),10.);
    vec3 hc=mix(vec3(.30,.27,.33),vec3(.70,.46,.30),smoothstep(-.02,.30,mu))*smoothstep(-.16,.24,mu); hc+=vec3(.20,.38,.78)*fw*smoothstep(-.12,.02,mu)*smoothstep(.35,.05,mu)*.9;
    col=mix(q,hc*.86,max(hz*(.55+.45*uDust),exp(-cosv*20.)*.92)); sv=0.;
  } else {
    vec3 s=stars(uSky*rd); s=rockMoon(s,rd,sv); float a=pd-1.;
    if(b<0.&&a<.075){
      vec3 q=normalize(ro-rd*b); float mu=dot(q,uSun), x=a/(.0062*(1.+.55*uDust)), lit=smoothstep(-.20,.12,mu), f8=pow(max(cosS,0.),8.), f60=pow(max(cosS,0.),60.);
      float low=exp(-x*1.02), mid=exp(-pow(max(x-.4,0.)*.55,1.5)), hi=exp(-x*.30), l1=exp(-pow((x-3.35)*2.6,2.))*(.5+.5*n3(uEarth*q*7.)), l2=exp(-pow((x-4.7)*3.4,2.))*n3(uEarth*q*5.+9.);
      vec3 dayc=vec3(.78,.50,.31)*low*.80+vec3(.46,.33,.27)*mid*.30+vec3(.08,.13,.25)*hi*.30+vec3(.46,.58,.80)*(l1*.115+l2*.06);
      vec3 dusk=vec3(.46,.23,.15)*low*.75+vec3(.22,.34,.62)*mid*.44+vec3(.10,.22,.60)*hi*.34+vec3(.40,.58,.92)*(l1*.20+l2*.10); // fine dust scatters blue light forward, so the twilight is blue
      dusk*=1.+f8*1.6; dusk+=vec3(.22,.48,1.)*(mid*.9+low*.8+hi*.3)*(f8*.9+f60*3.2);
      vec3 at=mix(dusk,dayc,smoothstep(.0,.26,mu))*lit; at=mix(at,at*vec3(1.12,.92,.72)+vec3(.30,.17,.09)*mid*lit*.5,uDust);
      float ext=exp(-low*4.5-mid*.35*(1.+2.*uDust)); s*=ext; sv*=smoothstep(.0,.014,a); sc=mix(vec3(.62,.72,1.),sc,smoothstep(.0,.020,a));
      at+=exp(-pow((a-.024)/.0016,2.))*vec3(.05,.11,.045)*.10*(1.-lit*.9)+exp(-x*.6)*vec3(.0022,.0016,.0014); at*=min(1.,.010/max(gP,1e-5)); col=s+at;
    } else col=s;
  }
  if(uNoSun<.5&&sv>0.){ float an=acos(clamp(cosS,-1.,1.)); col+=sc*sv*(smoothstep(.0060,.0052,an)*760.+exp(-an*105.)*4.+exp(-an*26.)*.34); }
  return col; }
`;
const giantFar = /* glsl */`
// The giant from far away: o is the camera in its frame and in its radii. The color, and how much of the pixel it covers.
vec4 bigG(vec3 o,vec3 rd,out float T1){
  float b=dot(o,rd), D=length(o), pd=length(cross(o,rd)), px=gX*D; T1=1e9; if(b>0.||pd>1.075) return vec4(0.); float cov=smoothstep(1.+px*.8,1.-px*.8,pd), t=-b-sqrt(max(1.-pd*pd,0.)); vec3 c=vec3(0.), sun=uSun;
  if(cov>0.){ T1=t; vec3 n=normalize(o+rd*t), e=uMoonM*n; float mu=dot(n,sun), day=smoothstep(-.10,.14,mu), cv=max(dot(n,-rd),0.), lod=max(log2(px/max(cv,.22)*651.9),0.); vec4 X=textureLod(tCloud,uvOf(e),lod); vec3 so=uMoonM*normalize(n+(sun-n*mu)*.0042/max(mu+.14,.14)); float hs=textureLod(tCloud,uvOf(so),lod).a, rel=clamp((X.a-hs)*2.2,-.5,.5);
    vec3 alb=X.rgb*X.rgb, warm=mix(vec3(1.,.40,.16),vec3(1.,.97,.93),smoothstep(-.02,.32,mu)); float rs=0.,sn=dot(sun,uPole),k=-dot(n,uPole)/sn; if(k>0.) rs=ringD(length(n+sun*k));
    c=alb*warm*(max(mu,0.)*1.12+day*.06)*(1.+rel)*(1.-rs*.80); if(day<.99){ vec3 ce=floor(e*22.), r3=h33(ce+floor(uT*.6)*3.1); float tw=fract(uT*.6); vec3 lp=normalize((ce+.4+.2*r3.yzx)/22.); c+=step(.986,r3.x)*exp(-tw*7.)*(1.-day)*vec3(.5,.55,1.)*exp(-length(e-lp)*140.)*.7; c+=alb*vec3(.0032,.0036,.005)*(1.-day); }
    float hz=1.-exp(-.07/(cv+.07)); vec3 hc=mix(vec3(.80,.30,.12),vec3(.60,.66,.74),smoothstep(-.05,.28,mu))*smoothstep(-.17,.22,mu); c=mix(c,hc*.95,hz); }
  float a=max(pd-1.,0.), x=a/.0095; vec3 q=normalize(o-rd*b); float mu=dot(q,sun), lit=smoothstep(-.24,.12,mu), cs=max(dot(rd,sun),0.), m1=pow(cs,24.), m2=pow(cs,180.), lo=exp(-x*1.05), mi=exp(-pow(max(x-.5,0.)*.62,1.35)), hi=exp(-x*.34);
  vec3 dayc=vec3(.86,.80,.70)*lo*1.1+vec3(.42,.55,.78)*mi*.6+vec3(.10,.17,.42)*hi*.34, dusk=vec3(1.,.30,.07)*lo*1.6+vec3(1.,.62,.32)*exp(-pow((x-1.1)*1.1,2.))*.5+vec3(.34,.36,.72)*exp(-pow((x-3.)*.6,2.))*.3; vec3 at=mix(dusk,dayc,smoothstep(-.02,.24,mu))*lit*(1.+m1*3.+m2*9.); at+=vec3(1.,.21,.045)*(lo*1.1+exp(-x*.7)*.35)*smoothstep(-.50,-.02,mu)*pow(cs,5.)*.55*(1.-lit); // high haze carries a little red light around the edge, so an eclipse has a ring. When the Sun is just behind the edge, the air there glows red
  return vec4(mix(at*min(1.,.012/max(px,1e-5)),c,cov),max(cov,exp(-x*1.4)*.8)); }
`;
const ice = giantFar + /* glsl */`
float hg(float c){ return .055+.70/pow(1.50-1.40*c,1.5)*.13+pow(max(c,0.),90.)*1.6; } // ice grains send most light forward
// Geysers. A ray crosses each jet almost in a straight line, so its light has an exact integral. No steps, no noise.
uniform vec4 uJA[12], uJF[12]; uniform vec3 uVX[4]; // each vent has one wide jet and two thin ones. uJA: its axis, and its height. uJF: its foot, and its width
float ss(float x){ return x/sqrt(1.+x*x); }
float hot; // the light that the ice grains send to the camera. It is the same for all jets, and is made once
// Light of one jet. x2: how far the ray is from it, in widths, squared
vec3 jet(vec3 ro,vec3 rd,float tm,vec4 J,vec4 K,vec3 X,vec4 V,float k,out float x2){
  vec3 w0=ro-K.xyz; float b=dot(rd,J.xyz), d=dot(rd,w0), e=dot(J.xyz,w0), dn=max(1.-b*b,.012), s=(b*e-d)/dn, g=e+b*s, sm=clamp(s,0.,tm), h=max(e+b*sm,0.), w=(.010+.30*pow(h,.85))*K.w; x2=(dot(w0,w0)+s*(2.*d+s)-g*g)/(w*w); if(x2>4.6) return vec3(0.);
  float sn=sqrt(dn), rho=exp(-h/J.w-x2)*.0062/((w+.004)*sn); if(rho<2e-4) return vec3(0.); float z=1.4*sn/w; rho=(rho-2e-4)*.5*(ss(z*(tm-s))+ss(z*s));
  vec3 q=ro+rd*sm, r=q-K.xyz; if(hot<0.) hot=hg(dot(rd,uSun))*uSunK*11.; vec2 c=vec2(dot(r,X),dot(r,cross(V.xyz,X)))/w; vec4 N=textureLod(tAur,c*.13+vec2(h*.42-uT*.0045,k),0.); rho*=mix(1.,.15+1.1*N.r+1.6*N.b*N.g,smoothstep(.02,.09,h)*.8); // the coordinates widen with the jet, so the noise makes streaks along it
  float bs=dot(q,uSun), lit=bs<0.?smoothstep(.995,1.035,sqrt(max(dot(q,q)-bs*bs,0.))):1.; return rho*V.w*(vec3(.93,.97,1.05)*(lit*hot)+uShine*.42); }
vec3 plumes(vec3 ro,vec3 rd,float tm){ // the vents are sorted: the nearest is first. Far from the wide jet there are no thin ones
  vec3 L=vec3(0.); float x2,y; hot=-1.;
${[0, 1, 2, 3].map(i => `  if(uV[${i}].w>0.){ L+=jet(ro,rd,tm,uJA[${i * 3}],uJF[${i * 3}],uVX[${i}],uV[${i}],${(i * .21).toFixed(2)},x2); if(x2<11.5) L+=jet(ro,rd,tm,uJA[${i * 3 + 1}],uJF[${i * 3 + 1}],uVX[${i}],uV[${i}],${(i * .21 + .37).toFixed(2)},y)+jet(ro,rd,tm,uJA[${i * 3 + 2}],uJF[${i * 3 + 2}],uVX[${i}],uV[${i}],${(i * .21 + .74).toFixed(2)},y); }`).join('\n')}
  return L; }
vec3 shade(vec3 rd){
  float D=1.+uAlt; vec3 ro=vec3(0,D,0); float b=dot(ro,rd), pd=D*length(rd.xz), disc=1.-pd*pd, sv=1., tm=1e3; vec3 col=vec3(0.), gd=normalize(uG); bool hit=disc>0.&&b<0.;
  if(hit){
    float t=-b-sqrt(max(disc,0.)); tm=t; vec3 n=ro+rd*t, e=uEarth*n, v=-rd, sb=uEarth*uSun, gb=uEarth*gd; vec2 uv,dx,dy; mapAt(e,uv,dx,dy); float mu=dot(n,uSun), cosv=max(dot(n,v),0.), fp=gX*t/max(cosv,.10);
    vec4 T=samp(tDay,uv,dx,dy), N=samp(tNight,uv,dx,dy); vec3 alb=T.rgb*T.rgb, E=east(e), No=cross(e,E); vec2 sl=(N.rg-.5)*2.; vec3 g=E*sl.x+No*sl.y; float ro_=N.b, bl=clamp((alb.b-alb.r)*2.4,0.,1.);
    if(uLow<.5){ float f=95., a=.20, h=0.; for(int i=0;i<5;i++){ float w=1.-smoothstep(.22,.60,f*fp); if(w<=0.) break; vec4 q=nd(e*f+float(i)*7.); float r=i>0&&i<3?1.:0., sg=q.x>.5?-1.:1.; g+=mix(q.yzw,q.yzw*sg*1.3,r)*a*w; h+=(q.x-.5)*w; f*=2.31; a*=.90; }
      float w=1.-smoothstep(.12,.40,130.*fp); if(w>0.){ vec3 q=e*88.+nd(e*31.).yzw*1.1, bq=floor(q-.5), n1=vec3(0.),n2=vec3(0.); float d1=9.,d2=9.; for(int i=0;i<8;i++){ vec3 c=bq+vec3(float(i&1),float((i>>1)&1),float((i>>2)&1)), v=c+.15+.7*h33(c)-q; float d=dot(v,v); if(d<d1){ d2=d1; n2=n1; d1=d; n1=v; } else if(d<d2){ d2=d; n2=v; } }
        vec3 en=n2-n1; float L1=length(en), ed=(d2-d1)/(2.*max(L1,.1)), k1=exp(-ed*ed*620.)*smoothstep(.36,.60,n3(e*23.+3.))*smoothstep(1.3,.8,L1); // plates of ice, with fine blue cracks between them
        g+=en/L1*k1*.75*w; float k=k1*w*(1.-N.a*.5); alb=mix(alb,vec3(.30,.55,.70),k*.62); }
      w=1.-smoothstep(.10,.34,170.*fp); if(w>0.&&ro_>.3){ vec4 q=pits(e,170.,(ro_-.25)*.62,.42); g+=q.xyz*w; h+=q.w*.05*w; }
      alb*=clamp(1.+h*.20,.7,1.2); }
    g-=e*dot(e,g); vec3 nb=normalize(e-g*.88); float ml=max(dot(nb,sb),0.), sh=1.;
    if(mu>-.02&&mu<.6&&uLow<.5){ vec3 td=sb-e*mu; td/=max(length(td),.05); float s1=samp(tDay,uvOf(normalize(e+td*.0055)),dx,dy).a, s2=samp(tDay,uvOf(normalize(e+td*.0150)),dx,dy).a, tn=max(mu,.015)/sqrt(1.-min(mu*mu,.99)); sh=1.-smoothstep(0.,.005,(s1-T.a)/30.-.0055*tn*.6)*.9; sh*=1.-smoothstep(0.,.009,(s2-T.a)/30.-.0150*tn*.6)*.9; }
    // fresh ice sends light back to where it came from, so the full side looks flat, and there is no air: the edge of the night is hard
    float op=1.+.16*pow(max(dot(v,uSun),0.),6.), lm=mix(ml,ml*2./max(ml+cosv,.08)*.62,.35), dir=min(lm,1.1)*smoothstep(-.004,.012,mu)*sh*uSunK*op; vec3 hv=normalize(v+uSun); float gl=pow(max(dot(normalize(mix(n,normalize(n+(nb-e)*.5),.5)),hv),0.),46.)*bl*.55*uSunK*smoothstep(0.,.05,mu);
    col=alb*(vec3(1.,1.005,1.02)*dir*1.42+uShine*max(dot(nb,gb),0.)*(.75+.25*max(dot(n,gd),0.))+vec3(.0020,.0025,.0034))+gl*vec3(.8,.95,1.)+vec3(.30,.25,.19)*alb*(1.-uSunK)*.040*max(dot(n,gd)*.8+.2,0.); // in an eclipse only the rings give light
    sv=0.;
  } else {
    col=stars(uSky*rd); vec3 o=(ro-uG)/uGR; float T1; vec4 G=bigG(o,rd,T1), R=vec4(0.); if(abs(dot(rd,uPole))>1e-5){ float tr=-dot(o,uPole)/dot(rd,uPole); gW=gX*max(tr,.5)*clamp(.45/max(abs(dot(rd,uPole)),.004),1.,60.); R=ringAt(o,rd,1e9); if(tr>T1) R=vec4(R.rgb,R.a*(1.-smoothstep(1.+gX*2.,1.-gX*2.,length(cross(o,rd))))); }
    col=col*(1.-G.a)+G.rgb; col=mix(col,R.rgb,R.a); sv=(1.-R.a*.9)*(1.-smoothstep(.0,.5,G.a));
  }
  if(uLow<.5) col+=plumes(ro,rd,tm); else col+=plumes(ro,rd,tm)*.6;
  if(uNoSun<.5&&sv>0.&&uSunK>0.){ float an=acos(clamp(dot(rd,uSun),-1.,1.)); col+=vec3(1.,.97,.92)*sv*(smoothstep(.0052,.0045,an)*620.*smoothstep(0.,.3,uSunK)+(exp(-an*110.)*3.6+exp(-an*27.)*.28)*uSunK); }
  return col; }
`;
const farMoon = /* glsl */`
float gX=0.;
// The ice moon from the way down to the giant. uG and uGR are in radii of the giant.
vec3 farMoon(vec3 s,vec3 ro,vec3 rd,inout float sv){
  vec3 o=(ro-uG)/uGR; float b=dot(o,rd), D=length(o), pd=length(cross(o,rd)), px=gX*D; if(b>0.||pd>1.+px*1.5) return s; float cov=smoothstep(1.+px*.9,1.-px*.9,pd); vec3 n=normalize(o+rd*(-b-sqrt(max(1.-pd*pd,0.)))), e=uMoonM*n; float mu=dot(n,uSun);
  vec3 T=textureLod(tNight,uvOf(e),max(log2(px/max(dot(n,-rd),.22)*651.9),0.)).rgb; vec3 c=T*T*(max(mu,0.)*.98*smoothstep(-.01,.02,mu)+uShine*max(dot(n,normalize(-uG)),0.)+.0025); sv*=1.-cov; return mix(s,c,cov*min(1.,1.2/max(px,1e-3))); }
`;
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
void main(){ vec4 p=uInv*vec4(position.xy,1.,1.); vDir=uTilt*(mat3(uInvView)*(p.xyz/p.w)); gl_Position=vec4(position.xy,1.,1.); }`;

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
      uSun: { value: new THREE.Vector3(0, 1, 0) }, uSky: { value: new THREE.Matrix3() }, uTilt: { value: new THREE.Matrix3() }, uEarth: { value: new THREE.Matrix3() }, uStars: { value: new THREE.Matrix3() },
      tDay: { value: maps.day }, tNight: { value: maps.night }, tCloud: { value: maps.cloud },
      uT: { value: 0 }, uAlt: { value: ALT }, uNoSun: { value: 0 }, uZoom: { value: 1 }, uLow: { value: 0 }, uPole: { value: new THREE.Vector3(0, 1, 0) }, uInv: { value: new THREE.Matrix4() }, uInvView: { value: new THREE.Matrix4() },
      uStorm: { value: 0 }, uMag: { value: new THREE.Matrix3() }, tAur: { value: auroraNoise() },   // uStorm: aurora strength, 0 to 1. Solar storms set it.
      uSunK: { value: 1 }, uDust: { value: 0 }, uG: { value: new THREE.Vector3(0, 0, 9) }, uGR: { value: 1 }, uShine: { value: new THREE.Vector3() }, uMoonM: { value: new THREE.Matrix3() }, uV: { value: new Float32Array(16) }, uJA: { value: new Float32Array(48) }, uJF: { value: new Float32Array(48) }, uVX: { value: new Float32Array(12) },
    };
    this.vs = 'uniform mat4 uInvView; uniform mat3 uTilt;\n' + vert; this.kinds = {}; this.mesh = new THREE.Mesh(g, this.kind('giant'));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 900;
    this.mesh.onBeforeRender = (r, s, cam) => {
      this.u.uInv.value.copy(cam.projectionMatrixInverse); this.u.uInvView.value.copy(cam.matrixWorld);
      this.mesh.material.uniformsNeedUpdate = true;
    };
    this.sun = new THREE.Vector3(0, 1, 0); this.m = new THREE.Matrix4(); this.i3 = new THREE.Matrix3(); this.p3 = new THREE.Matrix3(); this.e3 = new THREE.Matrix3(); this.g3 = new THREE.Vector3(); this.f = { up: V(), fwd: V(), right: V() };
    this.sunI = new THREE.Vector3(); this.W = WORLDS.giant; this.month = 0; // the Sun, fixed among the stars. The angle to the orbit plane keeps light on the station sides.
    this.vis = 1; this.warm = 0; this.earthLit = 1; this.alt = ALT; this.eclipse = 0; this.plume = 0; this.dust = 0; // alt: drawn altitude in planet radii. The ending raises it. eclipse, plume, dust: 0 to 1
    this.setWorld({}, 'giant');
  }
  kind(k) { const M = this.kinds, d = { giant: '#define GIANT 1\n#define CRISP 0\n#define GROUND 0\n#define AURORA\n', earth: '#define GIANT 0\n#define CRISP 0\n#define GROUND 0\n#define AURORA\n', fall: '#define GIANT 1\n#define CRISP 0\n#define GROUND 0\n#define FALL\n', mars: '#define GIANT 0\n#define CRISP 0\n#define GROUND 1\n', ice: '#define GIANT 1\n#define CRISP 1\n#define GROUND 1\n' }[k];
    return M[k] ||= new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, fragmentShader: d + base + (k === 'mars' ? ground + mars : k === 'ice' ? ground + ice : (k === 'fall' ? farMoon : aurora) + air) + main, vertexShader: this.vs, depthWrite: false, depthTest: true, side: THREE.DoubleSide, toneMapped: false }); }
  // t: seconds since the start. Sets the attitude of the sky relative to the station.
  // Three frames: the stars (y is the pole), the planet (+Y away from its center, -Z along the flight), and the station. The last two are the same, unless the station turns from one body to another (orb.att).
  update(t) {
    const u = this.u, o = this.orb, W = this.W, f = this.f, S = W.sky; if (o) this.alt = o.alt(t); const th = this.th = this.angle(t), l = this.moon(t);
    if (!o?.frame?.(t, f)) { f.up.set(Math.cos(th), Math.sin(th) * SI, -Math.sin(th) * CI); f.fwd.set(-Math.sin(th), Math.cos(th) * SI, -Math.cos(th) * CI); } f.right.copy(f.fwd).cross(f.up);
    this.m.makeBasis(f.right, f.up, X.copy(f.fwd).negate()); const P = u.uSky.value.setFromMatrix4(this.m), I = this.i3.copy(P).transpose(), A = u.uStars.value.copy(P); if (o?.att) A.copy(o.att(t, P)); u.uTilt.value.copy(I).multiply(A);
    u.uSun.value.copy(this.sunI).applyMatrix3(I); this.sun.copy(this.sunI).applyMatrix3(this.p3.copy(A).transpose());
    u.uPole.value.set(0, 1, 0).applyMatrix3(I); const out = !!o?.out?.(t), spin = W.month ? out ? 1.2 : -l : S.at - t / ORBIT * Math.PI * 2 * S.spin, c = Math.cos(spin), s = Math.sin(spin);
    u.uEarth.value.set(c, 0, s, 0, 1, 0, -s, 0, c).multiply(P); u.uMag.value.set(.9816, -.1908, 0, .1908, .9816, 0, 0, 0, 1).multiply(u.uEarth.value);   // the magnetic pole is 11° from the pole of rotation
    const y = u.uSun.value.y, el = Math.asin(y), dip = -Math.acos(1 / (1 + this.alt)), x = el - dip, k = W.month && !out; u.uAlt.value = this.alt; this.eclipse = 0; u.uSunK.value = 1;
    this.vis = THREE.MathUtils.smoothstep(x, -.004, k ? .018 : .05); this.warm = 1 - THREE.MathUtils.smoothstep(x, .0, .13);
    this.earthLit = THREE.MathUtils.smoothstep(y, -.3, .75) * Math.min(1, ((1 + S.alt) / (1 + this.alt)) ** 2) * (out ? 1 : S.glow);
    if (W.month) this.moonSky(t, l, out, I); if (S.phobos) this.phobos(t, th, I);
    if (this.mesh.material !== this.kind(out ? 'fall' : this.key)) { this.mesh.material = this.kind(out ? 'fall' : this.key); this.maps_(out ? this.far : this.near); }
    u.uT.value = t;
  }
  // --- the ice moon: the giant beside it, eclipses, and geysers. Lengths are in radii of the body at the center of the view.
  moon(t) { const M = this.W.month; return M ? this.sunL + Math.PI + (t - this.W.eclipse) / M * Math.PI * 2 + (this.orb?.shift?.(t) || 0) : 0; } // longitude of the moon. At sunL + pi the giant hides the Sun
  moonSky(t, l, out, I) {
    const B = BODY.ice, G = BODY.giant, u = this.u, g = this.g3, d = B.orbit * G.R / B.R, L = moonDir(l), o = this.orb;
    if (out) { const q = o.second(t); g.copy(q).applyMatrix3(I); u.uG.value.copy(g); u.uGR.value = B.R / G.R; u.uShine.value.set(.05, .04, .03); const c = Math.cos(-l), s = Math.sin(-l); u.uMoonM.value.set(c, 0, s, 0, 1, 0, -s, 0, c).multiply(this.u.uSky.value); return; }
    if (o?.second) g.copy(o.second(t)); else g.set(-L[0], 0, -L[2]).multiplyScalar(d); g.applyMatrix3(I); u.uG.value.copy(g); u.uGR.value = G.R / B.R; const s = Math.cos(1.2), q = Math.sin(1.2); u.uMoonM.value.set(s, 0, q, 0, 1, 0, -q, 0, s).multiply(this.u.uSky.value);
    const sh = this.shadow(t, l); this.eclipse = 1 - sh; u.uSunK.value = sh; this.vis *= sh; const dl = g.length(), up = (1 + this.alt - 0) , ph = .5 - .5 * g.dot(u.uSun.value) / dl, k = (G.R / B.R / dl) ** 2 * ph * ph * (3 - 2 * ph); // ph: how much of the lit side we see
    u.uShine.value.set(.98, .80, .60).multiplyScalar(k * 1.05); this.shine = k; this.earthLit = Math.max(this.earthLit * (.03 + .97 * sh), k * .55);
    // the vents nearest to the station
    let n = 0, near = 0; const w = this.vw ||= VENTS.map(v => ({ v: V(), p: V().set(...v), d: 0, i: 0 })); this.e3.copy(u.uEarth.value).transpose(); w.forEach((q, i) => { q.v.copy(q.p).applyMatrix3(this.e3); q.d = q.v.y; q.i = i; }); w.sort((a, b) => b.d - a.d);
    for (; n < 4; n++) { const q = w[n], a = u.uV.value, h = .55 + .45 * Math.sin(q.i * 2.4 + t * .0041) ** 2; a[n * 4] = q.v.x; a[n * 4 + 1] = q.v.y; a[n * 4 + 2] = q.v.z; a[n * 4 + 3] = q.d > -.2 ? h : 0; const r = up * Math.sin(Math.acos(Math.min(q.d, 1))) / plumeW(this.alt); if (q.d > .5) near = Math.max(near, h * Math.exp(-r * r)); jets(u, n, q.v, h); } this.plume = near;
  }
  shadow(t, l = this.moon(t), orb = this.orb) { const G = BODY.giant.R, a = BODY.ice.orbit, L = moonDir(l), s = this.sunI, th = this.angle(t), r = (1 + (orb ? orb.alt(t) : this.alt)) * BODY.ice.R / G; let x = L[0] * a, y = 0, z = L[2] * a; if (orb?.left()) return 1; x += Math.cos(th) * r; y += Math.sin(th) * SI * r; z -= Math.sin(th) * CI * r; const b = x * s.x + y * s.y + z * s.z; if (b > 0) return 1; return THREE.MathUtils.smoothstep(Math.sqrt(Math.max(x * x + y * y + z * z - b * b, 0)), .985, 1.012); } // the part of the Sun that the giant leaves free
  // --- the dark moon of Mars. It is drawn larger than it is, so that its shape shows.
  phobos(t, th, I) { const u = this.u, a = t / 2316 * Math.PI * 2 + .9, r = 2.766, D = 1 + this.alt, g = this.g3.set(Math.cos(a) * r, .05 * Math.sin(a + 1), -Math.sin(a) * r).applyMatrix3(I); g.y -= D; u.uG.value.copy(g); u.uGR.value = .060; const e = -Math.atan2(-Math.sin(a), Math.cos(a)), c = Math.cos(e), s = Math.sin(e); /* one end always points to Mars */ u.uMoonM.value.set(c, 0, -s, 0, 1, 0, s, 0, c).multiply(u.uSky.value); this.ph = g; }
  maps_(m) { const u = this.u; u.tDay.value = m.day || null; u.tNight.value = m.night || m.day || null; u.tCloud.value = m.cloud || m.day || null; }
  setWorld(maps, key) { this.key = key; this.W = WORLDS[key]; this.near = maps; this.far = maps.far || maps; this.sunI.set(...this.W.sky.sun).normalize(); this.sunL = Math.atan2(-this.sunI.z, this.sunI.x); if (!this.orb) this.alt = this.W.sky.alt; this.mesh.material = this.kind(key); this.maps_(maps); this.u.uDust.value = 0; }
  // Fraction of the orbit, and where the dark part lies. For the orbit strip in the HUD.
  // Place on the orbit, in radians. orb replaces the circle when the station leaves: { angle(t), alt(t), svg(), dot(t), text(t) }. See finale.js.
  angle(t) { return this.orb ? this.orb.angle(t) : t / ORBIT * Math.PI * 2 + this.W.sky.ph; }
  phase(t) { return ((t / ORBIT) % 1 + 1) % 1; }
  visAt(t) { // is the Sun up?
    const o = this.orb; const q = o?.sunAt?.(t); if (q !== undefined) return q; const th = this.angle(t), s = this.sunI, alt = o ? o.alt(t) : this.alt, y = Math.cos(th) * s.x + Math.sin(th) * (SI * s.y - CI * s.z);
    return Math.asin(y) > -Math.acos(1 / (1 + alt)) && (!this.W.month || this.shadow(t) > .5);
  }
  // Does the second body hide this direction (a unit vector in the station's frame)?
  hides(d) { if (!this.W.month && !this.W.sky.phobos) return false; const u = this.u, g = X.copy(u.uG.value), D = 1 + this.alt; if (this.W.month) g.y -= D; const e = Y.copy(d).applyMatrix3(u.uTilt.value), b = e.dot(g); return b > 0 && g.lengthSq() - b * b < u.uGR.value ** 2; }
}
const V = () => new THREE.Vector3(), X = V(), Y = V(), SI = Math.sin(INC), CI = Math.cos(INC);
// The jets of the vent n for the shader. v: its direction, k: its strength
function jets(u, n, v, k) { const A = u.uJA.value, F = u.uJF.value, x = X.set(v.y * .93 - v.z * .17, v.z * .31 - v.x * .93, v.x * .17 - v.y * .31).normalize(), y = Y.crossVectors(v, x); u.uVX.value.set([x.x, x.y, x.z], n * 3);
  for (let j = 0; j < 3; j++) { const a = j * 2.6 + 1, c = j ? Math.cos(a) : 0, s = j ? Math.sin(a) : 0, i = (n * 3 + j) * 4, q = JD.copy(v).addScaledVector(x, c * .13).addScaledVector(y, s * .13).normalize(); A[i] = q.x; A[i + 1] = q.y; A[i + 2] = q.z; A[i + 3] = (j ? .20 : .34) * (.7 + .5 * k); q.copy(v).addScaledVector(x, c * .006).addScaledVector(y, s * .0192); F[i] = q.x; F[i + 1] = q.y; F[i + 2] = q.z; F[i + 3] = j ? .55 : 1; } }
const JD = V();
export const plumeW = z => .010 + .30 * z ** .85; // half width of a geyser at the height z, in radii. The shader has the same line
