import type { LevelDef } from './logic/types';
import { hourAt } from './render/palette';

interface Actions { play(i: number): void; begin(): void; restart(): void; sound(): boolean }
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const KEY = 'perspective.done';

export class Interface {
  private readonly finished = new Set<number>();
  private timer = 0; private def: LevelDef | null = null;
  private halves = [...document.querySelectorAll<HTMLElement>('#title h1 span')];

  constructor(private readonly levels: LevelDef[], act: Actions) {
    try { for (const i of JSON.parse(localStorage.getItem(KEY) ?? '[]')) this.finished.add(i); } catch { /* storage is off */ }
    $('#windows').append(...levels.map((l, i) => {
      const h = hourAt(i / (levels.length - 1)), b = document.createElement('button');
      const css = (c: typeof h.top) => `#${c.getHexString()}`;
      b.style.setProperty('--sky', `linear-gradient(${css(h.top)}, ${css(h.horizon)} 58%, ${css(h.lit)} 60%, ${css(h.shade)})`);
      b.innerHTML = '<i></i><b></b><span></span>';
      b.querySelector('b')!.textContent = String(i + 1); b.querySelector('span')!.textContent = l.name;
      b.onclick = () => { this.close(); act.play(i); };
      return b;
    }));
    $('#begin').onclick = () => { document.body.dataset.screen = 'play'; act.begin(); };
    for (const b of document.querySelectorAll<HTMLElement>('[data-levels]')) b.onclick = () => this.openLevels();
    $('#restart').onclick = () => act.restart();
    $('#help').onclick = () => this.help();
    $('#sound').onclick = () => { const on = act.sound(); $('#sound').textContent = on ? 'Sound on' : 'Sound off'; $('#sound').setAttribute('aria-pressed', String(on)); };
    $('#close').onclick = () => this.close();
    $('#again').onclick = () => { $('#finale').hidden = true; act.play(0); };
    addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
  }
  get modal() { return !$('#levels').hidden || !$('#finale').hidden; }
  showTitle() { document.body.dataset.screen = 'title'; }
  /** The two halves of the name slide apart unless the view behind them is the right one. */
  tilt(k: number) { this.halves.forEach((h, i) => { h.style.transform = `translateX(${(i ? 1 : -1) * k * 0.42}em)`; }); }
  playing(def: LevelDef) {
    this.def = def; document.body.dataset.screen = 'play';
    $('#name').textContent = def.name;
    this.say(def.hint, 11);
  }
  /** Lights found so far, under the name of the level. */
  lights(got: number, of: number) {
    const e = $('#lights'); e.hidden = !of; e.setAttribute('aria-label', `${got} of ${of} lights`);
    e.replaceChildren(...Array.from({ length: of }, (_, i) => { const s = document.createElement('i'); if (i < got) s.className = 'on'; return s; }));
  }
  say(text: string, seconds = 5) {
    const e = $('#hint'); e.textContent = matchMedia('(pointer: coarse)').matches ? text.replace('W A S D', 'the stick') : text; e.classList.add('show');
    clearTimeout(this.timer); this.timer = window.setTimeout(() => e.classList.remove('show'), seconds * 1000);
  }
  help() { if (this.def) this.say(this.def.help, 14); }
  address(i: number) { try { history.replaceState(null, '', `#level-${i + 1}`); } catch { /* sandboxed */ } }
  done(i: number) {
    this.finished.add(i); $('#hint').classList.remove('show');
    try { localStorage.setItem(KEY, JSON.stringify([...this.finished])); } catch { /* storage is off */ }
  }
  openLevels() {
    [...$('#windows').children].forEach((b, i) => { b.classList.toggle('done', this.finished.has(i)); b.setAttribute('aria-label', `Level ${i + 1}, ${this.levels[i].name}${this.finished.has(i) ? ', finished' : ''}`); });
    $('#levels').hidden = false; $('#close').focus();
  }
  close() { $('#levels').hidden = true; }
  finale() { $('#finale').hidden = false; $('#again').focus(); }
  async veil(swap: () => void) {
    const v = $('#veil'); v.classList.add('on');
    await new Promise(r => setTimeout(r, 750)); swap();
    await new Promise(r => setTimeout(r, 120)); v.classList.remove('on');
  }
}
