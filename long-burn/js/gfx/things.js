'use strict';

// Vehicles (v_), goods (i_) and things that lie on the ground (n_), built with
// the same kit as the buildings. Vehicles face north, which is -z.

Object.assign(MODELS, {
  // ================================================================ vehicles
  v_loco(k) {
    k.space = true;
    k.m('dark').box(0, 0.10, 0, 0.64, 0.14, 1.70, 0.03); k.m('white').at(0, 0.24, 0.08, [0, 0, 0], () => k.plate([[-0.34, 0], [0.34, 0], [0.34, 0.26], [0.25, 0.42], [-0.25, 0.42], [-0.34, 0.26]], 0.08, 1.36));
    k.m('white').at(0, 0.24, -0.52, 0, () => { k.box(0, 0, -0.12, 0.66, 0.22, 0.38, 0.05, { tz: 0.25 }); }); k.m('orange').box(0, 0.40, 0.16, 0.695, 0.055, 1.34, 0.008); k.m('glass').at(0, 0.44, -0.54, [0, 0.35, 0], () => k.box(0, 0, 0, 0.52, 0.05, 0.26, 0.015)); k.m('gray').box(0, 0.66, 0.34, 0.30, 0.07, 0.62, 0.02); k.fine(() => { k.m('grille').box(0.345, 0.27, 0.46, 0.01, 0.10, 0.42, 0); k.box(-0.345, 0.27, 0.46, 0.01, 0.10, 0.42, 0); k.m('steel').rod([0.18, 0.66, -0.2], [0.18, 0.80, -0.2], 0.01); });
    k.m('iron'); for (const z of [-0.52, -0.24, 0.30, 0.58]) for (const x of [-0.30, 0.30]) k.roll(x, 0.11, z, 0.11, 0.06, 'x', { n: 14 });
    k.m('lampw').box(-0.2, 0.30, -0.838, 0.10, 0.05, 0.02, 0); k.box(0.2, 0.30, -0.838, 0.10, 0.05, 0.02, 0); k.m('beacon').box(0, 0.48, 0.835, 0.12, 0.03, 0.02, 0);
  },
  v_wagon(k) {
    k.space = true;
    k.m('dark').box(0, 0.10, 0, 0.62, 0.12, 1.50, 0.02); k.m('gray').box(0, 0.22, 0, 0.67, 0.05, 1.46, 0.01); for (const z of [-0.36, 0.36]) { k.m('tint').box(0, 0.27, z, 0.60, 0.40, 0.64, 0.03); k.fine(() => { k.m('dark'); for (const x of [-0.30, 0.30]) for (const q of [-0.2, 0, 0.2]) k.box(x, 0.31, z + q, 0.018, 0.32, 0.05, 0); k.m('steel'); for (const x of [-0.27, 0.27]) for (const q of [-0.29, 0.29]) k.box(x, 0.66, z + q, 0.06, 0.03, 0.06, 0.005); }); }
    k.m('iron'); for (const z of [-0.50, -0.24, 0.24, 0.50]) for (const x of [-0.29, 0.29]) k.roll(x, 0.11, z, 0.11, 0.06, 'x', { n: 14 });
  },
  v_drone(k) {
    k.space = true;
    k.m('white').box(0, 0, 0, 0.30, 0.12, 0.40, 0.04); k.m('orange').box(0, 0.05, 0, 0.305, 0.03, 0.405, 0.008); k.m('glass').box(0, 0.05, -0.19, 0.16, 0.05, 0.04, 0.01); k.m('tint').box(0, -0.15, 0, 0.24, 0.14, 0.28, 0.02); k.m('dark').box(0, -0.02, 0, 0.27, 0.03, 0.32, 0.005);
    const R = [[-0.30, -0.27], [0.30, -0.27], [0.30, 0.27], [-0.30, 0.27]]; k.m('dark'); for (const p of R) { k.rod([p[0] * 0.4, 0.07, p[1] * 0.4], [p[0], 0.10, p[1]], 0.018); k.cyl(p[0], 0.06, p[1], 0.035, 0.09); k.mid(() => k.ring(p[0], 0.13, p[1], 0.155, 0.010, { n: 20 })); }
    R.forEach((p, i) => k.part(SPIN, [p[0], 0, p[1]], [0, 1, 0], i % 2 ? 40 : -40, 0, () => { k.m('steel'); k.box(p[0], 0.155, p[1], 0.28, 0.008, 0.028, 0); }));
    k.m('beacon').box(-0.12, 0.12, 0.17, 0.03, 0.015, 0.02, 0); k.m('lampw').box(0, 0.01, -0.205, 0.10, 0.025, 0.012, 0);
  },
  v_rocket(k) {
    k.space = true;
    k.m('white').lathe(0, 0.42, 0, [[0, 0], [0.36, 0], [0.38, 0.03], [0.38, 1.75], [0.35, 2.15], [0.26, 2.52], [0.13, 2.80], [0, 2.90]], { n: 32, cos: 0.8 }); k.m('orange').cyl(0, 1.55, 0, 0.384, 0.12, { n: 32, c: 0 }); k.m('dark').cyl(0, 0.62, 0, 0.385, 0.10, { n: 32, c: 0 }); k.cyl(0, 2.12, 0, 0.387, 0.05, { n: 32, c: 0 }); k.m('itemlamp').box(0, 1.85, 0.365, 0.12, 0.16, 0.03, 0);
    k.m('steel'); for (let i = 0; i < 4; i++) k.at(0, 0, 0, i + 0.5, () => { k.m('white').at(0, 0, 0, 0, () => k.plate([[0.34, 0.50], [0.72, 0.30], [0.72, 0.52], [0.36, 1.05]], 0, 0.05)); k.m('steel').rod([0.36, 0.85, 0], [0.64, 0.06, 0], 0.024); k.m('dark').cyl(0.64, 0.0, 0, 0.09, 0.05); k.m('dark').box(0.36, 2.20, 0, 0.16, 0.05, 0.20, 0.01); });
    for (const [x, z] of [[0, 0], [0.18, 0.1], [-0.18, 0.1], [0, -0.2]]) k.m('iron').bell(x, 0.18, z, 0.105, 0.04, 0.26); k.m('gray').cyl(0, 0.36, 0, 0.33, 0.085, {}); k.m('glass').ball(0, 2.72, -0.16, 0.09, {});
    k.mid(() => { k.m('gray').box(0.0, 0.7, 0.385, 0.05, 1.15, 0.04, 0.01); k.m('steel').ring(0, 1.35, 0, 0.383, 0.01); });
  },
  v_tug(k) {
    k.space = true;
    k.m('gray').truss([0, 0, -1.3], [0, 0, 1.1], 0.30, 0.02); k.m('white').at(0, 0, -1.75, [0, 1, 0], () => k.capsule(0, 0, 0, 0.32, 0.70)); k.m('glass').box(0, 0.12, -1.72, 0.40, 0.10, 0.16, 0.02); k.m('orange').at(0, 0, -1.25, [0, 1, 0], () => k.cyl(0, 0, 0, 0.36, 0.08));
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, [0, 0, i], () => { for (const z of [-0.75, 0.05]) k.m('tint').box(0.40, -0.18, z, 0.44, 0.36, 0.70, 0.03); }); k.m('gold').at(0, 0, 0.75, [0, 1, 0], () => k.cyl(0, 0, 0, 0.42, 0.50, { n: 8 })); for (const x of [-0.2, 0.2]) for (const y of [-0.2, 0.2]) k.m('steel').at(x, y, 1.62, [0, -1, 0], () => k.bell(0, 0, 0, 0.145, 0.06, 0.40));
    for (const s of [-1, 1]) { k.m('gray').box(s * 1.35, -0.015, 0.75, 1.2, 0.03, 0.56, 0.006); k.m('solar').box(s * 1.35, 0.016, 0.75, 1.14, 0.01, 0.50, 0); k.m('steel').rod([s * 0.4, 0, 0.75], [s * 0.76, 0, 0.75], 0.025); } k.m('arc').at(0, 0, 1.30, [0, 1, 0], () => k.cyl(0, 0, 0, 0.12, 0.02, { c: 0 })); k.m('beacon').ball(0, 0.36, -1.5, 0.04);
  },
  v_cycler(k) {
    k.space = true;
    k.m('gray').truss([0, 0, -3.2], [0, 0, 3.0], 0.5, 0.03, 10); k.m('white').at(0, 0, -3.8, [0, 1, 0], () => k.capsule(0, 0, 0, 0.55, 1.3)); k.part(SPIN, [0, 0, -1.6], [0, 0, 1], 0.5, 0, () => { k.at(0, 0, -1.6, [0, 1, 0], () => { k.m('white').ring(0, 0, 0, 1.55, 0.26, { n: 48 }); k.m('windows').cyl(0, -0.10, 0, 1.815, 0.2, { hole: 1.6, n: 48, c: 0 }); k.m('orange').ring(0, 0.2, 0, 1.55, 0.17, { n: 48 }); }); k.m('gray'); for (let i = 0; i < 4; i++) k.at(0, 0, -1.6, [0, 0, i], () => k.rod([0.3, 0, 0], [1.4, 0, 0], 0.07)); });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) k.at(0, 0, 0, [0, 0, i * 4 / 6], () => k.m('tint').box(0.72, -0.28, 0.0 + j * 0.72, 0.62, 0.56, 0.62, 0.04)); k.m('gold').at(0, 0, 3.0, [0, 1, 0], () => k.cyl(0, 0, 0, 0.7, 0.7, { n: 8 })); k.m('steel').at(0, 0, 4.5, [0, -1, 0], () => k.bell(0, 0, 0, 0.64, 0.22, 0.9)); for (const s of [-1, 1]) { k.m('gray').box(s * 2.4, -0.02, 3.2, 3.0, 0.04, 1.0, 0.01); k.m('solar').box(s * 2.4, 0.021, 3.2, 2.9, 0.012, 0.94, 0); }
  },
  v_climber(k) {
    k.space = true;
    k.m('white').box(0, 0, 0, 0.62, 0.34, 0.50, 0.05); k.m('blue').box(0, 0.12, 0, 0.63, 0.06, 0.51, 0.01); k.m('tint').box(0, -0.44, 0.0, 0.54, 0.42, 0.44, 0.04); k.m('dark').box(0, 0.34, 0, 0.44, 0.10, 0.34, 0.02); k.m('steel'); for (const y of [0.42, -0.50]) for (const z of [-0.08, 0.08]) k.roll(0, y, z, 0.06, 0.34, 'x'); k.m('gray'); for (const s of [-1, 1]) { k.box(s * 0.62, 0.15, 0, 0.56, 0.02, 0.42, 0); k.m('solar').box(s * 0.62, 0.172, 0, 0.52, 0.008, 0.38, 0); k.m('gray'); } k.m('beacon').box(0.2, 0.44, 0.1, 0.05, 0.03, 0.05, 0);
  },
  v_pod(k) { k.space = true; k.at(0, 0, 0, [0, 1, 0], () => { k.m('tint').capsule(0, -0.26, 0, 0.17, 0.52); k.m('steel').ring(0, 0, 0, 0.172, 0.015); k.ring(0, 0.14, 0, 0.165, 0.012); k.ring(0, -0.14, 0, 0.165, 0.012); }); },
  v_collector(k) { k.space = true; k.m('gold').box(0, -0.05, 0, 0.22, 0.10, 0.22, 0.02); k.m('mirror').box(0, 0.05, 0, 1.7, 0.012, 1.7, 0); k.m('steel').rod([-0.85, 0.043, 0], [0.85, 0.043, 0], 0.012); k.rod([0, 0.04, -0.85], [0, 0.04, 0.85], 0.012); },

  // where belts meet: a low housing with a turntable under glass
  x_junction(k) {
    k.space = true; k.m('dark').box(0, -0.5, 0, 0.92, 0.94, 0.92, 0.06); k.m('gray').box(0, 0.44, 0, 0.78, 0.07, 0.78, 0.03); k.m('steel').cyl(0, 0.51, 0, 0.27, 0.05, { hole: 0.21, n: 20 }); k.m('glass').cyl(0, 0.505, 0, 0.215, 0.025, { c: 0 }); k.m('screen').cyl(0, 0.53, 0, 0.05, 0.012, { c: 0 });
    k.turns(4, 0, 0, () => { k.m('black').box(0, 0.12, 0.455, 0.60, 0.26, 0.03, 0); k.m('hazard').box(0, 0.385, 0.462, 0.62, 0.035, 0.02, 0); });
  },

  // ================================================================ goods, about a third of a tile across
  i_ore(k) { k.space = true; k.m('oreveil').blob(-0.05, 0.10, 0.03, 0.12, { hard: true, n: k.lod ? 1 : 2 }); k.m('rock').blob(0.08, 0.08, -0.04, 0.09, { hard: true, n: k.lod ? 1 : 2 }); k.mid(() => k.m('oreveil').blob(0.05, 0.06, 0.09, 0.065, { hard: true, n: 1 })); },
  i_carbon(k) { k.space = true; k.m('coal').blob(-0.05, 0.10, -0.03, 0.12, { hard: true, n: k.lod ? 1 : 2 }); k.blob(0.08, 0.075, 0.05, 0.085, { hard: true, n: k.lod ? 1 : 2 }); k.mid(() => k.blob(0.03, 0.05, -0.12, 0.055, { hard: true, n: 1 })); },
  i_ice(k) { k.space = true; k.m('ice').blob(-0.02, 0.11, 0, 0.13, { hard: true, n: k.lod ? 1 : 2, amp: 0.1 }); k.mid(() => k.blob(0.11, 0.06, 0.07, 0.06, { hard: true, n: 1 })); },
  i_rare(k) { k.space = true; k.m('gem').shard(0, 0.02, 0, 0.055, 0.27, 0, 0); k.shard(0.05, 0.02, 0.03, 0.045, 0.19, 0.3, 0.8); k.mid(() => { k.shard(-0.05, 0.02, 0.01, 0.04, 0.17, 0.32, 3.1); k.shard(0, 0.02, -0.05, 0.035, 0.14, 0.4, 2); k.m('rock').blob(0, 0.02, 0, 0.09, { hard: true, n: 1, ky: 0.5 }); }); },
  i_metal(k) { k.space = true; k.m('steel'); for (const [x, y] of [[-0.075, 0.005], [0.075, 0.005], [0, 0.085]]) k.box(x, y, 0, 0.135, 0.075, 0.27, k.lod ? 0 : 0.012, { t: 0.18 }); },
  i_silicon(k) { k.space = true; k.m('boule').roll(0, 0.085, 0, 0.08, 0.24, 'z', { n: k.lod ? 10 : 20 }); k.mid(() => k.m('dark').box(0, 0.0, 0, 0.17, 0.035, 0.18, 0)); },
  i_electronics(k) { k.space = true; k.m('dark').box(0, 0, 0, 0.27, 0.03, 0.27, 0); k.m('pcb').box(0, 0.03, 0, 0.25, 0.022, 0.25, 0); k.m('black').box(-0.03, 0.052, -0.02, 0.11, 0.03, 0.11, 0); k.mid(() => { k.m('brass').box(0.08, 0.052, -0.02, 0.03, 0.025, 0.13, 0); k.m('steel').box(-0.02, 0.052, 0.085, 0.15, 0.03, 0.03, 0); k.m('chrome').box(-0.03, 0.083, -0.02, 0.07, 0.004, 0.07, 0); }); },
  i_parts(k) { k.space = true; k.m('brass').cyl(0, 0.02, 0, 0.105, 0.07, { hole: 0.045, n: k.lod ? 10 : 20, c: k.lod ? 0 : 0.01 }); const n = k.lod === 2 ? 0 : 8; for (let i = 0; i < n; i++) k.at(0, 0.02, 0, i * 4 / n, () => k.box(0.115, 0, 0, 0.05, 0.07, 0.042, 0)); k.mid(() => { k.m('steel').cyl(0, 0, 0, 0.044, 0.16, { n: 10 }); }); },
  i_composites(k) { k.space = true; k.m('fiber'); for (const [x, y] of [[-0.075, 0.075], [0.075, 0.075], [0, 0.20]]) k.roll(x, y, 0, 0.07, 0.29, 'z', k.lod ? { n: 8, c: 0 } : { hole: 0.045, n: 14, c: 0 }); },
  i_sc(k) { k.space = true; k.m('dark').cyl(0, 0, 0, 0.12, 0.02, { n: 16, c: 0 }); k.m('copper').ring(0, 0.06, 0, 0.095, 0.042, { n: k.lod ? 12 : 22 }); k.mid(() => { k.m('screen').cyl(0, 0.02, 0, 0.045, 0.09, { n: 12, c: 0 }); k.m('dark').cyl(0, 0.10, 0, 0.12, 0.015, { hole: 0.06, n: 16, c: 0 }); }); },
  i_foil(k) { k.space = true; k.m('silver').roll(0, 0.095, 0, 0.09, 0.26, 'z', { n: k.lod ? 10 : 22, c: 0.005 }); k.mid(() => { k.m('dark').roll(0, 0.095, 0, 0.03, 0.31, 'z', { n: 10 }); }); },
  i_cores(k) { k.space = true; k.m('dark').cyl(0, 0, 0, 0.13, 0.03, { n: 12 }); k.m('gray').ring(0, 0.10, 0, 0.095, 0.05, { n: k.lod ? 12 : 22 }); k.m('red').cyl(0, 0.03, 0, 0.045, 0.16, { n: 12 }); k.mid(() => { k.m('copper'); for (let i = 0; i < 6; i++) k.at(0, 0.10, 0, i * 4 / 6, () => k.at(0.095, 0, 0, [0, 1, 0], () => k.ring(0, 0, 0, 0.056, 0.009, { n: 12 }))); }); },
  i_drum(k) { k.space = true; k.m('tint').cyl(0, 0.01, 0, 0.11, 0.26, { n: k.lod ? 10 : 18 }); k.mid(() => { k.m('dark').ring(0, 0.09, 0, 0.112, 0.008, { n: 18 }); k.ring(0, 0.19, 0, 0.112, 0.008, { n: 18 }); k.m('steel').cyl(0.05, 0.27, 0, 0.02, 0.02, { n: 8 }); }); },

  // ================================================================ the ground
  n_rock0(k) { k.space = true; k.m('stone').blob(0, 0.16, 0, 0.55, { ky: 0.62, kz: 0.8 }); },
  n_rock1(k) { k.space = true; k.m('stone').blob(0, 0.22, 0, 0.46, { ky: 0.95, kx: 0.85, amp: 0.34 }); k.mid(() => k.blob(0.52, 0.05, 0.22, 0.20, { ky: 0.7, n: 2 })); },
  n_rock2(k) { k.space = true; for (let i = 0; i < (k.lod ? 3 : 6); i++) { const a = i * 2.4, r = 0.12 + i * 0.09; k.m('stone').blob(Math.cos(a) * r, 0.02, Math.sin(a) * r, 0.17 - i * 0.015, { ky: 0.7, n: k.lod ? 1 : 2 }); } },
  n_ore(k) { k.space = true; k.m('stone').blob(0, 0.08, 0, 0.42, { ky: 0.6, n: k.lod ? 2 : 3 }); k.m('oreveil').blob(0.16, 0.20, 0.10, 0.19, { hard: true, n: 2 - (k.lod > 1 ? 1 : 0) }); k.blob(-0.20, 0.17, -0.06, 0.16, { hard: true, n: 2 - (k.lod > 1 ? 1 : 0) }); k.mid(() => { k.blob(0.02, 0.24, -0.20, 0.13, { hard: true, n: 1 }); k.blob(0.38, 0.06, -0.14, 0.12, { hard: true, n: 1 }); }); },
  n_ice(k) { k.space = true; k.m('ice').shard(0, 0, 0, 0.16, 0.78, 0.08, 0.3); k.shard(0.20, 0, 0.08, 0.12, 0.52, 0.28, 0.9); k.shard(-0.18, 0, 0.10, 0.12, 0.48, 0.30, 3.3); k.mid(() => { k.shard(0.02, 0, -0.22, 0.10, 0.42, 0.34, 2.0); k.shard(0.30, 0, -0.14, 0.07, 0.26, 0.42, 1.5); k.blob(0, 0, 0, 0.34, { hard: true, n: 2, ky: 0.35 }); }); },
  n_carbon(k) { k.space = true; k.m('coal').blob(0, 0.10, 0, 0.36, { hard: true, n: k.lod > 1 ? 1 : 2, ky: 0.7 }); k.blob(0.30, 0.05, 0.16, 0.20, { hard: true, n: k.lod ? 1 : 2 }); k.mid(() => { k.blob(-0.28, 0.05, 0.18, 0.18, { hard: true, n: 1 }); k.blob(-0.10, 0.03, -0.32, 0.16, { hard: true, n: 1 }); }); },
  n_rare(k) { k.space = true; k.m('stone').blob(0, 0.02, 0, 0.36, { ky: 0.5, n: k.lod ? 1 : 2 }); k.m('gem').shard(0, 0.05, 0, 0.11, 0.66, 0.06, 0); k.shard(0.15, 0.05, 0.08, 0.09, 0.46, 0.30, 0.8); k.mid(() => { k.shard(-0.16, 0.05, 0.05, 0.08, 0.42, 0.32, 3.1); k.shard(0.0, 0.05, -0.17, 0.07, 0.36, 0.38, 2); k.shard(0.02, 0.05, 0.2, 0.05, 0.25, 0.4, 0.1); }); },
  n_pine(k) {
    k.space = true; k.m('bark').cyl(0, -0.1, 0, 0.05, 1.45, { r2: 0.012, n: k.lod ? 5 : 8, c: 0 }); k.m('card'); const T = [9, 6, 4][k.lod], q = [7, 5, 4][k.lod];
    for (let i = 0; i < T; i++) { const y = 0.26 + i * 1.12 / T, r = 0.52 * (1 - i / T * 0.86) + 0.05; for (let j = 0; j < q; j++) { const a = i * 1.3 + (j + k.rnd() * 0.5) * TAU / q, dr = 0.20 + 0.24 * (1 - i / T) - 0.12 * k.rnd(), c = Math.cos(a), s = Math.sin(a), l = r * (0.84 + k.rnd() * 0.3), d = [c * Math.cos(dr), -Math.sin(dr), s * Math.cos(dr)], w = [-s, 0, c], e = 0.5 * l; k.card([d[0] * e, y + d[1] * e + 0.04, d[2] * e], U3.mul(d, e), U3.mul(w, e * (k.lod ? 1.05 : 0.85)), [c * 0.75, 0.75, s * 0.75], 1, 0.55 + 0.4 * i / T, 0.75 + 0.35 * k.rnd()); } }
    for (let j = 0; j < 2; j++) { const a = j * 1.57; k.card([0, 1.40, 0], [0, 0.17, 0], [Math.cos(a) * 0.10, 0, Math.sin(a) * 0.10], [0.2, 0.9, 0.2], 1, 1, 1); }
  },
  n_tree(k) {
    k.space = true; k.m('bark').tube([[0, -0.1, 0], [0.02, 0.32, 0], [0.05, 0.62, 0.03]], 0.042, { n: k.lod ? 5 : 8 }); k.mid(() => { k.tube([[0.02, 0.3, 0], [0.20, 0.58, 0.05]], 0.022, { n: 5 }); k.tube([[0.02, 0.36, 0], [-0.18, 0.62, -0.08]], 0.020, { n: 5 }); }); if (k.lod === 0) k.tube([[0.03, 0.42, 0], [0.02, 0.70, 0.20]], 0.017, { n: 5 });
    // clumps of leaves, each a handful of cards, over an open crown
    k.m('card'); const C = [[0.02, 0.98, 0, 0.27], [0.24, 0.80, 0.08, 0.23], [-0.22, 0.82, -0.08, 0.24], [0.02, 0.80, 0.25, 0.22], [0.04, 0.78, -0.25, 0.22], [-0.16, 0.70, 0.16, 0.18], [0.17, 0.68, -0.15, 0.17]], n = [11, 5, 2][k.lod], big = [0.62, 0.86, 1.25][k.lod];
    for (const [x, y, z, r] of C) for (let i = 0; i < n; i++) { const u = 1 - 1.75 * (i + 0.5) / n, a = i * 2.4 + x * 20, q = Math.sqrt(Math.max(0, 1 - u * u)), d = [q * Math.cos(a), u, q * Math.sin(a)], t = U3.norm(U3.cross(d, [k.rnd() - 0.5, 0.9, k.rnd() - 0.5])), b0 = U3.cross(t, d), lean = (k.rnd() - 0.5) * 1.5, b = U3.norm([0, 1, 2].map((m) => b0[m] * Math.cos(lean) + d[m] * Math.sin(lean))), o = [x + d[0] * r * 0.62, y + d[1] * r * 0.55, z + d[2] * r * 0.62], out = [o[0] * 1.1, (o[1] - 0.62) * 1.5, o[2] * 1.1]; k.card(o, U3.mul(t, r * big), U3.mul(b, r * big), [d[0] * 0.5 + out[0] * 1.6, d[1] * 0.5 + out[1] * 1.6 + 0.25, d[2] * 0.5 + out[2] * 1.6], 0, U.clamp(0.42 + 1.0 * (o[1] - 0.55) + 0.7 * Math.hypot(o[0], o[2]), 0.35, 1), 0.8 + 0.35 * k.rnd()); }
  },
  n_bush(k) { k.space = true; k.m('card'); const n = [16, 8, 4][k.lod], w = [0.16, 0.21, 0.27][k.lod]; for (let i = 0; i < n; i++) { const u = 1 - 1.1 * (i + 0.5) / n, a = i * 2.4, q = Math.sqrt(1 - u * u), d = [q * Math.cos(a), u, q * Math.sin(a)], t = U3.norm(U3.cross(d, [k.rnd() - 0.5, 1, k.rnd() - 0.5])), b = U3.cross(t, d); k.card([d[0] * 0.17, 0.07 + d[1] * 0.15, d[2] * 0.17], U3.mul(t, w), U3.mul(U3.norm(U3.add(b, U3.mul(d, 0.4))), w), [d[0], d[1] + 0.4, d[2]], 0, 0.55 + 0.45 * u, 0.75 + 0.3 * k.rnd()); } },
  n_grass(k) { k.space = true; k.m('card'); const n = [4, 3, 2][k.lod]; for (let i = 0; i < n; i++) { const a = i * Math.PI / n + 0.3, c = Math.cos(a), s = Math.sin(a), o = (k.rnd() - 0.5) * 0.10; k.card([-s * o, 0.15, c * o], [c * 0.26, 0, s * 0.26], [-s * 0.03, 0.17, c * 0.03], [0, 1, 0], 2, 0.9, 0.95); } },
  n_herb(k) { k.space = true; k.m('card'); const n = [3, 2, 2][k.lod]; for (let i = 0; i < n; i++) { const a = i * Math.PI / n, c = Math.cos(a), s = Math.sin(a); k.card([0, 0.14, 0], [c * 0.22, 0, s * 0.22], [0, 0.16, 0], [0, 1, 0], 3, 0.9, 1); } },
});
