# Pantheon

A god game in an invented solar system. Nations form, grow, trade, believe, revolt, and fight without help. They start on one world. In time they fly to the others, and then they fight between worlds too. You can help, harm, or only look.

There are no tiles and no individual persons. People are a flowing density, and a border is a smooth line that moves. Ships are individuals: each one has a name, a home, and a task.

## Play

| Action | Mouse and keys | Touch |
| --- | --- | --- |
| Turn the view | Drag, or W A S D | Drag |
| Zoom | Wheel, or + and - | Pinch |
| Choose a world, nation, city, or ship | Click it | Tap it |
| Use a power | Choose a group, choose a power, click or hold on a planet | The same |
| Put the power down | Escape | Tap the power again |
| Brush size | [ and ] | The slider |
| Pause, speed | Space, then 1, 2, 3 | The buttons |

**Your own planets.** Open Space, choose New planet, and click an orbit. The editor changes the size, continents, mountains, craters, water, warmth, air, clouds, tilt, turn, rings, colors, and orbit. There are 11 presets and a random button. Save as my planet keeps a design for other games. Shape planet opens the editor on any world, also on one with people.

**Laws** switch off wars, rebellions, spaceflight, disasters, and more. The gear saves and loads: three slots and one automatic slot, kept in the browser.

## What the nations do

- They claim land, build cities, and pass eleven eras from stone to stars.
- They have a people, a culture, a faith, a ruling house with a character, and a treasury.
- They make alliances, declare wars for a reason, push a front, take cities, tire, and make peace.
- Unhappy cities break away. Houses plot.
- Seas: trade boats, war galleys, settlers, and troop ships. Space: haulers, arks, landers, corvettes, cruisers, dreadnoughts, and stations.
- To take land on another world, a nation must win its orbit and then land troops.

## Build and check

`dist/pantheon.js` is in the repository, because GitHub Pages serves it as it is.

```bash
npm ci
npm run build
npm test
```

`npm test` runs the rules without a screen. A word after it runs only the tests with that word: `npm test -- power`. The other tools:

| Tool | Use |
| --- | --- |
| `tools/soak.mjs [years] [seeds] [first seed]` | Runs long histories and prints one line for each century |
| `tools/play.cjs out-folder [a, b, c, or phone]` | Plays with a real pointer in Chromium |
| `tools/shots.cjs out-folder [years] [seed] [pictures]` | Takes pictures |
| `tools/cost.cjs` | Measures the script time of each frame |
| `tools/icons.mjs` | Makes `src/icons.js` |

The browser tools need Playwright, and a server in this folder: `python3 -m http.server 8123`.

## Files

| File | Content |
| --- | --- |
| `src/sim.js` | A new game, and one step of time (0.1 year) |
| `src/fields.js` | Land, climate, population, control, culture, and faith on each world |
| `src/nations.js` | Nations, cities, wars, alliances, revolts, and ideas |
| `src/ships.js` | Ships, sea routes, flights, fleets, landings, and stations |
| `src/ents.js` | Beasts and disasters |
| `src/powers.js` | The powers of the player |
| `src/bodies.js` | Planets: make, shape, move, and remove |
| `src/data.js`, `src/names.js` | Peoples, eras, ships, laws, ages, presets, and names |
| `src/view.js`, `src/planets.js`, `src/scatter.js`, `src/shaders.js`, `src/models.js`, `src/fx.js` | The picture |
| `src/ui.js`, `src/main.js`, `src/audio.js`, `src/save.js` | Panels, input, sound, and saves |

The state is one plain object, so a save is a copy of it. The same seed and the same actions give the same history. The game calculates on hidden sample points on each planet. The picture blends them, so they do not show.

## Credits

- [three.js](https://threejs.org), MIT
- Icons from [game-icons.net](https://game-icons.net), CC BY 3.0
- Fonts Forum and Hanken Grotesk, SIL Open Font License (texts in `fonts/`)
