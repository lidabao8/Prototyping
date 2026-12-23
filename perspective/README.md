# Perspective

A 3D puzzle game for the browser. Turn the view until separate buildings line up, then roll a marble across.
Three.js, TypeScript and Vite. All models, textures and sounds are made by the code.

## Controls

| Action | Mouse or touch | Keys |
| --- | --- | --- |
| Turn the view | Drag | Arrow keys |
| Roll the marble | Stick (touch screens only) | W A S D |
| Turn a bridge | Drag the bridge | Q, E |
| Zoom | Wheel, pinch | |
| Hint, start again | Buttons | H, R |

## How a connection works

The camera is orthographic. A point that moves along the line of sight stays at the same place on the screen.

- An edge connects to whatever floor the eye sees just beyond it, at any angle and with any overlap (`World.beyond`, `World.way`). The floor must lie behind the edge, and nothing may hide it. The same way works in both directions.
- Two platforms at the same height never connect by view, only by touch.
- Nothing snaps. The camera and the buildings never move to make a connection. Nothing on the screen marks one.
- For the marble, the floor counts where it seems to be. `World.shift` moves it along the line of sight to the edge, which changes nothing on the screen. Only the part that can be seen is solid. If the eye sees a wall beyond the edge, the marble hits the wall. If it sees sky, the marble falls.
- The stones of one broken bridge meet edge to edge (`World.meet`), with the gap or the step that the player sees.

## The marble

`World.roll` moves a sphere among solid boxes, 240 times a second: weight, push, speed limit, bounce, edges.

- A kerb (`LIP`, 0.1 high) runs along every open edge. A marble at rest or a slow one stays on. With a run-up it goes over, at a connection and anywhere else.
- After a drop of more than `DROP` the marble is lost, and starts again at the beginning. Bridges and discs stay as they are.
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

## Graphics

- `src/render/backdrop.ts`: volumetric clouds. A ray march through a 3D noise texture, with light from the sun, smoothed over the last frames.
- `src/render/post.ts`: contact shade, glow, sun shafts and colour grade, on a 4x multisampled HDR picture.
- `src/render/materials.ts`: blocks, joints and weathering of the stone, and the cloud that climbs the towers.
- The resolution falls by itself if the machine cannot keep up.

## Files

- `src/logic/`: rules and physics. No drawing, so it also runs in Node.
- `src/levels/index.ts`: the 15 levels.
- `src/render/`: sky, stone, architecture, marble.
- `scripts/solver.ts`: finds the shortest way. It looks from every side (steps of 5 by 4 degrees), with every angle of the bridges (steps of 15 degrees) and at many moments of the moving parts.
- `scripts/solve.ts`: fails if a level cannot be finished, if a way is shorter than intended, or if a level can also be finished without one of its bridges, its discs or its springs.
- `scripts/play.ts`, `scripts/bot.ts`: finishes every level with the real physics, through the same push that the keys give.
- `scripts/fuzz.ts`: tests of the kerb and the fall, crossings at random angles in both directions, then random rolling. Fails if the marble jumps on the screen.
- `scripts/design.ts`: the search that found the layouts. It moves the parts of a level about until every part is needed.

## Commands

    npm install
    npm run dev
    npm run solve        # add -- -v for every way that exists, or level numbers
    npm run fuzz
    npm run build        # type check, solve, then write dist/
    npm run play

## Publishing

`dist/` is static and uses relative paths, so it can be copied to any folder of a GitHub Pages site.
Saved progress uses the `localStorage` key `perspective.done`.
