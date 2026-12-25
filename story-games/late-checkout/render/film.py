"""Shoots the whole night. Several of these can run side by side; each takes the next beat nobody has started.
blender -b --factory-startup -P film.py -- [beat ...]   (all of them if none are named)
The camera never moves inside a shot, so the empty room is photographed once, well, and after that only the part of the picture
where something moves is photographed again, twelve times a second for mouths and six for bodies. Pictures land in out/takes/<beat>/."""
import sys, os, json, time, hashlib, math, traceback, shutil; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent))
import direct as X, perform as P, bpy, stage as G, finish as F, numpy as np
from bpy_extras.object_utils import world_to_camera_view as project
from mathutils import Vector as V
from PIL import Image
FILM = G.OUT / 'takes'; FILM.mkdir(exist_ok=True); W, H = 1920, 1080; SPP = int(os.environ.get('SPP', 8))
def lens(spp, glass=False):
    sc = bpy.context.scene; r = sc.render; r.resolution_x, r.resolution_y = W, H; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 5; c = sc.cycles; c.samples = spp; c.adaptive_threshold = .06; c.adaptive_min_samples = 6; c.diffuse_bounces, c.glossy_bounces, c.max_bounces = (2, 3, 5) if glass else (1, 2, 4); sc.view_settings.exposure = 0
def snap(tmp, box=None, spp=None):
    """Photograph all of it, or only (x0, y0, x1, y1) in pixels."""
    r = bpy.context.scene.render; bpy.context.scene.cycles.samples = spp or SPP; r.use_border = box is not None; r.use_crop_to_border = box is not None
    if box: x0, y0, x1, y1 = box; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (x0 + .3) / W, min(1, (x1 + .3) / W), (H - y1 + .3) / H, min(1, (H - y0 + .3) / H)
    r.filepath = str(tmp); bpy.ops.render.render(write_still=True); return np.asarray(Image.open(tmp).convert('RGB'), np.float32)
def paste(base, im, box, feather):
    x0, y0, x1, y1 = box; h, w = im.shape[:2]; x1, y1 = x0 + w, y0 + h; ramp = lambda n, a, b: np.minimum(np.where(a, 1, np.clip((np.arange(n) + .5) / feather, 0, 1)), np.where(b, 1, np.clip((n - np.arange(n) - .5) / feather, 0, 1))); m = (ramp(h, y0 <= 0, y1 >= H)[:, None] * ramp(w, x0 <= 0, x1 >= W)[None])[..., None]; m = m * m * (3 - 2 * m); out = base.copy(); out[y0:y1, x0:x1] = out[y0:y1, x0:x1] * (1 - m) + im * m; return out
def smear(a, n):
    k = np.hanning(2 * n + 3)[1:-1]; k /= k.sum(); return np.stack([np.convolve(np.pad(a[:, c], n, 'edge'), k, 'valid') for c in range(a.shape[1])], 1)
def spill(base, im, box, reach=255):
    """A shadow does not stop at the edge of the piece that was photographed again: carry the change of light on past it, fading."""
    x0, y0 = box[:2]; h, w = im.shape[:2]; x1, y1 = x0 + w, y0 + h; old = base[y0:y1, x0:x1]; s = 15; out = base.copy()
    if h < 40 or w < 40: return out
    q = lambda a, b: np.clip((smear(a, 33) + 6) / (smear(b, 33) + 6), .3, 1.5)
    lf, rt = (q(im[:, c].mean(1), old[:, c].mean(1)) for c in (slice(0, s), slice(-s, None))); tp, bt = (q(im[r].mean(0), old[r].mean(0)) for r in (slice(0, s), slice(-s, None)))
    X, Y = np.arange(W), np.arange(H); dx = np.maximum(np.maximum(x0 - X, X - x1 + 1), 0)[None].repeat(H, 0); dy = np.maximum(np.maximum(y0 - Y, Y - y1 + 1), 0)[:, None].repeat(W, 1); cx, cy = np.clip(X - x0, 0, w - 1), np.clip(Y - y0, 0, h - 1)
    side = np.where((X < x0)[None, :, None], lf[cy][:, None], rt[cy][:, None]); ends = np.where((Y < y0)[:, None, None], tp[cx][None], bt[cx][None]); a, b = dx[..., None].astype(float), dy[..., None].astype(float); r = (side * a + ends * b) / np.maximum(a + b, 1e-6); f = np.clip(1 - np.hypot(a, b) / reach, 0, 1); f = f * f * (3 - 2 * f); r = np.where(a + b > 0, 1 + (r - 1) * f, 1)
    u, v = np.arange(w)[None, :, None], np.arange(h)[:, None, None]; ws = [(1. / (d + 1) ** 2 if on else 0. * d) for d, on in ((u, x0 > 0), (w - 1 - u, x1 < W), (v, y0 > 0), (h - 1 - v, y1 < H))]; tot = sum(ws) + 1e-9; r[y0:y1, x0:x1] = (ws[0] * lf[:, None] + ws[1] * rt[:, None] + ws[2] * tp[None] + ws[3] * bt[None] + 1e-9) / tot # and inside, where the new piece fades in over the old picture, or its edge shows as a hairline
    lamp = np.clip((out.max(2, keepdims=True) - 150) / 80, 0, 1); return out * (r + (1 - r) * lamp) # a lamp stays as bright as it is
def settle(plate, whole, box):
    """The empty room as it looks with somebody standing in it: their shadow and colour on everything they do not cover, and an even guess behind them."""
    x0, y0 = box[:2]; h, w = whole[y0:box[3], x0:box[2]].shape[:2]; x1, y1 = x0 + w, y0 + h; out = whole.copy(); out[y0:y1, x0:x1] = spill(plate, whole[y0:y1, x0:x1], (x0, y0, x1, y1))[y0:y1, x0:x1]; return out
def bounds(pts, pad, low=0):
    cam = bpy.context.scene.camera; sc = bpy.context.scene; q = [project(sc, cam, p) for p in pts]
    if any(p.z < .05 for p in q): return (0, 0, W, H)
    if not q: return None
    xs, ys = [p.x * W for p in q], [(1 - p.y) * H for p in q]; b = (max(0, int(min(xs) - pad)), max(0, int(min(ys) - pad)), min(W, int(max(xs) + pad)), min(H, int(max(ys) + pad + low))); return b if b[2] - b[0] > 4 and b[3] - b[1] > 4 else None
def corners(o): return [o.matrix_world @ V(c) for c in o.bound_box]
def visible(p): return [o for o in p.root.children_recursive if o.type in ('MESH', 'CURVE', 'FONT') and not o.hide_render]
def lips(p):
    c = p.c; w = c['mw'] * 1.65 + .018; return [p.head.matrix_world @ V((x, y, z)) for x in (-w, w) for y in (-.215, -.05) for z in (c['mz'] - .062, c['mz'] + .040)]
def shoot(i):
    t0 = time.time(); d = FILM / i; d.mkdir(exist_ok=True); tmp = d / 'tmp.png'; sh = X.stage(i); lens(SPP, X.BEATS.get(i, {}).get('shot') == 'glass' or 'taken' in i or i == 'ask_open'); F.finish(sh); n = max(1, round(sh.T * P.FPS)); order = []; made = {}; plates = {}; settled = set(); bodies = {}; shots = 0
    for p, pf in sh.still: P.put(p, pf.state(0))
    movers = [q for o in sh.movers for q in ([o] + list(o.children_recursive)) if q.type != 'EMPTY']; light = sh.tick is not None and not sh.movers; hidden = {o: o.hide_render for o in movers}
    def save(im): k = len(made); f = f'{k:03}.jpg'; Image.fromarray(np.clip(im + .5, 0, 255).astype(np.uint8)).save(d / f, quality=96, subsampling=0); return f
    for fr in range(n):
        st, x = s = sh.frame(fr); mouths = tuple(q['m'] for q in st); key = repr(([{k: v for k, v in q.items() if k != 'm'} for q in st], x)); full = repr((key, mouths))
        if full in made: order.append(made[full]); continue
        if key not in bodies:
            bodies.clear(); sh.put(s); bpy.context.view_layer.update()
            if sh.full: im = snap(tmp); shots += 1
            else:
                pk = repr(x) if light else ''
                if pk not in plates:
                    for (p, _), q in zip(sh.cast, st): p.hidden = None; p.show(False)
                    for o in movers: o.hide_render = True
                    plates[pk] = snap(tmp, None, 20); shots += 1
                    for o in movers: o.hide_render = hidden[o]
                    for p, _ in sh.cast: p.hidden = None; p.show(True); [setattr(o, 'hide_render', True) for v in p.lidsets.values() for o in v]
                    sh.put(s); bpy.context.view_layer.update()
                b = bounds([c for (p, _), q in zip(sh.cast, st) if not q['gone'] for o in visible(p) for c in corners(o)] + [c for o in movers if not o.hide_render for c in corners(o)], 36, 30); whole = None
                if b and not light and pk not in settled: settled.add(pk); whole = snap(tmp); shots += 1; plates[pk] = settle(plates[pk], whole, b)
                if whole is not None: im = whole
                elif b: pic = snap(tmp, b); im = paste(spill(plates[pk], pic, b), pic, b, 21); shots += 1
                else: im = plates[pk]
            bodies[key] = (im, mouths)
        else:
            base, m0 = bodies[key]; im = base; sh.put(s); bpy.context.view_layer.update()
            for (p, _), a, m in zip(sh.cast, m0, mouths):
                if a != m:
                    b = bounds(lips(p), 11)
                    if b: im = paste(im, snap(tmp, b), b, 9); shots += 1
        made[full] = save(im); order.append(made[full])
    tmp.unlink(missing_ok=True); (d / 'order.json').write_text(json.dumps(dict(T=n / P.FPS, order=order, full=bool(sh.full)))); print('FILMED', i, f'{n} frames, {shots} photographs, {time.time() - t0:.0f} s', flush=True)
def claim(i):
    try: os.mkdir(FILM / (i + '.lock')); (FILM / (i + '.lock') / 'pid').write_text(str(os.getpid())); return True
    except FileExistsError:
        try: pid = int((FILM / (i + '.lock') / 'pid').read_text()); os.kill(pid, 0); return False
        except (ProcessLookupError, ValueError): shutil.rmtree(FILM / (i + '.lock'), ignore_errors=True); return claim(i)
        except FileNotFoundError: return False
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; ids = a or (list(X.BEATS) + list(X.ASKS))[::-1 if os.environ.get('BACKWARDS') else 1]; stop = time.time() + float(os.environ.get('SHIFT', 3000))
    clip = ('open_bang', 'clip_door', 'clip_marcus', 'clip_dee', 'clip_dennis1', 'clip_dennis2', 'clip_dennis3') # these were already shot for the trailer
    for i in ids:
        if i in clip: continue
        if time.time() > stop: sys.exit(3) # a fresh Blender now and then keeps memory down
        if (FILM / i / 'order.json').exists() or not claim(i): continue
        if i in X.BEATS and 'say' in X.BEATS[i] and X.BEATS[i]['say'] not in X.CUT: shutil.rmtree(FILM / (i + '.lock')); continue # not recorded yet
        try: shoot(i)
        except Exception as e: print('FAILED', i, repr(e), flush=True); traceback.print_exc()
        shutil.rmtree(FILM / (i + '.lock'), ignore_errors=True)
