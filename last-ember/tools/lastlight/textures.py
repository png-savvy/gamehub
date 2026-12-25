"""python textures.py <folder of Poly Haven 2k jpgs> [second folder] : packs the CC0 surfaces into public/ll/*.webp
ground: colour strip + (normal x, normal y, height) strip. detail: one strip of (brightness around its mean, normal x, normal y)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = [Path(p) for p in sys.argv[1:]]; OUT = Path(__file__).resolve().parents[2] / 'public' / 'll'; OUT.mkdir(exist_ok=True, parents=True)
def load(t, k, n):
    for s in src:
        f = s / t / (k + '.jpg')
        if f.exists(): return np.asarray(Image.open(f).convert('RGB').resize((n, n), Image.LANCZOS), np.float32) / 255
    raise SystemExit('missing ' + t)
GROUND = ['brown_mud_03', 'forest_leaves_02', 'forest_leaves_03', 'forrest_ground_01', 'forest_ground_04', 'burned_ground_01']
crisp = lambda a, r, k: a + (a - ndi.gaussian_filter(a, (r, r, 0) if a.ndim == 3 else r, mode='wrap')) * k      # seen from high up: small things need a little more contrast than a photograph gives them
N = 1024; A = np.concatenate([crisp(load(t, 'diff', N), 5, .55) for t in GROUND]); B = []
for t in GROUND: n, d = load(t, 'nor', N), load(t, 'disp', N)[..., 0]; d = (d - d.min()) / max(1e-3, d.max() - d.min()); B.append(np.stack([.5 + (n[..., 0] - .5) * 1.25, .5 + (n[..., 1] - .5) * 1.25, d], -1))
save = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT / f, quality=q, method=6)
save(A, 'ground.webp', 80); save(np.concatenate(B), 'ground-n.webp', 82)
# order follows MAT in sculpt.py: skin cloth metal wood stone bone wet leather leaf tint glow bark paint; then what is under the skin: 13 muscle, 14 gut, 15 fat
rng = np.random.RandomState(3); n = 512
def fb(f0, o=4, sq=1):      # sq: how many times longer than wide the grain is
    s = 0
    for k in range(o): g = n / f0 / 2 ** k / 2; s = s + ndi.gaussian_filter(rng.rand(n, n), (g * sq, g), mode='wrap') * 2 ** (o - k) * (n / f0 / 2 ** k) * .5 * sq ** .5
    return (s - s.mean()) / s.std()
def warp(a, m): d1, d2 = fb(5, 3) * m, fb(5, 3) * m; y, x = np.mgrid[:n, :n]; return ndi.map_coordinates(a, [y + d1, x + d2], order=1, mode='wrap')
def made(h, st, lum=None): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * st; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * st; return np.stack([.5 + (h if lum is None else lum) * .1, .5 - gx, .5 + gy], -1)
def real(t, gain=1, st=1.3):
    d = load(t, 'diff', n).mean(-1); nr = load(t, 'nor', n); d = d - ndi.gaussian_filter(d, 60, mode='wrap'); d = crisp(d, 3, .8); d /= max(.02, d.std()); return np.stack([.5 + d * .125 * gain, .5 + (nr[..., 0] - .5) * st, .5 + (nr[..., 1] - .5) * st], -1)
veins = np.abs(fb(5)); pores = np.clip(fb(70, 2) - .9, 0, 3); skin = fb(18) * .5 + fb(60, 2) * .5 - np.clip(.12 - veins, 0, 1) * 6 - pores * .8; wet = fb(10, 3)
fib = warp(fb(26, 3, 9), 9); mus = fib - np.clip(.16 - np.abs(warp(fb(5, 2, 4), 14)), 0, 1) * 13      # bundles of fibres, and the clefts between them
gut = np.sin(np.linspace(0, 1, n, False) * 2 * np.pi * 9)[None, :] * .9 + warp(fb(9, 3), 6) * .7 - np.clip(.1 - np.abs(fb(6, 3)), 0, 1) * 9; r = rng.rand(150, 2) * n; y, x = np.mgrid[:n, :n]; D = np.stack([np.hypot((x - a + n / 2) % n - n / 2, (y - b + n / 2) % n - n / 2) for a, b in r]); D.sort(0); fat = np.clip((D[1] - D[0]) / 14, 0, 1) * 2 - 1 + fb(40, 2) * .15
SETS = dict(skin=made(skin, .06), cloth=real('denim_fabric_03', .9), metal=real('rusty_metal_02', 1.1), wood=real('weathered_planks', 1.25, 1.6), stone=real('concrete_floor_damaged_01', 1.2, 1.7), bone=made(fb(30, 3) - np.clip(fb(60, 2) - 1.2, 0, 3), .05), wet=made(wet, .035), leather=real('fabric_leather_01'), leaf=made(fb(24, 3), .04), tint=real('denim_fabric_03', 1), glow=made(fb(8, 2), .01), bark=real('pine_bark', 1.4), paint=real('green_metal_rust', 1, 1.3), muscle=made(mus, .085), gut=made(gut, .07), fat=made(fat, .16, fat * .6))
save(np.concatenate(list(SETS.values())), 'detail.webp', 84);
for f in ('ground', 'ground-n', 'detail'):      # half size for phones; layer by layer, so that neighbours do not bleed into each other
    im = Image.open(OUT / (f + '.webp')); n = im.width; o = Image.new(im.mode, (n // 2, im.height // 2))
    for y in range(0, im.height, n): o.paste(im.crop((0, y, n, y + n)).resize((n // 2, n // 2), Image.LANCZOS), (0, y // 2))
    o.save(OUT / (f + '-s.webp'), quality=80, method=6)
print({f.name: f.stat().st_size // 1024 for f in OUT.glob('*.webp')})
