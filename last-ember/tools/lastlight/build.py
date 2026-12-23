"""python build.py [name ...] : sculpt every model (or only those named; the rest come from the cache) and write public/ll/models.bin + models.json,
and the skins (skin.py) of those that have one: skin.webp (colour), skin-n.webp (relief), skin-x.webp (shine, glow, tint), each also
at half size (-s) for phones. MIPS below keeps every tile on a grid, so shrunken copies stay clean."""
import sys, json, gzip, pickle, os, time
from multiprocessing import Pool
from pathlib import Path
import horde
try: import things
except ImportError: things = None
OUT = Path(__file__).resolve().parents[2] / 'public' / 'll'; CACHE = Path(os.environ.get('LL_CACHE', '/tmp/lastlight-cache')); L = horde.all_() + (things.all_() if things else []); WIDE, MIPS = 4096, 8
def go(i):
    t = time.time(); m = L[i](); f = CACHE / (m.name + '.pkl'); m.style = horde.SKIN.get(m.name, getattr(m, 'style', None))
    if len(sys.argv) > 1 and m.name not in sys.argv[1:] and f.exists(): return m.name
    b = m.bake(); f.write_bytes(pickle.dumps(b)); print(f"{m.name:12s} {len(b['hi'][0]['p']):5d}v {len(b['hi'][1]):5d}t  {'%dx%d' % b['tile'][0].shape[1::-1] if 'tile' in b else ''}  {time.time()-t:.1f}s", flush=True); return m.name
def skins(baked):
    import numpy as np; from PIL import Image; import skin
    B = [b for b in baked if 'tile' in b]
    if not B: return
    size = [tuple(-(-n // MIPS) * MIPS for n in b['tile'][0].shape[:2]) for b in B]; pos, top = skin.sheet(size, WIDE); H = next(h for h in (1024, 2048, 3072, 4096) if h >= top); print('sheet', WIDE, 'x', H, 'used', top)
    big = [np.full((H, WIDE, 3), v, np.uint8) for v in ((40, 30, 28), (128, 128, 255), (60, 0, 0))]
    for b, (x, y), (h, w) in zip(B, pos, size):
        th, tw = b['tile'][0].shape[:2]; b['uv'] = (b['uv'] + [x, y]) / [WIDE, H]
        for k in range(3): big[k][y:y + h, x:x + w] = np.pad(b['tile'][k], ((0, h - th), (0, w - tw), (0, 0)), 'edge')
    for im, n, q in zip(big, ('skin', 'skin-n', 'skin-x'), (86, 88, 80)):
        im = Image.fromarray(im); half = im.resize((WIDE // 2, H // 2), Image.BOX)
        if n == 'skin-x': im, half = half, half.resize((WIDE // 4, H // 4), Image.BOX)
        im.save(OUT / (n + '.webp'), quality=q, method=6); half.save(OUT / (n + '-s.webp'), quality=q, method=6); print(n, (OUT / (n + '.webp')).stat().st_size // 1024, 'KB, small', (OUT / (n + '-s.webp')).stat().st_size // 1024, 'KB')
if __name__ == '__main__':
    CACHE.mkdir(exist_ok=True, parents=True); OUT.mkdir(exist_ok=True, parents=True)
    with Pool(int(os.environ.get('J', 10))) as p: names = p.map(go, range(len(L)), 1)
    from sculpt import pack
    baked = [pickle.loads((CACHE / (n + '.pkl')).read_bytes()) for n in names]; skins(baked)
    data, idx = pack(baked); (OUT / 'models.bin').write_bytes(data); (OUT / 'models.json').write_text(json.dumps(idx, separators=(',', ':'))); print('total', len(data) // 1024, 'KB; gz', len(gzip.compress(data)) // 1024, 'KB')
