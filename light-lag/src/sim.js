// The simulation. Units: light-minutes and minutes, so c = 1.
// World holds the truth. Belief is a copy made only from what the station can know.
(function (root) {
  const LL = root.LL;
  const DT = LL.DT = 0.5;

  LL.CLASSES = {
    kestrel: { name: 'Kestrel', a: 0.002, fuel: 1.8, sensor: 8, relay: false, note: 'Fast scout.' },
    mule: { name: 'Mule', a: 0.0012, fuel: 1.8, sensor: 5, relay: false, note: 'Slow tug.' },
    heron: { name: 'Heron', a: 0.0012, fuel: 1.4, sensor: 5, relay: true, note: 'Radio relay. It repeats every order and passes on what other probes send.' }
  };
  LL.CRUISES = [0.1, 0.2, 0.3, 0.45, 0.6];
  // hist flags
  const BURN = 1, SHIELD = 2, DEAD = 4;
  LL.FLAG = { BURN, SHIELD, DEAD };

  class Hist {
    constructor(i0) { this.i0 = i0; this.x = []; this.y = []; this.vx = []; this.vy = []; this.f = []; }
    push(e, f) { this.x.push(e.x); this.y.push(e.y); this.vx.push(e.vx); this.vy.push(e.vy); this.f.push(f); }
    get last() { return this.i0 + this.x.length - 1; }
    // State at time t. Before the start, the motion is a straight line.
    at(t, out) {
      out = out || {};
      const s = t / DT - this.i0;
      if (s <= 0) {
        const d = s * DT;
        out.x = this.x[0] + this.vx[0] * d; out.y = this.y[0] + this.vy[0] * d; out.vx = this.vx[0]; out.vy = this.vy[0]; out.f = this.f[0];
        return out;
      }
      const n = this.x.length - 1;
      let i = Math.floor(s); if (i >= n) i = n - 1; if (i < 0) i = 0;
      const k = n ? Math.min(1, s - i) : 0, j = Math.min(n, i + 1);
      out.x = this.x[i] + (this.x[j] - this.x[i]) * k; out.y = this.y[i] + (this.y[j] - this.y[i]) * k;
      out.vx = this.vx[j]; out.vy = this.vy[j]; out.f = this.f[j];
      return out;
    }
  }
  LL.Hist = Hist;

  const tmp = {};
  // Retarded time: when did the light leave `hist` that reaches (px,py) at time T?
  function retard(px, py, T, hist) {
    let lo, hi = Math.min(T, hist.last * DT);
    hist.at(hi, tmp);
    let g = T - hi - Math.hypot(tmp.x - px, tmp.y - py);
    if (g >= 0) return hi; // the object is on top of the observer, or its history ends (dead)
    let w = 64; lo = hi - w;
    for (;;) { hist.at(lo, tmp); if (T - lo - Math.hypot(tmp.x - px, tmp.y - py) >= 0 || w > 1e6) break; hi = lo; w *= 2; lo = hi - w; }
    for (let k = 0; k < 26 && hi - lo > 1e-3; k++) {
      const m = (lo + hi) / 2; hist.at(m, tmp);
      if (T - m - Math.hypot(tmp.x - px, tmp.y - py) >= 0) lo = m; else hi = m;
    }
    return lo;
  }
  LL.retard = retard;

  const gammaU = (ux, uy) => Math.sqrt(1 + ux * ux + uy * uy);
  function setU(e, ux, uy) { e.ux = ux; e.uy = uy; const g = gammaU(ux, uy); e.vx = ux / g; e.vy = uy / g; e.g = g; }
  function setV(e, vx, vy) { const g = 1 / Math.sqrt(1 - vx * vx - vy * vy); setU(e, vx * g, vy * g); }
  LL.setV = setV;

  const STOPOPS = { go: 1, catch: 1, ram: 1, stop: 1 };

  class World {
    constructor(m, opts) {
      opts = opts || {};
      const map = m.map;
      this.m = m; this.i = 0; this.t = 0; this.belief = false;
      this.station = Object.assign({ id: 'station', name: 'Station', vx: 0, vy: 0, heard: {} }, map.station);
      this.bodies = map.bodies || [];
      this.shadows = map.shadows || [];
      this.probes = []; this.things = []; this.signals = []; this.flares = [];
      this.news = []; this.log = []; this.sent = []; this.radio = [];
      this.flags = {}; this.sid = 1; this.outcome = null; this.score = {};
      for (const s of map.probes || []) this.addProbe(s);
      for (const s of map.things || []) this.addThing(s);
      for (const f of map.flares || []) this.flares.push(Object.assign({ beta: 0.4, dur: 120, seen: {}, hit: {} }, f));
      this.goals = (m.goals || []).map(g => Object.assign({ need: 1, have: 0, done: false, known: false }, g));
      if (m.start) m.start(this);
      this.record(); this.look(); this.deliver();
    }
    addProbe(s) {
      const c = LL.CLASSES[s.cls];
      const p = Object.assign({ kind: 'probe', a: c.a, fuel: c.fuel, fuel0: s.fuel || c.fuel, sensor: c.sensor, relay: c.relay, vx: 0, vy: 0, ux: 0, uy: 0, g: 1, tau: 0,
        dead: false, prog: [], pc: 0, opTau: 0, opT: 0, reflex: null, stack: null, order: 0, heard: {}, cargo: null, track: {}, armT: -1, reports: [], rp: 0, snaps: [], shield: false, burn: false }, s);
      if (s.vx || s.vy) setV(p, s.vx || 0, s.vy || 0);
      p.hist = new Hist(this.i); p.hist.fuel = []; p.hist.tau = [];
      p.known = { tr: -1e9, live: false };
      this.probes.push(p); this.snap(p); return p;
    }
    addThing(s) {
      const e = Object.assign({ kind: 'thing', vx: 0, vy: 0, ux: 0, uy: 0, g: 1, a: 0, dark: false, sensor: 0, heard: {}, reports: [], rp: 0, carrier: null, burn: false, dead: false }, s);
      if (s.vx || s.vy) setV(e, s.vx || 0, s.vy || 0);
      e.hist = new Hist(this.i); e.known = { tr: -1e9, live: false };
      this.things.push(e); return e;
    }
    ent(id) { return this.probes.find(p => p.id === id) || this.things.find(p => p.id === id) || this.bodies.find(p => p.id === id) || (id === 'station' ? this.station : null); }
    snap(p) { p.snaps.push({ i: this.i, prog: p.prog, pc: p.pc, opTau: p.opTau, opT: p.opT, reflex: p.reflex, stack: p.stack, order: p.order, armT: p.armT, heard: Object.assign({}, p.heard), cargo: p.cargo && p.cargo.id }); }
    clear(ax, ay, bx, by) { // no shadow between two points
      for (const s of this.shadows) {
        if (Math.hypot(ax - s.x, ay - s.y) < s.r || Math.hypot(bx - s.x, by - s.y) < s.r) continue;
        if (LL.segDist(s.x, s.y, ax, ay, bx, by) < s.r) return false;
      }
      return true;
    }

    // ---- orders and signals
    send(id, prog, reflex) {
      const lim = this.m.orderLimit;
      if (lim && this.sent.length >= lim) return null;
      const s = this.emit('order', this.station, { to: id, prog, reflex: reflex || null });
      this.sent.push({ i: this.i, t: this.t, id, prog, reflex: reflex || null, sid: s.id });
      return s;
    }
    emit(kind, src, extra) {
      const s = Object.assign({ id: this.sid++, kind, src: src.id, t: this.t, x: src.x, y: src.y, em: [{ x: src.x, y: src.y, t: this.t, n: src.id, passed: {} }], got: {} }, extra);
      s.got[src.id] = this.t; this.signals.push(s); return s;
    }
    report(e, type, text, extra) {
      const r = Object.assign({ t: this.t, type, text, ent: e.id, x: e.x, y: e.y }, extra);
      e.reports.push(r); if (!this.belief) this.log.push(r); return r;
    }
    signalStep() {
      const t = this.t;
      for (const s of this.signals) {
        if (s.over) continue;
        if (s.t > t) continue;
        const nodes = s.kind === 'order' ? this.probes : this.nodes();
        let far = true;
        for (let e = 0; e < s.em.length; e++) {
          const em = s.em[e], R = t - em.t;
          for (const n of nodes) {
            if (em.passed[n.id] || n.id === em.n) continue;
            if (n.activeFrom > this.i) { far = false; continue; }
            const d = Math.hypot(n.x - em.x, n.y - em.y);
            if (d > R) { far = false; continue; }
            em.passed[n.id] = 1;
            if (s.got[n.id] !== undefined || n.dead) continue;
            // a belief may start after the ring went by
            const px = n.x - n.vx * DT, py = n.y - n.vy * DT, d0 = Math.hypot(px - em.x, py - em.y), g0 = d0 - (R - DT), g1 = d - R;
            if (g0 < -0.75 && this.belief) continue;
            if ((n.rx && s.kind === 'order' && d > n.rx) || !this.clear(em.x, em.y, n.x, n.y)) { s.blocked = true; continue; }
            const at = g0 > g1 && g0 > 0 ? t - DT + DT * LL.clamp(g0 / (g0 - g1), 0, 1) : t;
            s.got[n.id] = at;
            if (n.relay && (s.kind === 'order' || s.kind === 'mark') && s.to !== n.id) { s.em.push({ x: n.x, y: n.y, t: at, n: n.id, passed: {} }); far = false; }
            this.hear(n, s, at);
          }
        }
        if (far) s.over = true;
      }
    }
    nodes() { return this._nodes && this._nodes.length === this.probes.length + this.things.length + 1 ? this._nodes : (this._nodes = [this.station, ...this.probes, ...this.things]); }
    hear(n, s, at) {
      if (s.kind === 'order') {
        if (s.to !== n.id || s.id < n.order) return;
        n.order = s.id; n.reflex = s.reflex; n.armT = this.t;
        if (n.stack && n.prog[n.pc] && n.prog[n.pc].op === 'shield') n.stack = { prog: s.prog, pc: 0, resume: true }; // it finishes the reflex first
        else { n.prog = s.prog; n.pc = 0; n.stack = null; n.opTau = n.tau; n.opT = this.t; n.shield = false; }
        this.report(n, 'order', n.name + ' received your order', { sid: s.id });
        this.snap(n);
      } else {
        n.heard[s.kind] = this.t; n.heardLast = s;
        if (n.kind === 'probe') {
          if (s.kind === 'pulse' || s.kind === 'mark' || s.kind === 'call') this.report(n, 'toa', n.name + ' heard ' + (s.kind === 'pulse' ? 'pulse ' + s.n : s.kind === 'call' ? 'the call' : 'a mark'), { sig: s.kind, n: s.n, at, sid: s.id });
          this.snap(n);
        } else if (n.kind === 'thing' && n.onHear) n.onHear(this, n, s, at);
        else if (n.id === 'station' && !this.belief) this.news.push({ t: this.t, type: 'toa', sig: s.kind, n: s.n, at, ent: 'station', sid: s.id, src: s.src, x: n.x, y: n.y, tr: at, text: s.kind === 'flash' ? 'Solar flash seen' : s.kind === 'call' ? 'The station heard the call of the Visitor' : s.kind === 'pulse' ? 'The station heard pulse ' + s.n : 'The station heard a mark' });
      }
    }

    // ---- what a probe can see by itself
    target(p, op) {
      const e = this.things.find(x => x.id === op.id);
      let k = p.track[op.id];
      if (e && !(e.activeFrom > this.i)) {
        if (this.belief) k = { x: e.x, y: e.y, vx: e.vx, vy: e.vy, t: this.t };
        else {
          const tr = retard(p.x, p.y, this.t, e.hist), s = e.hist.at(tr);
          const near = Math.hypot(s.x - p.x, s.y - p.y) <= p.sensor;
          if ((near || !e.dark || (s.f & BURN)) && (near || this.clear(p.x, p.y, s.x, s.y))) k = { x: s.x, y: s.y, vx: s.vx, vy: s.vy, t: tr, seen: true };
        }
      }
      if (!k) k = op.track;
      if (!k) return null;
      p.track[op.id] = k;
      const d = this.t - k.t;
      return { x: k.x + k.vx * d, y: k.y + k.vy * d, vx: k.vx, vy: k.vy, e };
    }

    // ---- probe control
    push(p, dux, duy) { // engine: change of proper velocity, limited by thrust and fuel
      let d = Math.hypot(dux, duy); const max = p.a * DT;
      if (d < 1e-9) return;
      if (d > max) { dux *= max / d; duy *= max / d; d = max; }
      const cost = d / p.g;
      if (p.fuel <= 0) { if (!p.dry) { p.dry = true; this.report(p, 'dry', p.name + ' has no fuel left'); } return; }
      p.fuel = Math.max(0, p.fuel - cost);
      setU(p, p.ux + dux, p.uy + duy); if (d > max * 0.15) p.burn = true;
    }
    next(p) { p.pc++; p.opTau = p.tau; p.opT = this.t; this.snap(p); }
    act(p) {
      p.burn = false; p.shield = false;
      if (p.dead) return;
      // reflex
      const rf = p.reflex;
      if (rf && !p.stack && p.heard[rf.when] !== undefined && p.heard[rf.when] > p.armT) {
        p.stack = { prog: p.prog, pc: p.pc, resume: rf.resume !== false, left: 0 };
        p.prog = rf.ops; p.pc = 0; p.opTau = p.tau; p.opT = this.t; p.armT = this.t;
        this.report(p, 'reflex', p.name + ' reflex: ' + LL.reflexName(rf)); this.snap(p);
      }
      for (let guard = 0; guard < 10; guard++) {
        const op = p.prog[p.pc];
        if (!op) {
          if (p.stack) {
            const s = p.stack; p.stack = null;
            if (s.resume) { p.prog = s.prog; p.pc = s.pc; } else { p.prog = []; p.pc = 0; }
            p.opTau = p.tau; p.opT = this.t; this.snap(p); continue;
          }
          return;
        }
        if (!this.op(p, op)) return;
      }
    }
    op(p, op) { // returns true when the step is complete and the next one may start now
      const t = this.t;
      switch (op.op) {
        case 'wait': {
          let ok = false;
          if (op.kind === 'clock') ok = t >= op.t - 1e-6;
          else if (op.kind === 'dt') ok = p.tau - p.opTau >= op.d - 1e-6;
          else if (op.kind === 'hear') ok = p.heard[op.sig] !== undefined && p.heard[op.sig] >= p.opT;
          if (ok) this.next(p);
          return ok;
        }
        case 'shield':
          if (p.tau - p.opTau >= op.d - 1e-6) { this.next(p); this.report(p, 'open', p.name + ' lowered its shield'); return true; }
          p.shield = true; return false;
        case 'mark':
          this.next(p); this.report(p, 'mark', p.name + ' sent a mark'); this.emit('mark', p, { n: ++p.marks || (p.marks = 1) }); return true;
        case 'stop': {
          this.push(p, -p.ux, -p.uy);
          if (Math.hypot(p.ux, p.uy) < 1e-6) { this.next(p); this.report(p, 'done', p.name + ' stopped'); return true; }
          return false;
        }
        case 'go': {
          const rx = op.x - p.x, ry = op.y - p.y, d = Math.hypot(rx, ry), cr = op.cruise || 0.3, uc = cr / Math.sqrt(1 - cr * cr);
          if (op.pass) {
            const v = Math.hypot(p.vx, p.vy);
            if (d < Math.max(0.1, v * DT) || (d < 2 && rx * p.vx + ry * p.vy < 0)) { this.next(p); this.report(p, 'done', p.name + ' passed ' + (op.name || 'the point'), { to: op.to }); return true; }
            this.push(p, rx / d * uc - p.ux, ry / d * uc - p.uy); return false;
          }
          if (d < 0.04 && Math.hypot(p.ux, p.uy) < 0.02) {
            p.x = op.x; p.y = op.y; setU(p, 0, 0); this.next(p); this.report(p, 'done', p.name + ' arrived at ' + (op.name || 'the point'), { to: op.to }); return true;
          }
          const gd = 1 + p.a * 0.9 * d, ub = Math.sqrt(gd * gd - 1), ud = Math.min(ub, uc, d / DT);
          this.push(p, rx / d * ud - p.ux, ry / d * ud - p.uy); return false;
        }
        case 'catch': {
          const s = this.target(p, op); if (!s) return false;
          const rx = s.x - p.x, ry = s.y - p.y, d = Math.hypot(rx, ry) || 1e-9, V = Math.hypot(s.vx, s.vy), G = 1 / Math.sqrt(1 - V * V);
          const rvx = p.vx - s.vx, rvy = p.vy - s.vy;
          const wide = s.e && s.e.loose; if (d < (wide ? 1.5 : 0.25) && Math.hypot(rvx, rvy) < (wide ? 0.14 : 0.03) && this.grab(p, s.e)) { this.next(p); return true; }
          const vr = Math.min(Math.sqrt(2 * p.a * 0.8 / (G * G * G) * d), d / DT * 0.6);
          let vx = s.vx + rx / d * vr, vy = s.vy + ry / d * vr;
          const v = Math.hypot(vx, vy), cap = Math.min(0.9, Math.max(op.cruise || 0.3, V + 0.1));
          if (v > cap) { // keep the sideways part, cut the closing part
            let k = 1; for (let q = 0; q < 12; q++) { k *= 0.85; vx = s.vx + rx / d * vr * k; vy = s.vy + ry / d * vr * k; if (Math.hypot(vx, vy) <= cap) break; }
          }
          const g = 1 / Math.sqrt(1 - Math.min(0.98, vx * vx + vy * vy));
          this.push(p, vx * g - p.ux, vy * g - p.uy); return false;
        }
        case 'ram': {
          const s = this.target(p, op); if (!s) return false;
          if (s.e && s.e.dead) { this.next(p); return true; }
          const rx = s.x - p.x, ry = s.y - p.y, cr = op.cruise || 0.3;
          const A = s.vx * s.vx + s.vy * s.vy - cr * cr, B = 2 * (rx * s.vx + ry * s.vy), C = rx * rx + ry * ry;
          let T = 0; const D = B * B - 4 * A * C;
          if (D >= 0) { const q = Math.sqrt(D), a1 = (-B - q) / (2 * A), a2 = (-B + q) / (2 * A), lo = Math.min(a1, a2), hi = Math.max(a1, a2); T = lo > 0 ? lo : hi > 0 ? hi : 0; }
          else T = Math.max(0, -B / (2 * (A + cr * cr) || 1)); // cannot reach it: go to its closest point
          const ax = rx + s.vx * T, ay = ry + s.vy * T, ad = Math.hypot(ax, ay) || 1e-9, uc = cr / Math.sqrt(1 - cr * cr), ud = Math.min(uc, ad / DT);
          this.push(p, ax / ad * ud - p.ux, ay / ad * ud - p.uy);
          const vx = (p.vx - s.vx) * DT, vy = (p.vy - s.vy) * DT;
          if (s.e && LL.segDist(0, 0, rx, ry, rx - vx, ry - vy) < 0.5) { this.next(p); this.contact(p, s.e); return false; }
          return false;
        }
        default: this.next(p); return true;
      }
    }
    grab(p, e) {
      if (!e || e.carrier || e.dead) return false;
      if (Math.hypot(e.x - p.x, e.y - p.y) > (e.loose ? 2 : 0.6)) return false;
      if (p.cargo) { p.cargo.carrier = null; p.cargo = null; } // it leaves the old one here
      this.hold(p, e); if (!e.loose) setU(p, e.ux, e.uy);
      if (e.onGrab && !this.belief) e.onGrab(this, e, p);
      this.report(p, 'grab', p.name + ' has ' + e.name, { id: e.id }); return true;
    }
    hold(p, e) { e.carrier = p; p.cargo = e; e.burn = false; e.off = [e.x - p.x, e.y - p.y]; } // the line pulls it in slowly
    contact(p, e) {
      if (this.belief) { this.report(p, 'hit', p.name + ' hits ' + e.name, { id: e.id }); p.dead = true; return; }
      if (e.dead) return;
      this.report(p, 'hit', p.name + ' hit ' + e.name, { id: e.id });
      this.report(e, 'hit', e.name + ' was hit', { id: e.id });
      e.dead = p.dead = true; e.tDead = p.tDead = this.t; e.hitBy = p.id;
    }
    kill(p, why) { if (p.dead) return; this.report(p, 'lost', p.name + ' is lost: ' + why); p.dead = true; p.tDead = this.t; }

    // ---- one step
    step() {
      this.i++; this.t = this.i * DT;
      for (const p of this.probes) {
        if (p.activeFrom >= this.i) continue;
        if (p.dead) continue;
        this.act(p);
        p.tau += DT / p.g; p.x += p.vx * DT; p.y += p.vy * DT;
      }
      for (const e of this.things) {
        if (e.activeFrom >= this.i || e.dead) continue;
        if (e.carrier) { const c = e.carrier, o = e.off || (e.off = [0, 0]); o[0] *= 0.94; o[1] *= 0.94; e.x = c.x + o[0]; e.y = c.y + o[1]; setU(e, c.ux, c.uy); if (c.dead) e.carrier = null; continue; }
        e.burn = false;
        if (e.ai && !this.belief) LL.AI[e.ai](this, e);
        else if (e.plan === 'brake' && this.t > 0) this.thrust(e, -e.ux, -e.uy); // a burn that everyone can predict
        e.x += e.vx * DT; e.y += e.vy * DT;
      }
      const as = this.assume; if (as && !as.done && this.t >= as.t) { const e = this.things.find(q => q.id === as.id); as.done = true; if (e) this.emit('call', e, {}); }
      this.signalStep();
      this.flareStep();
      this.record();
      if (this.belief) return;
      if (this.m.step) this.m.step(this);
      this.goalStep(); this.look(); this.deliver(); if (this.i % 4 === 0) this.chat();
    }
    thrust(e, dux, duy) { // engine of a thing
      let d = Math.hypot(dux, duy); const max = e.a * DT; if (d < 1e-9) return;
      if (d > max) { dux *= max / d; duy *= max / d; d = max; }
      setU(e, e.ux + dux, e.uy + duy); if (d > max * 0.15) e.burn = true;
    }
    record() {
      for (const p of this.probes) if (!(p.activeFrom > this.i) && !(p.dead && p.tDead < this.t)) { p.hist.push(p, (p.burn ? BURN : 0) | (p.shield ? SHIELD : 0) | (p.dead ? DEAD : 0)); p.hist.fuel.push(p.fuel); p.hist.tau.push(p.tau); }
      for (const e of this.things) if (!(e.activeFrom > this.i) && !(e.dead && e.tDead < this.t)) e.hist.push(e, (e.burn ? BURN : 0) | (e.dead ? DEAD : 0));
    }
    flareStep() {
      for (const f of this.flares) {
        const R = this.t - f.t0; if (R < 0) continue;
        if (!f.lit) { f.lit = true; f.sig = this.emit('flash', { id: 'sun', x: f.x, y: f.y }, {}); }
        if (this.belief && !f.front) continue;
        for (const p of this.probes) {
          if (p.dead || p.hard || p.activeFrom > this.i) continue;
          const d = Math.hypot(p.x - f.x, p.y - f.y), a = R * f.beta;
          if (d <= a && d >= (R - f.dur) * f.beta && !p.shield) { this.kill(p, 'solar particles'); }
          else if (d <= a && d >= (R - f.dur) * f.beta && !f.hit[p.id]) { f.hit[p.id] = 1; this.report(p, 'safe', p.name + ' is in the particle storm, shield up'); }
        }
      }
    }

    // ---- goals (truth). Each success makes a report, and the station learns it later.
    goalDone(g, e) {
      g.done = true; g.doneT = this.t;
      this.report(e, 'goal', g.doneText || g.text, { goal: g.id });
    }
    goalStep() {
      for (const g of this.goals) {
        if (g.done || g.failed) continue;
        if (g.after && !this.goals.find(q => q.id === g.after).done) continue;
        const fn = LL.GOALS[g.kind]; if (fn) fn(this, g);
      }
    }

    // ---- what the station knows
    look() {
      const S = this.station, T = this.t;
      const via = (r, e, need) => { // e seen through r
        if (r === e || r.known.tr < -1e8 || !r.known.live) return -1e9;
        const T1 = r.known.tr, a = r.hist.at(T1), tr = retard(a.x, a.y, T1, e.hist);
        return need(a, e.hist.at(tr, {}), r, tr) ? tr : -1e9;
      };
      const linkP = (a, b, e) => !(e && e.rx && Math.hypot(a.x - b.x, a.y - b.y) > e.rx) && this.clear(a.x, a.y, b.x, b.y);
      const relays = this.probes.filter(p => p.relay), rest = this.probes.filter(p => !p.relay);
      const upd = (e, tr) => {
        const k = e.known; k.live = tr > -1e8;
        if (e.dead && tr >= e.tDead - 1e-3) { k.dead = true; }
        if (tr > k.tr) { k.tr = tr; }
      };
      const direct = (e) => { const tr = retard(S.x, S.y, T, e.hist), b = e.hist.at(tr, {}); return linkP(S, b, e) ? tr : -1e9; };
      for (const r of relays) upd(r, direct(r));
      if (relays.length > 1) for (const r of relays) { let b = r.known.live ? direct(r) : -1e9; for (const q of relays) if (q !== r) b = Math.max(b, via(q, r, linkP)); upd(r, b); }
      for (const p of rest) { let b = direct(p); for (const r of relays) b = Math.max(b, via(r, p, (a, q) => linkP(a, q, p))); upd(p, b); }
      for (const e of this.things) {
        let b = -1e9;
        const tr = retard(S.x, S.y, T, e.hist), s = e.hist.at(tr, {});
        const bright = !e.dark || (s.f & BURN);
        if ((bright || Math.hypot(s.x - S.x, s.y - S.y) < 3) && linkP(S, s)) b = tr;
        const need = (a, q, r) => { const near = Math.hypot(a.x - q.x, a.y - q.y) <= r.sensor; return near || ((!e.dark || (q.f & BURN)) && linkP(a, q)); };
        for (const p of this.probes) if (!p.dead || p.known.tr < p.tDead) b = Math.max(b, via(p, e, need));
        upd(e, b);
      }
    }
    deliver() { // reports whose light has arrived
      for (const e of this.probes.concat(this.things)) {
        while (e.rp < e.reports.length && e.reports[e.rp].t <= e.known.tr + 1e-3) {
          const r = e.reports[e.rp++];
          const n = Object.assign({}, r, { t: this.t, tr: r.t }); this.news.push(n);
          if (r.type === 'goal') { const g = this.goals.find(q => q.id === r.goal); g.known = true; g.knownT = this.t; }
          if (r.type === 'lost') n.bad = true;
          if (this.m.news) this.m.news(this, n);
        }
      }
      if (this.outcome) return;
      const req = this.goals.filter(g => !g.bonus);
      if (req.length && req.every(g => g.known)) this.outcome = { win: true, t: this.t };
      const bad = this.goals.find(g => g.failKnown);
      if (bad) this.outcome = { win: false, t: this.t, why: bad.failKnown };
      else if (this.m.deadline && this.t >= this.m.deadline && !this.outcome) this.outcome = { win: false, t: this.t, why: 'Time ran out. ' + (this.m.lateText || '') };
    }
    chat() { // lines that do not stop the clock
      const L = root.LL.TALK && root.LL.TALK[this.m.id]; if (!L) return;
      L.forEach((c, i) => { const k = 'talk' + i; if (this.flags[k]) return; if (typeof c[0] === 'number' ? this.t >= c[0] : this.news.some(n => n.text.includes(c[0]))) { this.flags[k] = 1; this.news.push({ t: this.t, tr: this.t, type: 'chat', who: c[1], text: c[2] }); } });
    }
    say(who, text, key) { // a message from a person at the station
      if (key) { if (this.flags[key]) return; this.flags[key] = 1; }
      this.radio.push({ t: this.t, who, text }); this.news.push({ t: this.t, tr: this.t, type: 'radio', who, text });
    }
    // What the station knows of a probe's program and cargo.
    snapOf(p) { let s = p.snaps[0]; const i = p.known.tr / DT; for (const q of p.snaps) if (q.i <= i + 1e-6) s = q; else break; return s; }
    // Does the station know that a probe holds this thing? The true carrier must not show before its light arrives.
    held(e) { return !!e.hidden || this.probes.some(p => p.known.tr > -1e8 && this.snapOf(p).cargo === e.id); }
    // Known state of a thing or probe, as the station sees it now.
    seen(e) { if (e.known.tr < -1e8) return null; const s = e.hist.at(e.known.tr, {}); s.t = e.known.tr; s.live = e.known.live; s.dead = e.known.dead; return s; }
  }
  LL.World = World;

  // ---- goal kinds
  const near = (p, b, r) => Math.hypot(p.x - b.x, p.y - b.y) <= r;
  const slow = p => Math.hypot(p.vx, p.vy) < 0.004;
  LL.GOALS = {
    visit(w, g) {
      const b = w.ent(g.at);
      for (const p of w.probes) if (!p.dead && (!g.by || g.by === p.id) && near(p, b, g.r || 0.3) && (g.pass || slow(p))) {
        if (g.from && w.t < g.from) continue;
        w.goalDone(g, p); return;
      }
    },
    grab(w, g) { const e = w.ent(g.at); if (e.carrier) w.goalDone(g, e.carrier); },
    bring(w, g) { const e = w.ent(g.what), b = w.ent(g.at); if (e.carrier && near(e, b, 0.3) && slow(e)) w.goalDone(g, e.carrier); },
    data(w, g) { // minutes of observation at a place
      const b = w.ent(g.at);
      (g.log = g.log || [])[w.i] = g.have;
      for (const p of w.probes) if (!p.dead && !p.shield && near(p, b, g.r || 0.5)) { g.have += LL.DT; if (g.have >= g.need) { w.goalDone(g, p); return; } break; }
    },
    find(w, g) { const e = w.ent(g.at); for (const p of w.probes) if (!p.dead && Math.hypot(p.x - e.x, p.y - e.y) <= p.sensor) { w.goalDone(g, p); return; } },
    alive(w, g) { // all probes must live to the end; success comes with the other goals
      for (const p of w.probes) if (p.known.dead && !g.failKnown) { g.failKnown = p.name + ' was lost.'; }
      if (w.goals.every(q => q === g || q.bonus || q.known)) { g.done = g.known = true; g.doneT = w.t; }
    }
  };
  LL.AI = {};
})(typeof window !== 'undefined' ? window : globalThis);
