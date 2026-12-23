"""Pictures, question card and sound into one film: audio/cut.json + render/out/clip + card + audio/mix.wav -> prototype/clip.mp4"""
import json, subprocess, math
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance
R = Path(__file__).resolve().parent.parent; C = json.loads((R / 'audio/cut.json').read_text()); F = R / 'render/out/film'; subprocess.run(['rm', '-rf', str(F)]); F.mkdir(parents=True); n = 0; W, H = 1280, 720
def put(im):
    global n; im.convert('RGB').save(F / f'{n:05}.png'); n += 1
for s in C['order']:
    d = R / 'render/out/clip' / s; o = json.loads((d / 'order.json').read_text()); assert len(o) == round(C['at'][s]['len'] * 12), (s, len(o)); last = None
    for k in o:
        if k != last: im = Image.open(d / f'{k}.png').convert('RGB').resize((W, H), Image.LANCZOS); last = k
        put(im)
ask = Image.open(R / 'render/out/ask.png').convert('RGB'); card = lambda f: Image.open(R / 'card' / f).convert('RGBA')
def over(f, a=1.0): c = card(f); c.putalpha(c.getchannel('A').point(lambda v: int(v * a))); i = ask.convert('RGBA'); i.alpha_composite(c); return i
for f, k in (('q0.png', 9), ('q1.png', 5), ('q2.png', 5), ('q3.png', 33), ('q4.png', 14)):
    for i in range(k): put(over(f, min(1, (i + 1) / 4) if f == 'q0.png' else 1))
end = card('end.png').convert('RGB'); [put(end) for _ in range(round(9.5 * 12) - 66)]
(R / 'prototype').mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '12', '-i', str(F / '%05d.png'), '-i', str(R / 'audio/mix.wav'), '-vf', 'fps=24,unsharp=5:5:.45,eq=gamma=1.10:saturation=1.04,noise=alls=2:allf=t,vignette=PI/9', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', str(R / 'prototype/clip.mp4')], check=True); print(n, 'pictures', n / 12, 's')
