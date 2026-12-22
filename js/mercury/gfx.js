'use strict';

// Graphics settings of the Mercury test: the machinery of js/gfx/settings.js with
// a list that fits this page. Own page, own key; it knows nothing of the rules.

const MercGfx = Object.assign(Object.create(Gfx), {
  KEY: 'longburn.mercury.gfx', list: null, now: { q: 'high', set: {}, auto: true },
  GROUPS: [
    ['Picture', Gfx.GROUPS[0][1]],
    ['Light', [
      ['shadow', 'Shadows of works', [[0, 'Off'], [1024, 'Low'], [2048, 'Medium'], [4096, 'High']], [0, 1024, 2048, 4096], 'Rings, mirrors and machines cast shadows on the ground and on each other.'],
      ['soft', 'Shadow edges', [[0.8, 'Hard'], [1.8, 'Soft'], [4, 'Very soft']], [0.8, 1.8, 1.8, 1.8], ''],
      ['hills', 'Shadows in pits', [[0, 'Off'], [8, 'Low'], [14, 'Medium'], [22, 'High']], [0, 8, 14, 22], 'Follows rays to the Sun, so that crater walls and open pits throw shadows.'],
      ['ao', 'Ambient occlusion', [[0, 'Off'], [8, 'Low'], [14, 'High'], [24, 'Ultra']], [0, 0, 14, 14], 'Soft shade in corners and under things.'],
      ['gi', 'Bounced light', [[0, 'Off'], [1, 'On'], [2, 'Strong']], [0, 0, 0, 1], 'Global illumination: bright and glowing surfaces light up what is near them.'],
      ['glow', 'Glow', [[0, 'Off'], [0.5, 'Weak'], [1, 'Normal'], [1.8, 'Strong']], [1, 1, 1, 1], 'Light that spreads round bright things.'],
    ]],
    ['Mercury and works', [
      ['tex', 'Texture quality', [[256, 'Low'], [512, 'Medium'], [1024, 'High']], [512, 512, 512, 1024], 'Changes at the next start. High makes loading some seconds longer.'],
      ['aniso', 'Anisotropic filtering', [[1, 'Off'], [2, '2×'], [4, '4×'], [8, '8×'], [16, '16×']], [2, 4, 8, 16], 'Keeps ground sharp when you see it at a low angle.'],
      ['cube', 'Crater detail', [[512, 'Low'], [1024, 'Medium'], [2048, 'High']], [512, 1024, 1024, 2048], ''],
      ['relief', 'Fine ground', [[0, 'Off'], [1, 'On'], [2, 'High']], [0, 1, 1, 2], 'Small craters, stones and cracks when you are near.'],
      ['ground', 'Ground shape', [[72, 'Low'], [104, 'Medium'], [144, 'High'], [220, 'Ultra']], [72, 104, 144, 220], 'How finely Mercury is cut into triangles.'],
      ['grains', 'Streams and dust', [[0.35, 'Few'], [0.7, 'Medium'], [1, 'Normal'], [1.8, 'Many']], [0.35, 0.7, 1, 1.8], 'How many grains of metal and rock fly about.'],
    ]],
    Gfx.GROUPS[3],
    ['Camera', Gfx.GROUPS[4][1].map((g) => g[0] === 'fov' ? ['fov', g[1], [[34, 'Narrow'], [45, 'Normal'], [58, 'Wide'], [70, 'Very wide']], [45, 45, 45, 45], ''] : g)],
  ],

  load() { const g = this.now; try { Object.assign(g, JSON.parse(localStorage.getItem(this.KEY)) || { q: localStorage.getItem('longburn.mercury.quality') || 'high' }); } catch (e) { /* default */ } if (!QUALITY[g.q]) g.q = 'high'; if (!g.set || typeof g.set !== 'object') g.set = {}; Tex.N = this.choose(g.q, g.set).tex; return this; },
  values() { return this.resolve(this.now.q, this.now.set); },
  keep() { try { localStorage.setItem(this.KEY, JSON.stringify(this.now)); } catch (e) { /* not kept */ } if (this.view) this.view.useGfx(); this.show(); },
  preset(q) { const own = this.now.set; this.now.q = q; this.now.auto = false; this.now.set = {}; for (const [k] of this.GROUPS[4][1]) if (own[k] !== undefined) this.now.set[k] = own[k]; this.keep(); },
  option(k, v) { const d = this.all.find((q) => q[0] === k), c = d && d[2].find((q) => String(q[0]) === v); if (!c) return; if (this.choose(this.now.q, {})[k] === c[0]) delete this.now.set[k]; else this.now.set[k] = c[0]; this.now.auto = false; this.keep(); },

  // the page opens at the side, so that every change can be seen behind it
  open(view) {
    this.view = view || this.view;
    if (!this.box) {
      const b = this.box = document.createElement('aside'); b.id = 'gfx'; b.className = 'panel'; b.setAttribute('aria-label', 'Graphics settings'); document.body.append(b);
      b.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (!t) return; const [a, x, y] = t.dataset.act.split(':'); if (a === 'gfx') this.preset(x); else if (a === 'gset') this.option(x, y); else this.close(); });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.shown) { this.close(); e.stopImmediatePropagation(); } }, true);
    }
    this.shown = true; this.box.classList.remove('hidden'); this.show(); this.box.scrollTop = 0;
  },
  close() { this.shown = false; if (this.box) this.box.classList.add('hidden'); },
  show() { if (!this.shown) return; const f = document.activeElement, act = f && this.box.contains(f) && f.dataset.act, s = this.view ? this.view.stats() : { ms: 0, scale: 1 }; this.box.innerHTML = this.page(this.now, s.ms ? Math.round(1000 / s.ms) : 0, s.scale); if (act) { const b = this.box.querySelector(`[data-act="${act}"]`); if (b) b.focus(); } },
});
