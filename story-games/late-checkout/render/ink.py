"""The other direction: the same scenes as a graphic novel. The set is lit and photographed, then inked: solid blacks where the
light fails, brush lines where shapes end, flat loud colour under a dot screen. blender -b --factory-startup -P ink.py -- scene [width] [spp]"""
import sys, math; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np, bpy, puppets as U, stage as G, craft as K, sets as Z, shots as X
from scipy import ndimage as nd
U.fuzz = lambda *a, **k: None
# people, not puppets: smaller heads, smaller eyes, longer bodies
for c in list(U.CAST.values()): c['head'] = {**c['head'], 'eye': c['head'].get('eye', .039) * .80, 'mw': c['head'].get('mw', .046) * .92, 'cheek': c['head'].get('cheek', .05) * .90}
_init = U.Puppet.__init__
def init(s, *a, **k): _init(s, *a, **k); s.body.scale = (.98, .98, 1.12); s.neck.scale = (.80, .80, .80 / 1.12 * 1.04)
U.Puppet.__init__ = init
def passes(name, w, spp):
    sc = bpy.context.scene; r = sc.render; r.resolution_x, r.resolution_y = w, round(w * 9 / 16); sc.cycles.samples = spp; vl = bpy.context.view_layer; sc.camera.data.dof.use_dof = False; vl.use_pass_z = vl.use_pass_normal = vl.use_pass_diffuse_color = vl.use_pass_object_index = True; sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 1; sc.cycles.glossy_bounces = 1
    groups = {}
    for o in bpy.data.objects: # one number per thing, so its edge can be drawn
        root = o
        while root.parent and not root.parent.name.split('.')[0].endswith('body'): root = root.parent
        o.pass_index = groups.setdefault((o.data.materials[0].name if getattr(o, 'data', None) and getattr(o.data, 'materials', None) else o.name, root.name), len(groups) + 1)
    sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear(); rl = nt.nodes.new('CompositorNodeRLayers'); fo = nt.nodes.new('CompositorNodeOutputFile'); fo.base_path = str(G.OUT / 'ink'); fo.format.file_format = 'OPEN_EXR'; fo.format.color_depth = '32'; fo.file_slots.clear()
    for k in ('Image', 'DiffCol', 'Normal', 'Depth', 'IndexOB'): fo.file_slots.new(k); fo.file_slots[k].path = f'{name}.{k}.'; nt.links.new(rl.outputs[k], fo.inputs[k])
    bpy.ops.render.render(); out = {}
    for k in ('Image', 'DiffCol', 'Normal', 'Depth', 'IndexOB'):
        i = bpy.data.images.load(str(next((G.OUT / 'ink').glob(f'{name}.{k}.*.exr')))); i.colorspace_settings.name = 'Non-Color'; a = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(a); out[k] = a.reshape(i.size[1], i.size[0], -1)[::-1, :, :3].copy()
    np.savez(G.OUT / 'ink' / f'{name}.npz', **out); print('PASSES', name, flush=True)
def page():
    """Nose to nose with Dennis, for the question."""
    X.ask()
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; (G.OUT / 'ink').mkdir(exist_ok=True)
    import clip as Q; when = dict(door=1.6, marcus1=1.7, dee1=3.9, dennis2=1.1)
    for n in a[0].split(','):
        if n in when: T, st, po = getattr(Q, n)(); po(st(when[n]))
        else: getattr(X, n)()
        for o in bpy.data.objects:
            if getattr(o, 'data', None) and getattr(o.data, 'materials', None) and o.data.materials[0] and o.data.materials[0].name.startswith('pane'): o.hide_render = True
        cam = bpy.context.scene.camera; cam.location.z += dict(marcus1=.07, dee1=.06, dennis2=.05, ask=.05).get(n, 0)
        if n in ('door', 'lobby'): h = bpy.data.objects['halloran']; h.location.z -= .20 if n == 'door' else 0; h.location.x += .24 if n == 'door' else 0
        passes(n, int(a[1]) if len(a) > 1 else 1920, int(a[2]) if len(a) > 2 else 12)
