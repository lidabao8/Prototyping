// The picture is a heat image. Everything in the scene writes how brightly it glows, and the last pass turns that number into a color.
import * as T from '../../vendor/three.js';
import { hullGeometry, finGeometry, hasFins } from './models.js';

export const PALETTES = {
  iron: { name: 'Iron', stops: [[0, 0x04040b], [0.07, 0x0e0c33], [0.2, 0x3a1378], [0.38, 0x921d78], [0.56, 0xdc4a3a], [0.73, 0xfa8f1e], [0.88, 0xfdd650], [1, 0xfffbe8]] },
  white: { name: 'White hot', stops: [[0, 0x05070a], [0.07, 0x12171d], [0.2, 0x2b343d], [0.38, 0x56626c], [0.56, 0x8a969e], [0.73, 0xbac3c7], [0.88, 0xe0e5e4], [1, 0xffffff]] },
  ember: { name: 'Coal', stops: [[0, 0x050403], [0.07, 0x140a08], [0.2, 0x3b0f08], [0.38, 0x7d1a08], [0.56, 0xc63a0a], [0.73, 0xee7a1c], [0.88, 0xfac56a], [1, 0xfff7e4]] },
  arctic: { name: 'Arctic', stops: [[0, 0x03070c], [0.07, 0x06202e], [0.2, 0x0b4a5c], [0.38, 0x1a8583], [0.56, 0x7fb56a], [0.73, 0xe6c454], [0.88, 0xf99b4f], [1, 0xfff4ec]] },
};
export const heatOf = T_ => Math.pow(Math.max(0, T_) / 1500, 2.1) * 1.5;

const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash3(vec3 p){ p = fract(p * vec3(127.1, 311.7, 74.7)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm3(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vnoise3(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
`;
const LIGHTS = `
uniform vec4 uL[8]; uniform float uVis; uniform vec3 uSun; uniform vec3 uSunC;
float warm(vec3 p, vec3 n){ float s = 0.; for (int i = 0; i < 8; i++) { if (uL[i].w <= 0.) continue; vec3 d = uL[i].xyz - p; float r2 = dot(d, d) + .08; s += uL[i].w * max(0., .25 + .75 * dot(n, d) / sqrt(r2)) / r2; } return s; }
`;
// Values that all materials share.
export const shared = { uTime: { value: 0 }, uL: { value: Array.from({ length: 8 }, () => new T.Vector4()) }, uVis: { value: 0 }, uSun: { value: new T.Vector3(-0.5, 0.6, 0.45).normalize() }, uSunC: { value: new T.Color(1.6, 1.0, 0.62) } };

const SHIP_V = `
attribute float aPart; varying vec3 vN, vW, vV, vO; varying float vP; uniform float uFold;
void main(){ vec3 p = position; p.y *= uFold; vP = aPart; vO = p; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SHIP_F = `
precision highp float; varying vec3 vN, vW, vV, vO; varying float vP; uniform float uH[6]; uniform float uFade, uEdge, uDamage, uTime; uniform vec3 uAlb;
${LIGHTS}${NOISE}
void main(){
  vec3 n = normalize(vN), v = normalize(vV); float nv = abs(dot(n, v));
  int k = int(vP + .5); float h = uH[0];
  if (k == 1) h = uH[1]; else if (k == 2) h = uH[2]; else if (k == 3) h = uH[3]; else if (k == 4) h = uH[4]; else if (k == 5) h = uH[5];
  // panels and seams: each plate holds a slightly different temperature
  vec3 g = vO * vec3(26., 34., 34.); vec3 c = floor(g); float plate = hash3(c + 3.1);
  vec3 f = abs(fract(g) - .5); float seam = smoothstep(.5, .43, max(f.x, max(f.y * step(.1, abs(n.x) + abs(n.z)), 0.)));
  float t = h * (.74 + .4 * plate) * (.55 + .55 * nv) * mix(.72, 1., seam);
  t += .05 * warm(vW, n) * (.7 + .3 * plate);
  float edge = pow(1. - nv, 2.2);
  t += uEdge * (.018 + .13 * edge + .02 * (1. - seam) + .012 * plate + .03 * max(0., dot(n, normalize(vec3(-.4, .5, .76)))));
  if (uDamage > 0.) { float d = fbm(vO.xy * 14. + 4.); t += smoothstep(1. - uDamage * .6, 1.05, d) * (.5 + .3 * sin(uTime * 7. + d * 40.)); }
  t *= uFade;
  if (uVis < .001) { gl_FragColor = vec4(t, 0., 0., 1.); return; }
  float nl = max(0., dot(n, uSun)); vec3 hv = normalize(uSun + v); float sp = pow(max(0., dot(n, hv)), 40.);
  vec3 alb = uAlb * (.75 + .35 * plate) * mix(.6, 1., seam); if (k == 4) alb = vec3(.95, .72, .32); if (k == 5) alb *= .5; if (k == 1) alb = vec3(.3, .28, .27);
  vec3 col = alb * (uSunC * nl + vec3(.03, .035, .05)) + uSunC * sp * .6;
  vec3 glow = h * h * vec3(1.3, .42, .1);
  gl_FragColor = vec4(mix(vec3(t, 0., 0.), col + glow, uVis), 1.);
}`;
const ROCK_V = `varying vec3 vN, vW, vV, vO; void main(){ vO = position; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const ROCK_F = `
precision highp float; varying vec3 vN, vW, vV, vO; uniform float uTime, uSeed, uKind, uScale;
${LIGHTS}${NOISE}
void main(){
  vec3 n = normalize(vN), v = normalize(vV); float nv = max(0., dot(n, v));
  float d = fbm3(vO * 3.1 + uSeed); vec3 nn = normalize(n + (vec3(vnoise3(vO * 9. + 2.), vnoise3(vO * 9. + 21.), vnoise3(vO * 9. + 45.)) - .5) * .7);
  // Contour lines from the chart. The rock itself is as cold as the sky.
  float z = vW.z * 3.2 + d * 1.2, fw = fwidth(z) + 1e-4, line = 1. - smoothstep(0., 1.3, abs(fract(z) - .5) / fw);
  float t = .012 + .02 * d + .036 * line * smoothstep(.02, .3, nv) + .075 * pow(1. - nv, 3.);
  if (uKind > .5 && uKind < 1.5) { // the Vault: a lattice of slow lights under ice
    vec3 q = normalize(vO) * 11.; vec3 c = floor(q); float r = hash3(c); float s = length(fract(q) - .5);
    float on = pow(.5 + .5 * sin(uTime * (.05 + .12 * r) + r * 60.), 24.); t += smoothstep(.2, .0, s) * (.05 + .5 * on) * nv; t += .03 * smoothstep(.45, .5, max(abs(fract(q.x) - .5), abs(fract(q.y) - .5)));
  }
  t += .09 * warm(vW, nn) * (.55 + .8 * d);
  if (uVis < .001) { gl_FragColor = vec4(t, 0., 0., 1.); return; }
  float nl = max(0., dot(nn, uSun)); vec3 alb = uKind > .5 && uKind < 1.5 ? vec3(.75, .85, .95) : mix(vec3(.24, .2, .18), vec3(.5, .43, .37), d);
  gl_FragColor = vec4(mix(vec3(t, 0., 0.), alb * (uSunC * nl * 1.1 + vec3(.02, .025, .04)), uVis), 1.);
}`;
const DWARF_F = `
precision highp float; varying vec3 vN, vW, vV, vO; uniform float uTime, uSeed, uHeat, uTouch;
${LIGHTS}${NOISE}
void main(){
  vec3 n = normalize(vN), v = normalize(vV), o = normalize(vO); float mu = max(0., dot(n, v));
  float lat = o.z * 7. + (fbm3(o * 3. + uSeed) - .5) * 1.6; float band = .5 + .5 * sin(lat * 2.4 + fbm3(vec3(o.xy * 5., lat + uTime * .01)) * 5.);
  float storm = smoothstep(.56, .8, fbm3(o * 7. + vec3(uTime * .012, uSeed, 0.)));
  float t = uHeat * (.5 + .34 * band + .75 * storm) * (.25 + .75 * pow(mu, .6));
  t += uTouch * (1.2 + storm);
  if (uVis < .001) { gl_FragColor = vec4(t, 0., 0., 1.); return; }
  vec3 c = mix(vec3(.75, .16, .05), vec3(1.7, .75, .3), t) * t * 1.7;
  gl_FragColor = vec4(mix(vec3(t, 0., 0.), c, uVis), 1.);
}`;
const PLUME_F = `
precision highp float; varying vec2 vU; uniform float uThr, uTime, uSeed, uVis;
${NOISE}
void main(){ float x = vU.x, y = abs(vU.y - .5) * 2.;
  float w = mix(.24, .95, pow(x, .7)); float core = exp(-y * y / (w * w) * 5.) ; float fl = .75 + .5 * vnoise(vec2(x * 9. - uTime * 26., uSeed + uTime * 2.));
  float dia = 1. + .7 * pow(.5 + .5 * cos(x * 46.), 6.) * exp(-x * 5.);
  float a = core * pow(1. - x, 1.7) * fl * dia * uThr; float hot = a * (1.1 + 2.4 * exp(-x * 9.));
  if (uVis < .001) { gl_FragColor = vec4(hot, 0., 0., 1.); return; }
  gl_FragColor = vec4(mix(vec3(hot, 0., 0.), hot * vec3(.45, .62, 1.2), uVis), 1.); }`;
const ASH_F = `
precision highp float; varying vec2 vU; uniform float uTime, uSeed, uVis;
${NOISE}
void main(){ vec2 p = vU * 2. - 1.; float r = length(p); if (r > 1.) discard;
  vec2 q = p * 2.2 + uSeed; float a = fbm(q + vec2(uTime * .012, 0.) + fbm(q * 1.7 - uTime * .015) * 1.3); float d = smoothstep(1., .25, r + (a - .5) * .7);
  float h = d * (.04 + .17 * a * a);
  gl_FragColor = vec4(mix(vec3(h, 0., 0.), h * vec3(.9, .55, .4), uVis), 1.); }`;
const STREAK_V = `
attribute vec3 iA, iB; attribute vec4 iP; varying vec2 vQ; varying float vH, vS; varying float vR; uniform float uPx;
void main(){ vec4 a = viewMatrix * vec4(iA, 1.), b = viewMatrix * vec4(iB, 1.); vec2 d = b.xy - a.xy; float l = length(d); vec2 u = l > 1e-5 ? d / l : vec2(1., 0.), s = vec2(-u.y, u.x);
  float w = max(iP.x, uPx * -a.z * iP.w); vec3 c = mix(a.xyz, b.xyz, position.x * .5 + .5); c.xy += u * position.x * w + s * position.y * w; vR = l / max(w, 1e-5) * .5; vQ = position.xy; vH = iP.y * min(1., iP.x / max(w, 1e-6) + .25 * step(.5, iP.w)); vS = iP.z; gl_Position = projectionMatrix * vec4(c, 1.); }`;
const STREAK_F = `
precision highp float; varying vec2 vQ; varying float vH, vS, vR; uniform float uVis;
void main(){ float x = max(0., abs(vQ.x) * (1. + vR) - vR), r = length(vec2(x, vQ.y)); if (r > 1.) discard; float a = pow(1. - r, vS) * vH; if (vR > 2.) a *= mix(1., .15 + .85 * (vQ.x * .5 + .5), .8 * step(4., vR));
  gl_FragColor = vec4(mix(vec3(a, 0., 0.), a * mix(vec3(1.3, .5, .15), vec3(1.2, 1.1, 1.), clamp(vH * .4, 0., 1.)), uVis), 1.); }`;
const SKY_F = `
precision highp float; varying vec2 vU; uniform vec2 uCam; uniform float uAsp, uTime, uVis, uGlare, uGlareN, uZoom; uniform vec3 uSunC;
${NOISE}
void main(){ vec2 p = (vU - .5) * vec2(uAsp, 1.); vec2 q = p * 2.2 + uCam * .004;
  // nothing is left out here but a little cold dust
  float d = fbm(q * 1.3 + 11.); float e = fbm(q * 2.7 + d * 2. + 3.); float h = .004 + .013 * pow(d * e * 2.1, 2.4);
  float gy = (uCam.y + p.y * uZoom); h += uGlare * exp(-max(0., gy + 44.) / 13.) * (.8 + .4 * e); h += uGlareN * exp(-max(0., 52. - gy) / 12.) * (.8 + .4 * e);
  vec3 col = mix(vec3(.004, .005, .011), vec3(.026, .018, .022), pow(d * e * 2., 2.)) + uSunC * .02 * pow(e, 3.);
  gl_FragColor = vec4(mix(vec3(h, 0., 0.), col, uVis), 1.); }`;
const QUAD_V = `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, .9999, 1.); }`;
const PLANE_V = `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const DOWN_F = `precision highp float; varying vec2 vU; uniform sampler2D tA; uniform vec2 uT; void main(){ vec4 s = texture2D(tA, vU) * 4.; s += texture2D(tA, vU + uT * vec2(1, 1)) + texture2D(tA, vU + uT * vec2(-1, 1)) + texture2D(tA, vU + uT * vec2(1, -1)) + texture2D(tA, vU + uT * vec2(-1, -1)); gl_FragColor = min(s / 8., vec4(30.)); }`;
const UP_F = `precision highp float; varying vec2 vU; uniform sampler2D tA, tB; uniform vec2 uT; uniform float uK; void main(){ vec4 s = texture2D(tA, vU + uT * vec2(-1, 0)) + texture2D(tA, vU + uT * vec2(1, 0)) + texture2D(tA, vU + uT * vec2(0, 1)) + texture2D(tA, vU + uT * vec2(0, -1)); s = s * 2. + texture2D(tA, vU + uT * vec2(1, 1)) + texture2D(tA, vU + uT * vec2(-1, 1)) + texture2D(tA, vU + uT * vec2(1, -1)) + texture2D(tA, vU + uT * vec2(-1, -1)); gl_FragColor = texture2D(tB, vU) + s / 12. * uK; }`;
const FINAL_F = `
precision highp float; varying vec2 vU; uniform sampler2D tA, tB; uniform vec3 uS[8]; uniform float uSp[8]; uniform float uGrain, uTime, uVis, uBloom, uHit, uDim; uniform vec2 uRes;
${NOISE}
vec3 pal(float x){ vec3 c = uS[0]; for (int i = 1; i < 8; i++) c = mix(c, uS[i], smoothstep(uSp[i-1], uSp[i], x)); return c; }
void main(){ vec2 px = vU * uRes; vec4 s = texture2D(tA, vU), b = texture2D(tB, vU);
  vec2 c = vU - .5; float vig = 1. - dot(c, c) * .75;
  vec3 vis = s.rgb + b.rgb * uBloom * .7; vis = vis / (1. + max(vis.r, max(vis.g, vis.b)) * .55); vis = pow(max(vis, 0.), vec3(1. / 2.2));
  float h = s.r + b.r * uBloom; h *= vig;
  // sensor noise: fine grain, a fixed column pattern, and slow bands. It grows with the heat of your own ship.
  float g = hash(px * .5 + fract(uTime * 7.13) * 91.) + hash(floor(px * .5) + fract(uTime * 3.7) * 57.) - 1.; float col = hash(vec2(floor(px.x * .5), 3.)) - .5;
  h += uGrain * (g * .034 + col * .006) * (1. + h * .6); h += uHit * (.12 + .3 * hash(vec2(floor(px.y / 3.), floor(uTime * 40.))));
  h = max(0., h); vec3 t = pal(1. - exp(-h * 1.35)); 
  gl_FragColor = vec4(mix(t, vis, uVis) * uDim, 1.); }`;

const MAX = 5200;

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.autoClear = false; r.setClearColor(0, 0);
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(32, 1, 0.1, 900);
    this.ships = new Map(); this.rocks = new Map(); this.misc = new T.Group(); this.scene.add(this.misc);
    this.quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quadScene = new T.Scene(); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.quadScene.add(this.quad);
    const sm = (f, u, v = QUAD_V, o = {}) => new T.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, ...o });
    this.sky = new T.Mesh(new T.PlaneGeometry(2, 2), sm(SKY_F, { uCam: { value: new T.Vector2() }, uAsp: { value: 1 }, uTime: shared.uTime, uVis: shared.uVis, uSunC: shared.uSunC, uGlare: { value: 0 }, uGlareN: { value: 0 }, uZoom: { value: 40 } }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
    this.mDown = sm(DOWN_F, { tA: { value: null }, uT: { value: new T.Vector2() } });
    this.mUp = sm(UP_F, { tA: { value: null }, tB: { value: null }, uT: { value: new T.Vector2() }, uK: { value: 0.8 } });
    this.mFinal = sm(FINAL_F, { tA: { value: null }, tB: { value: null }, uS: { value: Array.from({ length: 8 }, () => new T.Vector3()) }, uSp: { value: new Array(8).fill(0) }, uGrain: { value: 1 }, uTime: shared.uTime, uVis: shared.uVis, uBloom: { value: 0.55 }, uHit: { value: 0 }, uDim: { value: 1 }, uRes: { value: new T.Vector2() } });
    this.setPalette('iron');
    // one instanced mesh draws all sparks, slugs, gas and beams
    const g = this.sg = new T.InstancedBufferGeometry(); const q = new T.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position);
    this.aA = new T.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); this.aB = new T.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); this.aP = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
    for (const a of [this.aA, this.aB, this.aP]) a.setUsage(T.DynamicDrawUsage);
    g.setAttribute('iA', this.aA); g.setAttribute('iB', this.aB); g.setAttribute('iP', this.aP);
    this.streakMat = new T.ShaderMaterial({ vertexShader: STREAK_V, fragmentShader: STREAK_F, uniforms: { uVis: shared.uVis, uPx: { value: 0.001 } }, depthWrite: false, transparent: true, blending: T.AdditiveBlending });
    this.streaks = new T.Mesh(g, this.streakMat); this.streaks.frustumCulled = false; this.streaks.renderOrder = 5; this.scene.add(this.streaks);
    this.n = 0; this.scale = 1; this.targets = null; this.lights = [];
    this.resize();
  }
  setPalette(id) { const p = (PALETTES[id] || PALETTES.iron).stops; p.forEach((s, i) => { this.mFinal.uniforms.uSp.value[i] = s[0]; this.mFinal.uniforms.uS.value[i].set((s[1] >> 16 & 255) / 255, (s[1] >> 8 & 255) / 255, (s[1] & 255) / 255); }); this.palette = p; }
  resize() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2) * this.scale;
    this.w = w; this.h = h; this.r.setPixelRatio(1); this.r.setSize(Math.round(w * d), Math.round(h * d), false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.targets) this.targets.forEach(t => t.dispose());
    const W = Math.round(w * d), H = Math.round(h * d), o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
    this.main = new T.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: this.scale < 0.8 ? 0 : 4 });
    this.down = []; this.up = []; let a = W, b = H;
    for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.down.push(new T.WebGLRenderTarget(a, b, o)); if (i < 5) this.up.push(new T.WebGLRenderTarget(a, b, o)); }
    this.targets = [this.main, ...this.down, ...this.up]; this.mFinal.uniforms.uRes.value.set(W / d, H / d);
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.quadScene, this.quadCam); }

  // --- objects ---
  makeShip(hull, own) {
    const uH = { value: new Float32Array(6) }, uFade = { value: 1 }, uEdge = { value: own ? 1.7 : 0 }, uDamage = { value: 0 }, alb = { value: new T.Vector3(...(own ? [0.62, 0.64, 0.68] : [0.3, 0.32, 0.38])) };
    const mat = (h, fold) => new T.ShaderMaterial({ vertexShader: SHIP_V, fragmentShader: SHIP_F, side: T.DoubleSide, uniforms: { ...shared, uH: h, uFade, uEdge, uDamage, uAlb: alb, uFold: fold } });
    const g = new T.Group(), body = new T.Group(); g.add(body); body.add(new T.Mesh(hullGeometry(hull), mat(uH, { value: 1 })));
    const m = { g, body, uH, uFade, uEdge, uDamage, fins: [] };
    if (hasFins(hull)) for (let i = 0; i < 2; i++) { const f = finGeometry(hull), h = { value: new Float32Array(6) }, fold = { value: 0.05 }; const mesh = new T.Mesh(f.geo, mat(h, fold)); if (i === 1) { mesh.scale.y = -1; } mesh.position.y = i === 0 ? f.hinge : -f.hinge; body.add(mesh); m.fins.push({ mesh, h, fold }); }
    const pm = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ vertexShader: PLANE_V, fragmentShader: PLUME_F, uniforms: { uThr: { value: 0 }, uTime: shared.uTime, uSeed: { value: Math.random() * 50 }, uVis: shared.uVis }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
    pm.rotation.z = Math.PI; pm.renderOrder = 4; body.add(pm); m.plume = pm; this.scene.add(g); return m;
  }
  poseShip(m, s, o = {}) {
    const L = s.spec.len * (o.zoom || 1); m.g.position.set(o.x ?? s.x, o.y ?? s.y, o.z || 0); m.g.scale.setScalar(L); m.g.rotation.z = s.a; m.body.rotation.x = s.spec.fixed ? 0 : (m.bank = (m.bank || 0) + (-s.w * 0.28 - (m.bank || 0)) * 0.08);
    const H = m.uH.value, hull = heatOf(s.Th), sink = heatOf(s.T);
    H[0] = hull; H[1] = hull + s.noz * 1.7; H[2] = hull * 0.8 + sink * 0.16; H[3] = hull + Math.min(2, s.flash * 5); H[4] = hull * 0.35; H[5] = hull * 0.9;
    m.fins.forEach((f, i) => { const h = heatOf(s.radT[i]) * (0.25 + 0.75 * s.radOpen[i]) * 1.05; f.h.value.fill(h); f.h.value[5] = h * 0.55; f.fold.value = Math.max(0.06, s.radOpen[i]) * (0.4 + 0.6 * s.radHp[i]); });
    const p = m.plume, thr = s.noz * (o.plume ?? 1); p.visible = thr > 0.01; p.material.uniforms.uThr.value = thr; const len = 0.5 + 1.5 * thr; p.scale.set(len, 0.24 + 0.1 * thr, 1); p.position.x = -0.48 - len / 2;
    m.uDamage.value = s.hp < s.hpMax * 0.6 ? 1 - s.hp / (s.hpMax * 0.6) : 0;
  }
  dropShip(m) { this.scene.remove(m.g); m.g.traverse(o => { if (o.material) o.material.dispose(); }); }
  makeRock(k) {
    const g = new T.IcosahedronGeometry(1, k.r > 2 ? 24 : 14), p = g.attributes.position, s = k.seed || 1, v = new T.Vector3();
    const n = (x, y, z) => Math.sin(x * 2.1 + s) * Math.cos(y * 1.9 + s * 2) + Math.sin(z * 2.6 + s * 3 + x) * 0.6 + Math.sin(x * 5.3 + y * 4.1 + s) * 0.28 + Math.sin(y * 9.1 - z * 8.3 + s) * 0.12 + Math.sin(x * 17 + z * 14 + s) * 0.05;
    const amp = k.vault ? 0 : k.weight ? 0.03 : 0.11;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const d = 1 + amp * n(v.x, v.y, v.z); p.setXYZ(i, v.x * d, v.y * d, v.z * d * (k.vault || k.weight ? 1 : 0.85)); }
    const g2 = weld(g);
    const m = new T.Mesh(g2, new T.ShaderMaterial({ vertexShader: ROCK_V, fragmentShader: ROCK_F, uniforms: { ...shared, uSeed: { value: s % 40 }, uKind: { value: k.vault ? 1 : k.weight ? 2 : 0 }, uScale: { value: k.r } } }));
    m.scale.setScalar(k.r * 1.0); m.position.set(k.x, k.y, 0); this.scene.add(m); return m;
  }
  makeAsh(c) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: PLANE_V, fragmentShader: ASH_F, uniforms: { uTime: shared.uTime, uVis: shared.uVis, uSeed: { value: c.x * 1.7 + 30 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.position.set(c.x, c.y, 0.6); m.scale.setScalar(c.r * 1.12); m.renderOrder = 3; this.misc.add(m); return m; }
  makeDwarf(x, y, z, r, heat, seed) { const m = new T.Mesh(new T.SphereGeometry(1, 96, 64), new T.ShaderMaterial({ vertexShader: ROCK_V, fragmentShader: DWARF_F, uniforms: { ...shared, uSeed: { value: seed }, uHeat: { value: heat }, uTouch: { value: 0 } } })); m.scale.setScalar(r); m.position.set(x, y, z); m.rotation.set(0.5, 0.2, 0.3); this.misc.add(m); return m; }
  clearScene() {
    for (const m of this.ships.values()) this.dropShip(m); this.ships.clear();
    for (const m of this.rocks.values()) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } this.rocks.clear();
    for (const m of [...this.misc.children]) { this.misc.remove(m); m.geometry.dispose(); m.material.dispose(); }
    this.sky.material.uniforms.uGlare.value = 0; this.sky.material.uniforms.uGlareN.value = 0;
  }

  // --- streaks --- soft is the falloff power; px is the smallest half width in pixels
  streak(ax, ay, az, bx, by, bz, w, h, soft = 2, px = 0) {
    if (this.n >= MAX) return; const i = this.n++, A = this.aA.array, B_ = this.aB.array, P = this.aP.array;
    A[i * 3] = ax; A[i * 3 + 1] = ay; A[i * 3 + 2] = az; B_[i * 3] = bx; B_[i * 3 + 1] = by; B_[i * 3 + 2] = bz; P[i * 4] = w; P[i * 4 + 1] = h; P[i * 4 + 2] = soft; P[i * 4 + 3] = px;
  }
  dot(x, y, z, w, h, soft = 2, px = 0) { this.streak(x, y, z, x, y, z, w, h, soft, px); }
  light(x, y, z, w) { this.lights.push([x, y, z, w]); }

  render(time) {
    shared.uTime.value = time;
    this.lights.sort((a, b) => b[3] - a[3]); for (let i = 0; i < 8; i++) { const l = this.lights[i]; if (l) shared.uL.value[i].set(l[0], l[1], l[2], l[3]); else shared.uL.value[i].set(0, 0, 0, 0); } this.lights.length = 0;
    this.sg.instanceCount = this.n; for (const [a, k] of [[this.aA, 3], [this.aB, 3], [this.aP, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true; } this.n = 0;
    this.streakMat.uniforms.uPx.value = 2 * Math.tan(this.cam.fov * Math.PI / 360) / this.h;
    this.sky.material.uniforms.uAsp.value = this.w / this.h;
    const r = this.r; r.setRenderTarget(this.main); r.clear(); r.render(this.scene, this.cam);
    let src = this.main.texture;
    for (const d of this.down) { this.mDown.uniforms.tA.value = src; this.mDown.uniforms.uT.value.set(0.5 / d.width, 0.5 / d.height); this.pass(this.mDown, d); src = d.texture; }
    for (let i = this.up.length - 1; i >= 0; i--) { const u = this.up[i]; this.mUp.uniforms.tA.value = src; this.mUp.uniforms.tB.value = this.down[i].texture; this.mUp.uniforms.uT.value.set(1 / u.width * 0.8, 1 / u.height * 0.8); this.mUp.uniforms.uK.value = 0.85; this.pass(this.mUp, u); src = u.texture; }
    this.mFinal.uniforms.tA.value = this.main.texture; this.mFinal.uniforms.tB.value = src; this.pass(this.mFinal, null);
  }
}
// Join equal vertices so that rocks have smooth normals.
function weld(g) {
  const p = g.attributes.position.array, map = new Map(), pos = [], idx = [];
  for (let i = 0; i < p.length; i += 3) { const k = `${Math.round(p[i] * 5e3)},${Math.round(p[i + 1] * 5e3)},${Math.round(p[i + 2] * 5e3)}`; let j = map.get(k); if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(p[i], p[i + 1], p[i + 2]); } idx.push(j); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
}
