"""Materials: skin that has been cold for days, wet flesh, frost, cloth, blood, old metal. All procedural or Poly Haven (CC0)."""
from pathlib import Path
import bpy
T = Path(__file__).resolve().parent / 'assets' / 'textures'
C = {}
def new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def cached(fn):
    def f(*a, **k):
        key = fn.__name__ + repr(a) + repr(sorted(k.items()))
        if key not in C: C[key] = fn(*a, **k)
        return C[key]
    return f
def N(nt, t, **k):
    n = nt.nodes.new('ShaderNode' + t)
    for a, v in k.items():
        if a in n.inputs: n.inputs[a].default_value = v
        else: setattr(n, a, v)
    return n
def noise(nt, scale, detail=6, rough=.6, dist=0, w='Object'):
    c = N(nt, 'NewGeometry'); n = N(nt, 'TexNoise', Scale=scale, Detail=detail, Roughness=rough, Distortion=dist); nt.links.new(c.outputs['Position'], n.inputs['Vector']); return n
def ramp(nt, src, *stops):
    r = N(nt, 'ValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for x, (p, c) in zip(e, stops): x.position = p; x.color = (*c, 1) if len(c) == 3 else c
    nt.links.new(src, r.inputs['Fac']); return r
g = lambda v: (v, v, v)
def mix(nt, a, b, f, blend='MIX'):
    m = N(nt, 'Mix'); m.data_type = 'RGBA'; m.blend_type = blend
    for s, v in ((m.inputs[6], a), (m.inputs[7], b), (m.inputs[0], f)):
        if hasattr(v, 'name') and hasattr(v, 'links'): nt.links.new(v, s)
        else: s.default_value = (*v, 1) if hasattr(v, '__len__') and len(v) == 3 else v
    return m.outputs[2]
def math(nt, op, a, b=0, c=0):
    m = N(nt, 'Math'); m.operation = op
    for s, v in zip(m.inputs, (a, b, c)):
        if hasattr(v, 'links'): nt.links.new(v, s)
        else: s.default_value = v
    return m.outputs[0]
def spots(nt, blood):
    """1 inside any of the blood balls ((x, y, z), radius), with ragged, dripping edges."""
    p = N(nt, 'NewGeometry').outputs['Position']; n = noise(nt, 14, 8, .7).outputs['Fac']; tot = None
    for at, r in blood:
        d = N(nt, 'VectorMath'); d.operation = 'DISTANCE'; nt.links.new(p, d.inputs[0]); d.inputs[1].default_value = at
        x = math(nt, 'SUBTRACT', math(nt, 'ADD', r, math(nt, 'MULTIPLY', math(nt, 'SUBTRACT', n, .5), r * 2.6)), d.outputs['Value'])
        x = N(nt, 'Clamp'); nt.links.new(math(nt, 'MULTIPLY', math(nt, 'SUBTRACT', math(nt, 'ADD', r, math(nt, 'MULTIPLY', math(nt, 'SUBTRACT', n, .5), r * 2.6)), d.outputs['Value']), 40 / max(r * 6, .6)), x.inputs[0])
        tot = x.outputs[0] if tot is None else math(nt, 'MAXIMUM', tot, x.outputs[0])
    return tot
def frosting(nt, b, col, amount, rough):
    """White rime where the surface faces up, and along every wrinkle."""
    nr = N(nt, 'NewGeometry'); z = N(nt, 'SeparateXYZ'); nt.links.new(nr.outputs['Normal'], z.inputs[0])
    n = math(nt, 'ADD', math(nt, 'MULTIPLY', noise(nt, 170, 6, .8).outputs['Fac'], .5), math(nt, 'MULTIPLY', noise(nt, 22, 6, .7).outputs['Fac'], .5))
    f = N(nt, 'Clamp'); nt.links.new(math(nt, 'MULTIPLY', math(nt, 'ADD', math(nt, 'ADD', math(nt, 'MULTIPLY', z.outputs[2], .38), math(nt, 'MULTIPLY', math(nt, 'SUBTRACT', n, .5), 2.6)), amount - .55), 1.3), f.inputs[0])
    return mix(nt, col, (.78, .84, .9), f.outputs[0]), f.outputs[0]
def finish(nt, b, col, rough, bump, frost, blood, wet, strength=.3, dist=.004):
    r = rough
    if blood:
        s = spots(nt, blood); bn = noise(nt, 30, 6).outputs['Fac']; bc = ramp(nt, bn, (.3, (.045, .001, .001)), (.7, (.16, .004, .003))).outputs[0]
        col = mix(nt, col, bc, s); r = math(nt, 'SUBTRACT', r, math(nt, 'MULTIPLY', s, .42))
    if frost:
        col, f = frosting(nt, b, col, frost, r); r = math(nt, 'MAXIMUM', r, math(nt, 'MULTIPLY', f, .8))
    if isinstance(col, tuple): b.inputs['Base Color'].default_value = (*col, 1)
    else: nt.links.new(col, b.inputs['Base Color'])
    nt.links.new(r, b.inputs['Roughness']) if hasattr(r, 'links') else setattr(b.inputs['Roughness'], 'default_value', r)
    if wet: b.inputs['Coat Weight'].default_value = wet; b.inputs['Coat Roughness'].default_value = .08
    bp = N(nt, 'Bump', Strength=strength, Distance=dist); nt.links.new(bump, bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])

@cached
def skin(name, col, frost=0, blood=(), wet=0, pale=0, marks=()):
    m, nt, b = new('skin' + name)
    lo = tuple(x * .72 for x in col); grey = (.40, .42, .44)
    base = tuple(x * (1 - pale) + k * pale for x, k in zip(col, grey)); low = tuple(x * (1 - pale) + k * .62 * pale for x, k in zip(lo, grey))
    n = noise(nt, 9, 8, .65).outputs['Fac']; c = ramp(nt, n, (.32, low), (.66, base)).outputs[0]
    red = ramp(nt, noise(nt, 5, 3).outputs['Fac'], (.5, g(0)), (.72, g(1))).outputs[0]
    c = mix(nt, c, tuple(x * y for x, y in zip(base, (1.12, .72, .68))) if not pale else (.30, .24, .33), math(nt, 'MULTIPLY', red, .55))
    if pale: # veins, and settled blood
        v = N(nt, 'TexVoronoi', Scale=16); v.feature = 'DISTANCE_TO_EDGE'; ge = N(nt, 'NewGeometry'); d = noise(nt, 12, 3); w = N(nt, 'VectorMath'); w.operation = 'ADD'; sc = N(nt, 'VectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = .09
        nt.links.new(d.outputs['Color'], sc.inputs[0]); nt.links.new(ge.outputs['Position'], w.inputs[0]); nt.links.new(sc.outputs[0], w.inputs[1]); nt.links.new(w.outputs[0], v.inputs['Vector'])
        ve = ramp(nt, v.outputs['Distance'], (0, g(1)), (.035, g(0))).outputs[0]; c = mix(nt, c, (.16, .17, .27), math(nt, 'MULTIPLY', ve, .5 * pale))
    pores = noise(nt, 420, 3, .5).outputs['Fac']; big = noise(nt, 60, 5, .6).outputs['Fac']; bump = math(nt, 'ADD', math(nt, 'MULTIPLY', pores, .5), big)
    if marks: # eyebrows, lips and a close beard, painted by where they sit on the unposed face
        ey, zf, hc, beard = marks; at = N(nt, 'Attribute'); at.attribute_name = 'rest'; sx = N(nt, 'SeparateXYZ'); nt.links.new(at.outputs['Vector'], sx.inputs[0]); X, Y, Z = sx.outputs; ax = math(nt, 'ABSOLUTE', X)
        A = lambda *q: math(nt, 'ADD', *q); S = lambda *q: math(nt, 'SUBTRACT', *q); M = lambda *q: math(nt, 'MULTIPLY', *q)
        def soft(d, w): r = N(nt, 'MapRange'); r.clamp = True; r.inputs['From Min'].default_value = 0; r.inputs['From Max'].default_value = w; r.interpolation_type = 'SMOOTHSTEP'; nt.links.new(d, r.inputs['Value']); return r.outputs[0]
        hx = N(nt, 'VectorMath'); hx.operation = 'MULTIPLY'; hx.inputs[1].default_value = (700, 700, 160); nt.links.new(at.outputs['Vector'], hx.inputs[0]); hn = N(nt, 'TexNoise', Scale=1, Detail=3); nt.links.new(hx.outputs[0], hn.inputs['Vector']); streak = ramp(nt, hn.outputs['Fac'], (.3, g(.6)), (.5, g(1))).outputs[0]
        off = S(ax, .034); arc = A(ey + .0265, S(M(off, .10), M(M(off, off), 14))); half = S(.0066, M(ax, .05))
        brow = M(M(soft(S(half, math(nt, 'ABSOLUTE', S(Z, arc))), .0035), soft(S(ax, .0125), .006)), M(soft(S(.056, ax), .012), math(nt, 'LESS_THAN', Y, -zf + .085)))
        k = M(M(brow, streak), .92)
        if beard:
            low = soft(S(ey - .052, A(Z, M(ax, -.55))), .012); chin = soft(S(Z, ey - .150), .012); fr = math(nt, 'LESS_THAN', Y, .02); lips = M(soft(S(.026, ax), .006), M(soft(S(Z, ey - .083), .004), soft(S(ey - .066, Z), .004)))
            bd = M(M(M(low, chin), fr), S(1, M(lips, .95))); fine = ramp(nt, noise(nt, 900, 2, .5).outputs['Fac'], (.38, g(.55)), (.6, g(1))).outputs[0]; k = math(nt, 'MAXIMUM', k, M(M(bd, fine), .94))
        c = mix(nt, c, hc, k)
    b.inputs['Subsurface Weight'].default_value = .16; b.inputs['Subsurface Radius'].default_value = (.9, .3, .15); b.inputs['Subsurface Scale'].default_value = .014
    b.inputs['Specular IOR Level'].default_value = .45
    finish(nt, b, c, .48 - wet * .2, bump, frost, blood, wet, .32, .0022); return m
@cached
def flesh(name='flesh', wet=1, dark=1.0, frost=0):
    m, nt, b = new(name); n = noise(nt, 26, 9, .68, .6).outputs['Fac']; f = noise(nt, 70, 5, .6, 1.2).outputs['Fac']
    c = ramp(nt, n, (.28, (.05 * dark, .002, .003)), (.5, (.24 * dark, .012, .010)), (.68, (.42 * dark, .07, .05)), (.82, (.62 * dark, .38, .22))).outputs[0]
    b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (1, .15, .08); b.inputs['Subsurface Scale'].default_value = .02
    finish(nt, b, c, .30, math(nt, 'ADD', n, math(nt, 'MULTIPLY', f, .6)), frost, (), wet, .8, .009); return m
@cached
def fat(): m, nt, b = new('fat'); n = noise(nt, 90, 6).outputs['Fac']; finish(nt, b, ramp(nt, n, (.35, (.34, .03, .02)), (.55, (.62, .40, .20)), (.8, (.72, .56, .32))).outputs[0], .3, n, 0, (), 1, .7, .004); return m
@cached
def lodger(frost=0):
    """The thing itself: drowned white, translucent, red underneath."""
    m, nt, b = new('lodger'); n = noise(nt, 12, 9, .7, .8).outputs['Fac']; w = N(nt, 'TexWave', Scale=6, Distortion=22, Detail=6); ge = N(nt, 'NewGeometry'); nt.links.new(ge.outputs['Position'], w.inputs['Vector'])
    c = ramp(nt, n, (.26, (.20, .02, .025)), (.44, (.46, .20, .17)), (.6, (.62, .50, .42)), (.8, (.74, .70, .62))).outputs[0]
    b.inputs['Subsurface Weight'].default_value = .5; b.inputs['Subsurface Radius'].default_value = (1, .25, .15); b.inputs['Subsurface Scale'].default_value = .035
    finish(nt, b, c, .28, math(nt, 'ADD', math(nt, 'MULTIPLY', w.outputs['Fac'], .4), n), frost, (), 1, .9, .012); return m
@cached
def bone(): m, nt, b = new('bone'); n = noise(nt, 30, 6).outputs['Fac']; finish(nt, b, ramp(nt, n, (.3, (.34, .10, .06)), (.55, (.72, .60, .42)), (.8, (.82, .74, .58))).outputs[0], .42, n, 0, (), .5, .3, .003); return m
@cached
def tooth(): m, nt, b = new('tooth'); b.inputs['Base Color'].default_value = (.62, .54, .38, 1); b.inputs['Roughness'].default_value = .25; return m
@cached
def eye(dead=False):
    m, nt, b = new('eye'); t = N(nt, 'TexCoord'); s = N(nt, 'SeparateXYZ'); nt.links.new(t.outputs['Object'], s.inputs[0]); L = N(nt, 'VectorMath'); L.operation = 'NORMALIZE'; nt.links.new(t.outputs['Object'], L.inputs[0]); nt.links.new(L.outputs[0], s.inputs[0])
    white = (.62, .58, .55) if not dead else (.55, .53, .50); iris = (.10, .045, .02) if not dead else (.36, .39, .42); pupil = (.002, .002, .002) if not dead else (.22, .24, .27)
    c = ramp(nt, s.outputs[2], (.0, (.45, .16, .13)), (.5, white), (.80, white), (.825, tuple(x * .3 for x in iris)), (.89, iris), (.945, iris), (.96, pupil)).outputs[0]
    nt.links.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .05 if not dead else .35; b.inputs['Coat Weight'].default_value = 1 if not dead else .2; return m
@cached
def cloth(name, col, frost=0, blood=(), wet=0, rough=.75, kind=''):
    m, nt, b = new('cloth' + name); n = noise(nt, 6, 8, .7).outputs['Fac']; w = noise(nt, 300, 2).outputs['Fac']
    c = ramp(nt, n, (.3, tuple(x * .42 for x in col)), (.62, col), (.85, tuple(min(1, x * 1.35 + .012) for x in col))).outputs[0]; h = math(nt, 'ADD', n, math(nt, 'MULTIPLY', w, .35)); st, di = .35, .004
    if kind:
        at = N(nt, 'Attribute'); at.attribute_name = 'rest'; sx = N(nt, 'SeparateXYZ'); nt.links.new(at.outputs['Vector'], sx.inputs[0]); x, y, z = sx.outputs
        ax = math(nt, 'ABSOLUTE', x); front = math(nt, 'LESS_THAN', y, 0)
        zip_ = math(nt, 'MULTIPLY', math(nt, 'LESS_THAN', ax, .005 if kind != 'oilskin' else .011), front)
        if kind == 'parka': # down-filled bands, sewn every eleven centimetres
            q = math(nt, 'POWER', math(nt, 'ABSOLUTE', math(nt, 'SINE', math(nt, 'MULTIPLY', z, 28.5))), .45); h = math(nt, 'ADD', math(nt, 'MULTIPLY', q, 2.2), math(nt, 'MULTIPLY', h, .7)); st, di = .9, .014
            c = mix(nt, c, tuple(v * .3 for v in col), math(nt, 'LESS_THAN', q, .35))
        if kind == 'oilskin':
            band = math(nt, 'LESS_THAN', math(nt, 'ABSOLUTE', math(nt, 'SUBTRACT', z, .28)), .025); c = mix(nt, c, (.5, .52, .5), band)
        if kind == 'blanket':
            band = math(nt, 'LESS_THAN', math(nt, 'ABSOLUTE', math(nt, 'SUBTRACT', math(nt, 'FRACT', math(nt, 'MULTIPLY', z, 4)), .5)), .08); c = mix(nt, c, (.35, .06, .04), band)
        else: c = mix(nt, c, tuple(v * .22 for v in col), zip_); h = math(nt, 'SUBTRACT', h, math(nt, 'MULTIPLY', zip_, .8))
    b.inputs['Sheen Weight'].default_value = .12; finish(nt, b, c, rough, h, frost, blood, wet * .6, st, di); return m
@cached
def knit(col, frost=0):
    m, nt, b = new('knit'); w = N(nt, 'TexWave', Scale=60, Distortion=2, Detail=2); ge = N(nt, 'NewGeometry'); nt.links.new(ge.outputs['Position'], w.inputs['Vector'])
    finish(nt, b, ramp(nt, w.outputs['Fac'], (.2, tuple(x * .45 for x in col)), (.8, col)).outputs[0], .95, w.outputs['Fac'], frost, (), 0, .8, .006); return m
@cached
def hair(col):
    m, nt, b = new('hair'); w = N(nt, 'TexNoise', Scale=1, Detail=8); ge = N(nt, 'NewGeometry'); mp = N(nt, 'Mapping'); mp.inputs['Scale'].default_value = (260, 260, 34); nt.links.new(ge.outputs['Position'], mp.inputs[0]); nt.links.new(mp.outputs[0], w.inputs['Vector'])
    finish(nt, b, ramp(nt, w.outputs['Fac'], (.3, tuple(x * .35 for x in col)), (.75, tuple(min(1, x * 1.6 + .01) for x in col))).outputs[0], .55, w.outputs['Fac'], 0, (), 0, 1, .012); return m
@cached
def rubber(): m, nt, b = new('rubber'); n = noise(nt, 20).outputs['Fac']; finish(nt, b, ramp(nt, n, (.3, (.006, .007, .008)), (.8, (.03, .03, .03))).outputs[0], .38, n, 0, (), 0, .1, .002); return m
@cached
def leather(): m, nt, b = new('leather'); n = noise(nt, 40).outputs['Fac']; finish(nt, b, ramp(nt, n, (.3, (.035, .018, .01)), (.8, (.11, .06, .03))).outputs[0], .6, n, 0, (), 0, .4, .002); return m
@cached
def ice(): m, nt, b = new('ice'); b.inputs['Base Color'].default_value = (.75, .88, .95, 1); b.inputs['Transmission Weight'].default_value = .9; b.inputs['Roughness'].default_value = .14; b.inputs['IOR'].default_value = 1.31; n = noise(nt, 12).outputs['Fac']; bp = N(nt, 'Bump', Strength=.5, Distance=.01); nt.links.new(n, bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); return m
@cached
def salt(): m, nt, b = new('salt'); n = noise(nt, 180, 4, .8).outputs['Fac']; b.inputs['Subsurface Weight'].default_value = .3; b.inputs['Subsurface Scale'].default_value = .01; finish(nt, b, ramp(nt, n, (.2, (.55, .54, .52)), (.8, (.86, .86, .85))).outputs[0], .5, n, 0, (), 0, 1, .012); return m
@cached
def pool(dark=.5, scale=1.0):
    m, nt, b = new('pool'); n = noise(nt, 4, 6).outputs['Fac']; nt.links.new(ramp(nt, n, (.3, (.02, .0005, .0005)), (.7, (.13 * dark * 2, .002, .002))).outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .06; b.inputs['Coat Weight'].default_value = 1; return m
@cached
def glow(col, power): m, nt, b = new('glow'); b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = power; b.inputs['Base Color'].default_value = (*col, 1); return m
@cached
def surface(tex, scale=1.0, tint=(1, 1, 1), frost=0, blood=(), wet=0, bump=.5, rough=None):
    """A Poly Haven surface laid on by position (box projection), `scale` metres per repeat."""
    m, nt, b = new(tex); ge = N(nt, 'NewGeometry'); mp = N(nt, 'Mapping'); mp.inputs['Scale'].default_value = (1 / scale,) * 3; nt.links.new(ge.outputs['Position'], mp.inputs[0])
    def img(n, data=False):
        p = T / tex / f'{n}.jpg'
        if not p.exists(): return None
        i = N(nt, 'TexImage'); i.image = bpy.data.images.load(str(p), check_existing=True); i.projection = 'BOX'; i.projection_blend = .2
        if data: i.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mp.outputs[0], i.inputs[0]); return i.outputs[0]
    c = mix(nt, img('diff'), tint, 1.0, 'MULTIPLY'); r = img('rough', True); h = img('disp', True) or noise(nt, 20).outputs['Fac']
    rr = rough if rough is not None else math(nt, 'MULTIPLY', N(nt, 'RGBToBW').outputs[0], 1) if r is None else math(nt, 'SUBTRACT', r, wet * .45)
    finish(nt, b, c, rr, h, frost, blood, wet * .5, bump, .015); return m
