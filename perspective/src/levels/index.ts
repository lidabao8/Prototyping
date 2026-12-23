import type { Block, LevelDef, Style } from '../logic/types';

const b = (x0: number, x1: number, z0: number, z1: number, y: number, style: Style = 'tower', depth?: number): Block =>
  ({ x0, x1, z0, z1, y, style, depth });

/**
 * Every open edge of every platform can connect to every other one. What keeps a puzzle
 * honest is therefore only its shape:
 * - Two platforms at the same height never connect by view, only by touch.
 * - Edges connect only if they face each other, so a building that stands at an angle
 *   can be reached only from a bridge that is turned to the same angle.
 * - The camera stays between 10 and 68 degrees, so a deep building is out of reach.
 * `crossings` is the intended minimum. `npm run solve` fails if a shorter way exists.
 */
export const LEVELS: LevelDef[] = [
  {
    name: 'First light',
    hint: 'Drag to turn the view. Roll the marble with W A S D.',
    help: 'Turn the view until the two terraces look like one, then take a run at the kerb. If the view is a little wrong, there is a step.',
    view: { yaw: -5, pitch: 31 }, crossings: 1,
    start: { body: 'a', at: [-7, 2, 3] }, goal: { body: 'b', at: [7, -1, 0], face: 'x-' },
    bodies: [
      { id: 'a', blocks: [b(-8, -2, 2, 4, 2)],
        deco: [{ x: -7, z: 1, w: 2, y: 4, roof: 'dome' }, { x: -7.3, z: 4.8, w: 1.4, y: 0.4, roof: 'tree' }] },
      { id: 'b', blocks: [b(2, 8, -1, 1, -1)],
        deco: [{ x: 9, z: -1.5, w: 2, y: 2.5, roof: 'spire' }, { x: 6, z: -1.8, w: 1.4, y: -1.5, roof: 'tree' }] },
    ],
  },
  {
    name: 'Two winds',
    hint: 'One view opens the first gap. Another opens the second.',
    help: 'Cross the first gap, then turn the view to the other side while the marble is on the middle terrace.',
    view: { yaw: 5, pitch: 38 }, crossings: 2,
    start: { body: 'a', at: [-8, 0, 4] }, goal: { body: 'c', at: [6, -1, -7], face: 'z+' },
    bodies: [
      { id: 'a', blocks: [b(-9, -5, 3, 5, 0)], deco: [{ x: -10, z: 4, w: 2, y: 3, roof: 'dome' }] },
      { id: 'b', blocks: [b(-1, 3, 5, 7, 3), b(1, 3, 1, 5, 3)],
        deco: [{ x: 3.8, z: 6, w: 1.6, y: 4.5, roof: 'lantern' }] },
      { id: 'c', blocks: [b(5, 7, -8, -2, -1)], deco: [{ x: 8, z: -7, w: 2, y: 2, roof: 'spire' }, { x: 4.2, z: -5, w: 1.3, y: -1.6, roof: 'tree' }] },
    ],
  },
  {
    name: 'High eye, low eye',
    hint: 'Look from high above, and then from close to the horizon.',
    help: 'The first gap closes from a steep view. The second closes from a shallow one, on the far side.',
    view: { yaw: 60, pitch: 30 }, crossings: 2,
    start: { body: 'a', at: [-7, 3, 0] }, goal: { body: 'c', at: [7, 0, 12], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-8, -4, -1, 1, 3)], deco: [{ x: -9, z: 0, w: 2, y: 5.5, roof: 'spire' }] },
      { id: 'b', blocks: [b(-2, 4, -4, -2, -2), b(2, 4, -2, 4, -2)],
        deco: [{ x: 4.9, z: -3, w: 1.8, y: 0.5, roof: 'dome' }] },
      { id: 'c', blocks: [b(6, 8, 9, 13, 0)], deco: [{ x: 5, z: 12, w: 2, y: 2.4, roof: 'dome' }] },
    ],
  },
  {
    name: 'The way up is down',
    hint: 'The door is level with you, and so out of reach. Climb.',
    help: 'Roll up the ramp. Terraces at one height never meet. From the top of the ramp, the door is one step down.',
    view: { yaw: 35, pitch: 28 }, crossings: 1,
    start: { body: 'a', at: [-6, 0, 0] }, goal: { body: 'b', at: [0, 0, 8], face: 'x+' },
    bodies: [
      { id: 'a', blocks: [b(-7, -3, -1, 1, 0), b(3, 5, -1, 1, 4)], stairs: [{ x: -3, z: 0, dir: 'x+', len: 6, y0: 0, y1: 4 }], deco: [{ x: -8, z: 0, w: 2, y: 2, roof: 'dome' }, { x: 5.9, z: 0, w: 1.8, y: 6, roof: 'lantern' }] },
      { id: 'b', blocks: [b(8, 10, 5, 9, 0), b(-1, 8, 7, 9, 0)],
        deco: [{ x: -2, z: 8, w: 2, y: 3, roof: 'spire' }, { x: 4, z: 9.7, w: 1.4, y: -0.5, roof: 'tree' }] },
    ],
  },
  {
    name: 'Always climbing',
    hint: 'Three ramps, and you never get higher.',
    help: 'From the right side, the top of each ramp meets the foot of the next.',
    view: { yaw: 5, pitch: 48 }, crossings: 2,
    start: { body: 'a', at: [11, 0, 8] }, goal: { body: 'c', at: [-12, 3, -6], face: 'x+' },
    bodies: [
      { id: 'a', blocks: [b(8, 12, 7, 9, 0), b(2, 4, 7, 9, 3)], stairs: [{ x: 8, z: 8, dir: 'x-', len: 4, y0: 0, y1: 3 }],
        deco: [{ x: 13, z: 8, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'b', blocks: [b(-3, -1, 4, 6, 0), b(-3, -1, -2, 0, 3)], stairs: [{ x: -2, z: 4, dir: 'z-', len: 4, y0: 0, y1: 3 }], deco: [{ x: -4, z: 5, w: 1.6, y: 1.6, roof: 'tree' }] },
      { id: 'c', blocks: [b(-6, -4, -7, -5, 0), b(-13, -10, -7, -5, 3)], stairs: [{ x: -6, z: -6, dir: 'x-', len: 4, y0: 0, y1: 3 }], deco: [{ x: -14, z: -6, w: 2, y: 6, roof: 'spire' }] },
    ],
  },
  {
    name: 'Turntable',
    hint: 'Drag the blue drum to turn the bridge. It carries you.',
    help: 'Turn the bridge to reach you, roll on to it, and then turn it with the marble on top.',
    view: { yaw: 35, pitch: 38 }, crossings: 2,
    start: { body: 'a', at: [-8, 0, 0] }, goal: { body: 'c', at: [0, 0, -8], face: 'z+' },
    bodies: [
      { id: 'a', blocks: [b(-9, -3, -1, 1, 0)], deco: [{ x: -8, z: 2, w: 2, y: 2.5, roof: 'dome' }, { x: -5.4, z: -1.8, w: 1.4, y: -0.6, roof: 'tree' }] },
      { id: 'r', rotor: { pivot: [0, 0, 0], angle: 50 }, blocks: [b(-2.9, 2.9, -1, 1, 0, 'slab')] },
      { id: 'c', blocks: [b(-1, 1, -9, -3, 0)], deco: [{ x: 2, z: -8, w: 2, y: 3, roof: 'spire' }] },
    ],
  },
  {
    name: 'Compass arm',
    hint: 'Point the bridge at what you want to reach, then look along it.',
    help: 'The far buildings stand at an angle. Ride the bridge, turn it to their angle, and then close the gap with the view.',
    view: { yaw: 70, pitch: 45 }, crossings: 3,
    start: { body: 'a', at: [-8, 2, 0] }, goal: { body: 'c', at: [9, 2, -6], face: 'x-' },
    bodies: [
      { id: 'a', blocks: [b(-9, -3, -1, 1, 2)], deco: [{ x: -10, z: 0, w: 2, y: 4.5, roof: 'dome' }] },
      { id: 'r', rotor: { pivot: [0, 2, 0], angle: -40 }, blocks: [b(-2.9, 2.9, -1, 1, 2, 'slab')] },
      { id: 'b', turn: { pivot: [0, 0, 0], angle: -45 }, blocks: [b(-5, -3, -11, -6, -2), b(-3, 1, -11, -9, -2)],
        deco: [{ x: -6, z: -10, w: 2, y: 0.5, roof: 'spire' }] },
      { id: 'c', turn: { pivot: [0, 0, 0], angle: -45 }, blocks: [b(5, 10, -7, -5, 2)], deco: [{ x: 11, z: -6, w: 2, y: 5, roof: 'lantern' }] },
    ],
  },
  {
    name: 'Two arms',
    hint: 'Each bridge must offer its hand to the other.',
    help: 'Edges that do not face each other never connect. Make the bridges parallel, and then turn the second one toward the last tower.',
    view: { yaw: 10, pitch: 40 }, crossings: 3,
    start: { body: 'a', at: [-6, -2, 9] }, goal: { body: 'c', at: [5, 2, 8], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-7, -5, 5, 10, -2)], deco: [{ x: -4, z: 9, w: 2, y: 1, roof: 'dome' }] },
      { id: 'r', rotor: { pivot: [-6, 2, 0], angle: 30 }, blocks: [b(-8.9, -3.1, -1, 1, 2, 'slab')] },
      { id: 's', rotor: { pivot: [5, -2, -5], angle: 65 }, blocks: [b(2.1, 7.9, -6, -4, -2, 'slab')] },
      { id: 'c', turn: { pivot: [5, 0, 5], angle: 45 }, blocks: [b(4, 6, 3, 9, 2)], deco: [{ x: 7, z: 8, w: 2, y: 5, roof: 'spire' }, { x: 3.2, z: 5, w: 1.4, y: 1.4, roof: 'tree' }] },
    ],
  },
  {
    name: 'Broken bridge',
    hint: 'The bridge is not broken. You are looking at it from the wrong place.',
    help: 'Every stone is solid by itself. Turn the view until they fall into line, or the marble will hit an edge. Once whole, they hold while the marble is on them.',
    view: { yaw: -30, pitch: 45 }, crossings: 4,
    start: { body: 'a', at: [-8, 0, 3] }, goal: { body: 'c', at: [5, 0, -8], face: 'z+' },
    bodies: [
      { id: 'a', blocks: [b(-9, -4, 2, 4, 0)], deco: [{ x: -10, z: 3, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'g', shards: { yaw: 25, pitch: 32 }, blocks: [b(-4, 2, 2, 4, 0, 'slab')] },
      { id: 'b', blocks: [b(2, 6, 2, 4, 0), b(4, 6, 1, 2, 0)], deco: [{ x: 7, z: 3, w: 2, y: 2, roof: 'lantern' }] },
      { id: 'h', shards: { yaw: 110, pitch: 15 }, blocks: [b(4, 6, -5, 1, 0, 'slab')] },
      { id: 'c', blocks: [b(4, 6, -9, -5, 0)], deco: [{ x: 3, z: -8, w: 2, y: 3, roof: 'spire' }] },
    ],
  },
  {
    name: 'Hold it together',
    hint: 'Stones stay whole while the marble is on them. Use that.',
    help: 'Find the view that mends the stones and brings them to you. Roll on to them, then turn the view. They hold.',
    view: { yaw: 0, pitch: 30 }, crossings: 2,
    start: { body: 'a', at: [-8, 1, 0] }, goal: { body: 'c', at: [17, 1, 1], face: 'x-' },
    bodies: [
      { id: 'a', blocks: [b(-9, -3, -1, 1, 1)], deco: [{ x: -8, z: -2, w: 2, y: 3.5, roof: 'dome' }, { x: -5.2, z: 1.8, w: 1.3, y: 0.4, roof: 'tree' }] },
      { id: 'g', shards: { yaw: -60, pitch: 35 }, blocks: [b(2, 8, -4, -2, -3, 'slab')] },
      { id: 'c', blocks: [b(12, 18, 0, 2, 1)], deco: [{ x: 19, z: 1, w: 2, y: 4, roof: 'spire' }] },
    ],
  },
  {
    name: 'Tide',
    hint: 'The middle tower rises and falls. Follow it with your eye.',
    help: 'As the tower moves, the view that connects it moves too. Go steeper as it rises, or wait for it.',
    view: { yaw: 90, pitch: 30 }, crossings: 2,
    start: { body: 'a', at: [-8, 0, 0] }, goal: { body: 'c', at: [9, 0, 9], face: 'z-' },
    bodies: [
      { id: 'a', blocks: [b(-9, -4, -1, 1, 0)], deco: [{ x: -10, z: 0, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'e', drift: { amp: 1.5, period: 26, phase: 0.6 }, blocks: [b(0, 4, 2, 4, 4)], deco: [{ x: 2, z: 1.2, w: 1.6, y: 5.6, roof: 'lantern' }] },
      { id: 'c', blocks: [b(8, 10, -2, 10, 0)], deco: [{ x: 11, z: 9, w: 2, y: 3, roof: 'spire' }, { x: 11, z: 3, w: 1.5, y: -0.6, roof: 'tree' }] },
    ],
  },
  {
    name: 'Counterweight',
    hint: 'Roll over the brass disc.',
    help: 'The disc raises a sunken tower to its own height. Return to the first terrace, and look down to the tower from there.',
    view: { yaw: 45, pitch: 30 }, crossings: 3,
    start: { body: 'a', at: [-6, 0, 4] }, goal: { body: 'c', at: [0, -50, -10], face: 'z+' },
    pads: [{ id: 'p', body: 'b', at: [7, -4, 1] }],
    bodies: [
      { id: 'a', blocks: [b(-7, -1, 3, 5, 0), b(-7, -5, 0, 3, 0)], deco: [{ x: -8, z: 4, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'b', blocks: [b(3, 8, 0, 2, -4)], deco: [{ x: 9, z: 1, w: 2, y: -1.5, roof: 'lantern' }] },
      { id: 'c', lift: { pad: 'p', by: [0, 46, 0] }, blocks: [b(-3, -1, -11, -4, -50), b(-1, 1, -11, -9, -50)], deco: [{ x: -4, z: -10, w: 2, y: -47, roof: 'spire' }] },
    ],
  },
  {
    name: 'The same slope twice',
    hint: 'This ramp is heavy. It does not turn while the marble is on it.',
    help: 'Everything else is at one height, so only the ramp can join it. Use it to reach the disc, then use it again from the other side.',
    view: { yaw: 20, pitch: 36 }, crossings: 4,
    start: { body: 'a', at: [-8, 0, 0] }, goal: { body: 'c', at: [-3, -45, 12], face: 'z-' },
    pads: [{ id: 'p', body: 'b', at: [0, 0, -8] }],
    bodies: [
      { id: 'a', blocks: [b(-9, -4, -1, 1, 0)], deco: [{ x: -10, z: 0, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'r', rotor: { pivot: [0, 0, 0], angle: 60, heavy: true }, blocks: [b(-3.9, -2.5, -1, 1, 0, 'slab'), b(2.5, 3.9, -1, 1, 4, 'slab')],
        stairs: [{ x: -2.5, z: 0, dir: 'x+', len: 5, y0: 0, y1: 4 }] },
      { id: 'b', blocks: [b(8, 10, -9, -3, 0), b(-1, 8, -9, -7, 0), b(-1, 1, -7, -4, 0)], deco: [{ x: 9, z: -10, w: 2, y: 3, roof: 'lantern' }] },
      { id: 'c', lift: { pad: 'p', by: [0, 45, 0] }, blocks: [b(-4, -2, 8, 13, -45)], deco: [{ x: -5, z: 12, w: 2, y: -42, roof: 'spire' }] },
    ],
  },
  {
    name: 'Wheel of fragments',
    hint: 'When the wheel turns, the view that mends it turns too.',
    help: 'Point the broken bridge at your terrace, find the view that mends it, and ride it round. It breaks again when you roll off.',
    view: { yaw: -60, pitch: 35 }, crossings: 3,
    start: { body: 'a', at: [-9, 2, 0] }, goal: { body: 'c', at: [15, -45, -6], face: 'x-' },
    pads: [{ id: 'p', body: 'b', at: [6, -3, -10] }],
    bodies: [
      { id: 'a', blocks: [b(-10, -3, -1, 1, 2)], deco: [{ x: -11, z: 0, w: 2, y: 4.5, roof: 'dome' }, { x: -6, z: 1.8, w: 1.4, y: 1.4, roof: 'tree' }] },
      { id: 'g', rotor: { pivot: [0, 2, 0], angle: 70 }, shards: { yaw: 40, pitch: 35 }, blocks: [b(-2.9, 2.9, -1, 1, 2, 'slab')] },
      { id: 'b', turn: { pivot: [0, 0, 0], angle: 45 }, blocks: [b(3, 5, -11, -7, -3), b(5, 7, -11, -9, -3)], deco: [{ x: 2, z: -10, w: 2, y: -0.5, roof: 'lantern' }] },
      { id: 'c', lift: { pad: 'p', by: [0, 45, 0] }, turn: { pivot: [0, 0, 0], angle: 45 }, blocks: [b(11, 16, -7, -5, -45)], deco: [{ x: 15, z: -8, w: 2, y: -42, roof: 'spire' }] },
    ],
  },
  {
    name: 'The observatory',
    hint: 'Everything you know, in one place.',
    help: 'Climb, and look down to the disc. The disc raises the bridge. The broken stones lead to it, and it leads to the dome.',
    view: { yaw: 30, pitch: 34 }, crossings: 4,
    start: { body: 'a', at: [-13, 0, 6] }, goal: { body: 'e', at: [11, 1, -8], face: 'x-' },
    pads: [{ id: 'p', body: 'b', at: [-1, -3, 10] }],
    bodies: [
      { id: 'a', blocks: [b(-14, -10, 5, 7, 0), b(-7, -5, 5, 7, 2)], stairs: [{ x: -10, z: 6, dir: 'x+', len: 3, y0: 0, y1: 2 }], deco: [{ x: -15, z: 6, w: 2, y: 2.5, roof: 'dome' }] },
      { id: 'b', blocks: [b(-3, 1, 9, 13, -3), b(-1, 1, 6, 9, -3)], deco: [{ x: 2, z: 11, w: 2, y: -0.5, roof: 'lantern' }] },
      { id: 'g', shards: { yaw: -50, pitch: 38 }, blocks: [b(-1, 1, 0, 6, -3, 'slab')] },
      { id: 'r', rotor: { pivot: [0, -53, -2.95], angle: 0 }, lift: { pad: 'p', by: [0, 50, 0] }, blocks: [b(-2.9, 2.9, -3.95, -1.95, -53, 'slab')] },
      { id: 'e', turn: { pivot: [9, 0, -8], angle: 45 }, blocks: [b(7, 12, -9, -7, 1)], deco: [{ x: 10.5, z: -10.6, w: 3, y: 3, roof: 'dome' }, { x: 9, z: -6, w: 1.6, y: 3, roof: 'spire' }] },
    ],
  },
];
