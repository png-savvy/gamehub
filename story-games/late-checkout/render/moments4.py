# The fourth helping: the night as it is told now. The radio, what is carried and what is handed over, the people who come back for somebody,
# the front door in the morning, and the new endings. Read into direct.py after moments3.py.
_goods0 = goods
def goods(k):
    """Everything goods() knew, and what this version of the night carries about."""
    n = STAFF[0]
    if k == 'sample' and n in ('test', 'ask_test'): k = 'vial' # in these scenes it is the inspector's test, not Mr. Vane's bottle
    if k == 'tray' and n == 'thirst': k = 'oneglass'
    if k not in ('vial', 'vialblack', 'envelope', 'sack', 'clear', 'oneglass', 'radio', 'bowl1'): return _goods0(k)
    e = bpy.data.objects.new(k, None); before = set(bpy.data.objects)
    if k in ('vial', 'vialblack'): lathe((0, 0, -.04), [(0, 0), (.012, .003), (.017, .012), (.017, .135), (.020, .138), (.020, .142), (.015, .142), (.0145, .014), (0, .006)], K.thin((.93, .98, 1), .05)); cyl((0, 0, .015), .0140, .078, K.paint((.02, .012, .02), .25, .8) if k == 'vialblack' else K.thin((.80, .92, .96), .22)); cyl((0, 0, .112), .018, .024, K.paint((.70, .10, .08), .5, 0)); box((0, -.0185, .045), (.020, .002, .040), K.paint((.92, .89, .80), .8, 0), bevel=0)
    if k == 'envelope': mn = K.paint((.62, .46, .26), .8, 0); box((0, 0, .05), (.20, .006, .15), mn, (6, 0, 0), .002); box((0, -.006, .10), (.19, .002, .045), K.paint((.54, .39, .21), .8, 0), (6, 0, 0), 0); ball((0, -.008, .078), .012, K.wax((.55, .03, .03)), (1, .35, 1))
    if k == 'sack': bg = K.cloth('worn_plaster_wall', (.05, .055, .06), .5, .5, .30, 0); L.sculpt(lambda P_: S_.smin(S_.ell(P_, (0, 0, -.26), (.17, .15, .22)), S_.ell(P_, (0, 0, -.02), (.06, .055, .09)), .10) + S_.lumps(P_, .012, 15, 4), bg, (-.24, -.24, -.52), (.24, .24, .12), .012, (0, 0, 0))
    if k == 'clear': g = K.thin((.86, .95, 1), .06); lathe((0, 0, -.12), [(0, 0), (.042, 0), (.045, .010), (.045, .150), (.017, .195), (.016, .235), (0, .235)], g); cyl((0, 0, -.045), .040, .135, K.thin((.70, .90, 1), .16)); cyl((0, 0, .125), .018, .022, K.paint((.12, .30, .62), .5, 0)); box((0, -.044, -.05), (.060, .004, .06), K.paint((.90, .92, .96), .7, 0), bevel=.001); box((0, -.0465, -.045), (.060, .002, .014), K.paint((.12, .30, .62), .6, 0), bevel=0)
    if k == 'oneglass': cyl((0, 0, 0), .185, .012, K.brass(.1, (.80, .78, .74))); lathe((0, 0, .004), [(.172, 0), (.192, .016), (.186, .018), (.168, .004)], K.brass(.1, (.80, .78, .74))); lathe((0, 0, .008), [(0, 0), (.034, 0), (.042, .130), (.039, .130), (.0325, .010), (0, .010)], K.thin()); cyl((0, 0, .066), .0325, .092, K.thin((.55, .82, .92), .10), r2=.0385)
    if k == 'bowl1': L.bowl((0, 0, 0))
    if k == 'radio': # the coastguard set: green enamel, a grille, a dial that glows and an aerial
        en, br, dk = K.paint((.16, .30, .26), .35, .6, .5), K.brass(.3), K.paint((.02, .02, .022), .7, 0); box((0, 0, .11), (.36, .17, .22), en, bevel=.022); cyl((-.075, -.087, .115), .078, .008, dk, (90, 0, 0)); [box((-.075, -.093, .115 + i * .026), (.145 - .012 * abs(i) * abs(i), .006, .008), br, bevel=.002) for i in range(-2, 3)]; [cyl((.075 + i * .062, -.092, .055), .018, .024, br, (90, 0, 0)) for i in (0, 1)]; [box((s * .14, 0, .008), (.04, .14, .02), dk) for s in (-1, 1)]; tube([[(.145, .05, .21), (.155, .055, .40), (.185, .06, .60)]], .0045, br); ball((.185, .06, .605), .011, br)
        dl = box((.105, -.087, .135), (.105, .006, .062), K.glow((1, .62, .22), 5.2), bevel=.002); nd = box((.09, -.092, .135), (.004, .004, .052), K.paint((.5, .02, .02), .4), bevel=0); lamp = ball((.105, -.090, .188), .008, K.glow((1, .10, .05), 9)); e['bits'] = 1; RADIO[:] = [nd, dl, lamp]
    bpy.context.scene.collection.objects.link(e); out = [o for o in bpy.data.objects if o not in before and o is not e]
    for o in out:
        if o.parent is None: o.parent = e
    return e, [o for o in out if o.type != 'EMPTY']
RADIO = []
def put_down(k, at, turn=0, s=1.): e, o = goods(k); e.location = at; e.rotation_euler.z = turn * D; e.scale = (s,) * 3; return e
def paintmat(o): return o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color']
# ---------------------------------------------------------------- the radio, on its stand by the front door
STAND = (-.66, 5.72)
def radiostand():
    X, Y = STAND; w = L.wood((.36, .21, .13)); box((X, Y, .74), (.52, .34, .04), w, bevel=.01); [box((X + a * .21, Y + c * .12, .36), (.045, .045, .72), w) for a in (-1, 1) for c in (-1, 1)]; box((X, Y, .22), (.46, .28, .025), w); return put_down('radio', (X, Y, .76), 8)
PLACE.pop('radio', None) # it used to play in the ballroom
@moment('radio')
def _(b, place):
    """The coastguard. Nobody ever sees him until the end; he is a needle and a small red light."""
    sh = Shot(length(b), place); r = radiostand(); X, Y = STAND; mo, env, d = cut(b); lv = lambda t: env[int((t - LEAD) * 24)] if 0 <= (t - LEAD) * 24 < len(env) else 0; nd, dl, lamp = RADIO; x0 = nd.location.x; g = random.Random(b['id']); s = g.choice((-1, 1)) if b['node'] == 'open' else 1
    G.camera((X + .34 * s + .10, Y - 1.22, 1.13 + .05 * s), (X + .02, Y, .885), 46 + 6 * (b['mood'] == 'grim'), 2.0, (X, Y - .08, .88), -1.5 * s); light('AREA', (X - .55, Y - .75, 1.55), (X, Y, .86), 11, (1, .72, .44), .25); light('AREA', (X + .65, Y - .35, 1.15), (X, Y, .86), 5, (.36, .62, 1), .3); inp = lamp.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; sh.full = False; sh.movers = [nd, lamp]; sh.tick = lambda t: (round(lv(t) + .12 * S(t * 7), 1), t > .12)
    def ap(q): nd.location.x = x0 + .030 * min(1, q[0]); inp.default_value = 9 if q[1] else .2
    sh.apply = ap; return sh
@moment('gotin')
def _(b, place):
    """They have him. Then a grey arm comes in after him, through the glass."""
    T = b['len']; sh = Shot(T, place); r = radiostand(); X, Y = STAND; doorlight(0); light('AREA', (.9, 1.6, 2.4), (.1, 4.4, 1.0), 95, WARM, .5); light('AREA', (-1.9, 3.4, 1.8), (-.4, 5.6, .9), 34, (.45, .62, 1), .5); y = lambda t: 5.35 - 1.75 * ez(t / 2.5)
    act('halloran', [(0, dict(down, at=(0, 0, 0), turn=0, tip=14, walk=9, aL=(.42, .10, .98), aR=(-.42, .10, .98), hL='open', hR='open', nod=(6, 0, 8), brow=(12, 24, 0), lid=(56, -52, 10), feet=(-.10, .04))), (1.5, dict(nod=(-4, 24, -6), look=(14, 0, 0))), (2.5, dict(walk=0, tip=4, sink=.16)), (2.9, dict(nod=(-2, -30, 0), look=(-18, 0, 0)))], sh, 'scream', ride=lambda t: (.52, y(t), -2), carry=1, trem=1.6, pant=8)
    for w, x, s, a in (('marcus', .0, -1, -24), ('dee', 1.02, 1, 22)): act(w, [(0, dict(down, at=(0, 0, 0), turn=0, walk=9, **({'aL': (.30, -.08, 1.02), 'pL': IN, 'hL': 'grip', 'aR': (-.22, -.20, .92)} if s < 0 else {'aR': (-.30, -.08, 1.02), 'pR': IN, 'hR': 'grip', 'aL': (.22, -.20, .92)}), body=(-6, 0, 0), brow=(12, 18, 0), lid=(54, -48, 6), nod=(0, -14 * s, 0))), (1.75, dict(nod=(2, 40 * s, 0), look=(22 * s, 0, 0), quiet='scream' if w == 'marcus' else 'O')), (2.5, dict(walk=0))], sh, 'grit', ride=lambda t, x=x, a=a: (x, y(t) - .02, 6 * (1 if x < .5 else -1)), carry=1, trem=1.)
    h = 1.60; act('gary', [(0, dict(down, at=(-.34, 6.95, .14), turn=-6, nod=(-4, 0, 6), look=(0, 0, 0), aR=(-.22, -.30, 1.10), hR='claw', lid=(44, -36, 0))), (h - .35, dict(at=(-.36, 6.46, .14), w=dict(at=12))), (h - .12, dict(aR=(-.24, -.68, .92), pR=FLOOR, hR='claw', body=(22, 0, 14), fR=(0, -.6, 0), w=dict(aR=22, body=16))), (h + .30, dict(aR=(.02, -.66, .86), body=(20, 0, -18), w=dict(aR=16, body=12))), (h + 1.0, dict(aR=(-.12, -.56, .98))), (h + 1.6, dict(aR=(-.20, -.30, 1.0), body=(2, 0, 0), at=(-.36, 6.85, .14), w=dict(at=5)))], sh, 'grin', stare=1)
    g = random.Random(5); gl = K.thin((.90, .97, 1), .10); bits = [box((0, 0, -5), (g.uniform(.02, .07), .004, g.uniform(.03, .09)), gl, bevel=0) for _ in range(26)]; v = [(g.uniform(-.9, .9), g.uniform(-2.6, -.7), g.uniform(.2, 1.9), g.uniform(-12, 12)) for _ in bits]; sh.movers = [r] + bits; X0, Y0 = X, Y; ls, e = storm(place); inp = [o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for o in RADIO[1:]]
    def ap(q):
        t = q[0]; u = max(0, t - h - .12); fz = max(.10, .76 + .5 * u - 4.9 * u * u); k = min(u, .42); r.location = (X0 + .95 * k, Y0 - 1.5 * k, .76 if u == 0 else fz); r.rotation_euler = (1.45 * min(1, u / .42), .9 * min(1, u / .42), .14 - 1.2 * min(1, u / .42)); [i.__setattr__('default_value', 5 if u < .40 else .02) for i in inp]; lights_on(ls, e, 1 + 7 * q[1])
        for o, (a, c, d, w) in zip(bits, v): p = max(0, t - h + .06); z = 1.15 + d * p - 4.9 * p * p; p2 = min(p, (d + math.sqrt(d * d + 19.6 * 1.13)) / 9.8); o.location = (-.45 + a * p2, 6.12 + c * p2, max(.015, z)) if p > 0 else (0, 0, -5); o.rotation_euler = (w * p2, w * .7 * p2, w * p2) if z > .015 else (1.57, 0, w)
    sh.full = True; sh.tick = lambda t: (round(t, 2), flash(t, (h,))); sh.apply = ap; G.camera((-.64, 1.15, 1.56), (.02, 5.3, 1.02), 30, 3, (-.2, 4.4, 1.1), -1.5); return sh
@moment('drinkglass')
def _(b, place):
    """Ice and all. It is kindly meant."""
    sh = Shot(b['len'], place); m = (.0, 2.55, 4); give(actor('halloran'), 'glass', 1, (0, -.01, .02), plumb=True); act('halloran', [(0, dict(down, at=(m[0], m[1], 0), turn=m[2], aR=(-.14, -.32, .98), hR='grip', pR=LEFT, aL=(-.02, -.31, .94), hL='relaxed', pL=RIGHT, nod=(-10, 0, 4), look=(0, -12, 0), brow=(10, 24, 0))), (.45, dict(aR=(-.035, -.225, 1.12), aL=(.05, -.25, 1.04), eR=(-.55, .1, .85), nod=(9, 0, 0), lid=(-14, -20, 6), quiet='U', w=dict(aR=6, aL=6))), (1.55, dict(aR=(-.13, -.33, .96), aL=(.02, -.30, .92), nod=(-3, 0, 5), look=(0, 0, 0), lid=(30, -32, 12), quiet='smile', brow=(9, 22, 0))), (2.1, dict(nod=(-4, -26, 6), look=(-14, 0, 0)))], sh, 'sad', trem=1.8, pant=4, show=('glass',)); there('rosalind') and sh.still.append(bystander('rosalind', place, (-.62, 2.95, 42), 'halloran', mood='tender')); h = actor('halloran').sz + .22; G.camera((.42, .62, h + .03), (-.05, 2.6, h - .14), 48, 2, (0, 2.35, h), 1.2); keylight('lobby', m, h, 1, 1.1); return sh
# ---------------------------------------------------------------- his voice, out of the wall
@moment('tannoy')
def _(b, place):
    sh = Shot(length(b), place); place['trolley'].location = (.86, 9.5, 0); s = -1 if b['node'] == 'hall' else 1; X, Y, Z_ = s * 1.02, 2.75, 2.08; br, dk = K.brass(.22), K.paint((.03, .025, .022), .7, 0); e = L.group(lambda: (box((0, .07, 0), (.52, .20, .44), L.wood((.34, .19, .11)), bevel=.03), cyl((0, -.035, 0), .165, .02, dk, (90, 0, 0)), [lathe((0, 0, 0), [(r_, 0), (r_ + .008, .010), (r_ + .012, 0)], br).__setattr__('rotation_euler', (math.pi / 2, 0, 0)) or None for r_ in ()], [box((0, -.052, z), (2 * math.sqrt(max(.001, .160 ** 2 - z * z)), .008, .010), br, bevel=.002) for z in (i * .036 - .144 for i in range(9))], box((0, -.040, -.185), (.24, .012, .036), br, bevel=.003), G.word('BELVEDERE', (0, -.048, -.186), .026, K.paint((.05, .03, .02), .5, 0), extrude=.001)), 'horn'); e.location = (X, Y, Z_); e.rotation_euler = (.16, 0, -s * 40 * D)
    cone = L.group(lambda: ball((0, 0, 0), .075, K.paint((.10, .085, .07), .8, 0), (1, .5, 1)), 'cone'); cone.parent = e; cone.location = (0, -.004, 0); mo, env, d = cut(b); lv = lambda t: env[int((t - LEAD) * 24)] if 0 <= (t - LEAD) * 24 < len(env) else 0; bulb = ball((X - s * .02, Y - .30, Z_ + .36), .018, K.glow((1, .20, .08), 12)); sh.movers = [e, cone]; sh.tick = lambda t: round(lv(t), 1)
    def ap(q): cone.scale = (1 + .30 * q, 1 + 1.0 * q, 1 + .30 * q); e.location = (X, Y - .006 * q, Z_)
    sh.apply = ap; G.camera((-s * .34, .72, 1.42), (X * .93, Y, Z_ - .02), 42 if b['id'] != 'drinks13' else 54, 2.2, (X, Y - .1, Z_), -2.5 * s); light('AREA', (-s * .5, 1.5, 2.5), (X, Y, Z_), 20, (1, .72, .46), .3); light('AREA', (X * .4, 1.8, 1.0), (X, Y, Z_), 9, (.25, .95, .60), .4); light('AREA', (0, 6.5, 2.2), (0, 4, 1), 60, (.2, .9, .5), .6); return sh
# ---------------------------------------------------------------- room 412: what he left
def rack(at, turn=0):
    w = L.wood((.52, .34, .20)); cr = K.paint((.90, .86, .74), .8, 0)
    def mk():
        box((0, 0, .02), (.46, .15, .035), w, bevel=.008); box((0, 0, .135), (.46, .10, .018), w, bevel=.004); [box((s * .215, 0, .08), (.022, .10, .13), w, bevel=.004) for s in (-1, 1)]; box((0, -.078, .030), (.40, .006, .040), cr, bevel=.001); G.word('FRONT DESK. 4 PEOPLE', (0, -.083, .030), .030, K.paint((.08, .05, .10), .7, 0), extrude=.0006)
        for i in range(4): x = -.15 + i * .10; bad = i == 2; lathe((x, 0, .042), [(0, 0), (.018, .004), (.023, .016), (.023, .180), (.027, .184), (.020, .184), (.020, .018), (0, .008)], K.thin((.92, .98, 1), .05)); cyl((x, 0, .122), .0195, .130, K.paint((.012, .008, .012), .2, 1) if bad else K.thin((.78, .93, .97), .20)); cyl((x, 0, .235), .024, .022, K.paint((.05, .05, .05) if bad else (.70, .72, .74), .5, .3))
    e = L.group(mk, 'rack'); e.location = at; e.rotation_euler.z = turn * D; return e
@moment('samples')
def _(b, place):
    """Four little tubes. Three of them are clear."""
    T = b['len']; sh = Shot(T, place); X, Y = -.55, .62; w = L.wood((.34, .20, .13)); box((X, Y, .33), (.70, .44, .04), w, bevel=.01); [box((X + a * .29, Y + c * .16, .15), (.05, .05, .32), w) for a in (-1, 1) for c in (-1, 1)]; rack((X, Y - .02, .35), 4)
    act('toby', [(0, dict(at=(X - .02, Y + .62, 0), turn=2, sink=.46, feet=(.10, .08), body=(16, 0, 0), nod=(-12, 0, 4), look=(-4, -12, 0), aL=(.18, -.42, .78), pL=FLOOR, hL='flat', aR=(-.22, -.40, .80), pR=FLOOR, hR='relaxed', brow=(10, 18, 0), lid=(46, -40, 6))), (.7, dict(aR=(-.12, -.48, .98), hR='point', fR=(0, -.8, 0))), (1.5, dict(aR=(.02, -.48, .98))), (1.95, dict(aR=(.09, -.48, .98), brow=(18, 22, 0), lid=(60, -54, 6), quiet='O', nod=(-10, 6, 0))), (2.6, dict(aR=(-.20, -.30, .88), hR='relaxed', body=(6, 0, 0), nod=(2, 0, 0), look=(0, -6, 0)))], sh, 'rest', trem=.6); G.camera((X - .20, Y - 1.62, 1.02), (X + .01, Y + .12, .70), 40, 3.4, (X, Y + .05, .5), 1.2); light('AREA', (X - .9, Y - .5, 1.5), (X, Y, .45), 20, (1, .72, .44), .3); light('AREA', (X + .9, Y + .2, 1.2), (X, Y, .5), 13, (.36, .56, 1), .4); light('AREA', (X, Y + .35, .75), (X, Y, .46), 1.6, (.8, .95, 1), .2); return sh
@moment('ask_room')
def _(b, place):
    """One hand for each of them, and somebody on the stairs."""
    sh = Shot(ALEN, place); m = (-.36, 1.05, -4); p = actor('dee'); give(p, 'page', 1, (.0, -.02, -.02), (0, 0, 0), plumb=True); give(p, 'vial', 0, (0, -.03, .02), plumb=True); act('dee', [(0, dict(down, at=(m[0], m[1], 0), turn=m[2], aR=(-.26, -.32, 1.06), pR=LEFT, hR='grip', aL=(.24, -.34, 1.08), pL=RIGHT, hL='grip', nod=(-5, -20, 3), look=(-14, -6, 0), brow=(10, 20, 0))), (.95, dict(nod=(-5, 18, -3), look=(16, -4, 0), aL=(.23, -.36, 1.12))), (1.9, dict(nod=(2, -40, 0), look=(-24, 2, 0), aL=(.24, -.34, 1.08))), (2.5, dict(nod=(-5, -20, 3), look=(-14, -6, 0)))], sh, 'rest', trem=.5, show=('page', 'vial')); G.camera((-.20, -.72, 1.36), (-.30, 1.1, 1.10), 40, 2.2, (m[0], m[1] - .3, 1.15), 1); keylight('bedroom', m, 1.29, -1, 1.25); return sh
@moment('binned')
def _(b, place):
    """Into the sack with it."""
    T = b['len']; sh = Shot(T, place); hall = b['node'] != 'p_give'; m = (-1.50, 3.62, 2) if hall else (.02, 1.85, -4); hall and doorway(place, -66); p = actor('pruitt'); give(p, 'envelope', 1, (0, -.03, .0), plumb=True); give(p, 'sack', 0, (0, 0, -.03), plumb=True); k = dict(down, at=(*m[:2], 0), turn=m[2], aL=(.16, -.34, .84), pL=FLOOR, hL='grip', aR=(-.16, -.34, 1.02), pR=LEFT, hR='grip', nod=(-8, 0, 6), look=(4, -10, 0))
    act('pruitt', [(0, k), (.45, dict(aR=(.12, -.36, 1.05), nod=(-13, 10, 4), look=(8, -12, 0), w=dict(aR=7))), (.95, dict(hide='envelope', hR='open', aR=(.10, -.35, .96), pR=FLOOR)), (1.35, dict(aR=(-.03, -.27, .98), pR=LEFT, hR='relaxed', nod=(-2, 0, 11), look=(0, 0, 0), quiet='smile', w=dict(aR=6, nod=4)))] + ([] if hall else [(1.5, dict(aR=(-.40, -.30, 1.10), pR=LEFT, hR='flat', fR=(0, -.2, 1), turn=-14))]), sh, 'rest', stare=1, show=('envelope', 'sack')); e, _o = goods('envelope'); sh.movers = [e]; sh.tick = lambda t: round(max(0, t - 1.0), 2) if 1.0 <= t < 1.3 else -1
    def ap(u): bpy.context.view_layer.update(); q = p.root.matrix_world @ V((.13, -.40, 1.02)); e.location = q + V((0, 0, -4.9 * u * u * 1.4)) if u >= 0 else (0, 0, -5); e.rotation_euler = (u * 4, u * 3, 0)
    sh.apply = ap
    if hall: G.camera((-.86, 1.60, 1.30), (-1.44, 3.6, .98), 38, 2.2, (-1.5, 3.4, 1.1), -2); light('AREA', (-.6, 2.0, 1.9), (-1.5, 3.6, 1.05), 17, (1, .72, .46), .3); light('AREA', (-1.9, 4.6, 2.2), (-1.5, 3.7, 1.2), 34, (1, .62, .34), .4)
    else: place['trolley'].location = (.92, 9, 0); there('toby') and sh.still.append(bystander('toby', place, (-.52, 1.62, 40), 'pruitt', mood='terror')); G.camera((.40, -.30, 1.34), (-.08, 1.85, 1.0), 40, 2.2, (0, 1.6, 1.1), 1); halllight()
    return sh
SPECIAL['binned2'] = SPECIAL['binned']
# ---------------------------------------------------------------- the dining room
@moment('allstand')
def _(b, place):
    """All of them, all at once, with their napkins still on."""
    T = b['len']; sh = Shot(T, place); dinelight(); light('AREA', (0, 1.2, 2.7), (0, 3.3, 1.0), 60, (1, .70, .38), .9); spots = [(-2.35, 2.70, 20), (-1.60, 3.05, 12), (-.80, 2.95, 6), (-.05, 3.20, 0), (.70, 2.95, -6), (1.45, 3.20, -14), (2.25, 2.75, -24), (-1.15, 3.65, 8), (.35, 3.75, -4)]; down_ = dict(sink=.36, aL=(.14, -.36, .72), aR=(-.14, -.36, .72), pL=FLOOR, pR=FLOOR, feet=(-.30, .02))
    for i, (x, y, t) in enumerate(spots): j = .03 * (i % 3); guest_at(sh, 20 + i, x, y, t, [(1.05 + j, dict(sink=0, feet=(0, 0), aL=down['aL'], aR=down['aR'], w=dict(sink=11, feet=11))), (1.9 + j, dict(nod=(-2, 0, 0), look=(0, 0, 0), lid=(46, -38, 0), quiet='rest', w=dict(nod=9)))], 'smile', dict(down_, look=(0, -10, 0)))
    act('chef', [(0, dict(at=(1.75, 2.30, 0), turn=-34, nod=(0, -10, 0), look=(-10, 0, 0), aL=(.20, -.16, .74), aR=(-.20, -.16, .74), pL=IN, pR=IN)), (.75, dict(aL=(.34, -.30, 1.16), aR=(-.34, -.30, 1.16), pL=UP, pR=UP, hL='open', hR='open', w=dict(aL=12, aR=12)))], sh, 'smile', stare=1); G.camera((-.30, -1.62, 1.66), (.04, 2.4, 1.06), 28, 3.4, (0, 2.8, 1.1), 1.2); return sh
def eats(w, m, keys, up=.0, chef=None, refill=False):
    """Somebody, and one bowl of soup."""
    def f(b, place):
        sh = Shot(b['len'], place); p = actor(w); give(p, 'spoon', 1, (0, -.01, .02), (10, 0, 0), plumb=True); act(w, [(0, dict(SIT, at=(m[0], m[1], 0), turn=m[2], hR='grip', pR=LEFT, aR=(-.10, -.40, .86), nod=(-8, 0, 4), look=(0, -12, 0)))] + keys, sh, 'rest', show=('spoon',), gest=0); L.bowl((m[0] + .02, 1.62, .752)) if abs(m[0] + .52) < .1 else None
        chef and act('chef', [(0, dict(at=(m[0] + .74, m[1] + .22, 0), turn=-52, body=(18, 0, 0), nod=(-6, -8, 4), look=(-8, -6, 0), aL=(.12, -.44, .96), aR=(-.24, -.40, .92), pL=FLOOR, pR=FLOOR, hL='flat', hR='flat')), (1.7, dict(nod=(-4, -8, 11), quiet='grin', w=dict(nod=4)))], sh, 'menace' if False else 'rest', stare=1, pant=1.2)
        [sh.still.append(bystander(q, place, place['marks'][q], w, first=dict(SIT))) for q in ('dee', 'marcus', 'rosalind') if q != w and there(q) and math.hypot(place['marks'][q][0] - m[0], 0) > .6]; h = 1.07 * U.CAST[w]['tall'] + .22 - .17; s = 1 if m[0] < .5 else -1; far = .36 if chef else 0; G.camera((m[0] + s * .32 - far * .3, m[1] - 1.62 - far, h + .06), (m[0] + s * .02 + far * .5, m[1], h - .10), 50 - far * 22, 2, (m[0], m[1] - .15, h), 1); keylight('dining', m, h, -s, 1.25); return sh
    return f
SPECIAL['spoon_r'] = eats('rosalind', (.92, 2.14, -6), [(.35, dict(aR=(-.05, -.27, 1.02), nod=(-2, 0, 0), look=(0, 0, 0), quiet='O')), (.75, dict(aR=(-.10, -.40, .86), quiet='smile')), (1.15, dict(aR=(-.05, -.27, 1.02), quiet='O')), (1.55, dict(aR=(-.10, -.40, .86), quiet='smile', nod=(0, 0, 6))), (2.0, dict(aL=(.18, -.46, .98), hL='open', pL=UP, nod=(2, -14, 9), look=(-14, 2, 0)))])
SPECIAL['spoon_t'] = eats('toby', (-.52, 2.14, 4), [(0, dict(brow=(12, 26, 0), lid=(54, -50, 14), aL=(-.05, -.38, .85), hL='grip', pL=RIGHT)), (.55, dict(aR=(-.07, -.33, .97), aL=(-.02, -.33, .95), look=(10, 6, 0))), (1.25, dict(aR=(-.05, -.26, 1.00), aL=(.01, -.27, .98), quiet='O', nod=(0, 0, 0))), (1.7, dict(quiet='rest', aR=(-.10, -.38, .88), aL=(.12, -.36, .84), lid=(-8, -24, 8))), (2.2, dict(quiet='smile', nod=(4, 0, 8), lid=(20, -30, 8), brow=(12, 22, 0)))], chef=1)
SPECIAL['spoon_d'] = eats('dee', (-.05, 2.14, 0), [(0, dict(brow=(4, 14, 0), lid=(40, -40, 6))), (.6, dict(aR=(-.06, -.32, .98), look=(0, -6, -6))), (1.2, dict(aR=(-.04, -.26, 1.03), quiet='O', nod=(0, 0, 0), lid=(-14, -20, 0))), (1.6, dict(quiet='rest', aR=(-.10, -.38, .90))), (2.1, dict(quiet='smile', nod=(5, 0, 7), lid=(-4, -24, 6), brow=(12, 20, 0)))])
def tobysits(b, place): m = (-.52, 2.14, 4); L.bowl((m[0] + .02, 1.62, .752)); sh = shot(b, place, 'toby', m, (.26, -1.70, .05), (.03, -.13), 50, h=1.07 * U.CAST['toby']['tall'] + .02, side=-1, k=1.25, first={k: v for k, v in SIT.items() if not (b['gest'] != 'none' and k[0] in 'aph')}); sh.still.append(bystander('rosalind', place, place['marks']['rosalind'], 'toby', first=dict(SIT))); return sh
for _b in BEATS.values():
    if _b['node'] == 'eat_t' and _b.get('who') == 'toby': SPECIAL[_b['id']] = tobysits
# ---------------------------------------------------------------- the spa
@moment('swap')
def _(b, place):
    """A piece of paper for a piece of paper."""
    T = b['len']; sh = Shot(T, place); bathers(place, sh); place['lounger'].location.x = 2.9; dk, vk = (-.42, 1.32, 74), (.44, 1.36, -76); dp, _x = act('dee', [(0, dict(down, at=(dk[0], dk[1], 0), turn=dk[2], nod=(-6, 0, 0), look=(0, -8, 0), brow=(8, 20, 0), aR=(-.12, -.28, .92), hR='relaxed', pR=UP)), (.5, dict(aR=(-.03, -.42, 1.02))), (1.35, dict(aR=(-.10, -.26, .90), hR='open'))], sh, 'rest', trem=.4); v = actor('vane'); give(v, 'page', 0, (0, -.02, -.01), (0, 0, 30), plumb=True); vp, _x = act('vane', [(0, dict(down, at=(vk[0], vk[1], 0), turn=vk[2], nod=(-2, 0, 6), look=(0, -4, 0), aL=(.34, -.06, .84), hL='grip', pL=IN, aR=(-.14, -.28, .96), pR=UP, hR='open')), (.75, dict(aR=(-.02, -.40, 1.00))), (1.35, dict(aR=(-.16, -.26, 1.06), quiet='grin', nod=(2, 0, 9)))], sh, 'smile', show=('page',)); e, _o = goods('envelope'); sh.movers = [e]; sh.tick = lambda t: (round(ez((t - 1.0) / .30), 2), round(t, 2))
    def ap(q): bpy.context.view_layer.update(); a, c = dp.limbs[1]['grip'].matrix_world.translation, vp.limbs[1]['grip'].matrix_world.translation; e.location = a.lerp(c, q[0]) + V((0, -.03, .02)); e.rotation_euler = (0, 0, .5)
    sh.apply = ap; G.camera((.02, -.72, 1.40), (.0, 1.5, 1.05), 38, 2.4, (0, 1.3, 1.1), 1); light('AREA', (-.9, .1, 2.1), (0, 1.35, 1.1), 34, (1, .80, .60), .4); light('AREA', (1.2, .2, 1.4), (0, 1.35, 1.1), 14, (.10, .85, .75), .4); return sh
def floater(at, turn=0, s=1.6):
    """Page two, face up on the water. Returns the sheet, its lines and the ink that comes off them."""
    e = bpy.data.objects.new('floater', None); bpy.context.scene.collection.objects.link(e); sh_ = box((0, 0, 0), (.21, .28, .003), K.paint((.88, .85, .74), .8, 0), bevel=0); ln = [box((-.01 if i % 3 else -.03, .105 - i * .024, .003), (.155 if i % 3 else .11, .008, .001), K.paint((.05, .05, .16), .8, 0), bevel=0) for i in range(9)]; g = random.Random(7); wt = K.paint((.30, .33, .52), .95, 0); bl = [ball((g.uniform(-.10, .10), g.uniform(-.13, .13), .004), 1, wt, (1, 1, .04)) for _ in range(16)]
    for o in [sh_] + ln + bl: o.parent = e
    e.location = at; e.rotation_euler.z = turn * D; e.scale = (s,) * 3; return e, ln, bl
@moment('inkrun')
def _(b, place):
    """Every word he wrote, going out across the water."""
    T = b['len']; sh = Shot(T, place); place['lounger'].location.x = 3.2; X, Y = .10, 2.55; e, ln, bl = floater((X, Y, -.112), 14, 1.7); r = [random.Random(i).uniform(.028, .066) for i in range(len(bl))]; sh.full = True; sh.tick = lambda t: round(t, 2); G.camera((X - .20, Y - .78, 1.02), (X, Y + .03, -.12), 46, 3.2, (X, Y, -.11), 3); light('AREA', (X - .7, Y - .4, 1.4), (X, Y, -.1), 22, (1, .84, .66), .4); light('AREA', (X + .8, Y + .3, 1.0), (X, Y, -.1), 9, (.2, .95, .85), .4)
    def ap(t):
        flow(place, t * .10); e.location = (X + .02 * S(t * 1.1), Y + .03 * t, -.112 + .004 * S(t * 2.3)); e.rotation_euler = (.03 * S(t * 1.7), .04 * S(t * 1.3), (14 + 5 * t) * D)
        for i, o in enumerate(ln): u = ez((t - .3 - .10 * i) / 1.2); o.scale = (1 + .12 * u, 1 + 1.6 * u, 1); o.hide_render = u > .97; paintmat(o).default_value = tuple(a + (c - a) * u * .8 for a, c in zip((.05, .05, .16), (.62, .62, .66))) + (1,)
        for i, o in enumerate(bl): u = ez((t - .4 - .06 * i) / 1.9); o.scale = (max(.001, r[i] * u), max(.001, r[i] * u * .9), .0012)
    sh.apply = ap; return sh
@moment('tackle')
def _(b, place):
    """He did not think about it. If he had thought about it he would not have done it."""
    T = b['len']; sh = Shot(T, place); bathers(place, sh); hit = 1.05; place['lounger'].location.x = 2.7; v = actor('vane'); give(v, 'page', 1, (0, -.02, -.01), plumb=True); act('vane', [(0, dict(down, at=(.28, 1.36, 0), turn=-24, nod=(0, 0, 6), look=(-6, 0, 0), aR=(-.24, -.32, 1.12), hR='grip', pR=LEFT)), (hit - .30, dict(nod=(4, -40, 0), look=(-22, 0, 0), brow=(18, 18, 0), lid=(56, -48, 6), quiet='O', w=dict(nod=12))), (hit, dict(w=dict(tip=8, at=7, aL=16, aR=16), aL=(.46, -.30, 1.25), aR=(-.40, -.36, 1.40), hL='open', hR='open', quiet='scream', tip=-58, at=(.46, 2.05, .02), hide='page')), (hit + .34, dict(at=(.50, 2.75, -1.15), tip=-84)), (hit + .75, dict(gone=True))], sh, 'smile', show=('page',))
    act('marcus', [(0, dict(down, at=(-1.72, .10, 0), turn=128, walk=15, body=(10, 0, 0), aL=(.22, -.36, 1.0), aR=(-.22, -.36, 1.0), hL='claw', hR='claw', brow=(4, -4, 0), lid=(56, -50, 0), w=dict(at=3.4))), (.03, dict(at=(-.02, 1.22, 0))), (hit - .15, dict(walk=0, tip=34, aL=(.16, -.52, 1.1), aR=(-.16, -.52, 1.1), at=(.02, 1.40, .10), w=dict(at=9, tip=9, aL=14, aR=14))), (hit + .12, dict(tip=62, at=(.10, 1.95, .02))), (hit + .42, dict(at=(.12, 2.45, -1.15))), (hit + .80, dict(gone=True))], sh, 'scream', carry=1); there('rosalind') and act('rosalind', [(0, dict(down, at=(-1.95, 1.35, 0), turn=80, nod=(0, -10, 0))), (hit + .2, dict(aL=(.05, -.25, 1.06), aR=(-.05, -.25, 1.04), pL=IN, pR=IN, hL='open', hR='open', brow=(18, 14, 0), quiet='O'))], sh, 'smile')
    G.camera((-.42, -1.65, 1.55), (.04, 2.0, .84), 30, 3, (.1, 1.5, .9), -2); light('AREA', (-1.2, -.6, 2.2), (.15, 1.5, .9), 62, (1, .8, .6), .4); dr = drops(0, 60, 4); T0 = hit + .46; pg, ln, bl = floater((0, 0, -5), 20, 1.0); [setattr(o, 'hide_render', True) for o in bl]; sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .10 + (.34 * max(0, t - T0)))
        for o, a, v_, z in dr: u = t - T0; q = max(0, u); o.location = (.30 + v_ * C(a) * q, 2.62 + v_ * .7 * S(a) * q, -.10 + z * 1.1 * q - 4.9 * q * q) if 0 < u < 1.2 else (0, 0, -5); o.scale = (1.2, 1.2, 1.5)
        u = max(0, t - hit); z = 1.45 + .9 * u - 1.0 * u * u; pg.location = (.10 - .30 * min(u, 1.9) + .10 * S(u * 5), 1.75 + .30 * min(u, 1.9), max(-.112, z)) if u > 0 else (0, 0, -5); k = 1 if z > -.112 else 0; pg.rotation_euler = (k * .7 * S(u * 6), k * .6 * C(u * 5), 1.2 * u)
    sh.apply = ap; return sh
@moment('reachin')
def _(b, place):
    """She gets it out with two fingers."""
    T = b['len']; sh = Shot(T, place); bathers(place, sh); g = 1.55; p = actor('dee'); give(p, 'page', 1, (0, -.03, -.05), plumb=True); place['lounger'].location.x = 2.8; act('dee', [(0, dict(at=(-.62, 1.52, 0), turn=96, sink=.40, feet=(.12, .08), body=(26, 0, 0), nod=(-16, 0, 0), look=(0, -14, 0), aL=(.22, -.30, .50), pL=FLOOR, hL='flat', aR=(-.16, -.40, .56), pR=FLOOR, hR='open', brow=(6, 16, 0), eR=(-.7, .1, .9))), (.55, dict(body=(48, -10, 0), aR=(-.24, -.50, .14), nod=(6, 0, 0), quiet='grit', w=dict(body=7, aR=9))), (g, dict(show='page', hR='grip')), (g + .15, dict(body=(12, 0, 0), aR=(-.18, -.38, 1.02), pR=LEFT, nod=(-6, -12, 0), look=(-8, -10, 0), quiet='rest', brow=(14, 18, 0), w=dict(body=6, aR=7)))], sh, 'grit', trem=.6); there('rosalind') and sh.still.append(bystander('rosalind', place, (-1.35, 1.30, 70), 'dee', mood='scared'))
    G.camera((-.15, -1.10, 1.10), (-.30, 1.7, .60), 36, 2.6, (-.4, 1.4, .7), -1.5); light('AREA', (-1.2, -.4, 2.0), (-.5, 1.5, .6), 50, (1, .8, .6), .4); dr = drops(0, 22, 5); e, ln, bl = floater((-.04, 1.92, -.112), 30, .95); [setattr(o, 'hide_render', True) for o in bl]; sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        flow(place, t * .12 + .2 * max(0, min(1, t - .6))); e.location = (.06 - .07 * min(t, 1.4), 1.92, -.112 + .004 * S(t * 3)) if t < g else (0, 0, -5)
        for o, a, v, z in dr: u = t - g - .1; q = max(0, u); o.location = (-.10 + v * .3 * C(a) * q, 1.80 + v * .25 * S(a) * q, .10 + z * .3 * q - 4.9 * q * q) if 0 < u < .6 else (0, 0, -5); o.scale = (.6,) * 3
    sh.apply = ap; return sh
def poolside(b, place):
    """Up to the chest in it."""
    if b['who'] == 'vane': return POOL0(b, place)
    sh = Shot(length(b), place); bathers(place, sh); say(b, b['who'], place, (-.32, 2.45, 6, -.74), sh, 'front', first=dict(aL=(.30, -.30, .98), aR=(-.26, -.32, 1.0), hL='open', hR='open', pL=FLOOR, pR=FLOOR), extra=[(LEAD + .2 + i * .5, dict(aL=(.30, -.30, .96 + .08 * (i % 2)), body=(8 - 6 * (i % 2), 0, 0))) for i in range(8)]); act('vane', [(0, dict(at=(.72, 3.30, -.78), turn=-20, nod=(6, 0, -8), look=(0, 6, 0), lid=(54, -48, 6), brow=(18, 20, 0), aL=(.36, -.30, 1.20), aR=(-.34, -.30, 1.14), hL='claw', hR='claw', pL=OUT, pR=OUT)), *[(.25 + i * .3, dict(aL=(.36, -.30, 1.24 - .2 * (i % 2)), aR=(-.34, -.30, 1.06 + .2 * (i % 2)))) for i in range(12)]], sh, 'scream'); G.camera((-.62, .60, 1.02), (-.26, 2.5, .56), 42, 2, (-.3, 2.3, .6), 2); light('AREA', (-1.1, 1.0, 1.7), (-.3, 2.4, .6), 26, (1, .8, .6), .3); sh.tick = lambda t: round(t, 2); sh.apply = lambda t: flow(place, t * .16); return sh
POOL0 = SPECIAL['pool']; SPECIAL['pool'] = poolside
def shecomes(b, place):
    """Mrs. Pruitt, wherever she is wanted."""
    if b['set'] == 'bedroom': return DOOR0(b, place)
    if b['set'] == 'spa': place['lounger'].location.x = 3.0; bathers(place, sh := shot(b, place, 'pruitt', (-.42, 1.32, 14), (-.30, -2.05, .05), (.04, -.24), 44, side=1, k=1.2, look='front', gest='mop')); return sh
    place['trolley'].location = (.90, 9.5, 0); sh = shot(b, place, 'pruitt', (.06, 2.35, -2), (-.28, -2.35, .02), (.02, -.24), 42, side=1, k=1.2, look='front', gest='mop', quiet='smile', extra=[(LEAD + cut(b)[2], dict(nod=(-2, 0, 11), quiet='grin'))]); light('AREA', (0, 7.8, 2.2), (0, 4, .9), 90, (.2, .95, .5), .8); return sh
DOOR0 = SPECIAL['doorway']; SPECIAL['doorway'] = shecomes
@moment('ask_spa')
def _(b, place):
    """Page two, held out over the water by one corner."""
    sh = Shot(ALEN, place); bathers(place, sh); m = (.86, 1.22, -20); give(actor('vane'), 'page', 1, (0, -.02, -.12), plumb=True); act('vane', [(0, dict(at=(m[0], m[1], 0), turn=m[2], nod=(1, -4, 5), look=(-4, 0, 0), aR=(-.30, -.34, 1.16), hR='grip', pR=LEFT, aL=(.20, -.18, .74), pL=IN)), (.7, dict(aR=(-.27, -.34, 1.19))), (1.4, dict(aR=(-.33, -.34, 1.15), nod=(2, 4, -5))), (2.1, dict(aR=(-.29, -.34, 1.18)))], sh, 'smile', show=('page',)); G.camera((-.15, -1.10, 1.42), (.38, 1.45, 1.06), 36, 2.4, (.8, 1.1, 1.3), 1); keylight('spa', m, 1.4, -1, 1.25); return sh
# ---------------------------------------------------------------- the people you said no to
def overshoulder(sh, x, y, turn=180, ride=None, who='marcus', by='dennis', keys=(), dkeys=(), voice=None, quiet='E', mood=True):
    """One of them over the other one's shoulder, like luggage. Seen from behind the one who is carrying."""
    s = 1; f = (lambda t: ride(t)) if ride else (lambda t: (x, y, 0)); th = 104
    act(by, [(0, dict(down, turn=turn, walk=4.4 if ride else 0, aR=(-.17, -.30, 1.06), pR=LEFT, hR='flat', fR=(.6, 0, .2), aL=(.24, -.06, .66), nod=(-2, 0, 0), body=(0, 3, 0), lid=(26, -28, 6))), *dkeys], sh, 'smile', ride=lambda t: (*f(t)[:2], 0), carry=1, stare=1)
    k = dict(at=(0, 0, 1.30), tip=th, turn=0, feet=(-1.6, 0), nod=(58, 0, 0), look=(0, 6, 0), aL=(.20, -.30, 1.16), aR=(-.20, -.30, 1.16), pL=FLOOR, pR=FLOOR, hL='open', hR='open', eL=(.6, .1, .9), eR=(-.6, .1, .9), brow=(16, 24, 0), lid=(58, -54, 10)); r = lambda t: (f(t)[0] + .17, f(t)[1] + .66, 0); return k, r
def upside(b, place):
    """What he looks like from behind the man who has got him."""
    dawn = b['set'] == 'lobbydawn'; sh = Shot(length(b), place); x, y = (.06, 2.05) if not dawn else (.34, 2.15)
    if not dawn: place['trolley'].location = (.92, 9.5, 0); light('AREA', (0, 7.4, 2.2), (0, 4, 1.), 90, (.2, .95, .5), .8)
    else: dawnlight(); guests(place, [q for q in QUEUE if q[0] < -.6 or q[1] > 4.2][:9], sh=sh, cases=.6, seed=9)
    k, r = overshoulder(sh, x, y, dkeys=[(LEAD + .9, dict(body=(0, 3, -10), nod=(0, -34, 6), look=(-16, 0, 0), w=dict(body=4, nod=4)))]); d = cut(b)[2]; say(b, 'marcus', place, (x + .17, y + .66, 0), sh, 'front', first=k, gest='none', ride=r, carry=1, extra=[(0, k)] + [(LEAD + .1 + i * .42, dict(aL=(.24 + .12 * (i % 2), -.42, 1.20 + .1 * (i % 2)), aR=(-.30 + .12 * (i % 2), -.42, 1.28 - .1 * (i % 2)), nod=(58 - 6 * (i % 2), 5 * (-1) ** i, 4 * (-1) ** i))) for i in range(int(d / .42) + 1)])
    G.camera((x + .30, y - 1.95, 1.12), (x + .10, y + .1, 1.00), 40, 2.4, (x + .15, y - .35, 1.0), 2); light('AREA', (x + .8, y - 1.6, 1.8), (x + .1, y - .2, .95), 36, (1, .72, .46), .4); light('AREA', (x - .9, y - 1.0, 1.0), (x, y, 1.0), 12, (.35, 1, .55) if not dawn else (.45, .52, .95), .4); return sh
SPECIAL['upside'] = upside
@moment('carried')
def _(b, place):
    """Up he goes. It is no trouble at all."""
    T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 9.5, 0); halllight(); light('AREA', (0, 7.4, 2.2), (0, 4, 1.), 90, (.2, .95, .5), .8); x, y = .02, 2.05; g = 1.15
    act('dennis', [(0, dict(down, at=(x, y, 0), turn=2, nod=(-6, 0, 8), look=(0, -4, -5), body=(0, 0, 0), aL=(.20, -.40, .92), aR=(-.20, -.40, .92), pL=RIGHT, pR=LEFT, hL='open', hR='open')), (.55, dict(sink=.20, body=(30, 0, 0), aL=(.14, -.46, .66), aR=(-.14, -.46, .66), w=dict(sink=8, body=8))), (g, dict(sink=0, body=(-4, 0, 0), aL=(.18, -.20, 1.16), aR=(-.10, -.30, 1.04), hL='flat', nod=(0, 0, 12), look=(0, 0, -5), quiet='grin', w=dict(sink=5, body=6))), (2.3, dict(body=(0, -4, 0), nod=(-3, 0, -6), w=dict(body=3, nod=3)))], sh, 'smile', stare=1, carry=1)
    lift = lambda t: ez((t - .75) / .75); act('marcus', [(0, dict(down, at=(0, 0, 0), turn=0, nod=(4, 0, 0), aL=(.20, -.40, 1.02), aR=(-.20, -.40, 1.02), pL=OUT, pR=OUT, hL='open', hR='open', brow=(16, 22, 0), lid=(58, -54, 6))), (.72, dict(quiet='scream', tip=72, w=dict(tip=6))), (1.0, dict(tip=112, feet=(-1.3, 0), at=(0, 0, 1.34), aL=(.24, -.36, 1.26), aR=(-.24, -.36, 1.26), w=dict(at=6, feet=5))), (1.8, dict(aL=(.34, -.30, 1.30), aR=(-.14, -.36, 1.20), quiet='E')), (2.2, dict(aL=(.14, -.36, 1.20), aR=(-.34, -.30, 1.30))), (2.6, dict(aL=(.34, -.30, 1.30), aR=(-.14, -.36, 1.20)))], sh, 'grit', trem=1, pant=8, ride=lambda t: (x + .20 * lift(t), y - .52 - .10 * lift(t), 178))
    G.camera((-.42, -1.05, 1.46), (.04, 2.1, 1.08), 34, 2.6, (.0, 1.8, 1.2), -1.5); return sh
def ledaway(b, place):
    """Down the back stairs, one way or another."""
    if b['node'] == 'd_marcus':
        T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 10.6, 0); halllight(1.0); light('AREA', (0, 8.8, 2.2), (0, 5, .8), 100, (.2, .95, .5), .8); Y = lambda t: 1.9 + 1.0 * t; k, r = overshoulder(sh, .0, 1.9, ride=lambda t: (.0, Y(t), 0)); act('marcus', [(0, k), *[(.3 + i * .4, dict(aL=(.22 + .1 * (i % 2), -.44, 1.24), aR=(-.30 + .1 * (i % 2), -.44, 1.24), nod=(60, 5 * (-1) ** i, 0))) for i in range(6)], (2.6, dict(aL=(.12, -.40, 1.20), aR=(-.12, -.62, 1.12), hR='open', nod=(64, 0, 0), quiet='sad', w=dict(aR=4)))], sh, 'scream', ride=r, carry=1, trem=1); G.camera((.20, -.70, 1.36), (.04, 4.0, 1.05), 34, 3, (0, 2.6, 1.1), 1.5); return sh
    return LED0(b, place)
LED0 = SPECIAL['led']; SPECIAL['led'] = ledaway
STAY0 = SPECIAL['stayed']; SPECIAL['stayed_m'] = STAY0
@moment('ask_st_d')
def _(b, place):
    """He does not mind which."""
    sh = Shot(ALEN, place); place['trolley'].location = (.92, 9.5, 0); halllight(); light('AREA', (0, 7.4, 2.2), (0, 4, 1.), 90, (.2, .95, .5), .8); x, y = .10, 1.95; act('dennis', [(0, dict(down, at=(x, y, 0), turn=-4, aR=(-.12, -.30, 1.08), pR=LEFT, hR='flat', aL=(.26, -.36, .94), pL=UP, hL='open', nod=(-5, 0, 8), look=(0, 0, -5), brow=(12, 24, 0), lid=(34, -30, 10))), (1.4, dict(nod=(-4, 0, -6), aL=(.24, -.40, .98), w=dict(nod=3)))], sh, 'smile', stare=1, carry=1); act('marcus', [(0, dict(at=(x - .19, y - .60, 1.34), turn=178, tip=108, feet=(-1.5, 0), aL=(.22, -.36, 1.24), aR=(-.22, -.36, 1.24), hL='open', hR='open')), *[(.5 * i, dict(aL=(.18 + .10 * (i % 2), -.38, 1.24), aR=(-.28 + .10 * (i % 2), -.38, 1.24), feet=(-1.5 + .3 * (i % 2), 0))) for i in range(1, 6)]], sh, 'E', trem=.8); G.camera((-.40, -.62, 1.40), (.06, 2.0, 1.10), 34, 2.4, (0, 1.7, 1.2), 1); return sh
@moment('ask_st_p')
def _(b, place):
    """One hand out, and the other one already on his shoulder."""
    sh = Shot(ALEN, place); place['trolley'].location = (.92, 9.5, 0); halllight(); light('AREA', (0, 7.4, 2.2), (0, 4, 1.), 80, (.2, .95, .5), .8); act('pruitt', [(0, dict(down, at=(.02, 1.95, 0), turn=-4, aL=(.40, -.24, 1.02), pL=FLOOR, hL='flat', fL=(.2, -.6, 0), aR=(-.17, -.42, 1.0), pR=UP, hR='open', nod=(-4, 0, 9), look=(0, 0, 0))), (1.4, dict(nod=(-3, 0, -7), aR=(-.16, -.45, 1.03), w=dict(nod=3)))], sh, 'smile', stare=1, pant=.7); act('toby', [(0, dict(down, at=(.46, 1.72, 0), turn=-16, nod=(-2, -10, 0), look=(-10, 2, 0), brow=(12, 26, 0), lid=(54, -50, 14), aL=(.05, -.27, .92), aR=(-.04, -.29, .88), pL=IN, pR=IN)), (.9, dict(look=(20, 6, 0))), (1.6, dict(look=(-12, 2, 0), nod=(-4, -12, -4)))], sh, 'grit', trem=1.2, pant=6); G.camera((-.26, -.45, 1.36), (.14, 1.95, 1.12), 36, 2.2, (.1, 1.7, 1.2), 1); return sh
# ---------------------------------------------------------------- which of us
def onedrop(b, place):
    """One drop, and then you wait."""
    bad = b['act'] == 'testblack'; T = b['len']; sh = Shot(T, place); place['trolley'].location = (.92, 9.5, 0); X, Y, Z_ = .0, .95, 1.10; gl = K.thin((.93, .98, 1), .05); lathe((X, Y, Z_ - .13), [(0, 0), (.024, .006), (.034, .024), (.034, .27), (.040, .276), (.040, .284), (.030, .284), (.029, .028), (0, .012)], gl); lq = K.thin((.78, .90, .95), .22); fill = cyl((X, Y, Z_ - .035), .0285, .150, lq); inp = lq.node_tree.nodes; P_ = inp.get('Principled BSDF'); dk = K.paint((.30, .01, .015), .25, .8); core = cyl((X, Y, Z_ - .035), .0275, .149, dk); drop = ball((X, Y, 0), .011, K.wax((.55, .01, .02)), (1, 1, 1.25)); g = random.Random(3); sw = [ball((X, Y, -5), 1, K.thin((.70, .02, .04), .5)) for _ in range(9)]; sp = [(g.uniform(-.015, .015), g.uniform(-.015, .015), g.uniform(.6, 1.3), g.uniform(.006, .013)) for _ in sw]
    act('dee', [(0, dict(down, at=(X + .06, Y + .62, 0), turn=-2, nod=(-12, 0, 0), look=(0, -8, 0), brow=(8, 18, 0), aR=(-.09, -.56, .98), eR=(-.5, .1, .8), hR='claw', pR=LEFT, aL=(.10, -.30, .92), pL=IN)), (1.9, dict(brow=(18, 22, 0) if bad else (14, 24, 0), lid=(58, -52, 6), quiet='O' if bad else 'grin', nod=(-6, 0, 0), w=dict(nod=7)))], sh, 'rest', trem=.3); G.camera((X - .16, Y - .74, Z_ + .10), (X + .015, Y, Z_ + .035), 52, 2.6, (X, Y, Z_), 1.5); light('AREA', (X - .5, Y - .35, Z_ + .5), (X, Y, Z_), 5, (1, .74, .48), .25); light('AREA', (X + .5, Y + .1, Z_ + .2), (X, Y, Z_), 4, (.55, .85, 1), .25); light('AREA', (X - .1, Y + .30, Z_ - .3), (X, Y, Z_), 2.2, (.75, 1, .85), .2); keylight('corridor', (X + .06, Y + .62, 0), 1.29, -1, .7); base = paintmat(core); sh.full = True; sh.tick = lambda t: round(t, 2); h = .75
    def ap(t):
        u = t - (h - .28); drop.location = (X, Y, Z_ + .33 - 4.9 * u * u * .9) if 0 < u < .28 else (X, Y, Z_ + .33 if u <= 0 else -5); k = ez((t - h) / .9); f = ez((t - h - .55) / .8)
        for o, (a, c, v, r) in zip(sw, sp): q = max(0, t - h) * v; on = 0 < q < 1.4 and f < .9; o.location = (X + a, Y + c, Z_ + .03 - .13 * min(1, q)) if on else (0, 0, -5); s = r * min(1, q * 2) * (1 - f if not bad else 1); o.scale = (max(.001, s), max(.001, s), max(.001, s * 1.7))
        core.hide_render = not bad or t < h + .35; e = ez((t - h - .35) / .9); core.scale = (.35 + .65 * e, .35 + .65 * e, 1); base.default_value = (.30 * (1 - e) + .004, .01 * (1 - e) + .003, .015 * (1 - e) + .005, 1)
    sh.apply = ap; return sh
SPECIAL['testblack'] = SPECIAL['testclear'] = onedrop
def lookround(b, place):
    """She goes from one face to the next, and does not know."""
    sh = Shot(ALEN, place); vial = b['id'] == 'ask_test'; place['trolley'].location = (.92, 9.5, 0); m = (-.10, 1.55, 2); vial and give(actor('dee'), 'vial', 1, (0, -.03, .02), plumb=True); k = dict(aR=(-.13, -.36, 1.10), hR='grip', pR=LEFT) if vial else dict(aL=(.08, -.25, .92), pL=IN); act('dee', [(0, dict(down, at=(m[0], m[1], 0), turn=m[2], nod=(-3, -26, 0), look=(-20, 0, 0), brow=(10, 20, 0), **k)), (1.0, dict(nod=(-3, 6, 3), look=(4, 0, 0), w=dict(nod=6))), (1.9, dict(nod=(-3, 28, 0), look=(20, 0, 0)))], sh, 'rest', show=('vial',) if vial else ()); there('rosalind') and not vial and sh.still.append(bystander('rosalind', place, (-.66, 2.35, 24), 'dee')); G.camera((.16, -.30, 1.36), (-.02, 1.6, 1.15), 40, 2.0, (m[0], m[1] - .15, 1.29), 1); keylight('corridor', m, 1.29, -1, 1.2); return sh
SPECIAL['ask_test'] = SPECIAL['ask_who'] = lookround
# ---------------------------------------------------------------- up the stairs and out of the door, with whoever is left
_ll, _rd = SPECIAL['lobbylight'], SPECIAL['rundoor']
for _x in ('_m', '_t', '_mt'): SPECIAL['lobbylight' + _x] = _ll; PLACE['lobbylight' + _x] = 'stairwell'
def forthedoor(b, place):
    sh = Shot(b['len'], place); dawnlight(); guests(place, [q for q in QUEUE if q[0] < -.2 or q[0] > .9][:11], sh=sh, cases=.6, seed=9); C_ = [c for c in (('dee', .18, .62, 178), ('marcus', .66, .12, 183), ('toby', -.12, -.25, 177)) if c[0] == 'dee' or there(c[0])]
    [act(w, [(0, dict(down, turn=t, walk=15, aL=(.26, -.26, .86), aR=(-.26, -.26, .86), hL='grip', hR='grip', body=(6, 0, 0)))], sh, 'grit', ride=(lambda x, y0: lambda t_: (x, y0 + 2.15 * t_))(x, y0)) for w, x, y0, t in C_]; G.camera((.42, -2.0, 1.45), (.30, 3.2, 1.02), 32, 2.8, (.3, 2.4, 1.1), -2.5); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: None; return sh
for _x in ('', '_m', '_t', '_mt'): SPECIAL['rundoor' + _x] = forthedoor
# ---------------------------------------------------------------- six o'clock: they have come for Birdie
_turn = SPECIAL['allturn']
@moment('allturn', at='lobbydawn')
def _(b, place):
    """Two hundred faces, and one small girl holding your hand."""
    sh = Shot(b['len'], place); dawnlight(); q = guests(place, [k for k in QUEUE if k[1] < 5][:14], sh=None, cases=.6, seed=9); ch = (-1.05, 1.55)
    for i, (p, pf) in enumerate(q): t = math.degrees(p.root.rotation_euler.z); x, y = p.root.location.x, p.root.location.y; a = math.degrees(math.atan2(ch[0] - x, -(ch[1] - y))); act(p.who, [(0, dict(at=(x, y, 0), turn=t, nod=(-5, 0, 5 * (-1) ** i), lid=(24, -26, 6), aL=down['aL'], aR=(-.26, -.02, .60) if 'case' in p.props else down['aR'], pL=RIGHT, pR=LEFT, hR='grip' if 'case' in p.props else 'relaxed')), (.55, dict(nod=(0, 20, 0), look=(20, 0, 0), w=dict(nod=9))), (1.05, dict(turn=t + ((a - t + 180) % 360 - 180) * .8, nod=(3, 4, 6), look=(0, 0, 0), lid=(48, -36, 0), brow=(12, 8, 0), quiet='rest', w=dict(turn=8)))], sh, 'rest', stare=1, pant=.8, seed=i + 1, show=('case',) if 'case' in p.props else ())
    act('dee', [(0, dict(down, at=(ch[0] - .30, ch[1] - .1, 0), turn=140, nod=(0, 0, 0), aL=(.26, -.10, .70), hL='grip', pL=IN)), (1.3, dict(body=(-6, 0, 0), brow=(14, 22, 0), at=(ch[0] - .36, ch[1] - .22, 0)))], sh, 'grit', trem=.5); act('kid', [(0, dict(down, at=(ch[0] + .20, ch[1] - .10, 0), turn=150, nod=(4, 0, 0), aR=(-.17, -.08, .74), hR='grip')), (1.4, dict(nod=(12, -30, 0), look=(-14, 10, 0)))], sh, 'rest'); G.camera((.90, -1.85, 1.95), (-.10, 2.9, .98), 28, 3, (.0, 2.4, 1.1), 1.5); return sh
def tumbler_fill(p, hand, h=.080):
    """What is in the glass she is holding, so that it can go up and down."""
    return [o for o in p.props['tumbler'] if o.data.vertices and abs(o.dimensions.z - .08) < .02]
@moment('cleanglass')
def _(b, place):
    """Water that is only water."""
    T = b['len']; sh = Shot(T, place); dawnlight(); guests(place, [(-.95, 3.4, 10), (1.35, 3.3, -16), (-.35, 3.9, 4), (.75, 4.1, -6)], sh=sh, cases=.4, seed=9); kd, k = actor('dee'), actor('kid'); give(kd, 'clear', 1, (0, -.03, .02), plumb=True); give(k, 'tumbler', 1, (0, -.012, 0), plumb=True); act('dee', [(0, dict(down, at=(-.36, 1.72, 0), turn=62, sink=.30, feet=(.14, .06), body=(12, 0, 0), aR=(-.10, -.38, .98), hR='grip', pR=LEFT, nod=(-10, 0, 0), look=(0, -10, 0), brow=(8, 20, 0))), (.35, dict(aR=(-.05, -.47, 1.12), fR=(0, -.8, 0), w=dict(aR=7))), (1.45, dict(aR=(-.14, -.34, .92), nod=(-3, 0, 4), look=(0, 0, 0), quiet='smile'))], sh, 'rest', show=('clear',))
    act('kid', [(0, dict(down, at=(.26, 1.70, 0), turn=-58, aR=(-.02, -.30, .98), hR='grip', pR=LEFT, aL=(.05, -.29, .94), pL=IN, nod=(-12, 0, 0), look=(0, -12, 0))), (1.65, dict(aR=(-.02, -.215, 1.13), aL=(.04, -.23, 1.08), nod=(12, 0, 0), lid=(-14, -20, 0), quiet='U', w=dict(aR=6, aL=6))), (2.75, dict(aR=(-.05, -.30, .98), nod=(2, 0, 6), look=(0, 4, 0), lid=(50, -40, 0), brow=(14, 10, 0), quiet='grin'))], sh, 'rest', show=('tumbler',)); [act(w, [(0, dict(CLASP, at=(x, 2.42, 0), turn=t, nod=(-10, n_, 5), look=(0, -8, 0))), (2.4, dict(nod=(-8, n_, 11), quiet='smile', w=dict(nod=3)))], sh, 'rest', stare=1, pant=.7) for w, x, t, n_ in (('mom', .42, -14, -4), ('dad', 1.02, -24, -10))]
    st = cyl((0, 0, -5), .006, .16, K.thin((.70, .90, 1), .2)); sh.movers = [st]; sh.tick = lambda t: .62 < t < 1.42; 
    def ap(on): bpy.context.view_layer.update(); g = k.limbs[1]['grip'].matrix_world.translation; st.location = (g.x - .01, g.y - .02, g.z + .12) if on else (0, 0, -5)
    sh.apply = ap; G.camera((-.14, -.55, 1.30), (.10, 1.95, 1.02), 38, 2.6, (.1, 1.6, 1.05), 1); keylight('lobbydawn', (.0, 1.7, 0), 1.2, 1, 1.); return sh
@moment('takenback')
def _(b, place):
    """One on each side."""
    T = b['len']; sh = Shot(T, place); dawnlight(); guests(place, [q for q in QUEUE if q[0] < -.5 or q[0] > 1.0][:11], sh=sh, cases=.6, seed=9); y = lambda t: 1.55 + .62 * t
    for w, x, a_, p_, h_ in (('mom', -.24, 'aR', 'pR', (-.26, -.04, .70)), ('dad', .70, 'aL', 'pL', (.28, -.04, .68))): act(w, [(0, dict(down, turn=180, walk=4.2, **{a_: h_, p_: IN, 'h' + a_[1]: 'grip'}))], sh, 'smile', ride=lambda t, x=x: (x, y(t), 0), carry=1, stare=1)
    act('kid', [(0, dict(down, turn=180, walk=5.5, aL=(.26, -.02, .84), aR=(-.26, -.02, .84), hL='grip', hR='grip', pL=IN, pR=IN)), (.8, dict(body=(0, 0, 34), nod=(4, 58, 0), look=(24, 4, 0), w=dict(body=5, nod=5), brow=(8, 26, 0))), (2.5, dict(body=(0, 0, 0), nod=(-6, 0, 0), look=(0, -6, 0)))], sh, 'sad', ride=lambda t: (.23, y(t) - .06, 0), carry=1); G.camera((-.10, -1.10, 1.34), (.22, 3.0, .92), 35, 3, (.2, 2.4, 1.0), 1); return sh
def crowd_lead(): pass
# ---------------------------------------------------------------- Mr. Halloran's door
def onthedoor(place, u=1.): [setattr(h.rotation_euler, 'z', math.radians(-s * 82 * (1 - u))) for s, h in zip((-1, 1), place['leaves'])]
@moment('handsout')
def _(b, place):
    """Flat, and palms up, the way she made him do it."""
    T = b['len']; sh = Shot(T, place); dawnlight(); bad = b['node'] == 'caught'; who = [w for w in ('dee', 'toby', 'marcus') if w == 'dee' or there(w)] + (['rosalind'] if bad else []); HO = dict(aL=(.14, -.42, .98), aR=(-.14, -.42, .98), pL=UP, pR=UP, hL='open', hR='open', fL=(0, -.8, 0), fR=(0, -.8, 0)); y = 2.05; xs = [-.62 + i * .62 for i in range(len(who))]
    for i, w in enumerate(who): act(w, [(0, dict(down, at=(xs[i], y + .1 * i, 0), turn=52 - 6 * i, nod=(-8, 0, 0), look=(4, -8, 0), brow=(8, 22, 0), **HO)), (1.4 if i else .6, dict(brow=(13, 26, 0)))], sh, 'rest', trem=.4)
    hx = xs[-1] + .78; act('halloranx', [(0, dict(down, at=(hx, 1.62, 0), turn=-104, body=(14, 0, 0), nod=(-12, 0, 4), look=(0, -12, 0), aL=(.10, -.44, 1.0), aR=(-.08, -.46, 1.02), pL=FLOOR, pR=FLOOR, hL='open', hR='open')), (1.0, dict(aR=(-.05, -.54, 1.0), hR='relaxed')), (1.9, dict(nod=(-2, 0, 0) if bad else (-4, 0, 8), look=(0, 0, 0), quiet='sad' if bad else 'smile', brow=(16, 24, 0), body=(4, 0, 0)))], sh, 'rest', trem=2.2); cx = (xs[-1] + hx) / 2; G.camera((cx - .30, -.30, 1.42), (cx - .06, 2.0, 1.04), 38, 2.6, (cx, 1.7, 1.05), 1); keylight('lobbydawn', (cx, 1.75, 0), 1.3, -1, 1.1); return sh
def runs(w):
    def f(b, place):
        """Somebody who was never sick, coming very fast."""
        T = b['len']; sh = Shot(T, place); dawnlight(); guests(place, [q for q in QUEUE if q[0] < -.4 or q[0] > .8][:12], sh=sh, cases=.6, seed=9); y = lambda t: 5.3 - 1.75 * min(t, 2.3); act(w, [(0, dict(down, turn=0, walk=15, body=(8, 0, 0), aL=(.26, -.30, .92), aR=(-.26, -.30, .92), hL='claw', hR='claw', brow=(12, 24, 0), lid=(56, -50, 8))), (2.25, dict(walk=0, body=(20, 0, 0), sink=.05, aL=(.14, -.24, .62), aR=(-.14, -.24, .62), pL=FLOOR, pR=FLOOR, nod=(8, 0, 0), quiet='grin', w=dict(body=6)))], sh, 'E', ride=lambda t: (.22 + .05 * S(t * 5), y(t), 0), pant=12); G.camera((-.05, -.95, 1.32), (.20, 3.2, 1.06), 33, 2.6, (.2, 1.9, 1.15), -2); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: None; return sh
    return f
SPECIAL['runs_t'], SPECIAL['runs_m'] = runs('toby'), runs('marcus')
@moment('dooropens')
def _(b, place):
    """He has been holding it all night. It takes him a moment to stop."""
    T = b['len']; sh = Shot(T, place); dawnlight(); light('AREA', (-.8, 3.6, 2.3), (.2, 5.6, 1.1), 44, (1, .72, .46), .5); act('halloranx', [(0, dict(down, at=(.25, 5.72, 0), turn=0, aL=(.40, .06, 1.08), aR=(-.40, .06, 1.08), hL='flat', hR='flat', pL=IN, pR=IN, nod=(-6, 0, 4), look=(0, -6, 0), body=(-4, 0, 0))), (.6, dict(aL=(.24, -.10, .80), aR=(-.24, -.10, .80), hL='relaxed', hR='relaxed', nod=(-2, 0, 0))), (.95, dict(at=(-.52, 5.35, 0), turn=26, walk=3, w=dict(at=3, turn=4))), (2.0, dict(walk=0, nod=(-5, 0, 8), quiet='smile'))], sh, 'sad', trem=2); lv = place['leaves']; fl = [ball((0, 0, -5), .012, K.wool((.95, .97, 1), 1.4)) for _ in range(50)]; g = random.Random(4); p = [(g.uniform(-.8, 1.3), g.uniform(0, 1), g.uniform(.2, 2.2), g.uniform(.5, 1.2)) for _ in fl]; G.camera((.62, 2.15, 1.46), (.16, 6.0, 1.12), 34, 3, (.2, 5.6, 1.2), 1); sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        u = 1 - ez((t - 1.35) / 1.0); onthedoor(place, u)
        for o, (x, q, z, v) in zip(fl, p): s = max(0, t - 1.6 - q * .4) * v; o.location = (x + .2 * S(s * 5 + q * 9), 6.3 - 1.9 * s, max(.02, z - .5 * s)) if s > 0 else (0, 0, -5)
    sh.apply = ap; return sh
@moment('ask_locked')
def _(b, place):
    sh = Shot(ALEN, place); dawnlight(); onthedoor(place); light('AREA', (-.8, 3.4, 2.2), (.2, 5.5, 1.2), 50, (1, .72, .46), .5); [setattr(o, 'visible_glossy', False) for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'AREA']; act('halloranx', [(0, dict(down, at=(.25, 5.62, 0), turn=0, aL=(.42, .04, 1.10), aR=(-.42, .04, 1.10), hL='flat', hR='flat', pL=IN, pR=IN, nod=(-4, 0, 5), look=(0, 0, 0), body=(-4, 0, 0), brow=(8, 24, 0))), (1.4, dict(nod=(-7, 0, -5), look=(0, -4, 0), w=dict(nod=3)))], sh, 'sad', trem=2.4, pant=4); G.camera((-.12, 3.35, 1.46), (.24, 5.7, 1.18), 36, 2.4, (.25, 5.5, 1.3), 1); return sh
def garycomes(b, place):
    """He has been waiting all night to park that car."""
    sh = Shot(length(b), place); dawnlight(); light('AREA', (-.9, 3.4, 2.2), (.2, 5.0, 1.2), 46, (1, .72, .46), .5); m = (.36, 5.15, 0); place['marks']['gary'] = m; say(b, 'gary', place, m, sh, 'front', gest='keys', quiet='smile', extra=[(LEAD + cut(b)[2], dict(quiet='grin', nod=(-2, 0, 12)))]); act('halloran', [(0, dict(down, at=(-.36, 4.35, 0), turn=150, nod=(0, 0, 0), look=(0, 0, 0))), (.9, dict(body=(-5, 0, 0)))], sh, 'sad', still=True); G.camera((-.02, 2.55, 1.44), (.20, 5.2, 1.18), 40, 2.4, (m[0], m[1] - .15, 1.35), 1); return sh
def garywelcomes(b, place): b['set'] = 'vanout'; return GARY0(b, place)
GARY0 = SPECIAL['garydoor']
for _b in BEATS.values():
    if _b['node'] == 'paid' and _b.get('shot') == 'garydoor': SPECIAL[_b['id']] = garycomes; PLACE[_b['id']] = 'lobbydawn'
    if _b['node'] == 'arrive' and _b.get('who') == 'guest': SPECIAL[_b['id']] = garywelcomes; PLACE[_b['id']] = 'vanout'
    if _b['node'] == 'homeout' and _b.get('who') == 'dee': SPECIAL[_b['id']] = SPECIAL['glassout']
    if _b['node'] == 'tide' and 'say' in _b: PLACE[_b['id']] = 'van'
    if _b['node'] in ('stay', 'keeper', 'desk') and _b.get('gest') in ('phone', 'bell'): SPECIAL[_b['id']] = lambda b, place: atthedesk(b, place)
def atthedesk(b, place):
    """Where she has stood for eleven years."""
    sh = Shot(length(b), place); m = (-2.74, 3.02, 90, .15); dawnlight(); f = dict(aL=(.20, -.34, .96), pL=FLOOR, hL='flat', fL=(0, -.8, .4)); f.update({} if b['gest'] == 'phone' else dict(aR=(-.20, -.34, .96), pR=FLOOR, hR='flat', fR=(0, -.8, .4))); say(b, 'dee', place, m, sh, 'front', first=f); med = b['shot'] == 'med'; G.camera((-.62 if med else -1.02, 2.62, 1.52), (-2.70, 3.02, 1.24 if med else 1.36), 40 if med else 46, 2.2, (-2.6, 3.02, 1.42), 1); keylight('lobbydawn', m, 1.44, 1, 1.); return sh
@moment('coatman', at='roadblock')
def _(b, place):
    """What the coastguard sees."""
    b['set'] = 'roadblock'; sh = shot(b, place, 'guest', (.06, 1.05, 0), (-.20, -1.85, .02), (.02, -.17), 44, side=1, k=1.2, look='front', gest='none', first=dict(aL=(.24, -.40, 1.04), aR=(-.24, -.40, 1.04), pL=UP, pR=UP, hL='open', hR='open'), quiet='smile', extra=[(LEAD + cut(b)[2], dict(quiet='grin', nod=(-2, 0, 11)))]); guests(place, [(-.72, 1.9, 10), (.86, 2.0, -10), (-.28, 2.5, 4), (.50, 2.7, -4), (-1.05, 2.9, 12), (1.15, 3.0, -12)], [21, 23, 24, 25, 26, 28], cases=.6, sh=sh, seed=5, quiet='smile'); return sh
# ---------------------------------------------------------------- the roadblock
@moment('handsfelt', at='roadblock')
def _(b, place):
    """One warm hand after another."""
    b['set'] = 'roadblock'; T = b['len']; sh = Shot(T, place); o, cr, dk = K.paint((.62, .26, .07), .3, .7), K.paint((.86, .80, .66), .35, .6), K.paint((.03, .03, .03), .6, 0); X = .30; [box(*q) for q in (((X, 2.3, .50), (.08, 2.6, 1.00), o), ((X, 2.3, 1.03), (.10, 2.6, .06), cr), ((X, 1.12, 1.35), (.08, .16, .70), cr), ((X, 2.65, 1.35), (.08, .14, .70), cr), ((X, 2.3, 1.76), (.10, 2.6, .14), cr), ((X + .5, 2.3, 1.80), (1.1, 2.6, .06), cr))]; box((X + .9, 2.3, .9), (.05, 2.6, 1.8), dk)
    act('dee', [(0, dict(VSIT, sink=.02, at=(X + .30, 1.86, 0), turn=-80, aL=(.10, -.44, 1.12), aR=(-.12, -.46, 1.12), pL=UP, pR=UP, hL='open', hR='open', fL=(0, -.9, 0), fR=(0, -.9, 0), nod=(-6, 0, 0), look=(0, -8, 0), brow=(10, 24, 0), lid=(50, -46, 10))), (1.9, dict(nod=(-2, -18, 0), look=(-12, 4, 0), brow=(13, 26, 0)))], sh, 'rest', trem=.7); p = actor('coast'); give(p, 'torch', 0, (0, -.03, 0), plumb=True); act('coast', [(0, dict(down, at=(X - .92, 1.60, 0), turn=74, aL=(.16, -.36, 1.24), pL=FLOOR, hL='grip', aR=(-.10, -.34, 1.02), pR=FLOOR, hR='open', nod=(-10, 0, 0), look=(0, -10, 0), body=(8, 0, 0))), (.6, dict(aR=(-.10, -.52, 1.16), hR='relaxed', w=dict(aR=6))), (1.3, dict(aR=(.08, -.52, 1.16))), (1.9, dict(nod=(0, 0, 3), look=(0, 0, 0), brow=(14, 18, 0), aR=(-.04, -.44, 1.08)))], sh, 'rest', show=('torch',))
    light('SPOT', (X - .75, 1.55, 1.40), (X + .05, 1.80, 1.12), 40, (1, .96, .86), .03, 44, .5); G.camera((X - .62, -.35, 1.44), (X - .22, 1.9, 1.14), 40, 2.6, (X - .1, 1.6, 1.12), 1); light('AREA', (X - 1.3, .4, 2.0), (X - .3, 1.7, 1.2), 30, (.66, .78, 1), .4); light('AREA', (X + .5, .7, 1.9), (X, 1.8, 1.2), 16, (1, .62, .36), .4); return sh
# ---------------------------------------------------------------- what happens to the hotel, and to the road
def lamplit(): return [m for m in bpy.data.materials if m.name.startswith('glow') and m.node_tree and m.node_tree.nodes.get('Principled BSDF')]
@moment('firstlight', at='forecourt')
def _(b, place):
    """At first light they do what they said they would do."""
    b['set'] = 'forecourt'; T = b['len']; sh = Shot(T, place); v = place['van']; v.location = (-.35, 1.10, .02); v.rotation_euler.z = 1.3; wins = [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.vertices) and abs(o.dimensions.x - .20) < .012 and abs(o.dimensions.z - .34) < .012]; g = random.Random(2); g.shuffle(wins); hot = K.glow((1, .30, .0), 1.3); hot.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.02, .01, .01, 1); fl = []; tongues = []; cols = [K.glow(c, p_) for c, p_ in (((.80, .10, .0), .55), ((1, .30, .0), 1.25), ((1, .62, .05), 2.6))]
    for m in cols: m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.02, .01, .01, 1)
    for i, (x, z, sc) in enumerate(((-2.3, 2.05, .55), (.35, 3.75, .75), (2.6, 2.05, .6), (-.7, 2.5, .5), (1.5, 2.65, .55), (-1.7, 2.7, .6), (-.3, 4.25, .8))):
        for k, m in enumerate(cols): o = U.locks('flame', [[(dx * sc * .8, dy, -.12), (dx * sc * 1.05, dy, h * sc * .28), (dx * sc * .5 + g.uniform(-.10, .10), dy, h * sc * .62), (dx * sc * .35 + g.uniform(-.16, .16), dy, h * sc)] for dx, dy, h in ((d_, g.uniform(-.08, .06) - k * .06, g.uniform(.55, 1.25) * (1 - k * .24) * (1.15 - abs(d_) * 1.5)) for d_ in (g.uniform(-.30, .30) * (1 - k * .22) for _ in range(13 - 3 * k)))], .075 * sc * (1 - k * .20), m, None, .02); o.location = (x, 1.50, z); tongues.append((o, i * 1.7 + k * 2.1, 1.7 + .32 * i))
    for i, o in enumerate(wins): c = [o.matrix_world @ V(q) for q in o.bound_box]; m_ = sum(c, V()) / 8; f = box((m_.x, m_.y - .025, m_.z), (.205, .012, .345), hot, bevel=0); fl.append((f, .5 + 2.6 * i / len(wins)))
    ls = [light('AREA', (x, -1.2, z), (x, 2.0, z), 0, (1, .36, .08), 1.2) for x, z in ((-2.2, 1.6), (0, 3.0), (2.2, 1.6))]; inp = hot.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; G.camera((-1.35, -7.6, 1.05), (.02, 2.0, 2.10), 34, 9, (0, 2, 2)); sw = blackout(); sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t):
        k = round(1 - ez((t - T + 1.1) / .95), 2); sw(k); n = 0; q = random.Random(int(t * 6)); 
        for o, a in fl: on = t > a; o.hide_render = not on; n += on
        inp.default_value = 1.3 * k * (.75 + .5 * q.random()); [(setattr(o, 'scale', (.3 + .7 * u, 1, max(.001, u * (.80 + .34 * S(t * 9.3 + a * 1.7) * S(t * 5.1 + a))))), setattr(o, 'hide_render', u < .02)) for o, a, t0 in tongues for u in [ez((t - t0) / 1.1)]]; [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value', p_ * k) for m, p_ in zip(cols, (.55, 1.25, 2.6))]; [setattr(l.data, 'energy', 190 * k * n / max(1, len(fl)) * (.8 + .4 * q.random())) for l in ls]; flow(place, t * .10)
    sh.apply = ap; return sh
def seaplane(): return max((o for o in bpy.data.objects if o.type == 'MESH' and o.dimensions.x > 40 and o.dimensions.z < .3), key=lambda o: o.dimensions.y)
@moment('tidein', at='forecourt')
def _(b, place):
    """Too late to go on, and too late to go back."""
    b['set'] = 'forecourt'; T = b['len']; sh = Shot(T, place); v = place['van']; v.location = (-.1, -5.0, -.10); v.rotation_euler.z = 0; sea = seaplane(); z0 = sea.location.z; hl = [light('SPOT', (s * .13 - .1, -5.55, .20), (s * .2 - .1, -9, -.1), 40, (1, .84, .55), .03, 46, .6) for s in (-1, 1)]; G.camera((1.65, -9.9, 1.75), (-.15, -3.2, .15), 34, 9, (-.1, -5.1, .2), -1); sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t): u = ez(t / (T + .8)); sea.location.z = z0 + .36 * u; flow(place, t * .16); v.location.z = -.10 + (.012 * S(t * 2.1) if u > .7 else 0)
    sh.apply = ap; [setattr(o, 'visible_glossy', False) for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'AREA']; return sh
@moment('cardsfloat', at='forecourt')
def _(b, place):
    """She had dealt them each a hand."""
    b['set'] = 'forecourt'; T = b['len']; sh = Shot(T, place); v = place['van']; X, Y = -.1, -6.4; v.location = (X, Y, -.70); sea = seaplane(); sea.location.z += .52; top = sea.location.z + .05; gl = light('POINT', (X, Y - .1, top - .12), None, 7, (1, .74, .36), .10); lamp = ball((X, Y - .1, top - .02), .05, K.glow((1, .78, .42), 6), (1, 1.6, .3)); g = random.Random(4); pc = K.paint((.92, .88, .78), .4); cs = []
    for i in range(11): e = bpy.data.objects.new('card', None); bpy.context.scene.collection.objects.link(e); o = box((0, 0, 0), (.13, .19, .004), pc, bevel=.001); q = box((0, 0, .003), (.05, .05, .002), K.paint((.60, .03, .04) if i % 2 else (.03, .03, .03), .5, 0), (0, 0, 45), 0); o.parent = e; q.parent = e; cs.append((e, X + g.uniform(-.75, .75), Y + g.uniform(-.55, .60), g.uniform(0, 360), g.uniform(-.07, .07)))
    light('AREA', (X - 1.2, Y - 1.4, 2.2), (X, Y, 0), 46, (.55, .66, 1), 1.0); light('AREA', (X + 1.8, Y + 1.6, 1.5), (X, Y, 0), 40, (1, .60, .40), .8); G.camera((X - .35, Y - 1.35, 2.35), (X, Y + .04, top), 40, 5, (X, Y, top), 4)
    [setattr(o, 'visible_glossy', False) for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'AREA']
    def more(t):
        flow(place, t * .12); gl.data.energy = 7 * (.35 if 2.2 < t < 2.35 or t > 3.3 else 1)
        for i, (e, x, y, a, v_) in enumerate(cs): e.location = (x + v_ * t, y + .03 * S(t + i), top + .008 + .005 * S(t * 1.7 + i)); e.rotation_euler = (.06 * S(t * 1.5 + i), .06 * S(t * 1.2 + 2 * i), a * D + .05 * t)
    return ending(sh, T - 1.5, T - .3, more)
@moment('vanleaves', at='lobbydawn')
def _(b, place):
    """There it goes."""
    T = b['len']; sh = Shot(T, place); dawnlight(); causeway(.45); v = L.minivan((.45, 9.2, -.58), 2.0, 180, 1); act('dee', [(0, dict(down, at=(-.42, 2.10, 0), turn=172, nod=(0, 0, 0))), (.6, dict(aR=(-.26, -.14, 1.34), hR='open', pR=OUT, fR=(0, 0, 1.6))), (1.0, dict(aR=(-.34, -.14, 1.32))), (1.4, dict(aR=(-.24, -.14, 1.34))), (1.9, dict(aR=(-.06, -.24, .96), pR=IN, hR='relaxed', nod=(-8, 0, 5), w=dict(aR=4)))], sh, 'sad'); guests(place, [(-1.35, 3.3, 170), (1.35, 3.1, 190), (-1.05, 4.4, 176), (1.25, 4.5, 184)], sh=sh, cases=.6, seed=9); G.camera((.24, -.75, 1.48), (.10, 5.0, 1.06), 34, 3.4, (0, 3.5, 1.2), .5); sh.movers = [v]; sh.tick = lambda t: round(t, 2)
    def ap(t): v.location.y = 9.2 + 1.7 * max(0, t - .3) ** 1.25; v.location.z = -.58 + .006 * (int(t * 6) % 2)
    sh.apply = ap; return sh
def firelight(place, k=1.):
    """Morning, and something that is not morning."""
    ls = [light('AREA', (.25, 8.4, 2.4), (.2, 2.6, .9), 0, (1, .34, .07), 1.8), light('AREA', (3.0, 5.0, 2.8), (.4, 2.4, .8), 0, (1, .40, .10), 1.0)]; return ls, lambda t, u: [setattr(l.data, 'energy', e * k * u * (.72 + .5 * random.Random(int(t * 6) * 7 + i).random())) for i, (l, e) in enumerate(zip(ls, (420, 160)))]
@moment('firstglow', at='lobbydawn')
def _(b, place):
    """It comes up over the sea. It also comes up over the kitchen."""
    T = b['len']; sh = Shot(T, place); dawnlight(); q = guests(place, [k for k in QUEUE if k[1] < 5][:12], sh=None, cases=.7, seed=9); ls, burn = firelight(place)
    for i, (p, pf) in enumerate(q): t = math.degrees(p.root.rotation_euler.z); x, y = p.root.location.x, p.root.location.y; act(p.who, [(0, dict(at=(x, y, 0), turn=t, nod=(-5, 0, 5 * (-1) ** i), lid=(24, -26, 6), aL=down['aL'], aR=(-.26, -.02, .60) if 'case' in p.props else down['aR'], pL=RIGHT, pR=LEFT, hR='grip' if 'case' in p.props else 'relaxed')), (1.7 + .1 * (i % 4), dict(turn=180 + 10 * (-1) ** i, nod=(4, 0, 0), w=dict(turn=2.5)))], sh, 'rest', stare=1, pant=.8, seed=i + 1, show=('case',) if 'case' in p.props else ())
    act('dee', [(0, dict(down, at=(-1.10, 1.15, 0), turn=160, nod=(0, 0, 0))), (2.4, dict(aL=(.04, -.25, 1.0), pL=IN))], sh, 'sad', still=False); there('rosalind') and act('rosalind', [(0, dict(down, at=(-1.62, 1.35, 0), turn=164, nod=(0, 6, 0)))], sh, 'smile', still=True); G.camera((.90, -1.85, 1.95), (-.05, 2.9, 1.02), 28, 3, (.0, 2.4, 1.1), 1.5); sh.full = True; sh.tick = lambda t: round(t, 2); sh.apply = lambda t: burn(t, ez((t - .6) / 2.8)); return sh
@moment('glowgrows', at='lobbydawn')
def _(b, place):
    """Checkout is a little delayed."""
    T = b['len']; sh = Shot(T, place); X, Y = -.05, 1.70; w = L.wood((.36, .21, .13)); cyl((X, Y, .60), .34, .035, w); cyl((X, Y, .30), .035, .60, w); [L.chair((X + s * .66, Y + .06, 0), s * -76) for s in (-1, 1)]; pc = K.paint((.92, .88, .78), .4); g = random.Random(3); [box((X + g.uniform(-.18, .18), Y + g.uniform(-.14, .14), .622 + i * .0012), (.062, .090, .002), pc, (0, 0, g.uniform(-40, 40)), .0008) for i in range(9)]
    sp = [(-1.45, 3.0, 30), (-.85, 3.35, 16), (-.25, 3.05, 4), (.40, 3.35, -8), (1.05, 3.0, -22), (1.65, 3.4, -30), (-1.15, 4.2, 14), (.05, 4.2, 0), (1.0, 4.3, -12)]; q = guests(place, sp, sh=sh, seed=9, quiet='smile'); [[pf.S.__getitem__(c_)[0].__setitem__(slice(None), list(v_ if hasattr(v_, '__len__') else (v_,))) for c_, v_ in dict(sink=.46, feet=(-.40, .08)).items()] + [setattr(pf, 'cur', None), setattr(pf, 'step', -1)] for p, pf in sh.still]
    CARD = dict(aL=(.07, -.32, .90), hL='grip', pL=IN, fL=(0, 0, 1.3), aR=(-.08, -.32, .86), hR='relaxed', pR=UP)
    for who, s in (('dee', -1), ('rosalind', 1)): give(actor(who), 'cards', 0); act(who, [(0, dict(SIT, **CARD, at=(X + s * .64, Y + .04, 0), turn=-s * 74, nod=(-9, 0, 4), look=(0, -9, 0))), (1.0 if s > 0 else 2.4, dict(aR=(-.04, -.50, .80), hR='flat', pR=FLOOR)), (1.6 if s > 0 else 3.0, dict(aR=(-.08, -.32, .86), hR='relaxed')), (3.4 if s > 0 else 1.7, dict(nod=(0, 0, 6), look=(0, 0, 0), quiet='smile', w=dict(nod=3)))], sh, 'smile' if s > 0 else 'rest', show=('cards',))
    dawnlight(); keylight('lobbydawn', (X, Y, 0), 1.15, 1, .8); G.camera((X + .10, Y - 2.55, 1.36), (X, Y + .5, .94), 34, 3, (X, Y, .95), .6); ls, burn = firelight(place, 1.5); sw = blackout(); sh.full = True; sh.tick = lambda t: round(t, 2); T1 = T - 1.5
    def ap(t): k = max(0, 1 - ez((t - T1) / 1.3)); sw(k); burn(t, (.25 + 1.5 * ez(t / T1)) * k)
    sh.apply = ap; return sh
# ---------------------------------------------------------------- three days
@moment('tapoff', at='stairwell')
def _(b, place):
    """The big wheel, all the way round."""
    b['set'] = 'stairwell'; T = b['len']; sh = Shot(T, place); X, Y = -.10, .10; pp, rd = K.brass(.45, (.55, .34, .20)), K.paint((.62, .05, .04), .4, .6); cp = [tube([[(X - .02, Y + .30, 0), (X - .02, Y + .30, 2.6)]], .085, pp), tube([[(X - .60, Y + .30, .72), (X - .02, Y + .30, .72)]], .06, pp)]; [cyl((X - .02, Y + .30, z), .115, .05, pp) for z in (.55, 1.55)]; cyl((X - .02, Y + .16, 1.10), .030, .26, pp, (90, 0, 0))
    def wheel(): bpy.ops.mesh.primitive_torus_add(major_radius=.19, minor_radius=.022, rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(rd); [box((0, 0, 0), (.36, .020, .030), rd, (0, a, 0)) for a in (0, 60, 120)]; cyl((0, 0, 0), .040, .05, rd, (90, 0, 0))
    wh = L.group(wheel, 'wheel'); wh.location = (X - .02, Y + .02, 1.10); box((X - .02, Y + .225, 1.455), (.46, .012, .10), K.paint((.08, .16, .13), .5, .4), bevel=.003); G.word('MAINS WATER', (X - .02, Y + .212, 1.435), .055, K.paint((.90, .84, .66), .6, 0), extrude=.002); act('dee', [(0, dict(down, at=(X + .52, Y - .10, 0), turn=-84, aL=(.10, -.36, 1.10), aR=(-.06, -.40, .96), pL=IN, pR=IN, hL='grip', hR='grip', body=(6, 0, 0), nod=(-6, 0, 0), look=(0, -6, 0), brow=(-2, 4, 0)))] + [(.25 + i * .42, dict(aL=(.10 - .14 * (i % 2), -.38, 1.20 - .22 * (i % 2)), aR=(-.08 + .12 * (i % 2), -.40, .94 + .18 * (i % 2)), body=(6 + 6 * (i % 2), 8 * (-1) ** i, 0))) for i in range(5)] + [(2.35, dict(aL=(.16, -.26, .86), aR=(-.16, -.26, .84), body=(0, 0, 0), nod=(0, 34, 0), look=(14, 0, 0), w=dict(nod=4)))], sh, 'grit', trem=.4); drip = [ball((0, 0, -5), .014, K.thin((.62, .34, .20), .4), (1, 1, 1.5)) for _ in range(6)]; sh.movers = [wh] + drip; sh.tick = lambda t: round(t, 2)
    def ap(t):
        wh.rotation_euler.y = 5.2 * ez(t / 2.3)
        for i, o in enumerate(drip): u = (t * 1.6 + i / 6) % 1; o.location = (X - .52, Y + .22, .66 - .64 * u * u) if t < 2.2 or i == 0 and t < 2.7 else (0, 0, -5)
    sh.apply = ap; G.camera((X + .34, Y - 1.95, 1.34), (X + .10, Y + .1, 1.10), 38, 2.6, (X, Y, 1.1), 1); light('AREA', (X - .55, Y - 1.2, 1.9), (X, Y, 1.1), 26, (1, .74, .48), .4); light('AREA', (X + .7, Y - .8, 1.0), (X, Y, 1.1), 9, (.40, .56, 1), .4); return sh
FLOORSIT = dict(sink=.46, feet=(-.40, .08), aL=(.16, -.32, .56), aR=(-.16, -.32, .56), pL=FLOOR, pR=FLOOR)
def candles(spots): [(L.candle((x, y, 0), .16, 1, 2.6)) for x, y in spots]
@moment('drytaps', at='lobbydark')
def _(b, place):
    """Nobody has asked for anything for two days. That is the frightening part."""
    b['set'] = 'lobbydark'; T = b['len']; sh = Shot(T, place); sp = [(-1.40, 2.6, 30), (-.80, 3.0, 16), (-.15, 2.75, 4), (.50, 3.05, -8), (1.10, 2.7, -22), (-1.15, 3.9, 14), (.10, 3.9, 0), (.90, 4.0, -12), (1.65, 3.6, -26)]; tm = []
    for i, (x, y, t) in enumerate(sp): w = cast_guest(20 + i); p = actor(w); give(p, 'tumbler', 1, (0, -.012, 0), plumb=True); [setattr(o, 'scale', (.001,) * 3) for o in p.props['tumbler'] if o.data.materials and abs(o.dimensions.z - .08) < .015]; act(w, [(0, dict(FLOORSIT, at=(x, y, 0), turn=t, aR=(-.10, -.38, .72), hR='grip', pR=LEFT, nod=(-14, 0, 6 * (-1) ** i), look=(0, -8, 0), lid=(4, -26, 6))), (2.0 + .07 * i, dict(nod=(-4, 0, 6 * (-1) ** i), look=(0, 0, 0), lid=(40, -34, 0), w=dict(nod=4)))], sh, 'rest', show=('tumbler',), stare=1, pant=.5, seed=i + 1)
    candles(((-.52, 1.95), (.82, 2.05), (-1.6, 2.1))); light('AREA', (.0, .6, 1.5), (0, 2.9, .5), 40, (1, .62, .30), .7); light('AREA', (1.8, 5.0, 2.8), (0, 3.2, .6), 60, (.34, .50, 1), 1.0); G.camera((.42, -1.45, 1.38), (.02, 3.0, .68), 31, 3.2, (0, 2.7, .7), 1); return sh
@moment('oneglass', at='lobbydark')
def _(b, place):
    """It looks exactly like water."""
    b['set'] = 'lobbydark'; T = b['len']; sh = Shot(T, place); m = (.10, 2.30, 0); p = actor('dennis'); give(p, 'oneglass', 1, (.12, -.10, .03), plumb=True); act('dennis', [(0, dict(down, at=(*m[:2], 0), turn=0, aL=(.13, -.36, .96), aR=(-.13, -.36, .96), pL=UP, pR=UP, hL='flat', hR='flat', nod=(-12, 0, 6), look=(0, -10, -5))), (1.6, dict(aL=(.13, -.48, 1.02), aR=(-.13, -.48, 1.02), nod=(-4, 0, 11), look=(0, 0, -5), quiet='smile', w=dict(aL=3, aR=3, nod=3)))], sh, 'rest', stare=1, pant=.7, show=('oneglass',)); act('dee', [(0, dict(down, at=(-.34, .92, 0), turn=164, aR=(-.12, -.30, .80), hR='open', pR=FLOOR)), (2.5, dict(aR=(-.40, -.50, 1.06), pR=LEFT, w=dict(aR=2.2)))], sh, 'rest', trem=.8); candles(((-.9, 2.9), (1.2, 3.0))); G.camera((.34, .02, 1.56), (.02, 2.2, 1.16), 38, 2.4, (.10, 1.85, 1.12), -1); light('AREA', (-.8, 1.2, 1.9), (.1, 2.0, 1.1), 17, (1, .66, .34), .3); light('AREA', (.9, 1.7, 1.3), (.1, 1.9, 1.05), 9, (.55, .78, 1), .3); light('AREA', (.3, 3.6, 2.3), (.1, 2.3, 1.2), 26, (.36, .54, 1), .4); return sh
def onelamp(place, falls=0):
    """The whole hotel dark, but for one window at the top."""
    for m in lamplit():
        q = m.node_tree.nodes['Principled BSDF'].inputs; q['Emission Strength'].default_value = 0; q['Base Color'].default_value = (.03, .05, .08, 1) # out, and dark glass by day or night
    for o in bpy.data.objects:
        if o.type == 'LIGHT' and o.data.type == 'POINT': o.data.energy = 0
        if o.type == 'LIGHT' and o.data.type == 'AREA' and o.data.energy < 40: o.data.energy = 0
        if o.type == 'LIGHT' and o.data.energy > 1000: o.data.energy *= .62
    lit = K.glow((1, .66, .28), 9.5); lit.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.03, .05, .08, 1); box((0, 2.165, 3.74), (.215, .016, .355), lit, bevel=0); box((0, 2.15, 3.74), (.016, .012, .34), K.paint((.1, .07, .05), .8, 0), bevel=0); pt = light('POINT', (0, 1.80, 3.74), None, 16, (1, .64, .28), .10); g = random.Random(5); fl = [ball((g.uniform(-5, 5), g.uniform(-7, .5), 0), g.uniform(.010, .022), K.wool((.92, .95, 1), 1.5)) for _ in range(110)] if falls else []; z0 = [g.uniform(0, 7) for _ in fl]
    def snow(t):
        for i, o in enumerate(fl): o.location.z = 6.6 - (z0[i] + t * .55) % 7; o.location.x += .012 * S(t * 2 + i)
    return lit.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], pt, snow
@moment('lampnight', at='outside')
def _(b, place):
    """One small light. Somebody out there is watching it."""
    b['set'] = 'outside'; T = b['len']; sh = Shot(T, place); inp, pt, snow = onelamp(place, 1); G.camera((-1.9, -7.8, 1.15), (.10, 2.4, 2.75), 40, 9); sh.full = True; sh.tick = lambda t: round(t, 2)
    def ap(t): k = 0 if t < .9 else .4 if t < 1.0 else 0 if t < 1.15 else 1; inp.default_value = 9.5 * k; pt.data.energy = 16 * k; flow(place, t * .16); snow(t)
    sh.apply = ap; return sh
@moment('windowdark', at='outside')
def _(b, place):
    """If it goes dark, you do what you like."""
    b['set'] = 'outside'; T = b['len']; sh = Shot(T, place); inp, pt, snow = onelamp(place, 1); G.camera((-1.9, -7.8, 1.15), (.10, 2.4, 2.55), 38, 9); hl = K.glow((1, .92, .74), 0.); [ball((x, -5.2 + .15 * i, .22), .050, hl) for i, x in enumerate((-1.55, -1.32, -.62, -.39, .34, .57))]; bm = [light('SPOT', (x, -5.1, .25), (x * .5, 2.0, 1.4), 0, (1, .92, .74), .06, 34, .7) for x in (-1.43, -.50, .46)]; hi = hl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; on = (2.7, 3.1, 3.45)
    def more(t):
        k = 1 if t < 1.35 else .35 if t < 1.5 else .8 if t < 1.65 else 0; inp.default_value = 9.5 * k; pt.data.energy = 16 * k; hi.default_value = 26 * (t > on[0]); [setattr(l.data, 'energy', 900 * (t > a)) for l, a in zip(bm, on)]; flow(place, t * .16); snow(t)
    sh.full = True; sh.tick = lambda t: round(t, 2); T1 = T - 1.2; blk = [o for o in bpy.data.objects if o.type == 'LIGHT' and o not in bm and o is not pt]; e = [o.data.energy for o in blk]; sky = [m for m in bpy.data.materials if m.name.startswith('storm')][0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; s0 = sky.default_value
    def ap(t): more(t); k = 1 - ez((t - T1) / 1.0); lights_on(blk, e, k); sky.default_value = s0 * k; hi.default_value *= k; [setattr(l.data, 'energy', l.data.energy * k) for l in bm]
    sh.apply = ap; return sh
@moment('lastbottle')
def _(b, place):
    """A mouthful each."""
    T = b['len']; sh = Shot(T, place); y = 1.75; dk, rk = (-.44, y, 70), (.44, y, -72); [put_down('clear', (-.42 + i * .17, 1.02 + .03 * (i % 2), .12), 20 * i) if i != 3 else put_down('clear', (.12, .98, .045), 30).__setattr__('rotation_euler', (math.pi / 2, 0, .8)) for i in range(5)]; dp, _x = act('dee', [(0, {**down, **FLOORSIT, **dict(at=(dk[0], dk[1], 0), turn=dk[2], aR=(-.08, -.36, .92), hR='grip', pR=LEFT, nod=(-10, 0, 4), look=(0, -10, 0), lid=(14, -30, 12), brow=(8, 22, 0))}), (.6, dict(aR=(-.03, -.46, .92))), (1.5, dict(hR='open', aR=(-.10, -.34, .74)))], sh, 'sad', trem=.8); rp, _x = act('rosalind', [(0, {**down, **FLOORSIT, **dict(at=(rk[0], rk[1], 0), turn=rk[2], nod=(-8, 0, 5), look=(0, -8, 0), aL=(.10, -.30, .80), hL='open', pL=RIGHT)}), (.8, dict(aL=(.03, -.44, .90))), (1.4, dict(hL='grip', aL=(.05, -.34, .92))), (1.9, dict(aL=(.02, -.225, 1.10), nod=(9, 0, 0), lid=(-14, -20, 0), quiet='U', w=dict(aL=5))), (2.9, dict(aL=(.08, -.34, .86), nod=(-2, 0, 6), lid=(20, -28, 6), quiet='smile'))], sh, 'rest'); e, o_ = goods('clear'); wt = [o for o in o_ if abs(o.dimensions.z - .135) < .01]; [setattr(o, 'scale', (1, 1, .22)) or setattr(o.location, 'z', o.location.z - .05) for o in wt]; sh.movers = [e]; sh.tick = lambda t: round(t, 2)
    for i, (x, yy, t) in enumerate(((-1.2, 3.0, 24), (-.45, 3.25, 8), (.35, 3.1, -6), (1.15, 3.1, -24))): guest_at(sh, 21 + i, x, yy, t, [], 'rest', dict(FLOORSIT, nod=(-18, 0, 8 * (-1) ** i), lid=(-8, -22, 6)))
    def ap(t): bpy.context.view_layer.update(); a, c = dp.limbs[1]['grip'].matrix_world.translation, rp.limbs[0]['grip'].matrix_world.translation; u = ez((t - 1.2) / .3); e.location = a.lerp(c, u) + V((0, -.03, .03)); e.rotation_euler = (0, -.95 * ez((t - 1.9) / .4) * (1 - ez((t - 2.8) / .3)), .3)
    sh.apply = ap; dawnlight(); G.camera((.10, -.62, 1.05), (.0, 1.9, .76), 36, 2.6, (0, 1.6, .8), 1); keylight('lobbydawn', (0, y, 0), .95, -1, 1.); return sh
# ---------------------------------------------------------------- a year later, with and without them
def places4(shut=()):
    """Four of everything."""
    for x, y, a in ((-.42, 1.62, 0), (.60, 1.62, 0), (-.42, 1.12, 180), (.60, 1.12, 180)): lathe((x, y, .744), [(0, 0), (.088, .002), (.100, .012), (.094, .013), (.080, .007), (0, .006)], K.paint((.90, .88, .80), .2, .8)); box((x + .135, y, .748), (.014, .15, .004), K.brass(.1, (.82, .80, .74)), bevel=.001)
def company4(b, place, n):
    """Everybody else who comes to that kitchen."""
    w = b['who']; dress_home(place, 'xmas'); med = b['shot'] == 'med'; m, off = dict(rosalind=((-.86, 1.66, 46), (.44, -1.62)), toby=((.56, 2.34, -8), (-.24, -2.0)), marcus=((1.16, 1.74, -52), (-.46, -1.55)))[w]; sit = {} if w == 'toby' else {k: v for k, v in SIT.items() if not (b['gest'] != 'none' and k[0] in 'aph')}; w != 'toby' and L.chair((m[0], m[1], 0), m[2], (.16, .28, .24)); place['marks'].update(rosalind=(-.86, 1.66, 46), toby=(.56, 2.34, -8), marcus=(1.16, 1.74, -52)); sh = shot(b, place, w, m, (*off, .03), (.02, -.24 if med else -.14), 38 if med else 46, h=1.07 * U.CAST[w]['tall'] + .22 - (0 if w == 'toby' else .19), side=1, k=1.0, first=sit); tableglow(); return snowing(sh, place)
for _b in BEATS.values():
    if _b['node'] == 'fin_cure' and _b.get('who') in ('rosalind', 'toby', 'marcus'): SPECIAL[_b['id']] = lambda b, place: company4(b, place, 0)
@moment('tablefull', at='home')
def _(b, place):
    """Four hands of cards, and somebody to pick them up."""
    b['set'] = 'home'; T = b['len']; sh = Shot(T, place); dress_home(place, 'xmas'); tableglow(); ck = (.16, .28, .24); L.chair((-.86, 1.62, 0), 62, ck); L.chair((.62, 2.10, 0), 0, ck); g = random.Random(2); pc, bk = K.paint((.92, .88, .78), .4), K.paint((.52, .07, .06), .5, 0); seats = dict(rosalind=(-.84, 1.58, 58), dee=(-.10, 2.06, 4), toby=(.62, 2.10, -8), marcus=(1.12, 1.50, -66)); CARD = dict(aL=(.07, -.32, .92), hL='grip', pL=IN, fL=(0, 0, 1.3), aR=(-.10, -.34, .86), hR='relaxed', pR=UP)
    for i, (w, m) in enumerate(seats.items()): give(actor(w), 'cards', 0); act(w, [(0, dict(SIT, **CARD, at=(m[0], m[1], 0), turn=m[2], nod=(-7, 0, 4), look=(0, -7, 0))), (.9 + .85 * i, dict(aR=(-.04, -.50, .84), hR='flat', pR=FLOOR, nod=(-3, 0, 0), w=dict(aR=7))), (1.4 + .85 * i, dict(aR=(-.10, -.34, .86), hR='relaxed', nod=(2, (14, 0, -10, -16)[i], 7 * (-1) ** i), look=((10, 0, -8, -12)[i], 0, 0), quiet='grin')), (3.9 + .1 * i, dict(nod=(7, (18, 14, -20, -14)[i], 8 * (-1) ** i), body=(-7, 0, 0), quiet='A' if i in (1, 3) else 'grin', lid=(-6, -20, 4), w=dict(body=6))), (4.3 + .1 * i, dict(quiet='grin', body=(4, 0, 0)))], sh, 'smile', show=('cards',), pant=2.2, seed=i + 1)
    [box((.12 + g.uniform(-.12, .12), 1.36 + g.uniform(-.10, .10), .753 + i * .0012), (.062, .090, .002), pc if i % 2 else bk, (0, 0, g.uniform(-50, 50)), .0008) for i in range(8)]; [L.bowl((x, y, .745)) for x, y in ((-.34, 1.18), (.42, 1.66), (.60, 1.16))]; put_down('tumbler', (.02, 1.68, .800), 0, 1.); G.camera((.22, -1.55, 1.70), (.12, 2.0, .98), 29, 3.4, (.1, 1.7, 1.0), .5); dn = light('AREA', (.1, .8, 2.4), (.1, 1.7, .8), 14, (1, .74, .46), 1.0); return ending(sh, T - 1.6, T - .3, place['fall'])
@moment('tablefour', at='home')
def _(b, place):
    """She has got as far as laying it."""
    b['set'] = 'home'; T = b['len']; sh = Shot(T, place); dress_home(place, 'radio'); tableglow(); ck = (.16, .28, .24); L.chair((-.42, 2.06, 0), 0, ck).__class__; L.chair((.60, 2.06, 0), 0, ck); L.chair((-.86, 1.36, 0), 84, ck); places4(); act('dee', [(0, dict(down, at=(-1.35, 2.30, 0), turn=70, walk=4, nod=(-6, 0, 0), look=(0, -8, 0), w=dict(at=1.4))), (.05, dict(at=(.02, 2.30, 0))), (2.0, dict(walk=0, turn=6, w=dict(turn=4))), (2.5, dict(SIT, at=(.10, 2.04, 0), w=dict(sink=4, at=4), nod=(-3, -30, 0), look=(-14, -4, 0))), (3.4, dict(nod=(-3, 30, 0), look=(14, -4, 0), w=dict(nod=3))), (4.2, dict(nod=(-15, 0, 4), look=(0, -10, 0), w=dict(nod=2.5)))], sh, 'sad'); G.camera((.32, -1.80, 1.66), (.04, 2.0, 1.0), 29, 3.4, (.1, 1.9, 1.0), .5); return snowing(sh, place)
@moment('fourhands', at='home')
def _(b, place):
    """Three of them stay where she put them."""
    b['set'] = 'home'; T = b['len']; sh = Shot(T, place); dress_home(place, 'radio'); tableglow(); ck = (.16, .28, .24); L.chair((-.86, 1.40, 0), 84, ck); L.chair((.10, .62, 0), 180, ck); bk, pc = K.paint((.52, .07, .06), .5, 0), K.paint((.92, .88, .78), .4); H = [(-.42, 1.42), (.10, 1.08), (.62, 1.42), (.10, 1.70)]; cs = []
    for r_ in range(3):
        for h, (x, y) in enumerate(H): e = L.group(lambda: (box((0, 0, 0), (.066, .096, .003), pc, bevel=.0008), box((0, 0, .002), (.056, .086, .001), bk, bevel=0)), 'card'); cs.append((e, .35 + (r_ * 4 + h) * .19, x + .035 * (r_ - 1), y, h == 3, r_))
    give(actor('dee'), 'cards', 0); act('dee', [(0, dict(SIT, at=(.10, 2.04, 0), turn=0, nod=(-13, 0, 0), look=(0, -12, 0), aL=(.07, -.34, .90), hL='relaxed', pL=UP, aR=(-.03, -.38, .88), pR=FLOOR, hR='relaxed'))] + [(.35 + i * .19, dict(aR=((-.22, .02, .20, .0)[i % 4], (-.50, -.56, -.50, -.40)[i % 4], .86), w=dict(aR=16))) for i in range(12)] + [(2.75, dict(aR=(-.03, -.36, .86))), (3.0, dict(show='cards', aL=(.07, -.31, 1.0), hL='grip', pL=IN, fL=(0, 0, 1.3), nod=(-6, 0, 3), w=dict(aL=5))), (3.8, dict(nod=(-3, -30, 0), look=(-12, -6, 0), w=dict(nod=2.6))), (4.6, dict(nod=(-4, 0, 4), look=(0, 0, 0), brow=(12, 26, 0), quiet='sad', w=dict(nod=2.6)))], sh, 'rest', show=()); G.camera((.26, -.62, 1.72), (.10, 1.82, .88), 33, 3.2, (.1, 1.7, .9), .5)
    def more(t):
        place['fall'](t)
        for e, t0, x, y, own, r_ in cs: u = ez((t - t0) / .17); a, z = V((.08, 1.72, .90)), V((x, y, .749 + .004 * r_)); e.location = a.lerp(z, u) if t > t0 else (0, 0, -5); e.rotation_euler = (0, 0, (1 - u) * 3 + .12 * (r_ - 1)); own and t > 2.95 and setattr(e, 'location', (0, 0, -5))
    return ending(sh, T - 1.4, T - .3, more)
# ---------------------------------------------------------------- who is in the room
for _n in ('open', 'plan', 'hall', 'give', 'keep', 'room', 'page', 'kit', 'hand', 'drinks', 'tospa', 'spa', 'trade', 'grab', 'walk', 'job', 'st_d', 'd_bag', 'd_marcus', 'st_p', 'p_give', 'p_toby', 'st_t', 'c_dee', 'c_fed', 'test', 'save', 't_ros', 't_marcus', 't_toby', 'who', 'reveal', 'blame_t', 'blame_m', 'none', 'last', 'paid', 'check', 'pass', 'caught', 'back_t', 'back_m', 'waited', 'locked', 'push', 'send', 'wait', 'keeper', 'desk', 'dry', 'thirst'): HERO[_n] = list(GANG)
HERO.update({'in': [*GANG, 'halloran'], 'hands': list(GANG), 'dark': list(GANG), 'six': ['mom', 'dad'], 'bye': ['mom', 'dad'], 'clean': ['mom', 'dad'], 'giveback': ['mom', 'dad'], 'refuse': ['mom', 'dad'], 'monday2': ['rosalind']})
_ref = SPECIAL['crowdin']
