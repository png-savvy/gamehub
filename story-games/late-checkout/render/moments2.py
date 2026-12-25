# The moments the second version of the night needed: how people are lost, how it ends, and what the year after looks like. Read into direct.py after moments.py.
def blackout():
    """Every light there is, on one switch, lamps and skies and all."""
    ls = [(o.data, o.data.energy) for o in bpy.data.objects if o.type == 'LIGHT']; gs = [(n.inputs['Emission Strength'], n.inputs['Emission Strength'].default_value) for m in bpy.data.materials if m.node_tree for n in [m.node_tree.nodes.get('Principled BSDF')] if n and n.inputs['Emission Strength'].default_value > 0 and (n.inputs['Emission Color'].is_linked or max(n.inputs['Emission Color'].default_value[:3]) > .05)]; bg = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1]; w0 = bg.default_value
    def go(k):
        for d, e in ls: d.energy = e * k
        for i, e in gs: i.default_value = e * k
        bg.default_value = w0 * k
    return go
def ending(sh, t0, t1, more=None):
    """The picture goes out between t0 and t1."""
    sw = blackout(); sh.full = True; sh.tick = lambda t: (round(1 - ez((t - t0) / (t1 - t0)), 2), round(t, 2) if more else 0)
    def ap(x): (more and more(x[1])), sw(max(.0, x[0]))
    sh.apply = ap; return sh
def face(m, cam): return math.degrees(math.atan2(cam[0] - m[0], -(cam[1] - m[1])))
def crowd(sh, paths, T0, T1, cam=None, quiet='smile', hands=1, seed=3, first=0, walk=4.2, turn=None):
    """The nine guests, each going from one place to another. paths: ((x, y), (x, y))."""
    r = random.Random(seed); out = []
    for i, (a, b_) in enumerate(paths[:9 - first]):
        n = 20 + first + i; w = f'guest{n}'; U.CAST.get(w) or U.guest(n, n not in (21, 25, 27)); q = turn if turn is not None else face(b_, cam) if cam else math.degrees(math.atan2(b_[0] - a[0], -(b_[1] - a[1]))); d0 = r.uniform(0, .25); h = r.random() < hands; ang = q + r.uniform(-7, 7)
        k = dict(down, turn=0, walk=walk, nod=(-3 + r.uniform(-4, 4), r.uniform(-6, 6), r.uniform(-9, 9)), lid=(34, -30, 4), brow=(8, 4, 0)); h and k.update(aR=(-.16, -.42, 1.0 + r.uniform(-.1, .1)), pR=UP, hR=r.choice(('open', 'claw')), **(dict(aL=(.18, -.36, .96), pL=UP, hL='open') if r.random() < .5 else {}))
        ride = lambda t, a=a, b_=b_, ang=ang, d0=d0: (lambda u: (a[0] + (b_[0] - a[0]) * u, a[1] + (b_[1] - a[1]) * u, ang))(max(0, min(1, (t - T0 - d0) / (T1 - T0 - d0))))
        out.append(act(w, [(0, k), (T1, dict(walk=0))], sh, quiet, ride=ride, carry=1, stare=1, pant=.9, seed=i + 2))
    return out
# ---------------------------------------------------------------- have a glass of water
POUR = dict(manage='dennis', stare='guest', miami='dee', refuse='mom', over='pruitt', home='halloranx')
@moment('glassin')
def _(b, place):
    """The last thing you see, whoever is holding it."""
    n = b['node']; T = b['len']; sh = Shot(T, place)
    if n == 'fin_open': # nobody is holding this one. It is already on your own table
        give_ = goods('tumbler')[0]; give_.scale = (1.35,) * 3; give_.location = (.10, 1.12, .745 + .055 * 1.35); G.camera((.02, .36, .96), (.10, 1.14, .82), 42, 2.6, (.10, 1.12, .82), -1.5); act('dee', [(0, dict(SIT, at=(.10, 2.02, 0), turn=0, nod=(-10, 0, 0), look=(0, -14, 0), brow=(10, 18, 0))), (1.6, dict(nod=(2, 0, 7), look=(0, 0, 0), lid=(30, -28, 0), brow=(4, 2, 0), quiet='smile', w=dict(nod=4)))], sh, 'rest', stare=1); return ending(sh, T - 1.5, T - .3, place['fall'])
    w = POUR[n]; m = dict(manage=(0, 1.40, 0), stare=(.04, 1.02, 0)).get(n, (.20, 1.55, 0)); h = 1.07 * U.CAST[w]['tall'] + .22; cam = (m[0] - .03, m[1] - 1.02, min(1.46, h + .02)); p = actor(w); give(p, 'tumbler', 1, (0, -.012, .0), plumb=True); hy = 1.0 / U.CAST[w]['tall']
    act(w, [(0, dict(down, at=(m[0], m[1] + (.25 if n != 'stare' else 0), 0), turn=0, walk=3 if n != 'stare' else 0, nod=(-3, 0, 4), look=(0, 0, 0), aR=(-.13, -.33, .98), pR=LEFT, hR='grip', aL=(.06, -.29, .94), pL=UP, hL='open')), (.05, dict(at=(m[0], m[1], 0), w=dict(at=2.5))), (.8, dict(walk=0)), (1.0, dict(aR=(-.05, -.47, 1.04), nod=(-3, 0, 11), quiet='smile', w=dict(aR=4, nod=3), eR=(-.5, .1, .8))), (2.2, dict(aR=(-.015, -.51, 1.10), quiet='grin' if n not in ('home', 'miami') else 'smile', nod=(-1, 0, 14)))], sh, 'smile', stare=1, pant=.8, show=('tumbler',))
    if n == 'stare': guests(place, [(-.55, 1.42, 0), (.50, 1.36, 0), (-.95, 1.62, 0), (.95, 1.62, 0), (0, 1.75, 0)], sh=sh, seed=8)
    elif n == 'manage': guests(place, [(-.55, 2.3, 4), (.55, 2.2, -6), (-.15, 2.9, 0), (.35, 3.2, 0), (-.7, 3.4, 0), (.75, 3.5, 0)], sh=sh, seed=4)
    elif n != 'miami': guests(place, [(-.75, 2.2, 12), (.95, 2.3, -14), (-.25, 2.8, 4), (.55, 3.0, -4), (-1.2, 3.1, 16), (1.35, 3.2, -16), (.15, 3.7, 0)], sh=sh, seed=4)
    G.camera(cam, (m[0] - .01, m[1], h - .13), 33, 2.6, (m[0], m[1] - .42, h - .1), 1.5); keylight(b['set'], m, h, 1, 1.0); light('AREA', (m[0] + .5, m[1] - .9, h - .35), (m[0], m[1] - .4, h - .1), 5, (.8, .95, 1), .15); return ending(sh, T - 1.25, T - .3)
@moment('helpers')
def _(b, place):
    sh = Shot(b['len'], place); place['trolley'].location = (.84, 7.5, 0); halllight(); light('AREA', (0, 8.8, 2.2), (0, 5, .8), 110, (.2, .95, .5), .8); light('AREA', (-.4, 1.6, 2.3), (0, 3.6, 1.0), 46, WARM, .5); cam = (-.08, -.95, 1.42); act('dennis', [(0, dict(down, at=(-.05, 2.6, 0), turn=2, aL=(.07, -.28, .84), aR=(-.06, -.28, .88), pL=IN, pR=IN, nod=(-7, 0, 8), look=(0, 0, -5))), (1.5, dict(nod=(-3, 0, 14), quiet='smile', at=(-.05, 2.05, 0), walk=3, w=dict(at=1.6)))], sh, 'sad', stare=1)
    act('pruitt', [(0, dict(at=(.42, 6.4, 0), turn=-3, walk=4, w=dict(at=.75), aL=(.05, -.28, .96), aR=(-.05, -.28, .94), pL=RIGHT, pR=LEFT)), (.03, dict(at=(.46, 3.0, 0)))], sh, 'smile', carry=1, stare=1); act('chef', [(0, dict(at=(-.52, 7.2, 0), turn=3, walk=4, w=dict(at=.8), aL=(.24, -.40, 1.0), aR=(-.24, -.40, 1.0), pL=UP, pR=UP, hL='open', hR='open')), (.03, dict(at=(-.55, 3.5, 0)))], sh, 'grin', carry=1, stare=1)
    crowd(sh, [((x, y), (x * .9, y - 3.1)) for x, y in ((.05, 7.4), (.70, 7.9), (-.35, 8.4), (.30, 8.8), (-.80, 9.0), (.75, 9.5), (-.1, 9.8), (-.6, 10.3), (.35, 10.6))], 0, b['len'] + .6, cam, seed=5); G.camera(cam, (.0, 3.4, 1.10), 34, 2.8, (0, 2.4, 1.2), 1.5); return sh
# ---------------------------------------------------------------- Toby, three ways
@moment('tidy')
def _(b, place):
    """He is there; a sheet comes down; there is a neat pile of washing."""
    T = b['len']; sh = Shot(T, place); ln = K.cloth('rough_linen', (.96, .93, .86), .30, .5, grey=.6); x, y = -.42, 1.30; act('toby', [(0, dict(at=(x, y, 0), turn=8, sink=.36, feet=(.10, .06), body=(16, 0, 0), nod=(-16, 0, 0), look=(0, -14, 0), aL=(.13, -.40, .66), aR=(-.13, -.42, .68), pL=FLOOR, pR=FLOOR, brow=(12, 20, 0))), (.75, dict(body=(2, 0, 0), nod=(8, 40, 0), look=(20, 8, 0), lid=(60, -54, 6), quiet='O', w=dict(nod=9))), (1.25, dict(quiet='scream', aL=(.30, -.2, 1.2), aR=(-.30, -.2, 1.2), hL='open', hR='open')), (1.62, dict(gone=True))], sh, 'rest', trem=1); page = goods('page')[0]; page.location = (x - .30, y - .42, .02); page.rotation_euler = (-math.pi / 2 + .1, 0, .5)
    act('pruitt', [(0, dict(at=(x + .02, y + .78, 0), turn=-2, nod=(-12, 0, 6), look=(0, -8, 0), aL=(.40, -.20, 1.44), aR=(-.40, -.20, 1.44), pL=OUT, pR=OUT, hL='grip', hR='grip')), (1.35, dict(aL=(.36, -.50, .80), aR=(-.36, -.50, .80), body=(18, 0, 0), w=dict(aL=13, aR=13))), (2.0, dict(aL=(.20, -.46, .70), aR=(-.20, -.46, .70), pL=FLOOR, pR=FLOOR, hL='flat', hR='flat', body=(24, 0, 0)))] + [(2.25 + i * .22, dict(aL=(.20 - .03 * (i % 2), -.46, .66 - .02 * i), aR=(-.20 + .03 * (i % 2), -.46, .70 - .02 * i))) for i in range(5)] + [(3.45, dict(body=(0, 0, 0), aL=(.03, -.26, 1.0), aR=(-.03, -.27, .98), pL=RIGHT, pR=LEFT, hL='relaxed', hR='relaxed', nod=(-7, 0, 14), look=(0, -4, 0), quiet='grin'))], sh, 'smile', stare=1)
    up = L.curtain(x - .42, x + .42, y + .52, 1.30, ln, 6, .55); lump = L.sculpt(lambda P: S_.smin(S_.ell(P, (0, 0, .30), (.24, .22, .42)), S_.ell(P, (0, 0, .02), (.40, .36, .10)), .16) + .014 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 9) * np.clip(.6 - P[..., 2], 0, 1) + S_.lumps(P, .008, 14, 3), ln, (-.50, -.46, -.05), (.50, .46, .78), .013, (x, y, .02)); fold = L.towelpile((x, y, 0), 4, 7, .44, .34); sh.movers = [up, lump] + fold; sh.tick = lambda t: round(t, 2)
    for o in [up]: o.rotation_mode = 'XYZ'
    z0 = [o.location.z for o in fold]
    def ap(t):
        up.location = (0, -.52 * ez((t - 1.35) / .28), -.62 * ez((t - 1.40) / .24)); up.hide_render = t >= 1.62; k = max(0, t - 1.62); s = 1 - .84 * ez((k - .5) / 1.1); wob = math.sin(k * 21) * .05 * max(0, 1 - k / .9); lump.hide_render = not 1.62 <= t < 3.3; lump.scale = (1 + (1 - s) * .10, 1 + (1 - s) * .10, max(.05, s)); lump.rotation_euler = (wob, wob * 1.3, 0)
        for i, o in enumerate(fold): o.hide_render = t < 3.3
    sh.apply = ap; G.camera((-.05, -1.15, 1.34), (-.40, 1.5, .84), 34, 2.6, (x, y, .8), -1.5); light('AREA', (-1.7, -.2, 2.0), (x, y, .8), 40, (1, .70, .42), .4); light('AREA', (.9, .3, 1.5), (x, y, .8), 18, (.36, .56, 1), .5); return sh
@moment('dragged')
def _(b, place):
    sh = Shot(b['len'], place); underfour(place, sh, ('toby',)); x, y, t = place['marks']['toby']; k = PRONE(x, y, t); k.update(brow=(18, 22, 0), lid=(62, -56, 6)); act('toby', [(0, k), (.55, dict(nod=(74, 0, 0), quiet='rest', look=(0, 10, 0))), (.85, dict(quiet='scream', aL=(.26, -.12, 1.30), aR=(-.24, -.12, 1.30), hL='claw', hR='claw', at=(x, y + .16, .17), w=dict(at=9))), (1.30, dict(at=(x + .03, y + 2.9, .17), w=dict(at=4.6)))], sh, 'grit', trem=2, pant=9); act('pruitt', [(0, dict(down, at=(.12, 2.62, 0), turn=2)), (1.1, dict(walk=5, at=(.20, 4.3, 0), w=dict(at=2.2)))], sh, 'smile', carry=1); G.camera((.05, -1.45, .30), (.02, .8, .26), 34, 3.0, (0, .45, .2), 0); light('AREA', (.5, -.7, .50), (.02, .4, .22), 5, (1, .74, .46), .3); return sh
@moment('wheeled', at='dining')
def _(b, place):
    """Past the table, and through to the back."""
    T = b['len']; sh = Shot(T, place); dinelight(); tr = place['trolley'] = Z.trolley((0, 0, 0)); before = set(bpy.data.objects); k = tie(place, sh, o=(-.16, -2.05)); rope = [o for o in bpy.data.objects if o not in before]; X = lambda t: -1.35 + 1.05 * max(0, t - .35) ** 1.12; Y = .02; at = k.pop('at'); k.pop('turn')
    act('toby', [(0, dict(k, at=(0, 0, at[2]), nod=(-4, -30, 0), look=(-22, 0, 0), brow=(16, 24, 0), lid=(60, -54, 10))), (1.2, dict(nod=(4, 34, 0), look=(24, 6, 0), quiet='scream')), (2.2, dict(nod=(2, -34, 0), look=(-24, 0, 0), quiet='E'))], sh, 'grit', ride=lambda t: (X(t), Y - .03, 6), carry=1, trem=2, pant=8); act('chef', [(0, dict(at=(0, 0, 0), turn=0, walk=4.4, body=(10, 0, 0), nod=(-2, 0, 6), aL=(.20, -.50, .92), aR=(-.20, -.50, .92), hL='grip', hR='grip', pL=FLOOR, pR=FLOOR)), (1.6, dict(nod=(4, -30, 0), look=(-14, 0, 0)))], sh, 'grin', ride=lambda t: (X(t) - .88, Y + .10, 88), carry=1, stare=1)
    sh.still.append(bystander('rosalind', place, (.98, 1.10 - .2, 0), 'chef', mood='grim')) if 0 else None; sh.movers = [tr] + rope; sh.tick = lambda t: round(t, 2)
    def ap(t):
        tr.location = (X(t), Y, .004 * (int(t * 7) % 2)); tr.rotation_euler.z = (4 + 2 * S(t * 6)) * D
        for o in rope: o.location = (X(t), Y, 0)
    sh.apply = ap; G.camera((-.05, -2.25, 1.42), (.05, 1.2, .98), 31, 3.2, (0, .1, 1.0), 1); light('AREA', (-.6, -1.7, 2.1), (.2, .2, .9), 42, (1, .74, .44), .5); return sh
# ---------------------------------------------------------------- Marcus, three ways
@moment('walkoff', at='corridor4')
def _(b, place):
    b['set'] = 'corridor4'; sh = Shot(b['len'], place); place['trolley'].location = (.92, 9.5, 0); act('marcus', [(0, dict(down, turn=180, walk=5.2)), (1.55, dict(walk=1.2, body=(0, 0, -34), nod=(-2, -50, -4), look=(-22, 0, 0), brow=(12, 20, 0), aR=(-.30, -.10, 1.10), hR='open', pR=OUT, w=dict(body=5, nod=5))), (2.35, dict(walk=5.2, body=(0, 0, 0), nod=(-6, 0, 0), look=(0, 0, 0), aR=down['aR'], hR='relaxed'))], sh, 'grit', ride=lambda t: (.10 + .02 * S(t * 2), 1.6 + .95 * t - .5 * max(0, min(.8, t - 1.55)), 0)); sh.still += [bystander(w, place, (x, y, t), 'right', first=dict(nod=(-2, 0, 0), look=(0, 0, 0))) for w, x, y, t in (('dee', -.62, 1.0, 176), ('rosalind', .74, .80, 186))]
    G.camera((-.05, -1.25, 1.42), (.04, 4.0, 1.08), 34, 3, (.1, 2.6, 1.2), 1); light('AREA', (-.5, .1, 2.2), (.1, 2.2, 1.1), 40, (1, .72, .46), .4); return sh
@moment('swarmed')
def _(b, place):
    T = b['len']; sh = Shot(T, place); ballroomlight(); cx, cy = .02, 2.75; act('marcus', [(0, dict(down, at=(cx, cy, 0), turn=4, aL=(.16, -.40, .98), aR=(-.16, -.40, .98), pL=OUT, pR=OUT, hL='open', hR='open', brow=(14, 22, 0), lid=(58, -52, 6), nod=(0, 20, 0), look=(18, 0, 0))), (.9, dict(nod=(0, -34, 0), look=(-22, 0, 0), turn=-10)), (1.8, dict(nod=(4, 0, 0), look=(0, 0, 0), turn=0, quiet='E')), (2.4, dict(aL=(.20, -.10, 1.50), aR=(-.20, -.10, 1.46), nod=(14, 0, 0), quiet='scream', sink=.05)), (3.1, dict(sink=.34, w=dict(sink=5)))], sh, 'grit', trem=1.6, pant=8)
    ring = [(a, 2.1 + .25 * (i % 3)) for i, a in enumerate((25, 62, 100, 140, 180, 220, 258, 296, 334))]; crowd(sh, [((cx + r * S(a * D), cy + r * .85 * C(a * D)), (cx + .40 * S(a * D), cy + .36 * C(a * D) + (.0 if C(a * D) < 0 else .06))) for a, r in ring], .1, 2.9, None, 'smile', .9, seed=7)
    give(actor('bride'), 'bouquet', 1, (.03, -.02, .02), plumb=True); act('bride', [(0, dict(at=(-.62, .62, 0), turn=158, walk=3, w=dict(at=1.3), aL=(.04, -.27, .84), aR=(-.04, -.28, .84), pL=RIGHT, pR=LEFT, hL='grip', hR='grip')), (.05, dict(at=(-.42, 1.72, 0))), (2.4, dict(walk=0, nod=(-4, 0, 10)))], sh, 'grin', carry=1, stare=1, show=('bouquet',)); G.camera((.30, -1.45, 1.86), (.0, 3.0, 1.04), 29, 3, (cx, cy - .3, 1.2), -2); return sh
@moment('steam', at='laundry')
def _(b, place):
    """From the ironing table, looking up."""
    T = b['len']; sh = Shot(T, place); m = place['marks']['presser']; ir = place['iron']; x, y = m[0] - .02, m[1] - .10; act('presser', [(0, dict(at=(x, y, 0), turn=0, nod=(-22, 0, 5), look=(0, -12, 0), body=(10, 0, 0), aL=(.26, -.44, .98), pL=FLOOR, hL='flat', aR=(-.12, -.34, 1.26), hR='grip', pR=LEFT, lid=(22, -26, 10))), (1.0, dict(aR=(-.06, -.36, 1.30), nod=(-24, 0, -4))), (1.9, dict(aR=(-.015, -.46, 1.12), body=(20, 0, 0), w=dict(aR=4.5, body=4), quiet='smile'))], sh, 'rest', stare=1, pant=1.0); p = sh.cast[-1][0]; ps, ap = puffs((x + .02, y - .52, .92), 6, 7, .05)
    G.camera((x + .03, y - .80, .88), (x - .01, y - .02, 1.26), 26, 3.2, (x, y - .2, 1.2), 3); keylight('laundry', (x, y, 0), 1.22, 1, 1.1); sh.movers = [ir] + ps
    def more(t): bpy.context.view_layer.update(); g = p.limbs[1]['grip'].matrix_world.translation; k = ez((t - 1.7) / .7); ir.location = g + V((0, -.10, -.09)); ir.rotation_euler = ((-18 - 52 * k) * D, 0, -4 * D); ap(t)
    return ending(sh, T - 1.05, T - .25, more)
@moment('mopping')
def _(b, place): return shot(b, place, 'pruitt', (.10, 2.0, -4), (-.30, -1.85, .04), (.03, -.17), 46, side=1, k=1.15, look='front', extra=[(LEAD + cut(b)[2] - .1, dict(quiet='smile'))])
@moment('led')
def _(b, place):
    """Hand in hand, down the back stairs."""
    sh = Shot(b['len'], place); w = 'toby' if b['node'] in ('p_toby', 'st_t') else 'marcus'; place['trolley'].location = (.92, 9.8, 0); halllight(1.0); light('AREA', (0, 8.8, 2.2), (0, 5, .8), 90, (.2, .95, .5), .8); Y = lambda t: 2.0 + .92 * t; act('pruitt', [(0, dict(down, turn=180, walk=4.2, aL=(.24, -.10, .66), pL=RIGHT, hL='grip', nod=(-3, 12, 6)))], sh, 'smile', ride=lambda t: (.32, Y(t), 0), carry=1); act(w, [(0, dict(down, turn=180, walk=4.2, aR=(-.25, -.12, .62), pR=LEFT, hR='grip', body=(4, 0, 0), nod=(-6, 0, 0))), (.7, dict(body=(2, 0, -32), nod=(0, -52, -4), look=(-24, 0, 0), brow=(14, 26, 0), lid=(54, -48, 14), w=dict(body=6, nod=6), quiet='sad')), (2.9, dict(body=(4, 0, 0), nod=(-12, 0, 0), look=(0, -10, 0), w=dict(nod=4)))], sh, 'E', ride=lambda t: (-.24, Y(t) - .12, 0), carry=1, trem=1); G.camera((-.18, -.60, 1.40), (.02, 4.0, 1.04), 35, 3, (0, 3.0, 1.1), 1.5); return sh
# ---------------------------------------------------------------- hands
def hands(b, place, cold):
    """Two people, and what one hand can tell another."""
    sh = Shot(b['len'], place); y = 1.75; dk, rk = (-.41, y, 72), (.41, y, -74); act('dee', [(0, dict(down, at=(dk[0], dk[1], 0), turn=dk[2], nod=(-10, 0, 3), look=(0, -12, 0), brow=(8, 18, 0), aR=(-.08, -.30, .86), hR='open', pR=UP)), (.55, dict(aR=(-.03, -.36, .92))), (1.25, dict(brow=(18, 20, 0) if cold else (14, 24, 0), lid=(56, -48, 6), nod=(-3, 0, 2), look=(0, 2, 0), body=(-4, 0, 0) if cold else (3, 0, 0), quiet='rest' if cold else 'A', w=dict(nod=8))), (1.9, dict(aL=(.06, -.36, .98), pL=FLOOR, hL='relaxed', brow=(10, 26, 0) if cold else (13, 24, 0), quiet='sad' if cold else 'grin', body=(4, 0, 0)))], sh, 'rest', trem=.4); act('rosalind', [(0, dict(down, at=(rk[0], rk[1], 0), turn=rk[2], nod=(-8, 0, 5), look=(0, -10, 0), aL=(.10, -.26, .84), hL='relaxed', pL=FLOOR)), (.45, dict(aL=(.03, -.36, .95))), (1.6, dict(nod=(-2, 0, 8), look=(0, 3, 0), brow=(9, 22, 0) if cold else (14, 18, 0), quiet='smile')), (2.4, dict(nod=(-13, 6, 6), look=(4, -12, 0)) if cold else dict(quiet='grin', nod=(4, 0, 8)))], sh, 'rest'); G.camera((.05, -.35, 1.24), (.0, 1.85, 1.10), 42, 2.6, (.05, 1.62, 1.1), 1); s = b['set']; q, w, g, bl = KEY[s]; light('AREA', (-.9, .3, 1.9), (0, y, 1.1), 26 * q, w, .35); light('AREA', (.9, .5, 1.0), (0, y, 1.05), 11 * q, g, .35); light('AREA', (.5, 3.1, 2.2), (0, y, 1.2), 34 * q, bl, .4); return sh
@moment('coldhand')
def _(b, place): return hands(b, place, 1)
@moment('warmhand')
def _(b, place): return hands(b, place, 0)
@moment('stayed')
def _(b, place):
    """They go on without him. The light down here is on a timer."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.86, 6.8, 0); act('marcus' if b['node'] == 'blame_m' else 'toby', [(0, dict(down, at=(.02, 3.3, 0), turn=2, nod=(-2, 0, 4), look=(0, 0, 0), brow=(11, 25, 0), lid=(42, -38, 14), aR=(-.22, -.22, 1.16), hR='open', pR=OUT, fR=(0, 0, 1.6))), (.5, dict(aR=(-.28, -.22, 1.16))), (.85, dict(aR=(-.19, -.22, 1.16))), (1.2, dict(aR=(-.27, -.22, 1.14))), (1.7, dict(aR=(-.06, -.27, .90), aL=(.06, -.27, .92), pR=IN, pL=IN, hR='relaxed', fR=(0, 0, 0), nod=(-13, 0, 6), look=(0, -12, 0), quiet='sad'))], sh, 'smile', trem=.5); light('AREA', (-.3, 1.7, 2.3), (0, 3.3, 1.1), 46, (1, .72, .46), .4); light('AREA', (0, 6.6, 2.2), (0, 3.4, 1.0), 40, (.2, .9, .5), .6); G.camera((-.12, -.75, 1.42), (.02, 3.6, 1.06), 40, 3, (0, 3.2, 1.2), 0); sw = blackout(); sh.full = True; sh.tick = lambda t: .25 if 2.45 < t < 2.6 else 1. if t < 2.95 else .10 if t < 3.15 else .45 if t < 3.3 else 0.; sh.apply = sw; return sh
# ---------------------------------------------------------------- the spa: two ways to fetch a key
@moment('wade')
def _(b, place): sh = Shot(b['len'], place); bathers(place, sh); give(actor('dennis'), 'keys', 1, (0, -.02, -.02), plumb=True); act('dennis', [(0, dict(at=(0, 0, -.74), turn=0, walk=3.6, aL=(.32, -.28, .94), hL='open', pL=FLOOR, aR=(-.20, -.34, 1.02), hR='grip', pR=OUT, nod=(-10, 0, 8), look=(0, -12, -5))), (1.0, dict(aR=(-.18, -.34, 1.34), nod=(4, 0, 9), look=(0, 0, -5), quiet='grin', brow=(14, 18, 0)))], sh, 'smile', ride=lambda t: (.55 - .16 * t, 3.75 - .42 * t, 4), carry=1, stare=1, show=('keys',)); place['lounger'].location.x = 2.6; G.camera((-.45, -.35, 1.32), (.18, 2.9, .72), 36, 2.8, (.2, 2.7, .8), 1.5); light('AREA', (-.9, .9, 2.0), (.1, 2.7, .8), 44, (1, .8, .6), .4); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: flow(place, t * .16); return sh
@moment('reachin')
def _(b, place):
    sh = Shot(b['len'], place); bathers(place, sh); give(actor('dee'), 'keys', 1, (0, -.02, -.02), plumb=True); place['lounger'].location.x = 2.6; act('dee', [(0, dict(at=(-.62, 1.52, 0), turn=96, sink=.40, feet=(.12, .08), body=(26, 0, 0), nod=(-16, 0, 0), look=(0, -14, 0), aL=(.22, -.30, .50), pL=FLOOR, hL='flat', aR=(-.16, -.40, .56), pR=FLOOR, hR='open', brow=(6, 16, 0), eR=(-.7, .1, .9))), (.55, dict(body=(48, -10, 0), aR=(-.26, -.46, .12), nod=(6, 0, 0), quiet='grit', w=dict(body=7, aR=9))), (1.45, dict(aR=(-.24, -.46, .16))), (1.75, dict(show='keys', hR='grip', body=(12, 0, 0), aR=(-.20, -.40, 1.02), nod=(4, -18, 0), look=(-12, 0, 0), quiet='grin', brow=(14, 18, 0), w=dict(body=8, aR=9)))], sh, 'grit', trem=.6); sh.still.append(bystander('rosalind', place, (-1.35, 1.30, 70), 'dee', mood='scared')) if there('rosalind') else None
    G.camera((-.15, -1.10, 1.10), (-.30, 1.7, .60), 36, 2.6, (-.4, 1.4, .7), -1.5); light('AREA', (-1.2, -.4, 2.0), (-.5, 1.5, .6), 50, (1, .8, .6), .4); dr = drops(0, 22, 5); sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .12 + .2 * max(0, min(1, t - .6)))
        for o, a, v, z in dr: u = t - (1.80 if z > 3.2 else .75); q = max(0, u); o.location = (-.10 + v * .5 * C(a) * q, 1.80 + v * .4 * S(a) * q, .0 + z * .5 * q - 4.9 * q * q) if 0 < u < .8 else (0, 0, -5)
    sh.apply = ap; return sh
# ---------------------------------------------------------------- where the van went
def seats(n): return dict(sip=(('vanex', 1, 'smile'), ('dee', 0, 'rest')), valet=(('gary', 1, 'grin'), ('dee', 0, 'rest')), drive=(('rosalindx', 1, 'smile'), ('dee', 0, 'rest')))[n]
def drowned(sh, n):
    for w, drv, q in seats(n): act(w, [(0, dict(VSIT, at=(.42 if drv else -.42, .78, 0), turn=-2 if drv else 3, nod=(-2 if drv else -13, 0 if drv else 14, 6 if drv else 12), look=(0, 0, 0), **(dict(aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip') if drv else dict(lid=(-6, -22, 4), aL=(.22, -.30, .92), aR=(-.20, -.34, .98), hL='open', hR='open')))), (1.2, dict(nod=(-1 if drv else -9, -5 if drv else 18, 8 if drv else 9), w=dict(nod=1.2), **({} if drv else dict(aL=(.24, -.30, .98), aR=(-.22, -.32, .92))))), (3.0, dict(nod=(-3 if drv else -13, 3 if drv else 13, 5 if drv else 13)))], sh, q, stare=1, pant=.01, gest=0)
def deep(sh, place, T):
    g = random.Random(6); bl = [(ball((0, 0, -9), g.uniform(.012, .042), place['bubble']), g.uniform(-.75, .75), g.uniform(-.1, 1.6), g.uniform(0, 1), g.uniform(.5, .9)) for _ in range(30)]; hl = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SPOT']; e = [o.data.energy for o in hl]; sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        for o, x, y, p_, v in bl: u = (t * v * .30 + p_) % 1; o.location = (x + .05 * S(t * 4 + p_ * 20), y, 1.55 + 2.6 * u); o.scale = (1 + .5 * u, 1 + .5 * u, .8 + .4 * u)
        for o, a in place['weed']: o.rotation_euler = (.10 * S(t * .9 + a), .13 * S(t * .8 + a * 1.3), 0)
        lights_on(hl, e, .15 if 2.55 < t % 7 < 2.70 or 3.0 < t % 7 < 3.08 else 1)
    sh.apply = ap; return sh
def carpark(place):
    """Gary parks them all in the same row."""
    c = bpy.data.collections.new('parked'); [c.objects.link(o) for r in [o for o in bpy.data.objects if o.type == 'EMPTY' and o.name.split('.')[0] in ('shell', 'front')] for o in [r, *r.children_recursive]]
    for i, (x, y) in enumerate(((-2.75, .25), (2.75, .15), (5.5, .1), (-5.5, .2))): q = bpy.data.objects.new('parked', None); q.instance_type = 'COLLECTION'; q.instance_collection = c; bpy.context.scene.collection.objects.link(q); q.location = (x, y, -.05 - .03 * (i % 2)); q.rotation_euler.z = (1.5 - i) * .02
    ln = K.paint((.70, .72, .60), .7, 0); [box((x, .4, .075), (.07, 4.6, .02), ln, bevel=0) for x in (-4.1, -1.37, 1.37, 4.1)]
@moment('sunk', at='seabed')
def _(b, place):
    sh = Shot(b['len'], place); n = b['node']; drowned(sh, n); n == 'valet' and carpark(place)
    if n == 'valet': G.camera((-.9, -6.3, 2.25), (.0, .6, 1.02), 30, 5, (0, -.6, 1), 0)
    else: G.camera((-2.0 if n == 'sip' else 1.9, -4.7, 1.25), (.05, .3, 1.12), 35, 4, (0, -.3, 1.1), 3 if n == 'sip' else -3)
    return deep(sh, place, b['len'])
@moment('sunk2', at='seabed')
def _(b, place):
    sh = Shot(length(b) + .8, place); n = b['node']; drowned(sh, n)
    if n == 'valet': carpark(place); G.camera((3.6, -5.2, 3.4), (.2, .6, .7), 32, 5, (0, 0, 1), -2)
    elif n == 'sip': G.camera((.20, -1.85, 1.34), (.36, .8, 1.20), 44, 2.4, (.42, .62, 1.25), 2)
    else: G.camera((-.05, 1.62, 1.52), (-.02, -.4, .98), 25, 2.8, (-.1, .1, .95), -2); light('AREA', (-.1, .35, 1.75), (0, -.6, .9), 9, (.35, 1, .85), .5); light('POINT', (.02, -.52, 1.02), None, 1.2, (1, .60, .22), .03) # from the back seat: the dial is still lit
    return deep(sh, place, sh.T)
@moment('swerve', at='van')
def _(b, place):
    b['set'] = 'van'; T = b['len']; sh = Shot(T, place); place['marks'].update(SEAT['drive']); act('dee', [(0, dict(VSIT, at=(.42, .78, 0), turn=-2, aL=(.14, -.52, .80), aR=(-.14, -.52, .80), hL='grip', hR='grip', nod=(0, -30, 0), look=(-20, 0, 0), brow=(16, 24, 0), lid=(60, -54, 6))), (.45, dict(nod=(4, 0, 0), look=(0, 0, 0), quiet='scream')), (.8, dict(at=(.50, .70, 0), body=(6, -16, 0), nod=(8, 14, 14), w=dict(at=9, body=9)))], sh, 'E', trem=2, pant=9); act('rosalind', [(0, dict(VSIT, at=(-.42, .78, 0), turn=3, nod=(-4, 26, 8), look=(18, 0, 0), lid=(26, -28, 0))), (.18, dict(at=(-.22, .72, 0), turn=26, body=(20, 14, 0), aL=(.20, -.50, .90), hL='grip', pL=FLOOR, w=dict(at=8, aL=12, body=8), nod=(0, 0, 10), look=(0, 0, 0)))], sh, 'smile', stare=1); G.camera((-.05, -1.42, 1.36), (.02, 1.0, 1.10), 36, 2.6, (.2, .7, 1.2), 1); cam = bpy.context.scene.camera; r0 = cam.rotation_euler.copy(); c0 = cam.location.copy(); keylight('van', (.2, .78, 0), 1.25, 1, .9); wh = place['wheel']
    def more(t): k = ez((t - .35) / .7); q = random.Random(int(t * 6)); cam.rotation_euler = r0.copy(); cam.rotation_euler.rotate_axis('Z', -22 * k * D); s = .035 * k; cam.location = c0 + V((q.uniform(-s, s), 0, q.uniform(-s, s))); wh.rotation_euler.z = -1.9 * k
    return ending(sh, 1.65, 2.05, more)
# ---------------------------------------------------------------- the lobby closes in, or empties
@moment('crowdin')
def _(b, place):
    T = b['len']; sh = Shot(T, place); n = b['node']; cam = (.22, -.75, 1.44); dawnlight(); light('AREA', (.1, -1.2, 2.2), (.2, .9, 1.2), 34, (1, .74, .52), .5); lead = dict(refuse=(('mom', -.02, .62), ('dad', .52, .72)), over=(('pruitt', .20, .60), ('chef', .92, 1.0)), push=(('halloranx', .20, .62),)).get(n, (('pruitt', .20, .60), ('deex' if n in ('who', 'ring') else 'chef', .92, 1.0)))
    for i, (w, x, y) in enumerate(lead): act(w, [(0, dict(down, turn=0, walk=3.4, nod=(-4, 0, 6 * (-1) ** i), look=(0, 0, 0), aL=(.14, -.36, .96), aR=(-.14, -.36, .96), pL=UP, pR=UP, hL='open', hR='open')), (2.9, dict(walk=0, quiet='grin' if w != 'halloranx' else 'smile', nod=(-2, 0, 11 * (-1) ** i)))], sh, 'smile', ride=lambda t, x=x, y=y: (x, y + 1.3 * (1 - ez(t / 3.1)), face((x, y), cam) * .8), carry=1, stare=1)
    crowd(sh, [((x0, y0), (x1, y1)) for x0, y0, x1, y1 in ((-1.7, 3.2, -.62, 1.05), (1.9, 3.3, 1.05, 1.25), (-1.0, 4.2, -.35, 1.55), (.35, 4.6, .30, 1.65), (1.5, 4.5, .85, 1.85), (-1.8, 4.6, -1.0, 1.75), (-.3, 5.3, -.05, 2.3), (1.0, 5.5, .60, 2.5), (2.2, 5.0, 1.45, 2.1))], 0, 3.3, cam, seed=11); G.camera(cam, (.22, 2.0, 1.12), 27, 2.8, (.2, .9, 1.25), -2); return sh
def doorway_out(place, wide): return G.camera((.20, 8.55 if wide else 7.62, 1.42 if wide else 1.40), (.25, 5.6, 1.16 if wide else 1.28), 34 if wide else 44, 2.6, (.25, 5.85, 1.3), 1)
def hold_the_door(place, sh):
    n0 = set(bpy.data.objects); light('AREA', (-1.3, 7.7, 2.3), (.65, 5.8, 1.35), 46, (1, .70, .46), .5); light('AREA', (2.4, 7.5, 1.5), (.65, 5.8, 1.35), 20, (.50, .60, 1), .5); light('AREA', (.5, 4.6, 2.7), (.6, 5.5, 1.3), 34, (1, .66, .38), .5); pane = K.thin((.96, .97, .95), -.02)
    for o in set(bpy.data.objects) - n0: o.visible_glossy = False
    for h in place['leaves']:
        for o in h.children_recursive:
            if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('glass'): o.data.materials[0] = pane
@moment('holddoor')
def _(b, place):
    """From outside, looking back. Three hundredweight of door, and a man of sixty-eight."""
    T = b['len']; sh = Shot(T, place); hold_the_door(place, sh); lv = place['leaves']; act('halloran', [(0, dict(down, at=(.25, 5.35, 0), turn=180, body=(12, 0, 0), aL=(.40, -.34, 1.10), aR=(-.40, -.34, 1.10), pL=OUT, pR=OUT, hL='grip', hR='grip', nod=(-2, 0, 0), brow=(6, 14, 0))), (1.0, dict(at=(.25, 5.62, 0), aL=(.22, -.38, 1.10), aR=(-.22, -.38, 1.10), w=dict(at=5), body=(16, 0, 0), quiet='grit')), (1.75, dict(at=(.74, 5.62, .15), aL=(.20, -.34, 1.12), aR=(-.20, -.34, 1.12), hL='flat', hR='flat', fL=(0, 0, 1.2), fR=(0, 0, 1.2), body=(8, 0, 0), nod=(-3, 30, 0), look=(16, 0, 0))), (2.7, dict(nod=(0, 0, 4), look=(0, 0, 0), quiet='smile', brow=(9, 20, 0)))], sh, 'grit', trem=1); crowd(sh, [((x0, y0), (x1, y1)) for x0, y0, x1, y1 in ((-1.1, 1.6, -.28, 5.10), (1.5, 1.8, .78, 5.12), (.2, 1.0, .25, 4.72), (-.6, .8, -.55, 4.60), (1.1, .6, 1.02, 4.62), (-.1, .2, -.10, 4.25), (.8, .1, .66, 4.2))], .2, 2.5, None, 'smile', 1, seed=9, turn=180, walk=6); doorway_out(place, 1); sh.full = True; sh.tick = lambda t: round(ez((t - .75) / .95), 2)
    def ap(u):
        for s, h in zip((-1, 1), lv): h.rotation_euler.z = math.radians(-s * 82 * (1 - u))
    sh.apply = ap; return sh
@moment('goodbye')
def _(b, place):
    sh = Shot(length(b) + .8, place); hold_the_door(place, sh); [setattr(h.rotation_euler, 'z', 0) for h in place['leaves']]; m = (.76, 5.72, 180, .17); say(b, 'halloran', place, m, sh, 'front', first=dict(aL=(.22, -.36, 1.16), aR=(-.22, -.36, 1.12), pL=OUT, pR=OUT, hL='flat', hR='flat', fL=(0, 0, 1.3), fR=(0, 0, 1.3), body=(4, 0, 0)), quiet='smile', gest='none'); crowd(sh, [((x, y), (x, y)) for x, y in ((.12, 5.20), (1.30, 5.22), (.46, 4.96), (-.32, 4.94), (1.00, 4.86), (.12, 4.42), (.74, 4.40))], 0, .1, None, 'smile', 1, seed=9, turn=180, walk=0); G.camera((.60, 7.42, 1.46), (.74, 5.7, 1.40), 48, 2.4, (.76, 5.95, 1.45), 1); return sh
@moment('leaving')
def _(b, place):
    """Two hundred cases, two hundred thank-yous."""
    T = b['len']; sh = Shot(T, place); dawnlight(); r = random.Random(4); v = .92
    def path(d): return (.24, d, 180) if d < 6.9 else (.24 + (d - 6.9) * .9, 6.9 + (d - 6.9) * .30, 180 - 62 * ez((d - 6.9) / .8))
    for i in range(9):
        n = 20 + i; w = f'guest{n}'; U.CAST.get(w) or U.guest(n, n not in (21, 25, 27)); p = actor(w); c = i % 3 != 1; c and give(p, 'case', 1, (0, 0, -.02), plumb=True); d0 = 5.6 - i * .78; ox = (-.20, .22)[i % 2]; act(w, [(0, dict(down, turn=0, walk=4.4, nod=(0, 0, r.uniform(-4, 4)), aR=(-.26, -.02, .60), hR='grip' if c else 'relaxed'))], sh, 'smile', ride=lambda t, d0=d0, ox=ox: (lambda q: (q[0] + ox, q[1], q[2]))(path(d0 + v * t)), carry=1, show=('case',) if c else (), seed=i + 1)
    sh.still.append(bystander('rosalind', place, (-1.15, 2.3, 130), 'door', first=dict(nod=(0, 0, 0)))) if there('rosalind') else None; act('dee', [(0, dict(down, at=(-1.55, 3.10, 0), turn=128, nod=(-2, 0, 0), aL=(.10, -.24, .86), pL=IN)), (3.0, dict(nod=(-12, -10, 0), look=(0, -12, 0)))], sh, 'rest', still=True); G.camera((.98, -1.75, 1.72), (.02, 4.4, 1.02), 31, 3.4, (.2, 3.0, 1.1), 1); return sh
@moment('sitdown')
def _(b, place):
    """The end of the story. It has been the same page since Tuesday."""
    sh = Shot(b['len'], place); dawnlight(); SITF = dict(sink=.46, feet=(-.42, .08)); give(actor('dad'), 'book', 1, (.11, -.05, .05), (-24, 0, 0), plumb=True); act('dad', [(0, dict(BOOK, at=(.58, 2.0, 0), turn=-6, nod=(-13, 0, 3), look=(0, -13, 0))), (.7, dict(SITF, at=(.56, 1.95, 0), w=dict(sink=4, at=4), nod=(-2, 14, 0), look=(8, -4, 0))), (2.0, dict(aL=(.14, -.34, .54), aR=(-.12, -.34, .56), pL=FLOOR, pR=FLOOR, hide='book', nod=(-14, 10, 16), lid=(4, -30, 6), w=dict(nod=2.5))), (2.9, dict(lid=(-20, -20, 0), nod=(-22, 8, 20)))], sh, 'smile', pant=1.2, show=('book',)); act('mom', [(0, dict(CLASP, at=(-.02, 2.0, 0), turn=6, nod=(-4, -10, 7), look=(-6, 0, 0))), (1.0, dict(SITF, at=(.02, 1.95, 0), w=dict(sink=4, at=4))), (1.9, dict(aL=(.16, -.34, .54), aR=(-.14, -.32, .56), pL=FLOOR, pR=FLOOR, nod=(-10, -8, -14), lid=(6, -30, 6), w=dict(nod=2.5))), (3.1, dict(lid=(-20, -20, 0), nod=(-20, -8, -19)))], sh, 'smile', pant=1.2)
    k = actor('kid'); give(k, 'rabbit', 1, (0, -.02, -.02), plumb=True); act('kid', [(0, dict(down, at=(-.66, 1.55, 0), turn=70, nod=(4, 0, 0), aR=(-.17, -.04, .60), hR='grip')), (2.2, dict(at=(-.52, 1.70, 0), walk=3, w=dict(at=2.5))), (3.0, dict(walk=0, nod=(-10, 0, 8), look=(0, -10, 0), aL=(.12, -.30, .92), pL=FLOOR, hL='relaxed'))], sh, 'rest', show=('rabbit',)); bk, _o = goods('book'); bk.location = (.40, 1.42, .03); bk.rotation_euler = (math.pi / 2, 0, .4); sh.movers = [bk]; sh.tick = lambda t: t > 2.2; sh.apply = lambda q: [setattr(o, 'hide_render', not q) for o in bk.children_recursive]
    sh.still.append(bystander('dee', place, (1.35, 2.35, -40), 'mom')); G.camera((-.12, -1.35, 1.28), (.18, 2.2, .82), 36, 2.8, (.2, 1.8, .8), 1); return sh
def atdesk(place, w, k=(), q='rest', **kw): return act(w, [(0, dict(down, at=(-2.74, 3.02, .15), turn=90, nod=(0, 0, 3), look=(0, 0, 0), aL=(.20, -.34, .93), aR=(-.20, -.34, .93), pL=FLOOR, pR=FLOOR, hL='flat', hR='flat', fL=(0, -.8, .4), fR=(0, -.8, .4)))] + list(k), kw.pop('sh'), q, **kw)
def sunbeam(e=900): light('SPOT', (2.6, 8.6, 3.4), (-1.2, 2.6, .4), e, (1, .74, .44), .25, 46, .5)
@moment('may')
def _(b, place):
    sh = Shot(b['len'], place); sunbeam(1300); give(actor('visitor'), 'briefcase', 1, (0, 0, -.02), plumb=True); act('visitor', [(0, dict(down, at=(.35, 3.7, 0), turn=-78, walk=5, w=dict(at=1.5), aR=(-.26, -.02, .60), hR='grip', nod=(6, 24, 0), look=(12, 4, 0))), (.05, dict(at=(-1.10, 3.02, 0))), (2.2, dict(walk=0, nod=(0, 0, 4), look=(0, 0, 0), turn=-88))], sh, 'smile', show=('briefcase',)); atdesk(place, 'dee', [(2.0, dict(nod=(2, 0, 7), quiet='smile'))], sh=sh); G.camera((1.05, .05, 1.62), (-1.75, 3.25, 1.18), 30, 3.4, (-1.6, 3.0, 1.2), 1); light('AREA', (-.6, .6, 2.7), (-2.0, 3.0, 1.1), 60, (1, .82, .60), .8); return sh
@moment('sunday')
def _(b, place):
    """Monday morning, both ways round."""
    sh = Shot(b['len'], place); sunbeam()
    if b['node'] == 'monday': # everybody is at work, and nobody blinks
        give(actor('visitor'), 'briefcase', 1, (0, 0, -.02), plumb=True); act('visitor', [(0, dict(down, at=(.25, 5.9, 0), turn=0, walk=5, w=dict(at=1.3), aR=(-.26, -.02, .60), hR='grip', nod=(0, 22, 0), look=(12, 0, 0))), (.05, dict(at=(.25, 2.9, 0))), (1.6, dict(nod=(0, -26, 0), look=(-14, 0, 0))), (2.7, dict(walk=0))], sh, 'rest', show=('briefcase',)); atdesk(place, 'deex', [(.5, dict(nod=(0, 34, 4), look=(14, 0, 0), w=dict(nod=2)))], 'smile', sh=sh, stare=1, pant=.6); spots = [(-1.05, 2.4, 62), (-1.0, 3.4, 74), (-.95, 4.4, 84), (1.55, 2.3, -62), (1.55, 3.3, -74), (1.5, 4.3, -84)]
        for i, (x, y, t) in enumerate(spots): w = f'guest{20 + i}'; U.CAST.get(w) or U.guest(20 + i, (20 + i) not in (21, 25, 27)); act(w, [(0, dict(at=(x, y, 0), turn=t, nod=(-2, 0, 0), aL=(.06, -.28, .84), aR=(-.06, -.28, .86), pL=IN, pR=IN)), (.6 + .3 * (i % 3), dict(turn=t * .55, nod=(-2, 0, 7 * (-1) ** i), w=dict(turn=1.6)))], sh, 'smile', stare=1, pant=.6, seed=i + 1)
        G.camera((.60, -1.95, 1.72), (-.05, 3.2, 1.0), 29, 3.4, (.2, 3.0, 1.1), 0); light('AREA', (-.6, -1.4, 2.6), (0, 2.6, 1), 50, (1, .80, .58), .8); return sh
    give(actor('rosalind'), 'cards', 0); atdesk(place, 'rosalind', [(0, dict(aL=(.07, -.30, 1.02), hL='grip', pL=IN, fL=(0, 0, 1.3), aR=(-.08, -.30, 1.0), hR='relaxed')), (1.0, dict(aR=(-.04, -.46, 1.02), hR='flat', pR=FLOOR)), (1.9, dict(aR=(-.12, -.30, 1.0), nod=(3, 6, 7), quiet='smile'))], 'smile', sh=sh, show=('cards',)); give(actor('dee'), 'case', 1, (0, 0, -.02), plumb=True); act('dee', [(0, dict(down, at=(-.55, 2.75, 0), turn=-84, walk=4, w=dict(at=2), aR=(-.26, -.02, .66), hR='grip')), (.05, dict(at=(-1.22, 2.95, 0))), (1.3, dict(walk=0, nod=(-3, 0, 4), quiet='smile'))], sh, 'rest', show=('case',)); G.camera((.95, .15, 1.58), (-1.65, 3.15, 1.12), 32, 3, (-1.6, 3.0, 1.2), 1); light('AREA', (-.4, .8, 2.6), (-1.8, 3.0, 1.1), 60, (1, .80, .56), .7); return sh
@moment('walkout')
def _(b, place):
    """Monday, eleven o'clock. Somebody checks out of the Belvedere Grand."""
    sh = Shot(b['len'], place); sunbeam(1500); give(actor('dee'), 'case', 1, (0, 0, -.02), plumb=True); Y = lambda t: 1.9 + 1.18 * min(t, 2.6) + (1.18 * (t - 3.7) if t > 3.7 else 0); act('dee', [(0, dict(down, turn=180, walk=5.2, aR=(-.26, -.02, .62), hR='grip')), (2.6, dict(walk=0, body=(0, 0, 30), nod=(2, 50, 4), look=(22, 0, 0), quiet='smile', w=dict(body=5, nod=5))), (3.6, dict(walk=5.2, body=(0, 0, 0), nod=(4, 0, 0), look=(0, 0, 0)))], sh, 'rest', ride=lambda t: (.16, Y(t), 0), show=('case',)); atdesk(place, 'rosalind', [(0, dict(nod=(0, 40, 4), look=(16, 0, 0))), (2.4, dict(aL=(.24, -.10, 1.36), hL='open', pL=OUT, fL=(0, 0, 1.6), quiet='smile')), (2.8, dict(aL=(.32, -.10, 1.34))), (3.2, dict(aL=(.20, -.10, 1.36))), (3.7, dict(aL=(.30, -.10, 1.34)))], sh=sh); lt = place['light']; e = [o.data.energy for o in lt]; G.camera((.55, -1.95, 1.62), (-.12, 4.2, 1.08), 29, 3.6, (.1, 3.6, 1.1), 1); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: lights_on(lt, e, 1.3 + 1.6 * ez((t - 3.4) / 1.5)); return sh
@moment('novacancy')
def _(b, place):
    """And then there was one more."""
    T = b['len']; sh = Shot(T, place); cam = (.42, -1.95, 1.66); sg = K.glow((1, .20, .16), 5); no = K.glow((1, .20, .16), 5.01); G.word('VACANCY', (.56, 6.02, 2.22), .19, sg, 0, extrude=.012); G.word('NO', (-.20, 6.02, 2.22), .19, no, 0, extrude=.012); light('AREA', (.25, 5.7, 2.2), (.25, 3.2, 1.2), 24, (1, .25, .20), .8); inp = no.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; dawnlight()
    give(actor('visitorx'), 'tumbler', 1, (0, -.012, 0), plumb=True); act('visitorx', [(0, dict(down, at=(.22, 1.75, 0), turn=-60, aR=(-.12, -.32, .98), hR='grip', pR=LEFT, nod=(-8, 0, 0), look=(0, -10, 0))), (1.3, dict(turn=0, nod=(-2, 0, 9), look=(0, 0, 0), quiet='smile', w=dict(turn=3, nod=3))), (2.6, dict(aR=(-.08, -.46, 1.06), w=dict(aR=4)))], sh, 'rest', stare=1, pant=.7, show=('tumbler',)); atdesk(place, 'deex', [(1.5, dict(nod=(0, 44, 5), look=(18, 0, 0), w=dict(nod=3)))], 'smile', sh=sh, stare=1); act('rosalindx', [(0, dict(down, at=(-.72, 1.95, 0), turn=60, aL=(.08, -.24, .84), pL=IN)), (1.7, dict(turn=14, nod=(0, 0, 8), w=dict(turn=3)))], sh, 'smile', stare=1, pant=.7)
    spots = [(-1.25, 2.9, 80), (-.45, 3.1, 70), (.45, 3.0, -70), (1.10, 2.4, -80), (1.55, 3.3, -80), (.0, 4.0, 60), (.9, 4.1, -60), (-1.0, 4.3, 70)]
    for i, (x, y, t) in enumerate(spots): w = f'guest{20 + i}'; U.CAST.get(w) or U.guest(20 + i, (20 + i) not in (21, 25, 27)); act(w, [(0, dict(down, at=(x, y, 0), turn=t, nod=(-6, 0, 0))), (1.5 + .12 * i, dict(turn=face((x, y), cam), nod=(-2, 0, 8 * (-1) ** i), w=dict(turn=4)))], sh, 'smile', stare=1, pant=.7, seed=i + 1)
    G.camera(cam, (.0, 3.2, 1.16), 29, 3.4, (.2, 2.0, 1.2), 0); return ending(sh, T - .75, T - .1, None) if 0 else lit_sign(sh, inp, T)
def lit_sign(sh, inp, T):
    sw = blackout(); on = lambda t: 1 if 2.9 < t < 3.0 or 3.15 < t < 3.22 or t > 3.4 else 0; sh.full = True; sh.tick = lambda t: (on(t), round(1 - ez((t - T + .8) / .65), 2))
    def ap(x): sw(x[1]); inp.default_value = (5 if x[0] else .04) * x[1]
    sh.apply = ap; return sh
@moment('awake', at='lobbydawn')
def _(b, place): b['set'] = 'lobbydawn'; m = (.10, 2.10, 6); sh = shot(b, place, b['who'], m, (-.22, -1.62, -.40), (.02, -.56), 46, h=1.07 * U.CAST[b['who']]['tall'] + .22, side=1, k=1.1, first=dict(sink=.46, feet=(-.40, .08), aL=(.20, -.30, .56), aR=(-.10, -.26, 1.12), pL=FLOOR, pR=IN, hR='relaxed', lid=(8, -24, 4)), extra=[(LEAD + .8, dict(aR=(-.18, -.32, .60), pR=FLOOR, lid=(26, -30, 4)))]); guests(place, [(-1.1, 3.0, 20), (1.2, 3.2, -20), (.55, 3.9, 0)], sh=sh, seed=5); [pf.S.__getitem__(c_)[0].__setitem__(slice(None), list(v_ if hasattr(v_, '__len__') else (v_,))) for p, pf in sh.still for c_, v_ in dict(sink=.46, feet=(-.40, .08), nod=(-8, 0, 0)).items()]; [(setattr(pf, 'cur', None), setattr(pf, 'step', -1)) for p, pf in sh.still]; return sh
for _b in BEATS.values():
    if _b['node'] == 'cure' and _b.get('who') in ('guestw', 'dennisw'): PLACE[_b['id']] = 'lobbydawn'
# ---------------------------------------------------------------- the road, and the man at the end of it
def carframe():
    """Seen from inside the van: the edge of its window, close and out of focus."""
    d = K.paint((.02, .02, .022), .6, 0); box((-1.02, -.80, 1.4), (.30, .06, 2.0), d, (0, 6, 0), .04); box((0, -.80, 2.02), (3.0, .06, .22), d, bevel=.04); box((0, -.80, .62), (3.0, .10, .26), d, bevel=.05)
@moment('torch', at='roadblock')
def _(b, place):
    b['set'] = 'roadblock'; carframe(); loud = b['node'] == 'block'; far = b['id'] in ('cure_many', 'burn1'); sad = b['mood'] in ('sad', 'grim'); m = (.08, 1.55 if not loud else 2.1, 0); q = dict(gest='horn' if loud else 'none' if sad else 'torch')
    if b['id'] == 'cure6': q = dict(gest='point:right', look='front')
    sh = shot(b, place, 'coast', m, (-.24, -2.55 if loud or far else -1.95, .02), (.02, -.24 if loud or far else -.15), 40 if loud or far else 46, side=1, k=1.2, **q); return sh
@moment('walklights', at='roadblock')
def _(b, place):
    """By herself, with her hands held out."""
    T = b['len']; sh = Shot(T, place); act('rosalind', [(0, dict(down, turn=180, walk=3.4, aL=(.30, -.16, .96), aR=(-.30, -.16, .96), pL=UP, pR=UP, hL='open', hR='open')), (2.7, dict(walk=0, body=(0, 0, -30), nod=(2, -50, -5), look=(-22, 0, 0), quiet='smile', w=dict(body=4, nod=4))), (3.9, dict(walk=3.4, body=(0, 0, 0), nod=(6, 0, 0), look=(0, 0, 0)))], sh, 'rest', ride=lambda t: (-.12, .15 + .62 * min(t, 2.7) + (.55 * (t - 3.9) if t > 3.9 else 0), 0), carry=1); act('coast', [(0, dict(down, at=(.62, 2.75, 0), turn=-24, nod=(-3, 0, 0), aR=(-.16, -.36, 1.06), hR='open', pR=OUT)), (2.2, dict(aR=down['aR'], hR='relaxed', nod=(-10, 0, 4), at=(.80, 2.80, 0), walk=0, w=dict(at=2)))], sh, 'sad'); G.camera((.30, -2.35, 1.48), (.02, 3.2, 1.10), 33, 3.4, (-.1, 1.4, 1.1), 1); sh.full = True; lm = place['lamps']; e = [o.data.energy for o in lm]; sh.tick = lambda t: round(1 + .05 * S(t * 9), 2); sh.apply = lambda k: lights_on(lm, e, k); return sh
@moment('burning', at='inferno')
def _(b, place):
    sh = Shot(b['len'], place); G.camera((-2.6, -8.4, 1.05), (.25, 2.6, 2.35), 34, 9); sh.full = True; hot = place['hot']; e = [o.data.energy for o in hot]; sp = K.glow((1, .50, .10), 14); g = random.Random(8); em = [(ball((0, 0, -9), g.uniform(.012, .026), sp), g.uniform(-3, 3), g.uniform(0, 1), g.uniform(-.6, .9)) for _ in range(46)]; sh.tick = lambda t: round(t, 2)
    def ap(t):
        q = random.Random(int(t * 6)); lights_on(hot, e, .78 + .44 * q.random())
        for o, a in place['flames']: o.scale = (1 + .16 * S(t * 7 + a), 1, .80 + .34 * S(t * 9.3 + a * 1.7) * S(t * 5.1 + a)); o.rotation_euler = (0, .13 * S(t * 6.1 + a), 0)
        for o, x, y, p_, s in place['smoke']: u = (t * .085 + p_) % 1; k = s * (.45 + 1.5 * u) * min(1, u * 9); o.location = (x + 1.9 * u + .2 * S(t + p_ * 9), y, 4.0 + 5.4 * u); o.scale = (max(.001, k),) * 3; o.rotation_euler = (u * 2, u * 3, 0)
        for o, x, p_, d in em: u = (t * .32 + p_) % 1; o.location = (x + d * u + .15 * S(u * 14 + p_ * 9), .9 - u, 3.2 + 4.0 * u)
    sh.apply = ap; return sh
# ---------------------------------------------------------------- a year later
def snowing(sh, place, more=None):
    sh.movers = sh.movers + place['flakes']; sh.tick = lambda t: round(t, 2)
    def ap(t): place['fall'](t); more and more(t)
    sh.apply = ap; return sh
def dress_home(place, n):
    """What the year brought: the cards on the shelf."""
    g = random.Random(3); L.xcards([(place['cards'][0] - .01, .72 + i * .165, 1.358, -78 + g.uniform(-14, 14)) for i in range(8 if n != 'radio' else 4)], 4); L.xcards([(-1.22 + i * .235, 3.03, 2.12, g.uniform(-6, 6)) for i in range(7)], 9) if n != 'radio' else None
def tableglow(): light('AREA', (-.9, .35, 1.9), (.1, 1.9, 1.1), 24, (1, .72, .44), .35); light('AREA', (1.3, .6, 1.5), (.1, 1.9, 1.1), 9, (.42, .52, .95), .4)
@moment('xmas', at='home')
def _(b, place):
    sh = Shot(b['len'], place); n = b['node']; dress_home(place, n); tableglow(); act('dee', [(0, dict(SIT, at=(.10, 2.02, 0), turn=0, nod=(-6, 30, 0), look=(18, 2, 0))), (1.8, dict(nod=(-14, 4, 4), look=(0, -12, 0), w=dict(nod=3)))] if n == 'radio' else [(0, dict(down, at=(-1.22, 1.55, 0), turn=-62, nod=(-2, 0, 0), aR=(-.10, -.42, 1.24), hR='grip', pR=LEFT)), (1.4, dict(aR=(-.14, -.32, 1.0), hR='relaxed')), (2.4, dict(turn=-30, nod=(-3, 0, 6), look=(-14, 6, 0), w=dict(turn=3)))], sh, 'rest'); G.camera((.62, -1.85, 1.62), (-.30, 2.6, 1.12), 26, 4, (-.2, 2.2, 1.1), 1); return snowing(sh, place)
@moment('wireless', at='home')
def _(b, place):
    sh = Shot(length(b), place); dress_home(place, b['node']); G.camera((-.02, 1.72, 1.26), (.36, 2.95, 1.10), 44, 2.2, (.42, 2.82, 1.08), -1); light('AREA', (-.5, 1.9, 1.7), (.4, 2.9, 1.05), 10, (1, .70, .42), .3); nd = place['needle']; x0 = nd.location.x; mo, env, d = cut(b); lv = lambda t: env[int((t - LEAD) * 24)] if 0 <= (t - LEAD) * 24 < len(env) else 0; dl = [m for m in bpy.data.materials if m.name.startswith('glow') and abs(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value - 5) < .01]; sh.movers = [nd]
    return snowing(sh, place, lambda t: setattr(nd.location, 'x', x0 + .004 * S(t * 5) + .010 * lv(t)))
@moment('homeknock', at='home')
def _(b, place):
    sh = Shot(b['len'], place); dress_home(place, 'radio'); hits = (.55, .92, 1.29); act('dee', [(0, dict(down, at=(.42, 1.95, 0), turn=196, nod=(-14, 0, 0), look=(0, -12, 0), aL=(.12, -.28, .84), pL=IN)), (.60, dict(turn=150, nod=(2, 0, 0), look=(0, 0, 0), body=(-5, 0, 0), brow=(14, 20, 0), w=dict(turn=9)))], sh, 'rest'); wr = place['wreath']; hg = place['hinge']; light('AREA', (.3, .6, 2.0), (1.4, 3.1, 1.2), 26, (1, .72, .44), .4); G.camera((-.72, -.10, 1.46), (1.12, 3.0, 1.16), 34, 2.8, (1.3, 2.9, 1.2), 1.5); sh.movers = [hg] + wr
    def more(t): k = any(0 <= t - x < .17 for x in hits); hg.rotation_euler.z = 1.3 * D * k; [setattr(o, 'location', V(o.get('at0', tuple(o.location))) + V((0, -.02 * k, 0))) for o in wr]
    for o in wr: o['at0'] = tuple(o.location)
    return snowing(sh, place, more)
@moment('athome', at='home')
def _(b, place):
    b['set'] = 'home'; sh = Shot(length(b) + .5, place); hg = place['hinge']; hg.rotation_euler.z = 74 * D; [setattr(o, 'hide_render', True) for o in place['wreath']]; place['hall'].data.energy = 34; place['hall'].location = (.9, 3.75, 2.2); G.look(place['hall'], (1.5, 3.4, 1.2)); m = (1.52, 3.50, -10); p = actor('guest'); give(p, 'towel', 0, (-.10, -.02, .06), plumb=True); say(b, 'guest', place, m, sh, 'front', gest='none', first=dict(aL=(.10, -.32, .92), aR=(-.10, -.32, .92), pL=UP, pR=UP, hL='flat', hR='flat'), quiet='smile', show=('towel',), extra=[(LEAD + cut(b)[2] + .1, dict(quiet='grin', nod=(-2, 0, 12)))]); guests(place, [(1.12, 4.02, 6), (1.86, 3.98, -8)], [23, 26], sh=sh, seed=2); h = 1.07 * 1.04 + .22; G.camera((.88, 1.62, 1.36), (1.46, 3.5, h - .20), 42, 2.2, (1.52, 3.35, h), -1.5); light('AREA', (.9, 2.2, 1.9), (1.5, 3.5, 1.2), 13, (1, .74, .48), .3); return sh
def homely(b, place):
    """She talks to herself in this kitchen, mostly."""
    n = b['node']; w = b['who']; dress_home(place, n)
    if n == 'xmas' and b['look'] == 'cards' or b['id'] == 'xmas15': m = (-1.30, 1.50, -16) if w == 'dee' else (-1.38, 1.20, -14); b['look'] = 'front' if b['look'] == 'cards' else b['look']; sh = shot(b, place, w, m, (.14 if w == 'dee' else .12, -1.72, .03), (-.03, -.17 if b['shot'] == 'cu' else -.24), 44 if b['shot'] == 'cu' else 38, side=1, k=1.1)
    elif w == 'kid': sh = shot(b, place, 'kid', (-.66, 1.72, 12), (.12, -1.55, .10), (.05, -.14), 42, side=-1, k=1.0)
    else: tab = dict(SIT); g = b['gest'] != 'none'; tab = {k: v for k, v in tab.items() if not (g and k[0] in 'aph')}; med = b['shot'] == 'med'; sh = shot(b, place, 'dee', (.10, 2.02, 0), (-.20, -2.05 if med else -1.62, .02), (.02, -.24 if med else -.13), 40 if med else 48, h=1.09, side=1, k=1.0, first=tab)
    return snowing(sh, place)
for _b in BEATS.values():
    if _b['set'] == 'home' and _b.get('who') in ('dee', 'kid') and _b['shot'] in ('med', 'cu'): SPECIAL[_b['id']] = homely
@moment('card', at='cardset')
def _(b, place):
    """Everybody who is left sends one. They say it themselves."""
    b['set'] = 'cardset'; w = b['who']; sh = Shot(length(b) + .3, place); z = .40 if w == 'kid' else .06 if w == 'rosalind' else 0; m = (0, .02, 0, z); g = dict(halloran='heart', toby='wring', marcus='bouquet' if b['id'] == 'xmas10' else 'mic', kid='book', groom='up', dennis='salute', rosalind='cards')[w]; say(b, w, place, m, sh, 'front', gest=g, quiet='smile', extra=[(LEAD + cut(b)[2] + .05, dict(quiet='grin' if w in ('marcus', 'kid', 'groom', 'toby') else 'smile', nod=(0, 0, 8)))]); G.camera((.0, -2.42, 1.29), (0, 0, 1.28), 32.5, 7, (0, -.05, 1.3), 1.2); return sh
@moment('tap', at='home')
def _(b, place):
    sh = Shot(b['len'], place); x, y, z = place['tap']; dress_home(place, b['node']); e, _o = goods('tumbler'); e.scale = (1.2,) * 3; e.location = (x, y, .926 + .055 * 1.2); [bpy.data.objects.remove(o) for o in list(_o) if len(o.data.vertices) < 90 and o.data.materials[0].name.startswith('thin') and o.dimensions.z < .09]; wt = K.thin((.66, .88, .95), .12); fill = cyl((x, y, .940), .036, .10, wt, r2=.040); st = L.sculpt(lambda P: np.hypot(P[..., 0], P[..., 1]) - .0062 - .0012 * np.sin(P[..., 2] * 60), wt, (-.02, -.02, -.12), (.02, .02, .12), .0025, (x, y, 1.08)); G.camera((x - .62, y - .92, 1.30), (x + .01, y, 1.065), 50, 2.6, (x, y - .03, 1.02), 1); light('AREA', (x + .7, y - .5, 1.7), (x, y, 1.0), 9, (1, .74, .46), .25); light('AREA', (x - .5, y + .1, 1.5), (x, y, 1.0), 5, (.55, .72, 1), .2); sh.movers = [fill, st]
    def more(t): u = max(.02, min(1, (t - .35) / 1.9)); fill.scale.z = u * .95; fill.location.z = .940 + .05 * u * .95; on = .25 < t < 2.3; st.hide_render = not on; st.scale = (1 + .06 * S(t * 23), 1 + .06 * S(t * 19), 1); top, bot = 1.19, .943 + .095 * u; st.location.z = (top + bot) / 2; st.scale.z = (top - bot) / .24
    return snowing(sh, place, more)
@moment('snowlight', at='home')
def _(b, place):
    """She drinks it. It is only water."""
    sh = Shot(b['len'], place); dress_home(place, 'xmas'); tableglow(); give(actor('dee'), 'tumbler', 1, (0, -.012, 0), plumb=True); act('dee', [(0, dict(SIT, at=(.10, 2.02, 0), turn=0, aR=(-.12, -.34, .96), hR='grip', pR=LEFT, nod=(-8, 0, 0), look=(0, -12, 0))), (.5, dict(aR=(-.03, -.225, 1.13), nod=(8, 0, 0), eR=(-.55, .1, .85), lid=(-16, -20, 0), quiet='U', w=dict(aR=6))), (1.7, dict(aR=(-.12, -.36, .92), nod=(2, 0, 4), lid=(26, -28, 6), quiet='smile', brow=(9, 16, 0))), (2.7, dict(nod=(2, 40, 8), look=(20, 6, 0), turn=14, w=dict(nod=2.5, turn=2)))], sh, 'rest', show=('tumbler',)); G.camera((.58, -1.35, 1.46), (-.12, 2.6, 1.06), 31, 3.4, (.1, 1.9, 1.1), 0); dn = light('AREA', (-.45, 3.6, 2.0), (.1, 1.6, .9), 0, (1, .80, .58), 1.0); sh.full = True; snowing(sh, place, lambda t: setattr(dn.data, 'energy', 60 * ez((t - 1.6) / 2.6))); return sh
@moment('snowdark', at='home')
def _(b, place):
    sh = Shot(b['len'], place); dress_home(place, 'radio'); tableglow(); T = b['len']; give(actor('dee'), 'page', 1, (.09, -.02, -.10)); act('dee', [(0, dict(SIT, at=(.10, 2.02, 0), turn=0, aL=(.09, -.31, .92), aR=(-.10, -.31, .92), pL=RIGHT, pR=LEFT, fL=(0, 0, .8), fR=(0, 0, .8), nod=(-10, 0, 0), look=(0, -14, 0))), (1.3, dict(aL=(.10, -.36, .82), aR=(-.10, -.36, .84), nod=(-20, 0, 6), lid=(-10, -20, 6), w=dict(nod=2.5, aL=4, aR=4)))], sh, 'sad', show=('page',)); warm = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.color[0] > .95 and o.data.energy > 4]; e = [o.data.energy for o in warm]; si = place['shade'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; s0 = si.default_value; G.camera((.62, -1.55, 1.52), (-.10, 2.6, 1.06), 29, 3.4, (.1, 1.9, 1.1), 0); sh.full = True
    def more(t): k = 1. if t < 2.35 else .06; lights_on(warm, e, k); si.default_value = s0 * (k if k == 1 else .01)
    return snowing(sh, place, more)
@moment('parcel', at='home')
def _(b, place):
    sh = Shot(b['len'], place); dress_home(place, 'xmas'); x, y, z = .10, 1.30, .745; gp, gd = K.paint((.05, .22, .15), .35, .5), L.velvet((.72, .52, .16)); [box((x + a, y + b_, z + .10), (c, d, .20), gp, bevel=.003) for a, b_, c, d in ((-.215, 0, .008, .30), (.215, 0, .008, .30), (0, -.146, .43, .008), (0, .146, .43, .008))]; box((x, y, z + .006), (.43, .29, .008), gp, bevel=0); box((x, y - .152, z + .10), (.045, .006, .20), gd, bevel=0); straw = U.locks('straw', [[(x + g_.uniform(-.2, .2), y + g_.uniform(-.13, .13), z + .05), (x + g_.uniform(-.2, .2), y + g_.uniform(-.13, .13), z + .09), (x + g_.uniform(-.2, .2), y + g_.uniform(-.13, .13), z + .07)] for g_ in [random.Random(2)] for _ in range(70)], .004, K.wool((.80, .66, .34), 1.3), None, .7)
    for i in (-1, 0, 1): e, _o = goods('sample'); e.location = (x + i * .125, y, z + .055); e.scale = (.98,) * 3
    lid = L.group(lambda: (box((0, 0, 0), (.45, .31, .035), gp, bevel=.004), box((0, 0, .002), (.05, .314, .038), gd, bevel=.002), box((0, 0, .002), (.454, .05, .038), gd, bevel=.002), [ball((s * .045, 0, .035), .034, gd, (1.3, .7, .7)) for s in (-1, 1)]), 'lid'); lid.location = (x, y, z + .21); act('dee', [(0, dict(SIT, at=(.10, 2.02, 0), turn=0, nod=(-14, 0, 0), look=(0, -14, 0), aL=(.22, -.40, 1.0), aR=(-.22, -.40, 1.0), pL=RIGHT, pR=LEFT, hL='flat', hR='flat')), (.55, dict(aL=(.24, -.24, 1.22), aR=(-.24, -.24, 1.22), w=dict(aL=6, aR=6))), (1.5, dict(aL=(.30, -.10, .96), aR=(-.30, -.10, .96), brow=(12, 14, 0), quiet='rest', nod=(-12, 0, 5)))], sh, 'smile'); G.camera((-.10, .20, 1.50), (.10, 1.42, .92), 36, 3, (x, y, .92), 1); light('AREA', (-.7, .5, 1.8), (.1, 1.4, .9), 20, (1, .74, .46), .35); sh.movers = [lid]
    def more(t): u = ez((t - .5) / .75); lid.location = (x, y + .30 * u, z + .21 + .30 * S(u * 2.2)); lid.rotation_euler.x = -.9 * u; [setattr(o, 'hide_render', t > 1.45) for o in lid.children_recursive]
    return snowing(sh, place, more)
# ---------------------------------------------------------------- the questions
@moment('ask_cold')
def _(b, place):
    sh = Shot(ALEN, place); m = (.26, 1.62, -12); act('rosalind', [(0, dict(at=(m[0], m[1], 0), turn=m[2], nod=(-13, 0, 6), look=(0, -13, 0), brow=(8, 18, 6), aL=(.10, -.36, .98), aR=(-.10, -.36, .96), pL=UP, pR=UP, hL='open', hR='open')), (1.0, dict(aL=(.07, -.34, 1.0), aR=(-.08, -.36, .99), pL=IN, pR=IN, hL='relaxed', hR='relaxed')), (1.5, dict(nod=(-2, -10, 5), look=(-14, 2, 0))), (2.2, dict(nod=(-12, 0, 5), look=(0, -12, 0), aL=(.10, -.36, .98), aR=(-.10, -.36, .96), pL=UP, pR=UP, hL='open', hR='open'))], sh, 'rest', trem=.5); sh.still.append(bystander('dee', place, (-.52, 2.05, 44), 'rosalind')); place['trolley'].location = (.90, 5.4, 0); G.camera((-.22, -.30, 1.36), (.02, 1.75, 1.12), 38, 2.2, (.24, 1.5, 1.2), 1); keylight('corridor', m, 1.27, -1, 1.15); light('AREA', (.6, 3.6, 2.2), (-.1, 1.9, 1.2), 26, (.18, .9, .5), .5); return sh
SPECIAL['ask_six'] = SPECIAL['ask_noon']; ASKS.clear(); ASKS.update({'ask_' + n: dict(set=d['set'], act='ask_' + n) for n, d in STORY['nodes'].items() if d.get('ask')})
@moment('laundry5')
def _(b, place):
    """At the foot of the chute, still on his trolley."""
    m = place['marks']['toby']; place['trolley'] = Z.trolley((0, 0, 0)); o = (m[0] - .16, m[1] - 2.05); k = tie(place, sh := Shot(length(b), place), o=o); x, y = m[0], m[1] - .03; place['marks']['toby'] = (x, y, -4); say(b, 'toby', place, (x, y, -4), sh, 'dee', first=dict(k)); G.camera((x - .30, y - 1.95, 1.18), (x - .02, y, .92), 42, 2.2, (x, y - .1, 1.05), 1); keylight('laundry', (x, y, 0), 1.10, -1, 1.2); return sh
