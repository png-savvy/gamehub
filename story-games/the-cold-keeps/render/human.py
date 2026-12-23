"""People, alive and otherwise. A figure is MakeHuman's CC0 base mesh, shaped, posed with its rig, then dressed and wounded.
person('IDRIS', at=(x, y, z), turn=deg, pose={bone: (rx, ry, rz)}, ...) -> dict of objects. Metres, Z up, facing -Y at turn 0."""
import json, math, random
from functools import lru_cache
from pathlib import Path
import bpy, numpy as np
from mathutils import Matrix, Vector, noise
import mats

H = Path(__file__).resolve().parent / 'assets' / 'human'

@lru_cache
def base():
    V, F, G, g = [], [], [], ''
    for ln in (H / 'base.obj').read_text().splitlines():
        p = ln.split()
        if not p: continue
        if p[0] == 'v': V.append([float(x) for x in p[1:4]])
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f': F.append([int(x.split('/')[0]) - 1 for x in p[1:]]); G.append(g)
    return np.array(V), F, G
@lru_cache
def target(n):
    a = np.array([[float(x) for x in ln.split()] for ln in (H / f'{n}.target').read_text().splitlines() if ln and ln[0] != '#']).reshape(-1, 4)
    return a[:, 0].astype(int), a[:, 1:4]
@lru_cache
def rig():
    r = json.loads((H / 'rig.json').read_text()); w = json.loads((H / 'weights.json').read_text())['weights']
    return r['bones'], r['joints'], {b: (np.array([x[0] for x in l], int), np.array([x[1] for x in l])) for b, l in w.items() if l}

CAST = {
    # race mix, sex, age 0 young..1 old, weight, muscle, skin, coat, trousers
    'NELL':     dict(race={'caucasian': .5, 'african': .5}, sex='female', age=.3, weight='average', muscle='average', skin=(.42, .25, .17)),
    'IDRIS':    dict(race={'african': 1}, sex='male', age=.45, weight='average', muscle='max', skin=(.17, .085, .05), coat=(.55, .30, .02), beard=(.05, .045, .045)),
    'TAM':      dict(race={'caucasian': .6, 'asian': .4}, sex='male', age=.0, weight='min', muscle='average', skin=(.62, .40, .30), coat=(.42, .03, .02)),
    'HALLORAN': dict(race={'caucasian': 1}, sex='female', age=.85, weight='min', muscle='min', skin=(.60, .42, .35), coat=(.20, .21, .19)),
    'DEAD1':    dict(race={'caucasian': 1}, sex='male', age=.6, weight='max', muscle='average', skin=(.50, .42, .40), coat=(.09, .13, .20)),
    'DEAD2':    dict(race={'asian': .5, 'caucasian': .5}, sex='male', age=.3, weight='average', muscle='average', skin=(.50, .43, .38), coat=(.12, .14, .08)),
    'DEAD3':    dict(race={'caucasian': 1}, sex='female', age=.5, weight='average', muscle='average', skin=(.56, .47, .45), coat=(.25, .16, .08)),
}

def deform(c, face):
    V = base()[0].copy()
    def add(n, k):
        if k: i, d = target(n); V[i] += d * k
    ages = [('young', 1 - c['age']), ('old', c['age'])]
    for a, k in ages:
        for r, m in c['race'].items(): add(f"{r}-{c['sex']}-{a}", k * m)
        add(f"{c['sex']}-{a}-{c['muscle']}muscle-{c['weight']}weight", k)
    for n, k in (face or {}).items(): add(n, k)
    return V

def pose_mesh(V, pose):
    bones, joints, weights = rig()
    J = {n: V[i].mean(0) for n, i in joints.items()}
    G = {}
    def glob(b):
        if b in G: return G[b]
        p = bones[b].get('parent'); M = glob(p) if p else np.eye(4)
        if b in pose:
            h = J[bones[b]['head']]; rx, ry, rz = (math.radians(a) for a in pose[b])
            R = np.array(Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X'))
            T = np.eye(4); T[:3, 3] = h; I = np.eye(4); I[:3, 3] = -h; M = M @ T @ R @ I
        G[b] = M; return M
    out = np.zeros_like(V); tot = np.zeros(len(V)); hv = np.c_[V, np.ones(len(V))]
    for b, (i, w) in weights.items(): out[i] += (hv[i] @ glob(b).T)[:, :3] * w[:, None]; tot[i] += w
    ok = tot > 1e-4; out[ok] /= tot[ok, None]; out[~ok] = V[~ok]
    return out, glob

def zone(names):
    _, _, w = rig(); z = np.zeros(len(base()[0]))
    for b, (i, k) in w.items():
        if any(b.startswith(n) for n in names): z[i] += k
    return z

TORSO, ARMS, LEGS, FEET, HEAD, HANDS = ('spine', 'breast', 'clavicle', 'shoulder', 'root', 'pelvis'), ('upperarm', 'lowerarm'), ('upperleg', 'lowerleg', 'pelvis', 'root'), ('foot', 'toe'), ('head', 'neck', 'jaw', 'or', 'eye', 'temporal', 'levator', 'special', 'risorius', 'tongue', 'oculi'), ('wrist', 'finger', 'metacarpal')

REST = [None]  # the unposed body, so quilting, zips and seams stay put however someone is lying
def mesh(name, V, faces, mat, smooth=True, sub=0):
    used = sorted({i for f in faces for i in f}); m = {v: k for k, v in enumerate(used)}
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(V[i]) for i in used], [], [[m[i] for i in f] for f in faces]); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if REST[0] is not None and len(REST[0]) == len(V): a = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', REST[0][used].ravel())
    if sub: s = ob.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = sub
    return ob
def clouds(name, size, depth=3):
    t = bpy.data.textures.new(name, 'CLOUDS'); t.noise_scale = size; t.noise_depth = depth; return t
def displace(ob, size, amt, mid=.5, depth=3):
    d = ob.modifiers.new('d', 'DISPLACE'); d.texture = clouds('n', size, depth); d.strength = amt; d.mid_level = mid; d.texture_coords = 'GLOBAL'; return d

def person(who, at=(0, 0, 0), turn=0, lie=None, pose=None, face=None, wear=('coat', 'trousers', 'boots'), gloves=True, hood=False, beanie=None, frost=0, blood=(), wet=0, pale=0, cut=None, lower=None, dead=False, coat=None, scale=1.0, eyes=True, seed=1, hidebrow=False, only=None, skinmat=None, nohair=False):
    c = CAST[who]; random.seed(seed)
    stand = {'upperarm01.L': (0, 0, -38), 'upperarm01.R': (0, 0, 38), 'lowerarm01.L': (-14, 0, 0), 'lowerarm01.R': (-14, 0, 0)}
    V0 = deform(c, face); V, glob = pose_mesh(V0, {**stand, **(pose or {})})
    REST[0] = np.c_[V0[:, 0], -V0[:, 2], V0[:, 1]] * .1
    # to Blender: metres, Z up, facing -Y; feet on the floor unless laid down
    P = np.c_[V[:, 0], -V[:, 2], V[:, 1]] * .1 * scale
    _, F, G = base(); body = [f for f, g in zip(F, G) if g == 'body']
    M = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z')
    bi = sorted({i for f in body for i in f})
    if lie: # (rx, ry, rz) in degrees about the hips
        hip = P[bi].mean(0); R = np.array((Matrix.Rotation(math.radians(lie[2]), 3, 'Z') @ Matrix.Rotation(math.radians(lie[1]), 3, 'Y') @ Matrix.Rotation(math.radians(lie[0]), 3, 'X')))
        P = (P - hip) @ R.T
    if lower is not False: P[:, 2] -= P[bi, 2].min()
    if lower: P[:, 2] += lower
    out = {'P': P, 'M': M, 'who': who}
    objs = []
    ei = [i for f, g in zip(F, G) if g == 'helper-l-eye' for i in f]; hd = zone(HEAD); hb = V0[[i for i in bi if hd[i] > .5]]
    hair_ = {'HALLORAN': (.34, .32, .30)}.get(who, (.025, .018, .014)); marks = () if hidebrow else (round(float(V0[ei][:, 1].mean()) * .1, 4), round(float(hb[:, 2].max()) * .1, 4), hair_, bool(c.get('beard')))
    skin = skinmat or mats.skin(who + str(seed), c['skin'], frost=frost, blood=blood, wet=wet, pale=pale, marks=marks)
    hands, head = zone(HANDS), zone(HEAD)
    arms, legs, feet, torso = zone(ARMS), zone(LEGS), zone(FEET), zone(TORSO)
    show = body
    if only: # just part of somebody
        up = P[:, 2] if not lie else V0[:, 1]; Z = {'head': head, 'arms': arms + hands, 'arm': arms + hands, 'hand': hands + arms, 'legs': legs + feet, 'chest': torso + arms * .5}
        body = [f for f in body if sum(np.mean(Z[k][f]) for k in only) > .5]; show = body
        if 'head' not in only: eyes = False
    if 'coat' in wear: show = [f for f in show if np.mean(head[f]) > .35 or np.mean(hands[f]) > .3 or np.mean(legs[f] + feet[f]) > .55]
    if 'trousers' in wear: show = [f for f in show if np.mean(legs[f]) < .8 or np.mean(torso[f]) > .5]
    if 'boots' in wear: show = [f for f in show if np.mean(feet[f]) < .4]
    if cut and 'coat' not in wear: show = cut(P, show)
    b = mesh(who, P, show, skin, sub=2); objs.append(b); out['body'] = b
    if cut: # the thickness of the skin, only where it was opened: a pale fatty lip, then red
        have = {tuple(sorted(e)) for f in show for e in zip(f, f[1:] + f[:1])}; from collections import Counter
        n = Counter(tuple(sorted(e)) for f in show for e in zip(f, f[1:] + f[:1])); lost = {tuple(sorted(e)) for f in body for e in zip(f, f[1:] + f[:1]) if f not in show}
        edge = [e for e in have if n[e] == 1 and e in lost and np.linalg.norm(P[e[0]] - cut.at) < cut.reach]; vs = sorted({i for e in edge for i in e}); idx = {v: k for k, v in enumerate(vs)}; m = len(vs)
        if vs:
            A = P[vs]; inn = np.array(cut.at) - np.array([0, 0, .06]) - A; inn /= np.linalg.norm(inn, axis=1)[:, None]; rings = [A, A + inn * .008 + [0, 0, .003], A + inn * .02 - [0, 0, .012], A + inn * .03 - [0, 0, .045]]
            old, REST[0] = REST[0], None
            for k, mt in ((0, mats.fat()), (1, mats.flesh('rim', wet=1)), (2, mats.flesh('rim', wet=1))): objs.append(mesh('rim', np.vstack(rings[k:k + 2]), [[idx[a], idx[b_], idx[b_] + m, idx[a] + m] for a, b_ in edge], mt, sub=2))
            REST[0] = old
    def cloth(name, sel, off, mat, wr=.02, size=.09, sub=2, thick=.008):
        fs = [f for f in body if sel(f)]
        ob = mesh(name, P, fs, mat); me = ob.data
        used = sorted({i for f in fs for i in f}); n = np.array([v.normal[:] for v in me.vertices]); q = P[used].copy()
        o = off(used) if callable(off) else off
        q += n * (o[:, None] if hasattr(o, '__len__') else o)
        me.vertices.foreach_set('co', q.ravel()); me.update()
        sm = ob.modifiers.new('sm', 'SMOOTH'); sm.factor = .6; sm.iterations = 9
        s = ob.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = sub
        displace(ob, size, wr); displace(ob, size * .3, wr * .35)
        k = ob.modifiers.new('k', 'SOLIDIFY'); k.thickness = thick; k.offset = 1
        objs.append(ob); return ob
    fab = lambda col, r=.75, kind='': mats.cloth(who + str(col) + str(seed), col, frost=frost, blood=blood, wet=wet, rough=r, kind=kind)
    ck = {'IDRIS': 'oilskin', 'HALLORAN': 'blanket'}.get(who, 'parka')
    if 'trousers' in wear: cloth('trousers', lambda f: np.mean(legs[f]) > .45 and np.mean(feet[f]) < .5, .012, fab((.035, .038, .045)), .022)
    if 'coat' in wear: out['coat'] = cloth('coat', lambda f: np.mean(torso[f] + arms[f]) > .5 and np.mean(head[f]) < .45 and np.mean(hands[f]) < .55 and np.mean(P[f, 2] if not lie else [9]) > .0, lambda u: .022 + .014 * torso[u], fab(coat or c.get('coat', (.1, .1, .1)), .4 if ck == 'oilskin' else .6, ck), .02, .16)
    if 'coat' in wear and not cut and not only:
        nk = V0[[i for i in bi if head[i] > .2]]; ny = np.percentile(V0[bi][:, 1], 84.5); ring = [i for i in bi if abs(V0[i, 1] - (V0[bi][:, 1].max() - 2.75)) < .16 and abs(V0[i, 0]) < 1.1]
        if len(ring) > 5:
            q = P[ring]; ce = q.mean(0); ang = np.arctan2(V0[ring][:, 2] - V0[ring][:, 2].mean(), V0[ring][:, 0]); o = np.argsort(ang); q = q[o]; pts = []
            for k in range(14): w = np.exp(-((np.angle(np.exp(1j * (ang[o] - (-math.pi + k * 2 * math.pi / 14)))) / .3) ** 2)); r = (q * w[:, None]).sum(0) / w.sum(); pts.append(r + (r - ce) * .28)
            cu = bpy.data.curves.new('collar', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .032; cu.bevel_resolution = 5; sp = cu.splines.new('NURBS'); sp.points.add(13)
            for p0, r in zip(sp.points, pts): p0.co = (*r, 1)
            sp.use_cyclic_u = True; sp.order_u = 3; col = bpy.data.objects.new('collar', cu); bpy.context.scene.collection.objects.link(col); cu.materials.append(fab(tuple(x * .8 for x in (coat or c.get('coat')))) if who != 'TAM' else mats.hair((.32, .25, .16))); objs.append(col)
    if 'boots' in wear: cloth('boots', lambda f: np.mean(feet[f]) > .02, .012, mats.rubber(), .004)
    if gloves: cloth('gloves', lambda f: np.mean(hands[f]) > .35, .004, mats.leather(), .004, .03)
    scalp = [f for f, g in zip(F, G) if g == 'helper-hair']
    top = max(P[i, 2] for i in bi)
    hv = np.array([P[i] for i in bi if head[i] > .5]); out['head'] = hv.mean(0)
    jb = glob('head'); 
    def headpt(p): # a point given on the unposed head (MakeHuman space) carried along with it
        q = (jb @ np.append(p, 1))[:3]; q = np.array([q[0], -q[2], q[1]]) * .1 * scale
        if lie: q = (q - hip) @ R.T
        return q
    if lower is not False: # same drop as the body got
        base_q = np.c_[V[:, 0], -V[:, 2], V[:, 1]] * .1 * scale
        if lie: base_q = (base_q - hip) @ R.T
        drop = P[bi[0]] - base_q[bi[0]]
    else: drop = 0
    if eyes:
        for side in ('l', 'r'):
            ev = sorted({i for f, g in zip(F, G) if g == f'helper-{side}-eye' for i in f}); q = P[ev]; ce = (q.max(0) + q.min(0)) / 2; r = np.linalg.norm(q - ce, axis=1).max()
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=r, location=ce); e = bpy.context.object
            f0 = V0[ev]; c0 = (f0.max(0) + f0.min(0)) / 2
            fwd = Vector(headpt(c0 + np.array([0, 0, 1.0])) - headpt(c0)).normalized()
            e.rotation_euler = fwd.to_track_quat('Z', 'Y').to_euler(); e.data.materials.append(mats.eye(dead)); bpy.ops.object.shade_smooth(); objs.append(e)
    for g in () if only and 'head' not in only else ('helper-upper-teeth', 'helper-lower-teeth'): objs.append(mesh(g, P, [f for f, x in zip(F, G) if x == g], mats.tooth(), sub=1))
    if not only or 'head' in only: objs.append(mesh('tongue', P, [f for f, x in zip(F, G) if x == 'helper-tongue'], mats.flesh('tongue', wet=.8), sub=1))
    ey = [i for f, g in zip(F, G) if g == 'helper-l-eye' for i in f]; EY = V0[ey][:, 1].mean()
    # knitted hat or hood: a shell of the scalp
    hs = V0[[i for i in bi if head[i] > .5]]; hs = hs if len(hs) else V0; hc = (hs.max(0) + hs.min(0)) / 2; hy = hs[:, 1].max(); 
    def crown(name, front, down, off, mat, wr):
        fs = [f for f in body if np.mean(head[f]) > .5 and np.mean(V0[f, 1]) > hy - down(np.mean(V0[f, 2]) - hc[2]) ]
        left, best = {id(f): f for f in fs}, []; at_v = {}
        for f in fs:
            for i in f: at_v.setdefault(i, []).append(f)
        while left:
            stack = [left.popitem()[1]]; piece = []
            while stack:
                f = stack.pop(); piece.append(f)
                for i in f:
                    for q in at_v[i]:
                        if left.pop(id(q), None): stack.append(q)
            if len(piece) > len(best): best = piece
        S = {id(f) for f in best}; return cloth(name, lambda f: id(f) in S, off, mat, wr, .07)
    if beanie: crown('beanie', 0, lambda z: .62 if z > .3 else 1.15, .014, mats.knit(beanie, frost=frost), .008)
    if hood: crown('hood', 0, lambda z: .42 if z > .5 else 2.6 if z < .3 else 1.3, .05, fab(coat or c.get('coat')), .012)
    if not beanie and not nohair and (not only or 'head' in only):
        hair = {'HALLORAN': (.55, .53, .50), 'IDRIS': (.01, .01, .01)}.get(who, (.05, .03, .02))
        crown('hair', 0, lambda z: .5 if z > .35 else 1.5, .012, mats.hair(hair), .02)
    for o in objs: o.matrix_world = M @ o.matrix_world
    out['objs'] = objs
    mouth = V0[[i for i in bi if head[i] > .5]]; m0 = np.array([0, hc[1] - .55, hs[:, 2].max()])
    out['mouth'] = M @ Vector(headpt(m0) + drop); out['face'] = M @ Vector(headpt(np.array([0, hc[1], hs[:, 2].max()])) + drop); out['pt'] = lambda p: M @ Vector(p)
    return out
