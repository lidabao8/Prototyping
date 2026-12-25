// The drawing over the picture. Heat is drawn in the colors of the heat image, and everything that is yours or a label is pale blue.
import { clamp, hyp, smooth, TAU, wrap } from '../sim/util.js';
import { WEAPONS } from '../sim/data.js';
import { seenRange } from '../sim/sensors.js';
import { keyName } from '../input.js';

const INK = '196,226,236';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
export class Hud {
  constructor(root, canvas, game, settings) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.g = game; this.set = settings; this.root = root;
    this.dom = el('div', 'hud'); root.append(this.dom);
    this.dom.innerHTML = `<div class="obj"><h2></h2><ol></ol></div><div class="seen"></div><div class="speech" aria-live="polite"></div>
      <div class="sys"><dl><div class="hull"><dt>Hull</dt><dd><i></i></dd><b></b></div><div class="gas"><dt>Cold gas</dt><dd><i></i></dd><b></b></div></dl><p class="cast"></p></div>
      <div class="rads"><button class="p" tabindex="-1"></button><button class="s" tabindex="-1"></button></div>
      <ul class="arms"></ul><div class="note"></div>
      <div class="therm"><div class="bar"></div><div class="lim"></div><div class="mark"><b></b></div></div><div class="edge"></div>`;
    const q = s => this.dom.querySelector(s);
    this.o = { name: q('.obj h2'), list: q('.obj ol'), seen: q('.seen'), speech: q('.speech'), hull: q('.hull'), gas: q('.gas'), cast: q('.cast'), rp: q('.rads .p'), rs: q('.rads .s'), arms: q('.arms'), note: q('.note'), bar: q('.bar'), lim: q('.lim'), mark: q('.mark'), therm: q('.therm'), edge: q('.edge') };
    this.cache = {}; this.speechT = 0; this.shown = 0; this.noteT = 0;
    this.resize();
  }
  resize() { const d = Math.min(devicePixelRatio || 1, 2); this.d = d; this.c.width = innerWidth * d; this.c.height = innerHeight * d; }
  put(k, node, html) { if (this.cache[k] !== html) { this.cache[k] = html; node.innerHTML = html; } }
  key(a) { return `<kbd>${keyName(this.g.in.code(a))}</kbd>`; }
  fill(t) { return t.replace(/\{(\w+)\}/g, (_, a) => a === 'fire' ? '<kbd>Left mouse</kbd>' : this.key(a)); }
  start(mission) { this.cache = {}; this.shown = 0; this.speechT = 0; this.o.speech.className = 'speech'; this.o.speech.innerHTML = ''; this.o.name.textContent = mission.name; this.o.note.textContent = ''; this.noteT = 0; this.trail = []; }
  show(on) { this.dom.classList.toggle('on', on); if (!on) this.x.clearRect(0, 0, this.c.width, this.c.height); }
  note(t, d = 2.6) { this.o.note.innerHTML = t; this.noteT = d; this.o.note.classList.add('on'); }

  frame(dt) {
    const g = this.g, run = g.run; if (!run) return; const p = run.player, w = run.world, x = this.x, O = this.o;
    x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
    this.panels(run, p, w, dt);
    if (!p.alive) return;
    const P = (a, b) => g.project(a, b), ex = g.acc, px = p.x + p.vx * ex, py = p.y + p.vy * ex, [sx, sy] = P(px, py), km = hyp(P(px + 1, py)[0] - sx, P(px + 1, py)[1] - sy);
    this.km = km; x.lineJoin = 'round'; x.font = `500 ${12 * this.set.text}px Archivo`; x.textBaseline = 'middle';
    if (run.state === 'play' && !run.flags.calm) {
      this.rings(x, sx, sy, km, px, py, P);
      if (this.set.signature) this.signature(x, p, px, py, P);
      this.path(x, p, w, P, sx, sy);
      this.objectives(x, run, p, P, km);
      this.contacts(x, run, p, w, P, km, ex);
      this.ship(x, p, sx, sy, km, dt);
      this.cursor(x, p, g);
    }
    if (hyp(p.x, p.y) > w.radius * 0.86) { x.strokeStyle = `rgba(${INK},.5)`; x.setLineDash([2, 10]); x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, q = P(Math.cos(a) * w.radius, Math.sin(a) * w.radius); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } x.stroke(); x.setLineDash([]); }
  }
  heatColor(t, a = 1) { const s = this.g.view.palette; t = clamp(t, 0, 1); let i = 1; while (i < 7 && t > s[i][0]) i++; const k = clamp((t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]), 0, 1), A = s[i - 1][1], B = s[i][1], m = sh => Math.round((A >> sh & 255) * (1 - k) + (B >> sh & 255) * k); return `rgba(${m(16)},${m(8)},${m(0)},${a})`; }

  rings(x, sx, sy, km, px, py, P) {
    const step = [2, 5, 10, 20, 50].find(s => s * km > 105) || 50;
    x.lineWidth = 1; x.fillStyle = `rgba(${INK},.42)`; x.textAlign = 'center';
    for (let i = 1; i <= 4; i++) { const r = step * i; if (r * km > Math.max(innerWidth, innerHeight)) break; x.strokeStyle = `rgba(${INK},${0.1 - i * 0.012})`; x.beginPath(); for (let k = 0; k <= 90; k++) { const a = k / 90 * TAU, q = P(px + Math.cos(a) * r, py + Math.sin(a) * r); k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } x.stroke(); const q = P(px, py + r); if (q[1] > 90) x.fillText(r + ' km', q[0], q[1] - 8); }
  }
  // How far away a cold standard sensor can detect you, in each direction.
  signature(x, p, px, py, P) {
    const N = 144, pts = []; let max = 0;
    for (let i = 0; i < N; i++) { const a = i / N * TAU; let r = seenRange(p, a); max = Math.max(max, r); r = Math.min(r, 170); pts.push(P(px + Math.cos(a) * r, py + Math.sin(a) * r)); pts[i].r = r; }
    x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath();
    x.fillStyle = this.heatColor(0.75, 0.022); x.fill(); x.lineWidth = 1.6;
    for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], h = clamp(Math.log2(a.r / 4) / 5, 0, 1); x.strokeStyle = this.heatColor(0.42 + h * 0.5, 0.55 + h * 0.4); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    this.sigMax = max;
  }
  path(x, p, w, P, sx, sy) {
    const v = hyp(p.vx, p.vy); if (v < 0.02) return;
    x.strokeStyle = `rgba(${INK},.5)`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(sx, sy);
    let a = p.x, b = p.y, vx = p.vx, vy = p.vy; const grav = w.wells.length, n = grav ? 90 : 10, h = grav ? 0.7 : 1;
    const dots = [];
    for (let i = 1; i <= n; i++) { if (grav) { const g = w.gravityAt(a, b); vx += g[0] * h; vy += g[1] * h; } a += vx * h; b += vy * h; const q = P(a, b); x.lineTo(q[0], q[1]); if (!grav && i % 5 === 0) dots.push(q); if (grav && w.wells.some(k => hyp(a - k.x, b - k.y) < 1.7)) { dots.push(q); break; } }
    x.stroke(); x.fillStyle = `rgba(${INK},.8)`; for (const q of dots) { x.beginPath(); x.arc(q[0], q[1], 2.2, 0, TAU); x.fill(); }
    for (const k of w.wells) { const q = P(k.x, k.y), r = this.km * 1.7; x.strokeStyle = `rgba(${INK},.35)`; x.setLineDash([3, 5]); x.beginPath(); x.arc(q[0], q[1], r, 0, TAU); x.stroke(); x.setLineDash([]); x.beginPath(); x.moveTo(q[0] - 5, q[1]); x.lineTo(q[0] + 5, q[1]); x.moveTo(q[0], q[1] - 5); x.lineTo(q[0], q[1] + 5); x.stroke(); x.textAlign = 'center'; x.fillStyle = `rgba(${INK},.6)`; x.fillText('tide', q[0], q[1] + r + 12); }
  }
  offscreen(q, m = 46) { return q[0] < m || q[1] < m || q[0] > innerWidth - m || q[1] > innerHeight - m - 30; }
  // Put a mark at the edge of the screen for something that is outside of it.
  arrow(x, q, sx, sy, color, text) {
    const m = 54, dx = q[0] - sx, dy = q[1] - sy, l = hyp(dx, dy) || 1, ux = dx / l, uy = dy / l;
    let t = 1e9; if (ux > 0) t = Math.min(t, (innerWidth - m - sx) / ux); if (ux < 0) t = Math.min(t, (m - sx) / ux); if (uy > 0) t = Math.min(t, (innerHeight - 196 - sy) / uy); if (uy < 0) t = Math.min(t, (m + 30 - sy) / uy);
    const ax = sx + ux * t, ay = sy + uy * t; x.fillStyle = color; x.beginPath(); x.moveTo(ax + ux * 11, ay + uy * 11); x.lineTo(ax - uy * 6, ay + ux * 6); x.lineTo(ax + uy * 6, ay - ux * 6); x.fill();
    x.textAlign = ux > 0.3 ? 'right' : ux < -0.3 ? 'left' : 'center'; x.fillText(text, ax - ux * 14, ay - uy * 16);
  }
  objectives(x, run, p, P, km) {
    const [sx, sy] = P(p.x, p.y);
    for (const o of run.objectives) {
      if (o.state !== 'open') continue; let tx = o.x, ty = o.y, r = o.r || 0;
      if (o.ship) { if (!o.ship.alive) continue; const k = p.tracks.get(o.ship.id); if (o.ship.team === 0 || o.always) { tx = o.ship.x; ty = o.ship.y; r = 0; } else if (k && k.q > 0.3) continue; else { o.cx ??= o.ship.x + (Math.random() - 0.5) * (o.area || 5); o.cy ??= o.ship.y + (Math.random() - 0.5) * (o.area || 5); if (run.world.t > (o.next ??= 22)) { o.next = run.world.t + 22; o.cx = o.ship.x + (Math.random() - 0.5) * (o.area || 5); o.cy = o.ship.y + (Math.random() - 0.5) * (o.area || 5); } tx = o.cx; ty = o.cy; r = o.area || 5; } }
      if (tx == null) continue;
      const q = P(tx, ty), d = hyp(tx - p.x, ty - p.y), col = `rgba(${INK},.85)`;
      if (this.offscreen(q)) { if (!(o.ship && (o.ship.team === 0 || p.tracks.get(o.ship.id)))) this.arrow(x, q, sx, sy, col, d.toFixed(0) + ' km'); continue; }
      x.strokeStyle = `rgba(${INK},.6)`; x.lineWidth = 1.3;
      if (r) { x.setLineDash([5, 7]); x.lineDashOffset = -run.world.t * 6; x.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * TAU, z = P(tx + Math.cos(a) * r, ty + Math.sin(a) * r); k ? x.lineTo(z[0], z[1]) : x.moveTo(z[0], z[1]); } x.stroke(); x.setLineDash([]); if (o.goal === 'goto' || o.goal === 'hold') { x.fillStyle = col; x.textAlign = 'center'; x.fillText(d.toFixed(1) + ' km', q[0], q[1]); } }
      else { const s = 20 + 0.6 * km; x.beginPath(); x.moveTo(q[0] - s, q[1] - s + 8); x.lineTo(q[0] - s, q[1] - s); x.lineTo(q[0] - s + 8, q[1] - s); x.moveTo(q[0] + s, q[1] + s - 8); x.lineTo(q[0] + s, q[1] + s); x.lineTo(q[0] + s - 8, q[1] + s); x.stroke(); }
    }
  }
  contacts(x, run, p, w, P, km, ex) {
    const [sx, sy] = P(p.x, p.y), warn = this.set.warnSeen && this.set.difficulty !== 'zero';
    for (const s of w.ships) if (s.alive && s.team === 0 && s !== p) { const q = P(s.x, s.y); if (this.offscreen(q)) this.arrow(x, q, sx, sy, `rgba(${INK},.8)`, s.name + ' ' + hyp(s.x - p.x, s.y - p.y).toFixed(0) + ' km'); else { x.fillStyle = `rgba(${INK},.8)`; x.textAlign = 'center'; const y = q[1] + 26 + km * 0.7; x.fillText(s.name, q[0], y); x.fillStyle = `rgba(${INK},.25)`; x.fillRect(q[0] - 22, y + 9, 44, 3); x.fillStyle = `rgba(${INK},.9)`; x.fillRect(q[0] - 22, y + 9, 44 * s.hp / s.hpMax, 3); } }
    let i = 0;
    for (const k of p.tracks.values()) {
      const s = k.ship; if (!s.alive) continue; const sure = smooth(0.7, 0.95, k.q), X = k.x + (s.x - k.x) * sure + k.vx * ex, Y = k.y + (s.y - k.y) * sure + k.vy * ex, q = P(X, Y), d = hyp(X - p.x, Y - p.y), hostile = this.heatColor(0.72, 0.95);
      const live = k.age < 1, known = k.q > 0.6 || k.named; if (k.q > 0.6) k.named = true; const a = clamp(1 - k.age / 26, 0.15, 1);
      if (this.offscreen(q)) { if (k.q > 0.05 || k.age < 12) this.arrow(x, q, sx, sy, this.heatColor(0.72, 0.9 * a), (known ? s.spec.name : 'Contact') + ' ' + d.toFixed(0) + ' km'); continue; }
      const er = Math.max(k.err * km, 0);
      if (k.q < 0.75 || !live) { x.strokeStyle = this.heatColor(0.6, 0.65 * a); x.lineWidth = 1.2; x.setLineDash(live ? [] : [3, 5]); x.beginPath(); x.arc(q[0], q[1], Math.max(14, er), 0, TAU); x.stroke(); x.setLineDash([]); }
      const R = 15 + 0.55 * km * this.g.zoomK;
      if (k.q >= 0.55 && live) { x.strokeStyle = hostile; x.lineWidth = 1.5; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.moveTo(q[0] + u * R, q[1] + v * (R - 7)); x.lineTo(q[0] + u * R, q[1] + v * R); x.lineTo(q[0] + u * (R - 7), q[1] + v * R); x.stroke(); }
        // speed relative to the field
        x.strokeStyle = this.heatColor(0.72, 0.5); const e = P(X + k.vx * 5, Y + k.vy * 5); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(e[0], e[1]); x.stroke(); }
      x.textAlign = 'left'; x.fillStyle = this.heatColor(0.78, a); const tx = q[0] + R + 7; x.font = `600 ${12.5 * this.set.text}px Archivo`; x.fillText(known ? s.name === s.spec.name ? s.spec.name : s.name : 'Contact', tx, q[1] - R + 6); x.font = `500 ${12 * this.set.text}px Archivo`; x.fillStyle = `rgba(${INK},${0.75 * a})`; x.fillText(d.toFixed(1) + ' km' + (live ? '' : ', lost'), tx, q[1] - R + 21);
      if (known && k.q > 0.6 && live && !s.ai?.passive && s.spec.weapons.length) { const t = s.tracks.get(p.id), sees = t && !t.decoy && t.age < 1 ? t.q : 0; const hot = s.T > s.spec.Tmax * 0.72 ? 'hot' : ''; const st = s.ai?.mode === 'cool' ? 'cooling' : warn ? sees > 0.45 ? 'sees you' : t && t.decoy ? 'fooled' : s.ai?.mode === 'search' || s.ai?.mode === 'attack' ? 'searching' : 'not aware' : ''; if (st) { x.fillStyle = sees > 0.45 && warn && st !== 'cooling' ? '#fff' : `rgba(${INK},.75)`; x.fillText(st + (hot && st !== 'cooling' ? ', hot' : ''), tx, q[1] - R + 36); } }
      if (known && k.q > 0.8) { x.fillStyle = this.heatColor(0.3, 0.7); x.fillRect(q[0] - R, q[1] + R + 6, 2 * R, 3); x.fillStyle = hostile; x.fillRect(q[0] - R, q[1] + R + 6, 2 * R * s.hp / s.hpMax, 3); }
      // where to aim
      const wp = WEAPONS[p.weaponId]; if (this.set.lead && wp && wp.kind === 'slug' && k.q > 0.45 && live && !k.ship.invulnerable && d < 24) { const l = w.leadPoint(p, X, Y, k.vx, k.vy, wp.speed); if (l && l.t < 7) { const e = P(l.x, l.y); x.strokeStyle = `rgba(${INK},.95)`; x.lineWidth = 1.6; x.beginPath(); x.moveTo(e[0], e[1] - 7); x.lineTo(e[0] + 7, e[1]); x.lineTo(e[0], e[1] + 7); x.lineTo(e[0] - 7, e[1]); x.closePath(); x.stroke(); x.strokeStyle = `rgba(${INK},.25)`; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(e[0], e[1]); x.stroke(); x.fillStyle = `rgba(${INK},.8)`; x.textAlign = 'center'; x.fillText(l.t.toFixed(1) + ' s', e[0], e[1] + 18); } }
    }
    for (const d of w.dartList) if (d.team !== p.team && d.awake) { const r = hyp(d.x - p.x, d.y - p.y); if (9000 * d.P / (r * r) < p.noise) continue; const q = P(d.x, d.y), on = d.target === p; const col = on ? '#fff' : `rgba(${INK},.7)`; if (this.offscreen(q)) this.arrow(x, q, sx, sy, col, 'Dart'); else { x.strokeStyle = col; x.lineWidth = 1.5; x.beginPath(); x.moveTo(q[0], q[1] - 12); x.lineTo(q[0] + 11, q[1] + 8); x.lineTo(q[0] - 11, q[1] + 8); x.closePath(); x.stroke(); x.fillStyle = col; x.textAlign = 'center'; x.fillText(on ? 'dart, on you' : 'dart', q[0], q[1] + 22); } }
  }
  ship(x, p, sx, sy, km, dt) {
    const R = Math.max(46, km * 0.95 * this.g.zoomK), hot = clamp((p.T - 300) / (p.spec.Tmax - 300), 0, 1.1), a0 = Math.PI * 0.75, a1 = Math.PI * 1.25;
    x.lineCap = 'butt'; x.lineWidth = 4; x.strokeStyle = `rgba(${INK},.14)`; x.beginPath(); x.arc(sx, sy, R, a0, a1); x.stroke();
    const n = 24; for (let i = 0; i < n * hot; i++) { x.strokeStyle = this.heatColor(0.28 + 0.62 * i / n, 0.95); x.beginPath(); x.arc(sx, sy, R, a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * Math.min(hot, (i + 1.1) / n)); x.stroke(); }
    const lim = p.T > p.spec.Tmax * 0.9; x.textAlign = 'right'; x.font = `600 ${13 * this.set.text}px Archivo`; x.fillStyle = lim && Math.sin(this.g.time * 14) > 0 ? '#fff' : hot < 0.25 ? `rgba(${INK},.9)` : this.heatColor(0.55 + 0.4 * hot); x.fillText(Math.round(p.T) + ' K', sx - R - 9, sy); x.font = `500 ${12 * this.set.text}px Archivo`;
    // heading and panels
    x.strokeStyle = `rgba(${INK},.8)`; x.lineWidth = 1.5; const c = Math.cos(p.a), s = -Math.sin(p.a); x.beginPath(); x.moveTo(sx + c * (R - 2), sy + s * (R - 2)); x.lineTo(sx + c * (R + 9), sy + s * (R + 9)); x.stroke();
    for (let i = 0; i < 2; i++) if (p.radOpen[i] > 0.05) { const m = p.radNormal(i), a = Math.atan2(-m[1], m[0]); x.lineWidth = 3; x.strokeStyle = this.heatColor(0.4 + 0.5 * clamp(p.radT[i] / 1500, 0, 1), p.radOpen[i]); x.beginPath(); x.arc(sx, sy, R + 7, a - 0.5, a + 0.5); x.stroke(); }
  }
  cursor(x, p, g) {
    const mx = g.in.mx, my = g.in.my, w = WEAPONS[p.weaponId]; x.strokeStyle = `rgba(${INK},.95)`; x.lineWidth = 1.5; const r = 9; x.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(mx + a * 4, my + b * 4); x.lineTo(mx + a * r, my + b * r); } x.stroke();
    if (w && w.cool) { const k = p.cool[p.weapon] / w.cool; if (k > 0) { x.lineWidth = 2.5; x.strokeStyle = this.heatColor(0.75); x.beginPath(); x.arc(mx, my, 14, -Math.PI / 2, -Math.PI / 2 + TAU * k); x.stroke(); } }
  }
  panels(run, p, w, dt) {
    const O = this.o, g = this.g;
    const same = new Map(); for (const o of run.objectives) if (o.state === 'open') same.set(o.text, (same.get(o.text) || 0) + 1);
    const once = new Set(); this.put('list', O.list, run.objectives.filter(o => (o.state !== 'done' || (!o._gone && !same.has(o.text))) && !(o.state === 'open' && once.has(o.text)) && once.add(o.text)).map(o => { if (o.state === 'done') { o._t = (o._t || 0) + dt; if (o._t > 3) o._gone = true; } let t = this.fill(o.text); if (o.state === 'open' && same.get(o.text) > 1) t += ` <b>\u00d7${same.get(o.text)}</b>`; if (o.clock != null) t += ` <b>${Math.floor(o.clock / 60)}:${String(Math.floor(o.clock % 60)).padStart(2, '0')}</b>`; else if (o.progress) t += ` <b>${Math.round(o.progress * 100)}%</b>`; if (o.warn > 0.05 && o.state === 'open') t += ` <b class="w">They notice something: ${Math.round(o.warn * 100)}%</b>`; if (o.far > 1 && o.state === 'open') t += ' <b class="w">Too far away</b>'; return `<li class="${o.state}${o.opt ? ' opt' : ''}">${t}</li>`; }).join(''));
    const q = run.seenNow, zero = !this.set.warnSeen || this.set.difficulty === 'zero'; const st = zero || run.flags.calm ? '' : q > 0.5 ? 'Seen' : q > 0.12 ? 'Someone suspects' : 'Dark'; this.put('seen', O.seen, st); const cl = 'seen ' + (q > 0.5 ? 'hot' : q > 0.12 ? 'mid' : ''); if (O.seen.className !== cl) O.seen.className = cl;
    // speech
    if (run.lines.length > this.shown) { const l = run.lines[this.shown]; if (this.speechT <= 0.4 || run.lines.length > this.shown + 1) { this.shown++; O.speech.innerHTML = ''; const b = el('b', '', l.who), s = el('span', '', this.fill(l.text)); O.speech.append(b, s); O.speech.className = 'speech on ' + (l.who === 'Vesper' || l.who === 'Lull' ? 'quiet' : ''); this.speechT = 2.6 + l.text.length * 0.056; } }
    if (this.speechT > 0) { this.speechT -= g.paused ? 0 : dt; if (this.speechT <= 0) O.speech.classList.remove('on'); }
    if (this.noteT > 0) { this.noteT -= dt; if (this.noteT <= 0) O.note.classList.remove('on'); }
    const hp = p.hp / p.hpMax; this.meter('hull', O.hull, hp, Math.ceil(hp * 100) + '%', hp < 0.35); this.meter('gas', O.gas, p.gas / Math.max(0.01, p.spec.gas), Math.round(p.gas * 1000) + ' m/s', false);
    this.put('cast', O.cast, `${this.key('cast')} Heat blocks <b>${p.blocks}</b>`);
    for (const [i, n, a, nm] of [[0, O.rp, 'port', 'Port radiator'], [1, O.rs, 'star', 'Starboard radiator']]) { const open = p.ctl.rad[i]; this.put('r' + i, n, `${this.key(a)} ${nm} <b>${open ? 'open' : 'folded'}</b>${p.radHp[i] < 0.99 ? ` <em>${Math.round(p.radHp[i] * 100)}%</em>` : ''}`); n.classList.toggle('open', open); }
    this.put('arms', O.arms, p.spec.weapons.map((id, i) => `<li class="${i === p.weapon ? 'on' : ''}">${this.key('w' + (i + 1))} ${WEAPONS[id].name}${id === 'dart' ? ` <b>${p.darts}</b>` : ''}</li>`).join('') + `<li class="tog ${g.gentle ? 'on' : ''}">${this.key('gentle')} ${g.gentle ? 'Quarter burn' : 'Full burn'}</li><li class="tog ${g.warp ? 'on' : ''}">${this.key('slow')} ${g.warp ? 'Slow thought, time \u00d73' : 'Slow thought'}</li>`);
    // the thermometer along the bottom edge
    const max = p.spec.Tmax * 1.06, k = clamp((p.T - 200) / (max - 200), 0, 1); if (this.cache.pal !== g.view.palette) { this.cache.pal = g.view.palette; O.bar.style.background = `linear-gradient(90deg, ${g.view.palette.slice(2).map((s, i) => `#${s[1].toString(16).padStart(6, '0')} ${Math.round(i / 5 * 94)}%`).join(', ')})`; }
    O.bar.style.clipPath = `inset(0 ${(100 - k * 100).toFixed(2)}% 0 0)`; O.lim.style.left = ((p.spec.Tmax - 200) / (max - 200) * 100) + '%'; O.mark.style.transform = `translateX(${(k * innerWidth).toFixed(1)}px)`; const over = p.T > p.spec.Tmax; this.put('mark', O.mark, `<b>${over ? 'Too hot: hull failing' : 'Heat sink ' + Math.round(p.T) + ' K'}</b>`); O.mark.classList.toggle('left', k > 0.8); O.therm.classList.toggle('over', p.T > p.spec.Tmax * 0.9);
    this.put('edge', O.edge, run.outside > 0 && run.state === 'play' ? `You are outside the field. Turn back within ${Math.ceil(40 - run.outside)} seconds.` : p.over > 0 ? `Your heat is destroying the hull. Open a radiator or cast a block.` : ''); }
  meter(k, n, f, txt, low) { const i = n.querySelector('i'); const w = Math.round(clamp(f, 0, 1) * 100); if (this.cache[k] !== w + txt) { this.cache[k] = w + txt; i.style.width = w + '%'; n.querySelector('b').textContent = txt; n.classList.toggle('low', low); } }
}
