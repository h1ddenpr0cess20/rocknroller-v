import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, flat, loop, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 6: The Rooftops, the eighteenth of December. The show tonight is in
 * the ballroom of the old hotel, and the streets are solid with shoppers,
 * so Rock goes over the top. Down off the belfry onto the roofs of the old
 * town, the chimneys smoking, Santa up here early on a recce; across the
 * gap between the buildings on a sleigh over the power lines; along the
 * gutter at the edge, and a sleigh out to the church tower; across the
 * hotel's roof terrace, where the chimney pots puff on the beat; along the
 * attic, presents coming down through the trapdoors from the sorting room;
 * the flat with the fire lit and a backstage pass on the mantel; past the
 * door for the Nice List, and into the ballroom where the office party is
 * and the band's gear is set up. Good King Wenceslas looked out. He should
 * have looked up.
 */

/** The roofs at night: lamplight, the snow's blue, a ribbon red, the star's gold. */
const LUMIERE = ['#ffd890', '#5a8ad8', '#e8303a', '#ffc84a'];

export const ROOFTOPS = {
  name: 'The Rooftops', act: 6, tempo: 132,
  intro: 'The eighteenth of December. The streets are solid with shoppers. Rock goes over the top.',
  palette: {
    tiles: ['#a85a3a', '#984e32', '#5a7a9a', '#8a4a2e'],
    walls: ['#8a5a48', '#7a4e3e', '#5a7a9a', '#9a6a56'],
    ambient: [0.96, 0.96, 1.04], lamp: '#ffd8a0', trap: '#2a2a2e', lift: '#8a0c16', exit: '#ffd23a', sticky: '#4a6a8a', zapHue: 0.6, vary: 0.06,
  },
  look: {
    country: 'December 18', poster: '#1e4a9a', grade: 'eve', weather: 'snow', voice: 'merry', theme: 'wenceslas',
    floor: 'terracotta', wall: 'brick', lamp: 'bulb', crusher: 'present', lift: 'sleigh', pyro: 'smoke', gate: 'border',
    hemi: ['#c8c4e8', '#3a3448', 1.1], key: '#e8e8ff', keyK: 1.05, lantern: '#ffe2b8',
    skyColors: ['#03040e', '#080c24', '#14183a', '#262a50', '#3a3a62'], stars: true, skyline: '#0a0a14', horizon: 'city',
    reflect: LUMIERE, ceiling: '#1a1e30',
    rig: { colors: LUMIERE, program: 'static', every: 4 },
  },
};

export function rooftops() {
  const g = new Venue({ ...ROOFTOPS, cols: 130, rows: 126 });
  const sign = (p, along, text, color = LUMIERE[3], size = 0.6, height = 1.6) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const STREET = { floor: 'terracotta', wall: 'brick' };

  // The belfry: the bells, the whole town below, lit up for Christmas.
  g.room(2, 4, 5, 5, 70, { lamps: 3, floor: 'planks', wall: 'stone' });
  g.start = { x: 4, z: 6 };
  g.light('klieg', 3, 8, { yaw: 0.9, sweep: 0.8, shift: 0 });
  const d = digger(g, { x: 7, z: 6, h: 70, heading: '+x' });
  const steps = d.hall(10, { floor: 'planks', wall: 'stone' });
  g.pick(...steps.tile(2, 0), 5).pick(...steps.tile(4, 0), 5).pick(...steps.tile(6, 1), 5);
  g.foe('boy', ...steps.tile(7, -1), { range: 4 });
  sign(steps, 4, 'BELFRY', LUMIERE[3], 0.45);
  d.turn('+z', { floor: 'planks', wall: 'stone' });
  d.hall(3, { floor: 'terracotta', wall: 'stone' });

  // The roofs of the old town: the chimneys smoking, the lamps lit below, Santa up here early on a recce, an elf with the map.
  const street = d.room(20, 9, STREET);
  for (const k of [3, 9, 15]) g.light('streetlamp', ...street.tile(k, -street.back * 3), { height: 2.4 });
  g.bumper(...street.tile(6, -street.back * 3), { radius: 0.4, look: 'snowman' });
  g.bumper(...street.tile(13, -street.back * 3), { radius: 0.4, look: 'snowman' });
  for (const k of [2, 5, 12, 16]) g.pillar(...backTile(street, k), 0.8, { prop: 'chimney' });
  g.foe('santa', ...street.tile(4, 0), { range: 6 }).foe('elf', ...street.tile(10, 1), { range: 6 });
  g.foe('elf', ...street.tile(14, -1), { range: 6 }).foe('girl', ...street.tile(18, 1), { range: 5 });
  g.foe('crow', ...street.tile(8, 0), { path: loop(street, 2, 2, 14) });
  g.pick(...street.tile(2, 2), 10).pick(...street.tile(8, -2), 10).pick(...street.tile(12, 3), 10).pick(...street.tile(16, 0), 10);
  sign(street, 5, 'NOEL', LUMIERE[2], 0.6);
  sign(street, 13, 'HOTEL', '#ff5a3a', 0.55);
  // Through a skylight boarded over for the winter: an attic, and a snow globe on the sill.
  const fake = branch(d, street, 8, 'back', 5);
  const shop = fake.hall(5, { wall: 'brick', floor: 'planks' });
  flat(g, shop, 1, { look: 'wood' });
  const attic = fake.room(5, 5, { wall: 'wallpaper', floor: 'planks' });
  g.globe(...attic.tile(3, 0));
  g.pick(...attic.tile(1, -1), 10).pick(...attic.tile(1, 1), 10);
  d.turn('+x', STREET);

  // The gap between the buildings: the power lines strung across it, and a sleigh the only way over.
  const platform = d.hall(5, { floor: 'plate', wall: 'brick' });
  g.pick(...platform.tile(1, 0), 5).pick(...platform.tile(3, 0), 5);
  const flood = d.ferry(12, { size: 3, period: 8 });
  g.zap(...flood.rect(0, 12, flood.lo - 2, 7), d.h - 1.8, { fill: true });
  d.hall(2, { floor: 'plate', wall: 'brick' });
  d.turn('+z', { floor: 'plate', wall: 'brick' });
  d.stairs(3, 1.5, { wall: 'brick' });

  // The gutter: along the edge of the roofs, the chimney stacks, and a sleigh out to the church tower.
  const quay = d.ledge(20, { width: 4, wallTex: 'brick', floor: 'terracotta' });
  g.foe('mailcarrier', ...quay.tile(5, 0), { range: 4 }).foe('crow', ...quay.tile(12, 0), { path: [quay.tile(8, -1), quay.tile(17, -1)] });
  g.pick(...quay.tile(3, quay.back), 5).pick(...quay.tile(9, quay.back), 10).pick(...quay.tile(16, quay.back), 5);
  for (const k of [6, 13]) g.pillar(...backTile(quay, k), 0.9, { prop: 'chimney' });
  sign(quay, 4, 'ROOF', '#7ad8ff', 0.5);
  g.light('marquee', ...wallTile(quay, 10.5), { text: 'SLEIGHS', color: '#ffd890', size: 0.45, height: 1.6 });
  const isle = branch(d, quay, 11, 'front', 2);
  isle.ferry(9, { size: 3, period: 7 });
  const island = isle.room(5, 5, { floor: 'planks', wall: 'stone' });
  g.globe(...island.tile(2, 0));
  g.pick(...island.tile(3, -1), 10).pick(...island.tile(3, 1), 10);
  d.turn('+x', { wall: 'brick' });
  d.hall(3, { wall: 'brick', floor: 'terracotta' });

  // The hotel's roof terrace: the seating along the back, the chimney pots puffing soot across the way on the beat.
  const garden = d.room(15, 11, { floor: 'snow', wall: 'brick' });
  g.block(...garden.rect(2, 11, garden.back * 5 - (garden.back > 0 ? 1 : 0), 2), 1.4, { prop: 'stands', sturdy: true });
  for (const [along, offset] of [[5, 0], [9, 0.5]]) {
    const [x, z, w, dd] = garden.rect(along, 1, garden.back > 0 ? garden.lo : garden.lo + 2, garden.width - 2);
    g.pyro(x, z, { w, d: dd, beats: 8, offset });
  }
  g.foe('elf', ...garden.tile(7, -2), { range: 3 });
  g.pick(...garden.tile(3, -2), 10).pick(...garden.tile(7, -3), 5).pick(...garden.tile(11, -2), 10);
  g.tape(...garden.tile(13, -3));
  wash(g, garden, ['#ffd890', '#5a8ad8'], { cans: 2, program: 'pulse', every: 2 });
  d.hall(3, { wall: 'brick', floor: 'planks' });
  d.turn('+z', { wall: 'brick', floor: 'planks' });

  // The attic: the long room under the roof, and the presents coming down through the trapdoors from the sorting room over it.
  const gallery = d.hall(18, { width: 5, wall: 'timber', floor: 'planks' });
  g.drop(...across(gallery, 5, { beats: 8 }));
  g.drop(...across(gallery, 12, { beats: 8, offset: 0.5 }));
  g.block(...gallery.rect(8, 2, gallery.back * 2, 1), 0.8, { prop: 'presents' });
  g.foe('influencer', ...gallery.tile(16, -1), { range: 3 });
  g.pick(...gallery.tile(2, 0), 5).pick(...gallery.tile(7, -1), 5).pick(...gallery.tile(15, 1), 10);
  sign(gallery, 3, 'ATTIC', LUMIERE[3], 0.6, 1.8);
  sign(gallery, 15, 'STAIRS', '#3ae88a', 0.5, 1.8);
  // The flat off the attic: the fire lit, the stockings up, the backstage pass on a table, and the toddler still awake.
  const lunch = branch(d, gallery, 9, 'front', 3);
  lunch.hall(3, { wall: 'timber' });
  const cafe = lunch.room(7, 9, { floor: 'carpet', wall: 'wallpaper' });
  g.pass(...cafe.tile(4, 0));
  g.foe('toddlerboy', ...cafe.tile(2, 2), { range: 4 });
  g.block(...cafe.rect(5, 2, -3, 1), 0.85, { prop: 'fireplace' });
  g.pick(...cafe.tile(5, 3), 10).lighter(...cafe.tile(1, -3));
  g.light('festoon', ...cafe.tile(0, -4), { to: [6 * cafe.dir[0] + 8 * cafe.across[0], 6 * cafe.dir[1] + 8 * cafe.across[1]], colors: ['#ffd890', '#ff9a5a', '#fff4e0'], height: 2.2 });
  const door = d.hall(4, { wall: 'timber' });
  barred(g, door, 2);
  sign(door, 0.5, 'NICE LIST', '#ff5a3a', 0.4, 1.6);
  d.turn('+x', { wall: 'curtain' });
  d.hall(3, { wall: 'curtain', floor: 'planks' });

  // The ballroom: the office party at the little tables, the tree in the corner, the band's gear on stage.
  const cabaret = d.room(15, 13, { floor: 'planks', wall: 'curtain' });
  for (const b of [-4, 2]) g.block(...cabaret.rect(3, 4, b, 2), 0.7, { prop: 'cafe' });
  g.block(...cabaret.rect(9, 3, -4, 2), 1.0, { prop: 'piano' });
  g.foe('fan', ...cabaret.tile(6, 0), { range: 5 }).foe('influencer', ...cabaret.tile(12, 3), { range: 5 });
  g.pick(...cabaret.tile(2, 0), 10).pick(...cabaret.tile(8, 5), 10).pick(...cabaret.tile(13, -1), 10);
  g.present(...cabaret.tile(13, 5), 60);
  g.tape(...cabaret.tile(11, -5));
  wash(g, cabaret, ['#e8303a', '#ffd890'], { cans: 2, program: 'chase' });
  sign(cabaret, 7, 'PARTY!', '#ff3a6a', 0.7, 1.9);
  // Behind the stage's painted backdrop, a winter scene: the last snow globe.
  const sky = branch(d, cabaret, 11, 'back', 6);
  const skyHall = sky.hall(6, { wall: 'flats' });
  flat(g, skyHall, 1, { breakAt: 6.5, look: 'backdrop' });
  const nook = sky.room(5, 5, { wall: 'flats' });
  g.globe(...nook.tile(3, 0));
  g.present(...nook.tile(1, 1), 70);
  d.hall(3, { wall: 'curtain' });
  d.turn('+z', { wall: 'brick' });
  d.ramp(6, 2.5, { wall: 'brick' });
  const back = d.room(9, 9, STREET);
  g.foe('mailcarrier', ...back.tile(4, 0), { range: 4 });
  g.light('klieg', ...back.tile(7, back.back * 3), { yaw: 0.6, sweep: 0.9, shift: 2 });
  d.hall(2, STREET);
  d.exit(3);
  return g;
}
