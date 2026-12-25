// Runs the real game without a browser: a software canvas, in-line air, and scripted input.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { createCanvas, GlobalFonts, Path2D } = createRequire(import.meta.url)(process.env.CANVAS || '/opt/node-tools/node_modules/@napi-rs/canvas'); globalThis.Path2D = Path2D;
const dir = process.env.FONTS || '/home/user/fonts'; for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (f.endsWith('.ttf')) GlobalFonts.registerFromPath(path.join(dir, f), 'NatPark');
const mem = new Map(); globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
const { setCanvasMaker } = await import('../src/gfx.js'); setCanvasMaker(createCanvas); const { App } = await import('../src/app.js');
export function start(w = 1280, h = 720, save) {
  if (save) mem.set('wind-tunnel-1', JSON.stringify(save)); else mem.delete('wind-tunnel-1'); const cv = createCanvas(w, h), app = new App(cv, { inline: true }), u = app.ui; app.size(w, h, 1); app.wipe = 0;
  const R = { app, u, cv, run(sec, dt = 1 / 30) { for (let i = 0; i < sec / dt; i++) app.frame(dt); }, shot(f) { fs.writeFileSync(f, cv.toBuffer('image/jpeg', 88)); }, key(k) { u.hit.push(k); app.frame(1 / 30); }, hold(...k) { k.forEach(q => u.keys.add(q)); }, free(...k) { k.forEach(q => u.keys.delete(q)); },
    zone(id) { const z = u.zones.find(q => q.id === id && !q.off); if (!z) throw new Error('no button ' + id + ' on ' + app.name + ': ' + u.zones.map(q => q.id + (q.off ? '(off)' : '')).join(' ')); return z; }, click(id) { const z = this.zone(id); this.tap(z.x + z.w / 2, z.y + z.h / 2); }, tap(x, y) { u.x = x; u.y = y; u.down = true; u.press = true; app.frame(1 / 30); u.down = false; u.release = true; app.frame(1 / 30); }, drag(pts) { u.x = pts[0][0]; u.y = pts[0][1]; app.frame(1 / 30); u.down = true; u.press = true; app.frame(1 / 30); for (const [x, y] of pts.slice(1)) { u.x = x; u.y = y; app.frame(1 / 30); } u.down = false; u.release = true; app.frame(1 / 30); } }; return R;
}
export const outDir = process.env.OUT || '/tmp/wt'; fs.mkdirSync(outDir, { recursive: true });
