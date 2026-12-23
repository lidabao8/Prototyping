/**
 * Finds layouts. A level is given as a list of parts; this moves them about at random and keeps
 * what makes the shortest solution long and every part necessary. The result still goes through
 * solve.ts (finer views) and play.ts (real physics). Usage: tsx scripts/design.ts <level> <seconds> <seed>
 */
import { appendFileSync } from 'node:fs';
import type { BodyDef, LevelDef, Side } from '../src/logic/types';
import { play } from './bot';
import { solve, type Without } from './solver';

type Kind = 'tower' | 'long' | 'small' | 'ice' | 'crumble' | 'rotor' | 'stones' | 'wheel' | 'ferry' | 'tide' | 'glass' | 'glassrotor' | 'ramp' | 'heavy' | 'gated' | 'sunk' | 'mist' | 'red' | 'blue' | 'sinker' | 'riser' | 'belt' | 'field' | 'mill' | 'paper' | 'blink' | 'gear';
interface Part { id: string; kind: Kind; light?: boolean; disc?: string; opens?: string; spring?: string; /** Has a switch for the colours. */ flip?: boolean; /** Two parts with the same name here are joined. */ tunnel?: string }
interface Plan { target: number; parts: Part[]; goal: string; ordered?: boolean }
const P = (id: string, kind: Kind, more: Partial<Part> = {}): Part => ({ id, kind, ...more });
/** `a` is always the start. */
export const PLANS: Record<number, Plan> = {
  2: { target: 4, goal: 'd', parts: [P('a', 'tower'), P('b', 'tower', { light: true }), P('c', 'long'), P('d', 'tower')] },
  3: { target: 4, goal: 'd', parts: [P('a', 'tower'), P('r', 'rotor'), P('c', 'small', { light: true }), P('d', 'tower')] },
  4: { target: 5, goal: 'd', parts: [P('a', 'tower'), P('b', 'ramp', { disc: 'p' }), P('c', 'long', { light: true }), P('d', 'gated', { opens: 'p' })] },
  5: { target: 5, goal: 'd', parts: [P('a', 'tower'), P('b', 'tower', { spring: 'c' }), P('c', 'long', { light: true }), P('e', 'small', { light: true }), P('d', 'tower')] },
  6: { target: 6, goal: 'd', parts: [P('a', 'tower'), P('g', 'stones'), P('b', 'tower', { light: true }), P('h', 'stones'), P('d', 'long')] },
  7: { target: 6, goal: 'd', parts: [P('a', 'tower'), P('f', 'ferry'), P('b', 'small', { light: true }), P('c', 'tower', { spring: 'd' }), P('d', 'long')] },
  8: { target: 7, goal: 'd', parts: [P('a', 'tower'), P('k', 'crumble'), P('b', 'small', { light: true }), P('i', 'ice'), P('c', 'tower', { light: true }), P('d', 'tower')] },
  9: { target: 7, goal: 'd', parts: [P('a', 'tower'), P('m', 'glass'), P('b', 'tower', { light: true }), P('n', 'glass'), P('c', 'small', { disc: 'p' }), P('d', 'sunk', { opens: 'p' })] },
  10: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('q', 'glassrotor'), P('b', 'tower', { light: true }), P('k', 'crumble'), P('c', 'small', { spring: 'e' }), P('e', 'long', { light: true }), P('d', 'tower')] },
  11: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('t', 'tide'), P('i', 'ice', { light: true }), P('m', 'glass'), P('b', 'small', { disc: 'p' }), P('d', 'gated', { opens: 'p' }), P('c', 'tower', { light: true })] },
  12: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('v', 'heavy'), P('b', 'small', { light: true }), P('f', 'ferry'), P('c', 'tower', { disc: 'p' }), P('e', 'sunk', { opens: 'p', light: true }), P('d', 'tower')] },
  13: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('w', 'rotor'), P('b', 'small', { spring: 'c' }), P('c', 'long', { light: true }), P('g', 'stones'), P('e', 'tower', { disc: 'p' }), P('d', 'sunk', { opens: 'p' })] },
  14: { target: 10, goal: 'd', parts: [P('a', 'tower'), P('m', 'glass'), P('g', 'stones'), P('b', 'small', { light: true }), P('t', 'tide'), P('c', 'tower', { spring: 'i' }), P('i', 'ice', { light: true }), P('d', 'tower')] },
  15: { target: 12, goal: 'd', parts: [P('a', 'tower'), P('r', 'rotor'), P('b', 'small', { light: true }), P('k', 'crumble'), P('c', 'tower', { disc: 'p' }), P('m', 'glass'), P('e', 'sunk', { opens: 'p', spring: 'h' }), P('h', 'long', { light: true }), P('f', 'ferry'), P('d', 'tower')] },
  16: { target: 7, goal: 'd', parts: [P('a', 'tower'), P('k', 'belt'), P('f', 'field', { light: true }), P('b', 'small', { light: true }), P('d', 'tower')] },
  17: { target: 7, goal: 'd', parts: [P('a', 'tower'), P('b', 'tower', { tunnel: 't' }), P('c', 'long', { light: true, tunnel: 't' }), P('f', 'field'), P('e', 'small', { light: true }), P('d', 'tower')] },
  18: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('m', 'mist'), P('b', 'small', { light: true }), P('n', 'mist'), P('c', 'tower', { light: true }), P('k', 'belt'), P('d', 'tower')] },
  19: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('w', 'mill'), P('b', 'small', { light: true }), P('k', 'belt'), P('c', 'tower', { light: true }), P('d', 'tower')] },
  20: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('s', 'tower', { flip: true }), P('r', 'red'), P('b', 'small', { light: true }), P('u', 'blue'), P('c', 'tower', { light: true }), P('d', 'tower')] },
  21: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('e', 'sinker'), P('b', 'small', { light: true }), P('m', 'glass'), P('c', 'tower', { light: true }), P('h', 'long', { light: true }), P('d', 'tower')] },
  22: { target: 6, goal: 'd', parts: [P('a', 'tower'), P('c', 'small', { light: true }), P('r', 'riser', { opens: 'c' }), P('b', 'tower', { light: true }), P('f', 'field'), P('d', 'tower')] },
  23: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('m', 'mist'), P('i', 'ice', { light: true }), P('b', 'tower', { tunnel: 't' }), P('c', 'long', { tunnel: 't', light: true }), P('g', 'stones'), P('d', 'tower')] },
  24: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('w', 'mill'), P('s', 'tower', { flip: true }), P('r', 'red'), P('b', 'small', { light: true }), P('c', 'tower', { disc: 'p' }), P('d', 'gated', { opens: 'p' })] },
  25: { target: 7, goal: 'd', parts: [P('a', 'tower'), P('m', 'glass'), P('c', 'small', { light: true }), P('r', 'riser', { opens: 'c' }), P('k', 'belt'), P('b', 'tower', { light: true }), P('d', 'tower')] },
  26: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('e', 'sinker'), P('b', 'tower', { tunnel: 't' }), P('c', 'long', { tunnel: 't', light: true }), P('k', 'crumble'), P('h', 'small', { light: true }), P('d', 'tower')] },
  27: { target: 10, goal: 'd', parts: [P('a', 'tower'), P('s', 'tower', { flip: true }), P('r', 'red'), P('m', 'mist'), P('b', 'small', { light: true }), P('u', 'blue'), P('c', 'tower', { disc: 'p' }), P('d', 'sunk', { opens: 'p' })] },
  28: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('w', 'mill'), P('g', 'stones'), P('b', 'tower', { tunnel: 't' }), P('c', 'long', { tunnel: 't', light: true }), P('e', 'tower', { spring: 'f' }), P('f', 'field', { light: true }), P('d', 'tower')] },
  29: { target: 11, goal: 'd', parts: [P('a', 'tower'), P('s', 'tower', { flip: true }), P('u', 'blue'), P('f', 'ferry'), P('c', 'small', { light: true }), P('r', 'red'), P('b', 'small', { light: true }), P('m', 'mist'), P('d', 'tower')] },
  30: { target: 13, goal: 'd', parts: [P('a', 'tower'), P('w', 'mill'), P('b', 'small', { light: true }), P('s', 'tower', { flip: true }), P('r', 'red'), P('c', 'tower', { disc: 'p' }), P('e', 'sunk', { opens: 'p', tunnel: 't' }), P('h', 'long', { tunnel: 't', light: true }), P('m', 'mist'), P('d', 'tower')] },
  31: { target: 8, goal: 'd', ordered: true, parts: [P('a', 'tower'), P('b', 'small', { light: true }), P('c', 'long', { light: true }), P('r', 'rotor'), P('e', 'small', { light: true }), P('d', 'tower')] },
  32: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('p', 'paper'), P('b', 'small', { light: true }), P('q', 'paper'), P('c', 'tower', { light: true }), P('k', 'belt'), P('d', 'tower')] },
  33: { target: 8, goal: 'd', parts: [P('a', 'tower'), P('x', 'blink'), P('b', 'small', { light: true }), P('y', 'blink'), P('c', 'tower', { light: true }), P('d', 'tower')] },
  34: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('v', 'gear'), P('w', 'gear'), P('b', 'small', { light: true }), P('c', 'tower', { light: true }), P('d', 'tower')] },
  35: { target: 9, goal: 'd', ordered: true, parts: [P('a', 'tower'), P('b', 'tower', { tunnel: 't', light: true }), P('c', 'long', { tunnel: 't', light: true }), P('m', 'mist'), P('e', 'small', { light: true }), P('d', 'tower')] },
  36: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('p', 'paper'), P('s', 'tower', { flip: true }), P('r', 'red'), P('b', 'small', { light: true }), P('f', 'field', { light: true }), P('d', 'tower')] },
  37: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('x', 'blink'), P('w', 'mill'), P('b', 'small', { light: true }), P('c', 'tower', { tunnel: 't' }), P('h', 'long', { tunnel: 't', light: true }), P('d', 'tower')] },
  38: { target: 9, goal: 'd', parts: [P('a', 'tower'), P('v', 'gear'), P('w', 'gear'), P('c', 'small', { light: true }), P('b', 'tower', { disc: 'p' }), P('d', 'sunk', { opens: 'p' })] },
  39: { target: 7, goal: 'd', ordered: true, parts: [P('a', 'tower'), P('c', 'small', { light: true }), P('r', 'riser', { opens: 'c' }), P('m', 'glass'), P('b', 'tower', { light: true }), P('i', 'ice', { light: true }), P('d', 'tower')] },
  40: { target: 10, goal: 'd', parts: [P('a', 'tower'), P('s', 'tower', { flip: true }), P('r', 'red'), P('x', 'blink'), P('u', 'blue'), P('b', 'small', { light: true }), P('c', 'tower', { light: true }), P('d', 'tower')] },
  41: { target: 10, goal: 'd', parts: [P('a', 'tower'), P('p', 'paper'), P('b', 'tower', { tunnel: 't' }), P('c', 'long', { tunnel: 't', light: true }), P('k', 'crumble'), P('g', 'stones'), P('e', 'small', { light: true }), P('d', 'tower')] },
  42: { target: 11, goal: 'd', ordered: true, parts: [P('a', 'tower'), P('w', 'mill'), P('m', 'mist'), P('b', 'small', { light: true }), P('k', 'belt'), P('c', 'tower', { light: true }), P('e', 'small', { light: true }), P('d', 'tower')] },
  43: { target: 10, goal: 'd', parts: [P('a', 'tower'), P('v', 'gear'), P('w', 'gear'), P('x', 'blink'), P('b', 'small', { light: true }), P('i', 'ice', { light: true }), P('d', 'tower')] },
  44: { target: 12, goal: 'd', ordered: true, parts: [P('a', 'tower'), P('s', 'tower', { flip: true }), P('u', 'blue'), P('p', 'paper'), P('b', 'small', { light: true }), P('r', 'red'), P('c', 'tower', { light: true, tunnel: 't' }), P('e', 'long', { tunnel: 't', light: true }), P('d', 'tower')] },
  45: { target: 13, goal: 'd', ordered: true, parts: [P('a', 'tower'), P('w', 'mill'), P('b', 'small', { light: true }), P('x', 'blink'), P('c', 'tower', { disc: 'p' }), P('m', 'mist'), P('e', 'sunk', { opens: 'p', spring: 'h' }), P('h', 'long', { light: true }), P('p', 'paper'), P('i', 'small', { light: true }), P('d', 'tower')] },
};
/** Number 100 and up: parts by chance, for the daily puzzles. */
export function chance(n: number): Plan {
  let s = n * 7919 + 13; const r = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r();
  const some = <T>(l: T[]) => l.splice(Math.floor(r() * l.length), 1)[0];
  const ways: (Kind | 'colors')[] = ['rotor', 'stones', 'crumble', 'ferry', 'glass', 'glassrotor', 'belt', 'field', 'mist', 'mill', 'paper', 'blink', 'ice', 'tide', 'colors'], ends = ['spring', 'tunnel', 'disc', 'sunk', 'none', 'none'], parts: Part[] = [P('a', 'tower')];
  const lights = 2 + (r() < 0.35 ? 1 : 0), names = [...'bcefgh']; let goal: Kind = 'tower';
  for (let i = 0; i < lights; i++) parts.push(P(names.shift()!, r() < 0.6 ? 'small' : 'tower', { light: true }));
  for (let i = 0, k = 2 + Math.floor(r() * 2); i < k; i++) { const w = some(ways); if (w === 'colors') parts.push(P('s', 'tower', { flip: true }), P('r', 'red')); else if (w === 'riser') parts.push(P(names.shift()!, 'riser', { opens: 'b' })); else parts.push(P('mnop'[i], w)); }
  const e = some(ends);
  if (e === 'spring') parts.push(P('j', 'tower', { spring: 'k' }), P('k', 'long', { light: true })); if (e === 'tunnel') parts.push(P('j', 'tower', { tunnel: 't' }), P('k', 'long', { tunnel: 't', light: true }));
  if (e === 'disc') { parts.push(P('j', 'small', { disc: 'p' })); goal = 'gated'; } if (e === 'sunk') { parts.push(P('j', 'small', { disc: 'p' })); goal = 'sunk'; }
  parts.push(P('d', goal, goal === 'tower' ? {} : { opens: 'p' }));
  return { target: 7 + Math.floor(r() * 3), goal: 'd', parts, ...(r() < 0.25 ? { ordered: true } : {}) };
}
/** How far a weight moves a platform. */
const FAR = 4;

interface Spot { x: number; z: number; y: number; w: number; d: number; a: number; b: number; end: number }
let seed = 1;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = <T>(l: T[]) => l[Math.floor(rnd() * l.length)], int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

const SIZE: Record<Kind, [number, number]> = { tower: [2, 5], long: [2, 7], small: [2, 4], ice: [3, 6], crumble: [2, 5], rotor: [2, 6], stones: [2, 5], wheel: [2, 6], ferry: [3, 4], tide: [2, 4], glass: [2, 5], glassrotor: [2, 6], ramp: [2, 9], heavy: [2, 8], gated: [2, 9], sunk: [2, 5], mist: [2, 5], red: [2, 5], blue: [2, 5], sinker: [3, 4], riser: [3, 4], belt: [2, 6], field: [4, 6], mill: [2, 6], paper: [2, 5], blink: [3, 5], gear: [2, 6] };
function spot(p: Part, R: number, tall: number): Spot {
  const [n, l] = SIZE[p.kind], flip = p.kind === 'rotor' || p.kind === 'wheel' || p.kind === 'glassrotor' || p.kind === 'heavy' || p.kind === 'mill' || p.kind === 'gear' ? true : rnd() < 0.5;
  return { x: int(-R, R), z: int(-R, R), y: int(0, tall), w: flip ? l : n, d: flip ? n : l, a: int(-36, 35) * 5, b: int(18, 48), end: rnd() < 0.5 ? 0 : 1 };
}

function build(n: number, plan: Plan, at: Record<string, Spot>): LevelDef | null {
  const bodies: BodyDef[] = [], lights: NonNullable<LevelDef['lights']> = [], pads: NonNullable<LevelDef['pads']> = [], springs: NonNullable<LevelDef['springs']> = [], doors: NonNullable<LevelDef['doors']> = [], switches: NonNullable<LevelDef['switches']> = [], bumpers: NonNullable<LevelDef['bumpers']> = [], mouths: Record<string, { body: string; at: [number, number, number] }[]> = {};
  let start!: LevelDef['start'], goal!: LevelDef['goal'];
  const room: { x0: number; x1: number; z0: number; z1: number; y: number }[] = [];
  const middle = (s: Spot) => [s.x + s.w / 2, s.z + s.d / 2];
  for (const p of plan.parts) {
    const s = at[p.id], long = s.w >= s.d, x0 = s.x, x1 = s.x + s.w, z0 = s.z, z1 = s.z + s.d, [mx, mz] = middle(s), body: BodyDef = { id: p.id };
    /** A point on the long axis: k from 0 (the end with the tower) to 1. */
    const on = (k: number): [number, number] => { const t = s.end ? 1 - k : k; return long ? [x0 + s.w * t, mz] : [mx, z0 + s.d * t]; };
    const rect = { x0, x1, z0, z1 };
    let y = s.y, top = s.y;
    if (p.kind === 'sunk') { body.lift = { pad: p.opens!, by: [0, 60, 0] }; body.blocks = [{ ...rect, y: y - 60, style: 'tower' }]; y -= 60; }
    else if (p.kind === 'rotor' || p.kind === 'wheel' || p.kind === 'glassrotor') {
      body.rotor = { pivot: [mx, y, mz], angle: s.a }; body.blocks = [{ ...rect, y, style: 'slab' }];
      if (p.kind === 'wheel') body.shards = { yaw: s.a + 35, pitch: s.b };
      if (p.kind === 'glassrotor') body.mirage = { yaw: s.a, half: 42 };
    } else if (p.kind === 'stones') { body.shards = { yaw: s.a, pitch: s.b }; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'glass') { body.mirage = { yaw: s.a, half: 37 }; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'ferry') { const by: [number, number, number] = s.b % 2 ? [4, 0, 0] : [0, 0, 4]; body.drift = { by, period: 30, phase: (s.b % 10) / 10 }; body.blocks = [{ ...rect, y, style: 'float' }]; }
    else if (p.kind === 'tide') { body.drift = { amp: 1.2, period: 30, phase: (s.b % 10) / 10 }; body.blocks = [{ ...rect, y, style: 'tower' }]; }
    else if (p.kind === 'crumble') body.blocks = [{ ...rect, y, style: 'slab', crumble: true }];
    else if (p.kind === 'mist') { const from = [14, 26, 38][s.b % 3]; body.mist = { from, to: from + 18 }; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'red' || p.kind === 'blue') { body.tint = p.kind === 'red' ? 1 : 0; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'sinker') { body.pan = { on: p.id, by: [0, -FAR, 0] }; body.blocks = [{ ...rect, y, style: 'float' }]; }
    else if (p.kind === 'riser') { y -= FAR; body.pan = { on: p.opens!, by: [0, FAR, 0] }; body.blocks = [{ ...rect, y, style: 'float' }]; }
    else if (p.kind === 'paper') { body.once = true; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'blink') { body.blink = { period: 14, on: 10.5, phase: (s.b % 10) / 10 }; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'gear') { body.rotor = { pivot: [mx, y, mz], angle: s.a, gear: plan.parts.find(q => q.kind === 'gear' && q !== p)!.id }; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'belt') body.blocks = [{ ...rect, y, style: 'tower', belt: `${long ? 'x' : 'z'}${s.b % 2 ? '+' : '-'}` as Side }];
    else if (p.kind === 'mill') { body.rotor = { pivot: [mx, y, mz], angle: s.a, auto: s.b % 2 ? 6 : -6 }; body.blocks = [{ ...rect, y, style: 'slab' }]; }
    else if (p.kind === 'field') {
      body.blocks = [{ ...rect, y, style: 'tower' }];
      for (const [k, side] of [[0.3, 0.9], [0.52, -0.9], [0.8, 0.9]]) { const [x, z] = on(k); bumpers.push({ body: p.id, at: [x + (long ? 0 : side), y, z + (long ? side : 0)], r: 0.35 }); }
    }
    else if (p.kind === 'ice') body.blocks = [{ ...rect, y, style: 'tower', slick: true }];
    else if (p.kind === 'ramp' || p.kind === 'heavy') {
      const e = p.kind === 'heavy' ? 2 : 2.5, up = 3, len = (long ? s.w : s.d) - e * 2, k = s.end ? -1 : 1, style = p.kind === 'heavy' ? 'slab' as const : 'tower' as const;
      const lo = s.end ? [(long ? x1 : z1) - e, long ? x1 : z1] : [long ? x0 : z0, (long ? x0 : z0) + e], hi = s.end ? [long ? x0 : z0, (long ? x0 : z0) + e] : [(long ? x1 : z1) - e, long ? x1 : z1];
      body.blocks = [long ? { x0: lo[0], x1: lo[1], z0, z1, y, style } : { x0, x1, z0: lo[0], z1: lo[1], y, style }, long ? { x0: hi[0], x1: hi[1], z0, z1, y: y + up, style } : { x0, x1, z0: hi[0], z1: hi[1], y: y + up, style }];
      const dir = `${long ? 'x' : 'z'}${k > 0 ? '+' : '-'}` as Side, foot = k > 0 ? lo[1] : lo[0];
      body.stairs = [{ x: long ? foot : mx, z: long ? mz : foot, dir, len, y0: y, y1: y + up, w: 2 }];
      if (p.kind === 'heavy') body.rotor = { pivot: [mx, y, mz], angle: s.a, heavy: true };
      top = y + up;
    } else if (p.kind === 'gated') {
      const half = 4; const [a, b] = long ? [x0, x1] : [z0, z1], cut = s.end ? b - half : a + half;
      body.blocks = (long ? [{ x0, x1: cut, z0, z1, y }, { x0: cut, x1, z0, z1, y }] : [{ x0, x1, z0, z1: cut, y }, { x0, x1, z0: cut, z1, y }]).map(b => ({ ...b, style: 'tower' as const }));
      doors.push(long ? { pad: p.opens!, body: p.id, x0: cut - 0.15, x1: cut + 0.15, z0, z1, y } : { pad: p.opens!, body: p.id, x0, x1, z0: cut - 0.15, z1: cut + 0.15, y });
    } else body.blocks = [{ ...rect, y, style: 'tower' }];
    // A tower at one end marks what the place is for.
    const roof = p.id === 'a' ? 'dome' : p.id === plan.goal ? 'spire' : p.disc || p.spring || p.flip || p.tunnel ? 'lantern' : p.light ? 'dome' : null, solid = ['tower', 'long', 'small', 'ice', 'sunk', 'gated'].includes(p.kind);
    if (roof && solid && !p.spring && !p.flip && !p.tunnel) { const [ex, ez] = on(0), k = s.end ? 1 : -1; body.deco = [{ x: long ? ex + k : ex, z: long ? ez : ez + k, w: 2, y: y + (roof === 'spire' ? 3 : 2), roof }]; }
    const m = body.deco ? 2 : 0;
    room.push({ x0: x0 - (long && !s.end ? m : 0), x1: x1 + (long && s.end ? m : 0), z0: z0 - (!long && !s.end ? m : 0), z1: z1 + (!long && s.end ? m : 0), y: s.y });
    if (body.rotor) { const q = room.at(-1)!, r = Math.max(s.w, s.d) / 2; q.x0 = mx - r; q.x1 = mx + r; q.z0 = mz - r; q.z1 = mz + r; }
    if (body.drift?.by) { const q = room.at(-1)!, [bx, , bz] = body.drift.by; q.x0 -= bx; q.x1 += bx; q.z0 -= bz; q.z1 += bz; }
    bodies.push(body);
    const put = (k: number, h = y): [number, number, number] => { const [x, z] = on(k); return [x, h, z]; };
    if (p.id === 'a') start = { body: 'a', at: put(0.3) };
    if (p.id === plan.goal) goal = { body: p.id, at: put(0.2), face: `${long ? 'x' : 'z'}${s.end ? '-' : '+'}` as Side };
    const hi = p.kind === 'ramp' ? 0.88 : 0.75, level = p.kind === 'ramp' ? top : y;
    if (p.light) lights.push({ body: p.id, at: put(p.spring ? 0.3 : p.kind === 'field' ? 0.95 : hi, level) });
    if (p.disc) pads.push({ id: p.disc, body: p.id, at: put(p.kind === 'ramp' ? hi : 0.6, level) });
    if (p.flip) switches.push({ body: p.id, at: put(0.17) });
    if (p.tunnel) (mouths[p.tunnel] ??= []).push({ body: p.id, at: put(0.17) });
    if (p.spring) { const t = at[p.spring], q = plan.parts.find(o => o.id === p.spring)!, [tx, tz] = middle(t); void q; springs.push({ body: p.id, at: put(0.17), to: [tx, t.y, tz], rise: 2 }); }
  }
  for (let i = 0; i < room.length; i++) for (let j = i + 1; j < room.length; j++) {
    const a = room[i], b = room[j], gap = Math.max(a.x0 - b.x1, b.x0 - a.x1, a.z0 - b.z1, b.z0 - a.z1);
    if (gap < 2) return null;
  }
  return { name: `L${n}`, hint: '', help: '', view: { yaw: 30, pitch: 35 }, crossings: plan.target, start, goal, ...(pads.length ? { pads } : {}), ...(lights.length ? { lights } : {}), ...(plan.ordered ? { ordered: true } : {}), ...(springs.length ? { springs } : {}), ...(doors.length ? { doors } : {}), ...(switches.length ? { switches } : {}), ...(bumpers.length ? { bumpers } : {}), ...(Object.keys(mouths).length ? { tunnels: Object.values(mouths).map(([a, b]) => ({ a, b })) } : {}), bodies };
}

/** The same level, in which no terrace lifts another. Null if none does. */
const still = new WeakMap<LevelDef, LevelDef>();
export function resting(def: LevelDef): LevelDef | null {
  if (!def.bodies.some(b => b.pan && b.pan.on !== b.id)) return null;
  if (!still.has(def)) still.set(def, { ...def, bodies: def.bodies.map(b => b.pan && b.pan.on !== b.id ? { ...b, pan: undefined } : b) });
  return still.get(def)!;
}
/** Which parts can be left out and still leave a solution. */
export function idle(def: LevelDef, coarse: boolean): string[] {
  const r: string[] = [], t = (n: string, o: Without) => { if (solve(def, o, coarse)) r.push(n); };
  if (def.pads) t('discs', { pads: true });
  if (def.springs) t('springs', { springs: true });
  if (def.tunnels) t('tunnels', { tunnels: true });
  if (def.switches) t('switches', { switches: true });
  if (resting(def) && solve(resting(def)!, {}, coarse)) r.push('weights');
  for (const b of def.bodies) if (b.id !== def.start.body && b.id !== def.goal.body && !def.pads?.some(p => p.body === b.id) && !def.lights?.some(p => p.body === b.id) && !def.switches?.some(p => p.body === b.id)) t(b.id, { bodies: [b.id] });
  return r;
}

// ------------------------------------------------------------------ a fast picture of what can connect

/** One place to stand, as rectangles at some moments and angles. */
interface Node { part: number; poses: { x: number; z: number; ux: number; uz: number; a: number; b: number; y: number }[]; look?: { yaw: number; half: number }; behind?: Node; tint?: 0 | 1; /** Where it is while the marble is on part `on`. */ pan?: { on: number; poses: Node['poses'] } }
const T = Math.tan, D = Math.PI / 180;
/** Plan distance per unit of height that some view can close: [every view, comfortable views]. */
const WIDE = [T(21 * D), T(77 * D)], EASY = [T(32 * D), T(71 * D)];
/** 0: no view can ever connect these. 1: some view may. 2: a comfortable view should. */
function join(m: Node, n: Node, home = -2): number {
  // -2: a weight may be anywhere.
  const at = (o: Node) => !o.pan ? o.poses : home === -2 ? [...o.poses, ...o.pan.poses] : o.pan.on === home ? o.pan.poses : o.poses;
  let r = 0;
  for (const p of at(m)) for (const q of at(n)) {
    const [h, l] = p.y > q.y ? [p, q] : [q, p], dy = h.y - l.y;
    if (dy < 0.5) continue;
    const cx = l.x - h.x, cz = l.z - h.z, far = Math.hypot(cx, cz), size = Math.hypot(h.a, h.b) + Math.hypot(l.a, l.b);
    if (far - size > WIDE[1] * dy || far + size < WIDE[0] * dy) continue;
    // From points round the edge of the higher one to points on the lower one.
    for (let e = 0; e < 4; e++) for (let i = -2; i <= 2; i++) {
      const u = e < 2 ? (e ? h.a : -h.a) : i / 2 * h.a, v = e < 2 ? i / 2 * h.b : e === 2 ? h.b : -h.b, ex = h.x + h.ux * u - h.uz * v, ez = h.z + h.uz * u + h.ux * v;
      const nx = e < 2 ? (e ? 1 : -1) * h.ux : (e === 2 ? -1 : 1) * h.uz, nz = e < 2 ? (e ? 1 : -1) * h.uz : (e === 2 ? 1 : -1) * h.ux;
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
        const s = j / 2 * l.a, t = k / 2 * l.b, dx = l.x + l.ux * s - l.uz * t - ex, dz = l.z + l.uz * s + l.ux * t - ez, d = Math.hypot(dx, dz);
        if (d < WIDE[0] * dy || d > WIDE[1] * dy) continue;
        let slack = 0;
        if (m.look || n.look) {
          const yaw = Math.atan2(-dx, -dz); let ok = true;
          for (const g of [m.look, n.look]) if (g) { const o = Math.abs(Math.atan2(Math.sin(yaw - g.yaw), Math.cos(yaw - g.yaw))) / D; if (o > g.half + 6) ok = false; if (o > g.half - 8) slack = 1; }
          if (!ok) continue;
        }
        r = 1;
        if (!slack && d > EASY[0] * dy && d < EASY[1] * dy && (dx * nx + dz * nz) > 0.3 * d) return 2;
      }
    }
  }
  return r;
}

interface Item { kind: 'light' | 'pad'; node: number }
/** For the walk below: lights in order, and places that can be visited only once. */
let ordered = false, onceOnly: number[] = [];
/** Fewest crossings over a graph of what may connect. */
function walk(count: number, start: number, goal: number, items: Item[], ok: (a: number, b: number, pad: boolean, tone: number) => boolean, shut = false, flips: boolean[] = []): number {
  const all = (1 << items.length) - 1, seen = new Set<number>(), queue: [number, number, number, number, number][] = [[start, 0, 0, 0, 0]], pad = items.findIndex(i => i.kind === 'pad');
  for (let q = 0; q < queue.length; q++) {
    let [n, got, c, tone, gone] = queue[q];
    items.forEach((it, i) => { if (it.node === n && !(ordered && it.kind === 'light' && items.some((o, k) => k < i && o.kind === 'light' && !(got & (1 << k))))) got |= 1 << i; });
    const lights = items.every((it, i) => it.kind !== 'light' || got & (1 << i));
    if (n === goal && lights && (!shut || got & (1 << pad))) return c;
    const key = (n * (all + 1) + got) * 2 + tone + gone * 65536; if (seen.has(key)) continue; seen.add(key);
    for (const k of flips[n] ? [0, 1] : [tone]) for (let m = 0; m < count; m++) if (m !== n && !(onceOnly[m] >= 0 && gone & (1 << onceOnly[m])) && ok(n, m, pad < 0 || !!(got & (1 << pad)), k)) queue.push([m, got, c + 1, k, onceOnly[n] >= 0 ? gone | (1 << onceOnly[n]) : gone]);
  }
  return Infinity;
}

const sticks: Kind[] = ['rotor', 'wheel', 'glassrotor', 'mill', 'gear'];
function nodes(plan: Plan, at: Record<string, Spot>): Node[] {
  const out: Node[] = [];
  plan.parts.forEach((p, part) => {
    const s = at[p.id], a = s.w / 2, b = s.d / 2, x = s.x + a, z = s.z + b, base = { x, z, ux: 1, uz: 0, a, b, y: s.y }, long = s.w >= s.d;
    if (sticks.includes(p.kind)) { const poses = []; for (let k = 0; k < 12; k++) poses.push({ ...base, ux: Math.cos(k * 15 * D), uz: Math.sin(k * 15 * D) }); out.push({ part, poses, ...(p.kind === 'glassrotor' ? { look: { yaw: s.a * D, half: 42 } } : {}) }); }
    else if (p.kind === 'ferry') { const poses = []; for (let k = -2; k <= 2; k++) poses.push({ ...base, x: x + (s.b % 2 ? k * 2 : 0), z: z + (s.b % 2 ? 0 : k * 2) }); out.push({ part, poses }); }
    else if (p.kind === 'tide') out.push({ part, poses: [-1.2, -0.6, 0, 0.6, 1.2].map(k => ({ ...base, y: s.y + k })) });
    else if (p.kind === 'glass') out.push({ part, poses: [base], look: { yaw: s.a * D, half: 37 } });
    else if (p.kind === 'ramp') {
      const k = s.end ? -1 : 1, e = 2.5, half = (long ? a : b) - e / 2;
      out.push({ part, poses: [-1, 1].map(q => ({ ...base, x: x + (long ? q * half : 0), z: z + (long ? 0 : q * half), a: long ? e / 2 : a, b: long ? b : e / 2, y: q === k ? s.y + 3 : s.y })) });
    } else if (p.kind === 'gated') {
      // Behind the door is a place of its own, that nothing else may reach.
      const L = (long ? s.w : s.d) - 4, [far, near] = [[4 + L / 2, L / 2], [2, 2]].map(([at, half]) => { const o = (s.end ? -1 : 1) * (at - (long ? a : b)); return { ...base, x: x + (long ? o : 0), z: z + (long ? 0 : o), a: long ? half : a, b: long ? b : half }; });
      out.push({ part, poses: [far], behind: { part, poses: [near] } });
    } else if (p.kind === 'red' || p.kind === 'blue') out.push({ part, poses: [base], tint: p.kind === 'red' ? 1 : 0 });
    else if (p.kind === 'sinker') out.push({ part, poses: [base], pan: { on: part, poses: [{ ...base, y: s.y - FAR }] } });
    else if (p.kind === 'riser') out.push({ part, poses: [{ ...base, y: s.y - FAR }], pan: { on: plan.parts.findIndex(q => q.id === p.opens), poses: [base] } });
    else out.push({ part, poses: [base] });
  });
  return out;
}

if (process.argv[1]?.endsWith('design.ts')) {
  const n = +process.argv[2], limit = +process.argv[3] * 1000, plan = PLANS[n] ?? chance(n), N = plan.parts.length; seed = 7919 * (+process.argv[4] || 1) + n * 104729;
  const t0 = Date.now(), R = 4 + Math.ceil(N * 0.75), tall = 5;
  const items: Item[] = plan.parts.flatMap((p, node) => [...(p.light ? [{ kind: 'light' as const, node }] : []), ...(p.disc ? [{ kind: 'pad' as const, node }] : [])]);
  const goal = plan.parts.findIndex(p => p.id === plan.goal), throwTo = plan.parts.map(p => p.spring ? plan.parts.findIndex(q => q.id === p.spring) : -1), sunk = plan.parts.map(p => p.kind === 'sunk'), flips = plan.parts.map(p => !!p.flip), hole = plan.parts.map(p => p.tunnel ? plan.parts.findIndex(q => q !== p && q.tunnel === p.tunnel) : -1);
  const must = plan.parts.map((p, i) => i).filter(i => i && i !== goal && !plan.parts[i].disc && !plan.parts[i].light && !plan.parts[i].flip);
  ordered = !!plan.ordered; { let k = 0; onceOnly = plan.parts.map(p => p.kind === 'paper' ? k++ : -1); }
  let count = 0, real = 0, top = -1e9, out: LevelDef | null = null, note = '';
  const apart = (m: Record<string, Spot>) => {
    let v = 0; const box = plan.parts.map(p => {
      const s = m[p.id], q = { x0: s.x, x1: s.x + s.w, z0: s.z, z1: s.z + s.d }, long = s.w >= s.d;
      if (sticks.includes(p.kind)) { const r = Math.max(s.w, s.d) / 2, x = s.x + s.w / 2, z = s.z + s.d / 2; return { x0: x - r, x1: x + r, z0: z - r, z1: z + r }; }
      if (p.kind === 'ferry') { const k = s.b % 2; q.x0 -= k ? 4 : 0; q.x1 += k ? 4 : 0; q.z0 -= k ? 0 : 4; q.z1 += k ? 0 : 4; return q; }
      if (['tower', 'long', 'small', 'ice', 'sunk', 'gated'].includes(p.kind) && !p.spring && !p.flip && !p.tunnel) { if (long) s.end ? q.x1 += 2 : q.x0 -= 2; else s.end ? q.z1 += 2 : q.z0 -= 2; }
      return q;
    });
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = box[i], b = box[j], g = Math.max(a.x0 - b.x1, b.x0 - a.x1, a.z0 - b.z1, b.z0 - a.z1); if (g < 2) v += 2 - g; }
    const x0 = Math.min(...box.map(b => b.x0)), x1 = Math.max(...box.map(b => b.x1)), z0 = Math.min(...box.map(b => b.z0)), z1 = Math.max(...box.map(b => b.z1)), span = 11 + N * 1.7;
    return v * 3 + Math.max(0, x1 - x0 - span) + Math.max(0, z1 - z0 - span);
  };
  const score = (m: Record<string, Spot>, detail = false): number => {
    count++;
    const g = nodes(plan, m), J = g.map(() => new Int8Array(N)), S = J;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) J[i][j] = J[j][i] = join(g[i], g[j]);
    // With weights, what connects depends on where the marble is.
    const K = g.some(n => n.pan) ? g.map((_, i) => Int8Array.from(g, (_, j) => i === j ? 0 : g[i].pan || g[j].pan ? join(g[i], g[j], i) : J[i][j])) : S;
    const ok = (min: number, without: number, discs = true, springs = true, holes = true) => (a: number, b: number, pad: boolean, tone: number) => b !== without && ((springs && throwTo[a] === b) || (holes && hole[a] === b && (!(sunk[a] || sunk[b]) || (pad && discs))) || ((min > 1 ? K : J)[a][b] >= min && (g[a].tint ?? tone) === tone && (g[b].tint ?? tone) === tone && (!(sunk[a] || sunk[b]) || (pad && discs))));
    const shut = !!g[goal].behind, loose = walk(N, 0, goal, items, ok(1, -1), shut, flips), sure = walk(N, 0, goal, items, ok(2, -1), shut, flips);
    let v = (sure < Infinity ? 0 : -60) + (loose < Infinity ? Math.min(loose, plan.target) * 10 : -40);
    let free = 0;
    for (const k of must) if (walk(N, 0, goal, items, ok(1, k), shut, flips) < Infinity) free++;
    if (throwTo.some(t => t >= 0) && walk(N, 0, goal, items, ok(1, -1, true, false), shut, flips) < Infinity) free++;
    if (hole.some(t => t >= 0) && walk(N, 0, goal, items, ok(1, -1, true, true, false), shut, flips) < Infinity) free++;
    if (flips.some(t => t) && walk(N, 0, goal, items, ok(1, -1), shut) < Infinity) free++;
    if (items.some(i => i.kind === 'pad') && sunk.some(x => x) && walk(N, 0, goal, items, ok(1, -1, false), false, flips) < Infinity) free++;
    // A balance that is never needed is no puzzle.
    if (g.some((n, i) => n.pan && n.pan.on !== i)) {
      const h = g.map((n, i) => n.pan && n.pan.on !== i ? { ...n, pan: undefined } : n), R = g.map((_, i) => Int8Array.from(g, (_, j) => i === j ? 0 : h[i] !== g[i] || h[j] !== g[j] ? join(h[i], h[j]) : J[i][j]));
      if (walk(N, 0, goal, items, (a, b, pad, tone) => (throwTo[a] === b) || hole[a] === b || (R[a][b] > 0 && (g[a].tint ?? tone) === tone && (g[b].tint ?? tone) === tone && (!(sunk[a] || sunk[b]) || pad)), shut, flips) < Infinity) free += 2.5;
    }
    // A throw stays within sight.
    plan.parts.forEach((p, i) => { if (throwTo[i] >= 0) { const a = m[p.id], b = m[p.spring!]; v -= Math.max(0, Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.z + a.d / 2 - b.z - b.d / 2) - 13) * 2; } });
    if (shut) g.forEach((q, i) => { if (i !== goal && join(q, g[goal].behind!)) v -= 9; });
    if (detail) console.error('  ', loose, sure, free);
    let links = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (J[i][j]) links++;
    return v - free * 16 - links * 0.4 - apart(m) * 2;
  };
  while (Date.now() - t0 < limit) {
    // Anneal the fast picture, then look at the result with the real rules.
    let at: Record<string, Spot> = {}; for (const p of plan.parts) at[p.id] = spot(p, R, tall);
    let v = score(at), bestV = v, best = at; const steps = 5000;
    for (let k = 0; k < steps && Date.now() - t0 < limit; k++) {
      const heat = 7 * (1 - k / steps) ** 2 + 0.05, next = structuredClone(at);
      for (let q = rnd() < 0.25 ? 2 : 1; q; q--) {
        const p = pick(plan.parts), s = next[p.id], r = rnd();
        if (r < 0.45) { s.x += int(-2, 2); s.z += int(-2, 2); } else if (r < 0.65) s.y = Math.max(0, Math.min(tall, s.y + pick([-2, -1, 1, 2]))); else if (r < 0.8) { s.a = int(-36, 35) * 5; s.b = int(20, 48); s.end = 1 - s.end; } else next[p.id] = spot(p, R, tall);
      }
      const w = score(next);
      if (w >= v || rnd() < Math.exp((w - v) / heat)) { at = next; v = w; if (v > bestV) { bestV = v; best = at; } }
    }
    const note0 = `fast ${bestV.toFixed(1)}`;
    if (process.env.LOUD) { console.error(n, note0, count, ((Date.now() - t0) / 1000).toFixed(0)); score(best, true); }
    if (bestV < plan.target * 10 - 25) continue;
    // Small changes round the good layout, until it also works with everything in the way.
    for (let k = 0; k < (bestV > plan.target * 10 - 8 ? 250 : 40) && Date.now() - t0 < limit; k++) {
      let m = best;
      if (k) { m = structuredClone(best); for (let q = int(1, 3); q; q--) { const s = m[pick(plan.parts).id]; const r = rnd(); if (r < 0.7) { s.x += int(-1, 1); s.z += int(-1, 1); } else { s.a = int(-36, 35) * 5; s.b = int(20, 48); s.end = 1 - s.end; } } if (score(m) < bestV - 9) continue; }
      const def = build(n, plan, m); if (!def) continue;
      real++;
      const rough = solve(def, {}, true); if (!rough || rough.crossings < plan.target - 2) continue;
      const fine = solve(def); if (!fine || fine.crossings > plan.target + 4) continue;
      // The same, for a player who is faster than the weights.
      if (def.bodies.some(b => b.pan)) { const h = solve(def, { hasty: true }); if (h && h.crossings < fine.crossings) continue; }
      const free = idle(def, false), steep = fine.moves.filter(x => 'to' in x && x.spring === undefined && (x.pitch < 0.28 || x.pitch > 1.05)).length, val = Math.min(fine.crossings, plan.target + 1) * 10 - free.length * 12 - steep;
      if (val <= top) continue;
      const r = play(def, fine.moves); if (process.env.LOUD) console.error('   real', fine.crossings, free.join(' '), r.ok, r.why);
      if (!r.ok && process.env.DUMP) appendFileSync(process.env.DUMP, JSON.stringify({ why: r.why, free, def, moves: fine.moves }) + "\n");
      if (!r.ok) continue;
      top = val; out = { ...def, crossings: fine.crossings }; note = `${fine.crossings} crossings of ${plan.target}, not needed: ${free.join(' ') || 'none'} | ${fine.path.join('  ')}`;
      if (fine.crossings >= plan.target && !free.length) break;
    }
    if (top >= plan.target * 10 - 3) break;
  }
  console.log(JSON.stringify({ n, seed: process.argv[4], top, note, count, real, seconds: Math.round((Date.now() - t0) / 1000), def: out }));
}
