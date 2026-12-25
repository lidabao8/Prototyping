// Pages around the game: title, pause, stations, settings, photo mode, and the aids for reading.
const menu = (g, game) => { game.playing = false; game.pl.hp = 100; };
const fill = async (g, game) => { // saves a few stations with pictures
  const S = await import('../../src/saves.js'); localStorage.clear(); S.forget(); game.slot = null; const draw = game.draw;
  for (const [n, big, t] of [['Halcyon', 1, 8400], ['Test bed', 0, 900], ['Long shift', 1, 3300]]) { game.reset('giant', null); game.playing = true; game.slot = null; if (big) { g.big(); if (n === 'Long shift') for (const e of game.st.eqs.slice(-6)) game.st.remove(e); } game.time = t; game.name = n; game.ring = t - 400; game.draw = draw; for (let i = 0; i < 3; i++) { game.saveGame(); game.time += 310; } game.picT = null; game.frame(1 / 30); game.portrait(); game.saveGame(); }
  return S; };
module.exports = {
  titleown: async (g, game) => { await fill(g, game); game.playing = false; const sv = game.hasSave(); game.showStation(sv); game.ui.title(); g.go(2); },
  titlefoc: async (g, game) => { await fill(g, game); game.playing = false; game.showStation(game.hasSave()); game.ui.title(); g.go(2); g.key('ArrowDown'); g.key('ArrowDown'); },
  titlepad: (g, game) => { menu(g, game); g.pad(); game.ui.title(); g.go(2); g.padkey(13); g.go(2); g.after = () => g.nopad(); },
  pause2: async (g, game) => { await fill(g, game); game.ui.open('pause'); game.frame(1 / 30); },
  stations: async (g, game) => { await fill(g, game); game.ui.open('stations'); g.key('ArrowDown'); },
  stdel: async (g, game) => { const S = await fill(g, game); game.ui.sel = S.stations()[1].id; game.ui.ask = 'del'; game.ui.open('stations'); game.ui.ask = null; },
  setkeys: (g, game) => { game.ui.sp = 'keys'; game.ui.open('settings'); }, setpad: (g, game) => { game.ui.sp = 'pad'; game.ui.open('settings'); }, setpic: (g, game) => { game.ui.sp = 'pic'; game.ui.open('settings'); g.key('ArrowDown'); }, setview: (g, game) => { game.ui.sp = 'view'; game.ui.open('settings'); }, setread: (g, game) => { game.ui.sp = 'read'; game.ui.open('settings'); }, setsnd: (g, game) => { game.ui.sp = 'snd'; game.ui.open('settings'); },
  taken: (g, game) => { game.ui.open('taken', { id: 'x' }); g.key('ArrowDown'); }, away: (g, game) => { game.slot = null; game.ui.open('away'); },
  new: (g, game) => { menu(g, game); game.ui.title(); g.go(2); g.press('.menu button:has-text("New station")'); g.key('ArrowDown'); },
  halt: (g, game) => { game.stop('The game can not start', 'Error creating WebGL context.'); game.manual = false; const L = document.getElementById('load'); document.getElementById('ui').append(L); g.after = () => { document.body.append(L); L.className = 'gone'; }; },
  credits: (g, game) => game.ui.open('credits'),
  photo: (g, game) => { g.big(); g.sunT(true, 60); g.at([9, 5, -7], [-1, 1, 3]); g.go(10); game.photo.open(); g.go(2); },
  photodof: (g, game) => { g.big(); g.sunT(true, 60); g.at([1.1, 4.5, 1.3], [.8, 4.1, -1.9]); g.go(40); game.photo.open(); Object.assign(game.photo.s, { blur: .8, focus: .9 }); g.go(2); game.photo.toggle(); g.after = () => game.photo.close(); },
  photomono: (g, game) => { g.big(); g.sunT(true, 60); g.at([9, 5, -7], [-1, 1, 3]); g.go(10); game.photo.open(); Object.assign(game.photo.s, { film: 'mono', fid: 1, roll: 12 }); g.go(2); game.photo.toggle(); g.after = () => game.photo.close(); },
  hchud: (g, game) => { game.set.hc = true; game.set.cb = 'rg'; game.set.caps = true; game.applySet(); game.st.air.co2 = 1.9; game.st.T = 28; g.go(50); g.at([.3, .2, 1.3], [0, 0, -2]); g.go(3); g.late = () => { game.note('Hull puncture', 'Air is escaping. Find the jet of vapor and patch it.', 'bad'); game.cap('Alarm', -1); game.cap('Air rushes out', 1); }; g.after = () => { game.set.hc = false; game.set.cb = 'std'; game.set.caps = false; game.applySet(); }; },
  bigtext: (g, game) => { game.set.text = 1.4; game.applySet(); g.go(50); g.at([.3, .2, 1.3], [0, 0, -2]); g.go(3); g.after = () => { game.set.text = 1; game.applySet(); }; },
  bigbook: (g, game) => { game.set.text = 1.4; game.applySet(); game.ui.open('craft'); g.after = () => { game.set.text = 1; game.applySet(); }; },
  padhud: (g, game) => { g.pad(); g.big(); g.go(30); g.padkey(7); g.at([.8, .2, .2], [.8, .8, -1.9]); g.go(3); game.photo.close(); g.after = () => g.nopad(); },
};
