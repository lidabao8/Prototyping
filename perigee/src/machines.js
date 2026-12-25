// The registries that connect new machines and new systems to the game. Modules add entries when they load.
//
// MACH[type]: rules for one kind of equipment. All parts are optional.
//   init(e)                 fills e.st when it is built. e.st is saved, so keep it plain JSON.
//   size                    half width, half height, and depth of an outside unit, for collision
//   place(st, cell, dir)   for outside units: a reason why it can not be mounted there, or ''
//   want(st, e)             true when it should run now. The station then finds power for it and sets e.run to 1 or 0.
//   load(st, e)             power in kW, when BUILDS[type].load is not constant
//   gen(st, e)              power it makes, in kW. Set e.out if you show it.
//   run(st, e, dt, m)       its work while e.run is 1. dt is in seconds, m in minutes. Change st.water, st.prop, st.alt, st.air, ...
//   anim(st, e, dt, t, r)   moves the parts in e.p (g.userData.p from the model). r is e.run, smoothed.
//   screen(st, e, d)        draws its display, when the model has p.screen. d = { x, W, H, T, bar, big, col, t }.
//   use(g, e, r)            what E and F do. Return { s: status, e: label, go: fn, f: label, go2: fn }. r.s is the usual status and r.tog switches it on or off.
//   gone(st, e)             when it is taken apart or the station is unloaded
//   load is counted as heat inside when the unit is a rack.
export const MACH = {};
// SYS: rules for the whole game. All parts are optional.
//   id                      the key for its data in the save
//   reset(g, saved)         a new game (saved is undefined) or a loaded one. Old saves have no data, so use defaults.
//   save(g)                 returns plain JSON
//   update(g, dt, t)        each frame while the player is in the game and it is not paused
//   frame(g, dt, t)         each frame, also on the title and in panels. For things that move.
//   near(g)                 things to use up close: [{ p: Vector3, r: .4, max: 3, t: title, s: text, e: label or null, hold: seconds, bar: 0 to 1 in place of the hold progress, top: 1 to show it before a tool message, go: fn, f: label or null, go2: fn }]
//   warn(g)                 caution lamps: [['bad' | 'warn', text]]
//   lights(g, cam)          lights inside: [[x, y, z, [r, g, b], strength]]. Six are drawn, the nearest first.
//   mark(g)                 markers in the view: { key: [Vector3, text] }
//   noSleep(g)              text that says why the player can not sleep now, or nothing
//   impact(g, cell, dir, big, eq)  debris hit this wall, or the outside unit eq on it
//   gain(g, items)          the player got these items
//   sleep(g, seconds)       the player slept, so this much time passed. The station already ran.
// A system can take the mouse and the keys: set g.grab = { x: 0, y: 0, esc: fn }. Each frame it gets the mouse motion in x and y (radians), and the player and the tools get nothing.
//   Read g.m.down, g.m.click, and g.edge.KeyE in update(). esc runs when the player presses Escape. Set g.grab = null to give the controls back.
// A system can take the camera: set g.cine = { pos, look, fov, up }. up is optional.
export const SYS = [];
