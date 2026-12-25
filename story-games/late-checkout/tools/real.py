"""The sounds that have to be real: weather, doors, feet, water, cloth, an old van. Every one is a recording, cut so that it starts exactly
where it is put, and set to one loudness so the levels in sound.py mean the same for all of them. The recordings are not in git: SOURCES.md."""
import os, subprocess; from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter
SR = 48000; SRC = Path(os.environ.get('SOUND_SOURCES') or Path(__file__).resolve().parents[2] / '72-hours/tools/audio/sources'); _file, _part, _last = {}, {}, {}; r = np.random.default_rng(1)
P = dict(storm='com/Rhumphries_rbh_thunder_storm.ogg', beetle='com/WWS_VolkswagenBeetle8211engine.ogg', rain='oga/rain-loopable/Rain%20MP3/2.mp3', wind='oga/wind1/wind1.wav', surf='oga/cc0-nature-rain-water-ambiences/un/AustralWaves_CC0_Ambience_Pack/05_Ocean_Surf_Chuburna.mp3', lift='oga/old-elevator-door/old_elevator_door.mp3', cannon='oga/ocean-splash/cannon_miss_0.ogg', cradle='oga/metal-interactions/metal_interactions/metal_interactions/metal_button_press2.wav')
DIRS = dict(k='oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/%s.ogg', s='oga/100-cc0-sfx/100-CC0-SFX_0/%s.ogg', m='oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/%s.ogg', w='oga/40-cc0-water-splash-slime-sfx/un/%s.ogg', b='oga/bubble-sound-effects/%s.wav', c='oga/68-workshop-sounds/workshop/workshop/workshop - %s.wav')
def seed(n): global r; r = np.random.default_rng(n); _last.clear()
def load(name, a=0, b=None):
    if name not in _file:
        p = P.get(name) or DIRS[name[0]] % name[2:]; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SRC / p), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        if not raw: raise SystemExit(f'recording missing: {SRC / p} (see tools/SOURCES.md)')
        _file[name] = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    return _file[name][int(a * SR):None if b is None else int(b * SR)].copy()
def cut(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def fade(x, a=.003, b=.03): n = len(x); t = np.arange(n) / SR; return x * np.minimum(1, np.minimum(t / a, (n / SR - t) / b))[:, None]
def speed(x, k):
    if k > 1: x = sosfiltfilt(butter(6, min(.98, .95 / k), output='sos'), x, axis=0)
    t = np.linspace(0, len(x) - 1.001, int(len(x) / k)); i = t.astype(int); f = (t - i)[:, None]; return x[i] * (1 - f) + x[i + 1] * f
def loud(x, w=.4): # the loudest moment, as an ear weighs it
    y = lfilter(*butter(2, 38, 'high', fs=SR), x, axis=0); y = y + .58 * lfilter(*butter(1, 1700, 'high', fs=SR), y, axis=0); n = int(w * SR); c = np.cumsum(np.concatenate([[0], (y ** 2).mean(1), np.zeros(n)])); return 10 * np.log10((c[n:] - c[:-n]).max() / n + 1e-12)
def level(x, d): return x * 10 ** ((d - loud(x)) / 20)
def hit(name): # from its first sound on
    if name not in _part: x = load(name); e = np.abs(x).max(1); _part[name] = fade(x[max(0, int(np.argmax(e > e.max() * .1)) - 150):])
    return _part[name].copy()
def one(*names): # never the same one twice running
    k = [n for n in names if n != _last.get(names)] or names; n = k[r.integers(len(k))]; _last[names] = n; return hit(n)
def mix(*xs): n = max(len(x) for x, _, _ in xs) + int(max(t for _, t, _ in xs) * SR); y = np.zeros((n, 2)); [y.__setitem__(slice(int(t * SR), int(t * SR) + len(x)), y[int(t * SR):int(t * SR) + len(x)] + x * 10 ** (g / 20)) for x, t, g in xs]; return y
near_ = lambda a=.94, b=1.06: r.uniform(a, b)
# ---------------------------------------------------------------- weather
CLOSE, ROLL, FAR = (85.046, 155.415), (4.298, 17.326, 43.78, 99.157), (57.034, 120.182)
def thunder(s=5, near=1, outside=False, at=None):
    """A real strike and all of its rolling away. near: 1 or more cracks overhead, about a half rolls, less mutters. Indoors the walls take the edge off."""
    kind = CLOSE if near >= 1 else ROLL if near >= .5 else FAR; k = [q for q in kind if q != _last.get('t')]; a = at or k[r.integers(len(k))]; _last['t'] = a; x = fade(load('storm', a - .03, a + 8.5), .01, 4.5)
    if near >= 1: x += cut(x, 1300) * np.maximum(0, 1 - np.arange(len(x)) / SR / 1.2)[:, None] * 1.6 # the tearing at the front, which the microphone lost
    return level(cut(x, 32, None if outside else 3600), -10 if near >= 1 else -13 if near >= .5 else -17)
def window(name, s, a, b, d, lo=None, hi=None): q = r.uniform(a, b - s); return level(cut(load(name, q, q + s), lo, hi), d)
def loop(x, n, f=1.0): # longer than the recording is, with no seam
    q = int(f * SR); w = np.sin(np.linspace(0, np.pi / 2, q))[:, None]; y = x
    while len(y) < n: y = np.concatenate([y[:-q], y[-q:] * w[::-1] + x[:q] * w, x[q:]])
    return y[:n]
def rain(n, d, lo=300, hi=9000):
    x = load('rain'); p = (x ** 2).mean(1); c = np.cumsum(np.concatenate([[0], np.pad(p, SR * 2, 'reflect')])); x /= np.sqrt((c[SR * 4:] - c[:-SR * 4])[:len(x), None] / SR / 4 + 1e-9); return level(cut(loop(x, n), lo, hi), d)
def wave(s): return fade(window('surf', s, 0, 400, -6, 90), s * .45, s * .5)
def surf(n, d): return level(cut(load('surf', 60, 60 + n / SR), 70, 7000), d)
def gust(s, d=-14, lo=90, hi=1500): return fade(window('wind', s, 1, 56, d, lo, hi), s * .45, s * .45)
def engine(n, k=1., d=-22, hi=1400): return level(cut(loop(speed(load('beetle', 45, 53), .82 * k), n, .5), 32, hi), d)
# ---------------------------------------------------------------- the house
FEET = tuple(f'k:footstep0{i}' for i in range(10))
def step(k=1, hard=0):
    if k >= 1.5: return level(mix((speed(hit('k:dropLeather'), .8), 0, 0), (cut(hit('s:slam_02'), None, 700), .004, 2), (hit('k:clothBelt2'), .05, -4)), -15 + 20 * np.log10(k / 1.5)) # somebody, all at once
    return level(cut(speed(one(*FEET), near_()), 50, 1100 + 9000 * hard), -17 + 20 * np.log10(k))
def thud(k=1): return level(mix((speed(one('s:door_close_03', 'm:wood_misc_06', 's:slam_02'), near_(.86, 1.0)), 0, 0), (cut(speed(hit('s:slam_02'), near_()), None, 400), 0, 0), (cut(hit('m:metal_sheet_05'), 900), .006, -15)), -13.5 + 20 * np.log10(k)) # a fist, a door, and the door's own rattle
def thunk(p=95): return level(speed(hit('s:slam_02'), .95) if p == 95 else speed(hit('k:doorClose_4'), .7 + p / 400) if p < 95 else speed(one('s:door_close_03', 'k:bookPlace2', 'k:bookPlace3'), near_()), -14)
def breaker(): return level(mix((hit('m:metal_slam_01'), 0, 0), (cut(hit('k:metalLatch'), 700), .015, -9)), -13)
def click(f0=2600): return level(hit('s:switch_02') if f0 <= 1600 else hit('s:key_open_02') if f0 <= 2000 else one('s:switch_01', 'k:metalLatch'), -17.5)
def creak(s, f0=120, f1=210): return level(cut(speed(one('s:door_01', 's:door_02') if s >= .9 else one('k:creak1', 'k:creak2', 'k:creak3'), min(1.25, max(.6, f0 / 150))), 120, 5000), -15)
def liftdoor(k=1.2): return level(speed(load('lift', .4, 3.1), k), -12) # it runs, and lands 1.5 / k seconds later
def jingle(n=9): return level(mix((cut(speed(hit('k:handleCoins'), near_(1.0, 1.12)), 1500), 0, 0), (hit('c:jingle4'), .03 + .01 * n, 8)), -10)
def paper(): return level(one('s:paper_01', 's:paper_04', 'k:bookFlip2'), -10)
def cloth_(s): return level(cut(one('k:clothBelt', 'k:clothBelt2', 'k:cloth1')[:int(max(.3, s * 1.6) * SR)], 120, 6500), -11 if s > .25 else -14)
def clang(p, s=1.1): return level(speed(mix((hit('m:metal_sheet_03'), 0, 0), (hit('m:metal_slam_01'), 0, 4)), .85) if p < 250 else fade(hit('k:metalPot1'), .001, .8) if p < 450 else mix((hit('cradle'), 0, 0), (hit('k:bookPlace3'), 0, 0)), -9 if p < 250 else -11)
def cutlery(): return level(one('c:clink', 'c:clink2', 'c:clink3'), -17)
def clap(): return level(cut(speed(hit('k:dropLeather'), near_(1.15, 1.35)), 160, 2500), -18) # wearing mittens
def slurp(): return level(speed(one('w:slime_03', 'w:slime_06', 'w:slime_13', 'w:slime_05'), near_()), -11)
# ---------------------------------------------------------------- water
def splash(k=1): return level(mix((hit('cannon'), 0, 0), (one('w:splash_11', 'w:splash_07'), .03, 4)), -4 + 20 * np.log10(k))
def stroke(): return level(one('w:splash_02', 'w:splash_12', 'w:splash_13', 'w:splash_15'), -9.5)
def blip(): return level(speed(one('w:bubble_01', 'w:bubble_02', 'b:bubbles-single2'), near_(.85, 1.3)), -17)
def drip(): return level(speed(one('b:bubbles-single1', 'b:bubbles-single2', 'b:bubbles-single3'), near_(.95, 1.25)), -19)
