"""Places and effects, cut from field recordings. Beds are long textures; the game scatters the single calls over them,
so a forest never repeats itself. Effects are built in layers, each landing at a stated moment."""
from kit import *
import glob

def find(name):
    """One file by name, anywhere in the effect packs."""
    hits = [p for p in glob.glob(os.path.join(SRC, 'oga', '**', '*'), recursive=True) if os.path.basename(p) == name and '__MACOSX' not in p]
    assert hits, name
    return os.path.relpath(sorted(hits)[0], SRC)
TOUCAN = 'com/404114_felix_blume_toucans_singing_in_the_amazonian_rainforest_brazil.ogg'
HOWL, THUNDER = 'com/BioAcoustica_2_howler_cuevas_short.flac', 'com/Rhumphries_rbh_thunder_storm.ogg'
FROGS, PIGFROG = 'com/Night_Chorus_of_Frogs_and_Toads_in_Niger_Delta.ogg', 'com/Pig_Frogs_10_seconds_220608_2764.wav'
RAIN, ENGINE = 'com/Light_Rain_Distant_Thunder_July_5th_2016.wav', 'com/WWS_VolkswagenBeetle8211engine.ogg'
FOREST, SHED, CABIN, OPEN = room(1.5, 1800, 0.03, 11, 0.25), room(1.9, 2600, 0.015, 12), room(0.22, 5000, 0.002, 13), room(0.7, 1400, 0.06, 14, 0.05)
one = lambda name, **k: peak(trim(load(find(name))), -3)
crack = lambda i: one(f'crack{i:02d}.mp3.flac')
smash = lambda i: one(f'impactwood{i:02d}.mp3.flac')
rustle = lambda i: one(f'rustle{i:02d}.flac')
shop = lambda n: one(f'workshop - {n}.wav')
dragged = lambda a, b: peak(load(find('workshop - dragging metal.wav'), a, b), -3)
gravel = lambda i: peak(trim(filt(load(find(f'Corsica_S-Walking_on_snow_covered_gravel_0{i}.flac')), 120)), -3)
thunder = lambda a, b: peak(fade(load(THUNDER, a, b), 0.05, 2), -2)
bowed = lambda: peak(trim(load('inst/VCSL/Idiophones/Struck Idiophones/Brake Drum/BrakeDrum1_Bowed_rr2_Mid.wav')), -3)
SECS = 44


def prop(rough=False):
    """The Gull. A Volkswagen's flat-four (small planes really fly on them) held at idle, run up to propeller speed:
    three copies slightly apart, so they beat against each other like blades and cylinders do."""
    idle = load(ENGINE, 45, 53); t = Track(SECS)
    for r, g, p in ((2.86, -2, -0.35), (2.9, -2, 0.35), (1.43, -5, 0), (5.72, -15, 0)):
        t.put(stretch(speed(idle, r), SECS, 1.6 if r < 5 else 0.9), 0, g, p)
    x = filt(t.x, 45, 2600); x = bell(bell(x, 95, 5, 1.2), 420, -3)
    if rough:  # missing beats, surging, labouring
        n = len(x); g = np.ones(n)
        for at in np.cumsum(rng.exponential(1.3, 60)):
            i = int(at * SR); w = int(rng.uniform(0.05, 0.16) * SR)
            if i + w < n: g[i:i + w] *= 1 - 0.8 * np.hanning(w)
        x = x * g[:, None] * curve([(k, rng.uniform(0.7, 1.15)) for k in range(0, SECS + 2, 2)], n)
    return x


def wind(hard):
    a, b = load(find('wind1.wav'), 2, 2 + SECS), load(find('wind4.wav'), 5, 5 + SECS)
    x = np.stack([a.mean(1), b.mean(1)], 1); x = filt(x, 70 if hard else 160, 3500 if hard else 1400)
    if hard: x += filt(speed(np.vstack([x, x]), 0.45)[:len(x)], 50, 500) * 1.6  # the weight behind the gusts
    gust = [(0, 0.6)]
    while gust[-1][0] < SECS: gust.append((gust[-1][0] + rng.uniform(1.2, 3.2), rng.uniform(0.35, 1.5 if hard else 1.0)))
    return x * curve(gust, len(x))


def leaves(density):
    t = Track(SECS)
    for at in np.cumsum(rng.exponential(1 / density, int(SECS * density * 1.2))):
        if at < SECS - 2: t.put(filt(speed(rustle(rng.integers(1, 21)), rng.uniform(0.55, 0.95)), 700, 7000), at, rng.uniform(-26, -10), rng.uniform(-0.9, 0.9))
    return wet(t.x, FOREST, 0.3, False)


def beds():
    amz = load(TOUCAN, 0, 434)
    # The Amazon without its birds: insects ring above the toucans, the forest hums below them.
    ring = filt(amz[int(60 * SR):int((60 + SECS) * SR)], 5800, 7200, 3); hum = filt(amz[int(200 * SR):int((200 + SECS) * SR)], 60, 420, 4)  # soften the top: it plays for minutes
    save('bed_insects', loop(ring + hum * 2.2, SECS), -32, False, 128, kind='bed')
    night = Track(SECS)
    cr = load(find('crickets_1.mp3'), 0.5, 10.5); night.put(stretch(filt(cr, 2200, 9000), SECS, 5), 0, -6, -0.35); night.put(stretch(filt(speed(cr, 0.86), 1900, 8000), SECS, 5), 0, -10, 0.5)
    night.put(filt(amz[int(320 * SR):int((320 + SECS) * SR)], 6000, 9000, 6), 0, 2)
    save('bed_night', loop(filt(night.x, None, 6000, 1), SECS), -32, False, 128, kind='bed')
    fr = load(FROGS, 0.6, 25); f = np.stack([stretch(fr, SECS, 8)[:, 0], stretch(fr, SECS, 8)[:, 1]], 1)
    save('bed_frogs', loop(wet(filt(f, 500, 3000), FOREST, 0.5, False), SECS), -31, False, 96, kind='bed')
    for n, h in (('soft', False), ('hard', True)): save('bed_wind_' + n, loop(wind(h), SECS), -30, False, 96, kind='bed')
    save('bed_leaves', loop(leaves(2.2), SECS), -31, False, 112, kind='bed')
    out = stretch(load(RAIN, 40, 108), SECS, 9); save('bed_rain', loop(limit(peak(filt(out, 250, 11000), 0), -16), SECS), -29, False, 128, kind='bed')
    tin = load(find('2.mp3'), 0.5, 25.5); tin = stretch(tin, SECS, 6)
    for fq, g in ((310, 5), (740, 6), (1630, 4)): tin = bell(tin, fq, g, 3)  # the hangar's iron roof rings
    save('bed_roof', loop(wet(filt(tin, 150, 8000), SHED, 0.35, False), SECS), -29, False, 128, kind='bed')
    save('bed_engine', loop(prop(), SECS), -28, False, 128, kind='bed')
    save('bed_rough', loop(prop(True), SECS), -28, False, 128, kind='bed')
    air = load(find('wind3.wav'), 3, 3 + SECS); save('bed_air', loop(bell(filt(air, 350, 9000), 1500, 4, 0.7), SECS), -30, False, 96, kind='bed')
    hiss = filt(np.repeat(rng.standard_normal((SECS * SR // 2, 1)), 2, 1), 700, 3400); hiss *= curve([(k * 0.13, rng.uniform(0.35, 1) ** 2) for k in range(180)], len(hiss))
    save('bed_radio', fade(hiss, 0.5, 0.5), -32, False, 64, True, 'bed')


def calls():
    """Single voices the game throws around the stage."""
    def put(name, x, loud, amt=0.4, ir=FOREST): save(name, fade(wet(x, ir, amt), 0.02, 0.25), loud, True, 96, True, 'call')
    for i, (a, b) in enumerate(((0.5, 7.5), (54, 58.6), (83.5, 90), (140, 146), (167, 171.5), (296, 302))): put(f'toucan{i + 1}', fade(filt(load(TOUCAN, a, b), 600, 5200, 4), 0.25, 0.6), -26, 0.5)
    birds = load(find('birds-isaiah658_0.ogg')); e = np.convolve(np.abs(birds).max(1), np.ones(2400) / 2400, 'same')
    loudest, n = [], 0
    while n < 6:  # the six clearest phrases
        k = int(np.argmax(e)); a, b = max(0, k - SR), min(len(birds), k + int(1.2 * SR)); e[max(0, a - SR // 2):b + SR // 2] = 0; n += 1
        put(f'bird{n}', fade(filt(birds[a:b], 900, 10000), 0.15, 0.4), -28, 0.7)
    for i, (a, b) in enumerate(((0.8, 1.4), (1.8, 2.1), (2.5, 3.0), (3.45, 4.15), (5.05, 5.5), (8.1, 8.8))): put(f'frog{i + 1}', fade(filt(load(PIGFROG, a, b), 180, 3500), 0.03, 0.1), -27, 0.6)
    for i, (a, b) in enumerate(((52, 60), (100, 107), (200, 207))): put(f'roar{i + 1}', fade(filt(load(HOWL, a, b), 150, 1500), 0.8, 1.5), -30, 1.4)
    for i, (a, b) in enumerate(((44.3, 55), (58.6, 67), (120.5, 129))): put(f'rumble{i + 1}', filt(thunder(a, b), 30, 420), -25, 0.6, OPEN)
    for i, x in enumerate((speed(one('creak1.ogg'), 0.55), speed(one('creak2.ogg'), 0.6), speed(one('creak3.ogg'), 0.45), speed(peak(load(find('door_01.ogg'), 0.8, 2.6), -3), 0.6), speed(peak(load(find('door_02.ogg'), 0.4, 2.2), -3), 0.5))): put(f'creak{i + 1}', fade(filt(x, 90, 3200), 0.03, 0.2), -25, 0.5)
    for i in range(5): put(f'rustle{i + 1}', filt(speed(rustle((3, 7, 8, 13, 2)[i]), 0.8), 400, 9000), -29, 0.3)
    for i, n in enumerate(('clink2', 'dull ping', 'jingle4')): put(f'rattle{i + 1}', filt(speed(shop(n), 0.7), 500, 7000), -31, 0.3, CABIN)


def effects():
    def fx(name, secs, parts, loud, ir=OPEN, amt=0.15, mono=False, tail=0.5):
        t = Track(secs)
        for x, at, g, *p in parts: t.put(x, at, g, p[0] if p else None)
        save(name, fade(wet(t.x, ir, amt, False), 0.001, tail), loud, True, 128, mono)
    clang = lambda i: one(f'metal{i}.aif')
    # --- small things, close by
    ratchet = shop('ratchet2')
    fx('wrench', 2.6, [(ratchet[:int(1.5 * SR)], 0, -3), (shop('clink'), 1.25, -9, 0.2), (shop('metal drop 2'), 1.55, -12, 0.3)], -24)
    fx('paper', 1.5, [(one('paper_04.ogg'), 0, 0), (one('bookFlip1.ogg'), 0.3, -4), (one('paper_01.ogg'), 0.75, -5)], -25, amt=0.08)
    fx('steps', 3.2, [(gravel(1 + k % 9), 0.52 * k + 0.02 * (k % 2), -13 + 2.4 * k, 0.8 - 0.14 * k) for k in range(6)], -25, amt=0.1)
    fx('car_door', 2.2, [(one('key_open_02.ogg'), 0, -14), (one('metal_open_01.ogg'), 0.05, -12), (one('door_close_03.ogg'), 0.72, 0), (one('slam_02.ogg'), 0.72, -5), (one('metal_slam_01.ogg'), 0.73, -10)], -20, amt=0.3)
    fx('clink', 1.8, [(filt(one('bfh1_rock_falling_01.ogg'), 200, 3000), 0, -4), (filt(one('bfh1_rock_hit_01.ogg'), 150, 2600), 0.35, -3), (one('bookPlace1.ogg'), 0.36, -7), (filt(shop('clink3'), 800, 6000), 0.5, -12)], -24, CABIN, 0.2)
    fx('latch', 2.2, [(one('metalLatch.ogg'), 0, -1, -0.25), (one('metalClick.ogg'), 0.05, -3, -0.25), (one('metalLatch.ogg'), 0.42, -1, 0.25), (one('lock_open_01.ogg'), 0.44, -9, 0.25), (speed(one('creak3.ogg'), 0.8), 0.85, -9), (one('bookPlace2.ogg'), 1.35, -12)], -22, CABIN, 0.3)
    fx('camera', 0.9, [(one('metalClick.ogg'), 0, -2), (one('switch_01.ogg'), 0.06, 0), (speed(one('switch_02.ogg'), 1.3), 0.2, -5)], -24, CABIN, 0.2)
    fx('click', 1.6, [(one('key_open_01.ogg'), 0, -3), (one('metalClick.ogg'), 0.3, 0), (one('metal_button_press2.wav'), 0.75, 0), (one('metal_interaction2.wav'), 0.95, -6)], -22, FOREST, 0.12)
    ring = peak(load('inst/VCSL/Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_bow_13.wav', 0, 2.5), -3)
    fx('blade', 2.4, [(one('drawKnife3.ogg'), 0, -3), (one('knifeSlice.ogg'), 0.22, -2), (filt(ring, 2500), 0.35, -20)], -22, FOREST, 0.2)
    zipp = peak(filt(load('inst/VCSL/Idiophones/Struck Idiophones/Guiro/Guiro_Fast_rr1_Mid.wav'), 1500), -3)
    fx('zip', 1.6, [(speed(zipp, 1.9), 0, -2, -0.2), (speed(zipp, 2.3), 0.22, -4, 0.2), (one('cloth1.ogg'), 0.55, -6), (one('handleSmallLeather.ogg'), 0.9, -8)], -23, FOREST, 0.08)
    strip = lambda a, r: peak(filt(speed(load(find('workshop - dragging metal.wav'), a, a + 0.9), r), 1800, 9000), -3)  # tape torn off the roll
    fx('tape', 2.0, [(strip(4, 1.7), 0, -4, -0.2), (strip(5.5, 2.1), 0.6, -3, 0.1), (one('bookFlip1.ogg'), 1.1, -8), (one('cloth3.ogg'), 1.2, -9)], -24, FOREST, 0.1)
    fx('chop', 2.6, [(one('chop.ogg'), 0, -1), (smash(14), 0, -7), (rustle(5), 0.1, -12), (one('chop.ogg'), 0.72, 0), (smash(23), 0.72, -8), (crack(5), 1.42, -3), (rustle(3), 1.6, -8)], -19, FOREST, 0.35)
    fx('grab', 1.5, [(one('cloth1.ogg'), 0, -3), (one('door_close_03.ogg'), 0.12, -2), (one('clothBelt.ogg'), 0.12, -7), (one('wood_misc_06.ogg'), 0.13, -8), (rustle(9), 0.3, -14)], -19, FOREST, 0.2)
    fx('scrape', 2.6, [(speed(dragged(3.6, 6.2), 0.9), 0, -2), (shop('scrape5'), 0.25, -8, 0.3), (one('cloth3.ogg'), 0.1, -8), (rustle(2), 0.9, -12, -0.4)], -20, FOREST, 0.25)
    fx('metal', 2.4, [(speed(one('metal_sheet_03.ogg'), 0.7), 0, -1), (clang(8), 0.03, -8), (speed(one('metalPot1.ogg'), 0.6), 0.45, -8), (one('metal_sheet_06.ogg'), 0.9, -4), (speed(one('creak2.ogg'), 0.6), 1.0, -8)], -19, FOREST, 0.35)
    # --- radio: a real speaker is all middle
    n = int(1.9 * SR); hiss = filt(np.repeat(rng.standard_normal((n, 1)), 2, 1), 600, 3600)
    crackle = hiss * curve([(k * 0.035, rng.choice([0.05, 0.2, 0.6, 1.0], p=[0.35, 0.3, 0.2, 0.15])) for k in range(60)], n)
    sq = one('switch_01.ogg')
    fx('radio', 0.6, [(filt(sq, 500, 4000), 0, -4), (fade(hiss[:int(0.16 * SR)], 0.004, 0.05), 0.04, -22)], -25, CABIN, 0.1, True, 0.1)
    fx('radio_off', 0.6, [(fade(hiss[:int(0.13 * SR)], 0.003, 0.06), 0, -18), (filt(sq, 500, 4000), 0.1, -10)], -27, CABIN, 0.1, True, 0.1)
    fx('radio_on', 1.9, [(one('switch_02.ogg'), 0, -3), (fade(crackle, 0.02, 0.6), 0.15, -20)], -24, FOREST, 0.05, True)
    fx('static', 2.0, [(fade(np.tanh(crackle * 1.5), 0.01, 0.8), 0, -17)], -24, CABIN, 0.1, True)
    # --- weather
    fx('thunder_far', 9, [(filt(thunder(100, 109), 28, 500), 0, 0)], -21, OPEN, 0.7, tail=3)
    strike = thunder(155.7, 164); boom = thunder(85.6, 93)
    fx('thunder', 7.5, [(filt(strike, 28), 0, 0, -0.2), (bell(filt(boom, 28), 70, 5), 0.12, -3, 0.3), (filt(crack(5), 1200), 0, -11), (filt(smash(13), 900), 0.03, -13)], -11, OPEN, 0.5, tail=3)
    pour = load(RAIN, 40, 48); fx('rain_start', 6, [(filt(pour, 300) * curve([(0, 0), (0.6, 0.12), (2.2, 1), (3.5, 0.8), (6, 0)], len(pour)), 0, -3)] + [(filt(one('metal_sheet_05.ogg'), 700), at, -24 - 4 * (at > 0.8), rng.uniform(-0.7, 0.7)) for at in (0.02, 0.24, 0.41, 0.53, 0.68, 0.76, 0.87, 0.94, 1.02, 1.07, 1.15, 1.2)], -24, SHED, 0.4, tail=2)
    # --- engines
    idle, rev, kick = load(ENGINE, 45, 53), load(ENGINE, 35.2, 38.6), load(ENGINE, 0.2, 2.6)
    trk = filt(speed(idle, 0.62), 35, 1500)[:int(6 * SR)]; mv = curve([(0, 0.1), (1.8, 0.8), (3, 1), (6, 0.05)], len(trk)); side = np.linspace(-0.9, 0.9, len(trk))
    trk = peak(trk, -3) * mv; a = (side + 1) * np.pi / 4; trk = np.stack([trk.mean(1) * np.cos(a), trk.mean(1) * np.sin(a)], 1) * 1.4
    fx('truck', 6, [(trk, 0, 0)] + [(filt(gravel(1 + k % 9), 200, 5000), 0.7 + 0.21 * k, -21 + 5 * np.sin(k / 18 * np.pi), -0.7 + k * 0.08) for k in range(18)], -21, OPEN, 0.3, tail=1.5)
    crank = [(filt(peak(kick[int(0.05 * SR):int(0.24 * SR)], -3), 60, 2500), sum(0.27 * 0.93 ** j for j in range(k)), -8 + k * 0.4) for k in range(9)]
    up = [(peak(fade(speed(idle[k * 9000:k * 9000 + int(1.0 * SR)], 1.15 + 0.16 * k), 0.12, 0.12), -4), 2.25 + 0.27 * k, -7 + 0.4 * k, 0.3 * (-1) ** k) for k in range(11)]
    fx('engine_start', 7, crank + [(peak(kick, -3), 1.95, -1), (peak(trim(load(find('explosion.ogg'))), -3), 1.98, -5)] + up, -18, OPEN, 0.2, tail=2)
    bang = lambda: filt(one('explosion.ogg'), 40, 2500)
    fx('engine_cough', 3.2, [(bang(), 0, 0), (bang(), 0.31, -4), (bang(), 0.44, -2), (bang(), 1.05, -1), (bang(), 1.7, -6)] + [(fade(speed(peak(rev[int(a * SR):int((a + 0.3) * SR)], -3), r), 0.01, 0.06), at, g) for a, r, at, g in ((0.3, 1.5, 0.1, -3), (0.5, 1.3, 0.55, -4), (0.9, 1.1, 0.8, -5), (0.4, 1.35, 1.2, -4), (0.7, 0.95, 1.5, -5), (1.0, 0.8, 1.95, -8), (1.1, 0.65, 2.3, -11))], -15, CABIN, 0.3, tail=0.6)
    # Stall horn: a reed screaming in the airflow. A recorder pushed into distortion makes the same thin, sour note.
    from score import recorder, frame, bigdrum
    reed = np.tanh(6 * (peak(recorder.play(81, 1.9, 0.01, 0.05), 0) + 0.7 * peak(recorder.play(82, 1.9, 0.01, 0.05), 0)))
    gate = curve([(t0 + d, v) for k in range(5) for t0 in [k * 0.36] for d, v in ((0, 0), (0.012, 1), (0.23, 1), (0.25, 0))], len(reed))
    fx('alarm', 2.1, [(filt(reed * gate, 700, 4200), 0, -8)], -26, CABIN, 0.35, tail=0.2)
    # --- the Gull in the tree
    groan = peak(filt(speed(bowed(), 0.42), 40, 1800), -3); hinge = peak(filt(speed(load(find('door_01.ogg'), 0.6, 2.7), 0.42), 60, 2400), -3)
    fx('creak', 2.6, [(speed(one('creak2.ogg'), 0.55), 0, -3, -0.2), (filt(speed(crack(8), 0.8), 80), 0.9, -9, 0.3)], -22, FOREST, 0.45)
    fx('creak_big', 5, [(hinge, 0, -2), (groan[:int(4 * SR)], 0.1, -7, 0.2), (speed(crack(3), 0.75), 1.1, -4, -0.4), (speed(crack(10), 0.7), 2.3, -5, 0.3), (rustle(13), 1.4, -11)], -18, FOREST, 0.5, tail=1.4)
    # Falls to the forest floor: slides, leaves, two branches, a gap, then the ground, far below.
    fx('fall_crash', 5, [(dragged(4, 4.8), 0, -7), (rustle(3), 0.45, -8, 0.2), (crack(4), 0.55, -4, 0.2), (crack(9), 1.0, -4, -0.3), (rustle(13), 1.05, -9, -0.2), (filt(crack(2), None, 3000), 1.4, -8, 0.1), (filt(smash(24), 35, 2200), 2.05, -3), (filt(one('impactcrunch01.mp3.flac'), None, 2500), 2.08, -8), (filt(rustle(8), None, 4000), 2.3, -16)], -17, FOREST, 0.6, tail=1.5)
    tear = np.tanh(3 * peak(speed(dragged(3.5, 7), 1.25), 0)); blast = one('NenadSimic%20-%20Muffled%20Distant%20Explosion.wav')
    fx('plane_crash', 9, [(groan[:int(3 * SR)], 0, -8), (hinge, 0.1, -5), (crack(1), 0.6, -5, -0.5), (crack(2), 1.0, -3, 0.5), (tear, 1.1, -10, 0.2), (crack(3), 1.5, -2, -0.2), (rustle(7), 1.2, -6, 0.6), (rustle(3), 1.7, -5, -0.6),
        (smash(9), 2.4, -1), (smash(20), 2.45, -4, -0.3), (bell(blast, 60, 4), 2.38, -2), (one('metal_falling_01.ogg'), 2.9, -9, 0.6), (one('bfh1_glass_breaking_06.ogg'), 2.55, -11, -0.6), (one('metal_sheet_06.ogg'), 3.7, -10, -0.4), (smash(6), 3.4, -11, 0.3), (one('bfh1_metal_falling_01.ogg'), 4.5, -13, 0.5), (speed(one('creak1.ogg'), 0.4), 5.2, -14, -0.2), (rustle(8), 4.4, -16)], -10, FOREST, 0.45, tail=2.5)
    # --- howlers: three of them answer each other across the dark
    fx('howlers', 11, [(fade(filt(load(HOWL, a, a + d), 130, 2600), 0.6, 1.4), at, g, p) for a, d, at, g, p in ((52.5, 6.5, 0, 0, -0.5), (100, 6, 3.2, -4, 0.7), (201, 5.5, 5.4, -8, 0.1))], -21, FOREST, 0.9, tail=2.5)
    # --- the fall itself: the dive while the couch pulls, then the trees
    dive = Track(8); r = peak(prop(True)[:int(12 * SR)], -3); t = np.arange(8 * SR) / SR; warp = np.cumsum(1 + 0.055 * t) ; warp = warp / SR
    k = np.clip((warp * SR).astype(int), 0, len(r) - 1); dive.put(r[k], 0, -4)
    dive.put(filt(peak(wind(True)[:int(8 * SR)], -3), 300, 6000) * curve([(0, 0.15), (6.5, 1.3), (8, 1.4)], 8 * SR), 0, -3)
    for at in (1.1, 2.3, 3.0, 3.9, 4.4, 5.0, 5.4, 5.8): dive.put(shop('clink3' if at < 3 else 'metal clatter'), at, -18, rng.uniform(-.7, .7))
    save('dive', fade(wet(dive.x, CABIN, 0.2, False), 0.3, 1.2), -20, True, 128)
    whips = [(filt(crack(1 + k % 10), 100), 0.11 * k + 0.02 * k * (k % 3), -9 + k * 0.6, (-1) ** k * 0.6) for k in range(10)] + [(rustle(1 + k), 0.13 * k, -9, (-1) ** k * 0.7) for k in range(10)]
    soft = whips + [(smash(8), 1.5, -4), (smash(3), 1.55, -3), (tear[:int(1.2 * SR)], 1.2, -15), (one('metal_sheet_03.ogg'), 1.6, -6), (rustle(7), 2.0, -8), (hinge, 2.5, -13)]
    fx('crash_soft', 6, soft, -13, FOREST, 0.4, tail=2.5)
    fx('crash_hard', 8, soft + [(smash(15), 1.35, -1), (smash(5), 1.5, -1), (bell(blast, 60, 5), 1.45, 0), (one('bfh1_glass_breaking_01.ogg'), 1.5, -6, 0.5), (one('bfh1_glass_breaking_06.ogg'), 1.9, -10, -0.5), (tear, 1.5, -10), (smash(6), 2.6, -9), (one('metal_falling_01.ogg'), 3.2, -12, 0.5), (groan[:int(3 * SR)], 3.4, -15)], -10, FOREST, 0.4, tail=3)
    # the couch's own sounds: a conductor's punch through a card ticket
    fx('punch', 1.2, [(one('metal_button_press1.wav'), 0, -2), (one('metal_interaction2.wav'), 0.02, -4), (one('bookClose.ogg'), 0.03, -6), (frame(), 0.03, -9)], -21, CABIN, 0.15)


def rooms():
    """The echo of each place, for the game to put voices and effects in."""
    for n, ir in (('open', OPEN), ('shed', SHED), ('cabin', CABIN), ('forest', FOREST), ('night', room(2.0, 1500, 0.04, 21, 0.3))):
        save('room_' + n, ir, -20, True, 128, kind='room')


def build(): beds(); calls(); effects(); rooms()
