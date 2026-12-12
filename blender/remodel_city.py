"""Remodels the outside INSIDE blender/world.blend: replaces the objects `far` (the city) and `farWin` (its black
   windows and slits) with a new city, and joins new detail into `church`. Everything it makes is ordinary mesh:
   keep editing it by hand afterwards. Run:  blender -b blender/world.blend -P blender/remodel_city.py
   then blender/export_world.py and tools/embed_assets.py.   (Re-running rebuilds far/farWin and adds the church
   detail again, so run it on a world.blend that has not had it yet, or delete the object `church_detail` parts first.)
   Positions below are in the GAME's axes (x right, y up, z forward into the church); G() turns them into Blender's."""
import bpy, math, random
R = random.Random(2049)
G = lambda x, y, z: (-x, -z, y)

class Mesh:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def prism(s, pts, y0, y1, top=1.0, bot=1.0, dark=0.72, light=1.0, cx=None, cz=None):
        """a footprint (x, z points) pulled up from y0 to y1; top/bot scale it about its middle (taper, batter).
           painted darker at the foot (dark) than at the head (light)."""
        a = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
        if a < 0: pts = pts[::-1]
        mx = sum(p[0] for p in pts) / len(pts) if cx is None else cx; mz = sum(p[1] for p in pts) / len(pts) if cz is None else cz
        n, b = len(pts), len(s.v)
        for p in pts: s.v.append(G(mx + (p[0] - mx) * bot, y0, mz + (p[1] - mz) * bot)); s.c.append(dark)
        for p in pts: s.v.append(G(mx + (p[0] - mx) * top, y1, mz + (p[1] - mz) * top)); s.c.append(light)
        for i in range(n): j = (i + 1) % n; s.f.append((b + i, b + j, b + n + j, b + n + i))
        s.f.append(tuple(b + n + i for i in range(n))); s.f.append(tuple(b + i for i in reversed(range(n))))
    def rect(s, cx, cz, w, d, ry=0.0, ch=0.0):
        """footprint of a w x d rectangle turned ry, corners cut off by ch (0 = square corners)"""
        hw, hd = w / 2, d / 2
        loc = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)] if ch <= 0 else [(-hw + ch, -hd), (hw - ch, -hd), (hw, -hd + ch), (hw, hd - ch), (hw - ch, hd), (-hw + ch, hd), (-hw, hd - ch), (-hw, -hd + ch)]
        c, q = math.cos(ry), math.sin(ry)
        return [(cx + c * x + q * z, cz - q * x + c * z) for x, z in loc]
    def box(s, cx, y0, cz, w, h, d, ry=0.0, ch=0.0, **k): s.prism(s.rect(cx, cz, w, d, ry, ch), y0, y0 + h, **k)
    def beam(s, a, b, w, h, dark=0.8, light=0.95):
        """a straight member from point a to point b (x, y, z each), w wide and h deep: ramps, bridges, decks"""
        dx, dz = b[0] - a[0], b[2] - a[2]; L = math.hypot(dx, dz) or 1; nx, nz = -dz / L * w / 2, dx / L * w / 2; base = len(s.v)
        for p in (a, b):
            for sx, sy in ((-1, -h), (1, -h), (1, 0), (-1, 0)): s.v.append(G(p[0] + nx * sx, p[1] + sy, p[2] + nz * sx)); s.c.append(dark if sy else light)
        q = base
        s.f += [(q, q + 1, q + 2, q + 3), (q + 7, q + 6, q + 5, q + 4), (q, q + 4, q + 5, q + 1), (q + 1, q + 5, q + 6, q + 2), (q + 2, q + 6, q + 7, q + 3), (q + 3, q + 7, q + 4, q)]
    def build(s, name, col):
        old = bpy.data.objects.get(name)
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); me.update()
        ca = me.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
        for i, l in enumerate(me.loops): g = s.c[l.vertex_index]; ca.data[i].color = (g, g, g, 1)
        me.color_attributes.active_color = ca
        if old: om = old.data; old.data = me; old.name = name; bpy.data.meshes.remove(om); return old
        o = bpy.data.objects.new(name, me); col.objects.link(o); return o

far, win = Mesh(), Mesh()
loc = lambda cx, cz, ry: (lambda lx, lz: (cx + math.cos(ry) * lx + math.sin(ry) * lz, cz - math.sin(ry) * lx + math.cos(ry) * lz))   # local -z faces where ry points you

def shafts(cx, cz, ry, h, n=4, box=True):
    """a cluster of plain chamfered shafts of different heights, black slits where they meet, one battered foot,
       a closed box hung off one flank on a corbel, masts on top"""
    at = loc(cx, cz, ry); lx = -n * 3.6; first = True
    for k in range(n):
        w, d, hh, lz = 6 + R.random() * 4, 9 + R.random() * 7, h * (0.6 + R.random() * 0.5), (R.random() - 0.5) * 5
        x, z = at(lx + w / 2, lz); far.box(x, -3, z, w, hh + 3, d, ry, ch=1.1, dark=0.62)
        far.box(x, hh, z, w - 1.6, 2.2, d - 1.6, ry, dark=0.8, light=0.85)                                   # a set-back cap
        if not first: sx, sz = at(lx - 0.1, lz - d / 2 + 0.25); win.box(sx, hh * 0.1, sz, 0.9, hh * 0.78, 0.7, ry)
        if k == 1: bx, bz = at(lx + w / 2, lz - d / 2 - 1.2); far.box(bx, -3, bz, w * 0.9, hh * 0.45, 5.5, ry, top=0.45, bot=1.35, dark=0.55, light=0.8)
        if R.random() < 0.6: mx, mz = at(lx + w / 2, lz); far.box(mx, hh + 2, mz, 0.35, 8 + R.random() * 12, 0.35, ry)
        lx += w + 0.25; first = False
    if box:
        sg = R.choice((-1, 1)); bw, by = 10 + R.random() * 5, h * (0.45 + R.random() * 0.25); x, z = at(sg * (n * 3.6 + bw * 0.25), -4)
        far.box(x, by, z, bw, h * 0.2, 10, ry, ch=0.6, dark=0.7); far.box(x, by - 5, z + 0, bw * 0.7, 5, 8, ry, top=1.35, bot=0.5, dark=0.5, light=0.7)   # the box, and the corbel under it
        for q in range(6): wx, wz = at(sg * (n * 3.6 + bw * 0.25) - 2.4 + (q % 3) * 2.4, -9.05); win.box(wx, by + h * 0.1 - (q // 3) * 2.8, wz, 1.3, 1.3, 0.5, ry)

def stacked(cx, cz, ry, h, n=4, length=22):
    """a core with long boxes cantilevered off it at different heights (a black band of window along each, a roof
       slab that oversails), ramps running diagonally from one to the next, a stair tower beside the core"""
    at = loc(cx, cz, ry); far.box(cx, -3, cz, 9, h + 3, 10, ry, ch=0.8, dark=0.6); x, z = at(6.5, 3.5); far.box(x, -3, z, 4.5, h * 0.84, 4.5, ry, dark=0.6)
    prev = None
    for k in range(n):
        sg = 1 if k % 2 else -1; L = length * (0.75 + R.random() * 0.5); y = h * (0.2 + 0.68 * k / max(1, n - 1)); lx, lz = sg * (L / 2 + 1.5), -3 - R.random() * 5
        x, z = at(lx, lz); far.box(x, y, z, L, 6.4, 9.5, ry, dark=0.66, light=0.9); far.box(x, y + 6.4, z, L + 1.8, 0.9, 10.8, ry, dark=0.9)
        far.box(x, y - 1.2, z, L * 0.5, 1.2, 6, ry, top=1.6, bot=0.7, dark=0.5, light=0.66)                                  # a haunch under it
        wx, wz = at(lx, lz - 4.85); win.box(wx, y + 3.2, wz, L * 0.84, 1.7, 0.5, ry); ex, ez = at(lx + sg * (L / 2 + 0.05), lz); win.box(ex, y + 3.2, ez, 0.5, 1.7, 7, ry)
        if prev is not None:
            a = at(-sg * 7, lz - 1.5); b = at(sg * 7, lz - 1.5); far.beam((a[0], prev + 1, a[1]), (b[0], y + 1, b[1]), 3.6, 1.3, dark=0.6, light=0.82)
        prev = y
    for q in (-1, 1): px, pz = at(q * 3, -9); far.box(px, -3, pz, 1.6, h * 0.2 + 3, 1.6, ry, dark=0.55, light=0.75)          # two props under the lowest box

def pier(x, z, ry, h, w=6):
    """a flared pier with a slot up its face, after the viaduct photograph"""
    far.box(x, -3, z, w, h * 0.72 + 3, 4.4, ry, top=0.78, bot=1.12, ch=0.7, dark=0.58, light=0.8); far.box(x, h * 0.72, z, w * 0.78, h * 0.28, 3.5, ry, top=2.1, bot=1.0, ch=0.5, dark=0.8)
    at = loc(x, z, ry); sx, sz = at(0, -2.3); win.box(sx, h * 0.06, sz, 0.8, h * 0.6, 0.5, ry)

def deck(pts, w, wall=1.5):
    for a, b in zip(pts, pts[1:]):
        far.beam(a, b, w, 3.2, dark=0.55, light=0.85); far.beam((a[0], a[1] - 3.2, a[2]), (b[0], b[1] - 3.2, b[2]), w * 0.42, 1.6, dark=0.5, light=0.55)
        dx, dz = b[0] - a[0], b[2] - a[2]; L = math.hypot(dx, dz); nx, nz = -dz / L * w / 2, dx / L * w / 2
        for q in (-1, 1): far.beam((a[0] + nx * q, a[1] + wall, a[2] + nz * q), (b[0] + nx * q, b[1] + wall, b[2] + nz * q), 0.5, wall, dark=0.85)

# ---- behind you: THE WALL. A dam of a thing right across the back of the forecourt, buttressed, slit, a walk along
# its top; two clusters stand up out of it.
far.box(0, -3, -66, 190, 41, 7, 0, top=0.75, bot=1.0, dark=0.55, light=0.82); far.box(0, 38, -66, 194, 1.6, 9, 0, dark=0.9)
for i in range(-5, 6):
    x = i * 17.0; far.box(x, -3, -61.5, 4.6, 36, 6, 0, top=0.35, bot=1.3, dark=0.5, light=0.78)
    if i % 2: win.box(x + 8.5, 20, -62.9, 1.0, 9, 0.5); win.box(x + 8.5, 8, -62.75, 1.0, 5, 0.5)
shafts(-34, -76, 0, 118, 5); shafts(40, -78, 0, 150, 4); shafts(4, -92, 0, 96, 3, box=False)
# ---- left: boxes on a core, close; right: a cluster with its hung box, close
stacked(-60, -22, -math.pi / 2, 92, 5, 24); stacked(-66, 14, -math.pi / 2 + 0.25, 64, 3, 18)
shafts(60, -18, math.pi / 2, 104, 5); stacked(70, 22, math.pi / 2 - 0.2, 78, 4, 20)
# ---- behind the church, against the glow: twin giants either side of the axis tied by a bridge, a needle between
for sg in (-1, 1):
    far.box(sg * 36, -3, 88, 15, 158, 18, 0, ch=2.2, dark=0.55); far.box(sg * 36, 155, 88, 11, 9, 13, 0, dark=0.8); far.box(sg * 27.5, -3, 88, 3, 120, 22, 0, top=0.6, bot=1.2, dark=0.5)
    win.box(sg * 36, 20, 78.9, 1.2, 110, 0.6); win.box(sg * 31.5, 60, 78.9, 0.8, 60, 0.6)
far.beam((-29, 104, 88), (29, 104, 88), 8, 5, dark=0.6); far.beam((-29, 62, 90), (29, 62, 90), 5, 3, dark=0.6); win.box(0, 100.2, 83.9, 44, 1.6, 0.5)
far.box(0, -3, 124, 9, 200, 9, math.pi / 4, top=0.25, bot=1.0, dark=0.6)
# ---- the far ring, thinner as it goes
for i in range(14):
    a = (i + R.random() * 0.7) / 14 * math.tau; d = 92 + R.random() * 26; x, z = math.sin(a) * d, -6 + math.cos(a) * d
    if abs(x) < 46 and z > 40: continue
    (shafts if R.random() < 0.55 else stacked)(x, z, a, 70 + R.random() * 80, 3 + int(R.random() * 2))
# ---- the pylons the power lines hang from (their places and arm heights are fixed by the cables in church.js)
for px, pz, ph in ((-41, 24, 96), (45, 38, 82)):
    for q in (-1, 1): far.box(px + q * 3.4, -2, pz, 2.4, ph + 2, 7, 0, top=0.7, bot=1.25, ch=0.5, dark=0.55)
    for k in (0.28, 0.5, 0.72, 0.94): far.box(px, ph * k - 0.8, pz, 15 + k * 5, 1.6, 3, 0, top=1.0, bot=0.8, dark=0.7)
    far.box(px, ph, pz, 0.5, 22, 0.5)
# ---- the viaducts: the upper one straight (lights travel along it, church.js), the lower one sweeping in a curve
deck([(-130, 66, 58), (140, 66, -66)], 12)
for d0 in range(20, 290, 46):
    x, z = -130 + 270 * d0 / 297.1, 58 - 124 * d0 / 297.1
    if not (abs(x) < 49 and -49 < z < 52): pier(x, z, math.atan2(270, -124) + math.pi / 2, 63)
arc = [(-170 + 340 * t, 44 + 6 * math.sin(t * math.pi), -112 + 70 * math.sin(t * math.pi) + 26 * t) for t in [i / 14 for i in range(15)]]
deck(arc, 10)
for i in (1, 3, 5, 9, 11, 13):
    p = arc[i]
    if not (abs(p[0]) < 49 and -49 < p[2] < 52): pier(p[0], p[2], math.atan2(arc[i + 1][0] - arc[i - 1][0], arc[i + 1][2] - arc[i - 1][2]) + math.pi / 2, p[1] - 3.2)

chapel = bpy.data.collections["chapel"]
far.build("far", chapel); win.build("farWin", chapel)

# ---- THE CHURCH: joined into the object `church`. Fins down the front that step up toward the cross like ranks of
# pipes, a cornice, ribs down the flanks of the body, bands and a crown on the bell tower.
ch = Mesh()
for sg in (-1, 1):
    for i, x in enumerate((3.75, 4.35, 4.95, 6.95, 7.6, 8.25, 8.9, 10.2, 10.9, 11.6)):
        top = 18.4 - i * 0.95 + (0.5 if i % 2 else 0); ch.box(sg * x, 7.2 + (i % 3) * 0.9, 8.82, 0.3, top - 7.2 - (i % 3) * 0.9, 0.75, dark=0.62)
    ch.box(sg * 12.3, 0, 9.0, 0.9, 21.5, 1.8, top=0.8, bot=1.0, dark=0.6)                                    # corner piers
    for z in range(12, 45, 3): ch.box(sg * 9.25, 9, z, 0.5, 8.4, 0.45, dark=0.7)                              # ribs on the body, above the shoulders
    ch.box(sg * 9.3, 16.9, 28, 0.9, 0.5, 36, dark=0.85)
ch.box(0, 19.0, 9.3, 25.6, 0.55, 2.2, dark=0.8); ch.box(0, 16.6, 8.95, 3.2, 0.4, 0.9, dark=0.8)                 # cornice; a sill over the cross
for y in (9, 18, 27): ch.box(15.25, y, 6, 4.1, 0.45, 4.6, dark=0.8)                                           # tower bands
for qx in (-1, 1):
    for qz in (-1, 1): ch.box(15.25 + qx * 1.5, 36, 6 + qz * 1.75, 0.5, 5.5, 0.5, top=0.5, dark=0.75)         # tower crown
det = ch.build("church_detail", chapel)
church = bpy.data.objects["church"]
bpy.ops.object.select_all(action="DESELECT"); det.select_set(True); church.select_set(True); bpy.context.view_layer.objects.active = church; bpy.ops.object.join()
bpy.ops.wm.save_mainfile()
print("city: far %d faces, farWin %d faces; church detail joined" % (len(far.f), len(win.f)))
