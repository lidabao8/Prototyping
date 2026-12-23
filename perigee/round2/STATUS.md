# Round 2: state at the pause (Dec 23, 2026, 19:37 UTC)

The user paused this work. Continue only when the user asks. The finished game is `claude/blissful-wright-7hiknk` at 42e7232. Nothing of round 2 is in it, and nothing is on `main`.

All branches start at 0815b4a, which is 42e7232 plus empty module files. The parts are not joined, and no part has had its final review. "Tests exist" means that the part has its own test file. Nobody ran the full test suite on any branch at the pause.

| Branch | Part | There now | Still to do |
| --- | --- | --- | --- |
| `perigee-wip/places` | New sites and the Finds record | Sites, models, rare finds, recipes, scenes, tests. Its own tests passed by its notes | Other test sets, play review, balance |
| `perigee-wip/rooms` | Room types, comfort, paint, decor, station name | First version of all parts, tests | Look at all scenes, play review, all tests |
| `perigee-wip/events` | Events, director, wear | First version with nine kinds, wear, scenes, tests | Look at all scenes, play review, all tests |
| `perigee-wip/worlds` | Mars and an ice moon | Orbit numbers, maps, shaders, storms, geysers, orbit page, tests. The last sky change was in progress | Finish the Mars and ice pictures, measure frame cost, balance, all tests |
| `perigee-wip/shell` | Save slots, keys, gamepad, settings, photo mode, title | First version of all parts, scenes, tests. The gamepad test was being changed | Finish that test, play review, all tests |
| `perigee-wip/sound` | Music and all sounds | Instruments, 20 pieces, effects, mixer, offline renderer. The sound test is new and half done | Finish the test, level review, all tests |

## Next steps
1. Finish each part on its own branch. The brief of each part is in this folder. Paths under `/root/w` in the briefs belong to the old computer: use new worktrees.
2. Merge the parts into `claude/blissful-wright-7hiknk`, one at a time, with all tests after each. Expect conflicts in `data.js`, `main.js`, `ui.js`, `station.js`, `world.js`, and `sky.js`.
3. Second wave, not started: food and suit depth, a voyage between orbits after the escape, records and scenarios, a first-hour guide, hand animation.
4. Lead work, not started: performance on weaker computers, and the star sighting test that failed once in ten runs.
5. Robot playthroughs on each difficulty and orbit, then HANDOFF.md and README.md, then ask the user about publishing.

One fault found on the way, also in the finished version by the sound notes (not checked by a second person): `finale.js` turns the music off before the ending piece starts, so the ending plays without its music.
