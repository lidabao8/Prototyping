// All sound is made in code: a low drone, impacts, and bells.
export class Audio {
  constructor() { this.on = true; this.last = 0; }
  start() { if (this.c) { this.c.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(), m = this.m = c.createGain(); m.gain.value = this.on ? 0.5 : 0; m.connect(c.destination); const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    const g = c.createGain(); g.gain.value = 0.05; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; f.connect(g); g.connect(m); for (const [h, v] of [[55, 1], [82.4, 0.7], [110.3, 0.5], [164.8, 0.22], [220.6, 0.12]]) { const o = c.createOscillator(), q = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o.frequency.value = h; q.gain.value = v; l.frequency.value = 0.03 + Math.random() * 0.06; lg.gain.value = v * 0.5; l.connect(lg); lg.connect(q.gain); o.connect(q); q.connect(f); o.start(); l.start(); } }
  set(on) { this.on = on; if (this.m) this.m.gain.setTargetAtTime(on ? 0.5 : 0, this.c.currentTime, 0.1); }
  ok(gap = 0.05) { if (!this.c || !this.on || document.hidden) return false; const t = this.c.currentTime; if (t - this.last < gap) return false; this.last = t; return true; }
  hiss(v, f0, f1, len) { const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(f); f.connect(g); g.connect(this.m); s.start(t, Math.random()); s.stop(t + len); }
  boom(s = 1) { if (!this.ok(0.08)) return; this.hiss(Math.min(0.9, 0.25 + s * 0.2), 900, 40, 0.8 + s * 0.6); }
  hit(v = 0.5, p = 1) { if (v < 0.05 || !this.ok(0.07)) return; this.hiss(v * 0.4, 2600 * p, 200, 0.4); }
  tone(f, v, len, when = 0) { const c = this.c, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(g); g.connect(this.m); o.start(t); o.stop(t + len); }
  chime(bad) { if (!this.ok()) return; (bad ? [196, 233, 277] : [523, 659, 988]).forEach((f, i) => this.tone(f, 0.09, 1.3, i * 0.07)); }
  tick() { if (this.ok(0.03)) this.tone(720, 0.04, 0.07); }
}
