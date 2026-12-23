# Perigee: handoff notes

Work is paused. Branch: `claude/blissful-wright-7hiknk`. Nothing is on `main` yet, so the game is not live.

## The request
- Take features and concepts from Raft, not the story. Put them in a hard sci-fi space station survival game: heat, air, food, power.
- AAA-level graphics, smooth first-person camera, intuitive controls, satisfying animations.
- Make it a GitHub page.
- It does not have to orbit Earth. (Done: the default is a ringed giant. Earth is the second choice.)
- Polish the whole game, UI and UX included. The UI must not look AI-made.

## Commands (run in `perigee/`)
- `npm ci`, then `npm run build`. It writes `dist/perigee.js`, which is committed.
- `npm test`: plays the real game with keys and mouse in headless Chromium.
- `node tools/scenes.cjs day hydro wreck`: screenshots. Run a few scenes per command, because software rendering is slow.
- `node tools/balance.cjs`: life-support simulation.
- `index.html?test` exposes `window.game` and turns off pointer lock.

The tools need a global Playwright with Chromium. Claude cloud sessions have it.

## Source map (`src/`)
`data.js` items, recipes, balance. `station.js` hull and life support. `world.js` debris, wrecks, showers. `player.js` movement and vitals. `hands.js` tools and building. `equip.js`, `structure.js`, `props.js`, `geo.js`, `mats.js` models and materials. `sky.js` planets. `post.js` HDR effects. `ui.js` with `style.css` interface. `main.js` boot, input, frame loop.

## Seen in screenshots and good
Title, orbit choice, HUD, inventory, build, station, research, furnace, locker, navigation. Day, night, sunrise, hydroponics, net, wreck, boulder, satellite, grapple, build sweep, leak, power loss, Earth.

## Changed last, not yet seen in screenshots
- Lightning on the giant's night side had hard triangular edges (`sky.js`).
- The build ghost stayed after a reload (`main.js` `reset`).
- Markers overlapped the gauges (`ui.js` `marks`), and a dark fade is now behind the lower HUD (`style.css`).
- "Click to look around" shows when the mouse is not captured (`ui.js` `frame`).
- Showers are softer: fewer hits, fewer leaks, slower air loss (`world.js`, `station.js`).

## Left to do
1. Boulder: faint stepped contour lines on the surface. Cause not found. It is not `smooth()` in `props.js`.
2. Hide the next build ghost while a build sweep runs (`U.bP.value < 1`) in `hands.js`.
3. Look at the death and pause screens after their fade ends, and at window sizes other than 1280×720.
4. Write `README.md` with credits: NASA Blue Marble images (from the `three-globe` npm package), B612 font, three.js.
5. Add the game to the site: `covers/perigee.jpg` (960×600), a card in the root `index.html` (its title and heading say "Eight browser games"), a row in the root `README.md`. Check that `sync.sh` leaves this folder alone.
6. GitHub Pages serves `main`. Ask the user before publishing there.

Not tested: frame rate on a real GPU, pointer lock in a normal browser, sound.
