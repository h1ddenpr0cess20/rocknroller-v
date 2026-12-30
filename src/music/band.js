import { LOOKAHEAD, distortion, room } from 'madness-classics/music/theory';
export { LOOKAHEAD };

/**
 * The Christmas tour's music: carols, played the way a rock orchestra plays
 * them on Christmas Eve. A piano picks out the carol alone, slowly; then the
 * drums come in under a wall of chugging guitars, the strings saw away at
 * it, a choir swells behind, sleigh bells shake on every beat, and a
 * pair of lead guitars scream the tune in harmony. It is all made on the
 * spot with Web Audio, no samples, on the engine's instruments
 * (`music/band.rocknroller-iii`), with a choir, sleigh bells, a celesta and
 * tubular bells of its own.
 *
 * Every carol here is centuries old, or near enough: the arrangements are
 * this game's. Each is a whole tune (`tune`, a run of notes, in semitones
 * over the key, and how many sixteenths each lasts; a null note is a rest)
 * over a chord a bar, or two to a bar (`prog`), in 4/4 or in 3/4 (`meter`).
 * The song (`form`) goes:
 *
 *   intro    the first four bars of the carol, on the piano, alone; the
 *            drums roll in on the last.
 *   verse    the band in, the guitars chugging, the strings playing the
 *            tune an octave down, short.
 *   chorus   the whole carol on twin lead guitars, in harmony, the choir
 *            under it, the sleigh bells going, a crash every phrase.
 *   break    the band drops out to a celesta and bells, four bars.
 *   solo     the lead guitar off on its own over the chords.
 *   chorus   the carol again, the lead doubled an octave under.
 *
 * Then round again. The score keeps time for the game: `beatAt(now)` is how
 * many beats (quarter notes) from the downbeat the music is, and the drops
 * and the light show are keyed to it.
 */

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

/** The notes of a key, semitones over its tonic: for harmonizing the lead and voicing the chords. */
const MODES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
};

/**
 * Drum patterns, by the steps of a bar (sixteen in 4/4, twelve in 3/4):
 * kick, snare, hats (`open` rings), a ride for the hats (`ride`), and
 * `double` for a double-kick run in the chorus.
 */
const DRUMS = {
  // 4/4.
  rock: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [14] },
  drive: { kick: [0, 6, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [] },
  metal: { kick: [0, 2, 6, 8, 10, 14], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [], double: true },
  gallop: { kick: [0, 3, 4, 8, 11, 12], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [6] },
  shuffle: { kick: [0, 6, 8], snare: [4, 12], hat: [0, 4, 6, 8, 12, 14], ride: [0, 4, 6, 8, 12, 14], open: [] },
  ballad: { kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14], open: [] },
  // 3/4.
  waltz: { kick: [0], snare: [4, 8], hat: [0, 2, 4, 6, 8, 10], open: [] },
  waltzmetal: { kick: [0, 2, 6], snare: [4, 8], hat: [0, 2, 4, 6, 8, 10], open: [10], double: true },
  ballad3: { kick: [0, 6], snare: [8], hat: [0, 2, 4, 6, 8, 10], open: [] },
};

/** How the guitars comp: 0 nothing, 1 a palm-muted chug, 2 a chord that rings. By the step. */
const STRUMS = {
  chug: [2, 0, 1, 1, 1, 0, 1, 1, 2, 0, 1, 1, 1, 0, 1, 1],
  eighths: [2, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0],
  gallop: [2, 0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 1],
  anthem: [2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0],
  shuffle: [2, 0, 0, 1, 2, 0, 0, 1, 2, 0, 0, 1, 2, 0, 0, 1],
  hold: [2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0],
  // 3/4.
  chug3: [2, 0, 1, 1, 1, 0, 1, 1, 2, 0, 1, 1],
  waltz: [2, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  hold3: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

/**
 * The carols, by name (a stop's `look.theme`). `key` is the MIDI note of
 * the tonic, low (the bass plays an octave over it, the lead two). `mode`
 * major or minor, `meter` 4 or 3 beats to the bar, `prog` a chord a bar
 * (semitones over the key; a pair is a chord each half bar; a string with
 * `M` or `m` after it a major or minor chord where the key would have the
 * other, `d` a dominant seventh), `tune` the carol, `drums`, `strum`,
 * `bass` ('drive', 'gallop', 'pedal' or 'walk'), the lead's voice, and
 * `ballad` to take the guitars down to a ring in the verses.
 */
export const THEMES = {
  // The title: the Ukrainian bell carol, four notes over and over, a fifth higher, then the bells pealing down.
  bells: {
    key: 43, mode: 'minor', meter: 3, drums: 'waltzmetal', strum: 'chug3', bass: 'drive', lead: 'saw',
    prog: [0, 0, 8, '7M', 0, 0, 8, '7M', 0, 0, 8, '7M'],
    tune: [
      [3, 4], [2, 2], [3, 2], [0, 4], [3, 4], [2, 2], [3, 2], [0, 4], [3, 4], [2, 2], [3, 2], [0, 4], [3, 4], [2, 2], [3, 2], [0, 4],
      [10, 4], [8, 2], [10, 2], [7, 4], [10, 4], [8, 2], [10, 2], [7, 4], [10, 4], [8, 2], [10, 2], [7, 4], [10, 4], [8, 2], [10, 2], [7, 4],
      [15, 4], [14, 2], [12, 2], [10, 4], [8, 4], [7, 2], [5, 2], [3, 4], [5, 4], [7, 2], [8, 2], [7, 4], [5, 4], [3, 2], [2, 2], [3, 4],
    ],
  },
  // The Christmas market: Deck the Halls, at a gallop. Fa la la la la.
  deck: {
    key: 40, mode: 'major', meter: 4, drums: 'gallop', strum: 'gallop', bass: 'gallop', lead: 'saw',
    prog: [0, 0, [7, '7d'], [0, 7], 0, 0, [7, '7d'], [0, 0], [7, 0], [7, 0], ['2M', 7], [2, 7], 0, 0, [7, '7d'], [0, 0]],
    tune: [
      [7, 6], [5, 2], [4, 4], [2, 4], [0, 4], [2, 4], [4, 4], [0, 4], [2, 2], [4, 2], [5, 2], [2, 2], [4, 6], [2, 2], [0, 4], [-1, 4], [0, 8],
      [7, 6], [5, 2], [4, 4], [2, 4], [0, 4], [2, 4], [4, 4], [0, 4], [2, 2], [4, 2], [5, 2], [2, 2], [4, 6], [2, 2], [0, 4], [-1, 4], [0, 8],
      [2, 6], [4, 2], [5, 4], [2, 4], [4, 6], [5, 2], [7, 4], [2, 4], [4, 2], [6, 2], [7, 4], [9, 2], [11, 2], [12, 4], [11, 4], [9, 4], [7, 8],
      [7, 6], [5, 2], [4, 4], [2, 4], [0, 4], [2, 4], [4, 4], [0, 4], [9, 2], [9, 2], [9, 2], [9, 2], [7, 6], [5, 2], [4, 4], [2, 4], [0, 8],
    ],
  },
  // The department store: Jingle Bells, as a shuffle with the guitars cranked.
  jingle: {
    key: 40, mode: 'major', meter: 4, drums: 'shuffle', strum: 'shuffle', bass: 'walk', lead: 'saw', swing: 0.4,
    prog: [0, 0, [5, 0], ['2M', 7], 0, 0, [5, 0], [7, 0]],
    tune: [
      [4, 2], [4, 2], [4, 4], [4, 2], [4, 2], [4, 4],
      [4, 2], [7, 2], [0, 3], [2, 1], [4, 8],
      [5, 2], [5, 2], [5, 3], [5, 1], [5, 2], [4, 2], [4, 2], [4, 1], [4, 1],
      [4, 2], [2, 2], [2, 2], [4, 2], [2, 4], [7, 4],
      [4, 2], [4, 2], [4, 4], [4, 2], [4, 2], [4, 4],
      [4, 2], [7, 2], [0, 3], [2, 1], [4, 8],
      [5, 2], [5, 2], [5, 3], [5, 1], [5, 2], [4, 2], [4, 2], [4, 1], [4, 1],
      [7, 2], [7, 2], [5, 2], [2, 2], [0, 8],
    ],
  },
  // The frozen lake: Silent Night, as the power ballad, the lighters up.
  silent: {
    key: 43, mode: 'major', meter: 3, drums: 'ballad3', strum: 'hold3', bass: 'pedal', lead: 'saw', ballad: true,
    prog: [0, 0, 0, 0, 7, 7, 0, 0, 5, 5, 0, 0, 5, 5, 0, 0, 7, 7, 0, 0, 0, '7d', 0, 0],
    tune: [
      [7, 6], [9, 2], [7, 4], [4, 12], [7, 6], [9, 2], [7, 4], [4, 12],
      [14, 8], [14, 4], [11, 12], [12, 8], [12, 4], [7, 12],
      [9, 8], [9, 4], [12, 6], [11, 2], [9, 4], [7, 6], [9, 2], [7, 4], [4, 12],
      [9, 8], [9, 4], [12, 6], [11, 2], [9, 4], [7, 6], [9, 2], [7, 4], [4, 12],
      [14, 8], [14, 4], [17, 6], [14, 2], [11, 4], [12, 12], [16, 12],
      [12, 4], [7, 4], [4, 4], [7, 6], [5, 2], [2, 4], [0, 12], [null, 12],
    ],
  },
  // The toy workshop: We Wish You a Merry Christmas, flat out in three.
  wish: {
    key: 40, mode: 'major', meter: 3, drums: 'waltzmetal', strum: 'chug3', bass: 'drive', lead: 'saw',
    prog: [0, 5, '2M', 7, '4M', 9, [5, 7], 0],
    tune: [
      [12, 4], [12, 2], [14, 2], [12, 2], [11, 2],
      [9, 4], [9, 4], [9, 4],
      [14, 4], [14, 2], [16, 2], [14, 2], [12, 2],
      [11, 4], [7, 4], [7, 4],
      [16, 4], [16, 2], [17, 2], [16, 2], [14, 2],
      [12, 4], [9, 4], [7, 2], [7, 2],
      [9, 4], [14, 4], [11, 4],
      [12, 8], [7, 4],
    ],
  },
  // The rooftops: Good King Wenceslas, a march, the snow lying round about.
  wenceslas: {
    key: 43, mode: 'major', meter: 4, drums: 'drive', strum: 'eighths', bass: 'drive', lead: 'saw',
    prog: [0, 0, [5, 7], 0, 0, 0, [5, 7], 0, [0, 7], [9, 0], [5, 7], 0, 7, [0, 7], [0, 7], 0],
    tune: [
      [0, 4], [0, 4], [0, 4], [2, 4], [0, 4], [0, 4], [-5, 8], [-3, 4], [-5, 4], [-3, 4], [-1, 4], [0, 8], [0, 8],
      [0, 4], [0, 4], [0, 4], [2, 4], [0, 4], [0, 4], [-5, 8], [-3, 4], [-5, 4], [-3, 4], [-1, 4], [0, 8], [0, 8],
      [7, 4], [5, 4], [4, 4], [2, 4], [4, 4], [2, 4], [0, 8], [-3, 4], [-5, 4], [-3, 4], [-1, 4], [0, 8], [0, 8],
      [-5, 4], [-5, 4], [-3, 4], [-1, 4], [0, 4], [0, 4], [2, 8], [7, 4], [5, 4], [4, 4], [2, 4], [0, 4], [5, 4], [0, 8],
    ],
  },
  // Candy Cane Lane: Joy to the World, down the scale, the guitars up it.
  joy: {
    key: 38, mode: 'major', meter: 4, drums: 'rock', strum: 'eighths', bass: 'drive', lead: 'saw',
    prog: [0, [7, 0], 7, 0, 0, 0, [5, 0], [7, 0]],
    tune: [
      [12, 4], [11, 3], [9, 1], [7, 6], [5, 2],
      [4, 4], [2, 4], [0, 6], [7, 2],
      [9, 6], [9, 2], [11, 6], [11, 2],
      [12, 6], [12, 2], [12, 2], [11, 2], [9, 2], [7, 2],
      [7, 3], [5, 1], [4, 2], [12, 2], [12, 2], [11, 2], [9, 2], [7, 2],
      [7, 3], [5, 1], [4, 4], [4, 2], [4, 2], [4, 2], [4, 1], [5, 1],
      [4, 2], [12, 4], [9, 2], [7, 3], [5, 1], [4, 2], [5, 2],
      [4, 4], [2, 4], [0, 8],
    ],
  },
  // Krampusnacht: God Rest Ye Merry Gentlemen, in E minor, as heavy as it goes.
  gentlemen: {
    key: 40, mode: 'minor', meter: 4, drums: 'metal', strum: 'chug', bass: 'drive', lead: 'saw',
    prog: [0, [0, 10], [0, 8], '7M', 0, [0, 10], [0, 8], '7M', 8, [10, '7M'], 0, 10, '7M', [3, 10], 0, ['7M', 0]],
    tune: [
      [0, 4], [7, 4], [7, 4], [5, 4], [3, 4], [2, 4], [0, 4], [-2, 4], [0, 4], [2, 4], [3, 4], [5, 4], [7, 12], [0, 4],
      [0, 4], [7, 4], [7, 4], [5, 4], [3, 4], [2, 4], [0, 4], [-2, 4], [0, 4], [2, 4], [3, 4], [5, 4], [7, 12], [7, 4],
      [8, 4], [5, 4], [7, 4], [8, 4], [10, 4], [12, 4], [7, 4], [5, 4], [3, 4], [0, 4], [2, 4], [3, 4], [5, 8], [3, 4], [5, 4],
      [7, 4], [8, 4], [7, 4], [5, 4], [3, 4], [2, 4], [0, 4], [-2, 4], [0, 4], [3, 2], [2, 2], [0, 4], [3, 2], [2, 2], [7, 2], [5, 2], [3, 2], [2, 2], [0, 8],
    ],
  },
  // The big tree: O Christmas Tree, the finale, the choir out and the brass with it.
  tannenbaum: {
    key: 41, mode: 'major', meter: 3, drums: 'waltz', strum: 'waltz', bass: 'drive', lead: 'saw', brass: true,
    prog: [0, 0, '7d', 0, 0, 5, '7d', 0, 0, 0, '7d', 0],
    tune: [
      [0, 3], [0, 1], [0, 6], [2, 2],
      [4, 3], [4, 1], [4, 6], [4, 2],
      [2, 2], [4, 2], [5, 4], [-1, 4],
      [2, 4], [0, 4], [7, 4],
      [7, 2], [4, 2], [9, 6], [7, 2],
      [7, 2], [5, 2], [5, 6], [5, 2],
      [5, 2], [2, 2], [7, 6], [5, 2],
      [5, 2], [4, 2], [4, 4], [-5, 4],
      [0, 3], [0, 1], [0, 6], [2, 2],
      [4, 3], [4, 1], [4, 6], [4, 2],
      [2, 2], [4, 2], [5, 4], [-1, 4],
      [2, 4], [0, 4], [-5, 4],
    ],
  },
  // The sorting office: The First Noel, in three, the guitars galloping under it.
  noel: {
    key: 38, mode: 'major', meter: 3, drums: 'waltzmetal', strum: 'chug3', bass: 'drive', lead: 'saw',
    prog: [
      0, 0, 7, 5, 0, 5, 7, [0, '7d'], [0, 7],
      0, 7, 5, 0, 5, 7, [0, '7d'], [0, 7],
      0, 7, 5, 0, 9, 7, [0, '7d'], 0,
    ],
    tune: [
      [null, 8], [4, 2], [2, 2],
      [0, 6], [2, 2], [4, 2], [5, 2], [7, 8], [9, 2], [11, 2], [12, 4], [11, 4], [9, 4], [7, 8], [9, 2], [11, 2],
      [12, 4], [11, 4], [9, 4], [7, 4], [9, 4], [11, 4], [12, 4], [7, 4], [5, 4], [4, 8], [4, 2], [2, 2],
      [0, 6], [2, 2], [4, 2], [5, 2], [7, 8], [9, 2], [11, 2], [12, 4], [11, 4], [9, 4], [7, 8], [9, 2], [11, 2],
      [12, 4], [11, 4], [9, 4], [7, 4], [9, 4], [11, 4], [12, 4], [7, 4], [5, 4], [4, 8], [4, 2], [2, 2],
      [0, 6], [2, 2], [4, 2], [5, 2], [7, 8], [12, 2], [11, 2], [9, 8], [9, 4], [7, 8], [null, 4],
      [12, 4], [11, 4], [9, 4], [7, 4], [9, 4], [11, 4], [12, 4], [7, 4], [5, 4], [4, 12],
    ],
  },
  // The carol concert: Angels We Have Heard on High, and the Gloria on twin guitars, run down and down again.
  angels: {
    key: 41, mode: 'major', meter: 4, drums: 'rock', strum: 'eighths', bass: 'drive', lead: 'saw',
    prog: [
      0, [7, 0], 0, [7, 0], 0, [7, 0], 0, [7, 0],
      0, [5, 7], [0, 5], [0, 7], [7, 0],
      0, [5, 7], [0, 5], [0, 7], [7, 0],
    ],
    tune: [
      [4, 4], [4, 4], [4, 4], [7, 4], [7, 6], [5, 2], [4, 8], [4, 4], [2, 4], [4, 4], [7, 4], [4, 6], [2, 2], [0, 8],
      [4, 4], [4, 4], [4, 4], [7, 4], [7, 6], [5, 2], [4, 8], [4, 4], [2, 4], [4, 4], [7, 4], [4, 6], [2, 2], [0, 8],
      [7, 2], [9, 2], [7, 2], [5, 2], [4, 2], [5, 2], [7, 2], [4, 2],
      [5, 2], [7, 2], [5, 2], [4, 2], [2, 2], [4, 2], [5, 2], [2, 2],
      [4, 2], [5, 2], [4, 2], [2, 2], [0, 4], [0, 4],
      [-5, 4], [0, 4], [2, 4], [4, 4], [2, 8], [0, 8],
      [7, 2], [9, 2], [7, 2], [5, 2], [4, 2], [5, 2], [7, 2], [4, 2],
      [5, 2], [7, 2], [5, 2], [4, 2], [2, 2], [4, 2], [5, 2], [2, 2],
      [4, 2], [5, 2], [4, 2], [2, 2], [0, 4], [0, 4],
      [-5, 4], [0, 4], [2, 4], [4, 4], [2, 8], [0, 8],
    ],
  },
  // The parade: O Come, All Ye Faithful, as an anthem, the brass marching with it.
  faithful: {
    key: 43, mode: 'major', meter: 4, drums: 'drive', strum: 'anthem', bass: 'drive', lead: 'saw', brass: true,
    prog: [
      0, 0, [2, 7], [9, 5], [0, 7], [0, 9], [7, 0], 7, 7,
      0, [5, 0], [2, 0], 7,
      0, [7, 0], 9, [5, 0], [5, 2], [7, 5], [0, 7], 0,
    ],
    tune: [
      [null, 12], [0, 4],
      [0, 8], [-5, 4], [0, 4], [2, 8], [-5, 8], [4, 4], [2, 4], [4, 4], [5, 4], [4, 8], [2, 4], [0, 4],
      [0, 8], [-1, 4], [-3, 4], [-1, 4], [0, 4], [2, 4], [4, 4], [-1, 8], [-3, 6], [-5, 2], [-5, 12], [null, 4],
      [7, 8], [5, 4], [4, 4], [5, 8], [4, 8], [2, 4], [4, 4], [0, 4], [2, 4], [-1, 6], [-3, 2], [-5, 8],
      [0, 4], [0, 4], [-1, 4], [0, 4], [2, 8], [0, 4], [-5, 4], [4, 4], [4, 4], [2, 4], [4, 4], [5, 8], [4, 4], [4, 4],
      [5, 4], [4, 4], [2, 4], [0, 4], [-1, 8], [0, 4], [5, 4], [4, 8], [2, 6], [0, 2], [0, 16],
    ],
  },
  // The night train: O Come, O Come, Emmanuel, in E minor, the double kick running under it like the wheels.
  emmanuel: {
    key: 40, mode: 'minor', meter: 4, drums: 'metal', strum: 'chug', bass: 'drive', lead: 'saw',
    prog: [
      0, 3, 5, 3, 0, 10, 0, [5, 0], [3, 10], 10, 3, 5, 3,
      10, '7M', 5, 3, 0, 10, 0,
    ],
    tune: [
      [null, 12], [0, 4],
      [3, 4], [7, 4], [7, 4], [7, 4], [5, 4], [8, 4], [7, 4], [5, 4], [3, 12], [5, 4],
      [7, 4], [3, 4], [0, 4], [3, 4], [5, 4], [2, 4], [0, 4], [-2, 4], [0, 12], [5, 4],
      [5, 4], [0, 4], [0, 4], [2, 4], [3, 8], [2, 4], [0, 4], [2, 12], [0, 4],
      [3, 4], [7, 4], [7, 4], [7, 4], [5, 4], [8, 4], [7, 4], [5, 4], [3, 12], [null, 4],
      [10, 4], [10, 12], [7, 4], [7, 12],
      [5, 4], [8, 4], [7, 4], [5, 4], [3, 12], [5, 4],
      [7, 4], [3, 4], [0, 4], [3, 4], [5, 4], [2, 4], [0, 4], [-2, 4], [0, 16],
    ],
  },
};

/** The steps of a bar of `theme`: sixteen in 4/4, twelve in 3/4. */
export const stepsOf = (theme) => (theme.meter ?? 4) * 4;

/**
 * `theme`'s tune, cut into bars: for each bar, its notes as [step, semitones, sixteenths].
 * A note held over a barline is cut at it (the carols here don't).
 */
export function barsOf(theme) {
  if (theme._bars) return theme._bars;
  const steps = stepsOf(theme);
  const bars = [];
  let t = 0;
  for (const [n, len] of theme.tune) {
    const bar = Math.floor(t / steps);
    while (bars.length <= bar) bars.push([]);
    if (n !== null) bars[bar].push([t - bar * steps, n, Math.min(len, steps - (t - bar * steps))]);
    t += len;
  }
  while (bars.length * steps < t) bars.push([]);
  Object.defineProperty(theme, '_bars', { value: bars, enumerable: false });
  return bars;
}

/** How long the carol is, in bars, and so how long a verse and a chorus are. */
export const lengthOf = (theme) => Math.ceil(theme.tune.reduce((n, [, len]) => n + len, 0) / stepsOf(theme));

/** The song: its sections and how many bars each is. */
export function formOf(theme) {
  const n = lengthOf(theme);
  return [['intro', 4], ['verse', n], ['chorus', n], ['break', 4], ['solo', Math.min(8, n)], ['chorus', n]];
}

/** A chord in the prog: its root (semitones over the key) and its notes over that root. */
export function chordOf(theme, entry) {
  const mode = MODES[theme.mode] ?? MODES.major;
  let root = entry, quality = null;
  if (typeof entry === 'string') {
    root = parseInt(entry, 10);
    quality = entry.replace(/^-?\d+/, '');
  }
  const has = (n) => mode.includes((((root + n) % 12) + 12) % 12);
  const third = quality === 'M' || quality === 'd' ? 4 : quality === 'm' ? 3 : has(4) ? 4 : 3;
  const notes = [0, third, 7];
  if (quality === 'd') notes.push(10);
  return { root: (((root % 12) + 12) % 12), notes };
}

/** The chord at step `i` of bar `of` of the carol. */
export function chordAt(theme, of, i) {
  const entry = theme.prog[of % theme.prog.length];
  const half = stepsOf(theme) / 2;
  const e = Array.isArray(entry) ? entry[i < half ? 0 : 1] : entry;
  return chordOf(theme, e);
}

/** The note a third over `n` in the key (the second guitar's harmony): two steps up the mode, or a minor third off it. */
export function thirdOver(theme, n) {
  const mode = MODES[theme.mode] ?? MODES.major;
  const pc = ((n % 12) + 12) % 12;
  const i = mode.indexOf(pc);
  if (i < 0) return n + 3;
  const up = mode[(i + 2) % 7] - pc;
  return n + ((up + 12) % 12);
}

export function createBand(ctx, out, noise) {
  // The bus: everything through a compressor, a little of it through the room.
  const bus = ctx.createGain();
  // A little headroom into the compressor, so the busiest choruses don't touch the ceiling.
  bus.gain.value = 0.85;
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -16;
  glue.knee.value = 12;
  glue.ratio.value = 4;
  glue.attack.value = 0.006;
  glue.release.value = 0.18;
  const verb = ctx.createConvolver();
  verb.buffer = room(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.16;
  // And a limiter on the end, so a loud chorus can't clip.
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -4;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.08;
  // The top end taken down and rolled off above the cymbals, so nothing up there is shrill.
  const air = ctx.createBiquadFilter();
  air.type = 'highshelf'; air.frequency.value = 4200; air.gain.value = -6;
  const roof = ctx.createBiquadFilter();
  roof.type = 'lowpass'; roof.frequency.value = 8000; roof.Q.value = 0.5;
  // And a broad dip through the presence range, where a stack of distorted saws turns harsh.
  const presence = ctx.createBiquadFilter();
  presence.type = 'peaking'; presence.frequency.value = 3000; presence.Q.value = 0.8; presence.gain.value = -5;
  bus.connect(presence).connect(air).connect(roof).connect(glue);
  bus.connect(verb).connect(wet).connect(glue);
  glue.connect(limiter).connect(out);

  const curve = distortion(46);
  const curveLead = distortion(22);

  let target = bus;
  /** How loud the drums are against everything else, for this song. */
  let drumLevel = 1;
  const env = (g, when, peak, attack, hold, release) => {
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + attack);
    g.gain.setValueAtTime(peak, when + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, when + attack + hold + release);
    return when + attack + hold + release + 0.04;
  };
  const osc = (type, freq, when, end, dest, detune = 0) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, when);
    o.detune.value = detune;
    o.connect(dest);
    o.start(when);
    o.stop(end);
    return o;
  };
  const voice = (level = 1) => {
    const g = ctx.createGain();
    g.gain.value = level;
    g.connect(target);
    return g;
  };
  /**
   * A burst of noise through a filter. The filters are shared, one for each
   * sound of the kit, made once a song: a hit only adds its source and its
   * envelope (a sweep, `to`, needs a filter of its own).
   */
  let filters = new Map();
  const shared = (type, freq, q) => {
    const key = `${type} ${freq} ${q}`;
    if (!filters.has(key)) {
      const f = ctx.createBiquadFilter();
      f.type = type; f.frequency.value = freq; f.Q.value = q;
      f.connect(target);
      filters.set(key, f);
    }
    return filters.get(key);
  };
  const noiseHit = (when, { freq = 1000, type = 'bandpass', q = 1, level = 0.3, length = 0.1, to = null }) => {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level * drumLevel, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + length);
    if (to) {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, when);
      f.frequency.exponentialRampToValueAtTime(to, when + length);
      f.Q.value = q;
      f.connect(target);
      g.connect(f);
    } else g.connect(shared(type, freq, q));
    s.connect(g);
    s.start(when, Math.random() * 0.4);
    s.stop(when + length + 0.05);
  };

  // ——— the kit.
  function kick(when, level = 1) {
    level *= drumLevel;
    const g = voice();
    const end = env(g, when, 1.0 * level, 0.002, 0.03, 0.28);
    const o = osc('sine', 150, when, end, g);
    o.frequency.exponentialRampToValueAtTime(48, when + 0.09);
    // The beater's click on top.
    noiseHit(when, { freq: 3000, type: 'highpass', q: 0.7, level: 0.12 * level / drumLevel, length: 0.012 });
  }
  function snare(when, level = 1) {
    noiseHit(when, { freq: 1800, type: 'bandpass', q: 0.7, level: 0.55 * level, length: 0.17 });
    // The wires, under the crack.
    noiseHit(when, { freq: 4500, type: 'highpass', q: 0.7, level: 0.18 * level, length: 0.13 });
    const g = voice();
    const end = env(g, when, 0.42 * level * drumLevel, 0.001, 0.01, 0.11);
    const o = osc('triangle', 230, when, end, g);
    o.frequency.exponentialRampToValueAtTime(150, when + 0.09);
  }
  function hat(when, level = 1, open = false) {
    noiseHit(when, { freq: 7000, type: 'highpass', q: 0.7, level: 0.22 * level, length: open ? 0.24 : 0.04 });
  }
  /** A ride cymbal: a ping with a long shimmer under it. */
  function ride(when, level = 1) {
    noiseHit(when, { freq: 6500, type: 'bandpass', q: 1.4, level: 0.2 * level, length: 0.45 });
    noiseHit(when, { freq: 5000, type: 'highpass', q: 0.6, level: 0.06 * level, length: 0.8 });
  }
  function tom(when, pitch = 120, level = 1) {
    const g = voice();
    const end = env(g, when, 0.6 * level * drumLevel, 0.002, 0.02, 0.28);
    const o = osc('sine', pitch * 1.6, when, end, g);
    o.frequency.exponentialRampToValueAtTime(pitch, when + 0.12);
    noiseHit(when, { freq: 900, type: 'bandpass', level: 0.1 * level, length: 0.05 });
  }
  function crash(when, level = 1) {
    noiseHit(when, { freq: 4000, type: 'highpass', q: 0.5, level: 0.26 * level, length: 1.3 });
    noiseHit(when, { freq: 7000, type: 'bandpass', q: 0.8, level: 0.12 * level, length: 0.8 });
  }

  // ——— the rhythm section.
  /**
   * The guitar rigs, built once a song: each a distortion into a cabinet (a
   * high pass, a mid push, a low pass) and panned to its side, and a clean
   * rig beside it (a high pass and a low pass, a touch of tremolo). A strum
   * only adds its oscillators and their envelope; the rig is shared, so a
   * busy bar costs a few oscillators, not a few dozen filters.
   */
  const rig = (pan) => {
    const input = ctx.createGain();
    const shape = ctx.createWaveShaper();
    shape.curve = curve;
    shape.oversample = '2x';
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 90;
    const mid = ctx.createBiquadFilter();
    mid.type = 'peaking'; mid.frequency.value = 900; mid.gain.value = 4; mid.Q.value = 0.8;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 3000; lp.Q.value = 0.5;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    const out = ctx.createGain();
    out.gain.value = 0.17;
    input.connect(shape).connect(hp).connect(mid).connect(lp).connect(p).connect(out).connect(target);
    // The clean side: no distortion, a brighter top, and a slow tremolo on the level.
    const clean = ctx.createGain();
    const chp = ctx.createBiquadFilter();
    chp.type = 'highpass'; chp.frequency.value = 120;
    const clp = ctx.createBiquadFilter();
    clp.type = 'lowpass'; clp.frequency.value = 2600;
    const cp = ctx.createStereoPanner();
    cp.pan.value = pan * 0.7;
    const cout = ctx.createGain();
    cout.gain.value = 0.3;
    clean.connect(chp).connect(clp).connect(cp).connect(cout).connect(target);
    return { input, out, clean, cout };
  };
  /** The rigs of the song now playing (see `fresh`). */
  let rigs = null;

  /** A guitar through the distortion: a power chord (root, fifth, octave) of detuned saws, into one of the rigs. */
  function guitar(when, root, length, { open = false, side = 0, level = 1 } = {}) {
    const gain = ctx.createGain();
    gain.connect(rigs[side].input);
    const hold = open ? Math.max(0.1, length - 0.05) : 0.03;
    const end = env(gain, when, level, 0.003, hold, open ? 0.35 : 0.05);
    [root, root + 7, root + 12].forEach((n, i) => {
      osc('sawtooth', NOTE(n), when, end, gain, i % 2 ? 5 : -5);
      if (i === 0) osc('sawtooth', NOTE(n), when, end, gain, side ? 9 : -9);
    });
  }


  /** A piano: each note a hammer's strike, a bright attack and a long fall, the octave above faint. */
  function piano(when, notes, length, level = 1) {
    for (const n of notes) {
      const g = voice(0.11 * level);
      const end = env(g, when, 1, 0.003, 0.02, Math.min(1.6, 0.25 + length * 1.2));
      osc('triangle', NOTE(n), when, end, g);
      const shimmer = ctx.createGain();
      shimmer.gain.value = 0.25;
      shimmer.connect(g);
      osc('sine', NOTE(n) * 2, when, end, shimmer, 3);
    }
  }

  /** Brass: a chord of saws through a filter that opens on the attack and settles, a little behind the beat. */
  function brass(when, notes, length, level = 1) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 1.5;
    f.frequency.setValueAtTime(600, when);
    f.frequency.exponentialRampToValueAtTime(2200, when + 0.05);
    f.frequency.exponentialRampToValueAtTime(1100, when + 0.05 + Math.max(0.05, length * 0.5));
    const g = voice(0.07 * level);
    f.connect(g);
    const end = env(g, when, 1, 0.03, Math.max(0.03, length * 0.6), 0.12);
    for (const n of notes) {
      osc('sawtooth', NOTE(n), when, end, f, -6);
      osc('sawtooth', NOTE(n), when, end, f, 7);
    }
  }


  /** Strings: detuned saws with a slow bow, or (short) a sawing stroke. */
  function strings(when, notes, length, level = 1) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 1600;
    const g = voice(0.045 * level);
    f.connect(g);
    const short = length < 0.25;
    const end = env(g, when, 1, short ? 0.015 : 0.12, Math.max(0.02, length * (short ? 0.5 : 0.7)), short ? 0.08 : 0.3);
    for (const n of notes) for (const d of [-7, 7]) osc('sawtooth', NOTE(n), when, end, f, d);
  }

  /**
   * An accordion: two reeds a hair out of tune with each other (the musette's
   * shimmer), squeezed in with the bellows, through a reedy band.
   */
  function accordion(when, notes, length, level = 1) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 0.7;
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass'; soft.frequency.value = 2000;
    const g = voice(0.06 * level);
    f.connect(soft).connect(g);
    const end = env(g, when, 1, 0.025, Math.max(0.03, length * 0.75), 0.09);
    for (const n of notes) {
      osc('triangle', NOTE(n), when, end, f, -9);
      osc('sawtooth', NOTE(n), when, end, f, 11);
    }
  }

  /** A plucked string: the attack bright and the note falling away, a little bend up into it (`bend` cents) and a body (`tone`, where its filter closes to). */
  function pluck(when, note, length, { level = 1, bend = 0, tone = 2400 } = {}) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(tone * 1.3, when);
    f.frequency.exponentialRampToValueAtTime(tone * 0.45, when + 0.22);
    const g = voice(0.09 * level);
    f.connect(g);
    const amp = ctx.createGain();
    amp.connect(f);
    const stop = env(amp, when, 1, 0.002, 0.01, Math.min(1.2, 0.18 + length * 0.9));
    const a = osc('sawtooth', NOTE(note), when, stop, amp);
    const b = osc('triangle', NOTE(note), when, stop, amp, 5);
    if (bend) {
      a.detune.setValueAtTime(-bend, when); a.detune.linearRampToValueAtTime(0, when + 0.06);
      b.detune.setValueAtTime(-bend + 5, when); b.detune.linearRampToValueAtTime(5, when + 0.06);
    }
  }

  /** A mandolin in tremolo: the notes held, picked over and over, fast (the level chopped by a pick at 13 a second). */
  function mandolin(when, notes, length, level = 1) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 2200; f.Q.value = 1.2;
    const g = voice(0.07 * level);
    f.connect(g);
    const trem = ctx.createGain();
    trem.gain.value = 0.6;
    trem.connect(f);
    const amp = ctx.createGain();
    amp.connect(trem);
    const end = env(amp, when, 1, 0.004, Math.max(0.02, length - 0.06), 0.08);
    const pick = ctx.createOscillator();
    pick.type = 'triangle';
    pick.frequency.value = 13;
    const depth = ctx.createGain();
    depth.gain.value = 0.4;
    pick.connect(depth).connect(trem.gain);
    pick.start(when); pick.stop(end);
    notes.forEach((n, i) => {
      osc('sawtooth', NOTE(n), when, end, amp, i ? 6 : -6);
      osc('triangle', NOTE(n), when, end, amp);
    });
  }



  /** The bass: an electric (a filtered saw over a sine), an upright (a plucked sine and triangle) or a synth (a square through a squelch). */
  function bass(when, note, length, level = 1, tone = 'electric') {
    if (tone === 'upright') {
      const g = voice(0.95 * level);
      const end = env(g, when, 1, 0.004, Math.max(0.02, length * 0.3), Math.max(0.12, length * 0.7));
      osc('sine', NOTE(note), when, end, g);
      const body = ctx.createGain();
      body.gain.value = 0.35;
      body.connect(g);
      osc('triangle', NOTE(note), when, end, body);
      noiseHit(when, { freq: 600, type: 'bandpass', q: 2, level: 0.05, length: 0.02 });
      return;
    }
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    if (tone === 'synth') {
      f.Q.value = 7;
      f.frequency.setValueAtTime(1600, when);
      f.frequency.exponentialRampToValueAtTime(180, when + 0.16);
    } else {
      f.frequency.setValueAtTime(900, when);
      f.frequency.exponentialRampToValueAtTime(260, when + 0.18);
    }
    const g = voice(0.72 * level);
    f.connect(g);
    const end = env(g, when, 1, 0.005, Math.max(0.02, length * 0.55), 0.09);
    osc(tone === 'synth' ? 'square' : 'sawtooth', NOTE(note), when, end, f);
    osc('sine', NOTE(note - 12), when, end, g);
  }

  /** The lead's rig: a milder distortion (or none, for the clean voices), a filter, and an echo with feedback. */
  let leadRig = null;
  const makeLeadRig = () => {
    const input = ctx.createGain();
    const clean = ctx.createGain();
    const shape = ctx.createWaveShaper();
    shape.curve = curveLead;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 3200;
    // The fizz the clipping adds, taken back out of the middle of it.
    const bite = ctx.createBiquadFilter();
    bite.type = 'peaking'; bite.frequency.value = 2600; bite.Q.value = 1; bite.gain.value = -5;
    const out = ctx.createGain();
    out.gain.value = 0.2;
    input.connect(shape).connect(bite).connect(lp).connect(out);
    clean.connect(lp);
    const echo = ctx.createDelay(1);
    echo.delayTime.value = 0.3;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const send = ctx.createGain();
    send.gain.value = 0.35;
    lp.connect(send).connect(echo);
    echo.connect(fb).connect(echo);
    echo.connect(out);
    out.connect(target);
    return { input, clean, out, lp };
  };

  /**
   * A song's own output and rigs: what it plays goes through these, so when
   * it stops and fades, all of it fades, and the next song starts clean.
   */
  const fresh = () => {
    target = ctx.createGain();
    target.connect(bus);
    filters = new Map();
    rigs = [rig(-0.6), rig(0.6)];
    leadRig = makeLeadRig();
    return target;
  };

  /** The note the lead last played, for the theremin to slide from. */
  let lastLead = null;

  /**
   * The lead: a single line, in its voice. The rock voices ('saw', 'square',
   * 'tube') go through the lead's distortion; the rest are played clean: a
   * sax ('sax', breathy, with a growl), a trumpet ('trumpet', muted for a
   * ballad as 'muted'), a whistle, a theremin sliding from note to note, a
   * fiddle, and vibes, struck and shimmering.
   */
  function lead(when, note, length, kind = 'saw', level = 1) {
    const gain = ctx.createGain();
    const rock = kind === 'saw' || kind === 'square' || kind === 'tube';
    gain.connect(rock ? leadRig.input : leadRig.clean);
    const vibrato = (oscs, rate, cents, delay) => {
      const vib = ctx.createOscillator();
      vib.frequency.value = rate;
      const depth = ctx.createGain();
      depth.gain.setValueAtTime(0, when);
      depth.gain.linearRampToValueAtTime(cents, when + delay);
      vib.connect(depth);
      for (const o of oscs) depth.connect(o.detune);
      vib.start(when);
      return vib;
    };
    if (rock) {
      const end = env(gain, when, level, 0.012, Math.max(0.05, length * 0.8), 0.14);
      const type = kind === 'square' ? 'square' : 'sawtooth';
      leadRig.lp.frequency.setValueAtTime(kind === 'tube' ? 1800 : 2100, when);
      const a = osc(type, NOTE(note), when, end, gain, -7);
      const b = osc(type, NOTE(note), when, end, gain, 7);
      vibrato([a, b], 5.2, 14, 0.25).stop(end);
      lastLead = note;
      return;
    }
    leadRig.lp.frequency.setValueAtTime(kind === 'muted' ? 1600 : kind === 'whistle' || kind === 'theremin' ? 3000 : 2500, when);
    if (kind === 'accordion') {
      accordion(when, [note], length, 3.2 * level);
      lastLead = note;
      return;
    }
    if (kind === 'mandolin' || kind === 'oud' || kind === 'koto' || kind === 'guitar') {
      // Plucked: a mandolin tremolos its long notes; an oud, a koto and a Spanish guitar bend up into theirs.
      if (kind === 'mandolin' && length > 0.25) mandolin(when, [note], length, 2.4 * level);
      else pluck(when, note, length, { level: 2.6 * level, bend: kind === 'mandolin' ? 0 : kind === 'oud' ? 70 : kind === 'guitar' ? 20 : 45, tone: kind === 'oud' ? 1400 : kind === 'koto' ? 2200 : kind === 'guitar' ? 1900 : 2200 });
      lastLead = note;
      return;
    }
    if (kind === 'horn') {
      // An alphorn: round and soft, a slow swell, the note a little flat as it starts.
      const end = env(gain, when, 2.4 * level, 0.09, Math.max(0.05, length * 0.85), 0.25);
      const a = osc('sine', NOTE(note), when, end, gain);
      const body = ctx.createGain();
      body.gain.value = 0.3;
      body.connect(gain);
      const b = osc('triangle', NOTE(note) * 2, when, end, body);
      a.detune.setValueAtTime(-25, when); a.detune.linearRampToValueAtTime(0, when + 0.15);
      vibrato([a, b], 4.6, 8, 0.4).stop(end);
      lastLead = note;
      return;
    }
    if (kind === 'vibes') {
      const end = env(gain, when, 3.2 * level, 0.002, 0.02, Math.min(1.4, 0.3 + length));
      const a = osc('sine', NOTE(note), when, end, gain);
      const bell = ctx.createGain();
      bell.gain.value = 0.18;
      bell.connect(gain);
      osc('sine', NOTE(note) * 4, when, end, bell);
      // The fans in the bars, turning: a tremolo.
      const trem = ctx.createOscillator();
      trem.frequency.value = 5.5;
      const depth = ctx.createGain();
      depth.gain.value = 0.6 * level;
      trem.connect(depth).connect(gain.gain);
      trem.start(when); trem.stop(end);
      void a;
    } else if (kind === 'theremin') {
      const end = env(gain, when, 2.4 * level, 0.08, Math.max(0.05, length * 0.85), 0.2);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(NOTE(lastLead ?? note), when);
      o.frequency.exponentialRampToValueAtTime(NOTE(note), when + Math.min(0.2, length * 0.5));
      o.connect(gain);
      o.start(when); o.stop(end);
      vibrato([o], 6.5, 28, 0.15).stop(end);
    } else if (kind === 'whistle') {
      const end = env(gain, when, 2.2 * level, 0.03, Math.max(0.05, length * 0.8), 0.12);
      const o = osc('sine', NOTE(note), when, end, gain);
      vibrato([o], 5.8, 18, 0.2).stop(end);
      noiseHit(when, { freq: NOTE(note), type: 'bandpass', q: 20, level: 0.02, length: Math.max(0.06, length * 0.8) });
    } else if (kind === 'fiddle') {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.8;
      f.connect(gain);
      const end = env(gain, when, 1.6 * level, 0.02, Math.max(0.03, length * 0.8), 0.08);
      const a = osc('sawtooth', NOTE(note), when, end, f, -4);
      const b = osc('sawtooth', NOTE(note), when, end, f, 5);
      vibrato([a, b], 6.8, 16, 0.08).stop(end);
    } else {
      // A horn: a sax, breathy and reedy, or a trumpet, bright (or muted, nasal).
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(kind === 'sax' ? 850 : kind === 'muted' ? 1300 : 1400, when);
      f.Q.value = kind === 'muted' ? 3 : 1.1;
      f.connect(gain);
      const end = env(gain, when, (kind === 'sax' ? 2.2 : 1.8) * level, kind === 'sax' ? 0.04 : 0.025, Math.max(0.04, length * 0.8), 0.14);
      const a = osc('sawtooth', NOTE(note), when, end, f, -3);
      const b = osc(kind === 'sax' ? 'square' : 'sawtooth', NOTE(note), when, end, f, 4);
      // Scooping up into the note, as a horn does.
      a.detune.setValueAtTime(-40, when);
      a.detune.linearRampToValueAtTime(-3, when + 0.06);
      vibrato([a, b], kind === 'sax' ? 4.8 : 5.4, kind === 'sax' ? 22 : 12, 0.3).stop(end);
      if (kind === 'sax') noiseHit(when, { freq: 2400, type: 'bandpass', q: 1, level: 0.04, length: 0.1 });
    }
    lastLead = note;
  }



  // ——— Christmas.
  /** A choir: "aah", a stack of detuned saws through the vowel's two formants, swelling in slowly. */
  function choir(when, notes, length, level = 1) {
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass'; f1.frequency.value = 760; f1.Q.value = 4;
    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass'; f2.frequency.value = 1180; f2.Q.value = 5;
    const g = voice(0.11 * level);
    f1.connect(g); f2.connect(g);
    const end = env(g, when, 1, Math.min(0.4, length * 0.3), Math.max(0.05, length * 0.55), 0.45);
    for (const n of notes) {
      for (const d of [-11, 0, 12]) {
        const o = osc('sawtooth', NOTE(n), when, end, f1, d);
        o.connect(f2);
      }
    }
  }

  /** Sleigh bells, shaken: a cluster of little rings, a jingle of noise, kept down out of the very top. */
  function sleigh(when, level = 1) {
    for (let i = 0; i < 3; i++) noiseHit(when + i * 0.008, { freq: 5200 + i * 700, type: 'bandpass', q: 5, level: 0.05 * level, length: 0.08 });
  }

  /** A celesta: a music box's bell, a sine and its bright partial, dying quickly. */
  function celesta(when, note, length, level = 1) {
    const g = voice(0.09 * level);
    const end = env(g, when, 1, 0.002, 0.01, Math.min(1.2, 0.3 + length * 0.8));
    osc('sine', NOTE(note), when, end, g);
    const bell = ctx.createGain();
    bell.gain.value = 0.12;
    bell.connect(g);
    osc('sine', NOTE(note) * 4.01, when, Math.min(end, when + 0.25), bell);
  }

  /** A tubular bell: struck, out of tune with itself as a bell is, ringing a long time. */
  function chime(when, note, level = 1) {
    const g = voice(0.06 * level);
    const end = env(g, when, 1, 0.002, 0.02, 2.4);
    for (const [k, a] of [[1, 1], [2.76, 0.5], [5.4, 0.3], [0.5, 0.4]]) {
      const p = ctx.createGain();
      p.gain.value = a;
      p.connect(g);
      osc('sine', NOTE(note) * k, when, end, p);
    }
  }

  let playing = null;

  /** Where bar `bar` falls in `theme`'s song: its section, how far into it, and which time round that section is. */
  function placeOf(theme, bar) {
    const form = formOf(theme);
    const total = form.reduce((n, [, l]) => n + l, 0);
    let at = bar % total;
    const seen = {};
    for (const [name, length] of form) {
      if (at < length) return { name, of: at, length, time: seen[name] ?? 0, round: Math.floor(bar / total) };
      seen[name] = (seen[name] ?? 0) + 1;
      at -= length;
    }
    return { name: 'verse', of: 0, length: 8, time: 0, round: 0 };
  }

  /** Bar `bar` of `theme` from time `when`, at `tempo`: what each of the band plays, by where it is in the song. */
  function playBar(theme, tempo, bar, when) {
    const beat = 60 / tempo;
    const step = beat / 4;
    const steps = stepsOf(theme);
    const swing = theme.swing ?? 0;
    const at = (i) => when + step * i + (i % 2 === 1 ? swing * step : 0);
    const { name, of, length, round } = placeOf(theme, bar);
    const time = placeOf(theme, bar).time + round;
    const last = of === length - 1;
    const loud = name === 'chorus' || name === 'solo';
    const drums = DRUMS[theme.drums] ?? DRUMS.rock;
    drumLevel = theme.drumLevel ?? 1;
    const tuneBar = of % lengthOf(theme);
    const level = theme.gain ?? 1;
    const notesOf = barsOf(theme)[tuneBar] ?? [];
    const halves = [chordAt(theme, tuneBar, 0), chordAt(theme, tuneBar, steps - 1)];
    const chordAtStep = (i) => halves[i < steps / 2 ? 0 : 1];
    const nextChord = chordAt(theme, (tuneBar + 1) % lengthOf(theme), 0);
    const bed = theme.key + 12;

    // ——— drums.
    if (name === 'intro') {
      // The piano alone, until the last bar: a roll on the snare up into the band.
      if (last) for (let i = 0; i < steps; i++) snare(at(i), 0.3 + (i / steps) * 0.8);
      else if (of === length - 2) for (let i = 0; i < steps; i += 4) tom(at(i), 70, 0.6);
    } else if (name === 'break') {
      // The band out: a kick on the downbeat, the bells, and a roll back in on the last bar.
      if (of === 0) { kick(when, 1); crash(when, 0.8); }
      if (last) for (let i = steps / 2; i < steps; i++) snare(at(i), 0.3 + ((i - steps / 2) / steps) * 1.4);
    } else {
      for (let i = 0; i < steps; i++) {
        const t = at(i);
        if (last && i >= steps - 4) {
          // A roll down the toms into the next section.
          if (i % 2 === 0) tom(t, i === steps - 4 ? 170 : 120, 0.9);
          if (i === steps - 4) kick(t, 1);
          continue;
        }
        const kickHere = drums.kick.includes(i) || (drums.double && loud && i % 2 === 0) || (drums.double && loud && name === 'solo');
        if (kickHere) kick(t, (i === 0 ? 1 : 0.8));
        if (drums.snare.includes(i)) snare(t, loud ? 1.05 : 0.9);
        if (drums.ride?.includes(i)) ride(t, i % 4 === 0 ? 0.8 : 0.55);
        else if (drums.hat.includes(i)) hat(t, (i % 4 === 0 ? 0.9 : 0.6), drums.open.includes(i) && loud);
      }
      if (of % 4 === 0) crash(when, loud ? 1 : 0.7);
    }

    // ——— sleigh bells: on the beat, under the band.
    if (name === 'chorus' || name === 'break' || (name === 'verse' && !theme.ballad)) {
      for (let i = 0; i < steps; i += 4) sleigh(at(i), name === 'chorus' ? 1 : 0.8);
    }

    // ——— bass.
    if (name === 'intro') {
      if (of >= 2) bass(when, bed + halves[0].root, beat * (steps / 4) * 0.9, 0.8, 'electric');
    } else if (name === 'break' || theme.bass === 'pedal') {
      for (const [i, c] of [[0, halves[0]], [steps / 2, halves[1]]]) {
        if (i > 0 && c === halves[0]) continue;
        bass(at(i), bed + c.root, beat * (i > 0 || halves[1] !== halves[0] ? steps / 8 : steps / 4) * 0.95, 1, 'electric');
      }
    } else if (theme.bass === 'walk') {
      // A rockabilly walk up the chord, on the quarters.
      for (let q = 0; q < steps / 4; q++) {
        const c = chordAtStep(q * 4);
        const walk = [0, c.notes[1], 7, 9];
        bass(at(q * 4), bed + c.root + walk[q % 4], beat * 0.85, q === 0 ? 1 : 0.9, 'electric');
      }
    } else if (theme.bass === 'gallop') {
      for (let i = 0; i < steps; i++) {
        if (![0, 3, 4, 7, 8, 11, 12, 15].includes(i)) continue;
        bass(at(i), bed + chordAtStep(i).root, step * (i % 4 === 0 ? 2.5 : 0.9), i % 4 === 0 ? 1 : 0.8, 'electric');
      }
    } else {
      for (let i = 0; i < steps; i += 2) {
        const c = chordAtStep(i);
        const into = i === steps - 2 && nextChord.root !== c.root ? (nextChord.root - c.root > 0 ? -1 : 1) : 0;
        bass(at(i), bed + c.root + (into ? nextChord.root - c.root + into : 0), step * 1.6, i === 0 ? 1.05 : 0.88, 'electric');
      }
    }

    // ——— the guitars, the strings, the choir.
    const voicing = (c) => c.notes.map((n) => bed + 12 + c.root + n);
    if (name === 'intro') {
      // The piano: the tune an octave down, a chord under each half bar, slow and alone.
      for (const [i, c] of [[0, halves[0]], [steps / 2, halves[1]]]) piano(at(i), [bed + c.root, ...voicing(c)], beat * 2, 0.7);
      for (const [s, n, len] of notesOf) piano(at(s), [theme.key + 12 + 12 + n], step * len, 1.1);
      if (of >= 2) strings(when, voicing(halves[0]).map((n) => n + 12), beat * (steps / 4), 0.7);
      if (of === 0 && theme === THEMES.bells) chime(when, theme.key + 36, 0.9);
    } else if (name === 'break') {
      // A music box and bells: the tune on the celesta, the strings holding the chord.
      for (const [s, n, len] of notesOf) celesta(at(s), theme.key + 36 + n, step * len, 1);
      strings(when, voicing(halves[0]).map((n) => n + 12), beat * (steps / 4) * 0.95, 0.8);
      if (of % 2 === 0) chime(when, theme.key + 24 + halves[0].root, 0.6);
    } else {
      // A wall of guitars: palm-muted chugs and ringing power chords on the strum, on the chord of the moment.
      const strum = STRUMS[theme.strum] ?? STRUMS.chug;
      const g = (loud ? 1 : 0.85) * (theme.ballad && name === 'verse' ? 0.6 : 1);
      for (let i = 0; i < steps; i++) {
        const hit = theme.ballad && name === 'verse' ? (i === 0 || i === steps / 2 ? 2 : 0) : strum[i % strum.length];
        if (!hit) continue;
        const c = chordAtStep(i);
        const len = hit === 2 ? step * (theme.ballad ? steps * 0.9 : 3.2) : step * 0.9;
        guitar(at(i), bed + c.root, len, { open: hit === 2, side: 0, level: level * g });
        guitar(at(i) + 0.007, bed + c.root, len, { open: hit === 2, side: 1, level: level * g });
      }
      // The strings: the tune, an octave down and bowed short, in a verse; the chord, sustained, under a chorus.
      if (name === 'verse') {
        for (const [s, n, len] of notesOf) strings(at(s), [theme.key + 24 + n], step * Math.min(len, 3), 1.6);
        if (theme.ballad) for (const [s, n, len] of notesOf) piano(at(s), [theme.key + 36 + n], step * len, 0.6);
      } else {
        for (const [i, c] of [[0, halves[0]], [steps / 2, halves[1]]]) {
          if (i > 0 && c === halves[0]) continue;
          strings(at(i), voicing(c).map((n) => n + 12), step * (c === halves[1] && i === 0 && halves[1] !== halves[0] ? steps / 2 : steps) * 0.95, 0.9);
        }
      }
      // The choir, behind a chorus.
      if (name === 'chorus') {
        for (const [i, c] of [[0, halves[0]], [steps / 2, halves[1]]]) {
          if (i > 0 && c === halves[0]) continue;
          const span = halves[1] !== halves[0] ? steps / 2 : steps;
          choir(at(i), voicing(c).map((n) => n + 12), step * span, 1);
        }
        if (theme.brass) for (const [s, n, len] of notesOf) brass(at(s), [theme.key + 24 + n, theme.key + 12 + n], step * len, 0.8);
      }
    }

    // ——— the lead.
    if (name === 'chorus') {
      // The carol on twin guitars: the tune, and a third over it; the last time round doubled an octave under too.
      for (const [s, n, len] of notesOf) {
        const note = theme.key + 24 + n;
        lead(at(s), note, step * len, theme.lead, level * 1);
        lead(at(s) + 0.004, theme.key + 24 + thirdOver(theme, n), step * len, theme.lead, level * 0.5);
        if (time >= 1) lead(at(s) + 0.008, note - 12, step * len, theme.lead, level * 0.45);
      }
    } else if (name === 'solo') {
      // A solo: up and down the mode, a different shape every bar, the long notes on the chord.
      const mode = MODES[theme.mode] ?? MODES.major;
      const scale = [...mode, ...mode.map((n) => n + 12)];
      let seed = (bar * 7919 + theme.key * 31) % 233280;
      const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      let degree = 5 + Math.floor(rand() * 4);
      for (let i = 0; i < steps;) {
        const len = of === length - 1 && i >= steps - 4 ? steps - i : rand() < 0.2 ? 4 : rand() < 0.55 ? 2 : 1;
        degree = Math.max(0, Math.min(scale.length - 1, degree + (rand() < 0.5 ? -1 : 1) * (rand() < 0.25 ? 2 : 1)));
        const c = chordAtStep(i);
        // A long note lands on the chord.
        const n = len >= 4 ? c.root + c.notes[Math.floor(rand() * c.notes.length)] + 12 : scale[degree];
        lead(at(i), theme.key + 24 + n, step * len, theme.lead, level * 0.95);
        i += len;
      }
    }
  }

  return {
    /**
     * Plays `theme` at `tempo` from now, until stopped, with the downbeat
     * `beat0` beats ago (so it can come back in step with a clock that kept
     * running). The first bar it plays is the next one that starts.
     */
    start(theme, tempo, beat0 = 0) {
      this.stop();
      fresh();
      lastLead = null;
      const beat = 60 / tempo, barLength = beat * (theme.meter ?? 4);
      // From the top, the count-in is short; picking up a clock that kept running, in step with it.
      const t0 = beat0 > 0 ? ctx.currentTime - beat0 * beat : ctx.currentTime + 0.12;
      const firstBar = beat0 > 0 ? Math.max(0, Math.ceil((beat0 * beat + 0.12) / barLength)) : 0;
      const state = { theme, tempo, t0, bar: firstBar, out: target };
      // Bars are scheduled well ahead of the clock, so the page can stall for seconds and the score
      // plays on regardless. A bar whose start has already gone is skipped, not crammed in late.
      const fill = () => {
        const now = ctx.currentTime;
        const behind = Math.floor((now - t0) / barLength) + 1;
        if (state.bar < behind) state.bar = behind;
        while (t0 + state.bar * barLength < now + LOOKAHEAD) {
          try { playBar(theme, tempo, state.bar, t0 + state.bar * barLength); } catch (e) { console.warn('music: bar', state.bar, e); }
          state.bar++;
        }
      };
      fill();
      state.timer = setInterval(fill, 250);
      playing = state;
    },

    stop() {
      if (!playing) return;
      clearInterval(playing.timer);
      const gain = playing.out;
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      setTimeout(() => gain.disconnect(), 1500);
      playing = null;
    },

    get playing() { return Boolean(playing); },

    /** Which theme is playing, if any. */
    get theme() { return playing?.theme ?? null; },

    /** How many beats from the downbeat the score is, at the audio clock's `now`; null if it isn't playing. */
    beatAt(now = ctx.currentTime) {
      return playing ? ((now - playing.t0) * playing.tempo) / 60 : null;
    },

    /** `bars` bars of `theme` scheduled at once from now: for rendering offline (an OfflineAudioContext). */
    sketch(theme, tempo, bars, from = 0) {
      fresh();
      lastLead = null;
      const bar = (60 / tempo) * (theme.meter ?? 4);
      for (let i = 0; i < bars; i++) playBar(theme, tempo, from + i, ctx.currentTime + 0.05 + i * bar);
    },
  };
}
