/** What the game remembers in this browser. Works without storage too, but then only until the page closes. */
export interface Best { time: number; falls: number; stars: number; /** 1: finished. 2: without a fall. 4: within the time. They add up over several tries. */ bits: number }
export interface Settings { music: number; effects: number; speed: number; invert: boolean; clock: boolean; gentle: boolean; calm: boolean; picture: 'auto' | 'high' | 'low'; shake: boolean; ghost: boolean }
export interface Stats { falls: number; crossings: number; rolled: number; seconds: number; extra: number }
/** One marble's path: every tenth of a second, the number of the floor and the place on it in fiftieths. */
export type Track = number[];
const KEY = 'perspective.save', OLD = 'perspective.done';

export class Save {
  best: Record<number, Best> = {};
  marble = 0;
  settings: Settings = { music: 0.7, effects: 0.8, speed: 1, invert: false, clock: false, gentle: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, picture: 'auto', shake: true, ghost: true };
  stats: Stats = { falls: 0, crossings: 0, rolled: 0, seconds: 0, extra: 0 };
  daily = { last: '', streak: 0, longest: 0, time: 0 };
  awards: string[] = [];

  constructor() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
      if (s) { Object.assign(this.best, s.best); Object.assign(this.settings, s.settings); Object.assign(this.stats, s.stats); Object.assign(this.daily, s.daily); this.awards = s.awards ?? []; this.marble = s.marble ?? 0; }
    } catch { /* storage is off, or holds something else */ }
    // Levels finished before there were stars.
    try { for (const i of JSON.parse(localStorage.getItem(OLD) ?? '[]')) if (Number.isInteger(i)) this.best[i] ??= { time: 0, falls: 99, stars: 1, bits: 1 }; } catch { /* the same */ }
  }
  keep() { try { localStorage.setItem(KEY, JSON.stringify({ best: this.best, marble: this.marble, settings: this.settings, stats: this.stats, daily: this.daily, awards: this.awards })); } catch { /* storage is off */ } }
  track(level: number): Track | null { try { return JSON.parse(localStorage.getItem(`perspective.run.${level}`) ?? 'null'); } catch { return null; } }
  keepTrack(level: number, t: Track) { try { localStorage.setItem(`perspective.run.${level}`, JSON.stringify(t)); } catch { /* no room, or storage is off */ } }
  /** The daily puzzle is finished. Days in a row count. */
  today(time: number) {
    const d = this.daily, now = day(), before = day(-1);
    if (d.last !== now) { d.streak = d.last === before ? d.streak + 1 : 1; d.last = now; d.time = time; } else d.time = Math.min(d.time, time);
    d.longest = Math.max(d.longest, d.streak); this.keep();
  }
  get stars() { return Object.values(this.best).reduce((n, b) => n + b.stars, 0); }
  static count(bits: number) { return (bits & 1) + (bits >> 1 & 1) + (bits >> 2 & 1); }
  finish(level: number, time: number, falls: number, par: number): { bits: number; record: boolean; fresh: number } {
    const old = this.best[level] as Best | undefined, now = 1 | (falls ? 0 : 2) | (time <= par ? 4 : 0), bits = now | (old?.bits ?? 0);
    const record = !old || !old.time || time < old.time, stars = Save.count(bits);
    this.best[level] = { time: record ? time : old!.time, falls: Math.min(falls, old?.falls ?? 99), stars, bits };
    this.keep();
    return { bits: now, record: record && !!old?.time, fresh: stars - (old?.stars ?? 0) };
  }
}
/** A date in the time zone of the player. */
export const day = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
