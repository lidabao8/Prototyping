# Perspective

A 3D puzzle game for the browser. Turn the view until separate buildings line up, then roll a marble across.
Three.js, TypeScript and Vite. All models, textures and sounds are made by the code.

## Controls

| Action | Mouse or touch | Keys | Gamepad |
| --- | --- | --- | --- |
| Turn the view | Drag | Arrow keys | Right stick |
| Roll the marble | Stick (touch screens only) | W A S D | Left stick |
| Turn a bridge | Drag the bridge | Q, E | Shoulder buttons |
| Zoom | Wheel, pinch | | Triggers |
| Hint, start again, menu | Buttons | H, R, Esc | Y, Back, Start |
| Picture, sound | Menu | P, M | Menu |

## What is in the game

- 45 levels in three chapters: the day, the night, the dream.
- 54 extra puzzles: one for each day, or any. Addresses: `#level-12`, `#daily`, `#puzzle-7`.
- Three stars for each level: finish, no falls, within the time. The stars unlock ten marbles. There are also twelve awards.
- "Show me" in the hint turns the view (and the bridges) to the next step of the shortest way.
- A pale marble repeats your best run. The picture mode saves a PNG file.
- Settings for sound, speed, motion, picture quality, and for keeping the lights after a fall.

## How a connection works

The camera is orthographic. A point that moves along the line of sight stays at the same place on the screen.

- An edge connects to whatever floor the eye sees just beyond it, at any angle and with any overlap (`World.beyond`, `World.way`). The floor must lie behind the edge, and nothing may hide it. The same way works in both directions.
- Two platforms at the same height never connect by view, only by touch.
- Nothing snaps. The camera and the buildings never move to make a connection. Nothing on the screen marks one.
- For the marble, the floor counts where it seems to be. `World.shift` moves it along the line of sight to the edge, which changes nothing on the screen. Only the part that can be seen is solid. If the eye sees a wall beyond the edge, the marble hits the wall. If it sees sky, the marble falls.
- The stones of one broken bridge meet edge to edge (`World.meet`), with the gap or the step that the player sees.

## The marble

`World.roll` moves a sphere among solid boxes, 240 times a second: weight, push, speed limit, bounce, edges.

- Edges are open: nothing holds the marble. It reaches full speed in about 0.2 s (`PUSH`) and stops in about 0.3 s (`COAST`). Ice keeps its low grip.
- After a drop of more than `DROP` the marble is lost, and the level starts again: lights, discs, color and paper go back. If the lights stayed, a fall would be a shortcut. The setting "Keep lights after a fall" (`World.gentle`) turns this off.
- An edge can move under the marble (ferry, mill). `World.fore` keeps how far the marble was in front of it, so a crossing cannot be missed between two steps.
- Each stone of a broken bridge is a separate solid at its own depth. When the view is within `SHARD_CONE` while the marble is on a stone, all of them draw together and hold until it leaves.
- When the marble passes the edge, it goes to the true depth of the other building. That movement is along the line of sight only, so it cannot be seen.

## Parts of a level

All of them are plain data in `src/logic/types.ts`.

| Part | Field | What it does |
| --- | --- | --- |
| Turning bridge | `rotor` | Turns with the hand. A `heavy` one does not turn under the marble. |
| Broken bridge | `shards` | Loose stones that fit only from one direction |
| Light | `lights` | The gate stays shut until all are found |
| Disc | `pads` | Raises a `lift` or opens a `doors` wall |
| Spring | `springs` | Throws the marble in a true arc, one way |
| Ferry, tide | `drift` | Moves to and fro, or up and down |
| Cracked tiles | `crumble` | Each one falls 2.2 s after the first touch, and comes back 5 s later |
| Glass | `mirage` | Solid only while the view is near its direction |
| Ice | `slick` | Almost no grip |
| Running floor | `belt` | Carries the marble along |
| Posts | `bumpers` | Throw the marble back |
| Tunnel | `tunnels` | Two rings. In at one, out at the other |
| Cloud bridge | `mist` | Solid only while the view is between two heights |
| Mill | `rotor.auto` | Turns by itself, and no hand can turn it |
| Coral and teal | `tint`, `switches` | Only the floors of one color are solid. The switch changes the color |
| Balance | `pan` | The weight of the marble moves a terrace |
| Numbered lights | `ordered` | Can be taken only in order |
| Paper | `once` | Carries the marble across one time |
| Beam | `blink` | Comes and goes |
| Gears | `rotor.gear` | Two bridges that turn against each other |

## Graphics

- `src/render/backdrop.ts`: volumetric clouds. A ray march through a 3D noise texture, with light from the sun, smoothed over the last frames.
- `src/render/post.ts`: contact shade, glow, sun shafts and color grade, on a 4x multisampled HDR picture.
- `src/render/materials.ts`: blocks, joints and weathering of the stone, and the cloud that climbs the towers.
- The resolution falls by itself if the machine cannot keep up.

## Files

- `src/logic/`: rules and physics. No drawing, so it also runs in Node.
- `src/levels/index.ts`: the 45 levels. `guide.ts` and `extra.ts` beside it are written by the scripts.
- `src/render/`: sky, stone, architecture, marble.
- `scripts/solver.ts`: finds the shortest way. It looks from every side (steps of 5 by 4 degrees), with every angle of the bridges (steps of 15 degrees) and at many moments of the moving parts.
- `scripts/solve.ts`: fails if a level cannot be finished, if a way is shorter than intended, or if a level can also be finished without one of its parts. `--fine` repeats this with smaller steps.
- `scripts/play.ts`, `scripts/bot.ts`: finishes every level with the real physics, through the same push that the keys give.
- `scripts/fuzz.ts`: tests of the start, the stop, the edge and the fall, crossings at random angles in both directions, then random rolling. Fails if the marble jumps on the screen.
- `scripts/design.ts`: the search that found the layouts. It moves the parts of a level about until every part is needed.
- `scripts/guide.ts`, `scripts/extra.ts`, `scripts/cues.ts`: write the steps for "Show me", the time for the third star, and the extra puzzles from `scripts/pool.json`.

## Commands

    npm install
    npm run dev
    npm run solve        # add -- -v for every way that exists, or level numbers
    npm run fuzz
    npm run build        # type check, solve, then write dist/
    npm run play
    npm run guide        # after a change to a level
    npm run extra        # after a change to scripts/pool.json

## Publishing

`dist/` is static and uses relative paths, so it can be copied to any folder of a GitHub Pages site.
Saved progress uses the `localStorage` key `perspective.save`, and `perspective.run.*` for the best runs.
