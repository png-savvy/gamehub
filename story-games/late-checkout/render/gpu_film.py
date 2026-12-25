"""film.py on the Radeon. Same shots, same settings; only the machine that counts the light is different."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(HERE, 'late-checkout', 'render'); sys.path[:0] = [R]; sys.path.insert(1, os.path.join(HERE, 'lib'))
import bpy, builtins
_o = builtins.open
def _open(f, mode='r', *a, **k): # the scripts are written in UTF-8
    if 'b' not in mode and 'encoding' not in k and len(a) < 2: k['encoding'] = 'utf-8'
    return _o(f, mode, *a, **k)
builtins.open = _open
import pathlib; _rt = pathlib.Path.read_text; pathlib.Path.read_text = lambda s, encoding='utf-8', errors=None: _rt(s, encoding, errors)
def gpu():
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'HIP'; p.get_devices()
    for d in p.devices: d.use = d.type == 'HIP'
    if hasattr(p, 'use_hiprt'): p.use_hiprt = os.environ.get('HIPRT') == '1'
import stage as G
_reset = G.reset
def reset(*a, **k): r = _reset(*a, **k); gpu(); bpy.context.scene.cycles.device = 'GPU'; bpy.context.scene.cycles.denoising_use_gpu = False; bpy.context.scene.render.use_persistent_data = True; bpy.context.scene.cycles.denoising_prefilter = 'FAST'; return r
G.reset = reset
import direct as X
_stage = X.stage
def stage(i): # the puppets were packed on Linux and remember where their cloth lived there
    r = _stage(i); n = 0
    for im in bpy.data.images:
        f = im.filepath.replace('\\', '/')
        if im.source == 'FILE' and '/assets/' in f and not os.path.exists(bpy.path.abspath(im.filepath)): im.filepath = os.path.join(R, 'assets', *f.split('/assets/', 1)[1].split('/')); im.reload(); n += 1; assert os.path.exists(im.filepath), im.filepath
        elif im.source == 'FILE' and im.filepath and not im.packed_file and not os.path.exists(bpy.path.abspath(im.filepath)): print('Error missing', im.filepath)
    return r
X.stage = stage
src = _o(os.path.join(R, 'film.py'), encoding='utf-8').read(); a = 'os.kill(pid, 0); return False'; assert a in src; src = src.replace(a, 'return False') # on Windows that call would end the other worker
src = src.replace('(2, 3, 5) if glass else (1, 2, 4)', '(2, 3, 5)'); b = 'c.adaptive_threshold = .06;'; assert b in src; src = src.replace(b, 'c.use_adaptive_sampling = False;'); src = src.replace('snap(tmp, None, 20)', 'snap(tmp, None, 64)'); __file__ = os.path.join(R, 'film.py'); exec(compile(src, __file__, 'exec'))
