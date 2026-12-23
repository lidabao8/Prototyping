# The Long Burn (working title)

A sandbox factory builder. A nearby supernova is coming, so you build industry across the solar system until you can push the Sun out of the way. How you do it is up to you.

**Play it:** https://lidabao8.github.io/Prototyping/long-burn/ (and the Mercury test at https://lidabao8.github.io/Prototyping/long-burn/mercury.html). The site is served from `main`; after a push here, run `./sync.sh long-burn` there and push it. Saves stay in the browser you play in; use **Save to a file** in the menu to move one.

**Status:** the whole plan is built, in 3D. The worlds are round, and you can look at them from any side. The game can be played from a first mine to moving the Sun and seeing the supernova, on eight worlds and with your own settings.

- [PLAN.md](PLAN.md): the approved design and technical plan. Section 14 covers the round worlds and the 3D drawing
- [CLAUDE.md](CLAUDE.md): instructions for coding sessions: what every file does, the rules, known rough spots, commands
- [docs/physics.md](docs/physics.md): numbers and formulas for the engine code and its tests
- [reference/breachline](reference/breachline): an earlier prototype whose code style and helpers are reused

Open `index.html` in a browser, or run `npm start` and open http://localhost:8461. Run tests with `npm test`. After a change to balance or transport, also run `npm run play -- polar` and `npm run play -- fusion`, which play a whole game each. After a change to a script, raise the number at the end of the script lines in `index.html` and `gallery.html`, so that browsers load the new one. There is nothing to install beyond Node and Python 3. It needs a browser with WebGL 2, which every current one has.

The page `mercury.html` is a separate test of a new direction: take Mercury apart with planet-sized works and turn it into mirrors and a star engine.

The page `gallery.html` shows every model in the game from all sides.

The 3D drawing uses [Three.js](https://threejs.org), kept in `js/lib/` with its MIT license. Every model, texture and sound is made by the game's own code.
