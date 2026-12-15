/**
 * Small tools for building the game's own props out of plain triangles:
 * a buffer that geometry is poured into, and pixels painted into a
 * texture without a canvas, so a prop is the same built in node as in the
 * page.
 */

/** A seeded random number generator: 0 to 1, the same run every time for a seed. */
export function random(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A hex color as [r, g, b], 0 to 1. */
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/** A hex color as linear [r, g, b], for painting into a sheet (which stores linear light and encodes sRGB). */
export const lin = (h) => rgb(h).map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ———————————————————————————————————————————————— vectors

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** `v` turned by `angle` round the unit axis `k`. */
export function rotate(v, k, angle) {
  const c = Math.cos(angle), s = Math.sin(angle), kv = cross(k, v), d = dot(k, v) * (1 - c);
  return [v[0] * c + kv[0] * s + k[0] * d, v[1] * c + kv[1] * s + k[1] * d, v[2] * c + kv[2] * s + k[2] * d];
}

// ———————————————————————————————————————————————— geometry

/** Triangles poured in a vertex at a time: positions, normals, texture coordinates and colors. */
export class Pour {
  constructor() {
    this.position = []; this.normal = []; this.uv = []; this.color = []; this.index = [];
  }

  get count() { return this.position.length / 3; }

  /** A vertex; its number back. */
  vertex(p, n, uv = [0, 0], c = [1, 1, 1]) {
    this.position.push(p[0], p[1], p[2]);
    this.normal.push(n[0], n[1], n[2]);
    this.uv.push(uv[0], uv[1]);
    this.color.push(c[0], c[1], c[2]);
    return this.count - 1;
  }

  tri(a, b, c) { this.index.push(a, b, c); }

  /** A quad of four vertices already poured, a b c d round it. */
  quad(a, b, c, d) { this.index.push(a, b, c, a, c, d); }

  /**
   * A tube along `points` (each [x, y, z]), `radius(t)` thick at t 0 to 1 along it, `sides` round, its color
   * `color(t)`; `cap` closes the far end with a point.
   */
  tube(points, radius, { sides = 6, color = () => [1, 1, 1], cap = true } = {}) {
    const n = points.length;
    if (n < 2) return;
    let side = null;
    const rings = [];
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const d = norm(sub(points[Math.min(n - 1, i + 1)], points[Math.max(0, i - 1)]));
      if (!side) side = norm(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      // Carry the frame along, so the tube doesn't twist.
      side = norm(sub(side, scale(d, dot(side, d))));
      const up = cross(d, side);
      const t = i / (n - 1), r = radius(t), c = color(t);
      const ring = [];
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2;
        const o = add(scale(side, Math.cos(a)), scale(up, Math.sin(a)));
        ring.push(this.vertex(add(p, scale(o, r)), o, [k / sides, t], c));
      }
      rings.push(ring);
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) this.quad(rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]);
    if (cap) {
      const tip = this.vertex(points[n - 1], norm(sub(points[n - 1], points[n - 2])), [0.5, 1], color(1));
      for (let k = 0; k < sides; k++) this.tri(rings[n - 1][k], rings[n - 1][k + 1], tip);
    }
  }

  /** The poured triangles as a BufferGeometry. */
  geometry(GFX) {
    const g = new GFX.BufferGeometry();
    g.setAttribute('position', new GFX.Float32BufferAttribute(this.position, 3));
    g.setAttribute('normal', new GFX.Float32BufferAttribute(this.normal, 3));
    g.setAttribute('uv', new GFX.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new GFX.Float32BufferAttribute(this.color, 3));
    g.setIndex(this.index);
    g.computeBoundingSphere();
    return g;
  }
}

// ———————————————————————————————————————————————— pixels

/** Pixels, color and coverage, painted over one another, anti-aliased. */
export class Sheet {
  constructor(w, h = w) {
    this.w = w; this.h = h;
    this.c = new Float32Array(w * h * 3);
    this.a = new Float32Array(w * h);
  }

  /** Lays `color` over pixel `i` by `cover`. */
  over(i, color, cover) {
    if (cover <= 0) return;
    const A = this.a[i], a = Math.min(1, cover), out = a + A * (1 - a), k = a / out, j = i * 3;
    this.c[j] += (color[0] - this.c[j]) * k;
    this.c[j + 1] += (color[1] - this.c[j + 1]) * k;
    this.c[j + 2] += (color[2] - this.c[j + 2]) * k;
    this.a[i] = out;
  }

  /** Darkens what is there under a soft round of `radius` at (x, y) by up to `k`: a shadow cast on it. */
  shade(x, y, radius, k) {
    const x0 = Math.max(0, Math.floor(x - radius)), x1 = Math.min(this.w - 1, Math.ceil(x + radius));
    const y0 = Math.max(0, Math.floor(y - radius)), y1 = Math.min(this.h - 1, Math.ceil(y + radius));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const d = Math.hypot(px + 0.5 - x, py + 0.5 - y) / radius;
        if (d >= 1) continue;
        const j = (py * this.w + px) * 3, f = 1 - k * (1 - d * d);
        this.c[j] *= f; this.c[j + 1] *= f; this.c[j + 2] *= f;
      }
    }
  }

  /**
   * A stroke from (x0, y0) to (x1, y1), `r0` wide at its start and `r1` at its end, round at both: its color at
   * each pixel `paint(along, across)` (along 0 to 1 from the start, across -1 to 1 side to side).
   */
  stroke(x0, y0, x1, y1, r0, r1, paint) {
    const r = Math.max(r0, r1) + 1.5;
    const bx0 = Math.max(0, Math.floor(Math.min(x0, x1) - r)), bx1 = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1) + r));
    const by0 = Math.max(0, Math.floor(Math.min(y0, y1) - r)), by1 = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1) + r));
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    for (let py = by0; py <= by1; py++) {
      for (let px = bx0; px <= bx1; px++) {
        const qx = px + 0.5 - x0, qy = py + 0.5 - y0;
        const t = clamp((qx * dx + qy * dy) / l2);
        const ex = qx - dx * t, ey = qy - dy * t;
        const d = Math.hypot(ex, ey);
        const w = r0 + (r1 - r0) * t;
        const cover = clamp(w - d + 0.5);
        if (cover <= 0) continue;
        const side = (ex * -dy + ey * dx) / len;
        this.over(py * this.w + px, paint(t, clamp(side / Math.max(0.5, w), -1, 1)), cover);
      }
    }
  }

  /**
   * As RGBA8, with every coarser level down to a pixel, for an alpha-tested texture: each level keeps as much
   * cover over `cutoff` as the full size has (so a far tree is as full as a near one), and the clear pixels take
   * the color of the painted ones round them (so an edge doesn't darken as the levels mix in clear).
   */
  mipmaps(cutoff = 0.5) {
    let w = this.w, h = this.h;
    let c = Float32Array.from(this.c), a = Float32Array.from(this.a);
    bleed(c, a, w, h);
    const share = (arr, k = 1) => { let n = 0; for (const v of arr) if (v * k > cutoff) n++; return n / arr.length; };
    const target = share(a);
    const levels = [];
    for (;;) {
      levels.push({ data: rgba8(c, a), width: w, height: h });
      if (w === 1 && h === 1) break;
      const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1);
      const C = new Float32Array(W * H * 3), A = new Float32Array(W * H);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          let r = 0, g = 0, b = 0, al = 0, n = 0, wsum = 0;
          for (let j = 0; j < 2; j++) {
            for (let i = 0; i < 2; i++) {
              const sx = Math.min(w - 1, x * 2 + i), sy = Math.min(h - 1, y * 2 + j), s = sy * w + sx;
              const k = a[s] + 0.002;
              r += c[s * 3] * k; g += c[s * 3 + 1] * k; b += c[s * 3 + 2] * k; wsum += k;
              al += a[s]; n++;
            }
          }
          const o = y * W + x;
          C[o * 3] = r / wsum; C[o * 3 + 1] = g / wsum; C[o * 3 + 2] = b / wsum;
          A[o] = al / n;
        }
      }
      // Scale the cover so as much of this level passes the cutoff as of the full size.
      let lo = 0.5, hi = 8;
      for (let k = 0; k < 18; k++) {
        const mid = (lo + hi) / 2;
        if (share(A, mid) < target) lo = mid; else hi = mid;
      }
      for (let i = 0; i < A.length; i++) A[i] = Math.min(1, A[i] * hi);
      w = W; h = H; c = C; a = A;
    }
    return levels;
  }
}

/** Spreads the painted pixels' color out over the clear ones round them, a few pixels at a time. */
function bleed(c, a, w, h) {
  let have = Uint8Array.from(a, (v) => (v > 0.02 ? 1 : 0));
  for (let pass = 0; pass < 24; pass++) {
    const next = Uint8Array.from(have);
    let changed = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (have[i]) continue;
        let r = 0, g = 0, b = 0, n = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const j = Y * w + X;
          if (!have[j]) continue;
          r += c[j * 3]; g += c[j * 3 + 1]; b += c[j * 3 + 2]; n++;
        }
        if (!n) continue;
        c[i * 3] = r / n; c[i * 3 + 1] = g / n; c[i * 3 + 2] = b / n;
        next[i] = 1; changed = true;
      }
    }
    have = next;
    if (!changed) break;
  }
}

/** Linear color and cover as sRGB RGBA8. */
function rgba8(c, a) {
  const out = new Uint8Array(a.length * 4);
  const enc = (v) => {
    v = clamp(v);
    return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
  };
  for (let i = 0; i < a.length; i++) {
    out[i * 4] = enc(c[i * 3]); out[i * 4 + 1] = enc(c[i * 3 + 1]); out[i * 4 + 2] = enc(c[i * 3 + 2]);
    out[i * 4 + 3] = Math.round(255 * clamp(a[i]));
  }
  return out;
}

/** A texture of pixels a sheet painted, with its levels. */
export function sheetTexture(GFX, sheet, { cutoff = 0.5, repeat = false } = {}) {
  const levels = sheet.mipmaps(cutoff);
  const t = new GFX.DataTexture(levels[0].data, sheet.w, sheet.h);
  t.mipmaps = levels;
  t.generateMipmaps = true;
  t.minFilter = GFX.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.colorSpace = GFX.SRGBColorSpace;
  if (repeat) { t.wrapS = GFX.RepeatWrapping; t.wrapT = GFX.RepeatWrapping; }
  t.needsUpdate = true;
  return t;
}

/** A soft round glow, white, clear at its edge: for halos round lights. */
export function glowSheet(size = 64) {
  const s = new Sheet(size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
      const k = clamp(1 - d);
      s.over(y * size + x, [1, 1, 1], k * k * (0.35 + 0.65 * Math.exp(-d * 6)));
    }
  }
  return s;
}

/** A texture cached against a GFX, made once by `make`. */
const caches = new WeakMap();
export function once(GFX, key, make) {
  let m = caches.get(GFX);
  if (!m) caches.set(GFX, (m = new Map()));
  if (!m.has(key)) m.set(key, make());
  return m.get(key);
}
