import { cloth, hold, person } from 'madness-classics/characters/person';
import { beard, mustache } from 'madness-classics/characters/wardrobe';

/**
 * The Nutcracker: the toy soldier off the mantelpiece, grown to the size of
 * a house and come to life on Christmas Eve, painted wood and gloss all
 * over. A red tunic with gold buttons and epaulettes and a black belt, white
 * breeches, tall black boots, white gloves; a big square head with rosy
 * cheeks, a white beard and mustache and the jaw that cracks the nuts,
 * snapping; a tall black shako with a gold plate and a white plume; a sabre
 * at the shoulder. Marches on the beat. A boss: about 2.7 tiles tall.
 */

const RED = cloth('#c0121e', '#7e0a12', { vary: 0.02, grain: 0.01 });
const WHITE = cloth('#f6f2ea', '#d4d0c6', { vary: 0.02, grain: 0.01 });
const BLACK = '#121216';
const GOLD = '#e4b44a';

export default person({
  name: 'nutcracker',
  scale: 2.7,
  b: 1.25,
  skin: '#f2caa2',
  shape: { legs: 1.05, torso: 1.0, head: 1.3, girth: 1.08 },
  look: {
    torso: RED, sleeve: RED, cuff: GOLD, hand: '#f6f4ee', legs: WHITE, boot: BLACK, boots: 0.24,
    belt: BLACK, buckle: GOLD, beltWide: 2.6, tuck: true,
  },
  mats: { torso: 'plastic', sleeve: 'plastic', cuff: 'metal', hand: 'cloth', legs: 'plastic', boot: 'plastic' },
  face: { eyeColor: '#16161a', brow: '#f4f4f4', blush: 1.4, jaw: 1.45 },
  hair: { color: '#f4f4f4', locks: [[[0.095, 0.7, -0.02], [0.11, 0.6, -0.05], 0.03, 0.5], [[-0.095, 0.7, -0.02], [-0.11, 0.6, -0.05], 0.03, 0.5]] },
  style: {
    attack: 'thrust', heavy: 0.7,
    after(k, { clip, time, seed }) {
      if (clip === 'ko' || clip === 'hit' || clip === 'attack') return;
      const T = time + seed;
      // Stiff as a toy: the sabre up at the right shoulder, the left arm straight at his side, the head snapping round.
      hold(k, 'armR', -0.5, 0, -0.15);
      hold(k, 'foreR', -1.6, 0, 0);
      hold(k, 'armL', 0, 0, 0.08);
      hold(k, 'foreL', 0, 0, 0);
      const snap = Math.round(Math.sin(T * 0.8) * 2) / 2;
      k.turn('head', 0, snap * 0.35, 0);
      k.turn('spine', -0.04, 0, 0);
    },
  },
  extras(s, J, { pose }) {
    // A full white beard and a mustache, the jaw painted under them.
    beard(s, { color: '#f6f6f8', long: 1.1, thick: 0.012, high: 0.62 });
    mustache(s, { color: '#f6f6f8', wide: 1.5, droop: 0.2 });
    s.part('kit', () => {
      // The mouth: the black slot the nuts go in.
      s.box([0, 0.612, 0.104], [0.034, 0.006, 0.01], 0.003, { color: '#2a0808', mat: 'plastic', bone: 'head', k: 0.002 });
      // The shako: tall and black, a gold plate on the front, a gold band, the peak, and a white plume.
      s.cylinder([0, 0.82, -0.005], 0.1, 0.17, { color: BLACK, mat: 'plastic', bone: 'head', k: 0.008 });
      s.cylinder([0, 0.745, -0.005], 0.104, 0.02, { color: GOLD, mat: 'metal', bone: 'head', k: 0.003 });
      s.box([0, 0.8, 0.1], [0.03, 0.04, 0.006], 0.004, { color: GOLD, mat: 'metal', bone: 'head', k: 0.002 });
      s.box([0, 0.738, 0.11], [0.08, 0.006, 0.03], 0.004, { color: BLACK, mat: 'plastic', bone: 'head', k: 0.003, rot: [0.25, 0, 0] });
      s.limb([0, 0.9, 0.03], [0, 0.97, 0.01], 0.022, 0.012, { color: '#ffffff', mat: 'cloth', bone: 'head', k: 0.01 });
      // Gold buttons down the front, the epaulettes on the shoulders, and the cross-belt.
      for (let i = 0; i < 4; i++) s.sphere([0, 0.41 + i * 0.04, 0.112], 0.007, { color: GOLD, mat: 'metal', bone: 'chest', k: 0.001 });
      for (const m of [1, -1]) {
        s.ellipsoid([m * 0.115, 0.535, 0], [0.04, 0.012, 0.04], { color: GOLD, mat: 'metal', bone: 'chest', k: 0.004 });
        for (let i = 0; i < 6; i++) s.limb([m * (0.09 + i * 0.01), 0.53, 0.03 - i * 0.012], [m * (0.1 + i * 0.012), 0.5, 0.035 - i * 0.012], 0.003, 0.003, { color: GOLD, mat: 'metal', bone: 'chest', k: 0.001 });
      }
    });
    // The sabre: a gold hilt and a long curved silver blade, up at the shoulder.
    const G = pose.grip('R');
    pose.hold(s, 'handR', () => s.part('kit', () => {
      s.limb(G.at(-0.03), G.at(0.05), 0.008, 0.008, { color: GOLD, mat: 'metal', k: 0.002 });
      s.torus(G.at(0.0), 0.022, 0.004, { color: GOLD, mat: 'metal', k: 0.001 });
      const blade = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6, c = G.at(0.06 + t * 0.4);
        blade.push(c.map((v, j) => v + G.out[j] * 0.04 * t * t));
      }
      s.chain(blade, blade.map((_, i) => 0.008 - i * 0.0009), { color: '#d8dce4', mat: 'metal', k: 0.002 });
    }));
  },
});
