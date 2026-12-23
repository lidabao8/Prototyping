import * as T from 'three';
import { box, crease, merge, rod, JETS } from './ship.js';
import { rng } from './noise.js';

// Flight deck. One unit is about a meter here, with the pilot's eye at the origin, looking along -z.
// The main panel stays in the lower quarter of the view, and the window frame is thin.
const W = 1640, H0 = 348, H1 = 62, SC = [[0, 0, 0.46], [-0.42, 640 / W, 0.355], [0.42, 1140 / W, 0.355]]; // screens: x, atlas offset, width
const paper = '#e9e4d8', dim = '#b4b8b2', amber = '#ffb454', red = '#ff6a4a', green = '#8fe0a8';
export class Cockpit {
  constructor(parent) {
    this.root = new T.Group(); this.root.position.set(0, 1.25, -2.9); this.root.visible = false; parent.add(this.root); this.clock = 0; this.sway = new T.Vector3();
    const r = rng(31), g = 0x4d5257, d = 0x25282c, k = 0x131517, pale = 0x858a8b, rust = 0xa34a22, yel = 0xc99b3a;
    const mat = this.mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.25, envMapIntensity: 0.55, side: T.DoubleSide });
    // Soft fill from the screens and the deck lamps, so that the parts that face the pilot are readable
    mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 cN,cP;').replace('#include <begin_vertex>', '#include <begin_vertex>\ncN=normal;cP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 cN,cP;').replace('#include <opaque_fragment>', 'outgoingLight*=.8;outgoingLight+=diffuseColor.rgb*(vec3(.26,.24,.21)*max(0.,.4+cN.z*.45+cN.y*.3)+vec3(.05,.07,.085)*max(0.,-cN.y));\n#include <opaque_fragment>'); };
    const S = [], add = (o, c) => S.push([o, c]), mesh = (o, p = this.root) => { const m = new T.Mesh(merge(o), mat); p.add(m); return m; };
    const cyl = (a, b, h, n = 16) => crease(new T.CylinderGeometry(a, b, h, n), 0.6);
    // Window frame: thin posts, joined by a sill and a header, continued by side rails
    const F = [[-0.84, -0.37, -1.08], [-1.1, 0.02, -0.98], [-0.66, 0.8, -0.86]], mir = p => [-p[0], p[1], p[2]];
    for (const q of [p => p, mir]) { add(rod(q(F[0]), q(F[1]), 0.02), d); add(rod(q(F[1]), q(F[2]), 0.02), d); add(rod(q(F[1]), q([-1.12, 0.02, 0.7]), 0.022), d); add(rod(q(F[2]), q([-0.66, 0.82, 0.7]), 0.026), d); add(rod(q([-1.12, 0.02, -0.05]), q([-0.66, 0.82, -0.05]), 0.02), d);
      for (let i = 0; i < 9; i++) { const f = i / 9 + 0.05, x = q([-1.1, 0.02, -0.98 + f * 1.6]); add(box(0.05, 0.012, 0.012, ...x), pale); } }
    add(rod(F[2], mir(F[2]), 0.026), d);
    // Glare shield and sill
    add(box(1.72, 0.022, 0.2, 0, -0.352, -1.15), k); add(box(1.72, 0.03, 0.02, 0, -0.356, -1.045), d); for (const s of [-1, 1]) add(rod([s * 0.2, -0.335, -1.12], [s * 0.72, -0.335, -1.12], 0.008), pale);
    // Side walls below the window line, floor, rear bulkhead with a hatch
    for (const s of [-1, 1]) {
      add(box(0.03, 1.06, 2, s * 1.14, -0.53, -0.06), 0x383c40); add(box(0.05, 0.04, 1.7, s * 1.11, -0.015, -0.14), d);
      add(box(0.4, 0.66, 0.025, s * 0.99, -0.69, -1.0, 0, -s * 0.5), 0x383c40); add(rod([s * 0.84, -0.36, -1.09], [s * 1.13, -0.36, -0.93], 0.012), d);
      for (let i = 0; i < 5; i++) add(box(0.02, 0.2, 0.26, s * 1.115, -0.14, -0.72 + i * 0.31), i % 2 ? pale : d); for (const y of [-0.3, -0.34, -0.38]) add(rod([s * 1.1, y, -0.95], [s * 1.1, y, 0.7], 0.012), y < -0.35 ? rust : pale);
      // Side console, with a top that carries switches and a hand controller
      add(box(0.34, 0.05, 0.86, s * 0.84, -0.53, -0.42), 0x2e3236); add(box(0.32, 0.5, 0.84, s * 0.84, -0.79, -0.42), d);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) { const x = s * (0.8 + j * 0.07), z = -0.8 + i * 0.075; if (i > 1 && i < 5 && j === 2) continue; add(box(0.045, 0.02, 0.05, x, -0.5, z), [k, pale, k, d, k, rust, k, yel][(i * 3 + j * 5) % 8]); }
      for (let i = 0; i < 3; i++) add(cyl(0.022, 0.026, 0.035).translate(s * 0.94, -0.488, -0.62 + i * 0.1), pale);
      add(box(0.12, 0.7, 0.03, s * 0.52, 0.06, 0.86), d);
    }
    add(box(2.36, 0.04, 2.3, 0, -1.05, -0.1), k); add(box(2.3, 2.1, 0.04, 0, 0, 0.92), g); add(box(0.72, 1.3, 0.05, 0, -0.1, 0.89), pale); add(box(0.6, 1.16, 0.06, 0, -0.1, 0.88), d); add(crease(new T.TorusGeometry(0.13, 0.018, 8, 24), 1).translate(0, 0, 0.83), yel);
    add(box(0.42, 0.62, 0.1, 0, -0.42, 0.34), k); add(box(0.26, 0.17, 0.09, 0, -0.02, 0.36), k); for (const s of [-1, 1]) add(rod([s * 0.13, 0.02, 0.29], [s * 0.18, -0.7, 0.27], 0.018), rust);
    // Overhead panel, above the normal view
    add(box(0.9, 0.05, 0.62, 0, 0.86, -0.42), d); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = -0.36 + i * 0.09, z = -0.64 + j * 0.13; if (j % 2) add(cyl(0.016, 0.02, 0.03, 12).translate(x, 0.825, z), pale); else { add(box(0.034, 0.008, 0.05, x, 0.832, z), g); add(rod([x, 0.83, z], [x, 0.795, z + (r() < 0.7 ? -0.014 : 0.014)], 0.005), paper); } }
    mesh(S);

    // Main panel. Local axes: x right, y up the slope, z out of the panel
    const P = this.panel = new T.Group(); P.position.set(0, -0.54, -0.885); P.rotation.x = -0.742; this.root.add(P); const Q = [], put = (o, c) => Q.push([o, c]);
    put(box(1.66, 0.49, 0.03, 0, 0, -0.018), g);
    const legend = document.createElement('canvas'); legend.width = 1660; legend.height = 490; const x = legend.getContext('2d'), px = u => (u + 0.83) * 1000, py = v => (0.245 - v) * 1000; x.fillStyle = '#33373b'; x.fillRect(0, 0, 1660, 490);
    for (let i = 0; i < 900; i++) { x.globalAlpha = 0.05 + r() * 0.08; x.fillStyle = r() < 0.5 ? '#000' : '#cfd2cf'; x.fillRect(r() * 1660, r() * 490, 1 + r() * 26, 1 + r() * 2); } x.globalAlpha = 1; x.textAlign = 'center'; x.font = '700 17px Sofia, sans-serif';
    const frame = (u, v, w, h, t) => { x.strokeStyle = '#8f948f'; x.lineWidth = 2; x.strokeRect(px(u - w / 2), py(v + h / 2), w * 1000, h * 1000); if (t) { const m = x.measureText(t).width + 12; x.fillStyle = '#33373b'; x.fillRect(px(u) - m / 2, py(v + h / 2) - 8, m, 16); x.fillStyle = '#d8d4c8'; x.fillText(t, px(u), py(v + h / 2) + 5); } };
    for (const [u, , w] of SC) { for (const s of [-1, 1]) { put(box(0.014, 0.236, 0.022, u + s * (w / 2 + 0.004), 0.115, 0.006), d); for (let i = 0; i < 5; i++) put(box(0.011, 0.02, 0.012, u + s * (w / 2 + 0.004), 0.035 + i * 0.04, 0.018), pale); } for (const v of [-0.003, 0.233]) put(box(w + 0.02, 0.013, 0.022, u, v, 0.006), d); }
    this.tog = []; const sw = (u, v, on, guard) => { put(cyl(0.011, 0.011, 0.012, 6).rotateX(1.5708).translate(u, v, 0.004), pale); put(rod([u, v, 0.006], [u, v + (on ? 0.013 : -0.013), 0.034], 0.0042), 0xd8d4c8); if (guard) { put(box(0.006, 0.05, 0.026, u - 0.017, v, 0.012), rust); put(box(0.006, 0.05, 0.026, u + 0.017, v, 0.012), rust); } };
    const knob = (u, v, a, R = 0.018) => { put(cyl(R, R * 1.15, 0.026, 18).rotateX(1.5708).translate(u, v, 0.013), k); put(box(0.004, R * 0.95, 0.004, 0, R * 0.5, 0.027).rotateZ(a).translate(u, v, 0), 0xe9e4d8); x.strokeStyle = '#b9b6ab'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const t = 2.4 - i * 0.6 + 1.57; x.beginPath(); x.moveTo(px(u) + Math.cos(t) * R * 1350, py(v) - Math.sin(t) * R * 1350); x.lineTo(px(u) + Math.cos(t) * R * 1650, py(v) - Math.sin(t) * R * 1650); x.stroke(); } };
    // Switch rows, with the first one just below the screens
    const N1 = ['RCS A', 'RCS B', 'SAS', 'GYRO'], N2 = ['PUMP 1', 'PUMP 2', 'IGN', 'PURGE'];
    for (const [s, N, t] of [[-1, N1, 'ATTITUDE'], [1, N2, 'DRIVE']]) { frame(s * 0.42, -0.062, 0.355, 0.075, t); N.forEach((n, i) => { const u = s * 0.42 - 0.13 + i * 0.087; sw(u, -0.055, i < 3, i === 3); x.fillStyle = '#d8d4c8'; x.fillText(n, px(u), py(-0.092)); }); }
    for (const s of [-1, 1]) { frame(s * 0.72, 0.115, 0.17, 0.236, s < 0 ? 'CABIN' : 'COMMS'); knob(s * 0.68, 0.17, s * 0.7, 0.021); knob(s * 0.76, 0.17, -1.1, 0.021); knob(s * 0.72, 0.1, 0.4, 0.024); for (let i = 0; i < 3; i++) sw(s * 0.72 - 0.045 + i * 0.045, 0.035, i !== 1); knob(s * 0.72, -0.06, 0.2); }
    frame(0, -0.165, 1.5, 0.115, 'CIRCUIT BREAKERS'); for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { const u = -0.7 + i * 0.056, v = -0.145 - j * 0.042, out = r() < 0.08; put(cyl(0.007, 0.007, out ? 0.03 : 0.016, 10).rotateX(1.5708).translate(u, v, 0.008), out ? yel : k); }
    for (const [u, v] of [[-0.815, 0.23], [0.815, 0.23], [-0.815, -0.02], [0.815, -0.02], [-0.21, -0.09], [0.21, -0.09]]) put(cyl(0.007, 0.007, 0.005, 6).rotateX(1.5708).translate(u, v, 0.001), pale);
    mesh(Q, P);
    const lt = new T.CanvasTexture(legend); lt.colorSpace = T.SRGBColorSpace; lt.anisotropy = 8; const face = new T.Mesh(new T.PlaneGeometry(1.66, 0.49), new T.MeshStandardMaterial({ map: lt, roughness: 0.7, metalness: 0.1, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: 0.34 })); face.position.z = -0.001; P.add(face);

    // Live screens: one canvas, cut into three screens and the strip of status lights
    this.cv = document.createElement('canvas'); this.cv.width = W; this.cv.height = H0 + H1; this.x = this.cv.getContext('2d'); this.tex = new T.CanvasTexture(this.cv); this.tex.colorSpace = T.SRGBColorSpace; this.tex.generateMipmaps = true; this.tex.anisotropy = 8;
    const sm = new T.MeshBasicMaterial({ map: this.tex }), scr = (u, v, w, h, X0, Y0, w0, h0) => { const p = new T.PlaneGeometry(w, h), a = p.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, X0 + a.getX(i) * w0, 1 - (Y0 + (1 - a.getY(i)) * h0)); const m = new T.Mesh(p, sm); m.position.set(u, v, 0.004); P.add(m); };
    const V0 = H0 / (H0 + H1); for (const [u, o, w] of SC) scr(u, 0.115, w, 0.232, o, 0, (u ? 500 : 640) / W, V0); scr(0, -0.045, 0.46, 0.0445, 0, V0, 640 / W, 1 - V0);

    // Hand controllers: rotation on the right, translation on the left. Both follow your input.
    const boot = (p) => { const o = []; for (let i = 0; i < 5; i++) o.push([cyl(0.034 - i * 0.004, 0.038 - i * 0.004, 0.014).translate(0, i * 0.013, 0), k]); mesh(o, p); };
    const stick = (sx) => { const B = new T.Group(); B.position.set(sx * 0.69, -0.5, -0.79); this.root.add(B); boot(B); const G = new T.Group(); G.position.y = 0.03; B.add(G); return G; };
    const R = this.rot = stick(1); mesh([[cyl(0.012, 0.014, 0.07).translate(0, 0.04, 0), pale], [cyl(0.026, 0.021, 0.1, 14).translate(0, 0.115, 0), k], [cyl(0.03, 0.027, 0.036, 14).rotateX(0.25).translate(0, 0.178, 0.003), d], [box(0.012, 0.03, 0.02, 0, 0.13, -0.03), rust], [cyl(0.008, 0.009, 0.014, 10).translate(-0.01, 0.2, 0.006), yel], [cyl(0.006, 0.006, 0.012, 10).translate(0.013, 0.199, 0.004), rust], [box(0.056, 0.01, 0.05, 0, 0.065, 0), d]], R);
    const L = this.tra = stick(-1); mesh([[cyl(0.012, 0.014, 0.1).translate(0, 0.055, 0), pale], [cyl(0.02, 0.02, 0.12, 14).rotateZ(1.5708).translate(0, 0.12, 0), k], [cyl(0.024, 0.024, 0.014, 14).rotateZ(1.5708).translate(0.062, 0.12, 0), yel], [cyl(0.024, 0.024, 0.014, 14).rotateZ(1.5708).translate(-0.062, 0.12, 0), yel], [box(0.03, 0.03, 0.036, 0, 0.12, 0), d]], L);
    // Drive lever on the left console
    const T0 = this.lev = new T.Group(); T0.position.set(-0.56, -0.56, -0.66); this.root.add(T0); mesh([[box(0.07, 0.06, 0.2, -0.56, -0.56, -0.66), d]]); mesh([[rod([0, 0, 0], [0, 0.15, 0], 0.008), pale], [cyl(0.018, 0.018, 0.07, 12).rotateZ(1.5708).translate(0, 0.155, 0), rust]], T0);
  }
  update(dt, st) {
    if (!this.root.visible) return; const i = st.input, k = 1 - Math.exp(-dt * 18), to = (o, x, z, y = 0) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; o.rotation.y += (y - o.rotation.y) * k; };
    to(this.rot, i.y * -0.3, -i.r * 0.3, -i.x * 0.4); to(this.tra, 0, 0); const p = this.tra.position; p.x += (i.tx * 0.022 - p.x) * k; p.y += (0.03 + i.ty * 0.018 - p.y) * k; p.z += (-i.tz * 0.022 - p.z) * k;
    to(this.lev, 0.5 - st.throttle * 1.05, 0); this.clock -= dt; if (this.clock > 0) return; this.clock = 1 / 14; this.draw(st);
  }
  draw(st) {
    const x = this.x, F = (s, w = 600) => (x.font = `${w} ${s}px SofiaX, Sofia, sans-serif`), tx = (t, X, Y, c = paper, al = 'left') => { x.fillStyle = c; x.textAlign = al; x.fillText(t, X, Y); }, en = st.energyCol;
    x.fillStyle = '#0a0f10'; x.fillRect(0, 0, W, H0 + H1);
    // Centre: speed, attitude ball, relay
    F(38); tx('Speed', 20, 44, dim); F(94, 800); tx(String(Math.round(st.speed * 3)), 16, 134); F(36); tx('m/s', 20, 172, dim); F(38); tx('Slide', 20, 254, dim); F(48, 700); tx(String(Math.round(st.slide * 3)), 20, 304, st.slide > 20 ? amber : paper);
    F(38); tx('Relay', 620, 44, dim, 'right'); F(56, 700); tx(st.relay == null ? '–' : (st.relay * 0.003).toFixed(1), 620, 104, paper, 'right'); F(36); tx('km', 620, 140, dim, 'right'); F(38); tx('SAS', 620, 254, dim, 'right'); F(44, 700); tx(st.sas === 'Off' ? 'Off' : st.sas === 'Hold' ? 'Hold' : 'Lane', 620, 300, st.sas === 'Off' ? amber : green, 'right');
    this.ball(st, 312, 174, 146); x.fillStyle = '#26302f'; x.fillRect(478, 22, 22, 304); x.fillStyle = '#8cc8ff'; x.fillRect(478, 326 - 304 * st.throttle, 22, 304 * st.throttle);
    // Left: the ship from above and from behind, with the real throttle of each jet
    x.save(); x.translate(640, 0); F(38); tx('RCS', 22, 44, dim); tx('top', 150, 332, dim, 'center'); tx('rear', 382, 332, dim, 'center');
    const plan = (cx, cy, s, u, v, shape) => { x.strokeStyle = '#6f7a78'; x.lineWidth = 4; x.beginPath(); shape.forEach(([a, b], n) => x[n ? 'lineTo' : 'moveTo'](cx + a * s, cy + b * s)); x.closePath(); x.stroke(); JETS.forEach(({ p, d }, n) => { const t = st.jets[n]; if (t < 0.03) return; const X = cx + u(p) * s, Y = cy + v(p) * s, a = u(d), b = v(d), L = Math.hypot(a, b); if (L < 0.3) return; x.strokeStyle = '#d6ecff'; x.globalAlpha = 0.45 + t * 0.55; x.lineWidth = 9; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + a * (14 + t * 46), Y + b * (14 + t * 46)); x.stroke(); x.globalAlpha = 1; }); };
    plan(150, 176, 17, p => p.x, p => p.z, [[-0.3, -7.5], [0.3, -7.5], [1, -5.2], [1.4, -2.6], [2.15, -1.4], [2.15, 3.7], [1.1, 4.2], [1.2, 6.3], [-1.2, 6.3], [-1.1, 4.2], [-2.15, 3.7], [-2.15, -1.4], [-1.4, -2.6], [-1, -5.2]]);
    plan(382, 170, 32, p => p.x, p => -p.y, [[-2.15, -0.5], [-1.5, -0.7], [-0.9, -1.2], [0.9, -1.2], [1.5, -0.7], [2.15, -0.5], [2.15, 0.5], [1.5, 0.7], [0.9, 1.2], [-0.9, 1.2], [-1.5, 0.7], [-2.15, 0.5]]); x.restore();
    // Right: energy and hull
    x.save(); x.translate(1140, 0); const low = st.energy < st.tank * 0.22; F(40); tx('Energy', 22, 44, low ? red : dim); F(94, 800); tx(String(Math.ceil(st.energy)), 478, 100, low ? red : paper, 'right'); x.fillStyle = '#26302f'; x.fillRect(22, 122, 456, 44); x.fillStyle = low ? red : en; x.fillRect(22, 122, 456 * st.energy / st.tank, 44); x.fillStyle = '#0a0f10'; for (let n = 1; n < 10; n++) x.fillRect(22 + n * 45.6 - 2, 122, 4, 44);
    F(40); tx('Hull', 22, 222, dim); if (st.ammo > 0) { F(40, 700); tx(`PDC ${Math.ceil(st.ammo)} s`, 478, 222, amber, 'right'); } F(40, 700); tx(`${st.hull}%`, 122, 222, st.hull < 25 ? red : paper); x.fillStyle = '#26302f'; x.fillRect(22, 238, 456, 40); x.fillStyle = st.hull < 25 ? red : paper; x.fillRect(22, 238, 4.56 * st.hull, 40); F(36); tx(st.sector, 22, 326, dim); x.restore();
    // Status lights
    const L = [['RCS', st.level > 0.15, green], ['MAIN', st.thr > 0.05, '#8cc8ff'], ['RETRO', st.retro, amber], ['ENERGY', low, red], ['HULL', st.hull < 25, red], ['TIDE', st.tide, amber], ['HAZARD', st.hazard, red]]; F(23, 700); L.forEach(([t, on, c], q) => { x.fillStyle = on ? c : '#1b2222'; x.fillRect(q * 91.5 + 3, H0 + 6, 86, H1 - 12); tx(t, q * 91.5 + 46, H0 + 39, on ? '#0a0f10' : '#5d6665', 'center'); });
    this.tex.needsUpdate = true;
  }
  ball(st, cx, cy, R) { // attitude ball: world directions seen from the ship, nose in the middle
    const x = this.x, qi = st.q.clone().invert(), v = new T.Vector3(), to = (a, b, c) => v.set(a, b, c).applyQuaternion(qi); x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.fillStyle = '#33576b'; x.fillRect(cx - R, cy - R, R * 2, R * 2);
    const u = to(0, 1, 0).clone(), e1 = new T.Vector3(-u.y, u.x, 0); if (e1.lengthSq() < 1e-6) e1.set(1, 0, 0); e1.normalize(); const e2 = u.clone().cross(e1).normalize(); if (e2.z > 0) e2.negate(); // ground half
    x.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI; v.copy(e1).multiplyScalar(Math.cos(t)).addScaledVector(e2, Math.sin(t)); x.lineTo(cx + v.x * R, cy - v.y * R); } const a0 = Math.atan2(e1.y, -e1.x), dn = Math.atan2(u.y, -u.x); let s = dn - a0; s = Math.atan2(Math.sin(s), Math.cos(s)) < 0 ? -1 : 1; x.arc(cx, cy, R, a0, a0 + s * Math.PI, s < 0); x.closePath(); x.fillStyle = '#6b4a33'; x.fill();
    const line = (f, n, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); let on = false; for (let i = 0; i <= n; i++) { f(i / n); if (v.z < 0) { x[on ? 'lineTo' : 'moveTo'](cx + v.x * R, cy - v.y * R); on = true; } else on = false; } x.stroke(); };
    for (const p of [-60, -30, 0, 30, 60]) { const a = p / 57.3; line(t => to(Math.cos(a) * Math.cos(t * 6.2832), Math.sin(a), Math.cos(a) * Math.sin(t * 6.2832)), 48, p ? 'rgb(233 228 216/.45)' : paper, p ? 2 : 5); }
    for (let m = 0; m < 8; m++) { const a = m * 0.7854; line(t => { const b = (t - 0.5) * 2.8; to(Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)); }, 20, 'rgb(233 228 216/.35)', 2); }
    v.copy(st.v).normalize().applyQuaternion(qi); if (v.z < 0) { const X = cx + v.x * R, Y = cy - v.y * R; x.strokeStyle = '#d7f04a'; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, 13, 0, 7); for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) { x.moveTo(X + a * 13, Y + b * 13); x.lineTo(X + a * 25, Y + b * 25); } x.stroke(); }
    x.restore(); x.strokeStyle = '#5b6463'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.strokeStyle = amber; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 56, cy); x.lineTo(cx - 20, cy); x.lineTo(cx, cy + 16); x.lineTo(cx + 20, cy); x.lineTo(cx + 56, cy); x.stroke();
  }
}
