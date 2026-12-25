"""The sound of the whole night: recordings (real.py) for whatever a person knows by ear, the trailer's instruments for the music and the strange. python sound.py beats [beat or place ...] | beds | all
beats: one track per shot (voice in its room + what happens) -> audio/beats/<id>.wav.  beds: loops under everything -> public/sound/*.m4a"""
import json, math, subprocess, sys; from pathlib import Path
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt, fftconvolve
T = Path(__file__).resolve().parent; H = T.parent; A = H / 'audio'; SR = 48000; N = SR; g = np.random.default_rng(7); STORY = json.loads((H / 'story' / 'story.json').read_text())
keep = ('filt =', 'db =', 'def ', 'f = lambda', 'bt =', 'for b, m, d in tune', 'for k in range(6)', 'mz ='); skip = ('def smooth', 'def tuneat'); pre, on = [], False
for l in (T / 'mix.py').read_text().split('\n'): on = on if l.startswith(' ') else l.startswith(keep) and not l.startswith(skip); pre += [l] * on
bus = {}; exec('\n'.join(pre))
import real; from real import blip, breaker, clang, clap, click, cloth_, creak, cutlery, drip, engine, gust, jingle, liftdoor, paper, rain, slurp, splash, step, stroke, surf, thud, thunder, thunk, wave
put_ = put
def put(b, x, t, k=0, pan=0, wet=0): # nothing starts after the shot is over, but a recording that has begun dies away under the next one
    if b == 'music': k -= 4.5 # the player found it loud
    if not 0 <= t < N / SR - .02: return
    if x.ndim == 1: return put_(b, x, t, k, pan, wet)
    a = (pan + 1) * np.pi / 4; y = x * db(k) * [np.cos(a) * 1.414, np.sin(a) * 1.414]; i = int(t * SR); n = min(len(y), N - i); bus[b][i:i + n] += y[:n]; bus['room'][i:i + n] += y[:n] * wet; y = y[n:][:len(bus['ring'])]; bus['ring'][:len(y)] += y * np.exp(-np.arange(len(y)) / SR * .5)[:, None]
def start(s): global N, bus; N = int(round(s * SR)); bus = {k: np.zeros((N, 2)) for k in ('voice', 'room', 'fx', 'amb', 'music')}; bus['ring'] = np.zeros((9 * SR, 2))
ONE = 18 * bt; loop = mz[:int(ONE * SR)]
def room(s, k, lo=180, hi=5200): r = np.random.default_rng(3); n = int(s * SR); x = np.stack([filt(r.standard_normal(n), lo, hi) * np.exp(-np.arange(n) / SR * k) for _ in (0, 1)], 1); x[:int(.010 * SR)] = 0; return x / np.sqrt((x ** 2).sum(0))
IR = dict(big=room(1.7, 3.9), small=room(.5, 13, 220, 4200), tile=room(2.4, 2.6, 260, 7000), dead=room(.22, 28, 200, 2600), hall=room(1.1, 6.0)); ROOM = dict(cutaway=('small', .26), stairwell=('hall', .32), gallery=('hall', .24), forecourt=('dead', .06), lobby=('big', .24), lobbydark=('big', .26), lobbydawn=('big', .20), corridor=('hall', .24), corridor4=('hall', .24), lift=('big', .22), cabin=('small', .30), bedroom=('small', .24), underbed=('dead', .35), ballroom=('big', .30), dining=('small', .28), spa=('tile', .32), van=('dead', .30), outside=('hall', .1), shore=('dead', .05), nursery=('small', .22), laundry=('tile', .22), penthouse=('hall', .20), vanout=('dead', .06), car=('dead', .08), home=('small', .20), roadblock=('dead', .05), seabed=('big', .55), inferno=('dead', .06), cardset=('small', .26))
tm = lambda s: np.arange(int(s * SR)) / SR
bell = lambda fs, s=2.6: sum(np.sin(2 * np.pi * q * tm(s)) * np.exp(-tm(s) * k) * a for q, k, a in fs); ding = bell(((1318, 2.2, 1), (2641, 3.6, .45), (3960, 6, .22), (5290, 9, .1))); desk = bell(((2093, 2.4, 1), (4230, 3.2, .7), (6300, 5, .4), (9100, 9, .2)), 3.0)
env = lambda x, a, r: x * np.minimum(1, np.minimum(tm(len(x) / SR)[:len(x)] / a, (len(x) / SR - tm(len(x) / SR)[:len(x)]) / r))
def slide(s, lo=90, hi=700): return env(filt(noise(s), lo, hi) * (1 + .3 * np.sin(tm(s)[:int(s * SR)] * 60)), .12, .15)
def whoosh(s=.5, lo=300, hi=2400): x = noise(s); return filt(x, lo, hi) * np.sin(np.pi * np.arange(len(x)) / len(x)) ** 2
def scrub(): return env(filt(noise(.13), 1400, 6500), .03, .05)
def sting(ms=(45, 46, 51, 57, 58, 64), s=1.6): t = tm(s); return sum(np.sin(2 * np.pi * f(m) * t + i) for i, m in enumerate(ms)) * np.exp(-t * 2.6) * np.minimum(1, t / .012)
def rise(s, ms=(45, 46, 52)): t = tm(s); return sum(np.sin(2 * np.pi * f(m) * t * (1 + .0004 * i)) for i, m in enumerate(ms)) * (t / s) ** 2.4 * np.minimum(1, (s - t) / .05)
heart = lambda: np.concatenate([np.sin(2 * np.pi * 52 * tm(.14)) * np.exp(-tm(.14) * 22), np.zeros(int(.12 * SR)), np.sin(2 * np.pi * 46 * tm(.18)) * np.exp(-tm(.18) * 20) * .7])
def fx(x, t, k, pan=0, wet=.3): put('fx', x, t, k, pan, wet)
def steps(t0, t1, gap=.28, k=-15, pan=0, hard=.4, wet=.35): t = t0; i = 0; [fx(step(1 + .15 * (i % 2), hard), t0 + i * gap + g.uniform(-.015, .015), k, pan, wet) for i in range(int((t1 - t0) / gap) + 1)]
def tune_(a, s, k, speed=1, frm=0): x = np.tile(loop, 4); n = int(s * SR); x = np.interp((np.arange(n) + frm * SR) * speed, np.arange(len(x)), x); r = min(4000, n // 4); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); put('music', x, a, k, .1, .5)
def shush(): return env(filt(noise(.42), 2600, 9500), .06, .16) * .8
def hiss(s): return env(filt(noise(s), 3000, 12000), .04, s * .7)
def swarm(t0, t1, n, k=-20): [fx(step(.8 + .4 * g.random(), .3), g.uniform(t0, t1), k + g.uniform(-3, 2), g.uniform(-.8, .8), .5) for _ in range(n)]
def deep(x): return (real.cut(x, None, 520) if x.ndim > 1 else filt(x, None, 520)) * 1.5 # heard from under the sea
def bubbles(t0, t1, n, k=-20): [fx(deep(real.speed(q, .45)), g.uniform(t0, t1), k + g.uniform(-5, 2), g.uniform(-.6, .6), .5) for q in [blip()] for _ in range(n)]
def water(s, k=0): x = filt(noise(s), 500, 7000) * .5 + filt(noise(s), 180, 900) * (1 + .5 * np.sin(tm(s)[:int(s * SR)] * 71)) * .8; return env(x, .08, .12)
def flicker(ts, k=-16): [(fx(breaker(), q, k, .1, .5), fx(env(sum(np.sin(2 * np.pi * h * tm(.10)) for h in (120, 240, 361)), .01, .05), q, k - 14)) for q in ts]
CAROL = (67, 69, 67, 64, 67, 69, 67, 64, 74, 74, 71, 72, 72, 67) # everybody knows this one
CDUR = (3, 1, 2, 6, 3, 1, 2, 6, 4, 2, 6, 4, 2, 6)
def carol(t, frm, to, k, slow=.30, up=12):
    for m, d in list(zip(CAROL, CDUR))[frm:to]: put('music', box_(m + up, 3), t, k, .12 * (-1) ** m, .8); t += d * slow
def motor(s, k=1., hi=900): fx(real.fade(engine(int(s * SR), k, -22, hi), .05, .1), 0, 0, 0, .05)
def wind(s): fx(real.fade(real.window('wind', s, 1, 56, -22, 150, 5000), .1, .1), 0, 0, 0, .05); motor(s, 1, 2200)
nn_ = lambda i: next(n for n, d in STORY['nodes'].items() if any(b['id'] == i for b in d['beats']))
# ---------------------------------------------------------------- what is heard in each moment
at = json.loads((A / 'cut.json').read_text())['at']; REUSE = dict(open_bang='wide', clip_door='door', clip_marcus='marcus1', clip_dee='dee1', clip_dennis1='dennis1', clip_dennis2='dennis2', clip_dennis3='dennis3')
exec((T / 'sound3.py').read_text())
def moment(i, b, L):
    a = b.get('act') or b.get('shot'); n = i.split('_')[0]; a = dict(dining2='dining', spoons2='spoons', chute2='chute').get(a, a); nn = nn_(i)
    if i in REUSE:
        for q, h in enumerate(at[REUSE[i]].get('hits', [])): fx(thud(1 + .15 * (q % 3)), h, -11 if a != 'bang' else -13, -.05, .5)
        if a == 'bang': fx(thunder(at=85.046), .24, -9, -.2, .2); put('music', sting(), .74, -27, 0, .7)
        if i == 'clip_dennis1': [fx(squeak(1 if q % 2 else .6), .0 + q * .38, -30 + q * 2, .25, .6) for q in range(4)]; fx(env(filt(noise(1.6), 60, 340), .1, .5), 0, -20, .2, .3); put('voice', breath(.6, 1), 1.15, -25, .06, .3)
        if i == 'clip_dennis2': put('voice', breath(.5, 1), .0, -25, .06, .3); put('voice', breath(.6, 0), L - .62, -25, .06, .3); put('music', rise(L - .1), 0, -27, 0, .3); fx(drip(), .2, -21, -.1, .7)
        if i == 'clip_dennis3': [put('music', box_(m + 12), .1 + k * .56, -26, (-1) ** k * .2, .8) for k, m in enumerate((76, 74, 72, 71, 69))]; put('voice', breath(.6, 1), .1, -26, .06, .3)
    elif a in NEW: NEW[a](L, b)
    elif a == 'est': fx(thunder(outside=True, at=155.415), 1.52, -1, -.15, .12); fx(thunder(near=.5, outside=True, at=43.78), 3.72, -7, .3, .12); fx(real.fade(rain(int(L * SR), -31, 200, 8000), .5, .12), 0, 0); [fx(gust(1.7), q, -13, p, .1) for q, p in ((.0, -.4), (1.5, .3), (2.9, -.1))]; put('music', rise(L, (33, 40, 45, 48)), 0, -29, 0, .4); [put('music', box_(m), .8 + k * .62, -26, (-1) ** k * .25, .9) for k, m in enumerate((76, 74, 72, 71, 69, 68))]
    elif i == 'open1': fx(click(1800), 1.25, -14, .1, .3); fx(click(1400), 1.33, -16, .1, .3)
    elif a == 'glass': [fx(thud(1.1), h, -11, 0, .5) for h in (.15, .42, .75)] if b['gest'] == 'bang' else None; fx(thunder(3.5, .5), 1.9, -14, .2, .2)
    elif a == 'taken' and n == 'sleeve': fx(whoosh(), 1.12, -13, 0, .4); fx(thud(1.5), 1.45, -9, .2, .7); put('music', sting(), 1.15, -19, 0, .8); fx(thunder(1.9, 1.2), 1.2, -9, .1, .2); fx(thunder(1.6, .4), 2.5 - .9, -18, .3, .2)
    elif a == 'taken': fx(thunder(2.4, 1.5), .95, -8, 0, .2); put('music', sting((45, 46, 57, 63)), .96, -18, 0, .9); put('music', sting((33, 34, 46)), 1.92, -20, 0, .8); fx(thunder(.6, 1), 2.7, -14, 0, .2)
    elif a == 'lightsout': fx(breaker(), .53, -7, -.3, .6); fx(click(), .55, -11, -.3, .5); fx(env(sum(np.sin(2 * np.pi * q * tm(.5)) for q in (120, 240, 361)), .01, .45), .55, -26)
    elif a == 'squeak': [fx(squeak(1 if q % 2 else .55), .1 + q * .42, -35 + q * 1.6, .1, .8) for q in range(8)]; fx(env(filt(noise(L), 60, 340), 1.5, .2) * (1 + .5 * np.sign(np.sin(tm(L)[:int(L * SR)] * 40))), 0, -21, .1, .3); steps(.2, L, .45, -22, 0, .2, .6)
    elif a == 'givecase': steps(0, .5, .26, -14); fx(thunk(), .86, -10, 0, .4); steps(1.3, 1.7, .2, -13, .2)
    elif a in ('chase', 'chasecu'): steps(0, L, .20, -11, -.1, .5); steps(.1, L, .23, -15, .3, .5, .5); [fx(squeak(1 if q % 2 else .5), .1 + q * .22, -25, .35, .5) for q in range(int(L / .22) - 1)]; tune_(0, L, -18, 1.75); [put('voice', breath(.28, q % 2), L - .75 + q * .25, -21, -.1, .2) for q in range(3)] if a == 'chase' else None
    elif a == 'liftopen': fx(ding, .12, -17, 0, .6); fx(liftdoor(1.2), .85, -14, 0, .5); put('music', sting((45, 46, 52, 57)), 2.62, -21, 0, .8); [put('music', rise(1.6), 1.0, -30, 0, .3)]
    elif a == 'press': [fx(click(1500), .28 + q * .28, -12, .3, .4) for q in range(6)]; [fx(bell(((1760 + 90 * q, 7, 1),), .4), .30 + q * .28, -27, .3, .3) for q in range(6)]
    elif a == 'liftclose': fx(liftdoor(1.3), .12, -12, 0, .5)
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
    elif a == 'pool': [fx(stroke(), .1 + q * .42, -15, g.uniform(-.4, .4), .5) for q in range(int(L / .42))]
    elif a == 'keysthrow': fx(whoosh(.3, 500, 3000), .6, -21, 0, .2); fx(jingle(14), .72, -17, 0, .4); fx(jingle(10), 1.35, -14, -.2, .3)
    elif a == 'vaneeats': fx(slurp(), .75, -16, 0, .4); fx(slurp(), 1.12, -17, 0, .4); fx(step(.8), 1.62, -20)
    elif a == 'gary': fx(creak(.5, 120, 200), .5, -21, .3, .3); put('music', sting(), .85, -16, 0, .7)
    elif a == 'queue': [fx(step(.8, .3), .8 + q * .17 + g.uniform(-.05, .05), -19, g.uniform(-.7, .7), .6) for q in range(18)]; [fx(thunk(120), q, -21, p, .5) for q, p in ((1.7, -.4), (2.4, .2), (3.0, .5))]; put('music', rise(L, (45, 52, 53)), 0, -29, 0, .4)
    elif a == 'rundoor': steps(0, L, .19, -11, 0, .8); steps(.1, L, .21, -13, .2, .8)
    elif a == 'bell': fx(desk, 1.05, -13, 0, .7); fx(click(1500), 1.05, -15)
    elif a == 'seawalk': [fx(wave(2.2), q, -20, p, .1) for q, p in ((.0, -.3), (1.8, .3), (3.0, 0))]; steps(.2, L, .34, -21, 0, .2, .1); [put('music', box_(m), .3 + k * .55, -20, (-1) ** k * .2, .9) for k, m in enumerate((64, 69, 73, 76, 73, 81, 76, 73))]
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
    elif a == 'handsea': [fx(wave(2.6), q, -20, p, .1) for q, p in ((.0, -.3), (1.9, .3), (3.4, 0))]; steps(.2, 3.0, .46, -22, 0, .2, .1); [put('music', box_(m, 3), .3 + k * .62, -19, (-1) ** k * .2, .9) for k, m in enumerate((64, 69, 72, 71, 69, 64, 69))]
    elif a == 'threedays': [fx(filt(noise(.02), 1800, 6000) * np.linspace(1, 0, 960), q * .11, -22 if q % 2 else -19, .2, .3) for q in range(int(L / .11))]; [fx(whoosh(.9, 150, 900), q * L / 3 - .45, -20, 0, .4) for q in (1, 2)]; [put('music', box_(m, 2.4), .2 + k * .42, -21, (-1) ** k * .25, .9) for k, m in enumerate((57, 61, 64, 69, 64, 69, 73, 69, 73, 76, 81))]
    elif a == 'allturn': [fx(creak(.3, 90 + 14 * q, 130), .5 + q * .09, -26, .2 * (q - 2), .5) for q in range(5)]; [fx(step(.8, .3), 1.0 + q * .10 + g.uniform(-.03, .03), -20, g.uniform(-.7, .7), .6) for q in range(10)]; put('music', bell(((880, 1.6, .7), (1108, 1.9, .5), (1318, 2.4, .4)), 1.7), 1.7, -23, 0, .8)
    elif a == 'deckchairs': [fx(wave(2.6), q, -20, p, .1) for q, p in ((.0, -.3), (1.9, .3), (3.4, 0))]; [fx(creak(.3, 190, 250), q, -24, p, .1) for q, p in ((.6, .3), (1.9, .3), (1.0, -.5))]; tune_(.2, L - .2, -19, .9)
    elif a == 'chaircu': fx(env(filt(noise(L), 200, 3400), L * .4, L * .4), 0, -23)
    elif a in ('hail', 'shorecu'):
        [fx(wave(2.6), q, -23, .3 * np.sin(q), .1) for q in np.arange(0, max(.1, L - 1), 1.9)]
        if a == 'hail' and nn_(i) == 'e_quar': fx(env(sum(np.sin(2 * np.pi * 27 * h * tm(L) * 1.6) / h for h in range(1, 7)), .3, .3), 0, -29, 0, .1); put('music', sting((33, 45, 46)), .0, -25, 0, .5) if i == 'e_quar1' else None
        if a == 'hail' and nn_(i) == 'e_chain': fx(env(sum(np.sin(2 * np.pi * q * tm(.6)) for q in (330, 415)), .03, .15), .02, -21, .2, .4); fx(env((np.abs(np.sin(2 * np.pi * 7 * tm(L))) ** 6) * filt(noise(L), 80, 500)[:int(L * SR)], .1, .3), 0, -17, .2, .1)
    elif a == 'handshake': fx(cloth_(.4), .5, -20); [fx(creak(.16, 190, 240), 1.35 + q * .22, -25, 0, .3) for q in range(6)]; [put('music', box_(m), 1.2 + k * .55, -23, 0, .9) for k, m in enumerate((69, 73, 76))]
    # ---- how people are lost, and what the year after sounds like
    elif a == 'glassin':
        d = L - 1.25; fx(bell(((2450, 11, 1), (5100, 16, .4)), .5), max(.1, d - .9), -27, .1, .4); [fx(blip(), q, -27, 0, .3) for q in (max(.1, d - .7), max(.2, d - .4))]
        if nn == 'fin_open': [fx(filt(noise(.02), 1800, 6000) * np.linspace(1, 0, 960), q, -21 if k % 2 else -18, .2, .3) for k, q in enumerate(np.arange(.1, L - .5, .5))]; put('music', sting((33, 45, 46), 2.4), d, -23, 0, .8); fx(drip(), d - .3, -20, 0, .5)
        else: put('music', rise(d, (45, 46, 52)), 0, -25, 0, .4); put('music', sting((33, 34, 45, 46), 2.2), d + .05, -17, 0, .8); fx(slurp(), d + .35, -17, 0, .3); put('voice', breath(.4, 1), max(0, d - .5), -20, 0, .2)
    elif a == 'helpers': [fx(squeak(1 if q % 2 else .55), .1 + q * .42, -33 + q * 1.5, .2, .8) for q in range(int(L / .42))]; swarm(.1, L, 34, -20); put('music', rise(L - .1, (33, 45, 46, 52)), 0, -21, 0, .4)
    elif a == 'tidy': put('voice', breath(.35, 1), .85, -16, -.1, .3); fx(whoosh(.45, 200, 1800), 1.15, -11, 0, .4); fx(cloth_(.5), 1.5, -8, 0, .3); put('music', sting(), 1.55, -18, 0, .8); [fx(cloth_(.25), 1.75 + q * .16, -15, -.1, .3) for q in range(5)]; fx(thud(.7), 2.2, -14, -.1, .4); [fx(cloth_(.16), 2.25 + q * .22, -17, -.1, .3) for q in range(6)]; [put('music', box_(m), 3.3 + q * .42, -23, 0, .9) for q, m in enumerate((69, 64, 63))]
    elif a == 'dragged': fx(env(filt(noise(.3), 300, 2500), .1, .1), .30, -20, 0, .3); fx(cloth_(.4), .84, -8, 0, .3); put('music', sting(), .88, -16, 0, .8); fx(slide(1.5, 120, 1300), .95, -10, 0, .3); [fx(scrub(), 1.0 + q * .13, -14, .1 * (-1) ** q, .2) for q in range(9)]; fx(thunk(80), min(L - .3, 2.9), -9, 0, .6)
    elif a == 'walkoff': [fx(step(1.1, .3), .1 + q * .34, -13 - q * .9, .05 * (-1) ** q, .5 + .03 * q) for q in range(int(L / .34)) if not 1.5 < .1 + q * .34 < 2.3]; put('music', rise(L - .1, (45, 52, 53)), 0, -28, 0, .5)
    elif a == 'steam': fx(hiss(1.2), .1, -20, .1, .4); fx(clang(300, .4), .5, -20, .1, .4); fx(whoosh(.7, 200, 1400), 1.6, -13, 0, .3); fx(hiss(1.4), L - 1.2, -13, 0, .4); fx(clang(170, .9), L - .75, -10, 0, .7); put('music', sting((33, 45, 46, 52), 2.2), L - 1.15, -17, 0, .8)
    elif a == 'swarmed': swarm(.1, 2.9, 30, -18); [fx(cloth_(.4), 1.6 + q * .25, -15, .3 * (-1) ** q, .3) for q in range(6)]; tune_(0, 1.7, -20, .86); tune_(1.7, L - 1.8, -19, .55, 1.6); put('voice', breath(.4, 1), 1.3, -17, 0, .3); put('music', sting(), 2.35, -17, 0, .8)
    elif a == 'wheeled': [fx(squeak(1 if q % 2 else .6), .35 + q * .36, -24, -.3 + q * .1, .4) for q in range(int((L - .4) / .36))]; fx(env(filt(noise(L), 60, 380), .4, .3), 0, -16, 0, .3); [fx(cutlery(), q, -30, .2, .3) for q in (.6, 1.4, 2.3)]; steps(.4, L, .34, -16, -.2, .4, .4); put('music', rise(L - .1, (45, 46, 57)), 0, -24, 0, .4); fx(creak(.5, 100, 160), L - .7, -18, .6, .4)
    elif a == 'wade': [fx(stroke(), .1 + q * .40, -15, -.1, .5) for q in range(int(L / .40))]; fx(jingle(14), 1.0, -14, 0, .5); [fx(blip(), 1.1 + q * .18, -23, 0, .8) for q in range(5)]; put('music', bell(((880, 1.6, .7), (1318, 1.9, .5), (1760, 2.4, .4)), 1.7), 1.3, -25, 0, .8)
    elif a == 'reachin': fx(cloth_(.4), .1, -20); fx(splash(.5), .72, -14, 0, .5); [fx(blip(), .9 + q * .16, -22, 0, .8) for q in range(5)]; fx(splash(.7), 1.78, -12, 0, .5); fx(jingle(14), 1.9, -13, 0, .4); [fx(drip(), 2.2 + q * .23, -23, 0, .7) for q in range(3)]
    elif a in ('sunk', 'sunk2'):
        bubbles(0, L, int(9 * L), -17); fx(env(filt(noise(L), 30, 170), .2, .4), 0, -15, 0, .3); put('music', drone((33, 40, 45), L, .1, .3), 0, -24, 0, .6)
        if a == 'sunk': fx(deep(thud(1.6)), .05, -8, 0, .8); [put('music', deep(box_(m, 3)), .5 + q * .62, -14, .2 * (-1) ** q, .9) for q, m in enumerate((76, 74, 72, 71, 69, 68)) if .5 + q * .62 < L - .4]
    elif a == 'may': steps(.1, 2.0, .30, -15, .3, .8, .5); fx(thunk(120), 2.3, -18, -.2, .4); [put('music', box_(m), .3 + q * .5, -26, 0, .9) for q, m in enumerate((69, 73, 76, 81))]
    elif a == 'sunday':
        steps(.1, 2.5 if nn == 'monday' else 1.2, .33, -14, 0, .8, .6)
        if nn == 'monday': [fx(creak(.3, 90 + 14 * q, 130), .8 + q * .3, -27, .3 * (-1) ** q, .5) for q in range(5)]; put('music', rise(L - .1, (45, 52, 53)), 0, -28, 0, .4)
        else: fx(paper(), 1.0, -22, -.3, .3); [put('music', box_(m), .3 + q * .6, -25, 0, .9) for q, m in enumerate((69, 73, 76))]
    elif a == 'walkout': steps(.1, 2.6, .31, -14, 0, .8, .6); steps(3.7, L, .31, -16, 0, .8, .5); [fx(wave(2.4), q, -24, p, .1) for q, p in ((.8, .2), (3.2, -.2))]; [put('music', box_(m, 3), .4 + q * .52, -20, .2 * (-1) ** q, .9) for q, m in enumerate((64, 69, 73, 76, 73, 81, 76, 73, 69)) if .4 + q * .52 < L - .3]
    elif a == 'novacancy': fx(bell(((2450, 11, 1), (5100, 16, .4)), .5), 2.6, -23, 0, .4); swarm(1.4, 2.3, 12, -21); flicker((2.9, 3.15, 3.4), -15); fx(env(sum(np.sin(2 * np.pi * h * tm(max(.2, L - 3.7))) for h in (120, 240, 361)), .02, .2), 3.42, -29); put('music', rise(3.3, (33, 45, 46)), .05, -25, 0, .4); put('music', sting((33, 34, 45, 46, 52), 2.4), 3.4, -17, 0, .9)
    elif a == 'mopping': [fx(env(filt(noise(.55), 300, 2600), .2, .2), .1 + q * .62, -22, .3 * (-1) ** q, .5) for q in range(int(L / .62))]
    elif a == 'led': steps(0, L, .30, -16, -.1, .3, .6); steps(.12, L, .30, -18, .2, .5, .6); [put('music', box_(m), .2 + q * .5, -23, .2 * (-1) ** q, .9) for q, m in enumerate((76, 74, 72, 71, 69, 68)) if .2 + q * .5 < L - .3]
    elif a == 'coldhand': [fx(heart(), q, -11) for q in (.1, .85)]; put('music', sting((45, 46, 57), 2), 1.25, -21, 0, .8); fx(cloth_(.2), .5, -24)
    elif a == 'warmhand': fx(cloth_(.2), .5, -24); [fx(heart(), .9 + q * .78, -13) for q in range(int((L - 1.1) / .78) + 1)]; put('music', bell(((880, 1.6, .7), (1108, 1.9, .5), (1318, 2.4, .4)), 2.4), 1.3, -23, 0, .8)
    elif a == 'stayed': [fx(step(1, .3), .1 + q * .3, -17 - q * 1.6, .1 * (-1) ** q, .7) for q in range(7)]; flicker((2.45, 2.95, 3.15), -13); fx(breaker(), 3.3, -7, -.2, .7); put('music', box_(64, 3), 1.6, -23, 0, .9); put('music', sting((33, 45, 46)), 3.32, -23, 0, .8)
    elif a == 'sitdown': [fx(cloth_(.3), q, -20, p, .2) for q, p in ((.75, .2), (1.05, 0))]; fx(paper(), 2.0, -21, .2, .3); [put('voice', filt(breath(.9, q % 2), None, 1500), 2.5 + q * .8, -27, .1, .2) for q in range(2)]; [put('music', box_(m, 3), .2 + q * .74, -21, .2 * (-1) ** q, .9) for q, m in enumerate((64, 69, 72, 71, 69, 64)) if .2 + q * .74 < L - .3]
    elif a == 'crowdin': swarm(0, 3.0, 40, -18); put('music', rise(L - .1, (33, 45, 46, 52)), 0, -20, 0, .4); [fx(cloth_(.3), q, -22, p, .3) for q, p in ((.6, -.4), (1.3, .4), (2.2, 0))]
    elif a == 'holddoor': swarm(.1, 2.4, 40, -16); fx(creak(.9, 90, 170), .75, -13, 0, .4); fx(thunk(60), 1.68, -5, 0, .7); fx(thud(1.6), 1.72, -8, 0, .6); [fx(thud(.8 + .4 * g.random()), 2.2 + q * .19, -14, g.uniform(-.4, .4), .4) for q in range(int(max(0, L - 2.4) / .19))]; put('music', sting((45, 52, 57), 2.4), 1.7, -22, 0, .8)
    elif a == 'goodbye': [fx(real.cut(thud(.8 + .4 * g.random()), None, 500), .2 + q * .31, -15, g.uniform(-.4, .4), .3) for q in range(int((L - .3) / .31))]
    elif a == 'leaving': swarm(0, L, int(L * 11), -22); [fx(thunk(120), q, -23, g.uniform(-.5, .5), .4) for q in np.arange(.4, L - .3, .7)]; [put('music', box_(m, 3), .3 + q * .55, -21, .2 * (-1) ** q, .9) for q, m in enumerate((64, 69, 73, 76, 73, 81, 76, 73)) if .3 + q * .55 < L - .3]
    elif a == 'xmas': carol(.15, 0, 4 if nn == 'radio' else 8, -21); fx(gust(1.7), .4, -26, .2, .1)
    elif a == 'homeknock': [fx(thud(.9), h, -8, .3, .3) for h in (.55, .92, 1.29)]; put('music', sting((33, 45, 46), 2), 1.3, -21, 0, .8)
    elif a == 'athome': fx(creak(.6, 110, 170), .0, -18, .3, .3); put('music', sting((45, 46, 57, 63), 2), .15, -23, 0, .8)
    elif a == 'card': fx(paper(), .02, -20, 0, .3); q = 2 * ([x['id'] for x in STORY['nodes'][nn]['beats'] if x.get('shot') == 'card'].index(i) % 6); carol(.1, q, q + 2, -29)
    elif a == 'tap': fx(squeak(.5), .12, -26, 0, .3); fx(water(2.05), .25, -15, 0, .3); [fx(blip(), .4 + q * .14, -26, 0, .3) for q in range(12)]; fx(squeak(.6), 2.2, -27, 0, .3); [fx(drip(), q, -21, 0, .4) for q in (2.6, 3.2) if q < L - .1]
    elif a == 'snowlight': fx(slurp(), .75, -22, 0, .3); fx(bell(((640, 8, 1), (1510, 12, .5)), .5), 1.85, -24, 0, .3); [put('music', box_(m, 3.4), 1.9 + q * .5, -19, .2 * (-1) ** q, .9) for q, m in enumerate((69, 73, 76, 81, 85)) if 1.9 + q * .5 < L]; put('music', bell(((440, .9, .7), (554, 1.0, .5), (659, 1.1, .5)), 3), 2.0, -24, 0, .8)
    elif a == 'snowdark': fx(paper(), 1.1, -20, 0, .3); fx(breaker(), 2.35, -11, .2, .5); put('music', box_(64, 3), 1.2, -23, 0, .9); put('music', sting((33, 40, 45), 2.6), 2.4, -20, 0, .8); fx(gust(1.7), 2.3, -20, 0, .1)
    elif a == 'parcel': fx(paper(), .3, -16, 0, .3); fx(env(filt(noise(.5), 200, 1800), .2, .2), .55, -19, 0, .2); [fx(bell(((1900 + 170 * q, 12, 1), (4300, 18, .4)), .4), 1.35 + q * .09, -23, 0, .4) for q in range(3)]; put('music', sting((45, 46, 57, 63), 2.4), 1.5, -20, 0, .8)
    elif a == 'swerve': motor(min(L, 2.0), 1.2, 1100); fx(env(filt(noise(1.0), 700, 3600) * (1 + .4 * np.sin(2 * np.pi * 610 * tm(1.0))), .05, .3), .35, -13, 0, .2); put('music', sting(), .2, -15, 0, .8); fx(thunk(60), 1.35, -6, 0, .3); fx(splash(2.2), 1.75, -10, 0, .5); bubbles(2.2, L, 14, -14)
    elif a == 'torch':
        [fx(wave(2.4), q, -24, .3, .1) for q in np.arange(0, max(.1, L - 1), 1.9)]
        if b.get('gest') == 'horn' or nn == 'block': fx(env(sum(np.sin(2 * np.pi * q * tm(.35)) for q in (330, 415)), .02, .1), .0, -24, .1, .3)
    elif a == 'walklights': steps(.1, 2.7, .40, -17, 0, .7, .2); steps(3.9, L, .40, -19, 0, .7, .2); [fx(wave(2.6), q, -21, p, .1) for q, p in ((0, -.3), (2.2, .3))]; [put('music', box_(m, 3), .4 + q * .62, -20, .2 * (-1) ** q, .9) for q, m in enumerate((64, 69, 72, 71, 69, 64, 63)) if .4 + q * .62 < L - .3]
    elif a == 'burning': fx(env(filt(noise(L), 50, 700) * (1 + .35 * filt(noise(L), .5, 6) / .02 * .05), .1, .2), 0, -9, 0, .1); fx(env(filt(noise(L), 700, 4200), .2, .2), 0, -25); [fx(click(g.uniform(900, 2600)), g.uniform(0, L), g.uniform(-26, -14), g.uniform(-.7, .7), .2) for _ in range(int(L * 13))]; [fx(thud(1.7), q, -9, p, .5) for q, p in ((1.4, -.3), (3.1, .3)) if q < L - .2]; put('music', drone((33, 40, 45, 48), L, .3, .3), 0, -20, 0, .5); [put('music', box_(m, 3), .5 + q * .62, -19, .2 * (-1) ** q, .9) for q, m in enumerate((76, 74, 72, 71, 69, 68)) if .5 + q * .62 < L - .3]
    elif a == 'awake': put('voice', breath(.8, 1), .02, -20, 0, .3)
    if b.get('gest') == 'book': fx(paper(), max(.1, L - .5), -22, -.05, .3)
    if b.get('gest') == 'tray': [fx(bell(((2300 + 300 * (q % 3), 20, 1), (3900, 28, .5)), .15), .15 + q * .21, -29, .1, .3) for q in range(int(L / .21))]; steps(.1, L, .3, -20)
    if b.get('gest') == 'tag' and nn_(i) == 'badges': fx(click(2600), .15, -18, 0, .3)
    if b.get('gest') in ('keys',): fx(jingle(), .32, -20, .1, .3)
    if b.get('gest') == 'bucket': fx(creak(.3, 200, 240), .3, -24); [fx(blip(), .2 + q * .5, -23, 0, .3) for q in range(3)]
    if b.get('gest') == 'press' and a != 'press': fx(click(), .3, -14)
def dress(i, b, x, L, who): # what the room, the glass or the water does to a voice
    if b['shot'] in ('glass', 'glassout') or i == 'clip_door': return filt(filt(x, 180, 1500), None, 2300) * 1.7 + filt(x, 1500, 5200) * .17
    if b['shot'] == 'locked': return filt(x, 120, 1700) * 1.5
    if b['shot'] == 'sunk2': y = filt(x, None, 620) * 1.9; return y + .12 * filt(x, 620, 1900)
    if b['shot'] == 'goodbye': return filt(x, None, 2300) * 1.15 + filt(x, 2300, 6000) * .25
    if b['shot'] in ('radio', 'wireless', 'advert'): y = filt(filt(x, 380, 3200), 380, 3200) * 1.9; return np.tanh(y * 6) / 6 + filt(noise(len(x) / SR), 1500, 6000)[:len(x)] * .0035
    if b['shot'] == 'tannoy': y = np.tanh(filt(filt(x, 320, 3800), 320, 3800) * 9) / 7; e = np.zeros(len(y) + int(.3 * SR)); e[:len(y)] += y; e[int(.13 * SR):int(.13 * SR) + len(y)] += filt(y, 300, 1900) * .22; return e # the loudspeaker on the wall, and the corridor after it
    if b['shot'] == 'homephone' or b['shot'] == 'phonecu' and who == 'coast': y = filt(filt(x, 420, 3100), 420, 3100) * 1.9; return np.tanh(y * 7) / 7 + filt(noise(len(x) / SR), 1800, 5200)[:len(x)] * .003 # the other end of a telephone
    if b['shot'] == 'hail' or b.get('gest') == 'horn' or (b['shot'] == 'torch' and i == 'block1'): y = filt(filt(x, 340, 3600), 340, 3600) * 1.8; y = np.tanh(y * 9) / 9; e = np.zeros(len(y) + int(.5 * SR)); e[:len(y)] += y; e[int(.21 * SR):int(.21 * SR) + len(y)] += filt(y, 300, 1500) * .30; e[int(.47 * SR):int(.47 * SR) + len(y)] += filt(y, 300, 1100) * .15; return e # a loudhailer, and the water giving it back
    if who in ('dennis',): return x + .18 * filt(x, None, 240)
    if who in ('marcusx', 'deex', 'vanex', 'guest', 'halloranx', 'mom', 'dad', 'presser', 'rosalindx', 'visitorx'): d = librosa.effects.pitch_shift(x.astype(np.float32), sr=SR, n_steps=-5); return x * .92 + filt(d, 60, 1400) * (.30 if b['mood'] not in ('relief', 'gentle', 'hopeful', 'touched', 'sad', 'tender') else .12) * (.6 if who in ('mom', 'presser') else 1)
    return x
def finish(ir, wetk): wet = np.stack([fftconvolve(bus['room'][:, c], ir[:, c]) for c in (0, 1)], 1); return wet
def beats():
    C = json.loads((A / 'cut_full.json').read_text()); (A / 'beats').mkdir(exist_ok=True); W = json.loads((A / 'script_full.json').read_text()); n = 0
    for nn, d in STORY['nodes'].items():
        for b in d['beats']:
            i = b['id']
            if len(sys.argv) > 2 and i not in sys.argv[2:] and nn not in sys.argv[2:]: continue
            global g; g = np.random.default_rng(sum(map(ord, i))); real.seed(sum(map(ord, i)))
            if 'say' in b and b['say'] not in C: continue
            if i in REUSE: L = at[REUSE[i]]['len']; t0 = (at[REUSE[i]]['lines'] or [[0, 0]])[0][1]
            else: L = max(1, round((b['len'] if 'act' in b else .30 + C[b['say']]['len'] + .55 + dict(locked=.6, radio=.5, garycu=.4).get(b['shot'], 0)) * 12)) / 12; t0 = .30
            pl = dict(climb='stairwell', backstairs='stairwell', lobbylight='stairwell', portrait='gallery', photoframe='gallery', arrive='forecourt', ashes='forecourt', hotelshut='forecourt', arrivecu='van', homering='home', homephone='home', fl_ribbon='spa', fl_beds='bedroom', fl_work='corridor', fl_bag='corridor4', hallman='corridor4', locked='bedroom', shutdoor='bedroom', seawalk='shore', est='outside', firstlight='forecourt', tidein='forecourt', cardsfloat='forecourt', lampnight='outside', windowdark='outside', tapoff='stairwell', handsfelt='roadblock', coatman='roadblock', lobbylight_m='stairwell', lobbylight_t='stairwell', lobbylight_mt='stairwell', runkid='corridor4', storytime='nursery', handsea='shore', deckchairs='shore', chaircu='shore', roofrack='vanout', rooftop='vanout', behind='car', torch='roadblock', walklights='roadblock', burning='inferno', sunk='seabed', sunk2='seabed', card='cardset', awake='lobbydawn').get(b.get('act') or b.get('shot'), 'cutaway' if (b.get('act') or '').startswith('map_') else d['set']); ir, wk = ROOM[pl]; start(L); moment(i, b, L)
            if 'say' in b: w, sr = sf.read(A / 'lines' / f"{b['say']}.wav", dtype='float32'); x = filt(norm(librosa.resample(w, orig_sr=sr, target_sr=SR).astype(float)), 70); x = dress(i, b, x, L, b['who']); x = norm(x) ; put('voice', x, t0, dict(cabincu=-1.5, under=-.5).get(b['shot'], 0) + (1.0 if b['mood'] in ('panic', 'terror', 'joy') else 0), dict(rosalind=-.08, toby=.08, marcus=.07, dee=-.03).get(b['who'], 0), wk)
            wet = finish(IR[ir], wk); m = bus['voice'] + bus['fx'] + bus['music']; ring = bus['ring']; ring = ring[:int(np.flatnonzero(ring.any(1))[-1]) + 1 if ring.any() else 0]; m = np.concatenate([m, np.zeros((max(len(wet), N + len(ring)) - N, 2))]); m[:len(wet)] += wet * .85; m[N:N + len(ring)] += ring; sf.write(A / 'beats' / f'{i}.wav', (np.tanh(m * 1.5) / 1.5).astype(np.float32), SR, subtype='FLOAT'); n += 1 # the ring of the room runs on into the next shot
    print(n, 'beats sounded')
# ---------------------------------------------------------------- beds
TURN = {} # how long each bed goes before it repeats
def per(s, extra=2.5): start(s + extra); return s
def close(name, s, k=1., ir='big'):
    """Folds the end of a bed over its beginning so that it never stops, and leaves a second of overlap for the player to loop inside."""
    wet = finish(IR[ir], 1)[:N]; m = bus['amb'] + bus['fx'] + bus['music'] + wet * .85; n = int(s * SR); e = len(m) - n; r = np.sin(np.linspace(0, np.pi / 2, e))[:, None]; h = m[:n].copy(); h[:e] = h[:e] * r + m[n:] * np.cos(np.linspace(0, np.pi / 2, e))[:, None]; h = np.concatenate([h, h[:SR]]); h = np.tanh(h * k * 1.5) / 1.5; out = H / 'public' / 'sound'; out.mkdir(parents=True, exist_ok=True); sf.write('/tmp/bed.wav', h, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bed.wav', '-c:a', 'aac', '-b:a', '112k', str(out / f'{name}.m4a')], check=True); TURN[name] = round(s, 6); print(name, round(s, 1), 's, rms', round(float(20 * np.log10(np.sqrt((h ** 2).mean()))), 1), 'dB')
def storm_(k, lo=400, hi=7500): d = 20 * np.log10(k); bus['amb'] += rain(N, -31 + d, lo, hi) + real.level(real.cut(real.load('wind', 2, 2 + N / SR), 80, 500), -43 + 20 * np.log10(k * .5 + .10) + 4)
def hum(k=1, fs=((60, 0, 1), (120, 1, .6), (180, 2, .25), (241, .4, .12))): bus['amb'] += (sum(np.sin(2 * np.pi * q * np.arange(N) / SR + p) * a for q, p, a in fs) * .0065 * k)[:, None]
def low(ms, k, wet=.3): put('music', drone(ms, N / SR, .02, .02), 0, k, 0, wet)
def ticks(gap=1.0, k=-26): [fx(filt(noise(.02), 1800, 6000) * np.linspace(1, 0, 960), q * gap / 2, k if q % 2 else k + 3, .2, .3) for q in range(int(N / SR / gap * 2))]
def beds():
    global g; g = np.random.default_rng(11); real.seed(11); L = ONE * 3
    per(L); storm_(.42); ticks(); low((33, 40), -33); close('lobby', L)
    per(L); storm_(.30, 300, 3800); low((33, 34, 45), -29); close('lobbydark', L)
    per(L); hum(1.1); tune_(0, N / SR, -27); low((33, 40), -33); [fx(drip(), q, -29, .4, .8) for q in (3.1, 9.7, 17.2, 21.5)]; close('corridor', L, ir='hall')
    per(L); hum(.8, ((55, 0, 1), (110, 1, .7), (165, 2, .3), (233, .4, .2))); storm_(.10, 200, 1500); low((33, 39, 46), -30); [fx(creak(.7, 80, 110), q, -31, p, .7) for q, p in ((4, -.5), (13, .4), (20.5, 0))]; close('corridor4', L, ir='hall')
    per(L); hum(1.3); tune_(0, N / SR, -23); low((45, 46), -34); close('lift', L)
    per(L); hum(1.8); tune_(0, N / SR, -20); bus['amb'] += np.stack([filt(noise(N / SR), 40, 220)[:N]] * 2, 1) * .012; close('cabin', L, ir='small')
    per(L); storm_(.22, 300, 5200); ticks(1.0, -29); low((33, 40, 41), -32); close('bedroom', L, ir='small')
    per(L); storm_(.10, 150, 900); low((33, 34), -28); [fx(heart(), q * .92, -15) for q in range(int(N / SR / .92))]; close('underbed', L, ir='dead')
    L2 = ONE * 2 / .72; per(L2); tune_(0, N / SR, -21, .72); storm_(.08, 200, 1800); low((33, 40), -33); close('ballroom', L2)
    per(L); hum(.4); ticks(1.0, -31); [put('music', box_(m + (0 if k % 2 else -12), 3), q * bt + k * ONE, -25, (-1) ** q * .3, .8) for k in range(4) for q, m, _ in tune if q * bt + k * ONE < N / SR - 1]; [fx(cutlery(), g.uniform(0, L), g.uniform(-40, -33), g.uniform(-.5, .5), .2) for _ in range(34)]; low((33,), -34); close('dining', L, ir='small')
    per(L); hum(1.0, ((50, 0, 1), (100, 1, .5), (151, 2, .3))); [fx(blip(), g.uniform(0, L), g.uniform(-34, -26), g.uniform(-.8, .8), .9) for _ in range(34)]; bus['amb'] += np.stack([filt(noise(N / SR), 200, 1400)[:N] * (1 + .5 * np.sin(np.arange(N) / SR * .9 + c)) for c in (0, 1)], 1) * .010; put('music', drone((57, 64, 69, 70), N / SR, .02, .02), 0, -36, 0, .9); close('spa', L, ir='tile')
    def sea(k, n=None):
        bus['amb'] += surf(N, k - 6)
    per(L); bus['amb'] += engine(N, 1, -33.5, 600); sea(-33); low((45, 52), -35); close('van', L, ir='dead')
    per(L); sea(-25); low((45, 52, 57), -33); [put('fx', env(np.sin(2 * np.pi * np.cumsum(np.interp(tm(.35), [0, .1, .35], [1500, 2300, 1350])) / SR) * (1 + .4 * np.sin(2 * np.pi * 28 * tm(.35))), .05, .15), q + r * .42, -36, .6, .8) for q, n in ((5, 3), (14, 2), (21, 4)) for r in range(n)]; close('lobbydawn', L)
    per(L); sea(-22); low((33, 45, 52), -34); close('shore', L)
    per(L); storm_(.10, 250, 2600); ticks(1.0, -31); low((33, 41, 45), -34); [put('music', box_(m - 12, 3), q * bt + k * ONE, -29, (-1) ** q * .3, .9) for k in (0, 2) for q, m, _ in tune if q % 2 == 0]; close('nursery', L, ir='small')
    per(L); hum(1.2, ((50, 0, 1), (100, 1, .5), (150, 2, .4))); bus['amb'] += np.stack([filt(noise(N / SR), 40, 260)[:N] * (1 + .4 * np.sin(np.arange(N) / SR * 1.7 + c)) for c in (0, 1)], 1) * .018; [fx(drip(), g.uniform(0, L), -30, g.uniform(-.6, .6), .9) for _ in range(9)]; [fx(hiss(1.4), q, -33, .4, .5) for q in (3.5, 11, 19)]; [fx(clang(g.uniform(120, 190), .6), q, -34, .5, .8) for q in (6.2, 6.6, 15.3, 22.8)]; low((33, 39), -33); close('laundry', L, ir='tile')
    per(L); storm_(.16, 250, 2600); ticks(1.0, -30); low((33, 40, 44), -31); close('penthouse', L, ir='hall')
    per(L); bus['amb'] += real.level(real.cut(real.load('wind', 2, 2 + N / SR), 80, 700), -41); ticks(1.0, -33); hum(.35, ((50, 0, 1), (100, 1, .5))); low((45, 52), -36); close('home', L, ir='small')
    per(L); sea(-24); bus['amb'] += real.level(real.cut(real.load('wind', 2, 2 + N / SR), 80, 900), -38) + engine(N, .7, -41, 400); low((33, 45), -34); close('roadblock', L, ir='dead')
    (H / 'public' / 'sound' / 'beds.json').write_text(json.dumps(TURN))
    for name, ms, notes in (('good', (45, 52, 57, 61), (69, 73, 76, 81, 80, 76, 73, 76, 81)), ('bad', (33, 40, 45, 46), (76, 74, 72, 71, 69, 68, 69, 63))): s = 12.; start(s); put('music', drone(ms, s, .3, 5), 0, -24, 0, .5); [put('music', box_(m, 3.2), .4 + k * .62, -17, (-1) ** k * .25, .9) for k, m in enumerate(notes)]; m = bus['music'] + finish(IR['big'], 1)[:N] * .85; m[-SR * 2:] *= np.linspace(1, 0, SR * 2)[:, None]; sf.write('/tmp/bed.wav', np.tanh(m * 1.5) / 1.5, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bed.wav', '-c:a', 'aac', '-b:a', '128k', str(H / 'public' / 'sound' / f'end_{name}.m4a')], check=True)
    start(.5); fx(click(1500), 0, -10, 0, 0); fx(bell(((1318, 9, 1), (2641, 12, .4)), .45), 0, -20, 0, 0); sf.write('/tmp/bed.wav', bus['fx'], SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bed.wav', '-c:a', 'aac', str(H / 'public' / 'sound' / 'pick.m4a')], check=True)
if __name__ == '__main__': a = sys.argv[1:] or ['all']; beds() if a[0] in ('beds', 'all') else None; beats() if a[0] in ('beats', 'all') else None
