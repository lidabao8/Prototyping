// Machines for research, automation, safety, and the escape. Same rules as equip.js: rack units face +Z into the room, outside units point +Z away from the hull.
import { EQUIP, make, body, vents, knobs, leds, bezel } from './equip.js';
import { Kit, box, cyl, pipe, torus, ball, plate, rect, ngon, lathe, cap, row, V3 } from './geo.js';
import { C, dec } from './structure.js';
const PI = Math.PI;
// PLACEHOLDERS. Replace each one with a real model.
const rack = make((k, p) => { const d = body(k); bezel(k, 0, .3, d, .6, .4); p.screen = [0, .3, d + .006, .6, .4]; }), ext = make((k, p) => { k.add('metal', plate(rect(1.6, 1.6, .2), [], .1, .02), 0, 0, .06, C.steel); k.add('paint', box(1.2, 1.2, 2, .05), 0, 0, 1.2, C.white); });
Object.assign(EQUIP, { suppress: rack, shelter: rack, router: rack, arm: rack, propel: rack, guidance: rack, tether: ext, telescope: ext, drone: ext, fixer: ext, bigtank: ext, engine: ext });
