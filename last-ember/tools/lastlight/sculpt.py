"""Sculpting kit: a model is a list of soft shapes (signed distances) tied to bones; bake() turns it into a rigged mesh with
painted vertices. Axes: x forward, y left, z up. One unit is one world pixel of the game."""
import numpy as np, fast_simplification
from skimage.measure import marching_cubes
from scipy import ndimage as ndi

MAT = dict(skin=0, cloth=1, metal=2, wood=3, stone=4, bone=5, wet=6, leather=7, leaf=8, tint=9, glow=10, bark=11, paint=12)
GLOSS = dict(skin=.34, cloth=.1, metal=.62, wood=.16, stone=.14, bone=.36, wet=.92, leather=.42, leaf=.22, tint=.14, glow=.3, bark=.08, paint=.5)

def rgb(c):
    if isinstance(c, str): c = c.lstrip('#'); return np.array([int(c[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255
    return np.asarray(c, np.float32)
_rng = np.random.RandomState(5)
_perm = np.concatenate([_rng.permutation(256)] * 3)
_val = _rng.rand(256).astype(np.float32)
def noise(P, f=1.0, seed=0):
    """value noise 0..1 at points (..., 3)"""
    q = P * f + seed * 17.31; i = np.floor(q).astype(np.int32); t = (q - i).astype(np.float32); t = t * t * (3 - 2 * t); i &= 255
    x, y, z = i[..., 0], i[..., 1], i[..., 2]; X, Y, Z = (x + 1) & 255, (y + 1) & 255, (z + 1) & 255
    h = lambda a, b, c: _val[_perm[_perm[_perm[a] + b] + c]]
    tx, ty, tz = t[..., 0], t[..., 1], t[..., 2]
    L = lambda a, b, k: a + (b - a) * k
    return L(L(L(h(x, y, z), h(X, y, z), tx), L(h(x, Y, z), h(X, Y, z), tx), ty), L(L(h(x, y, Z), h(X, y, Z), tx), L(h(x, Y, Z), h(X, Y, Z), tx), ty), tz)
def fbm(P, f=1.0, seed=0, o=3):
    s, a, n = 0, 1, 0
    for k in range(o): s = s + a * noise(P, f * 2 ** k, seed + k * 3); n += a; a *= .5
    return s / n
def rot(r):
    x, y, z = np.radians(r); cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])).astype(np.float32)
V = lambda *a: np.array(a, np.float32)

class Prim:
    def __init__(s, kind, g, lo, hi, col, mat, bone, k, gloss=None, glow=0, mott=.25, bump=None, cut=False, paint=None, ao=1, flay=None, hot=1):
        s.kind, s.g, s.lo, s.hi, s.col, s.mat, s.bone, s.k = kind, g, np.asarray(lo, float), np.asarray(hi, float), rgb(col), mat, bone, k
        s.gloss = GLOSS[mat] if gloss is None else gloss; s.glow, s.mott, s.bump, s.cut, s.paint, s.ao = glow, mott, bump, cut, paint, ao; s.flay, s.hot = flay, hot
    def d(s, P):
        g = s.g
        if s.kind == 'cap':
            a, b, r1, r2 = g; ab = b - a; h = np.clip(((P - a) @ ab) / max(1e-6, ab @ ab), 0, 1)
            d = np.linalg.norm(P - a - h[..., None] * ab, axis=-1) - (r1 + (r2 - r1) * h)
        elif s.kind == 'ell':
            c, r, R = g; q = (P - c) @ R; k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); d = k0 * (k0 - 1) / np.maximum(k1, 1e-6)
        elif s.kind == 'box':
            c, hf, rd, R = g; q = np.abs((P - c) @ R) - (hf - rd); d = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - rd
        elif s.kind == 'cyl':
            a, b, r1, r2, rd = g; ab = b - a; L = np.linalg.norm(ab); u = ab / L; t = (P - a) @ u; rr = np.linalg.norm(P - a - t[..., None] * u, axis=-1)
            r = r1 + (r2 - r1) * np.clip(t / L, 0, 1); qx = rr - (r - rd); qy = np.abs(t - L / 2) - (L / 2 - rd)
            d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rd
        elif s.kind == 'tor':
            c, Rr, r, R, arc = g; q = (P - c) @ R; rr = np.hypot(q[..., 0], q[..., 1])
            if arc:
                ang = np.clip(np.arctan2(q[..., 1], q[..., 0]), -arc, arc); d = np.sqrt((q[..., 0] - np.cos(ang) * Rr) ** 2 + (q[..., 1] - np.sin(ang) * Rr) ** 2 + q[..., 2] ** 2) - r
            else: d = np.hypot(rr - Rr, q[..., 2]) - r
        if s.bump: d = d + s.bump[0] * (fbm(P, s.bump[1], 7, 2) - .5) * 2
        return d.astype(np.float32)

class Model:
    def __init__(s, name, vox=.8, tris=1800, joints=None, parents=None, low=260):
        s.name, s.vox, s.tris, s.low, s.P, s.post = name, vox, tris, low, [], []
        s.joints = joints or {'root': (0, 0, 0)}; s.parents = parents or {}; s.bones = list(s.joints); s.flat = 0; s.edge = .55; s.style = None
    def _add(s, p, sym):
        s.P.append(p)
        if sym:
            import copy
            q = copy.copy(p); F = V(1, -1, 1); g = list(p.g)
            if p.kind in ('cap', 'cyl'): g[0], g[1] = g[0] * F, g[1] * F
            else:
                g[0] = g[0] * F; i = {'ell': 2, 'box': 3, 'tor': 3}[p.kind]; g[i] = (np.diag(F) @ g[i] @ np.diag(F)).astype(np.float32)
            q.g = tuple(g); q.lo, q.hi = p.lo * F, p.hi * F; q.lo, q.hi = np.minimum(q.lo, q.hi), np.maximum(q.lo, q.hi)
            if q.bone.endswith('L'): q.bone = q.bone[:-1] + 'R'
            s.P.append(q)
        return s
    def cap(s, a, b, r1, r2=None, col='#888', mat='skin', bone='root', k=1.5, sym=False, **o):
        a, b = V(*a), V(*b); r2 = r1 if r2 is None else r2; m = max(r1, r2)
        return s._add(Prim('cap', (a, b, r1, r2), np.minimum(a, b) - m, np.maximum(a, b) + m, col, mat, bone, k, **o), sym)
    def ell(s, c, r, col='#888', mat='skin', bone='root', k=1.5, r3=(0, 0, 0), sym=False, **o):
        c, r = V(*c), V(*r) if hasattr(r, '__len__') else V(r, r, r); m = r.max() if any(r3) else r
        return s._add(Prim('ell', (c, r, rot(r3)), c - m, c + m, col, mat, bone, k, **o), sym)
    def box(s, c, h, col='#888', mat='metal', bone='root', k=.3, r3=(0, 0, 0), rd=.8, sym=False, **o):
        c, h = V(*c), V(*h); m = np.linalg.norm(h) if any(r3) else h
        return s._add(Prim('box', (c, h, min(rd, h.min() * .95), rot(r3)), c - m, c + m, col, mat, bone, k, **o), sym)
    def cyl(s, a, b, r1, r2=None, col='#888', mat='metal', bone='root', k=.3, rd=.6, sym=False, **o):
        a, b = V(*a), V(*b); r2 = r1 if r2 is None else r2; m = max(r1, r2)
        return s._add(Prim('cyl', (a, b, r1, r2, min(rd, np.linalg.norm(b - a) * .45, m * .9)), np.minimum(a, b) - m, np.maximum(a, b) + m, col, mat, bone, k, **o), sym)
    def tor(s, c, R, r, col='#888', mat='metal', bone='root', k=.3, r3=(0, 0, 0), arc=0, sym=False, **o):
        c = V(*c); m = R + r
        return s._add(Prim('tor', (c, R, r, rot(r3), arc), c - m, c + m, col, mat, bone, k, **o), sym)
    def cut(s, kind, *a, col='#3a0a08', mat='wet', **o):
        n = len(s.P); getattr(s, kind)(*a, col=col, mat=mat, **o)
        for p in s.P[n:]: p.cut = True
        return s
    def blood(s, c, r, amt=.6, col='#4a0b08', f=.22, seed=3):
        s.post.append(('blood', V(*c), r, amt, rgb(col), f, seed)); return s
    def fade(s, z0, z1, col, amt=.6):
        s.post.append(('fade', z0, z1, amt, rgb(col))); return s
    def seam(s, c, n, r, w=.35, gap=2.2):
        """a stitched cut where the plane through c (normal n) meets the skin, no further than r from c"""
        n = V(*n); s.post.append(('seam', V(*c), n / np.linalg.norm(n), r, w, gap)); return s
    # ---- bake
    def bake(s):
        v = s.vox; lo = np.min([p.lo for p in s.P if not p.cut], 0) - 3 * v - 1.2; hi = np.max([p.hi for p in s.P if not p.cut], 0) + 3 * v + 1.2
        n = np.ceil((hi - lo) / v).astype(int) + 1; D = np.full(n, 30, np.float32)
        ax = [(lo[i] + np.arange(n[i]) * v).astype(np.float32) for i in range(3)]
        for p in s.P:
            m = p.k + 3 * v + (p.bump[0] if p.bump else 0) + (0 if p.cut else 3)
            a = np.clip(np.floor((p.lo - m - lo) / v).astype(int), 0, n); b = np.clip(np.ceil((p.hi + m - lo) / v).astype(int) + 1, 0, n)
            if (b <= a).any(): continue
            sl = tuple(slice(a[i], b[i]) for i in range(3)); G = np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)], indexing='ij'), -1)
            d = p.d(G); E = D[sl]; k = max(p.k, 1e-3)
            if p.cut: h = np.clip(.5 - .5 * (E + d) / k, 0, 1); D[sl] = E * (1 - h) - d * h + k * h * (1 - h)
            else: h = np.clip(.5 + .5 * (d - E) / k, 0, 1); D[sl] = d * (1 - h) + E * h - k * h * (1 - h)
        if s.flat: D = np.maximum(D, (s.flat - ax[2])[None, None, :])
        vs, fs, _, _ = marching_cubes(D, 0, spacing=(v, v, v)); vs = vs + lo
        fs = fs[:, ::-1] if _outward(vs, fs) < 0 else fs
        def simp(t):
            a, b = vs.astype(np.float32), fs.astype(np.int32)
            for agg in (3, 6, 9, 12):
                if len(b) > t * 1.06: a, b = fast_simplification.simplify(a, b, 1 - t / len(b), agg=agg)
            return a, b
        g = [ndi.gaussian_filter(D, .55)]; gx = np.gradient(g[0], v); lap = ndi.gaussian_filter(ndi.laplace(ndi.gaussian_filter(D, 1.1)), .6)
        samp = lambda F, X: ndi.map_coordinates(F, ((X - lo) / v).T, order=1, mode='nearest')
        def attrs(X):
            N = np.stack([samp(gx[i], X) for i in range(3)], -1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6)
            ao = np.ones(len(X))
            for h, w in ((1.2, .34), (2.6, .28), (5, .2), (9, .13)): ao -= w * np.clip((h - samp(D, X + N * h)) / h, 0, 1)
            ds = np.stack([(np.abs(p.d(X)) if p.cut else p.d(X)) for p in s.P], 1)
            wc = np.exp(-np.maximum(ds - ds.min(1, keepdims=True), 0) / .28); wc /= wc.sum(1, keepdims=True)
            cols = np.stack([p.col for p in s.P]); mo = fbm(X, .16, 2, 4); fine = fbm(X, .7, 9, 2)
            C = np.zeros((len(X), 3))
            for i, p in enumerate(s.P):
                c = p.col[None] * (1 + p.mott * ((mo - .5) * 2.2 + (fine - .5) * 1.1))[:, None]
                if p.paint is not None: c = p.paint(X, c, N)
                C += wc[:, i:i+1] * c
            top = ds.argmin(1); mat = np.array([MAT[p.mat] for p in s.P])[top]; gl = (wc @ np.array([p.gloss for p in s.P])); em = (wc @ np.array([p.glow for p in s.P]))
            cv = np.clip(-samp(lap, X) * 1.0 / v, -1, 1) * s.edge                       # worn edges light, creases dark
            C = C * np.where(cv > 0, 1 - .0 * cv, 1)[:, None]
            C = C * (1 - np.clip(cv, 0, 1) * .55)[:, None] + np.clip(-cv, 0, 1)[:, None] * (C * .55 + .03)
            for q in s.post:
                if q[0] == 'blood':
                    _, c, r, amt, bc, f, sd = q; m = np.clip(1.25 - np.linalg.norm(X - c, axis=1) / r, 0, 1) * amt; m = np.clip((m + fbm(X, f, sd, 3) - 1.0) * 5, 0, 1); C = C * (1 - m[:, None]) + bc * m[:, None]; gl = np.maximum(gl, m * .8)
                elif q[0] == 'fade':
                    _, z0, z1, amt, fc = q; m = np.clip((X[:, 2] - z0) / (z1 - z0), 0, 1) * amt * np.clip(.4 + 1.2 * fbm(X, .3, 5), 0, 1); C = C * (1 - m[:, None]) + fc * m[:, None]
            wb = np.zeros((len(X), len(s.bones)))
            for i, p in enumerate(s.P):
                if p.cut: continue
                wb[:, s.bones.index(p.bone)] += np.exp(-np.maximum(ds[:, i] - ds.min(1), 0) / 1.1)
            o = np.argsort(-wb, 1)[:, :2]
            if wb.shape[1] == 1: o = np.concatenate([o, o], 1)
            w = np.take_along_axis(wb, o, 1); w1 = w[:, 0] / np.maximum(w.sum(1), 1e-9)
            return dict(p=X, n=N, ao=np.clip(ao, .12, 1), c=np.clip(C, 0, 1), mat=mat, gl=np.clip(gl, 0, 1), em=np.clip(em, 0, 1), b=o, w=w1)
        X, F = simp(s.tris); XL, FL = simp(s.low); extra = {}
        if s.style is not None:
            import skin
            s.D = D; vm, F, uv, t = skin.tile(s, X, F, samp, gx, lap, v); X = X[vm]; extra = dict(uv=uv, tile=t)
        return dict(extra, name=s.name, hi=(attrs(X), F), lo=(attrs(XL), FL), joints=[tuple(map(float, s.joints[b])) for b in s.bones], bones=s.bones, parents=[s.bones.index(s.parents[b]) if b in s.parents else -1 for b in s.bones])

def _outward(v, f):
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; return np.einsum('ij,ij->i', a - v.mean(0), np.cross(b - a, c - a)).sum()

def pack(baked):
    """one binary: per model hi mesh then lo mesh; returns (bytes, index json). A model with a skin has 'uv' in parts of the whole sheet (0..1)"""
    out, idx = bytearray(), []
    dt = np.dtype([('p', '<i2', 3), ('gl', 'u1'), ('em', 'u1'), ('n', 'i1', 3), ('m', 'u1'), ('c', 'u1', 4), ('b', 'u1', 2), ('w', 'u1'), ('z', 'u1'), ('uv', '<u2', 2)])
    for b in baked:
        e = dict(n=b['name'], j=[[round(x, 2) for x in j] for j in b['joints']], b=b['bones'], pa=b['parents'])
        for key in ('hi', 'lo'):
            a, F = b[key]; r = np.zeros(len(a['p']), dt)
            assert len(r) < 65536
            r['p'] = np.round(np.clip(a['p'] * 64, -32767, 32767)); r['n'] = np.round(a['n'] * 127); r['m'] = a['mat']; r['c'][:, :3] = np.round(a['c'] * 255); r['c'][:, 3] = np.round(a['ao'] * 255)
            r['gl'] = np.round(a['gl'] * 255); r['em'] = np.round(a['em'] * 255); r['b'] = a['b']; r['w'] = np.round(a['w'] * 255)
            if key == 'hi' and 'uv' in b: r['uv'] = np.round(np.clip(b['uv'], 0, 1) * 65535); e['skin'] = 1
            while len(out) % 4: out += b'\0'
            vo = len(out); out += r.tobytes(); io = len(out); out += F.astype('<u2').tobytes(); e[key] = [vo, len(r), io, int(F.size)]
        P = b['hi'][0]['p']; e['lo3'] = [round(float(x), 1) for x in P.min(0)]; e['hi3'] = [round(float(x), 1) for x in P.max(0)]; idx.append(e)
    return bytes(out), idx
