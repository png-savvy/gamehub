"""Everything that is not alive: builds, turret heads, guns, the campfire, drops, trees and rocks. A cell is 40 x 40, z up."""
import numpy as np
from sculpt import Model, rgb, fbm, V, MAT
C8 = lambda r, n, o=0: [(np.cos(o + i * 2 * np.pi / n) * r, np.sin(o + i * 2 * np.pi / n) * r) for i in range(n)]
def rust(amt=.5, f=.16, c='#6a3519', seed=11):
    def p(X, col, N): k = np.clip((fbm(X, f, seed, 3) - 1 + amt) * 6, 0, 1)[:, None]; return col * (1 - k) + rgb(c) * k * (.7 + .6 * fbm(X, .9, 3)[:, None])
    return p
def moss(c='#4a5426', at=.45, base=None):
    def p(X, col, N): k = np.clip((N[:, 2] - at) * 3, 0, 1) * np.clip((fbm(X, .11, 4, 3) - .42) * 6, 0, 1); k = k[:, None]; return col * (1 - k) + rgb(c) * k
    return p
def hazard(w=7):
    def p(X, col, N): s = ((X[:, 0] + X[:, 1] + X[:, 2]) / w % 2) < 1; g = np.clip((fbm(X, .3, 6) - .35) * 5, 0, 1); c = np.where(s[:, None], rgb('#c99a1e'), rgb('#1a1916')); return c * (.45 + .55 * g[:, None])
    return p
def grain(X, col, N): return col * (.78 + .44 * fbm(X * [.25, 1.6, 1.6], .5, 8, 3)[:, None])

# ---------------------------------------------------------------- walls
def wood():
    m = Model('wood', .75, 1500, low=150); W = dict(mat='wood', k=.15); rs = np.random.RandomState(3); m.box((0, 0, 9), (15.5, 15.5, 9), '#3a2c1f', 'wood', bump=(1.6, .3), mott=.5)
    cols = ['#7d5c3a', '#6b4d30', '#8a6844', '#5f4630']
    for x in (-16, 16):
        for y in (-16, 16): h = 31 + rs.rand() * 4; m.cyl((x, y, 0), (x, y, h - 4), 3.7, 3.4, '#5a4027', bump=(.4, .5), **W); m.cyl((x, y, h - 5), (x, y, h + 2), 3.3, .5, '#a5825a', **W)
    for i, z in enumerate((5, 13, 21)):
        for s in (-1, 1): a = rs.uniform(-3, 3); m.box((0, s * 18, z), (19.8, 1.5, 3.5), cols[(i + s) % 4], r3=(0, a, 0), rd=.5, bump=(.3, .4), paint=grain, **W); m.box((s * 18, 0, z), (1.5, 19.8, 3.5), cols[(i + s + 2) % 4], r3=(-a, 0, 0), rd=.5, bump=(.3, .4), **W)
    for i, y in enumerate((-11.5, -4, 3.8, 11.4)): m.box((0, y, 24 + (i % 2) * .7), (18.6, 3.3, 1.5), cols[i], r3=(rs.uniform(-3, 3), rs.uniform(-2, 2), rs.uniform(-4, 4)), rd=.5, bump=(.35, .4), paint=grain, **W)
    m.box((0, 0, 27.4), (22, 3, 1.5), '#96734b', r3=(0, 0, 41), rd=.5, bump=(.3, .4), **W); [m.ell((x, y, 26), .9, '#34312d', 'metal', k=.1) for x in (-13, 13) for y in (-11.5, -4, 3.8, 11.4)]; m.fade(10, 0, '#241a12', .7); return m
def steel():
    m = Model('steel', .75, 1500, low=130); P = rust(.42); M = dict(mat='metal', k=.15); m.box((0, 0, 15), (18.6, 18.6, 15), '#4e555c', rd=1.2, paint=P, **M)
    for s in (-1, 1):
        for x in (-12.5, 0, 12.5): m.box((x, s * 18.6, 15), (5.2, 1.1, 13.4), '#69727a', rd=.7, paint=P, **M); m.box((s * 18.6, x, 15), (1.1, 5.2, 13.4), '#69727a', rd=.7, paint=P, **M)
        m.box((0, s * 19, 28), (19.8, 1.6, 2.2), '#7c868e', rd=.6, paint=P, **M); m.box((s * 19, 0, 28), (1.6, 19.8, 2.2), '#7c868e', rd=.6, paint=P, **M)
    m.cut('box', (0, 0, 31.4), (15.6, 15.6, 2.2), col='#3f454b', mat='metal', k=.2)
    for a in (45, -45): m.box((0, 0, 29.2), (21, 2, 1), '#7c868e', r3=(0, 0, a), rd=.4, paint=P, **M)
    for x, y in ((-18, -18), (18, -18), (18, 18), (-18, 18)): m.cyl((x, y, 0), (x, y, 32), 2.8, 2.8, '#5b646b', paint=P, **M); m.ell((x, y, 32), 1.7, '#9aa3a9', 'metal', k=.2)
    m.ell((0, 0, 30), (3.2, 3.2, 1), '#8f989f', 'metal'); m.fade(9, 0, '#2c211a', .75); return m
def bunker():
    m = Model('bunker', .75, 1300, low=130); st = '#85837a'; m.box((0, 0, 17), (19.8, 19.8, 17), st, 'stone', rd=2.6, bump=(.5, .3), mott=.35); m.box((0, 0, 4), (20, 20, 4.4), '#6b6a62', 'stone', rd=1.4, bump=(.6, .3))
    m.cut('box', (0, 0, 35.5), (14, 14, 3.6), col='#5c5a53', mat='stone', k=.8, rd=1.5)
    for s in (-1, 1): m.cut('box', (0, s * 20, 21), (10, 3.6, 2.4), col='#171614', mat='stone', k=.3); m.cut('box', (s * 20, 0, 21), (3.6, 10, 2.4), col='#171614', mat='stone', k=.3)
    for p, r in (((18, 17, 34), 4.6), ((-19, 6, 33), 3.6), ((3, -20, 8), 3)): m.cut('ell', p, r, col='#9a978c', mat='stone', k=1, bump=(1, .4))
    for x, y in ((17, 15), (14, 18.4), (18.6, 12)): m.cap((x, y, 28), (x + 1.4, y + 1.2, 36), .55, None, '#6a3a20', 'metal', k=.1)
    m.box((0, 0, 32.2), (6, 6, .8), '#4c5157', 'metal', paint=rust(.55)); m.fade(12, 0, '#3a322a', .7); return m
def fence():
    m = Model('fence', .7, 1900, low=170); m.box((0, 0, 2.6), (19.4, 19.4, 2.8), '#6d6c66', 'stone', rd=1.2, bump=(.5, .3)); G = dict(mat='glow', k=.05, glow=.55, mott=0)
    for x in (-17, 17):
        for y in (-17, 17):
            m.cyl((x, y, 2), (x, y, 31), 1.9, 1.7, '#565d63', paint=rust(.4)); m.ell((x, y, 32), 2.4, '#7a838a', 'metal')
            for z in (11, 19, 27): m.cyl((x, y, z - 1.3), (x, y, z + 1.3), 3, 3, '#cfd6d4', 'paint', rd=.9)
    for z in (11, 19, 27):
        for s in (-1, 1): m.cap((-17, s * 17, z), (17, s * 17, z), .62, None, '#7fe4ff', **G); m.cap((s * 17, -17, z), (s * 17, 17, z), .62, None, '#7fe4ff', **G)
    m.box((0, 0, 8), (7.5, 6, 6), '#c79a24', 'paint', rd=1.2, paint=hazard(5)); m.cyl((0, 0, 13), (0, 0, 22), 3, 2.4, '#9c5a2c', 'metal'); [m.tor((0, 0, z), 3.4, .7, '#c98a4a', 'metal') for z in (15, 17.4, 19.8)]; m.ell((0, 0, 24), 2.9, '#a8f0ff', 'glow', glow=.8, mott=0); m.fade(6, 0, '#2c241c', .6); return m
def gate():
    m = Model('gate', .7, 1700, low=170); P = rust(.4)
    for x in (-17, 17): m.box((x, 0, 17), (2.8, 5, 17), '#4a5056', 'metal', rd=.8, paint=P); m.box((x, 0, 1.6), (3.4, 8, 1.8), '#5c5a54', 'stone'); m.ell((x, 0, 35), 2, '#7bff9a', 'glow', glow=.75, mott=0)
    for i, x in enumerate((-11.8, -7.1, -2.4, 2.4, 7.1, 11.8)): m.box((x, 0, 15 + (i % 2) * .6), (2.2, 1.6, 13.4), ['#7d5c3a', '#6b4d30', '#8a6844'][i % 3], 'wood', rd=.5, bump=(.3, .4))
    for z in (6, 24): m.box((0, 2, z), (14.6, .9, 2), '#5b646b', 'metal', rd=.4, paint=P); m.box((0, -2, z), (14.6, .9, 2), '#5b646b', 'metal', rd=.4, paint=P)
    m.box((0, 2.1, 15), (16.4, .8, 1.7), '#5b646b', 'metal', r3=(0, 32, 0), rd=.4, paint=P); m.box((0, -2.1, 15), (16.4, .8, 1.7), '#5b646b', 'metal', r3=(0, -32, 0), rd=.4, paint=P); m.fade(8, 0, '#241a12', .7); return m
def sandbag():
    m = Model('sandbag', .75, 1500, low=150); rs = np.random.RandomState(8); T = ['#8d7d5a', '#7d6e4e', '#978663', '#74684c']
    for z, xs, ys, a in ((4, (-10, 10), (-14.6, -4.9, 4.9, 14.6), 0), (11, (-14.6, -4.9, 4.9, 14.6), (-9.6, 9.6), 90), (18, (-9, 9), (-12, 0, 12), 0)):
        for x in xs:
            for y in ys: n = rs.uniform(-1, 1, 3); m.box((x + n[0] * .6, y + n[1] * .6, z + n[2] * .3), (10.2, 5.2, 4.1), T[rs.randint(4)], 'cloth', r3=(n[0] * 3, n[1] * 3, a + n[2] * 5), rd=3.8, k=.25, bump=(.5, .3), mott=.3)
    m.fade(9, 0, '#33281c', .7); return m
# ---------------------------------------------------------------- traps and things on the floor
def mud():
    m = Model('mud', .8, 900, low=60); m.box((0, 0, -1.6), (19.6, 19.6, 2.4), '#3a2818', 'wet', gloss=.72, rd=2, bump=(1.3, .13), mott=.6); [m.ell((x + i % 2 * 1.4, y - i % 3, .3), (4.4 + i % 3, 3.6, 1.1), '#4c3824', 'stone', k=3, bump=(.6, .4)) for i, (x, y) in enumerate(C8(16, 10))]
    for x, y in ((6, 3), (-8, 7), (-3, -8)): m.ell((x, y, 1.6), (3, 3, 1.1), '#2a1e12', 'wet', gloss=.95, k=1)
    return m
def beartrap():
    m = Model('beartrap', .5, 1400, low=90); P = rust(.55); m.cyl((0, 0, .6), (0, 0, 1.8), 5.2, 5, '#5b5f62', paint=P); m.box((0, 0, 1), (16, 1.6, .9), '#55595c', paint=P); m.tor((0, 0, 2.2), 12, 1.1, '#6d7276', paint=P)
    for i, (x, y) in enumerate(C8(12, 16, .2)): m.cap((x, y, 2.4), (x * .86, y * .86, 8.4), 1.2, .25, '#a9aeb0', 'metal', k=.3)
    for s in (-1, 1): m.tor((s * 15.4, 0, 2), 2.2, .9, '#6d7276', paint=P)
    for i in range(6): m.tor((17 + i * 1.6 * .6, 4 + i * 2.6, 1), 1.5, .5, '#6a6e70', r3=(90 * (i % 2), 0, 60), paint=P)
    m.blood((4, 6, 3), 9, .7, seed=2); return m
def torch():
    m = Model('torch', .6, 800, low=90); m.cap((0, 0, 0), (.6, .4, 33), 2.1, 1.7, '#5a4027', 'wood', bump=(.35, .4)); m.cyl((.6, .4, 30), (.8, .4, 38), 2.9, 3.9, '#3a332c', 'metal', paint=rust(.5)); m.ell((.8, .4, 38.4), (3.3, 3.3, 2.2), '#ff8a2a', 'glow', glow=.9, mott=.6)
    for i, (x, y) in enumerate(C8(5.6, 7)): m.ell((x, y, 1.4), (2.8, 2.4, 2.3), '#6d6b64', 'stone', bump=(.5, .4))
    m.cap((-4, 2, 0), (.2, .3, 14), 1.1, .9, '#4c3622', 'wood'); m.cap((3, -4, 0), (.4, .2, 13), 1.1, .9, '#4c3622', 'wood'); return m
def wire():
    m = Model('wire', .5, 2300, low=160); P = rust(.45)
    for i in range(8): x = -17 + i * 4.9; m.tor((x, 0, 8), 8, .55, '#8d949a', r3=(0, 90 + (12 if i % 2 else -12), 14 * (1 if i % 2 else -1)), paint=P)
    for i in range(8):
        x = -17 + i * 4.9
        for j in range(7): a = j * .9 + i; m.cap((x, np.cos(a) * 8 - 1.2, 8 + np.sin(a) * 8 - .7), (x + .4, np.cos(a) * 8 + 1.2, 8 + np.sin(a) * 8 + .7), .34, .34, '#b9bfc3', 'metal', k=.05)
    for x in (-18.4, 18.4): m.cap((x, 0, -1), (x, 0, 19), 1.2, 1, '#5a4027', 'wood')
    m.blood((2, 2, 9), 9, .55, seed=4); return m
def trail():
    m = Model('trail', .6, 900, low=80); W = dict(mat='wet', k=1); m.ell((0, 0, 1.6), (8, 5.4, 3), '#6a1511', bump=(.8, .4), **W); m.ell((7, 6, 1), (4.4, 3, 2), '#7a1c16', bump=(.6, .4), **W); m.ell((-8, -7, 1), (4, 5, 1.8), '#5c100d', bump=(.6, .4), **W)
    m.cap((-6, 2, 3), (9, -3, 4), 1.1, None, '#c9b998', 'bone'); m.ell((9.6, -3.6, 4), 1.9, '#c9b998', 'bone'); [m.cap((-3 + i * 2.6, -4, 2), (-2 + i * 2.6, 4, 5.4), .6, .5, '#bdaa88', 'bone') for i in range(4)]; m.cap((10, 9, 1), (-2, 13, 1), 1, .8, '#7a2a20', 'wet', k=1); return m
def ward():
    m = Model('ward', .6, 2100, low=170); bn = '#d3c6a5'; m.cap((0, 0, 0), (0, 0, 40), 2.8, 2.1, '#4a3524', 'wood', bump=(.5, .3)); m.cap((-1, -12, 27), (1, 12, 28), 1.5, 1.2, '#4a3524', 'wood', bump=(.3, .4))
    h = (2.4, 0, 41); m.ell(h, (5, 4.4, 5), bn, 'bone', k=1.6); m.cap((5, 0, 39.6), (12, 0, 34.6), 3, 1.9, bn, 'bone', k=1.6)
    for s in (-1, 1):
        m.cut('ell', (5.2, s * 3, 41.6), 1.9, col='#140c08', k=.4); m.cap((1, s * 3, 45), (-3, s * 11, 54), 1, .8, '#b8a680', 'bone'); m.cap((-3, s * 11, 54), (3, s * 14, 62), .8, .3, '#b8a680', 'bone'); m.cap((-2, s * 9, 51), (4, s * 8, 59), .7, .3, '#b8a680', 'bone'); m.cap((-3, s * 11, 54), (-6, s * 17, 57), .7, .25, '#b8a680', 'bone')
        for i in range(4): m.cap((0, s * (3.4 + i * 2.6), 27), (.6, s * (3.8 + i * 2.6), 17 - i % 2 * 4), .75, .5, ['#7a2a1c', '#3a2c20', '#8a7850'][i % 3], 'cloth')
        m.ell((0, s * 12.5, 23), (2, 1.8, 2.3), bn, 'bone')
    for i, (x, y) in enumerate(C8(12, 6, .5)): m.cyl((x, y, 0), (x, y, 4 + i % 3 * 1.6), 1.7, 1.5, '#d8cda9', 'paint', rd=.5); m.ell((x, y, 5.6 + i % 3 * 1.6), (.7, .7, 1.4), '#ffb040', 'glow', glow=1, mott=0)
    for x, y in C8(6, 7): m.ell((x, y, 1), (3, 2.6, 2), '#5f5d57', 'stone', bump=(.5, .4))
    return m
def spikes():
    m = Model('spikes', .6, 3000, joints={'root': (0, 0, 0), 'x1': (0, 0, 2)}, parents={'x1': 'root'}, low=150); P = rust(.5); m.box((0, 0, .8), (19, 19, 1.4), '#4d5257', paint=P, rd=.5)
    for s in (-1, 1): m.box((0, s * 18, 1.8), (19.4, 1.4, 1.6), '#6a7177', paint=P, rd=.4); m.box((s * 18, 0, 1.8), (1.4, 19.4, 1.6), '#6a7177', paint=P, rd=.4)
    for i in range(4):
        for j in range(4): x, y = -12 + i * 8 + (j % 2) * 1.4 - .7, -12 + j * 8; m.cap((x, y, 1), (x, y, 15), 2, .35, '#aeb4b7', 'metal', 'x1', k=.1)
    m.blood((3, -4, 8), 13, .75, seed=7); return m
def mine():
    m = Model('mine', .5, 700, low=60); m.cyl((0, 0, 0), (0, 0, 4), 9, 8.4, '#4d5238', 'paint', rd=1.4, paint=rust(.35)); m.cyl((0, 0, 4), (0, 0, 5.8), 4.6, 4, '#3a3e2c', 'paint'); [m.cap((x, y, 3.6), (x * 1.12, y * 1.12, 8), .5, .35, '#8d949a', 'metal') for x, y in C8(5.6, 3)]; m.ell((0, 0, 6.6), 1.3, '#ff3020', 'glow', glow=1, mott=0); m.box((0, 0, 3.9), (8.2, 1, .8), '#d0a02a', 'paint', k=.1); return m
def lamp():
    m = Model('lamp', .65, 1900, low=170); m.box((0, 0, 7), (12, 8.6, 7), '#a5751c', 'paint', rd=1.6, paint=rust(.38)); m.box((0, 0, 14.4), (9, 6, 1), '#26282a', 'metal'); [m.box((x, -8.8, 7), (.7, .6, 4.6), '#1d1e20', 'metal') for x in (-7, -4.4, -1.8, .8)]; m.cyl((8, 8.6, 5), (8, 10.4, 5), 3, 3, '#2b2d2f'); m.box((0, 0, .8), (15, 12, 1), '#3b3f43', 'metal', paint=rust(.5))
    m.cyl((0, 0, 14), (0, 0, 42), 1.7, 1.5, '#6d757b'); m.box((0, 0, 42), (2, 9.6, 1.4), '#555c62', 'metal')
    for a in range(4): t = a * np.pi / 2 + .78; x, y = np.cos(t) * 7, np.sin(t) * 7; m.box((x, y, 45), (2.6, 5, 4), '#33373b', 'metal', r3=(0, 18, np.degrees(t)), rd=1); m.box((np.cos(t) * 9.4, np.sin(t) * 9.4, 44.4), (.8, 4.2, 3.2), '#fff2cc', 'glow', r3=(0, 18, np.degrees(t)), glow=1, mott=0, rd=.4)
    m.cap((8, 8, 10), (2, 1.6, 26), .6, None, '#1a1a1a', 'leather'); m.fade(6, 0, '#2c221a', .7); return m
def lure():
    m = Model('lure', .65, 1900, low=160); m.cyl((0, 0, 0), (0, 0, 22), 9.6, 9.6, '#8a2f22', 'paint', rd=1, paint=rust(.5)); [m.tor((0, 0, z), 9.7, .8, '#7a3a2a', 'metal') for z in (7.4, 14.8, 21.6)]; m.box((0, 0, 27), (5, 10, 5), '#2a2d31', 'paint', rd=1.4); m.box((5.2, 0, 29), (.5, 6, 1.4), '#ffbe50', 'glow', glow=.7, mott=0)
    for s in (-1, 1): m.cyl((5, s * 5.4, 25.8), (6, s * 5.4, 25.8), 2.7, 2.7, '#8d949a'); m.cyl((0, s * 3, 34), (0, s * 13, 38), 1.6, 6.4, '#8f9a8c', 'paint', rd=.4, paint=rust(.35)); m.cut('ell', (0, s * 14.4, 38.6), (4.6, 2.6, 4.6), col='#171513', mat='metal', k=.3)
    m.cyl((0, 0, 30), (0, 0, 37), 1.2, 1.2, '#555c62'); m.cap((-3, 8, 31), (-7, 12, 48), .4, None, '#b5bcc0', 'metal'); m.ell((0, 0, 38.6), 1.7, '#ff2a1c', 'glow', glow=1, mott=0); m.fade(6, 0, '#241a14', .7); return m
def medic():
    m = Model('medic', .7, 1500, low=140); m.box((0, 0, 14), (15, 13, 14), '#c9cbc2', 'paint', rd=2, paint=rust(.3)); m.box((0, 0, 1.4), (17, 15, 1.6), '#55595c', 'metal'); m.box((0, 0, 28.4), (13, 11, 1.2), '#9ea19a', 'paint')
    for a, b in ((8, 2.6), (2.6, 8)): m.box((0, 0, 29.6), (a, b, .9), '#3cff8a', 'glow', glow=.75, mott=0, rd=.3); m.box((15.2, 0, 15), (.7, a * .8, b * .8), '#c22a22', 'paint', k=.1); m.box((0, 13.2, 15), (a * .8, .7, b * .8), '#c22a22', 'paint', k=.1); m.box((0, -13.2, 15), (a * .8, .7, b * .8), '#c22a22', 'paint', k=.1)
    m.cap((-12, -9, 28), (-12, -9, 42), .8, None, '#8d949a', 'metal'); m.cap((-12, -9, 42), (-6, -9, 42), .7, None, '#8d949a', 'metal'); m.box((-6, -9, 37), (1.8, 1.2, 4), '#8a1a16', 'wet', rd=.8, gloss=.8); m.cap((-6, -9, 33), (0, -11, 27), .35, None, '#7a1512', 'wet'); m.fade(7, 0, '#33291f', .7); return m
# ---------------------------------------------------------------- turrets
def tbase():
    m = Model('tbase', .7, 1500, low=140); P = rust(.46); m.box((0, 0, 3.4), (17, 17, 3.4), '#55544e', 'stone', rd=1.4, bump=(.5, .3)); m.cyl((0, 0, 6), (0, 0, 13), 13.5, 11.5, '#363c41', paint=P); m.cyl((0, 0, 12), (0, 0, 20.6), 6, 5, '#3d444a', paint=P); m.cyl((0, 0, 19), (0, 0, 21.6), 7.4, 7.4, '#474f55', paint=P); [m.ell((x, y, 13.2), 1.2, '#9aa3a9', 'metal') for x, y in C8(10.4, 8)]
    for a in (45, 135, 225, 315): t = np.radians(a); m.box((np.cos(t) * 14, np.sin(t) * 14, 8), (6, 1.6, 2), '#5b646b', 'metal', r3=(0, 24, a), paint=P, rd=.4)
    m.box((-14, 0, 9.6), (4, 6.6, 4), '#4a5236', 'paint', rd=.8, paint=rust(.35)); m.cap((-13, 4, 13), (-5, 3, 18), .8, None, '#1a1a1a', 'leather'); m.fade(6, 0, '#2c221a', .7); return m
def h_turret():
    m = Model('h_turret', .55, 1400, low=130); P = rust(.34); g = '#5d666d'; m.box((-1, 0, 5), (8, 6.4, 5), g, rd=1.4, paint=P); m.box((-9.6, 0, 6), (3.4, 5, 4), '#4a5236', 'paint', rd=.8)
    for s in (-1, 1): m.cyl((5, s * 3.7, 5), (25, s * 3.7, 5), 1.7, 1.5, '#2b2f33'); m.cyl((9, s * 3.7, 5), (19, s * 3.7, 5), 2.5, 2.5, '#454c52'); m.cyl((23, s * 3.7, 5), (27.6, s * 3.7, 5), 2.2, 2.2, '#1f2225'); m.box((0, s * 7.6, 3), (4, 1, 5.4), '#6d767d', paint=P)
    m.box((0, 0, 11.4), (4.4, 2.2, 1.6), '#24272a'); m.ell((4.4, 0, 11.6), (.8, 1.4, 1.2), '#5cc4ff', 'glow', glow=1, mott=0); m.cap((-7, 5, 8), (0, 5.6, 5), 1.2, None, '#a8823a', 'metal'); return m
def h_cannon():
    m = Model('h_cannon', .6, 1300, low=120); P = rust(.4); m.cyl((-6, 0, 2), (17, 0, 21), 7.4, 6.4, '#4d5459', paint=P); m.cyl((13, 0, 17.6), (18, 0, 22), 7.9, 7.9, '#697279', paint=P); m.cut('cyl', (12, 0, 17), (22, 0, 25.2), 4.6, 4.6, col='#0d0d0e', mat='metal', k=.2)
    for s in (-1, 1): m.box((0, s * 8.6, 5), (6.4, 1.5, 7), '#5b646b', rd=.8, paint=P); m.cyl((1, s * 6, 8), (1, s * 11.4, 8), 2.4, 2.4, '#8d979e'); m.cap((-8, s * 7, 0), (8, s * 7.6, 12), 1, None, '#b08a3a', 'metal')
    [m.cyl((-12, y, 0), (-12, y, 9), 2.3, 1.2, '#5a6138', 'paint') for y in (-5, 0, 5)]; m.box((-12, 0, 0), (3.6, 8, 1.6), '#3b3f43', paint=P); return m
def h_napalm():
    m = Model('h_napalm', .6, 1400, low=120); P = rust(.4); m.cap((-9, -6, 6), (-9, 6, 6), 6.4, None, '#96321c', 'paint', paint=rust(.42)); [m.tor((-9, y, 6), 6.6, .7, '#33373a', r3=(90, 0, 0)) for y in (-5, 5)]; m.cyl((-3, 0, 6), (18, 0, 12), 5.4, 6.2, '#454c52', paint=P); m.cyl((14, 0, 10.8), (19, 0, 12.4), 7, 7, '#c06a24', 'paint', paint=hazard(3.4)); m.cut('cyl', (13, 0, 10.6), (24, 0, 13.8), 4.4, 4.4, col='#ff7a1e', mat='glow', k=.2, glow=.55)
    m.box((0, 0, 3), (6, 7, 3.4), '#5b646b', rd=.8, paint=P); m.cap((-6, 4, 12), (6, 4.6, 12), 1, None, '#1a1a1a', 'leather', k=.4); m.cyl((-9, 0, 11), (-9, 0, 15), 1.6, 1.6, '#c9a03a'); return m
def tesla():
    m = Model('tesla', .65, 2300, low=190); m.box((0, 0, 3.4), (17.6, 17.6, 3.4), '#6b6a62', 'stone', rd=1.4, bump=(.5, .3)); m.cyl((0, 0, 6), (0, 0, 11), 12.6, 11, '#474e54', paint=rust(.4)); m.cyl((0, 0, 10), (0, 0, 42), 5, 3.4, '#3a2a20', 'paint')
    for i in range(12): m.tor((0, 0, 13 + i * 2.1), 6 - i * .14, .95, '#b56a34', 'metal', k=.05)
    m.tor((0, 0, 44), 8.4, 2.6, '#9aa5ad', 'metal'); m.ell((0, 0, 45.6), (5.4, 5.4, 4), '#7f8a92', 'metal'); m.ell((0, 0, 50), 2.6, '#8fe6ff', 'glow', glow=1, mott=0)
    for x, y in ((14, 14), (-14, 14), (14, -14), (-14, -14)): m.cyl((x, y, 6), (x, y, 17), 1.6, 1.4, '#cfd6d4', 'paint'); m.ell((x, y, 18), 1.7, '#7fe4ff', 'glow', glow=.65, mott=0); m.cap((x, y, 9), (x * .5, y * .5, 9), .7, None, '#1a1a1a', 'leather')
    return m
def b_heavy():
    m = Model('b_heavy', .75, 1500, low=130); P = rust(.45); m.box((0, 0, 5), (19.6, 19.6, 5), '#5d5c56', 'stone', rd=1.6, bump=(.6, .3)); m.cyl((0, 0, 9), (0, 0, 17), 17, 14.6, '#3e444a', paint=P); m.cyl((0, 0, 16), (0, 0, 20), 13.4, 13.4, '#59626a', paint=P); [m.ell((x, y, 17), 1.5, '#8d979e', 'metal') for x, y in C8(15, 12)]; m.box((0, -19.4, 6), (9, 1, 3), '#c99a1e', 'paint', paint=hazard(4)); m.box((0, 19.4, 6), (9, 1, 3), '#c99a1e', 'paint', paint=hazard(4)); m.fade(7, 0, '#2a2019', .7); return m
def h_leviathan():
    m = Model('h_leviathan', .7, 2300, low=180); P = rust(.38, .12); g = '#4c545b'; m.box((-3, 0, 8), (14, 12.6, 8.4), g, rd=2.6, paint=P); m.box((-14, 0, 9), (5, 9, 6), '#3e444a', rd=1.4, paint=P); m.cyl((8, 0, 9.6), (47, 0, 14), 6, 4.8, '#333a40', paint=P); m.cyl((8, 0, 9.6), (24, 0, 11.4), 7.8, 7.2, g, paint=P)
    [m.cyl((x, 0, 9 + x * .108), (x + 2, 0, 9.2 + x * .108), 6.6, 6.6, '#6d767d', paint=P) for x in (28, 34)]; m.box((49, 0, 14.4), (5, 7.4, 6), '#2a2f34', rd=1.2, paint=P); m.cut('cyl', (44, 0, 13.8), (60, 0, 15.6), 3.2, 3.2, col='#0c0b0b', mat='metal', k=.2); [m.cut('box', (48 + d, 0, 14.4), (1, 9, 3), col='#0c0b0b', k=.1) for d in (-1.8, 2)]
    for s in (-1, 1): m.cyl((-2, s * 9, 17), (20, s * 7, 15), 1.8, 1.4, '#8d979e'); m.box((-4, s * 13, 7), (9, 1.4, 6), '#59626a', rd=.6, paint=P); m.box((5, s * 13.2, 9), (1, .7, 2.2), '#ff5a30', 'glow', glow=.9, mott=0)
    m.box((-8, 5, 17.4), (3, 3, 2), '#2a2f34'); m.ell((-4.8, 5, 17.8), (.7, 1.6, 1.2), '#ff7a40', 'glow', glow=1, mott=0); m.box((-16, 0, 16), (3, 5, 1.6), '#c99a1e', 'paint', paint=hazard(3)); return m
def h_hellmouth():
    m = Model('h_hellmouth', .65, 2600, low=200); ir = '#3a322e'; P = rust(.5, .14, '#5a2412'); m.ell((-3, 0, 11), (15, 14, 12), ir, 'metal', k=2, paint=P, bump=(.7, .2)); m.cyl((4, 0, 11), (27, 0, 12), 9.4, 14.4, ir, 'metal', k=1.5, paint=P); m.cut('cyl', (9, 0, 11.4), (34, 0, 12.4), 6.8, 12.4, col='#ff6a1c', mat='glow', k=.4, glow=.62)
    for i in range(9): a = np.radians(-62 + i * 15.5); y = np.sin(a) * 13; m.cap((27, y, 11 + np.cos(a) * 12.6), (30.5, y * .84, 6 + np.cos(a) * 11), 1.6, .25, '#c9b998', 'bone', k=.4)
    for i in range(7): a = np.radians(-54 + i * 18); y = np.sin(a) * 13; m.cap((27, y, 13 - np.cos(a) * 12.6), (30, y * .84, 17 - np.cos(a) * 11.5), 1.5, .25, '#c9b998', 'bone', k=.4)
    for s in (-1, 1): m.cap((-2, s * 10, 18), (-9, s * 17, 30), 3.2, 1.6, '#54473a', 'bone', k=1.5); m.cap((-9, s * 17, 30), (0, s * 19, 38), 1.7, .3, '#54473a', 'bone', k=.8); m.ell((13, s * 7.6, 21.6), (2.6, 2.2, 1.6), '#ff9a2c', 'glow', glow=1, mott=0, r3=(0, 0, s * -20))
    [m.cut('box', (-9 + i * 4, 0, 22.4), (1, 7 - i, 3), col='#ff5a14', mat='glow', glow=.6, k=.2) for i in range(3)]; m.cyl((-14, 0, 14), (-17, 0, 30), 3, 3.6, ir, paint=P); return m
def phoenix():
    m = Model('phoenix', .7, 2500, low=200); st = '#6d665c'; br = '#a8742c'; m.box((0, 0, 4), (18.4, 18.4, 4), st, 'stone', rd=1.4, bump=(.6, .25)); m.cyl((0, 0, 7), (0, 0, 21), 7.6, 6.4, st, 'stone', bump=(.4, .3)); m.cyl((0, 0, 19), (0, 0, 27), 8, 14.6, br, 'metal', rd=1.2, paint=rust(.36, .2, '#3f5a48')); m.cut('ell', (0, 0, 29), (12.6, 12.6, 5), col='#2a1a12', mat='stone', k=.4)
    for i, (x, y) in enumerate(C8(7, 7)): m.ell((x, y, 25), (3, 2.6, 2), '#ff7a1c' if i % 2 else '#3a2418', 'glow' if i % 2 else 'stone', glow=.8 if i % 2 else 0, k=.4)
    for s in (-1, 1):
        for i in range(5): m.cap((s * -1 * 0 - 3 + i * .6, s * 12, 23), (-9 + i * 5, s * (22 - abs(i - 2)), 42 + (2 - abs(i - 2)) * 5), 1.7, .7, br, 'metal', k=.6)
    m.cap((13, 0, 24), (17, 0, 33), 2.4, 1.8, br, 'metal', k=1); m.ell((17.6, 0, 35), (3, 2.4, 2.8), br, 'metal', k=.8); m.cap((19.6, 0, 35), (23, 0, 33), 1.2, .3, '#d0a040', 'metal'); [m.ell((18.8, s * 1.9, 36), .7, '#fff0a0', 'glow', glow=1, mott=0) for s in (-1, 1)]; m.fade(7, 0, '#2a1f17', .6); return m
def sunlance():
    m = Model('sunlance', .65, 2100, low=180); au = '#b08a34'; m.box((0, 0, 3.6), (18, 18, 3.6), '#7a766c', 'stone', rd=1.4, bump=(.5, .3)); [m.cap((x, y, 6), (x * .32, y * .32, 30), 2.2, 1.6, '#4a5056', 'metal', paint=rust(.3)) for x, y in C8(16, 3, .5)]; m.cyl((0, 0, 28), (0, 0, 32), 6, 6, '#5d656c')
    m.tor((0, 0, 40), 12.4, 1.8, au, 'metal'); [m.box((x, y, 40), (3.4, 1.2, 1.2), au, 'metal', r3=(0, 0, 45 * i), k=.4) for i, (x, y) in enumerate(C8(16, 8))]; m.ell((0, 0, 40), (8.4, 8.4, 3), '#fff0b0', 'glow', glow=.9, mott=.1); [m.cap((x * .5, y * .5, 32), (x, y, 39.6), 1.1, None, au, 'metal') for x, y in C8(11.4, 4)]; m.cyl((0, 0, 7), (0, 0, 20), 4, 3, '#ffcf60', 'glow', glow=.4, mott=.3); return m
def gravity():
    m = Model('gravity', .65, 1700, low=150); m.box((0, 0, 3.6), (18, 18, 3.6), '#5a5a62', 'stone', rd=1.4, bump=(.5, .3)); m.cyl((0, 0, 6), (0, 0, 13), 13, 10, '#3e4149', paint=rust(.25)); [m.box((x, y, 16), (1.8, 3.4, 12), '#4c505a', 'metal', r3=(0, -16, 60 + 120 * i), rd=.8) for i, (x, y) in enumerate(C8(13, 3, np.pi / 3))]; [m.ell((x * .9, y * .9, 27), 1.8, '#b48cff', 'glow', glow=.8, mott=0) for x, y in C8(13, 3, np.pi / 3)]; m.cut('ell', (0, 0, 15), (7.6, 7.6, 4), col='#6a3aff', mat='glow', glow=.5, k=.3); return m
def gravring(): m = Model('gravring', .6, 700, low=90); m.tor((0, 0, 0), 10, 1.2, '#6a6f7c', 'metal'); [m.box((x, y, 0), (2, 1.6, 1.8), '#b48cff', 'glow', r3=(0, 0, 90 * i), glow=.7, mott=0) for i, (x, y) in enumerate(C8(10, 4))]; m.ell((0, 0, 0), 3.4, '#e8d8ff', 'glow', glow=1, mott=0, k=.1); return m
# ---------------------------------------------------------------- guns: grip at the origin, barrel along +x
D, G2, WD = '#26292c', '#4a5157', '#6b4528'
def gun(name, tris=650, vox=.36): m = Model('g_' + name, vox, tris, low=60); m.edge = .8; return m
def grip(m, x=0, z=0, c=D): m.box((x - .5, 0, z - 2.6), (1.1, .9, 2.5), c, 'leather', r3=(0, 14, 0), rd=.5)
def g_pistol(): m = gun('pistol', 420, .3); grip(m); m.box((4, 0, .8), (6, 1.05, 1.35), G2, rd=.35); m.box((3.6, 0, -.5), (4, .8, .6), D, rd=.3); m.cyl((9, 0, .9), (11.4, 0, .9), .75, .75, D); return m
def g_smg(): m = gun('smg'); grip(m); m.box((3, 0, 1), (6.6, 1.3, 1.9), G2, rd=.5); m.cyl((8, 0, 1), (19, 0, 1), 1.1, 1, D); m.cyl((9, 0, 1), (14, 0, 1), 1.6, 1.6, '#3a4046'); m.box((6, 0, -4), (1.2, .9, 4.2), D, r3=(0, -8, 0), rd=.4); m.box((-6, 0, .8), (3.4, .6, 1.4), D, rd=.4); m.box((2, 0, 3.4), (1.8, .5, .7), D); return m
def g_shotgun(): m = gun('shotgun'); m.box((-1, 0, .6), (4.4, 1.4, 2), G2, rd=.6); m.cap((-3, 0, 0), (-12, 0, -2.6), 1.7, 2.1, WD, 'wood', paint=grain); m.cyl((2, 0, 1.3), (27, 0, 1.3), 1.25, 1.2, '#3a4046'); m.cyl((2, 0, -.9), (22, 0, -.9), 1.05, 1.05, D); m.cyl((10, 0, -.7), (17, 0, -.7), 1.9, 1.9, WD, 'wood', paint=grain); m.ell((26.4, 0, 2.7), .5, '#d8b050', 'metal'); return m
def g_rifle(): m = gun('rifle', 750); grip(m); m.box((4, 0, 1), (8, 1.3, 2), G2, rd=.5); m.box((-8, 0, .4), (4.6, 1, 2), D, 'leather', rd=.6); m.cyl((11, 0, 1.1), (20, 0, 1.1), 1.8, 1.7, '#3d4a38', 'paint'); m.cyl((19, 0, 1.2), (29, 0, 1.2), .8, .8, D); m.cyl((26, 0, 1.2), (29.4, 0, 1.2), 1.2, 1.2, D); m.box((6.6, 0, -3.4), (1.5, .8, 3.4), D, r3=(0, -14, 0), rd=.4); m.box((3, 0, 4), (3, .8, 1), D, rd=.4); m.ell((6, 0, 4.1), (.4, .7, .7), '#ff6a4a', 'glow', glow=.8, mott=0); return m
def g_sniper(): m = gun('sniper', 750); grip(m, 0, 0, WD); m.box((4, 0, 1), (9, 1.3, 1.8), '#4b5138', 'paint', rd=.6); m.cap((-3, 0, .4), (-13, 0, -1), 1.6, 2.1, '#4b5138', 'paint'); m.cyl((12, 0, 1.4), (38, 0, 1.4), 1, .8, D); m.box((37, 0, 1.4), (2, 1.3, 1.1), D, rd=.4); m.cyl((-1, 0, 5), (10, 0, 5), 1.5, 1.5, D); m.cyl((9, 0, 5), (12, 0, 5), 2, 2, D); m.ell((12, 0, 5), (.4, 1.4, 1.4), '#7fd0ff', 'glow', glow=.5, mott=0); [m.cap((20, s * .8, .4), (24, s * 4, -5), .5, None, G2, 'metal') for s in (-1, 1)]; return m
def g_flamer(): m = gun('flamer', 800); grip(m); m.box((3, 0, .6), (6, 1.6, 2), G2, rd=.6); m.cyl((8, 0, 1), (25, 0, 1), 1.5, 1.4, '#6d4a2a', paint=rust(.5)); m.cyl((23, 0, 1), (27, 0, 1), 1.8, 2.6, D); m.ell((27.4, 0, -1), .8, '#ff9a30', 'glow', glow=1, mott=0); m.cap((-6, 0, -3.6), (5, 0, -3.6), 2.7, None, '#a33a20', 'paint', paint=rust(.35)); m.cap((-4, 0, -1.6), (10, 1.4, 0), .6, None, D, 'leather'); return m
def g_cryo(): m = gun('cryo', 800); grip(m); m.box((3, 0, .8), (6.4, 1.7, 2), '#8fa3ad', 'paint', rd=.6); m.cyl((8, 0, 1), (22, 0, 1), 1.5, 1.5, G2); [m.cyl((x, 0, 1), (x + 1.4, 0, 1), 2.5, 2.5, '#6fd8ff', 'glow', glow=.6, mott=0) for x in (10, 14, 18)]; m.cyl((21, 0, 1), (25, 0, 1), 1.6, 2.5, '#c9d8de', 'paint'); m.cap((-5, 0, -3.4), (5, 0, -3.4), 2.6, None, '#bfe4f0', 'paint'); return m
def g_launcher(): m = gun('launcher', 700); grip(m); m.box((0, 0, 1), (4.4, 1.6, 2.2), G2, rd=.6); m.cap((-4, 0, 0), (-10, 0, -1.6), 1.6, 1.9, WD, 'wood'); m.cyl((3, 0, .4), (10, 0, .4), 4.2, 4.2, '#4d5238', 'paint', rd=1); [m.cut('cyl', (8, y, z + .4), (12, y, z + .4), .9, .9, col='#111111', mat='metal', k=.1) for y, z in C8(2.6, 6)]; m.cyl((10, 0, 1.6), (25, 0, 1.6), 2.3, 2.3, D); m.cut('cyl', (22, 0, 1.6), (28, 0, 1.6), 1.6, 1.6, col='#0a0a0a', mat='metal', k=.1); return m
def g_saw(): m = gun('saw', 800); grip(m); m.box((3, 0, .6), (7, 2, 2.4), '#b0671e', 'paint', rd=.8, paint=rust(.35)); [m.box((14, s * 2, .6), (9, .5, 1.1), G2, rd=.3) for s in (-1, 1)]; m.cyl((18, 0, .1), (18, 0, 1.1), 5.6, 5.6, '#b9c0c4', rd=.2); [m.box((18 + x, y, .6), (1, .8, .5), '#d2d8db', 'metal', r3=(0, 0, 30 * i), rd=.2) for i, (x, y) in enumerate(C8(5.8, 12))]; m.cyl((18, 0, -.6), (18, 0, 1.8), 1.5, 1.5, D); return m
def g_minigun(): m = gun('minigun', 950); m.box((0, 0, 1), (6, 2.6, 3), G2, rd=.8); m.box((-1, -4, 0), (4, 2, 3.4), '#4a5236', 'paint', rd=.6); m.cap((-4, 0, 4), (4, 0, 5.4), .7, None, D, 'leather'); [m.cyl((5, y, 1 + z), (31, y, 1 + z), .75, .75, D) for y, z in C8(2, 6)]; [m.cyl((x, 0, 1), (x + 1.6, 0, 1), 3.1, 3.1, '#6d767d') for x in (8, 18, 28)]; return m
def g_arc(): m = gun('arc', 900); grip(m); m.box((3, 0, 1), (6, 1.9, 2.4), '#3a4450', 'paint', rd=.7); m.cyl((8, 0, 1.2), (23, 0, 1.2), 1, .8, '#b56a34'); [m.tor((x, 0, 1.2), 2.2 - i * .18, .6, '#b56a34', r3=(0, 90, 0)) for i, x in enumerate((10, 12.6, 15.2, 17.8))]; [m.cap((21, s * 1, 1.2), (26, s * 2.6, 1.2), .6, .4, '#9aa5ad', 'metal') for s in (-1, 1)]; m.ell((24, 0, 1.2), 1.1, '#8fe6ff', 'glow', glow=1, mott=0); m.cyl((-5, 0, 1), (-1, 0, 1), 2.4, 2.4, '#6fd8ff', 'glow', glow=.5, mott=0); return m
def g_rail(): m = gun('rail', 850); grip(m); m.box((2, 0, 1.2), (8, 1.8, 2.6), '#3b4148', rd=.7); m.box((-9, 0, .6), (4, 1.2, 2.2), D, 'leather', rd=.7); [m.box((23, 0, 1.2 + s * 1.9), (16, 1.1, .8), '#59626a', rd=.3) for s in (-1, 1)]; [m.box((x, 0, 1.2), (.7, .8, 1.3), '#8fa8ff', 'glow', glow=.9, mott=0, rd=.2) for x in (12, 17, 22, 27, 32, 36)]; m.cyl((-2, 0, 4.4), (7, 0, 4.4), 1.4, 1.4, D); return m
# ---------------------------------------------------------------- the fire and what falls out of the sky
def campfire():
    m = Model('campfire', .7, 2600, low=200); rs = np.random.RandomState(2)
    for i, (x, y) in enumerate(C8(20, 12)): s = rs.uniform(.85, 1.2); m.ell((x, y, 2.2), (5 * s, 4.2 * s, 4.4 * s), ['#77736a', '#666259', '#85807a'][i % 3], 'stone', r3=(rs.uniform(-20, 20), rs.uniform(-20, 20), i * 30), k=.2, bump=(1.1, .22), mott=.4)
    m.ell((0, 0, 0), (15, 15, 2.6), '#1c1512', 'stone', bump=(.8, .5))
    for i in range(6): a = i * 1.047 + .2; x, y = np.cos(a), np.sin(a); m.cap((x * 15, y * 15, 3), (x * -2, y * -2, 13 + i % 2 * 2), 2.7, 2.2, '#3a2a1e', 'bark', k=.2, bump=(.5, .5), paint=lambda X, c, N: c * (1 - np.clip((X[:, 2] - 5) / 7, 0, .85))[:, None])
    for x, y in C8(6, 6, .7): m.ell((x, y, 2.6), (3, 2.6, 1.6), '#ff5a14', 'glow', glow=.85, mott=.8, k=.4)
    m.ell((0, 0, 3), (4, 4, 2.2), '#ffb040', 'glow', glow=1, mott=.5); m.cap((24, 14, 2), (31, -6, 2.2), 2.6, 2.3, '#4c3a28', 'bark', bump=(.4, .5)); m.cap((27, 16, 2), (35, -3, 2), 2.5, 2.4, '#54402c', 'bark', bump=(.4, .5)); m.cap((26.5, 14, 6), (33, -4, 6.4), 2.4, 2.3, '#4a3624', 'bark', bump=(.4, .5)); return m
def crate():
    m = Model('crate', .6, 1300, low=110); m.box((0, 0, 13), (14.6, 14.6, 12.6), '#6a6f48', 'paint', rd=.6, paint=rust(.3, .2, '#4a3a20')); 
    for s in (-1, 1):
        for z in (2.4, 23.8): m.box((0, s * 15, z), (16, 1.2, 2), '#8a6a42', 'wood'); m.box((s * 15, 0, z), (1.2, 16, 2), '#8a6a42', 'wood')
        for t in (-1, 1): m.box((s * 14.8, t * 14.8, 13), (1.8, 1.8, 13.4), '#7a5a36', 'wood')
    m.box((0, 0, 26), (15.6, 2.4, .7), '#c9b05a', 'cloth'); m.box((0, 0, 26.2), (2.4, 15.6, .7), '#c9b05a', 'cloth'); m.box((0, 0, 27), (5, 5, .6), '#ffd050', 'glow', glow=.5, mott=0); return m
def chute():
    m = Model('chute', 1.1, 900, low=110)
    def st(X, c, N): k = (np.arctan2(X[:, 1], X[:, 0]) / (np.pi / 4) % 2) < 1; return np.where(k[:, None], rgb('#cfc6ae'), rgb('#a8432c'))
    m.ell((0, 0, 52), (34, 34, 20), '#cfc6ae', 'cloth', paint=st, k=.4); m.cut('ell', (0, 0, 44), (33, 33, 22), col='#8a8272', mat='cloth', k=.6); [m.cap((x * .3, y * .3, 0), (x, y, 50), .8, None, '#d8d2c0', 'cloth', k=.1) for x, y in C8(30, 8)]; return m
def cash(): m = Model('cash', .4, 420, low=40); [m.box((i * .4 - .4, -.3 * i, 1.4 + i * 1.5), (6, 3.4, .75), ['#3f7a4a', '#4c8a56', '#5a9a62'][i], 'cloth', r3=(0, 0, i * 9 - 9), rd=.3, k=.05) for i in range(3)]; m.box((0, 0, 3), (1.5, 3.7, 2.7), '#d8c690', 'cloth', rd=.3); return m
def grenade(): m = Model('grenade', .4, 360, low=40); m.ell((0, 0, 0), (3.6, 2.9, 2.9), '#4a5236', 'paint', bump=(.3, 1)); m.cyl((3, 0, 0), (5.2, 0, 0), 1.2, 1.2, '#8d949a'); m.ell((-3.4, 0, 0), 1.1, '#ff8a30', 'glow', glow=1, mott=0); return m
def sawblade(): m = Model('sawblade', .4, 520, low=50); m.cyl((0, 0, -.5), (0, 0, .5), 7.4, 7.4, '#b9c0c4', rd=.2); [m.box((x, y, 0), (1.6, 1, .5), '#d2d8db', 'metal', r3=(0, 0, 30 * i + 25), rd=.2) for i, (x, y) in enumerate(C8(7.6, 12))]; m.cyl((0, 0, -.9), (0, 0, .9), 2.2, 2.2, D); m.blood((3, 2, 0), 6, .8, seed=3); return m
# ---------------------------------------------------------------- the clearing
def rock(i):
    def f():
        rs = np.random.RandomState(20 + i); m = Model(['rock', 'rock2', 'rock3'][i], 1.0, 520, low=70); m.edge = .4; M = moss(); c = ['#6e6b63', '#625f59', '#7a756a'][i]
        for k in range(3 + i): p = rs.uniform(-9, 9, 2); r = rs.uniform(9, 15); m.ell((p[0], p[1], r * .3), (r, r * rs.uniform(.7, 1), r * rs.uniform(.6, .95)), c, 'stone', k=2.4, r3=tuple(rs.uniform(-30, 30, 3)), bump=(2.6, .11), mott=.4, paint=M)
        for k in range(5): a = rs.uniform(0, 6.28); m.cut('box', (np.cos(a) * 24, np.sin(a) * 24, 18), (9, 20, 26), col=c, mat='stone', k=1.2, r3=(0, rs.uniform(-30, 30), np.degrees(a)))
        return m
    f.__name__ = 'rock'; return f
def stump(): m = Model('stump', .9, 800, low=80); m.cyl((0, 0, -2), (0, 0, 15), 12, 9.6, '#4c3a28', 'bark', bump=(1.4, .3), paint=moss()); m.cyl((0, 0, 14.6), (0, 0, 16), 8.8, 8.6, '#6e5638', 'wood', paint=lambda X, c, N: c * (.62 + .4 * (np.sin(np.hypot(X[:, 0], X[:, 1]) * 2.4) > 0))[:, None]); [m.cap((x * .6, y * .6, 5), (x * 1.6, y * 1.6, -1), 3.6, 1.6, '#4c3a28', 'bark', k=2.5, paint=moss()) for x, y in C8(10, 5, .4)]; return m
def log(): m = Model('log', 1.0, 900, low=90); m.cap((-34, 0, 7), (32, 5, 7.6), 8, 6.6, '#4a3826', 'bark', bump=(1.3, .25), paint=moss()); m.cap((4, 2, 12), (12, -12, 26), 2.4, 1.2, '#4a3826', 'bark'); m.cap((-18, 0, 12), (-24, 9, 21), 2, 1, '#4a3826', 'bark'); m.cut('ell', (38, 6, 8), (6, 5, 5), col='#8a6a45', mat='wood', k=.5); return m
def deadtree():
    m = Model('deadtree', 1.1, 2200, low=230); rs = np.random.RandomState(4); B = dict(mat='bark', bump=(.9, .25), k=2)
    def br(p, d, r, l, n):
        q = p + d * l; m.cap(tuple(p), tuple(q), r, r * .66, '#4a4038', **B)
        if n: [br(q if j else p + d * l * .72, (lambda v: v / np.linalg.norm(v))(d + rs.uniform(-.85, .85, 3) * [1, 1, .4] + [0, 0, .12]), r * .6, l * rs.uniform(.62, .82), n - 1) for j in range(2 if n > 1 else 2)]
    br(np.array([0., 0, -3]), np.array([.05, .03, 1.]), 6.6, 40, 4); [m.cap((x * .5, y * .5, 5), (x * 1.5, y * 1.5, -2), 3.4, 1.4, '#4a4038', 'bark', k=3) for x, y in C8(9, 5)]; return m
class Pine:
    """a fir built leaf by leaf: whorls of drooping boughs, each a spray of needle blades (triangles, no sculpting)"""
    def __init__(s, name, H, R, n, seed): s.name, s.H, s.R, s.n, s.seed = name, H, R, n, seed
    def bake(s):
        rs = np.random.RandomState(s.seed); P, N, C, A, F, mt = [], [], [], [], [], []
        def tri(a, b, c, n, ca, cb, cc, ao, m=8): i = len(P); P.extend([a, b, c]); N.extend([n] * 3); C.extend([ca, cb, cc]); A.extend(ao); F.append((i, i + 1, i + 2)); mt.extend([m] * 3)
        for k in range(7):
            a0, a1 = k * 2 * np.pi / 7, (k + 1) * 2 * np.pi / 7; r = 4.4; b = rgb('#46362a'); p0, p1 = V(np.cos(a0) * r, np.sin(a0) * r, -2), V(np.cos(a1) * r, np.sin(a1) * r, -2); top = V(0, 0, s.H * .96); n = V(np.cos((a0 + a1) / 2), np.sin((a0 + a1) / 2), .1); tri(p0, p1, top, n, b, b, b, (.6, .6, .3), 11)
        for i in range(s.n):
            u = i / (s.n - 1); z = s.H * (.13 + .87 * u); R = s.R * (1 - u) ** .82 + 3; nb = int(round(13 - 6 * u)); o = rs.rand() * 6.28
            for j in range(nb):
                a = o + j * 2 * np.pi / nb + rs.uniform(-.16, .16); L = R * rs.uniform(.78, 1.12); d = V(np.cos(a), np.sin(a), 0); sd = V(-d[1], d[0], 0); dr = L * rs.uniform(.26, .42); tone = rs.uniform(.75, 1.2); dead = rs.rand() < .06
                pt = lambda t: V(0, 0, z) + d * L * t - V(0, 0, dr * t ** 1.5) + V(0, 0, 3 * np.sin(t * 3.1)); seg = 5
                for q in range(seg):
                    t0, t1 = .12 + .8 * q / seg, .12 + .8 * (q + 1.25) / seg; p = pt(t0); w = L * .30 * (1 - t0) ** .7 + 1.8; c0 = rgb('#141c10') * tone; c1 = (rgb('#5a4a2a') if dead else rgb('#3a4d26')) * tone; c2 = (rgb('#7a6236') if dead else rgb('#566c36')) * tone
                    for sg in (1, -1): tip = pt(min(1, t1 + .12)) + sd * sg * w - V(0, 0, w * .32); mid = pt(t1); tri(p, tip, mid, V(d[0] * .35 + sd[0] * sg * .35, d[1] * .35 + sd[1] * sg * .35, .85), c0, c2, c1, (.32 + .4 * t0, 1, .55 + .4 * t0))
        P, N, C, A, F, mt = (np.array(x, np.float32) for x in (P, N, C, A, F, mt)); N /= np.linalg.norm(N, axis=1, keepdims=True); F = F.astype(np.int32); n = len(P); z = np.zeros(n)
        full = dict(p=P, n=N, ao=A, c=np.clip(C, 0, 1), mat=mt, gl=z + .18, em=z, b=np.zeros((n, 2), int), w=z + 1); return dict(name=s.name, hi=(full, F), lo=(full, F[::2]), joints=[(0., 0., 0.)], bones=['root'], parents=[-1])
pine = lambda: Pine('pine', 128, 38, 13, 1)
pine2 = lambda: Pine('pine2', 104, 31, 11, 2)
def all_():
    return [wood, steel, bunker, fence, gate, sandbag, mud, beartrap, torch, wire, trail, ward, spikes, mine, lamp, lure, medic, tbase, h_turret, h_cannon, h_napalm, tesla, b_heavy, h_leviathan, h_hellmouth, phoenix, sunlance, gravity, gravring,
            g_pistol, g_smg, g_shotgun, g_rifle, g_sniper, g_flamer, g_cryo, g_launcher, g_saw, g_minigun, g_arc, g_rail, campfire, crate, chute, cash, grenade, sawblade, rock(0), rock(1), rock(2), stump, log, deadtree, pine, pine2]
