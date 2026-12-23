'use strict';

// Every graphics setting: what it is called, what can be chosen, and what each
// ready-made quality picks. Gfx.resolve turns the player's choices into the plain
// values the renderer reads. The settings page is built from the same list.

const Gfx = {
  PRESETS: { low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' },
  // [key, name, choices as [value, label], values for low, medium, high, ultra, what it does]
  GROUPS: [
    ['Picture', [
      ['res', 'Resolution', [[50, '50%'], [75, '75%'], [100, '100%'], [150, '150%'], [200, '200%']], [75, 100, 100, 100], 'Pixels drawn, compared with your screen. More than 100% is very heavy.'],
      ['dynamic', 'Automatic resolution', [[0, 'Off'], [1, 'On']], [1, 1, 1, 1], 'Draws fewer pixels for a while when the game is slow.'],
      ['aa', 'Anti-aliasing', [['off', 'Off'], ['fxaa', 'FXAA'], ['msaa2', 'MSAA 2×'], ['msaa4', 'MSAA 4×'], ['msaa8', 'MSAA 8×'], ['taa', 'TAA']], ['fxaa', 'msaa4', 'msaa4', 'taa'], 'Smooths jagged edges. TAA also stops shimmer, but is a little softer.'],
      ['sharpen', 'Sharpening', [[0, 'Off'], [1, 'Light'], [2, 'Strong']], [1, 0, 0, 1], 'Brings back crisp detail after TAA or a low resolution.'],
    ]],
    ['Light', [
      ['shadow', 'Shadow quality', [[0, 'Off'], [1024, 'Low'], [2048, 'Medium'], [3072, 'High'], [4096, 'Ultra']], [1024, 2048, 3072, 4096], 'Sharpness of the shadows cast by the Sun.'],
      ['soft', 'Shadow edges', [[0.7, 'Hard'], [1.6, 'Soft'], [3.6, 'Very soft']], [0.7, 1.6, 1.6, 1.6], ''],
      ['reach', 'Shadow distance', [[0.7, 'Near'], [1, 'Normal'], [1.6, 'Far']], [0.7, 1, 1, 1.6], 'Farther shadows are less sharp.'],
      ['hills', 'Shadows from hills', [[0, 'Off'], [1, 'On']], [0, 0, 1, 1], 'Hills and crater walls cast shadows too.'],
      ['rays', 'Ray-traced shadows', [[0, 'Off'], [12, 'On'], [28, 'High']], [0, 0, 0, 12], 'Follows rays to the Sun for fine contact shadows. It sees only what is on the screen.'],
      ['ao', 'Ambient occlusion', [[0, 'Off'], [8, 'Low'], [14, 'High'], [24, 'Ultra']], [0, 0, 14, 14], 'Soft shade in corners and under things.'],
      ['gi', 'Bounced light', [[0, 'Off'], [1, 'On'], [2, 'Strong']], [0, 0, 0, 1], 'Global illumination: bright surfaces light up what is near them.'],
      ['ssr', 'Reflections', [[0, 'Off'], [20, 'On'], [40, 'High']], [0, 0, 20, 40], 'Water, ice and metal mirror what is on the screen.'],
      ['shafts', 'Light shafts', [[0, 'Off'], [24, 'On'], [56, 'High']], [0, 24, 24, 56], 'Beams of sunlight through the air, broken by whatever stands in the way.'],
      ['glow', 'Glow', [[0, 'Off'], [0.5, 'Weak'], [1, 'Normal'], [1.8, 'Strong']], [1, 1, 1, 1], 'Light that spreads round bright things.'],
    ]],
    ['Ground and models', [
      ['tex', 'Texture quality', [[256, 'Low'], [512, 'Medium'], [1024, 'High']], [512, 512, 512, 1024], 'High makes loading some seconds longer, because the game makes its own textures.'],
      ['aniso', 'Anisotropic filtering', [[1, 'Off'], [2, '2×'], [4, '4×'], [8, '8×'], [16, '16×']], [2, 4, 8, 16], 'Keeps ground sharp when you see it at a low angle.'],
      ['relief', 'Ground relief', [[0, 'Off'], [8, 'On'], [20, 'High']], [0, 0, 8, 20], 'Gives stones and cracks real depth when you are near.'],
      ['pocks', 'Small craters', [[0, 'Off'], [2, 'Few'], [3, 'Normal'], [4, 'Many']], [2, 3, 3, 4], 'On worlds without air.'],
      ['ground', 'Ground shape', [[0.62, 'Low'], [0.85, 'Medium'], [1.05, 'High'], [1.45, 'Ultra']], [0.62, 0.85, 1.05, 1.45], 'How finely hills are cut into triangles.'],
      ['detail', 'Model detail', [[0.62, 'Low'], [0.85, 'Medium'], [1.05, 'High'], [1.45, 'Ultra']], [0.62, 0.85, 1.05, 1.45], 'How far away models change to simpler ones.'],
      ['near', 'Rocks and plants', [[0.55, 'Near'], [0.8, 'Medium'], [1, 'Far'], [1.5, 'Very far']], [0.55, 0.8, 1, 1.5], 'How far away they are drawn.'],
    ]],
    ['Look', [
      ['bright', 'Brightness', [[0.75, 'Dark'], [1, 'Normal'], [1.3, 'Bright'], [1.7, 'Very bright']], [1, 1, 1, 1], ''],
      ['vignette', 'Darker corners', [[0, 'Off'], [1, 'On']], [1, 1, 1, 1], ''],
      ['grain', 'Film grain', [[0, 'Off'], [1, 'On']], [0, 0, 0, 0], ''],
    ]],
    ['Camera', [
      ['smooth', 'Camera smoothing', [[0, 'Off'], [1, 'Light'], [2, 'Normal'], [3, 'Strong']], [2, 2, 2, 2], 'How softly the view follows your hand.'],
      ['turn', 'Turning speed', [[0.6, 'Slow'], [1, 'Normal'], [1.6, 'Fast']], [1, 1, 1, 1], ''],
      ['fov', 'Field of view', [[32, 'Narrow'], [42, 'Normal'], [55, 'Wide'], [68, 'Very wide']], [42, 42, 42, 42], ''],
      ['fps', 'Show frame rate', [[0, 'Off'], [1, 'On']], [0, 0, 0, 0], ''],
    ]],
  ],
  // the most device pixels to a page pixel, and passes of glow
  FIXED: { low: { dpr: 1, bloom: 4 }, medium: { dpr: 1.25, bloom: 5 }, high: { dpr: 1.75, bloom: 6 }, ultra: { dpr: 2, bloom: 6 } },

  get all() { return this.list || (this.list = [].concat(...this.GROUPS.map((g) => g[1]))); },
  // what is in force: a preset with the player's own changes on top. Unknown values are dropped
  choose(preset, own) {
    const i = Math.max(0, Object.keys(this.PRESETS).indexOf(preset)), o = {};
    for (const [k, , list, by] of this.all) { const v = own ? own[k] : undefined; o[k] = list.some((c) => c[0] === v) ? v : by[i]; }
    return o;
  },
  resolve(preset, own) {
    const o = this.choose(preset, own), m = /^msaa(\d)/.exec(o.aa);
    return Object.assign(o, this.FIXED[preset] || this.FIXED.high, { name: this.PRESETS[preset], msaa: m ? +m[1] : 0, taa: o.aa === 'taa', fxaa: o.aa === 'fxaa', prev: o.rays > 0 || o.ssr > 0, depth: !!(o.ao || o.gi || o.rays || o.ssr || o.shafts || o.aa === 'taa') });
  },

  // the settings page; gfx is { q, day, set }
  page(gfx, fps, scale) {
    const now = this.choose(gfx.q, gfx.set), own = Object.keys(gfx.set || {}).length, seg = (act, v, on, t) => `<button class="seg ${on ? 'on' : ''}" aria-pressed="${!!on}" data-act="${act}:${v}">${t}</button>`;
    const row = (n, h, d) => `<div class="opt"><b>${n}</b><span class="segs">${h}</span>${d ? `<span class="dim">${d}</span>` : ''}</div>`;
    return `<button class="x" data-act="close" title="Close (Esc)">×</button><h2>Graphics settings</h2>
      ${row('Quality', Object.keys(this.PRESETS).map((k) => seg('gfx', k, gfx.q === k && !own, this.PRESETS[k])).join('') + (own ? '<span class="seg on">Custom</span>' : ''), 'Sets everything below at once. Lower is faster.')}
      <p class="dim">${fps ? `Now ${fps} frames a second${scale < 0.99 ? `, at ${Math.round(scale * 100)}% resolution to keep up` : ''}. ` : ''}Changes show at once behind this page.</p>
      ${this.GROUPS.map(([name, L]) => `<h3>${name}</h3>${L.map(([k, n, list, , d]) => row(n, list.map(([v, t]) => seg('gset:' + k, v, now[k] === v, t)).join(''), d)).join('')}${name === 'Light' && gfx.day !== undefined ? row('Daylight', seg('gset:day', 0, !gfx.day, 'Day and night') + seg('gset:day', 1, !!gfx.day, 'Always day')) : ''}`).join('')}
      <div class="acts"><button class="btn main" data-act="back">Back</button></div>`;
  },
};
const QUALITY = Gfx.PRESETS;
