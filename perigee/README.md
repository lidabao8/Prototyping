# Perigee

A first-person survival game on a small space station. Hook debris that drifts past, build modules, keep the air, heat, water, food, and power in balance, and then turn the station into a ship and leave.

Play: https://lidabao8.github.io/Prototyping/perigee/

It needs a desktop browser with WebGL 2, a mouse, and a keyboard. The game saves by itself in the browser.

## The goal

1. **Survive.** Catch scrap with the grapple. Build a water processor, an oxygen generator, a radiator, and a hydroponic rack.
2. **Study.** Put items on the research bench to open designs. Collect data from drill cores, flight recorders, and a telescope, and spend it on projects.
3. **Automate.** A cargo router moves items through the ducts. Drones catch debris and repair the hull. An arm tends the crops. A plant makes propellant. A tether trades orbit for power.
4. **Leave.** Find the nuclear tug, take its fuel elements, and mount a nuclear engine on the back of the station. Take three star sightings. Then burn three times at perigee, the lowest point of the orbit, where each kilogram of propellant gives the most energy.

Expect about three hours for one station. The difficulty is Calm, Standard, or Harsh. The orbit is a ringed giant or Earth.

## Controls

| Key | Action |
| --- | --- |
| W A S D, Space, C | Float |
| Shift | Faster |
| Mouse | Look. Click to use the tool, hold to reel, weld, or cut |
| Right click | Release the grapple, or open the build page |
| 1 to 5, mouse wheel | Tools |
| E, F | Use, second use |
| Tab, B | Inventory, build |
| R, X | Turn a part, hold to take a part away |
| L, Z, H | Helmet light, zoom, hold to return to the airlock |

## Physics

Heat leaves only through radiators. Carbon dioxide, oxygen, and nitrogen have their own pressures. Air drag pulls the station down, and more so in a solar storm. A flame in free fall is a slow blue ball, and it stops when the air stops. The escape uses two-body orbits: three short burns at the lowest point, not one long burn. Times and distances are compressed so that an orbit takes minutes.

## Run it from the source

There is no build step. Serve this folder with any static server, for example `npm start`, and open http://localhost:8080. `HANDOFF.md` describes the source and the tests.

## Credits

- [three.js](https://threejs.org), MIT license (`vendor/three-LICENSE.txt`).
- [B612](https://b612-font.com) typeface, SIL Open Font License (`fonts/LICENSE-b612.txt`). It was made for aircraft cockpit screens.
- Earth images: NASA Blue Marble and related NASA images, from the `three-globe` npm package.
- All other models, textures, and sounds are made in code by this project.
