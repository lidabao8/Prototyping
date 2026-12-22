# The Long Burn

Sandbox factory builder in plain browser JavaScript. Read `PLAN.md` before starting work. It is the approved design. `docs/physics.md` has the numbers for the star engine.

## Status
- Milestone 1 (factory feel, Moon map): done.
- Milestone 2 (leaving the surface): done. Earth start, orbits, rockets, mass driver, elevator, tugs, one zoom from floor to solar system, saves.
- Milestone 3 (whole game, simple version): done. Mercury, Ceres, swarm, the Sun's map, mirror, polar jet, twin-jet engine, burn time, supernova and grades.
- Milestone 4 (scale tools): done. Replicators, saved blueprints, heat and radiators, warehouses, full technology web.
- Milestone 5 (more freedom): done. Mars, Jupiter and gas scoops, cyclers, star tug, settings for a new game.
- Milestone 6 (polish): done. Balance checked by scripted games, first light and supernova scenes, sound that never stops, traffic and trouble views, pointers for the first steps.

Every milestone in `PLAN.md` section 10 is built. It was developed without a real browser at hand: pages were checked in a stand-in, so look at it in Chrome or Edge early in the next session. Update this section as work goes on.

## Where things are
| File | Holds |
|---|---|
| `js/data.js` | Every number and piece of content |
| `js/world.js` | `GameMap`: terrain, deposits, placement, line routing |
| `js/belts.js` | `Seg` (one stretch of belt or pipe) and `Belts` (junctions, flow) |
| `js/network.js` | Power networks and heat |
| `js/transport.js` | Stations, drones, trains: goods go to the nearest station that wants them |
| `js/blueprint.js` | Descriptions of buildings and lines, used by copy, undo and saves |
| `js/fields.js` | `Fields`: replicated blocks. One original is simulated and `mult` says how many copies it stands for |
| `js/sim.js` | `Sim`: the whole state and the 10-per-second step |
| `js/save.js` | Versioned saves. A loaded game must continue step for step like the saved one |
| `js/engine.js` | `Star`: swarm, thrust, the Sun's path, the deadline. Real SI units; `STAR.UNIT` converts factory goods |
| `js/burn.js` | `Burn`: works out steady state on a copy of the game, then moves the Sun quickly |
| `js/art.js`, `js/render.js` | All pictures; `MapView` draws a map |
| `js/space.js` | `SpaceView`: planets, routes, the zoom above a single map |
| `js/sfx.js` | All sound, synthesized |
| `js/ui.js`, `js/main.js` | Panels; tools, input, frame loop |

Things worth knowing:
- Lines know what is wanted downstream (`seg.wants`) and what can arrive (`seg.carries`). Set `map.dirtyFlows` after changing a recipe or slot, `map.dirtyBelts` after changing lines, `map.dirtyNets` after building.
- Everything placed starts as a plan in `map.queue` and is paid for from `map.stock`. Refunds are exact; tests check that no goods appear or vanish.
- A site is a map with a hub. `sim.expedition` lands new hubs; orbits are maps too (`earth_o`).
- Any new per-building or per-link state must be added to the field lists in `js/save.js`.
- What a building or belt holds is per copy; `transit` and `coming` on a station are for the whole field. Multiply by `e.mult` (or `seg.mult`) whenever goods leave for the stock or are counted.
- Open the page with `?debug` for testing buttons in the menu (know everything, fill the hub, build for free).
- `test/bot.js` is a small scripted player for tests. Built-ins such as `Math` are slow inside `vm` contexts, so time things outside them.

## What the owner asked for
- A factory builder, not a civilization manager. No politics, factions, morale, population or "keeping people interested" mechanics. The player simply controls everything, and the game never says so.
- Sandbox freedom. Any method that gets the Sun moving is valid.
- No limited building slots and no choosing from a list of sites. Build anywhere.
- Heavy inspiration from Dyson Sphere Program, Factorio and Satisfactory, but less intricate. Belts are welcome; fiddly belt work is not.
- Long-distance logistics matter: space elevators, trains, mass drivers and so on. No cargo ships.
- Earth is only a short start.
- Technology should be achievable in principle or semi-realistic. The scale can be absurd.

The owner did not choose these, so they are assumptions that can change: browser platform, 4-6 hours to a first success, graded endings, simple full game before depth.

## Code rules
- No dependencies, no build step, no image or audio files. Draw in canvas, synthesise sound.
- Ordered `<script>` tags with `'use strict'` and global objects, not ES modules. Follow the style in `reference/breachline/`.
- `reference/` is read-only. Copy from it; never load it from the game.
- `js/sim.js` and everything it uses must run without a browser. Node tests can load these scripts in order with `vm.runInContext`; top-level `const` globals are shared between scripts in one context but are not properties of the context object.
- Use the seeded random generator in simulation code, never `Math.random()`.
- Content and balance values live only in `js/data.js`.

## GitHub Pages
- The game is published at https://lidabao8.github.io/longburn/ straight from the root of `main` (Settings > Pages > Deploy from a branch). There is no workflow or build. `.nojekyll` makes GitHub copy the files unchanged.
- Browsers may keep old scripts for about ten minutes after a push. Reload with Ctrl+Shift+R before judging a fix there.
- It runs in a subfolder, so keep every path relative and match file name case exactly.
- Every project on `lidabao8.github.io` shares one `localStorage`, so keep the `longburn.` prefix on every key.

## Commands
- `npm start`: serve on http://localhost:8461
- `npm run play -- polar` and `npm run play -- fusion`: a scripted player goes from an empty Earth to the supernova by the real rules (about a minute and a half each). Run both after changing balance, transport or burn time; both should end "Safe". `test/play-script.js` is also a worked example of a whole run.
- `npm test`: Node's built-in test runner on `test/*.test.js` (Node 22 or newer)

Verify gameplay changes in a real browser as well as with tests: check for console errors and use the feature.
