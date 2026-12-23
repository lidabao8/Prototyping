You are the "places" worker for the game Perigee. First read /root/w/tmp/BRIEF2.md and follow it exactly (it points to other files to read). Your worktree: /root/w/wt2/places/perigee.

Problem: in the middle hours the player meets only three kinds of site (dead module, relay satellite, boulder) and one special one (the tug). They play alike after the second visit.
Build about six new kinds of site, each with a large detailed model, its own physical situation to solve, its own danger, and a reward that matters:
1. Derelict station: 5 to 8 joined modules with a dark interior you fly through (Hull boxes as the dead module does), torn, lit by your lamp; a jammed hatch to cut; a dead power bus: carry a lithium cell to a socket, then lights and a door wake up and the locked store opens. It stays while you are there.
2. Ice body (ring fragment at the giant, a burst cryogenic stage at Earth): much ice and drill cores; jets of vapor where the Sun heats it push the player.
3. Spinning satellite: stop the spin first with the grapple or by holding on and firing the jets. While it spins, touching it throws you off.
4. Radar satellite with a small reactor: radiation near one end (dose system in hazards.js), frozen coolant beads, rare parts.
5. Winged cargo spaceplane: bay doors open with a hand crank (hold E); cargo pallets and heat tiles.
6. Propellant depot: tanks you drain to your station with a hose (the grapple cable), with pressure to vent first.
At most three new item kinds, each with at least two good uses in recipes. Icons come from the models (icons() in main.js).
Vary each visit: seeded layout, damage, loot, approach. Fit them into the rotation in world.js (updSite, refresh: a bag gives each kind in turn). Early game still needs a boulder and a dead module soon; harder places come later. The navigation console and radar dish make them findable, with a clear description of what to expect.
Also build the "Finds" record: a page in the data file (see how research.js and auto.js add pages) that lists what the player has met: kinds of site, debris items, natural sights, with a printed drawing or icon, true facts about the hardware or physics in two short sentences, and a count. No story, no characters. A new find gives a little research data and a satisfying stamp. About 12 rare single finds inside sites (mission patch, film camera, sextant, engraved plate of your own design, and so on) can be displayed later in the station: each has an id and a model, is saved in your SYS data; export a list FINDS and function findModel(mats, id), and foundIds(g).

Finish with your own critical pass as a player, the tests, and the short final report.
