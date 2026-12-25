import { createRequire } from 'module'; import fs from 'fs';
const { createCanvas, GlobalFonts, Path2D } = createRequire(import.meta.url)('/opt/node-tools/node_modules/@napi-rs/canvas'); globalThis.Path2D = Path2D;
const { setCanvasMaker, use } = await import('../src/gfx.js'); setCanvasMaker(createCanvas); const { Tunnel } = await import('../src/tunnel.js'); const { Section } = await import('../src/solver.js'); const { naca, START } = await import('../src/shapes.js');
const T = new Tunnel({ inline: true }); T.prime(); T.tufts = true; const c = createCanvas(1000, 1000), g = c.getContext('2d'); use(g);
const S = new Section(naca('4412', 60)); let i = 0;
for (const [al, mode] of [[6, 'smoke'], [19, 'smoke'], [19, 'pressure'], [19, 'spin']]) { T.mode = mode; const a = al * Math.PI / 180, t0 = performance.now(); if (i !== 2 && i !== 3) { T.set(S.p.slice(0, -1), a, { slip: S.slip(a, 1e6).slice(0, -1) }); for (let k = 0; k < 420; k++) T.step(1 / 60); } else T.step(1 / 60); const t1 = performance.now(); const v = { x: (i % 2) * 500, y: (i >> 1) * 500, w: 496, h: 496, zoom: 3, px: T.cx + 40, py: T.cy }; T.paint(v); T.model(); console.log(al, mode, T.live, (t1 - t0) | 0, 'ms', (performance.now() - t1) | 0, 'paint', T.lines.reduce((a, l) => a + l.x.length, 0)); i++; }
fs.writeFileSync('/tmp/t.png', c.toBuffer('image/png'));
