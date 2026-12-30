import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, center, flat, loop, toBack, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 4: The Toy Workshop at the North Pole, the sixteenth of December,
 * nine days to go and the elves on double shifts. Up the path from the
 * landing strip into the wrapping room, benches in rows and an elf at every
 * one of them (a snow globe in the back office with the Naughty List,
 * behind the curtain); down to the stables, and across the ice in a sleigh;
 * along the factory floor, the stamping presses coming down on the beat;
 * the foreman's office, a backstage pass on the desk and a globe behind
 * the crates; through the paint shop, where somebody has spilled the glue
 * and a wind-up robot has got loose; through the gate into the testing
 * hall, the welders' sparks going across the way on the beat, and over the
 * live wires of the light-testing pit to the stockroom, where the last globe
 * is. We Wish You a Merry Christmas, in three-four and very loud.
 */

/** The workshop by lamplight: lamp gold, elf green, a ribbon's red, the sparks' white-blue. */
const DESERT = ['#ffc070', '#2ad06a', '#e8202a', '#a8d8ff'];

export const WORKSHOP = {
  name: 'The Toy Workshop', act: 4, tempo: 138,
  intro: 'The sixteenth of December, the North Pole. Nine days to go, the elves on double shifts, and the show is in the testing hall.',
  palette: {
    tiles: ['#b8906a', '#a8805a', '#c8102e', '#9a7452'],
    walls: ['#8a5a3a', '#7a4e32', '#1f7a40', '#6a4428'],
    ambient: [1.06, 0.98, 0.9], lamp: '#ffc070', trap: '#2a1a10', lift: '#8a0c16', exit: '#ffd23a', sticky: '#e8e0d0', zapHue: 0.15, vary: 0.07,
  },
  look: {
    country: 'December 16', poster: '#1f7a40', grade: 'warm', weather: 'snow', voice: 'merry', theme: 'wish',
    floor: 'planks', wall: 'timber', lamp: 'bulb', crusher: 'anvil', lift: 'sleigh', pyro: 'sparks', gate: 'bars',
    hemi: ['#ffe8d0', '#4a2a18', 1.1], key: '#ffe8c8', keyK: 1.1, lantern: '#ffd8a8',
    skyColors: ['#020610', '#06102a', '#0a2a3a', '#1a5a4a', '#3a8a6a'], stars: true, skyline: '#06080e', horizon: 'peaks',
    reflect: DESERT, ceiling: '#2a1a10',
    rig: { colors: DESERT, program: 'static', every: 4 },
  },
};

export function workshop() {
  const g = new Venue({ ...WORKSHOP, cols: 120, rows: 130 });
  const sign = (p, along, text, color = DESERT[2], size = 0.55, height = 1.6) => g.light('marquee', ...wallTile(p, along), { text, color, height, size });
  const torch = (p, along) => g.light('bulb', ...wallTile(p, along), { color: '#ffb070' });
  const TOMB = { floor: 'planks', wall: 'brick' };
  const SNOW = { floor: 'snow', wall: 'timber' };

  // The path up from the landing strip, into the wrapping room.
  g.room(2, 4, 5, 5, 84, { lamps: 3, ...SNOW });
  g.start = { x: 4, z: 6 };
  const d = digger(g, { x: 7, z: 6, h: 84, heading: '+x' });
  const lane = d.hall(6, SNOW);
  g.pick(...lane.tile(1, 0), 5).pick(...lane.tile(3, 0), 5).pick(...lane.tile(5, 0), 5);
  d.turn('+z', SNOW);
  d.hall(2, { floor: 'planks', wall: 'timber' });

  // The wrapping room: benches in rows, an elf at every one, lights strung over it all, and the turkey that got in loose underfoot.
  const bazaar = d.room(17, 13, { floor: 'planks', wall: 'timber' });
  for (const [a, b] of [[3, -4], [3, -1], [3, 2], [8, -3], [8, 1], [8, 4], [13, -4], [13, 0], [13, 3]]) g.pillar(...bazaar.tile(a, b), 0.9, { prop: 'workbench' });
  g.foe('elf', ...bazaar.tile(5, 2), { range: 6 }).foe('elf', ...bazaar.tile(10, -2), { range: 6 }).foe('elf', ...bazaar.tile(15, 4), { range: 5 });
  g.foe('turkey', ...bazaar.tile(9, 0), { path: loop(bazaar, 1) });
  g.pick(...bazaar.tile(1, 0), 10).pick(...bazaar.tile(6, -5), 10).pick(...bazaar.tile(11, 5), 10).pick(...bazaar.tile(16, -2), 10);
  g.light('festoon', ...bazaar.tile(0, -6), { to: [16 * bazaar.dir[0] + 12 * bazaar.across[0], 16 * bazaar.dir[1] + 12 * bazaar.across[1]], colors: DESERT, height: 2.6 });
  g.light('par', ...wallTile(bazaar, 8), { colors: [DESERT[0]], program: 'static', glow: 0.6, reach: 7, aim: toBack(bazaar).map((v) => -4 * v), height: 1.4 });
  sign(bazaar, 4, 'WRAP!', DESERT[2], 0.5);
  // The back office, off the side of the wrapping room, behind a curtain, the Naughty List on the wall: the first snow globe.
  const jeweller = branch(d, bazaar, 10, 'front', 7);
  const cloth = jeweller.hall(5, { floor: 'carpet', wall: 'wallpaper' });
  flat(g, cloth, 3, { look: 'curtain' });
  const vault = jeweller.room(5, 5, { floor: 'carpet', wall: 'wallpaper' });
  g.globe(...vault.tile(3, 0));
  g.pillar(...vault.tile(3, 2), 0.7, { prop: 'presents' });
  g.pick(...vault.tile(1, -1), 10);
  d.hall(2, { floor: 'planks', wall: 'timber' });
  d.stairs(3, 1.5, { wall: 'timber' });

  // The stables: the loading stage, candy canes, a sleigh across the ice to the factory.
  const bank = d.room(9, 13, { floor: 'planks', wall: 'fence' });
  for (const k of [2, 6]) torch(bank, k);
  g.bumper(...bank.tile(3, 3), { radius: 0.45, look: 'cane' });
  g.foe('snowman', ...bank.tile(4, -2), { range: 5 });
  g.pick(...bank.tile(2, -3), 10).pick(...bank.tile(6, 4), 10);
  g.light('chandelier', ...center(bank), { height: 3.2, radius: 4, color: '#ffc890' });
  d.hall(4, { floor: 'planks', wall: 'fence' });
  d.ferry(10, { size: 3, period: 8 });
  d.hall(3, { floor: 'plate', wall: 'brick' });
  d.turn('+x', { floor: 'plate', wall: 'brick' });

  // The factory floor: the line down the middle of it, and the stamping presses coming down on the beat.
  const quarry = d.hall(18, { width: 7, floor: 'plate', wall: 'brick' });
  for (const [along, offset] of [[5, 0], [10, 0.33], [15, 0.66]]) {
    const [x, z, w, dd] = quarry.rect(along, 2, quarry.back > 0 ? quarry.lo : quarry.lo + 1, quarry.width - 1);
    g.drop(x, z, { w, d: dd, beats: 4, offset });
  }
  g.block(...quarry.rect(3, 12, quarry.back * 3, 1), 0.8, { prop: 'presents' });
  g.foe('tinbot', ...quarry.tile(12, -1), { range: 4 });
  g.pick(...quarry.tile(2, 0), 5).pick(...quarry.tile(8, -2), 5).pick(...quarry.tile(13, 2), 10);
  g.tape(...quarry.tile(17, -2));
  for (const k of [3, 8, 13]) torch(quarry, k);
  d.turn('+z', { floor: 'planks', wall: 'timber' });
  d.hall(2, { floor: 'planks', wall: 'timber' });

  // The foreman's office: crates of finished toys, the backstage pass on the desk, and a wall of crates with something behind it.
  const tent = d.room(13, 11, { floor: 'carpet', wall: 'timber' });
  for (const k of [1, 2, 3, 9, 10, 11]) g.pillar(...backTile(tent, k), 0.9, { prop: 'crate' });
  g.block(...tent.rect(6, 2, 2, 1), 0.8, { prop: 'desk' });
  g.pass(...tent.tile(8, 3));
  g.foe('santa', ...tent.tile(5, -2), { range: 5 }).foe('elf', ...tent.tile(10, 3), { range: 4 });
  g.pick(...tent.tile(2, 2), 10).pick(...tent.tile(11, -3), 10);
  torch(tent, 6);
  // Behind the crates: the returns pile, and the second snow globe.
  const dig = branch(d, tent, 6, 'back', 6);
  const crates = dig.hall(5, { floor: 'planks', wall: 'timber' });
  flat(g, crates, 3, { look: 'wood' });
  const trench = dig.room(5, 5, { floor: 'planks', wall: 'timber' });
  g.globe(...trench.tile(3, 0));
  g.present(...trench.tile(1, 1), 60);
  d.hall(2, { floor: 'planks', wall: 'timber' });

  // The paint shop: somebody has spilled the glue (Rock sticks), and a wind-up robot has got loose.
  const dunes = d.hall(12, { width: 5, floor: 'concrete', wall: 'block' });
  g.sticky(...dunes.rect(3, 7, -2, 5));
  g.foe('tinbot', ...dunes.tile(6, 0), { range: 4 });
  g.pick(...dunes.tile(1, 0), 5).pick(...dunes.tile(11, 0), 10);
  g.lighter(...dunes.tile(11, 1));
  sign(dunes, 6, 'GLUE', DESERT[3], 0.5);
  const gate = d.hall(4, TOMB);
  barred(g, gate, 2, 'bars');
  d.stairs(5, 2.5, { wall: 'brick' });
  d.turn('+x', TOMB);
  d.hall(2, TOMB);

  // The testing hall: toys piled along the walls, the welders' sparks across the way, a robot and the elves testing everything on Rock.
  const chamber = d.room(17, 13, TOMB);
  for (const k of [2, 8, 14]) g.pillar(...backTile(chamber, k), 0.6, { prop: 'presents' });
  g.pyro(...across(chamber, 5, { beats: 4 }));
  g.pyro(...across(chamber, 11, { beats: 4, offset: 0.5 }));
  g.foe('elf', ...chamber.tile(3, 3), { path: [chamber.tile(1, 4), chamber.tile(4, 4), chamber.tile(4, 2), chamber.tile(1, 2)] });
  g.foe('tinbot', ...chamber.tile(8, -2), { range: 4 });
  g.foe('santa', ...chamber.tile(14, 2), { range: 4 });
  g.pick(...chamber.tile(2, 0), 10).pick(...chamber.tile(8, 0), 10).pick(...chamber.tile(14, -3), 10);
  g.tape(...chamber.tile(9, 5));
  wash(g, chamber, [DESERT[2], DESERT[3]], { cans: 2, program: 'static' });
  // Across the light-testing pit on a plank, the live strings under it, the stockroom: the last globe.
  const pit = branch(d, chamber, 8, 'front', 7);
  const plank = pit.bridge(7, { floor: 'planks' });
  g.zap(...plank.rect(0, 7, plank.lo - 2, 5), pit.h - 1.8, { fill: true });
  g.foe('elf', ...plank.tile(3, 0), { path: [plank.tile(1, 0), plank.tile(5, 0)] });
  const treasury = pit.room(5, 5, TOMB);
  g.globe(...treasury.tile(2, 0));
  g.light('chandelier', ...center(treasury), { height: 2.8, radius: 2.5, color: '#ffd890' });
  d.hall(3, TOMB);
  d.exit(3);
  return g;
}
