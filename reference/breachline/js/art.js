'use strict';

// ---------------------------------------------------------------------------
// Sprite art for units and turrets, drawn procedurally at origin.
// Turrets are drawn at their real footprint (TOWER_SIZE * CELL px across).
// ---------------------------------------------------------------------------
const Shapes = {
  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
  poly(ctx, n, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  },
  circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); },

  // ---------------- player units (facing +x, turret relative) ----------------
  unit(ctx, type, turret, time, flash, recoil) {
    const def = UNIT_TYPES[type];
    const c = def.color;
    const hull = flash > 0 ? '#ffffff' : '#16283a';
    const rc = (recoil || 0) * 2;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = c;
    if (type === 'raider') {
      ctx.fillStyle = '#0b1218';
      for (const [x, y] of [[-6, -7], [6, -7], [-6, 7], [6, 7]]) ctx.fillRect(x - 3, y - 2, 6, 4);
      ctx.fillStyle = hull;
      ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-9, -6); ctx.lineTo(-7, 0); ctx.lineTo(-9, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.rotate(turret);
      ctx.fillStyle = c; ctx.fillRect(-rc, -1, 10, 2);
      Shapes.circle(ctx, 0, 0, 3); ctx.fill();
    } else if (type === 'bulwark') {
      ctx.fillStyle = '#0b1218';
      ctx.fillRect(-15, -12, 30, 5); ctx.fillRect(-15, 7, 30, 5);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      for (let i = -14; i < 15; i += 4) { const o = (time * 30) % 4; ctx.beginPath(); ctx.moveTo(i + o, -12); ctx.lineTo(i + o, -7); ctx.moveTo(i + o, 7); ctx.lineTo(i + o, 12); ctx.stroke(); }
      ctx.strokeStyle = c;
      ctx.fillStyle = hull; Shapes.roundRect(ctx, -13, -8, 26, 16, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(91,157,255,0.35)'; ctx.fillRect(-11, -6, 6, 12); // front armor slab
      ctx.rotate(turret);
      ctx.fillStyle = '#20384f'; ctx.fillRect(4 - rc, -2.5, 15, 5); ctx.strokeRect(4 - rc, -2.5, 15, 5);
      ctx.fillStyle = c; Shapes.circle(ctx, 0, 0, 7); ctx.fill();
      ctx.fillStyle = hull; Shapes.circle(ctx, 0, 0, 3.5); ctx.fill();
    } else if (type === 'striker') {
      ctx.fillStyle = '#0b1218';
      for (const [x, y] of [[-7, -8], [5, -8], [-7, 8], [5, 8]]) ctx.fillRect(x - 3, y - 2, 6, 4);
      ctx.fillStyle = hull; Shapes.roundRect(ctx, -10, -6.5, 20, 13, 3); ctx.fill(); ctx.stroke();
      ctx.rotate(turret);
      // twin rocket pods
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#3a3420'; Shapes.roundRect(ctx, -6 - rc, side * 5 - 3, 14, 6, 1.5); ctx.fill();
        ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#ffeaa8';
        for (let k = 0; k < 3; k++) { Shapes.circle(ctx, 7 - rc, side * 5 - 1.6 + k * 1.6, 0.8); ctx.fill(); }
      }
      ctx.fillStyle = c; Shapes.circle(ctx, -2, 0, 3); ctx.fill();
    } else if (type === 'longbow') {
      ctx.fillStyle = '#0b1218';
      ctx.fillRect(-12, -9, 24, 3); ctx.fillRect(-12, 6, 24, 3);
      ctx.fillStyle = hull; Shapes.roundRect(ctx, -11, -6, 22, 12, 2); ctx.fill(); ctx.stroke();
      ctx.rotate(turret);
      ctx.fillStyle = c; ctx.fillRect(-4 - rc, -2, 26, 4);
      ctx.fillStyle = '#20384f'; ctx.fillRect(-7, -5, 10, 10); ctx.strokeRect(-7, -5, 10, 10);
    } else if (type === 'breacher') {
      ctx.fillStyle = '#0b1218';
      ctx.fillRect(-11, -10, 22, 4); ctx.fillRect(-11, 6, 22, 4);
      ctx.fillStyle = hull; Shapes.roundRect(ctx, -10, -7, 20, 14, 2); ctx.fill(); ctx.stroke();
      // dozer blade
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(15, -7); ctx.lineTo(15, 7); ctx.lineTo(10, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffdf9e'; ctx.fillRect(-6, -3, 6, 6);
      ctx.fillStyle = '#ff5d3a'; Shapes.circle(ctx, -3, 0, 1.4); ctx.fill();
    } else if (type === 'aegis') {
      ctx.fillStyle = '#0b1218';
      ctx.fillRect(-10, -10, 20, 3); ctx.fillRect(-10, 7, 20, 3);
      ctx.fillStyle = hull; Shapes.poly(ctx, 6, 11, 0); ctx.fill(); ctx.stroke();
      const pulse = 0.6 + Math.sin(time * 4) * 0.25;
      ctx.fillStyle = U.rgba(c, pulse); Shapes.circle(ctx, 0, 0, 5.5); ctx.fill();
    } else if (type === 'mender') {
      ctx.fillStyle = '#0b1218';
      for (const [x, y] of [[-6, -7], [6, -7], [-6, 7], [6, 7]]) ctx.fillRect(x - 3, y - 2, 6, 4);
      ctx.fillStyle = hull; Shapes.roundRect(ctx, -11, -6.5, 22, 13, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c; ctx.fillRect(-1.8, -5, 3.6, 10); ctx.fillRect(-5, -1.8, 10, 3.6);
    } else if (type === 'ghost') {
      ctx.fillStyle = hull;
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(0, -8); ctx.lineTo(-11, 0); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.rotate(time * 3);
      ctx.strokeStyle = U.rgba(c, 0.9);
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 1.3); ctx.stroke();
      ctx.fillStyle = c; Shapes.circle(ctx, 0, 0, 2); ctx.fill();
    }
  },

  // ---------------- turrets ----------------
  // t: { type, angle, recoil, spin, fireT, chargeT, level, building, hitFlash, seed, frostTargets }
  tower(ctx, t, T) {
    const def = TOWER_TYPES[t.type];
    const H = TOWER_SIZE * CELL / 2 - 1; // ~14
    const acc = def.color;
    // shadow + armored base plate
    ctx.fillStyle = 'rgba(0,0,0,0.42)'; Shapes.roundRect(ctx, -H + 2, -H + 3, H * 2, H * 2, 4); ctx.fill();
    ctx.fillStyle = def.armor === 'armored' ? '#2c2a2b' : '#30353a';
    Shapes.roundRect(ctx, -H, -H, H * 2, H * 2, 4); ctx.fill();
    ctx.strokeStyle = '#121416'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.moveTo(-H + 3, H - 3); ctx.lineTo(-H + 3, -H + 3); ctx.lineTo(H - 3, -H + 3); ctx.stroke();
    // hazard corners in the turret's colour
    ctx.fillStyle = acc;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath(); ctx.moveTo(sx * H, sy * (H - 5)); ctx.lineTo(sx * H, sy * H); ctx.lineTo(sx * (H - 5), sy * H); ctx.closePath(); ctx.fill();
    }
    if (def.armor === 'armored') { // heavier plating ring
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
      Shapes.roundRect(ctx, -H + 2.5, -H + 2.5, H * 2 - 5, H * 2 - 5, 3); ctx.stroke();
    }
    ctx.fillStyle = '#5a5f66';
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { Shapes.circle(ctx, sx * (H - 3.5), sy * (H - 3.5), 0.9); ctx.fill(); }

    const rc = t.recoil || 0;
    ctx.save();
    switch (t.type) {
      case 'vulcan': {
        ctx.rotate(t.angle);
        // ammo drum & belt
        ctx.fillStyle = '#4b4a2c'; Shapes.roundRect(ctx, -9, -11, 9, 6, 1.5); ctx.fill();
        ctx.strokeStyle = '#a89a52'; ctx.lineWidth = 0.8;
        for (let k = -8; k < 0; k += 1.6) { ctx.beginPath(); ctx.moveTo(k, -11); ctx.lineTo(k, -5); ctx.stroke(); }
        ctx.fillStyle = '#4f555c'; Shapes.circle(ctx, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#22262a'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = acc; ctx.fillRect(-5, -1, 4, 2);
        // barrel housing + rotating barrel cluster
        const back = -rc * 1.2;
        ctx.fillStyle = '#3c4146'; ctx.fillRect(4 + back, -4, 5, 8);
        const bars = [];
        for (let k = 0; k < 4; k++) { const ph = t.spin + k * Math.PI / 2; bars.push({ y: Math.sin(ph) * 2.6, z: Math.cos(ph) }); }
        bars.sort((a, b) => a.z - b.z);
        for (const b of bars) {
          const l = Math.round(110 + b.z * 60);
          ctx.strokeStyle = `rgb(${l},${l + 4},${l + 8})`; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(8 + back, b.y); ctx.lineTo(18 + back, b.y); ctx.stroke();
        }
        ctx.fillStyle = '#2a2d31'; ctx.fillRect(15 + back, -3.6, 2, 7.2);
        if (t.fireT > 0) { ctx.fillStyle = `rgba(255,220,120,${t.fireT * 6})`; Shapes.circle(ctx, 20, 0, 3.5); ctx.fill(); }
        break;
      }
      case 'hammer': {
        ctx.rotate(t.angle);
        const back = -rc * 4.5;
        // barrel
        ctx.fillStyle = '#6a5d55'; ctx.fillRect(4 + back, -2.6, 16, 5.2);
        ctx.fillStyle = '#4a403a'; ctx.fillRect(4 + back, -2.6, 16, 1.6);
        ctx.fillStyle = '#7a6d64'; ctx.fillRect(18 + back, -3.8, 4, 7.6); // muzzle brake
        ctx.fillStyle = '#2a2420'; ctx.fillRect(19.5 + back, -3.8, 1, 7.6);
        ctx.fillStyle = acc; ctx.fillRect(10 + back, -2.6, 1.6, 5.2);
        // armored turret block
        ctx.fillStyle = '#5a463e'; Shapes.roundRect(ctx, -9, -8, 15, 16, 3); ctx.fill();
        ctx.strokeStyle = '#2a201c'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(-9, -3); ctx.lineTo(6, -3); ctx.moveTo(-9, 3); ctx.lineTo(6, 3); ctx.stroke();
        ctx.fillStyle = '#3a2e29'; Shapes.circle(ctx, -3, 0, 2.6); ctx.fill();
        ctx.fillStyle = '#8a7a70'; Shapes.circle(ctx, -3, 0, 1.2); ctx.fill();
        if (rc > 0.7) { ctx.fillStyle = `rgba(255,190,120,${(rc - 0.7) * 3})`; Shapes.circle(ctx, 24, 0, 5); ctx.fill(); }
        break;
      }
      case 'quake': {
        ctx.rotate(t.angle);
        // ammo crates
        for (const sy of [-1, 1]) {
          ctx.fillStyle = '#5c4a2c'; ctx.fillRect(-12, sy * 6 - 3, 6, 6);
          ctx.strokeStyle = '#2e2416'; ctx.lineWidth = 0.8; ctx.strokeRect(-12, sy * 6 - 3, 6, 6);
          ctx.beginPath(); ctx.moveTo(-12, sy * 6 - 3); ctx.lineTo(-6, sy * 6 + 3); ctx.moveTo(-6, sy * 6 - 3); ctx.lineTo(-12, sy * 6 + 3); ctx.stroke();
        }
        // carriage
        ctx.fillStyle = '#4a433c'; Shapes.circle(ctx, 0, 0, 8); ctx.fill();
        ctx.strokeStyle = '#211d19'; ctx.lineWidth = 1.2; ctx.stroke();
        // stubby tube pointing up-range, thumps on fire
        const k = 1 - rc * 0.18;
        ctx.save(); ctx.scale(k, 1 + rc * 0.1);
        ctx.fillStyle = '#6f655b'; Shapes.roundRect(ctx, -2, -5, 12, 10, 3); ctx.fill();
        ctx.fillStyle = acc; ctx.fillRect(3, -5, 1.6, 10);
        ctx.fillStyle = '#7d7268'; ctx.beginPath(); ctx.ellipse(10, 0, 3.2, 5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#151210'; ctx.beginPath(); ctx.ellipse(10, 0, 2.1, 3.6, 0, 0, 7); ctx.fill();
        ctx.restore();
        break;
      }
      case 'arc': {
        // tripod coil, crackling
        ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.stroke(); }
        ctx.fillStyle = '#3a2f22'; Shapes.poly(ctx, 6, 8.5, 0); ctx.fill();
        for (const [r, col] of [[7.5, '#c88a3a'], [5.8, '#7a5424'], [4.2, '#e0a050']]) { ctx.strokeStyle = col; ctx.lineWidth = 1.4; Shapes.circle(ctx, 0, 0, r); ctx.stroke(); }
        const glow = 0.45 + Math.sin(T * 9 + t.seed) * 0.2 + (t.fireT || 0) * 3;
        const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, 7 + (t.fireT || 0) * 30);
        grd.addColorStop(0, `rgba(255,248,200,${Math.min(1, glow)})`); grd.addColorStop(1, 'rgba(255,230,100,0)');
        ctx.fillStyle = grd; Shapes.circle(ctx, 0, 0, 7 + (t.fireT || 0) * 30); ctx.fill();
        ctx.fillStyle = '#fff6c4'; Shapes.circle(ctx, 0, 0, 2.6); ctx.fill();
        // idle crackle
        if (Math.random() < 0.5) {
          ctx.strokeStyle = `rgba(255,243,160,${0.4 + Math.random() * 0.5})`; ctx.lineWidth = 0.8;
          const a = Math.random() * 6.28;
          ctx.beginPath(); ctx.moveTo(0, 0);
          for (let s = 1; s <= 3; s++) ctx.lineTo(Math.cos(a + U.rand(-0.4, 0.4)) * s * 3.5, Math.sin(a + U.rand(-0.4, 0.4)) * s * 3.5);
          ctx.stroke();
        }
        break;
      }
      case 'lance': {
        ctx.rotate(t.angle);
        const back = -rc * 3;
        const charge = t.chargeT > 0 ? 1 - t.chargeT / TOWER_TYPES.lance.charge : 0;
        // capacitor bank
        ctx.fillStyle = '#3b2a33'; Shapes.roundRect(ctx, -12, -7, 10, 14, 2); ctx.fill();
        ctx.strokeStyle = '#1c1418'; ctx.lineWidth = 1; ctx.stroke();
        for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(255,77,109,${0.25 + charge * 0.75 * (k < charge * 3 ? 1 : 0.3)})`; ctx.fillRect(-10.5 + k * 3, -5, 2, 10); }
        // twin rails
        ctx.fillStyle = '#9aa0a8';
        ctx.fillRect(-2 + back, -4, 24, 2); ctx.fillRect(-2 + back, 2, 24, 2);
        ctx.fillStyle = '#5a5f66';
        for (const x of [3, 9, 15]) ctx.fillRect(x + back, -4.6, 2, 9.2);
        // energy between rails
        const e = 0.15 + charge * 0.85 + (t.fireT || 0) * 2;
        ctx.strokeStyle = `rgba(255,90,120,${Math.min(1, e)})`; ctx.lineWidth = 1 + charge * 1.5;
        ctx.beginPath(); ctx.moveTo(-2 + back, 0);
        for (let x = 2; x <= 22; x += 4) ctx.lineTo(x + back, charge > 0.1 ? U.rand(-1, 1) * charge : 0);
        ctx.stroke();
        if (charge > 0.5) { ctx.fillStyle = `rgba(255,140,160,${charge - 0.4})`; Shapes.circle(ctx, 22 + back, 0, 2 + charge * 2); ctx.fill(); }
        ctx.fillStyle = '#4a3540'; Shapes.circle(ctx, -2, 0, 3.4); ctx.fill();
        break;
      }
      case 'frost': {
        const active = (t.frostTargets || []).length > 0;
        ctx.fillStyle = '#22313a'; Shapes.circle(ctx, 0, 0, 10); ctx.fill();
        ctx.strokeStyle = '#0f171c'; ctx.lineWidth = 1; ctx.stroke();
        const pulse = 7 + Math.sin(T * 4 + t.seed) * 2;
        ctx.strokeStyle = `rgba(127,216,255,${active ? 0.7 : 0.3})`; ctx.lineWidth = 1;
        Shapes.circle(ctx, 0, 0, pulse); ctx.stroke();
        ctx.rotate(t.angle);
        for (let k = 0; k < 3; k++) {
          ctx.rotate(Math.PI * 2 / 3);
          ctx.fillStyle = active ? '#bfeeff' : '#7fd8ff';
          ctx.beginPath(); ctx.moveTo(3, -2); ctx.lineTo(12, 0); ctx.lineTo(3, 2); ctx.closePath(); ctx.fill();
        }
        ctx.rotate(-t.angle * 2.5);
        ctx.fillStyle = active ? '#ffffff' : '#c8f0ff';
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(2.6, 0); ctx.lineTo(0, 4); ctx.lineTo(-2.6, 0); ctx.closePath(); ctx.fill();
        break;
      }
      case 'pylon': {
        ctx.strokeStyle = 'rgba(125,255,154,0.55)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(-6, -6); ctx.moveTo(-8, -8); ctx.lineTo(-4, -8); ctx.stroke(); // medic cross
        ctx.fillStyle = '#3c4440'; Shapes.circle(ctx, 0, 0, 4); ctx.fill();
        ctx.rotate(t.angle);
        // radar dish
        ctx.strokeStyle = '#c8d2c8'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(-3, 0, 10, -0.85, 0.85); ctx.stroke();
        ctx.strokeStyle = '#7a847a'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, 0); ctx.stroke();
        ctx.fillStyle = acc; Shapes.circle(ctx, 8, 0, 1.4); ctx.fill();
        ctx.rotate(-t.angle);
        const blink = (Math.sin(T * 5 + t.seed) > 0.6);
        ctx.fillStyle = blink ? '#7dff9a' : '#2a5a36'; Shapes.circle(ctx, H - 4, H - 4, 1.6); ctx.fill();
        break;
      }
    }
    ctx.restore();
    // hit flash overlay
    if (t.hitFlash > 0.4) { ctx.fillStyle = `rgba(255,255,255,${(t.hitFlash - 0.4) * 0.8})`; Shapes.roundRect(ctx, -H, -H, H * 2, H * 2, 4); ctx.fill(); }
    // veterancy chevrons
    for (let i = 0; i < (t.level || 1) - 1; i++) {
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.moveTo(-H + 3 + i * 6, H - 2); ctx.lineTo(-H + 5.5 + i * 6, H - 5); ctx.lineTo(-H + 8 + i * 6, H - 2); ctx.closePath(); ctx.fill();
    }
  },
};

const Icons = {
  cache: {},
  get(kind, type) {
    const key = kind + ':' + type;
    if (this.cache[key]) return this.cache[key];
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    ctx.translate(32, 32);
    if (kind === 'unit') { ctx.scale(2, 2); ctx.rotate(-Math.PI / 2); Shapes.unit(ctx, type, 0, 0, 0, 0); }
    else if (kind === 'tower') { ctx.scale(2, 2); Shapes.tower(ctx, { type, angle: -Math.PI / 2, recoil: 0, spin: 0.4, fireT: 0, chargeT: 0, level: 1, seed: 1, frostTargets: [] }, 0); }
    else if (kind === 'wall') { ctx.fillStyle = '#8f877c'; ctx.fillRect(-26, -10, 52, 20); ctx.strokeStyle = '#4a453f'; ctx.lineWidth = 2; for (let x = -26; x < 26; x += 13) ctx.strokeRect(x, -10, 13, 20); }
    else if (kind === 'mine') { ctx.fillStyle = '#3a1a1a'; Shapes.circle(ctx, 0, 0, 14); ctx.fill(); ctx.fillStyle = '#ff5d5d'; Shapes.circle(ctx, 0, 0, 5); ctx.fill(); }
    return (this.cache[key] = c.toDataURL());
  },
};
