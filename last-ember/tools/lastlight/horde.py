"""The horde and the survivors."""
from sculpt import *

HP = dict(spine='root', chest='spine', head='chest', jaw='head', armL='chest', foreL='armL', handL='foreL', armR='chest', foreR='armR', handR='foreR',
          thighL='root', shinL='thighL', footL='shinL', thighR='root', shinR='thighR', footR='shinR', x1='chest', x2='chest', x3='root')
def skel(hip=24, sp=5, ch=12, neck=8, sw=8.5, hw=4.2, ua=10, fa=10, th=12, sh=11, hunch=0, out=.62, fwd=.12, headf=1.5):
    """joint positions of an upright body in an A-pose. hunch pushes the chest and head forward."""
    J = {'root': (0, 0, hip), 'spine': (0, 0, hip + sp)}; c = J['chest'] = (hunch * .5, 0, hip + ch); J['head'] = (hunch + headf, 0, hip + ch + neck); J['jaw'] = (hunch + headf + 1.5, 0, hip + ch + neck + 2.4)
    d = np.array([fwd, out, -np.sqrt(max(.05, 1 - out * out - fwd * fwd))])
    for s, m in (('L', 1), ('R', -1)):
        a = np.array([c[0], sw * m, c[2] + 4.5]); dd = d * [1, m, 1]; J['arm' + s] = tuple(a); J['fore' + s] = tuple(a + dd * ua); J['hand' + s] = tuple(a + dd * (ua + fa) + [fa * .12, 0, 0])
        t = np.array([0, hw * m, hip - 1]); J['thigh' + s] = tuple(t); J['shin' + s] = tuple(t + [.8, .3 * m, -th]); J['foot' + s] = tuple(t + [0, .4 * m, -th - sh + 1.5])
    return J
def new(name, J, tris=1900, vox=.62, low=300, **extra):
    J = dict(J); J.update(extra); return Model(name, vox, tris, J, {k: v for k, v in HP.items() if k in J}, low)
P3 = lambda p, *o: tuple(np.array(p, float) + np.array(o, float))
def lerp(a, b, t): return tuple(np.array(a) * (1 - t) + np.array(b) * t)

def horn(m, pts, r1, r2, col='#c3b48e', mat='bone', bone='chest', k=.8, n=5, **o):
    """a tapering curve through three or four points"""
    p = [np.array(q, float) for q in pts]; q = lambda t: (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2] if len(p) == 3 else (1 - t) ** 3 * p[0] + 3 * t * (1 - t) ** 2 * p[1] + 3 * t * t * (1 - t) * p[2] + t ** 3 * p[3]
    for i in range(n): a, b = i / n, (i + 1) / n; m.cap(tuple(q(a)), tuple(q(b)), r1 + (r2 - r1) * a, r1 + (r2 - r1) * b, col, mat, bone, k if i == 0 else .4, **o)

def face(m, c, r, turn, skin, bone, jaw=None, open=.6, eye=None, eg=.8, skull=False, k=2.0):
    """a head at c looking along turn (degrees about x, y, z); jaw: the bone its lower jaw hangs from (none: a face pressed into the flesh)"""
    R = rot(turn); at = lambda *o: tuple(np.array(c, float) + R @ (np.array(o, float) * r)); mat = 'bone' if skull else 'skin'; J = jaw or bone; ell = lambda o, s, col=skin, mt=mat, b=bone, kk=k, **q: m.ell(at(*o), tuple(np.array(s) * r), col, mt, b, kk, r3=turn, **dict(dict(flay=.12, hot=0), **q))
    ell((0, 0, 0), (1, .84, 1.05)); ell((.5, 0, -.42), (.52, .56, .55), kk=1.2); ell((.72, 0, .24), (.34, .64, .2), kk=.9)
    for s in (1, -1):
        ell((.62, .5 * s, -.2), (.3, .26, .24), kk=.8); m.cut('ell', at(.95, .37 * s, .0), tuple(np.array((.42, .27, .25)) * r), col='#160606', bone=bone, k=.5, r3=turn)
        if eye: ell((.72, .37 * s, .0), (.19, .19, .19), eye, 'glow', kk=.1, glow=eg, mott=0)
    m.cut('ell', at(1.0, 0, -.27), tuple(np.array((.22, .13, .16)) * r), col='#24090a', bone=bone, k=.4, r3=turn); m.cut('ell', at(.62, 0, -.62 - .2 * open), tuple(np.array((.62, .42, .2 + .42 * open)) * r), col='#3a0807', bone=bone, k=.7, r3=turn)
    ell((.34, 0, -.95 - .62 * open), (.6, .5, .24), b=J, kk=.8)
    for s in (1, -1): m.cap(at(.05, .52 * s, -.4), at(.3, .46 * s, -.9 - .55 * open), .15 * r, .13 * r, '#7a1d16', 'wet', J, .6)
    for i in range(-3, 4): u = i * .125; m.cap(at(.88 - .05 * abs(i), u, -.50), at(.92 - .05 * abs(i), u, -.72), .075 * r, .04 * r, '#cdbf95', 'bone', bone, .12); m.cap(at(.76 - .05 * abs(i), u, -.86 - .60 * open), at(.82 - .05 * abs(i), u, -.62 - .60 * open), .07 * r, .04 * r, '#b8a87c', 'bone', J, .12)

def claw(m, w, d, side, r, skin, bone, n=4, l=1.0):
    """a hand at w pointing along d"""
    d = np.array(d, float); d /= np.linalg.norm(d); s = np.cross(d, [0, 0, 1.]); s = s / max(np.linalg.norm(s), .1) * side; u = np.cross(s, d); w = np.array(w, float); m.ell(tuple(w + d * r * .8), (r * 1.2, r * 1.2, r), skin, 'skin', bone, 1.2)
    for i in range(n): f = (i - (n - 1) / 2) / max(1, (n - 1) / 2); a = w + d * r * 1.4 + s * f * r * .95; b = a + (d * 1.7 + s * f * .55 + u * .35) * r * l; e = b + (d * 1.15 + s * f * .1 - u * .9) * r * l; m.cap(tuple(a), tuple(b), r * .34, r * .27, skin, 'skin', bone, .6); m.cap(tuple(b), tuple(e), r * .26, r * .07, '#2a221c', 'bone', bone, .3)

def head(m, r=5.6, skin='#8a9076', eye='#ffcf70', jaw=.5, hair=None, long=1.0, eg=1.0, w=.86, scalp=0):
    """the head every body wears: face() on the head and jaw bones, a neck, and hair in wet strands. scalp: 1 or -1 tears that side open to the skull"""
    h = P3(m.joints['head'], 1.2, 0, 4.2); c = m.joints['chest']; face(m, h, r, (0, -8, 0), skin, 'head', 'jaw', jaw, eye, eg, k=1.4)
    m.cap(P3(c, .6, 0, 6), P3(h, -1.4, 0, -3), r * .54, r * .46, skin, bone='head', k=1.8)
    for s in (1, -1): m.ell(P3(h, -.1 * r, .86 * r * s, -.05 * r), (r * .2, r * .1, r * .26), skin, bone='head', k=.3); m.cap(P3(h, -.3 * r, .62 * r * s, -.6 * r), P3(c, 2.4, 1.6 * s, 6), r * .13, r * .16, skin, bone='head', k=.9)       # ears, the cords of the neck
    if hair:
        m.ell(P3(h, -r * .26, 0, r * .30), (r * .90, r * .92, r * .93), hair, 'cloth', 'head', .4, bump=(.9, .55), mott=.5)
        for i in range(9): q = 1.0 + i * .53; horn(m, (P3(h, r * (-.2 + .66 * np.cos(q)), r * .74 * np.sin(q), r * .62), P3(h, r * (-.2 + .95 * np.cos(q)), r * 1.02 * np.sin(q), r * .1), P3(h, r * (-.2 + .92 * np.cos(q)), r * 1.0 * np.sin(q), -r * (.25 + .4 * ((i * 7) % 5) / 5))), r * .17, r * .05, hair, 'cloth', 'head', .4, n=3, mott=.6)
    if scalp: m.ell(P3(h, r * .02, r * .30 * scalp, r * .42), (r * .82, r * .62, r * .74), '#b9a980', 'bone', 'head', .35, mott=.5); [m.cap(P3(h, r * x, r * .62 * scalp, r * z), P3(h, r * (x - .1), r * 1.0 * scalp, r * (z - .5)), r * .13, r * .06, '#6e1a14', 'wet', 'head', .5) for x, z in ((.3, .6), (-.1, .7), (-.5, .55))]
    return h
def limb(m, a, b, r1, r2, col, mat, bone, bulge=0, k=1.4, sym=True, **o):
    A, B = m.joints[a + 'L'], m.joints[b + 'L'] if b + 'L' in m.joints else b
    m.cap(A, B, r1, r2, col, mat, bone + 'L', k, sym=sym, **o)
    if bulge: c = lerp(A, B, .38); m.ell(c, (r1 + bulge, r1 + bulge, r1 * 1.9), col, mat, bone + 'L', k, sym=sym, **o)
def hand(m, skin, r=1.7, claw=2.6, nail='#2e2a22', spread=.7, sym=True):
    h = m.joints['handL']; f = m.joints['foreL']; d = np.array(h, float) - np.array(f, float); d /= np.linalg.norm(d); e = P3(h, *(d * r * 1.1))
    m.ell(e, (r * 1.15, r * .8, r * 1.35), skin, bone='handL', k=.8, sym=sym)
    s = np.cross(d, [0, 0, 1.]); s = np.array([1., 0, 0]) if np.linalg.norm(s) < .1 else np.array([1., .1, .1]) - d * np.dot([1., .1, .1], d); s /= np.linalg.norm(s)
    for i in (-1.2, -.2, .8): a = P3(e, *(d * r + s * i * r * spread)); b = P3(a, *(d * claw + s * i * .5 + np.array([.7, -.5, 0]))); m.cap(a, b, r * .36, r * .22, skin, bone='handL', k=.3, sym=sym); m.cap(b, P3(b, *(d * claw * .35)), r * .22, .12, nail, 'bone', 'handL', .1, sym=sym)
def shoe(m, col='#2a2320', l=5.2, w=2.2, mat='leather', sym=True):
    f = m.joints['footL']; m.ell(P3(f, 1.6, 0, 0), (l * .72, w, 1.9), col, mat, 'footL', 1, sym=sym)
    m.box(P3(f, 1.7, 0, -1.3), (l * .74, w * .95, .5), '#14110f', mat, 'footL', .4, sym=sym, rd=.4)
def ribs(m, c, w, n=4, col='#b9ab86', bone='chest', r=.55, dz=2.1, dx=0, side=0):
    for i in range(n):
        z = c[2] - i * dz
        for s in ((1, -1) if not side else (side,)): m.tor((c[0] - 1 + dx * i, 0, z), w * (1 - .07 * i), r, col, 'bone', bone, .3, r3=(0, 12, 45 * s if side == 0 else 40 * s), arc=.95)

# ------------------------------------------------------------------ bodies
def torso(m, skin, shirt=None, w=8, d=5, belly=0, chestw=None, gaunt=0, mat='cloth', k=2):
    r, s, c = (np.array(m.joints[b]) for b in ('root', 'spine', 'chest')); q = shirt or skin; mt = mat if shirt else 'skin'; cw = chestw or w
    m.ell(P3(r, 0, 0, 0), (d * .95, w * .66, 4.2), q, mt, 'root', k); m.ell(P3(s, belly * .35, 0, 1), (d * (.86 - .2 * gaunt) + belly, w * (.62 - .12 * gaunt) + belly * .8, 5 + belly * .5), q, mt, 'spine', k)
    m.ell(P3(c, .2, 0, 2.2), (d * 1.05, cw * .82, 6.4), q, mt, 'chest', k); m.cap(P3(c, -.6, -cw * .72, 5.6), P3(c, -.6, cw * .72, 5.6), d * .56, None, q, mt, 'chest', k)

def walker(name, skin, shirt, pants, hair, seed, sleeve=.9, skirt=False, tie=None, wound='belly', scalp=0, kit=None):
    m = new(name, skel(hunch=2.8, sw=8.4), 2400, .58)
    torso(m, skin, shirt, 8, 4.8, mat='tint')
    limb(m, 'thigh', 'shin', 3.5, 2.6, pants, 'cloth', 'thigh', .35); limb(m, 'shin', 'foot', 2.5, 1.9, pants, 'cloth', 'shin', .3); shoe(m)
    A, F, H = (m.joints[b] for b in ('armL', 'foreL', 'handL'))
    limb(m, 'arm', 'fore', 2.7, 2.0, skin, 'skin', 'arm'); limb(m, 'fore', 'hand', 2.0, 1.35, skin, 'skin', 'fore', .25); hand(m, skin)
    m.cap(A, lerp(A, F, sleeve), 3.2, 2.9, shirt, 'tint', 'armL', 1, sym=True, bump=(.35, .5))
    m.cap(m.joints['armR'], lerp(m.joints['armR'], m.joints['foreR'], 1), 3.1, 2.8, shirt, 'tint', 'armR', 1); m.cap(m.joints['foreR'], lerp(m.joints['foreR'], m.joints['handR'], .55), 2.7, 2.5, shirt, 'tint', 'foreR', .8, bump=(.5, .6))
    h = head(m, 5.9, skin, hair=hair, jaw=.7, scalp=scalp); c = m.joints['chest']; r = m.joints['root']
    for s in (1, -1): m.cap(P3(c, 1, 1.2 * s, 7.2), P3(c, -.6, 7.6 * s, 7.4), 1.5, 1.2, shirt, 'tint', 'chest', 1.6); m.ell(P3(c, -3.4, 3.6 * s, 4), (2.2, 3, 4), shirt, 'tint', 'chest', 1.8)         # shoulders, shoulder blades
    m.tor(P3(c, .6, 0, 7.8), 3.3, .8, shirt, 'tint', 'chest', .5, r3=(0, 16, 0), bump=(.4, .7))
    if kit == 'vest':
        m.box(P3(c, 3.6, 0, .6), (2.2, 6.4, 5.6), '#23262a', 'leather', 'chest', .6, rd=1.4); m.box(P3(c, -3.4, 0, .8), (2.4, 6.6, 6), '#23262a', 'leather', 'chest', .6, rd=1.4); [m.box(P3(c, 5.8, y, -1.6), (1, 1.5, 1.7), '#1a1c1f', 'leather', 'chest', .2, rd=.5) for y in (-4, 0, 4)]; m.cyl(P3(h, -.2, 0, 2.2), P3(h, -.2, 0, 4.4), 6.1, 6.3, '#1d232c', 'cloth', 'head', .5, rd=1); m.ell(P3(h, -.6, 0, 4.6), (7.2, 7, 3.2), '#262e3a', 'cloth', 'head', .6); m.ell(P3(h, 5.6, 0, 5), (.5, 1, 1.2), '#b89a4a', 'metal', 'head', .1); m.ell(P3(h, 4.8, 0, 2.2), (3, 4, .6), '#121417', 'leather', 'head', .3)
    elif kit == 'hood': m.ell(P3(h, -1.5, 0, .9), (6.4, 6.3, 6.9), shirt, 'tint', 'head', .7, bump=(.7, .4)); m.cut('ell', P3(h, 5.4, 0, -.4), (5, 4.5, 5.8), col='#140c0a', mat='cloth', bone='head', k=.7); face(m, P3(h, .3, 0, -.2), 5.2, (0, -8, 0), skin, 'head', 'jaw', .7, '#ffcf70', 1, k=.5); m.box(P3(c, -6.4, 0, -1), (2.6, 4.6, 5.4), '#4a3524', 'leather', 'chest', .5, rd=1.6)
    elif kit == 'bare': [m.cap(P3(c, -4 + i * .15, 0, 6 - i * 2.4), P3(c, -5.6 + i * .15, 0, 6.4 - i * 2.4), 1, .5, '#b7a886', 'bone', 'chest' if i < 3 else 'spine', .5) for i in range(6)]; [m.cap(P3(c, 4.2, 3.6 * s, 6), P3(c, -4.6, 2.8 * s, 6.6), .7, None, '#3b2a1c', 'leather', 'chest', .2) for s in (1, -1)]
    m.tor(P3(r, 0, 0, 2.6), 5.2, .9, '#241c16', 'leather', 'root', .4)
    if skirt: m.cyl(P3(r, 0, 0, 2), P3(r, .5, 0, -9), 5, 7.6, pants, 'cloth', 'root', 1.2, bump=(.7, .3))
    else: m.ell(P3(c, 2, 0, -5), (5.4, 7, 2.2), shirt, 'tint', 'spine', .8, bump=(1.2, .45))                     # untucked hem
    if tie: m.cap(P3(c, 5.4, 0, 5), P3(c, 5.6, .8, -3), .7, 1.15, tie, 'cloth', 'chest', .2)
    if wound == 'belly':
        m.cut('ell', P3(c, 5, 2, -4.5), (3.4, 3.6, 3), col='#5a100c', bone='spine', k=.8)
        for i in range(3): m.cap(P3(c, 3.4, 1 + i * 1.1, -4 - i * .5), P3(c, 5.4 - i * .2, .2 + i * 1.5, -7.5 - i), .9, .8, '#7c2a22', 'wet', 'spine', .4)
    elif wound == 'ribs':
        m.cut('ell', P3(c, 4.6, -3.4, 1), (3.4, 4, 4.4), col='#4a0e0b', bone='chest', k=.8); ribs(m, P3(c, .4, 0, 4), 5.6, 4, side=-1)
    elif wound == 'arm':
        m.cut('ell', P3(c, 1, 8, 5.4), (4, 3, 3), col='#5c120d', bone='chest', k=.8); m.cap(P3(c, 0, 5.4, 5.6), P3(c, .4, 9, 5), .8, None, '#c9bb96', 'bone', 'chest', .3)
    if kit == 'bare':
        for p in m.P: p.mat = 'skin' if p.mat == 'tint' else p.mat
    m.blood(P3(c, 5, 0, -2), 11, .95, seed=seed); m.blood(P3(c, -4, 3, 6), 7, .85, seed=seed + 3); m.blood(P3(m.joints['jaw'], 3, 0, -3), 6, .95, seed=seed + 1); m.blood(m.joints['handR'], 6, .9, seed=seed + 2); m.fade(9, 0, '#2a2118', .75)
    return m

def runner():
    sk = '#9a7f68'; m = new('runner', skel(hip=25, sw=7, hunch=4.5, th=13, sh=12, ua=10, fa=11, ch=11, hw=3.4), 1700)
    torso(m, sk, '#6e2f2a', 6.6, 4, gaunt=.8, mat='tint'); limb(m, 'thigh', 'shin', 3, 2.1, '#2f3138', 'cloth', 'thigh', .5); limb(m, 'shin', 'foot', 2, 1.4, sk, 'skin', 'shin', .4); shoe(m, '#8a8378', 5)
    limb(m, 'arm', 'fore', 2.1, 1.6, sk, 'skin', 'arm', .3); limb(m, 'fore', 'hand', 1.7, 1.1, sk, 'skin', 'fore', .3); hand(m, sk, 1.7, 3.4)
    h = head(m, 5.1, sk, eye='#ff5a3c', jaw=1.1, hair=None); c = m.joints['chest']
    m.ell(P3(c, -3, 0, 6.8), (3.4, 5.6, 2.6), '#6e2f2a', 'tint', 'chest', 1.2, bump=(.6, .5)); m.cap(m.joints['armL'], lerp(m.joints['armL'], m.joints['foreL'], .55), 2.6, 2.6, '#6e2f2a', 'tint', 'armL', .8, sym=True, bump=(.6, .6))      # hood down, torn sleeves
    m.cut('ell', P3(h, 1.5, -3.6, 3), (3.2, 2.2, 3), col='#6b1610', bone='head', k=.5); m.ell(P3(h, .6, -2.4, 3), (2.6, 1.8, 2.4), '#cbbf9c', 'bone', 'head', .2)
    for i in range(6): m.ell(P3(c, -4.4 + i * .1, 0, 6 - i * 2.6), (.9, .8, .9), '#a98f74', 'skin', 'chest' if i < 3 else 'spine', .7)
    m.blood(P3(c, 4, 0, 2), 11, 1, seed=8); m.blood(m.joints['jaw'], 6, 1, seed=4); m.blood(m.joints['handL'], 8, 1, seed=9); m.blood(m.joints['handR'], 8, 1, seed=10); m.fade(10, 0, '#2a2118', .8); return m

def crawler():
    sk = '#8f8468'; J = skel(hip=8, sp=1, ch=2, neck=2, sw=8, ua=9, fa=10, out=.8, fwd=.45); J.update(root=(-9, 0, 6), spine=(-4, 0, 6.5), chest=(2, 0, 7.5), head=(8, 0, 9), jaw=(10, 0, 10.5), x1=(-14, 0, 5), x2=(-20, 0, 3.5))
    for s, y in (('L', 1), ('R', -1)): J['arm' + s] = (4, 7.5 * y, 9); J['fore' + s] = (8, 14 * y, 7); J['hand' + s] = (15, 13 * y, 2.4)
    for b in ('thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'): J.pop(b)
    m = Model('crawler', .62, 1500, J, dict({k: v for k, v in HP.items() if k in J}, x1='root', x2='x1'), 260); sh = '#4b5560'
    m.ell((3, 0, 8.5), (6, 7.4, 4.6), sh, 'tint', 'chest', 2); m.ell((-4, 0, 7), (6, 5.8, 4), sh, 'tint', 'spine', 2, bump=(.6, .5)); m.ell((-9, 0, 6), (4, 5, 3.4), '#5a120e', 'wet', 'root', 1.4, bump=(1.2, .5)); m.cap((2, -6.5, 10), (2, 6.5, 10), 2.9, None, sh, 'tint', 'chest', 1.6)
    limb(m, 'arm', 'fore', 2.6, 2, sk, 'skin', 'arm', .3); limb(m, 'fore', 'hand', 2.1, 1.4, sk, 'skin', 'fore', .4); hand(m, sk, 1.8, 3)
    for i in range(6): t = i / 5; m.ell((-10 - 9 * t, np.sin(i * 1.3) * .8, 5.2 - 1.6 * t), (1.5, 1.9 - t * .7, 1.7 - t * .5), '#bfb18c', 'bone', 'x1' if i < 3 else 'x2', .3)       # spine trailing behind
    for i, y in enumerate((-3, -1, 2, 3.6)): m.cap((-10, y, 4), (-17 - i * 1.7, y * 1.7 + (-1) ** i * 2, 1.4), 1.3, .7, ('#7a2a22', '#8c3a30')[i % 2], 'wet', 'x1', .5); m.cap((-17 - i * 1.7, y * 1.7 + (-1) ** i * 2, 1.4), (-22 - i, y * 1.4, 1), .8, .5, '#6b1f19', 'wet', 'x2', .4)
    h = head(m, 5.4, sk, eye='#ffc060', jaw=.8, hair='#2b241e'); m.blood((-8, 0, 7), 12, 1.05, seed=3); m.blood(m.joints['jaw'], 6, 1, seed=4); return m

def brute():
    sk = '#96705f'; s2 = '#83836c'; m = new('brute', skel(hip=25, sp=6, ch=17, neck=6, sw=17, hw=6.5, ua=15, fa=16, th=13, sh=11, hunch=9, out=.55, fwd=.2, headf=4), 4600, .7, 480); c, r, s = (m.joints[b] for b in ('chest', 'root', 'spine')); A, F, H = (m.joints[b] for b in ('armL', 'foreL', 'handL')); AR, FR, HR = (m.joints[b] for b in ('armR', 'foreR', 'handR'))
    m.ell(r, (7.5, 9, 6), '#33353c', 'cloth', 'root', 2.5); m.ell(P3(s, 2, 0, 3), (9, 11, 9), sk, 'skin', 'spine', 3); m.ell(P3(c, 0, 0, 3), (11, 15.5, 11), sk, 'skin', 'chest', 2.4); m.ell(P3(c, 7, 6.5, 2), (5.5, 7.2, 5.5), sk, 'skin', 'chest', 1.4, sym=True)
    m.ell(P3(c, -5, 8, 9), (7, 8, 6), sk, 'skin', 'chest', 1.6, sym=True); m.ell(P3(c, -8, 7, 1), (4.6, 7, 8), sk, 'skin', 'chest', 1.6, sym=True); m.cap(P3(c, 1, 3, 13), P3(c, -3, 14, 10), 4.4, 3.4, sk, 'skin', 'chest', 1.6, sym=True)                                      # chest, blades, the slab of the neck
    for a, f, h, q, sd in ((A, F, H, sk, 'L'), (AR, FR, HR, s2, 'R')):                                                                 # the right arm came from somebody else
        n = 1 if sd == 'L' else -1; g = 1 if sd == 'L' else 1.12; m.ell(P3(a, 0, 1.5 * n, .5), (8 * g, 7.4 * g, 8.4 * g), q, 'skin', 'arm' + sd, 1.6); m.ell(P3(lerp(a, f, .5), 1.8, 0, 0), (5.6 * g, 5.4 * g, 8 * g), q, 'skin', 'arm' + sd, 1.4); m.ell(P3(lerp(a, f, .55), -2.4, 0, 0), (5 * g, 5 * g, 8 * g), q, 'skin', 'arm' + sd, 1.2); m.cap(a, f, 5.4 * g, 4.6 * g, q, 'skin', 'arm' + sd, 2)
        m.cap(f, h, 5 * g, 3.8 * g, q, 'skin', 'fore' + sd, 1.6); m.ell(lerp(f, h, .32), (6.6 * g, 6 * g, 8 * g), q, 'skin', 'fore' + sd, 1.6); claw(m, h, (.25, -.05 * n, -1), n, 4.6 * g, q, 'hand' + sd, 4, .95)
    for u in (.42, .58, .74): p = np.array(lerp(FR, HR, u)); d = np.array(HR) - np.array(FR); yaw = np.degrees(np.arctan2(d[1], d[0])); pit = np.degrees(np.arctan2(np.hypot(d[0], d[1]), d[2])); m.tor(p, 6.9 - u * 1.4, 1.1, '#5c5046', 'metal', 'foreR', .2, r3=(0, pit, yaw))     # chain round the wrist
    for i in range(7): z = 11 - i * 3.6; m.cap(P3(c, -8 - (i > 1) * 2.4 + max(0, i - 3) * 1.4, 0, z), P3(c, -12 - (i > 1) * 2.4 + max(0, i - 3) * 1.6, 0, z + 1.6), 1.8, .8, '#b7a47e', 'bone', 'chest' if i < 4 else 'spine', .9)                                      # the spine has come through
    horn(m, (P3(c, -7, 7, 11), P3(c, -14, 9, 18), P3(c, -10, 10, 25), P3(c, -5, 10, 21)), 1.0, .5, '#6a5a50', 'metal', 'chest', .3, n=6); m.tor(P3(c, -5, 10, 21), 1.8, .6, '#6a5a50', 'metal', 'chest', .2, r3=(90, 0, 0))                                          # the hook it was hung from
    limb(m, 'thigh', 'shin', 5.8, 4.2, '#33353c', 'cloth', 'thigh', .8, 2); limb(m, 'shin', 'foot', 4.2, 3.2, '#33353c', 'cloth', 'shin', .6); shoe(m, '#231d19', 8, 3.8); m.tor(P3(r, .5, 0, 5), 8.6, 1.4, '#2a2019', 'leather', 'root', .5); m.box(P3(r, 8.6, 0, -4), (1, 7.4, 9), '#4a3022', 'leather', 'root', .5, r3=(0, -6, 0), rd=.8, bump=(1.2, .2))
    head(m, 6.4, sk, eye='#ffb040', jaw=.8, w=.95, scalp=-1); m.cut('ell', P3(c, 9, -7, -2), (5, 5, 4), col='#5a100c', bone='chest', k=1); ribs(m, P3(c, 1.5, 0, 1), 10.4, 3, r=.9, dz=2.8, side=-1)
    m.seam(lerp(AR, FR, .12), (.1, -.8, -.55), 13, .34, 2.4); m.seam(P3(c, -4, 3, 8), (.35, 1, .1), 16, .34, 2.4); m.seam(lerp(A, F, .8), (.1, .5, -.85), 8, .3, 2.2); m.seam(P3(s, 6, 0, 4), (.1, .5, 1), 13, .32, 2.4)
    m.blood(P3(c, 8, -5, -4), 15, .9, seed=5); m.blood(P3(H, 0, 0, -5), 11, 1.05, seed=6); m.blood(P3(HR, 0, 0, -5), 12, 1.05, seed=7); m.blood(P3(c, -8, 6, 11), 9, .95, seed=12); m.fade(12, 0, '#241c16', .8); return m
def bloater():
    sk = '#8d8a5c'; pus = '#c9b83e'; m = new('bloater', skel(hip=20, sp=7, ch=17, neck=8, sw=11, hw=6.5, ua=9, fa=9, th=10, sh=9, hunch=2, out=.86), 4200, .64, 400); s, c, r = (m.joints[b] for b in ('spine', 'chest', 'root')); H = m.joints['handL']
    m.ell(P3(s, 2.5, 0, 2), (14, 14.5, 13.5), sk, 'skin', 'spine', 3, mott=.5, gloss=.5, bump=(1.4, .16)); m.ell(P3(s, -5, 4, 6), (9, 10, 9), sk, 'skin', 'spine', 2.4, mott=.5, gloss=.5, bump=(1.2, .2)); m.ell(P3(c, -1, 0, 4), (8, 10, 6.5), sk, 'skin', 'chest', 3); m.ell(P3(r, 0, 0, -1), (8, 9, 6), '#3f3b2c', 'cloth', 'root', 2)
    m.ell(P3(c, -1, 0, 6), (8.4, 10.6, 4.6), '#6a6f4a', 'tint', 'chest', .7, bump=(1.2, .4)); rs = np.random.RandomState(4)
    m.cut('ell', P3(s, 12, 3, 9), (8, 3.2, 8), col='#5a1c10', bone='spine', k=1.4, r3=(0, 0, 20)); m.ell(P3(s, 9.4, 2.6, 8), (5, 2.8, 6), pus, 'glow', 'spine', .8, glow=.34, mott=.8)                                       # split down the belly
    for i in range(26):
        a, e = rs.uniform(-3.1, 3.1), rs.uniform(-.25, 1.3); q = rs.uniform(.9, 3.5); p = P3(s, 1.5 + 13.6 * np.cos(a) * np.cos(e), 14 * np.sin(a) * np.cos(e), 3 + 13.6 * np.sin(e)); m.ell(p, (q, q, q * .9), pus if i % 3 else '#8e4a22', 'wet', 'spine', 1.2, glow=.16 if i % 3 else .03, mott=.6, gloss=.85)
        if q > 2.4: m.cut('ell', P3(p, 0, 0, q * .8), q * .34, col='#4c2410', bone='spine', k=.6)
    limb(m, 'arm', 'fore', 3.8, 3.1, sk, 'skin', 'arm', .4); limb(m, 'fore', 'hand', 3.2, 2.3, sk, 'skin', 'fore', .5); hand(m, sk, 2.3, 2.2); limb(m, 'thigh', 'shin', 5, 3.8, '#3f3b2c', 'cloth', 'thigh', .4); limb(m, 'shin', 'foot', 3.8, 3, sk, 'skin', 'shin'); shoe(m, '#4a4334', 6, 3)
    head(m, 5.8, sk, eye='#f4ff7a', jaw=1.1); m.ell(P3(m.joints['head'], 0, 0, 1), (4.8, 6, 3), sk, 'skin', 'head', 1.5); m.blood(P3(m.joints['jaw'], 2, 0, -4), 9, .9, '#5c5a16', seed=4); m.blood(P3(s, 12, 3, 4), 11, .95, '#4a2410', seed=6); m.blood(P3(c, -6, 0, 8), 10, .8, '#4a1a10', seed=8); m.fade(8, 0, '#2a2118', .7); return m
def screamer():
    sk = '#c3beb4'; m = new('screamer', skel(hip=27, sp=5, ch=12, neck=10, sw=6.4, hw=3, ua=11, fa=12, th=13, sh=13, hunch=3, out=.5), 2000); c, r = m.joints['chest'], m.joints['root']; gown = '#8d8a90'
    torso(m, sk, None, 6, 3.8, gaunt=1); m.cap(P3(c, 0, -4.4, 5), P3(c, 0, 4.4, 5), 2.8, None, gown, 'cloth', 'chest', 1, bump=(.5, .5)); m.ell(P3(c, .4, 0, 0), (4.6, 5.4, 6), gown, 'cloth', 'chest', 1, bump=(.7, .4)); m.cyl(P3(r, 0, 0, 7), P3(r, -.5, 0, -14), 4.6, 8.6, gown, 'cloth', 'root', 1.5, bump=(1.5, .28))
    limb(m, 'arm', 'fore', 1.9, 1.4, sk, 'skin', 'arm'); limb(m, 'fore', 'hand', 1.5, 1, sk, 'skin', 'fore', .15); hand(m, sk, 1.7, 5, nail='#3a2624', spread=.9); limb(m, 'thigh', 'shin', 2.6, 1.8, sk, 'skin', 'thigh'); limb(m, 'shin', 'foot', 1.8, 1.3, sk, 'skin', 'shin'); m.ell(P3(m.joints['footL'], 1.5, 0, 0), (3.6, 1.6, 1.3), sk, 'skin', 'footL', .8, sym=True)
    h = head(m, 5.2, sk, eye='#ff3a6a', jaw=2.2, long=1.12); m.ell(P3(m.joints['jaw'], 1.3, 0, -3.2), (1.5, 1.7, 2.2), '#ff5a6e', 'glow', 'head', .2, glow=.55)
    for i in range(11): a = 1.1 + i * (2 * np.pi - 2.2) / 10; p = P3(h, np.cos(a) * 4.4, np.sin(a) * 4.4, 2.4); m.cap(p, P3(h, np.cos(a) * 6.2 - 2, np.sin(a) * 6, -11 - (i % 3) * 3), 1.5, .5, '#19161a', 'cloth', 'head', .8, mott=.6)
    m.ell(P3(h, -1.2, 0, 1.6), (4.9, 4.8, 5), '#19161a', 'cloth', 'head', .8, bump=(.6, .8)); m.blood(P3(m.joints['jaw'], 1, 0, -7), 9, 1.05, seed=2); m.blood(P3(r, 2, 0, -10), 12, .8, seed=9); return m

def leaper():
    sk = '#5f7d73'; J = skel(hip=17, sp=4, ch=8, neck=4, sw=7, hw=4.4, ua=13, fa=14, th=12, sh=13, hunch=9, out=.7, fwd=.35, headf=4); J['spine'] = (4, 0, 20)
    for s, y in (('L', 1), ('R', -1)): J['shin' + s] = (7, 6.5 * y, 11); J['foot' + s] = (-3.5, 6.5 * y, 3); J['fore' + s] = (12, 13 * y, 23); J['hand' + s] = (20, 13 * y, 12)
    m = new('leaper', J, 2100); c, r = m.joints['chest'], m.joints['root']
    m.ell(r, (4.5, 4.6, 4), sk, 'skin', 'root', 2); m.cap(r, J['spine'], 3.4, 3, sk, 'skin', 'spine', 2); m.ell(P3(c, 1.5, 0, 1.5), (6.4, 6.4, 5.4), sk, 'skin', 'chest', 2.4); m.cap(P3(c, 1, -6, 3.4), P3(c, 1, 6, 3.4), 2.8, None, sk, 'skin', 'chest', 1.6)
    for i in range(8): t = i / 7; p = lerp(P3(r, -3, 0, 4), P3(c, -1, 0, 8), t); m.cap(p, P3(p, -2.6, 0, 3.2 + 1.2 * np.sin(t * 3)), 1, .25, '#c8bd9a', 'bone', 'spine' if t < .5 else 'chest', .4)
    limb(m, 'arm', 'fore', 2.7, 1.9, sk, 'skin', 'arm', .5); limb(m, 'fore', 'hand', 2.1, 1.4, sk, 'skin', 'fore', .5); hand(m, sk, 2.1, 6, nail='#d9cfae', spread=1); limb(m, 'thigh', 'shin', 4, 2.4, sk, 'skin', 'thigh', .8); limb(m, 'shin', 'foot', 2.2, 1.5, sk, 'skin', 'shin', .4)
    f = J['footL']; [m.cap(P3(f, 1, 0, -1), P3(f, 6, i * 2, -2), 1.1, .5, sk, 'skin', 'footL', .6, sym=True) for i in (-1, 0, 1)]
    h = head(m, 5, sk, eye='#b8ff5a', jaw=1.3, w=.8); m.ell(P3(h, -3.4, 0, .6), (5, 3.4, 3), sk, 'skin', 'head', 1.5); m.ell(r, (4.9, 5, 3), '#2c3330', 'cloth', 'root', .5, bump=(.7, .5)); m.blood(m.joints['jaw'], 6, 1, seed=4); m.blood(J['handL'], 9, 1, seed=5); m.blood(J['handR'], 9, 1, seed=6); return m

def ironhide():
    sk = '#7d7f74'; ir = '#6b7178'; m = new('ironhide', skel(hip=25, sp=5, ch=14, neck=8, sw=12, hw=5.4, ua=11, fa=11, th=12, sh=11, hunch=3, out=.6), 2800, .7, 380); c, r = m.joints['chest'], m.joints['root']
    torso(m, sk, '#2c3036', 10.5, 6.4); rust = lambda X, col, N: col * (1 - .0) * (1 - np.clip((fbm(X, .25, 11) - .5) * 5, 0, 1)[:, None]) + rgb('#6b3a1e') * np.clip((fbm(X, .25, 11) - .5) * 5, 0, 1)[:, None]
    M = dict(mat='metal', k=.25, paint=rust); m.box(P3(c, 6.4, 0, 1), (1.3, 8.4, 7.4), ir, bone='chest', r3=(0, -8, 0), rd=1.2, **M); m.box(P3(c, -6.4, 0, 1), (1.3, 8.6, 7.6), ir, bone='chest', rd=1.2, **M); m.box(P3(c, 5.6, 0, -9), (1.2, 6.8, 2.6), ir, bone='spine', rd=.8, **M)
    for z in (-4, 6): [m.ell(P3(c, 7.9, y, z), 1, '#a7adb2', 'metal', 'chest', .1) for y in (-6.6, 6.6)]
    m.ell(P3(m.joints['armL'], 0, 1, 1.4), (6, 5.4, 4.8), ir, bone='armL', sym=True, **M); m.tor(P3(m.joints['armL'], 0, 1.2, -1), 5, .8, '#8b9096', 'metal', 'armL', .2, r3=(28, 0, 0), sym=True)
    limb(m, 'arm', 'fore', 3.6, 3, '#2c3036', 'cloth', 'arm'); limb(m, 'fore', 'hand', 3, 2.2, sk, 'skin', 'fore', .3); hand(m, sk, 2.1, 2.6); F, H = m.joints['foreL'], m.joints['handL']; m.cyl(lerp(F, H, .1), lerp(F, H, .8), 3.7, 3.3, ir, bone='foreL', sym=True, **M)
    limb(m, 'thigh', 'shin', 4.6, 3.6, '#2c3036', 'cloth', 'thigh', .4); limb(m, 'shin', 'foot', 3.5, 2.8, '#2c3036', 'cloth', 'shin'); shoe(m, '#1f1c1a', 6.4, 3); T, K, Ft = (m.joints[b] for b in ('thighL', 'shinL', 'footL')); m.box(P3(lerp(T, K, .5), 3.4, 1, 0), (1.2, 3.4, 4.4), ir, bone='thighL', rd=1, sym=True, **M); m.cyl(lerp(K, Ft, .05), lerp(K, Ft, .8), 4.2, 3.7, ir, bone='shinL', sym=True, **M)
    h = P3(m.joints['head'], 1.4, 0, 4); m.cap(P3(c, 0, 0, 6), h, 3.6, None, '#2c3036', 'cloth', 'head', 1); m.cyl(P3(h, 0, 0, -5), P3(h, 0, 0, 5.6), 6.2, 5.8, ir, bone='head', rd=1.6, **M); m.box(P3(h, 5.2, 0, -1.5), (1.6, 3.8, 4.4), ir, bone='head', rd=1, **M)      # welded bucket helm
    m.cut('box', P3(h, 6.2, 0, 1.4), (3, 4.2, .8), col='#120a08', bone='head', k=.1, rd=.3); m.ell(P3(h, 4.7, 2.2, 1.4), (1, 1.1, .7), '#ff9a3c', 'glow', 'head', .1, glow=1, mott=0, sym=True); [m.cut('box', P3(h, 7, 0, -2.4 - i * 1.3), (1.6, 2.2, .3), col='#0c0a09', bone='head', k=.1, rd=.2) for i in range(3)]
    m.blood(P3(c, 7, 0, 0), 12, .75, seed=8); m.blood(H, 6, 1, seed=5); m.blood(m.joints['handR'], 6, 1, seed=6); m.fade(9, 0, '#241d17', .8); return m

def splitter(small=False):
    sk = '#7a5257' if not small else '#8a5a5c'
    if small:
        m = new('splitling', skel(hip=13, sp=3, ch=6, neck=4, sw=4.4, hw=2.6, ua=7, fa=8, th=7, sh=6, hunch=4, out=.6, fwd=.3), 1100, .5, 200); c = m.joints['chest']; torso(m, sk, None, 4.4, 3.2, gaunt=.4, k=1.2); limb(m, 'arm', 'fore', 1.5, 1.1, sk, 'skin', 'arm'); limb(m, 'fore', 'hand', 1.2, .8, sk, 'skin', 'fore'); hand(m, sk, 1.2, 3.2); limb(m, 'thigh', 'shin', 1.9, 1.4, sk, 'skin', 'thigh'); limb(m, 'shin', 'foot', 1.4, 1, sk, 'skin', 'shin'); m.ell(P3(m.joints['footL'], 1.4, 0, .4), (2.6, 1.2, 1), sk, 'skin', 'footL', .6, sym=True)
        head(m, 4.6, sk, eye='#ffe060', jaw=1.4); m.blood(P3(c, 0, 0, 0), 14, .95, seed=3); return m
    m = new('splitter', skel(hip=22, sp=6, ch=15, neck=8, sw=10.5, hw=5, ua=10, fa=10, th=11, sh=10, hunch=3), 2700, .7, 360); c, s = m.joints['chest'], m.joints['spine']; torso(m, sk, None, 10, 7.5, belly=2.5, k=2.5); limb(m, 'arm', 'fore', 3.4, 2.7, sk, 'skin', 'arm', .4); limb(m, 'fore', 'hand', 2.7, 1.9, sk, 'skin', 'fore', .3); hand(m, sk, 2, 3); limb(m, 'thigh', 'shin', 4.4, 3.3, '#3b2c3a', 'cloth', 'thigh', .4); limb(m, 'shin', 'foot', 3.2, 2.4, sk, 'skin', 'shin'); shoe(m, '#2b2226', 5.6, 2.8)
    for p, q, fx in (((6, 5.5, -2), 6.2, .3), ((5, -7, 3), 5.4, -.4), ((-6, 1, 3), 7, 3.1)):              # three heads pushing out through the hide
        o = P3(c, *p); m.ell(o, (q, q * .92, q), sk, 'wet', 'chest' if p[2] > 0 else 'spine', 1.6, gloss=.7, mott=.4); d = np.array([np.cos(fx), np.sin(fx), 0]); n = np.array([-d[1], d[0], 0])
        for sg in (1, -1): m.cut('ell', P3(o, *(d * q * .86 + n * sg * q * .36 + [0, 0, q * .3])), q * .22, col='#26080f', bone='chest', k=.4); m.ell(P3(o, *(d * q * .8 + n * sg * q * .36 + [0, 0, q * .3])), q * .12, '#ffe060', 'glow', 'chest' if p[2] > 0 else 'spine', .1, glow=.8)
        m.cut('ell', P3(o, *(d * q * .92 + [0, 0, -q * .28])), (q * .3, q * .36, q * .24), col='#3c0a12', bone='chest', k=.5)
    head(m, 5.4, sk, eye='#ffe060', jaw=.9); m.blood(P3(c, 3, 0, 0), 15, .9, seed=6); m.fade(9, 0, '#241c18', .8); return m

def tarborn():
    t = '#101014'; m = new('tarborn', skel(hip=23, sp=6, ch=15, neck=7, sw=12, hw=5.4, ua=12, fa=12, th=11, sh=11, hunch=6, out=.55), 2600, .75, 360); c, r, s = (m.joints[b] for b in ('chest', 'root', 'spine')); W = dict(mat='wet', bump=(1.3, .22), gloss=.95, mott=.2)
    m.ell(r, (7, 8, 6), t, bone='root', k=3, **W); m.ell(P3(s, 1, 0, 1), (8, 9.4, 8), t, bone='spine', k=3, **W); m.ell(P3(c, 0, 0, 2), (8.6, 12, 9), t, bone='chest', k=3, **W); m.ell(P3(c, -4, 0, 7), (7, 9, 5), t, bone='chest', k=3, **W)
    limb(m, 'arm', 'fore', 4.6, 3.8, t, 'wet', 'arm', .6, 2.5, bump=(1, .25), gloss=.95); limb(m, 'fore', 'hand', 4, 4.4, t, 'wet', 'fore', .4, 2.5, bump=(1, .25), gloss=.95); H = m.joints['handL']; m.ell(P3(H, 0, 0, -2), (4.6, 4, 5), t, bone='handL', k=2, sym=True, **W)
    for i, (x, y) in enumerate(((2, 1), (-1.5, 2), (0, -1.6))): m.cap(P3(H, x, y, -4), P3(H, x * 1.2, y, -10 - i * 2), 1.2, .5, t, 'wet', 'handL', 1.2, sym=True)
    limb(m, 'thigh', 'shin', 5.4, 4.6, t, 'wet', 'thigh', .4, 2.5, bump=(1, .25), gloss=.95); limb(m, 'shin', 'foot', 4.6, 5, t, 'wet', 'shin', 0, 2.5, bump=(1, .25), gloss=.95); m.ell(P3(m.joints['footL'], 1, 0, -.4), (7, 5.4, 2.6), t, bone='footL', k=2, sym=True, **W)
    h = P3(m.joints['head'], 2, 0, 3.4); m.ell(h, (5.6, 5, 5.6), t, bone='head', k=2.5, **W); m.cap(P3(c, 0, 0, 6), h, 4.4, 4, t, 'wet', 'head', 2.5); m.ell(P3(h, 4.6, 2, .8), 1.1, '#ffa428', 'glow', 'head', .1, glow=1, sym=True, mott=0); m.cut('ell', P3(h, 5, 0, -3), (2.6, 2.6, 1.8), col='#5a2606', bone='head', k=.6)
    for i in range(7): a = i * .9; p = P3(c, np.cos(a) * 7.5, np.sin(a) * 9.6, -2); m.cap(p, P3(p, 0, 0, -9 - (i * 5) % 7), 1.3, .5, t, 'wet', 'spine', 1.4)
    for p in ((6, 5, 4), (-7, -4, 7), (3, -9, 6)): m.cap(P3(c, *p), P3(c, p[0] * 1.45, p[1] * 1.4, p[2] + 4), .9, .5, '#8d8064', 'bone', 'chest', .5)
    m.edge = .3; return m

def smoker():
    sk = '#6c6862'; m = new('smoker', skel(hip=23, sp=6, ch=15, neck=7, sw=11, hw=5.2, ua=11, fa=11, th=11, sh=11, hunch=6, out=.6), 2700, .72, 360); c, r, s = (m.joints[b] for b in ('chest', 'root', 'spine')); torso(m, sk, None, 10.5, 7.4, belly=1.6, k=2.5)
    m.ell(P3(c, -6, 0, 5), (8.5, 11, 8), '#3a3532', 'skin', 'chest', 2.5, bump=(1, .3))
    for x, y, z, q in ((-8, 5, 14, 2.6), (-7, -5, 15.5, 2.9), (-11, 0, 11.5, 2.3), (-3, 8.5, 11, 2)): m.cap(P3(c, x * .7, y * .9, z - 9), P3(c, x, y, z), q + .8, q, '#2b2725', 'skin', 'chest', 1.2); m.cut('ell', P3(c, x, y, z + 1), (q * .7, q * .7, 2.2), col='#ff6a1c', mat='glow', bone='chest', k=.3, glow=.8, mott=.5)
    ck = lambda X, col, N: col * (1 - np.clip(1 - np.abs(fbm(X, .3, 21) - .5) * 26, 0, 1)[:, None]) + rgb('#ff6a1c') * np.clip(1 - np.abs(fbm(X, .3, 21) - .5) * 26, 0, 1)[:, None]
    m.P[-9].paint = m.P[1].paint = m.P[2].paint = ck
    limb(m, 'arm', 'fore', 3.6, 2.8, sk, 'skin', 'arm', .3); limb(m, 'fore', 'hand', 2.8, 2, '#3a3532', 'skin', 'fore', .3); hand(m, '#2b2725', 2.1, 3); limb(m, 'thigh', 'shin', 4.6, 3.4, '#2d2b2c', 'cloth', 'thigh', .4); limb(m, 'shin', 'foot', 3.3, 2.5, '#2d2b2c', 'cloth', 'shin'); shoe(m, '#1c1816', 6, 2.8); head(m, 5.3, sk, eye='#ff7a3a', jaw=1.2); m.ell(P3(m.joints['jaw'], .6, 0, -2.6), (1.6, 1.6, 1.2), '#ff7a2a', 'glow', 'head', .2, glow=.7); m.fade(28, 60, '#1b1715', .5); m.fade(9, 0, '#1d1815', .8); return m

def disruptor():
    sk = '#6f8187'; m = new('disruptor', skel(hip=25, sp=5, ch=13, neck=9, sw=9, hw=4.4, ua=11, fa=11, hunch=4), 2700, .65, 360); c, r = m.joints['chest'], m.joints['root']; torso(m, sk, '#b0672a', 8.6, 5.2, mat='cloth'); m.box(P3(c, 1.2, 0, 3), (5.4, 7.6, 1), '#c9c4a0', 'cloth', 'chest', .3, rd=.6); m.box(P3(c, 1.2, 0, -2), (5.4, 7.2, .9), '#c9c4a0', 'cloth', 'chest', .3, rd=.6)                          # lineman's vest
    limb(m, 'arm', 'fore', 3, 2.4, '#b0672a', 'cloth', 'arm', .2); limb(m, 'fore', 'hand', 2.3, 1.6, sk, 'skin', 'fore', .2); hand(m, '#4a5f68', 2, 3); limb(m, 'thigh', 'shin', 3.8, 2.8, '#2b3440', 'cloth', 'thigh', .3); limb(m, 'shin', 'foot', 2.7, 2.1, '#2b3440', 'cloth', 'shin'); shoe(m, '#1e1b1a', 5.8, 2.5)
    b = P3(c, -7.4, 0, 2); m.box(b, (3.4, 6, 6.4), '#3c4348', 'metal', 'chest', .3, rd=1); [m.box(P3(b, -3.4, 0, z), (.6, 5, .5), '#22272b', 'metal', 'chest', .1) for z in (-3.6, -1.2, 1.2)]
    for y in (-3.6, 3.6):
        m.cyl(P3(b, 0, y, 5), P3(b, -1.2, y * 1.5, 17), 1, .8, '#4c3a2c', 'metal', 'chest', .2); [m.tor(P3(b, -.2 - i * .24, y * (1.05 + i * .1), 7 + i * 2), 1.7, .55, '#b06a34', 'metal', 'chest', .1) for i in range(5)]; m.ell(P3(b, -1.3, y * 1.55, 18.6), 2.3, '#8fe9ff', 'glow', 'chest', .2, glow=.9, mott=.1)
    m.cap(P3(b, 0, 5.6, 0), m.joints['armL'], .7, None, '#1a1d20', 'leather', 'chest', .2); m.cap(P3(b, 0, -5.6, 0), m.joints['armR'], .7, None, '#1a1d20', 'leather', 'chest', .2)
    vn = lambda X, col, N: col + (rgb('#7fe4ff') - col) * np.clip(1 - np.abs(fbm(X, .32, 31) - .5) * 30, 0, 1)[:, None] * .7
    for p in m.P:
        if p.mat == 'skin': p.paint = vn; p.glow = .02
    h = head(m, 5.4, sk, eye='#9ff4ff', jaw=.8); m.ell(P3(h, -.6, 0, 2.4), (6, 5.4, 4.6), '#c8952a', 'paint', 'head', .3); m.cyl(P3(h, 0, 0, 1.2), P3(h, .4, 0, 2), 7, 7, '#c8952a', 'paint', 'head', .3, rd=.4); m.blood(P3(c, 5, 0, 0), 10, .8, seed=5); m.fade(9, 0, '#241d17', .8); return m

def gravecaller():
    rb = '#241c30'; m = new('gravecaller', skel(hip=27, sp=6, ch=15, neck=10, sw=8, hw=3.4, ua=11, fa=12, th=13, sh=13, hunch=4, out=.7, fwd=.25), 3000, .7, 380); c, r = m.joints['chest'], m.joints['root']
    m.cyl(P3(r, 0, 0, 10), (0, 0, 1), 6, 11.5, rb, 'cloth', 'root', 3, rd=1, bump=(2.2, .2)); m.ell(P3(c, -.6, 0, 2), (6.6, 9.4, 7), rb, 'cloth', 'chest', 3, bump=(.8, .3)); m.ell(P3(c, -2, 0, 6), (7, 10.6, 4.6), '#392d48', 'cloth', 'chest', 1.4, bump=(1.1, .35)); m.cut('box', P3(r, 9, 0, -14), (9, 1.2, 14), col='#0c0910', mat='cloth', bone='root', k=1)
    A, F, H = (m.joints[b] for b in ('armL', 'foreL', 'handL')); m.cap(A, F, 3, 3.6, rb, 'cloth', 'armL', 1.4, sym=True, bump=(.6, .4)); m.cap(F, lerp(F, H, .7), 3.2, 4.8, rb, 'cloth', 'foreL', 1.2, sym=True, bump=(.9, .4)); m.cap(F, H, 1.2, .9, '#b9ad8c', 'bone', 'foreL', .3, sym=True); hand(m, '#b9ad8c', 1.5, 4.4, nail='#8d8062')
    h = P3(m.joints['head'], 2.4, 0, 3.6); m.ell(P3(h, -2, 0, .4), (6.6, 6.2, 7), '#1a1422', 'cloth', 'head', 1.4); m.cut('ell', P3(h, 4, 0, -.8), (5, 4.4, 5.4), col='#07050a', mat='cloth', bone='head', k=.8)
    m.ell(P3(h, 2.2, 0, .8), (4.4, 3.6, 4), '#d5cbb0', 'bone', 'head', .3); m.cap(P3(h, 4, 0, -.6), P3(h, 9.4, 0, -3.6), 2.2, 1.3, '#d5cbb0', 'bone', 'head', 1); m.cut('ell', P3(h, 5, 2.6, .8), 1.2, col='#150b1e', bone='head', k=.3, sym=True); m.ell(P3(h, 4.6, 2.3, .8), .85, '#c79aff', 'glow', 'head', .1, glow=1, sym=True, mott=0)     # stag skull
    for a, b, q in (((0, 3, 4), (-3, 7.5, 10), 1), ((-3, 7.5, 10), (-1, 10, 17), .8), ((-3, 7.5, 10), (-8, 10, 13), .7), ((-1.6, 9, 14), (3.4, 11, 18), .6), ((-1.4, 5.5, 7), (3.6, 8.6, 11), .7)): m.cap(P3(h, *a), P3(h, *b), q, q * .6, '#a89a78', 'bone', 'head', .5, sym=True)
    R = m.joints['handR']; top = P3(R, 3, 0, 27); m.cap(P3(R, 1, 0, -14), top, .95, .8, '#3a2c20', 'wood', 'handR', .3, bump=(.4, .4)); m.tor(P3(top, 2, 0, 1.4), 3.4, .7, '#3a2c20', 'wood', 'handR', .4, r3=(90, 0, 0)); m.ell(P3(top, 2, 0, 1.2), 1.9, '#b78cff', 'glow', 'handR', .2, glow=1, mott=.2); m.cap(P3(top, 0, 0, -3), P3(top, .5, 2, -8), .5, .3, '#8d8062', 'bone', 'handR', .2)
    m.fade(10, 0, '#17120f', .7); return m

def juggernaut():
    sk = '#6e4436'; ir = '#4d4a48'; m = new('juggernaut', skel(hip=29, sp=7, ch=21, neck=6, sw=20, hw=8, ua=15, fa=16, th=15, sh=13, hunch=13, out=.5, fwd=.25, headf=5), 4400, 1.0, 560); c, r, s = (m.joints[b] for b in ('chest', 'root', 'spine'))
    hot = lambda X, col, N: col + (rgb('#ff5a16') - col) * np.clip(1 - np.abs(fbm(X, .13, 17) - .5) * 22, 0, 1)[:, None]
    m.ell(r, (10, 11, 8), '#2a2523', 'leather', 'root', 3); m.ell(P3(s, 3, 0, 4), (12, 14, 11), sk, 'skin', 'spine', 4, paint=hot, glow=.03); m.ell(P3(c, 0, 0, 3), (15, 20, 13), sk, 'skin', 'chest', 4, paint=hot, glow=.03); m.ell(P3(c, -7, 0, 11), (12, 17, 8), sk, 'skin', 'chest', 4)
    m.ell(m.joints['armL'], (11, 11, 11), sk, 'skin', 'armL', 3, sym=True); limb(m, 'arm', 'fore', 7.4, 6, sk, 'skin', 'arm', 1.4, 3); limb(m, 'fore', 'hand', 6.6, 6, sk, 'skin', 'fore', 1.6, 3); H, F, A = (m.joints[b] for b in ('handL', 'foreL', 'armL')); m.ell(P3(H, 1, 1, -3), (8, 7, 7.4), sk, 'skin', 'handL', 2, sym=True); [m.cap(P3(H, 5.6 - i * 3.4, 3.5, -7), P3(H, 6 - i * 3.4, -1.6, -10), 2.2, 2, sk, 'skin', 'handL', .6, sym=True) for i in range(4)]
    M = dict(mat='metal', k=.4, bump=(.35, .2)); m.ell(P3(A, 0, 2, 4), (13, 11, 9), ir, bone='armL', sym=True, **M); [m.cap(P3(A, x, 4, 11), P3(A, x * 1.4, 8, 18), 2.2, .4, '#8f8a80', 'bone', 'armL', .4, sym=True) for x in (-6, 0, 6)]; m.cyl(lerp(F, H, .15), lerp(F, H, .85), 7.8, 7.6, ir, bone='foreL', sym=True, **M); [m.tor(lerp(F, H, t), 7.9, .9, '#7d7770', 'metal', 'foreL', .2, r3=(40, 0, 0), sym=True) for t in (.3, .7)]
    m.box(P3(c, 13, 0, 0), (2, 13, 9), ir, bone='chest', r3=(0, -14, 0), rd=2, **M); m.tor(P3(r, 1, 0, 6), 11.6, 1.8, '#2a2019', 'leather', 'root', .5); [m.cap(P3(c, 14, y, 8), P3(c, 15, y * .4, -14), .9, None, '#6b655e', 'metal', 'chest', .3) for y in (-9, 9)]
    h = P3(m.joints['head'], 5, 0, 2); m.ell(P3(h, -2, 0, 0), (7, 7, 7), sk, 'skin', 'head', 2); m.box(P3(h, 5, 0, 0), (2.4, 9, 8), ir, bone='head', r3=(0, -18, 0), rd=2.2, **M); m.cap(P3(h, 5, 7, 4), P3(h, 14, 12, 10), 2.6, .7, '#b3a888', 'bone', 'head', .8, sym=True)       # ram plate and horns
    m.cut('box', P3(h, 8, 3.6, 1.6), (2.6, 1.9, 1), col='#1a0804', bone='head', k=.2, rd=.4, sym=True); m.ell(P3(h, 6.6, 3.6, 1.8), (1.6, 1.7, .9), '#ff5a1a', 'glow', 'head', .1, glow=1, sym=True, mott=0)
    limb(m, 'thigh', 'shin', 7.8, 6, '#2a2523', 'leather', 'thigh', 1, 2.5); limb(m, 'shin', 'foot', 6, 4.8, sk, 'skin', 'shin', .8, 2); m.cyl(lerp(m.joints['shinL'], m.joints['footL'], .1), lerp(m.joints['shinL'], m.joints['footL'], .85), 7, 6.4, ir, bone='shinL', sym=True, **M); shoe(m, '#1c1816', 11, 5.4); m.blood(P3(c, 14, 0, 0), 22, .8, seed=6); m.blood(P3(h, 8, 0, 0), 12, 1, seed=7); m.blood(H, 13, 1, seed=8); m.blood(m.joints['handR'], 13, 1, seed=9); m.fade(14, 0, '#1f1814', .8); return m

def broodmother():
    sk = '#7f8456'; J = {'root': (0, 0, 20), 'spine': (4, 0, 24), 'chest': (13, 0, 30), 'head': (20, 0, 38), 'jaw': (22, 0, 40.4), 'armL': (14, 9, 36), 'foreL': (22, 14, 30), 'handL': (31, 11, 23), 'armR': (14, -9, 36), 'foreR': (22, -14, 30), 'handR': (31, -11, 23), 'x1': (-16, 0, 20)}
    par = dict(HP, x1='root')
    for i, (x, a) in enumerate(((7, .5), (0, 1.35), (-7, 2.2))):
        for s, y in (('L', 1), ('R', -1)): J[f'leg{i}{s}'] = (x, 8 * y, 19); J[f'low{i}{s}'] = (x + np.cos(a) * 17, (8 + np.sin(a) * 15) * y, 25); par[f'leg{i}{s}'] = 'root'; par[f'low{i}{s}'] = f'leg{i}{s}'
    m = Model('broodmother', 1.0, 4600, J, {k: v for k, v in par.items() if k in J}, 560); m.ell((0, 0, 20), (13, 11, 9), sk, 'skin', 'root', 4); m.ell((-19, 0, 21), (19, 17, 15), sk, 'wet', 'x1', 4, gloss=.7, mott=.5); m.cap((4, 0, 24), (13, 0, 32), 7, 6, sk, 'skin', 'spine', 4); m.ell((14, 0, 34), (6.4, 9, 7), sk, 'skin', 'chest', 3); rs = np.random.RandomState(8)
    for i in range(26): a, e = rs.uniform(0, 6.28), rs.uniform(-.1, 1.4); q = rs.uniform(2.2, 5); m.ell((-19 + 18 * np.cos(a) * np.cos(e), 16 * np.sin(a) * np.cos(e), 21 + 14 * np.sin(e)), q, '#c9d66a' if i % 4 else '#8a3a2a', 'wet', 'x1', 1.3, glow=.3 if i % 4 else .05, gloss=.9, mott=.5)
    for i in range(3):
        a, b = J[f'leg{i}L'], J[f'low{i}L']; f = (b[0] + (b[0] - a[0]) * .55, b[1] + 9, 0); m.cap(a, b, 3.4, 2.2, sk, 'skin', f'leg{i}L', 2, sym=True); m.ell(b, 2.9, '#b4a884', 'bone', f'low{i}L', 1, sym=True); m.cap(b, f, 2.4, .5, '#8d8462', 'bone', f'low{i}L', 1, sym=True)
    limb(m, 'arm', 'fore', 2.8, 2, sk, 'skin', 'arm'); limb(m, 'fore', 'hand', 2.2, 1.5, sk, 'skin', 'fore', .3); hand(m, sk, 2.1, 5, nail='#d3c79f', spread=1); m.ell((19, 3.4, 33), (3, 3.2, 3.4), sk, 'skin', 'chest', 1.2, sym=True); h = head(m, 5.6, sk, eye='#f0ff80', jaw=1.4)
    for i in range(9): a = 1.3 + i * .46; m.cap(P3(h, np.cos(a) * 4.6, np.sin(a) * 4.6, 2.4), P3(h, np.cos(a) * 7 - 3, np.sin(a) * 7, -9 - i % 3 * 3), 1.5, .5, '#26241a', 'cloth', 'head', .7)
    m.blood((-8, 0, 28), 20, .85, '#4a5414', seed=6); m.blood(J['jaw'], 8, 1, seed=7); m.blood(J['handL'], 9, 1, seed=8); m.blood(J['handR'], 9, 1, seed=9); return m

def wyrmhead(gore):
    bn = '#cdbf98' if not gore else '#a8604c'; k = 1.42 if gore else 1; J = {'root': (0, 0, 13 * k), 'head': (4 * k, 0, 15 * k), 'jaw': (6 * k, 0, 11 * k), 'x1': (8 * k, 8 * k, 11 * k), 'x2': (8 * k, -8 * k, 11 * k)}
    m = Model('gorewyrm' if gore else 'wyrm', .75 * k, 3400, J, dict(head='root', jaw='head', x1='head', x2='head'), 460); q = lambda *a: tuple(np.array(a) * k); mt = 'wet' if gore else 'bone'; b = dict(bump=(1.1, .25)) if gore else {}
    m.ell(q(-4, 0, 14), q(13, 14, 10), bn, mt, 'root', 3, **b); m.ell(q(6, 0, 16), q(14, 11.5, 9), bn, mt, 'head', 3, **b); m.ell(q(16, 0, 13), q(9, 7, 6), bn, mt, 'head', 3, **b); m.cut('ell', q(12, 7.5, 18), q(5, 3.8, 3.6), col='#1a0d08', bone='head', k=1.2, sym=True); m.ell(q(11, 6, 17.6), 1.9 * k, '#ff7a2a' if not gore else '#ffd040', 'glow', 'head', .2, glow=1, sym=True, mott=0); m.cut('ell', q(22, 2, 16), q(2.6, 1.2, 1.6), col='#1a0d08', bone='head', k=.5, sym=True)
    m.ell(q(12, 0, 7.4), q(12, 6, 2.8), bn, mt, 'jaw', 1.2, **b); [(m.cap(q(9 + i * 3.4, 5.4 - i * .8, 11), q(9.6 + i * 3.4, 5.6 - i * .8, 6.4), 1.2 * k, .3 * k, '#eadfbd', 'bone', 'head', .3, sym=True), m.cap(q(11 + i * 3.2, 4.8 - i * .8, 8), q(11.4 + i * 3.2, 5.2 - i * .8, 12), .9 * k, .25 * k, '#ddd0a8', 'bone', 'jaw', .3, sym=True)) for i in range(4)]
    for a, c, r1, r2 in (((8, 9, 11), (21, 16, 8), 2.8, 1.9), ((21, 16, 8), (31, 6, 7), 2, .4)): m.cap(q(*a), q(*c), r1 * k, r2 * k, '#6b3a26' if not gore else '#4a1510', 'bone', 'x1', .8); m.cap(q(a[0], -a[1], a[2]), q(c[0], -c[1], c[2]), r1 * k, r2 * k, '#6b3a26' if not gore else '#4a1510', 'bone', 'x2', .8)
    for a, c in (((2, 7, 21), (-12, 13, 29)), ((-4, 3, 23), (-17, 5, 33)), ((-6, 10, 18), (-17, 18, 21))): m.cap(q(*a), q(*c), 2.4 * k, .4 * k, bn, 'bone', 'head', 1, sym=True)
    m.blood(q(18, 0, 9), 16 * k, 1, seed=5);
    if gore: m.blood(q(-4, 0, 18), 24 * k, .8, '#5c0f0a', seed=9)
    return m
def wyrmseg(gore):
    bn = '#c6b78f' if not gore else '#97493a'; k = 1.38 if gore else 1; J = {'root': (0, 0, 12 * k), 'x1': (0, 9 * k, 12 * k), 'x2': (0, -9 * k, 12 * k)}; m = Model('goreseg' if gore else 'wyrmseg', .75 * k, 1700, J, dict(x1='root', x2='root'), 300); q = lambda *a: tuple(np.array(a) * k); mt = 'wet' if gore else 'bone'; b = dict(bump=(1.2, .25)) if gore else {}
    m.ell(q(0, 0, 13), q(12, 11.5, 8), '#5a3a2c' if not gore else '#6e1c14', 'wet', 'root', 2, bump=(.8, .3)); m.ell(q(1.5, 0, 17), q(11.5, 13.4, 6), bn, mt, 'root', 1.2, **b); m.cut('ell', q(-11, 0, 19), q(5, 13, 5), col='#3a2018', bone='root', k=1); m.cap(q(2, 0, 21), q(-7, 0, 30), 2.8 * k, .5 * k, bn, 'bone', 'root', 1.4); m.cap(q(2, 6, 20), q(-5, 10, 26), 1.8 * k, .4 * k, bn, 'bone', 'root', 1, sym=True)
    for sy, bone in ((1, 'x1'), (-1, 'x2')): m.cap(q(0, 9 * sy, 12), q(4, 19 * sy, 15), 2.2 * k, 1.6 * k, bn, 'bone', bone, .8); m.cap(q(4, 19 * sy, 15), q(6, 25 * sy, 0), 1.7 * k, .4 * k, '#6b3a26' if not gore else '#4a1510', 'bone', bone, .6)
    if gore: [m.tor(q(-4 + i * 4, 0, 15), 11.6 * k, .9 * k, '#c9b48e', 'bone', 'root', .5, r3=(0, 90, 0), arc=1.9) for i in range(3)]
    m.blood(q(0, 0, 16), 16 * k, .9 if gore else .55, seed=6); return m

def boss():
    from abomination import abomination; return abomination()
def colossus():
    st = '#7d776c'; m = new('colossus', skel(hip=42, sp=10, ch=33, neck=6, sw=31, hw=13, ua=25, fa=27, th=22, sh=19, hunch=11, out=.42, fwd=.15, headf=4), 6200, 1.45, 800); c, r, s = (m.joints[b] for b in ('chest', 'root', 'spine')); B = dict(bump=(1.6, .11)); hot = lambda X, col, N: col + (rgb('#ff6a2a') - col) * np.clip(1 - np.abs(fbm(X, .075, 41) - .5) * 30, 0, 1)[:, None]
    moss = lambda X, col, N: hot(X, col, N) * (1 - np.clip(N[:, 2:3] * 1.6 * (fbm(X, .1, 5)[:, None] - .36) * 4, 0, .85)) + rgb('#46522c') * np.clip(N[:, 2:3] * 1.6 * (fbm(X, .1, 5)[:, None] - .36) * 4, 0, .85); O = dict(mat='stone', paint=moss, **B)
    m.box(P3(r, 0, 0, 1), (13, 16, 11), st, bone='root', k=3, rd=6, **O); m.box(P3(s, 2, 0, 7), (13, 16, 12), '#5d574e', bone='spine', k=3, rd=6, **O); m.box(P3(c, 0, 0, 4), (18, 26, 17), st, bone='chest', k=3, rd=8, r3=(0, 12, 0), **O); m.box(P3(c, -10, 0, 17), (12, 20, 8), st, bone='chest', k=3, rd=5, r3=(0, 10, 0), **O)
    m.box(P3(m.joints['armL'], 0, 3, 5), (15, 13, 13), st, bone='armL', k=2, rd=6, r3=(18, 0, 6), sym=True, **O); A, F, H = (m.joints[b] for b in ('armL', 'foreL', 'handL')); m.cyl(A, F, 10, 9, '#5d574e', bone='armL', k=2, rd=3, sym=True, **O); m.cyl(lerp(F, H, -.05), H, 11, 13, st, bone='foreL', k=2, rd=4, sym=True, **O); m.box(P3(H, 1, 0, -7), (12, 11, 10), st, bone='handL', k=2, rd=5, sym=True, **O)
    m.cyl(m.joints['thighL'], m.joints['shinL'], 12, 10, '#5d574e', bone='thighL', k=2, rd=4, sym=True, **O); m.cyl(P3(m.joints['shinL'], 0, 0, 3), P3(m.joints['footL'], 0, 0, 0), 11, 13, st, bone='shinL', k=2, rd=4, sym=True, **O); m.box(P3(m.joints['footL'], 4, 0, 1), (16, 12, 5), st, bone='footL', k=2, rd=4, sym=True, **O)
    h = P3(m.joints['head'], 6, 0, 3); m.box(h, (9, 8.4, 9), st, bone='head', k=2, rd=4, **O); m.cut('box', P3(h, 9, 0, 1.5), (4, 6.4, 1.8), col='#1c0c05', mat='stone', bone='head', k=.6, rd=.8); m.ell(P3(h, 7.4, 3.4, 1.5), (1.6, 2, 1.3), '#ff7a2a', 'glow', 'head', .2, glow=1, sym=True, mott=0)
    [m.cap(P3(c, 4, -26 + i * 3, 19 - i * 3.6), P3(c, 13, -16 + i * 6, 12 - i * 7), 1.4, None, '#4a4038', 'metal', 'chest', .4) for i in range(4)]; [m.cap(P3(c, -14, y, 23), P3(c, -23, y * 1.4, 38 + (y % 5)), 2.4, .8, '#3b3026', 'bark', 'chest', 1.4) for y in (-13, -3, 9)]; m.edge = .7; m.fade(22, 0, '#2a241c', .7); return m

def gorefly():
    J = {'root': (0, 0, 0), 'head': (4.4, 0, .6), 'x1': (0, 1.6, 2.4), 'x2': (0, -1.6, 2.4)}; m = Model('gorefly', .42, 900, J, dict(head='root', x1='root', x2='root'), 160); m.ell((-5, 0, -1), (6, 4, 3.8), '#8e1a12', 'wet', 'root', 1.2, gloss=.95, glow=.08, mott=.5); m.ell((1.5, 0, .6), (3.4, 2.8, 2.7), '#2c1a16', 'leather', 'root', 1); m.ell((5.4, 0, .5), (2.2, 2.3, 2), '#2c1a16', 'leather', 'head', .5)
    m.ell((6.2, 1.5, 1.1), 1.1, '#ffb040', 'glow', 'head', .1, glow=.8, sym=True, mott=0); m.cap((7, 0, -.4), (10.4, 0, -2.4), .6, .15, '#5a4a3a', 'bone', 'head', .3); [m.tor((-3 - i * 2.4, 0, -1), 3.7 - i * .5, .3, '#4a0d09', 'wet', 'root', .2, r3=(0, 90, 0)) for i in range(3)]
    [m.cap((1 - i * 1.4, 2, -.6), (2 - i * 2.6, 6, -4), .5, .2, '#1f1512', 'bone', 'root', .3, sym=True) for i in range(3)]; m.ell((-3.5, 6, 3.4), (5.4, 3.4, .5), '#b8a58c', 'leaf', 'x1', .2, r3=(8, 0, -28)); m.ell((-3.5, -6, 3.4), (5.4, 3.4, .5), '#b8a58c', 'leaf', 'x2', .2, r3=(-8, 0, 28)); return m

# ------------------------------------------------------------------ survivors: practical coats, one player-coloured piece each
def survivor(name, skin, coat, trouser, hat, hairc, pack='#4b4a38', slim=0):
    m = new(name, skel(hip=24, sp=5, ch=12, neck=8, sw=7.6 - slim, hw=3.9, ua=9.5, fa=9.5, hunch=1, out=.45), 2600, .58, 340); c, r = m.joints['chest'], m.joints['root']; W = 8 - slim
    torso(m, skin, coat, W, 5, mat='cloth'); m.cyl(P3(r, 0, 0, 3), P3(r, 0, 0, -5), 5.4, 6.4 - slim, coat, 'cloth', 'root', 1.4, bump=(.5, .35)); m.tor(P3(r, 0, 0, 2.4), 5.5, .85, '#2a1f16', 'leather', 'root', .3); m.box(P3(r, 5.4, 0, 2.4), (.6, 1.3, 1.1), '#b08d4c', 'metal', 'root', .1, rd=.3); m.box(P3(r, .5, 5.8, 1), (1.8, 1.1, 1.9), '#3b2c1e', 'leather', 'root', .2, sym=True)
    limb(m, 'thigh', 'shin', 3.5, 2.7, trouser, 'cloth', 'thigh', .4); limb(m, 'shin', 'foot', 2.6, 2.2, trouser, 'cloth', 'shin', .2); K, F = m.joints['shinL'], m.joints['footL']; m.cyl(lerp(K, F, .5), F, 2.9, 2.6, '#2c211a', 'leather', 'shinL', .4, sym=True); shoe(m, '#2c211a', 5.6, 2.5); m.box(P3(K, 2.4, 0, 0), (.8, 2, 2.3), '#26282b', 'leather', 'shinL', .3, sym=True, rd=.7)
    limb(m, 'arm', 'fore', 2.9, 2.5, coat, 'cloth', 'arm', .3); limb(m, 'fore', 'hand', 2.4, 1.9, coat, 'cloth', 'fore', .2); H = m.joints['handL']; m.ell(P3(H, .6, .4, -.8), (2, 1.6, 2.1), '#33281f', 'leather', 'handL', .5, sym=True); m.tor(lerp(m.joints['armL'], m.joints['foreL'], .5), 2.9, .75, '#dddddd', 'tint', 'armL', .3, r3=(27, 0, 0), sym=True)
    m.tor(P3(c, .8, 0, 7), 4.2, 1.9, '#dddddd', 'tint', 'chest', .6, r3=(0, 14, 0), bump=(.35, .6)); m.cap(P3(c, 4.4, 1.5, 5.4), P3(c, 5.8, 3, -.5), 1.3, .9, '#dddddd', 'tint', 'chest', .5)                                    # scarf in the player's colour
    b = P3(c, -7, 0, .4); m.box(b, (3, 5.6, 6.6), pack, 'cloth', 'chest', .5, rd=2, bump=(.3, .5)); m.box(P3(b, -2.8, 0, -1.6), (1.2, 3.8, 2.8), pack, 'cloth', 'chest', .3, rd=1); m.cyl(P3(b, 0, -6.4, 7.4), P3(b, 0, 6.4, 7.4), 2.3, None, '#6b5b45', 'cloth', 'chest', .3, rd=1); [m.tor(P3(b, 0, y, 7.4), 2.4, .4, '#2a1f16', 'leather', 'chest', .1, r3=(90, 0, 0)) for y in (-3.4, 3.4)]; [m.cap(P3(c, -4, y, 6.6), P3(c, 4.8, y, 2), .8, None, '#2a1f16', 'leather', 'chest', .2) for y in (-4.4, 4.4)]; m.box(P3(b, .4, 5.9, -2), (1.8, 1, 2.6), '#8a3a22', 'paint', 'chest', .2, rd=.6); m.cyl(P3(c, 5.6, -3.4, 4), P3(c, 7.6, -3.4, 4), 1.1, 1.4, '#33363a', 'metal', 'chest', .2, rd=.3); m.ell(P3(c, 7.6, -3.4, 4), (.5, 1, 1), '#fff2c8', 'glow', 'chest', .1, glow=1, mott=0)
    h = P3(m.joints['head'], .8, 0, 4); q = 5; m.cap(P3(c, .4, 0, 6), P3(h, 0, 0, -3), 2.4, None, skin, 'skin', 'head', 1); m.ell(h, (q, q * .88, q * 1.08), skin, 'skin', 'head', 1.4); m.ell(P3(h, 2.2, 0, -2.6), (2.7, 2.8, 2.6), skin, 'skin', 'head', 1.2); m.ell(P3(h, 4.8, 0, -.8), (1, .8, 1.3), skin, 'skin', 'head', .6); m.ell(P3(h, 4.3, 1.8, .5), (.6, .7, .5), '#1a1412', 'wet', 'head', .1, sym=True)
    if hairc: m.ell(P3(h, -1, 0, 1.2), (q * .98, q * .98, q * 1.02), hairc, 'cloth', 'head', .3, bump=(.5, .7))
    if hat == 'cap': m.ell(P3(h, -.2, 0, 2.6), (5.5, 5, 3.8), '#4a4f45', 'cloth', 'head', .2); m.ell(P3(h, 5.4, 0, 2.6), (3.4, 3.6, .7), '#3a3e36', 'cloth', 'head', .3)
    elif hat == 'beanie': m.ell(P3(h, -.3, 0, 2.4), (5.5, 5.1, 4.6), '#dddddd', 'tint', 'head', .2, bump=(.25, 1)); m.tor(P3(h, -.3, 0, 1.6), 4.9, 1, '#dddddd', 'tint', 'head', .4)
    elif hat == 'brim': m.cyl(P3(h, -.2, 0, 2.2), P3(h, -.2, 0, 3), 9, 8.8, '#5a4330', 'leather', 'head', .4, rd=.4, bump=(.5, .15)); m.ell(P3(h, -.2, 0, 4.4), (5.1, 4.6, 4), '#5a4330', 'leather', 'head', .8); m.tor(P3(h, -.2, 0, 3.6), 4.8, .7, '#2a1f16', 'leather', 'head', .2)
    elif hat == 'hood': m.ell(P3(h, -1.4, 0, .6), (6.2, 6, 6.6), coat, 'cloth', 'head', .5); m.cut('ell', P3(h, 5, 0, -.6), (4.4, 4, 5), col=skin, mat='skin', bone='head', k=.6); m.ell(P3(h, .8, 0, -.4), (4.6, 4.1, 5), skin, 'skin', 'head', .3); m.ell(P3(h, 4.4, 1.7, .4), (.6, .7, .5), '#1a1412', 'wet', 'head', .1, sym=True)
    m.fade(9, 0, '#2a2118', .55); return m

def all_():
    return [lambda: walker('walker', '#87907a', '#8f8f8a', '#3a3a40', '#2d241c', 1, scalp=1), lambda: walker('walker2', '#9a9484', '#a09a90', '#4a4238', None, 5, sleeve=.5, wound='ribs', tie='#5a1c1c'), lambda: walker('walker3', '#7f8a86', '#98989a', '#4d3f4a', '#5a4630', 9, sleeve=1, skirt=True, wound='arm'),
            lambda: walker('walker4', '#87806c', '#8a94a4', '#22262e', None, 12, kit='vest', wound='none'), lambda: walker('walker5', '#7c8478', '#a3a09a', '#2c3444', None, 15, sleeve=1, kit='hood', wound='belly'), lambda: walker('walker6', '#968872', '#968872', '#4b4436', '#8a877e', 18, sleeve=.12, kit='bare', wound='ribs', scalp=-1),
            runner, crawler, brute, bloater, screamer, leaper, ironhide, splitter, lambda: splitter(True), tarborn, smoker, disruptor, gravecaller, juggernaut, broodmother, lambda: wyrmhead(False), lambda: wyrmseg(False), lambda: wyrmhead(True), lambda: wyrmseg(True), boss, colossus, gorefly,
            lambda: survivor('surv0', '#c99a78', '#5a4a34', '#39404a', 'cap', '#3a2a1c'), lambda: survivor('surv1', '#8a5a3c', '#3e4a52', '#4a4236', 'beanie', None, '#5a3f2a', .7), lambda: survivor('surv2', '#d8b090', '#6a3a2c', '#33363c', 'brim', '#6b4a2a', '#3d4438'), lambda: survivor('surv3', '#a87450', '#46523a', '#3d3630', 'hood', None, '#51493a', .5)]

# how each skin is painted (skin.STYLE has the meanings and the defaults). texel = texels per unit
Z = dict(texel=4.3)
SKIN = dict(
    walker=dict(Z, seed=1, flay=.22, pattern='plaid', pcol='#2b2f3a', tear=.4), walker2=dict(Z, seed=2, flay=.36, pattern='pin', pcol='#33302c', tear=.42, rot=.5), walker3=dict(Z, seed=3, flay=.24, tear=.45, pattern='stripe', pcol='#5a5a60'),
    walker4=dict(Z, seed=12, flay=.25, tear=.35), walker5=dict(Z, seed=13, flay=.2, tear=.42), walker6=dict(Z, seed=14, flay=.40, tear=.5, rot=.7, vein=1),
    runner=dict(Z, seed=4, flay=.40, tear=.52, vein=.9), crawler=dict(Z, seed=5, flay=.42, tear=.6, rot=.6), brute=dict(seed=6, flay=.22, vein=1, rot=.4, texel=4.0, livid=.7, rust=.7), bloater=dict(seed=7, flay=.08, rot=.8, rotcol='#6b3a12', vein=1, veincol='#4a3a2a', texel=4.0, livid=.9, tear=.6),
    screamer=dict(Z, seed=8, flay=.22, rot=.3, vein=1, veincol='#2a2440', tear=.52, grime=.7), leaper=dict(Z, seed=10, flay=.36, vein=.9, rot=.5, tear=.6), ironhide=dict(Z, seed=11, rust=.7, tear=.45), splitter=dict(Z, seed=15, flay=.55, vein=1), splitling=dict(Z, seed=16, flay=.7, vein=1),
    tarborn=dict(seed=17, texel=3.5), smoker=dict(Z, seed=18, flay=.12, rot=.6), disruptor=dict(Z, seed=19, flay=.2, tear=.4, grime=.6), gravecaller=dict(Z, seed=20, tear=.52, grime=.5), juggernaut=dict(seed=21, flay=.25, rust=.75, texel=3.7, vein=.8), broodmother=dict(seed=22, flay=.2, vein=1, rot=.7, livid=.8, texel=3.7),
    boss=dict(seed=9, flay=.27, vein=1, rot=.5, livid=.9, tear=.62, rust=.6, hot=.8, hotat=((-4, 1, 88), 22, 44), texel=3.9),
    wyrm=dict(seed=23, texel=3.2), wyrmseg=dict(seed=24, texel=3.2), gorewyrm=dict(seed=25, texel=2.8), goreseg=dict(seed=26, texel=2.8), colossus=dict(seed=27, texel=2.7), gorefly=dict(seed=28, texel=5.4),
    **{f'surv{i}': dict(texel=5.0, seed=30 + i, flay=0, rot=0, vein=0, livid=.12, tear=-.6, grime=.42, rust=.35, bump=.8, gain=1.3) for i in range(4)},
)
