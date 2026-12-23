/** Authoring format for levels. Coordinates are world units at rotor angle 0. */
export type Side = 'x+' | 'x-' | 'z+' | 'z-';
export type Style = 'tower' | 'float' | 'arcade' | 'slab';
export type V3 = [number, number, number];

export interface Block { x0: number; x1: number; z0: number; z1: number; y: number; style?: Style; depth?: number;
  /** Ice: almost no grip. */
  slick?: boolean;
  /** Splits into tiles that drop soon after the marble has touched them, and come back later. */
  crumble?: boolean;
  /** The floor runs toward this side and takes the marble with it. */
  belt?: Side;
}
/** A flight that climbs from y0 to y1 while it runs `len` units toward `dir`, starting at (x, z). */
export interface Stair { x: number; z: number; dir: Side; len: number; y0: number; y1: number; w?: number }
/** Decoration on its own footing, never walkable. */
export interface Deco { x: number; z: number; w: number; y: number; roof: 'dome' | 'spire' | 'flat' | 'tree' | 'lantern'; depth?: number }

export interface BodyDef {
  id: string;
  blocks?: Block[];
  stairs?: Stair[];
  deco?: Deco[];
  /** Turns about a vertical axis when the player drags it. `heavy` bodies do not turn under the walker. */
  rotor?: { pivot: V3; angle: number; heavy?: boolean; /** Turns for ever by itself, in degrees a second. No hand can turn it. */ auto?: number; /** Joined by a gear to the bridge with this id. When one turns, the other turns the other way. */ gear?: string };
  /** Stands at a fixed angle. Only an edge at the same angle can meet it. */
  turn?: { pivot: V3; angle: number };
  /** Moves to and fro slowly, for ever: by `amp` up and down, or along `by`. */
  drift?: { amp?: number; by?: V3; period: number; phase?: number };
  /** Glass that is solid only while the view is within `half` degrees of `yaw`. */
  mirage?: { yaw: number; half: number };
  /** Cloud that is solid only while the view is between these heights, in degrees. */
  mist?: { from: number; to: number };
  /** There only while the switches show this colour. 0 is the colour at the start. */
  tint?: 0 | 1;
  /** Paper: it holds one visit. When the marble leaves it, it is gone until the level starts again. */
  once?: boolean;
  /** Comes and goes for ever: there for `on` seconds of every `period`. */
  blink?: { period: number; on: number; phase?: number };
  /** Moves by `by` while the marble is on the body `on`, and goes back when it leaves. */
  pan?: { on: string; by: V3 };
  /** Moves by `by` once the pad with this id is pressed. */
  lift?: { pad: string; by: V3 };
  /** Broken into shards that line up only when seen from this direction (degrees). */
  shards?: { yaw: number; pitch: number };
}

export interface LevelDef {
  name: string;
  hint: string;
  help: string;
  view: { yaw: number; pitch: number };
  /** The fewest crossings that finish the level. `npm run solve` fails if there is a shorter way. */
  crossings: number;
  start: { body: string; at: V3 };
  goal: { body: string; at: V3; face: Side };
  pads?: { id: string; body: string; at: V3 }[];
  /** Lights to collect. The gate stays shut until all of them are found. */
  lights?: { body: string; at: V3 }[];
  /** The lights must be found in the order of the list. */
  ordered?: boolean;
  /** Throws the marble in a true arc that comes down at `to` (world). `rise` is the height of the arc above the higher end. */
  springs?: { body: string; at: V3; to: V3; rise?: number }[];
  /** A wall across a path. It sinks when the disc with this id is down. */
  doors?: { pad: string; body: string; x0: number; x1: number; z0: number; z1: number; y: number }[];
  /** Each touch changes which colour is there. The marble must roll off before it works again. */
  switches?: { body: string; at: V3 }[];
  /** Two rings joined by a tunnel. In at one, out at the other. */
  tunnels?: { a: { body: string; at: V3 }; b: { body: string; at: V3 } }[];
  /** Round posts that throw the marble back. */
  bumpers?: { body: string; at: V3; r: number }[];
  bodies: BodyDef[];
}

/** One step of the shortest way, for the player who asks to be shown. Written by `npm run guide`. */
export interface Cue {
  /** Where the marble is, and what it has found by then. */
  on: string; lights: number; pads: string; tone: 0 | 1;
  do: 'view' | 'light' | 'disc' | 'switch' | 'spring' | 'tunnel' | 'gate';
  yaw?: number; pitch?: number; turn?: [string, number][];
}
export interface Guide { /** Seconds for the third star. */ par: number; cues: Cue[] }
