// The chart: draws what the station knows, and what the computer predicts from it.
(function (root) {
  const LL = root.LL, C = LL.C, DT = LL.DT, TAU = Math.PI * 2;

  LL.Cam = class { // y goes up on the chart
    constructor() { this.x = 0; this.y = 0; this.k = 5; this.cx = 0; this.cy = 0; }
    X(x) { return this.cx + (x - this.x) * this.k; }
    Y(y) { return this.cy - (y - this.y) * this.k; }
    ux(px) { return (px - this.cx) / this.k + this.x; }
    uy(py) { return -(py - this.cy) / this.k + this.y; }
    zoom(f, px, py) { const x = this.ux(px), y = this.uy(py); this.k = LL.clamp(this.k * f, this.kmin || 0.2, this.kmax || 60); this.x += x - this.ux(px); this.y += y - this.uy(py); }
    fit(v, box) { this.cx = box.x + box.w / 2; this.cy = box.y + box.h / 2; this.x = v.x; this.y = v.y; this.k = Math.min(box.w, box.h * 1.15) / (v.r * 2); this.kmin = this.k * 0.3; this.kmax = Math.max(40, this.k * 6); }
  };

  // Where is a thing at time t, if it goes on as the station last saw it?
  LL.thingAt = function (w, e, t) {
    const s = w.seen(e); if (!s) return null;
    if (e.plan !== 'brake' || e.carrier) return { x: s.x + s.vx * (t - s.t), y: s.y + s.vy * (t - s.t) };
    let x = s.x, y = s.y, t0 = s.t; if (t0 < 0) { const d = Math.min(0, t) - t0; x += s.vx * d; y += s.vy * d; t0 = Math.min(0, t); }
    const v = Math.hypot(s.vx, s.vy); if (t <= t0 || v < 1e-4) return { x, y };
    const g = 1 / Math.sqrt(1 - v * v), u0 = v * g, u1 = Math.max(0, u0 - e.a * (t - t0)), d = (g - Math.sqrt(1 + u1 * u1)) / e.a;
    return { x: x + s.vx / v * d, y: y + s.vy / v * d };
  };
  LL.niceStep = (min, list) => list.find(q => q >= min) || list[list.length - 1];

  const M = LL.map = {
    boxes: [], // label boxes of this frame, so that labels do not cover each other
    free(b) { return !this.boxes.some(q => b[0] < q[0] + q[2] && b[0] + b[2] > q[0] && b[1] < q[1] + q[3] && b[1] + b[3] > q[1]); },
    // Put a tag beside a point, at the first side that is free. sides: r, l, a(bove), b(elow)
    place(g, x, y, lines, col, sides, gap) {
      const w = Math.max(...lines.map(l => LL.width(g, l, 12, 600))) + 10, h = lines.length * 15 + 5, d = gap || 14; let best = null;
      for (const s of sides || 'rlba') { const b = s === 'r' ? [x + d, y - h / 2, w, h] : s === 'l' ? [x - d - w, y - h / 2, w, h] : s === 'a' ? [x - w / 2, y - d - h, w, h] : [x - w / 2, y + d, w, h]; if (!best) best = b; if (this.free(b)) { best = b; break; } }
      this.boxes.push(best); g.fillStyle = 'rgba(5,30,62,0.82)'; g.fillRect(...best); lines.forEach((l, i) => LL.text(g, l, best[0] + 5, best[1] + 14 + i * 15, 12, i ? C.dim : (col || C.line), { w: i ? 400 : 600 }));
    },
    rings(g, cam, st, W, H) { // the grid is made of light delay
      const step = LL.niceStep(64 / cam.k, [1, 2, 5, 10, 20, 30, 60, 120, 240, 480, 960]), x = cam.X(st.x), y = cam.Y(st.y);
      const far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) / cam.k;
      g.lineWidth = 1;
      for (let r = step, i = 1; r < far && i < 60; r += step, i++) { g.strokeStyle = i % 2 ? 'rgba(233,241,244,0.10)' : 'rgba(233,241,244,0.18)'; g.beginPath(); g.arc(x, y, r * cam.k, 0, TAU); g.stroke();
        const a = -0.72; const lx = x + Math.cos(a) * r * cam.k, ly = y + Math.sin(a) * r * cam.k; if (lx > 0 && lx < W && ly > 0 && ly < H) LL.text(g, LL.dur(r), lx + 3, ly - 3, 11, 'rgba(233,241,244,0.42)'); }
    },
    shadow(g, cam, w, W, H) {
      const S = w.station;
      for (const s of w.shadows) {
        const dx = s.x - S.x, dy = s.y - S.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), q = Math.asin(Math.min(1, s.r / d)), L = Math.sqrt(d * d - s.r * s.r), F = 4000 / cam.k + d * 3;
        const P = (r, b) => [cam.X(S.x + Math.cos(b) * r), cam.Y(S.y + Math.sin(b) * r)];
        g.save(); g.beginPath(); g.moveTo(...P(L, a - q)); g.lineTo(...P(F, a - q)); g.lineTo(...P(F, a + q)); g.lineTo(...P(L, a + q)); const pr = s.r * cam.k; g.arc(cam.X(s.x), cam.Y(s.y), pr, -(a + q + Math.PI / 2), -(a - q - Math.PI / 2), true); g.closePath(); g.clip();
        g.fillStyle = 'rgba(3,20,44,0.42)'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(233,241,244,0.10)'; g.lineWidth = 1; g.beginPath(); for (let i = -H; i < W; i += 9) { g.moveTo(i, H); g.lineTo(i + H, 0); } g.stroke(); g.restore();
        const lp = P(d + s.r * 3 + 40 / cam.k, a); LL.text(g, 'no radio', lp[0], lp[1] + 4, 11, 'rgba(233,241,244,0.6)', { a: 'center' });
      }
    },
    zones(g, cam, w) {
      for (const z of w.m.map.zones || []) { if (z.until && w.t >= z.until) continue; const x = cam.X(z.x), y = cam.Y(z.y), r = z.r * cam.k; g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(255,106,69,0.16)'; g.fill(); g.strokeStyle = C.danger; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.stroke(); g.restore(); LL.text(g, z.text, x, y + r + 16, 12, C.danger, { a: 'center', w: 600 }); }
    },
    bodies(g, cam, w, sc, hover) {
      this.boxes = []; const S0 = w.station, wS = LL.width(g, S0.name, 13, 600); this.boxes.push([cam.X(S0.x) - wS / 2, cam.Y(S0.y) - 58, wS, 28]);
      const S = w.station, sun = w.bodies.find(b => b.kind === 'sun');
      for (const b of w.bodies) {
        const x = cam.X(b.x), y = cam.Y(b.y), r = { sun: 11, jupiter: 13, saturn: 12, neptune: 11, uranus: 11, mars: 8, rock: 8, site: 10 }[b.kind] || 8;
        LL.body(g, b.kind, x, y, r, sun ? Math.atan2(-(sun.y - b.y), sun.x - b.x) : Math.PI, sc);
        this.boxes.push([x - r, y - r, r * 2, r * 2]);
        const mine = S.body === b.id || Math.hypot(b.x - S.x, b.y - S.y) < 0.01;
        if (mine) continue;
        if (b.id === hover) { g.strokeStyle = C.line; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r + 7, 0, TAU); g.stroke(); }
        const wd = LL.width(g, b.name, 13, 600), ly = y + r + 15 + (b.kind === 'sun' ? 8 : 0), box = [x - wd / 2, ly - 11, wd, 14]; if (b.id === hover || this.free(box)) { this.boxes.push(box); LL.text(g, b.name, x, ly, 13, b.id === hover ? '#fff' : C.dim, { a: 'center', w: 600 }); }
      }
      const x = cam.X(S.x), y = cam.Y(S.y); g.strokeStyle = C.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x, y - 30); g.stroke(); g.beginPath(); g.arc(x, y - 33, 7, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); LL.text(g, S.name, x, y - 46, 13, C.line, { a: 'center', w: 600 });
    },
    flares(g, cam, w, t, known, W, H) {
      for (const f of w.flares) {
        if (known ? !LL.flareKnown(w, f) : t < f.t0) continue; const R = t - f.t0, x = cam.X(f.x), y = cam.Y(f.y);
        if (R * f.beta - f.dur * f.beta > 400) continue;
        g.save(); g.strokeStyle = 'rgba(255,248,220,' + LL.clamp(0.8 - R / 300, 0.12, 0.8) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * cam.k, 0, TAU); g.stroke();
        const r1 = R * f.beta * cam.k, r0 = Math.max(0, (R - f.dur) * f.beta * cam.k);
        g.beginPath(); g.arc(x, y, r1, 0, TAU); g.arc(x, y, r0, 0, TAU, true); g.fillStyle = 'rgba(255,106,69,0.20)'; g.fill();
        g.strokeStyle = C.danger; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r1, 0, TAU); g.stroke();
        g.fillStyle = 'rgba(255,170,130,0.75)'; const n = 220, rnd = LL.rng(9); for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = r0 + (r1 - r0) * Math.sqrt(rnd()); g.fillRect(x + Math.cos(a) * q, y + Math.sin(a) * q, 1.6, 1.6); }
        g.restore();
      }
    },
    trail(g, cam, h, tEnd, col) { // the line of what was seen
      const n = Math.min(h.x.length - 1, Math.floor(tEnd / DT) - h.i0); if (n < 2) return;
      const st = Math.max(1, Math.floor(n / 240)); g.strokeStyle = col || 'rgba(233,241,244,0.42)'; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i <= n; i += st) i ? g.lineTo(cam.X(h.x[i]), cam.Y(h.y[i])) : g.moveTo(cam.X(h.x[i]), cam.Y(h.y[i])); g.lineTo(cam.X(h.x[n]), cam.Y(h.y[n])); g.stroke();
    },
    future(g, cam, h, t0, col, lw, dash) {
      const a = Math.max(0, Math.floor(t0 / DT) - h.i0), n = h.x.length - 1; if (n - a < 2) return;
      const st = Math.max(1, Math.floor((n - a) / 300)); g.save(); g.strokeStyle = col; g.lineWidth = lw || 1.4; g.setLineDash(dash || [6, 5]); g.beginPath();
      for (let i = a; i <= n; i += st) i > a ? g.lineTo(cam.X(h.x[i]), cam.Y(h.y[i])) : g.moveTo(cam.X(h.x[i]), cam.Y(h.y[i])); g.lineTo(cam.X(h.x[n]), cam.Y(h.y[n])); g.stroke(); g.restore();
    },
    track(g, cam, w, e, W, H, quiet) { // predicted track of a thing, with clock marks
      const s = w.seen(e); if (!s || s.dead || e.carrier) return; const v = Math.hypot(s.vx, s.vy); if (v < 0.004) return;
      const step = LL.niceStep(58 / (cam.k * v), [10, 20, 30, 60, 120, 180, 240, 480, 960]), end = w.t + 40 * step;
      g.save(); g.fillStyle = 'rgba(233,241,244,0.75)';
      const sub = step / 6; for (let t = Math.ceil(s.t / sub) * sub; t < end; t += sub) { const p = LL.thingAt(w, e, t), x = cam.X(p.x), y = cam.Y(p.y); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); }
      if (quiet) { g.restore(); return; }
      const a = Math.atan2(-s.vy, s.vx), nx = -Math.sin(a), ny = Math.cos(a);
      for (let t = Math.ceil(w.t / step) * step, last = null; t < end; t += step) { const p = LL.thingAt(w, e, t), x = cam.X(p.x), y = cam.Y(p.y); if (last && Math.hypot(x - last[0], y - last[1]) < 30) break; last = [x, y]; if (x < 0 || y < 0 || x > W || y > H) continue; g.strokeStyle = 'rgba(233,241,244,0.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - nx * 4, y - ny * 4); g.lineTo(x + nx * 4, y + ny * 4); g.stroke(); const sg = ny > 0 ? 1 : -1; LL.text(g, LL.clock(t), x + nx * 14 * sg, y + ny * 14 * sg + 4, 11, C.dim, { a: 'center' }); }
      g.restore();
    },
    // light of signals: rings from each sender
    signals(g, cam, sigs, t, alpha) {
      for (const s of sigs) {
        if (s.kind !== 'order' && s.kind !== 'mark') continue;
        const end = s.kind === 'order' ? s.got[s.to] : undefined;
        for (const em of s.em) {
          if (em.t > t) continue; let a = 1; const R = t - em.t;
          if (end !== undefined && t > end) a = 1 - (t - end) / 25; if (s.kind === 'mark') a = 1 - R / 260; if (end === undefined && s.kind === 'order') a = LL.clamp(1.6 - R / 500, 0, 1);
          if (a <= 0) continue; const x = cam.X(em.x), y = cam.Y(em.y), r = R * cam.k; if (r < 1) continue;
          g.save(); g.globalAlpha = a * (alpha || 1); g.strokeStyle = C.light; g.lineWidth = s.kind === 'mark' ? 1.4 : 2; if (s.kind === 'mark') g.setLineDash([3, 5]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
          if (s.kind === 'order') { g.globalAlpha *= 0.12; g.lineWidth = 9; g.beginPath(); g.arc(x, y, Math.max(0, r - 5), 0, TAU); g.stroke(); }
          g.restore();
        }
      }
    },
    // curves of equal time difference between two listeners
    hyperbola(g, cam, A, B, d, col) { // points P with |PA| - |PB| = d
      const L = Math.hypot(B.x - A.x, B.y - A.y); if (Math.abs(d) >= L || L < 1e-6) return; const c = L / 2, a = d / 2, b = Math.sqrt(c * c - a * a), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, ex = (B.x - A.x) / L, ey = (B.y - A.y) / L;
      g.save(); g.strokeStyle = col; g.lineWidth = 1.6; g.setLineDash([9, 4]); g.beginPath();
      for (let i = -60; i <= 60; i++) { const q = Math.sinh(i / 60 * 3.4), u = a * Math.sqrt(1 + q * q), v = b * q, X = cam.X(mx + ex * u - ey * v), Y = cam.Y(my + ey * u + ex * v); i > -60 ? g.lineTo(X, Y) : g.moveTo(X, Y); }
      g.stroke(); g.restore();
    },
    tag(g, x, y, lines, col, o) { // small label with a dark back
      o = o || {}; const w = Math.max(...lines.map(l => LL.width(g, l, 12, 600))) + 10, h = lines.length * 15 + 5; let X = x + 12, Y = y - h / 2; if (o.left) X = x - 12 - w; if (o.below) { X = x - w / 2; Y = y + 12; } if (o.above) { X = x - w / 2; Y = y - 15 - h; }
      if (o.W) { if (X + w > o.W) X = x - 12 - w; Y = LL.clamp(Y, 4, o.H - h - 4); }
      g.fillStyle = 'rgba(5,30,62,0.82)'; g.fillRect(X, Y, w, h); lines.forEach((l, i) => LL.text(g, l, X + 5, Y + 14 + i * 15, 12, i ? C.dim : (col || C.line), { w: i ? 400 : 600 }));
    }
  };

  // One moving listener: keep the curve from each place where it heard a pulse.
  function pairs(w) {
    const by = {}, out = []; for (const n of w.news) if (n.type === 'toa' && n.sig === 'pulse') (by[n.n] = by[n.n] || []).push(n);
    for (const k of Object.keys(by).map(Number).sort((a, b) => b - a)) { const L = by[k]; if (L.length < 2 || out.length >= 3) continue; const a = L.find(n => n.ent === 'station'), b = L.find(n => n.ent !== 'station'); if (!a || !b || out.some(o => Math.hypot(o[1].x - b.x, o[1].y - b.y) < 6)) continue; out.push([a, b, a.at - b.at]); }
    return { n: out.length, ears: 2, list: out };
  }
  // All pulse curves that the station can draw now.
  LL.curves = function (w) {
    if (w.m.keepCurves) return pairs(w);
    const by = {}; for (const n of w.news) if (n.type === 'toa' && n.sig === 'pulse') (by[n.n] = by[n.n] || {})[n.ent] = { x: n.x, y: n.y, at: n.at };
    const ns = Object.keys(by).map(Number).filter(n => Object.keys(by[n]).length >= 2).sort((a, b) => Object.keys(by[b]).length >= 3 !== Object.keys(by[a]).length >= 3 ? (Object.keys(by[b]).length >= 3) - (Object.keys(by[a]).length >= 3) : b - a);
    if (!ns.length) return { n: 0, ears: 0, list: [] };
    const L = Object.values(by[ns[0]]), list = [], me = by[ns[0]].station; if (me) { for (const q of L) if (q !== me && list.length < 3) list.push([me, q, me.at - q.at]); return { n: ns[0], ears: L.length, list }; }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) list.push([L[i], L[j], L[i].at - L[j].at]);
    return { n: ns[0], ears: L.length, list };
  };
})(typeof window !== 'undefined' ? window : globalThis);
