"""The score, played on sampled instruments. One river tune in A minor, 6/8: the whole story sits on it.

`story` is 24 bars in separate parts that always run in step, so the game can change who is playing without a seam.
`dread` is its dark twin, lower and faster, for danger. The rest are short stings built from the same notes."""
from kit import *

V, C = 'VSCO-2-CE/', 'VCSL/'
ST = C + 'Idiophones/Struck Idiophones/'
MB = C + 'Membranophones/Struck Membranophones/'
marimba = Inst(ST + 'Marimba', 'med|soft')
harp = Inst(C + 'Chordophones/Composite Chordophones/Folk Harp', 'v2')
strum = Inst(C + 'Chordophones/Composite Chordophones/Strumstick/Finger', 'vl2')
kalimba = Inst(C + 'Idiophones/Plucked Idiophones/Kalimba, Kenya')
recorder = Inst(C + 'Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib')
glass = Inst(ST + 'Vibraphone/Bowed')
cello = Inst(V + 'Strings/Cello Section/susvib', 'v1')
trem = Inst(V + 'Strings/Cello Section/trem', 'v1')
pizz = Inst(V + 'Strings/Cello Section/pizzT', 'v1')
bass = Inst(V + 'Strings/Solo Contrabass/SusVib', 'v1')
viola = Inst(V + 'Strings/Viola Section/susvib', 'v1')
violin = Inst(V + 'Strings/Violin Section/susVib', 'v1')
flute = Inst(V + 'Woodwinds/Flute/susvib')


def kitpiece(folder, pick):
    d = os.path.join(SRC, 'inst', folder)
    fs = [os.path.join('inst', folder, f) for f in sorted(os.listdir(d)) if re.search(pick, f)]
    assert fs, (folder, pick)
    return lambda k=[0]: (k.__setitem__(0, k[0] + 1), peak(trim(load(fs[k[0] % len(fs)])), -6))[1]


frame = kitpiece(MB + 'Frame Drum', 'HDrumL_Hand|HDrumL_Hit_|HDrumL_HitMuted_v2')
framesoft = kitpiece(MB + 'Frame Drum', 'HDrumL_HitMuted_v2')
conga = kitpiece(MB + 'Conga', 'HitN_v1|HitN_v2')
shaker = kitpiece(ST + 'Shaker, Small', 'Double_(Down|Up)')
log_lo, log_hi = kitpiece(ST + 'Slit Drum', 'Lo_MedM_v2'), kitpiece(ST + 'Slit Drum', 'Hi_MedM_v2')
claves = kitpiece(ST + 'Claves', 'Claves1_Hit_v1')
bigdrum = kitpiece(MB + 'Bass Drum 2', 'hit_mf|hit_f')
swell = kitpiece(ST + 'Suspended Cymbal 1', 'cresc')
gong = kitpiece(ST + 'Gong 1', 'gong_mf|gong_2_mp')
tom = kitpiece(MB + 'Tom 1/Mallet', 'v3')

HALL = room(2.6, 3200, 0.022, 5)
#        (note, eighths) ... four falling notes and a turn, like somebody humming on a river
TUNE = [(76, 2), (74, 1), (71, 1), (69, 3), (71, 1), (74, 1), (71, 1), (69, 1), (67, 4), (64, 1), (67, 1), (69, 2), (71, 1), (69, 5)]
TURN = [(72, 3), (69, 3), (67, 3), (64, 3), (65, 2), (67, 1), (69, 3), (71, 4), (67, 1), (71, 1)]
Am, G, Cc, F, Dm, Em = [45, 52, 57, 60, 64], [43, 50, 55, 59, 62], [48, 52, 55, 60, 64], [41, 48, 57, 60, 65], [38, 50, 57, 62, 65], [40, 52, 55, 59, 64]
FORM = [Am, G, Cc, Am, F, Cc, G, Am, F, Cc, Dm, Em, Am, G, F, Am, F, Cc, G, G, Am, F, Em, Am]
E8, TAIL = 0.28, 4.5
BAR = E8 * 6
LOOP = BAR * 24
human = lambda t, ms=9: max(0, t + rng.normal(0, ms / 1000))


def melody(tr, inst, notes, at, e8, gain, shift=0, legato=1.06, attack=0.04, release=0.3, p=0.0, skip=0.0):
    # skip: start inside the note, past a slow bow or breath, so the line speaks on the beat
    for n, d in notes:
        x = inst.play(n + shift, d * e8 * legato + skip, 0, release)[int(skip * SR):]
        tr.put(fade(x, attack, 0.01), human(at, 6), gain + rng.normal(0, 0.6), p); at += d * e8


def story():
    P = {k: Track(LOOP + TAIL) for k in ('harp', 'groove', 'strings', 'flute', 'cello', 'clock', 'marimba')}
    for b, ch in enumerate(FORM):
        t = b * BAR; full = b % 8 != 7
        # harp: one unhurried broken chord a bar, thinner at the end of each eight
        for k, (i, up) in enumerate(((0, 0), (2, 0), (3, 0), (4, 0), (3, 0), (2, 12)) if full else ((0, 0), (2, 0), (4, 0))):
            P['harp'].put(harp.play(ch[i] + up), human(t + k * E8 * (1 if full else 2)), -7 - (0 if k == 0 else 3) + rng.normal(0, 1), (i - 2) * 0.16)
        # strings: low and slow, one long bow per bar, voices moving as little as they can
        for inst, n, g, p in ((bass, ch[0] - (12 if ch[0] > 40 else 0), -9, 0.1), (cello, ch[1], -11, 0.35), (viola, ch[2], -13, 0.2), (violin, ch[3], -17, -0.4)):
            P['strings'].put(filt(inst.play(n, BAR * 1.05, 0.5, 0.7), 40, 3200), t, g, p)
        # groove: hand drum, strumstick on the off-beats, a shaker you only notice when it stops
        for k, (d, g) in enumerate(((frame, -4), (None, 0), (framesoft, -13), (frame, -9), (None, 0), (conga, -15))):
            if d: P['groove'].put(d(), human(t + k * E8, 7), g + rng.normal(0, 1), -0.1 if d is not conga else 0.3)
        for k in range(6): P['groove'].put(filt(shaker(), 1500), human(t + k * E8, 5), -20 - (k % 3 != 0) * 5, 0.45)
        for k in (0, 1, 2, 3, 5):
            if full or k < 3: P['groove'].put(strum.play(ch[(0, 2, 3, 4, 3, 2)[k]] + (12 if ch[0] < 43 and k == 0 else 0)), human(t + k * E8, 7), -13 - (k % 3 != 0) * 3, -0.35)
        # clock: what plays while the couch is deciding
        for k in range(6):
            P['clock'].put((log_lo if k == 0 else log_hi)() if k % 3 == 0 else claves(), human(t + k * E8, 3), -11 if k == 0 else -15 if k == 3 else -28 + (k % 3 == 2) * 3, 0.12 if k % 2 else -0.12)
        P['clock'].put(pizz.play(ch[0]), human(t, 5), -9); P['clock'].put(pizz.play(ch[1]), human(t + 3 * E8, 5), -13)
    for bar, notes, sh in ((0, TUNE, 0), (8, TURN, 0), (12, TUNE, 0)):
        melody(P['flute'], flute if bar != 8 else recorder, notes, bar * BAR, E8, -8 if bar != 8 else -9, sh, p=-0.15)
        melody(P['cello'], cello, notes, bar * BAR, E8, -7, sh - 12, attack=0.06, release=0.22, p=0.2, skip=0.22)
        at = bar * BAR
        for n, d in notes:
            P['marimba'].put(marimba.play(n), human(at, 6), -6, 0.15); P['marimba'].put(marimba.play(n - 12), human(at, 6), -11, 0.0); at += d * E8
    for b in (6, 18, 22): P['marimba'].put(marimba.play(FORM[b][4]), b * BAR + 2 * E8, -12, 0.2); P['marimba'].put(marimba.play(FORM[b][3] + 12), b * BAR + 4 * E8, -14, 0.25)
    # answers in the gaps of the tune
    for b, n in ((5, 76), (7, 72), (17, 79), (19, 74), (21, 72), (23, 69)): P['flute'].put(kalimba.play(n), b * BAR + 3 * E8, -13, 0.4)
    for k, amt, loud in (('harp', 0.3, -23), ('groove', 0.16, -23), ('strings', 0.35, -24), ('flute', 0.42, -23), ('cello', 0.38, -23), ('clock', 0.14, -25), ('marimba', 0.28, -23)):
        save('score_' + k, wet(P[k].x, HALL, amt, False), loud, False, 128, k in ('flute', 'cello', 'marimba', 'clock'), 'score')


def dread():
    e8 = 0.24; bar = e8 * 6; n = 16; roots = [40, 40, 41, 40, 40, 38, 41, 40, 40, 40, 41, 43, 45, 41, 40, 40]
    lo, hi = Track(n * bar + TAIL), Track(n * bar + TAIL)
    for b, r in enumerate(roots):
        t = b * bar; r2 = r + 12
        lo.put(filt(bass.play(r - 12, bar * 1.05, 0.25, 0.5), 32, 1500), t, -4, 0.0)
        lo.put(filt(trem.play(r2, bar * 1.05, 0.3, 0.4), 80, 2600), t, -13, 0.3)
        lo.put(filt(trem.play(r2 + (7 if r != 41 else 6), bar * 1.05, 0.4, 0.4), 80, 2200), t, -16, -0.3)
        if b % 4 == 2: lo.put(glass.play(65 if b % 8 == 2 else 71, bar * 2, 0.8, 1.5), t, -15, -0.5)  # a bowed bar that does not belong to the chord
        for k in range(6):
            hi.put(pizz.play(r + (0, 12, 0, 12, 0, 7)[k]), human(t + k * e8, 4), -8 - (k not in (0, 3)) * 4, 0.1)
            hi.put(log_lo() if k in (0, 3) else log_hi(), human(t + k * e8, 4), (-9, -21, -17, -11, -21, -15)[k], (-0.3, 0.3)[k % 2])
        hi.put(bigdrum(), human(t, 3), -6); hi.put(tom(), human(t + 3 * e8, 4), -11, -0.2)
        if b % 4 == 3: [hi.put(tom(), human(t + k * e8, 4), -15 + k * 1.2, 0.25) for k in (4, 4.5, 5, 5.5)]
        if b % 8 == 7: hi.put(swell(), t, -20, 0.4)
    for b in (4, 12):  # the tune, sunk to the bottom of the river
        melody(lo, cello, [(64, 4), (62, 2), (59, 2), (57, 6), (59, 2), (62, 2), (59, 6)], b * bar, e8, -10, -12, attack=0.12, release=0.5, p=0.15)
    save('score_dread', wet(lo.x, HALL, 0.32, False), -22, False, 128, False, 'score')
    save('score_drive', wet(hi.x, HALL, 0.2, False), -22, False, 128, False, 'score')
    return n * bar


def stings():
    def sting(name, secs, notes, loud=-19, amt=0.4):
        t = Track(secs)
        for x, at, g, *p in notes: t.put(x, at, g, p[0] if p else None)
        save(name, fade(wet(t.x, HALL, amt, False), 0.001, 0.8), loud, True, 128, False, 'sting')
    sting('choose', 3.6, [(log_lo(), 0, -8, -0.2), (marimba.play(64), 0, -8), (marimba.play(69), 0.16, -7, 0.1), (marimba.play(71), 0.32, -6, 0.2), (harp.play(57), 0.32, -8), (harp.play(76), 0.5, -12, 0.3), (pizz.play(45), 0, -5)])
    for i, n in enumerate((69, 71, 74, 76)): sting(f'vote{i + 1}', 1.6, [(kalimba.play(n), 0, -6), (marimba.play(n - 12), 0, -12)], -24, 0.25)
    sting('action', 3.2, [(bigdrum(), 0, -2), (tom(), 0, -7), (tom(), 0.3, -12), (bigdrum(), 0.6, -8), (trem.play(40, 1.8, 0.02, 0.9), 0, -10), (trem.play(41, 1.8, 0.02, 0.9), 0, -14), (gong(), 0, -16)], -16)
    sting('ok', 4.2, [(harp.play(n), 0.11 * k, -7, k * 0.15 - 0.3) for k, n in enumerate((57, 64, 69, 71, 76))] + [(marimba.play(69), 0.55, -8), (cello.play(57, 1.6, 0.3, 1.2), 0.3, -12), (viola.play(64, 1.6, 0.4, 1.2), 0.3, -14)], -20)
    sting('fail', 4.6, [(cello.play(53, 1.2, 0.05, 0.8), 0, -7), (cello.play(52, 2.0, 0.2, 1.2), 0.9, -8), (bass.play(40 - 12, 2.8, 0.1, 1.2), 0.9, -7), (glass.play(65, 2, 0.5, 1.4), 0.4, -17), (bigdrum(), 0.9, -10)], -20)
    # Chapter card: drums call, the tune answers, one long low note. 7 seconds.
    t = Track(9); e = 0.235
    for k, g in ((0, -3), (0.33, -11), (0.5, -9), (1.0, -4), (1.33, -11), (1.5, -9)): t.put(frame(), k, g, -0.1); t.put(log_lo(), k, g - 8, 0.25)
    t.put(bigdrum(), 0, -4).put(bigdrum(), 1.0, -7).put(swell(), 0.55, -19, 0.4)
    melody(t, flute, TUNE[:9], 1.95, e, -7, 0, p=-0.1); melody(t, recorder, TUNE[:9], 1.95, e, -13, -12, p=0.25)
    at = 1.95
    for n, d in TUNE[:9]: t.put(marimba.play(n - 12), at, -10, 0.2); at += d * e
    t.put(bass.play(33, 4.2, 0.2, 1.6), 1.95, -8).put(cello.play(45, 4.2, 0.4, 1.6), 1.95, -11, 0.3).put(harp.play(45), 1.95, -8).put(harp.play(57), 2.0, -11).put(harp.play(43), 1.95 + 9 * e, -9).put(harp.play(55), 2.0 + 9 * e, -11)
    save('title', fade(wet(t.x, HALL, 0.36, False), 0.001, 1.6), -17, True, 160, False, 'sting')


    # After the crash there is no fanfare: a heartbeat, and somebody humming four notes to see if they are still alive.
    t = Track(9)
    for k in (0.2, 0.55, 1.75, 2.1, 3.3, 3.65): t.put(filt(framesoft(), None, 900), k, -9)
    melody(t, recorder, TUNE[:4], 2.2, 0.42, -9, 0, attack=0.08, release=0.5); t.put(glass.play(57, 4, 1.2, 2), 1.5, -20).put(bass.play(33, 4, 1, 2), 2.2, -14)
    save('title_after', fade(wet(t.x, HALL, 0.6, False), 0.001, 2), -22, True, 128, False, 'sting')


def build():
    story(); d = dread(); stings()
    return {'story': round(LOOP, 4), 'dread': round(d, 4)}
