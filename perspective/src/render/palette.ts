import { Color } from 'three';

/** One day passes over the first fifteen levels, from dawn to moonlight. One night passes over the next fifteen, until the morning. The last ones are a dream. */
export interface Hour {
  top: Color; horizon: Color; lit: Color; shade: Color;
  sun: Color; sunPower: number; sky: Color; bounce: Color; fill: number;
  stone: Color; roof: Color; night: number;
  /** Sun height in degrees. */
  height: number;
}
const h = (top: string, horizon: string, lit: string, shade: string, sun: string, sunPower: number, sky: string, bounce: string, fill: number, stone: string, roof: string, night: number, height: number): Hour => ({
  top: new Color(top), horizon: new Color(horizon), lit: new Color(lit), shade: new Color(shade), sun: new Color(sun), sunPower,
  sky: new Color(sky), bounce: new Color(bounce), fill, stone: new Color(stone), roof: new Color(roof), night, height,
});
const DAY: Hour[] = [
  h('#5f7fb4', '#f6c7b4', '#f3d3d6', '#94a0cf', '#ffe6d2', 3.3, '#a9b4e6', '#d9bcc4', 1.25, '#f4eeea', '#2b4fa0', 0, 30),
  h('#2f7dbd', '#cdeaf0', '#d3ebf5', '#7fb4dc', '#fff8ec', 3.7, '#a6cdf2', '#8fb4c6', 1.15, '#f7f5f0', '#1f55b5', 0, 44),
  h('#1f86a8', '#d3f0e4', '#cdeeea', '#6fbcc9', '#fffaf0', 3.8, '#a5dcea', '#7fb0ae', 1.1, '#f8f6f0', '#1b5aa8', 0, 52),
  h('#4c7f99', '#ffdf9a', '#fbe0b0', '#a5aeb8', '#ffecca', 3.6, '#a8c0da', '#d2bfa4', 1.1, '#f9f6f0', '#24508f', 0, 36),
  h('#43347c', '#ff9468', '#f0a0a0', '#7560ad', '#ffcfae', 3.3, '#8f86d8', '#c88a9c', 1.9, '#f5ebe8', '#3a3f9c', 0.25, 27),
  h('#0b1538', '#3f6aa0', '#2f4f86', '#111d47', '#bcd2ff', 2.5, '#5a78c8', '#4a5c9c', 1.8, '#e6ebf5', '#27418f', 1, 42),
];

const NIGHT: Hour[] = [
  h('#0a1030', '#4a5fb0', '#39488f', '#101a44', '#c4d0ff', 2.5, '#6272c8', '#4a5498', 1.8, '#e8ebf6', '#2c3f98', 1, 38),
  h('#04202c', '#37b89a', '#2a7f7c', '#07303c', '#c8ffe9', 2.5, '#4aa9a4', '#2f7a80', 1.7, '#e6f3ef', '#1c5f86', 1, 46),
  h('#1b0f45', '#b1559f', '#7d4796', '#25165c', '#ffd2f4', 2.6, '#8a66d0', '#8a4a92', 1.8, '#f0e8f4', '#4a37a6', 1, 40),
  h('#2a3a5e', '#93a9c9', '#8296bb', '#34456c', '#e6eeff', 3.0, '#8ea2d2', '#74839f', 1.6, '#eef0f4', '#27508f', 0.55, 48),
  h('#5a5fa8', '#ffb3a0', '#f5bdb4', '#8583c0', '#ffdcc4', 3.3, '#aaa6e2', '#d2a4ac', 1.45, '#f6ede9', '#34479f', 0.1, 26),
  h('#2c8fc9', '#fff0cf', '#f8ecd8', '#8fc3e0', '#fff4de', 3.8, '#aed4f2', '#b9bfb4', 1.15, '#faf7f0', '#1f58b8', 0, 40),
];
const DREAM: Hour[] = [
  h('#8fb7cf', '#ffffff', '#f3f8fc', '#a9c3d9', '#ffffff', 3.5, '#c4dcf0', '#c2d0dc', 1.35, '#ffffff', '#3f78c0', 0, 34),
  h('#2b7480', '#f5e9bb', '#dfe5c4', '#6aa39c', '#fff6d8', 3.6, '#96cfc4', '#a7b27c', 1.2, '#faf7ea', '#0f6f74', 0, 42),
  h('#6a2f6e', '#ffc24f', '#f29a74', '#8c4a83', '#ffdfa0', 3.4, '#c58ac0', '#cf8a6a', 1.6, '#f8ece2', '#6b2f86', 0.15, 28),
  h('#3b0f1e', '#e2583f', '#a83a3e', '#4a1428', '#ffc4a0', 3.1, '#b05a62', '#a04a40', 1.9, '#f4e4de', '#7a1f3a', 0.7, 34),
  h('#07060f', '#5a4a9c', '#3a3270', '#0e0b22', '#fff0c8', 2.9, '#5a5298', '#4a3f70', 1.8, '#ece8f6', '#3b2f8c', 1, 50),
  h('#5fa0d8', '#ffe2ef', '#fdeef5', '#a8bfe6', '#fff6ee', 3.8, '#bcd2f6', '#d8c0d0', 1.3, '#ffffff', '#3866c8', 0, 40),
];
/** Levels in one part of the game. */
export const CHAPTER = 15;

export function hourOf(level: number): Hour {
  const list = [DAY, NIGHT, DREAM][Math.floor(level / CHAPTER)] ?? DREAM, x = Math.min(0.99999, (level % CHAPTER) / (CHAPTER - 1)) * (list.length - 1), i = Math.floor(x), f = x - i;
  const a = list[i], b = list[i + 1], out: Record<string, unknown> = {};
  for (const k of Object.keys(a) as (keyof Hour)[]) {
    const p = a[k], q = b[k];
    out[k] = p instanceof Color ? p.clone().lerp(q as Color, f) : (p as number) + ((q as number) - (p as number)) * f;
  }
  return out as unknown as Hour;
}
