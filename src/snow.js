/**
 * Snow that looks like snow: six-armed crystals, each one of four kinds
 * (a fern of branches, a star with plates at its tips, a hexagonal plate,
 * a plain stellar flake), painted once on a canvas and drawn as little
 * cards that always face the camera. Each turns slowly about the way the
 * camera looks and flutters as it drifts (narrowing as it tips edge-on),
 * wandering left and right on the way down round Rock, and starts again
 * up above him where it lands.
 *
 * It replaces the engine's snow (plain squares, tumbling) at the stops
 * whose weather is `snow`; `effects.js` runs it.
 */

/** How many flakes, how far round Rock they fall and from how high, how big (and how near the camera they start to shrink, and are gone), and how they move. */
export const SNOW = Object.freeze({
  flakes: 650, reach: 11, height: 9,
  size: [0.05, 0.11], near: [2.5, 6], fall: 1.1, drift: [0.3, 0.1], wander: 0.45, spin: 0.6, flutter: 1.8,
  color: '#f4f8ff', opacity: 0.95,
});

const KINDS = 4;

/** One crystal, `r` out from (cx, cy), of kind `k`, on a 2D context: six arms, branched its own way, and a glow round it. */
function crystal(ctx, cx, cy, r, k) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(210, 228, 255, 0.9)';
  ctx.shadowBlur = r * 0.12;
  const line = (x0, y0, x1, y1, w) => {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  const hexagon = (rad, fill, w = 0) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    if (fill) ctx.fill();
    else { ctx.lineWidth = w; ctx.stroke(); }
  };
  const w = r * 0.075;
  for (let arm = 0; arm < 6; arm++) {
    ctx.save();
    ctx.rotate((arm / 6) * Math.PI * 2);
    // Each arm runs out along +x; a branch leaves it at 60 degrees each side.
    const branch = (at, length, width) => {
      const dx = Math.cos(Math.PI / 3) * length, dy = Math.sin(Math.PI / 3) * length;
      line(at, 0, at + dx, dy, width);
      line(at, 0, at + dx, -dy, width);
    };
    if (k === 0) {
      // A fern: the arm, and branches all along it, longest in the middle.
      line(0, 0, r, 0, w);
      for (const [at, len] of [[0.28, 0.2], [0.45, 0.3], [0.62, 0.26], [0.78, 0.16], [0.9, 0.08]]) branch(r * at, r * len, w * 0.7);
    } else if (k === 1) {
      // A star: the arm, a pair of branches, and a little plate at the tip.
      line(0, 0, r * 0.84, 0, w * 1.1);
      branch(r * 0.42, r * 0.24, w * 0.8);
      ctx.save();
      ctx.translate(r * 0.84, 0);
      hexagon(r * 0.12, false, w * 0.7);
      ctx.restore();
    } else if (k === 2) {
      // A plate: broad and short, its ribs running out to the corners, a notch of a branch at the edge.
      line(0, 0, r * 0.95, 0, w * 0.9);
      branch(r * 0.7, r * 0.18, w * 0.7);
    } else {
      // A plain stellar flake: long thin arms, one pair of branches far out.
      line(0, 0, r, 0, w * 0.8);
      branch(r * 0.64, r * 0.22, w * 0.65);
      branch(r * 0.3, r * 0.1, w * 0.6);
    }
    ctx.restore();
  }
  if (k === 2) {
    ctx.globalAlpha = 0.45;
    hexagon(r * 0.62, true);
    ctx.globalAlpha = 1;
    hexagon(r * 0.62, false, w * 0.8);
    hexagon(r * 0.3, false, w * 0.6);
  } else {
    hexagon(r * (k === 1 ? 0.2 : 0.13), true);
  }
  ctx.restore();
}

/** The four kinds of crystal side by side, two by two, on a canvas (null under node, where there is none). */
function atlas(GFX) {
  if (typeof document === 'undefined') return null;
  const cell = 128;
  const c = document.createElement('canvas');
  c.width = c.height = cell * 2;
  const ctx = c.getContext('2d');
  for (let k = 0; k < KINDS; k++) crystal(ctx, (k % 2 + 0.5) * cell, (Math.floor(k / 2) + 0.5) * cell, cell * 0.44, k);
  const t = new GFX.CanvasTexture(c);
  t.colorSpace = GFX.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The snow, in `scene`, its cards turned to `camera`. `start(venue)` it at a stop, `stop()` it, and `update` it once a frame round Rock. */
export function createSnow(GFX, scene, camera) {
  const n = SNOW.flakes;
  const positions = new Float32Array(n * 18);
  const uvs = new Float32Array(n * 12);
  const list = Array.from({ length: n }, (_, i) => {
    const kind = i % KINDS;
    const u0 = (kind % 2) * 0.5, v0 = Math.floor(kind / 2) * 0.5;
    // The canvas's top row is the texture's top (v = 1): the cell's corners in the order the card's are put.
    const [ua, ub, va, vb] = [u0, u0 + 0.5, 1 - v0 - 0.5, 1 - v0];
    const corners = [[ua, va], [ub, va], [ub, vb], [ua, va], [ub, vb], [ua, vb]];
    corners.forEach(([u, v], c) => { uvs[i * 12 + c * 2] = u; uvs[i * 12 + c * 2 + 1] = v; });
    return {
      x: 0, y: 0, z: 0, p: Math.random() * 100,
      size: SNOW.size[0] + Math.random() * (SNOW.size[1] - SNOW.size[0]),
      spin: (Math.random() < 0.5 ? -1 : 1) * SNOW.spin * (0.5 + Math.random()),
      fall: SNOW.fall * (0.75 + Math.random() * 0.5),
    };
  });
  const geometry = new GFX.BufferGeometry();
  const attribute = new GFX.BufferAttribute(positions, 3);
  geometry.setAttribute('position', attribute);
  geometry.setAttribute('uv', new GFX.BufferAttribute(uvs, 2));
  const material = new GFX.MeshBasicMaterial({
    name: 'snowflakes', color: new GFX.Color(SNOW.color), map: atlas(GFX), transparent: true, opacity: SNOW.opacity,
    side: GFX.DoubleSide, depthWrite: false, toneMapped: false,
  });
  const mesh = new GFX.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);

  let ground = null, seeded = false, time = 0;
  const heightAt = (x, z) => ground?.heightAt?.(x, z) ?? null;

  /** A flake somewhere round (x, z), `up` of the way up its fall. */
  const reseed = (f, x, y, z, up = Math.random()) => {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * SNOW.reach;
    f.x = x + Math.cos(a) * r;
    f.z = z + Math.sin(a) * r;
    f.y = y + up * SNOW.height;
  };

  return {
    mesh,
    /** Snow at `venue` (anything with `heightAt(x, z)`), from the top. */
    start(venue) {
      ground = venue;
      seeded = false;
      mesh.visible = true;
    },
    stop() {
      mesh.visible = false;
    },
    get falling() { return mesh.visible; },

    /** The flakes on down round (x, y, z), each card square to the camera. */
    update(dt, x, y, z) {
      if (!mesh.visible) return;
      time += dt;
      if (!seeded) {
        for (const f of list) reseed(f, x, y - 2, z);
        seeded = true;
      }
      // The camera's right and up, from the last frame drawn: the way every card lies.
      const e = camera.matrixWorld.elements;
      const rx = e[0], ry = e[1], rz = e[2], ux = e[4], uy = e[5], uz = e[6];
      const cx = e[12], cy = e[13], cz = e[14];
      const [dx, dz] = SNOW.drift;
      for (let i = 0; i < n; i++) {
        const f = list[i];
        f.x += (dx + Math.sin(time * 0.9 + f.p) * SNOW.wander) * dt;
        f.y -= f.fall * dt;
        f.z += (dz + Math.cos(time * 0.7 + f.p * 1.3) * SNOW.wander) * dt;
        if (f.y < (heightAt(f.x, f.z) ?? y - 8)) reseed(f, x, y - 2, z, 1);
        if (Math.abs(f.x - x) > SNOW.reach || Math.abs(f.z - z) > SNOW.reach) reseed(f, x, y - 2, z);
        // Turned about the view, and narrowed as it tips over and back.
        const a = f.p + time * f.spin;
        const tip = 0.45 + 0.55 * Math.abs(Math.cos(f.p * 0.7 + time * SNOW.flutter));
        // One drifting right past the lens would fill the screen: it shrinks away to nothing as it comes near.
        const near = Math.hypot(f.x - cx, f.y - cy, f.z - cz);
        const size = f.size * Math.min(1, Math.max(0, (near - SNOW.near[0]) / (SNOW.near[1] - SNOW.near[0])));
        const c = Math.cos(a) * size, s = Math.sin(a) * size;
        const ax = (rx * c + ux * s) * tip, ay = (ry * c + uy * s) * tip, az = (rz * c + uz * s) * tip;
        const bx = ux * c - rx * s, by = uy * c - ry * s, bz = uz * c - rz * s;
        const k = i * 18;
        const put = (o, sa, sb) => {
          positions[k + o] = f.x + ax * sa + bx * sb;
          positions[k + o + 1] = f.y + ay * sa + by * sb;
          positions[k + o + 2] = f.z + az * sa + bz * sb;
        };
        put(0, -1, -1); put(3, 1, -1); put(6, 1, 1);
        put(9, -1, -1); put(12, 1, 1); put(15, -1, 1);
      }
      attribute.needsUpdate = true;
    },
  };
}
