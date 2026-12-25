# Wind Tunnel: design

**One sentence.** Draw a wing in live moving air, read what the air does to it, then fly the exact shape you drew.

**The loop.** Read the job. Draw or pull the red outline while smoke moves round it. Watch lift, drag and the stall angle change. Fly it. The result says what to change. Go back and change it.

**What makes it good.** The drawing, the smoke, the numbers and the flight are the same thing. A shape that stalls early in the window stalls early in the air.

## Parts

| Part | What the player gets |
| --- | --- |
| Workshop | Pull, smooth or draw the outline. Sliders for thickness, bend, nose and tail. Smoke, pressure, speed and spin views, threads on the skin, a lift curve |
| Flight | Side view, real units, pitch, power, flaps, air brake, gusts, gear, and a small window with the live air on the wing |
| Jobs | 15 jobs in 5 groups, three rivets each. The last job is an 18 km crossing with an ending |
| Open tunnel | Any shape, speed, size and air (sea level, 5,000 m, Mars), and any of nine planes |
| Notes in the game | "How true is it?" on the menu: checks against published values, and what the model leaves out |

## Look

An old control room: seafoam panels, dark window, white smoke. The section you draw is red lacquer everywhere: in the window, on the plane's side and on the wall at the end. Flights look like travel posters. Marks are rivets.

## How the air is solved

1. **The window** solves the air itself on a grid (lattice Boltzmann, two dimensions) in WebAssembly.
2. **The numbers** come from a second solver for full-size wings: a panel method, a boundary layer on each side and a stall model.
3. The second solver tells the window where the air lets go. So the picture and the numbers agree.

NOTES.md has the checks, the known errors and the choices.
