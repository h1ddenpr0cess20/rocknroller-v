import { digger } from 'madness-classics/venue/dig';
import { Venue } from '../venue.js';
import { across, backTile, barred, branch, flat, wallTile, wash } from 'madness-classics/venue/helpers';

/**
 * Stop 9: The Krampus Run, the twenty-first of December, the longest
 * night of the year, in a mountain town where they still keep the old ways: tonight the Krampuses come down
 * from the hills with their chains and their bells, and the town runs. Down
 * from the top of the town; along the main street, the fire barrels lit,
 * the mulled wine spilled, the little helpers and a wolf down from the
 * forest; into the inn, and a globe through the mirror; across the
 * churchyard, the chapel with a backstage pass in it, and the goat shed;
 * under the church, where the bells come down through the floor and the
 * torches flare across the way; over the river on a skiff; and into the
 * town square, where Krampus himself is waiting, and stamps, and the
 * cobbles throw Rock back. God Rest Ye Merry Gentlemen, in E minor, and
 * nobody here is resting.
 */

/** The town on Krampusnacht: torchlight, the switch's red, the bells' gold, ember orange. */
const FIESTA = ['#ffb060', '#c8101e', '#e0b04a', '#ff6a1a'];

export const KRAMPUS = {
  name: 'The Krampus Run', act: 9, tempo: 112,
  intro: 'The twenty-first of December, the longest night of the year. Tonight the Krampuses come down from the hills. Everybody runs. Rock rolls.',
  palette: {
    tiles: ['#6a6460', '#5a5450', '#8a1018', '#7a7470'],
    walls: ['#5a4a3e', '#4a3c32', '#8a1018', '#6a5a4e'],
    ambient: [0.96, 0.88, 0.86], lamp: '#ffb060', trap: '#1a1010', lift: '#3a2a1e', exit: '#ff5a2a', sticky: '#5a1a1a', zapHue: 0.05, vary: 0.08,
  },
  look: {
    country: 'December 21', poster: '#5a0a10', grade: 'krampus', weather: 'snow', voice: 'spooked', theme: 'gentlemen',
    floor: 'cobble', wall: 'timber', lamp: 'bulb', crusher: 'bell', lift: 'skiff', gate: 'bars',
    hemi: ['#c8b0a8', '#2a1414', 1.0], key: '#ffd0b0', keyK: 1.0, lantern: '#ffb070',
    skyColors: ['#040204', '#0c0608', '#1a0a0c', '#2a0e0e', '#3a1410'], stars: true, skyline: '#060304', horizon: 'peaks',
    reflect: FIESTA, ceiling: '#1a0c0a',
    rig: { colors: FIESTA, program: 'static', every: 4 },
  },
};

export function krampusnacht() {
  const g = new Venue({ ...KRAMPUS, cols: 130, rows: 130 });
  const sign = (p, along, text, color = FIESTA[2], size = 0.55, height = 1.6) => g.light('marquee', ...wallTile(p, along), { text, color, height, size });
  const lantern = (p, along) => g.light('bulb', ...wallTile(p, along), { color: '#ff9a40' });
  const TOWN = { floor: 'cobble', wall: 'timber' };

  // The top of the town: little firs in tubs by the doors, a fire barrel, the roofs below.
  g.room(2, 4, 5, 5, 76, { lamps: 3, ...TOWN });
  g.start = { x: 4, z: 6 };
  const d = digger(g, { x: 7, z: 6, h: 76, heading: '+x' });
  const hill = d.hall(10, { width: 5, floor: 'snow', wall: 'timber' });
  for (const k of [2, 5, 8]) g.pillar(...backTile(hill, k), 1.2, { prop: 'xmastree', snow: true, lights: 'warm' });
  g.bumper(...hill.tile(4, 1), { radius: 0.45, look: 'firebarrel' });
  g.pick(...hill.tile(1, 0), 5).pick(...hill.tile(3, -1), 5).pick(...hill.tile(6, 0), 5).pick(...hill.tile(9, 1), 10);
  g.foe('goblin', ...hill.tile(7, 1), { range: 4 });
  d.turn('+z', { width: 5, ...TOWN });
  d.ramp(6, 3, { width: 5, ...TOWN });

  // The main street: the run's course, fire barrels, mulled wine spilled all over it, the little helpers and a wolf.
  const street = d.room(22, 11, { floor: 'cobble', wall: 'timber' });
  g.sticky(...street.rect(6, 9, -2, 5));
  for (const k of [3, 11, 18]) g.pillar(...backTile(street, k), 0.7, { prop: 'planter' });
  for (const [a, b] of [[4, 2], [14, -3], [19, 3]]) g.bumper(...street.tile(a, b), { radius: 0.42, look: 'firebarrel' });
  g.foe('goblin', ...street.tile(5, -3), { range: 6 }).foe('goblin', ...street.tile(16, 3), { range: 6 });
  g.foe('wolf', ...street.tile(10, 0), { range: 6 });
  g.pick(...street.tile(2, 0), 10).pick(...street.tile(8, 4), 10).pick(...street.tile(12, -4), 10).pick(...street.tile(20, 0), 10);
  for (const k of [6, 14]) lantern(street, k);
  g.light('festoon', ...street.tile(2, -5), { to: [17 * street.dir[0] + 10 * street.across[0], 17 * street.dir[1] + 10 * street.across[1]], colors: FIESTA, height: 2.4 });
  sign(street, 9, 'BEWARE', FIESTA[1], 0.5);
  sign(street, 17, 'TAVERN', FIESTA[2], 0.5);
  // Behind the tavern's wall of barrels: the first snow globe.
  const bodega = branch(d, street, 20, 'back', 6);
  const cellar = bodega.hall(5, { floor: 'planks', wall: 'stone' });
  flat(g, cellar, 1, { look: 'wood' });
  const vault = bodega.room(5, 5, { floor: 'planks', wall: 'stone' });
  g.globe(...vault.tile(3, 0));
  g.pick(...vault.tile(1, -1), 10).pick(...vault.tile(1, 1), 10);
  d.hall(5, TOWN);
  d.turn('+x', { floor: 'planks', wall: 'timber' });
  d.hall(3, { floor: 'planks', wall: 'timber' });

  // The inn: the bar down the back, the piano, the tables, the locals drinking to keep their nerve.
  const tablao = d.room(15, 11, { floor: 'planks', wall: 'timber' });
  g.block(...tablao.rect(3, 8, tablao.back * 5, 1), 0.9, { prop: 'bar' });
  g.block(...tablao.rect(2, 2, -tablao.back * 4, 1), 0.8, { prop: 'piano' });
  for (const [a, b] of [[5, 1], [8, 3], [10, -1]]) g.pillar(...tablao.tile(a, b), 0.62, { prop: 'table' });
  g.foe('tourist', ...tablao.tile(5, -2), { range: 5 }).foe('fan', ...tablao.tile(10, 2), { range: 5 });
  g.foe('neighbor', ...tablao.tile(13, -1), { range: 5 });
  g.pick(...tablao.tile(2, -3), 10).pick(...tablao.tile(9, -3), 10).pick(...tablao.tile(13, 4), 10);
  g.tape(...tablao.tile(14, 3));
  sign(tablao, 7, 'INN', '#ffd890', 0.6);
  wash(g, tablao, ['#ff8a3a', '#e8202a'], { cans: 2, program: 'static' });
  // Through the mirror at the end of the bar: the dressing room, and a snow globe.
  const back = branch(d, tablao, 12, 'back', 6);
  const mirror = back.hall(5, { floor: 'planks', wall: 'timber' });
  flat(g, mirror, 3, { look: 'glass', breakAt: 6 });
  const den = back.room(5, 5, { floor: 'planks', wall: 'timber' });
  g.globe(...den.tile(3, 0));
  g.pick(...den.tile(1, -1), 10).pick(...den.tile(1, 1), 10);
  d.hall(3, { floor: 'planks', wall: 'timber' });
  d.turn('+z', TOWN);

  // The churchyard: the chapel off it (the backstage pass, by the nutcracker), and the goat shed (a wolf, who got in).
  const patio = d.hall(14, { width: 5, floor: 'snow', wall: 'stone' });
  g.foe('goblin', ...patio.tile(10, 0), { range: 4 });
  g.pick(...patio.tile(3, 0), 5).pick(...patio.tile(6, 1), 5).pick(...patio.tile(12, -1), 10);
  const office = branch(d, patio, 4, 'front', 3);
  office.hall(3, TOWN);
  const tourism = office.room(7, 7, { floor: 'planks', wall: 'stone' });
  g.pass(...tourism.tile(4, 0));
  g.block(...tourism.rect(5, 1, -2, 2), 1.4, { prop: 'nutcracker' });
  g.foe('tourist', ...tourism.tile(2, 2), { range: 4 });
  g.lighter(...tourism.tile(5, 2));
  sign(tourism, 3.5, 'CHAPEL', FIESTA[2], 0.45);
  const stables = branch(d, patio, 11, 'back', 3);
  stables.hall(2, { floor: 'dirt', wall: 'timber' });
  const barn = stables.room(7, 7, { floor: 'dirt', wall: 'timber' });
  g.sticky(...barn.rect(1, 5, -2, 5));
  for (const [a, b] of [[1, -3], [6, 3]]) g.pillar(...barn.tile(a, b), 0.7, { prop: 'bale' });
  g.foe('wolf', ...barn.tile(4, 0), { range: 4 });
  g.present(...barn.tile(6, -3), 60);
  const pen = d.hall(5, { floor: 'dirt', wall: 'stone' });
  barred(g, pen, 2);
  sign(pen, 4, 'GATE', '#ff9a4a', 0.5);
  d.turn('+x', { floor: 'dirt', wall: 'stone' });
  d.chute(8, 3, { floor: 'dirt' });

  // Under the church: the crypt, the bells coming down through the floor above on the beat, and the torches flaring.
  const crypt = d.hall(16, { width: 5, floor: 'cobble', wall: 'stone' });
  g.drop(...across(crypt, 4, { beats: 6 }));
  g.pyro(...across(crypt, 9, { beats: 6, offset: 0.25 }));
  g.drop(...across(crypt, 13, { beats: 6, offset: 0.5 }));
  g.foe('goblin', ...crypt.tile(7, 1), { range: 3 });
  g.pick(...crypt.tile(2, 0), 5).pick(...crypt.tile(6, -1), 5).pick(...crypt.tile(11, 1), 5).pick(...crypt.tile(15, 0), 10);
  for (const k of [2, 7, 11]) lantern(crypt, k);
  d.hall(2, { floor: 'cobble', wall: 'stone' });
  // The river: a long way down, the ice cracking on it, a skiff across, the old bridge high overhead.
  const gorge = d.ferry(10, { size: 3, period: 7 });
  g.zap(...gorge.rect(0, 10, gorge.lo - 2, 7), d.h - 1.8, { fill: true });
  const landing = d.hall(3, { floor: 'dirt', wall: 'stone' });
  g.tape(...landing.tile(1, 1));
  d.turn('+z', { floor: 'dirt', wall: 'stone' });
  d.stairs(3, 1.5, { wall: 'stone' });
  d.hall(4, { floor: 'cobble', wall: 'timber' });

  // The town square: the run ends here, and Krampus is waiting; out over the millrace on a plank, the last globe.
  const ring = d.room(13, 11, { floor: 'snow', wall: 'timber' });
  g.foe('krampus', ...ring.tile(8, 0), { range: 6 });
  g.pick(...ring.tile(3, -3), 10).pick(...ring.tile(6, 4), 10).pick(...ring.tile(12, 3), 10);
  wash(g, ring, ['#ffb860', '#e8202a'], { cans: 2, program: 'pulse', every: 2 });
  const pit = branch(d, ring, 4, 'front', 6);
  const plank = pit.bridge(7, { floor: 'planks' });
  g.zap(...plank.rect(0, 7, plank.lo - 2, 5), pit.h - 1.8, { fill: true });
  g.foe('crow', ...plank.tile(3, 0), { path: [plank.tile(1, 0), plank.tile(5, 0)] });
  const box = pit.room(5, 5, { floor: 'planks', wall: 'stone' });
  g.globe(...box.tile(2, 0));
  g.present(...box.tile(3, 1), 70);
  d.hall(3, { floor: 'snow', wall: 'timber' });
  d.ramp(5, 2, { wall: 'timber' });
  // Out into the market place, where the stage is.
  const out = d.room(7, 7, TOWN);
  g.bumper(...out.tile(3, 2), { radius: 0.45, look: 'firebarrel' });
  g.light('festoon', ...out.tile(0, -3), { to: [6 * out.dir[0] + 6 * out.across[0], 6 * out.dir[1] + 6 * out.across[1]], colors: FIESTA, height: 2.2 });
  d.hall(2, TOWN);
  d.exit(3);
  return g;
}
