"""The cast. Puppet(who, ...) builds one and hands back its moving parts: root, head, eyes, lids, mouths, brows, arms."""
import math, random, sys
from pathlib import Path
sys.path[:0] = [str(Path.home() / '.cache/gamehub-voice/bpylib'), str(Path(__file__).resolve().parent)]
import numpy as np, bpy
from mathutils import Vector, Matrix, Euler
import sculpt as S, craft as K
hash_ = lambda t: sum(map(ord, t))
link = lambda o: bpy.context.scene.collection.objects.link(o)
def mesh(name, vf, mat, parent=None, at=(0, 0, 0), sub=0):
    v, f, c = vf; me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3)); me.polygons.foreach_set('loop_total', np.full(len(f), 3)); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    if c is not None: a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype(np.float32).ravel())
    me.materials.append(mat); o = bpy.data.objects.new(name, me); link(o); o.location = at; o.parent = parent; return o
def empty(name, at=(0, 0, 0), parent=None): o = bpy.data.objects.new(name, None); link(o); o.location = at; o.parent = parent; return o
def locks(name, strands, r, mat, parent, taper=.35):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 3; c.use_fill_caps = True
    for pts in strands:
        s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); n = len(pts)
        for i, (p, q) in enumerate(zip(s.points, pts)): p.co = (*q, 1); p.radius = r * (1 - (1 - taper) * (i / (n - 1)) ** 1.6)
        s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = 3
    o = bpy.data.objects.new(name, c); link(o); c.materials.append(mat); o.parent = parent; return o
def fuzz(o, mat, n=26000, length=.007, r=.00045):
    m = o.modifiers.new('fuzz', 'PARTICLE_SYSTEM'); s = m.particle_system.settings; s.type = 'HAIR'; s.count = n; s.hair_length = length; s.hair_step = 2; s.render_step = 2; s.root_radius = r * 1000; s.tip_radius = r * 400; s.radius_scale = .001; s.factor_random = .0035; o.data.materials.append(mat) if mat.name not in [x.name for x in o.data.materials] else None; s.material = len(o.data.materials)
def front_y(fn, x, z, back=False):
    y = np.linspace(-.35, .35, 1401, dtype=np.float32); d = fn(np.stack([np.full_like(y, x), y, np.full_like(y, z)], -1)); i = np.where(d < 0)[0]; return float(y[i[-1] if back else i[0]]) if len(i) else 0
def applique(body, poly, raise_=.004, thick=.004, mirror=False, back=False):
    """A cut piece of felt laid on the front of a body."""
    def f(P):
        b = body(P); x = P[..., 0]; d = S.poly2(x, P[..., 2], poly)
        if mirror: d = np.minimum(d, S.poly2(-x, P[..., 2], poly))
        return S.smax(np.where((P[..., 1] < .0) ^ back, np.abs(b - raise_) - thick, 9), d, .005)
    return f

# ---------------------------------------------------------------- who they are
CAST = {
 'dee': dict(head=dict(skull=(.122, .140, .146), jaw=(.086, .096, .096), jz=-.066, cheek=.050, cx=.066, cz=-.028, chz=-.134, chin=.029, nose=(.0115, .0195), nl=.036, nw=.014, nz=-.022, eye=.0385, ex=.053, mz=-.080, mw=.036, lip=.0078, skin=(.27, .118, .064), lipc=(.25, .055, .045), blush=(.38, .125, .072), under=(.15, .056, .036)), iris=(.10, .04, .015), lids=(21, -34, -5), brow=(.016, .0080, .008), browcol=(.015, .009, .007), shoulders=.155, belly=.0, tall=1.0, haircol=(.022, .012, .009)),
 'marcus': dict(head=dict(skull=(.148, .15, .135), jaw=(.138, .118, .105), jz=-.078, cheek=.062, cx=.085, cz=-.045, chz=-.155, chin=.048, nose=(.020, .036), nl=.050, nw=.024, nz=-.030, eye=.041, ex=.058, mz=-.105, mw=.050, neck=.075, ear=.045, skin=(.62, .33, .23), lipc=(.50, .17, .14), blush=(.66, .17, .12), under=(.44, .20, .16)), iris=(.06, .16, .22), lids=(40, -38, 9), brow=(.030, .011, .011), browcol=(.13, .055, .02), shoulders=.20, belly=.07, tall=1.03, haircol=(.18, .075, .027)),
 'rosalind': dict(head=dict(skull=(.118, .138, .135), jaw=(.080, .09, .088), jz=-.058, cheek=.042, cx=.068, cz=-.034, chz=-.128, chin=.030, nose=(.013, .024), nl=.056, nw=.014, nz=-.038, eye=.036, ex=.050, mz=-.088, mw=.040, lip=.0075, lines=1.0, neck=.040, skin=(.66, .42, .33), lipc=(.52, .03, .07), blush=(.72, .22, .20), under=(.42, .24, .25)), iris=(.10, .22, .25), lids=(27, -32, 7), brow=(.026, .0065, .007), browcol=(.42, .40, .38), shoulders=.135, belly=.02, tall=.90, haircol=(.58, .54, .56)),
 'toby': dict(head=dict(skull=(.120, .138, .142), jaw=(.082, .092, .098), jz=-.068, cheek=.040, cx=.066, cz=-.036, chz=-.140, chin=.028, nose=(.013, .025), nl=.050, nw=.016, nz=-.026, eye=.041, ex=.055, mw=.044, ear=.058, neck=.042, necklen=.20, skin=(.68, .42, .31), lipc=(.52, .20, .17), blush=(.74, .22, .16), under=(.44, .24, .24)), iris=(.10, .16, .06), lids=(34, -34, 12), brow=(.026, .008, .013), browcol=(.10, .045, .018), shoulders=.145, belly=-.02, tall=1.06, haircol=(.15, .066, .023)),
 'dennis': dict(head=dict(skull=(.114, .138, .150), jaw=(.084, .095, .115), jz=-.082, cheek=.036, cx=.068, cz=-.020, chz=-.168, chin=.030, nose=(.013, .022), nl=.054, nw=.014, nz=-.034, eye=.040, ex=.054, mz=-.102, mw=.052, lip=.0065, lines=.8, neck=.044, necklen=.20, tooth=.0145, skin=(.36, .42, .30), lipc=(.20, .10, .11), blush=(.27, .27, .22), under=(.13, .08, .11)), iris=(.40, .42, .24), lids=(30, -26, 6), brow=(.028, .008, .010), browcol=(.05, .035, .02), shoulders=.150, belly=-.015, tall=1.08, dead=1, haircol=(.04, .028, .018)),
}
CAST['halloran'] = dict(head=dict(skull=(.128, .142, .14), jaw=(.104, .10, .10), jz=-.07, cheek=.048, cx=.074, cz=-.038, chz=-.145, chin=.036, nose=(.015, .028), nl=.05, nw=.018, nz=-.028, eye=.039, ex=.055, mz=-.095, lines=.8, skin=(.62, .37, .28), lipc=(.44, .17, .15), blush=(.70, .20, .16), under=(.40, .20, .18)), iris=(.08, .15, .22), lids=(48, -46, 10), brow=(.030, .009, .009), browcol=(.30, .28, .26), shoulders=.17, belly=.03, tall=1.04, towel=False, haircol=(.34, .32, .31), robe=(.80, .56, .16))
def guest(n, towel=True):
    g = random.Random(n * 7 + 1); base = CAST['dennis']['head']; tone = g.choice([(.40, .44, .34), (.33, .26, .19), (.46, .42, .38), (.27, .24, .17), (.42, .47, .42)])
    w = g.uniform(.94, 1.14); CAST[f'guest{n}'] = dict(CAST['dennis'], head=dict(base, skull=(.118 * w, .138, g.uniform(.13, .15)), jaw=(g.uniform(.084, .12), .098, g.uniform(.09, .115)), skin=tone, neck=.05, lipc=tuple(q * .5 for q in tone), blush=tuple(q * .7 for q in tone), under=tuple(q * .35 for q in tone), seed=n, nose=(.013, g.uniform(.020, .032))), shoulders=g.uniform(.14, .19), belly=g.uniform(-.01, .06), tall=g.uniform(.92, 1.10), towel=towel, haircol=g.choice([(.05, .03, .02), (.25, .23, .22), (.16, .08, .03)]), robe=[(.86, .42, .40), (.34, .62, .56), (.86, .60, .22), (.90, .84, .70), (.40, .50, .74), (.80, .52, .60), (.52, .66, .36), (.88, .46, .24), (.62, .46, .68)][n % 9]); return f'guest{n}'
def scalp(c, az, el, out=0): r = c['skull']; a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e) * (r[0] + out), -math.cos(a) * math.cos(e) * (r[1] + out) + .02, math.sin(e) * (r[2] + out) + c['skz'])); return d
def corkscrew(p, d, n, R, turns, seed):
    d = Vector(d).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); m = int(turns * 7) + 1; ph = seed; return [Vector(p) + d * (n * i / (m - 1)) + (u * math.cos(ph + i * 2 * math.pi / 7) + w * math.sin(ph + i * 2 * math.pi / 7)) * R * (1 - .3 * i / m) for i in range(m)]
def scalpcap(who, c, h, mat):
    k = c['skull']; f0, b0 = {'dee': (.082, -.09), 'rosalind': (.080, -.09), 'marcus': (.088, -.10), 'toby': (.090, -.09), 'dennis': (.10, -.03)}[who]
    def fn(P): t = np.clip((P[..., 1] + k[1] * .92) / (k[1] * 1.7), 0, 1); return S.smax(S.ell(P, (0, .024, c['skz']), tuple(q + .009 for q in k)), c['skz'] + f0 + (b0 - f0) * t ** .75 - P[..., 2], .012) + S.lumps(P, .003, 60, 8)
    return mesh('scalp', S.make(fn, (-.2, -.2, -.16), (.2, .2, .24), .005), mat, h)
def hair(who, c, h):
    if CAST[who].get('towel') is not None:
        if CAST[who]['towel']:
            k = c['skull']; tw = lambda P: S.smin(S.smax(S.ell(P, (0, .03, c['skz'] + .015), tuple(q + .026 for q in k)), c['skz'] + .062 - .10 * np.clip((P[..., 1] + .13) / .2, 0, 1) - P[..., 2], .02), S.chain(P, ((.03, -.09, c['skz'] + .10), (.0, .02, c['skz'] + .20), (-.02, .15, c['skz'] + .15)), (.052, .066, .038), .03), .03) + S.lumps(P, .005, 30, c['seed']) + .0085 * S.crease((P[..., 0] * 1.2 + P[..., 1] * .8 + P[..., 2] * .5) * 52, 2)
            m = K.cloth('terry_cloth', CAST[who]['robe'], .22, .8, grey=.85); o = mesh('towel', S.make(tw, (-.22, -.22, -.12), (.22, .26, .34), .006), m, h); fuzz(o, m, 10000 if who[5:].isdigit() else 24000, .0050, .00060); return [o]
        g = random.Random(who); scalpcap('toby', c, h, K.wool(CAST[who]['haircol'], 1.5)); st = []
        for i in range(120): az = g.uniform(-180, 180); f = abs(az); e = (34 if f < 60 else -4 if f < 110 else -30) + g.uniform(-6, 6); st.append([scalp(c, az + 8 * u, 84 + (e - 84) * u, .010 + .008 * math.sin(u * 3)) for u in (0, .25, .5, .75, 1)])
        return [locks('hair', st, .0105, K.wool(CAST[who]['haircol'], 1.9), h, .3)]
    scalpcap(who, c, h, K.wool(CAST[who]['haircol'], 1.7))
    g = random.Random(who); st = []
    if who == 'dee':
        for el in range(-26, 91, 8):
            n = max(1, int(34 * math.cos(math.radians(el))))
            for i in range(n):
                az = i * 360 / n + g.uniform(-6, 6); f = abs((az + 180) % 360 - 180)
                if f < 74 and el < 33 - f * .30 or f < 98 and el < 6: continue
                p = scalp(c, az, el, -.006); o = (p - Vector((0, .02, c['skz'] - .02))).normalized(); st.append(corkscrew(p, o + Vector((0, .15, -.45 + g.uniform(-.2, .2))), g.uniform(.080, .115), .0135, g.uniform(2.4, 3.4), g.uniform(0, 6)))
        return [locks('hair', st, .0080, K.wool((.030, .016, .011), 2.4), h, .7)]
    if who == 'rosalind':
        for el in range(-25, 91, 10):
            n = max(1, int(28 * math.cos(math.radians(el))))
            for i in range(n):
                az = i * 360 / n + g.uniform(-5, 5); f = abs((az + 180) % 360 - 180)
                if f < 74 and el < 33 - f * .25 or f < 98 and el < 10: continue
                p = scalp(c, az, el, .002); o = (p - Vector((0, .02, c['skz']))).normalized(); st.append(corkscrew(p, o + Vector((g.uniform(-.3, .3), g.uniform(-.3, .3), g.uniform(-.2, .3))), g.uniform(.030, .050), .0150, 1.6, g.uniform(0, 6)))
        return [locks('hair', st, .0075, K.wool((.62, .58, .60), 1.4), h, .7)]
    if who == 'marcus':
        for az in range(-100, 101, 6):
            for lay in range(3):
                a0 = az + g.uniform(-3, 3); e0 = 47 - abs(az) * .30 - lay * 0 + g.uniform(-2, 2); pts = []
                for t in range(8): u = t / 7; q = scalp(c, a0 + (180 * (1 if a0 > 0 else -1) - a0) * u ** 1.5 * .75, e0 + math.sin(u * 2.4) * (52 - abs(az) * .3) - u * 62, -.004 + (.034 + lay * .013) * math.sin(min(u * 3.6, 1.9) if u < .53 else 1.9 - (u - .53) * 1.2)); pts.append(q)
                st.append(pts)
        for i in range(44):
            az = 180 + (i - 21.5) * 5.6; p = scalp(c, az, 8 + g.uniform(-10, 14), .012); st.append([p, p + Vector((math.sin(math.radians(az)) * .015, .028, -.07)), p + Vector((math.sin(math.radians(az)) * .02, .035 + g.uniform(-.01, .01), -.15)), p + Vector((math.sin(math.radians(az)) * .035, .062, -.21 + g.uniform(-.02, .02)))])
        a = locks('hair', st, .0125, K.wool((.20, .085, .03), 1.8), h, .45); mo = []
        for s in (-1, 1):
            for i in range(11): x = .004 + i * .0062; mo.append([(s * x, -.176 + i * .0020, -.068 - i * .0006), (s * (x + .008), -.186 + i * .0024, -.080 - i * .0012), (s * (x + .017), -.176 + i * .003, -.096 - i * .0020)])
        return [a, locks('moustache', mo, .0068, K.wool((.16, .066, .024), 1.8), h, .4)]
    if who == 'toby':
        for i in range(150):
            az = g.uniform(-180, 180); f = abs(az); ln = g.uniform(.10, .15) * (1.0 if f < 70 else 1.25); e0 = g.uniform(62, 88); pts = []; end = (30 if f < 60 else -8 if f < 110 else -28) + g.uniform(-7, 7); sw = g.uniform(8, 34)
            for t in range(7): u = t / 6; pts.append(scalp(c, az + sw * u, e0 + (end - e0) * u, .010 + .024 * math.sin(u * 2.6) + g.uniform(0, .008)))
            st.append(pts)
        return [locks('hair', st, .0115, K.wool((.17, .075, .026), 2.0), h, .3)]
    for i in range(46):
        az = 62 + i * (236 / 45); p = scalp(c, az, 22, .004); q = scalp(c, az, -4 + g.uniform(-6, 5), .009); st.append([p, (p + q) / 2 + Vector((0, 0, .004)), q])
    return [locks('hair', st, .0085, K.wool((.045, .032, .02), 1.8), h, .35)]
def rot_from(d, palm):
    """Hand frame: fingers (-Z) along d, palm (-Y) towards `palm`."""
    z = -Vector(d).normalized(); y = -Vector(palm); y = (y - z * y.dot(z)).normalized(); x = y.cross(z); return Matrix((x, y, z)).transposed()
class Puppet:
    def __init__(s, who, at=(0, 0, 0), turn=0, arms=None, mouths=('rest',), fine=1.0, legs=True):
        """arms: (left, right), each (elbow, wrist, hand pose, palm direction), in the puppet's own space. +X is their left."""
        s.who = who; d = CAST[who]; s.d = d; c = s.c = {**S.BASE, **d['head']}; s.root = empty(who, at); s.root.rotation_euler.z = math.radians(turn); T = d['tall']; s.sz = 1.07 * T; sw = d['shoulders']; b = d['belly']; dead = d.get('dead', 0); s.res = .0055 / fine
        s.body = empty(who + ' body', (0, 0, 0), s.root); s.neck = empty(who + ' neck', (0, .012, s.sz + .045), s.body); H = s.head = empty(who + ' head', (0, -.02, .165 + (c['necklen'] - .17) * .6), s.neck)
        skin = K.clay('skin' + who, dead=dead); s.mouths = {}
        for m in mouths:
            h = S.head(c, m, .0034 / fine); parts = [mesh('head', h['skin'], skin, H)]
            if h.get('teeth'): parts.append(mesh('teeth', h['teeth'], K.teeth((.60, .52, .30) if dead else (.80, .74, .60)), H))
            s.mouths[m] = parts
        s.mouth(mouths[0]); ec, r = Vector((c['ex'], c['ey'], c['ez'])), c['eye']; s.eyes = []; s.lidsets = {}; s.skinmat = skin
        for sx in (1, -1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=r); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(K.eyeball(d['iris'], dead, .46 if not dead else .36)); o.parent = H; o.location = (ec.x * sx, ec.y, ec.z); s.eyes.append(o)
        s.lid(*d['lids']); s.brows = []; bz, br, bt = d['brow']
        for sx in (1, -1):
            br_ = locks('brow', [[(sx * (x - c['ex']), -.004 * (1 - abs(u - .5)) + .010 * u * u, bt * (-1 if False else 1) * math.sin(u * 2.6) * .8) for u, x in ((i / 5, c['ex'] - .034 + .072 * i / 5) for i in range(6))]], br, K.wool(d['browcol'], 1.9), H, .5); y = front_y(lambda P: S.face(P, c), c['ex'], c['ez'] + .042 + bz * .6); br_.location = (sx * c['ex'], y - .002, c['ez'] + .042 + bz * .6); s.brows.append(br_)
        s.browrest = [tuple(o.location) for o in s.brows]; s.hair = hair(who, c, H); s.dress(); s.arms = []; arms = arms or (((sw + .10, .02, .84 * T), (sw + .07, -.06, .64 * T), 'relaxed', (-1, 0, 0)), ((-sw - .10, .02, .84 * T), (-sw - .07, -.06, .64 * T), 'relaxed', (1, 0, 0)))
        s.armspec = {}; [s.arm(i, *a) for i, a in enumerate(arms)]
        if legs: s.legs()
    # --- acting
    def mouth(s, m):
        for k, ps in s.mouths.items():
            for p in ps: p.hide_render = p.hide_viewport = k != m
    def lid(s, up, low, slant=0):
        key = (round(up), round(low), round(slant))
        if key not in s.lidsets:
            v, f, _ = S.lids(s.c, *key); col = np.tile(S.V(*(np.array(s.c['skin']) * .62 + np.array(s.c['under']) * .38)), (len(v), 1)); s.lidsets[key] = []
            for sx in (1, -1): w = v * S.V(sx, 1, 1); s.lidsets[key].append(mesh('lid', (w.astype(np.float32), f if sx > 0 else f[:, ::-1].copy(), col), s.skinmat, s.head, (sx * s.c['ex'], s.c['ey'], s.c['ez'])))
        for k, ps in s.lidsets.items():
            for p in ps: p.hide_render = p.hide_viewport = k != key
    def look(s, yaw=0, pitch=0, cross=0):
        for o, sx in zip(s.eyes, (1, -1)): o.rotation_euler = (math.radians(-pitch), 0, math.radians(yaw + cross * sx))
    def brow(s, up=0, tilt=0, one=0):
        """up in mm; tilt > 0 worried, < 0 angry; one lifts only their left."""
        for o, r, sx in zip(s.brows, s.browrest, (1, -1)): o.location = (r[0], r[1], r[2] + (up + (one if sx > 0 else 0)) / 1000); o.rotation_euler.y = math.radians(tilt * sx)
    def nod(s, pitch=0, yaw=0, roll=0): s.neck.rotation_euler = (math.radians(-pitch), math.radians(roll), math.radians(yaw))
    def show(s, on): 
        for o in s.root.children_recursive: o.hide_render = not on
    # --- clothes
    def part(s, name, fn, mat, lo, hi, res=None, parent=None, furry=None):
        m = S.make(fn, lo, hi, res or s.res)
        if not m: return None
        o = mesh(name, m, mat, parent or s.body)
        if furry: fuzz(o, *furry)
        return o
    def ball(s, at, r, mat, scale=(1, 1, 1), parent=None): bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=r, location=at); o = bpy.context.object; o.scale = scale; bpy.ops.object.shade_smooth(); o.data.materials.append(mat); o.parent = parent or s.body; return o
    def stitches(s, fn, pts, mat, gap=.017, r=.0016, off=.008):
        """Running stitch along a line on the front."""
        st = []; 
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            L = math.hypot(bx - ax, bz - az); n = max(1, int(L / gap))
            for i in range(n): u, w = (i + .2) / n, (i + .75) / n; st.append([(ax + (bx - ax) * q, front_y(fn, ax + (bx - ax) * q, az + (bz - az) * q) - off - (.0025 if q not in (u, w) else 0), az + (bz - az) * q) for q in (u, (u + w) / 2, w)])
        locks('stitch', st, r, mat, s.body, 1)
    def dress(s):
        d, T, sw, b = s.d, s.d['tall'], s.d['shoulders'], s.d['belly']; z = lambda q: q * T; w = sw / .155; dead = d.get('dead', 0)
        def torso(P):
            t = S.ell(P, (0, .005, z(.96)), (.158 * w, .112 + b * .5, .165)); t = S.smin(t, S.cap(P, (-sw * .82, .01, z(1.045)), (sw * .82, .01, z(1.045)), .062), .05); t = S.smin(t, S.ell(P, (0, -.012 - b * .6, z(.77)), (.142 * w + b * .5, .112 + b, .15)), .06)
            t = S.smin(t, S.ell(P, (0, .0, z(.64)), (.158 * w + b * .4, .125 + b * .8, .10)), .05); return S.smax(t, z(.60) - P[..., 2], .012) + S.lumps(P, .0035, 26, 7) + S.folds(P, w, z, hash_(s.who), .8 if s.who == 'rosalind' else 1.)
        s.torso = torso; lo, hi = (-.32, -.32, z(.58)), (.32, .30, z(1.16)); nb = s.sz + .02; collar = lambda r, h, k=.007: (lambda P: S.smax(np.abs(np.hypot(P[..., 0], P[..., 1] - .012) - r - (P[..., 2] - nb) * .1) - k, np.abs(P[..., 2] - nb - h * .3) - h, .006)); fy = lambda x, q: front_y(torso, x, q); nk = s.c['neck']
        if d.get('towel') is not None:
            coat = s.who == 'halloran'; extra = s.who[5:].isdigit(); g_ = random.Random(hash_(s.who)); ph = [g_.uniform(0, 6.3) for _ in range(3)]
            m = K.cloth('terry_cloth', d['robe'], .24, .8, grey=.85, stain=((.05, .10, z(.92)), .10) if hash_(s.who) % 2 else ((-.08, -.12, z(.9)), .09)) if not coat else K.cloth('brown_leather', d['robe'], .5, .35, .28, 0, .6, stain=((-.32, -.22, 1.22), .15)); s.sleeve = m; s.trouser = K.clay('skin' + s.who, s.c['skin'], dead=dead) if not coat else K.cloth('poly_wool_herringbone', (.16, .17, .21), .26); trim = K.cloth('terry_cloth', tuple(.55 * q + .45 for q in d['robe']), .20, .8, grey=.85) if not coat else m; s.cuff = trim; hem = lambda P: np.clip((z(.72) - P[..., 2]) / .30, 0, 1)
            def robe(P):
                a = np.arctan2(P[..., 0], -P[..., 1]); k = hem(P); t = a * 4.5 + .9 * np.sin(a * 2 + ph[0]) + 1.6 * P[..., 2] + ph[1]; body = S.smin(torso(P), S.smax(S.cap(P, (0, 0, z(.70)), (0, .0, z(.22)), .150 * w + b * .3, .205 * w), z(.26) + .010 * np.sin(a * 3 + ph[2]) - P[..., 2], .012), .05); edge = P[..., 0] - .015 - .055 * k
                return body + (.006 + .015 * k) * S.crease(t, 2) * np.clip(k * 5, 0, 1) - .0065 / (1 + np.exp(np.clip(-edge / .0022, -40, 40))) * (P[..., 1] < 0) * np.clip(k * 8, 0, 1) # one side wraps over the other
            ry = lambda x, q: front_y(robe, x, q); s.part('robe', robe, m, (-.36, -.34, z(.2)), (.36, .34, z(1.16)), .0062, furry=(m, 42000 if extra else 80000, .0052, .00060 if extra else .00045) if not coat else None)
            s.part('chest', applique(torso, [(-.062, z(1.13)), (.062, z(1.13)), (.004, z(.90)), (-.004, z(.90))], .0015), s.trouser if not coat else K.cloth('rough_linen', (.90, .86, .76), .3, .5, grey=.5), lo, hi, .0045)
            def shawl(P, sx): # a thick roll from the back of the neck down to the knot
                pts = [(0, .088, nb + .006), (sx * .066, .060, nb + .010), (sx * .092, -.010, nb + .002), (sx * .088, fy(.088, z(1.055)) + .006, z(1.055)), (sx * .060, fy(.060, z(.97)), z(.97)), (sx * .030, fy(.030, z(.87)), z(.87)), (sx * .006, fy(.006, z(.77)), z(.77))]; c_ = S.chain(P, pts, (.030, .031, .031, .036, .036, .031, .022), .02); return S.smax(c_, np.where(P[..., 1] < -.02, np.abs(torso(P) - .009) - .0125, -9), .008)
            [s.part('shawl', lambda P, sx=sx: shawl(P, sx) + S.lumps(P, .0022, 40, 3 + sx) + (.0022 if sx < 0 else 0), trim, (-.17, -.30, z(.74)), (.17, .15, nb + .07), .0046, furry=(trim, 12000, .0040) if not coat and not extra else None) for sx in (1, -1)]
            zb = z(.735); band = S.lumps; s.part('belt', lambda P: S.smax(np.abs(robe(P) - .007) - .0085, np.abs(P[..., 2] - zb - .004 * np.sin(np.arctan2(P[..., 0], -P[..., 1]) * 3)) - .017, .006), trim, (-.36, -.34, zb - .05), (.36, .34, zb + .05), .0052)
            kx = .022; ky = ry(kx, zb) - .020
            if not coat:
                s.part('knot', lambda P: S.smin(S.ell(P, (kx, ky, zb), (.027, .017, .021)), S.ell(P, (kx - .035, ky + .003, zb + .004), (.034, .012, .017)), .006) + .0020 * np.sin(P[..., 0] * 210 + P[..., 2] * 90), trim, (kx - .10, ky - .05, zb - .05), (kx + .06, ky + .05, zb + .05), .0038)
                for tx, tl in ((.018, .19), (-.022, .15)): s.part('tail', lambda P, tx=tx, tl=tl: S.smax(np.minimum(*[S.cap(P, *q, .021) for q in (((kx, ky + .002, zb - .01), (kx + tx * .7, ry(kx + tx * .7, zb - tl * .5) - .014, zb - tl * .5)), ((kx + tx * .7, ry(kx + tx * .7, zb - tl * .5) - .014, zb - tl * .5), (kx + tx, ry(kx + tx, zb - tl) - .012, zb - tl)))]), np.maximum(np.abs(robe(P) - .014) - .0065, zb - tl - P[..., 2]), .004), trim, (kx - .10, -.36, zb - tl - .03), (kx + .10, .0, zb + .02), .0042)
                t = bpy.data.curves.new('mono', 'FONT'); t.body = 'B'; t.size = .046; t.align_x = t.align_y = 'CENTER'; t.extrude = .0012; t.bevel_depth = .0012; t.materials.append(K.wool((.62, .40, .10), 1.5)); q = bpy.data.objects.new('mono', t); link(q); q.parent = s.body; mx = .108 * min(w, 1.12); q.location = (mx, fy(mx, z(.955)) - .0075, z(.955)); q.rotation_euler = (math.radians(90), 0, math.radians(24))
            else:
                bk = K.brass(.35); [s.part('buckle', lambda P: S.smax(np.abs(np.maximum(np.abs(P[..., 0]) / .030, np.abs(P[..., 2] - zb) / .026) - 1) * .026 - .0045, np.abs(P[..., 1] - ky - .006) - .006, .003), bk, (-.05, ky - .03, zb - .05), (.05, ky + .04, zb + .05), .003)]; [s.ball((x, fy(x, z(q)) - .006, z(q)), .0125, K.paint((.05, .035, .02), .25, .8), (1, .5, 1)) for x in (-.095, .095) for q in (.93, .85)]
        if s.who in ('dee', 'dennis'):
            red = (.42, .028, .030) if s.who == 'dee' else (.40, .022, .024); m = K.cloth('velour_velvet', red, .30, .5, .75, .5, .55, stain=((.05, -.12, z(1.06)), .085) if s.who == 'dennis' else None); s.sleeve = m; s.part('jacket', torso, m, lo, hi, furry=(m, 60000, .0032)); s.gold = K.brass(.45); s.trouser = K.cloth('poly_wool_herringbone', (.05, .045, .06), .3)
        if s.who == 'dee':
            white = K.cloth('rough_linen', (.95, .90, .80), .3, .5, grey=.5); s.cuff = white; s.part('shirt', applique(torso, [(-.058, z(1.12)), (.058, z(1.12)), (.004, z(.88)), (-.004, z(.88))], .002), white, lo, hi, .004); blk = K.cloth('velour_velvet', (.035, .02, .03), .3, .5, .8, .4, .5)
            s.part('lapel', applique(torso, [(.050, z(1.13)), (.098, z(1.07)), (.080, z(1.03)), (.096, z(1.015)), (.006, z(.86)), (.002, z(.89))], .008, .005, True), blk, lo, hi, .004); s.part('collar', collar(nk + .018, .030), white, (-.13, -.13, nb - .06), (.13, .14, nb + .07), .004)
            for q in (.835, .765): s.ball((.0, fy(0, z(q)) - .006, z(q)), .013, s.gold, (1, .5, 1))
            s.badge(.098, z(.965), 'DEE'); [s.ball((sx * (s.c['skull'][0] + .024), .0, -.052), .015, s.gold, parent=s.head) for sx in (1, -1)]
            bow = K.cloth('velour_velvet', (.35, .22, .05), .3, .5, .7, .4, .5); s.part('bow', lambda P: S.smin(np.minimum(S.ell(P, (.030, fy(0, z(1.08)) - .024, z(1.085)), (.030, .012, .019)), S.ell(P, (-.030, fy(0, z(1.08)) - .024, z(1.085)), (.030, .012, .019))), S.ell(P, (0, fy(0, z(1.08)) - .028, z(1.085)), (.011, .011, .012)), .004), bow, (-.08, -.25, z(1.05)), (.08, -.02, z(1.12)), .003)
        if s.who == 'dennis':
            s.cuff = s.gold; s.part('collar', collar(nk + .016, .032), s.sleeve, (-.13, -.13, nb - .06), (.13, .14, nb + .08), .004); locks('piping', [[((nk + .026) * math.cos(a / 24 * 6.283), .012 + (nk + .026) * math.sin(a / 24 * 6.283), nb + q) for a in range(25)] for q in (.038, -.012)], .0045, s.gold, s.body, 1)
            for sx in (1, -1):
                for i, q in enumerate((1.03, .97, .91, .85, .79)): x = sx * (.088 - i * .009); s.ball((x, fy(x, z(q)) - .006, z(q)), .0135, s.gold, (1, .6, 1))
            locks('frogs', [[(-.088 + i * .009 + (.176 - i * .018) * u, fy(-.088 + i * .009 + (.176 - i * .018) * u, z(q)) - .006, z(q) - .008 * math.sin(u * 3.14)) for u in (0, .2, .4, .6, .8, 1)] for i, q in enumerate((1.03, .97, .91, .85, .79))], .0042, s.gold, s.body, 1); s.badge(.118, z(.945), 'DENNIS', 7)
            for sx in (1, -1): s.part('epaulette', lambda P, sx=sx: S.ell(P, (sx * (sw - .008), .012, z(1.107)), (.050, .046, .0125)) + S.lumps(P, .001, 40), s.gold, (sx * (sw + .012) - .08, -.07, z(1.06)), (sx * (sw + .012) + .08, .08, z(1.14)), .004)
            s.hat(); wx = K.wax((.13, .003, .004)); fc = lambda x, q: front_y(lambda P: S.face(P, s.c), x, q)
            locks('drip', [[(x, fc(x, q0) - .001, q0), (x + .002, fc(x, (q0 + q1) / 2) - .002, (q0 + q1) / 2), (x + g_, fc(x, q1) - .003, q1)] for x, q0, q1, g_ in ((.030, -.118, -.172, .003), (.018, -.120, -.150, -.002), (-.036, -.116, -.146, .0), (.040, -.112, -.140, .002))], .0052, wx, s.head, 1.25)
            nk_ = lambda P: S.cap(P, (0, .03, -.08), (0, .045, -.27), s.c['neck']) ; s.part('wound', lambda P: S.smax(np.abs(nk_(P)) - .006, S.ell(P, (.034, -.012, -.205), (.030, .05, .024)) + S.lumps(P, .006, 90, 2), .004), wx, (-.02, -.08, -.26), (.10, .08, -.15), .0028, s.head); locks('stitch', [[(.012 + i * .012, -.016 + i * .004 + .000, -.186), (.012 + i * .012, -.026 + i * .006, -.205), (.014 + i * .012, -.012 + i * .004, -.226)] for i in range(4)], .0026, K.wool((.65, .58, .40)), s.head, 1)
        if s.who == 'marcus':
            m = K.cloth('velour_velvet', (.16, .34, .50), .34, .5, .6, .5, .55); s.sleeve = m; s.part('jacket', torso, m, lo, hi, furry=(m, 60000, .0036)); white = K.cloth('rough_linen', (.95, .88, .80), .28, .5, grey=.5); s.cuff = white; s.trouser = K.cloth('velour_velvet', (.10, .20, .30), .34, .5, .7, .4, .55); navy = K.cloth('velour_velvet', (.03, .05, .11), .3, .5, .35, .5, .5)
            s.part('shirt', applique(torso, [(-.075, z(1.13)), (.075, z(1.13)), (.045, z(.80)), (-.045, z(.80))], .002), white, lo, hi, .0045); s.part('lapel', applique(torso, [(.062, z(1.14)), (.125, z(1.07)), (.105, z(.98)), (.040, z(.78)), (.030, z(.82)), (.056, z(.97))], .009, .005, True), navy, lo, hi, .0045)
            for sx in (1, -1): locks('ruffle', [[(sx * (.014 + .015 * math.sin(i * 1.9) + k * .018), fy(.02, z(1.06 - i * .0105)) - .014 - .005 * math.cos(i * 1.9), z(1.06 - i * .0105)) for i in range(24)] for k in (0, 1)], .0075, white, s.body, 1)
            s.part('collar', collar(nk + .016, .028), white, (-.15, -.15, nb - .06), (.15, .16, nb + .07), .004); yb = fy(0, z(1.075)) - .026; s.part('bow', lambda P: S.smin(np.minimum(S.ell(P, (.044, yb, z(1.09)), (.044, .015, .029)), S.ell(P, (-.044, yb, z(1.09)), (.044, .015, .029))), S.ell(P, (0, yb - .006, z(1.09)), (.014, .014, .016)), .004), navy, (-.11, yb - .05, z(1.04)), (.11, yb + .05, z(1.14)), .0035)
        if s.who == 'rosalind':
            fur = K.wool((.36, .20, .09), 1.6); m = K.cloth('floral_jacquard', (.42, .22, .55), .35, .5, sheen=.4); s.sleeve = m; s.cuff = fur; s.trouser = K.cloth('velour_velvet', (.10, .05, .14), .3, .5, .7, .4, .5); s.part('dress', torso, m, lo, hi); st = lambda P: S.smin(S.cap(P, (-sw * 1.02, .015, z(1.055)), (sw * 1.02, .015, z(1.055)), .060), np.minimum(S.cap(P, (sw * .85, -.055, z(1.05)), (.055, -.125, z(.84)), .040, .030), S.cap(P, (-sw * .85, -.055, z(1.05)), (-.055, -.125, z(.84)), .040, .030)), .03) + S.lumps(P, .006, 40, 2)
            s.part('stole', lambda P: S.cut(st(P), S.ell(P, (0, -.02, z(1.13)), (.075, .085, .09)), .02), fur, lo, hi, furry=(fur, 60000, .024, .0007)); pr = K.paint((.85, .80, .74), .15, 1); n = 21
            for i in range(n): a = math.radians(200 + i * 140 / (n - 1)); x, zz = .078 * math.cos(a), z(1.07) + .075 * math.sin(a) + .01; s.ball((x, fy(x, zz) - .012, zz), .0085, pr)
            g = K.paint((.42, .02, .05), .2, 1); e = s.c
            for sx in (1, -1): bpy.ops.mesh.primitive_torus_add(major_radius=.047, minor_radius=.0060, major_segments=40, location=(sx * .055, e['ey'] - .058, e['ez'] - .004), rotation=(math.radians(84), 0, 0)); o = bpy.context.object; o.scale = (1.04, 1, 1); bpy.ops.object.shade_smooth(); o.data.materials.append(g); o.parent = s.head
            for sx in (1, -1): locks('arm', [[(sx * .103, e['ey'] - .056, e['ez'] + .008), (sx * .118, e['ey'] - .02, e['ez'] + .010), (sx * .126, .0, e['ez'] + .012)]], .0048, g, s.head, 1)
            locks('bridge', [[(-.006, e['ey'] - .062, e['ez'] + .006), (0, e['ey'] - .067, e['ez'] + .010), (.006, e['ey'] - .062, e['ez'] + .006)]], .0055, g, s.head, 1); [s.ball((sx * (s.c['skull'][0] + .018), -.004, -.050), .012, pr, parent=s.head) for sx in (1, -1)]
        if s.who == 'toby':
            m = K.cloth('terry_cloth', (.80, .78, .70), .32, .6, grey=.6, stain=((.06, -.13, z(.80)), .035)); s.sleeve = m; s.cuff = m; s.trouser = K.cloth('denim_fabric', (.35, .42, .6), .4); s.part('shirt', torso, m, lo, hi, furry=(m, 42000, .0036)); ap = K.cloth('rough_linen', (.16, .24, .22), .3, .6, grey=.5); s.part('apron', applique(torso, [(-.075, z(1.01)), (.075, z(1.01)), (.135, z(.84)), (.150, z(.60)), (-.150, z(.60)), (-.135, z(.84))], .007, .005), ap, lo, hi, .0045)
            s.stitches(torso, [(-.068, z(1.0)), (.068, z(1.0)), (.126, z(.84)), (.138, z(.62))], K.wool((.7, .6, .35)), off=.0135); locks('strap', [[(sx * .070, fy(.07, z(1.0)) - .008, z(1.0)), (sx * .085, fy(.085, z(1.06)) - .008, z(1.06)), (sx * .070, .0, z(1.115)), (sx * .05, .07, z(1.10))] for sx in (1, -1)], .0075, ap, s.body, 1); s.part('collar', collar(nk + .020, .016, .010), m, (-.13, -.13, nb - .06), (.13, .14, nb + .05), .004)
    def badge(s, x, z, text, tilt=0):
        y = front_y(s.torso, x, z) - .012; e = empty('badge', (x, y, z), s.body); e.rotation_euler = (math.radians(-6), math.radians(tilt), math.radians(18)); bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (.074, .006, .026); bpy.ops.object.transform_apply(location=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = .0028; b.segments = 3; o.data.materials.append(s.gold); o.parent = e
        t = bpy.data.curves.new('t', 'FONT'); t.body = text; t.size = .0185 if len(text) < 5 else .0150; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .0006; t.materials.append(K.paint((.03, .01, .01), .5, 0)); q = bpy.data.objects.new('t', t); link(q); q.parent = e; q.location = (0, -.0040, 0); q.rotation_euler = (math.radians(90), 0, 0)
    def hat(s):
        c = s.c; e = empty('hat', (0, .022, c['skz'] + c['skull'][2] * .50), s.head); e.rotation_euler = (math.radians(-9), math.radians(9), 0); s.hatpivot = e; r = c['skull'][0] + .020
        can = lambda P: S.smax(np.hypot(P[..., 0], P[..., 1] * .88) - r + P[..., 2] * .12, np.abs(P[..., 2] - .042) - .052, .014) + S.lumps(P, .0016, 30, 4); o = s.part('hat', can, s.sleeve, (-.19, -.21, -.03), (.19, .21, .12), .0045, e); fuzz(o, s.sleeve, 15000, .0042)
        locks('band', [[(r * 1.012 * math.cos(a / 28 * 6.283), r * 1.012 / .88 * math.sin(a / 28 * 6.283), q) for a in range(29)] for q in (.002, .016)], .0058, s.gold, e, 1); s.ball((0, 0, .098), .014, s.gold, parent=e); pts = []
        for a in range(-118, 119, 14): # the chin strap, laid round the jaw
            r_ = np.linspace(.02, .30, 600, dtype=np.float32); q = math.radians(a); y = -.030 - .035 * max(0, math.cos(q)) ** 2; x_, z_ = r_ * math.sin(q), -r_ * math.cos(q); dd = S.face(np.stack([x_, np.full_like(x_, y), z_], -1), {**c, 'necklen': .0, 'neck': .01, 'ear': .001}); i = np.where(dd < 0)[0][-1]; pts.append((float(x_[i]) * 1.0 + .004 * math.sin(q), y, float(z_[i]) - .004 * math.cos(q)))
        locks('strap', [pts], .0050, K.paint((.03, .015, .01), .4, .4), s.head, 1)
    def arm(s, i, elbow, wrist, pose='relaxed', palm=(0, 0, -1)):
        """Set (or re-set) an arm. Same spec twice costs nothing."""
        key = (i, tuple(elbow), tuple(wrist), pose, tuple(palm)); old = s.armspec.get(i)
        if not hasattr(s, 'armcache'): s.armcache = {}
        if old: [setattr(o, 'hide_render', True) for o in s.armcache[old]]
        s.armspec[i] = key
        if key in s.armcache: [setattr(o, 'hide_render', False) for o in s.armcache[key]]; return
        sx = 1 if i == 0 else -1; T = s.d['tall']; sh = (sx * (s.d['shoulders'] - .005), .012, s.sz - .032); W = 1.0 if s.who != 'marcus' else 1.22; E, H = Vector(elbow), Vector(wrist); dr = (H - E).normalized(); e2 = H - dr * .022; before = set(bpy.data.objects)
        pts = [sh, tuple(E), tuple(e2)]; rs = [.064 * W, .052 * W, .046 * W]; al = np.array(pts); lo, hi = tuple(al.min(0) - .10), tuple(al.max(0) + .10); fold = lambda P: S.chain(P, pts, rs, .03) + S.lumps(P, .0030, 34, 11 + i) + .0032 * np.sin(np.sqrt(((P - S.V(*E)) ** 2).sum(-1)) * 150) * np.exp(-((P - S.V(*E)) ** 2).sum(-1) / .0032)
        f = {'dee': (s.sleeve, 24000, .0034), 'dennis': (s.sleeve, 24000, .0032), 'marcus': (s.sleeve, 26000, .0036)}.get(s.who); s.part('sleeve', fold, s.sleeve, lo, hi, furry=f); s.part('cuff', lambda P: S.cap(P, tuple(e2 - dr * .010), tuple(e2 + dr * .012), .0475 * W) + S.lumps(P, .001, 50), s.cuff, tuple(np.array(e2) - .09), tuple(np.array(e2) + .09), .004)
        v, fc, _ = S.hand(pose, 1.0 * (1.12 if s.who == 'marcus' else .92 if s.who == 'rosalind' else 1.0)); v = v * S.V(sx, 1, 1); fc = fc if sx > 0 else fc[:, ::-1].copy(); mat = s.skinmat if s.who != 'dennis' else K.cloth('knitted_fleece', (.85, .82, .72), .22, .5, grey=.55, stain=((.0, -.02, -.085), .050) if i == 1 else None); col = np.tile(S.V(*s.c['skin']), (len(v), 1)); o = mesh('hand', (v.astype(np.float32), fc, col), mat, s.body, tuple(H + dr * .022)); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rot_from(dr, palm).to_quaternion()
        s.armcache[key] = [q for q in bpy.data.objects if q not in before]
    def legs(s):
        T, w = s.d['tall'], s.d['shoulders'] / .155; x = .072 * w
        for sx in (1, -1): s.part('leg', lambda P, sx=sx: S.chain(P, ((sx * x, .005, .64 * T), (sx * x * 1.12, -.008, .34 * T), (sx * x * 1.2, .006, .055)), (.082 * w, .066 * w, .060 * w), .03) + S.lumps(P, .004, 24, 9), s.trouser, (sx * x * 1.1 - .14, -.13, 0), (sx * x * 1.1 + .14, .14, .74 * T), .006); s.part('shoe', lambda P, sx=sx: S.smax(S.smin(S.ell(P, (sx * x * 1.3, -.055, .030), (.050, .098, .044)), S.ell(P, (sx * x * 1.22, .03, .04), (.044, .055, .046)), .02), .004 - P[..., 2], .004), K.paint((.030, .014, .010), .22, .8), (sx * x * 1.25 - .09, -.18, -.01), (sx * x * 1.25 + .09, .12, .12), .005)
