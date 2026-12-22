# The Long Burn (working title)

A sandbox factory builder. A nearby supernova is coming, so you build industry across the solar system until you can push the Sun out of the way. How you do it is up to you.

**Play it:** https://lidabao8.github.io/longburn/ (GitHub Pages). The page serves the `main` branch as it is, so every push to `main` updates it. Saves stay in the browser you play in; use **Save to a file** in the menu to move one.

**Status:** the whole plan is built, in 3D. The worlds are round, and you can look at them from any side. The game can be played from a first mine to moving the Sun and seeing the supernova, on eight worlds and with your own settings.

- [PLAN.md](PLAN.md): the approved design and technical plan
- [CLAUDE.md](CLAUDE.md): instructions for coding sessions
- [docs/physics.md](docs/physics.md): numbers and formulas for the engine code and its tests
- [reference/breachline](reference/breachline): an earlier prototype whose code style and helpers are reused

Open `index.html` in a browser, or run `npm start` and open http://localhost:8461. Run tests with `npm test`. There is nothing to install beyond Node and Python 3. It needs a browser with WebGL 2, which every current one has.

The page `gallery.html` shows every model in the game from all sides.

The 3D drawing uses [Three.js](https://threejs.org), kept in `js/lib/` with its MIT license. Every model, texture and sound is made by the game's own code.
