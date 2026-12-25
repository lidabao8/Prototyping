// All sound is made in the browser. In space you hear only what travels through your own hull, so far events are quiet and dull.
const R = Math.random;
export class Audio {
  constructor(settings) { this.set = settings; this.ctx = null; this.level = 0; this.mood = 'menu'; }
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.build(new C());
  }
  build(c) {
    this.ctx = c;
    this.out = c.createGain(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; this.out.connect(comp); comp.connect(c.destination);
    this.sfx = c.createGain(); this.mus = c.createGain(); this.sfx.connect(this.out); this.mus.connect(this.out);
    const len = c.sampleRate * 2; this.noise = c.createBuffer(1, len, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = R() * 2 - 1;
    this.brown = c.createBuffer(1, len, c.sampleRate); { const b = this.brown.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l = (l + 0.02 * (R() * 2 - 1)) / 1.02; b[i] = l * 3.5; } }
    const ir = c.createBuffer(2, c.sampleRate * 4, c.sampleRate); for (let k = 0; k < 2; k++) { const b = ir.getChannelData(k); let lp = 0; for (let i = 0; i < b.length; i++) { const t = i / b.length; lp += ((R() * 2 - 1) - lp) * (0.5 - 0.42 * t); b[i] = lp * Math.pow(1 - t, 2.6); } }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = 0.55; this.rev.connect(rg); rg.connect(this.mus);
    this.srev = c.createConvolver(); this.srev.buffer = ir; const sg = c.createGain(); sg.gain.value = 0.22; this.srev.connect(sg); sg.connect(this.sfx);
    // steady sounds of the own ship
    this.eng = this.loop(this.brown, 'lowpass', 160, 0.9); this.engHi = this.loop(this.noise, 'bandpass', 900, 0.6); this.rad = this.loop(this.noise, 'highpass', 5200, 0.4); this.stat = this.loop(this.noise, 'bandpass', 2600, 1.6); this.gas = this.loop(this.noise, 'bandpass', 3400, 0.5);
    this.hum = this.osc('sine', 54, 0); this.hum2 = this.osc('triangle', 81, 0); this.lance = this.osc('sawtooth', 212, 0, 700); this.thinkO = this.osc('sine', 660, 0);
    this.apply(); this.next = c.currentTime + 0.1; this.bar = 0; this.music(); this.timer = setInterval(() => this.music(), 200);
  }
  apply() { if (!this.ctx) return; const t = this.ctx.currentTime, s = this.set; this.out.gain.setTargetAtTime(s.master, t, 0.05); this.sfx.gain.setTargetAtTime(s.sfx, t, 0.05); this.mus.gain.setTargetAtTime(s.music * 0.55, t, 0.05); }
  loop(buf, type, f, q) { const c = this.ctx, s = c.createBufferSource(); s.buffer = buf; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.sfx); s.start(0, R()); return { g: g.gain, f: fl.frequency }; }
  osc(type, f, v, lp) { const c = this.ctx, o = c.createOscillator(); o.type = type; o.frequency.value = f; const g = c.createGain(); g.gain.value = v; if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); fl.connect(g); } else o.connect(g); g.connect(this.sfx); o.start(); return { g: g.gain, f: o.frequency }; }
  to(p, v, k = 0.06) { p.setTargetAtTime(v, this.ctx.currentTime, k); }
  // One short sound from noise or a tone.
  burst({ t = 0.3, f = 800, f2 = f, q = 0.8, type = 'lowpass', v = 0.4, buf = 'noise', a = 0.002, wet = 0, delay = 0 }) { const c = this.ctx, n = c.currentTime + delay, s = c.createBufferSource(); s.buffer = this[buf]; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, n); fl.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); const g = c.createGain(); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(0.0004, n + t); s.connect(fl); fl.connect(g); g.connect(this.sfx); if (wet) g.connect(this.srev); s.start(n, R()); s.stop(n + t + 0.05); }
  tone({ t = 0.3, f = 440, f2 = f, type = 'sine', v = 0.2, a = 0.004, wet = 0, delay = 0, out = this.sfx, rev = this.srev }) { const c = this.ctx, n = c.currentTime + delay, o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(10, f2), n + t); const g = c.createGain(); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(0.0003, n + t); o.connect(g); g.connect(out); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); } o.start(n); o.stop(n + t + 0.05); }
  ui(k) { if (!this.ctx) return; if (k === 'tick') this.tone({ f: 900, f2: 700, t: 0.05, v: 0.06 }); else if (k === 'open') { this.burst({ f: 500, f2: 2400, t: 0.7, v: 0.12, type: 'bandpass', q: 2 }); this.tone({ f: 120, f2: 190, t: 0.6, v: 0.12, type: 'triangle' }); } else if (k === 'fold') { this.burst({ f: 2200, f2: 400, t: 0.6, v: 0.1, type: 'bandpass', q: 2 }); this.tone({ f: 180, f2: 95, t: 0.55, v: 0.12, type: 'triangle' }); this.tone({ f: 70, f2: 50, t: 0.2, v: 0.3, delay: 0.55 }); } else if (k === 'go') { this.tone({ f: 220, f2: 110, t: 0.8, v: 0.16, type: 'triangle', wet: 0.6 }); } else if (k === 'move') this.tone({ f: 520, f2: 500, t: 0.04, v: 0.025 }); }
  event(e, me) {
    if (!this.ctx) return; const s = e.ship, mine = s === me, near = o => { const d = Math.hypot((o.x ?? 0) - me.x, (o.y ?? 0) - me.y); return 1 / (1 + d * d / 60); };
    switch (e.type) {
      case 'shot': if (mine) { this.burst({ f: 1500, f2: 90, t: 0.34, v: 0.55, wet: 1 }); this.tone({ f: 130, f2: 34, t: 0.32, v: 0.6 }); this.tone({ f: 1800, f2: 420, t: 0.12, v: 0.09, type: 'square' }); } else this.tone({ f: 80, f2: 45, t: 0.25, v: 0.16 * near(e) }); break;
      case 'dart': if (mine) { this.burst({ f: 900, f2: 300, t: 0.4, v: 0.25, type: 'bandpass' }); this.tone({ f: 90, f2: 60, t: 0.2, v: 0.3 }); } break;
      case 'wake': if (e.dart.team !== me.team) for (let i = 0; i < 3; i++) this.tone({ f: 1240, f2: 1180, t: 0.09, v: 0.11, delay: i * 0.12, type: 'square' }); break;
      case 'hit': if (mine) { this.burst({ f: 3200, f2: 120, t: 0.6, v: 0.8, wet: 1 }); this.tone({ f: 95, f2: 28, t: 0.5, v: 0.7 }); for (let i = 0; i < 4; i++) this.tone({ f: 300 + R() * 1400, f2: 280, t: 0.5 + R() * 0.5, v: 0.07, delay: R() * 0.08, type: 'triangle', wet: 1 }); } else if (e.from === me) { this.tone({ f: 1500, f2: 1480, t: 0.12, v: 0.12 }); this.tone({ f: 2250, f2: 2200, t: 0.16, v: 0.08, delay: 0.05 }); } break;
      case 'kill': { const v = Math.max(0.2, near(s)); this.burst({ f: 700, f2: 40, t: 2.2, v: 0.8 * v, buf: 'brown', wet: 1 }); this.tone({ f: 60, f2: 22, t: 1.8, v: 0.6 * v }); break; }
      case 'boom': this.burst({ f: 500, f2: 60, t: 0.5 + e.size * 0.3, v: 0.3 * near(e) * Math.min(2, e.size + 0.4), buf: 'brown' }); break;
      case 'cast': if (mine) { this.burst({ f: 300, f2: 1800, t: 0.5, v: 0.35, type: 'bandpass', wet: 1 }); this.tone({ f: 200, f2: 60, t: 0.4, v: 0.4 }); } break;
      case 'empty': case 'coldblock': if (mine) this.tone({ f: 160, f2: 140, t: 0.12, v: 0.12, type: 'square' }); break;
      case 'radhit': if (mine) this.burst({ f: 5000, f2: 900, t: 1.2, v: 0.25, type: 'highpass' }); break;
      case 'bump': if (mine) { this.tone({ f: 70, f2: 30, t: 0.5, v: 0.6 }); this.burst({ f: 700, f2: 90, t: 0.4, v: 0.4 }); } break;
      case 'done': this.tone({ f: 587, t: 0.5, v: 0.09, wet: 1 }); this.tone({ f: 880, t: 0.9, v: 0.08, delay: 0.12, wet: 1 }); break;
      case 'missed': this.tone({ f: 311, f2: 290, t: 0.7, v: 0.1, wet: 1 }); break;
      case 'resupply': [392, 523, 659].forEach((f, i) => this.tone({ f, t: 0.6, v: 0.07, delay: i * 0.1, wet: 1 })); break;
    }
  }
  // Called each frame with the state of the player ship.
  frame(g, dt) {
    if (!this.ctx) return; const run = g && g.run, p = run && run.player, on = run && !g.paused && p.alive ? 1 : 0;
    if (!on) { for (const n of [this.eng, this.engHi, this.rad, this.stat, this.gas, this.hum, this.hum2, this.lance, this.thinkO]) this.to(n.g, 0, 0.12); return; }
    const hot = p.heatFrac, slow = g.scale;
    this.to(this.eng.g, p.noz * 0.85); this.to(this.eng.f, (90 + p.noz * 190) * (0.5 + 0.5 * slow)); this.to(this.engHi.g, p.noz * p.noz * 0.05);
    this.to(this.rad.g, (p.radPower(0) + p.radPower(1)) * 0.011); this.to(this.gas.g, p.gasOn ? 0.07 : 0);
    this.to(this.hum.g, 0.05 + hot * 0.07); this.to(this.hum.f, (48 + hot * 26) * (0.6 + 0.4 * slow)); this.to(this.hum2.g, Math.max(0, hot - 0.6) * 0.16); this.to(this.hum2.f, 72 + hot * 40);
    this.to(this.lance.g, p.beam ? 0.07 : 0, 0.02); this.to(this.lance.f, 196 + hot * 80); this.to(this.thinkO.g, p.think > 0 ? 0.018 : 0, 0.1);
    let sig = 0; if (p.raw) for (const [id, r] of p.raw) { const t = p.tracks.get(id); if (!t || t.q < 0.6) sig = Math.max(sig, Math.min(1, r)); } this.to(this.stat.g, 0.004 + sig * sig * 0.035); 
    // metal ticks as it cools
    const dT = (this.lastT ?? p.T) - p.T; this.lastT = p.T; if (dT > 0 && R() < Math.min(0.5, dT * 0.09)) this.tone({ f: 1400 + R() * 2600, f2: 1100, t: 0.05 + R() * 0.05, v: 0.02 + R() * 0.035, wet: 0.6 });
    this.alarm = (this.alarm || 0) - dt; if (p.T > p.spec.Tmax * 0.9 && this.alarm <= 0) { this.alarm = p.T > p.spec.Tmax ? 0.28 : 0.6; this.tone({ f: p.T > p.spec.Tmax ? 740 : 520, f2: 500, t: 0.14, v: 0.12, type: 'square' }); }
    const seen = run.seenNow > 0.5 && g.set.warnSeen; if (seen && !this.wasSeen) { this.tone({ f: 392, f2: 370, t: 0.5, v: 0.13, type: 'triangle', wet: 1 }); this.tone({ f: 415, f2: 392, t: 0.6, v: 0.13, type: 'triangle', delay: 0.03, wet: 1 }); } this.wasSeen = seen;
    const fight = run.seenNow > 0.5 || p.T > p.spec.Tmax * 0.8 || (p.lastHit && run.world.t - p.lastHit.t < 8) ? 1 : [...p.tracks.values()].some(k => k.q > 0.5 && k.ship.ai?.mode !== 'patrol') ? 0.6 : 0;
    this.level += (fight - this.level) * Math.min(1, dt * (fight > this.level ? 1.2 : 0.18));
  }
  // --- music: slow chords that are made while you play ---
  music() {
    if (!this.ctx) return; const c = this.ctx; if (c.state !== 'running' && !this.offline) return;
    if (this.next < c.currentTime - 1) this.next = c.currentTime + 0.1;
    while (this.next < c.currentTime + 1.2) { this.playBar(this.next, this.bar++); this.next += this.barLen; }
  }
  get barLen() { return this.mood === 'light' ? 3.6 : this.mood === 'dark' ? 6.4 : 4.8; }
  playBar(t, n) {
    const A = { menu: [[38, 45, 53, 57, 64], [34, 46, 53, 58, 65], [41, 48, 53, 60, 67], [36, 43, 52, 55, 62]], game: [[38, 45, 53, 57], [38, 46, 53, 58], [36, 43, 51, 55], [34, 41, 50, 53], [38, 45, 52, 57], [31, 43, 50, 58]], light: [[38, 45, 54, 57, 66, 69], [43, 50, 54, 59, 66, 71], [45, 52, 57, 61, 69, 73], [38, 50, 57, 62, 66, 74]], dark: [[26, 38, 45, 50], [24, 36, 43, 50], [29, 41, 48, 52], [26, 38, 45, 52]] };
    const mood = this.mood, ch = (A[mood] || A.game)[Math.floor(n / (mood === 'game' ? 2 : 1)) % (A[mood] || A.game).length], L = this.barLen, lv = mood === 'game' ? this.level : 0, hz = m => 440 * 2 ** ((m - 69) / 12);
    const bright = mood === 'light' ? 2400 : 420 + lv * 900 + (mood === 'menu' ? 260 : 0);
    ch.forEach((m, i) => { for (const det of [-5, 6]) this.voice(t, L * 1.5, hz(m) * 2 ** (det / 1200), i === 0 ? 'sine' : 'sawtooth', (i === 0 ? 0.13 : 0.03) * (mood === 'light' ? 1.25 : 1), bright, L * 0.45); });
    if (mood !== 'dark' && (n % 2 === 0 || R() < 0.4) && lv < 0.5) { const k = 1 + Math.floor(R() * 3); for (let i = 0; i < k; i++) { const m = ch[1 + Math.floor(R() * (ch.length - 1))] + 24; this.bell(t + R() * L * 0.8, hz(m), 0.035 + R() * 0.02); } }
    if (mood === 'light') for (let i = 0; i < 12; i++) this.bell(t + i * L / 12, hz(ch[1 + (i * 2) % (ch.length - 1)] + 12), 0.03);
    if (lv > 0.12) { const st = L / 16; for (let i = 0; i < 16; i++) { const acc = i % 4 === 0 ? 1 : i % 4 === 2 ? 0.55 : 0.3; this.pulse(t + i * st, hz(ch[0]) * (i % 8 === 6 ? 1.5 : 1), 0.17 * lv * acc); if (lv > 0.45 && (i % 8 === 0 || i % 8 === 3)) this.drum(t + i * st, 0.42 * lv); if (lv > 0.45 && i % 2 === 1) this.hat(t + i * st, 0.025 * lv); } }
  }
  voice(t, d, f, type, v, lp, a) { const c = this.ctx, o = c.createOscillator(); o.type = type; o.frequency.value = f; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; fl.Q.value = 0.4; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.linearRampToValueAtTime(v * 0.7, t + d * 0.6); g.gain.linearRampToValueAtTime(0, t + d); o.connect(fl); fl.connect(g); g.connect(this.mus); g.connect(this.rev); o.start(t); o.stop(t + d + 0.1); }
  bell(t, f, v) { const c = this.ctx; for (const [m, k, d] of [[1, 1, 2.6], [2.76, 0.28, 1.1], [5.4, 0.1, 0.5]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(this.rev); g.connect(this.mus); o.start(t); o.stop(t + d + 0.05); } }
  pulse(t, f, v) { const c = this.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(700, t); fl.frequency.exponentialRampToValueAtTime(120, t + 0.2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.24); o.connect(fl); fl.connect(g); g.connect(this.mus); o.start(t); o.stop(t + 0.3); }
  drum(t, v) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.14); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.4); o.connect(g); g.connect(this.mus); g.connect(this.rev); o.start(t); o.stop(t + 0.45); }
  hat(t, v) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0003, t + 0.05); s.connect(f); f.connect(g); g.connect(this.mus); s.start(t, R()); s.stop(t + 0.07); }
}
