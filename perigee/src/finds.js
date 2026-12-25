// The record of finds: what the player has met, its page in the data file, the slip that shows a new find, and the natural sights.
//   met(key, n)    counts something. Keys: 's:' kind of place, 'i:' item, 'n:' natural sight, 'f:' rare find.
//   FINDS          the rare finds: [{ id, n: name, d: facts }]. foundIds(game) gives those that the player has. findModel(mats, id) is in models/finds.js.
//   SIGHTS         more sights can be added: { id, n, d, w: world or none, art: svg text, when(game, view) } where view = { dir, sees }.
import { SITES, ITEMS, ORBIT, PLACES as X } from './data.js';
import { UI, el } from './ui.js';
import { ALT } from './sky.js';
import { V3 } from './geo.js';

// --- the facts. Two short sentences each, and all of them true.
const PLACE = {
  module: 'Most of the mass in low orbit is in a few large dead objects. One hit on such an object can make thousands of new pieces.',
  sat: 'A relay satellite repeats radio signals between two places that can not see each other. Many satellites stop because their batteries wear out.',
  rock: 'Nickel and iron sink to the middle of a small world while it is hot. This boulder comes from a world that broke apart later.',
  ice: 'The rings of Saturn are almost pure water ice. Most of the pieces are between one centimeter and ten meters wide.',
  stage: 'An old rocket stage can burst years after its launch. Propellant that stays in the tank warms up until the tank breaks.',
  plane: 'A heat tile is about 90 percent empty space. A person can hold one by its corners while its center still glows.',
  spin: 'A free body that loses energy ends in a flat spin, end over end. A line that winds up or unwinds can take the spin away.',
  depot: 'Liquid hydrogen boils at minus 253 °C, so a tank in sunlight slowly builds up pressure. A vent must let the gas out before the tank breaks.',
  derelict: 'A station falls when nobody raises its orbit. Skylab came down in 1979, and Mir in 2001.',
  radar: 'Until 1988, radar satellites with small uranium reactors flew in low orbit. Drops of their liquid metal coolant are still up there.',
  tug: 'In 1968, a nuclear rocket engine on the ground reached 4000 megawatts. Its hydrogen left the nozzle almost twice as fast as the exhaust of the best chemical engines.',
};
const THING = {
  scrap: 'Most spacecraft have an aluminum skin, because it is light and strong. In vacuum it does not corrode.',
  polymer: 'Sunlight in orbit is rich in ultraviolet light. It makes most plastics yellow and brittle.',
  foil: 'Each layer is a plastic film with a very thin coat of aluminum. In vacuum, many loose layers insulate better than any foam.',
  wire: 'A large satellite holds many kilometers of wire. Copper is heavy, so designers keep each wire short.',
  ice: 'Ice does not melt in vacuum. When it gets warm, it turns directly into vapor.',
  iron: 'This metal cooled by a few degrees in a million years. That is why its crystals are centimeters long.',
  silica: 'Silicates are the most common minerals in rocky worlds. If silica melts and cools fast, it becomes glass.',
  titanium: 'Titanium is as strong as many steels, and 45 percent lighter. It can burn in pure oxygen, so oxygen tanks are not made of it.',
  lithium: 'Lithium is the lightest metal. A lithium cell stores more energy for its mass than older types of battery.',
  chip: 'A fast particle can change a bit in a memory chip. Space computers keep several copies and compare them.',
  recorder: 'A flight recorder keeps its last data without power. Its memory is in a steel case that survives fire and shock.',
  core: 'A drill core keeps the layers in order. The deepest layer is usually the oldest.',
  fuelrod: 'Fresh uranium fuel is only weakly radioactive. It becomes dangerous after a reactor has used it.',
  tile: 'The tile is made of pure silica fiber. One side can glow while the other side stays cool.',
  wheel: 'When the wheel turns one way, the satellite turns the other way. It needs electricity, but no propellant.',
  thermo: 'Heat on one side of a semiconductor makes a voltage. The two Voyager probes have used this effect since 1977.',
};
export const FINDS = [
  { id: 'patch', n: 'Mission patch', d: 'Crews have worn mission patches since 1965. The first one showed a covered wagon.' },
  { id: 'camera', n: 'Film camera', d: 'The crews on the Moon left most of their cameras there to save mass. They brought back only the film.' },
  { id: 'sextant', n: 'Sextant', d: 'A sextant measures the angle between a star and the horizon. Apollo crews used one to check their course to the Moon.' },
  { id: 'plate', n: 'Engraved plate', d: 'Gold does not corrode, so an engraving can last for millions of years in space. The two Pioneer probes carry plates like this out of the solar system.' },
  { id: 'pen', n: 'Pressurized pen', d: 'Gas pushes the ink, so this pen writes without gravity. Pencils are a risk, because graphite dust conducts electricity.' },
  { id: 'clock', n: 'Cockpit clock', d: 'You wind this clock by hand, and it needs no power. A spring works the same with or without gravity.' },
  { id: 'rule', n: 'Slide rule', d: 'It multiplies when you add two lengths on a logarithmic scale. Apollo crews carried one in case the computer failed.' },
  { id: 'harmonica', n: 'Harmonica', d: 'In December 1965, a crew in orbit played a harmonica and small bells. They were the first musical instruments in space.' },
  { id: 'chess', n: 'Chess set', d: 'In 1970, a crew in orbit played chess against people on the ground. The pieces slide in grooves, so they do not float away.' },
  { id: 'toy', n: 'Small fox on a string', d: 'Many crews hang a small toy in the cabin before the launch. When it starts to float, the engines have stopped.' },
  { id: 'slice', n: 'Meteorite slice', d: 'Acid shows the crystals in iron from space. No furnace on the ground can grow them, because they need millions of years.' },
  { id: 'memory', n: 'Core memory', d: 'Each tiny ring of iron holds one bit, and people threaded the wires by hand. It keeps its data without power.' },
];
// Printed drawings: flat ink on card, 100 by 80.
const art = s => `<svg viewBox="0 0 100 80" fill="none" stroke="#12181b" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`, limb = (y = 58) => `<path d="M0 ${y + 12}Q50 ${y - 10} 100 ${y + 12}"/>`, dots = (L, r = 1) => L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#12181b" stroke="none"/>`).join('');
const rays = (x, y, a, b, n, f = 0, t = 6.2832) => { let s = ''; for (let i = 0; i < n; i++) { const q = f + i / n * t; s += `M${(x + Math.cos(q) * a).toFixed(1)} ${(y + Math.sin(q) * a).toFixed(1)}L${(x + Math.cos(q) * b).toFixed(1)} ${(y + Math.sin(q) * b).toFixed(1)}`; } return `<path d="${s}"/>`; }, hatch = (x0, x1, y, n, h) => { let s = ''; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; s += `M${x.toFixed(1)} ${y(x).toFixed(1)}v${h(i)}`; } return `<path d="${s}" stroke-width="1"/>`; }, arcY = x => 48 + 22 * ((x - 50) / 50) ** 2 * 1;
export const SIGHTS = [
  { id: 'sunrise', n: 'Orbital sunrise', d: 'A crew in low orbit around Earth sees 16 sunrises each day. The air at the edge of the planet takes the blue out of the light.', art: art(limb() + '<path d="M0 64Q50 42 100 64" stroke-width=".8"/><circle cx="50" cy="44" r="9" fill="#edb91f"/><path d="M34 53Q50 48 66 53V60Q50 55 34 60Z" fill="#dfe3e1" stroke="none"/><path d="M0 70Q50 48 100 70V80H0Z" fill="#12181b"/>' + rays(50, 44, 13, 22, 9, Math.PI, 3.5)), when: (g, v) => g.sky.vis > .04 && g.sky.vis < .97 && v.dir.dot(g.sky.sun) > .9 && v.sees },
  { id: 'night', n: 'Lightning on the giant', w: 'giant', d: 'Probes have seen lightning on Jupiter and on Saturn. The storms are in clouds of water, far below the clouds that you can see.', art: art('<path d="M0 56Q50 34 100 56V80H0Z" fill="#12181b"/><path d="M54 48l-9 12h8l-7 13" stroke="#edb91f" stroke-width="2.4"/><path d="M22 60l-5 7h5l-4 7" stroke="#edb91f"/>' + dots([[10, 12], [30, 22], [48, 10], [66, 24], [84, 12], [92, 32], [20, 36]])), when: (g, v) => g.sky.vis < .03 && v.dir.y < -.3 && v.sees },
  { id: 'cities', n: 'City lights', w: 'earth', d: 'At night, roads and coasts show as lines of light. Fishing boats and gas flames are bright enough to see too.', art: art('<path d="M0 50Q50 28 100 50V80H0Z" fill="#12181b"/><g stroke="#edb91f"><path d="M18 66L40 54L62 60L84 56M40 54L46 72M62 60L70 74" stroke-width="1"/></g><g fill="#edb91f" stroke="none"><circle cx="40" cy="54" r="3"/><circle cx="62" cy="60" r="2.4"/><circle cx="18" cy="66" r="1.8"/><circle cx="84" cy="56" r="1.8"/><circle cx="46" cy="72" r="1.5"/></g>' + dots([[12, 14], [34, 20], [56, 10], [78, 22], [92, 10]])), when: (g, v) => g.sky.vis < .03 && v.dir.y < -.3 && v.sees },
  { id: 'rings', n: 'The rings', w: 'giant', d: 'The main rings of Saturn are about 280 000 km wide. In most places they are only some tens of meters thick.', art: art('<ellipse cx="50" cy="42" rx="46" ry="13"/><ellipse cx="50" cy="42" rx="40" ry="11" stroke-width="3.4"/><ellipse cx="50" cy="42" rx="31" ry="8"/><circle cx="50" cy="40" r="19" fill="#dfe3e1"/><path d="M32 34H68M31 41H69M34 49H66" stroke-width="1"/><path d="M19 45A31 8 0 0 0 81 45M10 45A40 11 0 0 0 90 45M4 44A46 13 0 0 0 96 44"/>'), when: (g, v) => { const p = g.sky.u?.uPole?.value; if (!p || !v.sees) return false; const h = 1 + ALT, n = v.dir.dot(p), t = -h * p.y / (Math.abs(n) < 1e-4 ? 1e-4 : n); if (t < 0) return false; const r = Math.hypot(v.dir.x * t, h + v.dir.y * t, v.dir.z * t); return r > 1.35 && r < 2.3 && g.sky.vis > .3; } },
  { id: 'stars', n: 'The Milky Way', d: 'In vacuum the stars do not twinkle, because no air bends their light. The bright band is our own galaxy, seen from the inside.', art: art('<path d="M0 74C24 58 34 50 50 40S78 20 100 4" stroke-width="15" stroke="#12181b" stroke-opacity=".16"/><path d="M10 68C30 54 38 48 52 39S80 19 96 7" stroke-width="5" stroke-opacity=".3"/>' + dots([[14, 20], [28, 12], [38, 30], [22, 44], [50, 12], [60, 56], [74, 48], [84, 66], [88, 34], [44, 66], [66, 26], [8, 56]], 1.2) + rays(74, 62, 2, 6, 4) + rays(24, 26, 2, 7, 4)), when: (g, v) => g.sky.vis < .03 && v.dir.y > .25 && v.sees },
  { id: 'aurora', n: 'Aurora', d: 'Fast particles from the Sun follow the magnetic field down to the air near the poles. The color shows which gas they hit.', art: art(limb(60) + hatch(8, 92, x => 24 + Math.sin(x * .16) * 9 + Math.abs(x - 50) * .12, 42, i => 13 + (i * 7 % 5) * 2) + '<path d="M0 72Q50 50 100 72V80H0Z" fill="#12181b"/>' + dots([[16, 10], [44, 8], [70, 12], [90, 8]])), when: (g, v) => (g.sky.u?.uStorm?.value || 0) > .5 && g.sky.vis < .3 && v.dir.y < .2 && v.sees },
  { id: 'shower', n: 'Debris shower', d: 'Two objects in low orbit can meet at 10 km per second. At that speed, a piece of one centimeter has the energy of a hand grenade.', art: art('<path d="M6 12L40 34M20 6L62 33M44 4L74 24M4 34L30 50M66 6L90 22M14 52L34 64" stroke-width="1.2"/><g fill="#12181b" stroke="none"><path d="M40 34l8 2-3 6zM62 33l9 3-4 5zM74 24l7 1-3 5zM30 50l8 2-4 5zM90 22l6 1-2 4zM34 64l7 1-3 5z"/></g><path d="M62 76V54H92V76M62 62H92M70 54V46H84V54"/>'), when: g => !!g.world.shower && g.world.showerT < 0 && g.world.shower.t > 1.5 },
  { id: 'flame', n: 'A flame without weight', d: 'Hot gas does not rise without gravity, so a flame is round and blue. In still air it soon goes out.', art: art('<path d="M50 14V8M50 70V46" stroke-width="3"/><circle cx="50" cy="34" r="21" stroke="#1f5c93" stroke-width="3"/><circle cx="50" cy="34" r="14" stroke="#1f5c93" stroke-width="1"/><circle cx="50" cy="36" r="5" fill="#edb91f" stroke="none"/><path d="M38 72H62"/>'), when: (g, v) => (g.hz?.fires || []).some(f => !(f.sp > 0) && f.p && f.p.distanceTo(g.pl.p) < 6 && f.p.clone().sub(g.pl.p).normalize().dot(v.dir) > .7) },
  { id: 'geyser', n: 'Vapor jet', d: 'Sunlight turns the ice into gas, and the gas leaves at hundreds of meters per second. Comets get their tails in this way.', art: art('<path d="M4 66L18 52L34 58L48 48L66 56L84 50L96 62L90 78H10Z" fill="#fff"/><path d="M18 52L30 70M48 48L54 72M84 50L74 74" stroke-width="1"/><path d="M48 46C44 34 34 26 30 8M48 46C48 32 46 20 48 4M49 46C54 34 62 26 68 8" stroke-width="1.2"/><path d="M48 44C46 34 41 24 40 10M49 44C51 34 55 24 58 10" stroke-width=".8" stroke-dasharray="3 3"/>'), when: () => false },
];

// --- the record
let G = null, C = { n: {}, at: {} }, slips = [], cur = null, st = 0, look = 0; const last = {};
const keysOf = g => ({ place: Object.keys(PLACE).filter(k => SITES[k] && (g.st.W.ice >= 1.2 ? k !== 'stage' : k !== 'ice')).map(k => 's:' + k), thing: Object.keys(THING).filter(k => ITEMS[k]).map(k => 'i:' + k), sight: SIGHTS.filter(s => !s.w || s.w === g.st.world).map(s => 'n:' + s.id), rare: FINDS.map(f => 'f:' + f.id) });
export const info = k => { const [c, id] = [k[0], k.slice(2)]; return c === 's' ? { n: SITES[id]?.n, d: PLACE[id], ic: 'site_' + id, c: 'place' } : c === 'i' ? { n: ITEMS[id]?.n, d: THING[id], ic: id, c: 'item' } : c === 'n' ? { ...SIGHTS.find(s => s.id === id), c: 'sight' } : { ...FINDS.find(f => f.id === id), ic: 'find_' + id, c: 'rare' }; };
export const loadRecord = (g, o) => { G = g; C = { n: { ...o?.n }, at: { ...o?.at } }; g.finds = C; slips = []; cur?.remove(); cur = null; st = 0; for (const k in last) delete last[k]; };
export const recordOf = () => C;
export const foundIds = g => FINDS.map(f => f.id).filter(i => (g?.finds || C).n['f:' + i]);
export function met(k, n = 1) {
  if (!G) return; const q = info(k); if (!q?.d) return; if (k[0] === 'n') { if (G.time - (last[k] ?? -1e9) < 90) return; last[k] = G.time; } C.n[k] = (C.n[k] || 0) + n; if (C.at[k] != null) return;
  C.at[k] = +(G.time / ORBIT).toFixed(1); const v = X.data[q.c]; G.data = (G.data || 0) + v; slips.push([k, v]); if (G.ui) G.ui.dirty = 1; }
export const found = id => met('f:' + id);
const V = { dir: V3(), sees: false };
// Looks where the player looks, twice a second.
export function seeSights(dt) {
  if ((look -= dt) > 0 || !G.playing) return; look = .5; const P = G.pl, S = G.st, o = P.eye(); P.dir(V.dir); const h = S.ray(o, V.dir, 80, b => b.solid && b.cell.win?.[b.dir]); V.sees = !h && !(G.world.site && G.world.raySite(o, V.dir, 60)); if (G.sky.orb) return; // on the way out the sky is different
  for (const s of SIGHTS) if ((!s.w || s.w === S.world) && G.time - (last['n:' + s.id] ?? -1e9) >= 90 && s.when(G, V)) met('n:' + s.id); }
const pic = (ui, k, c = '') => { const q = info(k); return q.art ? `<i class="art ${c}">${q.art}</i>` : ui.img(q.ic, c); };
// A slip of card with a stamp: one new find at a time.
export function slip(dt) {
  const ui = G?.ui; if (!ui?.hud) return; if (cur) { st -= dt; if (st < .45 && !cur.classList.contains('out')) cur.classList.add('out'); if (st <= 0) { cur.remove(); cur = null; } return; } if (!slips.length || !G.playing || ui.panel || G.cine) return;
  const [k, v] = slips.shift(), q = info(k); cur = el('div', 'slip', `${pic(ui, k)}<div><h3>${q.n}</h3><p>${{ place: 'New place', item: 'New material', sight: 'New sight', rare: 'Rare find' }[q.c]}. It is in your record.</p></div><i class="stamp new">+${v} data</i>`); cur.dataset.k = k; ui.hud.append(cur); st = slips.length > 3 ? 2 : q.c === 'rare' ? 5 : 3.4; G.snd.play('findslip'); G.snd.play('stamp'); }

// --- the page
UI.tabs.push(['finds', 'Finds', '#4b575c', '']);
UI.prototype.p_finds = function () {
  const g = this.g, K = keysOf(g), L = el('div', 'list'), D = el('div', 'det'), c = el('div', 'cat finds'), all = Object.values(K).flat(), have = all.filter(k => C.n[k]).length, first = all.find(k => C.n[k]);
  const show = k => { this.fk = k; const n = C.n[k], q = info(k); c.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('sel', b.dataset.k === k)); if (!n) { D.innerHTML = `<i class="blank big">?</i><h3>Not found yet</h3><p>${{ s: 'This place has not come past. The navigation console shows more places, and a radar dish shows the most.', i: 'You have not picked this up. New materials come from the places that you visit.', n: 'Look around outside, on the day side and on the dark side.', f: 'Rare finds are inside places. They glint in the light. Each one exists only once.' }[k[0]]}</p>`; return; }
    D.innerHTML = `${pic(this, k, 'big')}<h3>${q.n}</h3><p>${q.d}</p><table><tr><td>${{ s: 'Visits', i: 'Collected', n: 'Times seen', f: 'Found' }[k[0]]}</td><td>${n.toLocaleString('en-US')}</td></tr><tr><td>First</td><td>Orbit ${C.at[k] ?? 0}</td></tr><tr><td>Research data</td><td>+${X.data[q.c]}</td></tr></table>`; };
  for (const [t, ks] of [['Places', K.place], ['Rare finds', K.rare], ['Sights', K.sight], ['Material', K.thing]]) { const s = el('section', '', `<h4>${t}<em>${ks.filter(k => C.n[k]).length} of ${ks.length}</em></h4>`), f = el('div', 'f'); for (const k of ks) { const n = C.n[k], b = el('button', n ? '' : 'un', n ? `${pic(this, k)}<b>${info(k).n}</b>` : '<i class="blank">?</i><b>Not found</b>'); b.dataset.k = k; b.onmouseenter = b.onfocus = () => show(k); b.onclick = () => { g.snd.play('ui'); show(k); }; f.append(b); } s.append(f); L.append(s); }
  c.append(L, D); this.box(`Finds <small>${have} of ${all.length}</small>`, c, { tabs: 1 }).style.overflow = 'hidden'; show(this.fk && all.includes(this.fk) ? this.fk : first || all[0]); };
