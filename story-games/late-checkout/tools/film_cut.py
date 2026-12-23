"""Puts the filmed pictures and the demo's sound together: prototype/ink-moving.mp4. python film_cut.py <pictures> '<plan json>'"""
import json, subprocess, sys; from pathlib import Path
import numpy as np, librosa, soundfile as sf
H = Path(__file__).resolve().parent.parent; plan = json.loads(sys.argv[2]); SR = 48000; out = np.zeros((int((plan['total'] / 24 + 1) * SR), 2)); at = 0
snd = {n: librosa.load(H / 'demo' / 'sound' / f'{n}.mp3', sr=SR, mono=False)[0].T for n in ('intro', 'ask', 'a', 'b', 'c')}
for name, a, e in plan['cut']:
    k = round((e - a) * 24) / 24 if '!' not in name else round(e * 24) / 24; i = int(at * SR); n = int(k * SR)
    if '!' not in name: s = snd[name]; s = np.tile(s, (3, 1)) if name == 'ask' else s; s = s[:n + (int(2.0 * SR) if name in 'abc' else 4800)].copy(); s[-4800:] *= np.linspace(1, 0, 4800)[:, None]; s[:240] *= np.linspace(0, 1, 240)[:, None]; m = min(len(s), len(out) - i); out[i:i + m] += s[:m]
    at += k
out = out[:int(plan['total'] / 24 * SR)]; out *= .92 / np.abs(out).max(); sf.write('/tmp/late_film.wav', out, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '24', '-i', f'{sys.argv[1]}/%05d.jpg', '-i', '/tmp/late_film.wav', '-c:v', 'libx264', '-vf', 'hqdn3d=3:2:4:3', '-crf', '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', str(H / 'prototype' / 'ink-moving.mp4')], check=True); print('film', round(at, 1), 's')
