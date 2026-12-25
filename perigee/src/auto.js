// Automation: the cargo router, the drones, the garden arm, the propellant plant, and station keeping.
// Items move in whole units. An item is always in one place: a locker, a machine, a dock, a router's duct, a gripper, or the player.
import * as THREE from 'three';
import { AUTO, BUILDS, CELL, CROPS, DRIFT, CAN_LOOT, ITEMS, PROC, SITES, pick } from './data.js';
import { SYS, MACH } from './machines.js';
import { V3, box } from './geo.js';
import { DIRS, faceX, faceY, key } from './station.js';
import { prop } from './props.js';
import { UI, el, stepper } from './ui.js';
import * as E2 from './equip2.js';
import { isStore, isCrop, capOf, harvest } from './cells.js';
const damp = THREE.MathUtils.damp, cl = THREE.MathUtils.clamp, R = Math.random, ease = t => t * t * (3 - 2 * t);
// Other systems may set game.underway while the main engine runs or counts down: then the drones stay docked and there are no altitude burns.
let G = null; // the game. Machine rules get only the station, so the system keeps this.

// --- items in the station
const tot = o => { let n = 0; for (const k in o) n += o[k]; return n; };
const add = (to, from) => { for (const k in from) if (from[k]) to[k] = (to[k] || 0) + from[k]; };
const what = k => ITEMS[k] ? low(k) : 'a ' + G.world.name(k).toLowerCase(), low = k => ITEMS[k].n.toLowerCase(), some = o => Object.keys(o).filter(k => o[k] > 0);
const ekey = e => `${e.type}|${key(e.cell.x, e.cell.y, e.cell.z)}|${e.dir}|${e.slot}`; // stays the same after a load
const find = (S, id) => S.eqs.find(e => ekey(e) === id);
const lockers = S => S.eqs.filter(isStore);
export const stock = (S, k) => { let n = 0; for (const e of S.eqs) if (isStore(e)) n += e.st.inv[k] || 0; return n; };
const coming = (S, id, k) => { let n = 0; for (const e of S.eqs) if (e.type === 'router' && e.st.to === id) n += k ? e.st.inv[k] || 0 : tot(e.st.inv); return n; };
// The best locker for an item: one that already holds it, then the emptiest.
const room = (S, k, n = 1) => { let b = null, bs = 1e9; for (const e of S.eqs) { if (!isStore(e)) continue; const q = tot(e.st.inv) + coming(S, ekey(e)); if (q + n > capOf(e)) continue; const s = q - (e.st.inv[k] > 0 ? 1000 : 0); if (s < bs) { bs = s; b = e; } } return b; };
// Takes items out of any lockers, all or nothing.
const pull = (S, items) => { for (const k in items) if (stock(S, k) < items[k]) return false; for (const k in items) { let n = items[k]; for (const e of lockers(S)) { const q = Math.min(n, e.st.inv[k] || 0); if (q) { e.st.inv[k] -= q; n -= q; } } } return true; };
const NOLOCK = 'It needs a locker.', FULL = 'The lockers are full.';

// --- cargo router
const making = () => { const o = []; for (const m in PROC) PROC[m].forEach((r, i) => { if (!r.proj || G.done(r.proj)) o.push({ m, i, r, k: Object.keys(r.out)[0] }); }); return o; };
const stocked = () => [...new Set(making().map(q => q.k))]; // items that can have a target
const works = e => e.on && e.hp > 0;
// Items made or on the way, so that a target is not overrun.
const pending = (S, k) => { let n = 0; for (const e of S.eqs) { const s = e.st; if (PROC[e.type]) n += (s.out[k] || 0) + (s.n > 0 ? s.n * (PROC[e.type][s.r].out[k] || 0) : 0); if (e.type === 'router') { const m = s.job != null && find(S, s.to); n += m ? PROC[m.type][s.job].out[k] || 0 : s.inv[k] || 0; } } return n; };
// Why a target is not reached: '' when work is under way.
export const lacks = (S, k) => { const L = making().filter(q => q.k === k), M = S.eqs.filter(e => L.some(q => q.m === e.type)); if (!M.length) return `Build ${/^[aeiou]/i.test(BUILDS[L[0].m].n) ? 'an' : 'a'} ${BUILDS[L[0].m].n.toLowerCase()} first.`; if (!M.some(works)) return `The ${BUILDS[L[0].m].n.toLowerCase()} is off or damaged.`; let b = null; for (const q of L) { const miss = Object.keys(q.r.in).filter(i => stock(S, i) < q.r.in[i]); if (!miss.length) return q.r.liters && S.water < q.r.liters + 1 ? 'There is not enough water.' : ''; if (!b || miss.length < b.length) b = miss; } return `It needs more ${b.map(low).join(' and ')}.`; };
// Chooses what the router carries next: { items, from: an item store or null for the lockers, to, job }
function next(S, e) {
  const A = G.auto, s = e.st, L = lockers(S); e.why = ''; if (!L.length) { e.why = NOLOCK; return null; }
  const give = (t, k, have, max) => S.eqs.find(q => q.type === t && works(q) && have(q) + coming(S, ekey(q), k) < max && stock(S, k) > 0);
  if (A.ice) { const w = give('water', 'ice', q => q.st.ice, AUTO.water); if (w && S.water < S.waterCap - .5) return { items: { ice: 1 }, to: w }; }
  if (A.crops) for (const k of A.crop === 'seedl' ? ['seedl', 'seedp'] : ['seedp', 'seedl']) if (stock(S, k) > 0) { const h = S.eqs.find(q => isCrop(q) && works(q) && !q.st.p.seed && !coming(S, ekey(q))); if (h) return { items: { [k]: 1 }, to: h }; }
  const put = (inv, src) => { let b = '', n = 0; for (const k in inv) if (inv[k] > n) { n = inv[k]; b = k; } if (!b) return null; const l = room(S, b); if (!l) { e.why = FULL; return null; } return { items: { [b]: 1 }, from: inv, src, to: l }; };
  for (const q of S.eqs) if (PROC[q.type]) { const j = put(q.st.out, q); if (j) return j; }
  // jobs for the targets, the emptiest stock first
  const T = stocked().filter(k => A.want[k] > 0).map(k => [(stock(S, k) + pending(S, k)) / A.want[k], k]).filter(q => q[0] < 1).sort((a, b) => a[0] - b[0]);
  for (const [, k] of T) for (const { m, i, r } of making().filter(q => q.k === k).sort((a, b) => Object.keys(b.r.in).length - Object.keys(a.r.in).length)) {
    if (Object.keys(r.in).some(q => stock(S, q) < r.in[q]) || (r.liters && S.water < r.liters + 1)) continue;
    const q = S.eqs.find(q => q.type === m && works(q) && (!q.st.n || (q.st.r === i && q.st.n < 2)) && !coming(S, ekey(q))); if (q) return { items: { ...r.in }, to: q, job: i }; }
  if (A.ice && S.prop < S.propCap - .5 && stock(S, 'ice') > (S.has('water') ? AUTO.spare : 0)) { const w = give('propel', 'ice', q => q.st.inv.ice || 0, AUTO.seat); if (w) return { items: { ice: 1 }, to: w }; }
  if (A.nets) for (const q of S.eqs) if (q.type === 'net' || q.type === 'drone') { const j = put(q.st.inv, q); if (j) return j; }
  return null;
}
// A net shows the pieces it caught, so take one away with its item.
const netTake = (e, k) => { const s = e.st, n = tot(s.inv); s.n = Math.min(s.n, n); const v = e.vis; if (v) while (v.length > s.n) { let i = v.findIndex(q => q.k === k); if (i < 0) i = v.length - 1; G.world.drop(v[i]); v.splice(i, 1); } };
function accept(S, to, s) { // the machine takes the delivery, or refuses it
  const m = to.st, I = s.inv; switch (to.type) {
    case 'locker': case 'hold': add(m.inv, I); return true;
    case 'water': if (m.ice + I.ice > 6) return false; m.ice += I.ice; return true;
    case 'propel': if ((m.inv.ice || 0) + I.ice > AUTO.propel.max) return false; m.inv.ice = (m.inv.ice || 0) + I.ice; return true;
    case 'hydro': case 'bed': if (m.p.seed) return false; m.p.seed = some(I)[0]; m.p.t = 0; return true;
    default: { const r = PROC[to.type]?.[s.job]; if (!r || (m.n && m.r !== s.job) || (r.liters && S.water < r.liters)) return false; if (r.liters) S.water -= r.liters; m.r = s.job; m.n = (m.n || 0) + 1; m.auto = 1; return true; } } }
const near = (e, d = 7) => G.playing && G.pl.p.distanceToSquared(e.pos) < d * d;
MACH.router = {
  init(e) { e.st = { inv: {}, to: null, job: null, t: 0, moved: 0 }; },
  want: () => true,
  run(S, e, dt) {
    const s = e.st; s.t += dt; if (s.t < 0) return; const cargo = tot(s.inv);
    if (cargo) { if (s.t < AUTO.step * cargo) return; const to = s.to && find(S, s.to);
      if (to && accept(S, to, s)) { s.moved += cargo; s.inv = {}; s.to = s.job = null; e.why = ''; }
      else { const L = room(S, some(s.inv)[0], cargo); s.job = null; s.to = L ? ekey(L) : null; e.why = L ? '' : lockers(S).length ? FULL : NOLOCK; s.t = L ? 0 : AUTO.step * cargo - .5; return; } } // no room: the capsule waits in the duct and tries again
    const j = next(S, e); if (!j) { s.t = -.4; return; }
    if (j.from) { for (const k in j.items) j.from[k] -= j.items[k]; for (const k in j.from) if (!j.from[k]) delete j.from[k]; if (j.src.type === 'net') netTake(j.src, some(j.items)[0]); } else pull(S, j.items);
    s.inv = j.items; s.to = ekey(j.to); s.job = j.job ?? null; s.t = 0; if (near(e)) G.snd.play('duct', 1, e.pos);
  },
  anim(S, e, dt, t, r) { // the capsules run around the loop while cargo moves, one place for each item
    const { caps: C, path: P } = e.p; if (!C || !P) return; const L = e.p.len ||= P.map(() => 0); if (!L.at(-1)) for (let i = 1; i < P.length; i++) L[i] = L[i - 1] + P[i].distanceTo(P[i - 1]);
    const go = tot(e.st.inv) && !e.why ? 1 : 0; e.bs = damp(e.bs || 0, go * r, 3, dt); if (e.bv !== undefined && e.bs < .002) return; e.bv = ((e.bv || 0) + dt * e.bs / AUTO.step / C.length) % 1;
    for (let i = 0; i < C.length; i++) { const d = (e.bv + i / C.length) % 1 * L.at(-1); let j = 1; while (j < L.length - 1 && L[j] < d) j++; T.a.copy(P[j]).sub(P[j - 1]); C[i].position.copy(P[j - 1]).addScaledVector(T.a, (d - L[j - 1]) / (L[j] - L[j - 1] || 1)); T.q.setFromUnitVectors(Z, T.a.normalize()); C[i].quaternion.slerp(T.q, dt ? 1 - Math.exp(-dt * 16) : 1); }
  },
  screen(S, e, d) {
    const { x, W, H, T: txt, bar, col: c } = d, s = e.st, L = lockers(S), n = L.reduce((a, q) => a + tot(q.st.inv), 0), cap = L.reduce((a, q) => a + capOf(q), 0), k = some(s.inv)[0], bad = e.why;
    txt('Cargo', 18, 32, 28, c.fg, 'left', 700); txt(!e.on ? 'Off' : !e.run ? 'No power' : bad ? 'Stopped' : k ? 'Moving' : 'Standby', W - 18, 32, 22, !e.run || bad ? c.rd : k ? c.am : c.ok, 'right', 700);
    if (bad) { txt(bad.replace('.', ''), W / 2, H * .5, 28, c.fg, 'center', 700); } else if (k) { const f = cl(s.t / (AUTO.step * tot(s.inv)), 0, 1), to = s.to ? BUILDS[s.to.split('|')[0]].n : ''; txt(ITEMS[k].n, 18, H * .40, 25, c.fg, 'left', 700); txt(to, W - 18, H * .56, 25, c.bl, 'right', 700); x.fillStyle = '#17303f'; x.fillRect(18, H * .69, W - 36, 4); for (let i = 0; i < 4; i++) { x.fillStyle = c.am; x.fillRect(18 + (W - 66) * cl(f - i * .05, 0, 1), H * .69 - 4, 30, 12); } } else txt('Nothing to move', W / 2, H * .5, 26, c.dim, 'center');
    txt(`${n} of ${cap} in lockers`, 18, H - 30, 20, c.dim); bar(18, H - 14, W - 36, 5, n / Math.max(cap, 1), n >= cap ? c.rd : c.ok);
  },
  use(g, e, r) { const s = e.st, k = some(s.inv)[0], to = s.to?.split('|')[0]; return { s: !e.run ? r.s : e.why || (k && to ? `Moving ${low(k)} to ${to === 'locker' ? 'a locker' : 'the ' + BUILDS[to].n.toLowerCase()}` : 'Nothing to move'), e: 'Set the cargo rules', go: () => g.ui.open('router', e), f: r.onoff, go2: r.tog }; },
};

UI.live.add('router').add('locker');
UI.prototype.p_router = function () {
  const g = this.g, S = g.st, A = g.auto, e = this.arg, L = lockers(S), n = L.reduce((a, q) => a + tot(q.st.inv), 0), cap = L.reduce((a, q) => a + capOf(q), 0), out = [];
  const bad = !e.on ? 'The router is off.' : e.hp <= 0 ? 'The router is damaged. Repair it with the constructor.' : !e.run ? 'There is not enough power.' : e.why === NOLOCK ? 'Build a locker. The router stores everything there.' : e.why === FULL ? 'The lockers are full. Take items out, or build another locker.' : '';
  out.push(el('p', 'duct', `<b class="${bad ? 'no' : ''}">${bad || `${n} of ${cap} items in ${L.length === 1 ? 'one locker' : L.length + ' lockers'}`}</b>The router moves one item each second. It uses only what is in the lockers.`));
  out.push(el('h4', '', 'Keep in stock')); const r = el('div', 'rec stk');
  for (const k of stocked()) { const have = stock(S, k), w = A.want[k] || 0, why = w > have ? lacks(S, k) : '', d = el('div', '', `${this.img(k)}<div><b>${ITEMS[k].n}</b><p>${have} in the lockers. ${why ? `<span class="no">${why}</span>` : w ? have >= w ? 'The target is met.' : 'It is being made.' : ''}</p></div>`); d.append(stepper(w, { max: AUTO.stockMax, fmt: v => v || 'Off', name: low(k), on: v => { A.want[k] = v; g.snd.play('ui'); } })); r.append(d); }
  out.push(r, el('h4', '', 'Duties')); const w = el('div', 'sw one'), sw = (t, k, em) => { const b = el('button', A[k] ? 'on' : '', `<i></i>${t}<em>${em}</em>`); b.onclick = () => { A[k] = !A[k]; g.snd.play('switch'); this.draw(); }; w.append(b); };
  sw(S.has('propel') ? 'Feed ice to the water processors and the propellant plant' : 'Feed ice to the water processors', 'ice', stock(S, 'ice') + ' ice'); sw(S.has('drone') ? 'Empty the nets and the drone docks' : 'Empty the nets', 'nets', ''); sw('Keep crops planted', 'crops', '');
  const c = el('button', 'crop', `<i></i>Plant this crop first<em>${CROPS[A.crop].n}</em>`); c.onclick = () => { A.crop = A.crop === 'seedp' ? 'seedl' : 'seedp'; g.snd.play('ui'); this.draw(); }; w.append(c); out.push(w);
  this.box('Cargo router', out, { slim: 1 }); };

// --- drones
const T = { a: V3(), b: V3(), c: V3(), d: V3(), f: V3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: V3() }, Y = V3(0, 1, 0), Z = V3(0, 0, 1), O = V3(), RAD = .5, CLR = .85;
const gapTo = (p, b) => Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.y - p.y, 0, p.y - b.max.y), Math.max(b.min.z - p.z, 0, p.z - b.max.z));
export const gap = (S, p, skip) => { let m = 1e9; for (const b of S.boxes) if (!b.off && !(skip && b.eq === skip)) m = Math.min(m, gapTo(p, b)); return m; };
const side = (p, b) => Math.max(b.min.x - p.x, p.x - b.max.x, b.min.y - p.y, p.y - b.max.y, b.min.z - p.z, p.z - b.max.z); // the same distance, measured as a box
const hits = (a, b, q, r) => { let t0 = 0, t1 = 1; for (const k of AX) { const d = b[k] - a[k], lo = q.min[k] - r - a[k], hi = q.max[k] + r - a[k]; if (Math.abs(d) < 1e-6) { if (lo > 0 || hi < 0) return false; continue; } const u = lo / d, v = hi / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); if (t0 > t1) return false; } return true; }, AX = ['x', 'y', 'z'];
const siteR = s => s.r + 1.8;
// Is the straight line from a to b free? An end that is already close to a wall gets a smaller margin there.
export function clear(a, b) {
  const S = G.st, s = G.world.site; for (const q of S.boxes) { if (q.off || !hits(a, b, q, CLR)) continue; const m = Math.min(side(a, q), side(b, q)); if (m >= CLR || hits(a, b, q, Math.max(.25, m - .03))) return false; }
  if (s) { const r = siteR(s), c = s.g.position; T.s.copy(b).sub(a); const u = cl(T.d.copy(c).sub(a).dot(T.s) / (T.s.lengthSq() || 1), 0, 1); if (T.s.multiplyScalar(u).add(a).distanceTo(c) < r && a.distanceTo(c) > r) return false; }
  return true; }
// Finds a way around the station through the free cells beside it. Returns the turning points between a and b, or null.
export function route(a, b) {
  if (clear(a, b)) return []; const S = G.st, no = new Set(), lo = [0, 0, 0], hi = [0, 0, 0], see = (x, y, z) => { no.add(key(x, y, z)); [x, y, z].forEach((v, i) => { lo[i] = Math.min(lo[i], v - 1); hi[i] = Math.max(hi[i], v + 1); }); }, site = G.world.site;
  for (const c of S.cells.values()) see(c.x, c.y, c.z); for (const e of S.eqs) if (e.kind === 'ext') for (let i = 1, D = DIRS[e.dir]; i <= BUILDS[e.type].reach; i++) see(e.cell.x + D[0] * i, e.cell.y + D[1] * i, e.cell.z + D[2] * i);
  const N = new Map(), all = []; for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = key(x, y, z); if (no.has(k)) continue; const p = V3(x * CELL, y * CELL, z * CELL); if (site && p.distanceTo(site.g.position) < siteR(site)) continue; const n = { x, y, z, p, g: 1e9, d: p.distanceTo(a), h: p.distanceTo(b), from: null, done: 0 }; N.set(k, n); all.push(n); }
  const open = []; all.sort((p, q) => p.d - q.d); for (const n of all) { if (open.length > 7 || n.d > Math.max(60, all[0].d + 40)) break; if (clear(a, n.p)) { n.g = n.d; open.push(n); } }
  while (open.length) {
    let i = 0; for (let j = 1; j < open.length; j++) if (open[j].g + open[j].h < open[i].g + open[i].h) i = j; const n = open.splice(i, 1)[0]; if (n.done) continue; n.done = 1;
    if (clear(n.p, b)) { const P = [b]; for (let q = n; q; q = q.from) P.unshift(q.p); P.unshift(a); const o = []; for (let u = 0; u < P.length - 1;) { let v = P.length - 1; while (v > u + 1 && !clear(P[u], P[v])) v--; o.push(P[v]); u = v; } o.pop(); return o; }
    for (const D of DIRS) { const m = N.get(key(n.x + D[0], n.y + D[1], n.z + D[2])); if (m && !m.done && n.g + CELL < m.g) { m.g = n.g + CELL; m.from = n; open.push(m); } } }
  return null; }
const flight = (d, D) => { const a = D.a * .62, m = D.v * D.v / a; return d < m ? 2 * Math.sqrt(d / a) : d / D.v + D.v / a; }; // seconds for a distance

function body(kind) {
  const M = G.mats.ext, o = E2.droneBody?.(M, kind); if (o) return o; const g = new THREE.Group(), m = new THREE.Mesh(box(.5, .4, .7, .06), M.paint), a = new THREE.Group(), n = m.geometry.attributes.position.count; m.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(kind === 'fixer' ? .5 : .8), 3)); m.castShadow = true; a.position.z = .4; g.add(m, a);
  g.userData = { arm: a, jets: [[-.28, .2, .3], [.28, .2, .3], [-.28, -.2, -.3], [.28, -.2, -.3]].map(q => V3(...q)) }; return g; }
const crafts = () => { const o = []; for (const e of G.st.eqs) if (e.fl) o.push(e.fl); return o; };
const pack = v => v.toArray().map(q => +q.toFixed(4));

// One drone. Phases: park, out (it leaves the bay), go (to its target), work (it catches or welds), home, in (it docks).
export class Craft {
  constructor(e) {
    this.e = e; this.fix = e.type === 'fixer'; this.D = AUTO[e.type]; this.g = body(e.type); this.p = V3(); this.v = V3(); this.q = new THREE.Quaternion(); this.hp = V3(); this.hq = new THREE.Quaternion(); this.gate = e.pos.clone().addScaledVector(e.fwd, 3.2);
    if (e.p.bay) { e.p.bay.updateWorldMatrix(true, false); T.m.copy(e.p.bay.matrixWorld); } else T.m.copy(e.g.matrix).multiply(new THREE.Matrix4().makeTranslation(0, 0, 1.1)); T.m.decompose(this.hp, this.hq, T.s);
    this.p.copy(this.hp); this.q.copy(this.hq); this.ph = 'park'; this.t = 0; this.cd = 3; this.sk = 0; this.ck = 0; this.w = 0; this.path = []; this.tgt = null; this.thr = 0; this.acc = V3(); this.stuck = 0; this.weld = 0; this.goal = V3(); this.arm = this.g.userData.arm; this.az = this.arm?.position.z || 0; G.st.eg.add(this.g);
    const s = e.st.fl; if (s) { this.p.fromArray(s.p); this.v.fromArray(s.v); this.q.fromArray(s.q); this.ph = s.ph === 'work' ? 'go' : s.ph; this.t = s.t; if (s.c) { this.cargo = s.c; this.mesh = prop(s.c.k, G.mats.ext, s.c.i || 0); this.g.add(this.mesh); this.ct = 1; } delete e.st.fl; }
    this.pose(0, 0);
  }
  save() { return this.ph === 'park' && !this.cargo ? undefined : { p: pack(this.p), v: pack(this.v), q: pack(this.q), ph: this.ph, t: +this.t.toFixed(2), c: this.cargo || undefined }; }
  gone() { this.drop(); if (this.cargo) { const W = G.world, k = this.cargo.k, m = prop(k, G.mats.ext, this.cargo.i || 0); m.position.copy(this.p); G.scene.add(m); W.items.push({ k, m, p: m.position, v: this.v.clone(), b: 2.4, ax: V3(R() - .5, R() - .5, R() - .5).normalize(), w: .4, r: .42, loot: this.cargo.loot }); this.cargo = null; } G.st.eg.remove(this.g); this.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
  drop() { if (this.tgt && !this.fix) this.tgt.claim = 0; this.tgt = null; this.path = []; } // gives up the target
  ready() { const e = this.e, W = G.world; return !!e.run && e.hp > 0 && !W.shower && !G.underway; }
  get full() { return !this.fix && tot(this.e.st.inv) >= this.D.max; }

  // --- targets
  seek(from) { this.drop(); this.why = ''; const t = this.fix ? this.seekWork(from) : this.seekItem(from); if (!t) return false; this.tgt = t; this.ck = 0; if (!this.fix) t.claim = 1; return true; }
  seekItem(from) {
    const S = G.st, W = G.world, D = this.D, pref = this.e.st.pref, best = [], have = {}; for (const d of DRIFT) have[d[1]] = d[1] === 'can' ? 3 : stock(S, d[1]) + (G.pl.inv[d[1]] || 0) + (this.e.st.inv[d[1]] || 0);
    for (const it of W.items) { if (it.net || it.pull || it.hooked || it.claim || it.gone || it.skip > G.time || it.k === 'chip' && it.loot) continue; const T1 = flight(it.p.distanceTo(from), D), P = T.a.copy(it.p).addScaledVector(it.v, T1), d = P.distanceTo(this.gate); if (d > D.range || P.z > 56 || S.cellAt(P) || S.cellAt(it.p) || (W.site && P.distanceTo(W.site.g.position) < siteR(W.site) + 2)) continue;
      const n = have[it.k] ?? 3, like = pref === 'all' || (pref === 'metal' ? it.k === 'scrap' || it.k === 'wire' : it.k === pref || pref === 'ice' && it.k === 'berg'), s = (T1 + flight(d, D) + 3) * (1 + 1.1 * n / (n + 15)) * (like ? 1 : 5); best.push([s, it, P.clone()]); }
    best.sort((a, b) => a[0] - b[0]); for (const [, it, P] of best.slice(0, 5)) if (route(from, P)) return it; this.why = best.length ? 'The way out is blocked.' : 'No debris is in range.'; return null; }
  seekWork(from) {
    const S = G.st, busy = new Set(crafts().filter(c => c !== this && c.fix && c.tgt).map(c => c.tgt.l || c.tgt.e)), L = [];
    if (S.leaks.length) { if (stock(S, 'patch') > crafts().filter(c => c !== this && c.tgt?.l).length) for (const l of S.leaks) { if (!busy.has(l)) L.push([l.pos.distanceTo(from), { l }]); } else this.why = 'There are no hull patches in the lockers.'; }
    for (const e of S.eqs) if (e.kind === 'ext' && e.hp < 1 && !busy.has(e) && e !== this.e) L.push([100 + (e.hp > 0 ? 200 : 0) + e.pos.distanceTo(from), { e }]);
    if (this.e.hp < 1 && !busy.has(this.e)) L.push([900, { e: this.e }]);
    L.sort((a, b) => a[0] - b[0]); for (const [, t] of L) { if (this.stand(t, from)) return t; this.why = 'The way to the damage is blocked.'; } return null; }
  // Where the repair drone stops to weld: t.o, and the point it welds: t.w
  stand(t, from) {
    const S = G.st, C = []; if (t.l) { const l = t.l, w = l.pos.clone().addScaledVector(l.n, .37), X = faceX(l.dir), U = faceY(l.dir); for (const [x, y, z] of [[0, 0, 1.25], [.8, 0, 1.1], [-.8, 0, 1.1], [0, .8, 1.1], [0, -.8, 1.1], [0, 0, .8]]) C.push([w.clone().addScaledVector(l.n, z).addScaledVector(X, x).addScaledVector(U, y), w, l.n]); }
    else { // beside the mount, or in front of the machine when both sides are blocked
      const e = t.e, b = S.boxes.find(q => q.eq === e); if (!b) return false; const c = b.min.clone().add(b.max).multiplyScalar(.5);
      for (const D of DIRS) { const n = V3(...D), f = n.dot(e.fwd); if (f < -.5) continue; const h = Math.abs(n.dot(b.max) - n.dot(b.min)) / 2, w = f > .5 ? c.clone().addScaledVector(n, h) : e.pos.clone().addScaledVector(n, h * .97).addScaledVector(e.fwd, .32), o = f > .5 ? w.clone().addScaledVector(n, 1.15) : e.pos.clone().addScaledVector(n, h + 1.05).addScaledVector(e.fwd, .95); C.push([o, w, o.clone().sub(w).normalize(), o.distanceToSquared(from) + (f > .5 ? 1e4 : 0)]); }
      C.sort((p, q) => p[3] - q[3]); }
    for (const [o, w, n] of C) if (gap(S, o) > .62 && route(from, o)) { t.o = o; t.w = w; t.n = n; return true; } return false; }
  valid() { const t = this.tgt; if (!t) return false; if (this.fix) return t.l ? G.st.leaks.includes(t.l) : G.st.eqs.includes(t.e) && t.e.hp < 1; return !(t.gone || t.net || t.pull || t.hooked); }

  // --- flight
  // Thrusters with a limit: speed up, coast, then brake in time. vt is the speed of the target, vc the speed it may keep at the goal.
  steer(goal, vt, vc, dt, vmax = this.D.v) {
    const A = this.D.a * (this.cargo ? .85 : 1), d = T.a.copy(goal).sub(this.p), L = d.length(), sp = Math.min(vmax, Math.sqrt(1.24 * A * L * .8 + vc * vc), L * 1.7 + vc), w = d.multiplyScalar(L > 1e-4 ? sp / L : 0); if (vt) w.add(vt);
    for (const c of G.crafts) if (c !== this && c.ph !== 'park') this.avoid(w, c.p, 2.2); if (G.pl.helmet) this.avoid(w, G.pl.p, 1.9);
    const e = w.sub(this.v), m = e.length(), tight = L < 4; this.burn = this.burn ? m > (tight ? .03 : .10) : m > (tight ? .07 : .4); const a = this.burn ? Math.min(m / dt, A) : 0; if (a) { this.acc.copy(e).divideScalar(m); this.v.addScaledVector(this.acc, a * dt); } this.thr = damp(this.thr, a / A, 14, dt); this.p.addScaledVector(this.v, dt); return L; }
  avoid(w, p, r) { const q = T.b.copy(this.p).sub(p), L = q.length(); if (L < r && L > .01) w.addScaledVector(q, (r - L) / L * 2.4); }
  face(dir, up, dt, rate = 2.1) { if (dir.lengthSq() < 1e-6) return 0; const u = Math.abs(T.c.copy(dir).normalize().dot(up)) > .96 ? T.d.set(0, 0, 1).applyQuaternion(this.hq).cross(dir).lengthSq() > .01 ? T.d.set(0, 0, 1).applyQuaternion(this.hq) : T.d.set(1, 0, 0) : up; T.m.lookAt(T.c, O, u); T.q.setFromRotationMatrix(T.m); return this.turn(T.q, dt, rate); }
  turn(q, dt, rate) { const a = this.q.angleTo(q); this.w = damp(this.w, Math.min(rate, a * 2.4), 6, dt); this.q.rotateTowards(q, this.w * dt); return a; }
  // Flies to a goal, around the station where it must. Returns the distance to the goal, or 99 on the way to a turning point.
  fly(goal, vt, dt, see = goal) { // see is the point the way must be free to
    if ((this.ck -= dt) < 0) { this.ck = .3; if (clear(this.p, see)) { this.path = []; this.stuck = 0; } else if (!this.path.length || !clear(this.p, this.path[0])) { const r = route(this.p, see); this.stuck = r ? 0 : this.stuck + 1; this.path = r || []; } else while (this.path.length > 1 && clear(this.p, this.path[1])) this.path.shift(); }
    let L = 99; if (this.stuck) this.steer(this.p, null, 0, dt); else if (this.path.length) { const w = this.path[0]; if (this.steer(w, null, 2, dt, this.D.v * .8) < 1.1) { this.path.shift(); this.ck = Math.min(this.ck, .05); } } else L = this.steer(goal, vt, 0, dt);
    G.st.push(this.p, RAD, this.v); G.world.pushSite(this.p, RAD, this.v); return L; }
  to(ph) { this.ph = ph; this.t = 0; this.ck = 0; this.path = []; this.stuck = 0; }
  step(dt) {
    const e = this.e; this.t += dt; this.cd -= dt; this.weld = Math.max(0, this.weld - dt * 6); const f = T.f.set(0, 0, 1).applyQuaternion(this.q);
    switch (this.ph) {
      case 'park': {
        this.p.copy(this.hp); this.q.copy(this.hq); this.v.set(0, 0, 0); this.thr = 0; if (this.cargo) { if (this.t > .9) { add(e.st.inv, this.cargo.loot); e.st.got = (e.st.got || 0) + 1; this.empty(); } return; } if (e.st.miss) { e.st.miss = 0; this.cd = Math.min(this.cd, 2); }
        if (this.cd > 0 || (this.sk -= dt) > 0) return; this.sk = .6; if (!this.ready() || this.full || !this.seek(this.gate)) return; this.cd = this.D.rest; this.to('out'); this.v.copy(e.fwd).multiplyScalar(.9); G.fx.puff(T.a.copy(this.p).addScaledVector(e.fwd, -.4), 7, e.fwd, 1.2, .6); return; }
      case 'out': this.steer(this.gate, null, 2.4, dt, 2.8); this.turn(this.hq, dt, 2); if (T.a.copy(this.p).sub(this.gate).dot(e.fwd) > -.3) this.to('go'); return;
      case 'go': {
        if (!this.ready()) { this.drop(); return this.to('home'); } if (!this.valid() && !(!this.cargo && this.t < 14 && this.seek(this.p))) { this.drop(); return this.to('home'); }
        const t = this.tgt; if (this.t > 24 || this.stuck > 4 || !this.fix && this.p.distanceTo(this.gate) > 64) { if (!this.fix) t.skip = G.time + 30; this.drop(); return this.to('home'); }
        if (this.fix) { const L = this.fly(t.o, null, dt); this.face(L < 4 ? T.b.copy(t.w).sub(this.p) : T.b.copy(this.path[0] || t.o).sub(this.p), Y, dt); if (L < .3 && this.v.length() < .5) this.to('work'); return; }
        T.b.copy(t.p).sub(this.p); const D = T.b.length(); this.goal.copy(t.p).addScaledVector(T.b, -.8 / Math.max(D, .8)); const L = this.fly(this.goal, t.v, dt, t.p); this.face(this.path.length ? T.b.copy(this.path[0]).sub(this.p) : T.b.copy(t.p).sub(this.p), Y, dt, 2.6);
        if (L < .3 && T.b.copy(t.v).sub(this.v).length() < .7) { this.to('work'); } return; }
      case 'work': if (!this.valid()) { this.drop(); return this.to(this.cargo ? 'home' : 'go'); } return this.fix ? this.mend(dt) : this.grab(dt, f);
      case 'home': { const L = this.fly(this.gate, null, dt), far = this.p.distanceTo(this.gate); if (far > 6) this.face(T.b.copy(this.path[0] || this.gate).sub(this.p), Y, dt); else this.turn(this.hq, dt, 2.2); if (this.fix && this.t > 1 && far > 2 && this.ready() && !this.stuck && (this.sk -= dt) < 0) { this.sk = 1; if (this.seek(this.p)) return this.to('go'); } if (L < .7 && this.v.length() < 1.6) this.to('in'); return; }
      case 'in': { const d = T.a.copy(this.hp).sub(this.p), L = d.length(), a = this.turn(this.hq, dt, 2.2), s = Math.min(1.5, L * 1.9 + .03) * (a > .35 && L > 1.2 ? .25 : 1); this.acc.copy(d.multiplyScalar(s / (L || 1))).sub(this.v); const m = this.acc.length(); this.thr = damp(this.thr, cl(m * 2, 0, .7), 10, dt); if (m > 1e-5) { this.v.addScaledVector(this.acc, 1 - Math.exp(-5 * dt)); this.acc.divideScalar(m); } this.p.addScaledVector(this.v, dt); if (L < .05 && a < .04) { if (!this.fix && !this.cargo) e.st.miss = 1; this.to('park'); this.sk = .3; } return; } }
  }
  grab(dt, f) { // match speed with the piece, close the grips, and take it
    const it = this.tgt; T.b.copy(it.p).sub(this.p); const D = T.b.length(); this.goal.copy(it.p).addScaledVector(T.b, -.62 / Math.max(D, .62)); this.steer(this.goal, it.v, 0, dt, 1.2); this.face(T.b.copy(it.p).sub(this.p), Y, dt, 2.6); G.st.push(this.p, RAD, this.v); if (D > 1.7) return this.to('go'); if (this.t < .6 || D > 1.05) return;
    const W = G.world, i = W.items.indexOf(it); if (i < 0) return this.drop(); W.items.splice(i, 1); it.gone = 1; it.claim = 0; this.tgt = null; this.cargo = { k: it.k, loot: it.loot || { ...W.loot(it) } }; this.mesh = it.m; this.g.position.copy(this.p); this.g.quaternion.copy(this.q); this.g.updateWorldMatrix(true, false); this.g.attach(it.m); this.ct = 0; this.v.lerp(it.v, .25); this.to('home'); }
  empty() { this.cargo = null; if (this.mesh) { this.g.remove(this.mesh); this.mesh.traverse(o => o.geometry?.dispose()); this.mesh = null; } }
  mend(dt) {
    const t = this.tgt, S = G.st, L = this.steer(t.o, null, 0, dt, 1); G.st.push(this.p, RAD, this.v); if (!this.ready()) { this.drop(); return this.to('home'); } this.face(T.b.copy(t.w).sub(this.p), Y, dt, 2.4); if (L > .9) return this.to('go'); if (this.t < .5) return;
    this.weld = 1; const h = this.t * 1.7, r = t.l ? .07 : .2; this.at ||= V3(); this.at.copy(t.w).addScaledVector(T.c.set(t.n.y, t.n.z, t.n.x), Math.sin(h) * r).addScaledVector(T.d.set(t.n.z, t.n.x, t.n.y), Math.cos(h * .73) * r); // the torch follows a seam
    if (R() < dt * 34) G.fx.sparks(this.at, 2, t.n); if (R() < dt * 40) G.fx.add(this.at, O, [5 + R() * 5, 8 + R() * 6, 14 + R() * 8], 0, .03 + R() * .035, .07);
    if (t.l) { if (stock(S, 'patch') < 1) { this.drop(); return this.to('home'); } t.k = (t.k || 0) + dt / this.D.seal; if (t.k >= 1) { pull(S, { patch: 1 }); S.seal(t.l); const m = prop('patch', G.mats.ext); m.position.copy(t.w).addScaledVector(t.n, -.03); m.quaternion.setFromUnitVectors(Z, t.n); S.eg.add(m); G.fx.puff(t.w, 10, t.n, 1.4, .6); G.note('Puncture sealed', S.leaks.length ? S.leaks.length + ' left' : 'The repair drone used one hull patch.', 'good'); this.drop(); this.to('go'); } return; }
    t.e.hp = Math.min(1, t.e.hp + dt * this.D.heal); if (t.e.hp >= 1) { G.note(BUILDS[t.e.type].n + ' repaired', '', 'good'); this.drop(); this.to('go'); } }

  // --- drawing
  pose(dt, t) {
    const g = this.g, u = g.userData, e = this.e; g.position.copy(this.p); g.quaternion.copy(this.q); const out = this.ph !== 'park', open = this.ph === 'go' || (this.ph === 'work' && !this.fix && this.t < .4); this.op = damp(this.op ?? 0, open ? 1 : 0, 6, dt); if (this.arm) this.arm.position.z = this.az + this.op * .12; if (u.grips) for (const f of u.grips) f.rotation.x = this.mesh ? .3 : this.op * .7;
    if (this.mesh) { this.ct = Math.min(1, this.ct + dt / .7); const m = this.mesh, k = 1 - Math.exp(-dt * 7), s = out ? 1 : Math.max(.01, 1 - ease(cl(this.t / .8, 0, 1))); T.a.set(0, 0, (this.arm?.position.z || .4) + .36); if (!out) T.a.z -= .9 * (1 - s); m.position.lerp(T.a, dt ? k : 1); m.scale.setScalar(out ? damp(m.scale.x, .85, 6, dt) : .85 * s); }
    const on = out && Math.sin(t * 7) > .2; if (u.light?.color) u.light.color.setRGB(...(on ? [4, 1.8, .3] : out ? [.5, .2, .04] : e.run ? [.05, .9, .35] : [.03, .03, .03])); const b = e.p.beacon; if (b?.color) b.color.setRGB(...(out ? on ? [5, 2.2, .3] : [.25, .1, .02] : e.hp > 0 && e.run ? this.full || this.why ? [2.4, 1.1, .1] : [.1, 1.5, .5] : [.05, .02, .01]));
  }
  jets(dt) { // cold gas from the jets that push the right way
    if (this.thr < .06 || R() > this.thr * dt * 42) return; const J = this.g.userData.jets; if (!J?.length) return; for (let i = 0; i < 4; i++) { const o = T.a.copy(J[R() * J.length | 0]).applyQuaternion(this.q); if (o.dot(this.acc) > 0 && i < 3) continue; const v = T.b.copy(this.acc).multiplyScalar(-3.4).add(this.v); v.x += (R() - .5) * .5; v.y += (R() - .5) * .5; v.z += (R() - .5) * .5; G.fx.add(o.add(this.p), v, [.15, .165, .18], .035, .022, .42, 0, .5); return; } }
  tell() { // status in plain words
    const e = this.e, W = G.world, n = this.fix ? 0 : tot(e.st.inv); if (e.hp <= 0) return ''; if (this.stuck && this.ph === 'home') return 'The way back to the dock is blocked.'; if (this.ph === 'work') return this.fix ? 'Welding' : 'Taking a piece'; if (this.ph === 'go' || this.ph === 'out') return this.tgt ? this.fix ? this.tgt.l ? 'Flying to a puncture' : `Flying to the ${BUILDS[this.tgt.e.type].n.toLowerCase()}` : `Flying to ${what(this.tgt.k)}` : 'In flight'; if (this.ph !== 'park') return this.cargo ? `Bringing back ${what(this.cargo.k)}` : 'Returning to the dock';
    if (!e.on) return 'Off'; if (!e.run) return 'Not enough power'; if (W.shower) return 'It waits until the debris shower passes.'; if (G.underway) return 'It stays docked while the main engine runs.'; if (n >= this.D.max) return 'The dock is full.'; return this.why || (this.fix ? 'Nothing is damaged.' : 'Ready'); }
}
const ensure = e => e.fl ||= new Craft(e);
const PREF = { all: 'everything', metal: 'metal', ice: 'ice', can: 'canisters' };
const dockScreen = (S, e, d) => { const { W, H, T: txt, bar, col: c } = d, n = tot(e.st.inv); txt(e.type === 'fixer' ? 'Repair drone' : 'Drone', 18, 30, 26, c.fg, 'left', 700); txt(e.fl?.tell() || 'Ready', 18, H * .5, 24, c.bl); if (e.type === 'drone') bar(18, H - 18, W - 36, 7, n / AUTO.drone.max, n >= AUTO.drone.max ? c.rd : c.ok); };
const SIZE = [.85, .9, 1.42];
MACH.drone = {
  size: SIZE,
  init(e) { e.st = { inv: {}, pref: 'all', got: 0 }; }, want: () => true, screen: dockScreen,
  gone(S, e) { e.fl?.gone(); e.fl = null; },
  use(g, e, r) { const n = tot(e.st.inv), K = Object.keys(PREF), i = K.indexOf(e.st.pref), f = ensure(e); return { s: e.hp <= 0 ? r.s : `${f.tell().replace(/\.$/, '')}. It looks for ${PREF[e.st.pref]}.${n && n < AUTO.drone.max ? ` ${n} of ${AUTO.drone.max} items in the dock.` : ''}`, e: n ? 'Empty the dock' : null, go: n ? () => { g.gain(e.st.inv); e.st.inv = {}; g.snd.play('loot'); } : null, f: `Look for ${PREF[K[(i + 1) % K.length]]}`, go2: () => { e.st.pref = K[(i + 1) % K.length]; g.snd.play('switch'); } }; },
};
MACH.fixer = {
  size: SIZE,
  init(e) { e.st = {}; }, want: () => true, screen: dockScreen, gone: MACH.drone.gone,
  use(g, e, r) { const p = stock(g.st, 'patch'); return { s: `${e.hp <= 0 ? r.s : ensure(e).tell().replace(/\.$/, '')}. ${p ? `${p} hull ${p > 1 ? 'patches' : 'patch'} in the lockers` : 'No hull patches in the lockers'}`, e: r.onoff, go: r.tog }; },
};

// --- garden arm
const DUR = { go: 1.5, cut: .9, stow: 1.4, sow: 1.5 };
const racks = (S, e) => S.eqs.filter(q => isCrop(q) && q.cell === e.cell && q.hp > 0);
const seedFor = (S, first) => [first || G.auto.crop, 'seedp', 'seedl'].find(k => stock(S, k) > 0);
const aim = (S, e) => e.st.k && find(S, e.st.k);
function armJob(S, e) { // the next rack to work on, or null
  const Q = racks(S, e); e.why = ''; if (!Q.length) { e.why = 'Build a hydroponic rack in this module.'; e.idle = 1; return null; } e.idle = 0; const ripe = Q.find(q => q.st.p.seed && q.st.p.t >= 1), bare = Q.find(q => !q.st.p.seed && !coming(S, ekey(q)) && !S.eqs.some(a => a !== e && a.type === 'arm' && a.st.k === ekey(q)));
  if (ripe) { if (!lockers(S).length) { e.why = NOLOCK; return null; } if (!room(S, some(CROPS[ripe.st.p.seed].out)[0], 8)) { e.why = FULL; return null; } return [ripe, 'go']; }
  if (bare) { if (!lockers(S).length) { e.why = NOLOCK; return null; } if (seedFor(S, e.st.last)) return [bare, 'sow']; e.why = 'There are no seeds in the lockers.'; e.idle = 1; } return null; }
MACH.arm = {
  init(e) { e.st = { ph: '', t: 0, k: null, inv: {}, last: null }; },
  want(S, e) { return !!e.st.ph || !!(e.next = armJob(S, e)); },
  run(S, e, dt) {
    const s = e.st; if (!s.ph) { const j = e.next; if (!j) return; s.k = ekey(j[0]); s.t = 0; if (j[1] === 'sow') { const k = seedFor(S, s.last); if (!k || !pull(S, { [k]: 1 })) return; s.inv = { [k]: 1 }; } s.ph = j[1]; if (near(e, 5)) G.snd.play('servo', 1, e.pos); return; }
    s.t += dt / DUR[s.ph]; if (s.t < 1) return; s.t = 0; const q = aim(S, e), P = q?.st.p, to = p => { s.ph = p; if (near(e, 5)) G.snd.play(p === 'cut' ? 'snip' : 'servo', 1, e.pos); };
    switch (s.ph) {
      case 'go': return q && P.seed && P.t >= 1 ? to('cut') : to(tot(s.inv) ? 'stow' : '');
      case 'cut': if (q && P.seed && P.t >= 1) { const c = CROPS[P.seed]; add(s.inv, harvest(q)); add(s.inv, { [P.seed]: c.seed + (R() < .5 ? 1 : 0) }); s.last = P.seed; P.seed = null; P.t = 0; } return to(tot(s.inv) ? 'stow' : '');
      case 'stow': { const L = lockers(S); if (tot(s.inv)) { for (const k of some(s.inv)) while (s.inv[k] > 0) { const l = room(S, k); if (!l) break; l.st.inv[k] = (l.st.inv[k] || 0) + 1; s.inv[k]--; } if (tot(s.inv)) { e.why = L.length ? FULL : NOLOCK; s.t = .6; return; } } s.inv = {}; e.why = ''; const k = q && !P.seed && seedFor(S, s.last); if (k && pull(S, { [k]: 1 })) { s.inv = { [k]: 1 }; return to('sow'); } s.k = null; return to(''); }
      case 'sow': if (q && !P.seed) { P.seed = some(s.inv)[0]; P.t = 0; s.inv = {}; s.k = null; if (near(e, 5)) G.snd.play('plop', 1, e.pos); return to(''); } s.k = null; return to('stow'); } },
  anim(S, e, dt, t, r) { // the carriage runs along its rail, and the arm reaches for the rack. At angle 0 a link hangs along -Y; a negative angle swings it into the room.
    const p = e.p, s = e.st, q = (s.ph === 'go' || s.ph === 'cut' || s.ph === 'sow') && aim(S, e); if (!p.rail || !p.a1 || !p.a2) return; const a = e.a ||= { x0: p.rail.position.x, x: p.rail.position.x, y: 0, r1: p.a1.rotation.x, a1: p.a1.rotation.x, r2: p.a2.rotation.x, a2: p.a2.rotation.x, g: p.grip?.rotation.x || 0, gr: p.grip?.rotation.x || 0, o: 0, ox: Math.abs(p.f1?.position.x || 0) }; p.a1.rotation.order = 'YXZ';
    let x = a.x0, yaw = 0, a1 = a.r1, a2 = a.r2, g = a.gr, open = 0; const go = e.run || !s.ph ? 1 : 0;
    if (q) { T.a.copy(q.pos).addScaledVector(q.fwd, .45).applyMatrix4(T.m.copy(e.g.matrix).invert()); x = cl(T.a.x, -.5, .5); const dx = T.a.x - x, dy = T.a.y - p.rail.position.y - p.a1.position.y, dz = Math.max(.25, T.a.z - p.rail.position.z - p.a1.position.z), h = Math.hypot(dx, dz); yaw = cl(Math.atan2(dx, dz), -1.25, 1.25);
      const d = cl(Math.hypot(h, dy) - .26, .4, 1.05) - (s.ph === 'cut' ? .05 * Math.sin(s.t * 12) : 0), k = Math.acos(cl(d / 1.1, -1, 1)), b = Math.atan2(-h, -dy); a1 = b - k; a2 = 2 * k; g = -k; open = s.ph === 'go' || (s.ph === 'cut' && s.t < .35) ? 1 : 0; }
    a.x = damp(a.x, x, 3.2 * go, dt); a.y = damp(a.y, yaw, 3.4 * go, dt); a.a1 = damp(a.a1, a1, 3.6 * go, dt); a.a2 = damp(a.a2, a2, 4.2 * go, dt); a.g = damp(a.g, g, 5 * go, dt); a.o = damp(a.o, open, 9 * go, dt); p.rail.position.x = a.x; p.a1.rotation.y = a.y; p.a1.rotation.x = a.a1 + Math.sin(t * 1.3) * .006 * r; p.a2.rotation.x = a.a2; if (p.grip) p.grip.rotation.x = a.g; if (p.f1 && p.f2) { p.f1.position.x = -a.ox - a.o * .035; p.f2.position.x = a.ox + a.o * .035; }
    const k = some(s.inv)[0] || ''; if (e.hk !== k && p.grip) { if (e.hm) { p.grip.remove(e.hm); e.hm.traverse(o => o.geometry?.dispose()); e.hm = null; } if (k) { e.hm = prop(k, G.mats.int); e.hm.scale.setScalar(.9); e.hm.position.y = -.24; p.grip.add(e.hm); } e.hk = k; } },
  screen(S, e, d) { const { W, H, T: txt, bar, col: c } = d, Q = racks(S, e), s = e.st; txt('Garden', 18, 32, 28, c.fg, 'left', 700); txt(!e.on ? 'Off' : s.ph ? e.run ? { go: 'Moving', cut: 'Cutting', stow: 'Storing', sow: 'Planting' }[s.ph] : 'No power' : e.why && !e.idle ? 'Stopped' : 'Standby', W - 18, 32, 22, s.ph && e.run ? c.am : e.why && !e.idle ? c.rd : c.ok, 'right', 700); if (!Q.length) return txt('No racks in this module', W / 2, H * .55, 23, c.dim, 'center'); const h = (H - 74) / Math.max(Q.length, 3); Q.slice(0, 8).forEach((q, i) => { const y = 66 + i * h, P = q.st.p; txt(P.seed ? CROPS[P.seed].n : 'Empty', 18, y, Math.min(21, h * .5), P.seed ? c.fg : c.dim); txt(P.seed ? P.t >= 1 ? 'Ripe' : Math.round(P.t * 100) + '%' : '', W - 18, y, Math.min(21, h * .5), P.t >= 1 ? c.ok : c.fg, 'right', 700); bar(18, y + h * .32, W - 36, 5, P.seed ? P.t : 0, c.ok); }); },
  use(g, e, r) { const n = racks(g.st, e).length; return { s: !e.on || e.hp <= 0 || (e.st.ph && !e.run) ? r.s : e.why || (e.st.ph ? { go: 'Moving to a ripe crop', cut: 'Harvesting', stow: 'Storing the harvest', sow: 'Planting' }[e.st.ph] : `It serves ${n} ${n > 1 ? 'racks' : 'rack'}. Nothing is ripe.`), e: r.onoff, go: r.tog }; },
};

// --- propellant plant. The ice waits in st.inv, so taking the plant apart returns it.
MACH.propel = {
  init(e) { e.st = { inv: { ice: 0 }, t: 0 }; },
  want: (S, e) => (e.st.inv.ice > 0 || e.st.t > 0) && S.prop < S.propCap - .01,
  run(S, e, dt) { const s = e.st, K = AUTO.propel; if (s.t <= 0) { if (!s.inv.ice) return; s.inv.ice--; s.t = 1; } const q = Math.min(s.t, dt / K.t); s.t -= q; if (s.t < 1e-6) s.t = 0; S.prop = Math.min(S.propCap, S.prop + q * K.kg); },
  anim(S, e, dt, t, r) { const p = e.p; if (p.level) p.level.scale.y = damp(p.level.scale.y, cl(S.prop / S.propCap, .02, 1), 3, dt); if (p.pump) { p.y0 ??= p.pump.position.y; p.pump.position.y = p.y0 + Math.sin(e.ph * 6) * .05 * Math.min(1, r * 1.5); } },
  screen(S, e, d) { const { W, H, bar, big, col: c } = d, s = e.st, n = (s.inv.ice || 0); big(S.prop.toFixed(0) + ' kg', !e.on ? 'Off' : S.prop >= S.propCap - .01 ? 'The tanks are full' : n || s.t ? e.run ? `${n} ice waiting` : 'No power' : 'Load ice', c.bl); if (s.t) bar(20, H - 16, W - 40, 6, 1 - s.t, c.bl); },
  use(g, e, r) { const I = g.pl.inv, s = e.st, S = g.st, n = Math.min(I.ice || 0, AUTO.propel.max - (s.inv.ice || 0)); return { s: `${S.prop.toFixed(0)} of ${S.propCap} kg. ${S.prop >= S.propCap - .01 ? 'The tanks are full.' : s.inv.ice || s.t ? `${s.inv.ice} ice waiting. ${r.s}` : 'Load ice to make propellant.'}`, e: `Load ice (${I.ice || 0})`, go: () => { if (n <= 0) return g.snd.play('no'); I.ice -= n; s.inv.ice = (s.inv.ice || 0) + n; g.snd.play('clunk', 1.5); }, f: r.onoff, go2: r.tog }; },
};

// --- station keeping. The navigation console holds the altitude with small burns.
function keep(dt) {
  const S = G.st, H = G.auto.hold, K = AUTO.keep, P = G.pl; H.why = ''; H.bad = false; if (!H.on || !G.done('keeping')) return; const say = (w, b) => { H.why = w; H.bad = !!b; };
  if (!S.eqs.some(e => e.type === 'nav' && e.run)) return say('The navigation console needs power.', 1); const T = S.has('thruster'); if (!T) return say('Mount a thruster outside.', 1); if (S.alt >= H.alt - K.low) return; if (S.prop < K.kg) return say('There is no propellant. Make some from ice.', 1);
  if (G.burn || G.underway || G.fin?.state?.dep) return say('A burn is running.'); if (S.ambient(P.p) < .5 && S.eqs.some(e => e.type === 'thruster' && e.pos.distanceTo(P.p) < K.clear)) return say('It waits until you are away from the thrusters.');
  if ((H.t = (H.t || 0) - dt) > 0) return say('The next burn starts in a few seconds.'); H.t = 5; S.prop -= K.kg; G.burn = { t: 0, d: 3 + K.kg * .06, km: K.kg * .55 * (1 + .25 * (T - 1)), quiet: 1 }; G.snd.play('trim'); if (G.time - (H.told ?? -999) > 90) G.note('Holding altitude', `The station burns ${K.kg} kg of propellant.`, 'info'); H.told = G.time;
}

const DEF = () => ({ want: { alloy: 10 }, ice: true, nets: true, crops: false, crop: 'seedp', hold: { on: false, alt: 460 } });
SYS.push({
  id: 'auto',
  reset(g, saved) { G = g; const d = DEF(); g.auto = { ...d, ...saved, want: { ...d.want, ...saved?.want }, hold: { ...d.hold, ...saved?.hold } }; g.crafts = []; for (const e of g.st.eqs) if (e.type === 'drone' || e.type === 'fixer') g.crafts.push(ensure(e)); },
  save(g) { for (const e of g.st.eqs) if (e.fl) e.st.fl = e.fl.save(); const { want, ice, nets, crops, crop, hold } = g.auto; return { want, ice, nets, crops, crop, hold: { on: hold.on, alt: hold.alt } }; },
  update(g, dt) {
    g.crafts.length = 0; for (const e of g.st.eqs) if (e.type === 'drone' || e.type === 'fixer') g.crafts.push(ensure(e));
    for (const c of g.crafts) { for (let t = dt; t > 1e-5; t -= 1 / 30) c.step(Math.min(t, 1 / 30)); c.jets(dt); if (c.weld > .5 && c.at && c.ph === 'work') { const b = 2 + (g.crafts.indexOf(c) & 1); g.fx.beam(b, T.a.set(.15, -.14, .4).applyQuaternion(c.q).add(c.p), c.at, .003 * (1 + R()), [3, 7, 14]); } }
    keep(dt);
  },
  frame(g, dt, t) { for (const e of g.st.eqs) if (e.fl) e.fl.pose(g.paused ? 0 : dt, t); },
  // Flicker of the welding torch. The six nearest lights are drawn.
  lights(g) { let o = null; for (const c of g.crafts || []) if (c.weld > .5 && c.at && c.ph === 'work') { const n = c.tgt?.n || Y; (o ||= []).push([c.at.x + n.x * .45, c.at.y + n.y * .45, c.at.z + n.z * .45, [.55, .8, 1], 5 + R() * 9]); } return o; },
  warn(g) {
    const S = g.st, W = [], on = S.eqs.filter(e => e.run && e.hp > 0), R = on.filter(e => e.type === 'router'); let arm = 0, full = 0;
    for (const e of on) { if (e.type === 'arm' && e.why && !e.idle) arm = e.why; if (e.why === FULL) full = 1; if (e.type === 'drone' && e.fl?.full && !(R.length && g.auto.nets)) W.push(['warn', 'Drone dock full']); }
    if (R.some(e => e.why === NOLOCK) || arm === NOLOCK) W.push(['warn', `${R.length ? 'Cargo router' : 'Garden arm'} needs a locker`]); if (full) W.push(['warn', 'Lockers full']);
    if (S.leaks.length && on.some(e => e.type === 'fixer') && stock(S, 'patch') < 1) W.push(['warn', 'Repair drone needs patches']); const H = g.auto.hold; if (H.bad && S.alt < H.alt - AUTO.keep.low) W.push(['warn', `Altitude hold: ${/propellant/.test(H.why) ? 'no propellant' : /power/.test(H.why) ? 'no power' : 'no thruster'}`]); return W; },
  // Two minutes of sleep: the drones and the autopilot keep working.
  sleep(g, sec) {
    const S = g.st; for (const e of S.eqs) { if (!e.run || e.hp <= 0) continue; if (e.type === 'drone') for (let i = 0; i < sec / 17 && tot(e.st.inv) < AUTO.drone.max; i++) { const k = pick((S.W.table || DRIFT).filter(d => e.st.pref === 'all' || (e.st.pref === 'metal' ? d[1] === 'scrap' || d[1] === 'wire' : d[1] === e.st.pref)))[1]; add(e.st.inv, g.world.loot({ k })); e.st.got++; } if (e.type === 'fixer') { let q = sec * AUTO.fixer.heal * .6; for (const x of S.eqs) if (x.kind === 'ext' && x.hp < 1 && q > 0) { const d = Math.min(q, 1 - x.hp); x.hp += d; q -= d; } } }
    const H = g.auto.hold, K = AUTO.keep, n = S.has('thruster'); if (H.on && g.done('keeping') && n && S.eqs.some(e => e.type === 'nav' && e.run)) for (let i = 0; i < sec / 10 && S.alt < H.alt - K.low && S.prop >= K.kg; i++) { S.prop -= K.kg; S.alt += K.kg * .55 * (1 + .25 * (n - 1)); } },
});
