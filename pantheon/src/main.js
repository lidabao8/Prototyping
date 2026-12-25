// Joins the simulation, the picture, and the player.
import { create, tick } from './sim.js';
import { View } from './view.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { use, POWER, owner } from './powers.js';
import { createBody, seedLife, bodyPos, suit } from './bodies.js';
import { nat } from './nations.js';
import { len, clamp, qrot, qinv, norm, mul, arc, dist, TAU } from './math.js';
import * as save from './save.js';

const query = new URLSearchParams(location.search), pr = save.prefs(), canvas = document.getElementById('view');
const G = { S: null, V: null, speed: 1, acc: 0, audio: new Audio(), pending: null };
const seed = () => +query.get('seed') || 1 + Math.floor(Math.random() * 99999);
const named = (S) => { S.star.name = ['Helia', 'Auron', 'Vesper', 'Solane', 'Iriath', 'Candor', 'Ember', 'Thessaly'][S.seed % 8]; S.name = S.star.name; return S; };
G.S = named(create(seed())); try { G.V = new View(canvas, { quality: query.has('q') ? +query.get('q') : pr.quality ?? 1, keep: query.has('keep') }); } catch (e) { document.getElementById('ui').innerHTML = '<div id="cover"><h1>Pantheon</h1><p>This game needs WebGL 2. Turn on hardware acceleration in your browser, and then load the page again.</p></div>'; throw e; }
const V = G.V; V.S = G.S; V.audio = G.audio; V.calm = pr.calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches; if (pr.sound === false) G.audio.on = false; const ui = G.ui = new UI(G); window.game = G;
G.set = (S) => { G.S = S; V.S = S; V.focus = 0; V.followId = 0; V.fx.lines = []; V.trail = {}; V.palN = -1; V.yearL = undefined; V.origin = null; ui.logSeen = -1; ui.wkey = ''; G.pending = null; ui.show(null); V.go(0); };
G.home = () => G.S.bodies.filter((b) => b.stats.pop > 0).sort((a, b) => b.stats.pop - a.stats.pop)[0] || G.S.bodies.find((b) => b.preset === 'temperate') || G.S.bodies[0];
G.begin = (k) => { G.audio.start(); const S = named(create(seed(), k === 'empty' ? { empty: true } : k === 'quiet' ? { people: 0 } : {})); G.set(S); ui.cover(false); G.speed = 1; ui.showSpeed(); if (k === 'empty') { ui.tab = 'sky'; ui.power = 'planet'; ui.dockUI(); ui.toast('Click a place in the system for your first planet'); } else { const h = G.home(); requestAnimationFrame(() => V.go(h.id)); if (k === 'quiet') { ui.tab = 'life'; ui.dockUI(); ui.toast('Choose a people, and then click dry land'); } } };
G.save = async (s) => { try { await save.put(s, G.S); if (s !== 'auto') { ui.toast(`Saved in slot ${s}`); ui.slots(); } } catch { ui.toast('The browser did not allow a save. Free some storage, or leave private mode'); } };
G.load = async (s) => { try { const S = await save.get(s); if (!S) return; G.audio.start(); G.set(S); ui.cover(false); const h = G.home(); if (h) requestAnimationFrame(() => V.go(h.id)); } catch { ui.toast('This save cannot be read'); } };
G.useStar = () => use(G.S, 'flare', { local: (b) => { const P = V.planets.get(b.id); return P ? [P.sun.x, P.sun.y, P.sun.z] : [1, 0, 0]; } });
setInterval(() => { if (!document.body.classList.contains('title') && !document.hidden && G.S.year > 1) G.save('auto'); }, 120000); addEventListener('visibilitychange', () => { if (document.hidden && !document.body.classList.contains('title') && G.S.year > 1) G.save('auto'); });

// pointer
const ptr = new Map(); let down = null, pinch = 0, mouse = { x: 0, y: 0, over: false };
const result = (r) => { if (typeof r === 'string') ui.toast(r); else if (r?.pick) { G.pending = { nid: r.pick }; ui.toast(`Now click the other nation`); } else if (r?.pickBody) { G.pending = { pid2: r.pickBody }; ui.toast('Now click the other world'); } else if (r?.done) G.pending = null; };
function cast(x, y, dt, first) {
  const S = G.S, id = ui.power, p = POWER[id]; if (!p) return;
  if (p.kind === 'system') { let q = V.plane(x, y); if (!q) return; const a = clamp(len(q), 34, 560); if (dist(q, [0, 0, 0]) > 640) return ui.toast('Too far from the star'); if (S.bodies.length >= 26) return ui.toast('The system is full. Remove a world first'); const b = createBody(S, { preset: 'temperate', a, ph: 0, inc: 0 }); b.ph = Math.atan2(q[2], q[0]) - S.year / (210 * Math.pow(a / 150, 1.5)) * TAU; suit(S, b, b.mean); seedLife(S, b, b.life); ui.power = null; ui.dockUI(); requestAnimationFrame(() => ui.editor(b.id, true)); return; }
  const h = V.pick(x, y) || (['world', 'two'].includes(p.kind) && V.nearestBody(x, y, 40) ? { b: V.nearestBody(x, y, 40), d: [0, 1, 0] } : null); if (!h) { if (first) ui.toast(p.kind === 'paint' ? 'Paint on a planet' : 'Click a planet'); return; } const b = h.b;
  if (first && V.focus !== b.id && p.kind !== 'world' && p.kind !== 'two') { V.go(b.id); return; }
  if (id === 'moon') { if (b.parent) return ui.toast('A moon cannot have a moon'); if (b.kind === 'rock') return ui.toast(`${b.name} is too small for a moon`); if (S.bodies.length >= 26) return ui.toast('The system is full. Remove a world first'); const n = S.bodies.filter((m) => m.parent === b.id).length; if (n >= 4) return ui.toast(`${b.name} has enough moons`); const m = createBody(S, { preset: 'barren', parent: b.id, a: b.R * 1.9 + 8 + n * (b.R * 0.4 + 7), R: clamp(b.R * 0.28, 1.8, 6) }); suit(S, m, m.mean); ui.power = null; ui.dockUI(); requestAnimationFrame(() => ui.editor(m.id, true)); return; }
  if (id === 'shape') { ui.power = null; ui.dockUI(); ui.editor(b.id); return; }
  const c = { b, d: h.d, dt, size: ui.size, ...(G.pending || {}), start: down?.start }; if (id === 'claim') c.nid = down?.nid; const r = use(S, id, c); if (first || r) result(r); b.touched = true; if (first) { G.audio.tick(); if (!r && p.kind !== 'paint' && b.id === V.focus) V.brushFlash = 0.3; }
}
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => { G.audio.start(); document.activeElement?.blur?.(); if (document.body.classList.contains('title')) return; canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); mouse = { x: e.clientX, y: e.clientY, over: true }; const h = V.pick(e.clientX, e.clientY), p = POWER[ui.power]; if (ptr.size === 2) { down = null; const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); return; }
  const paint = p && e.button === 0 && p.kind === 'paint' && h && V.focus === h.b.id; down = { x: e.clientX, y: e.clientY, moved: 0, button: e.button, paint, t: performance.now(), start: h?.b.N ? h.b.h[cellAt(h)] : 0, nid: h && owner(G.S, h.b, h.d)?.id }; if (paint) cast(e.clientX, e.clientY, 0.05, true); });
import { cellOf } from './math.js'; const cellAt = (h) => cellOf(h.b.N, h.d);
canvas.addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY, over: true }; const o = ptr.get(e.pointerId); if (!o) return; const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY; if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch > 0) V.zoom(pinch / d); pinch = d; V.turn(dx / 2, dy / 2); return; } if (!down) return; down.moved += Math.abs(dx) + Math.abs(dy); if (!down.paint && down.moved > 5) V.turn(dx, dy); });
const up = (e) => { ptr.delete(e.pointerId); if (!down) return; const d = down; down = null; if (e.type === 'pointercancel' || d.paint || d.moved > 6 || d.button !== 0) return; const x = e.clientX, y = e.clientY; if (ui.power) return cast(x, y, 0.05, true); look(x, y); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', () => { mouse.over = false; });
function look(x, y) {
  const S = G.S, sid = V.pickShip(x, y); if (sid) { ui.select({ k: 'ship', id: sid }); return; } const h = V.pick(x, y); if (h) { const b = h.b; if (V.focus !== b.id) { V.go(b.id); ui.select({ k: 'body', id: b.id }); return; } if (b.N) { for (const c of S.cities) if (c && c.pid === b.id && arc(c.d, h.d) < Math.min(0.45, (V.dist - b.R) * 0.05 + 0.12) / b.R) { ui.select({ k: 'city', id: c.id }); return; } const o = nat(S, b.own[cellAt(h)]); if (o && !o.dead) { ui.select({ k: 'nation', id: o.id }); return; } } ui.select({ k: 'body', id: b.id }); return; }
  const w = V.focus ? null : V.nearestBody(x, y, 28); if (w) { V.go(w.id); ui.select({ k: 'body', id: w.id }); return; } const s = V.screen([0, 0, 0]); if (!V.focus && Math.hypot(s.x - x, s.y - y) < 50) { ui.select({ k: 'star' }); return; } ui.show(null);
}
canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (document.body.classList.contains('title')) return; V.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 20 : 1), -160, 160) * 0.0014), e.clientX, e.clientY); }, { passive: false });
const keys = new Set(); addEventListener('keydown', (e) => { if (/INPUT|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; const k = e.key.toLowerCase(); keys.add(k); if (k === ' ') { e.preventDefault(); if (G.speed) { G.was = G.speed; G.speed = 0; } else G.speed = G.was || 1; ui.showSpeed(); } else if ('123'.includes(k)) { G.speed = [1, 3, 10][+k - 1]; ui.showSpeed(); } else if (k === 'escape') { if (ui.power) { ui.power = null; G.pending = null; ui.dockUI(); } else ui.show(null); } else if (k === '[' || k === ']') { ui.size = clamp(ui.size + (k === ']' ? 0.2 : -0.2), 0.3, 4); ui.dockUI(); } }); addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear()); addEventListener('resize', () => V.resize());

let last = performance.now(), slow = 0, n = 0; G.ms = 0;
function step(dt) {
  G.acc = Math.min(G.acc + dt * 10 * G.speed, 12); V.speed = G.speed; const t0 = performance.now(); while (G.acc >= 1) { tick(G.S); G.acc -= 1; if (performance.now() - t0 > 11) { G.acc = Math.min(G.acc, 1); break; } } G.ms += (performance.now() - t0 - G.ms) * 0.05; G.S.paused = G.speed === 0;
  const k = dt * 420; if (keys.size) V.turn(((keys.has('a') || keys.has('arrowleft')) - (keys.has('d') || keys.has('arrowright'))) * k, ((keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown'))) * k); if (keys.has('=') || keys.has('+')) V.zoom(1 - dt); if (keys.has('-')) V.zoom(1 + dt);
  if (down?.paint) cast(mouse.x, mouse.y, dt, false); const p = POWER[ui.power]; for (const P of V.planets.values()) if (P.u?.brush) P.u.brush.value.w = 0; if (p && mouse.over && ['paint', 'click', 'two'].includes(p.kind)) { const h = V.pick(mouse.x, mouse.y), P = h && V.planets.get(h.b.id); if (P?.u?.brush && h.b.id === V.focus) P.u.brush.value.set(...h.d, p.kind === 'paint' || ui.power === 'meteor' ? ui.size : 0.25); V.brushCol.value.set(p.tab === 'wrath' ? '#ff6a4a' : '#ffd27a'); }
  if (document.body.classList.contains('title')) V.yawT += dt * 0.03; V.hover = !V.focus && mouse.over ? V.nearestBody(mouse.x, mouse.y, 28)?.id : 0; canvas.style.cursor = p ? 'crosshair' : V.hover ? 'pointer' : ''; V.frame(G.S, dt, clamp(G.acc)); ui.drawLabels(); ui.update(V.time.value);
}
function loop(now) { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (query.has('manual')) return; step(Math.min(0.1, raw)); if (raw < 0.5 && V.quality > 0 && !document.hidden) { slow += raw > 0.034 ? 1 : -1; slow = Math.max(0, slow); if (slow > 150 && n < 3) { slow = 0; n++; V.scaleDown = (V.scaleDown || 1) * 0.8; V.resize(); } } }
G.step = step; G.sim = (n) => { for (let i = 0; i < n; i++) tick(G.S); G.S.fx.length = 0; }; V.S = G.S; if (query.has('skip')) { ui.cover(false); V.go(G.home().id); } else ui.cover(true); void bodyPos; void qrot; void qinv; void norm; void mul; requestAnimationFrame(loop);
