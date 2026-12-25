# Light Lag: design

You are the flight controller of a deep space station. You command uncrewed probes. Nothing travels faster than light, so:

- you see each probe where it **was**, not where it is;
- an order takes minutes or hours to arrive;
- you learn the result later still.

**The one rule for the code:** the screen may show only what the station can know. The true present is hidden until the debrief, which replays it and draws the spacetime diagram.

## Units
Distance is in light-minutes (lm), time in minutes, so c = 1. Real planet distances from the Sun are used. Planets do not move, because in one mission (1 to 2 days) they move less than the width of a line.

## What is real and what is not
Real: light delay, shadow of the Sun on radio (3 degree rule), relativistic motion (constant proper acceleration), ship clocks, apparent motion of a fast object, solar particles slower than their flash, location by arrival times.
Not real: the engine. A probe gets 1,000 g (0.002 c per minute) and a speed change near light speed from a small tank. This is the one lie. Without it, each flight would take months and the delay would not matter.

## Player verbs
`Go`, `Pass`, `Catch`, `Wait` (clock, ship clock, signal), `Shield`, `Mark` (a pulse that others hear), `Stop`, plus one **reflex** for each probe ("when you see a flash, shield for 4 h"). A program goes out as one message.

## Core puzzle types
1. Lead a target that you see only in the past.
2. Write a full program when you can speak only once.
3. Race of wavefronts: flash (c), particles (0.4 c), and your warning (c, but later and from farther away). Reflexes beat it.
4. Relays around the Sun.
5. Signals that must arrive together, not leave together.
6. Find a source from three arrival times.
7. An opponent who also sees only the past.
8. An object almost as fast as its own image.
9. Ship clocks that run slow.
10. A recall order that must overtake a probe.

## Story
Three acts (Ceres, Titan, Triton) and letters from Ines, whose ship goes outward, so her letters get older. Something comes in at 0.6 c. It turns out to be help, sent to us by people who saw our cities go dark in 2080. They, too, saw only the past.

## Look
A cyanotype: a print made by light. Prussian blue paper with white line work for what was seen, dashed pale lines for what the computer predicts, yellow only for light and signals, vermilion only for danger. Consoles are paper cards with blue ink.

## Code
Plain scripts, no build step, no dependencies. Same files run in Node for tests. All screens are drawn on one canvas, so the tools can press every button and take real pictures without a browser.
