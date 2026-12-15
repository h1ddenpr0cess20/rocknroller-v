import { add, clamp, cross, glowSheet, lin, mix, norm, once, Pour, random, rgb, rotate, scale, Sheet, sheetTexture, sub } from './build.js';

/**
 * The Christmas tree: a Nordmann fir, grown here a whorl at a time and then
 * dressed, as a prop (`kind: 'xmastree'`) that fills its footprint.
 *
 * The tree. A straight leader with the branches standing out from it in
 * whorls, a new whorl every hand's width up, each a little shorter than the
 * one under it, so it comes to a cone; each branch going out and up, bowing
 * under its own weight and turning its tip up again at the end. Along each
 * branch, sprays of needles: a spray on the line of it and smaller ones off
 * either side, each a card cut round its needles. The needles are painted
 * one at a time: a flat fir needle, glossy dark green over two pale lines,
 * the light catching it down one edge, lighter at the tip, throwing a soft
 * shadow on the ones under it; set in two rows along a twig, the side twigs
 * branching off it in pairs. The cover of the cut is kept all the way down
 * the texture's smaller sizes, so the tree is as full far off as close to.
 * It is darker deep inside than at the tips, the inside of it a dark cone
 * so you never see through it, and the new growth at the ends of the
 * branches a fresher green.
 *
 * Dressed: a string of lights wound round it from the skirt to the top,
 * each bulb in a soft halo, twinkling and chasing round on the beat; glass
 * baubles hung from the branch ends, red, gold, silver and midnight blue,
 * shiny and satin, round ones and drops, each on its gold cap; a gold bead
 * garland swagged round it in loops, sagging between the branch tips; a
 * gold star on top, its points beveled so each face catches the light
 * differently, glowing; and under it a red velvet skirt with a fur hem and
 * presents in wrapping paper (stripes, dots, stars), ribbons tied round
 * them and a bow on each.
 *
 * Options on the prop (from the venue): `height` in tiles (else a little
 * over twice its width), `lights` 'multi' (the old colored bulbs) or 'warm'
 * (all warm white), `snow` for snow lying on its branches outside,
 * `presents` false for none, and `seed`.
 */

/** The fir's sprays: a 512-pixel square of two, each a branchlet seen from above, its base at v = 0. */
function paintSprays() {
  const S = new Sheet(1024, 512);
  let rnd = random(1225);
  let lines = [];
  const NEEDLE = { root: lin('#24522c'), mid: lin('#357440'), tip: lin('#5f9f56'), shine: lin('#9ccc8e'), under: lin('#bcd2c2') };
  const TWIG = lin('#5a4a2a');
  const needle = (x, y, ang, len, w, k) => {
    const ex = x + Math.sin(ang) * len, ey = y + Math.cos(ang) * len;
    // Its shadow on what is under it, first.
    S.shade((x + ex) / 2 + 1.5, (y + ey) / 2 - 1.5, len * 0.42, 0.22);
    const hue = rnd();
    const silver = hue < 0.08;
    S.stroke(x, y, ex, ey, w, w * 0.78, (t, across) => {
      let c = t < 0.5 ? mix(NEEDLE.root, NEEDLE.mid, t * 2) : mix(NEEDLE.mid, NEEDLE.tip, (t - 0.5) * 2);
      // The light down one edge, the midrib a little lighter, the edges darker.
      if (across > 0.25) c = mix(c, NEEDLE.shine, (across - 0.25) * 0.55);
      if (Math.abs(across) < 0.14) c = mix(c, NEEDLE.shine, 0.18);
      if (across < -0.6) c = c.map((v) => v * 0.78);
      if (silver) c = mix(c, NEEDLE.under, 0.35);
      return c.map((v) => v * k);
    });
  };
  /** A twig from (x, y) along `ang` (0 is up the card), `len` long, needles both sides; `scale` sizes them. */
  const twig = (x, y, ang, len, size, k) => {
    const steps = Math.max(4, Math.round(len / 5.2));
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, bend = Math.sin(t * Math.PI) * 0.06;
      pts.push([x + Math.sin(ang + bend) * len * t, y + Math.cos(ang + bend) * len * t]);
    }
    lines.push({ pts, size });
    S.stroke(pts[0][0], pts[0][1], pts[steps][0], pts[steps][1], 2.4 * size, 1.1 * size, () => TWIG);
    // Needles under the twig (pointing out to the sides), then over it, the shortest at the tip.
    for (const layer of [0, 1]) {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const [px, py] = pts[i];
        for (const side of [-1, 1]) {
          if (layer === 1 && rnd() < 0.55) continue;
          const spread = layer ? 0.55 + rnd() * 0.3 : 1.05 + rnd() * 0.3;
          const a = ang + side * spread - side * 0.12 * t;
          const l = size * (layer ? 26 : 34) * (0.62 + 0.38 * Math.sqrt(1 - t * 0.85)) * (0.88 + rnd() * 0.24);
          needle(px + (rnd() - 0.5) * 2, py, a, l, size * (layer ? 2.4 : 2.7), k * (layer ? 1.06 : 0.92) * (0.9 + rnd() * 0.2));
        }
      }
    }
    // A bud at the tip.
    const [tx, ty] = pts[steps];
    S.stroke(tx, ty, tx + Math.sin(ang) * 4 * size, ty + Math.cos(ang) * 4 * size, 2.6 * size, 2.0 * size, () => lin('#7a5a32'));
  };
  // Two sprays, and the same two again with snow lying on them.
  const SNOW = lin('#f6f9ff'), SHADOW = lin('#b8c6de');
  for (const [cx, variant, snowy] of [[128, 0, false], [384, 1, false], [640, 0, true], [896, 1, true]]) {
    rnd = random(1225 + variant * 7);
    lines = [];
    const top = 494, base = 14, len = top - base;
    // The side twigs, in pairs, the lower ones longer; then the leading twig over them.
    const pairs = variant ? [0.14, 0.33, 0.52, 0.7] : [0.2, 0.42, 0.62];
    pairs.forEach((t, i) => {
      for (const side of [-1, 1]) {
        const y = base + len * (t + (side > 0 ? 0.04 : 0));
        const ang = side * (0.62 + rnd() * 0.16);
        const l = (variant ? 96 : 104) * (1 - t * 0.55) * (0.9 + rnd() * 0.2);
        twig(cx + side * 2, y, ang, l, 0.82, 0.9 - i * 0.02);
      }
    });
    twig(cx, base, (rnd() - 0.5) * 0.08, len - 40, 1, 1);
    if (!snowy) continue;
    // Snow along the twigs, heaped where the needles hold it, its underside in blue shadow.
    const flake = random(77 + variant);
    for (const { pts, size } of lines) {
      for (let i = 1; i < pts.length - 1; i++) {
        if (flake() < 0.25) continue;
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const w = size * (7 + flake() * 9);
        S.stroke(x0 + (flake() - 0.5) * 4, y0, x1 + (flake() - 0.5) * 4, y1, w, w * (0.7 + flake() * 0.5), (t, across) => (across < -0.35 ? mix(SNOW, SHADOW, (-across - 0.35) * 1.4) : SNOW));
      }
    }
  }
  return S;
}

/** A sheet of wrapping paper, 128 pixels square, repeating: `pattern` stripes, dots or stars on `base` in `ink`. */
function paintPaper(pattern, base, ink) {
  const n = 128, S = new Sheet(n);
  const b = lin(base), k = lin(ink);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let c = b;
      if (pattern === 'stripes') {
        const u = ((x + y) / n * 4) % 1;
        if (u < 0.32) c = k;
        else if (u > 0.4 && u < 0.46) c = mix(b, k, 0.6);
      } else if (pattern === 'dots') {
        for (const [ox, oy] of [[0, 0], [0.5, 0.5]]) {
          const dx = ((x / n * 4 + ox) % 1) - 0.5, dy = ((y / n * 4 + oy) % 1) - 0.5;
          const d = Math.hypot(dx, dy);
          if (d < 0.17) c = mix(k, b, clamp((d - 0.15) * 50));
        }
      } else if (pattern === 'stars') {
        for (const [ox, oy] of [[0, 0], [0.5, 0.5]]) {
          const dx = ((x / n * 3 + ox) % 1) - 0.5, dy = ((y / n * 3 + oy) % 1) - 0.5;
          const a = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
          const edge = 0.1 + 0.07 * Math.cos(a * 5);
          if (r < edge) c = k;
        }
      } else if (pattern === 'plaid') {
        const u = (x / n * 4) % 1, v = (y / n * 4) % 1;
        const bx = u < 0.25 ? 0.55 : 0, by = v < 0.25 ? 0.55 : 0;
        c = mix(b, k, Math.min(0.85, bx + by));
        if (Math.abs(u - 0.62) < 0.02 || Math.abs(v - 0.62) < 0.02) c = mix(c, [1, 1, 1], 0.4);
      }
      // A faint grain in the paper.
      const g = 0.96 + 0.04 * Math.sin(x * 12.9898 + y * 78.233);
      S.over(y * n + x, c.map((v) => v * g), 1);
    }
  }
  return S;
}

/** The materials every tree shares, made once: the presents round the game take their paper and ribbons from here. */
export function materialsOf(GFX) {
  return once(GFX, 'xmastree', () => {
    const sprays = sheetTexture(GFX, paintSprays(), { cutoff: 0.5 });
    const glow = sheetTexture(GFX, glowSheet(64), { cutoff: 0.01 });
    const std = (o) => new GFX.MeshStandardMaterial(o);
    const phys = (o) => new GFX.MeshPhysicalMaterial(o);
    const paper = [
      ['stripes', '#b0121e', '#f4efe6'], ['dots', '#1b5e3a', '#f2e6c8'], ['stars', '#1d2f6a', '#e8c35a'],
      ['plaid', '#a01624', '#1d4a2c'], ['stripes', '#e8c35a', '#a01624'], ['dots', '#f4efe6', '#b0121e'],
    ].map(([p, b, k]) => std({ name: `paper ${p}`, map: sheetTexture(GFX, paintPaper(p, b, k), { cutoff: 0.01, repeat: true }), roughness: 0.55 }));
    return {
      needles: std({ name: 'fir needles', map: sprays, alphaTest: 0.5, vertexColors: true, roughness: 0.88, envMapIntensity: 0.35, side: GFX.DoubleSide }),
      heart: std({ name: 'fir heart', color: new GFX.Color('#10281a'), roughness: 1 }),
      bark: std({ name: 'fir bark', color: new GFX.Color('#4a3424'), roughness: 0.95, vertexColors: true }),
      shiny: phys({ name: 'bauble shiny', color: new GFX.Color('#ffffff'), metalness: 0.3, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 }),
      satin: phys({ name: 'bauble satin', color: new GFX.Color('#ffffff'), metalness: 0.15, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
      gold: std({ name: 'gold', color: new GFX.Color('#e0b04a'), metalness: 1, roughness: 0.22 }),
      star: std({ name: 'star', color: new GFX.Color('#f4cf5a'), metalness: 0.9, roughness: 0.2, emissive: new GFX.Color('#ffb52a'), emissiveIntensity: 0.55, flatShading: true }),
      bulb: new GFX.MeshBasicMaterial({ name: 'bulb', color: new GFX.Color('#ffffff'), toneMapped: false }),
      halo: new GFX.MeshBasicMaterial({ name: 'bulb halo', map: glow, color: new GFX.Color('#ffffff'), transparent: true, opacity: 0.85, blending: GFX.AdditiveBlending, depthWrite: false, toneMapped: false, side: GFX.DoubleSide }),
      glow: new GFX.SpriteMaterial({ name: 'star glow', map: glow, color: new GFX.Color('#ffd27a'), blending: GFX.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }),
      wire: std({ name: 'light wire', color: new GFX.Color('#16301c'), roughness: 0.6 }),
      snow: std({ name: 'snow', color: new GFX.Color('#f2f6ff'), roughness: 0.9 }),
      velvet: std({ name: 'velvet', color: new GFX.Color('#8e0f1a'), roughness: 0.85 }),
      fur: std({ name: 'fur', color: new GFX.Color('#f4f1ea'), roughness: 1 }),
      ribbon: [
        std({ name: 'ribbon gold', color: new GFX.Color('#e2b44c'), metalness: 0.6, roughness: 0.3 }),
        std({ name: 'ribbon red', color: new GFX.Color('#c0141f'), roughness: 0.35 }),
        std({ name: 'ribbon white', color: new GFX.Color('#f4f1ea'), roughness: 0.4 }),
        std({ name: 'ribbon green', color: new GFX.Color('#1f6b3c'), roughness: 0.35 }),
      ],
      paper,
    };
  });
}

/**
 * A present, `w` × `h` × `d`, `s` its size for the bow: wrapped in `paper`,
 * a ribbon each way round it in `ribbon`, a bow of two loops and a knot on
 * top. Stands on its own origin.
 */
export function gift(GFX, { w, h, d, s = Math.min(w, d) }, paper, ribbon) {
  const box = new GFX.Group();
  const body = new GFX.Mesh(new GFX.BoxGeometry(w, h, d), paper);
  body.position.y = h / 2;
  body.castShadow = true; body.receiveShadow = true;
  const band = Math.max(0.018, s * 0.12);
  const r1 = new GFX.Mesh(new GFX.BoxGeometry(w + 0.006, h + 0.006, band), ribbon);
  r1.position.y = h / 2;
  const r2 = new GFX.Mesh(new GFX.BoxGeometry(band, h + 0.006, d + 0.006), ribbon);
  r2.position.y = h / 2;
  box.add(body, r1, r2);
  for (const sgn of [-1, 1]) {
    const loop = new GFX.Mesh(new GFX.TorusGeometry(s * 0.16, s * 0.035, 6, 14), ribbon);
    loop.position.set(sgn * s * 0.13, h + s * 0.1, 0);
    loop.rotation.set(0, 0, sgn * 0.5);
    loop.scale.set(1, 0.75, 1.8);
    box.add(loop);
  }
  const knot = new GFX.Mesh(new GFX.SphereGeometry(s * 0.06, 10, 8), ribbon);
  knot.position.y = h + s * 0.04;
  box.add(knot);
  return box;
}

/** The bulbs' colors: the old multicolored string, or warm white. */
const BULBS = {
  multi: ['#ff2a2a', '#2aff5a', '#3a6aff', '#ffb02a', '#ff4ad8', '#fff0c0'].map(rgb),
  warm: ['#ffd89a', '#ffe2b0', '#ffcf86'].map(rgb),
};

/** How far a bulb's glow spreads, against the bulb. */
const HALO = 5;

/** The baubles' colors. */
const BAUBLES = ['#d0101e', '#f0b830', '#dfe3ea', '#1f52c4', '#a00e2c', '#f4f1ea', '#d0101e', '#f0b830'].map(lin);

/** A five-pointed star, beveled to a ridge down each point, facing +z: its outer radius `R`, `depth` thick. */
function starGeometry(GFX, R, depth) {
  const P = new Pour();
  const rim = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.42 : R;
    rim.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
  }
  for (const side of [1, -1]) {
    const c = [0, 0, depth * side];
    for (let i = 0; i < 10; i++) {
      const a = rim[i], b = rim[(i + 1) % 10];
      const n = norm(cross(sub(a, c), sub(b, c)).map((v) => v * side));
      const ia = P.vertex(c, n), ib = P.vertex(a, n), ic = P.vertex(b, n);
      if (side > 0) P.tri(ia, ib, ic); else P.tri(ia, ic, ib);
    }
  }
  return P.geometry(GFX);
}

/** A drop ornament's outline, turned: round at the bottom, drawn out to a point at the top under the cap. */
function dropGeometry(GFX) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = -1 + t * 2.4;
    const r = t < 0.42 ? Math.sin((t / 0.42) * Math.PI / 2) : Math.max(0, 1 - (t - 0.42) / 0.58) ** 1.6;
    pts.push(new GFX.Vector2(Math.max(0.001, r * 0.95), y));
  }
  return new GFX.LatheGeometry(pts, 20);
}

export function xmastree(GFX, spec) {
  const M = materialsOf(GFX);
  const rnd = random(spec.seed ?? (spec.x * 73 + spec.z * 31 + 7));
  const R = Math.min(spec.w, spec.d) / 2 - 0.03;
  const H = spec.height ?? Math.max(1.5, R * 2.5);
  const group = new GFX.Group();
  group.name = 'christmas tree';
  // How big a tree it is, against a tabletop one: the sprays, baubles and bulbs grow with it, but slower.
  const big = clamp(R / 0.8, 0.6, 4);
  const grow = Math.pow(big, 0.55);

  // ——— the shape: where the whorls are and how far each reaches.
  const y0 = H * 0.17, top = H * 0.96;
  const reach = (y) => R * 0.88 * Math.pow(clamp((top - y) / (top - y0)), 0.88);
  const tiers = Math.round(clamp(H / (0.15 + 0.045 * grow), 9, 34));
  const cardLen = 0.2 * grow;

  const needles = new Pour();
  const bark = new Pour();
  const tips = [];

  /** A spray of needles, a card from `at` along `d` (unit), `len` long, laid in the plane with `side` across it. */
  const spray = (at, d, side, len, k, depth, snowy = false) => {
    const w = len * 0.5;
    const u0 = (rnd() < 0.5 ? 0 : 0.25) + (snowy ? 0.5 : 0);
    const up = norm(cross(side, d));
    const n0 = up[1] < 0 ? scale(up, -1) : up;
    const rows = [0, 0.5, 1];
    const ids = [];
    for (const t of rows) {
      // It bends down a little along its length, as a spray does under its own weight.
      const p = add(add(at, scale(d, len * t)), [0, -len * 0.14 * t * t, 0]);
      for (const s of [-1, 1]) {
        const q = add(p, scale(side, (s * w) / 2));
        // Lit as if the tree were a soft round thing, not a heap of cards: the normal leans out from the middle of it.
        const out = norm([q[0], (q[1] - H * 0.42) * 0.55 + R * 0.25, q[2]]);
        const n = norm(mix(n0, out, 0.62));
        const deep = clamp(Math.hypot(q[0], q[2]) / Math.max(0.05, reach(q[1]) + 0.04));
        const shade = (0.42 + 0.58 * Math.pow(deep, 1.4)) * k * (0.78 + 0.22 * t);
        // The new growth at the ends of the branches is fresher, a little yellower.
        const fresh = depth > 0.82 && t > 0.4 ? [1.1, 1.14, 0.92] : [1, 1, 1];
        ids.push(needles.vertex(q, n, [u0 + (s < 0 ? 0 : 0.25), t], (snowy ? [1, 1, 1] : fresh).map((v) => v * (snowy ? 0.55 + shade * 0.45 : shade))));
      }
    }
    needles.quad(ids[0], ids[1], ids[3], ids[2]);
    needles.quad(ids[2], ids[3], ids[5], ids[4]);
  };

  // ——— the trunk: up the middle, tapering to the leader.
  bark.tube([[0, 0, 0], [0, H * 0.3, 0], [0, H * 0.7, 0], [0, top, 0]], (t) => (0.035 + 0.03 * big) * (1 - t * 0.85), { sides: 8, color: () => [1, 1, 1] });

  // ——— the whorls.
  for (let k = 0; k < tiers; k++) {
    const f = k / (tiers - 1);
    const y = y0 + (top - y0 - H * 0.05) * Math.pow(f, 1.04) + (rnd() - 0.5) * 0.02 * H / tiers;
    const r = reach(y);
    const m = Math.max(3, Math.round((4.5 + 3.5 * (1 - f)) * Math.min(1.7, 0.85 + big * 0.25)));
    const turn = k * 2.39996;
    for (let j = 0; j < m; j++) {
      const a = turn + (j / m) * Math.PI * 2 + (rnd() - 0.5) * (1.1 / m);
      const out = [Math.cos(a), 0, Math.sin(a)];
      const L = r * (0.86 + rnd() * 0.18);
      if (L < 0.04) continue;
      // Out and up, bowing under its weight, and the tip turned up again.
      const rise = 0.32 * f - 0.04, droop = 0.2 * (1 - f) + 0.06, curl = 0.13;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const s = i / 8;
        pts.push(add([0, y, 0], add(scale(out, L * s), [0, L * (rise * s - droop * s * s + curl * Math.pow(s, 4)), 0])));
      }
      bark.tube(pts, (t) => (0.012 + 0.008 * big) * (1 - t * 0.8), { sides: 5, cap: false, color: () => [0.85, 0.85, 0.85] });
      const at = (s) => {
        const i = Math.min(7, Math.floor(s * 8)), u = s * 8 - i;
        return add(pts[i], scale(sub(pts[i + 1], pts[i]), u));
      };
      const dirAt = (s) => norm(sub(at(Math.min(1, s + 0.06)), at(Math.max(0, s - 0.06))));
      const count = Math.max(3, Math.round(L / (cardLen * 0.42)));
      for (let i = 0; i < count; i++) {
        const s = 0.16 + (0.84 * (i + 0.5)) / count;
        const p = at(s), d = dirAt(s);
        const across = norm(cross([0, 1, 0], d));
        // The spray on the line of the branch, rolled a little either way.
        const roll = (rnd() - 0.5) * 0.7;
        const side = rotate(across, d, roll);
        const len = cardLen * (0.82 + rnd() * 0.3) * (s < 0.4 ? 0.85 : 1) * (0.75 + 0.25 * Math.min(1, L / (cardLen * 2)));
        spray(add(p, scale(d, -len * 0.2)), rotate(d, [0, 1, 0], (rnd() - 0.5) * 0.25), side, len, 0.92 + rnd() * 0.16, s);
        // And smaller ones off either side of it, every other step.
        if (i % 2 === (k % 2)) {
          for (const sgn of [-1, 1]) {
            const dd = rotate(rotate(d, [0, 1, 0], sgn * (0.75 + rnd() * 0.25)), across, 0.1);
            spray(p, norm(dd), rotate(norm(cross([0, 1, 0], dd)), dd, (rnd() - 0.5) * 0.5), len * 0.72, 0.88 + rnd() * 0.15, s * 0.95);
          }
        }
      }
      tips.push({ p: at(0.9), out, y, f });
    }
  }
  // The leader: sprays standing up round the top, the tip of the tree.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const d = norm([Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35]);
    spray([0, top - cardLen * 0.9, 0], d, [Math.cos(a + Math.PI / 2), 0, Math.sin(a + Math.PI / 2)], cardLen * 1.1, 1.05, 1);
  }

  // The outside of it: sprays all over the cone, facing out, hanging down off the ends of the branches, so it
  // reads as a full tree from anywhere and not as a hat stand. As many as it takes to cover it a few times over.
  // In tiers: each whorl's sprays hang from it like a skirt, reaching furthest at its hem, with a shadowed
  // gap under it before the next, which is what makes a fir look like a fir from across the room.
  const slant = Math.hypot(R, top - y0);
  const shell = Math.round((Math.PI * R * slant * 3.4) / (cardLen * cardLen * 0.5));
  const gap = (top - y0) / tiers;
  for (let i = 0, made = 0; made < shell && i < shell * 4; i++) {
    const k = Math.floor(rnd() * tiers);
    const hang = Math.pow(rnd(), 0.8);
    const y = y0 + (top - y0 - H * 0.05) * Math.pow(k / (tiers - 1), 1.04) - hang * gap * 1.15;
    const r = reach(y + hang * gap * 1.15) * (0.82 + 0.2 * hang);
    if (rnd() > (r + 0.05) / R) continue;
    made++;
    const a = made * 2.39996 + rnd() * 0.4;
    const n = [Math.cos(a), 0, Math.sin(a)];
    // Out and down, more down at the hem.
    let d = norm(add(scale(n, 0.8 - hang * 0.3), [0, -0.15 - hang * 0.55 - rnd() * 0.2, 0]));
    d = rotate(d, n, (rnd() - 0.5) * 1.4);
    const side = norm(cross(n, d));
    const len = cardLen * (0.85 + rnd() * 0.35);
    const at = add([n[0] * r * (0.74 + rnd() * 0.2), y, n[2] * r * (0.74 + rnd() * 0.2)], scale(d, -len * 0.25));
    // Outside, snow lies along the tops of the tiers.
    const snowy = Boolean(spec.snow) && hang < 0.5 && rnd() < 0.55;
    spray(at, d, rotate(side, d, (rnd() - 0.5) * 0.6), len, (0.9 + rnd() * 0.18) * (1 - 0.18 * (1 - hang)), 0.86 + 0.14 * hang, snowy);
  }

  const leaves = new GFX.Mesh(needles.geometry(GFX), M.needles);
  leaves.castShadow = true; leaves.receiveShadow = true;
  const wood = new GFX.Mesh(bark.geometry(GFX), M.bark);
  wood.castShadow = true;
  // The heart of it: a dark cone inside the branches, so there is no seeing through.
  const heartH = top - y0 * 0.6;
  const heart = new GFX.Mesh(new GFX.ConeGeometry(R * 0.6, heartH, 14, 1, true), M.heart);
  heart.position.y = y0 * 0.6 + heartH / 2;
  group.add(leaves, wood, heart);

  // ——— the lights: a string wound round it from the bottom to the top, each bulb in a halo.
  const palette = BULBS[spec.lights ?? 'multi'] ?? BULBS.multi;
  const turns = Math.max(5, Math.round(H / (0.3 + 0.06 * grow)));
  const wirePts = [];
  const bulbs = [];
  const spacing = 0.085 * grow;
  let travelled = 0, last = null;
  for (let i = 0; i <= turns * 48; i++) {
    const u = i / (turns * 48);
    const y = y0 * 0.7 + (top - y0 * 0.7 - 0.06 * H) * Math.pow(u, 0.92);
    const a = u * turns * Math.PI * 2;
    const r = reach(y) * 0.86;
    const p = [Math.cos(a) * r, y + Math.sin(a * 3.1) * 0.01, Math.sin(a) * r];
    wirePts.push(p);
    if (last) travelled += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]);
    last = p;
    if (travelled >= spacing) {
      travelled = 0;
      const out = norm([p[0], 0.25, p[2]]);
      bulbs.push({ yaw: Math.atan2(p[0], p[2]), p: add(p, scale(out, 0.028 * grow)), color: palette[bulbs.length % palette.length], phase: rnd() * Math.PI * 2, rate: 1.2 + rnd() * 2.2, chase: bulbs.length % 4 });
    }
  }
  const wireP = new Pour();
  wireP.tube(wirePts, () => 0.003 * grow, { sides: 4, cap: false });
  group.add(new GFX.Mesh(wireP.geometry(GFX), M.wire));
  const bulbR = 0.013 * grow;
  const makeBulbs = (geo, mat, k) => {
    const mesh = new GFX.InstancedMesh(geo, mat, bulbs.length);
    for (const b of bulbs) mesh.add(b.p[0], b.p[1], b.p[2], b.yaw, bulbR * k, b.color);
    mesh.update();
    return mesh;
  };
  const bulbMesh = makeBulbs(new GFX.SphereGeometry(1, 10, 8), M.bulb, 1);
  const haloMesh = makeBulbs(new GFX.PlaneGeometry(2, 2), M.halo, HALO);
  group.add(bulbMesh, haloMesh);

  // ——— the baubles, hung from the branch ends, not too close to each other.
  const ballR = 0.046 * grow;
  const hung = [];
  const shuffled = tips.filter((t) => t.f < 0.93).sort(() => rnd() - 0.5);
  const want = Math.round(tips.length * 0.42);
  for (const t of shuffled) {
    if (hung.length >= want) break;
    const r = ballR * (0.8 + rnd() * 0.45);
    // Hung off the very end of the branch, out where it shows.
    const out = reach(t.p[1]) * 0.98 + r * 0.4;
    const p = [t.out[0] * out, t.p[1] - r * 1.25 - 0.012 * grow, t.out[2] * out];
    if (hung.some((h) => Math.hypot(h.p[0] - p[0], h.p[1] - p[1], h.p[2] - p[2]) < (h.r + r) * 1.9)) continue;
    if (Math.hypot(p[0], p[2]) + r > R) continue;
    hung.push({ p, r, color: BAUBLES[Math.floor(rnd() * BAUBLES.length)], drop: rnd() < 0.28, satin: rnd() < 0.35 });
  }
  const ballGeo = new GFX.SphereGeometry(1, 22, 16);
  const dropGeo = dropGeometry(GFX);
  const capGeo = new GFX.CylinderGeometry(0.28, 0.32, 0.34, 10);
  const kinds = [[false, false], [false, true], [true, false], [true, true]];
  for (const [drop, satin] of kinds) {
    const these = hung.filter((h) => h.drop === drop && h.satin === satin);
    if (!these.length) continue;
    const mesh = new GFX.InstancedMesh(drop ? dropGeo : ballGeo, satin ? M.satin : M.shiny, these.length);
    for (const h of these) mesh.add(h.p[0], h.p[1], h.p[2], rnd() * 6, h.r, h.color);
    mesh.update();
    mesh.castShadow = true;
    group.add(mesh);
  }
  const caps = new GFX.InstancedMesh(capGeo, M.gold, hung.length);
  for (const h of hung) caps.add(h.p[0], h.p[1] + h.r * (h.drop ? 1.42 : 0.98), h.p[2], 0, h.r);
  caps.update();
  group.add(caps);

  // ——— the garland: gold beads swagged round it in loops, sagging between the branch tips.
  const beads = [];
  const loops = Math.max(3, Math.round(H / (0.55 + 0.1 * grow)));
  for (let l = 0; l < loops; l++) {
    const y = y0 + 0.15 * H + ((top - y0 - 0.3 * H) * (l + 0.5)) / loops;
    const swags = Math.max(5, Math.round((reach(y) * Math.PI * 2) / (0.42 * grow)));
    const phase = l * 0.9;
    for (let s = 0; s < swags; s++) {
      const a0 = phase + (s / swags) * Math.PI * 2, a1 = phase + ((s + 1) / swags) * Math.PI * 2;
      const r = reach(y) * 0.9;
      const p0 = [Math.cos(a0) * r, y, Math.sin(a0) * r], p1 = [Math.cos(a1) * r, y, Math.sin(a1) * r];
      const span = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
      const n = Math.max(4, Math.round(span / (0.024 * grow)));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const a = a0 + (a1 - a0) * t;
        // Sagging between, held out a little at the middle by the branches under it.
        const sag = Math.sin(t * Math.PI) * span * 0.22;
        const rr = r + Math.sin(t * Math.PI) * 0.045 * grow;
        beads.push([Math.cos(a) * rr, y - sag, Math.sin(a) * rr]);
      }
    }
  }
  const beadMesh = new GFX.InstancedMesh(new GFX.SphereGeometry(1, 8, 6), M.gold, beads.length);
  for (const b of beads) beadMesh.add(b[0], b[1], b[2], 0, 0.0085 * grow);
  beadMesh.update();
  group.add(beadMesh);

  // ——— the star on top, glowing.
  const starR = 0.11 * grow;
  const star = new GFX.Mesh(starGeometry(GFX, starR, starR * 0.32), M.star);
  star.position.set(0, top + starR * 0.95, 0);
  star.rotation.y = Math.PI / 4;
  star.castShadow = true;
  const spike = new GFX.Mesh(new GFX.CylinderGeometry(0.01 * grow, 0.016 * grow, starR * 0.9, 8), M.gold);
  spike.position.set(0, top + starR * 0.05, 0);
  const halo = new GFX.Sprite(M.glow);
  halo.scale.set(starR * 5.5, starR * 5.5, 1);
  halo.position.copy(star.position);
  group.add(star, spike, halo);

  // ——— the skirt, and the presents on it.
  const skirtR = Math.min(R * 0.92, 0.3 + R * 0.5);
  const skirt = new GFX.Mesh(new GFX.CylinderGeometry(skirtR, skirtR * 1.02, 0.03, 40), M.velvet);
  skirt.position.y = 0.015;
  skirt.receiveShadow = true;
  const hem = new GFX.Mesh(new GFX.TorusGeometry(skirtR, 0.022 * grow, 8, 48), M.fur);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.03;
  group.add(skirt, hem);
  if (spec.presents !== false) {
    const count = Math.round(4 + big * 1.5);
    const placed = [];
    for (let i = 0; i < count * 4 && placed.length < count; i++) {
      const s = (0.16 + rnd() * 0.12) * Math.min(1.6, grow) * (R < 0.6 ? 0.75 : 1);
      const w = s * (0.8 + rnd() * 0.5), d = s * (0.8 + rnd() * 0.4), h = s * (0.55 + rnd() * 0.5);
      const a = rnd() * Math.PI * 2, r = R * (0.5 + rnd() * 0.36);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const half = Math.hypot(w, d) / 2;
      if (Math.abs(x) + half > R || Math.abs(z) + half > R) continue;
      if (placed.some((p) => Math.hypot(p.x - x, p.z - z) < p.half + half)) continue;
      placed.push({ x, z, half });
      const box = gift(GFX, { w, h, d, s }, M.paper[Math.floor(rnd() * M.paper.length)], M.ribbon[Math.floor(rnd() * M.ribbon.length)]);
      box.position.set(x, 0.03, z);
      box.rotation.y = rnd() * Math.PI;
      group.add(box);
    }
  }

  // ——— the lights keep the beat: each bulb twinkles on its own, and they chase round the tree in fours.
  const live = new Float32Array(bulbs.length);
  return {
    group,
    update(time, beat = time * 2) {
      const step = Math.floor((beat ?? 0) * 2);
      for (let i = 0; i < bulbs.length; i++) {
        const b = bulbs[i];
        const twinkle = 0.78 + 0.22 * Math.sin(time * b.rate + b.phase);
        const chase = (step - b.chase) % 4 === 0 ? 1.25 : 1;
        live[i] = twinkle * chase;
      }
      for (const [mesh, k] of [[bulbMesh, 1], [haloMesh, HALO]]) {
        for (let i = 0; i < bulbs.length; i++) {
          const b = bulbs[i], v = live[i];
          mesh.setInstance(i, b.p[0], b.p[1], b.p[2], b.yaw, bulbR * k, [b.color[0] * v, b.color[1] * v, b.color[2] * v]);
        }
        mesh.update();
      }
      M.star.emissiveIntensity = 0.5 + 0.15 * Math.sin(time * 1.7);
      halo.material.opacity = 0.75 + 0.15 * Math.sin(time * 1.7);
    },
  };
}
