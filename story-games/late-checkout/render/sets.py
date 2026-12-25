"""The Belvedere Grand, built at doll's-house scale."""
import math, random, bpy
import craft as K, stage as G, weather as W_
from stage import box, cyl, tube, prop, lathe, ball, light, word, splat
wood = lambda t=(.55, .34, .22): K.cloth('wood_table', t, 1.1, .4, .32, 0)
def damask(t=(.16, .30, .24), gold=(.50, .36, .13), s=.46):
    """Flocked paper: an ogee lattice with a flower in each cell, worn thin in places."""
    k = 'damask' + repr((t, gold, s))
    if k in K.C: return K.C[k]
    g = K.G('damask'); q = g.n('SeparateXYZ', {'Vector': g.P}); M = g.math; x = M('MULTIPLY', q.outputs[0], 2 * math.pi / s); z = M('MULTIPLY', q.outputs[2], 2 * math.pi / (s * 1.35)); f = M('ADD', M('COSINE', x), M('COSINE', z)); a = M('ABSOLUTE', f)
    px, pz = M('SUBTRACT', M('PINGPONG', q.outputs[0], s / 2), 0), M('SUBTRACT', M('PINGPONG', q.outputs[2], s * .675), 0); ang = M('ARCTAN2', pz, px); r = M('SQRT', M('ADD', M('MULTIPLY', px, px), M('MULTIPLY', M('MULTIPLY', pz, pz), .5))); petal = M('SUBTRACT', M('MULTIPLY', M('ADD', .62, M('MULTIPLY', M('COSINE', M('MULTIPLY', ang, 8.)), .30)), s * .26), r)
    line = g.ramp(M('ABSOLUTE', M('SUBTRACT', a, .20)), (.05, 1.), (.09, 0.)); fl = g.ramp(petal, (.0, 0.), (.006, 1.)); core = g.ramp(r, (s * .045, 1.), (s * .055, 0.)); pat = M('MAXIMUM', line, M('SUBTRACT', fl, core)); wear = g.ramp(g.noise(2.4, 8, .75), (.40, .10), (.58, 1.)); pat = M('MULTIPLY', pat, wear)
    c = g.mix(tuple(v * .62 for v in t), gold, M('MULTIPLY', pat, .55)); c = g.mix(c, g.ramp(g.noise(1.1, 7, .7), (.32, .30), (.62, 1.05)), 1., 'MULTIPLY'); g.set(Base_Color=c, Roughness=g.ramp(pat, (0, .75), (1, .42)), Sheen_Weight=.15); g.bump(M('ADD', pat, M('MULTIPLY', g.noise(180, 2), .3)), .5, .004); K.C[k] = g.m; return g.m
def checker(a=(.60, .54, .44), b=(.020, .026, .024), size=.62, wet=.5):
    g = K.G('floor'); mp = g.n('Mapping', {'Vector': g.P, 'Rotation': (0, 0, math.pi / 4)}).outputs[0]; ch = g.n('TexChecker', {'Vector': mp, 'Scale': 1 / size}).outputs['Fac']; v = g.ramp(g.noise(3.2, 9, .72, dist=1.4), (.44, 1.), (.50, .45), (.56, 1.)); br = g.n('TexBrick', {'Vector': mp, 'Scale': 1 / size, 'Mortar Size': .012, 'Brick Width': 1., 'Row Height': 1.}, offset=0.); grout = br.outputs['Fac']
    c = g.mix(g.mix(g.mix(a, b, ch), v, .55, 'MULTIPLY'), (.02, .016, .012), grout); p = g.ramp(g.noise(1.3, 5, .6), (.42, 0.), (.55, 1.)); g.set(Base_Color=c, Roughness=g.math('ADD', g.math('SUBTRACT', .30, g.math('MULTIPLY', p, .24 * wet * 2)), g.math('MULTIPLY', g.noise(30, 5), .08)), Coat_Weight=.4, Coat_Roughness=.05); g.bump(g.math('SUBTRACT', g.math('MULTIPLY', g.noise(9, 3), .25), grout), .3, .004); return g.m
def carpet(base=(.30, .020, .022), gold=(.42, .24, .06), scale=.42):
    """Hotel carpet: linked diamonds, woven much too big."""
    g = K.G('carpet'); s = g.n('SeparateXYZ', {'Vector': g.vec('SCALE', g.P, scale=1 / scale)}); fr = lambda v: g.math('ABSOLUTE', g.math('SUBTRACT', g.math('FRACT', v), .5)); d = g.math('ADD', fr(s.outputs[0]), fr(s.outputs[1])); f = g.math('ABSOLUTE', g.math('SUBTRACT', d, .5)); f2 = g.math('ABSOLUTE', g.math('SUBTRACT', d, .22))
    c = g.mix(base, gold, g.ramp(f, (.045, 1.), (.055, 0.))); c = g.mix(c, gold, g.ramp(f2, (.02, 1.), (.03, 0.))); c = g.mix(c, tuple(q * .30 for q in base), g.ramp(d, (.12, 1.), (.13, 0.))); c = g.mix(c, g.ramp(g.noise(5, 6, .7), (.3, .45), (.7, 1.1)), 1., 'MULTIPLY'); g.set(Base_Color=c, Roughness=.95, Sheen_Weight=.4, Sheen_Tint=base); g.bump(g.noise(260, 2), .8, .004); return g.m
def wall(a, b, h, paper, rail=.95, facing=1, panel=None):
    """A papered wall from a to b on the floor plan, with panelling below."""
    import mathutils; a, b = mathutils.Vector((*a, 0)), mathutils.Vector((*b, 0)); m, L, an = (a + b) / 2, (b - a).length, math.degrees(math.atan2(b.y - a.y, b.x - a.x)); n = mathutils.Vector((-(b - a).y, (b - a).x, 0)).normalized() * facing; w = wood((.34, .20, .13)); P = lambda off, z: (m.x + n.x * off, m.y + n.y * off, z)
    box(P(-.05, h / 2), (L, .1, h), paper, (0, 0, an), 0); box(P(.015, rail / 2), (L, .03, rail), w, (0, 0, an)); box(P(.035, rail), (L, .075, .05), w, (0, 0, an)); box(P(.035, .08), (L, .06, .16), w, (0, 0, an)); box(P(.05, h - .07), (L, .12, .14), wood((.42, .27, .17)), (0, 0, an)); k = max(1, round(L / .75))
    for i in range(k): q = a + (b - a) * ((i + .5) / k) + n * .032; box((q.x, q.y, rail * .54), (L / k - .16, .022, rail * .60), w, (0, 0, an), .010); q += n * .008; box((q.x, q.y, rail * .54), (L / k - .30, .022, rail * .42), w, (0, 0, an), .014)
def bankers(at, turn=0, on=1):
    b = K.brass(.35); lathe(at, [(.0, 0), (.085, 0), (.085, .015), (.03, .030), (.014, .045), (.011, .20), (.016, .21), (0, .215)], b); a = math.radians(turn); x, y, z = at; g = K.G('shade'); g.set(Base_Color=(.01, .22, .09), Roughness=.12, Coat_Weight=1., Transmission_Weight=.0, Emission_Color=(.02, .55, .20), Emission_Strength=1.1 * on)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.075, depth=.30, location=(x, y, z + .235), rotation=(math.pi / 2, 0, a + math.pi / 2)); o = bpy.context.object; o.data.materials.append(g.m); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(x, y, z + .225), plane_no=(0, 0, 1), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT'); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .008; bpy.ops.object.shade_smooth_by_angle(angle=.7)
    if on: light('AREA', (x, y, z + .226), (x, y, 0), 4.2 * on, (1, .72, .38), .24, size_y=.08); light('POINT', (x, y, z + .18), None, 1.5 * on, (1, .66, .32), .04)
def sconce(at, facing, on=1.0, col=(1, .62, .28)):
    fx, fy = facing; x, y, z = at; b = K.brass(.4); ball((x + fx * .01, y + fy * .01, z), .055, b, (1 if fx == 0 else .35, 1 if fy == 0 else .35, 1.5)); tube([[(x, y, z), (x + fx * .10, y + fy * .10, z - .03), (x + fx * .13, y + fy * .13, z + .05)]], .010, b); s = K.glow(col, 5.5 * on) if on else K.paint((.5, .42, .30), .5); lathe((x + fx * .13, y + fy * .13, z + .05), [(.028, 0), (.048, .035), (.062, .10), (.066, .13)], s)
    if on: light('POINT', (x + fx * .17, y + fy * .17, z + .15), None, 13 * on, col, .06)
def pigeonholes(x, y, z, w, h, nx, nz):
    d, br = wood((.40, .24, .15)), K.brass(.3); box((x, y, z), (.03, w, h), d); g = random.Random(4)
    for i in range(nx + 1): box((x + .07, y - w / 2 + w * i / nx, z), (.14, .018, h), d)
    for j in range(nz + 1): box((x + .07, y, z - h / 2 + h * j / nz), (.14, w, .018), d)
    for i in range(nx):
        for j in range(nz):
            Y, Zz = y - w / 2 + w * (i + .5) / nx, z - h / 2 + h * (j + .5) / nz
            if g.random() < .62: tube([[(x + .145, Y, Zz + .055), (x + .150, Y + g.uniform(-.006, .006), Zz + .02), (x + .150, Y + g.uniform(-.01, .01), Zz - .02)]], .006, br); box((x + .150, Y, Zz - .035), (.010, .034, .050), K.paint(g.choice([(.45, .03, .03), (.42, .26, .08), (.08, .16, .12)]), .3), (g.uniform(-12, 12), 0, 0), .004)
            if g.random() < .35: box((x + .07, Y, Zz - .03), (.10, .085, .004), K.paint((.75, .68, .52), .8, 0), (g.uniform(-25, 25), 0, 0), 0)
def glassdoor(x, y, w, h, storm=1.0):
    d, br = wood((.36, .20, .12)), K.brass(.35); gl = K.G('pane'); n = gl.noise(34, 2); gl.set(Base_Color=(.85, .95, 1), Transmission_Weight=1., Roughness=gl.ramp(gl.noise(5, 4), (.4, .02), (.62, .10)), IOR=1.12); gl.bump(gl.math('MAXIMUM', W_.wet(gl), gl.math('MULTIPLY', gl.ramp(n, (.56, 0.), (.66, 1.)), .4)), .6, .006)
    box((x, y, h + .06), (w * 2 + .30, .16, .12), d); [box((x + s * (w + .09), y, h / 2), (.16, .16, h), d) for s in (-1, 1)]
    for s in (-1, 1):
        cx = x + s * w / 2
        for dx in (-1, 1): box((cx + dx * (w / 2 - .055), y, h / 2), (.10, .07, h - .02), d)
        for z, q in ((.14, .26), (h - .06, .10), (h * .50, .055)): box((cx, y, z), (w - .12, .06, q), d)
        box((cx, y, h / 2), (w - .16, .012, h - .2), gl.m, bevel=0); box((cx, y, h / 2), (.030, .035, h - .2), d); tube([[(cx - s * (w / 2 - .06), y - .05, h * .38), (cx - s * (w / 2 - .06), y - .10, h * .42), (cx - s * (w / 2 - .06), y - .10, h * .60), (cx - s * (w / 2 - .06), y - .05, h * .64)]], .012, br)
def stairs(x, y, w, n=12, rise=.15, run=.24, mat=None):
    """Climbs away from the camera, along +Y."""
    d, dd, br = wood((.44, .27, .17)), wood((.26, .15, .10)), K.brass(.4); cp = mat or carpet()
    for i in range(n):
        box((x, y + i * run + run / 2, (i + .5) * rise), (w, run, rise), dd, bevel=0); box((x, y + i * run + run / 2 - .012, (i + 1) * rise), (w, run + .03, .030), d, bevel=.010); box((x, y + i * run + run / 2 - .016, (i + 1) * rise + .010), (w * .62, run + .036, .026), cp, bevel=.010); box((x, y + i * run - .008, (i + .5) * rise), (w * .62, .016, rise), cp, bevel=0); cyl((x, y + i * run + .015 , (i + 1) * rise - rise + .035), .008, w * .66, br, (0, 90, 0))
    for s in (-1, 1):
        X = x + s * (w / 2 - .06); prof = [(.022, 0), (.034, .02), (.018, .06), (.032, .16), (.036, .22), (.018, .34), (.015, .42), (.026, .46), (.020, .50)]
        for i in range(n): lathe((X, y + i * run + run / 2, (i + 1) * rise), prof, d, 16)
        tube([[(X, y - .06, .66), (X, y + .05, .70), (X, y + run / 2 + .1, rise + .55), (X, y + n * run, n * rise + .52)]], .036, d); lathe((X, y - .05, 0), [(.075, 0), (.075, .12), (.05, .15), (.062, .35), (.05, .55), (.075, .62), (.075, .74), (.04, .78), (.0, .79)], d); ball((X, y - .05, .85), .070, br)
def trolley(at, turn=0):
    """The luggage cart: brass birdcage, red deck, cases with a past."""
    before = set(bpy.data.objects); b = K.brass(.25); red = K.cloth('velour_velvet', (.36, .02, .025), .3, .4, .9, .5, .5); L, W, H = .92, .52, 1.42
    box((0, 0, .19), (L, W, .06), b, bevel=.025); box((0, 0, .226), (L - .06, W - .06, .02), red, bevel=.008)
    for s in (-1, 1):
        for q in (-1, 1): cyl((s * L * .40, q * W * .38, .075), .072, .045, K.paint((.02, .018, .016), .5, 0), (90, 0, 0)); cyl((s * L * .40, q * W * .38, .075), .030, .050, b, (90, 0, 0)); cyl((s * L * .40, q * W * .38, .15), .012, .06, b)
        X = s * (L / 2 - .04); tube([[(X, -W * .44, .2), (X, -W * .44, H * .72), (X * .96, -W * .30, H * .93), (X * .9, 0, H)], [(X, W * .44, .2), (X, W * .44, H * .72), (X * .96, W * .30, H * .93), (X * .9, 0, H)], [(X * .9, 0, H), (0, 0, H + .03)]], .017, b); ball((X * .9, 0, H + .01), .032, b)
    tube([[(-L / 2 + .06, 0, H - .035), (L / 2 - .06, 0, H - .035)]], .012, b); c = K.cloth('fabric_leather_01' if False else 'brown_leather', (.55, .30, .16), .4, .5, .45, 0, .6); g = K.cloth('brown_leather', (.10, .20, .17), .4, .5, .5, 0, .6); t = K.cloth('quatrefoil_jacquard_fabric', (.55, .36, .18), .16, .5, .8, .1, .5)
    def case(at, sz, m, rot): 
        e = bpy.data.objects.new('case', None); bpy.context.scene.collection.objects.link(e); e.location = at; e.rotation_euler = G.rad(rot); x, y, z = sz; ps = [box((0, 0, 0), sz, m, bevel=.022), box((0, 0, 0), (x + .006, y + .006, .010), K.paint((.03, .02, .015), .5), bevel=0)]
        for sx in (-1, 1): ps += [box((sx * x * .28, 0, 0), (.035, y + .010, z + .010), K.paint((.09, .045, .02), .5), bevel=.004), box((sx * x * .28, -y / 2 - .008, z * .10), (.045, .012, .040), b, bevel=.004)]
        ps.append(tube([[(-.05, -y / 2 - .005, .01), (-.04, -y / 2 - .040, .01), (.04, -y / 2 - .040, .01), (.05, -y / 2 - .005, .01)]], .009, K.paint((.09, .045, .02), .5)))
        for p in ps: p.parent = e
    case((-.03, .0, .345), (.72, .44, .21), g, (0, 0, 2)); case((-.10, .01, .535), (.52, .38, .155), c, (0, 0, -7)); case((.24, .02, .53), (.15, .33, .15), t, (0, 0, 6)); case((-.12, .0, .665), (.38, .30, .10), t, (0, 0, 12)); tube([[(.10, -.02, H - .05), (.10, -.02, H - .11)]], .006, b); coat = K.cloth('poly_wool_herringbone', (.24, .19, .14), .28, .6); import sculpt as S, puppets as U
    U.mesh('coat', S.make(lambda P: S.smin(S.cap(P, (-.12, 0, H - .15), (.12, 0, H - .15), .035), S.smax(S.box(P, (0, 0, H - .42), (.17, .055, .28), .05), -1 + 0 * P[..., 0], .01), .05) + S.lumps(P, .010, 17, 3) + .006 * __import__('numpy').sin(P[..., 0] * 70), (-.26, -.14, H - .78), (.26, .14, H - .06), .007), coat, None, (.10, .0, 0)).rotation_euler.z = math.radians(74)
    e = bpy.data.objects.new('trolley', None); bpy.context.scene.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in before and o is not e and o.parent is None: o.parent = e
    e.location = at; e.rotation_euler.z = math.radians(turn); return e
def lobby(lightning=0, chand=1.0, doors=True):
    X0, X1, Y1, H = -3.4, 3.4, 6.2, 3.7; pap = damask(); box((0, Y1 / 2 - .8, -.05), (X1 - X0, Y1 + 2, .1), checker(), bevel=0); box((.25, 2.6, .008), (1.35, 7.2, .02), carpet(), bevel=.008); [box((.25 + s * .60, 2.6, .012), (.045, 7.2, .02), K.cloth('velour_velvet', (.45, .27, .07), .3, .5, .9, .4, .5), bevel=.006) for s in (-1, 1)]
    wall((X0, -1.6), (X0, Y1), H, pap, facing=-1); wall((X1, -1.6), (X1, Y1), H, pap, facing=1); wall((X0, Y1), (-.98, Y1), H, pap, facing=-1); wall((1.48, Y1), (X1, Y1), H, pap, facing=-1); box((.25, Y1 + .05, 3.2), (2.6, .1, 1.1), pap, bevel=0); box((0, Y1 / 2 - .8, H + .05), (X1 - X0, Y1 + 2, .1), K.paint((.30, .26, .20), .8, 0), bevel=0)
    for i in range(1, 5): box((0, i * 1.45 - .6, H - .08), (X1 - X0, .20, .18), wood((.30, .18, .12)))
    if doors:
        glassdoor(.25, Y1 - .02, 1.02, 2.45); word('THE BELVEDERE GRAND', (.25, Y1 - .10, 2.86), .20, K.brass(.2), 0, extrude=.012); light('AREA', (.25, Y1 + 1.6, 2.2), (.25, 3.0, .2), 110 + 1500 * lightning, (.32, .52, 1), 2.0); light('AREA', (.9, Y1 + 2.6, 3.2), (.2, 2.4, .0), 80 + 900 * lightning, (.42, .62, 1), .8); box((.25, Y1 + 4.0, 1.5), (9, .05, 6), W_.night('X', -1.4, 3.6, .8 + 9 * lightning, .60, 4.6, lift=1.5), bevel=0); box((.25, Y1 + 1.8, -.06), (6, 3.6, .1), checker(wet=1), bevel=0)
        for s in (-1, 1): sconce((.25 + s * 1.52, Y1, 1.95), (0, -1), .55)
    # reception, along the left
    d, dk, br = wood((.50, .30, .19)), wood((.30, .17, .11)), K.brass(.3); yc = 3.0; box((-2.02, yc, .50), (.50, 2.7, 1.0), d); box((-1.98, yc, 1.02), (.66, 2.86, .06), dk, bevel=.016); box((-1.74, yc, .06), (.05, 2.74, .12), br); 
    for i in range(5): box((-1.762, yc - 1.08 + i * .54, .55), (.022, .44, .66), d, bevel=.012); box((-1.752, yc - 1.08 + i * .54, .55), (.022, .30, .50), dk, bevel=.014)
    tube([[(-1.64, yc - 1.42, .20), (-1.60, yc - 1.42, .20), (-1.60, yc + 1.42, .20), (-1.64, yc + 1.42, .20)]], .018, br); pigeonholes(X0 + .04, yc, 1.86, 2.3, 1.15, 13, 6); word('RECEPTION', (X0 + .08, yc, 2.62), .17, br, 90, extrude=.010); bankers((-1.92, yc - .95, 1.05), 90); bankers((-1.92, yc + 1.00, 1.05), 90)
    lathe((-1.80, yc + .28, 1.05), [(.0, 0), (.055, 0), (.055, .010), (.050, .014), (.046, .034), (.026, .052), (.006, .056), (.006, .066), (0, .067)], br); box((-1.95, yc - .38, 1.062), (.34, .46, .030), K.cloth('brown_leather', (.28, .05, .04), .4), (0, 0, 5)); box((-1.95, yc - .38, 1.082), (.30, .42, .016), K.paint((.72, .64, .47), .8, 0), (0, 0, 5), .003)
    prop('CashRegister_01', (-2.0, yc + .66, 1.05), 90, height=.42); stairs(2.42, 3.1, 1.55, 13); prop('vintage_grandfather_clock_01', (-1.32, Y1 - .26, 0), 0, height=2.1); prop('pachira_aquatica_01', (1.38, 5.6, 0), 30, height=1.55); prop('fancy_picture_frame_01', (X1 - .05, 1.7, 1.55), -90, height=.95); prop('Sofa_01', (2.72, .75, 0), -90, height=.88); prop('vintage_suitcase', (1.25, 4.35, .02), 24, height=.42); prop('potted_plant_02', (-2.95, .55, 0), 10, height=1.0)
    ch = prop('Chandelier_01', (.25, 2.9, 2.28), 12, height=1.30); [light('POINT', (.25 + .34 * math.cos(a), 2.9 + .34 * math.sin(a), 2.72), None, 16 * chand, (1, .60, .26), .05) for a in (.4, 2.5, 4.6)]; sconce((X1, 2.55, 1.95), (-1, 0), 1.6); sconce((X0, 1.2, 1.95), (1, 0), 1.5); sconce((X0, 4.9, 1.95), (1, 0), 1.6); light('AREA', (X0 + .9, yc, 3.2), (X0, yc, 1.8), 46, (1, .66, .34), 1.6, size_y=.3); light('AREA', (2.4, 3.2, 3.4), (2.4, 5.0, .9), 60, (1, .56, .30), .7)
