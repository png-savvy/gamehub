"""The train, the doors and the weather of the Vesper, cut from recordings into public/sound/. Music and the stranger effects are played live by sound.js.
Needs ffmpeg, numpy, scipy and the recordings listed in SOURCES.md. python3 tools/audio/build.py"""
import os, sys; import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../72-hours/tools/audio'))
import kit; from kit import SR, Track, fade, filt, load, peak, save, speed, trim
kit.OUT = os.path.join(HERE, '../../public/sound'); LAP = 0.5 # seconds of overlap outside the loop; sound.js loops between LAP and the end less LAP
KENNEY, SFX, HITS = 'oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/', 'oga/100-cc0-sfx/100-CC0-SFX_0/', 'oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/'
one = lambda p: peak(trim(load(p), -22), -3)

def ring(x, seam=2.0):
    """Folds the end over the beginning, so that it goes round without a seam, and leaves LAP on both sides for the MP3's own padding."""
    n = int(seam * SR); w = np.sin(np.linspace(0, np.pi / 2, n))[:, None]; y = x[:-n].copy(); y[:n] = y[:n] * w + x[-n:] * w[::-1]; k = int(LAP * SR); return np.vstack([y[-k:], y, y[:k]])

def even(x, secs=4):
    """Rides the level of a long recording, so that nothing in the loop gives itself away by coming round again louder."""
    n = int(secs * SR); p = np.pad((x ** 2).mean(1), n // 2, 'reflect'); c = np.cumsum(np.concatenate([[0], p])); g = np.sqrt((c[n:] - c[:-n])[:len(x)] / n); return x / (g[:, None] + 1e-6) * g.mean()

def beds():
    ride = lambda a, b: even(speed(load('com/Complete_train_ride_4_minutes.ogg', a, b), 0.92)); steam = lambda a, b: load('com/The_Jacobite_steam_train_2026_09_06.ogg', a, b); wind = load('oga/wind1/wind1.wav', 2, 44)
    bed = lambda n, x, d: save(n, ring(x), d, False, 112, kind='bed')
    bed('train_in', filt(ride(34, 74), 38, 2200), -24)                       # in the compartment: the joints in the rail, through the floor
    out = ride(112, 152); w = filt(wind, 200, 3000)[:len(out)]; bed('train', filt(out, 38, 6000)[:len(w)] + w * 3, -21)     # in the corridor, where the windows leak
    bed('rolling', even(filt(speed(steam(2, 23), 0.9), 40, 9000), 6), -20)     # beside the engine
    bed('station', filt(wind, 120, 4000), -27)

def effects():
    blast = lambda b, out: fade(load('com/Parovoz_sound.ogg', 0.08, b), 0.03, out)
    t = Track(4.2); t.put(blast(0.62, 0.16)); t.put(blast(3.4, 0.9), 0.78); save('whistle', filt(t.x, 180), -16)
    t = Track(1.2); t.put(speed(one(KENNEY + 'dropLeather.ogg'), 0.8)); t.put(filt(one(SFX + 'slam_02.ogg'), None, 900), 0.01, 1); t.put(filt(one(HITS + 'metal_sheet_05.ogg'), 700), 0.03, -14); save('thud', t.x, -15)
    for i, f in enumerate((SFX + 'paper_01.ogg', SFX + 'paper_04.ogg', KENNEY + 'bookFlip2.ogg')): save(f'paper{i + 1}', one(f), -23)
    t = Track(1.6); t.put(one(KENNEY + 'metalLatch.ogg'), 0, -9); t.put(speed(one(KENNEY + 'doorClose_1.ogg'), 0.85), 0.1); save('door', t.x, -17)
    t = Track(1.0); [t.put(filt(speed(one(HITS + 'wood_misc_06.ogg'), r), 140), at, g) for at, r, g in ((0, 1.12, 0), (0.2, 1.16, -1.5), (0.4, 1.1, 0.5))]; save('knock', t.x, -17)
    t = Track(3.6); t.put(fade(load('oga/muffled-distant-explosion/NenadSimic%20-%20Muffled%20Distant%20Explosion.wav', 0, 3.5), 0.004, 1.2)); t.put(filt(speed(one(SFX + 'slam_02.ogg'), 0.6), None, 600), 0, 2); save('boom', t.x, -8)

beds(); effects()
