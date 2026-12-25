"""The materials of a puppet workshop: fingerprinted clay, real cloth blown up to puppet scale, wool, brass, wax, glass beads.
Everything is laid on in object space, so nothing swims when a puppet moves."""
import math
from pathlib import Path
import bpy
T = Path(__file__).resolve().parent / 'assets' / 'textures'; C = {}
def cached(fn):
    def f(*a, **k):
        key = fn.__name__ + repr(a) + repr(sorted(k.items()))
        if key not in C: C[key] = fn(*a, **k)
        return C[key]
    return f
class G:
    """A tiny shader builder: numbers and sockets both work everywhere."""
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.nt = s.m.node_tree; s.b = s.nt.nodes['Principled BSDF']; s.P = s.n('TexCoord').outputs['Object']
    def n(s, t, _in=None, **k):
        n = s.nt.nodes.new('ShaderNode' + t)
        for a, v in k.items(): setattr(n, a, v)
        for a, v in (_in or {}).items(): s.put(v, n.inputs[a])
        return n
    def put(s, v, i):
        if hasattr(v, 'links'): s.nt.links.new(v, i)
        else: i.default_value = (*v, 1) if hasattr(v, '__len__') and len(v) == 3 and i.type == 'RGBA' else v
    def set(s, **k):
        for a, v in k.items(): s.put(v, s.b.inputs[a.replace('_', ' ')])
    def math(s, op, *a): n = s.n('Math', operation=op); [s.put(v, i) for v, i in zip(a, n.inputs)]; return n.outputs[0]
    def vec(s, op, *a, scale=None):
        n = s.n('VectorMath', operation=op); [s.put(v, i) for v, i in zip(a, n.inputs)]
        if scale is not None: s.put(scale, n.inputs['Scale'])
        return n.outputs['Value'] if op in ('DISTANCE', 'LENGTH', 'DOT_PRODUCT') else n.outputs[0]
    def noise(s, scale, detail=4, rough=.55, at=None, dist=0): return s.n('TexNoise', {'Vector': at or s.P, 'Scale': scale, 'Detail': detail, 'Roughness': rough, 'Distortion': dist}).outputs['Fac']
    def ramp(s, f, *stops):
        n = s.n('ValToRGB', {'Fac': f}); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for x, (p, c) in zip(e, stops): x.position = p; x.color = (c, c, c, 1) if not hasattr(c, '__len__') else (*c, 1)
        return n.outputs[0]
    def mix(s, a, b, f, blend='MIX'): n = s.n('Mix', data_type='RGBA', blend_type=blend); s.put(f, n.inputs[0]); s.put(a, n.inputs[6]); s.put(b, n.inputs[7]); return n.outputs[2]
    def bump(s, h, strength=.4, dist=.003, after=None):
        n = s.n('Bump', {'Height': h, 'Strength': strength, 'Distance': dist})
        if after: s.nt.links.new(after, n.inputs['Normal'])
        s.nt.links.new(n.outputs[0], s.b.inputs['Normal']); return n.outputs[0]
    def prints(s, scale=13, ridges=1500):
        """Fingerprints: every cell has its own whorl, and they fade in and out."""
        w = s.vec('ADD', s.P, s.vec('SCALE', s.n('TexNoise', {'Vector': s.P, 'Scale': 9}).outputs['Color'], scale=.05)); v = s.n('TexVoronoi', {'Vector': w, 'Scale': scale}); d = s.math('ADD', v.outputs['Distance'], s.math('MULTIPLY', s.noise(24, 2), .30))
        return s.math('MULTIPLY', s.math('SINE', s.math('MULTIPLY', d, ridges / scale)), s.ramp(s.noise(11, 2), (.42, 0.), (.62, 1.)))
@cached
def clay(name, col=None, rough=.5, sss=.22, prints=.7, wet=0, tint=(1, 1, 1), dead=0):
    g = G('clay ' + name); c = g.n('Attribute', attribute_name='col').outputs['Color'] if col is None else col; dirt = g.ramp(g.noise(14, 6, .7), (.3, .80), (.7, 1.06)); c = g.mix(c, dirt, 1., 'MULTIPLY'); c = g.mix(c, tint, 1., 'MULTIPLY'); blot = g.ramp(g.noise(8.5, 5, .62, dist=.6), (.34, 0.), (.66, 1.))
    c = g.mix(c, g.mix((1.10, .93, .90), (.92, 1.0, 1.04), blot), .85, 'MULTIPLY') if not dead else g.mix(c, g.mix((1.10, 1.02, .86), (.70, .84, .90), blot), .9, 'MULTIPLY')
    if dead: # what the water leaves behind: veins under the skin, and bruised patches
        v = g.math('MAXIMUM', g.ramp(g.math('ABSOLUTE', g.math('SUBTRACT', g.noise(7.5, 3, .5, dist=1.1), .5)), (.004, 1.), (.026, 0.)), g.math('MULTIPLY', g.ramp(g.math('ABSOLUTE', g.math('SUBTRACT', g.noise(17, 3, .5, dist=1.3), .5)), (.004, 1.), (.030, 0.)), .6)); c = g.mix(c, (.16, .20, .27), g.math('MULTIPLY', g.math('MULTIPLY', v, g.ramp(g.noise(5, 3), (.42, .08), (.60, 1.))), .42)); c = g.mix(c, (.23, .12, .17), g.ramp(g.noise(4.2, 4, .6, dist=.4), (.60, 0.), (.74, .38)))
    g.set(Base_Color=c, Roughness=g.math('ADD', rough - .08, g.math('MULTIPLY', g.noise(40, 5), .16)), Subsurface_Weight=sss, Subsurface_Radius=(1, .35, .2), Subsurface_Scale=.012, Specular_IOR_Level=.4, Coat_Weight=wet, Coat_Roughness=.12)
    h = g.math('ADD', g.math('MULTIPLY', g.prints(), .15 * prints), g.math('ADD', g.math('MULTIPLY', g.noise(48, 3), 1.4), g.math('MULTIPLY', g.noise(380, 2), .16))); g.bump(h, .5, .0028); return g.m
@cached
def cloth(tex, tint=(1, 1, 1), scale=.35, bump=.6, rough=None, sheen=.25, grey=0, stain=None):
    """Real fabric at puppet scale: the weave is far too big, which is what says 'miniature'."""
    g = G('cloth ' + tex); mp = g.n('Mapping', {'Vector': g.P, 'Scale': (1 / scale,) * 3}).outputs[0]
    def img(n, data=True):
        p = T / tex / f'{n}.jpg'
        if not p.exists(): return None
        i = g.n('TexImage', {'Vector': mp}, projection='BOX', projection_blend=.25); i.image = bpy.data.images.load(str(p), check_existing=True)
        if data: i.image.colorspace_settings.name = 'Non-Color'
        return i.outputs[0]
    c = img('diff', False)
    if grey: c = g.ramp(g.n('RGBToBW', {'Color': c}).outputs[0], (0, .25), (grey, 1.0))
    c = g.mix(g.mix(c, tint, 1., 'MULTIPLY'), g.ramp(g.noise(9, 5, .7), (.3, .62), (.7, 1.1)), 1., 'MULTIPLY')
    if stain: at, r = stain; d = g.math('SUBTRACT', g.math('ADD', r, g.math('MULTIPLY', g.math('SUBTRACT', g.noise(20, 5, .7), .5), r * 1.6)), g.vec('DISTANCE', g.P, at)); f = g.ramp(g.math('MULTIPLY', d, 30), (0, 0.), (.25, 1.)); c = g.mix(c, (.13, .004, .004), f)
    r = rough if rough is not None else (img('rough') or .8); g.set(Base_Color=c, Roughness=r, Sheen_Weight=sheen, Sheen_Roughness=.4, Sheen_Tint=tint); h = img('disp') or g.noise(300, 2)
    if tex in ('rough_linen', 'terry_cloth'): h = g.math('SUBTRACT', h, g.math('MULTIPLY', g.math('MULTIPLY', g.ramp(g.math('ABSOLUTE', g.math('SUBTRACT', g.noise(5.5, 3, .5, dist=.9), .5)), (0, 1.), (.07, 0.)), g.ramp(g.noise(3.1, 2), (.40, 0.), (.60, 1.))), 1.5)) # it has been slept in
    g.bump(g.math('ADD', h, g.math('MULTIPLY', g.noise(14, 2), .35)), bump, .0035); return g.m
@cached
def wool(col, light=1.5):
    g = G('wool'); st = g.n('TexNoise', {'Vector': g.n('Mapping', {'Vector': g.P, 'Scale': (420, 420, 60)}).outputs[0], 'Scale': 1, 'Detail': 6}).outputs['Fac']; g.set(Base_Color=g.ramp(st, (.3, tuple(x * .35 for x in col)), (.72, tuple(min(1, x * light) for x in col))), Roughness=.75, Sheen_Weight=.35, Sheen_Tint=col); g.bump(st, .9, .003); return g.m
@cached
def brass(tarnish=.5, col=(.72, .43, .13)):
    g = G('brass'); n = g.noise(18, 6, .7); g.set(Base_Color=g.ramp(n, (.35, tuple(x * .30 for x in col)), (.35 + tarnish * .5, col)), Metallic=1., Roughness=g.ramp(n, (.3, .55), (.7, .20))); g.bump(g.noise(70, 3), .15, .002); return g.m
@cached
def paint(col, rough=.35, coat=.3, chips=0, under=(.10, .06, .035)):
    g = G('paint'); c = g.mix(col, g.ramp(g.noise(7, 6, .7), (.3, .7), (.7, 1.08)), 1., 'MULTIPLY')
    if chips: c = g.mix(c, under, g.ramp(g.noise(26, 8, .75), (.62 - chips * .1, 0.), (.64 - chips * .1, 1.)))
    g.set(Base_Color=c, Roughness=rough, Coat_Weight=coat, Coat_Roughness=.15); g.bump(g.math('ADD', g.noise(34, 4), g.math('MULTIPLY', g.noise(260, 2), .2)), .25, .003); return g.m
@cached
def teeth(col=(.78, .70, .52)): g = G('teeth'); g.set(Base_Color=g.mix(col, g.ramp(g.noise(60, 4), (.3, .6), (.7, 1.05)), 1., 'MULTIPLY'), Roughness=.25, Subsurface_Weight=.2, Subsurface_Scale=.006, Coat_Weight=.5); return g.m
@cached
def eyeball(iris=(.12, .05, .02), dead=0, size=.52):
    """A painted glass bead. The front of the bead is -Y."""
    g = G('eye'); u = g.n('SeparateXYZ', {'Vector': g.vec('NORMALIZE', g.P)}).outputs[1]; f = g.math('MULTIPLY', u, -1.); e = math.cos(size); p = math.cos(size * .46); wh = (.82, .79, .72) if not dead else (.66, .66, .52)
    c = g.ramp(f, (0, tuple(x * .6 for x in wh)), (e - .05, wh), (e - .008, tuple(x * .16 for x in iris)), (e + .02, iris), (p - .012, tuple(min(1, x * 1.9) for x in iris)), (p, (.003, .003, .003) if not dead else (.34, .36, .30)))
    if dead: v = g.ramp(g.math('ABSOLUTE', g.math('SUBTRACT', g.noise(55, 5, .6, dist=1.5), .5)), (0, 1.), (.035, 0.)); c = g.mix(c, (.32, .03, .02), g.math('MULTIPLY', v, .55))
    g.set(Base_Color=c, Roughness=.10, Coat_Weight=1., Coat_Roughness=.02, Specular_IOR_Level=.6); return g.m
@cached
def wax(col=(.16, .002, .003)): g = G('wax'); g.set(Base_Color=g.ramp(g.noise(20, 4), (.3, tuple(x * .4 for x in col)), (.7, col)), Roughness=.12, Coat_Weight=1., Coat_Roughness=.04, Subsurface_Weight=.2, Subsurface_Scale=.01); g.bump(g.noise(26, 3), .35, .004); return g.m
@cached
def glow(col, power): g = G('glow'); g.set(Base_Color=col, Emission_Color=col, Emission_Strength=power); return g.m
@cached
def thin(col=(.93, .98, 1), k=.10):
    """Glass and water you can see through however many of them stand behind each other."""
    g = G('thin'); g.set(Base_Color=(1, 1, 1), Metallic=1., Roughness=.02); t = g.m.node_tree; b = t.nodes['Principled BSDF']; tr = t.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*col, 1); lw = t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; mx = t.nodes.new('ShaderNodeMixShader'); f = g.math('ADD', g.math('MULTIPLY', lw.outputs['Facing'], .55), k); t.links.new(f, mx.inputs[0]); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(b.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0]); return g.m
@cached
def glass(col=(.9, 1, .95), rough=.02): g = G('glass'); g.set(Base_Color=col, Transmission_Weight=1., Roughness=rough, IOR=1.3); return g.m
