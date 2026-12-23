# Mercury test: how the files fit together

`js/mercury/rules.js` (class `Merc`, data `MERC` and `WORKS`, `V3`, `Columns`) holds all rules. It is the only source of truth for shapes. Drawing never changes it. Read it first.

One unit of length in the scene is 1/100 of Mercury's radius, so the untouched planet has radius 100. The planet frame does not turn: `sim.sun` is the direction to the Sun and it moves. +y is north. Ring height is `Merc.ringHeight(w) * 100`.

| File | Global | Interface |
|---|---|---|
| `planet.js` | `MercPlanet` | `new MercPlanet(sim, q)`; `.group`; `.update(sim, { time, dt, camera, overlay })` with overlay `''`, `'heat'` or `'metal'`; `.pick(ray)` gives a unit direction `[x,y,z]` or null, using the real sunken ground; `.radius(dir)` gives ground height in scene units |
| `works.js` | `MercWorks` | `new MercWorks(planet, q)`; `.group`; `.update(sim, { time, dt, camera, selected, hover })` where the last two are ids or 0; `.ghost(spec, state)` where spec is what `sim.check` takes or null, and state is `'ok'`, `'warn'` or `'bad'`; `.pick(ray, sim)` gives a work id or 0 |
| `hung.js` | adds to `MercWorks` | models of receivers and forges |
| `view.js` | `MercView` | `new MercView(canvas, sim)`; `.setSim(sim)`; `.frame(sim, { dt, overlay, selected, hover, ghost, ghostState })`; `.ray(px, py)`; `.pick(px, py)` gives `{ dir, id }`; `.pickRing(px, py, sim)` gives `{ ring, ang }` for the nearest ring on screen within 40 px, or null; camera: `.drag(dx, dy)`, `.turn(dx, dy)`, `.zoom(factor, px, py)`, `.lookAt(dir)`, `.look()` gives `'mercury'` or `'sun'`, `.goto('mercury' or 'sun')`; `.quality(name)`, `.useGfx()` reads the settings again; `.cut()` puts the camera on its target at once; `.shake(amount)`; `.stats()` |
| `gfx.js` | `MercGfx` | graphics settings and their page (a list for this page on top of `js/gfx/settings.js`); `.values()` gives plain values, `.open(view)`, `.preset(name)`, `.option(key, text)`. Kept under `longburn.mercury.gfx`. Style in `gfx.css` |
| `light.js` | `MercLight` | shadows of works: `.draw(renderer, meshes, sun, at, dist, size, soft)` once a frame; materials add `.u` and `.GLSL` and call `works(point, normal)` |
| `ui.js`, `main.js` | `MercUI` | panels, input, saves, frame loop |

In the view `g` and `s` are what the player wants; `c` and `sc` are what is drawn and follow on springs (`js/gfx/camera.js`). Move only the first two. Hills lift the eye but never turn it. `planet.js`, `works.js` and the debris take new settings through `.quality(q)`.

Page order: util, three, gfx/settings, camera, tex, post, mercury/rules, gfx, light, planet, works, hung, view, ui, main. `js/data.js` and the rest of the old game are not loaded.
