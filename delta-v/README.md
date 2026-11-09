# DELTA-V — zero-g team deathmatch

Two squads of EVA soldiers fight in orbit, on one of six maps:

* **Hangar Bay:** an enclosed 144 m hall.
* **Spin Drum:** a rotating station with centrifugal gravity.
* **Derelict Yard:** an open 300 m field of station modules, trusses, container clusters and asteroids. There are no walls, so you're warned when you leave the combat area, and your suit starts failing after 5 s outside it.
* **Carousel:** a 120 m habitat wheel with centrifugal gravity. Its rim street loops all the way round, and the floor curves up into the ceiling ahead of you.
* **The Warren:** close quarters. A hall packed with a 3D grid of blocks, with 6 m lanes on every axis.
* **Dry Dock:** long range. A 300 m ship frame in a 420 m gantry, with a covered lane inside the frame and open lanes outside it.

## Game modes

Pick one under **Play → Game mode**.

* **Team Deathmatch:** kills score, and the first team to the score limit wins.
* **Hardpoint:** one capture zone at a time, a 7 m sphere.
  * **Scoring:** your team scores a point a second while only your players are inside. If both teams are inside, it's contested and nobody scores. Kills don't score, though you still get personal points for them and for time on the point.
  * **Rotation:** the zone moves every 60 s through four spots spread across the middle of the map: the centre first, then alternating sides, with which side comes first random per match. You get a warning 10 s before it moves.
  * **Score limit:** five times the menu setting (75 / 150 / 250).
  * **In the world:** a clear sphere with glowing rings and a beacon. It's white when neutral, takes the holding team's colour, and pulses yellow while contested.
  * **On the HUD:** a plate under the score shows the zone number, its status (neutral / held / enemy holding / contested), how many from each team are inside, and the time until it moves. A world marker with distance says CAPTURE, DEFEND or CONTESTED, with an edge arrow when the zone is off-screen.
  * **Multiplayer:** the host runs the zone and sends it to clients with the match setup and every snapshot.

### Spin Drum

The station is a 72 m-diameter, 140 m-long drum spinning about its long axis at 2.25 rpm (Ω ≈ 0.24 rad/s), within the range real station designs consider comfortable. The game runs in the drum's rotating frame, so the station stands still and the stars wheel past two window bands.

* **Gravity:** centrifugal acceleration Ω²r points outward from the axis. It's about 0.2 g on the rim and fades to zero at the centre. The RCS can climb against it.
* **Floating:** RCS works as everywhere else, but you also feel the centrifugal pull and Coriolis drift (−2Ω×v). A slow fall curves sideways, and grenades arc. Bullets fly straight, as a gameplay simplification.
* **Unsticking:** walking resolves every obstacle except the drum floor itself, so you can't wedge into crate edges. If you push a direction but don't move for a second, a small hop frees you.
* **Getting up:** lie still for a moment on a floor the spin presses you into (on your back, side or front), and you get up onto your feet and start walking. No gas is needed, so an empty tank can't strand you.
* **Landing:** touch the floor feet-down and you switch to normal walking: WASD, mouse look with head pitch, and the RCS shuts off. Jump (Space) to push off the floor straight into flight mode, with the RCS back online; you only land again when coming down onto the floor. Legs absorb landings up to 11 m/s, and a fall from the axis arrives at about 8.5 m/s. Landing on your back or head just bounces you.
* **Layout:** cover stands on the floor in four streets around the drum (low walls, crates, two-storey blocks). The zero-g core has a central hub, spokes, an axial truss, floating low-gravity platforms and crates.
* **Bots:** they walk the floor (jumping when their path climbs) and fly the core, cancelling the spin forces with their jets as far as thrust allows. There is no "up", and nothing gives you momentum for free: every burn, shot, push-off and suit leak changes your trajectory.

### Carousel

A habitat wheel 120 m across and 28 m deep, spinning about its axle at 1.7 rpm (Ω ≈ 0.18 rad/s). The teams spawn on opposite sides of the rim.

* **Gravity:** about 0.2 g on the rim, 0.15 g on the ceiling deck, 0.11 g on the core's decks and zero at the hub. A fall from the hub lands at about 10.8 m/s, just inside what legs absorb. Coriolis drift is gentler than on the Spin Drum, because the wheel spins slower.
* **The rim street (r 46–60 m):** it runs all the way round, so there are two routes between the bays: the amber north street and the teal south street. On each team's side, the south quarter is the north one turned over, so its buildings stand against the other wall.
  * The floor curving up into the ceiling limits any view along the street to about 77 m. Standing on the floor, the ground ahead rises out of sight after about 14 m.
  * Each half of a street has barricades, a two-storey block with a walkable roof, crates, a bulkhead frame with two 6 m doors, and a team-coloured bulkhead just outside each bay.
* **Skylights:** openings in the ceiling deck at the midfields, halfway along each street and above each bay. Their rims glow, and they're the only way between the street and the core. A ladder spoke runs from the hub down through each midfield skylight to the floor.
* **The core (r < 44 m):** a zero-g hub with four spokes, a rail hoop to crawl round, low-g decks facing the axle, fins and drifting crates. Each bay has three exits: both ways along the street, and up through its skylight.
* **Orientation:** the north half is lit amber and the south half teal, on the floor strips, the blocks, the skylight rims and the glyphs on the solid end cap. The other end cap is a window ring onto the wheeling stars.
* **Fairness:** the two teams' halves are a half turn of each other about the axle, not mirror images. A mirrored wheel would spin the other way, so the Coriolis force would push the two teams differently. With a mirrored layout, orange won 9 of 10 Hardpoint bot matches.
* **Hardpoint:** hand-placed zones. One street midfield opens, chosen at random, then one zone on each team's side of the core, then the other midfield.

### The Warren

Close quarters in a 112 × 48 × 48 m hall, with spawn to spawn about 100 m.

* **The block grid:** blocks sit on a 16 m pitch, leaving 6 m lanes on all three axes and a junction every 16 m. At 8 m/s, that's about one and a half stopping distances.
* **Rooms:** the block in the middle is missing, which leaves a 22 m reactor chamber with lanes opening onto it from every face. A hollow team-coloured room stands beside it on each side, with a 4 m door in each of its six faces. Four more missing blocks make atriums with ammo depots.
* **Sightlines:** every lane along x has two 3 m pillars at its junctions, so no lane runs from spawn to spawn. Each spawn bulkhead has five 6 m doors.
* **Orientation:** every hull wall has its own colour: blue and orange at the team ends, an amber deck, a pale ceiling, green at −z and violet at +z. Blocks are coloured by layer (yellow low, grey middle, teal high), and the light belt round each block names its row in the matching wall colour. White strips on the deck and ceiling run along the lanes toward the enemy.

### Dry Dock

Long range: 420 m long, with spawn to spawn about 400 m. There are no walls past the gantry, with the same out-of-bounds rules as the Derelict Yard.

* **The ship frame:** 40 m square ribs every 30 m from x = −150 to 150, joined by corner longerons and a keel. Patches of hull plating alternate with open bays, so the frame is cover in some stretches and a window in others.
* **Inside the frame:** a covered lane past fuel tanks, two decks, the midship machinery and part bulkheads. The part bulkheads close the lower left at ±60 and the upper right at ±120, so the inside lane jogs instead of giving one long sightline.
* **Outside the frame:** open lanes above, below and to each side, where long sightlines are deliberate. Gantry towers, crane arms with hull plates on their hooks, and floating plates and containers act as stepping stones. A dock floor slab below the ship gives you an "up".
* **The ends:** each end of the ship is an engine block with nozzles. Behind it is a staging area, then the spawn dock with team-coloured cover in the bay.

Open `index.html` in a browser. It is a prebuilt bundle (`dist/delta-v.js`), so no server or build is needed. To rebuild after editing `src/`:

```bash
npm install
npm run build      # or: npm run watch / npm run serve (http://localhost:8081)
```

## Multiplayer (peer-to-peer, free)

Open the **Multiplayer** tab in the menu.

* **Host:** set a callsign and click **Host game**. A match starts with your Play settings, and a 5-letter room code appears. Share it.
* **Join:** enter the code and click **Join**. Joiners take over bots, balanced across teams, and bots keep filling the empty slots. If someone leaves, a bot takes their place.

**How it works:**

* The connection is WebRTC data channels through [PeerJS](https://peerjs.com). PeerJS's free public server only introduces the players; the game traffic goes directly between browsers.
* **The host's browser runs the match:** bots, damage, kills, score, pickups and respawns. Pausing on the host keeps the match running for everyone.
* **Each joiner flies their own suit locally,** so movement and the RCS feel instant. They stream their state at 30 Hz and send discrete actions: shots (as origin and velocity), grenades and hammer swings. The host rebuilds those shots and resolves the hits.
* **The host streams snapshots at 20 Hz:** everyone's position, orientation, velocity, health, thrusters and beams. Other players are drawn about 100 ms in the past, interpolated between snapshots.
* **Personal updates** go to each player as events: hitmarkers and damage numbers, incoming damage and direction, knockback, ammo refills, respawns, kills and the match result.

**Connectivity:** same-LAN play connects essentially always. Over the internet it works on most home connections. Some strict networks (some mobile carriers, offices, campuses and shared-address ISPs) block direct peer connections; that would need a relay (TURN) server, which isn't included.

### Hosting it on GitHub Pages (free)

Multiplayer needs the page served from a normal web host. The claude.ai artifact sandbox blocks peer connections, so the artifact link is single-player only.

1. Open the repository on GitHub, then **Settings → Pages**.
2. Under **Build and deployment**, set **Source: Deploy from a branch**. Set **Branch** to this game's branch (or `main` once merged) and **Folder** to `/ (root)`, then save.
3. After a minute the game is live at `https://<user>.github.io/<repo>/delta-v/`, for this repository `https://lidabao8.github.io/Prototyping/delta-v/`.

The bundle in `dist/` is committed, so there is no build step on GitHub.

**Self-hosted signalling (optional):** if the public PeerJS server is ever down, or for an offline LAN, run your own PeerServer (`npx peerjs --port 9000`) and open the game with `?peer=<host>:9000` appended to the URL. Everyone in the room must use the same `?peer=` value.

## Flight model

* **The suit has 24 RCS nozzles**: four thruster quads with six nozzles each, at the corners of the backpack. Every nozzle applies its force at its own position. Net force and torque are summed as $\vec a = \tfrac{1}{m}\sum \vec F_i$ and $\vec\tau = \sum \vec r_i \times \vec F_i$.
* **Rotation uses Euler's equations** with a non-symmetric inertia tensor: $\dot{\vec\omega} = I^{-1}(\vec\tau - \vec\omega \times I\vec\omega)$. Tumbling about the intermediate axis is possible.
* **Nozzles are on/off.** Player keys fire them at full thrust. The flight computer's assists drive them with pulse-width modulation.
* **Each quad has its own pressure reserve.** A fresh burst runs at 2× nominal thrust and tapers to 1× while held: it's down to about 1.15× after 1 s, and recovers about 70% within half a second of letting go. Drain and refill run at the same rate, which is the tightest setting where pulsing at any duty cycle *d* averages *d*(2 − *d*) ≤ 1, so spamming a key can at best match holding it. Each quad's pressure shows beside it in the suit schematic.
* **EVA thruster strength** is a match setting (Play tab, 50–300%). It scales every suit's jets, bots included. In multiplayer the host's value applies.
* **Fuel is cold-gas N₂** (10 kg, $v_e$ = 700 m/s). The HUD shows Δv in m/s from the rocket equation, $\Delta v = v_e\ln\frac{m_0}{m_f}$. The gas starts refilling 0.6 s after the jets go quiet: about 1.1 kg/s in free flight, 2.2 kg/s while anchored. Infinite gas is a menu option.
* **Damage matters.** Hits near a thruster quad can destroy it. After that, translating also produces torque, and the assist burns extra gas fighting the spin. Suit breaches vent gas, which pushes and spins you, and drains O₂.
* **Mass matters.** Weapons and gas count towards your mass. Holding a cargo pod and thrusting pushes the combined 300+ kg.
* **The mouse turns your body directly.** The view and gun are fixed to the body. Spin from recoil, hits or lost thrusters still moves your view, until an assist (or you) counters it.

### Mag boots, auto-stop and holding on

* **Mag boots** (Settings, on by default): touch any surface feet-first, on any map, and the boots lock on. You walk it like a floor (WASD, mouse look with head pitch), with the RCS off. Walking into a wall tips you onto it, so inside corners carry you up walls and onto ceilings. Space jumps off into flight. The Spin Drum floor works the same way. At an edge the boots keep hold of the lip while your body leans out up to 0.6 m past it, so you can look and shoot straight down a 90° drop. Keep walking outward for about a second to step off. When the boots lock on, or you step onto a wall, the view eases round to the new 'up' with a small knee-dip instead of snapping.
* **RCS auto-stop** is the third assist mode (cycle with T, or pick it under Play → Flight computer): whenever no movement key is held, the jets bring you to a stop relative to the map. Holding the brake still matches a locked target.
* **Holding on:**
  * Your hand visibly reaches out and grips the surface (bots' arms too), and the gun goes one-handed.
  * Crawling is view-relative: W/S move "forward" along the surface as you see it. Looking straight at a wall, W crawls up it.
  * You can aim down sights while holding on.

### Assist modes (cycle with T)

| Mode | Behaviour |
| --- | --- |
| Manual / Newtonian | No automatic damping. Roll keys fire the roll jets directly, and any spin stays until you counter it with X. The brake key is disabled. |
| Rate damp (default) | Rotation is damped when you stop steering. Linear drift remains. |
| Auto-stop | Rate damp, plus: whenever no movement key is held, the jets stop you relative to the map. |

## Combat

* **Recoil is propulsion.** The ejected momentum pushes you back at the muzzle, which sits off your centre of mass, so it also spins you. A 10 g rifle round at 300 m/s gives a 125 kg soldier about 0.025 m/s. A full magazine gives about 0.7 m/s.
* **Loadout:** pick a primary and a secondary in the menu (or from the pause menu, for your next deploy). Weapon mass counts towards your suit's mass.
  * **KR-7 kinetic rifle:** rounds travel in straight lines until they hit something.
  * **FL-12 flechette:** 10 pellets × 13 damage, with a tight enough pattern (aimed) to still land most pellets at medium range. Heavy kick and recoil (about 1 m/s per shot), so it doubles as an escape burn.
  * **RG-1 railgun:** one slug per reload (12 spare), leaving the rails at 1500 m/s. Any hit kills (180 damage, so even a leg hit is lethal).
    * **Charging:** hold the trigger to charge for 1.5 s, and it fires itself at full charge. Let go early and the charge bleeds off. The charge shows on the gun itself, not the HUD: a row of ten LEDs set into the base of the sight, just under the glass, lights left to right (white near full), and the rail coils glow brighter as it builds. A dim pip means it's loaded and ready to charge. The sight has a small cross reticle. The gun only hums slightly while charging.
    * **Kick:** about 3 m/s of push-back on your suit. The stock is braced on the shoulder, so the shove goes almost through your centre of mass: it moves you but barely spins you, with only a small view kick. Holding on or standing on mag boots, your arm and legs brace it: you stay put and keep your grip, as with every gun's recoil. Hits from enemies can still knock you off a handhold.
    * **Trail:** the slug leaves an ionised trail that hangs in the air for a moment.
  * **GJ-3 gyrojet:** a tri-barrel rocket carbine with a drum magazine. Nearly recoilless. The rounds launch slowly and accelerate, have a generous 0.3 m hit radius (30 reserve rockets) and a small splash.
  * **RR-90 recoilless:** a single 80-damage HE slug (30 rpm, 10 spare) with no recoil and no guidance. It's slow (150 m/s), so lead your target. The slug is big: it hits anything within 0.4 m of its path, and its tracer is thick.
    * Its proximity fuse arms 8 m out and bursts at the closest approach within 2.5 m of an enemy.
    * The 4.5 m, 55-damage blast falls off with distance squared: a 2 m near-miss does about 17.
    * The backblast shoves (and hurts enemies) up to 7 m behind you.
    * Fully aimed, it switches to a full-screen scope.
  * **LM-2 maser:** a steady continuous beam (gunmetal body, yellow accents), 80 damage per second while held. No recoil, no ammo; it overheats after about 2 s of fire and vents.
* **Grenades:** you carry 3, and one comes back every 15 s (an arc fills round the next empty slot on the HUD). They're thrown at 18 m/s with a proximity fuse: after arming for 0.45 s, they burst as soon as an enemy is within 2.8 m. The 3.5 s fuse is the backstop. They fly straight, bounce elastically off walls, and leave the hand partway through a throw animation.
* **Momentum hammer (V):** sends the target tumbling.
* **Hip-fire vs aiming:** hip-fire spreads several times wider than aiming down the sights. Every gun has a working sight (holographic sights on the rifle, flechette and maser; scopes on the gyrojet and recoilless), aligned to the screen centre when you aim, with its own magnification. Bots aim down the sights once they've settled on a target at range.
* **Tracers:** every round leaves the actual barrel (your viewmodel's muzzle, or a bot's gun) and converges on the crosshair point, drawn as a glowing streak.
* **Lead indicator:** rounds inherit your velocity, so the red diamond is computed from relative velocity $\vec v_{rel} = \vec v_{target} - \vec v_{you}$. For gyrojet rounds it also accounts for their acceleration.
* **Wall and pod impacts:** hitting a wall above 12 m/s does 9 damage per m/s over that (boots-first landings: 9 per m/s over 11). Visor cracks and other hit effects clear when you respawn. A hard hit cracks your visor, flashes the screen red, shakes the camera, throws sparks, and may breach the suit. Kills caused this way are credited to whoever knocked you into it.

### Balance

* Suits have 125 integrity, and regenerate 16/s after 5 s without damage.
* All maps have extra cover to break up the long spawn-to-spawn sightlines. The Spin Drum also has half-buried crates on the curved floor between its streets, and floating crates and plates between the core and the floor.
* Bots' aim error grows with range (about 2× at 45 m, 3× at 90 m), so long-range trades are survivable and close fights stay deadly.
* In 150 s Hard bot matches, the average life rose from 19 s to 28 s on Hangar, 18 s to 32 s on the Spin Drum, and 42 s to 53 s on the Derelict Yard.
* On the newer maps in 240–300 s Hard bot matches:

  | Map | Median kill distance | 90th percentile | Average life |
  | --- | --- | --- | --- |
  | The Warren | 33–42 m | 53–63 m | 21–27 s |
  | Carousel | 31–50 m | 56–70 m | 50–85 s |
  | Dry Dock | 110–127 m | 150–200 m | 55–80 s |

  For comparison, the Spin Drum's median is about 80 m.

### Spawn shields and ammo depots

* **Spawn shields:** each team's spawn bay is closed off by a hex force field in the team colour.
  * Enemy rounds, beams and grenades stop at it.
  * Nobody inside their own bay can be damaged by the enemy.
  * Intruders are shoved back out and burned.
  * Bots route around enemy bays and don't waste fire on shielded targets.
* **Ammo depots:** glowing canisters at symmetric spots on each map. Touch one to refill reserves and grenades. It recharges for 20 s. Bots running low go and resupply.

### Physics toggles (menu)

Each kind of unintended thrust can be switched off on its own:

* **Recoil thrust:** shots, throws and hammer swings push and spin you.
* **Suit breaches:** venting leaks push you and drain O₂.
* **Hit & blast knockback:** bullets, explosions and the hammer push and spin you, and wall friction adds spin.
* **Thruster damage:** destroyed quads cause coupled spin.

There are also options for infinite gas and enemy outlines.

## Graphics

**Quality presets:** Low, Medium (default), High and Ultra, plus individual tiers and sliders:

* Render scale (50–150%).
* Sun shadows (Off / Low / High / Ultra), which follow you so they stay crisp on the big map.
* Anti-aliasing (Off / 2× / 4× / 8× MSAA).
* Bloom intensity (0–150%).
* Reflection strength (0–150%).
* Particle density (20–100%).
* Exposure.
* Dynamic resolution (on by default): drops the render scale in steps while frames run slow, and climbs back when there's headroom.

**Performance:** bot path planning shares a team-wide line-of-sight cache, reuses its search buffers, is limited to two plans per frame, and caps raycasts per frame. The cap counts sight-line rays (240 a frame), not nodes. Each node checks every known enemy, so a single search could previously cast nearly 1,000 rays. This cut the average search from 0.7–2.2 ms to 0.3–0.7 ms and the slowest from about 31 ms to 15 ms. Bots' thinking is staggered. This removed the 150–280 ms hitches that caused stutter. Particle uploads only send live particles.

**Models and textures:**

* Soldiers, guns, pods and the stations are detailed models built from rounded parts, merged per material so they stay cheap to draw.
* Hull and container textures have generated normal maps.
* The hangar has pipe runs, wall lamps, vents, beacons and spawn consoles. The yard has antennas, a dish, lit windows and navigation lights.

**Animations:** first-person and third-person animations for:

* recoil;
* the support hand moves on a damped spring toward each reload pose, so it never teleports between phases, and shell-by-shell loading keeps the gun tipped steadily from round to round;
* rifle magazine reloads: the gun tips its mag well toward you, and the hand thumbs the release and pulls the empty mag, which floats off in zero-g. A fresh mag comes from the belt pouch, turned into line under the well, pushed up and slapped home. Empty reloads end with a charging-handle rack. Each step has its own click, clack and rack sound;
* gyrojet reloads one rocket at a time: the hand brings a rocket cartridge (steel body, glowing tip) from the belt to the loading port, pushes it in, and the drum indexes one chamber. Firing interrupts the reload once a round is loaded;
* shell-by-shell flechette reloads: the gun lifts and rolls its loading port toward you, with a visible shell in the hand;
* the flechette pump after each shot;
* recoilless breech loading: the tube swings off the shoulder and across your view, so you can see the breech. The cap opens, the spent casing slides out and drifts away, a fresh round from the belt is lined up behind the breech and pushed home, and the tube swings back;
* maser venting when overheated: the emitter eases into a tilted pose, the cell slides out and steam escapes at a steady rate, then it eases back once cool;
* grenade wind-up and throw;
* hammer strikes;
* weapon swaps;
* view sway from mouse movement and RCS thrust.

## Interface

**Main menu:** four tabs.

* **Play:** map cards; segmented controls for difficulty, team size and score limit; flight-computer cards.
* **Loadout:** primary and secondary slots, plus weapon cards with stat bars.
* **Settings:** player, graphics and physics.
* **Controls:** keybinds.

A sticky footer shows a match summary and the Deploy button (Enter also deploys). When you deploy onto a different map, the button shows LOADING and the map's name while the map builds, which takes up to a second.

**In-game HUD:** clipped-corner glass plates and Orbitron numerals.

* A team score header with a timer.
* A vitals cluster: Δv ring gauge, segmented health, O₂, and a suit / RCS schematic. The schematic shows the suit silhouette, each quad's health, all six nozzles per quad lighting with throttle, venting breaches, and quad-integrity and RCS percentages.
* A weapon cluster with ammo pips and grenade icons.
* Kill-feed chips and banner messages. The opening banner names the mode and the map.
* A quick-controls card for the first match of a session, showing your current bindings. It fades out after 12 s.
* A redesigned death screen.

**Thruster plumes:** each nozzle's cold-gas jet is a soft, widening plume. It's brightest at the throat and fades along its length and toward its edges, with a gentle shimmer and a smooth flutter, plus faint gas puffs. They're no longer solid cones.

**Sights:** the light guns (rifle, flechette, maser) use frameless reflex sights: a bare pane of faintly tinted glass with polished edges. It stands in a slotted foot with set screws, on a riser and a rail clamp (jaws over the rail, cross-bolt and thumb nut). The emitter in the foot projects the reticle onto the glass. The gyrojet has a framed holographic sight, and the recoilless a scope with a full-screen optic.

**Match end:** a slow-motion outro with a VICTORY / DEFEAT banner, then a results screen whose rows animate in.

**Grenades:** a detailed model with a ribbed body, team band, fuse head, spoon, pin ring, and a fuse lamp that blinks faster as it runs down.

## HUD

The HUD shows:

* Prograde and retrograde markers with your speed.
* Enemies have a thin, semi-transparent red outline. The lead marker is a small magenta diamond with a dark edge, so it never blends into the outline; it shows even when it nearly overlaps the target.
* Rotation-rate arcs around the reticle for yaw, pitch and roll.
* Range, relative velocity and closing speed to whatever is under the crosshair.
* Hitmarkers that pop and fade: white for body hits, yellow for headshots, red with a ring for kills. Optional floating damage numbers stack rapid hits.
* Hit sounds are synthesized, percussive and dark rather than musical:
  * Hit: a sharp high-passed click, a mid "tock" and a short low thump for depth, rate-limited for beams.
  * Headshot: adds a crisper second transient and a brief inharmonic metal tick.
  * Kill: a sub drop, a hard click, a muted metallic clank and a low filtered power-fifth stab. Headshot kills add a sharp crack.
* A `COLLISION x.x s` time-to-impact warning.
* Δv, N₂, HP and O₂ readouts, and a suit diagram showing quad health, nozzle activity and leaks.
* An optional reference grid (H). It also fades in automatically when you tumble.

## Controls

Every action can be rebound in the menu under **Controls & keybinds**. Click a binding, then press a key, click a mouse button (left, middle, right, or side buttons) or scroll the wheel. Backspace clears a binding and Esc cancels. Binding a key that's already in use swaps the two actions. Only mouse movement (turning) and Esc (pause) are fixed.

| Default | Action |
| --- | --- |
| Mouse | Turn your body |
| LMB / RMB | Fire / aim down sights (hold) |
| W/S, A/D | Translate forward/back, left/right (body frame) |
| Space / Left Shift | Translate up / down (also crawl along a held surface) |
| Q / E | Roll |
| C | Match velocity (brake) |
| X | Kill rotation |
| F | Grab or release the nearest surface or pod |
| 1 / 2, wheel | Primary / secondary, next / previous weapon |
| R / G / V | Reload / grenade / hammer |
| T / L / H | Assist mode / lock velocity reference / reference grid |
| Tab | Scoreboard |

These newer actions start **unbound**:

* **Push off:** hold while holding on, release to launch towards your aim at up to 7 m/s.
* **Aim down sights (toggle).**
* **Last used weapon.**
* **Full stop:** brake and kill rotation together.

## Bots

Bots fly the same suit through the same thruster allocation, with the same gas budget, head cone and limited body-turn rate. Nothing about their movement is scripted.

* **Hardpoint:** bots play the objective.
  * With no target in sight they go to the zone and take covered, holdable spots inside it, spread out from their teammates. They stay there instead of wandering, and only chase sightings that are near the zone.
  * In a fight, positions in or near the zone are strongly preferred (anchors hug it, rushers range a little further). A spot inside the zone is worth taking even without a shot.
  * Far from the zone and with no enemy within 14 m, they keep pushing toward it and shoot on the way.
  * When the zone moves, everyone re-plans. In the last 10 s, rushers and flankers head to the next zone early.
  * In bot-only test matches the zone is held about two-thirds of the time, with even scores (e.g. 62–56 after 3 minutes in the hangar).
* **Roles:** anchors, rushers and flankers are dealt from one sequence for both teams, and the human holds the first slot on blue. Previously, blue's bots were anchor-heavy and orange's were rusher-heavy, which favoured orange in Hardpoint.
* **Perception:** a view cone with line-of-sight checks. They also notice bright thruster plumes, hear gunfire and explosions with position error, share callouts with their team, and turn towards whoever damaged them.
* **Aim:** they lead with relative velocity, using a lagging and noisy velocity estimate, so targets that accelerate are harder for them to hit. They have a reaction delay before they start tracking a new target. Their aim error starts out large and settles over time, and grows while they are spinning. They turn their aim at a limited rate, fire in bursts at long range, and won't shoot through teammates.
* **Tactics:**
  * They pick combat positions with line of sight at the preferred range for their weapon, favouring spots on a surface, which give stable aim, free push-offs and faster gas refill. They hold a good surface spot while it still sees their target instead of re-planning away from it.
  * They arrive on surfaces either feet-first on mag boots (swinging their feet round on the way in, then walking and strafing on the surface) or with their hands. Holding on, they crawl hand over hand to nearby waypoints along the same surface and shuffle sideways mid-fight.
  * They penalise spots that several known enemies can see, spread out from teammates, and flankers take angles away from the team's line of fire.
  * Hurt bots retreat to cover that no known enemy can see.
  * Bots hunt the last known position from a flanking angle while pre-aiming it.
  * Grenades: they throw at anchored or slow targets (up to 55 m), at enemies bunched together, when they're losing a duel, and at enemies who just ducked behind cover. They lead the throw and never throw near teammates.
  * They swap to the flechette up close instead of reloading, and use the gyrojet on slow or anchored targets.
* **Movement:**
  * Paths come from A* over a 3D navigation graph of free-space and surface nodes, smoothed by string-pulling.
  * They fly a braking-distance velocity profile and coast inside a deadband to save gas. With an empty tank they coast until the compressor has put about 0.8 kg back. They no longer spend each drop as it arrives, which kept resetting the refill delay and left them crawling.
  * They arrive at handholds at about 2.5 m/s and let their arms absorb it, push off walls when they can, dodge sideways when someone aims at them, avoid predicted collisions, and go anchor to refill when their gas runs low.
* **Loadouts:** each respawn, a bot picks two weapons weighted by:
  * the map (more flechettes in the hangar; gyrojets and recoilless rifles in open space);
  * the match settings (team size, difficulty);
  * its role;
  * which weapons are earning kills this match.

  In a fight it switches to whichever carried weapon suits the range, target speed and ammo, manages maser heat, and won't fire the recoilless with a teammate behind it.
* **3D flight:** bots favour attack positions above or below the target's own body plane, bias their jinks along that axis, and roll: they plant their feet on surfaces they're holding, and re-orient every few seconds in flight.
* **Difficulty:** Easy, Normal, Hard and Elite change reaction time, aim settling, error floor, tracking rate, velocity-estimate noise, field of view and aggressiveness.
