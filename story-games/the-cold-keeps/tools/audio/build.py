"""python3 tools/audio/build.py [voices]   Renders public/audio. Field recordings come from 72 Hours' source folder
(see ../../72-hours/tools/audio/SOURCES.md); everything wet, breathing or electrical is synthesised here."""
import glob, sys
from kit import *

SECS = 44
T = lambda s: np.arange(int(s * SR)) / SR
two = lambda m: np.stack([m, m], 1)
white = lambda s: rng.standard_normal((int(s * SR), 2))
def find(name):
    h = [p for p in glob.glob(os.path.join(SRC, 'oga', '**', '*'), recursive=True) if os.path.basename(p) == name and '__MACOSX' not in p]; assert h, name
    return os.path.relpath(sorted(h)[0], SRC)
one = lambda n: peak(trim(load(find(n))), -3)
crack = lambda i: one(f'crack{i:02d}.mp3.flac'); smash = lambda i: one(f'impactwood{i:02d}.mp3.flac'); shop = lambda n: one(f'workshop - {n}.wav')
snowstep = lambda i: peak(trim(filt(load(find(f'Corsica_S-Walking_on_snow_covered_gravel_0{i}.flac')), 120)), -3)
OUTDOOR, HALLWAY, TIN, SMALL, BIGDARK = room(.9, 1300, .05, 3, .05), room(1.7, 2400, .012, 4), room(2.6, 3600, .008, 5), room(.35, 3500, .004, 6), room(4.5, 1800, .03, 7)
wander = lambda s, lo, hi, step=1.6: curve([(k * step, rng.uniform(lo, hi)) for k in range(int(s / step) + 2)], int(s * SR))
def tone(f, s, h=(1,), vib=0):
    t = T(s); f = f * np.ones_like(t) if np.isscalar(f) else f; p = 2 * np.pi * np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 4.7 * t))) / SR
    return two(sum(a * np.sin(p * (k + 1)) for k, a in enumerate(h)))
def goo(s=1.2, n=26, lo=180, hi=900):
    """Wet flesh: many small bubbles whose pitch jumps up as they close."""
    t = Track(s + .4)
    for _ in range(n):
        d = rng.uniform(.012, .07); f0 = rng.uniform(lo, hi); k = T(d); b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.6 * (k / d) ** 2)) / SR) * np.hanning(len(k)); t.put(two(b), rng.uniform(0, s) ** 1.15 / s ** .15, rng.uniform(-16, -4), rng.uniform(-.5, .5))
    sm = filt(white(s + .4), 250, 1900) * curve([(0, 0), (.05, 1), (s * .4, .35), (s * .55, .8), (s, 0), (s + .4, 0)], len(t.x)); lump = np.abs(filt(white(s + .4), 6, 22)); return t.x + sm * lump / lump.max() * 1.2
def throat(s, f=48, up=1.0, rough=1.0):
    """Something large breathing through too many mouths: subharmonic pulses into moving formants."""
    n = int(s * SR); w = wander(s, .8, 1.25, .35)[:, 0]; ph = np.cumsum(f * w * np.linspace(1, up, n)) / SR; saw = (ph % 1 - .5) + .6 * ((ph * .5) % 1 - .5) + .4 * ((ph * 1.51) % 1 - .5); x = two(saw) * 1.0 + white(s) * .5 * rough; out = np.zeros_like(x)
    for c, g in ((260, 1), (520, .8), (1150, .45), (2300, .2)): out += filt(x, c * .8, c * 1.25) * g * wander(s, .3, 1.2, .3)
    env = np.sin(np.linspace(0, np.pi, n)) ** .7; return (out + filt(x, 30, 110) * .9) * env[:, None]

def beds():
    a, b = load(find('wind1.wav'), 2, 2 + SECS), load(find('wind4.wav'), 5, 5 + SECS); w = np.stack([a.mean(1), b.mean(1)], 1)
    save('bed_wind', loop(filt(w, 120, 2200) * wander(SECS, .4, 1.3) + filt(speed(np.vstack([w, w]), .5)[:len(w)], 50, 400) * 1.2, SECS), -27, False, 112, kind='bed')
    sw = np.maximum(0, np.sin(2 * np.pi * T(SECS) / 5.5)) ** 2; sw2 = np.maximum(0, np.sin(2 * np.pi * T(SECS) / 7.3 + 2)) ** 2
    save('bed_sea', loop(filt(white(SECS), 60, 900) * (.35 + np.stack([sw, sw2], 1)) + filt(white(SECS), 1200, 5000) * np.stack([sw, sw2], 1) ** 2 * .35, SECS), -29, False, 112, kind='bed')
    save('bed_tubes', loop(filt(tone(100, SECS, (1, .5, .7, .2, .35, .1, .2)), 90, 3000) * wander(SECS, .6, 1.1, .4) + filt(white(SECS), 40, 160) * 2.2, SECS), -36, False, 96, kind='bed')
    save('bed_low', loop(tone(36.7, SECS, (1, .4, .12)) * wander(SECS, .3, 1, 3) + tone(38.9, SECS, (1, .3)) * wander(SECS, .1, .9, 4) + filt(white(SECS), 25, 90) * 1.5, SECS), -31, False, 96, kind='bed')
    fan = filt(white(SECS), 80, 1500) * (1 + .25 * np.sin(2 * np.pi * 11.7 * T(SECS)))[:, None]; save('bed_store', loop(fan + tone(49.5, SECS, (1, .6, .3, .2)) * .6 + filt(white(SECS), 3500, 9000) * .10, SECS), -32, False, 96, kind='bed')
    f = Track(SECS); [f.put(filt(white(.02), 1500, 9000) * np.exp(-T(.02) * 260)[:, None], x, rng.uniform(-12, 4), rng.uniform(-.3, .3)) for x in np.cumsum(rng.exponential(.07, 700)) if x < SECS - 1]; save('bed_fire', loop(f.x + filt(white(SECS), 60, 420) * wander(SECS, .5, 1.2, .3) * .5, SECS), -30, False, 112, kind='bed')
    n = Track(SECS); eng = tone(23.5, SECS, (1, .9, .7, .5, .4, .3, .2)) * (1 + .3 * np.sin(2 * np.pi * 11.7 * T(SECS)))[:, None]; n.put(eng, 0, -12)
    for k in range(9): n.put(throat(4.4, rng.uniform(34, 52), .8), k * 4.8 + rng.uniform(0, .4), -3 - (k % 2) * 5, (-.4, .4)[k % 2]); n.put(goo(1.5, 18), k * 4.8 + 2.5, -15, rng.uniform(-.7, .7))
    save('bed_nest', loop(n.x, SECS), -27, False, 112, kind='bed')

def calls():
    for i in range(1, 6): save(f'groan{i}', fade(wet(filt(speed(one(f'creak{1 + i % 3}.ogg'), .22 + .05 * i), 60, 1500), TIN, .8), .05, .8), -28, True, 96, kind='call')
    for i in range(1, 4): save(f'drip{i}', wet(tone(np.linspace(900 + i * 200, 1700 + i * 260, int(.05 * SR)), .05) * np.hanning(int(.05 * SR))[:, None], TIN, 1.1), -34, True, 96, kind='call')
    for i in range(1, 4): t = Track(3); [t.put(filt(smash((3, 5, 6, 8, 9, 13)[i + k - 1]), 40, 500), k * (.5 + .1 * i), -k * 3) for k in range(i)]; save(f'far{i}', fade(wet(t.x, BIGDARK, 1.4), 0, 1.5), -30, True, 96, kind='call')
    for i in range(1, 4): save(f'gull{i}', fade(wet(filt(speed(one('creak3.ogg'), 1.5 + .2 * i), 600, 4000), OUTDOOR, .5), .02, .3), -38, True, 96, kind='call')
    for i in range(1, 4): save(f'heart{i}', filt(tone(np.linspace(70, 38, int(.16 * SR)), .16) * np.hanning(int(.16 * SR))[:, None], 25, 200), -26, True, 64, kind='call')

def fx(name, secs, layers, loud, ir=HALLWAY, amt=.3, tail=1.2):
    t = Track(secs)
    for x, at, g, *p in layers: t.put(x, at, g, p[0] if p else None)
    save(name, fade(wet(t.x, ir, amt, False), .001, tail), loud, True, 128)
def effects():
    t = T(4.2); horn = tone(np.concatenate([np.linspace(103, 110, int(.3 * SR)), np.full(len(t) - int(.3 * SR), 110.)])[:len(t)], 4.2, (1, .8, .9, .6, .5, .35, .3, .2, .15, .1)); horn = (horn + tone(82.4, 4.2, (1, .7, .8, .5, .3, .2)) * .8) * curve([(0, 0), (.25, 1), (2.9, 1), (3.6, 0), (4.2, 0)], len(horn))
    fx('horn', 8, [(horn, 0, -6)], -20, BIGDARK, .9, 3)
    fx('creak', 3.2, [(speed(one('creak1.ogg'), .45), 0, -3), (speed(one('creak2.ogg'), .35), .7, -7, .3)], -23)
    fx('door', 2.6, [(one('door_02.ogg'), 0, -3), (one('metal_slam_01.ogg'), .32, -5), (one('metalLatch.ogg'), .62, -8)], -18, TIN, .3)
    fx('wet', 2.6, [(goo(1.3, 34), 0, 0), (goo(.8, 20, 90, 400), .5, -2)], -23, SMALL, .3)
    fx('click', 1.4, [(one('metal_button_press1.wav'), 0, -2), (one('metal_button_press2.wav'), .28, -7), (filt(white(1), 1500, 6000) * curve([(0, 0), (.3, 0), (.35, .05), (1, .02)], SR), 0, -8)], -24, SMALL, .15)
    st = filt(white(2.2), 700, 5200) * (np.abs(filt(white(2.2), 1, 9)) * 30); fx('static', 2.6, [(st, 0, -4), (tone(np.linspace(2100, 600, int(1.4 * SR)), 1.4) * .06, .2, 0)], -25, SMALL, .1)
    boom = tone(np.linspace(88, 28, int(1.6 * SR)), 1.6, (1, .4)) * np.exp(-T(1.6) * 2.6)[:, None]
    fx('burst', 6, [(boom, 0, 2), (smash(9), 0, 0), (smash(20), .06, -2, -.4), (smash(6), .16, -3, .4), (crack(3), .02, -2), (crack(7), .22, -4, .5), (one('metal_slam_01.ogg'), .3, -4), (throat(3.2, 62, .55), .35, 5), (one('bfh1_metal_falling_01.ogg'), 1.1, -10, .5), (goo(1.4, 30), 1.2, -4), (one('metal_falling_01.ogg'), 2.0, -14, -.5)], -11, HALLWAY, .4, 2)
    fl = Track(1.8); [fl.put(filt(white(.05), 900, 7000) * np.exp(-T(.05) * 90)[:, None], x, g) for x, g in ((0, 0), (.09, -4), (.3, -2), (.36, -8), (.8, 0), (.84, -6))]; fl.put(tone(100, 1.6, (1, .6, .8, .4, .5)) * curve([(0, 1), (.1, .1), (.3, .8), (.4, .1), (.8, .9), (1.6, 0)], int(1.6 * SR)), 0, -8); fx('flicker', 2.2, [(fl.x, 0, 0)], -25, HALLWAY, .2)
    fx('chain', 3, [(shop('clink3'), k * .23, -4 - k, rng.uniform(-.4, .4)) for k in range(6)] + [(speed(one('creak2.ogg'), .6), .3, -8)], -25, TIN, .5)
    fx('growl', 5, [(throat(3.6, 40, .7), 0, 0), (throat(2.6, 71, .8, 1.6), .5, -7, .5), (goo(1.2, 14), 2.0, -14)], -20, HALLWAY, .5, 1.6)
    fx('crunch', 3.4, [(crack(2), 0, -1), (snowstep(2), .04, -2), (crack(9), .2, -2, .3), (goo(.9, 26, 90, 500), .22, -2), (crack(5), .55, -4, -.3), (boom, .5, -8)], -17, HALLWAY, .35)
    fx('tin', 5, [(one('metalPot1.ogg'), at, g, p) for at, g, p in ((0, 0, -.1), (.35, -2, 0), (.62, -4, .1), (.84, -6, .15), (1.02, -8, .2), (1.18, -10, .2), (1.31, -13, .25), (1.42, -16, .25))], -20, TIN, .8, 2.4)
    pd = tone(np.geomspace(100, 14, int(2.4 * SR)), 2.4, (1, .6, .5, .4, .3)) * curve([(0, 1), (2.4, 0)], int(2.4 * SR)); fx('powerdown', 4, [(one('metal_slam_01.ogg'), 0, -4), (pd, .05, -3), (one('metalClick.ogg'), .9, -6, .5), (one('metalClick.ogg'), 1.5, -9, -.5)], -19, HALLWAY, .5, 1.6)
    hs = filt(white(3), 1400, 11000) * curve([(0, 0), (.15, 1), (1.2, .5), (3, 0)], 3 * SR); fx('steam', 3.6, [(hs, 0, -4), (goo(2.2, 60, 120, 420), .2, -10)], -23, SMALL, .2)
    ic = Track(3.6); [ic.put(tone(np.geomspace(3400 * k, 500 * k, int(.5 * SR)), .5) * np.exp(-T(.5) * 9)[:, None], at, g, p) for at, k, g, p in ((0, 1, -4, 0), (.35, 1.3, -9, .5), (.9, .8, -6, -.5), (1.7, 1.1, -12, .3))]; fx('ice', 4, [(ic.x, 0, 0), (crack(4), 0, -9), (crack(6), .9, -13)], -22, TIN, .6, 1.8)

def score():
    V, C = 'VSCO-2-CE/', 'VCSL/'; ST = C + 'Idiophones/Struck Idiophones/'
    glass, cello, trem, bass, violin = Inst(ST + 'Vibraphone/Bowed'), Inst(V + 'Strings/Cello Section/susvib', 'v1'), Inst(V + 'Strings/Cello Section/trem', 'v1'), Inst(V + 'Strings/Solo Contrabass/SusVib', 'v1'), Inst(V + 'Strings/Violin Section/susVib', 'v1')
    bow = lambda: peak(trim(load('inst/VCSL/Idiophones/Struck Idiophones/Brake Drum/BrakeDrum1_Bowed_rr2_Mid.wav')), -6)
    bar, n = 4.0, 12; L = n * bar; tr = {k: Track(L + 8) for k in ('low', 'glass', 'strings', 'pulse', 'tune')}
    roots = [26, 26, 27, 26, 26, 25, 26, 26, 29, 27, 26, 26]; far = [62, 65, 63, 69, 61, 68, 62, 65, 64, 63, 69, 61]
    for b, r in enumerate(roots):
        t = b * bar; tr['low'].put(filt(bass.play(r, bar * 1.1, .8, 1.2), 30, 700), t, -3); tr['low'].put(filt(cello.play(r + 12, bar * 1.1, 1.2, 1.2), 60, 900), t, -13, .3)
        tr['glass'].put(glass.play(far[b], bar * 1.2, .9, 2), t + .5, -6, (-.5, .5)[b % 2]); b % 3 == 1 and tr['glass'].put(glass.play(far[b] + 1, bar, 1.2, 2), t + 1.5, -9, .6)
        tr['strings'].put(filt(trem.play(r + 12, bar * 1.05, .8, .8), 80, 2400), t, -7, -.3); tr['strings'].put(filt(trem.play(r + (18 if b % 2 else 13), bar * 1.05, 1.4, .8), 80, 2600), t, -10, .4); b % 4 == 3 and tr['strings'].put(speed(bow(), .5), t, -17, .2)
        for k in range(4): x = tone(np.linspace(64, 36, int(.22 * SR)), .22) * np.hanning(int(.22 * SR))[:, None]; tr['pulse'].put(x, t + k, -2); tr['pulse'].put(x, t + k + .27, -7); k % 2 or tr['pulse'].put(filt(shop('metal clatter')[:int(.3 * SR)], 900), t + k, -26, .4)
    for b, notes in ((1, ((62, 1), (65, 1), (64, 2), (61, 4))), (6, ((62, 1), (65, 1), (69, 2), (68, 4)))):
        t = b * bar
        for m, d in notes: tr['tune'].put(cello.play(m, d * 1.0, .25, 1), t, -5); tr['tune'].put(violin.play(m + 12, d * 1.0, .4, 1), t, -15, .4); t += d
    for k, l in (('low', -24), ('glass', -28), ('strings', -25), ('pulse', -25), ('tune', -24)): save('score_' + k, wet(tr[k].x, BIGDARK, .3, False), l, False, 112, kind='score')
    def sting(name, secs, notes, loud):
        t = Track(secs)
        for x, at, g, *p in notes: t.put(x, at, g, p[0] if p else None)
        save(name, fade(wet(t.x, BIGDARK, .4, False), .001, .9), loud, True, 128, False, 'sting')
    beat = tone(np.linspace(80, 30, int(.9 * SR)), .9) * np.exp(-T(.9) * 5)[:, None]; tk = lambda: filt(one('metalClick.ogg'), 300)
    sting('choose', 4, [(beat, 0, 0), (glass.play(62, 2.2, .1, 1.4), 0, -9, -.3), (glass.play(63, 2.0, .5, 1.4), .3, -13, .4)], -20); sting('look', 2.6, [(tk(), 0, -4), (glass.play(69, 1.6, .1, .9), .05, -12)], -26)
    for i, m in enumerate((62, 64, 65, 68)): sting(f'vote{i + 1}', 1.6, [(tk(), 0, -5), (glass.play(m, .5, .02, .8), 0, -10)], -27)
    sting('punch', 2.6, [(beat, 0, 0), (one('metal_slam_01.ogg'), 0, -10)], -20); sting('action', 4, [(beat, 0, 0), (beat, .35, -4), (trem.play(38, 2.6, .02, 1), 0, -5), (trem.play(39, 2.6, .02, 1), 0, -7), (violin.play(80, 2.2, .3, 1), .2, -16)], -16)
    sting('ok', 4.4, [(cello.play(50, 2.4, .4, 1.4), 0, -6), (cello.play(57, 2.2, .7, 1.4), .3, -9), (glass.play(62, 2, .8, 1.4), .8, -13)], -22); sting('fail', 5, [(beat, 0, 0), (cello.play(39, 2.8, .05, 1.4), 0, -4), (cello.play(38, 2.8, .05, 1.4), .1, -4), (speed(bow(), .45), .2, -9)], -17)
    sting('title', 9, [(beat, 0, 1), (bass.play(26, 6, .3, 2), 0, -3), (glass.play(62, 3, .8, 2), .9, -9, -.4), (cello.play(62, 1, .25, .8), 2.4, -7), (cello.play(65, 1, .2, .8), 3.4, -7), (cello.play(64, 1.6, .2, .9), 4.4, -7), (cello.play(61, 2.2, .3, 1.8), 6, -7), (beat, 6, -2)], -19)
    sting('death', 9, [(beat, 0, 2), (throat(3, 44, .5), .1, -4), (trem.play(26 + 12, 5, .02, 2.4), 0, -5), (trem.play(27 + 12, 5, .02, 2.4), 0, -6), (glass.play(61, 5, 2, 2), 1.5, -9)], -17); sting('live', 9, [(cello.play(50, 6, 1.2, 2), 0, -6), (cello.play(57, 5, 1.6, 2), .8, -8), (violin.play(66, 5, 2, 2), 1.6, -13, .3), (violin.play(74, 4, 2, 2), 2.6, -16, -.3)], -20)
    return L

PATH = os.path.join(OUT, 'audio.json'); old = json.load(open(PATH)) if os.path.exists(PATH) else {'loops': {}, 'files': {}}
if 'voices' not in sys.argv:
    beds(); calls(); effects(); old['loops'] = {'cold': score()}
    for n, ir in (('out', OUTDOOR), ('hall', HALLWAY), ('tin', TIN), ('small', SMALL), ('dark', BIGDARK)): save('room_' + n, ir, -20, True, 128, kind='room')
gain = {}
vd = os.path.join(OUT, '..', 'voice')
for f in sorted(os.listdir(vd)) if os.path.isdir(vd) else []:
    if f.endswith('.mp3'): gain[f[:-4]] = round(float(-20 - lufs(load(os.path.abspath(os.path.join(vd, f))))), 1)
json.dump({'loops': old['loops'], 'files': {**old['files'], **made}, 'voices': gain}, open(PATH, 'w'), indent=1)
