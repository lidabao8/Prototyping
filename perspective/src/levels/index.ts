import type { Block, LevelDef, Side, Style } from '../logic/types';

const b = (x0: number, x1: number, z0: number, z1: number, y: number, style: Style = 'tower', depth?: number): Block =>
  ({ x0, x1, z0, z1, y, style, depth });
const port = (x: number, y: number, z: number, out: Side) => ({ at: [x, y, z] as [number, number, number], out });

/**
 * Two edges connect when the line between them is the line of sight, so each pair of
 * ports has one viewpoint. Going from the higher edge H to the lower edge L, that is
 * yaw = atan2(Hx-Lx, Hz-Lz) and pitch = atan((Hy-Ly) / horizontal distance).
 * `npm run solve` prints the viewpoints and proves that every level can be finished.
 */
export const LEVELS: LevelDef[] = [
  {
    name: 'First light',
    hint: 'Drag to turn the view. Click the stone to walk.',
    help: 'Turn the view until the two brass edges meet. A small offset is fine: you step across it.',
    view: { yaw: -5, pitch: 31 },
    start: { body: 'a', at: [-7, 2, 3] }, goal: { body: 'b', at: [7, -1, 0], face: 'x-' },
    bodies: [
      { id: 'a', blocks: [b(-8, -2, 2, 4, 2)], ports: [port(-2, 2, 3, 'x+')],
        deco: [{ x: -7, z: 1, w: 2, y: 4, roof: 'dome' }, { x: -7.3, z: 4.8, w: 1.4, y: 0.4, roof: 'tree' }] },
      { id: 'b', blocks: [b(2, 8, -1, 1, -1)], ports: [port(2, -1, 0, 'x-')],
        deco: [{ x: 9, z: -1.5, w: 2, y: 2.5, roof: 'spire' }, { x: 6, z: -1.8, w: 1.4, y: -1.5, roof: 'tree' }] },
    ],
  },
  {
    name: 'Two winds',
    hint: 'One view opens the first gap. Another opens the second.',
    help: 'Cross the first gap, then turn the view to the other side while you stand on the middle terrace.',
    view: { yaw: 5, pitch: 38 },
    start: { body: 'a', at: [-8, 0, 4] }, goal: { body: 'c', at: [6, -1, -7], face: 'z+' },
    bodies: [
      { id: 'a', blocks: [b(-9, -5, 3, 5, 0)], ports: [port(-5, 0, 4, 'x+')], deco: [{ x: -10, z: 4, w: 2, y: 3, roof: 'dome' }] },
      { id: 'b', blocks: [b(-1, 3, 5, 7, 3), b(1, 3, 1, 5, 3)], ports: [port(-1, 3, 6, 'x-'), port(2, 3, 1, 'z-')],
        deco: [{ x: 3.8, z: 6, w: 1.6, y: 4.5, roof: 'lantern' }] },
      { id: 'c', blocks: [b(5, 7, -8, -2, -1)], ports: [port(6, -1, -2, 'z+')], deco: [{ x: 8, z: -7, w: 2, y: 2, roof: 'spire' }, { x: 4.2, z: -5, w: 1.3, y: -1.6, roof: 'tree' }] },
    ],
  },
  {
    name: 'High eye, low eye',
    hint: 'Look from high above, and then from close to the horizon.',
    help: 'The first gap closes from a steep view. The second closes from a shallow one, on the far side.',
    view: { yaw: 60, pitch: 30 },
    start: { body: 'a', at: [-7, 3, 0] }, goal: { body: 'c', at: [7, 0, 12], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-8, -4, -1, 1, 3)], ports: [port(-4, 3, 0, 'x+')], deco: [{ x: -9, z: 0, w: 2, y: 5.5, roof: 'spire' }] },
      { id: 'b', blocks: [b(-2, 4, -4, -2, -2), b(2, 4, -2, 4, -2)], ports: [port(-2, -2, -3, 'x-'), port(3, -2, 4, 'z+')],
        deco: [{ x: 4.9, z: -3, w: 1.8, y: 0.5, roof: 'dome' }] },
      { id: 'c', blocks: [b(6, 8, 9, 13, 0)], ports: [port(7, 0, 9, 'z-')], deco: [{ x: 5, z: 12, w: 2, y: 2.4, roof: 'dome' }] },
    ],
  },
  {
    name: 'The way up is down',
    hint: 'The door is far below you. Climb.',
    help: 'Climb the stair. From the top, the lowest terrace is one step away if you look at it correctly.',
    view: { yaw: 35, pitch: 28 },
    start: { body: 'a', at: [-6, 0, 0] }, goal: { body: 'b', at: [0, -3, 8], face: 'x+' },
    bodies: [
      { id: 'a', blocks: [b(-7, -3, -1, 1, 0), b(3, 5, -1, 1, 4)], stairs: [{ x: -3, z: 0, dir: 'x+', len: 6, y0: 0, y1: 4 }],
        ports: [port(4, 4, 1, 'z+')], deco: [{ x: -8, z: 0, w: 2, y: 2, roof: 'dome' }, { x: 5.9, z: 0, w: 1.8, y: 6, roof: 'lantern' }] },
      { id: 'b', blocks: [b(8, 10, 5, 9, -3), b(-1, 8, 7, 9, -3)], ports: [port(9, -3, 5, 'z-')],
        deco: [{ x: -2, z: 8, w: 2, y: 0, roof: 'spire' }, { x: 4, z: 9.7, w: 1.4, y: -3.5, roof: 'tree' }] },
    ],
  },
  {
    name: 'Always climbing',
    hint: 'Three flights of stairs, and you never get higher.',
    help: 'There is one view in which all the flights become one long stair.',
    view: { yaw: 5, pitch: 48 },
    start: { body: 'a', at: [11, 0, 8] }, goal: { body: 'c', at: [-12, 3, -6], face: 'x+' },
    bodies: [
      { id: 'a', blocks: [b(8, 12, 7, 9, 0), b(2, 4, 7, 9, 3)], stairs: [{ x: 8, z: 8, dir: 'x-', len: 4, y0: 0, y1: 3 }], ports: [port(2, 3, 8, 'x-')],
        deco: [{ x: 13, z: 8, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'b', blocks: [b(-3, -1, 4, 6, 0), b(-3, -1, -2, 0, 3)], stairs: [{ x: -2, z: 4, dir: 'z-', len: 4, y0: 0, y1: 3 }],
        ports: [port(-1, 0, 5, 'x+'), port(-2, 3, -2, 'z-')], deco: [{ x: -4, z: 5, w: 1.6, y: 1.6, roof: 'tree' }] },
      { id: 'c', blocks: [b(-6, -4, -7, -5, 0), b(-13, -10, -7, -5, 3)], stairs: [{ x: -6, z: -6, dir: 'x-', len: 4, y0: 0, y1: 3 }],
        ports: [port(-5, 0, -5, 'z+')], deco: [{ x: -14, z: -6, w: 2, y: 6, roof: 'spire' }] },
    ],
  },
  {
    name: 'Turntable',
    hint: 'Drag the blue drum to turn the bridge. It carries you.',
    help: 'Turn the bridge to reach you, walk on to it, and then turn it with you on top.',
    view: { yaw: 35, pitch: 38 },
    start: { body: 'a', at: [-8, 0, 0] }, goal: { body: 'c', at: [0, 0, -8], face: 'z+' },
    bodies: [
      { id: 'a', blocks: [b(-9, -3, -1, 1, 0)], ports: [port(-3, 0, 0, 'x+')], deco: [{ x: -8, z: 2, w: 2, y: 2.5, roof: 'dome' }, { x: -5.4, z: -1.8, w: 1.4, y: -0.6, roof: 'tree' }] },
      { id: 'r', rotor: { pivot: [0, 0, 0], angle: 50 }, blocks: [b(-2.9, 2.9, -1, 1, 0, 'slab')], ports: [port(-2.9, 0, 0, 'x-'), port(2.9, 0, 0, 'x+')] },
      { id: 'c', blocks: [b(-1, 1, -9, -3, 0)], ports: [port(0, 0, -3, 'z+')], deco: [{ x: 2, z: -8, w: 2, y: 3, roof: 'spire' }] },
    ],
  },
  {
    name: 'Compass arm',
    hint: 'Point the bridge at what you want to reach, then look along it.',
    help: 'Ride the bridge until its free end points at the low terrace. Then close the gap with the view.',
    view: { yaw: 70, pitch: 45 },
    start: { body: 'a', at: [-8, 2, 0] }, goal: { body: 'c', at: [9, 2, -6], face: 'x-' },
    bodies: [
      { id: 'a', blocks: [b(-9, -3, -1, 1, 2)], ports: [port(-3, 2, 0, 'x+')], deco: [{ x: -10, z: 0, w: 2, y: 4.5, roof: 'dome' }] },
      { id: 'r', rotor: { pivot: [0, 2, 0], angle: -40 }, blocks: [b(-2.9, 2.9, -1, 1, 2, 'slab')], ports: [port(-2.9, 2, 0, 'x-'), port(2.9, 2, 0, 'x+')] },
      { id: 'b', blocks: [b(-5, -3, -11, -6, -2), b(-3, 1, -11, -9, -2)], ports: [port(-4, -2, -6, 'z+'), port(1, -2, -10, 'x+')],
        deco: [{ x: -6, z: -10, w: 2, y: 0.5, roof: 'spire' }] },
      { id: 'c', blocks: [b(5, 10, -7, -5, 2)], ports: [port(5, 2, -6, 'x-')], deco: [{ x: 11, z: -6, w: 2, y: 5, roof: 'lantern' }] },
    ],
  },
  {
    name: 'Two arms',
    hint: 'Each bridge must offer its hand to the other.',
    help: 'Make the two bridges parallel. Edges that do not face each other never connect.',
    view: { yaw: 10, pitch: 40 },
    start: { body: 'a', at: [-6, 2, 8], }, goal: { body: 'c', at: [5, -2, 3], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-7, -5, 3, 9, 2)], ports: [port(-6, 2, 3, 'z-')], deco: [{ x: -4, z: 8, w: 2, y: 4.5, roof: 'dome' }] },
      { id: 'r', rotor: { pivot: [-6, 2, 0], angle: 30 }, blocks: [b(-8.9, -3.1, -1, 1, 2, 'slab')], ports: [port(-8.9, 2, 0, 'x-'), port(-3.1, 2, 0, 'x+')] },
      { id: 's', rotor: { pivot: [5, -2, -5], angle: 65 }, blocks: [b(2.1, 7.9, -6, -4, -2, 'slab')], ports: [port(2.1, -2, -5, 'x-'), port(7.9, -2, -5, 'x+')] },
      { id: 'c', blocks: [b(4, 6, -2, 4, -2)], ports: [port(5, -2, -2, 'z-')], deco: [{ x: 7, z: 3, w: 2, y: 1, roof: 'spire' }, { x: 6.7, z: 0.5, w: 1.4, y: -2.6, roof: 'tree' }] },
    ],
  },
  {
    name: 'Broken bridge',
    hint: 'The bridge is not broken. You are looking at it from the wrong place.',
    help: 'Turn the view until the floating stones fall into line. They stay together while you stand on them.',
    view: { yaw: -30, pitch: 45 },
    start: { body: 'a', at: [-8, 0, 3] }, goal: { body: 'c', at: [5, 0, -8], face: 'z+' },
    bodies: [
      { id: 'a', blocks: [b(-9, -4, 2, 4, 0)], ports: [port(-4, 0, 3, 'x+')], deco: [{ x: -10, z: 3, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'g', shards: { yaw: 25, pitch: 32 }, blocks: [b(-4, 2, 2, 4, 0, 'slab')], ports: [port(-4, 0, 3, 'x-'), port(2, 0, 3, 'x+')] },
      { id: 'b', blocks: [b(2, 6, 2, 4, 0), b(4, 6, 1, 2, 0)], ports: [port(2, 0, 3, 'x-'), port(5, 0, 1, 'z-')], deco: [{ x: 7, z: 3, w: 2, y: 2, roof: 'lantern' }] },
      { id: 'h', shards: { yaw: 110, pitch: 48 }, blocks: [b(4, 6, -5, 1, 0, 'slab')], ports: [port(5, 0, 1, 'z+'), port(5, 0, -5, 'z-')] },
      { id: 'c', blocks: [b(4, 6, -9, -5, 0)], ports: [port(5, 0, -5, 'z+')], deco: [{ x: 3, z: -8, w: 2, y: 3, roof: 'spire' }] },
    ],
  },
  {
    name: 'Hold it together',
    hint: 'Stones stay whole under your feet. Use that.',
    help: 'Stand on the bridge, then turn the view. The bridge holds, and its open side can meet something new.',
    view: { yaw: 0, pitch: 30 },
    start: { body: 'a', at: [-8, 1, 0] }, goal: { body: 'c', at: [-1, -3, 10], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-9, -3, -1, 1, 1)], ports: [port(-3, 1, 0, 'x+')], deco: [{ x: -8, z: -2, w: 2, y: 3.5, roof: 'dome' }, { x: -5.2, z: 1.8, w: 1.3, y: 0.4, roof: 'tree' }] },
      { id: 'g', shards: { yaw: 60, pitch: 50 }, blocks: [b(-3, 3, -1, 1, 1, 'slab')], ports: [port(-3, 1, 0, 'x-'), port(2, 1, 1, 'z+')] },
      { id: 'c', blocks: [b(-2, 0, 5, 11, -3)], ports: [port(-1, -3, 5, 'z-')], deco: [{ x: -3, z: 10, w: 2, y: 0, roof: 'spire' }] },
    ],
  },
  {
    name: 'Tide',
    hint: 'The middle tower rises and falls. Follow it with your eye.',
    help: 'As the tower moves, the view that connects it moves too. Go steeper as it rises, or wait for it.',
    view: { yaw: 90, pitch: 30 },
    start: { body: 'a', at: [-8, 0, 0] }, goal: { body: 'c', at: [9, 0, 9], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-9, -4, -1, 1, 0)], ports: [port(-4, 0, 0, 'x+')], deco: [{ x: -10, z: 0, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'e', drift: { amp: 1.5, period: 26, phase: 0.6 }, blocks: [b(0, 4, 2, 4, 4)], ports: [port(0, 4, 3, 'x-'), port(4, 4, 3, 'x+')], deco: [{ x: 2, z: 1.2, w: 1.6, y: 5.6, roof: 'lantern' }] },
      { id: 'c', blocks: [b(8, 10, -2, 10, 0)], ports: [port(8, 0, -1, 'x-')], deco: [{ x: 11, z: 9, w: 2, y: 3, roof: 'spire' }, { x: 11, z: 3, w: 1.5, y: -0.6, roof: 'tree' }] },
    ],
  },
  {
    name: 'Counterweight',
    hint: 'Step on the brass disc.',
    help: 'The disc raises the sunken tower. After that, return to the first terrace and use its other edge.',
    view: { yaw: 45, pitch: 30 },
    start: { body: 'a', at: [-6, 0, 4] }, goal: { body: 'c', at: [0, 0, -10], face: 'z+' },
    pads: [{ id: 'p', body: 'b', at: [7, -4, 1] }],
    bodies: [
      { id: 'a', blocks: [b(-7, -1, 3, 5, 0), b(-7, -5, 0, 3, 0)], ports: [port(-1, 0, 4, 'x+'), port(-6, 0, 0, 'z-')], deco: [{ x: -8, z: 4, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'b', blocks: [b(3, 8, 0, 2, -4)], ports: [port(3, -4, 1, 'x-')], deco: [{ x: 9, z: 1, w: 2, y: -1.5, roof: 'lantern' }] },
      { id: 'c', lift: { pad: 'p', by: [0, 5, 0] }, blocks: [b(-3, -1, -11, -4, 0), b(-1, 1, -11, -9, 0)], ports: [port(-2, 0, -4, 'z+')], deco: [{ x: -4, z: -10, w: 2, y: 3, roof: 'spire' }] },
    ],
  },
  {
    name: 'The same stair twice',
    hint: 'This stair is heavy. It does not turn while you stand on it.',
    help: 'Climb it once to reach the long terrace. Then turn it, so that the terrace leads to its foot, and climb again.',
    view: { yaw: 20, pitch: 36 },
    start: { body: 'a', at: [-8, 0, 0] }, goal: { body: 'c', at: [-3, 1, 12], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-9, -4, -1, 1, 0)], ports: [port(-4, 0, 0, 'x+')], deco: [{ x: -10, z: 0, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'r', rotor: { pivot: [0, 0, 0], angle: 60, heavy: true }, blocks: [b(-3.9, -2.5, -1, 1, 0, 'slab'), b(2.5, 3.9, -1, 1, 4, 'slab')],
        stairs: [{ x: -2.5, z: 0, dir: 'x+', len: 5, y0: 0, y1: 4 }], ports: [port(-3.9, 0, 0, 'x-'), port(3.9, 4, 0, 'x+')] },
      { id: 'b', blocks: [b(8, 10, -9, -3, 0), b(-1, 8, -9, -7, 0), b(-1, 1, -7, -4, 0)], ports: [port(8, 0, -4, 'x-'), port(0, 0, -4, 'z+')], deco: [{ x: 9, z: -10, w: 2, y: 3, roof: 'lantern' }] },
      { id: 'c', blocks: [b(-4, -2, 8, 13, 1)], ports: [port(-3, 1, 8, 'z-')], deco: [{ x: -5, z: 12, w: 2, y: 4, roof: 'spire' }] },
    ],
  },
  {
    name: 'Wheel of fragments',
    hint: 'When the wheel turns, the view that mends it turns too.',
    help: 'Point the broken bridge at your terrace, find the view that mends it, and ride it round. It breaks again when you step off.',
    view: { yaw: -60, pitch: 35 },
    start: { body: 'a', at: [-9, 2, 0] }, goal: { body: 'c', at: [15, -45, -6], face: 'x-' },
    pads: [{ id: 'p', body: 'b', at: [6, -3, -10] }],
    bodies: [
      { id: 'a', blocks: [b(-10, -3, -1, 1, 2)], ports: [port(-3, 2, 0, 'x+')], deco: [{ x: -11, z: 0, w: 2, y: 4.5, roof: 'dome' }, { x: -6, z: 1.8, w: 1.4, y: 1.4, roof: 'tree' }] },
      { id: 'g', rotor: { pivot: [0, 2, 0], angle: 70 }, shards: { yaw: 40, pitch: 35 }, blocks: [b(-2.9, 2.9, -1, 1, 2, 'slab')], ports: [port(-2.9, 2, 0, 'x-'), port(2.9, 2, 0, 'x+')] },
      { id: 'b', blocks: [b(3, 5, -11, -7, -3), b(5, 7, -11, -9, -3)], ports: [port(4, -3, -7, 'z+'), port(7, -3, -10, 'x+')], deco: [{ x: 2, z: -10, w: 2, y: -0.5, roof: 'lantern' }] },
      { id: 'c', lift: { pad: 'p', by: [0, 45, 0] }, blocks: [b(11, 16, -7, -5, -45)], ports: [port(11, -45, -6, 'x-')], deco: [{ x: 15, z: -8, w: 2, y: -42, roof: 'spire' }] },
    ],
  },
  {
    name: 'The observatory',
    hint: 'Everything you know, in one place.',
    help: 'Climb, and look down to the disc. The disc raises the bridge. The broken stones lead to it, and it leads to the dome.',
    view: { yaw: 30, pitch: 34 },
    start: { body: 'a', at: [-13, 0, 6] }, goal: { body: 'e', at: [11, 1, -8], face: 'x-' },
    pads: [{ id: 'p', body: 'b', at: [-1, -3, 10] }],
    bodies: [
      { id: 'a', blocks: [b(-14, -10, 5, 7, 0), b(-7, -5, 5, 7, 2)], stairs: [{ x: -10, z: 6, dir: 'x+', len: 3, y0: 0, y1: 2 }], ports: [port(-6, 2, 7, 'z+')], deco: [{ x: -15, z: 6, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'b', blocks: [b(-3, 1, 9, 13, -3), b(-1, 1, 6, 9, -3)], ports: [port(-2, -3, 9, 'z-'), port(0, -3, 6, 'z-')], deco: [{ x: 2, z: 11, w: 2, y: -0.5, roof: 'lantern' }] },
      { id: 'g', shards: { yaw: -50, pitch: 38 }, blocks: [b(-1, 1, 0, 6, -3, 'slab')], ports: [port(0, -3, 6, 'z+'), port(0, -3, 0, 'z-')] },
      { id: 'r', rotor: { pivot: [0, -8, -2.95], angle: 0 }, lift: { pad: 'p', by: [0, 5, 0] }, blocks: [b(-2.9, 2.9, -3.95, -1.95, -8, 'slab')], ports: [port(-2.9, -8, -2.95, 'x-'), port(2.9, -8, -2.95, 'x+')] },
      { id: 'e', blocks: [b(7, 12, -9, -7, 1)], ports: [port(7, 1, -8, 'x-')], deco: [{ x: 13, z: -8, w: 3, y: 4, roof: 'dome' }, { x: 9, z: -6, w: 1.6, y: 3, roof: 'spire' }] },
    ],
  },
];
