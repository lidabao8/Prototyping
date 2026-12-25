// Research: data, projects, the research bench, and the research page. The telescope is in telescope.js.
//   g.data      research data, saved
//   g.projects  finished projects, { id: 1 }
//   g.project   the project in work: { id, t: seconds done, hold: 1 when paused }, or null
//   g.sights    names of the stars recorded through the telescope
// Bench: e.st = { inv: samples that wait, j: { k: item, t: 0 to 1 } or null, c: samples finished, sum: data since the last message }
import { keyText } from './keys.js';
import * as THREE from 'three';
import { ITEMS, BUILDS, CRAFTS, PROC, STUDY, PROJECTS, DEPART, LAB } from './data.js';
import { SYS, MACH } from './machines.js';
import { UI, el, mmss } from './ui.js';
import { buildEquip } from './equip.js';
import { prop } from './props.js';
import { V3 } from './geo.js';
import { closeScope, scopeRate } from './telescope.js';
const damp = THREE.MathUtils.damp, cl = THREE.MathUtils.clamp, low = s => /^(CO₂|Sabatier)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
let G = null; // the running game, because machines know only their station

// --- data and projects
export const addData = (g, n) => { g.data += n; if (n > 0 && !g.doneG.data) g.goal('data'); };
const isData = k => !!ITEMS[k]?.data, benches = g => g.st.eqs.filter(e => e.type === 'research');
// What a project or a material opens: [icon, name, what it still needs].
const opens = (id, mat) => {
  const o = [], hit = b => mat ? b.need?.includes(id) : b.proj === id;
  for (const k in BUILDS) if (hit(BUILDS[k])) o.push([k, BUILDS[k].n, BUILDS[k]]);
  for (const c of CRAFTS) if (hit(c)) { const k = c.icon || c.tool || Object.keys(c.out)[0]; o.push([k, c.n || ITEMS[k].n, c]); }
  for (const m in PROC) for (const r of PROC[m]) if (hit(r)) { const k = Object.keys(r.out)[0]; o.push([k, ITEMS[k].n, r]); }
  return o;
};
const needs = (g, id) => [...(PROJECTS[id].study || []).map(k => [`Study ${low(ITEMS[k].n)}`, !!g.known[k]]), ...(PROJECTS[id].needs || []).map(k => [`Finish ${low(PROJECTS[k].n)}`, g.done(k)])];
// 'done', 'run', 'open', or 'lock'
export const stateOf = (g, id) => g.done(id) ? 'done' : g.project?.id === id ? 'run' : needs(g, id).every(n => n[1]) ? 'open' : 'lock';
export const canStart = (g, id) => !g.project && stateOf(g, id) === 'open' && g.data >= PROJECTS[id].data && g.hands.has(PROJECTS[id].cost);
export function startProject(g, id) { if (!canStart(g, id)) return false; const P = PROJECTS[id]; g.data -= P.data; g.hands.pay(P.cost); g.project = { id, t: 0 }; g.snd.play('scan'); return true; }
export function cancelProject(g) { const a = g.project; if (!a) return; g.project = null; g.data += PROJECTS[a.id].data; g.gain(PROJECTS[a.id].cost); g.snd.play('switch'); }
// Upgrades multiply station.mod. They are always worked out again from the full list, so a load can not apply one twice.
function applyMods(g) { const M = g.st.mod; for (const id in PROJECTS) for (const k in PROJECTS[id].mod) M[k] = 1; for (const id in g.projects) for (const k in PROJECTS[id]?.mod) M[k] *= PROJECTS[id].mod[k]; }
function finishProject(g) {
  const id = g.project.id, P = PROJECTS[id]; g.project = null; g.projects[id] = 1; applyMods(g); g.fresh = { id, t: g.time };
  g.note(P.n + ' finished', P.d, 'good'); g.snd.play('stamp'); g.snd.play('learn'); g.goal('project'); g.ui.dirty = 1;
  for (const e of benches(g)) if (e.run) e.flash = 1;
}
// Project speed now: the powered benches that do not work on a sample.
const speed = g => { const n = g.project && !g.project.hold ? benches(g).filter(e => e.run && e.hp > 0 && !e.st.j).length : 0; return n ? 1 + LAB.extra * (n - 1) : 0; };

// --- the bench
const span = k => isData(k) ? LAB.t[k] || 10 : LAB.study;
const waiting = s => { for (const k in s.inv) if (s.inv[k] > 0) return true; return false; }, queued = s => Object.values(s.inv).reduce((a, b) => a + b, 0);
const studied = (g, k) => !!g.known[k] || benches(g).some(e => e.st.inv[k] > 0); // or waits to be
function nextJob(e) {
  const s = e.st, ks = Object.keys(s.inv).filter(k => s.inv[k] > 0).sort((a, b) => isData(a) - isData(b)); // studies go first
  for (const k of ks) { if (isData(k) || STUDY.includes(k) && !G.known[k]) { s.j = { k, t: 0 }; G.st.sfx('scan', e.pos); return; } const n = s.inv[k]; s.inv[k] = 0; G.gain({ [k]: n }); }
}
function jobDone(S, e) {
  const s = e.st, k = s.j.k, n = isData(k) ? ITEMS[k].data : LAB.first; s.inv[k] = Math.max(0, (s.inv[k] || 0) - 1); if (!s.inv[k]) delete s.inv[k]; s.j = null; s.c++; e.flash = 1; S.sfx('stamp', e.pos);
  if (isData(k)) { s.sum += n; addData(G, n); if (!waiting(s)) { G.note(s.sum > n ? 'Samples decoded' : ITEMS[k].n + ' decoded', `${s.sum} more data. You have ${Math.floor(G.data)}.`, 'good'); s.sum = 0; } return; }
  G.known[k] = 1; G.fresh = { id: k, t: G.time }; S.sfx('learn', e.pos); const o = opens(k, 1).filter(q => !(q[2].need || []).some(m => !G.known[m]) && !(q[2].proj && !G.done(q[2].proj))).map(q => low(q[1]));
  G.note(ITEMS[k].n + ' studied', o.length ? `New designs: ${o.join(', ')}.` : 'It is part of several designs.', 'good'); addData(G, n); G.goal('research'); G.ui.dirty = 1;
}
// Puts samples from the inventory into the bench. Returns how many it took.
export function loadBench(g, e, k, all) {
  const I = g.pl.inv; let n = I[k] || 0; if (!n || !isData(k) && (studied(g, k) || !STUDY.includes(k))) return 0; n = all && isData(k) ? n : 1; I[k] -= n; e.st.inv[k] = (e.st.inv[k] || 0) + n; g.snd.play('load'); g.snd.item?.({ [k]: 1 }); g.ui.dirty = 1; return n;
}
const samples = g => ['recorder', 'core'].reduce((a, k) => a + (g.pl.inv[k] || 0), 0);
let tk = -1, nth = 0; // counts the benches within one station tick
MACH.research = {
  init(e) { e.st = { inv: {}, j: null, c: 0, sum: 0 }; },
  want: (S, e) => !!(e.st.j || waiting(e.st) || G?.project && !G.project.hold),
  run(S, e, dt) {
    if (S !== G?.st) return; const s = e.st; if (!s.j && waiting(s)) nextJob(e);
    if (s.j) { s.j.t += dt / span(s.j.k); if (s.j.t >= 1) jobDone(S, e); return; }
    const a = G.project; if (!a || a.hold) return; if (tk !== S.time) { tk = S.time; nth = 0; } a.t += dt * (nth++ ? LAB.extra : 1); if (a.t >= PROJECTS[a.id].t) finishProject(G);
  },
  use(g, e, r) {
    const s = e.st, a = g.project, n = samples(g), st = s.j ? `${isData(s.j.k) ? 'Decodes' : 'Studies'}: ${low(ITEMS[s.j.k].n)}, ${Math.round(s.j.t * 100)}%` : a && !a.hold ? `${PROJECTS[a.id].n}, ${Math.floor(a.t / PROJECTS[a.id].t * 100)}%` : `${Math.floor(g.data)} data`;
    return { s: e.hp <= 0 || !e.on || e.want && !e.run ? r.s : st + (a?.hold && !s.j ? `. ${PROJECTS[a.id].n} is paused` : ''), e: 'Open research', go: () => g.ui.open('research', e), f: !e.on ? 'Turn on' : n && e.hp > 0 ? `Load samples (${n})` : null, go2: !e.on ? r.tog : n && e.hp > 0 ? () => { for (const k of ['recorder', 'core']) loadBench(g, e, k, true); } : null };
  },
  // The sample turns in the light sheet. A project shows a small model that becomes solid from the bottom up.
  anim(S, e, dt, t, r) {
    const p = e.p, s = e.st, slot = p.slot || V3(0, -.24, .54); if (!e.lit && p.scan) { e.lit = 1; p.scan.traverse(o => { if (o.isMesh) o.material = SHEET; }); e.sy = slot.y; }
    const a = S === G?.st && G.project, pr = !s.j && a && !a.hold, id = s.j ? s.j.k + s.c : pr ? '*' + a.id : '';
    if (e.itemId !== id) { if (e.item) { e.ik = damp(e.ik, 0, 14, dt); if (e.ik < .04) { e.g.remove(e.item); dispose(e.item); e.item = null; } } if (!e.item) { e.itemId = id; e.ik = 0; if (id) { e.item = s.j ? sample(S, s.j.k) : model(e, a.id); e.item.position.copy(slot); e.g.add(e.item); } } } else if (e.item) e.ik = damp(e.ik, 1, 9, dt);
    e.flash = damp(e.flash || 0, 0, 4, dt); let y = -.24 + Math.sin(t * 2.2) * .11;
    if (e.item) { e.item.scale.setScalar(Math.max(e.ik, .001) * (1 + (e.flash > .02 ? Math.sin(e.flash * Math.PI) * .12 : 0))); e.item.position.y = slot.y + Math.sin(t * 1.1) * .006; const u = e.item.userData.u; if (u && a) { const f = cl(a.t / PROJECTS[a.id].t, 0, 1), h = e.item.userData.h; u.uP.value = f; u.uI.value = S.lamp; y = slot.y - h / 2 + h * f; } }
    if (p.scan) { e.sy = damp(e.sy, y, 10, dt); p.scan.position.y = e.sy; const k = (.92 + .08 * Math.sin(t * 31)) * r + e.flash * 1.5; p.scan.visible = k > .03; p.scan.scale.set(.4 + .6 * Math.min(k, 1) + e.flash * .5, 1 + e.flash * 4, .4 + .6 * Math.min(k, 1) + e.flash * .5); }
    if (e.flash > .9 && !e.fl && G) { e.fl = 1; G.fx.burst(V.copy(slot).applyMatrix4(e.g.matrix), 14, e.fwd, .5, 1.2, [1.2, 3.2, 5], 0, .004, .8, .02); } if (e.flash < .5) e.fl = 0;
  },
  screen(S, e, { x, W, H, T, bar, t, col }) {
    if (S !== G?.st) return; const s = e.st, a = G.project, { fg, dim, ok, am, bl, rd } = col; T('Research', 14, 24, 22, dim); T(Math.floor(G.data) + ' data', W - 14, 24, 24, fg, 'right', 700); x.fillStyle = '#24506a'; x.fillRect(14, 42, W - 28, 1.5);
    const big = (n, sub, f, c) => { const w = x.measureText(n).width; T(n, 14, 68, 26, fg, 'left', 700); T(Math.floor(f * 100) + '%', W - 14, 68, 30, c, 'right', 700); T(sub, 14, H - 32, 19, dim); bar(14, H - 14, W - 28, 6, f, c); return w; };
    if (!e.on) return T('Off', W / 2, H * .58, 40, dim, 'center', 700); if (e.want && !e.run) return T('No power', W / 2, H * .58, 40, rd, 'center', 700);
    if (s.j) { const f = Math.min(s.j.t, 1), D = isData(s.j.k), n = queued(s) - 1; big(ITEMS[s.j.k].n, n > 0 ? `${D ? 'Decode' : 'Study'}, ${n} more` : D ? 'Decode' : 'Study', f, D ? bl : am); // the spectrum appears from left to right
      const N = 48, q = s.j.k.charCodeAt(0) * 3 + s.c * 7; for (let i = 0; i < N; i++) { const v = Math.abs(Math.sin(i * .7 + q) * Math.sin(i * 1.9 - q)) ** 1.5, on = i / N < f; x.fillStyle = on ? D ? bl : am : '#17303f'; const h = on ? 4 + v * 66 : 3; x.fillRect(14 + i * (W - 28) / N, H - 50 - h, (W - 28) / N - 2.4, h); } return; }
    if (a) { const P = PROJECTS[a.id], f = Math.min(a.t / P.t, 1), v = speed(G); big(P.n, a.hold ? 'Paused' : v ? mmss((P.t - a.t) / v) + ' left' : 'Waiting', f, a.hold ? dim : ok); // a plot of the work done
      x.strokeStyle = '#17303f'; x.lineWidth = 1; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(14 + i * (W - 28) / 8, 92); x.lineTo(14 + i * (W - 28) / 8, H - 50); x.stroke(); } x.strokeStyle = a.hold ? dim : ok; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 60 * f; i++) { const u = i / 60, yy = H - 54 - (H - 154) * (u * u * (3 - 2 * u)) + Math.sin(i * 1.7) * Math.cos(i * .9) * 5 * (1 - u); i ? x.lineTo(14 + u * (W - 28), yy) : x.moveTo(14, yy); } x.stroke(); return; }
    T('Ready', W / 2, H * .50, 40, ok, 'center', 700); T('Load a sample or start a project', W / 2, H * .76, 20, dim, 'center');
  },
};
const V = V3(), dispose = o => { o.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); o.userData.mat?.dispose(); };
const SHEET = new THREE.MeshBasicMaterial({ color: new THREE.Color(.22, .75, 1.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const fit = (o, size) => { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V3()), d = b.getSize(V3()), k = size / Math.max(d.x, d.y, d.z, .01), g = new THREE.Group(); o.position.sub(c).multiplyScalar(k); o.scale.multiplyScalar(k); g.add(o); g.userData.h = d.y * k; return g; };
function sample(S, k) { const o = prop(k, S.mats.int); o.traverse(q => { q.castShadow = false; }); o.rotation.x = .25; return fit(o, .21); }
// The model for a project is the first thing it opens, or the machine that it makes better.
const SHOW = { heatpipe: 'radiator', cells: 'battery', light: 'hydro', survey: 'dish', keeping: 'nav' };
function model(e, id) {
  const k = opens(id).find(q => !/^(cell|decor|paint)$/.test(BUILDS[q[0]]?.kind))?.[0] || SHOW[id] || 'research', B = BUILDS[k], o = B ? buildEquip(k) : prop(k, G.mats.int), p = o.userData.p || {};
  if (p.leaves) { let y = 0, z = p.rot ? .92 : .3; p.leaves.forEach((q, i) => { const a = (i % 2 ? -1 : 1) * .12; q.position.set(0, y, z); q.rotation.x = a; y -= Math.sin(a) * .9; z += Math.cos(a) * .9; q.visible = i < 4; }); if (p.boom) p.boom.scale.z = 3; } p.plants?.forEach(q => q.scale.setScalar(.8)); if (p.fire) p.fire.visible = false; if (p.scr) { p.scr.t.dispose(); p.scr.m.removeFromParent(); p.scr.m.geometry.dispose(); }
  const u = { uInv: { value: new THREE.Matrix4().copy(e.g.matrix).invert() }, uP: { value: 0 }, uI: { value: 1 }, uY: { value: new THREE.Vector2() } }, m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'uniform mat4 uInv; varying vec3 n,v; varying float y; void main(){ vec4 p=modelMatrix*vec4(position,1.); y=(uInv*p).y; n=normalize(mat3(uInv)*mat3(modelMatrix)*normal); v=normalize(mat3(uInv)*(cameraPosition-p.xyz)); gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: 'uniform float uP,uI; uniform vec2 uY; varying vec3 n,v; varying float y; void main(){ float h=(y-uY.x)/uY.y; vec3 N=normalize(n); if(dot(N,v)<0.) N=-N; float L=.16+.5*max(N.y,0.)+.3*max(dot(N,normalize(vec3(.4,.3,.8))),0.); float s=step(h,uP), f=pow(1.-dot(N,normalize(v)),2.); vec3 c=mix(vec3(.07,.24,.40)*(.30+2.*f),vec3(.80,.78,.72)*L*L*1.5*(.15+.85*uI),s)+vec3(.2,.9,1.7)*exp(-abs(h-uP)*34.); gl_FragColor=vec4(c,s*.98); }' });
  o.traverse(q => { if (q.isInstancedMesh) q.visible = false; else if (q.isMesh) { q.material = m; q.castShadow = q.receiveShadow = false; } }); if (B?.kind === 'ext') o.rotation.x = -Math.PI / 2;
  const g = fit(o, .29); u.uY.value.set((e.p.slot || V3(0, -.24, 0)).y - g.userData.h / 2, g.userData.h); g.userData.u = u; g.userData.mat = m; return g;
}

SYS.push({
  id: 'research',
  reset(g, o) { // a save from before research has no data: give the data that its studies are worth
    G = g; closeScope(g, true); g.data = o?.data ?? LAB.first * Object.keys(g.known || {}).length; g.projects = {}; for (const k in o?.projects) if (PROJECTS[k]) g.projects[k] = 1; const a = o?.project; g.project = a && PROJECTS[a.id] && !g.projects[a.id] ? { id: a.id, t: +a.t || 0, ...(a.hold ? { hold: 1 } : {}) } : null; g.sights = [...new Set(o?.sights || [])]; g.fresh = null; applyMods(g); for (const e of benches(g)) e.st.inv ||= {}; },
  save: g => ({ data: +g.data.toFixed(3), projects: g.projects, project: g.project, sights: g.sights }),
});

// --- the page: a printed chart of the projects, the bench, and the details of one entry
const NW = 144, NH = 60, DX = 182, DY = 85, px = i => i * DX, py = i => i * DY, KP = Object.keys(PROJECTS);
// Lines between projects that are not neighbors: [first turn after the start, channel under this row, last turn before the end].
const ROUTE = { 'heatpipe>super': [12, 0, 26], 'composite>nuclear': [24, 0, 19], 'optics>survey': [12, 3, 18], 'dosimetry>trajectory': [8, 4, 10], 'survey>nuclear': [19] };
const wire = (a, b) => { const A = PROJECTS[a], B = PROJECTS[b], x = px(A.x) + NW, y = py(A.y) + NH / 2, X = px(B.x), Y = py(B.y) + NH / 2, r = ROUTE[a + '>' + b] || [19]; return y === Y && B.x - A.x === 1 ? `M${x} ${y}H${X}` : r.length > 1 ? `M${x} ${y}h${r[0]}V${py(r[1]) + NH + 12.5}H${X - r[2]}V${Y}H${X}` : `M${x} ${y}h${r[0]}V${Y}H${X}`; };
const TICK = '<svg class="tick" viewBox="0 0 16 16"><rect x="1" y="2.500" width="12" height="12" fill="none" stroke="#12181b" stroke-width="1.6"/><path d="M3.500 8.500l3.500 4 8-11" fill="none" stroke="#2f7650" stroke-width="2.600"/></svg>', BOX = TICK.replace(/<path[^>]*>/, ''), box = v => v ? TICK : BOX;
const leave = g => [['Nuclear engine', g.st.has('engine') > 0], ['Guidance', g.st.has('guidance') > 0], [`Sightings, ${Math.min(g.sights.length, DEPART.sights)} of ${DEPART.sights}`, g.sights.length >= DEPART.sights]];
const pct = f => (cl(f, 0, 1) * 100).toFixed(1) + '%', word = f => Math.floor(cl(f, 0, 1) * 100) + '%';
const newest = (g, id) => g.fresh?.id === id && g.time - g.fresh.t < 1.2 ? ' new' : '';
Object.assign(UI.prototype, {
  p_research() {
    const G = this.g, e = this.arg?.type === 'research' && G.st.eqs.includes(this.arg) ? this.arg : null; this.rs ||= G.project?.id || KP.find(k => canStart(G, k)) || KP.find(k => stateOf(G, k) === 'open') || KP[0];
    // Redraw only when something other than a number changed. This keeps the pointer, the scroll, and the selection.
    const why = this.benchWhy(e), sig = JSON.stringify([e?.id, why, e?.st.j?.k, e?.st.c, e?.st.inv, G.project?.id, G.project?.hold, !!speed(G), Object.keys(G.projects), Object.keys(G.known), G.pl.inv, KP.map(k => G.data >= PROJECTS[k].data), G.sights.length, leave(G).map(q => q[1]), STUDY.map(k => studied(G, k)), scopeRate(G) > 0, this.rs]);
    if (sig === this.rsig && this.rw?.isConnected) { this.liveResearch(e); return; } this.rsig = sig;
    const w = this.rw = el('div', 'rs'); w.innerHTML = `<div class="rtop"><div class="rdat"><h4>Research data</h4><b data-v="data"></b><span data-v="rate"></span></div><div class="rsam"><div><h4>Study</h4><div class="f">${STUDY.map(k => this.sampleBtn(k, e)).join('')}</div></div><div><h4>Decode</h4><div class="f">${['core', 'recorder'].map(k => this.sampleBtn(k, e)).join('')}</div></div></div><div class="rjob">${this.jobHtml(e, why)}</div></div><div class="chart"><div class="plot">${this.chartHtml()}</div></div><div class="rdet"></div>`;
    const c = this.box(e ? 'Research bench' : 'Designs', w, { tabs: !e }), pin = k => { this.rs = k; this.rh = null; this.draw(); }, bad = () => G.snd.play('no');
    w.querySelectorAll('[data-n]').forEach(b => { const k = b.dataset.n; b.onmouseenter = b.onfocus = () => { this.rh = k; this.showResearch(e); }; b.onmouseleave = b.onblur = () => { if (this.rh === k) { this.rh = null; this.showResearch(e); } }; b.onclick = ev => { if (b.dataset.s) { if (!e || !loadBench(G, e, k, ev.shiftKey)) bad(); } else G.snd.play('ui'); pin(k); }; });
    const on = (s, f) => { const b = w.querySelector(s); if (b) b.onclick = () => { f(); this.draw(); }; };
    on('.rjob .on', () => { e.on = true; G.snd.play('switch'); }); on('.rjob .back', () => { const s = e.st, o = {}; for (const k in s.inv) if (s.inv[k]) o[k] = s.inv[k]; s.inv = {}; s.j = null; G.gain(o); G.snd.play('switch'); });
    this.rh = null; this.showResearch(e); this.liveResearch(e); return c;
  },
  benchWhy(e) { return !e ? 'none' : e.hp <= 0 ? 'bad' : !e.on ? 'off' : (e.want && !e.run) ? 'power' : ''; },
  sampleBtn(k, e) {
    const G = this.g, D = isData(k), n = G.pl.inv[k] || 0, q = benches(G).reduce((a, b) => a + (b.st.inv[k] || 0), 0), kn = !D && G.known[k], can = e && n && !kn && !(!D && q);
    return `<button data-n="${k}" data-s="1" class="${kn ? 'kn' : can ? '' : 'off'}">${this.img(k)}${kn ? `<i class="stamp${newest(G, k)}">Studied</i>` : `<em>${n || ''}</em>`}<span>${ITEMS[k].n}</span></button>`; },
  jobHtml(e, why) {
    const G = this.g, a = G.project; if (why === 'none') return '<p>Use a research bench to study items, decode samples, and start projects.</p>'; if (why === 'bad') return '<h4>Bench</h4><p class="no">The bench is damaged. Repair it with the constructor.</p>'; if (why === 'off') return '<h4>Bench</h4><p class="no">The bench is off.</p><button class="alt sm on">Turn it on</button>';
    const s = e.st, n = queued(s), k = s.j?.k || Object.keys(s.inv).find(q => s.inv[q] > 0), no = why === 'power' ? '<p class="no">There is not enough power.</p>' : '';
    if (k) return `<h4>${isData(k) ? 'Decodes' : 'Studies'} ${low(ITEMS[k].n)}<span data-v="jp"></span></h4><i class="rr"><b data-v="jb"></b></i>${no || `<p>${n > 1 ? `${n - 1} more in the queue` : 'It uses up the item.'}</p>`}<button class="alt sm back">Take back</button>`;
    if (a) return `<h4>${PROJECTS[a.id].n}<span data-v="jp"></span></h4><i class="rr"><b data-v="jb"></b></i>${no || (a.hold ? '<p>The project is paused.</p>' : '<p data-v="jt"></p>')}`;
    return '<h4>The bench is ready</h4><p>Click a sample to load it, or start a project in the chart.</p>'; },
  chartHtml() {
    const G = this.g; let s = '', h = ''; for (const b of KP) for (const a of PROJECTS[b].needs || []) s += `<path d="${wire(a, b)}" class="${G.done(a) ? 'ok' : ''}" data-w="${a}>${b}"/>`; const cx = px(3) + NW / 2, y1 = py(1) + NH, y2 = py(2) + 6, y3 = py(3) + 48, y4 = py(4);
    s += `<path d="M${cx} ${y1}V${y2}" class="${G.done('nuclear') ? 'ok' : ''}"/><path d="M${cx} ${y4}V${y3}" class="${G.done('trajectory') ? 'ok' : ''}"/>`; for (const b of KP) if (PROJECTS[b].needs) { const X = px(PROJECTS[b].x), Y = py(PROJECTS[b].y) + NH / 2; s += `<path class="tip" d="M${X} ${Y}l-8-4.500v9z"/>`; } s += `<path class="tip" d="M${cx} ${y2}l-4.500-8h9z"/><path class="tip" d="M${cx} ${y3}l-4.500 8h9z"/>`;
    for (const id of KP) { const P = PROJECTS[id], st = stateOf(G, id), poor = G.data < P.data, a = G.project; h += `<button data-n="${id}" class="nd ${st}" style="left:${px(P.x)}px;top:${py(P.y)}px"><b>${P.n}</b>${st === 'done' ? `<i class="stamp${newest(G, id)}">Finished</i>` : st === 'run' ? `<i class="rr"><b data-v="nb"></b></i><span>${a.hold ? 'Paused' : speed(G) ? 'Running' : 'Waiting'}<em data-v="np"></em></span>` : `<span>${st === 'open' ? 'Available' : 'Locked'}<em class="${st === 'open' && poor ? 'no' : ''}">${P.data} data</em></span>`}</button>`; }
    h += `<button data-n="leave" class="nd end" style="left:${px(3)}px;top:${y2}px;height:${y3 - y2}px"><b>Departure</b>${leave(G).map(([n, v]) => `<span>${box(v)}${n}</span>`).join('')}</button>`;
    return `<svg viewBox="0 0 690 416" width="690" height="416">${s}</svg>${h}`; },
  // The details at the right: of the entry under the pointer, or of the selected one.
  showResearch(e) {
    const G = this.g, D = this.rw?.querySelector('.rdet'), k = this.rh || this.rs, I = G.pl.inv; if (!D) return; this.rw.querySelectorAll('[data-n]').forEach(b => { b.classList.toggle('sel', b.dataset.n === this.rs); b.classList.toggle('hov', b.dataset.n === k && k !== this.rs); }); this.rw.querySelectorAll('[data-w]').forEach(p => p.classList.toggle('hot', p.dataset.w.split('>').includes(k)));
    const icons = L => L.length ? `<div class="opn ${L.length > 2 ? 'many' : ''}">${L.map(([i, n]) => `<span>${this.img(i)}${n}</span>`).join('')}</div>` : '', row = (a, b, c = '') => `<tr><td>${a}</td><td class="${c}">${b}</td></tr>`;
    if (k === 'leave') { D.innerHTML = `<h3>Departure</h3><p>Fly the whole station away with the nuclear engine. The guidance computer lists all that it needs.</p>${icons([['engine', BUILDS.engine.n], ['guidance', BUILDS.guidance.n]])}<table>${leave(G).map(([n, v]) => row(box(v) + n, '')).join('')}</table><p>Take the star sightings through a telescope, on the dark side.</p>`; return; }
    if (!PROJECTS[k]) { const d = isData(k), n = I[k] || 0, L = d ? [] : opens(k, 1), kn = G.known[k]; D.innerHTML = `<h3>${ITEMS[k].n}</h3><p>${ITEMS[k].d}</p>${L.length ? `<h4>${kn ? 'You can use it in' : 'Study it for'}</h4>` + icons(L) : ''}<table>${row('You carry', n)}${kn ? '' : row(d ? 'Data for each one' : 'Data for the study', d ? ITEMS[k].data : LAB.first) + row('Bench time', mmss(span(k)))}</table>${kn ? '' : `<p>${!e ? 'Use a research bench to ' + (d ? 'decode' : 'study') + ' it.' : !d && studied(G, k) ? 'It waits in the bench.' : !n ? 'You have none.' : d ? keyText('Click to decode one. Shift-click to decode all.') : keyText('Click to study one. The study uses it up.')}</p>`}`; return; }
    const P = PROJECTS[k], st = stateOf(G, k), a = G.project; let foot = ''; if (st === 'done') foot = '<i class="stamp">Finished</i>'; else if (st === 'run') foot = `<i class="rr"><b data-v="db"></b></i><p data-v="dt"></p>${e ? `<div class="rowb"><button class="act hold">${a.hold ? 'Continue' : 'Pause'}</button><button class="alt stop">Cancel</button></div><p>If you cancel, you get everything back.</p>` : ''}`;
    else if (!e) foot = '<p>Use a research bench to start it.</p>'; else foot = `<button class="act go2" ${canStart(G, k) ? '' : 'disabled'}>Start</button>${a && st === 'open' ? `<p>${PROJECTS[a.id].n} is in work.</p>` : ''}`;
    D.innerHTML = `<h3>${P.n}</h3><p>${P.d}</p>${icons(opens(k))}<table>${st === 'done' ? '' : needs(G, k).map(([n, v]) => row(box(v) + n, '')).join('') + (st === 'run' ? '' : row('Data', `${Math.min(Math.floor(G.data), 9999)} of ${P.data}`, G.data < P.data ? 'no' : '') + Object.keys(P.cost).map(q => row(this.img(q) + ITEMS[q].n, `${I[q] || 0} of ${P.cost[q]}`, (I[q] || 0) < P.cost[q] ? 'no' : '')).join('') + row('Bench time', mmss(P.t)))}</table><div class="foot">${foot}</div>`;
    const on = (s, f) => { const b = D.querySelector(s); if (b) b.onclick = () => { f(); this.draw(); }; }; on('.go2', () => { this.rs = k; startProject(G, k); }); on('.hold', () => { if (a.hold) delete a.hold; else a.hold = 1; G.snd.play('switch'); }); on('.stop', () => cancelProject(G)); this.liveResearch(e);
  },
  // Numbers and rulers that move. They change in place.
  liveResearch(e) {
    const G = this.g, a = G.project, P = a && PROJECTS[a.id], f = a ? a.t / P.t : 0, v = speed(G), j = e?.st.j, left = a ? a.hold ? 'Paused' : v ? mmss((P.t - a.t) / v) + ' left' : 'It waits for a free bench with power.' : '', r = scopeRate(G), jf = j ? j.t : e && waiting(e.st) ? 0 : f;
    const o = { data: Math.floor(G.data), rate: r ? `${r.toFixed(1)} per minute` : G.done('optics') ? 'No telescope runs' : 'From samples', jp: word(jf), jt: left, np: word(f), dt: `${word(f)}. ${left}` }, b = { jb: jf, nb: f, db: f };
    this.rw.querySelectorAll('[data-v]').forEach(q => { const k = q.dataset.v; if (k in b) { const s = pct(b[k]); if (q.style.width !== s) q.style.width = s; } else { const s = String(o[k]); if (q.textContent !== s) q.textContent = s; } }); },
});
UI.live.add('research');
