# Annihilator

A tower defense game. The enemies are numbers and functions, and the towers are operations. An enemy dies only when it is exactly zero.

Play: https://lidabao8.github.io/Prototyping/annihilator/

```bash
npm install
npm run build     # writes dist/annihilator.js
npm test          # algebra, rules, and a check that every function has a counter
npm run balance   # a bot plays each map and reports the lives lost in each wave
```

| File | Content |
| --- | --- |
| `src/data.js` | Towers, maps, waves, and all balance numbers |
| `src/math.js` | Exact algebra: derivatives, logarithms, division with remainder |
| `src/sim.js` | Rules, without drawing |
| `src/view.js`, `models.js`, `world.js`, `fx.js`, `glyphs.js`, `post.js`, `camera.js` | 3D view |
| `src/ui.js`, `style.css`, `audio.js`, `main.js` | Interface, sound, input |
| `tools/play.cjs` | Input test in a real browser (needs Playwright and a server on port 8123 in the repository root) |
