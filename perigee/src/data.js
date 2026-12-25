// Items, recipes, buildables, and all balance numbers. No drawing and no rules here.
export const CELL = 4.4;
export const ORBIT = 600;            // seconds of play for one orbit
export const KWH = 0.153;            // one kW-minute of play, shown in kWh of orbit time

export const ITEMS = {
  scrap:    { n: 'Aluminum scrap', d: 'Skin and stringers from broken satellites.' },
  polymer:  { n: 'Polymer', d: 'Tank liners, brackets, cable ties. Cuts and welds easily.' },
  foil:     { n: 'Foil blanket', d: 'Multi-layer insulation. It stops radiated heat.' },
  wire:     { n: 'Wire', d: 'Harness copper, still in its sleeve.' },
  ice:      { n: 'Ice', d: 'Ring ice or frozen coolant. Melt it in a water processor.' },
  iron:     { n: 'Nickel-iron ore', d: 'Cut it from a boulder. Smelts into steel.' },
  silica:   { n: 'Silicate ore', d: 'Cut it from a boulder. Smelts into glass.' },
  titanium: { n: 'Titanium strut', d: 'Load-bearing parts of a wreck.' },
  lithium:  { n: 'Lithium cell', d: 'It still holds a charge.' },
  chip:     { n: 'Avionics board', d: 'Radiation-hard electronics from a wreck.' },
  alloy:    { n: 'Aluminum ingot', d: 'Clean metal from the furnace.' },
  steel:    { n: 'Steel plate', d: 'Heavy, strong, magnetic.' },
  glass:    { n: 'Glass', d: 'Fused silica for windows and lenses.' },
  seedp:    { n: 'Potato eyes', d: 'Plant them in a hydroponic rack.' },
  seedl:    { n: 'Lettuce seeds', d: 'Plant them in a hydroponic rack. Grows fast.' },
  potato:   { n: 'Potato', d: 'Edible raw. Better cooked.', food: 12, water: 2 },
  lettuce:  { n: 'Lettuce', d: 'Crisp and mostly water.', food: 14, water: 10 },
  ration:   { n: 'Ration bar', d: 'Dense and dry.', food: 32, water: -4 },
  meal:     { n: 'Hot meal', d: 'Potatoes and greens. It also warms you.', food: 60, water: 12, warm: 25 },
  pouch:    { n: 'Water pouch', d: 'Half a liter to drink anywhere.', food: 0, water: 42 },
  patch:    { n: 'Hull patch', d: 'Seals one puncture. Aim at a leak and hold.' },
  recorder: { n: 'Flight recorder', d: 'The last hours of a wreck. Decode it at a research bench for data.', data: 30 },
  core:     { n: 'Drill core', d: 'Layers from inside a boulder. Analyze it at a research bench for data.', data: 10 },
  super:    { n: 'Superalloy', d: 'Titanium and steel. It stays strong when it glows.' },
  composite:{ n: 'Composite panel', d: 'Glass fiber in polymer. Light and stiff.' },
  fuelrod:  { n: 'Fuel element', d: 'Fresh uranium in graphite. It is safe to hold until a reactor runs it.' },
  firex:    { n: 'Fire bottle', d: 'Puts out one fire. Aim at the flame and hold.' },
  tile:     { n: 'Heat tile', d: 'Silica fiber from a spaceplane. It holds back heat better than any metal.' },
  wheel:    { n: 'Reaction wheel', d: 'It turned a satellite without propellant. It still spins freely.' },
  thermo:   { n: 'Thermoelectric module', d: 'It makes power from a difference in temperature. It has no moving parts.' },
  n2:       { n: 'Gas bottle', d: 'Nitrogen and oxygen. Vent it to raise cabin pressure.', use: 'vent' },
};
export const ITEM_KEYS = Object.keys(ITEMS);
export const TOOLS = {
  grapple: { n: 'Grapple', d: 'Fires a magnetic claw on a line.' },
  welder:  { n: 'Constructor', d: 'Builds, repairs, and takes apart.' },
  cutter:  { n: 'Plasma cutter', d: 'Cuts wrecks and boulders.' },
};

// Crafted by hand, anywhere.
export const CRAFTS = [
  { id: 'cutter', tool: 'cutter', cost: { scrap: 4, wire: 3, polymer: 2 }, t: 2 },
  { id: 'patch', out: { patch: 2 }, cost: { foil: 1, polymer: 1, scrap: 1 }, t: 1 },
  { id: 'pouch', out: { pouch: 1 }, cost: { polymer: 1 }, liters: .5, t: .8 },
  { id: 'prop', n: 'Propellant', d: 'Ice packed into the thruster tank, 10 kg at a time.', icon: 'ice', cost: { ice: 2 }, prop: 10, t: 1 },
  { id: 'firex', out: { firex: 1 }, cost: { alloy: 1, polymer: 1 }, need: ['alloy'], t: 1 },
  { id: 'n2', out: { n2: 1 }, cost: { alloy: 1, ice: 2 }, need: ['alloy'], t: 2 },
  { id: 'tank2', up: 'tank2', n: 'Large oxygen tank', d: 'Your suit holds twice the oxygen.', icon: 'n2', cost: { alloy: 3, polymer: 4, wire: 2 }, need: ['alloy'], t: 3 },
  { id: 'grap2', up: 'grap2', n: 'Long-line grapple', d: 'More range and a faster winch.', icon: 'grapple', cost: { steel: 2, wire: 5, alloy: 2 }, need: ['steel'], t: 3 },
  { id: 'jet2', up: 'jet2', n: 'High-thrust jets', d: 'Your suit moves faster and uses less gas.', icon: 'titanium', cost: { titanium: 3, chip: 1, alloy: 2 }, need: ['titanium', 'chip'], t: 3 },
  { id: 'cut2', up: 'cut2', n: 'Focused cutter tip', d: 'Cuts twice as fast.', icon: 'cutter', cost: { titanium: 2, glass: 1, lithium: 1 }, need: ['titanium', 'glass'], t: 3 },
  // These need parts from the places in SITES.
  { id: 'gyro', up: 'gyro', n: 'Suit stabilizer', d: 'A small wheel holds your suit steady. You stop faster and use less gas.', icon: 'wheel', cost: { wheel: 1, chip: 1, lithium: 1 }, need: ['chip', 'lithium'], t: 3 },
  { id: 'lining', up: 'lining', n: 'Furnace lining', d: 'Heat tiles for every furnace. They work 50% faster and heat the cabin half as much.', icon: 'tile', cost: { tile: 4, alloy: 1 }, need: ['alloy'], t: 3 },
  { id: 'recover', up: 'recover', n: 'Furnace heat recovery', d: 'Each furnace gives back 0.8 kW while it runs.', icon: 'thermo', cost: { thermo: 2, wire: 2, alloy: 1 }, need: ['alloy'], t: 3 },
  { id: 'rtg2', up: 'rtg2', n: 'Generator refit', d: 'New converters. Each isotope generator gives 2.6 kW.', icon: 'rtg', cost: { thermo: 2, titanium: 1, wire: 2 }, need: ['steel', 'titanium', 'chip', 'lithium'], t: 3 },
];

// kind: cell (a grid volume), face (changes a cell wall), rack (mounts inside), ext (mounts outside)
export const BUILDS = {
  module:   { kind: 'cell', g: 'Structure', n: 'Module', d: 'A pressurized room. It joins the rooms next to it.', cost: { scrap: 6, polymer: 4, foil: 3 } },
  truss:    { kind: 'cell', g: 'Structure', n: 'Truss', d: 'Open frame. Mount outside equipment on it.', cost: { scrap: 4 } },
  airlock:  { kind: 'cell', g: 'Structure', n: 'Airlock', d: 'A second way in and out.', cost: { alloy: 4, polymer: 4, wire: 3 }, need: ['alloy'] },
  window:   { kind: 'face', g: 'Structure', n: 'Window', d: 'Replaces a clear wall. It lets sunlight and heat in.', cost: { glass: 3, alloy: 1 }, need: ['glass'] },
  shield:   { kind: 'face', g: 'Structure', n: 'Debris shield', d: 'A spaced plate outside the hull. It stops most small hits.', cost: { alloy: 1, foil: 2 }, need: ['alloy'] },

  // Rooms, paint, and things for the walls. The rules are in cells.js and rooms.js.
  tunnel:     { kind: 'cell', g: 'Structure', n: 'Tunnel', d: 'Cheap and narrow. It joins rooms on all six sides, holds little air, and loses little heat. No machines fit inside.', cost: { scrap: 3, polymer: 2, foil: 1 } },
  quarters:   { kind: 'cell', g: 'Rooms', n: 'Crew quarters', d: 'A soft room with thick walls. It is warm and quiet, and a bunk is included. Sleep heals you more here.', cost: { polymer: 9, foil: 8, alloy: 2 }, need: ['alloy'] },
  storage:    { kind: 'cell', g: 'Rooms', n: 'Storage bay', d: 'A drum full of cargo nets. It holds 960 items, as much as four lockers. The cargo router can use it.', cost: { alloy: 5, polymer: 6, foil: 3 }, need: ['alloy'] },
  workshop:   { kind: 'cell', g: 'Rooms', n: 'Workshop', d: 'Clamps, cutters, and good light. Parts that you make by hand here use 30% less material. Furnaces in it work 60% faster.', cost: { steel: 5, alloy: 4, polymer: 3, wire: 4 }, need: ['steel', 'alloy'] },
  greenhouse: { kind: 'cell', g: 'Rooms', n: 'Greenhouse', d: 'Glass on every free side, and two planting beds. It warms the station in sunlight and cools it in the dark. The glass has no debris shield.', cost: { glass: 8, alloy: 4, polymer: 8, wire: 2 }, proj: 'light' },
  dome:       { kind: 'cell', g: 'Rooms', n: 'Observation dome', d: 'Seven windows in one frame. The view is good for the crew. It points away from the wall that you build it on.', cost: { glass: 8, steel: 2, alloy: 4 }, proj: 'optics' },
  paint:   { kind: 'paint', g: 'Living space', n: 'Paint', d: 'A sprayer with twelve real spacecraft paints, stripes, and a light setting for each room.', cost: { polymer: 1 } },
  poster:  { kind: 'decor', g: 'Living space', n: 'Print', d: 'One of five printed sheets. Press R to choose before you hang it.', cost: { polymer: 1 } },
  plant:   { kind: 'decor', g: 'Living space', n: 'Plant in a bag', d: 'A fern in a root bag. Give it water from time to time.', cost: { polymer: 1, seedl: 1 } },
  cushion: { kind: 'decor', g: 'Living space', n: 'Cushion', d: 'Soft foam. It can also lie on the floor.', cost: { foil: 1, polymer: 1 } },
  strap:   { kind: 'decor', g: 'Living space', n: 'Foot strap', d: 'Put a foot in it, and you stay in one place.', cost: { polymer: 1 } },
  clock:   { kind: 'decor', g: 'Living space', n: 'Orbit clock', d: 'One turn of the hand is one orbit. The dark band is the night.', cost: { scrap: 2, wire: 1 } },
  guitar:  { kind: 'decor', g: 'Living space', n: 'Travel guitar', d: 'Six strings on a short neck. You can play it.', cost: { scrap: 2, wire: 3, polymer: 2 } },
  mug:     { kind: 'decor', g: 'Living space', n: 'Tea mug', d: 'It has a lid, so the tea stays inside.', cost: { alloy: 1 }, need: ['alloy'] },
  shelf:   { kind: 'decor', g: 'Living space', n: 'Shelf', d: 'For the rare things that you find.', cost: { alloy: 1, polymer: 2 }, need: ['alloy'] },
  lights:  { kind: 'decor', g: 'Living space', n: 'String of lights', d: 'Eleven small warm lamps.', cost: { wire: 2, glass: 1 }, need: ['glass'] },
  speaker: { kind: 'decor', g: 'Living space', n: 'Speaker', d: 'It plays a slow tune.', cost: { chip: 1, wire: 2, polymer: 1 }, need: ['chip'] },
  hold:       { kind: 'rack', g: '', n: 'Storage bay', d: '', cost: {}, fixed: 1 },

  solar:    { kind: 'ext', g: 'Power', n: 'Solar wing', d: 'Up to 3 kW in sunlight. It turns on one axis, so mount it across the path of the Sun.', cost: { foil: 4, wire: 4, scrap: 4 }, reach: 2, max: 3 },
  battery:  { kind: 'rack', g: 'Power', n: 'Battery', d: 'Stores 1.5 kWh for the dark side.', cost: { lithium: 2, wire: 3, scrap: 2 }, need: ['lithium'] },
  flywheel: { kind: 'rack', g: 'Power', n: 'Flywheel', d: 'Stores 2.1 kWh in a heavy wheel. The wheels come from satellites that spin.', cost: { wheel: 2, steel: 2, wire: 3 }, need: ['steel'] },
  rtg:      { kind: 'ext', g: 'Power', n: 'Isotope generator', d: '1.8 kW, day and night. It warms the cabin when you mount it on a module wall.', cost: { steel: 5, titanium: 4, chip: 2, lithium: 2 }, need: ['steel', 'titanium', 'chip', 'lithium'], reach: 1 },

  water:    { kind: 'rack', g: 'Water and air', n: 'Water processor', d: 'Melts ice into drinking water.', cost: { scrap: 4, polymer: 4, wire: 2 }, load: .7 },
  o2gen:    { kind: 'rack', g: 'Water and air', n: 'Oxygen generator', d: 'Splits water into oxygen.', cost: { scrap: 4, wire: 4, polymer: 3 }, load: .9 },
  scrubber: { kind: 'rack', g: 'Water and air', n: 'CO₂ scrubber', d: 'Removes the carbon dioxide you breathe out.', cost: { foil: 4, polymer: 4, wire: 3 }, load: .4 },
  recycler: { kind: 'rack', g: 'Water and air', n: 'Water recycler', d: 'Recovers water from the cabin air.', cost: { steel: 2, polymer: 6, chip: 1 }, need: ['steel', 'chip'], load: .5 },
  sabatier: { kind: 'rack', g: 'Water and air', n: 'Sabatier reactor', d: 'Turns carbon dioxide into water.', cost: { titanium: 3, steel: 2, chip: 1 }, need: ['titanium', 'steel', 'chip'], load: .6 },
  tank:     { kind: 'ext', g: 'Water and air', n: 'Storage tank', d: 'Holds 40 L more water and 60 kg more propellant.', cost: { steel: 3, alloy: 2 }, need: ['steel'], reach: 1 },

  radiator: { kind: 'ext', g: 'Heat', n: 'Radiator', d: 'Sheds up to 2.2 kW of heat into space.', cost: { scrap: 4, foil: 4, wire: 1 }, reach: 1 },
  heater:   { kind: 'rack', g: 'Heat', n: 'Heater', d: 'Turns on when the cabin is below 19 °C.', cost: { scrap: 2, wire: 4 }, load: 1.6 },

  hydro:    { kind: 'rack', g: 'Food', n: 'Hydroponic rack', d: 'Grows food and turns CO₂ into oxygen.', cost: { polymer: 5, scrap: 3, wire: 3 }, load: .5 },
  bed:        { kind: 'rack', g: 'Food', n: 'Planting bed', d: 'It goes under a window in a greenhouse. Crops need no lamp in sunlight, grow faster, and give half again as much.', cost: { polymer: 4, alloy: 1, wire: 1 }, proj: 'light', load: .25 },
  galley:   { kind: 'rack', g: 'Food', n: 'Galley', d: 'Cooks hot meals.', cost: { scrap: 4, wire: 3, polymer: 2 }, load: .8 },
  bunk:     { kind: 'rack', g: 'Food', n: 'Bunk', d: 'Sleep to pass time and heal.', cost: { foil: 4, polymer: 3 } },

  research: { kind: 'rack', g: 'Work', n: 'Research bench', d: 'Study materials, decode samples, and run research projects.', cost: { scrap: 4, wire: 3, polymer: 2 }, load: .3 },
  furnace:  { kind: 'rack', g: 'Work', n: 'Induction furnace', d: 'Smelts scrap and ore. It makes a lot of heat.', cost: { scrap: 7, wire: 5, foil: 3 }, load: 2.4 },
  locker:   { kind: 'rack', g: 'Work', n: 'Locker', d: 'Stores items. You keep them if you die.', cost: { scrap: 4, polymer: 2 } },
  net:      { kind: 'ext', g: 'Work', n: 'Capture net', d: 'Catches debris that drifts into it. Face it into the stream.', cost: { polymer: 6, wire: 4, scrap: 4 }, reach: 1 },

  nav:      { kind: 'rack', g: 'Orbit', n: 'Navigation console', d: 'Shows contacts. Fly to one, or raise your orbit.', cost: { chip: 2, wire: 4, alloy: 2 }, need: ['chip', 'alloy'], load: .3 },
  thruster: { kind: 'ext', g: 'Orbit', n: 'Thruster', d: 'Pushes the station. More thrusters waste less propellant.', cost: { steel: 3, titanium: 2, chip: 1 }, need: ['steel', 'titanium', 'chip'], reach: 1 },
  dish:     { kind: 'ext', g: 'Orbit', n: 'Radar dish', d: 'Finds more contacts and gives an earlier debris warning.', cost: { alloy: 3, chip: 1, wire: 4 }, need: ['chip', 'alloy'], reach: 1, load: .3 },
  laser:    { kind: 'ext', g: 'Orbit', n: 'Laser broom', d: 'Burns debris off course before it hits.', cost: { titanium: 3, lithium: 3, chip: 3, glass: 2 }, need: ['titanium', 'lithium', 'chip', 'glass'], reach: 1, load: .4 },

  tether:   { kind: 'ext', g: 'Power', n: 'Tether', d: 'A long wire that cuts the magnetic field. It makes power and lowers the orbit, or it uses power and raises the orbit.', cost: { wire: 14, alloy: 4, chip: 1 }, proj: 'tether', reach: 2 },
  suppress: { kind: 'rack', g: 'Safety', n: 'Fire suppression', d: 'Floods its module with nitrogen when a fire starts there. It protects the modules beside it too.', cost: { alloy: 3, wire: 3, n2: 2 }, proj: 'suppress', load: .1 },
  shelter:  { kind: 'rack', g: 'Safety', n: 'Storm shelter', d: 'Water-filled walls. In a solar storm you are safe in the module it is in.', cost: { polymer: 6, steel: 3, alloy: 2 }, proj: 'dosimetry' },

  telescope:{ kind: 'ext', g: 'Science', n: 'Telescope', d: 'Collects research data, most of it on the dark side. Look through it to take a star sighting.', cost: { glass: 4, chip: 1, alloy: 3 }, proj: 'optics', reach: 1, load: .3 },

  router:   { kind: 'rack', g: 'Automation', n: 'Cargo router', d: 'Moves items through the ducts: from nets and drones to lockers, and from lockers to machines.', cost: { chip: 1, wire: 5, alloy: 3 }, proj: 'logistics', load: .3 },
  drone:    { kind: 'ext', g: 'Automation', n: 'Drone dock', d: 'A drone that catches debris and brings it back.', cost: { chip: 2, lithium: 1, alloy: 3, wire: 3 }, proj: 'drones', reach: 1, load: .4 },
  fixer:    { kind: 'ext', g: 'Automation', n: 'Repair drone dock', d: 'A drone that repairs outside equipment and seals punctures. It uses hull patches from a locker.', cost: { chip: 3, titanium: 2, lithium: 2, wire: 3 }, proj: 'repair', reach: 1, load: .4 },
  arm:      { kind: 'rack', g: 'Automation', n: 'Garden arm', d: 'Harvests and replants every hydroponic rack in its module. The food goes to a locker.', cost: { alloy: 4, chip: 1, wire: 3 }, proj: 'agronomy', load: .2 },
  propel:   { kind: 'rack', g: 'Automation', n: 'Propellant plant', d: 'Splits ice into hydrogen and oxygen propellant.', cost: { steel: 3, wire: 4, titanium: 1 }, proj: 'cryo', load: 1.1 },

  bigtank:  { kind: 'ext', g: 'Departure', n: 'Cryogenic tank', d: 'Holds 160 kg more propellant.', cost: { composite: 3, alloy: 3, foil: 6 }, proj: 'cryo', reach: 2 },
  guidance: { kind: 'rack', g: 'Departure', n: 'Guidance computer', d: 'Plans the escape and flies it. It needs three star sightings.', cost: { chip: 5, lithium: 2, glass: 2, super: 2 }, proj: 'trajectory', load: .5 },
  engine:   { kind: 'ext', g: 'Departure', n: 'Nuclear engine', d: 'Heats hydrogen in a reactor. Mount it on the back of the station, facing away from the direction of flight.', cost: { super: 8, composite: 6, chip: 3, fuelrod: 3 }, proj: 'nuclear', reach: 3 },
};
export const GROUPS = ['Structure', 'Rooms', 'Power', 'Water and air', 'Heat', 'Food', 'Living space', 'Work', 'Science', 'Safety', 'Automation', 'Orbit', 'Departure'];

// Research. Materials you study open the first designs. Projects cost data, some material, and time at a powered bench.
// data: what it costs. t: seconds of bench work. needs: finished projects. study: studied materials. x, y: place in the research chart.
// A design with proj: 'id' in BUILDS, CRAFTS, or PROC opens when that project is finished. mod: changes to station.mod.
export const PROJECTS = {
  heatpipe:   { n: 'Heat pipes', d: 'Radiators shed 35% more heat.', data: 20, cost: { alloy: 2 }, t: 45, study: ['alloy'], mod: { rad: 1.35 }, x: 0, y: 0 },
  cells:      { n: 'Cell balancing', d: 'Batteries hold 40% more.', data: 20, cost: { lithium: 1 }, t: 45, study: ['lithium'], mod: { bat: 1.4 }, x: 0, y: 1 },
  light:      { n: 'Grow lights', d: 'Crops grow 40% faster. Opens the greenhouse.', data: 25, cost: { glass: 1 }, t: 45, study: ['glass'], mod: { crop: 1.4 }, x: 0, y: 2 },
  logistics:  { n: 'Duct logistics', d: 'Opens the cargo router.', data: 25, cost: { chip: 1 }, t: 60, study: ['chip'], x: 0, y: 3 },
  optics:     { n: 'Optics', d: 'Opens the telescope and the observation dome.', data: 20, cost: { glass: 1 }, t: 60, study: ['glass', 'chip'], x: 0, y: 4 },
  suppress:   { n: 'Fire suppression', d: 'Opens automatic fire suppression.', data: 25, cost: { alloy: 1 }, t: 45, study: ['alloy', 'chip'], x: 2, y: 2 },
  tether:     { n: 'Electrodynamic tether', d: 'Opens the tether.', data: 60, cost: { wire: 6 }, t: 75, study: ['steel'], needs: ['cells'], x: 1, y: 1 },
  agronomy:   { n: 'Garden robotics', d: 'Opens the garden arm.', data: 50, cost: { alloy: 2 }, t: 75, needs: ['light', 'logistics'], x: 1, y: 2 },
  drones:     { n: 'Drones', d: 'Opens the drone dock.', data: 60, cost: { chip: 1, lithium: 1 }, t: 90, needs: ['logistics'], x: 1, y: 3 },
  dosimetry:  { n: 'Storm forecast', d: 'Warns of solar storms two minutes earlier. Opens the storm shelter.', data: 45, cost: { glass: 1 }, t: 60, needs: ['optics'], x: 1, y: 4 },
  composite:  { n: 'Composites', d: 'Opens composite panels in the furnace.', data: 40, cost: { polymer: 4, glass: 1 }, t: 60, study: ['glass'], needs: ['heatpipe'], x: 1, y: 0 },
  super:      { n: 'Superalloy', d: 'Opens superalloy in the furnace.', data: 50, cost: { titanium: 1, steel: 1 }, t: 75, study: ['titanium', 'steel'], needs: ['heatpipe'], x: 2, y: 1 },
  cryo:       { n: 'Cryogenics', d: 'Opens the propellant plant and the cryogenic tank.', data: 60, cost: { steel: 2 }, t: 90, study: ['steel', 'titanium'], needs: ['composite'], x: 2, y: 0 },
  repair:     { n: 'Repair drones', d: 'Opens the repair drone dock.', data: 90, cost: { chip: 1, titanium: 1 }, t: 100, needs: ['drones'], x: 2, y: 3 },
  survey:     { n: 'Deep survey', d: 'Finds the nuclear tug that was lost here. It appears in the navigation console.', data: 80, cost: { chip: 1 }, t: 90, needs: ['optics'], x: 2, y: 4 },
  keeping:    { n: 'Station keeping', d: 'The navigation console can hold your altitude by itself.', data: 70, cost: { chip: 1 }, t: 75, needs: ['cryo'], x: 3, y: 0 },
  nuclear:    { n: 'Nuclear thermal rocket', d: 'Opens the engine that can leave.', data: 150, cost: { fuelrod: 1, super: 1 }, t: 150, needs: ['super', 'composite', 'survey'], x: 3, y: 1 },
  trajectory: { n: 'Escape trajectory', d: 'Opens the guidance computer.', data: 120, cost: { chip: 1 }, t: 120, needs: ['survey', 'dosimetry'], x: 3, y: 4 },
};
// Work at the research bench and the telescope. Times are in seconds, rates are in data per minute.
// first: data for the first study of a material. extra: what each bench after the first adds to a project. more: what each telescope after the first adds. low: a telescope that faces the planet. hold: seconds to record a star.
export const LAB = { t: { recorder: 20, core: 8 }, study: 4, first: 10, extra: .6, dark: 6, sun: 2, more: .5, low: .3, sight: 15, hold: 2.5 };
// The escape. Three burns at perigee, where the station is fastest and each kilogram of propellant adds the most energy.
export const DEPART = { burns: 3, kg: 120, sec: 48, alt: 600, water: 50, meals: 10, sights: 3, push: .9, heat: 6, dose: .9 }; // push: m/s2 toward the back. heat: kW into the cabin. dose: radiation at the tug, per second
// The planets in real units: gravity mu in km3/s2, radius R in km, apo: the first apogee of the escape, in planet radii. kg: propellant for one burn. th: place of the burns on the orbit, in radians; at Mars the Sun rises in the middle of each burn. water, meals: what the trip needs.
// The giant has the density of Saturn and 0.4 of its radius. Its first apogee lies in the gap of its rings, and so the station crosses them there without a hit.
// The ice moon goes around that giant just outside the rings. orbit: its distance in radii of the giant. low: the perigee at the giant, inside the rings. tilt: angle between the way down and the rings, in degrees.
export const BODY = {
  earth: { mu: 398600.4418, R: 6371, apo: 2.1 }, giant: { mu: 2.4e6, R: 24000, apo: 2.02 }, mars: { mu: 42828, R: 3389.5, apo: 2.3, kg: 80, th: 4.31 },
  ice: { mu: 1650, R: 1350, parent: 'giant', orbit: 2.8, low: 1.15, tilt: 8, water: 55, meals: 14 },
};
// Difficulty: how often things go wrong, and how fast supplies run down.
export const MODES = {
  calm:   { n: 'Calm', d: 'Few accidents. Time to build.', ev: .5, use: .75 },
  normal: { n: 'Standard', d: 'Things break. You have time to fix them.', ev: 1, use: 1 },
  harsh:  { n: 'Harsh', d: 'More debris, more storms, and less time.', ev: 1.6, use: 1.25 },
};

// Hazards. Times in seconds, rates per minute of play unless noted. G.M.ev scales how often they happen.
export const HAZ = {
  // after: play time before the first fire. gap: shortest time between fires. mean: average extra wait with a busy station. quiet: time after another warning.
  // grow, hurt: seconds to full size, and to destroy the machine. o2, co2: kPa for one module. heat: kW. min: cabin oxygen that a flame needs, kPa.
  fire: { after: 1200, gap: 720, mean: 640, quiet: 180, grow: 60, hurt: 45, o2: 4.4, co2: 2.2, heat: 5, spread: 14, most: 4, hold: 1.2, min: 12, far: 40 },
  suppress: { at: .15, out: 2.5, refill: 90, n2: 5 },
  // out, in: seconds to a dose of 100. water: share of the dose beside a processor when the tank holds the liters. decay: seconds from 100 to 0.
  storm: { first: 2100, every: [1320, 2040], warn: 90, early: 210, len: 100, out: 55, in: 160, water: .25, liters: 15, sick: 60, decay: 480, sun: .25, drag: 1.5 },
  // gen, use: kW. down, up: km per minute. top, low: altitudes where it stops. second: share of each extra tether.
  tether: { gen: 2.6, use: 2.4, down: .35, up: .8, top: 620, low: 320, second: .5 },
};
// Automation. cap: items a locker takes from the ducts. step: seconds for one item in a duct. water, seat: ice kept in a processor and a plant. spare: ice kept back for drinking water.
// drone and fixer: v is top speed in m/s, a is thrust in m/s², range is how far they fly, rest is the shortest time between two launches in seconds, max is what a dock holds.
// fixer: heal is condition per second, seal is seconds for one puncture. keep: low is how far the station falls in km before a burn, kg is one burn.
export const AUTO = {
  cap: 240, step: .9, water: 3, seat: 4, spare: 4, stockMax: 200,
  drone: { v: 7, a: 3, range: 42, rest: 14, max: 24 }, fixer: { v: 5.5, a: 2.6, range: 60, rest: 2, heal: .12, seal: 5 },
  propel: { max: 12, t: 6, kg: 6 }, keep: { min: 400, max: 620, step: 20, low: 6, kg: 10, clear: 14 },
};

export const PROC = {
  furnace: [
    { in: { scrap: 2 }, out: { alloy: 1 }, t: 14 },
    { in: { iron: 2 }, out: { steel: 1 }, t: 18 },
    { in: { silica: 2 }, out: { glass: 1 }, t: 18 },
    { in: { polymer: 2, glass: 1 }, out: { composite: 1 }, t: 24, proj: 'composite' },
    { in: { titanium: 1, steel: 1 }, out: { super: 1 }, t: 26, proj: 'super' },
    { in: { tile: 2, polymer: 1 }, out: { composite: 1 }, t: 16, proj: 'composite' }, // new rows go at the end: a furnace saves the number of its row
  ],
  galley: [
    { in: { potato: 2 }, out: { meal: 1 }, t: 14, liters: .3 },
    { in: { potato: 1, lettuce: 1 }, out: { meal: 1 }, t: 14, liters: .2 },
  ],
};
export const CROPS = {
  seedp: { n: 'Potatoes', t: 300, out: { potato: 4 }, seed: 1 },
  seedl: { n: 'Lettuce', t: 190, out: { lettuce: 3 }, seed: 1 },
};
// Items worth taking apart at the research bench.
export const STUDY = ['alloy', 'glass', 'steel', 'lithium', 'chip', 'titanium'];

export const DRIFT = [ // weight, item, count
  [30, 'scrap', 1], [24, 'polymer', 1], [17, 'foil', 1], [15, 'wire', 1], [15, 'ice', 1], [9, 'can', 1],
];
export const CAN_LOOT = [
  [5, { ration: 2 }], [4, { seedp: 2 }], [4, { seedl: 2 }], [3, { n2: 1, patch: 1 }], [4, { scrap: 3, wire: 2 }],
  [3, { lithium: 1 }], [2, { chip: 1 }], [4, { polymer: 3, foil: 2 }], [2, { pouch: 2 }],
];
export const CRATE_LOOT = [
  [5, { lithium: 2 }], [5, { chip: 2 }], [4, { ration: 3, seedp: 1 }], [3, { titanium: 2, chip: 1 }],
  [6, { recorder: 1 }], [3, { recorder: 1, chip: 1 }], [3, { alloy: 3 }], [2, { n2: 2, patch: 2 }], [2, { seedl: 2, lithium: 1 }],
];
export const SITES = {
  module: { n: 'Dead module', d: 'Crates, titanium, avionics', r: 5 },
  sat: { n: 'Relay satellite', d: 'Lithium, avionics, wire', r: 4 },
  rock: { n: 'Boulder', d: 'Nickel-iron, silicates, ice, drill cores', r: 7 },
  // from: how many places have come past before this kind can appear. The first line of a contact comes from places.js.
  ice: { n: 'Ring fragment', d: 'Much ice and drill cores. Sunlight makes vapor jets, so work on the dark side', r: 10, from: 3 },
  stage: { n: 'Burst rocket stage', d: 'It is full of ice. Sunlight makes vapor jets, so work on the dark side', r: 7, from: 3 },
  plane: { n: 'Cargo spaceplane', d: 'Cargo pallets and heat tiles. Open its bay with the hand crank', r: 8, from: 4 },
  spin: { n: 'Spinning satellite', d: 'Reaction wheels, lithium, avionics. Stop its spin before you touch it', r: 7, from: 5 },
  depot: { n: 'Propellant depot', d: 'Propellant for your tanks. Vent the pressure, then connect the hose', r: 7, from: 7 },
  derelict: { n: 'Derelict station', d: 'Dark rooms behind a jammed hatch. Bring the cutter and a lithium cell', r: 16, from: 7 },
  radar: { n: 'Radar satellite', d: 'Thermoelectric modules and avionics. Its reactor is radioactive', r: 8, from: 10 },
  tug: { n: 'Nuclear tug', d: 'Four fuel elements, titanium, avionics', r: 9, once: 1 },
};

// The places in places.js. Times are in seconds, speeds in m/s, turns in rad/s, pressure in bar.
export const PLACES = {
  data: { place: 5, item: 1, sight: 4, rare: 10 }, stay: 9, rare: .5, rareOld: .3,
  spin: { w: [.8, 1.5], brake: .105, pull: 2.4, jet: .17, gas: .022, still: .03, hurt: 5 },
  ice: { every: [9, 15], warn: 1.7, blow: 3.2, push: 12, reach: 9 },
  radar: { dose: 1.7, far: 5.6, shut: .3, bead: 2.6, hurt: 5 },
  plane: { turn: .8, turns: 8, pass: .6, spring: 1.7, hit: 16 },
  depot: { p: [5, 8], safe: 1.5, vent: 1.1, boil: .02, push: 13, flow: 6, hose: 62, kg: [90, 230], hurt: 18 },
  derelict: { cells: [5, 8], arc: 2.6, hurt: 14, reach: 1.15 },
  smelt: 1.5, lining: 1.2, recover: .8, rtg: 1.45,
};
export const PALLET_LOOT = [
  [5, { alloy: 6, steel: 4 }], [4, { meal: 4, seedp: 3, seedl: 3, pouch: 3 }], [4, { composite: 3, glass: 3 }], [3, { chip: 3, lithium: 3 }], [3, { n2: 3, patch: 4, firex: 2 }], [2, { titanium: 4, super: 1 }], [3, { polymer: 10, foil: 8, wire: 8 }],
];
export const STORE_LOOT = [
  [4, { chip: 4, lithium: 2 }], [4, { super: 2, titanium: 2 }], [4, { composite: 3, glass: 2 }], [4, { recorder: 3 }], [3, { meal: 5, pouch: 3 }], [3, { wheel: 1, chip: 2 }], [2, { thermo: 1, steel: 4 }], [3, { n2: 3, patch: 4, firex: 2 }],
];

export const GOALS = [
  { id: 'catch', t: 'Catch 3 pieces of debris', h: 'Aim the grapple at debris. {doFire} to fire, then hold to reel in. Go out through the airlock first.', n: 3 },
  { id: 'module', t: 'Build a module', h: 'Select the constructor ({tool2}). Press {build} to choose Module, then aim at any wall.' , n: 1 },
  { id: 'water', t: 'Build a water processor', h: 'Mount it on a clear wall inside. Press {turn} to turn it.', n: 1 },
  { id: 'melt', t: 'Load ice into the processor', h: 'Look at the processor and press {use2}. Press {use} to drink.', n: 1 },
  { id: 'o2gen', t: 'Build an oxygen generator', h: 'It turns water into air. Without it, the cabin air runs out.', n: 1 },
  { id: 'radiator', t: 'Mount a radiator outside', h: 'Equipment makes heat, and vacuum does not carry it away. Mount it on a truss or a hull.', n: 1 },
  { id: 'hydro', t: 'Grow food', h: 'Build a hydroponic rack. Seeds are in the canisters that drift past.', n: 1 },
  { id: 'net', t: 'Mount a capture net', h: 'Put it on the front of the station, where the stream comes from.', n: 1 },
  { id: 'research', t: 'Study an item', h: 'Build a research bench and a furnace. Study an aluminum ingot first.', n: 1 },
  { id: 'cutter', t: 'Cut material from a wreck', h: 'Craft a plasma cutter. Wrecks drift past the station from time to time.', n: 1 },
  { id: 'nav', t: 'Fly to a contact', h: 'Study avionics boards, then build a navigation console. Pack ice into propellant.', n: 1 },
  { id: 'data', t: 'Collect research data', h: 'Cut drill cores from boulders and take flight recorders from wrecks. Decode them at the research bench.', n: 1 },
  { id: 'project', t: 'Finish a research project', h: 'Open the research page at the bench. Projects need data, material, and power.', n: 1 },
  { id: 'telescope', t: 'Mount a telescope', h: 'Finish the Optics project. The telescope collects data by itself.', n: 1 },
  { id: 'router', t: 'Automate the cargo', h: 'Finish Duct logistics and build a cargo router. Give it a locker, and set what it keeps in stock.', n: 1 },
  { id: 'high', t: 'Raise the orbit to 600 km', h: 'Above 600 km the air is too thin to pull the station down.', n: 1 },
  { id: 'tug', t: 'Find the nuclear tug', h: 'Finish the Deep survey project, then fly there. Cut the fuel elements out of its reactor.', n: 1 },
  { id: 'engine', t: 'Mount the nuclear engine', h: 'Put it on the back of the station. It pushes against the direction of flight.', n: 1 },
  { id: 'guidance', t: 'Build the guidance computer', h: 'Then take three star sightings through the telescope, on the dark side.', n: 1 },
  { id: 'depart', t: 'Leave', h: 'The guidance computer lists what is still missing. Burn three times at perigee.', n: 1 },
];
export const count = (o, k) => o[k] || 0;
export const pick = (table, r = Math.random()) => {
  let s = 0; for (const t of table) s += t[0]; r *= s;
  for (const t of table) if ((r -= t[0]) <= 0) return t; return table[0];
};

// Dust storms at Mars. first, every: seconds of play. warn: time before the high air swells. grow, len, fade: how it goes. drag: how much more the air pulls.
export const DUST = { first: [900, 1200], every: [1500, 2300], warn: 120, grow: 80, len: 300, fade: 140, drag: 3 };
// The four orbits. All rules and pictures read these, so no other file needs to know which world it is.
// n, the: its name, and its name in a sentence. common, rare, hard: for the page where you choose. level: how hard, 1 to 4.
// sun: sunlight for power and heat. light: brightness of the Sun in the view. cold: heat lost through the hull. drag, air: loss of altitude at 420 km, and the height in km over which it falls to a third. pull: the name of that loss.
// drift: share of each kind of debris, times its weight in DRIFT, and own: kinds that only drift here. sites: how often each kind of wreck comes. rock: what a boulder holds.
// storm: solar storms. ev: how often, dose, drag. aurora: colors, or 0. tether: gen, down, up as shares, or no: why it can not work.
// start: equipment that a new station has more. fall: what ends the game below 250 km. high: the help text for the goal at 600 km.
// sky: sun: its direction among the stars. alt: drawn altitude in planet radii. spin, at: turns of the planet in one orbit, and its angle at the start. ph: place on the orbit at the start. warm: green and blue that sunlight loses at the horizon. glow: light from the planet. cam: extra height of the camera behind the title.
export const WORLDS = {
  giant: { n: 'Ringed giant', the: 'the giant', d: 'Low orbit under the rings. Ring ice falls past the station.', common: 'Ice', rare: 'Nothing', hard: 'The cold is a little stronger. A good first station.', level: 1,
    sun: 1, light: 1, cold: 1.15, drag: .85, air: 75, pull: 'Drag', drift: { ice: 1.9, scrap: .8 }, own: [], sites: { module: 4, sat: 3, rock: 4 }, storm: { ev: 1, dose: 1, drag: 1 }, aurora: 'giant', tether: { gen: 1.2, down: 1.2, up: 1.2 }, start: [],
    fall: 'The station fell into the atmosphere', sky: { sun: [1, .36, .18], alt: .105, spin: .064, at: 1.9, ph: -1.12, warm: [.45, .78], glow: 1 } },
  earth: { n: 'Earth', the: 'Earth', d: 'A belt of broken satellites above the clouds.', common: 'Metal', rare: 'Ice', hard: 'The air pulls the station down faster.', level: 2,
    sun: 1, light: 1, cold: 1, drag: 1.25, air: 75, pull: 'Drag', drift: { ice: .8, scrap: 1.23 }, own: [], sites: { module: 4, sat: 3, rock: 4 }, storm: { ev: 1, dose: 1, drag: 1 }, aurora: 'earth', tether: { gen: 1, down: 1, up: 1 }, start: [],
    fall: 'The station fell into the atmosphere', sky: { sun: [1, .36, .18], alt: .105, spin: .064, at: 1.9, ph: -1.12, warm: [.45, .78], glow: 1 } },
  mars: { n: 'Mars', the: 'Mars', d: 'Old orbiters and heat shields above red deserts.', common: 'Metal, heat shields', rare: 'Ice, sunlight', hard: 'Solar wings give 43% of their power. Dust storms warm the air below, and then it pulls three times harder.', level: 3,
    sun: .43, light: .80, cold: 1.2, drag: .68, air: 72, pull: 'Drag', drift: { ice: .72, scrap: 1.2, wire: 1.1, can: .9 }, own: [[9, 'shell'], [4, 'probe']], sites: { module: 3, sat: 5, rock: 3 }, storm: { ev: 1, dose: 1.25, drag: 1 }, aurora: 0, tether: { no: 'Mars has no magnetic field for it' }, start: [['solar', 0, 0, 2, 1], ['battery', 0, 0, 0, 4, 2]],
    stone: 0x8f6f5c, rock: ['iron', 'iron', 'iron', 'iron', 'iron', 'silica', 'silica', 'silica', 'ice', 'ice', 'ice', 'core', 'core', 'core'],
    hello: ['Sunlight is weak at Mars', 'Two solar wings here give less than one wing at Earth. Build more wings and batteries before large machines.'],
    fall: 'The station fell into the air of Mars', high: 'Above 600 km even a dust storm can not pull the station down.', sky: { sun: [1, .30, .24], alt: .135, spin: .0805, at: 1.35, ph: -1.0, warm: [.30, .42], glow: .8, phobos: 1 } },
  ice: { n: 'Ice moon', the: 'the ice moon', d: 'A small white moon beside the giant. Its geysers reach higher than the station.', common: 'Ice', rare: 'Metal, sunlight, heat', hard: 'Solar wings give 28% of their power, and the hull loses heat fast. The giant hides the Sun for six minutes in each round. The way out is long.', level: 4,
    sun: .28, light: .66, cold: 2.1, drag: .55, air: 150, pull: 'Pull of the giant', drift: { ice: 2.6, scrap: .62, wire: .85, foil: .9, can: 1.15 }, own: [[7, 'berg']], sites: { module: 4, sat: 3, rock: 4 }, storm: { ev: .6, dose: .7, drag: 0 }, aurora: 0, tether: { gen: .85, down: .3, up: .6 }, start: [['rtg', 0, 0, 2, 3]],
    stone: 0xdfe8ee, rock: ['iron', 'iron', 'iron', 'silica', 'silica', 'ice', 'ice', 'ice', 'ice', 'ice', 'ice', 'core', 'core', 'core'],
    hello: ['Heat is scarce here', 'The hull loses heat fast. Build a heater early, and mount the isotope generators on module walls, where they warm the cabin.'],
    fall: 'The orbit failed and the station fell to the ice', high: 'At 600 km the pulls of the giant cancel in each round. The orbit holds itself.', month: 3183, eclipse: 1500, sky: { sun: [.60, .07, -.79], alt: .33, cam: 5, spin: .1885, at: 0, ph: -1.12, warm: [0, 0], glow: 1.25 } },
};
for (const k in WORLDS) { WORLDS[k].ice = WORLDS[k].drift.ice; WORLDS[k].giant = k === 'giant' ? 1 : 0; } // short names
