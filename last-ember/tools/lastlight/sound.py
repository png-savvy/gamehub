"""Last Light's sound: bakes public/ll/field.pak (guns, creatures, effects, places) and public/ll/score.pak (the
instruments the live score plays) from CC0 recordings. sound.json says where each piece sits.

  LL_SOURCES=<folder with oga/ and inst/>  python sound.py [out folder]

The sources are the ones listed in story-games/72-hours/tools/audio/SOURCES.md; only its CC0 packs are used here."""
import glob, json, os, re, subprocess, sys, zlib
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt, sosfiltfilt

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.environ.get('LL_SOURCES') or os.path.join(HERE, '../../../story-games/72-hours/tools/audio/sources')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../../public/ll')
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- tools
_c = {}
def load(p, ch=1):
    k = (p, ch)
    if k not in _c:
        g = sorted(glob.glob(os.path.join(SRC, p)))
        if not g: raise SystemExit('missing source ' + p)
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', g[0], '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        _c[k] = np.frombuffer(r, np.float32).astype(np.float64)
    return _c[k].copy()
def trim(x, th=.02):
    a = np.abs(x); i = np.flatnonzero(a > a.max() * th)
    return x[max(0, i[0] - 40):i[-1] + 1]
def oga(p): return trim(load('oga/' + p))
def filt(x, kind, f, n=2): return sosfilt(butter(n, np.minimum(f, SR * .49), kind, fs=SR, output='sos'), x)
def lp(x, f, n=2): return filt(x, 'lowpass', f, n)
def hp(x, f, n=2): return filt(x, 'highpass', f, n)
def bp(x, a, b, n=2): return filt(x, 'bandpass', np.array([a, b]), n)
def speed(x, r):                       # tape speed: below 1 is slower and lower
    if r > 1: x = sosfiltfilt(butter(6, SR * .45 / r, 'lowpass', fs=SR, output='sos'), x)
    n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def bend(x, r0, r1):                   # speed gliding from r0 to r1
    n = int(len(x) / ((r0 + r1) / 2)); p = np.cumsum(np.linspace(r0, r1, n)); return np.interp(p, np.arange(len(x)), x, right=0)
def drive(x, k): return np.tanh(x * k) / np.tanh(k)
def T(n): return np.arange(n) / SR
def dec(x, tau, hold=0): return x * np.exp(-np.maximum(0, T(len(x)) - hold) / tau)
def fade(x, a=.001, b=.02):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(b * SR)); m = min(m, len(x)); n = min(n, len(x))
    x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2; return x
def norm(x, p=.92): return x * (p / (np.abs(x).max() + 1e-9))
def noise(s): return rng.standard_normal(int(s * SR)) * .3
def sweep(f0, f1, s, tau=None, curve=.03):
    t = T(int(s * SR)); f = f1 + (f0 - f1) * np.exp(-t / curve); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (tau or s / 4)), .0003, s * .4)
def mix(*parts, s=None):               # (signal, gain, at seconds)
    n = int(s * SR) if s else max(int(p[2] * SR) + len(p[0]) for p in parts)
    o = np.zeros(n)
    for x, g, at in parts:
        i = int(at * SR); m = min(len(x), n - i)
        if m > 0: o[i:i + m] += x[:m] * g
    return o
def swell(n, a, b): t = np.linspace(0, 1, n); return np.minimum(1, t / a) ** 1.5 * np.minimum(1, (1 - t) / b) ** 1.2

# the woods answer: a few trunks close by, then a dull wash and one late slap off the far tree line
def _woods():
    n = int(1.6 * SR); ir = np.zeros(n); g = np.random.default_rng(3)
    for k in range(26):
        t = .018 + .19 * g.random() ** 1.3; i = int(t * SR); a = g.choice([-1, 1]) * .5 * np.exp(-t / .09)
        tap = np.zeros(200); tap[0] = a; ir[i:i + 200] += lp(tap, 5200 - 17000 * t)
    w = g.standard_normal(n) * np.exp(-T(n) / .24) * .035 * np.minimum(1, T(n) / .05)
    ir += lp(hp(w, 160), 2300)
    s = g.standard_normal(n) * np.exp(-((T(n) - .37) / .05) ** 2) * .035; ir += lp(s, 1500)
    return ir / np.sqrt((ir ** 2).sum())
WOODS = _woods()
def woods(x, wet=.3, s=None):
    y = fftconvolve(x, WOODS) * wet; y[:len(x)] += x
    return y[:int(s * SR)] if s else y
def hall(x, wet=.4, rt=2.2):
    n = int(rt * SR); g = np.random.default_rng(5); w = g.standard_normal(n) * np.exp(-T(n) * 6.9 / rt); w = lp(hp(w, 140), 3800)
    w /= np.sqrt((w ** 2).sum()); y = fftconvolve(x, w) * wet; y[:len(x)] += x; return y
def loop(x, s, xf=1.5):                # a seamless loop of s seconds
    n, m = int(s * SR), int(xf * SR); a = x[:n].copy(); r = np.linspace(0, 1, m)
    a[:m] = a[:m] * np.sqrt(r) + x[n:n + m] * np.sqrt(1 - r); return a

# Most of these play on a TV, a laptop or a phone, none of which can move 50 Hz. So no sound may live in its bass:
# the share of energy above 220 Hz is held to at least this much, and the lows also drive a few overtones the ear hears as bass.
CARRY = dict(pistol=.42, smg=.5, rifle=.45, shotgun=.36, sniper=.36, minigun=.5, turret=.45, cannon=.3, launcher=.34, leviathan=.3, explosion=.32, slam=.3, stomp=.3,
    boss=.4, elite=.42, charge=.42, gorewyrm=.4, wyrm=.5, wyrmDie=.45, groan=.55, die=.5, land=.35, leap=.5, surface=.4, raise_=.5, hit=.5, flame=.6, hellStart=.45, sunOn=.45, tarFire=.55,
    fireOut=.6, fireHit=.5, nova=.45, fire=.6, horde=.5, crit=.45, shrug=.45, rail=.42, arc=.5, saw=.5, emp=.6)
def master(name, x):
    x = sosfiltfilt(butter(2, 38, 'highpass', fs=SR, output='sos'), np.pad(x, (0, 400)))[:len(x)]
    want = CARRY.get(re.sub(r'\d+$', '', name) + ('_' if name == 'raise' else ''))
    if not want: return x
    low = sosfiltfilt(butter(2, 220, 'lowpass', fs=SR, output='sos'), x); high = x - low
    high = high + bp(np.abs(low) * 2 - np.abs(low).mean(), 170, 900) * .5
    eh, el = (high ** 2).sum(), (low ** 2).sum(); g = min(1, np.sqrt(eh * (1 - want) / want / (el + 1e-12)))
    return drive(norm(low * g + high, 1), 1.5)

FX = {}
def put(name, *takes, k=80):
    for i, x in enumerate(takes): FX[name if len(takes) == 1 else f'{name}{i}'] = (norm(master(name, x)), k)

# ---------------------------------------------------------------- guns
def hits(p):
    x = load('oga/gunshots/' + p); a = np.abs(x); out = []; i = 0; th = a.max() * .3
    while i < len(a):
        if a[i] > th: out.append(i); i += int(.22 * SR)
        else: i += 1
    ends = out[1:] + [len(x)]
    return [norm(x[max(0, a0 - 20):min(b0 - 1500, a0 + int(.9 * SR))], 1) for a0, b0 in zip(out, ends)]
MAG, PIS, BLK, UNK = hits('22_Magnum.wav'), hits('22_Pistol.wav'), hits('Black_Powder.wav'), hits('Unkown.wav')
METAL = {k: oga(p) for k, p in dict(
    click='50-rpg-sound-effects/RPGsounds_Kenney/OGG/metalClick.ogg', latch='50-rpg-sound-effects/RPGsounds_Kenney/OGG/metalLatch.ogg',
    lock='100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/lock_open_01.ogg', sw1='100-cc0-sfx/100-CC0-SFX_0/switch_01.ogg',
    sw2='100-cc0-sfx/100-CC0-SFX_0/switch_02.ogg', slam='100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_slam_01.ogg',
    clink='68-workshop-sounds/workshop/workshop/workshop - clink.wav', clink2='68-workshop-sounds/workshop/workshop/workshop - clink2.wav',
    clink3='68-workshop-sounds/workshop/workshop/workshop - clink3.wav', ping='68-workshop-sounds/workshop/workshop/workshop - dull ping.wav',
    jingle='68-workshop-sounds/workshop/workshop/workshop - jingle4.wav', drop='68-workshop-sounds/workshop/workshop/workshop - metal drop 2.wav',
    clatter='68-workshop-sounds/workshop/workshop/workshop - metal clatter.wav', ratchet='68-workshop-sounds/workshop/workshop/workshop - ratchet2.wav',
    scrape='68-workshop-sounds/workshop/workshop/workshop - scrape5.wav', sheet='100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_sheet_03.ogg',
    press='metal-interactions/metal_interactions/metal_interactions/metal_button_press1.wav').items()}
METAL = {k: norm(v, 1) for k, v in METAL.items()}

def gun(shot, low, crack=1, cr=1., body=.62, bg=.9, btau=.07, th=(150, 46), tg=.8, ttau=.06, tail=.32, s=.6, k=2.2, mech=None):
    """crack: the recording itself, its top end. body: another shot played slow, so a small bore sounds like a big one.
    thump: the shove in the chest. tail: the woods. mech: the action cycling."""
    c = dec(hp(speed(shot, cr), 700), .035, .004)
    b = dec(drive(lp(speed(low, body), 2100), 3.5), btau, .008)
    t = sweep(th[0], th[1], ttau * 5, ttau)
    dry = drive(mix((c, crack, 0), (b, bg, 0), (t, tg, .001)), k)
    parts = [(dry, 1, 0)]
    for (n, at, g, r) in mech or []: parts.append((hp(speed(METAL[n], r), 500), g, at))
    x = mix(*parts)
    air = fftconvolve(hp(drive(mix((speed(shot, .85 * cr), 1, 0), (b, .5, 0)), 1.5), 220), WOODS) * tail
    return fade(mix((x, 1, 0), (air, 1, 0), s=s), .0004, s * .45)

put('pistol', *[gun(PIS[i], MAG[i % 3], body=.7 + .03 * i, s=.55, mech=[('sw1', .055, .10, 1.5)]) for i in range(4)], k=96)
put('smg', *[gun(PIS[i], PIS[(i + 1) % 5], crack=.9, cr=1.12, body=.8, bg=.7, btau=.035, th=(170, 70), tg=.55, ttau=.035, tail=.2, s=.24, mech=[('click', .03, .09, 1.8)]) for i in range(4)], k=96)
put('rifle', *[gun(MAG[i % 3], BLK[i], crack=1.1, cr=.96, body=.66, btau=.06, th=(150, 50), ttau=.05, tail=.42, s=.6, k=2.6, mech=[('sw1', .05, .08, 1.3)]) for i in range(4)], k=96)
put('shotgun', *[gun(BLK[i], UNK[i], crack=1, cr=.8, body=.42, bg=1.25, btau=.13, th=(120, 36), tg=1.1, ttau=.11, tail=.6, s=1.25, k=3.2,
    mech=[('slam', .34, .17, 1.7), ('lock', .47, .2, 1.35)]) for i in range(3)], k=96)
put('sniper', *[mix((gun(UNK[i], BLK[i], crack=1.3, cr=.86, body=.4, bg=1.1, btau=.12, th=(130, 34), tg=1.1, ttau=.13, tail=.95, s=1.9, k=3.4,
    mech=[('lock', .62, .13, 1.2), ('slam', .82, .1, 1.9)]), 1, 0)) for i in range(2)], k=96)
put('minigun', *[gun(MAG[i % 3], BLK[i], crack=.85, cr=1.08, body=.85, bg=.75, btau=.028, th=(180, 80), tg=.5, ttau=.028, tail=.16, s=.17) for i in range(4)], k=96)
put('turret', *[gun(PIS[i], BLK[i], crack=.75, cr=.94, body=.75, bg=.8, btau=.04, th=(160, 66), tg=.6, ttau=.04, tail=.24, s=.26, mech=[('ping', .012, .1, 2.2)]) for i in range(4)], k=96)
BOOM = oga('muffled-distant-explosion/*.wav')
def big(shot, r, sub, s, tail=.7, k=3): return gun(shot, shot, crack=.5, cr=.6, body=r, bg=1.3, btau=.2, th=sub, tg=1.3, ttau=.2, tail=tail, s=s, k=k)
put('cannon', mix((big(UNK[0], .32, (95, 30), 1.4), 1, 0), (METAL['drop'], .08, .06)), mix((big(UNK[1], .35, (100, 32), 1.4), 1, 0), (speed(METAL['drop'], .9), .08, .06)))
put('launcher', *[fade(mix((dec(bp(speed(BLK[i], .5), 90, 700), .06), 1.4, 0), (sweep(210, 62, .4, .07), 1, 0), (dec(bp(noise(.5), 300, 1600), .13), .35, .02),
    (METAL['latch'], .2, .2), (fftconvolve(BLK[i][:4000], WOODS), .2, .02), s=.75)) for i in range(2)])
put('leviathan', fade(mix((big(UNK[2], .24, (80, 24), 3.2, 1.0, 3.6), 1, 0), (speed(BOOM, .75)[:int(2.6 * SR)], .9, .02), (METAL['clatter'], .1, .5), (bend(bp(noise(1.6), 700, 2600), 1.4, .5), .10, .15), s=3.2), .0005, 1.6))
FIRE = load('oga/fireplace-sound-loop/fire.wav'); CRACKLE = load('oga/fire-crackling/fire-1.wav')
def whoosh(s, a, b, lo, hi): n = noise(s); e = swell(len(n), a, b); return bp(n, lo, hi) * e
def roar(s, r, a=.15, b=.4): x = speed(FIRE, r)[:int(s * SR)]; return drive(norm(x, 1), 2.4) * swell(len(x), a, b)
put('flame', *[fade(mix((roar(.42, .62 + .06 * i, .25, .6), .9, 0), (whoosh(.42, .2, .7, 260, 1500), 1.2, 0), (whoosh(.3, .3, .6, 1800, 5200), .3, .03)), .02, .12) for i in range(3)])
def grains(s, n, src, r0, r1, g0=.2, g1=1, order=None):
    o = np.zeros(int(s * SR) + 1)
    for i in range(n):
        t = rng.random() ** (order or 1) * s * .92; x = speed(src[rng.integers(len(src))], rng.uniform(r0, r1)); j = int(t * SR); m = min(len(x), len(o) - j)
        o[j:j + m] += x[:m] * rng.uniform(g0, g1)
    return o
GLASS = [norm(oga('75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_glass_breaking_0%d.ogg' % i), 1) for i in (1, 6)]
put('cryo', *[fade(mix((dec(bp(noise(.5), 2600, 9000), .07), 1, 0), (grains(.36, 5, [dec(g, .05) for g in GLASS], 1.3, 2.4, .1, .4), .8, .02), (sweep(420, 190, .3, .07), .35, 0), (whoosh(.5, .05, .9, 900, 3400), .7, 0), s=.5), .001, .2) for _ in range(3)])
def electric(s, rate, tau, f=(700, 6500)):
    n = int(s * SR); x = np.zeros(n); i = 0
    while i < n: x[i] = rng.choice([-1, 1]) * rng.uniform(.3, 1); i += int(SR / rate * rng.exponential(1)) + 3
    hum = np.sign(np.sin(2 * np.pi * 100 * T(n))) * .5 + .6
    return dec(drive(norm(bp(x * hum, *f), 1), 4), tau)
put('arc', *[fade(mix((electric(.42, 900, .1), 1, 0), (electric(.42, 160, .16, (250, 2600)), .8, 0), (dec(hp(PIS[i], 1500), .02), .6, 0), (sweep(130, 55, .3, .06), .5, 0), s=.45), .0005, .2) for i in range(3)])
put('rail', *[fade(mix((dec(hp(UNK[i], 900), .06), 1.1, 0), (electric(.7, 2600, .12, (1500, 9000)), .7, 0), (sweep(300, 38, .7, .16, .05), 1.2, 0), (bend(METAL['ping'], 2.6, 1.1), .35, .004),
    (fftconvolve(UNK[i][:9000], WOODS), .5, .01), (np.sin(2 * np.pi * np.cumsum(np.linspace(5200, 900, int(.5 * SR))) / SR) * np.exp(-T(int(.5 * SR)) / .1), .12, .003), s=1.2), .0005, .6) for i in range(2)])
def blade(s, f):
    n = int(s * SR); t = T(n); a = sum(np.sin(2 * np.pi * f * h * t * (1 + .06 * t / s) + h) / h ** .7 for h in (1, 2.76, 5.4, 8.9)); return a * (.55 + .45 * np.sin(2 * np.pi * 31 * t)) * swell(n, .08, .8)
put('saw', *[fade(mix((dec(speed(METAL['sheet'], 1.3), .08), .9, 0), (blade(.55, 520 + 40 * i), .16, .02), (whoosh(.5, .1, .8, 1400, 5000), .7, .02), (sweep(170, 60, .3, .05), .6, 0), s=.6), .001, .25) for i in range(2)])

# ---------------------------------------------------------------- the dead
CR = lambda n: norm(oga('80-cc0-creature-sfx/un/' + n + '.ogg'), 1)
GROWL = norm(load('oga/dog-growl/dog-growl.ogg'), 1)
def throat(x, r0, r1, top=2600, rough=.35, k=2.2):     # a mouth that has been dead a while: slower, darker, with a rattle in it
    y = bend(x, r0, r1); t = T(len(y)); f = rng.uniform(21, 31)
    y = y * (1 - rough + rough * np.abs(np.sin(np.pi * f * t + 2 * np.sin(5 * t)))); return fade(hp(lp(drive(norm(y, 1), k), top), 70), .03, .12)
put('groan', *[woods(mix((throat(CR(a), r, r * .82), 1, 0), (throat(CR(b), r2, r2 * .9, 1500), .45, .06)), .38)[:int(2.6 * SR)] for a, b, r, r2 in
    [('monster_04', 'grunt_01', .86, .66), ('grunt_01', 'monster_07', .7, .66), ('roar_02', 'burble_01', .8, .7), ('troll_02', 'grunt_03', .56, .7), ('monster_07', 'monster_04', .74, .7), ('grunt_03', 'snore', .66, .8)]], k=72)
FLESH = [norm(oga('40-cc0-water-splash-slime-sfx/un/slime_%02d.ogg' % i), 1) for i in (1, 3, 5, 9, 10, 13)]
CRUNCH = norm(oga('5-break-crunch-impacts/independent_nu_ljudbank-break_crunch_impact/impcrunch/impactcrunch01.mp3.flac'), 1)
THUD = [norm(dec(lp(load('inst/VCSL/Membranophones/Struck Membranophones/Conga/Tumba_HitN_v2_rr%d_Sum.wav' % i), 700), .05), 1) for i in (1, 2)]
put('hit', *[fade(mix((dec(speed(FLESH[i], 1.15), .05), .9, 0), (dec(speed(THUD[i % 2], 1.5), .03), .9, 0), (dec(hp(speed(CRUNCH, 1.4 + .1 * i)[int(.12 * SR):], 900), .025), .5, 0), s=.17), .0005, .08) for i in range(5)])
put('die', *[woods(mix((throat(CR(v), r, r * .7, 3000, .2), .7, 0), (speed(FLESH[i], .75), .9, 0), (dec(speed(CRUNCH, .9 + .1 * i), .16), .8, .01), (speed(THUD[0], .7), 1, .24), (speed(FLESH[(i + 3) % 6], .8), .35, .26)), .22, .85) for i, (v, r) in
    enumerate([('hurt_01', .62), ('hurt_05', .6), ('grunt_04', .6), ('grunt_05', .62), ('monster_05', .7)])])
put('scream', *[hall(mix((fade(bend(CR(a), .72, .98)), 1, 0), (fade(bend(CR(b), .8, 1.3)), .5, .02)), .5, 1.6) for a, b in [('scream_01', 'howl'), ('scream_02', 'hurt_03')]])
def beast(parts, s, sub=(48, 34), wet=.55, k=3):
    x = mix(*[(throat(p[0] if isinstance(p[0], np.ndarray) else CR(p[0]), p[1], p[2], p[5] if len(p) > 5 else 3200, .45, 3), p[3], p[4]) for p in parts])
    t = T(int(s * .8 * SR)); x = mix((x, 1, 0), (np.sin(2 * np.pi * np.cumsum(np.linspace(sub[0], sub[1], len(t))) / SR) * swell(len(t), .25, .6), .35, .05))
    return fade(hall(drive(norm(x, 1), k), wet, 2.6)[:int(s * SR)], .01, s * .35)
put('boss', beast([('monster_04', .42, .3, 1, 0), ('roar_02', .36, .28, .9, .1), (GROWL, .3, .26, .7, 0), ('troll_02', .34, .26, .8, .3)], 3.6),
            beast([('troll_02', .32, .24, 1, 0), ('monster_07', .36, .3, .9, .2), ('monster_01', .4, .3, .5, .15, 4500), (GROWL, .28, .3, .7, .5)], 3.6), k=96)
put('elite', beast([('roar_02', .5, .4, 1, 0), ('grunt_01', .42, .36, .8, .1)], 2.4, (60, 48), .45), beast([('monster_07', .48, .38, 1, 0), ('monster_04', .5, .4, .7, .15)], 2.4, (62, 50), .45))
put('charge', beast([('monster_04', .55, .8, 1, 0), ('troll_02', .5, .75, .7, .1)], 1.5, (60, 95), .3))
LEGS = [dec(METAL['click'], .02), dec(hp(CRUNCH, 1500)[int(.1 * SR):int(.16 * SR)], .02), dec(norm(load('inst/VCSL/Idiophones/Struck Idiophones/Claves/*.wav'), 1), .02)]
put('wyrm', mix((grains(1.7, 70, LEGS, .8, 1.6, .15, .6, .8), .6, 0), (beast([('scream_01', .42, .3, .8, 0, 5200), ('monster_01', .4, .32, .7, .1, 4500), ('monster_04', .4, .28, .8, .3)], 3.2), 1, .25)), k=96)
put('gorewyrm', mix((grains(2, 26, FLESH, .4, .8, .3, .9), .7, 0), (beast([('burble_01', .4, .32, 1, 0), ('monster_04', .34, .24, 1, .2), ('burp_02', .4, .3, .6, .6)], 3.6, (40, 28)), 1, .2)), k=96)
put('wyrmDie', mix((beast([('scream_02', .5, .24, 1, 0, 4500), ('troll_02', .4, .22, .9, .2)], 3, (70, 26)), 1, 0), (grains(1.8, 60, LEGS, .6, 1.4, .1, .5, .6), .5, .3), (speed(THUD[0], .4), 1, 1.1)))
put('sever', woods(mix((speed(CRUNCH, .7), 1, 0), (speed(FLESH[3], .6), .9, .03), (grains(.5, 14, LEGS, .8, 1.5), .4, .05), (throat(CR('hurt_03'), .6, .9, 5000, .3), .7, .08)), .35))
put('split', woods(mix((speed(FLESH[1], .6), 1, 0), (speed(FLESH[4], .7), .8, .06), (dec(CRUNCH, .1), .5, 0)), .15, .7))
put('brood', woods(mix(*[(speed(CR('bug_0%d' % i), .8), .7, .08 * i) for i in (1, 2, 3)], (speed(FLESH[2], .8), .6, 0)), .2, .9))
put('acid', *[mix((speed(FLESH[i], 1.1), .7, 0), (whoosh(.45, .1, .8, 2600, 8000), .55, .02), s=.5) for i in (0, 2)])
put('leap', woods(mix((throat(CR('grunt_02'), .8, 1.1, 3000, .2), .7, 0), (whoosh(.3, .5, .5, 300, 1200), .8, .02)), .15, .5))
ROCK = norm(oga('75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_rock_falling_01.ogg'), 1); RHIT = norm(oga('75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_rock_hit_01.ogg'), 1)
GRAV = [norm(oga('42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_0%d.flac' % i), 1) for i in range(1, 7)]
put('land', mix((speed(THUD[1], .6), 1, 0), (speed(GRAV[0], .8), .5, 0), (sweep(110, 45, .25, .05), .6, 0), s=.4))
put('surface', woods(mix((speed(ROCK, .7), .9, 0), (grains(.8, 9, GRAV, .5, .9), .7, 0), (sweep(75, 30, .7, .16), .8, 0), (throat(CR('monster_04'), .6, .5), .5, .2)), .25, 1.5))
put('raise', hall(mix((throat(CR('howl'), .3, .5, 1700, .15), .8, .1), (throat(CR('ooh'), .3, .42, 1500, .1), .7, .2), (grains(1.2, 12, GRAV, .4, .7), .7, 0), (sweep(70, 30, .7, .2), .8, 0)), .7, 2.2)[:int(2.8 * SR)])
put('shrug', mix((dec(speed(METAL['ping'], .7), .12), .8, 0), (dec(speed(THUD[0], .8), .05), .7, 0), s=.4))

# ---------------------------------------------------------------- blast, timber, iron
def explode(i, s=2.3):
    b = dec(drive(lp(speed(UNK[i], .26), 1500), 5), .28, .03)
    return fade(mix((dec(hp(BLK[i], 500), .05), .7, 0), (b, 1.2, 0), (sweep(110, 26, 1.1, .26, .05), 1.2, 0), (speed(BOOM, .95)[:int(1.8 * SR)], .8, .01),
        (grains(1.3, 16, [ROCK, RHIT] + GRAV, .6, 1.1, .1, .5, .7), .35, .12), (roar(.9, .5, .05, .9), .5, .03), (fftconvolve(UNK[i][:9000], WOODS), .55, .02), s=s), .0005, 1.2)
put('explosion', *[drive(norm(explode(i), 1), 1.9) for i in range(3)], k=96)
WOOD = [norm(dec(oga('35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/%s.mp3.flac' % n), .5), 1) for n in ('impactwood14', 'impactwood15', 'impactwood23', 'impactwood24', 'impactwood13', 'impactwood03')]
SPLIT = [norm(oga('35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack0%d.mp3.flac' % n), 1) for n in (1, 5, 7, 9)]
put('structHit', *[fade(mix((dec(WOOD[i], .11), 1, 0), (dec(speed(SPLIT[i], 1.2), .06), .35, .01), (speed(THUD[i % 2], .9), .5, 0), s=.42), .0005, .2) for i in range(4)])
put('structDie', *[woods(mix((dec(WOOD[4 + i], .3), 1, 0), (SPLIT[i], .8, .02), (SPLIT[2 + i], .6, .16), (METAL['clatter'], .2, .22), (speed(ROCK, .8), .5, .1), (sweep(95, 40, .4, .1), .6, 0)), .25, 1.7) for i in range(2)])
HAM = norm(oga('50-rpg-sound-effects/RPGsounds_Kenney/OGG/chop.ogg'), 1)
put('build', *[woods(mix((dec(WOOD[i], .08), .8, 0), (dec(METAL['clink3'], .05), .3, .002), (dec(WOOD[i + 1], .07), 1, .15), (dec(METAL['clink3'], .06), .35, .152), (dec(METAL['latch'], .1), .35, .3)), .15, .75) for i in range(2)])
put('slam', woods(mix((drive(speed(UNK[3], .22)[:int(.7 * SR)], 2), .7, 0), (sweep(85, 22, 1.2, .3), 1.2, 0), (speed(ROCK, .5), .8, .02), (grains(1, 10, GRAV, .4, .8), .5, .05)), .3, 2.2))
put('stomp', woods(mix((sweep(78, 24, .9, .22), 1.2, 0), (speed(THUD[0], .35), 1, 0), (speed(ROCK, .6), .5, .03), (grains(.5, 6, GRAV, .5, .8), .4, .02)), .25, 1.4))
put('spikes', *[mix((dec(speed(METAL['scrape'], 2.6), .07), .9, 0), (dec(speed(METAL['slam'], 1.4), .06), .8, 0), (speed(FLESH[i], 1), .5, .02), s=.4) for i in (0, 4)])
put('crit', mix((dec(speed(CRUNCH, .8), .09), 1, 0), (dec(METAL['clink2'], .06), .3, 0), (sweep(140, 50, .2, .05), .7, 0), s=.3))
def rico(f0, f1): n = int(.42 * SR); f = np.geomspace(f0, f1, n) * (1 + .02 * np.sin(2 * np.pi * 34 * T(n))); p = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(p) + .4 * np.sin(2.02 * p)) * np.exp(-T(n) / .11)
put('ricochet', *[woods(mix((dec(METAL['clink'], .02), .8, 0), (rico(a, b), .35, .004)), .3, .6) for a, b in [(4300, 1700), (3400, 2100)]])
put('reload', *[mix((METAL['latch'], .6, 0), (speed(METAL['slam'], 1.6), .5, .17), (METAL[a], .7, .33), s=.62) for a in ('lock', 'sw2')])
put('swap', mix((norm(oga('50-rpg-sound-effects/RPGsounds_Kenney/OGG/clothBelt.ogg'), 1), .7, 0), (METAL['latch'], .35, .1), s=.4))
put('dry', mix((dec(METAL['click'], .03), 1, 0), (dec(METAL['sw1'], .04), .5, .05), s=.18))
put('sell', mix((dec(METAL['jingle'], .16), .9, 0), (dec(speed(METAL['clink3'], 1.6), .05), .35, .05), s=.42))
put('deny', mix((dec(speed(WOOD[0], .7), .05), .8, 0), (dec(speed(WOOD[0], .62), .05), .8, .11), s=.32))
CLOTH = norm(oga('50-rpg-sound-effects/RPGsounds_Kenney/OGG/cloth1.ogg'), 1)
put('hurt', *[mix((dec(speed(THUD[i], .8), .05), 1, 0), (speed(FLESH[i], .9), .5, .01), (dec(CLOTH, .1), .4, 0), (throat(CR('hurt_02'), .8, .7, 2600, 0), .28, .02), s=.4) for i in range(2)])
put('fireHit', *[mix((speed(THUD[i], .8), .8, 0), (dec(WOOD[i], .07), .5, 0), (whoosh(.5, .08, .9, 300, 2400), .9, .01), (hp(CRACKLE[int((.3 + i) * SR):int((.75 + i) * SR)], 900) * 3, .8, .03), s=.6) for i in range(2)])
put('fireOut', fade(mix((whoosh(2.6, .03, .97, 900, 6500), 1, 0), (whoosh(1.6, .05, .9, 180, 900), .8, 0), (sweep(75, 28, 1.4, .4), .8, 0), (CRACKLE[:int(1.5 * SR)] * 2, .5, .4)), .002, 1.2))
put('tarFire', mix((whoosh(.9, .25, .7, 200, 1800), 1.2, 0), (roar(.9, .6, .2, .7), .8, .05)))
put('hellStart', fade(mix((roar(5.2, .42, .06, .3), 1.1, 0), (roar(5.2, .7, .1, .3), .7, 0), (whoosh(5.2, .1, .3, 90, 520), 1.5, 0), (sweep(80, 28, 1.2, .3), 1, 0), (dec(speed(UNK[0], .3), .3), .8, 0)), .003, 1), k=72)
put('emp', fade(mix((electric(.9, 3000, .2, (900, 9000)), .7, 0), (sweep(1900, 45, .9, .3, .12), .45, 0), (dec(speed(UNK[1], .4), .1), .7, 0), (electric(1.1, 90, .4, (200, 3000)), .5, .15)), .001, .5))
put('sunOn', fade(mix((whoosh(2.6, .12, .8, 600, 7000), .8, 0), (np.sin(2 * np.pi * np.cumsum(np.linspace(52, 41, int(2.6 * SR))) / SR) * swell(int(2.6 * SR), .1, .7), .9, 0), (dec(speed(UNK[2], .33), .25), .9, .28), (roar(2.2, .55, .1, .6), .7, .3)), .003, 1))

# ---------------------------------------------------------------- places (loops)
put('wind', loop(lp(load('oga/wind1/wind1.wav')[8 * SR:28 * SR], 3000), 14), k=48)
put('wind2', loop(load('oga/wind1/wind4.wav')[12 * SR:32 * SR], 13), k=48)
put('fire', loop(FIRE[2 * SR:20 * SR], 12), k=64)
put('crickets', loop(np.tile(hp(load('oga/crickets-ambient-noise-loopable/crickets_1.mp3'), 900), 2), 9, 1), k=56)
put('birds', loop(hp(load('oga/ambient-bird-sounds/*.ogg'), 500), 15), k=56)
def horde(s, n):
    o = np.zeros(int((s + 4) * SR)); V = ['monster_04', 'grunt_01', 'roar_02', 'troll_02', 'monster_07', 'grunt_03', 'grunt_04', 'burble_01', 'monster_05']
    for _ in range(n):
        x = throat(CR(V[rng.integers(len(V))]), *(rng.uniform(.52, .85) * np.array([1, rng.uniform(.75, 1.1)])), rng.uniform(700, 1700)); i = rng.integers(0, len(o) - len(x)); o[i:i + len(x)] += norm(x, 1) * rng.uniform(.2, .8)
    return loop(fftconvolve(o, WOODS)[:len(o)] * .8 + o * .2, s, 2)
put('horde', horde(13, 80), k=56)

# ---------------------------------------------------------------- instruments
SCORE = {}
VS, VC = 'inst/VSCO-2-CE/', 'inst/VCSL/'
def sustain(name, path, midi, att, s, xf=.7, g=1, top=9000, k=64):
    """attack once, then a loop whose level has been evened out; the loop runs on a little so the player's cut can be loose"""
    x = lp(trim(load(path), .03), top); e = np.sqrt(np.maximum(1e-9, sosfiltfilt(butter(1, 1.2, fs=SR, output='sos'), x ** 2)))
    m = np.median(e[int(.5 * SR):int(5 * SR)]); y = x * (m / np.maximum(e, m * .35)) ** np.clip((T(len(x)) - .15) / .5, 0, 1)
    a, n, f = int(att * SR), int(s * SR), int(xf * SR); L = y[a:a + n].copy(); r = np.linspace(0, 1, f)
    L[-f:] = L[-f:] * np.sqrt(1 - r) + y[a - f:a] * np.sqrt(r)
    out = np.concatenate([y[:a], L, L[:int(.25 * SR)]]); SCORE[name] = (norm(out, .8) * g, midi, a / SR, (a + n) / SR, k)
def struck(name, path, midi, s, k=72, top=14000, th=.02):
    x = lp(trim(load(path), th), top)[:int(s * SR)]; SCORE[name] = (norm(fade(x, .0005, min(.6, s * .4))), midi, 0, 0, k)
for n, m in dict(G1=43, D2=50, A2=57, C3=60, E3=64).items(): sustain('cello%d' % m, VS + f'Strings/Cello Section/susvib/susvib_{n}_v1_1.wav', m, 1.4, 3.4)
for n, m in dict(E1=40, D2=50, A2=57, E3=64).items(): sustain('trem%d' % m, VS + f'Strings/Cello Section/trem/trem_{n}_v1_1.wav', m, .9, 2.4)
for n, m in {'A#0': 34, 'D1': 38}.items(): sustain('bass%d' % m, VS + f'Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_{n}_v1_rr1.wav', m, 1.2, 3, top=3500, k=56)
for n, m in dict(G2=55, F3=65).items(): sustain('viola%d' % m, VS + f'Strings/Viola Section/susvib/ViolaEns_susvib_{n}_v1_1.wav', m, 1.6, 2.8)
for n, m in dict(B2=59, D3=62).items(): sustain('violin%d' % m, VS + f'Strings/Violin Section/susVib/VlnEns_susVib_{n}_v1.wav', m, 2, 3.2)
for n, m in dict(E1=40, G1=43, B1=47, D2=50, A2=57).items(): struck('pizz%d' % m, VS + f'Strings/Cello Section/pizzT/pizzT_{n}_v1_RR{2 if n == "E1" else 1}.wav', m, 1.1, 64)
for n, m in {'D1': 38, 'C2': 48, 'F#2': 54, 'C3': 60, 'E3': 64, 'A#3': 70, 'E4': 76}.items(): struck('harp%d' % m, VC + f'Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_{n}_v2_RR1.wav', m, 2.6, 64)
for n, m in dict(E3=64, D4=74).items(): struck('vibe%d' % m, VC + f'Idiophones/Struck Idiophones/Vibraphone/Bowed/Vibes_bowed_{n}_rr1_Main.wav', m, 6, 56)
for i, n in enumerate(['mf1', 'f', 'ff']): struck('bd%d' % i, VC + f'Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_{n}.wav', 0, 2.0, 64)
for i in (1, 2):
    struck('frame%d' % (i - 1), VC + f'Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v3_rr{i}_Sum.wav', 0, 1.1)
    struck('mute%d' % (i - 1), VC + f'Membranophones/Struck Membranophones/Frame Drum/HDrumL_HitMuted_v2_rr{i}_Sum.wav', 0, .5)
    struck('tom%d' % (i - 1), VC + f'Membranophones/Struck Membranophones/Tom 1/Mallet/TomH_HitM_v3_rr{i}_Mid.wav', 0, 1.1)
struck('gong', VC + 'Idiophones/Struck Idiophones/Gong 1/gong_mf.wav', 0, 6, 64)
struck('cymbal', VC + 'Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_cresc_4s.wav', 0, 7, 72)
struck('bowed', VC + 'Idiophones/Struck Idiophones/Brake Drum/BrakeDrum1_Bowed_rr2_Mid.wav', 84, 5.5, 64)
struck('logs', VC + 'Idiophones/Struck Idiophones/Slit Drum/LogDrumLo_MedM_v2_rr1_Sum.wav', 0, .6)
for i, n in enumerate(['Down_rr1', 'Up_rr1']): struck('shake%d' % i, VC + f'Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_{n}.wav', 0, .3)

# ---------------------------------------------------------------- cues: the score's own players, written out
def play(inst, midi, s=1, a=.02, r=.4):
    name = min((k for k in SCORE if re.fullmatch(inst + r'\d+', k)), key=lambda k: abs(SCORE[k][1] - midi)); x, m, la, lb, _ = SCORE[name]; q = 2 ** ((midi - m) / 12)
    if lb:
        A, B = int(la * SR), int(lb * SR); y = np.concatenate([x[:B]] + [x[A:B]] * 6)
        y = speed(y, q)[:int(s * SR)]
        return fade(y, a, r)
    return fade(speed(x, q)[:int(s * SR)], .001, min(r, s * .5))
def one(n, s=9): return SCORE[n][0][:int(s * SR)].copy()
def cue(name, parts, wet=.4, rt=2.6, s=None, k=80):
    x = master(name, hall(mix(*parts), wet, rt)); FX[name] = (norm(fade(x[:int(s * SR)] if s else x, .001, 1 if (s or 9) > 2 else .3)), k)
cue('nightStart', [(one('bd2'), 1, .0), (one('bd1'), .8, 1.25), (play('bass', 38, 4, .5, 1.6), .55, 0), (play('cello', 45, 3.8, .9, 1.4), .5, .3), (play('trem', 51, 2.6, 1.2, 1), .5, 1.3), (one('cymbal', 5), .16, .1), (one('gong', 5), .4, 1.25)], s=5.2)
cue('dawn', [(play('harp', m), .55, .16 * i) for i, m in enumerate([50, 57, 62, 66, 69, 74])] + [(play('violin', 66, 4, 1.2, 1.6), .4, .5), (play('viola', 57, 4, 1.2, 1.6), .4, .4), (play('cello', 50, 4.2, .9, 1.6), .5, .2), (play('vibe', 74, 4), .25, 1.1)], s=5.4)
cue('over', [(one('bd2'), 1, 0), (one('gong'), .5, 0), (play('cello', 57, 1.9, .1, .5), .7, .5), (play('cello', 53, 1.5, .1, .5), .7, 2.1), (play('cello', 52, 1.3, .1, .5), .7, 3.4), (play('cello', 50, 2.4, .1, 1.6), .7, 4.5), (play('bass', 38, 6, .8, 2.4), .5, .6)], s=8)
cue('fireLow', [(one('bd1'), 1, 0), (one('bd1'), .8, .42), (play('trem', 62, 1.3, .02, .5), .9, 0), (play('trem', 61, 1.6, .02, .8), .9, .42), (play('trem', 50, 1.8, .02, .8), .7, 0), (one('bowed', 1.6), .12, .2)], .3, 1.6, 2.4)
hb = lambda t: [(dec(lp(one('bd0'), 160), .16), 1, t), (dec(lp(one('bd0'), 160), .13), .65, t + .24)]
cue('down', hb(0) + hb(.85) + hb(1.75) + [(play('cello', 49, 2.6, .5, 1.4), .3, .1), (play('trem', 50, 2.6, .7, 1.4), .35, .1)], .3, 1.8, 3.2)
cue('revive', [(play('harp', m), .7, .1 * i) for i, m in enumerate([50, 57, 62, 65, 69])] + [(play('cello', 57, 1.6, .3, .9), .4, .1), (dec(CLOTH, .2), .3, 0)], .35, 1.8, 2.4)
cue('heal', [(play('harp', 69, 1), .7, 0), (play('harp', 74, 1.2), .6, .08), (dec(CLOTH, .15), .5, 0)], .25, 1.2, 1.1)
cue('join', [(play('harp', 62, 1.4), .8, 0), (play('harp', 69, 1.6), .7, .12), (dec(METAL['latch'], .1), .2, 0)], .3, 1.4, 1.5)
cue('buy', [(dec(METAL['latch'], .1), .7, 0), (dec(METAL['jingle'], .12), .4, .06), (play('harp', 62, 1), .5, .07), (play('harp', 74, 1), .35, .13)], .2, 1.1, .95)
cue('supply', [(whoosh(2.3, .8, .15, 250, 1400), .8, 0), (np.concatenate([speed(CLOTH, .7)] * 2), .25, .7), (speed(THUD[0], .4), 1, 2.2), (dec(WOOD[4], .3), .8, 2.2), (METAL['clatter'], .15, 2.28), (play('harp', 57, 1.6), .5, 2.5), (play('harp', 62, 1.6), .5, 2.62), (play('harp', 69, 1.8), .5, 2.74)], .25, 1.6, 4.6)
cue('nova', [(explode(0), 1, 0), (roar(2.6, .5, .1, .7), .8, .05), (play('violin', 69, 2.8, .4, 1.4), .5, .1), (play('viola', 62, 2.8, .4, 1.4), .5, .1), (play('cello', 50, 3, .3, 1.5), .6, .1), (one('cymbal', 4), .3, 0)], .4, 2.4, 4.6, 96)

# ---------------------------------------------------------------- write
def mp3(x, k): return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{k}k', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
if __name__ == '__main__':
    man = {}
    for pak, items in (('field', {n: (x, k, []) for n, (x, k) in FX.items()}), ('score', {n: (x, k, [m, round(a, 4), round(b, 4)]) for n, (x, m, a, b, k) in SCORE.items()})):
        with ThreadPoolExecutor(8) as ex: enc = list(ex.map(lambda v: mp3(np.concatenate([np.zeros(441), v[0]]), v[1]), items.values()))
        blob, table = b'', {}
        for (n, v), e in zip(items.items(), enc): table[n] = [len(blob), len(e), round(len(v[0]) / SR, 3)] + v[2]; blob += e
        open(os.path.join(OUT, pak + '.pak'), 'wb').write(blob); man[pak] = table
        print(pak, len(items), 'pieces', round(sum(len(v[0]) for v in items.values()) / SR), 's', len(blob) // 1024, 'KB')
    json.dump(man, open(os.path.join(OUT, 'sound.json'), 'w'), separators=(',', ':'))
    if os.environ.get('LL_WAV'): np.savez(os.environ['LL_WAV'], **{'fx_' + n: v[0].astype(np.float32) for n, v in FX.items()}, **{'sc_' + n: v[0].astype(np.float32) for n, v in SCORE.items()})
