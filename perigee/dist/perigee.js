var Td=0,wh=1,Ed=2;var Is=1,Ad=2,br=3,ns=0,yn=1,Xe=2,Ps=0,Sr=1,is=2,Th=3,Eh=4,wr=5;var Ls=100,Rd=101,Cd=102,Id=103,Pd=104,Ld=200,Tr=201,Dd=202,Nd=203,Ah=204,Ds=205,Ud=206,Fd=207,Od=208,Bd=209,kd=210,zd=211,Hd=212,Vd=213,Gd=214,zo=0,Ho=1,Vo=2,sr=3,Go=4,Wo=5,qo=6,Xo=7,Rh=0,Wd=1,qd=2,Un=0,Ch=1,Ih=2,Ph=3,Lh=4,Dh=5,Nh=6,Uh=7;var Fh=300,Ni=301,ss=302,Aa=303,Ra=304,ui=1e3,ci=1001,$o=1002,Ne=1003,Ml=1004;var Oh=1005;var We=1006,Xd=1007;var Kn=1008;var Sn=1009,Bh=1010,kh=1011,Er=1012,bl=1013,jn=1014,ln=1015,wn=1016,Sl=1017,wl=1018,Ns=1020,zh=35902,Hh=35899,Vh=1021,Gh=1022,Qn=1023,di=1026,gi=1027,Ar=1028,Tl=1029,rs=1030,El=1031;var Al=1033,Ca=33776,Ia=33777,Pa=33778,La=33779,Rl=35840,Cl=35841,Il=35842,Pl=35843,Ll=36196,Dl=37492,Nl=37496,Ul=37488,Fl=37489,Da=37490,Ol=37491,Bl=37808,kl=37809,zl=37810,Hl=37811,Vl=37812,Gl=37813,Wl=37814,ql=37815,Xl=37816,$l=37817,Yl=37818,Zl=37819,Jl=37820,Kl=37821,jl=36492,Ql=36494,tc=36495,ec=36283,nc=36284,Na=36285,ic=36286;var Qr=2300,Yo=2301,Oo=2302,uh=2303,dh=2400,fh=2401,ph=2402;var $d=3200;var sc=0,Yd=1,ti="",nn="srgb",ys="srgb-linear",ta="linear",be="srgb";var Bo=7680;var Zd=519,Jd=512,Kd=513,jd=514,Wh=515,Qd=516,tf=517,qh=518,Xh=519,ef=35044,$h=35048;var as="300 es",Ln=2e3,rr=2001;function wp(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var Tp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Tp.Float16Array=Float16Array);function Ep(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function ar(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function nf(){let s=ar("canvas");return s.style.display="block",s}var Ou={},or=null;function Yh(...s){let t="THREE."+s.shift();or?or("log",t,...s):console.log(t,...s)}function sf(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Xt(...s){s=sf(s);let t="THREE."+s.shift();if(or)or("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Yt(...s){s=sf(s);let t="THREE."+s.shift();if(or)or("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function hi(...s){let t=s.join(" ");t in Ou||(Ou[t]=!0,Xt(...s))}function rf(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var af={[zo]:zo,[Vo]:qo,[Go]:Go,[sr]:Wo,[Ho]:Ho,[qo]:Vo,[Xo]:Xo,[Wo]:sr},fi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Bu=1234567,nr=Math.PI/180,_s=180/Math.PI;function Us(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(dn[s&255]+dn[s>>8&255]+dn[s>>16&255]+dn[s>>24&255]+"-"+dn[t&255]+dn[t>>8&255]+"-"+dn[t>>16&15|64]+dn[t>>24&255]+"-"+dn[e&63|128]+dn[e>>8&255]+"-"+dn[e>>16&255]+dn[e>>24&255]+dn[n&255]+dn[n>>8&255]+dn[n>>16&255]+dn[n>>24&255]).toLowerCase()}function ae(s,t,e){return Math.max(t,Math.min(e,s))}function Zh(s,t){return(s%t+t)%t}function Ap(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Rp(s,t,e){return s!==t?(e-s)/(t-s):0}function Jr(s,t,e){return(1-e)*s+e*t}function Cp(s,t,e,n){return Jr(s,t,1-Math.exp(-e*n))}function Ip(s,t=1){return t-Math.abs(Zh(s,t*2)-t)}function Pp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Lp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Dp(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Np(s,t){return s+Math.random()*(t-s)}function Up(s){return s*(.5-Math.random())}function Fp(s){s!==void 0&&(Bu=s);let t=Bu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Op(s){return s*nr}function Bp(s){return s*_s}function kp(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function zp(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function Ua(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Hp(s,t,e,n,i){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),p=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*h,o*c);break;default:Xt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Jh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function of(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Jh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function lf(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Jh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var Ue={DEG2RAD:nr,RAD2DEG:_s,generateUUID:Us,clamp:ae,euclideanModulo:Zh,mapLinear:Ap,inverseLerp:Rp,lerp:Jr,damp:Cp,pingpong:Ip,smoothstep:Pp,smootherstep:Lp,randInt:Dp,randFloat:Np,randFloatSpread:Up,seededRandom:Fp,degToRad:Op,radToDeg:Bp,isPowerOfTwo:kp,ceilPowerOfTwo:zp,floorPowerOfTwo:Ua,setQuaternionFromProperEuler:Hp,normalize:lf,denormalize:of},it=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},rn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],p=r[a+2],x=r[a+3];if(u!==x||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*x;g<0&&(d=-d,f=-f,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let v=Math.acos(g),M=Math.sin(v);m=Math.sin(m*v)/M,o=Math.sin(o*v)/M,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o;let v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-o*f,t[e+2]=c*p+h*f+o*d-l*u,t[e+3]=h*p-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Xt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ae(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ku.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ku.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this.z=ae(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this.z=ae(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Bc.copy(this).projectOnVector(t),this.sub(Bc)}reflect(t){return this.sub(Bc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Bc=new L,ku=new rn,Zt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],x=i[0],g=i[3],m=i[6],v=i[1],M=i[4],_=i[7],w=i[2],b=i[5],y=i[8];return r[0]=a*x+o*v+l*w,r[3]=a*g+o*M+l*b,r[6]=a*m+o*_+l*y,r[1]=c*x+h*v+u*w,r[4]=c*g+h*M+u*b,r[7]=c*m+h*_+u*y,r[2]=d*x+f*v+p*w,r[5]=d*g+f*M+p*b,r[8]=d*m+f*_+p*y,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=e*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=d*x,t[4]=(h*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return hi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(kc.makeScale(t,e)),this}rotate(t){return hi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(kc.makeRotation(-t)),this}translate(t,e){return hi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(kc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},kc=new Zt,zu=new Zt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hu=new Zt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vp(){let s={enabled:!0,workingColorSpace:ys,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===be&&(i.r=Ii(i.r),i.g=Ii(i.g),i.b=Ii(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===be&&(i.r=ir(i.r),i.g=ir(i.g),i.b=ir(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ti?ta:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ys]:{primaries:t,whitePoint:n,transfer:ta,toXYZ:zu,fromXYZ:Hu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:t,whitePoint:n,transfer:be,toXYZ:zu,fromXYZ:Hu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),s}var pe=Vp();function Ii(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ir(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Hs,Zo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Hs===void 0&&(Hs=ar("canvas")),Hs.width=t.width,Hs.height=t.height;let i=Hs.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Hs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ar("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Ii(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ii(e[n]/255)*255):e[n]=Ii(e[n]);return{data:e,width:t.width,height:t.height}}else return Xt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Gp=0,lr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Gp++}),this.uuid=Us(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(zc(i[a].image)):r.push(zc(i[a]))}else r=zc(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function zc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Zo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Xt("Texture: Unable to serialize Texture."),{})}var Wp=0,Hc=new L,pn=class s extends fi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=ci,i=ci,r=We,a=Kn,o=Qn,l=Sn,c=s.DEFAULT_ANISOTROPY,h=ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wp++}),this.uuid=Us(),this.name="",this.source=new lr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new it(0,0),this.repeat=new it(1,1),this.center=new it(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Zt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Hc).x}get height(){return this.source.getSize(Hc).y}get depth(){return this.source.getSize(Hc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Xt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Xt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ui:t.x=t.x-Math.floor(t.x);break;case ci:t.x=t.x<0?0:1;break;case $o:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ui:t.y=t.y-Math.floor(t.y);break;case ci:t.y=t.y<0?0:1;break;case $o:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};pn.DEFAULT_IMAGE=null;pn.DEFAULT_MAPPING=Fh;pn.DEFAULT_ANISOTROPY=1;var Pe=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=ae(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,_=(f+1)/2,w=(m+1)/2,b=(h+d)/4,y=(u+x)/4,S=(p+g)/4;return M>_&&M>w?M<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(M),i=b/n,r=y/n):_>w?_<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(_),n=b/i,r=S/i):w<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(w),n=y/r,i=S/r),this.set(n,i,r,e),this}let v=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(g-p)/v,this.y=(u-x)/v,this.z=(d-h)/v,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this.z=ae(this.z,t.z,e.z),this.w=ae(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this.z=ae(this.z,t,e),this.w=ae(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Jo=class extends fi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:We,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Pe(0,0,t,e),this.scissorTest=!1,this.viewport=new Pe(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new pn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:We,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new lr(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},qe=class extends Jo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ea=class extends pn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ne,this.minFilter=Ne,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var cr=class extends pn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ne,this.minFilter=Ne,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var qt=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/Vs.setFromMatrixColumn(t,0).length(),r=1/Vs.setFromMatrixColumn(t,1).length(),a=1/Vs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d+x*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=p*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-x*u}else if(t.order==="XZY"){let d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(qp,t,Xp)}lookAt(t,e,n){let i=this.elements;return En.subVectors(t,e),En.lengthSq()===0&&(En.z=1),En.normalize(),Gi.crossVectors(n,En),Gi.lengthSq()===0&&(Math.abs(n.z)===1?En.x+=1e-4:En.z+=1e-4,En.normalize(),Gi.crossVectors(n,En)),Gi.normalize(),eo.crossVectors(En,Gi),i[0]=Gi.x,i[4]=eo.x,i[8]=En.x,i[1]=Gi.y,i[5]=eo.y,i[9]=En.y,i[2]=Gi.z,i[6]=eo.z,i[10]=En.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],x=n[6],g=n[10],m=n[14],v=n[3],M=n[7],_=n[11],w=n[15],b=i[0],y=i[4],S=i[8],C=i[12],A=i[1],D=i[5],k=i[9],N=i[13],z=i[2],V=i[6],K=i[10],X=i[14],B=i[3],H=i[7],J=i[11],lt=i[15];return r[0]=a*b+o*A+l*z+c*B,r[4]=a*y+o*D+l*V+c*H,r[8]=a*S+o*k+l*K+c*J,r[12]=a*C+o*N+l*X+c*lt,r[1]=h*b+u*A+d*z+f*B,r[5]=h*y+u*D+d*V+f*H,r[9]=h*S+u*k+d*K+f*J,r[13]=h*C+u*N+d*X+f*lt,r[2]=p*b+x*A+g*z+m*B,r[6]=p*y+x*D+g*V+m*H,r[10]=p*S+x*k+g*K+m*J,r[14]=p*C+x*N+g*X+m*lt,r[3]=v*b+M*A+_*z+w*B,r[7]=v*y+M*D+_*V+w*H,r[11]=v*S+M*k+_*K+w*J,r[15]=v*C+M*N+_*X+w*lt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],x=t[7],g=t[11],m=t[15],v=l*f-c*d,M=o*f-c*u,_=o*d-l*u,w=a*f-c*h,b=a*d-l*h,y=a*u-o*h;return e*(x*v-g*M+m*_)-n*(p*v-g*w+m*b)+i*(p*M-x*w+m*y)-r*(p*_-x*b+g*y)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],x=t[13],g=t[14],m=t[15],v=e*o-n*a,M=e*l-i*a,_=e*c-r*a,w=n*l-i*o,b=n*c-r*o,y=i*c-r*l,S=h*x-u*p,C=h*g-d*p,A=h*m-f*p,D=u*g-d*x,k=u*m-f*x,N=d*m-f*g,z=v*N-M*k+_*D+w*A-b*C+y*S;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/z;return t[0]=(o*N-l*k+c*D)*V,t[1]=(i*k-n*N-r*D)*V,t[2]=(x*y-g*b+m*w)*V,t[3]=(d*b-u*y-f*w)*V,t[4]=(l*A-a*N-c*C)*V,t[5]=(e*N-i*A+r*C)*V,t[6]=(g*_-p*y-m*M)*V,t[7]=(h*y-d*_+f*M)*V,t[8]=(a*k-o*A+c*S)*V,t[9]=(n*A-e*k-r*S)*V,t[10]=(p*b-x*_+m*v)*V,t[11]=(u*_-h*b-f*v)*V,t[12]=(o*C-a*D-l*S)*V,t[13]=(e*D-n*C+i*S)*V,t[14]=(x*M-p*w-g*v)*V,t[15]=(h*w-u*M+d*v)*V,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,x=a*h,g=a*u,m=o*u,v=l*c,M=l*h,_=l*u,w=n.x,b=n.y,y=n.z;return i[0]=(1-(x+m))*w,i[1]=(f+_)*w,i[2]=(p-M)*w,i[3]=0,i[4]=(f-_)*b,i[5]=(1-(d+m))*b,i[6]=(g+v)*b,i[7]=0,i[8]=(p+M)*y,i[9]=(g-v)*y,i[10]=(1-(d+x))*y,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Vs.set(i[0],i[1],i[2]).length(),o=Vs.set(i[4],i[5],i[6]).length(),l=Vs.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Wn.copy(this);let c=1/a,h=1/o,u=1/l;return Wn.elements[0]*=c,Wn.elements[1]*=c,Wn.elements[2]*=c,Wn.elements[4]*=h,Wn.elements[5]*=h,Wn.elements[6]*=h,Wn.elements[8]*=u,Wn.elements[9]*=u,Wn.elements[10]*=u,e.setFromRotationMatrix(Wn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=Ln,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===Ln)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===rr)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Ln,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===Ln)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===rr)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Vs=new L,Wn=new qt,qp=new L(0,0,0),Xp=new L(1,1,1),Gi=new L,eo=new L,En=new L,Vu=new qt,Gu=new rn,Mn=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(ae(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ae(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ae(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ae(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ae(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-ae(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Xt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Vu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Vu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Gu.setFromEuler(this),this.setFromQuaternion(Gu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mn.DEFAULT_ORDER="XYZ";var na=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},$p=0,Wu=new L,Gs=new rn,Ti=new qt,no=new L,Vr=new L,Yp=new L,Zp=new rn,qu=new L(1,0,0),Xu=new L(0,1,0),$u=new L(0,0,1),Yu={type:"added"},Jp={type:"removed"},Ws={type:"childadded",child:null},Vc={type:"childremoved",child:null},Gc=!0,Wc=!0,an=class s extends fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$p++}),this.uuid=Us(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new L,e=new Mn,n=new rn,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new qt},normalMatrix:{value:new Zt}}),this.matrix=new qt,this.matrixWorld=new qt,this.matrixAutoUpdate=Gc,this.matrixWorldAutoUpdate=Wc,this.matrixWorldNeedsUpdate=!1,this.layers=new na,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.multiply(Gs),this}rotateOnWorldAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.premultiply(Gs),this}rotateX(t){return this.rotateOnAxis(qu,t)}rotateY(t){return this.rotateOnAxis(Xu,t)}rotateZ(t){return this.rotateOnAxis($u,t)}translateOnAxis(t,e){return Wu.copy(t).applyQuaternion(this.quaternion),this.position.add(Wu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(qu,t)}translateY(t){return this.translateOnAxis(Xu,t)}translateZ(t){return this.translateOnAxis($u,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ti.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?no.copy(t):no.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Vr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ti.lookAt(Vr,no,this.up):Ti.lookAt(no,Vr,this.up),this.quaternion.setFromRotationMatrix(Ti),i&&(Ti.extractRotation(i.matrixWorld),Gs.setFromRotationMatrix(Ti),this.quaternion.premultiply(Gs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Yt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Yu),Ws.child=t,this.dispatchEvent(Ws),Ws.child=null):Yt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Jp),Vc.child=t,this.dispatchEvent(Vc),Vc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ti.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ti.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ti),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Yu),Ws.child=t,this.dispatchEvent(Ws),Ws.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vr,t,Yp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vr,Zp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return hi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Gc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){hi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Gc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return hi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Wc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){hi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Wc=t}};an.DEFAULT_UP=new L(0,1,0);var Be=class extends an{constructor(){super(),this.isGroup=!0,this.type="Group"}},Kp={type:"move"},hr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Be,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Be,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Be,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Kp)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Be;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},cf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qn={h:0,s:0,l:0},fs={h:0,s:0,l:0};function qc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var kt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,pe.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=pe.workingColorSpace){return this.r=t,this.g=e,this.b=n,pe.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=pe.workingColorSpace){if(t=Zh(t,1),e=ae(e,0,1),n=ae(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=qc(a,r,t+1/3),this.g=qc(a,r,t),this.b=qc(a,r,t-1/3)}return pe.colorSpaceToWorking(this,i),this}setStyle(t,e=nn){function n(r){r!==void 0&&parseFloat(r)<1&&Xt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Xt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Xt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=nn){let n=cf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Xt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ii(t.r),this.g=Ii(t.g),this.b=Ii(t.b),this}copyLinearToSRGB(t){return this.r=ir(t.r),this.g=ir(t.g),this.b=ir(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=nn){return pe.workingToColorSpace(fn.copy(this),t),Math.round(ae(fn.r*255,0,255))*65536+Math.round(ae(fn.g*255,0,255))*256+Math.round(ae(fn.b*255,0,255))}getHexString(t=nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=pe.workingColorSpace){pe.workingToColorSpace(fn.copy(this),e);let n=fn.r,i=fn.g,r=fn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=pe.workingColorSpace){return pe.workingToColorSpace(fn.copy(this),e),t.r=fn.r,t.g=fn.g,t.b=fn.b,t}getStyle(t=nn){pe.workingToColorSpace(fn.copy(this),t);let e=fn.r,n=fn.g,i=fn.b;return t!==nn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(qn),this.setHSL(qn.h+t,qn.s+e,qn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(qn),t.getHSL(fs),qn.s===0&&(qn.h=fs.h),fs.s===0&&(fs.h=qn.h);let n=Jr(qn.h,fs.h,e),i=Jr(qn.s,fs.s,e),r=Jr(qn.l,fs.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},fn=new kt;kt.NAMES=cf;var Dn=class extends an{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mn,this.environmentIntensity=1,this.environmentRotation=new Mn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Xn=new L,Ei=new L,Xc=new L,Ai=new L,qs=new L,Xs=new L,Zu=new L,$c=new L,Yc=new L,Zc=new L,Jc=new Pe,Kc=new Pe,jc=new Pe,ur=class s{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Xn.subVectors(t,e),i.cross(Xn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Xn.subVectors(i,e),Ei.subVectors(n,e),Xc.subVectors(t,e);let a=Xn.dot(Xn),o=Xn.dot(Ei),l=Xn.dot(Xc),c=Ei.dot(Ei),h=Ei.dot(Xc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Ai)===null?!1:Ai.x>=0&&Ai.y>=0&&Ai.x+Ai.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Ai)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ai.x),l.addScaledVector(a,Ai.y),l.addScaledVector(o,Ai.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Jc.setScalar(0),Kc.setScalar(0),jc.setScalar(0),Jc.fromBufferAttribute(t,e),Kc.fromBufferAttribute(t,n),jc.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Jc,r.x),a.addScaledVector(Kc,r.y),a.addScaledVector(jc,r.z),a}static isFrontFacing(t,e,n,i){return Xn.subVectors(n,e),Ei.subVectors(t,e),Xn.cross(Ei).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Xn.subVectors(this.c,this.b),Ei.subVectors(this.a,this.b),Xn.cross(Ei).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;qs.subVectors(i,n),Xs.subVectors(r,n),$c.subVectors(t,n);let l=qs.dot($c),c=Xs.dot($c);if(l<=0&&c<=0)return e.copy(n);Yc.subVectors(t,i);let h=qs.dot(Yc),u=Xs.dot(Yc);if(h>=0&&u<=h)return e.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(qs,a);Zc.subVectors(t,r);let f=qs.dot(Zc),p=Xs.dot(Zc);if(p>=0&&f<=p)return e.copy(r);let x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(Xs,o);let g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return Zu.subVectors(r,i),o=(u-h)/(u-h+(f-p)),e.copy(i).addScaledVector(Zu,o);let m=1/(g+x+d);return a=x*m,o=d*m,e.copy(n).addScaledVector(qs,a).addScaledVector(Xs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Nn=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint($n.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint($n.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=$n.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,$n):$n.fromBufferAttribute(r,a),$n.applyMatrix4(t.matrixWorld),this.expandByPoint($n);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),io.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),io.copy(n.boundingBox)),io.applyMatrix4(t.matrixWorld),this.union(io)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,$n),$n.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Gr),so.subVectors(this.max,Gr),$s.subVectors(t.a,Gr),Ys.subVectors(t.b,Gr),Zs.subVectors(t.c,Gr),!Qc(jp,$s,Ys,Zs,so)))return!1;Wi.subVectors(Ys,$s),qi.subVectors(Zs,Ys),ps.subVectors($s,Zs);let e=[0,-Wi.z,Wi.y,0,-qi.z,qi.y,0,-ps.z,ps.y,Wi.z,0,-Wi.x,qi.z,0,-qi.x,ps.z,0,-ps.x,-Wi.y,Wi.x,0,-qi.y,qi.x,0,-ps.y,ps.x,0];return Qc(e,$s,Ys,Zs,so)?(ro.crossVectors(Wi,qi),e=[ro.x,ro.y,ro.z],Qc(e,$s,Ys,Zs,so)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,$n).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize($n).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ri[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ri[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ri[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ri[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ri[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ri[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ri[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ri[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ri),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ri=[new L,new L,new L,new L,new L,new L,new L,new L],$n=new L,io=new Nn,$s=new L,Ys=new L,Zs=new L,Wi=new L,qi=new L,ps=new L,Gr=new L,so=new L,ro=new L,ms=new L,jp=[1,0,0,0,1,0,0,0,1];function Qc(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){ms.fromArray(s,r);let o=i.x*Math.abs(ms.x)+i.y*Math.abs(ms.y)+i.z*Math.abs(ms.z),l=t.dot(ms),c=e.dot(ms),h=n.dot(ms);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ze=new L,ao=new it,Qp=0,je=class extends fi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Qp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ef,this.updateRanges=[],this.gpuType=ln,this.version=0,this._normalizationScale=t!==void 0?Jh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ao.fromBufferAttribute(this,e),ao.applyMatrix3(t),this.setXY(e,ao.x,ao.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ze.fromBufferAttribute(this,e),Ze.applyMatrix3(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ze.fromBufferAttribute(this,e),Ze.applyMatrix4(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ze.fromBufferAttribute(this,e),Ze.applyNormalMatrix(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ze.fromBufferAttribute(this,e),Ze.transformDirection(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):of(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):lf(t,this.array)}};var Ms=class extends je{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var bs=class extends je{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Vt=class extends je{constructor(t,e,n){super(new Float32Array(t),e,n)}},tm=new Nn,Wr=new L,th=new L,pi=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):tm.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Wr.subVectors(t,this.center);let e=Wr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Wr,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(th.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Wr.copy(t.center).add(th)),this.expandByPoint(Wr.copy(t.center).sub(th))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},em=0,Pn=new qt,eh=new an,Js=new L,An=new Nn,qr=new Nn,oi=new L,oo=new L,lo=new L,me=class s extends fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:em++}),this.uuid=Us(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(wp(t)?bs:Ms)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Zt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Pn.makeRotationFromQuaternion(t),this.applyMatrix4(Pn),this}rotateX(t){return Pn.makeRotationX(t),this.applyMatrix4(Pn),this}rotateY(t){return Pn.makeRotationY(t),this.applyMatrix4(Pn),this}rotateZ(t){return Pn.makeRotationZ(t),this.applyMatrix4(Pn),this}translate(t,e,n){return Pn.makeTranslation(t,e,n),this.applyMatrix4(Pn),this}scale(t,e,n){return Pn.makeScale(t,e,n),this.applyMatrix4(Pn),this}lookAt(t){return eh.lookAt(t),eh.updateMatrix(),this.applyMatrix4(eh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Js).negate(),this.translate(Js.x,Js.y,Js.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Vt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Xt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Nn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];An.setFromBufferAttribute(r),this.morphTargetsRelative?(oo.addVectors(this.boundingBox.min,An.min),lo.addVectors(this.boundingBox.max,An.max),this.boundingBox.expandByPoint(oo),this.boundingBox.expandByPoint(lo)):(this.boundingBox.expandByPoint(An.min),this.boundingBox.expandByPoint(An.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(An.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];qr.setFromBufferAttribute(o),this.morphTargetsRelative?(oo.addVectors(An.min,qr.min),lo.addVectors(An.max,qr.max),An.expandByPoint(oo),An.expandByPoint(lo)):(An.expandByPoint(qr.min),An.expandByPoint(qr.max))}An.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)oi.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(oi));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)oi.fromBufferAttribute(o,c),l&&(Js.fromBufferAttribute(t,c),oi.add(Js)),i=Math.max(i,n.distanceToSquared(oi))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new je(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let C=0;C<n.count;C++)o[C]=new L,l[C]=new L;let h=new L,u=new L,d=new L,f=new it,p=new it,x=new it,g=new L,m=new L;function v(C,A,D){c[C]=c[A]=c[D]=1,h.fromBufferAttribute(n,C),u.fromBufferAttribute(n,A),d.fromBufferAttribute(n,D),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,A),x.fromBufferAttribute(r,D),u.sub(h),d.sub(h),p.sub(f),x.sub(f);let k=1/(p.x*x.y-x.x*p.y);isFinite(k)&&(g.copy(u).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(k),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(k),o[C].add(g),o[A].add(g),o[D].add(g),l[C].add(m),l[A].add(m),l[D].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let C=0,A=M.length;C<A;++C){let D=M[C],k=D.start,N=D.count;for(let z=k,V=Math.min(t.count,k+N);z<V;z+=3)v(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let _=new L,w=new L,b=new L,y=new L;function S(C){b.fromBufferAttribute(i,C),y.copy(b);let A=o[C];_.copy(A),_.sub(b.multiplyScalar(b.dot(A))).normalize(),_.lengthSq()===0&&(Math.abs(y.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(y,_).normalize()),w.crossVectors(y,A);let k=w.dot(l[C])<0?-1:1;a.setXYZW(C,_.x,_.y,_.z,k)}for(let C=0,A=n.count;C<A;++C)c[C]&&S(C);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new je(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){let p=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)oi.fromBufferAttribute(t,e),oi.normalize(),t.setXYZ(e,oi.x,oi.y,oi.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new je(d,h,u)}if(this.index===null)return Xt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var nh=new L,nm=new L,im=new Zt,Yn=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=nh.subVectors(n,e).cross(nm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(nh),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||im.getNormalMatrix(t),i=this.coplanarPoint(nh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},sm=0,mi=class extends fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:sm++}),this.uuid=Us(),this.name="",this.type="Material",this.blending=Sr,this.side=ns,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ah,this.blendDst=Ds,this.blendEquation=Ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new kt(0,0,0),this.blendAlpha=0,this.depthFunc=sr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Zd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Bo,this.stencilZFail=Bo,this.stencilZPass=Bo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Xt(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Xt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new kt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Yn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new it().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new it().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ci=new L,ih=new L,co=new L,ho=new L,dr=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ci)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ci.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ci.copy(this.origin).addScaledVector(this.direction,e),Ci.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){ih.copy(t).add(e).multiplyScalar(.5),co.copy(e).sub(t).normalize(),ho.copy(this.origin).sub(ih);let r=t.distanceTo(e)*.5,a=-this.direction.dot(co),o=ho.dot(this.direction),l=-ho.dot(co),c=ho.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(ih).addScaledVector(co,d),f}intersectSphere(t,e){if(t.radius<0)return null;Ci.subVectors(t.center,this.origin);let n=Ci.dot(this.direction),i=Ci.dot(Ci)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ci)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,p=e.x-a.x,x=e.y-a.y,g=e.z-a.z,m=n.x-a.x,v=n.y-a.y,M=n.z-a.z,_=Math.abs(l),w=Math.abs(c),b=Math.abs(h),y,S,C,A,D,k,N,z,V,K,X,B;if(_>=w&&_>=b?(C=l,k=u,V=p,B=m,l>=0?(y=c,S=h,A=d,D=f,N=x,z=g,K=v,X=M):(y=h,S=c,A=f,D=d,N=g,z=x,K=M,X=v)):w>=b?(C=c,k=d,V=x,B=v,c>=0?(y=h,S=l,A=f,D=u,N=g,z=p,K=M,X=m):(y=l,S=h,A=u,D=f,N=p,z=g,K=m,X=M)):(C=h,k=f,V=g,B=M,h>=0?(y=l,S=c,A=u,D=d,N=p,z=x,K=m,X=v):(y=c,S=l,A=d,D=u,N=x,z=p,K=v,X=m)),C===0)return null;let H=y/C,J=S/C,lt=1/C,ht=A-H*k,Dt=D-J*k,$=N-H*V,ut=z-J*V,Tt=K-H*B,zt=X-J*B,gt=Tt*ut-zt*$,Ht=ht*zt-Dt*Tt,we=$*Dt-ut*ht;if(i){if(gt<0||Ht<0||we<0)return null}else if((gt<0||Ht<0||we<0)&&(gt>0||Ht>0||we>0))return null;let Wt=gt+Ht+we;if(Wt===0)return null;let ie=lt*(gt*k+Ht*V+we*B);return(Wt>0?ie<0:ie>0)?null:this.at(ie/Wt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},vn=class extends mi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.combine=Rh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Ju=new qt,gs=new dr,uo=new pi,Ku=new L,fo=new L,po=new L,mo=new L,ju=new L,Qu=new L,td=new L,go=new it,xo=new it,vo=new it,sh=new Pe,yo=new Pe,ed=new L,_o=new L,xe=class extends an{constructor(t=new me,e=new vn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let i=this.geometry,r=i.attributes[t],a=i.morphAttributes[t],o=i.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){yo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(sh.fromBufferAttribute(a[c],e),o?yo.addScaledVector(sh,u):yo.addScaledVector(sh.sub(n),u))}n.add(yo)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),uo.copy(n.boundingSphere),uo.applyMatrix4(r),gs.copy(t.ray).recast(t.near),!(uo.containsPoint(gs.origin)===!1&&(gs.intersectSphere(uo,Ku)===null||gs.origin.distanceToSquared(Ku)>(t.far-t.near)**2))&&(Ju.copy(r).invert(),gs.copy(t.ray).applyMatrix4(Ju),!(n.boundingBox!==null&&gs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,gs)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){let g=d[p],m=a[g.materialIndex],v=Math.max(g.start,f.start),M=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let _=v,w=M;_<w;_+=3){let b=o.getX(_),y=o.getX(_+1),S=o.getX(_+2);i=Mo(this,m,t,n,c,h,u,b,y,S),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let v=o.getX(g),M=o.getX(g+1),_=o.getX(g+2);i=Mo(this,a,t,n,c,h,u,v,M,_),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){let g=d[p],m=a[g.materialIndex],v=Math.max(g.start,f.start),M=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let _=v,w=M;_<w;_+=3){let b=_,y=_+1,S=_+2;i=Mo(this,m,t,n,c,h,u,b,y,S),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let v=g,M=g+1,_=g+2;i=Mo(this,a,t,n,c,h,u,v,M,_),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function rm(s,t,e,n,i,r,a,o){let l;if(t.side===yn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===ns,o),l===null)return null;_o.copy(o),_o.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(_o);return c<e.near||c>e.far?null:{distance:c,point:_o.clone(),object:s}}function Mo(s,t,e,n,i,r,a,o,l,c){s.getVertexAttribute("position",o,fo),s.getVertexAttribute("position",l,po),s.getVertexAttribute("position",c,mo);let h=rm(s,t,e,n,fo,po,mo,ed);if(h){let u=new L;ur.getBarycoord(ed,fo,po,mo,u),i&&(s.getVertexAttribute("uv",o,go),s.getVertexAttribute("uv",l,xo),s.getVertexAttribute("uv",c,vo),h.uv=new it().addScaledVector(go,u.x).addScaledVector(xo,u.y).addScaledVector(vo,u.z)),r&&(s.getVertexAttribute("uv1",o,go),s.getVertexAttribute("uv1",l,xo),s.getVertexAttribute("uv1",c,vo),h.uv1=new it().addScaledVector(go,u.x).addScaledVector(xo,u.y).addScaledVector(vo,u.z)),a&&(s.getVertexAttribute("normal",o,ju),s.getVertexAttribute("normal",l,Qu),s.getVertexAttribute("normal",c,td),h.normal=new L().addScaledVector(ju,u.x).addScaledVector(Qu,u.y).addScaledVector(td,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new L,materialIndex:0};ur.getNormal(fo,po,mo,d.normal),h.face=d,h.barycoord=u}return h}var Pi=class extends pn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Ne,h=Ne,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var $i=class extends je{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ks=new qt,nd=new qt,bo=[],id=new Nn,am=new qt,Xr=new xe,$r=new pi,Li=class extends xe{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new $i(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,am)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Nn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ks),id.copy(t.boundingBox).applyMatrix4(Ks),this.boundingBox.union(id)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new pi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ks),$r.copy(t.boundingSphere).applyMatrix4(Ks),this.boundingSphere.union($r)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Xr.geometry=this.geometry,Xr.material=this.material,Xr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),$r.copy(this.boundingSphere),$r.applyMatrix4(n),t.ray.intersectsSphere($r)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Ks),nd.multiplyMatrices(n,Ks),Xr.matrixWorld=nd,Xr.raycast(t,bo);for(let a=0,o=bo.length;a<o;a++){let l=bo[a];l.instanceId=r,l.object=this,e.push(l)}bo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new $i(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Pi(new Float32Array(i*this.count),i,this.count,Ar,ln));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},xs=new pi,om=new it(.5,.5),So=new L,Yi=class{constructor(t=new Yn,e=new Yn,n=new Yn,i=new Yn,r=new Yn,a=new Yn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ln,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],x=r[9],g=r[10],m=r[11],v=r[12],M=r[13],_=r[14],w=r[15];if(i[0].setComponents(c-a,f-h,m-p,w-v).normalize(),i[1].setComponents(c+a,f+h,m+p,w+v).normalize(),i[2].setComponents(c+o,f+u,m+x,w+M).normalize(),i[3].setComponents(c-o,f-u,m-x,w-M).normalize(),n)i[4].setComponents(l,d,g,_).normalize(),i[5].setComponents(c-l,f-d,m-g,w-_).normalize();else if(i[4].setComponents(c-l,f-d,m-g,w-_).normalize(),e===Ln)i[5].setComponents(c+l,f+d,m+g,w+_).normalize();else if(e===rr)i[5].setComponents(l,d,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),xs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),xs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(xs)}intersectsSprite(t){xs.center.set(0,0,0);let e=om.distanceTo(t.center);return xs.radius=.7071067811865476+e,xs.applyMatrix4(t.matrixWorld),this.intersectsSphere(xs)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(So.x=i.normal.x>0?t.max.x:t.min.x,So.y=i.normal.y>0?t.max.y:t.min.y,So.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(So)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},sd=new qt,Ko=class s{constructor(){this.coordinateSystem=Ln,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];sd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new Yi),n[i].setFromProjectionMatrix(sd,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new Yi),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var Ss=class extends mi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new kt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},jo=new L,Qo=new L,rd=new qt,Yr=new dr,wo=new pi,rh=new L,ad=new L,tl=class extends an{constructor(t=new me,e=new Ss){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)jo.fromBufferAttribute(e,i-1),Qo.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=jo.distanceTo(Qo);t.setAttribute("lineDistance",new Vt(n,1))}else Xt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),wo.copy(n.boundingSphere),wo.applyMatrix4(i),wo.radius+=r,t.ray.intersectsSphere(wo)===!1)return;rd.copy(i).invert(),Yr.copy(t.ray).applyMatrix4(rd);let o=r/i.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){let m=h.getX(x),v=h.getX(x+1),M=To(this,t,Yr,l,m,v,x);M&&e.push(M)}if(this.isLineLoop){let x=h.getX(p-1),g=h.getX(f),m=To(this,t,Yr,l,x,g,p-1);m&&e.push(m)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){let m=To(this,t,Yr,l,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){let x=To(this,t,Yr,l,p-1,f,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function To(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(jo.fromBufferAttribute(o,i),Qo.fromBufferAttribute(o,r),e.distanceSqToSegment(jo,Qo,rh,ad)>n)return;rh.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(rh);if(!(c<t.near||c>t.far))return{distance:c,point:ad.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var od=new L,ld=new L,fr=class extends tl{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)od.fromBufferAttribute(e,i),ld.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+od.distanceTo(ld);t.setAttribute("lineDistance",new Vt(n,1))}else Xt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var el=class extends mi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new kt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},cd=new qt,mh=new dr,Eo=new pi,Ao=new L,ia=class extends an{constructor(t=new me,e=new el){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Eo.copy(n.boundingSphere),Eo.applyMatrix4(i),Eo.radius+=r,t.ray.intersectsSphere(Eo)===!1)return;cd.copy(i).invert(),mh.copy(t.ray).applyMatrix4(cd);let o=r/i.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,x=f;p<x;p++){let g=c.getX(p);Ao.fromBufferAttribute(u,g),hd(Ao,g,l,i,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,x=f;p<x;p++)Ao.fromBufferAttribute(u,p),hd(Ao,p,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function hd(s,t,e,n,i,r,a){let o=mh.distanceSqToPoint(s);if(o<e){let l=new L;mh.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var sa=class extends pn{constructor(t=[],e=Ni,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Zi=class extends pn{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Zn=class extends pn{constructor(t,e,n=jn,i,r,a,o=Ne,l=Ne,c,h=di,u=1){if(h!==di&&h!==gi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new lr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ra=class extends Zn{constructor(t,e=jn,n=Ni,i,r,a=Ne,o=Ne,l,c=di){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},aa=class extends pn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},bn=class s extends me{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Vt(c,3)),this.setAttribute("normal",new Vt(h,3)),this.setAttribute("uv",new Vt(u,2));function p(x,g,m,v,M,_,w,b,y,S,C){let A=_/y,D=w/S,k=_/2,N=w/2,z=b/2,V=y+1,K=S+1,X=0,B=0,H=new L;for(let J=0;J<K;J++){let lt=J*D-N;for(let ht=0;ht<V;ht++){let Dt=ht*A-k;H[x]=Dt*v,H[g]=lt*M,H[m]=z,c.push(H.x,H.y,H.z),H[x]=0,H[g]=0,H[m]=b>0?1:-1,h.push(H.x,H.y,H.z),u.push(ht/y),u.push(1-J/S),X+=1}}for(let J=0;J<S;J++)for(let lt=0;lt<y;lt++){let ht=d+lt+V*J,Dt=d+lt+V*(J+1),$=d+(lt+1)+V*(J+1),ut=d+(lt+1)+V*J;l.push(ht,Dt,ut),l.push(Dt,$,ut),B+=6}o.addGroup(f,B,C),f+=B,d+=X}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},oa=class s extends me{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,p=n*2+r,x=i+1,g=new L,m=new L;for(let v=0;v<=p;v++){let M=0,_=0,w=0,b=0;if(v<=n){let C=v/n,A=C*Math.PI/2;_=-h-t*Math.cos(A),w=t*Math.sin(A),b=-t*Math.cos(A),M=C*u}else if(v<=n+r){let C=(v-n)/r;_=-h+C*e,w=t,b=0,M=u+C*d}else{let C=(v-n-r)/n,A=C*Math.PI/2;_=h+t*Math.sin(A),w=t*Math.cos(A),b=t*Math.sin(A),M=u+d+C*u}let y=Math.max(0,Math.min(1,M/f)),S=0;v===0?S=-.5/i:v===p&&(S=.5/i);for(let C=0;C<=i;C++){let A=C/i,D=A*Math.PI*2,k=Math.sin(D),N=Math.cos(D);m.x=-w*N,m.y=_,m.z=w*k,o.push(m.x,m.y,m.z),g.set(-w*N,b,w*k),g.normalize(),l.push(g.x,g.y,g.z),c.push(A+S,y)}if(v>0){let C=(v-1)*x;for(let A=0;A<i;A++){let D=C+A,k=C+A+1,N=v*x+A,z=v*x+A+1;a.push(D,k,N),a.push(k,z,N)}}}this.setIndex(a),this.setAttribute("position",new Vt(o,3)),this.setAttribute("normal",new Vt(l,3)),this.setAttribute("uv",new Vt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}};var la=class s extends me{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,x=[],g=n/2,m=0;v(),a===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Vt(u,3)),this.setAttribute("normal",new Vt(d,3)),this.setAttribute("uv",new Vt(f,2));function v(){let _=new L,w=new L,b=0,y=(e-t)/n;for(let S=0;S<=r;S++){let C=[],A=S/r,D=A*(e-t)+t;for(let k=0;k<=i;k++){let N=k/i,z=N*l+o,V=Math.sin(z),K=Math.cos(z);w.x=D*V,w.y=-A*n+g,w.z=D*K,u.push(w.x,w.y,w.z),_.set(V,y,K).normalize(),d.push(_.x,_.y,_.z),f.push(N,1-A),C.push(p++)}x.push(C)}for(let S=0;S<i;S++)for(let C=0;C<r;C++){let A=x[C][S],D=x[C+1][S],k=x[C+1][S+1],N=x[C][S+1];(t>0||C!==0)&&(h.push(A,D,N),b+=3),(e>0||C!==r-1)&&(h.push(D,k,N),b+=3)}c.addGroup(m,b,0),m+=b}function M(_){let w=p,b=new it,y=new L,S=0,C=_===!0?t:e,A=_===!0?1:-1;for(let k=1;k<=i;k++)u.push(0,g*A,0),d.push(0,A,0),f.push(.5,.5),p++;let D=p;for(let k=0;k<=i;k++){let z=k/i*l+o,V=Math.cos(z),K=Math.sin(z);y.x=C*K,y.y=g*A,y.z=C*V,u.push(y.x,y.y,y.z),d.push(0,A,0),b.x=V*.5+.5,b.y=K*.5*A+.5,f.push(b.x,b.y),p++}for(let k=0;k<i;k++){let N=w+k,z=D+k;_===!0?h.push(z,z+1,N):h.push(z+1,z,N),S+=3}c.addGroup(m,S,_===!0?1:2),m+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var nl=class s extends me{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new Vt(r,3)),this.setAttribute("normal",new Vt(r.slice(),3)),this.setAttribute("uv",new Vt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let M=new L,_=new L,w=new L;for(let b=0;b<e.length;b+=3)f(e[b+0],M),f(e[b+1],_),f(e[b+2],w),l(M,_,w,v)}function l(v,M,_,w){let b=w+1,y=[];for(let S=0;S<=b;S++){y[S]=[];let C=v.clone().lerp(_,S/b),A=M.clone().lerp(_,S/b),D=b-S;for(let k=0;k<=D;k++)k===0&&S===b?y[S][k]=C:y[S][k]=C.clone().lerp(A,k/D)}for(let S=0;S<b;S++)for(let C=0;C<2*(b-S)-1;C++){let A=Math.floor(C/2);C%2===0?(d(y[S][A+1]),d(y[S+1][A]),d(y[S][A])):(d(y[S][A+1]),d(y[S+1][A+1]),d(y[S+1][A]))}}function c(v){let M=new L;for(let _=0;_<r.length;_+=3)M.x=r[_+0],M.y=r[_+1],M.z=r[_+2],M.normalize().multiplyScalar(v),r[_+0]=M.x,r[_+1]=M.y,r[_+2]=M.z}function h(){let v=new L;for(let M=0;M<r.length;M+=3){v.x=r[M+0],v.y=r[M+1],v.z=r[M+2];let _=g(v)/2/Math.PI+.5,w=m(v)/Math.PI+.5;a.push(_,1-w)}p(),u()}function u(){for(let v=0;v<a.length;v+=6){let M=a[v+0],_=a[v+2],w=a[v+4],b=Math.max(M,_,w),y=Math.min(M,_,w);b>.9&&y<.1&&(M<.2&&(a[v+0]+=1),_<.2&&(a[v+2]+=1),w<.2&&(a[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function f(v,M){let _=v*3;M.x=t[_+0],M.y=t[_+1],M.z=t[_+2]}function p(){let v=new L,M=new L,_=new L,w=new L,b=new it,y=new it,S=new it;for(let C=0,A=0;C<r.length;C+=9,A+=6){v.set(r[C+0],r[C+1],r[C+2]),M.set(r[C+3],r[C+4],r[C+5]),_.set(r[C+6],r[C+7],r[C+8]),b.set(a[A+0],a[A+1]),y.set(a[A+2],a[A+3]),S.set(a[A+4],a[A+5]),w.copy(v).add(M).add(_).divideScalar(3);let D=g(w);x(b,A+0,v,D),x(y,A+2,M,D),x(S,A+4,_,D)}}function x(v,M,_,w){w<0&&v.x===1&&(a[M]=v.x-1),_.x===0&&_.z===0&&(a[M]=w/2/Math.PI+.5)}function g(v){return Math.atan2(v.z,-v.x)}function m(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}};var Ro=new L,Co=new L,ah=new L,Io=new ur,ca=class extends me{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let i=Math.pow(10,4),r=Math.cos(nr*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),d=new Map,f=[];for(let p=0;p<l;p+=3){a?(c[0]=a.getX(p),c[1]=a.getX(p+1),c[2]=a.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);let{a:x,b:g,c:m}=Io;if(x.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),m.fromBufferAttribute(o,c[2]),Io.getNormal(ah),u[0]=`${Math.round(x.x*i)},${Math.round(x.y*i)},${Math.round(x.z*i)}`,u[1]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,u[2]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let v=0;v<3;v++){let M=(v+1)%3,_=u[v],w=u[M],b=Io[h[v]],y=Io[h[M]],S=`${_}_${w}`,C=`${w}_${_}`,A=d.get(C);A?(ah.dot(A.normal)<=r&&(f.push(b.x,b.y,b.z),f.push(y.x,y.y,y.z)),d.set(C,null)):d.has(S)||d.set(S,{index0:c[v],index1:c[M],normal:ah.clone()})}}for(let p of d.values())if(p){let{index0:x,index1:g}=p;Ro.fromBufferAttribute(o,x),Co.fromBufferAttribute(o,g),f.push(Ro.x,Ro.y,Ro.z),f.push(Co.x,Co.y,Co.z)}this.setAttribute("position",new Vt(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},Rn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Xt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new it:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new L,i=[],r=[],a=[],o=new L,l=new qt;for(let f=0;f<=t;f++){let p=f/t;i[f]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ae(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(ae(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},pr=class extends Rn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new it){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},il=class extends pr{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Kh(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var ud=new L,dd=new L,oh=new Kh,lh=new Kh,ch=new Kh,mr=class extends Rn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new L){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(dd.subVectors(i[0],i[1]).add(i[0]),c=dd);let u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(ud.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=ud),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),oh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,x,g),lh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,x,g),ch.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(oh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),lh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),ch.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(oh.calc(l),lh.calc(l),ch.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new L().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function fd(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function lm(s,t){let e=1-s;return e*e*t}function cm(s,t){return 2*(1-s)*s*t}function hm(s,t){return s*s*t}function Kr(s,t,e,n){return lm(s,t)+cm(s,e)+hm(s,n)}function um(s,t){let e=1-s;return e*e*e*t}function dm(s,t){let e=1-s;return 3*e*e*s*t}function fm(s,t){return 3*(1-s)*s*s*t}function pm(s,t){return s*s*s*t}function jr(s,t,e,n,i){return um(s,t)+dm(s,e)+fm(s,n)+pm(s,i)}var ha=class extends Rn{constructor(t=new it,e=new it,n=new it,i=new it){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new it){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(t,i.x,r.x,a.x,o.x),jr(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},sl=class extends Rn{constructor(t=new L,e=new L,n=new L,i=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new L){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(t,i.x,r.x,a.x,o.x),jr(t,i.y,r.y,a.y,o.y),jr(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ua=class extends Rn{constructor(t=new it,e=new it){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new it){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new it){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},rl=class extends Rn{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},da=class extends Rn{constructor(t=new it,e=new it,n=new it){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new it){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Kr(t,i.x,r.x,a.x),Kr(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},fa=class extends Rn{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Kr(t,i.x,r.x,a.x),Kr(t,i.y,r.y,a.y),Kr(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},pa=class extends Rn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new it){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(fd(o,l.x,c.x,h.x,u.x),fd(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new it().fromArray(i))}return this}},al=Object.freeze({__proto__:null,ArcCurve:il,CatmullRomCurve3:mr,CubicBezierCurve:ha,CubicBezierCurve3:sl,EllipseCurve:pr,LineCurve:ua,LineCurve3:rl,QuadraticBezierCurve:da,QuadraticBezierCurve3:fa,SplineCurve:pa}),ol=class extends Rn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new al[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new al[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},ws=class extends ol{constructor(t){super(),this.type="Path",this.currentPoint=new it,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new ua(this.currentPoint.clone(),new it(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let r=new da(this.currentPoint.clone(),new it(t,e),new it(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){let o=new ha(this.currentPoint.clone(),new it(t,e),new it(n,i),new it(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new pa(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){let c=new pr(t,e,n,i,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},gr=class extends ws{constructor(t){super(t),this.uuid=Us(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new ws().fromJSON(i))}return this}};function mm(s,t,e=2){let n=t&&t.length,i=n?t[0]*e:s.length,r=hf(s,0,i,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=_m(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<i;d+=e){let f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return ma(r,a,e,o,l,c,0),a}function hf(s,t,e,n,i){let r;if(i===Pm(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=pd(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=pd(a/n|0,s[a],s[a+1],r);return r&&xr(r,r.next)&&(xa(r),r=r.next),r}function Ts(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(xr(e,e.next)||ke(e.prev,e,e.next)===0)){if(xa(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ma(s,t,e,n,i,r,a){if(!s)return;!a&&r&&Tm(s,n,i,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?xm(s,n,i,r):gm(s)){t.push(l.i,s.i,c.i),xa(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=vm(Ts(s),t),ma(s,t,e,n,i,r,2)):a===2&&ym(s,t,e,n,i,r):ma(Ts(s),t,e,n,i,r,1);break}}}function gm(s){let t=s.prev,e=s,n=s.next;if(ke(t,e,n)>=0)return!1;let i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),u=Math.min(o,l,c),d=Math.max(i,r,a),f=Math.max(o,l,c),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Zr(i,o,r,l,a,c,p.x,p.y)&&ke(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function xm(s,t,e,n){let i=s.prev,r=s,a=s.next;if(ke(i,r,a)>=0)return!1;let o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),x=Math.max(o,l,c),g=Math.max(h,u,d),m=gh(f,p,t,e,n),v=gh(x,g,t,e,n),M=s.prevZ,_=s.nextZ;for(;M&&M.z>=m&&_&&_.z<=v;){if(M.x>=f&&M.x<=x&&M.y>=p&&M.y<=g&&M!==i&&M!==a&&Zr(o,h,l,u,c,d,M.x,M.y)&&ke(M.prev,M,M.next)>=0||(M=M.prevZ,_.x>=f&&_.x<=x&&_.y>=p&&_.y<=g&&_!==i&&_!==a&&Zr(o,h,l,u,c,d,_.x,_.y)&&ke(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;M&&M.z>=m;){if(M.x>=f&&M.x<=x&&M.y>=p&&M.y<=g&&M!==i&&M!==a&&Zr(o,h,l,u,c,d,M.x,M.y)&&ke(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;_&&_.z<=v;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=g&&_!==i&&_!==a&&Zr(o,h,l,u,c,d,_.x,_.y)&&ke(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function vm(s,t){let e=s;do{let n=e.prev,i=e.next.next;!xr(n,i)&&df(n,e,e.next,i)&&ga(n,i)&&ga(i,n)&&(t.push(n.i,e.i,i.i),xa(e),xa(e.next),e=s=i),e=e.next}while(e!==s);return Ts(e)}function ym(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Rm(a,o)){let l=ff(a,o);a=Ts(a,a.next),l=Ts(l,l.next),ma(a,t,e,n,i,r,0),ma(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function _m(s,t,e,n){let i=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=hf(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Am(c))}i.sort(Mm);for(let r=0;r<i.length;r++)e=bm(i[r],e);return e}function Mm(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function bm(s,t){let e=Sm(s,t);if(!e)return t;let n=ff(e,s);return Ts(n,n.next),Ts(e,e.next)}function Sm(s,t){let e=t,n=s.x,i=s.y,r=-1/0,a;if(xr(s,e))return e;do{if(xr(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&uf(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){let u=Math.abs(i-e.y)/(n-e.x);ga(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&wm(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function wm(s,t){return ke(s.prev,s,t.prev)<0&&ke(t.next,s,s.next)<0}function Tm(s,t,e,n){let i=s;do i.z===0&&(i.z=gh(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Em(i)}function Em(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function gh(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Am(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function uf(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function Zr(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&uf(s,t,e,n,i,r,a,o)}function Rm(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Cm(s,t)&&(ga(s,t)&&ga(t,s)&&Im(s,t)&&(ke(s.prev,s,t.prev)||ke(s,t.prev,t))||xr(s,t)&&ke(s.prev,s,s.next)>0&&ke(t.prev,t,t.next)>0)}function ke(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function xr(s,t){return s.x===t.x&&s.y===t.y}function df(s,t,e,n){let i=Lo(ke(s,t,e)),r=Lo(ke(s,t,n)),a=Lo(ke(e,n,s)),o=Lo(ke(e,n,t));return!!(i!==r&&a!==o||i===0&&Po(s,e,t)||r===0&&Po(s,n,t)||a===0&&Po(e,s,n)||o===0&&Po(e,t,n))}function Po(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Lo(s){return s>0?1:s<0?-1:0}function Cm(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&df(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function ga(s,t){return ke(s.prev,s,s.next)<0?ke(s,t,s.next)>=0&&ke(s,s.prev,t)>=0:ke(s,t,s.prev)<0||ke(s,s.next,t)<0}function Im(s,t){let e=s,n=!1,i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function ff(s,t){let e=xh(s.i,s.x,s.y),n=xh(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function pd(s,t,e,n){let i=xh(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function xa(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function xh(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Pm(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}var vh=class{static triangulate(t,e,n=2){return mm(t,e,n)}},vs=class s{static area(t){let e=t.length,n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let n=[],i=[],r=[];md(t),gd(n,t);let a=t.length;e.forEach(md);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,gd(n,e[l]);let o=vh.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function md(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function gd(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var va=class s extends me{constructor(t=new gr([new it(.5,.5),new it(-.5,.5),new it(-.5,-.5),new it(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new Vt(i,3)),this.setAttribute("uv",new Vt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:Lm,M,_=!1,w,b,y,S;if(m){M=m.getSpacedPoints(h),_=!0,d=!1;let nt=m.isCatmullRomCurve3?m.closed:!1;w=m.computeFrenetFrames(h,nt),b=new L,y=new L,S=new L}d||(g=0,f=0,p=0,x=0);let C=o.extractPoints(c),A=C.shape,D=C.holes;!vs.isClockWise(A)&&(A=A.reverse());for(let nt=0,ft=D.length;nt<ft;nt++){let ct=D[nt];vs.isClockWise(ct)&&(D[nt]=ct.reverse())}function N(nt){let ct=10000000000000001e-36,At=nt[0];for(let xt=1;xt<=nt.length;xt++){let ne=xt%nt.length,Bt=nt[ne],ce=Bt.x-At.x,de=Bt.y-At.y,ve=ce*ce+de*de,O=Math.max(Math.abs(Bt.x),Math.abs(Bt.y),Math.abs(At.x),Math.abs(At.y)),$e=ct*O*O;if(ve<=$e){nt.splice(ne,1),xt--;continue}At=Bt}}N(A),D.forEach(N);let z=D.length,V=A;for(let nt=0;nt<z;nt++){let ft=D[nt];A=A.concat(ft)}function K(nt,ft,ct){return ft||Yt("ExtrudeGeometry: vec does not exist"),nt.clone().addScaledVector(ft,ct)}let X=A.length;function B(nt,ft,ct){let At,xt,ne,Bt=nt.x-ft.x,ce=nt.y-ft.y,de=ct.x-nt.x,ve=ct.y-nt.y,O=Bt*Bt+ce*ce,$e=Bt*ve-ce*de;if(Math.abs($e)>Number.EPSILON){let he=Math.sqrt(O),Ce=Math.sqrt(de*de+ve*ve),pt=ft.x-ce/he,Ve=ft.y+Bt/he,$t=ct.x-ve/Ce,Qt=ct.y+de/Ce,R=(($t-pt)*ve-(Qt-Ve)*de)/(Bt*ve-ce*de);At=pt+Bt*R-nt.x,xt=Ve+ce*R-nt.y;let T=At*At+xt*xt;if(T<=2)return new it(At,xt);ne=Math.sqrt(T/2)}else{let he=!1;Bt>Number.EPSILON?de>Number.EPSILON&&(he=!0):Bt<-Number.EPSILON?de<-Number.EPSILON&&(he=!0):Math.sign(ce)===Math.sign(ve)&&(he=!0),he?(At=-ce,xt=Bt,ne=Math.sqrt(O)):(At=Bt,xt=ce,ne=Math.sqrt(O/2))}return new it(At/ne,xt/ne)}let H=[];for(let nt=0,ft=V.length,ct=ft-1,At=nt+1;nt<ft;nt++,ct++,At++)ct===ft&&(ct=0),At===ft&&(At=0),H[nt]=B(V[nt],V[ct],V[At]);let J=[],lt,ht=H.concat();for(let nt=0,ft=z;nt<ft;nt++){let ct=D[nt];lt=[];for(let At=0,xt=ct.length,ne=xt-1,Bt=At+1;At<xt;At++,ne++,Bt++)ne===xt&&(ne=0),Bt===xt&&(Bt=0),lt[At]=B(ct[At],ct[ne],ct[Bt]);J.push(lt),ht=ht.concat(lt)}let Dt;if(g===0)Dt=vs.triangulateShape(V,D);else{let nt=[],ft=[];for(let ct=0;ct<g;ct++){let At=ct/g,xt=f*Math.cos(At*Math.PI/2),ne=p*Math.sin(At*Math.PI/2)+x;for(let Bt=0,ce=V.length;Bt<ce;Bt++){let de=K(V[Bt],H[Bt],ne);Ht(de.x,de.y,-xt),At===0&&nt.push(de)}for(let Bt=0,ce=z;Bt<ce;Bt++){let de=D[Bt];lt=J[Bt];let ve=[];for(let O=0,$e=de.length;O<$e;O++){let he=K(de[O],lt[O],ne);Ht(he.x,he.y,-xt),At===0&&ve.push(he)}At===0&&ft.push(ve)}}Dt=vs.triangulateShape(nt,ft)}let $=Dt.length,ut=p+x;for(let nt=0;nt<X;nt++){let ft=d?K(A[nt],ht[nt],ut):A[nt];_?(y.copy(w.normals[0]).multiplyScalar(ft.x),b.copy(w.binormals[0]).multiplyScalar(ft.y),S.copy(M[0]).add(y).add(b),Ht(S.x,S.y,S.z)):Ht(ft.x,ft.y,0)}for(let nt=1;nt<=h;nt++)for(let ft=0;ft<X;ft++){let ct=d?K(A[ft],ht[ft],ut):A[ft];_?(y.copy(w.normals[nt]).multiplyScalar(ct.x),b.copy(w.binormals[nt]).multiplyScalar(ct.y),S.copy(M[nt]).add(y).add(b),Ht(S.x,S.y,S.z)):Ht(ct.x,ct.y,u/h*nt)}for(let nt=g-1;nt>=0;nt--){let ft=nt/g,ct=f*Math.cos(ft*Math.PI/2),At=p*Math.sin(ft*Math.PI/2)+x;for(let xt=0,ne=V.length;xt<ne;xt++){let Bt=K(V[xt],H[xt],At);Ht(Bt.x,Bt.y,u+ct)}for(let xt=0,ne=D.length;xt<ne;xt++){let Bt=D[xt];lt=J[xt];for(let ce=0,de=Bt.length;ce<de;ce++){let ve=K(Bt[ce],lt[ce],At);_?Ht(ve.x,ve.y+M[h-1].y,M[h-1].x+ct):Ht(ve.x,ve.y,u+ct)}}}Tt(),zt();function Tt(){let nt=i.length/3;if(d){let ft=0,ct=X*ft;for(let At=0;At<$;At++){let xt=Dt[At];we(xt[2]+ct,xt[1]+ct,xt[0]+ct)}ft=h+g*2,ct=X*ft;for(let At=0;At<$;At++){let xt=Dt[At];we(xt[0]+ct,xt[1]+ct,xt[2]+ct)}}else{for(let ft=0;ft<$;ft++){let ct=Dt[ft];we(ct[2],ct[1],ct[0])}for(let ft=0;ft<$;ft++){let ct=Dt[ft];we(ct[0]+X*h,ct[1]+X*h,ct[2]+X*h)}}n.addGroup(nt,i.length/3-nt,0)}function zt(){let nt=i.length/3,ft=0;gt(V,ft),ft+=V.length;for(let ct=0,At=D.length;ct<At;ct++){let xt=D[ct];gt(xt,ft),ft+=xt.length}n.addGroup(nt,i.length/3-nt,1)}function gt(nt,ft){let ct=nt.length;for(;--ct>=0;){let At=ct,xt=ct-1;xt<0&&(xt=nt.length-1);for(let ne=0,Bt=h+g*2;ne<Bt;ne++){let ce=X*ne,de=X*(ne+1),ve=ft+At+ce,O=ft+xt+ce,$e=ft+xt+de,he=ft+At+de;Wt(ve,O,$e,he)}}}function Ht(nt,ft,ct){l.push(nt),l.push(ft),l.push(ct)}function we(nt,ft,ct){ie(nt),ie(ft),ie(ct);let At=i.length/3,xt=v.generateTopUV(n,i,At-3,At-2,At-1);le(xt[0]),le(xt[1]),le(xt[2])}function Wt(nt,ft,ct,At){ie(nt),ie(ft),ie(At),ie(ft),ie(ct),ie(At);let xt=i.length/3,ne=v.generateSideWallUV(n,i,xt-6,xt-3,xt-2,xt-1);le(ne[0]),le(ne[1]),le(ne[3]),le(ne[1]),le(ne[2]),le(ne[3])}function ie(nt){i.push(l[nt*3+0]),i.push(l[nt*3+1]),i.push(l[nt*3+2])}function le(nt){r.push(nt.x),r.push(nt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Dm(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new al[i.type]().fromJSON(i)),new s(n,t.options)}},Lm={generateTopUV:function(s,t,e,n,i){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new it(r,a),new it(o,l),new it(c,h)]},generateSideWallUV:function(s,t,e,n,i,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[i*3],f=t[i*3+1],p=t[i*3+2],x=t[r*3],g=t[r*3+1],m=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new it(a,1-l),new it(c,1-u),new it(d,1-p),new it(x,1-m)]:[new it(o,1-l),new it(h,1-u),new it(f,1-p),new it(g,1-m)]}};function Dm(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Ji=class s extends nl{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Es=class s extends me{constructor(t=[new it(0,-.5),new it(.5,0),new it(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=ae(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new L,d=new it,f=new L,p=new L,x=new L,g=0,m=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:g=t[v+1].x-t[v].x,m=t[v+1].y-t[v].y,f.x=m*1,f.y=-g,f.z=m*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:g=t[v+1].x-t[v].x,m=t[v+1].y-t[v].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(p)}for(let v=0;v<=e;v++){let M=n+v*h*i,_=Math.sin(M),w=Math.cos(M);for(let b=0;b<=t.length-1;b++){u.x=t[b].x*_,u.y=t[b].y,u.z=t[b].x*w,a.push(u.x,u.y,u.z),d.x=v/e,d.y=b/(t.length-1),o.push(d.x,d.y);let y=l[3*b+0]*_,S=l[3*b+1],C=l[3*b+0]*w;c.push(y,S,C)}}for(let v=0;v<e;v++)for(let M=0;M<t.length-1;M++){let _=M+v*t.length,w=_,b=_+t.length,y=_+t.length+1,S=_+1;r.push(w,b,S),r.push(y,S,b)}this.setIndex(r),this.setAttribute("position",new Vt(a,3)),this.setAttribute("uv",new Vt(o,2)),this.setAttribute("normal",new Vt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}};var Jn=class s extends me{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],p=[],x=[],g=[];for(let m=0;m<h;m++){let v=m*d-a;for(let M=0;M<c;M++){let _=M*u-r;p.push(_,-v,0),x.push(0,0,1),g.push(M/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<o;v++){let M=v+c*m,_=v+c*(m+1),w=v+1+c*(m+1),b=v+1+c*m;f.push(M,_,b),f.push(_,w,b)}this.setIndex(f),this.setAttribute("position",new Vt(p,3)),this.setAttribute("normal",new Vt(x,3)),this.setAttribute("uv",new Vt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var As=class s extends me{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new L,d=new L,f=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let v=[],M=m/n,_=a+M*o,w=t*Math.cos(_),b=Math.sqrt(t*t-w*w),y=0;m===0&&a===0?y=.5/e:m===n&&l===Math.PI&&(y=-.5/e);for(let S=0;S<=e;S++){let C=S/e,A=i+C*r;u.x=-b*Math.cos(A),u.y=w,u.z=b*Math.sin(A),p.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),g.push(C+y,1-M),v.push(c++)}h.push(v)}for(let m=0;m<n;m++)for(let v=0;v<e;v++){let M=h[m][v+1],_=h[m][v],w=h[m+1][v],b=h[m+1][v+1];(m!==0||a>0)&&f.push(M,_,b),(m!==n-1||l<Math.PI)&&f.push(_,w,b)}this.setIndex(f),this.setAttribute("position",new Vt(p,3)),this.setAttribute("normal",new Vt(x,3)),this.setAttribute("uv",new Vt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ya=class s extends me{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],u=[],d=new L,f=new L,p=new L;for(let x=0;x<=n;x++){let g=a+x/n*o;for(let m=0;m<=i;m++){let v=m/i*r;f.x=(t+e*Math.cos(g))*Math.cos(v),f.y=(t+e*Math.cos(g))*Math.sin(v),f.z=e*Math.sin(g),c.push(f.x,f.y,f.z),d.x=t*Math.cos(v),d.y=t*Math.sin(v),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(m/i),u.push(x/n)}}for(let x=1;x<=n;x++)for(let g=1;g<=i;g++){let m=(i+1)*x+g-1,v=(i+1)*(x-1)+g-1,M=(i+1)*(x-1)+g,_=(i+1)*x+g;l.push(m,v,_),l.push(v,M,_)}this.setIndex(l),this.setAttribute("position",new Vt(c,3)),this.setAttribute("normal",new Vt(h,3)),this.setAttribute("uv",new Vt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var _a=class s extends me{constructor(t=new fa(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new L,l=new L,c=new it,h=new L,u=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Vt(u,3)),this.setAttribute("normal",new Vt(d,3)),this.setAttribute("uv",new Vt(f,2));function x(){for(let M=0;M<e;M++)g(M);g(r===!1?e:0),v(),m()}function g(M){h=t.getPointAt(M/e,h);let _=a.normals[M],w=a.binormals[M];for(let b=0;b<=i;b++){let y=b/i*Math.PI*2,S=Math.sin(y),C=-Math.cos(y);l.x=C*_.x+S*w.x,l.y=C*_.y+S*w.y,l.z=C*_.z+S*w.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function m(){for(let M=1;M<=e;M++)for(let _=1;_<=i;_++){let w=(i+1)*(M-1)+(_-1),b=(i+1)*M+(_-1),y=(i+1)*M+_,S=(i+1)*(M-1)+_;p.push(w,b,S),p.push(b,y,S)}}function v(){for(let M=0;M<=e;M++)for(let _=0;_<=i;_++)c.x=M/e,c.y=_/i,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new al[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Fs(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(xd(i))i.isRenderTargetTexture?(Xt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(xd(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function mn(s){let t={};for(let e=0;e<s.length;e++){let n=Fs(s[e]);for(let i in n)t[i]=n[i]}return t}function xd(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Nm(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function jh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:pe.workingColorSpace}var pf={clone:Fs,merge:mn},Um=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Fm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,on=class extends mi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Um,this.fragmentShader=Fm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Fs(t.uniforms),this.uniformsGroups=Nm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new kt().setHex(i.value);break;case"v2":this.uniforms[n].value=new it().fromArray(i.value);break;case"v3":this.uniforms[n].value=new L().fromArray(i.value);break;case"v4":this.uniforms[n].value=new Pe().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Zt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new qt().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Ki=class extends on{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},ji=class extends mi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new kt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sc,this.normalScale=new it(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var ll=class extends mi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=$d,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},cl=class extends mi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function js(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Do(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Qi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},hl=class extends Qi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:dh,endingEnd:dh}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case fh:r=t,o=2*e-n;break;case ph:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case fh:a=t,l=2*n-e;break;case ph:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-e)/(i-e),x=p*p,g=x*p,m=-d*g+2*d*x-d*p,v=(1+d)*g+(-1.5-2*d)*x+(-.5+d)*p+1,M=(-1-f)*g+(1.5+f)*x+.5*p,_=f*g-f*x;for(let w=0;w!==o;++w)r[w]=m*a[h+w]+v*a[c+w]+M*a[l+w]+_*a[u+w];return r}},ul=class extends Qi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},dl=class extends Qi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},fl=class extends Qi{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-e)/(i-e),x=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*p;return r}let d=o*2,f=t-1;for(let p=0;p!==o;++p){let x=a[c+p],g=a[l+p],m=f*d+p*2,v=u[m],M=u[m+1],_=t*d+p*2,w=h[_],b=h[_+1],y=Bm(n,e,v,w,i);r[p]=mf(y,x,M,b,g)}return r}};function mf(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function Om(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function Bm(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=mf(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=Om(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Cn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=js(e,this.TimeBufferType),this.values=js(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:js(t.times,Array),values:js(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),Do(t.settings)&&(n.settings={inTangents:js(t.settings.inTangents,Array),outTangents:js(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new dl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ul(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new hl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new fl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Qr:e=this.InterpolantFactoryMethodDiscrete;break;case Yo:e=this.InterpolantFactoryMethodLinear;break;case Oo:e=this.InterpolantFactoryMethodSmooth;break;case uh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Xt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Qr;case this.InterpolantFactoryMethodLinear:return Yo;case this.InterpolantFactoryMethodSmooth:return Oo;case this.InterpolantFactoryMethodBezier:return uh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;Do(this.settings)&&(vd(this.settings.inTangents,t),vd(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;Do(this.settings)&&(yd(this.settings.inTangents,t),yd(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Yt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Yt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Yt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Yt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&Ep(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Yt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Oo,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let p=0;p!==n;++p){let x=e[u+p];if(x!==e[d+p]||x!==e[f+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,Do(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function vd(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function yd(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Cn.prototype.ValueTypeName="";Cn.prototype.TimeBufferType=Float32Array;Cn.prototype.ValueBufferType=Float32Array;Cn.prototype.DefaultInterpolation=Yo;var ts=class extends Cn{constructor(t,e,n){super(t,e,n)}};ts.prototype.ValueTypeName="bool";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Qr;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var pl=class extends Cn{constructor(t,e,n,i){super(t,e,n,i)}};pl.prototype.ValueTypeName="color";var ml=class extends Cn{constructor(t,e,n,i){super(t,e,n,i)}};ml.prototype.ValueTypeName="number";var gl=class extends Qi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)rn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ma=class extends Cn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new gl(this.times,this.values,this.getValueSize(),t)}};Ma.prototype.ValueTypeName="quaternion";Ma.prototype.InterpolantFactoryMethodSmooth=void 0;var es=class extends Cn{constructor(t,e,n){super(t,e,n)}};es.prototype.ValueTypeName="string";es.prototype.ValueBufferType=Array;es.prototype.DefaultInterpolation=Qr;es.prototype.InterpolantFactoryMethodLinear=void 0;es.prototype.InterpolantFactoryMethodSmooth=void 0;var xl=class extends Cn{constructor(t,e,n,i){super(t,e,n,i)}};xl.prototype.ValueTypeName="vector";var ko={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(_d(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!_d(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function _d(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var vl=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},gf=new vl,vr=class{constructor(t){this.manager=t!==void 0?t:gf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};vr.DEFAULT_MATERIAL_NAME="__DEFAULT";var Qs=new WeakMap,yl=class extends vr{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=ko.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let u=Qs.get(a);u===void 0&&(u=[],Qs.set(a,u)),u.push({onLoad:e,onError:i})}return a}let o=ar("img");function l(){h(),e&&e(this);let u=Qs.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}Qs.delete(this),r.manager.itemEnd(t)}function c(u){h(),i&&i(u),ko.remove(`image:${t}`);let d=Qs.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(u)}Qs.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ko.add(`image:${t}`,o),r.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}};var ba=class extends vr{constructor(t){super(t)}load(t,e,n,i){let r=new pn,a=new yl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},Rs=class extends an{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new kt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var hh=new qt,Md=new L,bd=new L,yr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new it(512,512),this.mapType=Sn,this.map=null,this.mapPass=null,this.matrix=new qt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Yi,this._frameExtents=new it(1,1),this._viewportCount=1,this._viewports=[new Pe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Md.setFromMatrixPosition(t.matrixWorld),e.position.copy(Md),bd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(bd),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){hh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(hh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===rr||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(hh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},No=new L,Uo=new rn,li=new L,Di=class extends an{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qt,this.projectionMatrix=new qt,this.projectionMatrixInverse=new qt,this.coordinateSystem=Ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(No,Uo,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(No,Uo,li.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(No,Uo,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(No,Uo,li.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},Xi=new L,Sd=new it,wd=new it,sn=class extends Di{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=_s*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(nr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return _s*2*Math.atan(Math.tan(nr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Xi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Xi.x,Xi.y).multiplyScalar(-t/Xi.z),Xi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Xi.x,Xi.y).multiplyScalar(-t/Xi.z)}getViewSize(t,e){return this.getViewBounds(t,Sd,wd),e.subVectors(wd,Sd)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(nr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},yh=class extends yr{constructor(){super(new sn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=_s*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Sa=class extends Rs{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.target=new an,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new yh}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},_h=class extends yr{constructor(){super(new sn(90,1,.5,500)),this.isPointLightShadow=!0}},_r=class extends Rs{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new _h}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},wa=class extends Di{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Mh=class extends yr{constructor(){super(new wa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Cs=class extends Rs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.target=new an,this.shadow=new Mh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},Ta=class extends Rs{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}};var Ea=class extends me{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var tr=-90,er=1,Mr=class extends an{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new sn(tr,er,t,e);i.layers=this.layers,this.add(i);let r=new sn(tr,er,t,e);r.layers=this.layers,this.add(r);let a=new sn(tr,er,t,e);a.layers=this.layers,this.add(a);let o=new sn(tr,er,t,e);o.layers=this.layers,this.add(o);let l=new sn(tr,er,t,e);l.layers=this.layers,this.add(l);let c=new sn(tr,er,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Ln)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===rr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},_l=class extends sn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Qh="\\[\\]\\.:\\/",km=new RegExp("["+Qh+"]","g"),tu="[^"+Qh+"]",zm="[^"+Qh.replace("\\.","")+"]",Hm=/((?:WC+[\/:])*)/.source.replace("WC",tu),Vm=/(WCOD+)?/.source.replace("WCOD",zm),Gm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",tu),Wm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",tu),qm=new RegExp("^"+Hm+Vm+Gm+Wm+"$"),Xm=["material","materials","bones","map"],Fo=["__proto__","constructor","prototype"],bh=class{constructor(t,e,n){let i=n||Oe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Oe=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(km,"")}static parseTrackName(t){let e=qm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Xm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Xt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Fo.includes(n)||Fo.includes(e.objectIndex)||Fo.includes(i)||Fo.includes(r)){Yt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Yt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Yt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Yt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Yt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Yt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Yt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Yt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Oe.Composite=bh;Oe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Oe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Oe.prototype.GetterByBindingType=[Oe.prototype._getValue_direct,Oe.prototype._getValue_array,Oe.prototype._getValue_arrayElement,Oe.prototype._getValue_toArray];Oe.prototype.SetterByBindingTypeAndVersioning=[[Oe.prototype._setValue_direct,Oe.prototype._setValue_direct_setNeedsUpdate,Oe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Oe.prototype._setValue_array,Oe.prototype._setValue_array_setNeedsUpdate,Oe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Oe.prototype._setValue_arrayElement,Oe.prototype._setValue_arrayElement_setNeedsUpdate,Oe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Oe.prototype._setValue_fromArray,Oe.prototype._setValue_fromArray_setNeedsUpdate,Oe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var my=new Float32Array(1);var Sh=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};function eu(s,t,e,n){let i=$m(n);switch(e){case Vh:return s*t;case Ar:return s*t/i.components*i.byteLength;case Tl:return s*t/i.components*i.byteLength;case rs:return s*t*2/i.components*i.byteLength;case El:return s*t*2/i.components*i.byteLength;case Gh:return s*t*3/i.components*i.byteLength;case Qn:return s*t*4/i.components*i.byteLength;case Al:return s*t*4/i.components*i.byteLength;case Ca:case Ia:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Pa:case La:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Cl:case Pl:return Math.max(s,16)*Math.max(t,8)/4;case Rl:case Il:return Math.max(s,8)*Math.max(t,8)/2;case Ll:case Dl:case Ul:case Fl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Nl:case Da:case Ol:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Bl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case kl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case zl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Hl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Vl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Gl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Wl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case ql:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Xl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case $l:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Yl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Zl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Jl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Kl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case jl:case Ql:case tc:return Math.ceil(s/4)*Math.ceil(t/4)*16;case ec:case nc:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Na:case ic:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function $m(s){switch(s){case Sn:case Bh:return{byteLength:1,components:1};case Er:case kh:case wn:return{byteLength:2,components:1};case Sl:case wl:return{byteLength:2,components:4};case jn:case bl:case ln:return{byteLength:4,components:1};case zh:case Hh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Xt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Bf(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function t0(s){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=s.HALF_FLOAT;else if(h instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,u);else{d.sort(i);let f=0;for(let p=1;p<d.length;p++){let x=d[f],g=d[p];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++f,d[f]=g)}d.length=f+1;for(let p=0,x=d.length;p<x;p++){let g=d[p];s.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(s.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var e0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,n0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,i0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,s0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,r0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,a0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,o0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,l0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,c0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,h0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,u0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,d0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,f0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,p0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,m0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,g0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,x0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,v0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,y0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,_0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,M0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,b0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,S0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,w0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,T0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,E0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,A0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,R0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,C0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,I0="gl_FragColor = linearToOutputTexel( gl_FragColor );",P0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,L0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,D0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,N0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,U0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,F0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,O0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,B0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,k0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,z0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,H0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,V0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,G0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,W0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,q0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,X0=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,$0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Y0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Z0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,J0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,K0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,j0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Q0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,tg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,eg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ng=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ig=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,sg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ag=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,og=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,lg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,cg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,hg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ug=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,dg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,fg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,pg=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,mg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,xg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,yg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,_g=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Sg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,wg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Tg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Eg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ag=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Rg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Cg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Ig=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Pg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Lg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Dg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ng=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ug=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Fg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Og=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Bg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,kg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,zg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Hg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Vg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Gg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Wg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,qg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Xg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$g=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Yg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Zg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Kg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Qg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,tx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ex=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ix=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ax=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ox=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,lx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,cx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,hx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ux=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,fx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,px=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,mx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,yx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_x=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Mx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,bx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Tx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ex=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ax=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Cx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ix=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Px=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Dx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,oe={alphahash_fragment:e0,alphahash_pars_fragment:n0,alphamap_fragment:i0,alphamap_pars_fragment:s0,alphatest_fragment:r0,alphatest_pars_fragment:a0,aomap_fragment:o0,aomap_pars_fragment:l0,batching_pars_vertex:c0,batching_vertex:h0,begin_vertex:u0,beginnormal_vertex:d0,bsdfs:f0,iridescence_fragment:p0,bumpmap_pars_fragment:m0,clipping_planes_fragment:g0,clipping_planes_pars_fragment:x0,clipping_planes_pars_vertex:v0,clipping_planes_vertex:y0,color_fragment:_0,color_pars_fragment:M0,color_pars_vertex:b0,color_vertex:S0,common:w0,defaultnormal_vertex:T0,displacementmap_pars_vertex:E0,displacementmap_vertex:A0,emissivemap_fragment:R0,emissivemap_pars_fragment:C0,colorspace_fragment:I0,colorspace_pars_fragment:P0,envmap_fragment:L0,envmap_common_pars_fragment:D0,envmap_pars_fragment:N0,envmap_pars_vertex:U0,envmap_physical_pars_fragment:X0,envmap_vertex:F0,fog_vertex:O0,fog_pars_vertex:B0,fog_fragment:k0,fog_pars_fragment:z0,gradientmap_pars_fragment:H0,lightmap_pars_fragment:V0,lights_lambert_fragment:G0,lights_lambert_pars_fragment:W0,lights_pars_begin:q0,lights_toon_fragment:$0,lights_toon_pars_fragment:Y0,lights_phong_fragment:Z0,lights_phong_pars_fragment:J0,lights_physical_fragment:K0,lights_physical_pars_fragment:j0,lights_fragment_begin:Q0,lights_fragment_maps:tg,lights_fragment_end:eg,lightprobes_pars_fragment:ng,logdepthbuf_fragment:ig,logdepthbuf_pars_fragment:sg,logdepthbuf_pars_vertex:rg,logdepthbuf_vertex:ag,map_fragment:og,map_pars_fragment:lg,map_particle_fragment:cg,map_particle_pars_fragment:hg,metalnessmap_fragment:ug,metalnessmap_pars_fragment:dg,morphinstance_vertex:fg,morphcolor_vertex:pg,morphnormal_vertex:mg,morphtarget_pars_vertex:gg,morphtarget_vertex:xg,normal_fragment_begin:vg,normal_fragment_maps:yg,normal_pars_fragment:_g,normal_pars_vertex:Mg,normal_vertex:bg,normalmap_pars_fragment:Sg,clearcoat_normal_fragment_begin:wg,clearcoat_normal_fragment_maps:Tg,clearcoat_pars_fragment:Eg,iridescence_pars_fragment:Ag,opaque_fragment:Rg,packing:Cg,premultiplied_alpha_fragment:Ig,project_vertex:Pg,dithering_fragment:Lg,dithering_pars_fragment:Dg,roughnessmap_fragment:Ng,roughnessmap_pars_fragment:Ug,shadowmap_pars_fragment:Fg,shadowmap_pars_vertex:Og,shadowmap_vertex:Bg,shadowmask_pars_fragment:kg,skinbase_vertex:zg,skinning_pars_vertex:Hg,skinning_vertex:Vg,skinnormal_vertex:Gg,specularmap_fragment:Wg,specularmap_pars_fragment:qg,tonemapping_fragment:Xg,tonemapping_pars_fragment:$g,transmission_fragment:Yg,transmission_pars_fragment:Zg,uv_pars_fragment:Jg,uv_pars_vertex:Kg,uv_vertex:jg,worldpos_vertex:Qg,background_vert:tx,background_frag:ex,backgroundCube_vert:nx,backgroundCube_frag:ix,cube_vert:sx,cube_frag:rx,depth_vert:ax,depth_frag:ox,distance_vert:lx,distance_frag:cx,equirect_vert:hx,equirect_frag:ux,linedashed_vert:dx,linedashed_frag:fx,meshbasic_vert:px,meshbasic_frag:mx,meshlambert_vert:gx,meshlambert_frag:xx,meshmatcap_vert:vx,meshmatcap_frag:yx,meshnormal_vert:_x,meshnormal_frag:Mx,meshphong_vert:bx,meshphong_frag:Sx,meshphysical_vert:wx,meshphysical_frag:Tx,meshtoon_vert:Ex,meshtoon_frag:Ax,points_vert:Rx,points_frag:Cx,shadow_vert:Ix,shadow_frag:Px,sprite_vert:Lx,sprite_frag:Dx},Ba=class extends qe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new sa(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new bn(5,5,5),r=new on({name:"CubemapFromEquirect",uniforms:Fs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:yn,blending:Ps});r.uniforms.tEquirect.value=e;let a=new xe(i,r),o=e.minFilter;return e.minFilter===Kn&&(e.minFilter=We),new Mr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},oc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Mr(1,10,null),this._boxMesh=new xe(new bn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ni||t.mapping===ss?(this._cubemapMaterial===null&&(this._cubemapMaterial=vf(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=xf(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function lc(s,t,e){return new Ba(s,{minFilter:Kn,generateMipmaps:t,type:wn,colorSpace:ys,depthBuffer:e})}function Ir(s,t,e){return new on({name:s,uniforms:t,vertexShader:oe.cube_vert,fragmentShader:e,side:yn,blending:Ps,depthTest:!1,depthWrite:!1})}function xf(s){return Ir(s+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function vf(s){return Ir(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Nx=256,yf=256,Ux=512,su=class{constructor(t){this._cubeMapGenerator=new oc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let i=e*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(Ua(6/r),16),Nx),o=Math.min(2*a,yf),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=lc(a,!1,!1),n.texture.minFilter=We);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Fx());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,i=t.mapping===Ni||t.mapping===ss?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Ua(i),yf),Ux);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=lc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Fx(){return Ir("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Et={common:{diffuse:{value:new kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Zt}},envmap:{envMap:{value:null},envMapRotation:{value:new Zt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Zt},normalScale:{value:new it(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new kt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0},uvTransform:{value:new Zt}},sprite:{diffuse:{value:new kt(16777215)},opacity:{value:1},center:{value:new it(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}}},vi={basic:{uniforms:mn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:oe.meshbasic_vert,fragmentShader:oe.meshbasic_frag},lambert:{uniforms:mn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new kt(0)},envMapIntensity:{value:1}}]),vertexShader:oe.meshlambert_vert,fragmentShader:oe.meshlambert_frag},phong:{uniforms:mn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new kt(0)},specular:{value:new kt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:oe.meshphong_vert,fragmentShader:oe.meshphong_frag},standard:{uniforms:mn([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag},toon:{uniforms:mn([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new kt(0)}}]),vertexShader:oe.meshtoon_vert,fragmentShader:oe.meshtoon_frag},matcap:{uniforms:mn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:oe.meshmatcap_vert,fragmentShader:oe.meshmatcap_frag},points:{uniforms:mn([Et.points,Et.fog]),vertexShader:oe.points_vert,fragmentShader:oe.points_frag},dashed:{uniforms:mn([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:oe.linedashed_vert,fragmentShader:oe.linedashed_frag},depth:{uniforms:mn([Et.common,Et.displacementmap]),vertexShader:oe.depth_vert,fragmentShader:oe.depth_frag},normal:{uniforms:mn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:oe.meshnormal_vert,fragmentShader:oe.meshnormal_frag},sprite:{uniforms:mn([Et.sprite,Et.fog]),vertexShader:oe.sprite_vert,fragmentShader:oe.sprite_frag},background:{uniforms:{uvTransform:{value:new Zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:oe.background_vert,fragmentShader:oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Zt}},vertexShader:oe.backgroundCube_vert,fragmentShader:oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:oe.cube_vert,fragmentShader:oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:oe.equirect_vert,fragmentShader:oe.equirect_frag},distance:{uniforms:mn([Et.common,Et.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:oe.distance_vert,fragmentShader:oe.distance_frag},shadow:{uniforms:mn([Et.lights,Et.fog,{color:{value:new kt(0)},opacity:{value:1}}]),vertexShader:oe.shadow_vert,fragmentShader:oe.shadow_frag}};vi.physical={uniforms:mn([vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Zt},clearcoatNormalScale:{value:new it(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Zt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Zt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Zt},sheen:{value:0},sheenColor:{value:new kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Zt},transmissionSamplerSize:{value:new it},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Zt},attenuationDistance:{value:0},attenuationColor:{value:new kt(0)},specularColor:{value:new kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Zt},anisotropyVector:{value:new it},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Zt}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag};var rc={r:0,b:0,g:0},Ox=new qt,kf=new Zt;kf.set(-1,0,0,0,1,0,0,0,1);function Bx(s,t,e,n,i,r){let a=new kt(0),o=i===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,p=null;function x(w){let b=w.isScene===!0?w.background:null;if(b&&b.isTexture){let y=b.mapping;(y===Ni||y===ss||y===Aa||y===Ra)&&w.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=g(w):b=t.get(b)}return b}function g(w){let b=w.background,y=f.get(w);y===void 0&&(y={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){y.texture.removeEventListener("dispose",y.onTextureDispose),y.texture=null,y.renderTarget.dispose(),y.renderTarget=null}},f.set(w,y));let S=w.backgroundBlurriness;if(y.texture!==b||y.version!==b.pmremVersion||y.blurriness!==S){let C=b.image;if(!(C&&(b.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;p===null&&(p=new su(s)),y.renderTarget=p.fromTexture(b,S,y.renderTarget),y.texture!==b&&(y.texture!==null&&y.texture.removeEventListener("dispose",y.onTextureDispose),b.addEventListener("dispose",y.onTextureDispose),y.texture=b),y.version=b.pmremVersion,y.blurriness=S}return y.renderTarget.texture}function m(w){let b=!1,y=x(w);y===null?M(a,o):y&&y.isColor&&(M(y,1),b=!0);let S=s.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function v(w,b){let y=x(b);y&&y.isCubeTexture?(c===void 0&&(c=new xe(new bn(1,1,1),new on({name:"BackgroundCubeMaterial",uniforms:Fs(vi.backgroundCube.uniforms),vertexShader:vi.backgroundCube.vertexShader,fragmentShader:vi.backgroundCube.fragmentShader,side:yn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,C,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Ox.makeRotationFromEuler(b.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(kf),c.material.toneMapped=pe.getTransfer(y.colorSpace)!==be,(h!==y||u!==y.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=y,u=y.version,d=s.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new xe(new Jn(2,2),new on({name:"BackgroundMaterial",uniforms:Fs(vi.background.uniforms),vertexShader:vi.background.vertexShader,fragmentShader:vi.background.fragmentShader,side:ns,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=pe.getTransfer(y.colorSpace)!==be,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||u!==y.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=y,u=y.version,d=s.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function M(w,b){w.getRGB(rc,jh(s)),e.buffers.color.setClear(rc.r,rc.g,rc.b,b,r)}function _(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(w,b=1){a.set(w),o=b,M(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,M(a,o)},render:m,addToRenderList:v,dispose:_}}function kx(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,a=!1;function o(D,k,N,z,V){let K=!1,X=u(D,z,N,k);r!==X&&(r=X,c(r.object)),K=f(D,z,N,V),K&&p(D,z,N,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(K||a)&&(a=!1,_(D,k,N,z),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(D){return s.bindVertexArray(D)}function h(D){return s.deleteVertexArray(D)}function u(D,k,N,z){let V=z.wireframe===!0,K=n[k.id];K===void 0&&(K={},n[k.id]=K);let X=D.isInstancedMesh===!0?D.id:0,B=K[X];B===void 0&&(B={},K[X]=B);let H=B[N.id];H===void 0&&(H={},B[N.id]=H);let J=H[V];return J===void 0&&(J=d(l()),H[V]=J),J}function d(D){let k=[],N=[],z=[];for(let V=0;V<e;V++)k[V]=0,N[V]=0,z[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:N,attributeDivisors:z,object:D,attributes:{},index:null}}function f(D,k,N,z){let V=r.attributes,K=k.attributes,X=0,B=N.getAttributes();for(let H in B)if(B[H].location>=0){let lt=V[H],ht=K[H];if(ht===void 0&&(H==="instanceMatrix"&&D.instanceMatrix&&(ht=D.instanceMatrix),H==="instanceColor"&&D.instanceColor&&(ht=D.instanceColor)),lt===void 0||lt.attribute!==ht||ht&&lt.data!==ht.data)return!0;X++}return r.attributesNum!==X||r.index!==z}function p(D,k,N,z){let V={},K=k.attributes,X=0,B=N.getAttributes();for(let H in B)if(B[H].location>=0){let lt=K[H];lt===void 0&&(H==="instanceMatrix"&&D.instanceMatrix&&(lt=D.instanceMatrix),H==="instanceColor"&&D.instanceColor&&(lt=D.instanceColor));let ht={};ht.attribute=lt,lt&&lt.data&&(ht.data=lt.data),V[H]=ht,X++}r.attributes=V,r.attributesNum=X,r.index=z}function x(){let D=r.newAttributes;for(let k=0,N=D.length;k<N;k++)D[k]=0}function g(D){m(D,0)}function m(D,k){let N=r.newAttributes,z=r.enabledAttributes,V=r.attributeDivisors;N[D]=1,z[D]===0&&(s.enableVertexAttribArray(D),z[D]=1),V[D]!==k&&(s.vertexAttribDivisor(D,k),V[D]=k)}function v(){let D=r.newAttributes,k=r.enabledAttributes;for(let N=0,z=k.length;N<z;N++)k[N]!==D[N]&&(s.disableVertexAttribArray(N),k[N]=0)}function M(D,k,N,z,V,K,X){X===!0?s.vertexAttribIPointer(D,k,N,V,K):s.vertexAttribPointer(D,k,N,z,V,K)}function _(D,k,N,z){x();let V=z.attributes,K=N.getAttributes(),X=k.defaultAttributeValues;for(let B in K){let H=K[B];if(H.location>=0){let J=V[B];if(J===void 0&&(B==="instanceMatrix"&&D.instanceMatrix&&(J=D.instanceMatrix),B==="instanceColor"&&D.instanceColor&&(J=D.instanceColor)),J!==void 0){let lt=J.normalized,ht=J.itemSize,Dt=t.get(J);if(Dt===void 0)continue;let $=Dt.buffer,ut=Dt.type,Tt=Dt.bytesPerElement,zt=ut===s.INT||ut===s.UNSIGNED_INT||J.gpuType===bl;if(J.isInterleavedBufferAttribute){let gt=J.data,Ht=gt.isInterleavedBuffer===!0?gt.stride:gt.itemSize,we=J.offset;if(gt.isInstancedInterleavedBuffer||gt.isInstancedBufferAttribute){for(let Wt=0;Wt<H.locationSize;Wt++)m(H.location+Wt,gt.meshPerAttribute);D.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=gt.meshPerAttribute*gt.count)}else for(let Wt=0;Wt<H.locationSize;Wt++)g(H.location+Wt);s.bindBuffer(s.ARRAY_BUFFER,$);for(let Wt=0;Wt<H.locationSize;Wt++)M(H.location+Wt,ht/H.locationSize,ut,lt,Ht*Tt,(we+ht/H.locationSize*Wt)*Tt,zt)}else{if(J.isInstancedBufferAttribute){for(let gt=0;gt<H.locationSize;gt++)m(H.location+gt,J.meshPerAttribute);D.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let gt=0;gt<H.locationSize;gt++)g(H.location+gt);s.bindBuffer(s.ARRAY_BUFFER,$);for(let gt=0;gt<H.locationSize;gt++)M(H.location+gt,ht/H.locationSize,ut,lt,ht*Tt,ht/H.locationSize*gt*Tt,zt)}}else if(X!==void 0){let lt=X[B];if(lt!==void 0)switch(lt.length){case 2:s.vertexAttrib2fv(H.location,lt);break;case 3:s.vertexAttrib3fv(H.location,lt);break;case 4:s.vertexAttrib4fv(H.location,lt);break;default:s.vertexAttrib1fv(H.location,lt)}}}}v()}function w(){C();for(let D in n){let k=n[D];for(let N in k){let z=k[N];for(let V in z){let K=z[V];for(let X in K)h(K[X].object),delete K[X];delete z[V]}}delete n[D]}}function b(D){if(n[D.id]===void 0)return;let k=n[D.id];for(let N in k){let z=k[N];for(let V in z){let K=z[V];for(let X in K)h(K[X].object),delete K[X];delete z[V]}}delete n[D.id]}function y(D){for(let k in n){let N=n[k];for(let z in N){let V=N[z];if(V[D.id]===void 0)continue;let K=V[D.id];for(let X in K)h(K[X].object),delete K[X];delete V[D.id]}}}function S(D){for(let k in n){let N=n[k],z=D.isInstancedMesh===!0?D.id:0,V=N[z];if(V!==void 0){for(let K in V){let X=V[K];for(let B in X)h(X[B].object),delete X[B];delete V[K]}delete N[z],Object.keys(N).length===0&&delete n[k]}}}function C(){A(),a=!0,r!==i&&(r=i,c(r.object))}function A(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:C,resetDefaultState:A,dispose:w,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:y,initAttributes:x,enableAttribute:g,disableUnusedAttributes:v}}function zx(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Hx(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let y=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(y){return!(y!==Qn&&n.convert(y)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(y){let S=y===wn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(y!==Sn&&y!==ln&&!S&&n.convert(y)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Xt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Xt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Xt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),v=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),b=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:v,maxVaryings:M,maxFragmentUniforms:_,maxSamples:w,samples:b}}function Vx(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Yn,o=new Zt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=s.get(u);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{let v=r?0:n,M=v*4,_=m.clippingState||null;l.value=_,_=h(p,d,M,f);for(let w=0;w!==M;++w)_[w]=e[w];m.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,p){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=f+x*4,v=d.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<m)&&(g=new Float32Array(m));for(let M=0,_=f;M!==x;++M,_+=4)a.copy(u[M]).applyMatrix4(v,o),a.normal.toArray(g,_),g[_+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var _f=256,Gx=3,Wx=20,zf=256,Hf=16,qx=3,Xx=new L,$x=new kt,Cr=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new oc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=Xx}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor($x));let g=new Mr(n,i,h);return g.position.copy(o),g.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(_f,Ua(t))}_fromTexture(t,e){t.mapping===Ni||t.mapping===ss?this._setSize(t.image.length===0?_f:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=lc(t,!1,!1),n=Math.log2(t)-Gx;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=lc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Yx(),this._integrationMaterial=Zx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Hf);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-qx)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(zf*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Jx());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function Yx(){return Ir("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${zf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Zx(){return Ir("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Hf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Jx(){return Ir("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Wx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Kx(s){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Aa||f===Ra)if(t.has(d)){let p=t.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let x=new Ba(p.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Aa||f===Ra,x=f===Ni||f===ss;if(p||x){let g=e.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new Cr(s)),g=p?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let v=d.image;return p&&v&&v.height>0||x&&v&&l(v)?(n===null&&(n=new Cr(s)),g=p?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===Aa?d.mapping=Ni:f===Ra&&(d.mapping=ss),d}function l(d){let f=0,p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function jx(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&hi("WebGLRenderer: "+n+" extension not supported."),i}}}function Qx(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return i[x.id]!==void 0||(x.addEventListener("dispose",o),i[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let g in x)t.update(x[g],s.ARRAY_BUFFER)}function u(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let v=x!==null?x.count:g.count-1,M=g.count>=65535?bs:Ms,_=new M(Math.ceil(v/3)*6,1),w=_.array;if(x!==null){let y=x.array;m=x.version;for(let S=0,C=0;S<v;S+=3){let A=y[S+0],D=y[S+1],k=y[S+2];w[C++]=A,w[C++]=D,w[C++]=D,w[C++]=k,w[C++]=k,w[C++]=A}}else{m=g.version;for(let y=0,S=0;y<v;y+=3){let C=y+0,A=y+1,D=y+2;w[S++]=C,w[S++]=A,w[S++]=A,w[S++]=D,w[S++]=D,w[S++]=C}}_.version=m;let b=r.get(p);b&&t.remove(b),r.set(p,_)}function d(p){let x=r.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in i){let x=i[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function tv(s,t,e){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(n,d,r,u*a),e.update(d,n,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,u*a,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let x=0;for(let g=0;g<f;g++)x+=d[g];e.update(x,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ev(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Yt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function nv(s,t,e){let n=new WeakMap,i=new Pe;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let C=function(){y.dispose(),n.delete(o),o.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],M=0;f===!0&&(M=1),p===!0&&(M=2),x===!0&&(M=3);let _=o.attributes.position.count*M,w=1;_>t.maxTextureSize&&(w=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let b=new Float32Array(_*w*4*u),y=new ea(b,_,w,u);y.type=ln,y.needsUpdate=!0;let S=M*4;for(let A=0;A<u;A++){let D=g[A],k=m[A],N=v[A],z=_*w*4*A;for(let V=0;V<D.count;V++){let K=V*S;f===!0&&(i.fromBufferAttribute(D,V),b[z+K+0]=i.x,b[z+K+1]=i.y,b[z+K+2]=i.z,b[z+K+3]=0),p===!0&&(i.fromBufferAttribute(k,V),b[z+K+4]=i.x,b[z+K+5]=i.y,b[z+K+6]=i.z,b[z+K+7]=0),x===!0&&(i.fromBufferAttribute(N,V),b[z+K+8]=i.x,b[z+K+9]=i.y,b[z+K+10]=i.z,b[z+K+11]=N.itemSize===4?i.w:1)}}d={count:u,texture:y,size:new it(_,w)},n.set(o,d),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function iv(s,t,e,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var sv={[Ch]:"LINEAR_TONE_MAPPING",[Ih]:"REINHARD_TONE_MAPPING",[Ph]:"CINEON_TONE_MAPPING",[Lh]:"ACES_FILMIC_TONE_MAPPING",[Nh]:"AGX_TONE_MAPPING",[Uh]:"NEUTRAL_TONE_MAPPING",[Dh]:"CUSTOM_TONE_MAPPING"};function rv(s,t,e,n,i,r){let a=new qe(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new me;h.setAttribute("position",new Vt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Vt([0,2,0,0,2,0],2));let u=new Ki({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new xe(h,u),f=new wa(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,v=null,M=[],_=!1,w=performance.now();this.setSize=function(b,y){a.setSize(b,y),o!==null&&o.setSize(b,y),l!==null&&l.setSize(b,y);for(let S=0;S<M.length;S++){let C=M[S];C.setSize&&C.setSize(b,y)}},this.setEffects=function(b){M=b,_=M.length>0&&M[0].isRenderPass===!0;let y=a.width,S=a.height;M.length>0&&o===null&&(o=new qe(y,S,{type:wn,depthBuffer:!1,stencilBuffer:!1}),l=new qe(y,S,{type:wn,depthBuffer:!1,stencilBuffer:!1}));let C=i===!0&&M.some(A=>A.needsDepthTexture===!0);C!==(a.depthTexture!==null)&&(C===!0&&c===null&&(c=new Zn(y,S),r===!0&&(c.format=gi,c.type=Ns)),a.dispose(),a.depthTexture=C?c:null,a.resolveDepthBuffer=C,a.storeMultisampledDepthBuffer=C);for(let A=0;A<M.length;A++){let D=M[A];D.setSize&&D.setSize(y,S),C&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(b,y){if(g||b.toneMapping===Un&&M.length===0)return!1;if(v=y,y!==null){let S=y.width,C=y.height;(a.width!==S||a.height!==C)&&this.setSize(S,C)}return _===!1&&b.setRenderTarget(a),m=b.toneMapping,b.toneMapping=Un,!0},this.hasRenderPass=function(){return _},this.end=function(b){b.toneMapping=m,g=!0;let y=performance.now(),S=(y-w)/1e3;w=y;let C=a,A=o;for(let D=0;D<M.length;D++){let k=M[D];k.enabled!==!1&&(k.render(b,A,C,S),k.needsSwap!==!1&&(C=A,A=A===o?l:o))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,u.defines={},pe.getTransfer(p)===be&&(u.defines.SRGB_TRANSFER="");let D=sv[x];D&&(u.defines[D]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=C.texture,b.setRenderTarget(v),b.render(d,f),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Vf=new pn,Gf=new Zn(1,1),Wf=new ra(1),qf=new ea,Xf=new cr,$f=new sa,Mf=[],bf=[],Sf=new Float32Array(16),wf=new Float32Array(9),Tf=new Float32Array(4);function Pr(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=Mf[i];if(r===void 0&&(r=new Float32Array(i),Mf[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Qe(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function tn(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function hc(s,t){let e=bf[t];e===void 0&&(e=new Int32Array(t),bf[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function av(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function ov(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;s.uniform2fv(this.addr,t),tn(e,t)}}function lv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Qe(e,t))return;s.uniform3fv(this.addr,t),tn(e,t)}}function cv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;s.uniform4fv(this.addr,t),tn(e,t)}}function hv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;Tf.set(n),s.uniformMatrix2fv(this.addr,!1,Tf),tn(e,n)}}function uv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;wf.set(n),s.uniformMatrix3fv(this.addr,!1,wf),tn(e,n)}}function dv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;Sf.set(n),s.uniformMatrix4fv(this.addr,!1,Sf),tn(e,n)}}function fv(s,t){let e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function pv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;s.uniform2iv(this.addr,t),tn(e,t)}}function mv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;s.uniform3iv(this.addr,t),tn(e,t)}}function gv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;s.uniform4iv(this.addr,t),tn(e,t)}}function xv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function vv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;s.uniform2uiv(this.addr,t),tn(e,t)}}function yv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;s.uniform3uiv(this.addr,t),tn(e,t)}}function _v(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;s.uniform4uiv(this.addr,t),tn(e,t)}}function uc(s){return s.version===0&&(s.compareFunction=Xh,s.needsUpdate=!0),s}function Mv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=uc(Gf):r=Vf,e.setTexture2D(t||r,i)}function bv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Xf,i)}function Sv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=uc(Wf):r=$f,e.setTextureCube(t||r,i)}function wv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||qf,i)}function Tv(s){switch(s){case 5126:return av;case 35664:return ov;case 35665:return lv;case 35666:return cv;case 35674:return hv;case 35675:return uv;case 35676:return dv;case 5124:case 35670:return fv;case 35667:case 35671:return pv;case 35668:case 35672:return mv;case 35669:case 35673:return gv;case 5125:return xv;case 36294:return vv;case 36295:return yv;case 36296:return _v;case 35678:case 36198:case 36298:case 36306:case 35682:return Mv;case 35679:case 36299:case 36307:return bv;case 35680:case 36300:case 36308:case 36293:return Sv;case 36289:case 36303:case 36311:case 36292:return wv}}function Ev(s,t){s.uniform1fv(this.addr,t)}function Av(s,t){let e=Pr(t,this.size,2);s.uniform2fv(this.addr,e)}function Rv(s,t){let e=Pr(t,this.size,3);s.uniform3fv(this.addr,e)}function Cv(s,t){let e=Pr(t,this.size,4);s.uniform4fv(this.addr,e)}function Iv(s,t){let e=Pr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Pv(s,t){let e=Pr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Lv(s,t){let e=Pr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Dv(s,t){s.uniform1iv(this.addr,t)}function Nv(s,t){s.uniform2iv(this.addr,t)}function Uv(s,t){s.uniform3iv(this.addr,t)}function Fv(s,t){s.uniform4iv(this.addr,t)}function Ov(s,t){s.uniform1uiv(this.addr,t)}function Bv(s,t){s.uniform2uiv(this.addr,t)}function kv(s,t){s.uniform3uiv(this.addr,t)}function zv(s,t){s.uniform4uiv(this.addr,t)}function Hv(s,t,e){let n=this.cache,i=t.length,r=hc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=uc(Gf):a=Vf;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function Vv(s,t,e){let n=this.cache,i=t.length,r=hc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Xf,r[a])}function Gv(s,t,e){let n=this.cache,i=t.length,r=hc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=uc(Wf):a=$f;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function Wv(s,t,e){let n=this.cache,i=t.length,r=hc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||qf,r[a])}function qv(s){switch(s){case 5126:return Ev;case 35664:return Av;case 35665:return Rv;case 35666:return Cv;case 35674:return Iv;case 35675:return Pv;case 35676:return Lv;case 5124:case 35670:return Dv;case 35667:case 35671:return Nv;case 35668:case 35672:return Uv;case 35669:case 35673:return Fv;case 5125:return Ov;case 36294:return Bv;case 36295:return kv;case 36296:return zv;case 35678:case 36198:case 36298:case 36306:case 35682:return Hv;case 35679:case 36299:case 36307:return Vv;case 35680:case 36300:case 36308:case 36293:return Gv;case 36289:case 36303:case 36311:case 36292:return Wv}}var ru=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Tv(e.type)}},au=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=qv(e.type)}},ou=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},nu=/(\w+)(\])?(\[|\.)?/g;function Ef(s,t){s.seq.push(t),s.map[t.id]=t}function Xv(s,t,e){let n=s.name,i=n.length;for(nu.lastIndex=0;;){let r=nu.exec(n),a=nu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){Ef(e,c===void 0?new ru(o,s,t):new au(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new ou(o),Ef(e,u)),e=u}}}var Rr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Xv(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function Af(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var $v=37297,Yv=0;function Zv(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Rf=new Zt;function Jv(s){pe._getMatrix(Rf,pe.workingColorSpace,s);let t=`mat3( ${Rf.elements.map(e=>e.toFixed(4))} )`;switch(pe.getTransfer(s)){case ta:return[t,"LinearTransferOETF"];case be:return[t,"sRGBTransferOETF"];default:return Xt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Cf(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Zv(s.getShaderSource(t),o)}else return r}function Kv(s,t){let e=Jv(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var jv={[Ch]:"Linear",[Ih]:"Reinhard",[Ph]:"Cineon",[Lh]:"ACESFilmic",[Nh]:"AgX",[Uh]:"Neutral",[Dh]:"Custom"};function Qv(s,t){let e=jv[t];return e===void 0?(Xt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ac=new L;function t1(){pe.getLuminanceCoefficients(ac);let s=ac.x.toFixed(4),t=ac.y.toFixed(4),e=ac.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function e1(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Oa).join(`
`)}function n1(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function i1(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Oa(s){return s!==""}function If(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Pf(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var s1=/^[ \t]*#include +<([\w\d./]+)>/gm;function lu(s){return s.replace(s1,r1)}function r1(s,t){let e=oe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return lu(e)}var a1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Lf(s){return s.replace(a1,o1)}function o1(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Df(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var l1={[Is]:"SHADOWMAP_TYPE_PCF",[br]:"SHADOWMAP_TYPE_VSM"};function c1(s){return l1[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var h1={[ss]:"ENVMAP_MODE_REFRACTION"};function u1(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":h1[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var d1={[Rh]:"ENVMAP_BLENDING_MULTIPLY",[Wd]:"ENVMAP_BLENDING_MIX",[qd]:"ENVMAP_BLENDING_ADD"};function f1(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":d1[s.combine]||"ENVMAP_BLENDING_NONE"}function p1(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=c1(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=u1(e),u=f1(e),d=e1(e),f=n1(r),p=i.createProgram(),x,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Oa).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Oa).join(`
`),g.length>0&&(g+=`
`)):(x=[Df(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Oa).join(`
`),g=[Df(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Un?"#define TONE_MAPPING":"",e.toneMapping!==Un?oe.tonemapping_pars_fragment:"",e.toneMapping!==Un?Qv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",oe.colorspace_pars_fragment,Kv("linearToOutputTexel",e.outputColorSpace),t1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Oa).join(`
`)),a=lu(a),a=If(a,e),a=Pf(a,e),o=lu(o),o=If(o,e),o=Pf(o,e),a=Lf(a),o=Lf(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===as?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===as?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let v=m+x+a,M=m+g+o,_=Af(i,i.VERTEX_SHADER,v),w=Af(i,i.FRAGMENT_SHADER,M);i.attachShader(p,_),i.attachShader(p,w),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function b(A){if(s.debug.checkShaderErrors){let D=i.getProgramInfoLog(p)||"",k=i.getShaderInfoLog(_)||"",N=i.getShaderInfoLog(w)||"",z=D.trim(),V=k.trim(),K=N.trim(),X=!0,B=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(X=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,_,w);else{let H=Cf(i,_,"vertex"),J=Cf(i,w,"fragment");Yt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+z+`
`+H+`
`+J)}else z!==""?Xt("WebGLProgram: Program Info Log:",z):(V===""||K==="")&&(B=!1);B&&(A.diagnostics={runnable:X,programLog:z,vertexShader:{log:V,prefix:x},fragmentShader:{log:K,prefix:g}})}i.deleteShader(_),i.deleteShader(w),y=new Rr(i,p),S=i1(i,p)}let y;this.getUniforms=function(){return y===void 0&&b(this),y};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=i.getProgramParameter(p,$v)),C},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Yv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=w,this}var m1=0,cu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new hu(t),e.set(t,n)),n}},hu=class{constructor(t){this.id=m1++,this.code=t,this.usedTimes=0}};function g1(s){return s===rs||s===Da||s===Na}function x1(s,t,e,n,i,r){let a=new na,o=new cu,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(y){return l.add(y),y===0?"uv":`uv${y}`}function p(y,S,C,A,D,k){let N=A.fog,z=D.geometry,V=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?A.environment:null,K=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,X=t.get(y.envMap||V,K),B=d[y.type],H=n.precision;y.precision!==null&&(H=n.getMaxPrecision(y.precision),H!==y.precision&&Xt("WebGLProgram.getParameters:",y.precision,"not supported, using",H,"instead."));let J=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,lt=J!==void 0?J.length:0,ht=0;z.morphAttributes.position!==void 0&&(ht=1),z.morphAttributes.normal!==void 0&&(ht=2),z.morphAttributes.color!==void 0&&(ht=3);let Dt,$,ut,Tt;if(B){let wt=vi[B];Dt=wt.vertexShader,$=wt.fragmentShader}else{Dt=y.vertexShader,$=y.fragmentShader;let wt=o.getVertexShaderStage(y),re=o.getFragmentShaderStage(y);o.update(y,wt,re),ut=wt.id,Tt=re.id}let zt=s.getRenderTarget(),gt=s.state.buffers.depth.getReversed(),Ht=D.isInstancedMesh===!0,we=D.isBatchedMesh===!0,Wt=!!y.map,ie=!!y.matcap,le=!!X,nt=le&&X.isPMREMTexture===!0,ft=!!y.aoMap,ct=!!y.lightMap,At=!!y.bumpMap&&y.wireframe===!1,xt=!!y.normalMap,ne=!!y.displacementMap,Bt=!!y.emissiveMap,ce=!!y.metalnessMap,de=!!y.roughnessMap,ve=y.anisotropy>0,O=y.clearcoat>0,$e=y.diffuseRoughness>0,he=y.dispersion>0,Ce=y.retroreflectivity>0,pt=y.iridescence>0,Ve=y.sheen>0,$t=y.transmission>0,Qt=ve&&!!y.anisotropyMap,R=O&&!!y.clearcoatMap,T=O&&!!y.clearcoatNormalMap,G=O&&!!y.clearcoatRoughnessMap,st=$e&&!!y.diffuseRoughnessMap,et=pt&&!!y.iridescenceMap,mt=pt&&!!y.iridescenceThicknessMap,yt=Ve&&!!y.sheenColorMap,Q=Ve&&!!y.sheenRoughnessMap,tt=!!y.specularMap,vt=!!y.specularColorMap,Lt=!!y.specularIntensityMap,P=$t&&!!y.transmissionMap,j=$t&&!!y.thicknessMap,rt=!!y.gradientMap,dt=!!y.alphaMap,bt=y.alphaTest>0,St=!!y.alphaHash,Jt=!!y.extensions,at=Un;y.toneMapped&&(zt===null||zt.isXRRenderTarget===!0)&&(at=s.toneMapping);let se=nt?X.isCompressedCubeTexture?X.image[0].mipmaps:X.mipmaps:null,Ot={shaderID:B,shaderType:y.type,shaderName:y.name,vertexShader:Dt,fragmentShader:$,defines:y.defines,customVertexShaderID:ut,customFragmentShaderID:Tt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:H,batching:we,batchingColor:we&&D._colorsTexture!==null,instancing:Ht,instancingColor:Ht&&D.instanceColor!==null,instancingMorph:Ht&&D.morphTexture!==null,outputColorSpace:zt===null?s.outputColorSpace:zt.isXRRenderTarget===!0?zt.texture.colorSpace:pe.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:Wt,matcap:ie,envMap:le,envMapMode:le&&X.mapping,envMapPMREM:nt,envMapMaxLod:nt?se.length-1:null,envMapSize:nt?se[0].width:null,aoMap:ft,lightMap:ct,bumpMap:At,normalMap:xt,displacementMap:ne,emissiveMap:Bt,normalMapObjectSpace:xt&&y.normalMapType===Yd,normalMapTangentSpace:xt&&y.normalMapType===sc,packedNormalMap:xt&&y.normalMapType===sc&&g1(y.normalMap.format),metalnessMap:ce,roughnessMap:de,anisotropy:ve,anisotropyMap:Qt,clearcoat:O,clearcoatMap:R,clearcoatNormalMap:T,clearcoatRoughnessMap:G,diffuseRoughness:$e,diffuseRoughnessMap:st,dispersion:he,retroreflection:Ce,iridescence:pt,iridescenceMap:et,iridescenceThicknessMap:mt,sheen:Ve,sheenColorMap:yt,sheenRoughnessMap:Q,specularMap:tt,specularColorMap:vt,specularIntensityMap:Lt,transmission:$t,transmissionMap:P,thicknessMap:j,gradientMap:rt,opaque:y.transparent===!1&&y.blending===Sr&&y.alphaToCoverage===!1,alphaMap:dt,alphaTest:bt,alphaHash:St,combine:y.combine,mapUv:Wt&&f(y.map.channel),aoMapUv:ft&&f(y.aoMap.channel),lightMapUv:ct&&f(y.lightMap.channel),bumpMapUv:At&&f(y.bumpMap.channel),normalMapUv:xt&&f(y.normalMap.channel),displacementMapUv:ne&&f(y.displacementMap.channel),emissiveMapUv:Bt&&f(y.emissiveMap.channel),metalnessMapUv:ce&&f(y.metalnessMap.channel),roughnessMapUv:de&&f(y.roughnessMap.channel),anisotropyMapUv:Qt&&f(y.anisotropyMap.channel),clearcoatMapUv:R&&f(y.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&f(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:st&&f(y.diffuseRoughnessMap.channel),iridescenceMapUv:et&&f(y.iridescenceMap.channel),iridescenceThicknessMapUv:mt&&f(y.iridescenceThicknessMap.channel),sheenColorMapUv:yt&&f(y.sheenColorMap.channel),sheenRoughnessMapUv:Q&&f(y.sheenRoughnessMap.channel),specularMapUv:tt&&f(y.specularMap.channel),specularColorMapUv:vt&&f(y.specularColorMap.channel),specularIntensityMapUv:Lt&&f(y.specularIntensityMap.channel),transmissionMapUv:P&&f(y.transmissionMap.channel),thicknessMapUv:j&&f(y.thicknessMap.channel),alphaMapUv:dt&&f(y.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(xt||ve),vertexNormals:!!z.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!z.attributes.uv&&(Wt||dt),fog:!!N,useFog:y.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||z.attributes.normal===void 0&&xt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:gt,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:lt,morphTextureStride:ht,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:k.filter(wt=>wt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:at,decodeVideoTexture:Wt&&y.map.isVideoTexture===!0&&pe.getTransfer(y.map.colorSpace)===be,decodeVideoTextureEmissive:Bt&&y.emissiveMap.isVideoTexture===!0&&pe.getTransfer(y.emissiveMap.colorSpace)===be,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Xe,flipSided:y.side===yn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Jt&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Jt&&y.extensions.multiDraw===!0||we)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ot.vertexUv1s=l.has(1),Ot.vertexUv2s=l.has(2),Ot.vertexUv3s=l.has(3),l.clear(),Ot}function x(y){let S=[];if(y.shaderID?S.push(y.shaderID):(S.push(y.customVertexShaderID),S.push(y.customFragmentShaderID)),y.defines!==void 0)for(let C in y.defines)S.push(C),S.push(y.defines[C]);return y.isRawShaderMaterial===!1&&(g(S,y),m(S,y)),S.push(y.customProgramCacheKey),S.join()}function g(y,S){y.push(S.precision),y.push(S.outputColorSpace),y.push(S.envMapMode),y.push(S.envMapPMREM),y.push(S.envMapMaxLod),y.push(S.envMapSize),y.push(S.mapUv),y.push(S.alphaMapUv),y.push(S.lightMapUv),y.push(S.aoMapUv),y.push(S.bumpMapUv),y.push(S.normalMapUv),y.push(S.displacementMapUv),y.push(S.emissiveMapUv),y.push(S.metalnessMapUv),y.push(S.roughnessMapUv),y.push(S.anisotropyMapUv),y.push(S.clearcoatMapUv),y.push(S.clearcoatNormalMapUv),y.push(S.clearcoatRoughnessMapUv),y.push(S.diffuseRoughnessMapUv),y.push(S.iridescenceMapUv),y.push(S.iridescenceThicknessMapUv),y.push(S.sheenColorMapUv),y.push(S.sheenRoughnessMapUv),y.push(S.specularMapUv),y.push(S.specularColorMapUv),y.push(S.specularIntensityMapUv),y.push(S.transmissionMapUv),y.push(S.thicknessMapUv),y.push(S.combine),y.push(S.fogExp2),y.push(S.sizeAttenuation),y.push(S.morphTargetsCount),y.push(S.numSunLights),y.push(S.numDirLights),y.push(S.numPointLights),y.push(S.numSpotLights),y.push(S.numSpotLightMaps),y.push(S.numHemiLights),y.push(S.numRectAreaLights),y.push(S.numSunLightShadows),y.push(S.numDirLightShadows),y.push(S.numPointLightShadows),y.push(S.numSpotLightShadows),y.push(S.numSpotLightShadowsWithMaps),y.push(S.numLightProbeGrids),y.push(S.shadowMapType),y.push(S.toneMapping),y.push(S.numClippingPlanes),y.push(S.numClipIntersection),y.push(S.depthPacking)}function m(y,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),y.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),y.push(a.mask)}function v(y){let S=d[y.type],C;if(S){let A=vi[S];C=pf.clone(A.uniforms)}else C=y.uniforms;return C}function M(y,S){let C=h.get(S);return C!==void 0?++C.usedTimes:(C=new p1(s,S,y,i),c.push(C),h.set(S,C)),C}function _(y){if(--y.usedTimes===0){let S=c.indexOf(y);c[S]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function w(y){o.remove(y)}function b(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:v,acquireProgram:M,releaseProgram:_,releaseShaderCache:w,programs:c,dispose:b}}function v1(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function y1(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Nf(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Uf(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,x,g,m){let v=s[t];return v===void 0?(v={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:g,group:m},s[t]=v):(v.id=d.id,v.object=d,v.geometry=f,v.material=p,v.materialVariant=a(d),v.groupOrder=x,v.renderOrder=d.renderOrder,v.z=g,v.group=m),t++,v}function l(d,f,p,x,g,m,v){v.reversedDepth===!0&&(g=-g);let M=o(d,f,p,x,g,m);p.transmission>0?n.push(M):p.transparent===!0?i.push(M):e.push(M)}function c(d,f,p,x,g,m){let v=o(d,f,p,x,g,m);p.transmission>0?n.unshift(v):p.transparent===!0?i.unshift(v):e.unshift(v)}function h(d,f){e.length>1&&e.sort(d||y1),n.length>1&&n.sort(f||Nf),i.length>1&&i.sort(f||Nf)}function u(){for(let d=t,f=s.length;d<f;d++){let p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function _1(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new Uf,s.set(n,[a])):i>=r.length?(a=new Uf,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function M1(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new L,color:new kt};break;case"SpotLight":e={position:new L,direction:new L,color:new kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new kt,groundColor:new kt};break;case"RectAreaLight":e={color:new kt,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function b1(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var S1=0;function w1(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function T1(s){let t=new M1,e=b1(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new L,r=new qt,a=new qt;function o(c){let h=0,u=0,d=0,f=0,p=0,x=0,g=0,m=0,v=0,M=0,_=0,w=0,b=0,y=0,S=0,C=0;c.sort(w1);for(let D=0,k=c.length;D<k;D++){let N=c[D],z=N.color,V=N.intensity,K=N.distance,X=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===rs?X=N.shadow.map.texture:X=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=z.r*V,u+=z.g*V,d+=z.b*V;else if(N.isSunLight){let B=t.get(N);if(B.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let H=N.shadow,J=e.get(N);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),n.sunShadow[p]=J,n.sunShadowMap[p]=X;let lt=H.getViewportCount();for(let ht=0;ht<lt;ht++)n.sunShadowMatrix[x+ht]=H.getMatrix(ht),n.sunShadowCascade[x+ht]=H._cascadeData[ht];x+=lt,p++}n.sun[f]=B,f++}else if(N.isDirectionalLight){let B=t.get(N);if(B.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let H=N.shadow,J=e.get(N);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize=H.mapSize,n.directionalShadow[g]=J,n.directionalShadowMap[g]=X,n.directionalShadowMatrix[g]=N.shadow.matrix,w++}n.directional[g]=B,g++}else if(N.isSpotLight){let B=t.get(N);B.position.setFromMatrixPosition(N.matrixWorld),B.color.copy(z).multiplyScalar(V),B.distance=K,B.coneCos=Math.cos(N.angle),B.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),B.decay=N.decay,n.spot[v]=B;let H=N.shadow;if(N.map&&(n.spotLightMap[S]=N.map,S++,H.updateMatrices(N),N.castShadow&&C++),n.spotLightMatrix[v]=H.matrix,N.castShadow){let J=e.get(N);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize=H.mapSize,n.spotShadow[v]=J,n.spotShadowMap[v]=X,y++}v++}else if(N.isRectAreaLight){let B=t.get(N);B.color.copy(z).multiplyScalar(V),B.halfWidth.set(N.width*.5,0,0),B.halfHeight.set(0,N.height*.5,0),n.rectArea[M]=B,M++}else if(N.isPointLight){let B=t.get(N);if(B.color.copy(N.color).multiplyScalar(N.intensity),B.distance=N.distance,B.decay=N.decay,N.castShadow){let H=N.shadow,J=e.get(N);J.shadowIntensity=H.intensity,J.shadowBias=H.bias,J.shadowNormalBias=H.normalBias,J.shadowRadius=H.radius,J.shadowMapSize=H.mapSize,J.shadowCameraNear=H.camera.near,J.shadowCameraFar=H.camera.far,n.pointShadow[m]=J,n.pointShadowMap[m]=X,n.pointShadowMatrix[m]=N.shadow.matrix,b++}n.point[m]=B,m++}else if(N.isHemisphereLight){let B=t.get(N);B.skyColor.copy(N.color).multiplyScalar(V),B.groundColor.copy(N.groundColor).multiplyScalar(V),n.hemi[_]=B,_++}}M>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let A=n.hash;(A.sunLength!==f||A.directionalLength!==g||A.pointLength!==m||A.spotLength!==v||A.rectAreaLength!==M||A.hemiLength!==_||A.numSunShadows!==p||A.numDirectionalShadows!==w||A.numPointShadows!==b||A.numSpotShadows!==y||A.numSpotMaps!==S)&&(n.sun.length=f,n.directional.length=g,n.spot.length=v,n.rectArea.length=M,n.point.length=m,n.hemi.length=_,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=y,n.spotShadowMap.length=y,n.spotLightMatrix.length=y+S-C,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=C,A.sunLength=f,A.directionalLength=g,A.pointLength=m,A.spotLength=v,A.rectAreaLength=M,A.hemiLength=_,A.numSunShadows=p,A.numDirectionalShadows=w,A.numPointShadows=b,A.numSpotShadows=y,A.numSpotMaps=S,n.version=S1++)}function l(c,h){let u=0,d=0,f=0,p=0,x=0,g=0,m=h.matrixWorldInverse;for(let v=0,M=c.length;v<M;v++){let _=c[v];if(_.isSunLight){let w=n.sun[u];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(m),u++}else if(_.isDirectionalLight){let w=n.directional[d];w.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(m),d++}else if(_.isSpotLight){let w=n.spot[p];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(m),p++}else if(_.isRectAreaLight){let w=n.rectArea[x];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),w.halfWidth.set(_.width*.5,0,0),w.halfHeight.set(0,_.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),x++}else if(_.isPointLight){let w=n.point[f];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(m),f++}else if(_.isHemisphereLight){let w=n.hemi[g];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function Ff(s){let t=new T1(s),e=[],n=[],i=[];function r(u){h.camera=u,e.length=0,n.length=0,i.length=0}function a(u){u.isLightProbeGrid?i.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function E1(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new Ff(s),t.set(i,[o])):r>=a.length?(o=new Ff(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var A1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,R1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,C1=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],I1=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],Of=new qt,Fa=new L,iu=new L;function P1(s,t,e){let n=new Yi,i=new it,r=new it,a=new Pe,o=new ll,l=new cl,c={},h=e.maxTextureSize,u={[ns]:yn,[yn]:ns,[Xe]:Xe},d=new on({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new it},radius:{value:4}},vertexShader:A1,fragmentShader:R1}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new me;p.setAttribute("position",new je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new xe(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Is;let m=this.type;this.render=function(b,y,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;this.type===Ad&&(Xt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Is);let C=s.getRenderTarget(),A=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),k=s.state;k.setBlending(Ps),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let N=m!==this.type;N&&y.traverse(function(z){z.material&&(Array.isArray(z.material)?z.material.forEach(V=>V.needsUpdate=!0):z.material.needsUpdate=!0)});for(let z=0,V=b.length;z<V;z++){let K=b[z],X=K.shadow;if(X===void 0){Xt("WebGLShadowMap:",K,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;i.copy(X.mapSize);let B=X.getFrameExtents();i.multiply(B),r.copy(X.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/B.x),i.x=r.x*B.x,X.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/B.y),i.y=r.y*B.y,X.mapSize.y=r.y));let H=s.state.buffers.depth.getReversed();if(X.camera._reversedDepth=H,X.map===null||N===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===br){if(K.isPointLight){Xt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new qe(i.x,i.y,{format:rs,type:wn,minFilter:We,magFilter:We,generateMipmaps:!1}),X.map.texture.name=K.name+".shadowMap",X.map.depthTexture=new Zn(i.x,i.y,ln),X.map.depthTexture.name=K.name+".shadowMapDepth",X.map.depthTexture.format=di,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Ne,X.map.depthTexture.magFilter=Ne}else K.isPointLight?(X.map=new Ba(i.x),X.map.depthTexture=new ra(i.x,jn)):(X.map=new qe(i.x,i.y),X.map.depthTexture=new Zn(i.x,i.y,jn)),X.map.depthTexture.name=K.name+".shadowMap",X.map.depthTexture.format=di,this.type===Is?(X.map.depthTexture.compareFunction=H?qh:Wh,X.map.depthTexture.minFilter=We,X.map.depthTexture.magFilter=We):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Ne,X.map.depthTexture.magFilter=Ne);X.camera.updateProjectionMatrix()}X.map.isWebGLCubeRenderTarget!==!0&&(X.map.width!==i.x||X.map.height!==i.y)&&X.map.setSize(i.x,i.y);let J=X.map.isWebGLCubeRenderTarget?6:X.getViewportCount();K.isPointLight!==!0&&X.updateMatrices(K,S);let lt=(X.camera.layers.mask&4294967294)!==0?X.camera.layers:S.layers;for(let ht=0;ht<J;ht++){let Dt=X.getCamera(ht);if(K.isPointLight){let $=X.camera,ut=X.matrix,Tt=K.distance||$.far;Tt!==$.far&&($.far=Tt,$.updateProjectionMatrix()),Fa.setFromMatrixPosition(K.matrixWorld),$.position.copy(Fa),iu.copy($.position),iu.add(C1[ht]),$.up.copy(I1[ht]),$.lookAt(iu),$.updateMatrixWorld(),ut.makeTranslation(-Fa.x,-Fa.y,-Fa.z),Of.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),X._frustum.setFromProjectionMatrix(Of,$.coordinateSystem,$.reversedDepth)}if(X.map.isWebGLCubeRenderTarget)s.setRenderTarget(X.map,ht),s.clear();else{ht===0&&(s.setRenderTarget(X.map),s.clear());let $=X.getViewport(ht);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),k.viewport(a)}n=X.getFrustum(ht),_(y,S,Dt,K,lt,this.type)}X.isPointLightShadow!==!0&&this.type===br&&v(X,S),X.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(C,A,D)};function v(b,y){let S=t.update(x);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new qe(i.x,i.y,{format:rs,type:wn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,s.setRenderTarget(b.mapPass),s.clear(),s.renderBufferDirect(y,null,S,d,x,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,s.setRenderTarget(b.map),s.clear(),s.renderBufferDirect(y,null,S,f,x,null)}function M(b,y,S,C){let A=null,D=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(D!==void 0)A=D;else if(A=S.isPointLight===!0?l:o,s.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let k=A.uuid,N=y.uuid,z=c[k];z===void 0&&(z={},c[k]=z);let V=z[N];V===void 0&&(V=A.clone(),z[N]=V,y.addEventListener("dispose",w)),A=V}if(A.visible=y.visible,A.wireframe=y.wireframe,C===br?A.side=y.shadowSide!==null?y.shadowSide:y.side:A.side=y.shadowSide!==null?y.shadowSide:u[y.side],A.alphaMap=y.alphaMap,A.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,A.map=y.map,A.clipShadows=y.clipShadows,A.clippingPlanes=y.clippingPlanes,A.clipIntersection=y.clipIntersection,A.displacementMap=y.displacementMap,A.displacementScale=y.displacementScale,A.displacementBias=y.displacementBias,A.wireframeLinewidth=y.wireframeLinewidth,A.linewidth=y.linewidth,S.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let k=s.properties.get(A);k.light=S}return A}function _(b,y,S,C,A,D){if(b.visible===!1)return;if(b.layers.test(A)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&D===br)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);let z=t.update(b),V=b.material;if(Array.isArray(V)){let K=z.groups;for(let X=0,B=K.length;X<B;X++){let H=K[X],J=V[H.materialIndex];if(J&&J.visible){let lt=M(b,J,C,D);b.onBeforeShadow(s,b,y,S,z,lt,H),s.renderBufferDirect(S,null,z,lt,b,H),b.onAfterShadow(s,b,y,S,z,lt,H)}}}else if(V.visible){let K=M(b,V,C,D);b.onBeforeShadow(s,b,y,S,z,K,null),s.renderBufferDirect(S,null,z,K,b,null),b.onAfterShadow(s,b,y,S,z,K,null)}}let N=b.children;for(let z=0,V=N.length;z<V;z++)_(N[z],y,S,C,A,D)}function w(b){b.target.removeEventListener("dispose",w);for(let S in c){let C=c[S],A=b.target.uuid;A in C&&(C[A].dispose(),delete C[A])}}}function L1(s,t){function e(){let P=!1,j=new Pe,rt=null,dt=new Pe(0,0,0,0);return{setMask:function(bt){rt!==bt&&!P&&(s.colorMask(bt,bt,bt,bt),rt=bt)},setLocked:function(bt){P=bt},setClear:function(bt,St,Jt,at,se){se===!0&&(bt*=at,St*=at,Jt*=at),j.set(bt,St,Jt,at),dt.equals(j)===!1&&(s.clearColor(bt,St,Jt,at),dt.copy(j))},reset:function(){P=!1,rt=null,dt.set(-1,0,0,0)}}}function n(){let P=!1,j=!1,rt=null,dt=null,bt=null;return{setReversed:function(St){if(j!==St){let Jt=t.get("EXT_clip_control");St?Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.ZERO_TO_ONE_EXT):Jt.clipControlEXT(Jt.LOWER_LEFT_EXT,Jt.NEGATIVE_ONE_TO_ONE_EXT),j=St;let at=bt;bt=null,this.setClear(at)}},getReversed:function(){return j},setTest:function(St){St?gt(s.DEPTH_TEST):Ht(s.DEPTH_TEST)},setMask:function(St){rt!==St&&!P&&(s.depthMask(St),rt=St)},setFunc:function(St){if(j&&(St=af[St]),dt!==St){switch(St){case zo:s.depthFunc(s.NEVER);break;case Ho:s.depthFunc(s.ALWAYS);break;case Vo:s.depthFunc(s.LESS);break;case sr:s.depthFunc(s.LEQUAL);break;case Go:s.depthFunc(s.EQUAL);break;case Wo:s.depthFunc(s.GEQUAL);break;case qo:s.depthFunc(s.GREATER);break;case Xo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}dt=St}},setLocked:function(St){P=St},setClear:function(St){bt!==St&&(bt=St,j&&(St=1-St),s.clearDepth(St))},reset:function(){P=!1,rt=null,dt=null,bt=null,j=!1}}}function i(){let P=!1,j=null,rt=null,dt=null,bt=null,St=null,Jt=null,at=null,se=null;return{setTest:function(Ot){P||(Ot?gt(s.STENCIL_TEST):Ht(s.STENCIL_TEST))},setMask:function(Ot){j!==Ot&&!P&&(s.stencilMask(Ot),j=Ot)},setFunc:function(Ot,wt,re){(rt!==Ot||dt!==wt||bt!==re)&&(s.stencilFunc(Ot,wt,re),rt=Ot,dt=wt,bt=re)},setOp:function(Ot,wt,re){(St!==Ot||Jt!==wt||at!==re)&&(s.stencilOp(Ot,wt,re),St=Ot,Jt=wt,at=re)},setLocked:function(Ot){P=Ot},setClear:function(Ot){se!==Ot&&(s.clearStencil(Ot),se=Ot)},reset:function(){P=!1,j=null,rt=null,dt=null,bt=null,St=null,Jt=null,at=null,se=null}}}let r=new e,a=new n,o=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],x=null,g=!1,m=null,v=null,M=null,_=null,w=null,b=null,y=null,S=new kt(0,0,0),C=0,A=!1,D=null,k=null,N=null,z=null,V=null,K=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,B=0,H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?(B=parseFloat(/^WebGL (\d)/.exec(H)[1]),X=B>=1):H.indexOf("OpenGL ES")!==-1&&(B=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),X=B>=2);let J=null,lt={},ht=s.getParameter(s.SCISSOR_BOX),Dt=s.getParameter(s.VIEWPORT),$=new Pe().fromArray(ht),ut=new Pe().fromArray(Dt);function Tt(P,j,rt,dt){let bt=new Uint8Array(4),St=s.createTexture();s.bindTexture(P,St),s.texParameteri(P,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(P,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Jt=0;Jt<rt;Jt++)P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY?s.texImage3D(j,0,s.RGBA,1,1,dt,0,s.RGBA,s.UNSIGNED_BYTE,bt):s.texImage2D(j+Jt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,bt);return St}let zt={};zt[s.TEXTURE_2D]=Tt(s.TEXTURE_2D,s.TEXTURE_2D,1),zt[s.TEXTURE_CUBE_MAP]=Tt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),zt[s.TEXTURE_2D_ARRAY]=Tt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),zt[s.TEXTURE_3D]=Tt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),gt(s.DEPTH_TEST),a.setFunc(sr),xt(!1),ne(wh),gt(s.CULL_FACE),ct(Ps);function gt(P){h[P]!==!0&&(s.enable(P),h[P]=!0)}function Ht(P){h[P]!==!1&&(s.disable(P),h[P]=!1)}function we(P,j){return P===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===j&&d[s.READ_FRAMEBUFFER]===j?!1:(s.bindFramebuffer(s.FRAMEBUFFER,j),d[s.DRAW_FRAMEBUFFER]=j,d[s.READ_FRAMEBUFFER]=j,!0):d[P]===j?!1:(s.bindFramebuffer(P,j),d[P]=j,!0)}function Wt(P){return P===s.FRAMEBUFFER&&(P=s.DRAW_FRAMEBUFFER),d[P]||null}function ie(P,j){let rt=p,dt=!1;if(P){rt=f.get(j),rt===void 0&&(rt=[],f.set(j,rt));let bt=P.textures;if(rt.length!==bt.length||rt[0]!==s.COLOR_ATTACHMENT0){for(let St=0,Jt=bt.length;St<Jt;St++)rt[St]=s.COLOR_ATTACHMENT0+St;rt.length=bt.length,dt=!0}}else rt[0]!==s.BACK&&(rt[0]=s.BACK,dt=!0);dt&&s.drawBuffers(rt)}function le(P){return x!==P?(s.useProgram(P),x=P,!0):!1}let nt={[Ls]:s.FUNC_ADD,[Rd]:s.FUNC_SUBTRACT,[Cd]:s.FUNC_REVERSE_SUBTRACT};nt[Id]=s.MIN,nt[Pd]=s.MAX;let ft={[Ld]:s.ZERO,[Tr]:s.ONE,[Dd]:s.SRC_COLOR,[Ah]:s.SRC_ALPHA,[kd]:s.SRC_ALPHA_SATURATE,[Od]:s.DST_COLOR,[Ud]:s.DST_ALPHA,[Nd]:s.ONE_MINUS_SRC_COLOR,[Ds]:s.ONE_MINUS_SRC_ALPHA,[Bd]:s.ONE_MINUS_DST_COLOR,[Fd]:s.ONE_MINUS_DST_ALPHA,[zd]:s.CONSTANT_COLOR,[Hd]:s.ONE_MINUS_CONSTANT_COLOR,[Vd]:s.CONSTANT_ALPHA,[Gd]:s.ONE_MINUS_CONSTANT_ALPHA};function ct(P,j,rt,dt,bt,St,Jt,at,se,Ot){if(P===Ps){g===!0&&(Ht(s.BLEND),g=!1);return}if(g===!1&&(gt(s.BLEND),g=!0),P!==wr){if(P!==m||Ot!==A){if((v!==Ls||w!==Ls)&&(s.blendEquation(s.FUNC_ADD),v=Ls,w=Ls),Ot)switch(P){case Sr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case is:s.blendFunc(s.ONE,s.ONE);break;case Th:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Eh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Yt("WebGLState: Invalid blending: ",P);break}else switch(P){case Sr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case is:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Th:Yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Eh:Yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Yt("WebGLState: Invalid blending: ",P);break}M=null,_=null,b=null,y=null,S.set(0,0,0),C=0,m=P,A=Ot}return}bt=bt||j,St=St||rt,Jt=Jt||dt,(j!==v||bt!==w)&&(s.blendEquationSeparate(nt[j],nt[bt]),v=j,w=bt),(rt!==M||dt!==_||St!==b||Jt!==y)&&(s.blendFuncSeparate(ft[rt],ft[dt],ft[St],ft[Jt]),M=rt,_=dt,b=St,y=Jt),(at.equals(S)===!1||se!==C)&&(s.blendColor(at.r,at.g,at.b,se),S.copy(at),C=se),m=P,A=!1}function At(P,j){P.side===Xe?Ht(s.CULL_FACE):gt(s.CULL_FACE);let rt=P.side===yn;j&&(rt=!rt),xt(rt),P.blending===Sr&&P.transparent===!1?ct(Ps):ct(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),a.setFunc(P.depthFunc),a.setTest(P.depthTest),a.setMask(P.depthWrite),r.setMask(P.colorWrite);let dt=P.stencilWrite;o.setTest(dt),dt&&(o.setMask(P.stencilWriteMask),o.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),o.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),ce(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?gt(s.SAMPLE_ALPHA_TO_COVERAGE):Ht(s.SAMPLE_ALPHA_TO_COVERAGE)}function xt(P){D!==P&&(P?s.frontFace(s.CW):s.frontFace(s.CCW),D=P)}function ne(P){P!==Td?(gt(s.CULL_FACE),P!==k&&(P===wh?s.cullFace(s.BACK):P===Ed?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ht(s.CULL_FACE),k=P}function Bt(P){P!==N&&(X&&s.lineWidth(P),N=P)}function ce(P,j,rt){P?(gt(s.POLYGON_OFFSET_FILL),(z!==j||V!==rt)&&(z=j,V=rt,a.getReversed()&&(j=-j,rt=-rt),s.polygonOffset(j,rt))):Ht(s.POLYGON_OFFSET_FILL)}function de(P){P?gt(s.SCISSOR_TEST):Ht(s.SCISSOR_TEST)}function ve(P){P===void 0&&(P=s.TEXTURE0+K-1),J!==P&&(s.activeTexture(P),J=P)}function O(P,j,rt){rt===void 0&&(J===null?rt=s.TEXTURE0+K-1:rt=J);let dt=lt[rt];dt===void 0&&(dt={type:void 0,texture:void 0},lt[rt]=dt),(dt.type!==P||dt.texture!==j)&&(J!==rt&&(s.activeTexture(rt),J=rt),s.bindTexture(P,j||zt[P]),dt.type=P,dt.texture=j)}function $e(){let P=lt[J];P!==void 0&&P.type!==void 0&&(s.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function he(){try{s.compressedTexImage2D(...arguments)}catch(P){Yt("WebGLState:",P)}}function Ce(){try{s.compressedTexImage3D(...arguments)}catch(P){Yt("WebGLState:",P)}}function pt(){try{s.texSubImage2D(...arguments)}catch(P){Yt("WebGLState:",P)}}function Ve(){try{s.texSubImage3D(...arguments)}catch(P){Yt("WebGLState:",P)}}function $t(){try{s.compressedTexSubImage2D(...arguments)}catch(P){Yt("WebGLState:",P)}}function Qt(){try{s.compressedTexSubImage3D(...arguments)}catch(P){Yt("WebGLState:",P)}}function R(){try{s.texStorage2D(...arguments)}catch(P){Yt("WebGLState:",P)}}function T(){try{s.texStorage3D(...arguments)}catch(P){Yt("WebGLState:",P)}}function G(){try{s.texImage2D(...arguments)}catch(P){Yt("WebGLState:",P)}}function st(){try{s.texImage3D(...arguments)}catch(P){Yt("WebGLState:",P)}}function et(P){return u[P]!==void 0?u[P]:s.getParameter(P)}function mt(P,j){u[P]!==j&&(s.pixelStorei(P,j),u[P]=j)}function yt(P){$.equals(P)===!1&&(s.scissor(P.x,P.y,P.z,P.w),$.copy(P))}function Q(P){ut.equals(P)===!1&&(s.viewport(P.x,P.y,P.z,P.w),ut.copy(P))}function tt(P,j){let rt=c.get(j);rt===void 0&&(rt=new WeakMap,c.set(j,rt));let dt=rt.get(P);dt===void 0&&(dt=s.getUniformBlockIndex(j,P.name),s.uniformBlockBinding(j,dt,dt),rt.set(P,dt))}function vt(P,j,rt){let bt=c.get(j).get(P);l[bt]!==rt&&(s.bindBufferBase(s.UNIFORM_BUFFER,bt,rt),l[bt]=rt)}function Lt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},J=null,lt={},d={},l={},f=new WeakMap,p=[],x=null,g=!1,m=null,v=null,M=null,_=null,w=null,b=null,y=null,S=new kt(0,0,0),C=0,A=!1,D=null,k=null,N=null,z=null,V=null,$.set(0,0,s.canvas.width,s.canvas.height),ut.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:gt,disable:Ht,bindFramebuffer:we,getBoundFramebuffer:Wt,drawBuffers:ie,useProgram:le,setBlending:ct,setMaterial:At,setFlipSided:xt,setCullFace:ne,setLineWidth:Bt,setPolygonOffset:ce,setScissorTest:de,activeTexture:ve,bindTexture:O,unbindTexture:$e,compressedTexImage2D:he,compressedTexImage3D:Ce,texImage2D:G,texImage3D:st,pixelStorei:mt,getParameter:et,updateUBOMapping:tt,uniformBlockBinding:vt,texStorage2D:R,texStorage3D:T,texSubImage2D:pt,texSubImage3D:Ve,compressedTexSubImage2D:$t,compressedTexSubImage3D:Qt,scissor:yt,viewport:Q,reset:Lt}}function D1(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new it,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,x=new FinalizationRegistry(R=>p.delete(R)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,T){return g?new OffscreenCanvas(R,T):ar("canvas")}function v(R,T,G){let st=1,et=Qt(R);if((et.width>G||et.height>G)&&(st=G/Math.max(et.width,et.height)),st<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let mt=Math.floor(st*et.width),yt=Math.floor(st*et.height);d===void 0&&(d=m(mt,yt));let Q=T?m(mt,yt):d;return Q.width=mt,Q.height=yt,Q.getContext("2d").drawImage(R,0,0,mt,yt),Xt("WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+mt+"x"+yt+")."),Q}else return"data"in R&&Xt("WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),R;return R}function M(R){return R.type===ln&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function _(R){s.generateMipmap(R)}function w(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(R,T,G,st,et,mt=!1){if(R!==null){if(s[R]!==void 0)return s[R];Xt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let yt;st&&(yt=t.get("EXT_texture_norm16"),yt||Xt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=T;if(T===s.RED&&(G===s.FLOAT&&(Q=s.R32F),G===s.HALF_FLOAT&&(Q=s.R16F),G===s.UNSIGNED_BYTE&&(Q=s.R8),G===s.UNSIGNED_SHORT&&yt&&(Q=yt.R16_EXT),G===s.SHORT&&yt&&(Q=yt.R16_SNORM_EXT)),T===s.RED_INTEGER&&(G===s.UNSIGNED_BYTE&&(Q=s.R8UI),G===s.UNSIGNED_SHORT&&(Q=s.R16UI),G===s.UNSIGNED_INT&&(Q=s.R32UI),G===s.BYTE&&(Q=s.R8I),G===s.SHORT&&(Q=s.R16I),G===s.INT&&(Q=s.R32I)),T===s.RG&&(G===s.FLOAT&&(Q=s.RG32F),G===s.HALF_FLOAT&&(Q=s.RG16F),G===s.UNSIGNED_BYTE&&(Q=s.RG8),G===s.UNSIGNED_SHORT&&yt&&(Q=yt.RG16_EXT),G===s.SHORT&&yt&&(Q=yt.RG16_SNORM_EXT)),T===s.RG_INTEGER&&(G===s.UNSIGNED_BYTE&&(Q=s.RG8UI),G===s.UNSIGNED_SHORT&&(Q=s.RG16UI),G===s.UNSIGNED_INT&&(Q=s.RG32UI),G===s.BYTE&&(Q=s.RG8I),G===s.SHORT&&(Q=s.RG16I),G===s.INT&&(Q=s.RG32I)),T===s.RGB_INTEGER&&(G===s.UNSIGNED_BYTE&&(Q=s.RGB8UI),G===s.UNSIGNED_SHORT&&(Q=s.RGB16UI),G===s.UNSIGNED_INT&&(Q=s.RGB32UI),G===s.BYTE&&(Q=s.RGB8I),G===s.SHORT&&(Q=s.RGB16I),G===s.INT&&(Q=s.RGB32I)),T===s.RGBA_INTEGER&&(G===s.UNSIGNED_BYTE&&(Q=s.RGBA8UI),G===s.UNSIGNED_SHORT&&(Q=s.RGBA16UI),G===s.UNSIGNED_INT&&(Q=s.RGBA32UI),G===s.BYTE&&(Q=s.RGBA8I),G===s.SHORT&&(Q=s.RGBA16I),G===s.INT&&(Q=s.RGBA32I)),T===s.RGB&&(G===s.UNSIGNED_SHORT&&yt&&(Q=yt.RGB16_EXT),G===s.SHORT&&yt&&(Q=yt.RGB16_SNORM_EXT),G===s.UNSIGNED_INT_5_9_9_9_REV&&(Q=s.RGB9_E5),G===s.UNSIGNED_INT_10F_11F_11F_REV&&(Q=s.R11F_G11F_B10F)),T===s.RGBA){let tt=mt?ta:pe.getTransfer(et);G===s.FLOAT&&(Q=s.RGBA32F),G===s.HALF_FLOAT&&(Q=s.RGBA16F),G===s.UNSIGNED_BYTE&&(Q=tt===be?s.SRGB8_ALPHA8:s.RGBA8),G===s.UNSIGNED_SHORT&&yt&&(Q=yt.RGBA16_EXT),G===s.SHORT&&yt&&(Q=yt.RGBA16_SNORM_EXT),G===s.UNSIGNED_SHORT_4_4_4_4&&(Q=s.RGBA4),G===s.UNSIGNED_SHORT_5_5_5_1&&(Q=s.RGB5_A1)}return(Q===s.R16F||Q===s.R32F||Q===s.RG16F||Q===s.RG32F||Q===s.RGBA16F||Q===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Q}function y(R,T){let G;return R?T===null||T===jn||T===Ns?G=s.DEPTH24_STENCIL8:T===ln?G=s.DEPTH32F_STENCIL8:T===Er&&(G=s.DEPTH24_STENCIL8,Xt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===jn||T===Ns?G=s.DEPTH_COMPONENT24:T===ln?G=s.DEPTH_COMPONENT32F:T===Er&&(G=s.DEPTH_COMPONENT16),G}function S(R,T){return M(R)===!0||R.isFramebufferTexture&&R.minFilter!==Ne&&R.minFilter!==We?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function C(R){let T=new WeakRef(R);n.get(R).__ref=T,p.add(T),x.register(R,T,T)}function A(R){let T=n.get(R).__ref;T!==void 0&&(p.delete(T),x.unregister(T))}function D(R){N(R.target)}function k(R){z(R.target)}function N(R){R.removeEventListener("dispose",D),A(R),K(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function z(R){R.removeEventListener("dispose",k),A(R),B(R)}function V(){for(let R of p){let T=R.deref();T!==void 0&&(T.isRenderTarget===!0?z(T):N(T))}p.clear(),u.clear()}function K(R){let T=n.get(R);if(T.__webglInit===void 0)return;let G=R.source,st=f.get(G);if(st){let et=st[T.__cacheKey];et.usedTimes--,et.usedTimes===0&&X(R),Object.keys(st).length===0&&f.delete(G)}n.remove(R)}function X(R){let T=n.get(R);s.deleteTexture(T.__webglTexture);let G=R.source,st=f.get(G);delete st[T.__cacheKey],a.memory.textures--}function B(R){let T=n.get(R);T.__depthDisposeCallback&&T.__depthDisposeCallback();let G=R.depthTexture;if(G&&G.renderTarget===R&&N(G),R.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(T.__webglFramebuffer[et]))for(let mt=0;mt<T.__webglFramebuffer[et].length;mt++)s.deleteFramebuffer(T.__webglFramebuffer[et][mt]);else s.deleteFramebuffer(T.__webglFramebuffer[et]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[et])}else{if(Array.isArray(T.__webglFramebuffer))for(let et=0;et<T.__webglFramebuffer.length;et++)s.deleteFramebuffer(T.__webglFramebuffer[et]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let et=0;et<T.__webglColorRenderbuffer.length;et++)T.__webglColorRenderbuffer[et]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[et]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let st=R.textures;for(let et=0,mt=st.length;et<mt;et++){let yt=n.get(st[et]);yt.__webglTexture&&(s.deleteTexture(yt.__webglTexture),a.memory.textures--),n.remove(st[et])}n.remove(R)}let H=0;function J(){H=0}function lt(){return H}function ht(R){H=R}function Dt(){let R=H;return R>=i.maxTextures&&Xt("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+i.maxTextures),H+=1,R}function $(R){let T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.mipmapsAutoUpdate),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function ut(R,T){let G=n.get(R);if(R.isVideoTexture&&Ve(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&G.__version!==R.version){let st=R.image;if(st===null)Xt("WebGLRenderer: Texture marked for update but no image data found.");else if(st.complete===!1)Xt("WebGLRenderer: Texture marked for update but image is incomplete");else{ct(G,R,T);return}}else R.isExternalTexture&&(G.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,G.__webglTexture,s.TEXTURE0+T)}function Tt(R,T){let G=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&G.__version!==R.version){ct(G,R,T);return}else R.isExternalTexture&&(G.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,G.__webglTexture,s.TEXTURE0+T)}function zt(R,T){let G=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&G.__version!==R.version){ct(G,R,T);return}e.bindTexture(s.TEXTURE_3D,G.__webglTexture,s.TEXTURE0+T)}function gt(R,T){let G=n.get(R);if(R.version>0&&G.__version!==R.version){At(G,R,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,G.__webglTexture,s.TEXTURE0+T)}let Ht={[ui]:s.REPEAT,[ci]:s.CLAMP_TO_EDGE,[$o]:s.MIRRORED_REPEAT},we={[Ne]:s.NEAREST,[Ml]:s.NEAREST_MIPMAP_NEAREST,[Oh]:s.NEAREST_MIPMAP_LINEAR,[We]:s.LINEAR,[Xd]:s.LINEAR_MIPMAP_NEAREST,[Kn]:s.LINEAR_MIPMAP_LINEAR},Wt={[Jd]:s.NEVER,[Xh]:s.ALWAYS,[Kd]:s.LESS,[Wh]:s.LEQUAL,[jd]:s.EQUAL,[qh]:s.GEQUAL,[Qd]:s.GREATER,[tf]:s.NOTEQUAL};function ie(R,T){let G=T.magFilter,st=T.minFilter;if(T.type===ln&&T.format!==di&&T.format!==gi&&t.has("OES_texture_float_linear")===!1&&((G!==Ne||st!==Ne&&st!==Ml)&&hi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=Ne,st=st!==Ne&&st!==We&&T.mipmaps.length>0?Ml:Ne),s.texParameteri(R,s.TEXTURE_WRAP_S,Ht[T.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,Ht[T.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,Ht[T.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,we[G]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,we[st]),T.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,Wt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Ne||T.minFilter!==Oh&&T.minFilter!==Kn||T.type===ln&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let et=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,i.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function le(R,T){let G=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",D),C(T));let st=T.source,et=f.get(st);et===void 0&&(et={},f.set(st,et));let mt=$(T);if(mt!==R.__cacheKey){et[mt]===void 0&&(et[mt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,G=!0),et[mt].usedTimes++;let yt=et[R.__cacheKey];yt!==void 0&&(et[R.__cacheKey].usedTimes--,yt.usedTimes===0&&X(T)),R.__cacheKey=mt,R.__webglTexture=et[mt].texture}return G}function nt(R,T,G){return Math.floor(Math.floor(R/G)/T)}function ft(R,T,G,st){let mt=R.updateRanges;if(mt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,G,st,T.data);else{mt.sort((Lt,P)=>Lt.start-P.start);let yt=0;for(let Lt=1;Lt<mt.length;Lt++){let P=mt[yt],j=mt[Lt],rt=P.start+P.count,dt=nt(j.start,T.width,4),bt=nt(P.start,T.width,4);j.start<=rt+1&&dt===bt&&nt(j.start+j.count-1,T.width,4)===dt?P.count=Math.max(P.count,j.start+j.count-P.start):(++yt,mt[yt]=j)}mt.length=yt+1;let Q=e.getParameter(s.UNPACK_ROW_LENGTH),tt=e.getParameter(s.UNPACK_SKIP_PIXELS),vt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let Lt=0,P=mt.length;Lt<P;Lt++){let j=mt[Lt],rt=Math.floor(j.start/4),dt=Math.ceil(j.count/4),bt=rt%T.width,St=Math.floor(rt/T.width),Jt=dt,at=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,bt),e.pixelStorei(s.UNPACK_SKIP_ROWS,St),e.texSubImage2D(s.TEXTURE_2D,0,bt,St,Jt,at,G,st,T.data)}R.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,Q),e.pixelStorei(s.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(s.UNPACK_SKIP_ROWS,vt)}}function ct(R,T,G){let st=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(st=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(st=s.TEXTURE_3D);let et=le(R,T),mt=T.source;e.bindTexture(st,R.__webglTexture,s.TEXTURE0+G);let yt=n.get(mt);if(mt.version!==yt.__version||et===!0){if(e.activeTexture(s.TEXTURE0+G),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let at=pe.getPrimaries(pe.workingColorSpace),se=T.colorSpace===ti?null:pe.getPrimaries(T.colorSpace),Ot=T.colorSpace===ti||at===se?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ot)}e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment);let tt=v(T.image,!1,i.maxTextureSize);tt=$t(T,tt);let vt=r.convert(T.format,T.colorSpace),Lt=r.convert(T.type),P=b(T.internalFormat,vt,Lt,T.normalized,T.colorSpace,T.isVideoTexture);ie(st,T);let j,rt=T.mipmaps,dt=T.isVideoTexture!==!0,bt=yt.__version===void 0||et===!0,St=mt.dataReady,Jt=S(T,tt);if(T.isDepthTexture)P=y(T.format===gi,T.type),bt&&(dt?e.texStorage2D(s.TEXTURE_2D,1,P,tt.width,tt.height):e.texImage2D(s.TEXTURE_2D,0,P,tt.width,tt.height,0,vt,Lt,null));else if(T.isDataTexture)if(rt.length>0){dt&&bt&&e.texStorage2D(s.TEXTURE_2D,Jt,P,rt[0].width,rt[0].height);for(let at=0,se=rt.length;at<se;at++)j=rt[at],dt?St&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,j.width,j.height,vt,Lt,j.data):e.texImage2D(s.TEXTURE_2D,at,P,j.width,j.height,0,vt,Lt,j.data);T.generateMipmaps=!1}else dt?(bt&&e.texStorage2D(s.TEXTURE_2D,Jt,P,tt.width,tt.height),St&&ft(T,tt,vt,Lt)):e.texImage2D(s.TEXTURE_2D,0,P,tt.width,tt.height,0,vt,Lt,tt.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){dt&&bt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Jt,P,rt[0].width,rt[0].height,tt.depth);for(let at=0,se=rt.length;at<se;at++)if(j=rt[at],T.format!==Qn)if(vt!==null)if(dt){if(St)if(T.layerUpdates.size>0){let Ot=eu(j.width,j.height,T.format,T.type);for(let wt of T.layerUpdates){let re=j.data.subarray(wt*Ot/j.data.BYTES_PER_ELEMENT,(wt+1)*Ot/j.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,wt,j.width,j.height,1,vt,re)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,0,j.width,j.height,tt.depth,vt,j.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,at,P,j.width,j.height,tt.depth,0,j.data,0,0);else Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else dt?St&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,0,j.width,j.height,tt.depth,vt,Lt,j.data):e.texImage3D(s.TEXTURE_2D_ARRAY,at,P,j.width,j.height,tt.depth,0,vt,Lt,j.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{dt&&bt&&e.texStorage2D(s.TEXTURE_2D,Jt,P,rt[0].width,rt[0].height);for(let at=0,se=rt.length;at<se;at++)j=rt[at],T.format!==Qn?vt!==null?dt?St&&e.compressedTexSubImage2D(s.TEXTURE_2D,at,0,0,j.width,j.height,vt,j.data):e.compressedTexImage2D(s.TEXTURE_2D,at,P,j.width,j.height,0,j.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):dt?St&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,j.width,j.height,vt,Lt,j.data):e.texImage2D(s.TEXTURE_2D,at,P,j.width,j.height,0,vt,Lt,j.data)}else if(T.isDataArrayTexture)if(dt){if(bt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Jt,P,tt.width,tt.height,tt.depth),St)if(T.layerUpdates.size>0){let at=eu(tt.width,tt.height,T.format,T.type);for(let se of T.layerUpdates){let Ot=tt.data.subarray(se*at/tt.data.BYTES_PER_ELEMENT,(se+1)*at/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,se,tt.width,tt.height,1,vt,Lt,Ot)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,vt,Lt,tt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,P,tt.width,tt.height,tt.depth,0,vt,Lt,tt.data);else if(T.isData3DTexture)dt?(bt&&e.texStorage3D(s.TEXTURE_3D,Jt,P,tt.width,tt.height,tt.depth),St&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,vt,Lt,tt.data)):e.texImage3D(s.TEXTURE_3D,0,P,tt.width,tt.height,tt.depth,0,vt,Lt,tt.data);else if(T.isFramebufferTexture){if(bt)if(dt)e.texStorage2D(s.TEXTURE_2D,Jt,P,tt.width,tt.height);else{let at=tt.width,se=tt.height;for(let Ot=0;Ot<Jt;Ot++)e.texImage2D(s.TEXTURE_2D,Ot,P,at,se,0,vt,Lt,null),at>>=1,se>>=1}}else if(T.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let at=s.canvas;if(at.getAttribute("content")!=="drawable"&&at.setAttribute("content","drawable"),tt.hasAttribute("drawable")||tt.setAttribute("drawable",""),tt.parentNode!==at){at.appendChild(tt),u.add(T),at.onpaint=re=>{let Ye=re.changedElements;for(let Vn of u)Ye.includes(Vn.image)&&(Vn.needsUpdate=!0)},at.requestPaint();return}let se;try{se=at.getElementImageDefaultSize(tt)}catch(re){if(re.name!=="InvalidStateError")throw re;at.requestPaint();return}let Ot=Math.ceil(se.width),wt=Math.ceil(se.height);if(Ot===0||wt===0)return;(bt||R.__width!==Ot||R.__height!==wt)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,Ot,wt,0,s.RGBA,s.UNSIGNED_BYTE,null),R.__width=Ot,R.__height=wt),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,tt,{width:Ot,height:wt}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(rt.length>0){if(dt&&bt){let at=Qt(rt[0]);e.texStorage2D(s.TEXTURE_2D,Jt,P,at.width,at.height)}for(let at=0,se=rt.length;at<se;at++)j=rt[at],dt?St&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,vt,Lt,j):e.texImage2D(s.TEXTURE_2D,at,P,vt,Lt,j);T.generateMipmaps=!1}else if(dt){if(bt){let at=Qt(tt);e.texStorage2D(s.TEXTURE_2D,Jt,P,at.width,at.height)}St&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,vt,Lt,tt)}else e.texImage2D(s.TEXTURE_2D,0,P,vt,Lt,tt);M(T)&&T.mipmapsAutoUpdate===!0&&_(st),yt.__version=mt.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function At(R,T,G){if(T.image.length!==6)return;let st=le(R,T),et=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+G);let mt=n.get(et);if(et.version!==mt.__version||st===!0){e.activeTexture(s.TEXTURE0+G);let yt=pe.getPrimaries(pe.workingColorSpace),Q=T.colorSpace===ti?null:pe.getPrimaries(T.colorSpace),tt=T.colorSpace===ti||yt===Q?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let vt=T.isCompressedTexture||T.image[0].isCompressedTexture,Lt=T.image[0]&&T.image[0].isDataTexture,P=[];for(let wt=0;wt<6;wt++)!vt&&!Lt?P[wt]=v(T.image[wt],!0,i.maxCubemapSize):P[wt]=Lt?T.image[wt].image:T.image[wt],P[wt]=$t(T,P[wt]);let j=P[0],rt=r.convert(T.format,T.colorSpace),dt=r.convert(T.type),bt=b(T.internalFormat,rt,dt,T.normalized,T.colorSpace),St=T.isVideoTexture!==!0,Jt=mt.__version===void 0||st===!0,at=et.dataReady,se=S(T,j);ie(s.TEXTURE_CUBE_MAP,T);let Ot;if(T.isDepthTexture){if(bt=y(T.format===gi,T.type),Jt)if(St)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,bt,j.width,j.height);else for(let wt=0;wt<6;wt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,bt,j.width,j.height,0,rt,dt,null)}else if(vt){St&&Jt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,se,bt,j.width,j.height);for(let wt=0;wt<6;wt++){Ot=P[wt].mipmaps;for(let re=0;re<Ot.length;re++){let Ye=Ot[re];T.format!==Qn?rt!==null?St?at&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re,0,0,Ye.width,Ye.height,rt,Ye.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re,bt,Ye.width,Ye.height,0,Ye.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):St?at&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re,0,0,Ye.width,Ye.height,rt,dt,Ye.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re,bt,Ye.width,Ye.height,0,rt,dt,Ye.data)}}}else{if(Ot=T.mipmaps,St&&Jt){Ot.length>0&&se++;let wt=Qt(P[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,se,bt,wt.width,wt.height)}for(let wt=0;wt<6;wt++)if(Lt){St?at&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,0,0,P[wt].width,P[wt].height,rt,dt,P[wt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,bt,P[wt].width,P[wt].height,0,rt,dt,P[wt].data);for(let re=0;re<Ot.length;re++){let Vn=Ot[re].image[wt].image;St?at&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re+1,0,0,Vn.width,Vn.height,rt,dt,Vn.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re+1,bt,Vn.width,Vn.height,0,rt,dt,Vn.data)}}else{St?at&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,0,0,rt,dt,P[wt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,bt,rt,dt,P[wt]);for(let re=0;re<Ot.length;re++){let Ye=Ot[re];St?at&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re+1,0,0,rt,dt,Ye.image[wt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,re+1,bt,rt,dt,Ye.image[wt])}}}M(T)&&T.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),mt.__version=et.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function xt(R,T,G,st,et,mt){let yt=r.convert(G.format,G.colorSpace),Q=r.convert(G.type),tt=b(G.internalFormat,yt,Q,G.normalized,G.colorSpace),vt=n.get(T),Lt=n.get(G);if(Lt.__renderTarget=T,!vt.__hasExternalTextures){let P=Math.max(1,T.width>>mt),j=Math.max(1,T.height>>mt);et===s.TEXTURE_3D||et===s.TEXTURE_2D_ARRAY?e.texImage3D(et,mt,tt,P,j,T.depth,0,yt,Q,null):e.texImage2D(et,mt,tt,P,j,0,yt,Q,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),pt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,st,et,Lt.__webglTexture,0,Ce(T)):(et===s.TEXTURE_2D||et>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,st,et,Lt.__webglTexture,mt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function ne(R,T,G){if(s.bindRenderbuffer(s.RENDERBUFFER,R),T.depthBuffer){let st=T.depthTexture,et=st&&st.isDepthTexture?st.type:null,mt=y(T.stencilBuffer,et),yt=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;pt(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ce(T),mt,T.width,T.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ce(T),mt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,mt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,yt,s.RENDERBUFFER,R)}else{let st=T.textures;for(let et=0;et<st.length;et++){let mt=st[et],yt=r.convert(mt.format,mt.colorSpace),Q=r.convert(mt.type),tt=b(mt.internalFormat,yt,Q,mt.normalized,mt.colorSpace);pt(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ce(T),tt,T.width,T.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ce(T),tt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,tt,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Bt(R,T,G){let st=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let et=n.get(T.depthTexture);et.__renderTarget=T;let mt=st?T.depthTexture.image[0]:T.depthTexture.image;(!et.__webglTexture||mt.width!==T.width||mt.height!==T.height)&&(mt.width=T.width,mt.height=T.height,T.depthTexture.needsUpdate=!0),st?gt(T.depthTexture,0):ut(T.depthTexture,0);let yt=et.__webglTexture,Q=Ce(T),tt=st?s.TEXTURE_CUBE_MAP_POSITIVE_X+G:s.TEXTURE_2D,vt=T.depthTexture.format===gi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(T.depthTexture.format===di)pt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,vt,tt,yt,0,Q):s.framebufferTexture2D(s.FRAMEBUFFER,vt,tt,yt,0);else if(T.depthTexture.format===gi)pt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,vt,tt,yt,0,Q):s.framebufferTexture2D(s.FRAMEBUFFER,vt,tt,yt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ce(R){let T=n.get(R),G=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){let st=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),st){let et=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,st.removeEventListener("dispose",et)};st.addEventListener("dispose",et),T.__depthDisposeCallback=et}T.__boundDepthTexture=st}if(R.depthTexture&&!T.__autoAllocateDepthBuffer)if(G)for(let st=0;st<6;st++)Bt(T.__webglFramebuffer[st],R,st);else R.texture.mipmaps.length>0?Bt(T.__webglFramebuffer[0],R,0):Bt(T.__webglFramebuffer,R,0);else if(G){T.__webglDepthbuffer=[];for(let st=0;st<6;st++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[st]),T.__webglDepthbuffer[st]===void 0)T.__webglDepthbuffer[st]=s.createRenderbuffer(),ne(T.__webglDepthbuffer[st],R,!1);else{let et=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,mt=T.__webglDepthbuffer[st];s.bindRenderbuffer(s.RENDERBUFFER,mt),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,mt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),ne(T.__webglDepthbuffer,R,!1);else{let et=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,mt=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,mt),s.framebufferRenderbuffer(s.FRAMEBUFFER,et,s.RENDERBUFFER,mt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function de(R,T,G){let st=n.get(R);T!==void 0&&xt(st.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),G!==void 0&&ce(R)}function ve(R){let T=R.texture,G=n.get(R),st=n.get(T);R.addEventListener("dispose",k),C(R);let et=R.textures,mt=R.isWebGLCubeRenderTarget===!0,yt=et.length>1;if(yt||(st.__webglTexture===void 0&&(st.__webglTexture=s.createTexture()),st.__version=T.version,a.memory.textures++),mt){G.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(T.mipmaps.length>0){G.__webglFramebuffer[Q]=[];for(let tt=0;tt<T.mipmaps.length;tt++)G.__webglFramebuffer[Q][tt]=s.createFramebuffer()}else G.__webglFramebuffer[Q]=s.createFramebuffer()}else{if(T.mipmaps.length>0){G.__webglFramebuffer=[];for(let Q=0;Q<T.mipmaps.length;Q++)G.__webglFramebuffer[Q]=s.createFramebuffer()}else G.__webglFramebuffer=s.createFramebuffer();if(yt)for(let Q=0,tt=et.length;Q<tt;Q++){let vt=n.get(et[Q]);vt.__webglTexture===void 0&&(vt.__webglTexture=s.createTexture(),a.memory.textures++)}if(R.samples>0&&pt(R)===!1){G.__webglMultisampledFramebuffer=s.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Q=0;Q<et.length;Q++){let tt=et[Q];G.__webglColorRenderbuffer[Q]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,G.__webglColorRenderbuffer[Q]);let vt=r.convert(tt.format,tt.colorSpace),Lt=r.convert(tt.type),P=b(tt.internalFormat,vt,Lt,tt.normalized,tt.colorSpace,R.isXRRenderTarget===!0),j=Ce(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,j,P,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Q,s.RENDERBUFFER,G.__webglColorRenderbuffer[Q])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(G.__webglDepthRenderbuffer=s.createRenderbuffer(),ne(G.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(mt){e.bindTexture(s.TEXTURE_CUBE_MAP,st.__webglTexture),ie(s.TEXTURE_CUBE_MAP,T);for(let Q=0;Q<6;Q++)if(T.mipmaps.length>0)for(let tt=0;tt<T.mipmaps.length;tt++)xt(G.__webglFramebuffer[Q][tt],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,tt);else xt(G.__webglFramebuffer[Q],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);M(T)?_(s.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(yt){for(let Q=0,tt=et.length;Q<tt;Q++){let vt=et[Q],Lt=n.get(vt),P=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(P=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(P,Lt.__webglTexture),ie(P,vt),xt(G.__webglFramebuffer,R,vt,s.COLOR_ATTACHMENT0+Q,P,0),M(vt)&&_(P)}e.unbindTexture()}else{let Q=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Q=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Q,st.__webglTexture),ie(Q,T),T.mipmaps.length>0)for(let tt=0;tt<T.mipmaps.length;tt++)xt(G.__webglFramebuffer[tt],R,T,s.COLOR_ATTACHMENT0,Q,tt);else xt(G.__webglFramebuffer,R,T,s.COLOR_ATTACHMENT0,Q,0);M(T)?_(Q):T.mipmaps.length>0&&s.texParameteri(Q,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&ce(R)}function O(R){let T=R.textures;for(let G=0,st=T.length;G<st;G++){let et=T[G];if(M(et)&&et.mipmapsAutoUpdate===!0){let mt=w(R),yt=n.get(et).__webglTexture;e.bindTexture(mt,yt),_(mt),e.unbindTexture()}}}let $e=[];function he(R){if(R.samples>0){if(pt(R)===!1){let T=R.textures,G=R.width,st=R.height,et=s.COLOR_BUFFER_BIT,mt=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,yt=n.get(R),Q=T.length>1;if(Q)for(let vt=0;vt<T.length;vt++)e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,yt.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,yt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let vt=0;vt<T.length;vt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(et|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(et|=s.STENCIL_BUFFER_BIT)),Q){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,yt.__webglColorRenderbuffer[vt]);let Lt=n.get(T[vt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Lt,0)}s.blitFramebuffer(0,0,G,st,0,0,G,st,et,s.NEAREST),l===!0&&($e.length=0,$e.push(s.COLOR_ATTACHMENT0+vt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&$e.push(mt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,$e))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Q)for(let vt=0;vt<T.length;vt++){e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.RENDERBUFFER,yt.__webglColorRenderbuffer[vt]);let Lt=n.get(T[vt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.TEXTURE_2D,Lt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,yt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let T=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function Ce(R){return Math.min(i.maxSamples,R.samples)}function pt(R){let T=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Ve(R){let T=a.render.frame;h.get(R)!==T&&(h.set(R,T),R.update())}function $t(R,T){let G=R.colorSpace,st=R.format,et=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||G!==ys&&G!==ti&&(pe.getTransfer(G)===be?(st!==Qn||et!==Sn)&&Xt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Yt("WebGLTextures: Unsupported texture color space:",G)),T}function Qt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Dt,this.resetTextureUnits=J,this.getTextureUnits=lt,this.setTextureUnits=ht,this.setTexture2D=ut,this.setTexture2DArray=Tt,this.setTexture3D=zt,this.setTextureCube=gt,this.rebindTextures=de,this.setupRenderTarget=ve,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=he,this.setupDepthRenderbuffer=ce,this.setupFrameBufferTexture=xt,this.useMultisampledRTT=pt,this.dispose=V}function N1(s,t){function e(n,i=ti){let r,a=pe.getTransfer(i);if(n===Sn)return s.UNSIGNED_BYTE;if(n===Sl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===wl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===zh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Hh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Bh)return s.BYTE;if(n===kh)return s.SHORT;if(n===Er)return s.UNSIGNED_SHORT;if(n===bl)return s.INT;if(n===jn)return s.UNSIGNED_INT;if(n===ln)return s.FLOAT;if(n===wn)return s.HALF_FLOAT;if(n===Vh)return s.ALPHA;if(n===Gh)return s.RGB;if(n===Qn)return s.RGBA;if(n===di)return s.DEPTH_COMPONENT;if(n===gi)return s.DEPTH_STENCIL;if(n===Ar)return s.RED;if(n===Tl)return s.RED_INTEGER;if(n===rs)return s.RG;if(n===El)return s.RG_INTEGER;if(n===Al)return s.RGBA_INTEGER;if(n===Ca||n===Ia||n===Pa||n===La)if(a===be)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ca)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ca)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Rl||n===Cl||n===Il||n===Pl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Rl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Cl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Il)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Pl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ll||n===Dl||n===Nl||n===Ul||n===Fl||n===Da||n===Ol)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ll||n===Dl)return a===be?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Nl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ul)return r.COMPRESSED_R11_EAC;if(n===Fl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Da)return r.COMPRESSED_RG11_EAC;if(n===Ol)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Bl||n===kl||n===zl||n===Hl||n===Vl||n===Gl||n===Wl||n===ql||n===Xl||n===$l||n===Yl||n===Zl||n===Jl||n===Kl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Bl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===kl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===zl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Hl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Vl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Gl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Wl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ql)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===$l)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Yl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Zl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Jl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Kl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===jl||n===Ql||n===tc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===jl)return a===be?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ql)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===tc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ec||n===nc||n===Na||n===ic)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ec)return r.COMPRESSED_RED_RGTC1_EXT;if(n===nc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Na)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ic)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ns?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var U1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,F1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,uu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new aa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new on({vertexShader:U1,fragmentShader:F1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new xe(new Jn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},du=class extends fi{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,x=typeof XRWebGLBinding<"u",g=new uu,m={},v=e.getContextAttributes(),M=null,_=null,w=[],b=[],y=new it,S=null,C=null,A=new sn;A.viewport=new Pe;let D=new sn;D.viewport=new Pe;let k=[A,D],N=new _l,z=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let ut=w[$];return ut===void 0&&(ut=new hr,w[$]=ut),ut.getTargetRaySpace()},this.getControllerGrip=function($){let ut=w[$];return ut===void 0&&(ut=new hr,w[$]=ut),ut.getGripSpace()},this.getHand=function($){let ut=w[$];return ut===void 0&&(ut=new hr,w[$]=ut),ut.getHandSpace()};function K($){let ut=b.indexOf($.inputSource);if(ut===-1)return;let Tt=w[ut];Tt!==void 0&&(Tt.update($.inputSource,$.frame,c||a),Tt.dispatchEvent({type:$.type,data:$.inputSource}))}function X(){i.removeEventListener("select",K),i.removeEventListener("selectstart",K),i.removeEventListener("selectend",K),i.removeEventListener("squeeze",K),i.removeEventListener("squeezestart",K),i.removeEventListener("squeezeend",K),i.removeEventListener("end",X),i.removeEventListener("inputsourceschange",B);for(let $=0;$<w.length;$++){let ut=b[$];ut!==null&&(b[$]=null,w[$].disconnect(ut))}z=null,V=null,g.reset();for(let $ in m)delete m[$];if(t.setRenderTarget(M),f=null,d=null,u=null,i=null,_=null,Dt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(y.width,y.height,!1),C!==null){let $=C.camera;$.fov=C.fov,$.zoom=C.zoom,$.updateProjectionMatrix(),C=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&Xt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&Xt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function($){if(i=$,i!==null){if(M=t.getRenderTarget(),i.addEventListener("select",K),i.addEventListener("selectstart",K),i.addEventListener("selectend",K),i.addEventListener("squeeze",K),i.addEventListener("squeezestart",K),i.addEventListener("squeezeend",K),i.addEventListener("end",X),i.addEventListener("inputsourceschange",B),v.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(y),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Tt=null,zt=null,gt=null;v.depth&&(gt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Tt=v.stencil?gi:di,zt=v.stencil?Ns:jn);let Ht={colorFormat:e.RGBA8,depthFormat:gt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ht),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),_=new qe(d.textureWidth,d.textureHeight,{format:Qn,type:Sn,depthTexture:new Zn(d.textureWidth,d.textureHeight,zt,void 0,void 0,void 0,void 0,void 0,void 0,Tt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Tt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,Tt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new qe(f.framebufferWidth,f.framebufferHeight,{format:Qn,type:Sn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Dt.setContext(i),Dt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function B($){for(let ut=0;ut<$.removed.length;ut++){let Tt=$.removed[ut],zt=b.indexOf(Tt);zt>=0&&(b[zt]=null,w[zt].disconnect(Tt))}for(let ut=0;ut<$.added.length;ut++){let Tt=$.added[ut],zt=b.indexOf(Tt);if(zt===-1){for(let Ht=0;Ht<w.length;Ht++)if(Ht>=b.length){b.push(Tt),zt=Ht;break}else if(b[Ht]===null){b[Ht]=Tt,zt=Ht;break}if(zt===-1)break}let gt=w[zt];gt&&gt.connect(Tt)}}function H($,ut){ut===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(ut.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(i===null)return;let ut=$.near,Tt=$.far;g.texture!==null&&(g.depthNear>0&&(ut=g.depthNear),g.depthFar>0&&(Tt=g.depthFar)),N.near=D.near=A.near=ut,N.far=D.far=A.far=Tt,(z!==N.near||V!==N.far)&&(i.updateRenderState({depthNear:N.near,depthFar:N.far}),z=N.near,V=N.far),N.layers.mask=$.layers.mask|6,A.layers.mask=N.layers.mask&-5,D.layers.mask=N.layers.mask&-3;let zt=$.parent,gt=N.cameras;H(N,zt);for(let Ht=0;Ht<gt.length;Ht++)H(gt[Ht],zt);N.projectionMatrix.copy(A.projectionMatrix),N.projectionMatrixInverse.copy(A.projectionMatrixInverse),C===null&&$.isPerspectiveCamera&&(C={camera:$,fov:$.fov,zoom:$.zoom}),J($,N,zt)};function J($,ut,Tt){Tt===null?$.matrix.copy(ut.matrixWorld):($.matrix.copy(Tt.matrixWorld),$.matrix.invert(),$.matrix.multiply(ut.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(ut.projectionMatrix),$.projectionMatrixInverse.copy(ut.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=_s*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function($){l=$,d!==null&&(d.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function($){return m[$]};let lt=null;function ht($,ut){if(h=ut.getViewerPose(c||a),p=ut,h!==null){let Tt=h.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let zt=!1;Tt.length!==N.cameras.length&&(N.cameras.length=0,zt=!0);for(let Wt=0;Wt<Tt.length;Wt++){let ie=Tt[Wt],le=null;if(f!==null)le=f.getViewport(ie);else{let ft=u.getViewSubImage(d,ie);le=ft.viewport,Wt===0&&(t.setRenderTargetTextures(_,ft.colorTexture,ft.depthStencilTexture),t.setRenderTarget(_))}let nt=k[Wt];nt===void 0&&(nt=new sn,nt.layers.enable(Wt),nt.viewport=new Pe,k[Wt]=nt),nt.matrix.fromArray(ie.transform.matrix),nt.matrix.decompose(nt.position,nt.quaternion,nt.scale),nt.projectionMatrix.fromArray(ie.projectionMatrix),nt.projectionMatrixInverse.copy(nt.projectionMatrix).invert(),nt.viewport.set(le.x,le.y,le.width,le.height),Wt===0&&(N.matrix.copy(nt.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),zt===!0&&N.cameras.push(nt)}let gt=i.enabledFeatures;if(gt&&gt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Wt=u.getDepthInformation(Tt[0]);Wt&&Wt.isValid&&Wt.texture&&g.init(Wt,i.renderState)}if(gt&&gt.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let Wt=0;Wt<Tt.length;Wt++){let ie=Tt[Wt].camera;if(ie){let le=m[ie];le||(le=new aa,m[ie]=le);let nt=u.getCameraImage(ie);le.sourceTexture=nt}}}}for(let Tt=0;Tt<w.length;Tt++){let zt=b[Tt],gt=w[Tt];zt!==null&&gt!==void 0&&gt.update(zt,ut,c||a)}lt&&lt($,ut),ut.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ut}),p=null}let Dt=new Bf;Dt.setAnimationLoop(ht),this.setAnimationLoop=function($){lt=$},this.dispose=function(){}}},O1=new qt,Yf=new Zt;Yf.set(-1,0,0,0,1,0,0,0,1);function B1(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,jh(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,v,M,_){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,v,M):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===yn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===yn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let v=t.get(m),M=v.envMap,_=v.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(O1.makeRotationFromEuler(_)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Yf),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,v,M){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*v,g.scale.value=M*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,v){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===yn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let v=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function k1(s,t,e,n){let i={},r={};function a(v,M){let _=M.program;n.uniformBlockBinding(v,_,i[v.id])}function o(v,M){let _=i[v.id];_===void 0&&(p(v),_=l(v),i[v.id]=_,v.addEventListener("dispose",g));let w=M.program;n.updateUBOMapping(v,w);let b=t.render.frame;r[v.id]!==b&&(c(v),r[v.id]=b)}function l(v){let M=s.createBuffer(),_=v.__size,w=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,_,w),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(v){let M=i[v.id],_=v.uniforms,w=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let b=0,y=_.length;b<y;b++){let S=_[b];if(Array.isArray(S))for(let C=0,A=S.length;C<A;C++)h(S[C],b,C,w);else h(S,b,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(v,M,_,w){if(d(v,M,_,w)===!0){let b=v.__offset,y=v.value;if(Array.isArray(y)){let S=0;for(let C=0;C<y.length;C++){let A=y[C],D=x(A,!0);u(A,v.__data,S),S+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(y,v.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,b,v.__data)}}function u(v,M,_){typeof v=="number"||typeof v=="boolean"?M[_]=v:v.isMatrix3?(M[_]=v.elements[0],M[_+1]=v.elements[1],M[_+2]=v.elements[2],M[_+3]=0,M[_+4]=v.elements[3],M[_+5]=v.elements[4],M[_+6]=v.elements[5],M[_+7]=0,M[_+8]=v.elements[6],M[_+9]=v.elements[7],M[_+10]=v.elements[8],M[_+11]=0):ArrayBuffer.isView(v)?M.set(v.subarray(0,M.length-_),_):v.toArray(M,_)}function d(v,M,_,w){let b=v.value,y=M+"_"+_;if(Array.isArray(b)){w[y]===void 0&&(w[y]=[]);let S=w[y],C=!1;for(let A=0;A<b.length;A++)f(b[A],S,A)===!0&&(C=!0);return C}return f(b,w,y)}function f(v,M,_){if(M[_]===void 0)return typeof v=="number"||typeof v=="boolean"?M[_]=v:ArrayBuffer.isView(v)?M[_]=v.slice():M[_]=v.clone(),!0;{let w=M[_];if(typeof v=="number"||typeof v=="boolean"){if(w!==v)return M[_]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(w.equals(v)===!1)return w.copy(v),!0}}return!1}function p(v){let M=v.uniforms,_=0,w=16;for(let y=0,S=M.length;y<S;y++){let C=Array.isArray(M[y])?M[y]:[M[y]];for(let A=0,D=C.length;A<D;A++){let k=C[A],N=Array.isArray(k.value)?k.value:[k.value],z=Array.isArray(M[y])||Array.isArray(k.value),V=_;for(let X=0,B=N.length;X<B;X++){let H=N[X],J=x(H,z),lt=_%w,ht=lt%J.boundary,Dt=lt+ht;_+=ht,Dt!==0&&w-Dt<J.storage&&(_+=w-Dt),X===0&&(V=_),_+=J.storage}let K=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new K((_-V)/Float32Array.BYTES_PER_ELEMENT),k.__offset=V}}let b=_%w;return b>0&&(_+=w-b),v.__size=_,v.__cache={},this}function x(v,M){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=16,_.storage=48):v.isMatrix4?(_.boundary=16,_.storage=64):v.isTexture?Xt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(_.boundary=16,_.storage=v.byteLength):Xt("WebGLRenderer: Unsupported uniform value type.",v),M===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function g(v){let M=v.target;M.removeEventListener("dispose",g),s.deleteBuffer(i[M.id]),delete i[M.id],delete r[M.id]}function m(){for(let v in i)s.deleteBuffer(i[v]);i={},r={}}return{bind:a,update:o,dispose:m}}var z1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),xi=null;function H1(){return xi===null&&(xi=new Pi(z1,16,16,rs,wn),xi.name="DFG_LUT",xi.minFilter=We,xi.magFilter=We,xi.wrapS=ci,xi.wrapT=ci,xi.generateMipmaps=!1,xi.needsUpdate=!0),xi}var cc=class{constructor(t={}){let{canvas:e=nf(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Sn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=f,g=new Set([Al,El,Tl]),m=new Set([Sn,jn,Er,Ns,Sl,wl]),v=new Uint32Array(4),M=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,b=null,y=[],S=[],C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Un,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,D=!1,k=null,N=null,z=null,V=null;this._outputColorSpace=nn;let K=0,X=0,B=null,H=-1,J=null,lt=new Pe,ht=new Pe,Dt=null,$=new kt(0),ut=0,Tt=e.width,zt=e.height,gt=1,Ht=null,we=null,Wt=new Pe(0,0,Tt,zt),ie=new Pe(0,0,Tt,zt),le=!1,nt=new Yi,ft=new Ko,ct=!1,At=!1,xt=new qt,ne=new L,Bt=new Pe,ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},de=!1;function ve(){return B===null?gt:1}let O=n;function $e(E,U){return e.getContext(E,U)}let he,Ce,pt,Ve,$t,Qt,R,T,G,st,et,mt,yt,Q,tt,vt,Lt,P,j,rt,dt,bt,St;try{let E={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",se,!1),e.addEventListener("webglcontextrestored",Ot,!1),e.addEventListener("webglcontextcreationerror",wt,!1),O===null){let U="webgl2";if(O=$e(U,E),O===null)throw $e(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Jt()}catch(E){throw e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",wt,!1),Yt("WebGLRenderer: "+E.message),E}function Jt(){he=new jx(O),he.init(),dt=new N1(O,he),Ce=new Hx(O,he,t,dt),pt=new L1(O,he),Ce.reversedDepthBuffer&&d&&pt.buffers.depth.setReversed(!0),N=O.createFramebuffer(),z=O.createFramebuffer(),V=O.createFramebuffer(),Ve=new ev(O),$t=new v1,Qt=new D1(O,he,pt,$t,Ce,dt,Ve),R=new Kx(A),T=new t0(O),bt=new kx(O,T),G=new Qx(O,T,Ve,bt),st=new iv(O,G,T,bt,Ve),P=new nv(O,Ce,Qt),tt=new Vx($t),et=new x1(A,R,he,Ce,bt,tt),mt=new B1(A,$t),yt=new _1,Q=new E1(he),Lt=new Bx(A,R,pt,st,p,l),vt=new P1(A,st,Ce),St=new k1(O,Ve,Ce,pt),j=new zx(O,he,Ve),rt=new tv(O,he,Ve),Ve.programs=et.programs,A.capabilities=Ce,A.extensions=he,A.properties=$t,A.renderLists=yt,A.shadowMap=vt,A.state=pt,A.info=Ve}x!==Sn&&(C=new rv(x,e.width,e.height,o,i,r));let at=new du(A,O);this.xr=at,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let E=he.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=he.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return gt},this.setPixelRatio=function(E){E===void 0||E===gt||(gt=E,this.setSize(Tt,zt,!1))},this.getSize=function(E){return E.set(Tt,zt)},this.setSize=function(E,U,Y=!0){if(at.isPresenting){Xt("WebGLRenderer: Can't change size while VR device is presenting.");return}Tt=E,zt=U,e.width=Math.floor(E*gt),e.height=Math.floor(U*gt),Y===!0&&(e.style.width=E+"px",e.style.height=U+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,U)},this.getDrawingBufferSize=function(E){return E.set(Tt*gt,zt*gt).floor()},this.setDrawingBufferSize=function(E,U,Y){Tt=E,zt=U,gt=Y,e.width=Math.floor(E*Y),e.height=Math.floor(U*Y),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,U)},this.setEffects=function(E){if(x===Sn){Yt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let U=0;U<E.length;U++)if(E[U].isOutputPass===!0){Xt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(lt)},this.getViewport=function(E){return E.copy(Wt)},this.setViewport=function(E,U,Y,W){E.isVector4?Wt.set(E.x,E.y,E.z,E.w):Wt.set(E,U,Y,W),pt.viewport(lt.copy(Wt).multiplyScalar(ve()).round())},this.getScissor=function(E){return E.copy(ie)},this.setScissor=function(E,U,Y,W){E.isVector4?ie.set(E.x,E.y,E.z,E.w):ie.set(E,U,Y,W),pt.scissor(ht.copy(ie).multiplyScalar(ve()).round())},this.getScissorTest=function(){return le},this.setScissorTest=function(E){pt.setScissorTest(le=E)},this.setOpaqueSort=function(E){Ht=E},this.setTransparentSort=function(E){we=E},this.getClearColor=function(E){return E.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor(...arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha(...arguments)},this.clear=function(E=!0,U=!0,Y=!0){let W=0;if(E){let q=!1;if(B!==null){let _t=B.texture.format;q=g.has(_t)}if(q){let _t=B.texture.type,Nt=m.has(_t),Mt=Lt.getClearColor(),Rt=Lt.getClearAlpha(),Gt=Mt.r,jt=Mt.g,fe=Mt.b;Nt?(v[0]=Gt,v[1]=jt,v[2]=fe,v[3]=Rt,O.clearBufferuiv(O.COLOR,0,v)):(M[0]=Gt,M[1]=jt,M[2]=fe,M[3]=Rt,O.clearBufferiv(O.COLOR,0,M))}else W|=O.COLOR_BUFFER_BIT}U&&(W|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(W|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&O.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),k=E},this.dispose=function(){e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",wt,!1),C!==null&&C.dispose(),Lt.dispose(),yt.dispose(),Q.dispose(),Qt.dispose(),$t.dispose(),R.dispose(),st.dispose(),G.dispose(),bt.dispose(),St.dispose(),et.dispose(),at.dispose(),at.removeEventListener("sessionstart",Au),at.removeEventListener("sessionend",Ru),hs.stop()};function se(E){E.preventDefault(),Yh("WebGLRenderer: Context Lost."),D=!0}function Ot(){Yh("WebGLRenderer: Context Restored."),D=!1;let E=Ve.autoReset,U=vt.enabled,Y=vt.autoUpdate,W=vt.needsUpdate,q=vt.type;Jt(),Ve.autoReset=E,vt.enabled=U,vt.autoUpdate=Y,vt.needsUpdate=W,vt.type=q}function wt(E){Yt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function re(E){let U=E.target;U.removeEventListener("dispose",re),Ye(U)}function Ye(E){Vn(E),$t.remove(E)}function Vn(E){let U=$t.get(E).programs;U!==void 0&&(U.forEach(function(Y){et.releaseProgram(Y)}),(E.isShaderMaterial||E.isNodeMaterial)&&et.releaseShaderCache(E))}this.renderBufferDirect=function(E,U,Y,W,q,_t){U===null&&(U=ce);let Nt=q.isMesh&&q.matrixWorld.determinantAffine()<0,Mt=Mp(E,U,Y,W,q);pt.setMaterial(W,Nt);let Rt=Y.index,Gt=1;if(W.wireframe===!0){if(Rt=G.getWireframeAttribute(Y),Rt===void 0)return;Gt=2}let jt=Y.drawRange,fe=Y.attributes.position,Ft=jt.start*Gt,ue=(jt.start+jt.count)*Gt;_t!==null&&(Ft=Math.max(Ft,_t.start*Gt),ue=Math.min(ue,(_t.start+_t.count)*Gt)),Rt!==null?(Ft=Math.max(Ft,0),ue=Math.min(ue,Rt.count)):fe!=null&&(Ft=Math.max(Ft,0),ue=Math.min(ue,fe.count));let Ge=ue-Ft;if(Ge<0||Ge===1/0)return;bt.setup(q,W,Mt,Y,Rt);let De,Ie=j;if(Rt!==null&&(De=T.get(Rt),Ie=rt,Ie.setIndex(De)),q.isMesh)W.wireframe===!0?(pt.setLineWidth(W.wireframeLinewidth*ve()),Ie.setMode(O.LINES)):Ie.setMode(O.TRIANGLES);else if(q.isLine){let hn=W.linewidth;hn===void 0&&(hn=1),pt.setLineWidth(hn*ve()),q.isLineSegments?Ie.setMode(O.LINES):q.isLineLoop?Ie.setMode(O.LINE_LOOP):Ie.setMode(O.LINE_STRIP)}else q.isPoints?Ie.setMode(O.POINTS):q.isSprite&&Ie.setMode(O.TRIANGLES);if(q.isBatchedMesh)if(he.get("WEBGL_multi_draw"))Ie.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let hn=q._multiDrawStarts,Ut=q._multiDrawCounts,xn=q._multiDrawCount,ye=Rt?T.get(Rt).bytesPerElement:1,us=$t.get(W).currentProgram.getUniforms();for(let un=0;un<xn;un++)us.setValue(O,"_gl_DrawID",un),Ie.render(hn[un]/ye,Ut[un])}else if(q.isInstancedMesh)Ie.renderInstances(Ft,Ge,q.count);else if(Y.isInstancedBufferGeometry){let hn=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Ut=Math.min(Y.instanceCount,hn);Ie.renderInstances(Ft,Ge,Ut)}else Ie.render(Ft,Ge)};function Eu(E,U,Y,W){k!==null&&E.isNodeMaterial&&k.setObject(W,E),ct===!0&&tt.setState(E,Y,!1),E.transparent===!0&&E.side===Xe&&E.forceSinglePass===!1?(E.side=yn,E.needsUpdate=!0,Hr(E,U,W),E.side=ns,E.needsUpdate=!0,Hr(E,U,W),E.side=Xe):Hr(E,U,W)}this.compile=function(E,U,Y=null){Y===null&&(Y=E),k!==null&&k.renderStart(E,U,Y),b=Q.get(Y),b.init(U),S.push(b),Y.traverseVisible(function(q){q.isLight&&q.layers.test(U.layers)&&(b.pushLight(q),q.castShadow&&b.pushShadow(q))}),E!==Y&&E.traverseVisible(function(q){q.isLight&&q.layers.test(U.layers)&&(b.pushLight(q),q.castShadow&&b.pushShadow(q))}),b.setupLights(),k!==null&&k.updateLights(b.state.lightsArray),At=this.localClippingEnabled,ct=tt.init(this.clippingPlanes,At),ct===!0&&tt.setGlobalState(this.clippingPlanes,U),k!==null&&vt.render(b.state.shadowsArray,Y,U);let W=new Set;return E.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let _t=q.material;if(_t)if(Array.isArray(_t))for(let Nt=0;Nt<_t.length;Nt++){let Mt=_t[Nt];Eu(Mt,Y,U,q),W.add(Mt)}else Eu(_t,Y,U,q),W.add(_t)}),b=S.pop(),k!==null&&k.renderEnd(),W},this.compileAsync=function(E,U,Y=null){let W=this.compile(E,U,Y);return new Promise(q=>{function _t(){if(W.forEach(function(Nt){let Rt=$t.get(Nt).currentProgram;(Rt===void 0||Rt.isReady())&&W.delete(Nt)}),W.size===0){q(E);return}setTimeout(_t,10)}he.get("KHR_parallel_shader_compile")!==null?_t():setTimeout(_t,10)})};let Fc=null;function yp(E){Fc&&Fc(E)}function Au(){hs.stop()}function Ru(){hs.start()}let hs=new Bf;hs.setAnimationLoop(yp),typeof self<"u"&&hs.setContext(self),this.setAnimationLoop=function(E){Fc=E,at.setAnimationLoop(E),E===null?hs.stop():hs.start()},at.addEventListener("sessionstart",Au),at.addEventListener("sessionend",Ru),this.render=function(E,U){if(U!==void 0&&U.isCamera!==!0){Yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;k!==null&&k.renderStart(E,U);let Y=at.enabled===!0&&at.isPresenting===!0,W=C!==null&&(B===null||Y)&&C.begin(A,B);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),at.enabled===!0&&at.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(at.cameraAutoUpdate===!0&&at.updateCamera(U),U=at.getCamera()),E.isScene===!0&&E.onBeforeRender(A,E,U,B),b=Q.get(E,S.length),b.init(U),b.state.textureUnits=Qt.getTextureUnits(),S.push(b),xt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?ft.setFromArrayCamera(U):nt.setFromProjectionMatrix(xt,Ln,U.reversedDepth),At=this.localClippingEnabled,ct=tt.init(this.clippingPlanes,At),w=yt.get(E,y.length),w.init(),y.push(w),this.info.render.frame++,at.enabled===!0&&at.isPresenting===!0){let Nt=A.xr.getDepthSensingMesh();Nt!==null&&Oc(Nt,U,-1/0,A.sortObjects)}Oc(E,U,0,A.sortObjects),w.finish(),k!==null&&k.updateLights(b.state.lightsArray),A.sortObjects===!0&&w.sort(Ht,we),de=at.enabled===!1||at.isPresenting===!1||at.hasDepthSensing()===!1,de&&Lt.addToRenderList(w,E),this.info.autoReset===!0&&this.info.reset(),ct===!0&&tt.beginShadows();let q=b.state.shadowsArray;if(vt.render(q,E,U),ct===!0&&tt.endShadows(),(W&&C.hasRenderPass())===!1){let Nt=w.opaque,Mt=w.transmissive;if(b.setupLights(),U.isArrayCamera){let Rt=U.cameras;if(Mt.length>0)for(let Gt=0,jt=Rt.length;Gt<jt;Gt++){let fe=Rt[Gt];Iu(Nt,Mt,E,fe)}de&&Lt.render(E);for(let Gt=0,jt=Rt.length;Gt<jt;Gt++){let fe=Rt[Gt];Cu(w,E,fe,fe.viewport)}}else Mt.length>0&&Iu(Nt,Mt,E,U),de&&Lt.render(E),Cu(w,E,U)}B!==null&&X===0&&(Qt.updateMultisampleRenderTarget(B),Qt.updateRenderTargetMipmap(B)),W&&C.end(A),E.isScene===!0&&E.onAfterRender(A,E,U),bt.resetDefaultState(),H=-1,J=null,S.pop(),S.length>0?(b=S[S.length-1],Qt.setTextureUnits(b.state.textureUnits),ct===!0&&tt.setGlobalState(A.clippingPlanes,b.state.camera)):b=null,y.pop(),y.length>0?w=y[y.length-1]:w=null,k!==null&&k.renderEnd()};function Oc(E,U,Y,W){if(E.visible===!1)return;if(E.layers.test(U.layers)){if(E.isGroup)Y=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(U);else if(E.isLight)b.pushLight(E),E.castShadow&&b.pushShadow(E);else if(E.isSprite){let Nt=U.isArrayCamera?ft:nt;if(!E.frustumCulled||E.intersectsFrustum(Nt)){W&&Bt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(xt);let Mt=st.update(E),Rt=E.material;Rt.visible&&w.push(E,Mt,Rt,Y,Bt.z,null,U)}}else if(E.isMesh||E.isLine||E.isPoints){let Nt=U.isArrayCamera?ft:nt;if(!E.frustumCulled||E.intersectsFrustum(Nt)){let Mt=st.update(E),Rt=E.material;if(W&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Bt.copy(E.boundingSphere.center)):(Mt.boundingSphere===null&&Mt.computeBoundingSphere(),Bt.copy(Mt.boundingSphere.center)),Bt.applyMatrix4(E.matrixWorld).applyMatrix4(xt)),Array.isArray(Rt)){let Gt=Mt.groups;for(let jt=0,fe=Gt.length;jt<fe;jt++){let Ft=Gt[jt],ue=Rt[Ft.materialIndex];ue&&ue.visible&&w.push(E,Mt,ue,Y,Bt.z,Ft,U)}}else Rt.visible&&w.push(E,Mt,Rt,Y,Bt.z,null,U)}}}let _t=E.children;for(let Nt=0,Mt=_t.length;Nt<Mt;Nt++)Oc(_t[Nt],U,Y,W)}function Cu(E,U,Y,W){let{opaque:q,transmissive:_t,transparent:Nt}=E;b.setupLightsView(Y),ct===!0&&tt.setGlobalState(A.clippingPlanes,Y),W&&pt.viewport(lt.copy(W)),q.length>0&&Qa(q,U,Y),_t.length>0&&Qa(_t,U,Y),Nt.length>0&&Qa(Nt,U,Y),pt.buffers.depth.setTest(!0),pt.buffers.depth.setMask(!0),pt.buffers.color.setMask(!0),pt.setPolygonOffset(!1)}function Iu(E,U,Y,W){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[W.id]===void 0){let Ft=he.has("EXT_color_buffer_half_float")||he.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[W.id]=new qe(1,1,{generateMipmaps:!0,type:Ft?wn:Sn,minFilter:Kn,samples:Math.max(4,Ce.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:pe.workingColorSpace})}let _t=b.state.transmissionRenderTarget[W.id],Nt=W.viewport||lt;_t.setSize(Nt.z*A.transmissionResolutionScale,Nt.w*A.transmissionResolutionScale);let Mt=A.getRenderTarget(),Rt=A.getActiveCubeFace(),Gt=A.getActiveMipmapLevel();A.setRenderTarget(_t),A.getClearColor($),ut=A.getClearAlpha(),ut<1&&A.setClearColor(16777215,.5),A.clear(),de&&Lt.render(Y);let jt=A.toneMapping;A.toneMapping=Un;let fe=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),b.setupLightsView(W),ct===!0&&tt.setGlobalState(A.clippingPlanes,W),Qa(E,Y,W),Qt.updateMultisampleRenderTarget(_t),Qt.updateRenderTargetMipmap(_t),he.has("WEBGL_multisampled_render_to_texture")===!1){let Ft=!1;for(let ue=0,Ge=U.length;ue<Ge;ue++){let De=U[ue],{object:Ie,geometry:hn,material:Ut,group:xn}=De;if(Ut.side===Xe&&Ie.layers.test(W.layers)){let ye=Ut.side;Ut.side=yn,Ut.needsUpdate=!0,Pu(Ie,Y,W,hn,Ut,xn),Ut.side=ye,Ut.needsUpdate=!0,Ft=!0}}Ft===!0&&(Qt.updateMultisampleRenderTarget(_t),Qt.updateRenderTargetMipmap(_t))}A.setRenderTarget(Mt,Rt,Gt),A.setClearColor($,ut),fe!==void 0&&(W.viewport=fe),A.toneMapping=jt}function Qa(E,U,Y){let W=U.isScene===!0?U.overrideMaterial:null;for(let q=0,_t=E.length;q<_t;q++){let Nt=E[q],{object:Mt,geometry:Rt,group:Gt}=Nt,jt=Nt.material;jt.allowOverride===!0&&W!==null&&(jt=W),Mt.layers.test(Y.layers)&&Pu(Mt,U,Y,Rt,jt,Gt)}}function Pu(E,U,Y,W,q,_t){k!==null&&q.isNodeMaterial&&k.setObject(E,q),E.onBeforeRender(A,U,Y,W,q,_t),E.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),q.onBeforeRender(A,U,Y,W,E,_t),q.transparent===!0&&q.side===Xe&&q.forceSinglePass===!1?(q.side=yn,q.needsUpdate=!0,A.renderBufferDirect(Y,U,W,q,E,_t),q.side=ns,q.needsUpdate=!0,A.renderBufferDirect(Y,U,W,q,E,_t),q.side=Xe):A.renderBufferDirect(Y,U,W,q,E,_t),E.onAfterRender(A,U,Y,W,q,_t)}function Lu(E){let U=0;for(let Y of E)Y.texture!==null&&U++;return U}function Hr(E,U,Y){U.isScene!==!0&&(U=ce);let W=$t.get(E),q=b.state.lights,_t=b.state.shadowsArray,Nt=q.state.version,Mt=et.getParameters(E,q.state,_t,U,Y,b.state.lightProbeGridArray),Rt=et.getProgramCacheKey(Mt),Gt=W.programs;W.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?U.environment:null,W.fog=U.fog;let jt=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;W.envMap=R.get(E.envMap||W.environment,jt),W.envMapRotation=W.environment!==null&&E.envMap===null?U.environmentRotation:E.envMapRotation,Gt===void 0&&(E.addEventListener("dispose",re),Gt=new Map,W.programs=Gt,W.programVariants=new Map);let fe=Gt.get(Rt);if(fe!==void 0){if(W.currentProgram===fe&&W.lightsStateVersion===Nt)return Nu(E,Mt),fe}else Mt.uniforms=et.getUniforms(E),k!==null&&E.isNodeMaterial&&k.build(E,Y,Mt),E.onBeforeCompile(Mt,A),fe=et.acquireProgram(Mt,Rt),Gt.set(Rt,fe),W.uniforms=Mt.uniforms;let Ft=W.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ft.clippingPlanes=tt.uniform),Nu(E,Mt),W.needsLights=Sp(E),W.lightsStateVersion=Nt,W.needsLights&&(Ft.ambientLightColor.value=q.state.ambient,Ft.sunLights.value=q.state.sun,Ft.sunLightShadows.value=q.state.sunShadow,Ft.directionalLights.value=q.state.directional,Ft.directionalLightShadows.value=q.state.directionalShadow,Ft.spotLights.value=q.state.spot,Ft.spotLightShadows.value=q.state.spotShadow,Ft.rectAreaLights.value=q.state.rectArea,Ft.ltc_1.value=q.state.rectAreaLTC1,Ft.ltc_2.value=q.state.rectAreaLTC2,Ft.pointLights.value=q.state.point,Ft.pointLightShadows.value=q.state.pointShadow,Ft.hemisphereLights.value=q.state.hemi,Ft.sunShadowMatrix.value=q.state.sunShadowMatrix,Ft.sunShadowCascade.value=q.state.sunShadowCascade,Ft.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ft.spotLightMatrix.value=q.state.spotLightMatrix,Ft.spotLightMap.value=q.state.spotLightMap,Ft.pointShadowMatrix.value=q.state.pointShadowMatrix),W.numLightProbeGrids=Lu(b.state.lightProbeGridArray),W.currentProgram=fe,W.uniformsList=null,fe}function _p(E,U,Y,W,q){let _t=$t.get(E),Nt=_t.currentProgram.id+","+W+","+q,Mt=_t.programVariants.get(Nt);return Mt===void 0?(Mt=Hr(E,U,Y),_t.programVariants.set(Nt,Mt)):(_t.currentProgram=Mt,_t.uniformsList=null,_t.outputColorSpace=W,_t.toneMapping=q),Mt}function Du(E){if(E.uniformsList===null){let U=E.currentProgram.getUniforms();E.uniformsList=Rr.seqWithValue(U.seq,E.uniforms)}return E.uniformsList}function Nu(E,U){let Y=$t.get(E);Y.outputColorSpace=U.outputColorSpace,Y.batching=U.batching,Y.batchingColor=U.batchingColor,Y.instancing=U.instancing,Y.instancingColor=U.instancingColor,Y.instancingMorph=U.instancingMorph,Y.skinning=U.skinning,Y.morphTargets=U.morphTargets,Y.morphNormals=U.morphNormals,Y.morphColors=U.morphColors,Y.morphTargetsCount=U.morphTargetsCount,Y.numClippingPlanes=U.numClippingPlanes,Y.numIntersection=U.numClipIntersection,Y.vertexAlphas=U.vertexAlphas,Y.vertexTangents=U.vertexTangents,Y.toneMapping=U.toneMapping}function Mp(E,U,Y,W,q){U.isScene!==!0&&(U=ce),Qt.resetTextureUnits();let _t=U.fog,Nt=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?U.environment:null,Mt=B===null?A.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:pe.workingColorSpace,Rt=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Gt=R.get(W.envMap||Nt,Rt),jt=W.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,fe=!!Y.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ft=!!Y.morphAttributes.position,ue=!!Y.morphAttributes.normal,Ge=!!Y.morphAttributes.color,De=Un;W.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(De=A.toneMapping);let Ie=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,hn=Ie!==void 0?Ie.length:0,Ut=$t.get(W),xn=b.state.lights;if(ct===!0&&(At===!0||E!==J)){let Fe=E===J&&W.id===H;tt.setState(W,E,Fe)}let ye=!1,us=!1;W.version===Ut.__version?Ut.needsLights&&Ut.lightsStateVersion!==xn.state.version||q.isBatchedMesh&&Ut.batching===!1||!q.isBatchedMesh&&Ut.batching===!0||q.isBatchedMesh&&Ut.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Ut.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Ut.instancing===!1||!q.isInstancedMesh&&Ut.instancing===!0||q.isSkinnedMesh&&Ut.skinning===!1||!q.isSkinnedMesh&&Ut.skinning===!0||q.isInstancedMesh&&Ut.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Ut.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Ut.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Ut.instancingMorph===!1&&q.morphTexture!==null||Ut.envMap!==Gt||W.fog===!0&&Ut.fog!==_t||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==tt.numPlanes||Ut.numIntersection!==tt.numIntersection)||Ut.vertexAlphas!==jt||Ut.vertexTangents!==fe||Ut.morphTargets!==Ft||Ut.morphNormals!==ue||Ut.morphColors!==Ge||Ut.morphTargetsCount!==hn||Ut.numLightProbeGrids!==Lu(b.state.lightProbeGridArray)?ye=!0:(Ut.outputColorSpace!==Mt||Ut.toneMapping!==De)&&(us=!0):(ye=!0,Ut.__version=W.version);let un=Ut.currentProgram;(ye===!0||us===!0)&&(un=us===!0?_p(W,U,q,Mt,De):Hr(W,U,q),k&&W.isNodeMaterial&&k.onUpdateProgram(W,un,Ut));let to=!1,Vi=!1,ds=!1,ge=un.getUniforms(),en=Ut.uniforms;if(pt.useProgram(un.program)&&(to=!0,Vi=!0,ds=!0),W.id!==H&&(H=W.id,Vi=!0),to||J!==E){pt.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),ge.setValue(O,"projectionMatrix",E.projectionMatrix),ge.setValue(O,"viewMatrix",E.matrixWorldInverse);let Ke=ge.map.cameraPosition;Ke!==void 0&&Ke.setValue(O,ne.setFromMatrixPosition(E.matrixWorld)),Ce.logarithmicDepthBuffer&&ge.setValue(O,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&ge.setValue(O,"isOrthographic",E.isOrthographicCamera===!0),J!==E&&(J=E,Vi=!0,ds=!0)}if(Ut.needsLights&&(xn.state.sunShadowMap.length>0&&ge.setValue(O,"sunShadowMap",xn.state.sunShadowMap,Qt),xn.state.directionalShadowMap.length>0&&ge.setValue(O,"directionalShadowMap",xn.state.directionalShadowMap,Qt),xn.state.spotShadowMap.length>0&&ge.setValue(O,"spotShadowMap",xn.state.spotShadowMap,Qt),xn.state.pointShadowMap.length>0&&ge.setValue(O,"pointShadowMap",xn.state.pointShadowMap,Qt)),q.isSkinnedMesh){ge.setOptional(O,q,"bindMatrix"),ge.setOptional(O,q,"bindMatrixInverse");let Fe=q.skeleton;Fe&&(Fe.boneTexture===null&&Fe.computeBoneTexture(),ge.setValue(O,"boneTexture",Fe.boneTexture,Qt))}q.isBatchedMesh&&(ge.setOptional(O,q,"batchingTexture"),ge.setValue(O,"batchingTexture",q._matricesTexture,Qt),ge.setOptional(O,q,"batchingIdTexture"),ge.setValue(O,"batchingIdTexture",q._indirectTexture,Qt),ge.setOptional(O,q,"batchingColorTexture"),q._colorsTexture!==null&&ge.setValue(O,"batchingColorTexture",q._colorsTexture,Qt));let Gn=Y.morphAttributes;if((Gn.position!==void 0||Gn.normal!==void 0||Gn.color!==void 0)&&P.update(q,Y,un),(Vi||Ut.receiveShadow!==q.receiveShadow)&&(Ut.receiveShadow=q.receiveShadow,ge.setValue(O,"receiveShadow",q.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&U.environment!==null&&(en.envMapIntensity.value=U.environmentIntensity),en.dfgLUT!==void 0&&(en.dfgLUT.value=H1()),Vi){if(ge.setValue(O,"toneMappingExposure",A.toneMappingExposure),Ut.needsLights&&bp(en,ds),_t&&W.fog===!0&&mt.refreshFogUniforms(en,_t),mt.refreshMaterialUniforms(en,W,gt,zt,b.state.transmissionRenderTarget[E.id]),Ut.needsLights&&Ut.numLightProbeGrids>0){let Fe=_,Ke=0;for(let ai of b.state.lightProbeGridArray)ai.texture!==null&&(Fe.textures[Ke]=ai.texture,Fe.min[Ke]=ai.boundingBox.min,Fe.max[Ke]=ai.boundingBox.max,Fe.resolution[Ke]=ai.resolution,Fe.intensity[Ke]=ai.intensity,Ke++);for(let ai in Fe)Fe[ai].length=Ke;en.probesSH.value=Fe.textures,en.probesMin.value=Fe.min,en.probesMax.value=Fe.max,en.probesResolution.value=Fe.resolution,en.probesIntensity.value=Fe.intensity}Rr.upload(O,Du(Ut),en,Qt)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Rr.upload(O,Du(Ut),en,Qt),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&ge.setValue(O,"center",q.center),ge.setValue(O,"modelViewMatrix",q.modelViewMatrix),ge.setValue(O,"normalMatrix",q.normalMatrix),ge.setValue(O,"modelMatrix",q.matrixWorld),W.uniformsGroups!==void 0){let Fe=W.uniformsGroups;for(let Ke=0,ai=Fe.length;Ke<ai;Ke++){let Fu=Fe[Ke];St.update(Fu,un),St.bind(Fu,un)}}return un}function bp(E,U){E.ambientLightColor.needsUpdate=U,E.sunLights.needsUpdate=U,E.sunLightShadows.needsUpdate=U,E.directionalLights.needsUpdate=U,E.directionalLightShadows.needsUpdate=U,E.pointLights.needsUpdate=U,E.pointLightShadows.needsUpdate=U,E.spotLights.needsUpdate=U,E.spotLightShadows.needsUpdate=U,E.rectAreaLights.needsUpdate=U,E.hemisphereLights.needsUpdate=U}function Sp(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return B},this.setRenderTargetTextures=function(E,U,Y){let W=$t.get(E);W.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),$t.get(E.texture).__webglTexture=U,$t.get(E.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:Y,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,U){let Y=$t.get(E);Y.__webglFramebuffer=U,Y.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(E,U=0,Y=0){B=E,K=U,X=Y;let W=null,q=!1,_t=!1;if(E){let Mt=$t.get(E);if(Mt.__useDefaultFramebuffer!==void 0){pt.bindFramebuffer(O.FRAMEBUFFER,Mt.__webglFramebuffer),lt.copy(E.viewport),ht.copy(E.scissor),Dt=E.scissorTest,pt.viewport(lt),pt.scissor(ht),pt.setScissorTest(Dt),H=-1;return}else if(Mt.__webglFramebuffer===void 0)Qt.setupRenderTarget(E);else if(Mt.__hasExternalTextures)Qt.rebindTextures(E,$t.get(E.texture).__webglTexture,$t.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let jt=E.depthTexture;if(Mt.__boundDepthTexture!==jt){if(jt!==null&&$t.has(jt)&&(E.width!==jt.image.width||E.height!==jt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Qt.setupDepthRenderbuffer(E)}}let Rt=E.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(_t=!0);let Gt=$t.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Gt[U])?W=Gt[U][Y]:W=Gt[U],q=!0):E.samples>0&&Qt.useMultisampledRTT(E)===!1?W=$t.get(E).__webglMultisampledFramebuffer:Array.isArray(Gt)?W=Gt[Y]:W=Gt,lt.copy(E.viewport),ht.copy(E.scissor),Dt=E.scissorTest}else lt.copy(Wt).multiplyScalar(gt).round(),ht.copy(ie).multiplyScalar(gt).round(),Dt=le;if(Y!==0&&(W=N),pt.bindFramebuffer(O.FRAMEBUFFER,W)&&pt.drawBuffers(E,W),pt.viewport(lt),pt.scissor(ht),pt.setScissorTest(Dt),q){let Mt=$t.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+U,Mt.__webglTexture,Y)}else if(_t){let Mt=U;for(let Rt=0;Rt<E.textures.length;Rt++){let Gt=$t.get(E.textures[Rt]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Rt,Gt.__webglTexture,Y,Mt)}}else if(E!==null&&Y!==0){let Mt=$t.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Mt.__webglTexture,Y)}H=-1};function Uu(E){let U=$t.get(E);return(U.__readFormat!==E.format||U.__readType!==E.type)&&(U.__readFormat=E.format,U.__readType=E.type,U.__formatReadable=Ce.textureFormatReadable(E.format),U.__typeReadable=Ce.textureTypeReadable(E.type)),U}this.readRenderTargetPixels=function(E,U,Y,W,q,_t,Nt,Mt=0){if(!(E&&E.isWebGLRenderTarget)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=$t.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Nt!==void 0&&(Rt=Rt[Nt]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt){let Gt=pt.getBoundFramebuffer(O.READ_FRAMEBUFFER);pt.bindFramebuffer(O.READ_FRAMEBUFFER,Rt);try{let jt=E.textures[Mt],fe=jt.format,Ft=jt.type;E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Mt);let ue=Uu(jt);if(ue.__formatReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ue.__typeReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=E.width-W&&Y>=0&&Y<=E.height-q&&O.readPixels(U,Y,W,q,dt.convert(fe),dt.convert(Ft),_t)}finally{pt.bindFramebuffer(O.READ_FRAMEBUFFER,Gt)}}},this.readRenderTargetPixelsAsync=async function(E,U,Y,W,q,_t,Nt,Mt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=$t.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Nt!==void 0&&(Rt=Rt[Nt]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt)if(U>=0&&U<=E.width-W&&Y>=0&&Y<=E.height-q){let Gt=pt.getBoundFramebuffer(O.READ_FRAMEBUFFER);pt.bindFramebuffer(O.READ_FRAMEBUFFER,Rt);let jt=E.textures[Mt],fe=jt.format,Ft=jt.type;E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Mt);let ue=Uu(jt);if(ue.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ue.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ge=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Ge),O.bufferData(O.PIXEL_PACK_BUFFER,_t.byteLength,O.STREAM_READ),O.readPixels(U,Y,W,q,dt.convert(fe),dt.convert(Ft),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),pt.bindFramebuffer(O.READ_FRAMEBUFFER,Gt);let De=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await rf(O,De,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Ge),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,_t),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(Ge),O.deleteSync(De),_t}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,U=null,Y=0){let W=Math.pow(2,-Y),q=Math.floor(E.image.width*W),_t=Math.floor(E.image.height*W),Nt=U!==null?U.x:0,Mt=U!==null?U.y:0;Qt.setTexture2D(E,0),pt.activeTexture(O.TEXTURE0),O.copyTexSubImage2D(O.TEXTURE_2D,Y,0,0,Nt,Mt,q,_t),pt.unbindTexture()},this.copyTextureToTexture=function(E,U,Y=null,W=null,q=0,_t=0){let Nt,Mt,Rt,Gt,jt,fe,Ft,ue,Ge,De=E.isCompressedTexture?E.mipmaps[_t]:E.image;if(Y!==null)Nt=Y.max.x-Y.min.x,Mt=Y.max.y-Y.min.y,Rt=Y.isBox3?Y.max.z-Y.min.z:1,Gt=Y.min.x,jt=Y.min.y,fe=Y.isBox3?Y.min.z:0;else{let ge=Math.pow(2,-q);Nt=Math.floor(E.width*ge),Mt=Math.floor(E.height*ge),E.isDataArrayTexture?Rt=De.depth:E.isData3DTexture?Rt=Math.floor(De.depth*ge):Rt=1,Gt=0,jt=0,fe=0}W!==null?(Ft=W.x,ue=W.y,Ge=W.z):(Ft=0,ue=0,Ge=0);let Ie=dt.convert(U.format),hn=dt.convert(U.type),Ut;U.isData3DTexture?(Qt.setTexture3D(U,0),Ut=O.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Qt.setTexture2DArray(U,0),Ut=O.TEXTURE_2D_ARRAY):(Qt.setTexture2D(U,0),Ut=O.TEXTURE_2D),pt.activeTexture(O.TEXTURE0),pt.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,U.flipY),pt.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),pt.pixelStorei(O.UNPACK_ALIGNMENT,U.unpackAlignment);let xn=pt.getParameter(O.UNPACK_ROW_LENGTH),ye=pt.getParameter(O.UNPACK_IMAGE_HEIGHT),us=pt.getParameter(O.UNPACK_SKIP_PIXELS),un=pt.getParameter(O.UNPACK_SKIP_ROWS),to=pt.getParameter(O.UNPACK_SKIP_IMAGES);pt.pixelStorei(O.UNPACK_ROW_LENGTH,De.width),pt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,De.height),pt.pixelStorei(O.UNPACK_SKIP_PIXELS,Gt),pt.pixelStorei(O.UNPACK_SKIP_ROWS,jt),pt.pixelStorei(O.UNPACK_SKIP_IMAGES,fe);let Vi=E.isDataArrayTexture||E.isData3DTexture,ds=U.isDataArrayTexture||U.isData3DTexture;if(E.isDepthTexture){let ge=$t.get(E),en=$t.get(U),Gn=$t.get(ge.__renderTarget),Fe=$t.get(en.__renderTarget);pt.bindFramebuffer(O.READ_FRAMEBUFFER,Gn.__webglFramebuffer),pt.bindFramebuffer(O.DRAW_FRAMEBUFFER,Fe.__webglFramebuffer);for(let Ke=0;Ke<Rt;Ke++)Vi&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,$t.get(E).__webglTexture,q,fe+Ke),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,$t.get(U).__webglTexture,_t,Ge+Ke)),O.blitFramebuffer(Gt,jt,Gt+Nt,jt+Mt,Ft,ue,Ft+Nt,ue+Mt,O.DEPTH_BUFFER_BIT,O.NEAREST);pt.bindFramebuffer(O.READ_FRAMEBUFFER,null),pt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(q!==0||E.isRenderTargetTexture||$t.has(E)){let ge=$t.get(E),en=$t.get(U);pt.bindFramebuffer(O.READ_FRAMEBUFFER,z),pt.bindFramebuffer(O.DRAW_FRAMEBUFFER,V);for(let Gn=0;Gn<Rt;Gn++)Vi?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ge.__webglTexture,q,fe+Gn):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ge.__webglTexture,q),ds?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,en.__webglTexture,_t,Ge+Gn):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,en.__webglTexture,_t),q!==0?O.blitFramebuffer(Gt,jt,Gt+Nt,jt+Mt,Ft,ue,Ft+Nt,ue+Mt,O.COLOR_BUFFER_BIT,O.NEAREST):ds?O.copyTexSubImage3D(Ut,_t,Ft,ue,Ge+Gn,Gt,jt,Nt,Mt):O.copyTexSubImage2D(Ut,_t,Ft,ue,Gt,jt,Nt,Mt);pt.bindFramebuffer(O.READ_FRAMEBUFFER,null),pt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else ds?E.isDataTexture||E.isData3DTexture?O.texSubImage3D(Ut,_t,Ft,ue,Ge,Nt,Mt,Rt,Ie,hn,De.data):U.isCompressedArrayTexture?O.compressedTexSubImage3D(Ut,_t,Ft,ue,Ge,De.width,De.height,Rt,Ie,De.data):O.texSubImage3D(Ut,_t,Ft,ue,Ge,Nt,Mt,Rt,Ie,hn,De):E.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,_t,Ft,ue,Nt,Mt,Ie,hn,De.data):E.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,_t,Ft,ue,De.width,De.height,Ie,De.data):O.texSubImage2D(O.TEXTURE_2D,_t,Ft,ue,Nt,Mt,Ie,hn,De);pt.pixelStorei(O.UNPACK_ROW_LENGTH,xn),pt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,ye),pt.pixelStorei(O.UNPACK_SKIP_PIXELS,us),pt.pixelStorei(O.UNPACK_SKIP_ROWS,un),pt.pixelStorei(O.UNPACK_SKIP_IMAGES,to),_t===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&O.generateMipmap(Ut),pt.unbindTexture()},this.initRenderTarget=function(E){$t.get(E).__webglFramebuffer===void 0&&Qt.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Qt.setTextureCube(E,0):E.isData3DTexture?Qt.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Qt.setTexture2DArray(E,0):Qt.setTexture2D(E,0),pt.unbindTexture()},this.resetState=function(){K=0,X=0,B=null,pt.reset(),bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=pe._getDrawingBufferColorSpace(t),e.unpackColorSpace=pe._getUnpackColorSpace()}};var ze={scrap:{n:"Aluminum scrap",d:"Skin and stringers from broken satellites."},polymer:{n:"Polymer",d:"Tank liners, brackets, cable ties. Cuts and welds easily."},foil:{n:"Foil blanket",d:"Multi-layer insulation. It stops radiated heat."},wire:{n:"Wire",d:"Harness copper, still in its sleeve."},ice:{n:"Ice",d:"Ring ice or frozen coolant. Melt it in a water processor."},iron:{n:"Nickel-iron ore",d:"Cut it from a boulder. Smelts into steel."},silica:{n:"Silicate ore",d:"Cut it from a boulder. Smelts into glass."},titanium:{n:"Titanium strut",d:"Load-bearing parts of a wreck."},lithium:{n:"Lithium cell",d:"It still holds a charge."},chip:{n:"Avionics board",d:"Radiation-hard electronics from a wreck."},alloy:{n:"Aluminum ingot",d:"Clean metal from the furnace."},steel:{n:"Steel plate",d:"Heavy, strong, magnetic."},glass:{n:"Glass",d:"Fused silica for windows and lenses."},seedp:{n:"Potato eyes",d:"Plant them in a hydroponic rack."},seedl:{n:"Lettuce seeds",d:"Plant them in a hydroponic rack. Grows fast."},potato:{n:"Potato",d:"Edible raw. Better cooked.",food:12,water:2},lettuce:{n:"Lettuce",d:"Crisp and mostly water.",food:14,water:10},ration:{n:"Ration bar",d:"Dense and dry.",food:32,water:-4},meal:{n:"Hot meal",d:"Potatoes and greens. It also warms you.",food:60,water:12,warm:25},pouch:{n:"Water pouch",d:"Half a liter to drink anywhere.",food:0,water:42},patch:{n:"Hull patch",d:"Seals one puncture. Aim at a leak and hold."},n2:{n:"Gas bottle",d:"Nitrogen and oxygen. Vent it to raise cabin pressure.",use:"vent"}},ka=Object.keys(ze),fu={grapple:{n:"Grapple",d:"Fires a magnetic claw on a line."},welder:{n:"Constructor",d:"Builds, repairs, and takes apart."},cutter:{n:"Plasma cutter",d:"Cuts wrecks and boulders."}},pu=[{id:"cutter",tool:"cutter",cost:{scrap:4,wire:3,polymer:2},t:2},{id:"patch",out:{patch:2},cost:{foil:1,polymer:1,scrap:1},t:1},{id:"pouch",out:{pouch:1},cost:{polymer:1},liters:.5,t:.8},{id:"prop",n:"Propellant",d:"Ice packed into the thruster tank, 10 kg at a time.",icon:"ice",cost:{ice:2},prop:10,t:1},{id:"n2",out:{n2:1},cost:{alloy:1,ice:2},need:["alloy"],t:2},{id:"tank2",up:"tank2",n:"Large oxygen tank",d:"Your suit holds twice the oxygen.",icon:"n2",cost:{alloy:3,polymer:4,wire:2},need:["alloy"],t:3},{id:"grap2",up:"grap2",n:"Long-line grapple",d:"More range and a faster winch.",icon:"grapple",cost:{steel:2,wire:5,alloy:2},need:["steel"],t:3},{id:"jet2",up:"jet2",n:"High-thrust jets",d:"Your suit moves faster and uses less gas.",icon:"titanium",cost:{titanium:3,chip:1,alloy:2},need:["titanium","chip"],t:3},{id:"cut2",up:"cut2",n:"Focused cutter tip",d:"Cuts twice as fast.",icon:"cutter",cost:{titanium:2,glass:1,lithium:1},need:["titanium","glass"],t:3}],Te={module:{kind:"cell",g:"Structure",n:"Module",d:"A pressurized room. It joins the rooms next to it.",cost:{scrap:6,polymer:4,foil:3}},truss:{kind:"cell",g:"Structure",n:"Truss",d:"Open frame. Mount outside equipment on it.",cost:{scrap:4}},airlock:{kind:"cell",g:"Structure",n:"Airlock",d:"A second way in and out.",cost:{alloy:4,polymer:4,wire:3},need:["alloy"]},window:{kind:"face",g:"Structure",n:"Window",d:"Replaces a clear wall. It lets sunlight and heat in.",cost:{glass:3,alloy:1},need:["glass"]},shield:{kind:"face",g:"Structure",n:"Debris shield",d:"A spaced plate outside the hull. It stops most small hits.",cost:{alloy:1,foil:2},need:["alloy"]},solar:{kind:"ext",g:"Power",n:"Solar wing",d:"Up to 3 kW in sunlight. It turns on one axis, so mount it across the path of the Sun.",cost:{foil:4,wire:4,scrap:4},reach:2,max:3},battery:{kind:"rack",g:"Power",n:"Battery",d:"Stores 1.5 kWh for the dark side.",cost:{lithium:2,wire:3,scrap:2},need:["lithium"]},rtg:{kind:"ext",g:"Power",n:"Isotope generator",d:"1.8 kW, day and night. It also makes heat.",cost:{steel:5,titanium:4,chip:2,lithium:2},need:["steel","titanium","chip","lithium"],reach:1},water:{kind:"rack",g:"Water and air",n:"Water processor",d:"Melts ice into drinking water.",cost:{scrap:4,polymer:4,wire:2},load:.7},o2gen:{kind:"rack",g:"Water and air",n:"Oxygen generator",d:"Splits water into oxygen.",cost:{scrap:4,wire:4,polymer:3},load:.9},scrubber:{kind:"rack",g:"Water and air",n:"CO\u2082 scrubber",d:"Removes the carbon dioxide you breathe out.",cost:{foil:4,polymer:4,wire:3},load:.4},recycler:{kind:"rack",g:"Water and air",n:"Water recycler",d:"Recovers water from the cabin air.",cost:{steel:2,polymer:6,chip:1},need:["steel","chip"],load:.5},sabatier:{kind:"rack",g:"Water and air",n:"Sabatier reactor",d:"Turns carbon dioxide into water.",cost:{titanium:3,steel:2,chip:1},need:["titanium","steel","chip"],load:.6},tank:{kind:"ext",g:"Water and air",n:"Storage tank",d:"Holds 40 L more water and 60 kg more propellant.",cost:{steel:3,alloy:2},need:["steel"],reach:1},radiator:{kind:"ext",g:"Heat",n:"Radiator",d:"Sheds up to 2.2 kW of heat into space.",cost:{scrap:4,foil:4,wire:1},reach:1},heater:{kind:"rack",g:"Heat",n:"Heater",d:"Turns on when the cabin is below 19 \xB0C.",cost:{scrap:2,wire:4},load:1.6},hydro:{kind:"rack",g:"Food",n:"Hydroponic rack",d:"Grows food and turns CO\u2082 into oxygen.",cost:{polymer:5,scrap:3,wire:3},load:.5},galley:{kind:"rack",g:"Food",n:"Galley",d:"Cooks hot meals.",cost:{scrap:4,wire:3,polymer:2},load:.8},bunk:{kind:"rack",g:"Food",n:"Bunk",d:"Sleep to pass time and heal.",cost:{foil:4,polymer:3}},research:{kind:"rack",g:"Work",n:"Research bench",d:"Take an item apart to learn what it can make.",cost:{scrap:4,wire:3,polymer:2},load:.2},furnace:{kind:"rack",g:"Work",n:"Induction furnace",d:"Smelts scrap and ore. It makes a lot of heat.",cost:{scrap:7,wire:5,foil:3},load:2.4},locker:{kind:"rack",g:"Work",n:"Locker",d:"Stores items. You keep them if you die.",cost:{scrap:4,polymer:2}},net:{kind:"ext",g:"Work",n:"Capture net",d:"Catches debris that drifts into it. Face it into the stream.",cost:{polymer:6,wire:4,scrap:4},reach:1},nav:{kind:"rack",g:"Orbit",n:"Navigation console",d:"Shows contacts. Fly to one, or raise your orbit.",cost:{chip:2,wire:4,alloy:2},need:["chip","alloy"],load:.3},thruster:{kind:"ext",g:"Orbit",n:"Thruster",d:"Pushes the station. More thrusters waste less propellant.",cost:{steel:3,titanium:2,chip:1},need:["steel","titanium","chip"],reach:1},dish:{kind:"ext",g:"Orbit",n:"Radar dish",d:"Finds more contacts and gives an earlier debris warning.",cost:{alloy:3,chip:1,wire:4},need:["chip","alloy"],reach:1,load:.3},laser:{kind:"ext",g:"Orbit",n:"Laser broom",d:"Burns debris off course before it hits.",cost:{titanium:3,lithium:3,chip:3,glass:2},need:["titanium","lithium","chip","glass"],reach:1,load:.4}},Zf=["Structure","Power","Water and air","Heat","Food","Work","Orbit"],Lr={furnace:[{in:{scrap:2},out:{alloy:1},t:14},{in:{iron:2},out:{steel:1},t:18},{in:{silica:2},out:{glass:1},t:18}],galley:[{in:{potato:2},out:{meal:1},t:14,liters:.3},{in:{potato:1,lettuce:1},out:{meal:1},t:14,liters:.2}]},Dr={seedp:{n:"Potatoes",t:300,out:{potato:4},seed:1},seedl:{n:"Lettuce",t:190,out:{lettuce:3},seed:1}},Jf=["alloy","glass","steel","lithium","chip","titanium"],Kf=[[30,"scrap",1],[24,"polymer",1],[17,"foil",1],[15,"wire",1],[15,"ice",1],[9,"can",1]],jf=[[5,{ration:2}],[4,{seedp:2}],[4,{seedl:2}],[3,{n2:1,patch:1}],[4,{scrap:3,wire:2}],[3,{lithium:1}],[2,{chip:1}],[4,{polymer:3,foil:2}],[2,{pouch:2}]],Qf=[[5,{lithium:2}],[5,{chip:2}],[4,{ration:3,seedp:1}],[3,{titanium:2,chip:1}],[3,{alloy:3}],[2,{n2:2,patch:2}],[2,{seedl:2,lithium:1}]],yi={module:{n:"Dead module",d:"Crates, titanium, avionics",r:5},sat:{n:"Relay satellite",d:"Lithium, avionics, wire",r:4},rock:{n:"Boulder",d:"Nickel-iron, silicates, ice",r:7}},Nr=[{id:"catch",t:"Catch 3 pieces of debris",h:"Aim the grapple at debris. Click to fire, then hold to reel in. Go out through the airlock first.",n:3},{id:"module",t:"Build a module",h:"Select the constructor (2). Press B to choose Module, then aim at any wall.",n:1},{id:"water",t:"Build a water processor",h:"Mount it on a clear wall inside. Press R to turn it.",n:1},{id:"melt",t:"Load ice into the processor",h:"Look at the processor and press F. Press E to drink.",n:1},{id:"o2gen",t:"Build an oxygen generator",h:"It turns water into air. Without it, the cabin air runs out.",n:1},{id:"radiator",t:"Mount a radiator outside",h:"Equipment makes heat, and vacuum does not carry it away. Mount it on a truss or a hull.",n:1},{id:"hydro",t:"Grow food",h:"Build a hydroponic rack. Seeds are in the canisters that drift past.",n:1},{id:"net",t:"Mount a capture net",h:"Put it on the front of the station, where the stream comes from.",n:1},{id:"research",t:"Study an item",h:"Build a research bench and a furnace. Study an aluminum ingot first.",n:1},{id:"cutter",t:"Cut material from a wreck",h:"Craft a plasma cutter. Wrecks drift past the station from time to time.",n:1},{id:"nav",t:"Fly to a contact",h:"Study avionics boards, then build a navigation console. Pack ice into propellant.",n:1},{id:"high",t:"Raise the orbit to 600 km",h:"Above 600 km the air is too thin to pull the station down.",n:1}];var os=(s,t=Math.random())=>{let e=0;for(let n of s)e+=n[0];t*=e;for(let n of s)if((t-=n[0])<=0)return n;return s[0]},Ur={giant:{n:"Ringed giant",d:"Low orbit under the rings. Ring ice falls past the station, so water is common. The cold is stronger here.",ice:1.9,cold:1.15,drag:.85,giant:1},earth:{n:"Earth",d:"A broken satellite belt. There is more metal and less ice, and the air drags the station down faster.",ice:.8,cold:1,drag:1.25}};function mu(s,t=!1){let e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new me;l.morphTargetsRelative=o;let c=0;for(let h=0;h<s.length;++h){let u=s[h],d=0,f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==s[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0,u=[];for(let d=0;d<s.length;++d){let f=s[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=tp(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let x=0;x<a[h].length;++x)f.push(a[h][x][d]);let p=tp(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function tp(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){let h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?ln:h.gpuType;if(i===-1&&(i=u),i!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let a=new t(r),o=new je(a,e,n),l=0;for(let c=0;c<s.length;++c){let h=s[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<e;p++){let x=h.getComponent(d,p);o.setComponent(d+u,p,x)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}var ip=new Float64Array(1),ep=new Int32Array(ip.buffer);function za(s,t=1e-4){t=Math.max(t,Number.EPSILON);let e=s.getIndex(),n=Object.values(s.attributes),i=0;for(let b of n)i+=b.itemSize;let r=n.length>0?n[0].count:0,a=e?e.count:r,o=t*.5,l=Math.pow(10,Math.log10(1/t)),c=o*l,h=new Float64Array(r*i),u=0;for(let b of n){let y=b.itemSize;for(let S=0;S<r;S++)for(let C=0;C<y;C++){let A=Math.trunc(b.getComponent(S,C)*l+c)+0;h[S*i+u+C]=A===A?A:.5}u+=y}let d=1;for(;d<r*2;)d<<=1;let f=d-1,p=new Uint32Array(d).fill(4294967295),x=new Uint32Array(r).fill(4294967295),g=new Uint32Array(r),m=new Uint32Array(a),v=0;for(let b=0;b<a;b++){let y=e?e.getX(b):b,S=x[y];if(S===4294967295){let C=y*i,A=-2128831035;for(let k=0;k<i;k++)ip[0]=h[C+k],A^=ep[0]^ep[1],A=Math.imul(A,2654435761),A^=A>>>16;A=Math.imul(A,2246822507),A^=A>>>13,A=Math.imul(A,3266489909),A^=A>>>16;let D=A&f;for(;;){let k=p[D];if(k===4294967295){g[v]=y,S=v++,p[D]=y;break}let N=k*i,z=!0;for(let V=0;V<i;V++)if(h[N+V]!==h[C+V]){z=!1;break}if(z){S=x[k];break}D=D+1&f}x[y]=S}m[b]=S}let M=g.subarray(0,v),_=new Map,w=s.clone();for(let b in s.attributes)w.setAttribute(b,np(s.attributes[b],M,_));for(let b in s.morphAttributes)w.morphAttributes[b]=s.morphAttributes[b].map(y=>np(y,M,_));return w.setIndex(v>65535?new bs(m.buffer,1):new Ms(m,1)),w}function np(s,t,e=new Map){let n=s.isInterleavedBufferAttribute,i=n?s.data:s,r=n?i.stride:s.itemSize,a=n?e.get(i):void 0;if(a===void 0){let l=new i.array.constructor(t.length*r);for(let c=0;c<t.length;c++)for(let h=0;h<r;h++)l[c*r+h]=i.array[t[c]*r+h];a=n?new i.constructor(l,r,i.meshPerAttribute):new s.constructor(l,s.itemSize,s.normalized,s.meshPerAttribute),a.setUsage(i.usage),n&&e.set(i,a)}let o=n?new s.constructor(a,s.itemSize,s.offset,s.normalized):a;return o.name=s.name,n||(o.gpuType=s.gpuType),o}var ot=(s=0,t=0,e=0)=>new L(s,t,e);function F(s,t,e,n=.012){n=Math.min(n,s/2.01,t/2.01,e/2.01);let i=[s/2,t/2,e/2],r=[],a=[],o=[],l=[];for(let h=0;h<3;h++)for(let u of[1,-1]){let d=(h+1)%3,f=(h+2)%3,p=r.length/3;for(let x=0;x<4;x++)for(let g=0;g<4;g++){let m=[0,0,0],v=[0,0,0],M=x<2?-1:1,_=g<2?-1:1,w=x===0||x===3,b=g===0||g===3;v[h]=u,w&&(v[d]=M),b&&(v[f]=_);let y=Math.hypot(...v);v[0]/=y,v[1]/=y,v[2]/=y,m[h]=u*(i[h]-n)+v[h]*n,m[d]=M*(i[d]-n)+v[d]*n,m[f]=_*(i[f]-n)+v[f]*n,r.push(...m),a.push(...v),o.push(0,0)}for(let x=0;x<3;x++)for(let g=0;g<3;g++){let m=p+x*4+g,v=u>0?[m,m+4,m+1,m+1,m+4,m+5]:[m,m+1,m+4,m+1,m+5,m+4];l.push(...v)}}let c=new me;return c.setAttribute("position",new Vt(r,3)),c.setAttribute("normal",new Vt(a,3)),c.setAttribute("uv",new Vt(o,2)),c.setIndex(l),c}var Ha=(s,t,e)=>{let n=s.attributes.uv;for(let i=0;i<n.count;i++)n.setXY(i,n.getX(i)*t,n.getY(i)*e);return s.userData.own=1,s};function Fr(s,t=20){let e=[];for(let a=0;a<s.length;a++)e.push(new it(Math.max(s[a][0],1e-4),s[a][1]));let n=0;for(let a of s)n=Math.max(n,a[0]);let i=[];for(let a=0;a<e.length-1;a++){if(e[a].distanceTo(e[a+1])<1e-5)continue;let o=new Es([e[a],e[a+1]],t);i.push(o)}let r=mu(i);return Ha(r,Math.PI*2*n,.3)}function Z(s,t,e,n=18,i=.006){return i=Math.min(i,e/3,Math.max(s,t)/2),Fr([[0,-e/2],[Math.max(t-i,0),-e/2],[t,-e/2+i],[s,e/2-i],[Math.max(s-i,0),e/2],[0,e/2]],n)}var Se=(s,t=.015,e=6,n=0)=>{let i=new mr(s.map(a=>ot(...a)),!1,"catmullrom",.3),r=i.getLength();return Ha(new _a(i,n||Math.max(4,Math.min(48,r/.06|0)),t,e),r,t*6)},_e=(s,t,e=28,n=8,i=Math.PI*2)=>Ha(new ya(s,t,n,e,i),s*6,t*6),gn=(s,t=18,e=12)=>Ha(new As(s,t,e),s*6,s*3),Os=(s,t,e=10)=>Ha(new oa(s,t,4,e),s*6,t+s),_i=(s,t,e=0)=>Array.from({length:s},(n,i)=>new it(Math.cos(i/s*6.28318531+e)*t,Math.sin(i/s*6.28318531+e)*t));function Ee(s,t=[],e=.05,n=.01,i=1){let r=new gr(s);for(let l of t)r.holes.push(new ws(l));let a=new va(r,{depth:Math.max(e-n*2,.001),bevelEnabled:n>0,bevelSize:n,bevelThickness:n,bevelOffset:-n,bevelSegments:i,curveSegments:10});return a.translate(0,0,n-e/2),a.clearGroups(),za(a,1e-4)}var Le=(s,t,e=0)=>e?[[-s/2+e,-t/2],[s/2-e,-t/2],[s/2,-t/2+e],[s/2,t/2-e],[s/2-e,t/2],[-s/2+e,t/2],[-s/2,t/2-e],[-s/2,-t/2+e]].map(n=>new it(...n)):[[-s/2,-t/2],[s/2,-t/2],[s/2,t/2],[-s/2,t/2]].map(n=>new it(...n));function Bs(s,t,e){let n=new Jn(s,t);if(e){let i=n.attributes.uv;for(let r=0;r<4;r++)i.setXY(r,e[0]+i.getX(r)*e[2],e[1]+i.getY(r)*e[3])}return n.userData.own=1,n}function V1(s){let t=s.attributes.position,e=s.attributes.normal,n=s.attributes.uv;for(let i=0;i<t.count;i++){let r=Math.abs(e.getX(i)),a=Math.abs(e.getY(i)),o=Math.abs(e.getZ(i));r>=a&&r>=o?n.setXY(i,t.getZ(i),t.getY(i)):a>=o?n.setXY(i,t.getX(i),t.getZ(i)):n.setXY(i,t.getX(i),t.getY(i))}}var sp=new qt,G1=new rn,W1=new Mn,dc=new kt,ee=class{constructor(){this.parts={},this.st=[new qt]}at(t,e,n,i=0,r=0,a=0,o){return this.st.push(this.st.at(-1).clone().multiply(new qt().compose(ot(t,e,n),new rn().setFromEuler(new Mn(i,r,a)),ot(1,1,1)))),o(this),this.st.pop(),this}add(t,e,n=0,i=0,r=0,a=16777215,o=0,l=0,c=0,h=1,u=h,d=h){e.index||(e=za(e)),sp.compose(ot(n,i,r),G1.setFromEuler(W1.set(o,l,c)),ot(h,u,d)).premultiply(this.st.at(-1));let f=e.userData.own;e.applyMatrix4(sp),f||V1(e);let p=e.attributes.position.count,x=new Float32Array(p*3);dc.set(a);for(let g=0;g<p;g++)x[g*3]=dc.r,x[g*3+1]=dc.g,x[g*3+2]=dc.b;e.setAttribute("color",new je(x,3));for(let g in e.attributes)["position","normal","uv","color"].includes(g)||e.deleteAttribute(g);return e.morphAttributes={},(this.parts[t]||=[]).push(e),this}geos(){let t={};for(let e in this.parts)t[e]=mu(this.parts[e]);return t}mesh(t,e=!0){let n=new Be,i=this.geos();for(let r in i){let a=new xe(i[r],t[r]),o=r==="glass"||r==="decal"||r==="glow"||r==="lamp";a.castShadow=e&&!o,a.receiveShadow=!o,a.name=r,n.add(a)}return n}},Mi=(s,t,e)=>{for(let n=0;n<s;n++)e((n-(s-1)/2)*t,n)};var ls=s=>()=>{s|=0,s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296};function ap(s,t,e){let n=ls(e),i=new Float32Array(t*t);for(let l=0;l<i.length;l++)i[l]=n();let r=new Float32Array(s*s),a=new Int32Array(s),o=new Float32Array(s);for(let l=0;l<s;l++){let c=l/s*t;a[l]=c|0;let h=c-a[l];o[l]=h*h*(3-2*h)}for(let l=0;l<s;l++){let c=a[l]*t,h=(a[l]+1)%t*t,u=o[l];for(let d=0;d<s;d++){let f=a[d],p=(f+1)%t,x=o[d],g=i[c+f],m=i[c+p],v=i[h+f],M=i[h+p];r[l*s+d]=g+(m-g)*x+(v-g+(g-m-v+M)*x)*u}}return r}function gu(s,t,e,n){let i=new Float32Array(s*s),r=.5;for(let a=0;a<e&&t<<a<s;a++){let o=ap(s,t<<a,n+a*13);for(let l=0;l<i.length;l++)i[l]+=o[l]*r;r*=.5}return i}var pc=(s,t,e)=>(s.wrapS=s.wrapT=ui,s.repeat.set(t,t),s.anisotropy=8,s.generateMipmaps=!0,s.minFilter=Kn,s.magFilter=We,e&&(s.colorSpace=nn),s.needsUpdate=!0,s);function Va(s,t,e,n){let i=new Uint8Array(t*t*4);for(let r=0;r<t;r++)for(let a=0;a<t;a++){let o=r*t+a,l=(s[r*t+(a+1)%t]-s[r*t+(a+t-1)%t])*e,c=(s[(r+1)%t*t+a]-s[(r+t-1)%t*t+a])*e,h=1/Math.hypot(l,c,1);i[o*4]=127.5-l*h*127.5,i[o*4+1]=127.5-c*h*127.5,i[o*4+2]=127.5+h*127.5,i[o*4+3]=255}return pc(new Pi(i,t,t),n)}function Or(s,t,e){let n=new Uint8Array(s*s*4);for(let i=0;i<s*s;i++){let[r,a]=e(i);n[i*4]=255,n[i*4+1]=Math.max(0,Math.min(255,r*255)),n[i*4+2]=a*255,n[i*4+3]=255}return pc(new Pi(n,s,s),t)}function fc(s,t,e){let n=new Uint8Array(s*s*4);for(let i=0;i<s*s;i++){let r=e(i);n[i*4]=r[0]*255,n[i*4+1]=r[1]*255,n[i*4+2]=r[2]*255,n[i*4+3]=255}return pc(new Pi(n,s,s),t,!0)}function rp(s,t,e,n){let i=new Float32Array(s*s),r=ls(e);for(let a=0;a<t;a++){let o=r()*s,l=r()*s,c=r()*6.28,h=r()*n,u=.3+r()*.7;for(let d=0;d<h;d++)i[(l|0)%s*s+(o|0)%s]=u,o=(o+Math.cos(c)+s)%s,l=(l+Math.sin(c)+s)%s}return i}var vu={};function q1(){let s=document.createElement("canvas");s.width=2048,s.height=1024;let t=s.getContext("2d"),e=0,n=0,i=(l,c,h,u)=>{e+c>2048&&(e=0,n+=132),t.save(),t.translate(e,n),t.beginPath(),t.rect(0,0,c,h),t.clip(),u(c,h),t.restore(),vu[l]=[(e+1)/2048,1-(n+h-1)/1024,(c-2)/2048,(h-2)/1024,c/h],e+=c+4},r='B612, "Helvetica Neue", Arial, sans-serif',a=(l,c,h=64,u="#20242a",d=700,f)=>{t.font=`${d} ${h}px ${r}`;let p=Math.ceil(t.measureText(c).width)+24;i(l,p,h*1.3|0,(x,g)=>{f&&(t.fillStyle=f,t.fillRect(0,0,x,g)),t.fillStyle=u,t.font=`${d} ${h}px ${r}`,t.textBaseline="middle",t.fillText(c,12,g*.53)})};a("perigee","PERIGEE",96,"#1d2430"),a("hatch","HATCH",72,"#e9e2d0"),a("o2","O\u2082",90,"#1d2430"),a("h2o","H\u2082O",90,"#1d2430"),a("caution","CAUTION HOT",60,"#16181b",700,"#f0b323"),a("noStep","NO STEP",60,"#a8281e"),a("hand","EVA HANDHOLD",48,"#30363e"),a("fwd","FWD",96,"#1d2430"),a("volt","120 V DC",60,"#16181b",700,"#f0b323"),a("vac","VACUUM BEYOND THIS HATCH",48,"#f4efe2",700,"#a8281e"),a("rack","RACK LATCH",40,"#50565e"),a("pn","PN 74-2210  SN 0083",32,"#565c64",400),a("pn2","PN 31-0967  LOT 12",32,"#565c64",400),a("lift","LIFT HERE",44,"#30363e"),i("hazard",512,64,(l,c)=>{t.fillStyle="#f0b323",t.fillRect(0,0,l,c),t.fillStyle="#16181b";for(let h=-64;h<l;h+=64)t.beginPath(),t.moveTo(h,c),t.lineTo(h+32,c),t.lineTo(h+96,0),t.lineTo(h+64,0),t.fill()}),i("bar",200,100,(l,c)=>{t.fillStyle="#eceae2",t.fillRect(0,0,l,c),t.fillStyle="#16181b";let h=ls(4);for(let u=14;u<l-14;){let d=2+h()*6;t.fillRect(u,12,d,58),u+=d+2+h()*6}t.font=`400 18px ${r}`,t.fillText("4 071 226",14,90)}),i("arrow",128,128,(l,c)=>{t.strokeStyle=t.fillStyle="#1d2430",t.lineWidth=16,t.beginPath(),t.moveTo(64,118),t.lineTo(64,40),t.stroke(),t.beginPath(),t.moveTo(64,6),t.lineTo(104,58),t.lineTo(24,58),t.fill()}),i("target",128,128,(l,c)=>{t.fillStyle="#eceae2",t.beginPath(),t.arc(64,64,62,0,7),t.fill(),t.fillStyle="#16181b",t.beginPath(),t.moveTo(64,64),t.arc(64,64,54,0,1.571),t.fill(),t.beginPath(),t.moveTo(64,64),t.arc(64,64,54,3.1416,4.712),t.fill()}),i("tri",128,128,(l,c)=>{t.fillStyle="#f0b323",t.strokeStyle="#16181b",t.lineWidth=8,t.beginPath(),t.moveTo(64,10),t.lineTo(120,112),t.lineTo(8,112),t.closePath(),t.fill(),t.stroke(),t.fillStyle="#16181b",t.fillRect(58,44,12,36),t.fillRect(58,88,12,12)});let o=new Zi(s);return o.colorSpace=nn,o.anisotropy=8,o}var Je={bMin:{value:new L(9e9,9e9,9e9)},bMax:{value:new L(9e9,9e9,9e9)},bP:{value:1},bAx:{value:new L(0,1,0)},bCol:{value:new kt(1.6,4.2,9)}},xu=s=>(s.onBeforeCompile=t=>{Object.assign(t.uniforms,{uBMin:Je.bMin,uBMax:Je.bMax,uBP:Je.bP,uBAx:Je.bAx,uBCol:Je.bCol}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWp;`).replace("#include <project_vertex>",`#include <project_vertex>
{ vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vWp=(modelMatrix*q).xyz; }`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWp; uniform vec3 uBMin,uBMax,uBAx,uBCol; uniform float uBP;`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
      float bG=0.; if(uBP<1.&&all(greaterThan(vWp,uBMin))&&all(lessThan(vWp,uBMax))){ vec3 q=(vWp-uBMin)/(uBMax-uBMin); float h=dot(q,abs(uBAx)); h=dot(uBAx,vec3(1.))<0.?1.-h:h;
        float j=fract(sin(dot(floor(vWp*22.),vec3(12.9,78.2,37.7)))*43758.5)*.09; float f=uBP*1.3-.05-h-j; if(f<0.) discard; bG=exp(-f*26.)+.18*exp(-f*5.); }`).replace("#include <opaque_fragment>",`outgoingLight+=uBCol*bG;
#include <opaque_fragment>`)},s.customProgramCacheKey=()=>"sweep",s);function op(){let t=gu(512,3,4,1),e=gu(512,12,4,2),n=ap(512,256,3),i=rp(512,260,5,120),r=rp(512,40,9,300),a=new Float32Array(512*512);for(let B=0;B<a.length;B++)a[B]=e[B]*.25+n[B]*.1-i[B]*.22;let o=Va(a,512,1.1,.7),l=Or(512,.7,B=>[.36+t[B]*.22+e[B]*.16+i[B]*.16,0]),c=fc(512,.7,B=>{let H=.93+t[B]*.07-Math.max(0,e[B]-.62)*.16-r[B]*.1;return[H,H*.995,H*.985]}),h=new Float32Array(512*512);{let B=ls(8),H=new Float32Array(512);for(let J=0;J<512;J++)H[J]=B();for(let J=0;J<512;J++)for(let lt=0;lt<512;lt++)h[J*512+lt]=H[J]*.6+H[(J+1)%512]*.4+n[J*512+lt]*.12-i[J*512+lt]*.7}let u=Va(h,512,.42,1.6),d=Or(512,1.6,B=>[.24+h[B]*.12+t[B]*.2+e[B]*.1,1]),f=fc(512,1.6,B=>{let H=.86+h[B]*.1-Math.max(0,e[B]-.55)*.5;return[H,H,H]}),p=new Float32Array(512*512);for(let B=0;B<512;B++)for(let H=0;H<512;H++){let J=Math.sin(H/512*Math.PI*2*64),lt=Math.sin(B/512*Math.PI*2*64);p[B*512+H]=((H>>2)+(B>>2)&1?J*J:lt*lt)*.5+e[B*512+H]*1.6}let x=Va(p,512,1,2.2),g=Or(512,2.2,B=>[.82+e[B]*.16,0]),m=fc(512,1.1,B=>{let H=.88+t[B]*.1-p[B]*.03;return[H,H,H]}),v=1024,M=new Float32Array(v*v);{let B=ls(21);for(let[H,J]of[[70,1],[420,.34]]){let lt=Array.from({length:H},()=>[B()*v,B()*v,(B()-.5)*2,(B()-.5)*2,B()]),ht=Math.max(3,Math.sqrt(H)/1.6|0),Dt=v/ht,$=Array.from({length:ht*ht},()=>[]);for(let ut of lt)$[(ut[1]/Dt|0)*ht+(ut[0]/Dt|0)].push(ut);for(let ut=0;ut<v;ut++)for(let Tt=0;Tt<v;Tt++){let zt=1e9,gt=null,Ht=0,we=0,Wt=Tt/Dt|0,ie=ut/Dt|0;for(let le=-1;le<2;le++)for(let nt=-1;nt<2;nt++)for(let ft of $[(ie+le+ht)%ht*ht+(Wt+nt+ht)%ht]){let ct=Tt-ft[0],At=ut-ft[1];ct>v/2&&(ct-=v),ct<-v/2&&(ct+=v),At>v/2&&(At-=v),At<-v/2&&(At+=v);let xt=ct*ct+At*At;xt<zt&&(zt=xt,gt=ft,Ht=ct,we=At)}gt&&(M[ut*v+Tt]+=((Ht*gt[2]+we*gt[3])/Dt*.9+gt[4]*.5)*J)}}}let _=Va(M,v,3.6,.8),w=Or(512,.8,B=>[.16+e[B]*.2,1]),b=document.createElement("canvas");b.width=b.height=512;{let B=b.getContext("2d");B.fillStyle="#8d8778",B.fillRect(0,0,512,512);let H=ls(3);for(let J=0;J<4;J++)for(let lt=0;lt<4;lt++){let ht=lt*128+3,Dt=J*128+3,$=122,ut=9+H()*7;B.fillStyle=`hsl(${222+H()*14},58%,${ut}%)`,B.beginPath(),B.moveTo(ht+14,Dt),B.lineTo(ht+$-14,Dt),B.lineTo(ht+$,Dt+14),B.lineTo(ht+$,Dt+$-14),B.lineTo(ht+$-14,Dt+$),B.lineTo(ht+14,Dt+$),B.lineTo(ht,Dt+$-14),B.lineTo(ht,Dt+14),B.fill(),B.fillStyle="rgba(190,200,215,.5)";for(let Tt=1;Tt<12;Tt++)B.fillRect(ht,Dt+Tt*$/12,$,.8);B.fillStyle="rgba(215,220,228,.8)",B.fillRect(ht+$*.33,Dt,2.4,$),B.fillRect(ht+$*.66,Dt,2.4,$)}}let y=pc(new Zi(b),2.2,!0),S=Or(512,1,B=>[.2+e[B]*.12,.35]),C=q1(),A=gu(512,5,7,31),D=new Float32Array(512*512);for(let B=0;B<D.length;B++)D[B]=A[B]*5-Math.pow(Math.max(0,e[B]-.45),1)*3+n[B]*.25;let k=Va(D,512,1.6,.42),N=Or(512,.42,B=>[.86+e[B]*.14,0]),z=fc(512,.42,B=>{let H=.35+A[B]*.65;return[H,H*.97,H*.93]}),V=(B,H=!0)=>{let J=new ji({vertexColors:!0,...B});return H?xu(J):J},K=()=>({paint:V({map:c,normalMap:o,normalScale:new it(.45,.45),roughnessMap:l,roughness:1,metalness:0}),metal:V({map:f,normalMap:u,normalScale:new it(.5,.5),roughnessMap:d,metalnessMap:d,roughness:1,metalness:1}),cloth:V({map:m,normalMap:x,normalScale:new it(.8,.8),roughnessMap:g,roughness:1,metalness:0}),rubber:V({normalMap:o,normalScale:new it(.6,.6),roughness:.62,metalness:0}),foil:V({normalMap:_,normalScale:new it(1.15,1.15),roughnessMap:w,metalnessMap:w,roughness:1,metalness:1}),solar:V({map:y,roughnessMap:S,metalnessMap:S,roughness:1,metalness:1,side:Xe}),rock:V({map:z,normalMap:k,normalScale:new it(1.5,1.5),roughnessMap:N,roughness:1,metalness:0}),leaf:V({roughness:.55,metalness:0,side:Xe}),ice:V({normalMap:_,normalScale:new it(.35,.35),roughness:.18,metalness:0,emissive:662054,emissiveIntensity:.25}),glass:V({color:1053722,roughness:.03,metalness:0,transparent:!0,opacity:.06,depthWrite:!1,blending:wr,blendSrc:Tr,blendDst:Ds}),decal:V({map:C,transparent:!0,roughness:.6,metalness:0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),glow:xu(new vn({vertexColors:!0,toneMapped:!1,color:new kt(3,3,3)})),lamp:xu(new vn({vertexColors:!0,toneMapped:!1,color:new kt(7,7,7)}))}),X=()=>{let B=K();return B.paint.color.setHex(9275005),B.cloth.color.setHex(8025196),B.metal.color.setHex(10130572),B.foil.color.setHex(10523778),B.lamp.color.setScalar(.03),B.glow.color.setScalar(.05),B};return{int:K(),ext:K(),hand:K(),wreck:X(),wreckOut:X()}}var yu=.105,mc=51.6*Math.PI/180,X1=`
precision highp float; precision highp int;
in vec3 vDir; out vec4 o;
uniform vec3 uSun; uniform mat3 uEarth, uStars; uniform sampler2D tDay, tNight, tCloud;
uniform float uT, uAlt, uNoSun, uLow, uGiant; uniform vec3 uPole;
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
      c+=mix(vec3(1),t,.7)*m*exp(-a*a*(k==0?60.:26.)); } }
  vec3 g=normalize(vec3(.35,.8,.48)); float b=dot(d,g), w=exp(-b*b*22.);
  if(w>.02){ float f=fbm(d*5.), f2=fbm(d*13.+3.); float dust=smoothstep(.42,.66,fbm(d*7.+9.))*exp(-b*b*90.);
    c+=w*(vec3(.95,.86,.78)*pow(f*f2*3.1,2.2)*.085)*(1.-dust*.85); }
  return c; }
// Ring opacity at radius r, in planet radii. Gaps and ringlets are fixed noise in one dimension.
float ringD(float r){
  if(r<1.24||r>2.36) return 0.;
  float a=n3(vec3(r*26.,1.,0.)), b=n3(vec3(r*95.,2.,0.)), c=n3(vec3(r*420.,3.,0.));
  float d=smoothstep(1.24,1.5,r)*mix(.22,.92,smoothstep(1.46,1.60,r))*(.55+.75*a)*(.72+.5*b)*(.88+.24*c);
  d*=1.-.93*smoothstep(.030,.022,abs(r-2.02)); d*=mix(1.,.62,smoothstep(2.05,2.07,r)); d*=1.-.85*smoothstep(.007,.004,abs(r-2.24)); d*=1.-.6*smoothstep(.010,.004,abs(r-1.72));
  return clamp(d*smoothstep(2.36,2.34,r),0.,.97); }
vec4 ringAt(vec3 ro, vec3 rd, float tmax){
  float dn=dot(rd,uPole); if(abs(dn)<1e-4) return vec4(0); float t=-dot(ro,uPole)/dn; if(t<0.||t>tmax) return vec4(0);
  vec3 p=ro+rd*t; float r=length(p), d=ringD(r); if(d<=0.) return vec4(0);
  float cosS=dot(uSun,uPole), side=sign(cosS)*sign(-dn), op=1.-pow(1.-d,1./max(abs(dn),.14));
  float sb=dot(p,uSun), sd=sqrt(max(dot(p,p)-sb*sb,0.)); float sh=sb<0.?smoothstep(.993,1.012,sd):1.;
  float ph=dot(rd,uSun), lit=side>0.?(.62+.5*pow(max(-ph,0.),6.)):.34*(1.-d*.8)+.9*pow(max(ph,0.),10.)*(1.-d);
  vec3 col=mix(vec3(.62,.52,.42),vec3(.93,.86,.76),n3(vec3(r*33.,9.,0.))); col=mix(col,vec3(.55,.60,.68),smoothstep(1.6,1.3,r)*.6);
  return vec4(col*vec3(1.06,1.,.92)*(lit*sh*1.75+.004),op); }
void main(){
  vec3 rd=normalize(vDir); float D=1.+uAlt; vec3 ro=vec3(0,D,0);
  float b=dot(ro,rd), c=D*D-1., disc=b*b-c;
  vec3 col=vec3(0); float sunVis=1.;
  float tca=-b, pd=sqrt(max(D*D-b*b,0.));   // closest approach to the center
  bool hit=disc>0.&&b<0.;
  vec3 sunCol=vec3(1.,.96,.9);
  if(hit){
   if(uGiant>.5){
    float t=-b-sqrt(disc); vec3 n=ro+rd*t, e=uEarth*n, v=-rd;
    vec2 uv=uvOf(e); vec2 dx=dFdx(uv), dy=dFdy(uv);
    if(abs(dx.x)>.5) dx.x-=sign(dx.x); if(abs(dy.x)>.5) dy.x-=sign(dy.x);
    float mu=dot(n,uSun), day=smoothstep(-.10,.14,mu);
    vec3 q=e*vec3(210.,360.,210.); float d1=uLow>.5?.5:fbm(q), d2=uLow>.5?.5:fbm(q*3.7+d1*2.);
    vec2 wu=uv+vec2(d1-.5,(d2-.5)*.35)*.0016; vec4 T=samp(tDay,wu,dx,dy);
    vec3 so=uEarth*normalize(n+(uSun-n*mu)*.0032/max(mu+.14,.14)); float hs=samp(tDay,uvOf(so)+vec2(d1-.5,(d2-.5)*.35)*.0016,dx,dy).a;
    float h=T.a+(d2-.5)*.20+(d1-.5)*.16, rel=clamp((h-hs-(d1-.5)*.1)*2.6,-.55,.6);
    vec3 alb=T.rgb*T.rgb; alb*=mix(.72,1.26,smoothstep(.2,.8,d1*.5+d2*.5));
    vec3 warm=mix(vec3(1.,.40,.16),vec3(1.,.97,.93),smoothstep(-.02,.32,mu));
    float rs=0.; { float sn=dot(uSun,uPole), k=-dot(n,uPole)/sn; if(k>0.) rs=ringD(length(n+uSun*k)); }
    vec3 g=alb*warm*(max(mu,0.)*1.12+day*.06)*(1.+rel)*(1.-rs*.86);
    // storms on the dark side
    vec3 cell=floor(e*26.); vec3 r3=h33(cell+floor(uT*.7)*3.1); float tw=fract(uT*.7);
    float fl=step(.988,r3.x)*exp(-tw*7.)*(.6+.4*sin(tw*70.)); vec3 lp=normalize((cell+.4+.2*r3.yzx)/26.);
    float ld=length(e-lp), lw=max(0.,1.-ld*ld*4200.); fl*=lw*lw; g+=fl*(1.-day)*(vec3(.55,.62,1.)*exp(-ld*150.)*1.6+vec3(.5,.45,.9)*exp(-ld*48.)*.3)*(.4+h*1.4);
    g+=alb*vec3(.0032,.0036,.005)*(1.-day);
    float cosv=max(dot(n,v),0.), hz=1.-exp(-.07/(cosv+.07));
    vec3 hc=mix(vec3(.80,.30,.12),vec3(.60,.66,.74),smoothstep(-.05,.28,mu))*smoothstep(-.17,.22,mu);
    float mie=pow(max(dot(rd,uSun),0.),8.);
    col=mix(g,hc*.95+mie*day*.4,hz);
    vec4 R=ringAt(ro,rd,t); col=mix(col,R.rgb,R.a);
   } else {
    float t=-b-sqrt(disc); vec3 n=ro+rd*t; vec3 e=uEarth*n;
    vec2 uv=uvOf(e); vec2 dx=dFdx(uv), dy=dFdy(uv);
    if(abs(dx.x)>.5) dx.x-=sign(dx.x); if(abs(dy.x)>.5) dy.x-=sign(dy.x);
    float mu=dot(n,uSun), day=smoothstep(-.09,.16,mu);
    vec3 alb=samp(tDay,uv,dx,dy).rgb; alb*=alb;
    float ocean=smoothstep(.02,.09,alb.b-alb.r*1.05)*smoothstep(.5,.2,alb.r);
    float det=uLow>.5?.5:fbm(e*230.); float det2=uLow>.5?.5:fbm(e*900.);
    alb=mix(alb*mix(.62,1.42,det)*mix(.78,1.22,det2), vec3(.006,.026,.062)+alb*.55, ocean);
    // clouds, with their shadow on the ground
    vec3 warp=vec3(det-.5,det2-.5,det-det2)*.0032;
    vec2 cu=uvOf(normalize(e+warp)); float cl=samp(tCloud,cu,dx,dy).r;
    float edge=uLow>.5?.5:fbm(e*vec3(420.,520.,420.)+2.);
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
      col=s+at;
    } else col=s;
  }
  if(uNoSun<.5&&sunVis>0.){
    float cs=dot(rd,uSun), ang=acos(clamp(cs,-1.,1.));
    float disk=smoothstep(.0078,.0068,ang);
    col+=sunCol*sunVis*(disk*900.+exp(-ang*95.)*5.+exp(-ang*24.)*.45);
  }
  o=vec4(col,1.);
}`,$1=`precision highp float; in vec2 uv; out vec4 o;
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
  c*=.86+.3*tex; o=vec4(clamp(c,0.,1.),clamp(x*.55+tex*.5+spot*.25,0.,1.)); }`;function lp(s,t=4096){let e=new qe(t,t/2,{depthBuffer:!1,generateMipmaps:!0,minFilter:Kn,magFilter:We,wrapS:ui,anisotropy:8}),n=new me;n.setAttribute("position",new Vt([-1,-1,0,3,-1,0,-1,3,0],3));let i=new xe(n,new Ki({glslVersion:as,vertexShader:"precision highp float; in vec3 position; out vec2 uv; void main(){ uv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:$1,depthTest:!1,depthWrite:!1,toneMapped:!1}));i.frustumCulled=!1;let r=new Dn;return r.add(i),s.setRenderTarget(e),s.render(r,new Di),s.setRenderTarget(null),i.material.dispose(),e.texture}var Y1=`
out vec3 vDir; uniform mat4 uInv;
void main(){ vec4 p=uInv*vec4(position.xy,1.,1.); vDir=mat3(uInvView)*(p.xyz/p.w); gl_Position=vec4(position.xy,1.,1.); }`,gc=class{constructor(t){let e=new me;e.setAttribute("position",new Vt([-1,-1,0,3,-1,0,-1,3,0],3)),this.u={uSun:{value:new L(0,1,0)},uEarth:{value:new Zt},uStars:{value:new Zt},tDay:{value:t.day},tNight:{value:t.night},tCloud:{value:t.cloud},uT:{value:0},uAlt:{value:yu},uNoSun:{value:0},uLow:{value:0},uGiant:{value:t.giant?1:0},uPole:{value:new L(0,1,0)},uInv:{value:new qt},uInvView:{value:new qt}},this.mesh=new xe(e,new on({glslVersion:as,uniforms:this.u,fragmentShader:X1,vertexShader:`uniform mat4 uInvView;
`+Y1,depthWrite:!1,depthTest:!0,side:Xe,toneMapped:!1})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=900,this.mesh.onBeforeRender=(n,i,r)=>{this.u.uInv.value.copy(r.projectionMatrixInverse),this.u.uInvView.value.copy(r.matrixWorld),this.mesh.material.uniformsNeedUpdate=!0},this.sun=this.u.uSun.value,this.m=new qt,this.i3=new Zt,this.sunI=new L(1,.36,.18).normalize(),this.vis=1,this.warm=0,this.earthLit=1}update(t){let e=this.th=t/600*Math.PI*2-1.12,n=new L(1,0,0),i=new L(0,Math.sin(mc),-Math.cos(mc)),r=n.clone().multiplyScalar(Math.cos(e)).addScaledVector(i,Math.sin(e)),a=n.multiplyScalar(-Math.sin(e)).addScaledVector(i,Math.cos(e)),o=a.clone().cross(r);this.m.makeBasis(o,r,a.negate());let l=this.u.uStars.value.setFromMatrix4(this.m);this.sun.copy(this.sunI).applyMatrix3(this.i3.copy(l).transpose()),this.u.uPole.value.set(0,1,0).applyMatrix3(this.i3);let c=t/600*Math.PI*2*.064+1.9,h=Math.cos(c),u=Math.sin(c);this.u.uEarth.value.set(h,0,u,0,1,0,-u,0,h).multiply(l);let d=Math.asin(this.sun.y),f=-Math.acos(1/(1+yu)),p=d-f;this.vis=Ue.smoothstep(p,-.004,.05),this.warm=1-Ue.smoothstep(p,0,.13),this.earthLit=Ue.smoothstep(this.sun.y,-.3,.75),this.u.uT.value=t}setWorld(t){this.u.tDay.value=t.day,this.u.tNight.value=t.night||t.day,this.u.tCloud.value=t.cloud||t.day,this.u.uGiant.value=t.giant?1:0}phase(t){return(t/600%1+1)%1}visAt(t){let e=t/600*Math.PI*2-1.12,n=this.sunI,i=Math.cos(e)*n.x+Math.sin(e)*(Math.sin(mc)*n.y-Math.cos(mc)*n.z);return Math.asin(i)>-Math.acos(1/(1+yu))}};var Z1="precision highp float; in vec3 position; out vec2 uv; void main(){ uv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",J1=`precision highp float; precision highp int; in vec2 uv; out vec4 o;
`,Ga=(s,t,e={})=>new Ki({glslVersion:as,vertexShader:Z1,fragmentShader:J1+s,uniforms:t,depthTest:!1,depthWrite:!1,toneMapped:!1,...e}),Bn=24,xc=class{constructor(t){this.r=t,this.scene=new Dn,this.cam=new Di;let e=new me;e.setAttribute("position",new Vt([-1,-1,0,3,-1,0,-1,3,0],3)),this.q=new xe(e),this.q.frustumCulled=!1,this.scene.add(this.q);let n={type:wn,minFilter:We,magFilter:We,depthBuffer:!1},i=new Zn(4,4,ln);this.main=new qe(4,4,{type:wn,samples:4,depthTexture:i}),this.a=new qe(4,4,{...n,minFilter:Ne,magFilter:Ne}),this.b=this.a.clone(),this.N=6,this.mips=Array.from({length:this.N},()=>new qe(4,4,n)),this.ups=Array.from({length:this.N-1},()=>new qe(4,4,n)),this.occ=new cr(new Uint8Array(Bn**3),Bn,Bn,Bn),this.occ.format=Ar,this.occ.unpackAlignment=1,this.occ.needsUpdate=!0;let r=this.shared={uInvP:{value:new qt},uP:{value:new qt},uCam:{value:new qt},uRes:{value:new it},uT:{value:0}};this.ao=Ga(`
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
          for(int i=0;i<16;i++){ vec3 w=w0+dir*st*(float(i)+noise); ivec3 c=ivec3(floor(w/uCell+.5))+${Bn/2};
            if(texelFetch(tOcc,c,0).r<.5) continue;
            vec4 s=uShM*vec4(w,1.); s.xyz/=s.w; vol+=texture(tSh,vec3(s.xy,s.z-.0008))*st; }
          float g=dot(dir,uSunV); vol*=uSunI*(.35+1.6*pow(max(g,0.),6.)+.35*g*g);
        }
        o=vec4(ao,vol*uVol,min(-p.z,500.),1.);
      }`,{...r,tD:{value:i},tSh:{value:null},uShM:{value:new qt},tOcc:{value:this.occ},uSunV:{value:new L},uSunI:{value:0},uAO:{value:1},uVol:{value:1},uCell:{value:4.4}}),this.blur=Ga(`uniform sampler2D t; uniform vec2 uD; void main(){ vec4 c=texture(t,uv); vec2 s=c.rg; float w=1.;
      for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture(t,uv+uD*float(i)); float k=exp(-abs(q.b-c.b)/(c.b*.02+.02))*exp(-float(i*i)*.09); s+=q.rg*k; w+=k; } o=vec4(s/w,c.b,1.); }`,{t:{value:null},uD:{value:new it}}),this.down=Ga(`uniform sampler2D t; uniform vec2 uD; uniform float uFirst; vec3 s(float x,float y){ vec3 c=min(texture(t,uv+uD*vec2(x,y)).rgb,vec3(60.)); if(!(c.r+c.g+c.b>=0.)) c=vec3(0.); return c; }
      float k(vec3 c){ return uFirst>.5?1./(1.+max(c.r,max(c.g,c.b))*.25):1.; }
      void main(){ vec3 a=s(-1.,-1.),b=s(1.,-1.),c=s(-1.,1.),d=s(1.,1.),e=s(0.,0.),f=s(-2.,0.),g=s(2.,0.),h=s(0.,-2.),i=s(0.,2.);
      float wa=k(a)*.16,wb=k(b)*.16,wc=k(c)*.16,wd=k(d)*.16,we=k(e)*.16,wf=k(f)*.05,wg=k(g)*.05,wh=k(h)*.05,wi=k(i)*.05;
      o=vec4((a*wa+b*wb+c*wc+d*wd+e*we+f*wf+g*wg+h*wh+i*wi)/(wa+wb+wc+wd+we+wf+wg+wh+wi),1.); }`,{t:{value:null},uD:{value:new it},uFirst:{value:0}}),this.up=Ga("uniform sampler2D t,t2; uniform vec2 uD; uniform float uW; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c+=texture(t,uv+vec2(x,y)*uD).rgb*float((2-abs(x))*(2-abs(y))); o=vec4(texture(t2,uv).rgb+c/16.*uW,1.); }",{t:{value:null},t2:{value:null},uD:{value:new it},uW:{value:1}}),this.fin=Ga(`
      uniform sampler2D t,tB,tA,tD; uniform vec2 uRes; uniform float uT,uExp,uBloom,uVis,uFrost,uHurt,uFade,uAsp,uBlack,uCrack,uCO2,uFlare; uniform vec3 uSunS,uVolC,uTint;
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
        k*=1.-uFade*smoothstep(.05,.75,length(c)+uFade*.45);
        if(uVis>.001){ // helmet rim
          vec2 q=c*vec2(uAsp,1.)/vec2(.93*max(uAsp/1.78,.75),.60); float e=pow(pow(abs(q.x),3.4)+pow(abs(q.y+.02),3.4),1./3.4); float y=(1.-uVis)*1.;
          float rim=smoothstep(.985+y,1.06+y,e); float lip=smoothstep(.95+y,.99+y,e)*(1.-rim);
          k=mix(k,vec3(.012,.013,.015),rim); k+=lip*vec3(.05,.06,.075)*(.6+.4*c.y); }
        k*=1.-uBlack;
        k+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022*(1.-k*.6);
        o=vec4(k,1.);
      }`,{...r,t:{value:null},tB:{value:null},tA:{value:null},tD:{value:i},uExp:{value:1},uBloom:{value:.07},uVis:{value:0},uFrost:{value:0},uHurt:{value:0},uFade:{value:0},uAsp:{value:1},uBlack:{value:0},uCrack:{value:0},uCO2:{value:0},uFlare:{value:0},uSunS:{value:new L},uVolC:{value:new kt(1,.93,.82)},uTint:{value:new kt(1,1,1)}}),this.f=this.fin.uniforms,this.quality=2}setQuality(t){this.quality=t,this.main.samples=t>0?4:0,this.main.dispose()}resize(t,e){if(t=Math.max(8,t|0),e=Math.max(8,e|0),this.w===t&&this.h===e)return;this.w=t,this.h=e,this.main.setSize(t,e);let n=this.quality>1?2:3;this.a.setSize(t/n|0,e/n|0),this.b.setSize(t/n|0,e/n|0);let i=t,r=e;this.mips.forEach((a,o)=>{i=Math.max(2,i>>1),r=Math.max(2,r>>1),a.setSize(i,r),this.ups[o]?.setSize(i,r)})}run(t,e){this.q.material=t,this.r.setRenderTarget(e),this.r.render(this.scene,this.cam)}render(t,e,n,i){let r=this.r;r.setRenderTarget(this.main),r.clear(),r.render(t,e);let a=this.shared;a.uInvP.value.copy(e.projectionMatrixInverse),a.uP.value.copy(e.projectionMatrix),a.uCam.value.copy(e.matrixWorld),a.uRes.value.set(this.w,this.h),a.uT.value=i%1e3;let o=this.ao.uniforms,l=n.shadow.map;o.tSh.value=l?l.depthTexture:null,o.uShM.value.copy(n.shadow.matrix),o.uVol.value=this.quality>0&&l?this.volume??1:0,o.uAO.value=this.quality>0?1:0,this.run(this.ao,this.a);let c=this.blur.uniforms;c.t.value=this.a.texture,c.uD.value.set(1/this.a.width,0),this.run(this.blur,this.b),c.t.value=this.b.texture,c.uD.value.set(0,1/this.a.height),this.run(this.blur,this.a);let h=this.main,u=this.down.uniforms;this.mips.forEach((p,x)=>{u.t.value=h.texture,u.uD.value.set(1/h.width,1/h.height),u.uFirst.value=x?0:1,this.run(this.down,p),h=p});let d=this.up.uniforms;for(let p=this.N-2;p>=0;p--)d.t.value=h.texture,d.t2.value=this.mips[p].texture,d.uD.value.set(1/h.width,1/h.height),d.uW.value=1,this.run(this.up,this.ups[p]),h=this.ups[p];let f=this.f;f.t.value=this.main.texture,f.tB.value=h.texture,f.tA.value=this.a.texture,f.uAsp.value=this.w/this.h,this.run(this.fin,null)}};var I={bone:15328990,white:15789800,graph:2303789,slate:5857643,gold:14722342,blue:3498127,orange:13195036,steel:12172998,dark:1053204,amber:16757575},Ae=(s,t,e,n,i,r,a=0,o=0,l=0,c=16777215)=>{let h=vu[t];return s.add("decal",Bs(e*h[4],e,h),n,i,r,c,a,o,l)},Kt=Math.PI,Fi=(s,t,e,n,i,r,a=I.gold,o=-1)=>{s.at(t,e,n,0,0,r?Kt/2:0,l=>{l.add("paint",Z(.017,.017,i,10),0,0,o*.085,a,0,0,Kt/2);for(let c of[-1,1])l.add("metal",F(.05,.035,.1,.008),c*(i/2-.04),0,o*.045,I.steel),l.add("metal",F(.09,.06,.015,.005),c*(i/2-.04),0,o*.004,I.steel)})},Wa=(s,t,e,n,i=.013)=>{for(let r of[-1,1])for(let a of[-1,1])s.add("metal",Z(i,i,.012,8,.003),r*t,a*e,n,10133157,Kt/2)};function vc(s){let t=new ee,e=1.92;t.add("paint",F(3.86,3.86,.05),0,0,2,I.graph);let n=.82,i=s==="floor"?7173502:s==="ceil"?I.white:I.bone;for(let r of[-1,1])for(let a of[-1,1])t.at(r*n,a*n,e,0,0,0,o=>{let l=s==="B"?(r+a*2+3)/2%3|0:s==="A"?r*a>0?0:3:0;if(s==="ceil"&&r*a<9){o.add("paint",F(1.5,1.5,.06,.02),0,0,.03,i),o.add("paint",F(.5,1.26,.05,.015),r*.36,0,-.005,I.slate),o.add("lamp",F(.4,1.16,.02,.008),r*.36,0,-.028,16773596),Mi(3,.34,c=>o.add("metal",F(.42,.012,.02,.003),r*.36,c,-.045,I.steel));for(let c=0;c<9;c++)o.add("paint",F(.44,.028,.03,.005),-r*.32,(c-4)*.075,-.012,3817544,.5);o.add("paint",F(.56,.8,.03,.012),-r*.32,0,0,I.slate),Wa(o,.68,.68,-.003);return}if(s==="floor"){o.add("paint",F(1.5,1.5,.06,.02),0,0,.03,i);for(let c=0;c<7;c++)o.add("rubber",F(1.2,.07,.018,.006),0,(c-3)*.17,-.004,2237995);Wa(o,.68,.68,-.003),o.add("metal",_e(.04,.008,12,6,Kt),.66,0,-.002,I.steel,-Kt/2,0,0);return}if(l===0){o.add("paint",F(1.5,1.5,.06,.02),0,0,.03,i),o.add("paint",F(1.28,.56,.03,.014),0,.36,-.004,14078403),o.add("paint",F(1.28,.56,.03,.014),0,-.3,-.004,14078403),o.add("paint",F(.3,.07,.02,.01),0,.1,-.02,I.slate),o.add("paint",F(.3,.07,.02,.01),0,-.55,-.02,I.slate),Wa(o,.69,.69,-.004),Wa(o,.58,.22,-.018),Ae(o,"pn",.035,.38,.6,-.021,0,Kt),Ae(o,"rack",.05,-.4,-.06,-.021,0,Kt);for(let c=0;c<5;c++)o.add("rubber",F(.018,.2,.02,.005),-.5+c*.05,.4,-.014,1382170)}else if(l===1){o.add("cloth",F(1.48,1.48,.1,.045),0,0,.03,13223611);for(let c of[-.38,.38]){o.add("cloth",F(1.36,.66,.09,.042),0,c,-.03,14210506),o.add("cloth",F(.07,.7,.02,.008),-.4,c,-.078,I.blue),o.add("cloth",F(.07,.7,.02,.008),.4,c,-.078,I.blue);for(let h of[-.4,.4])o.add("metal",F(.09,.06,.02,.006),h,c+.12,-.088,I.steel);o.add("paint",F(.3,.14,.006,.003),0,c+.1,-.077,I.white),Ae(o,"pn2",.035,0,c+.1,-.0815,0,Kt)}}else if(l===2){o.add("paint",F(1.5,1.5,.04,.02),0,0,.05,I.slate);for(let c=0;c<4;c++)o.add("rubber",Se([[-.74,.5-c*.06,0],[-.3,.5-c*.06,-.02],[.05,.2-c*.06,-.02],[.74,.2-c*.06,0]],.02,7),0,0,0,[1711135,I.orange,1711135,13683904][c]);o.add("foil",Z(.13,.13,1.44,16),0,-.45,-.03,14211805,0,0,Kt/2);for(let c of[-.6,-.2,.2,.6])o.add("metal",Z(.14,.14,.04,16),c,-.45,-.03,I.steel,0,0,Kt/2);o.add("paint",F(.36,.3,.1,.015),.45,-.02,-0,I.bone),Ae(o,"volt",.07,.45,-.02,-.052,0,Kt)}else{o.add("paint",F(1.5,1.5,.06,.02),0,0,.03,i);for(let c of[-.34,.34])for(let h of[-.34,.34])o.add("cloth",F(.63,.63,.07,.034),c,h,-.004,10463662);o.add("metal",Z(.03,.03,.02,12),0,0,-.01,I.steel,Kt/2)}});return t.add("metal",F(.07,3.5,.03,.006),0,0,1.935,I.steel),t.add("metal",F(3.5,.07,.03,.006),0,0,1.94,I.steel),(s==="A"||s==="B")&&(Fi(t,0,0,1.925,1.1,!1),Fi(t,0,1.25,1.925,.6,!0,I.blue)),s==="floor"&&Fi(t,0,0,1.925,1,!0,I.gold),t.geos()}function cp(s){let t=new ee;t.add("paint",F(4,4,.06),0,0,2.09,I.graph);for(let e of[-1,1])for(let n of[-1,1])t.at(e*.95,n*.95,2.14,0,0,0,i=>{if(s==="A"?e*n>0:e<0){i.add("paint",F(1.84,1.84,.06,.02),0,0,0,I.white),i.add("paint",F(1.5,.7,.02,.008),0,.42,.034,14934490);for(let a of[-.8,0,.8])for(let o of[-.8,0,.8])(a||o)&&i.add("metal",Z(.018,.018,.02,8,.004),a,o,.033,9409691,Kt/2);i.add("paint",F(.5,.34,.03,.01),-.5,-.4,.034,13618630)}else{for(let a of[-.46,.46])for(let o of[-.46,.46])i.add("foil",F(.9,.9,.1,.046),a,o,0,s==="A"?15263458:14263361);for(let a of[-.46,.46])for(let o of[-.46,.46])i.add("metal",Z(.03,.03,.012,10,.003),a,o,.05,I.steel,Kt/2)}});return Fi(t,0,1,2.17,1.3,!0,I.gold,1),Fi(t,0,-1,2.17,1.3,!0,I.gold,1),t.add("metal",F(.1,4,.05,.01),0,0,2.145,I.steel),t.add("metal",F(4,.1,.05,.01),0,0,2.145,I.steel),s==="A"?(Ae(t,"hand",.07,.42,.3,2.1905),Ae(t,"noStep",.08,-1.3,-.18,2.1755),Ae(t,"target",.2,1.4,1.7,2.1755)):(Ae(t,"tri",.16,-1.4,1.62,2.1755),Ae(t,"pn2",.06,-.95,-.22,2.1755)),t.geos()}var Ui=s=>_i(8,s/Math.cos(Kt/8),Kt/8);function K1(){let s=new ee;s.add("paint",Ee(Le(3.9,3.9),[Ui(1.12)],.3,.02),0,0,2.06,I.bone),s.add("paint",Ee(Ui(1.34),[Ui(1.1)],.08,.018),0,0,1.9,I.slate),s.add("cloth",Ee(Ui(1.17),[Ui(1.04)],.2,.05,3),0,0,2.06,2964818);for(let t=0;t<8;t++){let e=t*Kt/4;s.at(Math.cos(e)*1.235,Math.sin(e)*1.235,1.858,0,0,e,n=>{n.add(t%2?"metal":"lamp",F(.035,t%2?.3:.62,.012,.004),0,0,0,t%2?I.steel:16771272)})}for(let t of[-1,1])for(let e of[-1,1])s.at(t*1.56,e*1.56,1.9,0,0,0,n=>{n.add("paint",F(.62,.62,.06,.02),0,0,0,13617853),n.add("paint",F(.4,.3,.06,.015),0,e*.06,-.04,I.slate),Wa(n,.26,.26,-.034),n.add("rubber",Z(.025,.025,.05,10),.1,e*.06,-.08,I.dark,Kt/2),n.add("metal",Z(.032,.032,.03,10),-.08,e*.06,-.08,I.steel,Kt/2)});return Fi(s,1.56,0,1.91,.7,!0,I.blue),Fi(s,-1.56,0,1.91,.7,!0,I.blue),Ae(s,"hatch",.12,0,1.5,1.9085,0,Kt,0,3159614),Ae(s,"pn",.035,0,-1.5,1.9085,0,Kt),s.geos()}function j1(){let s=new ee;s.add("paint",Ee(Ui(1.42),[Ui(1.12)],.1,.02),0,0,2.24,I.white),s.add("metal",Ee(Ui(1.2),[Ui(1.1)],.14,.01),0,0,2.26,I.steel);for(let t of[-1,1])Ae(s,"hazard",.11,0,t*1.29,2.2915),Fi(s,t*1.62,0,2.21,1.5,!0,I.gold,1),s.at(t*1.3,1.5,2.26,0,0,0,e=>{e.add("metal",Z(.09,.11,.1,14),0,0,0,I.steel,Kt/2),e.add("lamp",Z(.07,.07,.02,14),0,0,.055,16777215,Kt/2)});return Ae(s,"vac",.1,0,-1.6,2.2105),s.geos()}function Q1(){let s=new ee,t=1.16,e=[[0,-t],[.5,-t],[t,-.5],[t,.5],[.5,t],[0,t]].map(i=>({x:i[0],y:i[1]})),n=e.map(i=>_i(1,0)[0].set(i.x,i.y));s.add("paint",Ee(n,[],.1,.014),0,0,0,12895940);for(let i of[-1,1])s.add("paint",F(.8,.5,.03,.012),.52,.42,i*.055,11186354),s.add("paint",F(.8,.5,.03,.012),.52,-.42,i*.055,11186354),s.add("metal",F(.05,2.2,.03,.008),.03,0,i*.055,I.steel),Ae(s,"hazard",.09,.55,0,i*.056+i*.001,0,i<0?Kt:0),s.add("metal",Z(.05,.05,.06,14),.17,0,i*.07,I.steel,Kt/2),s.add("glow",F(.02,.5,.008,.003),.11,.42,i*.072,16751162),s.add("glow",F(.02,.5,.008,.003),.11,-.42,i*.072,16751162);return s.add("rubber",F(.02,2.2,.11,.006),-.004,0,0,I.dark),s.geos()}function ty(){let s=new ee,t=1.12,e=_i(40,t);s.add("paint",Ee(Le(3.9,3.9),[e],.3,.02),0,0,2.06,I.bone),s.add("metal",_e(t-.005,.045,48,10),0,0,1.9,I.steel),s.add("metal",_e(t-.03,.05,48,10),0,0,2.2,I.steel),s.add("rubber",_e(t-.03,.035,48,8),0,0,2.02,I.dark),s.add("glass",Z(t-.02,t-.02,.02,40,.002),0,0,2.02,14674687,Kt/2),s.add("glass",Z(t-.02,t-.02,.02,40,.002),0,0,2.14,14674687,Kt/2);for(let i=0;i<16;i++){let r=i/16*Kt*2;s.add("metal",Z(.022,.022,.03,6,.004),Math.cos(r)*1.24,Math.sin(r)*1.24,1.9,9409691,Kt/2),s.add("metal",Z(.028,.028,.04,6,.004),Math.cos(r)*1.26,Math.sin(r)*1.26,2.22,9409691,Kt/2)}s.add("metal",F(.05,2.2,.05,.01),0,0,2.08,9607328),s.add("metal",F(2.2,.05,.05,.01),0,0,2.08,9607328);for(let i of[-1,1])Fi(s,i*1.5,0,1.91,1.3,!0,I.gold);for(let i of[-1,1])for(let r of[-1,1])s.add("paint",F(.56,.56,.05,.02),i*1.55,r*1.55,1.9,13617853),s.add("foil",F(.7,.7,.09,.04),i*1.52,r*1.52,2.22,15263458);return s.add("paint",_e(1.42,.06,48,8),0,0,2.22,I.white),s.geos()}function ey(){let s=new ee;[[0,0,0],[0,0,Kt/2],[0,Kt/2,0]].forEach((e,n)=>s.at(0,0,0,...e,i=>{for(let r of[-1,1])for(let a of[-1,1]){let o=n!==1&&r>0,l=Math.atan2(a,r);i.at(0,r*1.83,a*1.83,l,0,0,c=>{c.add("paint",F(3.62,.06,.4,.02),0,0,0,n===1?4870748:3817802),o?(c.add("paint",F(3.3,.05,.16,.012),0,-.03,0,I.slate),c.add("lamp",F(3.2,.02,.09,.006),0,-.055,0,16771532)):(c.add("metal",Z(.022,.022,3.4,8),0,-.05,.06,11054517,0,0,Kt/2),c.add("rubber",Z(.026,.026,3.4,8),0,-.05,-.05,n?1382170:8204052,0,0,Kt/2),Mi(4,1,h=>c.add("metal",F(.05,.05,.22,.01),h,-.045,0,I.steel)))}),i.add("paint",F(4.38,.24,.24,.03),0,r*2.07,a*2.07,11449012),i.at(0,r*2.2,a*2.2,l,0,0,c=>Mi(5,.9,h=>c.add("metal",F(.12,.02,.08,.006),h,-.088,0,I.steel)))}}));for(let e of[-1,1])for(let n of[-1,1])for(let i of[-1,1])s.add("paint",gn(.24,14,10),e*1.84,n*1.84,i*1.84,4870748),s.add("paint",F(.34,.34,.34,.05),e*2.03,n*2.03,i*2.03,9278102);return s.geos()}function ny(){let s=new ee,t=.72;((n,i)=>{for(let r of[-1,1])for(let a of[-1,1])s.add("metal",Z(n,n,t*2,10),r*t,0,a*t,i),s.add("metal",Z(n,n,t*2,10),0,r*t,a*t,i,0,0,Kt/2),s.add("metal",Z(n,n,t*2,10),r*t,a*t,0,i,Kt/2)})(.05,I.steel);for(let n of[-1,1])for(let i of[-1,1])for(let r of[-1,1])s.add("metal",gn(.1,14,10),n*t,i*t,r*t,13225686);for(let n of[-1,1])s.add("metal",Z(.026,.026,1.9,8),0,0,n*t,10133672,0,0,Kt/4*n),s.add("metal",Z(.026,.026,1.9,8),n*t,0,0,10133672,Kt/4*n);return s.add("foil",F(.8,.8,.8,.07),0,0,0,14263361),s.add("paint",F(.5,.3,.84,.02),.05,.1,0,I.white),s.add("paint",F(.84,.4,.4,.02),0,-.1,0,I.slate),Ae(s,"tri",.14,.05,.1,.4215),s.add("rubber",Se([[-.4,.3,.5],[-.5,.5,.6],[-.68,.6,.3],[-.68,.6,-.6]],.022),0,0,0,I.dark),s.geos()}function iy(){let s=new ee,t=.72;for(let e of[-1,1])for(let n of[-1,1])s.add("metal",Z(.05,.05,1.42,10),e*t,n*t,1.45,I.steel,Kt/2),s.add("metal",Z(.075,.075,.08,12),e*t,n*t,1.6,13225686,Kt/2);for(let e of[-1,1])s.add("metal",Z(.026,.026,2,8),0,e*t,1.45,10133672,Kt/2,0,Kt/4*e),s.add("metal",Z(.026,.026,2,8),e*t,0,1.45,10133672,Kt/4*e+Kt/2);s.add("metal",Ee(Le(1.7,1.7,.12),[Le(1.2,1.2,.1)],.08,.012),0,0,2.14,11186360);for(let e of[-1,1])for(let n of[-1,1])s.add("metal",Z(.03,.03,.04,6),e*.73,n*.73,2.19,9409691,Kt/2);s.at(-t,.1,1.45,0,0,0,e=>{e.add("paint",F(.05,.3,.8,.01),0,.2,0,I.white),e.add("paint",Z(.017,.017,.9,8),-.1,-.2,0,I.gold,Kt/2);for(let n of[-.4,.4])e.add("metal",F(.12,.04,.04,.006),-.05,-.2,n,I.steel)});for(let e=0;e<3;e++)s.add("rubber",Z(.024,.024,1.4,7),.3+e*.055,-.66,1.45,[I.dark,I.orange,12170406][e],Kt/2);return s.geos()}function sy(){let s=new ee;for(let t of[-1,1])for(let e of[-1,1]){s.add("paint",F(1.98,1.98,.05,.018),t*1.02,e*1.02,2.46,13619922),s.add("paint",F(1.7,1.7,.02,.008),t*1.02,e*1.02,2.488,14474972);for(let n of[-.8,.8])for(let i of[-.8,.8])s.add("metal",Z(.028,.028,.3,8),t*1.02+n,e*1.02+i,2.31,I.steel,Kt/2),s.add("metal",Z(.05,.05,.02,10,.004),t*1.02+n,e*1.02+i,2.5,9409691,Kt/2)}return s.add("paint",F(4,.12,.012,.004),0,1.6,2.5,I.orange),s.geos()}var hp={inA:()=>vc("A"),inB:()=>vc("B"),ceil:()=>vc("ceil"),floor:()=>vc("floor"),outA:()=>cp("A"),outB:()=>cp("B"),door:K1,doorOut:j1,leaf:Q1,win:ty,frame:ey,node:ny,arm:iy,shield:sy},up={outA:1,outB:1,doorOut:1,node:1,arm:1,shield:1};var It=Math.PI,ei,yc=s=>{ei=s},kn=(s,t=I.bone,e=.36)=>{s.add("paint",F(1.5,1.5,e,.03),0,0,e/2,t);for(let n of[-1,1]){s.add("metal",F(.06,1.5,.06,.01),n*.72,0,e+.015,I.steel),s.add("paint",Z(.016,.016,.5,8),n*.72,0,e+.1,I.gold);for(let i of[-.23,.23])s.add("metal",F(.03,.03,.09,.006),n*.72,i,e+.06,I.steel)}for(let n of[-1,1])for(let i of[-1,1])s.add("metal",Z(.02,.02,.02,8,.004),n*.64,i*.68,e+.005,9409691,It/2);return s.add("rubber",F(1.42,.05,.03,.008),0,.73,e-0,I.dark),e},qa=(s,t,e,n,i,r,a=.045)=>{s.add("paint",F(i+.06,r*a+.05,.02,.008),t,e,n,1842979),Mi(r,a,o=>s.add("metal",F(i,.02,.02,.004),t,e+o,n+.015,10199208,.6))},bi=(s,t,e,n,i,r=.09)=>Mi(i,r,(a,o)=>{s.add("metal",Z(.026,.03,.035,14,.005),t+a,e,n+.018,o%3?3817286:I.steel,It/2),s.add("paint",F(.006,.024,.006,.002),t+a,e+.01,n+.038,I.white,0,0,o)}),Xa=(s,t,e,n,i,r=.05)=>Mi(i.length,r,(a,o)=>s.add("glow",F(.022,.012,.008,.003),t+a,e,n,i[o]));function ry(s,t,e,n,i,r,a=0){let o=document.createElement("canvas");o.width=384,o.height=Math.round(384*r/i);let l=new Zi(o);l.colorSpace=nn,l.anisotropy=4;let c=new xe(Bs(i,r),new vn({map:l,toneMapped:!1,color:new kt(1.5,1.5,1.5)}));return c.position.set(t,e,n),c.rotation.x=a,s.add(c),{c:o,t:l,x:o.getContext("2d"),m:c}}var Si=(s,t,e,n,i,r)=>{s.add("paint",Ee(Le(i+.09,r+.09,.02),[Le(i,r,.008)],.035,.008),t,e,n+.008,1842979)};var He=s=>()=>{let t=new ee,e=[],n={sub:(r,a,o,l)=>{let c=new Be;return c.add(r.mesh(ei)),e.push([c,a,o,l]),c},scr:null};s(t,n);let i=t.mesh(ei);for(let[r,a=0,o=0,l=0]of e)r.position.set(a,o,l),i.add(r);return n.screen&&(n.scr=ry(i,...n.screen)),n.extra&&n.extra(i,n),i.userData.p=n,i},ay={water:He((s,t)=>{let e=kn(s);s.add("paint",F(.62,1.1,.1,.03),-.3,.05,e+.04,2764598),s.add("metal",Z(.25,.25,.09,28),-.3,.5,e+.2,I.steel),s.add("metal",Z(.25,.25,.09,28),-.3,-.4,e+.2,I.steel),s.add("glass",Z(.22,.22,.84,28),-.3,.05,e+.2,13625599);for(let i=0;i<3;i++)s.add("metal",_e(.228,.01,28,6),-.3,-.2+i*.25,e+.2,I.steel,It/2);s.add("glow",_e(.2,.008,28,6),-.3,.445,e+.2,5879039,It/2),s.add("metal",Se([[-.3,-.42,.2],[-.3,-.58,.2],[0,-.6,.2],[.3,-.6,.16],[.3,-.45,.12]],.028,10),0,0,e,I.steel),s.add("metal",Z(.05,.05,.1,14),.3,-.4,e+.1,I.steel,It/2),s.add("paint",Z(.024,.036,.1,12),.3,-.4,e+.2,I.blue,It/2),Ae(s,"h2o",.14,.34,.56,e+.003),Si(s,.34,.3,e,.5,.32),bi(s,.34,-.02,e,4),Xa(s,.34,-.12,e+.004,[5898138,5898138,16757575,5879039]),qa(s,.34,-.24,e,.4,3),t.screen=[.34,.3,e+.006,.5,.32];let n=new ee;n.add("glass",Z(.205,.205,.8,24),0,.4,0,3842303),n.add("glass",Z(.2,.2,.8,24),0,.4,0,3842303),t.level=t.sub(n,-.3,-.35,e+.2),t.ice=[0,1,2,3].map(i=>{let r=new ee,a=new Ji(.11,1),o=a.attributes.position;for(let l=0;l<o.count;l++){let c=1+Math.sin(o.getX(l)*40+i)*.13+Math.sin(o.getY(l)*50)*.1;o.setXYZ(l,o.getX(l)*c,o.getY(l)*c,o.getZ(l)*c)}return r.add("ice",a,0,0,0,14217215),t.sub(r,-.3+(i%2-.5)*.14,-.12+i*.15,e+.2+(i>1?.05:-.04))})}),o2gen:He((s,t)=>{let e=kn(s);s.add("paint",F(.8,.86,.08,.03),-.24,.16,e+.03,2764598);for(let i of[-.44,-.04])s.add("metal",Z(.14,.14,.08,22),i,.5,e+.15,I.steel),s.add("metal",Z(.14,.14,.08,22),i,-.18,e+.15,I.steel),s.add("glass",Z(.115,.115,.62,22),i,.16,e+.15,13625599),s.add("metal",Z(.02,.02,.56,10),i,.16,e+.15,14197338),s.add("glow",_e(.1,.007,22,6),i,-.135,e+.15,5886207,It/2);s.add("metal",Se([[-.44,.54,.15],[-.44,.64,.15],[-.24,.66,.15],[.1,.66,.12],[.3,.6,.1]],.024,10),0,0,e,I.steel),s.add("metal",Se([[-.44,-.22,.15],[-.44,-.34,.15],[-.04,-.34,.15],[-.04,-.22,.15]],.024,10),0,0,e,I.blue),qa(s,-.24,-.5,e,.7,4),Ae(s,"o2",.18,.43,-.5,e+.003),Si(s,.42,.3,e,.4,.34),bi(s,.42,-.02,e,3),Xa(s,.42,-.14,e+.004,[5898138,5898138,5886207]),t.screen=[.42,.3,e+.006,.4,.34];let n=new Li(new As(.011,8,6),ei.glass,56);t.extra=i=>{n.frustumCulled=!1,i.add(n)},t.bub=n,t.bz=e+.15}),scrubber:He((s,t)=>{let e=kn(s);s.add("paint",Ee(Le(1.02,1.02,.1),[_i(36,.43)],.1,.02),-.16,.12,e+.04,10069416),s.add("metal",_e(.43,.02,40,8),-.16,.12,e+.09,I.steel),s.add("rubber",Z(.42,.42,.02,36),-.16,.12,e+.004,789775,It/2);for(let i=0;i<4;i++)s.add("metal",_e(.1+i*.1,.006,36,5),-.16,.12,e+.105,I.steel);for(let i=0;i<4;i++)s.add("metal",Z(.007,.007,.86,6),-.16,.12,e+.1,I.steel,0,0,i*It/4);for(let i=0;i<3;i++)s.add("paint",F(.32,.3,.1,.02),.52,.44-i*.34,e+.03,i===1?I.slate:14078403),s.add("metal",Z(.012,.012,.2,8),.52,.44-i*.34,e+.12,I.steel,0,0,It/2);Si(s,-.32,-.58,e,.5,.2),Xa(s,.12,-.52,e+.004,[5898138,5898138,5898138,16757575]),bi(s,.3,-.62,e,4),t.screen=[-.32,-.58,e+.006,.5,.2];let n=new ee;n.add("metal",Z(.08,.06,.08,18),0,0,.02,4870232,It/2);for(let i=0;i<7;i++)n.at(0,0,0,0,0,i/7*It*2,r=>r.add("paint",F(.32,.15,.012,.005),.22,0,0,5857643,.55));t.fan=t.sub(n,-.16,.12,e+.05)}),recycler:He((s,t)=>{let e=kn(s);s.add("metal",Z(.27,.27,.86,30),-.2,.22,e+.16,13028307,0,0,It/2);for(let n of[-.62,.22])s.add("paint",Z(.3,.3,.07,30),-0+n,.22,e+.16,I.blue,0,0,It/2);for(let n=0;n<9;n++)s.add("metal",_e(.285,.014,30,6),-.52+n*.08,.22,e+.16,13141322,0,It/2);s.add("metal",Se([[.26,.22,.16],[.45,.22,.16],[.5,0,.16],[.5,-.3,.14],[.2,-.4,.1],[-.5,-.4,.1]],.03,10),0,0,e,I.steel),Si(s,.5,.52,e,.32,.24),qa(s,-.3,-.55,e,.6,3),bi(s,.4,-.58,e,4),Ae(s,"h2o",.1,-.55,-.24,e+.003),t.screen=[.5,.52,e+.006,.32,.24]}),sabatier:He((s,t)=>{let e=kn(s);s.add("foil",Z(.24,.24,.9,26),-.32,.08,e+.16,14263361);for(let n of[-.4,.56])s.add("metal",Z(.26,.22,.1,26),-.32,n,e+.16,I.steel);s.add("paint",Ee(Le(.2,.4,.04),[Le(.12,.32,.03)],.04,.008),-.32,.08,e+.41,2764598),s.add("glow",F(.12,.32,.01,.003),-.32,.08,e+.4,16738847),s.add("metal",Se([[-.32,.6,.16],[-.32,.68,.16],[.1,.68,.12],[.1,.3,.1],[.45,.1,.1],[.45,-.5,.1]],.026,10),0,0,e,I.steel),Si(s,.42,.42,e,.4,.3),Ae(s,"caution",.07,-.3,-.62,e+.003),qa(s,.4,-.5,e,.4,4),t.screen=[.42,.42,e+.006,.4,.3]}),heater:He((s,t)=>{let e=kn(s,14078403,.24);s.add("paint",Ee(Le(1.1,.9,.08),[Le(1,.8,.06)],.08,.015),0,.12,e+.03,I.slate),s.add("metal",F(1,.8,.02,.005),0,.12,e,13685720);for(let i=0;i<12;i++)s.add("metal",Z(.006,.006,.84,6),-.46+i*.084,.12,e+.075,I.steel);Ae(s,"caution",.07,.35,-.52,e+.003),bi(s,-.4,-.52,e,3);let n=new ee;Mi(5,.15,i=>n.add("glow",Z(.013,.013,.94,8),0,i,0,16734744,0,0,It/2)),t.coil=t.sub(n,0,.12,e+.035),t.coil.traverse(i=>{i.isMesh&&(i.material=t.cm=ei.glow.clone())})}),hydro:He((s,t)=>{s.add("paint",F(1.5,1.5,.06,.02),0,0,.03,13619916);for(let n of[-1,1])s.add("paint",F(.07,1.5,.5,.02),n*.715,0,.25,I.bone);for(let n of[-1,0,1])s.add("paint",F(1.4,.07,.5,.02),0,n*.715,.25,n?I.bone:12172726);for(let n of[0,1]){s.add("paint",F(1.34,.05,.4,.015),0,n*.715-.655+.04,.25,2830390);for(let i=0;i<4;i++)s.add("rubber",Z(.09,.07,.06,14),-.48+i*.32,n*.715-.64+.08,.26,1382170);s.add("metal",Se([[-.66,n*.715-.57,.08],[.66,n*.715-.57,.08]],.014,8),0,0,0,I.blue)}for(let n of[-1,1]){s.add("paint",Z(.016,.016,.5,8),n*.715,0,.58,I.gold);for(let i of[-.23,.23])s.add("metal",F(.03,.03,.08,.006),n*.715,i,.54,I.steel)}let e=new ee;for(let n of[0,1])for(let i of[.14,.32])e.add("glow",F(1.24,.012,.05,.004),0,n*.715-.05,i,16757464);t.light=t.sub(e),t.light.traverse(n=>{n.isMesh&&(n.material=t.lm=ei.glow.clone())}),t.plants=[];for(let n=0;n<2;n++)for(let i=0;i<4;i++){let r=new ee,a=new Jn(.085,.17,2,3);for(let l=0;l<11;l++){let c=a.clone(),h=c.attributes.position;for(let d=0;d<h.count;d++){let f=h.getY(d)/.17+.5,p=h.getX(d)*Math.sin(Math.min(f*2.6+.35,It))*1.25;h.setXYZ(d,p,f*.17,-f*f*.07+Math.abs(p)*.5)}c.computeVertexNormals();let u=.55+l%4*.15;r.at(0,l*.013,0,0,l*2.4,0,d=>d.add("leaf",c,0,0,.012,new kt(.13*u,.5*u,.1*u),.28+(1-l/11)*.85))}r.add("leaf",Z(.007,.01,.16,6),0,.06,0,5933626);let o=t.sub(r,-.48+i*.32,n*.715-.53,.26);o.rotation.y=i*1.7+n,t.plants.push(o)}}),galley:He((s,t)=>{let e=kn(s);s.add("paint",F(.92,.68,.06,.03),-.2,.3,e+.02,I.slate),s.add("metal",Ee(Le(.8,.56,.06),[Le(.6,.36,.05)],.05,.012),-.2,.3,e+.08,I.steel),s.add("glass",F(.6,.36,.012,.003),-.2,.3,e+.08,16767400),s.add("metal",Z(.018,.018,.6,10),-.2,.02,e+.13,I.steel,0,0,It/2),Si(s,.47,.42,e,.28,.3),bi(s,.47,.12,e,3);for(let i=0;i<4;i++)s.add("foil",F(.2,.28,.07,.03),-.5+i*.25,-.4,e+.06,[15263458,14263361,15263458,12112104][i]),s.add("paint",F(.12,.09,.004,.001),-.5+i*.25,-.36,e+.097,I.white);s.add("metal",F(1.05,.04,.03,.008),-.12,-.32,e+.11,I.steel),s.add("metal",Z(.03,.03,.1,12),.52,-.36,e+.05,I.steel,It/2),t.screen=[.47,.42,e+.006,.28,.3];let n=new ee;n.add("glow",F(.56,.32,.01,.003),0,0,0,16747056),t.fire=t.sub(n,-.2,.3,e+.056)}),bunk:He((s,t)=>{s.add("paint",F(1.5,1.5,.05,.02),0,0,.03,I.slate),s.add("cloth",F(.98,1.44,.16,.075),0,0,.12,I.blue),s.add("cloth",F(.86,1.02,.14,.065),0,-.16,.19,4485791),s.add("cloth",F(.56,.26,.13,.06),0,.53,.21,I.white);for(let e of[-.45,.05])s.add("cloth",F(1.36,.07,.02,.008),0,e,.268,2303789),s.add("metal",F(.1,.1,.025,.008),.2,e,.275,I.steel);s.add("metal",Z(.012,.012,1,8),.02,-.15,.265,I.steel),s.add("lamp",F(.24,.05,.03,.01),.56,.6,.09,16767392),s.add("paint",F(.2,.3,.08,.02),-.62,.3,.08,I.bone)}),locker:He((s,t)=>{s.add("paint",F(1.5,1.5,.4,.03),0,0,.2,I.slate),s.add("paint",F(1.38,1.38,.02,.005),0,0,.4,1382170);let e=n=>{let i=new ee;i.add("paint",F(.7,1.42,.05,.02),n*-.35,0,0,I.bone),i.add("paint",F(.52,.5,.02,.01),n*-.35,.36,.03,14078403),i.add("paint",F(.52,.5,.02,.01),n*-.35,-.36,.03,14078403),i.add("paint",Z(.016,.016,.4,8),n*-.63,0,.09,I.gold);for(let r of[-.18,.18])i.add("metal",F(.03,.03,.08,.006),n*-.63,r,.05,I.steel);return n>0?Ae(i,"bar",.1,-.35,.36,.0415):Ae(i,"pn",.04,.35,.36,.0415),i};t.d1=t.sub(e(-1),-.71,0,.43),t.d2=t.sub(e(1),.71,0,.43)}),battery:He((s,t)=>{let e=kn(s,I.slate,.3);t.bars=[];for(let n=0;n<6;n++){let i=(n%3-1)*.42,r=n<3?.3:-.34;s.add("paint",F(.37,.56,.14,.025),i,r,e+.04,13195052),s.add("paint",F(.37,.1,.15,.02),i,r+.2,e+.042,2303789);for(let a of[-.1,.1])s.add("metal",Z(.024,.024,.05,10),i+a,r+.2,e+.13,14197338,It/2)}s.add("rubber",Se([[-.52,.5,.14],[-.4,.56,.17],[-.1,.56,.17],[.02,.5,.14]],.02,8),0,0,e,I.orange),s.add("rubber",Se([[-.1,.5,.14],[0,.62,.17],[.3,.6,.17],[.42,.5,.14]],.02,8),0,0,e,I.dark),Ae(s,"volt",.08,0,-.67,e+.003);for(let n=0;n<6;n++){let i=new ee;i.add("glow",F(.24,.035,.01,.003),0,0,0,7012272),t.bars.push(t.sub(i,(n%3-1)*.42,(n<3?.3:-.34)-.12,e+.114))}}),furnace:He((s,t)=>{let e=kn(s,4869974,.32);s.add("paint",F(1,1,.1,.04),-.12,.12,e+.04,2830133),s.add("metal",Ee(_i(32,.44),[_i(32,.3)],.12,.02),-.12,.12,e+.12,10133672),s.add("rubber",Z(.31,.31,.02,32),-.12,.12,e+.07,526346,It/2);for(let i=0;i<12;i++){let r=i/12*It*2;s.add("metal",Z(.02,.02,.03,6,.004),-.12+Math.cos(r)*.37,.12+Math.sin(r)*.37,e+.185,7172987,It/2)}for(let i=0;i<4;i++)s.add("metal",_e(.29-i*.008,.018,34,8),-.12,.12,e+.09+i*.03,13136954);for(let i of[-1,1])s.add("metal",Se([[-.12+i*.28,.12,.1],[-.12+i*.46,-.2,.12],[-.12+i*.46,-.6,.06]],.024,8),0,0,e,13136954);Si(s,.54,.44,e,.24,.3),bi(s,.54,.16,e,2),Ae(s,"caution",.075,-.12,-.6,e+.003),qa(s,.54,-.25,e,.22,7),t.screen=[.54,.44,e+.006,.24,.3];let n=new ee;n.add("glow",gn(.15,20,14),0,0,0,16742946),t.melt=t.sub(n,-.12,.12,e+.14),t.melt.traverse(i=>{i.isMesh&&(i.material=t.mm=ei.glow.clone())})}),research:He((s,t)=>{let e=kn(s,I.bone,.26);s.add("paint",F(1.3,.08,.56,.02),0,-.42,e+.24,I.slate),s.add("metal",F(1.24,.02,.5,.006),0,-.375,e+.24,13685720);for(let i of[-.55,.55])s.add("metal",F(.05,.3,.05,.01),i,-.56,e+.1,I.steel,.7);Si(s,0,.3,e,1.1,.62),s.add("paint",F(.2,.1,.2,.02),-.48,-.32,e+.16,2764598),s.add("metal",Se([[-.48,-.3,.16],[-.48,.02,.2],[-.3,.08,.3],[-.12,-.02,.3]],.018,8),0,0,e,I.steel),s.add("paint",Z(.05,.035,.1,14),-.1,-.07,e+.3,2764598,0,0,.5),s.add("glow",gn(.018,8,6),-.085,-.12,e+.3,5886207),bi(s,.4,-.08,e,5,.075),s.add("rubber",_e(.12,.012,24,6),0,-.36,e+.28,I.dark,It/2),t.screen=[0,.3,e+.006,1.1,.62];let n=new ee;n.add("glow",F(.26,.002,.26,5e-4),0,0,0,5886207),t.scan=t.sub(n,0,-.3,e+.28),t.slot=ot(0,-.24,e+.28)}),nav:He((s,t)=>{let e=kn(s,3817802,.22);Si(s,0,.22,e+.02,1.28,.84),s.add("paint",F(1.36,.92,.04,.02),0,.22,e,1382170),s.add("paint",F(1.2,.07,.4,.02),0,-.42,e+.2,I.slate,.35),Mi(12,.062,(n,i)=>{for(let r=0;r<3;r++)s.add("paint",F(.05,.014,.05,.005),n-.16,-.36-r*.021,e+.13+r*.062,i>9?I.orange:13617853,.35)}),s.add("rubber",Z(.05,.06,.04,16),.45,-.38,e+.22,I.dark,.35),s.add("rubber",Os(.024,.12),.45,-.29,e+.25,I.dark,.35),s.add("glow",gn(.012,8,6),.45,-.205,e+.28,16732208),Xa(s,-.4,-.62,e+.004,[5898138,16757575,5898138,5898138,16757575]),bi(s,.2,-.62,e,6),t.screen=[0,.22,e+.03,1.28,.84]}),monitor:He((s,t)=>{let e=kn(s,3817802,.12);s.add("paint",F(1.36,1,.04,.02),0,.14,e,1382170),Si(s,0,.14,e+.02,1.28,.92),bi(s,-.3,-.55,e,6),Xa(s,.35,-.55,e+.004,[5898138,5898138,16757575,5898138]),s.add("rubber",Z(.05,.05,.03,20),.6,-.55,e+.01,I.dark,It/2),t.screen=[0,.14,e+.03,1.28,.92]}),solar:He((s,t)=>{s.add("metal",Ee(Le(1.6,1.6,.2),[],.1,.02),0,0,.06,I.steel),s.add("paint",Z(.4,.5,.28,28),0,0,.24,I.white,It/2),s.add("metal",Z(.44,.44,.06,28),0,0,.42,9409691,It/2);for(let n=0;n<8;n++){let i=n*It/4;s.add("metal",Z(.03,.03,.04,6),Math.cos(i)*.6,Math.sin(i)*.6,.12,9409691,It/2)}let e=new ee;e.add("paint",Z(.3,.36,.2,24),0,0,.55,I.white,It/2),e.add("foil",F(.9,.3,.3,.04),0,0,.72,14263361),e.add("paint",F(2.9,.16,.14,.02),0,0,.86,I.white),t.rot=t.sub(e),t.leaves=[],t.extra=n=>{for(let r=0;r<8;r++){let a=new ee;for(let l of[-1,1]){a.add("solar",F(1.32,.012,.86,.002),l*.74,0,.45,16777215),a.add("metal",F(1.36,.02,.025,.005),l*.74,0,.012,I.steel),a.add("metal",F(1.36,.02,.025,.005),l*.74,0,.888,I.steel);for(let c of[.07,1.41])a.add("metal",F(.022,.02,.9,.004),l*c,0,.45,I.steel)}let o=a.mesh(ei);t.rot.add(o),t.leaves.push(o)}let i=new ee;i.add("metal",Z(.035,.035,1,10),0,0,.5,I.steel,It/2);for(let r=0;r<9;r++)i.add("metal",Z(.05,.05,.012,10),0,0,r/8,10133672,It/2);t.boom=i.mesh(ei),t.boom.position.z=.9,t.rot.add(t.boom)}}),radiator:He((s,t)=>{s.add("metal",Ee(Le(1.6,1,.1),[],.1,.02),0,0,.06,I.steel),s.add("paint",F(2.6,.34,.2,.04),0,0,.2,I.white);for(let e of[-.24,.24])s.add("metal",Z(.05,.05,2.9,14),0,e,.22,13141322,0,0,It/2);s.add("rubber",Se([[-.6,.3,.1],[-1.2,.4,.15],[-1.42,.24,.22]],.035,8),0,0,0,I.dark),t.leaves=[],t.extra=e=>{for(let n=0;n<4;n++){let i=new ee;i.add("paint",F(3.1,.035,.9,.012),0,0,.46,16185076);for(let a=0;a<10;a++)for(let o of[-1,1])i.add("paint",Z(.016,.016,.88,6),-1.4+a*.311,o*.02,.46,15001318,It/2);for(let a of[-1,1])i.add("metal",Z(.03,.03,.92,8),a*1.56,0,.46,13141322,It/2);i.add("metal",Z(.028,.028,3,8),0,0,0,I.steel,0,0,It/2);let r=i.mesh(ei);e.add(r),t.leaves.push(r)}}}),net:He((s,t)=>{s.add("metal",Ee(Le(1.6,1.6,.2),[],.1,.02),0,0,.06,I.steel),s.add("paint",Z(.3,.42,.3,22),0,0,.24,I.white,It/2),s.add("glow",_e(.31,.012,26,6),0,0,.36,16757575);let e=1.9,n=3.2,i=8;for(let r=0;r<i;r++){let a=r/i*It*2+It/8,o=a+It/4,l=Math.cos(a),c=Math.sin(a);s.add("metal",Se([[l*.3,c*.3,.3],[l*1.1,c*1.1,.9],[l*1.72,c*1.72,2],[l*e,c*e,n]],.035,8),0,0,0,I.steel),s.add("metal",Se([[l*e,c*e,n],[Math.cos(o)*e,Math.sin(o)*e,n]],.04,8,2),0,0,0,I.gold),s.add("paint",gn(.075,12,8),l*e,c*e,n,I.orange)}for(let r=1;r<11;r++){let a=r/11,o=.3+(e-.3)*Math.pow(a,.62),l=.3+(n-.3)*a;s.add("cloth",_e(o*.985,.008,32,4),0,0,l,15255690)}for(let r=0;r<40;r++){let a=r/40*It*2,o=[];for(let l=0;l<=6;l++){let c=l/6,h=(.3+(e-.3)*Math.pow(c,.62))*.985,u=a+c*.5*(r%2?1:-1);o.push([Math.cos(u)*h,Math.sin(u)*h,.3+(n-.3)*c])}s.add("cloth",Se(o,.007,4,12),0,0,0,15255690)}}),dish:He((s,t)=>{s.add("metal",Ee(Le(1.4,1.4,.2),[],.1,.02),0,0,.06,I.steel),s.add("paint",Z(.2,.3,.9,22),0,0,.5,I.white,It/2),s.add("foil",F(.6,.5,.4,.05),0,.3,.32,14263361);let e=new ee;e.add("paint",F(.3,.5,.3,.04),0,0,0,I.slate);let n=[];for(let i=0;i<=8;i++){let r=i/8*1.45;n.push([r,r*r*.25])}for(let i=8;i>=0;i--){let r=i/8*1.45;n.push([r,r*r*.25-.03])}e.at(0,0,.25,It/2-.5,0,0,i=>{i.add("paint",Fr(n,40),0,0,0,I.white),i.add("metal",_e(1.45,.025,48,8),0,.52,0,I.steel,It/2);for(let r=0;r<3;r++){let a=r/3*It*2;i.add("metal",Se([[Math.cos(a)*1.2,.36,Math.sin(a)*1.2],[0,1.1,0]],.018,6,2),0,0,0,I.steel)}i.add("foil",Z(.09,.13,.2,16),0,1.1,0,14263361)}),t.rot=t.sub(e,0,0,1)}),thruster:He((s,t)=>{s.add("metal",Ee(Le(1.8,1.8,.2),[],.12,.02),0,0,.07,I.steel),s.add("foil",Z(.75,.85,.7,30),0,0,.5,14263361,It/2);for(let n=0;n<4;n++){let i=n*It/2+It/4;s.add("paint",gn(.32,20,14),Math.cos(i)*.92,Math.sin(i)*.92,.42,I.white),s.add("metal",_e(.325,.02,28,6),Math.cos(i)*.92,Math.sin(i)*.92,.42,I.steel)}let e=[[.16,0],[.13,.16],[.2,.36],[.36,.7],[.55,1.15],[.66,1.55],[.64,1.55],[.53,1.15],[.34,.7],[.18,.36],[.1,.16]];s.add("metal",Fr(e,40),0,0,.85,7827562,It/2);for(let n of[[.2,.36],[.36,.7],[.55,1.15]])s.add("metal",_e(n[0]+.01,.018,36,6),0,0,.85+n[1],11569754);for(let n=0;n<6;n++){let i=n/6*It*2;s.add("metal",Se([[Math.cos(i)*.5,Math.sin(i)*.5,.8],[Math.cos(i)*.4,Math.sin(i)*.4,1.1],[Math.cos(i)*.22,Math.sin(i)*.22,1.2]],.02,6),0,0,0,I.steel)}t.nozzle=2.4}),tank:He((s,t)=>{s.add("metal",Ee(Le(1.6,1.6,.2),[],.1,.02),0,0,.06,I.steel),s.add("foil",Os(1.05,1.1,34),0,0,1.85,15263458,It/2);for(let e of[1.2,1.85,2.5])s.add("metal",_e(1.065,.035,44,8),0,0,e,I.steel);for(let e=0;e<4;e++){let n=e*It/2+It/4;s.add("metal",Se([[Math.cos(n)*.7,Math.sin(n)*.7,.1],[Math.cos(n)*1.12,Math.sin(n)*1.12,.9],[Math.cos(n)*1.12,Math.sin(n)*1.12,2.7]],.04,8),0,0,0,I.steel)}s.add("metal",Z(.14,.2,.2,18),0,0,3.5,I.steel,It/2),s.add("paint",F(.7,.3,.03,.01),0,0,0,I.white)}),rtg:He((s,t)=>{s.add("metal",Ee(Le(1.4,1.4,.2),[],.1,.02),0,0,.06,I.steel),s.add("metal",Z(.12,.2,.7,16),0,0,.4,I.steel,It/2),s.add("paint",Z(.42,.42,1.9,28),0,0,1.7,3817286,It/2);for(let e=0;e<12;e++)s.at(0,0,1.7,0,0,e/12*It*2,n=>n.add("paint",F(.5,.02,1.8,.006),.66,0,0,2830133));for(let e of[.95,1.7,2.45])s.add("glow",_e(.425,.01,34,6),0,0,e,16734751);s.add("metal",Z(.3,.42,.16,28),0,0,2.72,I.steel,It/2)}),laser:He((s,t)=>{s.add("metal",Ee(Le(1.6,1.6,.2),[],.1,.02),0,0,.06,I.steel),s.add("paint",Z(.55,.65,.4,30),0,0,.3,I.white,It/2);let e=new ee;for(let n of[-1,1])e.add("paint",F(.14,.5,.9,.04),n*.48,0,.4,I.slate);e.add("metal",Z(.52,.52,.08,30),0,0,.04,I.steel,It/2),t.rot=t.sub(e,0,0,.52),t.extra=n=>{let i=new ee;i.add("paint",Z(.3,.3,1.2,28),0,0,.1,I.white,It/2),i.add("metal",Z(.33,.33,.08,28),0,0,.66,I.steel,It/2),i.add("metal",Z(.33,.33,.08,28),0,0,-.4,I.steel,It/2),i.add("glow",Z(.2,.2,.01,28),0,0,.705,6966015,It/2),i.add("glass",Z(.27,.27,.02,28),0,0,.72,13623551,It/2),i.add("foil",F(.4,.3,.5,.05),0,.38,-.1,14263361),t.gun=i.mesh(ei),t.gun.position.z=.72,t.rot.add(t.gun)}})};function Oi(s){let t=ay[s]();return t.userData.type=s,t}var te=Math.PI,Bi=(()=>{let s=(n,i,r)=>{let a=Math.imul(n,374761393)^Math.imul(i,668265263)^Math.imul(r,873357470);return a=Math.imul(a^a>>>13,1274126177),((a^a>>>16)>>>0)/4294967296},t=n=>n*n*(3-2*n),e=(n,i,r)=>n+(i-n)*r;return(n,i,r)=>{let a=Math.floor(n),o=Math.floor(i),l=Math.floor(r),c=t(n-a),h=t(i-o),u=t(r-l);return e(e(e(s(a,o,l),s(a+1,o,l),c),e(s(a,o+1,l),s(a+1,o+1,l),c),h),e(e(s(a,o,l+1),s(a+1,o,l+1),c),e(s(a,o+1,l+1),s(a+1,o+1,l+1),c),h),u)}})(),Mc=(s,t,e,n=4)=>{let i=.5,r=0;for(let a=0;a<n;a++)r+=i*Bi(s,t,e),s=s*2.03+3.1,t=t*2.03+1.7,e=e*2.03+8.3,i*=.5;return r},wi=(s,t,e,n,i,r=0)=>{let a=new Ji(1,t),o=a.attributes.position,l=ot();for(let c=0;c<o.count;c++){l.fromBufferAttribute(o,c);let h=s*(1-e/2+e*Mc(l.x*n+i,l.y*n,l.z*n,4));if(r){let u=Math.max(Math.abs(l.x+.3*l.y),Math.abs(l.y),Math.abs(l.z-.2*l.x));h*=1-r+r*.75/u}l.multiplyScalar(h),o.setXYZ(c,l.x,l.y,l.z)}return a.deleteAttribute("uv"),a.setAttribute("uv",new Vt(new Float32Array(o.count*2),2)),a.computeVertexNormals(),fp(a)};function fp(s){s.deleteAttribute("normal");let t=za(s,1e-5);return t.computeVertexNormals(),t}var $a=(s,t,e,n,i=18,r=0)=>{let a=new Jn(s,t,i,i),o=a.attributes.position;for(let l=0;l<o.count;l++){let c=o.getX(l),h=o.getY(l);o.setXYZ(l,c+(Bi(c*6,h*6,n+9)-.5)*e*.5,h+(Bi(c*6+4,h*6,n)-.5)*e*.5,(Mc(c*5+n,h*5,1)-.5)*e*2.4+Math.sin(c*r)*.1)}return a.computeVertexNormals(),a},_c=(s,t,e,...n)=>{let i=e.clone(),r=i.attributes.normal,a=i.index;for(let o=0;o<r.count;o++)r.setXYZ(o,-r.getX(o),-r.getY(o),-r.getZ(o));if(a)for(let o=0;o<a.count;o+=3){let l=a.getX(o);a.setX(o,a.getX(o+1)),a.setX(o+1,l)}s.add(t,e,...n),s.add(t,i,...n)},oy={scrap:(s,t=0)=>{if(t%3===0){_c(s,"metal",$a(.9,.62,.12,3,12,3),0,0,0,12896462);for(let e=0;e<3;e++)s.add("metal",F(.05,.56,.06,.008),-.3+e*.3,0,.06,10133672,0,.1,0);for(let e=0;e<6;e++)s.add("metal",Z(.012,.012,.02,6),-.35+e*.14,.25,.05,7370366,te/2)}else if(t%3===1){s.add("metal",F(1,.1,.012,.003),0,.05,0,I.steel),s.add("metal",F(1,.012,.1,.003),0,0,.05,I.steel),_c(s,"paint",$a(.42,.4,.1,8,8,4),.2,.2,.03,I.white);for(let e=0;e<6;e++)s.add("rubber",Z(.02,.02,.014,8),-.4+e*.16,.055,.001,I.dark,te/2)}else _c(s,"paint",$a(.72,.72,.08,5,12,2),0,0,0,I.white),s.add("metal",Ee(Le(.5,.5,.1),[_i(20,.14)],.04,.006),0,0,.05,10133672),s.add("foil",F(.24,.2,.12,.04),.18,-.2,-.06,14263361,.3,.4,0)},polymer:(s,t=0)=>{if(t%2===0){s.add("paint",F(.46,.58,.24,.05),0,0,0,5211821),s.add("paint",F(.36,.2,.26,.03),0,-.08,0,4158104),s.add("paint",Z(.055,.055,.08,14),.13,.32,0,I.dark),s.add("paint",Se([[-.18,.28,0],[-.16,.38,0],[0,.38,0],[.02,.28,0]],.024,8),0,0,0,4158104);for(let e=0;e<3;e++)s.add("paint",F(.34,.016,.25,.005),0,.1+e*.05,0,4158104)}else{s.add("paint",Z(.2,.2,.7,22),0,0,0,14209728,0,0,te/2);for(let e of[-.3,0,.3])s.add("paint",Z(.22,.22,.06,22),e,0,0,I.orange,0,0,te/2);s.add("rubber",Z(.15,.15,.72,18),0,0,0,1382170,0,0,te/2)}},foil:(s,t=0)=>{_c(s,"foil",$a(.95,.8,.34,2+t*7,18,3),0,0,0,t%2?15263458:14723134)},wire:s=>{for(let t=0;t<7;t++)s.add("rubber",_e(.2+t%3*.016,.02,30,7),t%2*.02,t%3*.012,(t-3)*.026,[I.orange,1776928,13157042][t%3],.06*(t%3-1),.05*(t%2),0);for(let t of[0,2.1,4.2])s.add("paint",F(.09,.04,.23,.01),Math.cos(t)*.215,Math.sin(t)*.215,0,15262936,0,0,t);s.add("rubber",Se([[.2,.06,.08],[.36,.12,.12],[.42,.3,.05]],.019,7),0,0,0,I.orange),s.add("metal",Z(.03,.03,.08,12),.425,.33,.05,14197338)},ice:(s,t=0)=>{s.add("ice",wi(.3,3,.7,1.8,4+t*5,.5),0,0,0,14085370),s.add("ice",wi(.14,2,.7,2.2,9+t,.5),.22,.12,.05,15135996),s.add("ice",wi(.1,2,.7,2.2,19+t,.5),-.2,-.14,.1,15135996)},can:s=>{s.add("paint",Z(.24,.24,.66,28),0,0,0,I.white);for(let t of[-.32,.32])s.add("metal",Z(.255,.255,.08,28),0,t,0,I.steel),s.add("metal",Z(.2,.2,.05,24),0,t*1.12,0,9409691);s.add("paint",Z(.246,.246,.12,28),0,.1,0,I.orange);for(let t=0;t<4;t++)s.add("metal",F(.03,.66,.03,.006),Math.cos(t*te/2)*.25,0,Math.sin(t*te/2)*.25,I.steel);s.add("metal",Z(.015,.015,.26,8),0,.42,0,I.steel,0,0,te/2),s.add("glow",gn(.024,10,8),0,-.02,.25,16757575)},iron:s=>{s.add("rock",wi(.17,3,.8,2,2,.4),0,0,0,9071192);for(let t=0;t<5;t++)s.add("metal",wi(.05,2,.7,2,t*3,.4),Math.cos(t*1.3)*.13,Math.sin(t*1.3)*.11,.06+t%2*.05,12101784)},silica:s=>{s.add("rock",wi(.16,3,.8,2,7,.4),0,0,0,12104874);for(let t=0;t<6;t++)s.add("ice",Z(0,.035,.16,6,0),Math.cos(t)*.09,.1+t%2*.02,Math.sin(t)*.09,15787736,Math.sin(t)*.6,0,-Math.cos(t)*.6)},titanium:s=>{for(let t of[-.07,.07])s.add("metal",F(.7,.02,.11,.004),0,t,0,10261644);s.add("metal",F(.7,.13,.015,.003),0,0,0,9077628);for(let t=0;t<4;t++)s.add("rubber",Z(.034,.034,.018,12),-.24+t*.16,0,0,I.dark,te/2);s.add("metal",F(.09,.19,.15,.01),.34,0,0,11577246)},lithium:s=>{s.add("paint",F(.22,.34,.13,.02),0,0,0,13195052),s.add("paint",F(.225,.08,.135,.015),0,.13,0,I.graph);for(let t of[-.06,.06])s.add("metal",Z(.02,.02,.05,10),t,.19,0,14197338);Ae(s,"volt",.05,0,-.03,.0665)},chip:s=>{s.add("paint",F(.34,.26,.016,.004),0,0,0,1923644),s.add("rubber",F(.1,.1,.02,.004),-.04,.02,.016,1118997);for(let[t,e,n,i]of[[.09,.07,.06,.04],[.09,-.02,.05,.06],[-.12,-.07,.05,.04],[0,-.08,.08,.03]])s.add("rubber",F(n,i,.018,.003),t,e,.014,1382170);for(let t=0;t<5;t++)s.add("metal",Z(.008,.008,.02,8),.13,-.09+t*.02,.015,I.steel,te/2);s.add("metal",F(.24,.016,.012,.002),0,-.125,.006,14725200),s.add("metal",Ee(Le(.36,.28,.01),[Le(.31,.23)],.024,.004),0,0,0,I.steel)},alloy:s=>{let t=[[-.17,-.05],[.17,-.05],[.14,.05],[-.14,.05]].map(e=>new it(...e));s.add("metal",Ee(t,[],.16,.012),0,0,0,13949150),s.add("metal",F(.18,.012,.08,.004),0,.05,0,12633290)},steel:s=>{for(let t=0;t<3;t++)s.add("metal",F(.36,.02,.26,.004),0,t*.026-.026,0,8225418,0,t*.09,0)},glass:s=>{s.add("glass",Z(.17,.17,.03,34,.006),0,0,0,13625599,te/2),s.add("glass",Z(.165,.165,.024,34,.006),0,0,0,13625599,te/2),s.add("metal",_e(.172,.013,40,8),0,0,0,I.steel)},seedp:s=>{s.add("paint",F(.2,.27,.03,.012),0,0,0,13215864),s.add("paint",F(.14,.1,.006,.002),0,.04,.016,I.white),s.add("leaf",gn(.03,12,8),0,.04,.02,11043922,0,0,0,1.2,.9,.4)},seedl:s=>{s.add("paint",F(.2,.27,.03,.012),0,0,0,8034906),s.add("paint",F(.14,.1,.006,.002),0,.04,.016,I.white),s.add("leaf",gn(.03,12,8),0,.04,.02,5016108,0,0,0,1,1.1,.4)},potato:s=>s.add("rock",wi(.1,3,.5,1.4,3),0,0,0,14727296,0,0,0,1.35,1,1),lettuce:s=>{for(let t=0;t<9;t++){let e=$a(.17,.2,.07,t,8,9);s.at(0,0,0,0,t*2.4,0,n=>n.add("leaf",e,0,.06,.02+t*.007,new kt(.12+t*.012,.4+t*.02,.08),-.25-t*.05))}},ration:s=>{s.add("foil",F(.24,.1,.05,.018),0,0,0,15263458),s.add("paint",F(.15,.102,.052,.016),0,0,0,I.orange)},meal:s=>{s.add("foil",F(.28,.2,.05,.02),0,0,0,13685720),s.add("paint",F(.24,.16,.02,.008),0,0,.025,I.graph),s.add("rock",gn(.045,12,8),-.05,.02,.035,14727296,0,0,0,1.2,1,.6),s.add("rock",gn(.04,12,8),-.03,-.04,.035,14727296,0,0,0,1.2,1,.6),s.add("leaf",F(.09,.11,.03,.014),.06,0,.035,5016108)},pouch:s=>{s.add("foil",F(.18,.26,.07,.03),0,0,0,12112104),s.add("paint",F(.11,.11,.072,.008),0,-.02,0,I.white),s.add("paint",Z(.014,.014,.1,10),0,.17,0,I.blue)},patch:s=>{s.add("metal",Z(.13,.13,.02,26),0,0,0,I.steel,te/2),s.add("rubber",_e(.115,.016,30,8),0,0,-.012,I.orange),s.add("paint",F(.09,.03,.02,.006),0,0,.018,I.graph)},n2:s=>{s.add("paint",Os(.09,.26,22),0,0,0,I.white),s.add("paint",Z(.093,.093,.06,22),0,.06,0,4158104),s.add("metal",Z(.03,.03,.07,12),0,.24,0,I.steel),s.add("metal",_e(.045,.01,16,6),0,.28,0,I.gold,te/2)},crate:s=>{s.add("paint",F(.7,.5,.5,.03),0,0,0,I.slate);for(let t of[-1,1])s.add("paint",F(.06,.54,.54,.012),t*.3,0,0,I.orange),s.add("metal",F(.07,.09,.03,.008),t*.16,.1,.26,I.steel);s.add("rubber",F(.72,.014,.52,.003),0,.1,0,I.dark),s.add("paint",Z(.014,.014,.24,8),0,-.05,.3,I.gold,0,0,te/2),Ae(s,"bar",.1,0,-.14,.2515),s.add("glow",F(.05,.012,.006,.002),0,.16,.252,7012272)},puncture:s=>{s.add("rubber",Z(.03,.03,.012,10,.001),0,0,0,328965,te/2);for(let t=0;t<9;t++){let e=t*.7;s.at(0,0,0,0,0,e,n=>n.add("metal",F(.035,.016,.006,.002),.04,0,.008,13159634,0,-.6,0))}s.add("glow",_e(.034,.004,14,5),0,0,.004,16738858)}};function ni(s,t,e=0){let n=new ee;oy[s](n,e);let i=n.mesh(t);return i.userData.item=s,i}function bc(s,t,e=6.5){let n=1+Bi(t,1,1)*.5,i=.8+Bi(t,2,1)*.3,r=d=>{let f=d.x/n,p=d.y/i,x=d.z,g=e*(.72+.62*Mc(f*1.3+t,p*1.3,x*1.3,3));for(let m=0;m<7;m++){let v=Bi(t+m,5,1)*2-1,M=Bi(t+m,7,2)*2-1,_=Bi(t+m,9,3)*2-1,w=Math.hypot(v,M,_)||1,b=Math.acos(Math.min(1,(d.x*v+d.y*M+d.z*_)/w)),y=.2+.35*Bi(t+m,3,3),S=b/y;S<1.35&&(g-=e*y*.22*(S<1?1-S*S*1.35:-.35*(1.35-S)/.35))}return g+(Mc(d.x*7+t,d.y*7,d.z*7,4)-.5)*e*.11},a=new Ji(1,48),o=a.attributes.position,l=ot();for(let d=0;d<o.count;d++)l.fromBufferAttribute(o,d).normalize(),l.multiplyScalar(r(l)),o.setXYZ(d,l.x,l.y,l.z);a.deleteAttribute("uv");let c=fp(a);c.setAttribute("uv",new Vt(new Float32Array(c.attributes.position.count*2),2));let h=new ee;return h.add("rock",c,0,0,0,10721936),{mesh:h.mesh(s),rad:r}}function pp(s,t,e){let n=new ee,i=ls(e);if(t==="ice")for(let r=0;r<6;r++)n.add("ice",wi(.22+i()*.22,2,.7,2,r+e,.5),(i()-.5)*.8,i()*.2,(i()-.5)*.8,14085370);else if(t==="iron")for(let r=0;r<7;r++)n.add("metal",wi(.18+i()*.2,2,.8,2,r+e,.45),(i()-.5)*.8,i()*.16,(i()-.5)*.8,12098694),n.add("rock",wi(.2+i()*.12,2,.8,2,r+e+40,.4),(i()-.5)*.9,0,(i()-.5)*.9,8016962);else for(let r=0;r<14;r++)n.add("ice",Z(.01,.05+i()*.06,.3+i()*.5,6,.004),(i()-.5)*.7,.12,(i()-.5)*.7,15916228,(i()-.5)*1.1,0,(i()-.5)*1.1);return n.mesh(s)}function Mu(s,t){let e=new ee;if(t==="titanium"){for(let n of[-1,1])e.add("metal",Z(.05,.05,1.6,10),n*.3,.2,0,10524816,te/2);for(let n=0;n<5;n++)e.add("metal",Z(.028,.028,.72,8),0,.2,-.6+n*.3,10524816,0,n%2?.5:-.5,te/2)}else if(t==="lithium"){e.add("paint",F(.9,.3,.7,.03),0,.15,0,I.slate);for(let n=0;n<6;n++)e.add("paint",F(.22,.1,.28,.02),-.27+n%3*.27,.33,n<3?-.16:.16,13195052)}else{e.add("paint",F(.9,.3,.7,.03),0,.15,0,3817802);for(let n=0;n<5;n++)e.add("paint",F(.02,.16,.56,.004),-.3+n*.15,.34,0,1927748);e.add("rubber",Se([[.45,.15,.1],[.6,.2,.3],[.5,.02,.5]],.025,7),0,0,0,I.orange)}return e.mesh(s)}function Sc(s){let t=new ee;t.add("foil",F(2.6,2.6,4.2,.14),0,0,0,14263361);for(let e of[-1,1])for(let n of[-1,1])t.add("metal",F(.14,.14,4.3,.02),e*1.27,n*1.27,0,I.steel);t.add("paint",F(2,.06,3.4,.02),0,1.33,0,I.white),t.add("paint",F(.06,1.9,3.2,.02),1.33,0,0,I.white);for(let e=0;e<5;e++)t.add("paint",F(.03,.24,2.9,.01),1.37,-.7+e*.35,0,14606046);return t.add("metal",Z(.5,.5,.5,28),0,0,2.3,I.steel,te/2),t.add("metal",Fr([[.2,0],[.42,.4],[.6,.9],[.58,.9],[.4,.4],[.16,0]],30),0,0,-2.1,7827562,-te/2),t.mesh(s)}function dp(s,t,e,n,i,r,a=.0146,o=0,l=0){s.at(t,l,e,0,o,0,c=>{let h=ot(),u=i[0];[.044*n,.036*n,.024*n].forEach((f,p)=>{p&&(u+=i[p]);let x=ot(0,-Math.sin(u),-Math.cos(u)),g=h.clone().addScaledVector(x,f/2),m=a*(1-p*.06);c.add("cloth",Os(m,f,12),g.x,g.y,g.z,r,-te/2-u,0,0),p<2&&c.add("cloth",gn(m*1,12,8),g.x+x.x*f/2,g.y+x.y*f/2,g.z+x.z*f/2,r),p<2?c.add("rubber",F(m*1.35,f*.5,.006,.0028),g.x-x.x,g.y+Math.cos(u)*m*.92,g.z-Math.sin(u)*m*.92,4870748,-te/2-u,0,0):c.add("rubber",Os(m*1.05,f*.55,10),g.x+x.x*.006,g.y+x.y*.006,g.z+x.z*.006,11842476,-te/2-u,0,0),h.addScaledVector(x,f)})})}function bu(s,t=1,e="grip"){let n=new ee,i=15131610,r={grip:[[.25,1.35,1.2],[.3,1.4,1.2],[.35,1.4,1.2],[.42,1.4,1.1]],open:[[.12,.22,.2],[.08,.2,.18],[.1,.22,.2],[.18,.28,.22]],pinch:[[.5,.7,.5],[.55,.75,.5],[.7,.9,.7],[.8,1,.8]]}[e];n.add("cloth",F(.098,.036,.098,.016),0,0,.002,i),n.add("cloth",F(.088,.018,.07,.008),0,.02,0,14078664),n.add("rubber",F(.082,.012,.078,.005),0,-.019,0,6976122),n.add("rubber",F(.07,.008,.018,.003),0,.031,-.022,4870748);for(let o=0;o<4;o++)dp(n,t*(-.036+o*.0245),-.044,[.95,1.05,1,.82][o],r[o],i,.0146,0,.002);n.at(t*-.046,-.012,.012,0,t*.72,t*(e==="grip"?.75:.35),o=>dp(o,0,0,1.05,e==="open"?[.05,.2,.15]:[.3,.5,.55],i,.0155)),n.add("metal",Z(.052,.052,.022,30,.004),0,.002,.072,10134188,te/2),n.add("metal",Z(.056,.056,.01,30,.003),0,.002,.088,4157342,te/2),n.add("metal",F(.016,.012,.034,.003),0,.056,.08,I.steel);let a=[[.046,0]];for(let o=0;o<=26;o++){let l=o/26;a.push([.054+l*.022+Math.sin(o*1.9)*.003+(o%3===0?.0025:0),l*.5])}return n.add("cloth",new Es(a.map(o=>new it(...o)),28),0,.002,.092,i,te/2),n.add("cloth",Z(.0705,.068,.03,28,.004),0,.002,.26,I.orange,te/2),n.add("paint",F(.07,.012,.05,.005),0,.066,.17,2764598),n.add("glow",F(.05,.002,.03,8e-4),0,.073,.17,4165568),n.mesh(s,!1)}var _u=s=>{s.add("rubber",F(.034,.115,.042,.012),0,-.055,0,1711135,.22);for(let t=0;t<4;t++)s.add("rubber",F(.037,.008,.044,.003),0,-.03-t*.02,.003+t*.0045,2830133,.22);s.add("metal",F(.008,.03,.012,.003),0,-.02,-.038,I.steel,-.2)},Ya={grapple:s=>{let t=new ee;_u(t),t.add("paint",F(.062,.07,.26,.014),0,.035,-.05,I.bone),t.add("paint",F(.066,.022,.2,.006),0,.05,-.05,I.orange),t.add("metal",Z(.026,.026,.2,22),0,.038,-.25,9410207,te/2),t.add("metal",Z(.034,.034,.03,22),0,.038,-.335,I.steel,te/2),t.add("metal",Z(.032,.032,.02,22),0,.038,-.2,I.steel,te/2),t.add("rubber",F(.05,.02,.12,.006),0,0,-.13,1711135);for(let r of[-1,1]){t.add("metal",Z(.043,.043,.008,28),r*.046,.06,.045,I.steel,0,0,te/2);for(let a=0;a<3;a++)t.add("metal",Z(.004,.004,.012,6),r*.049,.06+Math.sin(a*2.1)*.03,.045+Math.cos(a*2.1)*.03,7370366,0,0,te/2)}t.add("paint",F(.05,.012,.06,.004),0,.078,-.09,2303789),t.add("glow",F(.03,.002,.008,8e-4),0,.085,-.075,5886207),t.add("glow",F(.03,.002,.008,8e-4),0,.085,-.09,5886207),t.add("glow",F(.03,.002,.008,8e-4),0,.085,-.105,16757575),t.add("metal",Se([[.03,.03,.07],[.05,0,0],[.035,.01,-.15]],.006,7),0,0,0,13141322);let e=t.mesh(s,!1),n=new ee;n.add("cloth",Z(.034,.034,.078,24),0,0,0,15255690,0,0,te/2);for(let r=0;r<12;r++)n.add("cloth",_e(.0345,.0024,24,5),-.034+r*.0062,0,0,r%2?14201968:15784096,0,te/2);let i=n.mesh(s,!1);return i.position.set(0,.06,.045),e.add(i),e.userData={reel:i,tip:ot(0,.038,-.36)},e},welder:s=>{let t=new ee;_u(t),t.add("paint",F(.07,.085,.2,.016),0,.035,-.06,I.bone),t.add("paint",F(.075,.03,.1,.008),0,.02,-.07,I.graph),t.add("metal",Z(.036,.03,.05,26),0,.038,-.18,I.steel,te/2),t.add("rubber",Z(.026,.03,.05,26),0,.038,-.22,1382170,te/2);for(let r=0;r<3;r++){let a=r/3*te*2+.5;t.add("metal",Se([[Math.cos(a)*.036,.038+Math.sin(a)*.036,-.17],[Math.cos(a)*.04,.038+Math.sin(a)*.04,-.24],[Math.cos(a)*.016,.038+Math.sin(a)*.016,-.285]],.0055,7),0,0,0,13141322)}t.add("paint",F(.09,.008,.07,.003),0,.098,.01,1382170,.5),t.add("glow",Bs(.076,.056),0,.1032,.0125,3112880,-te/2+.5);for(let r=0;r<4;r++)t.add("glow",Bs(.05-r%2*.02,.004),-.008,.1035+(r-1.5)*.0052,.0125+(1.5-r)*-.0098,14217471,-te/2+.5);t.add("metal",Z(.02,.02,.11,18),.046,.03,0,12107462,te/2),t.add("rubber",Se([[.046,.03,.06],[.04,-.02,.09],[.01,-.09,.05]],.007,7),0,0,0,I.dark);let e=t.mesh(s,!1),n=new ee;n.add("glow",_e(.021,.003,26,6),0,0,0,5882111);let i=n.mesh(s,!1);return i.position.set(0,.038,-.247),e.add(i),e.userData={ring:i,tip:ot(0,.038,-.29)},e},cutter:s=>{let t=new ee;_u(t),t.add("paint",F(.058,.066,.19,.014),0,.034,-.045,I.orange),t.add("paint",F(.062,.03,.12,.006),0,.05,-.05,I.graph),t.add("metal",Z(.017,.021,.18,20),0,.034,-.22,10133672,te/2);for(let n=0;n<6;n++)t.add("metal",Z(.026,.026,.006,20,.002),0,.034,-.155-n*.014,I.steel,te/2);t.add("metal",Z(.008,.015,.05,18),0,.034,-.33,14197338,te/2),t.add("rubber",Se([[0,.02,.05],[0,-.02,.1],[.02,-.1,.09]],.01,8),0,0,0,I.dark),t.add("metal",Z(.018,.018,.1,18),-.04,.04,-.03,I.steel,te/2),t.add("glow",F(.004,.008,.07,.001),.031,.038,-.05,16752704);let e=t.mesh(s,!1);return e.userData={tip:ot(0,.034,-.357)},e}};function mp(s){let t=new ee;t.add("metal",Z(.05,.035,.12,20),0,0,0,I.steel,te/2),t.add("paint",Z(.054,.054,.03,20),0,0,.01,I.orange,te/2),t.add("glow",_e(.05,.006,22,6),0,0,-.045,5886207);for(let e=0;e<4;e++)t.at(0,0,0,0,0,e*te/2,n=>n.add("metal",Se([[.04,0,-.03],[.11,0,-.08],[.13,0,-.16],[.08,0,-.22]],.011,8),0,0,0,9410207));return t.mesh(s)}var _n=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],In=(s,t,e)=>s+","+t+","+e,cn=s=>!!s&&s.type!=="truss",Tn=Ue.clamp,zb=Ue.smoothstep,Hb=Ue.lerp,ki=Ue.damp,Tc=[ot(0,1,0),ot(0,1,0),ot(0,0,-1),ot(0,0,-1),ot(0,1,0),ot(0,1,0)],Me=_n.map(s=>ot(...s)),Su=_n.map((s,t)=>new qt().makeBasis(Tc[t].clone().cross(Me[t]),Tc[t],Me[t])),zn=s=>Tc[s].clone().cross(Me[s]),ii=s=>Tc[s].clone(),ly={},wc=s=>ly[s]||=hp[s](),cy=(s,t,e,n)=>(Math.imul(s*73+t*179+e*283+n*37+9001,2654435761)>>>0)/4294967296,ks=class s{constructor(t,e,n,i=!0){this.g=new Be,t.add(this.g),this.mi=e,this.mo=n,this.inst={},this.cells=new Map,this.boxes=[],this.off=ot(),this.prox=i}cell(t,e,n){return this.cells.get(In(t,e,n))}nb(t,e,n=1){let i=_n[e];return this.cell(t.x+i[0]*n,t.y+i[1]*n,t.z+i[2]*n)}center(t,e=ot()){return e.set(t.x*4.4,t.y*4.4,t.z*4.4)}open(t,e){let n=this.nb(t,e);return cn(t)&&cn(n)&&!t.torn?.[e]&&!(t.type==="airlock"&&t.out===e)&&!(n.type==="airlock"&&n.out===(e^1))}extAt(){return null}put(t,e){let n=t;(this.want[n]||=[]).push(e)}rebuild(){this.want={},this.boxes=[];let t=(n,i,r)=>{let a={min:n,max:i,...r};return this.boxes.push(a),a},e=(n,i,r,a,o,l,c,h,u)=>{let d=zn(i),f=ii(i),p=Me[i],x=this.center(n),g=[],m=(v,M,_)=>g.push(x.clone().addScaledVector(d,v).addScaledVector(f,M).addScaledVector(p,_));return m(r,o,c),m(a,l,h),t(g[0].clone().min(g[1]),g[0].clone().max(g[1]),{cell:n,dir:i,...u})};this.slab=e;for(let n of this.cells.values()){let i=new qt().makeTranslation(n.x*4.4,n.y*4.4,n.z*4.4),r=a=>i.clone().multiply(Su[a]);if(n.type==="truss"){this.put("node",i),e(n,0,-.82,.82,-.82,.82,-.82,.82,{dir:-1});for(let a=0;a<6;a++)(this.nb(n,a)||this.extAt(n,a)||n.arms?.[a])&&(this.put("arm",r(a)),e(n,a,-.8,.8,-.8,.8,.82,2.18,{}),n.shield?.[a]&&this.put("shield",r(a)));continue}this.put("frame",i);for(let a=0;a<6;a++){if(n.torn?.[a])continue;let o=r(a),l=cy(n.x,n.y,n.z,a),c=this.open(n,a),h=n.type==="airlock"&&n.out===a;if(c||h){this.put("door",o),h&&this.put("doorOut",o);let u=1.06;e(n,a,-2.2,-u,-2.2,2.2,1.88,2.22,{}),e(n,a,u,2.2,-2.2,2.2,1.88,2.22,{}),e(n,a,-u,u,u,2.2,1.88,2.22,{}),e(n,a,-u,u,-2.2,-u,1.88,2.22,{})}else e(n,a,-2.2,2.2,-2.2,2.2,1.9,2.2,{solid:1}),n.win?.[a]?this.put("win",o):(this.put(a===2?"ceil":a===3?"floor":l<.62?"inA":"inB",o),cn(this.nb(n,a))||this.put(l*7%1<.66?"outA":"outB",o)),n.shield?.[a]&&(this.put("shield",o),e(n,a,-2.05,2.05,-2.05,2.05,2.2,2.52,{shield:1}))}}for(let n in this.want)for(let i in wc(n)){let r=n+i,a=this.want[n],o=this.inst[r];if(!o||o.capa<a.length){o&&(this.g.remove(o),o.dispose());let l=a.length+6;o=this.inst[r]=new Li(wc(n)[i],(up[n]?this.mo:this.mi)[i],l),o.capa=l,o.frustumCulled=!1,o.receiveShadow=i!=="glass"&&i!=="glow"&&i!=="lamp",o.castShadow=(n==="node"||n==="arm"||n==="doorOut")&&o.receiveShadow&&i!=="decal",this.g.add(o)}o.count=a.length,a.forEach((l,c)=>o.setMatrixAt(c,l)),o.instanceMatrix.needsUpdate=!0}for(let n in this.inst)Object.keys(this.want).some(i=>n.startsWith(i)&&wc(i)[n.slice(i.length)])||(this.inst[n].count=0);this.shadows()}shadows(){this.sh&&(this.g.remove(this.sh),this.sh.geometry.dispose());let t=[],e=(i,r,a,o)=>t.push(...i,...r,...a,...i,...a,...o);for(let i of this.cells.values())if(cn(i))for(let r=0;r<6;r++){if(i.torn?.[r])continue;let a=this.center(i),o=zn(r),l=ii(r),c=Me[r],h=(x,g,m)=>{let v=a.clone().addScaledVector(o,x).addScaledVector(l,g).addScaledVector(c,m);return[v.x,v.y,v.z]},u=this.open(i,r)||i.type==="airlock"&&i.out===r,d=i.win?.[r],f=u?1.1:d?1.09:0,p=24;for(let x of[1.98,2.12]){if(!f){e(h(-2.2,-2.2,x),h(2.2,-2.2,x),h(2.2,2.2,x),h(-2.2,2.2,x));continue}for(let g=0;g<p;g++){let m=g/p*6.28318531,v=(g+1)/p*6.28318531,M=_=>2.2/Math.max(Math.abs(Math.cos(_)),Math.abs(Math.sin(_)));e(h(Math.cos(m)*f,Math.sin(m)*f,x),h(Math.cos(m)*M(m),Math.sin(m)*M(m),x),h(Math.cos(v)*M(v),Math.sin(v)*M(v),x),h(Math.cos(v)*f,Math.sin(v)*f,x))}}d&&(e(h(-f,-.05,2.08),h(f,-.05,2.08),h(f,.05,2.08),h(-f,.05,2.08)),e(h(-.05,-f,2.08),h(.05,-f,2.08),h(.05,f,2.08),h(-.05,f,2.08)))}let n=new me;n.setAttribute("position",new Vt(t,3)),this.sh=new xe(n,s.shm||=new vn({colorWrite:!1,depthWrite:!1,side:Xe,shadowSide:Xe})),this.sh.castShadow=!0,this.sh.frustumCulled=!1,this.sh.renderOrder=-5,t.length&&this.g.add(this.sh)}ray(t,e,n,i){let r=null,a=n,o=t.x-this.off.x,l=t.y-this.off.y,c=t.z-this.off.z,h=1/(e.x||1e-9),u=1/(e.y||1e-9),d=1/(e.z||1e-9);for(let m of this.boxes){if(m.off||i&&i(m))continue;let v=(m.min.x-o)*h,M=(m.max.x-o)*h,_=Math.min(v,M),w=Math.max(v,M);v=(m.min.y-l)*u,M=(m.max.y-l)*u,_=Math.max(_,Math.min(v,M)),w=Math.min(w,Math.max(v,M)),v=(m.min.z-c)*d,M=(m.max.z-c)*d,_=Math.max(_,Math.min(v,M)),w=Math.min(w,Math.max(v,M)),w>=Math.max(_,0)&&_<a&&_>0&&(a=_,r=m)}if(!r)return null;let f=t.clone().addScaledVector(e,a),p=ot(),x=f.clone().sub(this.off),g=1e9;for(let[m,v]of[["x",0],["y",1],["z",2]]){let M=Math.abs(x[m]-r.min[m]),_=Math.abs(x[m]-r.max[m]);M<g&&(g=M,p.set(0,0,0),p[m]=-1),_<g&&(g=_,p.set(0,0,0),p[m]=1)}return{t:a,b:r,p:f,n:p}}push(t,e,n,i){let r=0;for(let a of this.boxes){if(a.off)continue;let o=t.x-this.off.x,l=t.y-this.off.y,c=t.z-this.off.z;if(o<a.min.x-e||o>a.max.x+e||l<a.min.y-e||l>a.max.y+e||c<a.min.z-e||c>a.max.z+e)continue;let h=Tn(o,a.min.x,a.max.x),u=Tn(l,a.min.y,a.max.y),d=Tn(c,a.min.z,a.max.z),f=o-h,p=l-u,x=c-d,g=Math.hypot(f,p,x),m;if(!(g>=e)){if(g<1e-5){let v=[[o-a.min.x,-1,0,0],[a.max.x-o,1,0,0],[l-a.min.y,0,-1,0],[a.max.y-l,0,1,0],[c-a.min.z,0,0,-1],[a.max.z-c,0,0,1]].sort((M,_)=>M[0]-_[0])[0];f=v[1],p=v[2],x=v[3],m=e+v[0]}else f/=g,p/=g,x/=g,m=e-g;if(t.x+=f*m,t.y+=p*m,t.z+=x*m,n){let v=n.x*f+n.y*p+n.z*x;v<0&&(r=Math.max(r,-v),n.x-=f*v*1.08,n.y-=p*v*1.08,n.z-=x*v*1.08)}}}return r}},gp=["scrubber","o2gen","heater","water","recycler","sabatier","laser","nav","dish","hydro","research","galley","furnace"],hy=1,Ja=class s extends ks{constructor(t,e,n){super(t,e.int,e.ext),this.mats=e,this.world=n,this.W=Ur[n],this.eqs=[],this.leaks=[],this.doors=[],this.air={o2:21,co2:.35,n2:79},this.T=21.5,this.water=6,this.prop=0,this.bat=5,this.alt=420,this.lamp=1,this.stat={},this.time=0,this.sunV=ot(0,1,0),this.sunI=1,this.eg=new Be,t.add(this.eg),this.fx=null,this.emit=()=>{},this.sfx=()=>{}}static start(t,e,n){let i=new s(t,e,n);i.add(0,0,0,"module",{win:{3:1}}),i.add(1,0,0,"airlock",{out:0}),i.add(0,0,1,"truss"),i.add(0,0,2,"truss"),i.rebuild();let r=(a,o,l,c,h,u=0)=>i.place(a,i.cell(o,l,c),h,u,0,!0);return r("monitor",0,0,0,5,2),r("scrubber",0,0,0,5,1),r("battery",0,0,0,4,0),r("solar",0,0,2,0),i.bat=6,i.rebuild(),i}add(t,e,n,i,r={}){let a={x:t,y:e,z:n,type:i,...r};return this.cells.set(In(t,e,n),a),a}extAt(t,e){return this.eqs?.find(n=>n.kind==="ext"&&n.cell===t&&n.dir===e)}reserved(t,e,n){let i=In(t,e,n);for(let r of this.eqs)if(r.kind==="ext"){let a=_n[r.dir];for(let o=1;o<=Te[r.type].reach;o++)if(In(r.cell.x+a[0]*o,r.cell.y+a[1]*o,r.cell.z+a[2]*o)===i)return"Equipment is in the way"}for(let r of this.cells.values())if(r.type==="airlock"){let a=_n[r.out];if(In(r.x+a[0],r.y+a[1],r.z+a[2])===i)return"That would block the airlock"}return""}get n(){let t=0;for(let e of this.cells.values())cn(e)&&t++;return t}has(t){return this.eqs.filter(e=>e.type===t&&e.hp>0).length}canCell(t,e,n){if(!t)return"Aim at the station";let i=_n[e],r=t.x+i[0],a=t.y+i[1],o=t.z+i[2];if(this.cell(r,a,o))return"There is no room";if(Math.max(Math.abs(r),Math.abs(a),Math.abs(o))>9)return"Too far from the core";if(t.win?.[e])return"A window is here";if(t.shield?.[e])return"A debris shield is here";if(this.eqs.some(c=>c.cell===t&&c.dir===e))return"Clear the equipment from this wall first";let l=this.reserved(r,a,o);if(l)return l;if(n!=="truss")for(let c=0;c<6;c++){let h=this.cell(r+_n[c][0],a+_n[c][1],o+_n[c][2]);if(h&&cn(h)){if(h.win?.[c^1]||h.shield?.[c^1])return"It would cover a window or shield";if(this.eqs.some(u=>u.cell===h&&u.dir===(c^1)))return"It would cover equipment next door"}}if(n==="airlock"){if(!cn(t))return"Attach it to a module";if(this.cell(r+i[0],a+i[1],o+i[2]))return"The outer hatch needs open space"}return""}canFace(t,e,n){return!t||e<0?"Aim at a hull wall":cn(t)?this.nb(t,e)?"Something is attached here":t.type==="airlock"&&t.out===e?"This is the outer hatch":n==="window"&&t.win?.[e]?"A window is here":n==="shield"&&t.shield?.[e]?"A shield is here":n==="shield"&&t.win?.[e]?"It would block the window":this.eqs.some(i=>i.cell===t&&i.dir===e&&(i.kind==="ext"||n==="window"))?"Clear the equipment from this wall first":"":"Aim at a module wall"}canRack(t,e,n){return!cn(t)||e<0?"Aim at a wall inside":t.type==="airlock"?"Keep the airlock clear":this.open(t,e)?"This is a passage":t.win?.[e]?"A window is here":this.eqs.some(i=>i.kind==="rack"&&i.cell===t&&i.dir===e&&i.slot===n)?"Another machine is here":""}canExt(t,e,n){if(!t||e<0)return"Aim at the outside of the station";if(this.nb(t,e))return"There is no room";if(t.type==="airlock"&&t.out===e)return"This is the outer hatch";if(t.win?.[e])return"A window is here";if(t.shield?.[e])return"A shield is here";if(this.extAt(t,e))return"Equipment is mounted here";let i=_n[e];for(let r=1;r<=Te[n].reach;r++){let a=t.x+i[0]*r,o=t.y+i[1]*r,l=t.z+i[2]*r;if(this.cell(a,o,l))return"It needs more open space";let c=this.reserved(a,o,l);if(c)return c}return""}matrix(t,e,n,i=0,r=0){let a=Me[n],o=zn(n),l=ii(n),c=this.center(e),h=new qt;if(t==="ext")c.addScaledVector(a,2.2),h.makeBasis(o,l,a);else{c.addScaledVector(a,1.905).addScaledVector(o,i&1?.82:-.82).addScaledVector(l,i&2?.82:-.82);let u=a.clone().negate();h.makeBasis(l.clone().cross(u),l,u)}return h.multiply(new qt().makeRotationZ(r*Math.PI/2)),h.setPosition(c)}place(t,e,n,i=0,r=0,a=!1){let o=Te[t]?.kind||"rack",l={id:hy++,type:t,kind:o,cell:e,dir:n,slot:i,rot:r,on:!0,hp:1,run:0,want:!1,st:{},dep:a?1:0,age:0};return t==="hydro"&&(l.st.p=Array(8).fill(null).length&&{seed:null,t:0}),t==="locker"&&(l.st.inv={}),Lr[t]&&(l.st={r:-1,n:0,t:0,out:{}}),t==="water"&&(l.st={ice:0,t:0}),t==="net"&&(l.st={inv:{},n:0}),t==="laser"&&(l.st={cd:0}),this.mount(l),this.eqs.push(l),this.rebuild(),l}mount(t){let e=Oi(t.type);e.matrixAutoUpdate=!1,e.matrix.copy(this.matrix(t.kind,t.cell,t.dir,t.slot,t.rot)),e.matrixWorldNeedsUpdate=!0,t.kind==="ext"&&e.traverse(n=>{}),this.eg.add(e),t.g=e,t.p=e.userData.p,t.pos=ot().setFromMatrixPosition(e.matrix),t.fwd=ot().setFromMatrixColumn(e.matrix,2),t.kind==="rack"&&e.traverse(n=>{n.isMesh&&(n.castShadow=!1),n.isMesh&&n.name&&this.mats.int[n.name]&&n.material===this.mats.ext[n.name]&&(n.material=this.mats.int[n.name])})}remove(t){this.eg.remove(t.g),t.g.traverse(e=>{e.isMesh&&e.geometry.dispose()}),this.eqs.splice(this.eqs.indexOf(t),1),this.rebuild()}canRemoveCell(t){if(t.x===0&&t.y===0&&t.z===0)return"This is the core module";if(this.eqs.some(i=>i.cell===t))return"Remove the equipment on it first";if(t.type==="airlock"&&[...this.cells.values()].filter(i=>i.type==="airlock").length<2)return"This is the only airlock";let e=new Set(["0,0,0"]),n=[this.cell(0,0,0)];for(;n.length;){let i=n.pop();for(let r=0;r<6;r++){let a=this.nb(i,r);a&&a!==t&&!e.has(In(a.x,a.y,a.z))&&(e.add(In(a.x,a.y,a.z)),n.push(a))}}return e.size<this.cells.size-1?"Other parts hang from this one":""}removeCell(t){this.cells.delete(In(t.x,t.y,t.z)),this.leaks=this.leaks.filter(e=>(e.cell===t&&this.eg.remove(e.g),e.cell!==t)),this.rebuild()}rebuild(){super.rebuild();for(let e of this.eqs){let n=e.g.matrix,i=(r,a)=>{let o=ot(...r).applyMatrix4(n),l=ot(...a).applyMatrix4(n);this.boxes.push({min:o.clone().min(l),max:o.clone().max(l),eq:e,cell:e.cell,dir:e.dir})};if(e.kind==="rack")i([-.74,-.74,0],[.74,.74,e.type==="bunk"?.28:.46]);else{let r={solar:[.8,.8,.95],radiator:[1.5,.5,.32],net:[.8,.8,.45],dish:[.7,.7,1.2],thruster:[1,1,2.2],tank:[1.05,1.05,3.4],rtg:[.9,.9,2.8],laser:[.8,.8,1.5]}[e.type];i([-r[0],-r[1],0],r),e.type==="radiator"&&i([-1.55,-.06,.3],[1.55,.06,4])}}let t=this.doors;this.doors=[];for(let e of this.cells.values())if(e.type==="airlock"){e.st||={p:1,inner:1,outer:0,to:1,ph:0};for(let n=0;n<6;n++){let i=e.out===n;if(!i&&!this.open(e,n))continue;let r=t.find(a=>a.c===e&&a.d===n);if(r)t.splice(t.indexOf(r),1);else{let a=new Be;a.matrixAutoUpdate=!1,a.matrix.copy(Su[n]).setPosition(this.center(e).addScaledVector(Me[n],2.06));let o=wc("leaf"),l=()=>{let u=new Be;for(let d in o){let f=new xe(o[d],this.mats.int[d]);f.castShadow=f.receiveShadow=d==="paint",u.add(f)}return u},c=l(),h=l();h.rotation.z=Math.PI,a.add(c,h),this.eg.add(a),r={c:e,d:n,out:i,g:a,a:c,b:h,v:0}}r.box=this.slab(e,n,-1.1,1.1,-1.1,1.1,1.98,2.14,{door:r}),this.doors.push(r)}}for(let e of t)this.eg.remove(e.g);this.vol=this.occ(),this.dirty=!0}occ(){let t=[];for(let e of this.cells.values())(e.type==="module"||e.type==="airlock")&&t.push([e.x,e.y,e.z]);return t}cellAt(t){return this.cell(Math.round(t.x/4.4),Math.round(t.y/4.4),Math.round(t.z/4.4))}ambient(t){let e=this.cellAt(t);return cn(e)?e.type==="airlock"?e.st.p:1:0}cycle(t){let e=t.st;return e.ph?!1:(e.to=e.p>.5?0:1,e.ph=1,e.t=0,this.sfx("hatch",this.center(t)),!0)}get pressure(){return this.air.o2+this.air.co2+this.air.n2}get waterCap(){return 20+40*this.has("tank")}get propCap(){return 60+60*this.has("tank")}get batCap(){return 10*this.has("battery")}tick(t,e){let n=t/60,i=this.n,r=this.stat,a=this.air;this.time+=t;let o=0;for(let _ of this.eqs){if(_.want=!1,_.hp<=0||!_.on)continue;if(_.type==="solar"){let b=this.sunV.dot(_.fwd);_.out=3*Math.sqrt(Math.max(0,1-b*b))*this.sunI*_.dep,o+=_.out}_.type==="rtg"&&(o+=_.out=1.8);let w=_.st;_.want={scrubber:a.co2>.12,o2gen:a.o2<21.2&&this.water>.02,heater:this.T<19||_.run&&this.T<20.5,water:w.ice>0&&this.water<this.waterCap-.01,recycler:this.water<this.waterCap,sabatier:a.co2>.3&&this.water<this.waterCap,hydro:w.p?.seed&&w.p.t<1&&this.water>.01,furnace:w.n>0,galley:w.n>0,research:!0,nav:!0,dish:!0,laser:!0}[_.type]||!1}let l=.08*i,c=o+(this.bat>.001?99:0),h=0,u=c>=l;u&&(c-=l,h+=l),this.dark=!u;let d=u?l:0,f=!1,p=this.eqs.filter(_=>_.want).sort((_,w)=>gp.indexOf(_.type)-gp.indexOf(w.type));for(let _ of this.eqs)_.want||(_.run=0);for(let _ of p){let w=Te[_.type].load||0;c>=w?(c-=w,h+=w,_.run=1,_.kind==="rack"&&(d+=w)):(_.run=0,f=!0)}let x=this.batCap;this.bat=Tn(this.bat+(o-h)*n,0,x),r.gen=o,r.used=h,r.short=f||this.dark,e&&(a.o2-=.5*n/i*e,a.co2+=.25*n/i*e);let g=0;for(let _ of this.eqs){if(_.type==="radiator"&&_.hp>0&&(_.out=2.2*((this.T+273)/294)**4*Tn((this.T-20.2)/2,0,1)*_.dep,g+=_.out),!_.run)continue;let w=_.st;if(_.type==="scrubber"&&(a.co2-=Math.min(a.co2,.9*n/i*Tn(a.co2/.45,0,1))),_.type==="o2gen"&&(a.o2+=1.5*n/i,this.water-=.25*n),_.type==="water"&&(w.t+=n/.28,w.t>=1&&(w.t=0,w.ice--),this.water=Math.min(this.waterCap,this.water+2*n/.28)),_.type==="recycler"&&(this.water+=.07*n),_.type==="sabatier"&&(a.co2=Math.max(0,a.co2-.5*n/i),this.water+=.06*n),_.type==="hydro"&&(w.p.t=Math.min(1,w.p.t+t/Dr[w.p.seed].t*Tn(1-Math.abs(this.T-21)/16,.1,1)),this.water-=.03*n,a.o2+=.07*n/i,a.co2=Math.max(0,a.co2-.06*n/i)),Lr[_.type]){let b=Lr[_.type][w.r];if(w.t+=t/b.t,w.t>=1){w.t=0,w.n--;for(let y in b.out)w.out[y]=(w.out[y]||0)+b.out[y];this.sfx("done",_.pos),this.emit("proc",_)}}}this.water=Tn(this.water,0,this.waterCap);let m=0;for(let _ of this.leaks)m+=_.s;if(r.leak=m,m){let _=Math.exp(-.09*m*n/i);a.o2*=_,a.n2*=_,a.co2*=_}a.o2=Math.max(0,a.o2);let v=[...this.cells.values()].reduce((_,w)=>_+(w.win?_n.reduce((b,y,S)=>b+(w.win[S]?Math.max(0,this.sunV.dot(Me[S])):0),0):0),0);r.sun=(.22*i+.3*v)*this.sunI,r.loss=.3*i*this.W.cold*((this.T+273)/294)**4,r.elec=d+.3*this.has("rtg")*.5,r.body=.12,r.rad=g,r.radCap=2.2*this.has("radiator");let M=r.sun+r.elec+r.body-r.loss-g;r.net=M,this.T=Tn(this.T+M*n/(.5*i),-80,70),r.drag=.75*Math.exp(-(this.alt-420)/75)*this.W.drag*(1+.05*this.has("solar")),this.alt<600&&(this.alt-=r.drag*n);for(let _ of this.eqs)_.age+=t,_.dep<1&&(_.dep=Math.min(1,_.dep+t/3.2));for(let _ of this.cells.values())_.type==="airlock"&&this.lock(_,t)}lock(t,e){let n=t.st;if(!n.ph)return;n.t+=e;let i=n.to?"outer":"inner",r=n.to?"inner":"outer";n.ph===1?(n[i]=Math.max(0,n[i]-e/.75),n[i]<=0&&(n.ph=2,n.t=0,this.sfx(n.to?"fill":"vent",this.center(t)))):n.ph===2?(n.p=Tn(n.p+(n.to?1:-1)*e/1.9,0,1),n.p===n.to&&(n.ph=3,n.to||(this.air.o2-=.12/this.n,this.air.n2-=.5/this.n),this.sfx("hatch",this.center(t)))):(n[r]=Math.min(1,n[r]+e/.8),n[r]>=1&&(n.ph=0))}puncture(t,e,n,i,r=1){if(!t||!cn(t))return null;let a=ni("puncture",this.mats.int),o=this.center(t).addScaledVector(Me[e],1.86).addScaledVector(zn(e),n).addScaledVector(ii(e),i);a.position.copy(o),a.quaternion.setFromRotationMatrix(Su[e]),a.rotateY(Math.PI),a.scale.setScalar(1.6),this.eg.add(a);let l={cell:t,dir:e,s:r,pos:o,n:Me[e].clone(),g:a,u:n,v:i};return this.leaks.push(l),l}seal(t){this.eg.remove(t.g),this.leaks.splice(this.leaks.indexOf(t),1);let e=ni("patch",this.mats.int);e.position.copy(t.pos).addScaledVector(t.n,.03),e.quaternion.copy(t.g.quaternion),this.eg.add(e)}view(t,e,n,i){let r=this.dark?0:1;this.lamp=this.dark?ki(this.lamp,0,9,t):ki(this.lamp,1+(Math.random()<.02&&this.lamp<.97?-.7:0),5,t);let a=this.lamp,o=(1-a)*(.55+.45*Math.sin(i*3))*(this.dark?1:0);this.red=o,this.mats.int.lamp.color.setRGB(7*a+2.4*o,7*a+.12*o,7*a+.06*o);for(let c in this.mats.int){let h=this.mats.int[c];h.envMap&&(h.envMapIntensity=.06+.62*a)}for(let c of this.doors){let h=c.c.st,u=c.out?h.outer:h.inner,d=u*u*(3-2*u);c.a.position.x=d*1.06,c.b.position.x=-d*1.06,c.box.off=u>.6}for(let c of this.eqs)this.anim(c,t,i,n);let l=this.eqs.filter(c=>c.p.scr&&c.pos.distanceToSquared(n)<60);if(l.length){this.si=((this.si||0)+1)%l.length;let c=l[this.si];i-(c.sd||-9)>.22&&(c.sd=i,this.draw(c,i))}}anim(t,e,n,i){let r=t.p,a=t.rv=ki(t.rv||0,t.run,3,e),o=t.st;if(t.kind==="rack"&&t.pos.distanceToSquared(i)>400)return;let l=t.ph=(t.ph||0)+e*a;switch(t.type){case"scrubber":r.fan.rotation.z=-(t.a=(t.a||0)+e*a*9);break;case"water":{let c=Tn(this.water/this.waterCap,.02,1);r.level.scale.y=ki(r.level.scale.y,c,4,e),r.ice.forEach((h,u)=>{let d=o.ice-u,f=u===Math.min(o.ice,4)-1&&o.ice<=4?1-o.t*.8:d>0?1:0,p=h.scale.x;h.scale.setScalar(ki(p,Math.max(f,.001),8,e)),h.visible=p>.01,h.rotation.set(n*.3+u,n*.2*(u+1),0)});break}case"o2gen":{let c=Za.m;for(let h=0;h<56;h++){let u=(h*.618+l*(.35+h%7*.05))%1,d=h*2.4,f=.03+h*.37%1*.06;c.makeTranslation((h&1?-.44:-.04)+Math.cos(d)*f,-.14+u*.6,r.bz+Math.sin(d)*f);let p=a>.03?.5+h%5*.22:0;c.elements[0]=c.elements[5]=c.elements[10]=p,r.bub.setMatrixAt(h,c)}r.bub.instanceMatrix.needsUpdate=!0;break}case"heater":r.cm.color.setScalar(.03+a*2.6);break;case"hydro":{let c=t.hp>0&&t.on&&!this.dark?1:.02;r.lm.color.setScalar(c*2.4);let h=o.p.seed?.12+o.p.t*.98:0;r.plants.forEach((u,d)=>{let f=ki(u.scale.x,Math.max(h*(.88+d%3*.1),.001),3,e);u.scale.setScalar(f),u.visible=f>.01,u.rotation.z=Math.sin(n*.9+d)*.03});break}case"galley":r.fire.visible=a>.05,r.fire.scale.setScalar(.98+Math.sin(n*9)*.01);break;case"locker":{t.o=ki(t.o||0,t.open?1:0,6,e),r.d1.rotation.y=-t.o*1.9,r.d2.rotation.y=t.o*1.9;break}case"battery":r.bars.forEach((c,h)=>{c.visible=this.bat/Math.max(this.batCap,.01)*6>h+.05});break;case"furnace":{let c=t.h=ki(t.h||0,a,1.2,e);r.mm.color.setRGB(.02+c*4.2,.02+c*2.6,.02+c*2);let h=.75+Math.sin(n*5)*.03*c;r.melt.scale.set(h+Math.sin(n*7.3)*.04*c,h+Math.cos(n*6.1)*.04*c,.8),r.melt.visible=o.n>0||c>.05;break}case"research":r.scan.position.y=-.24+Math.sin(n*2.2)*.09,r.scan.visible=t.run>0;break;case"solar":{let c=1-(1-t.dep)**3,h=(1-c)*1.52+.015,u=0,d=.92;r.leaves.forEach((g,m)=>{let v=m%2?-1:1;g.position.set(0,u,d),g.rotation.x=v*h*(m%2,1),u+=-Math.sin(v*h)*.9,d+=Math.cos(h)*.9}),r.boom.scale.z=Math.max(d-.9,.01);let f=Za.a.copy(this.sunV).transformDirection(Za.m.copy(t.g.matrix).invert()),x=((Math.atan2(f.y,f.x)-Math.PI/2-(t.a||0))%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2;this.sunI>.02&&(t.a=(t.a||0)+Tn(x,-e*.5,e*.5)),r.rot.rotation.z=t.a||0;break}case"radiator":{let c=1-(1-t.dep)**3,h=(1-c)*1.5+.012,u=0,d=.3;r.leaves.forEach((f,p)=>{let x=p%2?-1:1;f.position.set(0,u,d),f.rotation.x=x*h,u+=-Math.sin(x*h)*.92,d+=Math.cos(h)*.92});break}case"dish":r.rot.rotation.z=n*.35*(t.run?1:0)+(t.a||0);break;case"laser":{if(o.tgt){let c=Za.a.copy(o.tgt).sub(t.pos).applyMatrix4(Za.m.copy(t.g.matrix).setPosition(0,0,0).invert()).normalize();r.rot.rotation.z=Math.atan2(c.y,c.x)+Math.PI/2,r.gun.rotation.x=Math.acos(Tn(c.z,-1,1))}else r.rot.rotation.z+=e*.2,r.gun.rotation.x=ki(r.gun.rotation.x,.9,2,e);break}}t.item&&(t.item.rotation.y=n*.8)}draw(t,e){let{c:n,x:i,t:r}=t.p.scr,a=n.width,o=n.height,l=this.air,c=this.stat,h="#07131d",u="#dfeaf0",d="#7f98a8",f="#7fe0b0",p="#ffb648",x="#ff6a50",g="#6cc4ff";i.fillStyle=h,i.fillRect(0,0,a,o);let m=(M,_,w,b,y=u,S="left",C=400)=>{i.font=`${C} ${b}px B612, sans-serif`,i.textAlign=S,i.textBaseline="middle",i.fillStyle=y,i.fillText(M,_,w)},v=(M,_,w,b,y,S)=>{i.fillStyle="#17303f",i.fillRect(M,_,w,b),i.fillStyle=S,i.fillRect(M,_,w*Tn(y,0,1),b)};if(this.dark&&t.type!=="monitor"){r.needsUpdate=!0;return}if(t.hp<=0){i.fillStyle=Math.sin(e*6)>0?"#3a0f0a":h,i.fillRect(0,0,a,o),m("Damaged",a/2,o*.42,54,x,"center",700),m("Repair with the constructor",a/2,o*.72,24,u,"center"),r.needsUpdate=!0;return}if(t.type==="monitor"){m("Station",16,26,26,u,"left",700),m(this.dark?"No power":c.leak?"Hull leak":"Normal",a-16,26,22,this.dark||c.leak?x:f,"right",700);let M=[["Oxygen",l.o2.toFixed(1)+" kPa",l.o2/25,l.o2<17?x:f],["CO\u2082",l.co2.toFixed(2)+" kPa",l.co2/3,l.co2>1.4?x:f],["Heat",this.T.toFixed(1)+" \xB0C",(this.T+5)/50,Math.abs(this.T-21)>7?x:p],["Water",this.water.toFixed(1)+" L",this.water/this.waterCap,g],["Battery",(this.bat*.153).toFixed(2)+" kWh",this.bat/Math.max(this.batCap,.01),this.bat<2?x:f]],_=(o-92)/5;M.forEach((w,b)=>{let y=58+b*_;m(w[0],16,y+9,21,d),m(w[1],a-16,y+9,23,u,"right",700),v(16,y+24,a-32,6,w[2],w[3])}),m(`${(c.gen||0).toFixed(1)} kW in, ${(c.used||0).toFixed(1)} kW out`,16,o-16,19,d)}else if(t.type==="nav"){let M=a*.3,_=o*.5,w=o*.4;i.strokeStyle="#24506a",i.lineWidth=1.5;for(let S=1;S<4;S++)i.beginPath(),i.arc(M,_,w*S/3,0,7),i.stroke();let b=e*1.4,y=i.createConicGradient(b,M,_);y.addColorStop(0,"rgba(108,196,255,0)"),y.addColorStop(.85,"rgba(108,196,255,0)"),y.addColorStop(1,"rgba(108,196,255,.5)"),i.fillStyle=y,i.beginPath(),i.arc(M,_,w,0,7),i.fill(),(this.contacts||[]).forEach((S,C)=>{let A=S.a,D=w*S.r;i.fillStyle=p,i.beginPath(),i.arc(M+Math.cos(A)*D,_+Math.sin(A)*D,5,0,7),i.fill()}),m(this.alt.toFixed(1)+" km",a-14,40,34,u,"right",700),m("\u2212"+c.drag?.toFixed(2)+" km/min",a-14,74,20,p,"right"),m(this.prop.toFixed(0)+" kg",a-14,128,30,u,"right",700),m("propellant",a-14,156,19,d,"right"),m((this.contacts||[]).length+" contacts",a-14,o-26,22,g,"right")}else{let M=t.st,_=(b,y,S=u)=>{m(b,a/2,o*.4,o*.3,S,"center",700),m(y,a/2,o*.76,o*.125,d,"center")},w=t.on?t.run?"Running":t.want?"No power":"Standby":"Off";switch(t.type){case"water":_(this.water.toFixed(1)+" L",M.ice?`${M.ice} ice loaded`:"Load ice",g),M.ice&&v(20,o-16,a-40,6,M.t,g);break;case"o2gen":_(l.o2.toFixed(1),"kPa oxygen, "+w.toLowerCase(),l.o2<17?x:f);break;case"scrubber":m(l.co2.toFixed(2)+" kPa CO\u2082",a/2,o*.36,o*.3,l.co2>1.4?x:f,"center",700),m(w,a/2,o*.76,o*.2,d,"center");break;case"recycler":case"sabatier":_(w,t.type==="recycler"?"+0.07 L/min":"+0.06 L/min",f);break;case"furnace":case"galley":M.n?(_(Math.round(M.t*100)+"%",M.n+" in the queue",p),v(20,o-14,a-40,6,M.t,p)):_(Object.keys(M.out).length?"Ready":"Empty",Object.keys(M.out).length?"Collect":"Load it",Object.keys(M.out).length?f:u);break;case"research":{m("Material analysis",18,28,26,u,"left",700);for(let b=0;b<46;b++){let y=Math.abs(Math.sin(b*.7+e*.6)*Math.sin(b*1.9-e*.4));i.fillStyle=b%9===(e*3|0)%9?p:g,i.fillRect(18+b*7.6,o-44-y*90,4.6,y*90+3)}m("Place a sample",18,o-18,20,d);break}}}r.needsUpdate=!0}save(){return{w:this.world,cells:[...this.cells.values()].map(({x:t,y:e,z:n,type:i,out:r,win:a,shield:o})=>({x:t,y:e,z:n,type:i,out:r,win:a,shield:o})),eqs:this.eqs.map(t=>({t:t.type,c:In(t.cell.x,t.cell.y,t.cell.z),d:t.dir,s:t.slot,r:t.rot,on:t.on,hp:t.hp,st:{...t.st,tgt:void 0}})),leaks:this.leaks.map(t=>({c:In(t.cell.x,t.cell.y,t.cell.z),d:t.dir,u:t.u,v:t.v,s:t.s})),air:this.air,T:this.T,water:this.water,prop:this.prop,bat:this.bat,alt:this.alt,time:this.time}}static load(t,e,n){let i=new s(t,e,n.w);for(let r of n.cells)i.add(r.x,r.y,r.z,r.type,{out:r.out,win:r.win,shield:r.shield});for(let r of n.eqs){let a=i.place(r.t,i.cells.get(r.c),r.d,r.s,r.r,!0);a.on=r.on,a.hp=r.hp,a.st=r.st}i.rebuild();for(let r of n.leaks)i.puncture(i.cells.get(r.c),r.d,r.u,r.v,r.s);for(let r of["air","T","water","prop","bat","alt","time"])i[r]=n[r];return i}},Za={m:new qt,a:ot()};var Pt=Math.random,Ec=Ue.clamp,Ac=class{constructor(t){this.g=t,this.items=[],this.site=null,this.nextSite=250,this.spawnT=0,this.leakT=420,this.showerT=900,this.shower=null,this.contacts=[],this.contactT=0,this.pool={},this.seedN=Pt()*1e3;for(let e=0;e<34;e++)this.spawn(-80+e*4.2)}extent(){let t=4,e=4;for(let n of this.g.st.cells.values())t=Math.max(t,n.x*4.4+2.2),e=Math.max(e,Math.abs(n.y)*4.4+2.2);for(let n of this.g.st.eqs)n.kind==="ext"&&_n[n.dir][0]>0&&(t=Math.max(t,n.cell.x*4.4+2.2+Te[n.type].reach*4.4));return{x:t,y:e}}spawn(t=-88){let e=this.g.st.W,n=Kf.map(u=>[u[1]==="ice"?u[0]*e.ice:u[1]==="scrap"?u[0]/Math.sqrt(e.ice)*1.1:u[0],u[1]]),i=os(n)[1],r=Pt()*3|0,a=ni(i,this.g.mats.ext,r),o=Pt()*6.28,l=3+Math.sqrt(Pt())*17;a.traverse(u=>{u.castShadow=u.isMesh&&u.castShadow});let c=ot(5+Math.cos(o)*l,Math.sin(o)*l,t);Math.abs(t)<14&&l<11&&(c.x+=13),a.position.copy(c),a.rotation.set(Pt()*6,Pt()*6,Pt()*6);let h=i==="can"?1.05:1.15;a.scale.setScalar(h),this.g.scene.add(a),this.items.push({k:i,m:a,p:a.position,v:ot((Pt()-.5)*.16,(Pt()-.5)*.16,2.1+Pt()*1.1),b:2.1+Pt()*1.1,ax:ot(Pt()-.5,Pt()-.5,Pt()-.5).normalize(),w:.15+Pt()*.7,r:.42})}drop(t){this.g.scene.remove(t.m),t.m.traverse(n=>n.geometry?.dispose());let e=this.items.indexOf(t);e>=0&&this.items.splice(e,1),t.gone=1}loot(t){return t.k==="can"?os(jf)[1]:{[t.k]:1}}update(t,e){let n=this.g,i=n.st,r=n.pl;this.spawnT-=t,this.spawnT<=0&&this.items.length<58&&(this.spawnT=1.15+Pt()*.9,this.spawn());let a=i.eqs.filter(o=>o.type==="net"&&o.hp>0&&o.dep>.6);for(let o of[...this.items]){if(o.net){o.p.lerp(o.net,1-Math.exp(-t*4)),o.m.scale.multiplyScalar(1-t*.6),(o.nt-=t)<0&&this.drop(o);continue}if(!o.hooked&&!o.pull&&(o.v.z+=(o.b-o.v.z)*t*.5,o.v.x*=1-t*.05,o.v.y*=1-t*.05),o.pull){let l=r.eye().addScaledVector(r.dir(),.35).add(ot(0,-.25,0)).sub(o.p),c=l.length();o.pull+=t*26,o.p.addScaledVector(l.normalize(),Math.min(c,o.pull*t)),o.m.scale.multiplyScalar(1-t*3.4),(c<.3||o.m.scale.x<.1)&&(n.gain(o.loot||this.loot(o),o.k==="can"),this.drop(o)),o.m.rotateOnAxis(o.ax,t*5);continue}o.p.addScaledVector(o.v,t),o.m.rotateOnAxis(o.ax,o.w*t),Math.abs(o.p.z)<60&&(i.push(o.p,o.r,o.v),this.site?.hull&&this.site.hull.push(o.p,o.r,o.v));for(let l of a){if(l.st.n>=14||o.hooked)continue;let c=l.nc||=l.pos.clone().addScaledVector(l.fwd,2.6),h=o.p.distanceTo(c),u=-l.fwd.z>.5,d=u?6.5:3.6;if(h<d&&(o.v.addScaledVector(c.clone().sub(o.p).normalize(),t*5*(1-h/d+.25)),h<1.55)){let f=this.loot(o);for(let p in f)l.st.inv[p]=(l.st.inv[p]||0)+f[p];if(l.st.n++,o.net=c.clone().add(ot((Pt()-.5)*1.4,(Pt()-.5)*1.4,Pt()-.5)),o.nt=9999,(l.vis||=[]).push(o),l.vis.length>9){let p=l.vis.shift();p.nt=0}o.m.scale.setScalar(.8),o.net.add(ot()),n.snd.play("plop");break}}(o.p.z>78||o.p.lengthSq()>25600)&&n.hands.gr.it!==o&&this.drop(o),o.net&&o.m.scale.setScalar(.82)}for(let o of this.items)o.net&&(o.m.scale.setScalar(.82),o.nt=o.nt===0?0:9999);this.updSite(t,e),this.events(t,e)}makeSite(t,e=!1){let n=this.g,i=n.mats,r={type:t,g:new Be,nodes:[],crates:[],r:yi[t].r,hold:!1,seed:this.seedN+=7.3},a=(l,c,h,u,d,f=.6)=>{d.position.copy(c),d.quaternion.setFromUnitVectors(ot(0,1,0),h),r.g.add(d),r.nodes.push({kind:l,p:c.clone().addScaledVector(h,.2),n:h,r:f,hp:1,y:u,m:d})};if(t==="rock"){let{mesh:l,rad:c}=bc(i.ext,r.seed,6.2);r.g.add(l),r.rad=c;let h=["iron","iron","iron","iron","silica","silica","silica","silica","ice","ice","ice"];h.forEach((u,d)=>{let f=1-(d+.5)/h.length*2,p=d*2.4+r.seed,x=Math.sqrt(1-f*f),g=ot(Math.cos(p)*x,f,Math.sin(p)*x);a(u,g.clone().multiplyScalar(c(g)-.12),g,2+(Pt()*2|0),pp(i.ext,u,d+1),.75)})}if(t==="module"){let l=r.hull=new ks(r.g,i.wreck,i.wreckOut),c=2+(Pt()*2|0);for(let u=0;u<c;u++){let d={x:0,y:0,z:u,type:"module",torn:{}};u===0&&(d.torn[5]=1),u===c-1&&(d.torn[Pt()<.5?0:2]=1),Pt()<.5&&(d.torn[1]=1),l.cells.set(In(0,0,u),d)}Pt()<.6&&l.cells.set(In(0,1,0),{x:0,y:1,z:0,type:"truss"}),l.rebuild(),r.hc=ot(0,0,-(c-1)*4.4/2),l.g.position.copy(r.hc),[...l.cells.values()].filter(u=>u.type==="module").forEach(u=>{for(let d=0;d<2;d++){let f=ni("crate",i.ext);f.position.set((Pt()-.5)*2.2,(Pt()-.5)*2.2,u.z*4.4+(Pt()-.5)*2).add(r.hc),f.rotation.set(Pt()*6,Pt()*6,Pt()*6),r.g.add(f),r.crates.push({m:f,p:f.position,ax:ot(Pt()-.5,Pt()-.5,Pt()-.5).normalize()})}for(let d=0;d<3;d++){let f=[0,1,2,3,4,5][Pt()*6|0];if(u.torn[f]||l.nb(u,f))continue;let p=Pt()<.5,x=["titanium","chip","lithium"][Pt()*3|0],g=l.center(u).addScaledVector(Me[f],p?1.88:2.2).addScaledVector(zn(f),(Pt()-.5)*2.2).addScaledVector(ii(f),(Pt()-.5)*2.2).add(r.hc);a(x,g,Me[f].clone().multiplyScalar(p?-1:1),x==="titanium"?2:1,Mu(i.ext,x),.8)}})}if(t==="sat"){let l=Sc(i.ext);r.g.add(l),r.box=ot(1.4,1.4,2.2);for(let h of[0,1]){if(h===1&&Pt()<.5)continue;let u=Oi("solar"),d=u.userData.p;u.position.copy(Me[h]).multiplyScalar(1.3),u.quaternion.setFromRotationMatrix(new qt().makeBasis(zn(h),ii(h),Me[h]));let f=0,p=.92,x=h?8:5+(Pt()*3|0);d.leaves.forEach((g,m)=>{let v=(m%2?-1:1)*(.05+(m>x-3?.4:0));g.position.set(0,f,p),g.rotation.x=v,g.visible=m<x,f-=Math.sin(v)*.9,p+=Math.cos(v)*.9}),d.boom.scale.z=4,d.rot.rotation.z=.5,r.g.add(u)}let c=Oi("dish");c.position.set(0,0,2.5),r.g.add(c),[["lithium",1],["lithium",0],["chip",2],["chip",3],["chip",1],["titanium",2],["titanium",3],["titanium",0]].forEach(([h,u],d)=>{let f=Me[u].clone().multiplyScalar(1.3).add(ot(0,0,(d%3-1)*1.35)).addScaledVector(zn(u),d%2?.4:-.4);a(h,f,Me[u].clone(),h==="titanium"?2:1,Mu(i.ext,h),.8)})}let o=this.extent();return r.g.position.set(o.x+r.r+9,(Pt()-.5)*6,e?-70:-150),r.g.rotation.set(0,0,0),n.scene.add(r.g),this.site=r,r.age=0,r}dropSite(){let t=this.site;t&&(this.g.scene.remove(t.g),this.site=null,this.nextSite=200+Pt()*120)}updSite(t){let e=this.site,n=this.g;if(!e){(this.nextSite-=t)<0&&(this.makeSite(os([[4,"module"],[3,"sat"],[4,"rock"]])[1]),n.note(yi[this.site.type].n+" approaching","It passes the airlock side in about a minute.","info"),n.snd.play("warn"));return}e.age+=t;let i=e.g.position.z,r=Math.abs(i)>26?2.6:.3;e.hold&&i>-2&&(r=0),e.leave&&(r=6),e.v=Ue.damp(e.v??r,r,.8,t),e.g.position.z+=e.v*t,e.hull&&e.hull.off.copy(e.g.position).add(e.hc);for(let a of e.crates)a.open||a.m.rotateOnAxis(a.ax,t*.1);i>130&&this.dropSite()}pushSite(t,e,n){let i=this.site;if(!i)return 0;if(i.hull)return i.hull.push(t,e,n);let r=t.clone().sub(i.g.position);if(i.rad){let h=r.length();if(h>14||h<.01)return 0;let u=r.divideScalar(h),d=i.rad(u)+e;if(h<d){t.addScaledVector(u,d-h);let f=n.dot(u);if(f<0)return n.addScaledVector(u,-f*1.05),-f}return 0}let a=i.box,o=ot(Ec(r.x,-a.x,a.x),Ec(r.y,-a.y,a.y),Ec(r.z,-a.z,a.z)),l=r.clone().sub(o),c=l.length();if(c<e){let h=c>1e-4?l.divideScalar(c):ot(0,1,0);t.addScaledVector(h,e-c);let u=n.dot(h);if(u<0)return n.addScaledVector(h,-u),-u}return 0}raySite(t,e,n){let i=this.site;if(!i)return null;if(i.hull){let a=i.hull.ray(t,e,n);return a&&{t:a.t,p:a.p,n:a.n}}let r=t.clone();for(let a=0;a<n;){r.copy(t).addScaledVector(e,a);let o=r.clone().sub(i.g.position),l=o.length(),c;if(i.rad)l>16?c=l-13:c=(l-i.rad(o.divideScalar(l||1)))*.5;else{let h=i.box;c=Math.hypot(Math.max(Math.abs(o.x)-h.x,0),Math.max(Math.abs(o.y)-h.y,0),Math.max(Math.abs(o.z)-h.z,0))}if(c<.04)return{t:a,p:r,n:r.clone().sub(i.g.position).normalize()};a+=Math.max(c,.04)}return null}refresh(){let t=3+(this.g.st.has("dish")?3:0);this.contacts=Array.from({length:t},()=>{let e=os([[4,"module"],[3,"sat"],[4,"rock"]])[1],n=.25+Pt()*.75;return{type:e,r:n,a:Pt()*6.28,kg:Math.round(8+n*22),up:Math.round((Pt()-.35)*14)}}),this.g.st.contacts=this.contacts,this.contactT=400}events(t,e){let n=this.g,i=n.st;(this.contactT-=t)<0&&this.refresh(),(this.leakT-=t)<0&&(this.leakT=260+Pt()*260,this.impact(!1)),this.showerT-=t;let r=i.has("dish")?110:60;if(!this.shower&&this.showerT<r&&(this.shower={warned:1,t:0,n:Math.min(2+i.n*.4|0,7),next:1},n.note("Debris shower in "+r+" seconds","Get inside. Keep hull patches ready.","bad"),n.snd.play("alarm")),this.shower&&this.showerT<0){let a=this.shower;a.t+=t,n.shake=Math.max(n.shake,.05);for(let l=0;l<2;l++)if(Pt()<.5){let c=ot((Pt()-.5)*70,(Pt()-.5)*50,-160);n.fx.add(c,ot((Pt()-.5)*6,(Pt()-.5)*6,260+Pt()*160),[5,4.4,3.6],0,.035,1.1,.035)}(a.next-=t)<0&&(a.next=15/a.n*(.5+Pt()),this.impact(!0)),i.ambient(n.pl.p)<.1&&Pt()<t*.13&&(n.hurt(24,"Hit by debris"),n.fx.sparks(n.pl.eye().addScaledVector(n.pl.dir(),.8),14,ot(0,0,1))),a.t>18&&(this.shower=null,this.showerT=520+Pt()*300,n.note("Shower passed","Check the hull and the equipment for damage.","info"))}}impact(t){let e=this.g,n=e.st,i=[];for(let m of n.cells.values())for(let v=0;v<6;v++){if(n.nb(m,v)||m.type==="airlock")continue;let M=n.extAt(m,v),_=v===5?5:v===4?.5:1.4;M?i.push([_,m,v,M]):cn(m)&&i.push([_,m,v,null])}if(!i.length)return;let[,r,a,o]=os(i),l=(Pt()-.5)*2.6,c=(Pt()-.5)*2.6,h=n.center(r).addScaledVector(Me[a],o?3:2.25).addScaledVector(zn(a),l).addScaledVector(ii(a),c),u=n.eqs.find(m=>m.type==="laser"&&m.run&&m.st.cd<=e.time);if(u&&Pt()<.8){u.st.cd=e.time+2.2;let m=h.clone().add(ot((Pt()-.5)*20,6+Pt()*10,-40));u.st.tgt=m,u.st.fire=.45,e.fx.burst(m,26,ot(0,0,1),6,1.5,[9,5,3],0,.05,.8,.03),e.snd.play("laser");return}let d=e.pl.p.distanceTo(h);if(e.shake=Math.max(e.shake,Ec(1.1-d/28,.15,.8)),e.snd.play("hit",.8+Pt()*.5),e.fx.burst(h,34,Me[a],7,1,[16,9,4],0,.012,.9,.03),e.fx.puff(h,12,Me[a],3),o){o.hp=Math.max(0,o.hp-(t?.6:.34)),o.hp<=0&&e.note(Te[o.type].n+" damaged","Repair it with the constructor.","bad");return}if(r.shield?.[a]&&Pt()<.88||n.leaks.length>Math.min(1+n.n*.35,4))return;let f=[0,1,2,3].filter(m=>!n.eqs.some(v=>v.kind==="rack"&&v.cell===r&&v.dir===a&&v.slot===m)),p=l*.5,x=c*.5;if(r.win?.[a])p=1.5,x=1.4;else if(f.length){let m=f[Pt()*f.length|0];p=(m&1?.82:-.82)+(Pt()-.5)*.8,x=(m&2?.82:-.82)+(Pt()-.5)*.8}else p=0,x=1.72;let g=n.puncture(r,a,p,x,t?1.3:.9);g&&(e.fx.puff(g.pos,26,Me[a].clone().negate(),3.4,1.4),e.note("Hull puncture","Air is escaping. Find the jet of vapor and patch it.","bad"),e.snd.play("alarm"))}};var Ka=Ue.clamp,Rc=Ue.damp,Cc=class{constructor(t){this.g=t,this.p=ot(-.5,.1,.9),this.v=ot(),this.yaw=0,this.pitch=0,this.hp=100,this.food=82,this.water=78,this.warm=100,this.o2=300,this.jet=1,this.inv={patch:2,ration:1,pouch:1},this.tools={grapple:1,welder:1},this.ups={},this.vis=0,this.roll=0,this.lean=0,this.cause="",this.lamp=null,this.jetU=0,this.sway=ot(),this.fov=78,this.bump=0}get o2Max(){return this.ups.tank2?600:300}eye(){return this.p.clone()}dir(t=ot()){let e=Math.cos(this.pitch);return t.set(-Math.sin(this.yaw)*e,Math.sin(this.pitch),-Math.cos(this.yaw)*e)}look(t,e){this.yaw-=t,this.pitch=Ka(this.pitch-e,-1.54,1.54),this.sway.x+=t,this.sway.y+=e}move(t,e){let n=this.g,i=n.st,r=i.ambient(this.p),a=r>.5;this.amb=r;let o=this.dir(),l=ot(Math.cos(this.yaw),0,-Math.sin(this.yaw)),c=ot().addScaledVector(o,e.f).addScaledVector(l,e.r);c.y+=e.u;let h=c.length();h>1&&c.divideScalar(h);let u=a?0:this.near(),d=u<.75,f,p,x;if(this.jetU=0,a||d)f=e.fast?15:10.5,p=h?3.3:4.6,x=9,a||(p=h?2.2:1.6,f*=.72);else{let w=this.jet>0;if(f=w?(this.ups.jet2?7.5:4.6)*(e.fast?1.7:1):.55,p=h?.28:w?.85:.02,x=this.ups.jet2?11:7.5,h&&w&&(this.jetU=e.fast?1:.6,this.jet=Math.max(0,this.jet-t*.0085*(e.fast?2.2:1)*(this.ups.jet2?.6:1)),Math.random()<.5)){let b=this.eye().addScaledVector(c,-.35).add(ot(0,-.35,0));n.fx.add(b,c.clone().multiplyScalar(-3).add(this.v),[.1,.11,.12],.02,.03,.35,0,.5)}}if(this.v.addScaledVector(c,f*t).multiplyScalar(Math.exp(-p*t)),this.v.clampLength(0,x),e.home&&!a){let w=this.homePt(),b=w.clone().sub(this.p),y=b.length();this.homing=y>1.4,this.homing&&this.v.lerp(b.divideScalar(y).multiplyScalar(Math.min(7,y*1.2+1)),1-Math.exp(-t*2.4))}else this.homing=!1;let g=this.stationDist();if(g>85){let w=i.center(i.cell(0,0,0)).sub(this.p).normalize();this.v.addScaledVector(w,t*(g-85)*1.2+t*2),this.tw||(this.tw=1,n.note("End of the safety line","It pulls you back.","info"))}else this.tw=0;let m=this.v.length()*t,v=Math.max(1,Math.ceil(m/.12)),M=0;for(let w=0;w<v;w++)this.p.addScaledVector(this.v,t/v),M=Math.max(M,i.push(this.p,.31,this.v),n.world.pushSite(this.p,.31,this.v));M>1.5&&n.time-(this.lh||0)>.25&&(this.lh=n.time,this.bump=Math.min(M*.05,.3),n.snd.play("clunk",.7+Math.random()*.3),M>6.5&&n.hurt((M-6)*7,"Struck the hull too fast"));let _=this.v.dot(l);this.roll=Rc(this.roll,-_*.018-e.r*.012,5,t),this.fov=Rc(this.fov,78+Math.min(this.v.length(),9)*.8+(e.zoom?-40:0),e.zoom?12:5,t),this.bump=Rc(this.bump,0,7,t)}near(){let t=9,e=this.p;for(let i of[this.g.st,this.g.world.site?.hull])if(i)for(let r of i.boxes){if(r.off)continue;let a=e.x-i.off.x,o=e.y-i.off.y,l=e.z-i.off.z,c=Math.max(r.min.x-a,0,a-r.max.x),h=Math.max(r.min.y-o,0,o-r.max.y),u=Math.max(r.min.z-l,0,l-r.max.z);t=Math.min(t,Math.hypot(c,h,u)-.31)}let n=this.g.world.site;if(n&&!n.hull){let i=e.clone().sub(n.g.position),r=i.length();r<14&&(t=Math.min(t,(n.rad?r-n.rad(i.divideScalar(r)):r-2)-.31))}return t}stationDist(){let t=1e9;for(let e of this.g.st.cells.values())t=Math.min(t,Math.hypot(e.x*4.4-this.p.x,e.y*4.4-this.p.y,e.z*4.4-this.p.z));return t}homePt(){let t=null,e=1e9;for(let n of this.g.st.cells.values())if(n.type==="airlock"){let i=this.g.st.center(n).addScaledVector(Me[n.out],3.4),r=i.distanceTo(this.p);r<e&&(e=r,t=i)}return t}life(t){let e=this.g,n=e.st,i=n.air,r=n.ambient(this.p),a=r>.5,o=!a||i.o2<11||n.pressure<42;if(this.helmet=!a||o,this.vis=Rc(this.vis,this.helmet?1:0,6,t),this.breathing=a&&!o?1:0,this.helmet)this.o2=Math.max(0,this.o2-t*(this.v.length()>5?1.25:1));else{let d=Math.min(this.o2Max-this.o2,t*55);this.o2+=d,i.o2-=d*.5/60/n.n*.6,this.jet=Math.min(1,this.jet+t*.3)}this.food=Math.max(0,this.food-t*100/1380),this.water=Math.max(0,this.water-t*100/860);let l=6;if(a&&!this.helmet){let d=n.T;d<14&&(l=-(14-d)*.28),d>31&&(l=-(d-31)*.3)}this.warm=Ka(this.warm+l*t,0,100);let c=0,h="",u=(d,f)=>{c-=d,h=h||f};this.helmet&&this.o2<=0&&u(11,"Your suit ran out of oxygen"),!this.helmet&&i.o2<15&&u((15-i.o2)*.7,"The cabin ran out of oxygen"),!this.helmet&&i.co2>2&&u((i.co2-2)*1.3,"Carbon dioxide poisoned you"),this.water<=0&&u(1.1,"You died of thirst"),this.food<=0&&u(.7,"You starved"),this.warm<=0&&u(2,n.T<15?"You froze":"You overheated"),c<0?e.hurt(-c*t,h,!0):this.food>25&&this.water>25&&(this.hp=Math.min(100,this.hp+t*.9)),this.co2=this.helmet?0:Ka((i.co2-1.1)/1.6,0,1),this.hyp=this.helmet?Ka(1-this.o2/25,0,1):Ka((16.5-i.o2)/6,0,1)}};var ja=Ue.damp,Br=Ue.clamp,xp=s=>s*s*(3-2*s),uy=s=>{let t=[s.x,-s.x,s.y,-s.y,s.z,-s.z];return t.indexOf(Math.max(...t))},zi=["grapple","welder","cutter","food","drink"],Ic=class{constructor(t,e){this.g=t,this.slot=0,this.want=0,this.sw=1;let n=t.mats.hand;this.root=new Be,e.add(this.root),this.S=.42,this.root.scale.setScalar(this.S);let i=(a,o,l,c,h,u=0,d=0)=>{let f=new Be;if(f.add(a),o){let p=bu(n,1,o);p.position.set(l,c,h),p.rotation.set(d,0,u),f.add(p),f.hand=p}return f.tool=a,this.root.add(f),f.visible=!1,f};this.v={};for(let a of["grapple","welder","cutter"])this.v[a]=i(Ya[a](n),"grip",.022,-.058,.012,-Math.PI/2+.12,.2);this.v.food=i(new Be,"pinch",0,-.06,.07,-.5,.35),this.v.drink=i(new Be,"pinch",0,-.06,.07,-.5,.35),this.left=bu(n,-1,"open"),this.root.add(this.left),this.reach=0,this.rt=0,this.claw=mp(t.mats.ext),t.scene.add(this.claw),this.claw.visible=!1,this.gr={s:"idle",p:ot(),v:ot()},this.build=null,this.rot=0,this.ghost=null,this.kick=ot(),this.kr=ot(),this.t=0,this.cd=0,this.sway=ot(),this.prompt=null,this.hold=0,this.gm=new on({transparent:!0,depthWrite:!1,depthTest:!1,blending:is,side:Xe,toneMapped:!1,uniforms:{c:{value:new kt(.25,.75,1.4)},t:{value:0}},vertexShader:"varying vec3 w,n,v; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=normalize(mat3(modelMatrix)*normal); v=normalize(cameraPosition-w); gl_Position=projectionMatrix*viewMatrix*p; }",fragmentShader:"uniform vec3 c; uniform float t; varying vec3 w,n,v; void main(){ float f=pow(1.-abs(dot(n,v)),2.2); float s=.5+.5*sin((w.y+w.x*.3+w.z*.3)*46.-t*7.); vec3 g=abs(fract(w/.55)-.5); float l=smoothstep(.485,.5,max(g.x,max(g.y,g.z))); gl_FragColor=vec4(c*(.05+f*.5+s*.035+l*.10),1.); }"}),this.lm=new Ss({color:16777215,transparent:!0,depthTest:!1,toneMapped:!1});let r=new ca(new bn(1,1,1));this.edge=new fr(r,this.lm),this.edge.renderOrder=960,this.edge.visible=!1,t.scene.add(this.edge),this.hot=new fr(r,new Ss({color:new kt(2.2,1.5,.6),transparent:!0,opacity:.8,toneMapped:!1})),this.hot.visible=!1,this.hot.renderOrder=955,t.scene.add(this.hot)}get name(){return zi[this.slot]}select(t){if(t===this.slot&&this.want===t)return;if(zi[t]==="cutter"&&!this.g.pl.tools.cutter){this.g.note("No plasma cutter","Craft one from the inventory (Tab).","info");return}this.gr.s!=="idle"&&this.release(),this.want=t,this.g.snd.play("tab")}setBuild(t){if(this.build=t,this.ghost&&(this.g.scene.remove(this.ghost),this.ghost=null),t&&Te[t].kind!=="cell"&&Te[t].kind!=="face"){let e=this.ghost=Oi(t);e.matrixAutoUpdate=!1,e.traverse(i=>{i.isMesh&&(i.material=this.gm,i.castShadow=i.receiveShadow=!1,i.renderOrder=958),i.isInstancedMesh&&(i.visible=!1)});let n=e.userData.p;n.leaves?.forEach((i,r)=>{i.position.set(0,0,(n.rot?.92:.3)+r*.9)}),n.boom&&(n.boom.scale.z=7),n.level&&(n.level.visible=!1)}else t&&(this.ghost=new xe(new bn(1,1,1),this.gm),this.ghost.renderOrder=958,this.ghost.matrixAutoUpdate=!1);this.ghost&&this.g.scene.add(this.ghost)}tip(t=ot()){let e=this.v[this.name],n=e?.tool.userData.tip;return n?(e.tool.updateWorldMatrix(!0,!1),t.copy(n).applyMatrix4(e.tool.matrixWorld)):this.g.pl.eye()}ray(t,e){let n=this.g.pl,i=n.eye(),r=n.dir(),a=this.g.st.ray(i,r,t,e),o=this.g.world.raySite(i,r,t);return o&&(!a||o.t<a.t)?{...o,site:1}:a}update(t,e){let n=this.g,i=n.pl,r=n.st,a=this.t+=t;this.cd-=t,this.gm.uniforms.t.value=a,this.want!==this.slot?(this.sw-=t*5.5,this.sw<=0&&(this.slot=this.want,this.sw=0,this.refreshHeld(),n.ui.dirty=1)):this.sw=Math.min(1,this.sw+t*4.2);let o=this.name;for(let _ in this.v)this.v[_].visible=_===o;let l=this.v[o];(o==="food"||o==="drink")&&this.heldKey!==this.bestItem(o)&&this.refreshHeld(),this.sway.x=ja(this.sway.x,Br(i.sway.x*2.4,-.1,.1),10,t),this.sway.y=ja(this.sway.y,Br(i.sway.y*2.4,-.1,.1),10,t),i.sway.multiplyScalar(Math.exp(-t*14)),this.kick.multiplyScalar(Math.exp(-t*11)),this.kr.multiplyScalar(Math.exp(-t*9));let c=i.v.clone().applyQuaternion(n.cam.quaternion.clone().invert()),h=xp(this.sw),u=Math.sin(a*1.3)*.004,d=Math.sin(a*.77)*.003,f=this.welding?.0016:0,p=this.eat?Math.sin(Math.min(this.eat/.9,1)*Math.PI):0;l.position.set(.215+d-this.sway.x*.5-c.x*.006-p*.2,-.205+u+this.sway.y*.5-c.y*.006-(1-h)*.34+p*.1,-.47-c.z*.004+p*.08).add(this.kick),l.position.x+=(Math.random()-.5)*f,l.position.y+=(Math.random()-.5)*f,l.rotation.set(.03+this.sway.y*1.1-(1-h)*.9+this.kr.x+p*.5,.07+this.sway.x*1.2+this.kr.y+p*.3,-this.sway.x*1.3+i.roll*2+this.kr.z),this.rt=Math.max(0,this.rt-t*2.4);let x=Math.sin(xp(this.rt)*Math.PI),g=0;this.left.position.set(-.27+x*.17,-.44+x*.27+u,-.34-x*.22),this.left.rotation.set(.25+x*.15,-.25*x,.5-x*.45),this.left.visible=x>.01,this.welding=!1,this.cutting=!1,this.edge.visible=!1,this.hot.visible=!1,this.ghost&&(this.ghost.visible=!1),this.msg=null,this.sw>.6&&this[o]?.(t,e),o!=="grapple"&&this.gr.s!=="idle"&&this.release(),this.updGrapple(t,e);let m=this.v.welder.tool.userData.ring;m.rotation.z+=t*(this.welding?24:1.2);let v=this.welding?1.1+Math.random()*.3:1;m.scale.setScalar(v),this.use(t,e),this.eat&&(this.eat+=t,this.eat>.9&&(this.eat=0,this.finishEat()))}bestItem(t){let e=this.g.pl.inv;return(t==="food"?["meal","ration","lettuce","potato"]:["pouch"]).find(n=>e[n]>0)||""}refreshHeld(){for(let t of["food","drink"]){let e=this.bestItem(t),n=this.v[t].tool;if(n.clear(),e){let i=ni(e,this.g.mats.hand);i.scale.setScalar(.5),i.rotation.set(-.3,-.35,.1),i.position.set(-.015,.035,-.01),n.add(i)}t===this.name&&(this.heldKey=e)}}food(t,e){if(e.click&&!this.eat){let n=this.bestItem(this.name);if(!n){this.g.note(this.name==="food"?"No food":"No water pouch",this.name==="food"?"Grow it, or open canisters.":"Craft a pouch, or drink at a water processor.","info"),this.g.snd.play("no");return}if(this.g.pl.helmet){this.g.note("Your helmet is on","Eat and drink inside the cabin.","info"),this.g.snd.play("no");return}this.eat=.001,this.g.snd.play(n==="pouch"?"drink":"eat")}}drink(t,e){this.food(t,e)}finishEat(){let t=this.g.pl,e=this.bestItem(this.name),n=ze[e];e&&(t.inv[e]--,t.food=Br(t.food+(n.food||0),0,100),t.water=Br(t.water+(n.water||0),0,100),t.warm=Br(t.warm+(n.warm||0),0,100),this.refreshHeld(),this.g.ui.dirty=1)}grapple(t,e){let n=this.g,i=this.gr;if(e.click&&i.s==="idle"&&this.cd<=0){i.s="fly",i.p.copy(this.tip()),i.v.copy(n.pl.dir()).multiplyScalar(n.pl.ups.grap2?46:32).add(n.pl.v);let r=this.assist();r&&i.v.copy(r),i.t=0,this.kick.z+=.07,this.kr.x+=.12,n.snd.play("fire"),n.fx.puff(this.tip(),5,n.pl.dir(),2)}e.rclick&&i.s!=="idle"&&this.release(!0)}assist(){let t=this.g,e=t.pl,n=e.dir(),i=e.ups.grap2?46:32,r=e.ups.grap2?58:36,a=null,o=.035;for(let l of t.world.items){if(l.net||l.pull)continue;let c=l.p.clone().sub(e.p),h=c.length();if(h>r)continue;let u=c.angleTo(n),d=u-Math.min(.5/h,.05);d<o&&(o=d,a=c.addScaledVector(l.v,h/i).normalize().multiplyScalar(i))}return a}updGrapple(t,e){let n=this.g,i=this.gr,r=n.pl;this.reeling=0;let a=this.v.grapple.tool.userData;if(i.s==="idle"){if(this.claw.visible=!1,n.fx.cable.visible=!1,this.name==="grapple"&&this.v.grapple.visible){this.claw.visible=!0,this.claw.scale.setScalar(.42*.55);let u=this.tip();this.claw.position.copy(u),this.claw.quaternion.copy(this.v.grapple.getWorldQuaternion(new rn))}return}let o=this.tip(),l=r.ups.grap2?58:36,c=r.ups.grap2?15:9.5;this.claw.visible=!0,this.claw.scale.setScalar(ja(this.claw.scale.x,1,12,t));let h=0;if(i.s==="fly"){i.t+=t;let u=i.v.length()*t,d=this.g.st.ray(i.p,i.v.clone().normalize(),u+.1)||n.world.raySite(i.p,i.v.clone().normalize(),u+.1);i.p.addScaledVector(i.v,t),this.claw.lookAt(i.p.clone().sub(i.v)),h=.5,a.reel.rotation.x-=t*40;let f=null,p=.85;for(let x of n.world.items){if(x.net||x.pull)continue;let g=x.p.distanceTo(i.p);g<p&&(p=g,f=x)}f?(i.s="item",i.it=f,f.hooked=1,f.v.addScaledVector(i.v,.03),n.snd.play("latch"),n.fx.sparks(i.p,8,i.v.clone().normalize().negate())):d?(i.s="anchor",i.p.copy(d.p),i.site=d.b?null:1,n.world.site&&(i.off=i.p.clone().sub(n.world.site.g.position)),n.snd.play("latch"),n.fx.sparks(i.p,10,d.n)):i.p.distanceTo(o)>l&&(i.s="back")}if(i.s==="item"){let u=i.it;if(u.gone)i.s="back";else{let d=o.clone().sub(u.p),f=d.length();d.divideScalar(f),e.down?(u.v.lerp(d.multiplyScalar(c).add(r.v),1-Math.exp(-t*4)),this.reeling=1,this.kick.z=ja(this.kick.z,.025+Math.random()*.004,14,t)):(u.v.multiplyScalar(Math.exp(-t*.5)),h=.28,f>l&&u.v.addScaledVector(d,t*14)),i.p.copy(u.p),this.claw.lookAt(u.p.clone().multiplyScalar(2).sub(o)),f<1.5&&(u.hooked=0,this.grab(u),i.s="back",i.p.copy(o))}}if(i.s==="anchor"){i.site&&n.world.site&&i.off&&i.p.copy(n.world.site.g.position).add(i.off);let u=i.p.clone().sub(r.p),d=u.length();e.down&&d>1.4?(r.v.lerp(u.divideScalar(d).multiplyScalar(Math.min(c,2+d*1.2)),1-Math.exp(-t*2.6)),this.reeling=1):h=.22,(d>l+4||i.held&&!e.down)&&(i.s="back"),i.held=e.down,d<1.5&&e.down&&(i.s="back")}if(i.s==="back"){let u=o.clone().sub(i.p),d=u.length();i.p.addScaledVector(u.divideScalar(d||1),Math.min(d,t*62)),a.reel.rotation.x+=t*50,this.reeling=.6,h=.12,this.claw.lookAt(i.p.clone().multiplyScalar(2).sub(o)),d<1.2&&(i.s="idle",i.it=null,this.cd=.15,this.kick.z+=.03,n.snd.play("clunk",1.6),this.claw.scale.setScalar(.23))}i.s!=="idle"&&(this.claw.position.copy(i.p),i.sl=ja(i.sl||0,h,9,t),n.fx.rope(o,i.p,i.sl*Math.min(o.distanceTo(i.p)*.22,3),this.t),this.reeling===1&&(a.reel.rotation.x+=t*22))}release(t){let e=this.gr;e.it&&(e.it.hooked=0),e.it=null,e.s="back",t&&this.g.snd.play("latch")}grab(t){t.pull=8,t.hooked=0,this.g.snd.play("grab"),this.rt=1,this.g.goal("catch")}target(){let t=this.ray(13);if(!t||t.site||!t.b)return null;let e=t.b,n=e.dir;(n==null||n<0||Math.abs(t.n.dot(Me[n]))<.5&&e.cell.type==="truss")&&(n=uy(t.n));let i=t.n.dot(Me[n])>.5;return{h:t,c:e.cell,d:n,out:i,b:e}}has(t){let e=this.g.pl.inv;for(let n in t)if((e[n]||0)<t[n])return!1;return!0}pay(t){let e=this.g.pl.inv;for(let n in t)e[n]-=t[n];this.g.ui.dirty=1}welder(t,e){let n=this.g,i=n.st,r=n.pl,a=this.target();if(e.rclick){n.ui.open("build");return}let o=a?.b.eq;if(o&&a.h.t<5.5&&o.hp<1){this.msg={t:Te[o.type].n+" is damaged",k:[["Click","Hold to repair"]],bar:o.hp},this.outline(o),e.down&&(this.welding=!0,o.hp=Math.min(1,o.hp+t*.45),Math.random()<.6&&n.fx.sparks(a.h.p,2,a.h.n),n.fx.beam(0,this.tip(),a.h.p,.003,[3,7,14]),o.hp>=1&&(n.snd.play("craft"),n.note(Te[o.type].n+" repaired","","good")));return}if(e.x&&a&&a.h.t<7){let x=o||(a.b.cell&&!a.b.door?a.b.cell:null);if(x&&o?.type!=="monitor"){let g=!o&&(x.win?.[a.d]?"win":x.shield?.[a.d]?"shield":""),m=o||g?"":i.canRemoveCell(x);if(m)this.msg={t:m,bad:1};else if(this.hold+=t/1.1,this.welding=!0,this.msg={t:"Taking apart",bar:this.hold},Math.random()<.5&&n.fx.sparks(a.h.p,2,a.h.n),n.fx.beam(0,this.tip(),a.h.p,.003,[14,6,2]),this.hold>=1){this.hold=0;let v=o?o.type:g==="win"?"window":g?"shield":x.type,M={};for(let _ in Te[v].cost){let w=Math.ceil(Te[v].cost[_]*.6);w&&(M[_]=w)}if(o?.st.inv)for(let _ in o.st.inv)M[_]=(M[_]||0)+o.st.inv[_];o?(o.vis?.forEach(_=>n.world.drop(_)),i.remove(o)):g?(delete x[g][a.d],i.rebuild()):i.removeCell(x),n.gain(M),n.fx.puff(a.h.p,16,a.h.n),n.snd.play("clunk")}return}}else this.hold=0;let l=this.build;if(!l){this.msg={t:"Choose what to build",k:[["B","Build menu"],["X","Hold to take apart"]]};return}let c=Te[l],h="Aim at the station",u=null,d=a&&(a.h.p.clone().sub(i.center(a.c)).dot(zn(a.d))>0?1:0)|(a.h.p.clone().sub(i.center(a.c)).dot(ii(a.d))>0?2:0);e.r&&(this.rot=(this.rot+1)%4,n.snd.play("tab"));let f=this.ghost;if(a){if(c.kind==="cell"){h=o?"Clear the equipment from this wall first":i.canCell(a.c,a.d,l);let x=i.center(a.c).addScaledVector(Me[a.d],4.4);f.matrix.makeScale(4.4*.985,4.4*.985,4.4*.985).setPosition(x),u=[x.clone().subScalar(4.4/2+.02),x.clone().addScalar(4.4/2+.02)]}else if(c.kind==="face"){h=o?"Clear the equipment from this wall first":i.canFace(a.c,a.d,l);let x=i.center(a.c).addScaledVector(Me[a.d],l==="shield"?2.4:2.05),g=ot(4.1,4.1,4.1),m="xyz"[a.d>>1];g[m]=.34,f.matrix.makeScale(g.x,g.y,g.z).setPosition(x),u=[x.clone().addScaledVector(g,-.6),x.clone().addScaledVector(g,.6)]}else if(c.kind==="rack"){h=a.out?"Mount this inside":o?"Another machine is here":i.canRack(a.c,a.d,d),f.matrix.copy(i.matrix("rack",a.c,a.d,d,this.rot));let x=i.center(a.c).addScaledVector(Me[a.d],1.6).addScaledVector(zn(a.d),d&1?.82:-.82).addScaledVector(ii(a.d),d&2?.82:-.82);u=[x.clone().subScalar(.8),x.clone().addScalar(.8)]}else{h=a.out?o?"Equipment is mounted here":i.canExt(a.c,a.d,l):"Go outside to mount this",f.matrix.copy(i.matrix("ext",a.c,a.d,0,l==="radiator"?this.rot:this.rot));let x=c.reach*4.4,g=i.center(a.c).addScaledVector(Me[a.d],2.2+x/2),m=ot(2.2,2.2,2.2);m["xyz"[a.d>>1]]=x/2+.05,u=[g.clone().sub(m),g.clone().add(m)]}f.visible=!(c.kind==="ext"&&!a.out),f.matrixWorldNeedsUpdate=!0}!h&&!this.has(c.cost)&&(h="Not enough material");let p=h?[1.5,.3,.16]:[.22,.75,1.5];if(this.gm.uniforms.c.value.setRGB(...p),this.lm.color.setRGB(p[0]*1.6,p[1]*1.6,p[2]*1.6),a&&f.visible&&c.kind!=="rack"&&(this.edge.visible=!0,this.edge.position.copy(u[0]).add(u[1]).multiplyScalar(.5),this.edge.scale.copy(u[1]).sub(u[0]).multiplyScalar(c.kind==="face"?.84:.985)),this.msg={t:c.n,cost:c.cost,bad:!!h,sub:h,k:[["Click","Build"],...c.kind==="rack"||c.kind==="ext"?[["R","Turn"]]:[],["B","Menu"]]},e.click){if(h){n.snd.play("no"),this.kick.x+=.008;return}if(this.pay(c.cost),c.kind==="cell"){let x=_n[a.d];i.add(a.c.x+x[0],a.c.y+x[1],a.c.z+x[2],l,l==="airlock"?{out:a.d}:{}),i.rebuild()}else if(c.kind==="face"){let x=l==="window"?"win":"shield";(a.c[x]||={})[a.d]=1,i.rebuild()}else i.place(l,a.c,a.d,d,this.rot);Je.bMin.value.copy(u[0]),Je.bMax.value.copy(u[1]),Je.bP.value=0,Je.bAx.value.copy(c.kind==="cell"?Me[a.d]:ot(0,1,0)),n.bBox=u,n.snd.play("build"),this.kick.z+=.03,this.weldT=1.1,n.goal(l),n.stats.built++,c.kind,n.ui.dirty=1}}outline(t){let e=this.g.st.boxes.find(n=>n.eq===t);e&&(this.hot.visible=!0,this.hot.position.copy(e.min).add(e.max).multiplyScalar(.5),this.hot.scale.copy(e.max).sub(e.min).addScalar(.03))}cutter(t,e){let n=this.g,i=n.pl,r=n.world.site,a=i.eye(),o=i.dir(),l=null,c=5.2;if(r)for(let u of r.nodes){let d=u.p.clone().add(r.g.position).sub(a),f=d.dot(o);f>0&&f<c&&d.addScaledVector(o,-f).length()<u.r&&(c=f,l=u)}let h=this.ray(5.2);if(h&&l&&h.t<c-1.1&&(l=null),l&&(this.msg={t:ze[l.kind==="ice"?"ice":l.kind].n,k:[["Click","Hold to cut"]],bar:1-l.hp}),e.down){let u=l?a.clone().addScaledVector(o,h?Math.min(h.t,c):c):h?h.p:a.clone().addScaledVector(o,1),d=this.tip();this.cutting=!0,this.welding=!0;let f=1+Math.random()*.5;if(l||h?(n.fx.beam(0,d,u,.004*f,[16,8,3]),n.fx.beam(1,d,u,.012*f,[1.6,.7,.25]),Math.random()<.8&&n.fx.sparks(u,3,h?h.n:o.clone().negate()),n.cutP=u):n.fx.beam(0,d,d.clone().addScaledVector(o,.12),.003*f,[5,9,16]),this.kick.x+=(Math.random()-.5)*.0015,l&&(l.hp-=t*(i.ups.cut2?1.3:.62),l.m.scale.setScalar(.45+.55*Math.max(l.hp,0)),l.hp<=0)){r.g.remove(l.m),r.nodes.splice(r.nodes.indexOf(l),1);let p=l.p.clone().add(r.g.position);for(let x=0;x<l.y;x++)this.fly(l.kind,p.clone().add(ot((Math.random()-.5)*.5,(Math.random()-.5)*.5,(Math.random()-.5)*.5)));n.fx.puff(p,24,l.n,2.2,.8),n.fx.sparks(p,30,l.n),n.snd.play("clunk",1.3),n.goal("cutter")}}}fly(t,e,n){let i=this.g.world,r=ni(t,this.g.mats.ext);r.position.copy(e),this.g.scene.add(r),i.items.push({k:t,m:r,p:r.position,v:ot(),b:0,ax:ot(1,.5,.2).normalize(),w:2,r:.2,pull:.01,loot:n||{[t]:1}})}use(t,e){let n=this.g,i=n.pl,r=n.st,a=i.eye(),o=i.dir(),l=null,c=(M,_,w,b,y={})=>{l={t:M,s:_,e:w,f:b,...y}},h=null,u=1e9,d=(M,_,w)=>{let b=M.clone().sub(a),y=b.dot(o);if(y<0||y>w)return 1e9;let S=b.addScaledVector(o,-y).length();return S<_?S+y*.1:1e9};for(let M of r.leaks){let _=d(M.pos,.32,3)-1;_<u&&(u=_,h=["leak",M])}for(let M of n.world.items){if(M.pull||M.net||M.p.distanceToSquared(a)>12)continue;let _=d(M.p,.6,3.1);_<u&&(u=_,h=["item",M])}let f=n.world.site;if(f){for(let M of f.crates)if(!M.open){let _=d(M.p.clone().add(f.g.position),.6,3.1);_<u&&(u=_,h=["crate",M])}}let p=this.ray(3.4),x=p?.b?.eq,g=null,m=null,v=0;if(h&&u<1e8&&!(p&&h[0]!=="leak"&&p.t<h[1].p?.distanceTo(a)-1.2&&h[0]==="item")){let[M,_]=h;if(M==="leak"){let w=i.inv.patch||0;c("Hull puncture",w?w+" patches left":"You have no patch. Craft one (Tab).",w?"Hold to patch":null,null,{bar:this.pt||0}),v=w?1:0,w&&e.e?(this.pt=(this.pt||0)+t/.8,this.rt=Math.max(this.rt,.5),Math.random()<.3&&n.fx.sparks(_.pos,1,_.n.clone().negate()),this.pt>=1&&(i.inv.patch--,r.seal(_),n.snd.play("seal"),n.note("Puncture sealed",r.leaks.length?r.leaks.length+" left":"","good"),this.pt=0,n.ui.dirty=1)):this.pt=0}M==="item"&&(c(_.k==="can"?"Canister":ze[_.k].n,"","Take"),g=()=>this.grab(_)),M==="crate"&&(c("Cargo crate","","Open"),g=()=>{_.open=1;let w=os(Qf)[1],b=_.p.clone().add(f.g.position),y=0;for(let S in w)this.fly(S,b.clone().add(ot(y++*.2,.1,0)),{[S]:w[S]});f.g.remove(_.m),n.fx.puff(b,22,ot(0,1,0),1.6),n.snd.play("loot")})}else if(x){let M=this.eqUse(x);c(Te[x.type]?.n||"Station monitor",M.s,M.e,M.f),g=M.go,m=M.go2,this.name!=="welder"&&this.outline(x)}else{let M=p?.b?.cell,_=M?.type==="airlock"&&(p.b.door||p.b.dir===M.out||r.cellAt(i.p)===M)?M:p?.b?.door?p.b.door.c:null;if(_){let w=_.st;c("Airlock",w.ph===2?w.to?"Filling with air":"Pumping the air out":w.ph?"Hatch moving":w.p>.5?"Pressurized":"Vacuum",w.ph?null:w.p>.5?"Go outside: open the outer hatch":"Go inside: open the inner hatch",null,w.ph===2?{bar:w.p}:{}),g=()=>{r.cycle(_)}}}this.prompt=l,this.drinkT&&(this.drinkT=Math.max(0,this.drinkT-t)),e.ep&&g&&(this.rt=1,g(),n.ui.dirty=1),e.fp&&m&&(this.rt=1,m(),n.ui.dirty=1)}eqUse(t){let e=this.g,n=e.st,i=e.pl,r=i.inv,a=t.st,o=()=>{t.on=!t.on,e.snd.play("ui")},l=t.on?t.hp<=0?"Damaged. Repair it with the constructor.":t.run?"Running":t.want?"Not enough power":"Standby":"Off",c=t.on?"Turn off":"Turn on",h={s:l},u=d=>{e.gain(d);for(let f in d)delete d[f]};switch(t.type){case"monitor":return{s:n.dark?"No power":"All systems in one place",e:"Open station controls",go:()=>e.ui.open("station")};case"water":{let d={l:"Drink",go:()=>{if(i.helmet)return e.note("Your helmet is on","The cabin air is not safe.","info");if(n.water<.3)return e.snd.play("no"),e.note("The tank is empty","Load ice to melt.","info");n.water-=.4,i.water=Br(i.water+34,0,100),e.snd.play("drink")}},f={l:`Load ice (${r.ice||0})`,go:()=>{let p=Math.min(r.ice||0,6-a.ice);if(!p){e.snd.play("no");return}r.ice-=p,a.ice+=p,e.snd.play("clunk",1.5),e.goal("melt")}};return h.s=`${n.water.toFixed(1)} of ${n.waterCap} L. ${l}`,{...h,e:d.l,go:d.go,f:f.l,go2:f.go}}case"hydro":if(a.p.seed&&a.p.t>=1)return{s:Dr[a.p.seed].n+" are ready",e:"Harvest",go:()=>{let d=Dr[a.p.seed];e.gain({...d.out,[a.p.seed]:d.seed+(Math.random()<.5?1:0)}),a.p.seed=null,a.p.t=0,e.snd.play("loot")}};if(a.p.seed)return{s:`${Dr[a.p.seed].n}, ${Math.round(a.p.t*100)}% grown. ${n.water<=.01?"No water":l}`,e:c,go:o};{let d=x=>()=>{if(!r[x]){e.snd.play("no");return}r[x]--,a.p.seed=x,a.p.t=0,e.snd.play("plop"),e.goal("hydro")},f=r.seedp>0,p=r.seedl>0;return{s:f||p?"Empty":"Empty. Seeds are in the canisters outside.",e:f?`Plant potatoes (${r.seedp})`:p?`Plant lettuce (${r.seedl})`:null,go:f?d("seedp"):p?d("seedl"):null,f:f&&p?`Plant lettuce (${r.seedl})`:null,go2:f&&p?d("seedl"):null}}case"furnace":case"galley":{let d=Object.keys(a.out).length;return{s:a.n?`${Math.round(a.t*100)}%, ${a.n} left. ${l}`:d?"Ready":l,e:d?"Collect":"Open",go:d?()=>{u(a.out),e.snd.play("loot")}:()=>e.ui.open("proc",t),f:d?"Open":null,go2:()=>e.ui.open("proc",t)}}case"research":return{s:"Study one of each material to learn new designs",e:"Study items",go:()=>e.ui.open("research",t)};case"locker":return{s:Object.values(a.inv).reduce((d,f)=>d+f,0)+" items",e:"Open",go:()=>{t.open=!0,e.ui.open("locker",t),e.snd.play("clunk",1.4)}};case"nav":return{s:`${n.alt.toFixed(0)} km. ${l}`,e:"Navigate",go:()=>t.run?e.ui.open("nav",t):(e.snd.play("no"),e.note("The console has no power","","info"))};case"bunk":return{s:"Two minutes pass while you sleep",e:"Sleep",go:()=>e.sleep()};case"net":return{s:a.n?a.n+" pieces caught":t.fwd.z<-.5?"Waiting for debris":"It catches more on the front of the station",e:a.n?"Empty the net":null,go:a.n?()=>{u(a.inv),a.n=0,t.vis?.forEach(d=>e.world.drop(d)),t.vis=[],e.snd.play("loot")}:null};case"solar":return{s:t.hp<=0?l:`${(t.out||0).toFixed(1)} of 3.0 kW`};case"radiator":return{s:t.hp<=0?l:`Shedding ${(t.out||0).toFixed(1)} kW`};case"battery":return{s:`${(n.bat*.153).toFixed(2)} of ${(n.batCap*.153).toFixed(2)} kWh`};case"rtg":return{s:"1.8 kW"};case"tank":return{s:`${n.water.toFixed(0)} L water, ${n.prop.toFixed(0)} kg propellant`};case"thruster":return{s:`${n.prop.toFixed(0)} kg propellant. Fire it from the navigation console.`};default:return{...h,e:c,go:o}}}};var ri=1800,Pc=class{constructor(t,e){this.scene=t,this.p=new Float32Array(ri*3),this.v=new Float32Array(ri*3),this.c=new Float32Array(ri*4),this.s=new Float32Array(ri*2),this.life=new Float32Array(ri),this.max=new Float32Array(ri),this.k=new Float32Array(ri),this.base=new Float32Array(ri*5),this.i=0;let n=this.geo=new Ea;n.setAttribute("position",new Vt([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),n.setIndex([0,1,2,0,2,3]);let i=(f,p,x)=>{let g=new $i(p,x);g.setUsage($h),n.setAttribute(f,g)};i("aP",this.p,3),i("aV",this.v,3),i("aC",this.c,4),i("aS",this.s,2),this.mat=new on({transparent:!0,depthWrite:!1,blending:wr,blendSrc:Tr,blendDst:Ds,toneMapped:!1,vertexShader:"attribute vec3 aP,aV; attribute vec4 aC; attribute vec2 aS; varying vec4 vC; varying vec2 vU; varying float vSp; void main(){ vC=aC; vU=position.xy; vSp=aS.y; vec4 m=viewMatrix*vec4(aP,1.); vec3 v=(viewMatrix*vec4(aV,0.)).xyz; vec2 d=v.xy; float l=length(d); vec2 x=vec2(1.,0.),y=vec2(0.,1.); float st=0.; if(aS.y>0.&&l>.01){ y=d/l; x=vec2(-y.y,y.x); st=l*aS.y; } m.xy+=x*position.x*aS.x+y*position.y*(aS.x+st); gl_Position=projectionMatrix*m; }",fragmentShader:"varying vec4 vC; varying vec2 vU; varying float vSp; void main(){ float d=length(vU); float a=smoothstep(1.,vSp>0.?.0:.1,d); a*=a; gl_FragColor=vec4(vC.rgb*a,max(vC.a,0.)*a); }"}),this.m=new xe(n,this.mat),this.m.frustumCulled=!1,this.m.renderOrder=950,t.add(this.m),n.instanceCount=ri;let r=420,a=new Float32Array(r*3).map(()=>Math.random()),o=new me;o.setAttribute("position",new je(a,3)),this.dust=new ia(o,new on({transparent:!0,depthWrite:!1,blending:is,uniforms:{uT:{value:0},uI:{value:1},uH:{value:800}},vertexShader:"uniform float uT,uH; varying float vA; void main(){ vec3 b=vec3(3.6); vec3 p=position*b+vec3(sin(uT*.13+position.y*20.),cos(uT*.1+position.x*30.),sin(uT*.09+position.z*9.))*.16+uT*vec3(.012,.006,-.01); p=mod(p-cameraPosition,b)-b*.5; vec4 m=viewMatrix*vec4(p+cameraPosition,1.); float d=length(p); vA=smoothstep(1.8,1.0,d)*smoothstep(.15,.5,d)*(.4+.6*sin(uT*.8+position.x*50.)); gl_PointSize=clamp(uH*.0016/-m.z,1.,3.5); gl_Position=projectionMatrix*m; }",fragmentShader:"uniform float uI; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(1.,.95,.86)*max(vA,0.)*uI*(1.-d*d)*.32,1.); }"})),this.dust.frustumCulled=!1,this.dust.renderOrder=940,t.add(this.dust);let l=this.F=520,c=new bn(1,.7,.18);this.far=new Li(c,new ji({color:12106946,roughness:.35,metalness:.7,envMap:e.ext.metal.envMap,envMapIntensity:1}),l),this.far.frustumCulled=!1,t.add(this.far),this.fd=Array.from({length:l},()=>({p:ot((Math.random()-.5)*700,(Math.random()-.5)*260-20,(Math.random()-.5)*700),r:new Mn(Math.random()*6,Math.random()*6,0),w:(Math.random()-.5)*1.6,w2:(Math.random()-.5)*1.6,s:.15+Math.random()**4*3.4,v:2+Math.random()*5}));let h=this.cableG=new me;this.CN=40,this.CR=5,h.setAttribute("position",new je(new Float32Array(this.CN*this.CR*3),3)),h.setAttribute("normal",new je(new Float32Array(this.CN*this.CR*3),3));let u=[];for(let f=0;f<this.CN-1;f++)for(let p=0;p<this.CR;p++){let x=f*this.CR+p,g=f*this.CR+(p+1)%this.CR;u.push(x,g,x+this.CR,g,g+this.CR,x+this.CR)}h.setIndex(u),this.cable=new xe(h,new ji({color:15255690,roughness:.7,envMap:e.ext.paint.envMap})),this.cable.frustumCulled=!1,this.cable.visible=!1,this.cable.castShadow=!0,t.add(this.cable);let d=()=>{let f=new xe(new la(1,1,1,10,1,!0).rotateX(Math.PI/2).translate(0,0,.5),new vn({transparent:!0,blending:is,depthWrite:!1,toneMapped:!1}));return f.visible=!1,f.renderOrder=945,f.frustumCulled=!1,t.add(f),f};this.beams=[d(),d(),d(),d()]}add(t,e,n,i,r,a,o=0,l=0){let c=this.i=(this.i+1)%ri;this.p.set([t.x,t.y,t.z],c*3),this.v.set([e.x,e.y,e.z],c*3),this.base.set([n[0],n[1],n[2],i,r],c*5),this.s[c*2+1]=o,this.life[c]=this.max[c]=a,this.k[c]=l}burst(t,e,n,i,r,a,o,l,c,h=0,u=0,d){for(let f=0;f<e;f++){let p=ot(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(r*Math.random()).addScaledVector(n,.4+Math.random()*.6).multiplyScalar(i);d&&p.add(d),this.add(t,p,a,o,l*(.6+Math.random()*.8),c*(.5+Math.random()*.7),h,u)}}sparks(t,e,n){this.burst(t,e,n,3.4,1.1,[14,7,2.2],0,.006,.7,.035)}puff(t,e,n,i=2,r=1){this.burst(t,e,n,i,.4,[.32*r,.35*r,.38*r],.1*r,.05,1.1,0,.5)}beam(t,e,n,i,r){let a=this.beams[t];a.visible=!0,a.position.copy(e),a.lookAt(n),a.scale.set(i,i,e.distanceTo(n)),a.material.color.setRGB(...r),a.seen=1}rope(t,e,n,i){let r=this.cable;r.visible=!0;let a=this.cableG.attributes.position,o=this.cableG.attributes.normal,l=e.clone().sub(t),c=l.length()||1;l.divideScalar(c);let h=ot(0,1,0).cross(l);h.lengthSq()<.01&&h.set(1,0,0),h.normalize();let u=l.clone().cross(h),d=ot(),f=ot();for(let p=0;p<this.CN;p++){let x=p/(this.CN-1),g=Math.sin(x*Math.PI),m=n*g;d.copy(t).addScaledVector(l,x*c).addScaledVector(h,m*(Math.sin(x*11-i*5)*.5+Math.sin(x*23+i*3)*.18)).addScaledVector(u,m*(Math.cos(x*9-i*4)*.5+Math.sin(x*27)*.12));for(let v=0;v<this.CR;v++){let M=v/this.CR*6.283;f.copy(h).multiplyScalar(Math.cos(M)).addScaledVector(u,Math.sin(M));let _=p*this.CR+v;o.setXYZ(_,f.x,f.y,f.z),a.setXYZ(_,d.x+f.x*.009,d.y+f.y*.009,d.z+f.z*.009)}}a.needsUpdate=o.needsUpdate=!0}update(t,e,n,i,r){for(let c=0;c<ri;c++){if(this.life[c]<=0){this.s[c*2]=0;continue}this.life[c]-=t;let h=Math.max(this.life[c]/this.max[c],0),u=c*5,d=c*3;this.p[d]+=this.v[d]*t,this.p[d+1]+=this.v[d+1]*t,this.p[d+2]+=this.v[d+2]*t;let f=h*h;this.c[c*4]=this.base[u]*f,this.c[c*4+1]=this.base[u+1]*f,this.c[c*4+2]=this.base[u+2]*f,this.c[c*4+3]=this.base[u+3]*f,this.s[c*2]=this.life[c]>0?this.base[u+4]*(1+(1-h)*this.k[c]*14):0}for(let c of["aP","aV","aC","aS"])this.geo.attributes[c].needsUpdate=!0;this.dust.material.uniforms.uT.value=e,this.dust.material.uniforms.uI.value=i,this.dust.material.uniforms.uH.value=r,this.dust.visible=i>.02;let a=this._m||=new qt,o=this._q||=new rn,l=ot();this.fd.forEach((c,h)=>{c.p.z+=c.v*t,c.p.z>350&&(c.p.z=-350),c.r.x+=c.w*t,c.r.y+=c.w2*t;let u=Math.hypot(c.p.x,c.p.y,c.p.z)<46?0:1;a.compose(c.p,o.setFromEuler(c.r),l.setScalar(c.s*u)),this.far.setMatrixAt(h,a)}),this.far.instanceMatrix.needsUpdate=!0;for(let c of this.beams)c.seen||(c.visible=!1),c.seen=0}};var Lc=class{constructor(){this.on=!1,this.vol=.8,this.vac=0}start(){if(this.ctx){this.ctx.resume();return}let t=this.ctx=new(window.AudioContext||window.webkitAudioContext);this.on=!0,this.out=t.createGain(),this.out.gain.value=this.vol;let e=t.createDynamicsCompressor();this.out.connect(e).connect(t.destination),this.world=t.createBiquadFilter(),this.world.type="lowpass",this.world.frequency.value=16e3,this.wg=t.createGain(),this.world.connect(this.wg).connect(this.out),this.ui=t.createGain(),this.ui.connect(this.out);let n=t.createBuffer(1,t.sampleRate*3,t.sampleRate),i=n.getChannelData(0);for(let h=0;h<i.length;h++)i[h]=Math.random()*2-1;this.nb=n;let r=t.sampleRate*1.6,a=t.createBuffer(2,r,t.sampleRate);for(let h=0;h<2;h++){let u=a.getChannelData(h);for(let d=0;d<r;d++)u[d]=(Math.random()*2-1)*Math.pow(1-d/r,3.2)}this.rev=t.createConvolver(),this.rev.buffer=a;let o=t.createGain();o.gain.value=.22,this.rev.connect(o).connect(this.world),this.hum=this.loop(180,"lowpass",0,"world"),this.fan=this.loop(900,"bandpass",0,"world",.5),this.breath=this.loop(1100,"bandpass",0,"ui",1.1),this.jet=this.loop(520,"lowpass",0,"ui"),this.hiss=this.loop(4200,"highpass",0,"world"),this.weld=this.loop(2600,"bandpass",0,"world",.6),this.reel=this.loop(300,"bandpass",0,"ui",4);let l=t.createOscillator(),c=this.o1=t.createGain();l.frequency.value=58,l.type="triangle",c.gain.value=0,l.connect(c).connect(this.world),l.start(),this.pad()}loop(t,e,n,i,r=.7){let a=this.ctx,o=a.createBufferSource(),l=a.createBiquadFilter(),c=a.createGain();return o.buffer=this.nb,o.loop=!0,l.type=e,l.frequency.value=t,l.Q.value=r,c.gain.value=n,o.connect(l).connect(c).connect(this[i]),o.start(0,Math.random()*2),{b:l,a:c}}set(t,e,n){if(!this.ctx||!t)return;let i=this.ctx.currentTime;(t.a||t).gain.setTargetAtTime(e,i,.08),n&&t.b.frequency.setTargetAtTime(n,i,.06)}tone(t,e,{type:n="sine",g:i=.2,to:r=t,at:a=0,a:o=.004,ui:l=!1,rev:c=0}={}){if(!this.ctx)return;let h=this.ctx,u=h.currentTime+a,d=h.createOscillator(),f=h.createGain();d.type=n,d.frequency.setValueAtTime(t,u),d.frequency.exponentialRampToValueAtTime(Math.max(r,10),u+e),f.gain.setValueAtTime(0,u),f.gain.linearRampToValueAtTime(i,u+o),f.gain.exponentialRampToValueAtTime(1e-4,u+e),d.connect(f).connect(l?this.ui:this.world),c&&f.connect(this.rev),d.start(u),d.stop(u+e+.05)}noise(t,{f:e=1e3,to:n=e,q:i=1,g:r=.3,type:a="bandpass",at:o=0,a:l=.003,ui:c=!1,rev:h=0}={}){if(!this.ctx)return;let u=this.ctx,d=u.currentTime+o,f=u.createBufferSource(),p=u.createBiquadFilter(),x=u.createGain();f.buffer=this.nb,f.loop=!0,p.type=a,p.Q.value=i,p.frequency.setValueAtTime(e,d),p.frequency.exponentialRampToValueAtTime(n,d+t),x.gain.setValueAtTime(0,d),x.gain.linearRampToValueAtTime(r,d+l),x.gain.exponentialRampToValueAtTime(1e-4,d+t),f.connect(p).connect(x).connect(c?this.ui:this.world),h&&x.connect(this.rev),f.start(d,Math.random()*2),f.stop(d+t+.05)}play(t,e=1){if(!this.ctx)return;let n=(...r)=>this.tone(...r),i=(...r)=>this.noise(...r);switch(t){case"fire":i(.22,{f:2400,to:300,g:.5,ui:!0}),n(150,.18,{to:46,g:.5,ui:!0});break;case"latch":n(900,.05,{type:"square",g:.1,ui:!0}),n(210,.14,{to:90,g:.5,ui:!0,at:.02}),i(.07,{f:3200,g:.35,ui:!0});break;case"clunk":n(120*e,.2,{to:52,g:.55,rev:.5}),i(.1,{f:700,g:.4,rev:1});break;case"grab":n(420,.09,{to:720,g:.13,ui:!0,type:"triangle"}),i(.09,{f:1800,g:.16,ui:!0}),n(880,.16,{g:.07,ui:!0,at:.06});break;case"loot":[523,659,784].forEach((r,a)=>n(r,.2,{g:.08,ui:!0,at:a*.05,type:"triangle"}));break;case"ui":n(1250,.035,{g:.045,ui:!0,type:"triangle"});break;case"page":i(.16,{f:1900,to:4200,q:.6,g:.11,ui:!0,a:.05});break;case"switch":n(1500,.02,{g:.1,ui:!0,type:"square"}),i(.04,{f:2600,g:.2,ui:!0});break;case"tab":n(820,.05,{g:.05,ui:!0,type:"triangle"});break;case"no":n(190,.13,{g:.12,ui:!0,type:"square",to:150});break;case"craft":i(.12,{f:1500,g:.25,ui:!0}),n(330,.1,{g:.14,ui:!0,type:"triangle"}),n(660,.25,{g:.1,ui:!0,at:.09,type:"triangle"});break;case"build":i(.9,{f:500,to:3400,g:.16,rev:1,a:.2}),n(70,.9,{to:130,g:.22,type:"sawtooth",a:.2}),n(96,.3,{to:46,g:.75,at:.95,rev:1}),i(.12,{f:900,g:.5,at:.95,rev:1}),n(1046,.35,{g:.05,at:1,ui:!0});break;case"learn":[392,523,659,784,1046].forEach((r,a)=>n(r,.7,{g:.08,ui:!0,at:a*.09,type:"triangle"}));break;case"hatch":i(.75,{f:260,to:520,g:.34,rev:1,a:.06}),n(64,.7,{to:88,g:.3,type:"sawtooth",a:.05}),n(92,.25,{to:44,g:.7,at:.68,rev:1});break;case"vent":i(1.9,{f:5200,to:500,g:.5,type:"lowpass",a:.05});break;case"fill":i(1.9,{f:500,to:5600,g:.42,type:"lowpass",a:.5});break;case"done":n(880,.22,{g:.1,type:"triangle",rev:1}),n(1320,.4,{g:.08,at:.12,type:"triangle",rev:1});break;case"eat":for(let r=0;r<3;r++)i(.09,{f:1400+r*200,g:.24,at:r*.22,ui:!0});break;case"drink":for(let r=0;r<3;r++)n(260+r*40,.13,{to:420,g:.13,at:r*.2,ui:!0});break;case"hit":n(66,.7,{to:28,g:1,rev:1}),i(.3,{f:420,to:90,g:.9,rev:1,type:"lowpass"}),n(1900*e,.5,{to:1500,g:.05,rev:1});break;case"alarm":for(let r=0;r<3;r++)n(740,.16,{g:.11,at:r*.38,ui:!0,type:"square"}),n(560,.16,{g:.11,at:r*.38+.17,ui:!0,type:"square"});break;case"warn":n(660,.12,{g:.1,ui:!0,type:"triangle"}),n(520,.2,{g:.1,ui:!0,type:"triangle",at:.14});break;case"hurt":i(.18,{f:500,g:.3,ui:!0});break;case"plop":n(380,.1,{to:190,g:.2}),i(.08,{f:1200,g:.15});break;case"seal":i(.15,{f:3e3,to:400,g:.4}),n(140,.16,{to:70,g:.5});break;case"laser":n(2400,.25,{to:700,g:.05,type:"sawtooth"});break;case"boom":i(1.4,{f:300,to:40,g:.8,type:"lowpass",ui:!0});break;case"goal":[523,784,1046].forEach((r,a)=>n(r,.9,{g:.07,ui:!0,at:a*.14}));break}}pad(){let t=this.ctx,e=[[55,82.4,110,164.8,246.9],[49,73.4,123.5,146.8,220],[43.7,87.3,130.8,164.8,196],[36.7,73.4,110,138.6,220]],n=0,i=()=>{if(this.ctx){if(this.music!==0&&t.state==="running"){let r=t.currentTime+.1,a=e[n++%4],o=19;a.forEach((l,c)=>{for(let h of[-1,1]){let u=t.createOscillator(),d=t.createGain(),f=t.createBiquadFilter(),p=t.createStereoPanner();u.type=c<2?"triangle":"sawtooth",u.frequency.value=l,u.detune.value=h*(5+c*1.5),f.type="lowpass",f.frequency.setValueAtTime(180,r),f.frequency.linearRampToValueAtTime(520+c*60,r+o*.5),f.frequency.linearRampToValueAtTime(160,r+o),d.gain.setValueAtTime(0,r),d.gain.linearRampToValueAtTime(c<2?.035:.01,r+o*.45),d.gain.linearRampToValueAtTime(0,r+o),p.pan.value=h*.5,u.connect(f).connect(d).connect(p).connect(this.ui),u.start(r),u.stop(r+o+.1)}})}setTimeout(i,13500)}};i()}frame(t){if(!this.ctx)return;let e=this.ctx.currentTime,n=t.vac;this.world.frequency.setTargetAtTime(n>.5?260:16e3,e,.15),this.wg.gain.setTargetAtTime(n>.5?.35:1,e,.15),this.set(this.hum,t.power?.1:.015),this.set(this.fan,t.power?.035:0,700+t.load*90),this.set(this.o1,t.power?.028:0);let i=Math.sin(t.t*(1.5+t.stress*2.4));this.set(this.breath,n>.5?Math.max(0,i)**2*.055*(1+t.stress):0,i>0&&Math.cos(t.t*(1.5+t.stress*2.4))>0?1500:800),this.set(this.jet,t.jet*.12,380+t.jet*300),this.set(this.hiss,t.hiss*.12),this.set(this.weld,t.weld?.1+Math.random()*.22:0),this.set(this.reel,t.reel*.5,240+t.reel*240)}};var Hn=(s,t=document)=>t.querySelector(s),Ct=(s,t,e)=>{let n=document.createElement(s);return t&&(n.className=t),e!=null&&(n.innerHTML=e),n},Dc=s=>`${Math.max(0,s)/60|0}:${String(Math.max(0,s)%60|0).padStart(2,"0")}`,dy=[["hp","Health",.35],["air","Air",.25],["water","Water",.25],["food","Food",.25],["warm","Warmth",.4],["jet","Jets",.2]],zs=74,fy=s=>{let t="";for(let e=0;e<=10;e++)t+=`<path d="M14 ${zs-e*zs/10}h${e%5?5:10}" stroke="#fff" stroke-width="1.6"/>`;return`<svg width="26" height="${zs}"><rect x="11" y="${zs*(1-s)}" width="3" height="${zs*s}" fill="#ff5a30"/><path d="M14 0v${zs}" stroke="#fff" stroke-width="1.6"/>${t}<polygon points="0,-6 11,0 0,6" fill="#fff"/></svg>`},kr=(s,t,e,n,i,r,a="")=>{let o=h=>(Math.max(0,Math.min(1,(h-t)/(e-t)))*100).toFixed(2)+"%",l=(parseFloat(o(i))-parseFloat(o(n))).toFixed(2)+"%",c="";for(let h=t;h<=e+1e-6;h+=r){let u=h>e-r/2;c+=`<svg x="${o(h)}" overflow="visible"><path d="M0 14v7" stroke="#12181b" stroke-width="1.2"/><text y="33" text-anchor="${h===t?"start":u?"end":"middle"}">${+h.toFixed(2)}${u?a:""}</text></svg>`}return`<svg class="scale"><rect y="13.4" width="100%" height="1.2" fill="#12181b"/><rect x="${o(n)}" y="9" width="${l}" height="5" fill="#2f7650"/>${c}<svg x="${o(s)}" overflow="visible"><polygon points="-7,0 7,0 0,12" fill="${s<n||s>i?"#cf3f16":"#12181b"}"/></svg></svg>`},Nc=class{constructor(t){this.g=t,this.r=Hn("#ui"),this.ic={},this.panel=null,this.dirty=1,this.hud=Ct("div","hud off",'<div id="cross"></div><div id="prompt"></div><div id="vit"></div><div id="hot"></div><div id="orb"><span></span><svg viewBox="-37 -37 74 74"></svg></div><div id="sta"></div><div id="goal"></div><div id="notes"></div><div id="mks"></div>'),this.r.append(this.hud),this.q={};for(let e of["cross","prompt","vit","hot","orb","sta","goal","notes","mks"])this.q[e]=Hn("#"+e,this.hud);this.vit={};for(let[e,n,i]of dy){let r=Ct("div","",`<span class="v"></span>${fy(i)}<span>${n}</span>`);this.q.vit.append(r),this.vit[e]={l:i,p:Hn("polygon",r),c:r.firstChild,f:-1}}this.hs=zi.map((e,n)=>{let i=Ct("div","",`<img alt=""><span>${n+1}</span><em></em>`);return this.q.hot.append(i),i}),this.mk={}}img(t,e=""){return`<img ${e&&`class="${e}"`} src="${this.ic[t]||""}" alt="">`}cost(t,e){let n=this.g.pl.inv;return'<div class="cost">'+Object.keys(t).map(i=>`<span class="${(n[i]||0)<t[i]?"no":""}" title="${ze[i].n}">${this.img(i)}${Math.min(n[i]||0,999)}/${t[i]}</span>`).join("")+(e?`<span class="${this.g.st.water<e?"no":""}">${e} L water</span>`:"")+"</div>"}orbit(){let t=this.g.sky,e=30,n=(o,l=e)=>{let c=o*6.28318531-1.5708;return`${(Math.cos(c)*l).toFixed(1)} ${(Math.sin(c)*l).toFixed(1)}`},i=null,r=null,a=240;for(let o=0;o<a;o++){let l=!t.visAt(o/a*600),c=!t.visAt((o+1)/a*600);!l&&c&&(i=(o+1)/a),l&&!c&&(r=(o+1)/a)}r<i&&(r+=1),Hn("svg",this.q.orb).innerHTML=`<circle r="21" fill="#d9dedc"/><path d="M${n(i,21)}A21 21 0 0 1 ${n(r,21)}Z" fill="#1c2529"/><path d="M${n(r)}A${e} ${e} 0 ${1-(r-i)>.5?1:0} 1 ${n(i+1)}" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M${n(i)}A${e} ${e} 0 ${r-i>.5?1:0} 1 ${n(r)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="1.5 3"/><circle r="4.6" fill="#fff" stroke="#000" stroke-width="1.6"/>`,this.od=Hn("svg",this.q.orb).lastChild}note(t,e,n="info"){let i=Ct("div",n,`<b>${t}</b>${e?`<p>${e}</p>`:""}`);for(this.q.notes.append(i);this.q.notes.children.length>5;)this.q.notes.firstChild.remove();setTimeout(()=>{i.style.opacity=0,setTimeout(()=>i.remove(),420)},n==="bad"?7500:4800)}got(t,e){let n=this.gots||={},i=n[t];for(i?.e.isConnected&&i.e.style.opacity!=="0"?(i.n+=e,clearTimeout(i.t)):(i=n[t]={n:e,e:Ct("div","got")},this.q.notes.append(i.e)),i.e.innerHTML=`${ze[t].n}${this.img(t)}<b>+${i.n}</b>`,i.t=setTimeout(()=>{i.e.style.opacity=0,setTimeout(()=>i.e.remove(),420)},2600);this.q.notes.children.length>6;)this.q.notes.firstChild.remove()}frame(t){let e=this.g,n=e.pl,i=e.st,r=e.hands;if(this.hud.classList.toggle("off",!e.playing||!!this.panel),!e.playing)return;let a=!e.locked&&!this.panel,o=a?null:r.msg,l=a?{t:"Click to look around"}:r.prompt,c=o&&(r.name==="welder"||r.name==="cutter"),h=c&&!(l?.e&&r.name==="cutter")&&!(l?.e&&r.name==="welder"&&!r.build)?o:l||o,u="";if(h){let S=h===o?o.k||[]:[l.e&&["E",l.e],l.f&&["F",l.f]].filter(Boolean);u=`<h3>${h.t}</h3>${h.s?`<p>${h.s}</p>`:""}${h.sub?`<p class="bad">${h.sub}</p>`:""}${h.cost?this.cost(h.cost):""}<div class="do">${S.map(C=>`<span><kbd>${C[0]}</kbd>${C[1]}</span>`).join("")}</div>${h.bar?`<i class="ruler"><b style="width:${Math.min(h.bar,1)*100}%"></b></i>`:""}`}if(u!==this.ph&&(this.q.prompt.innerHTML=this.ph=u),this.q.cross.className=h&&!h.bad&&h.k!==void 0|!!h?.e?"on":r.name==="grapple"&&e.lead?"lead":"",(this.ft=(this.ft||0)+t)<.1&&!this.dirty){this.marks();return}this.ft=0;let d=(S,C,A,D)=>{let k=this.vit[S];C=Math.max(0,Math.min(1,C)),Math.abs(C-k.f)>.003&&(k.f=C,k.p.style.transform=`translateY(${(1-C)*zs}px)`),k.t!==A&&(k.c.textContent=k.t=A),k.c.classList.toggle("low",D??C<k.l)};if(d("hp",n.hp/100,""+Math.ceil(n.hp)),n.helmet?d("air",n.o2/n.o2Max,Dc(n.o2),n.o2<60):d("air",(i.air.o2-11)/12,i.air.o2.toFixed(1)+" kPa",i.air.o2<16.5),d("water",n.water/100,""+Math.ceil(n.water)),d("food",n.food/100,""+Math.ceil(n.food)),d("warm",n.warm/100,n.helmet?"Suit":i.T.toFixed(0)+" \xB0C"),d("jet",n.jet,Math.round(n.jet*100)+"%"),this.hs.forEach((S,C)=>{let A=zi[C],D=C<3?A:r.bestItem(A)||(A==="food"?"ration":"pouch"),k=C<3?"":A==="food"?["meal","ration","lettuce","potato"].reduce((V,K)=>V+(n.inv[K]||0),0):n.inv.pouch||0,N=S.children[0],z=this.ic[D]||"";S.k!==D&&z&&(S.k=D,N.src=z),S.className=(r.want===C?"on ":"")+((C<3?n.tools[A]:k)?"":"no"),S.children[2].textContent=k?"\xD7"+k:""}),this.hw!==r.want){this.hw=r.want;let S=zi[r.want],C=S==="food"||S==="drink"?r.bestItem(S):0;this.q.hot.dataset.n=C?ze[C].n:C===""?S==="food"?"No food":"No water pouch":fu[S].n,this.q.hot.classList.add("say"),clearTimeout(this.ht),this.ht=setTimeout(()=>this.q.hot.classList.remove("say"),1500)}let f=e.sky.phase(e.time)*6.28318531-1.5708;this.od.setAttribute("cx",Math.cos(f)*30),this.od.setAttribute("cy",Math.sin(f)*30);let p=e.sky.visAt(e.time),x=0;for(;x<600&&e.sky.visAt(e.time+x)===p;)x+=3;let g=`<b>${Dc(x)}</b>${p?"of sunlight left":"until sunrise"}`;g!==this.ot&&(this.q.orb.firstChild.innerHTML=this.ot=g);let m=[],v=i.air;i.leaks.length&&m.push(["bad",i.leaks.length>1?i.leaks.length+" hull punctures":"Hull puncture"]),i.dark?m.push(["bad","No power"]):i.stat.short?m.push(["warn","Not enough power"]):i.bat<i.batCap*.15&&i.stat.gen<i.stat.used&&m.push(["warn","Battery low"]),v.o2<17.5&&m.push([v.o2<16?"bad":"warn",`Oxygen low, ${v.o2.toFixed(1)} kPa`]),v.co2>1.1&&m.push([v.co2>1.8?"bad":"warn",`CO\u2082 high, ${v.co2.toFixed(1)} kPa`]),i.T>27&&m.push([i.T>31?"bad":"warn",`Cabin hot, ${i.T.toFixed(0)} \xB0C`]),i.T<16&&m.push([i.T<13?"bad":"warn",`Cabin cold, ${i.T.toFixed(0)} \xB0C`]),i.pressure<80&&m.push([i.pressure<60?"bad":"warn",`Pressure low, ${i.pressure.toFixed(0)} kPa`]),i.water<1&&m.push(["warn","Water tank empty"]),i.alt<350&&m.push([i.alt<310?"bad":"warn",`Orbit low, ${i.alt.toFixed(0)} km`]),e.world.shower&&m.push(["bad",e.world.showerT>0?`Debris shower in ${Dc(e.world.showerT)}`:"Debris shower"]);let M=i.eqs.filter(S=>S.hp<=0).length;M&&m.push(["warn",M>1?M+" machines damaged":"1 machine damaged"]);let _=this.lamps||={},w={};for(let[S,C]of m){let A=C.replace(/[\d.:]+/g,"");w[A]=1;let D=_[A];D||(D=_[A]=Ct("p"),this.q.sta.append(D),S==="bad"&&e.snd.play("warn")),D.className!==S&&(D.className=S),D.textContent!==C&&(D.textContent=C)}for(let S in _)w[S]||(_[S].remove(),delete _[S]);let b=Nr[e.goalI],y=b?e.goalI+"/"+e.goalN:"";if(y!==this.gk&&!this.gd){let S=this.gi!==e.goalI;this.gk=y,this.gi=e.goalI,b?(S||!this.q.goal.firstChild)&&(this.q.goal.innerHTML=`<div><svg viewBox="0 0 21 21"><rect x="1" y="1" width="18" height="18" fill="none" stroke="#12181b" stroke-width="2"/><path d="M4 10l5 6L20-2" fill="none" stroke="#1f5c93" stroke-width="3.4"/></svg><h3>${b.t} <em></em></h3><p>${b.h}</p></div>`):this.q.goal.innerHTML="";let C=Hn("em",this.q.goal);C&&(C.textContent=b.n>1?`${e.goalN} of ${b.n}`:"")}this.marks(),this.dirty=0}goalDone(){if(this.gd)return;this.gd=1;let t=this.q.goal.firstChild;t?.classList.add("ok"),setTimeout(()=>t?.classList.add("out"),1100),setTimeout(()=>{this.gd=0,this.gk=null,this.dirty=1},1700)}marks(){let t=this.g,e=t.pl,n={};if(t.st.ambient(e.p)<.1){let r=e.homePt(),a=r.distanceTo(e.p);a>7&&(n.home=[r,`Airlock ${a.toFixed(0)} m${a>14?". Hold H to return":""}`,""])}let i=t.world.site;if(i){let r=i.g.position.distanceTo(e.p);r>12&&i.age>1&&(n.site=[i.g.position,`${yi[i.type].n} ${r.toFixed(0)} m`,"site"])}for(let r of["home","site"]){let a=this.mk[r];if(!n[r]){a&&(a.style.display="none");continue}a||(a=this.mk[r]=Ct("div","mk "+n[r][2]),this.q.mks.append(a));let o=n[r][0].clone().project(t.cam),l=innerWidth,c=innerHeight,h=o.x,u=o.y;if(o.z>1){h=-h,u=-u;let d=Math.max(Math.abs(h),Math.abs(u),.001);h/=d,u/=d}h=Math.max(-.88,Math.min(.88,h)),u=Math.max(-.52,Math.min(.8,u)),a.style.display="",a.style.transform=`translate(${((h*.5+.5)*l).toFixed(1)}px,${((.5-u*.5)*c).toFixed(1)}px) translateX(-50%)`,a.tx!==n[r][1]&&(a.textContent=a.tx=n[r][1])}}open(t,e){this.panel&&this.close(!1),this.panel=t,this.arg=e,this.p=Ct("div","pan"),this.r.append(this.p),this.p.onmousedown=n=>{n.target===this.p&&t!=="pause"&&this.close()},this.g.unlock(),this.g.snd.play("page"),this.draw()}close(t=!0){this.panel&&(this.panel==="locker"&&this.arg&&(this.arg.open=!1),this.p?.remove(),this.p=null,this.panel=null,t&&this.g.lock(),this.g.snd.play("page"))}box(t,e,n={}){let i=[["craft","Inventory","var(--blue)",""],["build","Build","var(--yel)","yel"],["station","Station","var(--red)",""],["research","Designs","var(--grn)",""]],r=Hn(".book",this.p);r||(r=Ct("div"),this.p.append(r)),r.className="book "+(n.slim?"slim":""),r.innerHTML=`<div class="page"><div class="hd"><h2>${t}</h2><button class="x"><kbd>Esc</kbd>Close</button></div><div class="body"></div></div><div class="rings">${[12.5,37.5,62.5,87.5].map(o=>`<i style="top:calc(${o}% - 4px)"></i>`).join("")}</div>${n.tabs?`<div class="tabs">${i.map(o=>`<button data-t="${o[0]}" style="--c:${o[2]}" class="${o[3]} ${this.panel===o[0]?"on":""}">${o[1]}</button>`).join("")}</div>`:""}`;let a=Hn(".body",r);return a.append(...[].concat(e)),Hn(".x",r).onclick=()=>(n.close||(()=>this.close()))(),r.querySelectorAll("[data-t]").forEach(o=>o.onclick=()=>{this.panel=o.dataset.t,this.arg=null,this.g.snd.play("page"),this.draw()}),a}draw(){let t=()=>[...this.p?.querySelectorAll(".body,.list")||[]],e=t().map(i=>i.scrollTop),n=this.dp===this.panel;this["p_"+this.panel]?.(),n&&t().forEach((i,r)=>{i.scrollTop=e[r]||0}),this.dp=this.panel}tick(){["station","nav","proc"].includes(this.panel)&&(this.pt=(this.pt||0)+1)%30===0&&!this.p.querySelector("button:active")&&this.draw()}parts(t,e,n,i=16){let r=Ct("div","parts"),a=ka.filter(o=>t[o]>0);for(let o of a){let l=Ct("button","",`${this.img(o)}<em>${t[o]}</em>${ze[o].n}`);l.onclick=c=>e(o,c.shiftKey),l.onmouseenter=l.onfocus=()=>{n&&(n.innerHTML=`<b>${ze[o].n}</b>${ze[o].d}${ze[o].food!=null?" Click to eat or drink it.":ze[o].use?" Click to vent it.":""}`)},r.append(l)}for(let o=a.length;o<Math.max(i,Math.ceil(a.length/4)*4);o++)r.append(Ct("div"));return r}p_craft(){let t=this.g,e=t.pl,n=Ct("div","say",ka.some(l=>e.inv[l]>0)?"Point at an item to read about it.":"You carry nothing. Go outside and catch debris with the grapple."),i=Ct("div");i.append(this.parts(e.inv,l=>{let c=ze[l];if(c.use==="vent"){if(t.st.ambient(e.p)<.5){t.snd.play("no"),n.innerHTML="<b>Not in vacuum</b>Vent the bottle inside the station.";return}e.inv[l]--,t.st.air.n2+=14/t.st.n,t.st.air.o2+=3.6/t.st.n,t.snd.play("vent"),this.draw()}else if(c.food!=null){if(e.helmet){t.snd.play("no"),n.innerHTML="<b>Your helmet is on</b>Eat and drink inside the cabin.";return}e.inv[l]--,e.food=Math.min(100,e.food+c.food),e.water=Math.max(0,Math.min(100,e.water+c.water)),c.warm&&(e.warm=Math.min(100,e.warm+c.warm)),t.snd.play(l==="pouch"?"drink":"eat"),this.draw()}},n),n);let r=Ct("div","rec");for(let l of pu){if(l.tool&&e.tools[l.tool]||l.up&&e.ups[l.up])continue;let c=(l.need||[]).filter(x=>!t.known[x]),h=l.tool?fu[l.tool]:l.out&&!l.n?ze[Object.keys(l.out)[0]]:l,u=l.out?Object.values(l.out)[0]:1,d=l.prop&&t.st.prop>=t.st.propCap,f=!c.length&&!d&&t.hands.has(l.cost)&&(!l.liters||t.st.water>=l.liters),p=Ct("button",c.length?"lock":"",`${this.img(l.icon||l.tool||Object.keys(l.out||{})[0])}<div><b>${h.n}${u>1?`, ${u}`:""}</b><p>${c.length?"First study "+c.map(x=>ze[x].n.toLowerCase()).join(" and "):d?"The tank is full":h.d}</p></div><div class="side">${this.cost(l.cost,l.liters)}${f?'<span class="go">Make</span>':""}</div>`);p.disabled=!f,p.onclick=()=>{t.craft(l),this.draw()},r.append(p)}let a=Ct("div","two w"),o=Ct("div");o.append(r),a.append(i,o),this.box("Inventory",a,{tabs:1})}p_build(){let t=this.g,e=Ct("div","cat"),n=Ct("div","list"),i=Ct("div","det"),r=a=>{this.bk=a;let o=Te[a],l=(o.need||[]).filter(h=>!t.known[h]),c=t.pl.inv;i.innerHTML=`${this.img(a,"big")}<h3>${o.n}</h3><p>${o.d}</p><table>${Object.keys(o.cost).map(h=>`<tr><td>${this.img(h)}${ze[h].n}</td><td class="${(c[h]||0)<o.cost[h]?"no":""}">${c[h]||0} of ${o.cost[h]}</td></tr>`).join("")}${o.load?`<tr><td>Power</td><td>${o.load} kW</td></tr>`:""}<tr><td>Place it</td><td>${{cell:"On any wall or truss",face:"On a clear wall",rack:"On an inside wall",ext:"Outside"}[o.kind]}</td></tr></table>${l.length?`<p class="no" style="margin-top:12px">First study ${l.map(h=>ze[h].n.toLowerCase()).join(", ")} at a research bench.</p>`:""}`};for(let a of Zf){let o=Ct("section","",`<h4>${a}</h4>`),l=Ct("div","f");for(let c in Te){let h=Te[c];if(h.g!==a)continue;let u=(h.need||[]).some(f=>!t.known[f]),d=Ct("button","bld "+(u?"lock":t.hands.has(h.cost)?"":"poor")+(t.hands.build===c?" sel":""),`${this.img(c)}<b style="font-weight:${t.hands.has(h.cost)&&!u?700:400}">${h.n}</b>`);d.onmouseenter=d.onfocus=()=>r(c),d.onclick=()=>{if(u){t.snd.play("no"),r(c);return}t.hands.setBuild(c),t.hands.select(1),this.close()},l.append(d)}o.append(l),n.append(o)}r(this.bk||t.hands.build||"module"),e.append(n,i),this.box("Build",e,{tabs:1}).style.overflow="hidden"}p_station(){let t=this.g,e=t.st,n=e.air,i=e.stat,r=h=>(h||0).toFixed(1),a=(h,u,d="")=>`<tr><td>${h}</td><td class="${d}">${u}</td></tr>`,o=Ct("div","ledger"),l=i.gen-i.used;o.innerHTML=`
    <section><h4>Oxygen<span>${r(n.o2)} kPa</span></h4>${kr(n.o2,10,26,17.5,23,4," kPa")}<table>${a("Carbon dioxide, keep below 1.4",n.co2.toFixed(2)+" kPa",n.co2>1.4?"no":"")}${a("Total pressure",e.pressure.toFixed(0)+" kPa",e.pressure<70?"no":"")}${a("Hull punctures",e.leaks.length||"None",e.leaks.length?"no":"")}</table></section>
    <section><h4>Temperature<span>${r(e.T)} \xB0C</span></h4>${kr(e.T,0,45,16,28,5," \xB0C")}<table>${a("Machines, crew, and sunlight","+"+r(i.elec+i.body+i.sun)+" kW")}${a("Lost through the hull","\u2212"+r(i.loss)+" kW")}${a("Radiators",`\u2212${r(i.rad)} of ${r(i.radCap)} kW`)}${a("Result",Math.abs(i.net)<.04?"Steady":i.net>0?"Getting warmer":"Getting colder")}</table></section>
    <section><h4>Battery<span>${(e.bat*.153).toFixed(2)} kWh</span></h4>${kr(e.bat*.153,0,Math.max(e.batCap,1)*.153,Math.max(e.batCap,1)*.153*.2,Math.max(e.batCap,1)*.153,Math.max(e.batCap,1)*.153/4," kWh")}<table>${a("Generated",r(i.gen)+" kW")}${a("Used",r(i.used)+" kW")}${a("At this rate",e.bat>=e.batCap-.01&&l>=0?"Full":l>=0?"Charging":"Empty in "+Dc(e.bat/-l*60),l<0&&e.bat/-l<2?"no":"")}</table></section>
    <section><h4>Altitude<span>${r(e.alt)} km</span></h4>${kr(e.alt,250,650,350,650,100," km")}<table>${a("Drag",e.alt>=600?"None":`\u2212${(i.drag||0).toFixed(2)} km per minute`)}${a("Propellant",`${e.prop.toFixed(0)} of ${e.propCap} kg`)}${a("Water tank",`${r(e.water)} of ${e.waterCap} L`,e.water<1?"no":"")}</table></section>`;let c=Ct("div","sw");for(let h of e.eqs){let u=Te[h.type];if(!u?.load)continue;let d=Ct("button",h.on?"on":"",`<i></i>${u.n}<em>${h.hp<=0?"Damaged":h.on?h.run?u.load+" kW":h.want?"No power":"Standby":"Off"}</em>`);d.onclick=()=>{h.on=!h.on,t.snd.play("switch"),e.tick(.001,0),this.draw()},c.append(d)}this.box("Station",[o,Ct("h4","","Machine switches"),c],{tabs:1})}p_research(){let t=this.g,e=this.arg?.type==="research"?this.arg:null,n=Ct("div","rec");for(let i of Jf){let r=[...Object.values(Te),...pu.map(c=>({...c,n:c.n||ze[c.id]?.n}))].filter(c=>c.need?.includes(i)).map(c=>/^(CO|Sab)/.test(c.n)?c.n:c.n.toLowerCase()),a=t.known[i],o=t.pl.inv[i]||0,l=Ct("button","",`${this.img(i)}<div><b>${ze[i].n}</b><p>For the ${r.join(", ")}</p></div><div class="side">${a?'<span class="stamp">Studied</span>':e&&o?'<span class="go">Study one</span>':e?"You have none":"Not studied"}</div>`);l.disabled=a||!e||!o,l.onclick=()=>{t.pl.inv[i]--,t.known[i]=1,t.snd.play("learn"),t.goal("research"),this.draw()},n.append(l)}this.box(e?"Research bench":"Designs",[Ct("p","say",e?"Study a material to learn what you can build from it. Each study uses up one item.":"Study these materials at a research bench. Some designs need more than one of them."),n],{tabs:!e,slim:!!e})}p_proc(){let t=this.g,e=this.arg,n=e.st,i=Ct("div","rec");Lr[e.type].forEach((o,l)=>{let c=Object.keys(o.out)[0],h=n.n&&n.r===l,u=t.hands.has(o.in)&&(!n.n||h)&&(!o.liters||t.st.water>=o.liters),d=Ct("button","",`${this.img(c)}<div><b>${ze[c].n}</b><p>${h?`${n.n} in the queue`:o.t+" seconds each"}</p>${h?`<i class="ruler" style="margin:5px 0 0;filter:invert(1)"><b style="width:${n.t*100}%"></b></i>`:""}</div><div class="side">${this.cost(o.in,o.liters)}${u?'<span class="go">Load</span>':""}</div>`);d.disabled=!u,d.onclick=f=>{let p=0;do t.hands.pay(o.in),o.liters&&(t.st.water-=o.liters),n.r=l,n.n++,p++;while(f.shiftKey&&t.hands.has(o.in)&&(!o.liters||t.st.water>=o.liters)&&p<50);t.snd.play("clunk",1.4),this.draw()},i.append(d)});let r=Object.keys(n.out),a=[i,Ct("p","say",n.n&&!e.run?`<span class="no">${e.on?"There is not enough power.":"The machine is off."}</span>`:"Shift-click loads everything you carry.")];if(r.length){let o=Ct("button","act","Collect "+r.map(l=>`${n.out[l]} ${ze[l].n.toLowerCase()}`).join(", "));o.onclick=()=>{t.gain(n.out),n.out={},t.snd.play("loot"),this.draw()},a.push(o)}this.box(Te[e.type].n,a,{slim:1})}p_locker(){let t=this.arg.st.inv,e=this.g.pl.inv,n=(o,l)=>(c,h)=>{let u=h?o[c]:Math.min(o[c],5);o[c]-=u,l[c]=(l[c]||0)+u,this.g.snd.play("ui"),this.draw()},i=Ct("div","","<h4>You carry</h4>"),r=Ct("div","","<h4>In the locker</h4>"),a=Ct("div","two");i.append(this.parts(e,n(e,t),null,20)),r.append(this.parts(t,n(t,e),null,20)),a.append(i,r),this.box("Locker",[a,Ct("p","say","Click an item to move up to 5. Shift-click to move all.")])}p_nav(){let t=this.g,e=t.st,n=t.world,i=e.has("thruster"),r=Ct("div","rec"),a=1+.25*(i-1),o=[Ct("div","ledger",`<section><h4>Altitude<span>${e.alt.toFixed(1)} km</span></h4>${kr(e.alt,250,650,350,650,100," km")}</section><section><h4>Propellant<span>${e.prop.toFixed(0)} kg</span></h4>${kr(e.prop,0,e.propCap,e.propCap*.2,e.propCap,e.propCap/4," kg")}</section>`)];o[0].style.margin=0,i||o.push(Ct("p","no","Mount a thruster outside to move the station."));let l=Ct("div","rowb");for(let h of[10,30,60]){let u=Ct("button","act",`Raise ${(h*.55*a).toFixed(0)} km for ${h} kg`);u.disabled=!i||e.prop<h||!!t.burn,u.onclick=()=>{this.close(),t.doBurn(h,h*.55*a)},l.append(u)}o.push(l);let c=n.site;if(c){let h=Ct("div","rowb",`<span>The ${yi[c.type].n.toLowerCase()} is ${c.g.position.distanceTo(ot()).toFixed(0)} m away.</span>`),u=Ct("button","alt",c.hold?"Let it go":"Hold it here for 6 kg");u.disabled=!c.hold&&(!i||e.prop<6),u.onclick=()=>{c.hold?(c.leave=1,c.hold=!1):(e.prop-=6,c.hold=!0),t.snd.play("switch"),this.draw()},h.append(u),o.push(h)}o.push(Ct("h4","","Contacts in range")),n.contacts.forEach(h=>{let u=i&&e.prop>=h.kg&&!t.burn,d=Ct("button","",`${this.img("site_"+h.type)}<div><b>${yi[h.type].n}</b><p>${yi[h.type].d}. ${h.up?`Your orbit goes ${h.up>0?"up":"down"} ${Math.abs(h.up)} km.`:""}</p></div><div class="side"><span class="${e.prop<h.kg?"no":""}">${h.kg} kg</span>${u?'<span class="go">Fly there</span>':""}</div>`);d.disabled=!u,d.onclick=()=>{this.close(),t.goTo(h)},r.append(d)}),o.push(r),this.box("Navigation",o,{slim:1})}keys(){return`<div class="keys">${[["W A S D","Float where you look"],["Space","Up"],["C","Down"],["Shift","Faster"],["1 to 5","Tools, or the mouse wheel"],["Click","Use the tool. Hold to reel, weld, or cut"],["Right click","Release the grapple, or open the build page"],["E","Use, take, or open"],["F","Second use"],["Tab","Inventory"],["B","Build"],["R","Turn a part before you place it"],["X","Hold to take a part away"],["L","Helmet light"],["H","Hold to return to the airlock"],["Z","Zoom"]].map(t=>`<span><kbd>${t[0]}</kbd></span><span>${t[1]}</span>`).join("")}</div>`}opts(){let t=this.g,e=Ct("div"),n=(i,r,a,o,l,c)=>{let h=Ct("label","o",`<span>${i}</span><input type="range" min="${a}" max="${o}" step="${l}" value="${t.set[r]}"><span>${c(t.set[r])}</span>`);h.children[1].oninput=u=>{t.set[r]=+u.target.value,h.children[2].textContent=c(t.set[r]),t.applySet()},e.append(h)};n("Mouse speed","sens",.2,3,.05,i=>i.toFixed(2)),n("Volume","vol",0,1,.05,i=>Math.round(i*100)+"%"),n("Field of view","fov",60,100,1,i=>i+"\xB0"),n("Graphics","gfx",0,2,1,i=>["Low","Medium","High"][i]);for(let[i,r]of[["Camera shake","shake"],["Music","music"]]){let a=Ct("label","o",`<span>${i}</span><input type="checkbox" ${t.set[r]?"checked":""}><span></span>`);a.children[1].onchange=o=>{t.set[r]=o.target.checked,t.applySet()},e.append(a)}return e}sheet(t){let e=Ct("div","two"),n=Ct("div","",this.keys()),i=Ct("div");return t&&i.append(t),i.append(this.opts()),e.append(n,i),e}p_pause(){let t=this.g,e=Ct("div","rowb"),n=Ct("button","act","Continue"),i=Ct("button","alt","Save and quit");e.style.marginTop=0,n.onclick=()=>this.close(),i.onclick=()=>{t.saveGame(),location.reload()},e.append(n,i),this.box("Paused",this.sheet(e))}help(t,e,n,i){this.panel="help",this.p=Ct("div","pan "+(i.cls||"")),this.r.append(this.p);let r=()=>{this.p.remove(),this.panel=null,this.t.style.visibility=""};this.t.style.visibility=i.cls?"hidden":"",this.hc=r,this.box(e,n,{...i,close:r}),this.g.snd.play("page")}title(){let t=this.g,e=this.t=Ct("div","title"),n=t.hasSave();e.innerHTML='<svg><ellipse fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/><circle r="7" fill="#fff"/></svg><h1>Perigee</h1><div class="menu"></div><small>Mouse and keyboard. Headphones recommended.<br>Earth imagery: NASA Blue Marble</small>';let i=Hn(".menu",e),r=(c,h)=>{let u=Ct("button","",c);u.onclick=h,i.append(u)};n&&r(`Continue, ${n.orbits} orbits`,()=>{e.remove(),this.t=null,t.begin(n)}),r("New station",()=>{let c=t.world_,h=Ct("div","wor");for(let f in Ur){let p=Ct("button",f===c?"on":"",`<b>${Ur[f].n}</b><p>${Ur[f].d}</p>`);p.onclick=async()=>{c=f,h.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===p)),t.snd.play("ui"),await t.setWorld(f)},h.append(p)}let u=Ct("div","rowb"),d=Ct("button","act start","Start here");d.onclick=()=>{this.hc(),e.remove(),this.t=null,t.begin(null,c)},u.append(d),n&&u.append(Ct("span","","This replaces your saved station.")),this.help("new","Choose an orbit",[h,u],{slim:1,cls:"left"})}),r("Controls and settings",()=>this.help("help","Controls and settings",this.sheet(),{})),this.r.append(e);let a=Hn("ellipse",e),o=Hn("circle",e),l=c=>{if(!e.isConnected)return;let h=innerWidth,u=innerHeight,d=h*.62,f=.62,p=d*Math.sqrt(1-f*f),x=c/16e3*6.2832,g=x;for(let M=0;M<6;M++)g-=(g-f*Math.sin(g)-x)/(1-f*Math.cos(g));let m=h*.035+d,v=u*.56;a.setAttribute("cx",m),a.setAttribute("cy",v),a.setAttribute("rx",d),a.setAttribute("ry",p),o.setAttribute("cx",m-Math.cos(g)*d),o.setAttribute("cy",v-Math.sin(g)*p),requestAnimationFrame(l)};requestAnimationFrame(l)}dead(t){let e=this.g.time/600,n=Ct("div","",`<h2>${t}</h2><p>You lasted ${e<1?"less than one orbit":e.toFixed(1)+" orbits"}. If you go on, you lose half of the raw material you carry.</p><div class="rowb"></div>`);n.id="dead";let i=Ct("button","act","Wake up in the station"),r=Ct("button","alt","Quit");i.onclick=()=>{n.remove(),this.g.revive()},r.onclick=()=>location.reload(),n.lastChild.append(i,r),this.r.append(n)}};var Hi=Ue.damp,zr=Ue.clamp,vp="perigee-save-1",Uc=document.getElementById("view"),py=document.querySelector("#load b"),cs=async s=>{/[?&]test/.test(location.search)&&console.info("boot",s,Math.round(performance.now())),py.style.width=s*100+"%",await new Promise(t=>setTimeout(t,20))},wu=class{constructor(){this.time=40,this.playing=!1,this.known={},this.goalI=0,this.goalN=0,this.doneG={},this.stats={built:0},this.shake=0,this.exp=1,this.set={sens:1,vol:.8,fov:78,gfx:2,shake:!0,music:!0};try{Object.assign(this.set,JSON.parse(localStorage.getItem("perigee-set")||"{}"))}catch{}this.k={},this.m={x:0,y:0,down:!1,click:!1,r:!1},this.edge={},this.res=1,this.ft=16,this.lampOn=null}async boot(){let t=this.r=new cc({canvas:Uc,antialias:!1,powerPreference:"high-performance",stencil:!1});t.toneMapping=Un,t.outputColorSpace=ys,t.shadowMap.enabled=!0,t.shadowMap.type=Is,t.info.autoReset=!1,t.setClearColor(0,1),await cs(.06),await Promise.all(["400 20px B612","700 20px B612"].map(o=>document.fonts.load(o))),this.scene=new Dn,this.cam=new sn(78,1,.03,900),this.cam.rotation.order="YXZ",this.scene.add(this.cam),await cs(.12),this.mats=op(),yc(this.mats.ext),await cs(.4),this.snd=new Lc,this.post=new xc(t),this.maps={},this.sky=new gc({}),this.scene.add(this.sky.mesh);let e=this.hasSave();await this.loadWorld(e?.st.w||"giant"),await cs(.62),this.envs(),await cs(.7);let n=this.sun=new Cs(16777215,6);n.castShadow=!0,Object.assign(n.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:140}),n.shadow.normalBias=.035,n.shadow.bias=-3e-4,n.shadow.radius=1.6,this.scene.add(n,n.target),this.pts=Array.from({length:6},()=>{let o=new _r(16777215,0,8.5,1.7);return this.scene.add(o),o});let i=this.head=new Sa(15266303,0,34,.55,.7,1.5);i.position.set(.1,.16,.05),i.target.position.set(0,-.03,-1),this.cam.add(i,i.target),this.weldL=new _r(10143999,0,9,1.8),this.scene.add(this.weldL),this.fx=new Pc(this.scene,this.mats),this.ui=new Nc(this),await this.icons(),await cs(.9),this.reset(e?.st.w||"giant",null),this.applySet(),this.input(),addEventListener("resize",()=>this.size()),this.size(),this.ui.orbit();for(let o=0;o<3;o++)this.frame(1/60);await cs(1),document.getElementById("load").classList.add("gone"),this.ui.title();let r=performance.now(),a=o=>{if(requestAnimationFrame(a),this.manual)return;let l=Math.min((o-r)/1e3,.1);this.adapt(o-r),r=o,this.frame(l)};requestAnimationFrame(a),addEventListener("visibilitychange",()=>{document.hidden&&this.saveGame()}),addEventListener("beforeunload",()=>this.saveGame())}async loadWorld(t){if(this.world_=t,!this.maps[t])if(t==="giant")this.maps[t]={day:lp(this.r,this.set.gfx>0?4096:2048),giant:1};else{let e=new ba,n=async(o,l)=>{let c=await e.loadAsync("assets/"+o);return c.wrapS=ui,c.anisotropy=l,c.colorSpace=ti,c},[i,r,a]=await Promise.all([n("earth-day.jpg",8),n("earth-night.jpg",4),n("earth-clouds.jpg",8)]);this.maps[t]={day:i,night:r,cloud:a}}this.sky.setWorld(this.maps[t])}async setWorld(t){t!==this.world_&&(await this.loadWorld(t),this.envs(),this.ui.orbit())}envs(){let t=new Cr(this.r),e=this.mats,n=new Dn,i=0,r=-1;for(let l=0;l<600;l+=10)this.sky.update(l),this.sky.sun.y>r&&(r=this.sky.sun.y,i=l);this.sky.update(i),this.sky.u.uNoSun.value=1,this.sky.u.uLow.value=1;let a=this.sky.mesh.parent;n.add(this.sky.mesh);let o=this.envX;if(this.envX=t.fromScene(n,.01,.1,100,{size:256}),this.scene.add(this.sky.mesh),this.sky.u.uNoSun.value=0,this.sky.u.uLow.value=0,!this.envI){let l=new Dn,c=(h,u,d,f,p,x,g,m=1)=>{let v=new xe(new bn(h,u,d),new vn({color:new kt(g).multiplyScalar(m),side:Xe}));v.position.set(f,p,x),l.add(v)};c(4,4,4,0,0,0,9274744,.42),c(3.6,.06,3.6,0,-1.95,0,3752524,.5);for(let h of[-1.2,1.2])for(let u of[-.8,.8])c(.42,.05,1.1,h,1.93,u,16773340,11);for(let h of[-1.8,1.8])c(.09,.09,3.2,h,1.8,0,16771276,9),c(3.2,.09,.09,0,1.8,h,16771276,9);for(let h of[-1,1])c(1.2,1.2,.1,h,0,h*1.97,1777702,.5);this.envI=t.fromScene(l,.02,.05,20,{size:256})}for(let l in e)for(let c in e[l]){let h=e[l][c];h.isMeshStandardMaterial&&(h.envMap=(l==="int"?this.envI:this.envX).texture,h.needsUpdate=!o)}this.fx&&(this.fx.far.material.envMap=this.envX.texture,this.fx.cable.material.envMap=this.envX.texture),o?.dispose(),t.dispose()}async icons(){let e=new qe(192,192,{samples:4}),n=new Dn,i=new sn(24,1,.01,200),r=new Cs(16773856,4.2),a=new Cs(9421055,1.6);r.position.set(2,3,3),a.position.set(-3,0,-2),n.add(r,a,new Ta(16777215,.7)),n.environment=this.envI.texture;let o=new Uint8Array(36864*4),l=document.createElement("canvas");l.width=l.height=192;let c=l.getContext("2d"),h=this.mats.hand;for(let p in h)h[p].envMap&&(h[p].envMap=this.envI.texture,h[p].envMapIntensity=1);let u=new Uint8Array(256).map((p,x)=>255*Math.pow(x/255,1/2.2));yc(h);let d=(p,x,g=[.9,.55,1.5])=>{n.add(x),x.updateMatrixWorld(!0);let m=new Nn;x.traverse(w=>{w.isMesh&&w.visible&&!w.isInstancedMesh&&m.expandByObject(w)});let v=m.getCenter(ot()),M=m.getSize(ot()).length()/2;i.position.copy(v).add(ot(...g).normalize().multiplyScalar(M/Math.sin(.21)*.93)),i.lookAt(v),this.r.setRenderTarget(e),this.r.setClearColor(0,0),this.r.clear(),this.r.render(n,i),this.r.readRenderTargetPixels(e,0,0,192,192,o);let _=c.createImageData(192,192);for(let w=0;w<192;w++)for(let b=0;b<192;b++){let y=(w*192+b)*4,S=((191-w)*192+b)*4,C=o[y+3],A=C?255/C:0;for(let D=0;D<3;D++)_.data[S+D]=u[Math.min(255,o[y+D]*A)|0];_.data[S+3]=C}c.putImageData(_,0,0),this.ui.ic[p]=l.toDataURL(),n.remove(x)};for(let p of ka)d(p,ni(p,h));for(let p in Ya){let x=Ya[p](h);d(p,x,[1.6,.5,.5])}let f=0;for(let p in Te){let x=Te[p].kind;if(x==="rack"||x==="ext"){let g=Oi(p),m=g.userData.p,v=0,M=m.rot?.92:.3;m.leaves?.forEach((_,w)=>{let b=(w%2?-1:1)*.12;_.position.set(0,v,M),_.rotation.x=b,v-=Math.sin(b)*.9,M+=Math.cos(b)*.9,_.visible=w<5}),m.boom&&(m.boom.scale.z=4),m.fire&&(m.fire.visible=!1),m.plants?.forEach(_=>_.scale.setScalar(.8)),d(p,g,x==="rack"?[.5,.3,1.5]:[1.5,.8,.9])}else{let g=new Be,m=new ks(g,h,h),v={x:0,y:0,z:0,type:x==="face"?"module":p,win:p==="window"?{4:1}:{},shield:p==="shield"?{4:1,0:1}:{},out:4,arms:{4:1,0:1,1:1}};m.cells.set("0,0,0",v),m.rebuild();let M=new xe(new bn(4.6,4.6,4.6));M.material.visible=!1,g.add(M),m.g.traverse(_=>{_.isInstancedMesh&&(_.visible=_.count>0)}),d(p,g)}++f%6===0&&await cs(.7+f*.006)}d("site_sat",Sc(h)),d("site_rock",bc(h,3.3,6).mesh),this.ui.ic.site_module=this.ui.ic.module,yc(this.mats.ext),e.dispose(),this.r.setRenderTarget(null),this.r.setClearColor(0,1),this.r.shadowMap.needsUpdate=!0}reset(t,e){if(this.st&&(this.scene.remove(this.st.g,this.st.eg),this.world.items.forEach(n=>this.scene.remove(n.m)),this.world.site&&this.scene.remove(this.world.site.g),this.cam.remove(this.hands.root),this.hands.setBuild(null),this.scene.remove(this.hands.claw,this.hands.edge,this.hands.hot)),this.st=e?Ja.load(this.scene,this.mats,e.st):Ja.start(this.scene,this.mats,t),this.st.sfx=(n,i)=>{this.playing&&i.distanceTo(this.pl.p)<16&&this.snd.play(n)},this.st.emit=(n,i)=>{n==="proc"&&!i.st.n&&this.note(Te[i.type].n+" finished","","good")},this.pl=new Cc(this),e){let{p:n,...i}=e.pl;Object.assign(this.pl,i),this.pl.p.set(...n)}this.world=new Ac(this),this.hands=new Ic(this,this.cam),e?(this.time=e.time,this.known=e.known,this.goalI=e.goalI,this.goalN=e.goalN,this.doneG=e.doneG,Object.assign(this.world,e.wo)):(this.time=40,this.known={},this.goalI=this.goalN=0,this.doneG={}),this.shake=0,this.burn=null}async begin(t,e){this.snd.start(),this.snd.vol=this.set.vol,this.applySet(),t&&(e=t.st.w),await this.setWorld(e),this.reset(e,t),this.pl.yaw=t?t.pl.yaw:.35,this.playing=!0,this.black=1,this.ui.dirty=1,this.exp=.3,this.lock(),t||this.note("Welcome aboard","Look around the station. Then go outside through the airlock.","info")}hasSave(){try{return JSON.parse(localStorage.getItem(vp))}catch{return null}}saveGame(){if(!this.playing||this.pl.hp<=0)return;let t=this.pl,e=this.world,n={v:1,orbits:(this.time/600).toFixed(1),st:this.st.save(),time:this.time,known:this.known,goalI:this.goalI,goalN:this.goalN,doneG:this.doneG,wo:{nextSite:e.nextSite,leakT:e.leakT,showerT:Math.max(e.showerT,70)},pl:{p:t.p.toArray(),yaw:t.yaw,pitch:t.pitch,hp:t.hp,food:t.food,water:t.water,warm:t.warm,o2:t.o2,jet:t.jet,inv:t.inv,tools:t.tools,ups:t.ups}};try{localStorage.setItem(vp,JSON.stringify(n))}catch{}}note(...t){this.playing&&this.ui.note(...t)}gain(t,e){for(let n in t)t[n]&&(this.pl.inv[n]=(this.pl.inv[n]||0)+t[n],this.ui.got(n,t[n]));e&&this.snd.play("loot"),this.ui.dirty=1,this.hands.kick.y-=.008}craft(t){this.hands.pay(t.cost),t.liters&&(this.st.water-=t.liters),t.tool&&(this.pl.tools[t.tool]=1,this.hands.select(zi.indexOf(t.tool))),t.up&&(this.pl.ups[t.up]=1),t.prop&&(this.st.prop=Math.min(this.st.propCap,this.st.prop+t.prop)),t.out&&this.gain(t.out),this.snd.play("craft")}goal(t){this.doneG[t]=(this.doneG[t]||0)+1,this.adv()}adv(){for(;this.goalI<Nr.length;){let t=Nr[this.goalI];if(this.goalN=Math.min(this.doneG[t.id]||0,t.n),this.goalN<t.n)return;this.ui.goalDone(t.t),this.snd.play("goal"),this.goalI++,this.goalI===Nr.length&&this.note("Stable orbit","The station is safe from drag. Keep building as long as you like.","good")}this.ui.dirty=1}hurt(t,e,n){let i=this.pl;!this.playing||i.hp<=0||(i.hp-=t,i.pain=Math.min(1,(i.pain||0)+(n?t*.25:t*.04)),n||(this.snd.play("hurt"),this.shake=Math.max(this.shake,.35)),i.hp<=0&&(i.hp=0,this.playing=!1,this.ui.close(!1),this.unlock(),this.ui.dead(e)))}revive(){let t=this.pl,e=this.st;for(let n of["scrap","polymer","foil","wire","ice","iron","silica","titanium","lithium","chip"])t.inv[n]&&(t.inv[n]=Math.ceil(t.inv[n]/2));Object.assign(t,{hp:70,food:Math.max(t.food,45),water:Math.max(t.water,45),warm:100,o2:t.o2Max,jet:1,pain:0}),t.p.set(-.4,0,.6),t.v.set(0,0,0),e.air.o2=Math.max(e.air.o2,19),e.air.n2=Math.max(e.air.n2,65),e.air.co2=Math.min(e.air.co2,.6),e.T=zr(e.T,17,26),e.alt=Math.max(e.alt,340),e.bat=Math.max(e.bat,3),e.water=Math.max(e.water,2),this.playing=!0,this.black=1,this.lock()}sleep(){let t=this.st,e=this.pl;if(t.leaks.length||this.world.shower){this.note("You can not sleep now",t.leaks.length?"The hull leaks.":"A debris shower is near.","bad");return}this.sl=1.2,this.snd.play("tab")}doBurn(t,e){this.st.prop-=t,this.burn={t:0,d:3+t*.06,km:e},this.snd.play("boom")}goTo(t){this.st.prop-=t.kg,this.burn={t:0,d:4.5,km:t.up,site:t.type},this.world.contacts.splice(this.world.contacts.indexOf(t),1),this.world.site&&(this.world.site.leave=1),this.snd.play("boom"),this.goal("nav")}lock(){if(!this.playing||this.nolock)return;Uc.requestPointerLock?.()?.catch?.(()=>{})}unlock(){document.pointerLockElement&&(this.exp0=1,document.exitPointerLock())}get locked(){return document.pointerLockElement===Uc||this.nolock}input(){document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&this.playing&&!this.ui.panel&&!this.exp0&&(this.ui.open("pause"),this.saveGame()),this.exp0=0,this.m.down=!1,this.k={}}),Uc.addEventListener("mousedown",t=>{if(!(!this.playing||this.ui.panel)){if(!this.locked){this.lock();return}t.button===0&&(this.m.down=!0,this.m.click=!0),t.button===2&&(this.m.r=!0),t.preventDefault()}}),addEventListener("mouseup",t=>{t.button===0&&(this.m.down=!1)}),addEventListener("contextmenu",t=>t.preventDefault()),addEventListener("mousemove",t=>{if(this.locked&&!this.ui.panel&&Math.abs(t.movementX)<400){let e=.0021*this.set.sens*(this.pl.fov/78);this.m.x+=t.movementX*e,this.m.y+=t.movementY*e}}),addEventListener("wheel",t=>{if(!this.playing||this.ui.panel)return;let e=performance.now();if(e-(this.wt||0)<90)return;this.wt=e;let n=this.hands.want;for(let i=0;i<5&&(n=(n+(t.deltaY>0?1:4))%5,!(!(n<3)||this.pl.tools[zi[n]]));i++);this.hands.select(n)},{passive:!0}),addEventListener("keydown",t=>{let e=t.code;if(["Tab","Space","KeyF","Slash","F1"].includes(e)&&this.playing&&t.preventDefault(),!this.playing||t.repeat){e==="Escape"&&this.ui.panel==="help"&&this.ui.hc();return}if(this.ui.panel){(e==="Escape"||e==="Tab"&&this.ui.panel!=="pause"||e==="KeyE"&&this.ui.panel!=="pause"||e==="KeyB"&&this.ui.panel==="build")&&(t.preventDefault(),this.ui.close());return}this.k[e]=1,this.edge[e]=1,e==="Tab"&&this.ui.open("craft"),e==="KeyB"&&(this.hands.select(1),this.ui.open("build")),e==="KeyP"&&this.ui.open("pause"),e==="KeyL"&&(this.lampOn=!(this.head.intensity>1),this.snd.play("ui")),/^Digit[1-5]$/.test(e)&&this.hands.select(+e[5]-1)}),addEventListener("keyup",t=>{this.k[t.code]=0}),addEventListener("blur",()=>{this.k={},this.m.down=!1})}applySet(){localStorage.setItem("perigee-set",JSON.stringify(this.set)),this.snd.vol=this.set.vol,this.snd.music=this.set.music?1:0,this.snd.out&&(this.snd.out.gain.value=this.set.vol);let t=this.set.gfx;if(this.q!==t){this.q=t,this.post.setQuality(t);let e=[1024,2048,4096][t];this.sun.shadow.mapSize.set(e,e),this.sun.shadow.map?.dispose(),this.sun.shadow.map=null,this.res=t?1:.8,this.size()}}size(){let t=innerWidth,e=innerHeight,n=Math.min(devicePixelRatio||1,[1,1.25,1.75][this.set.gfx])*this.res;this.r.setPixelRatio(1),this.r.setSize(Math.round(t*n),Math.round(e*n),!1),this.post.w=0,this.post.resize(t*n,e*n),this.cam.aspect=t/e,this.cam.updateProjectionMatrix(),this.H=e*n}adapt(t){if(document.hidden||t>200)return;this.ft+=(t-this.ft)*.04;let e=performance.now();if(e-(this.at||0)<1800)return;this.at=e;let n=this.res;this.ft>21.5&&this.res>.5?this.res=Math.max(.5,this.res*(this.ft>32?.78:.9)):this.ft<14&&this.res<(this.set.gfx?1:.8)&&(this.res=Math.min(this.set.gfx?1:.8,this.res*1.07)),Math.abs(n-this.res)>.02&&this.size()}frame(t){let e=this.pl,n=this.st,i=this.world,r=this.cam,a=this.ui.panel==="pause";this.r.info.reset();let o=this.k,l=this.m,c=this.edge;a||(this.time+=t);let h=this.time;if(this.sky.update(h),n.sunV.copy(this.sky.sun),n.sunI=this.sky.vis,this.sl>0){if(this.sl-=t,this.black=1,this.sl<.6&&!this.slept){this.slept=1;for(let f=0;f<480;f++)n.sunI=this.sky.visAt(this.time)?1:0,n.tick(.25,.7),this.time+=.25;e.hp=Math.min(100,e.hp+45),e.food=Math.max(4,e.food-5),e.water=Math.max(4,e.water-8),i.leakT-=60,i.showerT=Math.max(i.showerT-120,65),i.nextSite-=120,this.saveGame()}}else this.slept=0;let u=this.playing&&!a;if(u){let f=!this.ui.panel&&!(this.sl>0),p=1-Math.exp(-t*42),x=l.x*p,g=l.y*p;l.x-=x,l.y-=g,f&&e.look(x,g);let m={f:(o.KeyW||o.ArrowUp?1:0)-(o.KeyS||o.ArrowDown?1:0),r:(o.KeyD||o.ArrowRight?1:0)-(o.KeyA||o.ArrowLeft?1:0),u:(o.Space?1:0)-(o.KeyC||o.KeyQ?1:0),fast:o.ShiftLeft||o.ShiftRight,home:o.KeyH,zoom:o.KeyZ};f||(m.f=m.r=m.u=m.home=m.zoom=0),e.move(t,m),e.life(t),n.tick(t,e.breathing?1:0),this.playing&&i.update(t,h),this.burn&&this.updBurn(t),n.alt>=600&&!this.doneG.high&&this.goal("high"),n.alt<250&&this.playing&&this.hurt(999,"The station fell into the atmosphere"),(this.sv=(this.sv||0)+t)>25&&(this.sv=0,this.saveGame()),this.camera(t,h),this.hands.root.visible=!0,this.hands.update(t,f?{down:l.down,click:l.click,rclick:l.r,e:o.KeyE,ep:c.KeyE,fp:c.KeyF,r:c.KeyR,x:o.KeyX}:{}),this.lead=this.hands.name==="grapple"&&this.hands.gr.s==="idle"&&!!this.hands.assist()}else if(!this.playing&&this.pl.hp>0){n.tick(t,0),i.update(t,h),this.hands.root.visible=!1,this.hands.claw.visible=!1;let f=h*.035+2.5;r.position.set(Math.sin(f)*12.5+1,3.2+Math.sin(h*.05)*2.4,Math.cos(f)*12.5+2),r.lookAt(Math.cos(f)*3.2+1,.6,-Math.sin(f)*3.2+2),r.fov=58,r.updateProjectionMatrix()}if(this.edge={},l.click=l.r=!1,r.updateMatrixWorld(!0),n.view(t,r,r.position,h),this.leaks(t),this.light(t,h),Je.bP.value<1){if(Je.bP.value=Math.min(1,Je.bP.value+t/1.15),Math.random()<.8&&this.bBox){let f=Je.bAx.value,p=Je.bP.value,x=ot(Math.random(),Math.random(),Math.random());for(let v of"xyz")f[v]&&(x[v]=f[v]>0?p:1-p);let[g,m]=this.bBox;this.fx.sparks(ot(g.x+(m.x-g.x)*x.x,g.y+(m.y-g.y)*x.y,g.z+(m.z-g.z)*x.z),3,ot())}Je.bP.value>=1&&(Je.bMin.value.setScalar(9e9),Je.bMax.value.setScalar(9e9),this.shake=Math.max(this.shake,.18))}let d=n.ambient(r.position);this.fx.update(a?0:t,h,r,d*(.35+.65*n.lamp),this.H||800),this.draw(t,h,d),this.ui.frame(t),this.ui.panel&&this.ui.tick(),this.snd.ctx&&this.snd.frame({vac:this.playing?e.helmet?1:0:1,power:!n.dark,load:n.stat.used||0,t:h,stress:zr(1-e.o2/60,0,1)+(100-e.hp)/200,jet:u?e.jetU:0,hiss:n.leaks.length?zr(1.3-Math.min(...n.leaks.map(f=>f.pos.distanceTo(e.p)))/9,.12,1)*(e.helmet?.3:1):0,weld:u&&this.hands.welding,reel:u&&this.hands.reeling===1})}camera(t,e){let n=this.pl,i=this.cam;this.shake=Hi(this.shake,0,3.2,t);let r=this.set.shake?this.shake:0,a=(l,c)=>Math.sin(e*l+c)*Math.sin(e*l*.63+c*2.1);i.position.copy(n.p).add(ot(a(43,1),a(51,2),a(47,3)).multiplyScalar(r*.05)),i.position.y+=Math.sin(e*.9)*.008,i.rotation.set(n.pitch+a(39,4)*r*.035+Math.sin(e*.7)*.0022-n.bump*.1,n.yaw+a(44,5)*r*.035+Math.sin(e*.53)*.0022,n.roll+a(36,6)*r*.05+Math.sin(e*.41)*.004);let o=n.fov+this.set.fov-78;Math.abs(i.fov-o)>.02&&(i.fov=o,i.updateProjectionMatrix()),i.updateMatrixWorld(!0)}leaks(t){for(let e of this.st.leaks)for(let n=0;n<2;n++)if(Math.random()<t*55){let i=e.n.clone().negate(),r=ot(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(1.5).addScaledVector(i,.9+Math.random()*.5).add(e.pos);this.fx.add(r,e.pos.clone().sub(r).multiplyScalar(3.1),[.5,.55,.6],.05,.012,.33,.1),this.fx.add(e.pos.clone().addScaledVector(e.n,.5),ot(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(1.3).addScaledVector(e.n,6),[.22,.25,.28],.05,.03,.9,0,.7)}}updBurn(t){let e=this.burn,n=this.st;e.t+=t;let i=Math.min(e.t*2,1,(e.d-e.t)*2);this.shake=Math.max(this.shake,.2*i),n.alt+=e.km*t/e.d;for(let r of n.eqs)if(r.type==="thruster")for(let a=0;a<7;a++){let o=r.pos.clone().addScaledVector(r.fwd,2.35).add(ot(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.7));this.fx.add(o,r.fwd.clone().multiplyScalar(16+Math.random()*12).add(ot(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(5)),[1.4*i,2*i,3.4*i],.01,.22,.42,.02,.22)}if(e.t>=e.d){if(this.burn=null,e.site){this.world.dropSite();let r=this.world.makeSite(e.site,!0);r.hold=!0,this.note("Rendezvous",yi[e.site].n+" ahead. It stays until you let it go.","good")}else this.note("Burn complete",`Altitude ${n.alt.toFixed(0)} km.`,"good");this.saveGame()}}light(t,e){let n=this.st,i=this.cam.position,r=this.sky,a=this.sun;a.color.setRGB(1,1-r.warm*.45,.95-r.warm*.78),a.intensity=6.4*r.vis;let o=this.playing?this.pl.p:ot(2,0,3);a.target.position.set(Math.round(o.x),Math.round(o.y),Math.round(o.z)),a.position.copy(a.target.position).addScaledVector(r.sun,70);let l=.1+.95*r.earthLit;for(let v in this.mats.ext){let M=this.mats.ext[v];M.envMap&&(M.envMapIntensity=l)}for(let v in this.mats.wreck){let M=this.mats.wreck[v],_=this.mats.wreckOut[v];M.envMap&&(M.envMapIntensity=l*.22,_.envMapIntensity=l)}this.fx.far.material.envMapIntensity=this.fx.cable.material.envMapIntensity=l;let c=n.ambient(i)>.5||cn(n.cellAt(i)),h=this.mats.hand;if(this.hin!==c){this.hin=c;for(let v in h)h[v].envMap&&(h[v].envMap=(c?this.envI:this.envX).texture)}for(let v in h)h[v].envMap&&(h[v].envMapIntensity=c?.1+.75*n.lamp:l);let u=[],d=n.lamp,f=ot();for(let v of n.cells.values())if(cn(v)){n.center(v,f);let M=f.distanceTo(i);if(M<20){let _=v.type==="airlock";u.push([M,f.x,f.y+(_?.9:1),f.z,_?[1,.84,.64]:[1,.95,.87],11.5*d+n.red*2,n.red>.02])}}for(let v of n.eqs){let M=v.pos.distanceTo(i);if(M>9)continue;let _=v.fwd;v.type==="hydro"&&v.p.lm.color.r>.5&&u.push([M+1,v.pos.x+_.x*.7,v.pos.y+_.y*.7,v.pos.z+_.z*.7,[1,.55,.82],2.2]),v.type==="furnace"&&v.h>.05&&u.push([M+.6,v.pos.x+_.x*.7,v.pos.y+_.y*.7,v.pos.z+_.z*.7,[1,.42,.1],5*v.h*(.92+.08*Math.sin(e*13))]),v.type==="heater"&&v.rv>.05&&u.push([M+1,v.pos.x+_.x*.6,v.pos.y+_.y*.6,v.pos.z+_.z*.6,[1,.36,.1],2.4*v.rv])}u.sort((v,M)=>v[0]-M[0]),this.pts.forEach((v,M)=>{let _=u[M];if(!_){v.intensity=0;return}v.position.set(_[1],_[2],_[3]),_[6]?v.color.setRGB(1,.12,.06):v.color.setRGB(..._[4]);let w=u[6]?.[0]??99;v.intensity=_[5]*Ue.smoothstep(w-_[0],0,1.4)*(1-Ue.smoothstep(_[0],14,20))});let p=c?n.lamp<.3:r.vis<.1,x=this.playing&&(this.lampOn??p);this.head.intensity=Hi(this.head.intensity,x?26:0,12,t),this.lampOn!==null&&this.lampOn===p&&(this.lampOn=null);let g=this.hands,m=0;g.welding&&this.playing&&(m=7+Math.random()*7,g.tip(this.weldL.position),g.cutP&&g.cutting&&this.weldL.position.lerp(g.cutP,.9),this.weldL.color.setRGB(...g.cutting?[1,.6,.3]:[.55,.8,1])),Je.bP.value<1&&this.bBox&&(m=16+Math.random()*8,this.weldL.position.copy(this.bBox[0]).lerp(this.bBox[1],.5),this.weldL.position.equals(i)||this.weldL.position.lerp(i,.35),this.weldL.color.setRGB(.5,.78,1)),this.weldL.intensity=m}draw(t,e,n){let i=this.st,r=this.pl,a=this.post.f,o=this.post.ao.uniforms,l=this.sky;if(i.dirty){i.dirty=!1;let g=this.post.occ.image.data;g.fill(0);for(let[m,v,M]of i.occ())g[m+Bn/2+(v+Bn/2)*Bn+(M+Bn/2)*Bn*Bn]=255;this.post.occ.needsUpdate=!0}o.uSunV.value.copy(l.sun),o.uSunI.value=l.vis,a.uVolC.value.copy(this.sun.color).multiplyScalar(.22),this.post.volume=zr(.4+n,0,1);let c=cn(i.cellAt(this.cam.position)),h=l.vis*.6+l.earthLit*.4,u=c?1.18+(1-i.lamp)*1.1:Ue.lerp(1.9,.62,Math.min(h*1.4,1));this.exp=Hi(this.exp,u,this.exp<u?1.1:2.4,t),a.uExp.value=this.exp,a.uVis.value=this.playing?r.vis:0;let d=this.playing?zr((45-r.warm)/45,0,1)*(i.T<18||r.helmet?1:0):0;a.uFrost.value=Hi(a.uFrost.value,d*.9,1.5,t),r.pain=Hi(r.pain||0,0,1.3,t),a.uHurt.value=zr(r.pain+(r.hp<35&&this.playing?(.35-r.hp/100)*(1+.3*Math.sin(e*4)):0),0,1),a.uFade.value=Hi(a.uFade.value,this.playing&&r.hyp||0,2,t),a.uCO2.value=Hi(a.uCO2.value,this.playing&&r.co2||0,1.5,t),this.black=Hi(this.black||0,this.sl>0?1:0,this.sl>0?9:1.6,t),a.uBlack.value=this.black;let f=ot().copy(this.cam.position).addScaledVector(l.sun,100).project(this.cam),p=f.z<1&&Math.abs(f.x)<1.15&&Math.abs(f.y)<1.15&&l.vis>.02,x=0;p&&(x=i.ray(this.cam.position,l.sun,200,m=>m.solid&&m.cell.win?.[m.dir])||this.world.site&&this.world.raySite(this.cam.position,l.sun,160)?0:1),a.uFlare.value=Hi(a.uFlare.value,x*l.vis,14,t),a.uSunS.value.set(f.x*.5+.5,f.y*.5+.5,0),this.post.render(this.scene,this.cam,this.sun,e)}},Tu=new wu;/[?&]test/.test(location.search)&&(window.game=Tu,window.V3=L,Tu.nolock=!0);Tu.boot().catch(s=>{console.error(s),document.querySelector("#load p").textContent="The game needs WebGL 2. "+s.message});
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
