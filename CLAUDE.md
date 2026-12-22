# The Long Burn

Sandbox factory builder in plain browser JavaScript. Read `PLAN.md` before starting work. It is the approved design. `docs/physics.md` has the numbers for the star engine.

## Status
No game code exists yet. Start with milestone 1 in `PLAN.md` section 10: one Moon map with placement, belts, power, about eight recipes, a lab, stations and trains. It is the fun test for the whole project, so get it feeling good before milestone 2. Update this section as milestones land.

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

## Commands
- `npm start`: serve on http://localhost:8461
- `npm test`: Node's built-in test runner on `test/*.test.js`

Verify gameplay changes in a real browser as well as with tests: check for console errors and use the feature.
