'use strict';
// Plays a whole game from the first mine to the supernova, by the same rules as
// a person: nothing is free and nothing is known at the start. Too slow for the
// ordinary tests. Run it with:  npm run play -- polar   or   npm run play -- fusion
const fs = require('node:fs'), path = require('node:path');
const FILES = ['util', 'data', 'world', 'belts', 'network', 'transport', 'engine', 'blueprint', 'fields', 'sim', 'save', 'burn'];
const read = (f) => fs.readFileSync(f, 'utf8').replace(/^'use strict';/, '');
const js = FILES.map(f => read(path.join(__dirname, '..', 'js', f + '.js'))).join('\n;\n') + '\n;\n' + read(path.join(__dirname, 'bot.js'));

const game = `
class Player {
  constructor(route, log, sim) {
    this.route = route; this.log = log;
    this.s = sim || new Sim({ seed: 7 });
    this.mods = {};                    // world -> list of { type, recipe, e, st }
    this.marks = [];
  }
  get t() { return Math.round(this.s.time); }
  say(x) { this.log('[' + Math.floor(this.t / 60) + ' min] ' + x); }
  map(w) { return this.s.maps[w]; }

  // run until something is true; explain what is missing if it takes too long
  until(what, test, limit) {
    const t0 = this.s.time;
    while (!test()) {
      this.s.run(1);
      if (Math.round(this.s.time) % 20 === 0) this.balance();
      if (this.s.time - t0 > (limit || 1500)) { this.say('STUCK: ' + what + '\\n' + this.why()); throw new Error('stuck: ' + what); }
    }
    const d = Math.round(this.s.time - t0);
    if (d > 5) this.say(what + ' (' + d + ' s)');
  }
  // stop making what there is plenty of, so the metal goes where it is short
  balance() {
    for (const m of this.s.mapList) if (m.hub) for (const e of m.list) {
      if (!e.r || m.hub.tier < 2 || !['parts', 'electronics', 'electronics_r', 'sc'].includes(e.recipe)) continue;
      const have = m.stock[Object.keys(e.r.out)[0]];
      if (have > 7000) e.on = false; else if (have < 5000) e.on = true;
    }
  }
  why() {
    const o = [];
    for (const m of this.s.mapList) {
      if (!m.hub) continue;
      o.push(m.id + ' stock ' + ITEM_KEYS.filter(k => m.stock[k] >= 1).map(k => k + ' ' + Math.floor(m.stock[k])).join(', ') + ' | queue ' + m.queue.length + ' missing ' + JSON.stringify(m.missing) + ' hot ' + (m.hot || 0).toFixed(2));
      for (const n of m.nets) o.push('  net ' + Math.round(n.supply) + ' / ' + Math.round(n.demand));
      const g = {};
      for (const e of m.list) if (!e.d.reach || e.type === 'hub') { const k = e.type + (e.tier > 1 ? e.tier : '') + (e.r ? ':' + e.recipe : e.dig ? ':' + e.dig : '') + ' ' + e.st + ' ' + (e.why || ''); g[k] = g[k] || [0, 0]; g[k][0] += e.mult; g[k][1] += e.util; }
      o.push('  ' + Object.keys(g).map(k => k + ' x' + g[k][0] + ' ' + g[k][1].toFixed(1)).join('; '));
    }
    for (const l of this.s.links.values()) o.push('  link ' + l.type + ' ' + l.ma + '>' + l.mb + ' ' + (l.built ? l.why : 'unbuilt') + ' rate ' + (l.rate || 0).toFixed(1));
    if (this.s.research) o.push('research ' + this.s.research.key + ' ' + JSON.stringify(this.s.research.paid) + ' of ' + JSON.stringify(TECHS[this.s.research.key].cost));
    const st = this.s.star; o.push('swarm ' + st.swarm.toFixed(0) + ' push ' + st.push.map(v => v.toExponential(2)));
    return o.join('\\n');
  }

  // ---------------- building ----------------
  // a station with machines round it, trading with the hub by drone
  module(w, type, recipe, opt) {
    const s = this.s, m = this.map(w), h = m.hub, o = opt || {};
    const R = RECIPES[recipe], ins = R ? Object.keys(R.in) : Object.keys(MACHINES[type].fuel || {}), outs = R ? Object.keys(R.out) : [];
    const slots = ins.map(k => ({ item: k, mode: 'request' })).concat(outs.map(k => ({ item: k, mode: 'supply' })));
    const near = o.near || h, a = (this.turn = (this.turn || 0) + 2.4), r = 10;
    const st = Bot.put(s, w, 'station', near.x + 2 + Math.cos(a) * r, near.y + 2 + Math.sin(a) * r, { slots, gap: 3 });
    const made = [];
    for (let i = 0; i < (o.n || 1); i++) {
      const e = Bot.put(s, w, type, st.x + 6, st.y + (i ? 5 * i : 0), { recipe, gap: 2 });
      this.link(w, st, e, ins, outs);
      Bot.wire(s, w, e);
      made.push(e);
    }
    Bot.wire(s, w, st);
    const q = { w, type, recipe, st, list: made };
    (this.mods[w] = this.mods[w] || []).push(q);
    return q;
  }
  link(w, st, e, ins, outs) {
    const s = this.s, tier = s.beltMax, solid = (k) => !ITEMS[k].fluid;
    const go = (a, b, kind) => { const r = s.connect(w, { m: a.id }, { m: b.id }, { kind, tier }); if (r.err) throw new Error(a.type + ' to ' + b.type + ' ' + kind + ': ' + r.err); };
    if (ins.some(solid)) go(st, e, 'belt');
    if (ins.some(k => !solid(k))) go(st, e, 'pipe');
    if (outs.some(solid)) go(e, st, 'belt');
    if (outs.some(k => !solid(k))) go(e, st, 'pipe');
  }
  mines(w, item, n) {
    const s = this.s, m = this.map(w), type = item === 'ice' ? 'drill' : 'mine';
    const e = Bot.dig(s, w, item, type, m.hub.x + 2, m.hub.y + 2);
    if (e.err) throw new Error(item + ' ' + e.err);
    // stand the station on the hub's side of the mine
    const dx = m.hub.x + 2 - e.x, dy = m.hub.y + 2 - e.y, d = Math.hypot(dx, dy) || 1;
    const st = Bot.put(s, w, 'station', e.x + dx / d * 6, e.y + dy / d * 6, { slots: [{ item, mode: 'supply' }], gap: 1 });
    const list = [e];
    this.link(w, st, e, [], [item]);
    for (let i = 1; i < (n || 1); i++) { const q = Bot.dig(s, w, item, type, st.x + 1, st.y + 1); if (q.err) break; this.link(w, st, q, [], [item]); list.push(q); }
    for (const q of list) Bot.wire(s, w, q);
    Bot.wire(s, w, st);
    // hop back to the hub if it is far
    let far = st;
    for (let guard = 0; guard < 12 && U.dist(far.x, far.y, m.hub.x, m.hub.y) > 28; guard++) {
      const D = U.dist(far.x, far.y, m.hub.x, m.hub.y), k = 22 / D;
      far = Bot.put(s, w, 'station', far.x + (m.hub.x - far.x) * k, far.y + (m.hub.y - far.y) * k, { slots: [], gap: 1 });
      Bot.wire(s, w, far);
    }
    const q = { w, type, recipe: item, st, list };
    (this.mods[w] = this.mods[w] || []).push(q);
    return q;
  }
  solar(w, n) { for (let i = 0; i < n; i++) { const m = this.map(w), e = Bot.put(this.s, w, 'solar', m.hub.x - 13, m.hub.y - 13, { gap: 0, tier: 1 }); Bot.wire(this.s, w, e); } }
  settle(what, w, limit) { this.until(what || 'built', () => (w ? [this.map(w)] : this.s.mapList).every(m => !m.queue.length), limit); }
  // keep enough power, and room for heat
  power(w) {
    const m = this.map(w), n = m.nets.reduce((a, b) => b.supply + b.demand > a.supply + a.demand ? b : a, { supply: 0, demand: 0 });
    return n.supply - n.demand;
  }
  upgradeAll(w, tier, pick) {
    const s = this.s, m = this.map(w);
    for (const e of m.ents.values()) if (e.built && e.tier < tier && !e.d.link && (!pick || pick(e))) s.upgrade(e, tier);
    if (!pick) for (const q of m.segs.values()) if (q.tier < s.beltMax) s.upgradeSeg(m, q, s.beltMax);
  }
  // put radiators where it is too hot
  cool(w, tier, type) {
    const s = this.s, m = this.map(w);
    for (let round = 0; round < 12; round++) {
      s.run(3);
      const hot = m.list.filter(e => e.cooling < 0.97).sort((a, b) => a.cooling - b.cooling)[0];
      if (!hot) return;
      Bot.put(s, w, type || 'radiator', hot.x, hot.y, { gap: 0, tier: tier || 1 });
      this.settle('radiators on ' + w, w);
    }
  }
  // enough solar fields for what is drawn, and a margin
  sunny(w, margin, tier) {
    const m = this.map(w), t = tier || Math.min(this.s.tierMax, 2), each = 150 * TIERS[t].rate * m.def.sun;
    let short = -this.power(w) + margin;
    for (let i = 0; i < 60 && short > 0; i++) { const e = Bot.put(this.s, w, 'solar', m.hub.x - 13, m.hub.y - 13, { gap: 0, tier: t }); Bot.wire(this.s, w, e); short -= each; }
  }
  learn(list, limit) {
    for (const k of list) {
      if (this.s.techs[k]) continue;
      this.s.startResearch(k);
      this.until('learned ' + k, () => this.s.techs[k], limit || 2400);
    }
  }
}
`;
module.exports = { js, game };

if (require.main === module) {
  const stop = process.argv.includes('--until') ? process.argv[process.argv.indexOf('--until') + 1] : null;
  const script = read(path.join(__dirname, 'play-script.js'));
  const arg = (k) => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null;
  // --until NAME stops early; --save FILE keeps the game at the Sun; --load FILE carries on from there
  const from = arg('--load') ? fs.readFileSync(arg('--load'), 'utf8') : '';
  const run = new Function('route', 'log', 'stop', 'from', `${js}\n;${game}\n;${script}\n;return from ? (stop === 'burn' ? burn(new Player(route, log, Save.parse(from)), { }) : ending(new Player(route, log, Save.parse(from)), stop, log)) : play(route, log, stop);`);
  const t0 = Date.now();
  try { const r = run(process.argv[2] || 'polar', (x) => console.log(x), stop || (arg('--save') ? 'sun' : null), from); if (arg('--save')) fs.writeFileSync(arg('--save'), r); else { console.log(JSON.stringify(r)); if (r && r.win === false) process.exitCode = 1; } } catch (e) { console.log(e.stack.split('\n').slice(0, 5).join('\n')); process.exitCode = 1; }
  console.log(`${Math.round((Date.now() - t0) / 1000)} s of real time`);
}
