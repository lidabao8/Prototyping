import { SENS } from './data.js';
import { clamp, hyp, wrap } from './util.js';

// How much the ship's own heat blinds its own sensor. A cold quiet ship has noise 1.
export function ownNoise(s) {
  let n = 1 + 0.5 * clamp((s.T - 350) / 900, 0, 1.6);
  n += 1.6 * s.noz + 0.5 * (s.radOpen[0] * s.radT[0] + s.radOpen[1] * s.radT[1]) / 1200;
  n += s.flash * 2;
  if (s.think < 0) n *= 1.15;
  return n;
}

// Noise from the background in one direction: a warm world behind the target hides it.
export function glareAt(world, a) {
  const g = world.glare;
  if (!g) return 0;
  const d = wrap(a - g.a) / g.width;
  return g.k * Math.exp(-d * d);
}

export function inAsh(world, x, y) {
  let k = 0;
  for (const c of world.ash) { const d = hyp(x - c.x, y - c.y) / c.r; if (d < 1) k = Math.max(k, 1 - d * d); }
  return k;
}

// Signal-to-noise ratio of source t for observer o. Above 1, the observer can detect it.
export function snrOf(world, o, t, sources) {
  const dx = t.x - o.x, dy = t.y - o.y, r2 = dx * dx + dy * dy + 0.01, r = Math.sqrt(r2);
  const ux = dx / r, uy = dy / r;
  const sig = SENS * o.spec.sens * t.signature(-ux, -uy) / r2;
  if (sig < 0.3) return sig;
  if (world.blocked(o.x, o.y, t.x, t.y)) return 0;
  const a = Math.atan2(dy, dx);
  let n = o.noise + glareAt(world, a);
  const ash = Math.max(inAsh(world, t.x, t.y), inAsh(world, o.x, o.y) * 0.6);
  n *= 1 + 5 * ash;
  if (sources) for (const s of sources) {
    if (s === t || s === o || s.kind === 'dart') continue;
    const sx = s.x - o.x, sy = s.y - o.y, sr2 = sx * sx + sy * sy + 0.01, sr = Math.sqrt(sr2);
    const c = (sx * ux + sy * uy) / sr;
    if (c < 0.97) continue;
    const ang2 = 2 * (1 - c);
    n += 0.35 * SENS * s.signature(-sx / sr, -sy / sr) / sr2 * Math.exp(-ang2 / 0.006);
  }
  return sig / n;
}

export function updateTracks(world, dt) {
  const src = world.sources().filter(s => s.kind !== 'dart');
  for (const o of world.ships) {
    if (!o.alive) continue;
    o.noise = ownNoise(o);
    for (const t of world.ships) {
      if (t === o || !t.alive || t.team === o.team) continue;
      let k = o.tracks.get(t.id);
      let snr = snrOf(world, o, t, src);
      if (o.isPlayer) (o.raw ||= new Map()).set(t.id, snr);
      // A hot block near a ship that went dark takes the track with it.
      if (k && k.decoy) {
        const b = k.decoy;
        if (b.P < 0.01 || snr > 3 || !world.blocks.includes(b) || hyp(b.x - o.x, b.y - o.y) < 2.5) k.decoy = null;
        else { k.x = b.x; k.y = b.y; k.vx = b.vx; k.vy = b.vy; k.err = 0.2; k.q = Math.max(k.q, 0.6); k.snr = snr; k.age = 0; continue; }
      }
      if (k && k.q > 0.2 && snr < 1.8) {
        const b = world.blocks.find(b => b.from === t && b.t > 0.7 && b.t < 5 && hyp(b.x - k.x, b.y - k.y) < 3.5 && !(k.fooled && k.fooled.has(b.id)));
        if (b) { (k.fooled ||= new Set()).add(b.id); k.decoy = b; continue; }
      }
      if (snr >= 1) {
        if (!k) { k = { id: t.id, ship: t, q: 0, x: t.x, y: t.y, vx: t.vx, vy: t.vy, err: 3, age: 0, first: world.t }; o.tracks.set(t.id, k); }
        k.q = Math.min(1, k.q + dt * Math.min(1.6, 0.35 * snr));
        const f = clamp(dt * (1 + snr), 0, 1), e = clamp(0.9 / snr, 0.02, 1.4);
        k.nx = (k.nx || 0) * 0.93 + world.rng.gauss() * e * 0.3; k.ny = (k.ny || 0) * 0.93 + world.rng.gauss() * e * 0.3;
        k.x += k.vx * dt; k.y += k.vy * dt;
        k.x += (t.x + k.nx - k.x) * f; k.y += (t.y + k.ny - k.y) * f;
        k.vx += (t.vx - k.vx) * f * 0.7; k.vy += (t.vy - k.vy) * f * 0.7;
        k.err += (e - k.err) * f; k.age = 0; k.snr = snr;
      } else if (k) {
        k.age += dt; k.snr = snr;
        k.q = Math.max(0, k.q - dt * (k.age > 0.8 ? 0.22 : 0.05));
        k.x += k.vx * dt; k.y += k.vy * dt; k.err += dt * 0.14;
        if (k.age > 30) o.tracks.delete(t.id);
      }
    }
    for (const [id, k] of o.tracks) if (!k.ship.alive) o.tracks.delete(id);
  }
  // The Quiet talk by tight laser, which nobody else can see. A picket's track helps the others, but not as well as their own.
  for (const o of world.ships) {
    if (!o.alive) continue;
    for (const m of world.ships) {
      if (m === o || !m.alive || m.team !== o.team || hyp(m.x - o.x, m.y - o.y) > 18) continue;
      for (const [id, km] of m.tracks) {
        if (km.q < 0.6 || km.age > 0.5) continue;
        let k = o.tracks.get(id);
        if (!k) { k = { id, ship: km.ship, q: 0, x: km.x, y: km.y, vx: km.vx, vy: km.vy, err: 2, age: 0, first: world.t, snr: 0 }; o.tracks.set(id, k); }
        if (k.q < 0.55 || k.age > 0.3) { k.q = Math.max(k.q, Math.min(0.55, k.q + dt * 0.5)); k.x = km.x; k.y = km.y; k.vx = km.vx; k.vy = km.vy; k.err = km.err + 0.3; k.age = 0; k.shared = world.t; }
      }
    }
  }
}

// True if some enemy has a usable track on the ship.
export function exposure(world, ship) {
  let q = 0;
  for (const s of world.ships) if (s.alive && s.team !== ship.team) { const k = s.tracks.get(ship.id); if (k && !k.decoy && k.age < 1) q = Math.max(q, k.q); }
  return q;
}

// Range at which a cold standard sensor would detect the ship in direction b.
export const seenRange = (s, b) => Math.sqrt(SENS * s.signature(Math.cos(b), Math.sin(b)));
