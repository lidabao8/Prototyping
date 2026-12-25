// The workshop: draw on the model while the air moves past it, read the numbers, then fly.
import * as G from './gfx.js';
import { C, ctx, clamp, lerp, text, digits, num, box, panel, plate, para, lamp, rivets, section, path, screw } from './gfx.js';
import { Polar, AIR, Flight, bestGlide } from './flight.js';
import { KITS, jobAir } from './jobs.js';
import { World } from './world.js';
import { START, respace, crosses, inside, gap, span, toChord, reshape, bounds, area, plate as thinPlate, flap } from './shapes.js';
import { tight, toCode, fromCode } from './save.js';
import { bluffDrag, orient } from './solver.js';
const rad = Math.PI / 180, meanLine = x => { x = clamp(x, 0, 1); return x < .4 ? (.8 * x - x * x) / .16 : (.2 + .8 * x - x * x) / .36; };
const NAMES = { plank: 'Plank', curve: 'Bent plate', wing: 'Good all-round wing', even: 'Even wing', thick: 'Fat wing', fast: 'Thin, fast wing', laminar: 'Middle wing', reflex: 'Turned-up tail', tube: 'Round tube', drop: 'Teardrop', brick: 'Brick', egg: 'Egg' };
export const FREE = { speed: 30, size: 1.2, air: 'sea', real: false, re: 1000, kit: 'tern' };

export function startShape(job) {
  if (job.id === 'strut') return Array.from({ length: 80 }, (_, i) => { const t = 2 * Math.PI * i / 80; return [.3 + .172 * Math.cos(t), .172 * Math.sin(t)]; });
  if (job.id === 'drop') return START.egg().map(([x, y]) => [.2 + x * .6, y * .6]);
  return START[job.from]();
}
/** Everything a job checks on a bench, from the flight-scale numbers. */
export function bench(job, shape, alDeg) {
  const A = jobAir(job), q = .5 * A.rho * job.speed ** 2;
  if (job.kind === 'drop') { const o = orient(shape), b = bounds(shape); return { cd: bluffDrag(o, 0, A.rho * job.speed * job.size / A.mu), L: b.x1 - b.x0, h: b.y1 - b.y0 }; }
  const free = !!job.needs?.tube, b = bounds(shape), L = free ? b.x1 - b.x0 : 1, ym = (b.y0 + b.y1) / 2, s = free ? shape.map(([x, y]) => [(x - b.x0) / L, (y - ym) / L]) : shape;
  const P = new Polar(s, [A.rho * job.speed * job.size * L / A.mu]), c = P.get(alDeg * rad, 1e6, {});
  return { P, cd: c.cd * L, cl: c.cl * L, drag: q * job.size * L * c.cd, down: -q * job.size * L * c.cl, w: c.w };
}

export class Shop {
  constructor(app, job) {
    this.app = app; this.job = job; this.free = !job; this.S = app.save; this.t = 0; this.tool = 'pull'; this.brush = .16; this.mirror = false; this.zoom = 1; this.hist = []; this.redo = []; this.shelf = false; this.help = 0; this.note = ''; this.noteT = 0; this.arrows = true; this.over = null; this.swing = false;
    this.F = { ...FREE, ...(app.save.free || {}) }; const s = job ? app.save.shapes[job.id] : app.save.free?.shape; this.shape = s ? s.map(p => p.slice()) : job ? startShape(job) : START.wing(); this.body = job && (job.id === 'strut' || job.kind === 'drop');
    if (!this.body) this.shape = respace(toChord(this.shape)); this.al = job?.bench ? (app.save.set.al?.[job.id] ?? job.bench.al) : job?.kind === 'drop' ? 0 : 4; this.setup = job?.setup ? { cg: job.setup.cg[2], up: job.setup.up[2], v: job.setup.v[2], ...(app.save.setup || {}) } : null;
    this.alShown = this.al; app.tunnel.mode = app.save.set.view || 'smoke'; app.tunnel.tufts = false; app.tunnel.link.power(true); this.prev = null; this.evaluate(); this.snap(); app.audio.scene('shop'); if (!app.save.seen.shop && job) this.help = 1;
  }
  snap() { this.hist.push(this.shape.map(p => p.slice())); if (this.hist.length > 60) this.hist.shift(); this.redo = []; }
  get kit() { return this.job ? KITS[this.job.kit] : KITS[this.F.kit]; }
  /** air, speed and size on the bench right now */
  get cond() { const j = this.job; if (this.free) return { A: AIR[this.F.air], v: this.F.speed, size: this.F.size }; if (j.kit) return { A: jobAir(j), v: this.kit.V, size: this.kit.chord }; return { A: jobAir(j), v: j.speed, size: j.size }; }
  get re() { const c = this.cond; return c.A.rho * c.v * c.size / c.A.mu; }
  evaluate(quick) {
    const j = this.job; this.bad = null; this.checks = this.check(); if (this.checks.some(c => c.hard && !c.ok)) { this.ready = false; return; }
    try {
      if (this.body) { this.res = bench(j, this.shape, this.al); this.P = this.res.P || null; }
      else { const c = this.cond, k = this.kit, re = this.re; this.P = new Polar(this.shape, quick || !j?.kit && !this.free ? [re] : [re * .55, re, re * 2], 0, quick); if (j?.bench) { this.res = this.benchAt(); } else if (k && !quick) this.facts(); }
      this.ready = this.checks.every(c => c.ok); this.slipA = null;
    } catch (e) { this.ready = false; this.P = null; }
  }
  benchAt() { const j = this.job, A = jobAir(j), q = .5 * A.rho * j.speed ** 2 * j.size, c = this.P.get(this.al * rad, this.re, {}); return { cd: c.cd, cl: c.cl, drag: q * c.cd, down: -q * c.cl, w: c.w }; }
  facts() {
    const k = this.kit, A = this.cond.A, S = k.span * k.chord, W = (k.mass + (k.fuel || 0)) * A.g; if (k.tail === undefined) { this.fact = { need: W / (.5 * A.rho * k.V ** 2 * S), dart: true }; return; }
    const w = new World({ land: [[-9, 0], [9, 0]] }), f = new Flight({ kit: k, polars: [this.P], air: A, world: w, start: { x: 0, z: 99, v: k.V } }), b = bestGlide(f); this.fact = { vs: Math.sqrt(2 * W / (A.rho * S * this.P.clmax * .95)), glide: b.ratio, vg: b.V, need: W / (.5 * A.rho * k.V ** 2 * S) };
  }
  check() {
    const p = this.shape, n = this.job?.needs || {}, o = [], b = bounds(p), x = crosses(p) || Math.abs(area(p)) < .002; if (x) o.push({ ok: false, hard: true, text: 'The outline crosses itself' });
    if (!this.body) { let t = 0; for (let q = .1; q < .9; q += .05) { const [u, l] = span(p, q); t = Math.max(t, u - l); } this.t0 = t; o.push({ ok: t >= .028, text: 'At least 3 % thick' }); if (t > .9) o.push({ ok: false, hard: true, text: 'Too tall for the tunnel' }); }
    if (n.spar) { const [x0, x1, h] = n.spar, xm = (x0 + x1) / 2, [u, l] = span(p, xm), y = (u + l) / 2; this.spar = [x0, x1, y - h / 2, y + h / 2]; let ok = !x; for (let i = 0; i <= 8; i++) for (const e of [y - h / 2, y + h / 2]) if (!inside(p, lerp(x0, x1, i / 8), e)) ok = false; o.push({ ok, text: 'The main beam fits' }); }
    if (n.tube) { const [cx, r] = n.tube; let ok = !x && inside(p, cx, 0) && gap(p, cx, 0).d >= r - .002; o.push({ ok, text: 'The tube fits inside' }); }
    if (n.maxLen) o.push({ ok: b.x0 >= -.012 && b.x1 <= n.maxLen + .012, text: this.job.id === 'drop' ? 'Inside the frame' : 'Under 160 mm long' });
    if (n.maxH) { const m = (b.y0 + b.y1) / 2; o[o.length - 1].ok &&= b.y1 <= n.maxH / 2 + .012 && b.y0 >= -n.maxH / 2 - .012; }
    return o;
  }
  // ---- editing
  finish() {
    let p = this.shape; if (crosses(p)) { this.shape = this.hist.at(-1).map(q => q.slice()); this.say('That would fold the outline over itself, so it went back.'); this.evaluate(); return; }
    p = respace(p, 130); if (!this.body) p = toChord(p); this.shape = p; this.prev = this.lastP || null; this.snap(); this.evaluate(); this.lastP = this.P; this.keep();
  }
  keep() { const s = this.S; if (this.job) s.shapes[this.job.id] = tight(this.shape); else s.free = { ...this.F, shape: tight(this.shape) }; if (this.setup) s.setup = this.setup; if (this.job?.bench) (s.set.al ||= {})[this.job.id] = this.al; this.app.store(); }
  undo() { if (this.hist.length < 2) return; this.redo.push(this.hist.pop()); this.shape = this.hist.at(-1).map(p => p.slice()); this.evaluate(); this.keep(); }
  doRedo() { const s = this.redo.pop(); if (!s) return; this.hist.push(s); this.shape = s.map(p => p.slice()); this.evaluate(); this.keep(); }
  put(p, why) { this.prev = this.P; this.shape = this.body ? p : respace(toChord(p)); this.snap(); this.evaluate(); this.lastP = this.P; this.keep(); if (why) this.say(why); }
  say(s) { this.note = s; this.noteT = 5; }
  fromStroke(s) {
    let L = 0; for (let i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); if (s.length < 5 || L < .3) return this.say('Draw one long line or one closed loop.');
    const soft = q => { for (let k = 0; k < 3; k++) q = q.map((p, i) => i && i < q.length - 1 ? [(q[i - 1][0] + 2 * p[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * p[1] + q[i + 1][1]) / 4] : p); return q; };
    const a = s[0], b = s.at(-1), close = Math.hypot(a[0] - b[0], a[1] - b[1]) < .28 * L, A = Math.abs(area(s));
    if (!close || A < .012 * L * L) { // an open line becomes a thin plate along it
      let q = soft(s); if (q[0][0] > q.at(-1)[0]) q.reverse(); const t = this.body ? .05 : .04 * L, u = [], l = []; q.forEach((p, i) => { const m = q[Math.max(0, i - 1)], n = q[Math.min(q.length - 1, i + 1)], d = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, nx = -(n[1] - m[1]) / d, ny = (n[0] - m[0]) / d, e = t / 2 * Math.min(1, Math.sqrt((i + .6) / 2), (q.length - i) / (q.length * .22) + .12); u.push([p[0] + nx * e, p[1] + ny * e]); l.push([p[0] - nx * e, p[1] - ny * e]); }); const loop = [...u.reverse(), ...l]; if (crosses(loop)) return this.say('That line bends back on itself. Try a simpler one.'); return this.put(respace(loop), 'An open line becomes a thin plate.');
    }
    let q = soft([...s, a].slice(0, -1)); if (area(q) < 0) q.reverse(); q = respace(q, 130); if (crosses(q)) return this.say('The loop crosses itself. Try again in one smooth pass.'); this.put(q);
  }
  // ---- frame
  frame(dt) {
    const { app } = this, { ui, W, H, tunnel: T } = app, g = ctx(), j = this.job; this.t += dt; this.noteT -= dt; const V = this.V = { x: 16, y: 58, w: W - 388, h: H - 58 - 186 };
    g.fillStyle = C.paintLo; g.fillRect(0, 0, W, H); panel(0, 0, W, 46, 0); panel(8, 50, V.w + 16, V.h + 16, 6); panel(8, H - 122 - 48, V.w + 16, 162, 6); panel(W - 364, 50, 356, H - 58, 6);
    for (const [x, y] of [[17, 59], [V.w + 15, 59], [17, V.y + V.h - 1], [V.w + 15, V.y + V.h - 1]]) { /* screws sit under the glass edge */ }
    const modal = this.shelf || this.help; ui.block = !!modal; this.top(); this.air(dt); this.window(dt); this.desk(); this.side(); ui.block = false; if (this.shelf) this.shelfView(); if (this.help) this.helpView(); this.keys();
  }
  keys() {
    const u = this.app.ui; if (this.shelf || this.help) { if (u.pressed('Escape')) { this.shelf = false; this.help = 0; } return; } const mod = u.held('ControlLeft', 'ControlRight', 'MetaLeft', 'MetaRight');
    if (mod && u.pressed('KeyZ')) u.held('ShiftLeft', 'ShiftRight') ? this.doRedo() : this.undo(); else if (mod && u.pressed('KeyY')) this.doRedo(); else if (!mod) { if (u.pressed('KeyP')) this.tool = 'pull'; if (u.pressed('KeyS')) this.tool = 'smooth'; if (u.pressed('KeyD')) this.tool = 'draw'; if (u.pressed('KeyM')) this.mirror = !this.mirror; if (u.pressed('KeyT')) this.app.tunnel.tufts = !this.app.tunnel.tufts; if (u.pressed('KeyF') && this.ready) this.fly(); if (u.pressed('Escape')) this.app.go('jobs'); if (!u.kbd) { const st = u.held('ShiftLeft', 'ShiftRight') ? .5 : 1; if (u.pressed('ArrowUp')) this.setAl(this.al + st); if (u.pressed('ArrowDown')) this.setAl(this.al - st); } }
    if (u.pressed('Escape') && this.stroke) this.stroke = null;
  }
  get range() { return this.job?.bench ? this.job.bench.set || null : this.job?.kind === 'drop' ? null : [-12, 28]; }
  setAl(a) { const r = this.range; if (!r) return; this.al = clamp(a, r[0], r[1]); if (this.job?.bench && this.P) { this.res = this.benchAt(); this.keep(); } }
  top() {
    const { ui, W } = this.app, j = this.job; if (ui.button('back', j ? 'All jobs' : 'Menu', 12, 7, 92, 32)) { this.keep(); this.app.go(j ? 'jobs' : 'title'); }
    text(j ? j.name : 'Open tunnel', 120, 30, 21, { w: 700 }); const x = 132 + G.width(j ? j.name : 'Open tunnel', 21, 700); if (j) { rivets(x + 12, 23, this.S.marks[j.id]); if (j.kit) text(this.kit.name + ', ' + this.kit.what, x + 72, 29, 15.5, { c: C.soft }); }
    const r = W - 12; if (ui.button('set', 'Settings', r - 92, 7, 92, 32)) this.app.settings(); if (ui.button('how', 'How to', r - 184, 7, 84, 32)) this.help = 1;
    if (ui.button('redo', 'Redo', r - 256, 7, 64, 32, { off: !this.redo.length })) this.doRedo(); if (ui.button('undo', 'Undo', r - 328, 7, 64, 32, { off: this.hist.length < 2 })) this.undo();
  }
  air(dt) {
    const T = this.app.tunnel, k = 1 - Math.exp(-dt * 9), hard = this.checks.some(c => c.hard && !c.ok); if (this.swing) { this.sw = (this.sw || 0) + dt * 5; const r = this.range || [0, 0]; this.al = lerp(Math.max(-6, r[0]), Math.min(24, r[1]), (1 - Math.cos(this.sw * .22)) / 2); if (this.job?.bench && this.P) this.res = this.benchAt(); }
    if (!hard) { this.alShown += clamp((this.al - this.alShown) * k, -dt * 40, dt * 40); if (Math.abs(this.al - this.alShown) < .02) this.alShown = this.al; const a = this.alShown * rad, real = this.trueAir;
      if (this.body || real || !this.P) { T.set(this.shape, a, { slip: null, re: real ? this.windowRe : 3000, pivot: this.body ? .5 : .25, size: this.body ? .8 : 1, dt }); }
      else { const q = Math.round(this.alShown * 4) / 4; if (this.slipA !== q || this.slipP !== this.P) { this.slipA = q; this.slipP = this.P; this.slip = this.P.slip(q * rad, this.re); this.line = this.P.line; } T.set(this.line, a, { slip: this.slip, re: 4000, dt }); } }
    T.step(dt); const c = this.P && !this.body ? this.P.get(this.al * rad, this.re, {}) : null; this.now = c; this.app.audio.wind(.22 + .12 * Math.min(1, Math.abs(T.live.cl)), c ? clamp((.75 - c.w) * 1.6, 0, 1) : this.body ? .5 : 0, .5);
  }
  get trueAir() { return this.job?.small || this.free && this.F.real; }
  get windowRe() { return this.free ? this.F.re : Math.min(6000, this.re); }
  toShape(x, y) { const T = this.app.tunnel, cc = T.cc || T.c, a = T.al || 0, X = ((x - this.V.x - this.V.w / 2) / this.z + this.px - T.cx) / cc, Y = (-(y - this.V.y - this.V.h / 2) / this.z + this.py - T.cy) / cc, c = Math.cos(a), s = Math.sin(a); return [X * c - Y * s + (this.body ? .5 : .25), X * s + Y * c]; }
  toView(x, y) { const T = this.app.tunnel, cc = T.cc || T.c, a = T.al || 0, X = x - (this.body ? .5 : .25), c = Math.cos(a), s = Math.sin(a), q = T.cx + cc * (X * c + y * s), r = T.cy + cc * (-X * s + y * c); return [this.V.x + this.V.w / 2 + (q - this.px) * this.z, this.V.y + this.V.h / 2 - (r - this.py) * this.z]; }
  window(dt) {
    const { ui, tunnel: T } = this.app, V = this.V, g = ctx(), cc = T.cc || T.c; this.z = Math.min(V.w / (2.75 * cc), V.h / (1.62 * cc)) * this.zoom; this.px = T.cx + cc * (this.body ? .22 : .42) / Math.max(1, this.zoom * .8); this.py = T.cy;
    T.paint({ ...V, zoom: this.z, px: this.px, py: this.py }); g.save(); g.beginPath(); g.rect(V.x, V.y, V.w, V.h); g.clip();
    const over = ui.over(V.x, V.y, V.w, V.h) && !ui.over(V.x, V.y + V.h - 44, 420, 44) && !ui.over(V.x + V.w - 96, V.y + V.h - 44, 96, 44), m = this.toShape(ui.x, ui.y), edit = this.drag || this.stroke;
    // frame and hidden parts
    const n = this.job?.needs || {}; if (this.body) { const h = (n.maxH || .9) / 2, q = [[0, -h], [1, -h], [1, h], [0, h]].map(p => this.toView(...p)); path(q); g.setLineDash([8, 7]); g.strokeStyle = 'rgba(246,193,45,.55)'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); }
    T.model({ fill: C.red });
    if (this.drag || this.checks.some(c => c.hard && !c.ok)) { path(this.shape.map(p => this.toView(...p))); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
    if (this.spar && n.spar) { const [a, b, c, d] = this.spar, ok = this.checks.find(q => q.text.includes('beam'))?.ok; path([[a, c], [b, c], [b, d], [a, d]].map(p => this.toView(...p))); g.fillStyle = ok ? 'rgba(255,255,255,.2)' : 'rgba(246,193,45,.35)'; g.fill(); g.strokeStyle = ok ? 'rgba(255,255,255,.75)' : C.lift; g.lineWidth = ok ? 1.3 : 2.4; g.stroke(); }
    if (n.tube) { const [cx, r] = n.tube, q = this.toView(cx, 0), ok = this.checks.find(q => q.text.includes('tube'))?.ok; g.beginPath(); g.arc(q[0], q[1], r * cc * this.z, 0, 7); g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); g.strokeStyle = ok ? '#fff' : C.lift; g.lineWidth = 2; g.stroke(); }
    if (this.setup) { const y = span(this.shape, this.setup.cg), q = this.toView(this.setup.cg, (y[0] + y[1]) / 2); g.fillStyle = '#2b3330'; g.beginPath(); g.arc(q[0], q[1], 8, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.moveTo(q[0] - 8, q[1]); g.lineTo(q[0] + 8, q[1]); g.moveTo(q[0], q[1] - 8); g.lineTo(q[0], q[1] + 8); g.stroke(); }
    // forces
    if (this.arrows && !edit) { const o = this.toView(this.body ? .5 : .25, 0), s = Math.min(110, V.h * .24), l = T.live; arrow(o[0], o[1], 0, -clamp(l.cl, -2.2, 2.2) * s, C.lift, 'lift'); arrow(o[0], o[1], clamp(l.cd * (this.body ? 1 : 5), -1, 2.6) * s * .7, 0, C.drag, 'drag'); }
    // editing
    const off = !!this.shelf || !!this.help; if (!off) {
      if (over && ui.press && !this.drag && !this.stroke) { if (this.tool === 'draw') { this.stroke = [m]; } else if (this.tool === 'pull') { const q = gap(this.shape, m[0], m[1]); if (q.d < this.brush * 1.3 || inside(this.shape, ...m)) this.drag = { from: m, base: this.shape.map(p => p.slice()), al: T.al }; } else this.drag = { smooth: true }; }
      if (this.drag && ui.down) {
        const r = this.brush; if (this.drag.smooth) { const s = this.shape, N = s.length; for (let k = 0; k < 2; k++) this.shape = this.shape.map((p, i, a) => { let w = Math.exp(-(((p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2) / r / r) * 1.4); if (this.mirror) w = Math.max(w, Math.exp(-(((p[0] - m[0]) ** 2 + (p[1] + m[1]) ** 2) / r / r) * 1.4)); const u = a[(i + N - 1) % N], v = a[(i + 1) % N]; const keep = !this.body && p[0] > .985 ? .05 : 1; return [p[0] + ((u[0] + v[0]) / 2 - p[0]) * w * .7 * keep, p[1] + ((u[1] + v[1]) / 2 - p[1]) * w * .7 * keep]; }); }
        else { const f = this.drag.from, dx = m[0] - f[0], dy = m[1] - f[1]; this.shape = this.drag.base.map(([x, y]) => { const w = Math.exp(-(((x - f[0]) ** 2 + (y - f[1]) ** 2) / r / r) * 1.4), v = this.mirror ? Math.exp(-(((x - f[0]) ** 2 + (y + f[1]) ** 2) / r / r) * 1.4) : 0; return [clamp(x + dx * Math.max(w, v), -.25, 1.25), clamp(y + dy * w - dy * v, -.5, .5)]; }); }
        this.live = (this.live || 0) + dt; if (this.live > .09) { this.live = 0; if (!crosses(this.shape)) this.evaluate(true); }
      } else if (this.drag) { this.drag = null; this.finish(); }
      if (this.stroke) { const q = this.stroke.at(-1); if (ui.down) { if (Math.hypot(m[0] - q[0], m[1] - q[1]) > .012 && this.stroke.length < 900) this.stroke.push(m); } else { const s = this.stroke; this.stroke = null; this.fromStroke(s); } }
      if (this.stroke) { path(this.stroke.map(p => this.toView(...p)), false); g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
      if (over && !this.stroke) { if (ui.wheel) { if (this.tool !== 'draw') this.brush = clamp(this.brush * (ui.wheel > 0 ? 1 / 1.12 : 1.12), .05, .5); ui.wheel = 0; } ui.cursor = this.tool === 'draw' ? 'crosshair' : this.drag ? 'grabbing' : 'grab'; if (this.tool !== 'draw') { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.3; g.beginPath(); g.arc(ui.x, ui.y, this.brush * cc * this.z, 0, 7); g.stroke(); } }
    }
    // the readout on the glass
    const l = T.live; box(V.x + 10, V.y + 10, 204, 58, 4, 'rgba(6,18,23,.66)', 'rgba(190,232,228,.25)'); text(this.trueAir ? 'Measured, Re ' + num(this.windowRe) : 'Measured in the window', V.x + 20, V.y + 28, 13, { c: '#a9cfca' }); text('Lift', V.x + 20, V.y + 54, 15, { c: C.lift, w: 600 }); digits(num(l.cl, 2), V.x + 104, V.y + 55, 19, { a: 'right', c: '#fff' }); text('Drag', V.x + 118, V.y + 54, 15, { c: C.drag, w: 600 }); digits(num(l.cd, 2), V.x + 205, V.y + 55, 19, { a: 'right', c: '#fff' });
    if (this.now && this.now.w < .72 && !this.body) { const w = 152, x = V.x + V.w - w - 10; box(x, V.y + 10, w, 30, 4, this.now.w < .5 ? C.red : '#b77a10'); text(this.now.w < .5 ? 'Stalled' : 'Letting go', x + w / 2, V.y + 31, 16, { a: 'center', w: 700, c: '#fff' }); }
    if (this.noteT > 0) { const w = Math.min(V.w - 40, G.width(this.note, 16, 600) + 32); g.globalAlpha = clamp(this.noteT, 0, 1); box(V.x + V.w / 2 - w / 2, V.y + 16, w, 34, 5, '#f4f7f1', C.deep); text(this.note, V.x + V.w / 2, V.y + 39, 16, { a: 'center', w: 600 }); g.globalAlpha = 1; }
    if (this.job?.kind === 'drop') box(V.x + V.w / 2 - 285, V.y + V.h - 75, 570, 28, 4, 'rgba(6,18,23,.7)'), text('Lying on its side: the wind here is the air that rushes up past the falling crate.', V.x + V.w / 2, V.y + V.h - 56, 14.5, { a: 'center', c: '#a9cfca' });
    g.restore();
    T.mode = ui.tabs('view', [['smoke', 'Smoke'], ['pressure', 'Pressure'], ['speed', 'Speed'], ['spin', 'Spin']], T.mode, V.x + 10, V.y + V.h - 40, 292, 30, { size: 14 }); if (T.mode !== this.S.set.view) { this.S.set.view = T.mode; }
    if (ui.button('tuft', 'Threads', V.x + 312, V.y + V.h - 40, 84, 30, { on: T.tufts, size: 14, tip: 'Tie wool threads to the model. Where they lie flat, the air holds on. Where they flutter, it has let go.' })) T.tufts = !T.tufts;
    if (ui.button('zin', '+', V.x + V.w - 46, V.y + V.h - 40, 36, 30)) this.zoom = Math.min(2.4, this.zoom * 1.25); if (ui.button('zout', '−', V.x + V.w - 88, V.y + V.h - 40, 36, 30)) this.zoom = Math.max(.62, this.zoom / 1.25);
    g.strokeStyle = 'rgba(21,36,31,.85)'; g.lineWidth = 3; g.strokeRect(V.x - 1.5, V.y - 1.5, V.w + 3, V.h + 3); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(V.x - 3.5, V.y - 3.5, V.w + 7, V.h + 7);
  }
  slide(id, label, v, lo, hi, x, y, w, fmt, make, tip) {
    const { ui } = this.app; text(label, x, y, 15, { w: 600 }); digits(fmt(v), x + w, y, 15, { a: 'right', w: 600 }); const o = {}; const s0 = ui.active === 'sl' + id; if (!s0 || !this.base || this.baseId !== id) { this.base = null; }
    const r = ui.slider('sl' + id, v, lo, hi, x, y + 18, w); if (tip && ui.over(x, y - 14, w, 16)) ui.tip = tip; if (r !== v) { const base = this.sbase && this.sbase.id === id ? this.sbase : (this.sbase = { id, p: this.shape.map(p => p.slice()), v }); this.shape = make(base.p, r, base.v); this.sdirty = true; this.live = (this.live || 0) + 1 / 60; if (this.live > .08) { this.live = 0; if (!crosses(this.shape)) this.evaluate(true); } }
    if (this.sdirty && this.sbase?.id === id && !(ui.active === 'sl' + id && ui.down)) { this.sdirty = false; this.sbase = null; this.finish(); }
  }
  desk() {
    const { ui, H } = this.app, V = this.V, x = 24, y = H - 158, w = V.w; const t = this.tool; let q = x;
    this.tool = ui.tabs('tool', [['pull', 'Pull'], ['smooth', 'Smooth'], ['draw', 'Draw new']], this.tool, x, y, 270, 34); const y2 = y + 52; if (ui.button('mir', 'Mirror', x, y2, 74, 34, { on: this.mirror, tip: 'Change the top and the bottom together.' })) this.mirror = !this.mirror; if (ui.button('flip', 'Flip', x + 80, y2, 52, 34)) this.put(this.shape.map(([a, b]) => [a, -b]).reverse()); if (ui.button('shelf', 'Shelf', x + 138, y2, 62, 34, { tip: 'Ready-made shapes and the ones you saved.' })) this.shelf = true;
    text(this.tool === 'pull' ? 'Drag the red edge. The wheel changes the grip size.' : this.tool === 'smooth' ? 'Rub over bumps to even them out.' : 'Draw one loop, or one line for a thin plate.', x, y + 114, 14, { c: C.soft }); if (ui.button('reset', 'Reset', x + 206, y2, 64, 34) && this.job) this.put(startShape(this.job), 'Back to the first shape. Undo brings yours back.'); 
    q = x + 300; const sw = Math.min(190, (w - 300 - 210) / 2 - 24);
    if (!this.body) { const th = this.t0 || .1, S = this.P?.sec, cam = S ? S.camber : 0, pc = v => num(v * 100, 1) + ' %';
      const nose = this.noseV ?? 1; this.slide('th', 'Thick', th, .03, .3, q, y + 12, sw, pc, (p, r, b) => reshape(p, { thick: r / b }), 'The tallest part of the wing, in parts of its length. Thick wings stall later, up to a point, and hold a beam. They drag more.'); this.slide('cam', 'Bend', cam, -.1, .1, q, y + 66, sw, pc, (p, r, b) => p.map(([a, c]) => [a, c + (r - b) * meanLine(a)]), 'How far the middle line curves up. More bend gives more lift at the same angle, and more drag at speed.');
      const q2 = q + sw + 40, [n1, n2] = span(this.shape, .02), nr = (n1 - n2) / Math.max(.02, th), tail = this.tailLine(); this.slide('nos', 'Nose', nr, .12, .75, q2, y + 12, sw, v => num(v * 100) + ' %', (p, r, b) => reshape(p, { round: clamp(1 + (r / b - 1) * 1.33, .15, 4) }), 'A round nose holds the air at steep angles. A sharp one lets go early.'); this.slide('tai', 'Tail', tail, -14, 14, q2, y + 66, sw, v => (Math.abs(v) < .5 ? '0°' : num(Math.abs(v)) + '° ' + (v > 0 ? 'up' : 'down')), (p, r, b) => p.map(([a, c]) => { const e = clamp((a - .72) / .28, 0, 1); return [a, c + Math.tan((r - b) * rad) * .28 * e * e * .75]; }), 'Bend the last quarter up or down.'); }
    else { text('Tip', q, y + 12, 15, { w: 700 }); para(this.job.id === 'strut' ? 'Watch the wake: the slower and wider the air behind the tube, the more it costs. Keep the tube inside and stay inside the yellow frame.' : 'The yellow frame is the biggest shape that fits in the plane. Anything inside it is allowed, even a box.', q, y + 34, sw * 2 + 30, 15.5, { c: C.soft }); }
    // angle
    const r = this.range, ax = x + w - 196; if (r) { text(this.job?.bench ? 'Set angle' : 'Angle', ax, y + 12, 15, { w: 600 }); digits(num(this.al, 1) + '°', ax + 180, y + 14, 22, { a: 'right', w: 700 }); const st = this.P ? this.P.stall / rad : 90; const v = ui.slider('al', this.al, r[0], r[1], ax, y + 36, 180, { step: .5, zone: this.P ? [[st, r[1], 'rgba(216,64,42,.8)']] : [] }); if (v !== this.al) { this.setAl(v); this.swing = false; } if (ui.button('sweep', this.swing ? 'Stop' : 'Sweep', ax, y + 58, 84, 30, { on: this.swing, size: 14.5, tip: 'Tilt the model slowly from low to high and back.' })) { this.swing = !this.swing; this.sw = Math.acos(clamp(1 - 2 * (this.al - Math.max(-6, r[0])) / (Math.min(24, r[1]) - Math.max(-6, r[0])), -1, 1)) / .22; } if (ui.button('best', 'Best glide', ax + 92, y + 58, 88, 30, { size: 14.5, off: !this.P, tip: 'Go to the angle with the most lift for its drag.' })) { let b = 0, k = 0; for (let a = -4; a < 20; a += .5) { const c = this.P.get(a * rad, this.re, {}); if (c.cl / c.cd > b) { b = c.cl / c.cd; k = a; } } this.setAl(k); this.swing = false; } text('Up and Down keys turn it too', ax, y + 108, 13.5, { c: C.soft }); }
    if (this.free) return this.freeDesk(ax, y);
  }
  tailLine() { const [a, b] = span(this.shape, .8), [c, d] = span(this.shape, .985); return Math.atan2((c + d - a - b) / 2, .185) / rad; }
  freeDesk() { }
  side() {
    const { ui, W, H } = this.app, x = W - 352, w = 332, j = this.job; let y = 62; const g = ctx();
    if (j) { plate(x, y, w, 0 + this.briefH()); let yy = para(j.brief, x + 14, y + 26, w - 28, 15.5, { lh: 21 }) + 6; j.marks.forEach((m, i) => { const on = this.S.marks[j.id]?.[i]; g.beginPath(); g.arc(x + 21, yy - 5, 5.5, 0, 7); g.fillStyle = on ? C.red : 'rgba(21,36,31,.12)'; g.fill(); g.strokeStyle = on ? C.redLo : 'rgba(21,36,31,.45)'; g.lineWidth = 1.2; g.stroke(); text(m.text, x + 36, yy, 15, { w: i ? 500 : 700 }); yy += 22; }); y += this.briefH() + 10; }
    else y = this.freePanel(x, y, w);
    y = this.numbers(x, y, w); const bh = this.setup ? 0 : 0; const btn = H - 70; const ch = this.checks.length; let cy = btn - 12 - ch * 24; if (this.setup) cy -= 96;
    const ph = cy - y - 22; if (ph > 90 && this.P) this.chart(x, y, w, Math.min(ph, 250)); cy = btn - 8 - ch * 24 - (this.setup ? 96 : 0); if (this.setup) { this.throwSet(x, cy + 6, w); cy += 96; }
    this.checks.forEach((c, i) => { lamp(x + 10, cy + 10 + i * 24, c.ok, c.ok ? C.ok : C.bad); if (!c.ok) lamp(x + 10, cy + 10 + i * 24, true, C.bad); text(c.text, x + 26, cy + 15 + i * 24, 15, { w: c.ok ? 500 : 700 }); });
    const lab = !j ? 'Fly it' : j.kind === 'bench' ? 'Sign it off' : j.kind === 'drop' ? 'Load the plane' : j.kind === 'throw' ? 'Throw it' : 'Fly it'; if (ui.button('fly', lab, x, btn, j ? w : w, 48, { red: true, big: true, off: !this.ready })) this.fly();
  }
  briefH() { if (this._bh) return this._bh; const n = G.wrap(this.job.brief, 332 - 28, 15.5).length; return (this._bh = n * 21 + 76 + 18); }
  numbers(x, y, w) {
    const j = this.job, g = ctx(); if (this.body || j?.bench) {
      const r = this.res || {}; const h = 66; plate(x, y, w, h); if (j.kind === 'drop') { const A = jobAir(j), v = r.cd ? Math.sqrt(2 * j.drop.mass * A.g / (A.rho * r.cd * j.size * j.drop.width)) : 0; text('It will fall at', x + 14, y + 25, 15, { c: C.soft }); digits(num(v, 1) + ' m/s', x + 14, y + 53, 25, { w: 700 }); text('Drag number', x + w - 14, y + 25, 15, { c: C.soft, a: 'right' }); digits(num(r.cd / (r.h || 1), 2), x + w - 14, y + 53, 25, { w: 700, a: 'right' }); }
      else if (j.bench.show === 'down') { text('Push down', x + 14, y + 25, 15, { c: C.soft }); digits(num(r.down || 0) + ' N', x + 14, y + 53, 25, { w: 700 }); text('Drag', x + w - 14, y + 25, 15, { c: C.soft, a: 'right' }); digits(num(r.drag || 0, 1) + ' N', x + w - 14, y + 53, 25, { w: 700, a: 'right' }); }
      else { text('Drag for each meter', x + 14, y + 25, 15, { c: C.soft }); digits(num(r.drag || 0, 1) + ' N', x + 14, y + 53, 25, { w: 700 }); text('Bare tube: 95 N', x + w - 14, y + 51, 15, { c: C.soft, a: 'right' }); }
      return y + h + 10; }
    const c = this.now || { cl: 0, cd: 1 }, h = 62; plate(x, y, w, h); const col = [[x + 14, 'Lift', num(c.cl, 2)], [x + 14 + w * .32, 'Drag', num(c.cd, 3)], [x + 14 + w * .66, 'Lift / drag', num(c.cl / c.cd, 0)]]; for (const [a, l, v] of col) { text(l, a, y + 23, 14.5, { c: C.soft }); digits(v, a, y + 50, 24, { w: 700 }); } y += h + 10;
    const f = this.fact; if (f && !f.dart && !this.free) { const k = [['Stalls at', num(f.vs, this.kit.V < 10 ? 1 : 0) + ' m/s'], ['Best glide', '1 : ' + num(f.glide, 0)], ['Cruise needs', num(f.need, 2)]]; k.forEach(([l, v], i) => { const a = x + 2 + i * w * .345; text(l, a, y + 12, 14, { c: C.deep }); digits(v, a, y + 34, 18, { w: 700 }); }); y += 46; } return y; }
  chart(x, y, w, h) {
    const g = ctx(), P = this.P, re = this.re, ui = this.app.ui, L = x + 34, R = x + w - 8, T = y + 24, B = y + h - 22; box(x, y, w, h, 3, '#f2f5ee', 'rgba(47,74,64,.5)'); const a0 = -10, a1 = 26, X = a => lerp(L, R, (a - a0) / (a1 - a0)); let hi = 2, lo = -.8; if (P.clmax > 1.9) hi = 2.6; const Y = c => lerp(B, T, (c - lo) / (hi - lo));
    g.strokeStyle = 'rgba(47,74,64,.16)'; g.lineWidth = 1; g.beginPath(); for (let a = -10; a <= 25; a += 5) { g.moveTo(X(a), T); g.lineTo(X(a), B); } for (let c = -.5; c <= hi; c += .5) { g.moveTo(L, Y(c)); g.lineTo(R, Y(c)); } g.stroke(); g.strokeStyle = 'rgba(21,36,31,.6)'; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(R, Y(0)); g.stroke(); for (let a = -10; a <= 25; a += 10) text(num(a) + '°', X(a), B + 15, 12.5, { a: 'center', c: C.soft }); for (let c = 0; c <= hi; c += 1) text(num(c), L - 7, Y(c) + 4, 12.5, { a: 'right', c: C.soft }); text('Lift at each angle', x + 10, y + 17, 13.5, { w: 600 });
    text('drag', R - 4, y + 17, 13.5, { a: 'right', w: 600, c: '#c2541f' }); g.save(); g.beginPath(); g.rect(L, T - 3, R - L, B - T + 6); g.clip(); const curve = (P, k, col, lw, m = 1) => { g.beginPath(); for (let a = a0; a <= a1; a += .5) { const c = P.get(a * rad, re, {}), v = k === 'cd' ? c.cd * 10 * m : c[k]; a === a0 ? g.moveTo(X(a), Y(v)) : g.lineTo(X(a), Y(v)); } g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
    if (this.prev && this.prev !== P) curve(this.prev, 'cl', 'rgba(21,36,31,.28)', 2); if (this.fact && !this.job?.bench) { const n = this.fact.need; if (n < hi) { g.setLineDash([5, 4]); g.strokeStyle = 'rgba(31,111,125,.9)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(L, Y(n)); g.lineTo(R, Y(n)); g.stroke(); g.setLineDash([]); text('cruise', R - 4, Y(n) - 4, 12.5, { a: 'right', c: '#1f6f7d', w: 600 }); } }
    g.setLineDash([3, 3]); curve(P, 'cd', '#d3622a', 1.8); g.setLineDash([]); curve(P, 'cl', '#b98500', 3); const c = P.get(this.al * rad, re, {}); g.fillStyle = C.red; g.beginPath(); g.arc(X(this.al), Y(c.cl), 5.5, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke();
    if (!this.trueAir || true) { const l = this.app.tunnel.live; g.strokeStyle = C.ink; g.lineWidth = 1.6; const p = X(this.alShown), q = Y(clamp(l.cl, lo, hi)); g.beginPath(); g.moveTo(p - 5, q); g.lineTo(p + 5, q); g.moveTo(p, q - 5); g.lineTo(p, q + 5); g.stroke(); } g.restore();
    if (ui.over(x, y, w, h)) { ui.tip = 'Yellow: lift. Dotted: drag, ten times larger. Red dot: the wing now. Cross: what the window measures. Gray: your shape before the last change.'; if (ui.press) { ui.active = 'chart'; } } if (ui.active === 'chart' && ui.down) { this.setAl(Math.round(lerp(a0, a1, clamp((ui.x - L) / (R - L), 0, 1)) * 2) / 2); this.swing = false; }
  }
  throwSet(x, y, w) { const { ui } = this.app, s = this.setup, J = this.job.setup, k = (w - 40) / 3; [['cg', 'Weight', v => num(v * 100) + ' %', .01], ['up', 'Throw up', v => num(v) + '°', 1], ['v', 'Speed', v => num(v, 1), .5]].forEach(([id, l, f, st], i) => { const a = x + 10 + i * (k + 10), b = J[id]; text(l, a - 6, y + 20, 14.5, { w: 600 }); digits(f(s[id]), a - 6, y + 42, 16, { w: 700 }); const v = ui.slider('su' + id, s[id], b[0], b[1], a, y + 62, k - 12, { step: st }); if (v !== s[id]) { s[id] = v; this.keep(); } }); }
  freePanel(x, y, w) {
    const { ui } = this.app, F = this.F, ch = () => { this.evaluate(); this.keep(); }; const row = (id, l, v, lo, hi, f, st) => { text(l, x, y + 12, 15, { w: 600 }); digits(f(v), x + w, y + 12, 15, { a: 'right', w: 700 }); const r = ui.slider('f' + id, v, lo, hi, x + 10, y + 32, w - 20, { step: st }); y += 54; return r; };
    const a = ui.tabs('fair', [['sea', 'Sea level'], ['high', '5,000 m'], ['mars', 'Mars']], F.air, x, y, w, 30, { size: 14 }); if (a !== F.air) { F.air = a; ch(); } y += 42; let v = row('v', 'Air speed', F.speed, 2, 120, v => num(v) + ' m/s', 1); if (v !== F.speed) { F.speed = v; this.lazy = .2; } v = row('s', 'Length', Math.log10(F.size), -2, .7, v => { const m = 10 ** v; return m < .1 ? num(m * 1000) + ' mm' : num(m, 2) + ' m'; }); if (v !== Math.log10(F.size)) { F.size = 10 ** v; this.lazy = .2; } if (this.lazy > 0) { this.lazy -= 1 / 60; if (this.lazy <= 0) ch(); }
    text('Reynolds number ' + num(this.re < 1e4 ? this.re : Math.round(this.re / 1000) * 1000), x, y + 6, 14.5, { c: C.deep }); y += 24; const r = ui.check('real', F.real, 'Small-scale air in the window', x, y + 4); if (r !== F.real) { F.real = r; this.keep(); this.slipA = null; } if (ui.over(x, y - 12, w, 30)) ui.tip = 'Solves every swirl at a low Reynolds number, like a model in honey. The normal window copies full-size air.'; y += 26; if (F.real) { const q = row('re', 'Window Reynolds number', Math.log10(F.re), 1.7, 3.7, v => num(10 ** v)); if (q !== Math.log10(F.re)) { F.re = 10 ** q; this.keep(); } }
    text('Fly it with', x, y + 14, 15, { w: 600 }); const ks = ['heron', 'tern', 'plover', 'swift', 'auk', 'lark', 'rust', 'gnat', 'albatross'], i = ks.indexOf(F.kit); if (ui.button('kl', '‹', x + 92, y - 6, 32, 30)) { F.kit = ks[(i + ks.length - 1) % ks.length]; ch(); } text(KITS[F.kit].name, x + 124 + (w - 156) / 2, y + 15, 16, { a: 'center', w: 700 }); if (ui.button('kr', '›', x + w - 32, y - 6, 32, 30)) { F.kit = ks[(i + 1) % ks.length]; ch(); } return y + 36;
  }
  fly() { this.keep(); this.S.tries++; this.app.store(); this.app.launch(this); }
  shelfView() {
    const { ui, W, H } = this.app, g = ctx(); g.fillStyle = 'rgba(10,22,20,.62)'; g.fillRect(0, 0, W, H); const w = 860, h = this.S.shelf.length ? 560 : 375, x = (W - w) / 2, y = (H - h) / 2; panel(x, y, w, h, 8); text('Shelf', x + 24, y + 38, 24, { w: 700 }); if (ui.button('shx', 'Close', x + w - 100, y + 14, 80, 34)) this.shelf = false;
    const list = this.body ? ['tube', 'egg', 'drop', 'brick', 'wing'] : ['plank', 'curve', 'wing', 'even', 'thick', 'fast', 'laminar', 'reflex']; const cw = 194, chh = 96; const card = (id, p, name, i, y0, del) => { const cx = x + 24 + (i % 4) * (cw + 12), cy = y0 + Math.floor(i / 4) * (chh + 10), s = ui.widget(id, cx, cy, cw, chh); plate(cx, cy, cw, chh); if (s.over) box(cx, cy, cw, chh, 3, null, C.red, 2.5); if (s.focus) ui.ring(cx, cy, cw, chh); const b = bounds(p), z = Math.min(130 / (b.x1 - b.x0), 44 / Math.max(.05, b.y1 - b.y0)); section(p, cx + cw / 2 - (b.x0 + b.x1) / 2 * z, cy + 38 + (b.y0 + b.y1) / 2 * z, z, 0, { stroke: C.redLo }); text(name, cx + cw / 2, cy + 84, 15, { a: 'center', w: 600 }); return s.click; };
    list.forEach((k, i) => { let p = START[k](); if (card('sh' + k, p, NAMES[k], i, y + 62)) { if (this.body) { const b = bounds(p), m = this.job.needs.maxH || .5, z = Math.min(.95 / (b.x1 - b.x0), m * .95 / (b.y1 - b.y0)); p = p.map(([a, c]) => [(a - b.x0) * z + .02, (c - (b.y0 + b.y1) / 2) * z]); if (this.job.id === 'strut') p = p.map(([a, c]) => [a, c * Math.max(1, .36 / ((b.y1 - b.y0) * z))]); } this.put(p); this.shelf = false; } });
    const y1 = y + 62 + Math.ceil(list.length / 4) * (chh + 10) + 14; text('Yours', x + 24, y1 + 14, 18, { w: 700 }); if (ui.button('shs', 'Save this shape', x + 90, y1 - 8, 140, 32)) { this.S.shelf.unshift({ n: 'Shape ' + ((this.S.shelfN = (this.S.shelfN || 0) + 1)), p: tight(this.shape) }); this.S.shelf.length = Math.min(8, this.S.shelf.length); this.app.store(); }
    if (ui.button('shc', 'Copy as text', x + 238, y1 - 8, 124, 32, { tip: 'Puts this shape on the clipboard as text, to keep or to send.' })) this.app.copy(toCode(this.shape)); if (ui.button('shp', 'Paste', x + 370, y1 - 8, 78, 32)) this.app.paste(s => { const p = fromCode(s); if (p && !crosses(p)) { this.put(p); this.shelf = false; } else this.app.toast('That text is not a Wind Tunnel shape.'); });
    if (!this.S.shelf.length) text('Nothing here yet. Save a shape to use it in any job. The newest eight stay.', x + 24, y1 + 54, 15.5, { c: C.soft }); this.S.shelf.forEach((s, i) => { if (card('my' + i, s.p, s.n, i, y1 + 36)) { this.put(s.p); this.shelf = false; } });
  }
  helpView() {
    const { ui, W, H } = this.app, g = ctx(); g.fillStyle = 'rgba(10,22,20,.62)'; g.fillRect(0, 0, W, H); const w = 640, h = 430, x = (W - w) / 2, y = (H - h) / 2; plate(x, y, w, h, 8); text('How the tunnel works', x + 32, y + 48, 26, { w: 700 });
    const L = [['Pull the red edge.', 'The shape is the wing, seen from its end. The air answers while you drag.'], ['Watch the smoke.', 'Threads that hug the wing are good. A messy wake is drag. Tilt the wing until it lets go: that is a stall.'], ['Read the chart.', 'It shows lift at every angle. The dashed line is what the plane needs in cruise.'], ['Fly it.', 'Your exact shape goes on the plane, and its numbers decide how it flies.']]; let yy = y + 88; for (const [a, b] of L) { text(a, x + 32, yy, 17.5, { w: 700 }); yy = para(b, x + 32, yy + 23, w - 64, 16.5, { c: C.soft }) + 16; } if (this.job && this.S.tries > 0 && this.job.lesson) { }
    if (ui.button('hok', 'Start drawing', x + 32, y + h - 62, 170, 42, { red: true })) { this.help = 0; this.S.seen.shop = 1; this.app.store(); }
  }
}
function arrow(x, y, dx, dy, c, label) { const g = ctx(), L = Math.hypot(dx, dy); if (L < 6) return; const a = Math.atan2(dy, dx), h = Math.min(14, L * .5); g.strokeStyle = g.fillStyle = c; g.lineWidth = 4.5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx - Math.cos(a) * h * .8, y + dy - Math.sin(a) * h * .8); g.stroke(); g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx - Math.cos(a - .42) * h * 1.25, y + dy - Math.sin(a - .42) * h * 1.25); g.lineTo(x + dx - Math.cos(a + .42) * h * 1.25, y + dy - Math.sin(a + .42) * h * 1.25); g.fill(); if (L > 24) text(label, x + dx + (dx ? 8 : 10), y + dy + (dy < 0 ? 4 : 6), 14, { c, w: 600 }); }
