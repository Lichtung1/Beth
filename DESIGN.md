# BETH | The Mill

**v48 in development · v47 playable baseline.** This handoff supersedes the v42 playtest recommendation in the [Space repair log and roadmap](https://chatgpt.com/space/page_6b1d83602a588191aac7489e8f4d9797). Keep the original v47 ZIP for comparison. The route below contains puzzle and ending spoilers.

## What the player should feel

**BETH is a machine disguised as a church.** From the snow, the building reads as a silent church. The descent reveals an institution large enough to house its own machinery. By the time the player reaches Beth, the relationship between worship and maintenance should feel obvious without exposition.

Keep the first view almost empty. Use the dark porch, a few power lines, deep concrete cuts and a single luminous symbol to draw the player forward. The default symbol, Slits, is a pair of straight parallel openings with flat ends and constant width. Let Winnipeg-inspired vertical fluting frame the broad, unbroken sanctuary. Below ground, repeat the symbol sparingly through screens, gaps and light. Reserve the full green wire figure for the Hall.

Menu → Options → Symbol cycles through Slits, Blades, Cross, Diamonds, Vault, Signal, Choir, Well and Offering. The five curved symbols share the same strokes on the chapel, dial and screens, with separate pixel lettering for tiny displays. Slits are two straight openings that match the width of the Cross stem. Apply it immediately and save it in `beth.symbol`. Keep the long upper stem and low crossbar for Cross. Check both chapel openings, the terminal, static, Descent screens, the unpowered shrine monitors, channel 7, the dial, the Hall ceiling, reflection and ending film together.

## Material and camera direction

Treat the aisle as a service route, the shrine as a switchboard and the Hall as the machine’s heart. Let the player see what carries the load, where the cables terminate and what moves when power returns. Use repeated structural bays, exposed concrete pours, deep openings and continuous supports. Keep the exterior quiet.

Use flat low-poly silhouettes and baked shadows. Spend geometry on profile, contact, depth and motion. Paint seams, vents, cast marks, worn edges and waterlines where use would leave them. Check the shapes at 200 pixels before adding finer marks. Keep `textures/equipment.png` at 512 × 256 with its bottom-right white 8 × 8 patch. Keep the atlas painter in `js/foundry.js` aligned with the painted regions.

Keep nearest sampling, Auto 300 → 240 → 200 short-side pixels, 5 bits per channel, fine 4 × 4 Bayer strength 1, wobble 0 and warp 0.07. Blue-grey concrete and silver screens carry most scenes. Use warmth sparingly, green for signals and Beth, and red architectural light for the ending.

On iPhone, skip optional tap-to-focus. Keep puzzle panels, room lenses and authored camera beats. Scope gesture suppression to the gameplay canvas. Preserve browser zoom elsewhere. Release interrupted drags and clear focus on panel close, orientation change or app suspension.

Phones default to split controls. Left thumb walks, right thumb turns, and MENU sits between them. After the first touch in play, fade out both arrow guides. Keep their hit areas active and reveal each side while held. Skip fades with reduced motion. Inner edges move slowly. Outer edges reach full speed. On phones the walk cap is 3.2 m/s before room pacing. The centre of the forward arrow gives 83% of that speed. Release each axis independently. Keep the floating stick available on either side. Keyboard and stick turns stop on release. Touch drag uses 2.2 radians per screen width. Preserve precise aiming near the hymnal and mains.

Room meshes use Babylon camera layers. Warm all rooms before narrowing the camera mask. Keep the tunnel visible from both sides. The Descent and Reliquary share the moving door and its surrounding wall and sill (relPartition), including beyond Z 29. Use the same mask for rendering and picks. Leave puzzles, animation and sound running when a room is hidden.

## Where to edit

| Concern | Primary source |
| --- | --- |
| Entry, loading and failure handling | `index.html`, `js/loader.js`, `js/main.js`, `js/audio.js` |
| Movement, look, save state and loop | `js/main.js`, `js/world.js`, room-specific predicates |
| Geometry, equipment paint and mechanical assemblies | `js/foundry.js`, `textures/equipment.png`, `blender/foundry.blend` |
| Text, puzzle values and media settings | `js/content.js` |
| Screen treatment, concrete and panel drawing | `js/ps1.js`, `js/textures.js`, `js/panelkit.js` |
| Export rules and legacy model ownership | `BLENDER.md`, `js/world.js`, `blender/export_casts.py` |

There are four runtime rooms. Exterior and Chapel share room 0. Descent and Server Nest share room 1. Reliquary is room 2 and Hall is room 3. Use vertical bounds whenever places overlap.

## Exterior

**Room 0 · `js/rooms/church.js` and `js/foundry.js`**

The ten-step approach crosses a barren snow court. Walking pace is 12% faster outdoors and eases back to normal at the chapel entrance. The north chapel has a deep porch, a sloping slab and low wings. Each wing has two recessed bays and split piers carrying a projecting edge beam. Ribbed end walls rise to the courtyard rooflines. Keep the sky clear of wires. Staggered blocks recede into the mist behind the wings, leaving the sky open above the symbol. Towers adapted from MOYAMOYA’s district enclose the court on three sides. The flanks have blind bases with no activity rooms. Behind spawn, concrete panels and bent reinforcing bars rise from a bank beginning at Z −36. The side walls stand at X ±23 with battered feet projecting 5.9 m. Preserve the original casting names for Blender compatibility.

The principal wall ribs line up with piers beneath a continuous beam. Keep the gaps dark at ground level. COURT on the start screen and exterior menu previews mist, concrete light and shadow depth on the surrounding blocks. Reset restores 170% mist, 160% concrete light and 68% shadow depth. Other settings stay unchanged.

Sparse gusts travel sideways along the step edges, with long still intervals. Keep them low enough to read the symbol and the returning boot prints. Fog and reduced motion clear the ground drift. The snow blowing through the doorway has its own emitter.

On approach, the entrance leaves part with stone noise and falling dust. Keep the direct walk clear. The freight lift, dense overhead wires and arbitrary skyline clutter were deliberately removed. Check the view behind spawn as carefully as the view ahead.

## Chapel

**Room 0 · `js/rooms/church.js`**

The six exposed nave spans bear on paired corbels every four metres from Z 18.3 to 38.3. The procedural zinc pipe ranks share one texture and their mouths light as a single mesh. Clerestory shafts, drifting snow, organ pipes and the lit symbol frame the aisle. The floor and wall lightmaps use a second UV set for pew contact shadows, damp concrete and bands of daylight. Preserve enough separation between the terminal, hymn board and background at 200 pixels.

- Past the pews, a seated figure can appear behind the player. The reveal depends on turning around. Proximity or a lingering look breaks the light and leaves the pew empty.
- The hymn board gives **1995**. Enter it at the altar. Keep the twelve raised keys aligned with the close-up and release each key after a press. The organ responds and the floor opens behind the altar. Both sides must lead safely onto the stairs.
- On return, boot prints cross the snow and turn towards the back pew. A distant organ sounds. The exterior intake and the older inner door logic are separate. The current loop hook enables prints and sound. Verify the door visually before treating the older closed-door checklist as a requirement.

**Camera regression.** The stair flight runs directly under the nave. The old rule pulled the view down about 32° while walking towards the entrance. At aisle centre, test Z = 15, 22 and 30 with feet at Y = 0. Facing the entrance must yield no stair target. The downhill rule compares feet height with `ST.y((ST.z(0) - z) / ST.RUN)` within 1.25 rises. A room-number check alone misses the upper treads.

## Descent

**Room 1 · `js/rooms/stairwell.js` and `js/foundry.js`**

The narrow tunnel releases the player into a deep void. Lights die along the stair. The view lifts from the treads towards a bowed broadcast screen suspended over the first landing. Its scale rules out hand-operated controls. Keep the small maker credit on the lower bezel and preserve the active area.

The exposed flight begins at tread 100. The camera leaves the screen at tread 132 and settles on the stairs by 146. The stairwell builds the treads and risers as one mesh. Thick sloping slabs carry the side flights out from the central spine. Continuous concrete caps start where the stair passes below the soffit and frame five openings per side on the upper run and three on each returning flight. Keep the shaft of light on the spine, screen reveal and sightlines into both bays clear. The legacy `mass` override would put stepped barriers back through these openings.

After RETURN one inner CRT on the right shows the reversed pew. Its 96 × 72 camera sees five meshes including a sitter on a private layer. Limit refreshes to two per second on phones and three on desktop while the screen is visible and powered.

The eight tread variants in `TEX.treads()` concentrate wear at the lip and leave damp corners by the walls. Keep broad concrete pours and tie holes without fine horizontal ridges. On the equipment atlas, retain the crown oil tracks, inspection marks, cable clamps and bottom strip of mineral deposits shared by the flooded plinths and pier feet.

The broadcast receiver uses the common equipment atlas for its bezel, speaker grilles and suspension saddles. Preserve the existing maker plate target and status lamp. The Mill adds two recessed, counter-rotating drums behind hanging CRTs. Each turns around its local X axis. Nine broad pitched vanes pass a fixed stepped bearing. Keep one ochre blade per rotor, a worn leading edge and a dark recess. Check both front and oblique views through the hanging screens. The low rumble starts once during descent. The nearest suspended CRTs lean into the aisle as blades pass, and dust moves sideways in the screen beam. Reduced motion skips both added effects. A filtered layer of the drone follows distance to the bays and fades by the server floor. The machinery belongs in peripheral vision. Keep the glass, stair edge and next landing readable. The old `w_descent` shell can cover the openings if its `descent` mesh override is re-enabled.

## Server Nest

**Room 1 · floor of the Descent**

Twelve numbered egg-shaped vessels sit in three rows. Faceted enamel shells carry stained seams, fasteners, maintenance stripes, numbered plates and interchangeable tray textures. Preserve the different blank slots. Warm lamps break the cold palette.

Paired cables rise from each crown towards wall boxes. The foot feeds converge between each pair of vessels. Keep cable turns smooth, the centre path clear and each end visibly seated. The old parallel cable generators were removed.

Approach a row to see its two shutters open slightly out of step. Walk beyond it and look back. The lamps and activity strips die, then the shutters close slowly. Backtracking should leave the row spent. Test all three rows, including a quick pass through a trigger.

### The answering rack

After RETURN, the same saved flag that enables the boot prints also arms rack 07 and turns the second right pew towards the door. Walking forward off the final flight gives one soft relay click and a warm pulse through the shutters. The leaves part slightly and settle before the ordinary row stroke. The normal stroke takes priority if the player rushes ahead. Reduced motion retains the light and sound only. The moment can be missed. Backtracking never replays it in the same visit. Puzzle progress lasts for one run. Settings survive every load. Reopening and the reload after RETURN retain the return flag. Manual refresh clears it. Menu → Rooms → Reset progress also clears the return flag.

## Reliquary

**Room 2 · `js/rooms/reliquary.js` and `js/foundry.js`**

The shrine sits under a light well between fluted piers. Perforated uprights, angled bearing supports, patch fields and trays carry the central CRT, smaller sets and illuminated symbol on the rotating dial. Braided looms descend through clamps. A floor cable connects the right-wall mains to the shrine. Keep the player-facing screens and candles unobstructed.

- The chamfered metal surround frames a working gauge. The wall face and close-up share the enamel, slider positions and needle angle. The wall uses raised guides and a pivoting needle. Test the switches, needle, hinged lever and hit areas after any mounting change.
- From reset, switches **2 and 4**, then the main lever, provide a known working test. Underload and overload should remain recoverable. On success the dial turns, screens wake and the Hall shutter rises.
- The candle count controls the CRT channel. Channel **7** carries the mark. Verify the powered screen can be selected and the unpowered screen stays inactive.

### Finding the Hall

The player faces the right wall when the mains close-up drops away. On success the meter identifies the Hall. After the panel closes, the line “a door opens behind the shrine” accompanies a relay click. Two cold silver strips illuminate the recessed portal. Light falls along both aisles and low mist rolls out with the candle draught. Leave the player in control.

The route stays lit on return, including the lamp across the lintel. Restore the open shutter and steady light without the line, mist or sound. Reduced motion keeps the steady guidance and omits the mist and breaker flicker. Test muted from the panel and both approaches. Failed loads must leave the route dark.

## Hall and return

**Room 3 · `js/rooms/hall.js`, `js/water.js` and `js/main.js`**

The flooded nave narrows towards Beth under the symbol cut in daylight. Passing screens wake. Halfway between the third and fourth pairs of pillars (Z = 90.5), the red blade lights run from Beth towards the entrance. All nine pairs reach full brightness within two seconds, before the first skip. Reduced motion fades them together. The water rings, ceiling change and red wash still wait for the threshold. Static builds, drops into silence and gives way to the awakening. Ease walking to 26% of Hall speed at the first swing. Each clamp knocks down one screen. The second impact releases the overhead mechanism, then the ring draws the player forward. RETURN reloads the album menu. Entering again starts in the snow. The Hall is the payoff, with no additional combination puzzle.

As the player passes Z 66, the water briefly reflects the chapel symbol. The existing water surface carries the reflection without another camera.

The flooded aisle repeats the Reliquary’s equipment language. Service panels and tide marks sit over the original plinths. All three rooms share the kit CRT casing and its equipment atlas projection. The bowed glass faces local −Z. Parent each suspended glass at local zero. Two sets per row carry the signal before their circuit goes dark. The six yoke sockets stay overhead when the banded cable head falls. Keep the leads seated through the first lurch and preserve the water impact. The two pendulum plugs rest in recessed sleeves carried by the rear wall. Keep their supports in `socketSupports` because the imported `hallMass` predates the brackets. The cable draws taut for 0.36 seconds before it releases, leaving a dark opening and a little dust. Reduced motion skips the wind-up and dust. Recessed circuit traces run across the far wall behind the sockets.

Disable optional Beth focus at the silence before awakening. The pull looks up through 18 m of rising binary. Keep the particle sheet upright with `digT.update(false)` and the cylinder with `flameT.update(true)`.

Keep walking and backing up available through the drum tracking shot until the ring takes over. Check with forward held and with a deflected touch stick.

Keep Beth’s roughly nine-metre body, veil and `beth_wire` aligned at the feet. Check the silhouette during motion and fracture. Test the offline fallback separately from hosted video.

## Environmental events and sound

Use the Half-Life 2 approach to staging. The player crosses a threshold, hears a cue, sees a physical response and can inspect what changed. Let the player miss optional details. Preserve control during ordinary exploration. Reserve forced looks for authored beats such as the Hall impact.

Use `K.once` for single events, `K.tween` for timed changes and `K.did` to prevent a late animation from undoing a later state. Check the room, height and approach direction. Decide what should persist on backtracking, reload and a new loop. Keep required clues visible with audio muted.

The loft settling, transformer winding and distant strain in the Hall each sound once per run. None carries a mandatory clue. The soundscape moves from snow crunch and distant organ to relay contacts, low motor resonance, tape hiss and electrical interference. Silence before Beth is part of the timing. Water impacts use varied filtered noise with a soft tail and distance attenuation. Avoid the old descending sine chirp. Reuse the noise buffer, honour the voice cap and test overlapping events on phone speakers.

## v48 progress and next passes

The rotor, Hall equipment, iPhone focus guard, shrine guidance, descent flights and material pass are implemented. The new foundry geometry lives in procedural defaults. The hand-edited Blender files remain untouched. A physical iPhone retest is still needed to identify the original zoom failure.

1. Walk an uninterrupted loop through RETURN and descend again. Record the mains, both shrine aisles, stair, server and return views. Capture frame times, hitches, draw calls and triangles with Debug at matching PSX settings before further art changes.
2. Walk down and back up each side flight on a phone. Inspect the tread edges at 200 pixels, the view through the parapets, and the path around each fallen CRT.
3. Check fan resonance on phone speakers and the ground drift on the approach in portrait and landscape.
4. Review the sitter’s pose and Beth’s veil, hands and wire alignment at 300 and 200 pixels. Keep the reveal and fracture timing.
5. Compare rack 07 before and after a full loop. Verify a quick pass, backtracking and reduced motion. Preserve first-run behaviour, puzzle solutions and escape routes.

## Release checklist

v47 passed targeted Chromium checks for local and hosted entry, movement, camera targeting, opposite rotor motion, all shutter rows, meter picking and mains activation. Direct placement and simulated ticks covered individual events. A full uninterrupted loop, physical-phone testing and Firefox parity remain open.

- [ ] Re-embed assets. Extract the ZIP into an empty folder. Launch `index.html` directly, from an HTTP root and from a nested path. For local HTTP run `python3 -m http.server 8000 --bind 127.0.0.1` in the project root.
- [ ] Run three cold starts and one warm reload. Enter with sound and silently. Check desktop and touch input, focus, resize and portrait orientation.
- [ ] Test iPhone Safari in portrait and landscape. Double-tap and drag, interrupt a touch, background and resume. Check Beth focus stays off, the mains and CRT panels work and zoom remains available outside gameplay. Repeat desktop focus and release.
- [ ] Test the shrine muted, including underload, overload, success, reduced motion and restored progression. Verify both routes behind the shrine and channel 7.
- [ ] Recheck the v42 repairs. Block a font, deny audio startup and separately block `js/world.js`. Fonts should fall back, play should continue silently, and restoring the script then pressing Retry should recover. Log the browser, URL, last stage and first error on failure. The original reported stall had no confirmed single cause.
- [ ] Walk through the entrance, turn back and re-enter. Run the entire route without teleporting. Check backtracking, fresh puzzles after reopening and the second visit separately.
- [ ] Pan across the snow, screens and dark water. Check for crawling dither, clipping, soft glyphs, flashing edges, lost shadows or black frames. Compare Chromium, Firefox and a physical phone.
- [ ] Save matching screenshots and performance readings outside the release folder. Keep the last playable ZIP. Record what passed and what remains untested.
