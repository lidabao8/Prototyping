// All sound is synthesised. Nothing is loaded.
export class Audio {
  constructor() { this.vol = { master: 0.8, music: 0.6, effects: 0.8, ui: 0.6 }; this.heat = 0; }
  start() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.c = new C(), g = v => { const n = c.createGain(); n.gain.value = v; return n; };
    this.master = g(0); const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 5; this.master.connect(cmp).connect(c.destination);
    this.lowp = c.createBiquadFilter(); this.lowp.frequency.value = 20000; this.lowp.connect(this.master);
    this.music = g(0); this.effects = g(0); this.uiG = g(0); this.music.connect(this.lowp); this.effects.connect(this.lowp); this.uiG.connect(this.master);
    const len = c.sampleRate * 3.6, ir = c.createBuffer(2, len, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = g(0.5); this.rev.connect(rg).connect(this.lowp);
    this.mSend = g(0.6); this.music.connect(this.mSend).connect(this.rev); this.eSend = g(0.18); this.effects.connect(this.eSend).connect(this.rev);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); let b = 0; for (let i = 0; i < nd.length; i++) { b = b * 0.6 + (Math.random() * 2 - 1) * 0.4; nd[i] = b * 1.6; }
    // Engine: filtered noise, two detuned oscillators and a sub
    const e = this.eng = { out: g(0) }; e.out.connect(this.effects);
    const n = c.createBufferSource(); n.buffer = nb; n.loop = true; e.nf = c.createBiquadFilter(); e.nf.type = 'lowpass'; e.nf.frequency.value = 300; e.ng = g(0.5); n.connect(e.nf).connect(e.ng).connect(e.out); n.start();
    const w = c.createBufferSource(); w.buffer = nb; w.loop = true; w.playbackRate.value = 0.7; e.wf = c.createBiquadFilter(); e.wf.type = 'bandpass'; e.wf.Q.value = 0.8; e.wf.frequency.value = 900; e.wg = g(0); w.connect(e.wf).connect(e.wg).connect(e.out); w.start();
    e.of = c.createBiquadFilter(); e.of.type = 'lowpass'; e.of.frequency.value = 260; e.of.Q.value = 2; e.og = g(0.16); e.o = [46, 46.6, 23].map((f, i) => { const o = c.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; o.connect(e.of); o.start(); return o; }); e.of.connect(e.og).connect(e.out);
    this.apply(); this.next = c.currentTime + 0.1; this.step = 0; this.timer = setInterval(() => this.sched(), 60);
  }
  apply(muted) { if (!this.c) return; const t = this.c.currentTime, v = this.vol, s = (n, x) => n.gain.setTargetAtTime(x, t, 0.05); s(this.master, muted ? 0 : v.master ** 1.5 * 0.9); s(this.music, v.music ** 1.5 * 0.55); s(this.effects, v.effects ** 1.5); s(this.uiG, v.ui ** 1.5 * 0.5); }
  muffle(on) { if (this.c) this.lowp.frequency.setTargetAtTime(on ? 520 : 20000, this.c.currentTime, on ? 0.12 : 0.25); }
  engine(on, thrust, boost, speed, turn) {
    if (!this.c) return; const e = this.eng, t = this.c.currentTime, s = (p, v, k = 0.08) => p.setTargetAtTime(v, t, k);
    s(e.out.gain, on ? 0.42 : 0, 0.2); s(e.nf.frequency, 160 + thrust * 260 + boost * 900); s(e.ng.gain, 0.25 + thrust * 0.35 + boost * 0.5); s(e.wf.frequency, 500 + speed * 7 + turn * 500); s(e.wg.gain, Math.min(0.5, speed / 420 + turn * 0.12));
    e.o.forEach((o, i) => s(o.frequency, [46, 46.6, 23][i] * (0.8 + thrust * 0.35 + boost * 0.55 + turn * 0.05), 0.15)); s(e.of.frequency, 180 + thrust * 160 + boost * 420);
  }
  tone(f, d, o = {}) {
    if (!this.c) return; const c = this.c, t = (o.at ?? c.currentTime) + (o.delay || 0), n = c.createOscillator(), g = c.createGain(); n.type = o.type || 'sine'; n.frequency.setValueAtTime(f, t); if (o.to) n.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v ?? 0.2, t + (o.a ?? 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); let out = n;
    if (o.lp) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; n.connect(f2); out = f2; } if (o.det) n.detune.value = o.det;
    out.connect(g).connect(o.bus || this.effects); n.start(t); n.stop(t + d + 0.05);
  }
  noise(d, o = {}) {
    if (!this.c) return; const c = this.c, t = (o.at ?? c.currentTime) + (o.delay || 0), n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner?.(); n.buffer = this.nb; n.loop = true; f.type = o.type || 'lowpass'; f.Q.value = o.q || 0.7;
    f.frequency.setValueAtTime(o.f || 800, t); f.frequency.exponentialRampToValueAtTime(o.to || o.f || 800, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v ?? 0.4, t + (o.a ?? 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(f).connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, o.pan || 0)); g.connect(p).connect(o.bus || this.effects); } else g.connect(o.bus || this.effects); n.start(t, Math.random()); n.stop(t + d + 0.05);
  }
  collect(chain, rich) { const sc = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24], f = 440 * 2 ** (sc[Math.min(chain, 10)] / 12); this.tone(f, 0.5, { v: 0.16, type: 'triangle' }); this.tone(f * 2.003, 0.7, { v: 0.09, delay: 0.03 }); if (rich) this.tone(f * 1.5, 0.9, { v: 0.12, delay: 0.09 }); this.noise(0.12, { f: 6000, type: 'highpass', v: 0.05 }); }
  pass(pan, k) { this.noise(0.45, { f: 300, to: 1800, type: 'bandpass', q: 1.2, v: 0.3 + k * 0.45, a: 0.1, pan }); this.tone(660, 0.18, { v: 0.05, type: 'triangle' }); }
  hit(k) { this.noise(0.5 + k * 0.5, { f: 1400, to: 90, v: 0.9 }); this.tone(120, 0.5, { to: 32, v: 0.8 }); this.noise(0.25, { f: 3200, type: 'bandpass', q: 5, v: 0.3 }); }
  scrape() { this.noise(0.2, { f: 2100, to: 900, type: 'bandpass', q: 2, v: 0.22 }); }
  boost() { this.noise(0.8, { f: 200, to: 2600, type: 'bandpass', v: 0.5, a: 0.08 }); this.tone(60, 0.6, { to: 130, v: 0.35 }); }
  rcs(level) { if (!this.c) return; if (!this.rg) { const n = this.c.createBufferSource(), f = this.c.createBiquadFilter(); n.buffer = this.nb; n.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.6; this.rg = this.c.createGain(); this.rg.gain.value = 0; n.connect(f).connect(this.rg).connect(this.effects); n.start(); } this.rg.gain.setTargetAtTime(Math.min(0.42, level * 0.045), this.c.currentTime, 0.025); }
  load() { [0, 0.09, 0.18].forEach((d, i) => { this.noise(0.05, { f: 2600 - i * 300, type: 'bandpass', q: 5, v: 0.5, delay: d }); this.tone(210 - i * 20, 0.09, { to: 90, v: 0.3, delay: d }); }); }
  plate() { this.noise(0.16, { f: 1900, to: 500, type: 'bandpass', q: 2, v: 0.5 }); this.tone(150, 0.3, { to: 70, v: 0.4 }); this.tone(1240, 0.7, { v: 0.05, type: 'triangle', delay: 0.02 }); this.tone(1870, 0.5, { v: 0.03, type: 'triangle', delay: 0.02 }); }
  // The guns fold out: latch and gas, lift motor, swing, barrels lock
  servo(n, back) { const v = back ? 0.6 : 1; if (n === 0) { this.noise(0.05, { f: 2400, type: 'bandpass', q: 4, v: 0.5 * v }); this.noise(0.4, { f: 4200, to: 1500, type: 'bandpass', v: 0.16 * v }); } if (n === 1) { this.tone(95, 0.45, { to: 165, v: 0.13 * v, type: 'sawtooth', lp: 700, a: 0.05 }); } if (n === 2) { this.noise(0.07, { f: 900, type: 'bandpass', q: 3, v: 0.6 * v }); this.tone(110, 0.16, { to: 50, v: 0.5 * v }); this.tone(150, 0.5, { to: 260, v: 0.1 * v, type: 'sawtooth', lp: 900, a: 0.05 }); } if (n === 3) { this.noise(0.09, { f: 1500, to: 600, type: 'bandpass', q: 3, v: 0.8 * v }); this.tone(85, 0.25, { to: 38, v: 0.7 * v }); } if (n === 4) this.tone(70, 0.7, { to: 420, v: 0.09 * v, type: 'sawtooth', lp: 1500, a: 0.1 }); }
  // Point defense: a buzz of single shots, not one tone
  pdc(k) {
    if (!this.c) return; const c = this.c; if (!this.pg) { if (k < 0.02) return; const n = c.createBufferSource(), f = c.createBiquadFilter(), am = c.createGain(), o = c.createOscillator(), og = c.createGain(), s = c.createOscillator(), sf = c.createBiquadFilter(), sg = c.createGain(); this.pg = c.createGain(); this.pg.gain.value = 0; n.buffer = this.nb; n.loop = true; f.type = 'bandpass'; f.frequency.value = 780; f.Q.value = 0.55; am.gain.value = 0.5; o.type = 'square'; o.frequency.value = 65; og.gain.value = 0.5; o.connect(og).connect(am.gain); s.type = 'sawtooth'; s.frequency.value = 65; sf.type = 'lowpass'; sf.frequency.value = 260; sg.gain.value = 0.55; n.connect(f).connect(am).connect(this.pg); s.connect(sf).connect(sg).connect(this.pg); this.pg.connect(this.effects); n.start(); o.start(); s.start(); }
    this.pg.gain.setTargetAtTime(k < 0.02 ? 0 : k * 0.34, c.currentTime, 0.012);
  }
  crumble(k, pan) { this.noise(0.9 + k * 0.6, { f: 1500, to: 110, v: 0.75 * k, pan }); this.noise(0.16, { f: 3600, to: 900, type: 'bandpass', v: 0.5 * k, pan }); this.tone(85, 0.5, { to: 30, v: 0.5 * k }); for (let i = 0; i < 5; i++) this.noise(0.05, { f: 1800 + Math.random() * 2400, type: 'bandpass', q: 4, v: 0.18 * k, delay: 0.12 + Math.random() * 0.6, pan }); }
  tick(k) { this.noise(0.05, { f: 1500 + Math.random() * 2600, type: 'bandpass', q: 6, v: 0.12 + 0.3 * k }); }
  explode() { this.noise(2.8, { f: 3000, to: 50, v: 1.3 }); this.tone(90, 1.8, { to: 22, v: 1 }); this.noise(1.2, { f: 5200, to: 600, type: 'bandpass', v: 0.4, delay: 0.05 }); }
  gate() { [0, 7, 12, 19].forEach((n, i) => this.tone(220 * 2 ** (n / 12), 1.8, { v: 0.13, delay: i * 0.09, type: 'triangle' })); this.noise(1.2, { f: 400, to: 4000, type: 'bandpass', v: 0.3, a: 0.3 }); }
  charge(d) { this.tone(110, d, { to: 1500, v: 0.13, type: 'sawtooth', lp: 2200, a: d * 0.6 }); this.noise(d, { f: 600, to: 6000, type: 'bandpass', q: 3, v: 0.2, a: d * 0.8 }); }
  rail() { this.noise(0.09, { f: 7000, to: 900, v: 1 }); this.tone(190, 0.55, { to: 28, v: 1 }); this.noise(1.5, { f: 1800, to: 70, v: 0.65, delay: 0.02 }); this.tone(2400, 0.35, { to: 300, v: 0.12, type: 'sawtooth' }); }
  medal() { [0, 4, 7, 12].forEach((n, i) => this.tone(392 * 2 ** (n / 12), 0.7, { v: 0.12, delay: i * 0.07, type: 'triangle' })); }
  flare() { this.noise(0.9, { f: 5200, to: 1400, type: 'bandpass', v: 0.35, a: 0.01 }); this.tone(140, 0.25, { to: 60, v: 0.35 }); }
  burst(d) { this.noise(d, { f: 300, to: 2600, type: 'bandpass', v: 0.5, a: d * 0.3 }); this.tone(46, d, { to: 70, v: 0.6, a: d * 0.3 }); }
  beep(f, d) { this.tone(f, d, { v: 0.07, type: 'square', lp: 2400 }); }
  launch(k) { this.noise(1.1, { f: 500, to: 2600, type: 'bandpass', v: 0.4 * k, a: 0.12 }); this.tone(90, 0.5, { to: 45, v: 0.35 * k }); }
  warn() { this.tone(520, 0.13, { v: 0.12, type: 'square', lp: 1600 }); this.tone(390, 0.16, { v: 0.12, type: 'square', lp: 1600, delay: 0.15 }); }
  tide() { this.tone(38, 2.4, { v: 0.8, a: 0.7, to: 58 }); this.noise(2.4, { f: 120, to: 420, v: 0.5, a: 0.8 }); }
  move() { this.tone(300, 0.05, { v: 0.12, type: 'triangle', bus: this.uiG }); }
  ok() { this.tone(300, 0.09, { v: 0.2, type: 'triangle', bus: this.uiG }); this.tone(450, 0.16, { v: 0.18, type: 'triangle', delay: 0.05, bus: this.uiG }); }
  back() { this.tone(300, 0.12, { v: 0.18, type: 'triangle', to: 200, bus: this.uiG }); }
  // Generative score in D minor: pads, sub pulse, then arpeggio and drums as `heat` rises.
  sched() {
    const c = this.c; if (c.state !== 'running') return; if (this.next < c.currentTime - 0.5) this.next = c.currentTime + 0.05;
    const s8 = 60 / 104 / 2, H = this.heat, ch = [[38, 53, 57, 60, 64], [34, 53, 58, 62, 65], [41, 53, 57, 60, 67], [36, 52, 55, 60, 62]], hz = m => 440 * 2 ** ((m - 69) / 12);
    while (this.next < c.currentTime + 0.25) {
      const s = this.step++, t = this.next, k = ch[(s >> 5) % 4]; this.next += s8; const bus = this.music;
      if (s % 32 === 0) k.forEach((m, i) => { for (const d of [-7, 6]) this.tone(hz(m), s8 * 38, { at: t, v: i ? 0.06 : 0.13, a: 2.2, type: 'sawtooth', lp: 380 + H * 900, det: d, bus }); });
      if (s % 32 === 20 && (s >> 5) % 2 === 0) this.tone(hz(k[3] + 12), 4, { at: t, v: 0.07, a: 0.3, type: 'triangle', bus });
      if (H > 0.12 && s % 4 !== 3) this.tone(hz(k[0]), 0.26, { at: t, v: (s % 4 ? 0.12 : 0.2) * Math.min(1, H * 2), type: 'sawtooth', lp: 200 + H * 420, bus });
      if (H > 0.3) { const q = k[1 + ((s * 3 + (s >> 3)) % 4)] + (s % 3 === 0 ? 24 : 12); this.tone(hz(q), 0.3, { at: t, v: 0.05 * H + 0.012, type: 'triangle', lp: 900 + H * 2600, bus }); }
      if (H > 0.4) { if (s % 8 === 0 || s % 16 === 11) this.tone(130, 0.28, { at: t, to: 40, v: 0.5 * H, bus }); if (s % 8 === 4) this.noise(0.18, { at: t, f: 1900, type: 'bandpass', v: 0.26 * H, bus }); }
      if (H > 0.6) this.noise(0.05, { at: t, f: 8000, type: 'highpass', v: s % 2 ? 0.05 : 0.09, bus });
    }
  }
}
