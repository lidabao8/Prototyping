'use strict';

// Synthesised sound, no audio files.
const SFX = {
  ctx: null, master: null, noiseBuf: null, muted: false, last: {},
  gaps: { place: 0.05, built: 0.07, line: 0.07, remove: 0.06, bad: 0.15, click: 0.03, launch: 2.5, rumble: 0.9 },

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.2;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, len);
      const d = this.noiseBuf.getChannelData(0), r = U.rng(7);
      for (let i = 0; i < len; i++) d[i] = r() * 2 - 1;
    } catch (e) { this.ctx = null; }
  },

  tone(type, f0, f1, dur, vol, delay) {
    const c = this.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },

  noise(dur, vol, freq, type, delay) {
    const c = this.ctx, t = c.currentTime + (delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf;
    f.type = type || 'lowpass'; f.frequency.value = freq; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t); s.stop(t + dur + 0.02);
  },

  play(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (this.last[name] && now - this.last[name] < (this.gaps[name] || 0.06)) return;
    this.last[name] = now;
    switch (name) {
      case 'place': this.tone('triangle', 330, 220, 0.07, 0.12); this.noise(0.05, 0.12, 900); break;
      case 'built': this.tone('sine', 620, 880, 0.09, 0.07); break;
      case 'line': this.tone('triangle', 500, 640, 0.07, 0.07); break;
      case 'remove': this.tone('triangle', 260, 120, 0.12, 0.12); this.noise(0.1, 0.1, 700); break;
      case 'bad': this.tone('square', 160, 130, 0.12, 0.05); break;
      case 'click': this.tone('sine', 900, 800, 0.035, 0.05); break;
      case 'tech': this.tone('sine', 523, 523, 0.3, 0.1); this.tone('sine', 659, 659, 0.3, 0.1, 0.1); this.tone('sine', 784, 784, 0.5, 0.1, 0.2); break;
      case 'idea': this.tone('sine', 784, 784, 0.2, 0.08); this.tone('sine', 1047, 1047, 0.4, 0.08, 0.12); break;
      case 'launch': this.noise(1.4, 0.3, 420); this.noise(0.9, 0.12, 1600, 'bandpass', 0.05); this.tone('sawtooth', 60, 110, 1.2, 0.06); break;
      case 'ignite': this.noise(3, 0.5, 220); this.tone('sawtooth', 28, 70, 2.6, 0.16); this.tone('sine', 40, 90, 3, 0.25); this.noise(1.6, 0.14, 1400, 'bandpass', 0.6); break;
      case 'rumble': this.noise(1.3, 0.16, 130); this.tone('sine', 46, 44, 1.2, 0.09); break;
      case 'nova': this.noise(6, 0.7, 300); this.tone('sine', 90, 22, 5, 0.4); this.tone('triangle', 1200, 60, 2.2, 0.08); break;
      case 'link': this.tone('sine', 220, 440, 0.4, 0.1); this.noise(0.3, 0.08, 1500, 'bandpass'); break;
    }
  },
};
