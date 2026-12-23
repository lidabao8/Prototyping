// Procedural surface textures and the shared materials.
import * as THREE from 'three';
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Tileable value noise, p cells across the tile.
function noise(N, p, seed) {
  const r = rng(seed), g = new Float32Array(p * p); for (let i = 0; i < g.length; i++) g[i] = r();
  const o = new Float32Array(N * N), xs = new Int32Array(N), xf = new Float32Array(N);
  for (let i = 0; i < N; i++) { const f = i / N * p; xs[i] = f | 0; const t = f - xs[i]; xf[i] = t * t * (3 - 2 * t); }
  for (let y = 0; y < N; y++) { const y0 = xs[y] * p, y1 = (xs[y] + 1) % p * p, fy = xf[y]; for (let x = 0; x < N; x++) { const x0 = xs[x], x1 = (x0 + 1) % p, fx = xf[x]; const a = g[y0 + x0], b = g[y0 + x1], c = g[y1 + x0], d = g[y1 + x1]; o[y * N + x] = a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy; } }
  return o;
}
function fbm(N, p, oct, seed) { const o = new Float32Array(N * N); let a = .5; for (let k = 0; k < oct && p << k < N; k++) { const n = noise(N, p << k, seed + k * 13); for (let i = 0; i < o.length; i++) o[i] += n[i] * a; a *= .5; } return o; }
const wrapT = (t, rep, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
function normalTex(h, N, k, rep) {
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = (h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N]) * k, dy = (h[(y + 1) % N * N + x] - h[(y + N - 1) % N * N + x]) * k, l = 1 / Math.hypot(dx, dy, 1);
    d[i * 4] = 127.5 - dx * l * 127.5; d[i * 4 + 1] = 127.5 - dy * l * 127.5; d[i * 4 + 2] = 127.5 + l * 127.5; d[i * 4 + 3] = 255;
  } return wrapT(new THREE.DataTexture(d, N, N), rep);
}
// Roughness lives in G and metalness in B. A second function gives the albedo tint.
function ormTex(N, rep, f) { const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const [r, m] = f(i); d[i * 4] = 255; d[i * 4 + 1] = Math.max(0, Math.min(255, r * 255)); d[i * 4 + 2] = m * 255; d[i * 4 + 3] = 255; } return wrapT(new THREE.DataTexture(d, N, N), rep); }
function albTex(N, rep, f) { const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const c = f(i); d[i * 4] = c[0] * 255; d[i * 4 + 1] = c[1] * 255; d[i * 4 + 2] = c[2] * 255; d[i * 4 + 3] = 255; } return wrapT(new THREE.DataTexture(d, N, N), rep, true); }
function scratches(N, n, seed, len) { const o = new Float32Array(N * N), r = rng(seed); for (let k = 0; k < n; k++) { let x = r() * N, y = r() * N; const a = r() * 6.28, L = r() * len, s = .3 + r() * .7; for (let i = 0; i < L; i++) { o[(y | 0) % N * N + (x | 0) % N] = s; x = (x + Math.cos(a) + N) % N; y = (y + Math.sin(a) + N) % N; } } return o; }

export const DECALS = {};
function decalAtlas() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'); let x = 0, y = 0;
  const put = (name, w, h, fn) => { if (x + w > 2048) { x = 0; y += 132; } g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); fn(w, h); g.restore(); DECALS[name] = [(x + 1) / 2048, 1 - (y + h - 1) / 1024, (w - 2) / 2048, (h - 2) / 1024, w / h]; x += w + 4; };
  const F = 'B612, "Helvetica Neue", Arial, sans-serif';
  const text = (name, s, px = 64, col = '#20242a', w8 = 700, bg) => { g.font = `${w8} ${px}px ${F}`; const w = Math.ceil(g.measureText(s).width) + 24; put(name, w, px * 1.3 | 0, (w, h) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = col; g.font = `${w8} ${px}px ${F}`; g.textBaseline = 'middle'; g.fillText(s, 12, h * .53); }); };
  text('perigee', 'PERIGEE', 96, '#1d2430'); text('hatch', 'HATCH', 72, '#e9e2d0'); text('o2', 'O₂', 90, '#1d2430'); text('h2o', 'H₂O', 90, '#1d2430'); text('caution', 'CAUTION HOT', 60, '#16181b', 700, '#f0b323');
  text('noStep', 'NO STEP', 60, '#a8281e'); text('hand', 'EVA HANDHOLD', 48, '#30363e'); text('fwd', 'FWD', 96, '#1d2430'); text('volt', '120 V DC', 60, '#16181b', 700, '#f0b323'); text('vac', 'VACUUM BEYOND THIS HATCH', 48, '#f4efe2', 700, '#a8281e'); text('rack', 'RACK LATCH', 40, '#50565e'); text('pn', 'PN 74-2210  SN 0083', 32, '#565c64', 400); text('pn2', 'PN 31-0967  LOT 12', 32, '#565c64', 400); text('lift', 'LIFT HERE', 44, '#30363e');
  put('hazard', 512, 64, (w, h) => { g.fillStyle = '#f0b323'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181b'; for (let i = -64; i < w; i += 64) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 32, h); g.lineTo(i + 96, 0); g.lineTo(i + 64, 0); g.fill(); } });
  put('bar', 200, 100, (w, h) => { g.fillStyle = '#eceae2'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181b'; const r = rng(4); for (let i = 14; i < w - 14;) { const b = 2 + r() * 6; g.fillRect(i, 12, b, 58); i += b + 2 + r() * 6; } g.font = `400 18px ${F}`; g.fillText('4 071 226', 14, 90); });
  put('arrow', 128, 128, (w, h) => { g.strokeStyle = g.fillStyle = '#1d2430'; g.lineWidth = 16; g.beginPath(); g.moveTo(64, 118); g.lineTo(64, 40); g.stroke(); g.beginPath(); g.moveTo(64, 6); g.lineTo(104, 58); g.lineTo(24, 58); g.fill(); });
  put('target', 128, 128, (w, h) => { g.fillStyle = '#eceae2'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#16181b'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 54, 0, 1.571); g.fill(); g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 54, 3.1416, 4.712); g.fill(); });
  put('tri', 128, 128, (w, h) => { g.fillStyle = '#f0b323'; g.strokeStyle = '#16181b'; g.lineWidth = 8; g.beginPath(); g.moveTo(64, 10); g.lineTo(120, 112); g.lineTo(8, 112); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#16181b'; g.fillRect(58, 44, 12, 36); g.fillRect(58, 88, 12, 12); });
  // Labels for the newer machines. Small numbers under a letter are drawn by hand, so no font needs a subscript glyph.
  const chem = (name, a, b, col = '#1d2430') => { g.font = `700 90px ${F}`; const w = Math.ceil(g.measureText(a).width); put(name, w + 62, 117, () => { g.fillStyle = col; g.textBaseline = 'middle'; g.font = `700 90px ${F}`; g.fillText(a, 12, 58); g.font = `700 54px ${F}`; g.fillText(b, w + 15, 88); }); };
  const tref = (cx, cy, r, ink) => { g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, r * .2, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 1.5708; g.beginPath(); g.arc(cx, cy, r * .3, a - .5236, a + .5236); g.arc(cx, cy, r, a + .5236, a - .5236, true); g.fill(); } };
  put('trefoil', 128, 128, (w, h) => { g.fillStyle = '#f0b323'; g.fillRect(0, 0, w, h); g.strokeStyle = '#16181b'; g.lineWidth = 5; g.strokeRect(6, 6, 116, 116); tref(64, 64, 50, '#16181b'); });
  put('dial', 128, 128, () => { g.fillStyle = '#eceae2'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#3d7a4a'; g.beginPath(); g.arc(64, 64, 48, 2.36, 5.4); g.stroke(); g.strokeStyle = '#a8281e'; g.beginPath(); g.arc(64, 64, 48, 5.4, 7.07); g.stroke(); g.strokeStyle = '#16181b'; for (let i = 0; i <= 10; i++) { const a = 2.36 + i * .471; g.lineWidth = i % 5 ? 3 : 6; g.beginPath(); g.moveTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.lineTo(64 + Math.cos(a) * (i % 5 ? 46 : 38), 64 + Math.sin(a) * (i % 5 ? 46 : 38)); g.stroke(); } g.fillStyle = '#16181b'; g.font = `400 17px ${F}`; g.textAlign = 'center'; g.fillText('MPa', 64, 100); g.textAlign = 'left'; });
  put('placard', 190, 124, (w, h) => { g.fillStyle = '#eceae2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#16181b'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#16181b'; g.font = `700 18px ${F}`; g.fillText('OPERATION', 14, 26); g.font = `400 13px ${F}`; ['1  Check pressure', '2  Open supply valve', '3  Wait for green', '4  Close and latch', 'Service each 90 days'].forEach((q, i) => g.fillText(q, 14, 46 + i * 16)); });
  put('ruler', 600, 44, (w, h) => { g.fillStyle = '#eceae2'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181b'; g.font = `700 17px ${F}`; for (let i = 0; i <= 60; i++) { const X = 6 + i * 9.8, L = i % 10 ? i % 5 ? 10 : 16 : 24; g.fillRect(X, 0, 2, L); if (i % 10 === 0 && i < 60) g.fillText(String(i), X + 5, 38); } });
  put('hazr', 512, 64, (w, h) => { g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8281e'; for (let i = -64; i < w; i += 64) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 32, h); g.lineTo(i + 96, 0); g.lineTo(i + 64, 0); g.fill(); } });
  chem('lh2', 'LH', '2'); chem('lo2', 'LO', '2'); chem('n2', 'N', '2'); chem('n2w', 'N', '2', '#f4efe2'); text('fire', 'FIRE', 96, '#f4efe2', 700, '#a8281e'); text('drone', 'DRONE 1', 80); text('repair', 'REPAIR 1', 80); text('tug', 'TUG 04', 96); text('reactor', 'REACTOR', 80); text('rad', 'RADIATION', 60, '#16181b', 700, '#f0b323'); text('cryo', 'CRYOGENIC', 60, '#f4efe2', 700, '#2b5684');
  text('clear', 'KEEP CLEAR', 60, '#f4efe2', 700, '#a8281e'); text('shelter', 'STORM SHELTER', 60, '#f4efe2'); text('rbf', 'REMOVE BEFORE FLIGHT', 48, '#f4efe2', 700, '#a8281e'); text('sun', 'DO NOT POINT AT SUN', 48, '#16181b', 700, '#f0b323'); text('hv', 'HIGH VOLTAGE', 60, '#16181b', 700, '#f0b323'); text('cargo', 'CARGO', 60, '#f4efe2'); text('seeds', 'SEEDS', 44, '#30363e'); text('imu', 'STAR PLATFORM', 40, '#c9ccc8'); text('pn3', 'PN 88-0415  SN 0007', 32, '#565c64', 400); text('pnw', 'PN 90-1127  REV C', 32, '#aeb4ba', 400);
  for (let i = 1; i < 5; i++) put('no' + i, 96, 96, () => { g.fillStyle = '#eceae2'; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill(); g.fillStyle = '#16181b'; g.font = `700 66px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i), 48, 51); g.textAlign = 'left'; });
  text('fdr', 'FLIGHT RECORDER', 44, '#a8281e');
  if (y > 924) console.warn('The decal atlas is full');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export const U = { bMin: { value: new THREE.Vector3(9e9, 9e9, 9e9) }, bMax: { value: new THREE.Vector3(9e9, 9e9, 9e9) }, bP: { value: 1 }, bAx: { value: new THREE.Vector3(0, 1, 0) }, bCol: { value: new THREE.Color(1.6, 4.2, 9) } };
// Room paint. A hull piece carries three packed numbers in instanceColor: its paint, its stripe color, and the stripe pattern. Paint covers gray and white parts only, so handrails and labels keep their colors.
const paintV = /* glsl */`
#ifdef USE_INSTANCING_COLOR
{ float hi=max(color.r,max(color.g,color.b)), lo=min(color.r,min(color.g,color.b)), k=smoothstep(.34,.52,lo/max(hi,1e-4)); vColor=vec4(instanceColor.x<0.?color:mix(color,upk(instanceColor.x)*hi*1.18,k),1.); vSt=vec4(upk(max(instanceColor.y,0.))*hi*1.18,k); vPk=instanceColor.z; vLp=position; }
#else
#include <color_vertex>
#endif`;
const paintF = /* glsl */`
#ifdef USE_INSTANCING_COLOR
if(vPk>.5){ vec2 p=vLp.xy, a=abs(p); float w=fwidth(p.x)+fwidth(p.y)+.002, m=0.;
  if(vPk<1.5) m=band(p.y,.52,.80,w)+band(p.y,.88,.93,w); else if(vPk<2.5) m=band(p.y,-3.,-.02,w); else if(vPk<3.5){ float q=p.y+a.x*.62; m=band(q,.62,.98,w)+band(q,1.08,1.18,w); }
  else if(vPk<4.5) m=band(a.x,.10,.30,w)+band(a.x,.38,.43,w); else { float s=max(a.x,a.y); m=band(s,1.5,1.66,w); }
  diffuseColor.rgb=mix(diffuseColor.rgb,pBase*vSt.rgb,clamp(m,0.,1.)*vSt.a); }
#endif`;
// New parts appear behind a bright welding front that sweeps through a box in the world.
const sweep = m => {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uBMin: U.bMin, uBMax: U.bMax, uBP: U.bP, uBAx: U.bAx, uBCol: U.bCol });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n#ifdef USE_INSTANCING_COLOR\nvarying vec4 vSt; varying vec3 vLp; varying float vPk; vec3 upk(float f){ return pow(vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.,vec3(2.2)); }\n#endif').replace('#include <color_vertex>', paintV).replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWp=(modelMatrix*q).xyz; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform vec3 uBMin,uBMax,uBAx,uBCol; uniform float uBP;\n#ifdef USE_INSTANCING_COLOR\nvarying vec4 vSt; varying vec3 vLp; varying float vPk; float band(float v,float a,float b,float w){ return smoothstep(a-w,a+w,v)-smoothstep(b-w,b+w,v); }\n#endif').replace('#include <color_fragment>', 'vec3 pBase=diffuseColor.rgb;\n#include <color_fragment>\n' + paintF)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float bG=0.; if(uBP<1.&&all(greaterThan(vWp,uBMin))&&all(lessThan(vWp,uBMax))){ vec3 q=(vWp-uBMin)/(uBMax-uBMin); float h=dot(q,abs(uBAx)); h=dot(uBAx,vec3(1.))<0.?1.-h:h;
        float j=fract(sin(dot(floor(vWp*22.),vec3(12.9,78.2,37.7)))*43758.5)*.09; float f=uBP*1.3-.05-h-j; if(f<0.) discard; bG=exp(-f*26.)+.18*exp(-f*5.); }`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=uBCol*bG;\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'sweep'; return m;
};
export function makeMats() {
  const N = 512, big = fbm(N, 3, 4, 1), mid = fbm(N, 12, 4, 2), fine = noise(N, 256, 3), scr = scratches(N, 260, 5, 120), scr2 = scratches(N, 40, 9, 300);
  const px = new Float32Array(N * N); for (let i = 0; i < px.length; i++) px[i] = mid[i] * .25 + fine[i] * .10 - scr[i] * .22;
  const paintN = normalTex(px, N, 1.1, .7), paintR = ormTex(N, .7, i => [.36 + big[i] * .22 + mid[i] * .16 + scr[i] * .16, 0]);
  const paintA = albTex(N, .7, i => { const v = .93 + big[i] * .07 - Math.max(0, mid[i] - .62) * .16 - scr2[i] * .10; return [v, v * .995, v * .985]; });
  const brush = new Float32Array(N * N); { const r = rng(8), a = new Float32Array(N); for (let y = 0; y < N; y++) { a[y] = r(); } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) brush[y * N + x] = a[y] * .6 + a[(y + 1) % N] * .4 + fine[y * N + x] * .12 - scr[y * N + x] * .7; }
  const metalN = normalTex(brush, N, .42, 1.6), metalR = ormTex(N, 1.6, i => [.24 + brush[i] * .12 + big[i] * .2 + mid[i] * .10, 1]);
  const metalA = albTex(N, 1.6, i => { const v = .86 + brush[i] * .10 - Math.max(0, mid[i] - .55) * .5; return [v, v, v]; });
  const weave = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = Math.sin(x / N * Math.PI * 2 * 64), b = Math.sin(y / N * Math.PI * 2 * 64); weave[y * N + x] = ((x >> 2) + (y >> 2) & 1 ? a * a : b * b) * .5 + mid[y * N + x] * 1.6; }
  const clothN = normalTex(weave, N, 1.0, 2.2), clothR = ormTex(N, 2.2, i => [.82 + mid[i] * .16, 0]), clothA = albTex(N, 1.1, i => { const v = .88 + big[i] * .1 - weave[i] * .03; return [v, v, v]; });
  // Crumpled foil: folds are creases between random flat facets.
  const F = 1024, foil = new Float32Array(F * F); {
    const r = rng(21); for (const [n, amp] of [[70, 1], [420, .34]]) { const P = Array.from({ length: n }, () => [r() * F, r() * F, (r() - .5) * 2, (r() - .5) * 2, r()]); const G = Math.max(3, Math.sqrt(n) / 1.6 | 0), cs = F / G, bins = Array.from({ length: G * G }, () => []); for (const p of P) bins[(p[1] / cs | 0) * G + (p[0] / cs | 0)].push(p);
      for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) { let b = 1e9, bp = null, bx = 0, by = 0; const cx = x / cs | 0, cy = y / cs | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const p of bins[(cy + j + G) % G * G + (cx + i + G) % G]) { let dx = x - p[0], dy = y - p[1]; if (dx > F / 2) dx -= F; if (dx < -F / 2) dx += F; if (dy > F / 2) dy -= F; if (dy < -F / 2) dy += F; const d = dx * dx + dy * dy; if (d < b) { b = d; bp = p; bx = dx; by = dy; } } if (bp) foil[y * F + x] += ((bx * bp[2] + by * bp[3]) / cs * .9 + bp[4] * .5) * amp; } } }
  const foilN = normalTex(foil, F, 3.6, .8), foilR = ormTex(N, .8, i => [.16 + mid[i] * .2, 1]);
  // Solar cells
  const sc = document.createElement('canvas'); sc.width = sc.height = 512; { const g = sc.getContext('2d'); g.fillStyle = '#8d8778'; g.fillRect(0, 0, 512, 512); const r = rng(3); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + 3, y = j * 128 + 3, s = 122, l = 9 + r() * 7; g.fillStyle = `hsl(${222 + r() * 14},58%,${l}%)`; g.beginPath(); g.moveTo(x + 14, y); g.lineTo(x + s - 14, y); g.lineTo(x + s, y + 14); g.lineTo(x + s, y + s - 14); g.lineTo(x + s - 14, y + s); g.lineTo(x + 14, y + s); g.lineTo(x, y + s - 14); g.lineTo(x, y + 14); g.fill(); g.fillStyle = 'rgba(190,200,215,.5)'; for (let k = 1; k < 12; k++) g.fillRect(x, y + k * s / 12, s, .8); g.fillStyle = 'rgba(215,220,228,.8)'; g.fillRect(x + s * .33, y, 2.4, s); g.fillRect(x + s * .66, y, 2.4, s); } }
  const solarA = wrapT(new THREE.CanvasTexture(sc), 2.2, true), solarR = ormTex(N, 1, i => [.2 + mid[i] * .12, .35]);
  const decal = decalAtlas();
  const rockF = fbm(N, 5, 7, 31), rockP = new Float32Array(N * N); for (let i = 0; i < rockP.length; i++) rockP[i] = rockF[i] * 5 - Math.pow(Math.max(0, mid[i] - .45), 1) * 3 + fine[i] * .25;
  const rockN = normalTex(rockP, N, 1.6, .42), rockR = ormTex(N, .42, i => [.86 + mid[i] * .14, 0]), rockA = albTex(N, .42, i => { const v = .35 + rockF[i] * .65; return [v, v * .97, v * .93]; });

  const std = (o, sw = true) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); return sw ? sweep(m) : m; };
  const set = () => ({
    paint: std({ map: paintA, normalMap: paintN, normalScale: new THREE.Vector2(.45, .45), roughnessMap: paintR, roughness: 1, metalness: 0 }),
    metal: std({ map: metalA, normalMap: metalN, normalScale: new THREE.Vector2(.5, .5), roughnessMap: metalR, metalnessMap: metalR, roughness: 1, metalness: 1 }),
    cloth: std({ map: clothA, normalMap: clothN, normalScale: new THREE.Vector2(.8, .8), roughnessMap: clothR, roughness: 1, metalness: 0 }),
    rubber: std({ normalMap: paintN, normalScale: new THREE.Vector2(.6, .6), roughness: .62, metalness: 0 }),
    foil: std({ normalMap: foilN, normalScale: new THREE.Vector2(1.15, 1.15), roughnessMap: foilR, metalnessMap: foilR, roughness: 1, metalness: 1 }),
    solar: std({ map: solarA, roughnessMap: solarR, metalnessMap: solarR, roughness: 1, metalness: 1, side: THREE.DoubleSide }),
    rock: std({ map: rockA, normalMap: rockN, normalScale: new THREE.Vector2(1.5, 1.5), roughnessMap: rockR, roughness: 1, metalness: 0 }),
    leaf: std({ roughness: .55, metalness: 0, side: THREE.DoubleSide }),
    ice: std({ normalMap: foilN, normalScale: new THREE.Vector2(.35, .35), roughness: .18, metalness: 0, emissive: 0x0a1a26, emissiveIntensity: .25 }),
    glass: std({ color: 0x10141a, roughness: .03, metalness: 0, transparent: true, opacity: .06, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
    decal: std({ map: decal, transparent: true, roughness: .6, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    glow: sweep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, color: new THREE.Color(3, 3, 3) })),
    lamp: sweep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, color: new THREE.Color(7, 7, 7) })),
  });
  const wk = () => { const s = set(); s.paint.color.setHex(0x8d867d); s.cloth.color.setHex(0x7a746c); s.metal.color.setHex(0x9a948c); s.foil.color.setHex(0xa09482); s.lamp.color.setScalar(.03); s.glow.color.setScalar(.05); return s; };
  return { int: set(), ext: set(), hand: set(), wreck: wk(), wreckOut: wk() };
}
