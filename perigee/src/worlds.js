// The four orbits: their maps, and what only happens in one of them.
import * as THREE from 'three';
import { bakeGiant } from './sky.js';
import { World } from './world.js';
import { pick, WORLDS, BODY, DUST, ORBIT } from './data.js';
import { V3 } from './geo.js';
import { SYS } from './machines.js';
import { pressurized } from './station.js';
import { UI, el, mmss } from './ui.js';
import './models/worlds.js';
import { bakeMars, bakeIce, VENTS } from './worldmaps.js';

// The maps of a world. They are made once and kept.
export async function worldMaps(g, w) {
  const M = g.maps, N = g.set.gfx > 0 ? 4096 : 2048, big = () => M.giant ||= { day: bakeGiant(g.r, N) };
  if (w === 'giant') return big(); if (w === 'mars') return M.mars = bakeMars(g.r, N);
  if (w === 'ice') { const m = bakeIce(g.r, N), G = big(); m.cloud = G.day; m.far = { day: G.day, night: m.day }; return M.ice = m; }
  const L = new THREE.TextureLoader(), get = async (f, a) => { const t = await L.loadAsync('assets/' + f); t.wrapS = THREE.RepeatWrapping; t.anisotropy = a; t.colorSpace = THREE.NoColorSpace; return t; };
  const [day, night, cloud] = await Promise.all([get('earth-day.jpg', 8), get('earth-night.jpg', 4), get('earth-clouds.jpg', 8)]); return M.earth = { day, night, cloud };
}

// ------------------------------------------------------------------ debris that only drifts here
const R = Math.random;
Object.assign(World.loot, {
  shell: () => ({ polymer: 1, foil: 1, ...(R() < .22 ? { titanium: 1 } : { scrap: 1 }) }),
  probe: () => pick([[4, { scrap: 2, wire: 1 }], [3, { lithium: 1, wire: 1 }], [2, { chip: 1, scrap: 1 }]])[1],
  berg: () => ({ ice: 3 }),
});
Object.assign(World.names, { shell: 'Heat shield piece', probe: 'Old probe', berg: 'Block of ice' });

// ------------------------------------------------------------------ dust storms, geysers, and eclipses
const cl = THREE.MathUtils.clamp, sm = THREE.MathUtils.smoothstep, near = (a, b) => a + R() * (b - a), v1 = V3(), v2 = V3();
let G, Z; const fresh = () => ({ dust: near(...DUST.first), said: 0, warned: 0, ecl: 0, gey: 0, t: 0 }); // dust: seconds to the next dust storm, or below 0 the seconds since its start. said, gey, ecl: notes that were given
// How thick the dust is, 0 to 1, and how much the high air swells.
const dustK = s => s > 0 ? .30 * sm(DUST.warn - s, 0, DUST.warn) : s > -DUST.len ? .30 + .70 * sm(-s, 0, DUST.grow) : 1 - sm(-s - DUST.len, 0, DUST.fade), swell = s => s > 0 ? 0 : sm(-s, 0, 25) * (1 - sm(-s, DUST.len, DUST.len + 40));
// The middle of the next eclipse, and half its length.
export const eclipse = (g, t) => { const M = g.st.W.month; if (!M) return null; const h = Math.asin(1 / BODY.ice.orbit) / (2 * Math.PI) * M, s = g.sky.orb?.shift?.(t) || 0, c = g.st.W.eclipse - s / (2 * Math.PI) * M, n = Math.ceil((t - h - c) / M), m = c + n * M; return { from: m - h, to: m + h, on: t > m - h }; };
// Seconds until the station meets a geyser, or 0 when it is in one.
export function geyser(g, t, max = 1500) { const S = g.sky; if (!g.st.W.month || S.orb) return null; const w = VENTS, a = 2 * Math.PI / ORBIT; for (let s = 0; s < max; s += 4) { const th = S.angle(t + s), l = S.moon(t + s), x = Math.cos(th), y = Math.sin(th) * SI, z = -Math.sin(th) * CI, c = Math.cos(-l), q = Math.sin(-l), X = c * x + q * z, Q = -q * x + c * z; for (const v of w) if (X * v[0] + y * v[1] + Q * v[2] > NEARV) return s; } return null; }
const INC = 51.6 * Math.PI / 180, SI = Math.sin(INC), CI = Math.cos(INC), NEARV = Math.cos(.075);
function mars(g, dt) {
  const S = g.st, W = g.world, busy = W.shower || W.showerT < 90 || g.burn || g.hz?.warned; if (Z.dust > DUST.warn + 1 || !busy || Z.dust <= DUST.warn) Z.dust -= dt * (Z.dust > DUST.warn + 20 ? g.M.ev : 1); else Z.dust = DUST.warn + 1; // it waits until other trouble ends
  if (Z.dust <= DUST.warn && !Z.warned) { Z.warned = 1; g.note('A dust storm grows on Mars', S.alt >= 600 ? 'The warm air rises, but it does not reach your altitude.' : `In ${Math.round(DUST.warn / 60)} minutes the warm air reaches you. For ${Math.round(DUST.len / 60)} minutes the drag is ${DUST.drag} times as strong. Raise the orbit before that.`, S.alt >= 600 ? 'info' : 'warn'); g.snd.play('warn'); }
  S.airK = 1 + (DUST.drag - 1) * swell(Z.dust); if (Z.dust < -DUST.len - DUST.fade) { Z.dust = near(...DUST.every); Z.warned = 0; g.stats.dust = (g.stats.dust || 0) + 1; g.note('The dust settles', 'The drag is normal again.', 'good'); }
}
function ice(g, dt, t) {
  const S = g.st, P = g.pl, k = g.sky.orb && !g.world.items.length ? 0 : g.sky.plume, W = g.world; S.airK = 1 + 4 * k; const e = eclipse(g, t);
  if (e && !g.fin?.state?.dep) { if (e.from - t < 180 && !Z.ecl) { Z.ecl = 1; g.note(e.on ? 'The giant hides the Sun' : 'The giant will hide the Sun', `There is no sunlight for ${Math.round((e.to - e.from) / 60)} minutes. Charge the batteries and keep the cabin warm.`, 'warn'); g.snd.play('warn'); } if (t > e.to - 1) Z.ecl = 0; }
  if (k < .04) { Z.in = 0; return; } if (!Z.in) { Z.in = 1; Z.gey++; if (Z.gey < 4) g.note('A geyser reaches the station', S.ambient(P.p) < .1 ? 'Its ice grains hit you. Go inside, or behind the station.' : 'Ice grains fly past. They fill the capture nets.', 'info'); }
  // ice for the nets, blocks of ice to catch, and grains that sting
  for (const n of S.eqs) if (n.type === 'net' && n.hp > 0 && n.dep > .6 && n.st.n < 14) { n.pk = (n.pk || 0) + dt * k * (-n.fwd.z > .5 ? 1 : .35) / 2.4; if (n.pk > 1) { n.pk = 0; n.st.inv.ice = (n.st.inv.ice || 0) + 1; n.st.n++; if (n.pos.distanceTo(P.p) < 14) g.snd.play('plop', 1.3); } }
  if ((Z.sp = (Z.sp || 0) - dt * k) < 0 && W.items.length < 72 && !W.quiet) { Z.sp = 1.5 + R(); W.spawn(-70, R() < .2 ? 'berg' : 'ice'); }
  const out = S.ambient(P.p) < .1, hid = out && !!S.ray(P.p, v1.set(0, 0, -1), 14); if (out && !hid && k > .25) { g.hurt(1.1 * k * dt, 'Ice grains cut your suit', true); if ((Z.pi = (Z.pi || 0) - dt) < 0) { Z.pi = .12 + R() * .3; g.snd.play('grain', .7 + R() * .6); } } else if (!out && (Z.pi = (Z.pi || 0) - dt) < 0) { Z.pi = .25 + R() * .5; g.snd.play('hail', .4 * k); }
}
function grains(g, dt) { // streaks of ice that pass the camera
  const k = g.sky.plume, C = g.cam.position, S = g.st; if (!(dt > 0) || k < .03 || g.cine) return; const L = .10 + .90 * g.sky.vis + .1 * (g.sky.shine || 0) * 4, n = dt * 210 * k; for (let i = (n | 0) + (R() < n % 1 ? 1 : 0); i > 0; i--) { v1.set(C.x + (R() - .5) * 26, C.y + (R() - .5) * 18, C.z - 4 - R() * 34); if (pressurized(S.cellAt(v1))) continue; const q = L * (.5 + R() * 1.1); g.fx.add(v1, v2.set((R() - .5) * 3, 5 + R() * 6, 44 + R() * 34), [q * 1.5, q * 1.62, q * 1.8], 0, .005 + R() ** 3 * .012, .8, .014); }
}
SYS.push({
  id: 'worlds',
  reset(g, sv) { G = g; Z = g.wd = { ...fresh(), ...sv }; g.st.airK = 1; g.sky.u.uDust.value = 0; if (!sv && g.time > 200) Z.said = 1; },
  save: () => ({ dust: Z.dust, said: Z.said, warned: Z.warned, ecl: Z.ecl, gey: Z.gey }),
  update(g, dt, t) {
    const W = g.st.W; Z.t += dt; if (!Z.said && Z.t > 14) { Z.said = 1; if (W.hello) g.note(...W.hello, 'info'); }
    if (g.st.world === 'mars') { if (!g.world.quiet) mars(g, dt); } else if (W.month) ice(g, dt, t);
  },
  frame(g, dt) { const u = g.sky.u.uDust; u.value = g.st.world === 'mars' ? dustK(Z.dust) : 0; if (g.st.W.month && g.ui.panel !== 'pause') grains(g, dt); },
  warn(g) {
    const L = []; if (g.st.world === 'mars' && !g.world.quiet) { if (Z.dust > -DUST.len && Z.dust < 0) L.push([g.st.alt < 600 ? 'bad' : 'warn', `Dust storm, ${mmss(Z.dust + DUST.len)} left`]); else if (Z.warned && Z.dust > 0) L.push(['warn', `Dust storm in ${mmss(Z.dust)}`]); }
    const e = g.fin?.state?.dep ? null : eclipse(g, g.time); if (e && e.from - g.time < 180) L.push(['warn', e.on ? `Eclipse, ${mmss(e.to - g.time)} left` : `Eclipse in ${mmss(e.from - g.time)}`]); return L;
  },
  sleep(g, s) { if (g.st.world === 'mars') { const q = Z.dust - s * g.M.ev; Z.dust = Z.dust > DUST.warn ? Math.max(q, DUST.warn + 2) : Z.dust - s; } },
});
UI.navExtra.push((ui, g) => { // what comes next in this orbit
  const W = g.st.W, t = g.time, row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`; let h = ''; if (W.month && !g.fin?.state?.dep) { const e = eclipse(g, t), q = geyser(g, t); h = row(e.on ? 'Eclipse' : 'Next eclipse', e.on ? `${mmss(e.to - t)} left` : `in ${mmss(e.from - t)}, for ${mmss(e.to - e.from)}`) + row('Next geyser', q === null ? 'Not in this hour' : q === 0 ? 'The station is in it' : `in ${mmss(q)}`); }
  if (g.st.world === 'mars') h = row('Dust storm', Z.dust > DUST.warn ? 'None in sight' : Z.dust > 0 ? `in ${mmss(Z.dust)}` : Z.dust > -DUST.len ? `${mmss(Z.dust + DUST.len)} left` : 'It settles') + row('Drag', g.st.alt >= 600 ? 'None' : `−${(g.st.stat.drag || 0).toFixed(2)} km per minute`); return h && el('div', '', `<h4>${W.n}</h4><table class="wt">${h}</table>`); });

// ------------------------------------------------------------------ the page where you choose an orbit
// A small printed drawing of each world.
const DRAW = {
  giant: '<path d="M4 47C22 31 98 13 116 17" class="rg"/><circle cx="60" cy="34" r="22"/><path d="M39.5 26h41M38 32c14-4 29 4 44-1M39 40c16 4 26-4 42 1M44 48c10-3 22 2 32 0"/><path d="M60 12a22 22 0 0 1 0 44c14-8 14-36 0-44Z" class="sh"/><path d="M4 47C28 53 103 32 116 17" class="rg"/><path d="M9 45.5C32 49 97 31 110.5 19" class="rh"/>',
  earth: '<circle cx="60" cy="34" r="26"/><path d="M41 17c5 1 8 5 14 3 5-2 9 1 7 5-3 5-8 3-9 8-1 6 3 9 0 13-4 5-9-1-11-6-2-6-7-7-8-13ZM66 30c4-3 9-2 12 0 3 2 6 1 8 4M68 44c3-2 6-1 7 2s-3 6-6 4-3-4-1-6ZM56 11c3 1 7 0 10 1" class="ld"/><path d="M60 8a26 26 0 0 1 0 52c18-9 18-43 0-52Z" class="sh"/><ellipse cx="60" cy="34" rx="52" ry="14" transform="rotate(-24 60 34)" class="dt"/>',
  mars: '<circle cx="60" cy="34" r="25"/><path d="M47 12.500c8 4 19 4 26 0-7-5-19-5-26 0Z" class="cp"/><path d="M37 33c9 1 15 5 24 4s13-5 19-4c-5 4-11 7-20 7s-17-2-23-7Z" class="ld"/><circle cx="48" cy="24" r="4.500"/><circle cx="48" cy="24" r="1.300"/><circle cx="57" cy="28" r="2.400"/><circle cx="70" cy="47" r="4"/><circle cx="56" cy="51" r="2.500"/><circle cx="76" cy="26" r="2"/><path d="M60 9a25 25 0 0 1 0 50c17-9 17-41 0-50Z" class="sh"/><path d="M98 15c3-3 8-2 9 1s-1 6-4 6-8-4-5-7Z" class="mn"/>',
  ice: '<circle cx="101" cy="22" r="17"/><path d="M85.500 15h31M84 21c11-3 22 3 34 0M85 28c11 2 20-3 31 0"/><path d="M58 22H120" class="rg"/><circle cx="44" cy="42" r="20" class="wh"/><path d="M29 36c9 3 15 12 26 14M33 30c9 4 16 12 27 14M27 46c6 1 11 6 17 9M50 25c-3 7-1 14-6 21" class="ck"/><path d="M33 25.500C30 17 24 11 17 7M34.500 24.500C33 15 30 9 27 3M36 24C36 15 37 9 38 4" class="pl"/><path d="M44 22a20 20 0 0 1 0 40c13-7 13-33 0-40Z" class="sh"/>',
};
export const worldSvg = k => `<svg class="orb1 ${k}" viewBox="0 0 120 68">${DRAW[k]}</svg>`;
// on(k): the player chose the orbit k. Returns the list, and its state in .value.
UI.orbits = orbitList;
export function orbitList(g, first, on) {
  const l = el('div', 'orbits'); let run = 0; l.value = first; for (const k in WORLDS) { const W = WORLDS[k], b = el('button', k === first ? 'on' : '', `${worldSvg(k)}<div><b>${W.n}</b><p>${W.d}</p></div><dl><dt>Common</dt><dd>${W.common}</dd><dt>Rare</dt><dd>${W.rare}</dd><dt>Hard</dt><dd class="lv">${[1, 2, 3, 4].map(i => `<i class="${i <= W.level ? 'f' : ''}"></i>`).join('')}</dd></dl>`); b.dataset.w = k;
    b.onclick = async () => { l.value = k; l.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === b)); say.textContent = W.hard; g.snd.play('ui'); const n = ++run; await new Promise(r => setTimeout(r, 30)); if (n === run) await g.setWorld(k); on?.(k); }; l.append(b); }
  const say = el('p', 'hard', WORLDS[first].hard), box = el('div', 'orbw'); box.append(l, say); box.list = l; return box;
}
