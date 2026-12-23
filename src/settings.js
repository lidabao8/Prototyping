const KEY = 'roche-limit-v2';
export const DEFAULT_KEYS = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', rollL: 'KeyQ', rollR: 'KeyE', slideU: 'ArrowUp', slideD: 'ArrowDown', slideL: 'ArrowLeft', slideR: 'ArrowRight', slideF: 'KeyH', slideB: 'KeyN', boost: 'ShiftLeft', brake: 'Space', full: 'KeyZ', cut: 'KeyX', sas: 'KeyT', pdc: 'KeyF', back: 'KeyB', decoy: 'KeyG', rail: 'KeyR', view: 'KeyC', center: 'KeyV', pause: 'KeyP' };
export const KEY_LABEL = { up: 'Pitch down', down: 'Pitch up', left: 'Yaw left', right: 'Yaw right', rollL: 'Roll left', rollR: 'Roll right', slideU: 'Slide up', slideD: 'Slide down', slideL: 'Slide left', slideR: 'Slide right', slideF: 'Slide forward', slideB: 'Slide back', boost: 'Throttle up', brake: 'Throttle down', full: 'Full throttle', cut: 'Cut throttle', sas: 'SAS on or off', pdc: 'Point defense on or off', back: 'Look behind (hold)', decoy: 'Release decoys', rail: 'Fire railgun', view: 'Change view', center: 'Center camera', pause: 'Pause' };
export const DEFAULTS = {
  quality: 'High', scale: 100, dynres: true, aa: '4x', shadows: 'High', rockDetail: 'High', effects: 'High', bloom: 100, blur: 50, rays: true, flare: true, grain: true, aberration: true, brightness: 100, fps: 'Off', fpsCap: '60', fov: 62, cockFov: 72, view: 'Chase',
  steer: 'Keyboard', sas: 'Hold', pdc: true, rivals: true, replay: true, sens: 100, invert: false, smoothing: 50, assist: 'Standard', deadzone: 12, rumble: true, keys: { ...DEFAULT_KEYS },
  master: 80, music: 60, effectsVol: 80, uiVol: 60, bgMute: true,
  camDist: 'Standard', shake: 100, camMode: 'Locked', markers: true, hudScale: 100, hudOpacity: 100, hints: true,
  textSize: 'Standard', contrast: false, energyColour: 'Mint', flashes: false, calm: false,
};
export const PRESETS = {
  Low: { scale: 70, aa: 'Off', shadows: 'Off', rockDetail: 'Low', effects: 'Low', rays: false, blur: 0 },
  Medium: { scale: 85, aa: '2x', shadows: 'Low', rockDetail: 'Medium', effects: 'Medium', rays: true, blur: 50 },
  High: { scale: 100, aa: '4x', shadows: 'High', rockDetail: 'High', effects: 'High', rays: true, blur: 50 },
  Ultra: { scale: 125, aa: '4x', shadows: 'Ultra', rockDetail: 'Ultra', effects: 'High', rays: true, blur: 50 },
};
const L = ['Off', 'Low', 'High', 'Ultra'], Q = ['Low', 'Medium', 'High', 'Ultra'];
export const TABS = [
  ['Display', [
    ['quality', 'Quality preset', ['Low', 'Medium', 'High', 'Ultra', 'Custom'], 'Sets the options below in one step. If you change one of them, the preset becomes Custom.'],
    ['fullscreen', 'Fullscreen', 'action', 'Fills the whole screen. The Esc key leaves fullscreen and pauses the run.'],
    ['scale', 'Render resolution', [50, 150, 5, '%'], 'Size of the 3D image compared with your window. This has the largest effect on frame rate.'],
    ['dynres', 'Dynamic resolution', 'bool', 'Lowers the render resolution for a time when the frame rate falls below your limit.'],
    ['fpsCap', 'Frame rate limit', ['30', '60', '120', 'None'], 'A lower limit makes the computer run cooler and use less power.'],
    ['brightness', 'Brightness', [70, 140, 2, '%'], 'Raise this if you cannot see the dark side of the rocks.'],
    ['aa', 'Anti-aliasing', ['Off', '2x', '4x'], 'Smooths the edges of rocks and of the ship.'],
    ['shadows', 'Shadows', L, 'Shadows that rocks cast on each other and on your ship.'],
    ['rockDetail', 'Rock detail', Q, 'How far from you rocks keep their full shape.'],
    ['effects', 'Dust and particles', ['Low', 'Medium', 'High'], 'Amount of dust and cloud around the ship.'],
    ['bloom', 'Bloom', [0, 150, 10, '%'], 'Glow around the sun, engines and energy cells.'],
    ['blur', 'Motion blur', [0, 100, 10, '%'], 'Blurs the edges of the view at high speed. The centre stays sharp.'],
    ['rays', 'Light shafts', 'bool', 'Beams of sunlight between the rocks.'],
    ['flare', 'Lens flare', 'bool', 'Reflections in the lens when you face the sun.'],
    ['aberration', 'Chromatic aberration', 'bool', 'Slight color separation near the edge of the view.'],
    ['grain', 'Film grain', 'bool', 'Fine noise over the image.'],
    ['fps', 'Frame rate counter', ['Off', 'On'], 'Shows frames per second and the current render resolution.'],
  ]],
  ['Controls', [
    ['steer', 'Steer with', ['Mouse', 'Keyboard'], 'Keyboard: keys turn the ship and the pointer has no effect. Mouse: the ship also turns toward the pointer. A gamepad works in both modes.'],
    ['sens', 'Steering sensitivity', [40, 200, 5, '%'], 'How fast the ship turns for a given input.'],
    ['smoothing', 'Steering smoothing', [0, 100, 10, '%'], 'Higher values make the nose turn more gently.'],
    ['invert', 'Invert pitch', 'bool', 'Swaps nose up and nose down on every device.'],
    ['sas', 'SAS', ['Off', 'Hold', 'Follow lane'], 'Hold: the jets stop the rotation when you release the keys. Off: the ship keeps rotating until you stop it. Follow lane: also turns the ship back to the lane.'],
    ['assist', 'Slide control', ['Off', 'Low', 'Standard', 'High'], 'The RCS jets cancel a slide after a turn, and the throttle sets a speed that the ship holds. Off gives pure momentum: the throttle is raw thrust with no speed limit, and only you can slow the ship.'],
    ['deadzone', 'Gamepad dead zone', [0, 40, 2, '%'], 'Raise this if the ship turns when you do not touch the stick.'],
    ['rumble', 'Gamepad vibration', 'bool', 'Vibration for impacts, full throttle and close passes.'],
    ...Object.entries(KEY_LABEL).map(([k, n]) => ['key:' + k, n, 'key', 'Select, then press the new key.']),
    ['resetKeys', 'Reset all keys', 'action', 'Puts every key back to its first setting.'],
  ]],
  ['Game', [
    ['pdc', 'Point defense', 'bool', 'Two rotary cannons shoot the rocks nearest to your path while they have ammunition. Off keeps them folded in and saves the ammunition.'],
    ['rivals', 'Rival ships', 'bool', 'Other pilots fly the same lane and take some of the energy cells. Races and the daily run always have them.'],
    ['replay', 'Crash replay', 'bool', 'Shows the last ten seconds from outside cameras after you lose the ship. Press any key to skip it.'],
  ]],
  ['Sound', [
    ['master', 'Master volume', [0, 100, 5, '%'], 'Volume of everything.'],
    ['music', 'Music', [0, 100, 5, '%'], 'The score. It builds as the field gets dangerous.'],
    ['effectsVol', 'Effects', [0, 100, 5, '%'], 'Engines, impacts, close passes and energy cells.'],
    ['uiVol', 'Menu sounds', [0, 100, 5, '%'], 'Clicks in the menus.'],
    ['bgMute', 'Mute in background', 'bool', 'Stops the sound when you go to a different window or tab.'],
  ]],
  ['Camera and HUD', [
    ['view', 'View', ['Chase', 'High', 'Nose', 'Cockpit'], 'Camera position in flight. You can also change it with the view key. Drag with the mouse to turn the camera, and use the wheel to zoom.'],
    ['fov', 'Field of view', [40, 110, 1, '°'], 'Vertical view angle of the outside cameras at cruise speed. The view widens a little at high throttle.'],
    ['cockFov', 'Cockpit field of view', [50, 110, 1, '°'], 'Vertical view angle in the cockpit. A higher value shows more of the controls and makes the panel smaller.'],
    ['camDist', 'Camera distance', ['Close', 'Standard', 'Far'], 'Space between the camera and the ship.'],
    ['shake', 'Camera shake', [0, 150, 10, '%'], 'Shake from impacts, full throttle and tides.'],
    ['camMode', 'Camera roll', ['Locked', 'Level'], 'Locked: the camera rolls with the ship, so the keys always match the view. Level: the horizon stays flat.'],
    ['markers', 'Collision markers', 'bool', 'Circles rocks that you will hit if you keep this course.'],
    ['hudScale', 'HUD size', [70, 150, 5, '%'], 'Size of the instruments.'],
    ['hudOpacity', 'HUD opacity', [20, 100, 10, '%'], 'Strength of the instruments.'],
    ['hints', 'Flight hints', 'bool', 'Shows the controls during the first sector.'],
  ]],
  ['Accessibility', [
    ['textSize', 'Text size', ['Standard', 'Large', 'Largest'], 'Size of all menu and HUD text.'],
    ['contrast', 'High contrast', 'bool', 'Puts a solid background behind instruments and removes haze between you and near rocks.'],
    ['energyColour', 'Energy color', ['Mint', 'Yellow', 'Blue', 'White'], 'Color of energy cells and of the energy gauge.'],
    ['flashes', 'Reduce flashes', 'bool', 'Removes bright flashes from impacts and gates.'],
    ['calm', 'Reduce motion', 'bool', 'Stops camera shake, motion blur and view widening.'],
    ['resetAll', 'Reset all settings', 'action', 'Puts every setting back to its first value. Records stay.'],
  ]],
];
export function load() {
  let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const s = { ...DEFAULTS, ...(d.s || {}) }; s.keys = { ...DEFAULT_KEYS, ...(d.s?.keys || {}) };
  if (!d.s) {
    const touch = matchMedia('(pointer:coarse)').matches; if (touch) Object.assign(s, PRESETS.Medium, { quality: 'Medium', sas: 'Follow lane' });
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) s.calm = true;
  }
  const NAMES = { Cadet: 'Easy', Pilot: 'Medium', Ace: 'Hard' }, old = d.rec; // difficulty names from earlier versions
  if (old) { if (NAMES[old.diff]) old.diff = NAMES[old.diff]; if (!['Easy', 'Medium', 'Hard'].includes(old.diff)) delete old.diff; for (const k in NAMES) if (old.best?.[k] != null) { old.best[NAMES[k]] = Math.max(old.best[NAMES[k]] || 0, old.best[k]); delete old.best[k]; } }
  if (old) for (const k of ['st', 'ms', 'trial', 'hunt', 'mods', 'escort']) if (typeof old[k] !== 'object' || !old[k]) delete old[k];
  return { s, rec: { flame: 'Blue', flames: ['Blue'], mods: {}, escort: {}, custom: 0, st: {}, ms: {}, trial: {}, best: {}, far: 0, runs: 0, sector: 0, diff: 'Medium', cr: 0, up: {}, paint: 'Grey', paints: ['Grey'], jobSeed: 0, daily: {}, hunt: {}, ...(d.rec || {}) } };
}
export function save(s, rec) { try { localStorage.setItem(KEY, JSON.stringify({ s, rec })); } catch {} }
