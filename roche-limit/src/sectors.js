// Every stage of the descent. Distances are world units (1 unit = 3 m on the HUD).
// density: rocks per 40-unit slab. clear: free radius around the guaranteed safe line.
// hazards: obstacles other than rocks, the new one first (see hazards.js). hazGap: distance between them.
// weave: how far that line swings. drift: sideways rock speed.
export const SECTORS = [
  { name: 'Outer ring', at: 'in the outer ring', note: 'Loose rubble and long sight lines. Learn how the ship slides.',
    len: 3600, density: 7, r: [2.5, 17], clear: 17, weave: 34, drift: 0, speed: 78, hazards: [], hazGap: 0, giants: 0, heat: 0, ice: 0, tide: 0,
    sun: [-0.86, 0.42, -0.52], sunCol: 0xffe2bd, sunPow: 4.2, sky: [0x07080f, 0x2b3148, 0x8a5a4a], dust: 0x6f6470, haze: 0.00062, rock: [0x8b7c6d, 0x4a3f3a], planet: 15 },
  { name: 'The shoals', at: 'in the shoals', note: 'A wrecked shipyard. Its girders tumble among drifting rocks.',
    len: 4000, density: 9.5, r: [2.5, 21], clear: 14, weave: 46, drift: 7, speed: 86, hazards: ['girder'], hazGap: 430, giants: 0, heat: 0, ice: 0, tide: 0,
    sun: [-0.7, 0.34, -0.72], sunCol: 0xffd3a0, sunPow: 4.4, sky: [0x0a0810, 0x3b2a3c, 0xb06a48], dust: 0x8a6656, haze: 0.0008, rock: [0x927a63, 0x4b3a33], planet: 19 },
  { name: 'Moonfall', at: 'at Moonfall', note: 'Slabs of the broken moon, and dead stations. Fly through the rings.',
    len: 4200, density: 7.5, r: [3, 20], clear: 13, weave: 58, drift: 4, speed: 92, hazards: ['ring', 'girder'], hazGap: 480,
    giants: 0.42, heat: 0.12, ice: 0, tide: 0,
    sun: [-0.52, 0.2, -0.84], sunCol: 0xffc38c, sunPow: 4.6, sky: [0x0b080d, 0x4a2c2e, 0xc9774a], dust: 0x94664e, haze: 0.00085, rock: [0x85705f, 0x40332f], planet: 24 },
  { name: 'Ice veil', at: 'in the ice veil', note: 'Vents in the ice blow in bursts and push the ship aside.',
    len: 4200, density: 12, r: [2, 18], clear: 12, weave: 60, drift: 8, speed: 92, hazards: ['vent', 'girder'], hazGap: 300,
    giants: 0.1, heat: 0, ice: 1, tide: 0,
    sun: [-0.4, 0.42, -0.82], sunCol: 0xdfeaff, sunPow: 4.0, sky: [0x060b12, 0x24485a, 0x9fb9bd], dust: 0x7d9aa6, haze: 0.0021, rock: [0xa9bcc4, 0x54707c], planet: 28 },
  { name: 'Core field', at: 'in the core field', note: 'Molten rock in an old minefield. A mine that blinks fast is near you.',
    len: 4600, density: 11, r: [2.5, 24], clear: 11.5, weave: 66, drift: 17, speed: 100, hazards: ['mine', 'ring', 'girder'], hazGap: 340, giants: 0.16, heat: 0.85, ice: 0, tide: 0,
    sun: [-0.3, 0.12, -0.94], sunCol: 0xffa877, sunPow: 4.0, sky: [0x0d0508, 0x541a22, 0xd8653a], dust: 0x8a3f32, haze: 0.00105, rock: [0x5d4a44, 0x281d1d], planet: 34 },
  { name: 'The limit', at: 'at the limit', note: 'Power pylons still arc across the lane, and tides pull in pulses.',
    len: 5200, density: 13.5, r: [2.5, 24], clear: 10.5, weave: 70, drift: 14, speed: 106, hazards: ['arc', 'mine', 'vent', 'ring', 'girder'], hazGap: 270, giants: 0.24, heat: 0.4, ice: 0.12, tide: 1,
    sun: [-0.24, 0.26, -0.93], sunCol: 0xffd9b0, sunPow: 4.8, sky: [0x0b0610, 0x47284f, 0xe08a5e], dust: 0x80516a, haze: 0.001, rock: [0x7c6864, 0x362a2f], planet: 41 },
];
export const TOTAL = SECTORS.reduce((a, s) => a + s.len, 0);
export const startOf = i => SECTORS.slice(0, i).reduce((a, s) => a + s.len, 0);

// Beyond the last sector the run is endless and keeps getting harder.
export function sectorAt(d) {
  let s = 0;
  for (let i = 0; i < SECTORS.length; i++) {
    if (d < s + SECTORS[i].len) return { i, sec: SECTORS[i], start: s, t: (d - s) / SECTORS[i].len, extra: 0 };
    s += SECTORS[i].len;
  }
  const i = SECTORS.length - 1;
  return { i, sec: SECTORS[i], start: s, t: 1, extra: (d - s) / 4000, beyond: true };
}

export const DIFFICULTY = {
  Easy: { harm: 0.65, drain: 0.7, dens: 0.72, speed: 0.86, score: 0.7, note: 'Hits do 35% less damage. Slower ship, thinner field.' },
  Medium: { harm: 1, drain: 1, dens: 1, speed: 1, score: 1, note: 'Normal damage. The intended run.' },
  Hard: { harm: 1, parts: true, drain: 1.25, dens: 1.25, speed: 1.14, score: 1.6, note: 'Each hit also damages a part of the ship: engine, jets, sensors, tank or guns. Faster ship, dense field. Scores 1.6 times as much.' },
};
