// Saved stations. Each one has its own entry, three automatic saves from earlier, and a small picture.
//   perigee-stations       the list: { v: 1, list: [{ id, name, w, mode, orbits, rooms, date, auto: [{ i, orbits, date }] }] }
//   perigee-st-ID          the station.   perigee-st-ID-a0 to a2: earlier states, one every five minutes of play.   perigee-pic-ID: a JPEG picture
// The single save of the first version (perigee-save-1) moves into the list once.
import { ORBIT, WORLDS, MODES, BUILDS } from './data.js';
const IX = 'perigee-stations', OLD = 'perigee-save-1', D = id => 'perigee-st-' + id, A = (id, i) => `${D(id)}-a${i}`, P = id => 'perigee-pic-' + id;
export const MAX = 8, RING = 3, EVERY = 300;
const LS = () => localStorage, get = k => { try { return LS().getItem(k); } catch { return null; } }, del = k => { try { LS().removeItem(k); } catch { } };
const full = e => /quota/i.test(e?.name + e?.message) || e?.code === 22 || e?.code === 1014;
// '' when it worked, 'full' when there is no room, 'off' when the browser does not keep data.
const set = (k, v) => { try { LS().setItem(k, v); return LS().getItem(k) === v ? '' : 'off'; } catch (e) { return full(e) ? 'full' : 'off'; } };
const num = v => typeof v === 'number' && Number.isFinite(v), keysNow = () => { const o = []; try { for (let i = 0; i < LS().length; i++) o.push(LS().key(i)); } catch { } return o; };

// Text from a file must not become markup on a page, so these characters never enter the game.
const clean = (v, d = 0) => { if (d > 24) return null; if (typeof v === 'string') return v.replace(/[<>&"`]/g, '').slice(0, 4000); if (Array.isArray(v)) return v.map(q => clean(q, d + 1)); if (v && typeof v === 'object') { const o = {}; for (const k in v) if (k !== '__proto__' && k !== 'constructor' && !/[<>&"`]/.test(k)) o[k] = clean(v[k], d + 1); return o; } return v; };
export const cleanName = s => String(s ?? '').replace(/[<>&"`\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
// Says what is wrong with a save, or ''. It also repairs numbers that got lost.
export function check(o) {
  if (!o || typeof o !== 'object') return 'It can not be read.'; const s = o.st, p = o.pl; if (!s || !Array.isArray(s.cells) || !s.cells.length || !Array.isArray(s.eqs)) return 'The station is missing.'; if (!WORLDS[s.w]) return 'Its orbit is not known.'; if (!s.cells.every(c => c && num(c.x) && num(c.y) && num(c.z) && c.type)) return 'A module is damaged.';
  const C = new Set(s.cells.map(c => `${c.x},${c.y},${c.z}`)); if (!s.eqs.every(e => e && (BUILDS[e.t] || e.t === 'monitor') && C.has(e.c))) return 'It has equipment that this version does not know.'; if (!p || !Array.isArray(p.p) || !p.p.every(num) || p.p.length !== 3) return 'The astronaut is missing.'; if (!num(o.time)) return 'The clock is missing.';
  for (const k of ['hp', 'food', 'water', 'warm', 'o2', 'jet', 'yaw', 'pitch']) if (k in p && !num(p[k])) delete p[k]; for (const k of ['inv', 'tools', 'ups']) if (!p[k] || typeof p[k] !== 'object') p[k] = k === 'tools' ? { grapple: 1, welder: 1 } : {}; for (const k in p.inv) if (!num(p.inv[k])) p.inv[k] = 0;
  s.air = { o2: 20, n2: 75, co2: .4, ...s.air }; for (const [k, v] of [['T', 21], ['water', 0], ['prop', 0], ['bat', 0], ['alt', 420], ['time', 0]]) if (!num(s[k])) s[k] = v; s.leaks = Array.isArray(s.leaks) ? s.leaks.filter(l => l && C.has(l.c)) : []; o.known ||= {}; o.doneG ||= {}; o.wo ||= {}; o.goalI ||= 0; o.goalN ||= 0; return ''; }
const parse = t => { if (!t) return { why: 'It is not there.' }; let o; try { o = JSON.parse(t); } catch { return { why: 'It can not be read.' }; } const why = check(o); return why ? { why } : { o }; };

let ix = null; const store = () => set(IX, JSON.stringify(ix));
const fresh = () => { let id; do id = Math.random().toString(36).slice(2, 8); while (ix.list.some(e => e.id === id)); return id; };
const nextName = () => { for (let n = 1; ; n++) if (!ix.list.some(e => e.name === 'Station ' + n)) return 'Station ' + n; };
const facts = (e, o) => Object.assign(e, { name: cleanName(o.name) || e.name || nextName(), w: o.st.w, mode: MODES[o.mode] ? o.mode : 'normal', orbits: +(o.time / ORBIT).toFixed(1), rooms: o.st.cells.filter(c => c.type !== 'truss').length, won: o.stats?.left ? 1 : 0 });
export function load() {
  if (ix) return ix; try { ix = JSON.parse(get(IX)); } catch { } if (!ix || !Array.isArray(ix.list)) ix = { v: 1, list: [] }; ix.list = ix.list.filter(e => e && typeof e.id === 'string' && /^\w+$/.test(e.id)); for (const e of ix.list) { e.name = cleanName(e.name) || 'Station'; if (!Array.isArray(e.auto)) e.auto = []; }
  // a lost list: find the stations again
  for (const k of keysNow()) { const m = /^perigee-st-([a-z\d]+)$/.exec(k || ''); if (m && !ix.list.some(e => e.id === m[1])) { const { o } = parse(get(k)), e = { id: m[1], name: '', date: 0, auto: [] }; for (let i = 0; i < RING; i++) { const q = parse(get(A(e.id, i))).o; if (q) e.auto.push({ i, orbits: +(q.time / ORBIT).toFixed(1), date: 0 }); } if (o) facts(e, o); else e.name = nextName(); ix.list.push(e); store(); } }
  const old = get(OLD); if (old) { const id = fresh(), { o } = parse(old), e = { id, name: '', date: Date.now(), auto: [] }; if (o) facts(e, o); else e.name = nextName(); if (!set(D(id), old)) { ix.list.push(e); if (!store()) del(OLD); else { ix.list.pop(); del(D(id)); } } }
  return ix; }
export const forget = () => { ix = null; }; // for tests, and after another tab changed the list
export const stations = () => [...load().list].sort((a, b) => (b.date || 0) - (a.date || 0));
export const entry = id => load().list.find(e => e.id === id);
export const isFull = () => load().list.length >= MAX;
const tag = (o, id) => Object.defineProperty(o, 'slot', { value: id, enumerable: false, configurable: true });
// Reads a station: { o } or { why }. i is the number of an automatic save.
export function read(id, i) { const r = parse(get(i == null ? D(id) : A(id, i))); if (r.o) { const e = entry(id); if (e?.name) r.o.name = e.name; tag(r.o, id); } return r; }
export function latest(g) { load(); if (g.slot && entry(g.slot)) return read(g.slot).o || null; for (const e of stations()) { const { o } = read(e.id); if (o) return o; } return null; }
export const picture = id => { const s = get(P(id)); return s && /^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(s) ? s : ''; };

// Writes the station of the game. The oldest automatic saves give way when the browser has no more room.
export function put(g, o) {
  if (g.lost) return 'lost'; load(); let e = entry(g.slot), made = 0; if (!e) { if (isFull()) return fail(g, 'max'); e = { id: fresh(), name: '', date: 0, auto: [] }; if (g.name) e.name = cleanName(g.name); made = 1; } o.name = cleanName(o.name || g.name) || e.name || nextName(); const t = JSON.stringify(o); let r = set(D(e.id), t);
  if (r === 'full') { const gone = []; while (r === 'full' && e.auto.length) { const q = e.auto.shift(), k = A(e.id, q.i); gone.push([k, get(k), q]); del(k); r = set(D(e.id), t); } if (r === 'full') { gone.push([P(e.id), get(P(e.id))]); del(P(e.id)); r = set(D(e.id), t); }
    if (r) for (const [k, v, q] of gone.reverse()) if (v && !set(k, v) && q) e.auto.unshift(q); } // it did not help, so they come back
  if (r) return fail(g, r);
  facts(e, o); e.date = Date.now(); if (made) { ix.list.push(e); g.slot = e.id; g.ring = g.time; claim(g); } g.name = e.name;
  g.ring ??= g.time; if (g.time - g.ring >= EVERY || g.ring > g.time) { g.ring = g.time; const used = e.auto.map(q => q.i), i = [0, 1, 2].find(q => !used.includes(q)) ?? e.auto[0].i; if (!set(A(e.id, i), t)) { e.auto = e.auto.filter(q => q.i !== i); e.auto.push({ i, orbits: e.orbits, date: e.date }); } g.wantPic = 1; } if (made) g.wantPic = 1;
  r = store(); if (r) return fail(g, r); g.saveBad = ''; return ''; }
const FAIL = { full: ['The station is not saved', 'The browser has no more room for saves. Delete a station on the Stations page, or save this one to a file.'], max: ['The station is not saved', `There is room for ${MAX} stations. Delete one on the Stations page.`], off: ['The station is not saved', 'This browser does not keep saves. Before you leave, save the station to a file on the Stations page.'] };
export const failText = k => FAIL[k] || null;
function fail(g, k) { if (g.saveBad !== k) { g.saveBad = k; g.note(...FAIL[k], 'bad'); } return k; }
export const putPicture = (id, url) => { if (entry(id) && url?.startsWith('data:image')) set(P(id), url); };

export function rename(id, name) { const e = entry(id), n = cleanName(name); if (!e || !n) return false; e.name = n; const { o } = parse(get(D(id))); if (o) { o.name = n; set(D(id), JSON.stringify(o)); } store(); return true; }
export function remove(id) { load(); for (let i = 0; i < RING; i++) del(A(id, i)); del(D(id)); del(P(id)); ix.list = ix.list.filter(e => e.id !== id); store(); }
export function duplicate(id) { load(); const e = entry(id), t = get(D(id)); if (!e || !t) return 'It can not be read.'; if (isFull()) return FAIL.max[1]; const q = { ...e, id: fresh(), name: cleanName(e.name.slice(0, 23) + ' copy'), date: Date.now(), auto: [] }, { o } = parse(t); if (o) o.name = q.name; const r = set(D(q.id), o ? JSON.stringify(o) : t); if (r) { del(D(q.id)); return FAIL[r][1]; } const p = picture(id); if (p) set(P(q.id), p); ix.list.push(q); store(); return ''; }
// A file holds one station and its picture. A damaged one goes out as it is, so nothing is lost.
export function toFile(id, i) { const e = entry(id), { o } = read(id, i), raw = get(i == null ? D(id) : A(id, i)); return { name: `perigee-${(e?.name || 'station').toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '') || 'station'}.json`, text: o ? JSON.stringify({ perigee: 1, name: e.name, saved: new Date(e.date || Date.now()).toISOString(), save: o, picture: picture(id) }) : raw || '' }; }
export function fromFile(text) { load(); if (isFull()) return { why: FAIL.max[1] }; if (text.length > 4e6) return { why: 'The file is too large.' }; let f; try { f = JSON.parse(text); } catch { return { why: 'This is not a Perigee station file.' }; } const o = clean(f?.save || f), why = check(o); if (why) return { why: f?.perigee || f?.st ? 'The file is damaged. ' + why : 'This is not a Perigee station file.' };
  const e = { id: fresh(), name: cleanName(f.name || o.name), date: Date.now(), auto: [] }; if (e.name && ix.list.some(q => q.name === e.name)) e.name = cleanName(e.name.slice(0, 22) + ' (file)'); o.name = e.name || nextName(); facts(e, o); const r = set(D(e.id), JSON.stringify(o)); if (r) { del(D(e.id)); return { why: FAIL[r][1] }; } if (typeof f.picture === 'string' && f.picture.length < 2e5 && /^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(f.picture)) set(P(e.id), f.picture); ix.list.push(e); store(); return { id: e.id }; }

// ---- two tabs with the same station: only one of them may save
const ME = Math.random().toString(36).slice(2); let bc = null, heard = null;
export function watch(g) {
  if (typeof BroadcastChannel !== 'function') return; bc = new BroadcastChannel('perigee'); bc.unref?.();
  bc.onmessage = ({ data: m }) => { if (!m || m.from === ME) return; if (m.ask && m.ask === g.slot && g.playing && !g.lost) bc.postMessage({ from: ME, mine: m.ask }); if (m.mine) heard?.(m.mine); if (m.take && m.take === g.slot && g.playing) { g.lost = 1; g.away?.(); } if (m.list) { ix = null; g.listed?.(); } }; }
export const claim = g => { bc?.postMessage({ from: ME, take: g.slot }); };
export const told = () => bc?.postMessage({ from: ME, list: 1 });
// true when another tab plays this station now
export const busy = id => new Promise(done => { if (!bc || !id) return done(false); heard = q => { if (q === id) { heard = null; done(true); } }; bc.postMessage({ from: ME, ask: id }); setTimeout(() => { heard = null; done(false); }, 160); });
