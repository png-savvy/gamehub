"""Acting. A performance is a list of keys, (second, {what: value}); every part goes to its next value on a little spring, so a
body leans into a move and settles out of it. On top of that: breath, weight, hands that beat time with the voice, blinks.
Bodies move six times a second and mouths twelve, as animators shoot 'on twos'. The words are the same as in demo/rig.js."""
import math, random; from mathutils import Vector, Matrix
import troupe as R, puppets as U, bpy
rad = math.radians; FPS = 12; V = Vector; DOWN = V((0, 0, -1))
REST = dict(at=(0, 0, 0), turn=(0,), nod=(0, 0, 0), look=(0, 0, 0), brow=(0, 0, 0), lid=None, body=(0, 0, 0), sink=(0,), aL=(.24, -.03, .62), aR=(-.24, -.03, .62), pL=(-1, 0, 0), pR=(1, 0, 0), fL=(0, 0, 0), fR=(0, 0, 0), eL=(.42, .20, .75), eR=(-.42, .20, .75), walk=(0,), feet=(0, 0), tip=(0,), roll=(0,))
SPRING = dict(lid=(22, .62), look=(30, .9), brow=(16, .62), at=(7, .9), walk=(9, 1), body=(8, .62), feet=(9, 1), tip=(7, .7), roll=(7, .7), pL=(14, .9), pR=(14, .9))
hsh = lambda n: (lambda x: x - math.floor(x))(math.sin(n * 127.1 + 311.7) * 43758.5453)
tup = lambda v: tuple(v) if hasattr(v, '__len__') else (v,)
class Perf:
    def __init__(s, p, keys, says=(), quiet='rest', gest=1., trem=0., pant=1.9, blinks=None, stare=0, carry=0, hit=None, ride=None, seed=0, show=(), speaks=None):
        """says: (start, [(from, to, mouth)], loudness 24 times a second)."""
        s.p = p; s.keys = sorted(keys, key=lambda k: k[0]); s.says = says; s.quiet = quiet; s.gest, s.trem, s.pant, s.blinks, s.stare, s.carry, s.hit, s.ride = gest, trem, pant, blinks or (), stare, carry, hit, ride; s.seed = seed or (sum(map(ord, p.who)) % 17 + 1); s.hands = ['relaxed', 'relaxed']; s.held = set(show); first = {}
        for t, k in s.keys:
            if t <= 0: first.update(k)
        s.S = {}
        for k, v in REST.items(): v = first.get(k, p.d['lids'] if v is None else v); v = tup(v); w, z = SPRING.get(k, (11, .62)); s.S[k] = [list(v), [0.] * len(v), list(v), w, z]
        s.t = 0.; s.next = 0; s.ph = s.seed * 1.; s.g = 0.; s.cur = None; s.step = -1; s.gone = False; s._apply(1e-6)
    def _apply(s, t):
        while s.next < len(s.keys) and s.keys[s.next][0] <= t:
            for n, v in s.keys[s.next][1].items():
                if n in s.S: s.S[n][2] = list(tup(v))
                elif n == 'quiet': s.quiet = v
                elif n in ('hL', 'hR'): s.hands[n == 'hR'] = v
                elif n == 'w': [s.S[c].__setitem__(3, q) for c, q in v.items()]
                elif n == 'snap': [(s.S[c].__setitem__(0, list(tup(q))), s.S[c].__setitem__(2, list(tup(q))), s.S[c].__setitem__(1, [0.] * len(tup(q)))) for c, q in v.items()]
                elif n == 'show': s.held |= set(tup(v))
                elif n == 'hide': s.held -= set(tup(v))
                elif n == 'gone': s.gone = v
                else: raise KeyError(n)
            s.next += 1
    def _run(s, t):
        dt = 1 / 48
        while s.t + dt <= t + 1e-6:
            s.t += dt; s._apply(s.t); s.ph += dt * s.S['walk'][0][0]
            for x, v, to, w, z in s.S.values():
                for i in range(len(x)): v[i] += ((to[i] - x[i]) * w * w - 2 * z * w * v[i]) * dt; x[i] += v[i] * dt
    def mouth(s, t):
        for t0, syl, env in s.says:
            for a, b, v in syl:
                if t0 + a <= t < t0 + b: return v
        return s.quiet
    def state(s, frame):
        """What the puppet looks like in this picture."""
        two = frame // 2
        if two != s.step: s.step = two; s._run(two * 2 / FPS); s.cur = s._pose(two * 2 / FPS)
        return dict(s.cur, m=s.mouth((frame + .3) / FPS))
    def _pose(s, t):
        X = lambda k: s.S[k][0]; T = s.p.T; q = t + s.seed * 1.7; loud = 0
        for t0, syl, env in s.says:
            i = int((t - t0) * 24)
            if 0 <= i < len(env): loud = max(loud, *env[i:i + 3])
        s.g += (loud - s.g) * .7; g = s.g * s.gest; sn = math.sin; wave = g * (sn(q * 6.1) * .6 + sn(q * 10.3 + 1) * .4); br = sn(q * s.pant); tr = lambda n: (hsh(round(t * 6) * 7 + n + s.seed * 31) - .5) * s.trem; boil = lambda n: (hsh(round(t * 6) * 3 + n * 11 + s.seed * 5) - .5) * .5
        at = V(X('at')); turn = X('turn')[0]
        if s.ride: r = s.ride(t); at = V((r[0], r[1], at.z)); turn += r[2] if len(r) > 2 else 0
        wk = abs(X('walk')[0]); st = min(1, wk / 9); run = max(0, wk - 9) / 6; ph = s.ph; sink = X('sink')[0] + br * .004 + (.02 + .03 * run) * st - abs(sn(ph)) * (.03 + .05 * run) * st; b = X('body'); hz = .64 * T; hip = V((sn(q * .9) * .008 + sn(ph) * .02 * st, 0, hz - sink)); rot = (b[0] + br * .5 + g * 1.2 + 10 * run + tr(1) * .7, b[1] + wave * 1.6 + sn(q * .9 + 1) * .7 + sn(ph) * 2.2 * st, b[2] + wave * 2 + math.cos(ph) * 7 * st)
        n = X('nod'); neck = (-(n[0] - g * 2.5 + sn(q * 8.2) * g * 2.2 + (b[0] + 10 * run) * .4 + tr(2) + boil(1)), n[2] + sn(q * 1.3) * .8 + wave * 1.6 + tr(3) + boil(2), n[1] + sn(q * .7) * 1.1 + wave * 2 + tr(4) + boil(3))
        lk = X('look'); sac = (hsh(math.floor(t * 1.4) + s.seed) - .5) * 3; per = 2.6 + s.seed * .13; k = round(t * 6); blink = (not s.stare and k % round(per * 6) == round(s.seed * .9) % round(per * 6)) or any(round(x * 6) == k for x in s.blinks); l = X('lid'); six = lambda v: 4 * round(v / 4); lid = (-18, -20, six(l[2])) if blink else (six(l[0] + g * 5), six(l[1]), six(l[2])); w = X('brow'); brow = (w[0] + g * 4, w[1], w[2])
        d = s.p.d; A, F = .275 * T, .235 * T + .012; Z = lambda z: hz + (z - .64) * T; arms = []
        for i, c in enumerate('LR'):
            sx = 1 if i == 0 else -1; sh = V((sx * (d['shoulders'] - .005) * .98, .012, s.p.sz - .032 + br * .004)); p = X('a' + c); W = V((p[0], p[1], Z(p[2]))); wide = max(0, d['belly']) * 1.2; W.y -= wide * .8; W.x += wave * .022 * sx + tr(5 + i) * .006 + sx * (wide * .4); W.z += abs(wave) * .035 * (.6 if i else 1) + tr(7 + i) * .006; W.y -= g * .03
            if st > .05: sw = sn(ph) * sx * st * (0 if s.carry else 1); W.y -= sw * (.16 + .10 * run); W.z += max(0, sw) * .10 + .22 * run * (0 if s.carry else 1)
            if s.hit: k_ = s.hit(t, i); W.y += k_ * .17; W.z += k_ * .05
            v = W - sh; L = v.length; mx = A + F - .004
            if L > mx: v *= mx / L; L = mx; W = sh + v
            v /= L; e = X('e' + c); po = V((e[0], e[1], Z(e[2]))) - sh; po = (po - v * po.dot(v)).normalized(); x = (L * L + A * A - F * F) / (2 * L); E = sh + v * x + po * math.sqrt(max(0, A * A - x * x)); fd = (W - E).normalized(); hd = (fd + V(X('f' + c))).normalized(); pa = X('p' + c); arms.append((tuple(sh), tuple(E), tuple(W), tuple(hd), tuple(pa), s.hands[i]))
        l1, l2 = .30 * T, .29 * T; lx = .072 * d['shoulders'] / .155; legs = []; ft_ = X('feet')
        for i, sx in enumerate((1, -1)):
            p = ph + (0 if sx > 0 else math.pi); hp = V((hip.x + lx * sx, 0, hip.z)); ft = V((lx * 1.22 * sx + ft_[1] * sx, math.cos(p) * (.20 + .16 * run) * -st + ft_[0], .052 + max(0, sn(p)) * (.09 + .16 * run) * st)); v = ft - hp; L = v.length; mx = l1 + l2 - .002
            if L > mx: v *= mx / L; L = mx
            v /= L; po = V((.1 * sx, -1, .1)); po = (po - v * po.dot(v)).normalized(); x = (L * L + l1 * l1 - l2 * l2) / (2 * L); Kn = hp + v * x + po * math.sqrt(max(0, l1 * l1 - x * x)); an = hp + v * L; legs.append((tuple(hp), tuple(Kn), tuple(an), max(0, sn(p)) * -.5 * st))
        rd = lambda v, n=3: tuple(rd(y, n) if isinstance(y, tuple) else y if isinstance(y, str) else round(y, n) for y in v)
        return dict(at=rd(tuple(at)), turn=round(turn, 1), tip=round(X('tip')[0], 1), roll=round(X('roll')[0], 1), hip=rd(tuple(hip)), rot=rd(rot, 1), neck=rd(neck, 1), look=rd((lk[0] + sac, lk[1], lk[2]), 1), lid=lid, brow=rd(brow, 1), arms=rd(tuple(arms)), legs=rd(tuple(legs)), held=tuple(sorted(s.held)), gone=s.gone)
FALL = dict(M='E', F='E', L='E', U='O', I='E')
def put(p, st):
    """Set a puppet to a state."""
    p.show(not st['gone'])
    if st['gone']: return
    p.root.location = st['at']; p.root.rotation_euler = (rad(st['tip']), rad(st['roll']), rad(st['turn'])); p.hip.location = st['hip']; p.hip.rotation_euler = [rad(v) for v in st['rot']]; p.neck.rotation_euler = [rad(v) for v in st['neck']]; p.look(*st['look']); p.brow(*st['brow']); p.lid(*st['lid']); m = st['m']; p.mouth(m if m in p.mouths else FALL.get(m, 'rest'))
    for i, (sh, E, W, hd, pa, hand) in enumerate(st['arms']):
        L = p.limbs[i]; sh, E, W = V(sh), V(E), V(W); L['up'].location = sh; L['up'].rotation_quaternion = DOWN.rotation_difference((E - sh).normalized()); L['fo'].location = E; L['fo'].rotation_quaternion = DOWN.rotation_difference((W - E).normalized()); o = L['hands'][hand]; hd = V(hd); pa = V(pa); pa = pa if abs(pa.normalized().dot(hd)) < .985 else pa + V((.2, -.3, .4)); qn = U.rot_from(hd, pa).to_quaternion()
        for q in L['hands'].values(): q.location = W; q.rotation_quaternion = qn
        L['grip'].location = W; L['grip'].rotation_quaternion = qn; p.hand(i, hand)
    for L, (hp, kn, an, toe) in zip(p.limbs, st['legs']):
        if not L['thigh']: continue
        hp, kn, an = V(hp), V(kn), V(an); L['thigh'].location = hp; L['thigh'].rotation_quaternion = DOWN.rotation_difference((kn - hp).normalized()); L['shin'].location = kn; L['shin'].rotation_quaternion = DOWN.rotation_difference((an - kn).normalized()); L['shoe'].location = an - V((0, 0, .052)); L['shoe'].rotation_euler = (toe, 0, .16 if L is p.limbs[0] else -.16)
    for k, os in p.props.items():
        for o in os: o.hide_render = k not in st['held']
