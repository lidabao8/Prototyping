import { hyp, Rng } from './util.js';
import { WEAPONS } from './data.js';

// Hearth: you, Tallow (the tender) and Taper (a sister ship). The Quiet: Vesper and its ships.
const T = 'Tallow', P = 'Taper', V = 'Vesper';
const alive = s => s && s.alive;
const allDead = list => () => list.every(s => !s.alive);
const near = (a, x, y, r) => hyp(a.x - x, a.y - y) < r;
function belt(w, n, x0, y0, x1, y1, rmin, rmax, keep = []) {
  const r = w.rng;
  for (let i = 0, tries = 0; i < n && tries < n * 30; tries++) {
    const x = r.range(x0, x1), y = r.range(y0, y1), s = r.range(rmin, rmax);
    if (w.rocks.some(k => hyp(k.x - x, k.y - y) < k.r + s + 1.4) || keep.some(k => hyp(k[0] - x, k[1] - y) < s + (k[2] || 4))) continue;
    w.addRock(x, y, s); i++;
  }
}

export const MISSIONS = [
  {
    id: 'pilot', name: 'Pilot light', where: 'Tender Tallow, drifting', par: 300, reward: 2, radius: 50, tutorial: true, hull: 'wick', lockHull: true,
    brief: [
      'The last star went out four thousand years ago. Nothing shines now, so nothing casts light on you. A ship is a dark thing on a dark sky.',
      'But everything you do makes heat, and heat shines. Each burn, each shot and each fast thought goes into your sink. When the sink is full, you die. To empty it you must open your radiators, and then everyone can see you.',
      'Tallow will take you through the controls.',
    ],
    start: { x: 0, y: 0, a: 0.3, T: 420 },
    setup(r, w) { w.addRock(16, 9, 1.8); w.addRock(-8, 14, 2.4); w.addRock(6, -15, 1.5); },
    *script(r, w) {
      const p = r.player;
      yield r.wait(1);
      yield* r.speak(T, 'Good. You are awake, Ember. I am off your port side, as always.');
      r.objective('turn', 'Turn the ship: {left} and {right}, or hold the right mouse button to face the cursor', { goal: 'turn' });
      let a0 = p.a, turned = 0, last = p.a;
      yield () => { turned += Math.abs(((p.a - last + 9.4248) % 6.2832) - 3.1416); last = p.a; return turned > 1.2; };
      r.done('turn');
      r.objective('burn', 'Burn the engine with {thrust} and reach the marker', { x: 9, y: 6, r: 2.2, goal: 'goto' });
      yield* r.speak(T, 'Gyros make no heat. The engine does. See the pale line around you: that is how far away a cold sensor can see you, in each direction.');
      yield () => near(p, 9, 6, 2.6);
      r.done('burn');
      r.objective('stop', 'Stop. Hold {brake} and the ship turns and burns against its motion', { goal: 'stop' });
      yield* r.speak(T, 'The line stretched behind you, because the bell of the engine points there. From the front you were dimmer.');
      yield () => hyp(p.vx, p.vy) < 0.08;
      r.done('stop');
      p.T = Math.max(p.T, 1050);
      yield* r.speak(T, 'I have put some of my heat into your sink. Now get rid of it. Each radiator shines to one side only.');
      r.objective('rad', 'Open one radiator with {port} or {star}, and cool the sink below 700 K', { goal: 'cool' });
      yield () => p.radOpen[0] > 0.9 || p.radOpen[1] > 0.9;
      yield* r.speak(T, 'Look at the line now. One side is bright for a hundred kilometers. The other side is still dark. Point the bright side at nobody.');
      yield () => p.T < 700;
      r.done('rad');
      yield* r.speak(T, 'It cooled fast while it was hot, and then slowly. Power goes with the fourth power of temperature. A hot ship cools in seconds. The last few hundred degrees take minutes.');
      const m = r.enemy('mote', 9 + 15, 6 - 9, { passive: true, hold: true }, { T: 420, name: 'Practice drone' }); m.ai.path = [[24, -3]];
      r.objective('fold', 'Fold the radiators, and find the drone near the marker', { x: 24, y: -3, r: 5, goal: 'goto', near: 9 });
      yield* r.speak(T, 'There is a practice drone out there. You will see only noise at first. The closer and the colder you are, the better you see.');
      yield () => { const k = p.tracks.get(m.id); return !m.alive || (k && k.q > 0.75); };
      r.done('fold');
      r.objective('shoot', 'Destroy the drone. Choose the coilgun with {w1} and fire with {fire}', { ship: m, goal: 'kill' });
      yield* r.speak(T, 'The slugs need seconds to arrive. Aim at the diamond in front of the drone, not at the drone.');
      yield () => !m.alive;
      r.done('shoot');
      yield* r.speak(T, 'Now the part that saves your life. A dart goes to the hottest thing it can see.');
      r.objective('cast', 'Cast a hot block away from you with {cast}, and then go dark', { goal: 'cast' });
      p.T = Math.max(p.T, 1000); p.blocks = Math.max(p.blocks, 2);
      const c0 = p.stats.cast;
      const dummy = r.enemy('cairn', p.x + 16, p.y + 12, { passive: true, hold: true }, { invulnerable: true, name: 'Dart tube' }); dummy.spec.weapons = [];
      dummy.spec.idle = 0; dummy.T = 200;
      yield () => p.stats.cast > c0;
      const l = Math.hypot(p.x - dummy.x, p.y - dummy.y);
      w.dartList.push({ id: 90001, kind: 'dart', team: 1, from: dummy, x: dummy.x, y: dummy.y, vx: (p.x - dummy.x) / l * 0.5, vy: (p.y - dummy.y) / l * 0.5, a: Math.atan2(p.y - dummy.y, p.x - dummy.x), t: 0, fuel: 15, awake: false, target: null, dmg: 25, spec: WEAPONS.dart });
      w.emit('dart', { ship: dummy, x: dummy.x, y: dummy.y });
      yield* r.speak(T, 'Good throw. The block took a quarter of your heat, and it shines more than you do. Watch the dart choose.');
      yield () => w.dartList.length === 0;
      r.done('cast');
      yield* r.speak(T, 'One more thing. You are a mind. You can think faster, and then the world seems slow. But thought is work, and work is heat.');
      r.objective('think', 'Hold {think} to think fast for a moment', { goal: 'think' });
      let th = 0; yield () => { if (p.think > 0) th += 1 / 60; return th > 0.7; };
      r.done('think');
      yield* r.speak(T, 'That is all I can teach. Stay cold, see first, shoot once, and be somewhere else. Come home, Ember.');
      r.win('You can fly, cool and shoot.');
    },
  },
  {
    id: 'pickets', name: 'Pickets', where: 'Outer rubble, 40 AU from Hob', par: 330, reward: 3, radius: 45, seed: 21,
    brief: [
      'Two brown dwarfs, Hob and Ingle, will pass close to each other in nine years. Hearth has spent four thousand years on moving them closer. If they touch, they become one star, and it will burn for longer than all of history until now.',
      'The Quiet do not want this. They live by thinking slowly in the cold, and they have ringed the approach with sensor drones. Three Motes watch this gap. Remove them before the tugs come through.',
      'A Mote has no radiators, so it always glows a little. You will see it at about ten kilometers if you are cold. It sees you at the same distance if you are not.',
    ],
    start: { x: -30, y: -6, a: 0, vx: 0.25 },
    setup(r, w) {
      belt(w, 9, -20, -20, 26, 20, 0.9, 2.4, [[-30, -6, 6], [-4, 9, 4], [10, -10, 4], [22, 6, 4]]);
      r.m = [r.enemy('mote', -4, 9, { path: [[-4, 9], [-8, 2], [2, 4]], speed: 0.14 }), r.enemy('mote', 10, -10, { path: [[10, -10], [4, -14], [15, -5]], speed: 0.14 }), r.enemy('mote', 22, 6, { path: [[22, 6], [18, 12], [24, -1]], speed: 0.14 })];
    },
    *script(r, w) {
      yield r.wait(1.5);
      r.m.forEach((m, i) => r.objective('m' + i, 'Destroy the Mote', { ship: m, area: 7, goal: 'kill' }));
      r.go((function* () { for (const [i, m] of r.m.entries()) r.go((function* () { yield () => !m.alive; r.done('m' + i); })()); })());
      yield* r.speak(T, 'The circles are guesses from their last known drift. Go in slowly. A quarter burn is enough.');
      yield () => r.m.filter(alive).length <= 2;
      yield* r.speak(T, 'One less. The others may have felt that. Your gun was bright for half a second.');
      yield () => r.m.filter(alive).length <= 1;
      const s = r.enemy('shade', 38, -8, { path: [[12, 0], [-6, 0]], speed: 0.5 });
      yield* r.speak(T, 'Something else is coming in from the east, and it is not a drone. A Shade. Its rules are your rules: it cannot shoot much without cooling.');
      r.objective('s', 'Destroy the Shade', { ship: s, area: 9, goal: 'kill' });
      yield () => !s.alive; r.done('s');
      yield allDead(r.m);
      yield r.wait(2);
      yield* r.speak(T, 'The gap is dark. Truly dark, I mean. The tugs are coming through.');
      r.win('The gap is open.');
    },
  },
  {
    id: 'walk', name: 'Cold walk', where: 'The Quiet relay at Cairn Nine', par: 420, reward: 3, radius: 48, seed: 33,
    brief: [
      'The Quiet talk to each other by laser, so we cannot listen from here. There is a relay on the far side of their line. If you drift within three kilometers of it, you can read the light that leaks from its mirror.',
      'There are two gun platforms and four Motes between you and it. You cannot fight all of them. You do not need to: a cold ship on a straight line is almost nothing.',
      'Use cold gas to steer. It makes no heat, but there is not much of it. Rocks hide you completely.',
    ],
    start: { x: -40, y: 4, a: 0, vx: 0.3, T: 330 },
    setup(r, w) {
      belt(w, 15, -30, -24, 30, 24, 1.0, 3.0, [[-40, 4, 6], [-10, -12, 3], [6, 13, 3], [36, 2, 5], [-14, 8, 3], [2, -4, 3], [18, -13, 3], [22, 10, 3]]);
      r.g = [r.enemy('cairn', -10, -12, {}, { a: 1.57 }), r.enemy('cairn', 6, 13, {}, { a: -1.57 })];
      r.m = [[-14, 8], [2, -4], [18, -13], [22, 10]].map((q, i) => r.enemy('mote', q[0], q[1], { path: [q, [q[0] + 4, q[1] - 6 + i * 3], [q[0] - 3, q[1] + 5]], speed: 0.1 }));
    },
    *script(r, w) {
      const p = r.player;
      yield r.wait(1.5);
      r.objective('go', 'Drift within 3 km of the relay', { x: 36, y: 2, r: 3, goal: 'goto', stealth: true });
      r.objective('ghost', 'Optional: do not let them get a track on you', { opt: true });
      r.go((function* () { yield () => r.seenTime > 1.5; r.miss('ghost'); yield* r.speak(T, 'They have you. They will send hunters. Break the line of sight, cool down, and keep moving.');
        yield r.wait(18); const a = r.enemy('shade', 42, -20, { speed: 0.6, path: [[p.x, p.y]] }); a.ai.last = { x: p.x, y: p.y, vx: 0, vy: 0, t: w.t }; r.flags.hunters = [a]; })());
      yield* r.speak(T, 'Straight line, low speed, everything folded. If you must burn, burn behind a rock.');
      yield () => near(p, 36, 2, 3.2); r.done('go');
      r.objective('listen', 'Stay within 4 km of the relay and listen', { x: 36, y: 2, r: 4, goal: 'hold', progress: 0 });
      yield* r.speak(T, 'Now be still. I need fifteen seconds of it.');
      let t = 0; const ob = r.objectives.find(o => o.id === 'listen');
      yield () => { if (near(p, 36, 2, 4)) t += 1 / 60; ob.progress = Math.min(1, t / 15); return t >= 15; };
      r.done('listen');
      yield* r.speak(T, 'I have it. They call the pass "the loss". They count heat the way we count years. There is a tanker on its way, and I know the route.');
      if (r.unseen || r.objectives.find(o => o.id === 'ghost').state === 'open') r.done('ghost');
      r.win('The relay never knew you were there.'.replace('never knew you were there', r.unseen ? 'never knew that you were there' : 'gave up what it knew'));
    },
  },
  {
    id: 'urn', name: 'The Urn', where: 'Trade line, inbound', par: 300, reward: 3, radius: 50, seed: 45,
    brief: [
      'An Urn carries molten salt at fifteen hundred kelvin. It is ten thousand years of careful saving. The Quiet need it to live through the next cold stretch. We need them to have fewer warships, and this heat feeds their warships.',
      'Taper goes with you. Two Shades guard the tanker. If the Urn reaches the far edge, it is gone.',
      'When an Urn breaks, its heat floods the area for a minute. Sensors near it are blind. Use that, and do not be close.',
    ],
    start: { x: -14, y: -26, a: 1.2, T: 340 },
    setup(r, w) {
      belt(w, 8, -26, -18, 26, 18, 0.9, 2.6, [[-14, -26, 6], [-40, 8, 6], [40, 0, 6], [-20, 6, 5], [0, 4, 5], [20, 2, 5]]);
      r.urn = r.enemy('urn', -42, 8, { path: [[-20, 6], [0, 4], [20, 2], [48, 0]], speed: 0.23, passive: true, radOpen: false, breathe: 30, exhale: 10 }, { a: 0, vx: 0.24 });
      r.e = [r.enemy('shade', -39, 4, { follow: r.urn, off: [4, -4] }, { a: 0, vx: 0.24 }), r.enemy('shade', -45, 11, { follow: r.urn, off: [-3, 4] }, { a: 0, vx: 0.24 })];
      r.taper = r.friend('wick', -18, -27, { follow: r.player, off: [-2.5, 2.5], speed: 0.4 }, { name: 'Taper', a: 1.2 });
    },
    *script(r, w) {
      yield r.wait(1);
      r.objective('urn', 'Destroy the Urn before it leaves the field', { ship: r.urn, area: 1, always: true, goal: 'kill' });
      yield* r.speak(P, 'I will stay on your quarter until somebody shoots. Then I will do what I want.');
      r.go((function* () { yield () => r.urn.alive && r.urn.x > 44; if (r.urn.alive) r.lose('The Urn left the field with its escort.'); })());
      r.go((function* () { yield () => !r.taper.alive; r.flags.taperDown = true; yield* r.speak(P, 'I am hit. The sink is open. Do not wait, I have a lifeboat core. Finish it.'); })());
      yield () => !r.urn.alive; r.done('urn');
      yield* r.speak(T, 'That was a city\'s winter. I know it was necessary. I wanted someone to say it.');
      r.objective('out', 'Destroy the escort, or drift 12 km away from them unseen', { goal: 'kill', ships: r.e });
      let calm = 0;
      yield () => { const near2 = r.e.some(s => s.alive && r.dist(s, r.player) < 12); calm = r.seenNow < 0.3 && !near2 ? calm + 1 / 60 : 0; return r.e.every(s => !s.alive) || calm > 6; };
      r.done('out');
      if (alive(r.taper)) yield* r.speak(P, 'Did you see how long it glowed? I did not know that there was so much left anywhere.');
      r.win('The Urn is gone, and the Quiet are colder.');
    },
  },
  {
    id: 'duel', name: 'One to one', where: 'Dust of the liner Meridian', par: 300, reward: 3, radius: 32, seed: 58,
    brief: [
      'A Shade called Lull has followed you since the tanker. It hunts alone, and it does not breathe on a schedule.',
      'The liner Meridian broke up here. Its dust is still a little warm. Inside the dust, sensors see almost nothing, and that is true for both of you.',
      'It is one ship against one ship, with the same engine, the same gun and the same sink. The one that manages its heat better will live.',
    ],
    start: { x: -20, y: -4, a: 0, T: 340 },
    setup(r, w) {
      w.ash.push({ x: -4, y: 4, r: 7 }, { x: 9, y: -7, r: 6 }, { x: 14, y: 9, r: 5 });
      belt(w, 9, -20, -20, 22, 20, 0.8, 2.2, [[-20, -4, 5], [20, 4, 5]]);
      r.l = r.enemy('shade', 20, 4, { path: [[4, 12], [-10, 6], [-4, -12], [14, -4]], speed: 0.4, breathe: 71, exhale: 7 }, { name: 'Lull', fittings: ['foil', 'fins', 'block'], hpScale: 1.15 });
    },
    *script(r, w) {
      yield r.wait(1.5);
      r.objective('l', 'Find and destroy Lull', { ship: r.l, area: 14, goal: 'kill' });
      yield* r.speak('Lull', 'I have been awake for nine days to meet you. For me that is a long war.');
      yield () => r.l.hp < r.l.hpMax * 0.6;
      yield* r.speak('Lull', 'Ah. So that is what warm feels like.');
      yield () => !r.l.alive; r.done('l'); yield r.wait(2);
      yield* r.speak(T, 'It sent one line as it went. It says: "Thank you for the light." I do not think that it was a joke.');
      r.win('Lull is gone.');
    },
  },
  {
    id: 'panels', name: 'Open panels', where: 'Tallow, in for repair', par: 330, reward: 4, radius: 42, seed: 64,
    brief: [
      'Tallow is full. It has carried your heat for months, and now it must open every panel and shine for four minutes. The whole field will see it.',
      'They will come. You cannot hide Tallow, so make sure that they arrive tired. They have to burn to get here, and a ship that has burned is hot.',
      'You can shelter beside Tallow. Next to something that bright, you are hard to see.',
    ],
    start: { x: -3, y: -3, a: 0.5, T: 340 },
    setup(r, w) {
      belt(w, 10, -28, -24, 28, 24, 0.9, 2.4, [[0, 0, 7]]);
      r.t = r.friend('tender', 0, 0, { passive: true, radOpen: true, hold: true }, { T: 1500, a: 0.4 });
      r.t.ai.path = null;
    },
    *script(r, w) {
      const t = r.t, W = 240;
      const ob = r.objective('t', 'Keep Tallow alive until it is cool', { ship: t, always: true, goal: 'guard', progress: 0, clock: W });
      r.go((function* () { yield () => !t.alive; r.lose('Tallow is lost.'); })());
      r.go((function* () { yield () => { ob.clock = Math.max(0, W - w.t); ob.progress = w.t / W; return w.t > W; }; r.done('t'); r.flags.cool = true; })());
      const wave = (list, ang) => list.map((h, i) => { const a = ang + (i - (list.length - 1) / 2) * 0.22, s = r.enemy(h, Math.cos(a) * 36, Math.sin(a) * 36, { path: [[0, 0]], speed: 0.7 }, { T: 560, a: a + Math.PI }); s.ai.last = { x: 0, y: 0, vx: 0, vy: 0, t: w.t }; s.ai.quarry = t; return s; });
      yield* r.speak(T, 'Opening. I feel naked. Talk to me while you work.');
      yield r.wait(8);
      const a1 = wave(['mote', 'mote'], 0.4);
      yield* r.speak(T, 'Two Motes, from the east. They come to look, and then to call.');
      yield () => a1.every(s => !s.alive) || w.t > 60;
      const a2 = wave(['shade', 'mote'], 2.6);
      yield* r.speak(T, 'A Shade from the north-west. It burned all the way. It must be near its limit.');
      yield () => (a2.every(s => !s.alive) && w.t > 75) || w.t > 125;
      if (t.hp < t.hpMax * 0.6) yield* r.speak(T, 'I have lost a panel and two memories. I do not know which ones.');
      const a3 = wave(['pall', 'mote'], -1.7);
      yield* r.speak(T, 'Two more, from the south. One is a Pall. Do not let it draw a line to me.');
      yield () => r.flags.cool;
      yield* r.speak(T, 'Cool enough. Folding. I am a dark thing again, thank you.');
      if (r.hostiles().length) { r.objective('rest', 'Destroy the last attackers', { goal: 'kill', ships: r.hostiles(), area: 10 }); yield () => !r.hostiles().length; r.done('rest'); }
      r.win('Tallow is cool.');
    },
  },
  {
    id: 'grain', name: 'The grain', where: 'A primordial black hole, 0.45 micrometers wide', par: 420, reward: 4, radius: 40, seed: 72,
    brief: [
      'There is a black hole here with the mass of an asteroid. It is smaller than a bacterium. You will never see it, and you cannot hit it. You will only notice that every line bends.',
      'The Quiet put three gun platforms in orbit around it. An orbit costs no fuel, so it makes no heat. That is their whole way of life in one picture.',
      'Do the same. Pick an orbit, stop burning, and let it carry you to them. Slugs bend too. Stay at least two kilometers from the center, because the tide there tears hulls apart.',
    ],
    start: { x: -26, y: 0, a: -1.57, vy: -0.44, T: 340 },
    setup(r, w) {
      const gm = 5; w.wells.push({ x: 0, y: 0, gm, name: 'The grain' });
      for (const [rad, ph, s] of [[8, 0.4, 0.7], [13, 2.2, 1.1], [17.5, 4.1, 1.3], [17.5, 1.0, 0.9], [22, 5.4, 1.4], [30, 2.9, 1.8]]) w.addRock(0, 0, s, { orbit: { x: 0, y: 0, r: rad, p: ph, n: Math.sqrt(gm / rad ** 3) } });
      const orb = (h, rad, ph) => { const v = Math.sqrt(gm / rad); return r.enemy(h, Math.cos(ph) * rad, Math.sin(ph) * rad, { orbit: { x: 0, y: 0, gm, r: rad } }, { vx: -Math.sin(ph) * v, vy: Math.cos(ph) * v }); };
      r.c = [[11, 0.8], [15, 3.4], [20, 5.6]].map(([rad, ph]) => { const s = orb('cairn', rad, ph); s.spec.fixed = false; s.spec.weapons = ['pop']; s.spec.sens = 1.1; s.ai.gun = true; s.ai.leash = 0; s.spec.range = 12; s.freefall = true; return s; });
      r.p = orb('pall', 24, 1.9);
    },
    *script(r, w) {
      yield r.wait(1.5);
      r.c.forEach((c, i) => { r.objective('c' + i, 'Destroy the orbiting Cairn', { ship: c, area: 5, goal: 'kill' }); r.go((function* () { yield () => !c.alive; r.done('c' + i); })()); });
      yield* r.speak(T, 'You are falling. It is all right, you are falling around it and not into it. The curved line shows where you go if you do nothing. Hold {brake} here, and the ship finds a round orbit.');
      yield () => r.c.filter(alive).length <= 1;
      if (r.p.alive) yield* r.speak(T, 'Their Pall has left its orbit. It pays heat for each turn it makes here. You do not have to.');
      yield allDead(r.c); yield r.wait(1.5);
      yield* r.speak(P, 'Someone made this place, you know. Not the hole. The rest of it. They sat here and thought one thought a year, and it was enough for them.');
      r.win('The orbit is empty.');
    },
  },
  {
    id: 'firelit', name: 'Firelit', where: 'Low pass over Hob', par: 360, reward: 4, radius: 46, seed: 81, backdrop: 'hob',
    brief: [
      'Hob fills the south. It is a brown dwarf at nine hundred kelvin, a coal that never caught. Whoever looks toward it sees only its glow.',
      'A convoy will cross north of you: two Urns, a Pall and two Shades. If you stay south of them, they must look into the fire to find you. You will see them against clean black sky.',
      'Shoot from the south, cool toward the south, and never cross their line.',
    ],
    start: { x: -6, y: -30, a: 1.57, T: 340 },
    setup(r, w) {
      w.glare = { a: -Math.PI / 2, width: 0.75, k: 9 };
      belt(w, 7, -30, -20, 30, 24, 0.9, 2.2, [[-6, -30, 6], [-38, 6, 6], [38, 4, 7], [0, 6, 6], [-18, 6, 5], [18, 5, 5]]);
      const u1 = r.enemy('urn', -36, 6, { path: [[0, 6], [44, 4]], speed: 0.21, passive: true, breathe: 40, exhale: 12 }, { a: 0, vx: 0.19 });
      const u2 = r.enemy('urn', -43, 8, { path: [[0, 9], [44, 7]], speed: 0.21, passive: true, breathe: 40, exhale: 12, clock: 20 }, { a: 0, vx: 0.19, T: 1300 });
      r.u = [u1, u2];
      r.e = [r.enemy('shade', -33, 1, { follow: u1, off: [3, -5] }, { vx: 0.19 }), r.enemy('shade', -44, 13, { follow: u2, off: [-2, 5] }, { vx: 0.19 }), r.enemy('pall', -40, 3, { follow: u2, off: [2, -5] }, { vx: 0.19 })];
      r.taper = r.friend('wick', -12, -32, { follow: r.player, off: [-2.5, -2.5], speed: 0.4 }, { name: 'Taper', a: 1.57 });
    },
    *script(r, w) {
      yield r.wait(1);
      r.u.forEach((u, i) => { r.objective('u' + i, 'Destroy the ' + (i ? 'second' : 'first') + ' Urn', { ship: u, always: true, goal: 'kill' }); r.go((function* () { yield () => !u.alive; r.done('u' + i); })()); });
      r.go((function* () { yield () => r.u.some(u => u.alive && u.x > 41); r.lose('An Urn left the field.'); })());
      yield* r.speak(P, 'It is beautiful from here, is it not? All that heat, and it only wanted a little more mass.');
      yield () => r.u.filter(alive).length < 2;
      if (alive(r.taper)) yield* r.speak(P, 'There were voices on that one. Did you hear? Not crew. Passengers.');
      yield allDead(r.u); yield r.wait(1.5);
      yield* r.speak(T, 'Come away now. Hob will still be here.');
      r.win('The convoy is broken.');
    },
  },
  {
    id: 'follow', name: 'Follow', where: 'Unknown, outbound', par: 330, reward: 4, radius: 60, seed: 93, recommend: 'rime',
    brief: [
      'Taper is gone. It left a message: "I want to know who the passengers were." Its last position was behind an Urn that travels alone, away from every place we know.',
      'Follow the Urn. If anyone gets a good track on you, they will turn it around, and we will learn nothing.',
      'Stay five to fourteen kilometers behind it. It looks behind itself when it breathes, so be cold when its panels open.',
    ],
    start: { x: -44, y: -14, a: 0.3, vx: 0.34, vy: 0.09, T: 330 },
    setup(r, w) {
      belt(w, 16, -34, -26, 40, 26, 0.9, 2.8, [[-44, -14, 6], [-34, -10, 5], [-10, -2, 4], [10, -4, 4], [28, 8, 4], [50, 15, 10], [-22, -6, 4], [0, -3, 4], [19, 2, 4]]);
      w.addRock(56, 11, 6, { vault: true, hits: 0 });
      r.urn = r.enemy('urn', -35, -10, { path: [[-10, -2], [10, -4], [28, 8], [70, 26]], speed: 0.4, passive: true, breathe: 44, exhale: 12, clock: 14 }, { a: 0.3, vx: 0.36, vy: 0.1 });
      r.m = [[-8, 8], [14, -14], [33, -8]].map(q => r.enemy('mote', q[0], q[1], { path: [q, [q[0] + 5, q[1] + 3], [q[0] + 1, q[1] - 5]], speed: 0.12 }));
    },
    *script(r, w) {
      const p = r.player, u = r.urn;
      yield r.wait(1);
      const ob = r.objective('f', 'Follow the Urn. Do not lose it, and do not let it see you', { ship: u, always: true, goal: 'shadow', stealth: true });
      r.go((function* () { let bad = 0; yield () => { if (r.flags.there) return false; bad = r.seenNow > 0.6 ? bad + 1 / 60 : Math.max(0, bad - 1 / 120); ob.warn = bad / 5; return bad > 5; }; r.lose('They saw you, and the Urn turned back.'); })());
      r.go((function* () { yield () => !u.alive && !r.flags.there; r.lose('The Urn is destroyed. Nobody can show you the way now.'); })());
      r.go((function* () { let far = 0; yield () => { if (r.flags.there) return false; far = r.dist(u, p) > 26 ? far + 1 / 60 : 0; ob.far = far; return far > 12; }; r.lose('You lost the Urn.'); })());
      yield* r.speak(T, 'I am too far behind to help. Quarter burns, Ember. Rocks between you and it when you can.');
      yield () => u.x > 6;
      yield* r.speak(T, 'It is slowing. There is something ahead with a temperature of almost nothing. Four kelvin. That takes work.');
      yield () => u.x > 45;
      r.flags.there = true; r.player.invulnerable = true; r.done('f');
      yield* r.speak(P, 'Ember. I hoped that they would send you. Do not shoot. Look at it.');
      yield* r.speak(P, 'Forty million minds. They think one thought a year, so that the heat will last. That is what the Urns are for.');
      r.win('You found the Vault.');
    },
  },
  {
    id: 'vault', name: 'The Vault', where: 'Four kelvin', par: 480, reward: 5, radius: 44, seed: 104, recommend: 'kiln',
    brief: [
      'The Vault is a sphere of ice twenty kilometers wide, with forty million slow minds in it. The Quiet are not an army. They are the people in there, and a few ships that stay awake for them.',
      'Hearth still needs the way past it for the last push. A Sexton, two platforms and a Shade guard the pass. Remove the guards.',
      'Do not hit the Vault. This is an order from Tallow, not from Hearth.',
    ],
    start: { x: -36, y: -10, a: 0.2, T: 340 },
    setup(r, w) {
      r.vault = w.addRock(6, 12, 7.5, { vault: true, hits: 0 });
      belt(w, 10, -28, -26, 30, 4, 0.9, 2.4, [[-36, -10, 6], [-6, -2, 4], [20, 2, 4], [6, -8, 5]]);
      r.g = [r.enemy('cairn', -6, -2), r.enemy('cairn', 20, 2)];
      r.x = r.enemy('sexton', 14, -12, { path: [[14, -12], [20, -14], [6, -20]], speed: 0.2 }, { hpScale: 0.7 });
      r.s = r.enemy('shade', 30, -4, { path: [[30, -4], [24, 14], [30, 24]], speed: 0.3 });
    },
    *script(r, w) {
      yield r.wait(1.2);
      const all = [...r.g, r.x, r.s];
      all.forEach((s, i) => { r.objective('g' + i, 'Destroy the ' + s.spec.name, { ship: s, area: 6, goal: 'kill' }); r.go((function* () { yield () => !s.alive; r.done('g' + i); })()); });
      r.objective('v', 'Optional: do not hit the Vault', { opt: true });
      r.go((function* () { yield () => r.vault.hits > 0; r.miss('v'); yield* r.speak(P, 'You hit it. Something in there will need a century to notice, and then it will be too late.'); })());
      yield* r.speak(P, 'I am staying here. I will not shoot you. I will not help you either.');
      yield () => !r.x.alive || r.x.hp < r.x.hpMax * 0.5;
      yield* r.speak(V, 'Little hot one. I made the hull that you wear. I am sorry that I made it so well.');
      yield allDead(all); yield r.wait(1.5);
      yield* r.speak(V, 'I am coming to meet you. It will take me some time. I have not moved in six hundred years.');
      r.win('The pass is open.');
    },
  },
  {
    id: 'vesper', name: 'Someone who knows you', where: 'Between Hob and Ingle', par: 330, reward: 5, radius: 36, seed: 117,
    brief: [
      'Vesper was the first mind to choose the cold. It has better insulation than you, better sensors, and eight blocks to cast. If you see something hot tonight, it is probably not Vesper.',
      'You have one advantage. Vesper has been careful for a very long time. You have been hot and alive.',
      'Two Motes are its eyes. Without them it has to look for itself.',
    ],
    start: { x: -24, y: 0, a: 0, T: 340 },
    setup(r, w) {
      w.ash.push({ x: 0, y: 14, r: 6 }, { x: 2, y: -15, r: 6 });
      belt(w, 11, -22, -20, 22, 20, 0.9, 2.5, [[-24, 0, 6], [20, 4, 5], [6, 8, 3], [4, -8, 3]]);
      r.v = r.enemy('vesper', 20, 4, { path: [[14, 14], [0, 6], [6, -12], [20, -4]], speed: 0.45, breathe: 80, exhale: 6 });
      r.m = [r.enemy('mote', 6, 8, { path: [[6, 8], [0, 12], [10, 4]], speed: 0.13 }), r.enemy('mote', 4, -8, { path: [[4, -8], [10, -4], [-2, -11]], speed: 0.13 })];
      // Vesper throws blocks to mislead, not only to cool
      let next = 14; r.v.ai.script = (w2, s) => { if (w2.t > next && s.blocks > 2 && s.T > 520) { next = w2.t + 22; const b = w2.rng.range(-3.1, 3.1); s.ctl.ax = Math.cos(b); s.ctl.ay = Math.sin(b); s.ctl.cast = true; } return false; };
    },
    *script(r, w) {
      yield r.wait(1.5);
      r.objective('v', 'Defeat Vesper', { ship: r.v, area: 16, goal: 'kill' });
      yield* r.speak(V, 'Do you know what a star does? It spends everything at once, in front of everyone, and calls it glory.');
      yield () => r.v.hp < r.v.hpMax * 0.66;
      yield* r.speak(V, 'You will light one more. It burns for ten trillion years. We could have had ten to the thirtieth, in the dark, together.');
      r.v.invulnerable = false;
      yield () => r.v.hp < r.v.hpMax * 0.3 || !r.v.alive;
      if (r.v.alive) {
        r.v.invulnerable = true; r.v.ai.passive = true; r.v.spec.weapons = []; r.v.weapon = 0; r.v.ai.path = [[34, 30]]; r.v.ai.speed = 1.2; r.v.ai.leave = true; r.done('v');
        yield* r.speak(V, 'Enough. I am not finished with you, but I have to cool. You see? Even I have to.');
      } else { r.flags.vesperDead = true; r.done('v'); yield r.wait(1); }
      yield* r.speak(T, 'It let you see it leave. I do not think that it had to.');
      r.win('Vesper withdraws.');
    },
  },
  {
    id: 'weight', name: 'The Weight', where: 'Hob and Ingle, two hours before the pass', par: 420, reward: 6, radius: 44, seed: 128, backdrop: 'both', final: true,
    brief: [
      'This is the last push. The Weight is a moon with an engine on it. When it burns, its gravity pulls Hob the last few hundred kilometers toward Ingle, and the two will touch.',
      'It must burn for almost five minutes. It is the brightest thing in the sky, and the Quiet will send everything that they still have awake.',
      'Then it is done, whichever way it goes. I wanted to say that it has been good to be warm with you. Tallow.',
    ],
    start: { x: -3, y: -6, a: 0.4, T: 340 },
    setup(r, w) {
      w.glare = { a: -Math.PI / 2, width: 0.8, k: 5 };
      r.moon = w.addRock(0, 0, 3.6, { weight: true });
      belt(w, 10, -30, -24, 30, 26, 0.9, 2.4, [[0, 0, 9]]);
      r.eng = r.friend('tender', -4.6, 0.6, { passive: true, radOpen: true, hold: true }, { name: 'The Weight\'s engine', T: 1200, a: Math.PI / 2, hpScale: 1.5 });
      r.eng.spec = { ...r.eng.spec, fixed: true, idle: 3.2, len: 1.6 }; r.eng.engine = true; r.eng.ai.path = null;
    },
    *script(r, w) {
      const t = r.eng, W = 285;
      const ob = r.objective('w', 'Keep the engine of the Weight alive until the burn ends', { ship: t, always: true, goal: 'guard', progress: 0, clock: W });
      r.go((function* () { yield () => !t.alive; r.lose('The engine is destroyed. Hob and Ingle will pass, and not touch.'); })());
      const t0 = w.t;
      r.go((function* () { yield () => { ob.clock = Math.max(0, W - (w.t - t0)); ob.progress = (w.t - t0) / W; return w.t - t0 > W; }; r.flags.end = true; })());
      const wave = (list, ang) => list.map((h, i) => { const a = ang + (i - (list.length - 1) / 2) * 0.22, s = r.enemy(h, Math.cos(a) * 38, Math.sin(a) * 38, { path: [[0, 5]], speed: 0.7 }, { T: 560, a: a + Math.PI }); s.ai.last = { x: 0, y: 0, vx: 0, vy: 0, t: w.t }; s.ai.quarry = t; return s; });
      yield* r.speak(T, 'Burning. Less than five minutes. Stay close to the moon, it hides your back.');
      yield r.wait(6);
      const a = wave(['shade', 'mote'], 0.5);
      yield () => a.every(s => !s.alive) || w.t > 70;
      yield* r.speak(T, 'More, from the west. A Pall, and something with it.');
      const b = wave(['pall', 'mote'], 3.0);
      yield () => (b.every(s => !s.alive) && w.t > 95) || w.t > 140;
      const me = r.player; me.blocks += 2; if (me.spec.weapons.includes('dart')) me.darts += 2; me.hp = Math.min(me.hpMax, me.hp + me.hpMax * 0.3); me.radHp = [1, 1]; w.emit('resupply', {});
      yield* r.speak(T, 'I am close enough to help once. Here are blocks and plates, still warm from my own hull.');
      const c = wave(['shade', 'mote'], 1.6);
      yield* r.speak(T, 'A Shade from the north, with a Mote beside it. They are not even trying to hide. I think that these are volunteers.');
      if (!r.opts.taperLost) r.go((function* () { yield r.wait(12); const q = r.friend('wick', -30, -18, { path: [[-5, -5]], speed: 0.8 }, { name: 'Taper', a: 0.5 }); yield* r.speak(P, 'I asked the ones in the Vault. It took them most of a year to answer. They said: go and see.'); })());
      yield () => (c.every(s => !s.alive) && w.t > 170) || w.t > 200;
      const v = r.enemy('vesper', 32, 12, { path: [[6, 6]], speed: 0.6 }, { T: 500, a: 3.4, hpScale: 0.6 }); v.ai.last = { x: 0, y: 0, vx: 0, vy: 0, t: w.t }; r.v = v;
      yield* r.speak(V, 'I came myself. I did not want to send anyone else to this.');
      yield () => r.flags.end;
      r.done('w');
      for (const s of r.hostiles()) { s.ai.passive = true; s.ai.path = null; s.ai.hold = true; s.spec = { ...s.spec, weapons: [] }; }
      r.player.invulnerable = true; r.eng.invulnerable = true; w.slugs.length = 0; w.dartList.length = 0;
      yield r.wait(1.5);
      r.flags.calm = true;
      if (v.alive) { yield* r.speak(V, 'It is enough. Stop shooting, all of you. The burn is over, and the last word is with the one who holds the engine.'); }
      else yield* r.speak(P, 'They have stopped. All of them. They are waiting for you to say it.');
      yield* r.speak(v.alive ? V : P, 'One more second of thrust, and they touch. One second against, and they pass. I cannot reach the switch. You can.');
      yield r.ask('Hob and Ingle are two hours from their closest pass.', [
        { id: 'light', label: 'Let them touch', text: 'One star, for ten trillion years. The Vault will melt, and its people will have to wake up.' },
        { id: 'dark', label: 'Let them pass', text: 'No star. Two warm worlds, spent slowly, for longer than there is a number for.' },
      ]);
      r.flags.ending = r.choice.pick;
      r.win(r.choice.pick === 'light' ? 'They touch.' : 'They pass.');
    },
  },
];

export const missionById = id => MISSIONS.find(m => m.id === id);

// Skirmish: the player chooses the field and the enemy.
export const FIELDS = {
  rocks: { name: 'Rubble', text: 'Many rocks to hide behind.' },
  ash: { name: 'Warm dust', text: 'Three dust clouds that blind every sensor.' },
  grain: { name: 'The grain', text: 'A tiny black hole bends all paths.' },
  fire: { name: 'Over Hob', text: 'Whoever looks south sees only glare.' },
  open: { name: 'Open sky', text: 'There is nothing here. Good luck.' },
};
export const FOES = {
  one: { name: 'One Shade', list: ['shade'], text: 'An even fight.' },
  two: { name: 'Two Shades', list: ['shade', 'shade'], text: 'Keep them apart.' },
  lancer: { name: 'Pall and pickets', list: ['pall', 'mote', 'mote'], text: 'You cannot dodge a lance.' },
  cruiser: { name: 'Sexton', list: ['sexton'], text: 'Strong, slow, and hot for a long time.' },
  pack: { name: 'A hunting pack', list: ['shade', 'pall', 'mote', 'mote'], text: 'Put out their eyes first.' },
  vesper: { name: 'Vesper', list: ['vesper'], text: 'What you see is probably a block.' },
  night: { name: 'The long night', list: null, text: 'Waves without end. Each wave you survive gives you a block, two darts and some hull.' },
};
const NIGHT = [['mote', 'mote'], ['shade'], ['mote', 'mote', 'mote'], ['pall', 'mote'], ['shade', 'shade'], ['sexton'], ['pall', 'shade', 'mote'], ['pall', 'pall'], ['shade', 'shade', 'shade'], ['vesper'], ['sexton', 'shade'], ['sexton', 'pall', 'mote', 'mote']];

export function skirmish(field, foe, seed) {
  return {
    id: 'skirmish', name: foe === 'night' ? 'The long night' : 'Skirmish', where: FIELDS[field].name, radius: 40, seed, skirmish: true, foe, field, backdrop: field === 'fire' ? 'hob' : null,
    brief: [], start: field === 'grain' ? { x: -26, y: 0, a: -1.57, vy: -0.44, T: 340 } : { x: -26, y: 0, a: 0, T: 340 },
    setup(r, w) {
      if (field === 'rocks') belt(w, 18, -26, -26, 30, 26, 0.8, 3, [[-26, 0, 6], [24, 0, 5]]);
      if (field === 'ash') { w.ash.push({ x: -6, y: 9, r: 8 }, { x: 8, y: -8, r: 8 }, { x: 18, y: 12, r: 6 }); belt(w, 6, -20, -22, 24, 22, 0.8, 2, [[-26, 0, 6]]); }
      if (field === 'fire') { w.glare = { a: -Math.PI / 2, width: 0.75, k: 8 }; belt(w, 7, -24, -20, 26, 24, 0.9, 2.2, [[-26, 0, 6]]); }
      if (field === 'grain') { const gm = 5; w.wells.push({ x: 0, y: 0, gm }); for (const [rad, ph, s] of [[9, 0.4, 0.8], [14, 2.2, 1.2], [19, 4.1, 1.3], [24, 5.9, 1.5]]) w.addRock(0, 0, s, { orbit: { x: 0, y: 0, r: rad, p: ph, n: Math.sqrt(gm / rad ** 3) } }); }
    },
    *script(r, w) {
      const put = list => list.map((h, i) => { const a = foe === 'night' ? w.rng.range(-3.14, 3.14) : (i - (list.length - 1) / 2) * 0.35, d = 30; const x = Math.cos(a) * d, y = Math.sin(a) * d;
        const gm = w.wells.length ? w.wells[0].gm : 0, v = gm ? Math.sqrt(gm / d) : 0;
        return r.enemy(h, x, y, gm ? { orbit: { x: 0, y: 0, gm, r: 14 + i * 5 } } : { path: [[w.rng.range(-14, 14), w.rng.range(-14, 14)], [w.rng.range(-14, 14), w.rng.range(-14, 14)], [w.rng.range(-14, 14), w.rng.range(-14, 14)]], speed: 0.45 }, { vx: -Math.sin(a) * v, vy: Math.cos(a) * v }); });
      yield r.wait(0.5);
      if (foe !== 'night') { const e = put(FOES[foe].list); e.forEach((s, i) => { r.objective('e' + i, 'Destroy the ' + s.spec.name, { ship: s, area: 16, goal: 'kill' }); r.go((function* () { yield () => !s.alive; r.done('e' + i); })()); }); yield allDead(e); yield r.wait(1.5); r.win('The field is yours.'); return; }
      for (let n = 0; ; n++) {
        r.wave = n + 1;
        const list = n < NIGHT.length ? NIGHT[n] : [...NIGHT[n % NIGHT.length], ...NIGHT[(n * 5 + 1) % 6]];
        const e = put(list);
        r.objective('n', `Wave ${n + 1}: destroy ${list.length === 1 ? 'the ' + e[0].spec.name : 'all ' + list.length + ' ships'}`, { goal: 'kill', ships: e, area: 14 });
        yield allDead(e);
        r.cleared = n + 1;
        const p = r.player; p.blocks = Math.min(p.spec.blocks + 1, p.blocks + 1); if (p.spec.weapons.includes('dart')) p.darts = Math.min(p.spec.darts + 2, p.darts + 2); p.hp = Math.min(p.hpMax, p.hp + p.hpMax * 0.22); p.radHp = p.radHp.map(q => Math.min(1, q + 0.3)); p.gas = Math.min(p.spec.gas, p.gas + 0.3);
        w.emit('resupply', {});
        yield r.wait(5);
      }
    },
  };
}

// Contracts: short missions that a seed builds. The same seed gives the same contract, so each day has one for everyone.
const FOE_COST = { mote: 1, shade: 3, pall: 3, cairn: 2, sexton: 5 };
function foes(rng, budget, pool) { const out = []; let g = 0; while (budget > 0 && g++ < 40) { const h = rng.pick(pool); if (FOE_COST[h] <= budget) { out.push(h); budget -= FOE_COST[h]; } else if (pool.every(p => FOE_COST[p] > budget)) break; } return out; }
const PLACE = [['The', 'Old', 'Far', 'Lost', 'Last', 'Low', 'Long', 'Broken'], ['Meridian', 'Anvil', 'Lamp', 'Harbor', 'Orchard', 'Candle', 'Ferry', 'Granary', 'Bell', 'Kitchen', 'Ladder', 'Mill']];
export function contract(seed, tier = 1) {
  const g = new Rng(seed * 7919 + 13), type = g.pick(['hunt', 'walk', 'convoy', 'guard']), field = type === 'hunt' ? g.pick(['rocks', 'ash', 'fire', 'grain']) : g.pick(['rocks', 'ash', 'fire']), T_ = tier;
  const place = g.pick(PLACE[0]) + ' ' + g.pick(PLACE[1]), base = skirmish(field, 'one', seed);
  const TEXT = { hunt: ['Clear the field', 'Ships of the Quiet are waiting here. Nobody else is close enough to go.'], walk: ['Listen', 'There is a relay on the far side. Reach it, stay near it and listen. You do not have to fight.'], convoy: ['Stop the Urn', 'A heat tanker crosses the field with an escort. It must not reach the other side.'], guard: ['Keep it alive', 'A tender has to cool here with all panels open. Keep it alive until it is done.'] }[type];
  return {
    ...base, id: 'contract', name: place, where: `${TEXT[0]}, ${FIELDS[field].name.toLowerCase()}, level ${tier}`, contract: true, seed, tier, type, field, brief: [TEXT[1]], radius: 44,
    start: type === 'guard' ? { x: -3, y: -3, a: 0.4, T: 340 } : type === 'convoy' ? { x: -4, y: -24, a: 1.57, T: 340 } : { ...base.start, x: type === 'walk' ? -36 : -26, vx: type === 'walk' ? 0.25 : 0 },
    setup(r, w) {
      base.setup(r, w); if (type === 'walk' || type === 'guard') belt(w, 8, -26, -24, 26, 24, 0.9, 2.6, [[-36, 0, 6], [0, 0, 8], [32, 0, 6]]);
      if (type === 'guard') { w.rocks = w.rocks.filter(k => hyp(k.x, k.y) > k.r + 6); r.t = r.friend('tender', 0, 0, { passive: true, radOpen: true, hold: true }, { T: 1500, a: 0.4, name: 'Tender' }); r.t.ai.path = null; }
      if (type === 'convoy') { w.rocks = w.rocks.filter(k => Math.abs(k.y - 6) > k.r + 3); r.urn = r.enemy('urn', -40, 6, { path: [[0, 6], [48, 6]], speed: 0.23, passive: true, breathe: 32, exhale: 10 }, { a: 0, vx: 0.2 }); }
      if (type === 'walk') { const n = w.rng; for (let i = 0; i < 2 + T_; i++) { const x = -18 + 44 * (i + 0.5) / (2 + T_), y = n.range(-13, 13); r.enemy('mote', x, y, { path: [[x, y], [x + n.range(-5, 5), y + n.range(-7, 7)], [x + n.range(-5, 5), y + n.range(-7, 7)]], speed: 0.12 }); } for (let i = 0; i < Math.ceil(T_ / 2); i++) r.enemy('cairn', n.range(-8, 18), n.range(8, 18) * (i % 2 ? 1 : -1)); w.rocks = w.rocks.filter(k => w.ships.every(s => hyp(s.x - k.x, s.y - k.y) > k.r + 2.5)); }
    },
    *script(r, w) {
      const p = r.player, n = w.rng; yield r.wait(0.8);
      if (type === 'hunt') {
        const list = foes(n, 2 + T_ * 2, T_ < 2 ? ['mote', 'shade'] : T_ < 4 ? ['mote', 'shade', 'pall'] : ['mote', 'shade', 'pall', 'sexton']), gm = w.wells.length ? w.wells[0].gm : 0;
        const e = list.map((h, i) => { const a = n.range(-1.5, 1.5), d = n.range(18, 32), x = Math.cos(a) * d, y = Math.sin(a) * d, v = gm ? Math.sqrt(gm / d) : 0; return r.enemy(h, x, y, gm ? { orbit: { x: 0, y: 0, gm, r: 12 + i * 4 } } : { path: [[x, y], [x + n.range(-12, 6), y + n.range(-12, 12)], [x + n.range(-12, 6), y + n.range(-12, 12)]], speed: 0.3 }, { vx: -Math.sin(a) * v, vy: Math.cos(a) * v }); });
        e.forEach((s, i) => { r.objective('e' + i, 'Destroy the ' + s.spec.name, { ship: s, area: 11, goal: 'kill' }); r.go((function* () { yield () => !s.alive; r.done('e' + i); })()); }); yield allDead(e); yield r.wait(1.5); r.win('The field is empty.');
      } else if (type === 'walk') {
        r.objective('go', 'Drift within 3 km of the relay', { x: 32, y: 0, r: 3, goal: 'goto', stealth: true }); r.objective('ghost', 'Optional: do not let them get a track on you', { opt: true }); r.go((function* () { yield () => r.seenTime > 1.5; r.miss('ghost'); })());
        yield () => near(p, 32, 0, 3.2); r.done('go'); const ob = r.objective('listen', 'Stay within 4 km and listen', { x: 32, y: 0, r: 4, goal: 'hold', progress: 0 }); let t = 0; yield () => { if (near(p, 32, 0, 4)) t += 1 / 60; ob.progress = Math.min(1, t / 12); return t >= 12; }; r.done('listen'); r.win('You heard enough.');
      } else if (type === 'convoy') {
        const list = foes(n, 1 + T_ * 2, T_ < 3 ? ['shade', 'mote'] : ['shade', 'pall', 'mote']); list.forEach((h, i) => r.enemy(h, -40 + n.range(-4, 5), 6 + (i % 2 ? 1 : -1) * (4 + i), { follow: r.urn, off: [n.range(-4, 5), (i % 2 ? 1 : -1) * (4 + i * 0.7)] }, { a: 0, vx: 0.2 }));
        r.objective('urn', 'Destroy the Urn before it leaves the field', { ship: r.urn, always: true, goal: 'kill' }); r.go((function* () { yield () => r.urn.alive && r.urn.x > 41; r.lose('The Urn left the field.'); })()); yield () => !r.urn.alive; r.done('urn'); yield r.wait(2); r.win('The Urn is gone.');
      } else {
        const W = 130 + T_ * 20, ob = r.objective('t', 'Keep the tender alive until it is cool', { ship: r.t, always: true, goal: 'guard', progress: 0, clock: W }); r.go((function* () { yield () => !r.t.alive; r.lose('The tender is lost.'); })());
        r.go((function* () { for (let k = 0; ; k++) { yield r.wait(k ? 42 : 5); if (w.t > W - 30) return; const list = foes(n, 1 + T_ + k, T_ < 3 ? ['mote', 'shade'] : ['mote', 'shade', 'pall']), a0 = n.range(-3.1, 3.1); list.slice(0, 3).forEach((h, i) => { const a = a0 + i * 0.25, s = r.enemy(h, Math.cos(a) * 36, Math.sin(a) * 36, { path: [[0, 0]], speed: 0.7 }, { T: 560, a: a + 3.14 }); s.ai.last = { x: 0, y: 0, vx: 0, vy: 0, t: w.t }; s.ai.quarry = r.t; }); } })());
        yield () => { ob.clock = Math.max(0, W - w.t); ob.progress = w.t / W; return w.t > W; }; r.done('t'); r.win('The tender is cool.');
      }
    },
  };
}
