// One step of a world: climate, plants, fire, people, borders, fronts, cultures.
// People are a density that flows over the land. Nobody is simulated one by one.
import { clamp, topo, rand } from './math.js';
import { AGES, FIRST_WILD, UNDEAD, GOO, HIVE, DEMON, WILD } from './data.js';
import { baseTemp, moisture, refreshSea } from './bodies.js';

const N8 = () => new Float32Array(256);
const tech = N8(), att = N8(), def = N8(), grow = N8(), bless = N8(), loss = N8(), popN = N8(), areaN = N8(), rich = N8(), ax = N8(), ay = N8(), az = N8(), aimed = new Uint8Array(256), culM = new Uint8Array(256), relM = new Uint8Array(256), alive = new Uint8Array(256), spread = N8();
const cT = N8(), cTol = N8(), cG = N8(), cGrow = N8(), cDry = N8(), cSum = N8(), cCnt = N8();
export const people = (b) => (b.R / 10) ** 2 * (80 / b.N) ** 2; // weight of one sample

export function habit(S, b, i, c, t) {
  if (b.h[i] < b.sea || b.lava[i] > 0.15) return 0; const C = S.cultures[c]; if (!C) return 0;
  const dT = Math.abs(b.temp[i] - C.temp) / (C.tol + t * 2.4), ok = b.air > 0.24 && !b.tox ? 1 : 0;
  const food = S.laws.hunger ? Math.min(1, b.veg[i] * 0.8 + b.fauna[i] * 0.35 + (C.dry ? 0.35 : 0) + 0.12 + Math.min(0.3, t * 0.04)) : 1;
  let h = Math.max(0, 1 - dT * dT) * ok * (0.12 + 0.88 * food) * (1 - 0.6 * Math.max(0, C.g > b.g ? 0 : 0));
  if (t >= 7) h = Math.max(h, 0.2 + (t - 7) * 0.07);
  return h * (1 - Math.min(0.95, b.rad[i]));
}

export function pass(S, b, dt) {
  const T = topo(b.N), { n, nb, dir } = T, { h, toff, wet, veg, temp, pop, ctl, own, cul, rel, cit, fire, lava, rad, inf, fauna, exo, exs, sea } = b, W = people(b), age = AGES[b.age], cities = S.cities, laws = S.laws;
  if (b.seaDirty) refreshSea(b);
  dt = Math.min(dt, 3); moisture(b, T, Math.min(1, dt * 0.3));
  let R = (S.rng ^ 0x5bd1e995) | 0; const rnd = () => { R = Math.imul(R, 1664525) + 1013904223 | 0; return (R >>> 8) / 16777216; }; rand(S);
  popN.fill(0); areaN.fill(0); loss.fill(0); rich.fill(0); aimed.fill(0); alive.fill(0); cSum.fill(0); cCnt.fill(0);
  for (let k = 1; k < 256; k++) {
    const q = S.nations[k]; if (!q || q.dead) continue; alive[k] = 1; tech[k] = q.tech;
    if (k >= FIRST_WILD) { const v = b.vigor?.[k] || 0; att[k] = WILD[k].power * v; def[k] = WILD[k].power * v * 0.9; spread[k] = v > 0.35 ? WILD[k].spread : -0.3; grow[k] = 0; continue; }
    const f = q.force[b.id] || 0, F = Math.max(9, b.frontOf[k]), m = (1 + q.tech * 0.32) * (S.cultures[q.cul]?.war || 1) * (q.bless > 0 ? 1.25 : 1) * (q.curse > 0 ? 0.75 : 1);
    att[k] = f * m / F; def[k] = att[k] + 0.09 * m; spread[k] = laws.expansion ? 1 : 0; culM[k] = q.cul; relM[k] = q.rel; grow[k] = (q.curse > 0 ? 0.4 : 1) * (q.bless > 0 ? 1.4 : 1);
    const a = q.aim[b.id]; if (a) { aimed[k] = 1; ax[k] = a.d[0]; ay[k] = a.d[1]; az[k] = a.d[2]; }
  }
  for (let k = 1; k < 256; k++) { const c = S.cultures[k]; if (c) { cT[k] = c.temp; cTol[k] = c.tol; cGrow[k] = c.grow; cDry[k] = c.dry ? 0.35 : 0; } }
  const adj = {}, front = {}, tb = baseTemp(S, b) + 14 + age.temp, okAir = b.air > 0.24 && !b.tox ? 1 : 0, z0 = Math.max(sea, -0.25), blood = S.fx.length < 220;
  const cityPop = {}, minC = Math.cos(Math.min(1, 2.15 / b.R)), citK = 0.5 * (b.R / 0.62) ** 2; let cand = -1, best = 0; const fo = b.frontOf; fo.fill(0);
  const dirX = cities;
  for (let i = 0, k = 0, d = 0; i < n; i++, k += 4, d += 3) {
    const y = dir[d + 1], t = temp[i] = tb - 45 * y * y + toff[i] - 35 * Math.max(0, h[i] - z0) + (lava[i] > 0.3 ? 60 : 0); if (toff[i] !== 0) { toff[i] *= 1 - 0.006 * dt; if (Math.abs(toff[i]) < 0.05) toff[i] = 0; }
    const a = nb[k], e = nb[k + 1], u = nb[k + 2], v = nb[k + 3];
    if (lava[i] > 0) {
      if (lava[i] > 0.35) for (let q = 0; q < 4; q++) { const j = nb[k + q]; if (h[j] < h[i] && lava[j] < lava[i] - 0.1) { const m = Math.min(0.25, lava[i] * 0.16 * dt); lava[j] += m; lava[i] -= m; } }
      lava[i] -= dt * (h[i] < sea ? 0.6 : 0.045); h[i] += dt * 0.004 * lava[i]; veg[i] = 0; if (h[i] < sea && lava[i] > 0.1) { h[i] += 0.03 * dt; b.seaDirty = true; } if (lava[i] < 0) lava[i] = 0;
      if (rnd() < 0.2 * dt) { const j = nb[k + (rnd() * 4 | 0)]; if (veg[j] > 0.2) fire[j] = 1; }
    }
    if (rad[i] > 0) rad[i] = Math.max(0, rad[i] - 0.012 * dt);
    if (h[i] < sea) { veg[i] = 0; if (own[i]) { ctl[i] -= dt; if (ctl[i] <= 0) { own[i] = 0; ctl[i] = 0; } } pop[i] *= 0.5; fire[i] = 0; exs[i] = 0; exo[i] = 0; continue; }
    const w = clamp(wet[i] + age.wet), g = (t > -8 && t < 52 ? 1 - ((t - 22) / 30) ** 2 : 0) * Math.min(1, w * 1.7) * okAir * (1 - Math.min(1, rad[i] * 1.5));
    const X = exo[i], Xs = exs[i]; let gv = Math.max(0, g); if (X === 5) gv = Math.max(gv, Xs * 0.9); else if (X === 1 || X === 6) gv = Math.max(gv, Xs * 0.75); else if (X === 4 || X === 2) gv *= 1 - Xs;
    const va = (veg[a] + veg[e] + veg[u] + veg[v]) * 0.25; gv *= 1 - Math.min(0.55, pop[i] * 0.6);
    veg[i] = clamp(veg[i] + dt * (0.09 * veg[i] * (gv - veg[i]) + 0.05 * Math.max(0, va - veg[i]) * gv - (gv < veg[i] ? 0.03 * (veg[i] - gv) : 0)));
    if (fauna[i] > 0.002 || rnd() < 0.05) { const fa = (fauna[a] + fauna[e] + fauna[u] + fauna[v]) * 0.25; fauna[i] = clamp(fauna[i] + dt * (0.08 * fauna[i] * (veg[i] * 0.9 - fauna[i] - pop[i] * 0.8) + 0.06 * (fa - fauna[i]))); }
    // strange biomes creep outward and fade with distance from their seed
    let xm = 0, xo = 0; for (let q = 0; q < 4; q++) { const j = nb[k + q]; if (exs[j] > xm) { xm = exs[j]; xo = exo[j]; } }
    if (xm > 0.12) { if (xo === X || Xs < 0.1) { if (xm - 0.045 > Xs && rnd() < 0.25 * dt) { exo[i] = xo; exs[i] = Math.min(xm - 0.045, Xs + 0.15); } } }
    if (X === 4 && Xs > 0.5 && rnd() < 0.004 * dt) fire[i] = 1;
    if (fire[i] > 0) {
      veg[i] = Math.max(0, veg[i] - fire[i] * 0.5 * dt); fauna[i] *= 1 - 0.3 * dt; pop[i] *= 1 - 0.1 * fire[i] * dt; fire[i] -= dt * (0.25 + w * 0.9 + (veg[i] < 0.08 ? 1 : 0)); if (fire[i] < 0) fire[i] = 0;
      if (rnd() < 0.55 * dt) { const j = nb[k + (rnd() * 4 | 0)]; if (fire[j] === 0 && veg[j] > 0.35 && wet[j] < 0.75 && h[j] >= sea) fire[j] = 1; }
    }
    let o = own[i]; if (o && !alive[o]) { own[i] = 0; ctl[i] = 0; cit[i] = 0; o = 0; }
    let c = cul[i], p = pop[i];
    if (!o) {
      if (p > 0) { p -= dt * 0.12 * p; if (p < 0.01) p = 0; pop[i] = p; }
      // empty land: the neighbor with the strongest hold claims it
      let s1 = 0, who = 0, from = 0; for (let q = 0; q < 4; q++) { const j = nb[k + q], z = own[j]; if (z && ctl[j] > 0.5 && spread[z] > 0) { if (!who) { who = z; from = j; s1 = ctl[j]; } else if (z === who) { s1 += ctl[j]; if (pop[j] > pop[from]) from = j; } } }
      if (who) {
        if (who >= FIRST_WILD) { own[i] = who; ctl[i] = 0.03 * s1; cit[i] = 0; }
        else { const cc = cul[from]; let H = hab(t, cc, tech[who], i); if (H > 0.05 && pop[from] > 0.018 && rnd() < dt * s1 * (0.6 + 1.6 * H)) { own[i] = who; ctl[i] = 0.02; cit[i] = cit[from]; if (p < 0.02 || !c) { cul[i] = cc; rel[i] = rel[from]; } } }
      }
      continue;
    }
    const wild = o >= FIRST_WILD;
    if (wild) {
      p *= 1 - (o === UNDEAD ? 0.25 : 0.4) * dt; if (p < 0.004) p = 0; pop[i] = Math.max(0, p);
      if (o === GOO) { veg[i] = Math.max(0, veg[i] - 0.4 * dt); h[i] -= 0.0025 * dt; b.seaDirty = true; } else if (o === DEMON && ctl[i] > 0.6) { exo[i] = 4; exs[i] = Math.min(0.9, exs[i] + 0.1 * dt); } else if (o === UNDEAD) veg[i] *= 1 - 0.02 * dt;
      ctl[i] += dt * spread[o] * 0.35 * (1 - ctl[i] * 0.9);
    } else {
      if (!c || !S.cultures[c]) c = cul[i] = culM[o];
      let H = hab(t, c, tech[o], i); const C = cit[i] ? dirX[cit[i]] : null; let boost = 1;
      if (C && C.n === o && C.pid === b.id) { const q = C.d[0] * dir[d] + C.d[1] * y + C.d[2] * dir[d + 2]; boost = 1 + 3.1 * Math.exp((q - 1) * citK); cityPop[C.id] = (cityPop[C.id] || 0) + p; if (q < minC && p * (0.6 + rnd()) > best && p > 0.13 && ctl[i] > 0.8) { best = p; cand = i; } ctl[i] += dt * (0.3 + p * 0.9 + 0.04 * tech[o]) * (1 - ctl[i]) * (0.4 + H) * (H > 0.03 ? 1 : -0.4); }
      else { cit[i] = 0; for (let q = 0; q < 4; q++) { const j = nb[k + q]; if (own[j] === o && cit[j] && cities[cit[j]] && cities[cit[j]].n === o) { cit[i] = cit[j]; break; } } if (!cit[i]) { ctl[i] -= 0.04 * dt; if (p > best && p > 0.2) { best = p; cand = i; } } }
      const K = Math.max(0.0001, H * (0.2 + 0.036 * tech[o]) * boost * age.grow * (X === 1 ? 1 + Xs * 0.4 : X === 2 ? 1 - Xs * 0.8 : 1));
      let pa = 0; for (let q = 0; q < 4; q++) { const j = nb[k + q]; pa += own[j] === o ? pop[j] : p; } pa *= 0.25;
      p += dt * (0.17 * cGrow[c] * grow[o] * p * (1 - p / K) + (0.3 + 0.03 * tech[o]) * (pa - p)); if (p > K * 1.05) p -= dt * 0.12 * (p - K);
      if (b.surge > 0 && t > 30) p *= 1 - 0.02 * dt;
      if (inf[i] !== 0) {
        if (inf[i] > 0) { inf[i] += 0.4 * dt; p *= 1 - 0.13 * dt * inf[i]; const j = nb[k + (rnd() * 4 | 0)]; if (inf[j] === 0 && pop[j] > 0.04 && rnd() < dt * (0.5 + pop[j])) inf[j] = 0.05; if (inf[i] >= 1) inf[i] = -1; }
        else inf[i] = Math.min(0, inf[i] + 0.02 * dt);
      }
      if (rad[i] > 0.1) p *= 1 - rad[i] * 0.15 * dt;
      if (!(p > 0.002)) p = 0.002; if (p > 2) p = 2; pop[i] = p;
      // ideas follow majorities, so their edges stay smooth too
      const q1 = nb[k + (rnd() * 4 | 0)], q2 = nb[k + (rnd() * 4 | 0)];
      if (q1 !== q2 && own[q1] && own[q2] && own[q1] < FIRST_WILD) { const r1 = rel[q1], c1 = cul[q1]; if (r1 && r1 === rel[q2] && r1 !== rel[i] && rnd() < dt * (r1 === relM[o] ? 0.16 : 0.03)) rel[i] = r1; if (c1 && c1 === cul[q2] && c1 !== c && rnd() < dt * (c1 === culM[o] ? 0.035 : 0.004)) cul[i] = c1; }
      popN[o] += p; if (X === 3) rich[o] += Xs * p; cSum[c] += t * p; cCnt[c] += p;
    }
    areaN[o]++;
    // borders and fronts
    let foe = 0, A = 0, fj = 0;
    for (let q = 0; q < 4; q++) { const j = nb[k + q], z = own[j]; if (z && z !== o) { const key = o * 256 + z; adj[key] = (adj[key] || 0) + 1; if (S.hostile[key]) { let f = att[z] * (0.35 + 0.65 * ctl[j]); if (aimed[z]) { const m = ax[z] * dir[d] + ay[z] * y + az[z] * dir[d + 2]; f *= 0.6 + 1.7 * Math.exp((m - 1) * 28); } if (f > A) { A = f; foe = z; fj = j; } } } }
    if (foe) {
      const key = o * 256 + foe; front[key] = (front[key] || 0) + 1; fo[o]++; const D = def[o] * (1 + Math.max(0, h[i] - z0) * 0.8 + p * 0.35), adv = (A - D * 0.98) / (A + D + 0.03) + (rnd() - 0.5) * 0.5;
      loss[o] += A * 0.05; loss[foe] += D * 0.04;
      if (adv > 0) { ctl[i] -= adv * dt * 1.7; pop[i] *= 1 - 0.05 * dt * adv; }
      if (blood && rnd() < 0.09 * dt) S.fx.push({ k: 'battle', pid: b.id, d: [dir[d], y, dir[d + 2]], t: Math.max(tech[o], tech[foe]) });
      if (rnd() < 0.03 * dt) { if (veg[i] > 0.3) fire[i] = 1; }
      if (ctl[i] <= 0) { if (o === UNDEAD && b.vigor) b.vigor[UNDEAD] -= 0.0002; if (foe === UNDEAD && b.vigor) b.vigor[UNDEAD] = Math.min(1.1, b.vigor[UNDEAD] + 0.0006); own[i] = foe; ctl[i] = 0.14; cit[i] = foe >= FIRST_WILD ? 0 : cit[fj]; if (foe >= FIRST_WILD) pop[i] *= 0.3; if (!wild && foe < FIRST_WILD) S.taken[foe * 256 + o] = (S.taken[foe * 256 + o] || 0) + 1; }
    } else if (ctl[i] <= 0) { own[i] = 0; ctl[i] = 0; cit[i] = 0; }
    if (ctl[i] > 1) ctl[i] = 1;
  }
  function hab(t, c, tc, i) {
    if (lava[i] > 0.15) return 0; const dT = Math.abs(t - cT[c]) / (cTol[c] + tc * 2.4), food = laws.hunger ? Math.min(1, veg[i] * 0.8 + fauna[i] * 0.35 + cDry[c] + 0.12 + Math.min(0.3, tc * 0.04)) : 1;
    let H = Math.max(0, 1 - dT * dT) * okAir * (0.12 + 0.88 * food); if (tc >= 7) H = Math.max(H, 0.2 + (tc - 7) * 0.07); return H * (1 - Math.min(0.95, rad[i]));
  }
  S.rng = (S.rng + R) | 0;
  if (b.vigor) for (const k in b.vigor) { b.vigor[k] -= dt * (k == GOO ? 0.012 : 0.0035); if (b.vigor[k] <= 0.02 || (!areaN[k] && b.vigor[k] < 0.9)) delete b.vigor[k]; }
  b.adj = adj; b.front = front; let total = 0, area = 0;
  for (let k = 1; k < FIRST_WILD; k++) { const q = S.nations[k]; if (!q || q.dead) continue; if (areaN[k]) { q.by[b.id] = { pop: popN[k] * W, area: areaN[k] * W, rich: rich[k] * W, front: fo[k] }; total += popN[k] * W; area += areaN[k]; } else delete q.by[b.id]; if (loss[k] && q.force[b.id]) { const l = Math.min(q.force[b.id] * 0.12 * dt, loss[k] * dt); q.force[b.id] -= l; q.lost += l; q.exh += l * 0.0022; } }
  for (let k = 1; k < 256; k++) if (cCnt[k] > 3 && S.cultures[k]) { const c = S.cultures[k]; c.lived = cSum[k] / cCnt[k]; c.size = cCnt[k] * W; if (laws.evolution) { c.temp += (c.lived - c.temp) * 0.0012 * dt; } }
  for (const c of cities) if (c && c.pid === b.id) c.pop = (cityPop[c.id] || 0) * W;
  b.stats.pop = total; b.stats.area = area / n; return cand;
}
export { HIVE };
