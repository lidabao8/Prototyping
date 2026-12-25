# Notes for the next session

State on December 25, 2026: version 1 is complete on the branch `heat-death`, folder `heat-death/`. It is not on `main` and not on the public page.

## To publish (needs Terence's yes)

1. Copy `heat-death/` to `main`.
2. Copy `heat-death/cover.jpg` to `covers/heat-death.jpg`, and add a card to `index.html` in the section "Fight" plus a row in `README.md`. The home page says "Ten games", so change the number too.
3. `sync.sh` can copy it later if a line for this branch is added there.

## Choices that Claude made (Terence did not choose these)

- The idea itself, number 6 on Claude's own list.
- Top view in 2D rules with 3D models, seen as a heat image. Three.js, no build step, no image or sound files.
- The story, the names, two endings, and the text.
- One resource, heat. There is no fuel to count. Cold gas is limited.
- Enemy ships follow the same rules. Your hull is 2.4 times stronger on the normal level ("Cold"), 3.6 on "Warm", 1.35 on "Absolute zero". Their pilots differ only in reaction and aim.
- Fittings are bought with parts from missions and marks. Ships unlock after missions 3, 5 and 8.
- Skirmish and contracts give every ship and fitting at once.

## How to test

See README. For several missions: `for m in walk vault grain; do node tools/playthrough.mjs 10 $m 1; done`. The scripted player charges in and uses little cover, so its win rate is a lower bound.

## Known limits

- No person has played it. Speed on a real graphics card is not measured. The sound was measured for level but nobody has listened to it.
- `Cold walk` is hard for the scripted player when it is seen. A route around the south edge wins unseen each time (6 of 6 runs).
