// Maps of Mars and the ice moon, made once on the graphics card. No picture files.
// Pass 1 draws the height, as a float. Pass 2 reads it for slopes, and draws the colors. The sky shader adds detail finer than a texel.
// tDay: color (square root) and height. tNight: slope to the east and north (.5 is flat), roughness, and thin cloud (Mars) or snow (ice moon).
import * as THREE from 'three';
const D = Math.PI / 180, at = (la, lo) => [Math.cos(la * D) * Math.cos(lo * D), Math.sin(la * D), -Math.cos(la * D) * Math.sin(lo * D)];
// The ice moon: long fractures, each from one place to another (latitude, longitude), and the vents on them. The game uses the vents too: see sky.js and worlds.js.
export const FRACTURES = [[[44, -62], [8, -20]], [[-30, -128], [-52, -60]], [[34, 38], [2, 78]], [[-14, 118], [-50, 160]], [[52, 128], [24, 176]], [[-6, -88], [-38, -20]], [[-40, 18], [-20, 62]]];
export const VENTS = FRACTURES.flatMap(([a, b]) => [.22, .62].map(k => { const p = at(...a), q = at(...b), v = p.map((x, i) => x * (1 - k) + q[i] * k), l = Math.hypot(...v); return v.map(x => x / l); }));
const vec = a => `vec3(${a.map(x => x.toFixed(5)).join(',')})`;
const head = /* glsl */`precision highp float; precision highp int; in vec2 uv; out vec4 o; uniform sampler2D tH;
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p,int n){ float a=.5,s=0.; for(int i=0;i<n;i++){ s+=a*n3(p); p=p*2.03+5.3; a*=.5; } return s; }
vec3 warp(vec3 p,float f){ return vec3(n3(p*f+3.),n3(p*f+17.),n3(p*f+41.))-.5; }
vec3 P(){ float lon=(uv.x-.5)*6.2831853, lat=(uv.y-.5)*3.14159265; return vec3(cos(lat)*cos(lon),sin(lat),-cos(lat)*sin(lon)); }
vec3 ll(float la,float lo){ la*=.01745329; lo*=.01745329; return vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo)); }
// One layer of craters. f: cells in one planet radius. x: height, y: fresh ejecta. Old craters are shallow.
vec2 crat(vec3 p,float f,float dens,float seed,float deep){
  vec3 q=p*f, b=floor(q-.5); vec2 r=vec2(0.);
  for(int i=0;i<8;i++){ vec3 c=b+vec3(float(i&1),float((i>>1)&1),float((i>>2)&1)); vec3 k=h33(c+seed); if(h13(c*1.31+seed+7.)>dens) continue;
    vec3 v=c+.5+(k-.5)*.6; float R=mix(.11,.36,k.x*k.x), dn=abs(length(v)-f); if(dn>=R*.97) continue; R*=sqrt(1.-dn*dn/(R*R)); v=normalize(v)*f;
    float x=length(q-v)/R; if(x>2.6) continue; float age=mix(.35,1.,k.y), z=deep*age*R/f, s=x*x;
    float bowl=x<1.?-z*min(1.12*(1.-s),.80):0., rim=z*.42*exp(-(x-1.)*(x-1.)*(x<1.?60.:9.)); r.x+=bowl+rim; r.y+=smoothstep(2.6,1.,x)*step(.86,k.y)*(.45+.55*n3(q*9.))*(x<1.?.7:1.); }
  return r; }
`;
const slope = /* glsl */`
ivec2 S; float H(ivec2 i){ i.x=(i.x%S.x+S.x)%S.x; i.y=clamp(i.y,0,S.y-1); return texelFetch(tH,i,0).r; }
vec2 slopes(out float h){ S=textureSize(tH,0); ivec2 i=ivec2(uv*vec2(S)); float c=max(cos((uv.y-.5)*3.14159265),.02); int w=int(clamp(1./c,1.,24.)); // near the poles the texels are narrow
  h=H(i); float d=6.2831853/float(S.x); return vec2((H(i+ivec2(w,0))-H(i-ivec2(w,0)))/(2.*float(w)*d*c),(H(i+ivec2(0,1))-H(i-ivec2(0,1)))/(2.*d)); }`;
// ---------------------------------------------------------------- Mars
const marsH = head + /* glsl */`
float volc(vec3 p,vec3 c,float R,float H,float cal){ float x=acos(clamp(dot(p,c),-1.,1.))/R; if(x>1.25) return 0.; vec3 t=normalize(p-c*dot(p,c)+1e-5); float a=n3(t*7.+c*9.);
  x+=(a-.5)*.12*smoothstep(.1,.6,x); float h=H*1.75*pow(max(1.-x,0.),1.12); h+=H*.22*smoothstep(1.02,.97,x); h-=H*.030*(n3(t*26.+c*5.)-.5)*smoothstep(.12,.4,x)*smoothstep(1.,.8,x); // lava flows run down
  float k=smoothstep(cal,cal*.82,x+(a-.5)*.02); return h-k*H*.62-smoothstep(cal*.55,cal*.45,length(p-c-t*0.-normalize(cross(c,vec3(0,1,0)))*R*cal*.3)/R)*H*.10; }
vec3 seg(vec2 q,vec2 a,vec2 b){ vec2 d=b-a; float t=clamp(dot(q-a,d)/dot(d,d),0.,1.); return vec3(length(q-a-d*t),t,sign(d.x*(q-a).y-d.y*(q-a).x)); }
void main(){
  vec3 p=P(); float lat=asin(p.y), lon=(uv.x-.5)*6.2831853; vec3 w=warp(p,2.1), w2=warp(p,7.);
  float low=smoothstep(-.10,.16,p.y+(fbm(p*1.5+3.,4)-.47)*1.1+w2.x*.05), rough=1.-low*.72;       // low: smooth northern plains
  float h=-.0052*low+(fbm(p*5.+w*.6,8)-.5)*.0060*rough+(fbm(p*2.+9.,4)-.5)*.006;
  float bulge=smoothstep(.62,.12,length(p-ll(2.,-108.))); h+=bulge*.0045;
  // basins
  float x=length(p-ll(-42.,70.)+w2*.05)/.34; h+=-.0085*smoothstep(1.12,.62,x)+.0020*exp(-abs(x-1.12)*9.); x=length(p-ll(-50.,-43.)+w2*.03)/.145; h+=-.0070*smoothstep(1.12,.58,x)+.0024*exp(-abs(x-1.12)*8.); x=length(p-ll(13.,87.)+w2*.04)/.17; h+=-.0048*smoothstep(1.15,.5,x);
  float young=max(low*.8,bulge); vec2 c=vec2(0.); float dn=mix(.62,.13,young);
  c+=crat(p+w2*.006,3.6,dn*.8,1.,.17); c+=crat(p+w2*.004,7.5,dn,2.,.20); c+=crat(p+w2*.0025,15.,dn,3.,.22); c+=crat(p,30.,dn*.9,4.,.24); c+=crat(p,58.,dn*.8+.06,5.,.26); c+=crat(p,104.,dn*.7+.10,6.,.26); h+=c.x;
  // valleys of old rivers in the highlands
  float rv=abs(fbm(p*7.+w*1.4,5)-.5); h-=.0011*smoothstep(.022,.004,rv)*rough*(1.-bulge);
  // volcanoes
  h+=volc(p,ll(18.5,-134.),.128,.0150,.17)+volc(p,ll(-9.,-121.),.088,.0100,.25)+volc(p,ll(1.,-112.),.076,.0088,.17)+volc(p,ll(11.5,-104.),.082,.0108,.18)+volc(p,ll(25.,147.),.078,.0082,.12)+volc(p,ll(40.,-110.),.12,.0034,.2)+volc(p,ll(-21.,-254.),.05,.0022,.3);
  // the canyon: three troughs side by side in the middle, a maze in the west, and floods to the north in the east
  vec2 q=vec2(lon,lat)*57.29578; q+=(vec2(fbm(p*9.,5),fbm(p*9.+30.,5))-.48)*7.; float cv=0., dep=0.;
  { vec2 L[8]=vec2[8](vec2(-101.,-6.),vec2(-90.,-7.),vec2(-78.,-8.5),vec2(-68.,-11.),vec2(-57.,-13.5),vec2(-46.,-12.),vec2(-38.,-6.),vec2(-34.,8.)); float W[8]=float[8](.5,1.7,2.3,3.1,2.8,2.3,2.4,3.4);
    float wall=(fbm(p*42.,5)-.5)*2.4+(abs(n3(p*95.)-.5)-.25)*1.5;
    for(int i=0;i<7;i++){ vec3 s=seg(q,L[i],L[i+1]); float W1=mix(W[i],W[i+1],s.y), k=smoothstep(W1+.35,W1-.75,s.x+wall*.8); cv=max(cv,k); dep=max(dep,k*(i>5?1.-s.y*.85:1.)); }
    vec3 s=seg(q,vec2(-80.,-5.2),vec2(-66.,-6.)); float k=smoothstep(1.5,.4,s.x+wall*.7); dep=max(dep,k*.8); s=seg(q,vec2(-76.,-3.),vec2(-69.,-2.6)); k=smoothstep(1.2,.3,s.x+wall*.6); dep=max(dep,k*.62); s=seg(q,vec2(-73.,-13.6),vec2(-62.,-15.2)); k=smoothstep(.55,.1,s.x+wall*.3); dep=max(dep,k*.4);
    float mz=smoothstep(12.,5.,length((q-vec2(-102.,-7.))*vec2(1.,1.3))), cr=min(abs(n3(vec3(q*.42,1.))-.5),abs(n3(vec3(q*.55+9.,4.))-.5)); dep=max(dep,mz*smoothstep(.055,.02,cr)*.55); }
  h-=dep*.0128*(1.-.20*fbm(p*70.,4)-.12*smoothstep(.45,.6,n3(p*31.)));
  // polar caps: layered ice, cut by spiral valleys
  float cl=1.5707963-abs(lat), sp=sin(lon*sign(lat)*-1.+log(max(cl,.004))*5.2+w.x*3.), e=cl+(fbm(p*13.,5)-.48)*.13+w.y*.05; float cap=lat>0.?smoothstep(.425,.385,e):smoothstep(.150,.125,length(p-ll(-86.5,-40.))+(e-cl));
  h+=cap*(.0042-.0016*smoothstep(.55,.95,sp)*smoothstep(.02,.07,cl));
  o=vec4(h,dep,0.,1.); }`;
const marsC = head + slope + /* glsl */`uniform float uPart;
void main(){
  float h; vec2 g=slopes(h); vec3 p=P(); float lat=asin(p.y), lon=(uv.x-.5)*6.2831853, sl=length(g); vec3 w=warp(p,2.1), w2=warp(p,7.);
  float low=smoothstep(-.10,.16,p.y+(fbm(p*1.5+3.,4)-.47)*1.1+w2.x*.05), bulge=smoothstep(.62,.12,length(p-ll(2.,-108.))); float cl=1.5707963-abs(lat);
  // dark ground is basalt sand. Wind draws it out to the east and west
  vec3 s=vec3(lon*3.,lat*17.,1.); float streak=fbm(vec3(cos(lon)*7.,lat*34.,sin(lon)*7.)+w*3.,5), k=fbm(p*2.6+w*1.5,7)+.10*exp(-pow((lat+.52)/.24,2.))+.17*smoothstep(.36,.05,length((p-ll(8.,69.))*vec3(1.,.8,1.)))+.13*smoothstep(.42,.1,length(p-ll(44.,-28.)))+.08*smoothstep(.3,.1,length(p-ll(-3.,-8.)))-.13*bulge-.08*smoothstep(.4,.2,length(p-ll(-42.,70.)))-.12*smoothstep(.5,.2,length(p-ll(22.,20.)));
  float dk=smoothstep(.505,.625,k+(streak-.48)*.16+(fbm(p*31.,4)-.48)*.07);
  vec3 dust=mix(vec3(.475,.240,.110),vec3(.560,.330,.175),fbm(p*4.3+20.,5)*1.3-.12); dust=mix(dust,vec3(.420,.175,.075),smoothstep(.5,.72,fbm(p*3.1+51.,5))*.7);
  vec3 rock=mix(vec3(.150,.083,.053),vec3(.215,.128,.082),fbm(p*17.,5)); vec3 c=mix(dust,rock,dk*.86);
  c*=.62+.76*fbm(p*38.+w*2.,6); c*=.80+.42*fbm(vec3(lon*26.,lat*110.,2.)*vec3(max(cos(lat),.1),1.,1.)+w2*2.,5); c=mix(c,rock*1.15,smoothstep(.16,.42,sl)*.5*(1.-bulge*.5)); c*=1.-.22*smoothstep(-.0004,-.0016,h-(texelFetch(tH,(ivec2(uv*vec2(S))+ivec2(5,0))%S,0).r+texelFetch(tH,(ivec2(uv*vec2(S))+ivec2(0,5))%S,0).r+texelFetch(tH,(ivec2(uv*vec2(S))+ivec2(S.x-5,0))%S,0).r+texelFetch(tH,(ivec2(uv*vec2(S))+ivec2(0,S.y-5))%S,0).r)*.25);                           // steep walls lose their dust
  { vec4 V[5]=vec4[5](vec4(ll(18.5,-134.),.128),vec4(ll(-9.,-121.),.088),vec4(ll(1.,-112.),.076),vec4(ll(11.5,-104.),.082),vec4(ll(25.,147.),.078)); for(int i=0;i<5;i++){ vec3 d=p-V[i].xyz; float x=length(d)/V[i].w; if(x<1.5){ vec3 t=normalize(d+1e-5); float ray=n3(t*24.+V[i].xyz*5.)*.6+n3(t*61.)*.4; c=mix(c,vec3(.34,.165,.085)*(.72+.6*ray),smoothstep(1.25,.75,x)*.62); c*=1.-.35*smoothstep(.24,.15,x); } } }   // lava flows
  float ca=texelFetch(tH,ivec2(uv*vec2(S)),0).y, wl=smoothstep(.10,.45,ca)*smoothstep(1.,.62,ca), la=.5+.5*sin(ca*34.+n3(p*60.)*2.); c=mix(c,mix(vec3(.225,.098,.050),vec3(.135,.075,.052),smoothstep(.45,.62,fbm(p*22.,4))),smoothstep(.55,.95,ca)*.80); c=mix(c,mix(vec3(.30,.135,.065),vec3(.50,.27,.14),la),wl*.75);   // the canyon: a dark floor, and walls of many layers
  vec3 bas=vec3(length(p-ll(-42.,70.))); c=mix(c,vec3(.60,.40,.23),smoothstep(.30,.12,bas.x)*.6);
  float sp=sin(lon*sign(lat)*-1.+log(max(cl,.004))*5.2+w.x*3.), e=cl+(fbm(p*13.,5)-.48)*.13+w.y*.05; float cap=lat>0.?smoothstep(.425,.395,e):smoothstep(.150,.131,length(p-ll(-86.5,-40.))+(e-cl));
  if(lat>0.) c=mix(c,vec3(.105,.062,.045),smoothstep(.54,.44,e)*smoothstep(.38,.45,e)*.8*(.5+.8*streak)); // dunes around the northern cap
  float tr=smoothstep(.45,.95,sp)*smoothstep(.02,.07,cl); c=mix(c,mix(vec3(.80,.78,.74),vec3(.46,.31,.21),tr*.75+.25*fbm(p*60.,4)*step(.0,1.)),cap);
  float fr=smoothstep(.62,.30,cl+(fbm(p*9.,5)-.5)*.35)*step(lat,0.); c=mix(c,vec3(.66,.62,.58),fr*.42*(1.-cap)); // winter frost in the south
  if(uPart<.5){ o=vec4(sqrt(clamp(c,0.,1.)),clamp(h*22.+.5,0.,1.)); return; }
  // thin clouds of water ice: on the high volcanoes, around the northern cap, and in long waves
  float cd=0.; vec3 V[4]=vec3[4](ll(18.5,-137.5),ll(-9.,-124.),ll(1.,-115.),ll(11.5,-107.)); for(int i=0;i<4;i++){ float r=length((p-V[i])*vec3(1.,1.25,1.)); cd+=smoothstep(.115,.02,r)*.95; }
  cd*=.35+1.1*fbm(p*24.+w2*2.,6); float wv=.5+.5*sin(p.y*150.+fbm(p*8.,4)*16.); float hood=smoothstep(.72,.98,p.y+(fbm(p*5.,5)-.5)*.35)*(.45+.4*wv*fbm(p*16.,4)); cd=max(cd,hood*.85); cd=max(cd,smoothstep(.56,.80,fbm(vec3(p.x*4.,p.y*11.,p.z*4.)+w*2.4,7))*.55);
  float ro=clamp(.35+.65*(1.-low)*(1.-bulge*.7)-cap*.8,0.,1.); o=vec4(clamp(g*.5+.5,0.,1.),ro*.5+dk*.5,clamp(cd,0.,1.)); }`;
// ---------------------------------------------------------------- the ice moon
const iceLib = /* glsl */`
const int NF=${FRACTURES.length}; const vec3 FA[NF]=vec3[NF](${FRACTURES.map(f => vec(at(...f[0]))).join(',')}), FB[NF]=vec3[NF](${FRACTURES.map(f => vec(at(...f[1]))).join(',')});
// Distance to the nearest of the long fractures. Each is a bundle of parallel stripes. x: distance to a stripe, y: distance to the bundle
vec2 frac(vec3 p){ vec2 r=vec2(9.); vec3 q=normalize(p+warp(p,5.)*.050+warp(p,19.)*.010);
  for(int i=0;i<NF;i++){ vec3 a=FA[i], b=FB[i], n=normalize(cross(a,b)), t=normalize(cross(n,a)); float d=dot(q,n), l=atan(dot(q,t),dot(q,a)), L=acos(dot(a,b)), e=max(max(-l,l-L),0.), en=smoothstep(-.02,.10,min(l,L-l));
    if(abs(d)>.56) continue; float s=1e3; for(int j=-1;j<=2;j++){ float k=float(j), r1=h13(a*31.+k*5.), r2=h13(b*31.+k*9.); if(r1<.12&&j!=0) continue; float o2=k*(.040+.030*r2)+(j==0?0.:(r1-.5)*.5*(l-L*.5)), le=L*.5*(j==0?1.:.45+.5*r2), g=max(abs(l-L*(j==0?.5:.38+.24*r1))-le,0.), br=(j==0?0.:.0035); float t2=smoothstep(le,le*.5,abs(l-L*.5)); s=min(s,length(vec2(d-o2,g))+br+.003*(1.-t2)); } r.x=min(r.x,s); r.y=min(r.y,length(vec2(d*.8,e))); }
  return r; }
// Long cracks: arcs from the table tA. Tides open them, so most are smooth curves. Returns the distance to the nearest, and how strong it is.
uniform sampler2D tA; vec2 arcs(vec3 q,int i0,int i1){ vec2 r=vec2(9.,0.);
  for(int i=i0;i<i1;i++){ vec4 c=texelFetch(tA,ivec2(i,0),0); if(dot(q,c.xyz)<c.w) continue; vec4 n=texelFetch(tA,ivec2(i,1),0), t=texelFetch(tA,ivec2(i,2),0); float l=dot(q,t.xyz), e=abs(l)/t.w; if(e>1.) continue; float d=abs(dot(q,n.xyz)-n.w*l*l)/mix(1.,.12,e*e*e*e); if(d<r.x) r=vec2(d,(1.-e*e)*(.45+.55*fract(float(i)*.618))); }
  return r; }
`;
const iceH = head + iceLib + /* glsl */`
void main(){
  vec3 p=P(); vec3 w=warp(p,2.); float old=smoothstep(.46,.60,fbm(p*1.55+31.+w*.5,4)+.10*p.y); vec2 f=frac(p); old*=smoothstep(.10,.30,f.y);
  float h=(fbm(p*4.+w,7)-.5)*.0060+(fbm(p*30.,6)-.5)*.0011*(1.+old);
  // old ground keeps its craters. They are soft, because the ice flows
  float dn=.62*old+.03; h+=crat(p,4.5,dn*.6,11.,.13).x+crat(p,9.,dn,12.,.16).x+crat(p,19.,dn,13.,.20).x+crat(p,39.,dn,14.,.24).x+crat(p,78.,dn*.9,15.,.26).x;
  // ridges and bands on young ground
  vec3 aq=normalize(p+warp(p,6.)*.022+warp(p,23.)*.005); vec2 a=arcs(aq,0,22), b=arcs(aq,22,82), c=arcs(aq,82,232); float y=1.-old*.75;
  h+=y*(.0036*a.y*(exp(-pow((a.x-.0075)/.0032,2.))-1.5*exp(-pow(a.x/.0036,2.)))+.0024*b.y*(exp(-pow((b.x-.0048)/.0022,2.))-1.4*exp(-pow(b.x/.0024,2.)))+.0015*c.y*(exp(-pow((c.x-.0032)/.0015,2.))-1.3*exp(-pow(c.x/.0016,2.))));
  float gr=n3(vec3(dot(p,vec3(.6,.5,-.62)),dot(p,vec3(-.3,.8,.5))*.25,1.)*vec3(210.,30.,1.)+w*7.); h+=(gr-.5)*.0011*smoothstep(.55,.7,fbm(p*2.7+77.,4))*y;           // grooved bands
  h+=.0060*exp(-pow((f.x-.0095)/.0050,2.))-.0105*exp(-pow(f.x/.0052,2.))-.0022*smoothstep(.17,.03,f.y);
  float bl=y*max(a.y*exp(-pow(a.x/.0085,2.)),max(b.y*exp(-pow(b.x/.0054,2.))*.9,c.y*exp(-pow(c.x/.0032,2.))*.8)); o=vec4(h,bl*(.55+.8*fbm(p*9.+13.,4)),y*a.y*exp(-pow(a.x/.030,2.)),min(f.x,1.)); }`; // the lines are slow to find, so the second pass reads them here
const iceC = head + slope + iceLib + /* glsl */`uniform float uPart;
void main(){
  float h; vec2 g=slopes(h); vec3 p=P(); vec3 w=warp(p,2.); vec4 X=texelFetch(tH,ivec2(uv*vec2(S)),0); vec2 f=vec2(X.w,frac(p).y); float old=smoothstep(.46,.60,fbm(p*1.55+31.+w*.5,4)+.10*p.y)*smoothstep(.10,.30,f.y);
  float snow=smoothstep(.34,.05,f.y+(fbm(p*6.,5)-.5)*.2);
  vec3 k=mix(vec3(.74,.77,.79),vec3(.62,.62,.60),old*.8); k=mix(k,vec3(.60,.545,.48),smoothstep(.48,.74,fbm(p*2.2+w*1.2+5.,6))*.55);   // light from the giant's radiation belts darkens part of it
  k*=.88+.24*fbm(p*26.,6); vec3 blue=vec3(.20,.47,.63), pale=vec3(.50,.70,.80);
  float bl=X.y, wide=X.z;
  k=mix(k,vec3(.60,.66,.68),wide*.4); k=mix(k,pale,clamp(bl*1.15,0.,1.)); k=mix(k,blue,clamp(bl*bl*.75,0.,1.)); k=mix(k,vec3(.88,.91,.93),snow*.75);
  float fx=exp(-pow(f.x/.0125,2.)); k=mix(k,pale,fx*.9); k=mix(k,vec3(.085,.33,.50),exp(-pow(f.x/.0062,2.))*.93);
  k=mix(k,mix(k,pale,.5)*.9,smoothstep(.25,.7,length(g))*.6);
  if(uPart<.5){ o=vec4(sqrt(clamp(k,0.,1.)),clamp(h*30.+.5,0.,1.)); return; }
  o=vec4(clamp(g*.5+.5,0.,1.),clamp(.25+.6*old+.3*fx,0.,1.),clamp(snow,0.,1.)); }`;
// The table of arcs: center, direction across with its bend, direction along with its half length.
function arcTable() {
  let q = 7; const R = () => { q = Math.imul(q ^ q >>> 15, 2246822519) + 0x9E3779B9 | 0; return (q >>> 0) / 4294967296; }, N = 232, d = new Float32Array(N * 12), U = () => { const z = R() * 2 - 1, a = R() * 6.2832, k = Math.sqrt(1 - z * z); return new THREE.Vector3(k * Math.cos(a), z, k * Math.sin(a)); };
  for (let i = 0; i < N; i++) { const L = (i < 22 ? 1 : i < 82 ? .55 : .26) * (.4 + R()), l = Math.min(L, .95), c = U(), n = U().cross(c).normalize(), t = n.clone().cross(c), w = (R() - .5) * 1.1; d.set([c.x, c.y, c.z, Math.sqrt(1 - l * l) - Math.abs(w) * l * l * .9 - .06], i * 4); d.set([n.x, n.y, n.z, w], (N + i) * 4); d.set([t.x, t.y, t.z, l], (2 * N + i) * 4); }
  const t = new THREE.DataTexture(d, N, 3, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
// r: renderer. N: width of the maps.
function bake(r, N, fh, fc) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const cam = new THREE.Camera(), S = new THREE.Scene(), was = r.getRenderTarget();
  const m = new THREE.Mesh(tri); m.frustumCulled = false; S.add(m); const U = { tH: { value: null }, uPart: { value: 0 }, tA: { value: fh === iceH ? arcTable() : null } }, mat = f => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: 'precision highp float; in vec3 position; out vec2 uv; void main(){ uv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
  const hi = new THREE.WebGLRenderTarget(N, N / 2, { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), A = mat(fh), B = mat(fc);
  const out = [0, 1].map(() => new THREE.WebGLRenderTarget(N, N / 2, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, anisotropy: 8 }));
  const go = (t, mt) => { m.material = mt; r.setRenderTarget(t); r.render(S, cam); }; go(hi, A); U.tH.value = hi.texture; go(out[0], B); U.uPart.value = 1; go(out[1], B); r.setRenderTarget(was); A.dispose(); B.dispose(); hi.dispose(); tri.dispose(); U.tA.value?.dispose(); return { day: out[0].texture, night: out[1].texture, rt: out };
}
export const bakeMars = (r, N = 4096) => bake(r, N, marsH, marsC), bakeIce = (r, N = 4096) => bake(r, N, iceH, iceC);
