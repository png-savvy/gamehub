"""Chapters 3 to 6: water, fire, dogs, guns and boats. Same rules as places.py, whose helpers it borrows."""
from places import *

WILD = 'oga/cc0-nature-rain-water-ambiences/un/AustralWaves_CC0_Ambience_Pack/'
RUSH, SHORE, DUSK = WILD + '02_River_High_Flow.mp3', 'oga/sea-and-river-wave-sounds/VistulaShort_0.mp3', WILD + '09_Night_River_Crickets_Frogs.mp3'
YARD = 'oga/dog-sounds/un/Dog/Raw/Dog Bark.wav'
VALLEY = room(3.4, 1300, 0.09, 31, 0.12)  # a shot rolling away between two walls of trees
splash = lambda i: one(f'splash_{i:02d}.ogg')
swash = lambda i: one(f'wave_0{i}_cc0-11505__transitking__wavesound.flac')


def moments(name, n, secs=0.6, gap=0.35, lo=None, hi=None):
    """The n loudest sounds in a recording, each cut from where it starts."""
    x = load(name if '/' in name else find(name)); x = filt(x, lo, hi) if lo or hi else x
    e = np.convolve(np.abs(x).max(1), np.ones(480) / 480, 'same'); out = []
    while len(out) < n and e.max() > 0:
        k = int(np.argmax(e)); a = k
        while a > max(0, k - SR // 4) and e[a] > e[k] * 0.12: a -= 48
        out.append(peak(fade(x[max(0, a - 200):a + int(secs * SR)], 0.003, 0.12), -3)); e[max(0, a - int(gap * SR)):a + int(max(gap, secs) * SR)] = 0
    return out


def fit(x, secs):
    n = int(secs * SR)
    return np.vstack([x[:n], np.zeros((max(0, n - len(x)), 2))])


def noise(secs, lo, hi): return filt(np.repeat(rng.standard_normal((int(secs * SR), 1)), 2, 1) * 0.2, lo, hi)


def flutter(secs, rate, low):
    """A level that never sits still: how flames and flares behave."""
    return curve([(k / rate, rng.uniform(low, 1)) for k in range(int(secs * rate) + 2)], int(secs * SR))


def outboard(secs, r, seed=0):
    idle = load(ENGINE, 45, 53); t = Track(secs)
    for m, g, p in ((1, -2, -0.2), (1.015, -4, 0.2), (2.0, -11, 0)): t.put(stretch(speed(idle, r * m), secs, 1.2), 0, g, p)
    return bell(bell(filt(t.x, 90, 3400), 210, 4), 900, 3)


def crackle(secs, density, lo=900):
    """Single pops of a real fire, scattered."""
    pops, t = moments('fire-1.wav', 9, 0.18, 0.1, lo), Track(secs)
    for at in np.cumsum(rng.exponential(1 / density, int(secs * density * 1.3))):
        if at < secs - 0.3: t.put(speed(pops[rng.integers(0, len(pops))], rng.uniform(0.6, 1.25)), at, rng.uniform(-24, -6), rng.uniform(-0.7, 0.7))
    return t.x


def beds():
    b = lambda n, x, loud=-30, rate=112: save('bed_' + n, loop(x, SECS), loud, False, rate, kind='bed')
    rush = lambda a: load(RUSH, a, a + SECS)
    b('rush', bell(filt(rush(60), 60, 7000), 160, 4), -28, 128)                                             # the river in flood, all of it moving
    white = filt(rush(200), 90, 9000) + 0.8 * filt(fit(speed(load(RUSH, 240, 240 + SECS * 0.62), 0.62), SECS), 40, 500)
    b('white', bell(white, 2400, 4, 0.7) * curve([(k * 1.7, rng.uniform(0.7, 1.35)) for k in range(28)], SECS * SR), -27, 128)  # rapids: surging, brighter, heavier
    b('brook', filt(fit(speed(load(RUSH, 100, 100 + SECS * 1.45), 1.45), SECS), 420, 9000), -31)           # small water, quicker and higher
    b('lap', filt(load(SHORE, 62, 62 + SECS), 110, 4200), -31)                                               # wavelets against a bank or a hull
    dusk = load(DUSK, 20, 20 + SECS); b('dusk', filt(dusk, 120, 4300, 1) + 0.6 * filt(dusk, 90, 900), -33)   # crickets by the water, their top taken down
    hearth = stretch(load(find('fire.wav'), 0.5, 28.5), SECS, 5)
    b('fire', peak(filt(hearth, 110, 9000), -12) + 0.55 * crackle(SECS, 3.2), -31)
    roar = peak(filt(fit(speed(np.vstack([hearth, hearth]), 0.55), SECS), 45, 900), -6) * flutter(SECS, 3, 0.55)
    b('blaze', roar + 0.7 * crackle(SECS, 9, 500) + 1.2 * noise(SECS, 200, 1400) * flutter(SECS, 5, 0.25), -28, 128)
    gurgle = Track(SECS); loops = [load(find(f'bubbles-loop{i}-amp.wav')) for i in (1, 2)]
    for at in np.arange(0.5, SECS - 8, 3.1): gurgle.put(fade(speed(loops[rng.integers(0, 2)], rng.uniform(0.45, 0.8)), 0.8, 1.2), at + rng.uniform(0, 1.5), rng.uniform(-14, -5), rng.uniform(-0.6, 0.6))
    b('under', bell(filt(rush(300), 30, 240, 4), 90, 6) + 0.12 * filt(peak(gurgle.x, 0), 150, 1100), -28, 96)  # your ears full of river
    b('outboard', outboard(SECS, 1.75), -29, 112)


def calls():
    def put(name, x, loud, amt=0.4, ir=FOREST): save(name, fade(wet(np.vstack([x, np.zeros((SR // 2, 2))]), ir, amt), 0.005, 0.3), loud, True, 96, True, 'call')
    barks = moments('Dog 2.wav', 3, 0.7) + moments(YARD, 3, 0.6)
    for i, x in enumerate(barks): put(f'bark{i + 1}', filt(speed(x, 0.86), 200, 1700), -30, 1.5, VALLEY)  # a long way off
    for i, n in enumerate((3, 9, 10, 14, 15)): put(f'plop{i + 1}', filt(speed(splash(n), 0.8), 150, 4200), -31, 0.6)
    drip = [one(f'bubbles-single{i}.wav') for i in (1, 2, 3)] + [one('bubble_02.ogg')]
    for i, x in enumerate(drip): put(f'drip{i + 1}', filt(speed(x, 0.9), 250, 5000), -31, 0.8)
    for i, x in enumerate(barks[:2] + barks[4:5]): put(f'dog{i + 1}', filt(speed(x, 1.05), 220, 3600), -30, 0.5, OPEN)  # a village dog, across the way


def report(big=1.0):
    """A rifle: the crack, its weight, and the valley answering."""
    crack_ = peak(speed(moments('Black_Powder.wav', 1, 0.45)[0], 0.82), -2); t = Track(2.6)
    t.put(crack_, 0, 0); t.put(filt(one('explosion.ogg'), 45, 700), 0.004, -5 * big); t.put(filt(moments('22_Magnum.wav', 1, 0.3)[0], 1800), 0, -7)
    return t.x


def effects():
    def fx(name, secs, parts, loud, ir=OPEN, amt=0.15, mono=False, tail=0.5):
        t = Track(secs)
        for x, at, g, *p in parts: t.put(x, at, g, p[0] if p else None)
        save(name, fade(wet(t.x, ir, amt, False), 0.001, tail), loud, True, 128, mono)
    # --- water
    soft = lambda i, r=0.7: filt(speed(splash(i), r), 90, 3800)
    drops = [(filt(splash(i), 500, 7000), 0.9 + 0.17 * k, -17 - k, (-1) ** k * 0.5) for k, i in enumerate((9, 10, 14, 15, 6))]
    fx('wade', 3.6, [(soft(i), 0.85 * k, -6 + (k == 2) * 2, (-1) ** k * 0.35) for k, i in enumerate((5, 7, 11, 5))] + [(filt(swash(2), 100, 3000), 0.4, -11, 0.4)], -25, FOREST, 0.2)
    fx('swirl', 2.8, [(filt(speed(swash(2), 0.6), 60, 1500), 0, -2, -0.4), (filt(speed(one('bubble_01.ogg'), 0.5), None, 900), 0.9, -9, 0.1), (soft(8, 0.5), 1.4, -12, 0.4)], -26, FOREST, 0.3, tail=1)
    fx('splash', 2.4, [(one('splash1_0.wav'), 0, -2), (soft(1, 0.8), 0.02, -3, -0.2), (soft(4, 0.75), 0.2, -7, 0.4)] + drops, -18, OPEN, 0.2, tail=0.8)
    fx('dive_in', 3.6, [(one('cannon_miss_0.ogg'), 0, -1), (one('splash2_0.wav'), 0.02, -3), (filt(speed(load(find('bubbles-loop2-amp.wav'), 0, 4), 0.7), 90, 800), 0.45, -3), (filt(peak(load(RUSH, 20, 23)), None, 260), 0.4, -9)], -17, CABIN, 0.2, tail=1.2)
    swell = peak(filt(load(RUSH, 40, 44), 60, 8000), -4) * curve([(0, 0.05), (0.9, 1), (1.6, 0.8), (4, 0)], 4 * SR)
    fx('wave', 4, [(swell, 0, -1), (soft(1, 0.55), 0.7, -1, -0.4), (soft(7, 0.6), 0.85, -3, 0.5), (filt(one('cannon_miss_0.ogg'), 50, 2500), 0.8, -4)], -16, OPEN, 0.2, tail=1.4)
    fx('water_lap', 3.4, [(filt(swash(1), 120, 3500), 0, -4, -0.3), (filt(one('wood_misc_06.ogg'), 90, 1200), 0.7, -13, 0.1), (filt(swash(3), 120, 3500), 1.3, -6, 0.3), (filt(speed(one('creak1.ogg'), 0.7), 100, 1800), 1.6, -16)], -28, FOREST, 0.25, tail=1)
    blow = noise(0.9, 500, 5200) * curve([(0, 0), (0.05, 1), (0.28, 0.55), (0.9, 0)], int(0.9 * SR))  # a dolphin's breath
    fx('dolphin', 3.4, [(soft(2, 0.7), 0, -9, -0.3), (peak(blow, -3), 0.25, -3, -0.2), (filt(swash(4), 120, 3000), 0.7, -8, 0), (soft(12, 0.6), 1.5, -7, 0.3)], -23, FOREST, 0.35, tail=1.2)
    far = peak(filt(load(RUSH, 140, 146), 60, 800), -3); fx('rapids_far', 6, [(far * curve([(0, 0), (2.5, 0.9), (4.5, 1), (6, 0)], len(far)), 0, 0)], -27, VALLEY, 0.5, tail=2)
    # --- animals
    dg, gr = peak(load(find('dog-growl.flac')), -3), peak(load(find('dog-grumble.flac')), -3)
    fx('growl', 3.4, [(bell(filt(speed(dg, 0.42), 40, 1300), 90, 6), 0, 0), (bell(filt(speed(gr, 0.4), 40, 1200), 85, 6), 1.15, -2, 0.1), (filt(speed(dg, 0.5), 40, 900), 2.1, -9, -0.1)], -20, FOREST, 0.3, tail=0.9)
    near = moments(YARD, 4, 0.5) + moments('Dog 2.wav', 2, 0.6)
    pack = [(filt(speed(near[k % 6], (0.82, 1.0, 0.9)[k % 3]), 120, 5000), at, g, p) for k, (at, g, p) in enumerate(((0, -5, -0.6), (0.42, -2, 0.5), (0.75, -4, -0.7), (1.1, 0, 0.6), (1.5, -5, 0), (1.85, -1, -0.5), (2.25, -4, 0.7), (2.6, -6, -0.2)))]
    fx('dogs', 4, pack, -20, FOREST, 0.5, tail=1.2)
    fx('dogs_far', 5, [(filt(x, 200, 1300), at * 1.25, g, p) for x, at, g, p in pack], -29, VALLEY, 1.4, tail=2)
    # --- people and their things
    fx('rope', 1.9, [(one('clothBelt.ogg'), 0, -2, -0.2), (one('cloth1.ogg'), 0.35, -5, 0.2), (one('handleSmallLeather.ogg'), 0.7, -3), (filt(speed(one('creak1.ogg'), 1.1), 250, 3000), 0.95, -15), (one('clothBelt.ogg'), 1.2, -4, 0.1)], -25, FOREST, 0.12)
    fx('keys', 1.6, [(shop('jingle4'), 0, -2), (shop('clink2'), 0.35, -10, 0.2), (shop('jingle4'), 0.6, -8, -0.2)], -24, OPEN, 0.12)
    links = lambda at, n, step, g: [(speed(shop('metal clatter' if k % 3 == 0 else 'clink3' if k % 3 == 1 else 'jingle4'), 0.62 + 0.05 * (k % 4)), at + step * k + 0.03 * (k % 2), g - 1.5 * (k % 3), (-1) ** k * 0.4) for k in range(n)]
    fx('chains', 2.8, links(0, 5, 0.42, -6), -25, FOREST, 0.2, tail=0.8)
    fx('chains_drop', 2.8, [(one('metalLatch.ogg'), 0, -3), (one('lock_open_01.ogg'), 0.05, -6)] + links(0.4, 6, 0.11, -3) + [(filt(one('metal_falling_01.ogg'), 200, 6000), 0.55, -5), (speed(shop('metal drop 2'), 0.7), 0.95, -4, 0.3)], -20, FOREST, 0.25, tail=0.8)
    fx('shot', 3.6, [(report(), 0, 0)], -13, VALLEY, 0.55, tail=1.6)
    fx('shots', 4, [(filt(speed(report(), r), None, h), at, g, p) for r, h, at, g, p in ((1, 9000, 0, 0, -0.2), (1.07, 6000, 0.55, -4, 0.5), (0.96, 5000, 0.98, -5, -0.6), (1.04, 7000, 1.5, -2, 0.3))] + [(filt(crack(4), 900), 0.62, -14, 0.7), (rustle(7), 1.05, -15, -0.6)], -13, VALLEY, 0.5, tail=1.8)
    # --- fire
    lit = peak(noise(0.7, 1800, 8000) * curve([(0, 0), (0.02, 1), (0.12, 0.35), (0.7, 0)], int(0.7 * SR)), -3)
    grow = curve([(0, 0), (0.5, 0.1), (2.2, 1), (3.2, 0.9), (4, 0.2)], 4 * SR)
    hearth = peak(filt(load(find('fire.wav'), 6, 10), 110, 8000), -3) * grow
    fx('fire_start', 4, [(lit, 0, -9), (hearth, 0.1, 0), (crackle(4, 7) * grow, 0, -3)], -23, FOREST, 0.15, tail=1.2)
    burn = noise(3.8, 900, 6500) * flutter(3.8, 22, 0.35) * curve([(0, 0), (0.08, 1), (0.5, 0.7), (3, 0.5), (3.8, 0)], int(3.8 * SR))
    fx('flare', 4, [(filt(moments('22_Pistol.wav', 1, 0.3)[0], None, 2200), 0, -3), (peak(burn, -3), 0.06, -8), (filt(peak(burn, -3), None, 1500), 0.06, -8)], -19, FOREST, 0.35, tail=1.4)
    boom = one('NenadSimic%20-%20Muffled%20Distant%20Explosion.wav'); whoosh = peak(noise(3, 60, 1100) * curve([(0, 0), (0.12, 1), (0.9, 0.55), (3, 0)], 3 * SR), -3)
    fx('explosion', 7.5, [(bell(boom, 60, 6), 0, 0), (one('explosion.ogg'), 0, -1), (speed(one('explosion.ogg'), 0.55), 0.03, -2), (whoosh, 0.06, -4), (smash(9), 0.05, -8)] + [(filt(one(n), 250, 6000), at, g, p) for n, at, g, p in (('metal_falling_01.ogg', 1.3, -13, 0.6), ('metal_sheet_06.ogg', 1.9, -13, -0.5), ('bfh1_metal_falling_01.ogg', 2.6, -15, 0.3))] + [(crackle(6, 9, 500) * curve([(0, 0), (1, 1), (4, 0.7), (6, 0)], 6 * SR), 0.8, -9)], -11, VALLEY, 0.4, tail=2.5)
    # --- engines, on the road and on the water
    lorry = peak(filt(stretch(speed(load(ENGINE, 45, 53), 0.6), 6, 1.4), 40, 520), -3)
    fx('engines_far', 6, [(lorry * curve([(0, 0.1), (3, 1), (6, 0.3)], len(lorry)), 0, 0, -0.3), (speed(lorry, 1.12) * curve([(0, 0.1), (2, 0.6), (5.3, 1)], len(speed(lorry, 1.12))), 0.4, -4, 0.3)], -26, VALLEY, 0.8, tail=2)
    m = outboard(5, 1.8); near_ = curve([(0, 0.12), (2.2, 1), (3.2, 0.9), (5, 0.1)], len(m)); s = np.linspace(-0.8, 0.8, len(m)); a = (s + 1) * np.pi / 4; mono = peak(m, -3).mean(1)
    fx('motor', 5, [(np.stack([mono * np.cos(a), mono * np.sin(a)], 1) * 1.4 * near_, 0, 0), (peak(filt(load(RUSH, 80, 85), 300, 7000), -3) * near_, 0, -13)], -20, OPEN, 0.25, tail=1.2)
    fx('crash_wood', 5.5, [(smash(9), 0, 0, -0.2), (smash(20), 0.04, -2, 0.3), (crack(3), 0.02, -2), (bell(filt(boom, None, 900), 70, 5), 0, -4), (one('cannon_miss_0.ogg'), 0.25, -4), (smash(6), 0.7, -7, 0.5), (speed(crack(10), 0.7), 1.1, -6, -0.4), (one('splash1_0.wav'), 1.2, -7, 0.3), (filt(speed(load(find('door_01.ogg'), 0.6, 2.7), 0.5), 60, 2400), 1.5, -10), (one('metal_falling_01.ogg'), 1.7, -15, 0.5), (soft(7), 2.6, -12, -0.4)], -12, OPEN, 0.35, tail=1.8)


def rooms():
    save('room_valley', VALLEY, -20, True, 128, kind='room')
    save('room_under', filt(room(1.6, 700, 0.01, 41), None, 900), -20, True, 128, kind='room')


def build(): beds(); calls(); effects(); rooms()
