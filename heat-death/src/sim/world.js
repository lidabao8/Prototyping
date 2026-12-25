import { Rng, clamp, hyp, wrap, interceptTime, segCircle, lerp } from './util.js';
import { SENS, WEAPONS } from './data.js';
import { Ship, newId } from './ship.js';
import { updateTracks } from './sensors.js';
import { thinkAI } from './ai.js';

export const DT = 1 / 60;

export class World {
  constructor(o = {}) {
    this.rng = new Rng(o.seed || 1);
    this.t = 0;
    this.ships = []; this.slugs = []; this.dartList = []; this.blocks = []; this.wrecks = [];
    this.rocks = []; this.ash = []; this.wells = []; this.zones = [];
    this.glare = null;               // { a, width, k }: a warm world far away in direction a
    this.radius = o.radius || 45;
    this.player = null;
    this.events = [];
    this.skill = o.skill ?? 1;       // 0.6 easy, 1 normal, 1.35 hard: reaction and aim of the Quiet, not their physics
    this.trackClock = 0; this.aiClock = 0;
    this.noise = [];
  }
  emit(type, data = {}) { data.type = type; data.t = this.t; this.events.push(data); if (this.onEvent) this.onEvent(data); }
  addShip(hull, o) { const s = new Ship(hull, o); this.ships.push(s); return s; }
  addRock(x, y, r, o = {}) { const k = { id: newId(), x, y, r, vx: o.vx || 0, vy: o.vy || 0, seed: this.rng.next() * 1000, ...o }; this.rocks.push(k); return k; }

  gravityAt(x, y) {
    let gx = 0, gy = 0;
    for (const w of this.wells) {
      const dx = w.x - x, dy = w.y - y, r2 = dx * dx + dy * dy + 0.25, r = Math.sqrt(r2);
      gx += w.gm * dx / (r2 * r); gy += w.gm * dy / (r2 * r);
    }
    return [gx, gy];
  }
  blocked(x1, y1, x2, y2) {
    for (const k of this.rocks) if (segCircle(x1, y1, x2, y2, k.x, k.y, k.r * 0.96)) return k;
    return null;
  }

  // Everything that shines, with its power along a direction. Sensors and seekers use only this.
  sources() {
    const out = [];
    for (const s of this.ships) if (s.alive) out.push(s);
    for (const b of this.blocks) out.push(b);
    for (const w of this.wrecks) out.push(w);
    for (const d of this.dartList) out.push(d);
    return out;
  }

  fire(ship, id, w, ax, ay) {
    const l = hyp(ax, ay) || 1; ax /= l; ay /= l;
    const nose = ship.spec.len * 0.45;
    if (w.kind === 'slug') {
      const n = w.n || 1;
      for (let i = 0; i < n; i++) {
        const a = Math.atan2(ay, ax) + this.rng.gauss() * w.spread;
        const off = n > 1 ? (i - (n - 1) / 2) * 0.3 : 0;
        const cx = Math.cos(a), cy = Math.sin(a);
        this.slugs.push({ id: newId(), kind: 'slug', team: ship.team, from: ship, x: ship.x + cx * nose - cy * off, y: ship.y + cy * nose + cx * off,
          vx: ship.vx + cx * w.speed, vy: ship.vy + cy * w.speed, t: 0, life: w.life, dmg: w.dmg, P: 0.03 });
      }
      ship.vx -= ax * w.recoil; ship.vy -= ay * w.recoil;
      this.emit('shot', { ship, x: ship.x + ax * nose, y: ship.y + ay * nose, ax, ay, w: id });
    } else {
      this.dartList.push({ id: newId(), kind: 'dart', team: ship.team, from: ship, x: ship.x + ax * nose, y: ship.y + ay * nose, vx: ship.vx + ax * w.speed, vy: ship.vy + ay * w.speed,
        a: Math.atan2(ay, ax), t: 0, fuel: w.burn, awake: false, target: null, dmg: w.dmg, spec: w });
      this.emit('dart', { ship, x: ship.x, y: ship.y });
    }
  }

  fireBeam(ship, w, ax, ay, dt) {
    const l = hyp(ax, ay) || 1; ax /= l; ay /= l;
    let best = w.max, hit = null;
    for (const s of this.ships) {
      if (!s.alive || s === ship) continue;
      const dx = s.x - ship.x, dy = s.y - ship.y, along = dx * ax + dy * ay, off = Math.abs(dx * ay - dy * ax);
      if (along > 0 && along < best && off < s.spec.r * 1.05) { best = along; hit = s; }
    }
    for (const k of this.rocks) {
      const dx = k.x - ship.x, dy = k.y - ship.y, along = dx * ax + dy * ay, off = Math.abs(dx * ay - dy * ax);
      if (off < k.r) { const e = along - Math.sqrt(k.r * k.r - off * off); if (e > 0 && e < best) { best = e; hit = null; } }
    }
    ship.beam = { x: ship.x + ax * best, y: ship.y + ay * best, hit };
    if (hit && hit.team !== ship.team) {
      const f = Math.min(1, (w.full / Math.max(best, 0.1)) ** 2);
      hit.warm = (hit.warm || 0) + w.warm * f;
      this.damageShip(hit, w.dps * f * dt, ship, 'beam', -ax, -ay);
      hit.lit = this.t;
    }
  }

  damageShip(s, amount, from, kind, nx, ny) {
    // An open panel on the side of the hit can take a part of it.
    if (kind !== 'heat') for (let i = 0; i < 2; i++) {
      if (s.radOpen[i] < 0.5 || s.radHp[i] <= 0.3) continue;
      const n = s.radNormal(i);
      if (n[0] * nx + n[1] * ny > 0.5) {
        const p = kind === 'beam' ? amount / 60 : 0.3;
        const before = s.radHp[i];
        s.radHp[i] = Math.max(0.3, s.radHp[i] - p);
        if (kind !== 'beam' || Math.floor(before * 5) !== Math.floor(s.radHp[i] * 5)) this.emit('radhit', { ship: s, side: i });
      }
    }
    s.damage(this, amount, from, kind);
  }

  addBlock(ship, heat, dx, dy) {
    const l = hyp(dx, dy) || 1;
    const b = { id: newId(), kind: 'block', team: ship.team, from: ship, x: ship.x + dx / l * 0.5, y: ship.y + dy / l * 0.5, vx: ship.vx + dx / l * 0.32, vy: ship.vy + dy / l * 0.32,
      t: 0, heat, P0: heat / 34, P: heat / 34, T: ship.T };
    b.signature = () => b.P;
    this.blocks.push(b);
    this.emit('cast', { ship, block: b });
    return b;
  }

  boom(x, y, vx, vy, size, src) { this.emit('boom', { x, y, vx, vy, size, src }); }

  kill(ship, from, kind) {
    const hot = ship.T * ship.spec.C;
    const w = { id: newId(), kind: 'wreck', team: -1, x: ship.x, y: ship.y, vx: ship.vx, vy: ship.vy, t: 0, P0: clamp(hot / 120, 0.25, 8), P: 0, tau: ship.hull === 'urn' ? 70 : 28, hull: ship.hull, a: ship.a, w: this.rng.range(-0.4, 0.4), T: ship.T };
    w.P = w.P0; w.signature = () => w.P;
    this.wrecks.push(w);
    this.emit('kill', { ship, from, kind, wreck: w });
    this.boom(ship.x, ship.y, ship.vx, ship.vy, ship.spec.len * 2.2, 'ship');
    // A burst sink throws molten metal: it hurts what is close.
    const R = ship.hull === 'urn' ? 3.2 : 1.1, D = ship.hull === 'urn' ? 90 : 22;
    for (const s of this.ships) if (s.alive && s !== ship) {
      const d = hyp(s.x - ship.x, s.y - ship.y);
      if (d < R) { s.addHeat(8 * (1 - d / R)); this.damageShip(s, D * (1 - d / R), from, 'blast', 0, 0); }
    }
  }

  step(dt = DT) {
    this.t += dt;
    this.trackClock -= dt; this.aiClock -= dt;
    if (this.trackClock <= 0) { this.trackClock += 0.1; updateTracks(this, 0.1); }
    if (this.aiClock <= 0) { this.aiClock += 0.1; for (const s of this.ships) if (s.alive && s.ai) thinkAI(this, s, 0.1); }
    for (const s of this.ships) if (s.alive) s.step(this, dt);
    this.stepRocks(dt);
    this.stepSlugs(dt);
    this.stepDarts(dt);
    for (const b of this.blocks) {
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const g = this.gravityAt(b.x, b.y); b.vx += g[0] * dt; b.vy += g[1] * dt;
      b.P = b.P0 * Math.exp(-b.t / 13);
    }
    this.blocks = this.blocks.filter(b => b.P > 0.004);
    for (const w of this.wrecks) { w.t += dt; w.x += w.vx * dt; w.y += w.vy * dt; w.a += w.w * dt; w.P = w.P0 * Math.exp(-w.t / w.tau) + 0.0005; }
    this.wrecks = this.wrecks.filter(w => w.t < 400);
  }

  stepRocks(dt) {
    for (const k of this.rocks) {
      if (k.orbit) { const o = k.orbit; o.p += o.n * dt; k.x = o.x + Math.cos(o.p) * o.r; k.y = o.y + Math.sin(o.p) * o.r; k.vx = -Math.sin(o.p) * o.r * o.n; k.vy = Math.cos(o.p) * o.r * o.n; }
      else { k.x += k.vx * dt; k.y += k.vy * dt; }
      for (const s of this.ships) {
        if (!s.alive || s.spec.fixed) continue;
        const dx = s.x - k.x, dy = s.y - k.y, d = hyp(dx, dy), m = k.r + s.spec.r * 0.6;
        if (d < m) {
          const nx = dx / (d || 1), ny = dy / (d || 1), rv = (s.vx - k.vx) * nx + (s.vy - k.vy) * ny;
          s.x = k.x + nx * m; s.y = k.y + ny * m;
          if (rv < 0) {
            s.vx -= 1.45 * rv * nx; s.vy -= 1.45 * rv * ny;
            const v = -rv; if (v > 0.12) { s.damage(this, (v - 0.12) * 60, null, 'rock'); this.emit('bump', { ship: s, v }); }
          }
        }
      }
    }
  }

  stepSlugs(dt) {
    for (const g of this.slugs) {
      g.t += dt;
      const a = this.wells.length ? this.gravityAt(g.x, g.y) : null;
      if (a) { g.vx += a[0] * dt; g.vy += a[1] * dt; }
      const nx = g.x + g.vx * dt, ny = g.y + g.vy * dt;
      g.P = 0.03 * Math.exp(-g.t / 5);
      if (g.t > g.life) g.dead = true;
      for (const k of this.rocks) if (segCircle(g.x, g.y, nx, ny, k.x, k.y, k.r)) { g.dead = true; if (k.vault && g.team === 0) k.hits++; this.boom(nx, ny, k.vx, k.vy, 0.35, 'rock'); break; }
      if (!g.dead) for (const s of this.ships) {
        if (!s.alive || s.team === g.team) continue;
        // use the path relative to the ship, because both move
        if (segCircle(g.x - s.x, g.y - s.y, nx - s.x - s.vx * dt, ny - s.y - s.vy * dt, 0, 0, s.spec.r)) {
          g.dead = true;
          const l = hyp(g.vx - s.vx, g.vy - s.vy) || 1;
          if (g.from) g.from.stats.hits++;
          this.emit('hit', { ship: s, from: g.from, x: s.x - (g.vx - s.vx) / l * s.spec.r * .6, y: s.y - (g.vy - s.vy) / l * s.spec.r * .6, dmg: g.dmg, vx: s.vx, vy: s.vy });
          s.addHeat(1.2);
          this.damageShip(s, g.dmg, g.from, 'slug', -(g.vx - s.vx) / l, -(g.vy - s.vy) / l);
          break;
        }
      }
      if (!g.dead) for (const d of this.dartList) if (d.team !== g.team && segCircle(g.x - d.x, g.y - d.y, nx - d.x - d.vx * dt, ny - d.y - d.vy * dt, 0, 0, 0.22)) { g.dead = true; d.dead = true; this.boom(d.x, d.y, d.vx, d.vy, 0.5, 'dart'); break; }
      g.x = nx; g.y = ny;
    }
    this.slugs = this.slugs.filter(g => !g.dead);
  }

  // A dart leaves the tube cold. It coasts until its seeker sees something hot, and then it goes to the brightest source.
  stepDarts(dt) {
    for (const d of this.dartList) {
      d.t += dt;
      const w = d.spec;
      if (d.t > 0.8 && d.fuel > 0) {
        d.look = (d.look || 0) - dt;
        if (d.look <= 0) {
          d.look = 0.15;
          let best = 1, tgt = null;
          const v = hyp(d.vx - (d.from?.vx || 0), d.vy - (d.from?.vy || 0));
          for (const s of this.sources()) {
            if (s === d || s.kind === 'dart' || (s.team === d.team)) continue;
            const dx = s.x - d.x, dy = s.y - d.y, r = hyp(dx, dy) || 0.01;
            if (d.awake && Math.abs(wrap(Math.atan2(dy, dx) - d.a)) > 1.5 && r > 1.2) continue;
            let snr = w.seek * s.signature(-dx / r, -dy / r) / (r * r);
            if (s === d.target) snr *= 1.5;
            if (snr > best && !this.blocked(d.x, d.y, s.x, s.y)) { best = snr; tgt = s; }
          }
          if (tgt && !d.awake) { d.awake = true; this.emit('wake', { dart: d }); }
          if (tgt) d.lost = 0; else if (d.target) d.lost = (d.lost || 0) + 0.15;
          if (tgt || d.lost > 0.6) d.target = tgt;
        }
      }
      if (d.awake && d.fuel > 0) {
        if (d.target) {
          const s = d.target, dx = s.x - d.x, dy = s.y - d.y, rvx = s.vx - d.vx, rvy = s.vy - d.vy, r = hyp(dx, dy) || 0.01;
          // steer: remove the sideways part of the relative speed and close at a fixed rate
          const ux = dx / r, uy = dy / r, close = -(rvx * ux + rvy * uy), lx = rvx + ux * close, ly = rvy + uy * close;
          const k = 2.2;
          let ax = lx * k + ux * w.accel * (close < 3.2 ? 1 : 0.15), ay = ly * k + uy * w.accel * (close < 3.2 ? 1 : 0.15);
          const l = hyp(ax, ay) || 1, m = Math.min(1, w.accel / l);
          d.vx += ax * m * dt; d.vy += ay * m * dt; d.a = Math.atan2(ay, ax);
        } else { d.vx += Math.cos(d.a) * w.accel * 0.4 * dt; d.vy += Math.sin(d.a) * w.accel * 0.4 * dt; }
        d.fuel -= dt; d.P = w.glow;
      } else d.P = d.awake ? 0.004 : 0.00005;
      const g = this.gravityAt(d.x, d.y); d.vx += g[0] * dt; d.vy += g[1] * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.t > w.life || (d.awake && d.fuel <= 0 && (d.over = (d.over || 0) + dt) > 6)) { d.dead = true; this.boom(d.x, d.y, d.vx, d.vy, 0.3, 'fizzle'); }
      for (const k of this.rocks) if (!d.dead && hyp(d.x - k.x, d.y - k.y) < k.r) { d.dead = true; this.boom(d.x, d.y, k.vx, k.vy, 0.7, 'dart'); }
      if (d.dead || d.t < 0.8) continue;
      for (const s of [...this.ships, ...this.blocks, ...this.wrecks]) {
        if (s.alive === false || s.team === d.team) continue;
        if (hyp(d.x - s.x, d.y - s.y) < (s.spec ? s.spec.r + 0.1 : 0.35)) {
          d.dead = true; this.boom(d.x, d.y, s.vx, s.vy, 1, 'dart');
          if (s.kind === 'ship') {
            if (d.from) d.from.stats.hits++;
            this.emit('hit', { ship: s, from: d.from, x: d.x, y: d.y, dmg: d.dmg, dart: true, vx: s.vx, vy: s.vy });
            s.addHeat(3);
            const l = hyp(d.x - s.x, d.y - s.y) || 1;
            this.damageShip(s, d.dmg, d.from, 'dart', (d.x - s.x) / l, (d.y - s.y) / l);
          } else if (s.kind === 'block') s.P0 *= 0.3;
          break;
        }
      }
    }
    for (const d of this.dartList) if (!d.signature) d.signature = () => d.P || 0;
    this.dartList = this.dartList.filter(d => !d.dead);
  }

  // Lead: where to aim a slug so that it meets a target that keeps its speed.
  leadPoint(ship, tx, ty, tvx, tvy, speed) {
    const t = interceptTime(tx - ship.x, ty - ship.y, tvx - ship.vx, tvy - ship.vy, speed);
    if (t < 0) return null;
    return { x: tx + (tvx - ship.vx) * t, y: ty + (tvy - ship.vy) * t, t };
  }
}
