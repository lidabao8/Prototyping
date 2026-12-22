# Prototyping

## Roche Limit

A 3D space flight game for the browser. Pilot a tug through the rubble of a broken moon, collect energy, and go down through six sectors toward the planet. After the last sector, the run is endless.

### Run it

The game uses JavaScript modules, so it needs a web server. There is no build step.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

### Controls

| Action | Keyboard and mouse | Gamepad | Touch |
| --- | --- | --- | --- |
| Steer | Mouse, WASD or arrow keys | Left stick | Drag on the left |
| Boost | Left Shift or left click | A or right trigger | Boost |
| Brake | Space or right click | B or left trigger | Brake |
| Side thrusters | Q and E | Shoulder buttons | Arrow buttons |
| Pause | P or Esc | Start | Pause button |

You can change every key in Settings, Controls.

### Files

| File | Contents |
| --- | --- |
| `src/main.js` | Game loop, flight physics, scoring, camera, HUD update |
| `src/sectors.js` | Difficulty and look of each sector. Tune the game here. |
| `src/field.js` | Rocks, energy cells, relay gates, collision surface |
| `src/ship.js` | Ship model, engine plumes, trails |
| `src/sky.js` | Nebula, stars, planet, rings, broken moon |
| `src/post.js` | Bloom, light shafts, motion blur, lens flare, color grade |
| `src/fx.js` | Sparks, dust, explosions |
| `src/audio.js` | Synthesised sound effects and music |
| `src/settings.js`, `src/ui.js`, `src/input.js` | Settings, menus, input devices |

All models, textures and sounds are made by code. `vendor/` holds three.js 0.180.0 (MIT) and the Sofia Sans fonts (OFL).
