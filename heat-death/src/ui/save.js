// Saves live in the browser. Three slots, one set of settings.
const KEY = 'heat-death-v1';
export const DEFAULTS = { difficulty: 'cold', palette: 'iron', master: 0.8, music: 0.7, sfx: 0.9, grain: 1, shake: 1, flash: 1, warnSeen: true, lead: true, signature: true, scale: 0, text: 1, keys: {} };
const fresh = () => ({ done: {}, parts: 0, owned: [], fit: {}, hull: 'wick', played: 0, ending: null, taperLost: false });
let data;
try { data = JSON.parse(localStorage.getItem(KEY)); } catch { data = null; }
if (!data || typeof data !== 'object') data = {};
data.settings = { ...DEFAULTS, ...(data.settings || {}) }; data.settings.keys ||= {};
data.slots = Array.from({ length: 3 }, (_, i) => (data.slots && data.slots[i]) ? { ...fresh(), ...data.slots[i] } : null);
data.slot ??= 0; data.best ||= {};
export const save = data;
export let storageOk = true;
export function store() { try { localStorage.setItem(KEY, JSON.stringify(data)); storageOk = true; } catch { storageOk = false; } }
export const slot = () => data.slots[data.slot];
export function openSlot(i) { data.slot = i; if (!data.slots[i]) data.slots[i] = fresh(); store(); return data.slots[i]; }
export function clearSlot(i) { data.slots[i] = null; store(); }
