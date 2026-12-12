# BETH v47 The Mill

Extract the whole archive before opening index.html in a WebGL browser. Keep js, css and vendor alongside index.html. For web hosting, publish these files together. For a local HTTP test run `python3 -m http.server 8000` from this directory and open http://localhost:8000/.

Look to the sides as the stair leaves the tunnel. A pair of slow drums turns behind the suspended screens. The new cable harnesses and alcoves leave the centre path and puzzle controls clear. In the Reliquary, try the gauge before and after restoring power and check that the shrine dial comes alive.

The twelve server vessels are numbered by row. Approach from the stairs to open the paired vents, then look back after passing a row. Its lights should go dark and the shutters should close. The small light in the underside of the Descent screen marks the hidden credits. The water effect uses distance and filtered noise in js/audio.js.
The returning chapel now has a trail to the back pew. The centre aisle no longer borrows the stair camera. To check, walk toward the entrance from the altar and turn both ways. On the stairs, the view should still rise toward the screen. The floor and wall lightmaps are generated in js/rooms/church.js at startup.

This build simplifies the architecture and equipment while keeping the PSX rendering, menus and puzzles. The scripts now preload over HTTP and execute from their original paths in order. Offline mode uses the same execution order. The bar advances on completed scripts, so the large engine and asset bundle can take longer than the other steps.

If a font fails, the browser uses fallback lettering. If audio cannot start, the game continues silently. If a required script or world setup fails, note the file or stage shown, check the browser console, restore the file if necessary and press RETRY. A WebGL context is still required.

For art edits, see BLENDER.md. After changing scripts or exporting models, run `python3 tools/embed_assets.py` before shipping.

## What to look for

Turn around at spawn to see the bridge. Look west for the spiral and east for the terraces. Walk up the steps towards the cross to open the doors. On the descent, look up at the curved broadcast monitor and check the camera feed from the top landing. The shutters on each bank of servers respond to proximity. Power the reliquary to engage the dial above the screens. Look up in the hall to see the open ribs framing the skylight.

## Art source

Open blender/foundry.blend for the new layer. It contains the new meshes in their rest poses, grouped by room. The original world and kit remain available in their own files. The game assembles the layers, live glass, cabling, lights and effects at runtime. See BLENDER.md for the edit loop.
