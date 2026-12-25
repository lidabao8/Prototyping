// Plays the score. It picks a piece for what happens in the game, writes one bar at a time ahead of the clock, and opens and closes layers on bar lines. Between two pieces it is quiet for a long time.
import { INST, sampleOf } from './synth.js';
import { PIECES, expand, voiceOf } from './score.js';
const R = Math.random, cl = (x, a, b) => Math.max(a, Math.min(b, x)), AHEAD = .7;
export const GAP = { first: 14, title: 9, min: 75, max: 165, build: 6, danger: 60 };   // seconds of quiet
export class Music {
  constructor(snd, out) {
    const C = this.C = snd.ctx, G = v => { const n = C.createGain(); n.gain.value = v; return n; }; this.s = snd; this.bank = snd.bank; this.on = 1; this.gap = 3; this.last = []; this.t = 0; this.bad = 0; this.built = null; this.made = []; this.old = []; this.buildT = 0; this.st = { mode: 'title', danger: 0 };
    // dry and wet meet in a slow tape: the pitch moves by about two cents, and loud notes round off
    this.dry = G(1); this.wet = G(.62); const mix = this.mix = G(1), tape = C.createDelay(.05), sat = C.createWaveShaper(); tape.delayTime.value = .012; for (const [f, d] of [[.47, .00034], [6.1, .000014]]) { const o = C.createOscillator(), g = G(d); o.frequency.value = f; o.connect(g).connect(tape.delayTime); o.start(); }
    const cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) cv[i] = Math.tanh((i / 512 - 1) * 1.6) / 1.44; sat.curve = cv; const pre = G(1 / 1.6); // tanh(.9 x) / .9, as in tools/audio.cjs
    this.dry.connect(mix); this.wet.connect(mix); mix.connect(tape).connect(pre).connect(sat).connect(out); this.hall = C.createConvolver(); this.hall.normalize = false; this.hall.connect(this.wet); this.ch = {}; this.room();
  }
  room() { const b = this.bank.get('room', ['hall', this.C.sampleRate], 5); if (b) { this.hall.buffer = b; this.hasRoom = 1; } }
  chan(i, P) { const k = i, c = P.ch[k]; if (c) return c; const C = this.C, n = C.createGain(), w = C.createGain(); n.connect(P.out); w.gain.value = INST[i].wet * P.wet; n.connect(w).connect(P.send); return P.ch[k] = n; }
  // --- one piece
  want(ev, pr) { let ok = 1; for (const e of ev) if (!this.bank.get('note', [e.i, sampleOf(e.i, e.m)[0]], pr)) ok = 0; return ok; }
  prepare(id, o) { const P = expand(id, { seed: 1, ...o }); for (const b of P.bars) this.want(b.ev, 2); }       // makes all samples of a piece early
  begin(id, o = {}) {
    const C = this.C, P = expand(id, { world: this.st.world, seed: R() * 1e9 | 0, ...o }); P.out = C.createGain(); P.send = C.createGain(); P.out.connect(this.dry); P.send.connect(this.hall); P.ch = {}; P.k = 0; P.at = o.at ?? 0; P.wait0 = C.currentTime; P.src = []; this.p = P; this.last = [id, ...this.last].slice(0, 3); this.want(P.bars[0].ev, 4); if (P.bars[1]) this.want(P.bars[1].ev, 3); this.s.onmusic?.(P.n, id); return P;
  }
  cut(sec = 2, at = this.C.currentTime) { const P = this.p; if (!P) return; for (const n of [P.out, P.send]) n.gain.setTargetAtTime(0, at, sec / 3); for (const v of P.src) if (v.end > at + sec * 1.6) try { v.n.stop(at + sec * 1.6); } catch { } this.old.push([P, at + sec * 1.6 + 1]); this.p = null; }
  leave(sec) { const P = this.p; if (P) this.cut(sec ?? P.spb * P.beats * .7, Math.max(this.C.currentTime, P.at ? P.at - .05 : 0)); }  // at the next bar line
  layer(y) { const s = this.st, d = s.danger || 0; return !y ? 1 : y === 'day' ? (s.night ? .3 : 1) : y === 'night' ? (s.night ? 1 : .35) : y === 'out' ? (s.out ? 1 : .45) : y === 't2' ? cl((d - .3) * 3, 0, 1) : y === 't3' ? cl((d - .62) * 4, 0, 1) : 1; }
  note(P, t, e, k) {
    const C = this.C, [sm, sp] = sampleOf(e.i, e.m), b = this.bank.get('note', [e.i, sm], 4); if (!b || !P.out) return; const v = voiceOf(e, P.spb), now = C.currentTime; if (t < now) { if (!v.long || t + v.t < now + .3) return; v.t -= now + .02 - t; t = now + .02; }
    const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), p = C.createStereoPanner(), G = v.g * k, end = t + v.t + v.r * 1.7; s.buffer = b; s.loop = !!v.long; s.playbackRate.value = sp; f.type = 'lowpass'; f.frequency.value = v.cut; f.Q.value = -3; p.pan.value = v.p;
    if (v.a) { g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(G, t + v.a); } else g.gain.value = G; g.gain.setTargetAtTime(0, t + v.t, v.r / 3); s.connect(f).connect(g).connect(p).connect(this.chan(e.i, P)); if (v.long) s.start(t, R() * 3); else s.start(t); s.stop(end); P.src.push({ n: s, end }); this.notes = (this.notes || 0) + 1; }
  play() { // called each frame
    const P = this.p, C = this.C; if (!P) return; const now = C.currentTime;
    if (!P.at) { const ok = this.want(P.bars[0].ev, 4) & (P.bars[1] ? this.want(P.bars[1].ev, 3) : 1); if (!ok && now - P.wait0 < 4 || !this.hasRoom && now - P.wait0 < 4) return; P.at = now + .15; }
    if (P.at - now > AHEAD) { if (P.k < P.bars.length) this.want(P.bars[P.k].ev, 4); return; }
    if (P.loop && P.k >= P.loop && !P.ending) P.k = 2; if (P.k >= P.bars.length) { if (now > P.at + 5) { this.finish(P); } return; }
    if (P.src.length > 80) P.src = P.src.filter(v => v.end > now); const b = P.bars[P.k++], lv = {}; for (const e of b.ev) { const k = lv[e.y] ??= this.layer(e.y); if (k > .03) this.note(P, P.at + e.b * P.spb, e, k); } P.at += b.n * P.spb; for (let i = 0; i < 2; i++) { const n = P.bars[P.k + i]; if (n) this.want(n.ev, 3 - i); }
  }
  finish(P) { P.out.disconnect(); P.send.disconnect(); if (this.p === P) this.p = null; this.gap = this.st.mode === 'title' ? GAP.title : P.id === 'breach' ? GAP.danger : GAP.min + R() * (GAP.max - GAP.min); }
  // --- what to play
  pick() { const s = this.st, w = s.world, own = Object.values(PIECES).find(p => p.world === w)?.id; if (s.mode === 'title') return this.last[0] === 'title' && own ? own : 'title'; if (!this.heard && own) { this.heard = 1; return own; }
    const L = Object.values(PIECES).filter(p => (p.use === (s.night ? 'night' : 'day') || p.world === w) && !this.last.slice(0, 2).includes(p.id)); return L[R() * L.length | 0]?.id || 'title'; }
  wonder(kind = 'find') { const s = this.st; if (!this.on || !PIECES[kind] || s.mode !== 'play' || s.danger > .5 || s.dark || this.fixed() || this.t - (this.wt ?? -1e9) < 150 || PIECES[this.p?.id]?.use === 'wonder') return 0; this.wt = this.t; this.leave(2.4); this.next = { id: kind, t: this.t + 1.2 }; this.bank && this.prepare(kind, { world: s.world }); return 1; }
  fixed() { return this.p && (this.p.id === 'depart' || this.p.id === 'ending'); }
  // sec: seconds until the engine starts. n: number of the burn. Bar 4 of the piece starts with the engine.
  depart(sec, n = 1) { if (!this.on) return; this.cut(1.2); const P = this.begin('depart', { world: this.st.world, burn: n }); P.at = this.C.currentTime + sec - 4 * P.beats * P.spb; if (P.at <= 0) P.at = .001; }
  cutoff() { const P = this.p; if (P?.id !== 'depart') return; const i = P.bars.findIndex(b => b.s === 'T'); for (const v of P.src) if (v.end > this.C.currentTime + 1.2) try { v.n.stop(this.C.currentTime + 2.4); } catch { } const now = this.C.currentTime; for (const k in P.ch) { P.ch[k].gain.setTargetAtTime(0, now, .5); } P.ch = {}; P.k = i; P.at = now + 1.4; }
  ending(sec = 14) { this.cut(2.5); const P = this.begin('ending', { world: this.st.world, at: 0 }); P.at = Math.max(.001, this.C.currentTime + sec - 3 * P.beats * P.spb); }
  tick(dt, st) {
    Object.assign(this.st, st); const s = this.st; this.t += dt; if (!this.hasRoom) this.room(); while (this.old.length && this.C.currentTime > this.old[0][1]) { const P = this.old.shift()[0]; P.out.disconnect(); P.send.disconnect(); } if (!this.on && !this.fixed()) { if (this.p) this.cut(1.5); return; }
    if (this.mode !== s.mode) { this.mode = s.mode; this.next = null; if (!this.fixed()) { this.cut(3); this.gap = s.mode === 'title' ? .5 : GAP.first; this.heard = 0; } this.built = null; }
    if (s.mode === 'play' && !this.fixed()) {
      if (s.built != null) { if (this.built != null && s.built > this.built) for (let i = this.built; i < s.built; i++) this.made.push(this.t); this.built = s.built; if (this.made.length > 6) this.made.shift(); }
      this.bad = s.danger >= .6 ? this.bad + dt : Math.max(0, this.bad - dt * .5); const B = this.p?.id === 'breach'; this.tired = Math.max(0, (this.tired || 0) + (B ? dt : -dt * .7));
      if (B) { this.calm = s.danger < .35 ? (this.calm || 0) + dt : 0; if ((this.calm > 5 || this.tired > 230) && !this.p.ending) { this.p.ending = 1; this.p.k = this.p.loop; this.bad = 0; } }
      else if (this.bad > 1.6 && this.tired < 60 && !s.dark) { this.leave(1.5); this.next = { id: 'breach', t: this.t + 1 }; this.bad = 0; this.calm = 0; }
      if (s.dark && this.p && !B) this.leave(3);
      if (!this.p && !this.next && !s.dark && s.danger < .5) { const n = this.made.filter(t => this.t - t < 100).length; if (n >= 3 && this.t - (this.buildT || -1e9) > 420) { this.buildT = this.t; this.made.length = 0; this.next = { id: R() < .5 ? 'fit' : 'torque', t: this.t + GAP.build }; } }
    }
    if (this.next && this.t >= this.next.t) { const id = this.next.id; this.next = null; this.cut(1); this.begin(id); }
    else if (!this.p && !this.next && !s.hold) { this.gap -= dt; if (this.gap <= 0 && !(s.mode === 'play' && (s.dark || s.danger >= .5))) this.begin(this.pick()); }
    this.play();
  }
}
