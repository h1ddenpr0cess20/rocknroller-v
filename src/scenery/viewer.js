/**
 * A turntable for the game's own props (props.html), on the engine's stage: one at a time, on a floor, in a
 * stop's light. Not part of the game.
 *   ?p=xmastree&w=2&d=2&height=4&lights=warm&snow=1&stop=7&yaw=0.8&pitch=0.35&zoom=1&spin=0.2
 */
import { createStage } from 'madness-engine/stage';
import { createView } from 'madness-engine/views/arcade';
import { PROPS } from 'madness-classics/scenery/gear/decor';
import { MOODS } from 'madness-classics/moods';
import './sights.js';

const q = new URLSearchParams(location.search);
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d);
const stage = await createStage(document.getElementById('view'), { view: createView(), backdrop: '#0a0c14', fixtures: 0, label: 'props' });
const { GFX, scene, view } = stage;
const mood = MOODS[q.get('mood') ?? 'alps'];
stage.setMood(mood);
const kind = q.get('p') ?? 'xmastree';
const w = num('w', 2), d = num('d', w);
const spec = { kind, x: 0, z: 0, w, d, rise: num('rise', 1), base: 0, venue: { look: mood.look ?? {}, palette: mood.palette ?? {} } };
for (const k of ['height', 'seed']) if (q.has(k)) spec[k] = num(k);
for (const k of ['lights']) if (q.has(k)) spec[k] = q.get(k);
if (q.has('snow')) spec.snow = true;
const made = PROPS[kind](GFX, spec);
scene.add(made.group);
const floor = new GFX.Mesh(new GFX.PlaneGeometry(40, 40), new GFX.MeshStandardMaterial({ color: new GFX.Color(q.get('floor') ?? '#5a4a40'), roughness: 0.8 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const H = spec.height ?? 1;
stage.target.set(0, num('ty', H * 0.45), 0);
view.aim.zoom = view.zoom = num('zoom', 1);
if (q.has('yaw')) view.aim.yaw = view.yaw = num('yaw', 0);
if (q.has('pitch')) view.aim.pitch = view.pitch = num('pitch', 0.5);
let time = 0;
const spin = num('spin', 0);
stage.run((dt) => {
  time += dt;
  if (spin) view.aim.yaw += spin * dt;
  view.step(dt);
  made.update?.(time, time * 2);
});
globalThis.ready = true;
