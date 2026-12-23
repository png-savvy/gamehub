"""The soundtrack: voices in their rooms, a storm, a hotel that hums, and one tired tune. Every sound here is made from scratch."""
import json, sys, math
from pathlib import Path
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt, fftconvolve
A = Path(__file__).resolve().parent.parent / 'audio'; C = json.loads((A / 'cut.json').read_text()); SR = 48000; TAIL = 9.5; N = int((C['end'] + TAIL) * SR); g = np.random.default_rng(7); at = C['at']; S = lambda n: at[n]['start']; E = lambda n: S(n) + at[n]['len']
filt = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), 'bandpass' if lo and hi else 'highpass' if lo else 'lowpass', fs=SR, output='sos'), x)
db = lambda d: 10 ** (d / 20); t_ = lambda s: np.arange(int(s * SR)) / SR; noise = lambda s: g.standard_normal(int(s * SR))
def smooth(pts, n=N): x, y = zip(*pts); return np.interp(np.arange(n) / SR, x, y)
bus = {k: np.zeros((N, 2)) for k in ('voice', 'room', 'fx', 'amb', 'music')}
def put(b, x, at_, gain=0, pan=0, wet=0):
    i = int(at_ * SR); x = x[:max(0, N - i)] * db(gain); lr = np.stack([x * math.cos((pan + 1) * math.pi / 4), x * math.sin((pan + 1) * math.pi / 4)], 1) * 1.414; bus[b][i:i + len(x)] += lr
    if wet: bus['room'][i:i + len(x)] += lr * wet
def norm(x, r=.09): a = np.abs(x) > np.abs(x).max() * .08; return x * r / np.sqrt((x[a] ** 2).mean())
# --- voices
gain = dict(h1=1, h2=0, m1=0, m2=-1.0, d1=0, d2=0, n1=0, n2=.5, n3=0, m3=0)
for n, d in at.items():
    for i, t0 in d.get('lines', []):
        w, sr = sf.read(A / 'lines' / f'{i}.wav', dtype='float32'); x = norm(librosa.resample(w, orig_sr=sr, target_sr=SR).astype(float)); x = filt(x, 70)
        if i[0] == 'h': thru = filt(filt(x, 180, 1500), None, 2300) * 1.7 + filt(x, 1500, 5200) * .17; put('voice', thru, S(n) + t0, gain[i], 0, .30) # he is behind the glass
        elif i[0] == 'n': put('voice', x + .18 * filt(x, None, 240), S(n) + t0, gain[i], .06, .26)
        else: put('voice', x, S(n) + t0, gain[i], -.05 if i[0] == 'd' else .07, .13)
# --- the storm: loud in front of the door, a wall away in the corridor
rain = filt(noise(N / SR), 400, 7500) * .5 + filt(noise(N / SR), 2500, 11000) * .35; r2 = filt(noise(N / SR), 400, 7500) * .5 + filt(noise(N / SR), 2500, 11000) * .35; wind = filt(noise(N / SR), 90, 420) * (1 + .7 * np.sin(np.arange(N) / SR * .7) * np.sin(np.arange(N) / SR * 1.9 + 1))
near = {'wide': .55, 'door': 1.0, 'marcus1': .42, 'dee1': .36, 'door2': 1.0, 'marcus2': .32, 'dennis1': .06, 'marcus3': .30, 'dennis2': .05, 'dee2': .28, 'dennis3': .03}; pts = []
for n in C['order']: pts += [(S(n) + .03, near[n]), (E(n) - .03, near[n])]
pts += [(C['end'] + 5, .04), (C['end'] + 6, .30), (C['end'] + TAIL, .0)]; e = smooth(pts); bus['amb'] += np.stack([rain, r2], 1) * e[:, None] * .050; bus['amb'] += np.stack([wind, np.roll(wind, 900)], 1) * (e * .5 + .10)[:, None] * .10
hum = sum(np.sin(2 * np.pi * f * np.arange(N) / SR + p) * a for f, p, a in ((60, 0, 1), (120, 1, .6), (180, 2, .25), (241, .4, .12))); cor = smooth([q for n in C['order'] for q in ((S(n) + .02, 1. if n.startswith('dennis') else .25), (E(n) - .02, 1. if n.startswith('dennis') else .25))] + [(C['end'] + 5, 1), (C['end'] + 5.4, 0)]); bus['amb'] += (hum * cor * .0065)[:, None]
def thunder(s, near=1): x = noise(s); t = t_(s)[:len(x)]; crack = filt(x, 900) * np.exp(-t * 16) * .55 * near; roll = filt(x, 28, 130, 2) * (np.exp(-t * .9) + .7 * np.exp(-((t - .8) / .35) ** 2)) * 2.6; return crack + roll
put('fx', thunder(5), .20, -10, -.2, .2); put('fx', thunder(5.5, 1.5), S('door2') + at['door2']['flash'][0], -6, .1, .25); put('fx', thunder(5, .2), S('dee2') + .2, -19, .4, .2)
def thud(k=1): x = noise(.35); t = t_(.35)[:len(x)]; f = 74 * np.exp(-t * 9) + 48; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 15) * 1.0 + filt(x, 120, 900) * np.exp(-t * 38) * 1.4 + filt(x, 2200, 6500) * np.exp(-t * 26) * .35 * (1 + .8 * np.sin(2 * np.pi * 43 * t))) * k
for n in ('wide', 'door', 'door2'):
    for i, h in enumerate(at[n]['hits']): put('fx', thud(1 + .15 * (i % 3)), S(n) + h, -13 if n == 'wide' else -11, -.05, .5)
gone = S('door2') + at['door2']['gone']; w = noise(.5); t = t_(.5)[:len(w)]; put('fx', filt(w, 300, 2400) * np.sin(np.pi * t / .5) ** 2, gone - .02, -15, 0, .4); put('fx', thud(1.5), gone + .34, -9, .2, .7)
# --- the lift arrives; a trolley with one bad wheel
t = t_(2.6); ding = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in ((1318, 2.2, 1), (2641, 3.6, .45), (3960, 6, .22), (5290, 9, .1))); put('fx', ding, E('marcus2') - .62, -20, .35, .55)
def squeak(k): s = .30; t = t_(s); f = 1050 + 420 * np.sin(np.pi * t / s) * k + 40 * np.sin(2 * np.pi * 31 * t); p = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(p) + .4 * np.sin(2 * p) + .2 * np.sin(3 * p)) * np.sin(np.pi * t / s) ** 1.5 * (.7 + .3 * g.random())
for i in range(4): put('fx', squeak(1 if i % 2 else .6), S('dennis1') - .30 + i * .40, -31 + i * 2.2, .3 - i * .05, .6)
roll = filt(noise(1.9), 60, 340); put('fx', roll * np.interp(np.arange(len(roll)), [0, len(roll) * .75, len(roll)], [.2, 1, 0]) * (1 + .5 * np.sign(np.sin(np.arange(len(roll)) / SR * 40))), S('dennis1') - .45, -20, .2, .3)
def drip(): t = t_(.09); return np.sin(2 * np.pi * np.cumsum(700 + 5200 * t) / SR) * np.exp(-t * 60)
for s in (S('dennis2') + .15, E('dennis2') - .45, S('dennis3') + .35, E('dennis3') - 1.0, E('dennis3') - .3): put('fx', drip(), s, -20, -.15, .7)
def breath(s, up): x = filt(noise(s), 350, 2100 if up else 1300); t = t_(s)[:len(x)]; return x * np.sin(np.pi * t / s) ** 1.6 * (1 + .55 * np.sign(np.sin(2 * np.pi * 27 * t + 3 * np.sin(9 * t))) * (not up))
for s, u in ((S('dennis1') + 1.15, 1), (S('dennis2') + .02, 1), (E('dennis2') - .55, 0), (S('dennis3') + .1, 1), (E('dennis3') - 1.05, 0)): put('voice', breath(.6, u), s, -25, .06, .3)
# --- music. A lift tune that has been playing since 1931, and what is underneath it
f = lambda m: 440 * 2 ** ((m - 69) / 12); wow = lambda s: 1 + .0045 * np.sin(2 * np.pi * .55 * np.arange(int(s * SR)) / SR) + .0012 * np.sin(2 * np.pi * 6.3 * np.arange(int(s * SR)) / SR)
def box_(m, s=2.6): t = t_(s); q = f(m); return (np.sin(2 * np.pi * q * t) * np.exp(-t * 1.9) + .42 * np.sin(2 * np.pi * q * 3.01 * t) * np.exp(-t * 5) + .16 * np.sin(2 * np.pi * q * 6.27 * t) * np.exp(-t * 11)) * np.minimum(1, t / .002)
def organ(m, s): t = t_(s); p = 2 * np.pi * f(m) * np.cumsum(wow(s)[:len(t)]) / SR; return (np.sin(p) + .5 * np.sin(2 * p) + .22 * np.sin(3 * p) + .1 * np.sin(4 * p)) * np.minimum(1, np.minimum(t / .03, (s - t) / .08)) * (1 + .12 * np.sin(2 * np.pi * 5.6 * t))
bt = .46; tune = [(0, 76, 2), (2, 74, 1), (3, 72, 2), (5, 71, 1), (6, 69, 3), (9, 72, 2), (11, 71, 1), (12, 69, 2), (14, 68, 1), (15, 69, 3)]; bass = [45, 45, 41, 41, 40, 45]; tri = [(57, 60, 64), (57, 60, 64), (57, 60, 65), (57, 60, 65), (56, 59, 64), (57, 60, 64)]; L = int(18 * bt * SR) + SR; mz = np.zeros(L)
for b, m, d in tune: x = organ(m, d * bt * .96) * .5; i = int(b * bt * SR); mz[i:i + len(x)] += x
for k in range(6):
    x = organ(bass[k] + 12, bt * .8) * .55; i = int(k * 3 * bt * SR); mz[i:i + len(x)] += x
    for j in (1, 2):
        for m in tri[k]: x = organ(m, bt * .45) * .16; i = int((k * 3 + j) * bt * SR); mz[i:i + len(x)] += x
mz = filt(mz, 260, 2600) + filt(g.standard_normal(L), 1500, 6000) * .012; loop = np.tile(mz[:int(18 * bt * SR)], 4)
def tuneat(a, b, k): x = loop[int(((a - S('dennis1')) % (18 * bt)) * SR):][:int((b - a) * SR)].copy(); r = min(len(x) // 3, 2400); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); put('music', x, a, k, .15, .5)
a = E('marcus2') - .45; tuneat(S('dennis1'), E('dennis1'), -20); tuneat(S('marcus3'), E('marcus3'), -28); tuneat(S('dennis2'), E('dennis2'), -21); tuneat(S('dee2'), E('dee2'), -29)
def drone(ms, s, atk=2.0, rel=2.0): t = t_(s); x = sum(np.sin(2 * np.pi * f(m) * (1 + d) * t + g.uniform(0, 6)) / (1 + .25 * i) for i, m in enumerate(ms) for d in (-.0022, .0, .0027)); saw = sum(filt(((t * f(m) * (1 + d)) % 1 - .5), None, 420) for m in ms for d in (-.003, .003)); return (x * .5 + saw * .7) * np.minimum(1, np.minimum(t / atk, (s - t) / rel)) * (1 + .2 * np.sin(2 * np.pi * .23 * t))
put('music', drone((33, 40, 45), E('dee1') + .2, 1.5, .8), 0, -25, 0, .3); put('music', drone((33, 34, 46), at['door2']['gone'] + .1, .5, .03), S('door2') - .1, -21, 0, .3); put('music', drone((33,), E('marcus2') - gone, 1.6, .6), gone + .3, -25)
s = .9; t = t_(s); hit = sum(np.sin(2 * np.pi * f(m) * t) for m in (45, 46, 51, 57, 58, 64)) * np.exp(-t * 4) ; put('music', hit, gone, -22, 0, .8); put('music', drone((33, 39, 45, 46), at['dennis2']['len'] + .3, 1.2, .2), S('dennis2'), -23, 0, .3)
b = S('dennis3') + .1 # he is still in there: the same tune, on a music box, alone
for k, m, _ in tune[:6]: put('music', box_(m + 12), b + k * .56, -24, (-1) ** k * .2, .8)
b = C['end'] + 5.55; put('music', drone((33, 40, 45, 52), 3.6, .15, 2.2), b, -20, 0, .5); [put('music', box_(m + 12), b + .15 + i * .42, -20, (-1) ** i * .25, .9) for i, m in enumerate((69, 72, 76, 75))]; put('fx', ding, b + 2.2, -22, .2, .7)
b = C['end']; put('music', drone((45, 52), 5.6, .6, .5), b, -29, 0, .3); [put('fx', filt(noise(.02), 1800, 6000) * np.linspace(1, 0, int(.02 * SR)), b + .4 + i * .5, -24, .1, .3) for i in range(10)]
# --- one marble room for everything
ir = np.stack([filt(noise(1.7), 180, 5200) * np.exp(-t_(1.7)[:int(1.7 * SR)] * 3.9) for _ in (0, 1)], 1); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(bus['room'][:, c], ir[:, c])[:N] for c in (0, 1)], 1)
env = np.convolve(np.abs(bus['voice']).max(1), np.ones(4800) / 4800, 'same'); duck = 1 - .45 * np.clip(env / .05, 0, 1); mix = bus['voice'] + wet * .85 + bus['fx'] + (bus['amb'] + bus['music']) * duck[:, None]; hush = smooth([(0, 0), (.15, 1), (gone + .30, 1), (gone + .9, .55), (E('door2') + .1, .55), (E('door2') + 1.2, 1), (N / SR - 1.2, 1), (N / SR, 0)]); mix *= hush[:, None]
mix = np.tanh(mix * 1.5) / 1.5; mix *= .89 / np.abs(mix).max(); sf.write(A / 'mix.wav', mix, SR); print('mixed', round(N / SR, 1), 's')
