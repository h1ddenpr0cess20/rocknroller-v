import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, barred, branch, flat, frontHeading, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 10: The Christmas Parade, the twenty-second of December, and the
 * whole town out on the avenue for it. Down from the top of the hill, the
 * steps between the houses lit up for Christmas, the light strings down
 * over them and live; into the hall where the marching band is
 * rehearsing, a snow globe in the costume store behind the curtain; along
 * the parade route, the crowd surging out toward the edge of it, the
 * camera drones over it all; through the fireworks off the floats; into
 * the shed where the floats are built, the presents swinging down off the
 * hoists, the first-aid post off it (the backstage pass is in lost
 * property) and a globe across the pit on a plank; on a float over the gap
 * in the route; down the lift to the town square, and across it to the
 * bandstand, the last globe behind the grotto's painted backdrop.
 * O Come, All Ye Faithful, marched.
 */

/** The parade: float-bulb gold, a candy red, the elves' green, the searchlights' blue. */
const FLOATS = ['#ffd23a', '#ff2a3a', '#2adf6a', '#3ab0ff'];

export const PARADE = {
  name: 'The Christmas Parade', act: 10, tempo: 120,
  intro: 'The twenty-second of December. The whole town is out on the avenue for the parade. Rock is the last float. Rock is not on a float.',
  palette: {
    tiles: ['#c8c0b4', '#b8b0a4', '#ff2a3a', '#a8a094'],
    walls: ['#e8d8c0', '#d84a4a', '#2a9a4a', '#3a6ab8'],
    ambient: [1.04, 1.0, 0.98], lamp: '#ffe0a0', trap: '#2a2a2e', lift: '#c8102e', exit: '#ffd23a', zap: '#fff4a0', zapHue: 1.6, vary: 0.06,
  },
  look: {
    country: 'December 22', poster: '#1f8a3a', grade: 'tinsel', weather: 'snow', voice: 'merry', theme: 'faithful',
    floor: 'asphalt', wall: 'stucco', lamp: 'bulb', crusher: 'present', lift: 'float', pyro: 'fireworks', gate: 'velvet',
    hemi: ['#e0d8f0', '#3a2a30', 1.12], key: '#fff0e0', keyK: 1.1, lantern: '#ffe0c0',
    skyColors: ['#04061a', '#0a1030', '#1a2048', '#2e2e5e', '#4a3a6a'], stars: true, skyline: '#0a0c18', horizon: 'city',
    reflect: FLOATS, ceiling: '#1a1c30',
    rig: { colors: FLOATS, program: 'chase', every: 2 },
  },
};

export function parade() {
  const g = new Venue({ ...PARADE, cols: 140, rows: 140 });
  const sign = (p, along, text, color = FLOATS[0], size = 0.55, height = 1.6) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const STEPS = { floor: 'cobble', wall: 'clapboard' };
  const ROUTE = { floor: 'asphalt', wall: 'block' };

  // The top of the hill: the whole town lit up below.
  g.room(2, 4, 5, 5, 80, { lamps: 3, ...STEPS });
  g.start = { x: 4, z: 6 };
  const d = digger(g, { x: 7, z: 6, h: 80, heading: '+x' });
  // The steps down between the houses, the light strings down over them, and live; an elf late for the parade.
  const steps = d.hall(14, { width: 5, ...STEPS });
  g.zap(...steps.rect(3, 9, steps.lo, 1), d.h);
  g.zap(...steps.rect(3, 9, steps.lo + 4, 1), d.h);
  g.foe('elf', ...steps.tile(8, 0), { range: 4, path: [steps.tile(5, 0), steps.tile(11, 0)] });
  g.pick(...steps.tile(1, 0), 5).pick(...steps.tile(4, 0), 5).pick(...steps.tile(7, 1), 5).pick(...steps.tile(13, 0), 10);
  sign(steps, 2, 'PARADE ↓', FLOATS[1], 0.5);
  d.turn('+z', STEPS);
  d.hall(2, STEPS);

  // The band hall: the marching band's drums along the back, the majorettes, the flags.
  const band = d.room(15, 13, { floor: 'panels', wall: 'stucco' });
  g.block(...band.rect(3, 9, band.back * 6, 1), 0.85, { prop: 'surdo' });
  g.pillar(...band.tile(8, -1), 0.9, { prop: 'chair' });
  for (const [a, b] of [[4, 3], [11, 3]]) g.block(...band.rect(a, 2, b, 1), 0.85, { prop: 'presents' });
  g.foe('fan', ...band.tile(5, -3), { range: 6 }).foe('influencer', ...band.tile(11, -2), { range: 6 });
  g.foe('elf', ...band.tile(13, 4), { range: 5 });
  g.pick(...band.tile(2, 0), 10).pick(...band.tile(7, -4), 10).pick(...band.tile(13, -4), 10);
  g.present(...band.tile(2, 5), 50);
  sign(band, 7.5, 'MARCHING BAND', FLOATS[0], 0.45, 1.8);
  for (const k of [3, 12]) g.light('strobe', ...wallTile(band, k), { colors: [FLOATS[1]], reach: 8, height: 1.4, cycle: 16, on: 4, shift: k });
  wash(g, band, [FLOATS[1], FLOATS[2]], { cans: 2, program: 'pulse', every: 2 });
  // The costume store, behind a curtain: the first snow globe.
  const store = branch(d, band, 11, 'front', 7);
  const curtain = store.hall(5, STEPS);
  flat(g, curtain, 3, { look: 'curtain' });
  const costumes = store.room(5, 5, { floor: 'carpet', wall: 'stucco' });
  g.globe(...costumes.tile(3, 0));
  g.pick(...costumes.tile(1, -1), 10).pick(...costumes.tile(1, 1), 10);
  d.hall(2, STEPS);
  d.turn('+x', ROUTE);

  // The parade route: the crowd surging out toward the edge of it, the camera drones overhead.
  const route = d.ledge(20, { width: 4, floor: 'asphalt', wallTex: 'block' });
  const edge = frontHeading(route);
  g.belt(...route.rect(4, 3, route.lo, 4), edge);
  g.belt(...route.rect(12, 3, route.lo, 4), edge);
  g.foe('drone', ...route.tile(9, 0), { path: [route.tile(5, -1), route.tile(16, -1)] });
  g.pick(...route.tile(2, route.back), 5).pick(...route.tile(8, route.back), 5).pick(...route.tile(16, route.back), 10);
  sign(route, 9, 'PARADE ROUTE', FLOATS[0], 0.42);
  d.turn('+z', ROUTE);
  d.hall(2, ROUTE);

  // The floats' fireworks: going up across the way on the beat.
  const fireworks = d.hall(12, { width: 5, ...ROUTE });
  g.pyro(...across(fireworks, 3, { beats: 4 }));
  g.pyro(...across(fireworks, 7, { beats: 4, offset: 0.5 }));
  g.foe('snowman', ...fireworks.tile(10, 0), { range: 3 });
  g.pick(...fireworks.tile(5, 0), 5).pick(...fireworks.tile(5, 1), 5).pick(...fireworks.tile(9, -1), 10);
  g.tape(...fireworks.tile(11, 1));
  d.turn('+x', { floor: 'concrete', wall: 'corrugated' });
  d.hall(2, { floor: 'concrete', wall: 'corrugated' });

  // The shed where the floats are built: the presents swinging down off the hoists, a shopper, a toddler.
  const shed = d.room(17, 13, { floor: 'concrete', wall: 'corrugated' });
  for (const [along, b, offset] of [[4, -4, 0], [8, 2, 0.33], [12, -4, 0.66]]) g.drop(...shed.rect(along, 2, b, 3).slice(0, 2), { w: shed.dir[0] ? 2 : 3, d: shed.dir[0] ? 3 : 2, beats: 4, offset });
  g.block(...shed.rect(7, 3, -6, 2), 1.3, { prop: 'racking' });
  g.pillar(...shed.tile(15, 5), 1.4, { prop: 'inflatable' });
  g.foe('shopper', ...shed.tile(6, 3), { range: 5 }).foe('toddlerboy', ...shed.tile(14, 1), { range: 5 });
  g.pick(...shed.tile(2, 0), 10).pick(...shed.tile(10, 5), 10).pick(...shed.tile(15, -3), 10);
  g.lighter(...shed.tile(16, 3));
  wash(g, shed, [FLOATS[1], FLOATS[0]], { cans: 3, program: 'chase', every: 2 });
  g.light('laser', ...wallTile(shed, 6), { color: FLOATS[2], radius: 4, height: 2.2 });
  // Across the pit on a plank, up on top of a float: the second globe.
  const top = branch(d, shed, 15, 'back', 7);
  const plank = top.bridge(7, { floor: 'planks' });
  g.zap(...plank.rect(0, 7, plank.lo - 2, 5), top.h - 1.8, { fill: true });
  g.foe('drone', ...plank.tile(3, 0), { path: [plank.tile(1, 0), plank.tile(5, 0)] });
  const crown = top.room(5, 5, { floor: 'panels', wall: 'fence' });
  g.globe(...crown.tile(2, 0));
  // The first-aid post off the front of the shed: the backstage pass, handed in to lost property.
  const aid = branch(d, shed, 5, 'front', 7);
  aid.hall(3, { floor: 'concrete', wall: 'block' });
  const post = aid.room(7, 7, { floor: 'panels', wall: 'block' });
  g.pass(...post.tile(4, 0));
  g.pillar(...post.tile(2, 2), 0.8, { prop: 'cooler' });
  g.foe('motherstroller', ...post.tile(5, 2), { range: 4 });
  g.tape(...post.tile(6, -2));
  const lock = d.hall(5, ROUTE);
  barred(g, lock, 2);
  d.turn('+z', ROUTE);
  d.hall(2, ROUTE);

  // On a float over the gap in the route.
  const deck = d.hall(4, { width: 5, ...ROUTE });
  g.foe('santa', ...deck.tile(2, 0), { range: 3 });
  d.ferry(12, { size: 3, period: 7 });
  const pad = d.hall(3, ROUTE);
  g.pick(...pad.tile(1, 0), 10);
  // Down in the lift, to the town square.
  d.shaft(4, { size: 3, period: 7, style: 'riser' });
  d.hall(2, { floor: 'snow', wall: 'fence' });
  d.turn('+x', { floor: 'cobble', wall: 'fence' });

  // The town square: a drift of snow in the middle, the gingerbread men and candy canes to bounce off, the crowd, the bandstand at the end.
  const town = d.room(17, 13, { floor: 'cobble', wall: 'fence' });
  g.bowl(...town.rect(3, 5, 1, 5), d.h, 0.5, { tex: 'snow' });
  for (const [a, b] of [[3, -4], [14, -4]]) g.bumper(...town.tile(a, b), { radius: 0.45, look: 'gingerman' });
  g.bumper(...town.tile(13, 4), { radius: 0.45, look: 'cane' });
  g.foe('snowman', ...town.tile(6, -3), { range: 6 }).foe('shopper', ...town.tile(12, -2), { range: 6 }).foe('cop', ...town.tile(15, 2), { range: 5 });
  g.pick(...town.tile(5, 3), 10).pick(...town.tile(11, 0), 10).pick(...town.tile(16, -3), 10);
  g.present(...town.tile(16, 5), 70);
  wash(g, town, [FLOATS[3], FLOATS[1]], { cans: 3, program: 'static' });
  sign(town, 4, 'BANDSTAND', FLOATS[0], 0.45, 1.7);
  // Behind the grotto's painted backdrop at the back of the square: the last globe.
  const grotto = branch(d, town, 9, 'back', 7);
  const backdrop = grotto.hall(5, { wall: 'flats' });
  flat(g, backdrop, 3, { look: 'backdrop' });
  const nook = grotto.room(5, 5, { floor: 'snow', wall: 'flats' });
  g.globe(...nook.tile(3, 0));
  d.hall(3, { floor: 'cobble', wall: 'fence' });
  d.exit(3);
  return g;
}
