import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, flat, loop, pick, wallTile } from 'madness-classics/venue/helpers';

/**
 * Stop 1: The Christmas Market, the thirteenth of December. Off the tour bus in
 * the snow, down a lane of wooden stalls selling mulled wine and gingerbread,
 * into the square with the town's tree lit in the middle of it and the
 * shoppers already out for the month; down the steps into the old town's
 * arcade, where the presents for the stalls come down from the loft on
 * the beat; out into the park with the skating rink shut and the snowmen
 * about, past the candy-striped barrier and the steward who wants to see
 * a backstage pass; and on into the beer hall where the first show is.
 * Everything is taught here: rolling over picks, running at somebody to
 * smash them, something that comes down on the beat, a barrier and the
 * pass for it, a hoarding that someone ought to run at with a snow globe
 * behind it. Deck the Halls, at a gallop.
 */

/** The market at dusk: stall bulbs, the mulled wine's red, fir green, a gold star. */
const STALLS = ['#ffcf70', '#e8303a', '#2aa050', '#ffe6a0'];

export const MARKET = {
  name: 'The Christmas Market', act: 1, tempo: 132,
  intro: 'The thirteenth of December, twelve nights to go. The first show is in the beer hall at the far end of the market. Everybody else is here for the gingerbread.',
  palette: {
    tiles: ['#7a7470', '#6a6460', '#b0121e', '#8a847e'],
    walls: ['#7a4e34', '#6a4230', '#b0121e', '#8a5e44'],
    ambient: [1.0, 0.95, 0.9], lamp: '#ffd890', trap: '#2a2420', lift: '#8a0c16', exit: '#ffd23a', sticky: '#6a2a1a', vary: 0.07,
  },
  look: {
    country: 'December 13', poster: '#b0121e', grade: 'tinsel', weather: 'snow', voice: 'merry', theme: 'deck',
    floor: 'cobble', wall: 'timber', lamp: 'bulb', crusher: 'present', lift: 'sleigh', gate: 'border',
    hemi: ['#d8c8c0', '#3a2a24', 1.05], key: '#ffe8d0', keyK: 1.0, lantern: '#ffd8a0',
    skyColors: ['#060814', '#0c1024', '#181a34', '#2a2440', '#4a2e44'], stars: true, skyline: '#08080e', horizon: 'city',
    reflect: STALLS, ceiling: '#1e1414',
    rig: { colors: STALLS.slice(0, 2), program: 'static', every: 4 },
  },
};

export function market() {
  const g = new Venue({ ...MARKET, cols: 96, rows: 96 });
  const sign = (p, along, text, color = STALLS[0], size = 0.55, height = 1.6) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const lamppost = (p, along) => g.light('streetlamp', ...wallTile(p, along), { height: 2.4 });
  const LANE = { wall: 'timber', floor: 'cobble' };

  // The bus, at the gate of the market.
  g.room(2, 4, 5, 5, 40, { lamps: 3, ...LANE });
  g.start = { x: 4, z: 6 };
  const d = digger(g, { x: 7, z: 6, h: 40, heading: '+x' });
  // The lane of stalls: picks somebody dropped to follow, a tourist with a mug of mulled wine.
  const lane = d.hall(9, LANE);
  for (const a of [1, 2, 3]) g.pick(...lane.tile(a, 0), 5);
  g.pick(...lane.tile(6, 1), 5);
  g.foe('tourist', ...lane.tile(4, 1), { range: 4 });
  g.pillar(...backTile(lane, 7), 1.6, { prop: 'stall' });
  lamppost(lane, 2);
  sign(lane, 5, 'GLÜHWEIN', STALLS[1], 0.5);
  d.turn('+z', LANE);
  d.hall(4, LANE);
  d.stairs(4, 2, { floor: 'cobble' });

  // The square: the town's tree lit in the middle, stalls round it, the shoppers out, a Santa in his hut, the crows.
  const square = d.room(15, 11, { floor: 'cobble', wall: 'timber' });
  for (const k of [1, 2]) g.pillar(...backTile(square, k), 0.9, { prop: 'bench' });
  g.pillar(...backTile(square, 6), 1.6, { prop: 'stall' });
  g.block(...square.rect(11, 2, square.back * 5 - (square.back > 0 ? 1 : 0), 2), 2.4, { prop: 'xmastree', sturdy: true, lights: 'multi' });
  g.foe('shopper', ...square.tile(5, -2), { range: 6 }).foe('tourist', ...square.tile(8, 2), { range: 6 });
  g.foe('santa', ...square.tile(10, -1), { range: 5, path: [square.tile(4, -1), square.tile(12, -1)] });
  g.foe('crow', ...square.tile(7, 0), { path: loop(square, 2) });
  g.pick(...square.tile(3, 3), 10).pick(...square.tile(12, -3), 10).pick(...square.tile(6, 0), 5);
  g.present(...square.tile(13, -4), 50);
  sign(square, 6.5, 'WEIHNACHTSMARKT', STALLS[3], 0.4, 1.7);
  lamppost(square, 3);
  lamppost(square, 12);
  // Off the front of the square, behind a hoarding (the nativity is being put up): the first snow globe. Run at it.
  const site = d.fork().jump(pick(square.tile(7, -square.back * 6), square.back > 0 ? '+x' : '-x'));
  const siteHall = site.hall(3, { width: 3, wall: 'timber' });
  flat(g, siteHall, 1, { look: 'flat' });
  const yard = site.room(5, 5, { wall: 'timber', floor: 'snow' });
  g.globe(...yard.tile(3, 0));
  g.pick(...yard.tile(1, -1), 10).pick(...yard.tile(1, 1), 10);
  d.hall(5, LANE);
  d.turn('+x', { wall: 'stone', floor: 'checker' });

  // The arcade under the old town hall: the stalls' stock stacked up, an elf on his break.
  const arcade = d.hall(11, { wall: 'stone', floor: 'checker' });
  g.foe('elf', ...arcade.tile(5, 0), { range: 5, path: [arcade.tile(2, 0), arcade.tile(9, 0)] });
  g.pick(...arcade.tile(9, 1), 10).pick(...arcade.tile(3, -1), 5);
  sign(arcade, 6, 'MIND THE GIFTS', '#ffd23a', 0.42, 1.5);
  // The loft hatch: presents coming down from the store on the beat.
  const loft = d.hall(11, { wall: 'stone', floor: 'planks' });
  g.drop(...across(loft, 4, { beats: 4 }));
  g.pick(...loft.tile(5, 0), 5).pick(...loft.tile(5, 1), 5).pick(...loft.tile(5, -1), 5);
  g.drop(...across(loft, 8, { beats: 4, offset: 0.5 }));
  g.pick(...loft.tile(9, 0), 10);
  // Past the second hatch, the first roll of tape: for whatever the presents took off him.
  g.tape(...loft.tile(10, 0));
  d.turn('+z', { wall: 'stone' });
  d.hall(3, { wall: 'stone' });
  d.stairs(5, 2.5, { wall: 'stone' });

  // The park: the rink shut, benches, snowmen and candy canes on the lawns, a mother with a stroller, and the barrier.
  const park = d.room(13, 13, { floor: 'snow', wall: 'hedge' });
  for (const [a, b] of [[2, 3], [2, -3]]) g.pillar(...park.tile(a, b), 1.0, { prop: 'bench' });
  g.block(...park.rect(8, 2, -5, 2), 0.7, { prop: 'presents' });
  for (const [a, b] of [[4, 4], [9, 4]]) g.bumper(...park.tile(a, b), { radius: 0.4, look: 'cane' });
  g.foe('motherstroller', ...park.tile(5, 0), { range: 6 }).foe('shopper', ...park.tile(9, 3), { range: 6 });
  g.foe('snowman', ...park.tile(7, -2), { path: loop(park, 2) });
  g.present(...park.tile(11, 5), 60).pick(...park.tile(1, -5), 10).pick(...park.tile(6, 5), 10);
  g.lighter(...park.tile(11, -5));
  // On the way out, once the stroller has had a go at him, a roll of tape.
  g.tape(...park.tile(12, 1));
  sign(park, 3, 'RINK CLOSED', '#f4f0e8', 0.4, 1.7);
  // The market office off the park: the backstage pass, left at lost property.
  const lodge = d.fork().jump(pick(park.tile(6, -7), '+x'));
  lodge.hall(3, { wall: 'timber' });
  const office = lodge.room(6, 7, { wall: 'timber', floor: 'planks' });
  g.pass(...office.tile(3, 0));
  g.pillar(...office.tile(5, 3), 1.1, { prop: 'fireplace' });
  g.foe('santa', ...office.tile(2, 2), { range: 4 });
  g.pick(...office.tile(4, -2), 10);
  // And out over the frozen millstream on a plank, a second snow globe.
  const pier = d.fork().jump(pick(park.tile(10, park.back * 7), park.back > 0 ? '-x' : '+x'));
  pier.hall(2, { wall: 'hedge' });
  const plank = pier.bridge(7, { floor: 'planks' });
  g.foe('crow', ...plank.tile(3, 0), { path: [plank.tile(1, 0), plank.tile(5, 0)] });
  const jetty = pier.room(5, 5, { wall: 'fence', floor: 'planks' });
  g.globe(...jetty.tile(2, 0));
  d.hall(4, { wall: 'hedge' });
  const gate = d.hall(6, { wall: 'timber' });
  barred(g, gate, 3);
  sign(gate, 5, 'PASSES', '#ff4a3a', 0.4, 1.7);
  d.turn('+x', LANE);
  d.ramp(7, 3, LANE);

  // The last of the market: spilled mulled wine on the cobbles, a sugared kid; a gingerbread stall's store behind its wall.
  const end = d.hall(9, LANE);
  g.sticky(...end.rect(1, 2, -1, 3));
  const lockup = d.fork().jump(pick(end.tile(4, -2), '-z'));
  const luHall = lockup.hall(7, { wall: 'timber' });
  flat(g, luHall, 6, { breakAt: 6.5, look: 'drywall' });
  const store = lockup.room(5, 5, { wall: 'timber', floor: 'planks' });
  g.globe(...store.tile(3, 0));
  g.present(...store.tile(1, -1), 70).tape(...store.tile(1, 1));
  g.foe('boy', ...end.tile(6, 1), { range: 5 });
  g.drop(...across(end, 8, { beats: 4 }));
  // The beer hall: the stage door at the back of it.
  const hall = d.room(9, 9, { wall: 'posters', floor: 'planks' });
  g.foe('fan', ...hall.tile(3, -2), { range: 5 }).foe('fan', ...hall.tile(4, 2), { range: 5 });
  g.pick(...hall.tile(6, 0), 10);
  sign(hall, 4.5, 'BIERHALLE', STALLS[0], 0.55, 1.8);
  d.hall(3, { wall: 'posters' });
  d.stairs(3, 1.5, { wall: 'posters' });
  d.hall(2, { wall: 'posters' });
  d.exit(3);
  return g;
}
