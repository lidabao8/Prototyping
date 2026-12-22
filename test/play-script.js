// The order in which the scripted player does things. See play.js.
function play(route, log, stop) {
  const p = new Player(route, log), s = p.s, E = 'earth';
  // ---- Earth, by hand: belts straight into the hub
  const m = p.map(E), hub = m.hub;
  const mine = Bot.dig(s, E, 'ore', 'mine', hub.x, hub.y), sm = Bot.put(s, E, 'smelter', (mine.x + hub.x) / 2, (mine.y + hub.y) / 2);
  Bot.join(s, E, mine, sm); Bot.join(s, E, sm, hub);
  Bot.wire(s, E, mine); Bot.wire(s, E, sm); p.solar(E, 2);
  p.settle('first metal line', E);
  const mine2 = Bot.dig(s, E, 'ore', 'mine', mine.x, mine.y), si = Bot.put(s, E, 'smelter', (mine2.x + hub.x) / 2 + 3, (mine2.y + hub.y) / 2 + 3, { recipe: 'silicon' });
  Bot.join(s, E, mine2, si); Bot.join(s, E, si, hub); Bot.wire(s, E, mine2); Bot.wire(s, E, si); p.solar(E, 2);
  p.settle('first silicon line', E);
  const fab = Bot.put(s, E, 'fabricator', hub.x + 8, hub.y - 5); Bot.join(s, E, hub, fab); Bot.join(s, E, fab, hub); Bot.wire(s, E, fab); p.solar(E, 1);
  const chip = Bot.put(s, E, 'chipfab', hub.x - 9, hub.y + 6); Bot.join(s, E, hub, chip); Bot.join(s, E, chip, hub); Bot.wire(s, E, chip); p.solar(E, 2);
  p.settle('parts and chips', E);
  const lab = Bot.put(s, E, 'lab', hub.x - 8, hub.y - 5); Bot.wire(s, E, lab); p.solar(E, 1);
  p.settle('a lab', E);
  // ---- drones, then more of everything
  p.learn(['drones']);
  p.mines(E, 'ore', 2); p.solar(E, 2); p.settle('ore by drone', E);
  p.module(E, 'smelter', 'smelt', { n: 2 }); p.solar(E, 4); p.settle('more metal', E);
  p.learn(['overclock']);
  p.mines(E, 'ore', 3); p.mines(E, 'ore', 3); p.solar(E, 4); p.settle('more ore', E);
  p.module(E, 'smelter', 'silicon', { n: 1 }); p.solar(E, 2); p.settle('more silicon', E);
  p.mines(E, 'rare', 1); p.module(E, 'chipfab', 'electronics', { n: 1 }); p.solar(E, 4); p.settle('rare elements and chips', E);
  p.learn(['carbothermic', 'belts2', 'doping', 'superconductors']);
  p.mines(E, 'ore', 3); p.module(E, 'smelter', 'smelt', { n: 2 }); p.solar(E, 5); p.settle('more metal again', E);
  p.module(E, 'chipfab', 'electronics_r', { n: 1 }); p.module(E, 'chipfab', 'sc', { n: 2 }); p.module(E, 'fabricator', 'parts', { n: 1 }); p.solar(E, 8);
  p.settle('superconductors', E);
  if (stop === 'early') { log(p.why()); return p.t; }
  // ---- off the Earth
  p.learn(['swarmbots', 'grid', 'fission', 'rockets', 'drones2']);
  p.mines(E, 'ice', 1); p.module(E, 'refinery', 'propellant', { n: 1 });
  const pad = Bot.put(s, E, 'pad', hub.x + 12, hub.y + 10, { gap: 2 }); Bot.wire(s, E, pad); p.solar(E, 6);
  p.settle('a launch pad', E);
  if (stop === 'pad') { log(p.why()); return p.t; }
  // ---- Mercury: sunlight and metal
  const Q = 'mercury';
  for (const k of Object.keys(SITE_KIT.cost)) p.until('goods for a hub: ' + k, () => m.stock[k] >= SITE_KIT.cost[k] + 20);
  const land = s.addMap(Q).landing, x = s.expedition(Q, land.x, land.y);
  if (x.err) throw new Error(x.err);
  p.until('landed on Mercury', () => p.map(Q).hub);
  const q = p.map(Q), qh = q.hub, r = s.planLink('rocket', pad, qh);
  s.addLink('rocket', pad.id, qh.id, r);
  p.settle('a rocket line', E);
  const base = (w) => {
    p.solar(w, 2); p.mines(w, 'ore', 2); p.module(w, 'smelter', 'smelt', { n: 2 }); p.settle('metal on ' + w, w);
    p.module(w, 'fabricator', 'parts', { n: 1 }); p.solar(w, 2); p.settle('parts on ' + w, w);
    p.mines(w, 'ore', 2); p.module(w, 'smelter', 'silicon', { n: 1 }); p.module(w, 'smelter', 'smelt', { n: 2 }); p.solar(w, 2); p.settle('silicon on ' + w, w);
    p.mines(w, 'rare', 1); p.module(w, 'chipfab', 'electronics_r', { n: 2 }); p.module(w, 'chipfab', 'sc', { n: 2 }); p.solar(w, 4); p.settle('chips on ' + w, w);
    p.mines(w, 'ore', 3); p.module(w, 'smelter', 'smelt', { n: 3 }); p.module(w, 'fabricator', 'parts', { n: 2 }); p.solar(w, 2); p.settle('more on ' + w, w);
    for (let i = 0; i < 3; i++) Bot.wire(s, w, Bot.put(s, w, 'lab', p.map(w).hub.x - 10, p.map(w).hub.y - 8)); p.solar(w, 1); p.settle('labs on ' + w, w);
  };
  base(Q);
  if (stop === 'mercury') { log(p.why()); return p.t; }
  // ---- bigger machines
  p.learn(['radiators', 'mk2', 'labs2']);
  s.upgrade(qh, 2); s.upgrade(hub, 2);
  p.upgradeAll(Q, 2, e => e.type === 'solar'); p.settle('better solar fields', Q);
  p.upgradeAll(Q, 2, e => e.type === 'mine' || e.d.slots); p.settle('better mines', Q);
  p.upgradeAll(Q, 2, e => e.type === 'smelter'); p.settle('better smelters', Q);
  p.upgradeAll(Q, 2); p.settle('second generation on Mercury', Q);
  p.sunny(Q, 8000); p.settle('more power', Q); p.cool(Q, 2);
  if (stop === 'mk2') { log(p.why()); return p.t; }
  // ---- the swarm
  p.learn(['driver', 'isotopes', 'foil', 'motors']);
  p.mines(Q, 'ore', 3); p.upgradeAll(Q, 2); p.module(Q, 'foilmill', 'foil', { n: 1 }); p.settle('foil', Q);
  p.upgradeAll(Q, 2);
  p.learn(['swarm']);
  const throwers = p.module(Q, 'launcher', 'collectors', { n: 2 }); p.settle('a swarm launcher', Q); p.upgradeAll(Q, 2); p.sunny(Q, 20000); p.settle('launching faster', Q); p.cool(Q, 2);
  p.until('ten thousand collectors', () => s.star.swarm > 1e4);
  if (stop === 'swarm') { log(p.why()); return p.t; }
  // ---- close orbit round the Sun, supplied by mass driver
  const S = 'sun', qpad = Bot.put(s, Q, 'pad', qh.x + 14, qh.y - 12, { gap: 2 }), drv = Bot.put(s, Q, 'driver', qh.x - 18, qh.y + 4, { gap: 2, slots: [] });
  Bot.wire(s, Q, qpad); Bot.wire(s, Q, drv); p.settle('a pad and a mass driver', Q);
  for (const k of Object.keys(SITE_KIT.cost)) p.until('goods for the Sun: ' + k, () => q.stock[k] >= SITE_KIT.cost[k] + 20);
  const y = s.expedition(S, s.addMap(S).landing.x, s.addMap(S).landing.y); if (y.err) throw new Error(y.err);
  p.until('a hub at the Sun', () => p.map(S).hub);
  const sun = p.map(S), sh = sun.hub, cat = Bot.put(s, S, 'catcher', sh.x + 8, sh.y, { slots: [] }); Bot.wire(s, S, cat);
  p.settle('a catcher', S);
  const d = s.addLink('driver', drv.id, cat.id); if (d.err) throw new Error(d.err);
  p.settle('goods thrown to the Sun', Q); s.upgrade(sh, 2);
  return ending(p, stop, log);
}

// everything after the first hub at the Sun; can also start from a saved game
function ending(p, stop, log) {
  const s = p.s, m = p.map('earth'), q = p.map('mercury'), sun = p.map('sun');
  const one = (w, t) => [...p.map(w).ents.values()].find(e => e.type === t);
  if (stop === 'sun') return Save.text(s);
  const c = { Q: 'mercury', S: 'sun', E: 'earth', q, m, sun, sh: sun.hub, drv: one('mercury', 'driver'), cat: one('sun', 'catcher'), stop, log };
  return p.route === 'polar' ? polar(p, c) : fusion(p, c);
}

function more(p, c) {
  const { Q, E } = c;
  // carbon fiber from Earth, and a wider base on Mercury
  p.learn(['fibre']);
  p.mines(E, 'carbon', 2); p.module(E, 'mill', 'composites', { n: 2 }); p.solar(E, 6); p.settle('composites', E);
  p.upgradeAll(E, 2, e => e.dig === 'carbon' || e.dig === 'ice' || e.type === 'mill' || e.type === 'refinery' || e.type === 'pad' || e.type === 'station' || e.type === 'solar'); p.settle('a bigger Earth', E, 6000);
  p.mines(Q, 'ore', 3); p.mines(Q, 'ore', 3); p.mines(Q, 'rare', 1);
  p.mines(Q, 'ore', 3); p.module(Q, 'smelter', 'silicon', { n: 3 });
  p.module(Q, 'smelter', 'smelt', { n: 3 }); p.module(Q, 'smelter', 'smelt', { n: 3 }); p.module(Q, 'chipfab', 'sc', { n: 3 }); p.module(Q, 'fabricator', 'parts', { n: 2 }); p.upgradeAll(Q, 2);
  p.settle('a wider base', Q); p.sunny(Q, 20000); p.settle('power for it', Q); p.cool(Q, 2);
}

function third(p, Q) {
  p.upgradeAll(Q, 3, e => e.type === 'mine' || e.type === 'station' || e.type === 'solar' || e.type === 'hub'); p.settle('third generation mines', Q, 9000);
  p.upgradeAll(Q, 3, e => e.type === 'smelter' || e.type === 'chipfab' || e.type === 'fabricator'); p.settle('third generation works', Q, 9000);
  p.sunny(Q, 50000, 3); p.settle('sunlight for it', Q); p.cool(Q, 3);
}

// jets over the north pole, each with its own intake
function polar(p, c) {
  const s = p.s, { Q, S, q, sun, sh } = c, C = 0, H = sun.h / 2 - 34;
  p.learn(['lifting', 'nozzles']);
  more(p, c);
  p.learn(['swarmlife', 'mk3', 'belts3'], 6000);
  third(p, Q);
  p.learn(['nozzles2'], 6000);
  if (c.stop === 'nozzles') { c.log(p.why()); return p.t; }
  s.upgrade(c.drv, 2); s.upgrade(c.cat, 2);
  const jets = [], pairs = 7;
  for (const k of ['parts', 'sc']) sun.keep[k] = 2000;
  for (let i = 0; i < 9; i++) Bot.wire(s, S, Bot.put(s, S, 'sreceiver', C + 40, H + 30, { tier: 3 }));
  p.settle('stellar receivers', S, 9000);
  for (let i = 0; i < pairs; i++) {
    const j = Bot.put(s, S, 'polarjet', C - 40 + i * 14, H + 24, { tier: 3, gap: 2 }), t = Bot.put(s, S, 'intake', j.x, j.y + 14, { tier: 3, gap: 2 });
    Bot.join(s, S, t, j, { tier: 3 }); Bot.wire(s, S, j); Bot.wire(s, S, t);
    for (const y of [4, 11]) Bot.put(s, S, 'sradiator', j.x + 6, j.y + y, { tier: 2, gap: 0 });
    p.settle('jet ' + (i + 1), S, 9000); jets.push(j);
  }
  p.cool(S, 2, 'sradiator');
  if (c.stop === 'jets') { c.log(p.why()); return p.t; }
  if (c.stop === 'ready') return Save.text(s);
  return burn(p, c);
}

function burn(p, c) {
  const s = p.s;
  p.until('stores at the Sun', () => p.map('sun').stock.parts > 1000 && p.map('sun').stock.sc > 500, 6000);
  const built = p.t;
  for (const m of s.mapList) for (const e of m.ents.values()) e.on = true;
  s.run(120);
  const b = new Burn(s);
  while (!b.work(1000));
  b.used = true;
  p.say('burn: push ' + (b.plan.after / s.star.mass).toExponential(2) + ' m/s2, swarm ' + Math.round(b.plan.swarm) + '. ' + b.plan.why.join(' '));
  while (!b.step(10000));
  b.stop();
  const n = s.star.nova;
  p.say(n.grade + ', ' + n.gap.toFixed(1) + ' pc away');
  return { route: p.route, minutes: Math.round(built / 60), gap: n.gap, grade: n.grade, win: n.win };
}

// twin-jet engines on their own helium
function fusion(p, c) {
  const s = p.s, { Q, S, E, sun } = c, C = 0, H = sun.h / 2 - 34;
  p.learn(['fusion', 'lifting']);
  more(p, c);
  p.learn(['swarmlife', 'mk3', 'belts3'], 6000);
  third(p, Q);
  p.mines(Q, 'ore', 3); p.module(Q, 'separator', 'volatiles', { n: 1 }); p.module(Q, 'yard', 'cores', { n: 1 }); p.settle('fusion cores', Q, 6000);
  p.upgradeAll(Q, 3, e => e.type === 'mine' || e.type === 'separator' || e.type === 'station'); p.settle('more helium', Q, 6000);
  p.upgradeAll(Q, 3, e => e.type === 'yard'); p.settle('more cores', Q, 6000); p.sunny(Q, 50000, 3); p.settle('sunlight', Q); p.cool(Q, 3);
  p.upgradeAll(E, 3, e => e.dig === 'carbon' || e.type === 'mill' || e.type === 'pad' || e.type === 'solar'); p.settle('more composites', E, 9000);
  p.learn(['radiators2', 'hefusion', 'nozzles', 'twinjet'], 9000);
  if (c.stop === 'techs') { c.log(p.why()); return Save.text(s); }
  s.upgrade(c.drv, 3); s.upgrade(c.cat, 3); s.upgrade(sun.hub, 3);
  sun.keep.parts = 3000; sun.keep.sc = 3000; sun.keep.cores = 300;
  const put = (t, x, y, o) => { const e = Bot.put(s, S, t, x, y, Object.assign({ tier: 3, gap: 2 }, o)); if (e.d.power) Bot.wire(s, S, e); return e; };
  const pipe = (a, b) => Bot.join(s, S, a, b, { tier: 3, kind: 'pipe' });
  put('sreceiver', C + 42, H + 30); put('sreceiver', C + 42, H + 38);
  const re = put('sreactor', C + 30, H + 12), sp = put('separator', C + 22, H + 26, { recipe: 'separation' }), it = put('intake', C + 14, H + 36);
  pipe(it, sp); pipe(sp, re); put('sradiator', re.x + 8, re.y, { gap: 0 });
  p.settle('the first reactor', S, 9000);
  const re2 = put('sreactor', C - 40, H + 12), sp2 = put('separator', C - 28, H + 26, { recipe: 'separation' }), it2 = put('intake', C - 18, H + 36);
  pipe(it2, sp2); pipe(sp2, re2); put('sradiator', re2.x - 5, re2.y, { gap: 0 });
  for (let i = 0; i < 5; i++) {
    const j = put('twinjet', C - 24 + i * 11, H + 10), t = put('intake', j.x, H + 24);
    pipe(t, j); put('sradiator', j.x + 7, j.y + 8, { gap: 0 });
    p.settle('engine ' + (i + 1), S, 9000);
  }
  if (c.stop === 'ready') return Save.text(s);
  return burn(p, c);
}
