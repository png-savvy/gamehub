"""Puts pictures and sound together: render/out/takes + audio/beats -> public/film/*.mp4 and public/film/film.json (what plays when, and every subtitle).
python reel.py [node ...]    (only what is missing or older than its pictures is made again; --draft lets missing shots be a still;
--sound keeps the pictures of every film that exists and only lays its new sound under them, for when nothing else has changed)"""
import json, subprocess, sys, hashlib, shutil; from pathlib import Path
import numpy as np, soundfile as sf
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parent.parent; S = json.loads((R / 'story/story.json').read_text()); C = json.loads((R / 'audio/cut_full.json').read_text()); AT = json.loads((R / 'audio/cut.json').read_text())['at']; SH = R / 'render/out/takes'; CL = R / 'render/out/clip'; OUT = R / 'public/film'; OUT.mkdir(parents=True, exist_ok=True)
REUSE = dict(open_bang='wide', clip_door='door', clip_marcus='marcus1', clip_dee='dee1', clip_dennis1='dennis1', clip_dennis2='dennis2', clip_dennis3='dennis3'); W, H, FPS, SR = 1920, 1080, 12, 48000; draft = '--draft' in sys.argv; dub = '--sound' in sys.argv; want = [a for a in sys.argv[1:] if a[0] != '-']
def frames(i):
    if i in REUSE: d = CL / REUSE[i]; return [d / f'{k}.png' for k in json.loads((d / 'order.json').read_text())]
    d = SH / i; f = d / 'order.json'
    if f.exists(): return [d / k for k in json.loads(f.read_text())['order']]
    p = Path('/tmp/proof2') / f'{i}@0.45.png'
    if draft and p.exists(): n = sf.info(R / 'audio/beats' / f'{i}.wav').duration if (R / 'audio/beats' / f'{i}.wav').exists() else 3; return [p] * int(max(1, n - 1.7) * FPS)
    return None
def pictures(p): # a shot is kept as one small video of its pictures: taken apart here, for as long as its film is being made
    v = p.parent / 'frames.mkv'
    if p.exists() or not v.exists(): return p
    d = Path('/tmp/reel_shot') / p.parent.name; q = d / f'{p.stem}.png'
    if not q.exists(): d.mkdir(parents=True, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(v), '-start_number', '0', '-vsync', '0', str(d / '%03d.png')], check=True)
    return q
def when(p): v = p.parent / 'frames.mkv'; return (p if p.exists() else v).stat().st_mtime
def glow(im): # light bleeds off lamps and wet edges, as it does through a real lens
    a = np.asarray(im, np.float32) / 255; l = a.max(2, keepdims=True); b = Image.fromarray(np.clip(a * np.clip((l - .80) / .2, 0, 1) * 255, 0, 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR); g = sum(np.asarray(b.filter(ImageFilter.GaussianBlur(r)).resize((W, H), Image.BILINEAR), np.float32) / 255 * k for r, k in ((4, .16), (14, .13), (34, .10))); return Image.fromarray(np.clip((1 - (1 - a) * (1 - np.clip(g, 0, 1))) * 255, 0, 255).astype(np.uint8))
# Every line was filmed with the same breath before it and after it, which is how a metronome talks. Here people get to interrupt, and silences get to sit.
BY = {b['id']: b for d in S['nodes'].values() for b in d['beats']}; FAST = {'panic', 'terror', 'joy', 'scared', 'upset', 'fury', 'shock'}; HANG = dict(menace=7, eerie=6, deadpan=6, dry=5, grim=5, realise=5, sad=5, guilt=5, haunted=5, tender=4, touched=3, bored=4, sly=3)
def pace(i, before, after):
    """(pictures dropped at the start, pictures dropped at the end or, below nought, held there)"""
    b = BY.get(i, {}); q, n = BY.get(before, {}), BY.get(after, {})
    if 'say' not in b or i in REUSE: return 0, 0
    quick = b['mood'] in FAST; ans = 'say' in q and q['who'] != b['who'] and q['mood'] in FAST | {'delighted', 'smug', 'eager'}; short = len(b['text'].split())
    head = 2 if quick and ans else 1 if quick or ans else 0
    if 'say' in n and n['who'] != b['who'] and n['mood'] in FAST and (quick or short > 5): return head, 4 # cut off
    if quick and 'say' in n: return head, 2
    return head, -HANG.get(b['mood'], 0) if after or b['mood'] in HANG else -3
def cutdown(i, f, x):
    h, t = x; f = f[h:]
    if t > 0: return f[:-t]
    tail = f[-6:]; back = (tail[-2::-1] + tail[1:]) * 3; return f + back[:-t] if t else f # the last half second, there and back: breathing, not frozen
def film(name, ids, ask=False):
    fs = [frames(i) for i in ids]; P = [(0, 0)] * len(ids) if ask else [pace(i, ids[k - 1] if k else None, ids[k + 1] if k + 1 < len(ids) else None) for k, i in enumerate(ids)]
    if any(f is None for f in fs): return None, [i for i, f in zip(ids, fs) if f is None]
    fs = [cutdown(i, f, x) for i, f, x in zip(ids, fs, P)]; HEAD[name] = [x[0] / FPS for x in P]
    out = OUT / f'{name}.mp4'; wavs = [] if ask else [R / 'audio/beats' / f'{i}.wav' for i in ids]; T = [len(f) / FPS for f in fs]
    if any(not w.exists() for w in wavs): return None, [w.stem for w in wavs if not w.exists()]
    newest = max(when(p) for p in {q for f in fs for q in f} | set(wavs) | {Path(__file__)})
    if dub and ask and out.exists(): return T, []
    if not out.exists() or out.stat().st_mtime < newest:
        seq = [(i, p) for i, f in zip(ids, fs) for p in f]; seq += seq[-2:0:-1] if ask else []; cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-framerate', str(FPS), '-i', '-']
        if not ask:
            n = int(sum(T) * SR); m = np.zeros((n + SR * 6, 2), np.float32); t = 0
            for w, d, (h, _t) in zip(wavs, T, P): x, _ = sf.read(w, dtype='float32'); x = x[int(h / FPS * SR):]; k = int(t * SR); x = x[:len(m) - k]; m[k:k + len(x)] += x; t += d
            m = m[:n]; m[-3600:] *= np.linspace(1, 0, 3600)[:, None]; sf.write(f'/tmp/reel_{name}.wav', np.clip(m, -.98, .98), SR); cmd += ['-i', f'/tmp/reel_{name}.wav', '-af', 'acompressor=threshold=-24dB:ratio=2:attack=8:release=200:makeup=1.7,volume=3dB,alimiter=limit=.92:level=0', '-ar', '48000', '-c:a', 'aac', '-b:a', '128k']
        if dub and out.exists():
            new = out.with_suffix('.new.mp4'); k = cmd.index('rawvideo') - 1; subprocess.run(cmd[:k] + ['-i', str(out)] + cmd[cmd.index('-') + 1:] + ['-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-movflags', '+faststart', str(new)], check=True); new.replace(out); Path(f'/tmp/reel_{name}.wav').unlink(missing_ok=True); print('DUB', name, flush=True); return T, []
        p = subprocess.Popen(cmd + ['-vf', 'fps=24,unsharp=5:5:.25,eq=gamma=1.08:saturation=1.06,vignette=PI/9', '-c:v', 'libx264', '-crf', '22', '-preset', 'slow', '-tune', 'animation', '-x264-params', 'aq-mode=3', '-pix_fmt', 'yuv420p', '-g', '48', '-movflags', '+faststart', str(out)], stdin=subprocess.PIPE); last = None; raw = b''
        for i, q in seq:
            if q != last: im = Image.open(pictures(q)).convert('RGB').resize((W, H), Image.LANCZOS); raw = glow(im).tobytes(); last = q
            p.stdin.write(raw)
        p.stdin.close(); assert p.wait() == 0; Path(f'/tmp/reel_{name}.wav').unlink(missing_ok=True); [shutil.rmtree(Path('/tmp/reel_shot') / i, ignore_errors=True) for i in ids]; print('REEL', name, round(sum(T), 1), 's', out.stat().st_size // 1024, 'KB', flush=True)
    return T, []
HEAD = {}
def main():
    man, miss, total = {}, [], 0
    for n, d in S['nodes'].items():
        if want and n not in want and not (OUT / 'film.json').exists(): continue
        runs = []
        for b in d['beats']:
            if runs and not b.get('if') and not runs[-1][0]: runs[-1][1].append(b)
            else: runs.append([b.get('if', ''), [b]])
        parts = []
        for k, (c, bs) in enumerate(runs):
            T, no = film(f'{n}{k}', [b['id'] for b in bs]); miss += no
            if T is None: continue
            t, sub = 0, []
            for b, L, h in zip(bs, T, HEAD[f'{n}{k}']):
                if 'say' in b: a = (AT[REUSE[b['id']]]['lines'][0][1] if b['id'] in REUSE else .30) - h; e = a + C[b['say']]['len']; sub.append([round(t + max(0, a - .1), 2), round(t + min(L, e + .45), 2), b['who'], b['text']])
                t += L
            f = OUT / f'{n}{k}.mp4'; parts.append(dict(f=f.name, v=hashlib.md5(f.read_bytes()).hexdigest()[:8], len=round(t, 2), sub=sub, **({'if': c} if c else {}))); total += t
        man[n] = dict(parts=parts)
        if 'ask' in d:
            T, no = film(f'ask_{n}', [f'ask_{n}'], True); miss += no
            if T: f = OUT / f'ask_{n}.mp4'; man[n]['ask'] = dict(f=f.name, v=hashlib.md5(f.read_bytes()).hexdigest()[:8])
    (OUT / 'film.json').write_text(json.dumps(man, ensure_ascii=False, separators=(',', ':'))); print(round(total / 60, 1), 'minutes of film,', sum(f.stat().st_size for f in OUT.glob('*.mp4')) >> 20, 'MB; missing', len(miss), miss[:12])
if __name__ == '__main__': main()
