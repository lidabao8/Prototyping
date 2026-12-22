'use strict';

// Materials. Everything solid uses the standard physical shading of Three.js with
// a few additions of our own: light that stops at the edge of the planet's shadow,
// and hull shading that gives painted metal its seams, wear, dirt and lamps.

const PAT = { paint: 0, metal: 1, rubber: 2, concrete: 3, solar: 4, hazard: 5, grille: 6, windows: 7, foil: 8, tint: 9, glow: 10, glass: 11, heat: 12, fluid: 13, stone: 14, leaf: 15, card: 16 };
// what makes a lamp shine: always, while running, the state of the building, its product, only at night
const LAMP = { always: 0, run: 1, state: 2, tint: 3, night: 4 };

const Mat = {
  // one set of values shared by every material
  u: {
    uSun: { value: new THREE.Vector3(0, 0, 1) }, uPR: { value: 100 }, uAir: { value: 0 }, uDusk: { value: new THREE.Color(1, 0.45, 0.18) },
    uTime: { value: 0 }, uDust: { value: new THREE.Color(0.35, 0.33, 0.3) }, uDustAmt: { value: 0.5 }, uNightMin: { value: 0 },
    uHaze: { value: new THREE.Color(0, 0, 0) }, uHazeK: { value: 0 }, uEye: { value: new THREE.Vector3() }, uCenter: { value: 0 },
    uEnvRot: { value: new THREE.Matrix3() }, uRelief: { value: 0 }, uPocks: { value: 0 }, tPrev: { value: null }, uPrevVP: { value: new THREE.Matrix4() }, uTrace: { value: new THREE.Vector3() }, tHull: { value: null }, tSoil: { value: null }, tNoise: { value: null }, tRock: { value: null }, tSand: { value: null }, tLeaf: { value: null }, tGrass: { value: null },
  },

  ready() {
    if (this.done) return;
    this.done = true;
    this.u.tHull.value = Tex.get('hull'); this.u.tSoil.value = Tex.get('soil'); this.u.tNoise.value = Tex.get('noise');
    this.u.tRock.value = Tex.get('rock'); this.u.tSand.value = Tex.get('sand'); this.u.tGrass.value = Tex.get('grass'); this.u.tLeaf.value = Tex.get('leaves');
  },

  // make the textures again, larger or smaller
  remake(N) { this.ready(); if (Tex.N === N) return; Tex.N = N; for (const k of ['hull', 'soil', 'noise', 'rock', 'sand', 'grass']) { const old = Tex.cache[k]; delete Tex.cache[k]; const u = this.u['t' + k[0].toUpperCase() + k.slice(1)]; u.value = Tex.get(k); if (old) old.dispose(); } },

  COMMON: `
    uniform vec3 uSun, uDusk, uDust, uHaze, uEye;
    uniform float uPR, uAir, uTime, uDustAmt, uNightMin, uHazeK, uCenter;
    varying vec3 vWP;
    // how high the sun stands at a point, as the sine of its elevation
    float sunHigh(vec3 p) { return uCenter > 0.5 ? 1.0 : dot(normalize(p), uSun); }
    // sunlight reaching a point past the bulk of the planet, reddened low in thick air
    vec3 sunThrough(vec3 p) {
      if (uCenter > 0.5) return vec3(1.0);
      float t = dot(p, uSun), d = length(p - uSun * t);
      float open = t > 0.0 ? 1.0 : smoothstep(uPR * 0.978, uPR * 0.999, d);
      float s = max(0.0, sunHigh(p));
      return open * mix(vec3(1.0), uDusk, uAir * exp(-s * 7.0));
    }
    float nightAt(vec3 p) { return max(uNightMin, 1.0 - smoothstep(-0.10, 0.16, sunHigh(p))); }
    // far ground fades into the air; r is the distance looked through
    vec3 throughAir(vec3 c, vec3 p) {
      if (uHazeK <= 0.0) return c;
      vec3 v = p - uEye; float r = length(v), h = max(0.0, length(uEye) - uPR);
      float thick = 1.0 - exp(-r * uHazeK * exp(-h * 0.018));
      float day = smoothstep(-0.12, 0.3, sunHigh(p)), g = pow(max(0.0, dot(v / max(r, 1e-4), uSun)), 6.0);
      vec3 air = mix(uHaze, uDusk * 0.8, clamp(exp(-max(0.0, sunHigh(p)) * 6.0) * 0.6 + g * 0.25, 0.0, 1.0) * uAir) * (0.02 + 0.98 * day);
      return mix(c, air, thick);
    }`,

  // Rays followed through the last frame, kept as color and distance (Post.keep).
  // uTrace: steps for shadows, steps for reflections, a number that changes each frame
  TRACE: `
    uniform sampler2D tPrev; uniform highp mat4 uPrevVP; uniform vec3 uTrace;
    float lbDice() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy + uTrace.z * 5.588238, vec2(0.06711056, 0.00583715)))); }
    // is something between a point and the Sun?
    float sunTrace(vec3 p, vec3 n) {
      int N = int(uTrace.x); float z = distance(p, uEye), L = clamp(z * 0.09, 0.5, 5.0), j = lbDice(), e = 0.012 + z * 0.0035; vec3 o = p + n * e; float lit = 1.0;
      for (int i = 0; i < N; i++) { float k = (float(i) + j) / float(N), t = e + k * k * L; vec4 q = uPrevVP * vec4(o + uSun * t, 1.0); if (q.w <= 0.0) break; vec2 u = q.xy / q.w * 0.5 + 0.5; if (u != clamp(u, 0.0, 1.0)) break; float d = textureLod(tPrev, u, 0.0).a, g = q.w - d; if (g > e && g < 0.10 + z * 0.004 + t * 0.22) { lit = smoothstep(0.45, 1.0, k); break; } }
      return lit;
    }
    // what a mirror would show; w is how sure it is
    vec4 mirror(vec3 p, vec3 r) {
      int N = int(uTrace.y); float z = distance(p, uEye), t = z * 0.012 + 0.02, g = pow(90.0, 1.0 / float(N)), was = 0.0; t *= 1.0 + 0.4 * lbDice() * (g - 1.0);
      for (int i = 0; i < N; i++) {
        vec4 q = uPrevVP * vec4(p + r * t, 1.0); if (q.w <= 0.0) break; vec2 u = q.xy / q.w * 0.5 + 0.5; if (u != clamp(u, 0.0, 1.0)) break; float d = textureLod(tPrev, u, 0.0).a;
        if (q.w > d + 0.01 + z * 0.002 && q.w - d < (t - was) * 1.6 + 0.3) {
          float a = was, b = t; for (int k = 0; k < 5; k++) { float m = (a + b) * 0.5; q = uPrevVP * vec4(p + r * m, 1.0); u = q.xy / q.w * 0.5 + 0.5; d = textureLod(tPrev, u, 0.0).a; if (q.w > d) b = m; else a = m; }
          vec2 f = smoothstep(0.0, 0.12, u) * smoothstep(0.0, 0.12, 1.0 - u); return vec4(textureLod(tPrev, u, 0.0).rgb, f.x * f.y);
        }
        was = t; t *= g;
      }
      return vec4(0.0);
    }`,

  // add the shared parts to a standard material and let the caller add its own
  patch(m, o) {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u, o.uniforms || {});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + (o.vHead || ''))
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vNormal || ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vPos || ''))
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          { vec4 q = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            q = instanceMatrix * q;
          #endif
          vWP = (modelMatrix * q).xyz; }\n` + (o.vEnd || ''));
      let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + this.COMMON + this.TRACE + (o.fHead || ''));
      f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.fColor || ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.fRough || ''))
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.fMetal || ''))
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.fNormal || ''))
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.fGlow || ''))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + (o.fAO || '') + `
          if (uTrace.y > 0.5 && material.roughness < 0.42) { vec3 mn = normalize((vec4(normal, 0.0) * viewMatrix).xyz), mv = normalize(vWP - uEye), mr = reflect(mv, mn); vec4 mq = mirror(vWP, mr); vec3 f0 = mix(vec3(0.04), diffuseColor.rgb, metalnessFactor); float nv = clamp(-dot(mv, mn), 0.0, 1.0); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, mq.rgb * (f0 + (1.0 - f0) * pow(1.0 - nv, 5.0) * (1.0 - material.roughness)), mq.w * smoothstep(0.42, 0.2, material.roughness)); }`)
        // more samples than Three's five, so soft edges are not grainy
        .replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\( shadowMap, vec3\([\s\S]*?\) \* 0\.2;/, 'shadow = 0.0; for (int i = 0; i < 12; i++) shadow += texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(i, 12, phi) * radius, shadowCoord.z)); shadow /= 12.0;'))
        .replace('#include <opaque_fragment>', (o.fOut || '') + '\noutgoingLight = throughAir(outgoingLight, vWP);\n#include <opaque_fragment>')
        .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n if ( UNROLLED_LOOP_INDEX == 0 ) directLight.color *= sunThrough(vWP) * smoothstep(-0.03, 0.07, dot(nonPerturbedNormal, directLight.direction));\n if ( UNROLLED_LOOP_INDEX == 0 && uTrace.x > 0.5 && dot(directLight.color, vec3(1.0)) > 0.001 ) directLight.color *= sunTrace(vWP, normalize((vec4(nonPerturbedNormal, 0.0) * viewMatrix).xyz));'));
      s.fragmentShader = f;
      s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', 'uniform mat3 uEnvRot;\n' + THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapRotation \*/g, 'uEnvRot *'));
      if (o.after) o.after(s);
    };
    m.customProgramCacheKey = () => o.key;
    return m;
  },

  // bend a normal by a tangent space one, using the slope of any coordinates
  BEND: `
    vec3 bend(vec3 N, vec2 st, vec2 n, float k) {
      vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 a = dFdx(st), b = dFdy(st);
      vec3 q1p = cross(q1, N), q0p = cross(N, q0), T = q1p * a.x + q0p * b.x, B = q1p * a.y + q0p * b.y;
      float d = max(dot(T, T), dot(B, B)), s = d == 0.0 ? 0.0 : inversesqrt(d);
      return normalize(N + (T * n.x + B * n.y) * s * k * faceDirectionLB);
    }`,

  // ---------------- moving parts ----------------
  // Each vertex belongs to a part; a part turns, swings or slides by the
  // building's own clock, so a whole building is one draw call.
  ANIM: `
    attribute vec4 aCol, aMat, aEx, iA, iB;
    uniform vec3 uPiv[12], uAx[12]; uniform vec4 uAn[12];
    uniform vec3 uSunV;
    varying vec3 vObj, vObN; varying vec4 vCol, vMat, vEx, vA, vB;
    vec3 rotA(vec3 p, vec3 a, float t) { float c = cos(t), s = sin(t); return p * c + cross(a, p) * s + a * dot(a, p) * (1.0 - c); }
    float sunTilt() { mat3 I = mat3(instanceMatrix); vec3 e = normalize(I[0]), u = normalize(I[1]); return clamp(atan(dot(uSunV, e), max(0.05, dot(uSunV, u))), -0.95, 0.95); }
    vec3 movePart(vec3 p, bool dir) {
      int k = int(aEx.x * 255.0 + 0.5);
      if (k == 0) return p;
      vec4 q = uAn[k]; vec3 a = uAx[k], c = dir ? vec3(0.0) : uPiv[k]; float t = iA.x * q.y + q.w;
      if (q.x < 1.5) return c + rotA(p - c, a, t);
      if (q.x < 2.5) return c + rotA(p - c, a, q.z * sin(t));
      if (q.x < 3.5) return dir ? p : p + a * q.z * sin(t);
      if (q.x < 4.5) return dir ? p : p + a * q.z * fract(t);
      if (q.x < 5.5) return c + rotA(p - c, a, -sunTilt() * q.z);
      if (q.x < 6.5) return dir ? p : p + a * q.z * (iA.y > 0.05 ? smoothstep(0.0, 0.45, fract(t)) * (1.0 - smoothstep(0.55, 1.0, fract(t))) : 0.0);
      return dir ? p : p + a * q.z * iA.z;
    }`,

  HULL: `
    uniform sampler2D tHull, tSoil, tNoise, tRock;
    varying vec3 vObj, vObN; varying vec4 vCol, vMat, vEx, vA, vB;
    vec2 boxUv(vec3 p, vec3 n) { vec3 a = abs(n); return a.y > a.x && a.y > a.z ? p.xz : a.x > a.z ? p.zy : p.xy; }
    const vec3 STATE[6] = vec3[6](vec3(0.16, 1.0, 0.45), vec3(1.0, 0.62, 0.1), vec3(0.2, 0.55, 1.0), vec3(1.0, 0.1, 0.06), vec3(0.55, 0.65, 0.8), vec3(0.1, 0.12, 0.15));
    float lbRough, lbMetal; vec3 lbGlow; vec2 lbN, lbUv; float lbNk;`,

  // plants bend in the wind
  SWAY: `{ float h = max(0.0, transformed.y), w = uTime * 1.25 + iA.w * 40.0; transformed.xz += vec2(sin(w + transformed.y * 1.6), cos(w * 0.83 + transformed.x * 2.0)) * 0.022 * h * uAir + vec2(sin(w * 3.7 + transformed.x * 9.0 + transformed.z * 7.0)) * 0.006 * h * uAir; }`,

  hull(parts, leafy) {
    this.ready();
    const uPiv = [], uAx = [], uAn = [];
    for (let i = 0; i < 12; i++) { const p = parts[i]; uPiv.push(new THREE.Vector3(...(p ? p.pivot : [0, 0, 0]))); uAx.push(new THREE.Vector3(...(p ? p.axis : [0, 1, 0])).normalize()); uAn.push(new THREE.Vector4(...(p ? [p.kind, p.rate, p.amp, p.phase] : [0, 0, 0, 0]))); }
    const own = { uPiv: { value: uPiv }, uAx: { value: uAx }, uAn: { value: uAn }, uSunV: this.u.uSun };
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1 });
    this.patch(m, {
      key: leafy ? 'leafy' : 'hull', uniforms: own,
      vHead: this.ANIM + (leafy ? 'uniform float uTime, uAir;' : ''), vNormal: 'objectNormal = movePart(objectNormal, true);', vPos: 'transformed = movePart(transformed, false);' + (leafy ? this.SWAY : ''),
      vEnd: 'vObj = position; vObN = normal; vCol = aCol; vMat = aMat; vEx = aEx; vA = iA; vB = iB;',
      fHead: this.HULL + (leafy ? '\nuniform sampler2D tLeaf;' : '') + '\n#define faceDirectionLB (gl_FrontFacing ? 1.0 : -1.0)\n',
      fColor: `
        int pat = int(vMat.z * 255.0 + 0.5), lamp = int(vEx.y * 255.0 + 0.5);
        vec3 base = vCol.rgb * vCol.rgb; float ao = vCol.a, wear = vEx.w;
        vec2 uv = boxUv(vObj, normalize(vObN)); lbUv = uv / 3.0;
        vec4 hx = texture2D(tHull, lbUv), sx = texture2D(tSoil, uv * 0.37), nx = texture2D(tNoise, uv * 0.13 + vA.w);
        lbMetal = vMat.x; lbRough = vMat.y; lbGlow = vec3(0.0); lbN = vec2(0.0); lbNk = 0.0;
        float night = nightAt(vWP), run = vA.y;
        if (pat == ${PAT.tint}) { base = vB.rgb * 0.85; pat = 0; }
        if (pat == 0) {
          // paint over plate: seams, stains, chips along the edges
          lbN = hx.gb * 2.0 - 1.0; lbNk = 0.7;
          float chip = smoothstep(0.50, 0.62, wear * 0.62 + (sx.a - 0.5) * 0.9 + (nx.r - 0.5) * 0.55);
          base *= mix(0.86, 1.08, hx.r) * mix(0.55, 1.0, hx.a);
          base = mix(base, vec3(0.34, 0.33, 0.32), chip * 0.8);
          lbMetal = mix(lbMetal, 0.95, chip * 0.8); lbRough = clamp(mix(lbRough + (0.5 - hx.r) * 0.22, 0.36, chip * 0.8), 0.12, 1.0);
        } else if (pat == 1) {
          float br = texture2D(tNoise, vec2(uv.x * 0.4, uv.y * 5.0)).g;
          base *= 0.82 + 0.36 * br; lbRough = clamp(lbRough + (br - 0.5) * 0.3 + (hx.r - 0.5) * 0.16, 0.08, 1.0);
        } else if (pat == 2) { base *= 0.8 + 0.4 * sx.a; }
        else if (pat == 3) { base *= 0.72 + 0.5 * sx.a; lbN = sx.gb * 2.0 - 1.0; lbUv = uv * 0.37; lbNk = 0.28; }
        else if (pat == 4) {
          // solar cells: dark blue squares under glass, silver lines between
          vec2 g = abs(fract(uv * 3.0) - 0.5), f = abs(fract(uv * vec2(18.0, 3.0)) - 0.5); float w = fwidth(uv.x) * 3.0;
          float line = smoothstep(0.47 - w, 0.485, max(g.x, g.y)), fine = smoothstep(0.42, 0.5, f.x) * 0.25 * (1.0 - smoothstep(0.0, 0.05, w));
          vec2 id = floor(uv * 3.0); float v = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5);
          base = mix(mix(vec3(0.006, 0.014, 0.05), vec3(0.012, 0.03, 0.10), v), vec3(0.42, 0.45, 0.5), max(line * 0.7, fine)); lbRough = mix(0.16, 0.4, line); lbMetal = mix(0.55, 0.8, line);
        } else if (pat == 5) {
          float w = fwidth(uv.x + uv.y) * 2.2, s = abs(fract((uv.x + uv.y) * 2.2) - 0.5);
          base = mix(vec3(0.80, 0.42, 0.02), vec3(0.018), smoothstep(0.25 - w, 0.25 + w, s)); float c = smoothstep(0.55, 0.66, sx.a + wear * 0.15); base = mix(base, vec3(0.2), c * 0.7); lbRough = 0.55;
        } else if (pat == 6) {
          float w = fwidth(uv.y) * 7.0, s = abs(fract(uv.y * 7.0) - 0.5) * 2.0; base *= mix(0.12, 1.0, smoothstep(0.35 - w, 0.45 + w, s)); lbN = vec2(0.0, (fract(uv.y * 7.0) - 0.5) * 1.6); lbUv = uv; lbNk = 1.0 - clamp(w * 2.0, 0.0, 1.0);
        } else if (pat == 7) {
          // rows of small windows, some of them lit after dark
          vec2 c = uv * vec2(4.0, 3.2), id = floor(c), g = abs(fract(c) - 0.5); float on = step(g.x, 0.36) * step(g.y, 0.28), h = fract(sin(dot(id, vec2(41.3, 289.1)) + vA.w * 40.0) * 43758.5);
          base = mix(base, vec3(0.015, 0.02, 0.03), on); lbRough = mix(lbRough, 0.12, on); lbMetal = mix(lbMetal, 0.2, on);
          lbGlow = vec3(1.0, 0.72, 0.38) * on * step(0.35, h) * (0.15 + 2.2 * night) * (0.6 + 0.5 * h);
        } else if (pat == 8) { lbN = vec2(nx.g, nx.b) * 2.0 - 1.0; lbUv = uv * 0.13; lbNk = 1.6; lbRough = 0.22; }
        else if (pat == 10) {
          vec3 c = base; float k = vEx.z * 12.0, on = 1.0;
          if (lamp == 1) on = 0.05 + 0.95 * run; else if (lamp == 2) { c = STATE[int(vB.a + 0.5)]; on = vB.a > 0.5 && vB.a < 3.5 ? 0.35 + 0.65 * step(0.5, fract(uTime * 1.1 + vA.w)) : 0.9; }
          else if (lamp == 3) { c = vB.rgb; on = 0.15 + 0.85 * run; } else if (lamp == 4) on = 0.06 + 0.94 * night;
          lbGlow = c * k * on; base *= 0.25; lbRough = 0.35; lbMetal = 0.0;
        } else if (pat == 11) { lbRough = 0.07; }
        else if (pat == 12) { float s = 0.75 + 0.5 * texture2D(tNoise, uv * 0.3).r; float q = clamp(vA.z * (0.8 + 0.4 * nx.b), 0.0, 1.2); lbGlow = vec3(1.0, 0.10 + 0.22 * q * q, 0.015 + 0.03 * q) * pow(q, 1.7) * 1.9 * s; base *= 0.8 + 0.3 * hx.r; lbN = hx.gb * 2.0 - 1.0; lbNk = 0.5; }
        else if (pat == 13) { float s = texture2D(tNoise, uv * vec2(0.5, 0.25) - vec2(uTime * 0.05, uTime * 0.11)).b; base = vB.rgb * (0.4 + 0.5 * s); lbGlow = vB.rgb * (0.1 + 0.9 * run) * (0.5 + s) * vEx.z * 6.0; lbRough = 0.12; }
        else if (pat == 14) { vec4 rk = texture2D(tRock, uv * 0.22); base = vB.rgb * vCol.rgb * (0.45 + 0.9 * rk.r); lbN = rk.gb * 2.0 - 1.0; lbUv = uv * 0.22; lbNk = 1.1; }
        else if (pat == 15) { base = mix(base, base * vec3(1.35, 1.1, 0.6), fract(vA.w * 7.3) * 0.7) * (0.6 + 0.6 * nx.r) * (0.75 + 0.5 * sx.a); }
        ${leafy ? `else if (pat == 16) { vec4 q = texture2D(tLeaf, vCol.rg); if (q.a < 0.42) discard; base = q.rgb * q.rgb * vCol.b * 0.72 * mix(vec3(0.80, 1.0, 0.80), vec3(1.25, 1.0, 0.55), fract(vA.w * 7.3) * 0.8) * vB.rgb; vec3 v = normalize(vWP - uEye); lbGlow = base * sunThrough(vWP) * vec3(1.2, 1.2, 0.6) * (0.10 + 0.9 * pow(max(0.0, dot(v, uSun)), 3.0)) * smoothstep(-0.05, 0.25, sunHigh(vWP)) * ao; }` : ''}
        // dust gathers low down and on top
        float low = 1.0 - smoothstep(0.0, 0.85, vObj.y), flatUp = max(0.0, vObN.y);
        float dust = uDustAmt * clamp((low * 0.75 + flatUp * 0.30) * smoothstep(0.35, 0.75, sx.a * 0.6 + nx.g * 0.55), 0.0, 1.0);
        if (pat != 10 && pat != 7 && pat < 14) { base = mix(base, uDust, dust * 0.75); lbRough = mix(lbRough, 0.95, dust); lbMetal *= 1.0 - dust * 0.9; }
        diffuseColor.rgb = base;`,
      fRough: 'roughnessFactor = lbRough;', fMetal: 'metalnessFactor = lbMetal;',
      fNormal: 'if (lbNk > 0.0) normal = lbBend(normal, lbUv, lbN, lbNk);',
      fGlow: 'totalEmissiveRadiance = lbGlow;',
      fAO: 'reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= mix(ao, 1.0, 0.25); reflectedLight.directDiffuse *= mix(1.0, ao, 0.45); reflectedLight.directSpecular *= mix(1.0, ao, 0.45);',
      after: (s) => { s.fragmentShader = s.fragmentShader.replace('void main() {', this.BEND.replace('vec3 bend(', 'vec3 lbBend(') + '\nvoid main() {'); },
    });
    m.own = own;
    return m;
  },

  // the same movements for the shadow pass
  hullDepth(m, leafy) {
    const d = new THREE.MeshDepthMaterial();
    d.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, m.own, leafy ? { tLeaf: this.u.tLeaf, uTime: this.u.uTime, uAir: this.u.uAir } : {});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + this.ANIM + (leafy ? 'uniform float uTime, uAir;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = movePart(transformed, false);' + (leafy ? this.SWAY + 'vCol = aCol; vMat = aMat;' : ''));
      if (leafy) s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D tLeaf; varying vec4 vCol, vMat;\nvoid main() { if (vMat.z * 255.0 > 15.5 && texture2D(tLeaf, vCol.rg).a < 0.42) discard;');
    };
    d.customProgramCacheKey = () => leafy ? 'leafyDepth' : 'hullDepth';
    return d;
  },

  // plans and ghosts: light with an edge, no body
  ghost(m) {
    const g = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, this.u, m.own), transparent: true, depthWrite: false, blending: THREE.NormalBlending,
      vertexShader: `#include <common>
        ${this.ANIM}
        varying vec3 vN, vV; varying vec3 vWP;
        void main() {
          vec3 p = movePart(position, false), n = movePart(normal, true);
          vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); vWP = w.xyz; vObj = position; vB = iB; vA = iA; vCol = aCol;
          vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * n); vV = normalize(cameraPosition - w.xyz);
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `uniform float uTime; varying vec3 vN, vV, vObj, vWP; varying vec4 vA, vB, vCol;
        void main() {
          float f = pow(1.0 - abs(dot(normalize(vN), vV)), 1.8), s = 0.75 + 0.25 * sin(vObj.y * 26.0 - uTime * 5.0), lum = dot(vCol.rgb, vec3(0.33));
          float done = step(vObj.y, vA.z * 3.0);
          gl_FragColor = vec4(vB.rgb * (0.35 + 0.5 * lum + 1.5 * f) * s * (1.0 + done), 0.20 + 0.55 * f + 0.25 * done);
        }`,
    });
    return g;
  },
};
