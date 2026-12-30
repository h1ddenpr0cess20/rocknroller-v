import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, flat, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 7: The Carol Concert, the nineteenth of December, in the old city:
 * tonight Rock is the turn after the choir, and the choir is in the
 * cathedral on the island. Down from the top of the bell tower by its long
 * ramp, the crows going round; across the cathedral close under the snow
 * cannons the film crew brought, which go off across it on the beat; along
 * the river walk, frozen over, the bells coming down off the tower for
 * cleaning (everyone said it was a bad idea), lanterns to bounce off, the
 * skaters, and a snow globe at the end of a jetty; down into the town
 * hall's Christmas dance, the cloakroom off it with a backstage pass and a
 * stained-glass pane with a globe behind it; out through the water gate
 * onto the landing, a skiff across the river, and the island, the last
 * globe in the crypt behind a fall of stone. Angels We Have Heard on High,
 * and the Gloria goes on for a very long time.
 */

/** The old city on a winter night: candlelight, the river's ice green, a choir robe's red, gold leaf. */
const CHOIR = ['#ffd890', '#7ad0c0', '#c8202e', '#ffd23a'];

export const CONCERT = {
  name: 'The Carol Concert', act: 7, tempo: 136,
  intro: 'The nineteenth of December. The choir is in the cathedral on the island. Rock is on after them. Rock is on the top of the bell tower.',
  palette: {
    tiles: ['#c8bca8', '#b4a894', '#c8202e', '#a49884'],
    walls: ['#b8a890', '#a8987e', '#c8202e', '#988870'],
    ambient: [0.98, 0.95, 0.98], lamp: '#ffd8a0', trap: '#1a2a30', lift: '#2a1e14', exit: '#ffd23a', ice: '#cfe8f0', zapHue: 0.5, vary: 0.06,
  },
  look: {
    country: 'December 19', poster: '#3a2a6a', grade: 'eve', weather: 'snow', voice: 'merry', theme: 'angels',
    floor: 'terracotta', wall: 'stucco', lamp: 'bulb', crusher: 'bell', lift: 'skiff', pyro: 'frost', gate: 'bars',
    hemi: ['#d8d0e8', '#2a2434', 1.05], key: '#fff0e0', keyK: 1.05, lantern: '#ffe0b0',
    skyColors: ['#03040e', '#0a0c24', '#181a3a', '#2a2a4e', '#3e3a5e'], stars: true, skyline: '#0c0a14', horizon: 'city',
    reflect: CHOIR, ceiling: '#1a1a2a',
    rig: { colors: CHOIR.slice(0, 2), program: 'static', every: 4 },
  },
};

export function concert() {
  const g = new Venue({ ...CONCERT, cols: 136, rows: 140 });
  const lantern = (p, along) => g.light('bulb', ...wallTile(p, along), { color: '#ffc070' });
  const sign = (p, along, text, color = CHOIR[3], size = 0.5, height = 1.6) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const WALK = { floor: 'cobble', wall: 'stucco' };

  // The top of the bell tower, the bells hanging over it, the city under the snow below.
  g.room(2, 4, 5, 5, 90, { lamps: 3, floor: 'planks', wall: 'fence' });
  g.start = { x: 4, z: 6 };
  const d = digger(g, { x: 7, z: 6, h: 90, heading: '+x' });
  const loft = d.hall(5, { floor: 'planks', wall: 'fence' });
  g.pick(...loft.tile(1, 0), 5).pick(...loft.tile(3, 0), 5);
  // Down the tower's ramp: a long way, the crows going round.
  const tower = d.stairs(10, 5, { floor: 'terracotta', wall: 'fence' });
  g.foe('crow', ...tower.tile(5, 0), { path: [tower.tile(1, 0), tower.tile(9, 0)] });
  g.pick(...tower.tile(3, 0), 5).pick(...tower.tile(6, 0), 5).pick(...tower.tile(9, 0), 10);
  d.hall(2, WALK);
  d.turn('+z', WALK);
  d.hall(2, WALK);

  // The cathedral close: the market stalls, a policeman, the film crew's snow cannons going off across it.
  const close = d.room(13, 11, { floor: 'cobble', wall: 'stucco' });
  g.pillar(...close.tile(3, 0), 1.2, { prop: 'fountain' });
  for (const k of [2, 6, 10]) g.pillar(...backTile(close, k), 1.4, { prop: 'stall' });
  g.pyro(...across(close, 7, { beats: 4 }));
  g.foe('cop', ...close.tile(5, 2), { range: 5 }).foe('tourist', ...close.tile(10, -2), { range: 4 });
  g.pick(...close.tile(1, -3), 10).pick(...close.tile(5, -4), 10).pick(...close.tile(11, 3), 10);
  g.tape(...close.tile(11, -4));
  for (const k of [4, 9]) lantern(close, k);
  sign(close, 6.5, 'CAROLS TONIGHT', CHOIR[3], 0.45, 1.7);
  d.hall(2, WALK);
  d.turn('+x', WALK);
  d.hall(2, WALK);

  // The river walk, frozen: the bells coming down, lanterns to bounce off, the skaters, a grandmother on her way to the concert.
  const river = d.hall(22, { width: 7, ...WALK });
  g.ice(...river.rect(9, 4, river.lo + 2, 3));
  for (const k of [2, 6, 14, 18]) g.pillar(...backTile(river, k), 1.2, { prop: 'candycane' });
  g.drop(...across(river, 8, { beats: 4 }));
  g.drop(...across(river, 15, { beats: 4, offset: 0.5 }));
  for (const [a, b] of [[4, 1], [12, -1], [19, 2]]) g.bumper(...river.tile(a, b), { radius: 0.42, look: 'lantern' });
  g.foe('skater', ...river.tile(5, -1), { range: 4 }).foe('oldwoman', ...river.tile(17, 0), { range: 3 });
  g.foe('crow', ...river.tile(11, 0), { path: [river.tile(3, 2), river.tile(20, 2)] });
  g.pick(...river.tile(2, 0), 10).pick(...river.tile(10, 1), 5).pick(...river.tile(13, -2), 5).pick(...river.tile(21, 0), 10);
  g.present(...river.tile(21, -2), 50);
  for (const k of [4, 12, 20]) lantern(river, k);
  g.light('festoon', ...river.tile(1, -3), { to: [20 * river.dir[0] + 6 * river.across[0], 20 * river.dir[1] + 6 * river.across[1]], colors: [CHOIR[0], CHOIR[2]], height: 2.6 });
  // Off the walk, along a jetty out over the ice: the first snow globe, at the very end.
  const jettyRoot = branch(d, river, 6, 'front', 4);
  const jetty = jettyRoot.bridge(8, { floor: 'planks' });
  g.foe('crow', ...jetty.tile(4, 0), { path: [jetty.tile(1, 0), jetty.tile(6, 0)] });
  const end = jettyRoot.room(3, 3, { floor: 'planks', wall: 'fence' });
  g.globe(...end.tile(1, 0));
  d.hall(2, WALK);
  d.turn('+z', WALK);
  // Down the steps into the town hall.
  d.stairs(4, 2, { wall: 'stucco' });
  d.hall(2, { floor: 'marble', wall: 'damask' });

  // The town hall's Christmas dance: candelabra, the tree, the mayor's guests, and a grandmother who has had enough of the lot of them.
  const ball = d.room(17, 13, { floor: 'marble', wall: 'damask' });
  for (const [a, b] of [[2, -5], [2, 5], [7, -5], [12, 5], [15, -5]]) g.pillar(...ball.tile(a, b), 0.8, { prop: 'candelabra' });
  g.block(...ball.rect(9, 2, ball.back * 5 - (ball.back > 0 ? 1 : 0), 2), 2.2, { prop: 'xmastree', sturdy: true, lights: 'warm' });
  g.foe('influencer', ...ball.tile(5, 1), { range: 5 }).foe('fan', ...ball.tile(12, -2), { range: 5 }).foe('oldwoman', ...ball.tile(14, 3), { range: 4 });
  g.pick(...ball.tile(3, 0), 10).pick(...ball.tile(9, 3), 10).pick(...ball.tile(14, 0), 10);
  g.lighter(...ball.tile(16, 4));
  wash(g, ball, [CHOIR[2], CHOIR[3]], { cans: 2, program: 'static' });
  for (const [a, b] of [[5, 0], [11, 0]]) g.light('chandelier', ...ball.tile(a, b), { height: 3.0, radius: 3 });
  // The cloakroom, off the dance: the backstage pass, left in a coat.
  const aft = branch(d, ball, 4, 'front', 7);
  aft.hall(3, { floor: 'marble', wall: 'damask' });
  const coats = aft.room(7, 7, { floor: 'carpet', wall: 'wallpaper' });
  g.pass(...coats.tile(4, 0));
  g.block(...coats.rect(5, 1, 2, 2), 0.8, { prop: 'desk' });
  g.foe('paparazzo', ...coats.tile(2, -2), { range: 3 });
  g.tape(...coats.tile(6, -2));
  // Behind a stained-glass pane at the back of the hall: the second snow globe.
  const chapel = branch(d, ball, 13, 'back', 7);
  const pane = chapel.hall(5, { floor: 'marble', wall: 'stucco' });
  flat(g, pane, 3, { look: 'glass' });
  const vestry = chapel.room(5, 5, { floor: 'terracotta', wall: 'stucco' });
  g.globe(...vestry.tile(3, 0));
  g.pillar(...vestry.tile(3, 2), 1.0, { prop: 'presents' });
  g.present(...vestry.tile(1, -1), 60);
  const water = d.hall(4, { floor: 'marble', wall: 'stucco' });
  barred(g, water, 2, 'bars');
  d.turn('+x', { floor: 'planks', wall: 'fence' });

  // The landing, and a skiff across the river to the island.
  const landing = d.hall(4, { floor: 'planks', wall: 'fence' });
  g.foe('skater', ...landing.tile(2, 0), { range: 3 });
  d.ferry(12, { size: 3, period: 7 });

  // The island, the cathedral's yard: snowmen to bounce off, the choir's mothers, and the last globe in the crypt behind a fall of stone.
  const isle = d.room(15, 13, { floor: 'snow', wall: 'stucco' });
  for (const [a, b] of [[3, -4], [11, 4], [12, -4]]) g.bumper(...isle.tile(a, b), { radius: 0.45, look: 'snowman' });
  g.foe('boy', ...isle.tile(6, 2), { range: 5 }).foe('girl', ...isle.tile(9, -2), { range: 5 });
  g.foe('crow', ...isle.tile(8, 0), { path: [isle.tile(3, -3), isle.tile(13, -3), isle.tile(13, 3), isle.tile(3, 3)] });
  g.pick(...isle.tile(2, 0), 10).pick(...isle.tile(8, -4), 10).pick(...isle.tile(14, 2), 10);
  wash(g, isle, [CHOIR[1], CHOIR[0]], { cans: 2, program: 'static' });
  sign(isle, 4, 'GLORIA', CHOIR[3], 0.5, 1.7);
  const crypt = branch(d, isle, 9, 'back', 7);
  const fall = crypt.hall(5, { floor: 'terracotta', wall: 'stone' });
  flat(g, fall, 3, { look: 'stone' });
  const hoard = crypt.room(5, 5, { floor: 'terracotta', wall: 'stone' });
  g.globe(...hoard.tile(3, 0));
  g.pillar(...hoard.tile(3, 2), 1.0, { prop: 'candelabra' });
  d.hall(3, { floor: 'marble', wall: 'stone' });
  d.exit(3);
  return g;
}
