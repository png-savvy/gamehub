#!/usr/bin/env python3
"""Turn the renders into what the game loads: python3 render/develop.py [names]   (needs opencv-python, OpenEXR and numpy)
public/shots/<name>.c.webp and .t.webp hold light, squeezed as x/(1+x) then gamma, so the page can add them up again; .d.webp is nearness."""
import sys
import cv2, json, numpy as np, OpenEXR
from pathlib import Path
R = Path(__file__).resolve().parent; O = R.parent / 'public' / 'shots'; O.mkdir(parents=True, exist_ok=True)
names = sys.argv[1:] or sorted({p.name.split('.')[0] for p in (R / 'out').glob('*.cold.*.exr')})
sheet = json.loads((O / 'shots.json').read_text()) if (O / 'shots.json').exists() else {}
def exr(n, k):
    c = OpenEXR.File(str(next((R / 'out').glob(f'{n}.{k}.*.exr')))).channels(); a = c['RGB'].pixels if 'RGB' in c else np.stack([c[x].pixels for x in 'RGB'], -1) if 'R' in c else next(iter(c.values())).pixels
    return a.astype(np.float32)[..., ::-1] if a.ndim == 3 else a.astype(np.float32)
for n in names:
    for k, s in (('cold', 'c'), ('torch', 't')):
        x = np.maximum(exr(n, k), 0); y = (x / (1 + x)) ** (1 / 2.2); y += (np.random.rand(*y.shape[:2], 1) - .5) / 255
        cv2.imwrite(str(O / f'{n}.{s}.webp'), np.clip(y * 255 + .5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])
    # one small flat picture, for phones and the notebook
    x = np.maximum(exr(n, 'cold'), 0) * 2.2 + np.maximum(exr(n, 'torch'), 0) * 2.2; x = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14); cv2.imwrite(str(O / f'{n}.s.webp'), cv2.resize((np.clip(x, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8), (640, 360), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
    z = exr(n, 'depth'); z = z[..., 0] if z.ndim == 3 else z; near = np.percentile(z, 1); d = np.clip(near / np.maximum(z, 1e-3), 0, 1); d = cv2.GaussianBlur(cv2.dilate(d, np.ones((7, 7))), (0, 0), 5)
    cv2.imwrite(str(O / f'{n}.d.webp'), cv2.resize((d * 255).astype(np.uint8), (640, 360), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
    sheet[n] = json.loads((R / 'out' / f'{n}.json').read_text())
(O / 'shots.json').write_text(json.dumps(sheet, sort_keys=True, indent=0)); print(len(names), 'developed')
