import { createIce } from 'madness-classics/scenery/ice';

/**
 * Blocks of ice, cut from the lake and stacked: the engine's ice blocks
 * (`scenery/ice`, the Ice Cube from Blubber at rest, its facets, its frost
 * rim), one to a tile, filling the prop's footprint and stacked as high as
 * it rises (a block a tile high). A wall of them across the way is a
 * breakaway; stood `sturdy`, they are the walls of the ice cave.
 */
export function iceblocks(GFX, spec) {
  const w = Math.max(1, Math.round(spec.w ?? 1)), d = Math.max(1, Math.round(spec.d ?? 1));
  const layers = Math.max(1, Math.round(spec.rise ?? 1));
  const group = new GFX.Group();
  group.name = 'iceblocks';
  const stacks = [];
  for (let level = 0; level < layers; level++) {
    // The engine lays a block on every wall tile of a night's grounds: here, every tile of the footprint, at this height.
    const grounds = { cols: w, rows: d, cell: () => ({ kind: 'wall', floor: level }) };
    const ice = createIce(GFX, { grounds });
    ice.group.position.set(-w / 2, 0, -d / 2);
    group.add(ice.group);
    stacks.push(ice);
  }
  return {
    group,
    /** The frost rim breathing, as the engine's does. */
    update(time) {
      for (const ice of stacks) ice.update(time);
    },
  };
}

/**
 * A breakaway of ice blocks: a wall of them across the way, two courses
 * high, the blocks cut thin to the panel's height and thickness (`look:
 * 'ice'` on a venue's `panel`). Centered, as the engine's panels are, on
 * the middle of the panel.
 */
export function icePanel(GFX, { span, height, across }) {
  const group = new GFX.Group();
  group.name = 'ice-panel';
  const wall = iceblocks(GFX, { w: span, d: 1, rise: 2 });
  wall.group.scale.set(1, height / 2, 0.5);
  wall.group.position.y = -height / 2;
  group.add(wall.group);
  // Laid along x; a panel that spans z is turned a quarter.
  if (across === 'z') group.rotation.y = Math.PI / 2;
  return { group, update: wall.update };
}
