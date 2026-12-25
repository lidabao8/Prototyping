// Saves go to IndexedDB, because the worlds are too large for localStorage.
const open = () => new Promise((ok, no) => { const r = indexedDB.open('pantheon', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, fn) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction('s', mode), q = fn(t.objectStore('s')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); };
export async function put(slot, S) { const fx = S.fx; S.fx = []; try { await run('readwrite', (s) => { const m = { name: S.name || S.star.name, year: S.year, at: Date.now() }; s.put(m, 'meta-' + slot); return s.put(S, 'data-' + slot); }); } finally { S.fx = fx; } }
export const get = (slot) => run('readonly', (s) => s.get('data-' + slot));
export const meta = (slot) => run('readonly', (s) => s.get('meta-' + slot));
export const SLOTS = ['auto', '1', '2', '3'];
export const mine = () => { try { return JSON.parse(localStorage.getItem('pantheon-planets') || '[]'); } catch { return []; } };
export const keepMine = (L) => { try { localStorage.setItem('pantheon-planets', JSON.stringify(L.slice(-12))); } catch { /* storage is full or blocked */ } };
export const prefs = () => { try { return JSON.parse(localStorage.getItem('pantheon-prefs') || '{}'); } catch { return {}; } };
export const setPrefs = (o) => { try { localStorage.setItem('pantheon-prefs', JSON.stringify({ ...prefs(), ...o })); } catch { /* storage is blocked */ } };
