// Scenes for the interface. Look at NAME.ui.png.
const path = require('path'), { pathToFileURL } = require('url'), src = f => import(pathToFileURL(path.join(__dirname, '../../src', f)).href);
const kit = game => Object.assign(game.pl.inv, { scrap: 128, polymer: 46, foil: 30, wire: 20, alloy: 12, ice: 9, titanium: 6, steel: 11, chip: 3, lithium: 2, glass: 8, seedp: 2 });
const sheet = async (g, game, name) => { game.playing = false; game.ui.title(); g.go(2); const b = [...g.$$('.title .menu button')].find(q => q.textContent.startsWith(name)); b.dispatchEvent(new g.Ev('click')); await g.sleep(60); };
module.exports = {
  newst: (g, game) => sheet(g, game, 'New station'), controls: (g, game) => sheet(g, game, 'Controls'),
  locker: (g, game) => { g.big(); kit(game); const e = g.eq('locker'); Object.assign(e.st.inv, { scrap: 40, ice: 12, ration: 6, titanium: 14 }); game.ui.open('locker', e); },
  furnace: (g, game) => { g.big(); kit(game); const e = g.eq('furnace'); e.st.out = { alloy: 3 }; e.st.t = .4; g.go(4); game.ui.open('proc', e); },
  bench: (g, game) => { g.big(); kit(game); game.known.alloy = 1; game.ui.open('research', g.eq('research')); }, designs: (g, game) => { kit(game); game.known.alloy = 1; game.ui.open('research'); },
  free: (g, game) => { g.at([.3, .2, 1.3], [0, 0, -2]); g.go(4); game.nolock = false; document.pointerLockElement = null; },
  // the worst case for the right edge: many lamps, and many notes
  alerts: (g, game) => { g.big(); const S = game.st; S.air.co2 = 2; S.air.o2 = 15; S.T = 29; S.bat = 0; S.water = 0; S.alt = 300; S.eqs[2].hp = 0; g.at([.3, .2, 1.3], [0, 0, -2]); g.go(6); Object.assign(S.air, { co2: 2, o2: 15 }); S.puncture(S.cell(0, 0, 0), 1, .82, .2, 1.3); g.go(4); g.late = () => { game.ui.note('Hull puncture', 'Find the hiss. Hold a patch on the hole.', 'bad'); game.ui.note('Power is low', 'Switch off machines that you do not need, or wait for sunrise.'); game.ui.note('Autosaved'); game.gain({ scrap: 2, alloy: 4 }); }; },
  // markers in the corners and at the edges
  marks: async (g, game) => { const { SYS } = await src('machines.js'), C = game.cam, at = (x, y) => { C.updateMatrixWorld(); return C.position.clone().set(x, y, .99).unproject(C); }; g.big(); game.st.air.co2 = 1.6; g.at([11, 7, -9], [-1, 1, 4]); g.go(20); game.st.T = 29; const y = { mark: () => ({ a: [at(-1.5, 1.4), 'Nuclear tug 1240 m'], b: [at(1.5, 1.4), 'Dead satellite 86 m'], c: [at(-1.5, -1.4), 'Repair drone 14 m'], d: [at(1.5, -1.4), 'Boulder 42 m'], e: [at(0, -1.4), 'Flight recorder 9 m'], f: [at(-.5, .8), 'Drill core 21 m'], g: [at(1.45, -1.5), 'Ice 9 m'], h: [at(-1.6, 1.3), 'Dead module 30 m'] }) }; SYS.push(y); g.after = () => { SYS.splice(SYS.indexOf(y), 1); for (const k in game.ui.mk) { game.ui.mk[k].remove(); delete game.ui.mk[k]; } }; },
  // the bright side of the planet behind the lower gauges
  bright: (g, game) => { game.time = 100; g.at([0, 6, -12], [2, -30, 10]); g.go(30); g.late = () => game.gain({ scrap: 2 }); },
  carry: (g, game) => { g.big(); kit(game); game.hands.select(1); game.hands.setBuild('solar'); g.at([5.5, 1, -4], [0, 0, 4]); g.go(30); },
};
