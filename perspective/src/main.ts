import '@fontsource/marcellus/latin-400.css';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import './style.css';
import { Vector3 } from 'three';
import { Sound } from './audio';
import { LEVELS } from './levels';
import { GUIDE } from './levels/guide';
import { CRUMBLE, clamp, RADIUS, World, type Body } from './logic/world';
import type { Guide, LevelDef } from './logic/types';
import { DEG, PITCH_MAX, PITCH_MIN } from './logic/view';
import { SKINS } from './render/marble';
import { Stage } from './render/stage';
import { AWARDS } from './awards';
import { day, Save, type Track } from './save';
import { Interface } from './ui';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;

class Game {
  world!: World;
  index = 0;
  readonly save = new Save();
  readonly sound = new Sound();
  readonly stage: Stage;
  readonly ui: Interface;
  private yaw = 0; private pitch = 0.5; private zoom = 1;
  /** Opening flight: an offset that eases to nothing. */
  private fly = 0; private flyFrom = { yaw: 0, pitch: 0, zoom: 1 };
  private keys = new Set<string>();
  private pointers = new Map<number, { x: number; y: number }>();
  private readonly stick = { x: 0, y: 0 };
  private travel = 0; private pinch = 0;
  private grab: { body: Body; want: number; last: number } | null = null;
  private last = 0; private readonly push = new Vector3();
  private lost = false; private shown = -1; private leaving = 0; private open = 0; private over = false;
  title = true;
  /** Seconds of play in this try. */
  private time = 0; private falls = 0;
  /** While the hint shows a view, the camera moves at its own slow pace. */
  private glide = 0; private turns: { body: Body; to: number }[] = [];
  /** Taking a picture: the world stands still, and the view comes back to `from` before it moves again. */
  private photo: { yaw: number; pitch: number; zoom: number; leaving: boolean } | null = null;
  /** Set for a puzzle outside the 45 levels: its number, and whether it is the one of today. */
  private extra: { n: number; daily: boolean } | null = null;
  private pool: (Guide & { def: LevelDef })[] = [];
  private guide: Guide | undefined;
  private best: Track | null = null; private track: Track = []; private readonly past = new Vector3();
  private pad = { x: 0, y: 0, turn: 0, was: [] as boolean[] };

  constructor() {
    this.stage = new Stage(canvas);
    this.ui = new Interface(LEVELS, this.save, {
      play: i => this.go(i),
      begin: () => { this.sound.wake(); this.title = false; this.time = 0; this.ui.playing(this.world.def); this.ui.address(`level-${this.index + 1}`); },
      restart: () => this.again(),
      puzzle: daily => { void this.puzzle(daily ? 'daily' : null); },
      next: () => { if (this.extra) void this.puzzle(null); else if (this.index + 1 < LEVELS.length) this.go(this.index + 1); else this.ui.finale(); },
      show: () => this.show(),
      photo: () => { if (this.leaving || this.photo) return; this.photo = { yaw: this.yaw, pitch: this.pitch, zoom: this.zoom, leaving: false }; this.ui.camera(true); },
      snap: () => this.stage.photo(b => {
        if (!b) return;
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `perspective-${this.extra ? `puzzle-${this.extra.n + 1}` : this.index + 1}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }),
      leave: () => this.closePhoto(),
      wear: n => { this.save.marble = n; this.save.keep(); this.stage.marble.wear(n); },
      change: () => this.settle(),
      click: () => this.sound.click(),
    });
    this.stage.marble.wear(this.save.marble); this.settle();
    const asked = /^#level-(\d+)$/.exec(location.hash);
    const other = /^#(daily|puzzle-(\d+))$/.exec(location.hash);
    if (other) void this.puzzle(other[2] ? +other[2] - 1 : 'daily');
    const n = asked ? clamp(+asked[1] - 1, 0, LEVELS.length - 1) : 0;
    this.title = !asked;
    this.load(n);
    if (this.title) this.ui.showTitle(); else this.ui.playing(this.world.def);
    this.listen(); this.listenStick();
    requestAnimationFrame(t => { this.last = t; this.frame(t); });
  }

  /** Put the settings to work. */
  private settle() {
    const s = this.save.settings;
    this.sound.volume(s.music, s.effects); if (this.mode !== s.picture) this.stage.picture(this.mode = s.picture);
    if (this.world) this.world.gentle = s.gentle;
  }
  private mode: 'auto' | 'high' | 'low' = 'auto';
  private closePhoto() { if (this.photo && !this.photo.leaving) { this.photo.leaving = true; this.yaw = this.photo.yaw; this.pitch = this.photo.pitch; this.zoom = this.photo.zoom; this.ui.camera(false); } }

  /** Shows the next step from where the marble is: the view eases to it, and a bridge turns to its place. */
  private show() {
    const w = this.world, here = w.ball.on.body.def.id, lights = w.lights.reduce((n, l, i) => n | (l.got ? 1 << i : 0), 0), pads = w.pads.filter(p => p.down).map(p => p.id).sort().join('');
    if (w.ball.lost || w.ball.flying || w.ball.tube || this.leaving) return;
    const mine = (this.guide?.cues ?? []).filter(c => c.on === here), same = mine.filter(c => c.lights === lights && c.pads === pads);
    const c = same.find(c => c.tone === w.tone) ?? same[0] ?? mine.filter(c => !(c.lights & ~lights) && [...c.pads].every(p => pads.includes(p))).at(-1);
    if (!c) { this.ui.say('The shortest way does not pass here. Go back, or start again.', 7); return; }
    if (c.do !== 'view') { this.ui.say({ light: 'There is a light on this terrace. Roll through it.', disc: 'Roll on to the gold disc.', switch: 'Roll over the switch, to change the color.', spring: 'Roll on to the spring.', tunnel: 'Roll into the ring.', gate: 'Roll through the gate.' }[c.do], 7); return; }
    const near = (a: number, b: number) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b));
    this.orbit(0, 0); this.yaw = near(c.yaw! * DEG, w.view.yaw); this.pitch = clamp(c.pitch! * DEG, PITCH_MIN, PITCH_MAX); this.glide = 3.2; this.zoom = Math.min(this.zoom, 1.15);
    let stuck = false;
    this.turns = (c.turn ?? []).flatMap(([id, a]) => { const b = w.body(id); if (b.def.rotor!.heavy && w.carries(b)) { stuck = stuck || Math.abs(near(a * DEG, b.angle) - b.angle) > 0.05; return []; } return [{ body: b, to: near(a * DEG, b.angle) }]; });
    const moves = w.bodies.some(b => b.def.drift || b.def.rotor?.auto || b.def.pan);
    this.ui.say(stuck ? 'The ramp must be set another way before you roll on to it. Go back and turn it.' : moves ? 'This is the next view. If the floor moves, wait until it lies behind the edge, then roll.' : 'This is the next view. Find the edge that now meets another floor, and roll over it.', 9);
  }

  private again() { if (this.extra) this.start(this.extra); else this.go(this.index); }
  /** A puzzle from outside the 45 levels: today's, one by number, or any. */
  private async puzzle(which: 'daily' | number | null) {
    this.sound.wake();
    try { this.pool = this.pool.length ? this.pool : (await import('./levels/extra')).EXTRA; } catch { this.ui.say('The puzzle did not load. Try again.'); return; }
    const N = this.pool.length; let n = typeof which === 'number' ? clamp(which, 0, N - 1) : 0;
    if (which === 'daily') { const [y, m, d] = day().split('-').map(Number); n = (Date.UTC(y, m - 1, d) / 864e5 * 37) % N; }
    if (which === null) { const was = this.extra?.n ?? -1; do n = Math.floor(Math.random() * N); while (n === was && N > 1); }
    this.start({ n, daily: which === 'daily' });
  }
  private start(e: { n: number; daily: boolean }) {
    this.sound.wake(); this.title = false;
    void this.ui.veil(() => {
      const p = this.pool[e.n], name = e.daily ? 'Daily puzzle' : `Puzzle ${e.n + 1}`;
      this.load(e.n % LEVELS.length, { ...p.def, name }, p); this.extra = e;
      this.ui.playing(this.world.def); this.ui.address(e.daily ? 'daily' : `puzzle-${e.n + 1}`);
    });
  }

  load(i: number, def = LEVELS[i], guide: Guide | undefined = GUIDE[i]) {
    this.index = i; this.extra = null; this.guide = guide;
    this.world = new World(def); this.track = []; this.best = def === LEVELS[i] ? this.save.track(i) : null;
    this.stage.load(this.world, i); this.world.gentle = this.save.settings.gentle; this.time = this.falls = this.glide = 0; this.turns = []; this.shown = -1;
    this.sound.mood(i);
    const v = this.world.def.view;
    this.yaw = v.yaw * DEG; this.pitch = v.pitch * DEG; this.zoom = 1;
    this.fly = this.save.settings.calm || this.title ? 0 : 1; this.flyFrom = { yaw: 0.4, pitch: 0.12, zoom: 0.88 };
    this.grab = null; this.leaving = this.open = 0; this.over = false;
    this.stage.zoom = this.zoom;
  }
  /** Change level behind cloud. */
  go(i: number) {
    this.sound.wake(); this.title = false;
    void this.ui.veil(() => { this.load(i); this.ui.playing(this.world.def); this.ui.address(`level-${i + 1}`); });
  }

  // ------------------------------------------------------------- input

  private listen() {
    canvas.addEventListener('pointerdown', e => {
      this.sound.wake();
      try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 1) {
        this.travel = 0;
        if (this.title || this.leaving || this.photo || this.ui.modal) return;
        const hit = this.stage.pick(e.clientX, e.clientY);
        if (hit?.body.def.rotor && !hit.body.def.rotor.auto) { this.turns = []; this.grab = { body: hit.body, want: hit.body.angle, last: this.bearing(hit.body, e.clientX, e.clientY) }; }
      } else { this.grab = null; this.travel = 99; this.pinch = this.spread(); }
    });
    canvas.addEventListener('pointermove', e => {
      const p = this.pointers.get(e.pointerId);
      if (!p) { if (e.pointerType === 'mouse' && !this.title) canvas.style.cursor = this.handle(this.stage.pick(e.clientX, e.clientY)?.body) ? 'grab' : 'default'; return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (this.pointers.size === 2) {
        const s = this.spread(); if (this.pinch > 0) this.zoom = clamp(this.zoom * s / this.pinch, 0.6, 3); this.pinch = s; return;
      }
      this.travel += Math.hypot(dx, dy);
      if (this.travel < 5) return;
      canvas.style.cursor = 'grabbing';
      if (this.grab) {
        const g = this.grab, now = this.bearing(g.body, p.x, p.y);
        const d = Math.atan2(Math.sin(now - g.last), Math.cos(now - g.last)); g.last = now;
        if (g.body.def.rotor!.heavy && this.world.carries(g.body)) { this.sound.no(); this.ui.say('The ramp is too heavy to turn while the marble is on it.'); this.grab = null; return; }
        g.want += clamp(d, -0.5, 0.5);
      } else this.orbit(-dx * 0.0052 * this.save.settings.speed, dy * 0.0046 * this.save.settings.speed * (this.save.settings.invert ? -1 : 1));
    });
    const up = (e: PointerEvent) => {
      if (!this.pointers.delete(e.pointerId)) return;
      canvas.style.cursor = 'default';
      if (this.pointers.size === 0) {
        this.grab = null;
      }
      this.travel = this.pointers.size ? 99 : 0;
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * 0.0012), 0.6, 3); }, { passive: false });
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape') { e.preventDefault(); if (this.photo) this.closePhoto(); else this.ui.escape(); return; }
      if (this.ui.modal || (this.photo && /^Key[WASDQERHP]$/.test(e.code))) return;
      if (e.code === 'KeyP' && !this.title && !this.leaving && !this.photo) { document.querySelector<HTMLElement>('#photo')!.click(); return; }
      if (e.code === 'KeyM' && !e.repeat) { this.sound.toggle(); this.ui.say(this.sound.on ? 'Sound on' : 'Sound off', 1.6); }
      if (/^(Arrow|Key[WASDQE]$)/.test(e.code)) { if (e.code.startsWith('Arrow')) e.preventDefault(); this.keys.add(e.code); this.sound.wake(); }
      if (e.code === 'KeyR' && !this.title) this.again();
      if (e.code === 'KeyH' && !this.title) this.ui.help();
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    // Leaving the page must not cost the marble.
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.keys.clear(); if (!this.title && !this.leaving && !this.photo && !this.ui.modal) this.ui.open('menu'); } });
  }
  /** Touch screens have no keys, so they get a stick. */
  private listenStick() {
    const pad = document.querySelector<HTMLElement>('#stick')!, knob = pad.firstElementChild as HTMLElement;
    const move = (e: PointerEvent) => {
      const b = pad.getBoundingClientRect(), R = b.width / 2;
      let x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R; const m = Math.hypot(x, y);
      if (m > 1) { x /= m; y /= m; }
      knob.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
      this.stick.x = m > 0.25 ? x : 0; this.stick.y = m > 0.25 ? -y : 0;
    };
    const stop = () => { this.stick.x = this.stick.y = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerdown', e => { this.sound.wake(); pad.setPointerCapture(e.pointerId); move(e); });
    pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
    pad.addEventListener('pointerup', stop); pad.addEventListener('pointercancel', stop);
  }
  private handle(b?: Body) { return !!b?.def.rotor && !b.def.rotor.auto; }
  /** A gamepad has no events: it is read once in every frame. */
  private listenPad(dt: number) {
    const g = [...(navigator.getGamepads?.() ?? [])].find(p => p?.connected && p.mapping === 'standard'), p = this.pad;
    if (!g) { p.x = p.y = p.turn = 0; return; }
    const axis = (i: number) => { const v = g.axes[i] ?? 0, m = Math.abs(v); return m < 0.18 ? 0 : Math.sign(v) * (m - 0.18) / 0.82; }, now = g.buttons.map(b => b.pressed), hit = (i: number) => now[i] && !p.was[i], s = this.save.settings;
    const free = !this.ui.modal && !this.ui.card && !this.title;
    p.x = free ? axis(0) : 0; p.y = free ? -axis(1) : 0; p.turn = free ? (now[4] ? 1 : 0) - (now[5] ? 1 : 0) : 0;
    if (free || this.photo) {
      const x = axis(2), y = axis(3); if (x || y) this.orbit(x * Math.abs(x) * dt * 2 * s.speed, -y * Math.abs(y) * dt * 1.3 * s.speed * (s.invert ? -1 : 1));
      this.zoom = clamp(this.zoom * Math.exp(((g.buttons[7]?.value ?? 0) - (g.buttons[6]?.value ?? 0)) * dt), 0.6, 3);
    }
    if (free) { if (hit(3)) this.ui.help(); if (hit(8)) this.again(); } else {
      if (hit(12) || hit(14)) this.ui.step(-1); if (hit(13) || hit(15)) this.ui.step(1); if (hit(0)) this.ui.press(); if (hit(1)) this.ui.close();
    }
    if (hit(9)) this.ui.escape();
    if (now.some((b, i) => b && !p.was[i])) this.sound.wake();
    p.was = now;
  }
  private spread() { const [a, b] = [...this.pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }
  private bearing(b: Body, x: number, y: number) {
    const h = b.pivot.y + b.offset.y, p = this.stage.onPlane(x, y, h);
    return Math.atan2(-(p.z - b.pivot.z), p.x - b.pivot.x);
  }
  private orbit(dy: number, dp: number) {
    if (this.fly > 0) { this.yaw = this.world.view.yaw; this.pitch = this.world.view.pitch; this.zoom = this.stage.zoom; this.fly = 0; }
    if (dy || dp) this.glide = 0;
    this.yaw += dy; this.pitch = clamp(this.pitch + dp, PITCH_MIN, PITCH_MAX);
  }
  // ------------------------------------------------------------- loop

  private frame(now: number) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    this.listenPad(dt); this.update(dt);
    requestAnimationFrame(t => this.frame(t));
  }

  private update(dt: number) {
    const w = this.world, k = this.keys;
    // Camera. It only ever eases toward what the player asked for; it never seeks a solution.
    const turn = dt * 0.75 * this.save.settings.speed, up = turn * (this.save.settings.invert ? -0.7 : 0.7);
    if (!this.title) {
      if (k.has('ArrowLeft')) this.orbit(-turn, 0); if (k.has('ArrowRight')) this.orbit(turn, 0);
      if (k.has('ArrowUp')) this.orbit(0, up); if (k.has('ArrowDown')) this.orbit(0, -up);
    } else if (!this.pointers.size && !this.save.settings.calm && !this.ui.modal) this.yaw = w.def.view.yaw * DEG + Math.sin(now() * 0.16) * -0.85 - 0.75;
    this.fly = Math.max(0, this.fly - dt / 3.4);
    const f = this.fly ** 3 * (this.fly * (this.fly * 6 - 15) + 10), ease = 1 - Math.exp(-dt * (this.glide > 0 ? 1 + 2 * (1 - this.glide / 3.2) : 24));
    this.glide = Math.max(0, this.glide - dt);
    // After the slow flight there is nothing left to catch up with, so nothing jerks.
    if (this.glide > 0 && this.glide < 0.1) { this.yaw = w.view.yaw; this.pitch = w.view.pitch; this.glide = 0; }
    const rise = this.leaving > 0 ? Math.min(1, this.leaving / 2.6) ** 2 : 0;
    const ty = this.yaw + this.flyFrom.yaw * f, tp = Math.min(1.35, this.pitch + this.flyFrom.pitch * f + rise * 0.12);
    const tz = this.zoom * (1 + (this.flyFrom.zoom - 1) * f) * (1 - rise * 0.12);
    if (this.fly > 0) { w.view.set(ty, tp); this.stage.zoom = tz; }
    else { w.view.set(w.view.yaw + (ty - w.view.yaw) * ease, w.view.pitch + (tp - w.view.pitch) * ease); this.stage.zoom += (tz - this.stage.zoom) * ease; }

    this.stage.drop += ((this.title ? 1 : 0) - this.stage.drop) * (1 - Math.exp(-dt * 2));
    // Menus and pictures stop the world. The view can still move, but the marble cannot fall.
    if (this.photo?.leaving && Math.abs(w.view.yaw - this.yaw) + Math.abs(w.view.pitch - this.pitch) < 0.002) this.photo = null;
    if (this.ui.modal || this.photo) {
      this.sound.roll(0); this.sound.grind(0); this.stage.aim(dt); if (this.title) this.ui.tilt(Math.sin(w.view.yaw - -53 * DEG));
      this.stage.draw(this.photo ? 0 : dt, this.open); this.sound.tick(); return;
    }

    // Rotors follow the hand with a little inertia.
    if (this.grab) { const b = this.grab.body; b.spin = clamp((this.grab.want - b.angle) * 12, -3.2, 3.2); }
    const q = (k.has('KeyQ') ? 1 : 0) - (k.has('KeyE') ? 1 : 0) || this.pad.turn;
    if (q) this.turns = [];
    this.turns = this.turns.filter(({ body: b, to }) => { const d = to - b.angle; if (Math.abs(d) < 0.003 || (b.def.rotor!.heavy && w.carries(b))) return false; b.spin += (clamp(d * 5, -1.3, 1.3) - b.spin) * Math.min(1, dt * 10); return true; });
    if (q && !this.leaving) {
      const here = w.worldPosition();
      const rotors = w.bodies.filter(b => this.handle(b)).sort((a, b) => (w.carries(a) ? -1 : a.pivot.distanceTo(here)) - (w.carries(b) ? -1 : b.pivot.distanceTo(here)));
      if (rotors[0]) rotors[0].spin += (q * 0.8 - rotors[0].spin) * Math.min(1, dt * 14);
    }
    const down = w.pads.filter(p => p.down).length, got = w.lights.filter(l => l.got).length, kick = Math.max(0, ...w.springs.map(s => s.kick)), broken = cracked(w), tone = w.tone, bump = Math.max(0, ...w.bumpers.map(s => s.kick)), tube = w.ball.tube?.t ?? -1, home = w.ball.on.body, here = tmp.copy(w.ball.p);
    w.advance(dt, this.steer());
    if (!this.title) this.count(dt, home, here);
    if (!this.title && !this.leaving && !this.fly) this.time += dt;
    if (!this.title) this.ui.time(this.time, this.guide?.par ?? 0);
    if (w.tone !== tone && !w.ball.lost && w.falls === this.falls) this.sound.swap(w.tone);
    if (Math.max(0, ...w.bumpers.map(s => s.kick)) > bump + 0.3) { this.sound.bump(); this.shake(18); }
    const crawl = w.ball.tube?.t ?? -1; if (crawl >= 0 && tube < 0) this.sound.tunnel(false); if (crawl >= 0.5 && tube < 0.5) this.sound.tunnel(true);
    this.falls = w.falls;
    if (w.pads.filter(p => p.down).length > down) this.sound.pad();
    const now2 = w.lights.filter(l => l.got).length;
    if (now2 > got) this.sound.light(now2);
    if (now2 !== this.shown) this.ui.lights(this.shown = now2, w.lights.length);
    if (Math.max(0, ...w.springs.map(s => s.kick)) > kick + 0.3) this.sound.spring();
    if (cracked(w) > broken) this.sound.crack();
    this.sound.grind(Math.max(0, ...w.bodies.map(b => Math.abs(b.spin))));

    this.sound.roll(w.ball.air < 0.05 && !w.ball.lost ? Math.hypot(w.ball.v.x, w.ball.v.z) : 0);
    if (w.knock > 0.7 && !this.title) { this.sound.knock(w.knock); if (w.knock > 2) this.shake(8); }
    if (w.ball.lost && !this.lost) this.sound.no();
    this.lost = !!w.ball.lost;

    if (!this.leaving && !this.title && w.atGoal()) { this.leaving = 0.001; this.sound.goal(); this.sound.roll(0); }
    if (this.leaving) {
      // Drawn gently into the gate, from wherever the marble came near it.
      const at = w.goal.body.toWorld(w.goal.p, this.push), b = w.ball; at.y += RADIUS;
      if (b.on.body === w.goal.body) { b.v.multiplyScalar(Math.exp(-dt * 6)); b.p.lerp(at, 1 - Math.exp(-dt * 4)); }
      this.leaving += dt; this.open = clamp(this.leaving / 1.1, 0, 1);
      if (this.leaving > 1.7 && !this.over) {
        this.over = true;
        const par = this.guide?.par ?? 0, before = this.save.stars, x = this.extra;
        if (x) { this.save.stats.extra++; if (x.daily) this.save.today(this.time); }
        const r = x ? { bits: 1 | (w.falls ? 0 : 2) | (this.time <= par ? 4 : 0), record: false, fresh: 0 } : this.save.finish(this.index, this.time, w.falls, par);
        if (!x && this.save.best[this.index].time === this.time && !w.falls) this.save.keepTrack(this.index, this.track);
        const skin = SKINS.findIndex(s => s.stars > before && s.stars <= this.save.stars); this.save.keep();
        this.ui.result(x ? -1 : this.index, { time: this.time, falls: w.falls, par, ...r }, skin, n => { this.sound.star(n); }, x?.daily ? this.save.daily.streak : 0); this.honor();
      }
    }
    this.stage.aim(dt);
    if (this.title) this.ui.tilt(Math.sin(w.view.yaw - -53 * DEG));
    this.stage.draw(dt, this.open);
    this.sound.tick();
  }

  /** What the statistics and the ghost need from one step. */
  private count(dt: number, home: Body, from: Vector3) {
    const w = this.world, b = w.ball, s = this.save.stats; if (this.leaving) return;
    s.seconds += dt; if (b.air < 0.1 && !b.lost && b.on.body === home) s.rolled += Math.min(0.3, Math.hypot(b.p.x - from.x, b.p.z - from.z));
    if (b.on.body !== home && w.falls === this.falls) { s.crossings++; if (s.crossings === 1 || s.crossings === 500) this.honor(); }
    if (w.falls !== this.falls) { s.falls++; this.save.keep(); this.honor(); }
    if (this.fly) return;
    const k = Math.floor(this.time * 10);
    while (this.track.length / 4 <= k && k < 6000) { const l = b.on.body.toLocal(tmp2.copy(b.p).sub(w.stray(b.on, tmp3)), tmp3); this.track.push(b.on.id, Math.round(l.x * 50), Math.round(l.y * 50), Math.round(l.z * 50)); }
    // The ghost stands on the same floors, so it is right even where those move.
    const g = this.save.settings.ghost ? this.best : null; if (!g || w.falls) { this.stage.past(null, dt); return; }
    const at = (i: number, out: Vector3) => { const f = w.surfaces[g[i * 4]]; return f ? f.body.toWorld(out.set(g[i * 4 + 1] / 50, g[i * 4 + 2] / 50, g[i * 4 + 3] / 50), out).add(w.stray(f, tmp3)) : null; };
    const i = Math.floor(this.time * 10), a = i * 4 + 7 < g.length ? at(i, this.past) : null, c = a && at(i + 1, tmp2);
    if (a && c && a.distanceTo(c) < 1) a.lerp(c, this.time * 10 - i);
    this.stage.past(a, dt);
  }
  /** Awards that are reached now, and were not before. */
  private honor() {
    for (const a of AWARDS) if (!this.save.awards.includes(a.id)) { const [n, of] = a.far(this.save); if (n >= of) { this.save.awards.push(a.id); this.save.keep(); this.ui.toast(a.name, a.text); this.sound.pad(); } }
  }
  private shake(ms: number) { if (this.save.settings.shake && this.pointers.size + Math.abs(this.stick.x) + Math.abs(this.stick.y) > 0) navigator.vibrate?.(ms); }

  /** Where the player pushes the marble: a horizontal direction in the world, no longer than 1. */
  private steer(): Vector3 {
    const k = this.keys, v = this.world.view, p = this.push.set(0, 0, 0);
    if (this.leaving || this.title) return p;
    const x = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + this.stick.x + this.pad.x, y = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0) + this.stick.y + this.pad.y;
    if (!x && !y) return p;
    // Equal pushes on the screen: "up" covers more ground when the view is shallow.
    return p.addScaledVector(v.right, x).addScaledVector(v.ahead, y / Math.max(0.5, v.c.y)).normalize().multiplyScalar(Math.min(1, Math.hypot(x, y)));
  }
}
const tmp = new Vector3(), tmp2 = new Vector3(), tmp3 = new Vector3();
const cracked = (w: World) => w.surfaces.filter(s => (s.crumble ?? 0) > CRUMBLE).length;
const now = () => performance.now() / 1000;

try { (window as unknown as { game: Game }).game = new Game(); }
catch (e) {
  console.error(e);
  document.querySelector('#fail')!.removeAttribute('hidden');
}
