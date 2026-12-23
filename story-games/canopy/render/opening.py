"""Render the first two minutes of Canopy (chapter 1, c1_open to c1_luz) from the Blender airstrip, one picture per shot.

  ~/.local/opt/blender-5.2.6-linux-x64/blender -b -P render/opening.py -- [--only id,id] [--size 1280x720] [--samples 24]

Reads render/opening.json (the directed shots: size, angle, lens, cast, frame text), builds the airstrip and Luz's radio
room once, stands simple stand-in figures where each shot puts them, frames a camera from the shot size and angle, and
writes public/art-blender/<id>.png (render/webp.py turns them into .webp). The server shows those first when started with ART_OVERLAY=art-blender.
"""
import json
import math
import re
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit  # noqa: E402
import scene  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'art-blender'

# ---------------------------------------------------------------- stand-in figures (colours from direction/bible.js)
LOOKS = {
    'ROSA': dict(height=1.70, skin=(0.66, 0.45, 0.32), hair=(0.2, 0.12, 0.07), top=(0.23, 0.26, 0.12), legs=(0.12, 0.13, 0.1),
                 braid=True),
    'TEO': dict(height=1.66, skin=(0.55, 0.35, 0.22), hair=(0.05, 0.04, 0.04), top=(0.75, 0.04, 0.03), legs=(0.03, 0.03, 0.03),
                number='9', slim=True),
    'SAM': dict(height=1.80, skin=(0.34, 0.21, 0.13), hair=(0.75, 0.75, 0.72), top=(0.5, 0.62, 0.75), legs=(0.5, 0.42, 0.28),
                beard=True, glasses=True, broad=True),
    'LUZ': dict(height=1.58, skin=(0.5, 0.32, 0.2), hair=(0.78, 0.78, 0.75), top=(0.8, 0.55, 0.25), legs=(0.2, 0.15, 0.12),
                glasses=True, broad=True, curly=True),
}
_mats = {}


def mat(name, color, rough=0.6):
    if name not in _mats:
        _mats[name] = kit.mat_basic(name, color, rough=rough)
    return _mats[name]


class Person:
    def __init__(self, key):
        lk = LOOKS[key]
        self.key, self.h = key, lk['height']
        s = lk['height'] / 1.75
        w = 1.18 if lk.get('broad') else (0.9 if lk.get('slim') else 1.0)
        # skin and hair are written as display (sRGB) colours; Blender wants linear
        lin = lambda c: tuple(v ** 2.2 for v in c)
        skin, hair = mat(key + '_skin', lin(lk['skin']), 0.5), mat(key + '_hair', lin(lk['hair']), 0.8)
        top, legs = mat(key + '_top', lk['top'], 0.75), mat(key + '_legs', lk['legs'], 0.8)
        dark = mat('eyes', (0.01, 0.01, 0.01), 0.2)
        self.root = bpy.data.objects.new(key, None)
        bpy.context.scene.collection.objects.link(self.root)
        self.parts = []
        self.legs = []

        def add(ob, is_leg=False):
            ob.parent = self.root
            self.parts.append(ob)
            if is_leg:
                self.legs.append(ob)
            return ob
        for side in (-1, 1):
            add(kit.cylinder('leg', 0.075 * s * w, 0.86 * s, (0, side * 0.1 * s * w, 0.43 * s), legs, verts=12), True)
            add(kit.box('shoe', (0.24 * s, 0.1 * s, 0.07 * s), (0.04 * s, side * 0.1 * s * w, 0.035 * s), dark), True)
        add(kit.cylinder('torso', 0.2 * s * w, 0.62 * s, (0, 0, 1.15 * s), top, verts=16, r2=0.17 * s * w)).scale = (0.75, 1, 1)
        add(kit.cylinder('hips', 0.17 * s * w, 0.16 * s, (0, 0, 0.9 * s), legs, verts=16)).scale = (0.75, 1, 1)
        for side in (-1, 1):
            add(kit.cylinder('arm', 0.055 * s, 0.6 * s, (0, side * 0.25 * s * w, 1.13 * s), top, verts=10, rot=(side * 0.08, 0, 0)))
            add(kit.cylinder('hand', 0.05 * s, 0.1 * s, (0, side * 0.27 * s * w, 0.8 * s), skin, verts=10))
        add(kit.cylinder('neck', 0.055 * s, 0.1 * s, (0, 0, 1.5 * s), skin, verts=10))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.115 * s, location=(0, 0, 1.64 * s), segments=24, ring_count=16)
        head = bpy.context.object
        head.scale = (1.0, 0.88, 1.15)
        bpy.ops.object.shade_smooth()
        kit.assign(head, skin)
        add(head)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.122 * s, location=(-0.015 * s, 0, 1.68 * s), segments=24, ring_count=16)
        cap = bpy.context.object
        cap.scale = (1.02, 0.93, 1.05 if not lk.get('curly') else 1.25)
        bpy.ops.object.shade_smooth()
        kit.assign(cap, hair)
        add(cap)
        # the face looks along +X: two eyes, so the facing direction reads
        for side in (-1, 1):
            add(kit.cylinder('eye', 0.012 * s, 0.01, (0.112 * s, side * 0.038 * s, 1.655 * s), dark, rot=(0, math.pi / 2, 0), verts=8))
        if lk.get('braid'):
            add(kit.cylinder('braid', 0.035 * s, 0.42 * s, (-0.12 * s, 0, 1.42 * s), hair, verts=10, rot=(0, 0.15, 0)))
        if lk.get('beard'):
            add(kit.box('beard', (0.06 * s, 0.17 * s, 0.09 * s), (0.08 * s, 0, 1.55 * s), hair, bevel=0.02))
        if lk.get('glasses'):
            frame = mat('glasses', (0.7, 0.6, 0.3), 0.3)
            for side in (-1, 1):
                bpy.ops.mesh.primitive_torus_add(major_radius=0.028 * s, minor_radius=0.004, location=(0.118 * s, side * 0.04 * s, 1.655 * s),
                                                 rotation=(0, math.pi / 2, 0))
                g = bpy.context.object
                kit.assign(g, frame)
                add(g)
        if lk.get('number'):
            white = mat('jersey_number', (0.9, 0.9, 0.9), 0.7)
            for x, rz in ((0.155, math.pi / 2), (-0.155, -math.pi / 2)):
                bpy.ops.object.text_add(location=(x * s * w * 0.95, 0, 1.08 * s), rotation=(math.pi / 2, 0, rz))
                t = bpy.context.object
                t.data.body = lk['number']
                t.data.size = 0.2 * s
                t.data.align_x = 'CENTER'
                t.data.extrude = 0.003
                kit.assign(t, white)
                add(t)

    def put(self, loc, face=None, sit=False):
        self.root.location = (loc[0], loc[1], loc[2] if len(loc) > 2 else 0)
        if face is not None:
            d = Vector(face[:2]) - Vector(loc[:2])
            if d.length > 1e-4:
                self.root.rotation_euler[2] = math.atan2(d.y, d.x)
        # seated: drop the body to seat height and hide the legs (they would be inside the seat or the plane)
        if sit:
            self.root.location.z -= 0.45 * self.h / 1.75
        for leg in self.legs:
            leg.hide_render = sit
        self.show(True)

    def show(self, on):
        for p in self.parts:
            if p in self.legs and not on:
                p.hide_render = True
            elif p not in self.legs:
                p.hide_render = not on

    def head(self):
        return Vector(self.root.location) + Vector((0, 0, 1.64 * self.h / 1.75))


# ---------------------------------------------------------------- Luz's radio room, built well away from the airstrip
TOWER = Vector((-600, 0, 0))


def tower_room():
    o = TOWER
    wall = kit.mat_basic('tower_wall', (0.55, 0.5, 0.4), rough=0.9)
    wood = kit.mat_texture('desk_wood', 'weathered_planks', scale=1.5)
    kit.box('floor', (5, 5, 0.1), o + Vector((0, 0, -0.05)), wood)
    kit.box('ceiling', (5, 5, 0.1), o + Vector((0, 0, 2.7)), wall)
    kit.box('wall_back', (0.1, 5, 2.7), o + Vector((-1.6, 0, 1.35)), wall)
    kit.box('wall_l', (5, 0.1, 2.7), o + Vector((0, 2.0, 1.35)), wall)
    kit.box('wall_r', (5, 0.1, 2.7), o + Vector((0, -2.0, 1.35)), wall)
    kit.box('wall_front', (0.1, 5, 2.7), o + Vector((2.6, 0, 1.35)), wall)
    kit.box('window', (0.02, 1.6, 0.9), o + Vector((-1.54, 0.6, 1.6)), kit.mat_basic('window', (0.4, 0.6, 0.9), emission=(0.45, 0.65, 1.0), strength=3))
    kit.box('desk', (0.8, 1.8, 0.75), o + Vector((-0.6, 0, 0.375)), wood)
    radio = kit.mat_basic('radio', (0.12, 0.12, 0.1), rough=0.5, metal=0.4)
    kit.box('radio', (0.4, 0.8, 0.35), o + Vector((-0.85, -0.2, 0.93)), radio, bevel=0.02)
    dial = kit.mat_basic('dial', (1.0, 0.6, 0.2), emission=(1.0, 0.55, 0.15), strength=8)
    for i in range(4):
        kit.cylinder('dial', 0.035, 0.01, o + Vector((-0.645, -0.5 + i * 0.18, 0.98)), dial, rot=(0, math.pi / 2, 0), verts=16)
    kit.cylinder('mic', 0.02, 0.3, o + Vector((-0.5, 0.25, 0.9)), radio)
    kit.cylinder('thermos', 0.05, 0.28, o + Vector((-0.75, 0.6, 0.89)), kit.mat_basic('thermos', (0.1, 0.3, 0.2), rough=0.4))
    kit.box('saint', (0.02, 0.25, 0.35), o + Vector((-1.54, -0.7, 1.7)), kit.mat_basic('saint', (0.7, 0.55, 0.2), rough=0.5))
    kit.box('map', (0.02, 0.9, 0.6), o + Vector((-0.3, 1.94, 1.6)), kit.mat_basic('map', (0.75, 0.7, 0.55), rough=0.9))
    kit.box('chair', (0.45, 0.45, 0.45), o + Vector((0.15, 0, 0.225)), kit.mat_basic('chair', (0.2, 0.12, 0.06)))
    lamp = bpy.data.lights.new('desk_lamp', 'POINT')
    lamp.energy = 120
    lamp.color = (1.0, 0.75, 0.45)
    lamp.shadow_soft_size = 0.15
    lo = bpy.data.objects.new('desk_lamp', lamp)
    lo.location = o + Vector((-0.6, 0.55, 1.4))
    bpy.context.scene.collection.objects.link(lo)
    fill = bpy.data.lights.new('fill', 'AREA')
    fill.energy = 60
    fill.size = 1.5
    fill.color = (0.6, 0.75, 1.0)
    fo = bpy.data.objects.new('fill', fill)
    fo.location = o + Vector((-1.3, 0.6, 1.6))
    fo.rotation_euler = (0, math.radians(-90), 0)
    bpy.context.scene.collection.objects.link(fo)


# ---------------------------------------------------------------- staging
DOOR = Vector((1.3, 6.85, 0))       # in the Gull's open cabin door (near side, -Y)
STRUT = Vector((0.7, 6.0, 0))
COOLER = Vector((2.4, 6.4, 0.55))
BASE = {'ROSA': Vector((0.1, 5.6, 0)), 'TEO': Vector((2.3, 5.4, 0)), 'SAM': Vector((3.7, 5.0, 0))}
CAST_BY_SCENE = {'c1_sam': ['ROSA', 'TEO', 'SAM'], 'c1_promise': ['ROSA', 'TEO', 'SAM'], 'c1_children': ['ROSA', 'TEO', 'SAM']}


def stage(shot, people):
    """Where everyone stands for this shot. Returns {key: (loc, sit)}."""
    present = CAST_BY_SCENE.get(shot['scene'], ['ROSA', 'TEO'])
    if shot['scene'] == 'c1_luz':
        present = ['ROSA']
    pos = {k: (BASE[k].copy(), False) for k in present}
    d = shot['desc'].lower()
    for k in shot['cast']:
        if k not in pos:
            continue
        name = k.lower()
        near = d.split(name, 1)[1][:90] if name in d else ''
        if 'pilot seat' in near[:40] and k == 'ROSA':
            pos[k] = (DOOR + Vector((0, 0.1, 0.55)), True)
        elif 'cabin door' in near or 'pilot door' in near or ('cabin door' in d and len(shot['cast']) == 1):
            pos[k] = (DOOR.copy(), False)
        elif 'strut' in near:
            pos[k] = (STRUT.copy(), False)
        elif 'cowling' in near or 'engine' in near:
            pos[k] = (Vector((3.3, 6.5, 0)), False)
    if shot['id'] == 'c1_sam_01':
        pos['SAM'] = (Vector((12, 1.5, 0)), False)
    if shot['id'] == 'c1_sam_12':
        pos['SAM'] = (Vector((21, 9, 0)), False)
    if shot['id'] == 'c1_open_02':
        pos['TEO'] = (Vector((3.6, 6.0, 0)), False)
    # two people in the door spot: the second steps aside
    taken = [k for k, (p, _) in pos.items() if (p - DOOR).length < 0.3]
    for k in taken[1:]:
        pos[k] = (DOOR + Vector((1.0, -0.8, 0)), False)
    return pos


def facing(k, pos):
    others = [p for o, (p, _) in pos.items() if o != k]
    me = pos[k][0]
    if not others:
        return me + Vector((0, -1, 0))
    c = sum(others, Vector()) / len(others)
    to = (c - me)
    to.z = 0
    if to.length < 1e-3:
        to = Vector((0, -1, 0))
    to.normalize()
    # turn partly toward the audience (camera side, -Y) so faces read
    f = (to * 0.65 + Vector((0, -1, 0)) * 0.35).normalized()
    return me + f


# ---------------------------------------------------------------- the virtual camera
SIZES = {'ECU': 0.28, 'CU': 0.5, 'MCU': 0.8, 'MS': 1.25, 'MWS': 2.1, 'TWO': 1.7, 'OTS': 1.5, 'WS': 6.5, 'EWS': 30, 'INSERT': 0.8, 'POV': 4,
         'AERIAL': 60}
ELEV = {'eye': 3, 'low': -14, 'high': 24, 'top': 82, 'dutch': 3, 'ground': -6}


def frame(shot, people, pos):
    size, angle = shot['size'], shot['angle']
    lens = kit.LENS.get(shot['lens'], 35)
    vfov = 2 * math.atan(20.25 / 2 / lens)
    roll = math.radians(12) if angle == 'dutch' else 0
    if shot['id'] == 'c1_open_01':
        return Vector((-7, -7, 1.6)), Vector((4, 12, 3.5)), lens, roll
    if shot['id'] == 'c1_sam_12':
        return Vector((15, 3, 7)), Vector((45, 22, 0)), lens, roll
    if size == 'POV':
        return Vector((3.0, 8.0, 2.45)), Vector((40, 9, 3)), lens, roll
    if shot['scene'] == 'c1_luz' and 'LUZ' in shot['cast']:
        tgt = TOWER + Vector((0.15, 0, 1.2))
        return TOWER + Vector((-0.95, -1.5, 1.35)), tgt, lens, roll
    subj = [k for k in shot['cast'] if k in pos] or []
    if size == 'INSERT' or not subj:
        tgt = COOLER.copy()
        e = math.radians(ELEV.get(angle, 30) if angle in ('top', 'high') else 35)
        dist = SIZES['INSERT'] / 2 / math.tan(vfov / 2)
        return tgt + Vector((0, -math.cos(e), math.sin(e))) * dist, tgt, lens, roll
    if size == 'OTS':
        m = re.search(r"over (\w+)'s shoulder", shot['desc'].lower())
        fg = next((k for k in subj if m and k.lower() == m.group(1)), subj[-1])
        onto = next((k for k in subj if k != fg), None)
        if onto:
            f_head, o_head = people[fg].head(), people[onto].head()
            back = (f_head - o_head)
            back.z = 0
            back.normalize()
            side = Vector((-back.y, back.x, 0)) * 0.32
            if side.y > 0:  # keep the camera on the audience side
                side = -side
            cam = f_head + back * 0.55 + side + Vector((0, 0, 0.08))
            return cam, o_head + Vector((0, 0, -0.08)), lens, roll
    pts = [pos[k][0] for k in subj]
    c = sum(pts, Vector()) / len(pts)
    span = max(p.x for p in pts) - min(p.x for p in pts) if len(pts) > 1 else 0
    H = max(SIZES.get(size, 1.5), (span + 0.9) * 9 / 16)
    heads = [people[k].head().z for k in subj]
    z = {'ECU': 0, 'CU': 0, 'MCU': -0.12, 'MS': -0.35, 'MWS': -0.6, 'TWO': -0.45, 'WS': -0.7}.get(size, -0.5)
    tgt = Vector((c.x, c.y, max(heads) + z))
    if size in ('WS', 'EWS'):
        tgt.z = 1.3
    dist = H / 2 / math.tan(vfov / 2)
    if len(subj) == 1:
        f = (facing(subj[0], pos) - pos[subj[0]][0])
        f.z = 0
        d = (f.normalized() * 0.55 + Vector((0, -1, 0)) * 0.45).normalized()
    else:
        d = Vector((0, -1, 0))
    e = math.radians(ELEV.get(angle, 3))
    cam = tgt + Vector((d.x * math.cos(e), d.y * math.cos(e), math.sin(e))) * dist
    cam.z = max(cam.z, 0.3)
    return cam, tgt, lens, roll


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    only = set(argv[argv.index('--only') + 1].split(',')) if '--only' in argv else None
    w, h = map(int, (argv[argv.index('--size') + 1] if '--size' in argv else '1280x720').split('x'))
    samples = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 24
    shots = json.loads((Path(__file__).resolve().parent / 'opening.json').read_text())
    if only:
        shots = [s for s in shots if s['id'] in only]
    OUT.mkdir(parents=True, exist_ok=True)
    kit.reset()
    scene.airstrip()
    tower_room()
    sun = bpy.data.objects['sun']
    people = {k: Person(k) for k in LOOKS}
    people['LUZ'].put(TOWER + Vector((0.15, 0, 0.3)), face=TOWER + Vector((-1, 0, 0)), sit=True)
    camob = kit.camera((0, 0, 1.6), (0, 10, 1.6), 35)
    kit.painterly(0, exposure=0.4)
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.cycles.samples = samples
    sc.render.image_settings.file_format = 'PNG'
    for shot in shots:
        # dawn for the opening scenes, full morning from Sam's arrival on
        el = 11 if shot['scene'] in ('c1_open', 'c1_strap_check', 'c1_strap_trust', 'c1_letter', 'c1_letter_truth', 'c1_letter_hide') else 24
        d = Vector((math.cos(math.radians(el)) * math.cos(math.radians(4)), math.cos(math.radians(el)) * math.sin(math.radians(4)), -math.sin(math.radians(el))))
        sun.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        pos = {} if shot['size'] == 'INSERT' else stage(shot, people)  # inserts show the object alone
        for k, p in people.items():
            if k == 'LUZ':
                continue
            if k in pos:
                p.put(pos[k][0], face=facing(k, pos), sit=pos[k][1])
            else:
                p.show(False)
        cam, tgt, lens, roll = frame(shot, people, pos)
        camob.location = cam
        camob.rotation_euler = (tgt - cam).to_track_quat('-Z', 'Y').to_euler()
        if roll:
            camob.rotation_euler.rotate_axis('Z', roll)
        camob.data.lens = lens
        camob.data.dof.use_dof = shot['size'] in ('CU', 'ECU', 'MCU', 'OTS', 'INSERT')
        camob.data.dof.focus_distance = (tgt - cam).length
        camob.data.dof.aperture_fstop = 2.8
        png = OUT / f"{shot['id']}.png"
        sc.render.filepath = str(png)
        bpy.ops.render.render(write_still=True)
        print('RENDERED', shot['id'], flush=True)


main()
