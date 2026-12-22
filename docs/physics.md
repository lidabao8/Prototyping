# Physics reference

SI units unless stated. Calculated figures assume perfect efficiency.

## Constants
| Name | Value |
|---|---|
| Speed of light | 2.998e8 m/s |
| Gravitational constant | 6.674e-11 |
| Sun mass | 1.989e30 kg |
| Sun radius | 6.957e8 m |
| Sun output | 3.828e26 W |
| Year | 3.156e7 s |
| Parsec | 3.086e16 m (3.262 light-years) |
| AU | 1.496e11 m |

## Baseline twin-jet fusion engine
| Quantity | Value |
|---|---|
| Mass flow | 1e15 kg/s |
| Exhaust speed | 0.004c, about 1.2e6 m/s |
| Acceleration | 6.03e-10 m/s² |
| Jet power | 1.88 × Sun output |
| Lifting power | 0.50 × Sun output (1.91e11 J/kg) |
| Helium burned | 8.3e12 kg/s at 100% efficiency, 2.8e13 at 30% |
| Helium to oxygen energy | about 8.65e13 J/kg |
| Sun mass lost | 1.6% per million years |

**Do not use 1e12 kg/s,** the flow Wikipedia lists. It cannot give the published ~1e-9 m/s² without exhaust faster than light.

## Displacement test values
Constant thrust from rest, ignoring the Sun's falling mass. Tests should allow 2%.

| Burn | Distance | Speed |
|---|---|---|
| 1.0 Myr | 9.73 pc | 19.0 km/s |
| 1.5 Myr | 21.89 pc | 28.5 km/s |
| 2.0 Myr | 38.92 pc | 38.1 km/s |

Starting late with a 2 Myr deadline: 1,000 years late gives 38.88 pc, 100,000 gives 35.12, 500,000 gives 21.89. This is why building time is unhurried.

With the blast 4 pc away and thrust directly away from it, final distance is 4 pc plus the displacement. Otherwise add them as vectors.

## Other engines
- **Mirror:** thrust = Sun output / (2c), giving 3.2e-13 m/s² and about 0.017 light-years in 1 Myr. Published figures are up to about twice this. It pulls the Sun toward the mirror.
- **Polar jet:** design estimate, not from a paper. 500 km/s exhaust using all of the Sun's output for lifting and exhaust gives about 1.2e15 kg/s and 3.0e-10 m/s², or about 20 pc in 2 Myr.
- **Star tug:** one jet, aimed at the Sun but narrowly missing it. The engine sits in front and its gravity pulls the Sun along, so no second jet is needed (Svoronos 2020, read only through the summary at https://en.wikipedia.org/wiki/Stellar_engine, not the paper). The rest is this game's own estimate: from 2.5e9 m away the jet must be tilted about 16 degrees to miss, which leaves 96% of the push, and the engine needs a mass of thrust × distance² / (G × Sun mass), about 9e16 kg for a first-tier tug. That is the ballast it has to be fed.

## Threat
- White dwarfs of 0.95 and 0.75 solar masses with 2 Myr to merger orbit every 27 minutes. The system is fictional. WDJ181058 is a real, harmless example at 49 pc.
- About 20 pc is the suggested lethal distance from cosmic rays (Thomas & Yelland 2023, abstract only). X-ray effects may reach about 50 pc. The 8 pc line follows older estimates.

## Swarm and surroundings
- A full swarm at 0.4 AU and 1 kg/m² needs about 13.6% of Mercury's mass.
- Neptune's acceleration toward the Sun is 6.6e-6 m/s², about 10,000 times the engine's push, so the planets follow.
- Comets beyond about 3,100 AU are left behind at baseline thrust.

Sources are listed at the end of `PLAN.md`.
