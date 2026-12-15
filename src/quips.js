/**
 * What Rock says. Not much, and flatly: he is several tons of granite, it
 * is the last few weeks before Christmas, and he is booked every night of
 * them. A line is picked for what just happened; the people have a line of
 * their own, said the first time one is smashed.
 *
 * At some stops he picks up the mood of the place (`look.voice`): at the
 * market he gets merry whether he likes it or not, out on the ice
 * everything is about the cold, and on the night of the Krampus run he is,
 * for a rock, a little spooked.
 */

export const QUIPS = Object.freeze({
  smash: ['Noted.', 'Excuse me.', 'They\'ll be fine.', 'Was that someone?', 'Mm.', 'Rolling through.', 'Season\'s greetings.', 'Sorry. No I\'m not.', 'Ho. Ho. Hm.'],
  crit: ['That was a lot of person.', 'Rock accepts the applause.', 'Oops. Anyway.', 'Wrapped. Sort of.', 'That\'s the naughty list sorted.'],
  bonk: ['Ow. For a rock, I felt that.', 'Firm.', 'I need a run-up.', 'Full of mince pies. Dense.'],
  tap: ['That\'s just bumping into someone.', 'Speed, Rock. Speed.', 'Walking into people. Like a shopper.'],
  fell: ['Gravity works at Christmas too.', 'Down. As is tradition.', 'I\'m a rock. This is what I do.', 'Down the chimney. Wrong house.'],
  zapped: ['I did not need that.', 'Mm. Tingly.', 'Someone wired the lights wrong. Again.'],
  crushed: ['That came down. I was under it.', 'Flattened. By the decorations. Rude.'],
  burnt: ['Warm.', 'Chestnuts. Roasting. Me.', 'That was pyro. Somebody\'s showing off.'],
  scalded: ['Steam. I\'ve been steamed.', 'Like a pudding.'],
  thud: ['Hard landing.', 'Ouch. Floor.'],
  tape: ['Gaffer tape fixes everything.', 'Patched.', 'Tape. I\'m wrapped. Like a present.'],
  lighter: ['A lighter. In case of me.', 'Somebody will hold this up. For me. Later.'],
  pass: ['A backstage pass. I\'m on the list.', 'The list. Checked twice. I\'m on it.'],
  locked: ['Guest list only. I\'m not on it yet.', 'It\'s shut. I need the pass.'],
  sturdy: ['It\'s holding. I need more speed.', 'That wall is real. For now.'],
  broke: ['It was a wall. Was.', 'There was a room behind that.', 'I\'ll pay for that. I won\'t.', 'Shortcut.'],
  globe: ['A snow globe. Shake it. Snow. Every time.', 'A souvenir. For me. From me.', 'It\'s round. I like it.'],
  encore: ['...Fine. One more.', 'They want an encore. Do I have a choice?', 'Back up. I\'m a professional.'],
  combo: ['Now we\'re rolling.', 'That\'s a lot of people at once.', 'Combo. Is that what this is.'],
  clear: ['That was a show.', 'Next door on the calendar.', 'Thank you, and good night.', 'Another window opened.'],
  tour: ['That\'s Christmas. I\'d like to go home.', 'Merry Christmas. I\'m going to sleep till March.'],
  shattered: ['I\'ve been better.', 'In pieces. As expected.', 'Well. That\'s that.', 'Bits of me under the tree.'],
  ready: ['Okay.', 'Let\'s go.', 'Where\'s the venue?', 'Rolling.', 'Is that a bell? It\'s always a bell.'],
});

/** The market: Rock, merry whether he likes it or not. */
export const MERRY = Object.freeze({
  smash: ['Deck the halls. With you.', 'Merry Christmas. Mind out.', 'Fa la la. Thud.', 'Goodwill to all. Mostly.'],
  crit: ['Joy to the world. Not to you.', 'Wrapped and under the tree.'],
  bonk: ['Mulled. I feel mulled.', 'That was firmer than it looked.'],
  tap: ['After you. It\'s Christmas.', 'Excuse me. Festive excuse me.'],
  fell: ['Down the stall. Lovely.', 'Bit of a tumble. Tis the season.'],
  tape: ['Tape. Festive tape.', 'Wrapped myself up. Nicely.'],
  pass: ['On the list. The nice one.'],
  locked: ['Nice list only. Fair enough.'],
  globe: ['A snow globe. How very kind.', 'Lovely. Snow. Indoors.'],
  clear: ['Smashing. Literally.', 'Merry Christmas, market.'],
  ready: ['Smells like cinnamon.', 'Right. Mulled wine after.'],
});

/** Out on the ice: everything is about the cold. */
export const FROZEN = Object.freeze({
  smash: ['Cold out. Colder for them.', 'Across the ice. Down they go.', 'Curling. I\'m the stone.'],
  crit: ['Avalanche. It was me.', 'Frozen solid. Then not.'],
  bonk: ['Ow. Frozen solid. Both of us.', 'Packed snow. Packed person.'],
  tap: ['Slipped. On ice. A rock.', 'No grip. None.'],
  fell: ['That was a hole in the ice.', 'Down. Faster than planned.'],
  crushed: ['Snowball. The size of a car.', 'Icicle. Of course.'],
  tape: ['Tape. Frozen to me now.'],
  globe: ['A snow globe. On a lake. Of snow.', 'More snow. Smaller.'],
  clear: ['Off the ice. Never again.', 'Thawing out.'],
  ready: ['Silent night. Not for long.', 'Thin ice. Thick rock.'],
});

/** The night of the Krampus run: for a rock, a little spooked. */
export const SPOOKED = Object.freeze({
  smash: ['Sorry. Was that a horn?', 'Don\'t look behind me.', 'Bells. Why is it always bells.'],
  crit: ['Bigger than you. Still scared.', 'That one had horns. Had.'],
  bonk: ['Something\'s back there.', 'Ow. Was that a chain?'],
  tap: ['Not now. Something\'s coming.', 'Out of the way. I\'m being followed.'],
  fell: ['Down. Into the dark. Great.', 'I didn\'t like that.'],
  burnt: ['Torches. Everyone\'s got torches.', 'Warm. Too warm.'],
  locked: ['Locked in. With it.'],
  globe: ['A snow globe. Something\'s in it. Watching.', 'It\'s round. It\'s fine. It\'s fine.'],
  clear: ['Was I good this year? Was I?', 'Out. Never looking back.'],
  ready: ['Who rang that bell.', 'I\'ve been good. Mostly.'],
});

const VOICES = { merry: MERRY, frozen: FROZEN, spooked: SPOOKED };

/** A line for `kind`, in `voice` where it has one, picked by `random` (a function giving 0 to 1). */
export function say(kind, voice = null, random = Math.random) {
  const lines = VOICES[voice]?.[kind] ?? QUIPS[kind];
  if (!lines?.length) return '';
  return lines[Math.floor(random() * lines.length) % lines.length];
}
