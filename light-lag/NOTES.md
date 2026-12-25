# Light Lag: notes for the next session

Branch `light-lag`, folder `light-lag/`. Not on `main`: Terence decides about publishing.
Play: open `index.html` from any web server, or make one file with `node tools/bundle.cjs out.html`.

## Files
| File | Holds |
| --- | --- |
| `DESIGN.md` | The idea, the rules, what is real |
| `src/sim.js` | World, probes, signals, storms, what the station knows. No drawing |
| `src/plan.js` | The forecast: a copy of the world made only from known data |
| `src/missions.js`, `src/extra.js`, `src/watch.js` | 12 campaign missions, 8 side files, random 48-hour shifts |
| `src/story.js`, `src/talk.js` | Letters, facts, ending, chess, radio lines, hints |
| `src/audio.js` | All sounds and 5 pieces of music, calculated from code |
| `src/gfx.js`, `src/ui.js`, `src/map.js` | Drawing, controls, chart |
| `src/game.js`, `src/app.js`, `src/main.js` | Mission screen, other screens and saves, browser start |

Rule: the screen shows only what the station can know. Never draw `w.t` positions outside the debrief.

## Checks
The tools need Node 22. The ones that draw also need `@napi-rs/canvas` (`LL_CANVAS=/path/to/it`).
- `node tools/test.cjs [word]`: 14 checks of the rules (light speed, clocks, forecast, saves, stars).
- `node tools/solve.cjs [id]`: scripted players for all 20 missions.
- `node tools/play.cjs [id]`: the same players, but through the real buttons. `LL_OUT=folder` saves pictures.
- `node tools/flow.cjs`: saves, going back, losing, settings, ending.
- `node tools/fuzz.cjs seed seconds`: random clicks and keys.
- `node tools/boot.cjs [bundle.html]`: starts the page code with a stand-in browser.

## Round 2 (Dec 25)
- Automatic clock speed is the default: slow while a message travels, fast when nothing happens. A dashed ring shows the expected answer.
- "The reply" has a second part: the Visitor calls at an unknown time, and the probes must answer by themselves, together.
- The goals card compares the forecast arrival of all marks. Cards show when an interceptor hits. Fast objects show the speed of their picture.
- One last letter and the count of messages after the ending.

## Not checked
No real browser was available. Look first at: text sharpness, frame rate, sound and music levels, full screen, touch.

## Choices made by Claude (not by Terence)
Theme (cyanotype print), story and names, 1,000 g engines as the one invention, planets that stand still, one canvas for everything, no build step, difficulty and star limits, 4-hour default reflex, back-to-a-message instead of a hard fail.

## To publish (only after Terence says yes)
1. Merge the folder `light-lag/` into `main`.
2. Copy `light-lag/cover.jpg` to `covers/light-lag.jpg`. Add a card and a menu link to the home page `index.html` ("ten" becomes "eleven"), a title style in `home.css`, and a row in `README.md`.
Card text: "Command probes across the solar system. Your orders travel at light speed, and you see only the past."
