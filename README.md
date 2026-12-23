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

One seven-barrel rotary cannon on each side (`src/pdc.js`, model in `src/ship.js`). The cannons are folded in until you collect ammunition (orange shells), which gives 14 seconds. The time counts only while the guns are out, so F stows them and saves the ammunition.

- **Targets:** the rock with the smallest gap to the present path of the ship comes first. Rocks with the same gap go by time to impact. Range: 1.2 km.
- **Aim:** each round is a real object that leaves the real barrel end at 1,260 m/s. A new target starts with a wrong lead, so the first rounds miss. High speed makes the correction slow and the spread wide.
- **Rocks:** a rock of 20 m radius takes about 35 hits, 75 m about 215, and 150 m about 550. Pieces bounce off rocks, wrecks and the ship without damage.

### Hull

The hull is a percentage. The damage of a hit grows with the impact speed and with the size of the rock (`harm` in `src/main.js`). The hull does not repair itself. Each pale blue plate gives back 25%.

On Hard, a hit also damages the part that it touches (engine, left or right jets, sensors, tank, left or right gun). The plan on the left of the screen shows the parts, and damaged places smoke and spark. Engine: lower maximum throttle. Jets: slow turns and slides. Sensors: lost markers. Tank: energy leak. Guns: wide spread, then jams. A plate repairs the worst part fully and each other part by 25%.

### Replay files

A replay is plain data: ship poses, final state of the rocks, shots and events (`src/replay.js`). **Save replay** on the end screen writes it to a JSON file of about 0.5 MB. **Open replay** in the main menu plays such a file.

### Contracts, rivals, daily run and replay

- **Contracts:** six types of job pay credits. Credits buy upgrades (tank, RCS, engine, hull, collector) and paint. The rules are in `src/jobs.js`.
- **Rivals:** three pilots fly the lane, take some of the cells and race to the relays (`src/rivals.js`). Turn them off in Settings, Game.
- **Daily run:** the UTC date gives the seed, so the field is the same for everybody that day. Medium difficulty, no upgrades. Scores stay in the browser.
- **Replay:** the last ten seconds from outside cameras after the ship breaks (`src/replay.js`).

### Pursuit

A hunter flies along your own path (`src/pursuit.js`). Inside 900 m (hammerlock range) and with a clear line of sight it gets a lock, then it launches missiles. A large rock between the ships breaks the lock. In this mode the guns shoot only at missiles, and only firing uses ammunition. Without ammunition, release decoys, slide hard at about 200 m, or lead the missile into a rock. Stay more than 1,860 m away for five seconds to shake the hunter off. A better one comes later.

### Time trial, flight school, records and photo mode

- **Time trial:** one sector, always the same rocks, a standard ship, three medals and a ghost of your best flight (`src/trial.js`).
- **Flight school:** nine short lessons without damage (`src/school.js`).
- **Records:** totals of all flights and 19 milestones that pay credits (`src/records.js`).
- **Photo mode:** in the pause menu. Free camera, lens, tilt, light, and a button that saves a PNG file (`src/photo.js`).

### Impacts and solar flares

- **Impacts:** momentum is shared by mass. The ship counts as a rock of 9 m radius, so a small rock breaks and hardly slows the ship, a medium one splits into real pieces, and a large one stops the ship (`crash` in `src/main.js`).
- **Solar flares:** from the second sector. After ten seconds of warning, hide in the shade of a rock, or the flare takes energy and disturbs the markers.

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
