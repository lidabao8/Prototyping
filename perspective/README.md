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

- Every open edge of every platform can connect. Two edges connect when they look less than `EPS` (0.5 world units) apart, face each other, share enough width for the marble, and are both in sight (`World.linkBetween`). World units are used, not pixels, so zoom does not make a puzzle easier. Nothing on the screen marks a connection.
- Nothing snaps. The camera and the buildings never move to make a connection.
- The offset is real for the marble. `World.shift` moves the far edge along the line of sight to the depth of the near one, which changes nothing on the screen. What remains is the offset that the player sees: a gap, a step up or a step down. The marble collides with exactly that.

## The marble

`World.roll` moves a sphere among solid boxes, 240 times a second: weight, push, speed limit, bounce, edges.

- A kerb (`LIP`, 0.1 high) runs along every open edge. A marble at rest or a slow one stays on. With a run-up it goes over, at a connection and anywhere else.
- A step up of about 0.2 or more stops the marble. A step down does not.
- After a drop of more than `DROP` the marble is lost, and starts again at the beginning. Bridges and discs stay as they are.
- Each stone of a broken bridge is a separate solid at its own depth. When the view is within `SHARD_CONE` while the marble is on a stone, all of them draw together and hold until it leaves.
- When the marble passes the edge, it goes to the true depth of the other building. That movement is along the line of sight only, so it cannot be seen.

## Graphics

- `src/render/backdrop.ts`: volumetric clouds. A ray march through a 3D noise texture, with light from the sun, smoothed over the last frames.
- `src/render/post.ts`: contact shade, glow, sun shafts and colour grade, on a 4x multisampled HDR picture.
- `src/render/materials.ts`: blocks, joints and weathering of the stone, and the cloud that climbs the towers.
- The resolution falls by itself if the machine cannot keep up.

## Files

- `src/logic/`: rules and physics. No drawing, so it also runs in Node.
- `src/levels/index.ts`: the 15 levels.
- `src/render/`: sky, stone, architecture, marble.
- `scripts/solve.ts`: proves that each level can be finished, and that no way is shorter than intended.
- `scripts/play.ts`, `scripts/bot.ts`: finishes every level with the real physics, through the same push that the keys give.
- `scripts/fuzz.ts`: tests of the kerb, the fall and the step, then random rolling under inexact views. Fails if the marble jumps on the screen.

## Commands

    npm install
    npm run dev
    npm run solve        # add -- -v for every state that can be reached
    npm run fuzz
    npm run build        # type check, solve, then write dist/
    npm run play

## Publishing

`dist/` is static and uses relative paths, so it can be copied to any folder of a GitHub Pages site.
Saved progress uses the `localStorage` key `perspective.done`.
