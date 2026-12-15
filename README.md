# Rock 'n' Roller V: Rock'n Around the Christmas Tree

Rock, the boulder, is home for the holidays and booked every night of them:
twelve shows on the twelve nights before Christmas, the thirteenth of
December to Christmas Eve, and every night the venue is on the far side of
town. Roll through a Christmas market, a department store, a frozen lake,
the toy workshop, the sorting office, the rooftops, a carol concert, Candy
Cane Lane, the Krampus run, the Christmas parade and the night train to the
lighting of the big tree. Run into the annoying people you find out at
Christmas (last-minute shoppers, mall Santas, elves, carolers' grandmothers,
the neighbor in the bathrobe) fast enough to smash them. Every night has its
own light, snow, carol and way of dropping things on you on the beat.

The fifth [Rock 'n' Roller](https://github.com/h1ddenpr0cess20/rocknroller),
built on the stops of [Rock 'n' Roller III: World Tour](https://github.com/h1ddenpr0cess20/rocknroller-iii)
and the [Madness Engine](https://github.com/h1ddenpr0cess20/madness-engine)
(the renderer, physics, camera, stage and sound), with the stops, cast,
props, music and look all redone for Christmas.

![The title screen](docs/screenshots/title.jpg)

![The Big Tree, and the Nutcracker](docs/screenshots/12-bigtree.jpg)

## Run

```sh
git clone https://github.com/h1ddenpr0cess20/rocknroller-v
cd rocknroller-v
npm install
npm run dev               # → http://localhost:5173
```

It is a static page: no server, no keys. `npm run build` puts it in `dist/`,
which runs from any folder or path. It uses WebGPU where the browser has it and
WebGL2 otherwise. Node 22.12 or later.

## Play

| | |
|---|---|
| <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> or <kbd>WASD</kbd> | Roll. The streets run diagonally across the screen, so hold two at once. |
| <kbd>Space</kbd> or <kbd>Shift</kbd> | **Rev**: hold to charge. Harder push and a higher top speed, until it runs dry. |
| Hold the mouse or a finger | Roll toward the pointer. The further it is from Rock, the harder the push. On a touch screen there is a REV button. |
| <kbd>Q</kbd> <kbd>E</kbd>, or drag with the right mouse button | Turn the view. Dragging up and down tilts it. |
| Mouse wheel, or <kbd>+</kbd> <kbd>−</kbd> | Zoom. |
| Two fingers | Pinch to zoom, twist to turn, drag up or down to tilt. |
| <kbd>C</kbd> | Put the view back. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Go, and carry on after a stop. |
| <kbd>P</kbd> / <kbd>Esc</kbd> | A cocoa break (pause). |
| <kbd>M</kbd> | Sound on or off. |

### With a controller

| | |
|---|---|
| Left stick or d-pad | Roll. |
| <kbd>A</kbd>, <kbd>X</kbd> or the right trigger | Rev. |
| Right stick | Turn the view and tilt it; press it to put the view back. |
| <kbd>LB</kbd> <kbd>RB</kbd> | Zoom. |
| <kbd>Start</kbd> | Pause. |
| In the menus | The stick or d-pad moves between the buttons, <kbd>A</kbd> presses one, <kbd>B</kbd> goes back (and out of the pause). Left and right on a slider move it. |

Any standard pad works; on a PlayStation pad, ✕ is A and ○ is B.

### Speed is everything

How hard Rock hits someone depends on how fast he was going, in tiles a
second. Everybody has a **toughness**, the speed it takes to smash them in one
go, and a **power**, how much it hurts to bounce off them.

| Speed | | What happens |
|---|---|---|
| 1.7 times what it takes (13 at the least) | **Flattened** | Gone, with double the hype. |
| At least their toughness | **Smash** | Gone, and it costs Rock nothing. |
| Over half their toughness | **Bonk** | You both bounce. It costs Rock some of their power, less the closer you were to a smash. |
| Under that | **Tap** | It hurts, all of their power, and they don't move. |

The furniture is fair game too: market stalls, benches, presents, candy canes,
nutcrackers, inflatables, gingerbread houses and the smaller trees all go over if
Rock comes at them fast enough (the bigger, the faster), for a little hype.
Someone who isn't smashed is still worn down, and a doorman you can't hit hard
enough can be hit twice. The three bosses take a good deal more than that.

### Staying in one piece

- **Integrity** starts at 100. Knocks, live light strings, things dropped on the beat, the floor going up, falls take it away; **gaffer tape** puts 25 back.
- At nothing, Rock shatters, unless he picked up a **lighter**: hold it up for an **encore**, and Rock gets back up on half.
- **Hype** is the score. Guitar **picks** are worth a little, a **present** full of them more; smashing people is worth more than that, and smashing them one after another builds a combo (up to ×5) that multiplies each one.

### Stars

Each stop gives up to three:

1. **Make the show**: get to the stage door.
2. **Crowd-pleaser**: smash three in four of the people in the way.
3. **Souvenir hunter**: find all three **snow globes**.

Your stars, best hype and best time for each stop are kept in the browser's
local storage (`rocknroller5.v1`), and each door of the advent calendar opens
when you finish the night before. The game plays the same with storage blocked.

![The advent calendar](docs/screenshots/calendar.jpg)

### What is in the way

- **Guest list only**: a barrier across the way on. Find the **backstage pass** somewhere on the same stop to lift it.
- **Breakaways**: hoardings, curtains, panes of glass and of stained glass, partitions, shutters, a wall of ice blocks, a fall of stone. Run at one fast enough and it gives way. Behind them are usually snow globes.
- **Drops**, coming down on the beat: presents off the loft, giant baubles off the gutters, snowballs off the mountain, anvils in the workshop, the cathedral's bells, the parcels in the baggage car. Wait for the moment they go up.
- **The floor goes up** on the beat: snow cannons, fake-snow machines, welders' sparks, chimney smoke, steam off the pipes and the engine, fireworks.
- **Live wires** zap whatever rolls onto them: light strings down in the slush, the overhead wires on the train's roof.
- **Rides**: sleighs, a hay wagon, a flatcar, a gondola over the gorge, skiffs, a parade float and the train's own car over the viaduct. Get on while they wait.
- **Ice**: on the frozen lake, in the ice cave, on the river walk and the platform, Rock can hardly push and hardly stop.
- **Belts** carry him: the parcel belts in the sorting office, the crowd surging at the parade. **Bumpers** (candy canes, gingerbread men, penguins, snowmen, lanterns) throw him back.

## The tour

Twelve nights, each laid out its own way, lit its own way, and played to its
own carol.

| | Night | The way through |
|---|---|---|
| 1 | **The Christmas Market**, December 13 | Off the tour bus, down a lane of stalls, into the square with the town's tree lit in the middle of it, down into the arcade where the presents come down from the loft on the beat, through the park, and on to the beer hall. Teaches the lot. Deck the Halls, at a gallop. |
| 2 | **The Department Store**, December 14 | The last Saturday before Christmas. In through the revolving doors, across the ground floor under the fake-snow machines, up to the Winter Wonderland (the tour's one mirror ball), down the toy aisle under the falling baubles, the food hall, the loading dock, and Santa's Grotto. Jingle Bells, swung. |
| 3 | **The Frozen Lake**, December 15 | Off the lookout and down the mountain: the ridge, the slope and its snow cannons, the gully, the hut, the gondola over the gorge, the ice cave between its walls of ice blocks, the glacier, the toboggan run, and the shore, where **the Abominable Snowman**, up from under the ice for the carols, lunges at whatever comes down the mountain. Silent Night, as a power ballad. |
| 4 | **The Toy Workshop**, December 16 | The North Pole, nine days to go. The wrapping room, the stables and a sleigh across the ice, the factory floor's stamping presses, the paint shop, the testing hall's welders, the light-testing pit. We Wish You a Merry Christmas, in three and very loud. |
| 5 | **The Sorting Office**, December 17 | The last posting day. Off the roof of the loading bay, through the yard of vans, the sorting hall's belts and the sacks off the gantries, along the pigeonhole aisle on a belt, down the parcel chute into the boiler room's steam, across the loading pit on a mail trolley, and into the canteen. The First Noel, at a gallop. |
| 6 | **The Rooftops**, December 18 | The streets are solid with shoppers, so Rock goes over the top: the belfry, the roofs and the chimneys, a sleigh over the power lines, the gutter, the hotel's roof terrace, the attic, and the ballroom. Good King Wenceslas, a march. |
| 7 | **The Carol Concert**, December 19 | Down the cathedral's bell tower, across the close under the snow cannons, along the frozen river walk under the bells, into the town hall's Christmas dance, a skiff across the river to the island. Angels We Have Heard on High, the Gloria on twin guitars. |
| 8 | **Candy Cane Lane**, December 20 | The street where every house goes all out. The sledding hill, the cul-de-sac under the falling baubles, the hayride over the pond, the Hendersons' yard and its fireworks (and the neighbor in his bathrobe), the icy driveways, the garage party, the block party. Joy to the World, at full volume. |
| 9 | **The Krampus Run**, December 21 | The longest night, in a mountain town that keeps the old ways. The main street's fire barrels, the inn, the churchyard, the bells under the church, a skiff over the river, and the town square, where **Krampus** himself stamps and the cobbles throw Rock back. God Rest Ye Merry Gentlemen, in E minor, as heavy as it goes. |
| 10 | **The Christmas Parade**, December 22 | Down the hill under the live light strings, the marching band's hall, the parade route with the crowd surging to the edge, the floats' fireworks, the shed where the floats are built, a float over the gap, and the bandstand. O Come, All Ye Faithful, with the brass. |
| 11 | **The Night Train**, December 23 | The last train home. The footbridge, the icy platform and the engine's steam, the coaches, the dining car, the baggage car, up onto the roof under the live overhead wires, a car of its own across the viaduct, and the station at home. O Come, O Come, Emmanuel, the double kick running like the wheels. |
| 12 | **The Big Tree**, December 24 | Christmas Eve. Up out of the subway, along the queue for the tree, the hall on the square, down the stands, across the crowd on the sleigh, and onto the stage under the Big Tree, where **the Nutcracker**, off the mantelpiece and the size of a house, marches on the beat. O Christmas Tree, the finale. |

| | |
|---|---|
| ![The Christmas Market](docs/screenshots/1-market.jpg) | ![The ice cave on the Frozen Lake](docs/screenshots/3-lake-icecave.jpg) |
| ![The Sorting Office](docs/screenshots/5-sorting.jpg) | ![The Carol Concert](docs/screenshots/7-concert.jpg) |
| ![The Night Train](docs/screenshots/11-train.jpg) | ![The Big Tree](docs/screenshots/12-bigtree.jpg) |

## The tree

The Christmas tree (`src/scenery/tree.js`) is built in code: a trunk and
whorls of branches, each a fan of needle sprays cut from a painted atlas of
sprigs (some with snow along the twigs), baubles in gloss and glitter, strings
of lights that twinkle on the beat with a halo round every bulb, tinsel, a
gold star on top and the presents underneath. It goes from a little one on a
lookout to the 7.6-meter Big Tree at the end of the tour.

## The light and the weather

Each stop is graded in its own light (`look.grade`): the warm glow of the
market and the parade, Christmas Eve's blue, the frost on the lake, red
torchlight for the Krampus run. Its sky is painted behind it, and the snow
falls on nearly all of it: six-armed crystals (`src/snow.js`), each turning
slowly and fluttering as it drifts down round Rock.

The rig (the engine's `scenery/lightshow.rocknroller-iii`) keeps the beat of
the music: pars, spots, strobes, lasers, neon signs, chandeliers, festoons and
street lamps. Strobes and lightning never flash more than three times in any
second, and **Settings → Flashing lights** turns them, and the flashbulbs,
down to a glow.

## The music

Played live in Web Audio (`src/music/band.js`), with no audio files: carols,
centuries old, arranged the way a rock orchestra plays them on Christmas Eve.
A piano picks out the carol alone; then the drums come in under a wall of
chugging guitars, the strings saw away at it, a choir swells behind, sleigh
bells shake on every eighth, and a pair of lead guitars scream the tune in
harmony. The title is the Ukrainian bell carol in three. The beat clock drives
the hazards and the lights.

## The cast

Sculpted in code (the engine's `characters/`, listed in `src/models/cast/`)
and baked in background workers while the page loads: last-minute shoppers,
tourists, influencers, superfans in light-up sweaters, paparazzi, mall security
and doormen, mall Santas, elves, snowmen, kids on sugar highs, toddlers,
mothers with strollers, grandmothers, angry neighbors, mail carriers, a turkey
that knows what the date is, skaters, skiers, snowboarders, a St Bernard,
wind-up robots, Krampus's little helpers, winter wolves, crows, camera drones
and a beat cop. And three bosses, each fought differently: **the Abominable
Snowman**, who lunges and then has to get his breath back; **Krampus**, chains
and bells and a birch switch, who stamps so the floor throws Rock back; and
**the Nutcracker**, who marches only on the beat. Krampus and the Nutcracker
are this game's own (`src/models/cast/krampus.js`, `nutcracker.js`).

The Christmas furniture is built from plain shapes in
`src/scenery/christmas.js`: presents, chimneys, a fireplace with stockings,
workbenches, candy canes, nutcrackers, a sleigh, gingerbread houses and
inflatables; the sleigh ride with its reindeer; presents and baubles that drop;
candy canes, gingerbread men and penguins to bounce off. The ice blocks are the
engine's (`scenery/ice`), stacked (`src/scenery/iceblocks.js`).

Rock is in red granite this time. The page itself is a stack of Christmas cards
and gift tags: an advent calendar for the stops, a tag for the stop you're on.

## On the engine

The game runs on the
[Madness Engine](https://github.com/h1ddenpr0cess20/madness-engine), which
`npm install` fetches from GitHub. The renderer (WebGPU, or WebGL 2), the
physics, the controls, the arcade camera, the stage, the film, the sound, the
flying bits, the save slot and the sculpting kit are the engine's, and so are
Rock (`heroes/rock-granite`), the rig, the venue builder and digger, the
textures and most of the cast and props. What is here is the game: the stops,
the rules, the Christmas scenery, the tree, the snow, the carols, the HUD,
and the game's own sounds and bits on the engine's. The game also lays every
floor tile square (`src/scenery.js`), so the planks, setts and drifts run on
from one tile to the next.

## Develop

```sh
npm run dev       # the game, with hot reload
npm run build     # a static build in dist/
npm test          # node's test runner
npm run lint
```

The tests cover the rules (smashing, hype, integrity, the encore, stars,
storage), the light rig and the strobe limit, the music (every carol whole bars
and playable), the physics and camera, and every stop: each one has to be
finished start to finish, with all three snow globes, by an autopilot
(`test/helpers/autopilot.js`) that plans a route, waits out the drops and the
floor going up, takes a run-up at the breakaways, fetches the backstage passes
and duels the bosses. Every pickup has to be somewhere Rock can reach and out
of the hazards; every sign has to hang on a wall the width of it; every prop
has to be built, fit its footprint and face open floor; everyone in the way has
to be sculpted.

Other things in the box:

```sh
node scripts/map.js 4            # a stop as text (they count from 1); --overlaps shows two pieces dug over each other
node scripts/drive.js 4          # put the autopilot through a stop and say how it went
node scripts/bake.js             # bake every model and say what came out
```

`models.html` is a turntable for the cast (`?m=yeti,krampus,nutcracker`, and
`&clip=attack&time=0&t=0.4` for a still of a moment in a clip), `props.html`
one for the props (`?p=xmastree`), and in the browser console
`rocknroller.debug.venue(i)` jumps to a stop and `teleport(x, z)` puts Rock
somewhere on it.

## Credits

Rock is [Rock](https://github.com/h1ddenpr0cess20/rock)'s boulder. The engine
is the [Madness Engine](https://github.com/h1ddenpr0cess20/madness-engine),
which grew out of [Rock 'n' Roller](https://github.com/h1ddenpr0cess20/rocknroller)'s
and [dungeon-roller](https://github.com/h1ddenpr0cess20/dungeon-roller), by way
of [Rock 'n' Roller II](https://github.com/h1ddenpr0cess20/rocknroller-ii). The
ice blocks come from [Blubber](https://github.com/h1ddenpr0cess20/blubber).
The carols are traditional; the arrangements are this game's. Type is Alfa
Slab One, Anton and Barlow Condensed, from [Fontsource](https://fontsource.org).
See also [other games](docs/other-games.md).
