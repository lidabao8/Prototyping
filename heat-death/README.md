# Heat Death

Stealth combat between spaceships, long after the last star. Nothing shines, so nothing casts light on you. Only heat shows a ship, and everything you do makes heat.

One player, mouse and keyboard, in a desktop browser with WebGL 2. There is no build step and nothing to install.

- Campaign of 12 missions with two endings, about two hours
- Four ships, 12 fittings, three difficulty levels, three save slots
- Skirmish, endless waves, and a contract for each day
- Everything is drawn and played by code: there are no image or sound files

## Run it

Serve the folder with any web server and open `index.html`, for example:

```bash
python3 -m http.server 8000
```

## Files

| Path | What it holds |
| --- | --- |
| `src/sim/` | The rules, with no browser code: heat, sensors, weapons, pilots, missions. Runs in Node. |
| `src/render/` | Three.js scene, ship shapes, sparks, and the pass that turns heat into color |
| `src/ui/`, `src/main.js` | Menus, saves, the display in flight, the two endings |
| `src/audio/` | All sound and music, made with Web Audio |
| `tools/` | Checks and the scripted player |

## Checks

```bash
node tools/test.mjs                    # rules
node tools/playthrough.mjs 10 vault 1  # the scripted player flies a mission 10 times: runs, mission, difficulty 0 to 2, hull
```

`tools/campaign.mjs` and `tools/scene.mjs` use a real browser engine. They need the npm packages `playwright` and `@sparticuz/chromium` in a folder that `PW_DIR` names.

## Credits

[Three.js](https://threejs.org) (MIT, `vendor/three-LICENSE.txt`) and the typeface [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License, `fonts/archivo-LICENSE.txt`).
