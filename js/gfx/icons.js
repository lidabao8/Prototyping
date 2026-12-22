'use strict';

// Small pictures of the buildings for the interface, taken from the 3D models.

const Icons = {
  S: 112,
  begin(r) {
    const o = this.o = { r, scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(24, 1, 0.1, 200), rt: new THREE.WebGLRenderTarget(this.S, this.S, { samples: 4 }), px: new Uint8Array(this.S * this.S * 4), c: document.createElement('canvas') };
    o.c.width = o.c.height = this.S; o.g = o.c.getContext('2d'); o.rt.texture.colorSpace = THREE.SRGBColorSpace;
    const k = new THREE.DirectionalLight(0xfff2e0, 3.6), f = new THREE.DirectionalLight(0x9fc0ff, 1.3); k.position.set(-3, 6, 4); f.position.set(5, 2, -3); o.scene.add(k, f, new THREE.HemisphereLight(0xcfe0ff, 0x4a4440, 1.5));
    const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 p; void main() { float u = normalize(p).y; gl_FragColor = vec4(mix(vec3(0.20, 0.22, 0.26), vec3(0.75, 0.86, 1.05), smoothstep(-0.3, 0.7, u)), 1.0); }' }))); const pm = new THREE.PMREMGenerator(r); o.env = pm.fromScene(e, 0.02); o.pm = pm; o.scene.environment = o.env.texture;
    return this;
  },
  one(type) {
    const o = this.o, md = Models.get(type), s = md.size, g = Models.geo(md, 0), S = this.S, q = new THREE.BufferGeometry(); q.setIndex(g.index); for (const k of Object.keys(g.attributes)) q.setAttribute(k, g.attributes[k]);
    const c = ItemColor[ITEM_IX[(MACHINES[type].extract || [])[0]]] || { r: 0.45, g: 0.7, b: 1 }; q.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array([1.3, 0.6, 0.4, 0.3]), 4)); q.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array([c.r, c.g, c.b, 0]), 4));
    const m = new THREE.InstancedMesh(q, md.mat, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.frustumCulled = false; o.scene.add(m);
    const R = Math.max(Math.hypot(s.x, s.z) * 0.92, s.y * 1.1), D = R / 2 / Math.tan(12 * Math.PI / 180) * 1.12, cy = s.y * 0.44; o.cam.position.set(D * 0.52, cy + D * 0.52, D * 0.68); o.cam.lookAt(0, cy, 0);
    const u = Mat.u, keep = [u.uPR.value, u.uCenter.value, u.uSun.value.clone(), u.uHazeK.value]; u.uPR.value = 1e6; u.uCenter.value = 0; u.uSun.value.set(-0.38, 0.77, 0.51); u.uHazeK.value = 0; const r = o.r, sh = r.shadowMap.enabled; r.shadowMap.enabled = false;
    r.setRenderTarget(o.rt); r.setClearColor(0x000000, 0); r.clear(); r.render(o.scene, o.cam); r.readRenderTargetPixels(o.rt, 0, 0, S, S, o.px); r.setRenderTarget(null); r.shadowMap.enabled = sh; u.uPR.value = keep[0]; u.uCenter.value = keep[1]; u.uSun.value.copy(keep[2]); u.uHazeK.value = keep[3]; o.scene.remove(m); for (const k of Object.keys(g.attributes)) q.deleteAttribute(k); q.setIndex(null); m.dispose(); q.dispose();
    const im = o.g.createImageData(S, S); for (let y = 0; y < S; y++) { const w = S * 4, a = (S - 1 - y) * w; for (let x = 0; x < w; x += 4) { const p = o.px, A = p[a + x + 3], k = A ? 255 / A : 0, i = y * w + x; for (let j = 0; j < 3; j++) im.data[i + j] = 255 * Math.pow(Math.min(1, p[a + x + j] / 255 * k), 1 / 2.2); im.data[i + 3] = A; } }
    o.g.putImageData(im, 0, 0); return o.c.toDataURL();
  },
  end() { const o = this.o; o.rt.dispose(); o.env.dispose(); o.pm.dispose(); this.o = null; },
};
