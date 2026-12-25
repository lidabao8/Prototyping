// Hazards: fire in zero gravity, solar storms, and the machines that protect from them. Also the electrodynamic tether.
import * as THREE from 'three';
import { BUILDS, HAZ } from './data.js';
import { V3 } from './geo.js';
import { MACH, SYS } from './machines.js';
import { pressurized } from './station.js';
import { prop } from './props.js';
import { mmss } from './ui.js';
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, sm = THREE.MathUtils.smoothstep, F = HAZ.fire, X = HAZ.storm, Q = HAZ.suppress, T = HAZ.tether;
const R = () => Math.random(), lower = e => { const n = BUILDS[e.type].n; return /^(CO|Sab)/.test(n) ? n : n.toLowerCase(); }, any = r => V3(R() - .5, R() - .5, R() - .5).multiplyScalar(r * 2);
const TRIP = new Set(['nav', 'research', 'router', 'telescope', 'dish', 'guidance']), BUSY = { furnace: 4, o2gen: 3, heater: 2, galley: 2, sabatier: 2, hydro: .5, bed: .3 }, SAFE = new Set(['hold', 'monitor', 'shelter', 'suppress']);
let Z = null; // the state of this game. It is also game.hz, for tests and other modules.

// --- fire: the look
// Without gravity there is no "up" for hot gas, so a flame is a round blue shell where fuel meets air. Soot glows orange only near the machine, where the fans feed it.
const quad = new THREE.PlaneGeometry(2, 2), flameV = /* glsl */`varying vec3 vW; void main(){ vec4 p=modelMatrix*vec4(position,1.); vW=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`;
const noise3 = `float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+1.),f.x),f.y),f.z); }`;
const flameF = /* glsl */`
uniform vec3 uC,uN,uB; uniform float uR,uS,uT,uSeed; varying vec3 vW;
${noise3}
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
void main(){
  vec3 rd=normalize(vW-cameraPosition), oc=(cameraPosition-uC)/uR; float b=dot(oc,rd), c=dot(oc,oc)-3.24, d=b*b-c; if(d<0.) discard;
  float h=sqrt(d), t0=max(-b-h,0.), t1=-b+h; const int N=30; float dt=(t1-t0)/float(N); vec3 col=vec3(0); float sm=0., cr=0.;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 X=normalize(cross(uN,abs(uN.y)<.9?vec3(0,1,0):vec3(1,0,0))), Y=cross(uN,X); float a=uT*.55+uSeed;
  vec3 k1=X*(.46*cos(a))+Y*(.40*sin(a*.83+1.))-uN*.18, k2=X*(.50*cos(a*.71+2.2))+Y*(.46*sin(a*.9+3.9))+uN*(.10+.10*sin(a*1.3)), k3=X*(.42*sin(a*.6+5.))+Y*(.5*cos(a*.77+.7))-uN*.26;
  for(int i=0;i<N;i++){
    vec3 p=oc+rd*(t0+dt*(float(i)+j)); float g=dot(p-uB,uN); if(g<0.) continue;                    // the front panel of the machine
    float w=n3(p*2.1-uN*uT*.42+uSeed), w2=n3(p*5.2-uN*uT*.9+uSeed*2.);
    float s=smin(length(p)-.70,length(p-k1)-.52,.34); s=smin(s,length(p-k2)-.44,.30); s=smin(s,length(p-k3)-.50,.34); s+=(w-.5)*.30+(w2-.5)*.07;
    float sh=exp(-s*s*70.), in_=smoothstep(.02,-.22,s), core=smoothstep(-.10,-.62,s+g*.16)*(.35+1.1*w2);
    col+=dt*(vec3(.13,.46,2.3)*sh*4.2+vec3(.45,.80,1.40)*exp(-(s+.10)*(s+.10)*81.)*1.5+vec3(.10,.20,.52)*in_*1.3+vec3(3.6,.92,.09)*core*2.5*uS);
    cr+=dt*core; sm+=dt*(in_*.55+exp(-max(s,0.)*4.)*.05*w);
  }
  col*=mix(vec3(1.),vec3(1.12,.66,.36),smoothstep(.12,.75,cr)*uS);
  gl_FragColor=vec4(col*(.55+.45*uS)*1.55,min(sm,.62));
}`;
const pool = []; // drawn flames, used again for each fire
function flame(g, i) {
  if (pool[i]) return pool[i]; const m = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false, vertexShader: flameV, fragmentShader: flameF, uniforms: { uC: { value: V3() }, uN: { value: V3(0, 0, 1) }, uB: { value: V3() }, uR: { value: .3 }, uS: { value: 1 }, uT: { value: 0 }, uSeed: { value: i * 7.3 } } }));
  m.frustumCulled = false; m.renderOrder = 948; m.visible = false; g.scene.add(m); return pool[i] = m;
}
// Soot on the machine. It draws the machine again in black around the place of the fire, so it follows every part. It stays until a repair.
const sootM = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false, uniforms: { uM: { value: new THREE.Matrix4() }, uC: { value: V3() }, uA: { value: 0 } }, vertexShader: 'uniform mat4 uM; varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=(uM*w).xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `uniform vec3 uC; uniform float uA; varying vec3 vP; ${noise3} void main(){ vec3 q=vP-uC; float r=length(q*vec3(1.,1.,.55))/(.26+.62*uA), f=n3(vP*7.)*.55+n3(vP*17.+4.)*.30+n3(vP*48.)*.15; float d=smoothstep(1.05,.42,r+(f-.5)*.80); d*=.80+.35*n3(vP*31.+9.); float ash=smoothstep(.60,.80,n3(vP*38.+2.))*d; if(d<.004) discard; gl_FragColor=vec4(vec3(.007,.006,.0055)+vec3(.045,.042,.040)*ash,min(d,1.)*.95); }` });
function char(e) {
  const s = e.st; if (!(s.char > .02 && e.hp < 1)) { if (e.hp >= 1) s.char = 0; if (e.soot) e.soot.visible = false; return; }
  if (!e.soot) { const m = e.soot = sootM(), L = []; m.uniforms.uM.value.copy(e.g.matrix).invert(); m.uniforms.uC.value.set(s.cx || 0, s.cy || 0, .42); e.g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.normal) L.push(o); }); for (const o of L) { const q = new THREE.Mesh(o.geometry, m); q.renderOrder = 6; o.add(q); } }
  e.soot.visible = true; e.soot.uniforms.uA.value = s.char; }

// --- fire: the rules
const linked = (S, a, b) => a === b || !!a && !!b && [0, 1, 2, 3, 4, 5].some(d => S.nb(a, d) === b && S.open(a, d));
const place = (S, f) => { const e = f.e; f.n = e.fwd.clone(); f.b = e.pos.clone().addScaledVector(e.fwd, .40); f.cell = e.cell; f.o = f.b.clone().addScaledVector(V3().setFromMatrixColumn(e.g.matrix, 0), f.x).addScaledVector(V3().setFromMatrixColumn(e.g.matrix, 1), f.y); f.p = f.o.clone(); return f; };
const burns = e => e.kind === 'rack' && e.hp > 0 && !SAFE.has(e.type) && !Z.fires.some(f => f.e === e);
// Starts a fire at machine e. spark: seconds of sparks before the flame shows.
export function ignite(g, e, spark = 0, s = .02) { if (!e || Z.fires.length >= F.most) return null; const f = place(g.st, { e, s, sp: spark, hot: 0, seed: R() * 40, x: (R() - .5) * .3, y: (R() - .5) * .3, r: .1 }); Z.fires.push(f); if (!e.st.char) { e.st.cx = f.x; e.st.cy = f.y; } Z.fireT = F.gap / g.M.ev; Z.last = Z.play; if (!spark) alarm(g, f); return f; }
function alarm(g, f) { f.said = 1; g.note(BUILDS[f.e.type].n + ' on fire', g.pl.inv.firex > 0 ? 'Aim at the flame and hold E to use a fire bottle.' : 'You have no fire bottle. Craft one, or turn the machine off to stop its air.', 'bad'); g.snd.play('alarm'); if (g.pl.p.distanceTo(f.p) < 14) g.snd.play('flame'); }
const away = g => g.st.ambient(g.pl.p) < .1 && g.pl.stationDist() > F.far;
const stormy = g => Z.stormT < 60 && !g.world.quiet;
function maybe(g, dt) { // a short in a busy or damaged machine
  if (Z.play < F.after || Z.fireT > 0 || Z.fires.length || Z.play - Z.last < F.quiet || g.world.quiet || g.world.shower || g.burn || stormy(g) || g.st.air.o2 < F.min + 3 || away(g)) return;
  let w = 0; const L = g.st.eqs.filter(e => e.run && burns(e)).map(e => { const k = (BUSY[e.type] || 1) * (e.hp < 1 ? 5 : 1); w += k; return [k, e]; }); if (!L.length || R() > dt * Math.min(w, 16) / 16 / F.mean * g.M.ev) return;
  let r = R() * w; for (const [k, e] of L) if ((r -= k) <= 0) { ignite(g, e, 2.6); return; } }
function douse(g, f, how) { if (f.out) return; f.out = 1; f.how = how; if (how === 'bottle') { g.pl.inv.firex--; g.snd.play('seal'); fog(g, f.p, f.n, 70, 1.5); } }
function fog(g, p, n, k, v) { for (let i = 0; i < k; i++) { const c = (.50 + R() * .3) * lit(g); g.fx.add(p.clone().add(any(.16)), any(v * .55).addScaledVector(n, v * (.1 + R() * .5)), [c * 1.4, c * 1.44, c * 1.5], .62, .07 + R() * .05, 1.6 + R() * 1.6, 0, .5); } }
function fires(g, dt, t) {
  const S = g.st, P = g.pl, A = S.air, m = dt / 60, n = S.n; let heat = 0;
  for (const f of [...Z.fires]) {
    if (f.e && !S.eqs.includes(f.e)) f.e = null; const e = f.e;
    if (f.sp > 0 && e) { f.sp -= dt; if ((f.zt = (f.zt || 0) - dt) < 0) { f.zt = .18 + R() * .55; g.fx.sparks(f.o, 9, f.n); f.zap = 1; if (P.p.distanceTo(f.o) < 12) g.snd.play('zap'); } f.zap = Math.max(0, (f.zap || 0) - dt * 9); if (!e.run) { f.sp = 0; Z.fires.splice(Z.fires.indexOf(f), 1); continue; } if (f.sp <= 0) alarm(g, f); continue; }
    f.sp = 0; const air = cl((A.o2 - F.min) / 5, 0, 1), fed = !!e && e.on && !S.dark && air > 0 && S.pressure > 30;   // fans bring oxygen to the flame. Without them it smothers in its own exhaust.
    if (f.out) f.s -= dt / .55; else if (f.gas) f.s -= dt / Q.out * 1.05; else if (air <= 0 || S.pressure <= 30) f.s -= dt / 5; else if (fed) f.s = Math.min(1, f.s + dt / F.grow * (.4 + .6 * air)); else f.s -= dt / (e ? 70 : 12);
    f.fed = fed; if (f.s <= 0) { Z.fires.splice(Z.fires.indexOf(f), 1); if (e && !BUILDS[e.type].load) e.on = true; if (e && f.how !== 'spread') g.note('The fire is out', e.hp <= 0 ? `Repair the ${lower(e)}.` : e.hp < 1 ? `The ${lower(e)} is damaged.` : '', 'good'); for (let i = 0; i < 26; i++) g.fx.add(f.p.clone().add(any(.12)), any(.16).addScaledVector(f.n, .14), [.025, .025, .027], .24, .10, 4 + R() * 3, 0, .16); continue; }
    const s = f.s; A.o2 = Math.max(0, A.o2 - F.o2 * s * m / n); A.co2 += F.co2 * s * m / n; heat += F.heat * s;
    if (e) { e.hp = Math.max(0, e.hp - dt / F.hurt * s); e.st.char = Math.max(e.st.char || 0, Math.min(1, .25 + s * .75)); if (e.hp <= 0 && !f.dead) { f.dead = 1; g.note(BUILDS[e.type].n + ' damaged', 'The fire destroyed it. Put the fire out, then repair it.', 'bad'); }
      if (s >= 1 && (f.hot += dt) > F.spread) { f.hot = 0; let b = null, bd = 9; for (const q of S.eqs) if (q.cell === e.cell && burns(q)) { const d = q.pos.distanceTo(e.pos); if (d < bd) { bd = d; b = q; } } if (b) { const q = ignite(g, b, 0, .05); if (q) { for (let i = 0; i < 12; i++) g.fx.add(f.p.clone().lerp(q.p, i / 12).add(any(.08)), any(.1), [5, 1.9, .4], 0, .008, .9 + i * .06); } } } }
    const d = P.p.distanceTo(f.p); if (!P.helmet && d < f.r * 1.1 + .28 && S.cellAt(P.p) === f.cell) g.hurt(6 * s * dt, 'The fire burned you', true);
  }
  if (heat) S.heat = (S.heat || 0) + heat;
  for (const f of Z.fires) f.gas = 0; for (const e of S.eqs) if (e.type === 'suppress' && e.hp > 0) {
    const s = e.st; if (!(s.f > 0) && !(s.cd > 0) && e.run && Z.fires.some(f => f.s >= Q.at && !f.sp && linked(S, e.cell, f.cell))) { s.f = Q.out; s.cd = Q.refill; g.note('Fire suppression', 'Nitrogen fills the module.', 'info'); g.snd.play('flood'); Z.last = Z.play; }
    if (s.f > 0) { s.f -= dt; A.n2 += Q.n2 / n * Math.min(dt, Q.out) / Q.out; for (const f of Z.fires) if (linked(S, e.cell, f.cell)) { f.gas = 1; f.how = 'gas'; } }
  }
}
function drawFires(g, dt, t) {
  const S = g.st, C = g.cam.position; for (let i = 0; i < F.most; i++) { const f = Z.fires[i], m = f || pool[i] ? flame(g, i) : null; if (!m) continue; m.visible = false; if (!f || f.sp > 0) continue;
    const r = f.r = damp(f.r, .07 + .37 * Math.max(f.s, 0) ** .6, 5, dt), U = m.material.uniforms; f.a = (f.a || 0) + dt * (f.fed === false ? .5 : 1);
    f.p.copy(f.o).addScaledVector(f.n, r * .72); U.uC.value.copy(f.p); U.uN.value.copy(f.n); U.uB.value.copy(f.b).sub(f.p).divideScalar(r); U.uR.value = r; U.uS.value = cl(f.s * 1.25, .12, 1) * (f.fed === false ? .45 : 1); U.uT.value = f.a; U.uSeed.value = f.seed;
    const B = r * 1.8, d = C.distanceTo(f.p), q = Math.max(d - B, .05), h = d > B * 1.05 ? q * B / Math.sqrt(d * d - B * B) : 4; m.visible = true; m.position.copy(C).lerp(f.p, q / Math.max(d, .01)); m.quaternion.copy(g.cam.quaternion); if (d > .05) m.lookAt(C); m.scale.setScalar(Math.min(h, 4) * 1.03);
    if (dt > 0 && d < 16) { if (R() < dt * (3 + 9 * f.s)) g.fx.add(f.p.clone().add(any(r * .7)), any(.12).addScaledVector(f.n, .10 + R() * .16), [4.2, 1.5, .3], 0, .0035 + R() * .004, 1.4 + R()); for (let i = many(dt, 24 * f.s); i > 0; i--) { const v = .022 + R() * .022; g.fx.add(f.p.clone().addScaledVector(f.n, r * .7).add(any(r * .6)), any(.10).addScaledVector(f.n, .12), [v, v, v * 1.05], .20, .10, 4 + R() * 3, 0, .16); } } }
  for (const e of S.eqs) if (e.st.char) char(e);
  // the fog of a suppression unit: a jet from its valve, and one from the duct of each module it protects
  for (const e of S.eqs) if (e.type === 'suppress' && e.st.f > 0 && dt > 0) { const k = sm(e.st.f, 0, .5), o = V3(.42, -.37, .42).applyMatrix4(e.g.matrix); for (let i = many(dt, 210); i > 0; i--) jet(g, o, e.fwd, k); for (const f of Z.fires) if (f.cell !== e.cell && linked(S, e.cell, f.cell)) { const q = S.center(f.cell).add(V3(0, 1.7, 0)), n = f.p.clone().sub(q).normalize(); for (let i = many(dt, 120); i > 0; i--) jet(g, q, n, k); } }
}
const jet = (g, o, n, k) => { const c = (.62 + R() * .3) * k * lit(g); g.fx.add(o.clone().add(any(.05)), n.clone().multiplyScalar(1.6 + R() * 2.6).add(any(.95)), [c, c * 1.03, c * 1.08], .62 * k, .06 + R() * .05, 1.2 + R() * 1.7, 0, .75); };
const many = (dt, rate) => { const n = dt * rate; return (n | 0) + (R() < n % 1 ? 1 : 0); };   // how many particles in this frame
const lit = g => .10 + .90 * g.st.lamp;   // fog is as bright as the cabin
// The bottle in the left hand, while E is down.
function bottle(g, dt) {
  const H = g.hands, on = g.playing && Z.spray > 0; Z.spray = Math.max(0, (Z.spray || 0) - dt); if (!Z.bot && on) { Z.bot = prop('firex', g.mats.hand); Z.bot.scale.setScalar(.5); Z.bot.position.set(.02, .07, -.03); Z.bot.rotation.set(-.35, .2, .1); H.left.add(Z.bot); } if (Z.bot) Z.bot.visible = on;
  if (!g.playing || !(dt > 0) || !(H.pt > 0) || H.prompt?.t !== 'Fire') return; const eye = g.pl.eye(), dir = g.pl.dir(); let f = null, best = 9; for (const q of Z.fires) if (q.near) { const a = q.p.clone().sub(eye).angleTo(dir); if (a < best) { best = a; f = q; } } if (!f) return; Z.spray = .5; if ((Z.sst = (Z.sst || 0) - dt) < 0) { Z.sst = .42; g.snd.play('spray'); }
  f.s = Math.max(.03, f.s - dt * .16); const o = Z.bot ? Z.bot.getWorldPosition(V3()) : g.pl.eye(), v = f.p.clone().sub(o), L = v.length(); v.divideScalar(L || 1); for (let i = many(dt, 260); i > 0; i--) { const c = (1.0 + R() * .5) * lit(g); g.fx.add(o.clone().addScaledVector(v, .1 + R() * .1), v.clone().multiplyScalar(L / .42 * (.8 + R() * .4)).add(any(.5)), [c, c * 1.03, c * 1.08], .85, .024, .6, 0, .75); }
}

// --- solar storm
const lead = g => g.done('dosimetry') ? X.early : X.warn, active = () => Z.stormT <= 0;
// How the place at p protects the body: 0 in a storm shelter, 1 outside. Protons come from all sides, so the shadow of the planet does not help.
function shade(g, p) { const S = g.st, c = S.cellAt(p); if (!pressurized(c)) return 'out'; let r = 'in'; for (const e of S.eqs) if (e.cell === c && e.hp > 0) { if (e.type === 'shelter') return 'safe'; if (e.type === 'water' && S.water > X.liters) r = 'water'; } return r; }
const RATE = { out: 100 / X.out, in: 100 / X.in, water: 100 / X.in * X.water, safe: 0 };
function storm(g, dt, t) {
  const S = g.st, W = g.world, P = g.pl, L = lead(g); if (!W.quiet || Z.warned) { const hold = !Z.warned && Z.stormT < L + 2 && (W.shower || g.burn || Z.fires.length); if (!hold) Z.stormT -= dt * (Z.stormT > L + 30 ? g.M.ev * S.W.storm.ev : 1); }
  if (!Z.warned && Z.stormT <= L) { Z.warned = 1; Z.last = Z.play; const c = cover(g); g.note(`Solar storm in ${Math.round(Z.stormT)} seconds`, c?.k === 'safe' ? 'Go to the storm shelter. Machines may trip.' : c ? 'Stay near the water processor. The water stops most of the radiation.' : `Go inside. ${X.liters} liters in a water processor protect its module.`, 'bad'); g.snd.play('alarm'); W.showerT = Math.max(W.showerT, (L + X.len + 40) * g.M.ev + 120); }
  const on = active(), k = g.storm = on ? cl(Math.min(-Z.stormT, Z.stormT + X.len) / 8, 0, 1) : 0; const N = S.W.storm; S.sunK = 1 + X.sun * k; S.dragK = 1 + X.drag * N.drag * k; Z.shade = shade(g, P.p); const r = RATE[Z.shade] * k * N.dose;
  if (on) {
    if (!Z.on) { Z.on = 1; Z.trip = 6 + R() * 10; g.shake = Math.max(g.shake, .12); g.snd.play('warn'); }
    if ((Z.trip -= dt) < 0) { Z.trip = (12 + R() * 16) / g.M.ev; const L = S.eqs.filter(e => TRIP.has(e.type) && e.on && e.hp > 0 && !S.eqs.some(q => q.type === 'shelter' && q.cell === e.cell && q.hp > 0)); if (L.length) { const e = L[R() * L.length | 0]; e.on = false; e.st.trip = 1; Z.tripped = 1; g.note(BUILDS[e.type].n + ' tripped', 'Radiation upset it. Switch it on again.', 'info'); g.snd.play('zap'); } }
    if (Z.stormT < -X.len) { Z.stormT = X.every[0] + R() * (X.every[1] - X.every[0]); Z.warned = Z.on = 0; g.storm = 0; S.sunK = S.dragK = 1; g.note('The solar storm is over', S.eqs.some(e => e.st.trip && !e.on) ? 'Switch the tripped machines on again.' : 'You can go outside.', 'good'); }
    // charged particles make flashes in the eye, with the eyelids open or shut
    if (r > 0 && R() < dt * (3 + r * 14)) flash(g); if (r > 0 && R() < dt * (3 + r * 14)) g.snd.play('geiger', .7 + R() * .5);
  }
  if (r > 0) g.dose = Math.min(100, g.dose + r * dt); else if (!on || !r) g.dose = Math.max(0, g.dose - 100 / X.decay * dt);
  if (g.dose > X.sick) { const q = (g.dose - X.sick) / (100 - X.sick); g.hurt((q * .75 + (P.food > 25 && P.water > 25 && P.hp < 100 ? .9 : 0)) * dt, 'The solar storm gave you too much radiation', true); }
  for (const e of S.eqs) if (e.st.trip && e.on) e.st.trip = 0;
}
function flash(g) { const C = g.cam, q = C.quaternion, a = R() * 6.28, r = Math.sqrt(R()) * .3, z = -.36, p = V3(Math.cos(a) * r * 1.6, Math.sin(a) * r, z).applyQuaternion(q).add(C.position), line = R() < .55, v = line ? V3(R() - .5, R() - .5, 0).normalize().multiplyScalar(1 + R() * 2).applyQuaternion(q) : V3(), k = 2.5 + R() * 6; g.fx.add(p, v, [k * .93, k * .97, k * 1.1], 0, .0006 + R() * .0009, .09 + R() * .10, line ? .012 + R() * .02 : 0); }
// The best place to wait: the storm shelter, or a module with a full water processor.
function cover(g) { const S = g.st; let b = null; for (const e of S.eqs) if (e.hp > 0) { if (e.type === 'shelter') return { k: 'safe', c: e.cell }; if (e.type === 'water' && S.water > X.liters && !b) b = { k: 'water', c: e.cell }; } return b; }

const fresh = g => ({ play: 0, last: -999, fireT: 0, fires: [], stormT: X.first * (.96 + R() * .1), warned: 0, on: 0, trip: 9, au: 0, spray: 0, shade: 'in' });
SYS.push({
  id: 'hazards',
  reset(g, sv) {
    for (const m of pool) if (m) m.visible = false; Z = g.hz = fresh(g); g.dose = 0; g.storm = 0; Z.play = Math.max(0, g.time - 40); if (Z.play) Z.stormT = Math.max(X.first - Z.play, 420 + R() * 600); if (!sv) { if (g.post) g.post.f.uRad.value = 0; return; }
    const N = v => Number.isFinite(v); for (const k of ['play', 'last', 'fireT', 'stormT', 'trip']) if (N(sv[k])) Z[k] = sv[k]; g.dose = N(sv.dose) ? sv.dose : 0; Z.warned = sv.warned ? 1 : 0; Z.on = active() ? 1 : 0; Z.au = Z.on;
    for (const f of sv.fires || []) { const e = g.st.eqs[f.i]; if (e) Z.fires.push(Object.assign(place(g.st, { ...f, e, hot: 0 }), { r: .07 + .37 * f.s ** .6 })); }
  },
  save(g) { return { play: Z.play, last: Z.last, fireT: Z.fireT, stormT: Z.stormT, trip: Z.trip, warned: Z.warned, dose: g.dose, fires: Z.fires.filter(f => f.e && !f.out).map(f => ({ i: g.st.eqs.indexOf(f.e), s: f.s, sp: f.sp, seed: f.seed, x: f.x, y: f.y })) }; },
  update(g, dt, t) {
    Z.play += dt; Z.fireT -= dt; const S = g.st; if (S.leaks.length > (Z.lk || 0) || g.world.shower && !Z.sh) Z.last = Z.play; Z.lk = S.leaks.length; Z.sh = !!g.world.shower;
    maybe(g, dt); fires(g, dt, t); storm(g, dt, t); let k = 0; for (const e of S.eqs) if (e.type === 'tether' && e.run) k += e.kmr || 0; S.stat.tether = k;
  },
  frame(g, dt, t) {
    if (g.ui?.panel === 'pause') dt = 0; if (!g.playing && g.pl.hp <= 0) { g.dose = Math.min(g.dose, 30); Z.fires.length = 0; }   // after a death the crew member wakes in a safe cabin
    const U = g.sky.u.uStorm; Z.au = Z.warned && Z.stormT < 14 ? Math.min(1, Z.au + dt / 16) : Math.max(0, Z.au - dt / 130); U.value = g.st.W.aurora ? Z.au * Z.au * (3 - 2 * Z.au) : 0;
    drawFires(g, dt, t); bottle(g, dt); const F_ = g.post.f.uRad, sick = g.playing ? cl((g.dose - X.sick + 6) / 40, 0, 1) * .75 + g.storm * (RATE[Z.shade] || 0) * .10 : 0; F_.value = damp(F_.value, sick, 1.5, dt); sound(g, t);
  },
  near(g) {
    const c = g.st.cellAt(g.pl.p), n = g.pl.inv.firex || 0, L = []; for (const f of Z.fires) { f.near = 0; if (f.sp > 0 || f.out || !linked(g.st, c, f.cell)) continue; const e = f.e, off = e && !n && e.on; f.near = 1;
      L.push({ p: f.p, r: .34 + f.r, max: 3.3, top: 1, t: 'Fire', s: n ? n + (n > 1 ? ' fire bottles' : ' fire bottle') : off ? 'You have no fire bottle. Craft one (Tab), or stop the air.' : 'No air flow. The flame gets smaller.', e: n ? 'Hold to put it out' : off ? BUILDS[e.type].load ? 'Turn the machine off' : 'Close its air duct' : null, hold: n ? F.hold : 0, go: n ? () => douse(g, f, 'bottle') : off ? () => { e.on = false; g.snd.play('switch'); } : null }); } return L;
  },
  warn(g) {
    const L = [], n = Z.fires.filter(f => !f.sp || f.sp <= 0).length; if (n) L.push(['bad', n > 1 ? `Fire in ${n} places` : 'Fire']);
    if (active()) L.push([Z.shade === 'safe' || Z.shade === 'water' ? 'warn' : 'bad', `Solar storm, ${mmss(Z.stormT + X.len)} left`]); else if (Z.warned) L.push(['bad', `Solar storm in ${mmss(Z.stormT)}`]);
    if (g.dose > 5) L.push([g.dose > X.sick ? 'bad' : 'warn', `Radiation dose ${Math.round(g.dose)}%`]); return L;
  },
  lights(g) {
    const L = []; for (const f of Z.fires) { if (f.sp > 0) { if (f.zap > .2) L.push([f.o.x + f.n.x * .2, f.o.y + f.n.y * .2, f.o.z + f.n.z * .2, [.6, .8, 1], 5 * f.zap]); continue; } const w = Math.sin(g.time * 2.3 + f.seed) * .5 + Math.sin(g.time * 5.1 + f.seed * 2) * .3, s = f.s; L.push([f.p.x + f.n.x * .12, f.p.y + f.n.y * .12, f.p.z + f.n.z * .12, [.50 + .42 * s, .62 + .02 * s, 1 - .42 * s], (1.2 + 4.6 * s) * (1 + w * .12)]); }
    for (const e of g.st.eqs) if (e.type === 'shelter' && e.gl > .05) L.push([e.pos.x + e.fwd.x * .7, e.pos.y + e.fwd.y * .7, e.pos.z + e.fwd.z * .7, [.35, .7, 1], 1.6 * e.gl]); return L;
  },
  mark(g) {
    const P = g.pl.p, M = {}; let i = 0; for (const f of Z.fires) { const d = f.p.distanceTo(P); if (!(f.sp > 0) && d > 5) M['fire' + i] = [f.p, `Fire ${d.toFixed(0)} m`]; i++; }
    if (Z.warned && Z.shade !== 'safe') { const c = cover(g); if (c && c.k !== Z.shade) { const p = g.st.center(c.c), d = p.distanceTo(P); if (d > 2) M.cover = [p, `${c.k === 'safe' ? 'Storm shelter' : 'Water cover'} ${d.toFixed(0)} m`]; } } return M;
  },
  noSleep(g) { return Z.fires.length ? 'There is a fire.' : active() ? 'A solar storm is active.' : Z.stormT < 130 ? 'A solar storm is near.' : ''; },
  sleep(g, s) { Z.play += s; Z.fireT -= s; Z.stormT = Math.max(Z.stormT - s * g.M.ev * g.st.W.storm.ev, lead(g) + 4); g.dose = Math.max(0, g.dose - 100 / X.decay * s); },
  impact(g, c, d, big) { // a hard hit can short a machine behind the wall
    if (!big || Z.play < F.after || Z.fireT > 0 || Z.fires.length || away(g) || !pressurized(c) || R() > .4) return; const L = g.st.eqs.filter(e => e.cell === c && e.run && burns(e)), e = L.find(q => q.dir === d) || L[R() * L.length | 0]; if (!e) return; e.hp = Math.min(e.hp, .7); ignite(g, e, 3.2);
  },
});
// Two loops: the low rush of a flame, and the hum of the tether wire through the hull or the suit.
function sound(g, t) {
  const s = g.snd; if (!s?.ctx) return; const L = sound.l ||= { fire: s.loop(240, 'lowpass', 0, 'world', .8), hum: s.loop(118, 'bandpass', 0, 'ui', 14) }; let f = 0, h = 0; const P = g.pl.p;
  if (g.playing) { for (const q of Z.fires) if (!(q.sp > 0)) f = Math.max(f, q.s * cl(1.25 - q.p.distanceTo(P) / 9, 0, 1)); for (const e of g.st.eqs) if (e.type === 'tether' && e.run) h = Math.max(h, cl(1.1 - e.pos.distanceTo(P) / 7, 0, 1)); }
  s.set(L.fire, f * .55, 220 + f * 190 + Math.sin(t * 3.1) * 40); s.set(L.hum, h * .5, 118);
}

// --- machines
MACH.suppress = {
  init(e) { e.st = { f: 0, cd: 0 }; }, want: () => true,
  run(S, e, dt) { if (!(e.st.f > 0) && e.st.cd > 0) e.st.cd = Math.max(0, e.st.cd - dt); },
  anim(S, e, dt) { if (e.p.valve) { e.vz = damp(e.vz || 0, e.st.f > 0 ? 1 : 0, e.st.f > 0 ? 14 : 2.5, dt); e.p.valve.rotation.z = -e.vz * Math.PI / 2; } },
  screen(S, e, d) { const s = e.st, { W, H, col: c } = d; if (s.f > 0) d.big('Open', 'Nitrogen flows', c.am); else if (!e.run) d.big(e.on ? 'No power' : 'Off', 'It does not protect you', c.rd); else if (s.cd > 0) { d.big('Refilling', mmss(s.cd) + ' left', c.am); d.bar(20, H - 16, W - 40, 6, 1 - s.cd / Q.refill, c.am); } else d.big('Ready', 'Fire suppression', c.ok); },
  use(g, e, r) { const s = e.st; return { s: e.hp <= 0 || !e.run ? r.s : s.f > 0 ? 'Nitrogen flows' : s.cd > 0 ? `Refilling, ${mmss(s.cd)} left` : 'Ready. It protects this module and the ones beside it.', e: r.onoff, go: r.tog }; },
};
MACH.shelter = {
  init(e) { e.st = {}; },
  anim(S, e, dt, t) { const near = Z && (active() || Z.warned && Z.stormT < 12), k = e.dr = damp(e.dr || 0, near ? 1 : 0, 2.2, dt), p = e.p; e.gl = damp(e.gl || 0, near ? .8 + .2 * Math.sin(t * 1.3) : 0, 1.6, dt); if (p.d1) p.d1.rotation.y = -(1 - k) * 1.75; if (p.d2) p.d2.rotation.y = (1 - k) * 1.75; if (p.water) p.water.color.setRGB(.7 + 1.5 * e.gl, .75 + 2.2 * e.gl, .8 + 3 * e.gl); },
  screen(S, e, d) { const c = d.col, on = Z && active(); d.big(on ? mmss(Z.stormT + X.len) : Z?.warned ? mmss(Z.stormT) : 'Ready', on ? 'Stay in this module' : Z?.warned ? 'until the storm' : 'Storm shelter', on || Z?.warned ? c.am : c.ok); },
  use(g, e, r) { return { s: e.hp <= 0 ? r.s : active() ? 'You are safe here. Stay in this module.' : 'In a solar storm you are safe in this module.' }; },
};
// The tether. A wire that crosses the magnetic field of the planet makes a voltage. A current one way brakes the station and gives power. Current the other way pushes it.
const rank = (S, e) => { let first = true; for (const q of S.eqs) { if (q === e) break; if (q.type === 'tether' && q.hp > 0 && q.on && q.st.m) first = false; } return first ? 1 : T.second; }, tw = (S, k) => S.W.tether[k] || 0;
const dep = e => sm(e.st.b, .7, 1), signed = v => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(2)} km per minute`;
const wireG = new THREE.BufferGeometry(), wireM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uL: { value: 1 }, uK: { value: 0 }, uT: { value: 0 } }, vertexShader: 'attribute float a; varying float v; void main(){ v=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uL,uK,uT; varying float v; void main(){ float f=1.-v; vec3 c=vec3(.62,.60,.56)*(.05+.75*uL)*f*f+vec3(.30,.34,1.5)*uK*exp(-v*7.)*(.8+.2*sin(v*160.-uT*9.)); gl_FragColor=vec4(c,1.); }' });
{ const n = 64, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = i / (n - 1); wireG.setAttribute('a', new THREE.BufferAttribute(a, 1)); wireG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); }
{ const ix = []; for (let i = 0; i < 63; i++) ix.push(i, i + 1); wireG.setIndex(ix); }
const glowM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uC: { value: new THREE.Color() }, uS: { value: .4 } }, vertexShader: 'uniform float uS; varying vec2 u; void main(){ u=position.xy; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); p.xy+=position.xy*uS; gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform vec3 uC; varying vec2 u; void main(){ float f=max(1.-length(u),0.); gl_FragColor=vec4(uC*(f*f*.6+pow(f,9.)*2.5),1.); }' }); // plasma where the current leaves the wire
MACH.tether = {
  size: [.8, .8, 1.6], init(e) { e.st = { m: 0, b: 0 }; }, place: S => S.W.tether.no || '',
  want: (S, e) => { const s = e.st, m = s.m; if (!m || s.b < .98) return false; if (m < 0) { if (S.alt >= T.top) s.full = 1; else if (S.alt < T.top - 6) s.full = 0; return !s.full; } if (S.alt <= T.low) { s.m = 0; s.cut = 1; return false; } return true; },
  load: (S, e) => e.st.m < 0 ? T.use : 0,
  gen(S, e) { e.out = e.st.m > 0 && S.alt > T.low ? T.gen * tw(S, 'gen') * rank(S, e) * dep(e) : 0; return e.out; },
  run(S, e, dt, m) { e.kmr = (e.st.m > 0 ? -T.down * tw(S, 'down') : T.up * tw(S, 'up')) * rank(S, e) * dep(e); S.alt += e.kmr * m; if (e.st.m < 0) S.alt = Math.min(S.alt, Math.max(T.top, S.alt - e.kmr * m)); },
  anim(S, e, dt, t, r) {
    const s = e.st, p = e.p; s.b = s.m ? Math.min(1, s.b + dt / 9) : Math.max(0, s.b - dt / 9); const k = s.b * s.b * (3 - 2 * s.b), v = k - (e.k ?? k); e.k = k; if (p.reel) p.reel.rotation.x += v * 60; const len = .3 + k * 5.7; if (p.set) p.set(len); else if (p.boom) p.boom.scale.z = len; const tip = V3(0, 0, 2.4 + len);
    if (!e.wire) { const g = new THREE.BufferGeometry(); g.setAttribute('a', wireG.attributes.a); g.setAttribute('position', wireG.attributes.position.clone()); g.setIndex(wireG.index); e.wire = new THREE.LineSegments(g, wireM.clone()); e.wire.frustumCulled = false; e.wire.renderOrder = 930; e.glow = new THREE.Mesh(quad, glowM.clone()); e.glow.renderOrder = 946; e.g.add(e.wire, e.glow); }
    e.wire.visible = k > .02; if (e.wire.visible && Math.abs(k - (e.wk ?? -1)) > .002) { e.wk = k; const inv = new THREE.Matrix4().copy(e.g.matrix).setPosition(0, 0, 0).invert(), dn = V3(0, e.fwd.y > .3 ? 1 : -1, 0).applyMatrix4(inv), a = e.wire.geometry.attributes.position, L = 260 * k; for (let i = 0; i < a.count; i++) { const u = i / (a.count - 1), q = u * u * L, w = Math.min(1, q / 22), b = q * w * .5 + Math.max(0, q - 22) * .5, f = q - b; a.setXYZ(i, dn.x * b, dn.y * b, tip.z + f * (1 - .75 * w) + dn.z * b); } a.needsUpdate = true; }   // the pull of the planet lines the wire up with the vertical
    const U = e.wire.material.uniforms; U.uL.value = S.sunI; U.uT.value = t; U.uK.value = r; e.glow.visible = r > .02; e.glow.position.copy(tip); const q = r * (.85 + .15 * Math.sin(t * 7) * Math.sin(t * 2.3)); e.glow.material.uniforms.uS.value = .42 + .05 * Math.sin(t * 3); e.glow.material.uniforms.uC.value.setRGB(.55 * q, .42 * q, 1.9 * q);
  },
  screen(S, e, d) { const s = e.st, c = d.col; d.big(!s.m ? 'Off' : s.b < .98 ? 'Unreeling' : e.run ? s.m > 0 ? e.out.toFixed(1) + ' kW' : 'Raising' : 'Standby', e.run ? signed(e.kmr) : 'Tether', e.run ? c.ok : c.fg); },
  use(g, e, r) {
    const s = e.st, S = g.st, set = m => () => { s.m = m; s.cut = 0; e.on = true; g.snd.play('switch'); }; if (e.hp <= 0) return { s: r.s }; const k = rank(S, e);
    const st = s.m && s.b < .98 ? `The wire unreels, ${Math.round(s.b * 100)}%` : s.m > 0 ? `${e.out?.toFixed(1)} kW. The orbit falls ${(T.down * tw(S, 'down') * k).toFixed(2)} km per minute.` : s.m < 0 ? s.full ? `The orbit is at ${T.top} km. It needs no more.` : e.run ? `Uses ${T.use} kW. The orbit rises ${(T.up * tw(S, 'up') * k).toFixed(2)} km per minute.` : 'Not enough power' : s.cut ? `Stopped at ${T.low} km. The orbit was too low.` : 'Off';
    const G = { l: `Make power, lower the orbit`, go: set(1) }, U = { l: 'Use power, raise the orbit', go: set(-1) }, O = { l: 'Turn off', go: set(0) }, [a, b] = !s.m ? [G, U] : s.m > 0 ? [O, U] : [O, G]; return { s: st, e: a.l, go: a.go, f: b.l, go2: b.go };
  },
};
