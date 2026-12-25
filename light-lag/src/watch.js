// Open watch: a 48-hour shift with random jobs. The same number gives the same shift.
(function (root) {
  const LL = root.LL;
  const pt = (r, a) => ({ x: +(r * Math.cos(a)).toFixed(2), y: +(r * Math.sin(a)).toFixed(2) });
  LL.watchMission = function (seed) {
    const r = LL.rng(seed * 7919 + 13), R = (a, b) => a + (b - a) * r(), th = R(0, 6.283), rad = Math.PI / 180;
    const jup = pt(43.3, th), hek = pt(43.3, th + 60 * rad), pat = pt(43.3, th - 60 * rad), hyg = pt(26, th + R(130, 180) * rad), mars = pt(12.7, R(0, 6.283)), psy = pt(24, th - R(110, 160) * rad), st = pt(23, th + R(-20, 20) * rad);
    const bodies = [{ id: 'sun', name: 'Sun', kind: 'sun', x: 0, y: 0 }, Object.assign({ id: 'mars', name: 'Mars', kind: 'mars' }, mars), Object.assign({ id: 'ceres', name: 'Ceres', kind: 'rock' }, st), Object.assign({ id: 'jup', name: 'Jupiter depot', kind: 'jupiter' }, jup), Object.assign({ id: 'hek', name: 'Hektor', kind: 'rock' }, hek), Object.assign({ id: 'pat', name: 'Patroclus', kind: 'rock' }, pat), Object.assign({ id: 'hyg', name: 'Hygiea', kind: 'rock' }, hyg), Object.assign({ id: 'psy', name: 'Psyche', kind: 'rock' }, psy)];
    const places = ['jup', 'hek', 'pat', 'hyg', 'psy', 'mars'], pick = L => L[Math.floor(r() * L.length)];
    const near = (b, k) => ({ x: +(b.x * k + R(-3, 3)).toFixed(2), y: +(b.y * k + R(-3, 3)).toFixed(2) });
    const jobs = []; let t = 10, n = 0, last = null; const kinds = ['visit', 'cargo', 'visit', 'watch', 'cargo', 'pulse', 'visit', 'cargo', 'watch', 'visit', 'cargo', 'pulse', 'visit', 'watch', 'cargo', 'visit'];
    while (t < 2250) { let k = n < 2 ? kinds[n] : pick(kinds); if (k === 'pulse' && jobs.some(j => j.k === 'pulse' && t - j.t < 1100)) k = 'visit'; const j = { t: Math.round(t), k, id: 'j' + (++n), to: null }; do j.to = pick(places); while (j.to === last); last = j.to;
      const by = q => { const b = Math.round((t + q) / 10) * 10; return Math.min(2860, b); };
      if (k === 'visit') { j.until = by(R(420, 700)); j.pts = 60; } if (k === 'watch') { j.need = 180; j.until = by(R(760, 1000)); j.pts = 110; }
      if (k === 'cargo') { const a = R(0, 6.283), d = R(40, 58), v = R(0.015, 0.06), p = pt(d, a), q = pt(R(8, 26), a + R(1.2, 5)), L = Math.hypot(q.x - p.x, q.y - p.y); Object.assign(j, { x: p.x, y: p.y, vx: +((q.x - p.x) / L * v).toFixed(4), vy: +((q.y - p.y) / L * v).toFixed(4), until: by(1100), pts: 150 }); }
      if (k === 'pulse') { const p = pt(R(48, 70), R(0, 6.283)); Object.assign(j, { x: p.x, y: p.y, vx: R(-0.006, 0.006), vy: R(-0.006, 0.006), until: by(1200), pts: 200 }); }
      jobs.push(j); t += R(110, 230) * (n < 3 ? 0.6 : 1); }
    const flares = [], f1 = Math.round(R(500, 1000)), f2 = Math.round(R(1500, 2300)); for (const t0 of [f1, f2]) flares.push({ t0, x: 0, y: 0 });
    const K = (i, b, k) => Object.assign({ id: 'k' + i, name: 'Kestrel ' + i, cls: 'kestrel', fuel: 6 }, near(b, k));
    const names = Object.fromEntries(bodies.map(b => [b.id, b.name])), cargoNames = ['Water tank', 'Seed crate', 'Spare mirror', 'Mail pod', 'Ore pod', 'Medical crate', 'Fuel cell', 'Drill head'];
    return {
      id: 'watch', seed, watch: true, title: 'Open watch ' + seed, act: 1 + seed % 3, tools: ['go', 'catch', 'wait', 'shield', 'reflex', 'stop'], endT: 2880, hyper: true, view: { x: 0, y: 0, r: 62 },
      brief: ['You have the desk for 48 hours. Four Kestrels wait near the lanes, and Heron 1 helps you to talk past the Sun.', 'Jobs come in as time goes on. Each job has points and a time limit. The limit is for the work, not for the news of it.', 'There will be solar storms. A reflex on each probe is a good first message. A lost probe costs 200 points. A probe that flies away from the Sun stays longer in the storm.'],
      map: { station: Object.assign({ name: 'Ceres Control', body: 'ceres' }, st), bodies, shadows: [{ x: 0, y: 0, r: 3 }], flares, probes: [K(1, jup, 0.9), K(2, hek, 0.9), K(3, hyg, 1.1), K(4, psy, 1.15), Object.assign({ id: 'h1', name: 'Heron 1', cls: 'heron', fixed: true, hard: true }, pt(58, th + 100 * rad))] },
      goals: [], jobs,
      step(w) {
        for (const j of jobs) if (w.t === j.t) {
          const g = { id: j.id, bonus: true, need: 1, have: 0, done: false, known: false, pts: j.pts, until: j.until, at: j.to }, lim = ' by ' + LL.clock(j.until) + '. ' + j.pts + ' points';
          if (j.k === 'visit') { Object.assign(g, { kind: 'visit', text: 'Visit ' + names[j.to] + lim }); g.from = j.t; }
          if (j.k === 'watch') Object.assign(g, { kind: 'data', need: j.need, text: 'Watch ' + names[j.to] + ' for 3 hours' + lim, plain: true });
          if (j.k === 'cargo') { const nm = cargoNames[(seed + parseInt(j.id.slice(1), 10)) % cargoNames.length]; w.addThing({ id: 'c' + j.id, name: nm, icon: 'pod', x: j.x, y: j.y, vx: j.vx, vy: j.vy }).hist.push(w.things[w.things.length - 1], 0); Object.assign(g, { kind: 'bring', what: 'c' + j.id, text: nm + ' to ' + names[j.to] + lim }); }
          if (j.k === 'pulse') { w.addThing({ id: 'p' + j.id, name: 'Unknown', icon: 'seed', dark: true, x: j.x, y: j.y, vx: j.vx, vy: j.vy, ai: 'pulser', t0: w.t + 5, every: 60 }).hist.push(w.things[w.things.length - 1], 0); Object.assign(g, { kind: 'find', at: 'p' + j.id, text: 'Find the source of the pulses' + lim }); }
          w._nodes = null; w.goals.push(g); w.news.push({ t: w.t, tr: w.t, type: 'job', text: 'New job: ' + g.text });
        }
        for (const g of w.goals) {
          if (!g.done && !g.failed && w.t > g.until) { g.failed = true; g.endT = w.t; w.news.push({ t: w.t, tr: w.t, type: 'late', bad: true, text: 'Too late: ' + g.text.split(' by ')[0] }); }
          if (g.known && !g.paid) { g.paid = true; g.endT = w.t; w.score.pts = (w.score.pts || 0) + g.pts; w.score.jobs = (w.score.jobs || 0) + 1; const e = w.ent(g.at); if (g.kind === 'find' && e) { e.quiet = true; e.hidden = true; } if (g.kind === 'bring') { const c = w.ent(g.what); if (c.carrier) { c.carrier.cargo = null; w.snap(c.carrier); } c.carrier = null; c.hidden = c.dead = true; c.tDead = w.t; } }
          if (g.endT !== undefined && w.t > g.endT + 40) g.hidden = true;
        }
        if (w.t >= 2880 && !w.outcome) w.outcome = { win: true, t: w.t };
      },
      news(w, n) { if (n.type === 'lost') w.score.pts = (w.score.pts || 0) - 200; },
      result(w) { const p = w.score.pts || 0; return [{ ok: true, text: p + ' points' }, { ok: (w.score.jobs || 0) >= 8, text: (w.score.jobs || 0) + ' of ' + jobs.length + ' jobs done (8 for a star)' }, { ok: w.probes.every(q => !q.dead), text: w.probes.filter(q => q.dead).length + ' probes lost' }]; },
      done: 'The next controller is here. Go and sleep.'
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
