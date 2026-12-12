"""
Builds the starter kit in Blender and exports it for the site.

    python3 build_kit.py            (with the `bpy` pip package)
    blender -b -P build_kit.py      (with a normal Blender install)

Makes:
  ../models/crt.glb       CRT monitor (body + curved glass); screen width = 1 m, scaled in code
  ../models/coffer.glb    4 x 4 m waffle-ceiling module, 1.2 m deep
  ../models/fin.glb       chamfered pier with a recessed channel, 35 m tall
  ../models/plinth.glb    1 x 1 x 1 m chamfered block with a shadow gap, scaled in code
  ../textures/*.png       baked board-formed concrete + polished floor (albedo, normal, spec)
  kit.blend               everything above, editable

Conventions (same for your own hero models):
  metres, Z up in Blender (the exporter converts), front of a model faces -Y,
  origin where you want it to sit, modifiers applied on export.
  Concrete parts are UV'd at "1 UV unit = 4 m" so the tiling texture lines up
  across pieces. Object names matter: the site picks materials by name prefix
  (crt_body, crt_glass, crt_led, coffer, fin, plinth).
"""
import bpy, bmesh, os, math
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_M = os.path.join(HERE, "..", "models")
OUT_T = os.path.join(HERE, "..", "textures")
os.makedirs(OUT_M, exist_ok=True); os.makedirs(OUT_T, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
TILE = 4.0


# ---------------------------------------------------------------- helpers
def obj_from_bm(name, bm, coll=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    (coll or scene.collection).objects.link(ob)
    return ob


def box(bm, x0, x1, y0, y1, z0, z1):
    vs = [bm.verts.new(v) for v in [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                                   (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]]
    F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return [bm.faces.new([vs[i] for i in f]) for f in F]


def bevel(ob, width, segments=1, angle=40):
    m = ob.modifiers.new("Bevel", "BEVEL")
    m.width = width; m.segments = segments
    m.limit_method = "ANGLE"; m.angle_limit = math.radians(angle)
    return m


def box_uv(ob):
    """World-scale box projection: 1 UV unit = TILE metres."""
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = l.vert.co
            if ax == 2: u, v = p.x, p.y
            elif ax == 0: u, v = p.y, p.z
            else: u, v = p.x, p.z
            l[uv].uv = (u / TILE, v / TILE)
    bm.to_mesh(me); bm.free()


def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


def export(name, objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT_M, name + ".glb"), export_format="GLB",
        use_selection=True, export_apply=True, export_yup=True,
        export_texcoords=True, export_normals=True, export_materials="NONE",
    )


def kit_collection(name, x_offset):
    c = bpy.data.collections.new(name); scene.collection.children.link(c)
    return c


# ---------------------------------------------------------------- CRT
def make_crt():
    c = kit_collection("CRT", 0)
    W, H, D = 1.22, 0.88, 0.16          # bezel
    bm = bmesh.new()
    faces = box(bm, -W / 2, W / 2, -0.48, -0.48 + D, -H / 2, H / 2)
    bm.normal_update()
    front = [f for f in faces if f.normal.y < -0.9][0]
    # recess for the glass
    bmesh.ops.inset_individual(bm, faces=[front], thickness=0.09, depth=0)
    bmesh.ops.translate(bm, verts=list(front.verts), vec=(0, 0.055, 0))   # push the inner face back: the recess
    # tapered tube housing behind the bezel
    hb = box(bm, -0.55, 0.55, -0.48 + D, 0.47, -0.4, 0.4)
    bm.normal_update()
    back = [f for f in hb if f.normal.y > 0.9][0]
    for v in back.verts:
        v.co.x *= 0.58; v.co.z = v.co.z * 0.6 + 0.04
    # vent slats on the top
    for i in range(7):
        x = -0.36 + i * 0.12
        box(bm, x - 0.025, x + 0.025, -0.2, 0.2, 0.395, 0.415)
    # foot
    box(bm, -0.42, 0.42, -0.42, 0.3, -0.47, -0.4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    body = obj_from_bm("crt_body", bm, c)
    bevel(body, 0.018, 1, 30)

    # glass: slightly bulged, UV 0..1 so the site can paint screens on it
    gw, gh = 1.04, 0.72
    bm = bmesh.new()
    nx, nz = 12, 9
    uvl = bm.loops.layers.uv.new()
    grid = [[bm.verts.new((-gw / 2 + gw * i / nx, -0.48 + 0.05, -gh / 2 + gh * j / nz)) for j in range(nz + 1)] for i in range(nx + 1)]
    for i in range(nx + 1):
        for j in range(nz + 1):
            u, v = i / nx * 2 - 1, j / nz * 2 - 1
            grid[i][j].co.y -= 0.035 * (1 - u * u) * (1 - v * v)
    for i in range(nx):
        for j in range(nz):
            f = bm.faces.new([grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]])
            for l in f.loops:
                co = l.vert.co
                l[uvl].uv = ((co.x + gw / 2) / gw, (co.z + gh / 2) / gh)
    glass = obj_from_bm("crt_glass", bm, c)

    # power LED + knob
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.018, radius2=0.018, depth=0.02,
                          matrix=Matrix.Translation((0.5, -0.485, -0.4)) @ Matrix.Rotation(math.pi / 2, 4, "X"))
    led = obj_from_bm("crt_led", bm, c)
    for o in (body, glass, led):
        for p in o.data.polygons: p.use_smooth = False
    glass.data.polygons.foreach_set("use_smooth", [True] * len(glass.data.polygons))
    export("crt", [body, glass, led])
    return [body, glass, led]


# ---------------------------------------------------------------- coffer
def make_coffer():
    c = kit_collection("Coffer", 6)
    S, O, I, Dp = 4.0, 1.7, 1.25, 1.2     # module, opening half, recess-top half, depth
    bm = bmesh.new()
    def ring(h, z): return [bm.verts.new(p) for p in [(-h, -h, z), (h, -h, z), (h, h, z), (-h, h, z)]]
    out = ring(S / 2, 0); op = ring(O, 0); top = ring(I, Dp)
    for k in range(4):
        a, b = k, (k + 1) % 4
        bm.faces.new([out[a], out[b], op[b], op[a]])        # rib underside (faces down)
        bm.faces.new([op[a], op[b], top[b], top[a]])        # sloped recess wall
    bm.faces.new(list(reversed(top)))                      # recessed soffit
    # thin rim faces so tiles read as solid where they meet
    rim = ring(S / 2, 0.15)
    for k in range(4):
        a, b = k, (k + 1) % 4
        bm.faces.new([out[b], out[a], rim[a], rim[b]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # make everything face down / inward (seen from below)
    for f in bm.faces:
        if f.calc_center_median().z < 0.01 and f.normal.z > 0: f.normal_flip()
    ob = obj_from_bm("coffer", bm, c)
    box_uv(ob)
    # small lamp in the soffit
    bm = bmesh.new(); box(bm, -0.22, 0.22, -0.22, 0.22, Dp - 0.04, Dp - 0.01)
    lamp = obj_from_bm("coffer_lamp", bm, c)
    export("coffer", [ob, lamp])
    return [ob, lamp]


# ---------------------------------------------------------------- fin / pier
def make_fin():
    c = kit_collection("Fin", 12)
    Hh = 35.0
    # plan profile (x = depth out of wall, y = along wall), with chamfers and a channel
    prof = [(0, -0.6), (0.85, -0.6), (1.0, -0.45), (1.0, -0.12), (0.9, -0.12), (0.9, 0.12), (1.0, 0.12), (1.0, 0.45), (0.85, 0.6), (0, 0.6)]
    bm = bmesh.new()
    bot = [bm.verts.new((x, y, 0)) for x, y in prof]
    tp = [bm.verts.new((x, y, Hh)) for x, y in prof]
    n = len(prof)
    for k in range(n):
        a, b = k, (k + 1) % n
        bm.faces.new([bot[a], bot[b], tp[b], tp[a]])
    bm.faces.new(list(reversed(bot))); bm.faces.new(tp)
    # horizontal shadow joints every 3 m (pour lifts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = obj_from_bm("fin", bm, c)
    box_uv(ob)
    export("fin", [ob])
    return [ob]


# ---------------------------------------------------------------- plinth
def make_plinth():
    c = kit_collection("Plinth", 18)
    bm = bmesh.new()
    box(bm, -0.5, 0.5, -0.5, 0.5, 0.06, 1.0)            # block
    box(bm, -0.46, 0.46, -0.46, 0.46, 0.0, 0.06)        # recessed base: shadow gap
    ob = obj_from_bm("plinth", bm, c)
    bevel(ob, 0.025, 1, 30)
    apply_mods(ob)
    box_uv(ob)
    export("plinth", [ob])
    return [ob]


# ---------------------------------------------------------------- Beth
def make_beth():
    """A veiled standing figure, ~9 m: lathe profile, front/back flattened,
    head bowed forward (-Y), vertical drapery folds that deepen toward the hem."""
    c = kit_collection("Beth", 24)
    H = 9.0
    prof = [(0.0, 1.28), (0.3, 1.2), (1.2, 1.06), (2.5, 0.94), (4.0, 0.85), (5.2, 0.86), (5.95, 0.92),
            (6.45, 0.84), (6.95, 0.66), (7.35, 0.53), (7.8, 0.5), (8.25, 0.48), (8.6, 0.42), (8.82, 0.32),
            (8.95, 0.18), (9.0, 0.0)]
    zs = [p[0] for p in prof]; rs = [p[1] for p in prof]
    def r_at(z):
        for k in range(len(zs) - 1):
            if zs[k] <= z <= zs[k + 1]:
                t = (z - zs[k]) / (zs[k + 1] - zs[k]); t = t * t * (3 - 2 * t)
                return rs[k] + (rs[k + 1] - rs[k]) * t
        return 0.0
    NS, NR = 112, 150
    bm = bmesh.new()
    rows = []
    for j in range(NR + 1):
        z = H * j / NR
        r0 = r_at(z)
        hem = max(0.0, 1 - z / 6.4)                    # folds deepen toward the hem
        veil = max(0.0, min(1.0, (z - 6.9) / 0.6)) * max(0.0, 1 - (z - 8.6) / 0.4)
        bow = max(0.0, z - 6.6) ** 1.4 * 0.17                 # head and shoulders lean forward
        row = []
        for i in range(NS):
            a = 2 * math.pi * i / NS
            fold = (0.6 * math.sin(9 * a + 1.3) + 0.4 * math.sin(17 * a + 0.4 + z * 0.25) + 0.25 * math.sin(31 * a + z * 0.9))
            amp = 0.075 * hem ** 0.8 + 0.012 + 0.03 * veil
            r = r0 * (1 + amp * fold)
            if z < 0.35: r *= 1 + 0.05 * math.sin(5 * a + 0.7) * (1 - z / 0.35)
            x = r * math.cos(a)
            y = r * math.sin(a) * 0.74 - bow
            if 7.2 < z < 8.6 and math.sin(a) < -0.6:   # the veil sinks in a little over the face
                y += 0.06 * math.sin(math.pi * (z - 7.2) / 1.4) * (-math.sin(a) - 0.6) / 0.4
            row.append(bm.verts.new((x, y, z)))
        rows.append(row)
    for j in range(NR):
        for i in range(NS):
            a, b2 = rows[j][i], rows[j][(i + 1) % NS]
            c2, d = rows[j + 1][(i + 1) % NS], rows[j + 1][i]
            if j == NR - 1:
                bm.faces.new([a, b2, c2]) if (c2 is not d and False) else None
            bm.faces.new([a, b2, c2, d])
    bm.faces.new(list(reversed(rows[0])))
    bmesh.ops.remove_doubles(bm, verts=rows[-1], dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = obj_from_bm("beth", bm, c)
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    export("beth", [ob])
    return [ob]


kit = make_crt() + make_coffer() + make_fin() + make_plinth() + make_beth()
# spread the pieces out in kit.blend for viewing (after export, so the GLBs keep their origins)
for name, x in [("CRT", 0), ("Coffer", 4), ("Fin", 9), ("Plinth", 12), ("Beth", 16)]:
    for o in bpy.data.collections[name].objects: o.location.x += x


# ---------------------------------------------------------------- textures
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 4
scene.render.bake.margin = 0

bm = bmesh.new()
uvl = bm.loops.layers.uv.new()
vs = [bm.verts.new(p) for p in [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]]
f = bm.faces.new(vs)
for l, uv in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): l[uvl].uv = uv
bakeplane = obj_from_bm("bake_plane", bm)
bakeplane.location.x = -6


class G:
    """Tiny helper for wiring shader nodes."""
    def __init__(self, mat):
        self.nt = mat.node_tree; self.n = self.nt.nodes; self.l = self.nt.links
    def new(self, t, **kw):
        nd = self.n.new(t)
        for k, v in kw.items():
            if k.startswith("_"): setattr(nd, k[1:], v)
            else: self.set(nd.inputs[k.replace("__", " ")], v)
        return nd
    def set(self, sock, v):
        if isinstance(v, bpy.types.NodeSocket): self.l.new(v, sock)
        else: sock.default_value = v
    def math(self, op, a, b=0.0):
        nd = self.n.new("ShaderNodeMath"); nd.operation = op
        self.set(nd.inputs[0], a); self.set(nd.inputs[1], b)
        return nd.outputs[0]
    def mr(self, v, a, b, c, d):
        nd = self.n.new("ShaderNodeMapRange"); nd.interpolation_type = "SMOOTHSTEP"
        self.set(nd.inputs["Value"], v)
        for k, x in zip(["From Min", "From Max", "To Min", "To Max"], [a, b, c, d]): nd.inputs[k].default_value = x
        return nd.outputs["Result"]
    def add(self, *terms):
        acc = terms[0]
        for t in terms[1:]: acc = self.math("ADD", acc, t)
        return acc
    def mul(self, a, b): return self.math("MULTIPLY", a, b)


def bake_set(name, build, maps):
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    g = G(mat)
    for nd in list(g.n):
        if nd.type != "OUTPUT_MATERIAL": g.n.remove(nd)
    out = [nd for nd in g.n if nd.type == "OUTPUT_MATERIAL"][0]
    bsdf = g.new("ShaderNodeBsdfPrincipled")
    g.l.new(bsdf.outputs[0], out.inputs["Surface"])
    build(g, bsdf)
    bakeplane.data.materials.clear(); bakeplane.data.materials.append(mat)
    bpy.ops.object.select_all(action="DESELECT")
    bakeplane.select_set(True); bpy.context.view_layer.objects.active = bakeplane
    for suffix, btype, cs in maps:
        img = bpy.data.images.new(f"{name}_{suffix}", 1024, 1024, float_buffer=False)
        img.colorspace_settings.name = cs
        tn = g.new("ShaderNodeTexImage"); tn.image = img
        g.n.active = tn; tn.select = True
        kw = dict(type=btype, margin=0)
        if btype == "DIFFUSE": kw["pass_filter"] = {"COLOR"}
        if btype == "NORMAL": kw["normal_space"] = "TANGENT"
        bpy.ops.object.bake(**kw)
        img.filepath_raw = os.path.join(OUT_T, f"raw_{name}_{suffix}.png"); img.file_format = "PNG"; img.save()
        print("baked", name, suffix)
        g.n.remove(tn)


def wall(g, bsdf):
    uv = g.new("ShaderNodeTexCoord").outputs["UV"]
    sep = g.new("ShaderNodeSeparateXYZ", Vector=uv)
    u, v = sep.outputs["X"], sep.outputs["Y"]
    large = g.new("ShaderNodeTexNoise", Vector=uv, Scale=3.5, Detail=10.0, Roughness=0.58).outputs["Fac"]
    gm = g.new("ShaderNodeMapping", Vector=uv); gm.inputs["Scale"].default_value = (1.3, 38.0, 1.0)
    grain = g.new("ShaderNodeTexNoise", Vector=gm.outputs[0], Scale=2.0, Detail=6.0).outputs["Fac"]
    b8 = g.math("MULTIPLY", v, 8.0)
    bidx = g.math("FLOOR", b8)
    wn = g.new("ShaderNodeTexWhiteNoise", Vector=g.new("ShaderNodeCombineXYZ", X=g.mul(bidx, 1.37), Y=3.1).outputs[0])
    wn.noise_dimensions = "3D"
    brand = wn.outputs["Value"]
    f = g.math("FRACT", b8)
    seam = g.mul(g.mr(f, 0.0, 0.02, 0, 1), g.mr(f, 0.98, 1.0, 1, 0))
    tu = g.math("SUBTRACT", g.math("FRACT", g.mul(u, 4.0)), 0.5)
    tv = g.math("SUBTRACT", g.math("FRACT", g.add(g.mul(v, 4.0), 0.5)), 0.5)
    tl = g.new("ShaderNodeVectorMath", _operation="LENGTH", Vector=g.new("ShaderNodeCombineXYZ", X=tu, Y=tv).outputs[0]).outputs["Value"]
    hole = g.mr(tl, 0.028, 0.036, 1, 0)
    ring = g.math("SUBTRACT", g.mr(tl, 0.036, 0.07, 1, 0), hole)
    vor = g.new("ShaderNodeTexVoronoi", Vector=uv, Scale=85.0).outputs["Distance"]
    pit = g.math("POWER", g.mr(vor, 0.0, 0.11, 1, 0), 2.0)
    sm = g.new("ShaderNodeMapping", Vector=uv); sm.inputs["Scale"].default_value = (22.0, 0.7, 1.0)
    streak = g.mr(g.new("ShaderNodeTexNoise", Vector=sm.outputs[0], Scale=1.0, Detail=3.0).outputs["Fac"], 0.52, 0.78, 0, 1)
    inv_seam = g.math("SUBTRACT", 1.0, seam)
    height = g.add(g.mul(large, 0.45), g.mul(grain, 0.12), g.mul(brand, 0.07), g.mul(inv_seam, -0.25),
                   g.mul(hole, -0.7), g.mul(ring, 0.05), g.mul(pit, -0.18))
    alb = g.add(0.2, g.mul(large, 0.42), g.mul(grain, 0.07), g.mul(g.math("SUBTRACT", brand, 0.5), 0.07),
                g.mul(inv_seam, -0.1), g.mul(hole, -0.22), g.mul(pit, -0.1), g.mul(streak, -0.09))
    g.set(bsdf.inputs["Base Color"], alb)
    bump = g.new("ShaderNodeBump", Strength=0.7, Distance=0.02, Height=height)
    g.set(bsdf.inputs["Normal"], bump.outputs["Normal"])
    bsdf.inputs["Roughness"].default_value = 0.9


def floor(g, bsdf):
    uv = g.new("ShaderNodeTexCoord").outputs["UV"]
    large = g.new("ShaderNodeTexNoise", Vector=uv, Scale=3.0, Detail=8.0, Roughness=0.55).outputs["Fac"]
    vc = g.new("ShaderNodeTexVoronoi", Vector=uv, Scale=150.0).outputs["Color"]
    r = g.new("ShaderNodeSeparateColor", Color=vc).outputs[0]
    speck = g.add(g.mul(g.mr(r, 0.86, 1.0, 0, 1), 0.22), g.mul(g.mr(r, 0.0, 0.1, 1, 0), -0.12))
    tr = g.new("ShaderNodeTexNoise", Vector=uv, Scale=2.2, Detail=3.0, Distortion=2.5).outputs["Fac"]
    trowel = g.mr(tr, 0.35, 0.7, 0, 1)
    alb = g.add(0.16, g.mul(large, 0.2), speck, g.mul(trowel, 0.05))
    g.set(bsdf.inputs["Base Color"], alb)
    g.set(bsdf.inputs["Roughness"], g.add(0.18, g.mul(trowel, 0.42), g.mul(large, 0.15)))
    bump = g.new("ShaderNodeBump", Strength=0.25, Distance=0.01, Height=g.add(g.mul(large, 0.2), g.mul(speck, 0.3)))
    g.set(bsdf.inputs["Normal"], bump.outputs["Normal"])


bake_set("concrete_wall", wall, [("albedo", "DIFFUSE", "sRGB"), ("normal", "NORMAL", "Non-Color")])
bake_set("concrete_floor", floor, [("albedo", "DIFFUSE", "sRGB"), ("normal", "NORMAL", "Non-Color"), ("rough", "ROUGHNESS", "Non-Color")])

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "kit.blend"))
print("done")
