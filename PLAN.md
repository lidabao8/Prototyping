# The Long Burn (working title)

## Context

A sandbox factory builder. It starts in the present day, a nearby supernova is coming, and you build industry across the solar system until you can push the Sun out of the way. **How you do it is up to you.** The technology is achievable in principle; only the scale is absurd.

**Direction from your feedback**
- A factory builder, not a civilization manager: no politics, factions, morale, population or story choices. The player simply has full control, and the game never comments on it.
- Build anywhere. No building slots and no list of sites to pick from.
- Open-ended. No eras or required order, and several working ways to move the Sun.
- Heavy inspiration from Dyson Sphere Program, Factorio and Satisfactory, but less intricate. Belts are in, in a simplified form.
- Long-distance logistics matter: trains, rockets, elevators, mass drivers and similar.
- Earth is a short starting point, not the focus.

**Assumptions, since you didn't say otherwise:** a browser game in plain JavaScript like `breachline`, roughly 4-6 hours to a first success, and a first version that is playable from start to finish before it is deepened.

---

## 1. How it plays

1. **Place buildings freely** on a planet, moon or asteroid, or in open space.
2. **Connect them with belts** to turn ore into parts and parts into machines.
3. **Link factories** through stations: trains, elevators, mass drivers and so on.
4. **Find the bottleneck,** then expand, redesign or move somewhere better.
5. **Copy what works** with blueprints, and later with machines that build copies for you.
6. **Assemble a star engine** from parts, switch it on, and watch the Sun move.

### What it borrows, and what it simplifies

| From | Kept | Made simpler |
|---|---|---|
| **Factorio** | Belts, production ratios, research fed by manufactured goods, trains, blueprints, construction drones, spreading out to new deposits | No inserters, belt lanes, signals or enemies |
| **Dyson Sphere Program** | Round worlds you can turn and look at from any side, many worlds, logistics stations, solar swarm, power receivers, scaling to a whole star | No walking character and no hand-crafting |
| **Satisfactory** | Direct machine-to-machine belts, alternate recipes, overclocking, big visible landmarks | Building on one flat grid laid over the ball, no building upward |

### The core factory
- **Belts** are drawn from one machine's output to another's input.
- **Splitting and merging are automatic:** join two belts to merge, branch one to split evenly. A single click sets a priority side.
- **Belts can cross freely,** and there are three speeds.
- **Pipes** work the same way for liquids and gases, with no pressure simulation.
- **Ratios matter.** Each machine shows its rate, and the build cursor shows how many of the next machine it can feed.
- **Alternate recipes** suit different worlds, such as making metal with carbon or with electricity.
- **Overclocking** gives more output for disproportionately more power and heat.
- **Power** reaches everything within range of a pylon.
- **Recipes stay short:** at most three inputs each, and usually no more than five steps from ore to product.

### Stations: the bridge to big logistics
- A **station** stores goods, and each item is set to *supply*, *request* or *store*.
- Drones move goods between nearby stations. Trains, elevators, rockets and mass drivers connect distant ones.
- Later, belts carry goods inside a compact block while stations link the blocks. The player's attention moves from single machines to whole factories.
- The only limits on building are space, terrain, power, heat and materials.

### Worlds
Each world is an open map with visible deposits, and you can land anywhere.

| World | Why go there |
|---|---|
| Earth | Starting area with everything in modest amounts. Expensive to launch from |
| Moon | Low gravity, no air, metals, polar ice. Ideal for mass drivers |
| Mercury | Enormous sunlight and metal. Heat is the problem. Best source for a swarm |
| Mars and its moons | Carbon, water and room to spread out |
| Ceres and other asteroids | Water, nitrogen, rich metal, almost no gravity |
| Jupiter | Hydrogen and helium scooped from the atmosphere |
| Open space | Shipyards, collectors, swarm and engines |
| The Sun | Unlimited plasma and power, if you can handle it |

None is compulsory. A Mercury rush, a Moon-heavy build and an asteroid economy should all work.

---

## 2. Logistics

Belts handle short distances. For anything longer, draw a line between two stations and the vehicles run themselves.

| Type | Use | Trade-off |
|---|---|---|
| Belt or pipe | Within a factory | Instant to understand, limited speed |
| Drone | Between nearby stations | No layout needed, low volume, uses power |
| Train | Across a world's surface | Cheap and high volume. Track is drawn freely |
| Reusable rocket | Surface to space | Works anywhere, burns propellant, low volume |
| Mass driver | Airless world to space | Huge volume, heavy power use, needs a catcher |
| Space elevator | Surface to high orbit | Cheap both ways, costly to build. Existing fibres suffice on the Moon; Earth needs flawless nanotube or graphene cable |
| Tug | Between orbits and worlds | Slow, efficient, flexible |
| Cycler | Between planets | Large, steady capacity on a repeating path |
| Power beam | Swarm to anywhere | Sends energy, not goods |
| Plasma stream | Sun to engine | Solar matter guided by magnetic fields |

- Throughput is limited by capacity, available cargo and power.
- Goods spread by demand, with an optional priority per link.
- Moving dots show real flow, and a full link visibly glows.

---

## 3. Materials and machines

**Materials (about 16)**
- **Raw:** ore, ice, carbon, rare elements, plasma
- **Processed:** metal, silicon, propellant, hydrogen, helium
- **Made:** electronics, machine parts, composites, superconductors, mirror foil, fusion cores

**Machines**
- **Extract:** mine, ice drill, gas scoop, solar plasma intake
- **Process:** smelter, refinery, electrolyser, separator
- **Make:** fabricator, chip fab, composite mill, foil mill, assembly yard
- **Power:** solar, fission, fusion, swarm receiver
- **Support:** belt, pipe, station, storage, pylon, radiator, lab, replicator

**Two physical limits do the balancing**
- **Power:** when short, machines slow down in proportion.
- **Heat:** on airless worlds, heat only leaves through radiators. An overheated area slows down.

Nothing attacks you. Machines do not randomly explode.

### Scaling up to a star
Placing every building by hand cannot reach stellar scale, so the tools grow with you:
1. **Copy, paste and blueprints** from early on, belts included. Construction drones build them.
2. **Upgraded machines,** each version about 10 times the output.
3. **Replicator:** give it a blueprint and an area, and it fills the area as materials allow. This reflects real proposals for self-copying lunar factories.
4. **Swarm launchers:** build collectors in bulk. Coverage is shown on a logarithmic scale.

---

## 4. Technology

A web, not a ladder. Labs consume manufactured goods, and any technology can be researched once one of its neighbours is known.

| Branch | Leads to |
|---|---|
| **Launch** | Orbital refuelling, mass drivers, tethers, elevators |
| **Power** | Advanced fission, D-T fusion, D-He3 fusion, helium fusion |
| **Materials** | Superconductors, ultrathin foil, long nanotube cable, hot radiators |
| **Automation** | Better drones, blueprints, replicators |
| **Solar** | Collectors, statites (mirrors held up by light), power beaming, dense swarms |
| **Stellar** | Plasma lifting, separation, magnetic nozzles, high-speed jets |

Most problems have two or more solutions. For example, launch costs can be beaten by better rockets, an elevator, a mass driver, or by leaving Earth altogether.

Each technology carries a short note: *exists today*, *plausible* or *extreme*.

---

## 5. Moving the Sun

There is no single "win" building. **You assemble an engine from parts and the simulation calculates the push.** Designs can be combined, and you can build as many as you like.

| Approach | How it works | Strength at full scale | Character |
|---|---|---|---|
| **Giant mirror** (Shkadov) | Reflects sunlight so it leaves unevenly | 3×10⁻¹³ m/s² | Simple, no fuel. Far too weak for the standard deadline, but a great first nudge |
| **Polar jet** | Swarm heats one solar pole; magnetic nozzles aim the plasma | Up to about 3×10⁻¹⁰ m/s² | No fusion required. Needs nearly the whole swarm |
| **Twin-jet fusion engine** (Caplan) | Lifts plasma, burns its helium, fires one jet away and one at the Sun | About 6×10⁻¹⁰ m/s², upgradable | Strongest baseline, most complex |
| **Star tug** (Svoronos) | One-jet engine that pulls the Sun along | Set by your design | Needs a huge engine but wastes less thrust. Details need checking before it is built |

**Parts:** mirrors, plasma intakes, separators, reactors, accelerators, magnetic nozzles, radiators.

**Choices that matter**
- **Exhaust speed or mass flow:** push rises in line with exhaust speed, but power rises with its square.
- **Power source:** swarm light is simple but capped by the Sun's output; fusion goes beyond it.
- **Heat:** big engines need vast radiators.
- **Direction:** engines sit where you put them. Jets must avoid the planets, so the Sun's poles are best.
- **Side:** a mirror pulls the Sun *toward* itself, while a twin-jet engine pushes it *away*. A live arrow shows the total, so cancelling yourself out is obvious.

```
thrust       = sum of all engines, as vectors
jet thrust   = massFlow × exhaustSpeed
jet power    = ½ × massFlow × exhaustSpeed²
mirror       = up to sunlight / (2 × light speed)
acceleration = thrust / sunMass
```
Lifting plasma is charged separately, at about 1.9×10¹¹ J/kg. Physics uses real values; factory goods use game units, converted at the engine.

---

## 6. Time and the supernova

Real physics creates a problem: the push needs up to 2 million years, while factories are built in centuries. The game uses two speeds.

| | **Build time** | **Burn time** |
|---|---|---|
| Speed | About 1 month per second, with pause, 2× and 4× | Thousands of years per second |
| Available | Always | When any engine is running |
| Factory | Full simulation | Runs at its steady rate; no construction |
| Used for | Building and experimenting | Moving the Sun |

- **There is no rush while building.** Even 2,000 years of construction is a rounding error against 2 million, so you can tinker freely.
- **Burning spends the real clock.** Burn now with a weak engine, or build a better one first?
- **Stop burning whenever you like** to upgrade, then resume.
- **Engines and swarms wear out.** Burn time needs a factory that can supply replacements forever. If supply falls short, thrust drops to what you can sustain, and the game shows why.

The factory must become *self-sustaining*, not just large. That is the final factory puzzle.

### The threat
- A close pair of white dwarfs is spiralling together and will explode in 2 million years.
- They are dim, so nobody had noticed. Their shrinking orbit makes the date predictable.
- If nothing changes, the blast happens **4 parsecs (13 light-years)** away.

| Final distance | Result |
|---|---|
| Under 8 pc | Earth sterilised |
| 8-20 pc | Severe damage |
| 20-50 pc | Safe, with some effects. **Success** |
| Over 50 pc | Untouched. **Perfect** |

At full burn for the whole 2 million years, the baseline fusion engine reaches about 43 pc and the strongest polar jet about 24 pc. A perfect result needs an upgraded or combined design. The 20 and 50 pc lines follow research; the others are game choices.

You can keep playing after the supernova.

### Sandbox settings
- Deadline, blast distance and direction, resource richness, starting technology.
- **Endless:** no supernova. Just see how far you can take the Sun.
- **Slow light:** a 100-million-year deadline, long enough for mirrors alone to work.
- **Creative:** everything unlocked and free.

---

## 7. A possible run

This is an example, not a script.

1. **First 20 minutes:** a small Earth factory builds rockets.
2. **Moon:** mines and smelters, then a mass driver throwing metal into space.
3. **Spread out:** ice from Ceres, or straight to Mercury for power.
4. **Snowball:** Mercury replicators turn rock into collectors, which power more replicators.
5. **First nudge:** a small mirror. The displacement counter moves off zero.
6. **Star engine:** intakes over the Sun's pole, with fusion reactors and radiators stretching for thousands of kilometres.
7. **Burn, upgrade, burn again,** until the sky lights up.

Optional milestones suggest ideas ("throw something off the Moon", "move the Sun 1 metre"). They never block progress.

---

## 8. Look and controls

- **One continuous zoom:** factory floor → world → solar system → Sun → nearby stars. No separate menus for each world.
- **Factory controls:** drag to place rows, rotate, copy, paste, undo, free demolition with full refund.
- **Belt drawing:** drag from machine to machine, and the path routes itself around obstacles.
- **Overlays:** power, heat, station range, traffic, shortages.
- **Click any slow machine** to see exactly why, with a jump to the cause.
- **Production graphs** for every material.
- **Sun counter:** total distance moved, from metres to parsecs.
- **Style:** real 3D worlds and machines, lit by one warm Sun, under a dark, clean and technical interface. Section 14 has the details. Sound is synthesised as in `breachline`.

---

## 9. Technical plan

The game lives at the root of this repository, structured like `breachline` (copy in `reference/breachline/`): ordered script tags and `'use strict'`. Three.js, kept in `js/lib/`, does the 3D drawing. There is no build step.

| File | Purpose |
|---|---|
| `index.html`, `style.css` | Page and interface styling |
| `js/util.js` | Helpers, partly copied from `reference/breachline/js/util.js`, plus seeded random and number formatting |
| `js/data.js` | All materials, recipes, machines, links, technologies, worlds |
| `js/world.js` | Maps, deposits, free placement, chunked storage |
| `js/belts.js` | Belts and pipes: routing, automatic split and merge, item movement |
| `js/network.js` | Power and heat networks |
| `js/transport.js` | Stations, drones, trains, rockets, drivers, elevators, streams |
| `js/sim.js` | Fixed 10-per-second tick. No page access |
| `js/engine.js` | Star engine parts, thrust, Sun's path |
| `js/burn.js` | Steady-state calculation and burn time |
| `js/blueprint.js` | Copy, paste, replicators |
| `js/grid.js` | The building grid on a ball |
| `js/gfx/*.js`, `js/view.js`, `js/space.js` | 3D drawing, the camera on a world, the view of the whole system |
| `js/ui.js`, `js/sfx.js` | Panels, sound |
| `js/save.js`, `js/main.js` | Versioned saves, startup, input |
| `test/*.js` | Node tests |

`.claude/launch.json` already serves the game with `python3 -m http.server` on port 8461.

**Key decisions**
- **Tick order:** power → extraction and production → belts → stations and transport → construction → research → heat → engine.
- **Belts:** treat each unbranched stretch as one line of items and store the gaps between them, so a long belt costs little more than a short one. Draw individual items only when zoomed in.
- **Speed:** recalculate networks only when something is built or removed. Combine identical replicated blocks into one calculation, so thousands of copies stay cheap.
- **Target:** 5,000 machines and 20,000 belt tiles at 60 frames per second.
- **Saves:** automatic every 30 seconds in the browser, with export and import. Nothing progresses while closed.

---

## 10. Build order

1. **Factory feel:** one Moon map with free placement, belts, power, about eight recipes, a lab, stations and trains. *This is the fun test. If building here isn't satisfying, fix it before going further.*
2. **Leaving the surface:** Earth start, space layer, rockets, mass driver, elevator, continuous zoom, saves.
3. **Whole game, simple version:** Mercury, asteroids, swarm, Sun, mirror, polar jet, fusion engine, burn time, supernova. *Finishable from start to end.*
4. **Scale tools:** blueprints, replicators, upgraded machines, heat, full technology web.
5. **More freedom:** Mars, Jupiter, cyclers, star tug, sandbox settings.
6. **Polish:** balance, ignition and supernova scenes, sound, overlays, light tutorial hints.
7. **Round worlds in 3D:** the grid on a ball, models for everything, ground, sky and light, a camera that goes anywhere.

**Not included:** combat, population, politics, multiplayer, mobile layout.

---

## 11. Verification

**Automated**
- Baseline fusion engine moves the Sun 9.7 pc in 1 million years and 39 pc in 2 million, within 2%.
- Opposing engines cancel, and combined engines add correctly.
- No material is created or lost on belts, in stations or on long-distance links.
- Belts split evenly, respect priority, reach their rated speed and back up correctly when blocked.
- Combined replicated blocks match the same buildings simulated individually.
- Burn time gives the same thrust as long build time at steady state.
- Saving and loading changes nothing.
- An empty stockpile can always recover, so no run gets stuck.
- Scripted runs succeed by at least two routes: polar jet and fusion engine.

**In the browser**
- Play each stage, using a debug mode to reach later ones.
- Place, copy, undo and demolish across every world.
- Check for console errors, and that every stalled machine explains itself.
- Test 5,000 machines and 20,000 belt tiles at 1280×720 and 1920×1080.

---

## 12. Main risks

| Risk | Response |
|---|---|
| Building a line takes too much work | Automatic splitting, free crossing, self-routing paths, short recipes |
| Stations make belts pointless | Drones have low volume and use power, so belts stay best inside a block |
| Late game turns into numbers | Engines are physically assembled, with real heat and flow problems |
| Everyone ends up with the same build | Test at least two full routes and rebalance whichever dominates |
| Too large a project | Prove the factory feel first, then a simple complete game |

---

## 13. Science notes

**Where the game bends reality:** the white dwarf pair is invented, growth is faster than likely, machines are very efficient, and industry lasts 2 million years. There is no faster-than-light travel, antigravity, exotic matter or force field.

- **Wikipedia's figure for the fusion engine is wrong for this purpose.** It lists 10¹² kg/s, which would need exhaust faster than light. The game uses 10¹⁵ kg/s at 0.4% of light speed, from Kurzgesagt's notes on the paper.
- **The planets come along.** The push is about 10,000 times weaker than the Sun's hold on Neptune.
- **A full swarm is affordable.** At 1 kg/m² and 0.4 AU it needs about 14% of Mercury.
- **Lifting enough plasma** takes about half the Sun's output, assuming perfect efficiency.
- **Polar jet strength** is my own estimate, assuming 500 km/s exhaust and all of the Sun's output.

**Sources**
- [Caplan, Stellar engines (2019)](https://www.sciencedirect.com/science/article/abs/pii/S0094576519312457) (full paper was blocked; figures come from the next link)
- [Kurzgesagt stellar engine sources](https://sites.google.com/view/sources-stellar-engines)
- [Centauri Dreams: The Caplan Thruster](https://www.centauri-dreams.org/2026/04/30/moving-a-civilization-the-caplan-thruster/)
- [Wikipedia: Stellar engine](https://en.wikipedia.org/wiki/Stellar_engine), [Star lifting](https://en.wikipedia.org/wiki/Star_lifting)
- [Thomas & Yelland 2023, supernova effects](https://arxiv.org/abs/2301.05757v2) (abstract only)
- [A real double white dwarf, 49 pc away](https://arxiv.org/pdf/2504.04522)
- [Spaceline lunar elevator](https://arxiv.org/pdf/1908.09339)
- [Armstrong & Sandberg, dismantling Mercury](https://www.fhi.ox.ac.uk/wp-content/uploads/intergalactic-spreading.pdf)

## 14. Round worlds in 3D

**The grid.** A world is a ball. Its tiles lie in rows round the axis, like lines of latitude. One row is one tile tall everywhere. A row near the equator has `n` tiles, and tiles get narrower toward the poles as the ball does. Before they get too narrow, a new band of rows starts with fewer, wider tiles. That border is a shift line, drawn in yellow while building. Within a band, columns line up; across a shift line they do not, but belts, pipes and tracks run over it without trouble, and a building has to stand on one side of it. The last 7 rows at each pole are closed.

| World | Tiles round the equator |
|---|---|
| Earth, Moon, Mercury, Ceres, Mars, Jupiter | 900, 700, 760, 560, 800, 1200 |
| An orbit | 1.35 times its world: a shell of the same grid, higher up |
| The Sun | 1800, with the axis on its side, so that both poles can be built on |

**Rules stay flat.** The simulation still thinks in tiles `[x, y]`. `Grid` turns them into directions and distances. Nothing in it knows about drawing.

**Drawing.** One tile is one unit. Each world is drawn in its own frame, with the camera close to it. Every other world, the Sun and the stars are drawn behind it, with the camera moved into their frames. Sizes and distances in the sky are made for the eye, not to scale. The chart of the stars, further out, is to scale.

- *Ground:* a cube blown up into a ball, cut into finer pieces near the eye. Color, rock, sand, snow, sea and the grid are worked out per pixel.
- *Buildings:* each is built from parts in code, in three levels of detail, with its moving parts turned by the graphics card. All copies of a model are one draw call.
- *Light:* one Sun with shadows, a sky that lights things from all sides, air that reddens the low Sun, clouds, lamps and light on the ground at night, shading in corners, glow, and a film-like finish.
- *Day and night:* a day lasts 18 minutes at normal speed. It changes only the picture, never the power. The menu can hold it at day.
- *Speed:* four quality levels. The game lowers the number of pixels by itself when the picture gets slow.

**Camera.** Drag the ground to move over the world, right-drag to turn and tilt, wheel to zoom from one machine to the whole system and on to the stars.

