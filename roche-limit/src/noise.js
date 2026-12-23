// Seeded random numbers, gradient noise, and the asteroid shape functions.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const P = new Uint8Array(512);
{
  const r = rng(90210), p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
}
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
function grad(h, x, y, z) {
  h &= 15;
  const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
}
// wrap: optional lattice period, used to make tileable textures
export function noise3(x, y, z, wrap = 256) {
  const xf = Math.floor(x), yf = Math.floor(y), zf = Math.floor(z);
  const m = v => ((v % wrap) + wrap) % wrap & 255;
  const X = m(xf), X1 = m(xf + 1), Y = m(yf), Y1 = m(yf + 1), Z = m(zf), Z1 = m(zf + 1);
  x -= xf; y -= yf; z -= zf;
  const u = fade(x), v = fade(y), w = fade(z);
  const a = P[X] + Y, a1 = P[X] + Y1, b = P[X1] + Y, b1 = P[X1] + Y1;
  return lerp(
    lerp(lerp(grad(P[P[a] + Z], x, y, z), grad(P[P[b] + Z], x - 1, y, z), u),
         lerp(grad(P[P[a1] + Z], x, y - 1, z), grad(P[P[b1] + Z], x - 1, y - 1, z), u), v),
    lerp(lerp(grad(P[P[a] + Z1], x, y, z - 1), grad(P[P[b] + Z1], x - 1, y, z - 1), u),
         lerp(grad(P[P[a1] + Z1], x, y - 1, z - 1), grad(P[P[b1] + Z1], x - 1, y - 1, z - 1), u), v), w);
}
export function fbm(x, y, z, oct, wrap) {
  let s = 0, a = 0.5;
  for (let i = 0; i < oct; i++) {
    s += a * noise3(x, y, z, wrap); a *= 0.5; x *= 2; y *= 2; z *= 2; if (wrap) wrap *= 2;
  }
  return s;
}

// An asteroid is a radius for each direction. The same function builds the mesh
// and answers collision tests, so what you see is what you hit.
export function makeShape(seed) {
  const r = rng(seed * 7919 + 13);
  const dir = () => { const z = r() * 2 - 1, a = r() * 6.2832, s = Math.sqrt(1 - z * z); return [Math.cos(a) * s, Math.sin(a) * s, z]; };
  const ox = r() * 60, oy = r() * 60, oz = r() * 60;
  const ax = 0.72 + r() * 0.38, ay = 0.66 + r() * 0.34, az = 0.85 + r() * 0.3;
  const cuts = Array.from({ length: 7 + (r() * 5 | 0) }, () => [...dir(), 0.62 + r() * 0.26]);
  const craters = Array.from({ length: 5 + (r() * 6 | 0) }, () => [...dir(), 0.14 + r() * r() * 0.42]);
  return (x, y, z) => {
    let d = 1 / Math.sqrt((x / ax) ** 2 + (y / ay) ** 2 + (z / az) ** 2);
    d *= 1 + 0.42 * fbm(x * 1.3 + ox, y * 1.3 + oy, z * 1.3 + oz, 2);
    for (const c of cuts) {
      const k = x * c[0] + y * c[1] + z * c[2];
      if (k > 0.3) {                                    // chiselled fracture faces
        const pl = c[3] / k, h = Math.max(0, 0.07 - Math.abs(d - pl)) / 0.07;
        d = Math.min(d, pl) - h * h * 0.0175;
      }
    }
    for (const c of craters) {
      const q = Math.sqrt(Math.max(0, 2 - 2 * (x * c[0] + y * c[1] + z * c[2]))) / c[3];
      if (q < 1.7) {
        const e = (q - 1.02) / 0.22;
        if (q < 1) d += c[3] * 0.3 * (q * q - 1);
        d += c[3] * 0.075 * Math.exp(-e * e);
      }
    }
    const rg = 1 - Math.abs(noise3(x * 3.1 + oy, y * 3.1 + oz, z * 3.1 + ox) * 1.8);
    return d + 0.05 * (rg - 0.5) + 0.05 * fbm(x * 6 + oz, y * 6 + ox, z * 6 + oy, 3);
  };
}
