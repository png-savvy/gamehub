"""Places and effects, cut from field recordings. A bed is a long texture; the game scatters single calls over it, so no place repeats itself."""
from kit import *
import glob

def find(name):
    """One file by name, anywhere in the effect packs."""
    hits = [p for p in glob.glob(os.path.join(SRC, 'oga', '**', '*'), recursive=True) if os.path.basename(p) == name and '__MACOSX' not in p]
    assert hits, name
    return os.path.relpath(sorted(hits)[0], SRC)
ENGINE, TRAIN = 'com/WWS_VolkswagenBeetle8211engine.ogg', 'com/Complete_train_ride_4_minutes.ogg'
CROWD, BIGCROWD = 'com/211146_unfa_another-crowd.flac', 'com/360703_eguobyte_large-crowd-medium-distance-stereo.wav'
DINER, MALL, COPTER = 'com/Restaurant_ambience.ogg', 'com/Shopping_mall_less_crowded.ogg', 'com/Helicopter_over_quiet_neighbourhood.ogg'
SIREN, HORN, CLAP, CITY, PHONE, CLOCK = 'com/American_police_siren_i.ogg', 'com/Car_Horn.wav', 'com/Slow_starting_applause.ogg', 'com/Garden_at_Pioneer_Works.wav', 'com/Telephone.ogg', 'com/LA2_kitchen_clock.ogg'
WOOD, HALL, SMALL, OPEN, STEEL = room(0.45, 3400, 0.006, 11), room(1.7, 3800, 0.02, 12), room(0.18, 5000, 0.002, 13), room(0.7, 1400, 0.06, 14, 0.05), room(1.1, 6000, 0.008, 15)
one = lambda name, **k: peak(trim(load(find(name))), -3)
smash = lambda i: one(f'impactwood{i:02d}.mp3.flac')
crack = lambda i: one(f'crack{i:02d}.mp3.flac')
shop = lambda n: one(f'workshop - {n}.wav')
snow = lambda i: peak(trim(filt(load(find(f'Corsica_S-Walking_on_snow_covered_gravel_0{i}.flac')), 120)), -3)
SECS = 44
even = lambda x, c=-14: limit(peak(x, 0), c)  # nothing in a bed may jump out of it


def beds():
    bed = lambda name, x, loud, rate=112: save('bed_' + name, loop(x, SECS), loud, False, rate, kind='bed')
    bed('fire', stretch(filt(load(find('fire.wav')), 90, 9000), SECS, 4), -30)
    w = load(find('wind1.wav'), 2, 2 + SECS); v = load(find('wind4.wav'), 5, 5 + SECS); n = min(len(w), len(v))
    bed('wind', filt(w[:n], 60, 1500) + 0.4 * filt(v[:n], 80, 900), -31, 96)
    bed('gale', filt(v[:n], 60, 2600) + 0.7 * filt(w[:n], 200, 3000), -28, 96)
    bed('city', even(stretch(filt(load(CITY, 1, 68), 70, 4200), SECS, 14)), -30)
    bed('mall', even(stretch(filt(load(MALL, 1, 29), 120, 6500), SECS, 12)), -30)
    bed('diner', even(stretch(filt(load(DINER, 2, 74), 120, 6500), SECS, 14), -16), -30)
    bed('crowd', even(stretch(filt(load(CROWD, 1, 53), 120, 6500), SECS, 12)), -29)
    idle = load(ENGINE, 45, 53)
    bed('engine', filt(stretch(speed(idle, 0.8), SECS, 5), 38, 750), -30, 96)
    bed('rotor', filt(stretch(speed(load(COPTER, 6, 16), 0.9), SECS, 6), 45, 1300), -29, 96)
    air = filt(np.repeat(rng.standard_normal((SECS * SR, 1)), 2, 1), 90, 420, 1); bed('hum', bell(air, 120, 9, 3), -36, 64)  # a building at night: the air it breathes
    bed('clock', filt(stretch(load(CLOCK, 0.2, 19.5), SECS, 16), 200, 7000), -36, 80)
    belt = Track(SECS); g = filt(stretch(speed(idle, 1.35), SECS, 5), 60, 1800); belt.put(g, 0, -6)
    for k in range(int(SECS / 0.7)): belt.put(filt(one('metal_interaction2.wav'), 200, 5000), 0.7 * k, -16, 0.3 * (-1) ** k)
    bed('belt', belt.x, -30)
    bed('lap', filt(stretch(load(find('VistulaShort_0.mp3'), 0.5, 20), SECS, 8), 80, 4000), -31)


def calls():
    def put(name, x, loud, amt=0.4, ir=WOOD): save(name, fade(wet(x, ir, amt), 0.01, 0.25), loud, True, 96, True, 'call')
    for i, (f, r) in enumerate((('creak1.ogg', 0.8), ('creak2.ogg', 0.7), ('creak3.ogg', 0.75)), 1): put(f'creak{i}', speed(one(f), r), -29)
    for i in range(1, 5):
        t = Track(1.6)
        for k in range(1 + i % 3): t.put(filt(smash((3, 8, 13)[(i + k) % 3]), 200, 5000), 0.27 * k, -3 - 2 * k)
        put(f'hammer{i}', t.x, -28, 0.4)
    h = peak(load(HORN, 0.0, 1.4), -3)
    for i, r in enumerate((1.0, 0.86, 1.12), 1): put(f'horn{i}', filt(fade(speed(h, r)[:int((0.35 + 0.2 * i) * SR)], 0.01, 0.1), 200, 1500), -33, 1.4, HALL)
    bells = load('com/Sleigh_bells.wav')
    for i, a in enumerate((0.3, 3.2, 6.0), 1): put(f'sleigh{i}', filt(fade(bells[int(a * SR):int((a + 1.8) * SR)], 0.1, 0.6), 1200, 9000), -34, 0.8, HALL)
    s = peak(load(SIREN, 3, 9), -3); put('siren_far1', filt(fade(s, 1.5, 2.5), 300, 1300), -36, 1.6, HALL)
    p = peak(trim(load(PHONE, 0, 2.6)), -3)
    for i, a in enumerate((0, 0.4), 1): put(f'phone{i}', filt(fade(p[int(a * SR):int((a + 1.5) * SR)], 0.01, 0.2), 400, 2600), -35, 0.9, HALL)
    for i in range(1, 4): put(f'cup{i}', filt(shop(('clink', 'clink3', 'clink')[i - 1]), 900, 7000), -31, 0.5)


def effects():
    def fx(name, secs, parts, loud, ir=WOOD, amt=0.15, mono=False, tail=0.4):
        t = Track(secs)
        for x, at, g, *p in parts: t.put(x, at, g, p[0] if p else None)
        save(name, fade(wet(t.x, ir, amt, False), 0.001, tail), loud, True, 128, mono)
    from score import jingle, shook, chime, bigdrum, harp, glock
    foot = lambda k: one(f'footstep{k % 10:02d}.ogg')
    clang = lambda i: one(f'metal{i}.aif')
    fx('paper', 1.5, [(one('paper_04.ogg'), 0, 0), (one('bookFlip1.ogg'), 0.3, -4), (one('paper_01.ogg'), 0.75, -5)], -25)
    fx('scrape', 2.2, [(one('cloth1.ogg'), 0.2 * k, -3 - k % 2 * 3, 0.2 * (-1) ** k) for k in range(8)] + [(one('paper_01.ogg'), 0.1, -9), (one('paper_04.ogg'), 0.9, -9)], -26)
    fx('splash', 1.6, [(filt(one('splash2_0.wav'), 200), 0, 0), (smash(5), 0.02, -9), (shop('clink3'), 0.05, -12), (one('paper_01.ogg'), 0.5, -12)], -22)
    fx('steps', 2.6, [(foot(k), 0.42 * k, -12 + 2.2 * k, 0.7 - 0.13 * k) for k in range(6)], -26, WOOD, 0.3)
    fx('creak', 2.0, [(speed(one('creak2.ogg'), 0.7), 0, -3, -0.2), (speed(one('creak1.ogg'), 0.8), 0.9, -7, 0.2)], -25)
    fx('door', 2.2, [(one('doorOpen_1.ogg'), 0, 0), (one('metalLatch.ogg'), 0, -8), (speed(one('creak3.ogg'), 0.85), 0.3, -10), (one('doorClose_2.ogg'), 1.35, -3)], -21, WOOD, 0.35)
    fx('snort', 1.4, [(filt(speed(one('breath.ogg'), 1.1), 150, 5000), 0, -2), (filt(speed(one('nose.ogg'), 0.8), 100, 5000), 0.3, 0), (jingle(), 0.35, -16)], -24, OPEN)
    fx('wind', 3.4, [(filt(load(find('wind4.wav'), 8, 11.4), 60, 3500) * curve([(0, 0.1), (1.2, 1), (3.4, 0)], int(3.4 * SR)), 0, 0)], -23, OPEN, 0.2, tail=1)
    fx('land', 2.8, [(filt(smash(24), 35, 2200), 0, -2), (snow(3), 0.02, -3), (snow(5), 0.2, -5, 0.3), (jingle(), 0.0, -5), (jingle(), 0.12, -8), (jingle(), 0.3, -11), (snow(7), 0.55, -8, -0.3)], -18, OPEN, 0.3)
    fx('crash', 4.2, [(smash(9), 0, -1), (smash(20), 0.05, -4, -0.3), (snow(2), 0.05, -4), (one('metal_falling_01.ogg'), 0.4, -10, 0.5), (smash(6), 0.55, -7, 0.3), (jingle(), 0.1, -7), (jingle(), 0.6, -10), (crack(3), 0.9, -8, -0.4), (one('bfh1_metal_falling_01.ogg'), 1.5, -14, 0.4), (snow(6), 1.3, -9)], -14, OPEN, 0.35, tail=1.4)
    fx('clink', 1.3, [(shop('clink'), 0, -3), (filt(shop('clink3'), 800, 7000), 0.32, -9, 0.2)], -27)
    fx('clock', 3.2, [(chime.play(67), 0, -3), (chime.play(64), 0.75, -4), (peak(load(CLOCK, 1, 4), -3), 0, -14)], -26, WOOD, 0.5, tail=1)
    fx('crowd', 3.6, [(fade(peak(load(BIGCROWD, 12, 15.6), -3), 0.3, 1.2), 0, 0)], -24, OPEN, 0.2, tail=1)
    fx('cheer', 4, [(fade(peak(load(CLAP, 24, 28), -3), 0.25, 1.4), 0, -3), (fade(peak(load(BIGCROWD, 24, 28), -3), 0.2, 1.4), 0, -3)], -21, HALL, 0.2, tail=1.3)
    whistle = peak(trim(load('com/WWS_SteamWhistle.ogg')), -3); fx('horn', 4.2, [(filt(fade(speed(whistle, 0.24)[:int(2.4 * SR)], 0.15, 0.8), 40, 900), 0, 0)], -23, HALL, 0.8, tail=1.5)
    fx('bells', 2.8, [(fade(peak(load('com/Sleigh_bells.wav', 0.5, 3.3), -3), 0.05, 1), 0, 0)], -25, OPEN, 0.3, tail=1)
    squeal = peak(filt(speed(load(find('workshop - dragging metal.wav'), 4, 5.6), 1.7), 900, 5000), -3)
    fx('brake', 2.2, [(fade(squeal, 0.05, 0.3), 0, -4), (one('door_close_03.ogg'), 0.85, -4), (one('metal_slam_01.ogg'), 0.87, -10), (shop('clink'), 1.0, -13)], -20, OPEN, 0.2)
    fx('grab', 1.2, [(one('cloth1.ogg'), 0, -2), (one('door_close_03.ogg'), 0.12, -6), (one('clothBelt.ogg'), 0.12, -6)], -21)
    idle, rev, kick = load(ENGINE, 45, 53), load(ENGINE, 35.2, 38.6), load(ENGINE, 0.2, 2.6)
    fx('engine', 4.2, [(peak(kick, -3), 0, -2), (fade(peak(rev[:int(2.2 * SR)], -3), 0.1, 0.8), 1.4, -3)], -21, OPEN, 0.2, tail=1.4)
    def passing(x, secs, r=1.0):
        x = peak(filt(speed(x, r), 40, 2500)[:int(secs * SR)], -3); m = curve([(0, 0.1), (secs * 0.45, 1), (secs, 0.03)], len(x)); a = (np.linspace(-0.9, 0.9, len(x)) + 1) * np.pi / 4; y = (x * m).mean(1)
        return np.stack([y * np.cos(a), y * np.sin(a)], 1) * 1.4
    fx('car', 3.4, [(passing(idle, 3.4, 1.3), 0, 0), (snow(4), 1.2, -14)], -23, OPEN, 0.2, tail=1)
    fx('truck', 4.4, [(passing(idle, 4.4, 0.62), 0, 0), (one('metal_slam_01.ogg'), 3.3, -12)], -21, OPEN, 0.2, tail=1)
    fx('thud', 1.2, [(filt(smash(24), 35, 1800), 0, 0), (one('bookPlace1.ogg'), 0.02, -5)], -20)
    fx('sob', 1.8, [(filt(one('breath.ogg'), 250, 4000), 0, -2), (filt(speed(one('nose.ogg'), 1.25), 300, 5000), 0.75, -7)], -30)
    fx('switch', 0.9, [(one('switch_01.ogg'), 0, 0), (one('metalClick.ogg'), 0.02, -5)], -23)
    fx('copter', 4, [(fade(peak(load(COPTER, 7, 11), -3), 0.8, 1.4), 0, 0)], -22, OPEN, 0.1, tail=1.4)
    door = peak(trim(load(find('elevator_door.wav'))), -3)
    fx('vault', 3.4, [(filt(speed(one('metal_slam_01.ogg'), 0.55), 30, 2600), 0.5, 0), (filt(speed(clang(8), 0.6), 40, 2500), 0.5, -4), (filt(speed(door, 0.8), 60, 3000), 0, -9), (one('metalLatch.ogg'), 0.95, -8, 0.3), (one('metalLatch.ogg'), 1.2, -9, -0.3)], -17, STEEL, 0.5, tail=1.4)
    fx('keys', 1.6, [(one('key_open_01.ogg'), 0, -2), (shop('clink3'), 0.1, -9), (one('key_open_02.ogg'), 0.6, -4)], -25)
    fx('train', 5, [(fade(peak(filt(speed(load(TRAIN, 60, 67), 1.35), 250, 6000), -3)[:int(5 * SR)], 0.4, 1.6), 0, 0)], -28, SMALL, 0.2, tail=1.6)
    fx('bikebell', 1.4, [(glock.play(96), 0, -4), (glock.play(96), 0.09, -7), (glock.play(96), 0.4, -4), (glock.play(96), 0.49, -7)], -25)
    fx('siren', 4.2, [(filt(fade(peak(load(SIREN, 2, 6.2), -3), 0.3, 1.6), 200, 3500), 0, 0)], -25, OPEN, 0.5, tail=1.6)
    fx('glass', 2, [(one('bfh1_glass_breaking_01.ogg'), 0, 0), (one('bfh1_glass_breaking_06.ogg'), 0.12, -6, 0.3)], -18, OPEN, 0.3)
    fx('soot', 2, [(snow(2), 0, -4), (one('bfh1_rock_falling_01.ogg'), 0.05, -6), (smash(5), 0.35, -6), (one('cloth3.ogg'), 0.5, -5), (one('cough_01.ogg'), 1.1, -8)], -22, WOOD, 0.3)
    fx('fire', 3, [(fade(peak(load(find('fire.wav'), 0, 3), -3), 0.3, 1), 0, 0), (one('paper_04.ogg'), 0, -8)], -24, tail=1)
    fx('doorbell', 2.6, [(chime.play(76), 0, -2), (chime.play(72), 0.62, -2), (one('metal_button_press2.wav'), 0, -16)], -22, WOOD, 0.5, tail=1)
    fx('punch2', 1.6, [(one('impactcrunch01.mp3.flac'), 0, -8), (filt(smash(14), 60, 2000), 0, 0), (one('cloth1.ogg'), 0, -4), (bigdrum(), 0, -10), (filt(smash(24), 40, 1200), 0.75, -7), (jingle(), 0.78, -14)], -17, WOOD, 0.3)
    # a real loudspeaker is all middle
    n = int(0.3 * SR); hiss = filt(np.repeat(rng.standard_normal((n, 1)), 2, 1), 600, 3600); sq = one('switch_01.ogg')
    fx('radio', 0.6, [(filt(sq, 500, 4000), 0, -4), (fade(hiss[:int(0.16 * SR)], 0.004, 0.05), 0.04, -22)], -26, SMALL, 0.1, True, 0.1)
    fx('radio_off', 0.6, [(fade(hiss[:int(0.13 * SR)], 0.003, 0.06), 0, -18), (filt(sq, 500, 4000), 0.1, -10)], -28, SMALL, 0.1, True, 0.1)
    n = 20 * SR; hiss = filt(np.repeat(rng.standard_normal((n, 1)), 2, 1), 700, 3400); save('bed_radio', fade(hiss, 0.5, 0.5), -36, False, 64, True, 'bed')


def rooms():
    for n, ir in (('wood', WOOD), ('hall', HALL), ('small', SMALL), ('open', OPEN), ('steel', STEEL)): save('room_' + n, ir, -20, True, 128, kind='room')


def build(): beds(); calls(); effects(); rooms()
