'use strict';

// Smoke, steam, sparks and flame: soft round puffs that always face the eye.
// A puff with no opacity only adds light, so fire and smoke share one draw call.

class Puffs {
  constructor(max) {
    this.max = max || 1400; this.L = []; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new Float32Array(this.max * 4); this.c = new Float32Array(this.max * 4); this.d = new Float32Array(this.max * 2); for (const [n, a, w] of [['iP', this.a, 4], ['iC', this.c, 4], ['iD', this.d, 2]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(a, w).setUsage(THREE.DynamicDrawUsage)); this.geo = g;
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: Object.assign({ tN: { value: Tex.get('noise') }, uLight: { value: 1 } }, Mat.u),
      vertexShader: 'attribute vec4 iP, iC; attribute vec2 iD; varying vec2 vQ; varying vec4 vC; varying vec2 vD; varying vec3 vWP, vR, vUp; void main() { vQ = position.xy; vC = iC; vD = iD; vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vR = r; vUp = u; vWP = iP.xyz + (r * position.x + u * position.y) * iP.w; gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0); }',
      fragmentShader: `varying vec2 vQ; varying vec4 vC; varying vec2 vD; varying vec3 vWP, vR, vUp; uniform sampler2D tN; uniform float uLight; uniform vec3 uSun; uniform float uPR, uCenter;
        void main() { float r = length(vQ); if (r > 1.0) discard; float c = cos(vD.x), s = sin(vD.x); vec2 q = mat2(c, s, -s, c) * vQ; float n = texture2D(tN, q * 0.16 + vD.x).r * 0.62 + texture2D(tN, q * 0.42 + vD.x * 1.7).g * 0.38; float a = smoothstep(1.0, 0.15, r + (n - 0.5) * 0.9) * smoothstep(1.0, 0.55, r);
          float el = uCenter > 0.5 ? 1.0 : dot(normalize(vWP), uSun), day = smoothstep(-0.12, 0.2, el); vec3 N = vR * vQ.x + vUp * vQ.y; float li = 0.55 + 0.45 * dot(N, uSun) + (n - 0.5) * 0.5; vec3 lit = vC.rgb * mix(vec3(1.0), vec3(0.02 + 1.35 * day) * li * mix(vec3(1.0, 0.6, 0.4), vec3(1.0), smoothstep(0.0, 0.3, el)), step(0.001, vD.y)); gl_FragColor = vec4(lit * a * (vD.y > 0.0 ? vC.a : 1.0), a * vC.a * vD.y); }` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7;
  }
  // p, v: place and speed; r0, r1: size at birth and death; c: color; a: opacity, 0 for pure light; up: rise
  add(p, v, life, r0, r1, c, a, drag) { if (this.L.length >= this.max) this.L.shift(); this.L.push({ p: p.slice(), v: v.slice(), t: 0, life, r0, r1, c, a, k: drag || 0.6, s: Math.random() * 6.28, w: (Math.random() - 0.5) * 0.5 }); }
  step(dt) {
    let w = 0; const L = this.L; for (const q of L) { q.t += dt; if (q.t >= q.life) continue; const f = Math.exp(-q.k * dt); for (let i = 0; i < 3; i++) { q.p[i] += q.v[i] * dt; q.v[i] *= f; } q.s += q.w * dt; const x = q.t / q.life, k = w * 4, fade = Math.min(1, x * 7) * (1 - x) * (1 - x * 0.3); this.a[k] = q.p[0]; this.a[k + 1] = q.p[1]; this.a[k + 2] = q.p[2]; this.a[k + 3] = q.r0 + (q.r1 - q.r0) * Math.sqrt(x); const g = q.a ? 1 : fade; this.c[k] = q.c[0] * g; this.c[k + 1] = q.c[1] * g; this.c[k + 2] = q.c[2] * g; this.c[k + 3] = q.a ? q.a * fade : 0; this.d[w * 2] = q.s; this.d[w * 2 + 1] = q.a ? 1 : 0; L[w++] = q; }
    L.length = w; this.geo.instanceCount = w; this.mesh.visible = w > 0; if (w) for (const [n, z] of [['iP', 4], ['iC', 4], ['iD', 2]]) { const a = this.geo.attributes[n]; a.clearUpdateRanges(); a.addUpdateRange(0, w * z); a.needsUpdate = true; }
  }
  clear() { this.L.length = 0; }
}

// a long glowing plume: rockets, jets, the thread of plasma under an intake
class Plumes {
  constructor(group) {
    this.group = group; this.pool = []; this.n = 0; const g = new THREE.CylinderGeometry(1, 1, 1, 28, 24, true); g.translate(0, 0.5, 0); this.geo = g;
    this.src = { vertexShader: 'uniform float uFlare, uTime; varying vec2 vU; varying vec3 vN, vV; void main() { vU = uv; vec3 p = position; float k = mix(1.0, uFlare, pow(p.y, 0.7)); p.xz *= k * (1.0 + 0.05 * sin(p.y * 40.0 - uTime * 30.0) * p.y); vec4 w = modelMatrix * vec4(p, 1.0); vN = normalize(mat3(modelMatrix) * vec3(position.x, 0.0, position.z)); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec2 vU; varying vec3 vN, vV; uniform vec3 uA, uB; uniform float uK, uTime, uDia; ${FS_NOISE}
        void main() { float e = abs(dot(normalize(vN), vV)), y = clamp(vU.y, 0.0, 1.0), n = fb(vec3(cos(vU.x * 6.2832) * 2.0, sin(vU.x * 6.2832) * 2.0, y * 9.0 - uTime * 7.0)); float d = pow(min(1.0, e), 1.7) * pow(max(0.0, 1.0 - y), 1.5) * (0.45 + 1.1 * n); float sh = 1.0 + uDia * pow(0.5 + 0.5 * cos(y * 46.0), 6.0) * (1.0 - y); gl_FragColor = vec4(mix(uA, uB, smoothstep(0.0, 0.55, y + (1.0 - e) * 0.3)) * d * sh * uK, 0.0); }` };
  }
  begin() { this.n = 0; }
  // M: frame whose y axis is the way the flame goes
  add(p, dir, r, len, flare, a, b, k, dia, time) {
    let m = this.pool[this.n]; if (!m) { m = new THREE.Mesh(this.geo, new THREE.ShaderMaterial(Object.assign({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uFlare: { value: 1 }, uTime: { value: 0 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uK: { value: 1 }, uDia: { value: 0 } } }, this.src))); m.frustumCulled = false; m.renderOrder = 7; this.pool.push(m); this.group.add(m); }
    this.n++; const u = m.material.uniforms; u.uFlare.value = flare; u.uTime.value = time; u.uA.value.setRGB(...a); u.uB.value.setRGB(...b); u.uK.value = k; u.uDia.value = dia || 0; m.visible = true; m.position.set(...p); m.quaternion.setFromUnitVectors(Plumes.Y, Plumes.v.set(...dir)); m.scale.set(r, len, r);
  }
  end() { for (let i = this.n; i < this.pool.length; i++) this.pool[i].visible = false; }
}
Plumes.Y = new THREE.Vector3(0, 1, 0); Plumes.v = new THREE.Vector3();
