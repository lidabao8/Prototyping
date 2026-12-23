# Perspective

A 3D puzzle game for the browser. Turn the view until separate buildings line up, then walk across.
Three.js, TypeScript and Vite. All models, textures and sounds are made by the code.

## Controls

| Action | Mouse or touch | Keys |
| --- | --- | --- |
| Turn the view | Drag | Arrow keys |
| Walk | Stick (touch screens only) | W A S D |
| Turn a bridge | Drag the bridge | Q, E |
| Zoom | Wheel, pinch | |
| Hint, start again | Buttons | H, R |

## How a connection works

The camera is orthographic. A point that moves along the line of sight stays at the same place on the screen.

- Every open edge of every platform can connect. Two edges connect when they look less than `EPS` (0.5 world units) apart, face each other, share enough width for the walker, and are both in sight (`World.linkBetween`). World units are used, not pixels, so zoom does not make a puzzle easier. Nothing on the screen marks a connection.
- Nothing snaps. The camera and the buildings never move to make a connection.
- The offset is real for the walker. `World.landing` slides the walker along the line of sight, so only the part of the edges that visibly overlaps can be crossed. A visible gap is walked at normal speed (`OnGap`).

## Graphics

- `src/render/backdrop.ts`: volumetric clouds. A ray march through a 3D noise texture, with light from the sun, smoothed over the last frames.
- `src/render/post.ts`: contact shade, glow, sun shafts and colour grade, on a 4x multisampled HDR picture.
- `src/render/materials.ts`: blocks, joints and weathering of the stone, and the cloud that climbs the towers.
- The resolution falls by itself if the machine cannot keep up.

## Files

- `src/logic/`: rules and movement. No drawing, so it also runs in Node.
- `src/levels/index.ts`: the 15 levels.
- `src/render/`: sky, stone, architecture, character.
- `scripts/solve.ts`: proves that each level can be finished, and that no way is shorter than intended.
- `scripts/fuzz.ts`: random walking with inexact views; fails if the walker jumps on the screen or leaves the stone.
- `scripts/play.mjs`: plays all levels in a browser. Needs Playwright.

## Commands

    npm install
    npm run dev
    npm run solve        # add -- -v for every state that can be reached
    npm run fuzz
    npm run build        # type check, solve, then write dist/
    npx vite preview --port 4173    # then, in another terminal: npm run play

## Publishing

`dist/` is static and uses relative paths, so it can be copied to any folder of a GitHub Pages site.
Saved progress uses the `localStorage` key `perspective.done`.
