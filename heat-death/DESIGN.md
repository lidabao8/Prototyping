# Heat Death: design

## The rule

A ship is seen only by the heat that it radiates. Every action makes heat. To lose heat you must radiate, and then you are seen. All ships, yours and theirs, use the same code for heat, sensors and weapons.

## The numbers

Units are km, s, K, GW and GJ. All of them are in `src/sim/data.js`.

- **Sink:** one block of lithium takes all the waste heat. `C dT/dt = engine + guns + thought + reactor - radiators - leak`. Above its limit the hull takes damage.
- **Radiators:** `P = 0.9 sigma A T^4`, one panel on each side. A flat panel follows the cosine law, so in its middle direction it looks four times brighter than its true power, and from behind it is dark.
- **Hull:** a thin skin with its own temperature. The leak from the sink warms it, so a hot sink shows a little even with folded panels.
- **Engine:** waste heat goes with thrust. The light of the plume goes with thrust to the power 1.8, so a quarter burn is about 12 times dimmer.
- **Detection:** signal to noise is `9000 * sensor * P / r^2 / noise`. Above 1, a track starts and gets better with time. 1 MW is seen at 3 km, 1 GW at 95 km.
- **Noise:** your own heat, your open panels, your engine, warm dust, and any bright thing near the line of sight.
- **Blocks:** a cast block takes up to 330 K out of the sink and shines more than the ship. Tracks and darts can jump to it.
- **Thought:** fast thought costs 1.1 GW and slows time to a quarter. Slow thought runs time at three times the speed and makes less heat.

## Why it works as a fight

- Broadside is the natural position: you can burn sideways to dodge, and one panel points away from the enemy.
- Being hot makes you visible, blind and unable to shoot, all at once. The ship that keeps some heat capacity free decides when the fight ends.
- Because of the fourth power, cooling is quick at first and slow later. "How cold is cold enough" is a real question each time.

## Story

About 10^14 years from now, the only possible new star needs two brown dwarfs to touch. Hearth has spent four thousand years on moving Hob toward Ingle. The Quiet live in the Vault at four kelvin and think one thought a year. They need Hob and Ingle to stay dark and last. You are Ember, a ship's mind on the side of Hearth. At the end you choose.

## What is not real

Ships are drawn about ten times too large. Slugs count as a hit within about 350 meters, as a cloud of fragments. Engines give 10 g for minutes. The fight is in a plane. Field sizes and speeds are chosen so that a fight takes minutes.

The end of normal star formation near 10^14 years, and new stars from brown dwarf collisions after it, are in Adams and Laughlin, "A Dying Universe" (https://arxiv.org/pdf/astro-ph/9701131). The formulas for heat, orbits and detection come from Claude's own knowledge, not from a source that was looked up.
