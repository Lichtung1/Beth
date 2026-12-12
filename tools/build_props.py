"""Packs downloaded prop models (.glb) into the two things the site loads:
     models/props.json   every prop as plain triangles, sized in metres, standing on y = 0, centred
     textures/props.png  one small shared texture sheet (each prop's picture cut down hard, PS1 size)
   Run:   python3 tools/build_props.py /path/to/folder/of/glb/files      then   python3 tools/embed_assets.py
   To add a prop: download a .glb, add a line to PROPS below, run both. `size` is its longest side in metres,
   `cell` the pixels it gets on the sheet (32-256), `sat` how much of its own colour it keeps (the palette is
   blue / silver / grey, so most things are drained), `rot` turns it (degrees about x, y, z) before it is stood up.
   Needs: pillow, numpy."""
import sys, os, json, struct, base64, io, math
import numpy as np
from PIL import Image, ImageEnhance

PROPS = [
    # name          file                                      size  cell  options
    ("candle",   "psx_candle.glb",                            0.30,  64, dict(sat=0.75, tint=(1.0, 0.97, 0.9))),
    ("ram",      "low_poly-_old_ram_stick.glb",               0.42,  48, dict(sat=0.3)),
]
SHEET = 256, 128
DRAIN = 0.55            # default share of its own colour a prop keeps
COOL = (0.93, 0.97, 1.0)  # everything leans slightly blue

CT = {5120: ("b", 1), 5121: ("B", 1), 5122: ("h", 2), 5123: ("H", 2), 5125: ("I", 4), 5126: ("f", 4)}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

def load(path):
    with open(path, "rb") as f:
        f.read(12); n, _ = struct.unpack("<II", f.read(8)); j = json.loads(f.read(n))
        n, _ = struct.unpack("<II", f.read(8)); bin_ = f.read(n)
    return j, bin_

def accessor(j, b, i):
    a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]; fmt, sz = CT[a["componentType"]]; nc = NC[a["type"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0); stride = bv.get("byteStride", sz * nc)
    if stride == sz * nc: arr = np.frombuffer(b, dtype=np.dtype(fmt).newbyteorder("<"), count=a["count"] * nc, offset=off).reshape(a["count"], nc)
    else: arr = np.stack([np.frombuffer(b, dtype=np.dtype(fmt).newbyteorder("<"), count=nc, offset=off + k * stride) for k in range(a["count"])])
    arr = arr.astype(np.float64 if fmt == "f" else np.int64)
    if a.get("normalized") and fmt != "f": arr = arr / {1: 255.0, 2: 65535.0}[sz]
    return arr

def node_matrix(n):
    if "matrix" in n: return np.array(n["matrix"], dtype=np.float64).reshape(4, 4).T
    t = n.get("translation", [0, 0, 0]); q = n.get("rotation", [0, 0, 0, 1]); s = n.get("scale", [1, 1, 1])
    x, y, z, w = q
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4); M[:3, :3] = R * np.array(s); M[:3, 3] = t
    return M

def image(j, b, tex_index):
    src = j["textures"][tex_index]["source"]; im = j["images"][src]; bv = j["bufferViews"][im["bufferView"]]
    o = bv.get("byteOffset", 0)
    return Image.open(io.BytesIO(b[o:o + bv["byteLength"]])).convert("RGBA")

def gather(j, b, only_mesh=None):
    """every triangle in the file, in world space: list of (pos, nrm, uv, idx, material index)"""
    out = []
    def walk(ni, M):
        n = j["nodes"][ni]; M = M @ node_matrix(n)
        if "mesh" in n and (only_mesh is None or n["mesh"] == only_mesh):
            for pr in j["meshes"][n["mesh"]]["primitives"]:
                if pr.get("mode", 4) != 4: continue
                at = pr["attributes"]; p = accessor(j, b, at["POSITION"])
                nr = accessor(j, b, at["NORMAL"]) if "NORMAL" in at else np.zeros_like(p)
                uv = accessor(j, b, at["TEXCOORD_0"]) if "TEXCOORD_0" in at else np.zeros((len(p), 2))
                idx = accessor(j, b, pr["indices"]).reshape(-1) if "indices" in pr else np.arange(len(p))
                p = (M[:3, :3] @ p.T).T + M[:3, 3]
                N = np.linalg.inv(M[:3, :3]).T; nr = (N @ nr.T).T; ln = np.linalg.norm(nr, axis=1, keepdims=True); nr = nr / np.where(ln > 1e-9, ln, 1)
                if np.linalg.det(M[:3, :3]) < 0: idx = idx.reshape(-1, 3)[:, ::-1].reshape(-1)
                out.append((p, nr, uv, idx, pr.get("material")))
        for c in n.get("children", []): walk(c, M)
    for r in j["scenes"][j.get("scene", 0)]["nodes"]: walk(r, np.eye(4))
    return out

def rot(deg):
    rx, ry, rz = [math.radians(d) for d in deg]
    X = np.array([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]])
    Y = np.array([[math.cos(ry), 0, math.sin(ry)], [0, 1, 0], [-math.sin(ry), 0, math.cos(ry)]])
    Z = np.array([[math.cos(rz), -math.sin(rz), 0], [math.sin(rz), math.cos(rz), 0], [0, 0, 1]])
    return Z @ Y @ X

def own_cover(n):
    """the record's sleeve: nothing borrowed. Black, the mark, a line of type."""
    im = Image.new("RGBA", (n, n), (34, 40, 54, 255)); px = im.load()
    for y in range(n):
        for x in range(n):
            if abs(x - n // 2) <= n // 40 and n * 0.2 < y < n * 0.8: px[x, y] = (236, 242, 250, 255)
            if abs(y - int(n * 0.62)) <= n // 40 and n * 0.3 < x < n * 0.7: px[x, y] = (236, 242, 250, 255)
            if (x < 2 or y < 2 or x >= n - 2 or y >= n - 2): px[x, y] = (150, 160, 178, 255)
    return im

def main(src):
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    sheet = Image.new("RGBA", SHEET, (0, 0, 0, 0)); sheet.paste((255, 255, 255, 255), (0, 0, 4, 4))   # a white corner for untextured faces
    sx, sy, rowh = 6, 0, 0; props, credits = {}, {}
    for name, fn, size, cell, o in sorted(PROPS, key=lambda q: -q[3]):      # biggest pictures first: they pack tighter
        j, b = load(os.path.join(src, fn)); ex = j.get("asset", {}).get("extras", {})
        credits[name] = dict(title=ex.get("title"), author=ex.get("author"), license=ex.get("license"), source=ex.get("source"))
        prims = gather(j, b, o.get("mesh"))
        # one sheet cell per texture this prop uses; flat-coloured materials go into the vertex colours
        mats = j.get("materials", []); texcell = {}; P, N, UV, C, I = [], [], [], [], []; base = 0
        used = sorted(set(m for *_, m in prims if m is not None))
        def tex_of(m):
            mt = mats[m]; pbr = mt.get("pbrMetallicRoughness", {}); sg = mt.get("extensions", {}).get("KHR_materials_pbrSpecularGlossiness", {})
            t = pbr.get("baseColorTexture", sg.get("diffuseTexture")); f = pbr.get("baseColorFactor", sg.get("diffuseFactor", [1, 1, 1, 1]))
            return (t["index"] if t else None), f
        texs = sorted(set(tex_of(m)[0] for m in used if tex_of(m)[0] is not None))
        sub = max(16, int(cell / math.ceil(math.sqrt(max(1, len(texs))))))
        for ti in texs:
            # the part of the picture the model actually uses
            uvs = np.concatenate([uv[np.unique(idx)] for (_, _, uv, idx, m) in prims if m is not None and tex_of(m)[0] == ti])
            u0, v0 = np.clip(uvs.min(0), 0, 1); u1, v1 = np.clip(uvs.max(0), 0, 1)
            im = own_cover(256) if o.get("own_art") else image(j, b, ti)
            W, H = im.size; box = (int(u0 * W), int(v0 * H), max(int(u0 * W) + 1, int(math.ceil(u1 * W))), max(int(v0 * H) + 1, int(math.ceil(v1 * H))))
            im = im.crop(box); asp = im.size[0] / im.size[1]
            w, h = (sub, max(8, int(round(sub / asp)))) if asp >= 1 else (max(8, int(round(sub * asp))), sub)
            im = im.resize((w, h), Image.LANCZOS)
            a = im.getchannel("A"); rgb = ImageEnhance.Color(im.convert("RGB")).enhance(o.get("sat", DRAIN))
            t = o.get("tint", COOL); rgb = Image.merge("RGB", [ch.point(lambda v, k=k: min(255, int(v * k))) for ch, k in zip(rgb.split(), t)])
            rgb = rgb.quantize(colors=48, dither=Image.FLOYDSTEINBERG).convert("RGB")          # a short palette, like a painted PS1 texture
            a = a.point(lambda v: 255 if v > 110 else 0) if o.get("alpha") else a.point(lambda v: 255)
            im = Image.merge("RGBA", (*rgb.split(), a))
            if sx + w + 2 > SHEET[0]: sx, sy, rowh = 0, sy + rowh + 2, 0
            if sy + h + 2 > SHEET[1]: raise SystemExit("sheet full: make SHEET bigger or cells smaller")
            # one pixel of gutter all round, repeating the edge, so neighbours never bleed in
            g = Image.new("RGBA", (w + 2, h + 2)); g.paste(im.resize((w + 2, h + 2), Image.NEAREST), (0, 0)); g.paste(im, (1, 1)); sheet.paste(g, (sx, sy))
            texcell[ti] = (sx + 1, sy + 1, w, h, u0, v0, max(1e-6, u1 - u0), max(1e-6, v1 - v0)); sx += w + 2; rowh = max(rowh, h + 2)
        for (p, nr, uv, idx, m) in prims:
            ti, f = tex_of(m) if m is not None else (None, [1, 1, 1, 1])
            if ti is None: uv2 = np.tile([2.0 / SHEET[0], 2.0 / SHEET[1]], (len(p), 1)); col = np.tile(np.array(f[:3]) ** (1 / 2.2), (len(p), 1))
            else:
                x, y, w, h, u0, v0, du, dv = texcell[ti]
                uu = np.clip((uv[:, 0] - u0) / du, 0, 1); vv = np.clip((uv[:, 1] - v0) / dv, 0, 1)
                uv2 = np.stack([(x + 0.5 + uu * (w - 1)) / SHEET[0], (y + 0.5 + vv * (h - 1)) / SHEET[1]], 1); col = np.tile(np.array(f[:3]) ** (1 / 2.2), (len(p), 1))
            P.append(p); N.append(nr); UV.append(uv2); C.append(col); I.append(idx + base); base += len(p)
        P, N, UV, C, I = np.concatenate(P), np.concatenate(N), np.concatenate(UV), np.concatenate(C), np.concatenate(I)
        if o.get("rot"): R = rot(o["rot"]); P = (R @ P.T).T; N = (R @ N.T).T
        # glTF is right-handed, the site left-handed: mirror z and turn the triangles round
        P[:, 2] *= -1; N[:, 2] *= -1; I = I.reshape(-1, 3)[:, ::-1].reshape(-1)
        lo, hi = P.min(0), P.max(0); k = size / (hi - lo).max()
        P = (P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * k
        enc = lambda a, t: base64.b64encode(np.ascontiguousarray(a, dtype=t).tobytes()).decode()
        flat = bool(np.abs(C - 1).max() > 0.01)
        props[name] = dict(n=len(P), size=[round(float(v), 4) for v in (hi - lo) * k], p=enc(P, "<f4"), nr=enc(np.clip(np.round(N * 127), -127, 127), "i1"), uv=enc(UV, "<f4"), i=enc(I, "<u2" if len(P) < 65536 else "<u4"), wide=len(P) >= 65536)
        if flat: props[name]["c"] = enc(np.clip(np.round(C * 255), 0, 255), "u1")
        print(f"{name:10s} {len(I)//3:6d} tris {len(P):6d} verts  size {props[name]['size']}  textures {len(texs)}")
    os.makedirs(os.path.join(root, "models"), exist_ok=True)
    json.dump(dict(sheet=list(SHEET), props=props, credits=credits), open(os.path.join(root, "models", "props.json"), "w"))
    sheet.save(os.path.join(root, "textures", "props.png"))
    print("sheet used down to row", sy + rowh, "of", SHEET[1])

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
