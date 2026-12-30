import { GRADES } from 'madness-classics/moods/grades';
import { paintRoom } from 'madness-classics/textures/rooms/venue';
import { paintSky } from 'madness-classics/textures/skies/skyline';
import { STOPS } from './venues/index.js';

/**
 * Each stop's mood, in the order of the tour (`venues/index.js`): its
 * light, its sky and reflections, the film it is shot on, its weather and
 * its carol, made from the stop's look the way the engine's moods are
 * (`stage.setMood` dresses a stage in one).
 *
 * The film is one of the engine's grades or one of the tour's own: the
 * gold of tinsel under shop lights, the blue of Christmas Eve over the
 * roofs, and Krampusnacht's, drained of everything but the red.
 */

const vignette = (k = 0.5) => `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${k}) 100%)`;

export const FILMS = {
  tinsel: { grade: 'tinsel', filter: 'sepia(0.12) saturate(1.32) contrast(1.06) brightness(1.04)', grain: null, vignette: vignette(0.45), ui: null },
  eve: { grade: 'eve', filter: 'saturate(1.12) contrast(1.08) brightness(1.02) hue-rotate(-6deg)', grain: 0.03, vignette: vignette(0.6), ui: null },
  krampus: { grade: 'krampus', filter: 'saturate(0.7) contrast(1.18) brightness(0.96) sepia(0.12) hue-rotate(-10deg)', grain: 0.08, vignette: vignette(0.72), ui: null },
};

/** The mood of a stop, from its look and palette. */
export function moodOf({ name, look, palette, tempo }) {
  const [sky, ground, intensity] = look.hemi;
  const mood = {
    name,
    game: 'rocknroller-v',
    light: {
      hemisphere: { sky, ground, intensity },
      key: { color: look.key, intensity: look.keyK },
      lantern: { color: look.lantern, intensity: 1.1, distance: 22, decay: 0.9, height: 7 },
    },
    sky: { sky: look.skyColors, stars: look.stars, skyline: look.skyline, horizon: look.horizon },
    room: { colors: look.reflect, ceiling: look.ceiling },
    film: FILMS[look.grade] ?? GRADES[look.grade] ?? { grade: null, filter: null, grain: null, vignette: vignette(), ui: null },
    weather: look.weather ?? null,
    music: { band: 'music/band', theme: look.theme, tempo },
    palette,
    look,
  };
  mood.paintSky = (options) => paintSky({ ...mood.sky, ...options });
  mood.paintRoom = (options) => paintRoom({ ...mood.room, ...options });
  return mood;
}

export const MOODS = STOPS.map(moodOf);
