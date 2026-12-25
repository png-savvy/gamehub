"""Lights, lens and developing: a small set, a big lens, one camera that stays where it was bolted."""
import math, sys
from pathlib import Path
import bpy, numpy as np
from mathutils import Vector, Matrix
import craft as K
ROOT = Path(__file__).resolve().parent; OUT = ROOT / 'out'; OUT.mkdir(exist_ok=True)
def reset(world=(.004, .006, .010)):
    bpy.ops.wm.read_factory_settings(use_empty=True); K.C.clear(); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.max_bounces = 7; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 6; c.volume_bounces = 0; c.sample_clamp_indirect = 3; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*world, 1); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; return sc
def look(o, to): o.rotation_euler = (Vector(to) - o.location).to_track_quat('-Z', 'Y').to_euler()
def light(kind, at, to=None, power=100, col=(1, 1, 1), size=.3, angle=60, blend=.6, size_y=None):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = col
    if kind == 'AREA':
        d.size = size
        if size_y: d.shape = 'RECTANGLE'; d.size_y = size_y
    else: d.shadow_soft_size = size
    if kind == 'SPOT': d.spot_size = math.radians(angle); d.spot_blend = blend
    o = bpy.data.objects.new('l', d); bpy.context.scene.collection.objects.link(o); o.location = at
    o.visible_camera = False; o.visible_transmission = False
    if to: look(o, to)
    return o
def camera(at, to, lens=50, fstop=2.8, focus=None, roll=0):
    d = bpy.data.cameras.new('c'); d.lens = lens; o = bpy.data.objects.new('c', d); bpy.context.scene.collection.objects.link(o); o.location = at; look(o, to); d.clip_start = .02
    if roll: o.rotation_euler.rotate_axis('Z', math.radians(roll))
    d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = (Vector(focus or to) - Vector(at)).length; bpy.context.scene.camera = o; return o
def shoot(path, w=1600, h=900, spp=96, exposure=0):
    r = bpy.context.scene.render; r.resolution_x, r.resolution_y = w, h; bpy.context.scene.cycles.samples = spp; bpy.context.scene.view_settings.exposure = exposure; r.image_settings.file_format = 'PNG'; r.filepath = str(path); bpy.ops.render.render(write_still=True); print('SHOT', path, flush=True)
# ---------------------------------------------------------------- carpentry
rad = lambda r: [math.radians(a) for a in r]
def box(at, size, mat, rot=(0, 0, 0), bevel=.006):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=rad(rot)); o = bpy.context.object; o.scale = size; o.data.materials.append(mat); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2 if bevel < .02 else 6; b.limit_method = 'ANGLE'
    if bevel >= .02: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); b.harden_normals = True # upholstery is round, not chamfered
    return o
def cyl(at, r, h, mat, rot=(0, 0, 0), r2=None, seg=40): bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=at, rotation=rad(rot)); o = bpy.context.object; o.data.materials.append(mat); bpy.ops.object.shade_smooth_by_angle(angle=.6); return o
def ball(at, r, mat, scale=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r, location=at); o = bpy.context.object; o.scale = scale; bpy.ops.object.shade_smooth(); o.data.materials.append(mat); return o
def tube(strands, r, mat):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True
    for pts in strands:
        s = c.splines.new('NURBS'); s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts): p.co = (*q, 1)
        s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = 6
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(mat); return o
def lathe(at, prof, mat, seg=40):
    """Turned wood or metal: prof is (radius, height) up the side."""
    v = [(r * math.cos(i * 2 * math.pi / seg), r * math.sin(i * 2 * math.pi / seg), z) for r, z in prof for i in range(seg)]; f = [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i) for k in range(len(prof) - 1) for i in range(seg)]; me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); me.polygons.foreach_set('use_smooth', [True] * len(f)); me.materials.append(mat); o = bpy.data.objects.new('l', me); bpy.context.scene.collection.objects.link(o); o.location = at; return o
def prop(name, at=(0, 0, 0), turn=0, scale=1, rot=None, height=None):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(ROOT / 'assets' / 'models' / name / f'{name}.gltf')); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update()
    pts = np.array([o.matrix_world @ Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]); lo, hi = pts.min(0), pts.max(0); piv = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2])); scale = height / (hi[2] - lo[2]) if height else scale
    R = Matrix.Rotation(math.radians(turn), 4, 'Z')
    if rot: R = R @ Matrix.Rotation(math.radians(rot[0]), 4, 'X') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y')
    M = Matrix.Translation(at) @ R @ Matrix.Scale(scale, 4) @ Matrix.Translation(-piv)
    for o in new:
        if o.parent is None: o.matrix_world = M @ o.matrix_world
    return [o for o in new if o.type == 'MESH']
def word(text, at, size, mat, turn=0, font=None, extrude=.004, tilt=90):
    t = bpy.data.curves.new('t', 'FONT'); t.body = text; t.size = size; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = extrude; t.bevel_depth = extrude * .3; t.materials.append(mat); o = bpy.data.objects.new('t', t); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = rad((tilt, 0, turn)); return o
def splat(at, r, seed=1, stretch=(1, 1), rot=(0, 0, 0), drops=9, mat=None):
    """A thick puddle of dark red wax, with satellites."""
    import random; g = random.Random(seed); mat = mat or K.wax()
    def blob(x, y, r):
        n = 56; ph = [g.uniform(0, 6.3) for _ in range(6)]; prof = [(0, .010), (.55, .010), (.85, .0075), (.97, .003), (1, 0)]; v = []
        for q, h in prof:
            for i in range(n): a = i * 2 * math.pi / n; k = r * q * (1 + sum(math.sin(a * (j + 2) + ph[j]) * .16 / (1 + j * .4) for j in range(6))); v.append((x + k * math.cos(a) * stretch[0], y + k * math.sin(a) * stretch[1], h * min(1, r / .12)))
        f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(prof) - 1) for i in range(n)]; me = bpy.data.meshes.new('s'); me.from_pydata(v, [], [q[::-1] for q in f]); me.polygons.foreach_set('use_smooth', [True] * len(f)); me.materials.append(mat); o = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = rad(rot)
    blob(0, 0, r)
    for _ in range(drops): a, q = g.uniform(0, 6.3), r * g.uniform(1.15, 2.1); blob(q * math.cos(a) * stretch[0], q * math.sin(a) * stretch[1], r * g.uniform(.04, .16))
def develop(glow=.35, thr=1.2):
    """Halation round the lamps, as old film has."""
    sc = bpy.context.scene; sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear(); rl = nt.nodes.new('CompositorNodeRLayers'); gl = nt.nodes.new('CompositorNodeGlare'); gl.glare_type = 'FOG_GLOW'; gl.quality = 'HIGH'; gl.threshold = thr; gl.size = 8; gl.mix = glow - 1; out = nt.nodes.new('CompositorNodeComposite'); nt.links.new(rl.outputs[0], gl.inputs[0]); nt.links.new(gl.outputs[0], out.inputs[0])
