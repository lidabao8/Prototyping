import '@fontsource/marcellus/latin-400.css';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import './style.css';
import { Vector3 } from 'three';
import { Sound } from './audio';
import { LEVELS } from './levels';
import { clamp, World, type Body, type Surface, type Waypoint } from './logic/world';
import { DEG, PITCH_MAX, PITCH_MIN } from './logic/view';
import { Stage } from './render/stage';
import { Interface } from './ui';

const SPEED = 2.7;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector<HTMLCanvasElement>('#view')!;

class Game {
  world!: World;
  index = 0;
  readonly sound = new Sound();
  readonly stage: Stage;
  readonly ui: Interface;
  private yaw = 0; private pitch = 0.5; private zoom = 1;
  /** Opening flight: an offset that eases to nothing. */
  private fly = 0; private flyFrom = { yaw: 0, pitch: 0, zoom: 1 };
  private path: Waypoint[] | null = null; private stuck = 0;
  private keys = new Set<string>();
  private pointers = new Map<number, { x: number; y: number }>();
  private readonly stick = { x: 0, y: 0 };
  private travel = 0; private pinch = 0;
  private grab: { body: Body; want: number; last: number } | null = null;
  private last = 0; private speed = 0; private heading = new Vector3(0, 0, 1);
  private leaving = 0; private open = 0;
  title = true;

  constructor() {
    this.stage = new Stage(canvas);
    this.ui = new Interface(LEVELS, {
      play: i => this.go(i),
      begin: () => { this.sound.wake(); this.title = false; this.ui.playing(this.world.def); this.ui.address(this.index); },
      restart: () => this.go(this.index),
      sound: () => { this.sound.toggle(); this.sound.wake(); return this.sound.on; },
    });
    const asked = /^#level-(\d+)$/.exec(location.hash);
    const n = asked ? clamp(+asked[1] - 1, 0, LEVELS.length - 1) : 0;
    this.title = !asked;
    this.load(n);
    if (this.title) this.ui.showTitle(); else this.ui.playing(this.world.def);
    this.listen(); this.listenStick();
    requestAnimationFrame(t => { this.last = t; this.frame(t); });
  }

  load(i: number) {
    this.index = i;
    this.world = new World(LEVELS[i]);
    this.stage.load(this.world, i, LEVELS.length);
    this.sound.mood(i);
    const v = this.world.def.view;
    this.yaw = v.yaw * DEG; this.pitch = v.pitch * DEG; this.zoom = 1;
    this.fly = calm || this.title ? 0 : 1; this.flyFrom = { yaw: 0.4, pitch: 0.12, zoom: 0.88 };
    this.path = null; this.grab = null; this.leaving = this.open = 0;
    this.stage.zoom = this.zoom;
  }
  /** Change level behind cloud. */
  go(i: number) {
    this.sound.wake(); this.title = false;
    void this.ui.veil(() => { this.load(i); this.ui.playing(this.world.def); this.ui.address(i); });
  }

  // ------------------------------------------------------------- input

  private listen() {
    canvas.addEventListener('pointerdown', e => {
      this.sound.wake();
      try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 1) {
        this.travel = 0;
        if (this.title || this.leaving) return;
        const hit = this.stage.pick(e.clientX, e.clientY);
        if (hit?.body.def.rotor) this.grab = { body: hit.body, want: hit.body.angle, last: this.bearing(hit.body, e.clientX, e.clientY) };
      } else { this.grab = null; this.travel = 99; this.pinch = this.spread(); }
    });
    canvas.addEventListener('pointermove', e => {
      const p = this.pointers.get(e.pointerId);
      if (!p) { if (e.pointerType === 'mouse' && !this.title) canvas.style.cursor = this.stage.pick(e.clientX, e.clientY)?.body.def.rotor ? 'grab' : 'default'; return; }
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
        if (g.body.def.rotor!.heavy && this.world.carries(g.body)) { this.sound.no(); this.ui.say('The stair is too heavy to turn while you stand on it.'); this.grab = null; return; }
        g.want += clamp(d, -0.5, 0.5);
      } else this.orbit(-dx * 0.0052, dy * 0.0046);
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
      if (e.ctrlKey || e.metaKey || e.altKey || this.ui.modal) return;
      if (/^(Arrow|Key[WASDQE]$)/.test(e.code)) { if (e.code.startsWith('Arrow')) e.preventDefault(); this.keys.add(e.code); this.sound.wake(); }
      if (e.code === 'KeyR' && !this.title) this.go(this.index);
      if (e.code === 'KeyH' && !this.title) this.ui.help();
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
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
  private spread() { const [a, b] = [...this.pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }
  private bearing(b: Body, x: number, y: number) {
    const h = b.pivot.y + b.offset.y, p = this.stage.onPlane(x, y, h);
    return Math.atan2(-(p.z - b.pivot.z), p.x - b.pivot.x);
  }
  private orbit(dy: number, dp: number) {
    if (this.fly > 0) { this.yaw = this.world.view.yaw; this.pitch = this.world.view.pitch; this.zoom = this.stage.zoom; this.fly = 0; }
    this.yaw += dy; this.pitch = clamp(this.pitch + dp, PITCH_MIN, PITCH_MAX);
  }
  /** Follows a route by itself. Players walk with the keys or the stick; scripts/play.mjs uses this to test levels. */
  walkTo(s: Surface, l: Vector3) {
    const p = l.clone(), m = 0.3;
    p.x = clamp(p.x, s.x0 + m, s.x1 - m); p.z = clamp(p.z, s.z0 + m, s.z1 - m);
    p.y = s.y0 + s.sx * (p.x - s.x0) + s.sz * (p.z - s.z0);
    this.path = this.world.route(s, p); this.stuck = 0;
    return !!this.path;
  }

  // ------------------------------------------------------------- loop

  private frame(now: number) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    this.update(dt);
    requestAnimationFrame(t => this.frame(t));
  }

  private update(dt: number) {
    const w = this.world, k = this.keys;
    // Camera. It only ever eases toward what the player asked for; it never seeks a solution.
    const turn = dt * 0.75;
    if (!this.title) {
      if (k.has('ArrowLeft')) this.orbit(-turn, 0); if (k.has('ArrowRight')) this.orbit(turn, 0);
      if (k.has('ArrowUp')) this.orbit(0, turn * 0.7); if (k.has('ArrowDown')) this.orbit(0, -turn * 0.7);
    } else if (!this.pointers.size && !calm) this.yaw = w.def.view.yaw * DEG + Math.sin(now() * 0.16) * -0.85 - 0.75;
    this.fly = Math.max(0, this.fly - dt / 3.4);
    const f = this.fly ** 3 * (this.fly * (this.fly * 6 - 15) + 10), ease = 1 - Math.exp(-dt * 24);
    const rise = this.leaving > 0 ? Math.min(1, this.leaving / 2.6) ** 2 : 0;
    const ty = this.yaw + this.flyFrom.yaw * f, tp = Math.min(1.35, this.pitch + this.flyFrom.pitch * f + rise * 0.12);
    const tz = this.zoom * (1 + (this.flyFrom.zoom - 1) * f) * (1 - rise * 0.12);
    if (this.fly > 0) { w.view.set(ty, tp); this.stage.zoom = tz; }
    else { w.view.set(w.view.yaw + (ty - w.view.yaw) * ease, w.view.pitch + (tp - w.view.pitch) * ease); this.stage.zoom += (tz - this.stage.zoom) * ease; }

    // Rotors follow the hand with a little inertia.
    if (this.grab) { const b = this.grab.body; b.spin = clamp((this.grab.want - b.angle) * 12, -3.2, 3.2); }
    const q = (k.has('KeyQ') ? 1 : 0) - (k.has('KeyE') ? 1 : 0);
    if (q && !this.leaving) {
      const here = w.worldPosition();
      const rotors = w.bodies.filter(b => b.def.rotor).sort((a, b) => (w.carries(a) ? -1 : a.pivot.distanceTo(here)) - (w.carries(b) ? -1 : b.pivot.distanceTo(here)));
      if (rotors[0]) rotors[0].spin += (q * 0.8 - rotors[0].spin) * Math.min(1, dt * 14);
    }
    const down = w.pads.filter(p => p.down).length;
    w.advance(dt);
    if (w.pads.filter(p => p.down).length > down) this.sound.pad();
    this.sound.grind(Math.max(0, ...w.bodies.map(b => Math.abs(b.spin))));

    const dir = this.steer(), moved = dir ? this.move(dir, dt) : 0;
    w.settle(dt, !dir);
    this.speed = moved / Math.max(dt, 1e-4);
    if (dir && moved > 1e-4) this.heading.copy(dir);

    if (!this.leaving && !this.title && w.atGoal()) { this.leaving = 0.001; this.path = null; this.sound.goal(); this.ui.done(this.index); }
    if (this.leaving) {
      // Drawn gently into the gate, from wherever the walker came near it.
      if (w.place.kind === 'surface' && w.place.surface.body === w.goal.body) w.place.p.lerp(w.goal.p, 1 - Math.exp(-dt * 4));
      this.leaving += dt; this.open = clamp(this.leaving / 1.1, 0, 1);
      if (this.leaving > 2.3 && this.leaving < 90) { this.leaving = 100; if (this.index + 1 < LEVELS.length) this.go(this.index + 1); else this.ui.finale(); }
    }
    this.stage.drop += ((this.title ? 1 : 0) - this.stage.drop) * (1 - Math.exp(-dt * 2));
    this.stage.aim(dt);
    if (this.title) this.ui.tilt(Math.sin(w.view.yaw - -53 * DEG));
    if (this.stage.draw(dt, this.speed, this.heading, this.open)) this.sound.foot();
    this.sound.tick();
  }

  /** Horizontal walking direction in the world, from keys or from the route. */
  private steer(): Vector3 | null {
    const w = this.world, k = this.keys, v = w.view;
    if (this.leaving || this.title) return null;
    const x = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + this.stick.x, y = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0) + this.stick.y;
    if (x || y) {
      this.path = null;
      // Equal steps on the screen: "up" covers more ground when the view is shallow.
      return new Vector3().addScaledVector(v.right, x).addScaledVector(v.ahead, y / Math.max(0.5, v.c.y)).normalize();
    }
    while (this.path?.length) {
      const g = this.path[0], place = w.place;
      if (place.kind === 'gap') { const back = g.through && g.through[1] === place.from; return place.from.worldOut.clone().multiplyScalar(back ? -1 : 1); }
      if (place.surface !== g.surface) {
        // Wrong stone for this waypoint: either it was already passed, or the seam is just ahead.
        const later = this.path.findIndex(p => p.surface === place.surface);
        if (later > 0) { this.path.splice(0, later); continue; }
        if (g.through && g.through[0].body === place.surface.body) return g.through[0].worldOut.clone();
        if (g.surface.body !== place.surface.body) { this.path = null; return null; }
      }
      const d = g.p.clone().sub(place.p).setY(0);
      if (place.surface === g.surface && d.length() < 0.07) { this.path.shift(); continue; }
      return place.surface.body.dirToWorld(d.normalize());
    }
    this.path = null;
    return null;
  }
  private move(dir: Vector3, dt: number): number {
    const w = this.world, g = this.path?.[0], place = w.place;
    let step = SPEED * dt;
    if (g && place.kind === 'surface' && place.surface === g.surface) step = Math.min(step, Math.max(0.01, g.p.distanceTo(place.p)));
    const moved = w.walk(dir.clone().multiplyScalar(step));
    if (this.path) { this.stuck = moved < step * 0.2 ? this.stuck + dt : 0; if (this.stuck > 0.5) this.path = null; }
    return moved;
  }
}
const now = () => performance.now() / 1000;

try { (window as unknown as { game: Game }).game = new Game(); }
catch (e) {
  console.error(e);
  document.querySelector('#fail')!.removeAttribute('hidden');
}
