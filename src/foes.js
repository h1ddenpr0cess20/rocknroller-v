import { CAST } from './models/cast/index.js';
import { isBaked, ready } from './models/library.js';
import { createFoeMeshes } from 'madness-classics/venue/foemesh';

/**
 * Who is in the way: the annoying people you meet in December — the
 * shoppers, the carolers' fans, the mall Santas and their elves, the
 * neighbors and the in-laws — and the things that come out at Christmas:
 * snowmen, a turkey who knows what the date means, Krampus. Each has how it gets about — `walk` (pushed
 * over the floor as Rock is, and after him when he comes near), `crawl`
 * (round a set loop on the floor) or `fly` (round a set loop above
 * everyone's heads, over gaps and all, on a wire if need be) — and how it
 * takes being rolled over:
 *
 *   `toughness`  the speed (tiles a second) Rock has to hit it at to smash it
 *                in one go. Slower and it only gets knocked about: it takes
 *                that much of its `hp` and Rock takes some of its `power`.
 *   `power`      how much it hurts to bounce off it.
 *   `hype`       what smashing it is worth.
 *   `hp`         (a boss) how much it takes in all.
 *   `tactic`     (a boss) what it does besides come at Rock: `lunge` (every
 *                so often a sudden rush), `tempo` (it moves on the beat:
 *                still, then a surge) or `stomp` (it stops, stamps, and the
 *                floor throws Rock back).
 *
 * How each one looks is its model (models/cast/): sculpted in code, baked in
 * the background as the page loads.
 */

export const FOES = Object.freeze({
  // Everywhere: the crowds of December, and the people who work the shows.
  shopper: { name: 'Last-Minute Shopper', blurb: 'Has a list. Has a budget. Has blown the budget. Is still going.', move: 'walk', toughness: 4, power: 3, hype: 40, radius: 0.39, speed: 3.6, shout: 'THAT ONE\'S MINE!' },
  tourist: { name: 'Tourist', blurb: 'Came for the Christmas lights. Standing in front of all of them.', move: 'walk', toughness: 4, power: 3, hype: 40, radius: 0.39, speed: 2.4 },
  influencer: { name: 'Influencer', blurb: 'Matching pajamas, a hot chocolate, and forty takes of the same "candid" moment.', move: 'walk', toughness: 4, power: 4, hype: 60, radius: 0.34, speed: 3.6, flash: true },
  fan: { name: 'Superfan in a Christmas Sweater', blurb: 'The sweater has your face on it, knitted. Badly. It lights up.', move: 'walk', toughness: 4, power: 3, hype: 50, radius: 0.34, speed: 4.4, shout: 'SIGN MY SWEATER!' },
  paparazzo: { name: 'Paparazzo', blurb: 'Wants the Christmas card shot. You are not in a festive mood. That is the shot.', move: 'walk', toughness: 4, power: 4, hype: 50, radius: 0.37, speed: 3.4, flash: true },
  security: { name: 'Mall Security', blurb: 'Twelve-hour shifts since Black Friday. Has seen things. Will see you out.', move: 'walk', toughness: 9, power: 9, hype: 140, radius: 0.49, speed: 2.8 },
  bouncer: { name: 'Doorman', blurb: 'You are on the naughty list. He has checked it twice.', move: 'walk', toughness: 10, power: 11, hype: 160, radius: 0.51, speed: 2.6 },
  drone: { name: 'Camera Drone', blurb: 'Getting the aerial shot of the lights. You are the aerial shot.', move: 'fly', toughness: 5, power: 5, hype: 80, radius: 0.39, speed: 2.4 },
  crow: { name: 'Crow', blurb: 'Has been eating the popcorn off everybody\'s tree. Wants yours.', move: 'fly', toughness: 2, power: 2, hype: 30, radius: 0.3, speed: 3.2, shout: 'CAW!' },
  // The Christmas regulars.
  santa: { name: 'Mall Santa', blurb: 'Third Santa of the day. The beard is real. The cheer is not. Ho. Ho. Ho.', move: 'walk', toughness: 7, power: 7, hype: 100, radius: 0.44, speed: 2.6, shout: 'HO HO HO!' },
  elf: { name: 'Elf', blurb: 'Union rep for the North Pole. On a break. Running.', move: 'walk', toughness: 3, power: 3, hype: 50, radius: 0.3, speed: 5.0, shout: 'JINGLE ALL THE WAY!' },
  snowman: { name: 'Snowman', blurb: 'Came to life with an old silk hat. Has not stopped hopping since.', move: 'walk', toughness: 4, power: 4, hype: 60, radius: 0.36, speed: 3.0 },
  boy: { name: 'Kid on a Sugar High', blurb: 'Seven candy canes in. Eighth in hand. Vibrating.', move: 'walk', toughness: 3, power: 2, hype: 40, radius: 0.3, speed: 5.2 },
  girl: { name: 'Kid Who Can\'t Wait', blurb: 'Has shaken every present under the tree. Has worked out what yours is.', move: 'walk', toughness: 3, power: 2, hype: 40, radius: 0.3, speed: 4.8 },
  toddlerboy: { name: 'Toddler', blurb: 'More interested in the box than the present. You are a box. Roughly.', move: 'walk', toughness: 2, power: 1, hype: 30, radius: 0.26, speed: 2.4 },
  motherstroller: { name: 'Mother with a Stroller', blurb: 'Right of way, all of it, and the double stroller to enforce it.', move: 'walk', toughness: 6, power: 6, hype: 80, radius: 0.46, speed: 3.0 },
  oldwoman: { name: 'Grandma', blurb: 'Got run over by a reindeer once. Got up. Will get you.', move: 'walk', toughness: 8, power: 8, hype: 120, radius: 0.34, speed: 2.2, shout: 'YOU NEVER CALL!' },
  neighbor: { name: 'Angry Neighbor', blurb: 'Bathrobe, slippers, a broom. It\'s eleven at night and your lights are flashing in time to the music.', move: 'walk', toughness: 6, power: 6, hype: 90, radius: 0.38, speed: 3.4, shout: 'TURN IT DOWN!' },
  mailcarrier: { name: 'Mail Carrier', blurb: 'Fourteen thousand Christmas cards since Monday. Not stopping for a boulder.', move: 'walk', toughness: 6, power: 5, hype: 80, radius: 0.37, speed: 4.0 },
  turkey: { name: 'Turkey', blurb: 'Knows what the date is. Knows what that means. Is not going quietly.', move: 'walk', toughness: 4, power: 4, hype: 70, radius: 0.4, speed: 4.4, shout: 'GOBBLE!' },
  // The frozen lake.
  skater: { name: 'Skater', blurb: 'Brought a skateboard to an ice rink. Is doing fine, actually.', move: 'walk', toughness: 4, power: 4, hype: 60, radius: 0.36, speed: 5.0 },
  skier: { name: 'Cross-Country Skier', blurb: 'Out on the lake in a onesie. Says it is good for the heart.', move: 'walk', toughness: 5, power: 6, hype: 70, radius: 0.38, speed: 5.0 },
  snowboarder: { name: 'Snowboarder', blurb: 'There are no hills here. He has not noticed.', move: 'walk', toughness: 4, power: 5, hype: 60, radius: 0.38, speed: 4.6 },
  stbernard: { name: 'St Bernard', blurb: 'The barrel round its neck has cocoa in it. None for you.', move: 'walk', toughness: 6, power: 5, hype: 100, radius: 0.46, speed: 3.0 },
  // The workshop.
  tinbot: { name: 'Wind-Up Robot', blurb: 'Fresh off the line. Wound too tight. Going nowhere but at you.', move: 'walk', toughness: 7, power: 7, hype: 100, radius: 0.43, speed: 2.6 },
  // Krampusnacht.
  goblin: { name: 'Krampus\'s Little Helper', blurb: 'Carries the sack. Fills the sack. Has its eye on you for the sack.', move: 'walk', toughness: 4, power: 5, hype: 70, radius: 0.32, speed: 4.6 },
  wolf: { name: 'Winter Wolf', blurb: 'Down from the forest for Krampusnacht. Does not do carols.', move: 'walk', toughness: 6, power: 7, hype: 100, radius: 0.42, speed: 5.0 },
  // The Big Tree.
  cop: { name: 'Beat Cop', blurb: 'Crowd control for the tree lighting. A whistle, a thermos, no patience.', move: 'walk', toughness: 6, power: 6, hype: 80, radius: 0.37, speed: 3.4, shout: 'KEEP IT MOVING!' },
  // The ones in charge.
  yeti: { name: 'The Abominable Snowman', blurb: 'Lives under the lake. Comes up once a year for the carols. Hates the carols.', move: 'walk', toughness: 9, power: 9, hype: 600, radius: 0.85, speed: 1.6, boss: true, hp: 50, tactic: 'lunge' },
  krampus: { name: 'Krampus', blurb: 'Saint Nick\'s other half. Chains, bells, a switch, a basket for the naughty. Stamps, and the street throws you back.', move: 'walk', toughness: 9, power: 10, hype: 800, radius: 0.9, speed: 1.7, boss: true, hp: 58, tactic: 'stomp' },
  nutcracker: { name: 'The Nutcracker', blurb: 'Off the mantelpiece and the size of a house. Marches on the beat. Cracks nuts. You are a very big nut.', move: 'walk', toughness: 10, power: 12, hype: 1500, radius: 1.0, speed: 1.8, boss: true, hp: 70, tactic: 'tempo' },
});

export { BOARD_DETAIL, FLIGHT, KNOCKED_OUT, STRIKE } from 'madness-classics/venue/foemesh';

/** A foe to look at: the engine's mesh, with this tour's roster and cast. */
export const { createFoeMesh } = createFoeMeshes({ foes: FOES, cast: CAST, isBaked, ready });
