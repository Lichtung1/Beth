# v47 The Mill

Open `blender/foundry.blend` to edit the new geometry. The original world and kit are separate. Use a collection at a time and Frame Selected to inspect the objects. The meshes use flat polygon faces and a point colour attribute named Baked. The game applies concrete grain and PSX shading.

1. Edit a named object in Edit Mode. Keep its name, game_id, origin and custom properties intact. The objects are grouped by material and moving part. The separate faces preserve sharp changes in shade. Select by region in X-ray mode when moving a group of faces.
2. In Object Properties under Custom Properties, enable export_edit for every object to override. Save the file and run blender/export_casts.py from the Scripting workspace with the file in Object Mode. It rewrites js/casts.js with all enabled edits. Unticked objects use the procedural geometry in js/foundry.js.
3. Run python3 tools/embed_assets.py and refresh the game. Check movement and animation. For a default build leave all export_edit flags off.

For the machine skins, paint textures/equipment.png at 512 × 256 pixels and run python3 tools/embed_assets.py. Keep the bottom right 8 × 8 square white. It supplies the unprinted areas on the same meshes. The upper right contains three shell panels and the tray bank. The numbered plates and shutters occupy the lower half. The source file is linked in Blender and embedded for offline play.

The upper left of the sheet contains the meter casing and patch panels. The lower left holds the horizontal cable skins. The lower right holds the wheel vents and rim. The code that draws this sheet is hardware() in js/foundry.js. The two Rotor objects turn about their local X axes. The stairwell shell with cutouts is in js/rooms/stairwell.js.

The original world.blend is retained for the earlier work. Its church, far, farWin, wires, plaza, pew, descent, mass, stacks and cablesR3 objects are superseded. Use foundry.blend for the new architecture, and js/rooms/church.js for the snow, stair, aperture light and matching collision shapes. Use js/rooms/stairwell.js for the live TV, rack lights and original service routes, js/rooms/reliquary.js for the monitor positions and mains wiring, and js/foundry.js for the bowed glass surface and moving assemblies. Keep new edits out of gameplay paths or update the corresponding room collision shapes.

To regenerate the foundry source from code, back up handmade edits first. From the root run node tools/casts.js > casts.json then blender -b -P blender/build_casts.py. This overwrites blender/foundry.blend. Delete the temporary casts.json after generation.

# Editing the world in Blender

`blender/world.blend` holds the original room meshes in four collections (`chapel`, `descent`, `reliquary`,
`hall`), one object per part. The overrides listed above take priority.

## The loop
1. Open `blender/world.blend`. Edit.
2. Scripting tab > Open `blender/export_world.py` > Run Script. (Writes `models/w_chapel.glb` and the other three.)
3. In a terminal, in the project folder: `python3 tools/embed_assets.py`
4. Reload `index.html`.

The v48 stair treads use the runtime-only `flight` mesh and `TEX.treads()`. Keep both `descent` and `mass` overrides disabled to preserve open fan bays and sloping parapets.

## The objects
| collection | objects |
|---|---|
| chapel | `church` (the outside of the church, podium walls), `plaza` (snow, steps), `far` (the city, pylons, viaducts), `farWin` (the black windows and slits on them), `nave` (inside walls, loft, narthex, altar steps), `naveFloor`, `pew` (benches, dark fittings, organ cables), `organ` (pipes), `stair` (the altar stair tunnel), `wires` (roof boxes) |
| descent | `descent` (walls, landings, flights), `mass` (the dark block), `stacks` (cabinets, hung monitors, the big screen's housing, cables) |
| reliquary | `rel` (shell), `relMass` (piers, beams, the shrine steps), `cablesR3` |
| hall | `hall` (shell), `hallMass` (blades, plinths, yoke, collars), `hallCab` (the great cables) |

Each object is one material in the game (the name decides which concrete or dark metal it gets).

## Rules
- **Keep the object names.** The game finds shapes by name. To add something new, model it and join it into the
  named object it should look like (select new piece, then the named object, Ctrl+J).
- **No materials, no UV unwrapping.** The game lays the concrete on itself, 4 m to the tile, by which way a face points.
- **Vertex Paint = light and dirt.** White is clean; paint grey or a tint to darken or stain. This is how you put
  shadow in corners and at the foot of walls.
- **Shade Flat** for concrete, **Shade Smooth** for pipes and cables.
- Units are metres. Up is Z in Blender. You start outside at about X 0.5, Y 31 looking toward -Y (toward the church).
- Objects named `_walk_...` show where you can walk. They are guides: editing them changes nothing.
- Keep it low: plain faces, no subdivision or bevel modifiers with many segments. Big faces are cut up by the game.

## What is NOT in the Blender file (still made by code, in `js/rooms/*.js`)
- Where you can walk, and what blocks you. If you move a floor, stair, wall or doorway, the walking has to be
  changed to match in code. Reshaping and adding detail is always safe; changing the layout is not.
- Everything that lights up, moves or can be tapped: lights and glows, screens, doors and floor leaves, the terminal,
  candles and flames, falling things, the swinging cables outside, water, snow, Beth.
  (Her figure and the CRT are in `blender/kit.blend`, exported to `models/beth.glb` and `models/crt.glb`; see below.)

## The figure and the TVs (blender/kit.blend)
- **Her** (collection Beth): `beth` is her body (about 10,000 faces, Shade Smooth) and `beth_wire` a coarse copy
  (a few hundred faces) whose edges are drawn as the glowing lines. Both 9 m tall, feet on the origin, facing Front
  (-Y). To use another figure: put it in as those two objects (Decimate modifier for the coarse one), select both,
  File > Export > glTF 2.0 (.glb), Selection only, +Y Up, no materials, to `models/beth.glb`; then `embed_assets.py`.
  Move them to the origin for the export, and back after if you like (the kit spreads its pieces out for viewing).
- **The TV** (collection CRT): `crt_body` and `crt_glass`. Every TV in the reliquary and the hall is this model.
  Keep the glass a separate object with its UVs 0..1 (the picture is painted on it), the front facing -Y, about
  1.2 m across. Export both the same way to `models/crt.glb`.
  (The monitors hanging in THE DESCENT are part of `stacks` in world.blend, not this model.)
- **The one in the back pew** (collection Sitter): `sitter`, a person sitting, about 1.4 m tall seated. The seat
  (where they sit on the bench) at the origin, feet 0.55 m below it, facing Front (-Y), real size. The one there now
  is a stand-in made of boxes: replace its mesh with yours (keep the name). Export it alone, at the origin, the same
  way, to `models/sitter.glb`, then `embed_assets.py`. It is lit like the room, in one dark cloth colour.

## Going back, starting over
- Delete `models/w_<place>.glb` and run `embed_assets.py`: that place is built by the code again.
- `node tools/export_world.js` then `blender -b -P blender/build_blend.py` rebuilds `world.blend` from the code.
  **This throws away Blender edits.** Only needed if the code-built rooms change.
- While `models/w_*.glb` exist, changing a room's fixed shapes in code has no visible effect: Blender wins.

## The outside was remodelled in Blender (v22)
`blender/remodel_city.py` built the present city (`far`, `farWin`) and the extra detail on `church` inside
`world.blend`: a buttressed wall across the back of the forecourt, shaft clusters, cores with cantilevered boxes and
ramps, twin giants and a needle behind the church, flared viaduct piers, one curved viaduct. It is ordinary mesh
now: edit it by hand. The script is kept as a record and as a kit of shapes (`shafts`, `stacked`, `pier`, `deck`).
Two things in the city are tied to code and should stay where they are: the two **pylons** the power lines hang
from, and the **straight upper viaduct** (lights travel along it).
