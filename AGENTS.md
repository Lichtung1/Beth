# BETH | v48 in development

- Work beside `index.html`. Read the relevant `DESIGN.md` section and targeted source. Preserve local edits. Keep reports brief.
- Skip generated bundles, vendor and binaries in searches. Keep Babylon/glTF local, loader order and relative paths intact. Run `python3 tools/embed_assets.py` after script or asset edits.
- Read `BLENDER.md` before modelling. Prefer `js/foundry.js` defaults. Never rebuild over hand edits. Preserve names, game_id, origins, UVs and Baked colours. Enable every intended export_edit, run `blender/export_casts.py` in Object Mode, then embed.
- Use metres, Babylon Y up. Match room collision, picks, triggers and camera bounds to geometry. Keep legacy `descent` and `mass` overrides disabled. Gate stair look by X/Z and actual tread height.
- A machine disguised as a church. Model silhouette, support and motion. Paint wear and fittings in `textures/equipment.png` (512 × 256). Preserve UV regions, white 8 × 8 corner and PSX defaults in DESIGN.
- Keep iPhone optional zoom off, puzzle panels usable and page zoom accessible. Make required cues visible muted. Respect reduced motion.
- Follow the DESIGN release checklist. Test changed interactions, file, HTTP root and nested hosting. Compare matching PSX views and report gaps.
