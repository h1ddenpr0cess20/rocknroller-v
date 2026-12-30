import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, flat, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 5: The Sorting Office, the seventeenth of December, the last posting
 * day before Christmas. The show is in the canteen, for the night shift,
 * and the only way in is the way the parcels go. Off the roof of the
 * loading bay and down the ramp into the yard, the vans backed up and the
 * mail carriers running; into the sorting hall, the belts carrying
 * everything off to the side, the sacks coming down off the gantries on the
 * beat (the dead letter office behind a partition, a snow globe in it); the
 * postmaster's office, a backstage pass in the in-tray; along the long
 * pigeonhole aisle on a belt; through the cage, down the parcel chute into
 * the boiler room, the pipes letting off steam across the way; across the
 * loading pit on a mail trolley; and up into the canteen. The First Noel,
 * in three, at a gallop.
 */

/** The sorting office by night: strip-light white, post-box red, parcel-tape brown, a lamp's amber. */
const POST = ['#f4f0e4', '#d8202a', '#b8885a', '#ffb84a'];

export const SORTING = {
  name: 'The Sorting Office', act: 5, tempo: 150,
  intro: 'The seventeenth of December. The last posting day. The show is in the canteen for the night shift, and Rock goes the way the parcels go.',
  palette: {
    tiles: ['#a8a49c', '#98948c', '#d8202a', '#8a867e'],
    walls: ['#c8c0b0', '#b8b0a0', '#d8202a', '#a8a090'],
    ambient: [1.02, 1.0, 0.96], lamp: '#fff4e0', trap: '#2a2420', lift: '#d8202a', exit: '#ffd23a', zap: '#fff4c0', zapHue: 0.15, vary: 0.05,
  },
  look: {
    country: 'December 17', poster: '#d8202a', grade: 'warm', weather: 'snow', voice: 'merry', theme: 'noel',
    floor: 'concrete', wall: 'block', lamp: 'bulb', crusher: 'present', lift: 'flatcar', pyro: 'steam', gate: 'bars',
    hemi: ['#e8e4dc', '#3a3430', 1.05], key: '#fff4e4', keyK: 1.05, lantern: '#ffe8c8',
    skyColors: ['#04060e', '#0a0e1e', '#141a30', '#222a44', '#343c58'], stars: true, skyline: '#08080e', horizon: 'city',
    reflect: POST, ceiling: '#2a2a30',
    rig: { colors: POST.slice(0, 2), program: 'chase', every: 2 },
  },
};

export function sorting() {
  const g = new Venue({ ...SORTING, cols: 140, rows: 140 });
  const sign = (p, along, text, color = POST[1], size = 0.5, height = 1.6) => g.light('neon', ...wallTile(p, along), { text, color, height, size });
  const YARD = { floor: 'asphalt', wall: 'block' };
  const HALL = { floor: 'concrete', wall: 'block' };

  // The roof of the loading bay, the snow on it, the yard's lights below.
  g.room(2, 4, 5, 5, 70, { lamps: 3, floor: 'snow', wall: 'block' });
  g.start = { x: 4, z: 6 };
  const d = digger(g, { x: 7, z: 6, h: 70, heading: '+x' });
  const roof = d.hall(5, { floor: 'snow', wall: 'block' });
  g.pick(...roof.tile(1, 0), 5).pick(...roof.tile(3, 0), 5);
  // Down the ramp the vans come up, into the yard.
  const ramp = d.ramp(8, 4, { width: 5, ...YARD });
  g.pick(...ramp.tile(2, 0), 5).pick(...ramp.tile(5, 0), 5).pick(...ramp.tile(7, 1), 10);
  d.hall(2, YARD);
  d.turn('+z', YARD);
  d.hall(2, YARD);

  // The yard: the vans backed up to the doors, the mail carriers running between them.
  const yard = d.room(15, 11, YARD);
  for (const k of [3, 9]) g.block(...yard.rect(k, 3, yard.back * 4 - (yard.back > 0 ? 1 : 0), 2), 1.6, { prop: 'van', sturdy: true });
  g.foe('mailcarrier', ...yard.tile(5, 1), { range: 6 }).foe('mailcarrier', ...yard.tile(11, -2), { range: 5 });
  g.foe('crow', ...yard.tile(7, 0), { path: [yard.tile(2, -3), yard.tile(13, -3), yard.tile(13, 3), yard.tile(2, 3)] });
  g.pick(...yard.tile(2, -3), 10).pick(...yard.tile(7, 3), 10).pick(...yard.tile(13, 0), 10);
  g.present(...yard.tile(13, -4), 50);
  g.light('streetlamp', ...wallTile(yard, 2), { height: 2.4 });
  g.light('streetlamp', ...wallTile(yard, 12), { height: 2.4 });
  sign(yard, 7, 'NORTHERN POST', POST[1], 0.42, 1.8);
  d.hall(5, HALL);
  d.turn('+x', HALL);
  d.hall(2, HALL);

  // The sorting hall: the belts carrying everything off to the side, sacks coming down off the gantries.
  const hall = d.room(19, 13, HALL);
  g.belt(...hall.rect(4, 3, hall.lo, 5), hall.heading === '+x' ? '+z' : '+x');
  g.belt(...hall.rect(12, 3, hall.lo + 8, 5), hall.heading === '+x' ? '-z' : '-x');
  for (const [along, b, offset] of [[8, 0, 0], [15, 0, 0.5]]) g.drop(...hall.tile(along, b), { w: hall.dir[0] ? 1 : 3, d: hall.dir[0] ? 3 : 1, beats: 3, offset });
  g.block(...hall.rect(1, 3, hall.back * 5, 2), 1.2, { prop: 'racking' });
  g.block(...hall.rect(16, 2, -hall.back * 6, 1), 0.9, { prop: 'crate' });
  g.foe('mailcarrier', ...hall.tile(6, 2), { range: 6 }).foe('elf', ...hall.tile(11, -3), { range: 6 }).foe('tinbot', ...hall.tile(16, 3), { range: 4 });
  g.pick(...hall.tile(2, 0), 10).pick(...hall.tile(10, 5), 10).pick(...hall.tile(17, -4), 10);
  g.tape(...hall.tile(18, 5));
  wash(g, hall, [POST[0], POST[1]], { cans: 3, program: 'chase', every: 3 });
  sign(hall, 9.5, 'SORTING', POST[3], 0.5, 1.9);
  // The dead letter office, behind a partition at the back: the first snow globe.
  const dead = branch(d, hall, 5, 'back', 7);
  const part = dead.hall(5, HALL);
  flat(g, part, 3, { look: 'drywall' });
  const letters = dead.room(5, 5, { floor: 'carpet', wall: 'wallpaper' });
  g.globe(...letters.tile(3, 0));
  g.block(...letters.rect(1, 1, -2, 2), 0.9, { prop: 'cabinet' });
  // The postmaster's office, off the front: the backstage pass in the in-tray.
  const office = branch(d, hall, 14, 'front', 7);
  office.hall(3, HALL);
  const desk = office.room(7, 7, { floor: 'carpet', wall: 'wallpaper' });
  g.pass(...desk.tile(4, 0));
  g.block(...desk.rect(5, 1, 2, 2), 0.8, { prop: 'desk' });
  g.foe('security', ...desk.tile(2, -2), { range: 3 });
  g.tape(...desk.tile(6, -2));
  d.hall(2, HALL);

  // The pigeonhole aisle: a long belt carrying Rock along it, the pigeonholes up both sides, a mail carrier coming the other way.
  const aisle = d.hall(18, { width: 5, ...HALL });
  g.belt(...aisle.rect(2, 12, aisle.lo + 1, 3), aisle.heading);
  for (const k of [3, 7, 11, 15]) g.pillar(...backTile(aisle, k), 1.4, { prop: 'lockers' });
  g.foe('mailcarrier', ...aisle.tile(14, 0), { range: 4 });
  g.foe('drone', ...aisle.tile(9, 0), { path: [aisle.tile(3, 2), aisle.tile(16, 2)] });
  g.pick(...aisle.tile(4, 0), 5).pick(...aisle.tile(7, 0), 5).pick(...aisle.tile(10, 0), 5).pick(...aisle.tile(13, 0), 5).pick(...aisle.tile(16, 0), 10);
  sign(aisle, 9, 'FIRST CLASS', POST[1], 0.45);
  // Through the cage, where the registered post is kept.
  const cage = d.hall(5, HALL);
  barred(g, cage, 2);
  d.turn('+z', HALL);

  // Down the parcel chute.
  d.hall(2, HALL);
  d.chute(10, 6, { width: 3, floor: 'plate' });
  d.hall(2, { floor: 'plate', wall: 'block' });

  // The boiler room: the pipes letting off steam across the way on the beat, a lighter on the boiler, the second globe behind the coal.
  const boiler = d.hall(14, { width: 5, floor: 'plate', wall: 'block' });
  g.pyro(...across(boiler, 4, { beats: 3 }));
  g.pyro(...across(boiler, 9, { beats: 3, offset: 0.5 }));
  g.pillar(...backTile(boiler, 7), 1.4, { prop: 'boiler' });
  g.foe('goblin', ...boiler.tile(12, 0), { range: 3 });
  g.pick(...boiler.tile(2, 0), 5).pick(...boiler.tile(6, -1), 10).pick(...boiler.tile(11, 1), 10);
  g.lighter(...boiler.tile(13, -2));
  g.light('par', ...wallTile(boiler, 6), { colors: ['#ff8a3a', '#ffd06a'], program: 'pulse', every: 3, glow: 0.8, reach: 7, height: 1.4 });
  const coal = branch(d, boiler, 11, 'front', 3);
  const heap = coal.hall(5, { floor: 'dirt', wall: 'block' });
  flat(g, heap, 3, { look: 'stone', breakAt: 6.5 });
  const bunker = coal.room(5, 5, { floor: 'dirt', wall: 'block' });
  g.globe(...bunker.tile(3, 0));
  g.present(...bunker.tile(1, 1), 60);
  d.turn('+x', { floor: 'plate', wall: 'block' });

  // Across the loading pit on a mail trolley.
  const dock = d.hall(4, { floor: 'plate', wall: 'block' });
  g.foe('elf', ...dock.tile(2, 0), { range: 3 });
  d.ferry(12, { size: 3, period: 7 });
  d.hall(3, HALL);
  d.hall(2, { floor: 'checker', wall: 'wallpaper' });

  // The canteen: the night shift, the tea urn, the tables pushed back for the band, and the last globe in the larder behind the hatch.
  const canteen = d.room(17, 13, { floor: 'checker', wall: 'wallpaper' });
  for (const [a, b] of [[3, -4], [3, 4], [9, -4], [13, 4]]) g.pillar(...canteen.tile(a, b), 0.8, { prop: 'table' });
  g.block(...canteen.rect(14, 2, canteen.back * 5 - (canteen.back > 0 ? 1 : 0), 2), 1.6, { prop: 'xmastree', sturdy: true, lights: 'warm' });
  g.foe('mailcarrier', ...canteen.tile(6, 2), { range: 6 }).foe('santa', ...canteen.tile(11, -2), { range: 5 }).foe('oldwoman', ...canteen.tile(15, 3), { range: 4 });
  g.pick(...canteen.tile(2, 0), 10).pick(...canteen.tile(8, 3), 10).pick(...canteen.tile(14, -3), 10);
  wash(g, canteen, [POST[3], POST[1]], { cans: 2, program: 'static' });
  g.light('festoon', ...canteen.tile(1, -5), { to: [15 * canteen.dir[0] + 10 * canteen.across[0], 15 * canteen.dir[1] + 10 * canteen.across[1]], colors: [POST[1], '#2aa050', POST[3]], height: 2.6 });
  sign(canteen, 4, 'CANTEEN', POST[3], 0.5, 1.8);
  const larder = branch(d, canteen, 9, 'back', 7);
  const hatch = larder.hall(5, { floor: 'checker', wall: 'wallpaper' });
  flat(g, hatch, 3, { look: 'wood' });
  const pantry = larder.room(5, 5, { floor: 'checker', wall: 'block' });
  g.globe(...pantry.tile(3, 0));
  d.hall(3, { floor: 'checker', wall: 'wallpaper' });
  d.exit(3);
  return g;
}
