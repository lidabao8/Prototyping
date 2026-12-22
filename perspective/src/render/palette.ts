import { Color } from 'three';

/** One day passes over the fifteen levels, from dawn to moonlight. */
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

export function hourAt(t: number): Hour {
  const x = Math.min(0.99999, Math.max(0, t)) * (DAY.length - 1), i = Math.floor(x), f = x - i;
  const a = DAY[i], b = DAY[i + 1], out: Record<string, unknown> = {};
  for (const k of Object.keys(a) as (keyof Hour)[]) {
    const p = a[k], q = b[k];
    out[k] = p instanceof Color ? p.clone().lerp(q as Color, f) : (p as number) + ((q as number) - (p as number)) * f;
  }
  return out as unknown as Hour;
}
