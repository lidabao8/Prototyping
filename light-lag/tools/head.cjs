// Runs the full game in Node on a software canvas. It presses real buttons and takes real pictures.
// Needs @napi-rs/canvas (set LL_CANVAS to its folder when it is not next to the game).
const path = require('path'), fs = require('fs'), nc = require(process.env.LL_CANVAS || '@napi-rs/canvas');
const dir = path.join(__dirname, '..');
for (const w of [400, 600, 800]) nc.GlobalFonts.registerFromPath(path.join(dir, 'fonts', 'national-park-latin-' + w + '-normal.woff2'), 'NP' + w);
const mem = {}; globalThis.localStorage = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
globalThis.LL = { font: (size, w) => size + 'px NP' + (w || 400), makeCanvas: (w, h) => nc.createCanvas(w, h) };
const LL = require('./load.cjs')(), ui = LL.ui;
class Head {
  constructor(W, H, d) { this.pw = W; this.ph = H; this.d = d || 1; this.cv = nc.createCanvas(W * this.d, H * this.d); this.g = this.cv.getContext('2d'); this.LL = LL; this.ui = ui; this.mem = mem; }
  frame(dt) { const f = LL.uiScale(this.pw, this.ph), s = f * this.d; this.W = this.pw / f; this.H = this.ph / f; ui.s = s; this.g.setTransform(s, 0, 0, s, 0, 0); ui.begin(this.g, this.W, this.H, s, dt === undefined ? 1 / 60 : dt); LL.app.frame(this.g, this.W, this.H, dt === undefined ? 1 / 60 : dt); ui.end(); }
  frames(n, dt) { for (let i = 0; i < n; i++) this.frame(dt); }
  move(x, y) { ui.mx = x; ui.my = y; this.frame(); }
  clickAt(x, y) { this.move(x, y); this.frame(); ui.down = ui.press = true; this.frame(); ui.down = false; ui.release = true; this.frame(); this.frame(); }
  click(id) { this.frame(); const r = ui.rects[id]; if (!r) throw new Error('no control ' + id + ' on ' + LL.app.screen + ' (has: ' + Object.keys(ui.rects).join(' ') + ')'); if (r.off) throw new Error('control is off: ' + id); this.clickAt(r.x + r.w / 2, r.y + r.h / 2); }
  has(id) { return !!ui.rects[id] && !ui.rects[id].off; }
  key(k, o) { ui.keys.push(Object.assign({ key: k }, o)); this.frame(); this.frame(); }
  map(x, y) { const c = LL.G.cam; this.clickAt(c.X(x), c.Y(y)); }
  shot(name) { const o = process.env.LL_OUT || '/tmp/shots'; fs.mkdirSync(o, { recursive: true }); fs.writeFileSync(path.join(o, name + '.png'), this.cv.toBuffer('image/png')); }
}
module.exports = { Head, LL, mem };
