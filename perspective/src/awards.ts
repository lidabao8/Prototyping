import type { Save } from './save';
import { CHAPTER } from './render/palette';

export interface Award { id: string; name: string; text: string; /** How far: got, and of how many. */ far(s: Save): [number, number] }
const count = (s: Save, bit: number, from = 0, to = 999) => Object.entries(s.best).filter(([i, b]) => +i >= from && +i < to && b.bits & bit).length;
const chapter = (c: number) => (s: Save): [number, number] => [count(s, 1, c * CHAPTER, (c + 1) * CHAPTER), CHAPTER];
export const AWARDS: Award[] = [
  { id: 'first', name: 'First step', text: 'Cross a gap that is not closed.', far: s => [s.stats.crossings, 1] },
  { id: 'steady', name: 'Steady hand', text: 'Finish 10 levels without a fall.', far: s => [count(s, 2), 10] },
  { id: 'quick', name: 'Ahead of the clock', text: 'Finish 10 levels within the time.', far: s => [count(s, 4), 10] },
  { id: 'day', name: 'The day', text: 'Finish levels 1 to 15.', far: chapter(0) },
  { id: 'night', name: 'The night', text: 'Finish levels 16 to 30.', far: chapter(1) },
  { id: 'dream', name: 'The dream', text: 'Finish levels 31 to 45.', far: chapter(2) },
  { id: 'fall', name: 'A long way down', text: 'Fall 25 times.', far: s => [s.stats.falls, 25] },
  { id: 'roll', name: 'Rolling stone', text: 'Roll 5000 tiles.', far: s => [Math.floor(s.stats.rolled), 5000] },
  { id: 'cross', name: 'Bridge builder', text: 'Make 500 crossings.', far: s => [s.stats.crossings, 500] },
  { id: 'streak', name: 'Every morning', text: 'Finish the daily puzzle 3 days in a row.', far: s => [s.daily.longest, 3] },
  { id: 'extra', name: 'Far from the path', text: 'Finish 10 extra puzzles.', far: s => [s.stats.extra, 10] },
  { id: 'perfect', name: 'Nothing left', text: 'Take every star of the first 15 levels.', far: s => [Object.entries(s.best).filter(([i]) => +i < CHAPTER).reduce((n, [, b]) => n + b.stars, 0), CHAPTER * 3] },
];
