import assert from 'node:assert/strict';
import { test } from 'node:test';

import { barsOf, chordOf, createBand, formOf, lengthOf, LOOKAHEAD, stepsOf, THEMES, thirdOver } from '../src/music/band.js';

/**
 * An AudioContext that plays nothing: every node takes connections and
 * scheduling calls, and each sound's `start(when)` is written down, so what
 * the band would play, and when, can be checked.
 */
function fakeContext() {
  const starts = [];
  const param = () => {
    const p = { value: 0 };
    for (const m of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues']) {
      p[m] = (...a) => {
        assert.ok(a.every(Number.isFinite), `${m} given ${a}`);
        return p;
      };
    }
    return p;
  };
  const node = () => {
    const params = new Map();
    return new Proxy({}, {
      get(target, key) {
        if (key in target) return target[key];
        if (key === 'connect') return (to) => to;
        if (key === 'disconnect') return () => {};
        if (key === 'start') return (when = 0) => { starts.push(when); };
        if (key === 'stop') return () => {};
        if (typeof key === 'symbol') return undefined;
        if (!params.has(key)) params.set(key, param());
        return params.get(key);
      },
      set(target, key, value) { target[key] = value; return true; },
    });
  };
  const ctx = { currentTime: 0, sampleRate: 44100, destination: node(), starts };
  for (const k of ['Gain', 'Oscillator', 'BiquadFilter', 'WaveShaper', 'StereoPanner', 'Delay', 'Convolver', 'DynamicsCompressor', 'BufferSource']) ctx[`create${k}`] = () => node();
  ctx.createBuffer = (channels, length) => ({ length, getChannelData: () => new Float32Array(length) });
  return ctx;
}

test('the score never goes quiet while it plays, a stall of the page notwithstanding, and never plays into the past', (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const ctx = fakeContext();
  const band = createBand(ctx, ctx.destination, ctx.createBuffer(1, 1000));
  band.start(THEMES.bells, 150, 0);
  const notesIn = (a, b) => ctx.starts.filter((w) => w >= a && w < b).length;
  assert.ok(notesIn(0, 1) > 0, 'it starts at once');
  assert.ok(ctx.starts.some((w) => w > LOOKAHEAD - 1), 'and is scheduled well ahead');

  // A minute of play, the scheduler getting its turn four times a second...
  for (let k = 0; k < 240; k++) {
    ctx.currentTime += 0.25;
    t.mock.timers.tick(250);
  }
  for (let s = 0; s < 60; s++) assert.ok(notesIn(s, s + 1) > 0, `something is playing at ${s} s`);

  // ...then the page hangs for three seconds (a bake, shaders compiling): the music already scheduled carries it.
  const hungAt = ctx.currentTime;
  ctx.currentTime += 3;
  for (let s = hungAt; s < hungAt + 3; s += 0.5) assert.ok(notesIn(s, s + 0.5) > 0, `still playing ${(s - hungAt).toFixed(1)} s into the hang`);

  // A hang longer than that: nothing that should have started already is crammed in late.
  ctx.currentTime += 10;
  const before = ctx.starts.length;
  t.mock.timers.tick(250);
  const fresh = ctx.starts.slice(before);
  assert.ok(fresh.length > 0, 'it picks up again');
  assert.ok(fresh.every((w) => w >= ctx.currentTime - 1e-9), 'nothing scheduled in the past');
  assert.ok(Math.min(...fresh) < ctx.currentTime + 3, 'and on the next downbeat, not later');
  band.stop();
});

test('every theme plays a whole song through without a number Web Audio would throw on', () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    const ctx = fakeContext();
    const band = createBand(ctx, ctx.destination, ctx.createBuffer(1, 1000));
    assert.doesNotThrow(() => band.sketch(theme, 120, 120), name);
  }
});

test('every carol is a whole number of bars, with a chord for every bar of it', () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    const sixteenths = theme.tune.reduce((n, [, len]) => n + len, 0);
    assert.equal(sixteenths % stepsOf(theme), 0, `${name} ends partway through a bar`);
    assert.equal(theme.prog.length, lengthOf(theme), `${name} has ${theme.prog.length} chords for ${lengthOf(theme)} bars`);
    for (const bar of barsOf(theme)) for (const [s, , len] of bar) assert.ok(s + len <= stepsOf(theme), `${name}: a note runs over a barline`);
    assert.ok(formOf(theme).some(([n]) => n === 'chorus'), `${name} has a chorus`);
  }
});

test('chords keep their thirds in the key, unless the carol asks for a major or a dominant seventh', () => {
  assert.deepEqual(chordOf(THEMES.deck, 0).notes, [0, 4, 7]);
  assert.deepEqual(chordOf(THEMES.deck, 2).notes, [0, 3, 7]);
  assert.deepEqual(chordOf(THEMES.deck, '2M').notes, [0, 4, 7]);
  assert.deepEqual(chordOf(THEMES.deck, '7d').notes, [0, 4, 7, 10]);
  assert.deepEqual(chordOf(THEMES.gentlemen, 0).notes, [0, 3, 7]);
  assert.deepEqual(chordOf(THEMES.gentlemen, '7M'), { root: 7, notes: [0, 4, 7] });
});

test('the second guitar plays a third over the first, in the key', () => {
  assert.equal(thirdOver(THEMES.deck, 0), 4);
  assert.equal(thirdOver(THEMES.deck, 2), 5);
  assert.equal(thirdOver(THEMES.gentlemen, 0), 3);
  assert.equal(thirdOver(THEMES.gentlemen, 7), 10);
});

test('no theme asks more of the audio thread than it can play: at most 220 sounds started a bar, and the chords and drums share their filters', () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    const ctx = fakeContext();
    let filters = 0;
    const make = ctx.createBiquadFilter;
    ctx.createBiquadFilter = () => { filters++; return make(); };
    createBand(ctx, ctx.destination, ctx.createBuffer(1, 1000)).sketch(theme, 120, 52);
    assert.ok(ctx.starts.length / 52 <= 220, `${name} starts ${Math.round(ctx.starts.length / 52)} sounds a bar`);
    assert.ok(filters / 52 <= 60, `${name} makes ${Math.round(filters / 52)} filters a bar`);
  }
});
