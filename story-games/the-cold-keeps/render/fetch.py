#!/usr/bin/env python3
"""Download the CC0 assets the scenes use into render/assets/ (skips files already there): python3 render/fetch.py
People: MakeHuman base mesh, rig and shapes (CC0). Surfaces and props: Poly Haven (CC0)."""
import json, urllib.request
from pathlib import Path

A = Path(__file__).resolve().parent / 'assets'
UA = {'User-Agent': 'asset-fetch/1.0'}
def get(url, dst):
    if dst.exists(): return
    dst.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r: dst.write_bytes(r.read())
MH = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/'
H = {'base.obj': '3dobjs/base.obj', 'rig.json': 'rigs/default.mhskel', 'weights.json': 'rigs/default_weights.mhw', 'eye.obj': 'eyes/high-poly/high-poly.obj', 'eye.mhclo': 'eyes/high-poly/high-poly.mhclo', 'eye.png': 'eyes/materials/brown_eye.png', 'LICENSE.md': '../../LICENSE.ASSETS.md'}
for r in ('african', 'asian', 'caucasian'):
    for s in ('male', 'female'):
        for a in ('young', 'old'): H[f'{r}-{s}-{a}.target'] = f'targets/macrodetails/{r}-{s}-{a}.target'
for s in ('male', 'female'):
    for a in ('young', 'old'):
        for w in ('minweight', 'averageweight', 'maxweight'):
            for m in ('minmuscle', 'averagemuscle', 'maxmuscle'): H[f'{s}-{a}-{m}-{w}.target'] = f'targets/macrodetails/universal-{s}-{a}-{m}-{w}.target'
for e in ('mouth-open', 'eye-left-closure', 'eye-right-closure', 'eyebrows-left-inner-up', 'eyebrows-right-inner-up', 'eyebrows-left-down', 'eyebrows-right-down', 'eye-left-opened-up', 'eye-right-opened-up', 'mouth-retraction', 'mouth-depression', 'mouth-corner-puller'): H[e + '.target'] = f'targets/expression/units/caucasian/{e}.target'
for k, v in H.items(): get(MH + v, A / 'human' / k)
print('people', len(H), flush=True)
def files(x):
    with urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/' + x, headers=UA), timeout=60) as r: return json.loads(r.read())
for m in (A.parent / 'models.txt').read_text().split():
    if (A / 'models' / m / f'{m}.gltf').exists(): continue
    g = files(m)['gltf']['1k']['gltf']; get(g['url'], A / 'models' / m / f'{m}.gltf')
    for rel, f in g['include'].items(): get(f['url'], A / 'models' / m / rel)
    print('model', m, flush=True)
for t in (A.parent / 'textures.txt').read_text().split():
    if (A / 'textures' / t / 'diff.jpg').exists(): continue
    f = files(t)
    for kind, n in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('Displacement', 'disp')):
        if kind in f: get(f[kind]['2k']['jpg']['url'], A / 'textures' / t / f'{n}.jpg')
    print('texture', t, flush=True)
