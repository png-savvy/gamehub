"""Digital clay. Puppets are pressed together from simple lumps (signed distance fields), so everything has soft joins,
thumb dents and thick edges, like something made by hand. A head faces -Y, Z is up, sizes are in metres of puppet world."""
import math
import numpy as np
from skimage.measure import marching_cubes
V = lambda *a: np.array(a, np.float32)
ln = lambda q: np.sqrt((q * q).sum(-1))
def ell(P, c, r): r = V(*r) if hasattr(r, '__len__') else V(r, r, r); q = P - V(*c); a = ln(q / r); return a * (a - 1) / np.maximum(ln(q / (r * r)), 1e-6)
def cap(P, a, b, r, r2=None):
    a, b = V(*a), V(*b); ab = b - a; t = np.clip(((P - a) @ ab) / max(float(ab @ ab), 1e-9), 0, 1); return ln(P - a - t[..., None] * ab) - (r if r2 is None else r + (r2 - r) * t)
def chain(P, pts, rs, k=.02):
    d = None
    for a, b, r, s in zip(pts, pts[1:], rs, rs[1:]): c = cap(P, a, b, r, s); d = c if d is None else smin(d, c, k)
    return d
def box(P, c, h, r=.01): q = np.abs(P - V(*c)) - (V(*h) - r); return ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def cut(a, b, k=.01): return smax(a, -b, k)
def lumps(P, amp, freq=22, seed=0):
    g = np.random.default_rng(seed); d = np.zeros(P.shape[:-1], np.float32)
    for _ in range(9): w = g.normal(size=3); d += np.sin(P @ (w / np.linalg.norm(w) * freq * g.uniform(.6, 1.7)).astype(np.float32) + g.uniform(0, 6.3))
    return d * amp / 3
crease = lambda t, p=4: (1 - np.abs(np.sin(t))) ** p
def folds(P, w, z, seed=1, k=1.):
    """How much a jacket is pressed in by its own creases: buckled at the waist, pulled from the armpits and from the button. Cloth only gives inwards, so whatever is pinned on top still sits on it."""
    g = np.random.default_rng(seed); p = g.uniform(0, 6.3, 12); x, y, h = P[..., 0], P[..., 1], P[..., 2]; T = z(1.); a = np.arctan2(x, -y); q = h / T; d = .0075 * crease(q * 46 + 1.5 * np.sin(a * 2 + p[0]) + .8 * np.sin(a * 5 + p[1])) * np.exp(-((q - .785) / .060) ** 2) * (.55 + .45 * np.sin(a * 3 + p[2]))
    for i, sx in enumerate((-1, 1)): dx, dz = x * sx - .148 * w, h - z(.995); r = np.hypot(dx, dz); d = d + .0070 * crease(np.arctan2(dz, dx) * 5.5 + p[3 + i] + r * 9, 5) * np.exp(-(r / .150) ** 2) * np.clip(r / .045, 0, 1) * np.clip(np.abs(y) / .05, 0, 1)
    r = np.hypot(x, h - z(.835)); d = d + .0055 * crease(np.arctan2(h - z(.835), x) * 5 + p[6] + r * 12, 5) * np.exp(-(r / .10) ** 2) * np.clip(r / .035, 0, 1) * np.clip(-y / .05, 0, 1)
    return d * k * np.clip((h - z(.62)) / .05, 0, 1)
def sleevefolds(P, L, seed, elbow, k=1.):
    """Rings and half-rings where an arm or a leg bends (at the foot of the piece, or at its head) and where it meets a cuff."""
    g = np.random.default_rng(seed); p = g.uniform(0, 6.3, 6); z = P[..., 2]; a = np.arctan2(P[..., 0], -P[..., 1]); t = z * 92 + 1.7 * np.sin(a + p[0]) + .7 * np.sin(a * 3 + p[1]); m = .62 + .38 * np.sin(a * 2 + p[2]); up, dn = np.exp(-(z / .075) ** 2), np.exp(-((z + L) / .080) ** 2)
    return k * crease(t, 3) * m * (.0068 * (dn if elbow == 'foot' else up) + .0050 * (up if elbow == 'foot' else dn) + .0014)
def seg2(x, z, a, b):
    ax, az = a; bx, bz = b[0] - ax, b[1] - az; t = np.clip(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz + 1e-9), 0, 1); return np.hypot(x - ax - t * bx, z - az - t * bz)
def poly2(x, z, pts):
    """Signed distance to a polygon drawn on the front (x, z)."""
    n = len(pts); d = np.full(x.shape, 9., np.float32); s = np.ones(x.shape, np.float32)
    for i in range(n):
        (ax, az), (bx, bz) = pts[i], pts[i - 1]; d = np.minimum(d, seg2(x, z, (ax, az), (bx, bz)))
        c = np.stack([z >= az, z < bz, (bx - ax) * (z - az) > (bz - az) * (x - ax)]); s = np.where(c.all(0) | (~c).all(0), -s, s)
    return d * s
def grid(lo, hi, res):
    ax = [np.arange(l, h + res, res, dtype=np.float32) for l, h in zip(lo, hi)]; return np.stack(np.meshgrid(*ax, indexing='ij'), -1)
def skinit(d, P, res, colour=None):
    """Field to surface. Colour, if given, is a function of the surface points."""
    if d.min() > 0 or d.max() < 0: return None
    v, f, n, _ = marching_cubes(d, 0, spacing=(res,) * 3); v = v + P[0, 0, 0]; return v.astype(np.float32), f.astype(np.int32), None if colour is None else colour(v.astype(np.float32))
def make(fn, lo, hi, res=.005, colour=None): P = grid(lo, hi, res); return skinit(fn(P), P, res, colour)

# ---------------------------------------------------------------- heads
BASE = dict(skull=(.135, .15, .145), skz=.05, jaw=(.10, .105, .10), jz=-.07, cheek=.05, cx=.072, cz=-.035, chin=.034, chz=-.14, chy=-.088, brow=.02, nose=(.015, .027), nl=.052, nz=-.022, nw=.017, ear=.042, eye=.039, ex=.057, ez=.022, ey=-.106,
    mz=-.088, mw=.046, lip=.0085, neck=.05, necklen=.17, lines=0, seed=1, skin=(.42, .22, .13), lipc=(.32, .09, .07), blush=(.5, .16, .10), under=(.25, .12, .09))
#        width, open, smile, teeth(top, bottom)
MOUTHS = dict(rest=(1, .003, .05, 0, 0), smile=(1.25, .010, .55, 1, 0), grin=(1.65, .034, .62, 1, 1), sad=(.95, .004, -.4, 0, 0), grit=(1.25, .024, -.05, 1, 1), M=(.92, .002, 0, 0, 0), A=(1.0, .046, .0, 1, 0), E=(1.25, .022, .18, 1, 1), I=(1.05, .020, .1, 1, 0), O=(.62, .042, 0, 0, 0), U=(.45, .022, 0, 0, 0), F=(1.0, .010, 0, 1, 0), L=(1.0, .030, .05, 1, 0), scream=(1.15, .078, -.15, 1, 1))
def face(P, c):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; Q = P.copy(); Q[..., 0] = np.abs(x)
    d = ell(P, (0, .02, c['skz']), c['skull']); d = smin(d, ell(P, (0, -.012, c['jz']), c['jaw']), .06)
    d = smin(d, ell(Q, (c['cx'], -.072, c['cz']), c['cheek']), .035); d = smin(d, ell(P, (0, c['chy'], c['chz']), c['chin']), .035)
    d = smin(d, cap(P, (0, .03, -.08), (0, .045, -.08 - c['necklen']), c['neck']), .04)
    d = smin(d, cap(Q, (.012, -.128, c['ez'] + .042), (.082, -.098, c['ez'] + .046), c['brow'], c['brow'] * .8), .025)
    d = cut(d, ell(Q, (c['ex'], c['ey'] - .025, c['ez']), (c['eye'] * 1.12, c['eye'] * 1.05, c['eye'] * 1.05)), .012)
    a, b = c['nose']; tip = (0, -.128 - c['nl'], c['nz']); d = smin(d, cap(P, (0, -.122, c['ez'] + .018), tip, a, b), .014); d = smin(d, ell(Q, (c['nw'] + .006, tip[1] + .028, c['nz'] - .004), b * .72), .012)
    d = cut(d, ell(Q, (c['nw'] * .75, tip[1] + .016, c['nz'] - b * .95), (.0075, .011, .010)), .005)
    e = ell(Q, (c['skull'][0] + c['ear'] * .30, .02, c['ez'] - .012), (c['ear'] * .42, c['ear'] * .72, c['ear'])); e = cut(e, ell(Q, (c['skull'][0] + c['ear'] * .62, .002, c['ez'] - .010), (c['ear'] * .30, c['ear'] * .45, c['ear'] * .62)), .008); d = smin(d, e, .014)
    d = d + lumps(P, .0016, 34, c['seed']); front = y < -.02
    if c['lines']:
        ax = np.abs(x)
        for p, q, r in (((.036, c['nz'] + .002), (.060, c['mz'] + .008), .0055), ((.060, c['mz'] + .008), (.055, c['mz'] - .03), .004), ((c['ex'] - .03, c['ez'] - .052), (c['ex'] + .026, c['ez'] - .055), .004), ((.0, c['ez'] + .082), (.06, c['ez'] + .088), .0038), ((.0, c['ez'] + .10), (.052, c['ez'] + .106), .0034), ((.10, c['ez'] + .004), (.122, c['ez'] + .018), .0035), ((.10, c['ez'] - .006), (.122, c['ez'] - .018), .0035)):
            w = np.hypot(seg2(ax, z, p, q), d) - r * c['lines']; d = np.where(front, cut(d, w, .008), d)
    return d
def mouth2(P, c, m):
    """Signed distance to the mouth opening, drawn on the front of the face as a cut-out."""
    w, h, s, *_ = MOUTHS[m]; w = w * c['mw']; h = max(h, .003); x = P[..., 0]; z = P[..., 2] - c['mz'] + (h * .25 if h > .03 else 0); d = np.full(x.shape, 9., np.float32); near = (np.abs(x) < w + .05) & (np.abs(z) < .09) & (P[..., 1] < -.02)
    pts = [(w * math.copysign(abs(math.cos(a)) ** .85, math.cos(a)), h * .5 * math.sin(a) + s * .34 * w * (math.cos(a) ** 2 - .35)) for a in (i * 2 * math.pi / 30 for i in range(30))]; d[near] = poly2(x[near], z[near], pts); return d
def head(c, m='rest', res=.0032):
    c = {**BASE, **c}; R = c['skull'][0] + .06; P = grid((-R, -.128 - c['nl'] - .045, -.10 - c['necklen']), (R, .185, c['skz'] + c['skull'][2] + .012), res)
    base = face(P, c); M = mouth2(P, c, m); front = P[..., 1] < -.02; taper = 1 - .45 * np.clip(np.abs(P[..., 0]) / (MOUTHS[m][0] * c['mw']), 0, 1.2) ** 2; lip = np.hypot(np.maximum(np.abs(M - c['lip'] * .75 * taper) - .0008, 0), base + .003) - c['lip'] * taper; lip = np.where(front, lip, 9)
    d = smin(base, lip, .006); hole = np.maximum(M, -(base + .05)); d = np.where(front, cut(d, hole, .003), d)
    def colour(v):
        b = face(v, c); mm = mouth2(v, c, m); x, z = np.abs(v[:, 0]), v[:, 2]; col = np.tile(V(*c['skin']), (len(v), 1)); f = v[:, 1] < -.02
        def dab(col, t, w): return col + (V(*t) - col) * np.clip(w, 0, 1)[:, None]
        gs = lambda px, pz, r: np.exp(-((x - px) ** 2 + (z - pz) ** 2) / (r * r)) * f
        col = dab(col, c['blush'], .6 * gs(c['cx'] + .008, c['cz'] + .004, .035) + .55 * gs(0, c['nz'], .026)); col = dab(col, c['under'], .75 * gs(c['ex'], c['ez'] - .03, .036) + .35 * gs(c['ex'], c['ez'] + .03, .035))
        col = dab(col, c['blush'], .5 * np.exp(-((x - c['skull'][0] - .02) / .02) ** 2)); col = dab(col, c['lipc'], np.where(f, np.clip((c['lip'] * 1.7 * (1 - .45 * np.clip(x / (MOUTHS[m][0] * c['mw']), 0, 1.2) ** 2) - mm) / .003, 0, 1), 0) * (np.abs(b) < .02))
        col = dab(col, (.035, .004, .005), np.where(f, np.clip((-b - .006) / .012, 0, 1), 0) * (mm < .004)); t = lumps(v, .5, 60, 5); return np.clip(col * (1 + .10 * t[:, None]), 0, 1)
    out = {'skin': skinit(d, P, res, colour)}; w, h, s, top, bot = MOUTHS[m]
    if top or bot:
        W = w * c['mw']; x, z = P[..., 0], P[..., 2] - c['mz'] + (h * .25 if h > .03 else 0) - s * .34 * W * (P[..., 0] ** 2 / W ** 2 - .35); tw = c.get('tooth', .0135); gap = np.abs((x / tw) % 1 - .5) * tw; row = lambda up: np.maximum(np.maximum(np.abs(base + .013) - .0042, (np.maximum(-z + (h * .06 if h < .05 else h * .14), z - .05) if up else np.maximum(z + (h * .10 if h < .05 else h * .30), -z - .06))), smax(M - .004, gap - tw * .46, .003))
        t = np.full(base.shape, 9., np.float32)
        if top: t = np.minimum(t, row(True))
        if bot: t = np.minimum(t, row(False))
        t = np.where(front, t, 9); out['teeth'] = skinit(smax(t, t, .002), P, res)
    return out
def lids(c, up=34, low=-34, slant=0, res=.0022):
    """Clay eyelids for the eye on +X (mirror it for the other). Angles are where the edges sit; both near -8 is shut."""
    c = {**BASE, **c}; r = c['eye']; P = grid((-r * 1.35,) * 3, (r * 1.35,) * 3, res); a = math.radians(slant); x, z = P[..., 0] * math.cos(a) + P[..., 2] * math.sin(a), -P[..., 0] * math.sin(a) + P[..., 2] * math.cos(a); y = P[..., 1]; sh = np.abs(ln(P) - r * 1.075) - r * .085; e, g = math.radians(up), math.radians(low)
    U = smax(sh, -(y * math.sin(e) + z * math.cos(e)), r * .12); L = smax(sh, y * math.sin(g) + z * math.cos(g), r * .12); L = smax(L, -(z + r * 1.1), .004); return skinit(np.minimum(U, L) + lumps(P, .0004, 90, 3), P, res)

# ---------------------------------------------------------------- hands: three fingers and a thumb, as puppets have
def hand(pose='open', size=1.0, res=.0035):
    """Fingers point along -Z, palm faces -Y, thumb on +X."""
    curl = dict(open=(8, 12), relaxed=(28, 38), grip=(78, 92), claw=(38, 66), point=(80, 95), flat=(2, 4))[pose]; P = grid((-.075, -.095, -.155), (.085, .05, .045), res); d = ell(P, (0, 0, -.03), (.036, .020, .042))
    for i, x in enumerate((-.024, 0, .024)):
        a, b = (6, 8) if pose == 'point' and i == 2 else curl; a, b = math.radians(a + (i * 5 if pose in ('relaxed', 'claw') else 0)), math.radians(b); sp = x * (.35 if pose in ('open', 'claw') else .08); p0 = np.array((x, 0, -.055)); p1 = p0 + .040 * np.array((sp * 8, -math.sin(a), -math.cos(a))); p2 = p1 + .032 * np.array((sp * 6, -math.sin(a + b), -math.cos(a + b))); d = smin(d, chain(P, (p0, p1, p2), (.0142, .0135, .0118), .006), .009)
    t = (.050, -.022, -.050) if pose not in ('grip', 'point') else (.026, -.040, -.050); d = smin(d, chain(P, ((.026, -.002, -.012), (.046, -.012, -.030), t), (.016, .0145, .012), .006), .012); d = smin(d, cap(P, (0, 0, -.01), (0, 0, .04), .021), .015)
    m = skinit(d + lumps(P, .0009, 60, 4), P, res); return m[0] * size, m[1], None
