// All sound is synthesized. Hits play notes from the chord of the music, so the board stays in tune.
const CHORDS = [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 10]];
const hz = n => 220 * 2 ** (n / 12);
export class Audio {
  constructor() { this.on = true; this.volume = 0.7; this.music = 0.6; this.last = {}; this.chord = 0; this.busy = 0; }
  start() {
    if (this.c) { this.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.c = new A(); this.out = c.createGain(); const comp = c.createDynamicsCompressor(); this.out.connect(comp).connect(c.destination);
    const len = c.sampleRate * 2, b = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    this.rev = c.createConvolver(); this.rev.buffer = b; const rg = c.createGain(); rg.gain.value = 0.28; this.rev.connect(rg).connect(this.out);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.mus = c.createGain(); this.mus.connect(this.out); this.mus.connect(this.rev); this.apply(); this.next = c.currentTime + 0.2; this.beat = 0; this.timer = setInterval(() => this.score(), 120);
  }
  apply() { if (!this.c) return; this.out.gain.value = this.on ? this.volume : 0; this.mus.gain.value = this.music * 0.5; }
  tone(f, t, d, g, type = 'sine', to, bend) { const c = this.c, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(to || this.out); if (!to) a.connect(this.rev); o.start(t); o.stop(t + d + 0.02); }
  hiss(t, d, g, f, q = 1) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(a).connect(this.out); s.start(t, Math.random() * 0.5, d); }
  mallet(n, t, g, to) { this.tone(hz(n), t, 0.7, g, 'sine', to); this.tone(hz(n) * 3.98, t, 0.12, g * 0.35, 'sine', to); }
  score() {
    const c = this.c; if (c.state !== 'running') return; if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.3) {
      const b = this.beat++, bar = Math.floor(b / 16); this.chord = CHORDS[bar % 4]; const k = this.chord;
      if (b % 16 === 0) { for (const n of k) this.tone(hz(n - 12), this.next, 4.4, 0.05, 'triangle', this.mus); this.tone(hz(k[0] - 24), this.next, 3.5, 0.16, 'sine', this.mus); }
      const arp = [0, 2, 1, 3, 2, 0, 3, 1]; if (b % 2 === 0 || (this.busy > 0.5 && b % 4 !== 3)) this.mallet(k[arp[(b * 3 + bar) % 8]] + (b % 8 === 4 ? 12 : 0), this.next, 0.07 + this.busy * 0.04, this.mus);
      if (this.busy > 0.5 && b % 4 === 0) this.tone(90, this.next, 0.16, 0.22, 'sine', this.mus, 42);
      this.next += 0.21;
    }
  }
  play(name) {
    if (!this.c || !this.on) return; const t = this.c.currentTime, w = { hit: 0.05, sub: 0.06, kill: 0.04 }[name] || 0.07; if (t - (this.last[name] || 0) < w) return; this.last[name] = t;
    const k = this.chord || CHORDS[0], n = k[Math.floor(Math.random() * k.length)];
    switch (name) {
      case 'sub': this.tone(520, t, 0.07, 0.07, 'triangle', 0, 260); break;
      case 'div': this.hiss(t, 0.22, 0.25, 3800, 3); this.tone(1900, t, 0.3, 0.04, 'triangle', 0, 1500); break;
      case 'add': this.tone(150, t, 0.2, 0.28, 'sine', 0, 60); break;
      case 'blast': this.hiss(t, 0.3, 0.3, 500, 0.7); this.tone(110, t, 0.3, 0.25, 'sine', 0, 45); break;
      case 'root': this.tone(1400, t, 0.35, 0.09, 'sawtooth', 0, 180); this.hiss(t, 0.2, 0.2, 2200); break;
      case 'ddy': this.tone(hz(n + 24), t, 0.5, 0.09, 'triangle', 0, hz(n + 12)); break;
      case 'ln': this.tone(hz(n + 5), t, 0.3, 0.1, 'triangle', 0, hz(n - 7)); break;
      case 'pulse': this.tone(hz(k[0] - 5), t, 1.1, 0.14, 'sine'); this.tone(hz(k[0] + 14), t, 0.8, 0.04, 'sine'); break;
      case 'sum': k.forEach((q, i) => this.mallet(q + 12, t + i * 0.05, 0.08)); break;
      case 'hit': this.mallet(n + 12, t, 0.07); break;
      case 'kill': this.mallet(n + 12, t, 0.13); this.mallet(n + 24, t + 0.06, 0.08); this.hiss(t, 0.12, 0.1, 1600); break;
      case 'elegant': k.forEach((q, i) => this.mallet(q + 24, t + i * 0.055, 0.09)); break;
      case 'leak': this.tone(130, t, 0.6, 0.35, 'sawtooth', 0, 50); this.hiss(t, 0.4, 0.3, 300); break;
      case 'build': this.tone(170, t, 0.16, 0.3, 'sine', 0, 80); this.mallet(k[0] + 12, t + 0.03, 0.12); break;
      case 'upgrade': [0, 1, 2, 3].forEach(i => this.mallet(k[i] + 12, t + i * 0.07, 0.12)); break;
      case 'sell': this.mallet(k[2], t, 0.1); this.mallet(k[0], t + 0.08, 0.1); break;
      case 'click': this.tone(900, t, 0.04, 0.05, 'triangle'); break;
      case 'no': this.tone(150, t, 0.14, 0.1, 'square', 0, 120); break;
      case 'wave': [k[0], k[2], k[0] + 12].forEach((q, i) => this.tone(hz(q), t + i * 0.12, 0.7, 0.13, 'triangle')); break;
      case 'clear': [0, 2, 3].forEach(i => this.mallet(k[i] + 12, t + i * 0.09, 0.14)); break;
      case 'boss': this.tone(55, t, 1.8, 0.4, 'sawtooth', 0, 41); this.hiss(t, 1.2, 0.25, 200); break;
      case 'won': [0, 3, 7, 12, 15, 19, 24].forEach((q, i) => this.mallet(q, t + i * 0.1, 0.16)); break;
      case 'lost': [7, 3, 0, -5].forEach((q, i) => this.tone(hz(q - 12), t + i * 0.22, 0.9, 0.15, 'triangle')); break;
    }
  }
}
