"""Sound for the moving demo: the scene, a bed that loops under the question, and one track for each answer. Same instruments as mix.py."""
import json, math, subprocess; from pathlib import Path
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt, fftconvolve
T = Path(__file__).resolve().parent; H = T.parent; A = H / 'audio'; OUT = H / 'demo' / 'sound'; st = json.loads((H / 'demo' / 'story.json').read_text()); SR = 48000; N = SR; g = np.random.default_rng(7)
keep = ('filt =', 'db =', 'def ', 'f = lambda', 'bt =', 'for b, m, d in tune', 'for k in range(6)', 'mz ='); skip = ('def smooth', 'def tuneat'); pre, on = [], False
for l in (T / 'mix.py').read_text().split('\n'): on = on if l.startswith(' ') else l.startswith(keep) and not l.startswith(skip); pre += [l] * on
bus = {}; exec('\n'.join(pre)) # the instruments, straight from the big mix
def start(s): global N, bus; N = int(s * SR); bus = {k: np.zeros((N, 2)) for k in ('voice', 'room', 'fx', 'amb', 'music')}
hum = lambda k=1: bus['amb'].__iadd__((sum(np.sin(2 * np.pi * q * np.arange(N) / SR + p) * a for q, p, a in ((60, 0, 1), (120, 1, .6), (180, 2, .25), (240, .4, .12))) * .0065 * k)[:, None])
def say(i, at, gain=0, pan=0, wet=.24): w, sr = sf.read(A / 'lines' / f'{i}.wav', dtype='float32'); put('voice', filt(norm(librosa.resample(w, orig_sr=sr, target_sr=SR).astype(float)), 70), at, gain, pan, wet)
def tune_(a, s, k, frm=0, speed=1): x = np.tile(loop, 2)[int(frm * SR):][:int(s * speed * SR)]; x = np.interp(np.arange(int(s * SR)) * speed, np.arange(len(x)), x); r = 2400; x[:r] *= np.linspace(0, 1, r); x[-r * 6:] *= np.linspace(1, 0, r * 6); put('music', x, a, k, .15, .5)
def step(k=1): x = noise(.16); t = t_(.16)[:len(x)]; return (filt(x, 60, 420) * np.exp(-t * 34) * 2 + np.sin(2 * np.pi * 62 * t) * np.exp(-t * 26) * .8) * k
t = t_(2.6); ding = sum(np.sin(2 * np.pi * q * t) * np.exp(-t * k) * a for q, k, a in ((1318, 2.2, 1), (2641, 3.6, .45), (3960, 6, .22), (5290, 9, .1)))
def thunk(): x = noise(.3); t = t_(.3)[:len(x)]; return filt(x, 90, 900) * np.exp(-t * 24) * 1.6 + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 18)
loop = np.tile(mz[:int(18 * bt * SR)], 4); ir = np.stack([filt(noise(1.5), 180, 5200) * np.exp(-t_(1.5)[:int(1.5 * SR)] * 4.2) for _ in (0, 1)], 1); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
def done(name, looped=False, fade=.5):
    wet = np.stack([fftconvolve(bus['room'][:, c], ir[:, c]) for c in (0, 1)], 1); w = wet[:N].copy()
    if looped: w[:len(wet) - N] += wet[N:] # the tail comes round to the front, so the loop has no seam
    env = np.convolve(np.abs(bus['voice']).max(1), np.ones(4800) / 4800, 'same'); m = bus['voice'] + w * .85 + bus['fx'] + (bus['amb'] + bus['music']) * (1 - .45 * np.clip(env / .05, 0, 1))[:, None]
    if not looped: n = int(fade * SR); m[-n:] *= np.linspace(1, 0, n)[:, None]
    save(name, np.tanh(m * 1.5) / 1.5 * GAIN)
def save(name, m):
    m = m * min(1, .88 / np.abs(m).max()) * (.72 if name == 'b' else 1); sf.write('/tmp/late_mix.wav', m, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/late_mix.wav', '-b:a', '160k', str(OUT / f'{name}.mp3')], check=True); print(name, round(len(m) / SR, 1), 's, peak', round(float(np.abs(m).max()), 2))
big, _ = sf.read(A / 'mix.wav'); end = int(st['at']['dennis3']['start'] * SR + st['at']['dennis3']['len'] * SR); GAIN = 1.9; save('intro', big[:end])
start(12.0); hum(1); t = t_(12); dr = sum(np.sin(2 * np.pi * round(f(m) * 12) / 12 * t + i) / (1 + .3 * i) for i, m in enumerate((45, 52, 53))) * (1 + .35 * np.sin(2 * np.pi * t / 4)); put('music', dr, 0, -31, 0, .2)
for i in range(24): put('fx', filt(noise(.02), 1800, 6000) * np.linspace(1, 0, 960), i * .5, -25 if i % 2 else -22, .1, .3)
for q, m in ((1.0, 88), (2.5, 86), (4.0, 84), (7.0, 83), (8.5, 81)): put('music', box_(m, 2.6), q, -27, .2 if m % 2 else -.2, .8)
put('voice', breath(.9, 1), 3.0, -25, .3, .3); put('voice', breath(1.1, 0), 4.3, -26, .3, .3); put('fx', drip(), 6.2, -20, .3, .7); done('ask', True)
L = lambda k, n: st[k][n]['len']; w = lambda k, n: st[k][n]['t']
a = L('a', 0); start(a + L('a', 1) + 1.2); hum(); [put('fx', step(), i * .28, -12, 0, .3) for i in range(3)]; put('fx', thunk(), .86, -9, 0, .4); put('fx', squeak(.4), .95, -28, 0, .5); say('s1', w('a', 0), 0, .05); [put('fx', step(), 1.4 + i * .27, -16, .3, .3) for i in range(5)]; tune_(1.0, a - 1.0, -21); say('s2', a + w('a', 1), 1, .0, .15); put('voice', breath(.7, 0), a + w('a', 1) + st['len'].get('s2', 2) + .15, -20, 0, .2); put('fx', ding, a + L('a', 1) - .35, -20, .2, .6); done('a')
b = L('b', 0); start(b + L('b', 1) + 1.2); hum(); n = int((b + L('b', 1)) / .21); [put('fx', step(1.2 if i % 2 else 1), i * .21, -10 if i * .21 < b else -13, -.15, .35) for i in range(n)]; [put('fx', step(.7), .1 + i * .23, -15, .3, .5) for i in range(n - 2)]; [put('fx', squeak(1 if i % 2 else .5), .1 + i * .22, -23, .35, .5) for i in range(int(b / .22))]; tune_(0, b + L('b', 1), -17, 0, 1.75); put('music', drone((33, 34, 45), b + L('b', 1), .4, .1), 0, -23, 0, .3); say('r1', w('b', 0), 1, -.1, .2); say('r2', b + w('b', 1), 0, .05, .4); [put('voice', breath(.28, i % 2), .1 + b * .72 + i * .26, -19, -.1, .2) for i in range(3)]; done('b', fade=1.0)
c = L('c', 0); start(c + L('c', 1) + 1.4); hum(); put('voice', breath(.8, 0), .15, -18, 0, .15); say('j1', w('c', 0), 0, 0, .15); say('j2', c + w('c', 1), 0, .05); tune_(c + .1, L('c', 1) - .1, -20, 0); put('fx', thunk() * .5, c + w('c', 1) + 2.1, -16, 0, .3); put('music', drone((33, 39, 45, 46), 2.2, .05, 1.2), c + L('c', 1) - .75, -21, 0, .4); done('c', fade=.8)
