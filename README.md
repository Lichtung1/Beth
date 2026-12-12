# BETH

A walk through four places in a PlayStation-1 look (low-res render, hard pixels, dithered 15-bit colour):
a chapel in the snow, a long way down, a shrine of dead screens, and a hall with her at the far end.
Made for a phone held upright; works on a desktop too.

## The idea (as pitched to the band)
You sold those icon candles and wanted brutalist architecture. So: an empty brutalist church in the snow that you
are more or less forced into (the last scene of Blade Runner 2049), and under it, slowly, the computer cyber-icon the
whole place is built round.

It is a "game" you play in your phone browser: first person, PS1-looking. You start outside in the snow, go into
the chapel, punch a code into a terminal on the altar and the floor opens. Then you just keep going down: past
screens that die behind you, into a shrine full of cables and candles, and finally a huge hall where she is waiting
at the far end. Beth. Never named or explained, just the thing the church is built round.

A menu you can pull up at any time has the band info, releases and links: the things you actually want people to
see. At the end there is secret content (the B-SIDE).

Hackers + brutalist architecture + sacrilege. Dark blue, silver and grey; green only for the screens and for her.
Very little puzzle, mostly atmosphere. The feel to aim at is Half-Life 2: the place reacts to you being in it.

## Editing in Blender
The whole fixed world is in `blender/world.blend`. See **`BLENDER.md`**.

## Run it
Double-click `index.html`. Everything is bundled and works offline. To put it online, upload the folder as it is.

- **Stick** (bottom corner): hold it and push up/down to walk, left/right to turn. It centres under your thumb
  wherever you put it down in that corner. Keys: W A S D or the arrows.
- **Drag** anywhere else to look round. **Tap** things.
- **MENU** (the other bottom corner):
  - BAND: about, the record, shows, releases, contact, links
  - ROOMS: go back to any room you have reached, or go round a checkpoint
  - OPTIONS: sound, the CRT overlay (scanlines and grain) on or off, stick on the left or right,
    picture AUTO / SHARP / FAST, outside SNOW / FOG (fog = nothing falling, thicker air, bare grey ground), her HOLOGRAM / STONE / WIREFRAME, dither pattern (FINE / COARSE / NOISE / FAT), dither amount (OFF to x4),
    colour depth (3 to 6 bit, or FULL). The defaults in `js/ps1.js` are `PS1.dither`, `ditherType`, `colorBits`.
- Progress and options are remembered in the browser. `index.html?reset` forgets progress; `?open` unlocks every room.

## The four places
1. **CHAPEL.** Snow, a concrete church on a podium. Inside, the hymn board rattles round to two numbers as you
   come through the door. Key them into the terminal on the altar and the floor behind it opens onto a stair.
2. **THE DESCENT.** The stair lets you out high in a huge void, facing a ten-metre screen that speaks in her lines;
   dead monitors hang all through the dark. The lights go out behind you as you go down. No puzzle.
3. **RELIQUARY.** Bring the mains needle to the red mark and pull the lever. The screens wake, the candles catch
   one by one, the shutter rises.
4. **HALL.** Walk to her. The static builds, cuts, she wakes; the red opens; the cable head over her breaks loose and smashes her (a glowing green wireframe Virgin) into shards of light. Walk into the red: the B-SIDE.

## Things that happen because you are there (v17)
- Outside: each pair of lamps comes on as you reach it and goes out behind you. Power lines as thick as a man
  come out of the fog, over your head, into the church roof.
- Chapel (empty again, as it was): a third of the way down the nave the door slams shut behind you: the daylight
  goes, dust comes off the loft. It opens again when the floor does. The terminal is dark until you are half way down.
- The stair: a third of the way down, a tremor: the tunnel shakes, dust out of the ceiling, every light stutters.
- The descent: over the foot of each side flight a live monitor hangs where you are about to walk; its cable parts
  and it breaks on the landing in front of you. On the floor, each row of cabinets loses its lamps as you pass.
- Reliquary: a groan and a stutter of the well light as you reach the crossing. Candles and RAM sticks all over
  the shrine; the candles catch in three clusters when the power holds.
- Hall: the room shudders as you step in; a block comes down into the water a little way in; dust and pieces a
  third of the way; a slab the length of a car beside the way when she wakes; when you come near after the red opens the
  cables over her part one by one and the drum they hold comes down on her (v25). Candles round her plinth light when she wakes and go under with it.
- The lens changes from place to place (long in the porch and on the stair, wide in the nave and the void, drawing
  in on her at the end).
- Concrete: finer texture, and every slab its own grey. (The stain stickers and stencils of v16 are switched off:
  no room asks for them. The code is still in `world.js` as `K.grimy` / `K.decal` if wanted again.)

## Outside and the way in (v19)
- THE CITY (church.js), after the reference photographs: clusters of plain shafts with black slits and a leaning
  foot; cores with long boxes cantilevered off them, a black strip of window on each, ramps between; gates; masses
  that widen as they rise; and two viaducts on flared piers crossing overhead, one right over the church steps.
  Every 50 seconds or so a few lights go slowly along the upper one.
- The power lines are separate strands in a true sag with spreaders and insulators; each span swings in the wind.
- The church front: the door sits in stepped reveals, battered buttresses lean on the wall, black slits run up the
  face, a closed box hangs off the tower. Inside the door, under the organ loft, a narthex: fins, a slot of light in
  the soffit either side, a block basin in each side bay.
- The view outside is scripted by where you stand: level for the first steps, up to the cross, level again before
  the stair and through the door.
- Descent: stand under the big screen on landing A and it cuts to CAM 02: the landing from behind, with you in it.
- Hall: a loose trunk tied back near her breaks free when she wakes and swings through the water until it hangs.
- Hall (v23): when the red opens a second trunk comes down at you over the left row of screens and knocks the last one into the water.

## Props (the models)
Only two are used: the candle and the RAM stick. `tools/build_props.py <folder of .glb>` then
`tools/embed_assets.py` rebuilds them; the list at the top of `build_props.py` is where you add one.
`index.html?props` lays them out in the snow by the start. **Credits are required**: see `CREDITS.md`.

## Changing the words and links
Everything written is in **`js/content.js`**, with a comment on each block: the band text (`about`), `shows`,
`releases`, `links`, `release`, the chapter titles, her lines, the hymn code (`code`), the big screen's lines (`crt`),
and the B-SIDE (`secret`). Most of it is still placeholder text. A block left empty disappears from the menu.
For her film, put a video in a `media` folder and set `video: "media/beth.mp4"` (plays only when hosted).

## Files
| | |
|---|---|
| `index.html`, `css/hud.css`, `css/fonts.css` | the page, everything drawn over the 3D view (stick, menu, titles, CRT overlay) |
| `js/content.js` | all words and links |
| `js/main.js` | engine, walking, camera, stick and keys, menu, options, screen effects |
| `js/world.js` | the building kit shared by the rooms (boxes, walkable ground, lights, look points) |
| `js/rooms/church.js`, `stairwell.js`, `reliquary.js`, `hall.js` | one file per place |
| `js/ps1.js` | the PS1 look. `PS1.lines` is the render height |
| `js/textures.js`, `pixel.js`, `panelkit.js`, `water.js`, `audio.js`, `kit.js` | drawn textures, pixel text, panels, water, synthesised sound, model loader |
| `js/assets.js` | models and textures packed as text (made by `tools/embed_assets.py` from `models/`) |
| `NOTES.md` | working notes: current state, one file |

## If it runs slowly on a phone
OPTIONS > Picture > FAST. On AUTO the site already lowers the render height by itself (300 > 240 > 200 lines)
when the first seconds run under about 23 frames a second. Turning the CRT overlay off also saves a little.

## Not done / known
- Not yet tried on a real phone; sound has only been checked for errors, not listened to. v16 was checked in a
  headless browser at phone size (stills and scripted walks), not played by hand.
- Placeholder text throughout `content.js`.
