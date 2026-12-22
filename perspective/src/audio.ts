/** All sound is synthesised: a slow modal pad, wind, and small bells. */
const SCALES = [[0, 2, 5, 7, 9], [0, 2, 4, 7, 11], [0, 3, 5, 7, 10]];

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode; private echo!: GainNode; private stone!: GainNode;
  private next = 0; private root = 50; private scale = SCALES[0]; private step = 0;
  on = true;

  /** Browsers allow sound only after a gesture. */
  wake() {
    if (this.ctx) { if (this.on && this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    try { this.ctx = new AudioContext(); } catch { return; }
    const c = this.ctx;
    this.out = c.createGain(); this.out.gain.value = this.on ? 0.55 : 0; this.out.connect(c.destination);
    const delay = c.createDelay(2), back = c.createGain(), soft = c.createBiquadFilter();
    this.echo = c.createGain(); delay.delayTime.value = 0.46; back.gain.value = 0.52; soft.type = 'lowpass'; soft.frequency.value = 1900;
    this.echo.connect(delay); delay.connect(soft); soft.connect(back); back.connect(delay); soft.connect(this.out);
    const noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = noise.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) d[i] = (last = last * 0.96 + (Math.random() * 2 - 1) * 0.04) * 6;
    const loop = (freq: number, q: number, gain: number) => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
      s.connect(f); f.connect(g); g.connect(this.out); s.start(0, Math.random() * 3); return { f, g };
    };
    const wind = loop(420, 0.7, 0.05), lfo = c.createOscillator(), amt = c.createGain();
    lfo.frequency.value = 0.07; amt.gain.value = 220; lfo.connect(amt); amt.connect(wind.f.frequency); lfo.start();
    this.stone = loop(150, 1.4, 0).g;
    this.next = c.currentTime + 0.2;
  }
  toggle() { this.on = !this.on; if (this.ctx) { this.out.gain.setTargetAtTime(this.on ? 0.55 : 0, this.ctx.currentTime, 0.2); this.wake(); } }
  mood(i: number) { this.root = 50 + [0, 3, -2, 5, 1][i % 5]; this.scale = SCALES[Math.floor(i / 5) % 3]; }

  private note(midi: number, at: number, len: number, gain: number, type: OscillatorType = 'sine', attack = 0.01, wet = 0.5) {
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), w = c.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); o.detune.value = Math.random() * 8 - 4;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    w.gain.value = wet; o.connect(g); g.connect(this.out); g.connect(w); w.connect(this.echo); o.start(at); o.stop(at + len + 0.05);
  }
  private deg(n: number) { const k = this.scale.length; return this.root + this.scale[((n % k) + k) % k] + 12 * Math.floor(n / k); }
  private bell(midi: number, gain: number, delay = 0) { const t = (this.ctx?.currentTime ?? 0) + delay; this.note(midi, t, 2.6, gain); this.note(midi + 12.03, t, 1.4, gain * 0.35); this.note(midi + 19.1, t, 0.7, gain * 0.18); }

  /** Keep the music a little ahead of the clock. */
  tick() {
    const c = this.ctx; if (!c || !this.on) return;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.1;
    while (this.next < c.currentTime + 0.4) {
      const t = this.next, s = this.step++;
      if (s % 8 === 0) { const d = [0, 3, 1, 4][(s / 8) % 4]; for (const k of [0, 2, 4]) this.note(this.deg(d + k) + (k ? 0 : -12), t, 11, 0.045, k ? 'sine' : 'triangle', 3.2, 0.7); }
      if (Math.random() < 0.42) this.note(this.deg(5 + Math.floor(Math.random() * 8)), t + Math.random() * 0.06, 3, 0.035 + Math.random() * 0.03, 'sine', 0.012, 0.9);
      this.next += 1.1;
    }
  }
  link(depth: number) { this.bell(this.deg(7 + Math.min(4, Math.floor(depth / 3))), 0.13); this.bell(this.deg(9), 0.08, 0.09); }
  unlink() { this.bell(this.deg(3), 0.035); }
  foot() { const c = this.ctx; if (c) this.note(38 + Math.random() * 5, c.currentTime, 0.09, 0.1, 'triangle', 0.003, 0.08); }
  pad() { [0, 2, 4, 7].forEach((d, i) => this.bell(this.deg(d), 0.11, i * 0.13)); }
  goal() { [5, 7, 9, 10, 12, 14].forEach((d, i) => this.bell(this.deg(d), 0.12, i * 0.16)); }
  no() { const c = this.ctx; if (c) this.note(43, c.currentTime, 0.25, 0.1, 'triangle', 0.004, 0.2); }
  grind(speed: number) { if (this.ctx) this.stone.gain.setTargetAtTime(Math.min(0.5, speed * 0.3), this.ctx.currentTime, 0.08); }
}
