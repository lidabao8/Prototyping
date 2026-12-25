// All sound is calculated here, into plain sample arrays, so that the tools can check it without a browser.
(function (root) {
  const LL = root.LL, SR = LL.SR = 32000;
  const TAU = Math.PI * 2;
  const buf = s => new Float32Array(Math.ceil(s * SR));
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  // One wave period for a set of harmonics, so that a long tone is only a table read.
  const N = 2048, tables = {};
  function table(h) {
    const k = h.join(); if (tables[k]) return tables[k];
    const w = new Float32Array(N + 1); for (let i = 0; i <= N; i++) for (let q = 0; q < h.length; q++) w[i] += h[q] * Math.sin(i / N * TAU * (q + 1));
    return tables[k] = w;
  }
  // Add a tone. o: {a: attack, r: release, h: [harmonics], glide, decay}
  function tone(b, t0, f, d, vol, o) {
    o = o || {}; const a = o.a || 0.005, r = o.r || 0.05, w = table(o.h || [1]), n0 = Math.floor(t0 * SR), n = Math.min(Math.floor((d + r) * SR), b.length - n0);
    let ph = 0, dec = 1; const kd = Math.exp(-(o.decay || 0) / SR), step = f * N / SR;
    for (let i = 0; i < n; i++) {
      const t = i / SR, e = t < a ? t / a : t > d ? 1 - (t - d) / r : 1;
      dec *= kd; ph += o.glide ? step * (1 + (o.glide - 1) * Math.min(1, t / d)) : step; if (ph >= N) ph -= N;
      const q = ph | 0, v = w[q] + (w[q + 1] - w[q]) * (ph - q);
      if (e > 0) b[n0 + i] += v * e * e * dec * vol;
    }
  }
  function noise(b, t0, d, vol, lp, hp, seed, shape) {
    const r = LL.rng(seed || 5), n0 = Math.floor(t0 * SR), n = Math.floor(d * SR); let y = 0, z = 0;
    for (let i = 0; i < n && n0 + i < b.length; i++) { const t = i / n, x = r() * 2 - 1, l = typeof lp === 'function' ? lp(t) : lp; y += (x - y) * l; z += (y - z) * (hp || 0.001); b[n0 + i] += (y - z) * vol * (shape ? shape(t) : Math.sin(Math.PI * t)); }
  }
  function echo(b, dt, fb, mix) { const n = Math.floor(dt * SR), w = new Float32Array(b.length); for (let i = 0; i < b.length; i++) { w[i] = b[i] + (i >= n ? w[i - n] * fb : 0); } for (let i = 0; i < b.length; i++) b[i] += (w[i] - b[i]) * mix; return b; }

  const SFX = {
    click() { const b = buf(0.06); tone(b, 0, 1900, 0.008, 0.18, { r: 0.03, decay: 60 }); noise(b, 0, 0.02, 0.25, 0.6, 0.1, 3); return b; },
    add() { const b = buf(0.16); tone(b, 0, 740, 0.03, 0.16, { r: 0.08 }); tone(b, 0.05, 990, 0.03, 0.14, { r: 0.08 }); return b; },
    del() { const b = buf(0.16); tone(b, 0, 620, 0.03, 0.15, { r: 0.08 }); tone(b, 0.05, 440, 0.03, 0.14, { r: 0.08 }); return b; },
    send() { const b = buf(1.5); for (let i = 0; i < 7; i++) tone(b, i * 0.055, [880, 1175, 988, 1319, 880, 1480, 1175][i], 0.035, 0.12, { r: 0.02, h: [1, 0.2] }); tone(b, 0.42, 1175, 0.12, 0.16, { r: 0.75, glide: 1.6 }); noise(b, 0.38, 0.9, 0.16, t => 0.5 - 0.42 * t, 0.05, 9, t => (1 - t) * (1 - t)); return echo(b, 0.19, 0.42, 0.45); },
    news() { const b = buf(0.8); tone(b, 0, 1319, 0.05, 0.13, { r: 0.12 }); tone(b, 0.1, 1319, 0.05, 0.1, { r: 0.25 }); return echo(b, 0.16, 0.35, 0.4); },
    goal() { const b = buf(2.2); [64, 69, 73, 76].forEach((m, i) => tone(b, i * 0.1, mtof(m + 12), 0.2, 0.11, { r: 1.2, h: [1, 0.3, 0.1], decay: 1.6 })); return echo(b, 0.24, 0.4, 0.4); },
    win() { const b = buf(4); [57, 64, 69, 73, 76, 81].forEach((m, i) => tone(b, i * 0.14, mtof(m + 12), 1, 0.09, { r: 2, h: [1, 0.35, 0.15, 0.05], decay: 0.8 })); return echo(b, 0.32, 0.45, 0.45); },
    lost() { const b = buf(1.8); tone(b, 0, 330, 0.5, 0.2, { r: 0.9, glide: 0.5, h: [1, 0.4, 0.3] }); noise(b, 0, 1.4, 0.35, t => 0.25 * (1 - t) + 0.01, 0.002, 4, t => (1 - t) * (1 - t)); return b; },
    flash() { const b = buf(2.4); noise(b, 0, 2.2, 0.55, t => 0.6 * (1 - t) + 0.02, 0.02, 8, t => Math.pow(1 - t, 1.6)); tone(b, 0, 1760, 0.1, 0.1, { r: 1.4, glide: 0.7 }); return b; },
    radio() { const b = buf(0.5); noise(b, 0, 0.1, 0.25, 0.5, 0.2, 21); tone(b, 0.1, 988, 0.05, 0.1, { r: 0.08 }); tone(b, 0.19, 784, 0.06, 0.1, { r: 0.12 }); return b; },
    touch() { const b = buf(0.5); tone(b, 0, 1568, 0.02, 0.08, { r: 0.18 }); tone(b, 0.06, 2093, 0.02, 0.06, { r: 0.3 }); return b; },
    page() { const b = buf(0.35); noise(b, 0, 0.3, 0.3, t => 0.25 + 0.3 * t, 0.12, 31, t => Math.sin(Math.PI * Math.sqrt(t))); return b; },
    back() { const b = buf(0.9); tone(b, 0, 880, 0.5, 0.12, { r: 0.3, glide: 0.4 }); noise(b, 0, 0.8, 0.2, t => 0.05 + 0.4 * t, 0.05, 13, t => t * (1 - t) * 3); return b; }
  };
  LL.renderSfx = k => SFX[k]();
  LL.SFXNAMES = Object.keys(SFX);

  // ---- music: slow chords, a bell line that comes back as an echo, and a radio pulse.
  // Each piece is a loop. The tail that passes the end is folded to the start, so the loop has no gap.
  const TUNES = {
    title: { bpm: 54, bars: 16, chords: [[45, 57, 64, 71], [43, 55, 62, 69], [41, 57, 60, 67], [40, 56, 59, 66]], scale: [69, 71, 72, 76, 79, 83], density: 0.35, seed: 3, pulse: 0 },
    act1: { bpm: 66, bars: 16, chords: [[45, 52, 61, 64], [42, 54, 61, 69], [38, 50, 57, 66], [40, 52, 59, 68]], scale: [69, 71, 73, 76, 78, 81], density: 0.42, seed: 5, pulse: 0.5 },
    act2: { bpm: 58, bars: 16, chords: [[40, 52, 59, 67], [36, 48, 60, 67], [43, 50, 59, 66], [42, 54, 57, 64]], scale: [64, 67, 69, 71, 74, 78], density: 0.36, seed: 8, pulse: 0.7 },
    act3: { bpm: 72, bars: 16, chords: [[38, 50, 57, 65], [34, 50, 58, 65], [41, 53, 60, 69], [36, 52, 55, 64]], scale: [62, 65, 69, 72, 74, 77], density: 0.5, seed: 12, pulse: 1 },
    end: { bpm: 60, bars: 24, chords: [[45, 57, 64, 73], [50, 57, 66, 73], [42, 57, 61, 69], [40, 56, 64, 71], [38, 54, 62, 69], [45, 52, 61, 69]], scale: [69, 73, 76, 78, 81, 85], density: 0.6, seed: 21, pulse: 0.3, melody: [76, 0, 78, 81, 0, 78, 76, 73, 0, 0, 69, 71, 73, 0, 76, 0, 81, 0, 85, 81, 0, 78, 76, 0] }
  };
  LL.TUNENAMES = Object.keys(TUNES);
  LL.renderTune = function* (name) { // a generator, so that the browser can do the work in small parts
    const T = TUNES[name], beat = 60 / T.bpm, bar = beat * 4, L = bar * T.bars, tail = 6, l = buf(L + tail), r = buf(L + tail), rnd = LL.rng(T.seed);
    const pad = [1, 0.32, 0.16, 0.07, 0.04];
    for (let i = 0; i < T.bars; i += 2) {
      const ch = T.chords[(i / 2) % T.chords.length];
      for (let k = 0; k < ch.length; k++) { const f = mtof(ch[k]), v = k === 0 ? 0.085 : 0.042; tone(l, i * bar, f * 1.0016, bar * 1.7, v, { a: bar * 0.6, r: bar * 1.1, h: pad }); tone(r, i * bar, f * 0.9984, bar * 1.7, v, { a: bar * 0.75, r: bar * 1.1, h: pad }); yield; }
    }
    const bell = [1, 0, 0.35, 0.12, 0, 0.05], delay = beat * 1.5;
    const note = (t, m, v, right) => { const f = mtof(m), a = right ? r : l, b = right ? l : r; tone(a, t, f, 0.12, v, { r: 2.2, h: bell, decay: 1.5 }); tone(b, t + delay, f, 0.12, v * 0.55, { r: 2.2, h: bell, decay: 1.5 }); tone(a, t + delay * 2, f, 0.12, v * 0.25, { r: 2, h: bell, decay: 1.6 }); };
    if (T.melody) { for (let i = 0; i < T.melody.length * 2; i++) { const m = T.melody[i % T.melody.length]; if (m) note(i * beat * 2 + (i % 4 === 3 ? beat * 0.5 : 0), m, 0.075, i % 2); yield; } }
    let idx = 2;
    for (let b = 0; b < T.bars * 4; b++) {
      if (rnd() < T.density) { idx = LL.clamp(idx + Math.round((rnd() - 0.5) * 4), 0, T.scale.length - 1); note((b + (rnd() < 0.3 ? 0.5 : 0)) * beat, T.scale[idx], T.melody ? 0.022 : 0.05, rnd() < 0.5); yield; }
      if (T.pulse && b % 8 === 0) { tone(l, b * beat, 1568, 0.03, 0.013 * T.pulse, { r: 0.05 }); tone(r, b * beat + 0.13, 1568, 0.03, 0.013 * T.pulse, { r: 0.05 }); }
    }
    for (let t = 0; t < L; t += 4) { const d = Math.min(4, L - t); noise(l, t, d, 0.012, 0.05, 0.004, 77 + t, () => 1); yield; noise(r, t, d, 0.012, 0.05, 0.004, 78 + t, () => 1); yield; }
    const n = Math.floor(L * SR), ol = new Float32Array(n), or = new Float32Array(n); let peak = 0;
    for (let i = 0; i < n; i++) { ol[i] = l[i] + (i + n < l.length ? l[i + n] : 0); or[i] = r[i] + (i + n < r.length ? r[i + n] : 0); peak = Math.max(peak, Math.abs(ol[i]), Math.abs(or[i])); }
    const g = 0.7 / peak; for (let i = 0; i < n; i++) { ol[i] *= g; or[i] *= g; }
    return [ol, or];
  };

  // ---- playback (browser only)
  const A = LL.audio = { ctx: null, bufs: {}, tunes: {}, cur: null, want: null, vol: { music: 0.6, sfx: 0.7 }, job: null };
  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { A.ctx = new AC(); } catch (e) { return; }
    A.mus = A.ctx.createGain(); A.fx = A.ctx.createGain(); A.mus.connect(A.ctx.destination); A.fx.connect(A.ctx.destination); A.setVol();
  };
  A.setVol = function () { if (A.ctx) { A.mus.gain.value = A.vol.music * A.vol.music * 0.9; A.fx.gain.value = A.vol.sfx * A.vol.sfx * 0.9; } };
  const toBuf = ch => { const b = A.ctx.createBuffer(ch.length, ch[0].length, SR); ch.forEach((c, i) => b.getChannelData(i).set(c)); return b; };
  LL.sfx = function (k) {
    LL.lastSfx = k; if (!A.ctx || A.vol.sfx <= 0 || !SFX[k]) return;
    const b = A.bufs[k] || (A.bufs[k] = toBuf([SFX[k]()])), s = A.ctx.createBufferSource(); s.buffer = b; s.connect(A.fx); s.start();
  };
  A.play = function (name) { A.want = name; };
  A.tick = function (ms) { // called each frame: renders music in small parts and changes the piece softly
    if (!A.ctx || A.vol.music <= 0) return;
    const w = A.want; if (!w || (A.cur && A.cur.name === w)) return;
    if (!A.tunes[w]) {
      if (!A.job || A.job.name !== w) A.job = { name: w, it: LL.renderTune(w) };
      const t0 = Date.now(); let r; do { r = A.job.it.next(); } while (!r.done && Date.now() - t0 < (ms || 4));
      if (!r.done) return; A.tunes[w] = toBuf(r.value); A.job = null;
    }
    const now = A.ctx.currentTime;
    if (A.cur) { A.cur.g.gain.setTargetAtTime(0, now, 1.2); A.cur.s.stop(now + 7); }
    const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = A.tunes[w]; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, now, 1.5); s.connect(g); g.connect(A.mus); s.start(); A.cur = { name: w, s, g };
  };
})(typeof window !== 'undefined' ? window : globalThis);
