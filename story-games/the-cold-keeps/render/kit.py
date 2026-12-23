"""Rooms, props, lamps, the torch, and the render itself. Every shot is rendered once, in two lights: what is there in the
dark ("cold") and what the torch shows ("torch"). The game mixes them live, so the beam can move."""
import math, sys
from pathlib import Path
import bpy, numpy as np
from mathutils import Matrix, Vector
import mats, human
ROOT = Path(__file__).resolve().parent; OUT = ROOT / 'out'
W, HH = 1600, 900
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); mats.C.clear()
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.use_denoising = False; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 5; c.volume_bounces = 0; c.sample_clamp_indirect = 4
    vl = bpy.context.view_layer
    for g in ('cold', 'torch'): vl.lightgroups.add(name=g)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1); w.lightgroup = 'cold'
    return sc
def world(col, k): b = bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = k
def look(ob, to): ob.rotation_euler = (Vector(to) - ob.location).to_track_quat('-Z', 'Y').to_euler()
def light(kind, at, to=None, power=100, col=(1, 1, 1), size=.3, angle=60, blend=.6, group='cold'):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = col
    if kind == 'AREA': d.size = size
    elif kind != 'SUN': d.shadow_soft_size = size
    if kind == 'SPOT': d.spot_size = math.radians(angle); d.spot_blend = blend
    o = bpy.data.objects.new('l', d); bpy.context.scene.collection.objects.link(o); o.location = at; o.lightgroup = group
    if to: look(o, to)
    return o
def camera(at, to, lens=28, fstop=4, focus=None, roll=0):
    d = bpy.data.cameras.new('c'); d.lens = lens; o = bpy.data.objects.new('c', d); bpy.context.scene.collection.objects.link(o); o.location = at; look(o, to)
    if roll: o.rotation_euler.rotate_axis('Z', math.radians(roll))
    d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = (Vector(focus or to) - Vector(at)).length; d.clip_start = .02; bpy.context.scene.camera = o; return o
def torch(power=170, off=(.16, 0, -.1), angle=95, col=(1, .86, .68)):
    """The player's torch, just beside the eye. Wide on purpose: the game narrows and moves the beam."""
    c = bpy.context.scene.camera; m = c.rotation_euler.to_matrix(); p = c.location + m @ Vector(off); f = m @ Vector((0, 0, -1)); l = light('SPOT', p, p + f, power, col, .012, angle, .5, 'torch'); return l
def box(at, size, mat, rot=(0, 0, 0), bevel=.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=[math.radians(a) for a in rot]); o = bpy.context.object; o.scale = size; o.data.materials.append(mat)
    if bevel: bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2
    return o
def cyl(at, r, h, mat, rot=(0, 0, 0), seg=48, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=at, rotation=[math.radians(a) for a in rot]); o = bpy.context.object; o.data.materials.append(mat); bpy.ops.object.shade_smooth_by_angle(angle=.6); return o
def plane(at, size, mat, rot=(0, 0, 0), sub=0, rough=0, scale=.4):
    bpy.ops.mesh.primitive_plane_add(size=1, location=at, rotation=[math.radians(a) for a in rot]); o = bpy.context.object; o.scale = (*size, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(mat)
    if sub:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=sub); bpy.ops.object.mode_set(mode='OBJECT'); human.displace(o, scale, rough); bpy.ops.object.shade_smooth()
    return o
def tube(pts, r, mat, res=6, taper=None):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(s.points, pts)): p.co = (*q, 1); p.radius = r * (taper(i / (len(pts) - 1)) if taper else 1)
    s.use_endpoint_u = True; s.order_u = 4; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(mat); return o
def prop(name, at=(0, 0, 0), turn=0, scale=1, rot=None, tint=None, only=None):
    """A Poly Haven model, its base centre put at `at`."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(ROOT / 'assets' / 'models' / name / f'{name}.gltf')); new = [o for o in bpy.data.objects if o not in before]
    if only is not None:
        drop = [o for o in new if o.type == 'MESH' and only not in o.name]
        for o in drop: new.remove(o); bpy.data.objects.remove(o)
    bpy.context.view_layer.update(); pts = np.array([o.matrix_world @ Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]); lo, hi = pts.min(0), pts.max(0); pivot = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
    R = Matrix.Rotation(math.radians(turn), 4, 'Z')
    if rot: R = R @ Matrix.Rotation(math.radians(rot[2]), 4, 'Z') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y') @ Matrix.Rotation(math.radians(rot[0]), 4, 'X')
    M = Matrix.Translation(at) @ R @ Matrix.Scale(scale, 4) @ Matrix.Translation(-pivot)
    for o in new:
        if o.parent is None: o.matrix_world = M @ o.matrix_world
    return [o for o in new if o.type == 'MESH']
def room(w, d, h, wall, floor, ceil=None, back=True, left=True, right=True):
    """x from -w/2 to w/2, y from 0 (near) to d (far)."""
    plane((0, d / 2, 0), (w, d), floor)
    if ceil: plane((0, d / 2, h), (w, d), ceil, (180, 0, 0))
    if back: plane((0, d, h / 2), (w, h), wall, (90, 0, 0))
    if left: plane((-w / 2, d / 2, h / 2), (h, d), wall, (0, 90, 0))
    if right: plane((w / 2, d / 2, h / 2), (h, d), wall, (0, -90, 0))
def bloodpool(at, r, seed=1, dark=.5):
    import random; random.seed(seed); n = 72; v = [(0, 0, .004)]; ph = [random.uniform(0, 6.3) for _ in range(6)]
    for i in range(n): a = i * 2 * math.pi / n; k = r * (1 + sum(math.sin(a * (j + 2) + ph[j]) * .13 / (1 + j * .35) for j in range(6))); v.append((k * math.cos(a), k * math.sin(a), .0008))
    me = bpy.data.meshes.new('pool'); me.from_pydata(v, [], [(0, i + 1, (i + 1) % n + 1) for i in range(n)]); o = bpy.data.objects.new('pool', me); bpy.context.scene.collection.objects.link(o); o.location = at; me.materials.append(mats.pool(dark)); me.polygons.foreach_set('use_smooth', [True] * n); return o
def shoot(name, spp=96, scale=1.0, meta=None):
    sc = bpy.context.scene; sc.cycles.samples = spp; sc.render.resolution_x = int(W * scale); sc.render.resolution_y = int(HH * scale); vl = bpy.context.view_layer; vl.use_pass_z = True; vl.cycles.denoising_store_passes = True
    sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear(); rl = nt.nodes.new('CompositorNodeRLayers'); fo = nt.nodes.new('CompositorNodeOutputFile'); OUT.mkdir(exist_ok=True); fo.base_path = str(OUT); fo.format.file_format = 'OPEN_EXR'; fo.format.color_depth = '16'; fo.format.color_mode = 'RGB'; fo.file_slots.clear()
    for k, src in (('cold', 'Combined_cold'), ('torch', 'Combined_torch')):
        dn = nt.nodes.new('CompositorNodeDenoise'); nt.links.new(rl.outputs[src], dn.inputs['Image']); nt.links.new(rl.outputs['Denoising Normal'], dn.inputs['Normal']); nt.links.new(rl.outputs['Denoising Albedo'], dn.inputs['Albedo']); fo.file_slots.new(k); nt.links.new(dn.outputs[0], fo.inputs[k])
    fo.file_slots.new('depth'); nt.links.new(rl.outputs['Depth'], fo.inputs['depth'])
    for s in fo.file_slots: s.path = f'{name}.{s.path}.'
    bpy.ops.render.render()
    from bpy_extras.object_utils import world_to_camera_view as w2c
    import json; cam = sc.camera
    pts = {k: [round(c, 4) for c in (lambda q: (q.x, 1 - q.y, q.z))(w2c(sc, cam, Vector(p)))] for k, p in (meta or {}).items()}
    (OUT / f'{name}.json').write_text(json.dumps(pts)); print('SHOT', name, pts, flush=True)
