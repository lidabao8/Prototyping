'use strict';

// Tiny synthesized sound effects (no audio files needed).
const SFX = {
  ctx: null, master: null, noiseBuf: null, muted: false, last: {},
  gaps: { gat: 0.07, pew: 0.07, cannon: 0.09, boom: 0.08, zap: 0.1, rail: 0.1, mortar: 0.12, arty: 0.1, build: 0.15, breach: 0.1, bigboom: 0.12 },

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
  },

  tone(type, f0, f1, dur, vol) {
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },

  noise(dur, vol, freq, q) {
    const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf;
    f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q || 0.7;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },

  play(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (this.last[name] && now - this.last[name] < (this.gaps[name] || 0.06)) return;
    this.last[name] = now;
    switch (name) {
      case 'gat': this.noise(0.04, 0.12, 3500); break;
      case 'pew': this.tone('square', 900, 400, 0.05, 0.03); break;
      case 'cannon': this.noise(0.16, 0.3, 700); this.tone('sine', 140, 50, 0.15, 0.2); break;
      case 'mortar': this.tone('sine', 220, 90, 0.12, 0.15); break;
      case 'arty': this.tone('triangle', 300, 120, 0.1, 0.12); this.noise(0.08, 0.1, 1500); break;
      case 'boom': this.noise(0.35, 0.35, 500); this.tone('sine', 90, 35, 0.3, 0.25); break;
      case 'bigboom': this.noise(0.7, 0.5, 380); this.tone('sine', 70, 25, 0.6, 0.35); break;
      case 'zap': this.tone('sawtooth', 1400, 300, 0.12, 0.06); this.noise(0.08, 0.08, 6000, 3); break;
      case 'rail': this.tone('sawtooth', 2200, 120, 0.25, 0.08); this.noise(0.2, 0.15, 2500); break;
      case 'build': this.tone('square', 520, 520, 0.06, 0.04); setTimeout(() => this.ctx && this.tone('square', 780, 780, 0.08, 0.04), 70); break;
      case 'breach': this.tone('sine', 300, 900, 0.25, 0.12); break;
      case 'heal': this.tone('sine', 500, 1100, 0.3, 0.1); break;
      case 'smoke': this.noise(0.6, 0.2, 1200); break;
      case 'click': this.tone('square', 1200, 1000, 0.03, 0.04); break;
      case 'launch': this.tone('sawtooth', 120, 240, 0.5, 0.1); this.tone('square', 240, 480, 0.4, 0.04); break;
      case 'alert': this.tone('square', 880, 880, 0.08, 0.05); setTimeout(() => this.ctx && this.tone('square', 660, 660, 0.1, 0.05), 110); break;
    }
  },
};
