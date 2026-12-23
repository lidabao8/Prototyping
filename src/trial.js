// Time trial: one sector, always the same rocks, a standard ship, and a ghost of your best flight.
import * as T from 'three';
import { SECTORS, startOf } from './sectors.js';
export const MEDAL = ['', 'bronze', 'silver', 'gold'], seedOf = i => 4001 + i * 37;
export const goals = i => { const s = SECTORS[i], k = s.len / s.speed; return [k * 0.97, k * 0.76, k * 0.62].map(t => Math.round(t * 2) / 2); }; // bronze, silver, gold in seconds
export const medal = (i, t) => goals(i).filter(g => t <= g).length;
export const secs = t => t.toFixed(2) + ' s';
const STEP = 0.2, N = 7, a = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion();
export class Trial {
  constructor(i, best) { this.i = i; this.end = startOf(i) + SECTORS[i].len; this.best = best?.g?.length > N * 4 ? best : null; this.g = []; this.k = 0; this.gap = null; }
  record(t, P) { if (this.g.length / N * STEP > t) return; this.g.push(...[P.p.x, P.p.y, P.p.z].map(x => Math.round(x * 10)), ...[P.q.x, P.q.y, P.q.z, P.q.w].map(x => Math.round(x * 1000))); }
  // Pose of the ghost at time t; null after its finish
  pose(t) { const G = this.best?.g; if (!G) return null; const f = t / STEP, i = Math.floor(f), n = G.length / N; if (i + 1 >= n) return null; const j = i * N, l = j + N; a.set(G[j], G[j + 1], G[j + 2]).divideScalar(10).lerp(b.set(G[l], G[l + 1], G[l + 2]).divideScalar(10), f - i); q.set(G[j + 3], G[j + 4], G[j + 5], G[j + 6]).normalize().slerp(q2.set(G[l + 3], G[l + 4], G[l + 5], G[l + 6]).normalize(), f - i); return { p: a, q }; }
  // Seconds behind (+) or ahead (−) of the ghost at the same place
  compare(t, d) { const G = this.best?.g; if (!G) return null; const n = G.length / N; while (this.k + 1 < n - 1 && -G[(this.k + 1) * N + 2] / 10 < d) this.k++; const z0 = -G[this.k * N + 2] / 10, z1 = -G[(this.k + 1) * N + 2] / 10; return this.gap = t - (this.k + T.MathUtils.clamp((d - z0) / (z1 - z0 || 1), 0, 1)) * STEP; }
}
