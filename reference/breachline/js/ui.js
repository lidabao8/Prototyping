'use strict';

const $ = (sel) => document.querySelector(sel);

const CLS_NAME = { light: 'Light', armored: 'Armored' };

class UI {
  constructor(app) {
    this.app = app;
    this.center = $('#hud-center');
    this.right = $('#hud-right');
    this.intel = $('#intel');
    this.modal = $('#modal');
    this.modalBox = $('#modal-box');
    this.tooltip = $('#tooltip');
    this.banner = $('#banner');
    this.minimap = $('#minimap');
    this.mctx = this.minimap.getContext('2d');
    this.statusTimer = 0;
    this.intelCollapsed = false;
    this.sel = { map: 0, diff: 'normal' };
    this.sizeMinimap();

    this.center.addEventListener('click', (e) => this.onClick(e));
    this.right.addEventListener('click', (e) => this.onClick(e));
    this.intel.addEventListener('click', (e) => { if (e.target.closest('.ih')) { this.intelCollapsed = !this.intelCollapsed; this.renderIntel(); } });
    this.modalBox.addEventListener('click', (e) => this.onModalClick(e));
  }

  get g() { return this.app.game; }

  sizeMinimap() {
    const dpr = window.devicePixelRatio || 1;
    this.minimap.width = 246 * dpr; this.minimap.height = 138 * dpr;
    this.mctx.scale(1, 1);
    this.mdpr = dpr;
  }

  // ---------------- per-frame ----------------
  frame(dt) {
    const g = this.g;
    if (!g) return;
    $('#tb-wave').textContent = `${Math.min(g.round + 1, g.maxRounds)} / ${g.maxRounds}`;
    $('#tb-credits').textContent = U.fmt(g.credits);
    $('#tb-army').textContent = `${g.alive().length} / ${MAX_ARMY}`;
    const c = g.core;
    $('#tb-corefill').style.width = (Math.max(0, c.hp) / c.maxHp * 100) + '%';
    $('#tb-coretext').textContent = `${Math.max(0, Math.ceil(c.hp))} / ${c.maxHp}`;
    $('#tb-towers').textContent = `${g.towers.length} / ${g.forts.filter(f => f.kind === 'wall').length}`;
    const tl = Math.max(0, ROUND_TIME - g.time);
    const timer = $('#tb-timer');
    timer.textContent = g.phase === 'assault' ? `${Math.floor(tl / 60)}:${String(Math.floor(tl % 60)).padStart(2, '0')}` : '—';
    timer.classList.toggle('low', g.phase === 'assault' && tl < 30);
    const ph = $('#tb-phase');
    const label = g.phase === 'assault' ? 'ASSAULT' : g.phase === 'plan' ? 'PLANNING' : g.phase.toUpperCase();
    if (ph.textContent !== label) { ph.textContent = label; ph.classList.toggle('assault', g.phase === 'assault'); }
    // minimap
    this.mctx.setTransform(this.mdpr, 0, 0, this.mdpr, 0, 0);
    this.app.renderer.drawMinimap(this.mctx, 246, 138);
    this.mctx.setTransform(1, 0, 0, 1, 0, 0);
    if (g.phase === 'assault') {
      this.statusTimer -= dt;
      if (this.statusTimer <= 0) { this.statusTimer = 0.25; this.renderLive(); }
    }
    this.updateBanner();
  }

  updateBanner() {
    const g = this.g, r = this.app.renderer;
    const n = g.selection.size;
    let html = '';
    if (r.armed) html = `Click to deploy <b>${ABILITIES[r.armed].name}</b> · Esc to cancel`;
    else if (r.amove && n) html = `<span class="am">ATTACK-MOVE</span> · click a spot or drag a route · units stop to fight anything in range`;
    else if (g.phase === 'plan') {
      if (!g.units.length) html = 'Requisition units below to build your siege army';
      else if (!n) html = '<b>Drag</b> a box or press <b>1-5</b> to select · <b>Drag a unit</b> in the zone to rearrange · <b>WASD</b> camera';
      else html = `<b>${n}</b> selected · <b>Click</b> to move · <b>Drag</b> to draw a route · <b>Q</b> attack-move · <b>F</b> formation (${FORMATIONS[g.formation].name})`;
    } else if (g.phase === 'assault') {
      if (g.ending && g.ending.result === 'victory') html = '<span class="red">CORE DESTROYED</span>';
      else if (g.retreatAll) html = 'Retreat sounded — units falling back';
      else if (!n) html = '<b>Drag</b> a box or <b>1-5</b> to select · <b>WASD</b> camera · <b>Space</b> pause';
      else html = `<b>${n}</b> selected · <b>Click</b> move · <b>Q</b> attack-move · <b>E</b> hold · <b>R</b> retreat · <b>F</b> ${FORMATIONS[g.formation].name}`;
    }
    if (this.banner.innerHTML !== html) this.banner.innerHTML = html;
  }

  // ---------------- full refresh ----------------
  refresh() {
    if (!this.g) return;
    this.renderCenter();
    this.renderCard();
    this.renderIntel();
  }

  renderCenter() {
    const g = this.g;
    const left = g.phase === 'assault' ? this.squadsPane() : this.armyPane();
    this.center.innerHTML = `<div class="pane" id="pane-left">${left}</div><div class="pane" id="pane-sel">${this.selectionPane()}</div>`;
  }

  renderLive() {
    const l = $('#pane-left'), s = $('#pane-sel');
    if (l) l.innerHTML = this.squadsPane();
    if (s) s.innerHTML = this.selectionPane();
    this.renderCard();
  }

  renderSelection() {
    const s = $('#pane-sel');
    if (s) s.innerHTML = this.selectionPane();
    if (this.g.phase === 'assault') { const l = $('#pane-left'); if (l) l.innerHTML = this.squadsPane(); }
    this.renderCard();
  }

  armyPane() {
    const g = this.g;
    const army = g.alive().length;
    const shop = UNIT_ORDER.map(k => {
      const d = UNIT_TYPES[k];
      const dis = g.credits < d.cost || army >= MAX_ARMY;
      return `<button class="card" data-buy="${k}" ${dis ? 'disabled' : ''} title="${d.name} — ${d.role} (${CLS_NAME[d.armorType]})&#10;${d.desc}&#10;Strong: ${d.strong}&#10;Weak: ${d.weak}">
        <span class="cost">${d.cost}</span><img src="${Icons.get('unit', k)}" alt=""><span class="cn">${d.name}</span><span class="cr">${d.role}</span></button>`;
    }).join('');
    const sup = ABILITY_ORDER.map(k => {
      const a = ABILITIES[k];
      const dis = g.credits < a.price || g.charges[k] >= a.charges + 3;
      return `<button class="sup" data-charge="${k}" style="--ab:${a.color}" ${dis ? 'disabled' : ''} title="${a.desc} Buy an extra charge for this round."><span class="sn">${a.name} ×${g.charges[k]}</span><span class="sp">+1 · ${a.price}cr</span></button>`;
    }).join('');
    return `<h3>Requisition <span class="sub">joins <b style="color:${SQUAD_COLORS[g.activeSquad]}">${SQUAD_NAMES[g.activeSquad]}</b> (1-5 to switch)</span></h3>
      <div class="scroll"><div class="shop">${shop}</div><div class="support">${sup}</div></div>`;
  }

  squadsPane() {
    const g = this.g;
    const rows = SQUAD_NAMES.map((name, i) => {
      const members = g.alive().filter(u => u.squad === i);
      if (!members.length) return '';
      const counts = {};
      for (const u of members) counts[u.type] = (counts[u.type] || 0) + 1;
      const icons = UNIT_ORDER.filter(t => counts[t]).map(t => `<span class="mini"><img src="${Icons.get('unit', t)}" alt="">${counts[t]}</span>`).join('');
      const hp = members.reduce((a, u) => a + u.hp, 0) / members.reduce((a, u) => a + u.maxHp, 0);
      const selected = members.every(u => g.selection.has(u.id));
      return `<button class="sq ${selected ? 'sel' : ''}" data-squad="${i}" style="--sq:${SQUAD_COLORS[i]}">
        <span class="sqk">${i + 1}</span><span class="sqn">${name}</span><span class="sqi">${icons}</span>
        <div class="sqhp"><div style="width:${hp * 100}%"></div></div></button>`;
    }).join('');
    return `<h3>Squads <span class="sub">${g.alive().length} in the field</span></h3><div class="scroll"><div class="squads">${rows || '<p class="hint">No units left.</p>'}</div></div>`;
  }

  selectionPane() {
    const g = this.g;
    const sel = g.selectedUnits();
    if (!sel.length) {
      const squads = SQUAD_NAMES.map((n, i) => {
        const c = g.alive().filter(u => u.squad === i).length;
        return c ? `<span style="color:${SQUAD_COLORS[i]}">${i + 1} ${n} (${c})</span>` : '';
      }).filter(Boolean).join(' · ');
      return `<h3>Selection</h3><p class="hint">Drag a box, click a unit, or press <kbd>1-5</kbd> for a squad.<br><kbd>Shift+1-5</kbd> assigns the selection to a squad · <kbd>Tab</kbd> selects everything.<br>${squads}</p>`;
    }
    const plan = g.phase === 'plan';
    if (sel.length === 1) {
      const u = sel[0], d = u.def;
      const dps = d.dmg ? (d.dmg * d.rof).toFixed(1) : '—';
      return `<h3>Selection <span class="sub">${plan ? `<button class="btn" data-cmd="scrap">Scrap +${u.fresh ? d.cost : Math.round(d.cost * 0.5)}</button>` : ''}</span></h3>
        <div class="scroll"><div class="detail"><img src="${Icons.get('unit', u.type)}" alt="">
        <div><div class="dn">${d.name} <span class="cls ${d.armorType}">${CLS_NAME[d.armorType]}</span></div><div class="dr">${d.role} · ${SQUAD_NAMES[u.squad]}</div>
        <div class="st"><span>HP <b>${Math.ceil(u.hp)}/${u.maxHp}</b></span><span>DPS <b>${dps}</b></span><span>Range <b>${d.range || '—'}</b></span><span>Speed <b>${d.speed}</b></span></div>
        <div class="sw"><span class="g">▲ ${d.strong}</span><br><span class="r">▼ ${d.weak}</span></div></div></div></div>`;
    }
    const counts = {};
    for (const u of sel) counts[u.type] = (counts[u.type] || 0) + 1;
    const summary = UNIT_ORDER.filter(t => counts[t]).map(t => `${counts[t]} ${UNIT_TYPES[t].name}`).join(', ');
    const refund = sel.reduce((a, u) => a + (u.fresh ? u.def.cost : Math.round(u.def.cost * 0.5)), 0);
    const por = sel.slice().sort((a, b) => unitRank(a) - unitRank(b) || a.id - b.id).map(u => {
      const hp = u.hp / u.maxHp;
      return `<button class="por" data-unit="${u.id}" title="${u.def.name} — click to select only this, shift-click to drop"><span class="sqdot" style="background:${SQUAD_COLORS[u.squad]}"></span><img src="${Icons.get('unit', u.type)}" alt=""><span class="hb"><div style="width:${hp * 100}%;background:${hp > 0.4 ? 'var(--green)' : 'var(--orange)'}"></div></span></button>`;
    }).join('');
    return `<h3>${sel.length} selected <span class="sub">${plan ? `<button class="btn" data-cmd="scrap">Scrap +${refund}</button>` : summary}</span></h3><div class="scroll"><div class="portraits">${por}</div></div>`;
  }

  // ---------------- command card ----------------
  renderCard() {
    const g = this.g;
    const sel = g.selectedUnits();
    const has = sel.length > 0;
    const plan = g.phase === 'plan', live = g.phase === 'assault';
    const r = this.app.renderer;
    const cmd = (id, gl, label, hk, extra = '', dis = !has) =>
      `<button class="cmd ${extra}" data-cmd="${id}" ${dis ? 'disabled' : ''}><span class="hk">${hk}</span><span class="gl">${gl}</span>${label}</button>`;
    const allHold = has && sel.every(u => u.endMode === 'hold');
    let html = `<div class="cc-label">Orders</div><div class="cc-row">
      ${cmd('amove', '⚔', 'Attack-move', 'Q', 'am' + (r.amove ? ' on' : ''))}
      ${cmd('hold', '⛊', 'Hold', 'E', has && sel.every(u => u.holdPos) ? 'on' : '')}
      ${cmd('stop', '■', 'Stop', 'X')}
      ${cmd('assault', '➤', 'Assault core', 'G', 'am')}
      ${live ? cmd('retreat', '↩', 'Retreat', 'R', 'stop') : cmd('clear', '✕', 'Clear route', 'Del')}
    </div>
    <div class="cc-label">Formation <span style="text-transform:none;letter-spacing:0">— ${FORMATIONS[g.formation].desc}</span></div><div class="cc-row">
      ${FORMATION_ORDER.map(f => `<button class="cmd ${g.formation === f ? 'on' : ''}" data-form="${f}" title="${FORMATIONS[f].desc}"><span class="hk">${f === g.formation ? 'F' : ''}</span><span class="gl">${{ free: '⁘', line: '═', column: '‖', wedge: '⋀', box: '▣' }[f]}</span>${FORMATIONS[f].name}</button>`).join('')}
    </div>`;
    if (plan) {
      html += `<div class="cc-label">After its route</div><div class="cc-row">
        <button class="cmd ${has && !allHold ? 'on' : ''}" data-end="assault" ${has ? '' : 'disabled'}><span class="gl">➤</span>Push core</button>
        <button class="cmd ${allHold ? 'on' : ''}" data-end="hold" ${has ? '' : 'disabled'}><span class="gl">⛊</span>Hold there</button>
        <button class="cmd wide go" data-launch ${g.alive().length ? '' : 'disabled'}>BEGIN ASSAULT ▶</button>
      </div>`;
    } else if (live) {
      html += `<div class="cc-label">Commander abilities</div><div class="cc-row">
        ${ABILITY_ORDER.map(k => {
          const a = ABILITIES[k], n = g.charges[k];
          return `<button class="cmd ab ${r.armed === k ? 'armed' : ''}" data-ab="${k}" style="--ab:${a.color}" ${n > 0 ? '' : 'disabled'} title="${a.desc}"><span class="hk">${a.key.toUpperCase()}</span>${a.name}<span class="pips">${'<span class="pip"></span>'.repeat(n)}</span></button>`;
        }).join('')}
        <button class="cmd stop" data-retreatall title="Every unit falls back">Retreat<br>all</button>
      </div>`;
    }
    this.right.innerHTML = html;
  }

  // ---------------- intel overlay ----------------
  renderIntel() {
    const g = this.g;
    if (!g) { this.intel.innerHTML = ''; return; }
    const counts = {};
    for (const t of g.towers) counts[t.type] = (counts[t.type] || 0) + 1;
    const walls = g.forts.filter(f => f.kind === 'wall').length, traps = g.forts.length - walls;
    const revealed = g.mines.filter(m => m.revealed).length;
    const arsenal = TOWER_ORDER.filter(t => counts[t]).map(t =>
      `<span class="ars" title="${TOWER_TYPES[t].name} — ${TOWER_TYPES[t].role} (${CLS_NAME[TOWER_TYPES[t].armor]})"><img src="${Icons.get('tower', t)}" alt="">×${counts[t]}</span>`).join('')
      + `<span class="ars" title="Wall tiles"><img src="${Icons.get('wall')}" alt="">×${walls}</span>`
      + (traps ? `<span class="ars" title="Tank traps">&nbsp;✕×${traps}</span>` : '')
      + `<span class="ars" title="Mines spotted by Ghosts"><img src="${Icons.get('mine')}" alt="">${revealed ? '×' + revealed : '?'}</span>`;
    const pred = g.ai.prediction;
    const predText = pred ? `Enemy expects <b>${CLS_LABEL[pred.cls] || 'a mixed army'}</b> from the <b>${pred.dir}</b>.` : 'No intel on you yet. Mines are hidden — Ghosts spot them, Breachers defuse them.';
    const items = g.phase === 'assault' ? g.log.filter(l => l.round === g.round + 1).slice(-5).reverse() : g.log.filter(l => l.round >= g.round).slice(-6).reverse();
    this.intel.className = this.intelCollapsed ? 'collapsed' : '';
    this.intel.innerHTML = `<div class="ih"><span>Enemy intel</span><span>${this.intelCollapsed ? '▸' : '▾'}</span></div>
      <div class="ib">${g.phase !== 'assault' ? `<div class="predict">${predText}</div><div class="arsenal">${arsenal}</div>` : ''}
      <ul class="log">${this.logItems(items) || '<li class="sell">No enemy activity yet.</li>'}</ul></div>`;
  }

  logItems(items) { return items.map(l => `<li class="${l.kind}"><span class="w">R${l.round}</span>${l.text}</li>`).join(''); }

  // ---------------- clicks ----------------
  onClick(e) {
    const g = this.g;
    if (!g) return;
    const t = e.target.closest('button');
    if (!t) return;
    SFX.play('click');
    const sel = g.selectedUnits();
    const d = t.dataset;
    const app = this.app;
    if (d.buy) g.buyUnit(d.buy);
    else if (d.charge) g.buyCharge(d.charge);
    else if (d.squad !== undefined) app.selectSquad(+d.squad, e.shiftKey);
    else if (d.unit) {
      const id = +d.unit;
      if (e.shiftKey) g.selection.delete(id); else { g.selection.clear(); g.selection.add(id); }
      app.selectionChanged(); return;
    }
    else if (d.form) app.setFormation(d.form);
    else if (d.cmd) app.command(d.cmd);
    else if (d.end) g.setEndMode(sel, d.end);
    else if (d.ab) app.armAbility(d.ab);
    else if (t.hasAttribute('data-launch')) { app.launch(); return; }
    else if (t.hasAttribute('data-retreatall')) g.orderRetreatAll();
    if (g.phase === 'plan') this.refresh(); else this.renderSelection();
  }

  // ---------------- tooltip ----------------
  showTip(s, sx, sy) {
    if (!s) { this.tooltip.style.display = 'none'; return; }
    const g = this.g;
    const prioLabel = { first: 'Nearest unit', strong: 'Toughest unit', weak: 'Weakest unit', support: 'Support units', artillery: 'Artillery & Strikers', siege: 'Sappers' };
    let html;
    if (s.kind === 'tower') {
      const d = s.def;
      const vs = d.vs ? `<div class="tt-row"><span>vs Light / Armored</span><span>×${d.vs.light} / ×${d.vs.armored}</span></div>` : '';
      html = `<div class="tt-h">${d.name} ${s.level > 1 ? 'Mk ' + ['I', 'II', 'III'][s.level - 1] : ''}</div>
        <div class="tt-r">${d.role} · <span class="cls ${d.armor}">${CLS_NAME[d.armor]}</span>${s.building ? ' · deploying' : ''}</div>
        <div class="tt-row"><span>Hull</span><span>${Math.ceil(s.hp)} / ${s.maxHp}</span></div>
        ${d.dmg ? `<div class="tt-row"><span>Damage/sec</span><span>${Math.round(g.towerDps(s))}</span></div>` : ''}${vs}
        <div class="tt-row"><span>Range</span><span>${d.range}${d.minRange ? ' (min ' + d.minRange + ')' : ''}</span></div>
        ${d.dmg && s.type !== 'frost' ? `<div class="tt-row"><span>Targets</span><span>${d.ignoresTaunt ? 'Ignores taunt · ' : ''}${prioLabel[s.prio] || s.prio}</span></div>` : ''}
        <div class="tt-row"><span>Bounty</span><span style="color:var(--gold)">${Math.round(s.invested * BOUNTY)} cr</span></div>
        <div class="tt-d">${d.desc}<br>Best killed by: ${d.armor === 'armored' ? 'Strikers, artillery' : 'Raiders'}.</div>${s.jammed ? '<span class="tt-tag">JAMMED</span>' : ''}`;
    } else if (s.kind === 'core') {
      html = `<div class="tt-h">Command Core</div><div class="tt-r">Objective</div>
        <div class="tt-row"><span>Hull</span><span>${Math.ceil(s.hp)} / ${s.maxHp}</span></div>
        <div class="tt-row"><span>Twin cannon</span><span>${CORE_DEF.dmg} dmg · ${CORE_DEF.range} rng</span></div>
        <div class="tt-d">Damage carries over between rounds. Strikers hit it hardest.</div>`;
    } else if (s.kind === 'mine') {
      html = `<div class="tt-h">Mine</div><div class="tt-r">Revealed</div><div class="tt-d">${s.def.dmg} blast damage. Send a Breacher over it to defuse, or steer around.</div>`;
    } else {
      const d = s.def;
      html = `<div class="tt-h">${d.name}</div><div class="tt-r">Fortification</div>
        <div class="tt-row"><span>Hull</span><span>${Math.ceil(s.hp)} / ${s.maxHp}</span></div>
        <div class="tt-d">${d.desc} Breachers (×5) and artillery (×2.5) wreck walls; most other units barely scratch them. Click with units selected to attack it.</div>`;
    }
    this.tooltip.innerHTML = html;
    const stage = $('#stage').getBoundingClientRect();
    this.tooltip.style.display = 'block';
    const w = this.tooltip.offsetWidth, h = this.tooltip.offsetHeight;
    let x = sx + 18, y = sy + 14;
    if (x + w > stage.width - 8) x = sx - w - 18;
    if (y + h > stage.height - 8) y = stage.height - h - 8;
    this.tooltip.style.left = x + 'px';
    this.tooltip.style.top = y + 'px';
  }

  // ---------------- modals ----------------
  hideModal() { this.modal.classList.add('hidden'); }
  openModal(html) { this.modalBox.innerHTML = html; this.modal.classList.remove('hidden'); this.modalBox.scrollTop = 0; }

  controlsHtml() {
    return `<div class="keys2">
      <div><kbd>W A S D</kbd> / arrows move the camera</div><div><kbd>Two-finger scroll</kbd> pan · <kbd>Pinch</kbd> or <kbd>+ −</kbd> zoom</div>
      <div><kbd>Drag</kbd> box-select (nothing selected) · <kbd>Option+drag</kbd> anytime</div><div><kbd>Click</kbd> unit · <kbd>Shift</kbd> add · <kbd>Dbl-click</kbd> all of type</div>
      <div><b>Selected:</b> <kbd>Click</kbd> ground = move · <kbd>Drag</kbd> = route</div><div><kbd>Click</kbd> wall / turret / core = focus attack</div>
      <div><kbd>Q</kbd> attack-move (then click or drag)</div><div><kbd>E</kbd> hold · <kbd>X</kbd> stop · <kbd>G</kbd> assault core · <kbd>R</kbd> retreat</div>
      <div><kbd>F</kbd> cycle formation (Free, Line, Column, Wedge, Box)</div><div><kbd>Shift</kbd> + any order queues it</div>
      <div><kbd>1-5</kbd> select squad (twice = jump camera) · <kbd>Shift+1-5</kbd> assign</div><div><kbd>Tab</kbd> select all · <kbd>Esc</kbd> deselect / cancel</div>
      <div><kbd>Z C V B</kbd> repair · smoke · airstrike · decoy</div><div><kbd>Space</kbd> pause · <kbd>[ ]</kbd> speed · <kbd>T</kbd> threat map</div>
      <div><b>Plan phase:</b> <kbd>Drag units</kbd> in the zone to rearrange</div><div><kbd>Enter</kbd> begin assault · <kbd>Delete</kbd> clear route · click minimap to look</div>
    </div>`;
  }

  rolesHtml() {
    return `<div class="roles">${UNIT_ORDER.map(k => {
      const d = UNIT_TYPES[k];
      return `<div class="role"><img src="${Icons.get('unit', k)}" alt=""><b>${d.name} <span class="cls ${d.armorType}">${CLS_NAME[d.armorType]}</span></b>${d.role}. <span style="color:var(--green)">▲ ${d.strong}.</span> <span style="color:#ff8a8a">▼ ${d.weak}.</span></div>`;
    }).join('')}</div>`;
  }

  showHelp() {
    this.openModal(`<div class="r-head">FIELD MANUAL</div><div class="r-sub">Every unit has one job. Turrets are Light (Vulcan, Arc, Stasis, Pylon) or Armored (Hammer, Quake, Lance).</div>
      <div class="m-h">Units</div>${this.rolesHtml()}
      <div class="m-h">Controls</div>${this.controlsHtml()}
      <div class="m-actions"><button class="launch" data-close>BACK ▶</button></div>`);
  }

  showTitle() {
    const maps = MAPS.map((m, i) => `<button class="choice ${this.sel.map === i ? 'sel' : ''}" data-map="${i}"><div class="t">${m.name}</div><div class="d">${m.desc}</div></button>`).join('');
    const diffs = Object.entries(DIFFICULTIES).map(([k, d]) => `<button class="choice ${this.sel.diff === k ? 'sel' : ''}" data-diff="${k}"><div class="t">${d.name}</div><div class="d">${d.desc}</div></button>`).join('');
    this.openModal(`
      <div class="m-title">BREACH<span>LINE</span></div>
      <div class="m-tag">Round-based siege. Command a combined-arms horde against an AI fortress that rebuilds smarter after every assault.</div>
      <div class="m-h">Battlefield</div><div class="choices">${maps}</div>
      <div class="m-h">Enemy AI</div><div class="choices">${diffs}</div>
      <div class="m-h">Your units — each is great at one thing and bad at the rest</div>${this.rolesHtml()}
      <div class="m-h">Controls</div>${this.controlsHtml()}
      <div class="m-actions"><button class="launch" data-start>DEPLOY ▶</button></div>`);
  }

  showReport(rep) {
    const g = this.g;
    const r = rep.rec;
    const victory = g.phase === 'victory', defeat = g.phase === 'defeat';
    const towersLost = r.structLost.filter(s => s.kind === 'tower').map(s => s.type);
    const wallsLost = r.structLost.filter(s => s.kind === 'wall').length;
    const trapsLost = r.structLost.filter(s => s.kind === 'barricade').length;
    const icons = (list, kind) => list.length ? list.map(t => `<img src="${Icons.get(kind, t)}" title="${(kind === 'unit' ? UNIT_TYPES : TOWER_TYPES)[t].name}">`).join('') : '<span class="none">none</span>';
    let head = `<div class="r-head">ROUND ${rep.round} COMPLETE</div><div class="r-sub">Core at ${Math.ceil(g.core.hp)} / ${g.core.maxHp}. ${g.maxRounds - g.round} round${g.maxRounds - g.round === 1 ? '' : 's'} left.</div>`;
    if (victory) head = `<div class="r-head gold">CORE DESTROYED</div><div class="r-sub">Victory in ${rep.round} round${rep.round > 1 ? 's' : ''} against the ${g.diff.name} AI.</div>`;
    if (defeat) head = `<div class="r-head red">SIEGE FAILED</div><div class="r-sub">${rep.reason || ''}</div>`;
    const totals = victory || defeat ? `<div class="m-h">Campaign</div><div class="r-grid">
        <div class="stat"><div class="l">Turrets destroyed</div><div class="v">${g.stats.towersKilled}</div></div>
        <div class="stat"><div class="l">Wall tiles breached</div><div class="v">${g.stats.wallsBroken}</div></div>
        <div class="stat"><div class="l">Units lost</div><div class="v">${g.stats.unitsLost}</div></div>
        <div class="stat"><div class="l">Core damage</div><div class="v">${U.fmt(g.stats.coreDmg)}</div></div></div>` : '';
    this.openModal(`${head}
      <div class="r-grid">
        <div class="stat"><div class="l">Core damage</div><div class="v" style="color:var(--cyan)">${U.fmt(r.coreDmg)}</div></div>
        <div class="stat"><div class="l">Wall tiles breached</div><div class="v">${wallsLost}${trapsLost ? `<small> +${trapsLost} traps</small>` : ''}</div></div>
        <div class="stat"><div class="l">Mines defused</div><div class="v">${r.minesDefused || 0}<small> / ${r.minesHit} hit</small></div></div>
        <div class="stat"><div class="l">Bounty + income</div><div class="v" style="color:var(--gold)">+${r.bounty + rep.income}</div></div>
      </div>
      <div class="r-two">
        <div><div class="m-h">Units lost (${r.unitsLost.length}/${r.unitsSent})</div><div class="r-icons">${icons(r.unitsLost, 'unit')}</div></div>
        <div><div class="m-h">Turrets destroyed</div><div class="r-icons">${icons(towersLost, 'tower')}</div></div>
      </div>${totals}
      ${rep.aiMsgs && rep.aiMsgs.length ? `<div class="m-h">Enemy AI adaptation</div><ul class="log r-log">${this.logItems(rep.aiMsgs)}</ul>` : ''}
      <div class="m-actions">${victory || defeat ? '<button class="btn" data-menu>Main menu</button><button class="launch" data-restart>PLAY AGAIN ▶</button>' : `<button class="launch" data-continue>PLAN ROUND ${rep.round + 1} ▶</button>`}</div>`);
  }

  onModalClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    SFX.init();
    SFX.play('click');
    if (b.dataset.map !== undefined) { this.sel.map = +b.dataset.map; this.showTitle(); }
    else if (b.dataset.diff) { this.sel.diff = b.dataset.diff; this.showTitle(); }
    else if (b.hasAttribute('data-start')) { this.hideModal(); this.app.start(this.sel.map, this.sel.diff); }
    else if (b.hasAttribute('data-continue')) { this.hideModal(); this.g.continueToPlan(); }
    else if (b.hasAttribute('data-restart')) { this.hideModal(); this.app.start(this.g.mapIndex, this.g.diffKey); }
    else if (b.hasAttribute('data-menu')) this.showTitle();
    else if (b.hasAttribute('data-close')) this.hideModal();
  }
}
