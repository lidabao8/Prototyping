// Cities, nations, cultures, faiths, loyalty, plots, treaties, and wars.
import { rand, range, pick, clamp, arc, topo, disk, hsl, dot, norm, add, mul, perp } from './math.js';
import { SPECIES, WILD, FIRST_WILD, PIRATE, AGES, era } from './data.js';
import { cityName, nationName, houseName, faithName, workName, TITLES } from './names.js';
import { at, cdir, solid, isSea } from './bodies.js';
import { habit } from './fields.js';

export const nat = (S, id) => S.nations[id];
export const civ = (S) => S.nations.filter((n) => n && n.id < FIRST_WILD && !n.dead);
export const fullName = (n) => n.id >= FIRST_WILD ? n.name : (Object.keys(n.by).length > 1 ? 'Empire of' : TITLES[clamp(Math.floor(n.tech), 0, 10)]) + ' ' + n.name;
export const citiesOf = (S, n, pid) => S.cities.filter((c) => c && c.n === n && (!pid || c.pid === pid));
export const atWar = (S, a, b) => !!S.hostile[a * 256 + b];
export const POPK = 42000; // people in one unit of density
export const headcount = (p) => { const v = p * POPK; return v >= 1e9 ? (v / 1e9).toFixed(1) + ' B' : v >= 1e6 ? (v / 1e6).toFixed(1) + ' M' : v >= 1e3 ? Math.round(v / 1e3) + ' k' : Math.round(v) + ''; };

export function log(S, text, o = {}) { S.log.push({ y: S.year, text, ...o }); if (S.log.length > 500) S.log.splice(0, 100); S.logN++; }
const freeId = (a, max) => { for (let i = 1; i < max; i++) if (!a[i]) return i; return 0; };

export function initWild(S) { for (const k in WILD) S.nations[k] = { id: +k, name: WILD[k].name, color: WILD[k].color, tech: 5, force: {}, by: {}, aim: {}, rels: {}, truce: {}, cul: 0, rel: 0, exh: 0, lost: 0, gold: 0, wild: 1 }; hostility(S); }
export function hostility(S) {
  const H = S.hostile; H.fill(0); const set = (a, b) => { H[a * 256 + b] = 1; H[b * 256 + a] = 1; };
  for (let w = FIRST_WILD; w < 256; w++) for (let k = 1; k < 256; k++) if (k !== w) set(w, k);
  for (const w of S.wars) for (const a of w.A) for (const b of w.B) set(a, b);
}

function color(S, hue) {
  let best = null, bs = -1; const used = civ(S).map((n) => n.hsl); for (let i = 0; i < 26; i++) { const c = [(hue + (i < 6 ? range(S, -0.07, 0.07) : rand(S)) + 1) % 1, range(S, 0.55, 0.9), range(S, 0.46, 0.68)]; let m = i < 6 ? 0.34 : 0.27; for (const u of used) { let d = Math.abs(u[0] - c[0]); d = Math.min(d, 1 - d) * 2.4 + Math.abs(u[2] - c[2]) * 1.2; m = Math.min(m, d); } if (m > bs) { bs = m; best = c; } }
  return best;
}
export function newCulture(S, sp, from) {
  const id = freeId(S.cultures, 250); if (!id) return from?.id || 1; const s = SPECIES[sp], v = (k, r) => (from ? from[k] : s[k]) * (1 + range(S, -r, r)), tongue = from ? from.tongue : s.tongue;
  const c = { id, sp, name: nationName(S, tongue), temp: from ? from.temp : s.temp, tol: s.tol, g: s.g, dry: s.dry || 0, grow: clamp(v('grow', 0.1), 0.5, 1.6), war: clamp(v('war', 0.12), 0.6, 1.7), craft: clamp(v('craft', 0.1), 0.6, 1.7), tongue, parent: from?.id || 0, color: hsl(s.hue + range(S, -0.12, 0.12), range(S, 0.4, 0.85), range(S, 0.4, 0.68)), born: S.year, works: [], size: 1, lived: s.temp };
  S.cultures[id] = c; return id;
}
export function newFaith(S, n, view) {
  const id = freeId(S.faiths, 250); if (!id) return 0; const f = S.faiths[id] = { id, name: faithName(S), color: hsl(rand(S), range(S, 0.4, 0.85), range(S, 0.45, 0.7)), born: S.year, view: view || (rand(S) < 0.6 ? 'devout' : 'fearful'), by: n.name };
  n.rel = id; const c = S.cities[n.cap]; if (c) { const b = S.byId[c.pid]; if (b) disk(topo(b.N), c.d, 1.2 / b.R, (i) => { if (b.own[i] === n.id) b.rel[i] = id; }); log(S, `${n.name} founds the ${f.name}`, { k: 'faith', pid: c.pid, d: c.d, n: n.id }); } return id;
}
export function newNation(S, o) {
  let id = 0; for (let i = 1; i < 250; i++) if (!S.nations[i]) { id = i; break; }
  if (!id) for (let i = 1; i < 250; i++) if (S.nations[i].dead && S.year - S.nations[i].dead > 4) { id = i; break; } if (!id) return null;
  const cul = S.cultures[o.cul], c = color(S, SPECIES[cul.sp].hue), n = { id, name: o.name || nationName(S, cul.tongue), hsl: c, color: hsl(...c), cul: o.cul, rel: o.rel || 0, house: houseName(S, cul.tongue), mood: pick(S, ['ambitious', 'cautious', 'greedy', 'pious', 'curious', 'cruel', 'just']), houseBorn: S.year, tech: o.tech || 0, gold: o.gold || 20, force: {}, by: {}, aim: {}, rels: {}, truce: {}, league: 0, cap: 0, exh: 0, lost: 0, bless: 0, curse: 0, awe: 0, born: S.year, plot: null, from: o.from || 0, built: 0, dead: 0, power: 1, peak: 0, story: [] };
  for (const m of S.nations) if (m && m.rels) { delete m.rels[id]; delete m.truce[id]; } for (const b of S.bodies) if (b.N) for (let i = 0; i < b.own.length; i++) if (b.own[i] === id) { b.own[i] = 0; b.ctl[i] = 0; }
  S.nations[id] = n; S.palN = (S.palN || 0) + 1; return n;
}
export function harbor(b, d) { // the nearest sea to a city
  let best = -1, bd = 9; const lim = 0.62 / b.R + 0.02; disk(topo(b.N), d, lim * 1.6, (i, f) => { if (b.comp[i]) { const q = 1 - f; if (q < bd) { bd = q; best = i; } } }); return best;
}
export function foundCity(S, b, d, n, o = {}) {
  let id = 0; for (let i = 1; i < 60000; i++) if (!S.cities[i]) { id = i; break; } const T = topo(b.N);
  const c = { id, pid: b.id, d, n: n.id, name: o.name || cityName(S, S.cultures[n.cul]?.tongue || 0), born: S.year, pop: 0.5, loyal: o.loyal ?? 80, unrest: 0, pc: harbor(b, d), space: 0, sup: 1, works: 0, hurt: 0 }; c.port = c.pc >= 0 ? b.comp[c.pc] : 0; S.cities[id] = c;
  const r = o.r || 0; disk(T, d, r ? r / b.R : 1.35 / b.R, (i, f) => {
    if (isSea(b, i)) return; if (r) { if (!b.own[i] || o.force) { b.own[i] = n.id; b.cul[i] = n.cul; b.rel[i] = n.rel; b.ctl[i] = Math.max(b.own[i] === n.id ? b.ctl[i] : 0, 0.35 + f * 0.65); b.cit[i] = id; b.pop[i] = Math.max(b.pop[i], (o.pop || 0.25) * (0.3 + f)); } }
    else if (b.own[i] === n.id) { const p = S.cities[b.cit[i]]; if (!p || arc(p.d, cdir(b, i)) > arc(d, cdir(b, i))) b.cit[i] = id; }
  });
  if (!n.cap || !S.cities[n.cap] || S.cities[n.cap].n !== n.id) n.cap = id; return c;
}
// a people appears: the god puts it there, or it wakes by itself
export function settle(S, b, d, sp) {
  const i = at(b, d); if (isSea(b, i)) return null; if (b.own[i] && b.own[i] < FIRST_WILD) { const n = nat(S, b.own[i]); disk(topo(b.N), d, 0.7 / b.R, (j) => { if (b.own[j] === n.id) b.pop[j] += 0.2; }); return n; }
  const cul = newCulture(S, sp), C = S.cultures[cul]; if (b.air > 0.24 && !b.tox) C.temp = clamp(b.temp[i], C.temp - C.tol * 0.8, C.temp + C.tol * 0.8);
  const n = newNation(S, { cul }); if (!n) return null; n.by[b.id] = { pop: 5, area: 5, front: 0 }; foundCity(S, b, d, n, { r: 1.15, pop: 0.22, force: 1 }); disk(topo(b.N), d, 1.6 / b.R, (j) => { if (!isSea(b, j)) b.veg[j] = Math.max(b.veg[j], 0.35); });
  log(S, `${n.name} is born. Its people are ${SPECIES[sp].name.toLowerCase()}`, { k: 'born', pid: b.id, d, n: n.id }); return n;
}
export function razeCity(S, c, why) { const n = nat(S, c.n); S.cities[c.id] = null; if (why && n) log(S, `${c.name} is destroyed${why === 1 ? '' : ' by ' + why}`, { k: 'ruin', pid: c.pid, d: c.d, n: c.n }); if (n) capitalCheck(S, n); }
export function capitalCheck(S, n) {
  if (n.id >= FIRST_WILD || n.dead) return; const c = S.cities[n.cap]; if (c && c.n === n.id) return; const L = citiesOf(S, n.id); if (!L.length) { fall(S, n); return; }
  n.cap = L.reduce((a, b) => b.pop > a.pop ? b : a).id; for (const q of L) q.loyal -= 12; log(S, `${n.name} moves its capital to ${S.cities[n.cap].name}`, { k: 'city', pid: S.cities[n.cap].pid, d: S.cities[n.cap].d, n: n.id });
}
export function fall(S, n, by) {
  n.dead = S.year; n.cap = 0; for (const w of S.wars) { w.A = w.A.filter((x) => x !== n.id); w.B = w.B.filter((x) => x !== n.id); } S.wars = S.wars.filter((w) => w.A.length && w.B.length); for (const l of S.leagues) l.members = l.members.filter((x) => x !== n.id); S.leagues = S.leagues.filter((l) => l.members.length > 1);
  for (const s of S.ships) if (s.n === n.id) { if (s.dmg > 2 && rand(S) < 0.5) { s.n = PIRATE; s.fleet = 0; s.task = null; } else s.hp = -1; } for (const o of S.outposts) if (o.n === n.id) o.n = 0;
  hostility(S); log(S, `${n.name} falls after ${Math.round(S.year - n.born)} years`, { k: 'fall', n: n.id });
}
export function captureCity(S, c, to, how = 'captures') {
  const b = S.byId[c.pid], old = nat(S, c.n), n = nat(S, to); if (!b) return; if (to >= FIRST_WILD) { razeCity(S, c, n.name.toLowerCase()); return; }
  const wasCap = old && old.cap === c.id; for (let i = 0; i < b.own.length; i++) if (b.cit[i] === c.id && old && b.own[i] === old.id) { b.own[i] = to; b.ctl[i] = Math.min(b.ctl[i], 0.4); b.pop[i] *= 0.9; }
  c.n = to; c.loyal = 45; c.unrest = 30; c.was = old?.id; c.got = S.year; n.gold += 15; n.exh = Math.max(0, n.exh - 0.06); if (old) { old.exh += wasCap ? 0.35 : 0.12; for (const w of S.wars) { if (w.A.includes(to) && w.B.includes(old.id)) { w.cA++; w.last = S.year; } if (w.B.includes(to) && w.A.includes(old.id)) { w.cB++; w.last = S.year; } } }
  log(S, `${n.name} ${how} ${c.name}${old ? ' from ' + old.name : ''}`, { k: 'war', pid: c.pid, d: c.d, n: to, big: wasCap }); if (old) capitalCheck(S, old);
}
export const rel = (a, b) => a.rels[b.id] || 0;
export const shift = (S, a, b, v) => { a.rels[b.id] = clamp((a.rels[b.id] || 0) + v, -100, 100); b.rels[a.id] = clamp((b.rels[a.id] || 0) + v, -100, 100); };

export function declareWar(S, a, b, why = 'land', o = {}) {
  if (a === b || a.dead || b.dead || atWar(S, a.id, b.id)) return null; const lg = (n) => n.league ? (S.leagues.find((l) => l.id === n.league)?.members || [n.id]) : [n.id];
  if (a.league && a.league === b.league) leave(S, a); const A = [a.id], B = [b.id];
  for (const m of lg(b)) if (m !== b.id && m !== a.id && !A.includes(m) && rand(S) < 0.75) B.push(m); for (const m of lg(a)) if (m !== a.id && !B.includes(m) && rand(S) < 0.45) A.push(m);
  const w = { id: S.nextId++, name: `${pick(S, ['War of', 'Conflict of', 'War for'])} ${pick(S, citiesOf(S, b.id))?.name || b.name}`, A, B, a: a.id, b: b.id, start: S.year, last: S.year, why, cA: 0, cB: 0 }; S.wars.push(w); for (const x of A) for (const y of B) { const p = nat(S, x), q = nat(S, y); shift(S, p, q, -30); delete p.truce[y]; delete q.truce[x]; }
  hostility(S); const c = S.cities[b.cap]; const space = o.space || !sharedWorld(a, b); log(S, `${a.name} declares ${space ? 'interplanetary war' : 'war'} on ${b.name} over ${why}`, { k: 'war', pid: c?.pid, d: c?.d, n: a.id, big: 1 }); return w;
}
export function endWar(S, w, how) {
  S.wars = S.wars.filter((x) => x !== w); for (const x of w.A) for (const y of w.B) { const a = nat(S, x), b = nat(S, y); if (a && b) { a.truce[y] = b.truce[x] = S.year + range(S, 18, 45); a.rels[y] = b.rels[x] = clamp(rel(a, b) + 12, -45, 100); } }
  for (const x of [...w.A, ...w.B]) { const n = nat(S, x); if (n) { n.exh *= 0.5; n.aim = {}; } } const a = nat(S, w.a), b = nat(S, w.b); hostility(S);
  if (a && b && !a.dead && !b.dead) { const win = w.cA > w.cB ? a : w.cB > w.cA ? b : null, lose = win === a ? b : a; if (win) { const g = Math.min(lose.gold * 0.4, 120); lose.gold -= g; win.gold += g; } log(S, how || (win ? `${lose.name} pays ${win.name} for peace` : `${a.name} and ${b.name} make peace`), { k: 'peace', n: (win || a).id }); }
}
function leave(S, n) { const l = S.leagues.find((x) => x.id === n.league); n.league = 0; if (l) { l.members = l.members.filter((x) => x !== n.id); if (l.members.length < 2) { for (const m of l.members) nat(S, m).league = 0; S.leagues = S.leagues.filter((x) => x !== l); log(S, `${l.name} falls apart`, { k: 'peace' }); } } }
export function ally(S, a, b) {
  if (atWar(S, a.id, b.id) || a.dead || b.dead) return; if (a.league && a.league === b.league) return; if (b.league) [a, b] = [b, a]; if (b.league) leave(S, b); let l = S.leagues.find((x) => x.id === a.league);
  if (!l) { l = { id: S.nextId++, name: `${pick(S, ['League of', 'Pact of', 'Union of', 'Accord of'])} ${S.cities[a.cap]?.name || a.name}`, members: [a.id], born: S.year }; a.league = l.id; S.leagues.push(l); } l.members.push(b.id); b.league = l.id; shift(S, a, b, 25); log(S, `${b.name} and ${a.name} join in the ${l.name}`, { k: 'peace', n: b.id });
}
export const sharedWorld = (a, b) => { for (const k in a.by) if (b.by[k]) return +k; return 0; };
const border = (S, a, b) => { let s = 0; for (const k in a.by) { const B = S.byId[k]; if (B?.adj) s += B.adj[a.id * 256 + b.id] || 0; } return s; };
export const hasPort = (S, n) => citiesOf(S, n.id).some((c) => c.space >= 1);
export function canReach(S, a, b) { if (border(S, a, b) > 1) return 1; if (sharedWorld(a, b)) return a.tech > 2 && citiesOf(S, a.id).some((c) => c.port) ? 2 : 0; return a.tech > 7.4 && S.laws.spaceflight && hasPort(S, a) ? 3 : 0; }

export function revolt(S, c, why = 'breaks away from') {
  const old = nat(S, c.n), b = S.byId[c.pid]; if (!old || !b) return null; const all = citiesOf(S, old.id); if (all.length < 2) return null;
  const i = at(b, c.d), far = S.cities[old.cap]?.pid !== c.pid; let cul = b.cul[i] || old.cul; if (S.laws.evolution && (far || rand(S) < 0.3) && S.cultures[cul]) cul = newCulture(S, S.cultures[cul].sp, S.cultures[cul]);
  const n = newNation(S, { cul, rel: b.rel[i] || old.rel, tech: old.tech * 0.97, gold: 30, from: old.id }); if (!n) return null;
  const go = all.filter((q) => q.id !== old.cap && (q === c || (q.pid === c.pid && q.loyal < 45 && arc(q.d, c.d) < 7 / b.R))); const ids = new Set(go.map((q) => q.id)); let w = 0;
  for (let j = 0; j < b.own.length; j++) if (b.own[j] === old.id && ids.has(b.cit[j])) { b.own[j] = n.id; b.ctl[j] *= 0.55; if (cul !== b.cul[i] && b.cul[j] === b.cul[i]) b.cul[j] = cul; w++; }
  if (cul !== b.cul[i]) b.cul[i] = cul; for (const q of go) { q.n = n.id; q.loyal = 85; q.unrest = 0; } n.cap = c.id; const share = go.length / all.length; n.force[b.id] = (old.force[b.id] || 0) * (far ? 0.7 : share) + 1.5; old.force[b.id] = (old.force[b.id] || 0) * (far ? 0.3 : 1 - share); n.by[b.id] = { pop: w * 0.3, area: w, front: 0 };
  for (const s of S.ships) if (s.n === old.id && s.home && ids.has(s.home)) { s.n = n.id; s.fleet = 0; } for (const m of civ(S)) if (m !== n) n.rels[m.id] = m.rels[n.id] = clamp((old.rels[m.id] || 0) * -0.3, -40, 40); n.rels[old.id] = old.rels[n.id] = -45;
  log(S, `${n.name} ${why} ${old.name} with ${go.length} ${go.length > 1 ? 'cities' : 'city'}`, { k: 'revolt', pid: b.id, d: c.d, n: n.id, big: 1 }); if (rand(S) < (far ? 0.6 : 0.8)) declareWar(S, old, n, 'independence'); else old.truce[n.id] = n.truce[old.id] = S.year + 25; return n;
}

const REASONS = ['old borders', 'an insult', 'fertile land', 'trade tolls', 'a broken oath', 'a stolen relic'];
// one year of a nation
export function nationYear(S, n) {
  const cs = citiesOf(S, n.id); if (!cs.length) { if (S.year - n.born > 1) fall(S, n); return; } capitalCheck(S, n); if (n.dead) return;
  const cap = S.cities[n.cap], home = S.byId[cap.pid], C = S.cultures[n.cul], age = AGES[home.age], wars = S.wars.filter((w) => w.A.includes(n.id) || w.B.includes(n.id)); n.bless = Math.max(0, n.bless - 1); n.curse = Math.max(0, n.curse - 1); n.awe *= 0.97;
  let pop = 0, area = 0, rich = 0; for (const k in n.by) { if (!S.byId[k]) { delete n.by[k]; continue; } pop += n.by[k].pop; area += n.by[k].area; rich += n.by[k].rich || 0; } n.pop = pop; n.area = area; n.peak = Math.max(n.peak, pop);
  // knowledge
  let top = 0; const near = civ(S).filter((m) => m !== n && (sharedWorld(n, m) || (n.tech > 7 && m.tech > 7))); for (const m of near) if (rel(n, m) > -50) top = Math.max(top, m.tech);
  const was = Math.floor(n.tech); n.tech = Math.min(10.9, n.tech + (0.0045 + 0.00125 * Math.log2(1 + pop / 12)) * C.craft * (age.craft || 1) * (n.mood === 'curious' ? 1.2 : 1) * (1 - n.tech * 0.035) + Math.max(0, top - n.tech) * 0.005);
  if (Math.floor(n.tech) > was) { const e = era(n.tech), first = !S.firsts[e]; if (first) S.firsts[e] = n.name; log(S, `${n.name} enters the ${e} era${first ? ', the first to do so' : ''}`, { k: 'tech', pid: cap.pid, d: cap.d, n: n.id, big: first }); }
  n.gold = Math.min(4000, n.gold + pop * 0.012 * (1 + n.tech * 0.22) + rich * 0.03 + S.outposts.filter((o) => o.n === n.id).length * 7); n.exh = Math.max(0, n.exh - (wars.length ? 0.006 : 0.05));
  // armies
  const cost = 0.02; for (const k in n.by) { const t = n.by[k].pop * (wars.length ? 0.1 : 0.035) * C.war * (1 - Math.min(0.6, n.exh * 0.5)), f = n.force[k] || 0; n.force[k] = f + (t - f) * (t > f ? 0.12 : 0.05); } for (const k in n.force) if (!n.by[k]) { n.force[k] *= 0.96; if (n.force[k] < 0.05 || !S.byId[k]) delete n.force[k]; }
  let sum = 0; for (const k in n.force) sum += n.force[k]; n.gold = Math.max(0, n.gold - sum * cost); let fleet = 0; for (const s of S.ships) if (s.n === n.id) fleet += s.hp * (s.dmg > 0 ? 1 : 0.1); n.army = sum; n.fleet = fleet; n.power = sum * (1 + n.tech * 0.32) * C.war + fleet * 0.12 + pop * 0.02;
  // faith and great works
  if (!n.rel && n.tech > 0.7 && rand(S) < 0.02) newFaith(S, n); if (n.awe > 40 && S.faiths[n.rel]?.by !== n.name && rand(S) < 0.2) { newFaith(S, n, 'devout'); n.awe = 0; } if (n.awe < -40 && S.faiths[n.rel]?.view !== 'fearful' && rand(S) < 0.2) { newFaith(S, n, 'fearful'); n.awe = 0; }
  if (n.tech > 1 && rand(S) < 0.008 * C.craft) { const c = pick(S, cs), w = { name: workName(S), city: c.name, y: S.year }; c.works++; C.works.push(w); if (C.works.length > 40) C.works.shift(); n.tech += 0.02; log(S, `“${w.name}” is written in ${c.name}`, { k: 'faith', pid: c.pid, d: c.d, n: n.id, small: 1 }); }
  // loyalty
  const N = cs.length; let sad = null;
  for (const c of cs) {
    const b = S.byId[c.pid]; if (!b) { razeCity(S, c); continue; } const i = at(b, c.d), off = c.pid !== cap.pid; c.unrest = Math.max(0, c.unrest - 0.8); const block = b.block?.[n.id];
    let L = 68 - (off ? 24 : arc(c.d, cap.d) * b.R * 1.15) - (b.cul[i] !== n.cul ? 20 : 0) - (b.rel[i] && n.rel && b.rel[i] !== n.rel ? 10 : 0) - n.exh * 26 - Math.max(0, N - 7) * 0.85 + n.tech * 2.1 - c.unrest + (age.loyal || 0) + (n.bless ? 25 : 0) - (n.curse ? 25 : 0) + (n.mood === 'just' ? 8 : n.mood === 'cruel' ? -8 : 0) - (block ? 14 : 0) - (b.inf[i] > 0 ? 10 : 0);
    if (c.id === n.cap) L = 100; c.loyal += (clamp(L, 0, 100) - c.loyal) * 0.09; if (c.loyal < 24 && (!sad || c.loyal < sad.loyal)) sad = c; if (off && block && b.air < 0.24) c.sup = Math.max(0, c.sup - 0.05); else c.sup = Math.min(1, c.sup + 0.1);
    if (c.sup < 0.3) disk(topo(b.N), c.d, 1 / b.R, (j) => { if (b.own[j] === n.id) b.pop[j] *= 0.93; });
    if (n.tech >= 7 && S.laws.spaceflight && c.space < 1 && (c.id === n.cap || (off && !cs.some((q) => q.pid === c.pid && q.space > 0 && q !== c)) || (c.pop > 14 && c.space > 0) || (c.pop > 20 && rand(S) < 0.01)) && n.gold > 6) { const z = c.space; c.space = Math.min(1, c.space + 0.09); n.gold -= 5; if (c.space >= 1 && z < 1) log(S, `${c.name} opens a spaceport`, { k: 'space', pid: c.pid, d: c.d, n: n.id }); }
  }
  if (sad && S.laws.rebellion && rand(S) < 0.09) revolt(S, sad);
  if (S.laws.plots) plots(S, n, cs, near);
  // treaties and enemies
  const rank = civ(S).sort((a, b) => b.power - a.power), boss = rank[0]; let foe = null, fs = 0;
  for (const m of near) {
    const r = rel(n, m), bd = border(S, n, m); let v = (0 - r) * 0.012 + (bd ? -0.35 - Math.min(0.6, bd * 0.012) : 0) + (n.cul === m.cul ? 0.45 : SPECIES[C.sp] !== SPECIES[S.cultures[m.cul]?.sp] ? -0.12 : 0.1) + (n.rel && n.rel === m.rel ? 0.35 : n.rel && m.rel ? -0.2 : 0) + (n.league && n.league === m.league ? 0.8 : 0) + (age.war ? -0.8 : 0) + range(S, -1.2, 1.2); if (boss !== n && boss !== m && boss.power > (n.power + m.power) * 1.2) v += 0.55; if (n.mood === 'cruel') v -= 0.15; shift(S, n, m, v);
    if (S.year < (n.truce[m.id] || 0) || atWar(S, n.id, m.id)) continue; if (n.league && n.league === m.league) continue;
    if (r > 38 && !(n.league && m.league) && rand(S) < 0.03 && (S.leagues.find((l) => l.id === (n.league || m.league))?.members.length || 0) < 5) { ally(S, n, m); continue; }
    const greed = (n.mood === 'ambitious' ? 1.6 : n.mood === 'greedy' ? 1.3 : n.mood === 'cautious' ? 0.5 : 1) * C.war * (age.war ? 1.6 : 1), rt = n.power / (m.power + 0.5); if (r < -18 && rt > 0.75) { const s = (-r / 60) * Math.min(2.2, rt) * greed; if (s > fs && canReach(S, n, m)) { fs = s; foe = m; } }
  }
  if (foe && S.laws.wars && !wars.length && n.exh < 0.35 && n.tech > 0.4 && rand(S) < 0.05 * fs) { const bd = border(S, n, foe); declareWar(S, n, foe, n.rel && foe.rel && n.rel !== foe.rel && rand(S) < 0.35 ? 'faith' : n.cul !== foe.cul && rand(S) < 0.25 ? 'an old hatred' : foe.power === boss.power ? 'fear of its power' : bd ? pick(S, REASONS) : 'trade routes', {}); }
  for (const w of wars) if (w.a === n.id || w.b === n.id || (!nat(S, w.a) || nat(S, w.a).dead)) { const m = nat(S, w.a === n.id ? w.b : w.a), t = S.year - w.start, stale = S.year - w.last; if (!S.laws.wars && !w.force) { endWar(S, w); break; } if (w.force > S.year) continue; if ((n.exh > 0.7 && rand(S) < 0.12) || (stale > 40 && rand(S) < 0.1) || (t > 15 && m && m.exh > 0.45 && n.exh > 0.45 && rand(S) < 0.1)) { endWar(S, w); break; } }
  // the general picks one place to push
  for (const k in n.by) { const b = S.byId[k]; if (!wars.length || !b) { delete n.aim[k]; continue; } const a = n.aim[k]; if (a && S.cities[a.c] && atWar(S, n.id, S.cities[a.c].n) && S.year - a.y < 30) continue; let bt = null, bs = 1e9; const mine = cs.filter((c) => c.pid === +k); for (const e of S.cities) if (e && e.pid === +k && atWar(S, n.id, e.n)) for (const c of mine) { const s = arc(c.d, e.d) * b.R - (nat(S, e.n)?.cap === e.id ? 1.5 : 0); if (s < bs) { bs = s; bt = e; } } if (bt) n.aim[k] = { c: bt.id, d: bt.d, y: S.year }; else delete n.aim[k]; }
}
const PLOTS = {
  coup: ['prepares to seize the throne', 9], sedition: ['spreads unrest in a rival nation', 7], war: ['pushes for a war', 5], reform: ['plans a reform', 8], pact: ['works on a secret pact', 6],
};
function plots(S, n, cs, near) {
  if (n.plot) {
    const p = n.plot; p.t += 1; if (p.t < PLOTS[p.k][1]) return; n.plot = null; const m = p.m && nat(S, p.m), c = S.cities[n.cap], L = { pid: c.pid, d: c.d, n: n.id }; if (rand(S) < 0.35) { log(S, `A plot of House ${p.house} in ${n.name} is discovered`, { k: 'plot', small: 1, ...L }); return; }
    if (p.k === 'coup') { const o = n.house; n.house = p.house; n.houseBorn = S.year; n.mood = pick(S, ['ambitious', 'cautious', 'greedy', 'pious', 'curious', 'cruel', 'just']); for (const q of cs) q.unrest += range(S, 0, 18); log(S, `House ${n.house} overthrows House ${o} in ${n.name}`, { k: 'plot', ...L }); }
    else if (p.k === 'sedition' && m && !m.dead) { const q = pick(S, citiesOf(S, m.id).filter((x) => x.id !== m.cap)); if (q) { q.unrest += 40; q.loyal -= 25; log(S, `Agents of ${n.name} stir up ${q.name}`, { k: 'plot', pid: q.pid, d: q.d, n: n.id }); } }
    else if (p.k === 'war' && m && !m.dead && S.laws.wars && canReach(S, n, m) && S.year > (n.truce[m.id] || 0)) declareWar(S, n, m, `the plans of House ${n.house}`);
    else if (p.k === 'reform') { n.tech += 0.08; for (const q of cs) q.loyal += 12; log(S, `House ${n.house} reforms the laws of ${n.name}`, { k: 'plot', small: 1, ...L }); }
    else if (p.k === 'pact' && m && !m.dead && rel(n, m) > -10) ally(S, n, m); return;
  }
  if (rand(S) > 0.018) return; const k = pick(S, Object.keys(PLOTS)), foe = near.length ? near.reduce((a, b) => rel(n, a) < rel(n, b) ? a : b) : null, pal = near.length ? near.reduce((a, b) => rel(n, a) > rel(n, b) ? a : b) : null; if ((k === 'sedition' || k === 'war') && (!foe || rel(n, foe) > 0)) return; if (k === 'pact' && !pal) return;
  n.plot = { k, t: 0, house: k === 'coup' ? houseName(S, S.cultures[n.cul].tongue) : n.house, m: k === 'pact' ? pal.id : foe?.id };
}
export const plotText = (S, n) => n.plot ? `House ${n.plot.house} ${PLOTS[n.plot.k][0]}` : '';

// after a pass over a world: new cities, captured cities, ruins
export function cityPass(S, b, cand) {
  if (cand >= 0) { const o = b.own[cand], d = cdir(b, cand), n = nat(S, o); if (n && o < FIRST_WILD && !n.dead) { let ok = true; const c0 = Math.cos(2.0 / b.R); for (const c of S.cities) if (c && c.pid === b.id && dot(c.d, d) > c0) { ok = false; break; } if (ok) { const lone = !citiesOf(S, o, b.id).length, c = foundCity(S, b, d, n, {}); b.cit[cand] = c.id; log(S, `${n.name} founds ${c.name}`, { k: 'city', pid: b.id, d, n: o, small: !lone }); } } }
  for (const c of S.cities) if (c && c.pid === b.id) {
    const i = at(b, c.d), o = b.own[i]; if (isSea(b, i)) { razeCity(S, c, 'the sea'); continue; } if (o === c.n) { if (b.cit[i] !== c.id) b.cit[i] = c.id; if (b.pop[i] < 0.012 && S.year - c.born > 4) razeCity(S, c, 1); continue; }
    if (o && b.ctl[i] > 0.1) captureCity(S, c, o); else if (!o && b.pop[i] < 0.03) razeCity(S, c, 1); else if (!o) { b.own[i] = c.n; b.ctl[i] = 0.15; b.cit[i] = c.id; }
  }
}
export function habitable(S, b, i, n) { return solid(b) ? habit(S, b, i, n.cul, n.tech) : 0; }
export { norm, add, mul, perp };
