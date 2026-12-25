// Side files: short puzzles with one idea each.
(function (root) {
  const LL = root.LL, DT = LL.DT, rad = Math.PI / 180;
  const at = (r, d) => ({ x: +(r * Math.cos(d * rad)).toFixed(2), y: +(r * Math.sin(d * rad)).toFixed(2) });
  const B = (id, name, kind, r, d) => Object.assign({ id, name, kind }, at(r, d));
  const K = (id, n, x, y, o) => Object.assign({ id, name: 'Kestrel ' + n, cls: 'kestrel', x, y }, o);
  const SUN = { id: 'sun', name: 'Sun', kind: 'sun', x: 0, y: 0 }, CERES = B('ceres', 'Ceres', 'rock', 23, 0), MARS = B('mars', 'Mars', 'mars', 12.7, 150);
  const ST = { x: 23, y: 0, name: 'Ceres Control', body: 'ceres' }, SH = [{ x: 0, y: 0, r: 3 }];
  Object.assign(LL.GOALS, {
    hearAt(w, g) { // one mark must reach each listener at its own time
      for (const s of w.signals) if (s.kind === 'mark' && g.at.every((id, i) => s.got[id] !== undefined && Math.abs(s.got[id] - g.t[i]) <= g.tol)) { w.goalDone(g, w.ent(g.at[0])); return; }
      if (w.t > Math.max(...g.t) + 200 && !g.failKnown) g.failKnown = 'No mark reached both listeners at the right times.';
    },
    twin(w, g) { const [a, b] = w.probes, c = w.ent(g.at); if (w.t > 60 && [a, b].every(p => Math.hypot(p.x - c.x, p.y - c.y) < 0.4 && Math.hypot(p.vx, p.vy) < 0.004)) { const d = b.tau - a.tau; g.have = d; if (d >= g.need) w.goalDone(g, a); } },
    gate(w, g) { const e = w.ent(g.what), q = w.ent(g.at); if (Math.hypot(e.x - q.x, e.y - q.y) < g.r) { const p = w.probes.slice().sort((a, b) => LL.dist(a, e) - LL.dist(b, e))[0]; w.goalDone(g, p); } }
  });
  LL.EXTRA = [
    { id: 'pods', extra: true, act: 1, title: 'Two pods', tools: ['go', 'catch', 'wait', 'stop'], view: { x: 22, y: 0, r: 46 }, orderLimit: 2, deadline: 1500, lateText: 'A pod is too far away.',
      brief: ['Two cargo pods drift apart. You have one Kestrel and two messages.', 'A probe can carry one pod. If it stops at the depot, it leaves the pod there and can go for the next one.', 'Which pod do you take first?'],
      map: { station: ST, bodies: [SUN, MARS, CERES, B('jup', 'Jupiter depot', 'jupiter', 43.3, 0)], shadows: SH, probes: [K('k1', 1, 36, 6, { fuel: 3 })], things: [{ id: 'a', name: 'Pod A', icon: 'pod', x: 34, y: 22, vx: -0.03, vy: 0.018 }, { id: 'b', name: 'Pod B', icon: 'pod', x: 30, y: -26, vx: 0.012, vy: -0.012 }] },
      goals: [{ id: 'a', kind: 'bring', what: 'a', at: 'jup', text: 'Pod A at Jupiter depot' }, { id: 'b', kind: 'bring', what: 'b', at: 'jup', text: 'Pod B at Jupiter depot' }],
      stars: { orders: 1, time: 1180 }, done: 'Both pods are home, and you spoke once.' },
    { id: 'thunder', extra: true, act: 1, title: 'Thunder', tools: ['go', 'wait', 'mark', 'stop'], view: { x: 24, y: 2, r: 44 }, focus: ['a', 'b'],
      brief: ['Two listeners wait for one mark. Alpha must hear it at 06:00, and Beta must hear the same mark at 06:30.', 'One Kestrel sends the mark. The place decides the difference between the two times. The Wait decides the rest.', 'The limits are 2 minutes.'],
      map: { station: ST, bodies: [SUN, MARS, CERES], shadows: [], probes: [K('k1', 1, 32, -18), { id: 'a', name: 'Alpha', cls: 'heron', fixed: true, x: 2, y: 24 }, { id: 'b', name: 'Beta', cls: 'heron', fixed: true, x: 46, y: 20 }] },
      goals: [{ id: 'g', kind: 'hearAt', at: ['a', 'b'], t: [360, 390], tol: 2, text: 'Alpha hears it at 06:00, Beta at 06:30' }], stars: { orders: 1, time: 430 }, done: 'One sound, two times. You chose both.' },
    { id: 'storm', extra: true, act: 1, title: 'Between two storms', tools: ['go', 'pass', 'wait', 'shield', 'stop'], view: { x: 4, y: 10, r: 48 }, orderLimit: 1, deadline: 1100,
      brief: ['The forecast is exact today: flashes at 03:00 and 08:30. The particles follow at 0.4 c, and each storm lasts 2 hours at any one place.', 'Kestrel 5 has no reflex, and you have one message. Bring it from Mars to Hektor.', 'Its shield must be up when the particles go by. The engine stops while the shield is up, but a probe that moves keeps its speed. A Pass step ends while the probe still flies.'],
      map: { station: ST, bodies: [SUN, MARS, CERES, B('hek', 'Hektor', 'rock', 43.3, 60)], shadows: [], probes: [K('k5', 5, ...Object.values(at(12.7, 150)))], flares: [{ t0: 180, x: 0, y: 0 }, { t0: 510, x: 0, y: 0 }] },
      goals: [{ id: 'a', kind: 'visit', at: 'hek', text: 'Kestrel 5 at Hektor' }, { id: 'b', kind: 'alive', text: 'Keep Kestrel 5 alive' }], stars: { orders: 1, time: 620 }, done: 'It flew through the first storm with its eyes closed.' },
    { id: 'deaf', extra: true, act: 2, title: 'Hard of hearing', tools: ['go', 'catch', 'wait', 'stop'], view: { x: 26, y: 0, r: 52 }, deadline: 1400,
      brief: ['A rock hit the antenna of Kestrel 6. Now its radio works only over 12 light-minutes.', 'You are too far away to talk to it. Heron 1 can come near, and it repeats what it hears.', 'Bring Kestrel 6 home to Ceres. It moves, so Heron 1 must go to the right place.'],
      map: { station: ST, bodies: [SUN, MARS, CERES, B('jup', 'Jupiter', 'jupiter', 43.3, 30)], shadows: SH, probes: [{ id: 'h1', name: 'Heron 1', cls: 'heron', x: 30, y: -12, fuel: 2.4 }, K('k6', 6, 52, 34, { vx: -0.045, vy: 0.028, rx: 12 })] },
      goals: [{ id: 'a', kind: 'visit', by: 'k6', at: 'ceres', text: 'Kestrel 6 at Ceres' }], start(w) { w.ent('k6').known = { tr: 0, live: false }; }, stars: { orders: 2, time: 900 }, done: 'Heron 1 came close and said it slowly.' },
    { id: 'twins', extra: true, act: 2, title: 'Twins', tools: ['go', 'pass', 'waitdt', 'stop'], view: { x: 60, y: 0, r: 100 }, orderLimit: 4, noClock: true, deadline: 1500,
      brief: ['Kestrel 1 and Kestrel 2 have equal clocks. One stays at Ceres. Send the other one away and bring it back.', 'A clock that travels runs slow. When both probes stand at Ceres again, the clock of Kestrel 1 must be at least 40 minutes behind.', 'Speed matters much more than distance, and the tank is not large.'],
      map: { station: ST, bodies: [SUN, MARS, CERES, B('jup', 'Jupiter', 'jupiter', 43.3, -40), B('sat', 'Saturn', 'saturn', 79.7, 20), B('ura', 'Uranus', 'uranus', 159.7, -8)], shadows: SH, probes: [K('k1', 1, 23, 0, { fuel: 3 }), K('k2', 2, 23, 0)] },
      goals: [{ id: 'a', kind: 'twin', at: 'ceres', need: 40, text: 'Kestrel 1 back at Ceres, 40 min younger' }], stars: { orders: 1, time: 1100 }, done: 'They were equal this morning. Now one is younger, and that is not a figure of speech.' },
    { id: 'picture', extra: true, act: 3, title: 'Behind its picture', tools: ['go', 'pass', 'wait', 'stop'], view: { x: 90, y: 0, r: 170 },
      brief: ['A splinter of the Visitor comes in at 0.85 c. When you see it, it is already most of the way here.', 'Get one Kestrel within 5 light-minutes of it. You will not get a second try.', 'The picture on your chart is slow. Look at the dashed outline, or better, at the track.'],
      map: { station: ST, bodies: [SUN, MARS, CERES, B('jup', 'Jupiter', 'jupiter', 43.3, 50), B('sat', 'Saturn', 'saturn', 79.7, -30)], shadows: [], probes: [K('k1', 1, 60, 30), K('k2', 2, 10, -22)], things: [{ id: 's', name: 'Splinter', icon: 'stone', x: 300, y: 66, vx: -0.8366, vy: -0.15 }] },
      goals: [{ id: 'a', kind: 'scan', at: 's', need: 1, r: 5, text: 'One close picture of the splinter' }], step(w) { const e = w.ent('s'); if (e.x < -90 && w.t > 700) w.goals[0].failKnown = 'The splinter is gone.'; }, stars: { orders: 1, time: 480 }, done: 'One frame. It is sharp, and it is a window.' },
    { id: 'herd', extra: true, act: 2, title: 'The shepherd', tools: ['go', 'pass', 'wait', 'stop'], view: { x: 80, y: 6, r: 74 }, deadline: 2400,
      brief: ['A second Runner. This time we have no nets. We have a dock, and an animal that runs from fire.', 'Push the Runner into the dock ring at Titan 2. It runs away from each engine flame that comes toward it.', 'You see where it was. It sees where your flame was.'],
      map: { station: { x: 79.7, y: 0, name: 'Titan Control', body: 'sat' }, bodies: [SUN, B('sat', 'Titan', 'saturn', 79.7, 0), Object.assign({ id: 'dock', name: 'Dock ring', kind: 'site' }, { x: 122, y: 24 })], shadows: SH, zones: [], probes: [K('k1', 1, 58, 4, { fuel: 4 }), K('k2', 2, 84, -30, { fuel: 4 })], things: [{ id: 'r', name: 'Runner', icon: 'seed', x: 88, y: 12, a: 0.0015, top: 0.18, ai: 'runner' }] },
      goals: [{ id: 'a', kind: 'gate', what: 'r', at: 'dock', r: 5, text: 'The Runner within 5 light-minutes of the dock' }], step(w) { const e = w.ent('r'); if (Math.hypot(e.x - 90, e.y) > 170) w.goals[0].failKnown = 'The Runner is gone.'; }, stars: { orders: 3, time: 900 }, done: 'It went in by itself. It thinks that this was its idea.' },
    { id: 'oneear', extra: true, act: 2, title: 'One good ear', tools: ['go', 'wait', 'stop'], view: { x: 30, y: 6, r: 62 }, hyper: true, keepCurves: true, deadline: 1800,
      brief: ['Another pulse, once each hour. This time you have Ceres and one Kestrel: two ears, and so only one curve.', 'The source does not move. If the Kestrel moves and listens again, the next pulse gives a different curve. The chart keeps the last three.', 'Find the source.'],
      map: { station: ST, bodies: [SUN, MARS, CERES, B('jup', 'Jupiter', 'jupiter', 43.3, -70)], shadows: SH, probes: [K('k1', 1, 4, 26, { fuel: 3 })], things: [{ id: 's', name: 'Unknown', icon: 'seed', dark: true, x: 62, y: 33, ai: 'pulser', t0: 15, every: 60 }] },
      goals: [{ id: 'a', kind: 'find', at: 's', text: 'Find the source of the pulses' }], stars: { orders: 2, time: 760 }, done: 'Two ears and some patience are as good as three.' }
  ];
  void DT;
})(typeof window !== 'undefined' ? window : globalThis);
