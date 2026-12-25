// The store of samples. It makes them when they are needed, in a worker. Without a worker it makes them in small slices on the main thread.
import { INST, RATE as NOTE, makeNote, room } from './synth.js';
import { RATE, render, SFX, LOOPS } from './sfx.js';
export function* make(k, a) {
  if (k === 'room') return yield* room(a[1], a[0]); if (k === 'sfx') { yield; return [render(a[0], a[1])]; }
  const x = yield* makeNote(a[0], a[1]); if (!INST[a[0]].long) return [x]; const h = x.length / 2, y = new Float32Array(x.length); y.set(x.subarray(h)); y.set(x.subarray(0, h), h); return [x, y]; } // a held note is stereo: the right side is the same tone from another place
const rate = (k, a) => k === 'sfx' ? RATE : k === 'note' ? NOTE : a[1];
export class Bank {
  constructor(ctx) { this.ctx = ctx; this.m = new Map(); this.q = []; this.busy = 0; this.id = 0; this.wait = {}; this.bytes = 0; this.max = 72e6;
    if (!ctx.silent && typeof Worker !== 'undefined') try { const w = this.w = new Worker(new URL('./synth-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => { const j = this.wait[e.data.id]; delete this.wait[e.data.id]; this.busy--; if (j) this.put(j, e.data.d); this.pump(); }; w.onerror = e => { e.preventDefault?.(); if (this.w) { this.w = null; this.busy = 0; this.q.unshift(...Object.values(this.wait)); this.wait = {}; this.pump(); } }; } catch { this.w = null; } }
  // The buffer, or null if it is not ready. pr: a higher number is made first.
  get(k, a, pr = 0) { const id = k + a.join(), e = this.m.get(id); if (e) { e.t = this.ctx.currentTime; if (!e.b && !e.bad && pr > e.pr) { e.pr = pr; this.sort = 1; } return e.b || null; } const j = { id, k, a, pr, b: null, t: this.ctx.currentTime }; this.m.set(id, j); if (this.ctx.silent) return j.b = { duration: k === 'sfx' ? (LOOPS[a[0]] || SFX[a[0]]).sec : 5 }; // for tests of the rules: no samples, only their length
    this.q.push(j); this.sort = 1; this.pump(); return null; }
  put(j, d) { if (!d) { j.bad = 1; return; } const b = this.ctx.createBuffer(d.length, d[0].length, rate(j.k, j.a)); d.forEach((x, i) => b.copyToChannel ? b.copyToChannel(x, i) : b.getChannelData(i).set(x)); j.b = b; j.n = d.length * d[0].length * 4; j.t = this.ctx.currentTime; if (j.k === 'note') { this.bytes += j.n; if (this.bytes > this.max) this.trim(); } }
  trim() { const L = [...this.m.values()].filter(e => e.k === 'note' && e.b).sort((a, b) => a.t - b.t), now = this.ctx.currentTime; for (const e of L) { if (this.bytes < this.max * .7 || now - e.t < 30) break; this.bytes -= e.n; this.m.delete(e.id); } }
  next() { if (this.sort) { this.q.sort((a, b) => a.pr - b.pr); this.sort = 0; } return this.q.pop(); }
  pump() { if (this.w) { while (this.busy < 2 && this.q.length) { const j = this.next(), id = ++this.id; this.wait[id] = j; this.busy++; this.w.postMessage({ id, k: j.k, a: j.a }); } return; } if (this.timer) return; this.timer = setTimeout(() => { this.timer = 0; const t = performance.now(); do { if (!this.g) { const j = this.next(); if (!j) return; this.g = make(j.k, j.a); this.j = j; } let r; try { r = this.g.next(); } catch (e) { console.error(e); r = { done: 1 }; } if (r.done) { this.put(this.j, r.value); this.g = null; } } while (performance.now() - t < 4); this.pump(); }, 12); }
}
