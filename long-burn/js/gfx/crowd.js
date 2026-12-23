'use strict';

// Models are drawn in crowds: every copy of one model in one draw call. A crowd
// is filled anew each frame with whatever the eye can see.

const Models = {
  kits: new Map(),
  seed(n) { let s = 7; for (const c of n) s = (s * 31 + c.charCodeAt(0)) % 9973; return s; },
  // model at a level of detail, built the first time it is wanted
  get(name) {
    let m = this.kits.get(name);
    if (!m) {
      const k = new Kit(0, this.seed(name)); MODELS[name](k); const s = k.size();
      m = { name, parts: k.parts, geo: [k.geometry(), null, null], size: s, space: !!k.space, mat: Mat.hull(k.parts, k.leafy) };
      m.depth = Mat.hullDepth(m.mat, k.leafy); m.ghost = Mat.ghost(m.mat); this.kits.set(name, m);
    }
    return m;
  },
  geo(m, lod) { if (!m.geo[lod]) { const k = new Kit(lod, this.seed(m.name)); MODELS[m.name](k); m.geo[lod] = k.geometry(); } return m.geo[lod]; },
};

class Crowd {
  constructor(model, lod, ghost, cap) {
    const g = Models.geo(model, lod), q = new THREE.BufferGeometry(); this.cap = cap || 16; q.setIndex(g.index); for (const k of Object.keys(g.attributes)) q.setAttribute(k, g.attributes[k]);
    this.geo = q; this.model = model; this.lod = lod; this.ghost = ghost; this.n = 0; this.mesh = null; this.alloc(this.cap);
  }
  alloc(cap) {
    const old = this.mesh, a = this.A, b = this.B, M = old && old.instanceMatrix.array; this.cap = cap;
    this.A = new Float32Array(cap * 4); this.B = new Float32Array(cap * 4); if (a) { this.A.set(a); this.B.set(b); }
    this.geo.setAttribute('iA', new THREE.InstancedBufferAttribute(this.A, 4).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute('iB', new THREE.InstancedBufferAttribute(this.B, 4).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.InstancedMesh(this.geo, this.ghost ? this.model.ghost : this.model.mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (M) m.instanceMatrix.array.set(M);
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = !this.ghost && this.lod < 2; m.receiveShadow = !this.ghost; m.customDepthMaterial = this.model.depth; if (this.ghost) m.renderOrder = 8; m.count = 0; m.visible = false; this.mesh = m;
    if (old) { if (old.parent) { old.parent.add(m); old.parent.remove(old); } old.dispose(); }
  }
  // M: 16 numbers. t: clock, run: 0 to 1, heat, seed; r g b tint; state light
  add(M, t, run, heat, seed, r, g, b, st) {
    if (this.n >= this.cap) this.alloc(this.cap * 2); const i = this.n++; this.mesh.instanceMatrix.array.set(M, i * 16); const A = this.A, B = this.B, k = i * 4;
    A[k] = t; A[k + 1] = run; A[k + 2] = heat; A[k + 3] = seed; B[k] = r; B[k + 1] = g; B[k + 2] = b; B[k + 3] = st;
  }
  flush() {
    const m = this.mesh, n = this.n; m.count = n; m.visible = n > 0; this.n = 0; if (!n) return;
    for (const [a, w] of [[m.instanceMatrix, 16], [this.geo.attributes.iA, 4], [this.geo.attributes.iB, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * w); a.needsUpdate = true; }
  }
  dispose() { if (this.mesh.parent) this.mesh.parent.remove(this.mesh); this.mesh.dispose(); this.geo.setIndex(null); for (const k of Object.keys(this.geo.attributes)) if (k !== 'iA' && k !== 'iB') this.geo.deleteAttribute(k); this.geo.dispose(); }
}

class Crowds {
  constructor(group) { this.group = group; this.map = new Map(); }
  of(name, lod, ghost) { const k = name + lod + (ghost ? 'g' : ''); let c = this.map.get(k); if (!c) { c = new Crowd(Models.get(name), lod, ghost); this.map.set(k, c); this.group.add(c.mesh); } return c; }
  flush() { for (const c of this.map.values()) c.flush(); }
  dispose() { for (const c of this.map.values()) c.dispose(); this.map.clear(); }
}
