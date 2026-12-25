import { View, PALETTES, shared } from './render/view.js';
import { Input, KEYS, keyName } from './input.js';
import { Game, DIFFICULTY } from './game.js';
import { Hud } from './ui/hud.js';
import { Finale } from './ui/finale.js';
import { Title } from './ui/title.js';
import { Audio } from './audio/audio.js';
import { save, store, slot, openSlot, clearSlot, storageOk, DEFAULTS } from './ui/save.js';
import { MISSIONS, FIELDS, FOES, skirmish, contract } from './sim/missions.js';
import { HULLS, FITTINGS, SLOTS, WEAPONS, makeSpec } from './sim/data.js';
import { Ship } from './sim/ship.js';

const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const ui = document.getElementById('ui'), S = save.settings;
let view;
try { view = new View(document.getElementById('view')); } catch (e) { ui.innerHTML = '<div class="screen full"><h1>Heat Death cannot start</h1><p>Your browser did not give this page WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari, and check that hardware acceleration is on.</p></div>'; throw e; }
const input = new Input(document.getElementById('view'), S), audio = new Audio(S), game = new Game(view, input, S, audio), hud = new Hud(ui, document.getElementById('over'), game, S);
let mode = 'menu', screen = null, title = null, hero = null, current = null, after = 0, back = null;

let auto = 1, slowT = 0;
function apply() { view.setPalette(S.palette); const want = S.scale || auto; if (view.scale !== want) { view.scale = want; view.resize(); } document.documentElement.style.setProperty('--k', S.text); audio.apply(); }
apply();
addEventListener('resize', () => { view.resize(); hud.resize(); });
document.body.classList.add('mouse'); addEventListener('mousemove', () => document.body.classList.add('mouse')); addEventListener('keydown', e => { if (/^(Tab|Arrow)/.test(e.key)) document.body.classList.remove('mouse'); });
addEventListener('pointerdown', () => audio.start()); addEventListener('keydown', () => audio.start());

document.addEventListener('visibilitychange', () => { if (audio.ctx) document.hidden ? audio.ctx.suspend() : audio.ctx.resume(); });

// --- screens ---
function open(cls, build, esc) {
  if (screen) screen.remove(); title = null; back = esc || null;
  screen = $('main', 'screen ' + cls); build(screen); ui.append(screen); screen.scrollTop = 0;
  const f = screen.querySelector('[data-focus]') || (cls === 'choice' ? null : screen.querySelector('button:not(:disabled)')); if (f) f.focus({ preventScroll: true });
  screen.addEventListener('mouseover', e => { if (e.target.closest('button')) audio.ui('move'); });
}
function close() { if (screen) screen.remove(); screen = null; title = null; back = null; }
const btn = (label, fn, cls = '') => { const b = $('button', cls, label); b.onclick = () => { audio.start(); audio.ui('tick'); fn(b); }; return b; };
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function head(p, h, sub, onBack, label = 'Back') { const e = $('header'); const d = $('div', '', `<h1>${h}</h1>${sub ? `<p class="where">${sub}</p>` : ''}`); e.append(d); if (onBack) e.append(btn(label, onBack, 'back')); p.append(e); }

function toMenu() { mode = 'menu'; document.body.classList.remove('play'); input.active = false; game.stop(); game.end = null; game.finale = null; hud.show(false); audio.mood = 'menu'; shared.uSun.value.set(-0.5, 0.6, 0.45).normalize(); audio.level = 0; shared.uVis.value = 0; view.mFinal.uniforms.uDim.value = 1; }
function menuTitle() {
  toMenu(); setHero('wick');
  open('title', p => {
    const top = $('div'), c = $('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Heat Death'); top.append(c, $('p', 'tag', 'The last star is out. Only heat shows a ship now, and everything you do makes heat.')); title = new Title(c);
    const m = $('nav', 'menu'), s = slot(), n = s ? MISSIONS.filter(q => s.done[q.id]).length : 0;
    if (s && s.played) { const b = btn(n >= MISSIONS.length ? 'Campaign' : 'Continue', campaign); b.append($('small', '', n >= MISSIONS.length ? 'finished' : `mission ${n + 1} of ${MISSIONS.length}`)); b.dataset.focus = 1; m.append(b); }
    else { const b = btn('Start', () => { openSlot(save.slot); briefing(MISSIONS[0]); }); b.dataset.focus = 1; m.append(b); }
    m.append(btn('Saves', slots), btn('Skirmish', skirmishMenu), contractButton(), btn('Ships', () => shipsMenu()), btn('How heat works', () => manual(menuTitle)), btn('Settings', () => options(menuTitle)));
    p.append(top, m, $('footer', '', storageOk ? 'Mouse and keyboard. Progress stays in this browser.' : 'This browser blocks storage, so your progress will be lost when you close the page.'));
  });
}
function slots() {
  setHero('wick');
  open('shade', p => {
    head(p, 'Saves', '', menuTitle); const l = $('ul', 'missions');
    save.slots.forEach((s, i) => {
      const li = $('li'), n = s ? MISSIONS.filter(q => s.done[q.id]).length : 0, b = btn(`<i>${i + 1}</i><b>${s && s.played ? n + ' of ' + MISSIONS.length + ' missions' : 'Empty'}</b><span>${s && s.ending ? (s.ending === 'light' ? 'They touched' : 'They passed') : ''}</span>`, () => { openSlot(i); campaign(); }); if (i === save.slot) b.className = 'next'; li.append(b);
      if (s && s.played) { let sure = false; const d = btn('Erase', x => { if (!sure) { sure = true; x.textContent = 'Press again to erase this save'; return; } clearSlot(i); slots(); }, 'back'); li.append(d); }
      l.append(li);
    }); p.append(l);
  }, menuTitle);
}
// Three marks for each mission: quick, unseen (or the optional goal), and cold.
const MARKS = [['fast', m => `Finish in ${time(m.par)}`], ['ghost', m => m.id === 'walk' ? 'Never let them track you' : m.id === 'vault' ? 'Do not hit the Vault' : ['pickets', 'urn', 'duel', 'firelit', 'follow'].includes(m.id) ? 'Be seen for less than 20 seconds' : 'Lose less than half of your hull'], ['cold', () => 'Stay below 1,000 K']];
function earnMarks(m, run) { const p = run.player, opt = run.objectives.filter(o => o.opt); return { fast: run.time <= m.par, ghost: opt.length ? opt.every(o => o.state === 'done') : ['pickets', 'urn', 'duel', 'firelit', 'follow'].includes(m.id) ? run.seenTime < 20 : run.low > 0.5, cold: p.stats.peakT < 1000 }; }
const markDots = d => MARKS.map(([k]) => `<u class="${d && d.marks && d.marks[k] ? 'on' : ''}"></u>`).join('');
function campaign() {
  toMenu(); const s = slot() || openSlot(save.slot); setHero(s.hull);
  open('shade', p => {
    head(p, 'Campaign', '', menuTitle); const l = $('ol', 'missions'); let next = MISSIONS.findIndex(m => !s.done[m.id]); if (next < 0) next = 99;
    MISSIONS.forEach((m, i) => { const d = s.done[m.id], b = btn(`<i>${i + 1}</i><b>${i <= next ? m.name : 'Not yet'}</b><span>${d ? time(d.time) + (m.tutorial ? '' : markDots(d)) : i === next ? m.where : ''}</span>`, () => briefing(m)); b.disabled = i > next; if (i === next) { b.className = 'next'; b.dataset.focus = 1; } const li = $('li'); li.append(b); l.append(li); });
    p.append(l); if (s.ending) p.append($('p', 'where', s.ending === 'light' ? 'Hob and Ingle touched. You can play the last mission again and choose differently.' : 'Hob and Ingle passed. You can play the last mission again and choose differently.'));
  }, menuTitle);
}
const UNLOCK = { wick: null, moth: 'walk', rime: 'duel', kiln: 'firelit' };
const hasHull = (s, h) => !UNLOCK[h] || s.done[UNLOCK[h]];
function loadout(s, m, all) {
  const e = $('div', 'loadout'); const draw = () => {
    e.innerHTML = ''; const hull = m && m.lockHull ? m.hull : s.hull; setHero(hull); const fit = (s.fit[hull] ||= []); const row = $('div', 'ships');
    for (const h of Object.keys(UNLOCK)) { const ok = all || hasHull(s, h), b = btn(HULLS[h].name, () => { s.hull = h; store(); draw(); }, h === hull ? 'on' : ''); b.disabled = !ok || (m && m.lockHull && h !== m.hull); if (!ok) b.title = 'You get this ship after "' + MISSIONS.find(q => q.id === UNLOCK[h]).name + '"'; row.append(b); }
    const sp = makeSpec(hull, fit), max = { hp: 260, C: 0.36, rad: 82000, accel: 0.16, stealth: 1, sens: 2 }, ran = Math.sqrt(9000 * hullP(sp)); const st = $('dl', 'stats'); const bar = (n, v, t) => { st.append($('dt', '', n), $('dd', '', `<i style="width:${Math.min(100, v * 100)}%"></i>`), $('span', '', t)); };
    bar('Hull', sp.hp / max.hp, Math.round(sp.hp)); bar('Heat capacity', sp.C / max.C, Math.round(sp.C * 1000) + ' MJ/K'); bar('Radiators', sp.rad / max.rad, Math.round(sp.rad * 2 / 1000) + ',000 m\u00b2'); bar('Acceleration', sp.accel / max.accel, (sp.accel * 1000 / 9.81).toFixed(1) + ' g'); bar('Seen from, at 700 K', ran / 14, ran.toFixed(1) + ' km'); bar('Sensor', sp.sens / max.sens, '\u00d7' + sp.sens.toFixed(2));
    e.append(row, $('p', '', HULLS[hull].text), $('div', 'gap'), st, $('p', '', sp.weapons.map(w => WEAPONS[w].name + (w === 'dart' ? ' \u00d7' + sp.darts : '')).join(', ') + `, ${sp.blocks} heat blocks`));
    if (all || s.parts || s.owned.length) {
      e.append($('h2', 'sub', `Fittings <span>${fit.length} of ${SLOTS} places used${all ? '' : `, ${s.parts} parts left`}</span>`)); const l = $('ul', 'fits');
      for (const [id, f] of Object.entries(FITTINGS)) { const own = all || s.owned.includes(id), on = fit.includes(id), b = btn(`<b>${f.name}</b><em>${on ? 'Fitted' : own ? 'Fit' : f.cost + ' parts'}</em><small>${f.text}</small>`, () => { if (on) fit.splice(fit.indexOf(id), 1); else { if (!own) { s.parts -= f.cost; s.owned.push(id); } if (fit.length < SLOTS) fit.push(id); } store(); const y = screen.scrollTop; draw(); screen.scrollTop = y; }, on ? 'on' : ''); b.disabled = !on && ((!own && s.parts < f.cost) || (own && fit.length >= SLOTS)); const li = $('li'); li.append(b); l.append(li); }
      e.append(l);
    }
  }; draw(); return e;
}
const hullP = sp => { let T = 300; for (let i = 0; i < 40; i++) T = Math.pow(sp.leak * (700 - T) / 3.4e-13, 0.25) * 0.5 + T * 0.5; return 3.4e-13 * T ** 4; };
function briefing(m) {
  const s = slot(); if (m.recommend && hasHull(s, m.recommend) && !s.done[m.id]) { if (s.hull !== m.recommend) { s.prev = s.hull; s.hull = m.recommend; } } else if (s.prev && !m.recommend) { s.hull = s.prev; s.prev = null; }
  open('shade', p => {
    head(p, m.name, m.where, campaign); const g = $('div', 'brief'), t = $('div', 'text'); m.brief.forEach(q => t.append($('p', '', q)));
    if (!m.tutorial) { const d = s.done[m.id]; t.append($('ul', 'marks', MARKS.map(([k, f]) => `<li><u class="${d && d.marks && d.marks[k] ? 'on' : ''}"></u>${f(m)}</li>`).join(''))); }
    const d = $('div', 'row'), go = btn('Fly', () => fly(m), 'act'); go.dataset.focus = 1; d.append(go); const sel = $('select'); for (const [k, v] of Object.entries(DIFFICULTY)) { const o = $('option', '', v.name); o.value = k; o.selected = S.difficulty === k; sel.append(o); } sel.setAttribute('aria-label', 'Difficulty'); sel.style.cssText = 'background:#0c141b;border:1px solid #38505d;padding:12px 10px'; const dt = $('p', 'where', DIFFICULTY[S.difficulty].text); sel.onchange = () => { S.difficulty = sel.value; dt.textContent = DIFFICULTY[S.difficulty].text; store(); }; d.append(sel); t.append(d, dt); g.append(t, loadout(s, m)); p.append(g);
  }, campaign);
}
const sk = { field: 'rocks', foe: 'one', s: null };
function skirmishMenu() {
  toMenu(); sk.s ||= { hull: 'wick', fit: {}, owned: [], parts: 0, done: {} };
  open('shade', p => {
    head(p, 'Skirmish', 'One fight, with any ship and any fitting', menuTitle); const g = $('div', 'brief'), t = $('div', 'text');
    const group = (name, list, key) => { t.append($('h2', 'sub', name)); const d = $('div', 'pick'); for (const [k, v] of Object.entries(list)) { const best = key === 'foe' && k === 'night' && save.best.night ? ` Best: wave ${save.best.night}.` : ''; const b = btn(`<b>${v.name}</b><small>${(v.text || '') + best}</small>`, () => { sk[key] = k; [...d.children].forEach(c => c.classList.remove('on')); b.classList.add('on'); }, sk[key] === k ? 'on' : ''); d.append(b); } t.append(d); };
    group('Enemy', FOES, 'foe'); group('Field', FIELDS, 'field'); const r = $('div', 'row'), b = btn('Fly', () => fly(skirmish(sk.field, sk.foe, Math.floor(Math.random() * 1e6)), sk.s), 'act'); b.dataset.focus = 1; r.append(b); t.append(r); g.append(t, loadout(sk.s, null, true)); p.append(g);
  }, menuTitle);
}
// The day number in the player's own time zone gives everyone the same contract for the day.
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const dayTier = d => 1 + [0, 1, 1, 2, 2, 3, 4][(d + 3) % 7];
function contractButton() { const b = btn('Contract of the day', () => contractMenu(today(), dayTier(today()))), c = save.best.days || {}; b.append($('small', '', c[today()] ? 'done in ' + time(c[today()]) : 'level ' + dayTier(today()))); return b; }
function contractMenu(seed, tier) {
  toMenu(); sk.s ||= { hull: 'wick', fit: {}, owned: [], parts: 0, done: {} }; const m = contract(seed, tier), day = seed === today() && tier === dayTier(seed), days = save.best.days || {}; let streak = 0; for (let d = today() - (days[today()] ? 0 : 1); days[d]; d--) streak++;
  open('shade', p => {
    head(p, m.name, m.where, menuTitle); const g = $('div', 'brief'), t = $('div', 'text'); t.append($('p', '', m.brief[0]), $('p', '', day ? 'Everyone has this contract today. Any ship and any fitting is allowed. The week starts easy and ends hard.' : 'A contract made for you. Any ship and any fitting is allowed.'));
    if (day && (days[seed] || streak)) t.append($('p', 'where', (days[seed] ? `Your best time today is ${time(days[seed])}. ` : '') + (streak > 1 ? `You have done ${streak} days in a row.` : '')));
    const r = $('div', 'row'), b = btn('Fly', () => fly(m, sk.s), 'act'); b.dataset.focus = 1; r.append(b, btn('Make another', () => contractMenu(1e6 + Math.floor(Math.random() * 1e6), tier), 'act cold')); t.append(r); t.append($('h2', 'sub', 'Level')); const l = $('div', 'ships'); for (let i = 1; i <= 5; i++) l.append(btn(String(i), () => contractMenu(day ? 1e6 + Math.floor(Math.random() * 1e6) : seed, i), i === tier ? 'on' : '')); t.append(l); g.append(t, loadout(sk.s, null, true)); p.append(g);
  }, menuTitle);
}
function shipsMenu(id = 'wick') {
  setHero(id); open('shade', p => {
    head(p, 'Ships', '', menuTitle); const l = $('div', 'pick shiplist'), t = $('div', 'about'); const show = h => { setHero(h); const s = HULLS[h]; t.innerHTML = `<h2>${s.name}</h2><p class="where">${s.role}, ${s.team ? 'the Quiet' : 'Hearth'}</p><p>${s.text}</p><p class="where">Hull ${s.hp}. ${s.accel ? (s.accel * 1000 / 9.81).toFixed(1) + ' g. ' : 'No engine. '}${Math.round(s.C * 1000)} MJ/K. ${s.rad ? Math.round(s.rad * 2 / 1000) + ',000 m\u00b2 of radiator. ' : 'No radiators. '}${s.weapons.length ? s.weapons.map(w => WEAPONS[w].name).join(', ') + '.' : 'No weapons.'}</p>`; [...l.children].forEach(b => b.classList.toggle('on', b.dataset.h === h)); };
    for (const h of Object.keys(HULLS)) { const b = btn(`<b>${HULLS[h].name}</b><small>${HULLS[h].role}</small>`, () => show(h)); b.dataset.h = h; l.append(b); } p.append(l, t); show(id);
  }, menuTitle);
}
function options(ret) {
  open('full', p => {
    head(p, 'Settings', '', () => { store(); ret(); }, 'Done'); const o = $('div', 'opts'), a = $('div'), b = $('div'), c = $('div'); o.append(a, b, c);
    const range = (to, k, n, min, max, step) => { const l = $('label', '', `<span>${n}</span>`), i = $('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = S[k]; i.oninput = () => { S[k] = +i.value; apply(); store(); }; l.append(i); to.append(l); };
    const check = (to, k, n, d = '') => { const l = $('label', '', `<span>${n}${d ? `<small>${d}</small>` : ''}</span>`), i = $('input'); i.type = 'checkbox'; i.checked = S[k]; i.onchange = () => { S[k] = i.checked; apply(); store(); }; l.append(i); to.append(l); };
    const choose = (to, k, n, list) => { const l = $('label', '', `<span>${n}</span>`), i = $('select'); for (const [v, t] of list) { const q = $('option', '', t); q.value = v; q.selected = String(S[k]) === String(v); i.append(q); } i.onchange = () => { S[k] = isNaN(+i.value) ? i.value : +i.value; apply(); store(); }; l.append(i); to.append(l); };
    a.append($('h2', '', 'Play')); choose(a, 'difficulty', 'Difficulty', Object.entries(DIFFICULTY).map(([k, v]) => [k, v.name])); check(a, 'warnSeen', 'Tell me when I am seen', 'Not available on Absolute zero.'); check(a, 'lead', 'Show where to aim'); check(a, 'signature', 'Show my signature line', 'How far away a cold sensor can see you.');
    a.append($('h2', '', 'Sound')); range(a, 'master', 'All sound', 0, 1, 0.05); range(a, 'music', 'Music', 0, 1, 0.05); range(a, 'sfx', 'Ship', 0, 1, 0.05);
    b.append($('h2', '', 'Picture')); choose(b, 'palette', 'Heat colors', Object.entries(PALETTES).map(([k, v]) => [k, v.name])); choose(b, 'scale', 'Resolution', [[0, 'Automatic'], [1, 'Full'], [0.75, 'Three quarters'], [0.5, 'Half, fastest']]); range(b, 'grain', 'Sensor grain', 0, 1.5, 0.1); range(b, 'shake', 'Camera shake', 0, 1, 0.1); range(b, 'flash', 'Picture tear when hit', 0, 1, 0.1); choose(b, 'text', 'Text size', [[0.9, 'Small'], [1, 'Normal'], [1.15, 'Large'], [1.3, 'Largest']]);
    c.append($('h2', '', 'Keys')); const keys = () => { [...c.querySelectorAll('.kv,.back')].forEach(e => e.remove()); for (const [k, v] of Object.entries(KEYS)) { const r = $('div', 'kv', `<span>${v[1]}</span>`), x = btn(keyName(input.code(k)), q => { q.textContent = 'Press a key'; q.classList.add('wait'); input.capture = code => { if (code !== 'Escape') { const old = input.code(k), other = Object.keys(KEYS).find(z => z !== k && input.code(z) === code); if (other) S.keys[other] = old; S.keys[k] = code; store(); } keys(); }; }); r.append(x); c.append(r); } c.append(btn('Set all keys back', () => { S.keys = {}; store(); keys(); }, 'back')); }; keys(); p.append(o);
  }, () => { store(); ret(); });
}
function manual(ret) {
  const foe = h => `<li><b>${HULLS[h].name}</b>, ${HULLS[h].role.toLowerCase()}. ${HULLS[h].text}</li>`, K = a => `<kbd>${keyName(input.code(a))}</kbd>`;
  open('full', p => {
    head(p, 'How heat works', '', ret); p.append($('div', 'man', `
<section><h2>You are seen by your heat</h2><p>There is no star, so there is no light to reflect. A sensor can detect only what a ship radiates. The line around your ship shows how far away a cold standard sensor can see you, in each direction.</p><p class="eq"><i>d</i> = 95 km &times; &radic;(<i>P</i> / 1 GW)</p><p>So to be seen from half as far, you must be four times dimmer.</p></section>
<section><h2>Everything goes into the sink</h2><p>The engine, the guns, fast thought and the reactor all heat one block of lithium inside the ship. At its limit the ship breaks. A little heat always leaks to the hull, so a hot sink makes even a closed ship easier to see.</p></section>
<section><h2>Radiators obey the fourth power</h2><p class="eq"><i>P</i> = &epsilon;&sigma;<i>A</i><i>T</i><sup>4</sup></p><p>At 1,200 K a panel gives off sixteen times as much power as at 600 K. A hot ship cools in seconds. The last few hundred degrees take minutes. Cool often while you are warm, or once while you are very hot, but do not wait for perfect cold in the middle of a fight.</p></section>
<section><h2>Panels have a direction</h2><p>Each radiator shines to one side only: ${K('port')} for port, ${K('star')} for starboard. The other side stays dark. Turn your side to the enemy and open the panel that faces away from it. The Shades do this all the time.</p></section>
<section><h2>Your own heat blinds you</h2><p>A warm telescope cannot see cold things. When you burn, shoot or cool, your sensor gets worse. If you hear nothing and see nothing, first check your own temperature.</p></section>
<section><h2>Hot blocks</h2><p>${K('cast')} puts a quarter or more of your heat into a lump of metal and throws it at the cursor. You are cooler at once, and the block outshines you. Darts and pilots often follow it. The hotter you are, the better the block works.</p></section>
<section><h2>Thought is heat</h2><p>${K('think')} makes you think four times faster. It costs heat, as each bit of work must. ${K('slow')} makes you think slowly, and then three seconds pass in one. The ship also makes less heat then. Slow thought ends by itself when danger is near.</p></section>
<section><h2>Weapons</h2><ul><li><b>Coilgun.</b> The slug needs time to arrive. Under six kilometers it is hard to dodge. Over twelve it is easy.</li><li><b>Lance.</b> It hits at once. It is strong up to seven kilometers. It also warms the target, so that everyone can see it.</li><li><b>Dart.</b> It leaves cold and does nothing until it sees something hot. You can leave one in the dark as a mine.</li></ul></section>
<section><h2>Places to hide</h2><ul><li>Rocks stop all heat and all shots.</li><li>Inside warm dust, nobody sees well, and neither do you.</li><li>In front of a hot thing, such as a wreck, a tanker or a brown dwarf, a ship is lost in the glare.</li></ul></section>
<section><h2>Repair</h2><p>Below 800 K, and ten seconds after the last hit, the ship repairs itself up to 60% of its hull. This is true for them too.</p></section>
<section><h2>The Quiet</h2><ul class="foes">${['mote', 'shade', 'pall', 'sexton', 'cairn', 'urn'].map(foe).join('')}</ul></section>
<section><h2>What is real</h2><p>The cosine law of flat panels, the fourth power, momentum, recoil, orbits and the inverse square are the real ones. A star can really form when two brown dwarfs merge, long after normal stars are gone.</p><p>What is bent: ships are drawn about ten times too large, slugs burst into a cloud that counts as a hit within 350 meters, engines are far better than any we can build, and the fight happens in a plane.</p></section>
<section><h2>Keys</h2><ul>${Object.entries(KEYS).map(([k, v]) => `<li>${K(k)} ${v[1]}</li>`).join('')}<li><kbd>Left mouse</kbd> Fire</li><li><kbd>Right mouse</kbd> Turn to the cursor</li><li><kbd>Wheel</kbd> Zoom</li><li><kbd>Esc</kbd> Pause</li></ul></section>`));
  }, ret);
}

// Short tips, each shown once for each save, at the moment when it helps.
const TIPS = [
  ['hot', (p) => p.T > p.spec.Tmax * 0.74 && p.radOpen[0] + p.radOpen[1] < 0.5, 'You are getting hot. {port} or {star} opens a radiator, and {cast} throws heat away.'],
  ['face', (p, r) => r.seenNow > 0.5 && [0, 1].some(i => p.radOpen[i] > 0.6 && [...p.tracks.values()].some(k => { const n = p.radNormal(i), dx = k.x - p.x, dy = k.y - p.y; return k.q > 0.6 && (n[0] * dx + n[1] * dy) / Math.hypot(dx, dy) > 0.6; })), 'Your open radiator shines at them. Fold it, or turn until it faces away.'],
  ['dart', (p, r) => r.world.dartList.some(d => d.team !== 0 && d.awake && d.target === p), 'A dart follows your heat. Cast a block to one side with {cast}, fold the radiators and stop the engine.'],
  ['lance', (p) => p.lastHit && p.lastHit.kind === 'beam', 'A lance is on you, and it warms your hull. Put a rock between you, or get close.'],
  ['slow', (p, r) => r.world.t > 25 && !r.mission.tutorial && ![...p.tracks.values()].length && p.thr === 0 && Math.hypot(p.vx, p.vy) > 0.15 && r.world.wrecks.every(w => w.t > 12), 'Nothing is near. {slow} makes you think slowly, and time runs three times faster.'],
  ['gentle', (p, r) => r.world.t > 40 && !r.mission.tutorial && r.seenNow > 0.5 && p.noz > 0.9, 'A full burn is easy to see. {gentle} switches to a quarter burn, which shines twelve times less.'],
  ['repair', (p, r) => p.hp < p.hpMax * 0.4 && r.seenNow < 0.2, 'Your hull repairs itself while you are below 800 K and nobody hits you. Hide for a while.'],
];
let tipT = 0;
function tips(dt) { const r = game.run, s = current.s; if (!r || r.state !== 'play' || r.mission.id === 'pilot') return; s.tips ||= {}; tipT -= dt; if (tipT > 0) return; for (const [id, when, text] of TIPS) if (!s.tips[id] && when(r.player, r)) { s.tips[id] = 1; store(); hud.note(hud.fill(text), 7); tipT = 9; return; } }

// --- flight ---
function fly(m, s = slot()) {
  current = { m, s }; const hull = m.lockHull ? m.hull : s.hull; if (!m.skirmish) { s.played = Date.now(); store(); }
  close(); dropHero(); mode = 'play'; after = 0; game.end = null; game.finale = null; game.start(m, { hull, fittings: s.fit[hull] || [], seed: m.seed, taperLost: s.taperLost }); hud.start(m); hud.show(true); input.reset(); input.active = true; audio.mood = 'game'; audio.ui('go'); document.body.classList.add('play'); window.focus();
}
function pause() {
  if (mode !== 'play' || game.paused || screen) return; game.paused = true; document.body.classList.remove('play'); input.active = false; input.reset();
  const resume = () => { close(); game.paused = false; input.active = true; input.reset(); document.body.classList.add('play'); };
  const show = () => open('full mid', p => { const b = $('div', 'box'); b.append($('h1', '', 'Paused')); const m = $('nav', 'menu'); const r = btn('Resume', resume); r.dataset.focus = 1; m.append(r, btn('Start again', () => { const { m, s } = current; fly(m, s); }), btn('How heat works', () => manual(show)), btn('Settings', () => options(show)), btn(current.m.skirmish ? 'Leave the fight' : 'Leave the mission', () => current.m.contract ? contractMenu(current.m.seed, current.m.tier) : current.m.skirmish ? skirmishMenu() : campaign())); b.append(m); p.append(b); }, resume); show();
}
input.onEsc = () => { if (screen && back) back(); else if (mode === 'play' && !screen) pause(); };
input.onBlur = () => { if (mode === 'play' && game.run?.state === 'play' && !window.__test) pause(); };

function result() {
  const run = game.run, { m, s } = current, win = run.state === 'win', p = run.player; input.active = false; document.body.classList.remove('play'); hud.show(false);
  let earned = 0, got3 = null;
  if (m.contract) { if (win && m.seed === today() && m.tier === dayTier(m.seed)) { const c = save.best.days ||= {}; c[m.seed] = Math.min(c[m.seed] || 1e9, run.time); store(); } }
  else if (m.skirmish) { if (m.foe === 'night') { const n = run.cleared || 0; if (n > (save.best.night || 0)) save.best.night = n; store(); } }
  else if (win) { const d = s.done[m.id] || { time: 1e9, marks: {} }; if (!s.done[m.id]) earned += m.reward; d.marks ||= {}; got3 = m.tutorial ? null : earnMarks(m, run); for (const k in got3) if (got3[k] && !d.marks[k]) { d.marks[k] = 1; earned++; } s.parts += earned; d.time = Math.min(d.time, run.time); s.done[m.id] = d; if (run.flags.ending) s.ending = run.flags.ending; store(); }
  const next = MISSIONS[MISSIONS.findIndex(q => q.id === m.id) + 1], got = Object.keys(UNLOCK).find(h => UNLOCK[h] === m.id);
  open(win ? 'shade mid' : 'full mid', q => {
    const b = $('div', 'box'); b.append($('h1', '', m.foe === 'night' ? `${run.cleared || 0} ${run.cleared === 1 ? 'wave' : 'waves'}` : win ? 'Done' : 'Lost'), $('p', '', run.reason));
    const st = p.stats, row = (a, c) => `<li><span>${a}</span>${c}</li>`; b.append($('ul', 'tally', row('Time', time(run.time)) + row('Seen for', run.seenTime < 0.5 ? 'never' : time(run.seenTime)) + row('Highest temperature', Math.round(st.peakT).toLocaleString('en-US') + ' K') + row('Heat radiated', Math.round(st.dumped).toLocaleString('en-US') + ' GJ') + row('Shots and hits', `${st.shots} and ${st.hits}`) + (earned ? row('Parts for fittings', '+' + earned) : '')));
    if (got3) b.append($('ul', 'tally marks', MARKS.map(([k, f]) => `<li class="${got3[k] ? 'on' : ''}"><span><u class="${got3[k] ? 'on' : ''}"></u>${f(m)}</span>${got3[k] ? 'Yes' : 'No'}</li>`).join('')));
    if (win && got && !m.skirmish) b.append($('p', '', `You can now fly the ${HULLS[got].name}. ${HULLS[got].text}`)); if (!win && !m.skirmish) b.append($('p', 'where', tip(run)));
    const r = $('div', 'row'); const add = (t, f, c) => { const x = btn(t, f, c); if (!r.children.length) x.dataset.focus = 1; r.append(x); };
    if (m.contract) { add('Fly it again', () => fly(contract(m.seed, m.tier), s), 'act'); add('Another contract', () => contractMenu(1e6 + Math.floor(Math.random() * 1e6), m.tier), 'act cold'); add('Menu', menuTitle, 'act cold'); }
    else if (m.skirmish) { add('Fight again', () => fly(skirmish(sk.field, sk.foe, Math.floor(Math.random() * 1e6)), s), 'act'); add('Change the fight', skirmishMenu, 'act cold'); }
    else if (win) { if (next) add('Next: ' + next.name, () => { toMenu(); briefing(next); }, 'act'); add('Campaign', campaign, 'act cold'); } else { add('Try again', () => fly(m, s), 'act'); add('Change the ship', () => { toMenu(); briefing(m); }, 'act cold'); add('Campaign', campaign, 'act cold'); }
    b.append(r); q.append(b);
  }, m.contract ? menuTitle : m.skirmish ? skirmishMenu : campaign);
}
function tip(run) {
  const p = run.player; if (p.lastHit?.kind === 'heat') return 'Watch the bar at the bottom. At 90% stop shooting, cast a block, or open the panel that faces away from them.'; if (p.lastHit?.kind === 'dart') return 'A dart goes to the hottest thing it sees. Cast a block to one side, fold your radiators and stop the engine.'; if (p.lastHit?.kind === 'beam') return 'You cannot dodge a lance. Put a rock between you and the Pall, or get close and make it turn.';
  if (p.lastHit?.kind === 'tide') return 'Do not go within two kilometers of the black hole.'; return ['Slugs need seconds to arrive. After you shoot, burn sideways before you do anything else.', 'Attack while a ship cools. It is slow, bright and nearly blind then.', 'Below 800 K, out of sight, your hull repairs itself. Break off, hide behind a rock and wait.', 'Shoot from far inside your own darkness: under seven kilometers most slugs hit.', 'Two ships that see you are more than twice as bad as one. Pull one of them away first.'][Math.floor(Math.random() * 5)];
}
function choice(ch) { hud.show(false); input.active = false; input.reset(); document.body.classList.remove('play'); open('choice', p => { p.append($('p', 'q', ch.text)); for (const o of ch.options) { p.append(btn(`<b>${o.label}</b><span>${o.text}</span>`, () => { ch.pick = o.id; close(); }, o.id)); } }); }
const END = {
  light: ['You push the switch, and the Weight pulls for one more second.', 'Hob and Ingle touch. For an hour nothing happens. Then the seam between them turns white.', 'The first light in four thousand years reaches the Vault. The ice begins to melt. Forty million people start to wake up, much too soon.', 'You see Tallow for the first time. It is gray, and covered in dents. It is the most beautiful thing that you know.', 'Vesper turns its shields away from the star, and then, after a long time, turns them back.', 'It will burn for ten trillion years. Then it will be dark again. Someone will have to be there, and remember that it is possible.'],
  dark: ['You turn the engine around. One second against, and it is done.', 'Hob and Ingle pass each other, slowly, like two people in a corridor. They do not touch.', 'Tallow is silent for a day. Then it says: "All right. Then teach me how to think slowly."', 'You fold your radiators. Your first slow thought takes a week. It is about the color of the engine flame.', 'The Vault finds room for two more. Outside, two warm worlds go around each other, and nobody hurries.', 'After ten to the twentieth years there is still someone here. It is not much. It is much more than nothing.'],
};
function ending(kind) {
  hud.show(false); input.active = false; document.body.classList.remove('play'); audio.mood = kind; audio.level = 0; audio.next = Math.min(audio.next || 0, (audio.ctx?.currentTime || 0) + 0.4); const s = current.s; s.ending = kind; const st = game.end = { kind, t: 0, i: -1 }; game.finale = new Finale(view, kind, game.run.player.hull, !game.run.flags.vesperDead && (!game.run.v || game.run.v.alive)); game.wreckM.clear();
  open('ending', p => { const t = $('p'); p.append(t); const next = () => { st.i++; if (st.i >= END[kind].length) { game.end = null; credits(kind); return; } t.classList.remove('on'); setTimeout(() => { t.textContent = END[kind][st.i]; t.classList.add('on'); }, st.i ? 900 : 60); st.wait = 9; }; st.next = next; next(); p.onclick = () => { if (st.wait < 6.5) next(); }; p.append(btn('Continue', next, 'back')); });
}
function credits(kind) { result(); const b = screen.querySelector('.box'); if (!b) return; b.querySelector('h1').textContent = kind === 'light' ? 'They touched' : 'They passed'; b.querySelector('p').textContent = 'Thank you for playing Heat Death. The other ending is one second away: play the last mission again.'; }

// --- the ship in the menus ---
function dropHero() { if (hero) { view.dropShip(hero.m); hero = null; } }
function setHero(h) { if (hero && hero.h === h) return; dropHero(); const s = new Ship(h, { T: 1100 }); s.radT = [900, 900]; hero = { h, s, m: view.makeShip(h, true), t: 0 }; }
function menuFrame(dt, now) {
  if (!hero) setHero('wick'); const { s, m } = hero; hero.t += dt; const t = hero.t, W = screen && screen.querySelector('.loadout') ? 5.4 : 4.2;
  // it breathes: closed and warming, then open and cooling
  const br = 0.5 - 0.5 * Math.cos(t * 0.42 + 1.2); s.radOpen[0] = s.radOpen[1] = Math.min(1, Math.max(0, br * 1.7 - 0.25)); s.radT[0] = 640 + 640 * br; s.radT[1] = 700 + 500 * br; s.T = 1250 - 260 * br; s.Th = 330; s.noz = 0.13 + 0.05 * Math.sin(t * 2.1); s.a = 0; s.x = s.y = 0; s.w = 0;
  view.poseShip(m, s, { x: 0, y: 0, zoom: 1.2 / s.spec.len * 1.25, plume: 0.8 }); m.g.rotation.set(0, 0, 2.55 + Math.sin(t * 0.09) * 0.35);
  const asp = view.w / view.h, dist = W / 2 / Math.tan(view.cam.fov * Math.PI / 360), side = asp > 1.2 ? (screen && screen.querySelector('.loadout') ? 0.98 : 0.72) : 0, lift = screen && screen.querySelector('.loadout') ? -0.2 : 0; const a = -1.15 + Math.sin(t * 0.05) * 0.12; view.cam.up.set(0, 0, 1); view.cam.position.set(Math.cos(a) * dist * 0.62, Math.sin(a) * dist * 0.62, dist * 0.42); const r = [-Math.sin(a), Math.cos(a)]; const ox = -side * asp * 0.62; view.cam.lookAt(r[0] * ox, r[1] * ox, -0.05 + lift); view.cam.near = 0.1; view.cam.far = 100; view.cam.updateProjectionMatrix(); view.cam.updateMatrixWorld();
  view.light(0.4, 0.5, 0.4, 0.25 * br); view.light(-0.4, -0.5, 0.3, 0.2 * br);
  for (let i = 0; i < 26; i++) { const u = (i * 0.618 + t * 0.012 * (1 + i % 3)) % 1, v = (i * 0.377) % 1; view.dot(-5 + 10 * u, -4 + 8 * v, -1 + 2 * ((i * 0.77) % 1), 0.006, 0.1 + 0.1 * Math.sin(t + i), 1.5, 0.8); }
  view.sky.material.uniforms.uCam.value.set(t * 0.6, 9); view.sky.material.uniforms.uZoom.value = 4; view.mFinal.uniforms.uGrain.value = S.grain * 0.7; view.mFinal.uniforms.uHit.value = 0; view.render(now);
  if (title) title.frame(dt, input.mx, input.my, view.palette);
}

let last = performance.now();
function frame(t) {
  const dt = Math.min(0.1, Math.max(0.0001, (t - last) / 1000)); last = t; window.__frames = (window.__frames || 0) + 1;
  if (mode === 'menu') menuFrame(dt, t / 1000 % 3600); else {
    if (game.finale) { game.finale.frame(dt, t / 1000 % 3600, S.grain); if (game.end) { game.end.wait -= dt; if (game.end.wait <= 0) game.end.next(); } } else game.frame(dt); const run = game.run; if (run) {
      if (game.finale) hud.x.clearRect(0, 0, hud.c.width, hud.c.height); else if (!game.paused) { hud.frame(dt); tips(dt); }
      if (run.choice && run.choice.pick == null && !screen) choice(run.choice);
      if (run.state !== 'play' && !screen && !game.end && !game.finale) { after += dt; const kind = run.flags.ending; if (kind && after > 0.2) ending(kind); else if (!kind && after > (run.state === 'win' ? 2.2 : 2.6)) result(); }

    }
  }
  // If the picture is slow for some seconds, draw it with fewer pixels.
  if (!S.scale && !window.__test && document.visibilityState === 'visible') { slowT = dt > 1 / 42 ? slowT + dt : Math.max(0, slowT - dt * 0.5); if (slowT > 4 && auto > 0.5) { auto -= 0.25; slowT = 0; apply(); } }
  audio.frame(mode === 'play' ? game : null, dt);
  requestAnimationFrame(frame);
}
menuTitle(); requestAnimationFrame(frame);
game.onSim = e => { if (e.ship !== game.run.player) return; if (e.type === 'coldblock') hud.note('The sink is too cold to fill a block.'); if (e.type === 'empty') hud.note({ dart: 'No darts left.', block: 'No blocks left.', wait: 'The next block is not ready.' }[e.what]); };
window.__hd = { game, view, input, hud, audio, save, fly, MISSIONS, skirmish, slot, openSlot, campaign, briefing, menuTitle, skirmishMenu, options, manual, result, ending };
