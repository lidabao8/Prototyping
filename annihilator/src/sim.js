// The rules of the game. No drawing here, so tests and the balance bot can run it in Node.
import { TOWERS, upgradeCost, BOARD } from './data.js';
import * as M from './math.js';

export const rng = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---- path: Catmull-Rom through the points, sampled by distance
export class Path {
  constructor(pts) {
    const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    this.p = []; this.len = 0;
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 40; j++) {
      const t = j / 40, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      this.add(f(0), f(1));
    }
    this.add(...pts[pts.length - 1]);
    // Distance at which an enemy steps onto the board.
    this.enter = this.p.find(q => Math.abs(q.x) < BOARD.w / 2).s;
  }
  add(x, z) {
    const l = this.p[this.p.length - 1];
    if (l) this.len += Math.hypot(x - l.x, z - l.z);
    this.p.push({ x, z, s: this.len });
  }
  at(s, off = 0) {
    if (s < 0) { const a = this.at(0, off); a.x += a.dx * s; a.z += a.dz * s; return a; } // still outside the board
    const p = this.p; s = Math.min(this.len, s);
    let lo = 0, hi = p.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m].s <= s) lo = m; else hi = m; }
    const a = p[lo], b = p[hi], t = (s - a.s) / (b.s - a.s || 1);
    const dx = (b.x - a.x) / (b.s - a.s || 1), dz = (b.z - a.z) / (b.s - a.s || 1);
    return { x: a.x + (b.x - a.x) * t - dz * off, z: a.z + (b.z - a.z) * t + dx * off, dx, dz };
  }
  dist(x, z) { let m = 1e9; for (const q of this.p) m = Math.min(m, Math.hypot(q.x - x, q.z - z)); return m; }
}

// ---- enemies from text
const range = (s, r) => { const [a, b] = s.split('-').map(Number); return b ? a + Math.floor(r() * (b - a + 1)) : a; };
export function readSpec(spec, r) {
  const boss = spec.startsWith('boss:'); if (boss) spec = spec.slice(5);
  let m = /^(\d+)\*(.*)$/.exec(spec); const count = m ? +m[1] : 1; if (m) spec = m[2];
  const list = [];
  for (let i = 0; i < count; i++) {
    const e = { kind: 'num', n: 0, f: null, boss };
    if (/^\d+!$/.test(spec)) { e.kind = 'fact'; e.fact = parseInt(spec); e.n = M.factorial(e.fact); }
    else if (/^\d+(-\d+)?$/.test(spec)) e.n = range(spec, r);
    else if (/^n\d/.test(spec)) e.n = -range(spec.slice(1), r);
    else if (/^c\d/.test(spec)) { e.kind = 'counter'; e.n = range(spec.slice(1), r); }
    else if (/^p\d/.test(spec)) { do e.n = range(spec.slice(1), r); while (!M.isPrime(e.n)); }
    else { e.kind = 'fn'; e.f = M.parse(spec); }
    list.push(e);
  }
  return list;
}

function endlessWave(i, map, r) {
  const k = i - map.waves.length + 1, g = 1.32 ** k, out = [];
  const lo = Math.round(60 * g), pick = a => a[Math.floor(r() * a.length)];
  out.push([`${8 + k}*${lo}-${lo * 3}`, Math.max(0.35, 1.3 - k * 0.05), 0]);
  out.push([`${6 + k}*${pick([`n${lo}-${lo * 2}`, `c${lo}-${lo * 2}`, `p${lo}-${lo * 2}`])}`, Math.max(0.35, 1.2 - k * 0.05), 3]);
  if (map.id !== 'line') {
    const f = map.id === 'sine' ? ['x^4', 'x^5+x^2', 'x^6', 'sinx+x^3'] : ['x^3y^3', 'e^{x+y}', 'e^{e^{x}}', 'e^{x^2y^2}', 'sinx+y^3'];
    out.push([`${5 + k}*${pick(f)}`, Math.max(0.4, 1.4 - k * 0.06), 2], [`${3 + k}*${pick(f)}`, 1, 9]);
  }
  if (k % 5 === 0) out.push([`boss:${Math.round(3000 * g)}`, 1, 5]);
  return out;
}

const STEP = 1 / 60;
let nextId = 1;

export class Game {
  constructor(map) {
    this.map = map;
    this.paths = map.paths.map(p => new Path(p));
    this.chalk = map.chalk; this.lives = map.lives;
    this.wave = 0; this.active = false; this.over = null; this.endless = false;
    this.enemies = []; this.towers = []; this.shots = []; this.queue = []; this.events = [];
    this.t = 0; this.acc = 0; this.ticks = 5; this.kills = 0; this.elegant = 0;
    this.preview = this.buildWave(0);
  }
  emit(type, d = {}) { this.events.push({ type, ...d }); }
  unlocked(type) { const w = this.map.unlock[type]; return !!w && this.wave + 1 >= w; }

  buildWave(i) {
    const r = rng(i * 977 + this.map.id.length * 131 + 7);
    const w = i < this.map.waves.length ? this.map.waves[i] : endlessWave(i, this.map, r);
    const q = [];
    w.forEach(([spec, gap, delay], g) => readSpec(spec, r).forEach((e, j) => {
      e.at = delay + j * gap; // Early waves keep each group at one entrance. Later groups use both.
      e.path = (g + i + (i > 6 ? j : 0)) % this.paths.length; q.push(e);
    }));
    return q.sort((a, b) => a.at - b.at);
  }
  startWave() {
    if (this.active || this.over) return false;
    this.queue = this.preview.map(e => ({ ...e })); this.active = true; this.waveT = 0;
    this.emit('wave', { n: this.wave + 1, boss: this.queue.some(e => e.boss) });
    return true;
  }

  // ---- enemies
  spawn(e, from) {
    const o = Object.assign({ id: nextId++, s: 0, path: 0, off: 0, hist: [], pend: [], alive: true, born: this.t, slow: 1, grow: 0, hop: Math.random() * 6 }, e);
    if (from) { o.s = from.s - 0.75; o.path = from.path; o.off = from.off > 0 ? -0.32 : 0.32; }
    else for (const q of this.enemies) if (q.path === o.path) o.s = Math.min(o.s, q.s - this.gap(q, o));
    o.worth ??= this.worthOf(o);
    o.first = o.f ? M.tokens(o.f) : o.fact ? [{ s: o.fact + '!', i: false, u: 0 }] : M.numTokens(o.n);
    o.start = this.value(o);
    this.enemies.push(o); this.place(o); this.emit('spawn', { e: o, split: !!from });
    return o;
  }
  worthOf(e) {
    if (e.boss) return 120;
    if (e.f) return 6 + Math.round(M.size(e.f) * 1.1);
    const a = Math.abs(e.n);
    return Math.round(3 + 3.2 * Math.log10(a + 1) * (e.kind === 'num' ? 1 : 1.25));
  }
  value(e) { return e.f ? M.constant(e.f) : e.n; }
  inside(e) { return e.s > this.paths[e.path].enter; }
  place(e) { const p = this.paths[e.path].at(e.s, e.off); e.x = p.x; e.z = p.z; e.dx = p.dx; e.dz = p.dz; }
  speed(e) {
    if (e.boss) return 0.75;
    if (e.f) return 1.15;
    // Small numbers are quick, large numbers are slow.
    return Math.max(0.8, 1.6 - 0.24 * Math.log10(Math.abs(e.n) + 1));
  }
  // Enemies walk in line, so that every value stays readable. Wide values need more room.
  width(e) {
    if (e.f) return Math.min(2.1, 0.9 + 0.22 * M.tokens(e.f).length) * (e.boss ? 1.7 : 1);
    return (0.42 + 0.5 * (e.fact ? 2 : String(e.n).length)) * (e.boss ? 1.9 : 1);
  }
  gap(a, b) { const h = Math.abs(b.dx ?? 1); return 0.72 * (1 - h) + (this.width(a) + this.width(b)) / 2 * h + 0.06; }
  leak(e) {
    if (e.boss) return 10;
    if (e.f) return Math.min(4, 1 + Math.floor(M.size(e.f) / 4));
    return Math.min(8, String(Math.abs(e.n)).length ** 2 - (Math.abs(e.n) > 9 ? 2 : 0));
  }

  // State of an enemy after the operations that are already on their way to it.
  predict(e) {
    let c = { n: e.n, f: e.f, fact: e.fact };
    for (const p of e.pend) c = this.result(c, p.op, p.k, p.lvl) || c;
    return c;
  }
  // Pure: what an operation does, or null when it does not help.
  result(c, op, k, lvl = 0) {
    if (c.f) {
      const v = M.constant(c.f);
      if (op === 'ddx' || op === 'ddy') {
        const d = M.derive(c.f, op === 'ddx' ? 'x' : 'y');
        return d && M.size(d) < M.size(c.f) ? { ...c, f: d } : null;
      }
      if (op === 'ln') {
        if (!M.canLog(c.f)) return null;
        let f = M.log(c.f); while (lvl >= 2 && M.canLog(f)) f = M.log(f);
        return { ...c, f };
      }
      if (v === null || !M.numOps[op] || !M.numHelps(op, v, k)) return null;
      const r = M.numOps[op](v, k);
      return { ...c, f: r.n ? [{ k: 'p', c: r.n, x: 0, y: 0 }] : [], left: r.left };
    }
    if (!M.numOps[op]) return null;
    if (c.fact) return op === 'add' ? null : { n: c.n, f: null, fact: 0 };
    if (!M.numHelps(op, c.n, k)) return null;
    let r = M.numOps[op](c.n, k);
    if (op === 'root' && lvl >= 2 && !r.left && r.n >= 4) r = { n: Math.floor(Math.sqrt(r.n) + 1e-9), left: r.n - Math.floor(Math.sqrt(r.n) + 1e-9) ** 2 };
    return { n: r.n, f: null, fact: 0, left: r.left };
  }
  helps(e, op, k, lvl) { return !!this.result({ n: e.n, f: e.f, fact: e.fact }, op, k, lvl); }

  apply(e, op, k, lvl, src) {
    if (!e.alive) return false;
    const r = this.result(e, op, k, lvl);
    if (!r) { this.emit('fizzle', { e }); return false; }
    const unpacked = e.fact && !r.fact;
    e.n = r.n; e.f = r.f; e.fact = r.fact; e.hitT = this.t;
    if (unpacked) e.kind = 'num'; else e.hist.push(op === 'tick' ? '' : TOWERS[op].sign(k));
    this.emit(unpacked ? 'unpack' : 'hit', { e, op, src });
    let left = r.left || 0;
    if (left && op === 'div' && lvl >= 2 && Math.abs(left) <= 2) left = 0;
    if (left) this.spawn({ kind: 'num', n: left, f: null, worth: 1 }, e);
    this.checkDead(e, op);
    return true;
  }
  checkDead(e, op) {
    if (!(e.f ? e.f.length === 0 : e.n === 0 && !e.fact)) return;
    e.alive = false; this.kills++;
    const elegant = e.hist.length <= 3 && !e.f && Math.abs(e.start) >= 12;
    if (elegant) this.elegant++;
    const pay = e.worth + (elegant ? Math.ceil(e.worth * 0.5) : 0);
    this.chalk += pay; this.emit('kill', { e, op, pay, elegant });
  }
  // The player's own shot: one step toward zero.
  tick(e) {
    if (this.ticks < 1 || !e.alive) return false;
    const v = this.value(e);
    if (v === null || e.fact || !this.inside(e)) return false;
    this.ticks--;
    const n = v - Math.sign(v);
    if (e.f) e.f = n ? [{ k: 'p', c: n, x: 0, y: 0 }] : []; else e.n = n;
    e.hitT = this.t; e.hist.push(v > 0 ? '\u22121' : '+1');
    this.emit('hit', { e, op: 'tick' }); this.checkDead(e, 'tick');
    return true;
  }

  // ---- towers
  canPlace(x, z) {
    if (Math.abs(x) > BOARD.w / 2 - 0.9 || Math.abs(z) > BOARD.d / 2 - 0.9) return false;
    if (this.paths.some(p => p.dist(x, z) < 1.12)) return false;
    const end = this.paths[0].at(1e9);
    if (Math.hypot(end.x - x, end.z - z) < 1.7) return false;
    return !this.towers.some(t => Math.hypot(t.x - x, t.z - z) < 1.35);
  }
  build(type, x, z) {
    const d = TOWERS[type];
    if (!this.unlocked(type) || this.chalk < d.cost || !this.canPlace(x, z)) return null;
    this.chalk -= d.cost;
    const t = { id: nextId++, type, x, z, level: 0, k: d.start || 0, cd: 0.3, spent: d.cost, aim: 'first', kills: 0, ang: 0 };
    this.towers.push(t); this.emit('build', { t });
    return t;
  }
  upgrade(t) {
    if (t.level > 1) return false;
    const c = upgradeCost(t.type, t.level); if (this.chalk < c) return false;
    this.chalk -= c; t.spent += c; t.level++; this.emit('upgrade', { t }); return true;
  }
  sell(t) {
    this.chalk += this.refund(t); this.towers.splice(this.towers.indexOf(t), 1); this.emit('sell', { t });
  }
  refund(t) { return Math.floor(t.spent * (this.active ? 0.75 : 1)); }
  dial(t, k) { const d = TOWERS[t.type]; if (!d.dial) return; t.k = Math.max(d.min, Math.min(d.dial[t.level], k)); }

  inRange(t, r) {
    const out = [];
    for (const e of this.enemies) if (e.alive && this.inside(e) && Math.hypot(e.x - t.x, e.z - t.z) <= r) out.push(e);
    return out;
  }
  // Best targets for a single-target tower.
  targets(t, d, count) {
    const list = [];
    for (const e of this.inRange(t, d.range[t.level])) {
      const c = this.predict(e), r = this.result(c, t.type, t.k, t.level);
      if (!r || (c.f && !c.f.length)) continue;
      const v = c.f ? M.size(c.f) : Math.abs(c.n);
      let score = this.paths[e.path].len - e.s;
      if (t.aim === 'large' || t.type === 'root') score = -v * 1000 + score;
      if (t.aim === 'small') score = v * 1000 + score;
      if (t.type === 'root' && !r.f && r.left === 0) score -= 1e7;
      // An overshoot is allowed, but only when there is nothing better to do.
      if (t.type === 'sub' && !r.f && r.n < 0) score += 1e6;
      list.push([score, e]);
    }
    return list.sort((a, b) => a[0] - b[0]).slice(0, count).map(x => x[1]);
  }

  fire(t) {
    const d = TOWERS[t.type], R = d.range[t.level];
    if (t.type === 'ddx') {
      const hit = this.inRange(t, R).filter(e => e.f);
      if (!hit.some(e => this.result(e, 'ddx'))) return false;
      this.emit('pulse', { t, r: R });
      const times = t.level === 2 ? 2 : 1;
      for (const e of hit) for (let i = 0; i < times && e.alive; i++) {
        if (this.result(e, 'ddx')) this.apply(e, 'ddx', 0, t.level, t);
        else if (e.f.some(q => q.k === 's')) { const f = M.derive(e.f, 'x'); if (f) { e.f = f; this.emit('hit', { e, op: 'ddx', src: t }); } }
      }
      return true;
    }
    if (t.type === 'sum') {
      const c = this.inRange(t, R).filter(e => !e.f && !e.fact && !e.boss && !e.pend.length);
      if (c.length < 2) return false;
      const last = c.reduce((a, b) => (this.paths[a.path].len - a.s > this.paths[b.path].len - b.s ? a : b));
      const rest = c.filter(e => e !== last).sort((a, b) => b.s - a.s).slice(0, d.grab[t.level] - 1);
      this.emit('sum', { t, from: rest.map(e => ({ x: e.x, z: e.z })), to: last });
      for (const e of rest) {
        last.hist.push((e.n < 0 ? '\u2212' : '+') + Math.abs(e.n)); last.n += e.n; last.worth += e.worth; e.alive = false;
      }
      if (last.kind === 'counter' && !rest.every(e => e.kind === 'counter')) last.kind = 'num';
      last.hitT = this.t; last.start = Math.max(Math.abs(last.start), Math.abs(last.n)); this.checkDead(last, 'sum');
      return true;
    }
    if (t.type === 'add') {
      let best = null, bs = 0;
      for (const e of this.targets(t, d, 6)) {
        let gain = 0;
        for (const o of this.enemies) if (o.alive && !o.f && !o.fact && Math.hypot(o.x - e.x, o.z - e.z) <= d.blast) {
          const n = this.predict(o).n; if (t.level === 2 && n >= 0) continue; gain += Math.abs(n) - Math.abs(n + t.k);
        }
        if (gain > bs) { bs = gain; best = e; }
      }
      if (!best) return false;
      this.shoot(t, best, 7); return true;
    }
    const n = t.level === 2 && (t.type === 'sub' || t.type === 'ddy') ? 2 : 1;
    const list = this.targets(t, d, n);
    if (!list.length) return false;
    for (const e of list) this.shoot(t, e, { sub: 15, div: 20, root: 40, ddy: 40, ln: 11 }[t.type]);
    return true;
  }
  shoot(t, e, v) {
    const s = { id: nextId++, op: t.type, k: t.k, lvl: t.level, t, e, x: t.x, z: t.z, tx: e.x, tz: e.z, v, d0: Math.hypot(e.x - t.x, e.z - t.z), p: 0 };
    if (t.type !== 'add') e.pend.push(s); else e.pend.push(s);
    t.ang = Math.atan2(e.x - t.x, e.z - t.z);
    this.shots.push(s); this.emit('fire', { t, e, s });
  }
  land(s) {
    s.done = true; const i = s.e.pend.indexOf(s); if (i >= 0) s.e.pend.splice(i, 1);
    if (s.op !== 'add') { this.apply(s.e, s.op, s.k, s.lvl, s.t); return; }
    const B = TOWERS.add.blast; this.emit('blast', { x: s.tx, z: s.tz, r: B });
    for (const e of [...this.enemies]) {
      if (!e.alive || e.f || e.fact || Math.hypot(e.x - s.tx, e.z - s.tz) > B || (s.lvl === 2 && e.n >= 0)) continue;
      e.n += s.k; e.hist.push('+' + s.k); e.hitT = this.t; this.emit('hit', { e, op: 'add', src: s.t }); this.checkDead(e, 'add');
    }
  }

  // ---- time
  update(dt) { this.acc += dt; while (this.acc >= STEP) { this.acc -= STEP; this.step(STEP); } }
  step(dt) {
    if (this.over) return;
    this.t += dt; this.ticks = Math.min(5, this.ticks + dt / 1.6);
    if (this.active) {
      this.waveT += dt;
      while (this.queue.length && this.queue[0].at <= this.waveT) this.spawn(this.queue.shift());
    }
    const front = {}; this.enemies.sort((a, b) => b.s - a.s);
    const lims = this.towers.filter(t => t.type === 'lim');
    for (const e of this.enemies) {
      if (!e.alive) continue;
      let k = 1;
      for (const t of lims) {
        const R = TOWERS.lim.range[t.level], q = Math.hypot(e.x - t.x, e.z - t.z) / R;
        if (q < 1) k = Math.min(k, TOWERS.lim.slow[t.level] + (1 - TOWERS.lim.slow[t.level]) * q * q * 0.6);
      }
      const f = front[e.path]; let jam = 1;
      if (f) { const room = f.s - e.s - this.gap(f, e); jam = room > 0.25 ? 1 : room > 0 ? 0.4 + room * 2.4 : 0.25; }
      front[e.path] = e; e.off *= 1 - dt * 1.5;
      e.slow = k; k *= jam; e.jam = jam; e.s += this.speed(e) * k * dt; this.place(e);
      if (e.kind === 'counter' && this.inside(e) && (e.grow += dt) > 1.4) { e.grow = 0; e.n++; this.emit('count', { e }); }
      if (e.s >= this.paths[e.path].len) {
        e.alive = false; const dmg = this.leak(e); this.lives = Math.max(0, this.lives - dmg); this.emit('leak', { e, dmg });
        if (!this.lives) { this.over = 'lost'; this.emit('over', { won: false }); return; }
      }
    }
    for (const t of this.towers) {
      const d = TOWERS[t.type]; if (t.type === 'lim') continue;
      if ((t.cd -= dt) <= 0) t.cd = this.fire(t) ? d.every(t.k, t.level) : 0.08;
    }
    for (const s of this.shots) {
      if (s.e.alive) { s.tx = s.e.x; s.tz = s.e.z; }
      const dx = s.tx - s.x, dz = s.tz - s.z, l = Math.hypot(dx, dz), m = s.v * dt;
      if (l <= m) this.land(s); else { s.x += (dx / l) * m; s.z += (dz / l) * m; s.p = 1 - (l - m) / Math.max(s.d0, l); }
    }
    this.shots = this.shots.filter(s => !s.done);
    this.enemies = this.enemies.filter(e => e.alive);
    if (this.active && !this.queue.length && !this.enemies.length) {
      this.active = false; this.wave++;
      const bonus = 28 + 7 * Math.min(this.wave, 14); this.chalk += bonus;
      this.preview = this.buildWave(this.wave);
      this.emit('clear', { bonus, wave: this.wave });
      if (this.wave === this.map.waves.length && !this.endless) { this.over = 'won'; this.emit('over', { won: true }); }
    }
  }
  keepGoing() { this.over = null; this.endless = true; }
}
