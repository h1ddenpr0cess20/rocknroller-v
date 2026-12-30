import { pelt } from 'madness-engine/models/skins';
import { hold, person, strap } from 'madness-classics/characters/person';

/**
 * Krampus: Saint Nicholas's other half, out on the fifth of December for
 * the ones who were not good. Shaggy and black-brown from the horns to the
 * hooves, the face a dark devil's red, eyes like coals, two fangs, a long
 * red tongue lolling down his chest; a pair of goat's horns curling up and
 * back off his head; rusty chains slung over him and cowbells at his belt
 * that clank as he comes; a bundle of birch switches in his fist and a
 * wicker basket on his back for taking the naughty away in. A boss: about
 * 2.4 tiles tall. He stamps, and the street throws Rock back.
 */

const FUR = pelt({ over: '#3a2618', under: '#140c08', vary: 0.22, freq: 9, strands: 0.45, sfreq: 120, flow: 1 });
const FACE = '#6a2418';
const HORN = '#3a3028';
const IRON = '#5a4e48';

export default person({
  name: 'krampus',
  scale: 2.55,
  b: 1.4,
  skin: FACE,
  shape: { legs: 0.95, torso: 1.06, head: 1.0, girth: 1.25, hips: 1.1 },
  belly: 0.6,
  look: { torso: FUR, sleeve: FUR, cuff: FUR, hand: '#2a1410', legs: FUR, boot: '#16100c' },
  mats: { torso: 'hair', sleeve: 'hair', cuff: 'hair', legs: 'hair', hand: 'skin', boot: 'bone' },
  face: { eyeColor: '#ffa018', brow: '#140c08', mood: 1, jaw: 1.25, blush: 0, ears: false },
  hair: {
    color: FUR,
    cap: [0.114, 0.1, 0.114],
    at: [0, 0.69, -0.012],
    locks: [
      [[0.08, 0.7, 0.0], [0.13, 0.58, -0.03], 0.04],
      [[-0.08, 0.7, 0.0], [-0.13, 0.58, -0.03], 0.04],
      [[0, 0.7, -0.1], [0, 0.52, -0.14], 0.055],
      [[0, 0.62, 0.08], [0, 0.55, 0.1], 0.03],
    ],
  },
  style: {
    attack: 'smite', heavy: 1, twist: 0,
    after(k, { clip, time, seed }) {
      if (clip === 'ko' || clip === 'hit' || clip === 'attack') return;
      const T = time + seed, shake = Math.sin(T * 7) * 0.12;
      // Hunched and leering, the switch up over his shoulder and shaken, the other hand clawing.
      k.turn('spine', 0.22, 0, 0);
      k.turn('chest', 0.08, Math.sin(T * 0.9) * 0.1, 0);
      hold(k, 'armR', -1.9 + shake, 0, -0.35);
      hold(k, 'foreR', -0.9 + shake, 0, 0);
      hold(k, 'armL', -0.5, 0, 0.45);
      hold(k, 'foreL', -0.8 + Math.sin(T * 3) * 0.2, 0, 0);
      k.turn('head', -0.1 + Math.sin(T * 1.7) * 0.08, Math.sin(T * 0.5) * 0.35, Math.sin(T * 1.1) * 0.12);
    },
  },
  extras(s, J, { pose }) {
    s.part('kit', () => {
      // The horns: a goat's, ridged, up off the brow and curling back and out.
      for (const m of [1, -1]) {
        const pts = [], radii = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10, a = t * 2.4;
          pts.push([m * (0.045 + 0.06 * t + 0.03 * Math.sin(a)), 0.76 + 0.09 * Math.sin(a * 0.9), 0.03 - 0.13 * t + 0.03 * Math.cos(a)]);
          radii.push(0.026 * (1 - t) + 0.004);
        }
        s.chain(pts, radii, { color: HORN, mat: 'bone', bone: 'head', k: 0.004, bump: [0.002, 160] });
        // A goat's ear, out sideways under the horn.
        s.flake([m * 0.1, 0.68, 0.0], [m * 0.17, 0.66, -0.02], [0, 1, 0.3], 0.03, 0.012, 0.3, { color: FACE, mat: 'skin', bone: 'head', k: 0.006 });
      }
      // Two fangs down over the lip, and the tongue out, long and red, lolling down onto his chest.
      for (const m of [1, -1]) s.cone([m * 0.024, 0.6, 0.1], 0.008, 0.028, { color: '#f4ecd8', mat: 'bone', bone: 'head', k: 0.002, rot: [Math.PI, 0, 0] });
      s.chain([[0, 0.605, 0.095], [0.004, 0.585, 0.125], [0.012, 0.55, 0.135], [0.008, 0.51, 0.13], [-0.004, 0.48, 0.122]], [0.016, 0.017, 0.015, 0.012, 0.009], { color: '#c41e2e', mat: 'skin', bone: 'head', k: 0.006 });
      // The cowbells at his belt.
      for (const [x, z] of [[0.11, 0.06], [-0.1, 0.07], [0.0, 0.12]]) {
        s.cone([x, 0.33, z], 0.03, 0.05, { color: '#a87a3a', mat: 'metal', bone: 'hips', k: 0.004 });
      }
      // The basket on his back.
      s.cylinder([0, 0.47, -0.15], 0.09, 0.2, { color: '#8a6a3a', mat: 'leather', bone: 'chest', k: 0.01, bump: [0.004, 70] });
      s.cylinder([0, 0.57, -0.15], 0.095, 0.015, { color: '#6a4a24', mat: 'leather', bone: 'chest', k: 0.004 });
    });
    // A chain over his shoulder and down across his chest to his hip.
    const links = [[0.1, 0.55, 0.0], [0.07, 0.52, 0.09], [0.02, 0.46, 0.12], [-0.04, 0.4, 0.12], [-0.1, 0.35, 0.08], [-0.13, 0.34, 0.0], [-0.1, 0.38, -0.1], [-0.02, 0.46, -0.12], [0.07, 0.53, -0.08], [0.1, 0.55, 0.0]];
    strap(s, links, { width: 0.014, thick: 0.014, round: true, color: IRON, mat: 'metal', over: ['top', 'body'], part: 'outer2', bone: 'chest', closed: true, bump: [0.006, 90] });
    // The birch switches: a bundle of thin twigs out of his right fist, tied with a red ribbon.
    const G = pose.grip('R');
    pose.hold(s, 'handR', () => s.part('kit', () => {
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9, spread = 0.012 + 0.03 * (i % 3) / 2;
        const tip = G.at(0.34 + (i % 3) * 0.03).map((v, j) => v + (G.up[j] * Math.cos(a) + G.out[j] * Math.sin(a)) * spread);
        s.limb(G.at(-0.05), tip, 0.006, 0.0018, { color: i % 2 ? '#d8d0c0' : '#5a4030', mat: 'leather', k: 0.002 });
      }
      s.torus(G.at(0.06), 0.016, 0.005, { color: '#c8101e', mat: 'cloth', k: 0.002 });
    }));
  },
});
