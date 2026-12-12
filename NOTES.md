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

## v28
- LOADING SCREEN: js/loader.js loads every script (online: all fetched at once with a progress bar, then run in
  order; from disk: one script tag after another). main.js carries the same bar on: "building" (rooms), then
  "preparing" (`warmUp`: every material compiled for every kind of mesh it is on, plus world.warm pairs such as her
  three looks, so nothing compiles on first sight: that was a likely cause of the frame drops). Then "enter".
  index.html now loads only js/sizes.js and js/loader.js; the list of scripts is FILES in loader.js.
  js/sizes.js (script sizes for the bar) is written by tools/embed_assets.py: run it after changing files.
- MENU pointer: "<- BAND · RECORD · SHOWS" beside MENU, 5 s after you enter and again with each new place, for 16 s,
  until the menu has been opened once (localStorage beth.menuSeen). `?reset` does not clear it.
- `?fps`: a counter top left: frames a second, the place, render lines, z. For finding where a phone slows down.
- Hall: the cables (ropes) and swinging cables are only worked out within ~60 m of her or while moving.

## v29
- LIGHT SHAFTS (world.js `K.shaft`, `K.motes`): faked god rays, additive beams soft at the sides and fading toward
  the floor, breathing slowly as if cloud passes; dust drifts in them. Chapel: six through the left clerestory
  (church.js `naveShafts`, k 0.16); reliquary: one down the light well. Add more with one K.shaft call each.
- THE ONE IN THE BACK PEW (church.js `sitStep`): past z 31, facing the altar, someone sits down on the back bench by
  the left wall, unseen. Turn round: there. Look away and back: gone. Come within 7 m or stare 7 s: the picture
  stutters and they are gone. Once a visit; never once the floor is open. Sound `creak` the first time they are seen.
  Model: `sitter` in blender/kit.blend (collection Sitter, a stand-in made of boxes): sitting, seat at the origin,
  feet 0.55 m below, facing Front (-Y). Export it alone (at the origin) to models/sitter.glb, run embed_assets.py.

## v30: the descent
- Turned round on landing A the view now tips down the side flight you face, to landing B (two K.look, stairwell.js).
- THE MIST (the egg chamber in Alien): three drifting sheets of cold blue haze over the floor at 1.45 / 2.0 / 2.55 m
  (`mists`, `mistStep`; strengths 0.3 / 0.26 / 0.2). From the stair you look down onto it, the stacks standing out of it.
- THE SCREEN keeps the reveal; the picture (drawBig) is now dark snow with phosphor persistence, the mark surfacing
  out of the snow every 16 s, one of SITE.crt's lines one time in three, small; tear, scan lines, dark corners. Its
  light is thrown out over the void (`screenShaft`, K.shaft) with dust, and dies with the screen. CAM 02 unchanged.
- THE CONGREGATION: the 28 hung monitors are now the kit CRT (instances of crt_body + crt_glass), each on a cable,
  askew, turning and swaying slowly (`hung`); about a third alive (one picture per band, drawBand), the rest dead
  glass. The old box monitors were deleted from `stacks` in world.blend. The two that fall are the kit CRT too.
- THE STACKS: a strip of tiny cold status lights on each face (`strips`, `rackStep`), blinking, out with their row.
- main.js warmUp now handles instanced meshes and can never keep the door shut (it was failing on them).

## v31: fixes from playing on a desktop
- BLACK SKY (since v28): the loading-screen warm-up compiled materials ahead with material.forceCompilation, which
  upset the PS1 sky (ps1.js) and drew the whole sky black (on a phone mostly hidden behind the buildings). The warm-up
  now draws real frames from each place's start, four ways, behind the bar (main.js warmUp). Don't go back to
  forceCompilation. `?nowarm` skips the warm-up (for testing).
- Sliding textures on the far city: its faces are huge and never cut up, so the PS1 texture warp swam on them. The city
  has its own material `farC` with `_dwNoWarp` (ps1.js: no warp on that material). The church keeps the warp.
- The black cylinder in front of the chapel door was the clamp of a hall cable, sitting at the world origin until you
  came near it in the hall. Placed at once now (pendulum: p.step(0, 0)).
- Chapel: the long lens in the porch and the wide one in the nave are gone (read as a glitch).
- Stair words: each light that dies says only its new word; the last one says the whole line once.
- The back pew: when they go (too close, or stared at), the nave's light shafts cut out for a beat with the glitch.
- Her end: when the drum lets go, the view is pulled round to her for 3.6 s (world.fx.look = { p, t }, main.js
  st.force: the heading goes with it, so you are still looking at her when it lets go).

## v32
- The red opens sooner: 4 s after she wakes (vidT > 4), while the blades are still ahead of you; they light pair by
  pair from her end toward you, 0.55 s apart (redStep).
- THE THRESHOLD (hall.js, block "THE THRESHOLD"): once she has shattered, a curtain of crawling red threads across the
  way at FIELDZ (BZ + 6), brighter as you come up to it (`field`, `fieldStep`). Step through it: `zap`: you are carried
  on (K.fx.shift, faster every moment, to 70 m/s), the hall stretching (warp), shaking, static rising; at the red a
  full burst of static, a crash, and K.secret (the "B." cut, then the B-SIDE). Walking into the red without the curtain
  (if she has not shattered yet) still opens the B-SIDE as before.

## v33: the story, and the hall coming down
- THE STORY (for whoever writes the words): you are the last worshipper. She is choosing to go, and she wants someone
  with her when she does: "stay until the lights go out" (the stair) is the whole of it. The church was built so that
  this could happen. Never explained in the game; every line points at it.
- Her lines now (content.js, all still the band's to change): descent screen `crt` "are you still there" / "come down"
  / "it's almost dark"; her film `videoLines` "stay with me" / "it's almost dark" / "don't look away"; `lines.near`
  (she wakes) "stay with me"; `lines.opened` (the red) "come with me"; NEW `lines.last` (the weight lets go, the view
  is pulled to her) "don't look away"; tapping her "not yet" / "closer" / "stay" / "please". "I kept the tape" is gone.
- THE COLLAPSE (hall.js `collapseStep`, `fallBlock`, `falls`): from her breaking until you are taken into the red,
  blocks come out of the dark into the water ahead of you, worse every second; rumbles, dust, the overhead light and
  the blades' red stutter. While you are carried it is everywhere at once.

## v34
- Descent, the altar stair: the view held on THE SCREEN right down to landing A (from about step 136 it tipped you UP
  into it), so the way on was never seen. Now it lets go at step 124 (`LET_GO`, stairwell.js), about level with the
  screen, and a second look tips you down to landing A (aimed 1 m over it, 3.5 m in), easing level as you arrive:
  the screen stays in the top of the frame, the landing and both side flights below it.

## v35
- Descent: the view lets go of THE SCREEN at step 132 (was 124). The cross no longer runs on its own 16 s clock while
  you come down: as you come out of the ceiling (steps 108-118) its clock is set (`markOff`) so it surfaces ~0.3 s
  later and holds about 7 s, the whole way down to the hand-off. Once each way down.
- Altar-stair tunnel (church.js `stairLights`): each light goes out at 9 m (was 5.6) and falters from 17 m (was 15),
  so it is out, and its word showing, well before you are under it.
- Hall, the second cable (`swing2`): lets go 1.5 s into her film (was 0.9 s after the red, ~3.4 s later).
- Hall, the smack (`knock`, live): the glass flashes white, sparks in a burst and a trail, crash + clank + snap +
  static, shake 0.75, and the set is thrown ~1.6 m out and ~3.4 m along, turning over, into the water (big splash).
- Hall, THE RUMBLE (`setLift`): the drum now goes at liftK 0.45 over 5.5 s (~2.5 s, was ~0.9 s); hangers part at
  0.06 / 0.2 / 0.34. Until it goes the whole hall shakes harder and harder (0.18 -> 0.68), low roars every 0.55 ->
  0.25 s, dust off the ceiling, pieces and blocks coming down round you.
- Hall, the collapse: about twice as much coming down (blocks every ~0.5 s, a piece each side), rumbles more often;
  pools are bigger (blocks 12 mobile / 16, pieces 14 / 20).
- Hall, the red blades: start 0.1 s after the red opens, 0.22 s apart, 0.35 s fade, full brightness (was 0.6 s, 0.55
  s, 0.5 s, 0.9): all lit in about 2.2 s instead of 5.5.
- Her default look is WIREFRAME (main.js cfg, world.js K.fx). A look already picked in OPTIONS is kept.

## v36
- THE MAKER (content.js `maker`): George Dyck, georgedyck.com, @void.raster. Shown at the foot of the BAND menu
  (`#maker`, links to the site and Instagram) and in CREDITS.md.
- EASTER EGG (stairwell.js `makerPlate`, `drawMaker`): the little plate under the big screen, seen from landing A
  looking up. Tap it: the screen shows VOID RASTER / georgedyck.com / "tap again" for 7 s and `maker.line` is said.
  Tap again while it shows: the menu opens at the credit, lit for a moment (main.js `openCredit`, res.credit).
- DEBUG (main.js `dbg`, OPTIONS > Debug, or `?debug`; remembered): FPS, average and worst frame, hitches over 50 ms
  in the last 10 s, this frame's work split into logic / world / pick / render, gpu/wait (the gap the GPU takes),
  draw calls, meshes, triangles, picture size, where you are, JS heap (Chrome); a graph of the last 120 frames; the
  last 8 hitches with where you were and the slowest part; when AUTO drops the picture size it is logged. Buttons:
  PS1 / CRT / DUST (switch each off to see what it costs), RES (cycle 300/240/200 lines), COPY (report to the
  clipboard, also in the console), CLOSE. `?fps` still gives the old one-line counter.

## v37
- THE WAY DOWN (stairwell.js, one K.look with `p`, replaces v34-36's screen look and landing look): in the tunnel the
  view hangs low on the treads (0.55 rad); from step 100 to 124 it lifts slowly onto THE SCREEN and holds on it all
  the way to landing A (up to 0.42 as you come under it). Going back up it is level. K.look `p` now gets your heading
  (world.js lookPitch passes `a`).
- LANDING A: level. Turned toward a side flight, it tips down from 3 m short of the top (to 0.5 at the edge); on the
  flight the look to landing B takes over.
- HER END: the forced look follows the drum down onto her, then settles on where she stood (K.fx.look `follow`, main.js
  st.force; 4.2 s). THE RING (hall.js `herRing`, `ringStep`): 2.2 s after she breaks, a ring of her green light on
  the water where she stood, breathing, with a faint column. Step in: `lines.ring` ("you stayed", content.js) and
  you are taken, as through the curtain (which still works).
- THE START: once loaded, the menu is open on BAND over the title with ENTER / enter without sound (#start; bottom on
  a phone, the right side on a wide screen). Picking a room goes in too. CLOSE leaves the title's own buttons. `?skip`
  still goes straight in. The MENU pointer now always shows a few seconds after you enter (and per chapter until the
  menu has been opened).
- BIGGER LABELS: the walk/look note 15/12 px (was 10), the menu pointer 13, MENU 13, SOUND 11.
- INTERACT: under the ring when it is on something you can work, TAP TO INTERACT (phone) or CLICK · OR PRESS E
  (keyboard). E or Enter works what the ring is on.

## v38
- STAIR LIGHTS, the bug: once the floor was open, standing outside on the path (x near 0, ground at y -1.8) counted
  as being on the altar stair, so the first lights died and STAY was said before you came in. stairLights now runs
  only in the tunnel (z between the stair head and step 117). And strictly one at a time, in order: only the next
  light still on falters; it goes out 7 m ahead, never within 1.1 s of the last. Measured walking down: stay at step
  15, until 26, the 35, lights 45, go 58, the whole line 72.
- THE WAY DOWN: the last four steps (149.5-153.5) come off the screen down onto landing A (0.38), level on the
  landing. LANDING B: coming up to the last flight (to the door) it tips down from ~1.3 m short (0.5).
- THE TAP RING was off-centre: main.js picked at the render size, but scene.pick takes CSS pixels, so with the PS1
  picture it tested a point up and left of the dot. Now the centre of the canvas: the ring and TAP TO INTERACT come on.
- MENU: 34 px serif (was 13 px mono), bigger icon; the pointer moved out to clear it.
- HER END: the view stays on her until the drum goes (it used to drop to the red/floor when the red opened, then snap
  back up). The forced look eases after the drum (follow eased, turning at 2.4/s, was 5). The drum does not go until
  two screens are off their plinths (or 9 s after the red). The second cable goes when you reach z 131 so it comes
  down past you on your left; a whoosh, a jolt, when a clamp passes within 3.6 m of your head.
- DRAWN IN (hall.js `ringStep`, main.js `pullStep`, world.fx.pull): once the ring is there (2.2 s after she breaks)
  and you are within 14 m (the first time; after, only if you step in) your walking is taken and you drift into it at
  0.9 m/s, turning to it, looking down. At its heart: static rising, `lines.ring` = "stay with me", the picture
  warping, red, breaking up; 5 s, then the B. cut. The curtain still works if you ever get past.
- BINARY FLAMES: a sheet of rising green 0s and 1s round the ring (`flames`, `drawFlames`) and loose digits drifting
  up off it (`digits` particles); both brighter while you are drawn in.

## v39
- THE SOUND GOES WITH THE PICTURE: at the fade to black (cutStep stage 1) SOUND.fadeOut(1.6) takes the drone, the
  signal and the hum down to nothing and keeps everything silent (sfx too) until the page starts again.
- THE RESET: closing the B-SIDE starts the page again from nothing (progress cleared; ?room/?open/?skip dropped),
  straight to the title's enter (no menu). `beth.been` (localStorage) is set for good: from then on, every visit
  starts with the door shut and your prints in the snow leading up to it, none back (church.js K.loop, called on
  enter). The prints are a sole and a heel now (opacity stencil). `?reset` clears it, as new.
- LANDING A: from anywhere on it, heading anywhere near either flight's head (within ~95 deg), the view tips down
  as you go, from 5.5 m away to 0.5 at 1 m. Facing the screen it is level.
- THE LAST FLIGHT (to the door): looking down the steps (0.45), easing up over the last third to level at the foot.
- THE FLICK INTO THE RELIQUARY: the descent floor's look aimed 0.35 m over your eye at the door; right at it that
  tipped you sharply up, then let go. Now aimed at eye height.
- The second cable goes at z 125 (was 131), or 7 s into her film.

## v40
- THE FIRE (hall.js): the binary flames are 11 m tall and 4.8 m across (FR 2.4; were 5.5 m, round the 1.7 m ring),
  brighter, bigger glyphs; twice the drifting digits, bigger and faster. No green ring on the water (herRing and its
  halo are kept but never shown). Drawn in at 2.6 m/s (was 0.9), from 20 m (was 14): about 2.5 s.
- ENTER pulses (swells 8 %, glows, the border breathing), on the start menu and the title.
- The MENU pointer is gone (showHint returns at once; #menuhint hidden).
- RELIQUARY: the big CRT cannot be touched (no ring, no TAP TO INTERACT, taps pass through) until it has power.
  Any tap target can now carry `metadata.live()` (main.js tapAt and centrePick check it).
- THE DESCENT: the last stretch comes off the screen onto landing A sooner: steps 144-152.5 (were 149.5-153.5).
- PRINTS: back to the blocks.
- NO CHAPEL DOORS: the door no longer shuts behind you in the nave, and the loop no longer shuts it; it stands open.
- SNOW, like FOG: outside the air is thick (x1.55) in both, so the nave is blown out white until you are in.
- THE HALL is foggy from its door: the air changes from the reliquary's over z 37-46 (was 41-55, so it fogged up only
  once you were well in).

## v41 (from a phone report: Firefox, Android)
- THE RESET DID NOT HAPPEN: the menu's placeholder links (url "#") put a "#" on the address; after that
  location.replace(same address) was a jump within the page, not a load, so nothing reset and the sound (faded out
  for good at the end) stayed gone. Now the address is rewritten without the "#" (history.replaceState) and the page
  really reloads (location.reload; location.href as a fallback after 4 s). Placeholder links ("#" or empty) render as
  plain text until they have a real address. Tested: sound on, "#" in the address, the whole ending: reloaded clean.
- SOUND DROPS (audio.js): every noise burst used to fill a new buffer sample by sample on the main thread (up to 7 s
  of samples per sound), and in the collapse dozens of long sounds stacked. Now: one shared 2 s noise buffer,
  looped and stopped; at most 9 sounds at once on a phone (16 elsewhere); each sound kept from piling on itself
  (low every 0.7 s at most, crash 0.25, stone 0.18 ...); the effects go through a limiter; the audio buffer is the
  larger "playback" size on phones and the reverb 2.5 s (was 5).
- The warm-up (main.js) now shows world.warm meshes while it draws, so the shaders of things hidden until later are
  ready; her binary fire is in it (the 77 ms hitch at the ring).

## v42
- START MENU: ENTER is a bar of its own under the menu (the sheet stops above it), not laid over the end of the
  content; on a wide screen a panel of its own on the right.
- TIGHTER STICK (main.js setJoy, walkStep): a longer throw (46 px, was 34); a dead zone (12 % forward, 18 % turn);
  pushing mostly forward (sideways under 40 % of forward, ~22 deg) walks dead straight, so thumb drift no longer
  steers you and you no longer weave correcting it; turning on a softer curve (^1.9, was ^1.3): small movements turn
  gently; letting the stick back stops the turn promptly (eases out at 14/s, was 9). Checked: forward with 25 %
  drift = no turn; a clear push to the side still turns.
