"""Run this INSIDE blender/world.blend after editing (Scripting tab > open this file > Run Script, or
   blender -b blender/world.blend -P blender/export_world.py). It writes each collection (chapel, descent, reliquary,
   hall) to models/w_<name>.glb. Then run   python3 tools/embed_assets.py   and reload index.html.
   Rules: keep the object names (church, nave, hall, far, ...): the game finds shapes by name. Add as much geometry
   to an object as you like (join new pieces INTO the named object: Ctrl+J). No materials or UVs needed: the game
   lays the concrete on itself. Vertex colours (Vertex Paint) darken or tint the concrete. Objects named _something
   are guides (where you can walk) and are not used. Modifiers are applied on export."""
import bpy, os
R = os.path.join(os.path.dirname(bpy.data.filepath) or os.path.dirname(os.path.abspath(__file__)), "..")
for col in bpy.data.collections:
    objs = [o for o in col.objects if o.type == "MESH"]
    if not objs: continue
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.hide_set(False); o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    kw = dict(filepath=os.path.join(R, "models", "w_" + col.name + ".glb"), export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_materials="NONE", export_animations=False)
    try: bpy.ops.export_scene.gltf(**kw, export_vertex_color="ACTIVE", export_all_vertex_colors=False)
    except TypeError: bpy.ops.export_scene.gltf(**kw)
    print("wrote models/w_%s.glb (%d objects)" % (col.name, len(objs)))
