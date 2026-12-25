# Wind Tunnel: notes for the next session

Branch `wind-tunnel`, folder `wind-tunnel/`. Nothing outside this folder was changed. It is not on `main` and not on the public page. That step needs Terence's yes.

## Run it

There is no build step. Serve the repository folder and open `/wind-tunnel/`, for example `python3 -m http.server`. Opening the file directly does not work, because browsers block modules from files.

Only `src/lbm-wasm.js` is generated: `tools/build-wasm.sh` makes it from `native/lbm.c` and needs clang with the wasm target.

## Files

| File | Job |
| --- | --- |
| `src/lbm.js`, `air-worker.js`, `tunnel.js` | The live air, its worker, and the painting of the window |
| `src/solver.js` | Panel method, boundary layer, stall and blunt-body models |
| `src/shapes.js` | Outlines: spacing, corners, editing, starting shapes |
| `src/flight.js`, `world.js`, `run.js` | Flight, ground and wind, goals and marks, the test pilot |
| `src/jobs.js` | Planes and jobs. All tuning is here |
| `src/shop.js`, `flyer.js`, `menus.js`, `app.js` | Screens |
| `src/gfx.js`, `ui.js`, `scenery.js`, `audio.js`, `save.js` | Drawing, buttons, landscapes, sound, save |

## Tests

All run in Node. The ones that draw need `@napi-rs/canvas` (set `CANVAS` to its path) and National Park as TTF files (set `FONTS` to the folder). Without the fonts they still run, with a different letter shape.

| Command | What it checks |
| --- | --- |
| `node tools/lbm-check.mjs` | Live air against published flow values |
| `node tools/solver-check.mjs`, `bluff-check.mjs` | Wing and blunt-body numbers against tests |
| `node tools/jobs-check.mjs [job] [shape]` | The test pilot flies each job with good and bad shapes |
| `node tools/hand.mjs [job] [shape]` | A clumsy player: a quarter second late, keys only on or off |
| `node tools/playthrough.mjs [from] [to] [shots]` | The campaign through the real screens, with clicks and keys |
| `node tools/fuzz.mjs [seed] [rounds]` | Scribbled shapes and random keys |
| `node tools/worker-check.mjs` | The worker's code, its speed and its rest time |
| `node tools/boot-check.mjs [noworker]` | The page's start code, with and without a worker |

## How accurate it is

"Memory" means that the test value was written from memory of the book and not looked up. Check those before you quote them.

| Case | Here | Published | Source |
| --- | --- | --- | --- |
| Live cylinder, Re 200, drag | 1.42 | 1.34 | Linnick and Fasel, in a table in PMC5650596 |
| Live cylinder, Re 200, swirl rate (St) | 0.201 | 0.195 | same |
| Live NACA 0012, Re 1,000, 0°, drag | 0.1225 | 0.119 | Di Ilio and others, arXiv 2006.10487 |
| Live NACA 0012, Re 5,000, 0°, drag | 0.0520 | 0.052 to 0.054 | same |
| NACA 0012, most lift, Re 6 million | 1.64 | 1.59 | memory: Theory of Wing Sections |
| NACA 2412 | 1.67 | 1.68 | memory |
| NACA 4412 | 1.83 | 1.67 | memory |
| NACA 4415 | 1.76 | 1.64 | memory |
| NACA 4421 | 1.77 | 1.50 | memory |
| NACA 23012 | 1.59 | 1.79 | memory |
| NACA 0006, 0009, 0018 | 0.90, 1.31, 1.59 | 0.92, 1.32, 1.50 | memory |
| Square rod, drag | 2.10 | 2.1 | Ansys handout |
| Cylinder at Re 50,000, drag | 1.13 | 1.2 | memory |

The constants of the wing and blunt-body models were fitted to some of these same tests. Those rows show the quality of the fit. They are not a blind check. The live rows were not fitted.

### Where the model is not accurate

- Most lift is within about 12 % for common wings, and 18 % high for the very thick 4421. Hand-drawn shapes can be further out.
- Past the stall, both solvers give only the right kind of answer. The window shows too much lift deep in a stall: a 4412 at 24° gives 1.72 there and 0.92 in the wing solver.
- The window runs at a low Reynolds number. For full-size wings a slip rule at the skin copies the larger scale. That is a picture that agrees with the numbers, not a full-size solution.
- Smooth thick ovals at low speed are poor: a 4:1 oval reads 0.23 against about 0.35.
- Thin plates at very small scale use a fitted rule from this game's own live runs at Re 6,000.
- Flaps use a formula. Air speed near that of sound, wing sweep, twist, ice, dirt and flow along the wing are not in the model.
- Flight is in the vertical plane only. There is no roll or yaw.

The game says this too, under "How true is it?".

## Claude's choices

Terence asked not to be asked, so each of these is Claude's choice. All can be changed.

1. Two solvers with one rule to keep them in step, and not one solver for both jobs. The live air cannot run at full-size Reynolds numbers in a browser.
2. No build step and no libraries. The solver is C, compiled to WebAssembly and stored in the source.
3. Side view, with pitch, power, flaps and brake as the only controls.
4. The plane holds its pitch when the keys are free. A setting turns that off.
5. 15 jobs in 5 groups. Two passes open the next group, nine open the last job. A setting opens everything.
6. Three rivets for each job. The first is a pass.
7. A test pilot will fly any shape, but can earn only the first rivet.
8. The tiny drone flies 12 times slower than real time, and the longest flight can run 6 times faster.
9. A main beam must fit inside most wings, so "thin" is not always the answer.
10. Seafoam panels, a red section and poster landscapes. National Park lettering (Open Font License, `fonts/OFL.txt`).
11. The worker rests at least 30 % of the time, so that the air never holds a processor core at 100 %.
12. The save stays in the browser. A text code moves it.

## Tested and not tested

Tested: everything in the table above, all 15 jobs and the ending with scripted players, 75 rounds of scribbled shapes, and pictures of every screen at 1280 by 720 and most at 1024 by 640.

**Not tested: a real browser.** None was available. So these are unproven: real frame rate, the worker inside a browser, how the sound sounds, the feel of the mouse and keys, a gamepad, the clipboard, full screen and touch.

The stunt job was passed by the test pilot, and by the clumsy player with key presses outside the screens.

## Next steps

1. Open it in a real browser. Check the smoke speed, the sound level and the feel of the first job.
2. Cable freight lands hard: no scripted player got its third rivet (touch down under 2 m/s). The other third rivets on the test bench were checked: 4.4 N is possible for the tube (limit 4.9) and 10.3 N for the car wing (limit 16).
3. Let a person play. The marks were set with scripted players, so some will be too easy or too hard.
4. When Terence says yes: put the folder on `main`, add a card and a picture to `index.html` and `covers/`, and a row to the README.
