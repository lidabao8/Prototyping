/** Authoring format for levels. Coordinates are world units at rotor angle 0. */
export type Side = 'x+' | 'x-' | 'z+' | 'z-';
export type Style = 'tower' | 'float' | 'arcade' | 'slab';
export type V3 = [number, number, number];

export interface Block { x0: number; x1: number; z0: number; z1: number; y: number; style?: Style; depth?: number }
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
  rotor?: { pivot: V3; angle: number; heavy?: boolean };
  /** Stands at a fixed angle. Only an edge at the same angle can meet it. */
  turn?: { pivot: V3; angle: number };
  /** Rises and falls slowly, for ever. */
  drift?: { amp: number; period: number; phase?: number };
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
  bodies: BodyDef[];
}
