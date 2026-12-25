"""The whole company, jointed. Adds the people the full story needs and turns every puppet into something that can act:
arms and legs that bend at the joints, so a pose costs nothing to set. Finished puppets are kept in out/cast/<who>.blend."""
import sys, math, random; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import puppets as U, numpy as np, bpy, sculpt as S, craft as K, stage as G
from mathutils import Vector, Matrix, Euler
CAST = U.CAST; pale = lambda c, k=.75, g=(.36, .42, .30): tuple(a + (b - a) * k for a, b in zip(c, g)); DEADC = dict(lipc=(.20, .10, .11), under=(.13, .08, .11))
CAST['chef'] = dict(head=dict(skull=(.150, .155, .128), jaw=(.160, .128, .118), jz=-.086, cheek=.070, cx=.092, cz=-.046, chz=-.165, chin=.056, nose=(.022, .042), nl=.052, nw=.027, nz=-.034, eye=.038, ex=.058, mz=-.112, mw=.060, neck=.088, ear=.046, lines=.7, tooth=.0165, skin=(.44, .44, .33), lipc=(.24, .10, .10), blush=(.42, .22, .17), under=(.17, .10, .12)), iris=(.26, .22, .06), lids=(34, -30, -6), brow=(.026, .0135, .012), browcol=(.05, .04, .035), shoulders=.225, belly=.10, tall=1.10, dead=1, haircol=(.05, .04, .035))
CAST['vane'] = dict(head=dict(skull=(.112, .138, .146), jaw=(.080, .094, .112), jz=-.080, cheek=.040, cx=.066, cz=-.022, chz=-.160, chin=.034, nose=(.012, .021), nl=.058, nw=.013, nz=-.030, eye=.036, ex=.052, mz=-.100, mw=.042, lip=.0062, lines=.7, neck=.046, necklen=.19, skin=(.70, .44, .34), lipc=(.46, .18, .17), blush=(.72, .26, .21), under=(.46, .26, .26)), iris=(.16, .26, .34), lids=(14, -26, -4), brow=(.024, .0070, .012), browcol=(.36, .34, .33), shoulders=.165, belly=.0, tall=1.09, haircol=(.46, .45, .46))
CAST['pruitt'] = dict(head=dict(skull=(.132, .142, .132), jaw=(.118, .108, .100), jz=-.066, cheek=.060, cx=.078, cz=-.040, chz=-.138, chin=.036, nose=(.015, .028), nl=.044, nw=.018, nz=-.028, eye=.037, ex=.054, mz=-.090, mw=.044, lines=.9, neck=.052, skin=(.46, .46, .38), lipc=(.36, .12, .13), blush=(.52, .24, .20), under=(.20, .13, .15)), iris=(.46, .46, .28), lids=(26, -28, 10), brow=(.030, .0065, .011), browcol=(.42, .40, .38), shoulders=.175, belly=.07, tall=.92, dead=1, haircol=(.50, .48, .46))
CAST['bride'] = dict(head=dict(skull=(.116, .136, .142), jaw=(.078, .090, .088), jz=-.060, cheek=.044, cx=.064, cz=-.030, chz=-.130, chin=.026, nose=(.0105, .018), nl=.036, nw=.012, nz=-.022, eye=.042, ex=.054, mz=-.084, mw=.044, lip=.0088, neck=.038, skin=(.50, .52, .46), lipc=(.52, .03, .05), blush=(.56, .30, .29), under=(.16, .12, .17)), iris=(.44, .48, .40), lids=(36, -34, 4), brow=(.028, .0055, .010), browcol=(.34, .24, .11), shoulders=.140, belly=-.01, tall=1.0, dead=1, haircol=(.62, .43, .17))
CAST['groom'] = dict(head=dict(skull=(.124, .140, .140), jaw=(.096, .096, .100), jz=-.070, cheek=.044, cx=.070, cz=-.036, chz=-.146, chin=.034, nose=(.0135, .024), nl=.044, nw=.016, nz=-.026, eye=.041, ex=.055, mz=-.090, mw=.044, ear=.050, neck=.046, skin=(.60, .34, .23), lipc=(.46, .17, .14), blush=(.70, .20, .15), under=(.38, .19, .18)), iris=(.07, .05, .025), lids=(52, -48, 14), brow=(.034, .0085, .012), browcol=(.03, .02, .015), shoulders=.160, belly=.0, tall=1.04, haircol=(.030, .020, .016))
CAST['gary'] = dict(CAST['dennis'], head=dict(CAST['dennis']['head'], skull=(.128, .142, .136), jaw=(.108, .102, .098), nose=(.017, .030), nl=.046, chz=-.150, lines=.2, skin=(.40, .43, .36), ear=.055), lids=(16, -24, 0), tall=1.02, shoulders=.175, belly=.01, haircol=(.10, .05, .02))
CAST['guest'] = dict(CAST[U.guest(3, False)], tall=1.04, robe=(.88, .64, .30), lids=(36, -30, 4)); CAST['guest']['head'] = dict(CAST['guest']['head'], skin=(.45, .47, .40), lines=.8)
for a, b in (('marcusx', 'marcus'), ('deex', 'dee'), ('vanex', 'vane'), ('tobyx', 'toby')): CAST[a] = dict(CAST[b], head=dict(CAST[b]['head'], skin=pale(CAST[b]['head']['skin'], .62 if b != 'dee' else .45), blush=pale(CAST[b]['head']['blush'], .6, (.28, .26, .22)), **DEADC), iris=(.42, .44, .26), dead=1, lids=(30, -28, 6), base=b)
# ---- the longer night: the family in 408, the man in the laundry, and three people who got better
CAST['kid'] = dict(head=dict(skull=(.126, .136, .134), jaw=(.092, .092, .080), jz=-.054, cheek=.056, cx=.066, cz=-.040, chz=-.104, chy=-.074, chin=.026, nose=(.0085, .0155), nl=.022, nw=.010, nz=-.020, eye=.044, ex=.056, mz=-.076, mw=.034, lip=.0068, ear=.044, neck=.034, necklen=.15, skin=(.74, .47, .37), lipc=(.60, .24, .22), blush=(.82, .27, .20), under=(.54, .30, .27), tooth=.0135), iris=(.10, .24, .16), lids=(30, -32, 8), brow=(.024, .0062, .013), browcol=(.34, .10, .03), shoulders=.112, belly=.012, tall=.70, towel=False, haircol=(.46, .13, .035), robe=(.30, .56, .66))
CAST['mom'] = dict(head=dict(skull=(.118, .138, .142), jaw=(.082, .092, .090), jz=-.062, cheek=.046, cx=.066, cz=-.030, chz=-.134, chin=.028, nose=(.0110, .0190), nl=.040, nw=.013, nz=-.024, eye=.041, ex=.054, mz=-.086, mw=.046, lip=.0086, neck=.040, skin=(.47, .49, .42), lipc=(.50, .06, .07), blush=(.54, .30, .27), under=(.17, .12, .15), lines=.3), iris=(.40, .46, .30), lids=(34, -30, 4), brow=(.030, .0060, .011), browcol=(.26, .08, .03), shoulders=.145, belly=.0, tall=.99, dead=1, towel=False, haircol=(.38, .10, .03), robe=(.84, .46, .44))
CAST['dad'] = dict(head=dict(skull=(.126, .142, .142), jaw=(.106, .102, .102), jz=-.072, cheek=.046, cx=.074, cz=-.036, chz=-.150, chin=.038, nose=(.0150, .0270), nl=.046, nw=.018, nz=-.026, eye=.037, ex=.054, mz=-.096, mw=.046, ear=.050, neck=.052, skin=(.45, .47, .39), lipc=(.24, .12, .11), blush=(.42, .28, .22), under=(.18, .13, .13), lines=.6), iris=(.42, .44, .28), lids=(20, -28, 8), brow=(.028, .0100, .011), browcol=(.24, .08, .03), shoulders=.185, belly=.035, tall=1.07, dead=1, towel=False, haircol=(.30, .085, .028), robe=(.30, .44, .34))
CAST['presser'] = dict(head=dict(skull=(.120, .136, .132), jaw=(.092, .094, .096), jz=-.070, cheek=.040, cx=.066, cz=-.038, chz=-.144, chin=.030, nose=(.0135, .0270), nl=.060, nw=.015, nz=-.036, eye=.038, ex=.053, mz=-.096, mw=.040, lip=.0058, lines=1.0, ear=.062, neck=.040, necklen=.18, skin=(.50, .50, .43), lipc=(.27, .16, .16), blush=(.44, .30, .26), under=(.20, .15, .16)), iris=(.40, .44, .36), lids=(16, -26, 13), brow=(.030, .0090, .016), browcol=(.62, .60, .56), shoulders=.142, belly=.02, tall=.88, dead=1, haircol=(.66, .64, .60))
CAST['halloranx'] = dict(CAST['halloran'], head=dict(CAST['halloran']['head'], skin=pale(CAST['halloran']['head']['skin'], .60), blush=pale(CAST['halloran']['head']['blush'], .6, (.28, .26, .22)), **DEADC), iris=(.42, .44, .26), dead=1, lids=(32, -28, 6), base='halloran')
LIVE = dict(skin=(.66, .40, .30), lipc=(.50, .19, .16), blush=(.74, .22, .16), under=(.44, .23, .21)) # what three dry days do for a complexion
CAST['guestw'] = dict(CAST['guest'], head=dict(CAST['guest']['head'], **LIVE), iris=(.10, .17, .24), dead=0, lids=(46, -42, 10), base='guest')
CAST['dennisw'] = dict(CAST['dennis'], head=dict(CAST['dennis']['head'], **LIVE), iris=(.16, .11, .05), dead=0, lids=(34, -32, 12), base='dennis')
CAST['momw'] = dict(CAST['mom'], head=dict(CAST['mom']['head'], **dict(LIVE, skin=(.72, .46, .36), lipc=(.56, .22, .20))), iris=(.10, .24, .16), dead=0, lids=(36, -36, 12), base='mom')
# ---- the second version of the night: Rosalind when it has got to her, the man in the road at dawn, and the one who comes on Monday to ask about the water
CAST['rosalindx'] = dict(CAST['rosalind'], head=dict(CAST['rosalind']['head'], skin=pale(CAST['rosalind']['head']['skin'], .55), blush=pale(CAST['rosalind']['head']['blush'], .6, (.28, .26, .22)), **DEADC), iris=(.42, .44, .26), dead=1, lids=(28, -28, 4), base='rosalind')
CAST['coast'] = dict(head=dict(skull=(.126, .142, .138), jaw=(.112, .104, .104), jz=-.074, cheek=.050, cx=.074, cz=-.036, chz=-.152, chin=.040, nose=(.0160, .0300), nl=.044, nw=.019, nz=-.026, eye=.036, ex=.054, mz=-.096, mw=.046, ear=.050, neck=.054, lines=.8, skin=(.70, .40, .29), lipc=(.50, .22, .18), blush=(.80, .24, .16), under=(.44, .24, .22)), iris=(.14, .24, .34), lids=(26, -28, 4), brow=(.030, .0110, .012), browcol=(.30, .20, .11), shoulders=.195, belly=.045, tall=1.06, haircol=(.34, .23, .13))
CAST['visitor'] = dict(head=dict(skull=(.120, .140, .142), jaw=(.094, .096, .100), jz=-.070, cheek=.044, cx=.068, cz=-.034, chz=-.146, chin=.030, nose=(.0130, .0230), nl=.048, nw=.015, nz=-.028, eye=.038, ex=.053, mz=-.092, mw=.042, ear=.050, neck=.046, lines=.5, skin=(.68, .43, .33), lipc=(.50, .22, .19), blush=(.72, .27, .20), under=(.44, .25, .24)), iris=(.12, .16, .14), lids=(36, -34, 8), brow=(.030, .0085, .012), browcol=(.16, .10, .06), shoulders=.158, belly=.02, tall=1.03, haircol=(.17, .10, .055))
CAST['visitorx'] = dict(CAST['visitor'], head=dict(CAST['visitor']['head'], skin=pale(CAST['visitor']['head']['skin'], .60), blush=pale(CAST['visitor']['head']['blush'], .6, (.28, .26, .22)), **DEADC), iris=(.42, .44, .26), dead=1, lids=(40, -34, 0), base='visitor')
CAST['deehx'] = dict(CAST['deex'], base='dee') # the one who went home instead of her, in the same jumper
CAST['deeh'] = dict(CAST['dee'], base='dee') # a year later, at home, in a jumper somebody knitted
WELL = ('kid', 'guestw', 'dennisw', 'momw', 'coast', 'visitor', 'visitorx') # nobody here has been bitten, or not any more: clean clothes
BASE = lambda who: CAST[who].get('base', who)
# ---- hair and clothes for the newcomers
_hair, _dress = U.hair, U.Puppet.dress
def cap_(c, h, mat, f0, b0): k = c['skull']; fn = lambda P: S.smax(S.ell(P, (0, .024, c['skz']), tuple(q + .009 for q in k)), c['skz'] + f0 + (b0 - f0) * np.clip((P[..., 1] + k[1] * .92) / (k[1] * 1.7), 0, 1) ** .75 - P[..., 2], .012) + S.lumps(P, .003, 60, 8); return U.mesh('scalp', S.make(fn, (-.2, -.2, -.16), (.2, .2, .24), .005), mat, h)
def hair(who, c, h):
    b = BASE(who); g = random.Random(b); col = CAST[who]['haircol']; st = []
    if b in ('chef', 'gary'): b = 'dennis'
    if b == 'visitor': b = 'groom'
    if b == 'coast': # a woollen hat, pulled down
        k = c['skull']; w_ = K.cloth('knitted_fleece', (.80, .22, .04), .16, .8, .8, .3, .5); sz_ = c['skz']; dome = lambda P: S.smax(S.ell(P, (0, .026, sz_ + .012), tuple(q + .017 for q in k)) + .0022 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 46), sz_ + .052 - .030 * np.clip((P[..., 1] + k[1]) / (2 * k[1]), 0, 1) * 2 - P[..., 2], .008); roll = lambda P: S.smax(np.abs(S.ell(P, (0, .026, sz_ + .010), tuple(q + .023 for q in k))) - .009, np.abs(P[..., 2] - (sz_ + .072 - .060 * np.clip((P[..., 1] + k[1]) / (2 * k[1]), 0, 1))) - .021, .008) + .0024 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 46); side = [[sc_ for sc_ in (U.scalp(c, az, 20 - 44 * u, .004) for u in (0, .33, .66, 1))] for az in [x + i * 3.2 for x in (72, 188) for i in range(32)] if abs(az - 180) > 6 or 1]
        return [U.locks('hair', side, .0085, K.wool(col, 1.6), h, .4), U.mesh('cap', S.make(dome, (-.2, -.2, -.05), (.2, .24, .26), .005), w_, h), U.mesh('cap', S.make(roll, (-.2, -.2, -.05), (.2, .24, .20), .005), w_, h)]
    if b not in ('vane', 'pruitt', 'bride', 'groom', 'kid', 'mom', 'dad', 'presser'):
        if CAST[who].get('towel') is not None or b in ('dee', 'marcus', 'rosalind', 'toby', 'dennis'):
            keep = CAST.get(b); CAST[b] = CAST[who]; r = _hair(b, c, h); CAST[b] = keep; return r
    m = K.wool(col, 1.7); sc = U.scalp
    if b == 'kid': # a parting, a fringe and two pigtails that somebody did in a hurry
        cap_(c, h, m, .074, -.10); red = K.cloth('velour_velvet', (.62, .10, .09), .2, .5, .8, .4, .5); o = []
        for i in range(108):
            az = -180 + i * 360 / 108 + g.uniform(-2, 2); f = abs(az); sx = 1 if az > 0 else -1; e0 = 30 - f * .10 if f < 62 else 22 - (f - 62) * .22; e0 += g.uniform(-4, 4); st.append([sc(c, (az + (sx * 92 - az) * (.55 * (1 - u)) if f > 62 else az + sx * 10 * (1 - u)), e0 + (86 - e0) * u ** .8, .006 + .013 * math.sin(u * 3)) for u in (0, .2, .45, .7, 1)])
        for sx in (-1, 1):
            r0 = sc(c, sx * 98, 8, .012); o.append(U.mesh('band', S.make(lambda P, r0=r0: S.ell(P, tuple(r0), (.026, .026, .022)) + S.lumps(P, .003, 60, 4), tuple(np.array(r0) - .04), tuple(np.array(r0) + .04), .004), red, h))
            for i in range(26): a = i * 2.4; q = .020 * math.sqrt((i % 9 + 1) / 9); d = Vector((sx * (.075 + g.uniform(0, .03)), .01, .012)); st.append([tuple(r0 + Vector((0, q * math.cos(a) * .5, q * math.sin(a) * .5))), tuple(r0 + d * .55 + Vector((0, q * math.cos(a) * 1.5, q * math.sin(a) * 1.5))), tuple(r0 + d + Vector((sx * .012, q * math.cos(a) * 1.7, q * math.sin(a) * 1.4 - .045))), tuple(r0 + d + Vector((sx * (.018 + g.uniform(-.01, .02)), q * math.cos(a), q * math.sin(a) - .100 - g.uniform(0, .035))))])
        fr = K.paint((.50, .20, .10), .8, 0); fy_ = lambda x, z: U.front_y(lambda P: S.face(P, c), x, z)
        for i in range(17): x = g.uniform(-.075, .075); z = c['nz'] + g.uniform(-.020, .022) - abs(x) * .10; e = U.empty('freckle', (x, fy_(x, z) - .0002, z), h); bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.0027 + g.uniform(-.0006, .0009)); q = bpy.context.object; q.scale = (1, .35, 1); q.data.materials.append(fr); q.parent = e
        return [U.locks('hair', st, .0088, K.wool(col, 1.9), h, .4)] + o
    if b == 'mom': # it was set on Tuesday and has not moved since: a roll across the top, a flip at the bottom
        cap_(c, h, m, .082, -.10)
        for i in range(96):
            az = -180 + i * 360 / 96 + g.uniform(-1.5, 1.5); f = abs(az); sx = 1 if az > 0 else -1; lo = 34 if f < 58 else -34 if f > 74 else 0
            if f < 58: st.append([sc(c, az + sx * 26 * u, 40 + 46 * u, .010 + .040 * math.sin(min(1, u * 1.25) * 3.0)) for u in (0, .18, .4, .65, 1)])
            else: st.append([sc(c, az, 84, .010), sc(c, az, 48, .024), sc(c, az, 14, .026), sc(c, az, -14, .022), tuple(Vector(sc(c, az, -34, .026)) + Vector((0, 0, -.018))), tuple(Vector(sc(c, az, -40, .062)) + Vector((0, 0, -.010 + g.uniform(-.004, .004)))), tuple(Vector(sc(c, az, -30, .074)))])
        return [U.locks('hair', st, .0100, K.wool(col, 1.8), h, .5)]
    if b == 'dad': # side parting, moustache, reading glasses
        cap_(c, h, m, .088, -.09); fc = lambda x, z: U.front_y(lambda P: S.face(P, c), x, z)
        for i in range(104):
            az = g.uniform(-112, 112) if i < 74 else g.uniform(112, 248); a0 = az if az < 180 else az - 360
            if abs(a0) <= 112: e0 = 50 - abs(a0) * .32 + g.uniform(-3, 3); st.append([sc(c, a0 + (128 - a0) * u ** 1.2 * .55, e0 + math.sin(u * 2.4) * (40 - abs(a0) * .22) - u * 26, .003 + .024 * math.sin(min(1, u * 1.5) * 2.0)) for u in (0, .17, .34, .5, .67, .84, 1)])
            else: st.append([sc(c, az, 34 - 56 * u, .009 + .006 * u) for u in (0, .33, .66, 1)])
        zz = c['mz'] + .024; mo = [[(s_ * (.003 + .0052 * k), fc(.003 + .0052 * k, zz + .012) - .003, zz + .013 - .0006 * k), (s_ * (.007 + .0060 * k), fc(.007 + .005 * k, zz) - .008, zz - .001), (s_ * (.010 + .0064 * k), fc(.010 + .0052 * k, zz - .01) - .006, zz - .011 - .0006 * k)] for s_ in (-1, 1) for k in range(9)]; gl = K.paint((.05, .035, .02), .2, .8); o = [U.locks('hair', st, .0108, K.wool(col, 1.8), h, .4), U.locks('moustache', mo, .0064, K.wool(col, 1.8), h, .5)]
        for sx in (1, -1): bpy.ops.mesh.primitive_torus_add(major_radius=.040, minor_radius=.0040, major_segments=40, location=(sx * .053, c['ey'] - .060, c['ez'] - .026), rotation=(math.radians(76), 0, 0)); q = bpy.context.object; q.scale = (1.05, .78, 1); bpy.ops.object.shade_smooth(); q.data.materials.append(gl); q.parent = h; o.append(U.locks('arm', [[(sx * .094, c['ey'] - .056, c['ez'] - .022), (sx * .116, c['ey'] - .01, c['ez'] - .008), (sx * .132, .004, c['ez'] + .004)]], .0036, gl, h, 1))
        o.append(U.locks('bridge', [[(-.014, c['ey'] - .064, c['ez'] - .020), (0, c['ey'] - .070, c['ez'] - .015), (.014, c['ey'] - .064, c['ez'] - .020)]], .0042, gl, h, 1)); return o
    if b == 'presser': # bald, with two white clouds over the ears
        for sx in (-1, 1):
            for i in range(54): az = sx * g.uniform(66, 172); p = sc(c, az, g.uniform(-16, 26), .000); d = (p - Vector((0, .02, c['skz']))).normalized(); st.append(U.corkscrew(p, d + Vector((0, .1, g.uniform(-.1, .5))), g.uniform(.030, .052), .012, 1.3, g.uniform(0, 6)))
        return [U.locks('hair', st, .0062, K.wool(col, 1.5), h, .6)]
    if b in ('vane', 'groom'): # combed back, or parted and sweaty
        cap_(c, h, m, .086, -.09)
        for i in range(120 if b == 'groom' else 90):
            az = g.uniform(-112, 112) if i < 74 else g.uniform(112, 248); e0 = 50 - abs(az if az < 180 else az - 360) * .30 + g.uniform(-3, 4); back = 1 if az > 0 else -1; pts = []
            if abs(az) <= 112:
                for t in range(7): u = t / 6; pts.append(sc(c, az + (back * 178 - az) * u ** 1.3 * (.8 if b == 'vane' else .35) + (22 * u if b == 'groom' else 0), e0 + math.sin(u * 2.3) * (42 - abs(az) * .24) - u * 38, .002 + (.020 if b == 'vane' else .030) * math.sin(min(1, u * 1.6) * 1.9)))
            else:
                for t in range(4): u = t / 3; pts.append(sc(c, az, 30 - 48 * u, .008 + .006 * u))
            st.append(pts)
        o = [U.locks('hair', st, .0100 if b == 'vane' else .0108, K.wool(col, 1.8), h, .4)]
        if b == 'vane': y = lambda x, z: U.front_y(lambda P: S.face(P, c), x, z); zz = c['mz'] + .026; o.append(U.locks('moustache', [[(s * (.004 + .034 * u), y(.004 + .034 * u, zz - .004 * u) - .003, zz - .006 * u * u) for u in (0, .33, .66, 1)] for s in (-1, 1)], .0042, K.wool((.30, .29, .29), 1.7), h, .4))
        return o
    if b == 'pruitt': # scraped into a bun, with a cap on top
        cap_(c, h, m, .078, -.10)
        for i in range(84): az = -180 + i * 360 / 84 + g.uniform(-2, 2); f = abs(az); e = 44 - f * .30; st.append([sc(c, az, e + (88 - e) * u, .006 + .012 * math.sin(u * 3)) for u in (0, .3, .6, .85, 1)])
        top = Vector((0, .055, c['skz'] + c['skull'][2] + .030)); st2 = [U.corkscrew(top + Vector((0, 0, -.02 + .014 * k)), (0, .1, 1), .012, .048 - .010 * k, 1.1, k) for k in range(4)]; w = K.cloth('rough_linen', (.95, .92, .86), .25, .5, grey=.6)
        band = S.make(lambda P: S.smax(np.abs(S.ell(P, (0, .018, c['skz']), tuple(q + .020 for q in c['skull']))) - .006, np.abs(P[..., 1] + .045 + (P[..., 2] - c['skz'] - .10) * .5) - .020, .006) + .004 * np.sin(P[..., 0] * 150), (-.2, -.2, c['skz'] + .055), (.2, .12, .26), .0045)
        return [U.locks('hair', st, .0095, m, h, .6), U.locks('bun', st2, .017, m, h, .8), U.mesh('cap', band, w, h)]
    cap_(c, h, m, .080, -.10) # the bride: curls, and a veil
    for el in range(-34, 91, 9):
        for i in range(max(1, int(30 * math.cos(math.radians(el))))):
            n = max(1, int(30 * math.cos(math.radians(el)))); az = i * 360 / n + g.uniform(-5, 5); f = abs((az + 180) % 360 - 180)
            if f < 70 and el < 36 - f * .28 or f < 98 and el < 4: continue
            p = sc(c, az, el, -.004); d = (p - Vector((0, .02, c['skz'] - .02))).normalized(); st.append(U.corkscrew(p, d * .55 + Vector((0, .10, -1.0)), g.uniform(.10, .17) if f > 80 else .05, .0145, g.uniform(1.8, 2.8), g.uniform(0, 6)))
    gz = K.G('veil'); gz.set(Base_Color=(.96, .95, .92), Roughness=.6, Alpha=.55, Sheen_Weight=.6); gz.m.surface_render_method = 'DITHERED' if hasattr(gz.m, 'surface_render_method') else None; ve = lambda P: S.smax(np.abs(S.smin(S.ell(P, (0, .040, c['skz'] + .01), tuple(q + .045 for q in c['skull'])), S.cap(P, (0, .10, .05), (0, .20, -.42), .15, .20), .06)) - .0022, -.030 - P[..., 1] + .5 * np.maximum(0, -P[..., 2]), .01) + .004 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 13)
    fl = [U.mesh('flower', S.make(lambda P, x=x: S.ell(P, (x, -.055 + abs(x) * .5, c['skz'] + c['skull'][2] + .012 - abs(x) * .55), (.022, .022, .016)) + .004 * np.sin(np.arctan2(P[..., 1] + .055, P[..., 0] - x) * 5), (-.14, -.11, .10), (.14, .06, .26), .004), K.cloth('rough_linen', (.95, .86, .80), .25, .4, grey=.6), h) for x in (-.085, -.045, 0, .045, .085)]
    return [U.locks('hair', st, .0085, m, h, .6), U.mesh('veil', S.make(ve, (-.30, -.12, -.46), (.30, .42, .30), .008), gz.m, h)] + fl
def strip(s, names, *es):
    """Takes pieces of a costume off again."""
    gone = []
    for o in s.root.children_recursive:
        up = o
        while up is not None and up not in es and up.name.split('.')[0] not in names: up = up.parent
        if up is not None: gone.append(o)
    [bpy.data.objects.remove(o) for o in gone]
def dress(s):
    b = BASE(s.who)
    s.T_ = s.d['tall']
    if s.who == 'dennisw': keep = K.cloth; K.cloth = lambda tex, *a, **k: keep(tex, *a, **{**k, 'stain': None}); s.who = 'dennis'; _dress(s); s.who = 'dennisw'; K.cloth = keep; strip(s, ('drip', 'wound', 'stitch')); return
    if s.who in ('deeh', 'deehx'):
        me = s.who; s.who = 'dee'; keep = K.cloth; K.cloth = lambda tex, tint=(1, 1, 1), *a, **k: K.wool((.055, .20, .12), 1.7) if tint == (.42, .028, .030) else keep('denim_fabric', (.30, .36, .50), .4) if tint == (.05, .045, .06) else keep(tex, tint, *a, **k); _dress(s); K.cloth = keep; s.who = me; strip(s, ('shirt', 'lapel', 'badge', 'bow')); [bpy.data.objects.remove(o) for o in list(s.body.children) if o.name.startswith('Sphere')]
        z = lambda q: q * s.T_; fy = lambda x, q: U.front_y(s.torso, x, q); cr, rd = K.wool((.86, .82, .70), 1.2), K.wool((.62, .07, .06), 1.5)
        def st_(m, pts, r=.0042): U.locks('knit', [[(x, fy(x, z(q)) - .0065, z(q)) for x, q in l] for l in pts], r, m, s.body, 1)
        for q0, m in ((1.035, rd), (.775, rd)): st_(m, [[(-.135 + i * .018 + d, q0 - .009 * abs(d) / .009), (-.135 + i * .018 + d * 2, q0 + .007)] for i in range(16) for d in (-.0045, .0045)])
        st_(cr, [[(-.13 + i * .02, 1.005 + .008 * (i % 2)), (-.11 + i * .02, 1.005 + .008 * ((i + 1) % 2))] for i in range(13)], .0036); st_(cr, [[(-.13 + i * .02, .805 + .008 * (i % 2)), (-.11 + i * .02, .805 + .008 * ((i + 1) % 2))] for i in range(13)], .0036)
        for cx in (-.088, 0, .088): st_(cr, [[(cx - .030 * math.cos(a), .905 - .030 * math.sin(a)), (cx, .905), (cx + .030 * math.cos(a), .905 + .030 * math.sin(a))] for a in (0, 1.0472, 2.0944)] + [[(cx + .020 * math.cos(a) + .010 * math.cos(a + w), .905 + .020 * math.sin(a) + .010 * math.sin(a + w)), (cx + .018 * math.cos(a), .905 + .018 * math.sin(a))] for a in (i * 1.0472 for i in range(6)) for w in (.8, -.8)])
        return
    if b in ('dee', 'marcus', 'rosalind', 'toby', 'dennis', 'halloran') and b != s.who: w = s.who; s.who = b; _dress(s); s.who = w; return
    if b == 'gary': # the valet: Dennis's uniform in green, and a flat cap
        s.who = 'dennis'; keep = K.cloth; K.cloth = lambda tex, tint=(1, 1, 1), *a, **k: keep(tex, (.05, .17, .10) if tint == (.40, .022, .024) else tint, *a, **k); _dress(s); K.cloth = keep; s.who = 'gary'; return
    if b == 'visitor': # an ordinary suit, for an ordinary Monday
        w_ = s.who; s.who = 'vane'; keep = K.cloth; K.cloth = lambda tex, tint=(1, 1, 1), *a, **k: keep(tex, {(.86, .78, .62): (.34, .30, .27), (.55, .10, .16): (.10, .20, .26)}.get(tint, tint), *a, **k); dress(s); K.cloth = keep; s.who = w_; return
    if b == 'coast': # navy wool, and a life jacket over it
        s.who = 'dennis'; keep = K.cloth; K.cloth = lambda tex, tint=(1, 1, 1), *a, **k: keep(tex, (.035, .055, .13) if tint == (.40, .022, .024) else tint, *a, **{**k, 'stain': None}); _dress(s); K.cloth = keep; s.who = 'coast'; strip(s, ('drip', 'wound', 'stitch', 'badge', 'strap'), s.hatpivot)
        T = s.T_; z = lambda q: q * T; lo, hi = (-.40, -.36, z(.58)), (.40, .34, z(1.18)); org = K.cloth('rough_linen', (.95, .27, .03), .3, .6, grey=.5); wh = K.paint((.90, .90, .86), .3, .3); s.part('vest', U.applique(s.torso, [(.022, z(1.09)), (.115, z(1.10)), (.150, z(.98)), (.150, z(.78)), (.022, z(.78))], .030, .016, True), org, lo, hi, .006); s.part('tape', U.applique(s.torso, [(.018, z(.955)), (.154, z(.955)), (.154, z(.925)), (.018, z(.925))], .048, .004, True), wh, lo, hi, .005); return
    if b == 'presser': # the same coat as Dennis, boiled until it was cream
        s.who = 'dennis'; keep = K.cloth; K.cloth = lambda tex, tint=(1, 1, 1), *a, **k: keep(tex, (.80, .74, .60) if tint == (.40, .022, .024) else tint, *a, **{**k, 'stain': None}); _dress(s); K.cloth = keep; s.who = 'presser'; strip(s, ('drip', 'wound', 'stitch', 'badge', 'strap'), s.hatpivot)
        fy = lambda x, q: U.front_y(s.torso, x, q); nb = s.sz + .02; tp = K.paint((.86, .66, .12), .5, .2); tk = K.paint((.06, .05, .04), .6, 0); path = [(sx * .078, fy(.078, z_) - .016, z_) for sx, z_ in ((1, .72 * s.T_), (1, .84 * s.T_), (1, .96 * s.T_))] + [(.074, -.05, nb + .012), (.055, .07, nb + .030), (-.055, .07, nb + .030), (-.074, -.05, nb + .012)] + [(-.078, fy(.078, z_) - .016, z_) for z_ in (.96 * s.T_, .86 * s.T_, .79 * s.T_)]
        o = U.locks('tape', [path], .0085, tp, s.body, 1); [s.ball((sx * .078, fy(.078, q) - .0245, q), .0042, tk, (1.3, .5, .5)) for sx in (1, -1) for q in (.98 * s.T_, .94 * s.T_, .90 * s.T_, .86 * s.T_, .82 * s.T_)]; return
    if b in ('kid', 'mom', 'dad'):
        keep = K.cloth; K.cloth = (lambda tex, tint=(1, 1, 1), *a, **k: keep(tex, tint, *a, **{**k, 'stain': None})) if s.who in WELL else keep; _dress(s); K.cloth = keep
        if b == 'kid': pj = K.cloth('rough_linen', (.92, .80, .52), .22, .5, grey=.6); s.cuff = pj; s.trouser = pj; s.ball((.052, U.front_y(s.torso, .052, .92 * s.T_) - .020, .92 * s.T_), .015, K.paint((.92, .62, .10), .4), (1, .5, .8)); s.ball((.066, U.front_y(s.torso, .066, .955 * s.T_) - .022, .955 * s.T_), .010, K.paint((.92, .62, .10), .4), (1, .6, 1)) # a duck, on the pocket
        return
    _dress(s)
    if b not in ('chef', 'vane', 'pruitt', 'bride', 'groom'): return
    d, T, sw, be = s.d, s.d['tall'], s.d['shoulders'], s.d['belly']; z = lambda q: q * T; w = sw / .155; torso = s.torso; lo, hi = (-.40, -.36, z(.58)), (.40, .34, z(1.18)); nb = s.sz + .02; nk = s.c['neck']; fy = lambda x, q: U.front_y(torso, x, q); A = lambda pts, r=.007, t=.005, m=False: U.applique(torso, pts, r, t, m); collar = lambda r, h, k=.007: (lambda P: S.smax(np.abs(np.hypot(P[..., 0], P[..., 1] - .012) - r - (P[..., 2] - nb) * .1) - k, np.abs(P[..., 2] - nb - h * .3) - h, .006)); cb = ((-.20, -.20, nb - .07), (.20, .20, nb + .08), .004)
    white = K.cloth('rough_linen', (.95, .92, .84), .3, .5, grey=.55); black = K.cloth('velour_velvet', (.035, .03, .038), .32, .5, .8, .4, .5); s.gold = K.brass(.45)
    if b == 'chef':
        m = K.cloth('rough_linen', (.92, .89, .80), .34, .55, grey=.55, stain=((-.08, -.22, z(.86)), .11)); s.sleeve = s.cuff = m; s.trouser = K.cloth('poly_wool_herringbone', (.30, .30, .32), .22); s.part('jacket', torso, m, lo, hi, furry=(m, 30000, .0028)); s.part('flap', A([(-.10, z(1.12)), (.085, z(1.12)), (.12, z(.84)), (-.12, z(.84))]), m, lo, hi, .005); red = K.cloth('velour_velvet', (.46, .03, .03), .3, .5, .7, .4, .5)
        for sx in (-.085, .085):
            for q in (1.05, .985, .92): s.ball((sx, fy(sx, z(q)) - .015, z(q)), .014, black, (1, .6, 1))
        s.part('scarf', lambda P: S.cap(P, (-nk * .9, .0, nb - .005), (nk * .9, .0, nb - .005), .034) + S.lumps(P, .004, 60, 3), red, (-.18, -.14, nb - .07), (.18, .16, nb + .06), .0045); s.part('scarf', lambda P: S.smin(S.cap(P, (0, fy(0, z(1.10)) - .03, nb - .03), (.03, fy(0, z(1.05)) - .03, z(1.03)), .020, .012), S.cap(P, (0, fy(0, z(1.10)) - .03, nb - .03), (-.035, fy(0, z(1.05)) - .03, z(1.045)), .020, .012), .01), red, (-.10, -.34, z(.98)), (.10, 0, nb + .03), .004)
        ap = K.cloth('rough_linen', (.80, .77, .68), .28, .6, grey=.55, stain=((.04, -.27, z(.70)), .10)); s.part('apron', A([(-.20, z(.82)), (.20, z(.82)), (.24, z(.60)), (-.24, z(.60))], .012), ap, lo, hi, .005)
        c = s.c; e = U.empty('hat', (0, .02, c['skz'] + c['skull'][2] * .52), s.head); e.rotation_euler = (math.radians(-6), math.radians(-7), 0); r = c['skull'][0] + .012; s.part('hat', lambda P: S.smax(np.abs(np.hypot(P[..., 0], P[..., 1] * .93) - r) - .010, np.abs(P[..., 2] - .055) - .060, .01), white, (-.20, -.22, -.02), (.20, .22, .13), .005, e); s.part('hat', lambda P: S.ell(P, (.012, .01, .19), (.205, .205, .105)) + .009 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 11) + S.lumps(P, .010, 18, 6), white, (-.27, -.27, .06), (.27, .27, .33), .006, e)
        fc = lambda x, q: U.front_y(lambda P: S.face(P, s.c), x, q); U.locks('drip', [[(x, fc(x, a) - .001, a), (x + .002, fc(x, (a + q) / 2) - .002, (a + q) / 2), (x, fc(x, q) - .003, q)] for x, a, q in ((.036, -.128, -.175), (-.030, -.126, -.160))], .0058, K.wax((.13, .003, .004)), s.head, 1.25)
        U.locks('stache', [[(sg * (.006 + i * .0065), fc(.006 + i * .0065, c['mz'] + .030) - .006, c['mz'] + .036 - i * .0004), (sg * (.016 + i * .0075), fc(.02 + i * .006, c['mz'] + .022) - .010, c['mz'] + .024), (sg * (.026 + i * .0085), fc(min(.075, .03 + i * .006), c['mz'] + .024) - .006, c['mz'] + .020 + i * .0022)] for sg in (-1, 1) for i in range(8)], .0072, K.wool((.045, .036, .03), 1.9), s.head, .4)
    if b in ('vane', 'groom'):
        m = K.cloth('poly_wool_herringbone', (.86, .78, .62), .26, .5, .8, .3, .5) if b == 'vane' else K.cloth('velour_velvet', (.040, .040, .055), .32, .5, .8, .4, .5); s.sleeve = m; s.cuff = white; s.trouser = m; s.part('jacket', torso, m, lo, hi, furry=(m, 34000, .0028)); s.part('shirt', A([(-.060, z(1.13)), (.060, z(1.13)), (.006, z(.88)), (-.006, z(.88))], .002), white, lo, hi, .004); lap = m if b == 'vane' else K.cloth('floral_jacquard', (.10, .10, .13), .3, .5, sheen=.4)
        s.part('lapel', A([(.052, z(1.14)), (.112, z(1.07)), (.092, z(1.02)), (.108, z(1.0)), (.010, z(.85)), (.004, z(.88))], .009, .005, True), lap, lo, hi, .004); s.part('collar', collar(nk + .016, .030), white, *cb); [s.ball((x, fy(x, z(q)) - .010, z(q)), .0125, s.gold if b == 'vane' else black, (1, .5, 1)) for x in ((-.035, .035) if b == 'vane' else (0,)) for q in (.83, .76)]
        if b == 'vane': cr = K.cloth('quatrefoil_jacquard_fabric', (.55, .10, .16), .14, .5, .6, .4, .5); s.part('cravat', lambda P: S.smin(S.ell(P, (0, fy(0, z(1.07)) - .012, z(1.085)), (.034, .024, .030)), S.ell(P, (0, fy(0, z(1.0)) - .004, z(1.015)), (.040, .016, .060)), .02) + .002 * np.sin(P[..., 0] * 260), cr, (-.08, -.28, z(.92)), (.08, 0, z(1.15)), .0035); s.part('square', lambda P: S.poly2(P[..., 0], P[..., 2], [(.092, z(.985)), (.135, z(.985)), (.128, z(1.02)), (.112, z(1.005)), (.098, z(1.025))]) * 1.0 if False else S.smax(np.abs(torso(P) - .010) - .004, S.poly2(P[..., 0], P[..., 2], [(.092, z(.985)), (.135, z(.985)), (.128, z(1.02)), (.112, z(1.005)), (.098, z(1.025))]), .003), cr, (.05, -.30, z(.95)), (.17, 0, z(1.06)), .0035)
        else: yb = fy(0, z(1.075)) - .022; s.part('bow', lambda P: S.smin(np.minimum(S.ell(P, (.034, yb, z(1.088)), (.034, .012, .021)), S.ell(P, (-.034, yb, z(1.088)), (.034, .012, .021))), S.ell(P, (0, yb - .004, z(1.088)), (.012, .012, .013)), .004), black, (-.09, yb - .05, z(1.05)), (.09, yb + .05, z(1.13)), .0033); s.ball((.108, fy(.108, z(1.0)) - .018, z(1.0)), .020, K.cloth('rough_linen', (.95, .80, .78), .2, .4, grey=.6), (1, .7, 1)); sw_ = K.glass((.9, .97, 1), .02); [U.mesh('sweat', S.make(lambda P, a=a, b_=b_: S.ell(P, (a, U.front_y(lambda Q: S.face(Q, s.c), a, b_) - .001, b_), (.0055, .004, .009)), (a - .02, -.24, b_ - .02), (a + .02, -.04, b_ + .02), .002), sw_, s.head) for a, b_ in ((.050, .105), (-.030, .118), (-.078, .070), (.090, .010), (-.092, -.030))]
    if b in ('pruitt', 'bride'):
        m = K.cloth('velour_velvet', (.050, .045, .070), .32, .5, .8, .35, .5) if b == 'pruitt' else K.cloth('rough_linen', (1, .95, .90), .24, .5, grey=.85, sheen=.6); s.sleeve = m; s.cuff = white; s.trouser = K.clay('skin' + s.who, s.c['skin']); s.part('dress', torso, m, lo, hi, furry=(m, 18000, .0035) if b == 'pruitt' else None); wide = .225 if b == 'pruitt' else .27
        sk = lambda P: S.smax(S.cap(P, (0, .01, z(.72)), (0, .01, z(.10)), .155 * w + be * .4, wide * w), np.maximum(z(.12) - P[..., 2], P[..., 2] - z(.80)), .015) + .008 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 11) * np.clip((z(.74) - P[..., 2]) * 4, 0, 1); s.skirt = s.part('skirt', sk, m, (-.46, -.46, z(.08)), (.46, .46, z(.82)), .008); s.part('collar', collar(nk + .016, .020, .008), white, *cb)
        if b == 'pruitt':
            ap = lambda P: S.smax(np.abs(np.minimum(torso(P), sk(P)) - .010) - .005, np.maximum(S.poly2(P[..., 0], P[..., 2], [(-.075, z(1.05)), (.075, z(1.05)), (.105, z(.80)), (.175, z(.70)), (.19, z(.24)), (-.19, z(.24)), (-.175, z(.70)), (-.105, z(.80))]), P[..., 1]), .004); s.part('apron', ap, K.cloth('rough_linen', (.93, .90, .82), .28, .6, grey=.55, stain=((.08, -.26, z(.52)), .10)), (-.24, -.46, z(.2)), (.24, .02, z(1.08)), .006); s.badge(.108, z(.99), 'PRUITT'); s.ball((0, fy(0, z(1.08)) - .016, z(1.085)), .015, s.gold, (1, .5, 1))
        else: s.part('sash', lambda P: S.smax(np.abs(np.minimum(torso(P), sk(P)) - .010) - .006, np.abs(P[..., 2] - z(.765)) - .022, .006), K.cloth('velour_velvet', (.80, .60, .58), .3, .5, .8, .5, .5), (-.36, -.34, z(.72)), (.36, .34, z(.81)), .005); pr = K.paint((.85, .80, .74), .15, 1); [s.ball((.070 * math.cos(a), fy(.070 * math.cos(a), z(1.085) + .055 * math.sin(a)) - .008, z(1.085) + .055 * math.sin(a)), .0075, pr) for a in (math.radians(200 + i * 140 / 16) for i in range(17))]
U.hair = hair; U.Puppet.dress = dress
ALLM = ('rest', 'smile', 'sad', 'M', 'A', 'E', 'I', 'O', 'U', 'F', 'L', 'grit', 'grin', 'scream'); HANDS = ('open', 'relaxed', 'grip', 'claw', 'point', 'flat')
DOWN = Vector((0, 0, -1))
class Actor(U.Puppet):
    """A puppet with joints. Built once, then kept."""
    def __init__(s, who, tag=''):
        s.who = who; f = G.OUT / 'cast' / f'{who}.blend'
        if not f.exists(): raise SystemExit('build first: ' + who)
        with bpy.data.libraries.load(str(f)) as (a, b): b.objects = list(a.objects)
        d = {}
        for o in b.objects: U.link(o); d.setdefault(o['part'], []).append(o)
        s.d = CAST[who]; s.c = {**S.BASE, **s.d['head']}; s.sz = 1.07 * s.d['tall']; s.T = s.d['tall']; s.p = d; one = lambda k: d[k][0]; s.root, s.hip, s.body, s.neck, s.head = (one(k) for k in ('root', 'hip', 'body', 'neck', 'head')); s.mouths = {k[6:]: v for k, v in d.items() if k.startswith('mouth:')}; s.eyes = [one('eye0'), one('eye1')]; s.brows = [one('brow0'), one('brow1')]; s.browrest = [tuple(o['rest']) for o in s.brows]; s.lidsets = {}; s.skinmat = s.mouths['rest'][0].data.materials[0]; s.hidden = None; s.sleeved = None
        s.limbs = [dict(up=one(f'up{i}'), fo=one(f'fo{i}'), hands={k[6:]: v[0] for k, v in d.items() if k.startswith(f'hand{i}:')}, thigh=one(f'thigh{i}') if f'thigh{i}' in d else None, shin=one(f'shin{i}') if f'shin{i}' in d else None, shoe=one(f'shoe{i}') if f'shoe{i}' in d else None) for i in (0, 1)]; s.props = {}
        for L in s.limbs: L['grip'] = U.empty('grip', (0, 0, 0), s.body); L['grip'].rotation_mode = 'QUATERNION'
        s.lid(*s.d['lids']); s.mouth('rest'); [s.hand(i, 'relaxed') for i in (0, 1)]
    def give(s, name, objs, hand=None, at=(0, 0, 0), rot=(0, 0, 0)):
        """Put something in a hand (0 left, 1 right), or hang it on the body. It shows when the performance says so."""
        e = U.empty(name, at, s.body if hand is None else s.head if hand == 'head' else s.limbs[hand]['grip']); e.rotation_euler = [math.radians(v) for v in rot]
        for o in objs:
            if o.parent is None: o.parent = e
        s.props[name] = list(objs); return e
    def mouth(s, m):
        m = m if m in s.mouths else 'rest'
        for k, ps in s.mouths.items():
            for p in ps: p.hide_render = k != m
    def lid(s, up, low, slant=0): super().lid(up, low, slant); [o.__setitem__('part', 'lid') for v in s.lidsets.values() for o in v if 'part' not in o]
    def hand(s, i, pose):
        for k, o in s.limbs[i]['hands'].items(): o.hide_render = k != pose
    def show(s, on):
        if s.hidden == (not on): return
        s.hidden = not on
        for o in s.root.children_recursive: o.hide_render = not on
        s.lidkey = None
def build(who, mouths=ALLM):
    """Sculpts one puppet, takes it apart at the joints and stores it."""
    G.reset(); far = (((.3, 0, .8), (.3, 0, .5), 'relaxed', (0, -1, 0)), ((-.3, 0, .8), (-.3, 0, .5), 'relaxed', (0, -1, 0))); p = U.Puppet(who, mouths=mouths, arms=far, legs=False); T = p.d['tall']; sw = p.d['shoulders']; W = {'marcus': 1.22, 'chef': 1.34, 'pruitt': 1.10, 'kid': .80, 'dad': 1.08}.get(BASE(who), 1.0)
    for v in p.armcache.values():
        for o in v: bpy.data.objects.remove(o)
    for v in p.lidsets.values():
        for o in v: bpy.data.objects.remove(o)
    p.lidsets = {}; hz = .64 * T; hip = U.empty('hip', (0, 0, hz), p.root); p.body.parent = hip; p.body.location = (0, 0, -hz); tag = lambda o, k: o.__setitem__('part', k); [tag(o, 'thing') for o in bpy.data.objects]
    for o, k in ((p.root, 'root'), (hip, 'hip'), (p.body, 'body'), (p.neck, 'neck'), (p.head, 'head'), (p.eyes[0], 'eye0'), (p.eyes[1], 'eye1'), (p.brows[0], 'brow0'), (p.brows[1], 'brow1')): tag(o, k)
    for o, r in zip(p.brows, p.browrest): o['rest'] = r
    for m, ps in p.mouths.items(): [tag(o, 'mouth:' + m) for o in ps]
    A, B = .275 * T, .235 * T; fz = {'dee': (22000, .0034), 'dennis': (22000, .0032), 'marcus': (24000, .0036), 'gary': (22000, .0032), 'toby': (16000, .0036), 'chef': (12000, .0028), 'vane': (14000, .0028), 'groom': (14000, .0028), 'pruitt': (14000, .0028)}.get(BASE(who)) or ((9000 if who[5:].isdigit() else 20000, .0052) if p.d.get('towel') is not None and BASE(who) != 'halloran' else None); bare = p.d.get('towel') is not None and BASE(who) not in ('kid', 'halloran'); hs = U.hash_(who)
    for i, sx in enumerate((1, -1)):
        up = p.part('up', lambda P: S.cap(P, (0, 0, 0), (0, 0, -A), .064 * W, .053 * W) + S.lumps(P, .0032, 34, 11 + i) + S.sleevefolds(P, A, hs + i, 'foot'), p.sleeve, (-.12, -.12, -A - .1), (.12, .12, .1), furry=(p.sleeve, fz[0], fz[1]) if fz else None); fo = p.part('fo', lambda P: S.cap(P, (0, 0, 0), (0, 0, -B + .024), .0535 * W, .047 * W) + S.lumps(P, .0032, 34, 13 + i) + S.sleevefolds(P, B, hs + 2 + i, 'head'), p.sleeve, (-.12, -.12, -B - .1), (.12, .12, .1), furry=(p.sleeve, fz[0], fz[1]) if fz else None); cu = p.part('cuff', lambda P: S.cap(P, (0, 0, -B + .030), (0, 0, -B + .006), .0480 * W) + S.lumps(P, .001, 50), p.cuff, (-.1, -.1, -B - .06), (.1, .1, -B + .1), .004); cu.parent = fo; tag(up, f'up{i}'); tag(fo, f'fo{i}'); tag(cu, 'thing')
        for h in HANDS: v, fc, _ = S.hand(h, 1.0 * {'marcus': 1.12, 'chef': 1.2, 'rosalind': .92, 'bride': .92, 'kid': .74, 'mom': .92}.get(BASE(who), 1.0)); v = v * S.V(sx, 1, 1); fc = fc if sx > 0 else fc[:, ::-1].copy(); mat = p.skinmat if BASE(who) not in ('dennis', 'gary') else K.cloth('knitted_fleece', (.85, .82, .72), .22, .5, grey=.55, stain=((.0, -.02, -.085), .050) if i == 1 and who != 'dennisw' else None); o = U.mesh('hand', (v.astype(np.float32), fc, np.tile(S.V(*p.c['skin']), (len(v), 1))), mat, p.body); o.rotation_mode = 'QUATERNION'; tag(o, f'hand{i}:{h}')
        w = sw / .155; l1, l2 = .30 * T, .29 * T
        a = p.part('thigh', lambda P: S.cap(P, (0, 0, 0), (0, 0, -l1), .083 * w, .068 * w) + S.lumps(P, .004, 24, 9 + i) + (0 if bare else S.sleevefolds(P, l1, hs + 4 + i, 'foot', 1.1)), p.trouser, (-.18, -.18, -l1 - .12), (.18, .18, .14), .007, p.root); b = p.part('shin', lambda P: S.cap(P, (0, 0, 0), (0, 0, -l2 + .03), .068 * w, .060 * w) + S.lumps(P, .004, 24, 8) + (0 if bare else S.sleevefolds(P, l2, hs + 6 + i, 'head', 1.2)), p.trouser, (-.15, -.15, -l2 - .1), (.15, .15, .12), .007, p.root); c = p.part('shoe', lambda P: S.smax(S.smin(S.ell(P, (0, -.055, .030), (.050, .098, .044)), S.ell(P, (0, .03, .04), (.044, .055, .046)), .02), .004 - P[..., 2], .004), K.paint((.030, .014, .010), .22, .8) if not bare else K.cloth('terry_cloth', (.95, .92, .84), .16, .8, grey=.8), (-.08, -.18, -.01), (.08, .12, .12), .005, p.root); tag(a, f'thigh{i}'); tag(b, f'shin{i}'); tag(c, f'shoe{i}')
    for i in (0, 1):
        for o in bpy.data.objects:
            if o.get('part') in (f'up{i}', f'fo{i}', f'thigh{i}', f'shin{i}'): o.rotation_mode = 'QUATERNION'
    if who == 'kid': # socks: she hasn't got her shoes
        wl = K.wool((.62, .10, .09), 1.5)
        for o in bpy.data.objects:
            if o.get('part') in ('shoe0', 'shoe1'): o.data.materials.clear(); o.data.materials.append(wl); o.scale = (.74,) * 3
    if BASE(who) == 'toby': K_ = K.cloth('rough_linen', (.95, .92, .84), .2, .6, grey=.5, stain=((0, -.05, -.12), .04)); fo = next(o for o in bpy.data.objects if o.get('part') == 'fo1'); o = p.part('bandage', lambda P: S.cap(P, (0, 0, -.05), (0, 0, -B + .055), .058) + .003 * np.sin(P[..., 2] * 230 + P[..., 0] * 60), K_, (-.1, -.1, -B - .02), (.1, .1, .04), .004); o.parent = fo; tag(o, 'bandage')
    if BASE(who) == 'halloran':
        rd = K.cloth('brown_leather', p.d['robe'], .5, .35, .28, 0, .6, stain=((0, -.03, -.12), .17))
        for o in bpy.data.objects:
            if o.get('part') in ('up1', 'fo1'): o.data.materials.clear(); o.data.materials.append(rd)
    f = G.OUT / 'cast'; f.mkdir(exist_ok=True); bpy.data.libraries.write(str(f / f'{who}.blend'), set(bpy.data.objects), fake_user=True); print('CAST', who, flush=True)
if __name__ == '__main__':
    for w in sys.argv[sys.argv.index('--') + 1].split(','):
        if w[5:].isdigit(): U.guest(int(w[5:]), int(w[5:]) not in (21, 25, 27))
        build(w, ALLM if not w[5:].isdigit() else ('rest', 'smile', 'grin'))
