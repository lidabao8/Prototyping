// The save lives in this browser. A code can move it to another one.
const KEY = 'wind-tunnel-1';
export const fresh = () => ({ v: 1, marks: {}, shapes: {}, best: {}, shelf: [], wall: [], set: { master: .8, fx: .8, music: .5, quality: 'auto', assist: true, shake: true, scale: 1, invert: false, units: 'metric', smooth: false }, seen: {}, tries: 0, metres: 0, ended: false });
let store = null; try { store = globalThis.localStorage; store?.getItem(KEY); } catch { store = null; }
export function load() { const f = fresh(); try { const s = JSON.parse(store?.getItem(KEY) || 'null'); if (s && s.v === 1) return { ...f, ...s, set: { ...f.set, ...s.set } }; } catch { /* a broken save starts again */ } return f; }
export function save(s) { try { store?.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
const pack = p => p.map(([x, y]) => [Math.round(x * 1e4), Math.round(y * 1e4)]).flat();
export const tight = p => p.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);
/** a shape as short text */
export const toCode = p => 'WT1.' + pack(p).map(n => n.toString(36)).join('.');
export function fromCode(s) { s = String(s).trim(); if (!s.startsWith('WT1.')) return null; const n = s.slice(4).split('.').map(q => parseInt(q, 36)); if (n.length < 24 || n.length > 800 || n.length % 2 || n.some(v => !Number.isFinite(v) || Math.abs(v) > 3e4)) return null; const o = []; for (let i = 0; i < n.length; i += 2) o.push([n[i] / 1e4, n[i + 1] / 1e4]); return o; }
