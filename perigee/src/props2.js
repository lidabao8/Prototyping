// Models for the newer items. Same rules as props.js: PROP[name] = (kit, variant) => { ... }
import { PROP } from './props.js';
import { box, cyl } from './geo.js';
// PLACEHOLDERS. Replace each one with a real model.
for (const n of ['recorder', 'core', 'super', 'composite', 'fuelrod', 'firex']) PROP[n] = k => { k.add('paint', box(.3, .3, .3, .03), 0, 0, 0, 0xc9571c); };
