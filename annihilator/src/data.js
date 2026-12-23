// Towers, maps, and waves. Every number that controls balance is in this file.

// dial: largest operand at each level. every: seconds between uses.
export const TOWERS = {
  sub: {
    name: 'Subtract', sign: k => `\u2212${k}`, cost: 50, color: '#e2503c',
    dial: [3, 6, 12], min: 1, start: 1, range: [3.7, 4.1, 4.6], every: k => 0.6 + 0.05 * k,
    does: 'Fires fast at one number. A large dial is stronger, but it cannot finish a small number.',
    top: 'Level 3 hits two targets at once.',
  },
  div: {
    name: 'Divide', sign: k => `\u00f7${k}`, cost: 110, color: '#d9a441',
    dial: [3, 6, 10], min: 2, start: 2, range: [3.3, 3.6, 4.1], every: () => 2.3,
    does: 'Cuts a number down. A remainder breaks off as a new enemy. A prime cannot be cut.',
    top: 'Level 3 destroys remainders of 1 and 2.',
  },
  add: {
    name: 'Add', sign: k => `+${k}`, cost: 60, color: '#3f7be0',
    dial: [3, 6, 12], min: 1, start: 2, range: [4.0, 4.5, 5.0], every: k => 1.0 + 0.05 * k, blast: 1.5,
    does: 'Throws a shell at negative numbers. Every number in the blast changes, also positive ones.',
    top: 'Level 3 affects only negative numbers.',
  },
  lim: {
    name: 'Limit', sign: () => 'lim', cost: 80, color: '#58b7a6',
    range: [2.8, 3.2, 3.7], slow: [0.5, 0.4, 0.3], every: () => 0,
    does: 'Slows everything near it. The nearer the enemy, the slower it moves.',
    top: 'Each level slows more.',
  },
  ddx: {
    name: 'Derivative', sign: () => 'd/dx', cost: 130, color: '#f0a92b',
    range: [2.9, 3.2, 3.6], every: (k, l) => [2.4, 1.9, 1.6][l],
    does: 'Sends out a pulse that differentiates every function in range by x. Plain numbers ignore it.',
    top: 'Level 3 differentiates twice in each pulse.',
  },
  sum: {
    name: 'Sum', sign: () => '\u03a3', cost: 120, color: '#b56bd1',
    range: [3.3, 3.7, 4.2], grab: [3, 5, 8], every: (k, l) => [4.5, 3.8, 3.2][l],
    does: 'Pulls numbers back to the last one and adds them together. Opposites cancel.',
    top: 'Each level collects more numbers.',
  },
  root: {
    name: 'Root', sign: () => '\u221a', cost: 170, color: '#9fc24d',
    range: [6.2, 7.0, 8.0], every: (k, l) => [5, 4.2, 3.4][l],
    does: 'Hits the largest number from far away. Perfect squares leave nothing behind.',
    top: 'Level 3 takes the root again after a perfect square.',
  },
  ddy: {
    name: 'Partial', sign: () => '\u2202/\u2202y', cost: 180, color: '#36b98c',
    range: [4.4, 5.0, 5.8], every: (k, l) => [3.4, 2.7, 2.2][l],
    does: 'Differentiates one function by y. A function without y becomes 0 at once.',
    top: 'Level 3 hits two targets at once.',
  },
  ln: {
    name: 'Log', sign: () => 'ln', cost: 150, color: '#d95a9a',
    range: [3.6, 4.0, 4.6], every: (k, l) => [3, 2.4, 1.8][l],
    does: 'Removes the e from a pure exponential and leaves the exponent.',
    top: 'Level 3 removes every nested e in one hit.',
  },
};
export const ORDER = ['sub', 'div', 'add', 'lim', 'ddx', 'sum', 'root', 'ddy', 'ln'];
export const upgradeCost = (type, level) => Math.round(TOWERS[type].cost * [0.9, 1.6][level] / 5) * 5;

export const BOARD = { w: 28, d: 17 };

// A wave is a list of [enemies, seconds between them, seconds before the first].
// Enemies: "6*2-5" = six random numbers from 2 to 5. "n"egative, "c"ounter, "5!" factorial,
// "p20-40" random primes, "boss:" prefix. Other text is a function.
export const MAPS = [
  {
    id: 'line', name: 'Number line', blurb: 'Numbers only. Learn to subtract, divide, and add.',
    chalk: 170, lives: 20,
    unlock: { sub: 1, div: 3, add: 5, lim: 7 },
    height: (x, z) => 0.35 * Math.cos(x * 0.24) * Math.cos(z * 0.3),
    paths: [[[-16, -5.6], [-9, -5.8], [-1, -5.4], [6, -5.6], [10.6, -3.6], [10.4, 1.6], [6.5, 4.8], [-1, 5.2], [-8, 4.6], [-9.6, 1], [-6.4, -1.4], [-2.6, -0.8], [1.5, 0]]],
    waves: [
      [['6*1-3', 1.5, 0]],
      [['10*2-5', 1.2, 0]],
      [['3*12-18', 3, 0], ['6*2-4', 1, 5]],
      [['6*20-36', 2.2, 0]],
      [['6*n3-6', 1.3, 0], ['5*8-14', 1.6, 5]],
      [['7*24-48', 1.8, 0], ['6*n4-9', 1.4, 5]],
      [['20*3-7', 0.55, 0]],
      [['7*p20-50', 1.9, 0], ['6*n8-15', 1.4, 4]],
      [['5*100-150', 2.8, 0], ['10*5-9', 0.8, 6]],
      [['8*n10-20', 1.2, 0], ['boss:1729', 1, 5], ['12*6-12', 0.9, 8]],
    ],
  },
  {
    id: 'sine', name: 'Sine wave', blurb: 'Functions arrive. Differentiate them until nothing is left.',
    chalk: 460, lives: 20,
    unlock: { sub: 1, div: 1, add: 1, lim: 1, ddx: 1, sum: 5, root: 7, ddy: 8 },
    height: (x, z) => 0.55 * Math.sin(x * 0.33) * Math.cos(z * 0.2),
    paths: [Array.from({ length: 60 }, (_, i) => { const a = i * 0.284; return [-16 + a / 0.62 - 0.72 * Math.min(1, a / 1.6) * Math.sin(2 * a), 5.3 * Math.sin(a)]; })],
    waves: [
      [['6*4-9', 1.2, 0], ['2*x', 2.4, 3]],
      [['5*x^2', 2, 0], ['5*5-9', 1, 3]],
      [['6*20-40', 1.7, 0], ['4*x^2+x', 2, 3]],
      [['4*c6-10', 2.2, 0], ['6*n5-10', 1.2, 4]],
      [['24*2-6', 0.45, 0], ['3*x^3', 2.4, 4]],
      [['4*4!', 2.4, 0], ['5*3x^2+2x', 1.8, 3]],
      [['4*100-200', 2.6, 0], ['8*n10-18', 1.1, 3], ['4*x^3', 2, 6]],
      [['3*sinx', 3, 0], ['8*p30-70', 1.5, 2]],
      [['5*c20-40', 2, 0], ['5*x^4', 1.9, 3], ['10*n4-9', 0.7, 7]],
      [['3*400-900', 3.2, 0], ['7*x^3+x^2', 1.5, 3]],
      [['5*5!', 2, 0], ['4*sinx+x^2', 2.4, 3], ['16*4-9', 0.5, 8]],
      [['8*x^4', 1.3, 0], ['boss:7!', 1, 3], ['12*n9-20', 0.9, 7]],
    ],
  },
  {
    id: 'saddle', name: 'Two variables', blurb: 'Two entrances. x and y mix, and e to the x will not die by itself.',
    chalk: 1200, lives: 20,
    unlock: { sub: 1, div: 1, add: 1, lim: 1, ddx: 1, sum: 1, root: 1, ddy: 1, ln: 3 },
    height: (x, z) => 0.011 * x * x - 0.024 * z * z,
    paths: [
      [[-16, 6], [-10, 6.2], [-3, 5.6], [4, 6], [9.4, 4.6], [10, 1], [6.8, -1.2], [3.4, -1], [0, 0]],
      [[16, -6], [10, -6.2], [3, -5.6], [-4, -6], [-9.4, -4.6], [-10, -1], [-6.8, 1.2], [-3.4, 1], [0, 0]],
    ],
    waves: [
      [['6*x^2', 1.8, 0], ['4*y', 2, 2]],
      [['5*y^2', 2.2, 0], ['6*5-14', 1.6, 2]],
      [['4*xy', 3, 0], ['3*e^{x}', 3.4, 6]],
      [['5*e^{x}', 2.2, 0], ['6*n5-10', 1.5, 2]],
      [['6*x^2y', 1.9, 0], ['4*c8-16', 2, 2]],
      [['3*e^{x+y}', 4, 0], ['5*30-60', 2.2, 2]],
      [['5*sinx', 1.8, 0], ['5*x^2y^2', 2, 2], ['16*3-9', 0.5, 6]],
      [['5*e^{x}+x^2', 2.2, 0], ['8*p60-140', 1.3, 2]],
      [['5*6!', 2, 0], ['6*y^3', 1.6, 2], ['12*n10-30', 0.8, 6]],
      [['5*e^{x^2}', 2, 0], ['5*e^{x+y}', 2, 3], ['6*c40-80', 1.5, 5]],
      [['4*e^{e^{x}}', 2.6, 0], ['10*x^2y^2', 1.2, 2], ['6*500-999', 1.6, 6]],
      [['24*8-20', 0.4, 0], ['6*e^{xy}', 1.8, 3], ['5*7!', 2.2, 6]],
      [['6*x^3y^2', 1.5, 0], ['6*e^{x+y}', 1.7, 2], ['10*p100-300', 1.1, 5]],
      [['boss:e^{e^{x^2y^2}}', 1, 0], ['9*e^{x+y}', 1.4, 4], ['6*2000-5000', 2.2, 6], ['boss:9999', 1, 14]],
    ],
  },
];
