import { market, MARKET } from './market.js';
import { store, STORE } from './store.js';
import { lake, LAKE } from './lake.js';
import { workshop, WORKSHOP } from './workshop.js';
import { sorting, SORTING } from './sorting.js';
import { rooftops, ROOFTOPS } from './rooftops.js';
import { concert, CONCERT } from './concert.js';
import { lane, LANE } from './lane.js';
import { krampusnacht, KRAMPUS } from './krampusnacht.js';
import { parade, PARADE } from './parade.js';
import { train, TRAIN } from './train.js';
import { square, SQUARE } from './square.js';

/**
 * The stops of the tour, in order, one a night for the twelve nights
 * before Christmas, the thirteenth of December to Christmas Eve: each dug with the engine's digger a piece at a time, with
 * the people, hazards and souvenirs put into the pieces by where they are
 * in them. `STOPS` are their looks, for the moods; `VENUES` build them.
 */
export const STOPS = [MARKET, STORE, LAKE, WORKSHOP, SORTING, ROOFTOPS, CONCERT, LANE, KRAMPUS, PARADE, TRAIN, SQUARE];
export const VENUES = [market, store, lake, workshop, sorting, rooftops, concert, lane, krampusnacht, parade, train, square];

export function loadVenue(index) {
  // The rig's lights on posts stood where nothing walks or rolls into them.
  return VENUES[index]().settleRig();
}
