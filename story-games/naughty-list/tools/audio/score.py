"""The score: three carols older than anybody's copyright, played on sampled instruments.

`deck` (Deck the Halls, Welsh, 16th century) is for New York and for flying. `night` (Silent Night, Gruber, 1818) is for kitchens and
for sad things, and carries the clock that ticks while the couch decides. `bells` (Shchedryk, Leontovych, 1916) is for hurry and trouble.
The parts of one carol always run in step, so the game can change who is playing without a seam."""
from kit import *

V, C = 'VSCO-2-CE/', 'VCSL/'
ST, MB = C + 'Idiophones/Struck Idiophones/', C + 'Membranophones/Struck Membranophones/'
glock, piano, chime, tubular = Inst('glock', octave=1), Inst('piano', octave=1), Inst('chime', octave=1), Inst('tubular', '_p', octave=1)
harp = Inst(C + 'Chordophones/Composite Chordophones/Folk Harp', 'v2')
marimba = Inst(ST + 'Marimba', 'med|soft')
cello, trem, pizz = Inst(V + 'Strings/Cello Section/susvib', 'v1'), Inst(V + 'Strings/Cello Section/trem', 'v1'), Inst(V + 'Strings/Cello Section/pizzT', 'v1')
bass, viola, violin, flute = Inst(V + 'Strings/Solo Contrabass/SusVib', 'v1'), Inst(V + 'Strings/Viola Section/susvib', 'v1'), Inst(V + 'Strings/Violin Section/susVib', 'v1'), Inst(V + 'Woodwinds/Flute/susvib')


def kitpiece(folder, pick):
    d = where(os.path.join('inst', folder))
    fs = [os.path.join('inst', folder, f) for f in sorted(os.listdir(d)) if re.search(pick, f)]
    assert fs, (folder, pick)
    return lambda k=[0]: (k.__setitem__(0, k[0] + 1), peak(trim(load(fs[k[0] % len(fs)])), -6))[1]


jingle, shook = kitpiece('bells', 'Hit_rr|hit_2'), kitpiece('bells', 'shake1')
bigdrum, tom, swell = kitpiece(MB + 'Bass Drum 2', 'hit_mf|hit_f'), kitpiece(MB + 'Tom 1/Mallet', 'v3'), kitpiece(ST + 'Suspended Cymbal 1', 'cresc')
claves, tick_lo = kitpiece(ST + 'Claves', 'Claves1_Hit_v1'), kitpiece(ST + 'Slit Drum', 'Lo_MedM_v2')
HALL = room(2.2, 3600, 0.02, 5)
TAIL = 4.0
human = lambda t, ms=8: max(0, t + rng.normal(0, ms / 1000))


def tune(tr, inst, notes, at, e, gain, shift=0, p=0.0, legato=None, attack=0.0, skip=0.0):
    for n, d in notes:
        x = inst.play(n + shift, None if legato is None else d * e * legato + skip, 0, 0.3)
        if skip: x = x[int(skip * SR):]
        tr.put(fade(x, attack, 0.05) if attack else x, human(at, 6), gain + rng.normal(0, 0.6), p)
        at += d * e


DECK1 = [(74, 3), (72, 1), (71, 2), (69, 2), (67, 2), (69, 2), (71, 2), (67, 2), (69, 1), (71, 1), (72, 1), (69, 1), (71, 3), (69, 1), (67, 2), (66, 2), (67, 4)]
DECK2 = [(69, 3), (71, 1), (72, 2), (69, 2), (71, 3), (72, 1), (74, 2), (69, 2), (71, 1), (73, 1), (74, 2), (76, 1), (78, 1), (79, 2), (78, 2), (76, 2), (74, 4)]
DECK3 = [(74, 3), (72, 1), (71, 2), (69, 2), (67, 2), (69, 2), (71, 2), (67, 2), (76, 1), (76, 1), (76, 1), (76, 1), (74, 3), (72, 1), (71, 2), (69, 2), (67, 4)]
G, D, Cc, A, Em = (43, 59, 62, 67), (38, 57, 62, 66), (48, 60, 64, 67), (45, 57, 61, 64), (40, 59, 64, 67)
DECKC = [G, D, G, G, D, G, D, G] * 2 + [D, D, G, D, G, A, A, D] + [G, D, G, G, Cc, G, D, G]  # one to a half bar


def deck():
    e = 0.205; half = 4 * e; loop = len(DECKC) * half
    P = {k: Track(loop + TAIL) for k in ('piano', 'pizz', 'glock', 'sleigh', 'warmth')}
    for h, c in enumerate(DECKC):
        t = h * half
        P['pizz'].put(pizz.play(c[0]), human(t), -4, -0.1)
        for n in c[1:3]: P['pizz'].put(pizz.play(n), human(t + 2 * e), -11, 0.2)
        for k, i in enumerate((1, 2, 3, 2)): P['piano'].put(filt(piano.play(c[i], e * 1.6), None, 3800), human(t + k * e), -12 - (k % 2) * 3, -0.2)
        for k in range(4): P['sleigh'].put(jingle(), human(t + k * e, 4), -9 - (k % 2) * 7, 0.35)
        if h % 2 == 0:
            for inst, n, g, p in ((cello, c[0] + 12, -10, 0.3), (viola, c[1], -13, 0.1), (violin, c[2], -16, -0.4)): P['warmth'].put(filt(inst.play(n, half * 2.05, 0.3, 0.5), 60, 3200), t, g, p)
    for i, l in enumerate((DECK1, DECK1, DECK2, DECK3)):
        at = i * 8 * half
        tune(P['glock'], glock, l, at, e, -13, 12, 0.15)
        if i != 1: tune(P['piano'], piano, l, at, e, -7, 0, 0.05, 1.3)
        else: tune(P['piano'], piano, l, at, e, -8, -12, 0.0, 1.3)
        tune(P['warmth'], flute, l, at, e, -13, 0, -0.2, 0.95, 0.03)
    for k, amt, loud in (('piano', 0.25, -23), ('pizz', 0.2, -24), ('glock', 0.35, -27), ('sleigh', 0.2, -31), ('warmth', 0.35, -25)):
        save('score_' + k, wet(P[k].x, HALL, amt, False), loud, False, 128, k in ('pizz', 'glock', 'sleigh'), 'score')
    return loop


NIGHT = [(67, 1.5), (69, .5), (67, 1), (64, 3)] * 2 + [(74, 2), (74, 1), (71, 3), (72, 2), (72, 1), (67, 3)] + [(69, 2), (69, 1), (72, 1.5), (71, .5), (69, 1), (67, 1.5), (69, .5), (67, 1), (64, 3)] * 2 + [(74, 2), (74, 1), (77, 1.5), (74, .5), (71, 1), (72, 3), (76, 3), (72, 1.5), (67, .5), (64, 1), (67, 1.5), (65, .5), (62, 1), (60, 6)]
Co, Go, Fo = (36, 52, 55, 60, 64), (43, 50, 55, 59, 65), (41, 53, 57, 60, 65)
NIGHTC = [Co, Co, Go, Co, Fo, Co, Fo, Co, Go, Co, Go, Co]


def night():
    e = 0.46; bar = 6 * e; loop = 12 * bar
    P = {k: Track(loop + TAIL) for k in ('keys', 'strings', 'cello', 'chime', 'clock')}
    for b, c in enumerate(NIGHTC):
        t = b * bar
        for k, i in enumerate((0, 1, 3, 4, 3, 2)): P['keys'].put(filt(piano.play(c[i], e * 2.4), None, 2600), human(t + k * e, 10), -9 - (k > 0) * 4, -0.15 + 0.06 * i)
        for inst, n, g, p in ((bass, c[0], -9, 0.1), (cello, c[1], -12, 0.35), (viola, c[2], -13, 0.15), (violin, c[4], -17, -0.4)): P['strings'].put(filt(inst.play(n, bar * 1.05, 0.5, 0.7), 40, 3000), t, g, p)
        for k in range(6):
            P['clock'].put(claves(), human(t + k * e, 2), -21 if k % 2 else -16, 0.14 if k % 2 else -0.14)
        P['clock'].put(tick_lo(), t, -15); P['clock'].put(pizz.play(c[0] + 12), human(t, 4), -8); P['clock'].put(pizz.play(c[2]), human(t + 3 * e, 4), -12)
    tune(P['keys'], piano, NIGHT, 0, e, -8, 0, 0.05, 1.6)
    tune(P['cello'], cello, NIGHT, 0, e, -7, -12, 0.2, 1.06, 0.06, 0.2)
    tune(P['chime'], chime, NIGHT, 0, e, -9, 12, -0.1)
    for k, amt, loud in (('keys', 0.35, -23), ('strings', 0.4, -25), ('cello', 0.4, -23), ('chime', 0.45, -26), ('clock', 0.14, -25)): save('score_' + k, wet(P[k].x, HALL, amt, False), loud, False, 128, k in ('cello', 'chime', 'clock'), 'score')
    return loop


def bells():
    e = 0.19; bar = 6 * e; n = 24; loop = n * bar
    hi, lo, hit = (Track(loop + TAIL) for _ in range(3)); roots = [43, 41, 39, 38]
    for b in range(n):
        t, r, s = b * bar, roots[b % 4], b // 8
        cell = [(70, 2), (69, 1), (70, 1), (67, 2)] if s != 1 else [(74, 2), (72, 1), (74, 1), (70, 2)]
        tune(hi, harp, cell, t, e, -7, 0, -0.2); tune(hi, glock if s else chime, cell, t, e, -16, 12, 0.3); tune(hi, marimba, cell, t, e, -12, -12, 0.1)
        lo.put(filt(bass.play(r - 12, bar * 1.05, 0.1, 0.4), 32, 1500), t, -5)
        lo.put(filt(trem.play(r, bar * 1.05, 0.2, 0.3), 70, 2600), t, -11, 0.3); lo.put(filt(trem.play(r + (7 if r != 38 else 8), bar * 1.05, 0.3, 0.3), 70, 2300), t, -14, -0.3)
        if b % 8 == 0: lo.put(tubular.play(55, bar * 3, 0, 1.5), t, -15, -0.4)
        for k in (0, 2, 4): hit.put(pizz.play(r + (0, 12, 7)[k // 2]), human(t + k * e, 4), -6 - k)
        hit.put(bigdrum(), human(t, 3), -7); hit.put(tom(), human(t + 4 * e, 4), -13, -0.2)
        for k in range(6): hit.put(jingle(), human(t + k * e, 3), -17 - (k % 2) * 6, 0.35)
        if b % 8 == 7: hit.put(swell(), t, -20, 0.4)
    for k, x, amt, loud in (('ring', hi, 0.3, -24), ('low', lo, 0.32, -23), ('drive', hit, 0.2, -23)): save('score_' + k, wet(x.x, HALL, amt, False), loud, False, 128, k == 'ring', 'score')
    return loop


def stings():
    def sting(name, secs, notes, loud=-19, amt=0.4):
        t = Track(secs)
        for x, at, g, *p in notes: t.put(x, at, g, p[0] if p else None)
        save(name, fade(wet(t.x, HALL, amt, False), 0.001, 0.8), loud, True, 128, False, 'sting')
    sting('choose', 3.4, [(glock.play(79), 0, -14), (glock.play(83), 0.14, -13, 0.1), (glock.play(86), 0.28, -12, 0.2), (harp.play(55), 0.28, -8), (harp.play(74), 0.45, -11, 0.3), (pizz.play(43), 0, -5), (jingle(), 0, -14, 0.3), (jingle(), 0.28, -12, 0.3)])
    for i, n in enumerate((79, 81, 83, 86)): sting(f'vote{i + 1}', 1.4, [(glock.play(n), 0, -9), (marimba.play(n - 24), 0, -12)], -25, 0.25)
    sting('action', 3, [(bigdrum(), 0, -2), (tom(), 0, -7), (tom(), 0.28, -12), (bigdrum(), 0.56, -8), (trem.play(43, 1.6, 0.02, 0.9), 0, -10), (trem.play(38, 1.6, 0.02, 0.9), 0, -13), (jingle(), 0, -8), (jingle(), 0.28, -11), (jingle(), 0.56, -8)], -16)
    sting('ok', 4, [(harp.play(n), 0.1 * k, -7, k * 0.15 - 0.3) for k, n in enumerate((55, 62, 67, 71, 74, 79))] + [(glock.play(91), 0.62, -13, 0.3), (shook()[:int(1.4 * SR)], 0.55, -15, 0.3), (cello.play(55, 1.5, 0.3, 1.2), 0.3, -12)], -20)
    sting('fail', 4.2, [(cello.play(51, 1.0, 0.05, 0.8), 0, -7), (cello.play(50, 1.8, 0.2, 1.2), 0.8, -8), (bass.play(26 + 12, 2.6, 0.1, 1.2), 0.8, -7), (piano.play(43, 2), 0.8, -10), (bigdrum(), 0.8, -11)], -21)
    from places import one
    sting('punch', 1.2, [(one('bookClose.ogg'), 0, -4), (jingle(), 0.02, -9), (marimba.play(55), 0.02, -6)], -22, 0.15)
    # Chapter card: the sleigh arrives, and the bells say the first line.
    t = Track(8); t.put(fade(shook()[:int(2.2 * SR)], 0.4, 1.2), 0, -12, 0.2)
    tune(t, glock, DECK1[:8], 0.55, 0.2, -11, 12, 0.15); tune(t, harp, DECK1[:8], 0.55, 0.2, -6, 0, -0.15); tune(t, harp, DECK1[:8], 0.55, 0.2, -10, -12, 0.1)
    t.put(harp.play(43), 0.55, -6).put(harp.play(38), 0.55 + 16 * 0.2, -6)
    for n in (55, 62, 67): t.put(harp.play(n), 0.6 + 16 * 0.2, -10)
    t.put(glock.play(91), 0.55 + 16 * 0.2, -13).put(cello.play(43, 2.4, 0.3, 1.5), 0.55 + 14 * 0.2, -11)
    save('title', fade(wet(t.x, HALL, 0.4, False), 0.001, 1.6), -18, True, 160, False, 'sting')
    t = Track(8)
    tune(t, piano, NIGHT[:4], 0.3, 0.5, -7, 0, 0, 2.0); tune(t, chime, NIGHT[:4], 0.3, 0.5, -15, 12, 0.3)
    t.put(piano.play(48, 3), 0.3, -10).put(piano.play(55, 3), 0.3, -13).put(cello.play(48, 3.4, 0.6, 1.8), 0.5, -14).put(jingle(), 0.3, -15, 0.4).put(jingle(), 1.8, -17, 0.4)
    save('title_after', fade(wet(t.x, HALL, 0.5, False), 0.001, 2), -21, True, 128, False, 'sting')


def build():
    r = {'deck': round(deck(), 4), 'night': round(night(), 4), 'bells': round(bells(), 4)}
    stings()
    return r
