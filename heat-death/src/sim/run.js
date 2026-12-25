// One mission in progress: the world, the player ship, the objectives, the speech and the script.
import { World, DT } from './world.js';
import { makeAI } from './ai.js';
import { exposure } from './sensors.js';
import { hyp } from './util.js';
import { resetIds } from './ship.js';

export class Run {
  constructor(mission, o = {}) {
    resetIds();
    this.mission = mission;
    this.opts = o;
    this.world = new World({ seed: o.seed || mission.seed || 7, radius: mission.radius || 45, skill: o.skill ?? 1 });
    this.objectives = [];
    this.lines = [];                 // speech for the interface: { who, text, t }
    this.state = 'play';             // play, win, lose
    this.reason = '';
    this.threads = [];
    this.outside = 0;
    this.seenTime = 0; this.unseen = true; this.seenNow = 0;
    this.time = 0;
    this.choice = null;              // { text, options, pick }
    this.flags = {};
    const w = this.world;
    const start = mission.start || {};
    this.player = w.addShip(o.hull || mission.hull || 'wick', { x: start.x || 0, y: start.y || 0, vx: start.vx || 0, vy: start.vy || 0, a: start.a || 0, T: start.T || 340, team: 0, fittings: o.fittings, name: 'You', hpScale: o.hpScale || 1, tag: 'player' });
    w.player = this.player;
    this.player.isPlayer = true;
    if (mission.setup) mission.setup(this, w);
    if (mission.script) this.go(mission.script(this, w));
  }
  go(gen) { this.threads.push({ gen, wait: null }); }
  // Script helpers
  say(who, text) { this.lines.push({ who, text, t: this.time, id: this.lines.length }); }
  *speak(who, text) { this.say(who, text); yield this.wait(1.2 + text.length * 0.052); }
  wait(sec) { const end = this.world.t + sec; return () => this.world.t >= end; }
  objective(id, text, o = {}) { const ob = { id, text, state: 'open', ...o }; const i = this.objectives.findIndex(x => x.id === id); if (i >= 0) this.objectives[i] = ob; else this.objectives.push(ob); this.world.emit('objective', { ob }); return ob; }
  done(id) { const o = this.objectives.find(x => x.id === id); if (o && o.state === 'open') { o.state = 'done'; this.world.emit('done', { ob: o }); } }
  miss(id) { const o = this.objectives.find(x => x.id === id); if (o && o.state === 'open') { o.state = 'missed'; this.world.emit('missed', { ob: o }); } }
  win(reason = '') { if (this.state === 'play') { for (const o of this.objectives) if (o.state === 'open') o.state = 'done'; this.state = 'win'; this.reason = reason; } }
  lose(reason) { if (this.state === 'play') { this.state = 'lose'; this.reason = reason; } }
  enemy(hull, x, y, ai = {}, o = {}) { const s = this.world.addShip(hull, { x, y, team: 1, a: this.world.rng.range(-3, 3), T: 430, ...o }); s.ai = makeAI({ clock: this.world.rng.range(0, 38), ...ai }); return s; }
  friend(hull, x, y, ai = {}, o = {}) { const s = this.world.addShip(hull, { x, y, team: 0, ...o }); s.ai = makeAI({ clock: this.world.rng.range(0, 38), ...ai }); return s; }
  hostiles() { return this.world.ships.filter(s => s.alive && s.team === 1); }
  dist(a, b) { return hyp(a.x - b.x, a.y - b.y); }
  ask(text, options) { this.choice = { text, options, pick: null }; const c = this.choice; return () => c.pick != null; }

  step() {
    if (this.state !== 'play') { this.world.step(DT); return; }
    const w = this.world, p = this.player;
    w.step(DT); this.time = w.t; this.low = Math.min(this.low ?? 1, p.hp / p.hpMax);
    if (!p.alive && this.state === 'play') { this.lose(this.world.ships.length && p.lastHit?.kind === 'heat' ? 'Your own heat destroyed you.' : 'Your ship is lost.'); return; }
    const q = exposure(w, p);
    this.seenNow = q;
    if (q > 0.5) { this.seenTime += DT; this.unseen = false; }
    const d = hyp(p.x, p.y);
    if (d > w.radius) { this.outside += DT; if (this.outside > 40) this.lose('You drifted out of the field and could not be recovered.'); } else this.outside = Math.max(0, this.outside - DT * 3);
    for (const th of [...this.threads]) {
      if (this.state !== 'play') break;
      let guard = 0;
      while (!th.wait || th.wait()) {
        const r = th.gen.next();
        if (r.done) { this.threads.splice(this.threads.indexOf(th), 1); break; }
        th.wait = r.value;
        if (++guard > 50) break;
      }
    }
  }
}
export { DT };
