import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, flat, frontHeading, toBack, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 8: Candy Cane Lane, the twentieth of December: the street in the
 * suburbs where every house goes all out, and the neighbors hate each
 * other for it. Down off the sledding hill at the end of the lane; through
 * the cul-de-sac, where the giant baubles keep falling off the Johnsons'
 * gutters; across the pond on the hayride, the light strings down in the
 * slush and live; through the Hendersons' yard, the inflatables, the
 * fireworks going off across it on the beat, and an angry neighbor in his
 * bathrobe; along the driveways, the ice on them sliding everything out
 * to the edge; into the garage party at number 12, a backstage pass in the
 * gingerbread house; and out through the gate to the block party, where the
 * band is set up. Joy to the World, at full volume, which is the problem.
 */

/** The lane lit up: multicolored bulbs, the icicle lights' white, a candy cane's red, the fireworks' green. */
const HARBOR = ['#ffd890', '#f4f6ff', '#ff2a3a', '#3aff7a'];

export const LANE = {
  name: 'Candy Cane Lane', act: 8, tempo: 160,
  intro: 'The twentieth of December. Every house on the street has gone all out. So has every neighbor.',
  palette: {
    tiles: ['#c8c4b8', '#b4b0a4', '#d0101e', '#a8a498'],
    walls: ['#e8e0d0', '#d4ccbc', '#d0101e', '#c4bcac'],
    ambient: [1.02, 0.98, 1.0], lamp: '#ffe0a8', trap: '#1a2a3a', lift: '#c8a050', exit: '#ffd23a', zapHue: 0.95, vary: 0.06,
  },
  look: {
    country: 'December 20', poster: '#d0101e', grade: 'technicolor', weather: 'snow', voice: 'merry', theme: 'joy',
    floor: 'asphalt', wall: 'clapboard', lamp: 'bulb', crusher: 'bauble', lift: 'hay', pyro: 'fireworks', gate: 'border',
    hemi: ['#d8d0f0', '#3a3040', 1.1], key: '#fff0e0', keyK: 1.1, lantern: '#ffe0a8',
    skyColors: ['#03040c', '#080c1e', '#121a34', '#1e2848', '#30385a'], stars: true, skyline: '#05060c', horizon: 'hills',
    reflect: HARBOR, ceiling: '#1e2230',
    rig: { colors: HARBOR.slice(0, 2), program: 'pulse', every: 2 },
  },
};

export function lane() {
  const g = new Venue({ ...LANE, cols: 142, rows: 140 });
  const sign = (p, along, text, color = HARBOR[0], size = 0.55, height = 1.6) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const beacon = (p, along, color = HARBOR[2], reach = 2) => g.light('spot', ...wallTile(p, along), { colors: [color], radius: reach, aim: toBack(p).map((v) => -(reach + 1) * v), height: 1.3, angle: 0.22 });
  const QUAY = { floor: 'asphalt', wall: 'clapboard' };

  // The top of the sledding hill at the end of the lane.
  g.room(2, 4, 5, 5, 96, { lamps: 3, floor: 'snow', wall: 'fence' });
  g.start = { x: 4, z: 6 };
  g.light('klieg', 3, 8, { yaw: 0.7, sweep: 0.9 });
  const d = digger(g, { x: 7, z: 6, h: 96, heading: '+x' });
  const arch = d.hall(12, { width: 5, floor: 'snow', wall: 'fence' });
  for (const k of [3, 8]) g.pillar(...backTile(arch, k), 1.0, { prop: 'candycane' });
  g.foe('boy', ...arch.tile(6, 1), { range: 3 }).foe('drone', ...arch.tile(9, 0), { path: [arch.tile(3, 0), arch.tile(11, 0)] });
  g.pick(...arch.tile(1, 0), 5).pick(...arch.tile(5, -1), 5).pick(...arch.tile(10, 1), 10);
  sign(arch, 6, 'SLED HILL', HARBOR[1], 0.45);
  d.turn('+z', { floor: 'snow', wall: 'hedge' });
  // The steps cut into the hill: down and round.
  d.stairs(6, 3, { wall: 'hedge' });
  d.turn('+x', { floor: 'snow', wall: 'hedge' });
  d.stairs(5, 2.5, { wall: 'hedge' });
  d.hall(2, QUAY);

  // The cul-de-sac: the giant baubles coming down off the Johnsons' gutters, and the hayride over the pond.
  const wharf = d.hall(8, { width: 5, ...QUAY });
  g.drop(...across(wharf, 4, { beats: 8 }));
  g.foe('shopper', ...wharf.tile(6, 1), { range: 3 });
  g.pick(...wharf.tile(2, 0), 5).pick(...wharf.tile(7, -1), 10);
  beacon(wharf, 2);
  const water1 = d.ferry(9, { size: 3, period: 6 });
  g.zap(...water1.rect(0, 9, water1.lo - 2, 7), d.h - 1.8, { fill: true });
  d.bridge(6, { width: 1, floor: 'planks' });
  const jetty = d.hall(4, { width: 3, ...QUAY });
  g.tape(...jetty.tile(2, 1));
  const water2 = d.ferry(9, { size: 3, period: 7, phase: 2 });
  g.zap(...water2.rect(0, 9, water2.lo - 2, 7), d.h - 1.8, { fill: true });
  const far = d.hall(4, { width: 5, ...QUAY });
  g.pick(...far.tile(2, 0), 10);
  // Through the glass of the Hendersons' conservatory: a snow globe on the desk.
  const foyer = branch(d, far, 2, 'back', 3);
  const glass = foyer.hall(5, { floor: 'checker', wall: 'clapboard' });
  flat(g, glass, 3, { look: 'glass', breakAt: 6 });
  const lounge = foyer.room(5, 5, { floor: 'carpet', wall: 'wallpaper' });
  g.globe(...lounge.tile(3, 0));
  g.block(...lounge.rect(1, 1, 1, 2), 0.8, { prop: 'desk' });
  d.turn('+z', QUAY);
  d.ramp(8, 4, { floor: 'asphalt', wall: 'fence' });

  // The Hendersons' front yard: inflatable Santas, the fireworks going off across it on the beat, and the neighbor out in his bathrobe.
  const garden = d.room(19, 13, { floor: 'snow', wall: 'fence' });
  for (const k of [2, 7, 12]) g.block(...garden.rect(k, 2, garden.back * 6 - (garden.back > 0 ? 1 : 0), 2), 0.9, { prop: 'inflatable' });
  g.pyro(...across(garden, 5, { beats: 4 }));
  g.pyro(...across(garden, 10, { beats: 4, offset: 0.5 }));
  g.pyro(...across(garden, 15, { beats: 4 }));
  g.foe('girl', ...garden.tile(3, 2), { range: 3 }).foe('neighbor', ...garden.tile(8, -1), { range: 2 }).foe('neighbor', ...garden.tile(13, 2), { range: 2 });
  g.pick(...garden.tile(1, 0), 10).pick(...garden.tile(7, 3), 10).pick(...garden.tile(12, -2), 10).pick(...garden.tile(18, 0), 10);
  g.tape(...garden.tile(17, 4));
  for (const k of [4, 14]) beacon(garden, k, k === 4 ? HARBOR[3] : HARBOR[0]);
  sign(garden, 9.5, 'HO HO HO', HARBOR[2], 0.5);
  d.hall(2, { floor: 'asphalt', wall: 'fence' });
  d.turn('+x', { floor: 'snow', wall: 'fence' });

  // The driveways: ice on all of them, sliding everything out toward the edge; a sleigh parked on a lawn, a snowman, the mail.
  const bondi = d.ledge(22, { width: 5, floor: 'snow', wallTex: 'clapboard' });
  const rip = frontHeading(bondi);
  g.belt(...bondi.rect(3, 4, bondi.lo, 5), rip);
  g.belt(...bondi.rect(11, 4, bondi.lo, 5), rip);
  g.block(...bondi.rect(8, 2, bondi.back * 2, 1), 0.9, { prop: 'sleigh' });
  g.block(...bondi.rect(17, 2, bondi.back * 2, 1), 0.9, { prop: 'presents' });
  g.foe('snowman', ...bondi.tile(10, 0), { range: 2 });
  g.foe('mailcarrier', ...bondi.tile(20, 0), { range: 2 });
  g.pick(...bondi.tile(2, bondi.back), 5).pick(...bondi.tile(9, -bondi.back), 5).pick(...bondi.tile(16, -bondi.back), 10);
  g.lighter(...bondi.tile(21, -bondi.back));
  sign(bondi, 7, 'ICY!', HARBOR[1], 0.5);
  sign(bondi, 14, 'SALT THE DRIVEWAY', '#ffd23a', 0.32);
  d.turn('+z', QUAY);
  d.hall(2, QUAY);

  // The garage party at number 12: presents piled up, a gingerbread house for the cocoa, the backstage pass by it, the neighbors arguing.
  const club = d.room(17, 13, { floor: 'concrete', wall: 'clapboard' });
  for (const [a, b] of [[3, -4], [3, 4], [13, -4], [13, 4]]) g.pillar(...club.tile(a, b), 1.3, { prop: 'presents' });
  g.block(...club.rect(7, 3, club.back * 6, 1), 1.3, { prop: 'gingerbread' });
  g.pass(...club.tile(5, 3));
  g.foe('neighbor', ...club.tile(12, -2), { range: 3 }).foe('turkey', ...club.tile(14, 2), { range: 4 }).foe('oldwoman', ...club.tile(5, -2), { range: 4 });
  g.pick(...club.tile(1, 0), 10).pick(...club.tile(11, -3), 10).pick(...club.tile(16, 3), 10);
  g.present(...club.tile(16, -5), 70);
  wash(g, club, [HARBOR[1], HARBOR[2]], { cans: 3, program: 'static' });
  sign(club, 4, 'COCOA BAR', HARBOR[3], 0.45);
  const wall = branch(d, club, 11, 'front', 7);
  const back = wall.hall(5, { floor: 'concrete', wall: 'clapboard' });
  flat(g, back, 3, { look: 'drywall', breakAt: 6.5 });
  const shed = wall.room(5, 5, { floor: 'planks', wall: 'timber' });
  g.globe(...shed.tile(3, 0));
  // Out of the back of the garage, along the fence over the yard where the light strings are down and live, a crow on it: the last globe, in the treehouse.
  const pool = branch(d, club, 3, 'front', 7);
  const rocks = pool.bridge(6, { floor: 'planks' });
  g.zap(...rocks.rect(0, 6, rocks.lo - 2, 5), pool.h - 1.8, { fill: true });
  g.foe('crow', ...rocks.tile(3, 0), { path: [rocks.tile(1, 0), rocks.tile(4, 0)] });
  const rockpool = pool.room(5, 5, { floor: 'planks', wall: 'fence' });
  g.globe(...rockpool.tile(2, 0));
  const door = d.hall(4, QUAY);
  barred(g, door, 2);
  d.hall(2, QUAY);
  d.exit(3);
  return g;
}
