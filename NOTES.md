# BETH working notes (v22). Paste this file into a new chat and attach the zip.

Money is tight: short replies, read only the files a task names, test at 390 x 844 (phone portrait) first.

## What it is
First-person walk for a band's record, phone browser, PS1 look (Babylon.js, no build step; open index.html).
Snow outside -> CHAPEL (code 1995 on the altar terminal) -> altar stair -> THE DESCENT -> RELIQUARY (mains switches,
then walk through the big CRT) -> HALL (walk to her, she wakes, the red opens, walk into it) -> "B." -> B-SIDE sheet
-> back outside in the snow, door shut (the loop).

## Rules
- Palette: dark blue, silver, grey. Green = only what you walk toward (reliquary door, then her and her hall).
  Other screens are cold silver. One warm thing per room at most (candles, amber lamps). Red only for the ending.
- Scale: few things, very big (Beksinski-size brutalism). Atmosphere and checkpoints, not puzzles.
- All text in `js/content.js`. STILL PLACEHOLDER (only the band can supply): chapter small lines, `lines.near`,
  `lines.opened`, `about`, shows, releases, links, secret link.

## Files
- `js/main.js` loop, walking, auto-look, HUD, menu, signal/static, ending cut (`openSecret`, `cutStep`, `closeSecret`).
  `ROOMS[i]` = fog, sky, pace.
- `js/world.js` the kit `K` rooms build with: `K.slab/box/put/part` (parts are merged, transforms baked),
  `K.W` walk shapes, `K.hole`, `K.blocker`, `K.look` (auto-look points), `K.glow/mat/halo`, `K.fx` (noise, red, kick,
  hush, warp, pace, shift), `K.tween`, `K.sfx`, `K.secret`, `K.loop`.
- `js/rooms/church.js` (room 0), `stairwell.js` (1), `reliquary.js` (2), `hall.js` (3).
- `js/audio.js` all sound is synthesized (`SOUND.sfx(name)`); no recorded audio yet.
- `js/panelkit.js` panel drawing (`PANEL.*`); `js/ps1.js` low-res render (`PS1.lines` 300; AUTO steps down to 240/200).
- `js/assets.js` is the embedded models + textures; `models/ textures/ blender/ tools/` are only its sources.
- Debug: `?skip=1&reset=1&room=N` start in room N, `?open` everything solved, `?hd` no PS1 filter. `window.__site`.

## Gotchas
- Babylon allows 4 lights per mesh; each room's `lights(merged)` lists exactly which meshes get which.
- `K.glow(name, c)` keeps `c` as the colour object: never `.set()` on a glow made from a shared constant.
- Altar stair numbers (`OZ1, NS, RUN, RISE`, `K.stair`) place the descent's landing A: do not change.
- Hall blades and screens repeat every 13 m (`BAY`); the tape-skip relies on it.
- Auto-look is pitch only; it never turns you.

## Rooms as they stand
- **Outside**: snow, pale fog, forecourt 1.8 m low, ten steps, church front with lit inverted cross, bell tower,
  far city of slabs (`far` part). NOT YET: giant megastructures in the fog with power lines into the church roof.
- **Chapel**: nave x +-8, z 10..45, 17 m. Inverted cross cut in the end wall, benches, altar + terminal kiosk
  (its face is the panel drawing), split-flap hymn board, snow drift through the door.
  v15: ORGAN on a loft over the door (block "THE ORGAN"): conduit pipes (part `organ`), cables down the entry wall.
  Right code -> `sound()`: `sfx("organ")` (low C, ~7 s), dust, mouths light, 1.5 s later the floor leaves slide.
- **Descent**: void with block, landings A and B, big screen showing the nave camera (`drawBig`), 28 hung silver
  monitors that die rank by rank, cabinets with amber lamps. NOT YET: waffle ceiling, concrete parapets on the
  landings, conduit ranks running down the walls, hymnal, chair facing the screen, snow on the first steps.
- **Reliquary**: piers, coffers, shrine with big CRT + 6 small screens, cable bundles, candles, mains cabinet
  (answers 2+4, 1+3+4, 2+3+5). v15: unpowered small screens show the nave camera (`drawMini`).
- **Hall**: z 46..170, 44 m high, walls step inward, nine blade pairs, water, avenue of CRTs at x +-1.9, she stands at
  z 150 (`BZ`), wakes at 36 m, red opens at 17 m, she lifts 4.6 m and you walk under her.
  v15 (block "THE GREAT CABLES"): `trunk(ctrl, r, spread, every, n)` = bundle of 6-sided tubes + collars;
  inner and outer pairs swag down the room into a concrete yoke over her (`YY`, `YR`), a central trunk to the
  ceiling, two saddle loops behind her, two leaning slabs either side of the red, an empty plinth by the door
  (`EX, EZ`) with cut cables above. Her own cables are thicker and rise through the yoke.
- **Loop** (church.js block "THE LOOP", main.js `closeSecret`): closing the B-SIDE sheet puts you at the chapel spawn,
  `K.loop()` shuts two steel door leaves, shows your footprints in, plays `organFar`; within ~6 m the door grinds open.

## v16 (what was added; details in the comment at the top of `js/world.js`)
- `K.grimy(part, amount)` automatic stains per part; `K.decal / K.decalFloor / K.mark` by hand. Sheet = `TEX.grime()`,
  multiplied onto the wall (`m._dwMul`, fades to white in fog: ps1.js). No mip levels on purpose.
- `TEX.fine` (finer concrete) now in textures.js; every `gridBox` gets its own tone.
- Props: `K.prop(room, name, x, y, z, {ry, s, rx, rz, tint})`, `K.propLight(room, {amb, sun, pts})`, `K.propGroup`,
  `K.propMesh` (movable / tappable), `K.flames(points)`. One mesh per room, unlit, light painted into vertex colours.
- `K.lens({when, f})` + `K.fx.lens`; `K.once`, `K.fallIn`, `K.spark`, `K.dustFall`, `K.fx.shake`. New sounds: relay,
  crash, splash, snap.
- A PHONE HELD UPRIGHT SEES ONLY ABOUT 16 DEGREES EITHER SIDE. Anything meant to be seen must be near the axis you
  walk (the hall slab is at x -3.1 for this reason). Auto-look never turns you.
- Camera fix: slope is measured over the last metre walked (was per frame: kicked the view up on treads at low
  frame rates); the glance up at the inner cross at the door is removed.
- assets.js no longer carries the unused Blender concrete bakes (`USED` in embed_assets.py).
- Licences: only CC-BY models are packed (CREDITS.md). The source .glb files are not in the zip.

## v17
- Taken out again at the band's word: all stains and stencils (no room calls `K.grimy` / `K.mark`), the ivy, every model
  but `candle` and `ram`, everything added to the chapel (props, nave lamps). The chapel is as v15 plus the door slam.
- New events: chapel door shuts behind you (`shutStep`, church.js), stair tremor (`K.once("tremor")`), stack lamps
  die row by row (stairwell.js), reliquary groan (`r_groan`), hall `h_in` and `h_block`.
- What they liked: candles, RAM everywhere in the reliquary, falling things, big wires, HL2-style scripted moments.
  What they did not: stickers on walls, found-object clutter.

## v18
- City ring outside (`lite()` = plain 12-triangle boxes; never use K.box for far things, it cuts faces every 3 m).
- Wires: `span(a, b, sag, r, strands)` own mesh per span, swung about its end-to-end axis in `windStep`. Hall cables are still static.
- `K.look({ when, p })`: a look that returns the pitch itself; the outdoor one must stay the only look that matches outside.
- OPTIONS: dither pattern / amount / colour depth (ps1.js `dwPs1.w` = amount + 10 x pattern). RAM stick is 0.42 m (build_props.py).

## v19
- City rebuilt from the band's reference photos (`lite`, `taper`, part `farWin` = black windows/slits; `moverStep` = lights on the viaduct).
- Church front + narthex features (search "THE FRONT, worked up" / "THE NARTHEX"); new holes in `fore` and `nave` for them.
- stairwell.js `drawYou` (CAM 02, `camYou`); hall.js `swingStep` (pendulum cable, `swOn` set in `play()`).
- Not done from the ideas list: recorded sound, changes on the second loop, monitors that turn to follow you.

## v20: Blender round trip (read BLENDER.md)
- `world.js` `fromBlender`: a part's shape is replaced by the same-named object in `models/w_*.glb` (loaded by kit.js as
  `kit.w_*`). It cuts triangles to 5 m, box-projects UVs, fixes winding (signed volume vs the code-built part) and normals.
- So static geometry edits in `js/rooms/*.js` (K.box/K.slab/K.put into parts) are INVISIBLE while the w_ files exist.
  To change fixed shapes from code: edit, `node tools/export_world.js`, `blender/build_blend.py` (loses Blender edits), export, embed.
- assets.js is now about 6 MB (was 0.9). Serve gzipped. Not exported to Blender: anything not in a merged part.

## v21-22
- OPTIONS > Outside: SNOW / FOG (`cfg.weather`, `K.fx.snow`). Band's note: maybe fog not snow; snow kept as default for now.
- Band's note: Beth must stay obscure, no personification. User's call: the "she" lines and the figure stay; BETH stays on the title.
- City + church exterior detail now come from `blender/remodel_city.py` run inside world.blend. The city code in church.js
  (`THE CITY`) is overridden by it (only its `movers` lights and the pylon/cable coordinates still matter).

## Not tested
Real phone, sound by ear, breath strength, AUTO render step-down. v15 was only checked headless in stills.

## Ideas kept
Stems from the record rising as you descend; hymn board numbers = track numbers; her film ending on the empty nave
with someone in it (you); writing on the hall blades; cables in the descent all running one way.

## v23
- hall.js: the loose cable is now `pendulum(x, pivotY, z, length, startAngle, onLow)` (block "THE LOOSE ONE"); `.go()` cuts
  it, `.settle()` leaves it hanging (checkpoints). Adding another = one call + `.step` in `swingStep` + a `.go()` somewhere.
- New: `swing2`, over the left row of screens, goes 0.9 s after the red opens, swings at you at head height and knocks
  the last left screen off its plinth (`knock(c, live)`: spark, clank, tips into the water). Checked headless at 390 x 844.

## v24
- Pixel text (js/pixel.js): both pixel fonts are now drawn from bitmaps baked into the file, not by the browser
  (phones placed them half a pixel off: the line through HYMNAL). True sizes: Tiny5 8 px, Jacquarda 12 px; other
  sizes snap to a whole multiple (labels at 10 now draw at 8). Script under 11 px uses a 9 px bake (small screens).
- Panels (main.js `fitPanel`): whole device pixels per panel pixel, placed on a whole device pixel, no transform at rest.
- MAINS: one breaker handle (reliquary.js "THE BREAKER"): 3D in the room on the face, drawn in the close-up from the
  same angle `levA`. Stays down when the power holds, springs back if not. The old side lever is gone.
- Reliquary -> hall: steps through the doorway (`treads`, there was a pit); the air blends over z 41..55 (main.js).
- Hall: the empty plinth by the door, its candles, cut cable and sparks are gone (also deleted from world.blend and
  re-exported with export_world.py; bpy 5.3 can do this headless: `pip install bpy==5.3.1`).
- Hall: she CRUMBLES instead of rising (hall.js `frags`, `shatter`, `fragStep`; `liftK` is still the progress).
  Pieces are cut from whatever mesh she is at load, so a new figure in models/beth.glb needs no code change.

## v25
- Her figure is now the Virgin from `blender/Mary.stl` (the band's), put into `blender/kit.blend` as `beth` (9 m,
  feet on the origin, facing Front / -Y) and exported to `models/beth.glb`. kit.js now always turns `beth` 180 deg
  (it used to guess from a bowed head). To change her: edit `beth` in kit.blend, export it the same way, embed.
- She is drawn as a glowing green wireframe (`wireM`, zOffset) over a near-black body (`fill`). No CRT head; her
  film still runs on `screenC` for the avenue, the hidden `screen` plane is only where the view is drawn to.
- THE CABLE HEAD (hall.js): a drum (`bethCables`) 4.5 m over her on six sagging hangers from the yoke, nine leads
  looping down into her sides and back, three loose ends. Replaces the stiff birdcage of cables.
- The ending: `setLift` (liftK, as before) parts three hangers with sparks, then drops the drum; `fragStep` moves it;
  when it reaches her head `shatter(hit)` blows her shards out from the blow (they flare and dim, `brokenT`);
  the drum glances right and lies in the water off the way.

## v26
- Her figure: the band's Maria (mariastojicix.stl, 144k tris, arms open) in blender/kit.blend as TWO objects in the
  Beth collection: `beth` (10k tris, smooth: her body) and `beth_wire` (700 tris: the lines over her). 9 m tall,
  feet on the origin, facing Front (-Y). Both export into models/beth.glb. The Mary.stl / Vierge tries are gone.
- Look (hall.js): body `holoM` = green emissive x vertex colours baked at load by `rimColours` (bright where her
  surface turns away from you, dark where it faces you); `beth_wire` drawn as a wireframe over it, scaled a hair out.
  (A Babylon fresnel did not survive the PS1 path: hence the baked rim.) `setGlow(k)` sets both. Without `beth_wire`
  in the kit it falls back to the v25 look (wireframe of `beth` over a dark copy).
- Swinging cables: any TV whose position the cable's weight passes through is knocked off (pendulum step, `knock(c,
  live, dz)` tips it the way the cable is swinging). The first cable (when she wakes) takes out the two last TVs on
  the right; the second, the last on the left.
- Hall TVs (avenue, votives, fallen) are now clones of the kit CRT (crt_body + crt_glass), like the shrine's, scaled
  0.76. Edit the CRT collection in kit.blend and both rooms change. The descent's hanging monitors are still part
  `stacks` in world.blend (edit them there).

## v27
- OPTIONS > Her: HOLOGRAM (default) / STONE / WIREFRAME (`cfg.her`, `?her=holo|stone|wire`; main.js sets
  `world.fx.her`, hall.js `setLook` switches her and her shards). holo = additive, no fog, scanlines (`scanT` as a
  diffuse texture over baked rim colours, rolling up), flicker and sideways glitches, near side only. stone = lit
  K.mat with a green glow. wire = `beth_wire` front-face lines over an opaque body glowing at the edges.
- Her film (drawFilm) is a still, breathing inverted cross now, not the veiled head.
- Hall blades: the red when it opens is a 1 m strip on each blade's inner face and a 1.3 m band up its face toward
  the door (`finRed`, `finRedF`), so you see it head on as you walk.
- Church steps: the step ends and the forecourt blocks' faces that lay flush with the retaining walls were
  flickering (z-fighting). Deleted in world.blend (they are hidden anyway); code moved off by 3 to 5 cm.
- ROPES (world.js `K.rope`): Verlet cables drawn as tubes reshaped each frame; pins are a point, a function or null.
  Used for the drum's six hangers, nine leads into her, three loose ends (hall.js `herRopes`), and both swinging
  cables (`pendulum` is now a rope with a heavy clamp on a free end). Hangers let go of the yoke as they part, leads
  tear out of her when she breaks. The great cables down the hall (hallCab in world.blend) are still fixed shapes.
