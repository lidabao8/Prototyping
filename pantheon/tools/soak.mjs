// Runs worlds without a screen and prints what happened. Usage: node tools/soak.mjs [years] [seeds] [first seed]
import { create, tick } from '../src/sim.js';
import { civ, headcount, citiesOf } from '../src/nations.js';
const years = +(process.argv[2] || 1000), seeds = +(process.argv[3] || 3);
const first = +(process.argv[4] || 1);
for (let s = first; s < first + seeds; s++) {
  const S = create(s), t0 = performance.now(); let max = 0, wars = 0, seen = new Set(); console.log(`seed ${s}`);
  for (let i = 1; i <= years * 10; i++) {
    const t = performance.now(); tick(S); max = Math.max(max, performance.now() - t); S.fx.length = 0; for (const w of S.wars) seen.add(w.id); wars = seen.size;
    if (i % 1000 === 0) { const L = civ(S), pop = L.reduce((a, n) => a + n.pop, 0), top = L.reduce((a, b) => (b.pop > (a?.pop || 0) ? b : a), null), sh = {}; for (const x of S.ships) sh[x.type] = (sh[x.type] || 0) + 1; console.log(String(i / 10).padStart(5), `nations ${L.length} cities ${S.cities.filter(Boolean).length} pop ${headcount(pop)} top ${top?.name} ${(top?.pop / pop * 100 | 0)}% tech ${Math.max(...L.map((n) => n.tech)).toFixed(1)} area ${(S.bodies[2]?.stats.area * 100 | 0)}/${(S.bodies[2]?.stats.land * 100 | 0)} wars ${S.wars.length}/${wars} worlds ${S.bodies.filter((b) => S.cities.some((c) => c && c.pid === b.id)).length} posts ${S.outposts.length} fleets ${S.fleets.length}`, JSON.stringify(sh)); }
  }
  console.log(`  ${((performance.now() - t0) / years).toFixed(2)} ms per year, longest tick ${max.toFixed(1)} ms`);
  for (const e of S.log.filter((e) => (e.big && !/missile|destroyed/.test(e.text)) || e.k === 'space').slice(-22)) console.log('   ', Math.round(e.y), e.text); void citiesOf;
}
