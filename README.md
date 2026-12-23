# Prototyping

## Roche Limit

A 3D space flight game for the browser. Pilot a salvage ship through the rubble of a broken moon, collect energy, and go down through six sectors toward the planet. After the last sector, the run is endless.

**Play it:** https://lidabao8.github.io/Prototyping/roche-limit/

That page is a copy in the `roche-limit` folder of the `longburn` branch, because the repository has one Pages site. After a change here, copy `index.html`, `style.css`, `src/` and `vendor/` to that folder.

### Run it on your computer

The game uses JavaScript modules, so it needs a web server. There is no build step.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

### Controls

| Action | Keyboard | Gamepad | Touch |
| --- | --- | --- | --- |
| Pitch | W (down), S (up) | Left stick | Drag on the left |
| Yaw | A, D | Left stick | Drag on the left |
| Roll | Q, E | Shoulder buttons | None |
| Slide with RCS | Arrow keys, H (forward), N (back) | Right stick | Arrow buttons (left, right) |
| Throttle up | Left Shift | A or right trigger | Faster |
| Throttle down | Space | B or left trigger | Slower |
| Full throttle, cut throttle | Z, X | None | None |
| SAS on or off | T | None | None |
| Change view (Chase, High, Nose, Cockpit) | C | Y | View button |
| Turn the camera | Mouse drag, wheel to zoom | Directional pad | Drag on the right |
| Center the camera | V | Right stick press | None |
| Pause | P or Esc | Start | Pause button |

The title screen always uses the maximum graphics quality. Settings and flight use your own choice. Add `?plain` to the address to turn this off.

Full energy is 300. A normal cell gives 30 and every fifth cell gives 75. The cells are 720 m apart (more in the later sectors).

### Point defense

Four turrets (`src/pdc.js`) shoot rocks up to about 40 m in size that come near the path of the ship. Each round is a real object that flies at 1,260 m/s. A new target starts with a wrong lead, so the first rounds miss, and the aim then improves. High speed makes the correction slow and the spread wide. A broken rock becomes pieces, gravel and sparks that bounce off rocks, wrecks and the ship without damage. Key: F. The replay fires the same rounds again.

### Contracts, rivals, daily run and replay

- **Contracts:** six types of job pay credits. Credits buy upgrades (tank, RCS, engine, hull, collector) and paint. The rules are in `src/jobs.js`.
- **Rivals:** three pilots fly the lane, take some of the cells and race to the relays (`src/rivals.js`). Turn them off in Settings, Game.
- **Daily run:** the UTC date gives the seed, so the field is the same for everybody that day. Pilot difficulty, no upgrades. Scores stay in the browser.
- **Replay:** the last ten seconds from outside cameras after the ship breaks (`src/replay.js`).

### Obstacles

| Sector | New obstacle | What it does |
| --- | --- | --- |
| Outer ring | Rocks | The first sector has only rocks |
| The shoals | Wrecked girders | Long trusses that tumble beside the lane |
| Moonfall | Broken station rings | Fly through the middle |
| Ice veil | Vents | Bursts of vapor that push the ship |
| Core field | Mines | Close in on the ship, then explode |
| The limit | Arc pylons | A power arc that switches on and off |

Later sectors also use the earlier obstacles. The code is in `src/hazards.js`; the flight deck is in `src/cockpit.js`.

You can also steer with the mouse. Set this in Settings, Controls. The middle mouse button then turns the camera.

The RCS effects come from the flight physics. Each frame, `src/ship.js` finds the throttle of all 32 jets that gives the force and torque that the ship gets. The throttle stays where you leave it. With slide control on, it sets the speed that the ship holds. With slide control set to Off, it is raw thrust without a speed limit, and only your own jets and engine change your path.

You can leave the lane. Rocks fill the space on all sides, but the energy cells are only in the lane, and without energy the ship only coasts. It can still hit things, and a cell starts the engines again. After ten seconds without energy, press Enter to end the run.

You can change every key in Settings, Controls.

### Files

| File | Contents |
| --- | --- |
| `src/main.js` | Game loop, flight physics, scoring, camera, HUD update |
| `src/sectors.js` | Difficulty and look of each sector. Tune the game here. |
| `src/field.js` | Rocks, energy cells, relay gates, collision surface |
| `src/ship.js` | Ship model, RCS jet solver, engine plumes, trail |
| `src/sky.js` | Nebula, stars, planet, rings, broken moon |
| `src/post.js` | Bloom, light shafts, motion blur, lens flare, color grade |
| `src/fx.js` | Sparks, dust, explosions |
| `src/audio.js` | Synthesised sound effects and music |
| `src/settings.js`, `src/ui.js`, `src/input.js` | Settings, menus, input devices |

All models, textures and sounds are made by code. `vendor/` holds three.js 0.180.0 (MIT) and the Sofia Sans fonts (OFL).
