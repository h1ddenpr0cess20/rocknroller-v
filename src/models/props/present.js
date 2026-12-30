import { rgb } from 'madness-engine/models/sdf';
import { PICK_MATERIALS, pick } from 'madness-classics/props/pick';

/**
 * A present: a box in red paper with gold stars on it, a green ribbon each
 * way round it, the lid knocked off and leaning against its side, the bow
 * still on the lid, and the box heaped full of guitar picks. Sits on the
 * floor facing +z, about half a tile across. The Christmas tour's
 * suitcase: rolled over, it is a pile of hype.
 */

const W = 0.15, D = 0.15, H = 0.15, LH = 0.04;    // half width, half depth, height, lid height
const RED = rgb('#b4101c'), GOLD = rgb('#f0c050');
/** Red paper, gold stars on it in a grid, on whichever face. */
const paper = (p) => {
  const u = p[0] * 22 + p[1] * 9, v = p[2] * 22 - p[1] * 13;
  const fu = ((u % 1) + 1) % 1 - 0.5, fv = ((v % 1) + 1) % 1 - 0.5;
  const a = Math.atan2(fv, fu), r = Math.hypot(fu, fv);
  const star = 0.17 + 0.09 * Math.cos(a * 5);
  return r < star ? GOLD : RED;
};
const RIBBON = '#1f7a40';
/** Where the lid leans: off the box to the right, propped against it, turned up. */
const LID = [0, 0.35, -1.05];
const lidAt = [W + 0.05, 0.09, 0.02];

export default {
  name: 'present',
  scale: 1.3,
  cell: 0.006,
  budget: 80000,
  refine: 0.5,
  cells: { ribbon: 0.003, picks: 0.0032 },
  bones: [['root', null, [0, 0, 0]]],
  materials: {
    paper: { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 },
    ribbon: { roughness: 0.3, sheen: 0.8, sheenColor: '#80ffb0', sheenRoughness: 0.3 },
    inside: { roughness: 0.9 },
    ...PICK_MATERIALS,
  },
  sculpt(s) {
    // The box, open at the top, the tissue inside.
    s.box([0, H / 2, 0], [W, H / 2, D], 0.006, { color: paper, mat: 'paper', k: 0 });
    s.box([0, H / 2 + 0.02, 0], [W - 0.008, H / 2, D - 0.008], 0.003, { op: 'sub', k: 0.001 });
    s.box([0, H - 0.03, 0], [W - 0.009, 0.004, D - 0.009], 0.002, { color: '#f4f0e8', mat: 'inside', k: 0.002 });
    // The lid, off and leaning on the box's side.
    s.box(lidAt, [W + 0.006, LH / 2, D + 0.006], 0.006, { color: paper, mat: 'paper', k: 0, rot: LID });
    s.part('ribbon', () => {
      const R = { color: RIBBON, mat: 'ribbon', k: 0.001 };
      // The ribbon round the box both ways (down its sides).
      for (const z of [D + 0.002, -D - 0.002]) s.box([0, H / 2, z], [0.022, H / 2, 0.002], 0.001, R);
      for (const x of [W + 0.002, -W - 0.002]) s.box([x, H / 2, 0], [0.002, H / 2, 0.022], 0.001, R);
      // And round the lid, with the bow on it.
      s.box(lidAt, [0.022, LH / 2 + 0.003, D + 0.009], 0.002, { ...R, rot: LID });
      s.box(lidAt, [W + 0.009, LH / 2 + 0.003, 0.022], 0.002, { ...R, rot: LID });
    });
    s.part('ribbon', () => {
      // The bow: two loops and their tails, on top of the leaning lid.
      const top = [lidAt[0] - 0.02, lidAt[1] + 0.035, lidAt[2]];
      for (const m of [1, -1]) {
        s.torus([top[0], top[1] + 0.02, top[2] + m * 0.035], 0.028, 0.008, { color: RIBBON, mat: 'ribbon', k: 0.002, rot: [Math.PI / 2, 0, 0.4] });
        s.limb(top, [top[0] + 0.02, top[1] - 0.03, top[2] + m * 0.05], 0.007, 0.006, { color: RIBBON, mat: 'ribbon', k: 0.002 });
      }
      s.sphere(top, 0.014, { color: RIBBON, mat: 'ribbon', k: 0.002 });
    });
    s.part('picks', () => {
      // Heaped full of picks, spilling up over the rim in the middle.
      const colors = ['#ff3a8a', 'tortoise', '#2ad0ff', '#ffd23a', 'pearl', '#8a4be8', '#3ae88a', '#ff7a1a', '#f5f0e6'];
      let i = 0;
      for (const [y, n, spread] of [[H - 0.022, 7, 1], [H - 0.01, 5, 0.75], [H + 0.002, 3, 0.4]]) {
        for (let k = 0; k < n; k++, i++) {
          const a = i * 2.399963, r = Math.sqrt((k + 0.5) / n) * spread;
          const x = Math.cos(a) * r * (W - 0.045), z = Math.sin(a) * r * (D - 0.045);
          const tilt = [Math.sin(i * 1.7) * 0.2, i * 2.1, Math.cos(i * 1.3) * 0.2];
          pick(s, [x, y, z], tilt, { color: colors[i % colors.length], size: 0.066, thick: 0.006, print: i % 4 === 1 ? 'star' : null });
        }
      }
    });
  },
};
