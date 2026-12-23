"""Shared Blender building blocks for Canopy's sets: materials, asset import, scattering, the Gull, the cooler, camera, render.

Imported by render/scene.py inside Blender (blender -b -P render/scene.py -- ...). Units are metres, Z is up, and the
journey toward Itai runs along +X (screen left to right when the camera looks along +Y).
"""
import math
import random
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / 'assets'


# ---------------------------------------------------------------- scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transparent_max_bounces = 16
    sc.cycles.volume_bounces = 0
    sc.cycles.volume_step_rate = 4
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    return sc


def world_hdri(name, strength=1.0, rotation=0.0, tint=(1, 1, 1)):
    w = bpy.data.worlds.new('world')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    tex = nt.nodes.new('ShaderNodeTexEnvironment')
    tex.image = bpy.data.images.load(str(ASSETS / 'hdri' / f'{name}.exr'))
    mapping = nt.nodes.new('ShaderNodeMapping')
    mapping.inputs['Rotation'].default_value[2] = rotation
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1.0
    mix.inputs['B'].default_value = (*tint, 1)
    bg = nt.nodes.new('ShaderNodeBackground')
    bg.inputs['Strength'].default_value = strength
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(coord.outputs['Generated'], mapping.inputs['Vector'])
    nt.links.new(mapping.outputs['Vector'], tex.inputs['Vector'])
    nt.links.new(tex.outputs['Color'], mix.inputs['A'])
    nt.links.new(mix.outputs['Result'], bg.inputs['Color'])
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    return w


def sun(direction_deg=(0, 0), energy=4.0, color=(1, 0.8, 0.6), angle=1.5):
    """direction_deg = (elevation, azimuth): azimuth 0 = light travelling toward +X (coming from screen left)."""
    data = bpy.data.lights.new('sun', 'SUN')
    data.energy = energy
    data.color = color
    data.angle = math.radians(angle)
    ob = bpy.data.objects.new('sun', data)
    bpy.context.scene.collection.objects.link(ob)
    el, az = map(math.radians, direction_deg)
    # A sun shines along its local -Z. Point -Z along the travel direction.
    d = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), -math.sin(el)))
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob


def mist(size=(400, 400, 40), center=(0, 0, 10), density=0.004, color=(0.95, 0.85, 0.75), anisotropy=0.6):
    """A low volume box: aerial perspective, morning mist, god rays from the sun."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    ob = bpy.context.object
    ob.name = 'mist'
    ob.scale = size
    m = bpy.data.materials.new('mist')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    vol = nt.nodes.new('ShaderNodeVolumePrincipled')
    vol.inputs['Density'].default_value = density
    vol.inputs['Color'].default_value = (*color, 1)
    vol.inputs['Anisotropy'].default_value = anisotropy
    # Thicker near the ground: density falls off with height.
    geo = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeMapRange')
    ramp.inputs['From Min'].default_value = 0.0
    ramp.inputs['From Max'].default_value = 1.0
    ramp.inputs['To Min'].default_value = density * 3
    ramp.inputs['To Max'].default_value = density * 0.3
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(geo.outputs['Generated'], sep.inputs['Vector'])
    nt.links.new(sep.outputs['Z'], ramp.inputs['Value'])
    nt.links.new(ramp.outputs['Result'], vol.inputs['Density'])
    nt.links.new(vol.outputs['Volume'], out.inputs['Volume'])
    ob.data.materials.append(m)
    ob.visible_shadow = False
    return ob


# ---------------------------------------------------------------- materials
def mat_basic(name, color, rough=0.6, metal=0.0, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emission:
        b.inputs['Emission Color'].default_value = (*emission, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m


def mat_texture(name, tex, scale=1.0, tint=None, rough_mul=1.0, puddles=None):
    """A Poly Haven texture set (diff/nor/rough) on box-projected object coordinates.

    puddles: (coverage 0..1, colour) mixes in mirror-flat water wherever a noise field is low.
    """
    d = ASSETS / 'textures' / tex
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapping = nt.nodes.new('ShaderNodeMapping')
    mapping.inputs['Scale'].default_value = (scale, scale, scale)
    nt.links.new(coord.outputs['Object'], mapping.inputs['Vector'])

    def img(file, non_color=False):
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(str(d / file))
        n.projection = 'BOX'
        n.projection_blend = 0.3
        if non_color:
            n.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mapping.outputs['Vector'], n.inputs['Vector'])
        return n

    diff = img('diff.jpg')
    color_out = diff.outputs['Color']
    if tint:
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        mix.inputs['B'].default_value = (*tint, 1)
        nt.links.new(color_out, mix.inputs['A'])
        color_out = mix.outputs['Result']
    rough_out = None
    if (d / 'rough.jpg').exists():
        r = img('rough.jpg', True)
        mul = nt.nodes.new('ShaderNodeMath')
        mul.operation = 'MULTIPLY'
        mul.inputs[1].default_value = rough_mul
        nt.links.new(r.outputs['Color'], mul.inputs[0])
        rough_out = mul.outputs['Value']
    nor_out = None
    if (d / 'nor.jpg').exists():
        n = img('nor.jpg', True)
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(n.outputs['Color'], nm.inputs['Color'])
        nor_out = nm.outputs['Normal']

    if puddles:
        cover, water = puddles
        noise = nt.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 0.08
        noise.inputs['Detail'].default_value = 4
        noise.inputs['Roughness'].default_value = 0.55
        nt.links.new(coord.outputs['Object'], noise.inputs['Vector'])
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].position = 0.5 - cover * 0.18
        ramp.color_ramp.elements[1].position = 0.5 - cover * 0.18 + 0.03
        nt.links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
        # fac 0 = water, 1 = ground
        cmix = nt.nodes.new('ShaderNodeMix')
        cmix.data_type = 'RGBA'
        cmix.inputs['B'].default_value = (*water, 1)
        nt.links.new(ramp.outputs['Color'], cmix.inputs['Factor'])
        nt.links.new(color_out, cmix.inputs['A'])
        inv = nt.nodes.new('ShaderNodeInvert')
        nt.links.new(ramp.outputs['Color'], inv.inputs['Color'])
        nt.links.new(inv.outputs['Color'], cmix.inputs['Factor'])
        color_out = cmix.outputs['Result']
        rmix = nt.nodes.new('ShaderNodeMix')
        rmix.data_type = 'FLOAT'
        rmix.inputs['B'].default_value = 0.02
        nt.links.new(inv.outputs['Color'], rmix.inputs['Factor'])
        if rough_out:
            nt.links.new(rough_out, rmix.inputs['A'])
        else:
            rmix.inputs['A'].default_value = 0.8
        rough_out = rmix.outputs['Result']
        if nor_out:
            nmix = nt.nodes.new('ShaderNodeMix')
            nmix.data_type = 'VECTOR'
            geo = nt.nodes.new('ShaderNodeNewGeometry')
            nt.links.new(inv.outputs['Color'], nmix.inputs['Factor'])
            nt.links.new(nor_out, nmix.inputs[4])
            nt.links.new(geo.outputs['Normal'], nmix.inputs[5])
            nor_out = nmix.outputs[1]

    nt.links.new(color_out, b.inputs['Base Color'])
    if rough_out:
        nt.links.new(rough_out, b.inputs['Roughness'])
    if nor_out:
        nt.links.new(nor_out, b.inputs['Normal'])
    return m


def mat_water(name='water', color=(0.16, 0.1, 0.05), rough=0.04, wave=0.15):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = 0.6
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 0.6
    noise.inputs['Detail'].default_value = 8
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapping = nt.nodes.new('ShaderNodeMapping')
    mapping.inputs['Scale'].default_value = (0.3, 1.0, 1.0)  # stretched along the flow
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = wave
    nt.links.new(coord.outputs['Object'], mapping.inputs['Vector'])
    nt.links.new(mapping.outputs['Vector'], noise.inputs['Vector'])
    nt.links.new(noise.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


# ---------------------------------------------------------------- geometry helpers
def assign(ob, m):
    ob.data.materials.clear()
    ob.data.materials.append(m)
    return ob


def box(name, size, loc, mat=None, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = ob.modifiers.new('bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 2
    if mat:
        assign(ob, mat)
    return ob


def cylinder(name, r, depth, loc, mat=None, rot=(0, 0, 0), verts=24, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot, vertices=verts)
    ob = bpy.context.object
    ob.name = name
    if mat:
        assign(ob, mat)
    bpy.ops.object.shade_smooth()
    return ob


def ground(name, size, mat, loc=(0, 0, 0), cuts=0, bumps=0.0, seed=1):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    ob = bpy.context.object
    ob.name = name
    ob.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    if cuts:
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.subdivide(number_cuts=cuts)
        bpy.ops.object.mode_set(mode='OBJECT')
    if bumps:
        tex = bpy.data.textures.new(name + '_bumps', 'CLOUDS')
        tex.noise_scale = 12
        mod = ob.modifiers.new('bumps', 'DISPLACE')
        mod.texture = tex
        mod.strength = bumps
        mod.texture_coords = 'GLOBAL'
    assign(ob, mat)
    return ob


# ---------------------------------------------------------------- Poly Haven assets as reusable collections
_assets = {}


def asset(name):
    """Import a downloaded model once into a hidden collection; returns that collection for instancing."""
    if name in _assets:
        return _assets[name]
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / 'models' / name / f'{name}.gltf'))
    new = [o for o in bpy.data.objects if o not in before]
    col = bpy.data.collections.new('asset_' + name)
    for o in new:
        for c in o.users_collection:
            c.objects.unlink(o)
        col.objects.link(o)
    # Put the base of the model at the origin.
    meshes = [o for o in new if o.type == 'MESH']
    zmin = min((o.matrix_world @ Vector(c)).z for o in meshes for c in o.bound_box)
    for o in new:
        if o.parent is None:
            o.location.z -= zmin
    height = max((o.matrix_world @ Vector(c)).z for o in meshes for c in o.bound_box)
    col['height'] = height
    _assets[name] = col
    return col


def place(name, loc, height=None, scale=1.0, rot_z=None, rng=random):
    """Instance an asset at loc. height (metres) overrides scale."""
    col = asset(name)
    inst = bpy.data.objects.new(name, None)
    inst.instance_type = 'COLLECTION'
    inst.instance_collection = col
    s = (height / col['height']) if height else scale
    inst.scale = (s, s, s)
    inst.location = loc
    inst.rotation_euler[2] = rng.uniform(0, math.tau) if rot_z is None else rot_z
    bpy.context.scene.collection.objects.link(inst)
    return inst


def palm(loc, height=12.0, lean=0.12, rng=random):
    """A palm: a slim curved bark trunk crowned with a large fern (the asset library has no palms)."""
    if 'palm_bark' not in bpy.data.materials:
        mat_texture('palm_bark', 'bark_brown_02', scale=1.5, tint=(0.8, 0.75, 0.65))
    bark = bpy.data.materials['palm_bark']
    import bmesh
    curve = bpy.data.curves.new('palm', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = 0.18
    curve.bevel_resolution = 2
    sp = curve.splines.new('BEZIER')
    sp.bezier_points.add(1)
    a = rng.uniform(0, math.tau)
    top = Vector((math.cos(a) * lean * height, math.sin(a) * lean * height, height))
    sp.bezier_points[0].co = (0, 0, 0)
    sp.bezier_points[0].handle_left = (0, 0, -1)
    sp.bezier_points[0].handle_right = (0, 0, height * 0.4)
    sp.bezier_points[1].co = top
    sp.bezier_points[1].handle_left = top - Vector((top.x * 0.2, top.y * 0.2, height * 0.35))
    sp.bezier_points[1].handle_right = top + Vector((0, 0, 1))
    sp.bezier_points[0].radius = 1.3
    sp.bezier_points[1].radius = 0.8
    ob = bpy.data.objects.new('palm', curve)
    ob.location = loc
    curve.materials.append(bark)
    bpy.context.scene.collection.objects.link(ob)
    crown = place('fern_02', Vector(loc) + top - Vector((0, 0, 0.6)), height=height * 0.38, rng=rng)
    crown.scale = (crown.scale[0] * 1.6, crown.scale[1] * 1.6, crown.scale[2])
    return ob


def scatter(names, area, count, height=(4, 8), seed=0, avoid=None, z=0.0):
    """area = (xmin, xmax, ymin, ymax). avoid(x, y) -> True to skip a spot."""
    rng = random.Random(seed)
    made = 0
    tries = 0
    while made < count and tries < count * 20:
        tries += 1
        x, y = rng.uniform(area[0], area[1]), rng.uniform(area[2], area[3])
        if avoid and avoid(x, y):
            continue
        name = rng.choice(names)
        if name == 'palm':
            palm((x, y, z), height=rng.uniform(*height) * 0.7, rng=rng)
        else:
            place(name, (x, y, z), height=rng.uniform(*height), rng=rng)
        made += 1


# ---------------------------------------------------------------- recurring props (bible PROPS)
def gull(loc=(0, 0, 0), rot_z=0.0, door_open=True, wrecked=False):
    """THE GULL: 1960s high-wing bush plane, faded red and cream, red stripe, balloon tyres, GULL on the tail.

    Built along +X (nose at +X). Returns the parent empty.
    """
    cream = mat_basic('gull_cream', (0.78, 0.72, 0.6), rough=0.45)
    red = mat_basic('gull_red', (0.45, 0.05, 0.03), rough=0.5)
    dark = mat_basic('gull_dark', (0.03, 0.03, 0.03), rough=0.7)
    glass = mat_basic('gull_glass', (0.05, 0.07, 0.08), rough=0.05, metal=0.3)
    metal = mat_basic('gull_metal', (0.5, 0.5, 0.5), rough=0.35, metal=1.0)
    root = bpy.data.objects.new('gull', None)
    bpy.context.scene.collection.objects.link(root)
    parts = []

    # fuselage: lofted from cross-sections (x, half-width, half-height, centre height), boxy like a cabin bush plane
    import bmesh
    stations = [(-3.9, 0.05, 0.08, 1.98), (-3.3, 0.16, 0.22, 1.92), (-2.4, 0.28, 0.36, 1.84), (-1.2, 0.44, 0.54, 1.7),
                (-0.2, 0.55, 0.7, 1.62), (1.0, 0.58, 0.76, 1.6), (2.2, 0.57, 0.7, 1.56), (2.9, 0.52, 0.58, 1.5),
                (3.4, 0.46, 0.5, 1.48), (3.85, 0.36, 0.4, 1.48)]
    seg = 40
    bm = bmesh.new()
    rings = []
    for x, w, h, zc in stations:
        ring = []
        for i in range(seg):
            a_ = i / seg * math.tau
            c, s_ = math.cos(a_), math.sin(a_)
            # superellipse: flatter sides and roof than a tube
            y = w * math.copysign(abs(c) ** 0.7, c)
            z = zc + h * math.copysign(abs(s_) ** 0.7, s_)
            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(seg):
            bm.faces.new((r0[i], r0[(i + 1) % seg], r1[(i + 1) % seg], r1[i]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    me = bpy.data.meshes.new('fuselage')
    bm.to_mesh(me)
    bm.free()
    fus = bpy.data.objects.new('fuselage', me)
    bpy.context.scene.collection.objects.link(fus)
    for poly in me.polygons:
        poly.use_smooth = True
    sub = fus.modifiers.new('sub', 'SUBSURF')
    sub.levels = sub.render_levels = 1
    # paint: cream, a red band low on the side, red nose, dark cabin windows; all from object position
    paint = bpy.data.materials.new('gull_paint')
    paint.use_nodes = True
    nt = paint.node_tree
    bsdf = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])

    def band(src, lo, hi):
        g1 = nt.nodes.new('ShaderNodeMath'); g1.operation = 'GREATER_THAN'; g1.inputs[1].default_value = lo
        l1 = nt.nodes.new('ShaderNodeMath'); l1.operation = 'LESS_THAN'; l1.inputs[1].default_value = hi
        m = nt.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY'
        nt.links.new(src, g1.inputs[0]); nt.links.new(src, l1.inputs[0])
        nt.links.new(g1.outputs[0], m.inputs[0]); nt.links.new(l1.outputs[0], m.inputs[1])
        return m.outputs[0]

    def mul(a_, b_):
        m = nt.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY'
        nt.links.new(a_, m.inputs[0]); nt.links.new(b_, m.inputs[1]); return m.outputs[0]

    def mx(fac, a_, b_):
        m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'
        nt.links.new(fac, m.inputs['Factor'])
        if isinstance(a_, tuple): m.inputs['A'].default_value = (*a_, 1)
        else: nt.links.new(a_, m.inputs['A'])
        m.inputs['B'].default_value = (*b_, 1)
        return m.outputs['Result']

    cream_c, red_c, glass_c = (0.74, 0.68, 0.56), (0.42, 0.05, 0.03), (0.02, 0.025, 0.03)
    stripe = mul(band(sep.outputs['Z'], 1.38, 1.5), band(sep.outputs['X'], -3.6, 3.0))
    nose = band(sep.outputs['X'], 3.05, 9)
    red_f = nt.nodes.new('ShaderNodeMath'); red_f.operation = 'MAXIMUM'
    nt.links.new(stripe, red_f.inputs[0]); nt.links.new(nose, red_f.inputs[1])
    window = mul(band(sep.outputs['X'], 0.15, 2.55), band(sep.outputs['Z'], 1.85, 2.25))
    col = mx(red_f.outputs[0], cream_c, red_c)
    col = mx(window, col, glass_c)
    grime = nt.nodes.new('ShaderNodeTexNoise'); grime.inputs['Scale'].default_value = 5; grime.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Object'], grime.inputs['Vector'])
    gm = nt.nodes.new('ShaderNodeMix'); gm.data_type = 'RGBA'; gm.blend_type = 'MULTIPLY'; gm.inputs['Factor'].default_value = 0.4
    nt.links.new(col, gm.inputs['A']); nt.links.new(grime.outputs['Color'], gm.inputs['B'])
    nt.links.new(gm.outputs['Result'], bsdf.inputs['Base Color'])
    rough = nt.nodes.new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value = 0.45; rough.inputs['To Max'].default_value = 0.04
    nt.links.new(window, rough.inputs['Value'])
    nt.links.new(rough.outputs['Result'], bsdf.inputs['Roughness'])
    assign(fus, paint)
    parts.append(fus)
    spinner = cylinder('spinner', 0.18, 0.4, (4.05, 0, 1.48), metal, rot=(0, math.pi / 2, 0), r2=0.02)
    parts.append(spinner)
    for a in (0, math.pi):
        blade = box('blade', (0.05, 0.16, 1.0), (3.95, 0, 1.48), dark, rot=(a + 0.25, 0, 0))
        blade.location = (3.95, math.sin(a + 0.25) * -0.5, 1.48 + math.cos(a + 0.25) * 0.5)
        parts.append(blade)
    # high wing with red tips, on top of the cabin
    parts.append(box('wing', (1.6, 11.0, 0.16), (1.1, 0, 2.42), cream, bevel=0.05))
    for side in (-1, 1):
        parts.append(box('wingtip', (1.62, 0.8, 0.17), (1.1, side * 5.2, 2.42), red, bevel=0.05))
        strut = cylinder('strut', 0.04, 3.0, (1.0, side * 1.7, 1.75), metal, rot=(side * 1.07, 0, 0))
        parts.append(strut)
    # tail
    parts.append(box('fin', (1.2, 0.07, 1.3), (-3.35, 0, 2.55), cream, rot=(0, 0.35, 0), bevel=0.03))
    parts.append(box('stab', (0.9, 3.6, 0.07), (-3.4, 0, 1.95), cream, bevel=0.03))
    bpy.ops.object.text_add(location=(-3.3, 0.045, 2.5), rotation=(math.pi / 2, 0, math.pi))
    txt = bpy.context.object
    txt.data.body = 'GULL'
    txt.data.size = 0.42
    txt.data.extrude = 0.005
    txt.data.align_x = 'CENTER'
    txt.data.align_y = 'CENTER'
    assign(txt, dark)
    parts.append(txt)
    bpy.ops.object.text_add(location=(-3.3, -0.045, 2.5), rotation=(math.pi / 2, 0, 0))
    txt2 = bpy.context.object
    txt2.data.body = 'GULL'
    txt2.data.size = 0.42
    txt2.data.extrude = 0.005
    txt2.data.align_x = 'CENTER'
    txt2.data.align_y = 'CENTER'
    assign(txt2, dark)
    parts.append(txt2)
    # balloon tundra tyres and tailwheel
    tyre = mat_basic('tyre', (0.02, 0.02, 0.02), rough=0.85)
    for side in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.22, location=(2.0, side * 1.25, 0.52), rotation=(math.pi / 2, 0, 0))
        t = bpy.context.object
        t.name = 'tyre'
        bpy.ops.object.shade_smooth()
        assign(t, tyre)
        parts.append(t)
        parts.append(cylinder('hub', 0.2, 0.3, (2.0, side * 1.25, 0.52), metal, rot=(math.pi / 2, 0, 0)))
        parts.append(cylinder('gear', 0.05, 1.5, (2.0, side * 0.7, 0.85), metal, rot=(side * -1.0, 0, 0)))
    parts.append(cylinder('tailwheel', 0.14, 0.08, (-3.7, 0, 0.14), tyre, rot=(math.pi / 2, 0, 0)))
    # open door: a dark rectangle on the near side (-Y) and the door panel swung forward
    if door_open:
        parts.append(box('doorway', (0.9, 0.05, 1.0), (1.3, -0.585, 1.7), dark))
        parts.append(box('door', (0.9, 0.04, 1.0), (1.85, -1.0, 1.7), cream, rot=(0, 0, -0.9)))
    for p in parts:
        p.parent = root
    root.location = loc
    root.rotation_euler[2] = rot_z
    return root


def cooler(loc, rot_z=0.0, parent=None):
    """THE COOLER: white hard-plastic medical box, red cross, blue glowing display, two orange ratchet straps."""
    white = mat_basic('cooler_white', (0.85, 0.86, 0.85), rough=0.3)
    orange = mat_basic('strap', (0.9, 0.3, 0.02), rough=0.7)
    redm = mat_basic('cross', (0.6, 0.02, 0.02), rough=0.4)
    blue = mat_basic('display', (0.1, 0.4, 1.0), emission=(0.2, 0.55, 1.0), strength=6)
    root = bpy.data.objects.new('cooler', None)
    bpy.context.scene.collection.objects.link(root)
    parts = [box('cooler_body', (0.62, 0.4, 0.42), (0, 0, 0.21), white, bevel=0.03)]
    parts.append(box('cross_v', (0.06, 0.2, 0.005), (0, 0, 0.425), redm))
    parts.append(box('cross_h', (0.2, 0.06, 0.005), (0, 0, 0.425), redm))
    parts.append(box('display', (0.12, 0.005, 0.05), (0.15, -0.202, 0.3), blue))
    for x in (-0.16, 0.16):
        parts.append(box('strap', (0.04, 0.42, 0.44), (x, 0, 0.215), orange))
    for p in parts:
        p.parent = root
    root.location = loc
    root.rotation_euler[2] = rot_z
    if parent:
        root.parent = parent
    return root


# ---------------------------------------------------------------- camera and output
LENS = {'16mm': 16, '24mm': 24, '35mm': 35, '50mm': 50, '85mm': 85, '135mm': 135}


def camera(loc, target, lens='35mm', focus=None, fstop=None, roll=0.0):
    data = bpy.data.cameras.new('cam')
    data.lens = LENS.get(lens, lens) if isinstance(lens, str) else lens
    data.sensor_width = 36
    ob = bpy.data.objects.new('cam', data)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    ob.rotation_euler.rotate_axis('Z', roll)
    if focus is not None:
        data.dof.use_dof = True
        data.dof.focus_distance = focus if isinstance(focus, (int, float)) else (Vector(focus) - Vector(loc)).length
        data.dof.aperture_fstop = fstop or 4.0
    bpy.context.scene.camera = ob
    return ob


def painterly(size=4, exposure=0.0):
    """Compositor: Kuwahara brush-stroke filter so the renders sit near the game's painted look."""
    sc = bpy.context.scene
    sc.view_settings.exposure = exposure
    if size <= 0:
        return
    tree = bpy.data.node_groups.new('painterly', 'CompositorNodeTree')
    sc.compositing_node_group = tree
    rl = tree.nodes.new('CompositorNodeRLayers')
    kw = tree.nodes.new('CompositorNodeKuwahara')
    kw.inputs['Size'].default_value = size
    out = tree.nodes.new('NodeGroupOutput')
    tree.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    tree.links.new(rl.outputs['Image'], kw.inputs['Image'])
    tree.links.new(kw.outputs['Image'], out.inputs[0])


def render(path, width=1280, height=720, samples=64):
    sc = bpy.context.scene
    sc.render.resolution_x = width
    sc.render.resolution_y = height
    sc.render.resolution_percentage = 100
    sc.cycles.samples = samples
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
