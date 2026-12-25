// The campaign maps. Positions use real distances from the Sun, in light-minutes.
(function (root) {
  const LL = root.LL, DT = LL.DT;
  const SUN = { id: 'sun', name: 'Sun', kind: 'sun', x: 0, y: 0 };
  const at = (r, deg) => ({ x: +(r * Math.cos(deg * Math.PI / 180)).toFixed(2), y: +(r * Math.sin(deg * Math.PI / 180)).toFixed(2) });
  const body = (id, name, kind, r, deg, extra) => Object.assign({ id, name, kind }, at(r, deg), extra);
  const K = (id, n, x, y, o) => Object.assign({ id, name: 'Kestrel ' + n, cls: 'kestrel', x, y }, o);
  const CERES = { x: 23, y: 0, name: 'Ceres Control', body: 'ceres' };
  const TITAN = { x: 79.7, y: 0, name: 'Titan Control', body: 'saturn' };
  const TRITON = { x: 250, y: 0, name: 'Triton Control', body: 'neptune' };
  const inner = [SUN, body('mars', 'Mars', 'mars', 12.7, 150), body('ceres', 'Ceres', 'rock', 23, 0)];
  const SHADOW = [{ x: 0, y: 0, r: 3 }];

  // ---- extra goal kinds
  Object.assign(LL.GOALS, {
    net(w, g) { // a slow probe within the reach of its net
      const e = w.ent(g.at);
      for (const p of w.probes) if (!p.dead && !p.cargo && !e.carrier && Math.hypot(p.x - e.x, p.y - e.y) < 1.2 && Math.hypot(p.vx, p.vy) < 0.02) {
        w.hold(p, e); p.prog = []; p.pc = 0; w.snap(p); w.goalDone(g, p); return;
      }
    },
    sync(w, g) { // marks from different probes that reach one place together
      const hits = {};
      for (const s of w.signals) if (s.kind === 'mark' && s.got[g.at] !== undefined && (!g.answer || (w.ent(s.src).heard.call || 1e9) < s.t)) (hits[s.src] = hits[s.src] || []).push(s.got[g.at]);
      const ids = Object.keys(hits); g.have = 0;
      for (const id of ids) for (const t0 of hits[id]) {
        const n = ids.filter(q => hits[q].some(t => t >= t0 - 1e-6 && t <= t0 + g.tol)).length;
        if (n > g.have) g.have = n;
      }
      if (g.have >= g.need && (!g.before || w.t < g.before)) { const e = w.ent(g.at); w.goalDone(g, e.id && e.reports ? e : w.probes[0]); }
    },
    scan(w, g) { // close passes of a fast object, by different probes
      const e = w.ent(g.at); g.by = g.by || {};
      for (const p of w.probes) if (!p.dead && !g.by[p.id]) {
        const rx = p.x - e.x, ry = p.y - e.y;
        if (LL.segDist(0, 0, rx, ry, rx - (p.vx - e.vx) * DT, ry - (p.vy - e.vy) * DT) < g.r) {
          g.by[p.id] = 1; g.have++; w.report(p, 'scan', p.name + ' took close pictures (' + g.have + ' of ' + g.need + ')');
          if (g.have >= g.need) w.goalDone(g, p);
        }
      }
    },
    markAt(w, g) { // a mark sent by a rider at a set time
      const e = w.ent(g.on);
      for (const s of w.signals) if (s.kind === 'mark' && !s.judged) {
        s.judged = 1; const p = w.ent(s.src);
        if (p.cargo !== e) continue;
        const err = s.t - g.t;
        if (Math.abs(err) <= g.tol) { g.err = err; w.goalDone(g, p); return; }
        w.report(p, 'miss', p.name + ' spoke ' + LL.dur(Math.abs(err)) + (err < 0 ? ' too early' : ' too late'));
      }
      if (w.t > g.t + g.tol + e.x * 0 + 1 && !g.missT) g.missT = w.t;
      if (g.missT && w.t > g.missT + 300) g.failKnown = 'The listener did not speak at ' + LL.clock(g.t) + '.';
    }
  });

  LL.GOALS.bring = function (w, g) {
    const e = w.ent(g.what), b = w.ent(g.at), p = e.carrier;
    if (p && Math.hypot(e.x - b.x, e.y - b.y) < 0.3 && Math.hypot(e.vx, e.vy) < 0.004) { w.goalDone(g, p); if (!w.m.watch) { e.carrier = null; p.cargo = null; w.snap(p); } }
  };

  // ---- minds of other things
  Object.assign(LL.AI, {
    pulser(w, e) { // sends a radio pulse at a fixed interval
      if (e.quiet) return;
      const n = Math.floor((w.t - e.t0) / e.every);
      if (w.t >= e.t0 && n >= (e.n || 0)) { e.n = n + 1; w.emit('pulse', e, { n: e.n }); }
    },
    runner(w, e) { // flees from what it sees, and it also sees only the past
      if (e.carrier) return;
      let fx = 0, fy = 0, threat = false;
      for (const p of w.probes) {
        const tr = LL.retard(e.x, e.y, w.t, p.hist), s = p.hist.at(tr);
        const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy) || 1e-6;
        const burning = (s.f & LL.FLAG.BURN) && d < 80, close = d < (e.sense || 7);
        const coming = (s.vx * dx + s.vy * dy) / d > 0.02;
        if ((burning && coming) || close) { threat = true; const k = 1 / (d * d); fx += dx / d * k; fy += dy / d * k; }
      }
      if (threat) { e.scared = w.t; const L = Math.hypot(fx, fy) || 1; e.fx = fx / L; e.fy = fy / L; }
      if (e.scared !== undefined && w.t - e.scared < (e.calm || 45)) { const u = e.top / Math.sqrt(1 - e.top * e.top); w.thrust(e, e.fx * u - e.ux, e.fy * u - e.uy); }
      else if (Math.hypot(e.ux, e.uy) > 1e-4) w.thrust(e, -e.ux, -e.uy);
    },
    stone(w, e) { // coasts, then brakes to stop at its settlement
      const b = w.ent(e.to), rx = b.x - e.x, ry = b.y - e.y, d = Math.hypot(rx, ry);
      if (e.landed) return;
      const g = 1 + e.a * d, ub = Math.sqrt(g * g - 1), u = Math.hypot(e.ux, e.uy);
      if (d < 0.05 && u < 0.03) { e.landed = true; e.x = b.x; e.y = b.y; LL.setV(e, 0, 0); w.report(e, 'land', e.name + ' stopped at ' + b.name + ', undamaged'); return; }
      if (e.braking || ub * 0.97 <= u) { if (!e.braking) { e.braking = true; w.report(e, 'brake', e.name + ' is braking'); } const ud = Math.min(ub * 0.95, d / DT, u); w.thrust(e, rx / d * ud - e.ux, ry / d * ud - e.uy); }
    },
    visitor(w, e) { // one course change at a set time
      if (e.turnT && w.t >= e.turnT && w.t < e.turnT + e.turnD) { e.burn = true; const g = e.g; LL.setV(e, e.vx, e.vy + e.turnV * DT / e.turnD); }
    }
  });
  LL.GOALS.stones = function (w, g) {
    const st = w.things.filter(e => e.ai === 'stone');
    g.have = st.filter(e => e.landed && e.known.tr >= w.t - 400).length;
    const known = st.filter(e => e.dead ? e.known.dead : e.landed && e.reports.some((r, i) => r.type === 'land' && i < e.rp)).length;
    const ok = st.filter(e => e.landed && e.reports.some((r, i) => r.type === 'land' && i < e.rp)).length;
    g.have = ok; w.score.stones = ok;
    if (known === st.length) { if (ok >= g.need) { g.done = g.known = true; g.doneT = w.t; } else g.failKnown = 'Only ' + ok + ' of 5 stones arrived.'; }
  };
  LL.GOALS.assign = function (w, g) { // each stone has an interceptor
    const have = new Set(), last = {}; for (const s of w.sent) last[s.id] = s.prog; // the station counts the orders that it sent
    for (const k in last) for (const o of last[k]) if (o.op === 'ram') have.add(o.id);
    g.have = have.size;
    if (g.have >= g.need) { g.done = true; g.known = true; g.doneT = w.t; }
    else if (w.t > g.by) g.failKnown = 'A stone had no interceptor at ' + LL.clock(g.by) + '.';
  };

  const M = LL.MISSIONS = [
    {
      id: 'first', act: 1, title: 'First order', place: 'Ceres',
      tools: ['go'], view: { x: 28, y: 16, r: 34 },
      brief: [
        'You have the desk at Ceres Control. Kestrel 1 waits near Jupiter, 21 light-minutes from you.',
        'Your radio is fast, but not faster than light. An order needs 21 minutes to get there. The answer needs time to come back.',
        'Send Kestrel 1 to the beacon at Hektor, and then to the depot at Jupiter.'
      ],
      map: { station: CERES, bodies: [...inner, body('hektor', 'Hektor', 'rock', 43.3, 60), body('jup', 'Jupiter depot', 'jupiter', 43.3, 0)], shadows: SHADOW,
        probes: [K('k1', 1, 39, 14)] },
      goals: [{ id: 'a', kind: 'visit', at: 'hektor', text: 'Kestrel 1 at Hektor' }, { id: 'b', kind: 'visit', at: 'jup', after: 'a', text: 'Then Kestrel 1 at Jupiter depot' }],
      stars: { orders: 1, time: 700 },
      coach: [
        { text: 'Click Kestrel 1 on the map, or its card at the left.', done: c => c.sel === 'k1' || c.sent > 0 },
        { text: 'Click Hektor. This adds the step "Go to Hektor" to your message.', done: c => c.draft.some(o => o.to === 'hektor') || c.sent > 0 },
        { text: 'You can add more steps to the same message. Click Jupiter depot too, then press Send (Enter).', done: c => c.sent > 0 },
        { text: 'The yellow ring is your message. It moves at the speed of light, and the dashed ring is the answer on its way back. Press Space to start time, or F to skip to the next news.', done: c => c.w.t > 30 },
        { text: 'The solid probe is what you see: old light. The dashed outline is where the computer expects the probe now.', done: c => c.w.goals[0].known },
        { text: 'You see each arrival only when its light comes back to you.', done: c => false }
      ],
      par: [['k1', w => [go(w, 'hektor'), go(w, 'jup')]]],
      done: 'Two arrivals, and you saw both of them late. That is the job.'
    },
    {
      id: 'where', act: 1, title: 'Where it was', place: 'Ceres',
      tools: ['go'], view: { x: 26, y: -4, r: 44 }, deadline: 700, lateText: 'The tug is out of reach.',
      brief: [
        'Tug Mule 4 lost its receiver. Its engine is off, and it crosses the lanes at 8 percent of light speed. It can\'t hear you.',
        'Put Kestrel 2 in front of it. Kestrel 2 has a net with a reach of 1.2 light-minutes, and it must stand still to use it.',
        'You see the tug where it was. Do not send the probe there.'
      ],
      map: { station: CERES, bodies: [...inner, body('jup', 'Jupiter depot', 'jupiter', 43.3, 0)], shadows: SHADOW,
        probes: [K('k2', 2, 43.3, 3)], things: [{ id: 'mule', name: 'Mule 4', icon: 'tug', x: -8, y: -34, vx: 0.078, vy: 0.022 }] },
      goals: [{ id: 'a', kind: 'net', at: 'mule', text: 'Net the runaway tug' }],
      stars: { orders: 1, time: 460 },
      coach: [
        { text: 'The dotted line is the track of the tug. Point at it to see when the tug will be there.', done: c => c.hoverTrack || c.sent > 0 },
        { text: 'Choose a place on the track that Kestrel 2 can reach before the tug. Compare the two times, then send.', done: c => c.sent > 0 },
        { text: 'The tug also moves while your order travels. The computer adds that time for you.', done: c => false }
      ],
      par: [['k2', w => [{ op: 'go', x: 17, y: -26.95 }]]],
      done: 'You aimed at empty space, and the tug came to it.'
    },
    {
      id: 'breath', act: 1, title: 'One breath', place: 'Ceres',
      tools: ['go', 'wait', 'stop'], view: { x: 26, y: 0, r: 46 }, orderLimit: 1, deadline: 1500,
      brief: [
        'Our big dish goes down for repair. You can send one message, and then nothing until tomorrow.',
        'Kestrel 3 must visit Hektor, Jupiter depot and Patroclus. Patroclus vents its reactor until 15:00. A probe that comes nearer than 4 light-minutes before 15:00 is lost.',
        'Put the full trip in one message. Use Wait to stay away until the vent is closed.'
      ],
      map: { station: CERES, bodies: [...inner, body('hektor', 'Hektor', 'rock', 43.3, 60), body('jup', 'Jupiter depot', 'jupiter', 43.3, 0), body('pat', 'Patroclus', 'rock', 43.3, -60)], shadows: SHADOW,
        zones: [{ x: 21.65, y: -37.5, r: 4, until: 900, text: 'vent until 15:00' }], probes: [K('k3', 3, 30, 20)] },
      goals: [{ id: 'a', kind: 'visit', at: 'hektor', text: 'Visit Hektor' }, { id: 'b', kind: 'visit', at: 'jup', text: 'Visit Jupiter depot' }, { id: 'c', kind: 'visit', at: 'pat', text: 'Visit Patroclus after 15:00' }],
      step(w) { if (w.t < 900) for (const p of w.probes) if (Math.hypot(p.x - 21.65, p.y + 37.5) < 4) w.kill(p, 'reactor vent'); },
      news(w, n) { if (n.type === 'lost') w.goals[2].failKnown = 'Kestrel 3 flew into the reactor vent.'; },
      stars: { orders: 1, time: 1130 },
      coach: [
        { text: 'Build the full trip first. Click the places in order.', done: c => c.draft.filter(o => o.op === 'go').length >= 2 || c.sent > 0 },
        { text: 'Add a Wait step before Patroclus. Click a step in the list to change its time or move it.', done: c => c.draft.some(o => o.op === 'wait') || c.sent > 0 },
        { text: 'Kestrel 3 needs time to fly, so it can leave before 15:00. The times on the map show each arrival.', done: c => c.sent > 0 },
        { text: 'Now you can only watch.', done: c => false }
      ],
      par: [['k3', w => [go(w, 'hektor'), go(w, 'jup'), { op: 'wait', kind: 'clock', t: 720 }, go(w, 'pat')]]],
      done: 'One message, one day of flight, and no second chance. Good plan.'
    },
    {
      id: 'flash', act: 1, title: 'The flash', place: 'Ceres',
      tools: ['go', 'wait', 'shield', 'reflex', 'stop'], view: { x: 14, y: 6, r: 48 }, deadline: 1740,
      brief: [
        'The Sun is active. Three Kestrels must each watch it for 8 hours, and a storm is likely today.',
        'A solar storm has two parts. The flash moves at light speed. The particles follow at 0.4 c, and they kill a probe that has no shield up. At any one place they fly by for 2 hours.',
        'You see the flash 23 minutes late. For Kestrel 4, near the Sun, your warning will be too late. Give each probe a reflex: when it sees the flash, it raises its shield by itself.'
      ],
      map: { station: CERES, bodies: [...inner, body('jup', 'Jupiter', 'jupiter', 43.3, 20), body('s1', 'Site A', 'site', 9, 215), body('s2', 'Site B', 'site', 26, 100), body('s3', 'Site C', 'site', 41, 45)], shadows: SHADOW,
        probes: [K('k4', 4, ...Object.values(at(9, 215))), K('k5', 5, 10, 34), K('k6', 6, 42, 14)],
        flares: [{ t0: 130, x: 0, y: 0 }, { t0: 640, x: 0, y: 0 }] },
      goals: [{ id: 'a', kind: 'data', at: 's1', need: 480, text: 'Watch from Site A' }, { id: 'b', kind: 'data', at: 's2', need: 480, text: 'Watch from Site B' }, { id: 'c', kind: 'data', at: 's3', need: 480, text: 'Watch from Site C' }, { id: 'd', kind: 'alive', text: 'Lose no probe' }],
      stars: { orders: 3, time: 1360 },
      coach: [
        { text: 'Select Kestrel 4 and set its reflex: "On flash, shield". It sits at Site A already.', done: c => c.reflex('k4') },
        { text: 'Send Kestrel 5 to Site B and Kestrel 6 to Site C, each with a reflex.', done: c => c.reflex('k5') && c.reflex('k6') },
        { text: 'A shield also stops the engine and the instruments. Too long costs time, too short costs the probe.', done: c => false }
      ],
      par: [['k4', w => [], { when: 'flash', ops: [{ op: 'shield', d: 180 }] }], ['k5', w => [go(w, 's2')], { when: 'flash', ops: [{ op: 'shield', d: 180 }] }], ['k6', w => [go(w, 's3')], { when: 'flash', ops: [{ op: 'shield', d: 210 }] }]],
      done: 'Nobody told them to duck. You did, hours before.'
    },
    {
      id: 'far', act: 2, title: 'The far side', place: 'Titan',
      tools: ['go', 'catch', 'wait', 'stop'], view: { x: 14, y: 4, r: 74 }, deadline: 1500,
      brief: [
        'You are at Titan now. Kestrel 7 is on the other side of the Sun, and the Sun drowns our radio. No order gets through its noise.',
        'Heron 1 is a relay. It repeats what it hears. Put it where it can see both Titan and Kestrel 7.',
        'Then send Kestrel 7 to catch the drifting ice core and bring it to Achilles.'
      ],
      map: { station: TITAN, bodies: [SUN, body('mars', 'Mars', 'mars', 12.7, 250), body('jup', 'Jupiter', 'jupiter', 43.3, 118), body('saturn', 'Titan', 'saturn', 79.7, 0), body('ach', 'Achilles', 'rock', 43.3, 188)], shadows: [{ x: 0, y: 0, r: 4.5 }],
        probes: [{ id: 'h1', name: 'Heron 1', cls: 'heron', x: 68, y: -2 }, K('k7', 7, -36, 3)],
        things: [{ id: 'core', name: 'Ice core', icon: 'pod', x: -30, y: -5, vx: -0.012, vy: 0.004 }] },
      goals: [{ id: 'h', kind: 'contact', by: 'k7', text: 'Get a signal from Kestrel 7' }, { id: 'a', kind: 'grab', at: 'core', text: 'Catch the ice core' }, { id: 'b', kind: 'bring', what: 'core', at: 'ach', text: 'Bring the ice core to Achilles' }],
      start(w) { const p = w.ent('k7'); p.known = { tr: -240, live: false }; const c = w.ent('core'); c.known = { tr: -260, live: false }; },
      stars: { orders: 2, time: 830 },
      coach: [
        { text: 'The dark band behind the Sun has no radio. Send Heron 1 to a place outside it, with a clear line to both sides.', done: c => c.w.sent.some(s => s.id === 'h1') },
        { text: 'A new step: Catch. The probe leads a moving target by itself. Order Kestrel 7 to catch the ice core, then go to Achilles.', done: c => c.w.sent.some(s => s.id === 'k7') },
        { text: 'You do not need to wait for Heron 1 to arrive. Your order only must reach it after it arrives.', done: c => false }
      ],
      par: [['h1', w => [{ op: 'go', x: 12, y: 24, cruise: 0.45 }]], [260, 'k7', w => [ctch(w, 'core'), go(w, 'ach')]]],
      done: 'The order went around the Sun. So did the answer.'
    },
    {
      id: 'step', act: 2, title: 'In step', place: 'Titan',
      tools: ['go', 'wait', 'mark', 'stop'], view: { x: 40, y: 8, r: 68 }, focus: 'c',
      brief: [
        'We want to make one large telescope out of three small ones. Three Kestrels, at three mirrors, each send one mark to the Combiner.',
        'The marks must arrive at the Combiner together, within 2 minutes. They must not leave together: the three distances are different.',
        'When you add a Mark step, the map shows when that mark reaches the Combiner.'
      ],
      map: { station: TITAN, bodies: [SUN, body('jup', 'Jupiter', 'jupiter', 43.3, 160), body('saturn', 'Titan', 'saturn', 79.7, 0), body('m1', 'Mirror 1', 'site', 62, 58), body('m2', 'Mirror 2', 'site', 58, -44), body('m3', 'Mirror 3', 'site', 24, 215)], shadows: SHADOW,
        probes: [K('k1', 1, 50, 38), K('k2', 2, 60, -20), K('k3', 3, 4, -26), { id: 'c', name: 'Combiner', cls: 'heron', x: 14, y: 34, fixed: true }] },
      goals: [{ id: 'a', kind: 'sync', at: 'c', need: 3, tol: 2, atMirror: ['m1', 'm2', 'm3'], text: 'Three marks reach the Combiner together' }],
      stars: { orders: 3, time: 480 },
      coach: [
        { text: 'Send each Kestrel to its own mirror. Add Wait and then Mark.', done: c => c.w.sent.length >= 1 || c.draft.some(o => o.op === 'mark') },
        { text: 'Choose one arrival time for all three marks. Change each Wait until its mark reaches the Combiner at that time.', done: c => c.w.sent.length >= 3 },
        { text: 'If one mark was early or late, send new orders. There is no limit.', done: c => false }
      ],
      par: null,
      done: 'Three signals, one moment. The telescope opened its eye, and there is something in the picture.'
    },
    {
      id: 'ears', act: 2, title: 'Three ears', place: 'Titan',
      tools: ['go', 'wait', 'stop'], view: { x: 74, y: 4, r: 86 }, deadline: 1700, hyper: true,
      brief: [
        'Something out there sends a radio pulse each hour. It is not ours. It is dark, so telescopes can\'t find it.',
        'Titan and two Kestrels hear each pulse at different times. Each pair of times gives one curve. The source is on the curve, and where the curves cross.',
        'Move the Kestrels if the crossing is not clear. Then bring one of them within 8 light-minutes of the source.'
      ],
      map: { station: TITAN, bodies: [SUN, body('jup', 'Jupiter', 'jupiter', 43.3, 200), body('saturn', 'Titan', 'saturn', 79.7, 0), body('hyg', 'Hygiea', 'rock', 26, 95)], shadows: SHADOW,
        probes: [K('k8', 8, 44, 40), K('k9', 9, 70, -48)],
        things: [{ id: 'src', name: 'Unknown', icon: 'seed', dark: true, x: 118, y: 46, vx: -0.008, vy: 0.003, ai: 'pulser', t0: 20, every: 60 }] },
      goals: [{ id: 'a', kind: 'find', at: 'src', text: 'Find the source of the pulses' }],
      news(w, n) { if (n.type === 'goal') w.say('Dov', 'It is four meters long and very old. And it just turned to look at us.', 'found'); },
      stars: { orders: 1, time: 620 },
      coach: [
        { text: 'Let time run until all three have heard the same pulse. Kestrel reports need time to come back.', done: c => c.hyperN >= 2 },
        { text: 'The pencil curves show each place that fits a pair of times. Send a Kestrel to the crossing.', done: c => c.sent > 0 },
        { text: 'The source moves slowly. New pulses make new curves.', done: c => false }
      ],
      par: [[160, 'k8', w => [{ op: 'go', x: 114, y: 47, cruise: 0.45 }]]],
      done: 'It has no engine that we know, no radio that we know, and somebody made it.'
    },
    {
      id: 'runner', act: 2, title: 'The runner', place: 'Titan',
      tools: ['go', 'pass', 'catch', 'wait', 'stop'], view: { x: 92, y: 20, r: 96 }, deadline: 2600, bound: { x: 92, y: 20, r: 150 },
      brief: [
        'The object runs away from us. It sees our engine flames from far away, and it turns from them. When nothing burns, it slows down and stops.',
        'But it lives in the same universe. It sees your flames late, just as you see it.',
        'A probe that only coasts is dark until it is 5 light-minutes away. Use Pass with a low top speed: the engine burns only at the start. Come from more than one side, and catch it before it finds a way out.'
      ],
      map: { station: TITAN, bodies: [SUN, body('jup', 'Jupiter', 'jupiter', 43.3, 200), body('saturn', 'Titan', 'saturn', 79.7, 0)], shadows: SHADOW,
        probes: [K('k8', 8, 100, 62, { fuel: 2.6 }), K('k9', 9, 74, -40, { fuel: 2.6 }), K('k10', 10, 150, 20, { fuel: 2.6 })],
        things: [{ id: 'run', name: 'Runner', icon: 'seed', x: 116, y: 24, vx: 0, vy: 0, a: 0.0028, top: 0.5, loose: true, sense: 5, calm: 60, ai: 'runner' }] },
      goals: [{ id: 'a', kind: 'grab', at: 'run', text: 'Catch the Runner' }],
      step(w) { const e = w.ent('run'), b = w.m.bound; if (!e.carrier && Math.hypot(e.x - b.x, e.y - b.y) > b.r && !w.flags.gone) { w.flags.gone = 1; w.report(e, 'gone', 'The Runner left the area'); } },
      news(w, n) { if (n.type === 'gone') w.goals[0].failKnown = 'The Runner left the area.'; },
      stars: { orders: 3, time: 1000 },
      coach: [
        { text: 'A flame that comes toward the Runner makes it run away from that flame.', done: c => c.sent > 0 },
        { text: 'It is faster than a Kestrel, so you can\'t win a chase. Pass to a point near it at 0.1 c, and put the Catch step after that.', done: c => c.sent > 2 },
        { text: 'It fears only what it sees. Dark probes from three sides leave it no good direction.', done: c => false }
      ],
      par: null,
      done: 'We have it. Inside there is a clock, a star map with our Sun on it, and a date.'
    },
    {
      id: 'head', act: 3, title: 'Head start', place: 'Triton',
      tools: ['go', 'pass', 'wait', 'stop'], view: { x: 420, y: 70, r: 360 }, deadline: 2200,
      brief: [
        'Ines reports a large object from beyond the planets. It moves at 0.6 c. Her message is 3 days old, and the object is only 2 days behind it.',
        'You now see it, but it is almost as fast as its own light. The picture is far behind the real thing.',
        'Put three Kestrels near its path, so that each passes within 8 light-minutes of it. Start early. Its course may change, and you will learn that late.'
      ],
      map: { station: TRITON, bodies: [body('neptune', 'Triton', 'neptune', 250, 0), body('uranus', 'Uranus', 'uranus', 159.7, 40)], shadows: [],
        probes: [K('k11', 11, 262, 8), K('k12', 12, 300, 60), K('k13', 13, 250, 40)],
        things: [{ id: 'vis', name: 'Visitor', icon: 'visitor', x: 1010, y: 250, vx: -0.592, vy: -0.098, ai: 'visitor', turnT: 300, turnD: 40, turnV: 0.022, a: 0.001 }] },
      goals: [{ id: 'a', kind: 'scan', at: 'vis', need: 3, r: 8, text: 'Close pictures from three Kestrels' }],
      stars: { orders: 6, time: 1550 },
      coach: [
        { text: 'The dotted track shows when the Visitor will be at each place. The dashed outline is where it is now, by calculation.', done: c => c.sent > 0 },
        { text: 'Kestrels accelerate slowly next to this. Give each of them a place that it can reach in time.', done: c => c.w.sent.length >= 3 },
        { text: 'Watch the track. If it moves, correct your probes at once.', done: c => false }
      ],
      par: null,
      done: 'It is a ship. It is 900 meters long, and its front shield is made of ice.'
    },
    {
      id: 'slow', act: 3, title: 'Slow clock', place: 'Triton',
      tools: ['catch', 'go', 'waitdt', 'mark', 'stop'], view: { x: 330, y: 20, r: 400 }, deadline: 3200, noClock: true,
      brief: [
        'We want ears on the Visitor. Kestrel 14 must match its speed, hold on to it, and listen.',
        'At 22:00 on our clock the Visitor passes our dish line. Kestrel 14 must send one mark then, within 10 minutes, so that we can lock on.',
        'On the Visitor, our time signal does not get through its hull. Kestrel 14 has only its own clock, and at 0.6 c that clock is slow: 60 of our minutes are 48 of its minutes.'
      ],
      map: { station: TRITON, bodies: [body('neptune', 'Triton', 'neptune', 250, 0), body('uranus', 'Uranus', 'uranus', 159.7, 40)], shadows: [],
        probes: [K('k14', 14, 330, 30, { fuel: 2.2 })],
        things: [{ id: 'vis', name: 'Visitor', icon: 'visitor', x: 700, y: 70, vx: -0.597, vy: -0.06 }] },
      goals: [{ id: 'a', kind: 'grab', at: 'vis', text: 'Kestrel 14 on the Visitor' }, { id: 'b', kind: 'markAt', on: 'vis', t: 1320, tol: 10, after: 'a', text: 'One mark at 22:00, by our clock' }],
      stars: { orders: 1, time: 2000 },
      coach: [
        { text: 'Order Kestrel 14 to catch the Visitor. It must start before the Visitor comes, or it will be left behind.', done: c => c.draft.some(o => o.op === 'catch') || c.sent > 0 },
        { text: 'Add a Wait on the ship clock and then a Mark. The forecast shows the time of the mark on our clock. Set the wait until it reads 22:00.', done: c => c.draft.some(o => o.op === 'mark') || c.w.sent.some(s => s.prog.some(o => o.op === 'mark')) },
        { text: 'A later order must overtake the Visitor. Your message is only a little faster.', done: c => false }
      ],
      par: null,
      done: 'We hear it now. It talks all the time. It repeats one word, and we think the word is "coming".'
    },
    {
      id: 'stones', act: 3, title: 'Five stones', place: 'Ceres',
      tools: ['ram', 'go', 'stop', 'wait'], view: { x: 168, y: 4, r: 205 },
      brief: [
        'You are at Ceres again, because Ceres can reach everyone. The Visitor threw five objects ahead of itself. Each flies at 0.45 c, straight at a place where people live.',
        'At that speed one stone is worth a city. Marit gives the order: put an interceptor on each stone. All five must have an order by 03:00.',
        'We still try to understand what our listener hears. Dov works on it.'
      ],
      map: { station: CERES, bodies: [SUN, body('mars', 'Mars', 'mars', 12.7, 150), body('ceres', 'Ceres', 'rock', 23, 0), body('jup', 'Callisto', 'jupiter', 43.3, -48), body('hek', 'Hektor', 'rock', 43.3, 60), body('saturn', 'Titan', 'saturn', 79.7, -14)], shadows: SHADOW,
        probes: [K('k1', 1, 14, 12), K('k2', 2, 34, 8), K('k3', 3, 36, -26), K('k4', 4, 26, 40), K('k5', 5, 74, -16)],
        things: [stone('s1', 'Stone 1', 'mars', 330, 30), stone('s2', 'Stone 2', 'ceres', 350, 10), stone('s3', 'Stone 3', 'jup', 345, -40), stone('s4', 'Stone 4', 'hek', 335, 70), stone('s5', 'Stone 5', 'saturn', 330, -20)] },
      goals: [{ id: 'a', kind: 'assign', need: 5, by: 180, text: 'An interceptor for each stone, before 03:00' }, { id: 'b', kind: 'stones', need: 3, hidden: true, after: 'a', text: 'Call them back. At least 3 stones must arrive' }],
      step(w) {
        if (w.t === 200) w.say('Dov', 'I have the word. It is not "coming". It is "help". The stones are not weapons. They are full of seed, medicine and tools, and they will brake at the end.', 'help');
        if (w.t === 202) { w.say('Marit', 'Call the interceptors back. All of them. Now.', 'recall'); w.goals[1].hidden = false; }
      },
      stars: { orders: 10, time: 1500, stones: 5 },
      coach: [
        { text: 'Select a Kestrel, choose Intercept, then click a stone. Five Kestrels, five stones.', done: c => c.w.goals[0].done },
        { text: 'Let time run.', done: c => c.w.flags.help },
        { text: 'Send Stop to each Kestrel. Start with the one that will hit first. Your order must overtake it.', done: c => false }
      ],
      par: null,
      done: 'They stopped as softly as snow. Inside were blankets.'
    },
    {
      id: 'reply', act: 3, title: 'The reply', place: 'Ceres',
      tools: ['go', 'wait', 'mark', 'stop'], view: { x: 235, y: 4, r: 285 }, focus: 'vis', deadline: 2300, lateText: 'It called, and no three answers came together.', call: { id: 'vis', t: 1062, assume: 1020 },
      limitText: w => w.goals[0].known ? 'It will call once, after 17:00' : 'The flame reaches Jupiter at 14:00',
      brief: [
        'The Visitor is braking. Its flame points forward, at us, and it is longer than an orbit. At 14:00 the flame sweeps across Jupiter, where 40,000 people live.',
        'It does not know. When its builders last looked at Jupiter, nobody lived there.',
        'It listens for marks. One mark is noise, and so are two. Three marks from three places, all at the same moment, can only be somebody. Make them reach the Visitor together, within 3 minutes, while there is time to turn.'
      ],
      map: { station: CERES, bodies: [SUN, body('mars', 'Mars', 'mars', 12.7, 150), body('ceres', 'Ceres', 'rock', 23, 0), body('jup', 'Jupiter', 'jupiter', 43.3, 14), body('saturn', 'Titan', 'saturn', 79.7, -40)], shadows: SHADOW,
        probes: [K('k1', 1, 20, 34), K('k2', 2, 62, -46), K('k3', 3, 70, 28)],
        things: [{ id: 'vis', name: 'Visitor', icon: 'visitor', x: 520, y: 40, vx: -0.596, vy: -0.046, a: 0.0006, plan: 'brake', plume: 90 }] },
      goals: [{ id: 'a', kind: 'sync', at: 'vis', need: 3, tol: 3, before: 840, text: 'Three marks reach the Visitor together' }, { id: 'b', kind: 'sync', at: 'vis', need: 3, tol: 4, answer: true, hidden: true, after: 'a', text: 'Three answers to its call arrive together' }],
      step(w) {
        const a = w.goals[0], c = w.m.call, v = w.ent('vis');
        if (a.done && !v.plumeOff) v.plumeOff = w.t;
        if (w.t === c.t && a.done) w.emit('call', v, {});
        if (w.t >= 1000 && !a.known) a.failKnown = 'The flame crossed the settlements at Jupiter.';
        if (a.known && !w.flags.ask) { w.say('Marit', 'The flame moved away from Jupiter! It heard us. It heard us almost four hours ago.', 'ask'); w.goals[1].hidden = false; }
        if (a.known && w.t >= a.knownT + 2) w.say('Dov', 'It sent a drawing: three dots, and then a question. I think it asks if we are only an echo. It will call once, some time after 17:00. An echo comes back late from each place. If three answers come back together, somebody is there. We can\'t know when it calls, so the probes must answer by themselves.', 'ask2');
      },
      stars: { orders: 6, time: 1700 },
      coach: [
        { text: 'The Visitor moves and slows down. The forecast shows when each mark reaches it.', done: c => c.draft.some(o => o.op === 'mark') || c.w.sent.length > 0 },
        { text: 'Choose one moment, and set each Wait to match it.', done: c => c.w.sent.length >= 3 },
        { text: 'If they were not together, send new orders. Watch the clock.', done: c => c.w.goals[0].known },
        { text: 'Give each Kestrel three steps: Wait "Until the call", Wait "For" some minutes, Mark. The forecast assumes a call at 17:00.', done: c => c.w.sent.length >= 6 },
        { text: 'The Kestrel that is farthest from the Visitor answers at once. The others must wait for it.', done: c => false }
      ],
      par: null,
      done: 'An echo is never on time. We were.'
    }
  ];
  function stone(id, name, to, x, y) {
    const T = { mars: at(12.7, 150), ceres: { x: 23, y: 0 }, jup: at(43.3, -48), hek: at(43.3, 60), saturn: at(79.7, -14) }[to];
    const d = Math.hypot(T.x - x, T.y - y);
    return { id, name, icon: 'stone', to, x, y, vx: (T.x - x) / d * 0.45, vy: (T.y - y) / d * 0.45, a: 0.0016, ai: 'stone' };
  }
  LL.GOALS.contact = function (w, g) { const p = w.ent(g.by); if (p.known.live && p.known.tr > 0) { g.done = g.known = true; g.doneT = w.t; w.news.push({ t: w.t, tr: p.known.tr, type: 'goal', ent: p.id, text: 'Signal from ' + p.name, x: p.x, y: p.y }); } };

  // Step builders, used by the interface, the tests and the solutions.
  const go = LL.stepGo = (w, id, o) => { const b = w.ent(id); return Object.assign({ op: 'go', x: b.x, y: b.y, to: id, name: b.name }, o); };
  const trackOf = (w, id) => { const e = w.ent(id), s = w.seen(e); return s ? { x: s.x, y: s.y, vx: s.vx, vy: s.vy, t: s.t } : null; };
  const ctch = LL.stepCatch = (w, id, o) => Object.assign({ op: 'catch', id, name: w.ent(id).name, track: trackOf(w, id) }, o);
  LL.stepRam = (w, id, o) => Object.assign({ op: 'ram', id, name: w.ent(id).name, track: trackOf(w, id) }, o);
  LL.mission = id => M.find(m => m.id === id) || (LL.EXTRA || []).find(m => m.id === id);

  // Replay a saved list of orders. The simulation is deterministic, so this rebuilds the full state.
  LL.replay = function (m, sent, toI) {
    const w = new LL.World(m); let k = 0;
    for (;;) {
      while (k < sent.length && sent[k].i <= w.i) { const s = sent[k++]; w.send(s.id, s.prog, s.reflex); }
      if (w.i >= toI) return w;
      w.step();
    }
  };
  LL.starsFor = function (m, w) {
    if (!w.outcome || !w.outcome.win) return [];
    if (m.result) return m.result(w);
    const s = m.stars || {}, out = [{ ok: true, text: 'Mission complete' }];
    if (s.stones) out.push({ ok: w.score.stones >= s.stones, text: 'All 5 stones arrived' });
    else if (s.orders) out.push({ ok: w.sent.length <= s.orders, text: 'At most ' + s.orders + (s.orders === 1 ? ' message' : ' messages') + ' (you sent ' + w.sent.length + ')' });
    if (s.time) out.push({ ok: w.outcome.t <= s.time, text: 'Done by ' + LL.clock(s.time) + ' (you: ' + LL.clock(w.outcome.t) + ')' });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
