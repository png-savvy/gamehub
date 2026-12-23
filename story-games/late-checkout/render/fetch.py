#!/usr/bin/env python3
"""Download the CC0 assets the scenes use into render/assets/ (skips files already there): python3 render/fetch.py
Surfaces and props: Poly Haven (CC0). The puppets are our own (sculpt.py)."""
import json, urllib.request
from pathlib import Path

A = Path(__file__).resolve().parent / 'assets'
UA = {'User-Agent': 'asset-fetch/1.0'}
def get(url, dst):
    if dst.exists(): return
    dst.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r: dst.write_bytes(r.read())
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
