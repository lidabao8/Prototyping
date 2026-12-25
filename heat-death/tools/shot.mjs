// Opens the game in a real browser engine and takes pictures. Needs the npm packages playwright and @sparticuz/chromium in PW_DIR.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), req = createRequire(path.join(process.env.PW_DIR || root, 'x.js'));
const { chromium } = await import(pathToFileURL(req.resolve('playwright')).href).then(m => m.default || m), sp = (await import(pathToFileURL(req.resolve('@sparticuz/chromium')).href)).default;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
export async function launch(w = 1440, h = 810) {
  const srv = createServer(async (q, r) => { try { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); r.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); r.end(await readFile(f)); } catch { r.statusCode = 404; r.end(); } }); await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ executablePath: await sp.executablePath(), args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], headless: true });
  const page = await b.newPage({ viewport: { width: w, height: h } }); const errors = []; page.on('pageerror', e => errors.push(String(e.stack || e))); page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  await page.addInitScript(() => { window.__test = true; }); await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForFunction(() => window.__hd && window.__frames > 2, null, { timeout: 30000 });
  return { page, errors, close: async () => { await b.close(); srv.close(); } };
}
