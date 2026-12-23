// Merges mouse, keyboard, gamepad and touch into one steering vector and a few buttons.
const clamp1 = v => Math.max(-1, Math.min(1, v));
export class Input {
  constructor(el, S) {
    this.S = S; this.k = new Set(); this.m = { x: 0, y: 0 }; this.x = this.y = this.r = this.tx = this.ty = this.tz = 0; this.tap = new Set(); this.device = 'mouse'; this.touch = { x: 0, y: 0 }; this.held = {}; this.nav = []; this.pad = {}; this.mb = new Set(); this.look = { x: 0, y: 0, zoom: 0 }; this.drag = false;
    addEventListener('keydown', e => { if (this.capture) { e.preventDefault(); e.stopImmediatePropagation(); const c = this.capture; this.capture = null; c(e.code); return; } if (e.repeat) return; this.k.add(e.code); this.tap.add(e.code); if (this.playing) { this.device = this.S().steer === 'Mouse' && !Object.entries(this.S().keys).some(([n, c]) => c === e.code && /^(up|down|left|right)$/.test(n)) ? this.device : 'keys'; if (/^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); } }, true);
    addEventListener('keyup', e => this.k.delete(e.code));
    addEventListener('blur', () => { this.k.clear(); this.mb.clear(); this.drag = false; });
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const h = innerHeight / 2; this.m.x = Math.max(-1, Math.min(1, (e.clientX - innerWidth / 2) / (h * 0.85))); this.m.y = Math.max(-1, Math.min(1, (e.clientY - h) / (h * 0.85))); if (this.drag && this.px != null) { this.look.x += (e.clientX - this.px) / h; this.look.y += (e.clientY - this.py) / h; } this.px = e.clientX; this.py = e.clientY; if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) this.device = 'mouse'; });
    el.addEventListener('wheel', e => { if (this.playing) this.look.zoom += Math.sign(e.deltaY); }, { passive: true }); el.addEventListener('auxclick', e => e.preventDefault());
    // With keyboard steering the mouse is free, so any button drags the camera. With mouse steering only the middle one does.
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') { if (this.playing && (e.button === 1 || this.S().steer !== 'Mouse')) { e.preventDefault(); this.drag = true; this.px = e.clientX; this.py = e.clientY; return; } this.mb.add(e.button); this.tap.add('Mouse' + e.button); } });
    addEventListener('pointerup', e => { if (e.pointerType !== 'touch') this.drag = false; this.mb.delete(e.button); }); el.addEventListener('contextmenu', e => e.preventDefault());
    const st = document.getElementById('stick'), kn = st.firstElementChild; let id = null, o;
    const zone = document.getElementById('touch');
    zone.addEventListener('pointerdown', e => { if (e.target.closest('button') || id !== null || e.clientX > innerWidth * 0.62) return; id = e.pointerId; o = [e.clientX, e.clientY]; zone.setPointerCapture(id); st.style.left = o[0] + 'px'; st.style.top = o[1] + 'px'; st.classList.add('on'); this.device = 'touch'; });
    zone.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = (e.clientX - o[0]) / 58, y = (e.clientY - o[1]) / 58; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.touch = { x, y }; kn.style.transform = `translate(${x * 40}px,${y * 40}px)`; });
    // A drag on the right half turns the camera
    let id2 = null, o2; zone.addEventListener('pointerdown', e => { if (e.target.closest('button') || id2 !== null || e.pointerId === id || e.clientX <= innerWidth * 0.62) return; id2 = e.pointerId; o2 = [e.clientX, e.clientY]; zone.setPointerCapture(id2); });
    zone.addEventListener('pointermove', e => { if (e.pointerId !== id2) return; const h = innerHeight / 2; this.look.x += (e.clientX - o2[0]) / h; this.look.y += (e.clientY - o2[1]) / h; o2 = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) zone.addEventListener(n, e => { if (e.pointerId === id2) id2 = null; });
    const end = e => { if (e.pointerId === id) { id = null; this.touch = { x: 0, y: 0 }; st.classList.remove('on'); kn.style.transform = ''; } }; zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
    zone.querySelectorAll('[data-b]').forEach(b => { const n = b.dataset.b; b.addEventListener('pointerdown', e => { e.preventDefault(); this.device = 'touch'; this.held[n] = true; this.tap.add('T' + n); }); for (const v of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(v, () => (this.held[n] = false)); });
  }
  poll(dt) {
    const S = this.S(), K = S.keys, on = c => this.k.has(c); let x = 0, y = 0;
    const gp = [...(navigator.getGamepads?.() || [])].find(g => g && g.connected), was = this.pad; this.pad = {}; this.nav.length = 0; this.g2 = null;
    if (gp) {
      const dz = S.deadzone / 100, ax = v => Math.abs(v) < dz ? 0 : (Math.abs(v) - dz) / (1 - dz) * Math.sign(v), b = i => gp.buttons[i]?.value > 0.3; let gx = ax(gp.axes[0] || 0), gy = ax(gp.axes[1] || 0); this.g2 = [ax(gp.axes[2] || 0), ax(gp.axes[3] || 0)];
      const P = this.pad = { a: b(0), b: b(1), lb: b(4), rb: b(5), lt: b(6), rt: b(7), x: b(2), y: b(3), r3: b(11), l3: b(10), start: b(9), sel: b(8), up: b(12) || gy < -0.6, down: b(13) || gy > 0.6, left: b(14) || gx < -0.6, right: b(15) || gx > 0.6 };
      if (this.playing) { this.look.x += ((b(14) ? 1 : 0) - (b(15) ? 1 : 0)) * dt * 1.6; this.look.y += ((b(12) ? 1 : 0) - (b(13) ? 1 : 0)) * dt * 1.2; }
      for (const n in P) if (P[n] && !was[n]) this.nav.push(n); if (Object.values(P).some(Boolean) || Math.abs(gx) + Math.abs(gy) > 0.2) this.device = 'pad'; this.gp = gp; x = gx * Math.abs(gx) ** 0.4; y = gy * Math.abs(gy) ** 0.4;
    }
    const kx = (on(K.right) ? 1 : 0) - (on(K.left) ? 1 : 0), ky = (on(K.up) ? 1 : 0) - (on(K.down) ? 1 : 0);
    if (kx || ky) { x = kx; y = ky; }
    else if (this.device === 'mouse' && S.steer === 'Mouse') { const l = Math.hypot(this.m.x, this.m.y), k = l < 0.05 ? 0 : (l - 0.05) / 0.95 / l; x = this.m.x * k; y = this.m.y * k; const g = Math.min(1.25, 0.55 + l * 0.6); x *= g; y *= g; }
    if (this.device === 'touch') { x = this.touch.x; y = this.touch.y; }
    const sm = 1 - Math.exp(-dt * (this.device === 'keys' || kx || ky ? 7 : 16)); this.x += (x - this.x) * sm; this.y += (y - this.y) * sm;
    const P = this.pad, t = c => this.tap.has(c), hold = on(K.boost) || this.mb.has(0) || P.a || P.rt || this.held.boost;
    this.thrUp = !!hold; this.thrDn = !!(on(K.brake) || this.mb.has(2) || P.b || P.lt || this.held.brake); this.full = t(K.full); this.cut = t(K.cut);
const ax = (a, b) => (on(K[b]) ? 1 : 0) - (on(K[a]) ? 1 : 0), H = this.held, g2 = this.g2 || [0, 0], f = 1 - Math.exp(-dt * 14), to = (n, v) => (this[n] += (clamp1(v) - this[n]) * f, Math.abs(this[n]) < 0.01 && (this[n] = 0));
    to('r', ax('rollL', 'rollR') + (P.rb && !P.lb ? 1 : 0) - (P.lb && !P.rb ? 1 : 0)); to('tx', ax('slideL', 'slideR') + g2[0] + (H.slideR ? 1 : 0) - (H.slideL ? 1 : 0)); to('ty', ax('slideD', 'slideU') - g2[1]); to('tz', ax('slideB', 'slideF')); this.sas = t(K.sas); this.rail = t(K.rail) || t('Trail') || !!(P.lb && P.rb && (this.nav.includes('lb') || this.nav.includes('rb'))); this.decoy = t(K.decoy) || t('Tdecoy') || this.nav.includes('sel'); this.pdc = t(K.pdc) || t('Tpdc') || this.nav.includes('l3'); this.view = t(K.view) || t('Tview') || this.nav.includes('y'); this.quit = t('Enter') || t('NumpadEnter') || this.nav.includes('x'); this.back = !!(on(K.back) || this.pad.x || this.held.back); this.center = t(K.center) || this.nav.includes('r3');
    this.pause = t(K.pause) || t('Escape') || this.nav.includes('start'); this.tap.clear();
  }
  rumble(k, ms) { if (this.S().rumble && this.device === 'pad') this.gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, k), weakMagnitude: Math.min(1, k * 0.7) }).catch?.(() => {}); }
}
export const keyName = c => ({ ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Left Alt', Space: 'Space', Escape: 'Esc', ArrowUp: 'Up arrow', ArrowDown: 'Down arrow', ArrowLeft: 'Left arrow', ArrowRight: 'Right arrow' }[c] || c.replace(/^Key|^Digit/, '').replace(/([a-z])([A-Z])/g, '$1 $2'));
