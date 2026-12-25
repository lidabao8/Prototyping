// Keys, mouse buttons, and the gamepad.
// The rest of the game reads g.k and g.edge with FIXED codes: KeyE always means "use", whatever key the player chose for it (see ACTIONS, column c).
// Player text: write keyName('use') in code, or {use} in a text that goes through keyText(). Prompts ({ k: [['E', 'Open']] }), notes, goals, and pages are translated when they are drawn.
export const GROUPS_K = ['Move', 'Look and tools', 'Do', 'Pages'];
//             id        group name                              code the game reads   keys                         gamepad button
export const ACTIONS = [
  ['fwd', 0, 'Forward', 'KeyW', ['KeyW', 'ArrowUp']],
  ['back', 0, 'Back', 'KeyS', ['KeyS', 'ArrowDown']],
  ['left', 0, 'Left', 'KeyA', ['KeyA', 'ArrowLeft']],
  ['right', 0, 'Right', 'KeyD', ['KeyD', 'ArrowRight']],
  ['up', 0, 'Up', 'Space', ['Space'], 5],
  ['down', 0, 'Down', 'KeyC', ['KeyC', 'KeyQ'], 4],
  ['fast', 0, 'Faster', 'ShiftLeft', ['ShiftLeft', 'ShiftRight'], 10],
  ['home', 0, 'Return to the airlock', 'KeyH', ['KeyH'], 12],
  ['fire', 1, 'Use the tool', '', ['Mouse0'], 7],
  ['alt', 1, 'Release the grapple, or choose a part', '', ['Mouse2'], 1],
  ['zoom', 1, 'Zoom', 'KeyZ', ['KeyZ'], 6],
  ['lamp', 1, 'Helmet light', 'KeyL', ['KeyL'], 11],
  ['tool1', 1, 'Grapple', 'Digit1', ['Digit1']],
  ['tool2', 1, 'Constructor', 'Digit2', ['Digit2']],
  ['tool3', 1, 'Plasma cutter', 'Digit3', ['Digit3']],
  ['tool4', 1, 'Food', 'Digit4', ['Digit4']],
  ['tool5', 1, 'Drink', 'Digit5', ['Digit5']],
  ['next', 1, 'Next tool', '', ['WheelDown'], 15],
  ['prev', 1, 'Last tool', '', ['WheelUp'], 14],
  ['use', 2, 'Use, take, or open', 'KeyE', ['KeyE'], 0],
  ['use2', 2, 'Second use', 'KeyF', ['KeyF'], 2],
  ['turn', 2, 'Turn a new part', 'KeyR', ['KeyR'], 12],
  ['apart', 2, 'Take apart', 'KeyX', ['KeyX'], 13],
  ['inv', 3, 'Inventory', 'Tab', ['Tab'], 3],
  ['build', 3, 'Build', 'KeyB', ['KeyB'], 8],
  ['photo', 3, 'Photo mode', 'KeyO', ['KeyO']],
  ['pause', 3, 'Pause', 'KeyP', ['KeyP'], 9],
].map(([id, g, n, c, k, p]) => ({ id, g, n, c, k, p: p ?? null }));
export const ACT = Object.fromEntries(ACTIONS.map(a => [a.id, a]));
const LEFTY = { fwd: ['KeyI', 'ArrowUp'], back: ['KeyK', 'ArrowDown'], left: ['KeyJ', 'ArrowLeft'], right: ['KeyL', 'ArrowRight'], up: ['Space'], down: ['KeyN', 'KeyM'], fast: ['ShiftRight', 'ShiftLeft'], home: ['KeyH'], fire: ['Mouse2'], alt: ['Mouse0'], zoom: ['KeyY'], lamp: ['Semicolon'], tool1: ['Digit6'], tool2: ['Digit7'], tool3: ['Digit8'], tool4: ['Digit9'], tool5: ['Digit0'], use: ['KeyU'], use2: ['KeyO'], turn: ['BracketLeft'], apart: ['Quote'], inv: ['Backspace'], build: ['KeyP'], photo: ['Equal'], pause: ['Minus'] };
export const PRESETS_K = { right: {}, left: LEFTY };
// Pairs that can share one gamepad button: they never act at the same place.
const SHARE = [['turn', 'home']], shares = (a, b) => SHARE.some(s => s.includes(a) && s.includes(b));
const CANON = new Set(ACTIONS.map(a => a.c).filter(Boolean)), TOGGLE = { fast: 'tFast', zoom: 'tZoom', fire: 'tFire', use: 'tHold', apart: 'tHold' };

let G = null, set = {}; const S = { dev: 'key', style: 'xbox', layout: null, cap: null, on: new Map(), held: {}, latch: {}, idle: {}, pb: [], rep: 0, repT: 0, rx: 0, edge: 0, stick: 0, ax: { r: 0, f: 0, mag: 0 }, rumT: 0, home: 0, move: 0 };
export const device = () => S.dev, stick = () => S.ax;

// ---- bindings
export const keysOf = id => set.keys?.[id] || ACT[id].k;
export const padOf = id => (set.pad && id in set.pad ? set.pad[id] : ACT[id].p);
let map = null, pmap = null;
const remap = () => { map = {}; pmap = {}; for (const a of ACTIONS) { for (const k of keysOf(a.id)) if (k) map[k] = a.id; const p = padOf(a.id); if (p != null) (pmap[p] ||= []).push(a.id); } };
export function bindSettings(s) { set = s; remap(); refresh(); }
const same = (a, b) => a.length === b.length && a.every((v, i) => (v || '') === (b[i] || ''));
const put = (id, v) => { while (v.length && !v.at(-1)) v.pop(); (set.keys ||= {})[id] = v; if (same(v, ACT[id].k)) delete set.keys[id]; };
// Gives a key to an action. The action that had it before gets the old key of this one, or none. Returns the id of that other action.
export function bind(id, i, code) {
  if (code[0] === 'P' && /^Pad\d/.test(code)) { const b = +code.slice(3), old = padOf(id); let o = null; for (const a of ACTIONS) if (a.id !== id && padOf(a.id) === b && !shares(a.id, id)) { (set.pad ||= {})[a.id] = old; o = a.id; } (set.pad ||= {})[id] = b; remap(); refresh(); return o; }
  const mine = [...keysOf(id)], old = mine[i] || ''; let o = null; if (old === code) return null; const j = mine.indexOf(code); if (j >= 0) { mine[j] = old; mine[i] = code; put(id, mine); remap(); refresh(); return null; }
  for (const a of ACTIONS) if (a.id !== id) { const k = [...keysOf(a.id)], q = k.indexOf(code); if (q >= 0) { k[q] = old; put(a.id, k.filter(Boolean)); o = a.id; } } mine[i] = code; put(id, mine.filter(Boolean)); remap(); refresh(); return o; }
export function unbind(id, i) { if (i === 'pad') (set.pad ||= {})[id] = null; else { const k = [...keysOf(id)]; k.splice(i, 1); put(id, k); } remap(); refresh(); }
export function preset(name) { if (name === 'pad') delete set.pad; else { delete set.keys; const P = PRESETS_K[name]; for (const id in P) put(id, [...P[id]]); } remap(); refresh(); }
export const presetNow = () => Object.keys(PRESETS_K).find(n => ACTIONS.every(a => same(keysOf(a.id), PRESETS_K[n][a.id] || a.k))) || null;
export const missing = () => ACTIONS.filter(a => !keysOf(a.id).length && !['next', 'prev', 'photo'].includes(a.id)).map(a => a.id);
// The next key, mouse button, or gamepad button goes to fn(code). fn(null) means that the player pressed Escape.
export function capture(kind, fn) { S.cap = fn ? { kind, fn, t: performance.now() } : null; }

// ---- names
const LABEL = { Space: 'Space', Tab: 'Tab', Enter: 'Enter', Backspace: 'Backspace', Escape: 'Esc', CapsLock: 'Caps lock', ArrowUp: 'Up arrow', ArrowDown: 'Down arrow', ArrowLeft: 'Left arrow', ArrowRight: 'Right arrow', ShiftLeft: 'Left shift', ShiftRight: 'Right shift', ControlLeft: 'Left ctrl', ControlRight: 'Right ctrl', AltLeft: 'Left alt', AltRight: 'Right alt', Mouse0: 'Click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', WheelUp: 'Wheel up', WheelDown: 'Wheel down', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', Insert: 'Insert', Delete: 'Delete', Home: 'Home', End: 'End', PageUp: 'Page up', PageDown: 'Page down' };
export const label = c => { if (!c) return ''; const q = S.layout?.get?.(c); if (q && /^(Key|Digit|Semicolon|Quote|Comma|Period|Slash|Backslash|Bracket|Minus|Equal|Backquote|Intl)/.test(c)) return q.length === 1 ? q.toUpperCase() : q; return LABEL[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Pad '); };
const PADS = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Left stick', 'Right stick', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'],
  sony: ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'],
};
export const padLabel = b => b == null ? '' : PADS[S.style][b] || 'Button ' + (b + 1);
const keyLabel = id => { const k = keysOf(id); if (id === 'fast' && k.includes('ShiftLeft') && k.includes('ShiftRight')) return 'Shift'; return k.length ? label(k[0]) : ''; };
// The name of the key for an action, for the device in use. 'move', 'look', 'esc', 'ok', and 'all' are names for groups and menu keys.
export function keyName(id) {
  const pad = S.dev === 'pad'; if (id === 'esc') return pad ? padLabel(1) : 'Esc'; if (id === 'ok') return pad ? padLabel(0) : 'Enter'; if (id === 'all') return pad ? padLabel(2) : 'Shift-click'; if (id === 'look') return pad ? set.swap ? 'Left stick' : 'Right stick' : 'Mouse'; if (id === 'move') return pad ? set.swap ? 'Right stick' : 'Left stick' : ['fwd', 'left', 'back', 'right'].map(keyLabel).join(' '); if (id === 'doFire') { const n = keyName('fire'); return /click$/i.test(n) ? n : 'Press ' + n; } if (id === 'tools') return pad ? 'D-pad' : `${keyLabel('tool1')} to ${keyLabel('tool5')}`;
  if (!ACT[id]) return id; if (pad) { const n = padLabel(padOf(id)); if (n) return n; if (/^tool/.test(id)) return padLabel(padOf('next')) || keyLabel(id); } return keyLabel(id) || 'no key'; }
// Caps as the code writes them: the standard keys.
const LEG = { E: 'use', F: 'use2', B: 'build', R: 'turn', X: 'apart', H: 'home', L: 'lamp', Z: 'zoom', C: 'down', O: 'photo', P: 'pause', Tab: 'inv', Space: 'up', Shift: 'fast', Click: 'fire', 'Right click': 'alt', Mouse: 'look', Esc: 'esc', 'W A S D': 'move', 1: 'tool1', 2: 'tool2', 3: 'tool3', 4: 'tool4', 5: 'tool5' };
export const capName = s => LEG[s] ? keyName(LEG[s]) : ACT[s] || /^(move|look|esc|ok|all)$/.test(s) ? keyName(s) : s;
const ROUND = { A: 'pa', B: 'pb', X: 'px', Y: 'py', Cross: 'pa', Circle: 'pb', Square: 'px', Triangle: 'py' }, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const capHtml = s => { const n = capName(s); return `<kbd${S.dev === 'pad' ? ` class="pad${ROUND[n] ? ' ' + ROUND[n] : ''}"` : ''}>${esc(n)}</kbd>`; };
// Puts the player's own keys in a sentence. It takes {use} and also plain forms such as "Press E" and "(Tab)".
const PLAIN = /\b(press|hold|presses|holds) (Tab|Space|Shift|[EFBRXHLZCO])\b(?!')/gi, PAREN = /\((Tab|[EFBRXHLZ1-5])\)/g, TOK = /\{(\w+)\}/g;
export function keyText(s) {
  if (!s || typeof s !== 'string') return s; if (s.includes('{')) s = s.replace(TOK, (m, k) => ACT[k] || /^(move|look|esc|ok|all|tools|doFire)$/.test(k) ? keyName(k) : m);
  s = s.replace(PLAIN, (m, a, k) => LEG[k] ? `${a} ${keyName(LEG[k])}` : m).replace(PAREN, (m, k) => `(${keyName(LEG[k])})`);
  if (S.dev === 'pad') { const a = padLabel(0), x = padLabel(2); s = s.replace(/\bShift-click loads\b/g, x + ' loads').replace(/\bShift-click to\b/g, `Press ${x} to`).replace(/\bShift-click\b/g, 'Press ' + x).replace(/\bClick to\b/g, `Press ${a} to`).replace(/\bClick an?\b/g, m => `Press ${a} on ${m.slice(6)}`); }
  return S.dev === 'pad' || keyLabel('fire') !== 'Click' ? s.replace(/\bHold the mouse button\b/g, 'Hold ' + keyName('fire')) : s; }
// The same for a page that is already in the document: its texts and its key caps.
export function fixKeys(r) { if (!r) return; for (const c of [...r.childNodes]) { if (c.nodeType === 3) { const t = c.t0 && c.data === c.t1 ? c.t0 : c.data; if (/[{(]|press|hold|click/i.test(t)) { const n = keyText(t); if (n !== c.data) { c.t0 = t; c.data = n; } c.t1 = c.data; } } else if (c.nodeType === 1) { if (c.tagName === 'KBD') { if (c.dataset.fix === '0') continue; const o = c.dataset.k || (c.dataset.k = c.textContent), n = capName(o), k = S.dev === 'pad' ? 'pad ' + (ROUND[n] || '') : ''; if (c.textContent !== n) c.textContent = n; if ((c.className || '') !== k) c.className = k; } else if (!/^(svg|INPUT|IMG)$/i.test(c.tagName)) fixKeys(c); } } }
const WATCH = []; export const onKeys = f => WATCH.push(f); // f runs when the names of the keys change
function refresh() { for (const f of WATCH) f(); }
const use = d => { if (S.dev === d) return; S.dev = d; refresh(); };

// ---- presses
const latched = id => { const t = TOGGLE[id]; return t && (set[t] || (id === 'fast' && S.dev === 'pad')); };
function down(id, src) {
  const h = S.held[id] ||= new Set(), first = !h.size; h.add(src); if (!first) return; const a = ACT[id], g = G, tog = latched(id); let on = 1; if (tog) { on = S.latch[id] ? 0 : 1; S.latch[id] = on; S.idle[id] = 0; }
  if (a.c) { g.edge[a.c] = 1; g.k[a.c] = on; } const H = g.hands;
  if (id === 'fire') { g.m.down = !!on; g.m.click = true; } else if (id === 'alt') g.m.r = true; else if (id === 'inv') g.ui.open('craft'); else if (id === 'build') { H.select(1); g.ui.open('build'); } else if (id === 'pause') g.ui.open('pause'); else if (id === 'photo') g.photo?.open(); else if (id === 'lamp') { g.lampOn = !(g.head.intensity > 1); g.snd.play('flick'); } else if (/^tool/.test(id)) H.select(+id[4] - 1); else if (id === 'next' || id === 'prev') step(id === 'next' ? 1 : 4); }
function up(id, src) { const h = S.held[id]; if (!h?.delete(src) || h.size || latched(id)) return; const a = ACT[id]; if (a.c) G.k[a.c] = 0; if (id === 'fire') G.m.down = false; }
const step = d => { const g = G, H = g.hands, T = ['grapple', 'welder', 'cutter']; let i = H.want; for (let n = 0; n < 5; n++) { i = (i + d) % 5; if (i < 3 ? g.pl.tools[T[i]] : 1) break; } H.select(i); };
export function release() { S.on.clear(); for (const k in S.held) S.held[k].clear(); S.latch = {}; if (G) { G.k = {}; G.m.down = false; } S.ax.r = S.ax.f = S.ax.mag = 0; }
const press = (code, src = code) => { const id = map[code]; if (!id) { if (!CANON.has(code)) { G.k[code] = 1; G.edge[code] = 1; } return false; } S.on.set(src, id); down(id, src); return true; };
const lift = src => { const id = S.on.get(src); if (id) { S.on.delete(src); up(id, src); } else if (!CANON.has(src)) G.k[src] = 0; };
const take = code => { const c = S.cap; if (!c) return false; if (performance.now() - c.t < 60) return true; if (code === 'Escape') { S.cap = null; c.fn(null); return true; } if ((c.kind === 'pad') !== /^Pad\d/.test(code)) return true; if (/^(Meta|OS|F\d|ContextMenu|PrintScreen)/.test(code)) return true; S.cap = null; c.fn(code); return true; };

export function install(g, canvas, nav) {
  G = g; S.nav = nav; const doc = document, typing = e => e.target?.tagName === 'INPUT' && /^(text|)$/.test(e.target.type || e.target.getAttribute?.('type') || 'text'); let mv = 0, mt = 0; navigator.keyboard?.getLayoutMap?.().then(m => { S.layout = m; refresh(); }, () => { });
  doc.addEventListener('pointerlockchange', () => { if (!doc.pointerLockElement && g.playing && !g.ui.panel && !g.exp0 && S.dev !== 'pad') { if (g.grab?.esc) g.grab.esc(); else { g.ui.open('pause'); g.saveGame(); S.escT = performance.now(); } } g.exp0 = 0; release(); });
  const mdown = e => { const c = 'Mouse' + e.button; if (S.cap) { if (take(c)) { e.preventDefault(); e.stopPropagation?.(); S.eat = 1; } return; } nav.off(); use('key'); if (e.target && e.target !== canvas) return; if (!g.playing || g.ui.panel) return; if (!g.locked) { g.lock(); return; } press(c); e.preventDefault(); };
  canvas.addEventListener('mousedown', mdown); addEventListener('mousedown', e => { if (e.target !== canvas) mdown(e); }, true); addEventListener('mouseup', e => lift('Mouse' + e.button)); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('auxclick', e => e.preventDefault());
  addEventListener('click', e => { if (S.eat) { S.eat = 0; e.preventDefault(); e.stopPropagation(); } }, true); // the click that set a mouse button does nothing else
  addEventListener('mousemove', e => { const d = Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0), n = performance.now(); if (S.dev === 'pad' || nav.on()) { if (n - mt > 250) mv = 0; mt = n; mv += d; if (mv > 24) { use('key'); nav.off(); } } if (g.photo?.drag?.(e)) return; if (g.locked && S.dev !== 'pad' && !g.ui.panel && Math.abs(e.movementX) < 400) { const s = .0021 * g.set.sens * (g.pl.fov / 78); g.m.x += e.movementX * s; g.m.y += e.movementY * s * (g.set.invY ? -1 : 1); } });
  addEventListener('wheel', e => { const c = e.deltaY > 0 ? 'WheelDown' : 'WheelUp'; if (take(c)) return; if (g.photo?.wheel?.(e)) return; if (!g.playing || g.ui.panel) return; const t = performance.now(); if (t - (g.wt || 0) < 90) return; g.wt = t; press(c); lift(c); }, { passive: true });
  addEventListener('keydown', e => {
    const c = e.code, ui = g.ui; if (S.cap) { e.preventDefault(); take(c); return; } if (e.ctrlKey && !/^Control/.test(c) || e.metaKey) return; if (typing(e)) { if (c === 'Escape' || c === 'Enter') { e.preventDefault(); nav.typed(c === 'Enter'); } return; } use('key');
    if (!g.playing || ui.panel) {
      const id = map[c]; if (g.photo?.key?.(e, 1) || nav.key(e)) { e.preventDefault(); return; } if (e.repeat) return;
      if (c === 'Escape') { e.preventDefault(); if (performance.now() - (S.escT || -1e9) > 300) nav.back(); return; }
      if (g.playing && !ui.still && (id === 'inv' || id === 'use' || (id === 'build' && ui.panel === 'build'))) { e.preventDefault(); ui.close(); } else if (g.playing && ui.panel === 'pause' && id === 'pause') { e.preventDefault(); ui.close(); } return; }
    if (map[c] || c === 'Escape') e.preventDefault(); if (e.repeat) return; if (c === 'Escape') { g.edge.Escape = 1; if (g.grab?.esc) g.grab.esc(); else ui.open('pause'); return; } if (g.grab?.raw && /^Digit[1-6]$/.test(c)) { g.edge[c] = 1; return; } press(c); });
  addEventListener('keyup', e => { if (e.code === 'Space' && (g.ui.panel || !g.playing)) e.preventDefault(); if (g.photo?.key?.(e, 0)) return; lift(e.code); }); addEventListener('blur', release);
  addEventListener('gamepaddisconnected', () => { if (S.dev === 'pad') { use('key'); release(); if (g.playing && !g.ui.panel) { g.ui.open('pause'); g.saveGame(); } } }); }

// ---- the gamepad
const R = Math, cl = (v, a, b) => R.max(a, R.min(b, v)), DEAD = .14, curve = (x, y, o) => { const m = R.hypot(x, y); if (m < DEAD) { o.x = o.y = o.m = 0; return o; } const k = cl((m - DEAD) / (.94 - DEAD), 0, 1); o.x = x / m * k; o.y = y / m * k; o.m = k; return o; }, L = {}, Q = {};
const find = () => { let P; try { P = navigator.getGamepads?.() || []; } catch { return null; } let b = null; for (const p of P) if (p?.connected !== false && p?.buttons?.length >= 8 && p.axes?.length >= 2 && (!b || p.index === S.idx)) b = p; return b; };
// Where the look slows down and leans: the angle to the nearest thing that the tool can take.
function target(g) {
  const P = g.pl, T = S.v ||= P.p.clone(), D = S.d ||= P.p.clone(); P.dir(D); const hook = g.hands.name === 'grapple', max = hook ? (P.ups.grap2 ? 58 : 36) : 3.2; let b = null, best = .14; const see = (x, y, z, r, far) => { T.set(x - P.p.x, y - P.p.y, z - P.p.z); const l = T.length(); if (l > far || l < .5) return; const a = R.max(0, R.acos(cl(T.dot(D) / l, -1, 1)) - R.min(r / l, .06)); if (a < best) { best = a; b = { a, yaw: R.atan2(-T.x, -T.z), pitch: R.asin(T.y / l) }; } };
  for (const i of g.world.items) if (!i.net && !i.pull) see(i.p.x, i.p.y, i.p.z, .4, max); for (const l of g.st.leaks) see(l.pos.x, l.pos.y, l.pos.z, .1, 3.2); const s = g.world.site; if (s && g.hands.name === 'cutter') for (const n of s.nodes) see(n.p.x + s.g.position.x, n.p.y + s.g.position.y, n.p.z + s.g.position.z, n.r * .5, 5); return b; }
export function poll(g, dt) {
  const p = find(); auto(g, dt); if (!p) return; if (S.idx !== p.index || S.pid !== p.id) { S.idx = p.index; S.pid = p.id; WATCH.length && setTimeout(refresh); S.pb = []; S.style = /^(?!.*(xbox|xinput)).*(054c|dualsense|dualshock|playstation|wireless controller|sony)/i.test(p.id || '') ? 'sony' : 'xbox'; }
  const sw = set.swap ? 2 : 0; curve(p.axes[0 ^ sw] || 0, p.axes[1 ^ sw] || 0, L); curve(p.axes[2 ^ sw] || 0, p.axes[3 ^ sw] || 0, Q); let any = L.m > .3 || Q.m > .3; const now = [], was = S.pb; for (let i = 0; i < p.buttons.length; i++) { const b = p.buttons[i]; now[i] = (b.pressed && i !== 6 && i !== 7) || b.value > .35 ? 1 : 0; if (now[i] && !was[i]) any = true; } S.pb = now; if (any) use('pad'); if (S.dev !== 'pad') { S.ax.r = S.ax.f = S.ax.mag = 0; return; }
  if (S.cap) { for (let i = 0; i < now.length; i++) if (now[i] && !was[i]) { if (S.cap.kind !== 'pad') { if (i === 1) take('Escape'); } else take('Pad' + i); break; } S.eatPad = 1; return; } if (S.eatPad) { if (now.some(Boolean)) return; S.eatPad = 0; }
  if (g.photo?.pad?.(L, Q, now, was, dt)) return;
  if (!g.playing || g.ui.panel) { S.ax.r = S.ax.f = S.ax.mag = 0; menu(g, now, was, dt); return; }
  for (let i = 0; i < now.length; i++) if (now[i] !== (was[i] || 0)) for (const id of pmap[i] || []) { if (id === 'home' && (pmap[i].length > 1)) { if (!now[i]) { S.home = 0; up('home', 'Pad' + i); } continue; } if (now[i]) { if (id === 'pause' && g.grab?.esc) { g.grab.esc(); continue; } if (id === 'alt' && g.grab?.esc) { g.grab.esc(); continue; } down(id, 'Pad' + i); if (g.ui.panel) return; } else up(id, 'Pad' + i); }
  const hb = padOf('home'); if (hb != null && pmap[hb].length > 1 && now[hb]) { S.home += dt; if (S.home > .32) down('home', 'Pad' + hb); }
  S.ax.r = L.x; S.ax.f = -L.y; S.ax.mag = L.m; const o = Q.m; S.edge = o > .96 ? R.min(1, S.edge + dt * 2.4) : R.max(0, S.edge - dt * 6); // a full push turns faster after a moment
  let k = 1; const h = set.aim ?? 1; if (h && !g.grab) { const T = target(g); if (T) { const f = 1 - T.a / .14; k = 1 - f * (h > 1 ? .68 : .5); if ((o > .02 || L.m > .02) && T.a < .075) { const y = R.atan2(R.sin(T.yaw - g.pl.yaw), R.cos(T.yaw - g.pl.yaw)), e = 1 - R.exp(-dt * (h > 1 ? 3.2 : 1.6) * f); g.pl.yaw += y * e; g.pl.pitch += (T.pitch - g.pl.pitch) * e; } } }
  if (o) { const v = (.35 * o + .65 * o * o * o) / o, r = 2.5 * (set.padSens ?? 1) * (g.pl.fov / 78) * k * (1 + S.edge * .8) * dt; g.m.x += Q.x * v * r; g.m.y += Q.y * v * r * .78 * (set.invPad ? -1 : 1); }
  rumble(g, p, dt); }
// Latched keys let go by themselves when there is nothing more to do.
function auto(g, dt) { const H = g.hands, Z = S.latch; if (!H) return; const off = (id, idle, t) => { if (!Z[id]) return; S.idle[id] = idle ? (S.idle[id] || 0) + dt : 0; if (S.idle[id] > t) { Z[id] = 0; if (ACT[id].c) g.k[ACT[id].c] = 0; if (id === 'fire') g.m.down = false; } };
  off('fire', !H.welding && !['fly', 'item', 'anchor'].includes(H.gr.s) && !g.grab, .35); off('fast', !(g.k.KeyW || g.k.KeyS || g.k.KeyA || g.k.KeyD || g.k.Space || g.k.KeyC || S.ax.mag > .1), .5); off('use', H.prompt?.bar === undefined, .3); off('apart', !H.hold, .3); }
function menu(g, now, was, dt) {
  const N = S.nav, hit = i => now[i] && !was[i]; if (hit(0)) N.act(0); else if (hit(2)) N.act(1); else if (hit(1)) N.back(); else if (hit(9)) { if (g.playing) g.ui.still ? g.ui.panel === 'pause' ? g.ui.close() : N.back() : g.ui.close(); else N.act(0); } else if (hit(3) && g.playing && !g.ui.still) g.ui.close(); else if (hit(4)) N.tab(-1); else if (hit(5)) N.tab(1);
  const d = now[12] || L.y < -.6 ? 'up' : now[13] || L.y > .6 ? 'down' : now[14] || L.x < -.6 ? 'left' : now[15] || L.x > .6 ? 'right' : ''; if (d !== S.md) { S.md = d; S.rep = 0; S.repT = .36; if (d) N.move(d); } else if (d && (S.repT -= dt) < 0) { S.repT = .085; N.move(d, ++S.rep); } if (Q.m) N.scroll(Q.y * Q.m * 1100 * dt); }
// Vibration follows what the player does. The motors run in short pieces, so nothing can stay on.
export function buzz(a, b, ms = 90) { const p = find(), k = set.rumble ?? 1; if (!p || S.dev !== 'pad' || !k) return; const v = p.vibrationActuator; try { if (v?.playEffect) v.playEffect('dual-rumble', { duration: ms, strongMagnitude: cl(a * k, 0, 1), weakMagnitude: cl(b * k, 0, 1) })?.catch?.(() => { }); else p.hapticActuators?.[0]?.pulse?.(cl(R.max(a, b) * k, 0, 1), ms); } catch { } S.last = [a, b]; }
function rumble(g, p, dt) { const H = g.hands, P = g.pl; let a = 0, b = 0; if (g.shake > .03) a = cl(g.shake * 1.1, 0, 1); if (g.burn) a = R.max(a, .28); if (H.welding) b = .16 + R.random() * .10; if (H.reeling === 1) b = R.max(b, .20); if (P.bump > .04) a = R.max(a, P.bump * 2); const k = H.kick.z; if (k > .055 && (S.kz || 0) <= .055) { a = R.max(a, .35); b = R.max(b, .5); } S.kz = k; if ((S.rumT -= dt) > 0 && a < (S.last?.[0] || 0) + .2) return; if (a > .02 || b > .02) { buzz(a, b, 130); S.rumT = .1; } else S.last = null; }
