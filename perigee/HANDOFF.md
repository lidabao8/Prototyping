# Perigee: handoff notes

Branch: `claude/blissful-wright-7hiknk`. The game is complete from a new station to the ending. It is not on `main`, so it is not live. GitHub Pages serves `main`: ask the user before you publish there.

## The request
- Take features and concepts from Raft, not the story. Put them in a hard sci-fi space station survival game: heat, air, food, power.
- AAA-level graphics, smooth first-person camera, intuitive controls, satisfying animations.
- Make it a GitHub page. The UI must not look AI-made.
- Added later: an end goal, research, automation, and more ideas.

## Run and test (in `perigee/`)
There is **no build step** and nothing to install for the game. `index.html` loads the ES modules in `src/` and `vendor/three.js`. The old `dist/perigee.js` bundle is gone. `vendor/three.js` is three.js r188, cut to the classes that this game uses: a new class (for example `Line` or `Sprite`) must be added there first.

- `npm start`: static server on port 8080. `index.html?test` exposes `window.game` and turns off pointer lock.
- `npm test`: six test sets, two at a time. `node tools/test.cjs hazards` runs one.
- `node tools/scenes.cjs`: lists the scenes. `node tools/scenes.cjs --size=1280x720 --out=/tmp/x fire research` writes `NAME.jpg` (3D) and `NAME.ui.png` (interface painted over it).
- `node tools/playthrough.cjs [giant|earth] [calm|normal|harsh] [max minutes]`: a robot plays from a new station to the ending and logs each step. `WALL=150` limits the real time in seconds. A full run needs two to three minutes.
- `node tools/balance.cjs`: life support without a player.
- `SLOTS=3` lets three of these run at once. The default is two.

### The test renderer (`tools/headless/`)
No Chromium was available, so the tools do not use a browser. `gl.c` connects Node to Mesa's software OpenGL ES 3 through Xvfb, `webgl.cjs` is a WebGL 2 layer over it, `dom.cjs` is a small DOM, and `paint.cjs` lays out and paints the HTML and CSS. It needs Node 22, gcc, Xvfb, Mesa, and `@napi-rs/canvas`. The paint tool is close to a browser but not equal: it has no font fallback (the 2 in CO₂ on machine screens shows as a box there only) and no radial gradients in some places.

## Source map (`src/`)
| File | Holds |
| --- | --- |
| `data.js` | Items, recipes, projects, difficulty, all balance numbers |
| `machines.js` | The contract for machines (`MACH`) and game systems (`SYS`). Read this first |
| `station.js`, `world.js` | Hull, life support; debris, wrecks, impacts |
| `player.js`, `hands.js` | Movement, vitals; tools and building |
| `research.js`, `telescope.js` | Bench, projects, chart page; telescope view and star sightings |
| `auto.js` | Router, drones, garden arm, propellant plant, altitude hold |
| `hazards.js` | Fire, suppression, solar storms, dose, shelter, aurora, tether |
| `finale.js`, `orbit.js` | Tug, engine, guidance page, burns, ending; two-body orbits |
| `equip.js`, `equip2.js`, `structure.js`, `props.js`, `props2.js`, `geo.js`, `mats.js` | Models and materials |
| `sky.js`, `post.js`, `fx.js` | Planets, HDR effects, particles |
| `ui.js`, `style.css`, `css/` | Interface |
| `main.js`, `audio.js` | Boot, input, frame loop, saves; sound |

## How the ending works
Study titanium and steel, finish Deep survey, and fly to the nuclear tug. Cut out its fuel elements. Finish the Nuclear thermal rocket and Escape trajectory projects. Mount the engine on the back of the truss, build the guidance computer, and take three star sightings on the dark side. The guidance page lists eight checks. Three burns at perigee follow, with a leak in burn 2 and a leak and a breaker fault in burn 3. The guidance page can skip the wait between burns. After the ending, the player can keep flying.

## Checked
- All six test sets.
- The robot reached the ending in four of four runs: giant and Standard twice, giant and Harsh, Earth and Standard. It was ready to leave after about 3 hours of play time. It moves in jumps and aims well, so a person can need longer.
- Every screen and object was looked at in pictures from the test renderer at 1280x720, and the main ones at 820x600, 1024x640, and 1920x1080.
- Saves from the paused version load.

## Not checked
- Any normal browser, frame rate on a real graphics card, mouse capture, and sound. Look at these first.
- In one of ten runs of the research tests, the telescope view closed by itself. The cause was not found. The test now prints the reason and opens the view again.

## Site
`covers/perigee.jpg`, the card in the root `index.html`, and the row in the root `README.md` are in place on this branch. `sync.sh` does not touch this folder.
