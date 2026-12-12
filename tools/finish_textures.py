"""Turns the raw Blender bakes (textures/raw_*.png) into seamless tiles for the site.
   python3 tools/finish_textures.py      (needs numpy + Pillow)"""
import os, numpy as np
from PIL import Image
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "textures")
load = lambda n: np.asarray(Image.open(os.path.join(T, f"raw_{n}.png")).convert("RGB")).astype(np.float32) / 255

def fix_edges(a):
    a = a.copy(); a[0] = a[1]; a[-1] = a[-2]; a[:, 0] = a[:, 1]; a[:, -1] = a[:, -2]; return a

def seamless(a):
    """Cross-fade with a half-offset copy: edges come from the copy, whose own seam sits in the middle."""
    n = a.shape[0]; h = n // 2
    r = np.roll(np.roll(a, h, 0), h, 1)
    x = np.abs(np.linspace(-1, 1, n))
    w1 = np.clip((1 - x) / 0.35, 0, 1)
    w = np.minimum(w1[None, :], w1[:, None])[..., None]
    w = w * w * (3 - 2 * w)
    return a * w + r * (1 - w)

def renorm(nm, k=1.0):
    v = nm * 2 - 1; v[..., :2] *= k; v[..., 2] = np.clip(v[..., 2], 0.05, 1)
    v /= np.linalg.norm(v, axis=-1, keepdims=True); return v * 0.5 + 0.5

def save(a, name, q=90):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(T, name), quality=q)

# wall
alb = seamless(fix_edges(load("concrete_wall_albedo")))
m = alb.mean(); alb = (alb - m) * 1.7 + m
save(alb, "wall_albedo.jpg", 88)
save(renorm(seamless(fix_edges(load("concrete_wall_normal"))), 1.3), "wall_normal.jpg", 92)

# floor + slab joints at the tile edge
alb = seamless(fix_edges(load("concrete_floor_albedo"))); nm = renorm(seamless(fix_edges(load("concrete_floor_normal"))), 4.0)
ro = seamless(fix_edges(load("concrete_floor_rough")))
n = alb.shape[0]; j = np.zeros((n, n), bool); j[:3] = j[-3:] = True; j[:, :3] = j[:, -3:] = True
alb[j] *= 0.35; ro[j] = 0.95
nm[:4, :, :] = [0.5, 0.25, 0.9]; nm[-4:, :, :] = [0.5, 0.75, 0.9]; nm[:, :4, :] = [0.25, 0.5, 0.9]; nm[:, -4:, :] = [0.75, 0.5, 0.9]
save(alb, "floor_albedo.jpg", 88); save(nm, "floor_normal.jpg", 92); save(1 - ro, "floor_gloss.jpg", 88)
print("ok")
