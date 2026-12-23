# The Long Burn

Sandbox factory builder in plain browser JavaScript. Read `PLAN.md` before starting work. It is the approved design. `docs/physics.md` has the numbers for the star engine.

## Status
- Milestone 1 (factory feel, Moon map): done.
- Milestone 2 (leaving the surface): done. Earth start, orbits, rockets, mass driver, elevator, tugs, one zoom from floor to solar system, saves.
- Milestone 3 (whole game, simple version): done. Mercury, Ceres, swarm, the Sun's map, mirror, polar jet, twin-jet engine, burn time, supernova and grades.
- Milestone 4 (scale tools): done. Replicators, saved blueprints, heat and radiators, warehouses, full technology web.
- Milestone 5 (more freedom): done. Mars, Jupiter and gas scoops, cyclers, star tug, settings for a new game.
- Milestone 6 (polish): done. Balance checked by scripted games, first light and supernova scenes, sound that never stops, traffic and trouble views, pointers for the first steps.
- Graphics pass: done. A camera on springs, a settings page with 28 choices, small craters, hill shadows, traced shadows, bounced light, reflections, light shafts, TAA.
- Milestone 7 (round worlds in 3D): done. The grid on a ball, 3D models for everything, ground, sky, light, free camera. See `PLAN.md` section 14.

### New direction, being tested
The owner found the game too much like other factory games. The approved idea: few resources (metal, energy, volatiles, fuel; heat as a limit), megastructures drawn at the scale of planets instead of single buildings, and whole planets taken apart. No belts, recipes or labs. `mercury.html` is the first test of it, separate from the full game: metal, power and heat on Mercury only. Do not rework the full game before the owner has judged it.
- The owner then asked for more progression, and for works that are lasting infrastructure instead of mines that run out. So nothing wears out or is destroyed: mines follow the ground down, works beside a cut sink with it, and everything in orbit stays when Mercury is gone. Seven `STAGES` with aims open new works, larger sizes (`MAX_LEVEL`) and `ADVANCES`, which are bought once with metal. Receivers limit how much mirror light becomes power; forges win the metal that is lost without them.
- Files are in `js/mercury/`; `CONTRACT.md` there says how they fit together. `rules.js` runs without a browser and holds all numbers. It uses its own style sheet, not `style.css`.
- `test/mercury.test.js` includes `test/mercury-bot.js`, which plays a whole game (engine near day 830, Mercury gone near day 950). Run it after any balance change.
- One second is one day there, and `MIRROR_POWER` is a balance number: real mirrors would pay for themselves within hours.
- Raise the `?v=` numbers in `mercury.html` when its scripts change. It shares `util`, `three`, `gfx/settings`, `camera`, `tex` and `post` with the full game.
- `test/mercury-camera.test.js` drags the camera over rough ground and fails if the view shakes or tips.

### Known rough spots
- The 3D picture was only checked in a software renderer, never in a real browser with a graphics card. Frame rate, loading time and sound there are unknown.
- Traced shadows, reflections and bounced light only know what was on the screen. Browsers give no access to the ray tracing hardware of graphics cards.
- If 3D cannot start, the page shows the cause in small gray text. Later graphics errors show as a message in the game.
- Saves from the flat version do not load. The new ones use another key (`longburn.save.3d`).
- A belt that crosses another right beside a building makes a steep little bridge there.
- With thousands of buildings in view the graphics card draws about 2.5 million triangles. A fourth, simpler model level would help if that is slow.
- Not started, but the owner allows them: cargo ships, inserters, image and sound files.

Update this section as work goes on.

## Where things are
| File | Holds |
|---|---|
| `js/data.js` | Every number and piece of content |
| `js/grid.js` | `Grid`: tiles on a ball, shift lines, distances. `Box`: an area on it |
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
| `js/art.js` | Small flat pictures for the interface: goods, blueprints, marks |
| `js/view.js` | `MapView`: the camera on a world, what is under the cursor, marks on the ground, signs on top |
| `js/space.js` | `SpaceView`: the whole system in 3D, then the flat chart of the stars |
| `js/lib/three.js` | Three.js r188 as one file with a global `THREE`. Never edit it |
| `js/gfx/settings.js` | `Gfx`: every graphics setting, what each quality picks, and the settings page |
| `js/gfx/camera.js` | `Follow` (camera on springs), `Passage` (from one picture to another), `Turn`, `Spring`. No browser needed |
| `js/gfx/tex.js`, `mat.js` | Textures and materials, all made in code. `Mat.patch` adds to Three's own material |
| `js/gfx/kit.js` | `Kit`: the tools models are built with |
| `js/gfx/models.js`, `things.js` | A model for every building; vehicles, goods, rocks and plants |
| `js/gfx/planet.js`, `sky.js` | Ground and seas; stars, Sun, air, clouds, far worlds, and `Cosmos` (where bodies stand) |
| `js/gfx/crowd.js`, `lines.js`, `site.js` | All copies of a model in one draw call; belts, pipes, tracks, wires; everything on one map |
| `js/gfx/paint.js`, `fx.js`, `post.js`, `icons.js` | Marks on the ground; smoke and flame; glow and film finish; pictures for the build bar |
| `js/gfx/stage.js` | `Stage`: puts a frame together |
| `gallery.html` | Every model from all sides |
| `js/sfx.js` | All sound, synthesized |
| `js/ui.js`, `js/main.js` | Panels; tools, input, frame loop |

Things worth knowing:
- Lines know what is wanted downstream (`seg.wants`) and what can arrive (`seg.carries`). Set `map.dirtyFlows` after changing a recipe or slot, `map.dirtyBelts` after changing lines, `map.dirtyNets` after building.
- Everything placed starts as a plan in `map.queue` and is paid for from `map.stock`. Refunds are exact; tests check that no goods appear or vanish.
- A site is a map with a hub. `sim.expedition` lands new hubs; orbits are maps too (`earth_o`).
- Any new per-building or per-link state must be added to the field lists in `js/save.js`.
- What a building or belt holds is per copy; `transit` and `coming` on a station are for the whole field. Multiply by `e.mult` (or `seg.mult`) whenever goods leave for the stock or are counted.
- A tile is `[x, y]`: x runs east and wraps, y runs south. The number of tiles in a row changes with y, so never add to x or compare x across rows by hand: use `grid.across`, `grid.delta`, `grid.wrap` and `Box`.
- Models stand in a frame with x east, y up, z south, one unit to a tile. `test/gfx.test.js` looks for flipped faces, holes and flickering faces in all of them. Run it after any change to a model.
- Moving parts belong to the model: `k.part(kind, pivot, axis, rate, amount, fn)`, at most 12 in one model.
- `view.cam` and `space.cam` are what the player wants; `eye` is what is drawn and follows it. Move only the first. Set `view.eye = null` to jump. Never tie the camera to the exact height of the ground: that shook the view.
- Rays (`Mat.TRACE`) read the last frame from `Post.prev`. `Stage.tell` turns them off; only `Stage.near` turns them on.
- The sky's calendar is `Cosmos`, driven by `sim.time`. It never changes the simulation.
- Open the page with `?debug` for testing buttons in the menu (know everything, fill the hub, build for free).
- `test/bot.js` is a small scripted player for tests. Built-ins such as `Math` are slow inside `vm` contexts, so time things outside them.

## What the owner asked for
- A factory builder, not a civilization manager. No politics, factions, morale, population or "keeping people interested" mechanics. The player simply controls everything, and the game never says so.
- Fully viewable 3D worlds: building on a grid laid over a round planet, seen from any side, with very good graphics, detailed models without errors, and the other planets in the sky.
- Sandbox freedom. Any method that gets the Sun moving is valid.
- No limited building slots and no choosing from a list of sites. Build anywhere.
- Heavy inspiration from Dyson Sphere Program, Factorio and Satisfactory, but less intricate. Belts are welcome. Never copy art, models or names from them.
- Long-distance logistics matter: space elevators, trains, mass drivers and so on.
- Earth is only a short start.
- Technology should be achievable in principle or semi-realistic. The scale can be absurd.

The owner did not choose these, so they are assumptions that can change: browser platform, 4-6 hours to a first success, graded endings, simple full game before depth.

## Code rules
- Libraries, image files, sound files, modules and a build step are all allowed, but none is needed so far. Anything taken from elsewhere needs a license that allows use in a public repository, written down with its source beside it. A build step would mean changing a Pages setting, so ask the owner first.
- The style so far is ordered `<script>` tags with `'use strict'` and global objects.
- `reference/` is read-only. Copy from it; never load it from the game.
- `js/sim.js` and everything it uses must run without a browser. Node tests can load these scripts in order with `vm.runInContext`; top-level `const` globals are shared between scripts in one context but are not properties of the context object.
- Use the seeded random generator in simulation code, never `Math.random()`.
- Content and balance values live only in `js/data.js`.

## GitHub Pages
- This project is the branch `long-burn` (named `longburn` before) of the repository `lidabao8/Prototyping`, moved from `lidabao8/longburn` with all of its history. Every branch there is another project and shares no files with this one: never merge them into each other or into `main`.
- The game is published at https://lidabao8.github.io/Prototyping/long-burn/. GitHub Pages serves the branch `main`, which holds a copy of every game in its own folder. A push to `long-burn` does not update the site: after it, run `./sync.sh long-burn` on `main`, then commit and push `main`. The owner plays only there, so never leave `long-burn` half finished. Work on another branch and merge into `long-burn`.
- Browsers may keep old scripts for about ten minutes after a push. `index.html` and `gallery.html` load every script with a number at the end (`?v=34`). Raise it in both files with every push to `long-burn` that changes a script or the style, so that nobody gets a mix of old and new.
- It runs in a subfolder, so keep every path relative and match file name case exactly.
- Every project on `lidabao8.github.io` shares one `localStorage`, so keep the `longburn.` prefix on every key.

## Commands
- `npm start`: serve on http://localhost:8461
- `npm run play -- polar` and `npm run play -- fusion`: a scripted player goes from an empty Earth to the supernova by the real rules (about a minute and a half each). Run both after changing balance, transport or burn time; both should end "Safe". `test/play-script.js` is also a worked example of a whole run.
- `npm test`: Node's built-in test runner on `test/*.test.js` (Node 22 or newer)

Verify gameplay changes in a real browser as well as with tests: check for console errors and use the feature.
