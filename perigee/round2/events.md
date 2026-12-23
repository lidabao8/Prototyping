You are the "events" worker for the game Perigee. First read /root/w/tmp/BRIEF2.md and follow it exactly (it points to other files to read). Your worktree: /root/w/wt2/events/perigee.

Problem: after the first hour the only surprises are debris showers, punctures, fires, and solar storms. A finished game needs a wider set of situations that make the player read instruments, decide, and act with the hands, and that are fair.
Build src/events.js with about eight kinds, each a real spacecraft problem with visible, audible, and physical signs, at least two valid answers, a consequence that is not simple damage, and a way to prevent it by good design:
1. Conjunction: a dead satellite will pass very close. A plot on the navigation console (without it, a visual warning) shows time and miss distance. Burn, use the laser, shelter and close hatches, or accept the risk. Show it really passing, large and fast.
2. Coolant leak: a radiator loop sprays ammonia crystals, heat rises. Close a valve outside by hand, then patch and refill, or isolate it at the station page.
3. Battery runaway: a cell overheats and swells. Pull the pack out (hold E) and throw it out of the airlock before it burns, or cool it.
4. Stuck solar wing drive: turn it by hand outside, then a small repair.
5. Bad air pocket: without a fan, carbon dioxide collects around your head in one module. A paper strip hangs still. Move the air.
6. A supply canister crosses at speed: a short chance to catch it with the grapple or a drone, good reward, a blinking beacon.
7. Ring plane crossing or meteor stream: for one orbit fine dust, sparks on shields, extra ice, solar wings that need cleaning.
8. Short circuit: breakers trip in one module; find the bad machine by switching things on one at a time.
Change these and add better ideas. Each needs its own look in 3D (models, particles, instruments), not only a text line.
Write a director that chooses by station size, what the player owns, play time, difficulty (G.M.ev), and what else happens, so that they never stack unfairly with storms, showers, fires, burns, or the departure, that new players meet easy ones first, and that long quiet stretches do not occur. Kinds do not repeat too soon. Expose state() for tests and force(kind).
Add gentle wear: machines slowly lose condition with use, shown in the model and prompt, with short maintenance by hand (filter change, tighten, clean) that feels good; a small share of the player's time, reduced by automation (repair drone, garden arm, router).
Record outcomes (counts per kind, answered well or not) in your SYS data. Caution lamps: SYS warn. Markers: mark. Text says what is wrong and what the player can do.

Finish with your own critical pass as a player, the tests, and the short final report.
