// Custom flight: rules that the pilot can switch on. k: score factor.
export const MODS = {
  fast: ['Overdrive', 1.35, 'The ship flies 35% faster.'], dense: ['Thick field', 1.4, 'There are 60% more rocks near the lane.'], glass: ['Thin hull', 1.5, 'Each hit does twice the damage.'], lean: ['Lean tank', 1.3, 'The ship uses 70% more energy.'],
  night: ['Dark side', 1.4, 'The planet hides the sun. You see what the ship lamp shows you.'], storm: ['Storm season', 1.6, 'One debris storm follows the other, in every sector.'], guns: ['No weapons', 1.25, 'No cannons and no railgun.'],
  free: ['Endless energy', 0.4, 'The tank stays full.'], safe: ['No damage', 0.15, 'Hits do no damage. Good for practice and for photos.'],
};
export const factor = m => Object.keys(MODS).reduce((k, n) => m[n] ? k * MODS[n][1] : k, 1);
export function apply(D, m) { return { ...D, speed: D.speed * (m.fast ? 1.35 : 1), dens: D.dens * (m.dense ? 1.6 : 1), harm: D.harm * (m.glass ? 2 : 1) * (m.safe ? 0 : 1), drain: D.drain * (m.lean ? 1.7 : 1) * (m.free ? 0 : 1), score: D.score * factor(m), parts: D.parts && !m.safe }; }
