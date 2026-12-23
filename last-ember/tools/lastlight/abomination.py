"""The Abomination (type 'boss'): a hill of corpses sewn into one body. Its back is an open furnace with ribs for teeth, two of the
dead still have their heads, three still have arms that reach, one arm has grown into a club of bone. Somebody once chained it."""
from sculpt import *
from horde import *

A1, A2, A3, A4 = '#8b6f6c', '#8d8a70', '#6d4a40', '#a08f86'       # the skins it is made of
RAW, BONE, IRON = '#7a1d16', '#c3b48e', '#4e4742'

def abomination():
    J = {'root': (-2, 0, 35), 'spine': (0, 0, 45), 'chest': (6, 0, 60), 'head': (24, -7, 72), 'jaw': (27, -7, 74), 'armL': (7, 27, 71), 'foreL': (13, 40, 50), 'handL': (24, 43, 28), 'armR': (7, -29, 72), 'foreR': (12, -45, 49), 'handR': (24, -47, 22),
         'thighL': (-2, 12, 34), 'shinL': (2, 14, 18), 'footL': (0, 15, 3), 'thighR': (-2, -12, 34), 'shinR': (2, -14, 18), 'footR': (0, -15, 3),
         'x1': (-10, -20, 84), 'x2': (-19, -36, 97), 'x3': (-18, 17, 82), 'x4': (-34, 27, 94), 'x5': (-6, 13, 86), 'x6': (-6, -11, 86), 'x7': (-6, 1, 84), 'x8': (15, 17, 82), 'x9': (17, 18, 85), 'x10': (12, 6, 36), 'x11': (16, 7, 22), 'x12': (24, 43, 32), 'x13': (17, -24, 62), 'x14': (30, -27, 52)}
    par = dict(HP, x1='chest', x2='x1', x3='chest', x4='x3', x5='chest', x6='chest', x7='chest', x8='chest', x9='x8', x10='root', x11='x10', x12='foreL', x13='chest', x14='x13'); m = Model('boss', .78, 15000, J, par, 1500); j = m.joints; sk = dict(mat='skin', mott=.35); lump = dict(bump=(1.5, .13))
    # ---- the hill
    m.ell((-2, 0, 34), (15, 18, 12), A3, bone='root', k=5, **sk); m.ell((3, 1, 45), (18, 21, 15), A2, bone='spine', k=6, **sk, **lump); m.ell((6, 0, 61), (20, 28, 17), A1, bone='chest', k=6, **sk, **lump); m.ell((-6, 3, 74), (20, 26, 17), A1, bone='chest', k=6, **sk, **lump); m.ell((-14, 10, 66), (13, 15, 14), A2, bone='chest', k=5, **sk, **lump); m.ell((-12, -13, 68), (13, 13, 13), A4, bone='chest', k=4, **sk, **lump)
    m.ell((9, 11, 40), (12, 11, 11), A4, bone='spine', k=4, **sk); m.ell((14, -8, 50), (10, 12, 10), A4, bone='spine', k=4, **sk, **lump)
    # ---- the furnace in its back, and the ribs around it
    ember = lambda X, col, N: rgb('#1e0504') + (rgb('#ff6418') - rgb('#1e0504')) * (np.clip((93 - X[:, 2]) / 13, 0, 1) ** 1.6 * np.clip(fbm(X, .3, 31, 3) * 2.6 - .7, .05, 1.2))[:, None]
    crust = lambda X, col, N: rgb('#2a0a06') + (rgb('#ffb04a') - rgb('#2a0a06')) * np.clip(1.25 - np.abs(fbm(X, .26, 37, 3) - .5) * 9, .10, 1)[:, None] * np.array([1, .8, .55])
    m.cut('ell', (-6, 1, 97), (19, 11.5, 18), col='#ff6418', bone='chest', k=3, paint=ember, glow=.55); m.ell(j['x7'], (10, 7, 7.5), '#ff7a2a', 'glow', 'x7', 1.2, glow=.75, mott=0, paint=crust, bump=(1.3, .3)); m.ell((5, 2, 85), (5, 4.6, 5), '#ff8a30', 'glow', 'x7', 1.2, glow=.75, mott=0, paint=crust); m.ell((-17, 0, 85), (5, 4.6, 4.6), '#c42a12', 'glow', 'x7', 1.2, glow=.6, mott=0, paint=crust)
    for a, b in (((8, 7, 88), (1, 2, 86)), ((-14, -7, 88), (-8, 0, 87)), ((-19, 4, 86), (-10, 2, 86)), ((2, -8, 88), (-2, 1, 87))): m.cap(a, b, 1.7, 1.3, '#8a2418', 'wet', 'chest', 1.4)
    for i, x in enumerate((9, 2.5, -4, -10.5, -17)):
        q = 1 - abs(i - 1.8) * .13; horn(m, ((x, 9, 87), (x + 1, 19, 95), (x - 1, 15, 98 + 12 * q), (x - 2, 5.5, 100 + 13 * q)), 2.1, .55, bone='x5', k=1.6); horn(m, ((x - 1.5, -8, 87), (x - .5, -18, 94), (x - 2, -14, 97 + 10 * q), (x - 3, -5, 99 + 10 * q)), 2.0, .5, bone='x6', k=1.6)
    for i in range(7): x = -20 - i * 1.5; z = 80 - i * 6.6; m.ell((x, 1, z), (3.4, 3.4, 2.5), BONE, 'bone', 'chest' if i < 3 else 'spine' if i < 5 else 'root', 1.4); horn(m, ((x - 1, 1, z), (x - 6, 1, z + 1), (x - 9, 1, z + 5 - i * .4)), 1.8, .4, bone='chest' if i < 3 else 'spine' if i < 5 else 'root', n=3, k=1)
    # ---- heads
    m.cap((14, -4, 66), (23, -7, 72), 9.5, 7, A2, bone='head', k=4, **sk); face(m, (30, -7, 79), 9.8, (0, -26, -4), A4, 'head', 'jaw', .95, '#ff3a1c', 1); m.ell((28.5, -12.4, 83), (7.6, 5.2, 6.6), BONE, 'bone', 'head', 1.0); horn(m, ((26, -14, 85), (20, -21, 90), (26, -27, 99)), 2.7, .4, bone='head'); horn(m, ((24, -10, 88), (16, -13, 96), (20, -15, 106)), 2.2, .4, bone='head'); horn(m, ((27, -1, 87), (22, 3, 92), (26, 7, 99)), 1.8, .3, bone='head')
    m.cap((9, 13, 74), (16, 18, 84), 7, 5.2, A4, bone='x8', k=4, **sk); face(m, (19.5, 20, 91), 7.6, (0, -44, 30), A1, 'x8', 'x9', 1.25, '#ffb03a', .8); m.ell((14, 17, 95), (6, 6.2, 5.4), '#2a211c', 'cloth', 'x8', .8, bump=(1.2, .45)); [horn(m, ((12, 14 + i, 94), (6, 12 + i * 2, 92), (4 - i, 12 + i * 3, 84)), 1.0, .3, '#2a211c', 'cloth', 'x8', .8, n=3) for i in (-1, 1, 3)]
    face(m, (-21, -15, 78), 7.4, (0, -52, 206), A4, 'chest', None, .9, '#ff5a22', .6, k=3); face(m, (9, -25, 84), 7.4, (0, -60, -40), A3, 'armR', None, 1.1, '#ff5a22', .6, k=3); face(m, (-15, 25, 79), 7.0, (0, -52, 130), A2, 'chest', None, .7, None, k=3); face(m, (20, 4, 53), 6.2, (0, 6, 12), A3, 'spine', None, 1.0, '#ff5a22', .5, k=3)
    # ---- left arm: a butcher's hand, still shackled
    m.ell(j['armL'], (15, 13, 14), A3, bone='armL', k=5, **sk, **lump); m.cap(j['armL'], j['foreL'], 11, 8, A1, bone='armL', k=4, **sk); m.ell(lerp(j['armL'], j['foreL'], .4), (12, 11, 14), A1, bone='armL', k=4, **sk); m.cap(j['foreL'], j['handL'], 8.6, 6.4, A4, bone='foreL', k=3, **sk); m.ell(lerp(j['foreL'], j['handL'], .3), (10, 9.4, 12), A4, bone='foreL', k=3, **sk); claw(m, j['handL'], (.35, .05, -1), 1, 7, A4, 'handL', 4, 1.05); horn(m, (P3(j['handL'], 6, -3, -2), P3(j['handL'], 13, -6, -6), P3(j['handL'], 13, -5, -14)), 2.8, .5, A4, 'skin', 'handL')
    c = lerp(j['foreL'], j['handL'], .72); m.tor(c, 8.0, 2.3, IRON, 'metal', 'foreL', .3, r3=(0, 26, 0)); 
    for i in range(6): p = P3(c, 3 + i * .4, 9.4, -3 - i * 3.6); m.tor(p, 1.9, .75, IRON, 'metal', 'x12', .1, r3=(90 if i % 2 else 0, 90 if i % 2 else 20, 0))
    # ---- right arm: it has swallowed two others and grown a club
    m.ell(j['armR'], (16, 14, 15), A4, bone='armR', k=5, **sk, **lump); m.cap(j['armR'], j['foreR'], 12, 10, A2, bone='armR', k=4, **sk); m.ell(lerp(j['armR'], j['foreR'], .55), (13, 12, 13), A3, bone='armR', k=4, **sk, **lump); m.cap(j['foreR'], j['handR'], 10, 13, A1, bone='foreR', k=4, **sk, **lump); H = j['handR']; m.ell(P3(H, 1, 0, -3), (15, 14, 13), RAW, 'wet', 'handR', 4, bump=(2.2, .16), gloss=.7)
    for d, l in (((1, .1, -.5), 15), ((.6, -.9, -.4), 14), ((.2, .9, -.5), 11), ((-.8, -.5, -.3), 13), ((.7, .5, .35), 13), ((.1, -.95, .4), 15), ((-.6, .5, -.4), 11), ((.9, -.5, .3), 16)): d = np.array(d); d = d / np.linalg.norm(d); a = np.array(P3(H, 1, 0, -3)); horn(m, (tuple(a + d * 8), tuple(a + d * (9 + l * .5) + [0, 0, 1.5]), tuple(a + d * (9 + l) + [0, 0, 5])), 3.0, .5, bone='handR', n=4, k=1.4)
    horn(m, (P3(j['foreR'], -4, -6, 2), P3(j['foreR'], -12, -13, 10), P3(j['foreR'], -10, -15, 24)), 3.4, .5, bone='foreR', k=1.6)                                             # the old elbow, out through the skin
    # ---- the dead who still reach
    for up, lo, e, w, d, c, s in (('x1', 'x2', j['x2'], (-14, -52, 104), (.4, -1, .25), A2, 1), ('x3', 'x4', j['x4'], (-49, 24, 105), (-1, -.3, .5), A4, -1), ('x13', 'x14', j['x14'], (43, -23, 47), (1, .3, -.35), A2, 1)):
        m.cap(j[up], e, 4.4, 3.2, c, bone=up, k=3, **sk); m.ell(lerp(j[up], e, .4), 4.6, c, bone=up, k=2, **sk); m.ell(e, 3.5, c, bone=lo, k=1, **sk); m.cap(e, w, 3.2, 2.0, c, bone=lo, k=1.4, **sk); m.ell(lerp(e, w, .3), 3.5, c, bone=lo, k=1.5, **sk); claw(m, w, d, s, 2.7, c, lo, 4, 1.15)
    # ---- legs
    m.cap(j['thighL'], j['shinL'], 11, 9, A2, bone='thighL', k=4, **sk); m.cap(j['shinL'], j['footL'], 9.6, 9, A3, bone='shinL', k=3, **sk, **lump); m.ell((5, 15.5, 4), (13, 9, 5), A3, bone='footL', k=2.5, **sk); m.cap(j['thighR'], j['shinR'], 10.5, 7.6, A4, bone='thighR', k=4, **sk); m.cap(j['shinR'], j['footR'], 7.4, 6, A1, bone='shinR', k=3, **sk); m.ell((5, -15.5, 4), (12, 7.4, 4.4), A1, bone='footR', k=2.5, **sk)
    for y in (15.5, -15.5): [m.cap((14, y + i * 4, 3), (18, y + i * 4.6, 1.6), 2, .8, '#2a221c', 'bone', 'footL' if y > 0 else 'footR', .6) for i in (-1, 0, 1)]
    m.cyl((3, -14.5, 21), (2, -15, 9), 8.4, 7.6, IRON, 'metal', 'shinR', .3); m.cyl((-3, 0, 41), (-5, 0, 26), 17, 19, '#2c2422', 'cloth', 'root', 2.5, bump=(2.4, .13)); m.tor((-1, 0, 42), 18.6, 2.0, '#2b1f17', 'leather', 'root', .5)
    # ---- what hangs out of it
    m.cut('ell', (19, 9, 42), (8, 9, 8), col='#54100c', bone='spine', k=2); G = dict(mat='wet', gloss=.92, mott=.5); horn(m, ((14, 9, 44), (24, 12, 42), (21, 4, 33), (15, 6, 24)), 2.7, 2.4, '#8a3a30', bone='x10', n=6, **G); horn(m, ((15, 6, 24), (12, 11, 17), (20, 11, 12), (19, 5, 5)), 2.4, 1.7, '#7c2f2a', bone='x11', n=6, **G); horn(m, ((13, 4, 42), (24, -1, 38), (16, 12, 30), (20, 13, 19)), 2.2, 1.6, '#93473a', bone='x10', n=6, **G); m.ell((16, 9, 42), (5, 6, 5), '#7c241c', bone='spine', k=1, **G)
    # ---- boils, irons and stitches
    rs = np.random.RandomState(4)
    for i in range(16): a, b = rs.uniform(-1.2, 2.8), rs.uniform(.1, 1.1); m.ell((7 + 14.5 * np.cos(a) * np.cos(b), 28 + 13 * np.sin(a) * np.cos(b), 71 + 13.5 * np.sin(b)), rs.uniform(1.6, 3.4), '#b98a3c' if i % 3 else '#8a3018', 'wet', 'armL', 1.4, glow=.07 if i % 3 else .0, gloss=.92, mott=.6)
    for a, b in (((-20, 4, 72), (-34, 12, 104)), ((-14, -18, 74), (-22, -31, 108)), ((-24, 8, 66), (-43, 6, 86))): m.cap(a, b, 1.15, None, '#5a4438', 'metal', 'chest', .5); m.tor(b, 2.0, .7, '#5a4438', 'metal', 'chest', .3, r3=(70, 20, 0))
    m.tor((6, 1, 57), 24.5, 1.9, IRON, 'metal', 'spine', .8, r3=(8, 14, 0)); [m.ell((6 + 25 * np.cos(a), 1 + 25 * np.sin(a), 57 - 6 * np.cos(a)), 2.6, '#6a625a', 'metal', 'spine', .4) for a in np.arange(0, 6.2, .52)]
    m.seam((-2, 12, 78), (.35, 1, -.2), 26, .42, 3.0); m.seam((4, -16, 72), (.3, 1, .25), 24, .42, 3.0); m.seam((-10, 0, 64), (.2, .1, 1), 30, .42, 3.2); m.seam(lerp(j['armL'], j['foreL'], .75), (.2, .55, -.8), 14, .4, 2.8); m.seam(lerp(j['armR'], j['foreR'], .8), (.2, -.6, -.8), 16, .4, 2.8); m.seam((26, -6, 82), (.1, 1, .2), 10, .34, 2.2)
    for c, r, a in (((-6, 1, 97), 24, .8), ((31, -7, 69), 11, 1.1), ((21, 21, 85), 8, 1.0), ((19, 7, 40), 18, 1.1), (j['handL'], 15, 1.1), (H, 21, 1.0), ((-14, -52, 104), 9, 1), ((-49, 24, 105), 9, 1), ((43, -23, 47), 9, 1.1), ((-20, -14, 72), 9, 1)): m.blood(c, r, a, seed=int(abs(c[0] * 3 + c[1])) % 50 + 1, col='#43090a')
    m.fade(17, 0, '#1b1510', .85); return m
