// Solid 3D text. Every character is one instanced mesh, so hundreds of numerals stay cheap.
import * as THREE from 'three';
import DATA from './glyphdata.js';

function geometry(key) {
  const path = new THREE.ShapePath(), a = DATA[key].d.split(' ');
  for (let i = 0; i < a.length;) {
    const c = a[i++], n = { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[c], v = a.slice(i, i + n).map(Number); i += n;
    if (c === 'M') path.moveTo(...v); else if (c === 'L') path.lineTo(...v);
    else if (c === 'Q') path.quadraticCurveTo(...v); else if (c === 'C') path.bezierCurveTo(...v);
  }
  // Outer outlines run clockwise in one font format and the other way in the other.
  const area = path.subPaths.map(p => THREE.ShapeUtils.area(p.getPoints(6))).sort((p, q) => Math.abs(q) - Math.abs(p))[0];
  const g = new THREE.ExtrudeGeometry(path.toShapes(area > 0), { depth: 0.13, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.018, bevelSegments: 2, curveSegments: 5 });
  g.translate(0, 0, -0.065);
  return g;
}
const cache = {};
export const glyphGeometry = key => (cache[key] ||= geometry(key));

export function layout(toks) {
  const out = []; let x = 0;
  for (const t of toks) for (const ch of t.s) {
    const k = 0.62 ** t.u, up = t.u ? 0.42 + (t.u - 1) * 0.27 : 0;
    if (ch === ' ') { x += 0.16 * k; continue; }
    const key = t.i && DATA['i' + ch] ? 'i' + ch : ch;
    if (!DATA[key]) continue;
    out.push({ key, x, y: up, k }); x += DATA[key].w * k + 0.012;
  }
  return { glyphs: out, w: x };
}

const _m = new THREE.Matrix4(), _l = new THREE.Matrix4();
export class GlyphBatch {
  constructor(scene, material, cap = 160) { Object.assign(this, { scene, material, cap, mesh: {} }); }
  begin() { for (const k in this.mesh) this.mesh[k].count = 0; }
  // matrix: the frame of the text. The text is centered on x and stands on y = 0.
  text(lay, matrix, scale, color) {
    for (const g of lay.glyphs) {
      let m = this.mesh[g.key];
      if (!m) {
        m = this.mesh[g.key] = new THREE.InstancedMesh(glyphGeometry(g.key), this.material, this.cap);
        m.count = 0; m.castShadow = true; m.frustumCulled = false; m.setColorAt(0, color); this.scene.add(m);
      }
      if (m.count >= this.cap) continue;
      const s = scale * g.k;
      _l.makeScale(s, s, scale * (0.55 + 0.45 * g.k)).setPosition((g.x - lay.w / 2) * scale, g.y * scale, 0);
      m.setMatrixAt(m.count, _m.multiplyMatrices(matrix, _l)); m.setColorAt(m.count++, color);
    }
  }
  end() { for (const k in this.mesh) { const m = this.mesh[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; m.visible = m.count > 0; } }
}
