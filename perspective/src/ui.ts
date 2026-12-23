import type { LevelDef } from './logic/types';
import { SKINS } from './render/marble';
import { CHAPTER, hourOf } from './render/palette';
import { AWARDS } from './awards';
import { clock, day, type Save, type Settings } from './save';

interface Actions { play(i: number): void; begin(): void; restart(): void; next(): void; puzzle(daily: boolean): void; show(): void; photo(): void; snap(): void; leave(): void; wear(n: number): void; change(): void; click(): void }
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const star = (on: boolean) => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}" aria-hidden="true"><path d="M12 1.8 15 9l7.6.6-5.8 5 1.8 7.5L12 18l-6.6 4.1 1.8-7.5-5.8-5L9 9z"/></svg>`;
const SHEETS = ['menu', 'levels', 'marbles', 'settings', 'controls', 'awards', 'finale'];
/** What each part of a level does, and the level where it first appears. */
const PARTS: [string, string, string][] = [
  ['Light', 'Find all of them. Then the gate opens.', '#ffd98a'], ['Turning bridge', 'Its brass studs mean that you can turn it.', '#efb73e'], ['Gold disc', 'Opens a blue wall, or raises a terrace.', '#d8a544'],
  ['Spring', 'Throws the marble where the arrow points.', '#1f55b5'], ['Loose stones', 'Get on one, and find the view that makes them whole.', '#d9d4cc'], ['Ferry', 'Never stands still.', '#c9d4e6'],
  ['Clay', 'Falls soon after you touch it.', '#d9906a'], ['Ice', 'Almost no grip.', '#a9dcf2'], ['Glass', 'Solid only from one side.', '#8fd0ff'],
  ['Running floor', 'Carries you along its arrows, and over the edge.', '#4a78cc'], ['Posts', 'Throw the marble back.', '#ff7d63'], ['Tunnel', 'In at one ring, out at the other.', '#31407c'],
  ['Cloud bridge', 'Solid only while the view is at the right height.', '#ffffff'], ['Mill', 'Brass teeth mean that it turns by itself.', '#c08a22'], ['Colors', 'A switch changes which color is there.', 'linear-gradient(90deg, #35c9b4 50%, #ff7d63 50%)'],
  ['Numbered lights', 'Count the beads. Take them in that order.', '#ffc766'], ['Paper', 'Holds one visit, then it is gone.', '#fff4d8'], ['Beam', 'Comes and goes. It flickers before it goes.', '#c9a4ff'], ['Geared bridges', 'Turn one, and the other turns too.', '#e0715c'],
  ['Weights', 'Brass bands join a terrace to what its weight moves.', '#f0c05a'],
];

export class Interface {
  private timer = 0; private def: LevelDef | null = null; private second = -1;
  private halves = [...document.querySelectorAll<HTMLElement>('#title h1 span')];
  private back: string | null = null;

  constructor(private readonly levels: LevelDef[], private readonly save: Save, private readonly act: Actions) {
    document.querySelectorAll<HTMLElement>('.windows').forEach((box, c) => box.append(...levels.slice(c * CHAPTER, (c + 1) * CHAPTER).map((l, k) => {
      const i = c * CHAPTER + k, h = hourOf(i), b = make('button');
      const css = (x: typeof h.top) => `#${x.getHexString()}`;
      b.style.setProperty('--sky', `linear-gradient(${css(h.top)}, ${css(h.horizon)} 58%, ${css(h.lit)} 60%, ${css(h.shade)})`);
      b.innerHTML = '<i></i><b></b><span></span><small></small>';
      b.querySelector('b')!.textContent = String(i + 1); b.querySelector('span')!.textContent = l.name;
      b.onclick = () => { this.close(true); act.play(i); };
      return b;
    })));
    $('#skins').append(...SKINS.map((s, i) => {
      const b = make('button'), ball = make('i');
      ball.style.background = `radial-gradient(circle at 34% 28%, #fff 0 5%, transparent 16%), ${s.kind === 2 ? `repeating-conic-gradient(${s.colors[0]} 0 25%, ${s.colors[2]} 0 50%) 0 0 / 34px 34px` : s.kind === 1 ? `repeating-linear-gradient(12deg, ${s.colors.join(', ')}, ${s.colors[0]} 30px)` : s.kind >= 3 ? `radial-gradient(circle at 66% 60%, ${s.colors[2]} 0 6%, transparent 10%), radial-gradient(circle at 30% 70%, ${s.colors[2]} 0 4%, transparent 8%), linear-gradient(140deg, ${s.colors[1]}, ${s.colors[0]})` : `repeating-conic-gradient(from 20deg at 60% 38%, ${s.colors[0]} 0 14%, ${s.colors[1]} 17% 24%, ${s.colors[2]} 27% 31%, ${s.colors[0]} 34%)`}`;
      b.append(ball, make('span', s.name), make('small'));
      b.onclick = () => { if (this.save.stars < s.stars) return; act.wear(i); this.skins(); };
      return b;
    }));
    $('#parts').append(...PARTS.map(([name, text, color]) => { const d = make('div'), i = make('i'); i.style.background = color; d.append(i, make('dt', name), make('dd', text)); return d; }));
    this.form();
    $('#begin').onclick = () => act.begin();
    for (const b of document.querySelectorAll<HTMLElement>('[data-open]')) b.addEventListener('click', () => this.open(b.dataset.open!));
    for (const b of document.querySelectorAll<HTMLElement>('[data-close]')) b.addEventListener('click', () => this.close());
    document.addEventListener('click', e => { if ((e.target as HTMLElement).closest?.('button')) act.click(); });
    $('#restart').onclick = () => act.restart(); $('#again').onclick = () => act.restart(); $('#next').onclick = () => act.next();
    $('#help').onclick = () => this.help(); $('#show').onclick = () => { this.hush(); act.show(); };
    for (const b of document.querySelectorAll<HTMLElement>('[data-puzzle]')) b.onclick = () => { this.close(true); act.puzzle(b.dataset.puzzle === 'daily'); };
    $('#photo').onclick = () => { this.close(true); act.photo(); }; $('#snap').onclick = () => act.snap(); $('#leave').onclick = () => act.leave();
    $('#dawn').onclick = () => { this.close(true); act.play(0); };
    $('#full').onclick = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.().catch(() => { /* not allowed here */ }); };
    if (!document.fullscreenEnabled) $('#full').hidden = true;
    addEventListener('keydown', e => { if (e.key === 'Tab') this.trap(e); });
  }

  // ------------------------------------------------------------- sheets

  private get sheet() { return SHEETS.find(s => !$(`#${s}`).hidden) ?? null; }
  /** Anything that stops the game while it is open. */
  get modal() { return !!this.sheet; }
  get card() { return !$('#result').hidden; }
  open(id: string) {
    const was = this.sheet; if (was) $(`#${was}`).hidden = true;
    this.back = was === 'menu' && id !== 'menu' ? 'menu' : null;
    this.totals(); if (id === 'levels') this.windows(); if (id === 'marbles') this.skins(); if (id === 'awards') this.awards();
    const e = $(`#${id}`); e.hidden = false; e.scrollTop = 0; e.querySelector<HTMLElement>('.head button, button')?.focus({ preventScroll: true });
  }
  /** Back to the menu, if the sheet was opened from there. `all` closes everything. */
  close(all = false) {
    const s = this.sheet; if (!s) return;
    $(`#${s}`).hidden = true;
    if (!all && this.back) { const b = this.back; this.back = null; this.open(b); } else { this.back = null; if (this.card) $('#next').focus(); }
  }
  /** The Escape key. */
  escape() { if (this.sheet === 'finale') return; if (this.sheet) this.close(); else if (document.body.dataset.screen === 'play' && !this.card) this.open('menu'); }
  /** Moves the focus for a gamepad, and presses what has it. */
  step(d: number) { const l = this.reachable(), i = l.indexOf(document.activeElement as HTMLElement); l[(i + d + l.length) % l.length]?.focus(); }
  press() { const e = document.activeElement as HTMLElement | null; if (e && this.reachable().includes(e)) e.click(); }
  private reachable() { const root = this.sheet ? `#${this.sheet}` : this.card ? '#result' : document.body.dataset.screen === 'title' ? '#title' : '#bar'; return [...document.querySelectorAll<HTMLElement>(`${root} :is(button, input, select)`)].filter(e => e.offsetParent && !(e as HTMLButtonElement).disabled); }
  private trap(e: KeyboardEvent) {
    if (!this.sheet) return;
    const l = this.reachable(), i = l.indexOf(document.activeElement as HTMLElement);
    if (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1)) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0]?.focus(); }
  }
  private totals() { for (const e of document.querySelectorAll<HTMLElement>('.total')) e.innerHTML = `${star(true)} ${this.save.stars} of ${this.levels.length * 3}`; }
  private windows() {
    [...document.querySelectorAll('.windows button')].forEach((b, i) => {
      const r = this.save.best[i], n = r?.stars ?? 0;
      b.classList.toggle('done', !!r);
      b.querySelector('small')!.innerHTML = r ? `${[0, 1, 2].map(k => star(!!(r.bits & (1 << k)))).join('')}${r.time ? ` ${clock(r.time)}` : ''}` : '';
      b.setAttribute('aria-label', `Level ${i + 1}, ${this.levels[i].name}${r ? `, ${n} of 3 stars` : ''}`);
    });
  }
  private skins() {
    [...$('#skins').children].forEach((e, i) => {
      const b = e as HTMLButtonElement, s = SKINS[i], open = this.save.stars >= s.stars;
      b.disabled = !open; b.setAttribute('aria-pressed', String(this.save.marble === i));
      b.querySelector('small')!.innerHTML = open ? (this.save.marble === i ? 'In use' : 'Use') : `${star(true)} ${s.stars}`;
    });
  }
  private awards() {
    $('#honors').replaceChildren(...AWARDS.map(a => {
      const got = this.save.awards.includes(a.id), [n, of] = a.far(this.save), d = make('div', '', got ? 'got' : ''), p = make('progress'); p.max = of; p.value = Math.min(n, of);
      d.append(make('strong', a.name), make('span', a.text)); if (got) d.append(make('small', 'Done')); else d.append(p, make('small', `${Math.min(n, of)} of ${of}`)); return d;
    }));
    const s = this.save.stats, h = Math.floor(s.seconds / 3600), m = Math.floor(s.seconds / 60) % 60;
    $('#numbers').replaceChildren(...([['Time played', h ? `${h} h ${m} min` : `${m} min`], ['Tiles rolled', Math.floor(s.rolled).toLocaleString('en-US')], ['Crossings', s.crossings.toLocaleString('en-US')], ['Falls', s.falls.toLocaleString('en-US')], ['Extra puzzles', String(s.extra)], ['Days in a row', String([day(), day(-1)].includes(this.save.daily.last) ? this.save.daily.streak : 0)]] as const).map(([k, v]) => { const d = make('div'); d.append(make('dt', k), make('dd', v)); return d; }));
  }
  /** A short note at the top, for an award. */
  toast(name: string, text: string) {
    const e = make('p', '', 'toast'); e.append(make('strong', name), make('span', text)); e.setAttribute('role', 'status'); $('#toasts').append(e); setTimeout(() => e.remove(), 6000);
  }
  private form() {
    const f = $('#settings form'), s = this.save.settings, set = <K extends keyof Settings>(k: K, v: Settings[K]) => { s[k] = v; this.save.keep(); this.act.change(); };
    const row = (name: string, note: string, input: HTMLElement) => { const l = make('label'), t = make('span', name); if (note) t.append(make('small', note)); l.append(t, input); f.append(l); };
    const slide = (k: 'music' | 'effects' | 'speed', name: string, min: number, max: number) => { const i = make('input'); i.type = 'range'; i.min = String(min); i.max = String(max); i.step = '0.05'; i.value = String(s[k]); i.oninput = () => set(k, +i.value); row(name, '', i); };
    const tick = (k: 'invert' | 'clock' | 'ghost' | 'gentle' | 'calm' | 'shake', name: string, note = '') => { const i = make('input'); i.type = 'checkbox'; i.checked = s[k]; i.onchange = () => set(k, i.checked); row(name, note, i); };
    slide('music', 'Music', 0, 1); slide('effects', 'Sounds', 0, 1); slide('speed', 'Speed of the view', 0.3, 2);
    tick('invert', 'Turn the view up and down the other way');
    tick('gentle', 'Keep lights after a fall', 'Without this, a fall starts the level again.');
    tick('clock', 'Show the time'); tick('ghost', 'Show your best run', 'A pale marble rolls as you did in your best time.');
    tick('calm', 'Less motion', 'No opening flight, and a still title.');
    if ('vibrate' in navigator) tick('shake', 'Vibration');
    const p = make('select'); for (const [v, t] of [['auto', 'Automatic'], ['high', 'High'], ['low', 'Low']]) { const o = make('option', t); o.value = v; p.append(o); }
    p.value = s.picture; p.onchange = () => set('picture', p.value as Settings['picture']); row('Picture quality', '', p);
    f.onsubmit = e => e.preventDefault();
  }

  // ------------------------------------------------------------- play

  showTitle() { document.body.dataset.screen = 'title'; }
  /** The two halves of the name slide apart unless the view behind them is the right one. */
  tilt(k: number) { this.halves.forEach((h, i) => { h.style.transform = `translateX(${(i ? 1 : -1) * k * 0.42}em)`; }); }
  playing(def: LevelDef) {
    this.def = def; document.body.dataset.screen = 'play'; $('#result').hidden = true;
    $('#name').textContent = def.name; this.second = -1;
    this.say(def.hint, 11);
  }
  /** Lights found so far, under the name of the level. */
  lights(got: number, of: number) {
    const e = $('#lights'); e.hidden = !of; e.setAttribute('aria-label', `${got} of ${of} lights`);
    e.replaceChildren(...Array.from({ length: of }, (_, i) => { const s = document.createElement('i'); if (i < got) s.className = 'on'; return s; }));
  }
  time(t: number, par: number) {
    const e = $('#clock'); e.hidden = !this.save.settings.clock;
    if (Math.floor(t) === this.second) return;
    this.second = Math.floor(t); e.textContent = `${clock(t)} / ${clock(par)}`; e.classList.toggle('late', t > par);
  }
  say(text: string, seconds = 5, show = false) {
    const e = $('#hint'); e.firstElementChild!.textContent = matchMedia('(pointer: coarse)').matches ? text.replace('W A S D', 'the stick') : text; e.classList.add('show'); $('#show').hidden = !show;
    clearTimeout(this.timer); this.timer = window.setTimeout(() => this.hush(), seconds * 1000);
  }
  private hush() { $('#hint').classList.remove('show'); }
  help() { if (this.def) this.say(this.def.help, 16, true); }
  address(s: string) { try { history.replaceState(null, '', `#${s}`); } catch { /* sandboxed */ } }
  /** The card at the end of a level. `ding` is called as each star appears. */
  result(i: number, r: { time: number; falls: number; par: number; bits: number; record: boolean }, skin: number, ding: (n: number) => void, streak = 0) {
    const name = i < 0 ? this.def!.name : this.levels[i].name;
    this.hush(); const e = $('#result'), last = i === this.levels.length - 1;
    e.querySelector('h2')!.textContent = name;
    const note = streak ? (streak > 1 ? `${streak} days in a row. A new puzzle comes tomorrow.` : 'A new puzzle comes tomorrow.') : i === CHAPTER - 1 ? 'The day is complete. The night begins.' : i === CHAPTER * 2 - 1 ? 'The night is over. Now the dream begins.' : '';
    $('#chapter').hidden = !note; $('#chapter').textContent = note;
    const rows: [string, string][] = [['Finished', ''], [r.falls ? `${r.falls} ${r.falls === 1 ? 'fall' : 'falls'}` : 'No falls', ''], [clock(r.time), r.record ? `New best time. Star: ${clock(r.par)}` : `Star: ${clock(r.par)}`]];
    const list = rows.map(([a, b], k) => { const li = make('li'), on = !!(r.bits & (1 << k)); li.innerHTML = star(false); li.append(make('span', a), make('small', b)); if (on) setTimeout(() => { if (!e.hidden) { li.querySelector('svg')!.classList.add('on'); ding(k); } }, 350 + k * 260); return li; });
    $('#stars').replaceChildren(...list);
    const n = $('#news'); n.hidden = skin < 0;
    if (skin >= 0) { const b = make('button', 'Use it'); b.onclick = () => { this.act.wear(skin); n.replaceChildren(`You now roll the ${SKINS[skin].name} marble.`); $('#next').focus(); }; n.replaceChildren(`New marble: ${SKINS[skin].name}. `, b); }
    $('#next').textContent = i < 0 ? 'Another puzzle' : last ? 'Finish' : 'Next level';
    e.hidden = false; if (!this.modal) $('#next').focus({ preventScroll: true });
  }
  finale() { $('#result').hidden = true; this.open('finale'); }
  camera(on: boolean) { document.body.classList.toggle('photo', on); $('#camera').hidden = !on; if (on) $('#snap').focus({ preventScroll: true }); }
  async veil(swap: () => void) {
    const v = $('#veil'); v.classList.add('on');
    await new Promise(r => setTimeout(r, 750)); swap();
    await new Promise(r => setTimeout(r, 120)); v.classList.remove('on');
  }
}
