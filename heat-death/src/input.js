export const KEYS = {
  thrust: ['KeyW', 'Burn the engine'], back: ['KeyS', 'Brake (or gas backward)'], left: ['KeyA', 'Turn left'], right: ['KeyD', 'Turn right'],
  gas: ['ShiftLeft', 'Hold for cold gas: then W A S D push you'], gentle: ['KeyC', 'Quarter burn on or off'], brake: ['KeyX', 'Brake to a stop, or to a round orbit'], match: ['KeyV', 'Match speed with a contact'],
  port: ['KeyQ', 'Port radiator'], star: ['KeyE', 'Starboard radiator'], cast: ['KeyF', 'Cast a hot block at the cursor'],
  think: ['Space', 'Think fast (hold)'], slow: ['KeyT', 'Think slowly: time runs faster'], w1: ['Digit1', 'First weapon'], w2: ['Digit2', 'Second weapon'], w3: ['Digit3', 'Third weapon'],
  zoom: ['KeyZ', 'Near or far view'], signature: ['KeyH', 'Show or hide the signature line'],
};
export const keyName = c => ({ Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', AltLeft: 'Alt', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Tab: 'Tab', Backquote: '`' }[c] || c.replace(/^Key|^Digit/, ''));
export class Input {
  constructor(el, settings) {
    this.set = settings; this.down = new Set(); this.pressed = new Set(); this.mx = innerWidth / 2; this.my = innerHeight / 2; this.ml = this.mr = false; this.wheel = 0; this.overUI = false; this.active = false; this.capture = null;
    addEventListener('keydown', e => {
      if (this.capture) { e.preventDefault(); const f = this.capture; this.capture = null; f(e.code); return; }
      if (e.code === 'Escape' || (e.code === 'KeyP' && this.active)) { if (this.onEsc) this.onEsc(); return; }
      if (!this.active) return;
      if (e.metaKey || e.ctrlKey) return;
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Quote', 'Slash'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code); this.down.add(e.code);
    });
    addEventListener('keyup', e => this.down.delete(e.code));
    addEventListener('blur', () => { this.down.clear(); this.ml = this.mr = false; if (this.onBlur) this.onBlur(); });
    addEventListener('mousemove', e => { this.mx = e.clientX; this.my = e.clientY; });
    el.addEventListener('mousedown', e => { if (e.button === 0) this.ml = true; if (e.button === 2) this.mr = true; });
    addEventListener('mouseup', e => { if (e.button === 0) this.ml = false; if (e.button === 2) this.mr = false; });
    addEventListener('contextmenu', e => { if (this.active) e.preventDefault(); });
    el.addEventListener('wheel', e => { e.preventDefault(); this.wheel += clampWheel(e); }, { passive: false });
  }
  code(a) { return (this.set.keys && this.set.keys[a]) || KEYS[a][0]; }
  held(a) { const c = this.code(a); return this.down.has(c) || (c === 'ShiftLeft' && this.down.has('ShiftRight')); }
  hit(a) { return this.pressed.has(this.code(a)); }
  endFrame() { this.pressed.clear(); }
  reset() { this.down.clear(); this.pressed.clear(); this.ml = this.mr = false; }
}
const clampWheel = e => Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode === 1 ? 30 : 1)));
