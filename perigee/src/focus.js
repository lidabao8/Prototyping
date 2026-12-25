// Moves through menus with the arrow keys or the gamepad. One element is current (class foc). It can also be a disabled row, so the player can read it.
// Every sheet works with it when its controls are buttons, inputs, or elements with tabindex="0". data-first marks the element to start with.
const SEL = 'button,input,[tabindex="0"]'; let G = null, cur = null, show = false, want = null;
const root = () => { const u = G.ui; return u.p || document.querySelector('#dead') || u.t || null; };
const rect = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
const list = r => { const a = r ? [...r.querySelectorAll(SEL)] : []; const v = a.filter(e => rect(e).w > 0); return v.length ? v : a; };
const sig = e => (e.dataset.t || '') + (e.dataset.n || '') + (e.dataset.id || '') + '|' + String(e.className).replace(/\b(foc|on|sel|hov|lock|poor)\b/g, '').trim() + '|' + (e.tagName === 'INPUT' ? e.parentNode?.textContent || '' : e.textContent).replace(/[\d.,/×]+/g, '').slice(0, 40);
const out = () => { if (!cur) return; cur.classList.remove('foc'); cur.onblur?.({}); cur = null; };
function set(e, scroll = true) { if (cur === e) { e?.classList.add('foc'); return; } out(); cur = e; if (!e) return; e.classList.add('foc'); if (e.disabled) document.activeElement?.blur?.(); else e.focus({ preventScroll: true }); if (e.onfocus && document.activeElement !== e) e.onfocus({}); if (scroll) e.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }
const first = r => { const L = list(r); return r.querySelector('[data-first]') || L.find(e => e.classList.contains('sel') || (e.classList.contains('on') && !e.dataset.t)) || L.find(e => !e.classList.contains('x') && !e.dataset.t && !e.disabled) || L.find(e => !e.classList.contains('x') && !e.dataset.t) || L[0] || null; };
const live = () => { const r = root(); if (cur && !(cur.isConnected && r?.contains?.(cur))) cur = null; return r; };
export const nav = {
  on: () => show, current: () => cur, first,
  off() { if (!show) return; show = false; G.ui.r.classList.remove('nav'); out(); },
  start() { show = true; G.ui.r.classList.add('nav'); },
  focus(e) { if (show && e) set(e); },
  // arrows: finds the nearest control in that direction
  move(d, rep = 0) {
    const r = live(); if (!r) return; const fresh = !show || !cur; nav.start(); if (fresh) { const a = document.activeElement; set(a && a !== document.body && r.contains?.(a) && a.matches?.(SEL) ? a : first(r)); G.snd.play('tab'); return; }
    const X = d === 'left' ? -1 : d === 'right' ? 1 : 0, Y = d === 'up' ? -1 : d === 'down' ? 1 : 0; if (X && cur.tagName === 'INPUT' && (cur.type || cur.getAttribute('type')) === 'range') { slide(cur, X, rep); return; } if (X && cur.onstep) { cur.onstep(X); return; }
    const L = list(r), a = rect(cur); let b = null, best = 1e9; if (!a.w) { const i = L.indexOf(cur) + (X + Y); b = L[i]; } else for (const e of L) { if (e === cur) continue; const q = rect(e), gap = X ? (X > 0 ? q.l - a.r : a.l - q.r) : Y > 0 ? q.t - a.b : a.t - q.b; const c = X ? ((q.l + q.r) - (a.l + a.r)) * X : ((q.t + q.b) - (a.t + a.b)) * Y; if (c <= 2 || gap < -Math.min(X ? q.w : q.h, X ? a.w : a.h) * .5) continue; const o = X ? Math.max(0, q.t - a.b, a.t - q.b) : Math.max(0, q.l - a.r, a.l - q.r), m = X ? Math.abs((q.t + q.b) - (a.t + a.b)) / 2 : Math.abs(q.l - a.l); if (X && o > 0 && e.dataset.t == null && o > a.h * 1.5 && gap < 40) continue; const s = Math.max(0, gap) + o * 3 + m * (X ? .5 : .12); if (s < best) { best = s; b = e; } }
    if (b) { set(b); G.snd.play('tab'); } else if (Y) nav.scroll(Y * 90); },
  act(alt) { const r = live(); if (!r) return; if (!show || !cur) { nav.move('down'); return; } if (cur.disabled) { G.snd.play('no'); return; } if (cur.tagName === 'INPUT' && (cur.type || cur.getAttribute('type')) === 'text') { cur.focus(); return; } const e = cur; if (alt || typeof MouseEvent === 'function') e.dispatchEvent(new (typeof MouseEvent === 'function' ? MouseEvent : Event)('click', { bubbles: true, cancelable: true, shiftKey: !!alt })); else e.click(); },
  back() { const u = G.ui; if (u.p) { if (u.back) u.back(); else if (u.panel === 'help') u.hc(); else u.close(); } },
  tab(d) { const r = live(); if (!r) return; const T = [...r.querySelectorAll('[data-t]')]; if (!T.length) return; const i = T.findIndex(e => e.classList.contains('on')), n = T[(Math.max(i, 0) + d + T.length) % T.length]; nav.start(); want = 'first'; n.click(); if (want) { want = null; const q = live(); if (q && !cur) set(first(q)); } },
  scroll(d) { const r = root(); if (!r) return; let e = cur; while (e && e !== r && !(e.scrollHeight > e.clientHeight + 2 && /^(body|list|rdet|det)/.test(e.className))) e = e.parentNode; if (!e || e === r) e = [...r.querySelectorAll('.list,.body')].find(q => q.scrollHeight > q.clientHeight + 2); if (e) e.scrollTop += d; },
  typed(ok) { const e = document.activeElement; e?.ondone?.(ok); e?.blur?.(); if (show && e) set(cur || e); },
  // Keys in a menu. Returns true when the key was used here.
  key(e) { const c = e.code, d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[c]; if (!root()) return false; if (d) { nav.move(d, e.repeat ? 2 : 0); return true; } if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') { if (!e.repeat) { if (!cur && document.activeElement && root().contains?.(document.activeElement) && document.activeElement.matches?.('button')) { nav.start(); set(document.activeElement); } nav.act(e.shiftKey); } return true; } if (c === 'PageDown' || c === 'PageUp') { const s = c === 'PageDown' ? 1 : -1; if (root().querySelector('[data-t]')) { if (!e.repeat) nav.tab(s); } else nav.scroll(s * 300); return true; } return false; },
  // A page draws itself again: keep the place.
  keep(r) { const L = r ? list(r) : [], i = cur ? L.indexOf(cur) : -1, s = i >= 0 ? sig(cur) : null; return (q, same) => { if (!show || !q) return; if (want || !same || s == null) { if (want || !same || !cur?.isConnected) { want = null; cur = null; set(first(q)); } return; } if (cur?.isConnected && q.contains?.(cur)) return; const N = list(q); let b = null, m = 1e9; N.forEach((e, j) => { if (sig(e) === s && Math.abs(j - i) < m) { m = Math.abs(j - i); b = e; } }); cur = null; set(b || N[Math.min(i, N.length - 1)] || first(q), !b); }; },
};
function slide(e, X, rep) { const g = k => +(e.getAttribute(k) ?? 0), st = g('step') || 1, v = Math.max(g('min'), Math.min(g('max'), +e.value + X * st * (rep > 14 ? 4 : 1))), q = +v.toFixed(4); if (q === +e.value) return; e.value = q; e.dispatchEvent(new Event('input', { bubbles: true })); G.snd.play('ui'); }
export const useNav = g => { G = g; };
