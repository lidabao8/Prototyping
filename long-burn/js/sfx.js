'use strict';

// Synthesized sound, no audio files.
const SFX = {
  ctx: null, master: null, noiseBuf: null, muted: false, volume: 0.6, last: {},
  gaps: { place: 0.05, built: 0.07, line: 0.07, remove: 0.06, bad: 0.15, click: 0.03, launch: 2.5, rumble: 0.9 },

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.level();
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, len);
      const d = this.noiseBuf.getChannelData(0), r = U.rng(7);
      for (let i = 0; i < len; i++) d[i] = r() * 2 - 1;
      this.startHum();
    } catch (e) { this.ctx = null; }
  },

  level() { return this.muted ? 0 : 0.33 * this.volume; },
  setVolume(v) {
    this.volume = U.clamp(v, 0, 1); this.muted = this.volume === 0;
    if (this.ctx) this.master.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.05);
    try { localStorage.setItem('longburn.volume', String(this.volume)); } catch (e) { /* not kept */ }
  },
  recall() { try { const v = parseFloat(localStorage.getItem('longburn.volume')); if (v >= 0) { this.volume = Math.min(1, v); this.muted = v === 0; } } catch (e) { /* default */ } },

  // Two layers that never stop: machines nearby, and the quiet between planets.
  startHum() {
    const c = this.ctx, layer = (freqs, type, cut) => {
      const g = c.createGain(), f = c.createBiquadFilter();
      g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = cut; f.connect(g); g.connect(this.master);
      for (const [q, v] of freqs) { const o = c.createOscillator(), w = c.createGain(); o.type = type; o.frequency.value = q; w.gain.value = v; o.connect(w); w.connect(f); o.start(); }
      return g;
    };
    this.hum = layer([[55, 0.5], [82.7, 0.28], [110.4, 0.16]], 'sawtooth', 210);
    this.pad = layer([[110, 0.4], [164.8, 0.3], [220.6, 0.22], [329.2, 0.1]], 'sine', 900);
    const s = c.createBufferSource(), f = c.createBiquadFilter(); // the hiss of a working floor
    s.buffer = this.noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = 0.6;
    this.hiss = c.createGain(); this.hiss.gain.value = 0; s.connect(f); f.connect(this.hiss); this.hiss.connect(this.master); s.start();
  },
  // floor: how much machinery is in view, 0 to 1. space: 0 on a map, 1 among the planets
  ambience(floor, space) {
    if (!this.ctx || !this.hum) return;
    const t = this.ctx.currentTime;
    this.hum.gain.setTargetAtTime(0.10 * floor, t, 0.6); this.hiss.gain.setTargetAtTime(0.045 * floor, t, 0.6); this.pad.gain.setTargetAtTime(0.05 + 0.07 * space, t, 1.5);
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
      case 'light': this.tone('sine', 1568, 1560, 2.4, 0.05); this.tone('sine', 1047, 1040, 3, 0.06, 0.2); this.tone('sine', 523, 520, 4, 0.08, 0.4); break;
      case 'link': this.tone('sine', 220, 440, 0.4, 0.1); this.noise(0.3, 0.08, 1500, 'bandpass'); break;
    }
  },
};
