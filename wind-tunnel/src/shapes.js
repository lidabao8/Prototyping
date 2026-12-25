// Outlines. A shape is a closed loop of [x, y] points, chord 0..1, y up,
// that starts at the trailing edge, goes over the top to the nose, and comes back below.
export function naca(code, n = 80) {
  const five = code.length === 5, t = +code.slice(-2) / 100, m = +code[0] / 100, p = +code[1] / 10;
  // five-digit mean line (standard camber positions)
  const five5 = { 210: [.0580, 361.4], 220: [.1260, 51.64], 230: [.2025, 15.957], 240: [.2900, 6.643], 250: [.3910, 3.230] }[code.slice(0, 3)];
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos(Math.PI * i / n)) / 2;
    const y = 5 * t * (.2969 * Math.sqrt(x) - .1260 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4);
    let c = 0, s = 0;
    if (five) { const [r, k] = five5; if (x < r) { c = k / 6 * (x ** 3 - 3 * r * x * x + r * r * (3 - r) * x); s = k / 6 * (3 * x * x - 6 * r * x + r * r * (3 - r)); } else { c = k * r ** 3 / 6 * (1 - x); s = -k * r ** 3 / 6; } }
    else if (m) { if (x < p) { c = m / p / p * (2 * p * x - x * x); s = 2 * m / p / p * (p - x); } else { c = m / (1 - p) ** 2 * (1 - 2 * p + 2 * p * x - x * x); s = 2 * m / (1 - p) ** 2 * (p - x); } }
    const a = Math.atan(s); up.push([x - y * Math.sin(a), c + y * Math.cos(a)]); lo.push([x + y * Math.sin(a), c - y * Math.cos(a)]);
  }
  return [...up.reverse(), ...lo.slice(1, -1)];
}
