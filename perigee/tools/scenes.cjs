// Pictures of set scenes, drawn in software. Usage: node tools/scenes.cjs [--size=1280x720] [--out=DIR] day night wreck ...
// For each NAME it writes NAME.jpg (the 3D view, with no interface), NAME.ui.png (with the interface, see headless/paint.cjs), and NAME.html (for a browser).
// It prints text and boxes that are cut or run out of the window. --raw=1 leaves out the 3D picture and shows the interface on gray.
// More scenes live in tools/scenes/*.cjs. Each file exports { NAME: (g, game) => { ... } }. Notes fade after a few seconds of real time, so set g.late = () => { ... } to post them after the drawing. g.after runs when the scene ends. g has go, big, sunT, at, site, put, look, key, press, and the rest of start.cjs.
const start = require('./headless/start.cjs'), { paint, sheets } = require('./headless/paint.cjs'), { cv } = require('./headless/dom.cjs'), fs = require('fs'), path = require('path'), os = require('os');
(async () => {
  const arg = process.argv.slice(2), opt = Object.fromEntries(arg.filter(a => a.startsWith('--')).map(a => a.slice(2).split('='))), want = arg.filter(a => !a.startsWith('--')), [width, height] = (opt.size || '1280x720').split('x').map(Number), out = opt.out || path.join(os.tmpdir(), 'perigee');
  fs.mkdirSync(out, { recursive: true });
  const perf = opt.perf && require('./perf.cjs'); perf && perf.watch(); // tools/perf.cjs measures the scenes in place of drawing them
  const g = await start({ width, height, gfx: +(opt.gfx ?? 1) }), { game, put, look } = g, draw = game.draw.bind(game);
  game.ui.t.remove(); game.ui.t = null; await game.begin(null, 'giant');
  g.go = (n, dt = 1 / 30) => { game.draw = () => { }; for (let i = 0; i < n; i++) game.frame(dt); game.draw = draw; game.black = 0; }; // runs n frames without drawing
  g.at = (a, b) => { put(...a); look(b); };
  g.sunT = (v, off = 0) => { for (let t = 700; t < 1300; t += 2) if ((game.sky.visAt(t) > .5) === v && (game.sky.visAt(t - 2) > .5) !== v) { game.time = t + off; return; } };
  g.eq = t => game.st.eqs.find(e => e.type === t);
  g.big = () => {
    const s = game.st, c = (x, y, z) => s.cell(x, y, z);
    for (const q of [[0, 1, 0], [-1, 0, 0], [0, 0, -1]]) s.add(...q, 'module', { win: q[2] ? { 5: 1 } : q[0] ? {} : { 2: 1 } }); s.add(0, 0, 3, 'truss'); s.rebuild();
    for (const [t, x, y, z, d, sl] of [['water', 0, 1, 0, 5, 0], ['o2gen', 0, 1, 0, 5, 1], ['hydro', 0, 1, 0, 1, 0], ['hydro', 0, 1, 0, 1, 1], ['hydro', 0, 1, 0, 1, 2], ['furnace', 0, 1, 0, 4, 0], ['research', 0, 1, 0, 4, 1], ['nav', -1, 0, 0, 1, 0], ['galley', -1, 0, 0, 5, 0], ['heater', -1, 0, 0, 5, 1], ['locker', -1, 0, 0, 4, 0], ['bunk', -1, 0, 0, 4, 3], ['solar', 0, 0, 2, 1], ['solar', 0, 0, 3, 0], ['solar', 0, 0, 3, 1], ['radiator', 0, 0, 1, 2], ['radiator', 0, 0, 2, 2], ['net', -1, 0, 0, 3], ['dish', 0, 1, 0, 0], ['thruster', 0, 0, 3, 4], ['laser', -1, 0, 0, 2], ['tank', 0, 0, 2, 3], ['rtg', 0, 0, 3, 3]]) s.place(t, c(x, y, z), d, sl || 0, 0, true);
    s.eqs.filter(e => e.type === 'hydro').forEach((e, i) => { e.st.p = { seed: i ? 'seedl' : 'seedp', t: .3 + i * .3 }; }); g.eq('water').st.ice = 4; const f = g.eq('furnace'); f.st.r = 0; f.st.n = 9; s.bat = 9; s.prop = 50;
  };
  g.site = (t, p) => { game.world.dropSite(); const s = game.world.makeSite(t); s.g.position.set(...p); s.hold = true; s.v = 0; if (s.hull) s.hull.off.copy(s.g.position).add(s.hc); return s; };
  const mats = () => Object.assign(game.pl.inv, { scrap: 30, polymer: 30, foil: 30, wire: 20, alloy: 3, ice: 4 });
  const S = {
    title: () => { game.playing = false; game.pl.hp = 100; game.ui.title(); g.go(2); },
    day: () => { g.big(); game.time = 100; g.at([11, 7, -9], [-1, 1, 4]); g.go(60); },
    night: () => { g.big(); g.sunT(false, 60); g.at([9, 5, -7], [-1, 1, 3]); g.go(60); },
    rise: () => { g.big(); g.sunT(true, 6); g.at([9, 3, -9], [-2, 1.5, 4]); g.go(20); },
    hydro: () => { g.big(); g.at([1.1, 4.5, .5], [-1.9, 4.5, -.2]); g.go(60); },
    storm: () => { g.sunT(false, 60); g.at([0, -6, -12], [-3, -30, -40]); g.go(30); },
    wreck: () => { g.site('module', [20, 0, 0]); game.pl.tools.cutter = 1; game.hands.select(2); g.at([13, 2.5, -13], [20, 0, 0]); g.go(60); },
    rock: () => { g.site('rock', [22, 0, 0]); game.pl.tools.cutter = 1; game.hands.select(2); g.at([12, 3, -9], [22, 0, 0]); g.go(60); },
    rocknear: () => { g.site('rock', [22, 0, 0]); g.at([14.5, 2, -3], [22, 0, 0]); g.go(40); },
    sat: () => { g.site('sat', [20, 0, 0]); g.at([14, 3, -6], [20, 0, 0]); g.go(60); },
    sweep: () => { mats(); game.hands.select(1); game.hands.setBuild('module'); g.at([6.5, 3.2, -6], [0, 2.2, 0]); g.go(40); game.m.click = true; game.frame(1 / 30); g.go(14); },
    leak: () => { const l = game.st.puncture(game.st.cell(0, 0, 0), 1, .82, .2, 1.3); put(.9, .5, .6); look(l.pos); g.go(60); },
    net: () => { g.big(); g.at([-9, -3, -9], [-4, -2.5, 0]); g.go(300); g.at([-9, -4, -8], [-4, -4.5, 0]); g.go(3); },
    shower: () => { g.big(); game.world.showerT = .1; g.at([8, 1, 2], [4, 1, -30]); g.go(130); },
    dark: () => { g.big(); game.st.eqs.forEach(e => { if (['battery', 'solar', 'rtg'].includes(e.type)) e.hp = 0; }); game.st.bat = 0; g.at([1.2, .2, 1.2], [-4, 0, -1]); g.go(90); },
    earth: async () => { await game.setWorld('earth'); game.reset('earth', null); g.big(); game.time = 90; g.at([11, 8, -9], [-1, 0, 4]); g.go(60); },
    hud: () => { game.st.air.co2 = 1.6; game.st.T = 28; g.go(50); g.at([.3, .2, 1.3], [0, 0, -2]); g.go(3); g.late = () => game.gain({ scrap: 2 }); },
    craft: () => { mats(); game.ui.open('craft'); }, build: () => { mats(); game.known.alloy = 1; game.ui.open('build'); }, station: () => { g.big(); g.go(30); game.ui.open('station'); }, navp: () => { g.big(); g.go(60); game.ui.open('nav', g.eq('nav')); },
    pause: () => game.ui.open('pause'), dead: () => { g.go(40); game.hurt(500, 'Your suit ran out of oxygen'); },
  };
  const dir = path.join(__dirname, 'scenes'); if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith('.cjs')) Object.assign(S, require(path.join(dir, f)));
  if (!want.length) { console.log(Object.keys(S).join(' ')); process.exit(); }
  const css = ['style.css', ...fs.readdirSync(path.join(__dirname, '../css')).map(f => 'css/' + f)].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n').replace(/url\((?:\.\.\/)?(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, '..', f)).toString('base64')})`);
  for (const n of want) {
    if (!S[n]) { console.log('No scene ' + n); continue; }
    const t = Date.now(); if (game.world_ !== 'giant') await game.setWorld('giant');
    g.after?.(); g.after = g.late = null; game.nolock = true; game.ui.close(false); game.ui.t?.remove(); game.ui.t = null; g.$('#dead')?.remove(); g.$$('#notes>*').forEach(e => e.remove()); game.reset('giant', null); Object.assign(game, { time: 60, playing: true, lampOn: null, exp: 1, black: 0 }); game.hands.select(0);
    await S[n](g, game); game.draw = draw; await g.sleep(700); for (let i = 0; i < 2; i++) { game.black = 0; game.frame(1 / 60); }
    if (perf) { const o = { name: n, ...await perf.view(g, game, +opt.by), gpu: +opt.gpu ? perf.gpu(g, game) : undefined }; console.log('PERF ' + JSON.stringify(o)); continue; }
    g.late?.(); g.shot(path.join(out, n + '.jpg'));
    fs.writeFileSync(path.join(out, n + '.html'), `<!doctype html><meta charset="utf-8"><title>${n}</title><style>${css}\n*{animation:none!important;transition:none!important}</style><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(out, n + '.jpg')).toString('base64')}" style="position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover"><div id="ui">${g.ui()}</div>`);
    const pic = await paint(document.getElementById('ui'), { width, height, css: sheets(), background: opt.raw ? '#59636a' : await cv.loadImage(path.join(out, n + '.jpg')), hover: opt.hover && g.$(opt.hover) }); fs.writeFileSync(path.join(out, n + '.ui.png'), pic.toBuffer('image/png')); if (pic.unknown.length) console.log('  CSS that the painter does not know:', pic.unknown.join(', ')); for (const l of pic.over) console.log('  ' + l);
    console.log(n, ((Date.now() - t) / 1000).toFixed(1) + ' s');
  }
  if (g.errs.length) console.log(g.errs); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
