"""What it leaves behind: an opened chest, ribs, viscera, threads. Tasteful means the torch finds it, and it means something."""
import math, random
import bpy, numpy as np
from mathutils import Vector, noise
import mats
from kit import tube
from human import displace, mesh
def opening(at, r, ragged=.35):
    """Cuts body faces inside an uneven ellipsoid (figure space)."""
    at, r = np.array(at), np.array(r)
    def cut(P, faces):
        keep = []
        for f in faces:
            c = P[f].mean(0); d = np.linalg.norm((c - at) / r); 
            if d > 1 + (noise.noise(Vector(c * 22))) * ragged: keep.append(f)
        return keep
    cut.at, cut.reach = at, float(max(r)) * 1.6; return cut
def blob(at, r, mat, squash=(1, 1, 1), n=.012, size=.05, rot=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=r, location=at, rotation=(0, 0, rot)); o = bpy.context.object; o.scale = squash; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); displace(o, size, n); return o
def cage(at, up, across, out, mat, n=6, w=.135, d=.10, gap=.027, broken=(), spread=0, r=.0062):
    """Ribs round a hollow. up: toward the head, across: toward one arm, out: toward the ceiling."""
    at, up, across, out = map(Vector, (at, up, across, out)); obs = []
    for i in range(n):
        for s in (-1, 1):
            k = 1 - .1 * abs(i - 2.2) / 2; pts = []; end = .55 if (i, s) in broken else 1
            for j in range(12):
                a = math.radians(-60 + 140 * end * j / 11); lift = spread * (j / 11) ** 2
                pts.append(at + up * ((i - n / 2) * gap + .012 * j / 11) + across * s * (w * k * math.cos(a) + lift) + out * (d * k * math.sin(a) + lift * .55))
            obs.append(tube(pts, r, mat, taper=lambda t: 1.05 - .35 * t))
    return obs
def coils(at, size, mat, seed=1, n=3, r=.017, turns=26):
    random.seed(seed); obs = []; at = Vector(at)
    for k in range(n):
        p = [at + Vector((random.uniform(-1, 1) * size[0], random.uniform(-1, 1) * size[1], random.uniform(0, 1) * size[2])) for _ in range(turns)]
        for i in range(1, turns): p[i] = p[i - 1].lerp(p[i], .5)
        o = tube(p, r, mat); obs.append(o)
    return obs
def threads(a, b, mat, n=14, spread=.05, r=.0016, seed=1, sag=.05):
    """The lodger's roots: fine cords from one place to another."""
    random.seed(seed); a, b = Vector(a), Vector(b); obs = []
    for i in range(n):
        o1, o2 = (Vector([random.gauss(0, spread * k) for _ in range(3)]) for k in (.5, 1)); m = [a.lerp(b, t) + Vector([random.gauss(0, spread * .7) for _ in range(3)]) - Vector((0, 0, sag * math.sin(math.pi * t))) for t in (.25, .5, .75)]
        obs.append(tube([a + o1, *m, b + o2], r * random.uniform(.5, 1.8), mat, res=3, taper=lambda t: 1.4 - t))
    return obs
