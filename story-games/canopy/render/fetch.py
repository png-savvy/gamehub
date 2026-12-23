#!/usr/bin/env python3
"""Download the CC0 Poly Haven assets the Blender sets use into render/assets/ (skips files already there).

  python3 render/fetch.py
"""
import json, urllib.request
from pathlib import Path

ASSETS = Path(__file__).resolve().parent / 'assets'
UA = {'User-Agent': 'canopy-render/0.1'}
MODELS = ['island_tree_01', 'island_tree_02', 'island_tree_03', 'jacaranda_tree', 'tree_small_02', 'fern_02', 'anthurium_botany_01',
          'calathea_orbifolia_01', 'pachira_aquatica_01', 'shrub_01', 'shrub_02', 'shrub_03', 'shrub_04', 'grass_medium_02',
          'Barrel_01', 'barrel_03', 'root_cluster_01', 'dead_tree_trunk_02', 'boulder_01']
TEXTURES = ['red_dirt_mud_01', 'rusty_corrugated_iron', 'forest_ground_04', 'brown_mud_leaves_01', 'bark_brown_02', 'weathered_planks']
HDRIS = ['kloofendal_misty_morning_puresky', 'misty_dawn', 'kloofendal_overcast_puresky']


def get(url, dst):
    if dst.exists():
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        dst.write_bytes(r.read())


def files(asset):
    with urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{asset}', headers=UA), timeout=60) as r:
        return json.loads(r.read())


for m in MODELS:
    g = files(m)['gltf']['1k']['gltf']
    get(g['url'], ASSETS / 'models' / m / f'{m}.gltf')
    for rel, f in g['include'].items():
        get(f['url'], ASSETS / 'models' / m / rel)
    print('model', m, flush=True)
for t in TEXTURES:
    f = files(t)
    for kind, name in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('Displacement', 'disp')):
        if kind in f:
            get(f[kind]['2k']['jpg']['url'], ASSETS / 'textures' / t / f'{name}.jpg')
    print('texture', t, flush=True)
for h in HDRIS:
    get(files(h)['hdri']['2k']['exr']['url'], ASSETS / 'hdri' / f'{h}.exr')
    print('hdri', h, flush=True)
