#!/usr/bin/env python3
"""Every picture in the game: blender -b --factory-startup -P render/scenes.py -- <name> [samples] [scale]
One function per shot. Shared rooms are functions too, so the same place always looks like the same place."""
import sys, math, random
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import *; from human import person, displace, mesh; from gore import *
S = {}
def shot(f): S[f.__name__.rstrip('_')] = f; return f
D = '/usr/share/fonts/truetype/'; SERIF, MONO, SANS = D + 'liberation/LiberationSerif-Bold.ttf', D + 'liberation/LiberationMono-Bold.ttf', D + 'liberation/LiberationSansNarrow-Bold.ttf'
BLUE, WARM, SICK = (.42, .62, 1), (1, .62, .30), (.78, 1, .86)
P_ = lambda col, r=.7: plain(col, r)
def plain(col, rough=.7, metal=0, frost=0, blood=()):
    k = ('plain', col, rough, metal, frost, tuple(blood))
    if k not in mats.C:
        m, nt, b = mats.new('plain'); n = mats.noise(nt, 14, 6).outputs['Fac']; c = mats.ramp(nt, n, (.3, tuple(x * .7 for x in col)), (.7, col)).outputs[0]
        b.inputs['Metallic'].default_value = metal; mats.finish(nt, b, c, rough, n, frost, blood, 0, .15, .003); mats.C[k] = m
    return mats.C[k]
def text(s, at, size, mat, rot=(90, 0, 0), font=SERIF, align='CENTER', depth=.0006, line=1.0):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = align; c.extrude = depth; c.space_line = line; c.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = [math.radians(a) for a in rot]; c.materials.append(mat); return o
def tubelight(at, w=1.2, power=10, turn=0, col=SICK):
    box(at, (w, .10, .05), plain((.5, .5, .48), .5), (0, 0, turn)); cyl((at[0], at[1], at[2] - .04), .018, w * .94, mats.glow(col, 26), (0, 90, turn), 20)
    l = light('AREA', (at[0], at[1], at[2] - .09), None, power, col, w * .8); return l
def snow(rough=.5, tex='snow_02', y=8, size=60): return plane((0, y, 0), (size, size), mats.surface(tex, 2.2, bump=.6), sub=90, rough=rough, scale=3)
def night(k=.05): world((.05, .09, .19), k * 6); light('SUN', (0, 0, 10), (-.6, .5, 0), .35, BLUE).data.angle = .02
def sea(y=30, z=-.6): m, nt, b = mats.new('sea'); b.inputs['Base Color'].default_value = (.004, .010, .016, 1); b.inputs['Roughness'].default_value = .12; mats.finish(nt, b, (.004, .01, .016), .12, mats.noise(nt, 1.4, 8, .65).outputs['Fac'], 0, (), 0, 1, .22); return plane((0, y, z), (160, 100), m)
def shed(at, size, mat='corrugated_iron_02', win=(), roof=True, turn=0, lit=1.0, tint=(.6, .62, .62)):
    """A station building: iron walls, snow on the roof, a few lit windows ((x, z, w, h) on its near face)."""
    x, y, z = at; w, d, h = size; box((x, y, z + h / 2), size, mats.surface(mat, 2, tint, frost=.05), (0, 0, turn), 0)
    if roof:
        for s in (-1, 1): box((x + s * w * .26, y, z + h + w * .09), (w * .57, d + .5, .16), mats.surface('snow_02', 2), (0, s * 20, turn), .05)
        me = bpy.data.meshes.new('gable'); me.from_pydata([(x - w / 2, y - d / 2, z + h), (x + w / 2, y - d / 2, z + h), (x, y - d / 2, z + h + w * .18)], [], [(0, 1, 2)]); g = bpy.data.objects.new('gable', me); bpy.context.scene.collection.objects.link(g); me.materials.append(mats.surface(mat, 2, tint))
    for wx, wz, ww, wh in win:
        box((x + wx, y - d / 2 - .01, z + wz), (ww, .04, wh), mats.glow((1, .72, .38), 2.2 * lit)); box((x + wx, y - d / 2 - .03, z + wz), (.05, .05, wh), plain((.05, .05, .05))); box((x + wx, y - d / 2 - .03, z + wz), (ww, .05, .05), plain((.05, .05, .05)))
        if lit: light('AREA', (x + wx, y - d / 2 - .1, z + wz), (x + wx, y - d / 2 - 3, z - 1), 26 * lit * ww * wh, (1, .7, .4), ww)
def hills():
    m = mats.surface('snow_field_aerial', 40, (.8, .85, 1))
    for x, y, r, h, s in ((-34, 80, 34, 22, 1), (18, 95, 42, 30, 2), (60, 85, 30, 18, 3)): o = cyl((x, y, h / 2 - 4), r, h, m, seg=96, r2=2); sb = o.modifiers.new('s', 'SUBSURF'); sb.subdivision_type = 'SIMPLE'; sb.levels = sb.render_levels = 3; displace(o, 9, 12)
def hull(at, turn=0, L=5.6, W=1.9, H=.85, mat=None, inside=None, torn=None, seed=1, tilt=0, M=None):
    """An open boat, bow toward +y. torn: (y centre, half length) ripped out of the side toward -x."""
    n, k = 46, 18; V = []; random.seed(seed)
    for i in range(n):
        u = i / (n - 1); w = W / 2 * min(1, (1 - u) ** .55 * 1.25) * (.80 + .2 * math.sin(math.pi * min(1, u * 1.3))); rise = .30 * u ** 3 + .06 * (1 - u) ** 3
        for j in range(k): a = -1 + 2 * j / (k - 1); s = abs(a); V.append((math.copysign(w * min(1, s ** .62 * 1.02), a), (u - .5) * L, H * (s ** 2.3) + rise * s + .1 * u ** 6))
    F = [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(n - 1) for j in range(k - 1)]; F.append(tuple(range(k)))
    if torn:
        def gone(f): c = np.mean([V[i] for i in f], 0); return c[0] < .25 and abs(c[1] - torn[0]) < torn[1] * (1 + .9 * noise.noise(Vector((c[0] * 5, c[1] * 5, c[2] * 6)))) and c[2] > .02
        F = [f for f in F if not gone(f)]
    import human; human.REST[0] = None; o = mesh('hull', np.array(V), F, mat or mats.surface('green_metal_rust', 1.6, (.55, .7, .75)), sub=1); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035
    M = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.radians(tilt), 4, 'Y'); o.matrix_world = M; t = lambda *p: M @ Vector(p); obs = [o]
    rim = [V[i * k] for i in range(n)], [V[i * k + k - 1] for i in range(n)]
    for side, r in enumerate(rim):
        r = [p for p in r if not (torn and side == 0 and abs(p[1] - torn[0]) < torn[1] * .9)]
        if len(r) == n: obs.append(tube([t(*p) for p in r[::3] + [r[-1]]], .035, mats.surface('weathered_planks', .7)))
    for y in (-.28, .06, .26):
        if torn and abs(y * L - torn[0]) < torn[1]: continue
        w = W * (.94 if y < .2 else .74); b = box((0, 0, 0), (w, .24, .035), mats.surface('weathered_planks', .8)); b.matrix_world = M @ Matrix.Translation((0, y * L, H * .72)); obs.append(b)
    if torn:
        for _ in range(34): p = t(-W * .5 + random.uniform(-1.3, .5), torn[0] + random.gauss(0, torn[1]), .03 + random.random() * .1); box(p, (random.uniform(.1, .7), random.uniform(.03, .10), .018), mats.surface('green_metal_rust', 1.1, (.55, .7, .75)) if random.random() < .6 else mats.surface('weathered_planks', .8), (random.uniform(-25, 25), random.uniform(-40, 20), random.uniform(0, 180)))
    return t
def halcyon(at, turn=0, lit=1):
    """Their own boat: a stubby workboat with a wheelhouse."""
    red = mats.surface('rusty_painted_metal', 2.4, (.95, .5, .42)); white = plain((.6, .6, .56), .5, frost=.06); t = hull(at, turn, 10.5, 3.3, 1.7, red); M = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z')
    def b(p, s, m): o = box((0, 0, 0), s, m); o.matrix_world = M @ Matrix.Translation(p); return o
    b((0, .4, 1.42), (2.9, 8.2, .06), mats.surface('worn_planks', 1.5)); b((0, -1.6, 2.4), (2.0, 2.4, 2.0), white); b((0, -1.6, 3.46), (2.3, 2.8, .12), mats.surface('snow_02', 2))
    g = mats.glow((1, .68, .34), 2.4 * lit)
    for x in (-.6, 0, .6): b((x, -.38, 2.8), (.48, .04, .55), g)
    for s in (-1, 1): b((s * 1.01, -1.6, 2.8), (.04, 1.6, .55), g)
    b((0, -2.6, 4.2), (.14, .14, 1.6), plain((.1, .1, .1))); b((0, 2.6, 2.3), (.12, .12, 2.0), plain((.12, .11, .1)))
    if lit: p = t(0, 1.2, 3.4); light('POINT', p, power=60 * lit, col=(1, .7, .4), size=.1)
    return t
def sack(at, turn=0, word='SALT', rot=(0, 0, 0)):
    M = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.radians(rot[0]), 4, 'X'); o = box((0, 0, 0), (.72, .44, .17), mats.cloth('sack', (.55, .50, .38)), bevel=.06); o.modifiers['b'].segments = 5; s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 4; displace(o, .16, .05); displace(o, .04, .01); o.matrix_world = M @ Matrix.Translation((0, 0, .085))
    if word: c = text(word, (0, 0, 0), .19, plain((.05, .07, .20), .9), (0, 0, 0), SANS); c.matrix_world = M @ Matrix.Translation((0, -.065, .196))
def body(at, who='DEAD1', turn=0, lie=(-90, 0, 0), seed=1, frost=.25, **k):
    k = {**dict(pale=.95, dead=True, face={'mouth-open': .7, 'eye-left-opened-up': .5, 'eye-right-opened-up': .4}, hidebrow=False), **k}; return person(who, at=at, turn=turn, lie=lie, seed=seed, frost=frost, **k)
def lodge(at, size=1.0, folk=5, seed=1, frost=0, glow=0, reach=None, mat=None, spread=1.0, faces=None):
    """The lodger: what is left of the station, worn all at once. Faces and arms out of one wet body."""
    was = set(bpy.data.objects.keys())
    random.seed(seed); at = Vector(at); m = mat or mats.lodger(frost); fl = mats.flesh('mass', wet=1 if not frost else .1, dark=.9, frost=frost)
    b = blob(at + Vector((0, 0, .55 * size)), .72 * size, m, (1.05 * spread, .85, .95), .55 * size, .55); displace(b, .13, .10 * size); displace(b, .035, .02)
    for i in range(6): a = i * 1.05 + random.random(); o = blob(at + Vector((math.cos(a) * .62 * size * spread, math.sin(a) * .5 * size, random.uniform(.1, 1.0) * size)), random.uniform(.2, .36) * size, fl if i % 3 == 0 else m, (1, 1, random.uniform(.8, 1.6)), .16 * size, .22)
    mouths = {}
    for i in range(folk):
        a = -90 + (i - (folk - 1) / 2) * (150 / max(1, folk - 1)) + random.uniform(-10, 10); r = random.uniform(.46, .62) * size; z = (random.uniform(.30, .95) if i % 2 else random.uniform(.7, 1.15)) * size - .46
        p = at + Vector((math.cos(math.radians(a)) * r * spread, math.sin(math.radians(a)) * r, z)); up = random.uniform
        q = person(['DEAD1', 'DEAD2', 'DEAD3', 'TAM', 'IDRIS'][i % 3], at=p, turn=a + 90 + up(-25, 25), lie=(up(-10, 45), up(-35, 35), 0), lower=False, dead=True, wear=(), gloves=False, only=('head', 'arms'), skinmat=m if i % 2 else None, pale=1 if frost else .5, frost=frost, wet=0 if frost else .9, hidebrow=True, nohair=True,
                   face={'mouth-open': up(.7, 1.5), 'eye-left-closure': up(-.4, .6), 'eye-right-closure': up(-.4, .4)}, seed=seed * 10 + i, blood=((tuple(p + Vector((0, 0, .5 * size))), .30), (tuple(p + Vector((0, 0, .75 * size))), .12)) if not frost else (),
                   pose={'upperarm01.L': (up(-110, -20), up(-20, 20), up(-30, 30)), 'upperarm01.R': (up(-120, -30), up(-20, 20), up(-30, 30)), 'lowerarm01.L': (up(-60, 0), 0, 0), 'lowerarm01.R': (up(-60, 0), 0, 0), 'head': (up(-25, 25), up(-30, 30), up(-20, 20))})
        mouths[i] = q['face']
    # faces, pressed up under the surface and looking out
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for i in range(faces if faces is not None else max(3, folk // 2)):
        n = faces if faces is not None else max(3, folk // 2); a = math.radians(-90 + ((i + .5) / n - .5) * 95 + random.uniform(-7, 7)); z = (random.uniform(.5, .8) if i % 2 else random.uniform(.9, 1.25)) * size; d = Vector((math.cos(a) * spread, math.sin(a), 0)).normalized(); c = at + Vector((0, 0, z))
        o = c + d * 1.1 * size * spread; hit = bpy.context.scene.ray_cast(dg, o, -d)
        for _ in range(12):  # past anything that is not the lodger itself (a wall, a boat)
            if not hit[0] or hit[4].name not in was: break
            hit = bpy.context.scene.ray_cast(dg, hit[1] - d * .004, -d)
        s = (hit[1] if hit[0] and (hit[1] - c).length < 1.2 * size * spread else c + d * .6 * size); fs = max(1.0, size * .95); q = s - d * .075 * fs - Vector((0, 0, .70 * fs))
        h = person(['DEAD1', 'DEAD2', 'DEAD3'][i % 3], at=q, turn=math.degrees(a) + 90, lie=(random.uniform(-9, 9), random.uniform(-13, 13), 0), lower=False, dead=True, wear=(), gloves=False, only=('head',), skinmat=mats.skin('worn%d_%d' % (seed, i), (.60, .38, .30), pale=.75 if frost else .38, wet=0 if frost else 1, frost=frost * .7, blood=() if frost else tuple((tuple(s + Vector((random.uniform(-.1, .1), random.uniform(-.1, .1), -.13)) * fs), random.uniform(.07, .13) * fs) for _ in range(2))), hidebrow=True, nohair=True, scale=fs, seed=seed + i,
               face={'mouth-open': random.uniform(.9, 2.2), 'mouth-retraction': random.uniform(0, .8), 'eye-left-opened-up': random.uniform(-.2, 1), 'eye-right-opened-up': random.uniform(-.2, 1), 'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1})
        mv = s + d * .05 * fs - h['face']
        for o in h['objs']: o.matrix_world = Matrix.Translation(mv) @ o.matrix_world
    for i in range(9): a = random.uniform(0, 6.28); e = at + Vector((math.cos(a) * random.uniform(1, 2.1) * size * spread, math.sin(a) * random.uniform(.8, 1.5) * size, .02)); threads(at + Vector((math.cos(a) * .4 * size, math.sin(a) * .4 * size, .4 * size)), e, m, 7, .06 * size, .010 * size, seed + i, .1)
    if reach:
        for i in range(3): threads(at + Vector((0, -.4 * size, .9 * size)), reach, fl if i else m, 6, .05, .014 * size, seed + 40 + i, .15)
    return mouths
def corridor_():
    """The spine of the station: blue boards, dead lamps, doors."""
    w = mats.surface('blue_painted_planks', 2, frost=.05); room(2.1, 16, 2.4, w, mats.surface('worn_planks', 2, wet=.3), mats.surface('painted_plaster_wall', 3, (.5, .52, .5)))
    for y in (2.4, 5.6, 9.4, 13): box((-1.04, y, 1.0), (.05, .9, 2.0), mats.surface('rusty_painted_metal', 2, (.6, .62, .6))); box((-1.0, y + .36, 1.0), (.08, .04, .14), plain((.3, .28, .22), .3, 1))
    for x, z in ((.92, 2.2), (.86, 2.05)): cyl((x, 8, z), .045, 16, plain((.25, .22, .2), .5, .6, .1), (90, 0, 0), 20)
    tubelight((0, 12.6, 2.36), 1.2, 9, 90); tubelight((0, 6.4, 2.36), 1.2, .5, 90)
def mess_(gore=True, chairs=True):
    """The mess hall: eleven places laid, and nobody got up."""
    room(6.4, 8, 2.7, mats.surface('blue_painted_planks', 2.2, (.8, .85, .8)), mats.surface('worn_planks', 2.2, wet=.2), mats.surface('painted_plaster_wall', 3, (.5, .5, .46)))
    prop('dining_table', (0, 3.2, 0), 90, 1.0); prop('dining_table', (0, 5.4, 0), 90, 1.0); random.seed(4)
    for i, y in enumerate((2.5, 3.3, 4.1, 4.9, 5.7, 6.4)):
        for s in (-1, 1):
            if not chairs and s > 0 and i < 4: continue
            if (i, s) in ((1, 1),): prop('painted_wooden_chair_01', (1.35, 2.6, .2), 40, rot=(90, 0, 0)); continue
            prop('painted_wooden_chair_01', (s * (.98 + random.uniform(0, .25)), y, 0), -90 * s + random.uniform(-25, 25))
            cyl((s * .42, y, .89), .125, .012, plain((.62, .6, .55), .25)); 
            if gore: blob((s * .42 + random.uniform(-.02, .02), y, .905), .05, mats.flesh('plate', dark=.7, wet=.6), (1.2, 1, .4), .03, .03)
            cyl((s * .24, y + .12, .93), .038, .09, plain((.55, .6, .6), .3), seg=24)
    prop('tea_set_01', (0, 3.0, .88), 80); prop('pot_enamel_01', (.0, 4.4, .88), 30, 1.3)
    if gore: bloodpool((.0, 3.6, .885), .34, 3); bloodpool((1.2, 3.0, .0), .7, 5); bloodpool((-1.7, 5.2, 0), .8, 6)
    tubelight((0, 3.6, 2.62), 1.4, 16, 90); tubelight((0, 6.6, 2.62), 1.4, 10, 90)
def bunk_():
    room(3.6, 4.4, 2.4, mats.surface('blue_painted_planks', 2), mats.surface('wood_floor_worn', 2), mats.surface('worn_planks', 2))
    prop('vintage_day_bed', (-1.1, 3.0, 0), 90); prop('old_bed_frame', (1.25, 3.2, 0), 0); 
    for i, (x, y) in enumerate(((-1.05, 2.9), (1.22, 3.1))): o = box((x, y, .56), (.78, 1.5, .10), mats.cloth('blk' + str(i), (.24, .25, .2), kind=''), bevel=.04); displace(o, .3, .05)
    prop('rubber_boots', (.75, 1.9, 0), 40); prop('wooden_crate_01', (0, 3.9, 0), 0)
def store_():
    """The cold store: tin walls, white with rime, meat on hooks."""
    w = mats.surface('metal_plate_02', 1.6, (.7, .78, .85), frost=.45); room(5, 9, 2.8, w, mats.surface('concrete_floor_worn_02', 2, (.6, .65, .7), frost=.42), w); random.seed(2)
    for x in (-1.5, -.5): box((x, 4.5, 2.62), (.06, 8.6, .10), plain((.3, .32, .34), .4, .8, .3))
    for i in range(9):
        x, y = (-1.55 if i % 2 else -.62) - random.uniform(0, .2), 2.0 + i * .75; cyl((x, y, 2.42), .012, .34, plain((.3, .3, .3), .4, 1), seg=12); o = blob((x, y, 1.5), .40, mats.flesh('beef', wet=0, dark=.42, frost=.62), (.42, .78, random.uniform(1.5, 1.95)), .30, .42, random.random() * 3); displace(o, .1, .05); 
    light('AREA', (1.2, 5, 2.7), (1, 4, 0), 13, (.55, .78, 1), 1.2)
def room_():
    """The doctor's room: a desk, a lamp, a map."""
    room(3.8, 4.2, 2.4, mats.surface('painted_plaster_wall', 2.4, (.62, .72, .66)), mats.surface('worn_tile_floor', 2), mats.surface('painted_plaster_wall', 3, (.5, .5, .48)))
    prop('painted_wooden_table', (0, 3.2, 0), 0, .8); prop('painted_wooden_chair_01', (.5, 2.3, 0), 160); prop('worn_metal_rack', (-1.45, 3.8, 0), 0); prop('medical_box', (-.62, 3.25, .77), 12); prop('modified_thermos', (.75, 3.4, .77), 10); prop('old_bed_frame', (1.45, 2.9, 0), 0); light('AREA', (0, 2.2, 2.3), (0, 3, 0), 7, SICK, .6)
def jetty_():
    night(); snow(.4); sea(-28); hills()
    prop('modular_wooden_pier', (4.6, 1, -6.6), 0, .9, only='section_01') if False else None
    for i in range(26): box((0, -1 + i * .30, .06), (2.4, .26, .06), mats.surface('weathered_planks', 1.6, (.8, .85, .95), frost=.22), (0, 0, random.uniform(-1, 1)))
    shed((-6.5, 17, 0), (9, 6, 3.6), win=((-2.4, 1.9, 1, .9), (1.8, 1.9, 1, .9))); shed((5.5, 21, 0), (12, 8, 5), 'worn_corrugated_iron', win=((-3, 2.6, 1.2, 1), (0, 2.6, 1.2, 1), (3, 2.6, 1.2, 1))); shed((-17, 25, 0), (8, 7, 4), win=((1, 2, 1, 1),)); cyl((12, 25, 7), .7, 14, mats.surface('rusty_metal_02', 3, frost=.1)); light('POINT', (.6, 13, 4.6), power=130, col=(1, .75, .45), size=.15); cyl((.6, 13.2, 2.3), .07, 4.6, plain((.1, .1, .1)))
def face_cam(a, dist=1.05, lens=50, dx=0, dz=0, f=3.2, side=.22): p = a['face']; camera((p.x + dx, p.y - dist, p.z + dz), (p.x + side, p.y, p.z - .06), lens, f, focus=p)
def armpt(d, bones):
    import human; z = human.zone(bones); i = np.argsort(-z)[:60]; return d['M'] @ Vector(d['P'][i].mean(0))
def handpt(d, side='L'): return armpt(d, ('wrist.' + side, 'metacarpal1.' + side, 'metacarpal2.' + side, 'metacarpal3.' + side))
def drop(x, y, z0=2.5):
    """Where a point falling at (x, y) from z0 lands."""
    bpy.context.view_layer.update(); h = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((x, y, z0)), Vector((0, 0, -1))); return h[1] if h[0] else Vector((x, y, 0))

# ---------- landfall ----------
@shot
def sea_():
    night(.06); sea(34, 0); hills(); snow(1.2, y=66, size=44); random.seed(1)
    for x, y, w in ((-12, 50, 9), (0, 54, 13), (14, 52, 8), (24, 56, 7)): shed((x, y, .5), (w, 7, 4), win=tuple((i * 2.4 - w / 3, 2, 1, 1) for i in range(int(w // 3))), lit=2)
    halcyon((-1.6, 9, -.55), 8, 1.4)
    for i in range(26): o = blob((random.uniform(-26, 26), random.uniform(16, 46), .02), random.uniform(.5, 2.4), mats.surface('snow_02', 2, (.8, .9, 1)), (1.4, 1, .12), .3, .8)
    camera((2.6, -3, 3.2), (-.4, 20, 1.6), 26, 8, focus=(0, 12, 1)); torch(60, angle=70); return {}
@shot
def jetty():
    jetty_(); random.seed(3); hull((3.4, 6.4, .1), 14, torn=(-.4, .8), tilt=-12); hull((-3.6, 6.8, .1), -10, tilt=6); prop('lifebuoy', (1.1, 4.0, .1), 20); prop('Barrel_02', (-1.6, 5.2, 0), 10); prop('barrel_03', (-2.0, 4.5, 0), 70); bloodpool((.3, 3.0, .10), .5, 8)
    camera((0, -1.2, 1.65), (0, 9, 1.35), 24, 6, focus=(0, 5, 1)); torch(260); return {}
@shot
def ladder():
    night(); m = mats.surface('weathered_planks', 1.1, (.7, .75, .85), frost=.16, blood=(((0, 1.86, .95), .22), ((.12, 1.86, .35), .3), ((-.2, 1.9, 1.5), .15)))
    plane((0, 2.3, .9), (6, 3), m, (90, 0, 0)); 
    for s in (-1, 1): box((s * .3, 1.9, .9), (.09, .07, 3), m)
    for i in range(8): box((0, 1.87, .05 + i * .3), (.6, .05, .06), m)
    for i in range(7): x = random.uniform(-.28, .28); z = random.randint(0, 6) * .3 + .02; cyl((x, 1.85, z - .07), .008, .14, mats.ice(), seg=10, r2=.001)
    blob((.1, 1.83, .98), .03, mats.flesh('scrap', frost=.3, wet=.3), (1.6, .6, .6)); snow(.1, y=1); camera((.35, .55, 1.15), (0, 1.9, .85), 32, 4); torch(26); return {}
@shot
def launches():
    night(); snow(.18, y=5); random.seed(5); t = hull((1.35, 3.1, .02), 6, torn=(-.3, 1.0), tilt=-14); hull((-1.55, 3.6, .02), -5, tilt=5)
    o = plane((-1.55, 3.4, .92), (1.75, 3.9), mats.cloth('canvas', (.36, .33, .24), frost=.2), (0, 5, -5), sub=40, rough=.12, scale=.6)
    e = t(-.2, -.35, .32); box(e, (.7, .5, .3), mats.surface('rust_coarse_01', .8), (8, 12, 20)); [tube([e + Vector((random.uniform(-.3, .3), random.uniform(-.2, .2), .1)), e + Vector((random.uniform(-.5, .5), -.4, .4)), e + Vector((random.uniform(-.9, .3), -.8, .02))], .014, plain((.1, .07, .05), .4)) for _ in range(6)]
    shed((0, 14, 0), (12, 6, 4), win=((3, 2, 1, 1),)); camera((.0, -.7, 1.75), (.1, 3.6, .45), 26, 5); torch(210); return {}
@shot
def tide():
    night(); plane((0, 2, 1.5), (5, 4), mats.surface('weathered_planks', 1.6, (.7, .75, .8), frost=.12), (90, 0, 0)); box((0, 1.95, 1.5), (1.25, .05, .95), plain((.035, .045, .04), .9)); fr = mats.surface('worn_planks', .8)
    for z in (1.0, 2.0): box((0, 1.92, z), (1.36, .07, .07), fr)
    for x in (-.66, .66): box((x, 1.92, 1.5), (.07, .07, 1.07), fr)
    ch = plain((.75, .75, .72), .95); text('SLIP. TIDES', (0, 1.92, 1.79), .13, ch, font=SANS); text('LOW     23:50\nHIGH    05:10\nLOW     11:25', (-.5, 1.92, 1.55), .15, ch, font=SANS, align='LEFT', line=1.15); [cyl((random.uniform(-.6, .6), 1.93, 1.0), .012, .2, mats.ice(), (180, 0, 0), 10, .001) for _ in range(9)]; camera((.25, .35, 1.6), (0, 1.95, 1.5), 32, 4); torch(26); return {}
@shot
def prints():
    night(.09); snow(.10, y=4); sm = mats.surface('snow_02', 1.2, (.42, .52, .72)); random.seed(2)
    for i in range(9):
        x, y = (-.16 if i % 2 else .16) + .05 * i, 1.35 + i * .55; h = drop(x, y).z + .006
        blob((x, y - .07, h), .055, sm, (.8, 1.1, .16), .006, .03); blob((x, y + .06, h), .06, sm, (.95, 1.0, .16), .006, .03)
        for j in range(5): blob((x + (j - 2) * .022 * (1 if i % 2 else 1), y + .145 - abs(j - 1.4) * .012, h), .0135, sm, (1, 1.2, .35), .001, .02)
    shed((-3, 13, 0), (7, 5, 3.4), win=((1, 1.8, 1, .9),)); camera((-.4, .35, .85), (.2, 2.4, 0), 28, 5, focus=(.1, 1.7, 0)); torch(60); return {}
@shot
def horn():
    night(); plane((0, 4, 0), (12, 9), mats.surface('snow_02', 2), sub=60, rough=.14, scale=1.2); br = plain((.62, .42, .13), .38, .35); cyl((0, 3, .5), .16, 1.0, plain((.12, .13, .14), .5, .5)); cyl((-.1, 2.72, 1.15), .07, .7, br, (78, 0, 14), r2=.07); cyl((-.26, 2.05, 1.27), .07, .8, br, (78, 0, 14), r2=.36); box((0, 3.15, .85), (.4, .5, .5), plain((.35, .06, .04), .4))
    tube([(.1, 3.2, .7), (.5, 3.4, .1), (1.2, 4.5, .1)], .03, plain((.03, .03, .03), .5)); hills(); cyl((1.9, 5.5, 1.3), .05, 2.6, plain((.1, .1, .1))); light('POINT', (1.8, 5.2, 2.6), power=40, col=(1, .3, .2)); camera((-1.5, .1, 1.5), (-.05, 2.7, 1.0), 28, 5); torch(60); return {}
@shot
def door():
    night(); snow(.2, y=3); w = mats.surface('corrugated_iron_02', 1.6, (.55, .58, .6), frost=.1); 
    for x, s in ((-2.05, 3.0), (2.05, 3.0)): plane((x, 4, 1.5), (s, 3.4), w, (90, 0, 0))
    plane((0, 4, 2.75), (1.1, 1.0), w, (90, 0, 0)); d = mats.surface('rusty_painted_metal', 1.6, (.75, .4, .3), blood=(((.75, 3.45, 1.1), .2),)); box((.72, 3.52, 1.1), (.95, .06, 2.2), d, (0, 0, -68)); bloodpool((-.1, 3.7, .06), .4, 3); room(1.9, 9, 2.4, mats.surface('blue_painted_planks', 2), mats.surface('worn_planks', 2), mats.surface('worn_planks', 2)); [setattr(o, 'location', o.location + Vector((0, 4.05, .02))) for o in bpy.context.scene.objects if o.name.startswith('Plane') and o.location.y == 4.5 or o.location.y == 9 and o.name.startswith('Plane')]
    tubelight((0, 10.5, 2.3), 1.2, 8, 90); light('POINT', (0, 3.7, 2.7), power=16, col=(1, .7, .4)); [cyl((x, 3.95, 2.18), .018, random.uniform(.1, .4), mats.ice(), (180, 0, 0), 10, .001) for x in np.linspace(-.5, .5, 9)]; camera((-.25, .3, 1.6), (.05, 4.4, 1.2), 26, 5); torch(120); return {}
# ---------- the mess hall ----------
@shot
def mess():
    mess_(); body((1.75, 5.6, 0), 'DEAD2', 200, seed=4, cut=None, blood=(((1.75, 5.6, .2), .35),)); q = person('DEAD3', at=(-1.15, 4.1, 0), turn=95, pose={'upperleg01.L': (-88, 0, 0), 'upperleg01.R': (-88, 0, 0), 'lowerleg01.L': (88, 0, 0), 'lowerleg01.R': (88, 0, 0), 'spine03': (38, 0, 0), 'spine01': (30, 0, 0), 'head': (25, 0, 20)}, pale=.95, dead=True, frost=.2, seed=6)
    camera((.0, .25, 1.62), (0, 4.4, .95), 22, 5, focus=(0, 3.4, .9)); torch(150); return {}
@shot
def cook():
    mess_(False); b = (((-2.6, 2.75, 1.0), .28), ((-2.65, 2.75, .6), .3)); cyl((-2.98, 2.8, 1.35), .05, 2.7, plain((.4, .3, .22), .35, .9, blood=b), seg=24); cyl((-2.98, 2.2, 1.35), .035, 2.7, plain((.4, .3, .22), .35, .9), seg=24)
    q = person('DEAD1', at=(-2.62, 2.78, 0), turn=-90, wear=('trousers', 'boots'), gloves=False, pale=.95, frost=.15, dead=True, seed=2, cut=opening((0, .16, 1.04), (.14, .14, .22)), blood=b + (((-2.5, 2.78, .5), .25),), pose={'upperarm01.L': (-70, 0, 12), 'upperarm01.R': (-70, 0, -12), 'lowerarm01.L': (-10, -50, 0), 'lowerarm01.R': (-10, 50, 0), 'upperleg01.L': (-50, 0, 0), 'upperleg01.R': (-50, 0, 0), 'lowerleg01.L': (105, 0, 0), 'lowerleg01.R': (105, 0, 0), 'head': (12, 25, 0)})
    M = q['M']; c = M @ Vector((0, .07, 1.02)); blob(c, .13, mats.flesh('in', dark=.4), (.6, 1, 1.7)); R = M.to_3x3(); cage(M @ Vector((0, .05, 1.05)), (0, 0, 1), R @ Vector((1, 0, 0)), R @ Vector((0, 1, 0)), mats.bone(), n=7, gap=.036, spread=.05, w=.12, d=.12); coils(M @ Vector((0, .19, .80)), (.06, .08, .12), mats.flesh('gut', dark=1.1), r=.014, n=2); threads(c, (-1.7, 2.3, .02), mats.lodger(), 6, .09, .007, sag=.15); bloodpool((-2.0, 2.7, 0), .62, 4)
    camera((-.95, 1.55, 1.35), (-2.55, 2.75, .92), 30, 4); torch(42); light('POINT', (-.6, 4, 2.2), power=14, col=SICK); return {}
@shot
def stove():
    mess_(False, False); r = mats.surface('rusty_metal_04', .9, (.5, .45, .42))
    for o in prop('barrel_stove', (2.0, 2.75, .05), 30, 1.25, rot=(78, 0, 24)):
        s = o.modifiers.new('sub', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 2; displace(o, .5, .34); displace(o, .16, .03)
    cyl((2.7, 1.9, .08), .07, 1.0, r, (90, 0, 60)); cyl((2.8, 3.0, 2.3), .07, .8, r, (20, 14, 0))
    for i in range(26): box((1.7 + random.gauss(0, .35), 2.35 + random.gauss(0, .3), .02 + random.random() * .03), (random.uniform(.04, .22), random.uniform(.03, .14), .012), r, (random.uniform(-30, 30), random.uniform(-30, 30), random.uniform(0, 180)))
    for i in range(60): blob((1.7 + random.gauss(0, .3), 2.2 + random.gauss(0, .25), .015), random.uniform(.012, .035), plain((.02, .02, .02), .9), n=.006, size=.02)
    g = mats.new('glass'); g[2].inputs['Transmission Weight'].default_value = 1; g[2].inputs['Roughness'].default_value = .03; g[2].inputs['Base Color'].default_value = (.85, .95, .9, 1)
    for z in (.95, 1.32, 1.69):
        box((2.95, 3.0, z), (.36, 1.7, .03), mats.surface('worn_planks', 1))
        for i in range(8): y = 2.3 + i * .2; cyl((2.95, y, z + .1), .062, .17, g[0], seg=28); cyl((2.95, y, z + .075), .052, .10, plain(random.choice([(.5, .12, .05), (.3, .35, .1), (.5, .4, .2), (.25, .08, .12)]), .4), seg=20); cyl((2.95, y, z + .19), .065, .02, plain((.4, .38, .33), .35, .9), seg=28)
    camera((.75, .75, 1.35), (2.25, 2.75, .72), 25, 4.5, focus=(2.1, 2.5, .6)); torch(60); return {}
def table_(blood=True):
    world((.05, .06, .07), .25); plane((0, 1.2, 0), (2.4, 1.6), mats.surface('worn_planks', 1.3, blood=(((0, 1.0, 0), .16), ((.35, 1.2, 0), .2), ((-.4, 1.0, 0), .14)) if blood else ())); plane((0, 2.4, .6), (6, 3), mats.surface('blue_painted_planks', 1.6), (90, 0, 0)); light('AREA', (-.8, 1.8, 1.6), (0, 1.1, 0), 5, SICK, .5)
@shot
def player():
    table_(); prop('cassette_player', (0, 1.1, 0), 24, 1.3, rot=(-68, 0, 0)); bloodpool((-.33, 1.02, .001), .17, 2); bloodpool((.36, 1.12, .001), .2, 6); bloodpool((.05, .82, .001), .13, 9); prop('long_life_food', (.55, 1.55, 0), -20); blob((.27, .93, .02), .03, mats.flesh('scrap'), (1.8, .8, .5), .02, .03); camera((.12, .5, .5), (0, 1.1, .06), 34, 4); torch(5); return {}
@shot
def lamps():
    mess_(False); random.seed(9)
    prop('vintage_oil_lamp', (-.32, 2.35, .88), 60, 1, only=None if False else 'lamp', rot=(0, 84, 0)); prop('vintage_oil_lamp', (.4, 2.7, .88), 10, 1, rot=(80, 0, 0)); prop('vintage_oil_lamp', (-1.2, 1.9, 0), 100, 1, rot=(0, 95, 0))
    g = mats.new('shard'); g[2].inputs['Transmission Weight'].default_value = .9; g[2].inputs['Roughness'].default_value = .03
    for i in range(90): x, y = random.gauss(0, .35), 2.4 + random.gauss(0, .3); box((x, y, .885 if abs(x) < .62 else .01), (random.uniform(.01, .05), random.uniform(.01, .03), .003), g[0], (random.uniform(-15, 15), random.uniform(-15, 15), random.uniform(0, 180)), 0)
    camera((.1, .7, 1.3), (0, 3.3, 1.55), 22, 5, focus=(0, 2.4, 1)); torch(38); return {}
@shot
def cellar():
    room(3.4, 6, 2.4, mats.surface('concrete_wall_006', 2.4, (.7, .72, .7)), mats.surface('damaged_concrete_floor', 2.4, wet=.2), mats.surface('worn_planks', 2)); random.seed(7); sl = mats.salt()
    o = blob((-.35, 2.7, 0), .62, sl, (1.25, 1, .24), .22, .3); displace(o, .06, .03); [blob((-.35 + random.gauss(0, .6), 2.7 + random.gauss(0, .5), .004), random.uniform(.006, .022), sl, n=.004, size=.01) for _ in range(90)]; sack((-.85, 3.0, .06), 24, rot=(12, 0, 0))
    s = mats.pool(.25); path = [(1.5, .6), (1.15, 1.4), (.95, 2.0), (.85, 2.7), (.72, 3.4), (.2, 3.85), (-.6, 4.0), (-1.3, 4.4), (-1.5, 5.4)]
    for k in range(3): setattr(tube([(x + random.uniform(-.09, .09), y, .03) for x, y in path], .10 - k * .03, mats.lodger() if k else plain((.30, .28, .20), .05)), 'scale', (1, 1, .16))
    for i in range(60): t = random.random() * 7.99; j = int(t); f = t - j; bloodpool((path[j][0] * (1 - f) + path[j + 1][0] * f + random.gauss(0, .06), path[j][1] * (1 - f) + path[j + 1][1] * f, .001), random.uniform(.03, .1), i)
    prop('wooden_barrels_01', (1.2, 5.2, 0), 0, .7) ; tubelight((0, 4, 2.3), 1.2, 7); camera((.35, .35, 1.6), (.05, 3.0, .1), 26, 5); torch(80); return {}
@shot
def tape():
    room_(); box((0, 1.15, .5), (.8, .6, .05), mats.surface('worn_planks', 1)); prop('portable_cassette_player', (0, 1.1, .525), 20, 1.2, rot=(-80, 0, 0)); box((.2, 1.02, .53), (.18, .11, .002), plain((.7, .67, .55), .9), (0, 0, -14)); text('PLAY ME', (.2, 1.0, .533), .034, plain((.05, .06, .15)), (0, 0, -14), SERIF); bloodpool((-.25, 1.1, .526), .07, 3); camera((.05, .62, .95), (.04, 1.1, .53), 32, 4); torch(5); light('POINT', (-1, 2, 1.6), power=6, col=WARM); return {}
@shot
def corridor():
    corridor_(); bloodpool((.2, 4.4, .002), .5, 3); [bloodpool((.1 + random.gauss(0, .12), 5 + i * .5, .002), .16, i) for i in range(8)]; prop('painted_wooden_chair_01', (.6, 6.4, .2), 70, rot=(92, 0, 0)); camera((0, .2, 1.62), (0, 8, 1.15), 24, 5, focus=(0, 5, 1)); torch(150); return {}
@shot
def bunk():
    bunk_(); prop('barrel_stove', (.05, 3.3, 0), 0, .8); cyl((.05, 3.4, 1.55), .06, 1.8, plain((.08, .08, .08), .5, .6)); prop('wooden_crate_02', (-.35, 2.1, 0), 80, .8); o = blob((1.0, 2.3, .62), .2, mats.cloth('wool', (.30, .10, .06)), (1.6, 1.1, .5), .05, .2); light('POINT', (-1.3, 1.4, 2.0), power=7, col=BLUE); camera((0, .3, 1.55), (0, 3.2, .75), 25, 5); torch(75); return {}
@shot
def bunkfire():
    bunk_(); prop('barrel_stove', (.05, 3.3, 0), 0, .8); cyl((.05, 3.4, 1.55), .06, 1.8, plain((.08, .08, .08), .5, .6)); f = mats.glow((1, .32, .05), 14); [blob((.05 + random.uniform(-.13, .13), 3.02, .3 + random.uniform(0, .12)), .05, f, (1, .5, 1.6), .05, .05) for _ in range(6)]; light('POINT', (.05, 2.75, .5), power=55, col=(1, .42, .12), size=.12)
    c = mats.surface('blue_painted_planks', 2); plane((-.75, 4.395, 1.3), (1.0, 1.9), plain((.004, .004, .004)), (90, 0, 0)); random.seed(2); [box((-1.17 + i * .165, 4.28 - .13 * math.sin((i + .5) / 6 * math.pi), 1.3), (.15, .02, 2.0), c, (random.uniform(-7, 7), random.uniform(-3, 3), (2.5 - i) * -7)) for i in range(6)]; [tube([(-.72 + k * .03, 4.36, 1.36), (-.72 + k * .034, 4.10, 1.38 - k * .01), (-.72 + k * .036, 4.08, 1.27 - k * .01)], .0125, mats.lodger()) for k in range(4)]; camera((.2, .3, 1.35), (-.05, 3.3, .85), 25, 5); torch(28); return {}
@shot
def burst():
    bunk_(); random.seed(8); m = lodge((-.1, 3.55, .1), 1.2, 9, 3, reach=(.0, 2.4, .5), spread=1.1); w = mats.surface('blue_painted_planks', 1.2)
    for i in range(60): box(((random.choice((-1, 1)) * random.uniform(.8, 1.7)) if i % 3 == 0 else random.gauss(0, .8), 3.0 + random.gauss(0, .7), random.uniform(.3, 2.2) if i % 3 == 0 else .04), (random.uniform(.05, .13), random.uniform(.3, 1.0), .02), w, [random.uniform(-70, 70) for _ in range(3)])
    s = cyl((.0, 2.45, .5), .22, .55, mats.surface('rusty_metal_04', .8, (.5, .4, .35)), (60, 30, 0), 48); sm = s.matrix_basis; bpy.context.view_layer.update(); [cyl(s.matrix_world @ Vector((0, 0, k * .28)), .15, .02, mats.glow((1, .30, .05), 11), (60, 30, 0), 32) for k in (-1, 1)]; light('POINT', (0, 2.35, .6), power=50, col=(1, .38, .1), size=.1); [blob((random.gauss(0, .3), 2.2 + random.gauss(0, .2), .03), .025, mats.glow((1, .25, .03), 9), n=.01) for _ in range(22)]; bloodpool((.4, 2.2, .003), .5, 2)
    camera((.15, .3, .75), (0, 3.4, 1.05), 23, 4, focus=(0, 3.1, 1)); torch(46); return {}
@shot
def remains():
    room(5, 6, 2.4, mats.surface('blue_painted_planks', 2), mats.surface('worn_planks', 2), mats.surface('worn_planks', 2)); q = person('DEAD2', at=(.1, 2.5, 0), turn=62, lie=(-90, 0, 0), wear=('trousers', 'boots'), gloves=False, only=('legs',), dead=True, seed=3, blood=(((.0, 2.4, .1), .3),), pose={'upperleg01.L': (-20, 0, 14), 'lowerleg01.L': (45, 0, 0)})
    M = q['M']; h = M @ Vector((0, .10, .12)); f = mats.flesh('stump', dark=.75); blob(h, .15, f, (1.05, .7, .75), .07, .05, math.radians(62)); blob(M @ Vector((0, .2, .08)), .035, mats.bone(), (1, 1.3, 1), .01, .02); coils(M @ Vector((0, .36, .02)), (.16, .2, .05), mats.flesh('gut', dark=1.25), n=3, r=.017); coils(M @ Vector((-.2, .6, .01)), (.14, .16, .02), mats.flesh('gut', dark=1.25), n=1, r=.015, seed=6); threads(h, M @ Vector((.2, 1.3, .02)), mats.lodger(), 16, .09, .004); blob(M @ Vector((.18, .42, .04)), .06, mats.flesh('liver', dark=.55), (1.5, 1, .5), .02)
    bloodpool(M @ Vector((0, .5, 0)), .75, 5); o = plane(M @ Vector((-.55, .55, .05)), (.55, .6), mats.cloth('coat', (.42, .03, .02), blood=((tuple(M @ Vector((-.4, .5, .05))), .25),)), sub=60, rough=.3, scale=.16); prop('modified_thermos', M @ Vector((.55, .2, .05)), 20, rot=(90, 0, 0)); camera((-.15, .75, 1.25), (-.12, 2.35, .08), 28, 4); torch(46); return {}
@shot
def window():
    night(.07); snow(.4, y=20); sea(-20); w = mats.surface('blue_painted_planks', 1.6); [plane((x, .95, 1.5), (3, 3), w, (90, 0, 0)) for x in (-2.35, 2.35)]; plane((0, .95, .45), (1.8, 1.3), w, (90, 0, 0)); plane((0, .95, 2.75), (1.8, 1.0), w, (90, 0, 0)); fr = mats.surface('weathered_planks', .7)
    for x in (-.86, .86): box((x, .95, 1.68), (.07, .08, 1.2), fr)
    for z in (1.1, 2.26): box((0, .95, z), (1.8, .08, .07), fr)
    sea(40, .05); t = halcyon((.6, 15, .3), 75, .9); lodge((-.4, 13.6, 1.0), 2.1, 6, 6, reach=(1, 15, 2.6)); [blob((1.6 + random.gauss(0, .4), 13.2, 1.5 + random.random() * .7), .2, mats.glow((1, .3, .05), 12), (1, .6, 1.7), .1, .15) for _ in range(9)]; [box((random.gauss(0, 2.6), 12.5 + random.gauss(0, 1), .15), (random.uniform(.3, 1.6), .16, .05), mats.surface('weathered_planks', 1), [random.uniform(-40, 40) for _ in range(3)]) for _ in range(24)]; light('POINT', (1.4, 11.6, 2.4), power=420, col=(1, .4, .12), size=.2)
    camera((0, .0, 1.66), (.05, 6, 1.55), 27, 7, focus=(0, 9, 1.6)); torch(1.6); return {}
# ---------- the night shift ----------
@shot
def genhut():
    night(.06); snow(.3, y=9); hills(); shed((.3, 11.5, 0), (4.6, 4, 2.6), 'worn_corrugated_iron', roof=True, win=((1.3, 1.6, .6, .6),), lit=1.3); box((-.6, 9.45, 1.0), (.95, .06, 2.0), plain((.01, .01, .01))); light('AREA', (-.6, 9.3, 1.1), (-.7, 6, .2), 30, (1, .5, .2), .8); cyl((1.9, 10.4, 3.7), .09, 1.6, plain((.06, .05, .05))); tube([(2.5, 10, 2.4), (5, 9, 3.4), (10, 7, 3.6)], .02, plain((.02, .02, .02)))
    [blob((-.6 + random.gauss(0, .35), 8.8 + random.gauss(0, .5), .02), .12, plain((.03, .035, .04), .06), (1.6, 1, .1), .02) for _ in range(12)]; threads((-.6, 9.4, .4), (-1.7, 7.3, .05), mats.lodger(), 9, .12, .02); camera((.2, .2, 1.62), (.2, 9, 1.35), 30, 6); torch(300); return {}
@shot
def dark():
    corridor_(); [setattr(l.data, 'energy', .12) for l in bpy.context.scene.objects if l.type == 'LIGHT']; [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value', .03) for m in bpy.data.materials if m.name.startswith('glow')]
    q = person('DEAD3', at=(.35, 9.6, 0), turn=6, dead=True, pale=1, frost=.2, wear=('coat', 'trousers', 'boots'), gloves=False, seed=9, face={'mouth-open': 1.1}, pose={'head': (0, 0, 28)}); light('POINT', (0, 13.5, 1.9), power=5, col=BLUE); camera((0, .2, 1.6), (0, 8, 1.2), 28, 5, focus=(0, 5, 1)); torch(46, angle=60); return {}
def nest_():
    room(4.2, 6, 2.6, mats.surface('worn_corrugated_iron', 1.6, (.55, .5, .46)), mats.surface('concrete_floor_worn_02', 2, (.45, .42, .4), wet=.4), mats.surface('worn_corrugated_iron', 1.6, (.4, .4, .4))); prop('old_military_compressor', (.1, 4.0, 0), 100, 1.15); prop('metal_jerrycan', (1.6, 2.6, 0), 30); prop('Barrel_02', (-1.7, 4.8, 0), 0)
@shot
def nest():
    nest_(); random.seed(6); lodge((-.05, 4.3, .15), 1.15, 10, 12, spread=1.25); f = mats.flesh('mass', wet=1, dark=.9); [threads((random.uniform(-.8, .8), 4, random.uniform(.6, 1.6)), (random.uniform(-2, 2), 5.8, random.uniform(1, 2.5)), mats.lodger(), 6, .08, .014, i) for i in range(8)]; light('POINT', (.25, 3.15, .55), power=26, col=(1, .4, .12), size=.1); bloodpool((0, 2.8, .003), .9, 4); camera((.0, .2, 1.45), (0, 4, 1.0), 25, 5, focus=(0, 3.6, 1)); torch(46); return {}
def portrait(who, place, **k):
    look_ = {'IDRIS': dict(beanie=(.03, .05, .10), face={'eyebrows-left-down': .5, 'eyebrows-right-down': .5}), 'TAM': dict(hood=True, face={'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1, 'mouth-open': .12}), 'HALLORAN': dict(hood=True, face={'eyebrows-left-inner-up': .4, 'eyebrows-right-inner-up': .4, 'mouth-open': .06})}[who]
    if place == 'out': jetty_(); at = (-.28, 2.4, .09); light('AREA', (1.6, 1.6, 2.2), (-.2, 2.4, 1.6), 20, (1, .66, .36), .3); light('POINT', (-1.8, 3.4, 2.3), power=34, col=(.36, .55, 1), size=.2)
    else: corridor_(); at = (-.24, 2.4, 0); light('AREA', (.9, 1.5, 2.1), (-.2, 2.4, 1.6), 9, SICK, .3); light('POINT', (-.8, 3.5, 1.9), power=12, col=(.36, .55, 1), size=.1)
    a = person(who, at=at, turn=k.pop('turn', 14), frost=k.pop('frost', .10), seed=1, **{**look_, **k}); face_cam(a, 1.0, 44, .12, .0); torch(3.2, off=(.3, 0, .12)); return {who: a['mouth']}
for _w in ('IDRIS', 'TAM', 'HALLORAN'):
    for _p in ('out', 'in'): S[f'{_w}_{_p}'] = lambda w=_w, p=_p: portrait(w, p)
@shot
def taken():
    """One of them, once it stops pretending."""
    corridor_(); [setattr(l.data, 'energy', 1.2) for l in bpy.context.scene.objects if l.type == 'LIGHT']; a = person('DEAD2', at=(-.05, 2.0, 0), turn=6, hood=True, coat=(.10, .11, .12), gloves=False, dead=True, pale=.9, seed=5, frost=.25, blood=((( -.05, 1.8, 1.42), .13),), face={'mouth-open': 2.1, 'mouth-retraction': .8, 'eye-left-opened-up': 1.3, 'eye-right-opened-up': .9}, pose={'head': (-8, 0, 16), 'upperarm01.L': (-70, 0, 0), 'upperarm01.R': (-52, 0, -8), 'lowerarm01.L': (-30, 0, 0), 'lowerarm01.R': (-45, 0, 0)})
    mo = a['mouth']; random.seed(3)
    for i in range(5): threads(mo + Vector((0, .05, -.01)), mo + Vector((random.uniform(-.35, .35), -.38, random.uniform(-.5, .25))), mats.lodger(), 5, .02, .0045, i, .06)
    [threads(mo + Vector((s * .035, .03, .085)), mo + Vector((s * .16, -.1, -.16)), mats.lodger(), 4, .012, .002, 9 + s) for s in (-1, 1)]; light('POINT', (.8, 2.8, 2.0), power=10, col=BLUE); camera((.06, .85, mo.z + .02), (mo.x, mo.y, mo.z), 28, 4, focus=mo); torch(9); return {}
@shot
def fingers():
    room(3, 3, 2.4, mats.surface('blue_painted_planks', 2), mats.surface('worn_planks', 2)); d = mats.surface('rusty_painted_metal', 1.4, (.6, .62, .6), blood=(((-.05, 1.5, 1.0), .12), ((-.05, 1.5, .6), .16))); box((-.55, 1.5, 1.1), (1.0, .06, 2.2), d); box((.52, 1.52, 1.1), (.95, .10, 2.2), mats.surface('blue_painted_planks', 1.4, blood=(((.05, 1.45, .95), .1),))); f = mats.skin('fing', (.6, .42, .34), pale=.9, blood=(((-.0, 1.4, 1.0), .06),), wet=.3); random.seed(2)
    for i in range(4): z = 1.13 - i * .034; tube([(-.02, 1.60, z), (-.012, 1.50, z), (-.0, 1.42, z + .004), (-.035, 1.375, z - .004), (-.075, 1.378, z - .014)], .0125 if i % 3 else .011, f, taper=lambda t: 1.05 - .25 * t); blob((-.083, 1.368, z - .012), .008, mats.tooth(), (1.3, .5, .9), .001, .01)
    threads((0, 1.46, 1.05), (.10, 1.36, .55), mats.lodger(), 10, .03, .0025); bloodpool((0, 1.3, .003), .22, 2); camera((.22, .82, 1.2), (-.02, 1.44, 1.05), 40, 4); torch(5); light('POINT', (1, .6, 2), power=4, col=SICK); return {}
# ---------- the cold store ----------
@shot
def storedoor():
    w = mats.surface('square_tiled_wall', 1.4, (.7, .78, .8), frost=.15); room(4, 4, 2.6, w, mats.surface('dirty_tiles', 2, frost=.2), mats.surface('painted_plaster_wall', 2)); st = mats.surface('metal_plate_02', 1.2, (.75, .82, .88), frost=.4); box((0, 3.9, 1.15), (1.5, .16, 2.2), st, bevel=.03); [box((-.72, 3.8, z), (.24, .06, .10), plain((.3, .32, .34), .35, .9)) for z in (.5, 1.8)]; cyl((.55, 3.74, 1.15), .025, .42, plain((.4, .42, .45), .3, 1, .4), (0, 90, 25)); box((.42, 3.79, 1.15), (.1, .06, .2), plain((.3, .32, .34), .35, .9)); text('COLD STORE', (0, 3.81, 1.72), .15, plain((.35, .05, .04)), font=SANS); text('KEEP SHUT', (0, 3.81, 1.55), .09, plain((.35, .05, .04)), font=SANS); tubelight((0, 2.8, 2.55), 1.1, 7); camera((.35, .6, 1.55), (0, 3.9, 1.2), 28, 5); torch(55); return {}
@shot
def store():
    store_(); random.seed(5)
    for i, (x, y, w) in enumerate(((1.75, 3.0, 'DEAD1'), (1.5, 4.0, 'DEAD2'), (1.8, 5.0, 'DEAD3'), (1.5, 6.0, 'DEAD1'), (1.8, 7.0, 'DEAD2'), (1.55, 8.0, 'DEAD3'))): body((x, y, 0), w, 90 + random.uniform(-8, 8), seed=20 + i, frost=.6, face={'mouth-open': random.uniform(.2, 1)}, coat=random.choice([(.09, .13, .2), (.12, .14, .08), (.25, .16, .08)]))
    camera((.1, .3, 1.62), (.35, 5, .85), 23, 6, focus=(.6, 4, .7)); torch(190); return {}
@shot
def poster():
    store_(); plane((0, 1.5, 1.5), (4, 3), mats.surface('metal_plate_02', 1.2, (.7, .78, .85), frost=.35), (90, 0, 0)); box((0, 1.49, 1.5), (.66, .004, .92), plain((.66, .62, .48), .9)); red, ink = plain((.42, .04, .03)), plain((.03, .03, .035)); text('FROZEN MEN', (0, 1.484, 1.82), .098, red, font=SANS); text('WARM THEM', (0, 1.484, 1.70), .082, ink, font=SANS); text('SLOWLY', (0, 1.484, 1.575), .13, red, font=SANS); text('Dry blankets.\nSugar and water.\nNever rub.\nNever heat.', (0, 1.484, 1.46), .062, ink, line=1.05); text('The cold blood kills\nwhen it runs home.', (0, 1.484, 1.17), .046, red); [cyl((x, 1.482, z), .008, .006, plain((.3, .3, .3), .3, 1), (90, 0, 0), 12) for x in (-.3, .3) for z in (1.07, 1.93)]; light('POINT', (-.7, .8, 2.1), power=5, col=(.6, .8, 1)); camera((.22, .12, 1.52), (.0, 1.5, 1.5), 32, 4); torch(14); return {}
@shot
def frozen():
    store_(); random.seed(4); lodge((.7, 3.7, .0), 1.0, 5, 21, frost=.55, spread=1.0); [cyl((random.uniform(-.8, 2.2), 2.9 + random.random() * 1.4, 2.62), .02, random.uniform(.2, .7), mats.ice(), (180, 0, 0), 10, .001) for _ in range(20)]; prop('pipe_wrench', (.1, 2.2, .0), 60, 1.1, rot=(90, 0, 0)); camera((-.3, .7, 1.4), (.65, 3.6, .95), 28, 5); torch(80); return {}
def doctor_(dead=False):
    store_(); prop('painted_wooden_chair_01', (.95, 3.0, 0), -22); a = person('HALLORAN', at=(.95, 2.92, 0), turn=-24, hood=True, frost=.42 if not dead else .12, seed=4, pale=.35 if not dead else .8, dead=dead, gloves=False, face={'mouth-open': .1 if not dead else .5, **({'eye-left-closure': .35, 'eye-right-closure': .35} if not dead else {})}, pose={'upperleg01.L': (-86, 0, 0), 'upperleg01.R': (-86, 0, 0), 'lowerleg01.L': (86, 0, 0), 'lowerleg01.R': (86, 0, 0), 'upperarm01.L': (-14, 0, -42), 'upperarm01.R': (-14, 0, 42), 'lowerarm01.L': (-52, 0, -34), 'lowerarm01.R': (-52, 0, 34), 'spine01': (10, 0, 0), 'head': (4 if not dead else 30, 0, 0 if not dead else 22)})
    return a
@shot
def doctor():
    a = doctor_(); s = mats.lodger(.3); tube([(-2, 3.6, .01), (-.4, 2.4, .012), (.2, 1.9, .012), (1.4, 1.7, .012), (2.4, 2.4, .01)], .035, s); box((-1.1, 1.4, .25), (.5, .2, .5), plain((.3, .3, .28), .5, .3, .4)); light('POINT', (1.9, 1.9, 1.9), power=20, col=(.5, .72, 1)); p = a['face']; camera((.25, 1.0, 1.35), (p.x - .08, p.y, p.z - .22), 34, 4, focus=p); torch(22); return {'HALLORAN': a['mouth']}
@shot
def doctordead():
    a = doctor_(True); light('POINT', (2.0, 2.2, 1.9), power=7, col=(.5, .72, 1)); prop('modified_thermos', (.35, 2.3, .05), 40, rot=(90, 0, 0)); p = a['face']; camera((.3, 1.15, 1.25), (p.x - .06, p.y, p.z - .1), 38, 4, focus=p); torch(17); return {}
@shot
def meters():
    plane((0, 1.6, 1.4), (4, 3), mats.surface('green_metal_rust', 1.6, (.6, .7, .68), frost=.12), (90, 0, 0)); ink = plain((.04, .04, .04)); random.seed(1)
    for i, (x, l, a) in enumerate(((-.42, 'STORE', 128), (0, 'BLAST', 128), (.42, 'POWER', 40))):
        cyl((x, 1.56, 1.62), .165, .08, plain((.2, .19, .17), .3, .9), (90, 0, 0)); cyl((x, 1.517, 1.62), .142, .006, plain((.72, .7, .6), .6), (90, 0, 0)); text(l, (x, 1.512, 1.55), .034, ink, font=SANS)
        for k in range(11): t = math.radians(215 - k * 25); box((x + .118 * math.cos(t), 1.512, 1.62 + .118 * math.sin(t)), (.022, .002, .004), ink, (0, -math.degrees(t), 0), 0)
        t = math.radians(a); box((x + .045 * math.cos(t), 1.509, 1.62 + .045 * math.sin(t)), (.11, .003, .006), plain((.5, .03, .02)), (0, -a, 0), 0)
    text('-11', (-.42, 1.511, 1.66), .04, ink, font=SANS); box((0, 1.55, 1.2), (.24, .06, .34), plain((.35, .34, .3), .4, .6)); box((0, 1.47, 1.24), (.05, .14, .05), plain((.5, .02, .015), .35), (35, 0, 0)); cyl((0, 1.40, 1.30), .034, .13, plain((.55, .02, .015), .3), (0, 90, 0)); text('BLAST', (0, 1.565, 1.40), .055, plain((.5, .02, .015)), font=SANS); box((.40, 1.585, 1.18), (.42, .003, .26), plain((.68, .66, .56), .9), (0, 3, 0)); text('-40 in ten minutes.\nNeeds the\ngenerator.', (.22, 1.58, 1.24), .046, plain((.10, .11, .16)), (90, 3, 0), align='LEFT', line=1.1); camera((.2, .22, 1.46), (.04, 1.56, 1.42), 30, 4); torch(19); return {}
@shot
def lungs():
    store_(); box((0, 1.4, .82), (1.7, .75, .05), mats.surface('metal_plate_02', 1.1, (.75, .8, .82), blood=(((0, 1.4, .85), .16),))); q = person('DEAD2', at=(.42, 1.42, .845), turn=90, lie=(-90, 0, 0), wear=(), only=('chest',), gloves=False, dead=True, pale=1, frost=.12, seed=7, cut=opening((0, .22, .2), (.14, .19, .16)), blood=(((.2, 1.4, .98), .12),), eyes=False, nohair=True); M = q['M']; c = M @ Vector((0, .21, .07)); blob(c, .14, mats.flesh('in', dark=.35), (1.3, .95, .5), .02, .05)
    g = plain((.42, .40, .37), .85); [blob(M @ Vector((s * .065, .23, .10)), .062, mats.flesh('lung', dark=.5, wet=.2), (1.7, .85, .75), .02, .04) for s in (-1, 1)]; [coils(M @ Vector((s * .065, .23, .13)), (.08, .045, .035), g, seed=4 + s, n=3, r=.0045) for s in (-1, 1)]; cage(M @ Vector((0, .22, .10)), M.to_3x3() @ Vector((0, 1, 0)), M.to_3x3() @ Vector((1, 0, 0)), (0, 0, 1), mats.bone(), spread=.10, n=6, w=.15); threads(c, (.55, 1.15, .86), g, 14, .05, .003)
    prop('fish_knife', (-.55, 1.2, .85), 30, 1.2, rot=(90, 0, 0)); box((-.6, 1.5, .848), (.2, .28, .003), plain((.68, .66, .56), .9), (0, 0, 12)); text('Not used\nfor days.', (-.6, 1.52, .851), .042, plain((.05, .06, .14)), (0, 0, 12)); light('POINT', (.7, 1.9, 1.9), power=12, col=(.8, .9, 1)); camera((-.02, .5, 1.62), (-.04, 1.4, .86), 30, 4); torch(19); return {}
def hand_(kind=None, blood=(), pose=None, dressed=True):
    store_() if kind != 'home' else bunk_(); q = person('NELL', at=(.22, .35, 0), turn=180, coat=(.10, .14, .16), wear=('coat',), gloves=False, seed=2, frost=0 if kind in ('home', 'burn') else .06, blood=blood, only=('hand',), pose={'upperarm01.L': (-32, 0, -34), 'lowerarm01.L': (-62, 0, 0), 'wrist.L': (0, 0, 0), **(pose or {})}); return q, handpt(q)
def under(q, mat, r=.0028, n=1, seed=1, length=.20, wide=.010, lift=.0004):
    """Something lying just under the skin, from the hand back up the wrist."""
    random.seed(seed); p, e = handpt(q), armpt(q, ('lowerarm02.L',)); f = Vector((e.x - p.x, e.y - p.y, 0)).normalized(); s = Vector((-f.y, f.x, 0)); ob = []
    for k in range(n):
        pts = []; ph = random.uniform(0, 6)
        for i in range(13):
            t = i / 12; c = p + f * (t - .22) * length + s * (wide * math.sin(t * 8 + ph) + (k - (n - 1) / 2) * .007); h = drop(c.x, c.y, p.z + .12)
            hit = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((c.x, c.y, p.z + .12)), Vector((0, 0, -1)))
            if hit[0] and hit[4].name.startswith('NELL') and h.z > p.z - .025: pts.append(h + Vector((0, 0, lift + r * .12)))
        if len(pts) > 4: ob.append(pts)
    return [tube(pts, r, mat, taper=lambda t: 1.1 - .6 * t) for pts in ob]
def hand_cam(p, d=.42): camera((p.x - .08, p.y - .26, p.z + d), (p.x, p.y - .01, p.z), 38, 5, focus=p); torch(3); light('POINT', (p.x - .5, p.y + .5, p.z + .6), power=3, col=(.5, .72, 1), size=.05)
WORM = lambda: mats.skin('vein', (.30, .17, .15), wet=.3)
@shot
def hand(): q, p = hand_(blood=()); under(q, WORM(), .0034, 1); under(q, mats.skin('vein2', (.30, .17, .16), wet=.2), .0018, 3, 4); d = drop(p.x, p.y + .03, p.z + .1); blob(d, .012, mats.flesh('cut'), (.35, 1.7, .25), .004, .01); hand_cam(p); return {}
@shot
def handcut(): q, p = hand_(); d = drop(p.x, p.y, p.z + .1); blob(d, .02, mats.flesh('cut'), (.45, 2.2, .28), .008, .012); under(q, WORM(), .003, 2, 3); threads(d, d + Vector((.05, .03, .07)), mats.lodger(), 7, .012, .0022, 2, -.02); prop('fish_knife', (p.x - .10, p.y - .04, p.z + .02), 20, .9, rot=(90, 0, 0)); hand_cam(p); return {}
@shot
def handburn(): q, p = hand_('burn'); d = drop(p.x, p.y, p.z + .1); blob(d, .022, mats.flesh('char', dark=.25), (1, 1.4, .25), .012, .012); under(q, mats.lodger(), .0036, 6, 5, .22, .02); threads(d, d + Vector((.0, -.12, .05)), mats.lodger(), 14, .025, .0024, 3, -.03); hand_cam(p); light('POINT', p + Vector((.10, .07, .07)), power=1.6, col=(1, .45, .12), size=.02); blob(p + Vector((.10, .07, .05)), .010, mats.glow((1, .5, .1), 20), (.8, .8, 2.4), .003, .01); return {}
@shot
def handfreeze(): q, p = hand_(blood=()); cyl((p.x, p.y + .03, p.z - .05), .035, 3, plain((.4, .43, .46), .3, .9, .55), (0, 90, 0), 30); d = drop(p.x, p.y, p.z + .1); blob(d, .017, mats.flesh('cut', frost=.35, wet=.2), (.5, 2, .25), .006, .01); tube([d + Vector((.03, -.02, .012)), d + Vector((.05, .0, .02)), d + Vector((.06, .03, .012)), d + Vector((.09, .05, .015))], .0028, mats.lodger(.5)); hand_cam(p); return {}
@shot
def handsalt():
    q, p = hand_(); d = drop(p.x, p.y, p.z + .1); s = mats.salt(); blob(d, .03, s, (1, 1.3, .3), .008, .02); [blob(drop(p.x + random.gauss(0, .035), p.y + random.gauss(0, .04), p.z + .1), random.uniform(.0012, .003), s, n=.001, size=.004) for _ in range(130)]; g = plain((.45, .42, .38), .95); tube([d + Vector((-.02, .02, .013)), d + Vector((.0, .035, .02)), d + Vector((.025, .02, .012)), d + Vector((.02, -.01, .014))], .0026, g); hand_cam(p); return {}
@shot
def handhome():
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0; plane((0, .8, 0), (2, 2), mats.cloth('sheet', (.62, .64, .62)), sub=60, rough=.05, scale=.25); q = person('NELL', at=(.25, .28, -.92), turn=180, wear=(), only=('hand', 'arm'), gloves=False, seed=2, lower=False, pose={'upperarm01.L': (-32, 0, -34), 'lowerarm01.L': (-62, 0, 0)}); p = handpt(q); z = p.z - .035; [setattr(o, 'location', (o.location.x, o.location.y, z)) for o in bpy.context.scene.objects if o.name.startswith('Plane')]; under(q, WORM(), .0028, 5, 8, .34, .014); o = blob((p.x + .30, p.y - .13, p.z - .01), .15, mats.cloth('sheet', (.62, .64, .62)), (1, 1.5, .5), .05, .12); light('AREA', (-.6, 1.1, p.z + .9), p, 5, (1, .8, .6), .3); hand_cam(p, .46); return {}
@shot
def drawn():
    store_(); prop('wooden_bucket_02', (0, 1.0, .5), 0, .75); cyl((0, 1.0, .70), .19, .01, plain((.12, .17, .18), .04), seg=60); q, p = None, Vector((0, 1, .72)); random.seed(3); [threads(p + Vector((random.gauss(0, .05), random.gauss(0, .05), 0)), p + Vector((random.uniform(-.25, .25), random.uniform(-.3, .1), random.uniform(.05, .25))), mats.lodger(), 5, .03, .006, i, -.1) for i in range(7)]; coils(p, (.12, .12, .03), mats.lodger(), 4, 3, .009); [bloodpool((random.gauss(0, .08), 1 + random.gauss(0, .08), .706), .03, i) for i in range(9)]; box((0, 1.0, .48), (1.4, .9, .04), mats.surface('worn_planks', 1)); [blob((random.gauss(0, .35), .75 + random.gauss(0, .12), .503), random.uniform(.002, .007), mats.salt(), n=.002, size=.005) for _ in range(120)]; camera((.05, .38, 1.25), (0, .98, .68), 34, 4); torch(9); return {}
# ---------- the plan ----------
@shot
def room__(): room_(); prop('vintage_radio_transceiver', (.32, 3.35, .77), -8, .9); plane((.2, 4.18, 1.62), (1.3, .9), plain((.55, .52, .4), .9), (90, 0, 0)); prop('binder_notebook', (-.1, 3.0, .775), 20, only='closed'); light('POINT', (-.9, 2.9, 1.9), power=5, col=BLUE); camera((0, .25, 1.5), (0, 3.4, .95), 25, 5); torch(62); return {}
@shot
def map():
    table_(False); box((0, 1.05, .003), (1.0, .72, .004), plain((.62, .58, .44), .9)); ink = plain((.06, .07, .10)); red = plain((.45, .03, .02)); random.seed(3); pts = []
    for i in range(40): a = i / 40 * 6.283; r = .24 + .06 * math.sin(a * 2 + 1) + .035 * math.sin(a * 5) + random.uniform(-.012, .012); pts.append((1.45 * r * math.cos(a), 1.05 + r * .95 * math.sin(a), .008))
    tube(pts + pts[:1], .0022, ink); text('SKARN ISLAND', (-.46, 1.355, .007), .036, ink, (0, 0, 0), align='LEFT')
    for x, y, w, h, n in ((-.18, .95, .10, .05, 'MESS'), (-.02, .93, .07, .05, 'COLD STORE'), (.09, 1.02, .06, .06, 'BOILER'), (-.12, 1.07, .06, .04, 'SALT'), (.0, 1.13, .05, .04, 'GENERATOR'), (.27, 1.17, .03, .03, 'LOOKOUT')): box((x, y, .007), (w, h, .002), ink, bevel=0); text(n, (x, y - h / 2 - .022, .007), .018, ink, (0, 0, 0), SANS)
    text('JETTY', (-.16, .82, .007), .018, ink, (0, 0, 0), SANS); tube([(.09 + .055 * math.cos(a), 1.02 + .055 * math.sin(a), .009) for a in np.linspace(0, 6.5, 20)], .002, red); text('?', (.17, 1.03, .009), .07, red, (0, 0, 0)); cyl((.36, .86, .014), .005, .16, plain((.5, .3, .05)), (90, 0, 50), 8); prop('modified_thermos', (-.62, 1.3, 0), 0); prop('signal_flashlight', (.58, 1.2, 0), 30, 1.2); camera((.02, .50, .78), (0, 1.05, 0), 30, 5); torch(6); return {}
@shot
def log(): table_(); box((0, 1.05, .02), (.62, .42, .035), plain((.09, .05, .03), .6)); [box((s * .148, 1.05, .04), (.29, .39, .012), plain((.68, .64, .5), .9), (0, s * 2, 0)) for s in (-1, 1)]; k = plain((.04, .05, .12)); text('SUNDAY\nBurned Petersen\nin the firebox,\nas he asked.', (-.275, 1.17, .053), .043, k, (0, 0, 0), align='LEFT', line=1.15); text('MONDAY\nThere were more\nof them, from the\nashes. It has the\nBOILER HOUSE.', (.022, 1.17, .053), .041, k, (0, 0, 0), align='LEFT', line=1.15); bloodpool((.24, .92, .054), .035, 4); prop('vintage_oil_lamp', (-.62, 1.4, 0), 20, .8, rot=(0, 86, 0)); camera((.03, .62, .62), (0, 1.05, .03), 30, 4); torch(4.5); return {}
@shot
def finger(): table_(False); random.seed(2); s = mats.salt(); blob((0, 1.05, -.03), .3, s, (1.4, 1, .3), .04, .15); [blob((random.gauss(0, .35), 1.0 + random.gauss(0, .16), .003), random.uniform(.002, .008), s, n=.002, size=.006) for _ in range(150)]; g = plain((.36, .32, .28), .95); [tube([(-.13 + .02 * k, 1.02, .035), (-.05, .97 + .01 * k, .07), (.05, .99, .075 + .004 * k), (.09, 1.05, .07), (.03, 1.08 - .01 * k, .07)], .0085 - .002 * k, g, taper=lambda t: 1.1 - .7 * t) for k in range(3)]; threads((.03, 1.07, .07), (-.03, 1.0, .06), g, 9, .012, .0014); camera((.05, .62, .42), (0, 1.03, .05), 38, 4); torch(3.2); return {}
@shot
def shed__(): night(); snow(.15, y=4); w = mats.surface('weathered_planks', 1.8, (.62, .68, .75), frost=.2); plane((0, 3.4, 1.6), (7, 3.6), w, (90, 0, 0)); d = mats.surface('blue_painted_planks', 1.6, (.8, .9, .95), frost=.1); box((0, 3.34, 1.05), (1.1, .07, 2.1), d); box((.42, 3.28, 1.05), (.05, .05, .2), plain((.3, .28, .22), .3, .9)); text('SALT', (0, 3.29, 1.55), .24, plain((.62, .62, .58)), font=SANS); [blob((random.gauss(0, .5), 3.1 + random.gauss(0, .12), .02), random.uniform(.01, .05), mats.salt(), (1, 1, .5), .01, .03) for _ in range(40)]; sack((1.15, 2.95, .02), 12); sack((1.12, 3.0, .19), -6); camera((.45, .5, 1.5), (.1, 3.4, 1.05), 28, 5); torch(66); return {}
@shot
def radio(): table_(False); prop('vintage_radio_transceiver', (-.05, 1.25, 0), 8, .95); box((.42, .92, .002), (.24, .3, .003), plain((.68, .66, .56), .9), (0, 0, -10)); text('RELIEF SHIP\nCorrigan\n09:00', (.42, .97, .005), .04, plain((.05, .06, .14)), (0, 0, -10)); [setattr(light('POINT', (x, 1.02, .22), power=.5, col=(1, .25, .06), size=.02), 'name', 'v') for x in (-.12, .02)]; [cyl((x, 1.12, .455), .016, .06, mats.glow((1, .22, .04), 9), seg=16) for x in (-.16, -.08, .0)]; camera((.2, .34, .62), (.08, 1.08, .12), 28, 4); torch(8); return {}
# ---------- high water ----------
def drum_(at, steam=False): cyl((at[0], at[1], at[2] + .45), .29, .9, mats.surface('rusty_painted_metal', 1, (.5, .6, .75)), seg=64); [cyl((at[0], at[1], at[2] + z), .3, .02, plain((.2, .2, .2), .4, .7)) for z in (.3, .6, .9)]; [tube([(at[0] + .315 * math.cos(a), at[1] + .315 * math.sin(a), at[2] + z) for a in np.linspace(0, 6.4, 24)], .02, plain((.25, .2, .12), .9)) for z in (.42, .7)]; o = cyl((at[0], at[1], at[2] + .5), .315, .55, mats.cloth('wrap', (.24, .22, .18)), seg=64)
@shot
def drum(): store_(); drum_((.35, 2.6, 0)); light('POINT', (.35, 2.6, 1.25), power=10, col=(1, .5, .2), size=.1); cyl((.35, 2.6, .925), .26, .01, plain((.12, .10, .08), .05)); camera((-.15, .7, 1.45), (.3, 2.7, .75), 28, 4); torch(36); return {}
@shot
def comes(): corridor_(); random.seed(11); lodge((0, 4.1, 0), 1.25, 11, 31, spread=.95, faces=7); [threads((random.uniform(-.7, .7), 4.2, random.uniform(.8, 1.8)), (random.choice((-1, 1)), random.uniform(2.6, 4), random.uniform(.6, 2.3)), mats.lodger(), 6, .06, .014, i) for i in range(10)]; bloodpool((0, 2.8, .003), .7, 4); light('POINT', (.2, 6.2, 1.9), power=30, col=BLUE, size=.1); camera((0, .75, 1.35), (0, 4.1, 1.05), 27, 5, focus=(0, 3.2, 1.1)); torch(60); return {}
@shot
def freezer(): storedoor.__wrapped__() if hasattr(storedoor, '__wrapped__') else storedoor(); st = mats.surface('metal_plate_02', 1.2, (.75, .82, .88), frost=.55); [blob((x, 3.86, z), r, st, (1.2, .24, 1.1), .05, .12) for x, z, r in ((-.2, 1.25, .16), (.12, .95, .19), (.25, 1.45, .12), (-.3, .8, .13))]; box((1.15, 3.94, 1.4), (.3, .08, .4), plain((.3, .3, .28), .4, .6)); cyl((1.15, 3.80, 1.36), .03, .16, plain((.55, .02, .015), .3), (0, 90, 0)); [cyl((random.uniform(-.7, .7), 3.78, 2.24), .014, random.uniform(.1, .4), mats.ice(), (180, 0, 0), 10, .001) for _ in range(12)]; [bpy.data.objects.remove(o) for o in list(bpy.context.scene.objects) if o.type == 'CAMERA' or o.lightgroup == 'torch']; light('POINT', (.8, 3.2, 2.1), power=9, col=(1, .12, .06)); camera((-.35, 1.3, 1.35), (.1, 3.9, 1.15), 27, 5, roll=-5); torch(38); return {}
@shot
def iced(): store_(); lodge((.1, 3.6, 0), 1.2, 10, 44, frost=.75, spread=1.0); random.seed(3); [cyl((random.uniform(-1.4, 1.8), 2.4 + random.random() * 2, 2.6), .022, random.uniform(.2, .9), mats.ice(), (180, 0, 0), 12, .001) for _ in range(40)]; light('POINT', (1.6, 2.6, 2.3), power=22, col=(.55, .8, 1)); camera((0, .5, 1.45), (.05, 3.6, 1.1), 26, 5, focus=(.05, 3, 1.1)); torch(42); return {}
@shot
def salted(): store_(); random.seed(6); s = mats.salt(); blob((0, 3.0, -.05), 1.0, s, (1.3, 1, .34), .12, .4); g = plain((.34, .29, .24), .95); coils((0, 2.8, .28), (.62, .45, .22), g, 5, 6, .022, 30); coils((0, 2.6, .25), (.5, .4, .2), g, 9, 5, .012, 30); [blob((random.uniform(-.5, .5), 2.55 + random.uniform(-.2, .3), .4), .011, mats.tooth(), (1, .8, 1.5), .001) for _ in range(26)]; [sack((x, y, .02), t) for x, y, t in ((-1.3, 2.2, 20), (1.35, 2.3, 70), (1.2, 1.7, 110))]; [blob((random.gauss(0, .8), 2.0 + random.gauss(0, .5), .005), random.uniform(.005, .018), s, n=.004, size=.01) for _ in range(160)]; camera((0, .6, 1.4), (0, 2.9, .3), 28, 5); torch(48); return {}
@shot
def ring():
    night(.08); snow(.12, y=9); hills(); s = mats.salt(); shed((0, 10.5, 0), (3.2, 3, 2.3), 'weathered_planks', win=((.8, 1.4, .5, .5),), lit=1.6); box((-.5, 8.96, .95), (.9, .06, 1.9), plain((.01, .01, .01)))
    pts = [(4.2 * math.cos(a), 9.6 + 4.6 * math.sin(a)) for a in (i / 330 * 2 * math.pi for i in range(330))]; pts = [(x, y, drop(x, y).z + .03) for x, y in pts]; w = plain((.98, .96, .86), .9); [blob(p, .15, w, (1.5, 1.1, .6), .05, .08) for p in pts]
    lodge((-.5, 7.7, .0), 1.0, 5, 52, spread=1.1); light('POINT', (-.4, 8.7, 1.2), power=60, col=(1, .5, .2)); camera((.3, .6, 1.7), (-.1, 8, .7), 28, 6); torch(300); return {}
@shot
def burnt(): nest_(); f = mats.glow((1, .28, .04), 5); random.seed(4); [lodge((x, y, 0), z, 2, 60 + i, mat=mats.flesh('charred', dark=.35)) for i, (x, y, z) in enumerate(((-.9, 3.4, .5), (.8, 3.1, .55), (0, 4.6, .7), (1.5, 4.8, .5), (-1.6, 5, .5)))]; [blob((random.uniform(-1.9, 1.9), random.uniform(2.2, 5.6), .03), random.uniform(.02, .07), f if i % 3 else plain((.015, .015, .015)), (1, 1, .6), .03, .05) for i in range(130)]; [light('POINT', (x, y, .35), power=22, col=(1, .36, .08), size=.15) for x, y in ((-.9, 2.8), (.9, 2.6), (0, 4))]; camera((0, .3, 1.3), (0, 3.8, .6), 25, 5); torch(20); return {}
@shot
def gas(): nest_(); lodge((.2, 4.0, 0), 1.1, 5, 71); [cyl((x, 5.7, 1.3), .07, 2.6, mats.surface('green_metal_rust', 1, (.9, .9, .4))) for x in (-1.5, -1.2)]; text('AMMONIA', (-1.35, 5.6, 1.7), .2, plain((.7, .6, .05)), font=SANS); light('AREA', (0, 3.6, 2.4), (0, 3.4, 0), 40, (.75, 1, .4), 1.6); [light('POINT', (x, 3, .5), power=8, col=(.7, 1, .35), size=.4) for x in (-1, 1)]; camera((0, .3, .55), (.1, 3.9, 1.1), 25, 5, roll=9); torch(24); return {}
@shot
def boatcrush(): night(.07); sea(20, 0); hills(); halcyon((0, 9, -.7), 18, 1); [bpy.context.view_layer.update()]; lodge((-.6, 7.2, .2), 1.7, 7, 82, spread=1.4, reach=(.4, 9, 2.4)); [box((random.gauss(0, 3), 7 + random.gauss(0, 2), .05), (random.uniform(.3, 1.8), .18, .05), mats.surface('weathered_planks', 1), [random.uniform(-25, 25) for _ in range(3)]) for _ in range(26)]; light('POINT', (.4, 7.6, 2.4), power=200, col=(1, .42, .13), size=.2); camera((.3, .2, 1.3), (-.1, 8, 1.5), 28, 6, roll=-7); torch(170); return {}
@shot
def launch(): night(.08); snow(.2, y=3, size=9); sea(34, -.05); hills(); hull((0, 5.4, -.12), 5); [tube([(s * .5, 3.6, .72), (s * .7, 6.6, .75)], .028, mats.surface('weathered_planks', .7)) for s in (-1, 1)]; tube([(.2, 3.0, .6), (.5, 2.0, .2), (1.2, 1.2, .12)], .02, plain((.4, .33, .2), .9)); camera((.25, .5, 1.75), (0, 6.5, .5), 26, 6); torch(140); return {}
@shot
def painted(): night(.09); jm = mats.surface('weathered_planks', 1.6, (.8, .85, .95), frost=.2); sea(30, -.8); [box((0, i * .3, .0), (7, .27, .07), jm, (0, 0, random.uniform(-.4, .4))) for i in range(26)]; r = mats.pool(1.6); [text(t, (0, y, .042), 1.35, r, (0, 0, 0), SANS, depth=.002) for t, y in (('DO NOT', 3.9), ('LAND', 2.5))]; [bloodpool((random.uniform(-2, 2), random.uniform(2.3, 5), .042), random.uniform(.05, .16), i) for i in range(18)]; prop('wooden_bucket_02', (2.4, 2.4, .04), 20); hills(); camera((0, .1, 2.3), (0, 3.9, 0), 25, 6); torch(150); return {}
@shot
def rowing(): night(.12); sea(38, 0); hills(); snow(1.0, y=72, size=60); hull((0, 1.9, -.2), 0, tilt=2); [tube([(s * .2, 1.0, .75), (s * 1.0, 1.7, .62), (s * 2.6, 2.8, .0)], .028, mats.surface('weathered_planks', .7)) for s in (-1, 1)]; shed((-5, 52, .4), (9, 6, 4), win=((0, 2, 1, 1),)); shed((7, 54, .4), (12, 6, 5), win=((0, 2, 1, 1), (3, 2, 1, 1))); lodge((1.5, 42, .2), 2.2, 5, 91); light('AREA', (-20, 70, 14), (0, 10, 0), 9000, (.5, .62, 1), 20); camera((0, .1, 1.25), (0, 9, .8), 25, 7, focus=(0, 12, .6)); torch(14); return {}
@shot
def dawn(): world((.75, .42, .34), .55); sea(50, 0); hills(); snow(.5, y=2, size=14); light('SUN', (0, 0, 9), (.5, -3, 7.6), 1.6, (1, .55, .3)).data.angle = .03; shed((-9, 26, 0), (8, 6, 4), lit=0, win=((1, 2, 1, 1),)); [blob((random.uniform(-26, 26), random.uniform(16, 60), .02), random.uniform(.6, 2.6), mats.surface('snow_02', 2), (1.4, 1, .12), .3, .8) for _ in range(24)]; blob((9, 160, 7), 6, mats.glow((1, .6, .3), 9), n=0); camera((0, .2, 1.8), (.6, 20, 1.9), 25, 8); torch(10); return {}
@shot
def ship():
    world((.32, .36, .46), .5); sea(50, 0); hills(); r = mats.surface('rusty_painted_metal', 5, (.75, .3, .25)); t = hull((1.5, 32, -.6), -72, 30, 7, 5, r); w = plain((.62, .62, .6), .5); box((-2.5, 33, 7), (9, 5, 5), w); box((-2.5, 33, 10.6), (6, 4.4, 2.2), w); [box((-6 + i * 1.2, 30.4, 8.2), (.6, .1, .6), mats.glow((1, .75, .42), 3)) for i in range(6)]; [box((-4.9 + i * .9, 30.7, 10.9), (.7, .1, .7), mats.glow((1, .75, .42), 3)) for i in range(6)]; cyl((-4, 33, 13.4), .9, 3.4, plain((.5, .06, .04))); cyl((6, 32, 9), .16, 9, plain((.3, .3, .3)))
    [box((0, -1 + i * .3, .06), (2.6, .26, .06), mats.surface('weathered_planks', 1.6, (.8, .85, .95), frost=.25)) for i in range(30)]; prop('lifebuoy', (1.0, 3.2, .1), 10); light('SUN', (0, 0, 9), (1, 1.5, 0), .8, (.8, .85, 1)); camera((-.3, -.6, 1.7), (.3, 20, 3.1), 26, 8, focus=(0, 20, 3)); torch(25); return {}
@shot
def passenger():
    w = mats.surface('worn_planks', 1.6, (.9, .7, .5)); room(2.4, 3.4, 2.0, w, w, w); prop('industrial_caged_sconce', (.85, 3.2, 1.4), 0, .3) if False else None; light('POINT', (.7, 1.3, .5), power=16, col=(1, .45, .16), size=.1); box((.95, 1.5, .3), (.3, .5, .5), plain((.2, .2, .2), .4, .7)); [box((.79, 1.32 + i * .06, .3), (.02, .02, .36), mats.glow((1, .3, .06), 10)) for i in range(6)]
    a = person('DEAD2', at=(-.2, 2.2, 0), turn=10, coat=(.12, .13, .14), hood=True, dead=False, pale=.55, seed=8, gloves=False, face={'mouth-corner-puller': 1.6, 'mouth-open': .35, 'eye-left-opened-up': .8, 'eye-right-opened-up': .8}, pose={'upperleg01.L': (-86, 0, 0), 'upperleg01.R': (-86, 0, 0), 'lowerleg01.L': (86, 0, 0), 'lowerleg01.R': (86, 0, 0), 'head': (0, 0, 9)}); mo = a['mouth']; threads(mo + Vector((.02, .0, 0)), mo + Vector((.05, -.05, -.10)), mats.lodger(), 5, .006, .0012); box((0, 3.2, 1.3), (.5, .04, .5), plain((.01, .015, .03), .1)); camera((.12, .9, mo.z + .05), (mo.x + .1, mo.y, mo.z - .05), 32, 3.5, focus=mo); torch(4); return {}
S = {{'room_': 'room', 'shed_': 'shed'}.get(k, k): v for k, v in S.items()}

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    if not a or a[0] == 'list': print('\n'.join(sorted(S))); sys.exit()
    reset(); random.seed(1); meta = S[a[0]](); shoot(a[0], int(a[1]) if len(a) > 1 else 72, float(a[2]) if len(a) > 2 else 1.0, meta)
