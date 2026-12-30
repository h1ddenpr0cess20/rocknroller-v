import { FACING, PROPS } from 'madness-classics/scenery/gear/decor';
import { BUMPERS, DROPS, RIDES } from 'madness-classics/scenery/gear/travel';
import * as XMAS from './christmas.js';
import { iceblocks } from './iceblocks.js';
import { xmastree } from './tree.js';

/**
 * The Christmas tour's own scenery, put in with the engine's: the tree and
 * the rest of the props, the engine's ice blocks stacked (built by name wherever a venue stands one), what
 * comes down on the beat, the sleigh to ride and what to bounce off. Import
 * this once, before a venue is built or drawn.
 */
export const SIGHTS = { xmastree, iceblocks, ...XMAS.PROPS };
Object.assign(PROPS, SIGHTS);
for (const kind of XMAS.FACING) FACING.add(kind);
Object.assign(DROPS, XMAS.DROPS);
Object.assign(RIDES, XMAS.RIDES);
Object.assign(BUMPERS, XMAS.BUMPERS);
