"""The sound of the whole night, made from scratch with the trailer's instruments. python sound.py beats | beds | all
beats: one track per shot (voice in its room + what happens) -> audio/beats/<id>.wav.  beds: loops under everything -> public/sound/*.m4a"""
import json, math, subprocess, sys; from pathlib import Path
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt, fftconvolve
T = Path(__file__).resolve().parent; H = T.parent; A = H / 'audio'; SR = 48000; N = SR; g = np.random.default_rng(7); STORY = json.loads((H / 'story' / 'story.json').read_text())
keep = ('filt =', 'db =', 'def ', 'f = lambda', 'bt =', 'for b, m, d in tune', 'for k in range(6)', 'mz ='); skip = ('def smooth', 'def tuneat'); pre, on = [], False
for l in (T / 'mix.py').read_text().split('\n'): on = on if l.startswith(' ') else l.startswith(keep) and not l.startswith(skip); pre += [l] * on
bus = {}; exec('\n'.join(pre))
put_ = put
def put(b, x, t, *k, **q): return put_(b, x, t, *k, **q) if 0 <= t < N / SR - .02 else None # nothing starts after the shot is over
def start(s): global N, bus; N = int(round(s * SR)); bus = {k: np.zeros((N, 2)) for k in ('voice', 'room', 'fx', 'amb', 'music')}
ONE = 18 * bt; loop = mz[:int(ONE * SR)]
def room(s, k, lo=180, hi=5200): r = np.random.default_rng(3); n = int(s * SR); x = np.stack([filt(r.standard_normal(n), lo, hi) * np.exp(-np.arange(n) / SR * k) for _ in (0, 1)], 1); x[:int(.010 * SR)] = 0; return x / np.sqrt((x ** 2).sum(0))
IR = dict(big=room(1.7, 3.9), small=room(.5, 13, 220, 4200), tile=room(2.4, 2.6, 260, 7000), dead=room(.22, 28, 200, 2600), hall=room(1.1, 6.0)); ROOM = dict(lobby=('big', .24), lobbydark=('big', .26), lobbydawn=('big', .20), corridor=('hall', .24), corridor4=('hall', .24), lift=('big', .22), cabin=('small', .30), bedroom=('small', .24), underbed=('dead', .35), ballroom=('big', .30), dining=('small', .28), spa=('tile', .32), van=('dead', .30), outside=('hall', .1), shore=('dead', .05), nursery=('small', .22), laundry=('tile', .22), penthouse=('hall', .20), vanout=('dead', .06), car=('dead', .08))
tm = lambda s: np.arange(int(s * SR)) / SR
bell = lambda fs, s=2.6: sum(np.sin(2 * np.pi * q * tm(s)) * np.exp(-tm(s) * k) * a for q, k, a in fs); ding = bell(((1318, 2.2, 1), (2641, 3.6, .45), (3960, 6, .22), (5290, 9, .1))); desk = bell(((2093, 2.4, 1), (4230, 3.2, .7), (6300, 5, .4), (9100, 9, .2)), 3.0)
env = lambda x, a, r: x * np.minimum(1, np.minimum(tm(len(x) / SR)[:len(x)] / a, (len(x) / SR - tm(len(x) / SR)[:len(x)]) / r))
def step(k=1, hard=0): x = noise(.16); t = tm(.16)[:len(x)]; return (filt(x, 60, 420) * np.exp(-t * 34) * 2 + np.sin(2 * np.pi * 62 * t) * np.exp(-t * 26) * .8 + hard * filt(x, 1500, 5000) * np.exp(-t * 90) * 2) * k
def thunk(p=95): x = noise(.3); t = tm(.3)[:len(x)]; return filt(x, 90, 900) * np.exp(-t * 24) * 1.6 + np.sin(2 * np.pi * p * t) * np.exp(-t * 18)
def click(f0=2600): x = noise(.03); return filt(x, f0 * .6, min(20000, f0 * 2)) * np.linspace(1, 0, len(x)) ** 2 * 2
def creak(s, f0=120, f1=210): t = tm(s); f_ = np.interp(t, [0, s], [f0, f1]) * (1 + .1 * np.sin(2 * np.pi * 2.3 * t)); p = np.cumsum(f_) / SR; x = np.sign(np.sin(2 * np.pi * p)) * np.maximum(0, np.sin(2 * np.pi * p)) ** 8; return env(filt(x, 300, 3400) * (.6 + .4 * np.sin(2 * np.pi * 5 * t)), .08, .2) * 1.6
def slide(s, lo=90, hi=700): return env(filt(noise(s), lo, hi) * (1 + .3 * np.sin(tm(s)[:int(s * SR)] * 60)), .12, .15)
def whoosh(s=.5, lo=300, hi=2400): x = noise(s); return filt(x, lo, hi) * np.sin(np.pi * np.arange(len(x)) / len(x)) ** 2
def jingle(n=9): 
    x = np.zeros(int(.7 * SR))
    for i in range(n): q = g.uniform(3800, 8200); s = .22; y = np.sin(2 * np.pi * q * tm(s)) * np.exp(-tm(s) * 26) * g.uniform(.3, 1); k = int(g.uniform(0, .42) * SR); x[k:k + len(y)] += y
    return x
def splash(k=1): x = noise(1.8); t = tm(1.8)[:len(x)]; y = filt(x, 260, 6500) * (np.exp(-t * 2.6) + .5 * np.exp(-((t - .35) / .18) ** 2)) * 1.3 + filt(x, 50, 300) * np.exp(-t * 6) * 3; return env(y, .012, .3) * k
def blip(): t = tm(.10); return np.sin(2 * np.pi * np.cumsum(480 + g.uniform(1500, 4200) * t) / SR) * np.exp(-t * 34)
def slurp(): s = .42; x = noise(s); t = tm(s)[:len(x)]; return env(filt(x, 900, 5200) * (.5 + .5 * np.sign(np.sin(2 * np.pi * (38 + 30 * t) * t))), .1, .06)
def scrub(): return env(filt(noise(.13), 1400, 6500), .03, .05)
def clap(): x = noise(.12); t = tm(.12)[:len(x)]; return filt(x, 250, 1700) * np.exp(-t * 46) * 2.2 # wearing mittens
def sting(ms=(45, 46, 51, 57, 58, 64), s=1.6): t = tm(s); return sum(np.sin(2 * np.pi * f(m) * t + i) for i, m in enumerate(ms)) * np.exp(-t * 2.6) * np.minimum(1, t / .012)
def rise(s, ms=(45, 46, 52)): t = tm(s); return sum(np.sin(2 * np.pi * f(m) * t * (1 + .0004 * i)) for i, m in enumerate(ms)) * (t / s) ** 2.4 * np.minimum(1, (s - t) / .05)
heart = lambda: np.concatenate([np.sin(2 * np.pi * 52 * tm(.14)) * np.exp(-tm(.14) * 22), np.zeros(int(.12 * SR)), np.sin(2 * np.pi * 46 * tm(.18)) * np.exp(-tm(.18) * 20) * .7])
def fx(x, t, k, pan=0, wet=.3): put('fx', x, t, k, pan, wet)
def steps(t0, t1, gap=.28, k=-15, pan=0, hard=.4, wet=.35): t = t0; i = 0; [fx(step(1 + .15 * (i % 2), hard), t0 + i * gap + g.uniform(-.015, .015), k, pan, wet) for i in range(int((t1 - t0) / gap) + 1)]
def tune_(a, s, k, speed=1, frm=0): x = np.tile(loop, 4); n = int(s * SR); x = np.interp((np.arange(n) + frm * SR) * speed, np.arange(len(x)), x); r = min(4000, n // 4); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); put('music', x, a, k, .1, .5)
def paper(): x = noise(.42); t = tm(.42)[:len(x)]; return env(filt(x, 1800, 9000) * (.35 + .65 * np.abs(np.sin(2 * np.pi * 9 * t)) ** 3) * np.exp(-((t - .2) / .16) ** 2), .03, .06)
def shush(): return env(filt(noise(.42), 2600, 9500), .06, .16) * .8
def cloth_(s): return env(filt(noise(s), 300, 3200), s * .15, s * .6)
def hiss(s): return env(filt(noise(s), 3000, 12000), .04, s * .7)
def clang(p, s=1.1): return bell(((p, 5 / s, 1), (p * 2.76, 7 / s, .6), (p * 5.4, 10 / s, .35), (p * 8.9, 14 / s, .2)), s)
def motor(s, k=1.): t = tm(s); e = sum(np.sin(2 * np.pi * 27 * k * h * t + .8 * np.sin(2 * np.pi * 3.1 * t) + h) / h for h in range(1, 9)); fx(env(filt(e, 40, 700) + filt(noise(s), 60, 900)[:len(t)], .1, .1), 0, -17, 0, .05)
def wind(s): t = tm(s); fx(env(filt(noise(s), 200, 1700)[:len(t)] * (1 + .5 * np.sin(t * 5)), .1, .1), 0, -19, 0, .05); motor(s)
nn_ = lambda i: next(n for n, d in STORY['nodes'].items() if any(b['id'] == i for b in d['beats']))
# ---------------------------------------------------------------- what is heard in each moment
at = json.loads((A / 'cut.json').read_text())['at']; REUSE = dict(open_bang='wide', open6='door', open7='marcus1', open8='dee1', hall3='dennis1', hall5='dennis2', hall7='dennis3')
def moment(i, b, L):
    a = b.get('act') or b.get('shot'); n = i.split('_')[0]
    if i in REUSE:
        for q, h in enumerate(at[REUSE[i]].get('hits', [])): fx(thud(1 + .15 * (q % 3)), h, -11 if a != 'bang' else -13, -.05, .5)
        if a == 'bang': fx(thunder(4.5), .1, -11, -.2, .2); put('music', sting(), .74, -27, 0, .7)
        if i == 'hall3': [fx(squeak(1 if q % 2 else .6), .0 + q * .38, -30 + q * 2, .25, .6) for q in range(4)]; fx(env(filt(noise(1.6), 60, 340), .1, .5), 0, -20, .2, .3); put('voice', breath(.6, 1), 1.15, -25, .06, .3)
        if i == 'hall5': put('voice', breath(.5, 1), .0, -25, .06, .3); put('voice', breath(.6, 0), L - .62, -25, .06, .3); put('music', rise(L - .1), 0, -27, 0, .3); fx(drip(), .2, -21, -.1, .7)
        if i == 'hall7': [put('music', box_(m + 12), .1 + k * .56, -26, (-1) ** k * .2, .8) for k, m in enumerate((76, 74, 72, 71, 69))]; put('voice', breath(.6, 1), .1, -26, .06, .3)
    elif a == 'est': fx(thunder(5), 1.35, -9, -.2, .2); fx(thunder(4, .5), 3.6, -13, .3, .2); [fx(env(filt(noise(1.7), 90, 900), .8, .8), q, -19, p, .1) for q, p in ((.0, -.4), (1.5, .3), (2.9, -.1))]; put('music', rise(L, (33, 40, 45, 48)), 0, -23, 0, .4); [put('music', box_(m), .8 + k * .62, -21, (-1) ** k * .25, .9) for k, m in enumerate((76, 74, 72, 71, 69, 68))]
    elif i == 'open1': fx(click(1800), 1.25, -14, .1, .3); fx(click(1400), 1.33, -16, .1, .3)
    elif a == 'glass': [fx(thud(1.1), h, -11, 0, .5) for h in (.15, .42, .75)] if b['gest'] == 'bang' else None; fx(thunder(3.5, .5), 1.9, -14, .2, .2)
    elif a == 'taken' and n == 'sleeve': fx(whoosh(), 1.12, -13, 0, .4); fx(thud(1.5), 1.45, -9, .2, .7); put('music', sting(), 1.15, -19, 0, .8); fx(thunder(1.9, 1.2), 1.2, -9, .1, .2); fx(thunder(1.6, .4), 2.5 - .9, -18, .3, .2)
    elif a == 'taken': fx(thunder(2.4, 1.5), .95, -8, 0, .2); put('music', sting((45, 46, 57, 63)), .96, -18, 0, .9); put('music', sting((33, 34, 46)), 1.92, -20, 0, .8); fx(thunder(.6, 1), 2.7, -14, 0, .2)
    elif a == 'lightsout': fx(thunk(), .53, -7, -.3, .6); fx(click(), .55, -11, -.3, .5); fx(env(sum(np.sin(2 * np.pi * q * tm(.5)) for q in (120, 240, 361)), .01, .45), .55, -26)
    elif a == 'squeak': [fx(squeak(1 if q % 2 else .55), .1 + q * .42, -35 + q * 1.6, .1, .8) for q in range(8)]; fx(env(filt(noise(L), 60, 340), 1.5, .2) * (1 + .5 * np.sign(np.sin(tm(L)[:int(L * SR)] * 40))), 0, -21, .1, .3); steps(.2, L, .45, -22, 0, .2, .6)
    elif a == 'givecase': steps(0, .5, .26, -14); fx(thunk(), .86, -10, 0, .4); steps(1.3, 1.7, .2, -13, .2)
    elif a in ('chase', 'chasecu'): steps(0, L, .20, -11, -.1, .5); steps(.1, L, .23, -15, .3, .5, .5); [fx(squeak(1 if q % 2 else .5), .1 + q * .22, -25, .35, .5) for q in range(int(L / .22) - 1)]; tune_(0, L, -18, 1.75); [put('voice', breath(.28, q % 2), L - .75 + q * .25, -21, -.1, .2) for q in range(3)] if a == 'chase' else None
    elif a == 'liftopen': fx(ding, .12, -17, 0, .6); fx(slide(1.4), .85, -14, 0, .5); fx(thunk(70), 2.1, -13, 0, .5); put('music', sting((45, 46, 52, 57)), 2.62, -21, 0, .8); [put('music', rise(1.6), 1.0, -30, 0, .3)]
    elif a == 'press': [fx(click(1500), .28 + q * .28, -12, .3, .4) for q in range(6)]; [fx(bell(((1760 + 90 * q, 7, 1),), .4), .30 + q * .28, -27, .3, .3) for q in range(6)]
    elif a == 'liftclose': fx(slide(1.2), .12, -14, 0, .5); fx(thunk(70), 1.28, -10, 0, .6)
    elif a == 'cabin': fx(thunk(60), .05, -12, 0, .5); fx(env(filt(noise(2.6), 40, 240), .6, .3), .2, -17, 0, .2); put('music', rise(1.5, (57, 58, 64)), 1.0, -29, 0, .4); fx(creak(.6, 90, 130), 1.35, -24, 0, .4)
    elif a == 'slip': steps(0, .3, .2, -14); fx(whoosh(.45, 500, 3000), .32, -14, 0, .3); fx(step(3), .98, -5, 0, .5); fx(thunk(60), 1.0, -7, 0, .5)
    elif a == 'stairs': [fx(env(filt(noise(.35), 500, 3500), .12, .15), .1 + q * .5, -23, .3 * (-1) ** q, .4) for q in range(int(L / .5))]
    elif a == 'sheet': [fx(click(3000), q, -17, .2, .3) for q in (1.0, 1.2, 1.45, 1.75)]; fx(env(sum(np.sin(2 * np.pi * q * tm(.9)) for q in (120, 240, 361)), .02, .1), 1.0, -31); fx(thunder(1.3, 1), 2.1, -13, .4, .3); put('music', sting((33, 40, 45, 46)), .2, -24, 0, .7)
    elif a == 'cash': fx(click(2200), .22, -13, 0, .4); fx(click(2000), .30, -13, 0, .4); fx(creak(.5, 160, 260), .36, -22, 0, .4); put('music', bell(((880, 1.6, .7), (1318, 1.9, .5), (1760, 2.4, .4)), 1.7), .95, -25, 0, .8)
    elif a == 'steps': [fx(step(1.1, .5), q, -15 + k, .1 - k * .06, .5) for k, q in enumerate((.12, .52, .92, 1.28))]; fx(creak(.5, 95, 120), 1.55, -20, 0, .5)
    elif a == 'knock': [fx(thud(.9), h, -9, 0, .4) for h in (.35, .62, .89)]; fx(click(1700), 1.86, -12, 0, .4); fx(creak(.6, 110, 170), 1.92, -20, 0, .4)
    elif a == 'doorway': fx(creak(.5, 120, 190), .0, -23, .2, .4) if i != 'knock3' else fx(jingle(), .15, -21, .1, .3)
    elif a == 'shoes': steps(.1, 1.9, .42, -11, .2, .5, .3); [fx(env(filt(noise(.4), 300, 2500), .15, .15), .2 + q * .5, -24, 0, .3) for q in range(4)]; [fx(heart(), 1.1 + q * .72, -11) for q in range(3)]
    elif a == 'under': [fx(scrub(), .2 + q * .2, -18, .1, .2) for q in range(int((L - .4) / .2))] if i == 'under3' else fx(sting((57, 58, 64)), .05, -24, 0, .5)
    elif i == 'under2': [fx(scrub(), .2 + q * .16, -16, .1, .2) for q in range(int((L - .4) / .16))]
    elif a == 'tucked': [fx(env(filt(noise(.3), 700, 5000), .1, .12), .3 + q * .42, -20, 0, .3) for q in range(4)]; [put('music', box_(m), .3 + k * .5, -25, .2 * (-1) ** k, .7) for k, m in enumerate((64, 69, 72, 71))]
    elif a == 'tied' and 'act' in b: fx(creak(.5, 180, 240), .45, -17, 0, .3); fx(creak(.5, 170, 260), 1.35, -17, 0, .3); fx(squeak(.5), 1.9, -31, .2, .5)
    elif a == 'shutdoor': fx(creak(1.2, 100, 180), .65, -18, 0, .5); fx(thunk(80), 1.88, -8, 0, .6); fx(click(1800), 2.05, -11, 0, .5)
    elif a == 'ballroom': [fx(creak(.45, 90 + 14 * q, 130), 1.7 + q * .15, -25, .2 * (q - 2), .5) for q in range(5)]; put('music', sting(), 1.75, -22, 0, .8)
    elif a == 'dance': [fx(clap(), .1 + q * .62 + g.uniform(-.05, .05), -18, g.uniform(-.7, .7), .6) for q in range(4)]; tune_(.35, L - .35, -13, .94); steps(.4, L, .46, -21, 0, .3, .5); steps(.55, L, .46, -23, .3, .3, .5)
    elif a == 'bouquetdrop': fx(whoosh(.35, 300, 1500), .4, -23); fx(step(1), .82, -13, 0, .5); fx(env(filt(noise(.3), 900, 5000), .02, .25), .84, -21, 0, .4); steps(1.1, L, .20, -13, -.2, .7)
    elif a == 'dining': fx(click(2400), .7, -20, .4, .4); fx(bell(((640, 8, 1), (1510, 12, .5)), .5), 1.3, -22, .4, .4); fx(creak(.3, 140, 170), .1, -26, -.3, .3)
    elif a == 'spoons': [fx(slurp(), q + d, -19, p, .3) for q in (.62, 1.77) for d, p in ((0, -.3), (.05, 0), (.02, .3))]; [fx(bell(((2900, 22, 1), (4700, 30, .5)), .2), q, -25, 0, .4) for q in (.9, .95, 2.05)]
    elif a == 'spoon1': fx(slurp(), 1.18, -17, 0, .3); fx(bell(((2900, 22, 1), (4700, 30, .5)), .2), .3, -24, 0, .4); put('music', rise(1.2, (57, 58, 63)), 1.2, -28, 0, .5)
    elif a == 'spa': [fx(blip(), g.uniform(0, L), -26, g.uniform(-.6, .6), .9) for q in range(9)]; put('music', sting((45, 52, 57, 63), 3), .4, -25, 0, .9)
    elif a == 'splash': steps(.2, .5, .2, -14); fx(whoosh(.4, 400, 2600), .66, -14, 0, .3); fx(splash(1.2), 1.14, -5, 0, .5); [fx(blip(), 1.6 + g.uniform(0, .9), -21, g.uniform(-.4, .4), .9) for q in range(12)]
    elif a == 'pool': [fx(splash(.4)[:int(.6 * SR)] * np.linspace(1, 0, int(.6 * SR)), .1 + q * .42, -15, g.uniform(-.4, .4), .5) for q in range(int(L / .42))]
    elif a == 'keysthrow': fx(whoosh(.3, 500, 3000), .6, -21, 0, .2); fx(jingle(14), .72, -17, 0, .4); fx(jingle(10), 1.35, -14, -.2, .3)
    elif a == 'vaneeats': fx(slurp(), .75, -16, 0, .4); fx(slurp(), 1.12, -17, 0, .4); fx(step(.8), 1.62, -20)
    elif a == 'gary': fx(creak(.5, 120, 200), .5, -21, .3, .3); put('music', sting(), .85, -16, 0, .7)
    elif a == 'queue': [fx(step(.8, .3), .8 + q * .17 + g.uniform(-.05, .05), -19, g.uniform(-.7, .7), .6) for q in range(18)]; [fx(thunk(120), q, -21, p, .5) for q, p in ((1.7, -.4), (2.4, .2), (3.0, .5))]; put('music', rise(L, (45, 52, 53)), 0, -29, 0, .4)
    elif a == 'rundoor': steps(0, L, .19, -11, 0, .8); steps(.1, L, .21, -13, .2, .8)
    elif a == 'bell': fx(desk, 1.05, -13, 0, .7); fx(click(1500), 1.05, -15)
    elif a == 'seawalk': [fx(env(filt(noise(2.2), 200, 3800), 1.0, 1.1), q, -20, p, .1) for q, p in ((.0, -.3), (1.8, .3), (3.0, 0))]; steps(.2, L, .34, -21, 0, .2, .1); [put('music', box_(m), .3 + k * .55, -20, (-1) ** k * .2, .9) for k, m in enumerate((64, 69, 73, 76, 73, 81, 76, 73))]
    # ---- the longer night
    elif a == 'armback': steps(0, 2.4, .42, -16, 0, .3, .6); put('music', rise(2.5, (45, 46, 52)), 0, -27, 0, .4); fx(creak(.3, 160, 220), 2.55, -20, 0, .4)
    elif a == 'nursery': [put('music', box_(m, 2.6), .1 + k * .62, -23, (-1) ** k * .2, .9) for k, m in enumerate((64, 69, 72, 71, 69, 64, 63))]; fx(paper(), 1.0, -20, -.3, .3); fx(creak(.5, 100, 130), 2.5, -26, .3, .4); fx(shush(), 2.95, -20, .05, .3)
    elif a == 'grabkid': steps(0, .6, .18, -11); fx(cloth_(.5), .62, -13, .1, .3); steps(1.0, 1.9, .16, -10, .1, .6); put('music', sting(), 1.15, -20, .2, .8); fx(paper(), 2.0, -20, -.3, .3)
    elif a == 'runkid': steps(0, L, .18, -12, 0, .5); steps(.07, L, .20, -16, -.2, .5); steps(.03, L, .17, -17, .2, .5)
    elif a == 'nightlight': steps(1.05, 1.5, .24, -22, .3); fx(click(2400), 1.62, -12, .3, .3); put('music', box_(64, 3), 1.75, -22, .1, .9); put('music', sting((33, 45, 46)), 1.7, -26, 0, .7); fx(cloth_(.3), 1.2, -24)
    elif a == 'chute':
        for q, k in ((.25, 1), (2.0, 1.25)): fx(slide(.55, 160, 1900) * k, q - .1, -13, -.4, .5); fx(clang(210), q + .02, -15, -.4, .6); fx(cloth_(.5), q + .55, -9, -.3, .3); fx(step(1.6 * k), q + .55, -10, -.3, .3)
        put('voice', filt(slide(1.0, 200, 900), 200, 900), 1.05, -20, -.5, .7); fx(squeak(.5), 1.55, -26, -.5, .8)
    elif a == 'presser': [fx(slide(.5, 200, 1500), q, -21, .05 * (-1) ** k, .3) for k, q in enumerate((0, .5, 1.0))]; fx(hiss(.9), .3, -19, .1, .4); fx(clang(330, .4), 1.42, -19, 0, .4); put('music', sting((45, 46, 52)), 2.2, -23, 0, .8)
    elif a == 'irondown': fx(clang(300, .6), .82, -14, .1, .4); fx(hiss(.7), .9, -20, .1, .4); [put('music', box_(m), 1.2 + k * .5, -25, 0, .9) for k, m in enumerate((69, 73))]
    elif a == 'basket': [fx(squeak(1 if q % 2 else .6), .05 + q * .42, -27, .4 - q * .1, .6) for q in range(int(L / .42))]; fx(env(filt(noise(L), 60, 380), .2, .3), 0, -18, 0, .3); steps(.1, L, .40, -19, .3, .2); [fx(cloth_(.2), q, -22, 0, .2) for q in (.7, .95, 1.2, 1.9)]
    elif a == 'incart': fx(env(filt(noise(L), 60, 340), .2, .3), 0, -21, 0, .2); [fx(squeak(1 if q % 2 else .6), .1 + q * .42, -32, .3, .5) for q in range(int(L / .42))]
    elif a == 'pent': steps(0, 1.4, .36, -17, .2, .8, .5); steps(.2, 1.0, .40, -21, -.2, .6, .5); fx(thunk(120), 1.75, -22, .4, .4); fx(thunder(2.4, .4), .4, -20, 0, .2); [put('music', box_(m, 3), .5 + k * .8, -26, (-1) ** k * .2, .9) for k, m in enumerate((57, 64, 68, 72))]
    elif a == 'hangup': fx(clang(520, .5), .40, -14, .1, .4); fx(thunk(150), .40, -9, .1, .3); fx(bell(((1050, 7, 1), (1320, 7, .8)), .6), .41, -21, .1, .5)
    elif a == 'phonecu' and b['who'] == 'dee': fx(filt(noise(L), 1500, 6000) * .3, 0, -44)
    elif a == 'pinch': fx(env(filt(noise(.9), 5000, 14000), .1, .4), .62, -27, .3, .2); [fx(blip(), q, -28, .3, .4) for q in (.95, 1.1, 1.3)]; put('music', rise(.9, (57, 61, 64)), 1.15, -26, 0, .4); put('music', bell(((880, 1.6, .7), (1318, 1.9, .5), (1760, 2.4, .4)), .6), 2.05, -22, 0, .8)
    elif a == 'roofrack': motor(L); [fx(thunk(130), q, -20, .1, .1) for q in (.4, 1.5, 2.3)]; tune_(0, L, -20, 1.1)
    elif a == 'rooftop': wind(L)
    elif a == 'behind': motor(L, 1.12); fx(env(sum(np.sin(2 * np.pi * q * tm(.5)) for q in (392, 494)), .02, .1), 1.5, -24, 0, .1); put('music', rise(L - .1, (33, 45, 46, 52)), 0, -22, 0, .4)
    elif a == 'parents': [fx(step(.9, .3), .15 + q * .46, -17, .1 * (-1) ** q, .6) for q in range(4)]; [fx(step(1.1, .3), .19 + q * .46, -17, .2, .6) for q in range(4)]; put('music', rise(2.6, (45, 52, 53)), 0, -26, 0, .4); put('music', box_(64, 3), 2.6, -22, 0, .9)
    elif a == 'handsea': [fx(env(filt(noise(2.6), 200, 3800), 1.2, 1.3), q, -20, p, .1) for q, p in ((.0, -.3), (1.9, .3), (3.4, 0))]; steps(.2, 3.0, .46, -22, 0, .2, .1); [put('music', box_(m, 3), .3 + k * .62, -19, (-1) ** k * .2, .9) for k, m in enumerate((64, 69, 72, 71, 69, 64, 69))]
    elif a == 'threedays': [fx(filt(noise(.02), 1800, 6000) * np.linspace(1, 0, 960), q * .11, -22 if q % 2 else -19, .2, .3) for q in range(int(L / .11))]; [fx(whoosh(.9, 150, 900), q * L / 3 - .45, -20, 0, .4) for q in (1, 2)]; [put('music', box_(m, 2.4), .2 + k * .42, -21, (-1) ** k * .25, .9) for k, m in enumerate((57, 61, 64, 69, 64, 69, 73, 69, 73, 76, 81))]
    elif a == 'allturn': [fx(creak(.3, 90 + 14 * q, 130), .5 + q * .09, -26, .2 * (q - 2), .5) for q in range(5)]; [fx(step(.8, .3), 1.0 + q * .10 + g.uniform(-.03, .03), -20, g.uniform(-.7, .7), .6) for q in range(10)]; put('music', bell(((880, 1.6, .7), (1108, 1.9, .5), (1318, 2.4, .4)), 1.7), 1.7, -23, 0, .8)
    elif a == 'deckchairs': [fx(env(filt(noise(2.6), 200, 3800), 1.2, 1.3), q, -20, p, .1) for q, p in ((.0, -.3), (1.9, .3), (3.4, 0))]; [fx(creak(.3, 190, 250), q, -24, p, .1) for q, p in ((.6, .3), (1.9, .3), (1.0, -.5))]; tune_(.2, L - .2, -19, .9)
    elif a == 'chaircu': fx(env(filt(noise(L), 200, 3400), L * .4, L * .4), 0, -23)
    elif a in ('hail', 'shorecu'):
        [fx(env(filt(noise(2.6), 200, 3600), 1.2, 1.3), q, -23, .3 * np.sin(q), .1) for q in np.arange(0, max(.1, L - 1), 1.9)]
        if a == 'hail' and nn_(i) == 'e_quar': fx(env(sum(np.sin(2 * np.pi * 27 * h * tm(L) * 1.6) / h for h in range(1, 7)), .3, .3), 0, -29, 0, .1); put('music', sting((33, 45, 46)), .0, -25, 0, .5) if i == 'e_quar1' else None
        if a == 'hail' and nn_(i) == 'e_chain': fx(env(sum(np.sin(2 * np.pi * q * tm(.6)) for q in (330, 415)), .03, .15), .02, -21, .2, .4); fx(env((np.abs(np.sin(2 * np.pi * 7 * tm(L))) ** 6) * filt(noise(L), 80, 500)[:int(L * SR)], .1, .3), 0, -17, .2, .1)
    elif a == 'handshake': fx(cloth_(.4), .5, -20); [fx(creak(.16, 190, 240), 1.35 + q * .22, -25, 0, .3) for q in range(6)]; [put('music', box_(m), 1.2 + k * .55, -23, 0, .9) for k, m in enumerate((69, 73, 76))]
    if b.get('gest') == 'book': fx(paper(), max(.1, L - .5), -22, -.05, .3)
    if b.get('gest') == 'tray': [fx(bell(((2300 + 300 * (q % 3), 20, 1), (3900, 28, .5)), .15), .15 + q * .21, -29, .1, .3) for q in range(int(L / .21))]; steps(.1, L, .3, -20)
    if b.get('gest') == 'tag' and nn_(i) == 'badges': fx(click(2600), .15, -18, 0, .3)
    if b.get('gest') in ('keys',): fx(jingle(), .32, -20, .1, .3)
    if b.get('gest') == 'bucket': fx(creak(.3, 200, 240), .3, -24); [fx(blip(), .2 + q * .5, -23, 0, .3) for q in range(3)]
    if b.get('gest') == 'press' and a != 'press': fx(click(), .3, -14)
def dress(i, b, x, L, who): # what the room, the glass or the water does to a voice
    if b['shot'] == 'glass' or i == 'open6': return filt(filt(x, 180, 1500), None, 2300) * 1.7 + filt(x, 1500, 5200) * .17
    if b['shot'] == 'locked': return filt(x, 120, 1700) * 1.5
    if b['shot'] == 'radio': y = filt(filt(x, 380, 3200), 380, 3200) * 1.9; return np.tanh(y * 6) / 6 + filt(noise(len(x) / SR), 1500, 6000)[:len(x)] * .0035
    if b['shot'] == 'phonecu' and who == 'coast': y = filt(filt(x, 420, 3100), 420, 3100) * 1.9; return np.tanh(y * 7) / 7 + filt(noise(len(x) / SR), 1800, 5200)[:len(x)] * .003 # the other end of a telephone
    if b['shot'] == 'hail': y = filt(filt(x, 340, 3600), 340, 3600) * 1.8; y = np.tanh(y * 9) / 9; e = np.zeros(len(y) + int(.5 * SR)); e[:len(y)] += y; e[int(.21 * SR):int(.21 * SR) + len(y)] += filt(y, 300, 1500) * .30; e[int(.47 * SR):int(.47 * SR) + len(y)] += filt(y, 300, 1100) * .15; return e # a loudhailer, and the water giving it back
    if who in ('dennis',): return x + .18 * filt(x, None, 240)
    if who in ('marcusx', 'deex', 'vanex', 'guest', 'halloranx', 'mom', 'dad', 'presser'): d = librosa.effects.pitch_shift(x.astype(np.float32), sr=SR, n_steps=-5); return x * .92 + filt(d, 60, 1400) * (.30 if b['mood'] not in ('relief', 'gentle', 'hopeful', 'touched', 'sad', 'tender') else .12) * (.6 if who in ('mom', 'presser') else 1)
    return x
def finish(ir, wetk): wet = np.stack([fftconvolve(bus['room'][:, c], ir[:, c]) for c in (0, 1)], 1); return wet
def beats():
    C = json.loads((A / 'cut_full.json').read_text()); (A / 'beats').mkdir(exist_ok=True); W = json.loads((A / 'script_full.json').read_text()); n = 0
    for nn, d in STORY['nodes'].items():
        for b in d['beats']:
            i = b['id']; global g; g = np.random.default_rng(sum(map(ord, i)))
            if 'say' in b and b['say'] not in C: continue
            if i in REUSE: L = at[REUSE[i]]['len']; t0 = (at[REUSE[i]]['lines'] or [[0, 0]])[0][1]
            else: L = max(1, round((b['len'] if 'act' in b else .30 + C[b['say']]['len'] + .55 + dict(locked=.6, radio=.5, garycu=.4).get(b['shot'], 0)) * 12)) / 12; t0 = .30
            pl = dict(hallman='corridor4', locked='bedroom', shutdoor='bedroom', seawalk='shore', est='outside', radio='ballroom', runkid='corridor4', storytime='nursery', handsea='shore', deckchairs='shore', chaircu='shore', roofrack='vanout', rooftop='vanout', behind='car').get(b.get('act') or b.get('shot'), d['set']); ir, wk = ROOM[pl]; start(L); moment(i, b, L)
            if 'say' in b: w, sr = sf.read(A / 'lines' / f"{b['say']}.wav", dtype='float32'); x = filt(norm(librosa.resample(w, orig_sr=sr, target_sr=SR).astype(float)), 70); x = dress(i, b, x, L, b['who']); x = norm(x) ; put('voice', x, t0, dict(cabincu=-1.5, under=-.5).get(b['shot'], 0) + (1.0 if b['mood'] in ('panic', 'terror', 'joy') else 0), dict(rosalind=-.08, toby=.08, marcus=.07, dee=-.03).get(b['who'], 0), wk)
            wet = finish(IR[ir], wk); m = bus['voice'] + bus['fx'] + bus['music']; m = np.concatenate([m, np.zeros((len(wet) - len(m), 2))]) + wet * .85; sf.write(A / 'beats' / f'{i}.wav', (np.tanh(m * 1.5) / 1.5).astype(np.float32), SR, subtype='FLOAT'); n += 1 # the ring of the room runs on into the next shot
    print(n, 'beats sounded')
# ---------------------------------------------------------------- beds
TURN = {} # how long each bed goes before it repeats
def per(s, extra=2.5): start(s + extra); return s
def close(name, s, k=1., ir='big'):
    """Folds the end of a bed over its beginning so that it never stops, and leaves a second of overlap for the player to loop inside."""
    wet = finish(IR[ir], 1)[:N]; m = bus['amb'] + bus['fx'] + bus['music'] + wet * .85; n = int(s * SR); e = len(m) - n; r = np.sin(np.linspace(0, np.pi / 2, e))[:, None]; h = m[:n].copy(); h[:e] = h[:e] * r + m[n:] * np.cos(np.linspace(0, np.pi / 2, e))[:, None]; h = np.concatenate([h, h[:SR]]); h = np.tanh(h * k * 1.5) / 1.5; out = H / 'public' / 'sound'; out.mkdir(parents=True, exist_ok=True); sf.write('/tmp/bed.wav', h, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bed.wav', '-c:a', 'aac', '-b:a', '112k', str(out / f'{name}.m4a')], check=True); TURN[name] = round(s, 6); print(name, round(s, 1), 's, rms', round(float(20 * np.log10(np.sqrt((h ** 2).mean()))), 1), 'dB')
def storm_(k, lo=400, hi=7500):
    for c in (0, 1): bus['amb'][:, c] += (filt(noise(N / SR), lo, hi) * .5 + (filt(noise(N / SR), 2500, 11000) * .35 if hi > 4000 else 0))[:N] * k * .05
    t = np.arange(N) / SR; w = filt(noise(N / SR), 90, 420)[:N] * (1 + .7 * np.sin(t * .7) * np.sin(t * 1.9 + 1)); bus['amb'] += np.stack([w, np.roll(w, 900)], 1) * (k * .5 + .10) * .10
def hum(k=1, fs=((60, 0, 1), (120, 1, .6), (180, 2, .25), (241, .4, .12))): bus['amb'] += (sum(np.sin(2 * np.pi * q * np.arange(N) / SR + p) * a for q, p, a in fs) * .0065 * k)[:, None]
def low(ms, k, wet=.3): put('music', drone(ms, N / SR, .02, .02), 0, k, 0, wet)
def ticks(gap=1.0, k=-26): [fx(filt(noise(.02), 1800, 6000) * np.linspace(1, 0, 960), q * gap / 2, k if q % 2 else k + 3, .2, .3) for q in range(int(N / SR / gap * 2))]
def beds():
    global g; g = np.random.default_rng(11); L = ONE * 3
    per(L); storm_(.42); ticks(); low((33, 40), -33); close('lobby', L)
    per(L); storm_(.30, 300, 3800); low((33, 34, 45), -29); close('lobbydark', L)
    per(L); hum(1.1); tune_(0, N / SR, -27); low((33, 40), -33); [fx(drip(), q, -29, .4, .8) for q in (3.1, 9.7, 17.2, 21.5)]; close('corridor', L, ir='hall')
    per(L); hum(.8, ((55, 0, 1), (110, 1, .7), (165, 2, .3), (233, .4, .2))); storm_(.10, 200, 1500); low((33, 39, 46), -30); [fx(creak(.7, 80, 110), q, -31, p, .7) for q, p in ((4, -.5), (13, .4), (20.5, 0))]; close('corridor4', L, ir='hall')
    per(L); hum(1.3); tune_(0, N / SR, -23); low((45, 46), -34); close('lift', L)
    per(L); hum(1.8); tune_(0, N / SR, -20); bus['amb'] += np.stack([filt(noise(N / SR), 40, 220)[:N]] * 2, 1) * .012; close('cabin', L, ir='small')
    per(L); storm_(.22, 300, 5200); ticks(1.0, -29); low((33, 40, 41), -32); close('bedroom', L, ir='small')
    per(L); storm_(.10, 150, 900); low((33, 34), -28); [fx(heart(), q * .92, -15) for q in range(int(N / SR / .92))]; close('underbed', L, ir='dead')
    L2 = ONE * 2 / .72; per(L2); tune_(0, N / SR, -21, .72); storm_(.08, 200, 1800); low((33, 40), -33); close('ballroom', L2)
    per(L); hum(.4); ticks(1.0, -31); [put('music', box_(m + (0 if k % 2 else -12), 3), q * bt + k * ONE, -25, (-1) ** q * .3, .8) for k in range(4) for q, m, _ in tune if q * bt + k * ONE < N / SR - 1]; [fx(click(g.uniform(1500, 3800)), g.uniform(0, L), -36, g.uniform(-.5, .5), .2) for _ in range(60)]; low((33,), -34); close('dining', L, ir='small')
    per(L); hum(1.0, ((50, 0, 1), (100, 1, .5), (151, 2, .3))); [fx(blip(), g.uniform(0, L), g.uniform(-34, -26), g.uniform(-.8, .8), .9) for _ in range(34)]; bus['amb'] += np.stack([filt(noise(N / SR), 200, 1400)[:N] * (1 + .5 * np.sin(np.arange(N) / SR * .9 + c)) for c in (0, 1)], 1) * .010; put('music', drone((57, 64, 69, 70), N / SR, .02, .02), 0, -36, 0, .9); close('spa', L, ir='tile')
    def sea(k, n=None):
        for q in np.arange(-2, N / SR, 4.1): x = env(filt(noise(5.0), 160, 3600), 2.4, 2.4); put('amb', x if q >= 0 else x[int(-q * SR):], max(0, q), k, .3 * np.sin(q), 0)
    per(L); t = np.arange(N) / SR; e = sum(np.sin(2 * np.pi * 27 * h * t + .8 * np.sin(2 * np.pi * 3.1 * t) + h) / h for h in range(1, 9)); bus['amb'] += np.stack([filt(e, 30, 480) + filt(noise(N / SR), 60, 700)[:N] * .9] * 2, 1) * .016; sea(-33); low((45, 52), -35); close('van', L, ir='dead')
    per(L); sea(-25); low((45, 52, 57), -33); [put('fx', env(np.sin(2 * np.pi * np.cumsum(np.interp(tm(.35), [0, .1, .35], [1500, 2300, 1350])) / SR) * (1 + .4 * np.sin(2 * np.pi * 28 * tm(.35))), .05, .15), q + r * .42, -36, .6, .8) for q, n in ((5, 3), (14, 2), (21, 4)) for r in range(n)]; close('lobbydawn', L)
    per(L); sea(-22); low((33, 45, 52), -34); close('shore', L)
    per(L); storm_(.10, 250, 2600); ticks(1.0, -31); low((33, 41, 45), -34); [put('music', box_(m - 12, 3), q * bt + k * ONE, -29, (-1) ** q * .3, .9) for k in (0, 2) for q, m, _ in tune if q % 2 == 0]; close('nursery', L, ir='small')
    per(L); hum(1.2, ((50, 0, 1), (100, 1, .5), (150, 2, .4))); bus['amb'] += np.stack([filt(noise(N / SR), 40, 260)[:N] * (1 + .4 * np.sin(np.arange(N) / SR * 1.7 + c)) for c in (0, 1)], 1) * .018; [fx(drip(), g.uniform(0, L), -30, g.uniform(-.6, .6), .9) for _ in range(9)]; [fx(hiss(1.4), q, -33, .4, .5) for q in (3.5, 11, 19)]; [fx(clang(g.uniform(120, 190), .6), q, -34, .5, .8) for q in (6.2, 6.6, 15.3, 22.8)]; low((33, 39), -33); close('laundry', L, ir='tile')
    per(L); storm_(.16, 250, 2600); ticks(1.0, -30); low((33, 40, 44), -31); close('penthouse', L, ir='hall')
    (H / 'public' / 'sound' / 'beds.json').write_text(json.dumps(TURN))
    for name, ms, notes in (('good', (45, 52, 57, 61), (69, 73, 76, 81, 80, 76, 73, 76, 81)), ('bad', (33, 40, 45, 46), (76, 74, 72, 71, 69, 68, 69, 63))): s = 12.; start(s); put('music', drone(ms, s, .3, 5), 0, -24, 0, .5); [put('music', box_(m, 3.2), .4 + k * .62, -17, (-1) ** k * .25, .9) for k, m in enumerate(notes)]; m = bus['music'] + finish(IR['big'], 1)[:N] * .85; m[-SR * 2:] *= np.linspace(1, 0, SR * 2)[:, None]; sf.write('/tmp/bed.wav', np.tanh(m * 1.5) / 1.5, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bed.wav', '-c:a', 'aac', '-b:a', '128k', str(H / 'public' / 'sound' / f'end_{name}.m4a')], check=True)
    start(.5); fx(click(1500), 0, -10, 0, 0); fx(bell(((1318, 9, 1), (2641, 12, .4)), .45), 0, -20, 0, 0); sf.write('/tmp/bed.wav', bus['fx'], SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bed.wav', '-c:a', 'aac', str(H / 'public' / 'sound' / 'pick.m4a')], check=True)
if __name__ == '__main__': a = sys.argv[1:] or ['all']; beds() if a[0] in ('beds', 'all') else None; beats() if a[0] in ('beats', 'all') else None
