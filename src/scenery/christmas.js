import { glow, gloss, kit, metal, seeded, std } from 'madness-classics/scenery/gear/dressing';
import { hangers, heading, mat, row, shadow } from 'madness-classics/scenery/gear/common';
import { gift, materialsOf } from './tree.js';

/**
 * The Christmas tour's set dressing, the tree's company: heaps of presents,
 * chimneys, a fireplace with the stockings up, the elves' workbenches, giant
 * candy canes, a nutcracker on guard, a parked sleigh, a gingerbread stall
 * and an inflatable Santa bobbing on a lawn (PROPS); a present the size of
 * a piano and a bauble the size of a person, coming down on the beat
 * (DROPS); a sleigh to ride across the gaps (RIDES); and a candy cane, a
 * gingerbread man and an inflatable penguin to bounce off (BUMPERS).
 *
 * Each prop is built facing +z on its footprint, `w` by `d` tiles, its
 * origin in the middle of the footprint on the floor.
 */

// ———————————————————————————————————————————————— props

/** A heap of presents over the footprint: the big ones at the bottom, smaller ones piled on them. */
function presents(GFX, spec) {
  const { w = 1, d = 1 } = spec;
  const group = new GFX.Group();
  const M = materialsOf(GFX);
  const rnd = seeded(spec);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const put = (x, y, z, sw, sh, sd) => {
    const box = gift(GFX, { w: sw, h: sh, d: sd, s: Math.min(sw, sd) }, pick(M.paper), pick(M.ribbon));
    box.position.set(x, y, z);
    box.rotation.y = (rnd() - 0.5) * 0.5;
    group.add(box);
  };
  // A grid of the big ones on the floor, a smaller one on top of most of them, and a little one on top of some of those.
  const nx = Math.max(1, Math.round(w * 1.6)), nz = Math.max(1, Math.round(d * 1.6));
  const cw = (w * 0.86) / nx, cd = (d * 0.86) / nz;
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const x = (i - (nx - 1) / 2) * cw, z = (j - (nz - 1) / 2) * cd;
      const bw = cw * (0.72 + rnd() * 0.2), bd = cd * (0.72 + rnd() * 0.2), bh = 0.2 + rnd() * 0.22;
      put(x, 0, z, bw, bh, bd);
      if (rnd() < 0.75) {
        const sw = bw * (0.5 + rnd() * 0.2), sd = bd * (0.5 + rnd() * 0.2), sh = 0.12 + rnd() * 0.12;
        put(x + (rnd() - 0.5) * 0.05, bh, z + (rnd() - 0.5) * 0.05, sw, sh, sd);
        if (rnd() < 0.4) put(x, bh + sh, z, sw * 0.6, 0.08 + rnd() * 0.06, sd * 0.6);
      }
    }
  }
  return { group };
}

/** A chimney stack on the roofs: brick, a stone cap, two clay pots, a lip of snow on top, a curl of soot. */
function chimney(GFX, { w = 1, d = 1, rise = 1.4 }) {
  const group = new GFX.Group();
  const k = kit(GFX, group);
  const brick = std(GFX, '#8a3a2a', { roughness: 0.9 });
  const mortar = std(GFX, '#c8b8a0', { roughness: 1 });
  const stone = std(GFX, '#9a948a', { roughness: 0.85 });
  const clay = std(GFX, '#b05a32', { roughness: 0.7 });
  const snow = std(GFX, '#f4f8ff', { roughness: 0.9 });
  const sw = w * 0.82, sd = d * 0.82, h = Math.max(0.9, rise);
  k.box([sw, h, sd], brick, [0, h / 2, 0]);
  // Courses of mortar round it.
  for (let y = 0.12; y < h - 0.1; y += 0.16) k.box([sw + 0.01, 0.018, sd + 0.01], mortar, [0, y, 0], { shadow: false });
  k.box([sw + 0.1, 0.08, sd + 0.1], stone, [0, h + 0.04, 0]);
  k.box([sw + 0.12, 0.05, sd + 0.12], snow, [0, h + 0.1, 0]);
  for (const x of sw > 0.7 ? [-sw * 0.25, sw * 0.25] : [0]) {
    k.cyl(0.08, 0.1, 0.28, clay, [x, h + 0.22, 0]);
    k.ring(0.085, 0.018, clay, [x, h + 0.36, 0], { rot: [Math.PI / 2, 0, 0] });
    const hole = k.cyl(0.065, 0.065, 0.02, std(GFX, '#0a0806'), [x, h + 0.36, 0], { shadow: false });
    void hole;
  }
  return { group };
}

/** A fireplace: a brick hearth and a mantel with a garland along it, a fire that flickers, and four stockings hung. */
function fireplace(GFX, spec) {
  const { w = 2, rise = 1.2 } = spec;
  const group = new GFX.Group();
  const k = kit(GFX, group);
  const brick = std(GFX, '#7a2e22', { roughness: 0.9 });
  const wood = std(GFX, '#4a2c18', { roughness: 0.6 });
  const soot = std(GFX, '#120c0a', { roughness: 1 });
  const W = w * 0.9, H = Math.min(1.3, rise);
  k.box([W, H, 0.5], brick, [0, H / 2, -0.2]);
  k.box([W * 0.5, H * 0.5, 0.3], soot, [0, H * 0.25, -0.02], { shadow: false });
  k.box([W + 0.14, 0.08, 0.6], wood, [0, H + 0.04, -0.15]);
  // The fire: logs, and flames that flicker.
  for (const r of [-0.4, 0.4]) k.cyl(0.05, 0.05, W * 0.32, wood, [0, 0.07, 0.04], { rot: [0, r, Math.PI / 2] });
  const flame = glow(GFX, '#ff8a2a');
  const flames = [0, 1, 2].map((i) => k.put(new GFX.ConeGeometry(0.09 - i * 0.015, 0.32 - i * 0.05, 8), flame, [(i - 1) * 0.12, 0.25, 0.05], { shadow: false }));
  const light = glow(GFX, '#ffd27a');
  const core = k.ball(0.07, light, [0, 0.14, 0.05], { shadow: false });
  void core;
  // The garland along the mantel, berries in it.
  const fir = std(GFX, '#1f5a30', { roughness: 0.9 });
  const n = Math.round(W * 9);
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + (i + 0.5) * (W / n);
    k.ball(0.06, fir, [x, H + 0.11, 0.05], { seg: 8 });
    if (i % 3 === 1) k.ball(0.02, gloss(GFX, '#c8101e'), [x, H + 0.13, 0.1], { seg: 8 });
  }
  // Stockings, hung from the mantel: a leg, a foot to one side, a white cuff.
  const colors = ['#b0121e', '#1f6b3c', '#b0121e', '#e8e4dc'];
  const count = Math.max(2, Math.min(4, Math.round(W * 2)));
  for (let i = 0; i < count; i++) {
    const x = -W / 2 + (i + 0.5) * (W / count);
    const sock = std(GFX, colors[i % colors.length], { roughness: 0.9 });
    k.box([0.12, 0.24, 0.06], sock, [x, H - 0.16, 0.18]);
    k.box([0.16, 0.08, 0.06], sock, [x + 0.04, H - 0.3, 0.18]);
    k.box([0.14, 0.06, 0.08], std(GFX, '#f4f1ea', { roughness: 1 }), [x, H - 0.03, 0.18]);
  }
  return {
    group,
    update(time) {
      flames.forEach((f, i) => { f.scale.set(1, 0.8 + 0.3 * Math.abs(Math.sin(time * (7 + i * 2.3) + i)), 1); });
    },
  };
}

/** An elves' workbench: a scarred top on trestles, a vise, and on it the toys half done: a rocking horse, blocks, a drum, a train. */
function workbench(GFX, spec) {
  const { w = 2, d = 1 } = spec;
  const group = new GFX.Group();
  const k = kit(GFX, group);
  const rnd = seeded(spec);
  const top = std(GFX, '#a8784a', { roughness: 0.75 });
  const leg = std(GFX, '#6a4428', { roughness: 0.8 });
  const W = w * 0.9, D = Math.min(0.8, d * 0.8), H = 0.62;
  k.box([W, 0.07, D], top, [0, H, 0]);
  for (const x of [-W / 2 + 0.08, W / 2 - 0.08]) for (const z of [-D / 2 + 0.08, D / 2 - 0.08]) k.box([0.07, H, 0.07], leg, [x, H / 2, z]);
  k.box([W - 0.2, 0.05, 0.05], leg, [0, 0.16, 0]);
  k.box([0.1, 0.1, 0.12], metal(GFX, '#3a3a44'), [W / 2 - 0.12, H + 0.07, D / 2 - 0.08]);
  const paint = ['#c8101e', '#1f6b3c', '#2a5ad8', '#f0b830', '#f4f1ea'];
  const y = H + 0.035;
  // A rocking horse, still bare wood but for its red saddle.
  const pine = std(GFX, '#d8b078', { roughness: 0.7 });
  const horse = new GFX.Group();
  horse.position.set(-W * 0.25, y, 0);
  const hk = kit(GFX, horse);
  hk.ring(0.22, 0.012, pine, [0, 0.1, 0], { arc: Math.PI * 0.6, rot: [0, 0, Math.PI * 1.2] });
  hk.box([0.24, 0.08, 0.07], pine, [0, 0.2, 0]);
  hk.box([0.06, 0.12, 0.05], pine, [0.12, 0.28, 0], { rot: [0, 0, -0.4] });
  hk.box([0.1, 0.05, 0.05], pine, [0.17, 0.34, 0]);
  hk.box([0.08, 0.02, 0.08], gloss(GFX, '#c8101e'), [-0.02, 0.25, 0]);
  for (const x of [-0.08, 0.08]) hk.box([0.025, 0.12, 0.025], pine, [x, 0.12, 0.02]);
  group.add(horse);
  // Blocks with letters' colors, stacked.
  for (let i = 0; i < 5; i++) k.box([0.07, 0.07, 0.07], gloss(GFX, paint[i % paint.length]), [W * 0.08 + (i % 3) * 0.08, y + 0.035 + Math.floor(i / 3) * 0.07, -0.12 + rnd() * 0.04], { rot: [0, rnd(), 0] });
  // A toy drum.
  k.cyl(0.07, 0.07, 0.1, gloss(GFX, '#c8101e'), [W * 0.3, y + 0.05, 0.1]);
  k.cyl(0.072, 0.072, 0.012, std(GFX, '#f4f1ea'), [W * 0.3, y + 0.1, 0.1]);
  // A little train: an engine and a truck.
  k.box([0.14, 0.07, 0.07], gloss(GFX, '#1f6b3c'), [W * 0.05, y + 0.05, 0.16]);
  k.cyl(0.03, 0.03, 0.06, gloss(GFX, '#14141a'), [W * 0.05 + 0.04, y + 0.11, 0.16]);
  k.box([0.1, 0.05, 0.07], gloss(GFX, '#2a5ad8'), [W * 0.05 - 0.14, y + 0.04, 0.16]);
  // A lamp over it all, on an arm.
  k.cyl(0.012, 0.012, 0.5, metal(GFX, '#2a2a30'), [-W / 2 + 0.1, y + 0.25, -D / 2 + 0.08]);
  k.cyl(0.03, 0.08, 0.08, metal(GFX, '#1f6b3c', 0.5), [-W / 2 + 0.2, y + 0.48, -D / 2 + 0.1], { rot: [0, 0, 0.6] });
  k.ball(0.03, glow(GFX, '#ffe2a8'), [-W / 2 + 0.22, y + 0.45, -D / 2 + 0.1]);
  return { group };
}

/** A candy cane as tall as a lamppost: red and white stripes twisting up it, the crook at the top. */
function candycane(GFX, { rise = 1.6 }) {
  const group = new GFX.Group();
  const red = gloss(GFX, '#d0101e'), white = gloss(GFX, '#f6f2ea');
  const H = Math.max(1.2, rise + 0.6), r = 0.07, seg = 0.09;
  const n = Math.round(H / seg);
  for (let i = 0; i < n; i++) {
    const m = new GFX.Mesh(new GFX.CylinderGeometry(r, r, seg, 14), i % 2 ? white : red);
    m.position.y = (i + 0.5) * seg;
    m.rotation.y = i * 0.4;
    // Each band a little tilted, so the stripes read as a spiral.
    m.rotation.z = 0.05 * (i % 2 ? 1 : -1);
    shadow(m);
    group.add(m);
  }
  const hookR = 0.2, steps = 9;
  for (let i = 0; i < steps; i++) {
    const a = (i / (steps - 1)) * Math.PI;
    const m = new GFX.Mesh(new GFX.TorusGeometry(hookR, r, 10, 4, Math.PI / steps + 0.02), i % 2 ? white : red);
    m.position.set(hookR, n * seg, 0);
    m.rotation.z = Math.PI - a - Math.PI / steps;
    shadow(m);
    group.add(m);
  }
  return { group };
}

/** A nutcracker on guard: a toy soldier as tall as a man, red coat, white breeches, black boots and a tall black hat, a jaw for cracking nuts. */
function nutcracker(GFX, { rise = 1.6 }) {
  const group = new GFX.Group();
  const k = kit(GFX, group);
  const S = Math.max(1.4, rise + 0.4) / 1.6;
  const red = gloss(GFX, '#b8101c'), white = gloss(GFX, '#f2efe6'), black = gloss(GFX, '#141418');
  const gold = metal(GFX, '#e0b04a', 0.25), skin = gloss(GFX, '#f0c8a0'), blue = gloss(GFX, '#1d2f6a');
  k.cyl(0.32 * S, 0.34 * S, 0.1 * S, std(GFX, '#3a6a3a'), [0, 0.05 * S, 0]);
  for (const x of [-0.09, 0.09]) {
    k.cyl(0.07 * S, 0.075 * S, 0.3 * S, black, [x * S, 0.25 * S, 0]);
    k.cyl(0.065 * S, 0.065 * S, 0.28 * S, white, [x * S, 0.54 * S, 0]);
  }
  k.box([0.34 * S, 0.42 * S, 0.24 * S], red, [0, 0.88 * S, 0]);
  k.box([0.36 * S, 0.05 * S, 0.26 * S], black, [0, 0.69 * S, 0]);
  k.box([0.06 * S, 0.04 * S, 0.27 * S], gold, [0, 0.69 * S, 0]);
  for (let i = 0; i < 3; i++) k.ball(0.014 * S, gold, [0, (0.8 + i * 0.09) * S, 0.122 * S], { seg: 8 });
  for (const x of [-1, 1]) {
    k.cyl(0.05 * S, 0.05 * S, 0.36 * S, red, [x * 0.21 * S, 0.88 * S, 0]);
    k.ball(0.055 * S, white, [x * 0.21 * S, 0.68 * S, 0]);
    k.box([0.1 * S, 0.03 * S, 0.1 * S], gold, [x * 0.21 * S, 1.08 * S, 0]);
  }
  // The head: square jaw, a white beard, rosy cheeks, two painted eyes.
  k.box([0.22 * S, 0.24 * S, 0.22 * S], skin, [0, 1.22 * S, 0]);
  k.box([0.23 * S, 0.1 * S, 0.1 * S], white, [0, 1.11 * S, 0.07 * S]);
  k.box([0.18 * S, 0.03 * S, 0.02 * S], std(GFX, '#3a0a0a'), [0, 1.16 * S, 0.112 * S]);
  for (const x of [-0.05, 0.05]) {
    k.ball(0.018 * S, black, [x * S, 1.27 * S, 0.11 * S], { seg: 8 });
    k.ball(0.022 * S, gloss(GFX, '#e88080'), [x * 1.6 * S, 1.2 * S, 0.105 * S], { seg: 8 });
  }
  k.cyl(0.13 * S, 0.12 * S, 0.3 * S, black, [0, 1.48 * S, 0]);
  k.box([0.04 * S, 0.12 * S, 0.02 * S], gold, [0, 1.48 * S, 0.13 * S]);
  k.ball(0.04 * S, white, [0, 1.66 * S, 0], { seg: 8 });
  k.box([0.2 * S, 0.05 * S, 0.03 * S], blue, [0, 0.98 * S, 0.125 * S]);
  return { group };
}

/** A sleigh, parked: red and gold, a curled front, a padded bench, a sack of presents in the back, on two runners. */
function sleigh(GFX, spec) {
  const group = new GFX.Group();
  buildSleigh(GFX, group, { L: Math.max(spec.w, spec.d) * 0.9, S: Math.min(spec.w, spec.d) * 0.82, y: 0 });
  if (spec.d > spec.w) group.rotation.y = Math.PI / 2;
  return { group };
}

/** A sleigh along +x, `L` long and `S` across, its runners at `y`. */
function buildSleigh(GFX, group, { L, S, y }) {
  const k = kit(GFX, group);
  const red = gloss(GFX, '#b0101c'), gold = metal(GFX, '#e0b04a', 0.25), velvet = std(GFX, '#5a0a14', { roughness: 0.9 });
  for (const z of [-S / 2 + 0.06, S / 2 - 0.06]) {
    k.box([L * 0.9, 0.04, 0.04], gold, [0, y + 0.02, z]);
    k.ring(0.14, 0.02, gold, [L * 0.45, y + 0.16, z], { arc: Math.PI, rot: [0, 0, -Math.PI / 2] });
    for (const x of [-L * 0.3, 0, L * 0.3]) k.box([0.03, 0.2, 0.03], gold, [x, y + 0.12, z]);
  }
  k.box([L * 0.8, 0.32, S], red, [-L * 0.04, y + 0.38, 0]);
  k.box([L * 0.8 + 0.02, 0.04, S + 0.02], gold, [-L * 0.04, y + 0.55, 0]);
  // The curl up at the front and the high back.
  k.ring(0.16, 0.07, red, [L * 0.38, y + 0.5, 0], { arc: Math.PI * 1.2, rot: [0, 0, -Math.PI * 0.3] });
  k.box([0.12, 0.5, S], red, [-L * 0.42, y + 0.68, 0]);
  k.box([0.14, 0.04, S + 0.02], gold, [-L * 0.42, y + 0.94, 0]);
  k.box([L * 0.32, 0.1, S * 0.86], velvet, [-L * 0.2, y + 0.58, 0]);
  // The sack, spilling presents.
  k.ball(0.26, std(GFX, '#8a6a3c', { roughness: 1 }), [-L * 0.28, y + 0.78, 0]).scale.set(1, 1.1, 0.9);
  const M = materialsOf(GFX);
  const g = gift(GFX, { w: 0.16, h: 0.14, d: 0.16 }, M.paper[0], M.ribbon[0]);
  g.position.set(-L * 0.1, y + 0.6, S * 0.2);
  const g2 = gift(GFX, { w: 0.12, h: 0.1, d: 0.12 }, M.paper[2], M.ribbon[1]);
  g2.position.set(-L * 0.12, y + 0.6, -S * 0.2);
  group.add(g, g2);
}

/** A gingerbread house for a stall: brown walls, a white-iced roof, gumdrops and candy windows, the door a candy cane each side. */
function gingerbread(GFX, spec) {
  const { w = 2, d = 1, rise = 1.4 } = spec;
  const group = new GFX.Group();
  const k = kit(GFX, group);
  const ginger = std(GFX, '#a8642a', { roughness: 0.8 });
  const icing = std(GFX, '#fbf8f2', { roughness: 0.6 });
  const W = w * 0.86, D = d * 0.7, H = Math.min(1.1, rise * 0.75);
  k.box([W, H, D], ginger, [0, H / 2, -0.05]);
  for (const s of [-1, 1]) {
    const roof = k.box([W + 0.14, 0.06, D * 0.72], icing, [0, H + D * 0.22, -0.05 + s * D * 0.24], { rot: [s * 0.7, 0, 0] });
    void roof;
  }
  const gum = ['#d0101e', '#2aa050', '#f0b830', '#2a5ad8', '#e85ab8'];
  for (let i = 0; i < Math.round(W * 6); i++) k.ball(0.035, gloss(GFX, gum[i % gum.length]), [-W / 2 + 0.08 + i * 0.165, H + 0.02, D / 2 - 0.02], { seg: 8 });
  for (const x of [-W * 0.3, W * 0.3]) {
    k.box([0.22, 0.2, 0.02], glow(GFX, '#ffcf70'), [x, H * 0.6, D / 2 - 0.04], { shadow: false });
    k.box([0.26, 0.03, 0.03], icing, [x, H * 0.6 + 0.12, D / 2 - 0.03]);
  }
  k.box([0.26, H * 0.55, 0.03], std(GFX, '#5a2a10'), [0, H * 0.28, D / 2 - 0.03]);
  // An icing zigzag along the eaves.
  for (let i = 0; i < Math.round(W * 10); i++) k.box([0.05, 0.05, 0.02], icing, [-W / 2 + 0.05 + i * 0.1, H - 0.04 - (i % 2) * 0.04, D / 2 - 0.04]);
  return { group };
}

/** An inflatable Santa on a lawn: a red balloon of a man, bobbing on his tethers, lit from inside. */
function inflatable(GFX, { rise = 1.4 }) {
  const group = new GFX.Group();
  const body = new GFX.Group();
  group.add(body);
  const k = kit(GFX, body);
  const H = Math.max(1.4, rise + 0.6);
  const red = std(GFX, '#e01828', { roughness: 0.35, emissive: new GFX.Color('#601010'), emissiveIntensity: 0.5 });
  const white = std(GFX, '#ffffff', { roughness: 0.4, emissive: new GFX.Color('#606060'), emissiveIntensity: 0.4 });
  const skin = std(GFX, '#ffd0b0', { roughness: 0.4, emissive: new GFX.Color('#604030'), emissiveIntensity: 0.4 });
  k.ball(0.36, red, [0, H * 0.3, 0], { seg: 18 }).scale.set(1, 1.1, 0.9);
  k.ring(0.3, 0.06, white, [0, H * 0.14, 0], { rot: [Math.PI / 2, 0, 0] });
  k.box([0.5, 0.06, 0.3], std(GFX, '#141418'), [0, H * 0.32, 0.18]);
  k.ball(0.2, skin, [0, H * 0.62, 0], { seg: 16 });
  k.ball(0.18, white, [0, H * 0.56, 0.06], { seg: 14 }).scale.set(1, 0.9, 0.8);
  k.cyl(0.02, 0.2, 0.3, red, [0, H * 0.78, -0.02], { rot: [-0.3, 0, 0] });
  k.ring(0.17, 0.045, white, [0, H * 0.71, 0], { rot: [Math.PI / 2, 0, 0] });
  k.ball(0.05, white, [0, H * 0.88, -0.1]);
  for (const x of [-1, 1]) k.cyl(0.07, 0.08, 0.36, red, [x * 0.38, H * 0.4, 0], { rot: [0, 0, x * 0.9] });
  const rope = std(GFX, '#e8e4dc');
  for (const [x, z] of [[-0.4, 0.3], [0.4, 0.3], [0, -0.4]]) {
    const m = new GFX.Mesh(new GFX.CylinderGeometry(0.006, 0.006, 0.7, 4), rope);
    m.position.set(x * 0.6, 0.3, z * 0.6);
    m.rotation.set(z * 1.2, 0, -x * 1.2);
    group.add(m);
  }
  return { group, update(time) { body.rotation.z = Math.sin(time * 1.3) * 0.05; body.position.y = Math.sin(time * 2.1) * 0.02; } };
}

/** The game's props, by name, for the engine's PROPS; those with a front to face the room. */
export const PROPS = { presents, chimney, fireplace, workbench, candycane, nutcracker, sleigh, gingerbread, inflatable };
export const FACING = ['fireplace', 'workbench', 'gingerbread', 'nutcracker'];

// ———————————————————————————————————————————————— drops

/** A present the size of a piano, coming down on the beat. */
function present(GFX, { w, d, height }) {
  const M = materialsOf(GFX);
  const out = row(GFX, { w, d }, (g, s, i) => {
    const box = gift(GFX, { w: s * 0.92, h: height * 0.9, d: Math.min(s, d, w) * 0.92, s }, M.paper[i % M.paper.length], M.ribbon[(i + 1) % M.ribbon.length]);
    box.position.y = -height * 0.45;
    box.traverse((m) => { if (m.isMesh) shadow(m); });
    g.add(box);
  }, 1.2);
  hangers(GFX, out.group, { w, d, height }, '#c8a040', 0.02);
  return { group: out.group, update(up, time) { out.group.children.forEach((c, i) => { c.rotation.y = up > 0.99 ? Math.sin(time * 1.4 + i) * 0.12 : 0; }); } };
}

/** A bauble the size of a person, on its hook, coming down. */
function bauble(GFX, { w, d, height }) {
  const colors = ['#c8101e', '#e0b04a', '#1f52c4', '#1f6b3c'];
  const out = row(GFX, { w, d }, (g, s, i) => {
    const r = Math.min(s, height) * 0.46;
    const ball = new GFX.Mesh(new GFX.SphereGeometry(r, 24, 16), new GFX.MeshPhysicalMaterial({ color: new GFX.Color(colors[i % colors.length]), metalness: 0.4, roughness: 0.15, clearcoat: 1 }));
    g.add(shadow(ball));
    const cap = new GFX.Mesh(new GFX.CylinderGeometry(r * 0.2, r * 0.24, r * 0.22, 14), mat(GFX, '#e0b04a', { metalness: 1, roughness: 0.25 }));
    cap.position.y = r * 1.02;
    g.add(cap);
  }, 1.2);
  hangers(GFX, out.group, { w, d, height }, '#e0b04a', 0.015);
  return { group: out.group, update(up, time) { out.group.children.forEach((c, i) => { c.rotation.y = time * 0.6 + i; }); } };
}

export const DROPS = { present, bauble };

// ———————————————————————————————————————————————— rides

/** A sleigh across the gap, and a reindeer in the traces in front of it, legs going. */
function sleighRide(GFX, { w, d, thickness, lift }) {
  const group = new GFX.Group();
  const { holder, L, S } = heading(GFX, group, { w, d, lift });
  const top = thickness / 2;
  // The deck is the sleigh's bed: the ball rides in it.
  holder.add(shadow(new GFX.Mesh(new GFX.BoxGeometry(L, thickness, S), gloss(GFX, '#8a0c16'))));
  const k = kit(GFX, holder);
  const gold = metal(GFX, '#e0b04a', 0.25), red = gloss(GFX, '#b0101c');
  for (const z of [-S / 2, S / 2]) {
    k.box([L, 0.18, 0.06], red, [0, top + 0.09, z]);
    k.box([L + 0.02, 0.03, 0.08], gold, [0, top + 0.19, z]);
    k.box([L * 1.1, 0.04, 0.05], gold, [0, -top - 0.24, z * 0.8]);
    k.ring(0.18, 0.025, gold, [L * 0.55, -top - 0.06, z * 0.8], { arc: Math.PI, rot: [0, 0, -Math.PI / 2] });
    for (const x of [-L * 0.3, L * 0.3]) k.box([0.04, 0.22, 0.04], gold, [x, -top - 0.12, z * 0.8]);
  }
  k.box([0.1, 0.5, S], red, [-L / 2, top + 0.25, 0]);
  k.ring(0.18, 0.06, red, [L / 2, top + 0.1, 0], { arc: Math.PI * 1.1, rot: [0, 0, -Math.PI * 0.35] });
  // The reindeer, out in front.
  const deer = new GFX.Group();
  deer.position.set(L / 2 + 0.55, 0, 0);
  holder.add(deer);
  const dk = kit(GFX, deer);
  const fur = std(GFX, '#7a5232', { roughness: 0.9 }), pale = std(GFX, '#d8c4a0', { roughness: 0.9 });
  const antler = std(GFX, '#e8dcc0', { roughness: 0.7 });
  dk.box([0.5, 0.22, 0.2], fur, [0, 0.12, 0]);
  dk.box([0.1, 0.24, 0.1], fur, [0.26, 0.28, 0], { rot: [0, 0, -0.5] });
  dk.box([0.16, 0.1, 0.1], fur, [0.36, 0.4, 0]);
  dk.ball(0.035, glow(GFX, '#ff2020'), [0.45, 0.4, 0]);
  dk.box([0.2, 0.06, 0.16], pale, [0, 0.02, 0]);
  for (const s of [-1, 1]) {
    dk.cyl(0.01, 0.015, 0.18, antler, [0.32, 0.53, s * 0.05], { rot: [s * 0.4, 0, -0.2] });
    dk.cyl(0.008, 0.01, 0.08, antler, [0.35, 0.58, s * 0.1], { rot: [s * 1.2, 0, 0.3] });
  }
  const legs = [];
  for (const x of [-0.18, 0.18]) for (const z of [-0.07, 0.07]) legs.push(dk.box([0.04, 0.3, 0.04], fur, [x, -0.12, z]));
  const harness = std(GFX, '#5a1010');
  for (const z of [-0.12, 0.12]) k.box([0.6, 0.02, 0.02], harness, [L / 2 + 0.25, 0.1, z]);
  // Bells on the harness.
  for (let i = 0; i < 4; i++) dk.ball(0.022, gold, [-0.18 + i * 0.12, 0.25, 0.11], { seg: 8 });
  return {
    group,
    live(time) {
      legs.forEach((leg, i) => { leg.rotation.z = Math.sin(time * 9 + (i % 2) * Math.PI + (i > 1 ? 0.5 : 0)) * 0.5; });
      deer.position.y = Math.abs(Math.sin(time * 9)) * 0.05;
    },
  };
}

export const RIDES = { sleigh: sleighRide };

// ———————————————————————————————————————————————— bumpers

const ring = (GFX, ringMat, radius) => {
  const r = new GFX.Mesh(new GFX.TorusGeometry(radius * 0.92, 0.03, 6, 24), ringMat);
  r.rotation.x = Math.PI / 2;
  r.position.y = 0.03;
  return r;
};

export const BUMPERS = {
  /** A candy cane stuck in the snow, the crook over the top. */
  cane(GFX, { radius, ringMat }) {
    const red = gloss(GFX, '#d0101e'), white = gloss(GFX, '#f6f2ea');
    const parts = [];
    for (let i = 0; i < 9; i++) {
      const m = new GFX.Mesh(new GFX.CylinderGeometry(0.08, 0.08, 0.1, 12), i % 2 ? white : red);
      m.position.y = 0.05 + i * 0.1;
      parts.push(m);
    }
    const hook = new GFX.Mesh(new GFX.TorusGeometry(0.16, 0.08, 10, 16, Math.PI), red);
    hook.position.set(0.16, 0.9, 0);
    parts.push(hook);
    return { objects: [...parts, ring(GFX, ringMat, radius)], parts, rest: [1, 0.2, 0.25], flash: [1, 1, 1] };
  },
  /** A gingerbread man as tall as a child, iced buttons and a smile. */
  gingerman(GFX, { radius, ringMat }) {
    const ginger = std(GFX, '#b06a2a', { roughness: 0.7 }), icing = std(GFX, '#ffffff', { roughness: 0.5 });
    const body = new GFX.Mesh(new GFX.CylinderGeometry(radius * 0.55, radius * 0.6, 0.12, 18), ginger);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.42;
    body.scale.set(1, 1, 1.4);
    const head = new GFX.Mesh(new GFX.CylinderGeometry(radius * 0.38, radius * 0.38, 0.12, 18), ginger);
    head.rotation.x = Math.PI / 2;
    head.position.y = 0.86;
    const parts = [body, head];
    for (const s of [-1, 1]) {
      const arm = new GFX.Mesh(new GFX.CylinderGeometry(0.08, 0.08, 0.38, 10), ginger);
      arm.position.set(s * radius * 0.6, 0.6, 0);
      arm.rotation.z = s * 1.0;
      const leg = new GFX.Mesh(new GFX.CylinderGeometry(0.09, 0.1, 0.36, 10), ginger);
      leg.position.set(s * radius * 0.28, 0.16, 0);
      leg.rotation.z = s * 0.25;
      parts.push(arm, leg);
    }
    const objects = [...parts];
    for (let i = 0; i < 3; i++) {
      const b = new GFX.Mesh(new GFX.SphereGeometry(0.035, 8, 6), gloss(GFX, ['#d0101e', '#2aa050', '#f0b830'][i]));
      b.position.set(0, 0.32 + i * 0.12, 0.07);
      objects.push(b);
    }
    for (const x of [-0.07, 0.07]) {
      const eye = new GFX.Mesh(new GFX.SphereGeometry(0.03, 8, 6), icing);
      eye.position.set(x, 0.9, 0.06);
      objects.push(eye);
    }
    objects.push(ring(GFX, ringMat, radius));
    return { objects, parts, rest: [1, 0.55, 0.2], flash: [1, 1, 0.8] };
  },
  /** An inflatable penguin in a scarf, wobbling. */
  penguin(GFX, { radius, ringMat }) {
    const black = std(GFX, '#16161c', { roughness: 0.3 }), white = std(GFX, '#ffffff', { roughness: 0.35 });
    const body = new GFX.Mesh(new GFX.SphereGeometry(radius * 0.7, 18, 12), black);
    body.scale.set(1, 1.35, 0.9);
    body.position.y = radius * 0.95;
    const belly = new GFX.Mesh(new GFX.SphereGeometry(radius * 0.56, 16, 12), white);
    belly.scale.set(1, 1.3, 0.8);
    belly.position.set(0, radius * 0.9, radius * 0.16);
    const head = new GFX.Mesh(new GFX.SphereGeometry(radius * 0.42, 16, 12), black);
    head.position.y = radius * 1.95;
    const beak = new GFX.Mesh(new GFX.ConeGeometry(0.06, 0.16, 8), std(GFX, '#ffa020'));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, radius * 1.9, radius * 0.45);
    const scarf = new GFX.Mesh(new GFX.TorusGeometry(radius * 0.4, 0.06, 6, 16), std(GFX, '#d0101e'));
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = radius * 1.62;
    const parts = [body, belly, head];
    return { objects: [...parts, beak, scarf, ring(GFX, ringMat, radius)], parts, rest: [0.4, 0.8, 1], flash: [1, 1, 1] };
  },
};
