// Draws one game: enemies, towers, shots, and effects. It reads the game and never changes it.
import * as THREE from 'three';
import { TOWERS } from './data.js';
import * as M from './math.js';
import { GlyphBatch, layout } from './glyphs.js';
import { FX } from './fx.js';
import { Board, mats } from './world.js';
import { towerModel } from './models.js';

export const COLORS = { pos: '#e4472f', neg: '#3f78f0', fact: '#a85fd0', x: '#f2a41f', y: '#2fc298', xy: '#9ccb3c', exp: '#ea5a9b' };
export function colorOf(e) {
  if (e.fact) return COLORS.fact;
  if (!e.f) return e.n < 0 ? COLORS.neg : COLORS.pos;
  if (e.f.some(t => t.k === 'e')) return COLORS.exp;
  const x = M.hasVar(e.f, 'x'), y = M.hasVar(e.f, 'y'); return x && y ? COLORS.xy : y ? COLORS.y : COLORS.x;
}
const tk = s => ({ 'd/dx': [['d/d', 0], ['x', 1]], '\u2202/\u2202y': [['\u2202/\u2202', 0], ['y', 1]] }[s] || [[s, 0]]).map(([s, i]) => ({ s, i: !!i, u: 0 }));
const layouts = new Map(), signLayout = s => { let l = layouts.get(s); if (!l) layouts.set(s, l = layout(tk(s))); return l; };
const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), e1 = new THREE.Euler(0, 0, 0, 'YXZ'), c1 = new THREE.Color(), c2 = new THREE.Color(), white = new THREE.Color('#fff'), plaster = new THREE.Color('#f3ead9');

class Pool { // Instanced parts of the enemies
  constructor(scene, geo, mat, cap = 120) { this.m = new THREE.InstancedMesh(geo, mat, cap); this.m.castShadow = true; this.m.receiveShadow = true; this.m.frustumCulled = false; this.m.count = 0; this.m.setColorAt(0, white); this.cap = cap; scene.add(this.m); }
  add(mat, col) { if (this.m.count < this.cap) { this.m.setMatrixAt(this.m.count, mat); this.m.setColorAt(this.m.count++, col); } }
  end() { this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true; this.m.visible = this.m.count > 0; }
}
const curve = f => { const p = []; for (let i = 0; i <= 24; i++) { const x = i / 12 - 1; p.push(new THREE.Vector3(x * 0.8, f(x), 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 32, 0.035, 6); };
function gear() { const s = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, r = i % 4 < 2 ? 0.6 : 0.48; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }).rotateX(-Math.PI / 2); }
function crown() { const s = new THREE.Shape(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, r = i % 2 ? 0.46 : 0.72; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).rotateX(-Math.PI / 2); }

export class View {
  constructor(scene, game, rig, say) {
    this.root = new THREE.Group(); this.scene = scene; scene.add(this.root); this.game = game; this.rig = rig; this.say = say; this.t = 0; this.models = new Map(); this.vis = new Map(); this.pulls = [];
    this.board = new Board(this.root, game.map, game.paths); this.h = (x, z) => this.board.h(x, z); this.fx = new FX(this.root, this.h);
    const cer = new THREE.MeshPhysicalMaterial({ roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.14 });
    this.text = new GlyphBatch(this.root, cer); this.glow = new GlyphBatch(this.root, new THREE.MeshBasicMaterial(), 80); this.label = new GlyphBatch(this.root, new THREE.MeshStandardMaterial({ roughness: 0.6 }), 100);
    const P = (g, m, c) => new Pool(this.root, g, m, c), lv = p => new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 40);
    this.parts = {
      puck: P(lv([[0, 0], [0.5, 0], [0.52, 0.05], [0.5, 0.11], [0.4, 0.14], [0, 0.14]]), cer), gear: P(gear(), mats.brass.clone()), crown: P(crown(), mats.steel.clone()),
      ring: P(new THREE.TorusGeometry(0.56, 0.03, 8, 48).rotateX(Math.PI / 2), mats.brass.clone()), slab: P(new THREE.BoxGeometry(1.5, 0.13, 0.75), cer),
      line: P(curve(x => 0.55 + x * 0.42)), parabola: P(curve(x => 0.12 + x * x * 0.95)), cubic: P(curve(x => 0.6 + x ** 3 * 0.55)), sine: P(curve(x => 0.6 + Math.sin(x * 6.3) * 0.4)), exp: P(curve(x => 0.08 + Math.exp(x * 2.2 - 2.2) * 1.15)), flat: P(curve(() => 0.4)), saddle: P(new THREE.TorusGeometry(0.62, 0.035, 8, 48)),
    };
    for (const k of ['gear', 'crown', 'ring']) this.parts[k].m.material.color.set('#fff');
    const cm = new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.3 }); for (const k of ['line', 'parabola', 'cubic', 'sine', 'exp', 'flat', 'saddle']) this.parts[k].m.material = cm;
    this.rangeMesh = this.makeRange(); this.ghost = null; this.hover = null; this.selected = null;
  }
  // A disc and an edge that follow the surface.
  makeRange() {
    const A = 72, R = [0, 0.35, 0.7, 0.965, 0.966, 1], idx = [], pos = new Float32Array(A * R.length * 3), al = new Float32Array(A * R.length);
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < A; i++) { const a = j * A + i, b = j * A + (i + 1) % A; idx.push(a, b, a + A, b, b + A, a + A); }
    for (let j = 0; j < R.length; j++) al.fill(j < 4 ? 0.1 + j * 0.02 : 0.85, j * A, (j + 1) * A);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.BufferAttribute(al, 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { c: { value: new THREE.Color() } }, vertexShader: 'attribute float a; varying float v; void main(){ v=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; varying float v; void main(){ gl_FragColor=vec4(c,v); }' }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 2; this.root.add(m);
    m.set = (x, z, r, col) => { m.visible = true; m.material.uniforms.c.value.set(col); const key = [x, z, r].join(); if (key === m.key) return; m.key = key; let o = 0; for (const q of R) for (let i = 0; i < A; i++) { const a = i / A * Math.PI * 2, X = x + Math.cos(a) * r * q, Z = z + Math.sin(a) * r * q; pos[o++] = X; pos[o++] = this.h(X, Z) + 0.09; pos[o++] = Z; } g.attributes.position.needsUpdate = true; };
    return m;
  }
  top(t) { return { sub: 0.8, div: 0.9, add: 1.1, ddx: 0.6, sum: 1.3, root: 1.25, ddy: 1.35, ln: 1.1, lim: 1 }[t.type]; }
  setGhost(type, x, z, ok) {
    if (!type) { if (this.ghost) { this.root.remove(this.ghost.group); this.ghost = null; } return; }
    if (this.ghost?.type !== type) { this.setGhost(null); this.ghost = towerModel(type); this.root.add(this.ghost.group); }
    this.ghost.ok = ok; const g = this.ghost.group; g.position.set(x, this.h(x, z), z);
  }

  event(ev, audio) {
    const { e, t } = ev, fx = this.fx, y = e ? this.h(e.x, e.z) : 0;
    switch (ev.type) {
      case 'build': { const m = towerModel(t.type); m.born = this.t; this.models.set(t.id, m); this.root.add(m.group); m.group.position.set(t.x, this.h(t.x, t.z), t.z); fx.ring(t.x, t.z, 0.4, 1.7, TOWERS[t.type].color); fx.spark(t.x, m.group.position.y + 0.2, t.z, '#e8dcc0', 16, 3, 0.3, 0.7, 1); audio.play('build'); this.rig.shake(0.18); break; }
      case 'upgrade': { const m = this.models.get(t.id); m.setLevel(t.level); m.born = this.t; fx.ring(t.x, t.z, 0.4, 2.2, TOWERS[t.type].color, 0.7); fx.spark(t.x, m.group.position.y + 1, t.z, TOWERS[t.type].color, 34, 3.5, 0.26, 0.9, 5); audio.play('upgrade'); break; }
      case 'sell': { const m = this.models.get(t.id); this.root.remove(m.group); this.models.delete(t.id); fx.shatter(t.x, this.h(t.x, t.z) + 0.6, t.z, '#c89b4e', 12, 2); audio.play('sell'); break; }
      case 'fire': {
        const m = this.models.get(t.id); m.fire(); audio.play(t.type); const a = v1.set(t.x, m.group.position.y + this.top(t), t.z).clone(), c = TOWERS[t.type].color;
        if (t.type === 'root' || t.type === 'ddy') { const b = new THREE.Vector3(e.x, y + 0.55, e.z); fx.beam(a, b, c, t.type === 'root' ? 0.1 : 0.07, 0.42); fx.beam(a, b, '#fff', 0.03, 0.2); }
        else fx.spark(a.x + Math.sin(t.ang) * 0.6, a.y, a.z + Math.cos(t.ang) * 0.6, c, 4, 1.4, 0.3, 0.25, 0.6); break;
      }
      case 'pulse': this.models.get(t.id).fire(); fx.ring(t.x, t.z, 0.3, ev.r, TOWERS.ddx.color, 0.7); fx.ring(t.x, t.z, 0.1, ev.r * 0.7, '#ffe2a0', 0.7, 0.6); audio.play('pulse'); break;
      case 'sum': { this.models.get(t.id).fire(); const to = ev.to; for (const f of ev.from) { const a = new THREE.Vector3(f.x, this.h(f.x, f.z) + 0.5, f.z), b = new THREE.Vector3(to.x, this.h(to.x, to.z) + 0.5, to.z); fx.beam(a, b, TOWERS.sum.color, 0.1, 0.45); fx.spark(a.x, a.y, a.z, TOWERS.sum.color, 10, 2, 0.25, 0.5, 2); } fx.ring(to.x, to.z, 1.6, 0.3, TOWERS.sum.color, 0.5); audio.play('sum'); break; }
      case 'blast': fx.ring(ev.x, ev.z, 0.2, ev.r, TOWERS.add.color, 0.45); fx.spark(ev.x, this.h(ev.x, ev.z) + 0.3, ev.z, TOWERS.add.color, 22, 4, 0.3, 0.6, 3); audio.play('blast'); break;
      case 'hit': fx.spark(e.x, y + 0.6, e.z, ev.op === 'tick' ? '#fff' : TOWERS[ev.op].color, 6, 2.2, 0.22, 0.4, 2.4); if (ev.op === 'tick') { fx.ring(e.x, e.z, 1, 0.3, '#fff', 0.3); audio.play('click'); } else audio.play('hit'); break;
      case 'unpack': fx.shatter(e.x, y + 0.5, e.z, COLORS.fact, 14); this.say(e, 'pop', `${ev.e.first[0].s} = ${e.n}`); audio.play('hit'); break;
      case 'count': fx.ring(e.x, e.z, 0.4, 0.85, '#ffb03a', 0.3, 0.6); break;
      case 'fizzle': fx.spark(e.x, y + 0.5, e.z, '#8892a0', 4, 1, 0.2, 0.3, 1); break;
      case 'spawn': if (ev.split) { fx.spark(e.x, y + 0.4, e.z, '#ffe2a0', 6, 2, 0.2, 0.4, 2); this.say(e, 'pop', 'remainder ' + M.toHTML(M.numTokens(e.n))); } else if (e.boss) { audio.play('boss'); this.rig.look(e.x * 0.75, e.z * 0.75, 16, 2); this.rig.shake(0.5); } break;
      case 'kill': { fx.shatter(e.x, y + 0.5, e.z, this.vis.get(e.id)?.col || '#fff', e.boss ? 70 : 14, e.boss ? 7 : 3.4); fx.ring(e.x, e.z, 0.2, e.boss ? 5 : 1.3, '#fff3d6', e.boss ? 1 : 0.4); fx.spark(e.x, y + 0.5, e.z, '#ffe7b8', e.boss ? 90 : 14, e.boss ? 8 : 3, 0.3, 0.7, 3); this.rig.shake(e.boss ? 0.9 : 0.07); audio.play(ev.elegant ? 'elegant' : 'kill'); this.say(e, ev.elegant ? 'elegant' : 'kill', ev); break; }
      case 'leak': this.board.hit = 1; fx.ring(e.x, e.z, 0.4, 4, '#ff4a2a', 0.8); fx.spark(e.x, y + 0.9, e.z, '#ff5a3a', 40, 5, 0.35, 0.8, 4); this.rig.shake(0.35 + ev.dmg * 0.06); audio.play('leak'); this.say(e, 'leak', `\u2212${ev.dmg} ${ev.dmg > 1 ? 'lives' : 'life'}`); break;
    }
  }

  update(dt, cam, showLabels = true) {
    this.t += dt; const g = this.game, T = this.t, face = this.rig.now.yaw, tilt = -this.rig.now.pitch * 0.5;
    this.board.tick(T, dt); for (const b of [this.text, this.glow, this.label]) b.begin(); for (const k in this.parts) this.parts[k].m.count = 0;
    q1.setFromEuler(e1.set(tilt, face, 0)); const seen = new Set(), P = this.parts;
    for (const e of g.enemies) {
      seen.add(e.id); let v = this.vis.get(e.id); const key = e.f ? JSON.stringify(e.f) : e.fact ? e.fact + '!' : e.n;
      if (!v) this.vis.set(e.id, v = { punch: 0, born: T, key: null, w: 1, col: colorOf(e), roll: 0 });
      if (v.key !== key) { v.lay = layout(e.f ? M.tokens(e.f) : e.fact ? e.first : M.numTokens(e.n)); if (v.key !== null) v.punch = 1; v.key = key; v.col = colorOf(e); v.prime = !e.f && !e.fact && M.isPrime(e.n); }
      v.punch = Math.max(0, v.punch - dt * 4.5); v.w += (Math.max(0.55, v.lay.w) - v.w) * (1 - Math.exp(-dt * 12));
      const lead = g.active ? g.acc * g.speed(e) * e.slow * (e.jam ?? 1) : 0, x = e.x + e.dx * lead, z = e.z + e.dz * lead, y = this.h(x, z), size = e.boss ? 1.9 : 1;
      const inn = Math.min(1, (T - v.born) * 4) * Math.max(0, Math.min(1, (e.s - g.paths[e.path].enter + 0.1) / 0.5)); if (!inn) { v.sx = undefined; continue; } const pop = inn * (1 + 0.25 * Math.sin(inn * Math.PI)), ph = e.s * 3.4 + e.hop, neg = !e.f && !e.fact && e.n < 0;
      const hop = neg ? 0.16 + Math.sin(T * 3 + e.hop) * 0.06 : Math.abs(Math.sin(ph)) * 0.13 * (e.boss ? 0.5 : 1), sq = neg ? 0 : (0.5 - Math.abs(Math.sin(ph))) * 0.08, sc = size * pop * (1 + v.punch ** 2 * 0.28);
      // Long expressions shrink a little so that they stay on the path.
      const ts = 1.28 * Math.min(1, 1.75 / (v.lay.w * 1.28)) ** 0.72 * sc, wide = Math.max(0.8, (v.w * ts) / sc / 0.95);
      c1.set(v.col); c2.copy(c1).multiplyScalar(0.45); if (v.punch > 0.5) c1.lerp(white, (v.punch - 0.5) * 1.6);
      if (e.slow < 0.95) c2.lerp(c2.clone().set('#7ff0da'), (1 - e.slow) * 0.6);
      const place = (pool, sx, sy, sz, col, dy = 0, spin = 0, dz = 0) => { q2.setFromEuler(e1.set(0, face + spin, 0)); v2.set(Math.sin(face) * dz, 0, Math.cos(face) * dz); pool.add(m1.compose(v1.set(x + v2.x, y + dy, z + v2.z), q2, v2.set(sx, sy, sz)), col); };
      if (e.f) {
        const s = M.shape(e.f); c2.copy(c1).multiplyScalar(0.62); place(P.slab, sc * Math.max(0.75, wide * 0.72), sc, sc, c2, hop * 0.5); c2.set(v.col).multiplyScalar(1.15);
        if (s === 'saddle') { place(P.saddle, sc, sc, sc, c2, hop + 0.62 * sc, Math.sin(T) * 0.5, -0.28); place(P.saddle, sc * 0.86, sc * 0.86, sc * 0.86, c2, hop + 0.62 * sc, Math.sin(T) * 0.5 + 1.57, -0.28); c1.copy(plaster).multiplyScalar(1 + v.punch); }
        else place(P[s], sc * Math.max(0.9, wide * 0.7), sc, sc, c2, hop * 0.5 + 0.1, 0, -0.3); c1.lerp(plaster, 1).multiplyScalar(1 + v.punch);
      } else {
        place(P.puck, sc * Math.max(0.85, wide * 0.8), sc, sc, c2, neg ? hop * 0.6 : 0);
        if (e.kind === 'counter') place(P.gear, sc * Math.max(1, wide * 0.9), sc, sc * 1.05, c1.clone().set('#d9a441'), 0.02, 0); 
        if (v.prime) place(P.crown, sc * Math.max(1, wide * 0.92), sc, sc, c1.clone().set('#dfe8f2'), 0.02 + (neg ? hop * 0.6 : 0));
        if (e.boss) place(P.ring, sc * wide, sc, sc * 1.1, c1.clone().set('#ffd070'), 0.12);
        if (e.fact && Math.random() < dt * 30) this.fx.spark(x + 0.4, y + 1.1, z, '#ffcf70', 1, 0.7, 0.2, 0.4, 2);
      }
      q2.setFromEuler(e1.set(tilt, face, Math.sin(ph) * (neg ? 0 : 0.07) + v.punch * 0.12 * Math.sin(T * 40)));
      this.text.text(v.lay, m2.compose(v1.set(x, y + 0.13 * sc + hop, z), q2, v2.set(1 + sq, 1 - sq, 1)), ts, c1);
      v.sx = x; v.sy = y + 0.5 * size; v.sz = z;
    }
    for (const id of this.vis.keys()) if (!seen.has(id)) this.vis.delete(id);
    for (const t of g.towers) {
      const m = this.models.get(t.id); if (!m) continue; m.update(T + t.id, dt, t.ang); const a = Math.min(1, (T - m.born) * 3.2), s = a < 1 ? 1 + Math.sin(a * Math.PI * 2.5) * 0.14 * (1 - a) - (1 - a) ** 3 * 0.8 : 1; m.group.scale.set(s, Math.max(0.05, 2 - s) * Math.min(1, a * 4), s);
      if (t.type === 'lim' && T - (m.beat || 0) > 0.9) { m.beat = T; this.fx.ring(t.x, t.z, TOWERS.lim.range[t.level], 0.4, TOWERS.lim.color, 1.8, 0.4); }
      if (showLabels) { const d = TOWERS[t.type], hot = t === this.selected || t === this.hover; c1.set(d.color).lerp(white, 0.55); this.label.text(signLayout(d.sign(t.k)), m2.compose(v1.set(t.x + Math.sin(face) * 0.95, m.group.position.y + 0.2, t.z + Math.cos(face) * 0.95), q1, v2.set(1, 1, 1)), hot ? 0.74 : 0.58, c1); }
    }
    for (const s of g.shots) {
      if (s.op === 'root' || s.op === 'ddy') continue; const d = TOWERS[s.op], y0 = this.h(s.t.x, s.t.z) + this.top(s.t), y1 = this.h(s.tx, s.tz) + 0.5, y = y0 + (y1 - y0) * s.p + (s.op === 'add' ? Math.sin(Math.PI * s.p) * 2.6 : 0);
      c1.set(d.color).multiplyScalar(3.2); q2.setFromEuler(e1.set(tilt, face, s.op === 'sub' ? 0 : -T * 9)); this.glow.text(signLayout({ sub: '\u2212', div: '\u00f7', add: '+', ln: 'ln' }[s.op]), m2.compose(v1.set(s.x, y - 0.25, s.z), q2, v2.set(1, 1, 1)), s.op === 'sub' ? 0.7 : 0.85, c1); this.fx.spark(s.x, y, s.z, d.color, 1, 0.2, 0.3, 0.28, 0.1);
    }
    const r = this.rangeMesh, sel = this.selected || (this.hover && g.towers.includes(this.hover) ? this.hover : null);
    if (this.ghost) { const o = this.ghost, p = o.group.position; o.update(T, dt, T * 0.6); o.group.scale.setScalar(1 + Math.sin(T * 6) * 0.015); r.set(p.x, p.z, TOWERS[o.type].range[0], o.ok ? '#c9f2df' : '#ff4a30'); }
    else if (sel) r.set(sel.x, sel.z, TOWERS[sel.type].range[sel.level], TOWERS[sel.type].color); else { r.visible = false; }
    for (const b of [this.text, this.glow, this.label]) b.end(); for (const k in P) P[k].end(); this.fx.update(dt);
  }
  dispose() { this.scene.remove(this.root); this.board.dispose(); }
}
