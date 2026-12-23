"""python textures.py <folder of Poly Haven 1k jpgs> [second folder] : packs the CC0 surfaces into public/ll/*.webp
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
N = 768; A = np.concatenate([load(t, 'diff', N) for t in GROUND]); B = []
for t in GROUND: n, d = load(t, 'nor', N), load(t, 'disp', N)[..., 0]; d = (d - d.min()) / max(1e-3, d.max() - d.min()); B.append(np.stack([n[..., 0], n[..., 1], d], -1))
save = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT / f, quality=q, method=6)
save(A, 'ground.webp', 78); save(np.concatenate(B), 'ground-n.webp', 80)
# order follows MAT in sculpt.py: skin cloth metal wood stone bone wet leather leaf tint glow bark paint
rng = np.random.RandomState(3); n = 256
def fb(f0, o=4):
    s = 0
    for k in range(o): s = s + ndi.gaussian_filter(rng.rand(n, n), n / f0 / 2 ** k / 2, mode='wrap') * 2 ** (o - k) * (n / f0 / 2 ** k) * .5
    return (s - s.mean()) / s.std()
def made(h, st): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * st; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * st; return np.stack([.5 + h * .09, .5 - gx, .5 + gy], -1)
def real(t, gain=1):
    d = load(t, 'diff', n).mean(-1); nr = load(t, 'nor', n); d = d - ndi.gaussian_filter(d, 40, mode='wrap'); d /= max(.02, d.std()) ; return np.stack([.5 + d * .1 * gain, nr[..., 0], nr[..., 1]], -1)
veins = np.abs(fb(5)); skin = fb(18) * .5 + fb(50, 2) * .5 - np.clip(.12 - veins, 0, 1) * 6; wet = fb(10, 3)
SETS = dict(skin=made(skin, .06), cloth=real('denim_fabric_03', .8), metal=real('rusty_metal_02'), wood=real('weathered_planks', 1.2), stone=real('concrete_wall_006', 1.2), bone=made(fb(30, 3), .05), wet=made(wet, .035), leather=real('fabric_leather_01'), leaf=made(fb(24, 3), .04), tint=real('denim_fabric_03', .9), glow=made(fb(8, 2), .01), bark=real('pine_bark', 1.4), paint=real('rusty_painted_metal', .8))
save(np.concatenate(list(SETS.values())), 'detail.webp', 82); print({f.name: f.stat().st_size // 1024 for f in OUT.glob('*.webp')})
