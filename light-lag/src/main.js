// Browser glue: canvas, pointer, keys, main loop.
(function () {
  const LL = window.LL, ui = LL.ui, cv = document.getElementById('c'), g = cv.getContext('2d');
  let W = 0, H = 0, last = 0, stop = false;
  function size() {
    const d = Math.min(2.5, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    const f = LL.uiScale(w, h); W = w / f; H = h / f; ui.s = f * d; ui.f = f;
  }
  const at = e => { ui.dx = e.clientX / ui.f - ui.mx; ui.dy = e.clientY / ui.f - ui.my; ui.mx = e.clientX / ui.f; ui.my = e.clientY / ui.f; };
  const fingers = new Map(); let gap = 0;
  cv.addEventListener('pointerdown', e => { ui.touch = e.pointerType === 'touch'; LL.audio.unlock(); fingers.set(e.pointerId, e); at(e); if (fingers.size > 1) { ui.down = false; gap = 0; LL.G.drag = null; return; } if (e.button === 2) { ui.right = true; return; } ui.down = ui.press = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* not needed */ } });
  cv.addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e); if (fingers.size > 1) { const [a, b] = [...fingers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); ui.mx = (a.clientX + b.clientX) / 2 / ui.f; ui.my = (a.clientY + b.clientY) / 2 / ui.f; if (gap) ui.pinch = (ui.pinch || 1) * d / gap; gap = d; return; } at(e); });
  const up = e => { const n = fingers.size; fingers.delete(e.pointerId); if (n > 1) return; if (e.button === 2) return; at(e); if (ui.down) ui.release = true; ui.down = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { fingers.delete(e.pointerId); ui.down = false; ui.active = null; }); cv.addEventListener('pointerleave', () => { if (!ui.down) { ui.mx = ui.my = -1; } });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); ui.wheel += e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 300 : 1); }, { passive: false });
  window.addEventListener('keydown', e => { LL.audio.unlock(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (['Tab', ' ', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault(); if (e.repeat && !/Arrow|Backspace/.test(e.key)) return; ui.keys.push({ key: e.key, shift: e.shiftKey }); });
  document.addEventListener('visibilitychange', () => { const a = LL.audio.ctx; if (document.hidden) { if (LL.app.screen === 'game') LL.G.save(); if (a) a.suspend(); } else if (a) a.resume(); });
  window.addEventListener('pagehide', () => { if (LL.app.screen === 'game' && LL.G.w && !LL.G.w.outcome) LL.G.save(); });
  if (document.documentElement.requestFullscreen) LL.fullscreen = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
  function frame(now) {
    if (stop) return; const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
    try {
      size(); g.setTransform(ui.s, 0, 0, ui.s, 0, 0); ui.begin(g, W, H, ui.s, dt); LL.app.frame(g, W, H, dt); if (ui.cursor !== cv.style.cursor) cv.style.cursor = ui.cursor; ui.end(); ui.pinch = 0; LL.audio.tick(LL.app.screen === 'game' && LL.G.ffwd ? 1 : 5);
    } catch (err) { stop = true; const d = document.getElementById('err'); d.hidden = false; d.querySelector('pre').textContent = String(err && err.stack || err); throw err; }
    requestAnimationFrame(frame);
  }
  const go = () => { LL.clearText(); requestAnimationFrame(t => { last = t; frame(t); }); };
  const F = [400, 600, 800].map(w => document.fonts.load(w + ' 20px "National Park"'));
  Promise.race([Promise.all(F), new Promise(r => setTimeout(r, 2500))]).then(go, go);
  document.fonts.ready.then(() => LL.clearText());
})();
