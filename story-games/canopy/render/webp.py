#!/usr/bin/env python3
"""Turn the Blender PNGs in public/art-blender/ into the .webp files the game serves (and drop the PNGs)."""
from pathlib import Path
from PIL import Image

d = Path(__file__).resolve().parent.parent / 'public' / 'art-blender'
for png in sorted(d.glob('*.png')):
    Image.open(png).convert('RGB').save(png.with_suffix('.webp'), 'WEBP', quality=86, method=5)
    png.unlink()
    print(png.stem)
