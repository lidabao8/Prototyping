// Presses random buttons, keys and map points, and looks for crashes. node tools/fuzz.cjs [seed] [seconds]
const { Head, LL } = require('./head.cjs'), ui = LL.ui, seed = +(process.argv[2] || 1), end = Date.now() + 1000 * (process.argv[3] || 25), r = LL.rng(seed);
const sizes = [[1280, 720], [1920, 1080], [1024, 640], [844, 390], [800, 1100], [1366, 768]], [W, H] = sizes[seed % sizes.length], h = new Head(W, H); LL.settings.unlock = true; let n = 0, last = []; const seen = {};
try {
  while (Date.now() < end) {
    if (process.env.TRACE) require('fs').writeFileSync('/tmp/trace' + seed, last.join(' > ') + ' | ' + LL.app.screen + ' t ' + (LL.G.w ? LL.G.w.t + ' ' + LL.G.m.id + JSON.stringify(LL.G.cam) : ''));
    const k = r(), ids = Object.keys(ui.rects).filter(i => !ui.rects[i].off && !/erase/.test(i)); seen[LL.app.screen] = (seen[LL.app.screen] || 0) + 1; let a;
    if (k < 0.45 && ids.length) { a = ids[Math.floor(r() * ids.length)]; if (/^(back|m:quit|f:quit)$/.test(a) && r() < 0.8) continue; last.push(a); h.frame(); if (h.has(a)) try { h.click(a); } catch (e) { if (!/control/.test(e.message)) throw e; } }
    else if (k < 0.7) { const x = r() * h.W, y = r() * h.H; last.push('at ' + x.toFixed(0) + ',' + y.toFixed(0)); h.clickAt(x, y); }
    else if (k < 0.85) { a = [' ', 'f', 'l', 'g', '0', '.', ',', 'Enter', 'Escape', 'Backspace', 'Tab', 'q', 'e', '1', '2', '3', '4'][Math.floor(r() * 17)]; last.push('key ' + a); h.key(a, { shift: r() < 0.3 }); }
    else if (k < 0.9) { ui.wheel = (r() - 0.5) * 600; ui.mx = r() * h.W; ui.my = r() * h.H; h.frame(); } else h.frames(5 + Math.floor(r() * 30), 0.05);
    last = last.slice(-12); n++; const c = LL.G.cam; if (c && !(isFinite(c.x) && isFinite(c.k))) throw new Error('camera broke');
  }
  console.log('ok   fuzz', seed, W + 'x' + H, n, 'actions', JSON.stringify(seen));
} catch (e) { console.log('FAIL fuzz', seed, e.stack.split('\n').slice(0, 6).join('\n'), '\n last:', last.join(' > ')); h.shot('fuzz-' + seed); process.exit(1); }
