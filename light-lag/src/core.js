// Shared namespace. Each file adds to LL, in the browser and in Node.
(function (root) {
  const LL = root.LL = root.LL || {};
  LL.VERSION = 1;
  LL.clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  LL.lerp = (a, b, t) => a + (b - a) * t;
  LL.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  LL.rng = function (seed) { // mulberry32
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // Distance from point p to the segment a-b.
  LL.segDist = function (px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? LL.clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  };
  // 754 -> "12:34". Clock of the mission, day number when needed.
  LL.clock = function (t) {
    const neg = t < 0; t = Math.abs(Math.round(t));
    const d = Math.floor(t / 1440), h = Math.floor(t / 60) % 24, m = t % 60;
    return (neg ? '-' : '') + (d ? 'day ' + (d + 1) + ' ' : '') + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  };
  // 95 -> "1 h 35 min"
  LL.dur = function (t) {
    t = Math.round(t);
    if (t < 0) return '-' + LL.dur(-t);
    if (t < 60) return t + ' min';
    const h = Math.floor(t / 60), m = t % 60;
    return h + ' h' + (m ? ' ' + m + ' min' : '');
  };
  // Size of one interface unit in CSS pixels.
  LL.uiScale = (w, h) => LL.clamp(Math.min(w / 1240, h / 720), 0.62, 2.2) * ((LL.settings && LL.settings.scale) || 1);
  if (typeof module !== 'undefined') module.exports = LL;
})(typeof window !== 'undefined' ? window : globalThis);
