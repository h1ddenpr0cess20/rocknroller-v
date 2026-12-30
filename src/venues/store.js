import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, flat, toBack, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 2: The Department Store, the fourteenth of December, the last
 * Saturday before Christmas. In through the revolving doors with everyone
 * else; across the ground floor, perfume and handbags, the fake-snow
 * machines blowing on the beat, a window display's light string down in a
 * puddle by the door; up the escalator to the Winter Wonderland, the
 * mirror ball and the elves; along the toy aisle where the display
 * baubles come down off the ceiling; into the food hall, a tin robot
 * demonstrating itself, a mall Santa on his break; out along the loading
 * dock, its delivery trolleys out to the van; and into Santa's Grotto
 * where the queue is, and the show. Jingle Bells, swung.
 */

/** The store lit for Christmas: the window displays' gold, a ribbon red, frosted blue, tinsel silver. */
const DISPLAY = ['#ffd23a', '#e8202a', '#7ac8ff', '#f4f4ff', '#2ad06a'];

export const STORE = {
  name: 'The Department Store', act: 2, tempo: 140,
  intro: 'The fourteenth of December. The last Saturday before Christmas. The show is in Santa\'s Grotto, on the fourth floor, past everybody.',
  palette: {
    tiles: ['#c8c0b8', '#b8b0a8', '#c8102e', '#d8d0c8'],
    walls: ['#e8e0d4', '#d8d0c4', '#c8102e', '#c8c0b4'],
    ambient: [1.05, 1.0, 0.98], lamp: '#fff4e0', trap: '#2a2420', lift: '#c8c8d0', exit: '#ff3a4a', zap: '#fff8e8', zapHue: 0.12, vary: 0.05,
  },
  look: {
    country: 'December 14', poster: '#c8102e', grade: 'tinsel', voice: 'merry', theme: 'jingle',
    floor: 'marble', wall: 'wallpaper', lamp: 'bulb', crusher: 'bauble', lift: 'flatcar', pyro: 'frost', gate: 'velvet',
    hemi: ['#f0e8e0', '#4a3a34', 1.1], key: '#fff4e8', keyK: 1.05, lantern: '#fff0d8',
    skyColors: ['#0a0c18', '#141a30', '#24304a', '#3a4a64', '#5a6a80'], stars: false, skyline: '#0a0a12', horizon: 'city',
    reflect: DISPLAY, ceiling: '#f0e8dc',
    rig: { colors: DISPLAY.slice(0, 2), program: 'chase', every: 2 },
  },
};

export function store() {
  const g = new Venue({ ...STORE, cols: 146, rows: 138 });
  const sign = (p, along, text, color = DISPLAY[0], size = 0.6, height = 1.7) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const STREET = { floor: 'asphalt', wall: 'block' };
  const FLOOR = { floor: 'marble', wall: 'wallpaper' };
  const GROTTO = { floor: 'snow', wall: 'timber' };

  // The pavement outside, the revolving doors, a shopper already at a run.
  g.room(16, 4, 5, 5, 82, { lamps: 3, ...STREET });
  g.start = { x: 18, z: 6 };
  const d = digger(g, { x: 21, z: 6, h: 82, heading: '+x' });
  const doors = d.hall(6, FLOOR);
  g.foe('shopper', ...doors.tile(4, 0), { range: 4 });
  g.pick(...doors.tile(1, 0), 5).pick(...doors.tile(3, 0), 5).pick(...doors.tile(5, 0), 5);
  sign(doors, 3, 'OPEN', DISPLAY[1], 0.6, 1.8);
  d.turn('+z', FLOOR);
  d.stairs(3, 1.5, { wall: 'wallpaper' });

  // The ground floor: perfume and handbags, a heap of display presents, the fake snow blowing, everybody buying.
  const ground = d.room(24, 11, FLOOR);
  for (const k of [3, 11, 23]) g.light('streetlamp', ...ground.tile(k, -ground.back * 4), { height: 2.6 });
  g.block(...ground.rect(18, 3, -ground.back * 4 - (ground.back > 0 ? 1 : 0), 2), 0.9, { prop: 'presents' });
  g.pyro(...across(ground, 7, { beats: 4 }));
  g.pyro(...across(ground, 16, { beats: 4, offset: 0.5 }));
  g.bumper(...ground.tile(4, 3), { radius: 0.4, look: 'penguin' });
  g.bumper(...ground.tile(21, -3), { radius: 0.4, look: 'penguin' });
  for (const k of [1, 22]) g.pillar(...backTile(ground, k), 1.5, { prop: 'xmastree', lights: 'warm' });
  // The window display's light string, down in a puddle from somebody's umbrella, fizzing.
  g.zap(...ground.rect(10, 2, -ground.back * 5, 1), d.h);
  g.foe('shopper', ...ground.tile(4, -2), { range: 3 }).foe('influencer', ...ground.tile(12, 2), { range: 3 });
  g.foe('tourist', ...ground.tile(20, 0), { range: 5 });
  g.pick(...ground.tile(2, 0), 10).pick(...ground.tile(10, -2), 10).pick(...ground.tile(13, 0), 10).pick(...ground.tile(22, 2), 10);
  sign(ground, 5, 'SALE', DISPLAY[1], 0.6);
  sign(ground, 13, 'NOEL', DISPLAY[0], 0.7);
  sign(ground, 21, 'GIFTS', DISPLAY[2], 0.55);
  // A display's light sweeping the floor.
  g.light('spot', ...wallTile(ground, 17), { colors: [DISPLAY[3], DISPLAY[0]], radius: 3, aim: toBack(ground).map((v) => -5 * v), height: 1.3, angle: 0.24 });

  // Winter Wonderland, up the escalator off the ground floor: a sleigh to sit in for the photo, the mirror ball, an elf.
  const up = branch(d, ground, 9, 'back', 6);
  up.hall(3, { floor: 'planks', wall: 'wallpaper' });
  const wonder = up.room(9, 9, GROTTO);
  g.block(...wonder.rect(5, 2, 1, 1), 0.8, { prop: 'sleigh' });
  for (const k of [1, 2]) g.pillar(...backTile(wonder, k), 1.5, { prop: 'xmastree', snow: true, lights: 'multi' });
  g.foe('elf', ...wonder.tile(3, 2), { range: 4 });
  g.pick(...wonder.tile(7, 3), 10);
  g.tape(...wonder.tile(7, -3));
  g.light('ball', ...wonder.tile(4, 0), { colors: DISPLAY, height: 2.4 });
  sign(wonder, 7.5, 'WONDER', DISPLAY[2], 0.4, 1.6);
  // The changing room, behind its frosted glass: the first snow globe.
  const inner = branch(up, wonder, 6, 'front', 5);
  const door = inner.hall(5, FLOOR);
  flat(g, door, 3, { look: 'glass', breakAt: 6 });
  const booth = inner.room(5, 5, { floor: 'carpet', wall: 'curtain' });
  g.globe(...booth.tile(3, 0));
  g.present(...booth.tile(1, 1), 60);
  d.hall(2, FLOOR);
  d.turn('+x', FLOOR);

  // The toy aisle: the counters down one side, the display baubles coming down off the ceiling, store security at the end.
  const aisle = d.hall(16, { width: 5, floor: 'checker', wall: 'wallpaper' });
  g.drop(...across(aisle, 5, { beats: 4 }));
  g.drop(...across(aisle, 11, { beats: 4, offset: 0.5 }));
  for (const k of [2, 8, 14]) g.pillar(...backTile(aisle, k), 0.9, { prop: 'stall' });
  g.foe('security', ...aisle.tile(14, 1), { range: 2 });
  g.pick(...aisle.tile(3, 0), 5).pick(...aisle.tile(8, 1), 5).pick(...aisle.tile(15, 0), 10);
  g.tape(...aisle.tile(15, -1));
  g.light('festoon', ...aisle.tile(0, -2), { to: [15 * aisle.dir[0] + 4 * aisle.across[0], 15 * aisle.dir[1] + 4 * aisle.across[1]], colors: [DISPLAY[1], DISPLAY[4]], height: 2.3 });
  d.turn('+z', { floor: 'checker', wall: 'wallpaper' });
  d.stairs(4, 2, { wall: 'wallpaper' });
  d.hall(2, FLOOR);

  // The food hall: the counter, the gift-wrap desk, tables, a tin robot demonstrating itself, a Santa on his break, a kid loose.
  const food = d.room(17, 13, { floor: 'checker', wall: 'block' });
  g.block(...food.rect(3, 9, food.back * 6, 1), 0.9, { prop: 'bar' });
  g.block(...food.rect(13, 2, -food.back * 5, 1), 0.8, { prop: 'presents' });
  for (const [a, b] of [[4, 2], [8, -2], [8, 3], [12, 0]]) g.pillar(...food.tile(a, b), 0.62, { prop: 'table' });
  g.foe('tinbot', ...food.tile(14, 2), { range: 5 }).foe('santa', ...food.tile(6, -2), { range: 5 });
  g.foe('boy', ...food.tile(2, 3), { range: 3 });
  g.pick(...food.tile(2, -2), 10).pick(...food.tile(10, 5), 10).pick(...food.tile(15, -3), 10);
  g.lighter(...food.tile(16, -5));
  // The backstage pass, left on a table by somebody from the band who came down for a mince pie.
  g.pass(...food.tile(11, -3));
  sign(food, 8, 'COCOA', DISPLAY[2], 0.6, 1.9);
  g.light('laser', ...wallTile(food, 4), { colors: [DISPLAY[1], DISPLAY[4]], height: 2.2 });
  wash(g, food, [DISPLAY[0], DISPLAY[1]], { cans: 2, program: 'chase', every: 2 });
  // Through the stockroom's screen at the back of the kitchen: the second snow globe.
  const back = branch(d, food, 14, 'back', 7);
  const screen = back.hall(5, { floor: 'planks', wall: 'block' });
  flat(g, screen, 3, { look: 'wood' });
  const stock = back.room(5, 5, { floor: 'concrete', wall: 'block' });
  g.globe(...stock.tile(3, 0));
  g.pillar(...stock.tile(3, 2), 0.62, { prop: 'table' });
  const rope = d.hall(4, { floor: 'carpet', wall: 'block' });
  barred(g, rope, 2);
  d.turn('+x', { floor: 'plate', wall: 'block' });

  // The loading dock: along the edge, the trolleys coming and going, and one of them out to the van.
  const dock = d.ledge(18, { width: 4, floor: 'plate', wallTex: 'block' });
  g.drop(...across(dock, 6, { beats: 4 }));
  g.foe('mailcarrier', ...dock.tile(10, 0), { range: 3 });
  g.pick(...dock.tile(3, dock.back), 5).pick(...dock.tile(9, dock.back), 10).pick(...dock.tile(16, dock.back), 5);
  g.light('streetlamp', ...dock.tile(12, dock.back), { height: 2.4 });
  sign(dock, 3, 'DELIVERIES', DISPLAY[3], 0.4);
  // A trolley out to the delivery van, and the last globe in the back of it.
  const line = branch(d, dock, 13, 'front', 2);
  line.ferry(9, { size: 3, period: 7 });
  const van = line.room(5, 5, { floor: 'plate', wall: 'fence' });
  g.globe(...van.tile(2, 0));
  g.pick(...van.tile(3, -1), 10).pick(...van.tile(3, 1), 10);
  d.turn('+z', { floor: 'carpet', wall: 'wallpaper' });
  d.hall(3, { floor: 'carpet', wall: 'wallpaper' });
  d.turn('+x', { floor: 'carpet', wall: 'wallpaper' });
  d.hall(2, GROTTO);

  // Santa's Grotto: fake snow, the fireplace, the presents round it, the queue, and the stage where Santa's chair was.
  const grotto = d.room(21, 15, GROTTO);
  for (const [a, b] of [[4, -6], [4, 6], [18, -6], [18, 6]]) g.pillar(...grotto.tile(a, b), 0.7, { prop: 'presents' });
  g.block(...grotto.rect(9, 3, -7, 1), 1.2, { prop: 'fireplace' });
  g.block(...grotto.rect(14, 2, 5, 2), 2.6, { prop: 'xmastree', sturdy: true, snow: true, lights: 'multi' });
  g.foe('motherstroller', ...grotto.tile(10, 0), { range: 6 }).foe('santa', ...grotto.tile(15, -3), { range: 5 }).foe('elf', ...grotto.tile(7, 3), { range: 5 });
  g.foe('toddlerboy', ...grotto.tile(12, -4), { range: 3 }).foe('girl', ...grotto.tile(16, 2), { range: 3 });
  g.pick(...grotto.tile(2, 0), 10).pick(...grotto.tile(7, -4), 10).pick(...grotto.tile(7, 4), 10).pick(...grotto.tile(12, -5), 10);
  g.tape(...grotto.tile(2, -5)).tape(...grotto.tile(2, 5));
  g.light('blinds', ...wallTile(grotto, 9), { aim: toBack(grotto).map((v) => -4 * v), height: 2.2, width: 3, depth: 3.4, program: 'pulse' });
  sign(grotto, 15, 'GROTTO', DISPLAY[0], 0.5, 1.8);
  d.hall(3, GROTTO);
  d.exit(3);
  return g;
}
