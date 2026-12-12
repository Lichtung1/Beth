"""Makes blender/world.blend from models/w_*.glb (written by tools/export_world.js): one collection per place
   (chapel, descent, reliquary, hall), one object per part. Run once, or again to START OVER from the code-built
   rooms (it overwrites world.blend).      blender -b -P blender/build_blend.py       (or: python3 with the bpy module)"""
import bpy, os, glob
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
bpy.ops.wm.read_factory_settings(use_empty=True)
for f in sorted(glob.glob(os.path.join(R, "models", "w_*.glb"))):
    name = os.path.basename(f)[2:-4]
    col = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(col)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f)
    for o in set(bpy.data.objects) - before:
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o)
        if o.name.startswith("_"): o.display_type = "WIRE"; o.hide_render = True
        if o.type == "MESH":
            for p in o.data.polygons: p.use_smooth = o.name in ("organ", "wires", "hallCab", "cablesR3")
bpy.context.scene.unit_settings.system = "METRIC"
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(R, "blender", "world.blend"))
print("saved blender/world.blend:", [(c.name, len(c.objects)) for c in bpy.data.collections])
