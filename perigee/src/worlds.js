// The four orbits: their maps, and what only happens in one of them.
import * as THREE from 'three';
import { bakeGiant } from './sky.js';
import { World } from './world.js';
import { pick } from './data.js';
import './models/worlds.js';
import { bakeMars, bakeIce } from './worldmaps.js';

// The maps of a world. They are made once and kept.
export async function worldMaps(g, w) {
  const M = g.maps, N = g.set.gfx > 0 ? 4096 : 2048, big = () => M.giant ||= { day: bakeGiant(g.r, N) };
  if (w === 'giant') return big(); if (w === 'mars') return M.mars = bakeMars(g.r, N);
  if (w === 'ice') { const m = bakeIce(g.r, N), G = big(); m.cloud = G.day; m.far = { day: G.day, night: m.day }; return M.ice = m; }
  const L = new THREE.TextureLoader(), get = async (f, a) => { const t = await L.loadAsync('assets/' + f); t.wrapS = THREE.RepeatWrapping; t.anisotropy = a; t.colorSpace = THREE.NoColorSpace; return t; };
  const [day, night, cloud] = await Promise.all([get('earth-day.jpg', 8), get('earth-night.jpg', 4), get('earth-clouds.jpg', 8)]); return M.earth = { day, night, cloud };
}

// ------------------------------------------------------------------ debris that only drifts here
const R = Math.random;
Object.assign(World.loot, {
  shell: () => ({ polymer: 1, foil: 1, ...(R() < .22 ? { titanium: 1 } : { scrap: 1 }) }),
  probe: () => pick([[4, { scrap: 2, wire: 1 }], [3, { lithium: 1, wire: 1 }], [2, { chip: 1, scrap: 1 }]])[1],
  berg: () => ({ ice: 3 }),
});
Object.assign(World.names, { shell: 'Heat shield piece', probe: 'Old probe', berg: 'Block of ice' });
