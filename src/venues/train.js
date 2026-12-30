import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, flat, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 11: The Night Train, the twenty-third of December: the last train
 * home before Christmas, and tomorrow's show is at the other end of the
 * line. Over the footbridge and down onto the platform, ice on it, the
 * engine letting off steam across it on the beat, everyone going home with
 * everything they own (a snow globe in left luggage, behind the shutter);
 * along the train, through the coaches, the dining car with its tables
 * laid, a sleeping compartment with a globe in it behind the door; the
 * baggage car, the parcels sliding off the racks on the beat, the guard's
 * van off it with a backstage pass and the barred door to the front; up
 * through the hatch onto the roof, under the overhead wires, live; across
 * the viaduct on a car of its own; and off at the station at home, the
 * last globe in the ticket office behind the glass. O Come, O Come,
 * Emmanuel, in E minor, the train's rhythm under it.
 */

/** The train at night: a carriage lamp's amber, the livery's green, a signal red, the moon on the snow. */
const LINE = ['#ffc870', '#1f7a4a', '#ff2a2a', '#c8d8ff'];

export const TRAIN = {
  name: 'The Night Train', act: 11, tempo: 144,
  intro: 'The twenty-third of December. The last train home before Christmas. Tomorrow\'s show is at the other end of the line.',
  palette: {
    tiles: ['#9a9a9e', '#8a8a8e', '#1f7a4a', '#7a7a7e'],
    walls: ['#2a5a3e', '#244e36', '#8a1a1a', '#3a6a4e'],
    ambient: [0.96, 0.96, 1.02], lamp: '#ffd8a0', trap: '#1a1a20', lift: '#1f7a4a', exit: '#ffd23a', ice: '#d8ecf8', zap: '#c8e8ff', zapHue: 0.6, vary: 0.05,
  },
  look: {
    country: 'December 23', poster: '#1f5a3a', grade: 'eve', weather: 'snow', voice: 'frozen', theme: 'emmanuel',
    floor: 'concrete', wall: 'block', lamp: 'bulb', crusher: 'present', lift: 'bullet', pyro: 'steam', gate: 'bars',
    hemi: ['#c8d0e8', '#2a2a34', 1.0], key: '#e8eeff', keyK: 1.05, lantern: '#ffe0b0',
    skyColors: ['#02030a', '#060a1a', '#0e1630', '#1a2444', '#2a3458'], stars: true, skyline: '#0a0c14', horizon: 'peaks',
    reflect: LINE, ceiling: '#1a1e24',
    rig: { colors: LINE.slice(0, 2), program: 'static', every: 4 },
  },
};

export function train() {
  const g = new Venue({ ...TRAIN, cols: 150, rows: 140 });
  const sign = (p, along, text, color = LINE[0], size = 0.5, height = 1.6) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const PLATFORM = { floor: 'concrete', wall: 'block' };
  const COACH = { floor: 'carpet', wall: 'wallpaper' };
  const GANGWAY = { floor: 'plate', wall: 'corrugated' };

  // The footbridge over the tracks, the snow on its roof, the train waiting below.
  g.room(2, 4, 5, 5, 60, { lamps: 3, floor: 'plate', wall: 'fence' });
  g.start = { x: 4, z: 6 };
  const d = digger(g, { x: 7, z: 6, h: 60, heading: '+x' });
  const bridge = d.hall(6, { floor: 'plate', wall: 'fence' });
  g.pick(...bridge.tile(1, 0), 5).pick(...bridge.tile(3, 0), 5).pick(...bridge.tile(5, 0), 5);
  // Down the steps to the platform.
  const steps = d.stairs(6, 3, { floor: 'concrete', wall: 'block' });
  g.pick(...steps.tile(3, 0), 10);
  d.hall(2, PLATFORM);
  d.turn('+z', PLATFORM);
  d.hall(2, PLATFORM);

  // The platform: ice on it, the engine's steam going across it on the beat, everyone going home with everything they own.
  const platform = d.hall(20, { width: 7, ...PLATFORM });
  g.ice(...platform.rect(3, 4, platform.lo + 1, 5));
  g.pyro(...across(platform, 10, { beats: 4 }));
  g.pyro(...across(platform, 15, { beats: 4, offset: 0.5 }));
  for (const k of [2, 8, 13, 18]) g.pillar(...backTile(platform, k), 0.8, { prop: 'bench' });
  g.pillar(...backTile(platform, 6), 1.5, { prop: 'vending' });
  g.foe('tourist', ...platform.tile(8, 1), { range: 4 }).foe('shopper', ...platform.tile(13, -1), { range: 4 }).foe('skier', ...platform.tile(18, 1), { range: 3 });
  g.foe('crow', ...platform.tile(12, 0), { path: [platform.tile(4, 2), platform.tile(19, 2)] });
  g.pick(...platform.tile(2, 0), 10).pick(...platform.tile(7, -2), 5).pick(...platform.tile(12, 2), 5).pick(...platform.tile(17, -2), 10);
  g.present(...platform.tile(19, -2), 50);
  for (const k of [3, 11, 19]) g.light('streetlamp', ...wallTile(platform, k), { height: 2.4 });
  sign(platform, 9, 'PLATFORM 9', LINE[0], 0.45, 1.8);
  // Left luggage, behind its shutter: the first snow globe.
  const luggage = branch(d, platform, 5, 'front', 4);
  const shutter = luggage.hall(5, PLATFORM);
  flat(g, shutter, 3, { look: 'wood' });
  const lockers = luggage.room(5, 5, { floor: 'concrete', wall: 'block' });
  g.globe(...lockers.tile(3, 0));
  g.block(...lockers.rect(1, 1, -2, 2), 1.2, { prop: 'lockers' });
  d.hall(2, PLATFORM);
  d.turn('+x', GANGWAY);

  // Aboard: the first coach, the seats down both sides, the aisle between them.
  const coach = d.hall(12, { width: 5, ...COACH });
  for (const k of [1, 4, 7, 10]) {
    g.pillar(...coach.tile(k, -2), 0.8, { prop: 'seat' });
    g.pillar(...coach.tile(k, 2), 0.8, { prop: 'seat' });
  }
  g.foe('oldwoman', ...coach.tile(6, 0), { range: 3 }).foe('boy', ...coach.tile(10, 0), { range: 3 });
  g.pick(...coach.tile(2, 0), 5).pick(...coach.tile(5, 0), 5).pick(...coach.tile(8, 0), 5).pick(...coach.tile(11, 0), 10);
  d.hall(2, GANGWAY);

  // The dining car: the tables laid, a Santa off duty, a girl who wants to know if he's real.
  const diner = d.room(15, 9, { floor: 'carpet', wall: 'damask' });
  for (const [a, b] of [[2, -3], [2, 3], [6, -3], [6, 3], [10, -3], [10, 3]]) g.pillar(...diner.tile(a, b), 0.8, { prop: 'table' });
  g.foe('santa', ...diner.tile(8, 0), { range: 5 }).foe('girl', ...diner.tile(12, 1), { range: 4 });
  g.pick(...diner.tile(4, 0), 10).pick(...diner.tile(9, -2), 10).pick(...diner.tile(13, 0), 10);
  g.tape(...diner.tile(14, 3));
  for (const k of [4, 11]) g.light('chandelier', ...diner.tile(k, 0), { height: 2.8, radius: 2.5 });
  wash(g, diner, [LINE[0], LINE[2]], { cans: 2, program: 'static' });
  // A sleeping compartment, its door shut: the second snow globe.
  const sleeper = branch(d, diner, 11, 'back', 5);
  const door = sleeper.hall(4, COACH);
  flat(g, door, 2, { look: 'wood' });
  const berth = sleeper.room(5, 5, COACH);
  g.globe(...berth.tile(3, 0));
  g.pillar(...berth.tile(1, 1), 1.0, { prop: 'presents' });
  d.hall(2, GANGWAY);

  // The baggage car: the parcels sliding off the racks on the beat, a St Bernard travelling as luggage.
  const baggage = d.hall(16, { width: 5, floor: 'planks', wall: 'corrugated' });
  g.drop(...across(baggage, 4, { beats: 4 }));
  g.drop(...across(baggage, 9, { beats: 4, offset: 0.5 }));
  for (const k of [2, 7, 12]) g.pillar(...backTile(baggage, k), 1.0, { prop: 'crate' });
  g.foe('stbernard', ...baggage.tile(11, 0), { range: 3 }).foe('mailcarrier', ...baggage.tile(14, 1), { range: 3 });
  g.pick(...baggage.tile(2, 0), 5).pick(...baggage.tile(6, 1), 10).pick(...baggage.tile(11, -1), 10);
  g.lighter(...baggage.tile(15, -2));
  // The guard's van, off the side: the backstage pass, on the guard's desk.
  const guard = branch(d, baggage, 13, 'front', 3);
  guard.hall(3, { floor: 'planks', wall: 'corrugated' });
  const van = guard.room(7, 7, { floor: 'planks', wall: 'corrugated' });
  g.pass(...van.tile(4, 0));
  g.block(...van.rect(5, 1, 2, 2), 0.8, { prop: 'desk' });
  g.foe('security', ...van.tile(2, -2), { range: 3 });
  g.tape(...van.tile(6, -2));
  const front = d.hall(4, GANGWAY);
  barred(g, front, 2);
  d.turn('+z', GANGWAY);

  // Up through the hatch onto the roof: the overhead wires down along both edges, and live.
  const roof = d.hall(16, { width: 5, floor: 'plate', wall: 'corrugated' });
  g.zap(...roof.rect(2, 12, roof.lo, 1), d.h);
  g.zap(...roof.rect(2, 12, roof.lo + 4, 1), d.h);
  g.foe('drone', ...roof.tile(8, 0), { path: [roof.tile(3, 0), roof.tile(13, 0)] });
  g.pick(...roof.tile(3, 0), 5).pick(...roof.tile(6, 0), 5).pick(...roof.tile(9, 0), 5).pick(...roof.tile(12, 0), 5).pick(...roof.tile(15, 0), 10);
  g.light('par', ...wallTile(roof, 8), { colors: [LINE[3], '#ffffff'], program: 'pulse', every: 4, glow: 0.8, reach: 8, height: 1.4 });
  d.hall(2, { floor: 'plate', wall: 'corrugated' });

  // Across the viaduct on a car of its own.
  d.ferry(14, { size: 3, period: 7 });
  d.hall(3, { floor: 'snow', wall: 'fence' });
  d.turn('+x', { floor: 'snow', wall: 'fence' });
  d.hall(2, { floor: 'cobble', wall: 'timber' });

  // The station at home: the tree, the families waiting, a wolf down from the woods, and the last globe in the ticket office behind the glass.
  const home = d.room(17, 13, { floor: 'cobble', wall: 'timber' });
  g.block(...home.rect(13, 2, home.back * 5 - (home.back > 0 ? 1 : 0), 2), 2.4, { prop: 'xmastree', sturdy: true, snow: true, lights: 'multi' });
  for (const k of [3, 8]) g.pillar(...backTile(home, k), 0.8, { prop: 'bench' });
  g.foe('motherstroller', ...home.tile(6, 2), { range: 6 }).foe('wolf', ...home.tile(11, -3), { range: 5 }).foe('toddlerboy', ...home.tile(14, 3), { range: 4 });
  g.pick(...home.tile(2, 0), 10).pick(...home.tile(8, -4), 10).pick(...home.tile(15, 0), 10);
  wash(g, home, [LINE[0], LINE[1]], { cans: 2, program: 'static' });
  sign(home, 5, 'WELCOME HOME', LINE[0], 0.45, 1.8);
  const ticket = branch(d, home, 5, 'front', 7);
  const glass = ticket.hall(5, { floor: 'cobble', wall: 'timber' });
  flat(g, glass, 3, { look: 'glass' });
  const office = ticket.room(5, 5, { floor: 'planks', wall: 'timber' });
  g.globe(...office.tile(3, 0));
  g.present(...office.tile(1, 1), 60);
  d.hall(3, { floor: 'cobble', wall: 'timber' });
  d.exit(3);
  return g;
}
