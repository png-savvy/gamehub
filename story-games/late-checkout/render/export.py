"""Packs the hotel and the cast for the browser: demo/world.bin + world.json. blender -b --factory-startup -P export.py
Every vertex carries its colour, what it is made of, and which object it belongs to; the page does the light and the ink."""
import sys, math, json; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np, bpy, puppets as U, craft as K, stage as G, sculpt as S, sets as Z
from mathutils import Matrix, Vector
OUT = Path(__file__).resolve().parent.parent / 'demo'; OUT.mkdir(exist_ok=True)
KIND = dict(flat=0, skin=1, wood=2, damask=3, carpet=4, checker=5, metal=6, glow=7, sky=8, eye=9, cloth=10, wax=11, hair=12)
MEAN = {}
def texmean(t):
    if t not in MEAN: i = bpy.data.images.load(str(K.T / t / 'diff.jpg'), check_existing=True); i.scale(32, 32); a = np.array(i.pixels[:]).reshape(-1, 4)[:, :3]; MEAN[t] = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4).mean(0); bpy.data.images.remove(i)
    return MEAN[t]
def tag(mod, name, fn):
    f = getattr(mod, name)
    def g(*a, **k): m = f(*a, **k); (fn(m, *a, **k) if 'kind' not in m else None); return m
    setattr(mod, name, g)
def put(m, kind, col, **k): m['kind'] = KIND[kind]; m['col'] = [float(x) for x in col]; [m.__setitem__(a, v) for a, v in k.items() if v is not None]
def t_cloth(m, tex, tint=(1, 1, 1), scale=.35, bump=.6, rough=None, sheen=.25, grey=0, stain=None):
    w = tex == 'wood_table'; c = np.array(tint) * ((np.full(3, .62) if grey else texmean(tex)) * .9); put(m, 'wood' if w else 'cloth', c, stain=[*stain[0], stain[1]] if stain else None)
tag(K, 'cloth', t_cloth); tag(K, 'clay', lambda m, n, col=None, *a, **k: put(m, 'skin', col or (0, 0, 0), vcol=1 if col is None else None)); tag(K, 'wool', lambda m, c, light=1.5: put(m, 'hair', [x * (.35 + light) / 2 for x in c])); tag(K, 'brass', lambda m, t=.5, c=(.72, .43, .13): put(m, 'metal', c))
tag(K, 'paint', lambda m, c, *a, **k: put(m, 'flat', c)); tag(K, 'teeth', lambda m, c=(.78, .70, .52): put(m, 'flat', c)); tag(K, 'eyeball', lambda m, iris=(.12, .05, .02), dead=0, size=.52: put(m, 'eye', (0, 0, 0), iris=list(iris), dead=dead, size=size)); tag(K, 'wax', lambda m, c=(.16, .002, .003): put(m, 'wax', (.42, .004, .008))); tag(K, 'glow', lambda m, c, p: put(m, 'glow' if p > 1 else 'sky', c))
tag(Z, 'damask', lambda m, t=(.16, .30, .24), gold=(.5, .36, .13), s=.46: put(m, 'damask', t)); tag(Z, 'checker', lambda m, *a, **k: put(m, 'checker', (.6, .54, .44))); tag(Z, 'carpet', lambda m, base=(.30, .020, .022), gold=0, scale=.42: put(m, 'carpet', base, scale=scale))
def none(*a, **k): return None
U.fuzz = none
_locks = U.locks
def locks(*a, **k): o = _locks(*a, **k); o.data.bevel_resolution = 1; [setattr(s, 'resolution_u', 2 if len(s.points) < 12 else 1) for s in o.data.splines]; return o
U.locks = locks
for c in U.CAST.values(): c['head'] = {**c['head'], 'eye': c['head'].get('eye', .039) * .80, 'mw': c['head'].get('mw', .046) * .92, 'cheek': c['head'].get('cheek', .05) * .90}
BLOB, INFO = bytearray(), {}
IDS = [0]
def gather(objs, pivot=(0, 0, 0), scale=(1, 1, 1), budget=None):
    """Everything in objs as one block of vertices, measured from the pivot."""
    for o in objs: o.hide_viewport = False # Blender skips the modifiers of hidden things
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P, N, Cc, Kk, I, Uv, F, n0 = [], [], [], [], [], [], [], 0
    for o in objs:
        if o.type not in ('MESH', 'CURVE', 'FONT'): continue
        md = None
        if budget and o.type == 'MESH' and len(o.data.polygons) > budget: md = o.modifiers.new('d', 'DECIMATE'); md.ratio = budget / len(o.data.polygons); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
        e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); nt = len(me.loop_triangles)
        if not nt: continue
        IDS[0] = IDS[0] % 250 + 1; co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('vertices', vi); li = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', li); ln = np.array([c.vector[:] for c in me.corner_normals], np.float32); mi = np.empty(nt, np.int32); me.loop_triangles.foreach_get('material_index', mi); mats = [m for m in me.materials] or [None]
        M = np.array(o.matrix_world); R = M[:3, :3]; w = co @ R.T + M[:3, 3]; rn = np.linalg.inv(R).T; nn = ln[li] @ rn.T; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); pos = w[vi]
        img = {}; col = np.zeros((nt * 3, 3), np.float32); kind = np.zeros(nt * 3, np.uint8); uv = np.zeros((nt * 3, 2), np.float32); ca = me.color_attributes.get('col'); lc = co[vi]; ext = np.ptp(co, 0); big = np.argsort(-ext)
        for k, m in enumerate(mats):
            s = np.repeat(mi == k, 3)
            if not s.any() or m is None: continue
            if 'kind' in m:
                kd = m['kind']; kind[s] = kd; col[s] = list(m['col'])
                if 'vcol' in m and ca: a = np.empty(len(ca.data) * 4, np.float32); ca.data.foreach_get('color', a); a = a.reshape(-1, 4)[:, :3]; col[s] = (a[vi] if ca.domain == 'POINT' else a[li])[s]
                if 'stain' in m: x, y, z, r = m['stain']; q = lc[s]; d = np.sqrt(((q - [x, y, z]) ** 2).sum(1)) + S.lumps(q.astype(np.float32), r * .5, 55, 3); col[s] = np.where((d < r)[:, None], [.30, .006, .008], col[s])
                if kd == KIND['eye']:
                    u = -lc[s][:, 1] / np.linalg.norm(lc[s], axis=1); col[s] = list(m['iris']); uv[s] = np.c_[u, np.full(s.sum(), m['size'] + (10 if m['dead'] else 0))]
                elif kd == KIND['damask']: uv[s] = lc[s][:, [0, 2]]
                elif kd in (KIND['carpet'], KIND['checker']): uv[s] = lc[s][:, :2] * (.42 / m['scale'] if 'scale' in m else 1)
                elif kd == KIND['wood']: uv[s] = lc[s][:, big[:2]]
            else: # a scanned prop: its picture, sampled at every corner
                b = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None; im = next((n.image for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and ('diff' in n.image.name.lower() or 'col' in n.image.name.lower())), None) if b else None
                if im and me.uv_layers:
                    if im.name not in img: im.scale(512, 512); img[im.name] = np.array(im.pixels[:], np.float32).reshape(512, 512, 4)[..., :3]
                    q = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', q); q = q.reshape(-1, 2)[li][s] % 1; a = img[im.name][(q[:, 1] * 511).astype(int), (q[:, 0] * 511).astype(int)]; col[s] = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
                elif b: col[s] = b.inputs['Base Color'].default_value[:3]
                if b and b.inputs['Metallic'].default_value > .5 and not b.inputs['Metallic'].is_linked or 'brass' in m.name.lower() or 'handelier' in m.name: kind[s] = KIND['metal']; col[s] = (.72, .43, .13)
        P.append((pos - pivot) * scale); N.append(nn); Cc.append(col); Kk.append(kind); I.append(np.full(nt * 3, IDS[0], np.uint8)); Uv.append(uv); F.append(nt); e.to_mesh_clear()
        if md: o.modifiers.remove(md)
    if not P: return None
    return [np.concatenate(x) for x in (P, N, Cc, Kk, I, Uv)]
def store(name, d):
    if d is None: return
    P, N, Cc, Kk, I, Uv = d; c = np.clip(Cc, 0, 1) ** (1 / 2.2); lo, hi = P.min(0), P.max(0); sz = np.maximum(hi - lo, 1e-5); q = np.round((P - lo) / sz * 65535).astype(np.uint16); n = np.round(np.clip(N, -1, 1) * 127).astype(np.int8); rec = np.zeros(len(P), np.dtype([('p', '<u2', 3), ('i', '<u2'), ('n', 'i1', 3), ('k', 'i1'), ('c', 'u1', 4), ('u', '<f2', 2)])); rec['p'] = q; rec['i'] = I; rec['n'] = n; rec['k'] = Kk; rec['c'][:, :3] = np.round(c * 255); rec['u'] = Uv
    u, inv = np.unique(rec.view((np.void, rec.itemsize)), return_inverse=True); idx = inv.reshape(-1).astype(np.uint32)
    order = np.full(len(u), -1, np.int64); first = np.unique(idx, return_index=True); r = np.argsort(np.argsort(first[1])); idx = r[idx].astype(np.uint32); v = u[np.argsort(first[1])]
    while len(BLOB) % 4: BLOB.append(0)
    INFO[name] = dict(v=[len(BLOB), len(u)], lo=[round(float(x), 5) for x in lo], sz=[round(float(x), 5) for x in sz]); BLOB.extend(v.tobytes())
    small = len(u) < 65536; a = idx.astype(np.uint16) if small else idx
    while len(BLOB) % 4: BLOB.append(0)
    INFO[name]['i'] = [len(BLOB), len(idx), 2 if small else 4]; BLOB.extend(a.tobytes()); print('NODE', name, len(u), 'verts', len(idx) // 3, 'tris', flush=True)
def lights():
    out = []
    for o in bpy.data.objects:
        if o.type != 'LIGHT': continue
        d = o.data; f = o.matrix_world.to_3x3() @ Vector((0, 0, -1)); out.append(dict(t=d.type, p=[round(x, 3) for x in o.matrix_world.translation], d=[round(x, 3) for x in f], e=d.energy, c=[round(x, 3) for x in d.color], s=round(d.size if d.type == 'AREA' else d.shadow_soft_size, 3), a=round(d.spot_size, 3) if d.type == 'SPOT' else 0, b=round(d.spot_blend, 2) if d.type == 'SPOT' else 0))
    return out
MOUTHS = ('rest', 'smile', 'sad', 'M', 'A', 'E', 'I', 'O', 'U', 'F', 'L', 'grit', 'grin', 'scream')
def person(who, mouths, hands):
    """One puppet, taken apart at the joints. Longer in the body and smaller in the head than its clay twin."""
    G.reset(); bpy.context.scene.collection.objects.link(bpy.data.objects.new('x', None)); far = (((.3, 0, .8), (.3, 0, .5), 'relaxed', (0, -1, 0)), ((-.3, 0, .8), (-.3, 0, .5), 'relaxed', (0, -1, 0))); p = U.Puppet(who, mouths=mouths, arms=far); T = p.d['tall']; Zs = 1.12; hx, hz = .784, .832; bpy.context.view_layer.update(); skip = {o for v in p.armcache.values() for o in v}; W = p.d['shoulders'] / .155; big = 1.22 if who == 'marcus' else 1.0
    kids = lambda e: [o for o in e.children_recursive]; neck = p.neck.matrix_world.translation.copy(); info = dict(tall=T); headset = set(kids(p.neck)); eyes = set(p.eyes); lidset = {o for v in p.lidsets.values() for o in v}; brow = set(p.brows); mouthset = {o for v in p.mouths.values() for o in v}
    legs = [o for o in kids(p.body) if o.name.split('.')[0] in ('leg', 'shoe')]; torso = [o for o in kids(p.body) if o not in headset and o not in skip and o not in legs]
    hip = Vector((0, 0, .64 * T)); store(who + '/body', gather(torso, hip, (.98, .98, Zs), 14000)); info['hip'] = .64 * T * Zs; info['neck'] = [0, neck.y * .98, (neck.z - hip.z) * Zs]
    HS = (hx, hx, hz); store(who + '/head', gather([o for o in headset if o not in eyes | lidset | brow | mouthset], neck, HS, 9000)); [store(f'{who}/m_{m}', gather(p.mouths[m], neck, HS, 7000)) for m in mouths]
    ey = p.eyes[0].matrix_world.translation - neck; info['eye'] = [ey.x * hx, ey.y * hx, ey.z * hz]; store(who + '/eye', gather([p.eyes[0]], p.eyes[0].matrix_world.translation, HS))
    r = p.c['eye']; Gd = S.grid((-r * 1.35,) * 3, (r * 1.35,) * 3, .0026); y, z = Gd[..., 1], Gd[..., 2]; sh = np.abs(S.ln(Gd) - r * 1.085) - r * .085; lc = np.array(p.c['skin']) * .62 + np.array(p.c['under']) * .38
    for nm, d in (('lidU', S.smax(sh, -z, r * .1)), ('lidL', S.smax(sh, z, r * .1))): v, f, _ = S.skinit(d, Gd, .0026); o = U.mesh(nm, (v, f, np.tile(S.V(*lc), (len(v), 1))), p.skinmat); store(f'{who}/{nm}', gather([o], (0, 0, 0), HS, 1500))
    info['brow'] = []; 
    for i, o in enumerate(p.brows): q = o.matrix_world.translation - neck; info['brow'].append([q.x * hx, q.y * hx, q.z * hz]); store(f'{who}/brow{i}', gather([o], o.matrix_world.translation, HS))
    sh_ = (p.d['shoulders'] - .005) * .98; info['shoulder'] = [sh_, .012, (p.sz - .032 - hip.z) * Zs]; A, B = .275 * T, .235 * T; info['arm'] = [A, B]; w = big; up = lambda P: S.cap(P, (0, 0, 0), (0, 0, -A), .062 * w, .052 * w) + S.lumps(P, .0026, 34, 11); fo = lambda P: S.cap(P, (0, 0, 0), (0, 0, -B + .02), .0525 * w, .046 * w) + S.lumps(P, .0026, 34, 12); cf = lambda P: S.cap(P, (0, 0, -B + .026), (0, 0, -B + .004), .0475 * w)
    a = U.mesh('ua', S.make(up, (-.1, -.1, -A - .1), (.1, .1, .1), .006), p.sleeve); b = U.mesh('fa', S.make(fo, (-.1, -.1, -B - .1), (.1, .1, .1), .006), p.sleeve); c = U.mesh('cf', S.make(cf, (-.1, -.1, -B - .1), (.1, .1, .1), .005), p.cuff); store(who + '/armU', gather([a], budget=1600)); store(who + '/armF', gather([b, c], budget=1600))
    for hd in hands: # the thumb is on +X: that is their left hand; the page mirrors it for the right
        v, f, _ = S.hand(hd, 1.0 * (1.10 if big > 1 else .95)); mat = p.skinmat if who != 'dennis' else K.cloth('knitted_fleece', (.85, .82, .72), .22, .5, grey=.55); store(f'{who}/h_{hd}', gather([U.mesh('hand', (v, f, np.tile(S.V(*p.c['skin']), (len(v), 1))), mat)], budget=2200))
    x = .072 * W; info['leg'] = [x, .30 * T * Zs, .29 * T * Zs]; l1, l2 = info['leg'][1:]; a = U.mesh('l1', S.make(lambda P: S.cap(P, (0, 0, 0), (0, 0, -l1), .080 * W, .064 * W) + S.lumps(P, .003, 24, 9), (-.16, -.16, -l1 - .12), (.16, .16, .14), .007), p.trouser); b = U.mesh('l2', S.make(lambda P: S.cap(P, (0, 0, 0), (0, 0, -l2 + .03), .064 * W, .058 * W) + S.lumps(P, .003, 24, 8), (-.14, -.14, -l2 - .1), (.14, .14, .12), .007), p.trouser)
    store(who + '/legU', gather([a], budget=1200)); store(who + '/legL', gather([b], budget=1200)); s = U.mesh('sh', S.make(lambda P: S.smax(S.smin(S.ell(P, (0, -.055, .030), (.050, .098, .044)), S.ell(P, (0, .03, .04), (.044, .055, .046)), .02), .004 - P[..., 2], .004), (-.08, -.18, -.01), (.08, .12, .12), .006), K.paint((.030, .014, .010), .22, .8)); store(who + '/shoe', gather([s], budget=700)); INFO.setdefault('people', {})[who] = info
if __name__ == '__main__':
    common = ('rest', 'smile', 'sad', 'M', 'A', 'E', 'I', 'O', 'U', 'F', 'L')
    G.reset(); Z.lobby(0, 1.7); [setattr(o, 'hide_render', True) for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('pane')]; store('lobby', gather([o for o in bpy.data.objects if not o.hide_render], budget=9000)); INFO['lobbyLights'] = lights()
    G.reset(); G.splat((-.46, 6.07, 1.52), .085, 5, (.8, 1.6), (90, 0, 0), 6); store('splat', gather(list(bpy.data.objects)))
    import shots as X
    X.corridor(); store('corridor', gather(list(bpy.data.objects), budget=9000)); INFO['corridorLights'] = lights(); G.reset(); Z.trolley((0, 0, 0), 0); bpy.context.view_layer.update(); store('trolley', gather(list(bpy.data.objects), budget=5000))
    person('dee', common, ('open', 'relaxed', 'point', 'grip')); person('marcus', common + ('grit', 'scream'), ('open', 'claw', 'relaxed', 'point', 'grip')); person('dennis', common + ('grin',), ('open', 'relaxed', 'grip')); person('halloran', ('rest', 'A', 'E', 'O', 'scream'), ('flat',)); person('rosalind', ('rest', 'smile'), ('grip', 'claw')); person('toby', ('rest', 'sad'), ('grip', 'relaxed'))
    (OUT / 'world.bin').write_bytes(BLOB); INFO['bytes'] = len(BLOB); (OUT / 'world.json').write_text(json.dumps(INFO)); print('PACKED', len(BLOB) / 1e6, 'MB', flush=True)
