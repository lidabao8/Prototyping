// Photo mode: time stands still and a free camera flies around. main.js calls tune(F) before it draws and shoot() after.
import * as THREE from 'three';
import { UI, el } from './ui.js';
import { SYS } from './machines.js';
import { ORBIT } from './data.js';
import { V3 } from './geo.js';
import { keysOf, padLabel, keyName, device } from './keys.js';
import { nav } from './focus.js';
import { Post } from './post.js';
const cl = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, D2R = Math.PI / 180;
// Film: color, contrast, warmth, grain.
const FILM = { none: ['As you see it', 1, 0, 0, 0], slide: ['Slide film', 1.22, .55, .25, .012], print: ['Print film', .84, -.75, .5, .030], mono: ['Black and white', 0, .45, 0, .040] };
const MOVE = ['fwd', 'back', 'left', 'right', 'up', 'down', 'fast', 'use', 'use2'], clean = () => ({ fov: 50, roll: 0, ev: 0, blur: 0, focus: 8, time: 0, film: 'none', fid: 0, big: 0 });

export class Photo {
  constructor(g) { this.g = g; this.on = false; this.p = V3(); this.v = V3(); this.yaw = this.pitch = 0; this.s = clean(); this.H = {}; this.c = { pos: this.p, look: V3(), up: V3(), fov: 50 }; }
  open() { const g = this.g; if (this.on || !g.playing || g.grab || g.cine || g.sl > 0) { if (!this.on) g.snd.play('no'); return; } const C = g.cam; this.on = true; this.s = clean(); this.H = {}; this.hide = false; this.p.copy(g.pl.p); this.v.set(0, 0, 0); this.yaw = g.pl.yaw; this.pitch = g.pl.pitch; this.s.fov = Math.round(cl(C.fov, 15, 100)); this.t0 = g.time; g.hands.hot.visible = g.hands.edge.visible = false; g.cine = this.c; g.ui.open('photo'); this.place(); this.auto(); }
  close(quiet) { if (!this.on) return; const g = this.g; this.on = false; if (g.cine === this.c) g.cine = null; g.tOff = 0; g.post.lens = null; g.post.dropLens?.(); g.post.f.uLook.value.set(1, 0, 0, 0); g.post.f.uFid.value = 0; g.ui.r.classList.remove('bare'); if (g.ui.panel === 'photo') g.ui.close(!quiet); this.drop = 0; }
  place() { const c = this.c, cp = Math.cos(this.pitch), f = this.f ||= V3(), r = V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); f.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp); c.look.copy(this.p).add(f); const u = r.clone().cross(f), a = this.s.roll * D2R; c.up.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(r, -Math.sin(a)); c.fov = this.s.fov; this.r = r; }
  // Puts the focus on what is in the center of the picture.
  auto() { const g = this.g, f = this.f, a = g.st.ray(this.p, f, 80), b = g.world.raySite(this.p, f, 80), t = Math.min(a?.t ?? 1e9, b?.t ?? 1e9); this.s.focus = +cl(t > 1e8 ? 60 : t, .3, 60).toFixed(2); }
  look(x, y) { const k = this.s.fov / 78; this.yaw -= x * k; this.pitch = cl(this.pitch - y * k, -1.54, 1.54); }
  update(dt) {
    if (!this.on) return; if (this.g.ui.panel !== 'photo') { this.close(true); return; } const g = this.g, H = this.H, A = this.A || {}, w = V3().addScaledVector(this.f, (H.fwd ? 1 : 0) - (H.back ? 1 : 0) + (A.f || 0)).addScaledVector(this.r, (H.right ? 1 : 0) - (H.left ? 1 : 0) + (A.r || 0)); w.y += (H.up ? 1 : 0) - (H.down ? 1 : 0) + (A.u || 0); const L = w.length(); if (L > 1) w.divideScalar(L); w.multiplyScalar(H.fast || A.fast ? 14 : 4.2); for (const k of 'xyz') this.v[k] = damp(this.v[k], w[k], 6, dt); this.p.addScaledVector(this.v, dt);
    const roll = (H.use2 ? 1 : 0) - (H.use ? 1 : 0) + (A.roll || 0); if (roll) { this.s.roll = cl(this.s.roll + roll * 40 * dt, -180, 180); this.sync('roll'); } const q = g.pl.p, d = this.p.distanceTo(q); if (d > 90) this.p.sub(q).multiplyScalar(90 / d).add(q); this.place(); g.tOff = this.s.time * ORBIT; const B = this.s.blur; g.post.lens = B > .01 ? { focus: this.s.focus, ap: B * B * .030 } : null; }
  // Uniforms of the last pass: no helmet, frost, or pain in the picture, and the film.
  tune(F) { if (!this.on) return; for (const k of ['uVis', 'uFrost', 'uHurt', 'uFade', 'uCO2', 'uRad', 'uBlack']) F[k].value = 0; this.g.black = 0; F.uExp.value *= 2 ** this.s.ev; const q = FILM[this.s.film]; F.uLook.value.set(q[1], q[2], q[3], q[4]); F.uFid.value = this.s.fid; this.fresh = 1; }
  // ---- input: true when the event was for this page
  key(e, down) { if (!this.on) return false; const c = e.code, id = MOVE.find(i => keysOf(i).includes(c)); if (!down) { if (id) this.H[id] = 0; return false; } if (/^(Arrow|Enter|Page)/.test(c) && !this.hide) return false; if (id) { this.H[id] = 1; return true; } if (e.repeat) return false; if (keysOf('home').includes(c)) { this.toggle(); return true; } if (keysOf('photo').includes(c)) { this.close(); return true; } if (keysOf('zoom').includes(c)) { this.take(); return true; } if (this.hide && c === 'Escape') { this.toggle(); return true; } return this.hide; }
  drag(e) { if (!this.on || !this.drop) return this.on; this.look(-(e.movementX || 0) * .0030, -(e.movementY || 0) * .0030); return true; }
  wheel(e) { if (!this.on) return false; if (e.target?.closest?.('.phs')) return false; this.s.fov = cl(this.s.fov + (e.deltaY > 0 ? 2 : -2), 8, 100); this.sync('fov'); return true; }
  pad(L, Q, now, was, dt) { if (!this.on) return false; const hit = i => now[i] && !was[i], A = this.A ||= {}, N = nav; A.r = L.x; A.f = -L.y; A.u = (now[5] ? 1 : 0) - (now[4] ? 1 : 0); A.roll = (now[7] ? 1 : 0) - (now[6] ? 1 : 0); if (hit(10)) A.fast = !A.fast; if (Q.m) this.look(Q.x * Q.m * 1.9 * dt, Q.y * Q.m * 1.5 * dt); if (hit(3)) this.toggle(); else if (hit(2)) this.take(); else if (hit(1)) this.hide ? this.toggle() : N.back(); else if (hit(9)) this.close(); if (this.hide) return true; if (hit(0)) N.act(0); const d = now[12] ? 'up' : now[13] ? 'down' : now[14] ? 'left' : now[15] ? 'right' : ''; if (d !== this.md) { this.md = d; this.rt = .34; this.n = 0; if (d) N.move(d); } else if (d && (this.rt -= dt) < 0) { this.rt = .06; N.move(d, ++this.n); } return true; }
  toggle() { this.hide = !this.hide; this.g.ui.r.classList.toggle('bare', this.hide); this.g.snd.play('ui'); }
  sync(k) { const i = this.g.ui.p?.querySelector(`[data-k="${k}"]`); if (i) { i.value = this.s[k]; i.oninput(); } }
  // ---- the picture
  take() { this.want = 1; }
  shoot() {
    if (!this.on || !this.want || !this.fresh) return; this.want = 0; const g = this.g, W = g.post.w, H = g.post.h, k = this.s.big ? Math.min(3840 / W, 3) : 1, c = document.createElement('canvas'), name = `perigee-${(g.name || 'station').toLowerCase().replace(/[^a-z\d]+/g, '-')}-orbit-${(g.time / ORBIT).toFixed(1).replace('.', '-')}-${String(this.n1 = (this.n1 || 0) + 1).padStart(2, '0')}.png`;
    try { if (k > 1) { g.r.setSize(Math.round(W * k), Math.round(H * k), false); g.post.resize(W * k, H * k); g.post.render(g.scene, g.cam, g.sun, g.time + g.tOff); } c.width = g.post.w; c.height = g.post.h; g.copyView(c.getContext('2d'), c.width, c.height); const done = b => { if (!b) return this.say('The picture did not work. Try a smaller size.'); g.save(name, b); this.say(`${name} is in your downloads.`); }; if (c.toBlob) c.toBlob(done, 'image/png'); else done(c.toDataURL('image/png')); g.snd.play('shutter'); g.snd.play('latch'); } catch (e) { console.warn(e); this.say('The picture did not work. Try a smaller size.'); } finally { if (k > 1) g.size(); } }
  say(t) { const p = this.g.ui.p?.querySelector('.phm'); if (p) p.textContent = t; if (this.hide) { this.toggle(); } }
}
const lines = [['fov', 'Field of view', 8, 100, 1, v => v + '°'], ['roll', 'Roll', -180, 180, 1, v => Math.round(v) + '°'], ['ev', 'Exposure', -3, 3, .1, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1)], ['blur', 'Blur', 0, 1, .05, v => v ? Math.round(v * 100) + '%' : 'Off'], ['focus', 'Focus', 0, 1, .01, v => v < 10 ? v.toFixed(1) + ' m' : v.toFixed(0) + ' m'], ['time', 'Time', 0, 1, .005, v => v ? `+${Math.round(v * ORBIT / 60 * 10) / 10} min` : 'Now']];
const F2 = v => .3 * (200 ** v), F1 = m => Math.log(m / .3) / Math.log(200); // the focus slider is finer near the camera
UI.prototype.p_photo = function () {
  const g = this.g, A = g.photo, s = A.s, d = el('div', 'phs'), pan = this.p; pan.className = 'pan photo'; pan.onmousedown = e => { if (e.target === pan && e.button !== 1) { A.drop = 1; nav.off(); } }; addEventListener('mouseup', A.up ||= () => { A.drop = 0; });
  d.append(el('h2', '', 'Photo mode')); for (const [k, n, a, b, st, f] of lines) { const l = el('label', 'o', `<span>${n}</span><input type="range" min="${a}" max="${b}" step="${st}" value="${k === 'focus' ? F1(s.focus) : s[k]}" data-k="${k}"><span>${f(s[k])}</span>`), i = l.children[1]; i.oninput = () => { s[k] = k === 'focus' ? F2(+i.value) : +i.value; l.children[2].textContent = f(s[k]); if (k === 'focus' && !s.blur) { s.blur = .5; const q = d.querySelector('[data-k="blur"]'); q.value = .5; q.oninput(); } }; d.append(l); }
  const cho = (k, L) => { const w = el('div', 'cho'); for (const [v, n] of L) { const b = el('button', s[k] === v ? 'on' : '', n); b.dataset.id = k + v; b.onclick = () => { s[k] = v; g.snd.play('switch'); w.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === b)); }; w.append(b); } return w; };
  const c1 = el('button', 'lk', 'Focus on the center'); c1.onclick = () => { A.auto(); const v = s.focus; if (!s.blur) s.blur = .5; for (const [k, q] of [['blur', s.blur], ['focus', F1(v)]]) { const i = d.querySelector(`[data-k="${k}"]`); i.value = q; i.oninput(); } g.snd.play('ui'); }; d.append(c1);
  d.append(el('h4', '', 'Film'), cho('film', Object.entries(FILM).map(([k, v]) => [k, v[0]])), el('h4', '', 'Survey crosses'), cho('fid', [[0, 'Off'], [1, 'On']]), el('h4', '', 'Size'), cho('big', [[0, 'As the window'], [1, '3840 wide']]));
  const r = el('div', 'rowb'), b = el('button', 'act', 'Save the picture'), h = el('button', 'alt', 'Hide this card'), q = el('button', 'alt', 'Leave'); b.onclick = () => A.take(); h.onclick = () => A.toggle(); q.onclick = () => A.close(); b.dataset.first = ''; r.append(b, h, q); const pad = device() === 'pad'; d.append(r, el('p', 'phm', pad ? `Sticks: fly and look. ${padLabel(4)} and ${padLabel(5)}: down and up. ${padLabel(6)} and ${padLabel(7)}: roll. ${padLabel(2)}: save. ${padLabel(3)}: hide.` : `Drag the view to look. ${keyName('move')}: fly. ${keyName('use')} and ${keyName('use2')}: roll. Wheel: field of view. ${keyName('zoom')}: save. ${keyName('home')}: hide or show.`)); pan.replaceChildren(d); this.back = () => A.close(); };
SYS.push({ id: 'photo', frame(g, dt) { g.photo?.update(dt); } });

// ---- a lens with one focus distance: each point takes the light of its neighbors inside its circle
const V = 'precision highp float; in vec3 position; out vec2 uv; void main(){ uv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
Object.assign(Post.prototype, {
  // The shade in corners and the light in the air join the picture first, so they blur too. The last pass takes the noise out of the blur.
  blurFar() {
    const M = this.main, X = this.lx ||= {}; if (!X.dof) {
      const P = (f, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: V, fragmentShader: 'precision highp float; in vec2 uv; out vec4 o; ' + f, uniforms: u }), v = value => ({ value });
      X.pre = P(`uniform sampler2D t,tA; uniform float uExp; uniform vec3 uVolC; void main(){ vec3 s=min(texture(t,uv).rgb,vec3(40.)); vec2 a=texture(tA,uv).rg; s*=mix(mix(vec3(.05,.045,.05),vec3(1.),a.r),vec3(1.),smoothstep(1.2,5.,dot(s,vec3(.3,.6,.1))*uExp)); o=vec4(s+a.g*uVolC,1.); }`, { t: v(null), tA: v(null), uExp: this.f.uExp, uVolC: this.f.uVolC });
      X.dof = P(`uniform sampler2D t,tD; uniform mat4 uInvP; uniform float uF,uA,uAsp,uMax;
      float z(vec2 u){ vec4 p=uInvP*vec4(u*2.-1.,texture(tD,u).r*2.-1.,1.); return min(-p.z/p.w,900.); }
      float coc(float d){ return clamp(uA*abs(1./uF-1./d)*uF,0.,uMax); }
      void main(){ float d=z(uv), c=coc(d); vec3 s=texture(t,uv).rgb; float w=1.; const float N=96.; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        for(float i=.5;i<N;i++){ float r=sqrt((i-.5+j)/N)*uMax, a=i*2.39996+j*6.2832; vec2 u=uv+vec2(cos(a)/uAsp,sin(a))*r; float q=z(u), k=coc(q); if(q>d) k=min(k,c*1.15); float m=smoothstep(r-uMax*.13,r+uMax*.02,k); if(m<=0.) continue; vec3 x=texture(t,u).rgb; m*=1.+min(dot(x,vec3(.33)),12.)*.12; s+=x*m; w+=m; } o=vec4(s/w,c); }`, { t: v(null), tD: v(null), uInvP: this.shared.uInvP, uF: v(5), uA: v(.02), uAsp: v(1), uMax: v(.03) });
      X.end = P(`uniform sampler2D t; uniform float uAsp; void main(){ vec4 c=texture(t,uv); vec3 s=c.rgb; float w=1.; for(float i=.5;i<20.;i++){ float a=i*2.39996; vec2 u=uv+vec2(cos(a)/uAsp,sin(a))*sqrt(i/20.)*c.a*.36; vec4 q=texture(t,u); float m=smoothstep(.35,.9,(q.a+1e-4)/(c.a+1e-4)); s+=min(q.rgb,vec3(24.))*m; w+=m; } o=vec4(s/w,1.); }`, { t: v(null), uAsp: v(1) });
      X.a = [0, 1].map(() => new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, depthBuffer: false })); X.one = new THREE.DataTexture(new Float32Array([1, 0, 1, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType); X.one.needsUpdate = true; }
    const U = X.dof.uniforms, L = this.lens, [a, b] = X.a; a.setSize(this.w, this.h); b.setSize(this.w, this.h); X.pre.uniforms.t.value = M.texture; X.pre.uniforms.tA.value = this.a.texture; this.run(X.pre, a);
    U.t.value = a.texture; U.tD.value = M.depthTexture; U.uF.value = L.focus; U.uA.value = L.ap; U.uAsp.value = X.end.uniforms.uAsp.value = this.w / this.h; U.uMax.value = Math.min(.045, L.ap * 1.6 + .004); this.run(X.dof, b); X.end.uniforms.t.value = b.texture; this.run(X.end, a); return a.texture; },
  dropLens() { const X = this.lx; if (!X) return; for (const k of ['pre', 'dof', 'end', 'one']) X[k].dispose(); for (const t of X.a) t.dispose(); this.lx = null; },
});
